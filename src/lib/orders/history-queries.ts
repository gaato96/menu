import type { SupabaseClient } from "@supabase/supabase-js";

import type { BoardOrder, BoardOrderItem, BoardOrderOption } from "@/lib/orders/board-queries";
import type { FulfillmentType, OrderStatus } from "@/lib/orders/status";
import type { Database } from "@/types/database";

const HISTORY_LIMIT = 300;

export interface HistoryFilters {
  startIso: string;
  endIsoExclusive: string;
  status?: OrderStatus;
  fulfillment?: FulfillmentType;
}

/**
 * Same item/option shaping as board-queries.fetchBoardOrders, but over an
 * arbitrary date range and every status — the board only ever loads active
 * orders, this is where "what happened last Friday" lives.
 */
export async function fetchOrderHistory(
  supabase: SupabaseClient<Database>,
  businessId: string,
  filters: HistoryFilters,
): Promise<BoardOrder[]> {
  let query = supabase
    .from("orders")
    .select("*")
    .eq("business_id", businessId)
    .gte("created_at", filters.startIso)
    .lt("created_at", filters.endIsoExclusive)
    .order("created_at", { ascending: false })
    .limit(HISTORY_LIMIT);

  if (filters.status) query = query.eq("status", filters.status);
  if (filters.fulfillment) query = query.eq("fulfillment_type", filters.fulfillment);

  const { data: orders, error } = await query;
  if (error) throw new Error(`fetchOrderHistory: ${error.message}`);
  if (!orders || orders.length === 0) return [];

  const orderIds = orders.map((o) => o.id);
  const { data: items } = await supabase
    .from("order_items")
    .select("*")
    .in("order_id", orderIds)
    .order("sort_order", { ascending: true });

  const itemIds = (items ?? []).map((i) => i.id);
  const { data: options } =
    itemIds.length > 0
      ? await supabase.from("order_item_options").select("*").in("order_item_id", itemIds)
      : { data: [] };

  const optionsByItem = new Map<string, BoardOrderOption[]>();
  for (const option of options ?? []) {
    const list = optionsByItem.get(option.order_item_id) ?? [];
    list.push({
      groupName: option.group_name,
      optionName: option.option_name,
      priceDeltaCents: option.price_delta_cents,
    });
    optionsByItem.set(option.order_item_id, list);
  }

  const itemsByOrder = new Map<string, BoardOrderItem[]>();
  for (const item of items ?? []) {
    const list = itemsByOrder.get(item.order_id) ?? [];
    list.push({
      id: item.id,
      productName: item.product_name,
      quantity: item.quantity,
      itemNotes: item.item_notes,
      lineTotalCents: item.line_total_cents,
      options: optionsByItem.get(item.id) ?? [],
    });
    itemsByOrder.set(item.order_id, list);
  }

  return orders.map((order) => ({ ...order, items: itemsByOrder.get(order.id) ?? [] }));
}

export interface DailySummary {
  orderCount: number;
  completedCount: number;
  revenueCents: number;
  averageTicketCents: number;
  cancelledCount: number;
}

/** Facturación = only orders that actually completed — the rest never became real sales. */
export function summarizeOrders(orders: BoardOrder[]): DailySummary {
  const completed = orders.filter((o) => o.status === "completed");
  const revenueCents = completed.reduce((sum, o) => sum + o.total_cents, 0);

  return {
    orderCount: orders.length,
    completedCount: completed.length,
    revenueCents,
    averageTicketCents: completed.length > 0 ? Math.round(revenueCents / completed.length) : 0,
    cancelledCount: orders.filter((o) => o.status === "cancelled").length,
  };
}

/** "Nombre, teléfono o #": matches the code (with or without #), the
 *  customer's name, or the digits of the phone. */
export function filterOrders(orders: BoardOrder[], query: string): BoardOrder[] {
  const q = query.trim().toLowerCase();
  if (!q) return orders;
  const digits = q.replace(/\D/g, "");
  const code = q.replace(/^#/, "");
  return orders.filter(
    (o) =>
      o.code.toLowerCase().replace(/^#/, "").includes(code) ||
      o.customer_name.toLowerCase().includes(q) ||
      (digits.length >= 3 && (o.customer_phone ?? "").replace(/\D/g, "").includes(digits)),
  );
}

const FULFILLMENT_CSV: Record<string, string> = { delivery: "Delivery", pickup: "Retiro", dine_in: "Mesa" };
const PAYMENT_CSV: Record<string, string> = { cash: "Efectivo", transfer: "Transferencia", mercadopago: "Mercado Pago" };

function csvCell(value: string | number | null | undefined): string {
  const s = value === null || value === undefined ? "" : String(value);
  // Quote everything that could break a row, and neutralise formulas
  // (a name starting with "=" must not run in Excel).
  const safe = /^[=+\-@]/.test(s) ? `'${s}` : s;
  return /[";\n\r]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
}

/**
 * The history as a CSV that Excel in Spanish opens directly: semicolon
 * separated, BOM for the accents, amounts in pesos with a comma decimal.
 */
export function ordersToCsv(orders: BoardOrder[], timeZone: string, statusLabel: (s: BoardOrder["status"]) => string): string {
  const header = ["Fecha", "Hora", "Pedido", "Cliente", "Teléfono", "Entrega", "Pago", "Estado", "Productos", "Total"];
  const rows = orders.map((o) => {
    const d = new Date(o.created_at);
    const date = d.toLocaleDateString("es-AR", { timeZone });
    const time = d.toLocaleTimeString("es-AR", { timeZone, hour: "2-digit", minute: "2-digit", hour12: false });
    return [
      date,
      time,
      o.code,
      o.customer_name,
      o.customer_phone,
      FULFILLMENT_CSV[o.fulfillment_type] ?? o.fulfillment_type,
      PAYMENT_CSV[o.payment_method] ?? o.payment_method,
      statusLabel(o.status),
      o.items.map((i) => `${i.quantity}x ${i.productName}`).join(", "),
      (o.total_cents / 100).toFixed(2).replace(".", ","),
    ]
      .map(csvCell)
      .join(";");
  });
  return `\uFEFF${[header.join(";"), ...rows].join("\r\n")}\r\n`;
}

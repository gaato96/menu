import { requireStaff } from "@/lib/auth/context";
import { businessRangeUtc, businessTodayDateStr } from "@/lib/business/date-range";
import { fetchOrderHistory, filterOrders, ordersToCsv } from "@/lib/orders/history-queries";
import {
  FULFILLMENT_TYPES,
  ORDER_STATUSES,
  STATUS_LABELS,
  type FulfillmentType,
  type OrderStatus,
} from "@/lib/orders/status";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

const DATE = /^\d{4}-\d{2}-\d{2}$/;

/** "Descargar CSV" on the history: same filters as the page, RLS-scoped. */
export async function GET(request: Request) {
  const staff = await requireStaff();
  const url = new URL(request.url);
  const today = businessTodayDateStr(staff.business.timezone);
  const from = DATE.test(url.searchParams.get("from") ?? "") ? url.searchParams.get("from")! : today;
  const to = DATE.test(url.searchParams.get("to") ?? "") ? url.searchParams.get("to")! : today;
  const statusParam = url.searchParams.get("status");
  const fulfillmentParam = url.searchParams.get("fulfillment");
  const status = ORDER_STATUSES.includes(statusParam as OrderStatus) ? (statusParam as OrderStatus) : undefined;
  const fulfillment = FULFILLMENT_TYPES.includes(fulfillmentParam as FulfillmentType)
    ? (fulfillmentParam as FulfillmentType)
    : undefined;

  const supabase = await createClient();
  const { startIso, endIsoExclusive } = businessRangeUtc(from, to, staff.business.timezone);
  const orders = filterOrders(
    await fetchOrderHistory(supabase, staff.business.id, { startIso, endIsoExclusive, status, fulfillment }),
    url.searchParams.get("q") ?? "",
  );

  const csv = ordersToCsv(orders, staff.business.timezone, (s) => STATUS_LABELS[s]);
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="pedidos-${from}${from === to ? "" : `-a-${to}`}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}

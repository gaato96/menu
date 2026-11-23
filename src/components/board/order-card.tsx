"use client";

import { useDraggable } from "@dnd-kit/core";
import {
  AlertTriangle,
  Banknote,
  Bike,
  Check,
  ChefHat,
  CreditCard,
  Landmark,
  MessageCircle,
  MoreHorizontal,
  Phone,
  Printer,
  Send,
  Store,
  Timer,
  Undo2,
  Utensils,
  X,
} from "lucide-react";
import { useState } from "react";

import { Chip } from "@/components/ui/chip";
import { TicketEdge } from "@/components/ui/ticket-edge";
import { useNow } from "@/hooks/use-now";
import { canReverseOrders } from "@/lib/auth/roles";
import { formatMoney } from "@/lib/money";
import type { BoardOrder } from "@/lib/orders/board-queries";
import { formatClock, isLate } from "@/lib/orders/late";
import type { StaffRole } from "@/lib/orders/status";
import { cn } from "@/lib/utils";
import { buildConfirmationRequestUrl, buildDispatchedUrl } from "@/lib/whatsapp";

/** The one big action at the foot of each comanda: the next step, in words. */
function advanceAction(order: BoardOrder): { label: string; tone: "hot" | "brand" | "dark"; icon: typeof Check } | null {
  switch (order.status) {
    case "pending_payment":
      return { label: "Confirmar", tone: "hot", icon: Check };
    case "confirmed":
      return { label: "Pasar a cocina", tone: "hot", icon: ChefHat };
    case "in_kitchen":
      return order.fulfillment_type === "delivery"
        ? { label: "Salió", tone: "brand", icon: Bike }
        : order.fulfillment_type === "dine_in"
          ? { label: "Listo para servir", tone: "brand", icon: Check }
          : { label: "Listo para retirar", tone: "brand", icon: Check };
    case "on_the_way":
    case "ready_for_pickup":
      return { label: "Entregado", tone: "dark", icon: Check };
    default:
      return null;
  }
}

function paymentLine(order: BoardOrder, currency: string) {
  if (order.payment_method === "cash") {
    return {
      icon: Banknote,
      text: order.cash_change_for_cents
        ? `Efectivo · paga con ${formatMoney(order.cash_change_for_cents, { currency })}`
        : "Efectivo",
    };
  }
  if (order.payment_method === "mercadopago") {
    return {
      icon: CreditCard,
      text: order.payment_status === "paid" ? "Mercado Pago · pagado" : "Mercado Pago · sin pagar",
    };
  }
  return { icon: Landmark, text: "Transferencia" };
}

export function FulfillmentChip({
  order,
  tableLabel,
}: {
  order: Pick<BoardOrder, "fulfillment_type">;
  tableLabel?: string | null;
}) {
  if (order.fulfillment_type === "delivery") {
    return (
      <Chip tone="pending">
        <Bike className="size-3.5" aria-hidden />
        Delivery
      </Chip>
    );
  }
  if (order.fulfillment_type === "dine_in") {
    return (
      <Chip tone="success">
        <Utensils className="size-3.5" aria-hidden />
        {tableLabel ? `Mesa ${tableLabel}` : "Mesa"}
      </Chip>
    );
  }
  return (
    <Chip tone="neutral">
      <Store className="size-3.5" aria-hidden />
      Retiro
    </Chip>
  );
}

const stop = {
  onPointerDown: (e: React.PointerEvent) => e.stopPropagation(),
};

export function OrderCard({
  order,
  role,
  currency,
  businessName,
  zoneName,
  tableLabel,
  prepMinutes,
  onAdvance,
  onCancel,
  onGoBack,
  onOpenDetail,
  onPrint,
}: {
  order: BoardOrder;
  role: StaffRole;
  currency: string;
  businessName: string;
  zoneName?: string | null;
  tableLabel?: string | null;
  /** business_settings.prep_time_minutes: past this, the comanda is "demorada". */
  prepMinutes: number;
  onAdvance: () => void;
  onCancel: () => void;
  onGoBack: () => void;
  onOpenDetail: () => void;
  onPrint?: () => void;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const now = useNow(1000);
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: order.id,
    data: { order },
  });

  const action = advanceAction(order);
  const canReverse = canReverseOrders(role);
  // A dine_in order never goes to WhatsApp (see create-order.ts), so
  // whatsapp_opened_at staying null forever is expected, not a warning sign.
  const unconfirmed = order.fulfillment_type !== "dine_in" && !order.whatsapp_opened_at;
  const late = isLate(order.status, order.created_at, prepMinutes, now);
  const elapsed = formatClock(now - Date.parse(order.created_at));
  const fresh = order.status === "pending_payment" && now - Date.parse(order.created_at) < 90_000;
  const pay = paymentLine(order, currency);
  const PayIcon = pay.icon;

  const subline =
    order.fulfillment_type === "delivery"
      ? [zoneName, order.address].filter(Boolean).join(" · ")
      : order.fulfillment_type === "dine_in"
        ? "Salón"
        : "Retira en el local";

  return (
    <div
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      // dnd-kit does not fire click after an actual drag, so a plain onClick
      // on the draggable root is safe. Every interactive child below stops
      // BOTH pointerdown (so the drag does not start from a button) and click
      // (so the child's click does not also open the detail sheet).
      onClick={onOpenDetail}
      role="button"
      tabIndex={0}
      aria-label={`Comanda ${order.code} de ${order.customer_name}`}
      className={cn(
        "group relative touch-none text-left transition-transform outline-none focus-visible:ring-2 focus-visible:ring-ember",
        fresh && "-translate-y-0.5",
        // The moving visual is DragOverlay's job (board.tsx).
        isDragging && "opacity-30",
      )}
    >
      <div
        className={cn(
          "papel ticket shadow-ticket rounded-t-[14px] pt-4",
          late && "border-l-4 border-l-ember",
        )}
      >
        {fresh && (
          <span className="absolute -top-2 right-4 rounded-full bg-ember px-2 py-0.5 text-[10px] font-bold tracking-wider text-[#241b14] uppercase">
            Recién entra
          </span>
        )}

        {unconfirmed && (
          <div className="mb-2.5 flex items-center gap-2">
            <Chip tone="danger" className="min-w-0 flex-1 justify-start">
              <AlertTriangle className="size-3.5 shrink-0" aria-hidden />
              <span className="truncate">Sin confirmar por WhatsApp</span>
            </Chip>
            <a
              href={buildConfirmationRequestUrl(order.customer_phone ?? "", {
                businessName,
                code: order.code,
                customerName: order.customer_name,
              })}
              target="_blank"
              rel="noopener noreferrer"
              {...stop}
              onClick={(e) => e.stopPropagation()}
              className="flex min-h-9 shrink-0 items-center gap-1 rounded-lg px-2 text-xs font-semibold text-status-confirmed hover:bg-ink-100"
            >
              <MessageCircle className="size-3.5" aria-hidden />
              Pedir confirmación
            </a>
          </div>
        )}

        <div className="flex items-start justify-between gap-2">
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <span className="display text-[2rem] leading-none text-ink-900">{order.code}</span>
            <FulfillmentChip order={order} tableLabel={tableLabel} />
            {late && <Chip tone="danger" className="tracking-wide uppercase">Demorado</Chip>}
          </div>
          <span
            className={cn(
              "num flex shrink-0 items-center gap-1 rounded-md border px-2 py-1 text-sm font-semibold",
              late
                ? "animate-late border-ember bg-ember/15 text-ember-ink"
                : "border-ink-200 bg-ink-100/60 text-ink-700",
            )}
            title={late ? `Pasó el tiempo de preparación (${prepMinutes} min)` : "Desde que entró"}
          >
            <Timer className="size-3.5" aria-hidden />
            {elapsed}
          </span>
        </div>
        <p className="mt-1 truncate text-sm text-ink-500">{subline}</p>

        <div className="perf my-3" />

        <ul className="space-y-2">
          {order.items.map((item) => (
            <li key={item.id} className="text-[15px] text-ink-900">
              <div className="flex items-baseline justify-between gap-3">
                <span className="min-w-0">
                  <span className="num font-semibold">{item.quantity}×</span> {item.productName}
                </span>
                <span className="num shrink-0 text-sm text-ink-500">
                  {formatMoney(item.lineTotalCents, { currency })}
                </span>
              </div>
              {item.options.length > 0 && (
                <p className="pl-6 text-[13px] text-ink-500 italic">
                  — {item.options.map((o) => o.optionName).join(", ")}
                </p>
              )}
              {item.itemNotes && (
                <p className="pl-6 text-[13px] text-ember-ink italic">“{item.itemNotes}”</p>
              )}
            </li>
          ))}
        </ul>

        {order.notes && (
          <p className="mt-2.5 rounded-md bg-ink-100 px-2.5 py-1.5 text-[13px] text-ink-700">{order.notes}</p>
        )}

        <div className="perf my-3" />

        <div className="flex items-end justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-ink-900">{order.customer_name}</p>
            <p className="num mt-0.5 flex items-center gap-1 truncate text-xs text-ink-500">
              <PayIcon className="size-3.5 shrink-0" aria-hidden />
              {pay.text}
            </p>
            {order.customer_phone && (
              <a
                href={`tel:${order.customer_phone}`}
                {...stop}
                onClick={(e) => e.stopPropagation()}
                className="num mt-0.5 flex items-center gap-1 text-xs text-ink-500 hover:text-ink-900"
              >
                <Phone className="size-3.5 shrink-0" aria-hidden />
                {order.customer_phone}
              </a>
            )}
          </div>
          <div className="shrink-0 text-right">
            <p className="eyebrow !text-[10px]">Total</p>
            <p className="num text-2xl leading-none font-semibold text-ink-900">
              {formatMoney(order.total_cents, { currency })}
            </p>
          </div>
        </div>

        {order.status === "on_the_way" && order.fulfillment_type === "delivery" && order.customer_phone && (
          <a
            href={buildDispatchedUrl(order.customer_phone, {
              businessName,
              code: order.code,
              customerName: order.customer_name,
            })}
            target="_blank"
            rel="noopener noreferrer"
            {...stop}
            onClick={(e) => e.stopPropagation()}
            className="display mt-3 flex min-h-12 items-center justify-center gap-2 rounded-[10px] bg-[#1f7a4d] text-lg tracking-wide text-white active:translate-y-px"
          >
            <Send className="size-4" aria-hidden />
            Avisar que salió
          </a>
        )}

        <div className="mt-3 flex items-stretch gap-1.5 pb-3">
          {action && (
            <button
              type="button"
              {...stop}
              onClick={(e) => {
                e.stopPropagation();
                onAdvance();
              }}
              className={cn(
                "display flex min-h-14 flex-1 items-center justify-center gap-2 rounded-[10px] text-xl tracking-wide transition-transform active:translate-y-px",
                action.tone === "hot" && "bg-ember text-[#241b14]",
                action.tone === "brand" && "bg-[#1f4a38] text-[#f1ebdd]",
                action.tone === "dark" && "bg-[#241b14] text-[#f1ebdd]",
              )}
            >
              <action.icon className="size-5" aria-hidden />
              {action.label}
            </button>
          )}

          {onPrint && (
            <button
              type="button"
              {...stop}
              onClick={(e) => {
                e.stopPropagation();
                onPrint();
              }}
              aria-label="Imprimir comanda"
              className="flex w-12 shrink-0 items-center justify-center rounded-[10px] border border-ink-200 text-ink-700 hover:bg-ink-100"
            >
              <Printer className="size-5" aria-hidden />
            </button>
          )}

          {canReverse && (
            <div className="relative shrink-0">
              <button
                type="button"
                {...stop}
                onClick={(e) => {
                  e.stopPropagation();
                  setMenuOpen((v) => !v);
                }}
                aria-label="Más opciones"
                aria-expanded={menuOpen}
                className="flex h-full min-h-14 w-12 items-center justify-center rounded-[10px] border border-ink-200 text-ink-700 hover:bg-ink-100"
              >
                <MoreHorizontal className="size-5" aria-hidden />
              </button>

              {/* Invisible backdrop: a tap anywhere else closes the menu instead
                  of opening the detail sheet underneath it. */}
              {menuOpen && (
                <div
                  className="fixed inset-0 z-10"
                  {...stop}
                  onClick={(e) => {
                    e.stopPropagation();
                    setMenuOpen(false);
                  }}
                  aria-hidden
                />
              )}

              {menuOpen && (
                <div className="shadow-ticket absolute right-0 bottom-full z-20 mb-1 w-44 overflow-hidden rounded-lg border border-ink-200 bg-surface">
                  <button
                    type="button"
                    {...stop}
                    onClick={(e) => {
                      e.stopPropagation();
                      setMenuOpen(false);
                      onGoBack();
                    }}
                    className="flex min-h-touch w-full items-center gap-2 px-3 text-sm text-ink-700 hover:bg-ink-100"
                  >
                    <Undo2 className="size-4" aria-hidden />
                    Retroceder
                  </button>
                  <button
                    type="button"
                    {...stop}
                    onClick={(e) => {
                      e.stopPropagation();
                      setMenuOpen(false);
                      onCancel();
                    }}
                    className="flex min-h-touch w-full items-center gap-2 px-3 text-sm text-danger hover:bg-danger-soft"
                  >
                    <X className="size-4" aria-hidden />
                    Cancelar pedido
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
      <TicketEdge />
    </div>
  );
}

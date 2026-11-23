"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { MapPin, MessageCircle, Phone, Printer, X } from "lucide-react";

import { FulfillmentChip } from "@/components/board/order-card";
import { Chip, type ChipTone } from "@/components/ui/chip";
import { TicketEdge } from "@/components/ui/ticket-edge";
import { formatMoney } from "@/lib/money";
import type { BoardOrder } from "@/lib/orders/board-queries";
import { statusLabel, type OrderStatus } from "@/lib/orders/status";
import { buildWhatsAppUrl, normalizeArgentinePhone } from "@/lib/whatsapp";

const STATUS_TONE: Record<OrderStatus, ChipTone> = {
  pending_payment: "pending",
  confirmed: "confirmed",
  in_kitchen: "kitchen",
  on_the_way: "transit",
  ready_for_pickup: "transit",
  completed: "done",
  cancelled: "cancelled",
};

function Line({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className={strong ? "flex items-baseline gap-2 text-ink-900" : "flex items-baseline gap-2 text-ink-500"}>
      <span className={strong ? "eyebrow !text-ink-900" : "text-sm"}>{label}</span>
      <span className="leader" aria-hidden />
      <span className={strong ? "num text-2xl font-semibold" : "num text-sm"}>{value}</span>
    </div>
  );
}

/**
 * The whole comanda, as the printed ticket it replaces: a cream paper sheet
 * sliding in from the right (from the bottom on a phone), with every detail
 * the cadete and the cashier need and the actions for this order.
 */
export function OrderDetailSheet({
  order,
  currency,
  zoneNames,
  tableNames,
  advanceLabel,
  onAdvance,
  onPrint,
  onCancel,
  canCancel,
  onOpenChange,
}: {
  order: BoardOrder | null;
  currency: string;
  zoneNames: Record<string, string>;
  tableNames: Record<string, string>;
  advanceLabel?: string | null;
  onAdvance?: (order: BoardOrder) => void;
  onPrint?: (order: BoardOrder) => void;
  onCancel?: (order: BoardOrder) => void;
  canCancel?: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const zoneName = order?.delivery_zone_id ? zoneNames[order.delivery_zone_id] : null;
  const tableLabel = order?.table_id ? tableNames[order.table_id] : null;
  const time = order
    ? new Date(order.created_at).toLocaleTimeString("es-AR", { hour: "2-digit", minute: "2-digit", hour12: false })
    : "";
  const change =
    order?.payment_method === "cash" && order.cash_change_for_cents
      ? order.cash_change_for_cents - order.total_cents
      : null;

  return (
    <Dialog.Root open={order !== null} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-[#100e0c]/60 backdrop-blur-[2px] data-[state=open]:animate-in data-[state=open]:fade-in data-[state=closed]:animate-out data-[state=closed]:fade-out" />
        <Dialog.Content
          className="papel fixed inset-x-0 bottom-0 z-50 flex max-h-[92dvh] flex-col [--notch:rgb(16_14_12/0.6)] data-[state=open]:animate-in data-[state=open]:slide-in-from-bottom data-[state=closed]:animate-out data-[state=closed]:slide-out-to-bottom sm:inset-y-3 sm:right-3 sm:left-auto sm:max-h-none sm:w-[440px] sm:data-[state=open]:slide-in-from-right sm:data-[state=closed]:slide-out-to-right"
          aria-describedby={undefined}
        >
          {order && (
            <>
              <div className="ticket flex-1 overflow-y-auto rounded-t-2xl pt-5 pb-4 shadow-2xl sm:rounded-2xl sm:rounded-b-none">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="eyebrow">Comanda · {time}</p>
                    <Dialog.Title className="display mt-1 text-5xl text-ink-900">{order.code}</Dialog.Title>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      <FulfillmentChip order={order} tableLabel={tableLabel} />
                      <Chip tone={STATUS_TONE[order.status]} dot>
                        {statusLabel(order.status, order.fulfillment_type)}
                      </Chip>
                    </div>
                  </div>
                  <Dialog.Close
                    aria-label="Cerrar"
                    className="flex size-touch shrink-0 items-center justify-center rounded-lg text-ink-500 hover:bg-ink-100"
                  >
                    <X className="size-5" aria-hidden />
                  </Dialog.Close>
                </div>

                <div className="perf my-4" />

                <div className="space-y-1.5 text-sm">
                  <p className="text-base font-semibold text-ink-900">{order.customer_name}</p>
                  {order.customer_phone && (
                    <a href={`tel:${order.customer_phone}`} className="num flex items-center gap-1.5 text-ink-700">
                      <Phone className="size-4 text-ink-400" aria-hidden />
                      {order.customer_phone}
                    </a>
                  )}
                  {order.fulfillment_type === "delivery" && (
                    <div className="flex items-start gap-1.5 text-ink-700">
                      <MapPin className="mt-0.5 size-4 shrink-0 text-ink-400" aria-hidden />
                      <div>
                        <p className="font-medium text-ink-900">{order.address}</p>
                        {order.address_reference && <p>{order.address_reference}</p>}
                        {zoneName && <p className="text-ink-500">Zona {zoneName}</p>}
                      </div>
                    </div>
                  )}
                </div>

                <div className="perf my-4" />

                <ul className="space-y-3">
                  {order.items.map((item) => (
                    <li key={item.id}>
                      <div className="flex items-baseline justify-between gap-3 text-[15px] text-ink-900">
                        <span>
                          <span className="num font-semibold">{item.quantity}×</span> {item.productName}
                        </span>
                        <span className="num shrink-0 text-sm">{formatMoney(item.lineTotalCents, { currency })}</span>
                      </div>
                      {item.options.map((o) => (
                        <p key={o.groupName + o.optionName} className="pl-6 text-[13px] text-ink-500">
                          + {o.optionName}
                          {o.priceDeltaCents > 0 && (
                            <span className="num"> ({formatMoney(o.priceDeltaCents, { currency })})</span>
                          )}
                        </p>
                      ))}
                      {item.itemNotes && (
                        <p className="pl-6 text-[13px] font-medium text-ember-ink">“{item.itemNotes}”</p>
                      )}
                    </li>
                  ))}
                </ul>

                {order.notes && (
                  <p className="mt-3 rounded-md bg-ink-100 px-3 py-2 text-sm text-ink-700">“{order.notes}”</p>
                )}

                <div className="perf my-4" />

                <div className="space-y-1.5">
                  <Line label="Subtotal" value={formatMoney(order.subtotal_cents, { currency })} />
                  {order.delivery_fee_cents > 0 && (
                    <Line label="Envío" value={formatMoney(order.delivery_fee_cents, { currency })} />
                  )}
                  <div className="pt-1">
                    <Line strong label="Total" value={formatMoney(order.total_cents, { currency })} />
                  </div>
                </div>

                <div className="mt-4 rounded-lg bg-ink-100 px-3 py-2.5 text-sm text-ink-700">
                  <p className="font-medium text-ink-900">
                    {order.payment_method === "cash"
                      ? "Efectivo"
                      : order.payment_method === "mercadopago"
                        ? `Mercado Pago · ${order.payment_status === "paid" ? "pagado" : "sin pagar"}`
                        : "Transferencia"}
                  </p>
                  {order.payment_method === "cash" && !!order.cash_change_for_cents && (
                    <p className="num mt-0.5">
                      Paga con {formatMoney(order.cash_change_for_cents, { currency })}
                      {change !== null && change > 0 && (
                        <span className="ml-1 rounded bg-ember/25 px-1.5 font-semibold text-ember-ink">
                          vuelto {formatMoney(change, { currency })}
                        </span>
                      )}
                    </p>
                  )}
                </div>

                {order.cancel_reason && (
                  <p className="mt-3 rounded-lg bg-danger-soft px-3 py-2 text-sm text-danger">
                    Cancelado: {order.cancel_reason}
                  </p>
                )}

                <div className="mt-5 space-y-2">
                  {advanceLabel && onAdvance && (
                    <button
                      type="button"
                      onClick={() => onAdvance(order)}
                      className="display flex min-h-14 w-full items-center justify-center rounded-[10px] bg-[#241b14] text-xl tracking-wide text-[#f1ebdd] active:translate-y-px"
                    >
                      {advanceLabel}
                    </button>
                  )}
                  <div className="grid grid-cols-2 gap-2">
                    {onPrint && (
                      <button
                        type="button"
                        onClick={() => onPrint(order)}
                        className="flex min-h-touch items-center justify-center gap-2 rounded-[10px] border border-ink-200 text-sm font-semibold text-ink-900 hover:bg-ink-100"
                      >
                        <Printer className="size-4" aria-hidden />
                        Imprimir
                      </button>
                    )}
                    {order.customer_phone && (
                      <a
                        href={buildWhatsAppUrl(normalizeArgentinePhone(order.customer_phone), `Hola ${order.customer_name}, te escribimos por tu pedido ${order.code}.`)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex min-h-touch items-center justify-center gap-2 rounded-[10px] border border-ink-200 text-sm font-semibold text-ink-900 hover:bg-ink-100"
                      >
                        <MessageCircle className="size-4" aria-hidden />
                        WhatsApp
                      </a>
                    )}
                  </div>
                  {canCancel && onCancel && order.status !== "cancelled" && order.status !== "completed" && (
                    <button
                      type="button"
                      onClick={() => onCancel(order)}
                      className="flex min-h-touch w-full items-center justify-center text-sm font-medium text-danger hover:underline"
                    >
                      Cancelar pedido
                    </button>
                  )}
                </div>
              </div>
              <TicketEdge className="hidden sm:block" />
            </>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

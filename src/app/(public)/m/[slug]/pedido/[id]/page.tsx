import { CheckCircle2 } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { TicketEdge } from "@/components/ui/ticket-edge";
import { formatMoney } from "@/lib/money";
import { loadOrderConfirmation } from "@/lib/orders/confirmation";
import { syncPayment } from "@/lib/payments/mercadopago";

import { OrderTracker } from "./order-tracker";
import { WhatsAppRedirect } from "./whatsapp-redirect";

export const metadata = { title: "Tu pedido" };

export default async function OrderConfirmationPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string; id: string }>;
  searchParams: Promise<{ payment_id?: string; collection_id?: string; mp?: string }>;
}) {
  const { slug, id } = await params;
  const query = await searchParams;
  let confirmation = await loadOrderConfirmation(id, slug);
  if (!confirmation) notFound();

  // Back from Mercado Pago: the query only says WHICH payment to look at.
  // syncPayment reads it from Mercado Pago itself before anything changes.
  const returnedPaymentId = query.payment_id ?? query.collection_id;
  if (
    confirmation.paymentMethod === "mercadopago" &&
    confirmation.paymentStatus !== "paid" &&
    returnedPaymentId
  ) {
    await syncPayment(confirmation.businessId, returnedPaymentId);
    confirmation = (await loadOrderConfirmation(id, slug)) ?? confirmation;
  }
  const awaitingMpPayment =
    confirmation.paymentMethod === "mercadopago" && confirmation.paymentStatus !== "paid";

  const { order, currency } = confirmation;

  return (
    <div
      className="plancha flex min-h-dvh flex-1 flex-col px-4 py-8"
      style={
        {
          "--color-brand": confirmation.brandColor,
          "--color-brand-fg": "#ffffff",
        } as React.CSSProperties
      }
    >
      <div className="mx-auto w-full max-w-md">
        <div className="mb-6 flex items-center gap-3">
          <CheckCircle2 className="size-9 shrink-0 text-success" aria-hidden />
          <div>
            <p className="eyebrow">{confirmation.businessName}</p>
            <p className="display text-4xl text-ink-900">Pedido guardado</p>
          </div>
        </div>

        {/* The one place the torn-edge ticket motif appears: this IS a receipt. */}
        <div className="papel ticket relative rounded-t-[14px] pt-6 shadow-ticket [--notch:#100e0c]">
          {confirmation.paymentStatus === "paid" && (
            <span className="display absolute top-5 right-5 rotate-6 rounded-md border-2 border-success px-2 py-0.5 text-xl text-success">
              Pagado
            </span>
          )}
          <p className="eyebrow">Pedido nº</p>
          <p className="display text-5xl text-ink-900">{confirmation.code}</p>
          <p className="num mt-1 text-xs text-ink-500">
            {new Date(confirmation.createdAt).toLocaleString("es-AR", {
              timeZone: "America/Argentina/Buenos_Aires",
              day: "numeric",
              month: "short",
              hour: "2-digit",
              minute: "2-digit",
              hour12: false,
            })}
          </p>
          <div className="mt-4">
            <OrderTracker orderId={id} initialStatus={confirmation.status} fulfillment={confirmation.fulfillment} />
          </div>
          <div className="perf mt-5" />

          <ul className="divide-y divide-ink-100">
            {order.lines.map((line) => (
              <li key={line.lineId} className="py-3">
                <div className="flex items-baseline justify-between gap-3">
                  <span className="text-sm text-ink-900">
                    <span className="font-mono">{line.quantity}×</span> {line.productName}
                  </span>
                  <span className="shrink-0 font-mono text-sm text-ink-900">
                    {formatMoney(line.lineTotalCents, { currency })}
                  </span>
                </div>
                {line.options.length > 0 && (
                  <p className="mt-0.5 text-xs text-ink-500">
                    {line.options.map((o) => o.optionName).join(" · ")}
                  </p>
                )}
                {line.notes && (
                  <p className="mt-0.5 text-xs italic text-ink-500">“{line.notes}”</p>
                )}
              </li>
            ))}
          </ul>

          <div className="space-y-1 border-t border-dashed border-ink-200 py-4 text-sm">
            <div className="flex justify-between text-ink-500">
              <span>Subtotal</span>
              <span className="font-mono">{formatMoney(order.subtotalCents, { currency })}</span>
            </div>
            {order.deliveryFeeCents > 0 && (
              <div className="flex justify-between text-ink-500">
                <span>Envío</span>
                <span className="font-mono">{formatMoney(order.deliveryFeeCents, { currency })}</span>
              </div>
            )}
            <div className="flex justify-between pt-1 text-base font-semibold text-ink-900">
              <span>Total</span>
              <span className="font-mono">{formatMoney(order.totalCents, { currency })}</span>
            </div>
          </div>

          <div className="space-y-0.5 border-t border-dashed border-ink-200 py-4 text-xs text-ink-500">
            <p>
              {confirmation.fulfillment === "delivery"
                ? `Delivery${confirmation.deliveryZoneName ? ` · ${confirmation.deliveryZoneName}` : ""}`
                : confirmation.fulfillment === "dine_in"
                  ? `Mesa ${confirmation.tableLabel ?? ""}`.trim()
                  : "Retiro en el local"}
            </p>
            {confirmation.address && <p>{confirmation.address}</p>}
            <p>
              Pago:{" "}
              {confirmation.paymentMethod === "cash"
                ? "Efectivo"
                : confirmation.paymentMethod === "mercadopago"
                  ? `Mercado Pago · ${confirmation.paymentStatus === "paid" ? "pagado" : "sin pagar"}`
                  : "Transferencia"}
              {confirmation.cashChangeForCents
                ? ` · abona con ${formatMoney(confirmation.cashChangeForCents, { currency })}`
                : ""}
            </p>
          </div>
        </div>
        <TicketEdge />

        {awaitingMpPayment ? (
          <div className="mt-6 space-y-2">
            {(query.mp === "error" || confirmation.paymentStatus === "failed") && (
              <p className="rounded-lg bg-warning-soft p-3 text-center text-sm font-medium text-warning">
                {confirmation.paymentStatus === "failed"
                  ? "El pago no se acreditó. Probá de nuevo o con otra tarjeta."
                  : "No pudimos abrir Mercado Pago. Probá de nuevo."}
              </p>
            )}
            <a
              href={`/api/mercadopago/checkout?order=${id}&slug=${encodeURIComponent(slug)}`}
              className="flex min-h-touch-lg w-full items-center justify-center rounded-[10px] bg-[#009EE3] px-6 text-base font-semibold text-white hover:brightness-95 active:brightness-90"
            >
              Pagar con Mercado Pago
            </a>
            <p className="text-center text-xs text-ink-500">
              Tu pedido ya está guardado. Cuando termines de pagar volvés acá y lo mandamos por WhatsApp.
            </p>
          </div>
        ) : confirmation.fulfillment === "dine_in" ? (
          <p className="mt-6 text-center text-sm text-ink-700">
            Tu pedido ya está en la cocina. Mostrá esta pantalla en el local si necesitás algo.
          </p>
        ) : (
          <>
            <div className="mt-6">
              <WhatsAppRedirect orderId={id} waUrl={confirmation.waUrl} auto={!confirmation.whatsappOpenedAt} />
            </div>
            <p className="mt-6 text-center text-sm text-ink-500">
              Guardá esta página o el mensaje de WhatsApp — con el número de pedido alcanza para
              consultar en el local.
            </p>
          </>
        )}

        <Link
          href={`/m/${slug}`}
          className="mt-4 flex min-h-touch items-center justify-center rounded-xl border border-ink-200 text-sm font-semibold text-ink-900"
        >
          Volver a la carta
        </Link>
      </div>
    </div>
  );
}

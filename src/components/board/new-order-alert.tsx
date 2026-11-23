"use client";

import { BellOff, ChefHat } from "lucide-react";
import { useEffect } from "react";

import { FulfillmentChip } from "@/components/board/order-card";
import { TicketEdge } from "@/components/ui/ticket-edge";
import { formatMoney } from "@/lib/money";
import type { BoardOrder } from "@/lib/orders/board-queries";

/**
 * The interrupt. A cream ticket drops onto the dimmed board with an ember
 * vignette pulsing behind it: a cashier mid-rush cannot fail to notice it.
 * Enter accepts, so a tablet with a keyboard never needs a finger.
 */
export function NewOrderAlert({
  order,
  currency,
  queueLength,
  tableLabel,
  onAccept,
  onSnooze,
}: {
  order: BoardOrder;
  currency: string;
  queueLength: number;
  tableLabel?: string | null;
  onAccept: () => void;
  onSnooze: () => void;
}) {
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Enter") {
        e.preventDefault();
        onAccept();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onAccept]);

  const time = new Date(order.created_at).toLocaleTimeString("es-AR", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });

  return (
    <div
      role="alertdialog"
      aria-modal="true"
      aria-label={`Pedido nuevo ${order.code}`}
      className="fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto bg-[#100e0c]/80 px-4 pt-[8vh] pb-8 backdrop-blur-sm"
    >
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 animate-breathe bg-[radial-gradient(ellipse_at_center,transparent_35%,rgba(240,160,75,0.28)_100%)]"
      />

      <div className="relative w-full max-w-md -rotate-1 animate-in duration-500 fade-in slide-in-from-top-10 [--notch:#100e0c]">
        {queueLength > 1 && (
          <p className="mb-3 text-center text-sm font-semibold text-[#f0a04b]">
            +{queueLength - 1} pedido{queueLength - 1 === 1 ? "" : "s"} más esperando
          </p>
        )}
        <div className="papel ticket rounded-t-[14px] pt-6 shadow-2xl">
          <div className="flex items-center justify-between gap-3">
            <p className="eyebrow">Nuevo ingreso en vivo</p>
            <p className="num text-xs text-ink-500">{time}</p>
          </div>
          <p className="display mt-3 text-5xl text-ink-900">Pedido nuevo</p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <span className="display text-3xl text-ember-ink">{order.code}</span>
            <FulfillmentChip order={order} tableLabel={tableLabel} />
          </div>
          <p className="mt-2 text-sm font-semibold text-ink-900">{order.customer_name}</p>

          <div className="perf my-4" />

          <ul className="space-y-2">
            {order.items.slice(0, 5).map((item) => (
              <li key={item.id} className="flex items-baseline justify-between gap-3 text-[15px] text-ink-900">
                <span>
                  <span className="num font-semibold">{item.quantity}×</span> {item.productName}
                </span>
                <span className="num text-sm text-ink-500">
                  {formatMoney(item.lineTotalCents, { currency })}
                </span>
              </li>
            ))}
            {order.items.length === 0 && (
              <li className="skeleton h-5 w-2/3" aria-label="Cargando los productos" />
            )}
            {order.items.length > 5 && (
              <li className="text-sm text-ink-500">y {order.items.length - 5} más…</li>
            )}
          </ul>

          <div className="perf my-4" />

          <div className="flex items-baseline justify-between">
            <span className="eyebrow">Total</span>
            <span className="num text-3xl font-semibold text-ink-900">
              {formatMoney(order.total_cents, { currency })}
            </span>
          </div>

          <button
            type="button"
            autoFocus
            onClick={onAccept}
            className="display mt-5 flex min-h-16 w-full items-center justify-center gap-2 rounded-[10px] bg-ember text-2xl tracking-wide text-[#241b14] active:translate-y-px"
          >
            <ChefHat className="size-6" aria-hidden />
            Ver y aceptar
          </button>
          <button
            type="button"
            onClick={onSnooze}
            className="mt-1 mb-4 flex min-h-touch w-full items-center justify-center gap-2 text-sm font-medium text-ink-500 hover:text-ink-900"
          >
            <BellOff className="size-4" aria-hidden />
            Silenciar 5 min
          </button>
        </div>
        <TicketEdge />
      </div>
    </div>
  );
}

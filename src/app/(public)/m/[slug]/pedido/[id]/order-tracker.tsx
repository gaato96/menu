"use client";

import { Check } from "lucide-react";
import { useEffect, useState } from "react";

import type { FulfillmentType, OrderStatus } from "@/lib/orders/status";
import { isTerminal, trackSteps } from "@/lib/orders/tracking";
import { cn } from "@/lib/utils";

/**
 * "Seguimiento en vivo": the order's step, refreshed every 15 seconds while
 * it is moving, and paused when the tab is hidden. Stops by itself once the
 * order is delivered or cancelled.
 */
export function OrderTracker({
  orderId,
  initialStatus,
  fulfillment,
}: {
  orderId: string;
  initialStatus: OrderStatus;
  fulfillment: FulfillmentType;
}) {
  const [status, setStatus] = useState<OrderStatus>(initialStatus);

  useEffect(() => {
    if (isTerminal(status)) return;
    let cancelled = false;
    async function poll() {
      if (document.visibilityState !== "visible") return;
      try {
        const res = await fetch(`/api/orders/${orderId}/status`, { cache: "no-store" });
        if (!res.ok) return;
        const body = (await res.json()) as { status: OrderStatus };
        if (!cancelled) setStatus(body.status);
      } catch {
        // Offline for a moment: the next tick tries again.
      }
    }
    const id = window.setInterval(poll, 15_000);
    document.addEventListener("visibilitychange", poll);
    return () => {
      cancelled = true;
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", poll);
    };
  }, [orderId, status]);

  if (status === "cancelled") {
    return (
      <div className="rounded-xl bg-danger-soft px-4 py-3 text-sm font-semibold text-danger">
        El local canceló este pedido. Escribiles por WhatsApp si tenés dudas.
      </div>
    );
  }

  const steps = trackSteps(status, fulfillment);
  return (
    <div className="rounded-xl bg-ink-100 px-4 py-4">
      <div className="flex items-center justify-between">
        <p className="eyebrow">Seguimiento en vivo</p>
        {!isTerminal(status) && (
          <span className="flex items-center gap-1.5 text-xs font-semibold text-ink-500">
            <span className="size-1.5 animate-breathe rounded-full bg-brand" aria-hidden />
            se actualiza solo
          </span>
        )}
      </div>
      <ol className="mt-3 space-y-0" aria-live="polite">
        {steps.map((step, i) => (
          <li key={step.label} className="relative flex gap-3 pb-4 last:pb-0">
            {i < steps.length - 1 && (
              <span
                aria-hidden
                className={cn(
                  "absolute top-7 left-[13px] h-[calc(100%-1.25rem)] w-0.5",
                  step.state === "done" ? "bg-brand" : "bg-ink-200",
                )}
              />
            )}
            <span
              className={cn(
                "relative flex size-7 shrink-0 items-center justify-center rounded-full border-2",
                step.state === "done" && "border-brand bg-brand text-brand-fg",
                step.state === "current" && "border-brand bg-surface",
                step.state === "todo" && "border-ink-200 bg-surface",
              )}
            >
              {step.state === "done" ? (
                <Check className="size-4" aria-hidden />
              ) : step.state === "current" ? (
                <span className="size-2.5 animate-breathe rounded-full bg-brand" aria-hidden />
              ) : null}
            </span>
            <span
              className={cn(
                "pt-0.5 text-[15px]",
                step.state === "current" ? "font-bold text-ink-900" : step.state === "done" ? "text-ink-700" : "text-ink-400",
              )}
            >
              {step.label}
              {step.state === "current" && <span className="sr-only"> (ahora)</span>}
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}

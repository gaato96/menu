"use client";

import { Bike, ChevronLeft, Store, Utensils, WifiOff } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import { SoundUnlockBanner } from "@/components/board/sound-unlock-banner";
import { useAudioAlert } from "@/hooks/use-audio-alert";
import { useNow } from "@/hooks/use-now";
import { useOrderRealtime } from "@/hooks/use-order-realtime";
import { useWakeLock } from "@/hooks/use-wake-lock";
import { canReverseOrders } from "@/lib/auth/roles";
import type { BoardOrder } from "@/lib/orders/board-queries";
import { formatClock } from "@/lib/orders/late";
import { isKitchenOrder } from "@/lib/orders/kitchen-queries";
import type { StaffRole } from "@/lib/orders/status";
import { updateOrderStatus } from "@/lib/orders/update-status";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

const ADVANCE_LABEL: Record<string, string> = {
  confirmed: "Empezar a cocinar",
  in_kitchen: "Listo",
};

/**
 * A tap-only queue for a screen mounted above a flat-top, read from arm's
 * length by someone with grease on their hands: no drag & drop, no hover, one
 * undo per comanda. Reuses the board's own realtime hook rather than a
 * second subscription — one WebSocket per tablet, not one per screen.
 */
export function KitchenBoard({
  businessId,
  role,
  initialOrders,
  tableNames,
  prepMinutes,
  timeZone,
}: {
  businessId: string;
  role: StaffRole;
  initialOrders: BoardOrder[];
  tableNames: Record<string, string>;
  prepMinutes: number;
  timeZone: string;
}) {
  const now = useNow(1000);
  const clock = new Intl.DateTimeFormat("es-AR", { timeZone, hour: "2-digit", minute: "2-digit", hour12: false }).format(now);
  const { orders: allOrders, connected } = useOrderRealtime(businessId, initialOrders);
  const audio = useAudioAlert();
  useWakeLock();

  const [supabase] = useState(() => createClient());
  const [busyId, setBusyId] = useState<string | null>(null);
  const knownIds = useRef(new Set(initialOrders.filter(isKitchenOrder).map((o) => o.id)));

  const orders = allOrders
    .filter(isKitchenOrder)
    .sort((a, b) => new Date(a.status_changed_at).getTime() - new Date(b.status_changed_at).getTime());

  // A new arrival is any id the kitchen hasn't seen yet — covers both a fresh
  // confirmation and an order the board reopened back into the queue.
  useEffect(() => {
    const currentIds = new Set(orders.map((o) => o.id));
    const hasNewArrival = orders.some((o) => !knownIds.current.has(o.id));
    if (hasNewArrival && audio.unlocked) audio.startAlert();
    knownIds.current = currentIds;
    // audio identity is stable across renders (see useAudioAlert); only the
    // order list should re-run this.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orders]);

  async function advance(order: BoardOrder) {
    audio.stopAlert();
    const status =
      order.status === "confirmed"
        ? "in_kitchen"
        : order.fulfillment_type === "delivery"
          ? "on_the_way"
          : "ready_for_pickup";
    setBusyId(order.id);
    const result = await updateOrderStatus(supabase, order.id, status);
    setBusyId(null);
    if (!result.ok) toast.error(result.message);
  }

  async function undo(order: BoardOrder) {
    setBusyId(order.id);
    const result = await updateOrderStatus(supabase, order.id, "confirmed");
    setBusyId(null);
    if (!result.ok) toast.error(result.message);
  }

  const cooking = orders.filter((o) => o.status === "in_kitchen");
  const avgMinutes = cooking.length
    ? Math.round(cooking.reduce((sum, o) => sum + (now - Date.parse(o.status_changed_at)), 0) / cooking.length / 60_000)
    : null;

  return (
    <div className="flex flex-1 flex-col">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
        <span className="num text-lg text-ink-700">
          <span className="font-semibold text-ink-900">{cooking.length}</span> en cocina
          <span className="mx-2 text-ink-300">·</span>
          <span className="font-semibold text-ink-900">{orders.length - cooking.length}</span> por empezar
          {avgMinutes !== null && (
            <>
              <span className="mx-2 text-ink-300">·</span>
              promedio <span className="font-semibold text-ink-900">{avgMinutes} min</span>
            </>
          )}
        </span>
        {!connected && (
          <span className="flex items-center gap-1.5 text-sm font-medium text-ember">
            <WifiOff className="size-4" aria-hidden />
            Reconectando…
          </span>
        )}
        <span className="num ml-auto text-3xl font-semibold text-ink-900">{clock}</span>
        {audio.unlocked && (
          <SoundUnlockBanner
            unlocked={audio.unlocked}
            muted={audio.muted}
            onUnlock={audio.unlock}
            onToggleMuted={audio.toggleMuted}
          />
        )}
      </div>

      {!audio.unlocked && (
        <div className="px-4 pb-2">
          <SoundUnlockBanner
            unlocked={audio.unlocked}
            muted={audio.muted}
            onUnlock={audio.unlock}
            onToggleMuted={audio.toggleMuted}
          />
        </div>
      )}

      {orders.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-2 px-6 text-center">
          <p className="display text-5xl text-ink-300">Sin comandas</p>
          <p className="text-lg text-ink-500">Buen momento para un mate.</p>
        </div>
      ) : (
        // Oldest first, left to right, like tickets clipped to a rail.
        <div className="flex flex-1 gap-5 overflow-x-auto p-4">
          {orders.map((order) => (
            <KitchenCard
              key={order.id}
              order={order}
              now={now}
              prepMinutes={prepMinutes}
              tableLabel={order.table_id ? tableNames[order.table_id] : null}
              busy={busyId === order.id}
              // Asking who CAN reverse, not listing who can't: a deny-list
              // silently grants the button to every role added later.
              canUndo={order.status === "in_kitchen" && canReverseOrders(role)}
              onAdvance={() => void advance(order)}
              onUndo={() => void undo(order)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function KitchenCard({
  order,
  now,
  prepMinutes,
  tableLabel,
  busy,
  canUndo,
  onAdvance,
  onUndo,
}: {
  order: BoardOrder;
  now: number;
  prepMinutes: number;
  tableLabel?: string | null;
  busy: boolean;
  canUndo: boolean;
  onAdvance: () => void;
  onUndo: () => void;
}) {
  const isCooking = order.status === "in_kitchen";
  const elapsedMs = now - Date.parse(order.status_changed_at);
  const sinceOrder = now - Date.parse(order.created_at);
  const limit = Math.max(1, prepMinutes) * 60_000;
  // Cream while there is time, ember when it is getting close, red past the
  // local's own preparation time.
  const tone = sinceOrder >= limit ? "late" : sinceOrder >= limit * 0.66 ? "warm" : "ok";
  const channel =
    order.fulfillment_type === "delivery"
      ? "Delivery"
      : order.fulfillment_type === "dine_in"
        ? `Mesa ${tableLabel ?? ""}`.trim()
        : "Retiro";

  return (
    <article
      className={cn(
        "flex w-[22rem] shrink-0 flex-col rounded-2xl border-2 bg-surface p-5",
        tone === "late" ? "border-danger" : isCooking ? "border-ember" : "border-ink-200",
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <span className="num text-6xl leading-none font-semibold text-ink-900">{order.code.replace("#", "")}</span>
        <span
          className={cn(
            "num rounded-lg px-2.5 py-1 text-3xl font-semibold",
            tone === "ok" && "text-ink-900",
            tone === "warm" && "bg-ember/15 text-ember",
            tone === "late" && "animate-late bg-danger-soft text-danger",
          )}
        >
          {formatClock(isCooking ? elapsedMs : sinceOrder)}
        </span>
      </div>

      <p className="display mt-3 flex items-center gap-2 text-3xl text-ink-700">
        {order.fulfillment_type === "delivery" ? (
          <Bike className="size-7" aria-hidden />
        ) : order.fulfillment_type === "dine_in" ? (
          <Utensils className="size-7" aria-hidden />
        ) : (
          <Store className="size-7" aria-hidden />
        )}
        {channel}
      </p>
      <p className="mt-1 truncate text-base text-ink-500">{order.customer_name}</p>

      <ul className="mt-4 flex-1 space-y-3 border-t-2 border-dashed border-ink-200 pt-4 text-[28px] leading-tight text-ink-900">
        {order.items.map((item) => (
          <li key={item.id}>
            <span className="num font-bold">{item.quantity}×</span> {item.productName}
            {item.options.map((o) => (
              <span key={o.groupName + o.optionName} className="block pl-10 text-xl font-semibold text-ember uppercase">
                + {o.optionName}
              </span>
            ))}
            {item.itemNotes && (
              <span className="block pl-10 text-xl font-semibold text-ember uppercase">{item.itemNotes}</span>
            )}
          </li>
        ))}
      </ul>

      {order.notes && <p className="mt-3 rounded-lg bg-ink-100 p-3 text-lg text-ink-700">{order.notes}</p>}

      <div className="mt-5 flex gap-2">
        {canUndo && (
          <button
            type="button"
            onClick={onUndo}
            disabled={busy}
            aria-label="Deshacer"
            className="flex min-h-[88px] shrink-0 items-center justify-center rounded-xl border-2 border-ink-200 px-4 text-ink-500 disabled:opacity-40"
          >
            <ChevronLeft className="size-7" aria-hidden />
          </button>
        )}
        <button
          type="button"
          onClick={onAdvance}
          disabled={busy}
          className={cn(
            "display min-h-[88px] flex-1 rounded-xl text-4xl tracking-wide transition-transform active:translate-y-px disabled:opacity-40",
            isCooking ? "bg-[#1f4a38] text-[#f1ebdd]" : "bg-ember text-[#241b14]",
          )}
        >
          {ADVANCE_LABEL[order.status]}
        </button>
      </div>
    </article>
  );
}

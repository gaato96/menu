"use client";

import {
  DndContext,
  type DragEndEvent,
  type DragStartEvent,
  DragOverlay,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { useDroppable } from "@dnd-kit/core";
import { Ban, CheckCheck, WifiOff } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { setProductPaused } from "@/app/(panel)/panel/_actions/agotar";
import { AgotarDialog, PausedStrip, type PausedProduct } from "@/components/board/agotar";
import { BoardColumn } from "@/components/board/board-column";
import { CancelOrderDialog } from "@/components/board/cancel-order-dialog";
import { NewOrderAlert } from "@/components/board/new-order-alert";
import { OrderDetailSheet } from "@/components/board/order-detail-sheet";
import { PushEnableBanner } from "@/components/board/push-enable-banner";
import { SoundUnlockBanner } from "@/components/board/sound-unlock-banner";
import { useAudioAlert } from "@/hooks/use-audio-alert";
import { useOrderRealtime } from "@/hooks/use-order-realtime";
import { useWakeLock } from "@/hooks/use-wake-lock";
import { formatMoney } from "@/lib/money";
import { fetchOrderItems, type BoardOrder } from "@/lib/orders/board-queries";
import { buildComandaHtml, type PaperWidth, type PrintAuto } from "@/lib/printing/comanda";
import { printHtml } from "@/lib/printing/print";
import {
  BOARD_COLUMNS,
  type BoardColumnId,
  columnForStatus,
  nextStatus,
  statusForColumn,
  type StaffRole,
} from "@/lib/orders/status";
import { updateOrderStatus } from "@/lib/orders/update-status";
import { canReverseOrders } from "@/lib/auth/roles";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

export function Board({
  businessId,
  businessName,
  currency,
  role,
  initialOrders,
  zoneNames,
  tableNames,
  printing,
  timeZone,
  prepMinutes,
  initialPaused,
  openAgotar = false,
}: {
  businessId: string;
  businessName: string;
  currency: string;
  role: StaffRole;
  initialOrders: BoardOrder[];
  zoneNames: Record<string, string>;
  tableNames: Record<string, string>;
  /** Null when the kitchen_printing module is off. */
  printing: { paperMm: PaperWidth; auto: PrintAuto } | null;
  timeZone: string;
  /** business_settings.prep_time_minutes — past this a comanda is "demorada". */
  prepMinutes: number;
  /** Products paused from the board that come back tomorrow. */
  initialPaused: PausedProduct[];
  /** Arrived from "Agotar un producto" on Inicio. */
  openAgotar?: boolean;
}) {
  const { orders, setOrders, connected, setOnNewOrder } = useOrderRealtime(
    businessId,
    initialOrders,
  );
  const audio = useAudioAlert();
  useWakeLock();

  const [alertQueue, setAlertQueue] = useState<BoardOrder[]>([]);
  const [activeDrag, setActiveDrag] = useState<BoardOrder | null>(null);
  const [everReceivedOrder, setEverReceivedOrder] = useState(initialOrders.length > 0);
  const [cancelTarget, setCancelTarget] = useState<BoardOrder | null>(null);
  const [detailTarget, setDetailTarget] = useState<BoardOrder | null>(null);
  const [supabase] = useState(() => createClient());
  const [agotarOpen, setAgotarOpen] = useState(openAgotar && role !== "waiter");
  const [paused, setPaused] = useState<PausedProduct[]>(initialPaused);
  const canPause = role !== "waiter";

  function onPausedChange(product: PausedProduct, isPaused: boolean) {
    setPaused((cur) => {
      const rest = cur.filter((p) => p.id !== product.id);
      return isPaused ? [...rest, product] : rest;
    });
  }

  async function restoreProduct(product: PausedProduct) {
    const result = await setProductPaused(product.id, false);
    if (!result.ok) {
      toast.error(result.message);
      return;
    }
    onPausedChange(product, false);
    toast.success(`${product.name} volvió a la carta.`);
  }

  // "A" opens Agotar from anywhere on the board (not while typing).
  useEffect(() => {
    if (!canPause) return;
    function onKey(e: KeyboardEvent) {
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable)) return;
      if (e.key.toLowerCase() === "a" && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault();
        setAgotarOpen(true);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [canPause]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 150, tolerance: 8 } }),
  );

  function printOrder(order: BoardOrder) {
    if (!printing) return;
    printHtml(
      buildComandaHtml({
        order,
        businessName,
        currency,
        paperMm: printing.paperMm,
        zoneName: order.delivery_zone_id ? zoneNames[order.delivery_zone_id] : null,
        tableLabel: order.table_id ? tableNames[order.table_id] : null,
        timeZone,
      }),
    );
  }

  useEffect(() => {
    setOnNewOrder((order) => {
      setAlertQueue((prev) => [...prev, order]);
      setEverReceivedOrder(true);
      audio.startAlert();
      // A Realtime INSERT carries no items, so read them before printing —
      // a comanda without the dishes is worse than none.
      if (printing?.auto === "on_new") {
        void fetchOrderItems(supabase, order.id).then((items) => printOrder({ ...order, items }));
      }
    });
    // setOnNewOrder just assigns a ref inside the hook; identity is stable.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Blinking tab title — the one signal that survives the tablet's screen
  // going to another app or a background browser tab.
  useEffect(() => {
    const originalTitle = document.title;
    if (alertQueue.length === 0) return;

    let on = false;
    const interval = setInterval(() => {
      on = !on;
      document.title = on ? `● Pedido nuevo ${alertQueue[0].code}` : originalTitle;
    }, 1000);
    return () => {
      clearInterval(interval);
      document.title = originalTitle;
    };
  }, [alertQueue]);

  async function moveOrder(
    order: BoardOrder,
    status: BoardOrder["status"],
    options?: { cancelReason?: string },
  ) {
    const previous = order.status;
    setOrders((prev) => prev.map((o) => (o.id === order.id ? { ...o, status } : o)));

    const result = await updateOrderStatus(supabase, order.id, status, options);
    if (!result.ok) {
      setOrders((prev) => prev.map((o) => (o.id === order.id ? { ...o, status: previous } : o)));
      toast.error(result.message);
    }
  }

  function maybePrintOnKitchen(order: BoardOrder, target: BoardOrder["status"]) {
    if (printing?.auto === "on_kitchen" && target === "in_kitchen" && order.status !== "in_kitchen") {
      printOrder(order);
    }
  }

  function handleAdvance(order: BoardOrder) {
    const target = nextStatus(order.status, order.fulfillment_type);
    if (!target) return;
    maybePrintOnKitchen(order, target);
    void moveOrder(order, target);
  }

  function handleCancel(order: BoardOrder) {
    setCancelTarget(order);
  }

  function confirmCancel(reason: string) {
    if (cancelTarget) void moveOrder(cancelTarget, "cancelled", { cancelReason: reason });
    setCancelTarget(null);
  }

  function handleGoBack(order: BoardOrder) {
    // Simple, safe reverse map for the quick "retroceder" action.
    const back: Partial<Record<BoardOrder["status"], BoardOrder["status"]>> = {
      confirmed: "pending_payment",
      in_kitchen: "confirmed",
      on_the_way: "in_kitchen",
      ready_for_pickup: "in_kitchen",
    };
    const target = back[order.status];
    if (target) void moveOrder(order, target);
  }

  function handleDragStart(event: DragStartEvent) {
    setActiveDrag((event.active.data.current?.order as BoardOrder | undefined) ?? null);
  }

  function handleDragEnd(event: DragEndEvent) {
    setActiveDrag(null);
    const order = event.active.data.current?.order as BoardOrder | undefined;
    const columnId = event.over?.id as BoardColumnId | undefined;
    if (!order || !columnId) return;

    const target = statusForColumn(columnId, order.fulfillment_type);
    if (target === order.status) return;
    maybePrintOnKitchen(order, target);
    void moveOrder(order, target);
  }

  // Keep the open detail sheet live (a status change or a realtime item
  // top-up must reflect there too, not just on the card underneath it) by
  // adjusting state during render rather than in an effect — React's
  // documented pattern for "derive state from a prop/state change" (see the
  // same idiom in product-sheet.tsx). Safe from render loops because
  // setOrders/useOrderRealtime only ever replace the ONE changed order's
  // object; every other entry keeps its previous reference, so `fresh` is
  // reference-equal to `detailTarget` on any render that doesn't concern it.
  if (detailTarget) {
    const fresh = orders.find((o) => o.id === detailTarget.id) ?? null;
    if (fresh !== detailTarget) setDetailTarget(fresh);
  }

  function dismissAlert() {
    setAlertQueue((prev) => prev.slice(1));
    if (alertQueue.length <= 1) audio.stopAlert();
  }

  const currentAlert = alertQueue[0] ?? null;

  const live = orders.filter((o) => columnForStatus(o.status) !== "completed");
  const liveTotal = live.reduce((sum, o) => sum + o.total_cents, 0);
  const mainColumns = BOARD_COLUMNS.filter((c) => c.id !== "completed");
  const doneColumn = BOARD_COLUMNS.find((c) => c.id === "completed");

  return (
    <div className="flex flex-1 flex-col">
      <div className="space-y-2 px-3 pt-3 sm:px-5">
        {!audio.unlocked && (
          <SoundUnlockBanner
            unlocked={audio.unlocked}
            muted={audio.muted}
            onUnlock={audio.unlock}
            onToggleMuted={audio.toggleMuted}
          />
        )}
        <PushEnableBanner show={everReceivedOrder} />

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex min-w-0 items-center gap-3 rounded-xl border border-ink-200 bg-surface px-3 py-2">
            <span
              className={cn("size-2 shrink-0 rounded-full", connected ? "animate-breathe bg-success" : "bg-warning")}
              aria-hidden
            />
            {connected ? (
              <span className="num truncate text-sm text-ink-700">
                <span className="font-semibold text-ink-900">{live.length}</span> en curso
                <span className="mx-2 text-ink-300">·</span>
                <span className="font-semibold text-ember-ink">{formatMoney(liveTotal, { currency })}</span>
              </span>
            ) : (
              <span className="flex items-center gap-1.5 text-sm font-medium text-warning">
                <WifiOff className="size-4" aria-hidden />
                Reconectando…
              </span>
            )}
          </div>

          <div className="ml-auto flex items-center gap-2">
            {canPause && (
              <button
                type="button"
                onClick={() => setAgotarOpen(true)}
                className="flex min-h-touch items-center gap-2 rounded-lg border border-ink-200 px-3 text-sm font-semibold text-ink-900 hover:bg-ink-100"
                title="Atajo: tecla A"
              >
                <Ban className="size-4 text-danger" aria-hidden />
                Agotar
              </button>
            )}
            {audio.unlocked && (
              <SoundUnlockBanner
                unlocked={audio.unlocked}
                muted={audio.muted}
                onUnlock={audio.unlock}
                onToggleMuted={audio.toggleMuted}
              />
            )}
          </div>
        </div>

        <PausedStrip products={paused} onRestore={(p) => void restoreProduct(p)} />
      </div>

      <DndContext sensors={sensors} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
        <div className="flex flex-1 snap-x snap-mandatory gap-5 overflow-x-auto px-3 pt-4 pb-3 sm:snap-none sm:px-5">
          {mainColumns.map((column) => (
            <BoardColumn
              key={column.id}
              column={column}
              role={role}
              currency={currency}
              businessName={businessName}
              zoneNames={zoneNames}
              tableNames={tableNames}
              prepMinutes={prepMinutes}
              orders={orders.filter((o) => columnForStatus(o.status) === column.id)}
              onAdvance={handleAdvance}
              onCancel={handleCancel}
              onGoBack={handleGoBack}
              onOpenDetail={setDetailTarget}
              onPrint={printing ? printOrder : undefined}
            />
          ))}
          {doneColumn && <DoneDropZone id={doneColumn.id} label={doneColumn.label} dragging={!!activeDrag} />}
        </div>

        <DragOverlay>
          {activeDrag && (
            <div className="papel ticket shadow-ticket w-72 rotate-2 rounded-[14px] py-3">
              <div className="flex items-center justify-between">
                <span className="display text-2xl text-ink-900">{activeDrag.code}</span>
                <span className="num text-sm text-ink-700">
                  {formatMoney(activeDrag.total_cents, { currency })}
                </span>
              </div>
              <p className="truncate text-sm text-ink-700">{activeDrag.customer_name}</p>
            </div>
          )}
        </DragOverlay>
      </DndContext>

      {currentAlert && (
        <NewOrderAlert
          order={orders.find((o) => o.id === currentAlert.id) ?? currentAlert}
          currency={currency}
          queueLength={alertQueue.length}
          tableLabel={currentAlert.table_id ? tableNames[currentAlert.table_id] : null}
          onAccept={dismissAlert}
          onSnooze={() => {
            audio.snooze();
            setAlertQueue([]);
          }}
        />
      )}

      <AgotarDialog
        open={agotarOpen}
        onOpenChange={setAgotarOpen}
        businessId={businessId}
        onPausedChange={onPausedChange}
      />

      <CancelOrderDialog
        order={cancelTarget}
        onConfirm={confirmCancel}
        onOpenChange={(open) => {
          if (!open) setCancelTarget(null);
        }}
      />

      <OrderDetailSheet
        order={detailTarget}
        currency={currency}
        zoneNames={zoneNames}
        tableNames={tableNames}
        advanceLabel={detailTarget ? advanceLabelFor(detailTarget) : null}
        onAdvance={(o) => {
          handleAdvance(o);
          setDetailTarget(null);
        }}
        onPrint={printing ? printOrder : undefined}
        canCancel={canReverseOrders(role)}
        onCancel={(o) => {
          setDetailTarget(null);
          handleCancel(o);
        }}
        onOpenChange={(open) => {
          if (!open) setDetailTarget(null);
        }}
      />
    </div>
  );
}

/**
 * "Entregados": a slim drop target at the end of the board. Completed orders
 * leave the board, so there is nothing to list — it only has to be somewhere
 * to drop a card.
 */
function DoneDropZone({ id, label, dragging }: { id: string; label: string; dragging: boolean }) {
  const { setNodeRef, isOver } = useDroppable({ id });
  return (
    <div
      ref={setNodeRef}
      className={cn(
        "hidden w-16 shrink-0 flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed transition-colors sm:flex",
        isOver ? "border-success bg-success-soft text-success" : "border-ink-200 text-ink-400",
        dragging && !isOver && "border-ink-300 text-ink-500",
      )}
    >
      <CheckCheck className="size-5" aria-hidden />
      <span className="display text-xl [writing-mode:vertical-rl]">{label}</span>
    </div>
  );
}

function advanceLabelFor(order: BoardOrder): string | null {
  switch (order.status) {
    case "pending_payment":
      return "Confirmar";
    case "confirmed":
      return "Pasar a cocina";
    case "in_kitchen":
      return order.fulfillment_type === "delivery" ? "Salió" : order.fulfillment_type === "dine_in" ? "Listo para servir" : "Listo para retirar";
    case "on_the_way":
    case "ready_for_pickup":
      return "Entregado";
    default:
      return null;
  }
}

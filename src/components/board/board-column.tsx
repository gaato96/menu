"use client";

import { useDroppable } from "@dnd-kit/core";

import { OrderCard } from "@/components/board/order-card";
import type { BoardOrder } from "@/lib/orders/board-queries";
import type { BoardColumn as BoardColumnDef, StaffRole } from "@/lib/orders/status";
import { cn } from "@/lib/utils";

const TONE_BAR: Record<BoardColumnDef["tone"], string> = {
  pending: "bg-ember",
  confirmed: "bg-status-confirmed",
  kitchen: "bg-status-kitchen",
  transit: "bg-status-transit",
  done: "bg-status-done",
};

const TONE_COUNT: Record<BoardColumnDef["tone"], string> = {
  pending: "text-ember",
  confirmed: "text-status-confirmed",
  kitchen: "text-status-kitchen",
  transit: "text-status-transit",
  done: "text-status-done",
};

const ASIDE: Partial<Record<BoardColumnDef["id"], string>> = {
  pending_payment: "Pase rápido",
  confirmed: "Por cocinar",
  in_kitchen: "En la plancha",
  ready: "Esperando cadete o cliente",
};

export function BoardColumn({
  column,
  orders,
  role,
  currency,
  businessName,
  zoneNames,
  tableNames,
  prepMinutes,
  onAdvance,
  onCancel,
  onGoBack,
  onOpenDetail,
  onPrint,
}: {
  column: BoardColumnDef;
  orders: BoardOrder[];
  role: StaffRole;
  currency: string;
  businessName: string;
  zoneNames: Record<string, string>;
  tableNames: Record<string, string>;
  prepMinutes: number;
  onAdvance: (order: BoardOrder) => void;
  onCancel: (order: BoardOrder) => void;
  onGoBack: (order: BoardOrder) => void;
  onOpenDetail: (order: BoardOrder) => void;
  /** Present only when the kitchen_printing module is on. */
  onPrint?: (order: BoardOrder) => void;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: column.id });
  const isNew = column.id === "pending_payment";

  return (
    // On a phone each column is a page (85vw + scroll snap) with a sliver of
    // the next one showing; on the counter tablet they sit side by side.
    <section
      aria-label={column.label}
      className={cn(
        "relative flex w-[85vw] max-w-[26rem] shrink-0 snap-start flex-col sm:w-auto sm:min-w-[15.5rem] sm:flex-1",
        // The perforation notches and the ticket teeth take this colour.
        "[--notch:var(--color-ink-50)]",
        isNew && orders.length > 0 && "glow-ember rounded-t-2xl",
      )}
    >
      <header className="px-1 pt-1 pb-3">
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="display text-3xl text-ink-900">
            {column.label}{" "}
            <span className={cn("num text-2xl", TONE_COUNT[column.tone])}>{orders.length}</span>
          </h2>
          {ASIDE[column.id] && <span className="eyebrow hidden truncate 2xl:block">{ASIDE[column.id]}</span>}
        </div>
        <span className={cn("mt-2 block h-1 w-16 rounded-full", TONE_BAR[column.tone])} aria-hidden />
      </header>

      <div
        ref={setNodeRef}
        className={cn(
          "flex-1 space-y-4 overflow-y-auto rounded-xl p-1 pb-24 transition-colors",
          isOver && "bg-ink-100/70 ring-2 ring-ink-200",
        )}
      >
        {orders.length === 0 && (
          <div className="flex h-28 items-center justify-center rounded-xl border-2 border-dashed border-ink-200 text-sm text-ink-400">
            {isNew ? "Esperando pedidos" : "Vacío"}
          </div>
        )}
        {orders.map((order) => (
          <OrderCard
            key={order.id}
            order={order}
            role={role}
            currency={currency}
            businessName={businessName}
            zoneName={order.delivery_zone_id ? zoneNames[order.delivery_zone_id] : null}
            tableLabel={order.table_id ? tableNames[order.table_id] : null}
            prepMinutes={prepMinutes}
            onAdvance={() => onAdvance(order)}
            onCancel={() => onCancel(order)}
            onGoBack={() => onGoBack(order)}
            onOpenDetail={() => onOpenDetail(order)}
            onPrint={onPrint ? () => onPrint(order) : undefined}
          />
        ))}
      </div>
    </section>
  );
}

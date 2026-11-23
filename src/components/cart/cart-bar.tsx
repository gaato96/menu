"use client";

import { ShoppingBag } from "lucide-react";

import { formatMoney } from "@/lib/money";

/** Sticky bottom bar, only present once the cart has something in it. */
export function CartBar({
  itemCount,
  totalCents,
  currency,
  onOpen,
}: {
  itemCount: number;
  totalCents: number;
  currency: string;
  onOpen: () => void;
}) {
  if (itemCount === 0) return null;

  return (
    <div
      className="fixed inset-x-0 bottom-0 z-30 mx-auto max-w-2xl px-3 pb-3"
      style={{ paddingBottom: "max(1rem, env(safe-area-inset-bottom))" }}
    >
      <button
        type="button"
        onClick={onOpen}
        className="flex min-h-16 w-full items-center gap-3 rounded-2xl border border-ink-200 bg-surface p-2 pl-3 text-left shadow-2xl active:translate-y-px"
      >
        <span className="relative flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand text-brand-fg">
          <ShoppingBag className="size-5" aria-hidden />
          <span className="num absolute -top-1.5 -right-1.5 flex size-6 items-center justify-center rounded-full bg-ink-900 text-xs font-bold text-ink-50">
            {itemCount}
          </span>
        </span>
        <span className="min-w-0 flex-1">
          <span className="eyebrow block">Tu pedido</span>
          <span className="block font-semibold text-ink-900">Ver pedido</span>
        </span>
        <span className="num flex min-h-12 items-center rounded-xl bg-brand px-4 text-lg font-semibold text-brand-fg">
          {formatMoney(totalCents, { currency })}
        </span>
      </button>
    </div>
  );
}

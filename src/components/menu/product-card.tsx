"use client";

import { Plus } from "lucide-react";
import Image from "next/image";

import { formatMoney } from "@/lib/money";
import type { DisplayProduct } from "@/lib/menu/types";
import { cn } from "@/lib/utils";

/** One dish in the list: words on the left, the plate on the right. */
export function ProductCard({
  product,
  currency,
  onSelect,
}: {
  product: DisplayProduct;
  currency: string;
  onSelect: () => void;
}) {
  const hasOptions = product.groups.length > 0;

  return (
    <button
      type="button"
      onClick={onSelect}
      disabled={!product.is_available}
      className={cn(
        "flex w-full items-stretch gap-3 rounded-2xl border border-ink-200 bg-surface p-3 text-left transition-transform",
        product.is_available ? "active:translate-y-px" : "opacity-55",
      )}
    >
      <div className="flex min-w-0 flex-1 flex-col py-1 pl-1">
        <p className="text-lg leading-tight font-semibold text-ink-900">{product.name}</p>
        {product.description && (
          <p className="mt-1 line-clamp-2 text-sm text-ink-500">{product.description}</p>
        )}
        <div className="mt-auto flex flex-wrap items-center gap-2 pt-3">
          <span className="num text-xl font-semibold text-ink-900">
            {hasOptions && <span className="text-sm font-normal text-ink-500">desde </span>}
            {formatMoney(product.base_price_cents, { currency })}
          </span>
          {product.is_available ? (
            <span className="flex min-h-9 items-center gap-1 rounded-full bg-brand px-3 text-xs font-bold tracking-wider text-brand-fg uppercase">
              <Plus className="size-3.5" aria-hidden />
              Agregar
            </span>
          ) : (
            <span className="rounded-full bg-ink-100 px-2.5 py-1 text-xs font-semibold text-ink-500">Agotado</span>
          )}
        </div>
      </div>

      {/* 3:4, not square: the source photos are vertical. */}
      <div className="aspect-3/4 w-24 shrink-0 overflow-hidden rounded-xl bg-ink-100">
        {product.image_url && (
          <Image src={product.image_url} alt="" width={192} height={256} className="size-full object-cover" />
        )}
      </div>
    </button>
  );
}

/** A large photo tile for "Lo más pedido". */
export function FeaturedCard({
  product,
  currency,
  onSelect,
}: {
  product: DisplayProduct;
  currency: string;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className="w-64 shrink-0 snap-start overflow-hidden rounded-2xl border border-ink-200 bg-surface text-left active:translate-y-px"
    >
      <div className="aspect-[4/3] w-full bg-ink-100">
        {product.image_url && (
          <Image src={product.image_url} alt="" width={512} height={384} className="size-full object-cover" />
        )}
      </div>
      <div className="flex items-end justify-between gap-2 p-3">
        <div className="min-w-0">
          <p className="truncate font-semibold text-ink-900">{product.name}</p>
          <p className="num mt-1 text-lg font-semibold text-ink-900">
            {formatMoney(product.base_price_cents, { currency })}
          </p>
        </div>
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand text-brand-fg">
          <Plus className="size-5" aria-hidden />
        </span>
      </div>
    </button>
  );
}

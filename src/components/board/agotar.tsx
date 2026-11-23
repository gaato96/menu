"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { Ban, Search, X } from "lucide-react";
import { useEffect, useMemo, useState, useTransition } from "react";
import { toast } from "sonner";

import { setProductPaused } from "@/app/(panel)/panel/_actions/agotar";
import { Switch } from "@/components/ui/switch";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

export interface PausedProduct {
  id: string;
  name: string;
  restoreAt: string | null;
}

type Row = { id: string; name: string; available: boolean; restoreAt: string | null; category: string };

function restoreLabel(iso: string | null) {
  if (!iso) return "hasta que lo vuelvas a prender";
  const d = new Date(iso);
  const sameDay = d.toDateString() === new Date().toDateString();
  return `${sameDay ? "hoy" : "mañana"} a las ${d.toLocaleTimeString("es-AR", { hour: "2-digit", minute: "2-digit", hour12: false })}`;
}

/**
 * "¿Qué se terminó?" — pause a product without leaving the board. Opens with
 * the "Agotar" button or with the A key (when nothing is being typed).
 */
export function AgotarDialog({
  open,
  onOpenChange,
  businessId,
  onPausedChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  businessId: string;
  onPausedChange: (product: PausedProduct, paused: boolean) => void;
}) {
  const [supabase] = useState(() => createClient());
  const [rows, setRows] = useState<Row[] | null>(null);
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    void supabase
      .from("products")
      .select("id, name, is_available, restore_at, sort_order, categories(name, sort_order)")
      .eq("business_id", businessId)
      .order("sort_order")
      .then(({ data }) => {
        if (cancelled) return;
        const list = (data ?? []).map((p) => {
          const cat = p.categories as unknown as { name: string; sort_order: number } | null;
          return {
            id: p.id,
            name: p.name,
            available: p.is_available,
            restoreAt: p.restore_at,
            category: cat?.name ?? "",
            catOrder: cat?.sort_order ?? 0,
          };
        });
        list.sort((a, b) => a.catOrder - b.catOrder);
        setRows(list);
      });
    return () => {
      cancelled = true;
    };
  }, [open, supabase, businessId]);

  const filtered = useMemo(() => {
    if (!rows) return null;
    const q = query.trim().toLowerCase();
    return q ? rows.filter((r) => r.name.toLowerCase().includes(q) || r.category.toLowerCase().includes(q)) : rows;
  }, [rows, query]);

  function toggle(row: Row, available: boolean) {
    setBusy(row.id);
    startTransition(async () => {
      const result = await setProductPaused(row.id, !available);
      setBusy(null);
      if (!result.ok) {
        toast.error(result.message);
        return;
      }
      setRows((cur) =>
        cur?.map((r) => (r.id === row.id ? { ...r, available, restoreAt: result.restoreAt } : r)) ?? null,
      );
      onPausedChange({ id: row.id, name: row.name, restoreAt: result.restoreAt }, !available);
      toast.success(
        available
          ? `${row.name} volvió a la carta.`
          : `${row.name} se sacó de la carta. Vuelve ${restoreLabel(result.restoreAt)}.`,
      );
    });
  }

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-[#100e0c]/70 backdrop-blur-sm data-[state=open]:animate-in data-[state=open]:fade-in" />
        <Dialog.Content className="plancha fixed inset-x-3 top-[8vh] z-50 mx-auto flex max-h-[80dvh] max-w-lg flex-col overflow-hidden rounded-2xl border border-ink-200 bg-surface shadow-2xl data-[state=open]:animate-in data-[state=open]:fade-in data-[state=open]:zoom-in-95">
          <div className="flex items-center gap-3 border-b border-ink-200 px-4">
            <Search className="size-5 shrink-0 text-ink-500" aria-hidden />
            <Dialog.Title className="sr-only">Agotar un producto</Dialog.Title>
            <input
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="¿Qué se terminó?"
              aria-label="Buscar producto"
              className="min-h-16 flex-1 bg-transparent text-xl text-ink-900 outline-none placeholder:text-ink-400"
            />
            <Dialog.Close
              aria-label="Cerrar"
              className="flex size-touch items-center justify-center rounded-lg text-ink-500 hover:bg-ink-100"
            >
              <X className="size-5" aria-hidden />
            </Dialog.Close>
          </div>
          <Dialog.Description className="px-4 pt-3 text-xs text-ink-500">
            Lo que apagues sale de la carta al instante y vuelve solo mañana a las 9.
          </Dialog.Description>

          <ul className="flex-1 overflow-y-auto px-2 py-2">
            {filtered === null &&
              Array.from({ length: 6 }, (_, i) => (
                <li key={i} className="px-2 py-2">
                  <div className="skeleton h-10" />
                </li>
              ))}
            {filtered?.length === 0 && (
              <li className="px-3 py-8 text-center text-sm text-ink-500">No hay productos con ese nombre.</li>
            )}
            {filtered?.map((row) => (
              <li
                key={row.id}
                className={cn(
                  "flex items-center justify-between gap-3 rounded-lg px-3 py-1",
                  !row.available && "bg-danger-soft/60",
                )}
              >
                <div className="min-w-0">
                  <p className={cn("truncate font-medium", row.available ? "text-ink-900" : "text-danger")}>
                    {row.name}
                  </p>
                  <p className="truncate text-xs text-ink-500">
                    {row.available
                      ? row.category
                      : row.restoreAt
                        ? `Agotado · vuelve ${restoreLabel(row.restoreAt)}`
                        : "Apagado desde el menú"}
                  </p>
                </div>
                <Switch
                  checked={row.available}
                  disabled={busy === row.id}
                  label={undefined}
                  onCheckedChange={(next) => toggle(row, next)}
                />
              </li>
            ))}
          </ul>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

/** The paused products, as chips on top of the board. Tap the x to bring one back. */
export function PausedStrip({
  products,
  onRestore,
}: {
  products: PausedProduct[];
  onRestore: (product: PausedProduct) => void;
}) {
  if (products.length === 0) return null;
  return (
    <div className="flex items-center gap-2 overflow-x-auto px-1 pb-1">
      <span className="eyebrow flex shrink-0 items-center gap-1 !text-danger">
        <Ban className="size-3.5" aria-hidden />
        Agotado
      </span>
      {products.map((p) => (
        <span
          key={p.id}
          className="flex shrink-0 items-center gap-1 rounded-full border border-danger/40 bg-danger-soft py-0.5 pr-1 pl-3 text-sm font-medium text-danger"
        >
          {p.name}
          <button
            type="button"
            onClick={() => onRestore(p)}
            aria-label={`Volver a poner ${p.name} en la carta`}
            className="flex size-7 items-center justify-center rounded-full hover:bg-danger/15"
          >
            <X className="size-3.5" aria-hidden />
          </button>
        </span>
      ))}
    </div>
  );
}

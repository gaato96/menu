"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { ArrowRight, CornerDownLeft, Hash, Search, UtensilsCrossed } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

export interface PaletteLink {
  href: string;
  label: string;
  group: string;
}

type Result = { key: string; href: string; label: string; hint: string; icon: typeof Search };

/**
 * Ctrl+K (⌘K on a Mac): jump to any section, a product of the carta, or an
 * order by its number, without the mouse. Products only for those who can
 * edit the carta; everything is read through the session, so RLS scopes it.
 */
export function CommandPalette({
  open,
  onOpenChange,
  links,
  businessId,
  canEditMenu,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  links: PaletteLink[];
  businessId: string;
  canEditMenu: boolean;
}) {
  const router = useRouter();
  const [supabase] = useState(() => createClient());
  const [query, setQuery] = useState("");
  const [products, setProducts] = useState<{ id: string; name: string }[]>([]);
  const [cursor, setCursor] = useState(0);

  useEffect(() => {
    if (!open || !canEditMenu || products.length > 0) return;
    void supabase
      .from("products")
      .select("id, name")
      .eq("business_id", businessId)
      .order("name")
      .then(({ data }) => setProducts(data ?? []));
  }, [open, canEditMenu, products.length, supabase, businessId]);

  const results = useMemo<Result[]>(() => {
    const q = query.trim().toLowerCase();
    const out: Result[] = [];
    const code = q.replace(/^#/, "");
    if (/^\d{1,5}$/.test(code)) {
      out.push({
        key: `order-${code}`,
        href: `/panel/pedidos?q=${encodeURIComponent(code)}&from=2020-01-01`,
        label: `Buscar el pedido #${code.padStart(4, "0")}`,
        hint: "Pedidos",
        icon: Hash,
      });
    }
    for (const l of links) {
      if (!q || l.label.toLowerCase().includes(q)) {
        out.push({ key: l.href, href: l.href, label: l.label, hint: l.group, icon: ArrowRight });
      }
    }
    if (q.length >= 2) {
      for (const p of products) {
        if (p.name.toLowerCase().includes(q)) {
          out.push({
            key: p.id,
            href: `/panel/menu/producto/${p.id}`,
            label: p.name,
            hint: "Producto",
            icon: UtensilsCrossed,
          });
        }
        if (out.length > 30) break;
      }
    }
    return out;
  }, [query, links, products]);

  function go(r: Result | undefined) {
    if (!r) return;
    onOpenChange(false);
    setQuery("");
    router.push(r.href);
  }

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(o) => {
        onOpenChange(o);
        if (!o) {
          setQuery("");
          setCursor(0);
        }
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[60] bg-[#100e0c]/60 backdrop-blur-sm data-[state=open]:animate-in data-[state=open]:fade-in" />
        <Dialog.Content
          aria-describedby={undefined}
          className="papel fixed inset-x-3 top-[10vh] z-[61] mx-auto flex max-h-[70dvh] max-w-xl flex-col overflow-hidden rounded-2xl border border-ink-200 bg-paper shadow-2xl data-[state=open]:animate-in data-[state=open]:zoom-in-95 data-[state=open]:fade-in"
        >
          <Dialog.Title className="sr-only">Ir a…</Dialog.Title>
          <div className="flex items-center gap-3 border-b border-ink-200 px-4">
            <Search className="size-5 shrink-0 text-ink-500" aria-hidden />
            <input
              autoFocus
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setCursor(0);
              }}
              onKeyDown={(e) => {
                if (e.key === "ArrowDown") {
                  e.preventDefault();
                  setCursor((c) => Math.min(c + 1, results.length - 1));
                } else if (e.key === "ArrowUp") {
                  e.preventDefault();
                  setCursor((c) => Math.max(c - 1, 0));
                } else if (e.key === "Enter") {
                  e.preventDefault();
                  go(results[cursor]);
                }
              }}
              placeholder="Sección, producto o número de pedido"
              aria-label="Buscar"
              className="min-h-16 flex-1 bg-transparent text-lg text-ink-900 outline-none placeholder:text-ink-400"
            />
            <kbd className="num hidden rounded border border-ink-200 px-1.5 py-0.5 text-[11px] text-ink-500 sm:block">Esc</kbd>
          </div>
          <ul className="flex-1 overflow-y-auto p-2" role="listbox">
            {results.length === 0 && <li className="px-3 py-8 text-center text-sm text-ink-500">Sin resultados.</li>}
            {results.map((r, i) => (
              <li key={r.key} role="option" aria-selected={i === cursor}>
                <button
                  type="button"
                  onMouseEnter={() => setCursor(i)}
                  onClick={() => go(r)}
                  className={cn(
                    "flex min-h-12 w-full items-center gap-3 rounded-lg px-3 text-left",
                    i === cursor ? "bg-ink-900 text-ink-50" : "text-ink-900",
                  )}
                >
                  <r.icon className="size-4 shrink-0 opacity-70" aria-hidden />
                  <span className="flex-1 truncate font-medium">{r.label}</span>
                  <span className={cn("eyebrow", i === cursor && "!text-ink-300")}>{r.hint}</span>
                  {i === cursor && <CornerDownLeft className="size-4 opacity-70" aria-hidden />}
                </button>
              </li>
            ))}
          </ul>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

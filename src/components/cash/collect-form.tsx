"use client";

import { Banknote, CreditCard, Landmark, Smartphone } from "lucide-react";
import { useState, useTransition } from "react";

import { formatMoney, parseMoneyToCents } from "@/lib/money";
import { cn } from "@/lib/utils";
import type { CashPaymentMethod } from "@/types/database";

const METHODS: { value: CashPaymentMethod; label: string; icon: typeof Banknote }[] = [
  { value: "cash", label: "Efectivo", icon: Banknote },
  { value: "transfer", label: "Transferencia", icon: Landmark },
  { value: "mercadopago", label: "Mercado Pago", icon: Smartphone },
  { value: "card", label: "Tarjeta", icon: CreditCard },
];

/** Round amounts a customer typically hands over, above the total. */
export function quickBills(totalCents: number): number[] {
  const steps = [100_000, 500_000, 1_000_000, 2_000_000];
  const out = new Set<number>();
  for (const step of steps) {
    // The next bill boundary strictly above the total ("justo" covers equal).
    out.add((Math.floor(totalCents / step) + 1) * step);
    if (out.size >= 3) break;
  }
  return [...out].sort((a, b) => a - b).slice(0, 3);
}

/**
 * Charging one order: how it was paid, what the customer handed over (and the
 * change, computed live), discount and tip. Posts the same fields the
 * collectOrder Server Action always read.
 */
export function CollectForm({
  totalCents,
  currency,
  action,
}: {
  totalCents: number;
  currency: string;
  action: (formData: FormData) => Promise<{ ok?: true; error?: string } | undefined>;
}) {
  const [method, setMethod] = useState<CashPaymentMethod>("cash");
  const [paidWith, setPaidWith] = useState("");
  const [discount, setDiscount] = useState("");
  const [tip, setTip] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  const discountCents = parseMoneyToCents(discount) ?? 0;
  const tipCents = parseMoneyToCents(tip) ?? 0;
  const due = Math.max(0, totalCents - discountCents + tipCents);
  const paidCents = parseMoneyToCents(paidWith);
  const change = method === "cash" && paidCents !== null ? paidCents - due : null;

  return (
    <form
      action={(fd) => {
        setError(null);
        start(async () => {
          const result = await action(fd);
          if (result?.error) setError(result.error);
        });
      }}
      className="space-y-4"
    >
      <input type="hidden" name="method" value={method} />
      <div>
        <p className="eyebrow mb-2">Medio de pago</p>
        <div role="radiogroup" className="grid grid-cols-2 gap-1 rounded-xl bg-ink-100 p-1 sm:grid-cols-4">
          {METHODS.map((m) => (
            <button
              key={m.value}
              type="button"
              role="radio"
              aria-checked={method === m.value}
              onClick={() => setMethod(m.value)}
              className={cn(
                "flex min-h-12 items-center justify-center gap-2 rounded-lg px-2 text-sm font-semibold",
                method === m.value ? "bg-ink-900 text-ink-50" : "text-ink-700 hover:bg-ink-200/60",
              )}
            >
              <m.icon className="size-4" aria-hidden />
              {m.label}
            </button>
          ))}
        </div>
      </div>

      {method === "cash" && (
        <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
          <label className="block">
            <span className="eyebrow mb-1.5 block">Pagó con</span>
            <input
              value={paidWith}
              onChange={(e) => setPaidWith(e.target.value)}
              inputMode="decimal"
              placeholder="$ 0"
              className="num min-h-14 w-full rounded-[10px] border border-ink-200 bg-ink-50 px-4 text-2xl text-ink-900 outline-none focus:border-ember"
            />
          </label>
          <div className="flex items-end gap-1.5">
            {quickBills(due).map((bill) => (
              <button
                key={bill}
                type="button"
                onClick={() => setPaidWith(String(bill / 100))}
                className="num min-h-14 rounded-[10px] border border-ink-200 px-3 text-sm font-semibold text-ink-900 hover:bg-ink-100"
              >
                {formatMoney(bill, { currency })}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setPaidWith(String(due / 100))}
              className="min-h-14 rounded-[10px] bg-success-soft px-3 text-sm font-semibold text-success"
            >
              Justo
            </button>
          </div>
        </div>
      )}

      {change !== null && (
        <div
          className={cn(
            "flex items-center justify-between rounded-[10px] px-4 py-3",
            change >= 0 ? "bg-ember/15 text-ember-ink" : "bg-danger-soft text-danger",
          )}
          aria-live="polite"
        >
          <span className="display text-xl">{change >= 0 ? "Vuelto a entregar" : "Falta"}</span>
          <span className="num text-2xl font-semibold">{formatMoney(Math.abs(change), { currency })}</span>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3">
        <label className="block">
          <span className="eyebrow mb-1.5 block">Descuento</span>
          <input
            name="discount"
            value={discount}
            onChange={(e) => setDiscount(e.target.value)}
            inputMode="decimal"
            placeholder="$ 0"
            className="num min-h-12 w-full rounded-[10px] border border-ink-200 bg-ink-50 px-3 text-ink-900 outline-none focus:border-ember"
          />
        </label>
        <label className="block">
          <span className="eyebrow mb-1.5 block">Propina</span>
          <input
            name="tip"
            value={tip}
            onChange={(e) => setTip(e.target.value)}
            inputMode="decimal"
            placeholder="$ 0"
            className="num min-h-12 w-full rounded-[10px] border border-ink-200 bg-ink-50 px-3 text-ink-900 outline-none focus:border-ember"
          />
        </label>
      </div>

      {error && <p className="text-sm font-medium text-danger">{error}</p>}

      <button
        type="submit"
        disabled={pending || (change !== null && change < 0)}
        className="display flex min-h-16 w-full items-center justify-center gap-2 rounded-[10px] bg-ember text-2xl tracking-wide text-[#241b14] active:translate-y-px disabled:opacity-50"
      >
        {pending ? "Cobrando…" : `Cobrar ${formatMoney(due, { currency })}`}
      </button>
    </form>
  );
}

/**
 * Closing the drawer: the counted cash, and the difference against what the
 * system expects, live as it is typed.
 */
export function CloseForm({
  expectedCents,
  currency,
  action,
}: {
  expectedCents: number;
  currency: string;
  action: (formData: FormData) => Promise<{ ok?: true; error?: string } | undefined>;
}) {
  const [counted, setCounted] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const countedCents = parseMoneyToCents(counted);
  const diff = countedCents === null ? null : countedCents - expectedCents;

  return (
    <form
      onSubmit={(e) => {
        if (!window.confirm("¿Cerrar la caja? Después no se le pueden agregar cobros ni movimientos.")) {
          e.preventDefault();
        }
      }}
      action={(fd) => {
        setError(null);
        start(async () => {
          const result = await action(fd);
          if (result?.error) setError(result.error);
        });
      }}
      className="space-y-4"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="eyebrow mb-1.5 block">Efectivo contado</span>
          <input
            name="counted"
            required
            value={counted}
            onChange={(e) => setCounted(e.target.value)}
            inputMode="decimal"
            placeholder="$ 0"
            className="num min-h-14 w-full rounded-[10px] border border-ink-200 bg-ink-50 px-4 text-2xl text-ink-900 outline-none focus:border-ember"
          />
          <span className="mt-1.5 block text-xs text-ink-500">Contá billete por billete. Sin vales ni comprobantes.</span>
        </label>
        <div
          className={cn(
            "rounded-[10px] border px-4 py-3",
            diff === null && "border-ink-200 text-ink-500",
            diff !== null && diff === 0 && "border-success/40 bg-success-soft text-success",
            diff !== null && diff > 0 && "border-success/40 bg-success-soft text-success",
            diff !== null && diff < 0 && "border-danger/40 bg-danger-soft text-danger",
          )}
          aria-live="polite"
        >
          <p className="eyebrow !text-current">Diferencia</p>
          <p className="num mt-1 text-3xl font-semibold">
            {diff === null ? "—" : `${diff > 0 ? "+" : diff < 0 ? "−" : ""}${formatMoney(Math.abs(diff), { currency })}`}
          </p>
          <p className="mt-1 text-xs">
            {diff === null
              ? `Esperado ${formatMoney(expectedCents, { currency })}`
              : diff === 0
                ? "Cierra justo."
                : diff > 0
                  ? "Sobra en el cajón."
                  : "Falta en el cajón."}
          </p>
        </div>
      </div>
      <label className="block">
        <span className="eyebrow mb-1.5 block">Notas del cierre (opcional)</span>
        <textarea
          name="notes"
          rows={2}
          className="w-full rounded-[10px] border border-ink-200 bg-ink-50 px-3 py-2 text-ink-900 outline-none focus:border-ember"
        />
      </label>
      {error && <p className="text-sm font-medium text-danger">{error}</p>}
      <button
        type="submit"
        disabled={pending}
        className="display flex min-h-14 w-full items-center justify-center rounded-[10px] bg-[#1f4a38] text-xl tracking-wide text-[#f1ebdd] active:translate-y-px disabled:opacity-50"
      >
        {pending ? "Cerrando…" : "Cerrar caja"}
      </button>
    </form>
  );
}

import { ArrowLeft } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";
import { EmptyState, Figure, PageFrame, PageHeader, SectionTitle } from "@/components/ui/page-header";
import { requireModule, requireStaff } from "@/lib/auth/context";
import { businessRangeUtc, businessTodayDateStr } from "@/lib/business/date-range";
import { formatMoney } from "@/lib/money";
import { createClient } from "@/lib/supabase/server";
import type { CashMovementKind, CashPaymentMethod } from "@/types/database";

export const metadata = { title: "Reportes de caja" };
export const dynamic = "force-dynamic";

const METHOD_LABELS: Record<CashPaymentMethod, string> = {
  cash: "Efectivo",
  card: "Tarjeta",
  transfer: "Transferencia",
  mercadopago: "MercadoPago",
  other: "Otro",
};

const MOVEMENT_LABELS: Record<CashMovementKind, string> = {
  expense: "Gastos",
  income: "Ingresos",
  withdrawal: "Retiros",
};

export default async function CashReportsPage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string; to?: string }>;
}) {
  const staff = await requireStaff();
  requireModule(staff, "cash_register");
  const params = await searchParams;
  const supabase = await createClient();
  const currency = staff.business.currency;

  const today = businessTodayDateStr(staff.business.timezone);
  const from = params.from || today;
  const to = params.to || today;
  const { startIso, endIsoExclusive } = businessRangeUtc(from, to, staff.business.timezone);

  const [paymentsResult, movementsResult, sessionsResult] = await Promise.all([
    supabase
      .from("order_payments")
      .select("method, amount_cents, discount_cents, tip_cents, collected_cents")
      .gte("created_at", startIso)
      .lt("created_at", endIsoExclusive),
    supabase
      .from("cash_movements")
      .select("kind, amount_cents")
      .gte("created_at", startIso)
      .lt("created_at", endIsoExclusive),
    // Ranged on closed_at: a shift belongs to the day it was arqueado, which
    // is what an owner means by "el cierre del sábado" even when the drawer
    // opened on Friday evening.
    supabase
      .from("cash_sessions")
      .select("id, opened_at, closed_at, counted_cents, expected_cents, difference_cents")
      .not("closed_at", "is", null)
      .gte("closed_at", startIso)
      .lt("closed_at", endIsoExclusive)
      .order("closed_at", { ascending: false }),
  ]);

  const payments = paymentsResult.data ?? [];
  const movements = movementsResult.data ?? [];
  const sessions = sessionsResult.data ?? [];

  const gross = payments.reduce((total, p) => total + p.amount_cents, 0);
  const discounts = payments.reduce((total, p) => total + p.discount_cents, 0);
  const tips = payments.reduce((total, p) => total + p.tip_cents, 0);
  const collected = payments.reduce((total, p) => total + p.collected_cents, 0);

  const byMethod = (Object.keys(METHOD_LABELS) as CashPaymentMethod[])
    .map((method) => {
      const rows = payments.filter((p) => p.method === method);
      return { method, count: rows.length, cents: rows.reduce((t, p) => t + p.collected_cents, 0) };
    })
    .filter((row) => row.count > 0);

  const byMovement = (Object.keys(MOVEMENT_LABELS) as CashMovementKind[])
    .map((kind) => {
      const rows = movements.filter((m) => m.kind === kind);
      return { kind, count: rows.length, cents: rows.reduce((t, m) => t + m.amount_cents, 0) };
    })
    .filter((row) => row.count > 0);

  const netDifference = sessions.reduce((total, s) => total + (s.difference_cents ?? 0), 0);

  const methodColors: Record<string, string> = {
    cash: "bg-ember",
    transfer: "bg-[#1f4a38]",
    mercadopago: "bg-status-confirmed",
    card: "bg-ink-700",
    other: "bg-ink-300",
  };

  return (
    <PageFrame>
      <Link href="/panel/caja" className="eyebrow inline-flex items-center gap-1 hover:text-ink-900">
        <ArrowLeft className="size-3.5" aria-hidden />
        Volver a la caja
      </Link>
      <PageHeader
        className="mt-3"
        title="Turnos y arqueos"
        description="Lo cobrado, por medio de pago, y cómo cerró cada caja."
        actions={
          <form className="flex flex-wrap items-end gap-2">
            <div className="w-40">
              <Field label="Desde">
                <Input type="date" name="from" defaultValue={from} />
              </Field>
            </div>
            <div className="w-40">
              <Field label="Hasta">
                <Input type="date" name="to" defaultValue={to} />
              </Field>
            </div>
            <Button type="submit" variant="outline">
              Ver
            </Button>
          </form>
        }
      />

      <section className="mt-8 grid gap-8 border-y border-ink-200 py-6 lg:grid-cols-[1.4fr_1fr]">
        <div>
          <Figure
            size="xl"
            label="Total cobrado"
            value={formatMoney(collected, { currency })}
            hint="Bruto menos descuentos, más propinas. Las propinas no son facturación del local."
          />
          {collected > 0 && (
            <div className="mt-5">
              <div className="flex h-3 overflow-hidden rounded-full bg-ink-100">
                {byMethod.map((row) => (
                  <span
                    key={row.method}
                    className={methodColors[row.method]}
                    style={{ width: `${(row.cents / collected) * 100}%` }}
                  />
                ))}
              </div>
              <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1">
                {byMethod.map((row) => (
                  <li key={row.method} className="flex items-center gap-1.5 text-sm text-ink-700">
                    <span className={`size-2.5 rounded-full ${methodColors[row.method]}`} aria-hidden />
                    {METHOD_LABELS[row.method]}
                    <span className="num text-ink-900">{formatMoney(row.cents, { currency })}</span>
                    <span className="num text-xs text-ink-500">({row.count})</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
        <div className="grid grid-cols-2 gap-x-6 gap-y-5">
          <Figure label="Pedidos cobrados" value={String(payments.length)} />
          <Figure label="Bruto" value={formatMoney(gross, { currency })} />
          <Figure label="Descuentos" value={formatMoney(discounts, { currency })} />
          <Figure label="Propinas" value={formatMoney(tips, { currency })} />
        </div>
      </section>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1.4fr_1fr]">
        <section>
          <SectionTitle
            aside={
              sessions.length > 0 ? (
                <span className={netDifference < 0 ? "text-danger" : "text-success"}>
                  Diferencia acumulada {formatMoney(netDifference, { currency })}
                </span>
              ) : undefined
            }
          >
            Cierres
          </SectionTitle>
          {sessions.length === 0 ? (
            <EmptyState className="mt-4" title="Sin cierres en este rango" description="Probá con otras fechas." />
          ) : (
            <ul className="mt-3 divide-y divide-ink-200 border-t border-ink-200">
              {sessions.map((session) => {
                const diff = session.difference_cents ?? 0;
                return (
                  <li key={session.id} className="grid grid-cols-[1fr_auto] items-baseline gap-x-4 py-3">
                    <span className="num text-sm font-semibold text-ink-900">
                      {new Date(session.closed_at!).toLocaleString("es-AR", {
                        timeZone: staff.business.timezone,
                        dateStyle: "short",
                        timeStyle: "short",
                      })}
                    </span>
                    <span
                      className={`num text-sm font-semibold ${
                        diff < 0 ? "text-danger" : diff > 0 ? "text-success" : "text-ink-500"
                      }`}
                    >
                      {diff === 0 ? "justo" : `${diff > 0 ? "+" : "−"}${formatMoney(Math.abs(diff), { currency })}`}
                    </span>
                    <span className="num col-span-2 text-xs text-ink-500">
                      Contado {formatMoney(session.counted_cents ?? 0, { currency })} · esperado{" "}
                      {formatMoney(session.expected_cents ?? 0, { currency })}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section>
          <SectionTitle>Movimientos</SectionTitle>
          {byMovement.length === 0 ? (
            <p className="mt-3 text-sm text-ink-500">Sin movimientos en este rango.</p>
          ) : (
            <ul className="mt-3 divide-y divide-ink-200 border-t border-ink-200">
              {byMovement.map((row) => (
                <li key={row.kind} className="flex items-baseline justify-between gap-3 py-2.5">
                  <span className="text-sm text-ink-700">
                    {MOVEMENT_LABELS[row.kind]} <span className="num text-ink-500">· {row.count}</span>
                  </span>
                  <span className="num text-sm text-ink-900">
                    {row.kind === "income" ? "+" : "−"}
                    {formatMoney(row.cents, { currency })}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </PageFrame>
  );
}

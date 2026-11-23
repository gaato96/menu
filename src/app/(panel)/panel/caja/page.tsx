import Link from "next/link";
import { redirect } from "next/navigation";

import { ActionForm } from "@/components/panel/action-form";
import { ConfirmSubmitButton } from "@/components/panel/confirm-submit-button";
import { CloseForm, CollectForm } from "@/components/cash/collect-form";
import { Button } from "@/components/ui/button";
import { Field, Input, Select } from "@/components/ui/field";
import { PageHeader, SectionTitle } from "@/components/ui/page-header";
import { TicketEdge } from "@/components/ui/ticket-edge";
import { requireModule, requireStaff } from "@/lib/auth/context";
import { formatMoney } from "@/lib/money";
import { createClient } from "@/lib/supabase/server";
import type { CashMovementKind, CashPaymentMethod } from "@/types/database";

import {
  addCashMovement,
  closeCashSession,
  collectOrder,
  openCashSession,
  uncollectOrder,
} from "./actions";

export const metadata = { title: "Caja" };
export const dynamic = "force-dynamic";

const MOVEMENT_LABELS: Record<CashMovementKind, string> = {
  expense: "Gasto",
  income: "Ingreso",
  withdrawal: "Retiro",
};

const METHOD_LABELS: Record<CashPaymentMethod, string> = {
  cash: "Efectivo",
  card: "Tarjeta",
  transfer: "Transferencia",
  mercadopago: "MercadoPago",
  other: "Otro",
};

export default async function CashRegisterPage() {
  const staff = await requireStaff();
  requireModule(staff, "cash_register");
  // The drawer belongs to whoever is at the counter. Every cash_* policy is
  // `in ('owner', 'manager', 'cashier')`, so a mozo reaching this URL would
  // otherwise get a page that renders as "no hay caja abierta" and an "abrir
  // caja" button that fails — an explicit bounce is the honest answer.
  if (staff.role === "waiter") redirect("/panel");
  const supabase = await createClient();
  const currency = staff.business.currency;

  const { data: session } = await supabase
    .from("cash_sessions")
    .select("*")
    .is("closed_at", null)
    .maybeSingle();

  if (!session) {
    const { data: last } = await supabase
      .from("cash_sessions")
      .select("closed_at, counted_cents, expected_cents, difference_cents")
      .not("closed_at", "is", null)
      .order("closed_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    return (
      <main className="mx-auto grid w-full max-w-[1280px] gap-6 px-4 py-6 sm:px-8 lg:grid-cols-[1.2fr_1fr]">
        <div>
          <Header />
          <section className="mt-6 rounded-2xl border border-ink-200 bg-surface p-5 sm:p-6">
            <p className="eyebrow">Caja cerrada</p>
            <h2 className="display mt-1 text-3xl text-ink-900">Abrir caja</h2>
            <p className="mt-2 max-w-[55ch] text-sm text-ink-500">
              Poné con cuánto efectivo arrancás el turno. Si arrancás sin fondo, dejalo en cero.
            </p>
            <ActionForm action={openCashSession} className="mt-5">
              <div className="max-w-60">
                <Field label="Fondo inicial">
                  <Input name="openingFloat" inputMode="decimal" defaultValue="0" className="num text-xl" />
                </Field>
              </div>
              <Button type="submit" size="lg" className="mt-4">
                Abrir caja y empezar el turno
              </Button>
            </ActionForm>
          </section>
        </div>

        {last?.closed_at && (
          <aside className="self-start [--notch:var(--color-ink-50)]">
            <div className="papel ticket rounded-t-[14px] pt-5 pb-5 shadow-ticket">
              <p className="eyebrow">Último cierre</p>
              <p className="num mt-1 text-sm text-ink-700">
                {new Date(last.closed_at).toLocaleString("es-AR", {
                  timeZone: staff.business.timezone,
                  dateStyle: "short",
                  timeStyle: "short",
                })}
              </p>
              <div className="perf my-4" />
              <div className="space-y-2 text-sm">
                <ReceiptLine label="Contado" value={formatMoney(last.counted_cents ?? 0, { currency })} />
                <ReceiptLine label="Esperado" value={formatMoney(last.expected_cents ?? 0, { currency })} />
              </div>
              <div className="perf my-4" />
              <p className="flex items-baseline justify-between">
                <span className="eyebrow">Diferencia</span>
                <span className="num text-xl font-semibold">
                  <Difference cents={last.difference_cents ?? 0} currency={currency} />
                </span>
              </p>
            </div>
            <TicketEdge />
          </aside>
        )}
      </main>
    );
  }

  // Everything below belongs to the open session.
  const [movementsResult, paymentsResult, uncollectedResult] = await Promise.all([
    supabase
      .from("cash_movements")
      .select("*")
      .eq("cash_session_id", session.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("order_payments")
      .select("*")
      .eq("cash_session_id", session.id)
      .order("created_at", { ascending: false }),
    // Scoped to this shift, not to every uncollected order ever. Two reasons:
    // a shift should only account for its own takings, and on the day the
    // module is switched on every order in the history is technically
    // "uncollected" — an unbounded query would open the screen with hundreds
    // of old delivery orders that were paid in cash at the door years ago.
    //
    // Status is left alone beyond skipping cancellations: an order can
    // legitimately be paid before it is ready (mostrador) or after (mesa).
    supabase
      .from("orders")
      .select("id, code, customer_name, total_cents, status")
      .neq("status", "cancelled")
      .gte("created_at", session.opened_at)
      .order("created_at", { ascending: false }),
  ]);

  const movements = movementsResult.data ?? [];
  const payments = paymentsResult.data ?? [];
  const orders = uncollectedResult.data ?? [];
  const collectedIds = new Set(payments.map((p) => p.order_id));
  const pendingOrders = orders.filter((o) => !collectedIds.has(o.id));

  // Joined here rather than embedded in the query: the hand-written Database
  // type declares no relationships, so a PostgREST embed does not type-check.
  const orderCodes = new Map(orders.map((o) => [o.id, o.code]));

  const cashFromOrders = payments
    .filter((p) => p.method === "cash")
    .reduce((total, p) => total + p.collected_cents, 0);
  const movementsNet = movements.reduce(
    (total, m) => total + (m.kind === "income" ? m.amount_cents : -m.amount_cents),
    0,
  );
  // Mirrors close_cash_session exactly: only cash ever passed through the drawer.
  const expectedCents = session.opening_float_cents + cashFromOrders + movementsNet;

  const totalCollected = payments.reduce((total, p) => total + p.collected_cents, 0);
  const totalTips = payments.reduce((total, p) => total + p.tip_cents, 0);

  const cashCollected = payments.filter((p) => p.method === "cash").reduce((t, p) => t + p.collected_cents, 0);
  const digitalCollected = totalCollected - cashCollected;
  const openedAt = new Date(session.opened_at).toLocaleTimeString("es-AR", {
    timeZone: staff.business.timezone,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });

  return (
    <main className="mx-auto grid w-full max-w-[1400px] gap-6 px-3 py-5 sm:px-5 lg:grid-cols-[1.25fr_1fr]">
      {/* ---------------- Left: what is still to be charged ---------------- */}
      <div className="min-w-0 space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="display text-5xl text-ink-900">
              Sin cobrar <span className="num text-3xl text-ember-ink">({pendingOrders.length})</span>
            </h1>
            <p className="eyebrow mt-1">
              Total pendiente:{" "}
              <span className="text-ember-ink">
                {formatMoney(pendingOrders.reduce((t, o) => t + o.total_cents, 0), { currency })}
              </span>
            </p>
          </div>
          <Link
            href="/panel/caja/reportes"
            className="flex min-h-touch items-center rounded-lg border border-ink-200 px-3 text-sm font-semibold text-ink-700 hover:bg-ink-100"
          >
            Ver turnos anteriores
          </Link>
        </div>

        {pendingOrders.length === 0 && (
          <div className="rounded-2xl border-2 border-dashed border-ink-200 px-6 py-12 text-center">
            <p className="display text-3xl text-ink-400">Todo cobrado</p>
            <p className="mt-1 text-sm text-ink-500">Los pedidos de este turno van a aparecer acá.</p>
          </div>
        )}

        <ul className="space-y-3 [--notch:var(--color-ink-50)]">
          {pendingOrders.map((order, index) => (
            <li key={order.id}>
              <details open={index === 0} className="group papel ticket rounded-[14px] shadow-ticket">
                <summary className="flex min-h-16 cursor-pointer list-none items-center gap-3 py-3 [&::-webkit-details-marker]:hidden">
                  <span className="display text-3xl text-ink-900">{order.code}</span>
                  <span className="min-w-0 flex-1 truncate text-sm text-ink-700">{order.customer_name}</span>
                  <span className="num text-lg font-semibold text-ink-900">
                    {formatMoney(order.total_cents, { currency })}
                  </span>
                  <span className="display rounded-lg bg-[#241b14] px-4 py-2 text-lg tracking-wide text-[#f1ebdd] group-open:hidden">
                    Cobrar
                  </span>
                </summary>
                <div className="perf mb-4" />
                <div className="pb-5">
                  <CollectForm
                    totalCents={order.total_cents}
                    currency={currency}
                    action={collectOrder.bind(null, order.id)}
                  />
                </div>
              </details>
            </li>
          ))}
        </ul>

        {payments.length > 0 && (
          <section className="rounded-2xl border border-ink-200 bg-surface p-4 sm:p-5">
            <SectionTitle aside={`${payments.length} cobros`}>Cobros del turno</SectionTitle>
            <ul className="mt-3 divide-y divide-ink-200">
              {payments.map((payment) => (
                <li key={payment.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 py-2.5">
                  <span className="num text-sm font-semibold text-ink-900">
                    {orderCodes.get(payment.order_id) ?? "—"}
                  </span>
                  <span className="text-sm text-ink-500">{METHOD_LABELS[payment.method]}</span>
                  {payment.discount_cents > 0 && (
                    <span className="num text-xs text-ink-500">
                      desc. {formatMoney(payment.discount_cents, { currency })}
                    </span>
                  )}
                  {payment.tip_cents > 0 && (
                    <span className="num text-xs text-ink-500">
                      prop. {formatMoney(payment.tip_cents, { currency })}
                    </span>
                  )}
                  <span className="num ml-auto text-sm font-semibold text-ink-900">
                    {formatMoney(payment.collected_cents, { currency })}
                  </span>
                  <ActionForm action={uncollectOrder.bind(null, payment.id)}>
                    <ConfirmSubmitButton
                      confirmMessage="¿Anular este cobro? El pedido vuelve a quedar sin cobrar."
                      variant="ghost"
                      size="sm"
                      className="text-xs text-ink-500 hover:text-danger"
                    >
                      Anular
                    </ConfirmSubmitButton>
                  </ActionForm>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>

      {/* ---------------- Right: the shift as a receipt ---------------- */}
      <aside className="space-y-4 lg:sticky lg:top-20 lg:self-start">
        <div className="[--notch:var(--color-ink-50)]">
          <div className="papel ticket rounded-t-[14px] pt-6 pb-5 shadow-ticket">
            <p className="text-center">
              <span className="rounded-full bg-[#241b14] px-3 py-1 text-[11px] font-bold tracking-wider text-[#f1ebdd] uppercase">
                {staff.business.name}
              </span>
            </p>
            <h2 className="display mt-3 text-center text-4xl text-ink-900">Turno abierto</h2>
            <p className="num mt-1 text-center text-xs text-ink-500">desde las {openedAt}</p>
            <div className="perf my-4" />
            <div className="space-y-2 text-sm">
              <ReceiptLine label="Fondo inicial" value={formatMoney(session.opening_float_cents, { currency })} />
              <ReceiptLine label="Cobrado en efectivo" value={formatMoney(cashCollected, { currency })} />
              <ReceiptLine label="Cobrado digital" value={formatMoney(digitalCollected, { currency })} />
              <ReceiptLine label="Propinas" value={formatMoney(totalTips, { currency })} />
              <ReceiptLine
                label="Movimientos"
                value={`${movementsNet >= 0 ? "+" : "−"}${formatMoney(Math.abs(movementsNet), { currency })}`}
              />
            </div>
            <div className="mt-4 rounded-xl bg-[#241b14] px-4 py-4 text-center text-[#f1ebdd]">
              <p className="eyebrow !text-[#f0a04b]">Efectivo esperado en el cajón</p>
              <p className="num mt-1 text-4xl font-semibold">{formatMoney(expectedCents, { currency })}</p>
              <p className="mt-1 text-[11px] opacity-70">Fondo + efectivo cobrado ± movimientos</p>
            </div>
            {totalCollected > 0 && (
              <div className="mt-4">
                <div className="flex h-2 overflow-hidden rounded-full bg-ink-100">
                  <span className="bg-ember" style={{ width: `${(cashCollected / totalCollected) * 100}%` }} />
                  <span className="bg-[#1f4a38]" style={{ width: `${(digitalCollected / totalCollected) * 100}%` }} />
                </div>
                <p className="num mt-1.5 flex justify-between text-[11px] text-ink-500">
                  <span>Efectivo {Math.round((cashCollected / totalCollected) * 100)}%</span>
                  <span>Digital {Math.round((digitalCollected / totalCollected) * 100)}%</span>
                </p>
              </div>
            )}
          </div>
          <TicketEdge />
        </div>

        <section className="rounded-2xl border border-ink-200 bg-surface p-4 sm:p-5">
          <SectionTitle aside={movements.length ? `${movements.length}` : undefined}>Movimientos</SectionTitle>
          <p className="mt-1 text-xs text-ink-500">
            Lo que entra o sale del cajón sin ser un pedido: un proveedor, un retiro, cambio.
          </p>
          {movements.length > 0 && (
            <ul className="mt-3 divide-y divide-ink-200">
              {movements.map((movement) => (
                <li key={movement.id} className="flex items-baseline justify-between gap-3 py-2">
                  <span className="min-w-0 truncate text-sm text-ink-700">
                    <span className="text-ink-500">{MOVEMENT_LABELS[movement.kind]}</span> · {movement.concept}
                  </span>
                  <span
                    className={
                      movement.kind === "income"
                        ? "num text-sm font-semibold whitespace-nowrap text-success"
                        : "num text-sm font-semibold whitespace-nowrap text-danger"
                    }
                  >
                    {movement.kind === "income" ? "+" : "−"}
                    {formatMoney(movement.amount_cents, { currency })}
                  </span>
                </li>
              ))}
            </ul>
          )}
          <ActionForm
            action={addCashMovement.bind(null, session.id)}
            className="mt-4 grid grid-cols-[auto_1fr] gap-2 sm:grid-cols-[auto_1fr_7rem_auto] sm:items-end"
          >
            <Field label="Tipo">
              <Select name="kind" defaultValue="expense">
                {Object.entries(MOVEMENT_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Concepto">
              <Input name="concept" placeholder="Hielo, verdulería, cambio…" />
            </Field>
            <Field label="Monto">
              <Input name="amount" inputMode="decimal" className="num" />
            </Field>
            <Button type="submit" variant="outline" className="self-end">
              Registrar
            </Button>
          </ActionForm>
        </section>

        <section className="rounded-2xl border border-ink-200 bg-surface p-4 sm:p-5">
          <SectionTitle>Arqueo y cierre</SectionTitle>
          <div className="mt-4">
            <CloseForm
              expectedCents={expectedCents}
              currency={currency}
              action={closeCashSession.bind(null, session.id)}
            />
          </div>
        </section>
      </aside>
    </main>
  );
}

function Header() {
  return (
    <PageHeader
      eyebrow="Caja"
      title="Caja"
      description="Un turno por vez. El comprobante que sale de acá no es una factura."
      actions={
        <Link
          href="/panel/caja/reportes"
          className="flex min-h-touch items-center rounded-lg border border-ink-200 px-3 text-sm font-semibold text-ink-700 hover:bg-ink-100"
        >
          Ver turnos anteriores
        </Link>
      }
    />
  );
}

function ReceiptLine({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline gap-2 text-ink-700">
      <span>{label}</span>
      <span className="leader" aria-hidden />
      <span className="num text-ink-900">{value}</span>
    </div>
  );
}

function Difference({ cents, currency }: { cents: number; currency: string }) {
  if (cents === 0) return <span className="text-success">justo</span>;
  return (
    <span className={cents < 0 ? "text-danger" : "text-success"}>
      {cents > 0 ? "+" : "−"}
      {formatMoney(Math.abs(cents), { currency })}
    </span>
  );
}

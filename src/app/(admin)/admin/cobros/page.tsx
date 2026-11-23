import { ChevronLeft, ChevronRight, MessageCircle } from "lucide-react";
import Link from "next/link";

import { ActionForm } from "@/components/panel/action-form";
import { ConfirmSubmitButton } from "@/components/panel/confirm-submit-button";
import { Button } from "@/components/ui/button";
import { Figure, PageHeader, SectionTitle } from "@/components/ui/page-header";
import { TicketEdge } from "@/components/ui/ticket-edge";
import {
  billingRows,
  billingTotals,
  FOUNDER_SLOTS,
  monthName,
  periodFromParam,
  reminderMessage,
  shiftPeriod,
} from "@/lib/admin/billing";
import { requireSuperadmin } from "@/lib/auth/context";
import { businessTodayDateStr } from "@/lib/business/date-range";
import { formatMoney } from "@/lib/money";
import { createClient } from "@/lib/supabase/server";
import { buildWhatsAppUrl, normalizeArgentinePhone } from "@/lib/whatsapp";

import { markPaid, undoPayment } from "./actions";

export const metadata = { title: "Cobros" };
export const dynamic = "force-dynamic";

/**
 * Cobros del mes: who pays VivoMenu this month, who already did, and a
 * WhatsApp reminder for the rest. VivoMenu charges by hand (transfer or
 * cash), so this replaces the spreadsheet.
 */
export default async function BillingPage({ searchParams }: { searchParams: Promise<{ m?: string }> }) {
  await requireSuperadmin();
  const today = businessTodayDateStr("America/Argentina/Buenos_Aires");
  const period = periodFromParam((await searchParams).m, `${today.slice(0, 7)}-01`);
  const supabase = await createClient();

  const [{ data: businesses }, { data: subs }, { data: payments }] = await Promise.all([
    supabase.from("businesses").select("id, name, slug, whatsapp_phone"),
    supabase
      .from("subscriptions")
      .select("business_id, status, monthly_amount_cents, is_founder, current_period_end, price_locked_until, plan"),
    supabase.from("subscription_payments").select("*").eq("period", period),
  ]);

  const byId = new Map((businesses ?? []).map((b) => [b.id, b]));
  const rows = billingRows(subs ?? [], payments ?? [], period);
  const totals = billingTotals(rows);
  const founders = (subs ?? []).filter((s) => s.is_founder);
  const paymentBy = new Map((payments ?? []).map((p) => [p.business_id, p]));
  const prev = shiftPeriod(period, -1).slice(0, 7);
  const next = shiftPeriod(period, 1).slice(0, 7);

  return (
    <div className="mx-auto w-full max-w-[1400px] px-4 py-6 sm:px-8 sm:py-9">
      <PageHeader
        eyebrow="Transferencia o efectivo"
        title="Cobros"
        actions={
          <div className="flex items-center gap-1 rounded-xl border border-ink-200 bg-surface p-1">
            <Link href={`/admin/cobros?m=${prev}`} aria-label="Mes anterior" className="flex size-10 items-center justify-center rounded-lg hover:bg-ink-100">
              <ChevronLeft className="size-4" aria-hidden />
            </Link>
            <span className="display min-w-40 text-center text-xl text-ink-900 capitalize">{monthName(period)}</span>
            <Link href={`/admin/cobros?m=${next}`} aria-label="Mes siguiente" className="flex size-10 items-center justify-center rounded-lg hover:bg-ink-100">
              <ChevronRight className="size-4" aria-hidden />
            </Link>
          </div>
        }
      />

      <section className="mt-8 grid grid-cols-1 gap-6 border-y border-ink-200 py-6 sm:grid-cols-3">
        <Figure size="lg" label="A cobrar" value={formatMoney(totals.dueCents)} hint={`${rows.length} locales`} />
        <Figure size="lg" label="Cobrado" value={formatMoney(totals.collectedCents)} hint={`${rows.filter((r) => r.paid).length} pagaron`} />
        <Figure size="lg" label="Atrasado" value={formatMoney(totals.lateCents)} hint={`${rows.filter((r) => r.late).length} atrasados`} />
      </section>

      <div className="mt-8 grid gap-10 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <section>
          <SectionTitle aside="ordenado por vencimiento">Este mes</SectionTitle>
          {rows.length === 0 ? (
            <p className="mt-4 rounded-xl border border-dashed border-ink-300 px-4 py-8 text-center text-sm text-ink-500">
              Ningún local activo para cobrar. Los que están en prueba no se cobran.
            </p>
          ) : (
            <ul className="mt-3 divide-y divide-ink-200 border-y border-ink-200">
              {rows.map((row) => {
                const b = byId.get(row.businessId);
                const payment = paymentBy.get(row.businessId);
                return (
                  <li key={row.businessId} className="flex flex-wrap items-center justify-between gap-3 py-4">
                    <div className="min-w-[12rem] flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <Link href={`/admin/negocios/${row.businessId}`} className="font-semibold text-ink-900 hover:underline">
                          {b?.name ?? "Local"}
                        </Link>
                        {row.paid ? (
                          <span className="rounded-full bg-success-soft px-2.5 py-0.5 text-xs font-semibold text-success">
                            Cobrado · {payment?.method === "cash" ? "efectivo" : payment?.method === "transfer" ? "transferencia" : "otro"}
                          </span>
                        ) : row.late ? (
                          <span className="rounded-full bg-danger-soft px-2.5 py-0.5 text-xs font-semibold text-danger">Atrasado</span>
                        ) : (
                          <span className="rounded-full bg-ink-100 px-2.5 py-0.5 text-xs font-semibold text-ink-700">Pendiente</span>
                        )}
                      </div>
                      <p className="num mt-1 text-xs text-ink-500">
                        {formatMoney(row.amountCents)}
                        {row.dueDate && ` · vence ${row.dueDate.split("-").reverse().join("/")}`}
                      </p>
                    </div>

                    {row.paid ? (
                      <form action={undoPayment.bind(null, row.businessId, period)}>
                        <ConfirmSubmitButton variant="ghost" size="sm" confirmMessage="¿Anular este cobro?" className="text-ink-500">
                          Anular
                        </ConfirmSubmitButton>
                      </form>
                    ) : (
                      <div className="flex flex-wrap items-center gap-2">
                        {b?.whatsapp_phone && (
                          <a
                            href={buildWhatsAppUrl(
                              normalizeArgentinePhone(b.whatsapp_phone),
                              reminderMessage(b.name, period, row.amountCents),
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex min-h-touch items-center gap-2 rounded-lg border border-ink-200 px-3 text-sm font-semibold text-ink-700 hover:bg-ink-100"
                          >
                            <MessageCircle className="size-4" aria-hidden />
                            Recordar
                          </a>
                        )}
                        <ActionForm action={markPaid.bind(null, row.businessId, period)} className="flex items-center gap-2">
                          <select
                            name="method"
                            defaultValue="transfer"
                            aria-label="Cómo pagó"
                            className="min-h-touch rounded-lg border border-ink-200 bg-surface px-2 text-sm text-ink-900"
                          >
                            <option value="transfer">Transferencia</option>
                            <option value="cash">Efectivo</option>
                            <option value="other">Otro</option>
                          </select>
                          <input
                            name="amount"
                            defaultValue={String(row.amountCents / 100)}
                            inputMode="decimal"
                            aria-label="Monto"
                            className="num min-h-touch w-24 rounded-lg border border-ink-200 bg-surface px-2 text-sm text-ink-900"
                          />
                          <Button type="submit">Marcar cobrado</Button>
                        </ActionForm>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <aside className="[--notch:var(--color-ink-50)]">
          <div className="ticket rounded-t-[14px] py-5 shadow-ticket">
            <p className="eyebrow">Fundadores</p>
            <h2 className="display mt-1 text-4xl text-ink-900">
              {founders.length} de {FOUNDER_SLOTS}
            </h2>
            <p className="mt-1 text-sm text-ink-500">$19.900 congelado 12 meses, hasta el 31/1.</p>
            <div className="perf my-4" />
            <ul className="space-y-2">
              {Array.from({ length: FOUNDER_SLOTS }, (_, i) => {
                const f = founders[i];
                const b = f ? byId.get(f.business_id) : null;
                return (
                  <li
                    key={i}
                    className={
                      f
                        ? "flex items-center justify-between rounded-lg bg-ink-100 px-3 py-2.5"
                        : "flex items-center justify-between rounded-lg border-2 border-dashed border-ink-200 px-3 py-2.5"
                    }
                  >
                    <span className={f ? "font-semibold text-ink-900" : "text-sm text-ink-400"}>
                      {b?.name ?? `Lugar ${i + 1} libre`}
                    </span>
                    {f?.price_locked_until && (
                      <span className="num text-xs text-ink-500">hasta {f.price_locked_until.split("-").reverse().join("/")}</span>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
          <TicketEdge />
        </aside>
      </div>
    </div>
  );
}

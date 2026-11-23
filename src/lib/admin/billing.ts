/**
 * Cobros del mes (superadmin). Pure, so it can be tested with fixed rows.
 *
 * Who is billed in a month: every local whose subscription is active or past
 * due. Trials are not billed. The amount is the subscription's own monthly
 * amount; when it was never set, the plan price from 01-plan.md §8
 * ($24.900, or $19.900 for a founder).
 */
export const BASE_PRICE_CENTS = 2_490_000;
export const FOUNDER_PRICE_CENTS = 1_990_000;
export const FOUNDER_SLOTS = 5;

export interface BillingSub {
  business_id: string;
  status: "trial" | "active" | "past_due" | "suspended";
  monthly_amount_cents: number | null;
  is_founder: boolean;
  current_period_end: string | null;
}

export interface BillingPayment {
  business_id: string;
  period: string;
  amount_cents: number;
}

export interface BillingRow {
  businessId: string;
  amountCents: number;
  paidCents: number;
  paid: boolean;
  late: boolean;
  dueDate: string | null;
}

export function amountFor(sub: Pick<BillingSub, "monthly_amount_cents" | "is_founder">): number {
  if (sub.monthly_amount_cents && sub.monthly_amount_cents > 0) return sub.monthly_amount_cents;
  return sub.is_founder ? FOUNDER_PRICE_CENTS : BASE_PRICE_CENTS;
}

/** "2026-11" → "2026-11-01"; anything malformed falls back to `fallback`. */
export function periodFromParam(raw: string | undefined, fallback: string): string {
  return raw && /^\d{4}-(0[1-9]|1[0-2])$/.test(raw) ? `${raw}-01` : fallback;
}

export function shiftPeriod(period: string, months: number): string {
  const [y, m] = period.split("-").map(Number);
  const d = new Date(Date.UTC(y, m - 1 + months, 1));
  return d.toISOString().slice(0, 10);
}

export function billingRows(subs: BillingSub[], payments: BillingPayment[], period: string): BillingRow[] {
  const paidBy = new Map<string, number>();
  for (const p of payments) {
    if (p.period !== period) continue;
    paidBy.set(p.business_id, (paidBy.get(p.business_id) ?? 0) + p.amount_cents);
  }
  return subs
    .filter((s) => s.status === "active" || s.status === "past_due")
    .map((s) => {
      const paidCents = paidBy.get(s.business_id) ?? 0;
      return {
        businessId: s.business_id,
        amountCents: amountFor(s),
        paidCents,
        paid: paidCents > 0,
        late: s.status === "past_due" && paidCents === 0,
        dueDate: s.current_period_end,
      };
    })
    .sort((a, b) => Number(a.paid) - Number(b.paid) || (a.dueDate ?? "9").localeCompare(b.dueDate ?? "9"));
}

export function billingTotals(rows: BillingRow[]) {
  return {
    dueCents: rows.reduce((t, r) => t + r.amountCents, 0),
    collectedCents: rows.reduce((t, r) => t + r.paidCents, 0),
    lateCents: rows.filter((r) => r.late).reduce((t, r) => t + r.amountCents, 0),
  };
}

const MONTHS = [
  "enero",
  "febrero",
  "marzo",
  "abril",
  "mayo",
  "junio",
  "julio",
  "agosto",
  "septiembre",
  "octubre",
  "noviembre",
  "diciembre",
];

export function monthName(period: string): string {
  const [y, m] = period.split("-").map(Number);
  return `${MONTHS[m - 1]} ${y}`;
}

/** The reminder Gastón sends from his phone: short, plain, with the amount. */
export function reminderMessage(businessName: string, period: string, amountCents: number): string {
  const amount = `$${Math.round(amountCents / 100).toLocaleString("es-AR")}`;
  return `Hola, ¿cómo va todo en ${businessName}? Te escribo por la cuota de VivoMenu de ${MONTHS[Number(period.slice(5, 7)) - 1]}: ${amount}. Podés pagarla por transferencia o en efectivo. ¡Gracias!`;
}

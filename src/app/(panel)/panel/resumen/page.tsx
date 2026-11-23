import { redirect } from "next/navigation";

import { Figure, PageFrame, PageHeader, SectionTitle } from "@/components/ui/page-header";
import { TicketEdge } from "@/components/ui/ticket-edge";
import { requireStaff } from "@/lib/auth/context";
import { canConfigure } from "@/lib/auth/roles";
import { businessRangeUtc, businessTodayDateStr } from "@/lib/business/date-range";
import { formatMoney } from "@/lib/money";
import {
  summarizeWeek,
  summaryHeadlines,
  WEEKDAY_NAMES,
  weeklyInsights,
  type SummaryItemRow,
  type SummaryOrderRow,
} from "@/lib/orders/weekly-summary";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Resumen semanal" };
export const dynamic = "force-dynamic";

function shiftDate(dateStr: string, days: number): string {
  const d = new Date(`${dateStr}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

function shortDate(dateStr: string): string {
  const [, m, d] = dateStr.split("-");
  return `${Number(d)}/${Number(m)}`;
}

const ORDER_COLUMNS = "id, status, fulfillment_type, total_cents, created_at, customer_phone, whatsapp_opened_at";

export default async function WeeklySummaryPage() {
  const staff = await requireStaff();
  if (!canConfigure(staff.role)) redirect("/panel");

  const tz = staff.business.timezone;
  const today = businessTodayDateStr(tz);
  const from = shiftDate(today, -6);
  const currentRange = businessRangeUtc(from, today, tz);
  const previousRange = businessRangeUtc(shiftDate(today, -13), shiftDate(today, -7), tz);
  const historyStart = businessRangeUtc(shiftDate(today, -180), shiftDate(today, -7), tz).startIso;

  const supabase = await createClient();
  const [currentResult, previousResult, historyResult] = await Promise.all([
    supabase
      .from("orders")
      .select(ORDER_COLUMNS)
      .gte("created_at", currentRange.startIso)
      .lt("created_at", currentRange.endIsoExclusive)
      .limit(5000),
    supabase
      .from("orders")
      .select(ORDER_COLUMNS)
      .gte("created_at", previousRange.startIso)
      .lt("created_at", previousRange.endIsoExclusive)
      .limit(5000),
    supabase
      .from("orders")
      .select("customer_phone")
      .gte("created_at", historyStart)
      .lt("created_at", currentRange.startIso)
      .not("customer_phone", "is", null)
      .limit(10000),
  ]);

  const current = (currentResult.data ?? []) as SummaryOrderRow[];
  const ids = current.map((o) => o.id);
  const items: SummaryItemRow[] = [];
  // Chunked: a long `in.(…)` list overflows the URL PostgREST receives.
  for (let i = 0; i < ids.length; i += 200) {
    const { data } = await supabase
      .from("order_items")
      .select("order_id, product_name, quantity, line_total_cents")
      .in("order_id", ids.slice(i, i + 200));
    items.push(...((data ?? []) as SummaryItemRow[]));
  }

  const summary = summarizeWeek({
    current,
    previous: (previousResult.data ?? []) as SummaryOrderRow[],
    currentItems: items,
    knownPhones: new Set(
      (historyResult.data ?? []).map((r) => (r.customer_phone ?? "").replace(/\D/g, "")).filter(Boolean),
    ),
    timeZone: tz,
  });

  const money = (cents: number) => formatMoney(cents, { currency: staff.business.currency });
  const headlines = summaryHeadlines(summary, money);
  const activeHours = summary.byHour
    .map((count, hour) => ({ hour, count }))
    .filter((h, i, all) => {
      const first = all.findIndex((x) => x.count > 0);
      const last = all.length - 1 - [...all].reverse().findIndex((x) => x.count > 0);
      return first >= 0 && i >= first && i <= last;
    });

  const insights = weeklyInsights(summary);
  const maxCell = Math.max(1, ...summary.byWeekdayHour.flat());
  // Columns of the heatmap: the hours that had at least one order, padded to
  // a contiguous range so the gaps read as gaps.
  const hourCols = activeHours.map((h) => h.hour);
  const weekdayOrder = [1, 2, 3, 4, 5, 6, 0];
  const fulfillmentTotal =
    summary.byFulfillment.delivery + summary.byFulfillment.pickup + summary.byFulfillment.dine_in;

  const change = (value: number | null) =>
    value === null ? (
      <span className="text-ink-500">sin semana anterior para comparar</span>
    ) : (
      <span className={value < 0 ? "font-semibold text-danger" : "font-semibold text-success"}>
        {value > 0 ? "+" : ""}
        {value}% contra la semana anterior
      </span>
    );

  return (
    <PageFrame>
      <PageHeader
        eyebrow={`Del ${shortDate(from)} al ${shortDate(today)}`}
        title="Cómo te fue la semana"
        description="Los últimos 7 días, comparados con los 7 anteriores."
      />

      <section className="mt-8 grid gap-8 border-y border-ink-200 py-8 lg:grid-cols-[1.5fr_1fr]">
        <div>
          <p className="eyebrow">Vendiste</p>
          <p className="num mt-2 text-6xl leading-none font-semibold text-ink-900 sm:text-7xl">
            {money(summary.current.revenueCents)}
          </p>
          <p className="mt-3 text-sm">{change(summary.revenueChangePct)}</p>
          <ul className="mt-5 space-y-1 text-[15px] text-ink-700">
            {headlines.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </div>
        <div className="grid grid-cols-2 gap-x-6 gap-y-6 lg:grid-cols-1 lg:gap-y-5 lg:border-l lg:border-ink-200 lg:pl-8">
          <Figure label="Pedidos" value={String(summary.current.orders)} hint={change(summary.ordersChangePct)} />
          <Figure
            label="Ticket promedio"
            value={money(summary.current.avgTicketCents)}
            hint={`antes ${money(summary.previous.avgTicketCents)}`}
          />
          <Figure
            label="Clientes que volvieron"
            value={String(summary.repeatCustomers)}
            hint={`${summary.newCustomers} nuevos`}
          />
          <Figure label="Cancelados" value={String(summary.current.cancelled)} hint={`antes ${summary.previous.cancelled}`} />
        </div>
      </section>

      {insights.length > 0 && (
        <section className="mt-8 [--notch:var(--color-ink-50)]">
          <div className="ticket rounded-t-[14px] py-5 shadow-ticket">
            <p className="eyebrow">Para tener en cuenta</p>
            <div className="perf my-3" />
            <ul className="space-y-3">
              {insights.map((text) => (
                <li key={text} className="max-w-[70ch] text-[15px] leading-relaxed text-ink-900">
                  {text}
                </li>
              ))}
            </ul>
          </div>
          <TicketEdge />
        </section>
      )}

      <section className="mt-10">
        <SectionTitle
          aside={
            summary.peakHour !== null
              ? `pico ${String(summary.peakHour).padStart(2, "0")} h`
              : undefined
          }
        >
          Pedidos por hora
        </SectionTitle>
        {hourCols.length === 0 ? (
          <p className="mt-3 text-sm text-ink-500">Sin pedidos esta semana.</p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="border-separate border-spacing-1">
              <thead>
                <tr>
                  <th />
                  {hourCols.map((h) => (
                    <th key={h} className="num w-9 text-center text-[11px] font-medium text-ink-500">
                      {String(h).padStart(2, "0")}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {weekdayOrder.map((day) => (
                  <tr key={day}>
                    <th className="pr-2 text-left text-xs font-medium text-ink-500 capitalize">
                      {WEEKDAY_NAMES[day].slice(0, 3)}
                    </th>
                    {hourCols.map((h) => {
                      const count = summary.byWeekdayHour[day][h];
                      const intensity = count / maxCell;
                      return (
                        <td
                          key={h}
                          title={`${WEEKDAY_NAMES[day]} ${h} h: ${count} pedido${count === 1 ? "" : "s"}`}
                          className="num h-8 w-9 rounded-md text-center text-[11px] font-semibold"
                          style={{
                            backgroundColor:
                              count === 0
                                ? "var(--color-ink-100)"
                                : `color-mix(in srgb, var(--color-ember-ink) ${Math.round(18 + intensity * 82)}%, var(--color-ink-50))`,
                            color: intensity > 0.55 ? "#fff" : "var(--color-ink-700)",
                          }}
                        >
                          {count || ""}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <div className="mt-10 grid gap-10 lg:grid-cols-[1.4fr_1fr]">
        <section>
          <SectionTitle>Lo más pedido</SectionTitle>
          {summary.topProducts.length === 0 ? (
            <p className="mt-3 text-sm text-ink-500">Sin pedidos esta semana.</p>
          ) : (
            <ol className="mt-3 divide-y divide-ink-200 border-t border-ink-200">
              {summary.topProducts.map((p, i) => (
                <li key={p.name} className="grid grid-cols-[2rem_1fr_auto] items-center gap-3 py-3">
                  <span className="display text-2xl text-ink-300">{i + 1}</span>
                  <div className="min-w-0">
                    <p className="truncate font-medium text-ink-900">{p.name}</p>
                    <span
                      className="mt-1.5 block h-1.5 rounded-full bg-ember-ink/70"
                      style={{ width: `${(p.quantity / summary.topProducts[0].quantity) * 100}%` }}
                    />
                  </div>
                  <span className="num text-right text-sm text-ink-700">
                    <span className="font-semibold text-ink-900">{p.quantity}</span> u.
                    <span className="block text-xs text-ink-500">{money(p.revenueCents)}</span>
                  </span>
                </li>
              ))}
            </ol>
          )}
        </section>

        <section>
          <SectionTitle>Cómo pidieron</SectionTitle>
          {fulfillmentTotal === 0 ? (
            <p className="mt-3 text-sm text-ink-500">Sin pedidos esta semana.</p>
          ) : (
            <>
              <div className="mt-4 flex h-4 overflow-hidden rounded-full bg-ink-100">
                <span className="bg-ember" style={{ width: `${(summary.byFulfillment.delivery / fulfillmentTotal) * 100}%` }} />
                <span className="bg-[#1f4a38]" style={{ width: `${(summary.byFulfillment.pickup / fulfillmentTotal) * 100}%` }} />
                <span className="bg-status-confirmed" style={{ width: `${(summary.byFulfillment.dine_in / fulfillmentTotal) * 100}%` }} />
              </div>
              <ul className="mt-3 space-y-1.5 text-sm">
                {[
                  ["Delivery", summary.byFulfillment.delivery, "bg-ember"],
                  ["Retiro", summary.byFulfillment.pickup, "bg-[#1f4a38]"],
                  ["Mesa", summary.byFulfillment.dine_in, "bg-status-confirmed"],
                ].map(([label, value, color]) => (
                  <li key={label as string} className="flex items-center gap-2 text-ink-700">
                    <span className={`size-2.5 rounded-full ${color}`} aria-hidden />
                    {label}
                    <span className="leader" aria-hidden />
                    <span className="num text-ink-900">{value}</span>
                  </li>
                ))}
              </ul>
            </>
          )}
          {summary.bestWeekday !== null && (
            <p className="mt-4 text-sm text-ink-500">
              Día más fuerte: <span className="font-semibold text-ink-900">{WEEKDAY_NAMES[summary.bestWeekday]}</span> (
              {summary.byWeekday[summary.bestWeekday]} pedidos).
            </p>
          )}
          {summary.unconfirmed > 0 && (
            <p className="mt-2 text-sm text-warning">
              {summary.unconfirmed} pedido{summary.unconfirmed === 1 ? "" : "s"} no se confirmaron por WhatsApp.
            </p>
          )}
        </section>
      </div>
    </PageFrame>
  );
}

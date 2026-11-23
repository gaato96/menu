import { AlertTriangle, Plus } from "lucide-react";
import Link from "next/link";

import { AdminPushToggle } from "@/components/admin/admin-push-toggle";
import { buttonVariants } from "@/components/ui/button";
import { Figure, PageHeader } from "@/components/ui/page-header";
import { TicketEdge } from "@/components/ui/ticket-edge";
import { argentinaDate, evaluateFollowup, type FollowupVerdict } from "@/lib/admin/followup";
import { requireSuperadmin } from "@/lib/auth/context";
import { businessTodayDateStr } from "@/lib/business/date-range";
import { formatMoney } from "@/lib/money";
import { createClient } from "@/lib/supabase/server";
import { MODULE_LABELS } from "@/lib/modules/registry";
import { cn } from "@/lib/utils";
import type { ModuleKey } from "@/types/database";

export const metadata = { title: "Superadmin" };
export const dynamic = "force-dynamic";

const SUBSCRIPTION_LABELS: Record<string, { label: string; className: string }> = {
  trial: { label: "En prueba", className: "bg-status-pending-soft text-status-pending" },
  active: { label: "Activo", className: "bg-success-soft text-success" },
  past_due: { label: "Atrasado", className: "bg-danger-soft text-danger" },
  suspended: { label: "Suspendido", className: "bg-ink-100 text-ink-500" },
};

type SubRow = {
  status: "trial" | "active" | "past_due" | "suspended";
  plan: string;
  is_founder: boolean;
  trial_ends_at: string;
  current_period_end: string | null;
  monthly_amount_cents: number | null;
};

function shortDate(dateStr: string) {
  const [, m, d] = dateStr.split("-");
  return `${Number(d)}/${Number(m)}`;
}

function ago(iso: string | null, today: string): string {
  if (!iso) return "nunca";
  const days = Math.round((Date.parse(`${today}T12:00:00Z`) - Date.parse(`${argentinaDate(iso)}T12:00:00Z`)) / 86_400_000);
  if (days <= 0) return "hoy";
  if (days === 1) return "ayer";
  return `hace ${days} días`;
}

function trialLabel(v: FollowupVerdict, trialEndsAt: string) {
  if (v.trialDaysLeft === null) return "—";
  if (v.trialDaysLeft < 0) return `terminó el ${shortDate(trialEndsAt)}`;
  if (v.trialDaysLeft === 0) return "último día";
  return `${v.trialDaysLeft} día${v.trialDaysLeft === 1 ? "" : "s"} (hasta ${shortDate(trialEndsAt)})`;
}

/** Outside the component: reading the clock is not render logic. */
function orderWindows() {
  const now = Date.now();
  return { since30: new Date(now - 30 * 86_400_000).toISOString(), since7: now - 7 * 86_400_000 };
}

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ f?: string; q?: string }>;
}) {
  await requireSuperadmin();
  const supabase = await createClient();
  const today = businessTodayDateStr("America/Argentina/Buenos_Aires");
  const { since30, since7 } = orderWindows();

  const [{ data: businesses }, { data: recentOrders }, { count: devices }, { data: moduleRows }] = await Promise.all([
    supabase
      .from("businesses")
      .select(
        "id, name, slug, status, created_at, last_activity_at, subscriptions(status, plan, is_founder, trial_ends_at, current_period_end, monthly_amount_cents)",
      )
      .order("created_at", { ascending: false }),
    supabase.from("orders").select("business_id, created_at").gte("created_at", since30).limit(20000),
    supabase.from("admin_push_subscriptions").select("id", { count: "exact", head: true }),
    supabase.from("business_modules").select("business_id, module_key, enabled").eq("enabled", true),
  ]);
  const modulesByBusiness = new Map<string, ModuleKey[]>();
  for (const m of moduleRows ?? []) {
    modulesByBusiness.set(m.business_id, [...(modulesByBusiness.get(m.business_id) ?? []), m.module_key]);
  }

  const ordersByBusiness = new Map<string, { last: string | null; last7: number; last30: number }>();
  for (const order of recentOrders ?? []) {
    const entry = ordersByBusiness.get(order.business_id) ?? { last: null, last7: 0, last30: 0 };
    entry.last30 += 1;
    if (Date.parse(order.created_at) >= since7) entry.last7 += 1;
    if (!entry.last || order.created_at > entry.last) entry.last = order.created_at;
    ordersByBusiness.set(order.business_id, entry);
  }

  const rows = (businesses ?? []).map((business) => {
    const sub = (Array.isArray(business.subscriptions) ? business.subscriptions[0] : business.subscriptions) as
      | SubRow
      | undefined;
    const orders = ordersByBusiness.get(business.id) ?? { last: null, last7: 0, last30: 0 };
    const verdict = evaluateFollowup(
      {
        businessName: business.name,
        createdAt: business.created_at,
        lastActivityAt: business.last_activity_at,
        lastOrderAt: orders.last,
        ordersLast7Days: orders.last7,
        subscriptionStatus: sub?.status ?? "trial",
        trialEndsAt: sub?.trial_ends_at ?? today,
      },
      today,
    );
    return { business, sub, orders, verdict };
  });

  const monthlyRevenue = rows
    .filter((r) => r.sub?.status === "active")
    .reduce((total, r) => total + (r.sub?.monthly_amount_cents ?? 0), 0);
  const followups = rows.filter((r) => r.verdict.needsFollowup && r.business.status === "active");

  const filter = parseFilter((await searchParams).f);
  const query = ((await searchParams).q ?? "").trim().toLowerCase();
  const counts = {
    todos: rows.length,
    trial: rows.filter((r) => r.sub?.status === "trial").length,
    active: rows.filter((r) => r.sub?.status === "active").length,
    past_due: rows.filter((r) => r.sub?.status === "past_due").length,
    suspended: rows.filter((r) => r.sub?.status === "suspended" || r.business.status === "suspended").length,
  };
  const shown = rows
    .filter((r) =>
      filter === "todos"
        ? true
        : filter === "suspended"
          ? r.sub?.status === "suspended" || r.business.status === "suspended"
          : r.sub?.status === filter,
    )
    .filter((r) => !query || r.business.name.toLowerCase().includes(query) || r.business.slug.includes(query));
  const ordersToday = (recentOrders ?? []).filter((o) => argentinaDate(o.created_at) === today).length;
  const founders = rows.filter((r) => r.sub?.is_founder).length;

  return (
    <div className="mx-auto w-full max-w-[1400px] px-4 py-6 sm:px-8 sm:py-9">
      <PageHeader
        eyebrow={`Panel central · ${rows.length} negocios`}
        title="Negocios"
        actions={
          <Link href="/admin/negocios/nuevo" className={buttonVariants({ size: "lg" })}>
            <Plus className="size-4" aria-hidden />
            Nuevo negocio
          </Link>
        }
      />

      <div className="mt-8 grid gap-8 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <section className="grid grid-cols-2 gap-x-8 gap-y-6 self-start border-y border-ink-200 py-6 2xl:grid-cols-4">
          <Figure size="lg" label="Locales activos" value={String(counts.active)} hint={`${founders} de 5 fundadores`} />
          <Figure size="lg" label="En prueba" value={String(counts.trial)} />
          <Figure size="lg" label="Ingreso mensual" value={formatMoney(monthlyRevenue)} hint="de los activos" />
          <Figure size="lg" label="Pedidos hoy" value={String(ordersToday)} hint="todos los locales" />
        </section>

        <aside className="[--notch:var(--color-ink-50)]">
          <div className="ticket rounded-t-[14px] py-5 shadow-ticket">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="eyebrow !text-ember-ink">Comandera · alerta</p>
                <h2 className="display mt-1 text-3xl text-ink-900">Para hacer seguimiento</h2>
              </div>
              {followups.length > 0 && (
                <span className="num flex size-8 items-center justify-center rounded-full bg-ember text-sm font-bold text-[#241b14]">
                  {followups.length}
                </span>
              )}
            </div>
            <div className="mt-3">
              <AdminPushToggle registeredDevices={devices ?? 0} />
            </div>
            <div className="perf my-4" />
            {followups.length === 0 ? (
              <p className="text-sm text-ink-500">Nada pendiente hoy.</p>
            ) : (
              <ul className="space-y-2">
                {followups.map(({ business, verdict }) => (
                  <li key={business.id}>
                    <Link
                      href={`/admin/negocios/${business.id}`}
                      className="flex items-start gap-2 rounded-lg bg-ink-100/70 px-3 py-2.5 hover:bg-ink-100"
                    >
                      <AlertTriangle
                        className={cn(
                          "mt-0.5 size-4 shrink-0",
                          verdict.stage === "trial_ended" || verdict.stage === "past_due" ? "text-danger" : "text-warning",
                        )}
                        aria-hidden
                      />
                      <span className="min-w-0">
                        <span className="block font-semibold text-ink-900">{business.name}</span>
                        <span className="num block text-xs text-ink-700">{verdict.reasons.join(" ")}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <TicketEdge />
        </aside>
      </div>

      <div className="mt-10 flex flex-wrap items-center gap-3">
        <nav aria-label="Filtrar por estado" className="flex flex-wrap gap-1 rounded-xl bg-ink-100 p-1">
          {(Object.keys(FILTER_LABELS) as Filter[]).map((f) => (
            <Link
              key={f}
              href={f === "todos" ? "/admin" : `/admin?f=${f}`}
              aria-current={filter === f ? "page" : undefined}
              className={cn(
                "flex min-h-10 items-center gap-1.5 rounded-lg px-3 text-sm font-semibold",
                filter === f ? "bg-[#1f4a38] text-[#f1ebdd]" : "text-ink-500 hover:text-ink-900",
              )}
            >
              {FILTER_LABELS[f]} <span className="num text-xs opacity-75">{counts[f]}</span>
            </Link>
          ))}
        </nav>
        <form className="ml-auto w-full sm:w-72">
          {filter !== "todos" && <input type="hidden" name="f" value={filter} />}
          <input
            name="q"
            defaultValue={query}
            placeholder="Buscar local o slug"
            aria-label="Buscar local"
            className="min-h-touch w-full rounded-lg border border-ink-200 bg-surface px-3 text-ink-900 outline-none focus:border-brand"
          />
        </form>
      </div>

      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[60rem] text-left text-sm">
          <thead className="border-y border-ink-200">
            <tr>
              {["Negocio", "Plan", "Estado", "Módulos", "Prueba", "Último uso", "Pedidos 7 / 30 d", "Mensual"].map((h) => (
                <th key={h} className="eyebrow px-3 py-3 font-semibold">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-ink-200">
            {shown.length === 0 && (
              <tr>
                <td colSpan={8} className="px-3 py-10 text-center text-sm text-ink-500">
                  {rows.length === 0 ? "Todavía no hay locales. Creá el primero y cargale la carta con una foto." : "Ningún local con ese filtro."}
                </td>
              </tr>
            )}
            {shown.map(({ business, sub, orders, verdict }) => {
              const badge = SUBSCRIPTION_LABELS[sub?.status ?? "trial"];
              const mods = modulesByBusiness.get(business.id) ?? [];
              return (
                <tr key={business.id} className="hover:bg-ink-100/40">
                  <td className="px-3 py-3">
                    <Link href={`/admin/negocios/${business.id}`} className="flex items-center gap-3">
                      <span className="display flex size-10 shrink-0 items-center justify-center rounded-lg bg-ink-100 text-base text-ink-700">
                        {business.name.split(/\s+/).slice(0, 2).map((w: string) => w[0]?.toUpperCase() ?? "").join("")}
                      </span>
                      <span className="min-w-0">
                        <span className="block font-semibold text-ink-900 hover:underline">{business.name}</span>
                        <span className="num block text-xs text-ink-500">/m/{business.slug}</span>
                      </span>
                    </Link>
                  </td>
                  <td className="px-3 py-3 text-ink-700">
                    {sub?.plan ?? "—"}
                    {sub?.is_founder && <span className="ml-1 text-xs font-semibold text-ember-ink">· fundador</span>}
                  </td>
                  <td className="px-3 py-3">
                    <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${badge.className}`}>
                      {badge.label}
                    </span>
                    {business.status === "suspended" && (
                      <span className="ml-1 inline-flex rounded-full bg-danger-soft px-2 py-0.5 text-xs font-semibold text-danger">
                        Suspendido
                      </span>
                    )}
                  </td>
                  <td className="px-3 py-3">
                    <span className="flex flex-wrap gap-1">
                      {mods.length === 0 && <span className="text-xs text-ink-400">Base</span>}
                      {mods.map((m) => (
                        <span key={m} title={MODULE_LABELS[m]} className="num rounded bg-ink-100 px-1.5 py-0.5 text-[10px] font-semibold text-ink-700">
                          {MODULE_SHORT[m]}
                        </span>
                      ))}
                    </span>
                  </td>
                  <td
                    className={cn(
                      "num px-3 py-3 text-xs",
                      verdict.stage === "trial_ended" && "font-semibold text-danger",
                      verdict.stage === "trial_ending" && "font-semibold text-warning",
                      verdict.stage !== "trial_ended" && verdict.stage !== "trial_ending" && "text-ink-700",
                    )}
                  >
                    {trialLabel(verdict, sub?.trial_ends_at ?? today)}
                  </td>
                  <td className={cn("num px-3 py-3 text-xs", verdict.inactiveDays >= 3 ? "font-semibold text-warning" : "text-ink-700")}>
                    {ago(business.last_activity_at, today)}
                  </td>
                  <td className="num px-3 py-3 text-ink-900">
                    {orders.last7} / {orders.last30}
                  </td>
                  <td className={cn("num px-3 py-3 font-semibold", sub?.status === "past_due" ? "text-danger" : "text-ink-900")}>
                    {sub?.monthly_amount_cents ? formatMoney(sub.monthly_amount_cents) : "—"}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

type Filter = "todos" | "trial" | "active" | "past_due" | "suspended";
const FILTER_LABELS: Record<Filter, string> = {
  todos: "Todos",
  trial: "En prueba",
  active: "Activos",
  past_due: "Atrasados",
  suspended: "Suspendidos",
};
function parseFilter(raw: string | undefined): Filter {
  return raw === "trial" || raw === "active" || raw === "past_due" || raw === "suspended" ? raw : "todos";
}
const MODULE_SHORT: Record<ModuleKey, string> = {
  tables: "SAL",
  kitchen_display: "COC",
  inventory: "STK",
  crm_loyalty: "CLI",
  cash_register: "CAJ",
  mercadopago: "MP",
  kitchen_printing: "IMP",
};

import { ArrowRight, Ban, BarChart3, ClipboardList, ExternalLink, Flame, Tag } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";

import { Figure, PageFrame, SectionTitle } from "@/components/ui/page-header";
import { TicketEdge } from "@/components/ui/ticket-edge";
import { requireStaff } from "@/lib/auth/context";
import { canConfigure } from "@/lib/auth/roles";
import { businessDayRangeUtc, businessTodayDateStr } from "@/lib/business/date-range";
import { isBusinessOpenNow, shiftInfoNow } from "@/lib/business/hours";
import { inSegment } from "@/lib/customers/segments";
import { formatMoney } from "@/lib/money";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Inicio" };
export const dynamic = "force-dynamic";

function shiftDate(dateStr: string, days: number): string {
  const d = new Date(`${dateStr}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/** Outside the component: reading the clock is not render logic. */
function clock(timeZone: string) {
  const now = new Date();
  return {
    ms: now.getTime(),
    hour: Number(new Intl.DateTimeFormat("en-US", { timeZone, hour: "2-digit", hour12: false }).format(now)) % 24,
  };
}

/**
 * The owner's daytime home, before service: how yesterday went, what needs a
 * look today, and the two or three things people do from here. When the local
 * opens, the service screens switch to Plancha by themselves.
 */
export default async function HomePage() {
  const staff = await requireStaff();
  if (!canConfigure(staff.role)) redirect("/panel");

  const tz = staff.business.timezone;
  const today = businessTodayDateStr(tz);
  const yesterday = shiftDate(today, -1);
  const yRange = businessDayRangeUtc(yesterday, tz);
  const supabase = await createClient();
  const now = clock(tz);

  const [yOrders, hoursResult, stockResult, pausedResult, cashResult, customersResult] = await Promise.all([
    supabase
      .from("orders")
      .select("status, total_cents, fulfillment_type")
      .gte("created_at", yRange.startIso)
      .lt("created_at", yRange.endIsoExclusive)
      .limit(5000),
    supabase.from("business_hours").select("day_of_week, opens_at, closes_at").eq("business_id", staff.business.id),
    staff.modules.has("inventory")
      ? supabase
          .from("products")
          .select("id, name, stock_quantity, low_stock_threshold")
          .eq("business_id", staff.business.id)
          .not("stock_quantity", "is", null)
      : Promise.resolve({ data: [] as { id: string; name: string; stock_quantity: number | null; low_stock_threshold: number }[] }),
    supabase
      .from("products")
      .select("id, name")
      .eq("business_id", staff.business.id)
      .eq("is_available", false)
      .not("restore_at", "is", null),
    staff.modules.has("cash_register")
      ? supabase.from("cash_sessions").select("id").is("closed_at", null).maybeSingle()
      : Promise.resolve({ data: null }),
    staff.modules.has("crm_loyalty")
      ? supabase.from("customer_stats").select("completed_orders, last_order_at").eq("business_id", staff.business.id)
      : Promise.resolve({ data: [] as { completed_orders: number; last_order_at: string | null }[] }),
  ]);

  const orders = yOrders.data ?? [];
  const valid = orders.filter((o) => o.status !== "cancelled");
  const revenue = valid.reduce((t, o) => t + o.total_cents, 0);
  const avg = valid.length ? Math.round(revenue / valid.length) : 0;
  const cancelled = orders.length - valid.length;
  const money = (cents: number) => formatMoney(cents, { currency: staff.business.currency });

  const hours = hoursResult.data ?? [];
  const open = isBusinessOpenNow(tz, hours, staff.business.is_open_manual);
  const shift = shiftInfoNow(tz, hours);
  const lowStock = (stockResult.data ?? []).filter(
    (p) => p.stock_quantity !== null && p.stock_quantity <= p.low_stock_threshold,
  );
  const paused = pausedResult.data ?? [];
  const notReturning = (customersResult.data ?? []).filter((c) => inSegment(c, "no-vuelven", now.ms)).length;
  const cashClosed = staff.modules.has("cash_register") && !cashResult.data;

  const greeting = now.hour < 6 ? "Buenas noches" : now.hour < 13 ? "Buen día" : now.hour < 20 ? "Buenas tardes" : "Buenas noches";
  const shiftLine = !staff.business.is_open_manual
    ? "El local está cerrado a mano."
    : hours.length === 0
      ? "No cargaste horarios: la carta toma pedidos mientras el local esté abierto."
      : shift.inShift
        ? `Estás abierto hasta las ${shift.closesAt}.`
        : shift.opensAt
          ? `Hoy abrís a las ${shift.opensAt}.`
          : "Hoy no abrís.";

  const todo: { href: string; text: string; tone: "hot" | "normal" }[] = [];
  if (lowStock.length > 0)
    todo.push({
      href: "/panel/stock",
      text: `${lowStock.length} producto${lowStock.length === 1 ? "" : "s"} con poco stock: ${lowStock
        .slice(0, 3)
        .map((p) => p.name)
        .join(", ")}${lowStock.length > 3 ? "…" : ""}`,
      tone: "hot",
    });
  if (paused.length > 0)
    todo.push({
      href: "/panel/menu",
      text: `${paused.length} agotado${paused.length === 1 ? "" : "s"} desde el tablero vuelve${paused.length === 1 ? "" : "n"} solo${paused.length === 1 ? "" : "s"} a las 9: ${paused
        .slice(0, 3)
        .map((p) => p.name)
        .join(", ")}`,
      tone: "normal",
    });
  if (cashClosed) todo.push({ href: "/panel/caja", text: "La caja está sin abrir.", tone: "normal" });
  if (notReturning > 0)
    todo.push({
      href: "/panel/clientes?s=no-vuelven",
      text: `${notReturning} cliente${notReturning === 1 ? "" : "s"} que pedía${notReturning === 1 ? "" : "n"} seguido hace más de 30 días que no vuelve${notReturning === 1 ? "" : "n"}.`,
      tone: "normal",
    });

  return (
    <PageFrame>
      <p className="eyebrow">{greeting}</p>
      <h1 className="display mt-2 text-5xl text-ink-900 sm:text-6xl">{staff.business.name}</h1>
      <p className="num mt-2 text-base text-ink-700">{shiftLine}</p>

      {open && (
        <Link
          href="/panel"
          className="plancha mt-6 flex items-center gap-4 rounded-2xl px-5 py-4 transition-transform active:translate-y-px"
        >
          <Flame className="size-6 shrink-0 text-ember" aria-hidden />
          <span className="flex-1">
            <span className="display block text-2xl text-ink-900">Estás abierto</span>
            <span className="text-sm text-ink-500">Las comandas ya están en modo Plancha.</span>
          </span>
          <ArrowRight className="size-5 text-ember" aria-hidden />
        </Link>
      )}

      <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <section className="[--notch:var(--color-ink-50)]">
          <div className="ticket rounded-t-[14px] py-6 shadow-ticket">
            <div className="flex items-baseline justify-between">
              <h2 className="display text-3xl text-ink-900">Ayer</h2>
              <span className="num text-xs text-ink-500">{yesterday.split("-").reverse().slice(0, 2).join("/")}</span>
            </div>
            <div className="perf my-4" />
            {orders.length === 0 ? (
              <p className="text-sm text-ink-500">Ayer no entraron pedidos.</p>
            ) : (
              <>
                <Figure size="lg" label="Vendiste" value={money(revenue)} />
                <div className="mt-5 grid grid-cols-3 gap-4">
                  <Figure label="Pedidos" value={String(valid.length)} />
                  <Figure label="Ticket" value={money(avg)} />
                  <Figure label="Cancelados" value={String(cancelled)} />
                </div>
              </>
            )}
            <div className="perf my-4" />
            <Link href="/panel/resumen" className="flex items-center gap-1 text-sm font-semibold text-ink-900 hover:underline">
              Ver la semana completa <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>
          <TicketEdge />
        </section>

        <section>
          <SectionTitle aside={todo.length ? `${todo.length} cosas` : undefined}>Para hoy</SectionTitle>
          {todo.length === 0 ? (
            <p className="mt-4 rounded-xl border border-dashed border-ink-300 px-4 py-6 text-sm text-ink-500">
              Nada pendiente. Todo listo para el servicio.
            </p>
          ) : (
            <ul className="mt-3 divide-y divide-ink-200 border-y border-ink-200">
              {todo.map((item) => (
                <li key={item.text}>
                  <Link href={item.href} className="flex items-start gap-3 py-3.5 hover:bg-ink-100/50">
                    <span
                      className={
                        item.tone === "hot"
                          ? "mt-1.5 size-2 shrink-0 rounded-full bg-ember"
                          : "mt-1.5 size-2 shrink-0 rounded-full bg-ink-300"
                      }
                      aria-hidden
                    />
                    <span className="flex-1 text-[15px] text-ink-900">{item.text}</span>
                    <ArrowRight className="mt-0.5 size-4 shrink-0 text-ink-400" aria-hidden />
                  </Link>
                </li>
              ))}
            </ul>
          )}

          <SectionTitle className="mt-10">Atajos</SectionTitle>
          <ul className="mt-3 divide-y divide-ink-200 border-y border-ink-200">
            {[
              { href: "/panel", icon: ClipboardList, label: "Ir a comandas" },
              { href: "/panel?agotar=1", icon: Ban, label: "Agotar un producto" },
              { href: "/panel/menu", icon: Tag, label: "Cambiar un precio" },
              { href: "/panel/resumen", icon: BarChart3, label: "Cómo te fue la semana" },
              { href: `/m/${staff.business.slug}`, icon: ExternalLink, label: "Ver la carta", external: true },
            ].map((a) => (
              <li key={a.label}>
                <Link
                  href={a.href}
                  target={a.external ? "_blank" : undefined}
                  className="flex min-h-14 items-center gap-3 text-[15px] font-medium text-ink-900 hover:bg-ink-100/50"
                >
                  <a.icon className="size-5 text-ink-500" aria-hidden />
                  {a.label}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </PageFrame>
  );
}

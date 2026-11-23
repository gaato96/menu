import { MessageCircle } from "lucide-react";
import Link from "next/link";

import { EmptyState, Figure, PageFrame, PageHeader } from "@/components/ui/page-header";
import { requireModule, requireStaff } from "@/lib/auth/context";
import { fetchCustomers } from "@/lib/customers/queries";
import {
  comebackMessage,
  daysSince,
  inSegment,
  parseSegment,
  SEGMENT_LABELS,
  type CustomerSegment,
} from "@/lib/customers/segments";
import { formatMoney } from "@/lib/money";
import { siteUrl } from "@/lib/site-url";
import { createClient } from "@/lib/supabase/server";
import { cn } from "@/lib/utils";
import { buildWhatsAppUrl, normalizeArgentinePhone } from "@/lib/whatsapp";

export const metadata = { title: "Clientes" };
export const dynamic = "force-dynamic";

/** Outside the component: reading the clock is not render logic. */
function nowMs() {
  return Date.now();
}

export default async function CustomersPage({
  searchParams,
}: {
  searchParams: Promise<{ s?: string; q?: string }>;
}) {
  const staff = await requireStaff();
  requireModule(staff, "crm_loyalty");
  const params = await searchParams;
  const segment = parseSegment(params.s);
  const query = (params.q ?? "").trim().toLowerCase();
  const supabase = await createClient();
  const all = await fetchCustomers(supabase, staff.business.id);
  const now = nowMs();
  const menuUrl = `${siteUrl()}/m/${staff.business.slug}`;

  const counts = Object.fromEntries(
    (Object.keys(SEGMENT_LABELS) as CustomerSegment[]).map((s) => [s, all.filter((c) => inSegment(c, s, now)).length]),
  ) as Record<CustomerSegment, number>;

  const customers = all
    .filter((c) => inSegment(c, segment, now))
    .filter(
      (c) =>
        !query ||
        c.name.toLowerCase().includes(query) ||
        (query.replace(/\D/g, "").length >= 3 && c.phone.replace(/\D/g, "").includes(query.replace(/\D/g, ""))),
    );

  const totalSpent = all.reduce((t, c) => t + c.total_spent_cents, 0);
  const money = (cents: number) => formatMoney(cents, { currency: staff.business.currency });

  return (
    <PageFrame>
      <PageHeader
        eyebrow={`${all.length} clientes`}
        title="Clientes"
        description="Se arman solos con el teléfono de cada pedido. Nadie se carga a mano."
      />

      <section className="mt-8 grid grid-cols-2 gap-6 border-y border-ink-200 py-6 sm:grid-cols-4">
        <Figure label="Clientes" value={String(all.length)} />
        <Figure label="Frecuentes" value={String(counts.frecuentes)} hint="3 pedidos o más" />
        <Figure label="No vuelven" value={String(counts["no-vuelven"])} hint="pedían y hace 30 días que no" />
        <Figure label="Gastaron en total" value={money(totalSpent)} />
      </section>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <nav aria-label="Segmentos" className="flex flex-wrap gap-1 rounded-xl bg-ink-100 p-1">
          {(Object.keys(SEGMENT_LABELS) as CustomerSegment[]).map((s) => (
            <Link
              key={s}
              href={s === "todos" ? "/panel/clientes" : `/panel/clientes?s=${s}`}
              aria-current={segment === s ? "page" : undefined}
              className={cn(
                "flex min-h-10 items-center gap-1.5 rounded-lg px-3 text-sm font-semibold",
                segment === s ? "bg-surface text-ink-900 shadow-sm" : "text-ink-500 hover:text-ink-900",
              )}
            >
              {SEGMENT_LABELS[s]}
              <span className="num text-xs text-ink-500">{counts[s]}</span>
            </Link>
          ))}
        </nav>
        <form className="ml-auto w-full sm:w-72">
          {segment !== "todos" && <input type="hidden" name="s" value={segment} />}
          <input
            name="q"
            defaultValue={params.q ?? ""}
            placeholder="Buscar por nombre o teléfono"
            aria-label="Buscar cliente"
            className="min-h-touch w-full rounded-lg border border-ink-200 bg-surface px-3 text-ink-900 outline-none focus:border-brand"
          />
        </form>
      </div>

      {segment === "no-vuelven" && customers.length > 0 && (
        <p className="mt-4 max-w-[70ch] text-sm text-ink-500">
          Clientes que te pedían seguido y hace más de 30 días que no. El botón de WhatsApp abre el chat con un
          mensaje corto escrito, que podés cambiar antes de mandarlo.
        </p>
      )}

      {customers.length === 0 ? (
        <EmptyState
          className="mt-6"
          title={all.length === 0 ? "Todavía no hay clientes" : "Nadie en esta lista"}
          description={
            all.length === 0
              ? "Van a aparecer apenas entre el primer pedido con teléfono."
              : "Probá con otro segmento o sacá la búsqueda."
          }
        />
      ) : (
        <ul className="mt-4 divide-y divide-ink-200 border-y border-ink-200">
          {customers.map((customer) => {
            const days = daysSince(customer.last_order_at, now);
            const initials = customer.name
              .split(/\s+/)
              .slice(0, 2)
              .map((w) => w[0]?.toUpperCase() ?? "")
              .join("");
            return (
              <li key={customer.customer_id} className="flex items-center gap-3 py-3">
                <Link
                  href={`/panel/clientes/${customer.customer_id}`}
                  className="flex min-w-0 flex-1 items-center gap-3 rounded-lg"
                >
                  <span className="display flex size-11 shrink-0 items-center justify-center rounded-full bg-brand-soft text-lg text-brand">
                    {initials || "?"}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold text-ink-900">{customer.name}</span>
                    <span className="num block text-xs text-ink-500">
                      {customer.phone}
                      {days !== null && ` · último pedido ${days === 0 ? "hoy" : days === 1 ? "ayer" : `hace ${days} días`}`}
                    </span>
                  </span>
                  <span className="shrink-0 text-right">
                    <span className="num block text-sm font-semibold text-ink-900">
                      {money(customer.total_spent_cents)}
                    </span>
                    <span className="num block text-xs text-ink-500">
                      {customer.completed_orders} pedido{customer.completed_orders === 1 ? "" : "s"}
                    </span>
                  </span>
                </Link>
                {segment === "no-vuelven" && (
                  <a
                    href={buildWhatsAppUrl(
                      normalizeArgentinePhone(customer.phone),
                      comebackMessage(customer.name, staff.business.name, menuUrl),
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Escribirle a ${customer.name} por WhatsApp`}
                    className="flex size-touch shrink-0 items-center justify-center rounded-lg bg-[#1f7a4d] text-white"
                  >
                    <MessageCircle className="size-5" aria-hidden />
                  </a>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </PageFrame>
  );
}

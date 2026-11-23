import { ArrowLeft, MessageCircle } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { Figure, PageFrame, SectionTitle } from "@/components/ui/page-header";
import { requireModule, requireStaff } from "@/lib/auth/context";
import { buildWhatsAppUrl, normalizeArgentinePhone } from "@/lib/whatsapp";
import { fetchCustomer, fetchCustomerOrders } from "@/lib/customers/queries";
import { formatMoney } from "@/lib/money";
import { statusLabel } from "@/lib/orders/status";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Cliente" };
export const dynamic = "force-dynamic";

export default async function CustomerDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const staff = await requireStaff();
  requireModule(staff, "crm_loyalty");
  const supabase = await createClient();

  const [customer, orders] = await Promise.all([
    fetchCustomer(supabase, staff.business.id, id),
    fetchCustomerOrders(supabase, staff.business.id, id),
  ]);
  if (!customer) notFound();

  const money = (cents: number) => formatMoney(cents, { currency: staff.business.currency });
  const avg = customer.completed_orders ? Math.round(customer.total_spent_cents / customer.completed_orders) : 0;
  const favorites = new Map<string, number>();
  for (const o of orders) {
    if (o.status === "cancelled") continue;
    for (const item of o.items) favorites.set(item.productName, (favorites.get(item.productName) ?? 0) + item.quantity);
  }
  const topItems = [...favorites.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5);
  const firstOrder = orders.length ? orders[orders.length - 1].created_at : null;
  const initials = customer.name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");

  return (
    <PageFrame>
      <Link href="/panel/clientes" className="eyebrow inline-flex items-center gap-1 hover:text-ink-900">
        <ArrowLeft className="size-3.5" aria-hidden />
        Volver a clientes
      </Link>

      <div className="mt-4 flex flex-wrap items-center gap-4">
        <span className="display flex size-16 items-center justify-center rounded-full bg-brand text-2xl text-brand-fg">
          {initials || "?"}
        </span>
        <div className="min-w-0 flex-1">
          <h1 className="display text-4xl text-ink-900 sm:text-5xl">{customer.name}</h1>
          <p className="num mt-1 text-sm text-ink-500">
            {customer.phone}
            {firstOrder &&
              ` · cliente desde ${new Date(firstOrder).toLocaleDateString("es-AR", { month: "long", year: "numeric" })}`}
          </p>
        </div>
        <a
          href={buildWhatsAppUrl(normalizeArgentinePhone(customer.phone), `Hola ${customer.name.split(/\s+/)[0]}, te escribimos de ${staff.business.name}.`)}
          target="_blank"
          rel="noopener noreferrer"
          className="flex min-h-touch items-center gap-2 rounded-[10px] bg-[#1f7a4d] px-4 text-sm font-semibold text-white"
        >
          <MessageCircle className="size-4" aria-hidden />
          WhatsApp
        </a>
      </div>

      <section className="mt-8 grid grid-cols-3 gap-6 border-y border-ink-200 py-6">
        <Figure label="Pedidos" value={String(customer.completed_orders)} />
        <Figure label="Gastó" value={money(customer.total_spent_cents)} />
        <Figure label="Ticket promedio" value={money(avg)} />
      </section>

      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_1.4fr]">
        <section>
          <SectionTitle>Lo que más pide</SectionTitle>
          {topItems.length === 0 ? (
            <p className="mt-3 text-sm text-ink-500">Todavía nada.</p>
          ) : (
            <ul className="mt-4 flex flex-wrap gap-2">
              {topItems.map(([name, qty]) => (
                <li key={name} className="rounded-full border border-ink-200 bg-surface px-3 py-1.5 text-sm text-ink-900">
                  {name} <span className="num text-ink-500">×{qty}</span>
                </li>
              ))}
            </ul>
          )}
          <p className="mt-6 text-xs text-ink-500">
            Juntamos el mismo número aunque lo escriban distinto en cada pedido.
          </p>
        </section>

        <section>
          <SectionTitle>Historial</SectionTitle>
          {orders.length === 0 ? (
            <p className="mt-3 text-sm text-ink-500">Sin pedidos todavía.</p>
          ) : (
            <ul className="mt-3 divide-y divide-ink-200 border-y border-ink-200">
              {orders.map((order) => (
                <li key={order.id} className="flex items-center gap-3 py-3">
                  <span className="display w-20 shrink-0 text-xl text-ink-900">{order.code}</span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm text-ink-700">
                      {order.items.map((i) => `${i.quantity}× ${i.productName}`).join(", ")}
                    </p>
                    <p className="num text-xs text-ink-500">
                      {new Date(order.created_at).toLocaleDateString("es-AR", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}{" "}
                      · {statusLabel(order.status, order.fulfillment_type)}
                    </p>
                  </div>
                  <span className="num shrink-0 text-sm font-semibold text-ink-900">{money(order.total_cents)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </PageFrame>
  );
}

import { Bike, Download, Store, Utensils } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Field, Input, Select } from "@/components/ui/field";
import { EmptyState, PageHeader } from "@/components/ui/page-header";
import { StatusBadge } from "@/components/history/status-badge";
import { requireStaff } from "@/lib/auth/context";
import { businessRangeUtc, businessTodayDateStr } from "@/lib/business/date-range";
import { formatMoney } from "@/lib/money";
import { fetchOrderHistory, filterOrders, summarizeOrders } from "@/lib/orders/history-queries";
import {
  FULFILLMENT_TYPES,
  ORDER_STATUSES,
  STATUS_LABELS,
  type FulfillmentType,
  type OrderStatus,
} from "@/lib/orders/status";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Pedidos" };
export const dynamic = "force-dynamic";

interface SearchParams {
  from?: string;
  to?: string;
  status?: string;
  fulfillment?: string;
  q?: string;
}

export default async function OrderHistoryPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const staff = await requireStaff();
  const params = await searchParams;
  const supabase = await createClient();

  const today = businessTodayDateStr(staff.business.timezone);
  const from = params.from || today;
  const to = params.to || today;
  const status = ORDER_STATUSES.includes(params.status as OrderStatus)
    ? (params.status as OrderStatus)
    : undefined;
  // Validated against the list itself rather than an inline pair, which is
  // what silently dropped 'dine_in' when the tables module added it.
  const fulfillment = FULFILLMENT_TYPES.includes(params.fulfillment as FulfillmentType)
    ? (params.fulfillment as FulfillmentType)
    : undefined;

  const { startIso, endIsoExclusive } = businessRangeUtc(from, to, staff.business.timezone);
  const orders = await fetchOrderHistory(supabase, staff.business.id, {
    startIso,
    endIsoExclusive,
    status,
    fulfillment,
  });
  const query = (params.q ?? "").trim();
  const shown = filterOrders(orders, query);
  const summary = summarizeOrders(shown);
  const isToday = from === today && to === today;

  return (
    <main className="mx-auto flex w-full max-w-[1280px] flex-1 flex-col gap-6 px-4 py-6 sm:px-8 sm:py-9">
      <PageHeader
        eyebrow={isToday ? "Hoy" : `Del ${from} al ${to}`}
        title={isToday ? "Pedidos de hoy" : "Historial de pedidos"}
        actions={
          <a
            href={`/panel/pedidos/csv?${new URLSearchParams({
              from,
              to,
              ...(status ? { status } : {}),
              ...(fulfillment ? { fulfillment } : {}),
              ...(query ? { q: query } : {}),
            }).toString()}`}
            className="flex min-h-touch items-center gap-2 rounded-lg border border-ink-200 px-3 text-sm font-semibold text-ink-700 hover:bg-ink-100"
          >
            <Download className="size-4" aria-hidden />
            Descargar CSV
          </a>
        }
      />

      <p className="num border-y border-ink-200 py-3 text-sm text-ink-700">
        <span className="font-semibold text-ink-900">{summary.orderCount}</span> pedidos
        <span className="mx-2 text-ink-300">·</span>
        <span className="font-semibold text-ink-900">
          {formatMoney(summary.revenueCents, { currency: staff.business.currency })}
        </span>
        <span className="mx-2 text-ink-300">·</span>
        ticket {formatMoney(summary.averageTicketCents, { currency: staff.business.currency })}
        <span className="mx-2 text-ink-300">·</span>
        <span className={summary.cancelledCount > 0 ? "text-danger" : ""}>
          {summary.cancelledCount} cancelado{summary.cancelledCount === 1 ? "" : "s"}
        </span>
      </p>

      <form className="grid grid-cols-2 gap-3 sm:grid-cols-6 sm:items-end">
        <div className="col-span-2">
          <Field label="Buscar">
            <Input name="q" defaultValue={query} placeholder="Nombre, teléfono o #" />
          </Field>
        </div>
        <Field label="Desde">
          <input
            type="date"
            name="from"
            defaultValue={from}
            className="block min-h-touch w-full rounded-lg border border-ink-200 bg-surface px-3 text-sm text-ink-900"
          />
        </Field>
        <Field label="Hasta">
          <input
            type="date"
            name="to"
            defaultValue={to}
            className="block min-h-touch w-full rounded-lg border border-ink-200 bg-surface px-3 text-sm text-ink-900"
          />
        </Field>
        <Field label="Estado">
          <Select name="status" defaultValue={status ?? ""}>
            <option value="">Todos</option>
            {ORDER_STATUSES.map((s) => (
              <option key={s} value={s}>
                {STATUS_LABELS[s]}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Entrega">
          <Select name="fulfillment" defaultValue={fulfillment ?? ""}>
            <option value="">Todas</option>
            <option value="delivery">Delivery</option>
            <option value="pickup">Retiro</option>
            {/* Missing since the tables module shipped: without it a local
                that works mostly with mesas could not isolate its salón. */}
            <option value="dine_in">Mesa</option>
          </Select>
        </Field>
        <Button type="submit" variant="outline" className="col-span-2 sm:col-span-1">
          Filtrar
        </Button>
      </form>

      <div>
        {shown.length === 0 ? (
          <EmptyState title="Sin pedidos" description="No hay pedidos en ese rango con esos filtros." />
        ) : (
          <ul className="divide-y divide-ink-200 border-y border-ink-200">
            {shown.map((order) => (
              <li key={order.id} className="flex items-start gap-3 px-1 py-3.5">
                <div className="flex min-w-0 flex-1 items-start gap-2">
                  {order.fulfillment_type === "delivery" ? (
                    <Bike className="mt-0.5 size-4 shrink-0 text-ink-400" aria-label="Delivery" />
                  ) : order.fulfillment_type === "dine_in" ? (
                    <Utensils className="mt-0.5 size-4 shrink-0 text-ink-400" aria-label="Mesa" />
                  ) : (
                    <Store className="mt-0.5 size-4 shrink-0 text-ink-400" aria-label="Retiro" />
                  )}
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="display text-xl text-ink-900">{order.code}</span>
                      <StatusBadge status={order.status} />
                    </div>
                    <p className="truncate text-sm text-ink-700">{order.customer_name}</p>
                    <p className="truncate text-xs text-ink-400">
                      {order.items.map((i) => `${i.quantity}× ${i.productName}`).join(", ")}
                    </p>
                    {order.status === "cancelled" && order.cancel_reason && (
                      <p className="mt-0.5 text-xs text-danger">Motivo: {order.cancel_reason}</p>
                    )}
                  </div>
                </div>

                <div className="shrink-0 text-right">
                  <p className="font-mono text-sm font-semibold text-ink-900">
                    {formatMoney(order.total_cents, { currency: staff.business.currency })}
                  </p>
                  <p className="num text-xs text-ink-500">
                    {new Date(order.created_at).toLocaleString("es-AR", {
                      timeZone: staff.business.timezone,
                      ...(isToday ? {} : { day: "numeric", month: "numeric" }),
                      hour: "2-digit",
                      minute: "2-digit",
                      hour12: false,
                    })}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </main>
  );
}


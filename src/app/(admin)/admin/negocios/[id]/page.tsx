import Link from "next/link";
import { notFound } from "next/navigation";

import { ActionForm } from "@/components/panel/action-form";
import { AsyncToggle } from "@/components/panel/async-toggle";
import { ConfirmSubmitButton } from "@/components/panel/confirm-submit-button";
import { OwnerLink } from "@/components/admin/owner-link";
import { Button, buttonVariants } from "@/components/ui/button";
import { TicketEdge } from "@/components/ui/ticket-edge";
import { Field, Input, Select, Textarea } from "@/components/ui/field";
import { requireSuperadmin } from "@/lib/auth/context";
import { ROLE_LABELS } from "@/lib/auth/roles";
import { formatMoney } from "@/lib/money";
import { createClient } from "@/lib/supabase/server";
import type { ModuleKey } from "@/types/database";

import {
  deleteBusiness,
  ownerSignInLink,
  toggleBusinessStatus,
  toggleModule,
  updateBusiness,
  updateSubscription,
} from "./actions";

export const metadata = { title: "Negocio" };
export const dynamic = "force-dynamic";

const MODULE_LABELS: Record<ModuleKey, string> = {
  crm_loyalty: "CRM / Fidelización",
  mercadopago: "MercadoPago",
  kitchen_printing: "Impresión de cocina",
  kitchen_display: "Pantalla de cocina (KDS)",
  inventory: "Stock e insumos",
  tables: "Mesas y salón",
  cash_register: "Caja",
};

const MODULE_KEYS = Object.keys(MODULE_LABELS) as ModuleKey[];

export default async function BusinessDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireSuperadmin();
  const { id } = await params;
  const supabase = await createClient();

  const since14 = new Date(nowMs() - 14 * 86_400_000).toISOString();
  const [businessResult, subscriptionResult, modulesResult, staffResult, ordersResult, aiResult, importsResult, paymentsResult] = await Promise.all([
    supabase.from("businesses").select("*").eq("id", id).maybeSingle(),
    supabase.from("subscriptions").select("*").eq("business_id", id).maybeSingle(),
    supabase.from("business_modules").select("module_key, enabled").eq("business_id", id),
    supabase
      .from("profiles")
      .select("id, full_name, role, is_active")
      .eq("business_id", id)
      .order("created_at"),
    supabase.from("orders").select("created_at").eq("business_id", id).gte("created_at", since14).limit(10000),
    supabase.rpc("ai_images_used_this_month", { p_business_id: id }),
    supabase.from("menu_imports").select("id", { count: "exact", head: true }).eq("business_id", id),
    supabase.from("subscription_payments").select("*").eq("business_id", id).order("period", { ascending: false }).limit(6),
  ]);

  const business = businessResult.data;
  const subscription = subscriptionResult.data;
  if (!business || !subscription) notFound();

  const enabledModules = new Set((modulesResult.data ?? []).filter((m) => m.enabled).map((m) => m.module_key));
  const staff = staffResult.data ?? [];
  const now = nowMs();
  const ordersPerDay = Array.from({ length: 14 }, (_, i) => {
    const start = now - (14 - i) * 86_400_000;
    return (ordersResult.data ?? []).filter((o) => {
      const t = Date.parse(o.created_at);
      return t >= start && t < start + 86_400_000;
    }).length;
  });
  const aiUsed = aiResult.error ? null : (aiResult.data ?? 0);
  const importsCount = importsResult.count ?? 0;
  const payments = paymentsResult.data ?? [];
  const trialDaysLeft = subscription.trial_ends_at
    ? Math.ceil((Date.parse(`${subscription.trial_ends_at}T23:59:59-03:00`) - now) / 86_400_000)
    : null;

  return (
    <div className="mx-auto w-full max-w-[1400px] px-4 py-6 sm:px-8 sm:py-9">
      <Link href="/admin" className="eyebrow inline-flex items-center gap-1 hover:text-ink-900">
        ← Negocios
      </Link>
      <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
        <div className="flex items-center gap-4">
          <span className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl text-2xl" style={{ backgroundColor: business.brand_color }}>
            {business.logo_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={business.logo_url} alt="" className="size-full object-cover" />
            ) : (
              <span className="display text-white">{business.name.slice(0, 2).toUpperCase()}</span>
            )}
          </span>
          <div>
            <h1 className="display text-4xl text-ink-900 sm:text-5xl">{business.name}</h1>
            <p className="num mt-1 flex flex-wrap items-center gap-2 text-sm text-ink-500">
              /m/{business.slug}
              <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS_BADGE[subscription.status].className}`}>
                {STATUS_BADGE[subscription.status].label}
                {subscription.status === "trial" && trialDaysLeft !== null && trialDaysLeft >= 0
                  ? ` · quedan ${trialDaysLeft} días`
                  : ""}
              </span>
              {subscription.is_founder && (
                <span className="rounded-full bg-ember/20 px-2.5 py-0.5 text-xs font-semibold text-ember-ink">Fundador</span>
              )}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link href={`/m/${business.slug}`} target="_blank" className={buttonVariants({ variant: "ghost" })}>
            Ver la carta
          </Link>
          <Link href={`/admin/negocios/${business.id}/importar`} className={buttonVariants({ variant: "outline" })}>
            Importar carta
          </Link>
          <span className="flex items-center gap-2 rounded-lg border border-ink-200 px-3">
            <span className="text-xs text-ink-500">{business.status === "active" ? "Activo" : "Suspendido"}</span>
            <AsyncToggle checked={business.status === "active"} action={toggleBusinessStatus.bind(null, business.id)} />
          </span>
        </div>
      </div>

      <div className="mt-8 grid gap-8 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
      <div className="min-w-0 space-y-6">
      <section className="rounded-2xl border border-ink-200 bg-surface p-5">
        <h2 className="display mb-4 text-2xl text-ink-900">Datos del negocio</h2>
        <ActionForm action={updateBusiness.bind(null, business.id)} className="space-y-3">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Field label="Nombre" required>
              <Input name="name" defaultValue={business.name} required />
            </Field>
            <Field label="WhatsApp" required>
              <Input name="whatsappPhone" defaultValue={business.whatsapp_phone} required />
            </Field>
            <Field label="Dirección">
              <Input name="address" defaultValue={business.address ?? ""} />
            </Field>
            <Field label="Color de marca">
              <Input name="brandColor" defaultValue={business.brand_color} />
            </Field>
          </div>
          <Button type="submit">Guardar</Button>
        </ActionForm>
      </section>

      <section className="rounded-2xl border border-ink-200 bg-surface p-5">
        <h2 className="display mb-4 text-2xl text-ink-900">Suscripción</h2>
        <ActionForm action={updateSubscription.bind(null, business.id)} className="space-y-3">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Field label="Plan">
              <Input name="plan" defaultValue={subscription.plan} />
            </Field>
            <Field label="Estado">
              <Select name="status" defaultValue={subscription.status}>
                <option value="trial">Prueba</option>
                <option value="active">Activa</option>
                <option value="past_due">Vencida</option>
                <option value="suspended">Suspendida</option>
              </Select>
            </Field>
            <Field label="Fin de la prueba" hint="15 días desde el alta. Si la extendés, los avisos se rearman">
              <input
                type="date"
                name="trialEndsAt"
                defaultValue={subscription.trial_ends_at}
                className="min-h-touch w-full rounded-lg border border-ink-200 bg-surface px-3 text-sm text-ink-900"
              />
            </Field>
            <Field label="Vence" hint="El menú público solo se corta con estado Suspendida">
              <input
                type="date"
                name="currentPeriodEnd"
                defaultValue={subscription.current_period_end ?? ""}
                className="min-h-touch w-full rounded-lg border border-ink-200 bg-surface px-3 text-sm text-ink-900"
              />
            </Field>
            <Field label="Monto mensual">
              <Input
                name="monthlyAmount"
                inputMode="decimal"
                defaultValue={
                  subscription.monthly_amount_cents != null
                    ? (subscription.monthly_amount_cents / 100).toString()
                    : ""
                }
                placeholder={formatMoney(0)}
              />
            </Field>
          </div>
          <div className="grid grid-cols-1 gap-3 rounded-xl border border-dashed border-ink-300 p-3 sm:grid-cols-2">
            <label className="flex min-h-touch items-center gap-2 text-sm font-medium text-ink-900">
              <input type="checkbox" name="isFounder" defaultChecked={subscription.is_founder} className="size-4" />
              Es uno de los 5 fundadores
            </label>
            <Field label="Precio congelado hasta" hint="12 meses desde que empieza a pagar">
              <input
                type="date"
                name="priceLockedUntil"
                defaultValue={subscription.price_locked_until ?? ""}
                className="min-h-touch w-full rounded-lg border border-ink-200 bg-surface px-3 text-sm text-ink-900"
              />
            </Field>
          </div>
          <Field label="Notas" hint="Solo vos las ves: fecha de transferencia, acuerdos, etc.">
            <Textarea name="notes" defaultValue={subscription.notes ?? ""} />
          </Field>
          <Button type="submit">Guardar suscripción</Button>
        </ActionForm>
      </section>

      <section className="rounded-2xl border border-ink-200 bg-surface p-5">
        <h2 className="display mb-4 text-2xl text-ink-900">Módulos premium</h2>
        <ul className="divide-y divide-ink-100">
          {MODULE_KEYS.map((key) => (
            <li key={key} className="flex items-center justify-between py-2">
              <span className="text-sm text-ink-900">{MODULE_LABELS[key]}</span>
              <AsyncToggle
                checked={enabledModules.has(key)}
                action={toggleModule.bind(null, business.id, key)}
              />
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-2xl border border-ink-200 bg-surface p-5">
        <h2 className="display mb-4 text-2xl text-ink-900">Usuarios</h2>
        {staff.length === 0 ? (
          <p className="text-sm text-ink-500">Sin usuarios todavía.</p>
        ) : (
          <ul className="divide-y divide-ink-100">
            {staff.map((profile) => (
              <li key={profile.id} className="flex items-center justify-between py-2 text-sm">
                <span className="text-ink-900">{profile.full_name ?? "Sin nombre"}</span>
                <span className="text-ink-500">
                  {ROLE_LABELS[profile.role] ?? profile.role}
                  {!profile.is_active && " · inactivo"}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="rounded-2xl border border-danger/50 bg-danger-soft/40 p-5">
        <h2 className="display mb-2 text-2xl text-danger">Zona de riesgo</h2>
        <p className="mb-3 text-xs text-ink-500">
          Borra el negocio y todo su menú, pedidos y usuarios. No hay vuelta atrás.
        </p>
        <form action={deleteBusiness.bind(null, business.id)}>
          <ConfirmSubmitButton
            variant="danger"
            confirmMessage={`Eliminar "${business.name}" para siempre? Esto borra menú, pedidos y usuarios.`}
          >
            Eliminar negocio
          </ConfirmSubmitButton>
        </form>
      </section>
      </div>

      <aside className="space-y-6 xl:sticky xl:top-6 xl:self-start">
        <div className="[--notch:var(--color-ink-50)]">
          <div className="ticket rounded-t-[14px] py-5 shadow-ticket">
            <p className="eyebrow">Actividad</p>
            <div className="perf my-4" />
            <p className="eyebrow">Pedidos, últimos 14 días</p>
            <div className="mt-2 flex h-16 items-end gap-1" aria-label={`${ordersPerDay.reduce((a, b) => a + b, 0)} pedidos en 14 días`}>
              {ordersPerDay.map((n, i) => (
                <span
                  key={i}
                  className="flex-1 rounded-t bg-[#1f4a38]"
                  style={{ height: `${Math.max(4, (n / Math.max(1, ...ordersPerDay)) * 100)}%`, opacity: n ? 1 : 0.2 }}
                />
              ))}
            </div>
            <div className="perf my-4" />
            <ul className="space-y-2 text-sm">
              <li className="flex items-baseline gap-2 text-ink-700">
                Último uso del panel <span className="leader" aria-hidden />
                <span className="num text-ink-900">
                  {business.last_activity_at
                    ? new Date(business.last_activity_at).toLocaleString("es-AR", { dateStyle: "short", timeStyle: "short" })
                    : "nunca"}
                </span>
              </li>
              <li className="flex items-baseline gap-2 text-ink-700">
                Fotos con IA este mes <span className="leader" aria-hidden />
                <span className="num text-ink-900">{aiUsed ?? "—"}/30</span>
              </li>
              <li className="flex items-baseline gap-2 text-ink-700">
                Cartas importadas <span className="leader" aria-hidden />
                <span className="num text-ink-900">{importsCount}</span>
              </li>
              <li className="flex items-baseline gap-2 text-ink-700">
                Alta <span className="leader" aria-hidden />
                <span className="num text-ink-900">{new Date(business.created_at).toLocaleDateString("es-AR")}</span>
              </li>
            </ul>
          </div>
          <TicketEdge />
        </div>

        <section className="rounded-2xl border border-ink-200 bg-surface p-5">
          <h2 className="display text-2xl text-ink-900">Soporte</h2>
          <p className="mt-1 mb-3 text-sm text-ink-500">Para ver exactamente lo que ve el dueño, sin pedirle la contraseña.</p>
          <OwnerLink generate={ownerSignInLink.bind(null, business.id)} />
        </section>

        <section className="rounded-2xl border border-ink-200 bg-surface p-5">
          <h2 className="display text-2xl text-ink-900">Cobros</h2>
          {payments.length === 0 ? (
            <p className="mt-2 text-sm text-ink-500">Todavía no registraste cobros.</p>
          ) : (
            <ul className="mt-3 divide-y divide-ink-200">
              {payments.map((p) => (
                <li key={p.id} className="flex items-baseline justify-between py-2 text-sm">
                  <span className="num text-ink-700">{p.period.slice(0, 7)}</span>
                  <span className="text-ink-500">{p.method === "cash" ? "Efectivo" : p.method === "transfer" ? "Transferencia" : "Otro"}</span>
                  <span className="num font-semibold text-ink-900">{formatMoney(p.amount_cents)}</span>
                </li>
              ))}
            </ul>
          )}
          <Link href="/admin/cobros" className="mt-3 inline-block text-sm font-semibold text-ink-900 underline underline-offset-2">
            Ir a cobros
          </Link>
        </section>
      </aside>
      </div>
    </div>
  );
}

const STATUS_BADGE = {
  trial: { label: "En prueba", className: "bg-status-pending-soft text-status-pending" },
  active: { label: "Activo", className: "bg-success-soft text-success" },
  past_due: { label: "Atrasado", className: "bg-danger-soft text-danger" },
  suspended: { label: "Suspendido", className: "bg-ink-100 text-ink-500" },
} as const;

/** Outside the component: reading the clock is not render logic. */
function nowMs() {
  return Date.now();
}

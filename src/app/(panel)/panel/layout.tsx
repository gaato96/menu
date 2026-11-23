import { AlertTriangle } from "lucide-react";
import { cookies } from "next/headers";

import { PanelShell } from "@/components/panel/panel-shell";
import { PanelTour } from "@/components/panel/panel-tour";
import { TableCallsAlert } from "@/components/panel/table-calls-alert";
import { moduleList, requireStaff } from "@/lib/auth/context";
import { canConfigure, ROLE_LABELS } from "@/lib/auth/roles";
import { isBusinessOpenNow } from "@/lib/business/hours";
import { MODE_COOKIE, parseModePref } from "@/lib/panel/mode";
import { siteUrl } from "@/lib/site-url";
import { createClient } from "@/lib/supabase/server";
import { fetchPendingCalls } from "@/lib/tables/calls";

import { signOut } from "../../(auth)/login/actions";
import { toggleOpenManual } from "./config/actions";
import { completeTour } from "./guia/actions";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const staff = await requireStaff();
  const { business, subscription } = staff;

  // Only costs a query for businesses that actually have mesas. A local doing
  // delivery only never pays for a feature it cannot use.
  const supabase = await createClient();
  const [pendingCalls, hoursResult] = await Promise.all([
    staff.modules.has("tables") ? fetchPendingCalls(supabase, business.id) : Promise.resolve([]),
    // "Último uso" in the superadmin dashboard. Throttled in SQL to one write
    // per 30 minutes, and never allowed to break the panel.
    supabase
      .from("business_hours")
      .select("day_of_week, opens_at, closes_at")
      .eq("business_id", business.id),
    supabase.rpc("touch_business_activity").then(
      () => undefined,
      () => undefined,
    ),
  ]);

  const periodEnd = subscription.current_period_end
    ? new Date(`${subscription.current_period_end}T00:00:00`).toLocaleDateString("es-AR", {
        day: "numeric",
        month: "long",
      })
    : null;

  const banners = (
    <>
      {subscription.status === "past_due" && (
        <div className="flex items-start gap-2 border-b border-warning/30 bg-warning-soft px-4 py-2 text-sm text-warning">
          <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden />
          <p>
            Tu suscripción está vencida{periodEnd ? ` desde el ${periodEnd}` : ""}. El sistema sigue
            funcionando normalmente: regularizá el pago para evitar la suspensión.
          </p>
        </div>
      )}
      {subscription.status === "suspended" && (
        <div className="flex items-start gap-2 border-b border-danger/30 bg-danger-soft px-4 py-2 text-sm text-danger">
          <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden />
          <p>
            Tu suscripción está suspendida y la carta no está recibiendo pedidos. Escribinos para
            reactivarla.
          </p>
        </div>
      )}
      {/* A table waiting on somebody is an interrupt: it sits under the bar on
          every screen, not on one of them. */}
      {staff.modules.has("tables") && (
        <TableCallsAlert businessId={business.id} initialCalls={pendingCalls} />
      )}
    </>
  );

  const hours = hoursResult.data ?? [];
  const cookieStore = await cookies();
  const modePref = parseModePref(cookieStore.get(MODE_COOKIE)?.value);

  return (
    <div
      className="contents"
      // Each business themes its own panel. --color-brand itself is
      // redeclared here (not a --brand indirection) so descendants actually
      // pick it up — see the comment on --color-brand in globals.css.
      style={
        {
          "--color-brand": business.brand_color,
          "--color-brand-fg": "#ffffff",
        } as React.CSSProperties
      }
    >
      <PanelShell
        business={{
          id: business.id,
          name: business.name,
          slug: business.slug,
          logoUrl: business.logo_url,
          timezone: business.timezone,
          isOpenManual: business.is_open_manual,
        }}
        staffName={staff.fullName ?? "Sin nombre"}
        roleLabel={ROLE_LABELS[staff.role] ?? staff.role}
        role={staff.role}
        modules={moduleList(staff)}
        hours={hours}
        initialOpen={isBusinessOpenNow(business.timezone, hours, business.is_open_manual)}
        modePref={modePref}
        toggleOpen={toggleOpenManual}
        signOut={signOut}
        banners={banners}
      >
        {children}
      </PanelShell>

      {/* First visit of an owner or manager. Cashiers and mozos get the
          guide instead: their screens are the board and the floor plan. */}
      {!staff.tourCompletedAt && canConfigure(staff.role) && (
        <PanelTour
          businessName={business.name}
          menuUrl={`${siteUrl().replace(/^https?:\/\//, "")}/m/${business.slug}`}
          onDone={completeTour}
        />
      )}
    </div>
  );
}

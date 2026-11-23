import { Board } from "@/components/board/board";
import { InstallPrompt } from "@/components/pwa/install-prompt";
import { requireStaff } from "@/lib/auth/context";
import { fetchBoardOrders } from "@/lib/orders/board-queries";
import { restoreExpiredPauses } from "@/lib/menu/restore";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Comandas" };

// Realtime + polling own freshness client-side; a cached shell would show a
// stale board on the one screen that must never lag.
export const dynamic = "force-dynamic";

export default async function BoardPage({
  searchParams,
}: {
  searchParams: Promise<{ agotar?: string }>;
}) {
  const { agotar } = await searchParams;
  const staff = await requireStaff();
  const supabase = await createClient();

  // A pause whose morning already came back is restored here too, not only
  // by the daily cron: a board opened at 08:59 the day the cron failed must
  // not keep showing yesterday's "agotado".
  await restoreExpiredPauses(staff.business.id);

  const [initialOrders, zonesResult, tablesResult, pausedResult] = await Promise.all([
    fetchBoardOrders(supabase, staff.business.id),
    supabase.from("delivery_zones").select("id, name").eq("business_id", staff.business.id),
    supabase.from("restaurant_tables").select("id, label").eq("business_id", staff.business.id),
    supabase
      .from("products")
      .select("id, name, restore_at")
      .eq("business_id", staff.business.id)
      .eq("is_available", false)
      .not("restore_at", "is", null),
  ]);

  // Loaded once here instead of joined per-order: a Realtime INSERT only ever
  // carries the flat `orders` row (no relations), so a per-order join would
  // silently lose the zone name on exactly the order that just arrived. Zones
  // are few and change rarely — a name lookup passed down by prop is cheaper
  // and never goes stale mid-shift. Same reasoning for table labels.
  const zoneNames = Object.fromEntries((zonesResult.data ?? []).map((z) => [z.id, z.name]));
  const tableNames = Object.fromEntries((tablesResult.data ?? []).map((t) => [t.id, t.label]));

  return (
    <div className="flex flex-1 flex-col">
      <div className="px-3 pt-3 empty:hidden sm:px-5">
        <InstallPrompt
          label="Instalá el tablero en esta tablet"
          storageKey="install-prompt:panel"
        />
      </div>

      <Board
        businessId={staff.business.id}
        businessName={staff.business.name}
        currency={staff.business.currency}
        role={staff.role}
        initialOrders={initialOrders}
        zoneNames={zoneNames}
        tableNames={tableNames}
        timeZone={staff.business.timezone}
        prepMinutes={staff.settings.prep_time_minutes}
        openAgotar={agotar === "1"}
        initialPaused={(pausedResult.data ?? []).map((p) => ({
          id: p.id,
          name: p.name,
          restoreAt: p.restore_at,
        }))}
        printing={
          staff.modules.has("kitchen_printing")
            ? { paperMm: staff.settings.print_paper_mm, auto: staff.settings.print_auto }
            : null
        }
      />
    </div>
  );
}

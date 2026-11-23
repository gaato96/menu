import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";

/**
 * Puts back on sale the products of one local whose "agotado" timer already
 * passed. The daily cron does it for everyone; this is the same write scoped
 * to one business, run when its board opens, so a late or failed cron never
 * leaves yesterday's pause standing.
 */
export async function restoreExpiredPauses(businessId: string) {
  try {
    await createAdminClient()
      .from("products")
      .update({ is_available: true, restore_at: null })
      .eq("business_id", businessId)
      .lte("restore_at", new Date().toISOString());
  } catch {
    // Never break the board over this.
  }
}

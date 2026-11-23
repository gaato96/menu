import "server-only";

import { unstable_cache } from "next/cache";

import { createAdminClient } from "@/lib/supabase/admin";

/**
 * "Lo más pedido" on the public carta: the product ids a local sold most in
 * the last 30 days, by units. Read with the service role because order items
 * are not public — only the ranking (ids, no customer data) leaves here.
 * Cached for an hour per local: a ranking does not need to be live, and the
 * carta should not pay a query per visit for it.
 */
export function topProductIds(businessId: string): Promise<string[]> {
  return unstable_cache(
    async () => {
      try {
        const admin = createAdminClient();
        const since = new Date(Date.now() - 30 * 86_400_000).toISOString();
        const { data: orders } = await admin
          .from("orders")
          .select("id")
          .eq("business_id", businessId)
          .neq("status", "cancelled")
          .gte("created_at", since)
          .limit(2000);
        const ids = (orders ?? []).map((o) => o.id);
        if (ids.length === 0) return [];
        const units = new Map<string, number>();
        for (let i = 0; i < ids.length; i += 200) {
          const { data: items } = await admin
            .from("order_items")
            .select("product_id, quantity")
            .in("order_id", ids.slice(i, i + 200));
          for (const item of items ?? []) {
            if (!item.product_id) continue;
            units.set(item.product_id, (units.get(item.product_id) ?? 0) + item.quantity);
          }
        }
        return [...units.entries()]
          .sort((a, b) => b[1] - a[1])
          .slice(0, 6)
          .map(([id]) => id);
      } catch {
        return [];
      }
    },
    ["top-products", businessId],
    { revalidate: 3600 },
  )();
}

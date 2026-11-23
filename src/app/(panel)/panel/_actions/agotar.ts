"use server";

import { revalidatePath } from "next/cache";

import { requireStaff } from "@/lib/auth/context";
import { restoreAtFor } from "@/lib/menu/pause";
import { createAdminClient } from "@/lib/supabase/admin";

export type PauseResult = { ok: true; restoreAt: string | null } | { ok: false; message: string };

/**
 * "Se terminó": pause a product from the board, or put it back.
 *
 * Products are written by owners and managers under RLS, but the person at
 * the counter during service is often a cajero — and running out of papas is
 * exactly their call. So this one write goes through the admin client, after
 * checking the caller's own session, role and that the product is theirs
 * (the same pattern as uploadProductImage). A mozo cannot do it.
 */
export async function setProductPaused(productId: string, paused: boolean): Promise<PauseResult> {
  const staff = await requireStaff();
  if (staff.role === "waiter") return { ok: false, message: "Pedile al encargado que lo agote." };

  const admin = createAdminClient();
  const { data: product } = await admin
    .from("products")
    .select("id, business_id")
    .eq("id", productId)
    .maybeSingle();
  if (!product || product.business_id !== staff.business.id) {
    return { ok: false, message: "No encontramos ese producto." };
  }

  const restoreAt = paused ? restoreAtFor(new Date(), staff.business.timezone) : null;
  const { error } = await admin
    .from("products")
    .update({ is_available: !paused, restore_at: restoreAt })
    .eq("id", productId);
  if (error) return { ok: false, message: "No pudimos guardarlo. Probá de nuevo." };

  revalidatePath("/panel/menu");
  revalidatePath(`/m/${staff.business.slug}`);
  return { ok: true, restoreAt };
}

"use server";

import { revalidatePath } from "next/cache";

import { requireSuperadmin } from "@/lib/auth/context";
import { parseMoneyToCents } from "@/lib/money";
import { createClient } from "@/lib/supabase/server";

export async function markPaid(
  businessId: string,
  period: string,
  formData: FormData,
): Promise<{ ok?: true; error?: string }> {
  const admin = await requireSuperadmin();
  if (!/^\d{4}-\d{2}-01$/.test(period)) return { error: "Mes inválido." };
  const method = String(formData.get("method") ?? "transfer");
  if (!["transfer", "cash", "other"].includes(method)) return { error: "Elegí cómo pagó." };
  const amountCents = parseMoneyToCents(String(formData.get("amount") ?? ""));
  if (!amountCents) return { error: "Poné el monto." };

  const supabase = await createClient();
  const { error } = await supabase.from("subscription_payments").upsert(
    {
      business_id: businessId,
      period,
      amount_cents: amountCents,
      method: method as "transfer" | "cash" | "other",
      created_by: admin.userId,
      paid_at: new Date().toISOString(),
    },
    { onConflict: "business_id,period" },
  );
  if (error) return { error: "No pudimos guardar el cobro." };

  // A payment clears "atrasado".
  await supabase
    .from("subscriptions")
    .update({ status: "active" })
    .eq("business_id", businessId)
    .eq("status", "past_due");

  revalidatePath("/admin/cobros");
  revalidatePath(`/admin/negocios/${businessId}`);
  revalidatePath("/admin");
  return { ok: true };
}

/** Undo a payment registered by mistake. */
export async function undoPayment(businessId: string, period: string): Promise<void> {
  await requireSuperadmin();
  const supabase = await createClient();
  await supabase.from("subscription_payments").delete().eq("business_id", businessId).eq("period", period);
  revalidatePath("/admin/cobros");
  revalidatePath(`/admin/negocios/${businessId}`);
}

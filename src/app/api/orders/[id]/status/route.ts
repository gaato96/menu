import { NextResponse } from "next/server";

import { createAdminClient } from "@/lib/supabase/admin";

/**
 * The live status of one order, for the customer's tracking page. Same trust
 * model as /opened: reachable only by knowing the order's UUID, and it
 * returns the status and nothing personal.
 */
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) return NextResponse.json({ error: "Pedido inválido." }, { status: 400 });

  const { data } = await createAdminClient()
    .from("orders")
    .select("status, fulfillment_type, status_changed_at, payment_status, whatsapp_opened_at")
    .eq("id", id)
    .maybeSingle();
  if (!data) return NextResponse.json({ error: "No encontramos el pedido." }, { status: 404 });

  return NextResponse.json(
    {
      status: data.status,
      fulfillment: data.fulfillment_type,
      statusChangedAt: data.status_changed_at,
      paymentStatus: data.payment_status,
      confirmed: Boolean(data.whatsapp_opened_at),
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}

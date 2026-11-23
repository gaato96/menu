import { siteUrl } from "@/lib/site-url";
import QRCode from "qrcode";

import { PageHeader } from "@/components/ui/page-header";
import { requireModule, requireStaff } from "@/lib/auth/context";
import { createClient } from "@/lib/supabase/server";

import { PrintButton } from "./print-button";

export const metadata = { title: "QR de mesas" };
export const dynamic = "force-dynamic";

/**
 * Generated server-side as inline SVG, not fetched from a QR API: an
 * external service would leak every table's URL to a third party, and would
 * simply not render at all without internet on the day it's needed most —
 * printing a stack of table tents before service starts.
 */
export default async function TableQrPage() {
  const staff = await requireStaff();
  requireModule(staff, "tables");
  const supabase = await createClient();

  const { data: tables } = await supabase
    .from("restaurant_tables")
    .select("*")
    .eq("business_id", staff.business.id)
    .eq("is_active", true)
    .order("sort_order");

  const origin = siteUrl();

  const cards = await Promise.all(
    (tables ?? []).map(async (table) => {
      const url = `${origin}/m/${staff.business.slug}?mesa=${encodeURIComponent(table.label)}`;
      const svg = await QRCode.toString(url, { type: "svg", margin: 1, width: 220 });
      return { table, svg };
    }),
  );

  return (
    <main className="mx-auto flex w-full max-w-[1280px] flex-1 flex-col gap-6 px-4 py-6 sm:px-8 sm:py-9 print:p-0">
      <div className="print:hidden">
        <PageHeader
          eyebrow={`${cards.length} mesas`}
          title="QR de las mesas"
          description="Imprimí la hoja y poné uno en cada mesa. El cliente escanea, pide y llama al mozo desde el celular."
          actions={<PrintButton />}
        />
      </div>

      {cards.length === 0 ? (
        <p className="rounded-card border border-dashed border-ink-200 p-6 text-center text-sm text-ink-500">
          No hay mesas activas todavía.
        </p>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 print:grid-cols-2">
          {cards.map(({ table, svg }) => (
            <div
              key={table.id}
              className="papel flex flex-col items-center gap-3 rounded-2xl border-2 border-dashed border-ink-300 bg-paper p-6 text-center print:break-inside-avoid"
            >
              <p className="eyebrow">{staff.business.name}</p>
              <p className="display text-5xl text-ink-900">Mesa {table.label}</p>
              {/* Our own server-generated SVG, not user input. */}
              <div className="[&_svg]:size-40" dangerouslySetInnerHTML={{ __html: svg }} />
              <p className="text-sm font-medium text-ink-700">Escaneá, pedí y llamá al mozo</p>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}

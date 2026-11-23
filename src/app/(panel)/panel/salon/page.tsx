import { CheckCircle2, QrCode, Trash2 } from "lucide-react";
import Link from "next/link";

import { AsyncToggle } from "@/components/panel/async-toggle";
import { ConfirmSubmitButton } from "@/components/panel/confirm-submit-button";
import { FloorPlan } from "@/components/panel/floor-plan";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/field";
import { requireModule, requireStaff } from "@/lib/auth/context";
import { canConfigure } from "@/lib/auth/roles";
import { ACTIVE_STATUSES } from "@/lib/orders/status";
import { createClient } from "@/lib/supabase/server";
import { fetchPendingCalls } from "@/lib/tables/calls";

import { createTable, deleteTable, moveTable, setTableShape, toggleTableActive } from "./actions";

export const metadata = { title: "Salón" };
export const dynamic = "force-dynamic";

export default async function SalonPage({
  searchParams,
}: {
  searchParams: Promise<{ enviado?: string }>;
}) {
  // WaiterOrder sends the mozo back here with ?enviado=<código>. Until this
  // was read, the comanda went to the kitchen and the screen just… returned
  // to the room, with nothing saying it had worked.
  const { enviado } = await searchParams;
  const staff = await requireStaff();
  requireModule(staff, "tables");
  const supabase = await createClient();

  const [tablesResult, openOrdersResult, pendingCalls] = await Promise.all([
    supabase
      .from("restaurant_tables")
      .select("*")
      .eq("business_id", staff.business.id)
      .order("sort_order"),
    // Occupied is derived, not stored — a table with any non-terminal order
    // right now is occupied, full stop. See orders_open_table_idx.
    supabase
      .from("orders")
      .select("table_id, created_at, total_cents")
      .eq("business_id", staff.business.id)
      .not("table_id", "is", null)
      .in("status", ACTIVE_STATUSES),
    fetchPendingCalls(supabase, staff.business.id),
  ]);

  const callingTableIds = new Set(pendingCalls.map((call) => call.tableId));
  // "La cuenta" outranks "el mozo": it is the one that frees the table.
  const callKind = new Map<string, "bill" | "waiter">();
  for (const call of pendingCalls) {
    if (callKind.get(call.tableId) !== "bill") callKind.set(call.tableId, call.kind);
  }
  const openByTable = new Map<string, { since: string; totalCents: number }>();
  for (const o of openOrdersResult.data ?? []) {
    if (!o.table_id) continue;
    const cur = openByTable.get(o.table_id);
    openByTable.set(o.table_id, {
      since: cur && cur.since < o.created_at ? cur.since : o.created_at,
      totalCents: (cur?.totalCents ?? 0) + o.total_cents,
    });
  }

  const occupiedTableIds = new Set((openOrdersResult.data ?? []).map((o) => o.table_id));
  const tables = tablesResult.data ?? [];
  // Writes to restaurant_tables are owner/manager only in RLS. A mozo gets the
  // room and nothing else — showing them an "Agregar mesa" form whose insert
  // the database will refuse is worse than not showing it.
  const canEdit = canConfigure(staff.role);

  return (
    <main className="mx-auto flex w-full max-w-[1400px] flex-1 flex-col gap-5 px-3 py-5 sm:px-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          <h1 className="display text-5xl text-ink-900">Salón</h1>
          <p className="num mt-1 text-sm text-ink-500">
            {occupiedTableIds.size} ocupada{occupiedTableIds.size === 1 ? "" : "s"} ·{" "}
            {tables.filter((t) => t.is_active).length - occupiedTableIds.size} libre
            {tables.filter((t) => t.is_active).length - occupiedTableIds.size === 1 ? "" : "s"}
            {pendingCalls.length > 0 && (
              <span className="text-ember-ink"> · {pendingCalls.length} llamando</span>
            )}
          </p>
        </div>
        {tables.length > 0 && canEdit && (
          <Link
            href="/panel/salon/qr"
            className="flex min-h-touch shrink-0 items-center gap-1.5 rounded-lg border border-ink-200 px-3 text-sm font-semibold text-ink-700 hover:bg-ink-100"
          >
            <QrCode className="size-4" aria-hidden />
            QR de las mesas
          </Link>
        )}
      </div>

      {enviado && (
        <p className="flex items-center gap-2 rounded-xl border border-success/40 bg-success-soft px-3 py-2.5 text-sm font-medium text-success">
          <CheckCircle2 className="size-4 shrink-0" aria-hidden />
          Comanda <span className="font-mono">{enviado}</span> enviada a cocina.
        </p>
      )}

      {/* Two panes from lg up: the room on the left at a readable, capped
          size, the admin list on the right instead of stacked a full screen
          below it. Under lg they stack, and the admin half collapses into a
          <details> — on a phone during service the only thing that matters is
          the room, and everything after it was pure scrolling. */}
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start">
        <div>
          <FloorPlan
            tables={tables.map((table) => ({
              id: table.id,
              label: table.label,
              seats: table.seats,
              // Normalised rather than passed through: before the floor-plan
              // migration runs these columns are absent, and `undefined` would
              // reach the style as "left: undefined%". Null means "never placed",
              // which the plan already knows how to lay out.
              shape: table.shape === "round" ? "round" : "square",
              positionX: table.position_x ?? null,
              positionY: table.position_y ?? null,
              isActive: table.is_active,
              isOccupied: occupiedTableIds.has(table.id),
              isCalling: callingTableIds.has(table.id),
              callKind: callKind.get(table.id) ?? null,
              openSince: openByTable.get(table.id)?.since ?? null,
              totalCents: openByTable.get(table.id)?.totalCents,
            }))}
            move={moveTable}
            canArrange={canEdit}
          />
        </div>

        {canEdit && (
          // A <details> rather than a client component: setting up the room is
          // something an owner does once, so on a phone mid-service it should
          // fold away to a single row — and it has to do that without JS,
          // without a media query, and without an open/closed state that
          // renders differently on the server than in the browser.
          <details open className="group rounded-2xl border border-ink-200 bg-surface">
            <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-2 px-4 [&::-webkit-details-marker]:hidden">
              <span className="display text-xl text-ink-900">Administrar mesas</span>
              <span className="text-xs font-normal text-ink-500">
                {tables.length} cargada{tables.length === 1 ? "" : "s"} · {" "}
                <span className="group-open:hidden">mostrar</span>
                <span className="hidden group-open:inline">ocultar</span>
              </span>
            </summary>

            <div className="flex flex-col gap-3 border-t border-ink-200 p-4">
              <form action={createTable} className="flex flex-wrap items-end gap-2">
                <div className="w-20">
                  <label className="mb-1 block text-xs font-medium text-ink-700">Mesa</label>
                  <Input name="label" placeholder="Ej: 4" required />
                </div>
                <div className="w-16">
                  <label className="mb-1 block text-xs font-medium text-ink-700">Sillas</label>
                  <Input name="seats" defaultValue={2} inputMode="numeric" />
                </div>
                <div className="min-w-24 flex-1">
                  <label className="mb-1 block text-xs font-medium text-ink-700">Zona</label>
                  <Input name="zone" placeholder="Terraza…" />
                </div>
                <Button type="submit">Agregar</Button>
              </form>

              {tables.length === 0 ? (
                <p className="rounded-card border border-dashed border-ink-200 p-4 text-center text-sm text-ink-500">
                  Todavía no cargaste ninguna mesa.
                </p>
              ) : (
                <ul className="divide-y divide-ink-200 overflow-hidden rounded-xl border border-ink-200">
                  {tables.map((table) => {
                    const occupied = occupiedTableIds.has(table.id);
                    return (
                      <li key={table.id} className="flex flex-wrap items-center gap-x-2 gap-y-1 p-2">
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium text-ink-900">
                            Mesa {table.label}
                            {table.zone ? ` · ${table.zone}` : ""}
                          </p>
                          <p className="text-xs text-ink-500">
                            {table.seats} sillas · {occupied ? "Ocupada" : "Libre"}
                          </p>
                        </div>

                        {/* Shape is a plain form, not a toggle component: it
                            flips between two named values rather than on/off. */}
                        <form
                          action={setTableShape.bind(
                            null,
                            table.id,
                            table.shape === "round" ? "square" : "round",
                          )}
                        >
                          <Button
                            type="submit"
                            variant="ghost"
                            size="sm"
                            aria-label={`Cambiar a ${table.shape === "round" ? "cuadrada" : "redonda"}`}
                          >
                            {table.shape === "round" ? "Redonda" : "Cuadrada"}
                          </Button>
                        </form>

                        <AsyncToggle
                          checked={table.is_active}
                          action={toggleTableActive.bind(null, table.id)}
                          label="Activa"
                        />

                        <form action={deleteTable.bind(null, table.id)}>
                          <ConfirmSubmitButton
                            variant="ghost"
                            size="icon"
                            confirmMessage={`Eliminar la mesa ${table.label}. ¿Seguro?`}
                            aria-label="Eliminar mesa"
                          >
                            <Trash2 className="size-4 text-danger" aria-hidden />
                          </ConfirmSubmitButton>
                        </form>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </details>
        )}
      </div>
    </main>
  );
}

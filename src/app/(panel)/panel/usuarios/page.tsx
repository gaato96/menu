import { redirect } from "next/navigation";

import { AsyncToggle } from "@/components/panel/async-toggle";
import { InviteStaffForm } from "@/components/panel/invite-staff-form";
import { RoleSelect } from "@/components/panel/role-select";
import { requireStaff } from "@/lib/auth/context";
import { PageHeader, SectionTitle } from "@/components/ui/page-header";
import { Check } from "lucide-react";
import { type AssignableRole, ROLE_LABELS } from "@/lib/auth/roles";
import { createClient } from "@/lib/supabase/server";

import { inviteStaff, toggleStaffActive, updateStaffRole } from "./actions";

export const metadata = { title: "Usuarios" };
export const dynamic = "force-dynamic";

export default async function UsersPage() {
  const staff = await requireStaff();
  // Not just a UI hide: staff below owner reaching this URL directly get sent
  // back, since RLS (profiles_owner_manage) would silently no-op their writes
  // anyway — better an explicit redirect than a page that looks functional
  // but does nothing.
  if (staff.role !== "owner") redirect("/panel");

  const supabase = await createClient();
  const { data: profiles } = await supabase
    .from("profiles")
    .select("*")
    .eq("business_id", staff.business.id)
    .order("created_at");

  return (
    <main className="mx-auto flex w-full max-w-[1280px] flex-1 flex-col gap-6 px-4 py-6 sm:px-8 sm:py-9">
      <PageHeader
        eyebrow={`${(profiles ?? []).length} personas`}
        title="Equipo"
        description="Cada uno entra con su usuario y ve solo lo que le toca."
      />

      <div className="grid gap-10 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
      <div>
        <ul className="divide-y divide-ink-200 border-y border-ink-200">
          {(profiles ?? []).map((profile) => (
            <li key={profile.id} className="flex flex-wrap items-center gap-3 px-1 py-3">
              <span className="display flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-soft text-base text-brand">
                {(profile.full_name ?? "?").split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase() ?? "").join("")}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-ink-900">
                  {profile.full_name ?? "Sin nombre"}
                </p>
                {profile.id === staff.userId && <p className="text-xs text-ink-400">Vos</p>}
              </div>

              {profile.id === staff.userId ? (
                <span className="text-sm text-ink-500">{ROLE_LABELS[profile.role]}</span>
              ) : (
                <RoleSelect
                  // Safe: the superadmin_has_no_business CHECK constraint
                  // guarantees a row with business_id set is never 'superadmin'.
                  currentRole={profile.role as AssignableRole}
                  action={updateStaffRole.bind(null, profile.id)}
                />
              )}

              {profile.id !== staff.userId && (
                <AsyncToggle
                  checked={profile.is_active}
                  action={toggleStaffActive.bind(null, profile.id)}
                  label="Activo"
                />
              )}
            </li>
          ))}
        </ul>
      </div>

      <aside className="space-y-8">
        <InviteStaffForm action={inviteStaff} />
        <section>
          <SectionTitle>Qué ve cada uno</SectionTitle>
          <table className="mt-3 w-full text-sm">
            <thead>
              <tr className="text-left">
                <th className="eyebrow py-2 font-semibold" />
                {["Dueño", "Encargado", "Cajero", "Mozo"].map((r) => (
                  <th key={r} className="eyebrow py-2 text-center font-semibold">
                    {r}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-200">
              {[
                ["Comandas", [1, 1, 1, 1]],
                ["Caja", [1, 1, 1, 0]],
                ["Salón", [1, 1, 1, 1]],
                ["Pedidos", [1, 1, 1, 0]],
                ["Menú y stock", [1, 1, 0, 0]],
                ["Resumen y clientes", [1, 1, 0, 0]],
                ["Configuración", [1, 1, 0, 0]],
                ["Equipo", [1, 0, 0, 0]],
              ].map(([label, marks]) => (
                <tr key={label as string}>
                  <td className="py-2 text-ink-700">{label as string}</td>
                  {(marks as number[]).map((m, i) => (
                    <td key={i} className="py-2 text-center">
                      {m ? <Check className="mx-auto size-4 text-success" aria-label="Sí" /> : <span className="text-ink-300">·</span>}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </aside>
      </div>
    </main>
  );
}

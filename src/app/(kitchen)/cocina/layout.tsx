import { ArrowLeft, LogOut } from "lucide-react";
import Link from "next/link";

import { requireModule, requireStaff } from "@/lib/auth/context";

import { signOut } from "../../(auth)/login/actions";

/**
 * The kitchen display is always Plancha, with no grain: pure legibility on a
 * monitor read from two meters with greasy hands.
 */
export default async function KitchenLayout({ children }: { children: React.ReactNode }) {
  const staff = await requireStaff();
  requireModule(staff, "kitchen_display");

  return (
    <div className="plancha flex min-h-dvh flex-col">
      <header className="flex items-center gap-3 border-b border-ink-200 px-4 py-2">
        <Link
          href="/panel"
          aria-label="Volver al panel"
          className="flex size-touch items-center justify-center rounded-lg text-ink-500 hover:bg-ink-100"
        >
          <ArrowLeft className="size-5" aria-hidden />
        </Link>
        <p className="display text-3xl text-ink-900">Cocina</p>
        <p className="truncate text-sm text-ink-500">{staff.business.name}</p>
        <form action={signOut} className="ml-auto">
          <button
            type="submit"
            aria-label="Cerrar sesión"
            className="flex size-touch items-center justify-center rounded-lg text-ink-500 hover:bg-ink-100"
          >
            <LogOut className="size-5" aria-hidden />
          </button>
        </form>
      </header>
      <div className="flex flex-1 flex-col">{children}</div>
    </div>
  );
}

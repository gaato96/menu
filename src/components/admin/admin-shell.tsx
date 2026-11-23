"use client";

import { Banknote, LogOut, Plus, Store } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

const NAV = [
  { href: "/admin", label: "Negocios", icon: Store },
  { href: "/admin/cobros", label: "Cobros", icon: Banknote },
  { href: "/admin/negocios/nuevo", label: "Nuevo negocio", icon: Plus },
];

function active(pathname: string, href: string) {
  if (href === "/admin") return pathname === "/admin" || (pathname.startsWith("/admin/negocios/") && !pathname.endsWith("/nuevo"));
  return pathname.startsWith(href);
}

/** Gastón's back office: Papel, a sidebar on desktop, a top bar on a phone. */
export function AdminShell({
  name,
  signOut,
  children,
}: {
  name: string;
  signOut: () => Promise<void>;
  children: ReactNode;
}) {
  const pathname = usePathname();
  return (
    <div className="papel flex min-h-dvh bg-ink-50">
      <aside className="sticky top-0 hidden h-dvh w-[240px] shrink-0 flex-col border-r border-ink-200 bg-paper lg:flex">
        <div className="px-5 pt-6">
          <p className="display text-3xl text-ink-900">VivoMenu</p>
          <p className="eyebrow mt-1">Superadmin · Tucumán</p>
        </div>
        <nav className="mt-8 flex-1 space-y-0.5 px-3" aria-label="Superadmin">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active(pathname, item.href) ? "page" : undefined}
              className={cn(
                "flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-semibold",
                active(pathname, item.href) ? "bg-[#1f4a38] text-[#f1ebdd]" : "text-ink-700 hover:bg-ink-100",
              )}
            >
              <item.icon className="size-4" aria-hidden />
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2 border-t border-ink-200 px-4 py-4">
          <span className="display flex size-9 items-center justify-center rounded-full bg-[#1f4a38] text-[#f1ebdd]">
            {name.slice(0, 1).toUpperCase()}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-ink-900">{name}</p>
            <p className="text-xs text-ink-500">Fundador</p>
          </div>
          <form action={signOut}>
            <button
              type="submit"
              aria-label="Cerrar sesión"
              className="flex size-touch items-center justify-center rounded-lg text-ink-500 hover:bg-ink-100"
            >
              <LogOut className="size-4" aria-hidden />
            </button>
          </form>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex items-center gap-1 overflow-x-auto border-b border-ink-200 bg-paper/95 px-3 backdrop-blur lg:hidden">
          <span className="display mr-2 text-xl text-ink-900">VivoMenu</span>
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex min-h-14 shrink-0 items-center border-b-2 px-3 text-sm font-semibold",
                active(pathname, item.href) ? "border-[#1f4a38] text-ink-900" : "border-transparent text-ink-500",
              )}
            >
              {item.label}
            </Link>
          ))}
          <form action={signOut} className="ml-auto">
            <button type="submit" aria-label="Cerrar sesión" className="flex size-touch items-center justify-center text-ink-500">
              <LogOut className="size-4" aria-hidden />
            </button>
          </form>
        </header>
        <main className="flex flex-1 flex-col">{children}</main>
      </div>
    </div>
  );
}

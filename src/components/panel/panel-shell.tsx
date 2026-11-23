"use client";

import * as Dialog from "@radix-ui/react-dialog";
import {
  BarChart3,
  BookOpen,
  ChefHat,
  ClipboardList,
  ExternalLink,
  Flame,
  History,
  LayoutGrid,
  LogOut,
  Menu as MenuIcon,
  MoreHorizontal,
  Package,
  Settings,
  Sun,
  Users,
  UserRound,
  UtensilsCrossed,
  Search,
  Wallet,
  X,
  Home,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { type ReactNode, useEffect, useState, useTransition } from "react";

import { CommandPalette } from "@/components/panel/command-palette";
import { Switch } from "@/components/ui/switch";
import { type BusinessHourRow, isBusinessOpenNow, shiftInfoNow } from "@/lib/business/hours";
import { MODE_COOKIE, type ModePref, isServiceRoute, resolveTheme } from "@/lib/panel/mode";
import { cn } from "@/lib/utils";
import type { ModuleKey, StaffRole } from "@/types/database";

/* --------------------------------------------------------------------------
   Navigation

   Three groups, by when the screen is used: SERVICIO while people are
   waiting (one tap away, also on the top rail during service), NEGOCIO and
   AJUSTES sitting down. A mozo only ever sees the floor and the board.
-------------------------------------------------------------------------- */

type NavItem = {
  href: string;
  label: string;
  icon: typeof Home;
  roles: readonly StaffRole[];
  module?: ModuleKey;
  tour?: string;
};

const ALL: StaffRole[] = ["owner", "manager", "cashier", "waiter"];
const DESK: StaffRole[] = ["owner", "manager"];

const SERVICE: NavItem[] = [
  { href: "/panel", label: "Comandas", icon: ClipboardList, roles: ALL, tour: "tab-comandas" },
  { href: "/panel/caja", label: "Caja", icon: Wallet, roles: ["owner", "manager", "cashier"], module: "cash_register" },
  { href: "/panel/salon", label: "Salón", icon: LayoutGrid, roles: ALL, module: "tables" },
  { href: "/cocina", label: "Cocina", icon: ChefHat, roles: ["owner", "manager", "cashier"], module: "kitchen_display" },
];

const BUSINESS: NavItem[] = [
  { href: "/panel/inicio", label: "Inicio", icon: Home, roles: DESK },
  { href: "/panel/resumen", label: "Resumen", icon: BarChart3, roles: DESK },
  { href: "/panel/pedidos", label: "Pedidos", icon: History, roles: ["owner", "manager", "cashier"] },
  { href: "/panel/menu", label: "Menú", icon: UtensilsCrossed, roles: DESK },
  { href: "/panel/stock", label: "Stock", icon: Package, roles: DESK, module: "inventory" },
  { href: "/panel/clientes", label: "Clientes", icon: UserRound, roles: DESK, module: "crm_loyalty" },
];

const SETTINGS: NavItem[] = [
  { href: "/panel/config", label: "Configuración", icon: Settings, roles: DESK },
  { href: "/panel/usuarios", label: "Usuarios", icon: Users, roles: ["owner"] },
  { href: "/panel/guia", label: "Guía", icon: BookOpen, roles: ALL },
];

function allowed(item: NavItem, role: StaffRole, modules: ReadonlySet<ModuleKey>) {
  return item.roles.includes(role) && (!item.module || modules.has(item.module));
}

export function isActivePath(pathname: string, href: string) {
  return href === "/panel" ? pathname === "/panel" : pathname === href || pathname.startsWith(`${href}/`);
}

/* Service mode: "auto" (the default) puts the service screens on Plancha
   while the local is open and back on Papel when it closes. Nobody picks a
   dark mode; the system knows service started. See lib/panel/mode.ts. */

function useIsOpen(timezone: string, hours: BusinessHourRow[], manual: boolean, initial: boolean) {
  const [open, setOpen] = useState(initial);
  useEffect(() => {
    const tick = () => setOpen(isBusinessOpenNow(timezone, hours, manual));
    tick();
    const id = window.setInterval(tick, 60_000);
    return () => window.clearInterval(id);
  }, [timezone, hours, manual]);
  return open;
}

function useClock(timezone: string) {
  const [now, setNow] = useState<string | null>(null);
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("es-AR", { timeZone: timezone, hour: "2-digit", minute: "2-digit", hour12: false });
    const tick = () => setNow(fmt.format(new Date()));
    tick();
    const id = window.setInterval(tick, 15_000);
    return () => window.clearInterval(id);
  }, [timezone]);
  return now;
}

export function PanelShell({
  business,
  staffName,
  roleLabel,
  role,
  modules,
  hours,
  initialOpen,
  modePref: initialPref,
  toggleOpen,
  signOut,
  banners,
  children,
}: {
  business: { id: string; name: string; slug: string; logoUrl: string | null; timezone: string; isOpenManual: boolean };
  staffName: string;
  roleLabel: string;
  role: StaffRole;
  modules: ModuleKey[];
  hours: BusinessHourRow[];
  initialOpen: boolean;
  modePref: ModePref;
  toggleOpen: (open: boolean) => Promise<void>;
  signOut: () => Promise<void>;
  /** Server-rendered strips (subscription, table calls) that sit under the bar. */
  banners?: ReactNode;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const moduleSet = new Set(modules);
  const open = useIsOpen(business.timezone, hours, business.isOpenManual, initialOpen);
  const [pref, setPref] = useState<ModePref>(initialPref);
  const [paletteOpen, setPaletteOpen] = useState(false);

  // Ctrl+K / ⌘K opens the palette from anywhere in the panel.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((o) => !o);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  // The phone drawer remembers the path it was opened on, so navigating
  // anywhere closes it without an effect.
  const [moreOpenAt, setMoreOpenAt] = useState<string | null>(null);
  const moreOpen = moreOpenAt === pathname;
  const setMoreOpen = (open: boolean) => setMoreOpenAt(open ? pathname : null);
  const [pendingOpen, startOpen] = useTransition();

  const service = isServiceRoute(pathname);
  const plancha = resolveTheme(pathname, pref, open) === "plancha";

  const service_ = SERVICE.filter((i) => allowed(i, role, moduleSet));
  const business_ = BUSINESS.filter((i) => allowed(i, role, moduleSet));
  const settings_ = SETTINGS.filter((i) => allowed(i, role, moduleSet));
  const canToggleOpen = role === "owner" || role === "manager";

  function choosePref(next: ModePref) {
    setPref(next);
    document.cookie = `${MODE_COOKIE}=${next}; path=/; max-age=31536000; samesite=lax`;
  }

  const shift = shiftInfoNow(business.timezone, hours);
  const shiftLine = !business.isOpenManual
    ? "Cerrado a mano"
    : hours.length === 0
      ? "Sin horarios cargados"
      : shift.inShift
        ? `Cierra ${shift.closesAt}`
        : shift.opensAt
          ? `Abre ${shift.opensAt}`
          : "Hoy no abre";

  const initials = business.name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");

  const logo = (
    <span className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-[10px] bg-brand text-sm font-bold text-brand-fg">
      {business.logoUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={business.logoUrl} alt="" className="size-full object-cover" />
      ) : (
        <span className="display text-base">{initials}</span>
      )}
    </span>
  );

  // The bottom bar on phones: the screens a thumb needs during service, plus
  // a drawer with everything else.
  const tabbar: NavItem[] = [
    ...service_.filter((i) => i.href !== "/cocina"),
    ...(role === "owner" || role === "manager" ? business_.filter((i) => i.href === "/panel/menu") : []),
  ].slice(0, 4);

  return (
    <div className={cn("flex min-h-dvh", plancha ? "plancha" : "papel bg-ink-50")}>
      {/* ---------------- Sidebar (Papel, desktop) ---------------- */}
      {!service && (
        <aside className="sticky top-0 hidden h-dvh w-[248px] shrink-0 flex-col border-r border-ink-200 bg-paper lg:flex">
          <div className="flex items-center gap-3 px-5 pt-5">
            {logo}
            <div className="min-w-0">
              <p className="display truncate text-xl text-ink-900">{business.name}</p>
              <p className="truncate text-xs text-ink-500">
                {staffName} · {roleLabel}
              </p>
            </div>
          </div>

          <div className="mx-4 mt-4 rounded-card border border-ink-200 bg-surface px-3 py-2.5">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="eyebrow !text-ink-900">{open ? "Local abierto" : "Local cerrado"}</p>
                <p className="num mt-0.5 text-xs text-ink-500">{shiftLine}</p>
              </div>
              {canToggleOpen && (
                <Switch
                  checked={business.isOpenManual}
                  disabled={pendingOpen}
                  label={undefined}
                  onCheckedChange={(next) =>
                    startOpen(async () => {
                      await toggleOpen(next);
                      router.refresh();
                    })
                  }
                />
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setPaletteOpen(true)}
            className="mx-4 mt-3 flex min-h-10 items-center gap-2 rounded-lg border border-ink-200 bg-surface px-3 text-sm text-ink-500 hover:text-ink-900"
          >
            <Search className="size-4" aria-hidden />
            <span className="flex-1 text-left">Buscar</span>
            <kbd className="num rounded border border-ink-200 px-1.5 text-[10px]">Ctrl K</kbd>
          </button>

          <nav className="mt-2 flex-1 overflow-y-auto px-3 pb-4" aria-label="Panel">
            <NavGroup title="Servicio" items={service_} pathname={pathname} />
            {business_.length > 0 && (
              <NavGroup title="Negocio" items={business_} pathname={pathname} tour="tab-mas" />
            )}
            <NavGroup title="Ajustes" items={settings_} pathname={pathname} />
          </nav>

          <div className="flex items-center gap-1 border-t border-ink-200 px-3 py-3">
            <Link
              href={`/m/${business.slug}`}
              target="_blank"
              data-tour="ver-menu"
              className="flex min-h-touch flex-1 items-center gap-2 rounded-lg px-2 text-sm font-medium text-ink-700 hover:bg-ink-100"
            >
              <ExternalLink className="size-4" aria-hidden />
              Ver la carta
            </Link>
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
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        {/* ---------------- Top rail ----------------
            Always on service screens (that is where the board gets all the
            height), and on phones/tablets for everything else. */}
        <header
          className={cn(
            "sticky top-0 z-30 border-b border-ink-200",
            plancha ? "bg-ink-50/95 backdrop-blur" : "bg-paper/95 backdrop-blur",
            !service && "lg:hidden",
          )}
        >
          <div className="flex h-14 items-center gap-2 px-3 sm:gap-3 sm:px-4">
            {logo}
            <div className="min-w-0 sm:mr-2">
              <p className="display truncate text-lg leading-none text-ink-900">{business.name}</p>
              <p className="mt-0.5 truncate text-[11px] text-ink-500">
                {roleLabel} <span className="num">· {shiftLine}</span>
              </p>
            </div>
            <span
              className={cn(
                "hidden items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold sm:inline-flex",
                open ? "bg-success-soft text-success" : "bg-ink-100 text-ink-500",
              )}
            >
              <span className={cn("size-1.5 rounded-full bg-current", open && "animate-breathe")} aria-hidden />
              {open ? "Abierto" : "Cerrado"}
            </span>

            {service && (
              <nav
                aria-label="Servicio"
                className="mx-auto hidden items-center gap-1 rounded-xl border border-ink-200 bg-surface p-1 md:flex"
              >
                {service_.map((item) => {
                  const active = isActivePath(pathname, item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      data-tour={item.tour}
                      className={cn(
                        "display flex min-h-10 items-center rounded-lg px-4 text-lg tracking-wide",
                        active ? "bg-ink-100 text-ink-900" : "text-ink-500 hover:text-ink-900",
                      )}
                    >
                      {active && <span className="mr-2 size-1.5 animate-breathe rounded-full bg-ember" aria-hidden />}
                      {item.label}
                    </Link>
                  );
                })}
              </nav>
            )}

            <div className="ml-auto flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setPaletteOpen(true)}
                aria-label="Buscar (Ctrl K)"
                className="flex size-touch items-center justify-center rounded-lg text-ink-500 hover:bg-ink-100"
              >
                <Search className="size-[18px]" aria-hidden />
              </button>
              {service && <ModeSwitch pref={pref} onChange={choosePref} open={open} />}
              {service && <Clock timezone={business.timezone} />}
              {service && (role === "owner" || role === "manager") && (
                <Link
                  href="/panel/inicio"
                  aria-label="Ir a la gestión"
                  className="hidden size-touch items-center justify-center rounded-lg border border-ink-200 text-ink-700 hover:bg-ink-100 md:flex"
                >
                  <MenuIcon className="size-5" aria-hidden />
                </Link>
              )}
              <Link
                href={`/m/${business.slug}`}
                target="_blank"
                aria-label="Ver la carta"
                data-tour="ver-menu"
                className="flex size-touch items-center justify-center rounded-lg text-ink-500 hover:bg-ink-100"
              >
                <ExternalLink className="size-[18px]" aria-hidden />
              </Link>
              <form action={signOut}>
                <button
                  type="submit"
                  aria-label="Cerrar sesión"
                  className="flex size-touch items-center justify-center rounded-lg text-ink-500 hover:bg-ink-100"
                >
                  <LogOut className="size-[18px]" aria-hidden />
                </button>
              </form>
            </div>
          </div>
        </header>

        {banners}

        <main className="flex flex-1 flex-col pb-[calc(4rem+env(safe-area-inset-bottom))] lg:pb-0">
          {children}
        </main>

        {/* ---------------- Bottom tab bar (phones and portrait tablets) ---------------- */}
        <nav
          aria-label="Secciones"
          className={cn(
            "fixed inset-x-0 bottom-0 z-30 flex border-t border-ink-200 lg:hidden",
            plancha ? "bg-ink-50/95 backdrop-blur" : "bg-paper/95 backdrop-blur",
          )}
          style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
        >
          {tabbar.map((item) => {
            const active = isActivePath(pathname, item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                data-tour={item.tour}
                className={cn(
                  "flex min-h-16 flex-1 flex-col items-center justify-center gap-1 text-[11px] font-semibold",
                  active ? "text-ink-900" : "text-ink-500",
                )}
              >
                <span
                  className={cn(
                    "flex h-7 w-12 items-center justify-center rounded-full",
                    active && (plancha ? "bg-ember/20 text-ember" : "bg-brand-soft text-brand"),
                  )}
                >
                  <Icon className="size-5" aria-hidden />
                </span>
                {item.label}
              </Link>
            );
          })}
          <button
            type="button"
            data-tour="tab-mas"
            onClick={() => setMoreOpen(true)}
            className="flex min-h-16 flex-1 flex-col items-center justify-center gap-1 text-[11px] font-semibold text-ink-500"
          >
            <span className="flex h-7 w-12 items-center justify-center rounded-full">
              <MoreHorizontal className="size-5" aria-hidden />
            </span>
            Más
          </button>
        </nav>

        <CommandPalette
          open={paletteOpen}
          onOpenChange={setPaletteOpen}
          businessId={business.id}
          canEditMenu={role === "owner" || role === "manager"}
          links={[
            ...service_.map((i) => ({ href: i.href, label: i.label, group: "Servicio" })),
            ...business_.map((i) => ({ href: i.href, label: i.label, group: "Negocio" })),
            ...settings_.map((i) => ({ href: i.href, label: i.label, group: "Ajustes" })),
            ...(role === "owner" || role === "manager"
              ? [
                  { href: "/panel/menu/importar", label: "Importar la carta", group: "Menú" },
                  { href: "/panel?agotar=1", label: "Agotar un producto", group: "Servicio" },
                  { href: "/panel/caja/reportes", label: "Turnos y arqueos", group: "Caja" },
                ]
              : []),
          ]}
        />

        <Dialog.Root open={moreOpen} onOpenChange={setMoreOpen}>
          <Dialog.Portal>
            <Dialog.Overlay className="fixed inset-0 z-40 bg-[#100e0c]/50 data-[state=open]:animate-in data-[state=open]:fade-in" />
            <Dialog.Content className="papel fixed inset-x-0 bottom-0 z-50 max-h-[85dvh] overflow-y-auto rounded-t-2xl bg-paper px-4 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))] data-[state=open]:animate-in data-[state=open]:slide-in-from-bottom">
              <div className="flex items-center justify-between">
                <Dialog.Title className="display text-2xl text-ink-900">{business.name}</Dialog.Title>
                <Dialog.Close
                  aria-label="Cerrar"
                  className="flex size-touch items-center justify-center rounded-lg text-ink-500 hover:bg-ink-100"
                >
                  <X className="size-5" aria-hidden />
                </Dialog.Close>
              </div>
              <Dialog.Description className="text-xs text-ink-500">
                {staffName} · {roleLabel}
              </Dialog.Description>

              {canToggleOpen && (
                <div className="mt-3 flex items-center justify-between rounded-card border border-ink-200 bg-surface px-3 py-2">
                  <div>
                    <p className="eyebrow !text-ink-900">{open ? "Local abierto" : "Local cerrado"}</p>
                    <p className="num text-xs text-ink-500">{shiftLine}</p>
                  </div>
                  <Switch
                    checked={business.isOpenManual}
                    disabled={pendingOpen}
                    onCheckedChange={(next) =>
                      startOpen(async () => {
                        await toggleOpen(next);
                        router.refresh();
                      })
                    }
                  />
                </div>
              )}

              <div className="mt-2">
                <NavGroup title="Servicio" items={service_} pathname={pathname} />
                {business_.length > 0 && <NavGroup title="Negocio" items={business_} pathname={pathname} />}
                <NavGroup title="Ajustes" items={settings_} pathname={pathname} />
              </div>

              <form action={signOut} className="mt-2 border-t border-ink-200 pt-2">
                <button
                  type="submit"
                  className="flex min-h-touch w-full items-center gap-3 rounded-lg px-3 text-sm font-medium text-ink-700 hover:bg-ink-100"
                >
                  <LogOut className="size-4" aria-hidden />
                  Cerrar sesión
                </button>
              </form>
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>
      </div>
    </div>
  );
}

function NavGroup({
  title,
  items,
  pathname,
  tour,
}: {
  title: string;
  items: NavItem[];
  pathname: string;
  tour?: string;
}) {
  if (items.length === 0) return null;
  return (
    <div className="mt-4 first:mt-2" data-tour={tour}>
      <p className="eyebrow px-3 pb-1.5">{title}</p>
      <ul className="space-y-0.5">
        {items.map((item) => {
          const active = isActivePath(pathname, item.href);
          const Icon = item.icon;
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                data-tour={tour ? undefined : item.tour}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex min-h-10 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors",
                  active
                    ? "bg-brand text-brand-fg"
                    : "text-ink-700 hover:bg-ink-100 hover:text-ink-900",
                )}
              >
                <Icon className="size-4 shrink-0" aria-hidden />
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function Clock({ timezone }: { timezone: string }) {
  const now = useClock(timezone);
  return (
    <span className="num hidden min-w-[4.5rem] rounded-lg border border-ink-200 px-2.5 py-1.5 text-center text-lg font-semibold text-ink-900 lg:inline-block">
      {now ?? "--:--"}
    </span>
  );
}

const MODES: { value: ModePref; label: string; icon: typeof Sun }[] = [
  { value: "auto", label: "Auto", icon: Flame },
  { value: "plancha", label: "Plancha", icon: Flame },
  { value: "papel", label: "Papel", icon: Sun },
];

/**
 * Auto / Plancha / Papel. Compact on purpose: it is an override, the default
 * (Auto) is right almost always.
 */
function ModeSwitch({
  pref,
  onChange,
  open,
}: {
  pref: ModePref;
  onChange: (p: ModePref) => void;
  open: boolean;
}) {
  return (
    <div
      role="radiogroup"
      aria-label="Modo de pantalla"
      title={open ? "Auto: el local está abierto, Plancha" : "Auto: el local está cerrado, Papel"}
      className="hidden items-center rounded-lg border border-ink-200 p-0.5 sm:flex"
    >
      {MODES.map((m) => (
        <button
          key={m.value}
          type="button"
          role="radio"
          aria-checked={pref === m.value}
          onClick={() => onChange(m.value)}
          className={cn(
            "min-h-9 rounded-md px-2.5 text-xs font-semibold",
            pref === m.value ? "bg-ink-100 text-ink-900" : "text-ink-500 hover:text-ink-900",
          )}
        >
          {m.label}
        </button>
      ))}
    </div>
  );
}

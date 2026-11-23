/**
 * Service mode (Plancha & Papel). Lives outside the client shell so the
 * server layout can read the same cookie name without importing a
 * "use client" module (whose non-component exports become client references).
 */
export type ModePref = "auto" | "plancha" | "papel";
export const MODE_COOKIE = "vm-modo";

export function parseModePref(raw: string | undefined): ModePref {
  return raw === "plancha" || raw === "papel" ? raw : "auto";
}

/** Screens used while the local is serving. They follow the service mode. */
export function isServiceRoute(pathname: string) {
  if (pathname === "/panel") return true;
  if (pathname.startsWith("/panel/caja") && !pathname.startsWith("/panel/caja/reportes")) return true;
  if (pathname.startsWith("/panel/salon") && !pathname.startsWith("/panel/salon/qr")) return true;
  return false;
}

/** Which side a screen renders on. */
export function resolveTheme(pathname: string, pref: ModePref, open: boolean): "plancha" | "papel" {
  if (!isServiceRoute(pathname)) return "papel";
  if (pref === "auto") return open ? "plancha" : "papel";
  return pref;
}

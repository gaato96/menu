import type { OrderStatus } from "@/lib/orders/status";

/**
 * "Comanda demorada": an order still being prepared after the local's own
 * preparation time (business_settings.prep_time_minutes). Only the stages
 * before the food is ready count — once it left the kitchen the clock that
 * matters is the cadete's, not the cook's.
 */
const PREPARING: readonly OrderStatus[] = ["pending_payment", "confirmed", "in_kitchen"];

export function isLate(
  status: OrderStatus,
  createdAt: string,
  prepMinutes: number,
  now: number = Date.now(),
): boolean {
  if (!PREPARING.includes(status)) return false;
  if (!Number.isFinite(prepMinutes) || prepMinutes <= 0) return false;
  return now - Date.parse(createdAt) > prepMinutes * 60_000;
}

/** "07:12" under an hour, "1:07:12" past it. */
export function formatClock(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const mm = String(m).padStart(2, "0");
  const ss = String(s).padStart(2, "0");
  return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}

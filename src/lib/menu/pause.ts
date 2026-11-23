import { businessMidnightUtcIso, businessTodayDateStr } from "@/lib/business/date-range";

/** Hour (business-local) when a paused product comes back. Matches the daily
 *  cron in vercel.json (12:00 UTC = 09:00 in Argentina). */
export const RESTORE_HOUR = 9;

function localHour(now: Date, timeZone: string) {
  const h = new Intl.DateTimeFormat("en-US", { timeZone, hour: "2-digit", hour12: false }).format(now);
  return Number(h) % 24;
}

/**
 * When a product paused from the board ("se terminó") goes back on sale:
 * 09:00 of the next service day. A pause after midnight belongs to the shift
 * that started the evening before, so it comes back the same morning, not a
 * day later.
 */
export function restoreAtFor(now: Date, timeZone: string): string {
  const today = businessTodayDateStr(timeZone, now);
  const base = Date.parse(`${today}T12:00:00Z`);
  const day =
    localHour(now, timeZone) < 6
      ? today
      : new Date(base + 86_400_000).toISOString().slice(0, 10);
  return new Date(Date.parse(businessMidnightUtcIso(day, timeZone)) + RESTORE_HOUR * 3_600_000).toISOString();
}

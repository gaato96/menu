import { Bike, Clock, MapPin, ShoppingBag } from "lucide-react";

import { formatMoney } from "@/lib/money";
import { cn } from "@/lib/utils";

/**
 * The top of the carta: the cover photo fading into the dark page, the
 * local's logo and name like a sign over the counter, whether it is open,
 * and the three facts a customer looks for before choosing (envío, mínimo,
 * tiempo).
 */
export function MenuHeader({
  name,
  address,
  logoUrl,
  coverImageUrl,
  isOpenNow,
  currency = "ARS",
  minOrderCents = 0,
  minDeliveryFeeCents = null,
  prepMinutes = null,
  deliveryEnabled = false,
  pickupEnabled = false,
}: {
  name: string;
  address: string | null;
  logoUrl: string | null;
  coverImageUrl: string | null;
  isOpenNow: boolean;
  currency?: string;
  minOrderCents?: number;
  minDeliveryFeeCents?: number | null;
  prepMinutes?: number | null;
  deliveryEnabled?: boolean;
  pickupEnabled?: boolean;
}) {
  const modes = [deliveryEnabled && "Delivery", pickupEnabled && "retiro"].filter(Boolean).join(" y ");

  return (
    <header>
      {coverImageUrl ? (
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-ink-100 sm:aspect-[21/8]">
          {/* eslint-disable-next-line @next/next/no-img-element -- full-bleed hero, decorative */}
          <img src={coverImageUrl} alt="" className="size-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-ink-50 via-ink-50/30 to-transparent" />
        </div>
      ) : (
        <div className="grain ember-glow relative h-28 w-full" aria-hidden />
      )}

      <div className={cn("relative px-5", coverImageUrl ? "-mt-14" : "-mt-10")}>
        {logoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element -- tiny per-tenant logo
          <img
            src={logoUrl}
            alt=""
            className="size-20 rounded-full border-4 border-ink-50 bg-surface object-cover shadow-ticket"
          />
        ) : (
          <span className="display flex size-20 items-center justify-center rounded-full border-4 border-ink-50 bg-brand text-3xl text-brand-fg">
            {name.slice(0, 2).toUpperCase()}
          </span>
        )}

        <h1 className="display mt-3 text-5xl text-ink-900">{name}</h1>

        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
          <span
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold",
              isOpenNow ? "bg-success-soft text-success" : "bg-ink-100 text-ink-500",
            )}
          >
            <span className={cn("size-1.5 rounded-full bg-current", isOpenNow && "animate-breathe")} aria-hidden />
            {isOpenNow ? "Abierto ahora" : "Cerrado ahora"}
          </span>
          {modes && <span className="text-ink-700">{modes}</span>}
          {address && (
            <span className="inline-flex items-center gap-1 text-ink-500">
              <MapPin className="size-3.5" aria-hidden />
              {address}
            </span>
          )}
        </div>

        {(minDeliveryFeeCents !== null || minOrderCents > 0 || prepMinutes) && (
          <ul className="scrollbar-none mt-4 flex gap-2 overflow-x-auto">
            {deliveryEnabled && minDeliveryFeeCents !== null && (
              <li className="flex shrink-0 items-center gap-1.5 rounded-full border border-ink-200 px-3 py-1.5 text-sm text-ink-700">
                <Bike className="size-4 text-ink-500" aria-hidden />
                Envío {minDeliveryFeeCents === 0 ? "gratis" : `desde ${formatMoney(minDeliveryFeeCents, { currency })}`}
              </li>
            )}
            {minOrderCents > 0 && (
              <li className="flex shrink-0 items-center gap-1.5 rounded-full border border-ink-200 px-3 py-1.5 text-sm text-ink-700">
                <ShoppingBag className="size-4 text-ink-500" aria-hidden />
                Mínimo {formatMoney(minOrderCents, { currency })}
              </li>
            )}
            {prepMinutes ? (
              <li className="flex shrink-0 items-center gap-1.5 rounded-full border border-ink-200 px-3 py-1.5 text-sm text-ink-700">
                <Clock className="size-4 text-ink-500" aria-hidden />≈ {prepMinutes} min
              </li>
            ) : null}
          </ul>
        )}

        {!isOpenNow && (
          <p className="mt-4 rounded-xl border border-ink-200 bg-ink-100 px-4 py-3 text-sm text-ink-700">
            El local está cerrado en este momento. Podés mirar la carta, pero todavía no se pueden hacer pedidos.
          </p>
        )}
      </div>
    </header>
  );
}

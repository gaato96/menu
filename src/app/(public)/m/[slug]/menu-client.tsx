"use client";

import { ChevronRight, Clapperboard, RotateCcw } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

import { CartBar } from "@/components/cart/cart-bar";
import { CartSheet } from "@/components/cart/cart-sheet";
import { CheckoutSheet } from "@/components/checkout/checkout-sheet";
import { CategoryNav } from "@/components/menu/category-nav";
import { MenuHeader } from "@/components/menu/menu-header";
import { FeaturedCard, ProductCard } from "@/components/menu/product-card";
import { ProductSheet, type ProductSheetSubmit } from "@/components/menu/product-sheet";
import { TableCallButton } from "@/components/menu/table-call-button";
import { InstallPrompt } from "@/components/pwa/install-prompt";
import { TicketEdge } from "@/components/ui/ticket-edge";
import { loadLastOrder, reorderableLines, saveLastOrder, type SavedOrder } from "@/lib/menu/last-order";
import { suggestUpsell } from "@/lib/menu/upsell";
import { buildMenuSnapshot, type DisplayProduct, type PublicMenuData } from "@/lib/menu/types";
import { cartLineCount, useCartStore } from "@/stores/cart";

export function MenuClient({ data, topProductIds = [] }: { data: PublicMenuData; topProductIds?: string[] }) {
  const router = useRouter();
  const { business, settings, categories, zones, isOpenNow } = data;

  const snapshot = useMemo(() => buildMenuSnapshot(data), [data]);

  const ensureBusiness = useCartStore((s) => s.ensureBusiness);
  const lines = useCartStore((s) => s.lines);
  const fulfillment = useCartStore((s) => s.fulfillment);
  const deliveryZoneId = useCartStore((s) => s.deliveryZoneId);
  const tableId = useCartStore((s) => s.tableId);
  const addLine = useCartStore((s) => s.addLine);
  const updateLine = useCartStore((s) => s.updateLine);
  const removeLine = useCartStore((s) => s.removeLine);
  const setFulfillment = useCartStore((s) => s.setFulfillment);
  const setDeliveryZoneId = useCartStore((s) => s.setDeliveryZoneId);
  const setTableId = useCartStore((s) => s.setTableId);
  const clearCart = useCartStore((s) => s.clear);

  useEffect(() => {
    ensureBusiness(business.slug);
  }, [ensureBusiness, business.slug]);

  // A resolved ?mesa= locks the whole visit to dine_in — there is no UI to
  // switch back to delivery/pickup once a table is scanned, by design.
  useEffect(() => {
    if (data.table) {
      setTableId(data.table.id);
      setFulfillment("dine_in");
    }
  }, [data.table, setTableId, setFulfillment]);

  const [activeProduct, setActiveProduct] = useState<DisplayProduct | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  const totalCents = useMemo(() => {
    let total = 0;
    for (const line of lines) {
      const product = snapshot.products.get(line.productId);
      if (!product?.isAvailable) continue;
      const unit =
        product.basePriceCents +
        line.optionIds.reduce((sum, optionId) => {
          for (const group of product.groups) {
            const option = group.options.find((o) => o.id === optionId);
            if (option) return sum + option.priceDeltaCents;
          }
          return sum;
        }, 0);
      total += Math.max(0, unit) * line.quantity;
    }
    return total;
  }, [lines, snapshot]);

  // The carta's own accent is the local's brand colour. Set on <html> too, not
  // only on this wrapper: the product sheet, the cart and the checkout render
  // in portals outside it and must carry the same colour.
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty("--color-brand", business.brand_color);
    root.style.setProperty("--color-brand-fg", "#ffffff");
    return () => {
      root.style.removeProperty("--color-brand");
      root.style.removeProperty("--color-brand-fg");
    };
  }, [business.brand_color]);

  const allProducts = useMemo(() => categories.flatMap((c) => c.products), [categories]);
  const featured = useMemo(
    () =>
      topProductIds
        .map((id) => allProducts.find((p) => p.id === id))
        .filter((p): p is DisplayProduct => Boolean(p?.is_available && p.image_url))
        .slice(0, 6),
    [topProductIds, allProducts],
  );

  // "Lo mismo de la otra vez": read once, after mount (localStorage).
  const [lastOrder, setLastOrder] = useState<SavedOrder | null>(null);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- browser-only storage, read once after mount
    setLastOrder(loadLastOrder(business.slug));
  }, [business.slug]);
  const reorder = useMemo(() => {
    if (!lastOrder) return null;
    const index = new Map(
      allProducts.map((p) => [
        p.id,
        {
          isAvailable: p.is_available,
          optionIds: new Set(p.groups.flatMap((g) => g.options.filter((o) => o.is_available).map((o) => o.id))),
        },
      ]),
    );
    const usable = reorderableLines(lastOrder, index);
    if (usable.length === 0) return null;
    const names = usable.map((l) => `${l.quantity}× ${allProducts.find((p) => p.id === l.productId)?.name ?? ""}`);
    return { lines: usable, names, placedAt: lastOrder.placedAt };
  }, [lastOrder, allProducts]);

  const suggestion = useMemo(
    () => suggestUpsell(categories, lines.map((l) => l.productId), topProductIds),
    [categories, lines, topProductIds],
  );

  const minFee = zones.length ? Math.min(...zones.map((z) => z.fee_cents)) : null;

  function handleAddToCart(value: ProductSheetSubmit) {
    addLine({ productId: value.productId, quantity: value.quantity, optionIds: value.optionIds, notes: value.notes });
    setActiveProduct(null);
  }

  return (
    <div
      className="plancha flex min-h-dvh flex-col pb-28"
      style={
        {
          // Redeclared directly (not via a --brand indirection) so every
          // bg-brand/text-brand/border-brand descendant picks it up.
          "--color-brand": business.brand_color,
          "--color-brand-fg": "#ffffff",
          "--color-brand-soft": `color-mix(in srgb, ${business.brand_color} 28%, #1c1712)`,
        } as React.CSSProperties
      }
    >
      {data.table && (
        <div className="sticky top-0 z-20 flex items-center justify-center gap-2 bg-brand px-4 py-2 text-sm font-semibold text-brand-fg">
          Estás en la <span className="display text-xl">Mesa {data.table.label}</span>
        </div>
      )}

      <MenuHeader
        name={business.name}
        address={business.address}
        logoUrl={business.logo_url}
        coverImageUrl={business.cover_image_url}
        isOpenNow={isOpenNow}
        currency={business.currency}
        minOrderCents={data.table ? 0 : settings.min_order_cents}
        minDeliveryFeeCents={data.table ? null : minFee}
        prepMinutes={settings.prep_time_minutes}
        deliveryEnabled={!data.table && settings.delivery_enabled}
        pickupEnabled={!data.table && settings.pickup_enabled}
      />

      <div className="space-y-3 px-5 pt-5">
        <InstallPrompt
          label={`Instalá la carta de ${business.name}`}
          storageKey={`install-prompt:menu:${business.slug}`}
        />

        {reorder && !data.table && (
          <div className="[--notch:var(--color-ink-50)]">
            <div className="papel ticket rounded-t-[14px] py-4 shadow-ticket">
              <p className="eyebrow">
                Tu último pedido ·{" "}
                {new Date(reorder.placedAt).toLocaleDateString("es-AR", { day: "numeric", month: "long" })}
              </p>
              <p className="mt-1.5 line-clamp-2 text-[15px] text-ink-900">{reorder.names.join(", ")}</p>
              <button
                type="button"
                disabled={!isOpenNow}
                onClick={() => {
                  for (const line of reorder.lines) addLine(line);
                  setCartOpen(true);
                }}
                className="display mt-3 flex min-h-12 w-full items-center justify-center gap-2 rounded-[10px] bg-brand text-xl tracking-wide text-brand-fg active:translate-y-px disabled:opacity-50"
              >
                <RotateCcw className="size-5" aria-hidden />
                Pedir lo mismo
              </button>
            </div>
            <TicketEdge />
          </div>
        )}

        {(settings.catalog_view_enabled || data.table) && (
          <div className="flex items-center gap-2">
            {settings.catalog_view_enabled && (
              <a
                href={
                  data.table
                    ? `/m/${business.slug}/catalogo?mesa=${encodeURIComponent(data.table.label)}`
                    : `/m/${business.slug}/catalogo`
                }
                className="flex min-h-12 min-w-0 flex-1 items-center justify-between gap-2 rounded-xl border border-ink-200 px-4 text-sm font-semibold whitespace-nowrap text-ink-900"
              >
                <span className="flex items-center gap-2">
                  <Clapperboard className="size-4 shrink-0 text-ink-500" aria-hidden />
                  <span className="truncate">Ver en modo historia</span>
                </span>
                <ChevronRight className="size-4 text-ink-500" aria-hidden />
              </a>
            )}
            {data.table && (
              <TableCallButton slug={business.slug} tableId={data.table.id} tableLabel={data.table.label} />
            )}
          </div>
        )}
      </div>

      <div className="mt-4">
        <CategoryNav categories={categories.map((c) => ({ id: c.id, name: c.name }))} />
      </div>

      <main className="flex-1 space-y-10 px-4 py-6 sm:px-5">
        {featured.length >= 2 && (
          <section aria-labelledby="mas-pedido">
            <div className="mb-3 flex items-baseline justify-between px-1">
              <h2 id="mas-pedido" className="display flex items-center gap-2 text-3xl text-ink-900">
                <span className="h-6 w-1.5 rounded-full bg-brand" aria-hidden />
                Lo más pedido
              </h2>
              <span className="eyebrow">últimos 30 días</span>
            </div>
            <div className="scrollbar-none -mx-4 flex snap-x gap-3 overflow-x-auto px-4 sm:-mx-5 sm:px-5">
              {featured.map((product) => (
                <FeaturedCard
                  key={product.id}
                  product={product}
                  currency={business.currency}
                  onSelect={() => setActiveProduct(product)}
                />
              ))}
            </div>
          </section>
        )}

        {categories.map((category) => (
          <section key={category.id} id={`category-${category.id}`} className="scroll-mt-20">
            <h2 className="display mb-3 flex items-center gap-2 px-1 text-3xl text-ink-900">
              <span className="h-6 w-1.5 rounded-full bg-brand" aria-hidden />
              {category.name}
            </h2>
            <div className="space-y-3">
              {category.products.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  currency={business.currency}
                  onSelect={() => setActiveProduct(product)}
                />
              ))}
            </div>
          </section>
        ))}

        <p className="pt-4 text-center text-xs text-ink-400">
          Carta hecha con <span className="font-semibold text-ink-500">VivoMenu</span>
        </p>
      </main>

      <ProductSheet
        product={activeProduct}
        currency={business.currency}
        onClose={() => setActiveProduct(null)}
        onSubmit={handleAddToCart}
      />

      <CartBar itemCount={cartLineCount(lines)} totalCents={totalCents} currency={business.currency} onOpen={() => setCartOpen(true)} />

      <CartSheet
        open={cartOpen}
        onOpenChange={setCartOpen}
        lines={lines}
        snapshot={snapshot}
        currency={business.currency}
        isOpenNow={isOpenNow}
        onUpdateQuantity={(lineId, quantity) => updateLine(lineId, { quantity })}
        onRemove={removeLine}
        suggestion={
          suggestion
            ? { name: suggestion.name, priceCents: suggestion.base_price_cents, imageUrl: suggestion.image_url }
            : null
        }
        onAddSuggestion={() => {
          if (suggestion) addLine({ productId: suggestion.id, quantity: 1, optionIds: [], notes: "" });
        }}
        onCheckout={() => {
          setCartOpen(false);
          setCheckoutOpen(true);
        }}
      />

      <CheckoutSheet
        open={checkoutOpen}
        onOpenChange={setCheckoutOpen}
        businessSlug={business.slug}
        currency={business.currency}
        settings={{
          deliveryEnabled: settings.delivery_enabled,
          pickupEnabled: settings.pickup_enabled,
          cashEnabled: settings.cash_enabled,
          transferEnabled: settings.transfer_enabled,
          mercadopagoEnabled: settings.mercadopago_enabled,
          transferAlias: settings.transfer_alias,
          transferCbu: settings.transfer_cbu,
          transferHolder: settings.transfer_holder,
        }}
        zones={zones.map((z) => ({ id: z.id, name: z.name, feeCents: z.fee_cents, isActive: z.is_active }))}
        snapshot={snapshot}
        lines={lines}
        fulfillment={fulfillment}
        onFulfillmentChange={setFulfillment}
        deliveryZoneId={deliveryZoneId}
        onDeliveryZoneChange={setDeliveryZoneId}
        table={data.table}
        tableId={tableId}
        onOrderCreated={({ orderId }) => {
          if (!data.table) saveLastOrder(business.slug, lines);
          clearCart();
          setCheckoutOpen(false);
          router.push(`/m/${business.slug}/pedido/${orderId}`);
        }}
      />
    </div>
  );
}

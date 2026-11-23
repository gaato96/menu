import type { DisplayProduct } from "@/lib/menu/types";

/**
 * "Sumale…": one product to suggest in the cart, addable in a single tap.
 *
 * Rules, so it never feels random or pushy:
 *  - only products that can go straight to the cart (no required option
 *    group to pick first) and are available;
 *  - from a category the cart does not have yet (the burger buyer is shown
 *    papas or a drink, not a second burger);
 *  - what the local sells most first, then the cheapest.
 */
export function suggestUpsell(
  categories: { id: string; products: DisplayProduct[] }[],
  cartProductIds: string[],
  topProductIds: string[] = [],
): DisplayProduct | null {
  if (cartProductIds.length === 0) return null;
  const inCart = new Set(cartProductIds);
  const cartCategories = new Set(
    categories.filter((c) => c.products.some((p) => inCart.has(p.id))).map((c) => c.id),
  );

  const candidates = categories
    .filter((c) => !cartCategories.has(c.id))
    .flatMap((c) => c.products)
    .filter((p) => p.is_available && !inCart.has(p.id) && p.groups.every((g) => !g.is_required));

  const rank = (p: DisplayProduct) => {
    const i = topProductIds.indexOf(p.id);
    return i === -1 ? Number.MAX_SAFE_INTEGER : i;
  };
  candidates.sort((a, b) => rank(a) - rank(b) || a.base_price_cents - b.base_price_cents);
  return candidates[0] ?? null;
}

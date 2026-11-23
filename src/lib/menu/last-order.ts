/**
 * "Lo mismo de la otra vez": the last order placed from THIS device, kept in
 * the browser per local. Nothing leaves the phone and nothing is shared; a
 * cleared browser simply does not show the shortcut.
 */
export interface SavedLine {
  productId: string;
  quantity: number;
  optionIds: string[];
  notes: string;
}

export interface SavedOrder {
  placedAt: string;
  lines: SavedLine[];
}

const key = (slug: string) => `vm:ultimo-pedido:${slug}`;

export function saveLastOrder(slug: string, lines: SavedLine[], now: Date = new Date()) {
  if (lines.length === 0) return;
  try {
    const value: SavedOrder = {
      placedAt: now.toISOString(),
      lines: lines.map(({ productId, quantity, optionIds, notes }) => ({ productId, quantity, optionIds, notes })),
    };
    window.localStorage.setItem(key(slug), JSON.stringify(value));
  } catch {
    // Private mode or storage blocked: the shortcut just will not appear.
  }
}

export function loadLastOrder(slug: string): SavedOrder | null {
  try {
    const raw = window.localStorage.getItem(key(slug));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SavedOrder;
    if (!Array.isArray(parsed.lines) || typeof parsed.placedAt !== "string") return null;
    return parsed;
  } catch {
    return null;
  }
}

/**
 * Keeps only the lines that can still be ordered as they were: the product
 * exists and is available, and every option picked then still exists and is
 * available. A changed menu must never put something different in the cart.
 */
export function reorderableLines(
  saved: SavedOrder,
  products: Map<string, { isAvailable: boolean; optionIds: Set<string> }>,
): SavedLine[] {
  return saved.lines.filter((line) => {
    const p = products.get(line.productId);
    return Boolean(p?.isAvailable) && line.optionIds.every((id) => p!.optionIds.has(id));
  });
}

/**
 * Customer segments for the Clientes screen. Pure so they can be tested with
 * fixed dates.
 *
 * "No vuelven": a customer who ordered at least twice (a regular, not a
 * one-off) and whose last order is older than 30 days. That is the list worth
 * a WhatsApp — the first step towards loyalty without building a points
 * system the product does not have.
 */
export type CustomerSegment = "todos" | "frecuentes" | "nuevos" | "no-vuelven";

export const SEGMENT_LABELS: Record<CustomerSegment, string> = {
  todos: "Todos",
  frecuentes: "Frecuentes",
  nuevos: "Nuevos",
  "no-vuelven": "No vuelven hace 30 días",
};

export interface SegmentableCustomer {
  completed_orders: number;
  last_order_at: string | null;
}

const DAY = 86_400_000;

export function daysSince(iso: string | null, now: number): number | null {
  if (!iso) return null;
  return Math.floor((now - Date.parse(iso)) / DAY);
}

export function inSegment(c: SegmentableCustomer, segment: CustomerSegment, now: number): boolean {
  switch (segment) {
    case "todos":
      return true;
    case "frecuentes":
      return c.completed_orders >= 3;
    case "nuevos":
      return c.completed_orders <= 1;
    case "no-vuelven": {
      const days = daysSince(c.last_order_at, now);
      return c.completed_orders >= 2 && days !== null && days >= 30;
    }
  }
}

export function parseSegment(raw: string | undefined): CustomerSegment {
  return raw === "frecuentes" || raw === "nuevos" || raw === "no-vuelven" ? raw : "todos";
}

/** The WhatsApp a local sends to a regular who stopped coming. Plain, short,
 *  and it does not pretend there is a promo. */
export function comebackMessage(customerName: string, businessName: string, menuUrl: string): string {
  const first = customerName.trim().split(/\s+/)[0] ?? "";
  return `Hola ${first}, te escribimos de ${businessName}. Hace rato que no te vemos, ¿todo bien? Cuando quieras pedir, la carta está acá: ${menuUrl}`;
}

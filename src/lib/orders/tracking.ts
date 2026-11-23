import type { FulfillmentType, OrderStatus } from "@/lib/orders/status";

/**
 * The four steps a customer sees on the tracking page, and which one the
 * order is on. Pure so the mapping is tested: the database has seven
 * statuses, the customer only needs four.
 */
export interface TrackStep {
  label: string;
  state: "done" | "current" | "todo";
}

export function trackSteps(status: OrderStatus, fulfillment: FulfillmentType): TrackStep[] {
  const labels =
    fulfillment === "delivery"
      ? ["Recibido", "En cocina", "En camino", "Entregado"]
      : fulfillment === "dine_in"
        ? ["Recibido", "En cocina", "Listo para servir", "Servido"]
        : ["Recibido", "En cocina", "Listo para retirar", "Entregado"];

  const index: Record<OrderStatus, number> = {
    pending_payment: 0,
    confirmed: 0,
    in_kitchen: 1,
    on_the_way: 2,
    ready_for_pickup: 2,
    completed: 3,
    cancelled: -1,
  };
  const current = index[status];
  return labels.map((label, i) => ({
    label,
    state: current === 3 && i === 3 ? "done" : i < current ? "done" : i === current ? "current" : "todo",
  }));
}

export function isTerminal(status: OrderStatus) {
  return status === "completed" || status === "cancelled";
}

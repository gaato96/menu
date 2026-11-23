import { describe, expect, it } from "vitest";

import { quickBills } from "@/components/cash/collect-form";
import {
  amountFor,
  BASE_PRICE_CENTS,
  billingRows,
  billingTotals,
  FOUNDER_PRICE_CENTS,
  periodFromParam,
  reminderMessage,
  shiftPeriod,
} from "@/lib/admin/billing";
import { shiftInfo } from "@/lib/business/hours";
import { comebackMessage, inSegment, parseSegment } from "@/lib/customers/segments";
import { reorderableLines } from "@/lib/menu/last-order";
import { restoreAtFor } from "@/lib/menu/pause";
import { suggestUpsell } from "@/lib/menu/upsell";
import type { DisplayProduct } from "@/lib/menu/types";
import type { BoardOrder } from "@/lib/orders/board-queries";
import { filterOrders, ordersToCsv } from "@/lib/orders/history-queries";
import { formatClock, isLate } from "@/lib/orders/late";
import { trackSteps } from "@/lib/orders/tracking";
import { summarizeWeek, weeklyInsights, type SummaryOrderRow } from "@/lib/orders/weekly-summary";
import { isServiceRoute, parseModePref, resolveTheme } from "@/lib/panel/mode";

const TZ = "America/Argentina/Tucuman";

describe("modo servicio (Plancha y Papel)", () => {
  it("only the service screens follow the mode", () => {
    expect(isServiceRoute("/panel")).toBe(true);
    expect(isServiceRoute("/panel/caja")).toBe(true);
    expect(isServiceRoute("/panel/salon/mesa/abc")).toBe(true);
    expect(isServiceRoute("/panel/caja/reportes")).toBe(false);
    expect(isServiceRoute("/panel/salon/qr")).toBe(false);
    expect(isServiceRoute("/panel/menu")).toBe(false);
    expect(isServiceRoute("/panel/inicio")).toBe(false);
  });

  it("auto is Plancha while open and Papel when closed; an override wins", () => {
    expect(resolveTheme("/panel", "auto", true)).toBe("plancha");
    expect(resolveTheme("/panel", "auto", false)).toBe("papel");
    expect(resolveTheme("/panel", "papel", true)).toBe("papel");
    expect(resolveTheme("/panel", "plancha", false)).toBe("plancha");
    expect(resolveTheme("/panel/config", "plancha", true)).toBe("papel");
  });

  it("parses the cookie defensively", () => {
    expect(parseModePref("plancha")).toBe("plancha");
    expect(parseModePref("dark")).toBe("auto");
    expect(parseModePref(undefined)).toBe("auto");
  });
});

describe("shiftInfo", () => {
  const hours = [
    { day_of_week: 5, opens_at: "20:00:00", closes_at: "01:00:00" },
    { day_of_week: 6, opens_at: "12:00:00", closes_at: "15:00:00" },
    { day_of_week: 6, opens_at: "20:00:00", closes_at: "23:30:00" },
  ];

  it("says when the current shift closes, including past midnight", () => {
    expect(shiftInfo(5, 21 * 60, hours)).toEqual({ inShift: true, closesAt: "01:00", opensAt: null });
    expect(shiftInfo(6, 30, hours)).toEqual({ inShift: true, closesAt: "01:00", opensAt: null });
  });

  it("says when today's next shift opens", () => {
    expect(shiftInfo(6, 16 * 60, hours)).toEqual({ inShift: false, closesAt: null, opensAt: "20:00" });
    expect(shiftInfo(6, 10 * 60, hours).opensAt).toBe("12:00");
    expect(shiftInfo(1, 10 * 60, hours)).toEqual({ inShift: false, closesAt: null, opensAt: null });
  });
});

describe("comanda demorada", () => {
  const created = "2026-11-20T00:00:00.000Z";
  const at = (min: number) => Date.parse(created) + min * 60_000;

  it("is late only past the prep time and only while it is being prepared", () => {
    expect(isLate("confirmed", created, 25, at(24))).toBe(false);
    expect(isLate("in_kitchen", created, 25, at(26))).toBe(true);
    expect(isLate("pending_payment", created, 25, at(30))).toBe(true);
    expect(isLate("on_the_way", created, 25, at(90))).toBe(false);
    expect(isLate("completed", created, 25, at(90))).toBe(false);
  });

  it("never flags with no prep time configured", () => {
    expect(isLate("in_kitchen", created, 0, at(500))).toBe(false);
  });

  it("formats the clock like a ticket timer", () => {
    expect(formatClock(0)).toBe("00:00");
    expect(formatClock(434_000)).toBe("07:14");
    expect(formatClock(3_725_000)).toBe("1:02:05");
    expect(formatClock(-5)).toBe("00:00");
  });
});

describe("agotar: vuelve solo a la mañana", () => {
  it("a pause in the evening comes back tomorrow at 09:00 local", () => {
    // Friday 21:30 in Tucumán = Saturday 00:30 UTC.
    expect(restoreAtFor(new Date("2026-11-21T00:30:00Z"), TZ)).toBe("2026-11-21T12:00:00.000Z");
  });

  it("a pause after midnight belongs to the same shift: back that same morning", () => {
    // Saturday 01:30 local = 04:30 UTC.
    expect(restoreAtFor(new Date("2026-11-21T04:30:00Z"), TZ)).toBe("2026-11-21T12:00:00.000Z");
  });

  it("a pause at lunch comes back the next morning", () => {
    // Saturday 13:00 local = 16:00 UTC.
    expect(restoreAtFor(new Date("2026-11-21T16:00:00Z"), TZ)).toBe("2026-11-22T12:00:00.000Z");
  });
});

describe("resumen: un consejo con reglas fijas", () => {
  function row(id: string, overrides: Partial<SummaryOrderRow> = {}): SummaryOrderRow {
    return {
      id,
      status: "completed",
      fulfillment_type: "delivery",
      total_cents: 1_000_000,
      created_at: "2026-11-14T00:30:00.000Z", // Friday 21:30 local
      customer_phone: `38155500${id.padStart(2, "0")}`,
      whatsapp_opened_at: "2026-11-14T00:31:00.000Z",
      ...overrides,
    };
  }

  it("builds the weekday × hour heatmap", () => {
    const s = summarizeWeek({
      current: [row("1"), row("2")],
      previous: [],
      currentItems: [],
      knownPhones: new Set(),
      timeZone: TZ,
    });
    expect(s.byWeekdayHour[5][21]).toBe(2);
    expect(s.byWeekdayHour.flat().reduce((a, b) => a + b, 0)).toBe(2);
  });

  it("names the busiest hour when it carries a real share of the week", () => {
    const current = [
      ...Array.from({ length: 6 }, (_, i) => row(String(i))),
      ...Array.from({ length: 6 }, (_, i) => row(String(i + 10), { created_at: `2026-11-1${(i % 3) + 0}T18:00:00.000Z` })),
    ];
    const insights = weeklyInsights(
      summarizeWeek({ current, previous: [], currentItems: [], knownPhones: new Set(), timeZone: TZ }),
    );
    expect(insights[0]).toContain("viernes de 21 a 22");
    expect(insights[0]).toContain("50%");
  });

  it("says nothing on a tiny week", () => {
    expect(
      weeklyInsights(
        summarizeWeek({ current: [row("1")], previous: [], currentItems: [], knownPhones: new Set(), timeZone: TZ }),
      ),
    ).toEqual([]);
  });

  it("flags unconfirmed WhatsApp orders", () => {
    const current = Array.from({ length: 8 }, (_, i) =>
      row(String(i), {
        whatsapp_opened_at: i < 4 ? null : "x",
        created_at: `2026-11-1${i % 7}T1${i}:00:00.000Z`,
      }),
    );
    const insights = weeklyInsights(
      summarizeWeek({ current, previous: [], currentItems: [], knownPhones: new Set(), timeZone: TZ }),
    );
    expect(insights.some((t) => t.startsWith("4 de 8 pedidos para llevar no se confirmaron"))).toBe(true);
  });
});

describe("clientes que no vuelven", () => {
  const now = Date.parse("2026-11-23T12:00:00Z");
  const daysAgo = (d: number) => new Date(now - d * 86_400_000).toISOString();

  it("is a regular whose last order is 30+ days old", () => {
    expect(inSegment({ completed_orders: 4, last_order_at: daysAgo(31) }, "no-vuelven", now)).toBe(true);
    expect(inSegment({ completed_orders: 4, last_order_at: daysAgo(10) }, "no-vuelven", now)).toBe(false);
    expect(inSegment({ completed_orders: 1, last_order_at: daysAgo(60) }, "no-vuelven", now)).toBe(false);
    expect(inSegment({ completed_orders: 2, last_order_at: null }, "no-vuelven", now)).toBe(false);
  });

  it("splits frecuentes and nuevos", () => {
    expect(inSegment({ completed_orders: 3, last_order_at: null }, "frecuentes", now)).toBe(true);
    expect(inSegment({ completed_orders: 1, last_order_at: null }, "nuevos", now)).toBe(true);
    expect(parseSegment("cualquiera")).toBe("todos");
  });

  it("writes a short comeback message with the first name", () => {
    const msg = comebackMessage("Martín Juárez", "Burger House", "https://vivomenu.com.ar/m/bh");
    expect(msg.startsWith("Hola Martín, te escribimos de Burger House.")).toBe(true);
    expect(msg).toContain("https://vivomenu.com.ar/m/bh");
  });
});

describe("cobros del mes", () => {
  const subs = [
    { business_id: "a", status: "active" as const, monthly_amount_cents: null, is_founder: false, current_period_end: "2026-11-10" },
    { business_id: "b", status: "past_due" as const, monthly_amount_cents: null, is_founder: true, current_period_end: "2026-11-05" },
    { business_id: "c", status: "trial" as const, monthly_amount_cents: null, is_founder: false, current_period_end: null },
    { business_id: "d", status: "active" as const, monthly_amount_cents: 3_000_000, is_founder: false, current_period_end: null },
  ];

  it("bills active and past-due locales at the plan price, never trials", () => {
    const rows = billingRows(subs, [], "2026-11-01");
    expect(rows.map((r) => r.businessId).sort()).toEqual(["a", "b", "d"]);
    expect(rows.find((r) => r.businessId === "a")?.amountCents).toBe(BASE_PRICE_CENTS);
    expect(rows.find((r) => r.businessId === "b")?.amountCents).toBe(FOUNDER_PRICE_CENTS);
    expect(rows.find((r) => r.businessId === "d")?.amountCents).toBe(3_000_000);
    expect(amountFor({ monthly_amount_cents: 0, is_founder: false })).toBe(BASE_PRICE_CENTS);
  });

  it("marks paid only by a payment of that period, and late only when unpaid", () => {
    const rows = billingRows(
      subs,
      [
        { business_id: "b", period: "2026-11-01", amount_cents: FOUNDER_PRICE_CENTS },
        { business_id: "a", period: "2026-10-01", amount_cents: BASE_PRICE_CENTS },
      ],
      "2026-11-01",
    );
    expect(rows.find((r) => r.businessId === "b")).toMatchObject({ paid: true, late: false });
    expect(rows.find((r) => r.businessId === "a")?.paid).toBe(false);
    expect(rows[rows.length - 1].paid).toBe(true);
    expect(billingTotals(rows)).toEqual({
      dueCents: BASE_PRICE_CENTS + FOUNDER_PRICE_CENTS + 3_000_000,
      collectedCents: FOUNDER_PRICE_CENTS,
      lateCents: 0,
    });
  });

  it("moves between months and rejects bad params", () => {
    expect(shiftPeriod("2026-12-01", 1)).toBe("2027-01-01");
    expect(shiftPeriod("2026-01-01", -1)).toBe("2025-12-01");
    expect(periodFromParam("2026-13", "2026-11-01")).toBe("2026-11-01");
    expect(periodFromParam("2026-02", "x")).toBe("2026-02-01");
    expect(reminderMessage("La Birra", "2026-11-01", 2_490_000)).toContain("noviembre: $24.900");
  });
});

function product(id: string, category: string, price: number, extra: Partial<DisplayProduct> = {}): DisplayProduct {
  return {
    id,
    business_id: "b",
    category_id: category,
    name: id,
    description: null,
    image_url: null,
    video_url: null,
    base_price_cents: price,
    is_available: true,
    sort_order: 0,
    created_at: "",
    updated_at: "",
    stock_quantity: null,
    low_stock_threshold: 0,
    restore_at: null,
    groups: [],
    ...extra,
  };
}

describe("sumale algo (upsell)", () => {
  const categories = [
    { id: "burgers", products: [product("doble", "burgers", 1_200_000), product("simple", "burgers", 900_000)] },
    {
      id: "papas",
      products: [
        product("papas-cheddar", "papas", 740_000),
        product("papas-chicas", "papas", 500_000),
        product("papas-elegir", "papas", 300_000, {
          groups: [{ is_required: true } as DisplayProduct["groups"][number]],
        }),
      ],
    },
    { id: "bebidas", products: [product("coca", "bebidas", 340_000, { is_available: false })] },
  ];

  it("suggests from a category the cart does not have, one tap only", () => {
    const s = suggestUpsell(categories, ["doble"]);
    expect(s?.id).toBe("papas-chicas");
  });

  it("prefers what the local sells most", () => {
    expect(suggestUpsell(categories, ["doble"], ["papas-cheddar"])?.id).toBe("papas-cheddar");
  });

  it("suggests nothing for an empty cart or when nothing fits", () => {
    expect(suggestUpsell(categories, [])).toBeNull();
    expect(suggestUpsell(categories, ["doble", "papas-chicas"])).toBeNull();
  });
});

describe("pedir lo mismo de la otra vez", () => {
  it("keeps only lines that can still be ordered exactly as before", () => {
    const products = new Map([
      ["a", { isAvailable: true, optionIds: new Set(["x"]) }],
      ["b", { isAvailable: false, optionIds: new Set<string>() }],
      ["c", { isAvailable: true, optionIds: new Set<string>() }],
    ]);
    const lines = reorderableLines(
      {
        placedAt: "2026-11-14T00:00:00Z",
        lines: [
          { productId: "a", quantity: 2, optionIds: ["x"], notes: "" },
          { productId: "b", quantity: 1, optionIds: [], notes: "" },
          { productId: "c", quantity: 1, optionIds: ["gone"], notes: "" },
          { productId: "deleted", quantity: 1, optionIds: [], notes: "" },
        ],
      },
      products,
    );
    expect(lines.map((l) => l.productId)).toEqual(["a"]);
  });
});

describe("seguimiento en vivo", () => {
  it("maps seven statuses to four steps per channel", () => {
    expect(trackSteps("confirmed", "delivery").map((s) => s.state)).toEqual(["current", "todo", "todo", "todo"]);
    expect(trackSteps("in_kitchen", "delivery")[1].state).toBe("current");
    const onTheWay = trackSteps("on_the_way", "delivery");
    expect(onTheWay[2]).toEqual({ label: "En camino", state: "current" });
    expect(trackSteps("ready_for_pickup", "pickup")[2].label).toBe("Listo para retirar");
    expect(trackSteps("ready_for_pickup", "dine_in")[3].label).toBe("Servido");
    expect(trackSteps("completed", "delivery").every((s) => s.state === "done")).toBe(true);
  });
});

function boardOrder(code: string, name: string, phone: string | null): BoardOrder {
  return {
    code,
    customer_name: name,
    customer_phone: phone,
    created_at: "2026-11-21T00:30:00.000Z",
    fulfillment_type: "delivery",
    payment_method: "cash",
    status: "completed",
    total_cents: 1_234_500,
    items: [{ id: "i", productName: "Doble cheddar", quantity: 2, itemNotes: null, lineTotalCents: 0, options: [] }],
  } as unknown as BoardOrder;
}

describe("historial: búsqueda y CSV", () => {
  const orders = [
    boardOrder("#0148", "Lucía Paz", "381 555-0101"),
    boardOrder("#0149", "Martín Juárez", null),
    boardOrder("#0150", "=HYPERLINK(1)", "3815550303"),
  ];

  it("finds by code, name or phone digits", () => {
    expect(filterOrders(orders, "#148").map((o) => o.code)).toEqual(["#0148"]);
    expect(filterOrders(orders, "0149").map((o) => o.code)).toEqual(["#0149"]);
    expect(filterOrders(orders, "martín").map((o) => o.code)).toEqual(["#0149"]);
    expect(filterOrders(orders, "555 0303").map((o) => o.code)).toEqual(["#0150"]);
    expect(filterOrders(orders, "")).toHaveLength(3);
  });

  it("exports a semicolon CSV Excel opens, with formulas neutralised", () => {
    const csv = ordersToCsv(orders, TZ, () => "Completado");
    expect(csv.startsWith("﻿Fecha;Hora;Pedido")).toBe(true);
    expect(csv).toContain(";#0148;Lucía Paz;");
    expect(csv).toContain("12345,00");
    expect(csv).toContain("'=HYPERLINK(1)");
    expect(csv).toContain("2x Doble cheddar");
  });
});

describe("caja: billetes rápidos", () => {
  it("offers round amounts above the total", () => {
    expect(quickBills(3_240_000)).toEqual([3_300_000, 3_500_000, 4_000_000]);
    expect(quickBills(1_000_000)).toEqual([1_100_000, 1_500_000, 2_000_000]);
  });
});

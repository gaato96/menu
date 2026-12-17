import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { CalendarioContenido } from "@/app/interno-64a0f7d0/calendario/calendario-contenido";
import { diasCalendario, produce, publica, reels, revivir } from "@/content/internal/calendario-contenido";

const dias = diasCalendario();
const dia = (iso: string) => dias.find((d) => d.iso === iso)!;

describe("calendario de contenido", () => {
  it("covers the six weeks without gaps", () => {
    expect(dias[0].iso).toBe("2026-11-23");
    for (let i = 1; i < dias.length; i++) {
      const prev = new Date(`${dias[i - 1].iso}T12:00:00Z`).getTime();
      const cur = new Date(`${dias[i].iso}T12:00:00Z`).getTime();
      expect(cur - prev).toBe(86_400_000);
    }
  });

  it("records what went out and then keeps Monday, Wednesday and Friday", () => {
    for (const iso of Object.keys(publica)) {
      if (iso === "2026-12-03" || iso === "2026-12-17") continue; // V04 and V14 went out on a Thursday
      expect(["lunes", "miércoles", "viernes"]).toContain(dia(iso).diaSemana);
    }
    expect(dia("2026-11-26").reel).toBeUndefined();
    expect(dia("2026-11-27").reel?.id).toBe("V01");
    expect(dia("2026-11-30").reel?.id).toBe("V02");
    expect(dia("2026-12-03").reel?.id).toBe("V04");
    expect(dia("2026-12-04").reel).toBeUndefined();
    expect(dia("2026-12-07").reel?.id).toBe("V05");
    expect(dia("2026-12-09").reel?.id).toBe("V07");
    expect(dia("2026-12-11").reel).toBeUndefined();
    expect(dia("2026-12-12").reel).toBeUndefined();
    expect(dia("2026-12-14").reel?.id).toBe("V03");
    expect(dia("2026-12-16").reel).toBeUndefined();
    expect(dia("2026-12-17").reel?.id).toBe("V14");
  });

  it("keeps the weekly roles: A on Monday, B on Friday", () => {
    for (const [iso, id] of Object.entries(publica)) {
      if (iso < "2026-12-09" || iso === "2026-12-14" || !["V01", "V02", "V03", "V04", "V05", "V06", "V07", "V08", "V09", "V10", "V11", "V12"].includes(id)) continue;
      if (dia(iso).diaSemana === "lunes") expect(reels[id].formato).toBe("A");
      if (dia(iso).diaSemana === "viernes") expect(reels[id].formato).toBe("B");
    }
    expect(new Set(Object.values(publica)).size).toBe(11);
  });

  it("puts yesterday's story sequence the day after each reel", () => {
    const sabado = dia("2026-11-28");
    const secuencia = sabado.historias.find((h) => h.clase === "secuencia");
    expect(secuencia?.reel?.id).toBe("V01");
    expect(secuencia?.detalle).toContain("Viernes, 21:30");
    expect(dia("2026-12-04").historias.find((h) => h.clase === "secuencia")?.reel?.id).toBe("V04");
    expect(dia("2026-12-08").historias.find((h) => h.clase === "secuencia")?.reel?.id).toBe("V05");
  });

  it("produces each reel from 9/12 the day before (V05 was already edited)", () => {
    expect(dia("2026-12-07").produce?.id).toBe("V05");
    expect(dia("2026-12-08").produce?.id).toBe("V07");
    expect(dia("2026-12-14").produce?.id).toBe("V03");
    for (const [iso, id] of Object.entries(publica)) {
      if (iso <= "2026-12-07" || iso === "2026-12-14") continue; // produced or edited on the day
      // Produced one or two days before (never the same day, never earlier).
      const days = Object.entries(produce)
        .filter(([f, p]) => p === id && f < iso)
        .map(([f]) => (Date.parse(iso) - Date.parse(f)) / 86_400_000);
      expect(days.some((d) => d >= 1 && d <= 2), `${id} on ${iso}`).toBe(true);
    }
  });

  it("rotates the founders sequences A, B, C on Mondays from 30/11, with the WhatsApp statuses", () => {
    expect(dia("2026-11-30").historias.find((h) => h.clase === "fundadores")?.detalle).toContain("Secuencia A");
    expect(dia("2026-12-07").historias.find((h) => h.clase === "fundadores")?.detalle).toContain("Secuencia B");
    expect(dia("2026-12-14").historias.find((h) => h.clase === "fundadores")?.detalle).toContain("Secuencia C");
    expect(dia("2026-11-25").historias.some((h) => h.clase === "estado")).toBe(true);
  });

  it("revives an old reel only on days without a new one, never a placeholder", () => {
    expect(dia("2026-11-27").historias.some((h) => h.clase === "revivir")).toBe(false);
    expect(dia("2026-11-28").historias.some((h) => h.clase === "revivir")).toBe(true);
    for (const d of dias) {
      const r = d.historias.find((h) => h.clase === "revivir")?.reel;
      if (r) expect(["LECTURA", "RESUBIDA"]).not.toContain(r.id);
    }
    // A reel published a week ago can come back; one from yesterday cannot.
    expect(revivir("2026-12-01", ["V05"])).toBeDefined();
    expect(revivir("2026-11-28", [])?.id).toBe(reels.COMISION.id);
  });

  it("renders on the server with today selected", () => {
    const html = renderToString(createElement(CalendarioContenido, { dias, hoy: "2026-12-07" }));
    expect(html).toContain("Calendario de contenido");
    expect(html).toContain("lunes 7 de diciembre");
    expect(html).toContain("Producir hoy (sale hoy a las 16)");
    expect(renderToString(createElement(CalendarioContenido, { dias, hoy: "2026-12-08" }))).toContain("Producir hoy (sale mañana)");
  });
});

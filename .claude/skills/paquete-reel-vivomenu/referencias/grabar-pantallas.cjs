// Graba las pantallas de un reel B (pantalla real) en el local de demostración de VivoMenu.
// Es el del reel 05 (14/12/2026): para otro reel se copia y se cambian los pasos de la grabación.
// Sesión del panel: en /admin → el local de demostración → «Entrar como el local» → «Copiar el link»
// (desde el Edge de Gastón, con Claude in Chrome), y el link se guarda en link.txt al lado del script.
// Es de un solo uso: si el script falla después del login, se genera otro. Nunca se escribe una contraseña.
// Al terminar, borrar link.txt y estado.json (tienen la sesión).
// Videos: webm → mp4 con ffmpeg (libx264, yuv420p, crf 18, 30 fps, sin audio).
const { createRequire } = require("module");
const fs = require("fs");
const path = require("path");
const req = createRequire("D:/Gutmark/Diseño Web/Claude Proyectos/menu-digital/package.json");
const { chromium } = req("@playwright/test");

const BASE = "https://vivomenu.com.ar";
const CARTA = `${BASE}/m/burger-house-tuc`;
const OUT = process.argv[2] || "D:/Gutmark/Diseño Web/Claude Proyectos/menu-digital/marketing/contenido/reels/produccion/reel-05/pantallas";
const TMP = path.join(__dirname, "videos-reel05");
const TEL = "3810000000";
const HERO = "Cliente de prueba";
const log = (...a) => console.log(new Date().toLocaleTimeString("es-AR"), ...a);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const PHONE = { viewport: { width: 393, height: 852 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true,
  userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1" };
const TABLET = { viewport: { width: 768, height: 1024 }, deviceScaleFactor: 2, hasTouch: true };

async function bloquearWhatsApp(ctx) {
  await ctx.route(/wa\.me|api\.whatsapp\.com|web\.whatsapp\.com/, (r) => r.abort());
}

/** Arma y manda un pedido desde la carta. */
async function pedir(page, { producto, opciones = [], nombre, delivery = false, abona = null, lento = false }) {
  const pausa = (ms) => sleep(lento ? ms : Math.min(ms, 400));
  await page.getByText(producto, { exact: true }).first().scrollIntoViewIfNeeded();
  await pausa(700);
  await page.getByText(producto, { exact: true }).first().click();
  const hoja = page.getByRole("dialog").last();
  await hoja.waitFor();
  await pausa(1300);
  for (const o of opciones) {
    await hoja.getByText(o, { exact: true }).first().click();
    await pausa(900);
  }
  await hoja.getByRole("button", { name: /^Agregar —/ }).click();
  await pausa(1000);
  await page.getByText("Ver pedido", { exact: true }).click();
  await pausa(1500);
  await page.getByRole("dialog").last().getByRole("button", { name: "Continuar" }).click();
  await pausa(1000);
  let d = page.getByRole("dialog").last();
  if (delivery) {
    await d.getByText("Delivery", { exact: true }).click();
    await pausa(800);
    await d.getByText("Yerba Buena", { exact: true }).click();
    await pausa(1200);
  } else {
    await d.getByText("Retiro en el local", { exact: true }).click();
    await pausa(500);
  }
  await d.getByRole("button", { name: "Continuar" }).click();
  await pausa(900);
  d = page.getByRole("dialog").last();
  await d.getByLabel(/Nombre/).pressSequentially(nombre, { delay: lento ? 60 : 0 });
  await d.getByLabel(/Teléfono/).pressSequentially(TEL, { delay: lento ? 50 : 0 });
  if (delivery) await d.getByLabel(/Dirección/).pressSequentially("Calle Prueba 123", { delay: lento ? 50 : 0 });
  await pausa(900);
  await d.getByRole("button", { name: "Continuar" }).click();
  await pausa(900);
  d = page.getByRole("dialog").last();
  await d.getByText("Efectivo", { exact: true }).click();
  await pausa(700);
  if (abona) {
    await d.getByLabel(/¿Con cuánto abonás\?/).pressSequentially(abona, { delay: lento ? 80 : 0 });
    await pausa(1000);
  }
  await d.getByRole("button", { name: "Continuar" }).click();
  await pausa(2200); // el resumen con el total
  const marca = Date.now();
  await page.getByRole("dialog").last().getByRole("button", { name: /^Confirmar pedido/ }).click();
  await sleep(1500);
  return marca;
}

const comanda = (page, nombre) => page.locator(`[aria-label$=" de ${nombre}"]`).first();

async function avanzar(page, nombre, botones, pausa = 1300) {
  const c = comanda(page, nombre);
  for (const b of botones) {
    await c.scrollIntoViewIfNeeded();
    await c.getByRole("button", { name: b, exact: true }).click();
    await sleep(pausa);
  }
}

async function cerrarAvisos(page, mostrar = 0) {
  const btn = page.getByRole("button", { name: "Ver y aceptar" });
  for (let i = 0; i < 6; i++) {
    if (!(await btn.count())) break;
    if (mostrar) await sleep(mostrar);
    await btn.first().click();
    await sleep(900);
  }
}

async function cancelar(page, nombre) {
  const c = comanda(page, nombre);
  if (!(await c.count())) { log("No hay comanda de", nombre); return; }
  await c.scrollIntoViewIfNeeded();
  await c.getByRole("button", { name: "Más opciones" }).click();
  await page.getByRole("button", { name: "Cancelar pedido" }).first().click();
  const d = page.getByRole("dialog").last();
  await d.getByText("Error al cargar el pedido", { exact: true }).click();
  await d.getByRole("button", { name: "Cancelar pedido" }).click();
  await sleep(1800);
  log("Cancelado:", nombre);
}

(async () => {
  fs.mkdirSync(TMP, { recursive: true });
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();

  // 1. Inicio de sesión (sin grabar).
  const login = await browser.newContext({ viewport: { width: 800, height: 1000 } });
  const lp = await login.newPage();
  await lp.goto(fs.readFileSync(path.join(__dirname, "link.txt"), "utf8").trim());
  log("Link abierto");
  await lp.waitForURL(/\/panel(\/|$|\?)/, { timeout: 60_000 });
  await lp.waitForLoadState("networkidle");
  log("Sesión lista en", lp.url());
  const estado = await login.storageState({ path: path.join(__dirname, "estado.json") });

  // 2. Abrir la carta un rato: horario de hoy 00:01–23:58 y el switch prendido.
  const cfg = lp;
  await cfg.goto(`${BASE}/panel/config`);
  await cfg.waitForLoadState("networkidle");
  const sw = cfg.locator("#abierto").getByRole("switch");
  const estabaApagado = (await sw.getAttribute("aria-checked")) !== "true";
  if (estabaApagado) { await sw.click(); await sleep(1500); log("Prendí «Local abierto ahora»"); }
  const hoy = new Date().toLocaleDateString("en-US", { timeZone: "America/Argentina/Tucuman", weekday: "long" });
  const dia = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"].indexOf(hoy);
  const form = cfg.locator("#horarios form").last();
  await form.locator('select[name="dayOfWeek"]').selectOption(String(dia));
  await form.locator('input[name="opensAt"]').fill("00:01");
  await form.locator('input[name="closesAt"]').fill("23:58");
  await form.getByRole("button", { name: "Agregar" }).click();
  await sleep(2500);
  log("Agregué el horario temporal 00:01–23:58 de hoy");

  const fondo = await browser.newContext({ ...PHONE });
  await bloquearWhatsApp(fondo);
  const fp = await fondo.newPage();
  await fp.goto(CARTA, { waitUntil: "networkidle" });
  if (await fp.getByText("Cerrado ahora").count()) throw new Error("La carta sigue cerrada: revisar el horario");

  // 3. Tres pedidos de fondo, sin grabar.
  const fondoPedidos = [["Clásica", "Prueba 1", ["A punto"]], ["Bacon BBQ", "Prueba 2", ["Bien cocida"]], ["Chicken Crispy", "Prueba 3", []]];
  for (const [producto, nombre, opciones] of fondoPedidos) {
    await fp.goto(CARTA, { waitUntil: "networkidle" });
    await pedir(fp, { producto, nombre, opciones });
    log("Pedido de fondo:", nombre);
  }
  await fondo.close();
  const tab0 = await browser.newContext({ ...TABLET, storageState: estado });
  const t0 = await tab0.newPage();
  await t0.goto(`${BASE}/panel`, { waitUntil: "networkidle" });
  await sleep(2000);
  await cerrarAvisos(t0);
  await avanzar(t0, "Prueba 2", ["Confirmar", "Pasar a cocina"], 900);
  await avanzar(t0, "Prueba 3", ["Confirmar", "Pasar a cocina", "Listo para retirar"], 900);
  await tab0.close();
  log("Tablero de fondo armado");

  // 4. La grabación: tablet y celular a la vez.
  const tablet = await browser.newContext({ ...TABLET, storageState: estado, recordVideo: { dir: TMP, size: { width: 1080, height: 1440 } } });
  const tp = await tablet.newPage();
  const tInicio = Date.now();
  await tp.goto(`${BASE}/panel`, { waitUntil: "networkidle" });
  await sleep(2500);

  const cel = await browser.newContext({ ...PHONE, recordVideo: { dir: TMP, size: { width: 1080, height: 2340 } } });
  await bloquearWhatsApp(cel);
  const cp = await cel.newPage();
  const cInicio = Date.now();
  await cp.goto(CARTA, { waitUntil: "networkidle" });
  await sleep(1800);
  for (let i = 0; i < 6; i++) { await cp.mouse.wheel(0, 140); await sleep(220); }
  await sleep(600);
  const mandado = await pedir(cp, { producto: "Doble Cheddar", opciones: ["A punto", "Panceta", "Sin tomate"], nombre: HERO, delivery: true, abona: "20000", lento: true });
  await cp.close();
  await cel.close();
  log("Pedido del reel mandado");

  const aviso = tp.getByRole("button", { name: "Ver y aceptar" });
  await aviso.first().waitFor({ timeout: 60_000 });
  const entra = Date.now();
  await sleep(3200); // el aviso grande de "Pedido nuevo"
  await cerrarAvisos(tp);
  const hero = comanda(tp, HERO);
  await hero.scrollIntoViewIfNeeded();
  await sleep(2500);
  await hero.click({ position: { x: 40, y: 60 } });
  await sleep(3800);
  await tp.keyboard.press("Escape");
  await sleep(1200);
  await avanzar(tp, HERO, ["Confirmar", "Pasar a cocina", "Salió"], 1400);
  await hero.scrollIntoViewIfNeeded();
  const avisar = Date.now();
  await sleep(3800);
  await tp.close();
  await tablet.close();
  log("Tablero grabado");

  // 5. Limpieza: cancelar los cuatro pedidos, sacar el horario temporal y el switch como estaba.
  const limpiar = await browser.newContext({ ...TABLET, storageState: estado });
  const lp2 = await limpiar.newPage();
  await lp2.goto(`${BASE}/panel`, { waitUntil: "networkidle" });
  await cerrarAvisos(lp2);
  for (const nombre of ["Prueba 1", "Prueba 2", "Prueba 3", HERO]) await cancelar(lp2, nombre);
  await lp2.goto(`${BASE}/panel/config`, { waitUntil: "networkidle" });
  lp2.on("dialog", (dlg) => dlg.accept());
  const fila = lp2.locator("#horarios li").filter({ hasText: "00:01–23:58" });
  while (await fila.count()) {
    await fila.first().getByRole("button", { name: "Eliminar horario" }).click();
    await sleep(2000);
  }
  log("Saqué el horario temporal");
  if (estabaApagado) { await lp2.locator("#abierto").getByRole("switch").click(); await sleep(1500); log("Volví a apagar «Local abierto ahora»"); }
  await limpiar.close();
  await login.close();
  await browser.close();

  // 6. Los videos, a mp4 con su nombre, y los tiempos reales.
  const webms = fs.readdirSync(TMP).filter((f) => f.endsWith(".webm")).map((f) => path.join(TMP, f))
    .sort((a, b) => fs.statSync(a).mtimeMs - fs.statSync(b).mtimeMs);
  fs.writeFileSync(path.join(OUT, "tiempos-grabacion.json"), JSON.stringify({
    nota: "Segundos dentro de cada video. El contador del reel va de pedido_mandado (p1) a avisar_que_salio (p2), con el tiempo real.",
    p1_pedido_mandado: (mandado - cInicio) / 1000,
    p2_pedido_mandado: (mandado - tInicio) / 1000,
    p2_entra_al_tablero: (entra - tInicio) / 1000,
    p2_avisar_que_salio: (avisar - tInicio) / 1000,
    tiempo_real_segundos: (avisar - mandado) / 1000,
  }, null, 2));
  console.log("WEBMS", JSON.stringify(webms));
})().catch((e) => { console.error("ERROR", e); process.exit(1); });

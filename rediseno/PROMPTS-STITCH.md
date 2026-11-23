# Rediseño de VivoMenu en Google Stitch

**Escrito:** 2026-11-23. Cubre todas las pantallas que hay hoy en `src/app/` (salvo el panel interno
de marketing), agrupadas en 32 prompts. Cuatro de esos prompts están marcados como **[PROPUESTA]**:
son pantallas para funciones que todavía no existen.

Los prompts están en inglés porque Stitch responde mejor así. Los textos de la interfaz que van entre
comillas están en español rioplatense, tal cual tienen que salir en pantalla.

---

## 0. Cómo usar este documento en Stitch

1. **Un proyecto de Stitch por grupo:** Superadmin, Panel del local, Cocina, Comensal. Así Stitch
   mantiene el estilo dentro de cada proyecto.
2. **Lo primero de cada proyecto es la pantalla 0, la "hoja de estilo":** se pega el bloque
   `DESIGN SYSTEM` (§2) entero. Stitch arma una pantalla con los colores, las tipografías y los
   componentes. Si sale bien, es la referencia de todo lo demás.
3. **Después, una pantalla por prompt:** copiás el bloque entero y lo pegás. Cada uno ya trae
   el estilo adentro, así Stitch no se olvida de la dirección a la tercera pantalla.
4. **El dispositivo:** cada prompt dice si es *Web* (escritorio o tablet apaisada) o *Mobile*. Hay
   que elegir lo mismo en el selector de Stitch antes de generar.
5. **Para corregir, se edita la pantalla generada en vez de regenerarla.** Una instrucción por vez,
   por ejemplo: *"Make the order cards denser, 4 per column visible"*. Si se le piden cinco cambios
   juntos, Stitch rehace todo.
6. **Si una pantalla sale genérica**, se le pega el bloque `ANTI-SLOP` (§2.1) como edición.
7. **Para pasarlo a código:** cuando estén aprobadas, se exporta el HTML de Stitch. Desde ahí lo paso
   yo a los componentes reales (Next + Tailwind), sin tocar la lógica, la RLS ni los precios.

---

## 1. La idea: "La plancha y el papel"

Hoy la plataforma es un panel crema con tarjetas y pestañas. Es correcto, pero no tiene ningún
momento que se recuerde. La propuesta parte de cómo se vive un local de comida:

- **Durante el servicio**, que es de noche, con apuro y con las manos ocupadas, se usa la pantalla
  **"Plancha"**. Fondo noche (`#100E0C`), las comandas como tickets de papel crema iluminados,
  números grandes en mono y el naranja brasa solo para lo que pide atención ya. Es como una cocina
  vista desde el pase. Va en el tablero de comandas, la cocina, la caja abierta y el salón en vivo.
- **Fuera del servicio**, a la tarde y con calma, se usa la pantalla **"Papel"**. Fondo crema
  (`#F1EBDD`), mucho aire, una tipografía condensada que se ve como un cartel de mostrador y datos en
  forma de recibo. Va en el menú, la configuración, el resumen semanal, los clientes y el
  superadmin.
- **El hilo que une las dos es la comanda:** el borde dentado, el número de pedido en mono y la línea
  punteada de ticket. Aparecen solo donde algo es de verdad un ticket, como dice el manual de marca
  §4.1.
- **Lo que no tiene ningún competidor:** el panel cambia solo a "Plancha" cuando el local abre y
  vuelve a "Papel" cuando cierra. El dueño no elige un modo oscuro. El sistema sabe que empezó el
  servicio.

Las perillas de diseño (de las skills de taste):

| | Papel (gestión) | Plancha (servicio) | Comensal |
|---|---|---|---|
| Densidad | 5, un panel diario y equilibrado | 8, una cabina | 4, aireado |
| Variación del layout | 6, asimétrico controlado | 3, predecible (la mano tiene que saber dónde tocar) | 7, editorial |
| Movimiento | 5, fluido | 6, micro-loops vivos (el timer late, la columna nueva respira) | 7, coreografiado |

---

## 2. DESIGN SYSTEM (se pega entero como pantalla 0)

```
DESIGN SYSTEM — "VivoMenu: Plancha & Papel"

PRODUCT: VivoMenu, a restaurant operations platform for small food businesses in Tucumán,
Argentina (burger joints, pizzerias, delivery kitchens). Diners order from a public menu; the
order arrives formatted to the business WhatsApp and to a live Kanban board. All UI copy is in
Rioplatense Spanish (vos, not tú). Currency is Argentine pesos formatted "$12.400" (dot as
thousands separator, no decimals).

CONCEPT: Built from one real object — the paper kitchen ticket (comanda) a counter tears off and
hands to the kitchen. Two surfaces:
- PAPEL (back office, daytime): warm cream paper, generous air, condensed poster-like headlines,
  data laid out like receipts.
- PLANCHA (live service, night): near-black warm surface, order tickets glow as cream paper cards,
  huge monospaced numbers, ember orange only for "needs attention now". Feels like looking at a
  kitchen pass under heat lamps. Never a cold blue SaaS dashboard.

COLORS (one palette, warm neutrals only, never cool gray, never pure black):
- Papel Cream #F1EBDD — light canvas
- Papel Card #FAF6EE — raised surfaces on light
- Ink #241B14 — primary text on light (never #000)
- Ink Muted #6B5D4F — secondary text, metadata
- Ink Line #DED2BD — 1px dividers and borders on light
- Plancha Night #100E0C — dark canvas
- Plancha Surface #1C1712 — panels on dark
- Plancha Raised #2A221B — hover / raised on dark
- Plancha Line rgba(241,235,221,0.10) — 1px dividers on dark
- Bottle Green #1F4A38 — brand color, primary buttons on light, success, "en camino"
- Ember #F0A04B — THE single attention accent. Only on dark surfaces (fails contrast on cream).
  Used for: new order pulse, late timer, primary action on dark, live indicators.
- Ember Ink #8A3D0C — the ember equivalent for text/icons on light surfaces
- Order status (functional, small chips and column headers only):
  Nuevo #93650A · Confirmado #2A5C8A · En cocina #B33607 · Listo/En camino #1F4A38 ·
  Entregado #6B5D4F · Cancelado #8C2F3C

TYPOGRAPHY:
- Display: "Big Shoulders Display" (fallback Anton), weight 800-900, uppercase allowed, tight
  tracking (-0.01em). One headline per section, never for paragraphs. Feels like a hand-painted
  counter sign.
- Body / UI: "Schibsted Grotesk" (fallback "Geist"), 15-16px, line-height 1.5, max 65ch.
- Mono: "IBM Plex Mono" weight 500-600 — ONLY for ticket data: prices, order numbers (#0148),
  quantities (2×), times (21:34), timers (07:12). All numbers in dense tables are mono and
  tabular.
- Banned: Inter, Roboto, any serif.

SIGNATURE MOTIFS (use sparingly, they must mean something):
- Ticket edge: a zig-zag torn-paper bottom edge, ONLY on things that are literally tickets
  (order cards, order confirmation, printed receipt previews).
- Perforation line: a dotted horizontal rule with two half-circle notches at the sides, separating
  a ticket's header from its items.
- Film grain: very subtle noise (opacity ~0.2) only on Plancha night backgrounds.
- Ember glow: one soft radial warm light behind the single most important live element on a
  Plancha screen (e.g., the "Nuevo" column). Never neon, never on buttons.
- Dot grid: faint dot pattern fading to the edges, behind empty states on Papel.

SHAPE & DEPTH:
- Radius: 14px for cards and sheets, 10px for inputs and buttons, 999px only for status chips.
- Shadows: warm, tinted, diffuse (e.g., 0 12px 32px -12px rgba(36,27,20,0.18)). On Plancha,
  elevation comes from lighter surface tone, not shadow.
- Borders: 1px Ink Line / Plancha Line. Prefer dividers and whitespace over boxing everything.

COMPONENTS:
- Primary button: Bottle Green fill on Papel, Ember fill with Ink text on Plancha. 44px min height,
  presses down 1px on active. No glow, no gradient.
- Secondary button: transparent with 1px border. Destructive: Cancelado red text, confirm dialog.
- Inputs: label above, helper or error below, 44px height, green focus ring on Papel, ember focus
  ring on Plancha. No floating labels.
- Status chip: small pill, 12px semibold, tinted background at 14% of the status color, text in
  the full status color.
- Toggle switches for on/off things (local abierto, producto publicado, módulo activo).
- Loading: skeletons that match the final layout. Never a spinner.
- Empty states: a small composed illustration-like arrangement (a blank ticket with a dotted
  outline, a faded dot grid) plus one sentence saying what to do and one button.
- Icons: Phosphor Icons, "regular" weight on Papel, "bold" on Plancha. Never emojis.

LAYOUT:
- Papel desktop: left sidebar 248px (collapsible to 72px icons), content max-width 1280px,
  asymmetric grids (e.g., 8/4 split, a wide main column + a narrow receipt-style side column).
  Never three equal cards in a row.
- Plancha: full-bleed, no max-width, designed for a 10-11" tablet in landscape (1280×800) and a
  24" kitchen monitor. Nav is a thin top rail so the board gets all the height.
- Mobile: single column, bottom tab bar with 4-5 items, sheets slide up from the bottom, every
  tap target 44px+, primary action pinned at the bottom within thumb reach.

MOTION: spring physics (stiffness 100, damping 20). New items cascade in with stagger. Live
elements have a calm perpetual loop (the "Nuevo" dot breathes, a late timer pulses ember once per
second). Animate only transform and opacity.

DATA IN MOCKUPS: use the demo business "Burger House" in San Miguel de Tucumán. Realistic
local items: "Doble cheddar", "Smash bacon", "Papas con cheddar", "Pizza muzza grande",
"Lomito completo", "Coca 1,5 L". Realistic prices $4.900 to $18.900. Realistic Argentine names
(Lucía Paz, Martín Juárez, Sofía Medina). Barrios: Barrio Norte, Yerba Buena, Barrio Sur,
Villa Luján. Order numbers like #0148.

BANNED: emojis, Inter, pure black, purple or blue neon, gradient text, glowing buttons, glassmorphism
everywhere, three equal feature cards, generic placeholder names (John Doe, Acme), round fake
stats (99.9%), copy clichés ("potenciá", "revolucioná", "llevá tu negocio al siguiente nivel"),
stock photos of people smiling at laptops, centered hero layouts on management screens.
```

### 2.1 ANTI-SLOP (como edición, si una pantalla sale genérica)

```
This looks like a generic SaaS template. Fix it: remove any equal 3-card rows, use an asymmetric
layout; make the headline Big Shoulders Display, condensed and confident; put every number in IBM
Plex Mono; replace boxed cards with dividers where density allows; keep a single accent; add the
one signature moment this screen deserves (ticket edge, perforation line, or ember glow) and
nothing more. No emojis, no gradients, no stock photos.
```

---

## 3. Superadmin (Gastón) — proyecto "VivoMenu · Superadmin"

Hoy está en `/admin`, `/admin/negocios/nuevo`, `/admin/negocios/[id]` y `/admin/negocios/[id]/importar`.

### S1 · Tablero de negocios (`/admin`) — Web

```
STYLE: Same "VivoMenu: Plancha & Papel" system as screen 0. Papel = cream #F1EBDD, ink
#241B14, bottle green #1F4A38 actions. Plancha = night #100E0C, cream ticket cards, ember #F0A04B
only for urgent. Big Shoulders Display headlines, Schibsted Grotesk UI, IBM Plex Mono for all
numbers. Ticket-edge motif only on real tickets. Phosphor icons, no emojis. Copy in Rioplatense
Spanish.

Design the superadmin home for the founder who runs every business on the platform. Surface:
PAPEL. Desktop 1440px. Left sidebar: VivoMenu wordmark (Big Shoulders), items "Negocios",
"Seguimiento", "Cobros", "Importaciones", "Ajustes", and at the bottom the founder avatar "Gastón".

Top: headline "NEGOCIOS" left-aligned, and on the right one primary button "Nuevo negocio".

Row 1, asymmetric (8/4): a wide strip of four key numbers laid out like a receipt total line, not
cards: "Locales activos 7", "En prueba 3", "Ingreso mensual $164.300", "Pedidos hoy 212" — each
number huge in IBM Plex Mono, label small above, a tiny 14-day sparkline under each. Right
column: a receipt-styled card "PARA HACER SEGUIMIENTO" with a perforation line under the title,
listing 4 follow-ups: "Pizzería Don Pepe · la prueba vence en 2 días", "Sushi Kai · sin uso hace
5 días", "Lomitería El Tano · cobro atrasado 3 días", "La Birra · terminó la carga de la carta",
each with a small WhatsApp icon button.

Row 2: the businesses table, dense: logo thumbnail + name + slug in mono, plan chip ("Base",
"Base + Salón"), subscription status chip ("Activo" green, "En prueba" amber, "Atrasado" ember
ink, "Suspendido" red), modules as tiny icon dots (salón, cocina, stock, clientes, caja, Mercado
Pago, impresión), "Último uso hace 2 h", "Pedidos 7 días 148" with mini bar, monthly amount in
mono. Filters above as segmented control: "Todos · En prueba · Activos · Atrasados ·
Suspendidos" and a search field "Buscar local".

Empty state if no businesses: blank ticket outline on a faded dot grid, "Todavía no hay locales.
Creá el primero y cargale la carta con una foto." + button.
```

### S2 · Ficha del negocio (`/admin/negocios/[id]`) — Web

```
STYLE: Same "VivoMenu: Plancha & Papel" system as screen 0. Papel = cream #F1EBDD, ink
#241B14, bottle green #1F4A38 actions. Plancha = night #100E0C, cream ticket cards, ember #F0A04B
only for urgent. Big Shoulders Display headlines, Schibsted Grotesk UI, IBM Plex Mono for all
numbers. Ticket-edge motif only on real tickets. Phosphor icons, no emojis. Copy in Rioplatense
Spanish.

Superadmin detail page for one business, "Burger House". Surface: PAPEL. Header: business logo,
name in Big Shoulders, slug "burger-house-tuc" in mono, a status chip "En prueba · quedan 9 días",
and actions on the right: "Ver carta" (opens public menu), "Entrar como el local" (secondary),
"Importar carta".

Layout 8/4. Main column, sections separated by dividers (not boxed cards):
1) "Datos del negocio": name, WhatsApp, address, brand color picker showing a live preview chip of
   the local's color applied to a mini menu header.
2) "Suscripción": plan select, status select (Activo, En prueba, Atrasado, Suspendido), trial end
   date, next due date, monthly amount "$24.900" in mono, notes textarea. A subtle note under
   status: "Atrasado sigue mostrando la carta. Solo Suspendido la apaga."
3) "Módulos": a grid of toggle rows (not cards), each with icon, name and one-line description:
   Salón y mesas, Pantalla de cocina, Stock, Clientes, Caja, Mercado Pago, Impresión de comandas.
   Show which ones are included in the plan vs. "adicional $9.900/mes".
4) "Usuarios": list with role chips (Dueño, Encargado, Cajero, Mozo) and "Invitar".
5) "Zona de riesgo": muted red bordered section, "Suspender local", "Borrar local" with
   typed-confirmation.

Side column: a receipt-style "ACTIVIDAD" card with a perforation line: last 7 days orders as a
small bar chart, "Último uso: hoy 21:12", "Fotos con IA usadas 12/30", "Importaciones de carta
1", and a timeline of events ("Se activó Salón", "Se cargaron 38 productos").
```

### S3 · Nuevo negocio (`/admin/negocios/nuevo`) — Web

```
STYLE: Same "VivoMenu: Plancha & Papel" system as screen 0. Papel = cream #F1EBDD, ink
#241B14, bottle green #1F4A38 actions. Plancha = night #100E0C, cream ticket cards, ember #F0A04B
only for urgent. Big Shoulders Display headlines, Schibsted Grotesk UI, IBM Plex Mono for all
numbers. Ticket-edge motif only on real tickets. Phosphor icons, no emojis. Copy in Rioplatense
Spanish.

A focused creation flow on PAPEL, no sidebar distraction (sidebar collapsed to icons). Two
columns 7/5. Left: a 3-step form with a vertical step indicator ("1 Datos", "2 Plan", "3 Dueño"):
business name (auto-generates slug shown in mono with an edit pencil), WhatsApp, address, city,
brand color; plan and modules; owner email to invite. Primary button "Crear local".
Right: a live phone preview of the public menu header updating with the name and brand color as
you type, inside a simple phone outline. Under it: "Después de crearlo podés importar la carta
desde una foto."
```

### S4 · Importar carta (`/admin/negocios/[id]/importar` y `/panel/menu/importar`) — Web

```
STYLE: Same "VivoMenu: Plancha & Papel" system as screen 0. Papel = cream #F1EBDD, ink
#241B14, bottle green #1F4A38 actions. Plancha = night #100E0C, cream ticket cards, ember #F0A04B
only for urgent. Big Shoulders Display headlines, Schibsted Grotesk UI, IBM Plex Mono for all
numbers. Ticket-edge motif only on real tickets. Phosphor icons, no emojis. Copy in Rioplatense
Spanish.

AI menu import, the most magical moment of onboarding. Surface: PAPEL. Three states shown as
three frames side by side:
State 1 "Subí la carta": big drop zone with dot-grid background, "Arrastrá fotos o un PDF de tu
carta", accepted formats in small mono text, examples of a photographed paper menu as thumbnails.
State 2 "Leyendo la carta": the uploaded photo on the left with a warm scanning line moving down
it, and on the right categories and products appearing one by one as skeleton rows turning into
real rows ("Hamburguesas · 9 productos", "Pizzas · 7").
State 3 "Revisá antes de cargar": an editable review table grouped by category: product name,
description, sizes/variants, add-ons, price in mono. Rows the AI is unsure about are highlighted
with an ember-ink left border and a note "Revisá este precio". Sticky bottom bar: "38 productos ·
6 categorías" and primary "Cargar a la carta".
```

### S5 · [PROPUESTA] Cobros del mes — Web

```
STYLE: Same "VivoMenu: Plancha & Papel" system as screen 0. Papel = cream #F1EBDD, ink
#241B14, bottle green #1F4A38 actions. Plancha = night #100E0C, cream ticket cards, ember #F0A04B
only for urgent. Big Shoulders Display headlines, Schibsted Grotesk UI, IBM Plex Mono for all
numbers. Ticket-edge motif only on real tickets. Phosphor icons, no emojis. Copy in Rioplatense
Spanish.

New superadmin screen "COBROS". Surface: PAPEL. Top: month selector "Noviembre 2026", and a
receipt-style total: "A cobrar $189.200 · Cobrado $124.500 · Atrasado $24.900", mono numbers.
Main: a list grouped by due date like a ledger: business, plan, amount, due date, method chip
("Transferencia", "Efectivo"), status, and two actions per row: "Marcar cobrado" and a WhatsApp
icon "Mandar recordatorio" (prefilled friendly message). Side column: "Fundadores 3 de 5" with
five ticket stubs, three filled with business names and price "$19.900 congelado hasta 11/2027".
```

---

## 4. Panel del local — proyecto "VivoMenu · Panel del local"

Hoy son las rutas de `/panel/*`. La navegación cambia según el rol (dueño, encargado, cajero, mozo)
y los módulos que tenga prendidos.

### P0 · El marco: navegación en Papel y en Plancha — Web y Mobile

```
STYLE: Same "VivoMenu: Plancha & Papel" system as screen 0. Papel = cream #F1EBDD, ink
#241B14, bottle green #1F4A38 actions. Plancha = night #100E0C, cream ticket cards, ember #F0A04B
only for urgent. Big Shoulders Display headlines, Schibsted Grotesk UI, IBM Plex Mono for all
numbers. Ticket-edge motif only on real tickets. Phosphor icons, no emojis. Copy in Rioplatense
Spanish.

Design the app shell of the business panel in two frames.
Frame A (PAPEL, desktop): left sidebar with the local's logo and name "Burger House" at top, a
big toggle "Local abierto" (green when open) with "Cierra 00:30" in mono under it. Nav groups:
"SERVICIO": Comandas, Caja, Salón · "NEGOCIO": Resumen, Pedidos, Menú, Stock, Clientes ·
"AJUSTES": Configuración, Usuarios, Guía. Live badges in mono ("Comandas 3").
Frame B (PLANCHA, tablet landscape): the same shell collapsed to a thin top rail 56px: logo,
"Comandas · Caja · Salón" as large tabs, a live clock in mono "21:34", sound on/off icon, push
status dot, and a small "Abierto" chip. A note in the corner: when the local opens, the panel
switches to Plancha automatically; when it closes, back to Papel.
Frame C (mobile): bottom tab bar "Comandas, Salón, Caja, Menú, Más", with a badge on Comandas.
```

### P1 · Comandas: el tablero en vivo (`/panel`) — Web (tablet apaisada 1280×800)

```
STYLE: Same "VivoMenu: Plancha & Papel" system as screen 0. Papel = cream #F1EBDD, ink
#241B14, bottle green #1F4A38 actions. Plancha = night #100E0C, cream ticket cards, ember #F0A04B
only for urgent. Big Shoulders Display headlines, Schibsted Grotesk UI, IBM Plex Mono for all
numbers. Ticket-edge motif only on real tickets. Phosphor icons, no emojis. Copy in Rioplatense
Spanish.

The hero screen of the product: the live order board during Friday night service. Surface:
PLANCHA, subtle film grain. Thin top rail (from P0). Four columns filling the screen: "NUEVOS 3",
"EN COCINA 4", "LISTOS 2", "ENTREGADOS" (collapsed, just a count and a chevron). Column headers in
Big Shoulders with the status color as a short underline. A soft ember glow sits behind the
"Nuevos" column only.

Order cards are cream paper tickets (#FAF6EE) with a zig-zag torn bottom edge: top row order
number "#0148" big in mono + fulfillment icon and label ("Delivery · Barrio Norte" or "Retiro" or
"Mesa 4") + an elapsed timer in mono "07:12" in the top right. Perforation line. Items in mono
quantity + name: "2× Doble cheddar — sin pepino", "1× Papas con cheddar", "1× Coca 1,5 L". Footer:
customer "Lucía Paz", total "$27.600" mono, payment chip ("Efectivo · paga con $30.000" or
"Transferencia" or "Mercado Pago · pagado"). A large full-width action at the bottom of each card:
"Pasar a cocina" / "Listo" / "Avisar que salió" (WhatsApp icon).

States to show: one new card freshly arrived with a breathing ember dot and slightly lifted; one
card whose timer passed the prep time, timer turned ember and pulsing, with a tag "Demorado";
one card with a badge "Sin confirmar por WhatsApp" and a small "Pedir confirmación" link.
Bottom-left floating mini bar: "Hoy 34 pedidos · $612.400 · ticket promedio $18.000" in mono.
```

### P2 · Detalle de la comanda (hoja lateral) — Web

```
STYLE: Same "VivoMenu: Plancha & Papel" system as screen 0. Papel = cream #F1EBDD, ink
#241B14, bottle green #1F4A38 actions. Plancha = night #100E0C, cream ticket cards, ember #F0A04B
only for urgent. Big Shoulders Display headlines, Schibsted Grotesk UI, IBM Plex Mono for all
numbers. Ticket-edge motif only on real tickets. Phosphor icons, no emojis. Copy in Rioplatense
Spanish.

Right-side sheet 440px over the PLANCHA board (board dimmed behind). The sheet is a full cream
ticket with torn top and bottom edges, like a real printed comanda: header "#0148" big mono, time
"21:26", channel chip "Delivery". Perforation. Customer block: name, phone as tap-to-call, address
"Av. Mate de Luna 2140, timbre 3", reference "portón verde", barrio and shipping cost. Items with
add-ons indented and removals in ember ink ("sin pepino"). Subtotal, envío, total in mono with a
dotted leader line between label and amount. Payment: "Efectivo · paga con $30.000 · vuelto
$2.400" (vuelto highlighted). Actions: primary status button, "Imprimir comanda", "WhatsApp al
cliente", and a muted "Cancelar pedido" that opens a reason picker ("Sin stock", "Cliente no
contesta", "Fuera de zona", "Otro").
```

### P3 · Alerta de pedido nuevo — Web

```
STYLE: Same "VivoMenu: Plancha & Papel" system as screen 0. Papel = cream #F1EBDD, ink
#241B14, bottle green #1F4A38 actions. Plancha = night #100E0C, cream ticket cards, ember #F0A04B
only for urgent. Big Shoulders Display headlines, Schibsted Grotesk UI, IBM Plex Mono for all
numbers. Ticket-edge motif only on real tickets. Phosphor icons, no emojis. Copy in Rioplatense
Spanish.

Overlay moment on PLANCHA when a new order arrives and the staff may not be looking: a large
cream ticket slides down from the top center with spring motion, slightly rotated -1°, "PEDIDO
NUEVO" in Big Shoulders, "#0149 · Retiro · $14.800" mono, three items, a big ember button "Ver y
aceptar" and a small "Silenciar 5 min". Behind it a full-screen subtle ember vignette pulse. Also
show the small banners used before service: "Tocá para activar el sonido de los pedidos" and
"Activá las notificaciones en este dispositivo", styled as thin dismissible strips on top rail.
```

### P4 · Cocina (`/cocina`, módulo Pantalla de cocina) — Web (monitor 1920×1080)

```
STYLE: Same "VivoMenu: Plancha & Papel" system as screen 0. Papel = cream #F1EBDD, ink
#241B14, bottle green #1F4A38 actions. Plancha = night #100E0C, cream ticket cards, ember #F0A04B
only for urgent. Big Shoulders Display headlines, Schibsted Grotesk UI, IBM Plex Mono for all
numbers. Ticket-edge motif only on real tickets. Phosphor icons, no emojis. Copy in Rioplatense
Spanish.

Kitchen display for a 24" monitor seen from 2 meters with greasy hands. Surface: PLANCHA, no
grain (pure legibility). No drag and drop. A horizontal row of large ticket columns ordered by
age, oldest left. Each ticket: order number huge in mono (64px), channel ("DELIVERY", "MESA 4",
"RETIRO") in Big Shoulders, timer big in mono with color by age (cream < 10 min, ember 10-15,
red Cancelado tone > 15 with pulse). Items 28px: quantity bold mono "2×", name, modifiers on
separate lines in ember ("SIN PEPINO", "+ EXTRA CHEDDAR"). One giant button at the bottom of each
ticket "LISTO". Top bar minimal: "COCINA", clock, counts "7 en cocina · promedio 11 min".
Screen stays on (no sleep icon indicator).
```

### P5 · Caja (`/panel/caja`, módulo Caja) — Web

```
STYLE: Same "VivoMenu: Plancha & Papel" system as screen 0. Papel = cream #F1EBDD, ink
#241B14, bottle green #1F4A38 actions. Plancha = night #100E0C, cream ticket cards, ember #F0A04B
only for urgent. Big Shoulders Display headlines, Schibsted Grotesk UI, IBM Plex Mono for all
numbers. Ticket-edge motif only on real tickets. Phosphor icons, no emojis. Copy in Rioplatense
Spanish.

Cash register during an open shift. Surface: PLANCHA. Layout 7/5.
Left: "SIN COBRAR" list of delivered orders waiting payment, each row a mini ticket stub: "#0146
· Mesa 2 · $32.400", tap opens a cobro panel. Show one expanded: method segmented control
("Efectivo, Transferencia, Mercado Pago, Tarjeta"), "Pagó con" input, computed change, "Descuento"
and "Propina" inputs, big ember "Cobrar $32.400".
Right: a tall receipt card "TURNO ABIERTO · desde 19:02" with perforation lines: Fondo inicial,
Cobrado efectivo, Cobrado transferencia, Propinas, Ingresos/Egresos, and "EFECTIVO ESPERADO
$184.250" as the receipt total in large mono. Under it "Movimientos": "Egreso · Hielo · $6.000".
Bottom: secondary "Registrar movimiento" and primary "Cerrar caja" which opens an arqueo dialog:
"Efectivo contado" input, live difference "+$350" green or "−$1.200" red, notes.
Also show the closed state as a small frame: "Abrir caja" with "Fondo inicial" input and the
"Último cierre" receipt.
```

### P6 · Reportes de caja (`/panel/caja/reportes`) — Web

```
STYLE: Same "VivoMenu: Plancha & Papel" system as screen 0. Papel = cream #F1EBDD, ink
#241B14, bottle green #1F4A38 actions. Plancha = night #100E0C, cream ticket cards, ember #F0A04B
only for urgent. Big Shoulders Display headlines, Schibsted Grotesk UI, IBM Plex Mono for all
numbers. Ticket-edge motif only on real tickets. Phosphor icons, no emojis. Copy in Rioplatense
Spanish.

Surface: PAPEL. Date range picker top right ("Esta semana"). A ledger of closed shifts as rows
like stacked receipts: date, opened/closed time, cashier, cobrado, propinas, diferencia (green or
red mono). Above, a compact asymmetric summary: total cobrado large mono, a stacked bar by payment
method (Efectivo, Transferencia, Mercado Pago, Tarjeta) with legend. Clicking a row expands its
full receipt inline.
```

### P7 · Salón: plano de mesas (`/panel/salon`, módulo Salón) — Web

```
STYLE: Same "VivoMenu: Plancha & Papel" system as screen 0. Papel = cream #F1EBDD, ink
#241B14, bottle green #1F4A38 actions. Plancha = night #100E0C, cream ticket cards, ember #F0A04B
only for urgent. Big Shoulders Display headlines, Schibsted Grotesk UI, IBM Plex Mono for all
numbers. Ticket-edge motif only on real tickets. Phosphor icons, no emojis. Copy in Rioplatense
Spanish.

Live floor plan during service. Surface: PLANCHA. Main area: a top-down floor plan on a faint dot
grid with tables as rounded shapes (squares for 2-4, long rectangles for 6-8), each with number in
Big Shoulders. Table states: libre (outlined, muted), ocupada (cream fill, with elapsed time mono
"48 min" and total "$41.200"), pidió la cuenta (green outline + receipt icon), llamó al mozo
(ember pulsing ring + bell icon). Right panel 360px: "LLAMADOS" list ("Mesa 6 · pidió la cuenta ·
hace 2 min", "Mesa 3 · llama al mozo · hace 40 s") with "Atendido" buttons. Top: toggle "Editar
plano" (secondary) and link "QR de las mesas".
```

### P8 · Mesa y pedido del mozo (`/panel/salon/mesa/[id]`) — Mobile

```
STYLE: Same "VivoMenu: Plancha & Papel" system as screen 0. Papel = cream #F1EBDD, ink
#241B14, bottle green #1F4A38 actions. Plancha = night #100E0C, cream ticket cards, ember #F0A04B
only for urgent. Big Shoulders Display headlines, Schibsted Grotesk UI, IBM Plex Mono for all
numbers. Ticket-edge motif only on real tickets. Phosphor icons, no emojis. Copy in Rioplatense
Spanish.

Waiter on a phone at table 4. Surface: PLANCHA. Header "MESA 4" big, "Ocupada hace 32 min", total
"$28.900" mono. Tabs "Pedido · Agregar". Pedido tab: items grouped by round ("Ronda 1 · 20:58",
"Ronda 2 · 21:20") with status chips. Agregar tab: category chips scrollable, compact product rows
with photo thumb, price mono and a big "+" stepper; tapping opens a bottom sheet for variants and
add-ons. Sticky bottom bar: "3 nuevos · $12.300" + ember "Mandar a cocina". Secondary actions in a
sheet: "Pedir la cuenta", "Liberar mesa".
```

### P9 · QR de las mesas (`/panel/salon/qr`) — Web

```
STYLE: Same "VivoMenu: Plancha & Papel" system as screen 0. Papel = cream #F1EBDD, ink
#241B14, bottle green #1F4A38 actions. Plancha = night #100E0C, cream ticket cards, ember #F0A04B
only for urgent. Big Shoulders Display headlines, Schibsted Grotesk UI, IBM Plex Mono for all
numbers. Ticket-edge motif only on real tickets. Phosphor icons, no emojis. Copy in Rioplatense
Spanish.

Surface: PAPEL. A print-ready sheet preview: grid of table tent cards (each 1/4 A4): local logo,
"MESA 7" in Big Shoulders, QR code, "Escaneá, pedí y pagá desde la mesa", small vivomenu.com.ar.
Left controls: select tables, card style (claro / oscuro con el color del local), button
"Imprimir" and "Descargar PDF".
```

### P10 · Resumen semanal (`/panel/resumen`) — Web y Mobile

```
STYLE: Same "VivoMenu: Plancha & Papel" system as screen 0. Papel = cream #F1EBDD, ink
#241B14, bottle green #1F4A38 actions. Plancha = night #100E0C, cream ticket cards, ember #F0A04B
only for urgent. Big Shoulders Display headlines, Schibsted Grotesk UI, IBM Plex Mono for all
numbers. Ticket-edge motif only on real tickets. Phosphor icons, no emojis. Copy in Rioplatense
Spanish.

The Monday morning report for the owner. Surface: PAPEL, editorial feeling. Headline left
"CÓMO TE FUE LA SEMANA" with date range "16 al 22 de noviembre" in mono. A big asymmetric hero
number: "Vendiste $2.184.600" with "+12% contra la semana anterior" in green, and next to it
three secondary figures stacked (not cards): Pedidos 131, Ticket promedio $16.700, Clientes que
volvieron 38. Then: "PEDIDOS POR HORA" heatmap Monday-Sunday × 18-01 h with the peak cell labeled
"Viernes 21 h"; "LO MÁS PEDIDO" ranked list with tiny photo, units and bar; "CÓMO PIDIERON"
split bar Delivery / Retiro / Mesa; "CLIENTES" new vs returning. Close with one plain-language
insight box in receipt style: "El viernes de 21 a 22 entró el 18% de la semana. Si sumás un
cadete esa hora, el tiempo de entrega baja." Mobile frame: same content stacked, the hero number
first.
```

### P11 · Pedidos: historial (`/panel/pedidos`) — Web

```
STYLE: Same "VivoMenu: Plancha & Papel" system as screen 0. Papel = cream #F1EBDD, ink
#241B14, bottle green #1F4A38 actions. Plancha = night #100E0C, cream ticket cards, ember #F0A04B
only for urgent. Big Shoulders Display headlines, Schibsted Grotesk UI, IBM Plex Mono for all
numbers. Ticket-edge motif only on real tickets. Phosphor icons, no emojis. Copy in Rioplatense
Spanish.

Surface: PAPEL. Filters bar: date range, status, channel (Delivery, Retiro, Mesa), payment, search
"Buscar por nombre, teléfono o #". Dense table: # mono, hora, cliente, canal icon, items summary
truncated, total mono, pago chip, estado chip. Above the table a slim summary line in mono:
"Hoy · 34 pedidos · $612.400 · 2 cancelados". Row click opens the ticket sheet from P2 (Papel
version). Export button "Descargar CSV".
```

### P12 · Menú: la carta (`/panel/menu`) — Web

```
STYLE: Same "VivoMenu: Plancha & Papel" system as screen 0. Papel = cream #F1EBDD, ink
#241B14, bottle green #1F4A38 actions. Plancha = night #100E0C, cream ticket cards, ember #F0A04B
only for urgent. Big Shoulders Display headlines, Schibsted Grotesk UI, IBM Plex Mono for all
numbers. Ticket-edge motif only on real tickets. Phosphor icons, no emojis. Copy in Rioplatense
Spanish.

Menu management. Surface: PAPEL. Layout: left a narrow category list (drag handles, product counts
in mono, "Nueva categoría"), main area a grid of product rows (not identical cards): large photo
thumbnail 72px, name, short description, price mono, variant count, status toggle "Publicado",
stock chip if inventory module ("Quedan 4"), and a small "IA" badge if the photo was enhanced.
Top actions: "Importar carta" (secondary, sparkle-free icon), "Nuevo producto" (primary).
Right side panel: a live phone preview of the public menu that scrolls to the selected category.
Empty category state: dotted ticket outline, "Esta categoría está vacía. Sumá un producto o
importá la carta desde una foto."
```

### P13 · Editar producto (`/panel/menu/producto/[id]`) — Web

```
STYLE: Same "VivoMenu: Plancha & Papel" system as screen 0. Papel = cream #F1EBDD, ink
#241B14, bottle green #1F4A38 actions. Plancha = night #100E0C, cream ticket cards, ember #F0A04B
only for urgent. Big Shoulders Display headlines, Schibsted Grotesk UI, IBM Plex Mono for all
numbers. Ticket-edge motif only on real tickets. Phosphor icons, no emojis. Copy in Rioplatense
Spanish.

Product editor, surface PAPEL, layout 7/5. Left form sections divided by lines: "Datos" (name,
description, category, price mono), "Tamaños" (rows: Simple $9.900, Doble $12.900), "Agregados"
(groups with min/max: "Extras · hasta 3": cheddar +$1.200, bacon +$1.800), "Se puede quitar"
(chips: pepino, cebolla, mostaza), "Stock" if module on. Right: "FOTO Y VIDEO" — current photo
large, a before/after slider showing the AI-enhanced version, "Mejorar con IA · te quedan 18 de
30 este mes", upload video "Video corto para la vista vertical" with a 9:16 preview. Sticky
footer: "Guardar cambios", "Ver en la carta".
```

### P14 · Stock (`/panel/stock`, módulo Stock) — Web

```
STYLE: Same "VivoMenu: Plancha & Papel" system as screen 0. Papel = cream #F1EBDD, ink
#241B14, bottle green #1F4A38 actions. Plancha = night #100E0C, cream ticket cards, ember #F0A04B
only for urgent. Big Shoulders Display headlines, Schibsted Grotesk UI, IBM Plex Mono for all
numbers. Ticket-edge motif only on real tickets. Phosphor icons, no emojis. Copy in Rioplatense
Spanish.

Surface: PAPEL, density 7. Table of products with stock: name, current units big mono, low-stock
threshold, status chip ("Bien", "Queda poco" ember ink, "Agotado · despublicado" red), quick
"+ Reponer" stepper inline, last movement "−2 · pedido #0148". Top: segmented filter "Todos ·
Queda poco · Agotados" and a short line "El stock se descuenta al confirmar y vuelve si se cancela".
```

### P15 · Clientes (`/panel/clientes`) y ficha (`/panel/clientes/[id]`) — Web

```
STYLE: Same "VivoMenu: Plancha & Papel" system as screen 0. Papel = cream #F1EBDD, ink
#241B14, bottle green #1F4A38 actions. Plancha = night #100E0C, cream ticket cards, ember #F0A04B
only for urgent. Big Shoulders Display headlines, Schibsted Grotesk UI, IBM Plex Mono for all
numbers. Ticket-edge motif only on real tickets. Phosphor icons, no emojis. Copy in Rioplatense
Spanish.

Two frames, surface PAPEL.
Frame A list: search, segmented "Todos · Frecuentes · Nuevos · No vuelven hace 30 días", dense
table: name, phone mono, pedidos, gasto total mono, última visita, barrio, a tiny frequency
dot-strip of the last 8 weeks.
Frame B profile: header with initials avatar, "Martín Juárez", phone, "Cliente desde agosto",
three stacked figures (Pedidos 14 · Gastó $231.800 · Ticket $16.500), "LO QUE MÁS PIDE" chips,
an order timeline as small ticket stubs, and a WhatsApp button. Note in small text: "Juntamos el
mismo número aunque lo escriban distinto."
```

### P16 · Configuración (`/panel/config`) — Web y Mobile

```
STYLE: Same "VivoMenu: Plancha & Papel" system as screen 0. Papel = cream #F1EBDD, ink
#241B14, bottle green #1F4A38 actions. Plancha = night #100E0C, cream ticket cards, ember #F0A04B
only for urgent. Big Shoulders Display headlines, Schibsted Grotesk UI, IBM Plex Mono for all
numbers. Ticket-edge motif only on real tickets. Phosphor icons, no emojis. Copy in Rioplatense
Spanish.

Settings, surface PAPEL. Left sub-nav anchored list: "Imagen del local", "Entrega y pago",
"Zonas de delivery", "Horarios", "Mercado Pago", "Impresión de comandas". Sections:
- Imagen: logo upload, cover photo, brand color with live mini preview of the menu header.
- Entrega y pago: pedido mínimo, tiempo de preparación (min), alias, CBU/CVU, titular (mono).
- Zonas: a simple map of San Miguel de Tucumán with colored zone polygons plus a list "Barrio
  Norte $1.500 · Yerba Buena $3.000".
- Horarios: a week grid with ranges, supports overnight "20:00 – 01:00" shown as a bar crossing
  midnight.
- Mercado Pago: connection status card "Sin conectar" + Access Token field + honest helper text.
- Impresión: paper width 58/80 mm segmented, "Imprimir solo" options, and a live printed ticket
  preview with torn edge.
Each section saves independently with a small "Guardado" confirmation.
```

### P17 · Usuarios (`/panel/usuarios`) — Web

```
STYLE: Same "VivoMenu: Plancha & Papel" system as screen 0. Papel = cream #F1EBDD, ink
#241B14, bottle green #1F4A38 actions. Plancha = night #100E0C, cream ticket cards, ember #F0A04B
only for urgent. Big Shoulders Display headlines, Schibsted Grotesk UI, IBM Plex Mono for all
numbers. Ticket-edge motif only on real tickets. Phosphor icons, no emojis. Copy in Rioplatense
Spanish.

Surface PAPEL. Staff list: avatar initials, name, email, role select chip (Dueño, Encargado,
Cajero, Mozo), last access, remove. Right column: "Invitar a alguien" form (email, role) and a
compact matrix "Qué ve cada rol" with checkmarks per section (Comandas, Caja, Salón, Menú,
Resumen, Configuración).
```

### P18 · Guía de uso y primeros pasos (`/panel/guia`) — Web y Mobile

```
STYLE: Same "VivoMenu: Plancha & Papel" system as screen 0. Papel = cream #F1EBDD, ink
#241B14, bottle green #1F4A38 actions. Plancha = night #100E0C, cream ticket cards, ember #F0A04B
only for urgent. Big Shoulders Display headlines, Schibsted Grotesk UI, IBM Plex Mono for all
numbers. Ticket-edge motif only on real tickets. Phosphor icons, no emojis. Copy in Rioplatense
Spanish.

Onboarding, surface PAPEL. Top: progress as a ticket being filled: "Tu local está listo al 60%"
with a segmented bar. A checklist of steps with state: "Cargá la carta" (done), "Poné tu logo y
color" (done), "Configurá zonas de delivery" (pending, button), "Elegí horarios", "Hacé un pedido
de prueba", "Instalá el panel en la tablet". Below: short how-to cards with one illustration-like
diagram each ("Cómo pasa un pedido de Nuevo a Listo"). Never three equal cards: use a 2-column
zig-zag.
```

### P19 · Estados del sistema — Web y Mobile

```
STYLE: Same "VivoMenu: Plancha & Papel" system as screen 0. Papel = cream #F1EBDD, ink
#241B14, bottle green #1F4A38 actions. Plancha = night #100E0C, cream ticket cards, ember #F0A04B
only for urgent. Big Shoulders Display headlines, Schibsted Grotesk UI, IBM Plex Mono for all
numbers. Ticket-edge motif only on real tickets. Phosphor icons, no emojis. Copy in Rioplatense
Spanish.

Four small frames: (1) "/panel/no-disponible": the local's panel is suspended, calm Papel screen
with a ticket stub "Servicio pausado" and a WhatsApp button "Hablar con VivoMenu". (2) "Sin
acceso": the signed-in user has no business, friendly copy and "Salir". (3) "Sin conexión" PWA
offline screen in Plancha: "Se cortó internet. Los pedidos siguen entrando a tu WhatsApp." (4) A
skeleton loading state of the board.
```

### P20 · Ingreso (`/login`) — Web y Mobile

```
STYLE: Same "VivoMenu: Plancha & Papel" system as screen 0. Papel = cream #F1EBDD, ink
#241B14, bottle green #1F4A38 actions. Plancha = night #100E0C, cream ticket cards, ember #F0A04B
only for urgent. Big Shoulders Display headlines, Schibsted Grotesk UI, IBM Plex Mono for all
numbers. Ticket-edge motif only on real tickets. Phosphor icons, no emojis. Copy in Rioplatense
Spanish.

Login. Split layout on desktop: left 5/12 PAPEL form (VivoMenu wordmark, "Entrá a tu local",
email, password, "Entrar", "Me olvidé la contraseña"); right 7/12 PLANCHA panel with film grain
and an ember glow showing a stack of three slightly rotated cream order tickets in mono, as the
brand moment. No marketing text, no testimonials. Mobile: only the form, with a thin strip of the
ticket stack on top.
```

### P21 · [PROPUESTA] Inicio del dueño (nuevo `/panel/inicio`) — Web y Mobile

```
STYLE: Same "VivoMenu: Plancha & Papel" system as screen 0. Papel = cream #F1EBDD, ink
#241B14, bottle green #1F4A38 actions. Plancha = night #100E0C, cream ticket cards, ember #F0A04B
only for urgent. Big Shoulders Display headlines, Schibsted Grotesk UI, IBM Plex Mono for all
numbers. Ticket-edge motif only on real tickets. Phosphor icons, no emojis. Copy in Rioplatense
Spanish.

A new daytime home for the owner before service. Surface PAPEL. Greeting "Buenas tardes, Burger
House" + "Hoy abrís a las 20:00" mono. Asymmetric: left big "AYER" receipt (vendiste, pedidos,
ticket, demorados), right "PARA HOY" checklist (3 productos con poco stock, 2 clientes frecuentes
sin volver hace 3 semanas, Caja sin abrir). A row of quick actions as list items, not cards:
"Pausar un producto", "Cambiar un precio", "Ver la carta". At service time a banner: "Abriste.
Pasamos a modo servicio" with a transition to Plancha.
```

### P22 · [PROPUESTA] Producto agotado en un toque, desde el tablero — Web

```
STYLE: Same "VivoMenu: Plancha & Papel" system as screen 0. Papel = cream #F1EBDD, ink
#241B14, bottle green #1F4A38 actions. Plancha = night #100E0C, cream ticket cards, ember #F0A04B
only for urgent. Big Shoulders Display headlines, Schibsted Grotesk UI, IBM Plex Mono for all
numbers. Ticket-edge motif only on real tickets. Phosphor icons, no emojis. Copy in Rioplatense
Spanish.

On the PLANCHA board, a command bar opened with a keyboard shortcut or a top-rail button "Agotar":
a centered search input "Qué se terminó?" and results with toggles; toggling "Papas con cheddar"
off shows a toast "Papas con cheddar se sacó de la carta hasta mañana". Also a small strip at the
top of the board listing currently paused items as chips with an "x" to restore.
```

---

## 5. Comensal: la carta pública — proyecto "VivoMenu · Carta"

Hoy son `/m/[slug]`, `/m/[slug]/catalogo` y `/m/[slug]/pedido/[id]`. Usa el **color del local**
como acento en lugar del verde. La cáscara (tipografía, mono para precios, el ticket) es de
VivoMenu, y el color es del local.

### C1 · Carta del local (`/m/[slug]`) — Mobile

```
STYLE: Same "VivoMenu: Plancha & Papel" system as screen 0. Papel = cream #F1EBDD, ink
#241B14, bottle green #1F4A38 actions. Plancha = night #100E0C, cream ticket cards, ember #F0A04B
only for urgent. Big Shoulders Display headlines, Schibsted Grotesk UI, IBM Plex Mono for all
numbers. Ticket-edge motif only on real tickets. Phosphor icons, no emojis. Copy in Rioplatense
Spanish.

Public menu for "Burger House", the diner's phone, Instagram in-app browser. The local's brand
color is a deep red #8E2A1E and replaces bottle green as the accent here. Surface: light warm
paper. Top: full-width cover photo of a smash burger with a gradient-free bottom fade to paper,
logo circle overlapping below it (not over text), name in Big Shoulders, line "Abierto · cierra
00:30 · Delivery y retiro" with a green live dot, and chips "Envío desde $1.500", "Pedido mínimo
$8.000", "≈ 35 min". Sticky category bar with scroll-spy underline: Hamburguesas, Papas, Pizzas,
Bebidas, Postres. A first section "LO MÁS PEDIDO" as a horizontal scroll of large photo tiles
with price mono. Then product rows: photo right 96px rounded, name, two-line description, price
mono, and a round "+" button in the local color. A floating bottom cart bar when items exist:
"Ver pedido · 3 · $27.600". Also a small "Ver en modo historia" link to the vertical catalog.
```

### C2 · Hoja del producto — Mobile

```
STYLE: Same "VivoMenu: Plancha & Papel" system as screen 0. Papel = cream #F1EBDD, ink
#241B14, bottle green #1F4A38 actions. Plancha = night #100E0C, cream ticket cards, ember #F0A04B
only for urgent. Big Shoulders Display headlines, Schibsted Grotesk UI, IBM Plex Mono for all
numbers. Ticket-edge motif only on real tickets. Phosphor icons, no emojis. Copy in Rioplatense
Spanish.

Bottom sheet over the menu, 90% height. Large photo (or a muted autoplay short video with a small
speaker icon), name Big Shoulders, description, price mono. Sections: "Tamaño" (radio pills
Simple / Doble +$3.000), "Agregados · hasta 3" (rows with + steppers and price deltas mono),
"Sacale" (toggle chips pepino, cebolla), "Aclaraciones" textarea. Sticky bottom: quantity stepper
and full-width button in the local color "Agregar · $14.100" updating live.
```

### C3 · Pedido y checkout por pasos — Mobile

```
STYLE: Same "VivoMenu: Plancha & Papel" system as screen 0. Papel = cream #F1EBDD, ink
#241B14, bottle green #1F4A38 actions. Plancha = night #100E0C, cream ticket cards, ember #F0A04B
only for urgent. Big Shoulders Display headlines, Schibsted Grotesk UI, IBM Plex Mono for all
numbers. Ticket-edge motif only on real tickets. Phosphor icons, no emojis. Copy in Rioplatense
Spanish.

Three frames of the checkout. Frame 1 "Tu pedido": the cart styled as a cream ticket with torn
edge, items with modifiers, edit/remove, subtotal mono; a gentle upsell row "Sumale unas papas
con cheddar · $5.900 +". Frame 2 "Cómo lo recibís": segmented "Delivery / Retiro", address
fields, barrio select showing shipping cost per zone, reference ("portón verde, timbre 3"), name,
phone. Frame 3 "Cómo pagás": "Efectivo" with "¿Con cuánto pagás?" input, "Transferencia" showing
alias in mono with a copy button, "Mercado Pago" option. A final ticket summary with dotted
leaders and total, and the button "Mandar pedido por WhatsApp" with a WhatsApp glyph in the local
color. Small honest note: "Tu pedido ya queda guardado aunque no mandes el mensaje."
```

### C4 · Seguimiento del pedido (`/m/[slug]/pedido/[id]`) — Mobile

```
STYLE: Same "VivoMenu: Plancha & Papel" system as screen 0. Papel = cream #F1EBDD, ink
#241B14, bottle green #1F4A38 actions. Plancha = night #100E0C, cream ticket cards, ember #F0A04B
only for urgent. Big Shoulders Display headlines, Schibsted Grotesk UI, IBM Plex Mono for all
numbers. Ticket-edge motif only on real tickets. Phosphor icons, no emojis. Copy in Rioplatense
Spanish.

Order confirmation and tracking. Top: a large cream ticket with torn bottom edge: "PEDIDO #0148"
mono, the local name, time. A vertical live status track with 4 steps: "Recibido", "En cocina",
"En camino" (current, local-color pulse), "Entregado", each with time stamps mono. Below: items
summary, total, payment, and two buttons: "Escribirle al local" (WhatsApp) and "Ver la carta". If
the order is not yet confirmed via WhatsApp, an amber banner: "Falta mandar el mensaje para
confirmar" + button. If paid with Mercado Pago, a green "Pagado" stamp rotated on the ticket.
```

### C5 · Catálogo vertical (`/m/[slug]/catalogo`) — Mobile

```
STYLE: Same "VivoMenu: Plancha & Papel" system as screen 0. Papel = cream #F1EBDD, ink
#241B14, bottle green #1F4A38 actions. Plancha = night #100E0C, cream ticket cards, ember #F0A04B
only for urgent. Big Shoulders Display headlines, Schibsted Grotesk UI, IBM Plex Mono for all
numbers. Ticket-edge motif only on real tickets. Phosphor icons, no emojis. Copy in Rioplatense
Spanish.

Full-screen vertical feed like short-video apps, one dish per screen: edge-to-edge food photo or
looping short video, dark bottom scrim, dish name Big Shoulders, price mono, one-line
description, big "Agregar" button in the local color, small category label top-left and a close
"x" top-right, a thin progress indicator of position. Right side vertical: quantity in cart
badge. Made to be shared from an Instagram story.
```

### C6 · Carta en la mesa (QR de mesa) — Mobile

```
STYLE: Same "VivoMenu: Plancha & Papel" system as screen 0. Papel = cream #F1EBDD, ink
#241B14, bottle green #1F4A38 actions. Plancha = night #100E0C, cream ticket cards, ember #F0A04B
only for urgent. Big Shoulders Display headlines, Schibsted Grotesk UI, IBM Plex Mono for all
numbers. Ticket-edge motif only on real tickets. Phosphor icons, no emojis. Copy in Rioplatense
Spanish.

Same menu as C1, but opened from a table QR: a top strip "Estás en la MESA 4" with the local
color, no phone or WhatsApp step in checkout ("Mandar a la cocina" instead). A floating pill with
two actions: "Llamar al mozo" (bell) and "Pedir la cuenta" (receipt). Show the confirmation
toast "Ya le avisamos al mozo" and the "Tu mesa" sheet with rounds ordered and running total.
```

### C7 · [PROPUESTA] "Lo mismo de la otra vez" — Mobile

```
STYLE: Same "VivoMenu: Plancha & Papel" system as screen 0. Papel = cream #F1EBDD, ink
#241B14, bottle green #1F4A38 actions. Plancha = night #100E0C, cream ticket cards, ember #F0A04B
only for urgent. Big Shoulders Display headlines, Schibsted Grotesk UI, IBM Plex Mono for all
numbers. Ticket-edge motif only on real tickets. Phosphor icons, no emojis. Copy in Rioplatense
Spanish.

At the top of the menu, for a returning diner recognized by phone on this device: a cream ticket
stub "Tu último pedido · 14 de noviembre" with the items and a button "Pedir lo mismo · $27.600".
```

---

## 6. Funciones que se me ocurrieron al diseñar

**Actualización (2026-11-23):** las 12 ya están hechas y andando en la plataforma. Las que tenían
pantalla de propuesta están marcadas. El orden va de la que más
ayuda a vender o a retener a la que menos.

| # | Función | Para qué sirve | Esfuerzo aprox. | Pantalla |
|---|---|---|---|---|
| 1 | **Modo servicio automático** (el panel pasa a Plancha al abrir y vuelve a Papel al cerrar) | Es lo que hace distinta a la plataforma en la demo. Sale de los horarios que ya existen | Bajo | P0, P21 |
| 2 | **Agotar un producto desde el tablero** (y que vuelva solo al día siguiente) | Es lo que más se hace en pleno servicio y hoy obliga a ir a Menú | Bajo | P22 |
| 3 | **Comanda demorada** (el timer se pone naranja al pasar el tiempo de preparación) | El tiempo de preparación ya está en Configuración. Solo falta usarlo en la tarjeta | Bajo | P1, P4 |
| 4 | **Cobros del mes en el superadmin**, con recordatorio por WhatsApp | Hoy Gastón cobra a mano. Así sabe quién debe sin una planilla | Medio | S5 |
| 5 | **Inicio del dueño** con "ayer" y "para hoy" | Le da al dueño un motivo para abrir el panel de día, y eso retiene | Medio | P21 |
| 6 | **Sugerir un agregado en el checkout** ("sumale papas") | Sube el ticket promedio, y es un número que el dueño ve en el resumen | Bajo | C3 |
| 7 | **"Pedir lo mismo de la otra vez"** | El cliente frecuente pide en dos toques. La ficha por teléfono ya existe | Medio | C7 |
| 8 | **Seguimiento del pedido en vivo** para el comensal | Bajan los "¿dónde está mi pedido?". Usa el "Avisar que salió" que ya existe | Medio | C4 |
| 9 | **"Entrar como el local"** desde el superadmin | Gastón da soporte sin pedir la contraseña | Medio (con cuidado de seguridad) | S2 |
| 10 | **Clientes que dejaron de volver** (filtro de 30 días y un WhatsApp con un mensaje) | Es el primer paso hacia la fidelización sin armar un sistema de puntos | Bajo | P15 |
| 11 | **Un consejo escrito en el resumen semanal** ("el viernes de 21 a 22 entró el 18%") | El dueño entiende el número sin leer gráficos | Bajo, con reglas fijas y sin IA | P10 |
| 12 | **Paleta de comandos** (Ctrl+K: buscar pedido, producto o cliente) | Agiliza el uso en la computadora | Medio | — |

**Lo que no hay que poner en los diseños**, porque no existe y el plan dice que no se promete:
varias sucursales, puntos de fidelización, recetas e insumos, dividir la cuenta de la mesa, y
marcar como listo un ítem suelto en la cocina. Si Stitch los inventa, se borran.

---

## 7. Orden sugerido para generar

1. **La pantalla 0 (hoja de estilo), después P1 (Comandas) y C1 (Carta).** Son las tres que definen
   si la dirección funciona. Si estas tres convencen, el resto sale.
2. P2, P3, P4, P5, P7 y P8: el resto del servicio, en Plancha.
3. P10, P12, P13 y P16: la gestión, en Papel.
4. S1, S2 y S4: el superadmin.
5. Lo demás, y las [PROPUESTA] que quieras desarrollar.

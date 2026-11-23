---
name: Plancha y Papel
colors:
  surface: '#fff8f5'
  surface-dim: '#e8d7cb'
  surface-bright: '#fff8f5'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#fff1e9'
  surface-container: '#fdeadf'
  surface-container-high: '#f7e5d9'
  surface-container-highest: '#f1dfd4'
  on-surface: '#231a13'
  on-surface-variant: '#414944'
  inverse-surface: '#392e27'
  inverse-on-surface: '#ffede2'
  outline: '#717973'
  outline-variant: '#c0c8c2'
  surface-tint: '#3c6753'
  primary: '#033323'
  on-primary: '#ffffff'
  primary-container: '#1f4a38'
  on-primary-container: '#8cb9a2'
  inverse-primary: '#a3d1b9'
  secondary: '#8b5000'
  on-secondary: '#ffffff'
  secondary-container: '#ffac56'
  on-secondary-container: '#724100'
  tertiary: '#4e1d00'
  on-tertiary: '#ffffff'
  tertiary-container: '#722d00'
  on-tertiary-container: '#fb945e'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#beedd4'
  primary-fixed-dim: '#a3d1b9'
  on-primary-fixed: '#002114'
  on-primary-fixed-variant: '#244f3c'
  secondary-fixed: '#ffdcbe'
  secondary-fixed-dim: '#ffb871'
  on-secondary-fixed: '#2d1600'
  on-secondary-fixed-variant: '#6a3c00'
  tertiary-fixed: '#ffdbcb'
  tertiary-fixed-dim: '#ffb692'
  on-tertiary-fixed: '#341100'
  on-tertiary-fixed-variant: '#793100'
  background: '#fff8f5'
  on-background: '#231a13'
  surface-variant: '#f1dfd4'
typography:
  display-lg:
    fontFamily: Barlow Condensed
    fontSize: 56px
    fontWeight: '800'
    lineHeight: 56px
    letterSpacing: 0.02em
  display-lg-mobile:
    fontFamily: Barlow Condensed
    fontSize: 38px
    fontWeight: '800'
    lineHeight: 40px
    letterSpacing: 0.02em
  headline-lg:
    fontFamily: Barlow Condensed
    fontSize: 36px
    fontWeight: '700'
    lineHeight: 38px
    letterSpacing: 0.03em
  headline-lg-mobile:
    fontFamily: Barlow Condensed
    fontSize: 28px
    fontWeight: '700'
    lineHeight: 30px
    letterSpacing: 0.03em
  headline-md:
    fontFamily: Barlow Condensed
    fontSize: 24px
    fontWeight: '700'
    lineHeight: 28px
    letterSpacing: 0.04em
  title-lg:
    fontFamily: Hanken Grotesk
    fontSize: 18px
    fontWeight: '700'
    lineHeight: 24px
  title-md:
    fontFamily: Hanken Grotesk
    fontSize: 16px
    fontWeight: '600'
    lineHeight: 22px
  body-lg:
    fontFamily: Hanken Grotesk
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-md:
    fontFamily: Hanken Grotesk
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  body-sm:
    fontFamily: Hanken Grotesk
    fontSize: 12px
    fontWeight: '400'
    lineHeight: 16px
  code-ticket:
    fontFamily: Space Mono
    fontSize: 22px
    fontWeight: '700'
    lineHeight: 26px
    letterSpacing: -0.02em
  code-price:
    fontFamily: Space Mono
    fontSize: 16px
    fontWeight: '700'
    lineHeight: 20px
  code-meta:
    fontFamily: Space Mono
    fontSize: 12px
    fontWeight: '400'
    lineHeight: 16px
    letterSpacing: 0.05em
  label-caps:
    fontFamily: Barlow Condensed
    fontSize: 14px
    fontWeight: '700'
    lineHeight: 16px
    letterSpacing: 0.08em
spacing:
  gutter: 1rem
  gutter-mobile: 0.75rem
  margin: 2rem
  margin-mobile: 1rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 1rem
  space-lg: 1.5rem
  space-xl: 2.5rem
---

## Brand & Style

This design system serves gastronomy operations, small kitchens, rotiserías, pizzerias, and burger joints in Tucumán, Argentina. It bridges the tangible warmth of handwritten comanda order slips with the intensity of high-heat live kitchen services.

The design movement combines **Gastronomic Brutalism** and **Tactile Analog Papercraft**. Visual cues borrow directly from receipt printers, docket rails, cast-iron planchas, and heat lamps. 

Key attributes:
- **Atmosphere:** Physical, artisanal, greasy-thumb-proof, high-contrast, honest.
- **Copy Voice:** Native Rioplatense Argentine Spanish (`vos`, `cargá`, `liquidá`, `anotá`, `sacá el pedido`). Direct, respectful, informal kitchen slang without patronizing.
- **Iconography:** Strict mechanical line icons (1.5px stroke, rounded terminals, warm ink tones). Never use emojis or glossy generic iconography under any circumstances.
- **Dual Visual Modes:**
  - **Papel:** Daytime bookkeeping, menu engineering, stock control, and supplier settlement. Mimics newsprint, greaseproof comanda pads, and butcher paper.
  - **Plancha:** Rush-hour live ticket display (KDS), line-cook station views, and expediter modes. Mimics seasoned carbon steel, glowing embers, and low-light kitchen hoods.

## Colors

The palette is rooted entirely in mineral, paper, fat, and fire tones. It strictly avoids cool digital grays and synthetic pure blacks (`#000000`).

### Surface Tokens: PAPEL (Day/Admin Mode)
- **Canvas Base:** `#F1EBDD` (Warm comanda paper)
- **Surface / Card:** `#FAF6EE` (Bleached butcher slip)
- **Border / Perforation:** `#DED2BD` (Creased paper fold)
- **Ink Primary:** `#241B14` (Deep sepia woodcut ink)
- **Ink Muted:** `#6B5D4F` (Faded stamp ink)
- **Accent Brand:** `#1F4A38` (Vintage Tucumán soda bottle green)
- **Accent Alert / Searing:** `#8A3D0C` (Ember ink)

### Surface Tokens: PLANCHA (Live Kitchen / Night Mode)
- **Canvas Base:** `#100E0C` (Seasoned cast-iron skillet)
- **Surface / Tile:** `#1C1712` (Heated steel shelf)
- **Raised / Modal:** `#2A221B` (Plancha griddle edge)
- **Plancha Border:** `rgba(241, 235, 221, 0.10)` (Slightly catching overhead grease/light)
- **Ink Primary:** `#F1EBDD` (Raw flour on dark wood)
- **Ink Muted:** `#A89885` (Ash beige)
- **Accent Glow:** `#F0A04B` (Glowing charcoal ember, kitchen rush priority)

### Ticket State Palette (Functional Kitchen Statuses)
- **Nuevo:** `#93650A` (Mustard / Raw prep)
- **Confirmado:** `#2A5C8A` (Deep siphon siphon blue)
- **En cocina:** `#B33607` (Direct flame orange-red)
- **Listo / En camino:** `#1F4A38` (Deep bottle green)
- **Entregado:** `#6B5D4F` (Archived ticket ash)
- **Cancelado:** `#8C2F3C` (Oxblood / Struck-through ink)

## Typography

The typography strategy leverages high-density vertical condensed headings paired with legible Scandinavian-grotesque UI prose and fixed-pitch terminal figures.

- **Headlines (`Barlow Condensed`):** Always transformed to `UPPERCASE` with tight tracking. Evokes grease-pencil blackboards, wooden stamp lettering, and industrial butchery signs.
- **Body & Controls (`Hanken Grotesk`):** Highly legible across grease-smeared Android tablets and low-cost POS screens. Neutral, humane, and sharp.
- **Data & Tickets (`Space Mono`):** Applied to ticket IDs (`#TK-802`), quantities (`x03`), kitchen timers (`08:42 min`), and Argentine peso prices formatted with dots (`$12.400,00`). Maintains alignment down tabular receipt columns.

## Layout & Spacing

The layout model simulates an analog docket rail (`comandera`) where orders and summaries slide horizontally or stack in structured vertical tracks.

- **Desktop & Line Station (Plancha):** Horizontal kanban lanes configured to match the workflow stations: *Mostrador*, *Cocina*, *Horno/Freidora*, *Empaque*, *Reparto*. Columns have a fixed width of `320px` to match physical thermal printer widths (80mm ratio).
- **Admin & Caja (Papel):** 12-column responsive fluid grid centered with a maximum content canvas of `1320px`. Generous outer margins (`margin: 2rem`) to feel like an open ledger book.
- **Mobile POS & Delivery Dispatch:** 4-column compact layout. Gutters compress down to `0.75rem` (`gutter-mobile`) to preserve touch-target real estate for single-handed thumb tapping on motorbike deliveries or floor service.

## Elevation & Depth

This system intentionally rejects airy, synthetic drop shadows and glossy blur effects. Depth is expressed mechanically through physical layering, creased borders, and ambient under-glow.

### Papel Mode Elevation
- **Level 0 (Table surface):** Background `#F1EBDD`.
- **Level 1 (Paper slip):** Surface `#FAF6EE`, bounded by a `1.5px solid #DED2BD` hairline outline. Shadow is hard and short: `2px 2px 0px rgba(36, 27, 20, 0.08)`.
- **Level 2 (Pinned ticket / Floating drawer):** Surface `#FAF6EE`, border `1.5px solid #241B14`, cast paper shadow: `4px 4px 0px rgba(36, 27, 20, 0.15)`.
- **Dividers & Perforations:** Dashed strokes (`border-top: 2px dashed #DED2BD`) with circular side notch-outs (`border-radius: 50%` cut into card sides) simulating thermal roll tear-offs.

### Plancha Mode Elevation
- **Level 0 (Cold grill):** `#100E0C`.
- **Level 1 (Station dock):** `#1C1712`, bounded by `1px solid rgba(241, 235, 221, 0.10)`.
- **Level 2 (Active cooking ticket):** `#2A221B`, crisp border `1px solid rgba(241, 235, 221, 0.20)`. No dark dropshadows; instead, top-edge ember accents glow subtly: `box-shadow: inset 0 2px 0 #F0A04B`.
- **Level 3 (Urgent / Burning alert):** Pulsing perimeter outline `2px solid #B33607` with a low amber backlight cast: `0 0 16px rgba(179, 54, 7, 0.35)`.

## Shapes

The primary shape philosophy is **Zero Radius (Sharp)** across cards, inputs, and modal wrappers to reinforce raw paper slips, guillotine-cut tickets, and machined sheet metal.

- **Standard Containers & Buttons:** `0px` radius (completely square edge).
- **Physical Ticket Edges:** The bottom edge of active comanda tickets features a CSS jagged sawtooth mask (`polygon` zig-zag pattern: 8px pitch, 4px depth) emulating the serrated knife of an 80mm thermal receipt machine.
- **Punch-Holes:** Circular cutouts (12px diameter) positioned centrally at the top of incoming orders to evoke tickets spiked on a brass spindle.
- **Pill Exceptions:** Operational status chips and table number tags strictly utilize `roundedness: 0` with chamfered or squared badge geometry to preserve the industrial feel.

## Components

### 1. Comanda Tickets (Cards)
- **Top Bar:** Pinned spindle hole, bold ticket number in `code-ticket` (`#TK-042`), time elapsed right-aligned in `code-meta` with ember text (`hace 14 min`).
- **Body:** Item quantities highlighted with high contrast: `x2` set in bold monospace, modifications (e.g., `Sin cebolla`, `Bien cocida`) highlighted in bold `#8A3D0C` with a light amber background strip.
- **Divider:** Perforation notch cutouts on left and right margins linked by a `dashed` divider rule.
- **Footer:** Grand total in `$12.400` monospace typography, followed by action buttons spanning 100% of the ticket base.

### 2. Buttons & Action Triggers
- **Primary Action (Cargar pedido / Despachar):** 
  - *Papel:* Background `#1F4A38`, text `#FAF6EE`, zero radius, uppercase `label-caps`, padding `12px 20px`. Hover: `#163729`.
  - *Plancha:* Background `#F0A04B`, text `#100E0C`, bold weight. Focused, intense tactile click simulation (`active: transform translate(1px, 1px)`).
- **Secondary Action (Modificar / Reimprimir):** Transparent background with `1.5px solid currentColor`.
- **Destructive (Anular comanda):** Dark oxblood background (`#8C2F3C`) or stamped red border with strikethrough styling.

### 3. Order Status Chips
- Square badge layout (`padding: 4px 8px`), all uppercase `label-caps` (size `12px`).
- Monochromatic or saturated status indicator:
  - `NUEVO`: `#93650A` background with crisp white ink.
  - `EN COCINA`: Flame orange `#B33607` background with live ticking kitchen stopwatch.
  - `LISTO`: Deep bottle green `#1F4A38`.
  - `ENTREGADO`: Muted ash tone `#6B5D4F`.

### 4. Input Fields (Carga de Productos & Precios)
- Background `#FAF6EE` (Papel) or `#1C1712` (Plancha).
- Flat bottom border (`2px solid #241B14` in Papel; `2px solid rgba(241, 235, 221, 0.2)` in Plancha). Focused state turns into solid `#1F4A38` or `#F0A04B`.
- Number pads and currency inputs automatically prefill Tucumán locale currency formatting: `$ [0.000]`.

### 5. Kitchen Expediter Audio/Visual Cue (Timbre de Salida)
- Flash notification bar using top-edge amber flicker across the display when a delivery rider arrives or a new PedidosYa/WhatsApp comanda drops into the queue.
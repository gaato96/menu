---
name: Plancha & Papel
colors:
  surface: '#151311'
  surface-dim: '#151311'
  surface-bright: '#3c3936'
  surface-container-lowest: '#100e0c'
  surface-container-low: '#1d1b19'
  surface-container: '#221f1d'
  surface-container-high: '#2c2927'
  surface-container-highest: '#373432'
  on-surface: '#e8e1dd'
  on-surface-variant: '#c0c8c2'
  inverse-surface: '#e8e1dd'
  inverse-on-surface: '#33302d'
  outline: '#8b938d'
  outline-variant: '#414944'
  surface-tint: '#a3d1b9'
  primary: '#a3d1b9'
  on-primary: '#093827'
  primary-container: '#1f4a38'
  on-primary-container: '#8cb9a2'
  inverse-primary: '#3c6753'
  secondary: '#ffb871'
  on-secondary: '#4a2800'
  secondary-container: '#995900'
  on-secondary-container: '#ffe3cc'
  tertiary: '#ffb692'
  on-tertiary: '#552000'
  tertiary-container: '#722d00'
  on-tertiary-container: '#fb945e'
  error: '#ffb4ab'
  on-error: '#690005'
  error-container: '#93000a'
  on-error-container: '#ffdad6'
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
  background: '#151311'
  on-background: '#e8e1dd'
  surface-variant: '#373432'
typography:
  headline-xl:
    fontFamily: Anton
    fontSize: 56px
    fontWeight: '400'
    lineHeight: 60px
    letterSpacing: -0.01em
  headline-xl-mobile:
    fontFamily: Anton
    fontSize: 36px
    fontWeight: '400'
    lineHeight: 40px
    letterSpacing: -0.01em
  headline-lg:
    fontFamily: Anton
    fontSize: 40px
    fontWeight: '400'
    lineHeight: 44px
    letterSpacing: -0.01em
  headline-lg-mobile:
    fontFamily: Anton
    fontSize: 28px
    fontWeight: '400'
    lineHeight: 32px
    letterSpacing: -0.01em
  headline-md:
    fontFamily: Anton
    fontSize: 28px
    fontWeight: '400'
    lineHeight: 32px
    letterSpacing: 0em
  headline-sm:
    fontFamily: Anton
    fontSize: 20px
    fontWeight: '400'
    lineHeight: 24px
    letterSpacing: 0.02em
  body-lg:
    fontFamily: Geist
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-md:
    fontFamily: Geist
    fontSize: 15px
    fontWeight: '400'
    lineHeight: 22px
  body-sm:
    fontFamily: Geist
    fontSize: 13px
    fontWeight: '400'
    lineHeight: 18px
  label-lg:
    fontFamily: Geist
    fontSize: 14px
    fontWeight: '600'
    lineHeight: 20px
  label-md:
    fontFamily: Geist
    fontSize: 12px
    fontWeight: '600'
    lineHeight: 16px
  data-mono-lg:
    fontFamily: JetBrains Mono
    fontSize: 18px
    fontWeight: '600'
    lineHeight: 22px
  data-mono-md:
    fontFamily: JetBrains Mono
    fontSize: 14px
    fontWeight: '500'
    lineHeight: 18px
  data-mono-sm:
    fontFamily: JetBrains Mono
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 16px
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  gutter: 1rem
  gutter-kds: 1.5rem
  margin: 1.25rem
  margin-desktop: 2.5rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 1rem
  space-lg: 1.5rem
  space-xl: 2.5rem
---

## Brand & Style

The design system is engineered for the high-heat, high-tempo kitchen operations and gastronomic back offices of Tucumán, Argentina (burger joints, pizzerías, delivery hubs). Its visual philosophy bridges two worlds: the physical artifact of the printed kitchen receipt (la comanda) and the heavy cast-iron grill surface (la plancha caliente). 

The emotional response must be visceral, utilitarian, and dependable: grease-resistant, sharp, pragmatic, and immediate. It speaks the authentic cadence of Argentine kitchen service—urgent, focused, and decisive.

### Aesthetic Mode & Stylistic Framework
- **Tactile Pragmatism & Industrial Warmth:** Reject corporate blue SaaS clichés and generic glassmorphism. Surfaces emulate dense thermal paper stock, raw cast iron, and glowing embers.
- **Dual Visual Modes:**
  - **Papel (Day / Back Office):** Warm cream thermal paper surfaces, dense carbon ink typography, bottle-green operational controls, and ember ink highlights. Designed for inventory, analytics, menu setup, and daylight administration.
  - **Plancha (Night / Live KDS & Kitchen Dispatch):** Deep cast-iron black (#100E0C) with soot-brown structural tiers, calibrated for grease-splattered monitors, low-light kitchen lines, and peripheral visibility under pressure. Live ticket cards strike forward in luminous cream thermal paper (#FAF6EE) with dark carbon ink for maximum contrast against the iron background.
- **Physical Receipt Motifs:**
  - Zigzag zig-cut borders (dientes de ticket) along the bottom edge of pending orders.
  - Circular feed punch notches (muescas laterales) alongside dotted perforation dividing lines (`border-style: dashed`).
  - Subtle thermal film grain on dark slate surfaces.
  - Ember pulse glow (`#F0A04B`) for urgent action states, pending deliveries, and incoming kitchen tickets.
- **Voice & Tone:**
  - Argentine Rioplatense regional dialect with natural kitchen voseo (*cargá, confirmá, mirá, despachá, sacá*).
  - Argentine peso currency formatting strictly applied: `$12.400` (period as thousand separator, no unnecessary decimals).
  - Zero stock photography, zero emojis, zero neon purple gradients. Pure gastronomic utility.

## Colors

The palette directly models real kitchen materials: carbon ink, unbleached receipt paper, seasoned steel, and live cooking embers.

### Dual Surface Token Architecture

#### Papel Mode (Back Office & Administration)
- **Canvas Base:** `#F1EBDD` (Warm unbleached cream)
- **Surface Card:** `#FAF6EE` (Clean thermal receipt stock)
- **Ink Primary:** `#241B14` (Dense carbon print)
- **Ink Muted:** `#6B5D4F` (Secondary descriptors, metadata, inactive items)
- **Ink Line:** `#DED2BD` (Dotted comanda tear lines, subtle structural dividers)
- **Primary Control:** `#1F4A38` (Deep bottle green)
- **Attention Accent:** `#8A3D0C` (Ember ink stamp for critical office warnings)

#### Plancha Mode (Live Service & Kitchen Display System - Default Engine)
- **Canvas Base:** `#100E0C` (Seasoned cast-iron soot)
- **Plancha Surface:** `#1C1712` (Recessed navigation & background panels)
- **Plancha Raised:** `#2A221B` (Interactive cards, kitchen order staging bins)
- **Plancha Line:** `rgba(241, 235, 221, 0.10)` (Faint grill-line separation)
- **Live Ticket Surface:** `#FAF6EE` with Ink `#241B14` (Physical paper tickets that cut through dark room glare)
- **Ember Pulse (Live Attention):** `#F0A04B` (Glowing grill ember for incoming orders, delayed timers, and audio-visual flashes)

### Functional Status Tokens
Strict status colors calibrated to ensure distinct identification across grease, distance, and kitchen smoke:
- **Nuevo (New):** `#93650A` (Warm brass)
- **Confirmado (Confirmed):** `#2A5C8A` (Deep prep blue)
- **En Cocina (Cooking / On Grill):** `#B33607` (Sear flame red-orange)
- **Listo / En Camino (Ready / Out for Delivery):** `#1F4A38` (Bottle green)
- **Entregado (Delivered / Archived):** `#6B5D4F` (Cold ash gray-brown)
- **Cancelado (Canceled / Rejected):** `#8C2F3C` (Oxblood red)

## Typography

Typography functions as signage in this design system. It is bold, high-density, and uncompromisingly legible from 3 meters away on a wall-mounted touch screen or greasy tablet.

### Type Hierarchy Rules
- **Display & Section Rótulos (Anton):** Always rendered in uppercase (`text-transform: uppercase`) with tight negative tracking (`-0.01em`). Evokes rotisserie boards, delivery order stencils, and bold butcher counter placards. Never use for body paragraphs.
- **Interface & Operational Text (Geist):** Clean, crisp, neutral grotesque optimized for legibility at 15px and 16px. Handles complex kitchen item notes (*"Sin cebolla, bien cocida, salsa tártara aparte"*).
- **Kitchen Data & Metric Tokens (JetBrains Mono):** Reserved strictly for quantitative operational data:
  - Currency prices: `$12.400`, `$4.850`
  - Comanda serial numbers: `#0148`, `#0892`
  - Multipliers & counts: `2×`, `1×`, `4×`
  - Kitchen timers & clock: `21:34`, `+14m`, `03:22`
- **Prohibited Typefaces:** Inter, Roboto, and all serif fonts are banned to preserve the industrial receipt character.

## Layout & Spacing

The layout adapts between administrative back-office desktops, POS cashier tablets, and high-visibility horizontal Kitchen Display System (KDS) stations.

### Grid & Density Models
- **KDS Live Line View:** Horizontal lane model with fixed-width ticket lanes (320px to 380px) and vertical scrolling within lanes. Gutters remain fixed at `gutter-kds` (`1.5rem`) to maintain separation under heat-lamp glare.
- **Back Office Administration:** Fluid 12-column grid system with 16px gutters on mobile scaling to 24px on desktop. Margins adjust from `1.25rem` on mobile to `2.5rem` on 1440px displays.
- **Touch-Target Safe Areas:** Every button, action pill, and ticket bump trigger has a minimum interactive touch boundary of 48px × 48px to accommodate wet or gloved hands.

## Elevation & Depth

Rather than conventional drop-shadows or translucent frosted glass, the design system constructs depth through tactile physical contrast: paper sheets resting on raw iron plates.

### Structural Depth Architecture
- **Layer 0 (Base Plancha):** `#100E0C` matte iron surface with optional CSS SVG noise overlay (opacity 0.03) mimicking cast-iron grain.
- **Layer 1 (Recessed Well):** `#1C1712` container tiers with crisp `1px solid rgba(241, 235, 221, 0.10)` borders for navigation rails and table status columns.
- **Layer 2 (Raised Ticket Staging):** `#2A221B` card containers for queued items.
- **Layer 3 (Live Active Ticket - Paper Strike):** `#FAF6EE` stark unbleached cream paper. It sits physically elevated over the iron background with a tight, directional carbon shadow: `0 4px 16px rgba(0, 0, 0, 0.55), 0 1px 2px rgba(0, 0, 0, 0.8)`.
- **Ember Flare Elevation:** Urgent tickets and unacknowledged kitchen items utilize an ambient outward glow: `box-shadow: 0 0 0 2px #F0A04B, 0 0 24px rgba(240, 160, 75, 0.35)`.
- **Papel Mode Elevation:** Flat tactile layering. Depth is communicated strictly via 1px dashed or solid lines (`#DED2BD`) and crisp `#FAF6EE` cards on `#F1EBDD` canvas, avoiding heavy dark drop-shadows.

## Shapes

The geometry balances modern software ergonomics with physical paper fabrication.

### Radius Scale
- **Cards, Panels & Modal Containers:** `14px` border radius (`rounded-lg` equivalent in scale tokens). Softens the dense layout without feeling rounded or childish.
- **Buttons, Form Inputs & Interactive Triggers:** `10px` border radius (`rounded-md` custom). Precise, tactile, and easily tapped on tablet terminals.
- **Status Badges & Command Chips:** `999px` (Pill shape) to contrast sharply against rectangular tickets.

### Physical Receipt Motifs
- **Ticket Edge (Diente de Sierra):** Bottom edge of active comanda tickets features a repeating CSS mask-image triangle serration (6px height, 12px pitch), simulating fresh paper torn from a kitchen thermal printer.
- **Punch Perforations:** Lateral circular notches (`width: 12px; height: 12px; border-radius: 50%`) carved into card side borders along divider lines, indicating detachable ticket portions.

## Components

### 1. La Comanda (Order Ticket Card)
- **Container:** Paper cream background (`#FAF6EE`), Ink text (`#241B14`), 14px border radius on top corners, saw-tooth serration on the bottom edge.
- **Header:** Order number in `Anton` Display (`#0148`), clock time in `JetBrains Mono` (`21:34`), and delivery channel chip (`Mostrador`, `PedidosYa`, `WhatsApp`).
- **Divider:** 1px dashed line in `#DED2BD` with half-circle punched notch cutouts on the left and right card margins.
- **Line Items:** Multipliers (`2×`) in `JetBrains Mono 600`, dish title in `Geist 600`, kitchen modifiers in `Geist 400` muted carbon (`#6B5D4F`) with red highlight for exclusions (*"SIN MAYONESA"*).
- **Footer Bump Action:** High-contrast button spanning full card width to advance state (*"A LA PLANCHA"*, *"LISTO PARA DESPACHO"*).

### 2. Buttons & Action Triggers
- **Primary Action (Avanzar / Confirmar):**
  - Background: Bottle Green (`#1F4A38`), Text: `#FAF6EE`, Radius: 10px, Font: `Geist 600`.
  - Hover / Active: Lightens to `#265C46` with an instantaneous 1px downward translation.
- **Emergency / Urgent Alert (Nuevo Pedido / Retardo):**
  - Background: Ember (`#F0A04B`), Text: `#100E0C`, Font: `Geist 700`, with an optional ember breathing keyframe animation.
- **Secondary / Utility Button:**
  - Plancha mode: `#2A221B` background with `1px solid rgba(241, 235, 221, 0.15)`, text `#F1EBDD`.
  - Papel mode: `#FAF6EE` background with `1px solid #DED2BD`, text `#241B14`.

### 3. State Chips & Status Indicators
- **Format:** Pill shape (`border-radius: 999px`), padding `4px 12px`, typography `Geist 600` 12px uppercase.
- **Visual Mapping:**
  - *Nuevo:* Background `#93650A` at 20% opacity, border `1px solid #93650A`, text `#F1EBDD`.
  - *En Cocina:* Background `#B33607` at 25% opacity, border `1px solid #B33607`, text `#F1EBDD`.
  - *Listo:* Background `#1F4A38`, text `#FAF6EE`.
  - *Cancelado:* Background `#8C2F3C` at 20% opacity, border `1px solid #8C2F3C`, text `#F1EBDD`.

### 4. Input Fields & Search Bars
- **Container:** 10px radius, height 48px for effortless touch interactions.
- **Plancha Mode:** Background `#1C1712`, border `1px solid rgba(241, 235, 221, 0.15)`, text `#FAF6EE`, placeholder `#6B5D4F`. Focused border transitions to Ember `#F0A04B`.
- **Papel Mode:** Background `#FAF6EE`, border `1px solid #DED2BD`, text `#241B14`, placeholder `#6B5D4F`. Focused border transitions to Bottle Green `#1F4A38`.

### 5. Checkboxes, Toggles & Kitchen Modifiers
- **Checkboxes:** 22px × 22px square with 6px border radius. Unchecked state uses a 2px border in `#6B5D4F`. Checked state fills with Bottle Green `#1F4A38` bearing a thick unbleached cream checkmark.
- **Ingredient Exclusion Switch:** Red-tinted oxblood background (`#8C2F3C`) when toggled off to warn cooks of allergies and exclusions.

### 6. Kitchen Display Timer Badges
- **Component:** Fixed-width mono time tracker embedded in comanda headers.
- **Thresholds:**
  - Normal (< 15 min): Neutral Ink Muted (`#6B5D4F`).
  - Warning (15-25 min): Brass (`#93650A`).
  - Critical (> 25 min): Sear Flame Red (`#B33607`) with pulsating ember ring.
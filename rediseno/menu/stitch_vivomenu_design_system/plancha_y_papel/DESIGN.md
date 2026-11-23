---
name: Plancha y Papel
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
  on-surface-variant: '#d8c3b2'
  inverse-surface: '#e8e1dd'
  inverse-on-surface: '#33302d'
  outline: '#a08d7e'
  outline-variant: '#534437'
  surface-tint: '#ffb871'
  primary: '#ffc185'
  on-primary: '#4a2800'
  primary-container: '#f0a04b'
  on-primary-container: '#663900'
  inverse-primary: '#8b5000'
  secondary: '#a3d1b9'
  on-secondary: '#093827'
  secondary-container: '#244f3c'
  on-secondary-container: '#92bfa8'
  tertiary: '#ffbe9f'
  on-tertiary: '#552000'
  tertiary-container: '#fe9760'
  on-tertiary-container: '#742f00'
  error: '#ffb4ab'
  on-error: '#690005'
  error-container: '#93000a'
  on-error-container: '#ffdad6'
  primary-fixed: '#ffdcbe'
  primary-fixed-dim: '#ffb871'
  on-primary-fixed: '#2d1600'
  on-primary-fixed-variant: '#6a3c00'
  secondary-fixed: '#beedd4'
  secondary-fixed-dim: '#a3d1b9'
  on-secondary-fixed: '#002114'
  on-secondary-fixed-variant: '#244f3c'
  tertiary-fixed: '#ffdbcb'
  tertiary-fixed-dim: '#ffb692'
  on-tertiary-fixed: '#341100'
  on-tertiary-fixed-variant: '#793100'
  background: '#151311'
  on-background: '#e8e1dd'
  surface-variant: '#373432'
typography:
  display-lg:
    fontFamily: Anton
    fontSize: 56px
    fontWeight: '800'
    lineHeight: 56px
    letterSpacing: -0.01em
  display-lg-mobile:
    fontFamily: Anton
    fontSize: 36px
    fontWeight: '800'
    lineHeight: 38px
    letterSpacing: -0.01em
  headline-lg:
    fontFamily: Anton
    fontSize: 32px
    fontWeight: '800'
    lineHeight: 36px
    letterSpacing: -0.01em
  headline-md:
    fontFamily: Anton
    fontSize: 24px
    fontWeight: '800'
    lineHeight: 28px
    letterSpacing: -0.005em
  headline-sm:
    fontFamily: Anton
    fontSize: 20px
    fontWeight: '800'
    lineHeight: 24px
    letterSpacing: 0em
  title-md:
    fontFamily: Geist
    fontSize: 18px
    fontWeight: '600'
    lineHeight: 24px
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
  mono-order:
    fontFamily: JetBrains Mono
    fontSize: 22px
    fontWeight: '600'
    lineHeight: 26px
    letterSpacing: -0.02em
  mono-metric:
    fontFamily: JetBrains Mono
    fontSize: 16px
    fontWeight: '500'
    lineHeight: 20px
  mono-sm:
    fontFamily: JetBrains Mono
    fontSize: 13px
    fontWeight: '500'
    lineHeight: 16px
  label-caps:
    fontFamily: JetBrains Mono
    fontSize: 11px
    fontWeight: '600'
    lineHeight: 14px
    letterSpacing: 0.08em
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  gutter: 1rem
  gutter-kds: 1.25rem
  margin: 1rem
  margin-tablet: 1.5rem
  margin-desktop: 2rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 1rem
  space-lg: 1.5rem
  space-xl: 2.5rem
---

## Brand & Style

This design system is engineered for kitchen service and restaurant dispatch operations in Tucumán, Argentina (burger joints, pizzerias, dark kitchens). It bridges two tactical realities of gastronomy: the tactile authenticity of paper tickets (*el papel de comanda*) and the thermal intensity of the cookline (*el calor de la plancha*).

### Personality & Emotional Response
- **Grounded & Utilitarian:** Direct, resilient, and built for high-tempo friction. It feels like an industrial workstation, not a generic Silicon Valley SaaS.
- **Physical Heritage:** Evokes the physical restaurant ticket, carbon receipts, greaseproof kraft paper, and cast iron griddles seasoned over years.
- **Urgency without Hysteria:** Visual alerts command instant cognitive triage during rush hours without visual fatigue.

### Voice & Copywriting
- **Argentine Rioplatense / Regional Tone:** Native voseo strictly applied across instructions, tooltips, and actions (*"Cargá el pedido"*, *"Confirmá la mesa"*, *"Mandá a cocina"*, *"Imprimí el ticket"*).
- **Zero Generic Fluff:** Prohibit emoji-based statuses, ambiguous loaders, and corporate marketing speak.
- **Monetary & Numeric Integrity:** Argentine Pesos formatted with period separators for thousands and zero decimals by default (`$12.400`, `$3.850`). Time uses 24-hour kitchen notation (`21:34`). Order numbers carry fixed hashes (`#0148`). Multipliers use explicit mathematical products (`2× Doble Cheddar`).

## Colors

The color architecture is built around two operational operational modes reflecting the physical realities of the shift: **Plancha** (Dark / Kitchen Live Service) as the default operational state, and **Papel** (Light / Backoffice & Administration).

### The Dual Surfaces

#### 1. Plancha (Default Dark Mode — Line Service & Expo)
Designed for low-light, high-heat kitchen displays (KDS) and night shifts:
- **Base Canvas (`Plancha Night`):** `#100E0C`
- **Surface / Container:** `#1C1712`
- **Elevated / Active Surface:** `#2A221B`
- **Structural Outlines:** `rgba(241, 235, 221, 0.10)`
- **Key Accent (`Ember`):** `#F0A04B` — Singular, luminous ember tone for unread cues, kitchen alerts, and immediate focus.
- **Ready / Success (`Verde Botella`):** `#1F4A38` — Subdued dark bottle green for dispatches and dished items.

#### 2. Papel (Light Mode — Admin, Costing & Daytime Cashier)
Inspired by newsprint stock, thermal receipts, and carbon-copy ledger sheets:
- **Paper Canvas:** `#F1EBDD`
- **Card Surface:** `#FAF6EE`
- **Ink Primary Text:** `#241B14`
- **Ink Muted:** `#6B5D4F`
- **Hairlines & Perforations:** `#DED2BD`
- **Bottle Green Primary:** `#1F4A38` (Interactive buttons, primary commit actions)
- **Ember Ink:** `#8A3D0C` (Alerts, late tickets, and pending issues in light mode)

### Functional Order Lifecycles (KDS States)
Colors correspond strictly to ticket lifecycle steps; never reuse for generic badges:
- **Nuevo (Unacknowledged):** `#93650A` (Warm Mustard)
- **Confirmado (Queued):** `#2A5C8A` (Deep Slate Slate-Blue)
- **En Cocina (Cooking/Grilling):** `#B33607` (Blazing Iron Red)
- **Listo / En Camino (Expo/Courier):** `#1F4A38` (Bottle Green)
- **Entregado (Closed):** `#6B5D4F` (Toned Carbon Gray)
- **Cancelado (Voided):** `#8C2F3C` (Oxblood)

## Typography

The type system reflects the balance between traditional butchery/counter sign painting and precise thermal printouts:

- **Display Typography (Anton / Big Shoulders):** Rendered in tight-tracked, condensed uppercase. Mimics hand-painted fileteado counterboards, chalkboard specials, and metal-stamped prep sheets. Use strictly for order statuses, total figures, KDS lane headers, and modal titles.
- **Interface & Narrative (Geist / Schibsted Grotesk):** Clean, neutral, high-legibility geometric sans-serif tuned for screen legibility amidst kitchen grease, glancing angles, and reflection. Maintains a generous 1.5 relative line height for modified order descriptions.
- **Data & Receipt Numerics (JetBrains Mono / IBM Plex Mono):** Monospaced type controls every transactional and timed metric. Strict columnar tabular alignment ensures totals, kitchen elapsed clocks (`18:42`), quantities (`3×`), and order tags (`#0821`) never cause layout jitter when values update in real time.

## Layout & Spacing

The spatial architecture prioritizes visual density and rapid horizontal triage over decorative whitespace.

### Grid Systems
- **KDS (Kitchen Display System):** Multi-column horizontal swimlanes. On landscape POS terminals and overhead 1080p/4K kitchen screens, layouts lock to an auto-fill column system (min-width `300px`, max-width `340px`) using `gutter-kds` (20px). Tickets stack vertically inside lanes or flow horizontally by arrival timestamp.
- **Backoffice & Cashier:** A 12-column layout conforming to max screen boundaries of 1440px with responsive outer gutters scaling from 16px (mobile) to 32px (desktop).

### Spatial Hygiene
- Components prioritize `space-sm` (8px) and `space-md` (16px) internally to maximize the number of visible line items before requiring scrolling.
- Modifier notes (*"Sin cebolla"*, *"Punto jugoso"*) sit directly under item titles with zero additional paragraph separation (`space-xs` gap).

## Elevation & Depth

Visual depth is achieved through physical material hierarchy rather than deep diffused drop shadows.

### Material Stratification
1. **Plancha Line Depth:**
   - **Base Canvas (`#100E0C`):** Raw griddle iron.
   - **Ticket Base (`#1C1712`):** Grounded docket slot.
   - **In-Focus / Pinned (`#2A221B`):** Ticket elevated under inspection.
   - **Thermal Heat Cue:** Active alerts or tickets lingering past the 15-minute threshold take on an amber perimeter glow: `box-shadow: 0 0 0 1px #F0A04B, 0 4px 20px rgba(240, 160, 75, 0.20)`.

2. **Papel Ledger Depth:**
   - Soft physical card layering using paper tones (`#FAF6EE` on `#F1EBDD`).
   - Tactile boundaries are enforced with subtle fiber hairlines (`#DED2BD`) rather than software blur shadows.
   - Pressed state uses a 1px downward translation to simulate physical stamping or clipping onto a metal rail.

## Shapes

The design uses measured corner radii combined with custom physical ticket geometry:

- **Containers & Cards:** 14px outer corner radius (`rounded-lg`).
- **Interactive Controls:** 10px radius on buttons, segmented controllers, and numeric input fields (`rounded-md`).
- **Status Pills & Count Badges:** Continuous pill radius (`9999px`) for functional status indicators and item counts.

### Characteristic Motif: The Kitchen Receipt
- **Torn Bottom Edge (Borde Rasgado):** Order tickets feature an SVG-masked or CSS-generated zig-zag bottom rim, replicating paper torn from a kitchen wall printer.
- **Perforation Line (Muesca de Comanda):** Internal dividers within the card feature two symmetrical inward semicircular cutouts (`8px` radius) on the left and right card edges, connected by a dashed rule (`border-top: 1px dashed rgba(241, 235, 221, 0.20)`).

## Components

### 1. Comanda Card (The Ticket)
- **Top Header:** Order ID (`#0148`) in `mono-order`, elapsed timer badge with dynamic color shifts (standard -> warning at 12m -> ember blink at 20m), and table or delivery platform tag (*"Mesa 4"* or *"Mostrador"*).
- **Body:** Perforated line divider. List of items: quantity in high-contrast mono multiplier (`2×`), dish name in `Geist Medium`, nested exclusions and modifiers in highlighted red/amber tags (*"SIN PEPINILLOS"*).
- **Footer:** Bottom zig-zag edge with actionable button: *"MARCAR LISTO"* or swipeable full-width dispatch strip.

### 2. Buttons & Triggers
- **Primary Action (Plancha):** Ember `#F0A04B` background with `#100E0C` heavy bold text, 10px radius, active state shrinks by 1%.
- **Primary Action (Papel):** Deep Bottle Green `#1F4A38` background with Cream `#FAF6EE` typography.
- **Secondary Actions:** Transparent background with 1px border (`#DED2BD` in Papel, `rgba(241,235,221,0.15)` in Plancha).
- **Destructive / Anular:** Muted Oxblood `#8C2F3C` outline; fills solid only on confirmed hold/swipe interaction.

### 3. Status Badges
- Pill-shaped (`9999px`), 11px uppercase monospace typography (`label-caps`).
- Strict paired backgrounds and text tokens derived from the 6 order states. Example for *En Cocina*: solid `#B33607` background with `#FAF6EE` text. Example for *Confirmado*: `#2A5C8A` with white text.

### 4. Input Fields & Quick Touch Controls
- Optimized for quick finger taps on grease-resistant touchscreens: minimum touch target of 48px height.
- Numeric quantity increments feature large `+` and `-` tactile steppers flanking the monospaced number.
- Search/Filtering bar carries an internal keyboard shortcut tag (`CMD + K` or `F2`).

### 5. Table & Expedite Bar (Rail de Comandas)
- A persistent top rail representing the order heat rack.
- Displays total orders broken down by phase (`4 Nuevos`, `6 En Fuego`, `2 Listos`).
- Clicking any status filters the grid instantaneously with zero view transitions.
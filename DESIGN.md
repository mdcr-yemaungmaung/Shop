---
name: Kinetic Glass - Shop Portal
description: Enterprise restaurant operational management dashboard for Myanmar (Yangon) establishments
colors:
  primary: '#0F4C5C'
  on-primary: '#ffffff'
  primary-container: '#E0F2FE'
  on-primary-container: '#0F4C5C'
  primary-hover: '#0D3D4A'
  primary-dim: '#1E6B7E'
  secondary: '#1E293B'
  on-secondary: '#ffffff'
  secondary-container: '#F1F5F9'
  on-secondary-container: '#0B1220'
  secondary-hover: '#0B1220'
  accent: '#FFB547'
  on-accent: '#0B1220'
  accent-container: '#FEF3C7'
  on-accent-container: '#78350F'
  error: '#EF4444'
  on-error: '#ffffff'
  error-container: '#FEE2E2'
  on-error-container: '#991B1B'
  success: '#00C389'
  on-success: '#ffffff'
  success-container: '#DCFCE7'
  on-success-container: '#007A53'
  warning: '#FFB547'
  on-warning: '#0B1220'
  warning-container: '#FEF3C7'
  on-warning-container: '#78350F'
  info: '#0B1220'
  info-container: '#E0F2FE'
  surface: '#FFFFFF'
  surface-dim: '#F1F5F9'
  surface-bright: '#FFFFFF'
  surface-container-lowest: '#FFFFFF'
  surface-container-low: '#F8FAFC'
  surface-container: '#F1F5F9'
  surface-container-high: '#E2E8F0'
  surface-container-highest: '#CBD5E1'
  surface-variant: '#E2E8F0'
  surface-tint: '#0B1220'
  background: '#FFFFFF'
  on-background: '#111827'
  on-surface: '#111827'
  on-surface-variant: '#64748B'
  inverse-surface: '#0B1220'
  inverse-on-surface: '#F8FAFC'
  outline: '#94A3B8'
  outline-variant: '#E2E8F0'

  # Reservation Lifecycle Status Tokens (Basic Design §7: reservations_status)
  reservation-status-pending: '#92400E'
  reservation-status-pending-bg: 'rgba(255, 181, 71, 0.2)'
  reservation-status-pending-border: 'rgba(255, 181, 71, 0.4)'
  reservation-status-confirmed: '#007A53'
  reservation-status-confirmed-bg: 'rgba(0, 195, 137, 0.14)'
  reservation-status-confirmed-border: 'rgba(0, 195, 137, 0.4)'
  reservation-status-checked-in: '#0B1220'
  reservation-status-checked-in-bg: '#E2E8F0'
  reservation-status-checked-in-border: '#CBD5E1'
  reservation-status-completed: '#64748B'
  reservation-status-completed-bg: '#F1F5F9'
  reservation-status-completed-border: '#E2E8F0'
  reservation-status-cancelled: '#991B1B'
  reservation-status-cancelled-bg: '#FEE2E2'
  reservation-status-cancelled-border: '#FECACA'
  reservation-status-no-show: '#991B1B'
  reservation-status-no-show-bg: '#FEE2E2'
  reservation-status-no-show-border: '#FECACA'

  # Operational & Account State Tokens (Namespaced)
  account-status-active: '#007A53'
  account-status-approved: '#007A53'
  account-status-pending-review: '#715300'
  account-status-remanded: '#D97706'
  account-status-suspended: '#BA1A1A'
  account-status-closed: '#777680'
  account-status-rejected: '#93000A'
  network-status-online: '#16A34A'
  network-status-offline: '#DC2626'

typography:
  display:
    fontFamily: Outfit, Padauk, Noto Sans Myanmar, Pyidaungsu, sans-serif
    fontSize: 48px
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: -0.02em
  headline:
    fontFamily: Outfit, Padauk, Noto Sans Myanmar, Pyidaungsu, sans-serif
    fontSize: 30px
    fontWeight: 700
    lineHeight: 1.25
    letterSpacing: -0.01em
  title:
    fontFamily: Outfit, Padauk, Noto Sans Myanmar, Pyidaungsu, sans-serif
    fontSize: 20px
    fontWeight: 600
    lineHeight: 1.3
  body:
    fontFamily: Inter, Padauk, Noto Sans Myanmar, Pyidaungsu, sans-serif
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: Inter, sans-serif
    fontSize: 12px
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: 0.05em
rounded:
  xs: 4px
  sm: 6px
  md: 8px
  lg: 12px
  xl: 16px
  2xl: 24px
  full: 9999px
spacing:
  0: 0px
  1: 4px
  2: 8px
  3: 12px
  4: 16px
  5: 20px
  6: 24px
  8: 32px
  10: 40px
  12: 48px
  16: 64px
components:
  button-primary:
    backgroundColor: '{colors.primary}'
    textColor: '{colors.on-primary}'
    rounded: '{rounded.full}'
    padding: '10px 22px'
    minHeight: '44px'
  button-secondary:
    backgroundColor: '{colors.surface}'
    textColor: '{colors.primary}'
    rounded: '{rounded.full}'
    padding: '10px 22px'
    minHeight: '44px'
  button-danger:
    backgroundColor: '{colors.error}'
    textColor: '{colors.on-error}'
    rounded: '{rounded.full}'
    padding: '10px 22px'
    minHeight: '44px'
  card:
    backgroundColor: '{colors.surface}'
    rounded: '{rounded.lg}'
    padding: '24px'
  input:
    backgroundColor: '{colors.surface}'
    textColor: '{colors.on-surface}'
    rounded: '{rounded.full}'
    padding: '0 18px'
    minHeight: '44px'
  textarea:
    backgroundColor: '{colors.surface}'
    textColor: '{colors.on-surface}'
    rounded: '{rounded.xl}'
    padding: '12px 16px'
    minHeight: '100px'
---

# Design System: Kinetic Glass - Shop Portal

## 1. Overview & Operating Context

**Creative North Star: "The Kinetic Deep Petrol & Amber Floor Engine"**

The EzBookNow **Shop Portal** design system defines the authoritative shared UI rules for restaurant store operations across Yangon, Myanmar. It operates under **Operate Mode**: an environment requiring rapid task completion, scan-optimized information density, absolute optical clarity, and robust error resilience under peak dinner rush conditions.

**Authoritative Pillars:**
- **Authoritative Deep Petrol & Slate Core**: Primary Deep Petrol Teal (`#0F4C5C`) and Slate (`#1E293B`) establish immediate visual hierarchy and eye-level contrast.
- **Warm Amber Operational Highlights**: Gold/Amber (`#FFB547`) serves as the active signal for attention-demanding items, warnings, and pending actions without causing alarm.
- **Continuous Responsive Geometry**: Seamlessly scales from single-handed handheld mobile smartphones (`360px–767px`) to host station tablets (`768px–1023px`) and wide management desktop screens (`1440px+`).
- **Hit Area vs Visible Size Separation**: Strict mandate of a minimum $\ge 44\times 44\text{px}$ mobile interactive hit area, regardless of whether a visible control is styled compactly.
- **Strict Vector SVG Standard**: Exclusively utilizes the verified 135-icon `Components.icon()` registry (Lucide SVG); completely prohibits raw Unicode emojis, icon fonts, and unmapped icon strings.
- **Myanmar Unicode Typographic Safety**: Strictly enforces a minimum line-height of $\ge 1.55$ on all body copy, table cells, form inputs, and helper messages to prevent subscript/superscript diacritic clipping.

---

## 2. Color System & Semantic Token Architecture

All color rules are bound to the CSS custom properties in `:root` of `css/design-system.css`. Hardcoded hex codes in UI markup are strictly prohibited.

### 2.1 Core Palette
- **Primary (Deep Petrol Teal) (`--color-primary`)** (`#0F4C5C`): Core brand anchor, primary action buttons (`.btn-primary`), active states, high-contrast brand highlights.
- **Primary Hover (`--color-primary-hover`)** (`#0D3D4A`): Hover state for primary interactive elements.
- **Primary Container (`--color-primary-container`)** (`#E0F2FE`): Muted petrol-blue container background.
- **Secondary (Slate) (`--color-secondary`)** (`#1E293B`): Secondary buttons, navigation items, dark badge text.
- **Accent (Warm Amber) (`--color-accent`)** (`#FFB547`): Rating stars, operational highlights, active switches, warning badges.
- **Accent Container (`--color-accent-container`)** (`#FEF3C7`): Warm cream background for notices and callout banners.
- **Success (Emerald Mint) (`--color-success`)** (`#00C389`): Confirmed bookings, approved listings, positive metric indicators.
- **Error (Crimson Red) (`--color-error`)** (`#EF4444`): Destructive CTAs, cancelled bookings, system lockout banners, validation failures.

### 2.2 Surfaces & Neutrals
- **Background (`--color-bg`)** (`#F8FAFC`): Glare-free, cool-slate canvas background.
- **Surface (`--color-surface`)** (`#FFFFFF`): Pure white for cards, sheets, tables, and dialog containers.
- **Surface Dim (`--color-surface-dim`)** (`#F1F5F9`): Inset container backgrounds and table row zebra striping.
- **Surface Container High (`--color-surface-container-high`)** (`#E2E8F0`): Card borders, table headers, and dividers.
- **On-Surface (`--color-on-surface`)** (`#111827`): Deep charcoal for primary text reading.
- **On-Surface Variant (`--color-on-surface-variant`)** (`#64748B`): Muted slate for metadata, timestamps, and secondary captions.
- **Outline (`--color-outline`)** (`#94A3B8`): Neutral control borders and inactive icons.
- **Outline Variant (`--color-outline-variant`)** (`#E2E8F0`): Subtle hairline dividers and grid lines.

---

## 3. Semantic Status Domains (Separation of Concerns)

To maintain database and operational integrity, statuses are strictly separated into independent semantic domains. Operational or account lifecycle states must **never** be conflated with customer reservation statuses.

### 3.1 Domain A: Reservation Lifecycle Statuses (Basic Design §7: `reservations_status`)
Exclusively represents customer booking records in `shopReservations` and `reservations`:

| Status Key | Semantic Badge Class | Text Color | Background Color | Border Color | Meaning / Lifecycle Note |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `pending` | `.badge--pending` | `#92400E` | `rgba(255, 181, 71, 0.2)` | `rgba(255, 181, 71, 0.4)` | Awaiting manual shop confirmation (`auto_confirm=FALSE`). |
| `confirmed` | `.badge--confirmed` | `#007A53` | `rgba(0, 195, 137, 0.14)` | `rgba(0, 195, 137, 0.4)` | Reservation confirmed; reminder and seating candidate. |
| `checked_in` | `.badge--checked-in` | `#0B1220` | `#E2E8F0` | `#CBD5E1` | Guests arrived and currently seated at table. |
| `completed` | `.badge--completed` *(canonical)* | `#64748B` | `#F1F5F9` | `#E2E8F0` | Guest dining finished. **Must never use green.** |
| `cancelled` | `.badge--cancelled` | `#991B1B` | `#FEE2E2` | `#FECACA` | Cancelled by customer or shop prior to arrival. |
| `no_show` | `.badge--no-show` | `#991B1B` | `#FEE2E2` | `#FECACA` | Customer failed to arrive; subject to BAT-12 review. |

*Implementation Note*: The canonical design-system badge class for completed reservations is `.badge--completed`. Where legacy prototype code references `.badge--expired`, it is retained strictly as a compatibility alias (see Section 8: Implementation Drift).

### 3.2 Domain B: Shop Account & Onboarding Lifecycle States
Exclusively represents restaurant tenant onboarding and platform compliance in `shops.status`:
- `pending_review` (စိစစ်ဆဲ): Initial registration submitted, awaiting operator review.
- `approved` (အတည်ပြုပြီး): Application verified; shop in onboarding preparation (3 gatekeepers).
- `active` (ဖွင့်လှစ်ပြသနေသည်): Publicly listed and accepting live customer bookings on U-02.
- `remanded` (ပြန်လည်ပြင်ဆင်ရန်): Document deficiency identified by operator; resubmission active (FL-04).
- `suspended` (ရပ်ဆိုင်းထားသည်): Store temporarily locked due to expired compliance or violation.
- `closed` (ပိတ်သိမ်းဆဲ): Store permanent closure process underway.
- `rejected` (ပယ်ချခံရသည်): Store registration declined by operator.

### 3.3 Domain C: Operational Network States
Exclusively represents client connectivity status in local storage (`s09_offline`):
- `online`: Connected to server; real-time Supabase push stream and bi-directional sync active.
- `offline`: Network disconnected; bookings queued locally in IndexedDB / localStorage.

---

## 4. Continuous Breakpoints & Universal Layout Grid

Rather than arbitrary isolated breakpoints, the layout responds across continuous ranges. Every layout must be defensive against horizontal scrolling at any viewport width down to 360px.

### 4.1 Continuous Range Architecture

| Range Name | Width Boundary | Operational Context | Primary UX Adaptation |
| :--- | :--- | :--- | :--- |
| **Compact / Mobile** | `360px` to `767px` | Handheld floor staff mobile devices | Single-column stacks, full-width card lists, bottom navigation, minimum 44×44px hit areas, modal bottom sheets. |
| **Tablet** | `768px` to `1023px` | Host station tablet stands | 2-column dashboard grids, compact collapsible sidebar, dense table rows (48px), master-detail drawers. |
| **Laptop** | `1024px` to `1439px` | Store manager office laptop | Persistent 260px sidebar navigation, high-density table rows (38px–42px), sticky filter toolbars, centered modal dialogs. |
| **Desktop Wide** | `1440px and above` | Management multi-window display | Multi-column booking ledgers, expanded timeline calendars, 100% full-fluid content shell (`.shop-layout .admin-content__inner`, 24px horizontal gutter). |

### 4.2 Functional Sub-Breakpoints (Allowed Refinements)
Within the 4 continuous ranges above, narrow-scope component layout refinements are permitted for targeted grids and overflow prevention: `480px` (narrow smartphone single-column grids), `540px` (compact card rows), `900px` (split-pane transition), and `1100px` / `1200px` (dense multi-column ledger/panel adaptation). Legacy `640px` / `800px` breakpoints are retired in favor of `767px` / `768px`.

### 4.3 Mandatory Verification Widths
All screens must be verified and render without overflow at these 7 discrete widths:
1. `360px` (Compact Mobile Floor)
2. `430px` (Modern Large Smartphone)
3. `768px` (Portrait Tablet)
4. `834px` (Standard iPad Pro 11")
5. `1024px` (Landscape Tablet / Small Laptop)
6. `1280px` (Standard Laptop)
7. `1440px` (Desktop Wide)

---

## 5. Master Typography Scale & Localization Rules

### 5.1 Font Stack Hierarchy
- **Headline Font (`--font-headline`)**: `Outfit`, `Padauk`, `Noto Sans Myanmar`, `Pyidaungsu`, sans-serif
- **Body & UI Font (`--font-body`)**: `Inter`, `Padauk`, `Noto Sans Myanmar`, `Pyidaungsu`, sans-serif
- **Monospace / Numerical Data**: `JetBrains Mono`, `Fira Code`, monospace (`font-variant-numeric: tabular-nums`)

### 5.2 Responsive Typographic Scale

| Role | Class / Tag | Desktop ($\ge 1024\text{px}$) | Tablet ($768\text{px}–1023\text{px}$) | Mobile ($360\text{px}–767\text{px}$) | Weight | Line Height |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Display Metric** | `.text-display`, KPI values | 32px / 48px | 28px / 36px | 24px / 32px | 700 | 1.20 |
| **Page Title** | `h1`, `.text-h1` | 30px | 26px | 22px | 700 | 1.25–1.35 |
| **Section Header** | `h2`, `.text-h2` | 20px | 19px | 17px | 600 | 1.30–1.40 |
| **Subsection Header** | `h3`, `.text-h3` | 16px | 15px | 15px | 600 | 1.35–1.45 |
| **Body Standard** | `p`, `body`, `.text-body-md` | 16px | 16px | 15px | 400 | **1.55 min** |
| **Body Small** | `.text-body-sm` | 14px | 14px | 13.5px | 400 | **1.55 min** |
| **Label / Caption** | `.text-label-sm`, form labels | 12px | 12px | 12px | 600 | 1.20–1.40 |

### 5.3 Localization Safety Mandates
1. **The Myanmar Safe Line-Height Rule**: Body copy, table cells, form labels, and alerts must **never drop below `line-height: 1.55`**. Myanmar vowel marks (`ြ`, `ှ`, `ု`, `ူ`, `့`) will suffer vertical clipping under Latin-standard line heights (`1.2–1.3`).
2. **The Tabular Number Rule**: Numerical data (booking IDs, party sizes, clock times, MMK prices, phone numbers) must strictly declare `font-variant-numeric: tabular-nums` to ensure exact column vertical alignment.

---

## 6. Interactive Component Specifications

### 6.1 Buttons (`.btn`)
- **Base Geometry**: `font-family: var(--font-body); font-weight: 600; border-radius: var(--radius-full); transition: all 150ms ease-out; box-sizing: border-box;`
- **Hit Area vs Visible Size Mandate**:
  - On mobile (`< 768px`), all buttons must provide a minimum **$44\times 44\text{px}$ interactive touch hit area**.
  - Visible compact buttons (`.btn-sm`, 36px visual height) on mobile must utilize a pseudo-element (`::after { content: ''; position: absolute; inset: -4px; }`) or container padding to satisfy the 44px touch floor.
  - Compact 36px controls without touch expansion are restricted exclusively to pointer-based, high-density desktop/laptop layouts ($\ge 1024\text{px}$).
- **Variants**:
  - `.btn-primary`: Background `var(--color-primary)` (`#0F4C5C`), Text `var(--color-on-primary)` (`#FFFFFF`). Hover: `var(--color-primary-hover)` (`#0D3D4A`). Active: `transform: scale(0.97)`.
  - `.btn-secondary`: Background `var(--color-surface)` (`#FFFFFF`), Text `var(--color-primary)`, Border `1.5px solid var(--color-primary)`. Hover: Background `var(--color-primary)`, Text `var(--color-on-primary)`.
  - `.btn-outline`: Background `transparent`, Text `var(--color-on-surface)`, Border `1.5px solid var(--color-outline-variant)`. Hover: Background `#F1F5F9`.
  - `.btn-ghost`: Background `transparent`, Text `var(--color-on-surface-variant)`. Hover: Background `var(--color-surface-container-low)`.
  - `.btn-danger`: Background `var(--color-error)` (`#EF4444`), Text `#FFFFFF`. Requires confirmation modal before destructive execution.
- **States**: `default`, `hover`, `active` (scale 0.97), `focus-visible` (3px ring `rgba(11, 18, 32, 0.15)`), `disabled` (`opacity: 0.45; cursor: not-allowed; pointer-events: none`).

### 6.2 Form Controls (`.form-input`, `.form-select`, `.form-textarea`, `.toggle`)
- **Dimensions**:
  - Standard Height: `44px` (satisfies mobile touch floor directly).
  - Compact Height (`.form-input-sm`): `36px` (pointer-based high-density desktop layouts only).
  - Padding: `0 18px` (`.form-input`, `.form-select`), `12px 16px` (`.form-textarea`).
  - Border: `1px solid var(--color-outline-variant)` (`#E2E8F0`).
  - Border Radius: `var(--radius-full)` (`9999px`) for `.form-input` and `.form-select` (matching YAML frontmatter `components.input.rounded`), and `var(--radius-xl)` (`16px`) for `.form-textarea`.
  - Background: `#FFFFFF`.
- **States**:
  - `default`: Clean slate hairline border `#E2E8F0`.
  - `hover`: Border `#94A3B8`.
  - `focus`: Border `var(--color-primary)` (`#0F4C5C`), `box-shadow: 0 0 0 3px rgba(15, 76, 92, 0.12); outline: none;`.
  - `error`: Border `var(--color-error)` (`#EF4444`), `box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.12);`. Accompanied by inline error text below input (`font-size: 11.5px; color: var(--color-error)`).
  - `disabled` / `readonly`: Background `var(--color-surface-dim)` (`#F1F5F9`), Color `#64748B`, Border `#E2E8F0`, `cursor: not-allowed`.
- **Toggle Switch (`.toggle`)**:
  - Pill track: `44×24px` with `18px` circular knob. Checked state fills track with `var(--color-secondary)` (`#1E293B`).

### 6.3 Data Tables (`.data-table`, `.data-table-responsive`, `.data-card-list`)
Data tables display high-density operational information. Responsive handling on small screens must follow one of two mutually exclusive strategies based on task requirements:

#### Responsive Strategy A: Card Collapse (`.data-card-list`) — *Default for Operations*
- **Application**: Default strategy for independently actionable records (e.g. S-02 reservation ledger, review queue, customer list).
- **Behavior**: On viewports `< 768px`, table rows collapse entirely into stacked touch-friendly cards. Each card displays guest name, time badge, table assignment, and a primary action trigger without horizontal scrolling.

#### Responsive Strategy B: Horizontal Scrolling (`.data-table-responsive`) — *Opt-in for Comparison*
- **Application**: Strictly reserved for comparison tables where column alignment must be preserved across rows (e.g. financial ledgers, audit logs, shift hour rosters).
- **Behavior**: The table retains its multi-column structure inside an accessible scroll container (`overflow-x: auto; -webkit-overflow-scrolling: touch;`). Optional sticky freeze-column locks record ID or name on the left.
- **Mutual Exclusivity**: A table must never apply both card collapse and horizontal scrolling at the same viewport.

#### Shared Table Anatomy:
- Header Row: Background `var(--color-surface-container-low)` (`#F8FAFC`), Text `11.5px font-weight: 600; color: var(--color-on-surface-variant)`.
- Row Height: `38px–42px` (desktop compact) / `48px` (tablet touch).
- Zebra Striping: Alternating rows utilize `#F8FAFC` on hover.
- Cell Padding: `10px 16px`.

### 6.4 KPI Metric Cards (`.kpi-card`)
- **Static Metric Integrity Mandate**: Static KPI cards (e.g. Today's Bookings, Completed, Cancelled, No-Shows) represent point-in-time database metrics and **must never feature live pulse dots or imply live streaming**. Real-time SSE live pulse dots are restricted strictly to authenticated live stream connection indicators in page headers.
- **Card Anatomy**:
  - Container: Base card (`.card`), white surface, `1px solid #E2E8F0`, `border-radius: var(--radius-lg)` (12px), `padding: 20px 24px`.
  - Top Indicator Strip: `3px` solid border-top:
    - Primary Metric (`.kpi-card--primary`): Border-top `var(--color-primary)` (`#0F4C5C`)
    - Success Metric (`.kpi-card--success`): Border-top `var(--color-success)` (`#00C389`)
    - Warning Metric (`.kpi-card--warning`): Border-top `var(--color-warning)` (`#FFB547`)
    - Error / No-Show (`.kpi-card--error`): Border-top `var(--color-error)` (`#EF4444`)
  - Title: `font-size: 12px; font-weight: 600; color: var(--color-on-surface-variant);`
  - Value Metric: `font-family: var(--font-headline); font-size: 32px; font-weight: 700; color: var(--color-primary); font-variant-numeric: tabular-nums;`
  - Subtitle / Trend Badge: Delta chip indicating trend (`up`, `down`, `stable`).

### 6.5 Toast & Alert Notification System

#### Toast Notifications (`.toast`, `.toast-container`)
- **Viewport Positioning**:
  - Desktop / Laptop ($\ge 1024\text{px}$): Fixed top-right (`top: 20px; right: 20px; z-index: 10000;`).
  - Mobile / Tablet ($< 1024\text{px}$): Fixed top-center (`top: 16px; left: 16px; right: 16px; width: auto;`).
- **Differentiated Duration & Persistence Rules**:
  - **Success (`.toast--success`)**: Auto-dismisses after **`4000ms`**.
  - **Information (`.toast--info`)**: Auto-dismisses after **`4000ms`**.
  - **Warning (`.toast--warning`)**: Extended duration of **`6000ms–8000ms`** to allow operators sufficient reading time.
  - **Error (`.toast--error`)**: **Persistent** until explicitly dismissed by user. Errors requiring recovery or corrective user action must never disappear automatically.
- **Interaction & Accessibility Mandates**:
  - **Timer Pause**: Auto-dismiss timer must automatically pause when pointer hovers over the toast or keyboard focus is inside it.
  - **Accessible Close Control**: Every toast must include an explicit dismiss button (`<button aria-label="Close">`) with a visible `x` icon.
  - **Animation**: Smooth entry slide and fade (200ms ease-out).

#### Operational Page Banners (`.s01-status-alert`, `.alert-banner`)
- Persistent operational states (account remanded, shop suspended, offline mode, rejected onboarding) must **never** be implemented as auto-dismiss toasts. They are rendered as permanent, inline page-level warning cards at the top of the view.

---

## 7. Iconography & SVG Standards

### 7.1 Mandatory Vector Lucide SVG Standard
Interface icons must strictly use crisp vector SVGs via `Components.icon('name', size)`. The use of raw Unicode emojis (`🍛`, `🍲`, `🔥`, `✨`, `🍽️`, `✓`, `⚠`, `🔴`, `🟢`) or third-party icon fonts in UI code is strictly prohibited.

### 7.2 Verified Icon Registry (Exact 135 Supported Icons)
Only the following 135 icon identifiers are implemented in `Components.icon()` (`shared/js/components.js`):

```
accessibility, activity, alertCircle, alertOctagon, alertTriangle, armchair,
arrowLeft, arrowRight, award, barChart, bell, blueprint, bookOpen, building,
calendar, car, check, checkCircle, checkCircle2, checkSquare, chevronDown,
chevronLeft, chevronRight, chevronUp, circle, clipboard, clock, coffee, columns,
copy, creditCard, deck, dollarSign, doorClosed, doorFront, download, edit, edit2,
externalLink, eye, eyeOff, facebook, fileText, filter, fish, flame, flower,
gitCommit, globe, grid, hash, heart, heartFilled, history, home, image, info,
key, layers, layout, layoutGrid, leaf, link, list, lock, logout, mail, map,
mapPin, meetingRoom, megaphone, menu, messageCircle, messageSquare, mic, minus,
moreHorizontal, moreVertical, music, palette, pauseCircle, pawPrint, phone,
pieChart, plus, printer, qrCode, refresh, refreshCw, rotateCcw, search, send,
settings, share, share2, shield, shieldAlert, shieldCheck, slash, sliders,
slidersHorizontal, smartphone, smile, snowflake, soup, sparkles, star, starEmpty,
store, sun, tag, target, trash, trending, tv, undo, upload, uploadCloud, user,
userCheck, userMinus, userPlus, userX, users, utensils, volume2, volumeOff,
volumeX, wifi, wifiOff, window, wine, x, xCircle, zap.
```

*Rule*: Code must never call `Components.icon()` with an unmapped icon name. If an unmapped icon is needed, it must be recorded as Implementation Drift rather than assumed to exist.

---

## 8. Implementation Drift Register

This section logs legacy, conflicting, or unpromoted values found in existing prototype code. These items are recorded for future technical alignment and are intentionally **not** promoted into the authoritative design standard:

| Drift Item | Affected Files | Description | Design Standard Action |
| :--- | :--- | :--- | :--- |
| **Legacy Badge Class** | `components.css`, screen JS | `.badge--expired` used visually to style completed bookings. | **Documented as Alias Only**. `.badge--completed` is the canonical semantic standard. Completed bookings represent finished dining, not expiration. |
| **Legacy Primary Hex Drift** | `components.css`, `layouts.css`, screen JS | Hardcoded `#0B1220` used in place of `var(--color-primary)` (`#0F4C5C`) and hardcoded `#0F4C5C` instead of token references. | **Aligned to `#0F4C5C`**. Primary token is Deep Petrol Teal (`#0F4C5C`) matching `css/design-system.css`; hardcoded hexes migrate to `var(--color-primary)`. |
| **Unmapped Icons (Resolved for Pkg 1)** | `shared/js/components.js`, `s08-booking-link.js` | Missing Lucide icons (`copy`, `circle`, `layoutGrid`, `checkCircle2`, `checkSquare`, `edit2`, `userMinus`, `alertOctagon`, `history`, `activity`, `chevronUp`, `flower`, `link`, `printer`) and kebab-case calls (`alert-circle`, `arrow-right`). | **Resolved (Pkg 1)**. Added missing SVGs to `Components.icon()` registry (135 total) and normalized `s08-booking-link.js` to camelCase. |
| **Post-Pkg1 Hardcoded Colors & Drift** | `s51`–`s63`, `appearance.js` | Deferred Post-Pkg1 screens still contain legacy hardcoded hex/`rgba` literals, `#0B1220` primary drift (`s51`, `s57`), raw `<select>` (`s55`), raw `★` characters (`s54`, `mock-data.js`), visible `(AD-02)` copy (`s51`, `s52`), and unmapped icon calls (`play`, `camera`, `maximize2`, `trash2`). | **Deferred (Post-Pkg1)**. Excluded from Pkg 1 scope per `mockup.instructions.md` §0.0; scheduled for dedicated Phase 2 cleanup pass. |
| **Scattered Media Queries** | `components.css`, `layouts.css` | Legacy `@media (max-width: 640px)` / `(min-width: 640px)` rules conflicted with continuous ranges. | **Aligned (Pkg 1)**. Migrated `640px` rules to `767px` / `768px`; remaining narrow sub-breakpoints (`480/540/900/1100/1200px`) documented in §4.2. |
| **Theme Scope** | `AGENTS.md` | Root/shop AGENTS mention `[data-theme='dark']`, `[data-accent]`, and `--ez-*`. | **Light Theme Only (`--color-*`)**. Shop Portal uses Light Theme with canonical `--color-*` tokens in `css/design-system.css`. |
| **Hardcoded Compact Controls** | Various screen modals | `32px` and `34px` action buttons without mobile hit-area pseudo wrappers. | **Standardized**. All mobile controls must guarantee minimum 44×44px hit area. |

---

## 9. Do's and Don'ts

### Do:
- **Do** reference CSS custom properties with the canonical Shop Portal `--color-*` prefix (`var(--color-primary)`, `var(--space-4)`, `var(--radius-md)`) rather than hardcoded hex values (Light Theme Only contract).
- **Do** maintain a minimum line-height of `1.55` on all body copy, table cells, and form inputs for Myanmar Unicode glyph preservation.
- **Do** ensure every interactive element meets the $44\times 44\text{px}$ minimum touch hit area on mobile viewports.
- **Do** use vector Lucide SVG icons exclusively from the verified 135-icon `Components.icon()` registry.
- **Do** separate reservation lifecycle statuses from store account operational states.
- **Do** pause toast auto-dismiss timers on user hover and keyboard focus.

### Don't:
- **Don't** use raw Unicode emojis (`🍛`, `🍲`, `🔥`, `✨`, `🍽️`, `✓`, `⚠`, `🔴`, `🟢`) anywhere in UI markup or button labels.
- **Don't** display internal engineering IDs (`(S-01)`, `(U-02)`, `FL-04`, `C-02`) in visible headings, titles, or badges.
- **Don't** style completed reservations with green; completed dining records must use `.badge--completed` (neutral slate `#64748B`).
- **Don't** add live pulse dots to static KPI cards.
- **Don't** auto-dismiss error alerts that require user recovery action.
- **Don't** apply both card collapse and horizontal scrolling to the same table at the same viewport.
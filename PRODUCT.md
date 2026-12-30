# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Store Manager / Owner**: Oversees restaurant settings, operating hours, menu/course offerings, table layouts, staff permissions, and operational/revenue metrics. Operates from desktop or counter tablet stations.
- **Floor Host / Head Waiter**: Manages guest arrivals, reservations check-in, table assignment, walk-ins, seated guests, and dining room turnovers during live service. Primarily operates on 768px–1024px tablet stands at reception.
- **Floor Staff / Servers**: Handles real-time table status updates (seated, ordered, bill requested, vacated/cleaning) and quick reservation lookups on mobile phones (360px–430px) on the dining floor.

## Product Purpose

The EzBookNow Shop Portal (`S-xx`) provides an enterprise-grade, real-time restaurant operational management system tailored for dining establishments in Myanmar (Yangon). It bridges online guest reservations with in-store dining room execution, eliminating double bookings, streamlining table turnover, managing course orders, and guaranteeing business continuity through high-performance PWA capabilities.

## Positioning

Unlike generic Western booking tools or complex legacy POS systems, EzBookNow Shop Portal combines ultra-responsive mobile execution (100% operable on a 360px smartphone), native multi-language typography (clean English with full Myanmar Unicode support at >=1.55 line-height), and low-latency offline resilience tailored for emerging market restaurant operations.

## Operating Context

- **Environment**: High-tempo, high-decibel restaurant dining rooms and reception counters in Yangon, Myanmar.
- **Device Ecosystem**:
  - Primary In-Store: Tablets (768px–1024px) on hostess stands and counter docks.
  - Primary Mobile: Smartphones (360px–430px) held by floor staff for instant table status updates.
  - Management Desktop: Laptops/Desktops (1024px–1440px+) for extensive ledger reviews, shift scheduling, and reporting.
- **Network Reality**: Variable Wi-Fi and cellular connections requiring local caching and PWA service-worker architecture.

## Capabilities and Constraints

- **Core Flows & Screens (S-01 〜 S-23)**:
  - `FL-04`: Reservation Lifecycle Management (`S-01`, `S-02`, `S-03`) — instant status progression (Pending → Confirmed → Seated → Completed / Cancelled / No-show).
  - `FL-05`: Direct Walk-In & In-Store Reservation Entry (`S-02`, `S-03`).
  - `FL-06`: Table Layout, Seating Capacity, & Floor Management (`S-04`).
  - `FL-09`: Course Menus & Dish Inventory Management (`S-08`, `S-09`).
  - `FL-12`: Customer Protection Protocol & Incident Management (`S-20`, `S-21`).
- **Touch & Mobile Mandate**:
  - Touch targets strictly ≥ 44×44px across all controls.
  - 100% of store operations operable on a 360px smartphone without requiring a desktop.
  - S-02 reservation ledger defaults to a chronological "Day" list view on mobile (<768px).
- **Design & Presentation Standards**:
  - Zero visible engineering IDs (`S-xx`, `FL-xx`, `C-xx`) in user-facing UI; clean SaaS terminology only.
  - Vector Lucide icons only (strict prohibition of raw Unicode emojis).
  - Kinetic Glass design system compliance (`docs/06_mockup/shop/DESIGN.md`).

## Brand Commitments

- **Design System**: Kinetic Glass - Shop Portal (Primary: `#0F4C5C`, Secondary: `#D8902F`, Neutral Background: `#F8FAFC`).
- **Tone & Voice**: Authoritative, calm, operationally efficient, and professional. Minimal friction, clear confirmation states for destructive actions.
- **Typography**: Inter / Outfit for Latin text; Padauk / Noto Sans Myanmar for Burmese text with guaranteed safe vertical metrics.

## Evidence on Hand

- Authoritative Basic Design documentation: `docs/01_bd/` (`EzBookNow_業務・機能関連設計書.md`, `EzBookNow_画面設計書.md`, `EzBookNow_メッセージ設計書.md`).
- Active prototype implementation: `docs/06_mockup/shop/` with complete Express server (`server.js`), PWA manifest (`manifest.webmanifest`), and screen definitions (`js/screens/`).
- Design contract: `docs/06_mockup/shop/DESIGN.md`.

## Product Principles

1. **Floor Speed Outranks Exploration**: In-store staff have seconds to act; common operational workflows (status change, table assignment, walk-in entry) require minimal taps and instant visual feedback.
2. **True Mobile Autonomy**: Every critical operational task must be fully executable on a 360px handheld smartphone without requiring a laptop or counter workstation.
3. **High-Stress Legibility**: Clean typography, crisp borders, unambiguous status badges, and zero visual clutter ensure error-free operation under dim dining room lighting and busy shifts.
4. **Resilient & Localized**: Built specifically for Myanmar dining realities, handling language switching seamlessly and maintaining data continuity under spotty connectivity.

## Accessibility & Inclusion

- Adherence to WCAG AA contrast standards across all light/dark elements.
- Myanmar Unicode typography with line-height ratios never lower than 1.55 to prevent glyph clipping.
- Generous tap targets (≥ 44×44px) and high-contrast status badges for fast scanning from distance.

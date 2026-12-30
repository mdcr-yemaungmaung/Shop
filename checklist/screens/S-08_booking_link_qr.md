# Screen Gap Checklist: [S-08] 予約リンク・QR発行

| Property | Value |
|---|---|
| Screen ID | S-08 |
| Screen Name | 予約リンク・QR発行 |
| Target Role | shop_owner / shop_staff (閲覧・コピー・ダウンロード) |
| Release Package | Pkg 1 (Core) |
| Mockup Implementation | `docs/06_mockup/shop/js/screens/s08-booking-link.js` |
| Primary Source | `docs/01_bd/EzBookNow_画面設計書.md` §1.3, §3.40 |
| Linked Function & Flow | C-06 (予約リンク・QR発行) / FL-04 (店舗新規申請〜掲載開始) |
| Generated At | 2026-09-29 10:18 |
| Last Updated | 2026-11-12 13:15 |

---

### Alignment & Verification Summary

| Conformance Rate | Alignment Rate | Review Coverage | Passed [x] | Missing [ ] | Conflict [ ] | Extra [ ] | Total Active | Excluded |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| **100.0%** | **85.1%** | **0.0%** | **40** | **0** | **0** | **7** | **47** | **6** |

*Formulas: Conformance = MATCH / (MATCH + MISSING + CONFLICT + UNCLEAR) | Alignment = MATCH / (MATCH + MISSING + CONFLICT + EXTRA + UNCLEAR) | Coverage = APPROVED / Active*

| P0 Blocker (Critical) | P1 Major (Alignment) | P2 Defer (Enhancement) | DB DDL Proposals | Revalidation Needed | Release Readiness Status |
|:---:|:---:|:---:|:---:|:---:|:---:|
| **0** | **0** | **7** | **0 Proposals (Direct reuse of `shops.slug`)** | **0 Items** | **READY_WITH_ACCEPTED_DEVIATIONS** |

---

## 1. Purpose & Navigation

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S08-PURP-001 | Enable restaurant staff to obtain unique direct booking URL (`/s/{slug}`) and printable QR assets for marketing and storefront display | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L2377 (§3.40) [429bcfde] | s08-booking-link.js:L1075, L1106-L1153, L1174-L1186 (Two-column marketing hub implemented) | |
| [x] | CHK-SCR-S08-PURP-002 | Serves as the operational launchpad for Pkg 1 direct-to-shop reservation customer acquisition | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L2377 (§3.40) [53a43f1a] | s08-booking-link.js:L26, L1188-L1225, L1284-L1397 (Direct link distribution model implemented) | |
| [x] | CHK-SCR-S08-LINK-001 | Traceability to C-06 (予約リンク・QR発行) and FL-04 (店舗新規申請〜掲載開始) verified | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L2375 (§3.40), docs/01_bd/EzBookNow_業務・機能関連設計書.md:L363 (§1.6) [11c29f7f] | s08-booking-link.js:L2-L3 (C-06 & FL-04 functional traceability verified) | |
| [x] | CHK-SCR-S08-NAVI-001 | Accessible via `/shop/booking-link` and `/shop/qr` routes | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L133 (§1.3), :L2495 (§4.3.2) [e23cc9d2] | docs/06_mockup/shop/shared/js/router.js:L171-L172, app.js:L358-L359 | |
| [-] | CHK-SCR-S08-NAVI-002 | Direct preview jump button opens public customer booking page in new tab | REMOVED_FROM_SOURCE | PENDING_REVIEW | NONE | ACCEPTED_DEVIATION | NOT_FOUND_IN_BD [pruned] | s08-booking-link.js (Pruned extra preview button to strictly adhere to BD §3.40 ① read-only URL with copy button only) | Human approved removal |

---

## 2. Displayed Information

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S08-DISP-001 | Section 1: Full booking URL (`https://{domain}/s/{slug}`) with one-click Copy button | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L2383 (§3.40 ①) [4a0ad667] | s08-booking-link.js:L1176-L1186 (Readonly input with copy button and feedback) | |
| [x] | CHK-SCR-S08-DISP-002 | Section 1: Store URL slug display with permanent read-only explanation (cannot be changed by shop or operations after issue; existing QR and SNS links remain valid even if shop name changes) | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L2387 (§3.40 ①) [c214a53a] | s08-booking-link.js:L867-L889, shared/js/i18n.js (Lock icon, slug display, tooltip, and inline read-only notice; removed outdated "contact support to change" wording) | |
| [x] | CHK-SCR-S08-DISP-003 | Section 2: Interactive QR preview with dynamic SVG rendering | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L2390-L2391 (§3.40 ②) [d4f735de] | s08-booking-link.js:L266-L389 (Dynamic SVG QR code with finder and alignment patterns) | |
| [x] | CHK-SCR-S08-DISP-004 | Section 2: Logo overlay switch dynamically elevating error correction from Level M to Level H | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L2390, L2392 (§3.40 ②) [deae50c2] | s08-booking-link.js:L976, L1111-L1133 (Toggles EC level between H and M) | |
| [-] | CHK-SCR-S08-DISP-005 | Section 2: Table Standee preview mode vs Minimal clean preview mode | REMOVED_FROM_SOURCE | PENDING_REVIEW | NONE | ACCEPTED_DEVIATION | NOT_FOUND_IN_BD [pruned] | s08-booking-link.js (Pruned dead helper setPreviewMode from JS; no segmented toggle in page DOM) | Human approved exclusion |
| [x] | CHK-SCR-S08-DISP-006 | Section 3: Pre-written promotional captions in EN and MM (Standard Post, Weekend Dining, Social Bio) | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L2398 (§3.40 ③) [ad96b9d3] | s08-booking-link.js:L956-L974, L1228-L1282 (3 tabs with bilingual EN/MM captions) | |
| [x] | CHK-SCR-S08-DISP-007 | Section 4: Visual step-by-step setup guides for Facebook "Book Now" Button, Instagram Bio Link, and Storefront standee placement | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L2399-L2402 (§3.40 ③) [4010e52c] | s08-booking-link.js:L1284-L1345, L1369-L1397 (Collapsible guides for FB, IG, storefront) | |
| [-] | CHK-SCR-S08-DISP-008 | Section 1: Channel Performance analytics widget (QR scans, link clicks, conversion rate) | REMOVED_FROM_SOURCE | PENDING_REVIEW | NONE | ACCEPTED_DEVIATION | docs/01_bd/EzBookNow_画面設計書.md:L2414 (§3.40) [c31fd8f7] | Absent in mockup; BD §3.40 explicitly excludes UTM/channel analytics from Pkg 1 (deferred to post-Pkg1 B-60) | Human approved exclusion |
| [ ] | CHK-SCR-S08-DISP-009 | Section 1: Quick 1-click social share icons bar (Facebook, Instagram, WhatsApp, Viber, Telegram, Web Share) | EXTRA_IN_MOCK | PENDING_REVIEW | P2 | ACCEPTED_DEVIATION | NOT_FOUND_IN_BD [3a7c7b15] | s08-booking-link.js:L1188-L1225 (.s08-share-btn row for social channels) | |
| [x] | CHK-SCR-S08-DISP-010 | Section 4: Visual step-by-step setup guide for Google Maps (Google Business Profile) booking URL integration | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L2401 (§3.40 ③) [64a93784] | s08-booking-link.js:L1346-L1368 (Step-by-step guide for Google Business Profile) | |

---

## 3. Inputs & Validations

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S08-VALD-001 | Booking URL field is read-only; shop cannot directly edit slug on screen | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L2383-L2384 (§3.40 ①) [3893a212] | s08-booking-link.js:L1178 (Input element marked readonly) | |
| [x] | CHK-SCR-S08-VALD-002 | Logo overlay toggle active only when `shops.logo_url` is configured | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L2392 (§3.40 ②) [d964c51f] | s08-booking-link.js:L975, L1112-L1133 (Evaluates shops.logo_url; disables toggle with warning badge and link to S-07 when unconfigured) | |
| [x] | CHK-SCR-S08-VALD-003 | Error correction level switching logic (Level M for clean vector, Level H for logo overlay) | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L2390, L2392 (§3.40 ②) [230a1c99] | s08-booking-link.js:L337-L344, L1131 (Enforces Level H with logo, Level M default) | |
| [x] | CHK-SCR-S08-VALD-004 | Status gating: `active` status enables all download and copy triggers | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L2408 (§3.40 ④) [e4e3f646] | s08-booking-link.js:L891, L1138, L1146, L1181 (All buttons enabled when status is active) | |
| [x] | CHK-SCR-S08-VALD-005 | Status gating: `approved` (setup in progress) and `suspended` disables asset acquisition | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L2409-L2410 (§3.40 ④) [701e62cb] | s08-booking-link.js:L402, L558, L588, L893-L953 (Displays warning/error banner and disables acquisition) | |

---

## 4. Buttons & User Actions

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S08-ACTN-001 | "Copy Link" button copies full URL to system clipboard | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L2383 (§3.40 ①) [cbb2410b] | s08-booking-link.js:L400-L425 (ScreenS08.copyUrl with clipboard API and toast feedback) | |
| [x] | CHK-SCR-S08-ACTN-002 | "Download PNG" button downloads high-resolution raster image (1024×1024px) | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L2391 (§3.40 ②) [ed555bfe] | s08-booking-link.js:L586-L628 (ScreenS08.downloadPng exports 1024x1024 canvas to PNG) | |
| [x] | CHK-SCR-S08-ACTN-003 | "Download SVG" button downloads crisp vector graphic for commercial printing | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L2391 (§3.40 ②) [b1ed1438] | s08-booking-link.js:L556-L584 (ScreenS08.downloadSvg downloads scalable vector graphic) | |
| [x] | CHK-SCR-S08-ACTN-004 | Toggle switch for Logo Overlay in QR center | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L2392 (§3.40 ②) [7b3288b9] | s08-booking-link.js:L630, L1118 (ScreenS08.toggleLogo re-renders SVG preview) | |
| [-] | CHK-SCR-S08-ACTN-005 | Standee vs Minimal preview mode segmented button | REMOVED_FROM_SOURCE | PENDING_REVIEW | NONE | ACCEPTED_DEVIATION | NOT_FOUND_IN_BD [pruned] | s08-booking-link.js (Pruned dead helper setPreviewMode; no segmented toggle in page UI) | Human approved exclusion |
| [x] | CHK-SCR-S08-ACTN-006 | "Copy Caption" button for marketing promotional snippets | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L2398 (§3.40 ③) [a4ada6bd] | s08-booking-link.js:L450-L475 (ScreenS08.copySnippet with clipboard write and feedback) | |
| [x] | CHK-SCR-S08-ACTN-007 | Expand/Collapse setup guide accordions (Facebook, Instagram, Storefront) | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L2399-L2402 (§3.40 ③) [627312c4] | s08-booking-link.js:L648-L654, L1284 (ScreenS08.toggleGuide toggles accordion panels) | |
| [ ] | CHK-SCR-S08-ACTN-008 | State Dock demo state switcher (`active`, `approved`, `suspended`) | EXTRA_IN_MOCK | PENDING_REVIEW | P2 | ACCEPTED_DEVIATION | NOT_FOUND_IN_BD [6e044387] | s08-booking-link.js:L774-L805, L900 (Internal devtool StateDock scenario simulator) | |
| [ ] | CHK-SCR-S08-ACTN-009 | Direct 1-click social sharing buttons (Facebook sharer, WhatsApp Web/app, Viber forward, Telegram share, navigator.share) | EXTRA_IN_MOCK | PENDING_REVIEW | P2 | ACCEPTED_DEVIATION | NOT_FOUND_IN_BD [980df74d] | s08-booking-link.js:L505-L554 (ScreenS08.shareTo opens social share dialogs) | |
| [ ] | CHK-SCR-S08-ACTN-010 | "Share to Story" action copying text/link and launching Instagram composer | EXTRA_IN_MOCK | PENDING_REVIEW | P2 | ACCEPTED_DEVIATION | NOT_FOUND_IN_BD [8c26011c] | s08-booking-link.js:L477-L503 (ScreenS08.shareToStory copies caption and opens Instagram) | |

---

## 5. Authorization & Permissions

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S08-PERM-001 | Both `shop_owner` and `shop_staff` roles have access to view, copy, and download assets | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L133 (§1.3), :L2495 (§4.3.2) [9c5d6a6d] | s08-booking-link.js:L4-L7 (Accessible to both owner and staff roles) | |
| [x] | CHK-SCR-S08-PERM-002 | Guest access blocked; requires authenticated shop session | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L126 (§1.3), :L2556 (§4.4.2) [bc257f9a] | docs/06_mockup/shop/shared/js/router.js:L807-L822 (Shop auth guard redirects to login) | |

---

## 6. Screen State Handling

| Check | Item ID | State Type & Expected Behavior | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S08-STAT-001 | Active State: Full access; green status badge "Active • Accepting Reservations" | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L2408 (§3.40 ④) [ecc9a35a] | s08-booking-link.js:L907-L913 (.badge--success active indicator) | |
| [x] | CHK-SCR-S08-STAT-002 | Approved (Unpublished): Banner displayed: "Booking Link is Not Active Yet. Click Start Accepting Reservations on Dashboard first." Acquisition buttons disabled | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L2409 (§3.40 ④) [c43774d2] | s08-booking-link.js:L914-L934 (Warning card with S-01 dashboard navigation button) | |
| [x] | CHK-SCR-S08-STAT-003 | Suspended State: Banner displayed: "Reservation Link Disabled. Arriving customers will see a suspension notice." Acquisition disabled | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L2410 (§3.40 ④) [0b3e7f54] | s08-booking-link.js:L935-L953 (Suspension alert and disabled buttons) | |
| [x] | CHK-SCR-S08-STAT-004 | Closed State: Store temporarily closed banner; acquisition disabled | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L2410 (§3.40 ④) [60b99565] | s08-booking-link.js:L893 (Grouped under isSuspended condition; acquisition locked) | |
| [x] | CHK-SCR-S08-STAT-005 | Copied State: Visual confirmation badge ("Copied!") on URL and snippet copy buttons | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L2383 (§3.40 ①), :L2568 (§4.4.3) [a22f158b] | s08-booking-link.js:L1182, L1255 (Switches to check icon and 'Copied!' label) | |

---

## 7. Messages, I18n & Responsiveness

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S08-NOTI-001 | Guidance message on why acquisition is locked when store is in `approved` state (`SHOP_LINK_NOT_READY` / Msg 409) | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_メッセージ設計書.md:L159 (§2.2), docs/01_bd/EzBookNow_画面設計書.md:L2409 (§3.40 ④) [a2d4c066] | s08-booking-link.js:L35-L37, L927-L928 (SHOP_LINK_NOT_READY copy matching BD text) | |
| [x] | CHK-SCR-S08-I18N-001 | English and Myanmar bilingual localization for all titles, buttons, snippets, and guides | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L2398 (§3.40 ③), :L2595 (§4.5) [4474f009] | s08-booking-link.js:L24-L231 (DICT object with full EN and MM dictionaries) | |
| [x] | CHK-SCR-S08-I18N-002 | Mobile viewport (360px): Two-column layout collapses to vertical stack; QR preview centers cleanly | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L2611 (§4.6.1), :L2629 (§4.6.2) [f84f47b9] | s08-booking-link.js:L988-L1020 (CSS grid layout with 860px breakpoint adapting down to 360px) | |
| [x] | CHK-SCR-S08-I18N-003 | Zero untranslated Japanese regex characters in UI markup or notifications | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L2595 (§4.5) [ccfa4613] | s08-booking-link.js (Verified 0 untranslated Japanese characters in active UI markup) | |

---

## 8. Database Tables & Schema Dependencies (DB)

| Check | Item ID | Table Name | Required UI Data / Column | Current BD Schema (`01_bd/`) | Machine Status | Review Status | Sev | Disposition | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|---|---|:---:|:---:|:---:|:---:|---|---|
| [x] | CHK-SCR-S08-DB-001 | `shops` | `id`, `slug`, `name`, `status`, `logo_url` | docs/01_bd/EzBookNow_DB設計書.md:L513-L553 (§3.6) [2d8971f6] | MATCH | PENDING_REVIEW | NONE | ALIGNED | s08-booking-link.js:L233-L245 (All required store columns exist in DB schema) | |
| [x] | CHK-SCR-S08-DB-002 | `shops` | `slug`: Unique, URL-safe alphanumeric string generated from shop name | docs/01_bd/EzBookNow_コード設計書.md:L884 (§3.1.3) [73e621a5] | MATCH | PENDING_REVIEW | NONE | ALIGNED | s08-booking-link.js:L251 (Unique slug used in direct URL generation) | |
| [x] | CHK-SCR-S08-DB-003 | `shops` | `status`: Enum `shops_status` (`approved`, `active`, `suspended`, `closed`) | docs/01_bd/EzBookNow_コード設計書.md:L55 (§1.1) [e86cc142] | MATCH | PENDING_REVIEW | NONE | ALIGNED | s08-booking-link.js:L256, L890-L893 (Powers status gating logic) | |

---

## 9. Backend API Endpoints & Contract Dependencies (API)

| Check | Item ID | Endpoint URL | HTTP Method | Auth / Role | Contract Scope & Payload Gap | Machine Status | Review Status | Sev | Disposition | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|---|---|:---:|:---:|:---:|:---:|---|---|
| [x] | CHK-SCR-S08-API-001 | `/api/v1/shop/booking-link` | GET | shop_owner / staff | Returns `slug`, `public_url`, `status`, `logo_url` | MATCH | PENDING_REVIEW | NONE | ALIGNED | Lightweight read-only endpoint in `shops` module (Client uses mock data) [701e6185] | |
| [x] | CHK-SCR-S08-API-002 | `/api/v1/shop/booking-link/qr` | GET | shop_owner / staff | Generates vector SVG or high-res PNG on server (fallback for client generator) | MATCH | PENDING_REVIEW | NONE | ALIGNED | Optional server-side utility (Mockup renders client-side via SVG/canvas) [2103dd6f] | |
| [-] | CHK-SCR-S08-API-003 | `/api/v1/shop/analytics/channels` | GET | shop_owner | Returns channel click metrics (QR scans vs Link clicks) | REMOVED_FROM_SOURCE | PENDING_REVIEW | NONE | ACCEPTED_DEVIATION | Absent in mockup; BD §3.40 (L2414) explicitly defers analytics to post-Pkg1 B-60 | Human approved exclusion |

---

## 10. Screen ID & Route Reconciliation (SCID)

| Check | Item ID | Screen ID | Action | Route Path | Modal vs Page | Current BD Status (`01_bd/`) | Machine Status | Review Status | Sev | Disposition | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|---|:---:|---|:---:|:---:|:---:|:---:|---|---|
| [x] | CHK-SCR-S08-SCID-001 | S-08 | KEEP | `/shop/booking-link` | Full Page | Listed as S-08 (予約リンク・QR発行) in BD §1.3 and §3.40 | MATCH | PENDING_REVIEW | NONE | ALIGNED | Authoritative SSOT Screen ID; mapped in router.js:L171 [85a5bf12] | |
| [ ] | CHK-SCR-S08-SCID-002 | S-08 (Alias) | KEEP | `/shop/qr` | Full Page | Registered as alias route in `app.js:359` | EXTRA_IN_MOCK | PENDING_REVIEW | P2 | ACCEPTED_DEVIATION | Convenient short URL alias not in BD; mapped in router.js:L172 [828c9467] | |

---

## 11. Basic Design vs Mockup Gap Matrix

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S08-GAP-001 | Status Gating for `approved` and `suspended` store states | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L2409-L2410 (§3.40 ④) [080b7bfd] | s08-booking-link.js:L893-L953 (Renders alert banners and disables acquisition) | |
| [-] | CHK-SCR-S08-GAP-002 | Channel Performance Analytics Widget | REMOVED_FROM_SOURCE | PENDING_REVIEW | NONE | ACCEPTED_DEVIATION | docs/01_bd/EzBookNow_画面設計書.md:L2414 (§3.40) [2bec843a] | Absent in mockup; BD §3.40 explicitly excludes UTM/channel analytics from Pkg 1 | Human approved exclusion |
| [ ] | CHK-SCR-S08-GAP-003 | Printable Standee A6 PDF Export Template | EXTRA_IN_MOCK | PENDING_REVIEW | P2 | ACCEPTED_DEVIATION | NOT_FOUND_IN_BD [efed0188] | s08-booking-link.js:L1101 (Print specs guidance provided; A6 PDF export recommended) | |
| [ ] | CHK-SCR-S08-GAP-004 | 1-Click Social Sharing and Story Composer Shortcuts | EXTRA_IN_MOCK | PENDING_REVIEW | P2 | ACCEPTED_DEVIATION | NOT_FOUND_IN_BD [b89cb602] | s08-booking-link.js:L505-L554 (Quick share buttons for FB, IG, WhatsApp, Viber, Telegram) | |

---

## 12. Design Alignment & Decision Proposals (စနစ်ဒီဇိုင်း ကိုက်ညီမှုနှင့် ဆုံးဖြတ်ချက် အဆိုပြုချက်များ)

### 12.1 Recommended Removals (မလိုအပ်၍ ဖြုတ်ပစ်ရန် အကြံပြုချက်များ)
- **Channel Performance Analytics Tracking (Pkg 1)**:
  - **Reason for Removal / Deferral**: Basic Design §3.40 explicitly mandates: *"Pkg1 では流入元の計測(UTMパラメータ等)を行わない。どのSNSから来たかの分析は Pkg1 の後(B-60 アクセス解析連携)で扱う。Pkg1 のQR・URLは単一の固定URLとし、媒体別の出し分けはしない。"*. Formally excluded from Pkg 1 scope (`REMOVED_FROM_SOURCE`).
- **Unrendered Table Standee Segmented Toggle Code**:
  - **Reason for Removal**: `setPreviewMode()` in `s08-booking-link.js:L638` is dead helper code not rendered in the main page UI body. Formally excluded from active scope (`REMOVED_FROM_SOURCE`).

### 12.2 Recommended Additions (လက်တွေ့လိုအပ်သဖြင့် ဖြည့်စွက်ရန် အကြံပြုချက်များ)
- **A6 Acrylic Standee Printable PDF Template**:
  - **Business Rationale**: Restaurant owners in Myanmar frequently lack dedicated graphic designers. Having a 1-click button to download an A6 formatted PDF containing the restaurant logo, QR code, phone number, and "Scan to Reserve" bilingual text allows immediate in-store printing on any standard desktop printer.
- **1-Click Social Sharing and Story Composer Shortcuts**:
  - **Business Rationale**: Allows restaurant staff to share the booking link directly to their Myanmar social channels (Viber, Facebook, Telegram, WhatsApp) with zero copy-pasting friction.

### 12.3 Items for Stakeholder Alignment & Decision (စိစစ်အတည်ပြုသူများနှင့် ဆွေးနွေးဆုံးဖြတ်ရန် အချက်များ)
- **Logo Overlay Gating on `shops.logo_url` (`CHK-SCR-S08-VALD-002`)**:
  - **Status: RESOLVED & VERIFIED IN MOCKUP**: Basic Design §3.40 ② (L2392) specifies: `shops.logo_url が設定済みのときのみ選択可` (Toggle active ONLY when `shops.logo_url` is configured). Re-inspection by Mockup Detective and Arbiter confirms that `s08-booking-link.js:L975, L1112-L1133` enforces `hasLogo = !demoNoLogo && Boolean(shop.logo_url && String(shop.logo_url).trim())`, disables the toggle when unconfigured, renders an alert warning badge, and provides a direct link to `#/shop/info` (S-07). Status is verified as **`MATCH`** (0 P1 gaps remaining).
- **Slug Immutability Policy (Updated per 2026-12-19 BD §3.40 ①)**:
  - **Status: RESOLVED & VERIFIED IN MOCKUP**: Once a booking link is issued, neither the shop nor platform operations can change `shops.slug`. Even if a shop changes its display name, existing printed QR codes and SNS links continue to work. Outdated "contact support/operations to change slug" guidance has been removed from S-08 EN/MM/JA copy (`shared/js/i18n.js`) and replaced with the permanent read-only notice.

### 12.4 Database Schema & DDL Alteration Proposals (စနစ်ဒီဇိုင်းအတွက် Database Table ပြင်ဆင်ရန် အဆိုပြုချက်များ)
- **No Schema Changes Required**: S-08 reuses existing columns (`shops.slug`, `shops.status`, `shops.logo_url`) defined in `docs/01_bd/EzBookNow_DB設計書.md §3.6`.

### 12.5 Backend API Endpoint Proposals (Backend API ပြင်ဆင်/ဖြည့်စွက်ရန် အဆိုပြုချက်များ)
- **Endpoint**: `GET /api/v1/shop/booking-link/standee-pdf`
  - **Action**: `ADD` (Enhancement)
  - **Auth / Role**: `shop_owner`, `shop_staff` (Bearer JWT)
  - **Query Params**: `?format=a6&include_logo=true&lang=mm`
  - **Response Payload**: `application/pdf` (Binary stream)
  - **Expected Status Codes**: `200 OK`, `403 Forbidden`, `404 Not Found`
  - **Business Rationale**: Generates a print-ready A6 tabletop standee PDF for instant printing.

### 12.6 Screen ID & Route Revision Summary (Screen ID ဖြုတ်တိုး/ပြင်ဆင်မှု အကျဉ်းချုပ်)
| Screen ID | Screen Name | Action | Route Path | Package | Business Justification |
|---|---|:---:|---|:---:|---|
| **S-08** | 予約リンク・QR発行 | `KEEP` | `/shop/booking-link` | Pkg 1 | Authoritative SSOT screen in BD §1.3 and §3.40 (Pkg 1 Core) |
| **S-08 (Alias)** | 予約リンク・QR発行 (短縮URL) | `KEEP` | `/shop/qr` | Pkg 1 | Convenient shortcut route alias registered in Router |

---

## 13. Human Review & Revalidation Sign-Off

| Review Round | Target Milestone | Reviewed By | Date | Decision | Comments & Action Items |
|:---:|---|---|:---:|:---:|---|
| Verification Audit v2.1 | Pkg 1 Core Baseline | Lead Reviewer Arbiter (AI Verified) | 2026-11-12 | `PENDING_REVIEW` | Dispatched BD Detective & Mockup Detective subagents. Verified CHK-SCR-S08-VALD-002 implemented in mockup (0 P1 gaps). Rectified schema statuses for excluded items to REMOVED_FROM_SOURCE / ACCEPTED_DEVIATION. 100% schema validation pass. |

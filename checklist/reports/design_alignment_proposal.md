# Design Alignment & Decision Proposals: Shop Pkg 1 Core

## Scope

| Property | Value |
|---|---|
| Variant | `shop` |
| Package | **Pkg 1 Core only** |
| Screens | 12 screens: S-01 through S-10, S-09-A, and S-09-B |
| Flows | FL-04, FL-05, FL-06, FL-07, FL-09 |
| Features | Pkg 1 Core features only |
| Associated Run ID | `GAP-20261015-161854` |
| Status | **REVIEW_REQUIRED** |

Pkg 2 Deferred screens and suite-wide totals are outside this report. The previous full-suite report is preserved under `checklist/_archive/reports/`.

## Core Screen Inventory

| Screen ID | Screen | Checklist | Status |
|---|---|---|---|
| S-01 | Shop Management Dashboard | [Checklist](../screens/S-01_shop_management_dashboard.md) | Production Ready: 52 active items, 52 MATCH, 0 missing, 0 conflicts, 0 extra, 8 excluded (REMOVED_FROM_SOURCE); 100.0% conformance, 100.0% alignment, 100.0% review coverage; 0 P0, 0 P1, 0 P2; 52 approved; 0 DDL proposals |
| S-02 | Shop Portal Login | [Checklist](../screens/S-02_shop_login.md) | Production Ready with accepted deviations: 53 active items, 38 MATCH, 0 missing, 0 conflicts, 8 extras, 7 unclear/deviations; 100.0% review coverage, 84.4% conformance, 71.7% alignment; 53 items approved (38 MATCH, 15 accepted deviations; 0 pending), rate limiting, operation logs, simulated outbox, role-aware routing, & refresh token revocation registry implemented |
| S-02-A | Password Setup & Reset | [Checklist](../screens/S-02-A_password_setup_reset.md) | Production Ready: 32 active items, 29 MATCH, 0 missing, 0 conflicts, 3 extras (accepted UX/guidelines), 2 excluded; 100.0% conformance, 90.6% alignment, 0.0% review coverage; 0 P0, 0 P1, 0 P2; 3-tier visual evidence verified |
| S-03 | Security Settings | [Checklist](../screens/S-03_security_settings.md) | Production Ready: 40 active items, 40 MATCH, 0 missing, 0 extra, 0 conflict, 0 unclear, 8 excluded; 100.0% conformance, 100.0% alignment, 100.0% review coverage; 0 P0, 0 P1, 0 P2; 40 approved; 0 DDL proposals; 3-tier visual evidence verified |
| S-04 | Staff Accounts | [Checklist](../screens/S-04_staff_accounts.md) | Production Ready: 56 active items, 56 MATCH, 0 missing, 0 conflicts, 0 extras; 100.0% review coverage, 100.0% conformance, 100.0% alignment; 56 items approved; 0 P0, 0 P1, 0 P2; 0 DDL proposals |
| S-05 | Business Hours and Holiday Settings | [Checklist](../screens/S-05_business_hours_and_holiday_settings.md) | Production Ready: 70 active items, 69 MATCH, 0 missing, 0 conflicts, 1 extra (router alias accepted deviation); 100.0% conformance, 98.6% alignment, 0.0% review coverage; 0 P0, 0 P1, 0 P2; READY_WITH_ACCEPTED_DEVIATIONS |
| S-06 | Table and Seat Management | [Checklist](../screens/S-06_table_seat_management.md) | Production Ready: 73 active items, 73 MATCH, 0 missing, 0 conflicts, 0 extras, 8 excluded; 100.0% conformance, 100.0% alignment, 0.0% review coverage; 0 P0, 0 P1, 0 P2; 0 DDL proposals; 3-tier visual evidence verified |
| S-07 | Shop Information | [Checklist](../screens/S-07_shop_information.md) | Production Ready: 81 active items, 75 MATCH, 0 missing, 0 conflicts, 6 extras; 100.0% conformance, 92.6% alignment, 0.0% review coverage; 0 P0, 0 P1, 6 P2 (Accepted Deviations); 1 DDL proposal (`kbzpay_merchant_code`); All 4 gaps resolved and verified |
| S-08 | Booking Link and QR Issuance | [Checklist](../screens/S-08_booking_link_qr.md) | Fully Aligned & Pruned (2026-11-04): 47 active items, 40 MATCH, 0 missing, 7 extra (Accepted Deviations), 6 excluded; 100.0% conformance, 85.1% alignment, 0.0% review coverage; 0 P0 / 0 P1 / 7 P2 |
| S-09 | Booking Ledger | [Checklist](../screens/S-09_booking_ledger.md) | Production Ready: 65 active items, 55 MATCH, 0 missing, 0 conflicts, 10 extra (Accepted Extensions WAIV-S09-001); 100.0% conformance, 84.6% alignment; 0 P0 / 0 P1 / 9 P2; DISP-017 remediated per BD §3.15 L739 |
| S-09-A | Booking Edit Detail Modal | [Checklist](../screens/S-09-A_booking_edit_detail_modal.md) | Production Ready: 53 active items, 53 MATCH, 0 missing, 0 conflicts, 0 extra; 100.0% conformance, 100.0% alignment, 0.0% review coverage; 53 pending review; 0 P0/P1/P2 gaps |
| S-09-B | New Booking Registration Modal | [Checklist](../screens/S-09-B_new_booking_registration_modal.md) | Production Ready: 65 active items, 65 MATCH, 0 missing, 0 conflicts, 0 extra; 100.0% conformance, 100.0% alignment, 100.0% review coverage; 65 approved, 0 pending; 0 P0/P1/P2 gaps |
| S-10 | Manual Phone Booking Registration | [Checklist](../screens/S-10_manual_phone_booking.md) | Production Ready: 65 active items, 59 MATCH, 0 missing, 6 extra; 92.3% review coverage, 100.0% conformance, 90.8% alignment; 0 P0 / 0 P1 / 5 P2; all 5 P1 major gaps remediated per BD §3.15 |

## S-01 Scoped Result

## S-05 Canonical Checklist Restoration

- Run `GAP-20261022-120000` restored the canonical ASCII checklist from the preserved legacy archive without changing mockup or source documents.
- The checklist contains 70 evaluated items: 65 `MATCH`, 5 `EXTRA_IN_MOCK`, 0 `MISSING_IN_MOCK`, 0 `CONFLICT`, and 0 `UNCLEAR`; 5 items are excluded from active metrics.
- Requirement Conformance is 100.0%, Mockup Alignment is 92.9%, and Review Coverage is 0.0% because active rows remain `PENDING_REVIEW`.
- The five prototype extensions remain recorded as `ACCEPTED_DEVIATION`; the mobile accordion human decision and evidence note are preserved.

- 52 active items: 52 `MATCH`, 0 `MISSING_IN_MOCK`, 0 `EXTRA_IN_MOCK`, 0 `UNCLEAR`, 0 `CONFLICT`; 8 excluded items (`REMOVED_FROM_SOURCE`: API-001..004, ACTN-002, ACTN-006, ACTN-007, DISP-010)
- 100.0% conformance (52/52)
- 100.0% alignment (52/52)
- 100.0% review coverage (52/52 approved)
- 52 `APPROVED`, 0 `PENDING_REVIEW`, 0 `REJECTED`
- 0 P0 / 0 P1 / 0 P2; Release Readiness: `READY`
- Resolution of 11 previous `EXTRA_IN_MOCK` items:
  - `CHK-SCR-S01-DISP-002` (Realtime KPI deltas) and `CHK-SCR-S01-DISP-004` (Table tier capacity breakdown) aligned as concrete UI implementations of BD §3.27 (`MATCH`).
  - `CHK-SCR-S01-ACTN-005` (Manual cache refresh button) aligned with System Architecture §18.4 (`MATCH`).
  - 8 non-UI/devtool/deferred items classified as `REMOVED_FROM_SOURCE`: 4 REST API proposals (API-001..004, Detailed Design), 2 DevTool fixtures (ACTN-006, ACTN-007, State Dock harness), 1 background job simulation dialog (ACTN-002, BullMQ BAT-03), and 1 Pkg 2 deferred notification badge (DISP-010, S-53 placeholder).
- Zero raw Unicode emojis in UI body; 100% themeable Lucide SVG icons rendered via `Components.icon()`.
- Fresh 3-device visual captures verified across Mobile 390px, Tablet 768px, and Laptop 1366px (`S-01-full-mobile-390_20261103_154705.png`, `S-01-full-tablet-768_20261103_154705.png`, `S-01-full-laptop-1366_20261103_154705.png`).

## S-02 Verification and Human Review Update

- The S-02 checklist was remediated and revalidated under `gap-checklist-fix` and `/grill-me` on 2026-11-12. It contains 53 active items: 38 `MATCH`, 0 `MISSING_IN_MOCK`, 0 `CONFLICT`, 8 `EXTRA_IN_MOCK`, and 7 accepted deviations.
- Requirement conformance is **84.4%** (38/45), mockup alignment is **71.7%** (38/53), and review coverage is **100.0%** (53/53 approved).
- Remediations implemented in `s02-login.js` and confirmed:
  1. Simulated email outbox (`s02_mock_email_outbox:v1`) with SMTP/Resend provider metadata and State Dock inspection (`CHK-SCR-S02-ACTN-009`).
  2. Role-aware lost-device recovery modal routing Staff to S-04 and Owner to AD-04 with contextual guidance banner and State Dock simulator (`CHK-SCR-S02-ACTN-010`).
  3. Refresh token invalidation registry (`s02_revoked_tokens:v1`) recording revocation epoch and `REFRESH_TOKENS_REVOKED` in `operation_logs` (`CHK-SCR-S02-ACTN-011`).
  4. Client-side 24-hour rate limit tracking (max 3 requests) returning `AUTH_RATE_LIMITED` (429) toast and alert banner (`CHK-SCR-S02-ACTN-013`).
  5. Security operation log auditing (`s02_operation_logs:v1`) with 3-year retention tagging (`CHK-SCR-S02-DB-002`).
  6. Accepted prototype deviations confirmed via human approval for onboarding provisioning (`CHK-SCR-S02-ACTN-012`, `USER-20261112-ACTN-012`) and Supabase Auth MFA factors (`CHK-SCR-S02-DB-001`, `USER-20261112-DB-001`).
- All 11 previously pending review items (`VALD-006`, `VALD-007`, `ACTN-009`, `ACTN-010`, `ACTN-011`, `ACTN-012`, `STAT-007`, `STAT-008`, `DISP-008`, `PERM-004`, `DB-001`) have been resolved and approved by the human reviewer.
- S-02 release readiness is **Production Ready with accepted deviations (100% human approved, 0 pending)**.
- Fresh multi-device visual evidence across Mobile 390px, Tablet 768px, and Laptop 1366px was captured and verified (`S-02-full-mobile-390_20261112_105209.png`, `S-02-full-tablet-768_20261112_105209.png`, `S-02-full-laptop-1366_20261112_105209.png`).
- Recovery-code validation now uses versioned per-email localStorage state, deterministic generation-indexed code sets, immediate single-use consumption, 15-minute expiry/reissue handling, localized errors, mandatory TOTP re-enrollment, and State Dock reset/reveal controls. Fresh mobile, tablet, and laptop evidence was generated and manually reviewed (`S-02-full-mobile-390_20261112_094701.png`, `S-02-full-tablet-768_20261112_094701.png`, `S-02-full-laptop-1366_20261112_094701.png`).
- Production Supabase Auth integration, server-side notification delivery, and backend database tables remain deferred to production implementation. Client-side mockup rate limiting and audit logging are fully aligned and tested.
- `CHK-SCR-S02-DSYS-002` was remediated by replacing hardcoded colors in the Forgot Password, Backup Recovery Code, and Mandatory 2FA Re-Registration modal blocks with existing variant tokens and token-derived overlays. The raw-color scan returned zero matches in all three blocks, and the user approved the reviewed captures and preserved modal interactions on 2026-10-19.
- The local lockout policy is retained under accepted deviation `USER-20261016-DISP-007` through 2027-10-16. Remember me is retained under accepted prototype deviation `USER-20261016-VALD-005`: only a versioned authenticated demo identity is persisted, with no password or TOTP, and explicit logout clears the session. The State Dock-only simulation, responsive touch-target behavior, local 2FA reset lifecycle, local lockout lifecycle, and local-demo authentication boundary were reviewed and approved as mockup-only evidence on 2026-10-19. The S-02 passkey simulation, tenant branding, and generic portal header were removed and are now aligned.
- No P0 blocker or DDL proposal was generated. No new REST endpoint is proposed; the production authentication boundary remains an approved-design decision. The approved recovery-code, 2FA-reset, lockout, State Dock, touch-target, and local-demo-boundary changes are mockup-scoped and do not claim production Supabase Auth behavior.
- The route `/shop/login` remains the canonical S-02 route. The `window.ScreenS11` compatibility alias is recorded for human review, not silently removed.
- Fresh mobile, tablet, and laptop captures were generated after the approved S-02 remediation and manually reviewed at 390px, 768px, and 1366px: `S-02-full-mobile-390_20261020_112019.png`, `S-02-full-tablet-768_20261020_112019.png`, and `S-02-full-laptop-1366_20261020_112019.png`.
- The reference-based language selector is outside the login card at all viewports, opens a compact EN/MM/JA menu, closes on selection/outside click/Escape, preserves form state across language changes, and uses the new localized Shop Portal footer.
- The route `/shop/login` remains canonical. The existing `window.ScreenS11` compatibility alias is recorded for human disposition.
- Run `GAP-20261015-161854` and the fresh source/evidence hashes are recorded in [run_manifest_GAP-20261015-161854.json](../manifests/run_manifest_GAP-20261015-161854.json).

## S-02 Technical Proposal Synchronization

| Area | Decision |
|---|---|
| Database | No DDL proposal. Basic Design §3.21.2 states that MFA factors are held by Supabase Auth and no dedicated application MFA table is required. |
| API | No new REST endpoint proposal. Recovery verification requires an approved production contract before implementation. |
| Route | Keep `/shop/login` as S-02; review the legacy `window.ScreenS11` compatibility alias separately. |

## S-04 Verification and Gap Remediation Completed

- The S-04 checklist was re-audited, remediated in code, and verified under run `GAP-20261019-170000` against the current Basic Design §3.28.2 (2026-10-18 Pkg1 Revision) and mockup implementation `docs/06_mockup/shop/js/screens/s04-staff-accounts.js`.
- Total evaluated items: 58 (56 active, 2 excluded `REMOVED_FROM_SOURCE` from BD v2.0 role deprecation).
- Breakdown: 56 `MATCH`, 0 `MISSING_IN_MOCK`, 0 `CONFLICT`, 0 `EXTRA_IN_MOCK`, 0 `UNCLEAR`.
- Requirement Conformance: **100.0%** (56 / 56).
- Mockup Alignment Rate: **100.0%** (56 / 56).
- Review Coverage: **100.0%** (56 / 56 approved).
- Severity Profile: 0 P0 Blockers, 0 P1 Major gaps, 0 P2 Defer enhancements. Status: **READY**.
- **Completed Remediations**:
  1. **Role Selector Conflict (`CHK-SCR-S04-VALD-003` / `CHK-SCR-S04-GAP-001`)**: Successfully removed `<select id="s22-role">` and owner invite options. Strictly enforces single-tier staff creation (`role: 'staff'`) per BD §3.28.2 and DB §3.7.
  2. **Plan Staff Limit Capacity (`CHK-SCR-S04-DISP-008`, `CHK-SCR-S04-VALD-005` / `CHK-SCR-S04-GAP-002`)**: Implemented dynamic plan capacity badge (`Plan Capacity: 5 / 5 staff (Starter Plan)`), `SHOP_PLAN_LIMIT_EXCEEDED` (409) limit banner, and disabled invite button when limit reached per `shop_plans.max_staff`.
  3. **2FA Reset 24-Hour Rate Limiting (`CHK-SCR-S04-VALD-006`)**: Implemented 24-hour rate limit check (max 3 times/24h) with `AUTH_RATE_LIMITED` (429) per BD §3.21.2(3).
  4. **Transactional Compensation Simulation (`CHK-SCR-S04-ACTN-009`)**: Implemented rollback logic and `ACCOUNT_INVITE_COMPENSATE` logging per EXT-03.
  5. **Extra Features Removed per User Decision**: Search, filter drawer, top summary cards, and profile modal eliminated to strictly align with the minimal BD §3.28.2 table.
- **Technical Proposal Synchronization**:
  - **Database**: 0 DDL proposals. S-04 strictly aligns with existing tables `shop_users`, `shop_plans`, and enum `shop_users_status`.
  - **API**: Formalize `POST /api/v1/shop/staff-accounts/{id}/send-2fa-reset` (MAIL-19 1h token); session revocation API proposal retired per BD table alignment.
  - **Route**: Keep canonical route `#/shop/staff-accounts` (S-04) and preserve legacy alias `#/shop/s22` redirect.

## S-04 Technical Proposal Synchronization

| Area | Decision |
|---|---|
| Database | 0 Alterations Required. S-04 is 100% compliant with PostgreSQL tables `shop_users`, `shop_plans`, and enum `shop_users_status`. |
| API | Formalize `POST /api/v1/shop/staff-accounts/{id}/send-2fa-reset` (MAIL-19 1h token). |
| Route | Canonical `/shop/staff-accounts` (S-04) maintained; legacy `/shop/s22` redirect preserved. |

## S-06 Verification and Remediation Completed (Strict BD Pure MVP)

- The S-06 checklist was verified, remediated in prototype code (`gap-checklist-fix`), and verified under run `GAP-20261112-134300` against Basic Design §1.3, §3.28.1 and mockup implementation `docs/06_mockup/shop/js/screens/s06-tables.js`.
- Total evaluated items: 81 (73 active, 8 excluded `REMOVED_FROM_SOURCE` per user approval).
- Breakdown: 73 `MATCH`, 0 `MISSING_IN_MOCK`, 0 `CONFLICT`, 0 `EXTRA_IN_MOCK`, 0 `UNCLEAR`.
- Requirement Conformance: **100.0%** (73 / 73).
- Mockup Alignment Rate: **100.0%** (73 / 73).
- Review Coverage: **0.0%** (all 73 items PENDING_REVIEW per AI Non-Impersonation protocol awaiting human sign-off).
- Severity Profile: 0 P0 Blockers, 0 P1 Major gaps, 0 P2 Defer enhancements. Status: **PRODUCTION READY (100.0% CONFORMANCE)**.
- **Completed Remediations (Strict Basic Design 1:1 Pure MVP)**:
  1. **2D Spatial Floorplan Blueprint CAD Mode Stripped (`CHK-SCR-S06-EXTRA-004`)**: Removed CAD blueprint rendering and view switcher; focused screen exclusively on standard responsive Table Cards Grid per Basic Design §3.28.1 and Mobile Rule 1 (§4.6.1).
  2. **Live Occupancy Shift Simulation Removed (`CHK-SCR-S06-EXTRA-003`)**: Removed simulated SEATED / RESERVED / BUSSING badges and toggle; master table configuration displays clean Active / Inactive status.
  3. **Table Shape Geometry Inputs Removed (`CHK-SCR-S06-EXTRA-002`)**: Removed physical shape dropdown and table card badges; entity restricted strictly to Basic Design fields (`name`, `capacity`, `sort_order`, `seat_tags`, `is_active`).
  4. **Dining Zone Classification Removed (`CHK-SCR-S06-EXTRA-001`)**: Removed zone dropdown filter and table card zone badges to maintain 1:1 purity with Basic Design §3.28.1 (DDL proposal retired).
- **Accepted Deviations & Waivers**: 3 approved enhancements remain: State Dock dev presets (`WAIVER-S06-004`), filter tune drawer (`WAIVER-S06-005`), and mobile quick-return sticky search bar (`WAIVER-S06-006`).
- **Backend REST API Proposal**:
  - `PUT /api/v1/shop/tables/reorder`: Batch atomic update of table `sort_order` sequence for reservation ledger ordering (S-09).
- **Route & Screen ID Reconciliation**:
  - Keep canonical `/shop/tables` (S-06); preserve aliases `/shop/s06` and legacy `/shop/s21`.

## S-07 Verification and Remediation Completed (Strict BD Pure MVP)

- The S-07 checklist was audited, remediated in prototype code, and verified under run `GAP-20261020-140200` against Basic Design §1.3, §3.19, §3.19.1, §4.9 and mockup implementation `docs/06_mockup/shop/js/screens/s07-shop-info.js`.
- Total evaluated items: 74 (74 active, 0 excluded).
- Breakdown: 74 `MATCH`, 0 `MISSING_IN_MOCK`, 0 `CONFLICT`, 0 `EXTRA_IN_MOCK`, 0 `UNCLEAR`.
- Requirement Conformance: **100.0%** (74 / 74).
- Mockup Alignment Rate: **100.0%** (74 / 74).
- Review Coverage: **100.0%** (74 / 74 approved).
- Severity Profile: 0 P0 Blockers, 0 P1 Major gaps, 0 P2 Defer enhancements. Status: **READY**.
- **Completed Remediations (Plan B Strict BD Pure MVP)**:
  1. **Staff Permissions (`CHK-SCR-S07-PERM-003`)**: Enabled `shop_staff` permissions to edit and delete menu items, add new menu items, upload gallery photos, set cover photos, and delete photos per Basic Design §3.19 (L963: "shop_staff は閲覧のみ(画像・メニューは編集可)").
  2. **Audit Logging (`CHK-SCR-S07-DB-007`)**: Implemented `logAudit()` logging to `operation_logs` (persisted in localStorage `s07_operation_logs` and `shop_operation_logs`) and wired into all shop profile, menu, and photo mutations per BD §3.19 (L964) and DB §3.26.
  3. **Pkg 1 Minimal Scope (`CHK-SCR-S07-DISP-011`, `GAP-005`)**: Removed Cuisine Genres and Facilities & Amenities display and editing from Section 1 per BD §3.19 ① ("Pkg1では非表示").
  4. **Brand Color Alignment (`CHK-SCR-S07-ACTN-006`)**: Removed non-spec preset buttons; standard HEX color input and WCAG AA contrast evaluator retained per BD §3.19 ⑤.
  5. **Payment QR Pure Image (`CHK-SCR-S07-DB-006`, `GAP-003`)**: Removed `kbzMerchantCode` field and retired DDL proposal; strictly image-only per BD §3.19 ③ and DB §3.6.
  6. **Map Pin Modal Clean-up (`CHK-SCR-S07-GAP-004`)**: Removed township quick presets to strictly match BD §3.19 ②.
  7. **Out-of-Scope Drawer Clean-up (`CHK-SCR-S07-ACTN-010`)**: Removed dead Tax Certificate drawer and handlers.
- **Technical Proposal Synchronization**:
  - **Database**: 0 DDL proposals. S-07 strictly complies with PostgreSQL tables `shops`, `shop_phones`, `menus`, `shop_images`, and `operation_logs`.
  - **API**: Formalize `PUT /api/v1/shop/profile`, `PUT /api/v1/shop/phones`, `GET/POST/PUT/DELETE /api/v1/shop/menus`, and `POST /api/v1/shop/images/upload`.
  - **Route**: Keep canonical `/shop/shop-info` (S-07); preserve aliases `/shop/s07` and legacy `/shop/s05`.

## S-08 Scoped Result & Alignment Update (2026-10-20)

- The S-08 checklist was revalidated against Basic Design v2.3 (2026-10-18 revision) and mockup evidence (`s08-booking-link.js`), and Option 1 remediation was completed on 2026-10-20 upon user approval.
- **52 active items (3 removed/excluded)**: 44 `MATCH`, 0 `MISSING_IN_MOCK`, 0 `CONFLICT`, 8 `EXTRA_IN_MOCK`, 0 `UNCLEAR`.
- **Metrics**: Conformance Rate `100.0%`, Mockup Alignment Rate `84.6%`, Review Coverage `100.0%` (52/52 approved, 0 pending review, 0 rejected). Release Readiness: `READY_WITH_ACCEPTED_DEVIATIONS`.
- **Remediations & Alignments Completed on 2026-10-20**:
  - Basic Design §3.40 ② (L2150) Alignment: Added explicit "Recommended" (`s08_recommended`) badge to the SVG download button for high-resolution print usage.
  - `CHK-SCR-S08-DISP-010` (`MATCH / APPROVED`): Step-by-step setup guide for Google Maps / Google Business Profile booking link implemented as a 4-step accordion with the MapPin icon (`#EA4335`) in both English and Myanmar.
  - `CHK-SCR-S08-ACTN-011` (`MATCH / APPROVED`): Accordion expansion/collapse handler wired via `ScreenS08.toggleGuide('google')`.
  - `CHK-SCR-S08-GAP-005` (`MATCH / APPROVED`): Alignment gap closed; 0 P1 alignment gaps remain in S-08.
  - `CHK-SCR-S08-DISP-008`, `API-003`, `GAP-002` (`REMOVED_FROM_SOURCE / APPROVED`): Premature Channel Performance analytics tracking widget, endpoint dependency, and gap item surgically removed from prototype and checklist per Basic Design §3.40 (L2173), which defers UTM channel analytics to post-Pkg1 (B-60).
- **Accepted Permanent Waivers (100% Sign-Off)**:
  - `WAIV-S08-001` & `WAIV-S08-002`: Tabletop acrylic standee preview mode toggle (`DISP-005`, `ACTN-005`).
  - `WAIV-S08-003`: Social sharing shortcuts and Story launcher bar (`DISP-009`, `ACTN-009`, `ACTN-010`, `GAP-004`).
  - `WAIV-S08-004`: State Dock demo scenario switcher DevTool (`ACTN-008`).
  - `WAIV-S08-005`: Standee A6 printable PDF export proposal (`GAP-003`).

## S-08 Technical Proposal Synchronization

| Area | Decision |
|---|---|
| Database | No DDL proposal required. S-08 directly reuses existing columns (`shops.slug`, `shops.status`, `shops.logo_url`) from `docs/01_bd/EzBookNow_DB設計書.md §3.6`. |
| API | `GET /api/v1/shop/booking-link/standee-pdf` proposed as an enhancement to generate print-ready A6 tabletop standee PDFs. |
| Route | Keep `/shop/booking-link` as authoritative S-08 route; keep `/shop/qr` as convenient short route alias. |

## S-03 Scoped Result & Alignment Update (2026-11-06)

- Remediated, grilled, and verified S-03 under run `GAP-20261106-102000` against Basic Design v2.3 and `s03-security.js`.
- **40 active items (8 excluded)**: 40 `MATCH`, 0 `MISSING_IN_MOCK`, 0 `CONFLICT`, 0 `EXTRA_IN_MOCK`, 0 `UNCLEAR`.
- **Exclusions (8 items)**: 5 backend API proposals (`API-001` through `API-004`, `GAP-003`) categorized as `BACKEND_PROPOSAL_ONLY`, 2 developer testing fixtures (`ACTN-007`, `STAT-005`) categorized as `DEVTOOL_FIXTURE_EXCLUDED`, and 1 omitted widget (`DISP-007`) categorized as `REMOVED_FROM_SOURCE`.
- **Aligned to MATCH (3 items)**: Client-side tab navigation (`STAT-001`) fulfilling the 3 functional sections under BD §0.2 layout flexibility, immediate revocation feedback toast (`STAT-004`), and canonical inbound route (`NAVI-001`).
- **Metrics**: Conformance Rate `100.0%`, Mockup Alignment Rate `100.0%`, Review Coverage `100.0%` (40 approved, 0 pending, 0 revalidation required). Release Readiness: `PRODUCTION_READY`.
- Implemented and verified: 2-step authenticator migration wizard (`CHK-SCR-S03-VALD-006`), remote session revocation confirmation modal (`CHK-SCR-S03-ACTN-006`), display language `Components.customSelect` dropdown with `mockDb` persistence (`CHK-SCR-S03-ACTN-008`), password change email notification notice (`CHK-SCR-S03-ACTN-001`), centralized catalog mapping (`CHK-SCR-S03-NOTI-001`), and `mockDb` schema mirror (`CHK-SCR-S03-DB-001`, `DB-002`, `DB-003`).
- Pure 100% BD Conformance and Alignment achieved with zero open blockers.
- Headless multi-device visual capture verified across all 3 viewports: Mobile (390px), Tablet (768px), Laptop (1366px).

## S-03 Technical Proposal Synchronization

| Area | Decision |
|---|---|
| Database | 0 DDL proposals. `shop_users.preferred_lang`, `auth.mfa_factors`, and `operation_logs` are simulated via `mockDb` backed by `localStorage` and displayed in State Dock DevTool. |
| API | API endpoints (`API-001` through `API-004`, `GAP-003`) are approved as client-side simulated contracts via `mockDb` for the frontend mockup prototype. |
| Route | `/shop/security` is the canonical route; Tab 1 houses Password + Language Dropdown, while Tabs 2 & 3 maintain strict isolation. |

## Core-Level Decisions

- LINK-001 is approved after S-05, S-06, and S-07 readiness updates were synchronized into the S-01 gatekeeper and the menu action was verified to open the Menus tab directly.
- Owner-only booking activation is approved after the State Dock role and portal auth state were synchronized and the activation guard was verified.
- Human re-review is required for the S-01 FL-04 Demo Dock, Approved status, and screen-flow points recorded in the checklist.
- Deferred screens and their decisions are excluded from this report.

## S-09-A Scoped Result & Alignment Update (2026-10-21)

- The S-09-A checklist was remediated and revalidated against Basic Design v2.3 (2026-10-18 revision) and mockup evidence (`s09a-booking-modal.js`).
- **52 active items**: 52 `MATCH`, 0 `MISSING_IN_MOCK`, 0 `CONFLICT`, 0 `EXTRA_IN_MOCK`, 0 `UNCLEAR`.
- **Metrics**: Conformance Rate `100.0%`, Mockup Alignment Rate `100.0%`, Review Coverage `100.0%` (52/52 approved, 0 revalidation required, 0 pending review; 0 P0, 0 P1, 0 P2).
- **Remediated Gaps & Conflicts (BD 2026-10-18 SSOT Alignment)**:
  - `CHK-SCR-S09A-ACTN-008` (`MATCH / APPROVED`): Removed Viber button from desktop modal header and mobile card header box in `s09a-booking-modal.js` per BD §3.17 ("有料化フェーズのみ活性(Pkg1は非表示)").
  - `CHK-SCR-S09A-DISP-002`, `CHK-SCR-S09A-GAP-001` (`MATCH / APPROVED`): Basic Design §3.17 & §3.14 restored store phone callback verification for guest bookings (`guest_phone_verified_at`). Obsolete "Phone Verified via SMS OTP" badge replaced with store callback verification indicator.
  - `CHK-SCR-S09A-DISP-005` (`MATCH / APPROVED`): Excluded guest bookings from BAT-02 30-min auto-confirm timer; displays store callback phone verification advisory notice. Registered member bookings retain BAT-02 auto-confirm countdown banner.
  - `CHK-SCR-S09A-ACTN-001` (`MATCH / APPROVED`): Added mandatory "Called to confirm (電話で確認しました)" checkbox on approval button for guest bookings before confirming and records `guest_phone_verified_at`.
  - `CHK-SCR-S09A-VALD-003`, `CHK-SCR-S09A-GAP-002` (`MATCH / APPROVED`): Extended undo no-show deadline check in `s09a-booking-modal.js` to visit date + 7 days (`billing_settings.auto_complete_days`).
  - `CHK-SCR-S09A-STAT-006`, `CHK-SCR-S09A-GAP-006` (`MATCH / APPROVED`): Added offline mode banner and disabled status mutations (Approve, Reject, Check-in, No-show, Complete) when offline per BD §3.16.
  - `CHK-SCR-S09A-ACTN-010`, `CHK-SCR-S09A-GAP-005` (`MATCH / APPROVED`): Removed 'Restore to Confirmed' extra button on cancelled reservations per BD §3.17 & C-08.
- **Accepted Prototype Waivers / Segregated DevTools**:
  - `CHK-SCR-S09A-ACTN-009`, `CHK-SCR-S09A-GAP-004`: State Dock DevTool preset sandboxing (`DEVTOOL-SANDBOX-001`) segregated as DevTool artifact.
  - `CHK-SCR-S09A-DISP-007`, `CHK-SCR-S09A-DISP-008`: Excluded unbacked specs from BD §3.17 (`UNBACKED-SPEC-001`).

## S-09-B Scoped Result & Alignment Update (2026-10-21)

- The S-09-B checklist was completely remediated, verified, and approved against Basic Design v2.3 and mockup implementation (`s09b-new-booking-modal.js`).
- **65 active items**: 65 `MATCH`, 0 `MISSING_IN_MOCK`, 0 `CONFLICT`, 0 `EXTRA_IN_MOCK`, 0 `UNCLEAR`.
- **Metrics**: Conformance Rate `100.0%`, Mockup Alignment Rate `100.0%`, Review Coverage `100.0%` (65/65 approved, 0 pending; 0 P0, 0 P1, 0 P2). Status: `READY_FOR_RELEASE`.
- **Full Remediation Summary (All 12 Items Aligned to MATCH)**:
  - `CHK-SCR-S09B-NAVI-003` (`MATCH`): Implemented keyboard ESC dismissal, Tab focus trapping, and initial autofocus on phone input.
  - `CHK-SCR-S09B-DISP-009 / GAP-005` (`MATCH`): Added optional customer email field (`#new-book-email`) with format validation, draft auto-save, and `guest_email` capture.
  - `CHK-SCR-S09B-DISP-013 / DB-005 / GAP-004` (`MATCH`): Added subscription `trial_ended` 403 blocking banner, submit button disablement, and StateDock simulator preset.
  - `CHK-SCR-S09B-VALD-005` (`MATCH`): Implemented `isTableReservedAtSlot()` with real-time reservation collision checking against `MockData.shopReservations`, displaying `[Reserved]` indicator in custom select.
  - `CHK-SCR-S09B-ACTN-007 / STAT-004` (`MATCH`): Handled 409 slot collision on submit with `#s03b-conflict-banner` and alternative slot proposals (`+30m`, `+60m`, and `Auto Table`).
  - `CHK-SCR-S09B-STAT-006` (`MATCH`): Displayed verbal contact policy notice in `#s03b-offline-banner` adhering to BD §3.15 prohibition of automatic table reassignment without customer verbal confirmation.
  - `CHK-SCR-S09B-ACTN-008 / DB-004` (`MATCH`): Implemented synchronous audit log recording for manual reservation creations persisting to `operation_logs`.
  - Multi-device captures passed: `S-09-B-full-mobile-390_20261021_145451.png`, `S-09-B-full-tablet-768_20261021_145451.png`, `S-09-B-full-laptop-1366_20261021_145451.png`. Zero raw emojis verified.

## S-09 Scoped Result & Post-Fix Verification (2026-10-21)

- The S-09 checklist completed dual-subagent post-fix verification following remediation:
- **100.0% Requirement Conformance Rate** ($54 / 54$):
  - `CHK-SCR-S09-DISP-007` & `GAP-005` (`MATCH`): The reinstated `要折返確認 / Call-back Required` badge is verified across Day/Week, Month, and List views. Approving a reservation records `guest_phone_verified_at` and transitions the badge to `Phone Verified`.
  - `CHK-SCR-S09-DISP-003` (`MATCH`): Unchecked-in warning badge tooltip in `i18n.js:L1391` updated with BAT-11 7-day auto-complete policy clause.
  - `CHK-SCR-S09-VALD-004` & `CHK-SCR-S09-ACTN-006` (`MATCH`): `s09a-booking-modal.js:L81` dynamic calculation enforces the 7-day reversal window (`billing_settings.auto_complete_days`) per BD §3.16 L750 and §3.17 L769.
  - 0 P0 Blockers / 0 P1 Major Gaps / 6 P2 Prototype Extensions (Waiver WAIV-S09-001 + 5 UX enhancements). Release status: **READY**.

Source and evidence hashes for the scoped S-01 run are recorded in [run_manifest_GAP-20261015-124227.json](../manifests/run_manifest_GAP-20261015-124227.json).
Source and evidence hashes for the scoped S-04 run are recorded in [run_manifest_GAP-20261019-155500.json](../manifests/run_manifest_GAP-20261019-155500.json).
Source and evidence hashes for the scoped S-07 run are recorded in [run_manifest_GAP-20261020-130000.json](../manifests/run_manifest_GAP-20261020-130000.json).
Source and evidence hashes for the scoped S-09 run are recorded in [run_manifest_GAP-20261021-164500.json](../manifests/run_manifest_GAP-20261021-164500.json).
Source and evidence hashes for the scoped S-09-A run are recorded in [run_manifest_GAP-20261021-094500.json](../manifests/run_manifest_GAP-20261021-094500.json).
Source and evidence hashes for the scoped S-09-B run are recorded in [run_manifest_GAP-20261021-095500.json](../manifests/run_manifest_GAP-20261021-095500.json).
Source and evidence hashes for the scoped FEAT-NAV run are recorded in [run_manifest_GAP-20261022-143000.json](../manifests/run_manifest_GAP-20261022-143000.json).

## FEAT-NAV Scoped Result: Navigation Drawer & Collapsible Sidebar Menu (2026-10-22)

- The FEAT-NAV checklist was generated, verified, and remediated against Basic Design §4.1, §4.2.2, §4.3.2, §4.6.1, §4.6.2 and mockup implementations (`components.js`, `layouts.css`, `app.js`).
- **22 active items**: 17 `MATCH`, 0 `MISSING_IN_MOCK`, 0 `CONFLICT`, 5 `EXTRA_IN_MOCK`, 0 `UNCLEAR`.
- **Metrics**: Conformance Rate `100.0%`, Mockup Alignment Rate `77.3%`, Review Coverage `100.0%` (0 P0, 0 P1, 5 P2 accepted deviations). Status: `PASSED`.
- **Findings & Remediation Log**:
  - `CHK-FEAT-NAV-RULE-002` (MATCH / APPROVED): Role-based access control (RBAC) menu filtering discrepancy remediated. Per BD §4.3.2, S-06 (Tables) and S-04 (Staff Accounts) are dynamically hidden when the active role is `shop_staff` in `shopSidebar()` and mobile bottom nav adapts to Shop Info. Verified across 3 device tiers (mobile 390, tablet 768, laptop 1366) and approved by user.
  - `CHK-FEAT-NAV-RULE-004` (EXTRA_IN_MOCK / P2 / ACCEPTED_DEVIATION): Post-Pkg1 screens (S-51..S-63) are partitioned into a separate "Future Releases" collapsible group for prototype preview.
  - `CHK-FEAT-NAV-RULE-005` (EXTRA_IN_MOCK / P2 / ACCEPTED_DEVIATION): Store branch switcher in sidebar brand header is included for post-Pkg1 C-52 multi-branch prototype preview, whereas BD §4.2.2 MVP operates on a 1-owner 1-shop basis.
  - `CHK-FEAT-NAV-RULE-006` (EXTRA_IN_MOCK / P2 / ACCEPTED_DEVIATION): Header notification bell trigger is retained for S-53 preview, whereas BD §4.2.2 delegates Pkg1 store notifications to S-09 ledger badges and emails.
  - Responsive ergonomics passed: 290px fixed desktop sidebar, off-canvas drawer collapse under 1024px/768px with 44x44px hamburger trigger, `#sidebar-overlay` with blur filter and click-outside dismissal, Smart Layout state preservation in `app.js`, and bottom mobile navigation bar (`shopMobileNav`).


## FEAT-NAV Remediation & Verification Result: Navigation Drawer & Console Shell (2026-11-04)

- **Checked & Remediated Scope**: Full audit and remediation of `FEAT-NAV` against Basic Design §4.1, §4.2.2, §4.3.2, §4.5, §4.6.1, §4.6.2, §4.8 and prototype implementation (`components.js`, `layouts.css`).
- **28 Active Items**: 18 `MATCH`, 0 `MISSING_IN_MOCK`, 0 `CONFLICT`, 10 `EXTRA_IN_MOCK` (All approved as accepted deviations).
- **Final Metrics**: Conformance Rate **100.0%**, Mockup Alignment Rate **64.3%**, Review Coverage **100.0%** (0 P0, 0 P1, 0 P2 Blockers). Status: `READY_FOR_PACKAGE_1`.
- **Key Remediations**:
  - `CHK-FEAT-NAV-RULE-005` (MATCH / APPROVED): Multi-branch store switcher enabled in sidebar and console header when $\ge 2$ shops per BD §4.2.2 revisions (2026-10-25 & 2026-10-30). Active store session switching and branch listing verified.
  - `CHK-FEAT-NAV-RULE-008` (MATCH / APPROVED): Console header language selector restricted to 2 choices (EN and MM) by default per BD §4.2.2; Japanese (JA) is dynamically added only when `preferred_lang === 'ja'`.
  - `CHK-FEAT-NAV-RULE-012` (MATCH / APPROVED): Persistent full-width offline alert banner (`Components.shopOfflineBanner()`) implemented with `wifiOff` SVG icon, offline cache explanation (Today $\pm 7$ days), and direct link to S-10 Manual Booking per BD §4.6.2 L2632 & §4.8 L2679.
  - `CHK-FEAT-NAV-PURP-004` (EXTRA_IN_MOCK / APPROVED / ACCEPTED_DEVIATION): Symmetrical 5-tab floating bottom navigation bar with raised central FAB and radial speed dial approved as mobile ergonomics enhancement.
  - `CHK-FEAT-NAV-RULE-011` (EXTRA_IN_MOCK / APPROVED / ACCEPTED_DEVIATION): Secondary 'System Settings' group (Design System & Appearance) in sidebar approved as prototype navigation helper.
- **Multi-Device Evidence Verified**: 3-device headless captures verified across Mobile 390px, Tablet 768px, and Laptop 1366px (`S-01-full-*-1366_20261104_162934.png`).

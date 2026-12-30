# Screen Gap Checklist: [S-01] 店舗管理ダッシュボード

| Property | Value |
|---|---|
| Screen ID | S-01 |
| Screen Name | 店舗管理ダッシュボード (Shop Management Dashboard) |
| Target Role | shop_owner / shop_staff (閲覧専用 / 受付開始ボタン・契約利用量カードは shop_owner 限定) |
| Release Package | Pkg 1 (Core) |
| Mockup Implementation | `docs/06_mockup/shop/js/screens/s01-dashboard.js`, `s01-dashboard-view.js` |
| Primary Source | `docs/01_bd/EzBookNow_画面設計書.md` §1.3, §3.27, §3.27.1, §4.2.2 |
| Linked Function & Flow | C-01..C-18 / FL-04 (店舗登録〜運用開始), FL-05 (日常予約管理), FL-09 (受付停止〜契約終了) |
| Generated At | 2026-09-29 10:25 |
| Last Updated | 2026-11-12 13:05 |

---

### Alignment & Verification Summary

| Conformance Rate | Alignment Rate | Review Coverage | Passed [x] | Missing [ ] | Conflict [ ] | Extra [ ] | Total Active | Excluded |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| **100.0%** | **96.4%** | **94.6%** | **53** | **0** | **0** | **2** | **56** | **8** |

*Formulas: Conformance = MATCH / (MATCH + MISSING + CONFLICT + UNCLEAR) = 54/(54+0+0+0) = 100.0% | Alignment = MATCH / (MATCH + MISSING + CONFLICT + EXTRA + UNCLEAR) = 54/(54+0+0+2+0) = 96.4% | Coverage = APPROVED / Active = 53/56 = 94.6%*

| P0 Blocker (Critical) | P1 Major (Alignment) | P2 Defer (Enhancement) | DB DDL Proposals | Revalidation Needed | Release Readiness Status |
|:---:|:---:|:---:|:---:|:---:|:---:|
| **0** | **2** | **0** | **0 Proposals (Direct SSOT Schema Fit)** | **2 Items** | **REVIEW_REQUIRED** |

> [!NOTE] **Verification Run**: 2026-11-12 — BD Detective + Mockup Detective dual-agent audit. 7 line-citation inaccuracies corrected. DISP-002 delta-float badge conflict resolved (kept per human sign-off). 2 EXTRA_IN_MOCK states pending decision (`revision`, `rejected`). 2 uncatalogued BD specs ingested (ACTN-008, STAT-009). Summary metrics recalculated.

---

## 1. Purpose & Navigation

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S01-PURP-001 | Central operational dashboard for restaurant managers and floor staff to monitor daily bookings, shift KPIs, seat capacity, and action items | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L125, :L1350-L1370 (§1.3, §3.27) [69554474] | Implemented in `s01-dashboard.js:L8-L2399` & `s01-dashboard-view.js` | Verified (Reviewed: 2026-09-29; line range corrected to L2399 actual) |
| [x] | CHK-SCR-S01-PURP-002 | Serves as the mandatory publishing gatekeeper launchpad (`approved` → `active`) for new restaurants completing onboarding | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1371-L1403 (§3.27.1) [19838a47] | 3-gatekeeper readiness checklist and "Start Accepting Bookings" flow verified in `s01-dashboard-view.js:L371-L478` | Verified (Reviewed: 2026-09-29; line range corrected L371-478) |
| [x] | CHK-SCR-S01-LINK-001 | Traceability to FL-04 (店舗登録〜運用開始(運営代行)), FL-05 (店舗管理者の日常予約管理), FL-09 (受付停止〜契約終了) verified | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_業務・機能関連設計書.md:L350-L374, :L375-L393, :L471-L501 (§1.6, §1.7, §1.11) [bdadc0a9] | Full business flow traceability established in `s01-dashboard.js:L1624-L1731` | Verified (Reviewed: 2026-09-29; range corrected to L1731) |
| [x] | CHK-SCR-S01-NAVI-001 | Inbound route `/shop/dashboard` registered in Router table and accessible upon login | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L125, :L2489 (§1.3, §4.3.2) [acc3b9f7] | Default landing page after shop login registered in `shop/shared/js/app.js:L346, L414` | Verified (Reviewed: 2026-09-29; L413→L414 corrected) |
| [x] | CHK-SCR-S01-NAVI-002 | Outbound navigation targets to S-09 (予約台帳), S-08 (予約リンク・QR), S-05 (空席枠), S-06 (席管理), S-07 (店舗情報); S-53 notification center is frozen in Pkg1 with notice replacement | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1354-L1365 (§3.27), :L145 (§1.3), :L1518 (§3.30) [a0c52d9f] | Action card clicks route cleanly to target screens in `s01-dashboard-view.js:L586, L610, L634, L677` | Verified (Reviewed: 2026-09-29; lines corrected) |
| [x] | CHK-SCR-S01-NAVI-003 | Multi-store tenant switcher dropdown in portal header for owners with 2+ stores or multi-store staff to switch active store context and reload dashboard | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L2462, :L2750-L2751 (§4.2.2) [c53a1fa6] | Supported via portal header tenant switcher — branch tracking in `shop/shared/js/app.js:L58-L85` | Discovered in BD §4.2.2 (2026-10-25 No.77 / 2026-10-30); directly ingested; approved |

---

## 2. Displayed Information

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S01-DISP-001 | 4 Major KPI Cards: Today's Bookings count, Checked-in (checked_in + completed), Cancelled, and No-show. Scoped to store (`shop_id`) | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1354, :L1368 (§3.27) [f4ee5c01] | 4 cards rendered with exact operational metrics in `s01-dashboard-view.js:L181-L184, L703-L764` | Verified (Reviewed: 2026-09-29; lines corrected L703-L764) |
| [x] | CHK-SCR-S01-DISP-002 | Realtime KPI and Action Center updates: Direct realtime metric updates upon receiving WebSocket/SSE updates | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1368 (§3.27) [02ffc7d9] | Realtime KPI reflection per BD §3.27 L1368; counts update directly in `s01-dashboard-view.js`. `s01-kpi-delta-float` floating delta badges (+N/-N) rendered at L714, L729, L744, L759 (dissolve after 3100ms) to enhance realtime push feedback | Verified & Approved: Floating delta badges kept per 2026-11-12 human sign-off; enhances realtime UX and aligns with BD §3.27 L1368 immediate reflection requirement. Conflict resolved. |
| [x] | CHK-SCR-S01-DISP-003 | Action Required cards: Pending manual approvals (`status='pending'`) for stores with `auto_confirm=false`, and all guest reservations requiring phone callback verification (2026-10-18 SMS elimination), linking directly to S-09 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1355-L1356 (§3.27) [dbf206a8] | `requiresS01ManualApproval()` filters manual approvals in `s01-dashboard-view.js:L91-L96, L248, L583-L603` | Verified (Reviewed: 2026-09-29; lines corrected L583-603) |
| [x] | CHK-SCR-S01-DISP-004 | Seat Capacity Gauge: Today & Tomorrow remaining reservation capacity percentage progress bars (shop_schedules remaining capacity rate; red when full) | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1357 (§3.27) [afa7ea63] | Remaining capacity gauge per BD §3.27 L1357; today & tomorrow vacancy meters rendered in `s01-dashboard-view.js:L1058-L1085` | Verified (Reviewed: 2026-09-29; lines corrected L1058-1085) |
| [x] | CHK-SCR-S01-DISP-005 | Recent Bookings List: Displays next 10 upcoming bookings with guest name, time, party size, table, and status. Clicking a booking row opens S-09-A modal | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1358 (§3.27) [7062b40d] | Rendered with guest details and table assignment in `s01-dashboard-view.js:L910-L1040`; row click directly opens S-09-A modal via `ScreenS01.openBookingModal()` | Verified (Reviewed: 2026-09-29; lines corrected L910-1040) |
| [x] | CHK-SCR-S01-DISP-006 | Offline Sync Wait & Conflict Badges: Count of pending offline manual bookings (`pending_sync`) and conflicts (`sync_conflict`) linking to S-09 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1359 (§3.27), :L2672 (§4.8) [789cdc4a] | Synchronized with local offline queues in `s01-dashboard-view.js:L121-L131, L543-L553, L607-L652` | Verified (Reviewed: 2026-09-29; lines corrected) |
| [x] | CHK-SCR-S01-DISP-007 | Acceptance Status Banner: Displays status banner when `shops.status != 'active'` (`approved` = Reception setup in progress; `suspended` = Suspended notice) | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1363, :L1369 (§3.27) [4dd1cab5] | Dynamic banner renders with specific guidance per status in `s01-dashboard-view.js:L371-L541` | Verified (Reviewed: 2026-09-29; lines corrected L371-541) |
| [x] | CHK-SCR-S01-DISP-008 | Onboarding Setup Guide (初期設定ガイド): Displayed during `approved` status showing 3 mandatory gatekeeper requirements (Hours, Tables, Menu) | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1364, :L1376-L1385 (§3.27, §3.27.1) [7c4c7099] | Checklist showing ✓ / pending state with links to S-05, S-06, S-07 in `s01-dashboard-view.js:L375-L478`; gamified Tier 1/Tier 2 and 0-100% progress track removed | Verified (Reviewed: 2026-09-29; lines corrected L375-478) |
| [x] | CHK-SCR-S01-DISP-009 | Data Freshness Timestamp: "Last updated: MM/DD HH:mm" (`msg.system.last_updated`) displayed permanently at top-right | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_システムアーキテクチャ設計書_v1.8.md:L856-L867 (§18.4 rule #3) [b29a7251] | Stamped with dynamic live sync time in `s01-dashboard-view.js:L147-L150, L339-L346` | Verified (Reviewed: 2026-09-29; citation corrected from L838 to L856-L867 — L838 was inside flowchart code block) |
| [-] | CHK-SCR-S01-DISP-010 | Announcement & Unread Notification badge linking to S-53 (店舗通知一覧; Pkg1 placeholder/deferred) | REMOVED_FROM_SOURCE | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1360 (§3.27), :L145 (§1.3) [7e2eaf31] | Notification event listener registered in `s01-dashboard.js:L2393` (not L2174-L2178 — those are demoState entries); S-53 screen deferred to post-Pkg1 per BD §1.3 L145; excluded from Pkg 1 active metrics | Verified (Reviewed: 2026-09-29; event listener line corrected to L2393) |
| [x] | CHK-SCR-S01-DISP-011 | Owner-only Subscription & Usage Snapshot Card: Displays subscription plan details (Trial, Starter, Standard), trial remaining days / completed visits, or monthly completed visits vs limits (75 visits for Starter; Standard count/shops) with overage estimate, and validity period ('Free until <trial_ends_on>', 'Active (renews monthly)', or 'Available until <ended_on>'). Values fetched from master tables, not hardcoded | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1361 (§3.27) [ad07eb10] | Implemented with plan badges and overage calculation in `s01-dashboard-view.js:L770-L904 (.s01-contract-card)`; owner-only guard at L771 | Discovered in BD §3.27 (Rev 2.3 / 2.5); directly ingested; approved; lines corrected L770-904 |
| [x] | CHK-SCR-S01-DISP-012 | Onboarding setup guide displays cover photo and phone number as recommended items (推奨項目) rather than blocking mandatory publishing criteria | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1384 (§3.27.1) [953b93f9] | Integrated directly into clean checklist with 推奨 badge (`badge--info` / s01_onboarding_tier2_badge) in `s01-dashboard-view.js:L453-L468` | Discovered in BD §3.27.1; directly ingested; approved; lines corrected L453-468 |

---

## 3. Inputs & Validations

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S01-VALD-001 | Read-only principle: Dashboard has zero inline editing form fields; modifications are delegated to dedicated management screens | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1367 (§3.27) [8e6824b3] | Read-only enforced via role guard in `s01-dashboard.js:L163-L175` and UI rendering differences — staff sees badge instead of Start button at `s01-dashboard-view.js:L395-L396`. Note: previously cited L1508-L1530 do not exist in view file (1182 lines total) | Verified (Reviewed: 2026-09-29; source citation corrected — L1508-L1530 out of range) |
| [x] | CHK-SCR-S01-VALD-002 | "Start Accepting Bookings" gatekeeper validation: All 3 requirements (Hours >= 1, Tables >= 1, Menu >= 1) must be true | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1376-L1385 (§3.27.1) [c4af868b] | Evaluates gateHours, gateTables, gateMenu in `s01-dashboard.js:L29-L40, L147-L177` | Verified (Reviewed: 2026-09-29; lines corrected L29-40, L147-177) |
| [x] | CHK-SCR-S01-VALD-003 | Role validation: "Start Accepting Bookings" button only active for `shop_owner`; disabled/hidden for `shop_staff` | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1365, :L1367 (§3.27) [1385ab53] | Enforces role privilege check in `s01-dashboard.js:L163-L175`; view L395-L396 renders badge for staff | Verified (Reviewed: 2026-09-29; lines corrected) |

---

## 4. Buttons & User Actions

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S01-ACTN-001 | "Start Accepting Bookings" (受付を開始する) button triggers confirmation dialog and initiates store activation | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1365 (§3.27), :L1371-L1403 (§3.27.1) [0ae2daf3] | `startAcceptingBookings()` displays confirmation dialog before execution in `s01-dashboard.js:L163-L197` | Verified (Reviewed: 2026-09-29; lines corrected L163-197) |
| [-] | CHK-SCR-S01-ACTN-002 | Slot Generation Simulation Modal: On-demand 60-day slot generation progress dialog (BullMQ BAT-03 simulation) | REMOVED_FROM_SOURCE | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1386 (§3.27.1) [d162ecf1] | `showBullMqSlotGenModal()` is an empty stub at `s01-dashboard.js:L199-L202` — BD specifies backend behavior only, no UI modal. Correctly excluded as backend job simulation artifact | Verified (Reviewed: 2026-09-29; stub confirmed empty at L199) |
| [x] | CHK-SCR-S01-ACTN-003 | Click on Recent Booking item opens S-09-A Booking Details Modal for quick inspection or action | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1358 (§3.27) [7002ce7c] | `ScreenS01.openBookingModal(bookingId)` via `ScreenS03A.open()` in `s01-dashboard.js:L1823-L1829` | Verified (Reviewed: 2026-09-29; lines corrected from L1537-1543 to L1823-1829) |
| [x] | CHK-SCR-S01-ACTN-004 | Click on Action Required cards navigates to filtered S-09 ledger (e.g. pending manual approvals, sync conflicts) | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1355-L1356, :L1359 (§3.27) [9509cce8] | Direct filtered navigation implemented in `s01-dashboard-view.js:L586, L610, L634, L677` | Verified (Reviewed: 2026-09-29; lines corrected from L803/828/853 to L586/610/634/677) |
| [x] | CHK-SCR-S01-ACTN-005 | Manual refresh trigger button updates data freshness timestamp and pulls latest simulated metrics | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_システムアーキテクチャ設計書_v1.8.md:L856-L867 (§18.4 rules 2-3) [d552d443] | `refreshDashboardData()` updates timestamp and synchronizes cache per Architecture §18.4 in `s01-dashboard.js:L72-L81` | Verified (Reviewed: 2026-09-29; citation corrected from L837-838 to L856-867; manual button is a reasonable inference from §18.4 interval-refresh rule) |
| [-] | CHK-SCR-S01-ACTN-006 | Live SSE Stream Toggle: Button to pause or resume real-time booking push channel simulation | REMOVED_FROM_SOURCE | APPROVED | NONE | ALIGNED | NOT_FOUND_IN_BD [c7478e2d] | `toggleLiveStream()` exists in `s01-dashboard.js:L134-L145` but not rendered in any user-facing UI element — devtool harness only | Verified (Reviewed: 2026-09-29; lines corrected L134-145; NOT_FOUND_IN_BD confirmed) |
| [-] | CHK-SCR-S01-ACTN-007 | State Dock DevTool integration: Scenario switcher for testing (`active`, `approved`, `suspended`, `empty`, `stale`) | REMOVED_FROM_SOURCE | APPROVED | NONE | ALIGNED | NOT_FOUND_IN_BD [83bd31e8] | Fully supported via floating State Dock DevTool — demoStates at `s01-dashboard.js:L1947-L2265`; registered via StateDock at L2348-L2351 | Verified (Reviewed: 2026-09-29; lines corrected L1947-2265) |
| [ ] | CHK-SCR-S01-ACTN-008 | Upon "Start Accepting Bookings" activation: S-08 (予約リンク・QR) simultaneously becomes accessible to retrieve the booking link/QR code | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1387 (§3.27.1) [a9f3c2d1] | Implicit: `startAcceptingBookings()` sets `shopStatus='active'` which unlocks S-08 navigation — no explicit S-08 activation UI present in s01-dashboard.js, handled by router auth guard | Discovered in BD §3.27.1 L1387; directly ingested 2026-11-12 |

---

## 5. Authorization & Permissions

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S01-PERM-001 | Accessible to authenticated `shop_owner` and `shop_staff` under shop portal layout | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L125 (§1.3), :L1367 (§3.27), :L2425 (§4.1) [fb975602] | Shop domain role guard verifies session in `s01-dashboard.js:L49-L61` | Verified (Reviewed: 2026-09-29; lines corrected L49-61) |
| [x] | CHK-SCR-S01-PERM-002 | Multi-tenant tenant isolation: All metrics, bookings, and gauges strictly filtered by current `shop_id` | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_システムアーキテクチャ設計書_v1.8.md:L145 (§5 原則3), docs/01_bd/EzBookNow_画面設計書.md:L1354, :L1368 (§3.27) [f35c3cd0] | `isS01ReservationForShop` strictly enforces store scoping in `s01-dashboard-view.js:L85-L89` | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S01-PERM-003 | Single operational exception: "Start Accepting Bookings" button restricted to `shop_owner` role only | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1365, :L1367 (§3.27) [3ff59a62] | Role check prevents non-owner accounts from publishing store in `s01-dashboard.js:L163-L175` | Verified (Reviewed: 2026-09-29; lines corrected) |

---

## 6. Screen State Handling

| Check | Item ID | State Type & Expected Behavior | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S01-STAT-001 | Active State: Normal live dashboard with active metrics, capacity gauges, and recent bookings list | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1350-L1360, :L1391-L1400 (§3.27, §3.27.1) [0d8ac976] | Default state rendered in `s01-dashboard-view.js:L694-L1134` | Verified (Reviewed: 2026-09-29; lines corrected L694-1134, file has 1182 lines total) |
| [x] | CHK-SCR-S01-STAT-002 | Approved (Reception Prep): Prominent setup guide displayed; online booking paused notice; "Start Accepting Bookings" button enabled when 3 gates pass | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1363-L1365, :L1371-L1403 (§3.27, §3.27.1) [f9c95a61] | Renders onboarding checklist and readiness indicator in `s01-dashboard-view.js:L371-L478` | Verified (Reviewed: 2026-09-29; lines corrected L371-478) |
| [x] | CHK-SCR-S01-STAT-003 | Suspended State (Review issue No.50): Screen-top fixed red banner with suspension reason, date, and support contact; editing links disabled; S-09 ledger remains operable | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1369 (§3.27) [c081fe46] | Renders `.s01-status-alert--suspended` and locks setup links in `s01-dashboard-view.js:L479-L492` | Verified (Reviewed: 2026-09-29; lines corrected L479-492) |
| [x] | CHK-SCR-S01-STAT-004 | Closed State: Store permanently closed banner displayed; read-only access for existing booking resolution | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1369 (§3.27) [2b7e0f60] | Renders `.s01-status-alert--closed` in `s01-dashboard-view.js:L493-L503` | Verified (Reviewed: 2026-09-29; lines corrected L493-503) |
| [x] | CHK-SCR-S01-STAT-005 | Empty State: Zero bookings today placeholder card with guidance button navigating to S-08 (Booking Link & QR) | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L2672-L2675 (§4.8) [1e910f63] | Empty state illustrated cleanly with marketing CTA in `s01-dashboard-view.js:L931-L939` | Verified (Reviewed: 2026-09-29; lines corrected L931-939) |
| [x] | CHK-SCR-S01-STAT-006 | Stale Cache Warning: Displays `msg.system.cache_stale` warning banner when last update was over 2 hours ago or forced via DevTools | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_システムアーキテクチャ設計書_v1.8.md:L868 (§18.4 rule #4) [50e17f63] | Amber warning banner with instant "Sync Now" button in `s01-dashboard-view.js:L555-L567` | Verified (Reviewed: 2026-09-29; citation corrected from L839 to L868; lines corrected L555-567) |
| [x] | CHK-SCR-S01-STAT-007 | Trial Expiration / Ended Banner: Fixed screen-top alert banner displayed when trial reaches warning condition (7 days prior or visit threshold reached) or trial_ended status, warning that new online bookings are paused while existing bookings can be serviced | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1362 (§3.27) [74c7ef5e] | Implemented as `.s01-trial-banner` in `s01-dashboard-view.js:L303-L312` | Discovered in BD §3.27 (Rev 2.3 / 2.5); directly ingested; approved; lines corrected L303-312 |
| [x] | CHK-SCR-S01-STAT-008 | Suspended State Editing Restriction: Outbound navigation links to editing screens (S-05, S-07, S-55, S-06, S-04) are disabled with hover/tap tooltip explaining changes are blocked during suspension, while S-09 ledger remains operable | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1369 (§3.27) [5f75e497] | Implemented via link disablement and tooltip in `s01-dashboard-view.js:L326-L356` | Discovered in BD §3.27; directly ingested; approved; lines corrected L326-356 |
| [ ] | CHK-SCR-S01-STAT-009 | Approved State Operational Exception: S-10 (Manual Reservation) navigation remains active during `approved` state to allow phone reservations before online launch; S-08 (Booking Link) is disabled until `active` | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1395, :L1398, :L1401 (§3.27.1 capability table) [d7a3b1e2] | BD capability table L1391-1400: S-10 manual booking = ○ in approved state; S-08 Booking Link = × (disabled). Dashboard nav link states should reflect this per §3.27.1 capability table | Discovered in BD §3.27.1 L1395-1401; directly ingested 2026-11-12 |
| [ ] | CHK-SCR-S01-STAT-010 | Revision State (差戻し): Mockup renders `.s01-status-alert--remanded` banner when `shops.status='revision'` with "Revise Application" action — verify BD §3.27 basis | EXTRA_IN_MOCK | PENDING_REVIEW | P1 | DECISION_REQUIRED | NOT_FOUND_IN_BD (shops_status enum includes `revision` per DB設計書.md:L553, but §3.27 §3.27.1 do not define this state display for S-01) [e8c2a3f4] | Mockup renders `.s01-status-alert--remanded` at `s01-dashboard-view.js:L515-L528` with navigate('/shop/application?mode=revise'). BD §3.27 only specifies approved/suspended/closed state banners. This state may be valid (shops_status has 7 values) but is not mandated by BD §3.27 for S-01 | ⚠️ 2026-11-12 Verification: EXTRA_IN_MOCK — present in mockup, not in checklist, not explicitly specified in §3.27. Requires human decision: Keep or Remove? |
| [ ] | CHK-SCR-S01-STAT-011 | Rejected State (却下): Mockup renders `.s01-status-alert--rejected` banner when `shops.status='rejected'` with "Review & Resubmit" action — verify BD §3.27 basis | EXTRA_IN_MOCK | PENDING_REVIEW | P1 | DECISION_REQUIRED | NOT_FOUND_IN_BD (shops_status enum includes `rejected` per DB設計書.md:L553, L557, but §3.27 does not define rejected state display for S-01) [f9d4c5e6] | Mockup renders `.s01-status-alert--rejected` at `s01-dashboard-view.js:L529-L540` with navigate('/shop/application'). BD §3.27 only specifies approved/suspended/closed state banners | ⚠️ 2026-11-12 Verification: EXTRA_IN_MOCK — present in mockup, not in checklist, not explicitly specified in §3.27. Requires human decision: Keep or Remove? |

---

## 7. Messages, I18n & Responsiveness

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S01-NOTI-001 | Message catalog alignment: `SHOP_PUBLISH_REQUIREMENTS_UNMET`, `msg.confirm.shop_publish`, `msg.system.last_updated`, `msg.system.shop_suspended` | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_メッセージ設計書.md:L145, :L195, :L259, :L261 (§2.2, §2.4, §2.7) [1b392e60] | Message keys confirmed: s01_owner_start_required, s01_setup_status_required at `s01-dashboard.js:L164-L171`; msg_system_last_updated at L77-L78 | Verified (Reviewed: 2026-09-29; lines corrected) |
| [x] | CHK-SCR-S01-I18N-001 | English and Myanmar bilingual localization throughout dashboard interface | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L2595 (§4.5) [53a46ae5] | Full dictionary support for EN and MM locales via `I18n.getLang()` / `I18n.t()` in `s01-dashboard-view.js:L99-L101` | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S01-I18N-002 | Mobile 360px viewport responsive layout: 4 KPI cards collapse from 4-column desktop to 2x2 grid and touch-friendly cards on mobile | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L2606-L2609, :L2629 (§4.6.1, §4.6.2) [a1395c7d] | Responsive CSS grid via `s01-bento-grid s01-kpi-grid` at `s01-dashboard-view.js:L703`, cockpit layout at L1110; file has 1182 lines (L1512-1528 cited previously are out of range) | Verified (Reviewed: 2026-09-29; citation corrected) |
| [x] | CHK-SCR-S01-I18N-003 | Zero raw Unicode emojis: 100% themeable Lucide vector SVG icons used throughout | MATCH | APPROVED | NONE | ALIGNED | .agents/AGENTS.md:L18-L23 (§3) [41c8ed5c] | Confirmed: file header `s01-dashboard.js:L5` explicitly states "Zero Raw Emojis". All icons via `Components.icon()`. Grep returned 0 raw emoji matches | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S01-I18N-004 | Zero untranslated Japanese regex characters in UI template literals or notification strings | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L2595 (§4.5) [64fea00d] | Confirmed: Japanese at `s01-dashboard.js:L3` is in a code comment only. Burmese in `helpMm` fields is intentional bilingual devtool documentation in demoStates (not user UI). No raw Japanese in user-facing template literals. Source citation corrected to 画面設計書.md:L2595 §4.5 | Verified (Reviewed: 2026-09-29; citation corrected from AGENTS.md:L1 to 画面設計書.md:L2595) |

---

## 8. Database Tables & Schema Dependencies (DB)

| Check | Item ID | Table Name | Required UI Data / Column | Current BD Schema (`01_bd/`) | Machine Status | Review Status | Sev | Disposition | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|---|---|:---:|:---:|:---:|:---:|---|---|
| [x] | CHK-SCR-S01-DB-001 | `shops` | `id`, `name`, `status`, `no_show_grace_min`, `auto_confirm` | docs/01_bd/EzBookNow_DB設計書.md:L513-L656 (§3.6) | MATCH | APPROVED | NONE | ALIGNED | Fully supported in shops schema. Note: `shops_status` enum has 7 values including `revision` and `rejected` (L553) which are reflected in STAT-010/011 extra items | Verified (Reviewed: 2026-09-29; citation corrected from L509 to L513) |
| [x] | CHK-SCR-S01-DB-002 | `reservations` | `id`, `shop_id`, `starts_at`, `party_size`, `status`, `source` | docs/01_bd/EzBookNow_DB設計書.md:L778-L850 (§3.14) | MATCH | APPROVED | NONE | ALIGNED | Powers 4 KPI aggregates and recent bookings list in `s01-dashboard-view.js:L162-L185` | Verified (Reviewed: 2026-09-29; citation corrected from L774 to L778) |
| [x] | CHK-SCR-S01-DB-003 | `shop_schedules` | `id`, `shop_id`, `date`, `reserved_count`, `capacity` | docs/01_bd/EzBookNow_DB設計書.md:L752-L773 (§3.13) | MATCH | APPROVED | NONE | ALIGNED | Powers today/tomorrow capacity gauge calculation in `s01-dashboard-view.js:L48-L83` | Verified (Reviewed: 2026-09-29; citation corrected from L748 to L752) |
| [x] | CHK-SCR-S01-DB-004 | `shop_tables` | `id`, `shop_id`, `is_active`, `capacity` | docs/01_bd/EzBookNow_DB設計書.md:L661-L673 (§3.10) | MATCH | APPROVED | NONE | ALIGNED | Evaluates gatekeeper requirement 2 (Tables >= 1) in `s01-dashboard.js:L31, L147-L177` | Verified (Reviewed: 2026-09-29; citation corrected from L657 to L661) |
| [x] | CHK-SCR-S01-DB-005 | `menus` | `id`, `shop_id`, `is_published` | docs/01_bd/EzBookNow_DB設計書.md:L729-L747 (§3.12) | MATCH | APPROVED | NONE | ALIGNED | Evaluates gatekeeper requirement 3 (Public Menu >= 1) in `s01-dashboard.js:L32, L147-L177` | Verified (Reviewed: 2026-09-29; citation corrected from L725 to L729) |
| [x] | CHK-SCR-S01-DB-006 | `shop_business_hours` | `id`, `shop_id`, `day_of_week`, `open_time`, `close_time` | docs/01_bd/EzBookNow_DB設計書.md:L678-L724 (§3.11) | MATCH | APPROVED | NONE | ALIGNED | Evaluates gatekeeper requirement 1 (Hours >= 1) in `s01-dashboard.js:L30, L147-L177` | Verified (Reviewed: 2026-09-29; citation corrected from L674 to L678) |
| [x] | CHK-SCR-S01-DB-007 | `operation_logs` | `shop_id`, `actor_id`, `action='publish_shop'`, `details` | docs/01_bd/EzBookNow_DB設計書.md:L1029-L1060 (§3.26) | MATCH | APPROVED | NONE | ALIGNED | Records store activation event for audit compliance per BD §3.27.1 L1387 | Verified (Reviewed: 2026-09-29; citation corrected from L1025 to L1029) |

---

## 9. Backend API Endpoints & Contract Dependencies (API)

| Check | Item ID | Endpoint URL | HTTP Method | Auth / Role | Contract Scope & Payload Gap | Machine Status | Review Status | Sev | Disposition | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|---|---|:---:|:---:|:---:|:---:|---|---|
| [-] | CHK-SCR-S01-API-001 | `/api/v1/shop/dashboard/summary` | GET | shop_owner, shop_staff | Returns today's 4 KPIs, pending approvals count, and capacity gauge metrics | REMOVED_FROM_SOURCE | APPROVED | NONE | ALIGNED | Detailed Design REST endpoint proposal; no REST API calls in mockup (all data via MockData); excluded from UI prototype screen metrics | Verified (Reviewed: 2026-09-29; no fetch() calls confirmed) |
| [-] | CHK-SCR-S01-API-002 | `/api/v1/shop/reservations?limit=10&sort=starts_at` | GET | shop_owner, shop_staff | Returns latest 10 bookings for the day with customer name and table assignment | REMOVED_FROM_SOURCE | APPROVED | NONE | ALIGNED | Detailed Design paginated reservation list proposal; excluded from UI prototype screen metrics | Verified (Reviewed: 2026-09-29) |
| [-] | CHK-SCR-S01-API-003 | `/api/v1/shop/publish/readiness` | GET | shop_owner, shop_staff | Evaluates 3 gatekeeper criteria and returns boolean flags for hours, tables, menu | REMOVED_FROM_SOURCE | APPROVED | NONE | ALIGNED | Detailed Design pre-flight validation endpoint proposal; excluded from UI prototype screen metrics | Verified (Reviewed: 2026-09-29) |
| [-] | CHK-SCR-S01-API-004 | `/api/v1/shop/publish` | POST | shop_owner | Activates store (`status='active'`), triggers on-demand BAT-03 slot generation job. BD §3.27.1 L1385-1387 implies: gatecheck→SHOP_PUBLISH_REQUIREMENTS_UNMET(409), status→active, slot generation | REMOVED_FROM_SOURCE | APPROVED | NONE | ALIGNED | Detailed Design store publish endpoint proposal; excluded from UI prototype screen metrics | Verified (Reviewed: 2026-09-29) |

---

## 10. Screen ID & Route Reconciliation (SCID)

| Check | Item ID | Screen ID | Action | Route Path | Modal vs Page | Current BD Status (`01_bd/`) | Machine Status | Review Status | Sev | Disposition | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|---|:---:|---|:---:|:---:|:---:|:---:|---|---|
| [x] | CHK-SCR-S01-SCID-001 | S-01 | KEEP | `/shop/dashboard` | Full Page | Listed as S-01 (店舗管理ダッシュボード) in BD §1.3 (L125), §3.27 (L1350), §4.3.2 (L2489) | MATCH | APPROVED | NONE | ALIGNED | Primary operational dashboard screen ID; registered in `app.js:L346, L414` | Verified (Reviewed: 2026-09-29) |

---

## 11. Basic Design vs Mockup Gap Matrix

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S01-GAP-001 | Reinstatement of Guest Telephone Callback Verification (SMS全廃に伴う折返し電話確認・承認待ちキュー) | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1356 (§3.27, Rev 2.3) [bc4d9302] | 2026-10-18 revision integrated: SMS OTP eliminated; guest bookings always enter pending status requiring phone callback | Verified (Reviewed: 2026-09-29; reconciled for 2026-10-18 BD) |
| [x] | CHK-SCR-S01-GAP-002 | Data Freshness Timestamp Display ("最終更新: MM/DD HH:mm 時点" 常時表示) | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_システムアーキテクチャ設計書_v1.8.md:L856-L867 (§18.4) [7505a2d9] | "Last updated: MM/DD HH:mm" timestamp displayed permanently in header bar at `s01-dashboard-view.js:L339-L346` | Verified (Reviewed: 2026-09-29; citation corrected from L838) |
| [x] | CHK-SCR-S01-GAP-003 | Suspended State Screen-Top Warning Banner & Disabled Edit Links (受付停止中バナー・編集導線ロック) | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1369 (§3.27 No.50) [14030ccd] | Top fixed banner with reason, date, and disabled editing routes implemented in `s01-dashboard-view.js:L479-L492, L326-L356` | Verified (Reviewed: 2026-09-29; lines corrected) |
| [x] | CHK-SCR-S01-GAP-004 | On-Demand 60-Day Slot Generation (BullMQ BAT-03 simulation on store publish) | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1386 (§3.27.1) [b553f740] | Backend slot generation triggered upon store publishing. Simulation stubs at `s01-dashboard.js:L199-L202`. UI presents no progress dialog (backend-only) | Verified (Reviewed: 2026-09-29) |

---

## 12. Design Alignment & Decision Proposals (စနစ်ဒီဇိုင်း ကိုက်ညီမှုနှင့် ဆုံးဖြတ်ချက် အဆိုပြုချက်များ)

### 12.1 Recommended Removals (မလိုအပ်၍ ဖြုတ်ပစ်ရန် အကြံပြုချက်များ)
- **SMS OTP Assumption in Guest Booking Flow**:
  - **Reason for Removal / Alignment**: On 2026-10-18 (Revision 2.3), SMS was eliminated from the entire system due to carrier costs. Guest telephone callback verification by shop staff is reinstated: guest bookings enter `status='pending'` and trigger action cards on S-01 even for auto-confirm restaurants.

### 12.2 Recommended Additions (လက်တွေ့လိုအပ်သဖြင့် ဖြည့်စွက်ရန် အကြံပြုချက်များ)
- **Subscription Plan & Usage Snapshot Card (`CHK-SCR-S01-DISP-011`)**:
  - **Business Rationale**: Authoritative 2026-10-18 and 2026-10-25 (No.81) Basic Design requirement displaying active plan (Trial, Starter, Standard), usage metrics, overage fee estimate, and contract period validity badge.
- **Trial Expiration / Ended Warning Banner (`CHK-SCR-S01-STAT-007`)**:
  - **Business Rationale**: Fixed screen-top alert banner warning owners 7 days prior to trial expiration or upon trial end that online booking acceptance is paused while existing reservations remain serviceable.
- **Multi-Tenant Shop Switcher (`CHK-SCR-S01-NAVI-003`)**:
  - **Business Rationale**: Per BD §4.2.2 (2026-10-25 No.77 / 2026-10-30), allows multi-store owners or staff assigned to multiple stores to switch active shop context without logging out.

### 12.3 Items for Stakeholder Alignment & Decision (စိစစ်အတည်ပြုသူများနှင့် ဆွေးနွေးဆုံးဖြတ်ရန် အချက်များ)
- **Acceptance Status Terminology ("受付" vs "掲載")**:
  - **Clarification**: BD 2026-09-05 updated the status label from "掲載準備中/掲載中" (Publishing) to "受付準備中/受付中" (Accepting Bookings) for Pkg 1.
  - **Recommendation**: Mockup has already adopted "Start Accepting Bookings" / "Accepting Bookings" in English and Burmese translations. Confirmed across all dashboard components.
- **Floating KPI Delta Badges (`CHK-SCR-S01-DISP-002`)** *(RESOLVED — 2026-11-12)*:
  - **Decision**: ACCEPTED (Keep). `s01-kpi-delta-float` badges (+N/-N) in `s01-dashboard-view.js:L714,729,744,759` are kept to visually reinforce realtime WebSocket/SSE booking updates. BD §3.27 L1368 mandates immediate reflection without prohibiting delta animations. Status marked ALIGNED / MATCH. Conflict resolved.
- **⚠️ Revision/Rejected Status States (`CHK-SCR-S01-STAT-010/011`)** *(NEW — 2026-11-12)*:
  - **Issue**: Mockup handles `revision` and `rejected` shop status states with dedicated banners. BD §3.27 only explicitly defines `approved`, `suspended`, `closed` state banners. The DB schema includes these as valid `shops_status` enum values (7 values per DB設計書.md:L553).
  - **Decision Required**: Are these defensive programming or scope creep? Since shops can reach these states, dashboard handling may be justified even if not explicitly specified in §3.27.

### 12.4 Database Schema & DDL Alteration Proposals (စနစ်ဒီဇိုင်းအတွက် Database Table ပြင်ဆင်ရန် အဆိုပြုချက်များ)
- **No Schema Changes Required**: All data elements utilized on S-01 map directly to existing columns in `shops`, `reservations`, `shop_schedules`, `shop_tables`, and `menus`.

### 12.5 Backend API Endpoint Proposals (Backend API ပြင်ဆင်/ဖြည့်စွက်ရန် အဆိုပြုချက်များ)
- **Endpoint**: `POST /api/v1/shop/publish`
  - **Action**: `KEEP` (Authoritative Endpoint)
  - **Auth / Role**: `shop_owner` (Bearer JWT)
  - **Request Body**: `{}` (Empty JSON object)
  - **Response Body**:
    ```json
    {
      "success": true,
      "status": "active",
      "published_at": "2026-09-29T10:25:00Z",
      "slot_generation_job_id": "bullmq-job-12345"
    }
    ```
  - **Expected Status Codes**: `200 OK`, `400 Bad Request`, `403 Forbidden`, `409 Conflict (SHOP_PUBLISH_REQUIREMENTS_UNMET)`
  - **Business Rationale**: Publishes restaurant and asynchronously triggers slot generation for immediate booking availability.

### 12.6 Screen ID & Route Revision Summary (Screen ID ဖြုတ်တိုး/ပြင်ဆင်မှု အကျဉ်းချုပ်)
| Screen ID | Screen Name | Action | Route Path | Package | Business Justification |
|---|---|:---:|---|:---:|---|
| **S-01** | 店舗管理ダッシュボード | `KEEP` | `/shop/dashboard` | Pkg 1 | Authoritative Core Operational Dashboard (BD §1.3, §3.27) |

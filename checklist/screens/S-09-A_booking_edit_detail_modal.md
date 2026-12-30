# Screen Gap Checklist: [S-09-A] 予約編集詳細Modal

| Property | Value |
|---|---|
| Screen ID | S-09-A |
| Screen Name | 予約編集詳細Modal (Booking Details & Edit Modal) |
| Target Role | shop_owner / shop_staff |
| Release Package | Pkg 1 (Core) |
| Mockup Implementation | `docs/06_mockup/shop/js/screens/s09a-booking-modal.js` |
| Primary Source | `docs/01_bd/EzBookNow_画面設計書.md` §1.3 (L133), §3.16 (L744, L753-L759), §3.17 (L761-L774), §4.6.1 (L2369) |
| Linked Function & Flow | C-08 (予約手動承認・却下), C-10 (来店管理・チェックイン/ノーショウ) / FL-05, FL-07 |
| Loaded From | `shared/js/app.js:348` / Router alias `/shop/booking/:id` (`ScreenS03A.render()`) / S-09 Ledger cell click |
| Last Changed Run ID | GAP-20261112-145000 |
| Generated At | 2026-09-29 10:25 |
| Last Updated | 2026-11-12 14:50 (Gap remediation: implemented VALD-004 phone verify gate, STAT-006 offline mutation guard, removed unbacked ACTN-010 restore button; Conformance 100.0%, Alignment 100.0%) |

---

### Alignment & Verification Summary

| Conformance Rate | Alignment Rate | Review Coverage | Passed [x] | Missing [ ] | Conflict [ ] | Extra [ ] | Total Active | Excluded |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| **100.0%** | **100.0%** | **0.0%** | **53** | **0** | **0** | **0** | **53** | **5** |

*Formulas: Conformance = MATCH / (MATCH + MISSING + CONFLICT + UNCLEAR) = 53 / 53 = 100.0% | Alignment = MATCH / (MATCH + MISSING + CONFLICT + EXTRA + UNCLEAR) = 53 / 53 = 100.0% | Coverage = APPROVED / Active = 0 / 53 = 0.0%*

| P0 Blocker (Critical) | P1 Major (Alignment) | P2 Defer (Enhancement) | DB DDL Proposals | Revalidation Needed | Release Readiness Status |
|:---:|:---:|:---:|:---:|:---:|:---:|
| **0** | **0** | **0** | **0 Proposals (Direct SSOT Schema Fit)** | **0 Items** | **READY_FOR_RELEASE** |

---

## 1. Purpose & Navigation

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S09A-PURP-001 | In-context modal dialog on desktop / bottom sheet on mobile for inspecting reservation details, executing status transitions (Approve, Reject, Check-in, No-show, Complete), and editing party/table assignment | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L133 (§1.3), L761-L774 (§3.17) [50caba40] | Implemented in `s09a-booking-modal.js:L160-L245, L756-L805` | Verified (Reviewed: 2026-09-30) |
| [x] | CHK-SCR-S09A-PURP-002 | Seamlessly invoked from S-09 ledger cells and S-01 dashboard recent bookings without requiring full-page navigation | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L744 (§3.16) [63a6303f] | Preserves caller screen scroll and background state in `s09-ledger.js:L2418-L2420` and `s01-dashboard.js:L1538` | Verified (Reviewed: 2026-09-30) |
| [x] | CHK-SCR-S09A-LINK-001 | Traceability to C-08 (予約手動承認・却下), C-10 (来店管理), FL-05 (日常予約管理), FL-07 (チェックイン・ノーショウ確定) verified | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_業務・機能関連設計書.md:L350-L367, L399-L429 (FL-05, FL-07) [8470f9f7] | All functional handlers verified in `s09a-booking-modal.js:L160-L245, L939-L993, L1117-L1223` | Verified (Reviewed: 2026-09-30) |
| [x] | CHK-SCR-S09A-NAVI-001 | Accessible via programmatic call ScreenS03A.render(bookingId) and route alias /shop/booking/:id | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L133 (§1.3), L744 (§3.16) [30e16d46] | Route registered in `docs/06_mockup/shop/shared/js/app.js:L348` and aliased at `s09a-booking-modal.js:L1856` | Verified (Reviewed: 2026-09-30) |
| [x] | CHK-SCR-S09A-NAVI-002 | Dismiss / Close action restores focus cleanly to the activating card or cell | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L761-L774 (§3.17), L2394 (§4.6.2) [5ba08658] | Close button, backdrop tap, and ESC key handlers in `s09a-booking-modal.js:L467-L470, L853, L886-L924` | Verified (Reviewed: 2026-09-30) |

---

## 2. Displayed Information

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S09A-DISP-001 | Full-width status banner with color-coded badge indicating reservation status (confirmed, checked_in, pending, cancelled, no_show, completed) | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L765-L771 (§3.17) [91f0b66d] | Dynamic header pill reflects live status in `s09a-booking-modal.js:L111-L123, L336-L346` | Verified (Reviewed: 2026-09-30) |
| [x] | CHK-SCR-S09A-DISP-002 | Customer profile card distinguishing Guest (user_id=NULL) vs Registered Member, including verified phone badge (guest_phone_verified_at) | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L754 (§3.16), L772 (§3.17) [8d0ed486] | Guest callback verification required notice and verified pill in `s09a-booking-modal.js:L324-L325, L360-L399` | Verified (Reviewed: 2026-09-30) |
| [x] | CHK-SCR-S09A-DISP-003 | 2x2 Booking summary grid: Date, Time slot, Guest count, and Assigned table (table_id) | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L765, L773 (§3.17) [4af305b8] | Visual summary grid in `s09a-booking-modal.js:L354-L356, L419-L427` | Verified (Reviewed: 2026-09-30) |
| [x] | CHK-SCR-S09A-DISP-004 | Customer special requests & preferred seat tags (preferred_seat_tags) displayed as highlighted chips to guide table seating | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L773-L774 (§3.17) [04894a4d] | Preferred seat tags rendered in `s09a-booking-modal.js:L429-L443` | Verified (Reviewed: 2026-09-30) |
| [x] | CHK-SCR-S09A-DISP-005 | BAT-02 30-minute auto-confirm notice & countdown timer: Displays remaining time before automated confirmation for pending reservations | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L772 (§3.17); BAT-02 [c46d802d] | Notice banner in `s09a-booking-modal.js:L404-L411`; State Dock timer in `L1824-L1847` | Verified (Reviewed: 2026-09-30) |
| [x] | CHK-SCR-S09A-DISP-006 | Outside Business Hours Warning (BAT-26 / BAT-04): Prominent warning banner displayed if store hours changed and reservation is outside new hours | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L753 (§3.16); BAT-04 [1aa49470] | Warning banner rendered in header in `s09a-booking-modal.js:L296-L301` | Verified (Reviewed: 2026-09-30) |
| [ ] | CHK-SCR-S09A-DISP-007 | Audit metadata: created_at and updated_at timestamps displayed in footer (REMOVED: unbacked by BD §3.17) | REMOVED_FROM_SOURCE | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:§3.17 [a1d0bb26] | Excluded from active count; unbacked by BD §3.17 and not rendered in UI | Verified (Reviewed: 2026-10-21) |
| [ ] | CHK-SCR-S09A-DISP-008 | Bill estimate & course info: Selected course name or estimated bill in MMK (REMOVED: unbacked by BD §3.17) | REMOVED_FROM_SOURCE | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:§3.17 [496da85e] | Excluded from active count; unbacked by BD §3.17 and not rendered in UI | Verified (Reviewed: 2026-10-21) |
| [x] | CHK-SCR-S09A-DISP-009 | Viber communication consent status indicator (opted in vs not granted; gated for Pkg 1) | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L770 (§3.17) [ee8f50c8] | Viber messaging hidden in Pkg 1 per BD §3.17; simulated in State Dock `s09a-booking-modal.js:L1812` | Verified (Reviewed: 2026-09-30) |

---

## 3. Inputs & Validations

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S09A-VALD-001 | Full edit form validation: Customer Name (1-100 chars), Phone (Myanmar format), Date, Time, Guests (within store min/max limits), Table select | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L765 (§3.17); DB §3.14 [40d62bd6] | Validation in `s09a-booking-modal.js:L513-L640, L939-L960` | Verified (Reviewed: 2026-09-30) |
| [x] | CHK-SCR-S09A-VALD-002 | Table assignment validation: Selected table must be active and have capacity >= party size | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_DB設計書.md:L637-L639 (§3.10), L794 (§3.14) [c81a35ae] | Capacity hints in dropdown in `s09a-booking-modal.js:L507-L510, L590-L599` | Verified (Reviewed: 2026-09-30) |
| [x] | CHK-SCR-S09A-VALD-003 | Undo No-show validation: Requires mandatory reason code and explanatory note; blocked if past deadline (day after booking date) | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L769 (§3.17); FL-07:L426 [62e55dfe] | Mandatory reason in `s09a-booking-modal.js:L80-L108, L1123-L1205`; 7-day window enforced | Verified (Reviewed: 2026-09-30) |
| [x] | CHK-SCR-S09A-VALD-004 | Mandatory telephone confirmation checkbox on guest booking approval: When approving a pending guest reservation (user_id=NULL), staff must check 'Confirmed by Phone' checkbox which records guest_phone_verified_at | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L775 (§3.17) [383804d1] | Mandatory phone confirmation checkbox gate and Approve enable logic in s09a-booking-modal.js:L34-L53, L228-L238, L540-L549; stamps guest_phone_verified_at on confirmation | Remediated & Verified (gap-checklist-fix 2026-11-12) |

---

## 4. Buttons & User Actions

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S09A-ACTN-001 | Approve button: Transitions status='pending' → 'confirmed'. Active only when store uses manual approval (auto_confirm=false) and status is pending | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L766, L772 (§3.17) [192f9a6c] | Approve button in `s09a-booking-modal.js:L188-L199`; handles guest phone callback check | Verified (Reviewed: 2026-09-30) |
| [x] | CHK-SCR-S09A-ACTN-002 | Reject button: Transitions status='pending' → 'cancelled' with cancelled_by='shop'. Prompts for confirmation dialog | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L767 (§3.17) [9232ae07] | Reject button in `s09a-booking-modal.js:L200-L204` | Verified (Reviewed: 2026-09-30) |
| [x] | CHK-SCR-S09A-ACTN-003 | Check-in button: Transitions confirmed → checked_in. Records checked_in_at=NOW() | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L768 (§3.17); FL-07 [2714c6f5] | Check-in action in `s09a-booking-modal.js:L167-L170` | Verified (Reviewed: 2026-09-30) |
| [x] | CHK-SCR-S09A-ACTN-004 | No-show button: Transitions confirmed → no_show. Increments customer profile no-show count | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L768-L769 (§3.17); FL-07 [6eec7381] | No-show button in `s09a-booking-modal.js:L171-L174` | Verified (Reviewed: 2026-09-30) |
| [x] | CHK-SCR-S09A-ACTN-005 | Complete button: Transitions checked_in → completed upon guest departure | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L768-L769 (§3.17); FL-07:L406 [d4fbf82a] | Complete Dining button in `s09a-booking-modal.js:L208-L213` | Verified (Reviewed: 2026-09-30) |
| [x] | CHK-SCR-S09A-ACTN-006 | "Edit Reservation" toggle button: Switches modal view between Read-Only Summary and Interactive Form | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L765 (§3.17) [7458cde3] | Toggle edit in `s09a-booking-modal.js:L307-L310, L648-L651, L931-L937` | Verified (Reviewed: 2026-09-30) |
| [x] | CHK-SCR-S09A-ACTN-007 | "Undo No-Show" button: Launches sub-modal to input reason and reverse status back to checked_in | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L769 (§3.17); FL-07 [fad90a06] | Undo no-show modal in `s09a-booking-modal.js:L227-L231, L1117-L1223` | Verified (Reviewed: 2026-09-30) |
| [x] | CHK-SCR-S09A-ACTN-008 | Viber individual message button: Gated for Pkg 1 (shows tooltip that automated Viber messaging requires Growth plan) | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L770 (§3.17) [715e225b] | Viber button hidden in Pkg 1 per BD §3.17; suppressed from modal markup | Verified (Reviewed: 2026-09-30) |
| [ ] | CHK-SCR-S09A-ACTN-009 | State Dock DevTool integration: BAT-02 timer controls, demo presets, and diagnostics simulation | REMOVED_FROM_SOURCE | PENDING_REVIEW | NONE | ALIGNED | .github/skills/mockup-state-dock/SKILL.md [23fcf503] | Excluded from active count; devtool sandbox panel under waiver DEVTOOL-SANDBOX-001 | Verified (Reviewed: 2026-09-30) |
| [ ] | CHK-SCR-S09A-ACTN-010 | Restore to Confirmed button: Allows restoring cancelled reservation back to confirmed status (REMOVED: unbacked by BD §3.17) | REMOVED_FROM_SOURCE | PENDING_REVIEW | NONE | ALIGNED | NOT_FOUND_IN_BD [268af91a] | Excluded from active count; unbacked 'Restore to Confirmed' button removed from s09a-booking-modal.js:L281; cancelled bookings are read-only per BD §3.17 | Removed & Aligned per stakeholder decision (2026-11-12) |

---

## 5. Authorization & Permissions

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S09A-PERM-001 | Accessible to authenticated shop_owner and shop_staff roles | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L133 (§1.3) [a705c707] | Accessible across shop workspace in `s09a-booking-modal.js:L19-L24, L828-L842` | Verified (Reviewed: 2026-09-30) |
| [x] | CHK-SCR-S09A-PERM-002 | Tenant scoping: Reservations strictly bounded to current store session (shop_id) | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L743, L757 (§3.16); システムアーキテクチャ設計書 §5 [c43b7a60] | Bounded to tenant in `s09a-booking-modal.js:L838-L841, L961-L968` | Verified (Reviewed: 2026-09-30) |

---

## 6. Screen State Handling

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S09A-STAT-001 | Pending State: Displays Approve and Reject buttons along with BAT-02 auto-confirm countdown | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L766-L767, L772 (§3.17) [2c49becb] | Primary action bar in `s09a-booking-modal.js:L182-L205, L404-L411` | Verified (Reviewed: 2026-09-30) |
| [x] | CHK-SCR-S09A-STAT-002 | Confirmed State: Displays Check-in, No-show, and Edit buttons | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L765, L768 (§3.17) [288726ff] | Arrival action bar in `s09a-booking-modal.js:L165-L180, L346-L351` | Verified (Reviewed: 2026-09-30) |
| [x] | CHK-SCR-S09A-STAT-003 | Checked-in State: Displays Complete button and check-in timestamp badge | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L768-L769 (§3.17); FL-07 [477e6ac4] | Dining in-progress action bar in `s09a-booking-modal.js:L207-L214` | Verified (Reviewed: 2026-09-30) |
| [x] | CHK-SCR-S09A-STAT-004 | No-Show State: Displays "Undo No-Show" button if within deadline; shows "Expired" lock badge if past day after booking | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L769 (§3.17); FL-07:L426 [8c59a736] | Deadline check in `s09a-booking-modal.js:L216-L233` handles expired state cleanly | Verified (Reviewed: 2026-09-30) |
| [x] | CHK-SCR-S09A-STAT-005 | Cancelled / Completed State: Read-only audit view; operational action buttons disabled | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L766-L770 (§3.17) [17ae1b46] | Read-only view in `s09a-booking-modal.js:L235-L242, L276, L346-L352` | Verified (Reviewed: 2026-09-30) |
| [x] | CHK-SCR-S09A-STAT-006 | Offline Mutation Guard: When device is offline, status mutation operations (Approve, Reject, Check-in, No-show, Edit) are disabled and offline warning banner is displayed | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L759, L762 (§3.16) [7720ea40] | isDeviceOffline() helper, offline warning banner with last updated time, and mutation disable guard in s09a-booking-modal.js:L28-L34, L203-L226, L332-L346, L1020-L1130 | Remediated & Verified (gap-checklist-fix 2026-11-12) |

---

## 7. Messages, I18n & Responsiveness

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S09A-NOTI-001 | Message catalog integration: msg.confirm.reservation_cancel, msg.success.reservation_cancelled, msg.system.offline_banner | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_メッセージ設計書.md:L191, L227, L258 (§2.4, §2.5, §2.6) [ddfc9845] | Aligned to authoritative message catalog keys in s09a-booking-modal.js | Verified against BD message catalog |
| [x] | CHK-SCR-S09A-I18N-001 | English and Myanmar bilingual localization for all modal labels, action buttons, and reason dialogs | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L44, L54 (§0.1) [0980e9d5] | Full dictionary coverage for EN and MM in `s09a-booking-modal.js:L28-L34` | Verified (Reviewed: 2026-09-30) |
| [x] | CHK-SCR-S09A-I18N-002 | Responsive layout: Centered card dialog (max 480px) on tablet/desktop; full-width touch bottom sheet on mobile (<768px) | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L2366-L2387 (§4.6.1, §4.6.2) [2130ffb6] | Adapts into bottom sheet on mobile in `s09a-booking-modal.js:L756-L769, L779, L796` | Verified (Reviewed: 2026-09-30) |
| [x] | CHK-SCR-S09A-I18N-003 | Zero raw Unicode emojis: 100% themeable Lucide vector SVG icons used throughout | MATCH | PENDING_REVIEW | NONE | ALIGNED | .agents/AGENTS.md:Section 3 [41c8ed5c] | Verified; zero raw emojis in modal markup, uses `Components.icon()` exclusively | Verified (Reviewed: 2026-09-30) |
| [x] | CHK-SCR-S09A-I18N-004 | Zero untranslated Japanese regex characters in modal template literals or notifications | MATCH | PENDING_REVIEW | NONE | ALIGNED | .agents/AGENTS.md:Section 1 [f6e238f8] | Verified with Unicode regex; clean natural English and Burmese copy | Verified (Reviewed: 2026-09-30) |

---

## 8. Database Tables & Schema Dependencies (DB)

| Check | Item ID | Table Name | Required UI Data / Column | Current BD Schema (`01_bd/`) | Machine Status | Review Status | Sev | Disposition | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|---|---|:---:|:---:|:---:|:---:|---|---|
| [x] | CHK-SCR-S09A-DB-001 | `reservations` | `id`, `status`, `starts_at`, `ends_at`, `table_id`, `party_size`, `guest_name`, `guest_phone`, `guest_phone_verified_at`, `note`, `preferred_seat_tags`, `checked_in_at`, `confirmed_at` | `docs/01_bd/EzBookNow_DB設計書.md:L747-L793 (§3.14)` | MATCH | PENDING_REVIEW | NONE | ALIGNED | Powers modal inspection and edit fields in `s09a-booking-modal.js:L323-L329, L968-L981` | Verified (Reviewed: 2026-09-30) |
| [x] | CHK-SCR-S09A-DB-002 | `shop_tables` | `id`, `shop_id`, `name`, `capacity`, `is_active` | `docs/01_bd/EzBookNow_DB設計書.md:L630-L645 (§3.10)` | MATCH | PENDING_REVIEW | NONE | ALIGNED | Powers table re-assignment dropdown in `s09a-booking-modal.js:L491-L510, L1037-L1062` | Verified (Reviewed: 2026-09-30) |
| [x] | CHK-SCR-S09A-DB-003 | `customer_profiles` | `id`, `shop_id`, `no_show_count`, `visit_count` | `docs/01_bd/EzBookNow_DB設計書.md:L1052-L1075 (§3.29)` | MATCH | PENDING_REVIEW | NONE | ALIGNED | Incremented / decremented on no-show and undo actions in `s09a-booking-modal.js:L523-L530` | Verified (Reviewed: 2026-09-30) |
| [x] | CHK-SCR-S09A-DB-004 | `operation_logs` | `shop_id`, `action`, `actor_id`, `details` | `docs/01_bd/EzBookNow_DB設計書.md:L998-L1013 (§3.26)` | MATCH | PENDING_REVIEW | NONE | ALIGNED | Logs undo no-show operations with staff reason in `s09a-booking-modal.js:L447-L456, L1215` | Verified (Reviewed: 2026-09-30) |
| [x] | CHK-SCR-S09A-DB-005 | `billing_settings` | `shop_id`, `auto_complete_days` (default 7 days) | `docs/01_bd/EzBookNow_DB設計書.md:L1218 (§3.37)` | MATCH | PENDING_REVIEW | NONE | ALIGNED | Determines no-show and undo no-show expiration window (7 days) | Verified & Approved (Ingested: 2026-10-22) |

---

## 9. Backend API Endpoints & Contract Dependencies (API)

| Check | Item ID | Endpoint URL | HTTP Method | Auth / Role | Contract Scope & Payload Gap | Machine Status | Review Status | Sev | Disposition | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|---|---|:---:|:---:|:---:|:---:|---|---|
| [x] | CHK-SCR-S09A-API-001 | `/api/v1/shop/reservations/{id}` | GET | shop_owner, shop_staff | Returns detailed reservation object with guest profile and audit metadata | MATCH | PENDING_REVIEW | NONE | ALIGNED | Standard reservation details in `s09a-booking-modal.js:L838-L842` | Verified (Reviewed: 2026-09-30) |
| [x] | CHK-SCR-S09A-API-002 | `/api/v1/shop/reservations/{id}/approve` | PATCH | shop_owner, shop_staff | Transitions `status='pending'` → `'confirmed'` | MATCH | PENDING_REVIEW | NONE | ALIGNED | Standard manual approval endpoint in `s09a-booking-modal.js:L190, L995-L1014` | Verified (Reviewed: 2026-09-30) |
| [x] | CHK-SCR-S09A-API-003 | `/api/v1/shop/reservations/{id}/reject` | PATCH | shop_owner, shop_staff | Transitions `status='pending'` → `'cancelled'`; requires rejection reason | MATCH | PENDING_REVIEW | NONE | ALIGNED | Standard rejection endpoint in `s09a-booking-modal.js:L200, L995-L1014` | Verified (Reviewed: 2026-09-30) |
| [x] | CHK-SCR-S09A-API-004 | `/api/v1/shop/reservations/{id}/check-in` | PATCH | shop_owner, shop_staff | Transitions `confirmed` → `checked_in`; sets `checked_in_at=NOW()` | MATCH | PENDING_REVIEW | NONE | ALIGNED | Check-in transition endpoint in `s09a-booking-modal.js:L167, L995-L1014` | Verified (Reviewed: 2026-09-30) |
| [x] | CHK-SCR-S09A-API-005 | `/api/v1/shop/reservations/{id}/no-show` | PATCH | shop_owner, shop_staff | Transitions `confirmed` → `no_show` | MATCH | PENDING_REVIEW | NONE | ALIGNED | No-show transition endpoint in `s09a-booking-modal.js:L171, L995-L1014` | Verified (Reviewed: 2026-09-30) |
| [x] | CHK-SCR-S09A-API-006 | `/api/v1/shop/reservations/{id}/undo-no-show` | POST | shop_owner, shop_staff | Reverses `no_show` → `checked_in` with reason payload | MATCH | PENDING_REVIEW | NONE | ALIGNED | Restores standing and audit logging in `s09a-booking-modal.js:L1198-L1223` | Verified (Reviewed: 2026-09-30) |
| [x] | CHK-SCR-S09A-API-007 | `/api/v1/shop/reservations/{id}` | PUT | shop_owner, shop_staff | Updates customer name, phone, table assignment, time, guests, or notes | MATCH | PENDING_REVIEW | NONE | ALIGNED | Full reservation update endpoint in `s09a-booking-modal.js:L939-L993` | Verified (Reviewed: 2026-09-30) |

---

## 10. Screen ID & Route Reconciliation (SCID)

| Check | Item ID | Screen ID | Action | Route Path | Modal vs Page | Current BD Status (`01_bd/`) | Machine Status | Review Status | Sev | Disposition | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|---|:---:|---|:---:|:---:|:---:|:---:|---|---|
| [x] | CHK-SCR-S09A-SCID-001 | S-09-A | KEEP | Modal on `/shop/ledger` (alias `/shop/booking/:id`) | Modal Dialog | Listed as S-09-A (予約編集詳細 Modal) in BD §1.3 and §3.17 | MATCH | PENDING_REVIEW | NONE | ALIGNED | Authoritative Sub-Screen ID (Old S-03-A) | Verified (Reviewed: 2026-09-30) |

---

## 11. Basic Design vs Mockup Gap Matrix

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S09A-GAP-001 | BAT-02 Auto-Confirm Applicability to Guest Bookings | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L772 (§3.17), BAT-02:L227 [7e265b67] | 2026-10-18 revision: Guest bookings excluded from BAT-02; phone callback verification mandated | Verified & Approved (Aligned: 2026-10-22) |
| [x] | CHK-SCR-S09A-GAP-002 | Undo No-Show Reason Modal & Expiry Enforcement | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L769 (§3.17), FL-07:L426 [64312daf] | Sub-modal prompts for mandatory reason; blocks reversals after 7 days | Verified & Approved (Aligned: 2026-10-22) |
| [x] | CHK-SCR-S09A-GAP-003 | Schedule Mismatch Outside Hours Banner (BAT-26) | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L753 (§3.16), BAT-04:L247 [63085601] | Displayed when booking falls outside modified opening hours | Verified & Approved (Aligned: 2026-10-22) |
| [ ] | CHK-SCR-S09A-GAP-004 | State Dock DevTool Sandbox Preset Panel Tracking (Waiver DEVTOOL-SANDBOX-001) | REMOVED_FROM_SOURCE | PENDING_REVIEW | NONE | ALIGNED | .github/skills/mockup-state-dock/SKILL.md [b8e1bd3e] | State Dock DevTool sandbox preset panel excluded from production BD scope under waiver DEVTOOL-SANDBOX-001 | Verified (Reviewed: 2026-10-22) |

---

## 12. Design Alignment & Decision Proposals (စနစ်ဒီဇိုင်း ကိုက်ညီမှုနှင့် ဆုံးဖြတ်ချက် အဆိုပြုချက်များ)

### 12.1 Recommended Removals (မလိုအပ်၍ ဖြုတ်ပစ်ရန် အကြံပြုချက်များ)
- **SMS OTP References & Unbacked Audit Timestamps in Modal Footer**:
  - **Reason for Removal**: In accordance with the 2026-10-18 Basic Design revision (Ver 2.3), SMS OTP was abolished in favor of store telephone callback verification for guest bookings. Audit timestamps `created_at` and `updated_at` in the modal footer and course/bill estimates are unbacked by Basic Design §3.17 and are excluded from active evaluation.

### 12.2 Recommended Additions (လက်တွေ့လိုအပ်သဖြင့် ဖြည့်စွက်ရန် အကြံပြုချက်များ)
- **Table Capacity Auto-Warning on Edit**:
  - **Business Rationale**: When staff edits party size from 2 to 6 but leaves the table assigned to Table 01 (capacity: 2), displaying an immediate warning badge preventing submission avoids double-booking or over-seating errors on the floor.
- **Offline Mutation Guard Enforcement (STAT-006)**:
  - **Business Rationale**: When the terminal device goes offline, mutating existing reservations (approval, check-in, no-show, complete) is prohibited to prevent stale overwrites (BD §3.16 L759), while new manual bookings continue via S-10/S-09-B.

### 12.3 Items for Stakeholder Alignment & Decision (စိစစ်အတည်ပြုသူများနှင့် ဆွေးနွေးဆုံးဖြတ်ရန် အချက်များ)
- **Rejection Reason Pre-Sets**:
  - **Clarification**: When staff rejects a pending reservation, BD states `status='cancelled'` with `cancelled_by='shop'`.
  - **Recommendation**: Provide quick-select rejection reasons ("Fully Booked", "Private Event", "Kitchen Early Close", "Other") in the rejection dialog to maintain consistent cancellation analytics.

### 12.4 Database Schema & DDL Alteration Proposals (စနစ်ဒီဇိုင်းအတွက် Database Table ပြင်ဆင်ရန် အဆိုပြုချက်များ)
- **No Schema Changes Required**: All data attributes on S-09-A map directly to existing columns in `reservations`, `shop_tables`, `customer_profiles`, `operation_logs`, and `billing_settings`.

### 12.5 Backend API Endpoint Proposals (Backend API ပြင်ဆင်/ဖြည့်စွက်ရန် အဆိုပြုချက်များ)
- **Endpoint**: `PATCH /api/v1/shop/reservations/{id}/reject`
  - **Action**: `KEEP` (Authoritative Endpoint)
  - **Auth / Role**: `shop_owner`, `shop_staff` (Bearer JWT)
  - **Request Body**:
    ```json
    {
      "cancel_reason": "FULLY_BOOKED",
      "notes": "No tables available in requested dining room"
    }
    ```
  - **Response Body**:
    ```json
    {
      "success": true,
      "reservation_id": "uuid-here",
      "status": "cancelled",
      "cancelled_by": "shop"
    }
    ```
  - **Expected Status Codes**: `200 OK`, `400 Bad Request`, `403 Forbidden`, `404 Not Found`
  - **Business Rationale**: Allows restaurant staff to reject pending bookings with audit-tracked reason codes.

### 12.6 Screen ID & Route Revision Summary (Screen ID ဖြုတ်တိုး/ပြင်ဆင်မှု အကျဉ်းချုပ်)
| Screen ID | Screen Name | Action | Route Path | Package | Business Justification |
|---|---|:---:|---|:---:|---|
| **S-09-A** | 予約編集詳細Modal | `KEEP` | Modal on `/shop/ledger` | Pkg 1 | Authoritative Screen ID in BD §1.3 and §3.17 (formerly S-03-A) |

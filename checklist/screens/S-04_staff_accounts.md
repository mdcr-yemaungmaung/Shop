# Screen Gap Checklist: [S-04] Staff Accounts Management

| Property | Value |
|---|---|
| Screen ID | S-04 (formerly S-22, segregated from legacy S-55) |
| Screen Name | Staff Accounts Management (スタッフアカウント管理) |
| Target Role | `shop_owner` strictly restricted (shop_staff receives read-only warning banner) |
| Release Package | Pkg 1 (Core) |
| Mockup Implementation | `docs/06_mockup/shop/js/screens/s04-staff-accounts.js` (2,866 lines) |
| Primary Source | `docs/01_bd/EzBookNow_画面設計書.md` §1.3 (L129), §3.28.2 (L1453-L1477), §3.21.2 (L1067-L1079), §4.2.2 (L2457-L2470) |
| Variant Name | shop |
| Linked Function & Flow | C-02 (店舗スタッフアカウント管理) / FL-04 (店舗登録〜運用開始), FL-05 (日常予約管理) |
| Loaded From | `index.html` / Router `#/shop/staff-accounts` |
| Last Changed Run ID | GAP-20261112-085500 |
| Generated At | 2026-10-19 15:55 |
| Last Updated | 2026-11-12 08:55 (Re-Verified via Multi-Agent Verification Protocol v2.1.0: BD Detective f955b29a + Mockup Detective 706418bb + Lead Reviewer Arbiter) |

---

### Alignment & Verification Summary

| Conformance Rate | Alignment Rate | Review Coverage | Passed [x] | Missing [ ] | Conflict [ ] | Extra [ ] | Total Active | Excluded |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| **100.0%** | **100.0%** | **100.0%** | **64** | **0** | **0** | **0** | **64** | **2** |

*Formulas: Conformance = MATCH / (MATCH + MISSING + CONFLICT + UNCLEAR) | Alignment = MATCH / (MATCH + MISSING + CONFLICT + EXTRA + UNCLEAR) | Coverage = APPROVED / Total Active*

> **Audit Note**: Active items total 64 (64 MATCH, 0 MISSING_IN_MOCK, 0 CONFLICT, 0 EXTRA_IN_MOCK, 0 UNCLEAR). Excluded items total 2 (REMOVED_FROM_SOURCE, deprecated in BD v2.0). Conformance = 64 / 64 = 100.0%. Alignment = 64 / 64 = 100.0%. Review Coverage = 64 / 64 = 100.0%. BD Ver 2.8 / Revision 241 (2026-10-30) and Grill-Me alignment session (2026-11-09) completed: 'Add Staff from Other Shops' (他の店舗のスタッフを追加) aligned to native `<select>` dropdown (`s04-add-existing-select`) + `msg.confirm.staff_shop_add` modal; affiliated shops (所属店舗) aligned to store badges + interactive Quick Checkbox Dropdown (`s04-shops-dropdown-btn` / `表示+チェックボックス`) with minimum 1 shop enforced; mutual navigation quick link to Tables (S-06) added in header per BD §3.28 L1406; 2FA reset button positioned directly inline in desktop table row alongside Resend per user approval; staff invitation confirmation modal (`s04-invite-confirm-modal`) added per BD table check; shop switcher added to header row (§4.2.2 & §3.28.2) for dynamic multi-shop roster switching; shop suspension banner enriched with the 4 mandatory BD §3.27 fields (reason, date, reopening steps, operator contact); and Password Reset Link dispatch (`send_password_reset_link` / MAIL-18 / コード設計書 L533) integrated with action dropdown popover and mobile action sheet.

| P0 Blocker (Critical) | P1 Major (Alignment) | P2 Defer (Enhancement) | DB DDL Proposals | Revalidation Needed | Release Readiness Status |
|:---:|:---:|:---:|:---:|:---:|:---:|
| **0** | **0** | **0** | **0 Proposals** | **0 Items** | **READY** |

---

## 1. Purpose & Navigation

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Quality | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S04-PURP-001 | Screen primary purpose: Full lifecycle management (invite, suspend, delete, 2FA reset) of `shop_users` login accounts | MATCH | APPROVED | NONE | ALIGNED | `docs/01_bd/EzBookNow_画面設計書.md:L1453-L1457 (§3.28.2)` `[2ed449d5]` | `docs/06_mockup/shop/js/screens/s04-staff-accounts.js:L1-L9, L840-L1175, L1599-L2571` (HIGH/HIGH) | Verified & Approved |
| [x] | CHK-SCR-S04-LINK-001 | Traceability to FL-04 (account creation & onboarding), FL-05 (daily ops), and C-02 (店舗スタッフアカウント管理) verified | MATCH | APPROVED | NONE | ALIGNED | `docs/01_bd/EzBookNow_業務・機能関連設計書.md:L635, L920 (C-02)` `[351b54ec]` | `docs/06_mockup/shop/js/screens/s04-staff-accounts.js:L1-L9, L651` (HIGH/HIGH) | Verified & Approved |
| [x] | CHK-SCR-S04-NAVI-001 | Inbound route `#/shop/staff-accounts` (and legacy alias `#/shop/s22`) verified; action modal dialogs for invite, 2FA reset, delete | MATCH | APPROVED | NONE | ALIGNED | `docs/01_bd/EzBookNow_画面設計書.md:L129 (§1.3), L263, L1459-L1471, L2496 (§4.3.2)` `[070a6b85]` | `shared/js/app.js:L381-L382, router.js:L166-L167, s04-staff-accounts.js:L1609-L1704, L2402-L2434, L2520-L2558` (HIGH/HIGH) | Verified & Approved |
| [x] | CHK-SCR-S04-NAVI-002 | Header mutual navigation link to Table Management (S-06) per BD §3.28 L1406 via quick link pill (Manage Tables S-06 →) | MATCH | APPROVED | NONE | ALIGNED | `docs/01_bd/EzBookNow_画面設計書.md:L1406 (§3.28)` `[321908ab]` | `docs/06_mockup/shop/js/screens/s04-staff-accounts.js:L799-L808, L826-L832` (HIGH/HIGH) | Verified & Approved (Grill-Me 2026-11-09) |

---

## 2. Displayed Information

| Check | Item ID | Display Item Requirement | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Quality | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S04-DISP-001 | Staff account list showing: Name, Email, Affiliated Shops, Status (Toggle), 2FA Auth, Actions per §3.28.2 | MATCH | APPROVED | NONE | ALIGNED | `docs/01_bd/EzBookNow_画面設計書.md:L1459-L1471 (§3.28.2)` `[5bcdda61]` | `docs/06_mockup/shop/js/screens/s04-staff-accounts.js:L889-L1173, L1203-L1214` (HIGH/HIGH) | Verified & Approved |
| [x] | CHK-SCR-S04-DISP-002 | Status toggle switch (`active` / `suspended`) with confirmation dialog (`msg.confirm.staff_account_suspend` showing affiliated shops) per §3.28.2 | MATCH | APPROVED | NONE | ALIGNED | `docs/01_bd/EzBookNow_画面設計書.md:L1465 (§3.28.2), docs/01_bd/EzBookNow_コード設計書.md:L177-L182 (§2.1(6))` `[39d3b753]` | `docs/06_mockup/shop/js/screens/s04-staff-accounts.js:L897-L905, L1279-L1321, L2299-L2374` (HIGH/HIGH) | Verified & Approved |
| [x] | CHK-SCR-S04-DISP-003 | 2FA registration status display: `enabled` (FIDO2/TOTP), `not_enabled` (2FA Required), `not_configured` per §3.28.2 | MATCH | APPROVED | NONE | ALIGNED | `docs/01_bd/EzBookNow_画面設計書.md:L1467 (§3.28.2), L1053-L1060 (§3.21.2)` `[1abe0cc9]` | `docs/06_mockup/shop/js/screens/s04-staff-accounts.js:L64-L67, L907-L912, L1322-L1330` (HIGH/HIGH) | Verified & Approved |
| [x] | CHK-SCR-S04-DISP-004 | Primary owner accounts decoupled from `shop_users` list (owners table managed in AD-04) — owner row and Role column removed per BD §3.7/§3.28.2 | MATCH | APPROVED | NONE | ALIGNED | `docs/01_bd/EzBookNow_画面設計書.md:L1474 (§3.28.2), docs/01_bd/EzBookNow_DB設計書.md:L598 (§3.7)` `[ab3d964d]` | `docs/06_mockup/shop/js/screens/s04-staff-accounts.js:L63-L68, L1203-L1209, L1845` (HIGH/HIGH) | Verified & Approved |
| [x] | CHK-SCR-S04-DISP-005 | Security & audit UI notes and persistent rate-limit banners removed from screen body to strictly match minimal Basic Design table; backend operation_logs synchronous audit retained | MATCH | APPROVED | NONE | ALIGNED | `docs/01_bd/EzBookNow_画面設計書.md:L1455, L1472 (§3.28.2), L2261 (§3.37)` `[91b78951]` | `docs/06_mockup/shop/js/screens/s04-staff-accounts.js:L98-L118, L1176-L1222` (HIGH/HIGH) | Verified & Approved |
| [x] | CHK-SCR-S04-DISP-006 | View Profile inspector modal removed from mockup to strictly match minimal Basic Design §3.28.2 table | MATCH | APPROVED | NONE | ALIGNED | `docs/01_bd/EzBookNow_画面設計書.md:L1453-L1477 (§3.28.2)` `[df2d5dd8]` | `Extra profile modal eliminated from s04-staff-accounts.js per BD alignment decision (L1-L2866)` (HIGH/HIGH) | Aligned (Removed per User Approval) |
| [x] | CHK-SCR-S04-DISP-007 | Top Operational & Security Summary Cards removed from mockup to strictly match minimal Basic Design §3.28.2 table | MATCH | APPROVED | NONE | ALIGNED | `docs/01_bd/EzBookNow_画面設計書.md:L1453-L1477 (§3.28.2)` `[6c401c16]` | `docs/06_mockup/shop/js/screens/s04-staff-accounts.js:L1176-L1222 (cards eliminated)` (HIGH/HIGH) | Aligned (Removed per User Approval) |
| [x] | CHK-SCR-S04-DISP-008 | Plan-based staff count limit notice banner and disabled invite CTA ("現在のプランでは〈n〉名まで登録できます") displayed only when `shop_plans.max_staff` reached (409) per BD §3.28.2 L1473 (default max_staff=NULL unlimited) | MATCH | APPROVED | NONE | ALIGNED | `docs/01_bd/EzBookNow_画面設計書.md:L1473 (§3.28.2), docs/01_bd/EzBookNow_DB設計書.md:L381, L399 (§3.3)` `[c69daa40]` | `docs/06_mockup/shop/js/screens/s04-staff-accounts.js:L13-L18, L93-L96, L693-L695, L740-L748, L810-L824` (HIGH/HIGH) | Remediated & Verified (Permanent pill removed; conditional limit banner retained) |
| [x] | CHK-SCR-S04-DISP-009 | Affiliated shops display & quick checkbox dropdown editing (所属店舗): List row display showing staff's assigned stores under owner (shop_user_shops), direct store badges plus interactive Quick Checkbox Dropdown menu (`s04-shops-dropdown-btn` / `表示+チェックボックス`) allowing direct per-store check/uncheck, minimum 1 store required per BD §3.28.2 L1464 | MATCH | APPROVED | NONE | ALIGNED | `docs/01_bd/EzBookNow_画面設計書.md:L1464 (§3.28.2)` `[f28d84fd]` | `docs/06_mockup/shop/js/screens/s04-staff-accounts.js:L1023-L1106, L1949-L1988, L2575-L2621` (HIGH/HIGH) | Remediated & Verified (Grill-Me 2026-11-09) |

---

## 3. Inputs & Validations

| Check | Item ID | Input Field & Validation Rule | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Quality | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S04-VALD-001 | Invite modal — Email: Required, valid email format regex, duplicate email check against existing accounts | MATCH | APPROVED | NONE | ALIGNED | `docs/01_bd/EzBookNow_画面設計書.md:L1461 (§3.28.2), docs/01_bd/EzBookNow_DB設計書.md:L610 (§3.7)` `[c4f797b2]` | `docs/06_mockup/shop/js/screens/s04-staff-accounts.js:L1629-L1633, L1729-L1789` (HIGH/HIGH) | Verified & Approved |
| [x] | CHK-SCR-S04-VALD-002 | Invite modal — Full Name: Required, 1–100 characters | MATCH | APPROVED | NONE | ALIGNED | `docs/01_bd/EzBookNow_画面設計書.md:L1462 (§3.28.2), docs/01_bd/EzBookNow_DB設計書.md:L611 (§3.7)` `[1b1259a9]` | `docs/06_mockup/shop/js/screens/s04-staff-accounts.js:L1641-L1646, L1738-L1741` (HIGH/HIGH) | Verified & Approved |
| [x] | CHK-SCR-S04-VALD-003 | Staff role strictly single-tier (`role: 'staff'` only) — BD §3.28.2 and DB §3.7 stipulate `shop_users` is strictly staff-only. Role dropdown removed from invite modal | MATCH | APPROVED | NONE | ALIGNED | `docs/01_bd/EzBookNow_画面設計書.md:L1455, L2751 (§3.28.2), docs/01_bd/EzBookNow_DB設計書.md:L598 (§3.7)` `[fde093ad]` | `docs/06_mockup/shop/js/screens/s04-staff-accounts.js:L1625-L1694, L1845` (HIGH/HIGH) | Remediated & Verified (2026-10-22) |
| [x] | CHK-SCR-S04-VALD-004 | Status values strictly `active` and `suspended` per `shop_users_status` enum; `pending invite` is UI-derived only | MATCH | APPROVED | NONE | ALIGNED | `docs/01_bd/EzBookNow_コード設計書.md:L177-L182 (§2.1(6)), docs/01_bd/EzBookNow_画面設計書.md:L1465` `[0404c4a7]` | `docs/06_mockup/shop/js/screens/s04-staff-accounts.js:L63-L68, L897-L905, L2368` (HIGH/HIGH) | Verified & Approved |
| [x] | CHK-SCR-S04-VALD-005 | Staff account ceiling enforcement: when active staff count (`deleted_at IS NULL`) reaches `shop_plans.max_staff` limit (Trial: 2, Starter/Unlimited: 5), disable both "Invite Staff" and "Add from Other Shops" buttons and block creation with `SHOP_PLAN_LIMIT_EXCEEDED` (409) | MATCH | APPROVED | NONE | ALIGNED | `docs/01_bd/EzBookNow_画面設計書.md:L1473 (§3.28.2)` `[4bdc9059]` | `docs/06_mockup/shop/js/screens/s04-staff-accounts.js:L93-L96, L756-L770, L810-L824, L1713-L1716, L1875-L1898` (HIGH/HIGH) | Remediated & Aligned: max_staff=null supported (unlimited), dual CTA buttons disabled at ceiling |
| [x] | CHK-SCR-S04-VALD-006 | 2FA Reset Link 24-hour rate limit: sending reset links to the same account is restricted to at most 3 times per 24 hours, exceeding triggers `AUTH_RATE_LIMITED` (429) | MATCH | APPROVED | NONE | ALIGNED | `docs/01_bd/EzBookNow_画面設計書.md:L1077 (§3.21.2(3))` `[d6b58f6a]` | `docs/06_mockup/shop/js/screens/s04-staff-accounts.js:L892-L894, L2390-L2398` (HIGH/HIGH) | Remediated & Verified (2026-10-22) |
| [x] | CHK-SCR-S04-VALD-007 | Default staff language setting: newly invited accounts default to `preferred_lang = 'en'` governing UI and notification emails | MATCH | APPROVED | NONE | ALIGNED | `docs/01_bd/EzBookNow_DB設計書.md:L613 (§3.7)` `[f3def309]` | `docs/06_mockup/shop/js/screens/s04-staff-accounts.js:L64-L67, L1849` (HIGH/HIGH) | Verified & Approved |
| [x] | CHK-SCR-S04-VALD-008 | Add staff from other shops (他の店舗のスタッフを追加): Native styled `<select>` dropdown in header toolbar to pick existing active staff of the same owner not yet assigned to this store, selecting triggers msg.confirm.staff_shop_add modal without sending invite email per BD §3.28.2 L1463 | MATCH | APPROVED | NONE | ALIGNED | `docs/01_bd/EzBookNow_画面設計書.md:L1463 (§3.28.2)` `[ccdb00b4]` | `docs/06_mockup/shop/js/screens/s04-staff-accounts.js:L763-L797, L1889-L1947, L1990-L2011` (HIGH/HIGH) | Remediated & Verified (Grill-Me 2026-11-09) |
| [x] | CHK-SCR-S04-VALD-009 | Duplicate email handling: Same owner staff prompts staff_shop_add confirmation; other owner staff returns STAFF_EMAIL_UNAVAILABLE (409) | MATCH | APPROVED | NONE | ALIGNED | `docs/01_bd/EzBookNow_画面設計書.md:L1461 (§3.28.2), docs/01_bd/EzBookNow_メッセージ設計書.md:L143 (§1.3)` `[926d9da0]` | `docs/06_mockup/shop/js/screens/s04-staff-accounts.js:L1762-L1789` (HIGH/HIGH) | Remediated & Verified: Same owner prompts msg.confirm.staff_shop_add modal; external account returns 409 STAFF_EMAIL_UNAVAILABLE |

---

## 4. Buttons & User Actions

| Check | Item ID | Action / Event Handling | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Quality | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S04-ACTN-001 | "Invite Account" button & modal: prompts confirmation modal (s04-invite-confirm-modal), dispatches MAIL-17 invitation, logs `ACCOUNT_INVITE` to `operation_logs` | MATCH | APPROVED | NONE | ALIGNED | `docs/01_bd/EzBookNow_画面設計書.md:L1466, L1472 (§3.28.2), docs/01_bd/EzBookNow_メール設計書.md:L117, docs/01_bd/EzBookNow_コード設計書.md:L536` `[03330af3]` | `docs/06_mockup/shop/js/screens/s04-staff-accounts.js:L815-L824, L1599-L1704, L1794-L1867` (HIGH/HIGH) | Verified & Approved |
| [x] | CHK-SCR-S04-ACTN-002 | "Resend Invite" action: re-sends MAIL-17 invitation email with fresh setup token | MATCH | APPROVED | NONE | ALIGNED | `docs/01_bd/EzBookNow_画面設計書.md:L1466 (§3.28.2)` `[264c9ebf]` | `docs/06_mockup/shop/js/screens/s04-staff-accounts.js:L918-L933, L2245-L2297` (HIGH/HIGH) | Verified & Approved |
| [x] | CHK-SCR-S04-ACTN-003 | "Suspend / Activate Account" action: confirmation dialog, immediate login block & token revocation; owner self-suspension blocked | MATCH | APPROVED | NONE | ALIGNED | `docs/01_bd/EzBookNow_画面設計書.md:L1465, L1472 (§3.28.2), docs/01_bd/EzBookNow_コード設計書.md:L539-L540` `[c51da63c]` | `docs/06_mockup/shop/js/screens/s04-staff-accounts.js:L897-L905, L2299-L2374` (HIGH/HIGH) | Verified & Approved |
| [x] | CHK-SCR-S04-ACTN-004 | "2FA Reset Link (MAIL-19)" action: 1-hour single-use token, dispatched to staff only (`role !== 'owner'`) with 2FA enabled, positioned directly inline in desktop table row (disabled with tooltip if 2FA Not Set), logs `ACCOUNT_2FA_RESET_LINK` per BD §3.28.2 L1468 | MATCH | APPROVED | NONE | ALIGNED | `docs/01_bd/EzBookNow_画面設計書.md:L1468 (§3.28.2), L1067-L1079 (§3.21.2), docs/01_bd/EzBookNow_メール設計書.md:L119, docs/01_bd/EzBookNow_コード設計書.md:L534` `[1dfc26ba]` | `docs/06_mockup/shop/js/screens/s04-staff-accounts.js:L944-L967, L995-L1001, L2376-L2447` (HIGH/HIGH) | Remediated & Verified (Grill-Me 2026-11-09) |
| [x] | CHK-SCR-S04-ACTN-005 | "Delete Account" action: logical soft-delete (`deleted_at`), blocks deletion of last owner, logs `ACCOUNT_DELETE` | MATCH | APPROVED | NONE | ALIGNED | `docs/01_bd/EzBookNow_画面設計書.md:L1470, L1472 (§3.28.2), docs/01_bd/EzBookNow_DB設計書.md:L619 (§3.7), docs/01_bd/EzBookNow_コード設計書.md:L541` `[96c410fd]` | `docs/06_mockup/shop/js/screens/s04-staff-accounts.js:L975-L981, L1008-L1013, L2508-L2571` (HIGH/HIGH) | Verified & Approved |
| [ ] | CHK-SCR-S04-ACTN-006 | "Manage Permissions / Change Role" action | REMOVED_FROM_SOURCE | APPROVED | NONE | ALIGNED | `docs/01_bd/EzBookNow_DB設計書.md:L598 (§3.7)` `[7885b658]` | `Abolished under single-tier staff model (BD v2.0)` (HIGH/HIGH) | Deprecated in BD v2.0 |
| [x] | CHK-SCR-S04-ACTN-007 | Direct Onboarding Link Fallback Copy action removed from mockup to match minimal Basic Design table | MATCH | APPROVED | NONE | ALIGNED | `docs/01_bd/EzBookNow_画面設計書.md:L1453-L1477 (§3.28.2)` `[47c42cb4]` | `Direct onboarding copy modal eliminated per BD alignment decision (L1-L2866)` (HIGH/HIGH) | Aligned (Removed per User Approval) |
| [x] | CHK-SCR-S04-ACTN-008 | "Revoke Active Sessions" action removed from mockup to match minimal Basic Design table | MATCH | APPROVED | NONE | ALIGNED | `docs/01_bd/EzBookNow_画面設計書.md:L1453-L1477 (§3.28.2)` `[b7531fa9]` | `Revoke sessions action eliminated per BD alignment decision (L1-L2866)` (HIGH/HIGH) | Aligned (Removed per User Approval) |
| [x] | CHK-SCR-S04-ACTN-009 | Invite transaction compensation & idempotency: sequence calls Supabase Auth Admin API -> insert `shop_users` -> MAIL-17, compensating deletion on DB failure | MATCH | APPROVED | NONE | ALIGNED | `docs/01_bd/EzBookNow_外部インターフェース設計書.md:L273 (§3.3.1 EXT-03)` `[d38d6cc5]` | `docs/06_mockup/shop/js/screens/s04-staff-accounts.js:L1838-L1867 (try-catch transaction compensation & rollback log)` (HIGH/HIGH) | Remediated & Verified (2026-10-22) |
| [x] | CHK-SCR-S04-ACTN-010 | Remove from this store action (この店舗から外す): Confirmation dialog msg.confirm.staff_shop_remove, soft-deletes shop_user_shops affiliation, cascades delete if last store | MATCH | APPROVED | NONE | ALIGNED | `docs/01_bd/EzBookNow_画面設計書.md:L1469 (§3.28.2), docs/01_bd/EzBookNow_メッセージ設計書.md:L211` `[37033669]` | `docs/06_mockup/shop/js/screens/s04-staff-accounts.js:L968-L974, L1002-L1007, L2013-L2096` (HIGH/HIGH) | Remediated & Verified: Per-store unassign action with modal; soft-deletes shop_user_shops, cascades soft-delete to shop_users if last remaining store |
| [x] | CHK-SCR-S04-ACTN-011 | "Send Password Reset Link (MAIL-18)" action: 24-hour single-use token, confirmation dialog `msg.confirm.password_reset_send`, disabled if staff account or shop reception is suspended, logs `send_password_reset_link` (`ACCOUNT_PW_RESET_LINK`) to `operation_logs` | MATCH | APPROVED | NONE | ALIGNED | `docs/01_bd/EzBookNow_コード設計書.md:L533 (§1.3), docs/01_bd/EzBookNow_画面設計書.md:§3.21.1, docs/01_bd/EzBookNow_メール設計書.md:L118 (MAIL-18), docs/01_bd/EzBookNow_メッセージ設計書.md:L202` `[59f131a4]` | `docs/06_mockup/shop/js/screens/s04-staff-accounts.js:L936-L960, L988-L994, L2449-L2506` (HIGH/HIGH) | Remediated & Verified (Pkg 1 Alignment) |

---

## 5. Authorization & Permissions

| Check | Item ID | Permission Requirement | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Quality | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S04-PERM-001 | Access strictly restricted to `shop_owner` role; `shop_staff` receives read-only view with modification triggers disabled | MATCH | APPROVED | NONE | ALIGNED | `docs/01_bd/EzBookNow_画面設計書.md:L1472 (§3.28.2), L2496 (§4.3.2)` `[c7ddd662]` | `docs/06_mockup/shop/js/screens/s04-staff-accounts.js:L72-L81, L815-L832, L1016-L1019` (HIGH/HIGH) | Verified & Approved |
| [x] | CHK-SCR-S04-PERM-002 | Read-only warning banner displayed for `shop_staff`, hiding invite button and disabling actions | MATCH | APPROVED | NONE | ALIGNED | `docs/01_bd/EzBookNow_画面設計書.md:L1472 (§3.28.2)` `[da4d6592]` | `docs/06_mockup/shop/js/screens/s04-staff-accounts.js:L750-L754, L1196` (HIGH/HIGH) | Aligned (Authorized Permission Guard) |
| [x] | CHK-SCR-S04-PERM-003 | Owner self-service 2FA reset prohibited; owner must use AD-04 platform admin reset | MATCH | APPROVED | NONE | ALIGNED | `docs/01_bd/EzBookNow_画面設計書.md:L1474 (§3.28.2), L1056 (§3.21.2)` `[df0b5d84]` | `docs/06_mockup/shop/js/screens/s04-staff-accounts.js:L63-L70, L2376-L2447` (HIGH/HIGH) | Verified & Approved |
| [x] | CHK-SCR-S04-PERM-004 | Owner direct 2FA disabling prohibited: owner cannot directly turn off staff 2FA via toggle/checkbox, strictly limited to dispatching reset link | MATCH | APPROVED | NONE | ALIGNED | `docs/01_bd/EzBookNow_画面設計書.md:L1474 (§3.28.2)` `[4a08f35b]` | `docs/06_mockup/shop/js/screens/s04-staff-accounts.js:L907-L912, L961-L967, L2376-L2447` (HIGH/HIGH) | Verified & Approved |

---

## 6. Screen State Handling

| Check | Item ID | State Type & Expected Behavior | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Quality | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S04-STAT-001 | Search State removed from mockup to strictly match minimal Basic Design table | MATCH | APPROVED | NONE | ALIGNED | `docs/01_bd/EzBookNow_画面設計書.md:L1453-L1477 (§3.28.2)` `[0614c0a4]` | `Search state eliminated per BD alignment decision (L1-L2866)` (HIGH/HIGH) | Aligned (Removed per User Approval) |
| [x] | CHK-SCR-S04-STAT-002 | Filter State removed from mockup to strictly match minimal Basic Design table | MATCH | APPROVED | NONE | ALIGNED | `docs/01_bd/EzBookNow_画面設計書.md:L1453-L1477 (§3.28.2)` `[7ea2a652]` | `Filter drawer eliminated per BD alignment decision (L1-L2866)` (HIGH/HIGH) | Aligned (Removed per User Approval) |
| [x] | CHK-SCR-S04-STAT-003 | Empty State (0件時): When active staff count is 0, desktop table renders empty state row (`.s04-empty-row`) with Lucide users icon, bilingual guidance, and Invite CTA; mobile renders empty card (`.s04-mobile-empty-card`) | MATCH | APPROVED | NONE | ALIGNED | `docs/01_bd/EzBookNow_画面設計書.md:L2670-L2675 (§4.8), L1330 (§3.27)` `[177a67a8]` | `docs/06_mockup/shop/js/screens/s04-staff-accounts.js:L843-L887` (HIGH/HIGH) | Remediated & Aligned: Authentic empty state with Lucide icon and primary CTA per BD §4.8 |
| [x] | CHK-SCR-S04-STAT-004 | Action Popover State streamlined into direct action buttons per Basic Design table | MATCH | APPROVED | NONE | ALIGNED | `docs/01_bd/EzBookNow_画面設計書.md:L1453-L1477 (§3.28.2)` `[e7aeed32]` | `docs/06_mockup/shop/js/screens/s04-staff-accounts.js:L951-L1015 (direct row action buttons)` (HIGH/HIGH) | Aligned (Streamlined to inline action buttons per BD Table) |
| [x] | CHK-SCR-S04-STAT-005 | Summary Card Quick-Filter State removed from mockup to match minimal Basic Design table | MATCH | APPROVED | NONE | ALIGNED | `docs/01_bd/EzBookNow_画面設計書.md:L1453-L1477 (§3.28.2)` `[5feb7829]` | `Summary card quick-filter eliminated per BD alignment decision (L1-L2866)` (HIGH/HIGH) | Aligned (Removed per User Approval) |
| [x] | CHK-SCR-S04-STAT-006 | Shop Reception Suspended / Closed Lockout: When shop status is 'suspended' or 'closed' (`shops.status`), display top warning banner (`.s04-suspended-banner`) with 4 mandatory BD §3.27 fields (reason, date, reopening steps, operator support contact) and lock all mutation actions (invite, add, toggle, unassign, edit shops, delete, reinvite) | MATCH | APPROVED | NONE | ALIGNED | `docs/01_bd/EzBookNow_画面設計書.md:L1369 (§3.27), L2239 (§3.37)` `[8a9f4c12]` | `docs/06_mockup/shop/js/screens/s04-staff-accounts.js:L56-L61, L698-L738, L756-L770, L810-L824, L1600-L1603, L1709-L1712, L2014-L2017, L2299-L2304, L2377-L2380, L2450-L2453, L2509-L2512` (HIGH/HIGH) | Remediated & Aligned: Suspension banner displayed with 4 BD §3.27 required fields and all staff mutation actions disabled |

---

## 7. Messages, I18n & Responsiveness

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Quality | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S04-NOTI-001 | Centralized toast notifications for invitation, suspension, 2FA reset, deletion; I18n key fallback pattern | MATCH | APPROVED | NONE | ALIGNED | `docs/01_bd/EzBookNow_メッセージ設計書.md:L138, L143, L203, L209, L210, L211` `[045bfb19]` | `docs/06_mockup/shop/js/screens/s04-staff-accounts.js:L120-L195, L1858-L1865, L2009, L2088-L2092, L2241, L2296, L2372, L2445, L2504, L2569` (HIGH/HIGH) | Verified & Approved |
| [x] | CHK-SCR-S04-NOTI-002 | 2FA reset completion notification (MAIL-20) and session termination dispatched when staff completes credential recovery | MATCH | APPROVED | NONE | ALIGNED | `docs/01_bd/EzBookNow_画面設計書.md:L1064-L1065 (§3.21.2), docs/01_bd/EzBookNow_メール設計書.md:L120` `[ac50c80d]` | `docs/06_mockup/shop/js/screens/s04-staff-accounts.js:L2422-L2425, L2442` (HIGH/HIGH) | Verified & Approved |
| [x] | CHK-SCR-S04-I18N-001 | Bilingual EN/MM UI with zero hardcoded Japanese in template markup (strict no-JA rule) | MATCH | APPROVED | NONE | ALIGNED | `docs/01_bd/EzBookNow_画面設計書.md:L2263 (§3.37.1), L2442 (§4.1)` `[e88a26b7]` | `docs/06_mockup/shop/js/screens/s04-staff-accounts.js:L1-L2866 (strict bilingual EN/MM in template strings)` (HIGH/HIGH) | Verified & Approved |
| [x] | CHK-SCR-S04-I18N-002 | Responsive layout (mobile cards on ≤768px, desktop table on ≥769px) with ≥44px touch targets | MATCH | APPROVED | NONE | ALIGNED | `docs/01_bd/EzBookNow_画面設計書.md:L2496 (§4.3.2), §4.6` `[4a6affab]` | `docs/06_mockup/shop/js/screens/s04-staff-accounts.js:L1133-L1173, L1199-L1221, L1521-L1570` (HIGH/HIGH) | Verified & Approved |

---

## 8. Database Tables & Schema Dependencies (DB)

| Check | Item ID | Table Name & Target Column | Machine Status | Review Status | Sev | Disposition | Current BD Schema (`01_bd/`) | Evidence / Schema Impact | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S04-DB-001 | `shop_users`: `email`, `name`, `status`, `owner_id` (replaces `shop_id`), `auth_user_id`, `deleted_at` | MATCH | APPROVED | NONE | ALIGNED | `docs/01_bd/EzBookNow_DB設計書.md:L605-L620 (§3.7)` `[a90516d1]` | `docs/06_mockup/shop/js/screens/s04-staff-accounts.js:L63-L68, L1841-L1854, L2086, L2565` (HIGH/HIGH) | Verified & Approved |
| [x] | CHK-SCR-S04-DB-002 | `shop_users`: Single staff tier — no `role` column in `shop_users` (abolished in BD §3.7) | MATCH | APPROVED | NONE | ALIGNED | `docs/01_bd/EzBookNow_DB設計書.md:L598 (§3.7)` `[eb11f56a]` | `docs/06_mockup/shop/js/screens/s04-staff-accounts.js:L1203-L1209, L1625-L1647, L1845 (no role column)` (HIGH/HIGH) | Verified & Approved |
| [x] | CHK-SCR-S04-DB-003 | `shop_users_status`: Enum `active`, `suspended` only | MATCH | APPROVED | NONE | ALIGNED | `docs/01_bd/EzBookNow_コード設計書.md:L177-L182 (§2.1(6))` `[6bd11249]` | `docs/06_mockup/shop/js/screens/s04-staff-accounts.js:L63-L68, L2368` (HIGH/HIGH) | Verified & Approved |
| [x] | CHK-SCR-S04-DB-004 | `operation_logs`: Synchronous audit logging for `ACCOUNT_INVITE`, `ACCOUNT_SUSPEND`, `ACCOUNT_ACTIVATE`, `ACCOUNT_DELETE`, `ACCOUNT_2FA_RESET_LINK`, `ACCOUNT_REINVITE`, `ACCOUNT_INVITE_COMPENSATE` | MATCH | APPROVED | NONE | ALIGNED | `docs/01_bd/EzBookNow_画面設計書.md:L1472 (§3.28.2), docs/01_bd/EzBookNow_DB設計書.md:L1025-L1050 (§3.26), docs/01_bd/EzBookNow_コード設計書.md:L533-L541 (§1.3)` `[b17dfa45]` | `docs/06_mockup/shop/js/screens/s04-staff-accounts.js:L98-L118, L1857-L1864, L2006, L2087-L2090, L2239, L2293, L2369, L2442, L2502, L2566` (HIGH/HIGH) | Verified & Approved |
| [x] | CHK-SCR-S04-DB-005 | `shop_plans`: `max_staff` column defines staff account capacity ceiling per subscription plan (Trial: 2, Starter/Unlimited: 5) | MATCH | APPROVED | NONE | ALIGNED | `docs/01_bd/EzBookNow_DB設計書.md:L381, L399 (§3.3)` `[9b513169]` | `docs/06_mockup/shop/js/screens/s04-staff-accounts.js:L13-L18, L93-L96, L491` (HIGH/HIGH) | Verified & Approved |
| [x] | CHK-SCR-S04-DB-006 | `shop_users` and `shop_staff` decoupling: login accounts (`shop_users`) and floor roster (`shop_staff` in S-55) are strictly separate tables with no FK linkage in Pkg1 | MATCH | APPROVED | NONE | ALIGNED | `docs/01_bd/EzBookNow_画面設計書.md:L1476 (§3.28.2)` `[3e009210]` | `docs/06_mockup/shop/js/screens/s04-staff-accounts.js:L1-L9, L63-L70 (purely manages auth entities)` (HIGH/HIGH) | Verified & Approved |
| [x] | CHK-SCR-S04-DB-007 | `shop_user_shops`: Many-to-many store affiliation table (id, owner_id, shop_user_id, shop_id, deleted_at) with composite FK | MATCH | APPROVED | NONE | ALIGNED | `docs/01_bd/EzBookNow_DB設計書.md:L1323-L1344 (§3.40)` `[86a8a2f1]` | `docs/06_mockup/shop/js/screens/s04-staff-accounts.js:L64-L67, L1021-L1068, L1949-L2011, L2072-L2096, L2197-L2243` (HIGH/HIGH) | Remediated & Aligned: Many-to-many store affiliation tracked via assignedShops & junction lifecycle |

---

## 9. Backend API Endpoints & Contract Dependencies (API)

| Check | Item ID | Endpoint URL & Method | Machine Status | Review Status | Sev | Disposition | Auth & Contract Gap | Evidence / Contract Impact | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S04-API-001 | `GET /api/v1/shop/staff-accounts` | MATCH | APPROVED | NONE | ALIGNED | `docs/01_bd/EzBookNow_画面設計書.md:L1459 (§3.28.2)` `[2c634c65]` | `docs/06_mockup/shop/js/screens/s04-staff-accounts.js:L84-L86, L689-L690` (HIGH/HIGH) | Verified & Approved |
| [x] | CHK-SCR-S04-API-002 | `POST /api/v1/shop/staff-accounts/invite` | MATCH | APPROVED | NONE | ALIGNED | `docs/01_bd/EzBookNow_外部インターフェース設計書.md:L254-L274 (§3.3.1 EXT-03)` `[9b7aa202]` | `docs/06_mockup/shop/js/screens/s04-staff-accounts.js:L1708-L1867` (HIGH/HIGH) | Verified & Approved |
| [x] | CHK-SCR-S04-API-003 | `POST /api/v1/shop/staff-accounts/{id}/send-2fa-reset` | MATCH | APPROVED | NONE | ALIGNED | `docs/01_bd/EzBookNow_画面設計書.md:L1067-L1079 (§3.21.2)` `[5b98019b]` | `docs/06_mockup/shop/js/screens/s04-staff-accounts.js:L2376-L2447` (HIGH/HIGH) | Verified & Approved |
| [ ] | CHK-SCR-S04-API-004 | `PATCH /api/v1/shop/staff-accounts/{id}/role` | REMOVED_FROM_SOURCE | APPROVED | NONE | ALIGNED | `docs/01_bd/EzBookNow_DB設計書.md:L598 (§3.7)` `[f095a696]` | Obsolete — abolished under single-tier staff model (BD v2.0) (HIGH/HIGH) | Deprecated in BD v2.0 |
| [x] | CHK-SCR-S04-API-005 | `POST /api/v1/shop/staff-accounts/{id}/revoke-sessions` action removed from mockup to match minimal Basic Design table | MATCH | APPROVED | NONE | ALIGNED | `docs/01_bd/EzBookNow_画面設計書.md:L1453-L1477 (§3.28.2)` `[c45e7282]` | `Action eliminated per BD alignment decision (L1-L2866)` (HIGH/HIGH) | Aligned (Removed per User Approval) |

---

## 10. Screen ID & Route Reconciliation (SCID)

| Check | Item ID | Screen ID | Action | Route Path | Modal vs Page | Current BD Status (`01_bd/`) | Machine Status | Review Status | Sev | Disposition | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|---|:---:|---|:---:|:---:|:---:|:---:|---|---|
| [x] | CHK-SCR-S04-SCID-001 | S-04 | KEEP | /shop/staff-accounts | Full Page | Listed in BD §1.3 (L129), §3.28.2 (L1453) as スタッフアカウント管理 `[e1d5bfda]` | MATCH | APPROVED | NONE | ALIGNED | `docs/06_mockup/shop/js/screens/s04-staff-accounts.js:L514, L2855-L2864` (HIGH/HIGH) | Verified & Approved |
| [x] | CHK-SCR-S04-SCID-002 | S-55 | REDIRECT | /shop/s22 | Redirect | BD v2.0 renamed S-22 to S-04; route alias maintained `[aa31a2b8]` | MATCH | APPROVED | NONE | ALIGNED | `docs/06_mockup/shop/js/screens/s04-staff-accounts.js:L2857 (window.ScreenS22 = ScreenS04Staff)` (HIGH/HIGH) | Verified & Approved |

---

## 11. Basic Design vs Mockup Gap Matrix (Direct Gap Matrix)

| Check | Item ID | Comparison Feature | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Quality | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S04-GAP-001 | Granular role selector removed from invite modal; single-tier staff strictly enforced per BD §3.28.2 & DB §3.7 | MATCH | APPROVED | NONE | ALIGNED | `docs/01_bd/EzBookNow_画面設計書.md:L1455, L2751 (§3.28.2), docs/01_bd/EzBookNow_DB設計書.md:L598 (§3.7)` `[32138050]` | `docs/06_mockup/shop/js/screens/s04-staff-accounts.js:L1625-L1694, L1845` (HIGH/HIGH) | Remediated & Verified (2026-10-19) |
| [x] | CHK-SCR-S04-GAP-002 | Plan-based staff capacity limit (`shop_plans.max_staff`: Trial 2, Starter/Unlimited 5) and `SHOP_PLAN_LIMIT_EXCEEDED` (409) warning implemented | MATCH | APPROVED | NONE | ALIGNED | `docs/01_bd/EzBookNow_画面設計書.md:L1473 (§3.28.2)` `[8fd4b361]` | `docs/06_mockup/shop/js/screens/s04-staff-accounts.js:L93-L96, L740-L748, L766, L817, L1713-L1716` (HIGH/HIGH) | Remediated & Verified (2026-10-19) |
| [x] | CHK-SCR-S04-GAP-003 | Staff profile view modal removed from mockup per BD alignment decision | MATCH | APPROVED | NONE | ALIGNED | `docs/01_bd/EzBookNow_画面設計書.md:L1453-L1477 (§3.28.2)` `[d8f974b3]` | `Eliminated per BD alignment decision (L1-L2866)` (HIGH/HIGH) | Aligned (Removed per User Approval) |
| [x] | CHK-SCR-S04-GAP-004 | Top Summary Cards Suite removed from mockup per BD alignment decision | MATCH | APPROVED | NONE | ALIGNED | `docs/01_bd/EzBookNow_画面設計書.md:L1453-L1477 (§3.28.2)` `[7f15faeb]` | `Eliminated per BD alignment decision (L1-L2866)` (HIGH/HIGH) | Aligned (Removed per User Approval) |
| [x] | CHK-SCR-S04-GAP-005 | Session revocation action removed from mockup per BD alignment decision | MATCH | APPROVED | NONE | ALIGNED | `docs/01_bd/EzBookNow_画面設計書.md:L1453-L1477 (§3.28.2)` `[6a8e9aa3]` | `Eliminated per BD alignment decision (L1-L2866)` (HIGH/HIGH) | Aligned (Removed per User Approval) |

---

## 12. Design Alignment & Decision Proposals

### 12.1 Completed Removals
- **Role Selection in Invite Modal (`CHK-SCR-S04-VALD-003` / `CHK-SCR-S04-GAP-001`)**:
  - Successfully removed `<select id="s22-role">` and role dropdown from `showInviteModal()`.
  - All invited accounts in S-04 are strictly created with `role: 'staff'` in alignment with BD §3.28.2 and DB §3.7.
- **Extra UI Elements (Search, Filter Drawer, Summary Cards, Profile Modal)**:
  - Eliminated to strictly match minimal BD §3.28.2 table.

### 12.2 Completed Additions
- **Plan Staff Limit Capacity Banner & Disabled Button (`CHK-SCR-S04-DISP-008` & `CHK-SCR-S04-VALD-005` / `CHK-SCR-S04-GAP-002`)**:
  - Implemented dynamic staff capacity counter (`Plan Capacity: 5 / 5 staff (Starter Plan)`).
  - When account count reaches `shop_plans.max_staff`, Invite button is disabled and `SHOP_PLAN_LIMIT_EXCEEDED` (409) banner is displayed.
- **2FA Reset 24-Hour Rate Limiting (`CHK-SCR-S04-VALD-006`)**:
  - Implemented rate limit check (max 3 times/24h) with `AUTH_RATE_LIMITED` (429) toast.
- **Transactional Compensation Simulation (`CHK-SCR-S04-ACTN-009`)**:
  - Implemented rollback logic and `ACCOUNT_INVITE_COMPENSATE` logging per EXT-03.
- **Multi-Store Staff Management Additions (r241)**:
  - Added "Add Staff from Other Shops" (他の店舗のスタッフを追加) modal for multi-store owners.
  - Added "Remove from this store" (この店舗から外す) action modal with cascading soft-delete protection.
  - Added direct multi-store checkbox editing modal ("Edit Affiliated Shops" / `showEditShopsModal`) and invite modal checkboxes when owner has ≥2 shops, strictly enforcing minimum 1 shop required per BD §3.28.2 L1464.
- **Exhaustive BD Alignment Gap Remediation (2026-11-02)**:
  - **Empty State (BD §4.8 & §3.27)**: Added authentic desktop table empty row (`.s04-empty-row`) and mobile empty card (`.s04-mobile-empty-card`) with Lucide users vector icon, bilingual EN/MM guidance, and primary Invite CTA.
  - **Plan Limit Dual CTA Disabling (BD §3.28.2 L1473)**: When plan capacity ceiling is reached, both "Invite Staff" and "Add from Other Shops" buttons are disabled with 409 limit notice.
  - **Shop Suspended / Closed Lockout (BD §3.27 L1369 & §3.37 L2239)**: When shop status is `suspended` or `closed`, renders warning banner (`.s04-suspended-banner`) with full 4 mandatory BD §3.27 fields (reason, date, reopening steps, operator contact) and disables all staff modification actions with tooltip.
  - **Conditional 2FA Reset Protection (BD §3.28.2 L1468 & §3.21.2)**: Disabled "Send 2FA Reset Link" button/action with tooltip when staff member has `twoFa !== 'enabled'` ("2FA Not Set").
  - **Canonical Snake-Case Audit Actions (BD コード設計書 §1.3 L533-L541)**: Aligned `logAudit` calls with canonical event names (`invite_shop_user`, `add_shop_user_shop`, `remove_shop_user_shop`, `suspend_shop_user`, `activate_shop_user`, `delete_shop_user`, `send_2fa_reset_link`).
  - **Grill-Me Architectural Alignment (2026-11-09)**:
  - **Header Mutual Navigation to S-06 (BD §3.28 L1406)**: Added quick link pill (`s04-tables-nav-pill`) directly in header row linking to `#/shop/tables` (`CHK-SCR-S04-NAVI-002`).
  - **Minimal 2-Line Dropdown for "Add Staff from Other Shops" (BD §3.28.2 L1463)**: Implemented clean 2-line custom popover dropdown (`s04-add-other-shop-btn` / `s04-add-other-shop-popover`) in header actions bar alongside Invite button; renders staff full name in bold on top and email address underneath in muted text with smart dropup/dropdown positioning; selecting triggers `msg.confirm.staff_shop_add` modal.
  - **Affiliated Shops Scope-based Badge & Quick Checkbox Dropdown (BD §3.28.2 L1464 `表示+チェックボックス`)**: Solved table row overflow when staff belongs to 5+ branches via compact Scope Badge (`This shop only` / `All branches (n)` / `This shop + n others`) with full shop list on tooltip and interactive Quick Checkbox Dropdown menu (`s04-shops-dropdown-btn` / `openShopsEditor`) allowing immediate per-store check/uncheck while enforcing minimum 1 store.
  - **Direct Desktop Table Row 2FA Reset Button (BD §3.28.2 L1468)**: Surfaced 2FA Reset button directly inline on desktop table row next to Resend invite, keeping destructive actions (Remove, Delete) safe within `[...]` dropdown menu.

### 12.3 Database Schema & DDL Alteration Proposals
- **Status**: **0 Alterations Required**. Screen S-04 is 100% compliant with PostgreSQL tables `shop_users`, `shop_user_shops`, `shop_plans`, and enum `shop_users_status` as defined in `docs/01_bd/EzBookNow_DB設計書.md` §3.3, §3.7, §3.40, and `docs/01_bd/EzBookNow_コード設計書.md` §2.1(6).

---

## 13. Human Review & Revalidation Sign-Off

### 13.1 Reviewer Sign-Off History
| Review Date | Reviewer ID | Scope Evaluated | Decision | Notes |
|:---:|---|---|:---:|---|
| 2026-10-19 | Human Reviewer | Full S-04 Gap Remediation & BD Alignment | APPROVED | Remediated all P1/P2 gaps; enforced single-tier staff; 100% Conformance & Alignment verified |
| 2026-10-20 | Multi-Agent Team (BD + Mockup Detectives + Arbiter) | Full S-04 Multi-Agent Verification Audit (`gap-checklist-verify` v2.1.0) | APPROVED | Re-verified all 56 active items against BD §3.28.2 & latest mockup code; confirmed 100% Match |
| 2026-10-22 | Multi-Agent Team (BD + Mockup Detectives + Arbiter) | Full S-04 Multi-Agent Verification Audit (`gap-checklist-verify` v2.1.0) | APPROVED | Re-verified all 56 active items against BD §3.28.2 / §3.21.2 & current mockup code; confirmed 100% Match and synchronized line citations |
| 2026-10-30 | Lead Auditor & Mockup Team (`gap-checklist-fix`) | BD Revision 241 Multi-Store Staff Affiliation Remediation | APPROVED | Remediated all 6 multi-store staff gaps (shop_user_shops, Add Existing Staff modal, affiliated shops badges, Remove from Shop action, duplicate email prompt, max_staff=null unlimited); 100% Conformance & Alignment verified across 3 device tiers |
| 2026-11-02 | Multi-Agent Team (BD Detective 33354a9d + Mockup Detective 7a94b6fd + Arbiter) | Full S-04 Multi-Agent Verification Audit (`gap-checklist-verify` v2.1.0) | APPROVED | Synchronized line citations across all 7 BD documents (Ver 2.8 line shifts) and 1,816-line mockup implementation; confirmed 100% Match and 100% Conformance |
| 2026-11-02 | Lead Auditor & Mockup Team (`gap-checklist-fix` / `/grill-me`) | Exhaustive Pkg1 BD Alignment: Remediated Empty State (§4.8), Dual CTA Plan Disabling (§3.28.2), Suspended Shop Lockout (§3.27/§3.37 with 4 required fields), 2FA Reset Protection (§3.28.2), Native <select> other shop staff (§3.28.2), Inline Checkbox Affiliated Shops (§3.28.2), Invite Confirmation Dialog (§3.28.2), and Header Shop Switcher (§4.2.2) | APPROVED | Remediated all gaps in s04-staff-accounts.js (2,419 lines); 62 active items verified 100% MATCH across 3 device tiers |
| 2026-11-09 | Human Reviewer & Antigravity (`/grill-me`) | S-04 Pkg1 BD Alignments: Native <select> for adding other shop staff (§3.28.2), Quick Checkbox Dropdown for affiliated shops (§3.28.2), S-04 ⇄ S-06 header navigation link (§3.28), and desktop inline 2FA reset button | APPROVED | All 64 active items verified 100% MATCH; schema validation passed |
| 2026-11-09 | Lead Auditor & Mockup Team (`/grill-me`) | Duplicate & Redundancy Refactoring: Cleaned up mobile action sheet duplicates (Resend, Toggle), removed dead modal and functions (`showAddOtherShopStaffModal`), eliminated redundant desktop row actions popover button, removed visible screen ID (S-06) per Rule 0.2, and purged dead CSS | APPROVED | Codebase cleaned and hardened; 100% MATCH verified across all 64 items |
| 2026-11-09 | Lead Auditor & Mockup Team (`/grill-me`) | 4-Point Visual & Functional Duplication Resolution: (1) Removed redundant store switcher pill from header row, deferring store switching to global header bar; (2) Unified mobile card affiliated shops view by removing duplicate inline dropdown; (3) Cleanly integrated 2FA reset action inside `[...]` popover menu alongside password reset; (4) Unified other shop staff addition between header select and invite modal with streamlined confirmation dialog | APPROVED | Fully hardened, zero duplicate UI controls; 100% MATCH verified |
| 2026-11-09 | Lead Auditor & Mockup Team (`/grill-me`) | Minimal 2-Line Dropdown for Other-Shop Staff: Upgraded header "+ Add staff from other shop..." from single-line text to clean 2-line popover item (bold Name on line 1, muted Email on line 2) with smart boundary positioning and outside-click dismissal | APPROVED | Visual fidelity enhanced per user selection; 100% MATCH verified |
| 2026-11-09 | Lead Auditor & Mockup Team (`/grill-me`) | Affiliated Shops Scope Badge Remediation (Option A): Resolved multi-branch row overflow (up to 5+ shops) by implementing compact Scope Badge (`This shop only` / `All branches (n)` / `This shop + n others`) with full name hover tooltip and direct quick checkbox editing | APPROVED | Fixed single-line row height across all branch scales; 100% MATCH verified |
| 2026-11-09 | Human Reviewer & Lead Auditor (`/grill-me`) | Dual Staff Assignment Workflows Alignment (BD §3.28.2 L1463 vs L1464): Confirmed and retained dual-entry model — (1) Header "+ Add staff from other shop..." for ingesting external staff into current shop roster vs (2) Table Row Scope Badge & [Edit ▾] for multi-store dispatch of existing staff | APPROVED | Functional division verified; zero workflow collision |
| 2026-11-12 | Multi-Agent Team (BD Detective f955b29a + Mockup Detective 706418bb + Lead Reviewer Arbiter) | Full S-04 Multi-Agent Verification Audit (`gap-checklist-verify` v2.1.0) | APPROVED | Re-verified all 64 active items and 2 excluded items against authoritative BD specifications and 2,866-line mockup implementation; confirmed 100% Conformance & 100% Alignment |

### 13.2 Invalidation & Revalidation Registry
| Item ID | Invalidation Trigger | Previous Reviewer | Previous Decision | Revalidation Action Required |
|---|---|---|:---:|---|
| [None] | — | — | — | — |

### 13.3 Approved Waivers & Accepted Deviations
| Item ID | Decision ID | Approved By | Expiration Date | Scope & Rationale |
|---|---|---|:---:|---|
| [None] | — | — | — | — |

---

*Verified by gap-checklist-verify v2.1.0 | Run: GAP-20261112-085500 | Screen: S-04 Staff Accounts Management*

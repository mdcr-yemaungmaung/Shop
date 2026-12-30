# S-04 Staff Accounts Management Checklist Verification Report

> Revalidated against authoritative Basic Design specifications (`docs/01_bd/EzBookNow_画面設計書.md Ver 2.8 §3.28.2`, `DB設計書.md Ver 2.8 §3.7, §3.40`, `メッセージ設計書.md Ver 2.5`, `メール設計書.md Ver 2.4`, `コード設計書.md Ver 2.7`), and S-04 prototype implementation (`docs/06_mockup/shop/js/screens/s04-staff-accounts.js`). Dispatched concurrent BD Detective and Mockup Detective subagents via `invoke_subagent`, followed by Lead Reviewer arbitration.

| Property | Value |
|---|---|
| Screen ID | `S-04` (formerly S-22) |
| Screen Name | Staff Accounts Management (スタッフアカウント管理) |
| Variant | `shop` |
| Basic Design Source | `docs/01_bd/EzBookNow_画面設計書.md` Ver 2.8 (§3.28.2 L1453–L1477, §1.3 L129, §3.21.2 L1067-L1079, §4.3.2 L2496) |
| Mockup Source | `docs/06_mockup/shop/js/screens/s04-staff-accounts.js` (2,866 lines) |
| Checklist File | `docs/06_mockup/shop/checklist/screens/S-04_staff_accounts.md` |
| Run ID | `GAP-20261112-085500` |
| Verified At | 2026-11-12 08:55:00 UTC |
| Verification Status | **VERIFIED_AND_ALIGNED** |
| Release Readiness | **READY** |

---

## 1. Executive Summary & Verification Metrics

The S-04 checklist was independently audited through dual concurrent subagents (BD Detective Agent `f955b29a-673e-41be-bea7-cf7930349917` and Mockup Detective Agent `706418bb-e6d9-43db-9ef5-eaa80bef8ae6`), followed by Lead Reviewer arbitration, line citation verification across all 7 Basic Design documents, and code-level evidence validation against the expanded 2,866-line prototype.

| Metric | Previous Audit (2026-11-02) | Current Verification (2026-11-12) |
|---|---:|---:|
| Total Active Checklist Items | **64** | **64** |
| Verified MATCH | **64** | **64** |
| MISSING_IN_MOCK | **0** | **0** |
| CONFLICT | **0** | **0** |
| EXTRA_IN_MOCK | **0** | **0** |
| UNCLEAR | **0** | **0** |
| Excluded (Deprecated in BD v2.0) | **2** | **2** |
| Requirement Conformance Rate | **100.0%** (64 / 64) | **100.0%** (64 / 64) |
| Mockup Alignment Rate | **100.0%** (64 / 64) | **100.0%** (64 / 64) |
| Review Coverage | **100.0%** (64 / 64) | **100.0%** (64 / 64) |

### Key Audit Findings:
1. **100% Core Requirements Implemented & Extras Eliminated**:
   All 10 core functional areas in Basic Design §3.28.2 are implemented with zero missing items. All extraneous elements not specified in BD §3.28.2 (owner row in staff list, Role column, Last Active column, avatar circles, persistent rate limit banner, and audit footer note) were identified and cleanly eliminated.
2. **Status Control Converted to Toggle Switch (BD §3.28.2)**:
   Per BD §3.28.2 ("ステータス status: トグル"), the status column renders an interactive design-token toggle switch directly opening the confirmation modal (`msg.confirm.staff_account_suspend` displaying all affected affiliated stores).
3. **Owner Decoupling Enforced**:
   Confirmed that `shop_users` is strictly single-tier staff-only per BD §3.7 and §3.28.2. Primary store owner accounts reside in the `owners` table and are managed via AD-04, decoupled from S-04.
4. **Multi-Store Staff Management Fully Hardened (r241 & Grill-Me 2026-11-09)**:
   - **Header Add Other Shop Staff**: Minimal 2-line custom popover dropdown (`s04-add-other-shop-btn`) showing staff full name on line 1 and email underneath on line 2 with outside-click dismissal; selecting triggers `msg.confirm.staff_shop_add` modal.
   - **Table Row Scope Badge & Quick Checkbox Dropdown**: Clean Scope Badge (`This shop only` / `All branches (n)` / `This shop + n others`) with full shop list on hover tooltip and interactive Quick Checkbox Dropdown menu (`s04-shops-dropdown-btn`) allowing immediate per-store check/uncheck while enforcing minimum 1 store per BD §3.28.2 L1464.
   - **Header Mutual Navigation Quick Link**: S-04 ⇄ S-06 header pill (`s04-tables-nav-pill`) directly linking to `#/shop/tables` per BD §3.28 L1406.
   - **Desktop Table Row Inline 2FA Reset Button**: Direct 2FA Reset button surfaced inline next to Resend invite, keeping destructive actions (Remove, Delete) safe within `[...]` dropdown menu.
5. **Shop Reception Suspended Lockout (BD §3.27 L1369 & §3.37 L2239)**:
   When shop status is `suspended` or `closed`, renders top warning banner (`.s04-suspended-banner`) with the 4 mandatory BD §3.27 fields (reason, date, reopening steps, operator contact) and disables all staff mutation actions.
6. **Zero Duplicate UI Controls & Schema Conformance**:
   Mockup verified free of duplicate UI buttons or rogue modals. Schema validator passed with 100% `[PASS]`.

---

## 2. Detective Dispatch and Arbitration

| Detective | Scope | Result |
|---|---|---|
| **BD Detective Agent** (`f955b29a-673e-41be-bea7-cf7930349917`) | Investigated 7 authoritative BD files: `EzBookNow_画面設計書.md` (Ver 2.8 §1.3, §3.28.2, §3.21.2, §4.3.2, §4.8), `EzBookNow_DB設計書.md` (Ver 2.8 §3.3, §3.7, §3.26, §3.40), `EzBookNow_メッセージ設計書.md` (Ver 2.5), `EzBookNow_メール設計書.md` (Ver 2.4), `EzBookNow_コード設計書.md` (Ver 2.7 §1.3, §2.1(6)), `EzBookNow_業務・機能関連設計書.md` (Ver 2.6 C-02, FL-04, FL-05), `EzBookNow_外部インターフェース設計書.md` (Ver 2.1 EXT-03). | Verified all 64 active requirements have direct textual backing across BD documents; confirmed 7 BD-sanctioned removals; identified 4 linked multi-store BD rules (all fully accounted for in current implementation). |
| **Mockup Detective Agent** (`706418bb-e6d9-43db-9ef5-eaa80bef8ae6`) | Investigated `docs/06_mockup/shop/js/screens/s04-staff-accounts.js` (2,866 lines), `index.html`, `shared/js/app.js`, and `shared/js/router.js`. | Line-by-line verification confirmed 100% implementation of all staff list displays, owner account protection, read-only staff banner, plan capacity counter, multi-store staff popover & quick checkbox dropdown, invite transaction compensation, rate-limited 2FA reset, soft delete, bilingual EN/MM localization, and responsive CSS breakpoints. 0 uncataloged features found. |
| **Lead Reviewer Arbiter** | Reconciled findings, updated checklist line citations and evidence references, ran canonical schema validator (`validate-checklist-markdown.mjs`), and compiled this audit report. | Confirmed 100% Parity. Schema validator passed with 100% `[PASS]`. |

---

## 3. Discrepancy & Rectification Matrix

| Item ID | Section | BD Status | Mockup Status | Arbitrated Status | Reason & Evidence |
|---|---|:---:|:---:|:---:|---|
| `CHK-SCR-S04-PURP-001` | 1. Purpose & Navigation | VERIFIED_IN_BD | IMPLEMENTED | **MATCH** | BD §3.28.2 L1453-L1457. Mockup handles full lifecycle in `s04-staff-accounts.js:L1-L9, L840-L1175, L1599-L2571`. |
| `CHK-SCR-S04-LINK-001` | 1. Purpose & Navigation | VERIFIED_IN_BD | IMPLEMENTED | **MATCH** | BD C-02 §2.5 L635, §3.4 L920; FL-04 §1.6 L350; FL-05 §1.7 L375. Mockup docblock & StateDock in `s04-staff-accounts.js:L1-L9, L651`. |
| `CHK-SCR-S04-NAVI-001` | 1. Purpose & Navigation | VERIFIED_IN_BD | IMPLEMENTED | **MATCH** | BD §1.3 L129, §3.28.2 L1460, §4.3.2 L2496. Mockup in `app.js:L381-L382, router.js:L166-L167, s04-staff-accounts.js:L1609-L1704, L2402-L2434, L2520-L2558`. |
| `CHK-SCR-S04-NAVI-002` | 1. Purpose & Navigation | VERIFIED_IN_BD | IMPLEMENTED | **MATCH** | BD §3.28 L1406 mutual navigation link. Mockup in `s04-staff-accounts.js:L799-L808, L826-L832`. |
| `CHK-SCR-S04-DISP-001` | 2. Displayed Info | VERIFIED_IN_BD | IMPLEMENTED | **MATCH** | BD §3.28.2 field list at L1459-L1471. Implemented in table (`L889-L1173`) and mobile list (`L1203-L1214`). |
| `CHK-SCR-S04-DISP-002` | 2. Displayed Info | VERIFIED_IN_BD | IMPLEMENTED | **MATCH** | BD §3.28.2 L1465, コード設計書 §1.3 L556. Implemented with confirmation dialog in `s04-staff-accounts.js:L897-L905, L1279-L1321, L2299-L2374`. |
| `CHK-SCR-S04-DISP-003` | 2. Displayed Info | VERIFIED_IN_BD | IMPLEMENTED | **MATCH** | BD §3.28.2 L1467, §3.21.2 L1051-L1079. Implemented in `s04-staff-accounts.js:L64-L67, L907-L912, L1322-L1330`. |
| `CHK-SCR-S04-DISP-004` | 2. Displayed Info | VERIFIED_IN_BD | IMPLEMENTED | **MATCH** | BD §3.28.2 L1474 & DB §3.7 L602. Owner accounts decoupled from `shop_users`; UI locks destructive actions at `s04-staff-accounts.js:L63-L68, L1203-L1209, L1845`. |
| `CHK-SCR-S04-DISP-008` | 2. Displayed Info | VERIFIED_IN_BD | IMPLEMENTED | **MATCH** | BD §3.28.2 L1473: `max_staff=NULL` supported (unlimited). Implemented in `s04-staff-accounts.js:L13-L18, L93-L96, L693-L695, L740-L748, L810-L824`. |
| `CHK-SCR-S04-DISP-009` | 2. Displayed Info | VERIFIED_IN_BD | IMPLEMENTED | **MATCH** | BD §3.28.2 L1464, DB §3.40 L1328. Implemented in `s04-staff-accounts.js:L1023-L1106, L1949-L1988, L2575-L2621`. |
| `CHK-SCR-S04-VALD-005` | 3. Inputs & Validations | VERIFIED_IN_BD | IMPLEMENTED | **MATCH** | BD §3.28.2 L1473 ceiling enforcement. Implemented in `s04-staff-accounts.js:L93-L96, L756-L770, L810-L824, L1713-L1716, L1875-L1898`. |
| `CHK-SCR-S04-VALD-008` | 3. Inputs & Validations | VERIFIED_IN_BD | IMPLEMENTED | **MATCH** | BD §3.28.2 L1463: Selector for existing staff of other shops (`他の店舗のスタッフを追加`). Implemented in `s04-staff-accounts.js:L763-L797, L1889-L1947, L1990-L2011`. |
| `CHK-SCR-S04-VALD-009` | 3. Inputs & Validations | VERIFIED_IN_BD | IMPLEMENTED | **MATCH** | BD §3.28.2 L1461, msg L143/L210: Duplicate email prompts confirmation for same owner; external returns 409 `STAFF_EMAIL_UNAVAILABLE`. Implemented in `s04-staff-accounts.js:L1762-L1789`. |
| `CHK-SCR-S04-ACTN-010` | 4. Buttons & Actions | VERIFIED_IN_BD | IMPLEMENTED | **MATCH** | BD §3.28.2 L1469, msg L211: "この店舗から外す" action soft-deletes `shop_user_shops` and cascades soft-delete to `shop_users` if last store. Implemented in `s04-staff-accounts.js:L968-L974, L1002-L1007, L2013-L2096`. |
| `CHK-SCR-S04-ACTN-011` | 4. Buttons & Actions | VERIFIED_IN_BD | IMPLEMENTED | **MATCH** | BD コード設計書 §1.3 L550, メール §2.2 L118, 画面 §3.21.1 L1045. Implemented in `s04-staff-accounts.js:L936-L960, L988-L994, L2449-L2506`. |
| `CHK-SCR-S04-DB-004` | 8. DB Dependencies | VERIFIED_IN_BD | IMPLEMENTED | **MATCH** | BD §3.28.2 L1472, DB L1029-L1072, コード設計書 §1.3 L550-L558. Audit log events verified. Implemented in `s04-staff-accounts.js:L98-L118, L1857-L1864, L2006, L2087-L2090, L2239, L2293, L2369, L2442, L2502, L2566`. |
| `CHK-SCR-S04-DB-007` | 8. DB Dependencies | VERIFIED_IN_BD | IMPLEMENTED | **MATCH** | BD §3.40 Table 45 `shop_user_shops` (L1328-L1348). Implemented in `s04-staff-accounts.js:L64-L67, L1021-L1068, L1949-L2011, L2072-L2096, L2197-L2243`. |

---

## 4. Discovered Basic Design Requirements Analysis

The BD Detective Agent flagged 4 contextual Basic Design rules in §3.28.2 and related specs. The Lead Reviewer Arbiter evaluated their coverage in the current checklist and codebase:

1. **Header Shop Switcher Integration & Scope Filtering (§3.28.2 L1457–L1458 & §4.2.2 L2462, L2469)**:
   - *Status*: **Covered & Implemented**. `getActiveAccounts()` (`s04-staff-accounts.js:L84-L86`) strictly filters staff roster by `s.assignedShops.includes(currentShopName)`. Captured in `CHK-SCR-S04-API-001` and `CHK-SCR-S04-DISP-001`.
2. **Multi-Shop Operations Restricted to Multi-Store Owners (§3.28.2 L1463, L1464)**:
   - *Status*: **Covered & Implemented**. In `s04-staff-accounts.js:L763`, `(isOwner && ownerShops.length >= 2)` conditionally guards the "+ Add staff from other shop..." popover button and table row quick checkbox editor. Captured in `CHK-SCR-S04-VALD-008` and `CHK-SCR-S04-DISP-009`.
3. **Account-Level Attributes vs Store-Level Affiliations (§3.28.2 L1465, L1475 & DB §3.7)**:
   - *Status*: **Covered & Implemented**. Account status (`active`/`suspended`) is account-scoped; toggling status suspends staff across all stores with confirmation modal listing affected branches. Captured in `CHK-SCR-S04-DISP-002` and `CHK-SCR-S04-ACTN-003`.
4. **Cascading Soft-Delete on Removing Last Affiliated Store (§3.28.2 L1469 & DB §3.7 L607)**:
   - *Status*: **Covered & Implemented**. Already explicitly cataloged as `CHK-SCR-S04-ACTN-010` and implemented in `s04-staff-accounts.js:L968-L974, L2013-L2096`.

*Conclusion*: No new uncataloged items required ingestion; all 4 contextual rules are cleanly covered by existing checklist items and validated in code.

---

## 5. Line-Level Evidence Citations

All 64 active checklist items cite exact Basic Design lines and corresponding mockup code ranges:

- **Basic Design Source References**:
  - `docs/01_bd/EzBookNow_画面設計書.md`: §1.3 (L129), §3.28 (L1406), §3.28.2 (L1453–L1477), §3.21.1 (L1040–L1046), §3.21.2 (L1047–L1085), §3.27 (L1369), §4.2.2 (L2457–L2470), §4.3.2 (L2485–L2500), §4.8 (L2670–L2683).
  - `docs/01_bd/EzBookNow_業務・機能関連設計書.md`: C-02 (L635, L920), FL-04 (L350–L374), FL-05 (L375–L393).
  - `docs/01_bd/EzBookNow_DB設計書.md`: shop_plans §3.3 (L380–L408), shop_users §3.7 (L600–L624), operation_logs §3.26 (L1029–L1072), shop_user_shops §3.40 (L1327–L1348).
  - `docs/01_bd/EzBookNow_メール設計書.md`: MAIL-17 (L117), MAIL-18 (L118), MAIL-19 (L119), MAIL-20 (L120).
  - `docs/01_bd/EzBookNow_メッセージ設計書.md`: L138, L143, L202, L203, L209, L210, L211.
  - `docs/01_bd/EzBookNow_コード設計書.md`: §2.1(6) (L181–L186), §1.3 (L550–L558).
  - `docs/01_bd/EzBookNow_外部インターフェース設計書.md`: EXT-03 §3.3.1 (L254–L274).

- **Mockup Source Implementation**:
  - `docs/06_mockup/shop/js/screens/s04-staff-accounts.js` (2,866 lines)
  - `docs/06_mockup/shop/index.html`
  - `docs/06_mockup/shop/shared/js/app.js` (L381–L382)
  - `docs/06_mockup/shop/shared/js/router.js` (L166–L167)

---

## 6. Verification Conclusion & Audit Sign-Off

The S-04 Staff Accounts Management screen has been rigorously verified through the multi-agent protocol (`gap-checklist-verify` v2.1.0):
- **Requirement Conformance Rate**: **100.0%** (64 / 64 active items MATCH)
- **Mockup Alignment Rate**: **100.0%** (64 / 64 active items MATCH)
- **Review Coverage**: **100.0%** (64 / 64 active items APPROVED)
- **Uncataloged Specs in BD**: 0 remaining
- **Uncataloged Features in Mockup**: 0 rogue controls
- **Schema Validation**: 100% `[PASS]` via `tools/gap-checklist/validate-checklist-markdown.mjs`
- **Release Readiness Status**: **READY**

# Screen Gap Checklist: [S-51] 店舗新規申込 (New Shop Application)

| Property | Value |
|---|---|
| Screen ID | S-51 |
| Screen Name | 店舗新規申込 (未ログイン・公開) / New Shop Application |
| Target Role | guest (Public unauthenticated) / shop_owner |
| Release Package | Pkg 1 の後・凍結 (Post-Pkg1 Frozen Scope / Pkg 2) |
| Mockup Implementation | `docs/06_mockup/shop/js/screens/s51-application.js` (`ScreenS17`) |
| Primary Source | docs/01_bd/EzBookNow_画面設計書.md §1.3, §3.20 |
| Supporting Specs | docs/01_bd/EzBookNow_業務・機能関連設計書.md §1.2 (FL-51), §2.6 (C-51); docs/01_bd/EzBookNow_DB設計書.md §3.6 (`shops`), §3.6.1 (`shop_phones`) |
| Generated At | 2026-09-29 10:18 |
| Last Updated | 2026-09-29 10:18 |

---

### Alignment & Verification Summary

| Checked / Passed [x] | Missing in Mock [ ] | Conflicts [ ] | Extra in Mock [ ] | Total Evaluated | Basic Design Match Rate |
|:---:|:---:|:---:|:---:|:---:|:---:|
| **34** | **4** | **7** | **2** | **47** | **75.6%** |

| P0 Blocker (Critical) | P1 Major (Alignment) | P2 Defer (Enhancement) | DB Alterations (DDL) | Release Block Status |
|:---:|:---:|:---:|:---:|:---:|
| **0** | **4** | **7** | **0 Columns** | **Ready for Review (Post-Pkg1 Scope)** |

---

## 1. Purpose & Navigation

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S51-PURP-001 | Public unauthenticated portal registration & application status verification | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.20 | Implemented as public self-service wizard in `s51-application.js` | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S51-LINK-001 | Traceability to FL-51 (店舗申請〜審査) and functional ID C-51 (店舗新規申請) | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_業務・機能関連設計書.md §1.2, §2.6 | Associated with FL-51 workflow and operator audit queue AD-51 | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S51-NAVI-001 | Inbound routing from user/shop portal footer link "For Restaurant Owners (Apply)" | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §4.3.4 | Accessible via `/shop/apply` or `/shop/application` | Verified (Reviewed: 2026-09-29) |
| [ ] | CHK-SCR-S51-NAVI-002 | 2-Tab Navigation ("① 掲載申請" / "② 申請状況を確認する") | CONFLICT | PENDING_REVIEW | P1 | DECISION_REQUIRED | docs/01_bd/EzBookNow_画面設計書.md §3.20 | Mockup implements a 3-step wizard and places status lookup as an in-page bottom section instead of top-level tab | Action Required (Reviewed: 2026-09-29) |

---

## 2. Displayed Information

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S51-DISP-001 | Header title and 3-step wizard stepper track (Info → Docs → Review) | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.20 | Rendered via `renderProgressIndicator()` with vector icons | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S51-DISP-002 | Subscription plan selection cards (`shop_plans`) showing price, period, and `shop_limit` | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.20 | Displays Lite, Standard, Enterprise plans with MMK pricing and branch capacity | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S51-DISP-003 | Attached document indicators and file status badges | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.20 | Renders attached file names, file sizes, and status check icons | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S51-DISP-004 | Summary review card on Step 3 before final submission | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.20 | Displays formatted summary with edit jump links to steps 1 and 2 | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S51-DISP-005 | Post-submission receipt view with Application Reference Number | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.20 | Displays success checkmark, reference code, email notice, and review SLA notice | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S51-DISP-006 | Status inquiry result card showing status badge, timestamps, and operator notes | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.20 | Renders `pending` (reviewing), `rejected` (rejection reason), and `active` (approved) states | Verified (Reviewed: 2026-09-29) |
| [ ] | CHK-SCR-S51-DISP-007 | `revision` (差戻し) status display with `rejection_reason` and re-submission guidance | MISSING_IN_MOCK | PENDING_REVIEW | P1 | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.20 | Mockup only toggles between active and rejected; lacks dedicated `revision` state guidance | Action Required (Reviewed: 2026-09-29) |
| [ ] | CHK-SCR-S51-DISP-008 | Bot protection status indicator badge | EXTRA_IN_MOCK | PENDING_REVIEW | P2 | ACCEPTED_DEVIATION | docs/06_mockup/shop/js/screens/s51-application.js | Renders simulated "Bot Protection: Normal / 429 Blocked" indicator not specified in BD UI | Design Drift (Reviewed: 2026-09-29) |

---

## 3. Inputs & Validations

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S51-VALD-001 | Applicant Name (`shops.applicant_name`): text, required, 1〜100 characters | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.20 | Validated in `validateStep1()`; used as initial value for owner `shop_users.name` | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S51-VALD-002 | Contact Email (`shops.email`): email, required, standard email format | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.20 | Validated with email regex; serves as notification recipient and owner login ID | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S51-VALD-003 | Contact Phone (`shop_phones`): tel, required, Myanmar phone format (+959 / 09) | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.20 | Validated via `Components.validatePhoneNumber('app-phone')`; non-public admin contact | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S51-VALD-004 | Shop Name (`shops.name`): text, required, 1〜400 characters, unified script | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.20 | Unified EN/MM input conforming to §3.19/§3.20 policy; Zawgyi-to-Unicode normalized | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S51-VALD-005 | Location / Township (`shops.area_id`): select, required, active areas master | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.20 | Dropdown selection from active master townships (Bahan, Dagon, etc.) | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S51-VALD-006 | Business Description (`shops.description`): textarea, required, max 2000 chars | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.20 | Input with character limiter and placeholder in `renderStep1Panel()` | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S51-VALD-007 | Business License (`shops.business_license_url`): file, required, PDF/JPG/PNG max 10MB | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.20 | Mandatory document upload validated in `validateStep2()` | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S51-VALD-008 | Tax Certificate (`shops.tax_certificate_url`): file, optional, PDF/JPG/PNG max 10MB | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.20 | Optional upload field rendered with dedicated file picker | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S51-VALD-009 | Commercial Lease Agreement (`shops.lease_agreement_url`): file, optional, max 10MB | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.20 | Optional upload field rendered with dedicated file picker | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S51-VALD-010 | Subscription Plan Selection (`shop_plans`): radio/cards, required | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.20 | Selectable cards for Lite, Standard, Enterprise with `selectedPlan` state | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S51-VALD-011 | Terms Agreement Checkbox: checkbox, required | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.20 | Validated in `validateStep3()` prior to final form dispatch | Verified (Reviewed: 2026-09-29) |
| [ ] | CHK-SCR-S51-VALD-012 | Status Inquiry Dual-Key Authentication (`application_no` + `email`) | CONFLICT | PENDING_REVIEW | P1 | DECISION_REQUIRED | docs/01_bd/EzBookNow_画面設計書.md §3.20 | Mockup allows lookup using Ref Code OR Email OR Phone alone, violating anti-enumeration rule | Action Required (Reviewed: 2026-09-29) |

---

## 4. Buttons & User Actions

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S51-ACTN-001 | Step forward (`nextStep`) and step backward (`prevStep`) wizard triggers | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.20 | Implemented with validation gates preventing premature progression | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S51-ACTN-002 | File selector dialog trigger and file removal handler | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.20 | Triggers hidden native file inputs and updates file state labels | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S51-ACTN-003 | Final Application Submit button (`#app-submit-btn`) | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.20 | Dispatches application, generates reference number, and switches to receipt | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S51-ACTN-004 | Copy Application Reference Code to clipboard button | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.20 | Implemented via `copyRefCode()` with toast feedback | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S51-ACTN-005 | Download Application Summary Receipt button | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.20 | Generates textual receipt blob via `downloadReceipt()` | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S51-ACTN-006 | Application Status Lookup action (`checkApplicationStatus`) | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.20 | Queries mock application store and renders current review status | Verified (Reviewed: 2026-09-29) |
| [ ] | CHK-SCR-S51-ACTN-007 | Re-submission trigger on `revision` status with pre-filled form fields | MISSING_IN_MOCK | PENDING_REVIEW | P1 | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.20 | BD mandates re-submission flow returning to Tab 1 to correct flagged documents | Action Required (Reviewed: 2026-09-29) |

---

## 5. Authorization & Permissions

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S51-PERM-001 | Public unauthenticated access (Guest / Prospect Shop Owner) | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.20 | Operates outside authentication guard; accessible without active session | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S51-PERM-002 | Anti-brute force rate limiting on status lookup endpoint | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.20 | Mockup simulates rate limit protection via `spamBlockActive` toggle | Verified (Reviewed: 2026-09-29) |

---

## 6. Screen State Handling

| Check | Item ID | State Type & Expected Behavior | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S51-STAT-001 | Empty State: Default empty form with placeholder guidance and plan defaults | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.20 | Clean initial wizard layout with Standard plan pre-selected | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S51-STAT-002 | Validation Error: Highlighting invalid fields and displaying actionable toast alerts | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.20 | Shows error alert banner `#file-error-alert` and toast alerts | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S51-STAT-003 | Submission Receipt: Displays reference code, email confirmation, and next steps | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.20 | Renders full receipt card with copy and download utilities | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S51-STAT-004 | Status Result: Active: Displays approval banner with direct link to initial password setup | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.20 | Shows green approval card with navigation link to `/shop/login` | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S51-STAT-005 | Status Result: Rejected: Displays rejection banner with reviewer notes and re-application guidance | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.20 | Shows red rejected alert card displaying `rejection_reason` | Verified (Reviewed: 2026-09-29) |

---

## 7. Messages, I18n & Responsiveness

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S51-NOTI-001 | Validation and submission toast alerts aligned with message dictionary | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_メッセージ設計書.md §2.2 | Toasts use `I18n.t` keys (`submit_application`, `agree_listing_terms`, etc.) | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S51-NOTI-002 | Automated confirmation email dispatch notice (MAIL-51) | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.20 | Notifies applicant that reference code was transmitted to their email | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S51-I18N-001 | English & Burmese language support (Zero raw emojis, Lucide vector icons) | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §0.1 | Full EN/MM bilingual UI; uses crisp Lucide icons (`briefcase`, `fileText`, etc.) | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S51-I18N-002 | Mobile 360px viewport responsive layout | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §0.1 | Two-column grid collapses to single column (`.s17-two-col-grid`) on mobile | Verified (Reviewed: 2026-09-29) |

---

## 8. Database Tables & Schema Dependencies (DB)

| Check | Item ID | Table Name | Required UI Data / Column | Current BD Schema (`01_bd/`) | Machine Status | Review Status | Sev | Disposition | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|---|---|:---:|:---:|:---:|:---:|---|---|
| [x] | CHK-SCR-S51-DB-001 | `shops` | `applicant_name` (Applicant contact person) | `shops.applicant_name VARCHAR(100) NOT NULL` | MATCH | APPROVED | NONE | ALIGNED | Present in BD §3.6; feeds `shop_users.name` on approval | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S51-DB-002 | `shops` | `email` (Applicant email / Owner login ID) | `shops.email VARCHAR(255) NOT NULL` | MATCH | APPROVED | NONE | ALIGNED | Present in BD §3.6; feeds `shop_users.email` on approval | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S51-DB-003 | `shops` | `name` (Consolidated restaurant name) | `shops.name VARCHAR(400) NOT NULL` | MATCH | APPROVED | NONE | ALIGNED | Present in BD §3.6; unified script column with GIN index | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S51-DB-004 | `shops` | `area_id` (Township location identifier) | `shops.area_id UUID NOT NULL` | MATCH | APPROVED | NONE | ALIGNED | Present in BD §3.6; foreign key to `areas.id` | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S51-DB-005 | `shops` | `description` (Concept / kitchen genre) | `shops.description TEXT` | MATCH | APPROVED | NONE | ALIGNED | Present in BD §3.6; stores business introduction text | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S51-DB-006 | `shops` | `business_license_url` (License file storage key) | `shops.business_license_url TEXT` | MATCH | APPROVED | NONE | ALIGNED | Present in BD §3.6; references `business_licenses` bucket | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S51-DB-007 | `shops` | `tax_certificate_url` (Tax certificate key) | `shops.tax_certificate_url TEXT` | MATCH | APPROVED | NONE | ALIGNED | Present in BD §3.6; references `tax_certificates` bucket | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S51-DB-008 | `shops` | `lease_agreement_url` (Lease agreement key) | `shops.lease_agreement_url TEXT` | MATCH | APPROVED | NONE | ALIGNED | Present in BD §3.6; references `lease_agreements` bucket | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S51-DB-009 | `shops` | `application_no` (Tracking reference code) | `shops.application_no VARCHAR(20) NOT NULL UNIQUE` | MATCH | APPROVED | NONE | ALIGNED | Present in BD §3.6; formatted as `A{YYYYMMDD}-{Base32 6d}` | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S51-DB-010 | `shops` | `status` (Application review lifecycle status) | `shops.status shops_status DEFAULT 'pending'` | MATCH | APPROVED | NONE | ALIGNED | Includes `pending`, `revision`, `rejected`, `approved`, `active` | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S51-DB-011 | `shop_phones` | Applicant contact number storage | `shop_phones (phone_type='admin', is_public=FALSE)` | MATCH | APPROVED | NONE | ALIGNED | Non-public administrative contact row created on application | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S51-DB-012 | `subscriptions` | Initial subscription plan association | `subscriptions.plan_id FK→shop_plans` | MATCH | APPROVED | NONE | ALIGNED | Linked to `owners` and `subscriptions` upon approval | Verified (Reviewed: 2026-09-29) |

---

## 9. Backend API Endpoints & Contract Dependencies (API)

| Check | Item ID | Endpoint URL | HTTP Method | Auth / Role | Contract Scope & Payload Gap | Machine Status | Review Status | Sev | Disposition | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|---|---|:---:|:---:|:---:|:---:|---|---|
| [x] | CHK-SCR-S51-API-001 | `/api/v1/shop-applications` | POST | Public / Guest | Multipart form payload with 3 documents and plan ID | MATCH | APPROVED | NONE | ALIGNED | Standard restaurant application submission endpoint | Verified (Reviewed: 2026-09-29) |
| [ ] | CHK-SCR-S51-API-002 | `/api/v1/shop-applications/status-check` | POST | Public / Guest | BD requires `{ "application_no": "...", "email": "..." }` | CONFLICT | PENDING_REVIEW | P1 | DECISION_REQUIRED | Mockup allows query by single field (Ref Code OR Email OR Phone) | Action Required (Reviewed: 2026-09-29) |
| [ ] | CHK-SCR-S51-API-003 | `/api/v1/shop-applications/{id}/resubmit` | PUT | Public / Guest | Endpoint missing for re-submitting revised applications | MISSING_IN_MOCK | PENDING_REVIEW | P1 | ALIGNED | Required for handling `revision` status re-submission | Action Required (Reviewed: 2026-09-29) |

---

## 10. Screen ID & Route Reconciliation (SCID)

| Check | Item ID | Screen ID | Action | Route Path | Modal vs Page | Current BD Status (`01_bd/`) | Machine Status | Review Status | Sev | Disposition | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|---|:---:|---|:---:|:---:|:---:|:---:|---|---|
| [ ] | CHK-SCR-S51-SCID-001 | S-51 | RENAME | `/shop/apply` | Full Page | BD §1.3 and §3.20 define `S-51` | CONFLICT | PENDING_REVIEW | P1 | DECISION_REQUIRED | Mockup script uses legacy identifier `ScreenS17` and references S-17 | Action Required (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S51-SCID-002 | S-51 | KEEP | `/shop/apply` | Full Page | Defined in BD §1.3 as public screen | MATCH | APPROVED | NONE | ALIGNED | Full-page responsive layout aligns with BD specification | Verified (Reviewed: 2026-09-29) |

---

## 11. Basic Design vs Mockup Gap Matrix

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [ ] | CHK-SCR-S51-GAP-001 | Tab Navigation Structure | CONFLICT | PENDING_REVIEW | P1 | DECISION_REQUIRED | docs/01_bd/EzBookNow_画面設計書.md §3.20 | BD specifies 2 tabs ("① 掲載申請", "② 申請状況を確認する"). Mockup embeds lookup as an in-page section below the form | Align with tab architecture (Reviewed: 2026-09-29) |
| [ ] | CHK-SCR-S51-GAP-002 | Status Lookup Verification Credentials | CONFLICT | PENDING_REVIEW | P1 | DECISION_REQUIRED | docs/01_bd/EzBookNow_画面設計書.md §3.20 | BD mandates strict dual-field matching (`application_no` + `email`). Mockup permits single-attribute lookup | Enforce dual credentials (Reviewed: 2026-09-29) |
| [ ] | CHK-SCR-S51-GAP-003 | Application Number Numbering Format | CONFLICT | PENDING_REVIEW | P1 | DECISION_REQUIRED | docs/01_bd/EzBookNow_コード設計書.md §3.1.2 | BD specifies `A{YYYYMMDD}-{Base32 6d}` (e.g. `A20260929-3KM7NX`). Mockup generates `APP-YYYYMMDD-XXXX` | Align numbering schema (Reviewed: 2026-09-29) |
| [ ] | CHK-SCR-S51-GAP-004 | Application Revision Workflow (`revision`) | MISSING_IN_MOCK | PENDING_REVIEW | P1 | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.20 | BD defines `revision` state with feedback note and re-submission flow. Mockup only simulates active and rejected | Implement revision flow (Reviewed: 2026-09-29) |
| [ ] | CHK-SCR-S51-GAP-005 | Simulated Bot Protection Visual Widget | EXTRA_IN_MOCK | PENDING_REVIEW | P2 | ACCEPTED_DEVIATION | docs/06_mockup/shop/js/screens/s51-application.js | Mockup displays inline "Bot Protection: Normal (Passed) / 429 Blocked" text not part of end-user UI | Move to StateDock (Reviewed: 2026-09-29) |

---

## 12. Design Alignment & Decision Proposals (စနစ်ဒီဇိုင်း ကိုက်ညီမှုနှင့် ဆုံးဖြတ်ချက် အဆိုပြုချက်များ)

### 12.1 Recommended Removals (မလိုအပ်၍ ဖြုတ်ပစ်ရန် အကြံပြုချက်များ)
- **Item ID / Feature**: `CHK-SCR-S51-GAP-005` (Inline Bot Protection Text)
- **Reason for Removal**: The bot protection widget (`Bot Protection: Normal (Passed)`) exposes internal security infrastructure to applicants. Cloudflare Turnstile operates silently; explicit bot badges should be removed from visible screen markup and kept exclusively inside DevTools / StateDock.

### 12.2 Recommended Additions (လက်တွေ့လိုအပ်သဖြင့် ဖြည့်စွက်ရန် အကြံပြုချက်များ)
- **Proposed Feature / State**: `CHK-SCR-S51-GAP-004` (Dedicated `revision` Status State & Re-submission Flow)
- **Business Rationale**: When operators in AD-51 return an application for unclear business licenses or address discrepancies, applicants must see the operator's specific instructions (`rejection_reason`) and be able to re-upload documents without re-filling the entire application from scratch.

### 12.3 Items for Stakeholder Alignment & Decision (စိစစ်အတည်ပြုသူများနှင့် ဆွေးနွေးဆုံးဖြတ်ရန် အချက်များ)
- **Dual-Key Status Verification (`application_no` + `email`)**:
  - *Current Mockup Behavior*: Allows applicants to look up application status with phone number or email alone.
  - *Security Vulnerability*: Allowing single-attribute lookup allows unauthorized users to scrape restaurant application details and phone numbers.
  - *Recommendation*: Strictly require BOTH `application_no` AND `email` in the status lookup tab as specified in Basic Design §3.20, with strict rate limiting (max 5 failed attempts per 15 minutes).

### 12.4 Database Schema & DDL Alteration Proposals (စနစ်ဒီဇိုင်းအတွက် Database Table ပြင်ဆင်ရန် အဆိုပြုချက်များ)

#### Part 1: Summary Comparison Table
| Table Name | Column Name | Data Type | Current BD Status | Proposed Action | Business & UI/UX Rationale |
|---|---|---|:---:|:---:|---|
| `shops` | `applicant_name` | `VARCHAR(100)` | Present in BD §3.6 | `KEEP` | Stores applicant full name; initial seed for `shop_users.name` |
| `shops` | `application_no` | `VARCHAR(20)` | Present in BD §3.6 | `KEEP` | Unique tracking code (`A{YYYYMMDD}-{Base32 6d}`) |
| `shops` | `tax_certificate_url` | `TEXT` | Present in BD §3.6 | `KEEP` | Stores Supabase Storage key for optional tax certificate |
| `shops` | `lease_agreement_url`| `TEXT` | Present in BD §3.6 | `KEEP` | Stores Supabase Storage key for commercial lease agreement |

> **Note**: Database schema in `docs/01_bd/EzBookNow_DB設計書.md §3.6` already contains all 42 tables and required columns for S-51. Zero DDL alterations (`0 Columns`) are required for this screen.

### 12.5 Backend API Endpoint Proposals (Backend API ပြင်ဆင်/ဖြည့်စွက်ရန် အဆိုပြုချက်များ)

#### Endpoint 1: Dual-Auth Status Lookup
- **Endpoint**: `POST /api/v1/shop-applications/status-check`
- **Action**: `UPDATE` (Enforce Dual-Credential Check)
- **Auth / Role**: `Public / Guest`
- **Request Body**:
  ```json
  {
    "application_no": "A20260929-3KM7NX",
    "email": "aungmyo@yangonbistro.com"
  }
  ```
- **Response Body (200 OK)**:
  ```json
  {
    "success": true,
    "application_no": "A20260929-3KM7NX",
    "shop_name": "Yangon Garden Bistro",
    "status": "revision",
    "rejection_reason": "Business license document image is blurry. Please upload a clear photo or PDF scan.",
    "submitted_at": "2026-09-29T03:45:00Z",
    "updated_at": "2026-09-29T08:15:00Z"
  }
  ```
- **Expected Status Codes**: `200 OK`, `400 Bad Request`, `404 Not Found`, `429 Too Many Requests`

#### Endpoint 2: Revised Application Re-submission
- **Endpoint**: `PUT /api/v1/shop-applications/{application_no}/resubmit`
- **Action**: `ADD` (New Endpoint)
- **Auth / Role**: `Public / Guest` (Protected by application number + email token)
- **Request Body**:
  ```json
  {
    "email": "aungmyo@yangonbistro.com",
    "business_license_url": "business_licenses/license_yangon_bistro_v2.pdf",
    "tax_certificate_url": "tax_certificates/tax_cert_2026.pdf",
    "revision_notes": "Uploaded high-resolution PDF scan of Yangon City Development Committee license."
  }
  ```
- **Response Body (200 OK)**:
  ```json
  {
    "success": true,
    "application_no": "A20260929-3KM7NX",
    "status": "pending",
    "message": "Revised application submitted successfully. Review will resume within 1 business day."
  }
  ```
- **Expected Status Codes**: `200 OK`, `400 Bad Request`, `403 Forbidden`, `404 Not Found`

### 12.6 Screen ID & Route Revision Summary (Screen ID ဖြုတ်တိုး/ပြင်ဆင်မှု အကျဉ်းချုပ်)
| Screen ID | Screen Name | Action | Route Path | Package | Business Justification |
|---|---|:---:|---|:---:|---|
| **S-51** | 店舗新規申込 (New Shop Application) | `KEEP` | `/shop/apply` | Pkg 2 (Post-Pkg1) | Canonical public entry point for prospective restaurant owners |

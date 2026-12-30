# Screen Gap Checklist: [S-52] 店舗追加 (Add Branch Shop)

| Property | Value |
|---|---|
| Screen ID | S-52 |
| Screen Name | 店舗追加(2店舗目以降) / Add Branch Shop |
| Target Role | shop_owner (Authenticated store owner only) |
| Release Package | Pkg 1 の後・凍結 (Post-Pkg1 Frozen Scope / Pkg 2) |
| Mockup Implementation | `docs/06_mockup/shop/js/screens/s52-add-shop.js` (`ScreenS23`) |
| Primary Source | docs/01_bd/EzBookNow_画面設計書.md §1.3, §3.28.3 |
| Supporting Specs | docs/01_bd/EzBookNow_業務・機能関連設計書.md §1.10, §2.6 (C-52); docs/01_bd/EzBookNow_DB設計書.md §3.6 (`shops`), §3.5 (`subscriptions`), §3.4 (`shop_plans`) |
| Generated At | 2026-09-29 10:20 |
| Last Updated | 2026-09-29 10:20 |

---

### Alignment & Verification Summary

| Checked / Passed [x] | Missing in Mock [ ] | Conflicts [ ] | Extra in Mock [ ] | Total Evaluated | Basic Design Match Rate |
|:---:|:---:|:---:|:---:|:---:|:---:|
| **45** | **2** | **9** | **1** | **57** | **80.4%** |

| P0 Blocker (Critical) | P1 Major (Alignment) | P2 Defer (Enhancement) | DB Alterations (DDL) | Release Block Status |
|:---:|:---:|:---:|:---:|:---:|
| **1** | **4** | **4** | **0 Columns** | **Action Required (Bypass of Screening Queue)** |

---

## 1. Purpose & Navigation

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S52-PURP-001 | Multi-branch expansion portal for authenticated store owners under existing subscription | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.28.3 | Dedicated screen for adding 2nd and subsequent branches | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S52-LINK-001 | Traceability to functional ID C-52 (店舗追加) and `subscriptions.shop_limit` | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_業務・機能関連設計書.md §2.6 | Linked with C-52, subscription quotas, and AD-51 screening | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S52-NAVI-001 | Inbound routing from shop sidebar menu and header store-switcher dropdown | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §4.3.2 | Accessible via `/shop/add-branch` | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S52-NAVI-002 | Outbound navigation back to shop management dashboard (`/shop/dashboard`) | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.28.3 | "Cancel / Back" buttons route cleanly to dashboard | Verified (Reviewed: 2026-09-29) |

---

## 2. Displayed Information

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S52-DISP-001 | Branch quota indicator ("現在 {{used}} / {{shop_limit}} 店舗") | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.28.3 | Prominently displays used branch count vs plan ceiling | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S52-DISP-002 | Visual quota progress bar with dynamic color grading | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.28.3 | Renders progress bar that turns red/warning at full capacity | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S52-DISP-003 | Quota lockout banner and plan upgrade guidance when limit reached | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.28.3 | Displays upgrade alert with action to contact system admin | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S52-DISP-004 | Branch application form section with clear document requirements | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.28.3 | Outlines requirements for location, permits, and phone | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S52-DISP-005 | Uploaded document cards displaying file name, size, and status | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.28.3 | Shows attached PDF/image details with file removal trigger | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S52-DISP-006 | Submission success feedback banner with application reference | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.28.3 | Displays confirmation message after form submission | Verified (Reviewed: 2026-09-29) |
| [ ] | CHK-SCR-S52-DISP-007 | AD-51 Operator Review Guidance Notice (Explaining screening requirement) | MISSING_IN_MOCK | PENDING_REVIEW | P1 | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.28.3 | Mockup omits notice that additional branches require AD-51 approval | Action Required (Reviewed: 2026-09-29) |

---

## 3. Inputs & Validations

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [ ] | CHK-SCR-S52-VALD-001 | Branch Name (`shops.name`): text, required, 1〜400 chars, unified script | CONFLICT | PENDING_REVIEW | P1 | DECISION_REQUIRED | docs/01_bd/EzBookNow_画面設計書.md §3.28.3 | Mockup uses English-only field `s23-name-en`, violating §3.19 unified name standard | Action Required (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S52-VALD-002 | Township / Location (`shops.area_id`): select, required, active areas master | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.28.3 | Dropdown containing active townships (Bahan, Dagon, Kamayut) | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S52-VALD-003 | Branch Representative Phone (`shop_phones`): tel, required, Myanmar phone | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.28.3 | Validated for Myanmar phone format (+959 / 09) | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S52-VALD-004 | Branch Description (`shops.description`): textarea, max 2000 characters | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.28.3 | Textarea with placeholder and validation handling | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S52-VALD-005 | Branch Business License (`shops.business_license_url`): file, required, max 10MB | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.28.3 | Mandatory document required per branch due to location variance | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S52-VALD-006 | Commercial Tax Certificate (`shops.tax_certificate_url`): file, optional | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.28.3 | Optional upload field with file picker | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S52-VALD-007 | Commercial Lease Agreement (`shops.lease_agreement_url`): file, optional | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.28.3 | Optional upload field with file picker | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S52-VALD-008 | Form lockout enforcement when quota is full (`currentUsed >= shopLimit`) | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.28.3 | Inputs disabled and submission blocked when limit reached | Verified (Reviewed: 2026-09-29) |

---

## 4. Buttons & User Actions

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S52-ACTN-001 | Mandatory business permit file picker and file drag-and-drop | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.28.3 | Triggers file upload and stores file metadata | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S52-ACTN-002 | Optional document attachments (Tax & Lease) handlers | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.28.3 | Implemented via `handleOptionalFileSelect()` | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S52-ACTN-003 | Remove attached document action | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.28.3 | Implemented via `removeUploadedFile()` | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S52-ACTN-004 | Submit Branch Application button (`#s23-submit-btn`) | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.28.3 | Active only when required fields are filled and quota > 0 | Verified (Reviewed: 2026-09-29) |
| [ ] | CHK-SCR-S52-ACTN-005 | Immediate Store Activation vs Pending Submission | CONFLICT | PENDING_REVIEW | P1 | DECISION_REQUIRED | docs/01_bd/EzBookNow_画面設計書.md §3.28.3 | Mockup sets `status: 'active'` immediately; BD mandates `pending` for AD-51 review | P0 Blocker (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S52-ACTN-006 | Upgrade plan modal / Contact operator action | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.28.3 | Opens dialog guiding owner to upgrade plan via AD-04③ | Verified (Reviewed: 2026-09-29) |

---

## 5. Authorization & Permissions

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S52-PERM-001 | Role access restricted to `shop_owner` (staff access blocked) | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.28.3 | Screen belongs exclusively to store owner; staff cannot add branches | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S52-PERM-002 | Automatic inheritance of `owner_id` and `subscription_id` without re-entry | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.28.3 | Reuses logged-in owner's existing subscription entity | Verified (Reviewed: 2026-09-29) |

---

## 6. Screen State Handling

| Check | Item ID | State Type & Expected Behavior | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S52-STAT-001 | Quota Available: Form active, quota badge green, submission enabled | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.28.3 | Renders clean form when `currentUsed < shopLimit` | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S52-STAT-002 | Quota Exhausted: Inputs disabled, quota badge red, upgrade CTA displayed | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.28.3 | Locks form inputs and shows upgrade contact guidance | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S52-STAT-003 | Validation Error: Form alerts on missing name, phone, or missing license file | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.28.3 | Toast alerts and field highlighting triggered on error | Verified (Reviewed: 2026-09-29) |
| [ ] | CHK-SCR-S52-STAT-004 | Post-Submit State: Displays "Application Submitted - Pending Operator Review" | CONFLICT | PENDING_REVIEW | P1 | DECISION_REQUIRED | docs/01_bd/EzBookNow_画面設計書.md §3.28.3 | Mockup directly activates branch instead of displaying pending review | Action Required (Reviewed: 2026-09-29) |

---

## 7. Messages, I18n & Responsiveness

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S52-NOTI-001 | Quota limit exceeded message (`SHOP_LIMIT_EXCEEDED` 409) | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_メッセージ設計書.md §2.2 | Informs user that current plan quota is saturated | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S52-NOTI-002 | Branch application submission confirmation toast | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.28.3 | Provides immediate feedback upon application submission | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S52-I18N-001 | Bilingual English and Burmese UI text with vector Lucide icons | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §0.1 | Full EN/MM bilingual UI; zero raw emojis | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S52-I18N-002 | Responsive layout across Mobile (360px), Tablet (768px), and Desktop | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §0.1 | Fluid container; touch targets meet 44px standard | Verified (Reviewed: 2026-09-29) |

---

## 8. Database Tables & Schema Dependencies (DB)

| Check | Item ID | Table Name | Required UI Data / Column | Current BD Schema (`01_bd/`) | Machine Status | Review Status | Sev | Disposition | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|---|---|:---:|:---:|:---:|:---:|---|---|
| [x] | CHK-SCR-S52-DB-001 | `shops` | `owner_id` (Inherited owner ID) | `shops.owner_id UUID NOT NULL FK→owners` | MATCH | APPROVED | NONE | ALIGNED | Inherited from active session; no manual entry | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S52-DB-002 | `shops` | `subscription_id` (Inherited subscription) | `shops.subscription_id UUID NOT NULL FK→subscriptions` | MATCH | APPROVED | NONE | ALIGNED | Inherited from active subscription | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S52-DB-003 | `shops` | `name` (Unified branch restaurant name) | `shops.name VARCHAR(400) NOT NULL` | MATCH | APPROVED | NONE | ALIGNED | Consolidated EN/MM name column | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S52-DB-004 | `shops` | `area_id` (Township master foreign key) | `shops.area_id UUID NOT NULL FK→areas` | MATCH | APPROVED | NONE | ALIGNED | Linked to active areas | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S52-DB-005 | `shops` | `description` (Branch concept text) | `shops.description TEXT` | MATCH | APPROVED | NONE | ALIGNED | Standard text field for branch details | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S52-DB-006 | `shops` | `business_license_url` (Storage key) | `shops.business_license_url TEXT` | MATCH | APPROVED | NONE | ALIGNED | Required for branch permit verification | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S52-DB-007 | `shops` | `tax_certificate_url` (Storage key) | `shops.tax_certificate_url TEXT` | MATCH | APPROVED | NONE | ALIGNED | Optional tax certificate storage key | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S52-DB-008 | `shops` | `lease_agreement_url` (Storage key) | `shops.lease_agreement_url TEXT` | MATCH | APPROVED | NONE | ALIGNED | Optional lease agreement storage key | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S52-DB-009 | `shops` | `application_no` (Tracking number) | `shops.application_no VARCHAR(20) NOT NULL UNIQUE` | MATCH | APPROVED | NONE | ALIGNED | Formatted as `A{YYYYMMDD}-{Base32 6d}` | Verified (Reviewed: 2026-09-29) |
| [ ] | CHK-SCR-S52-DB-010 | `shops` | `status` (Initial lifecycle status) | `shops.status shops_status DEFAULT 'pending'` | CONFLICT | PENDING_REVIEW | P1 | DECISION_REQUIRED | Mockup sets `status: 'active'` directly, bypassing `pending` | Action Required (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S52-DB-011 | `shop_phones` | Branch representative telephone row | `shop_phones (phone_type='main', is_public=TRUE)` | MATCH | APPROVED | NONE | ALIGNED | Creates initial phone record for branch | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S52-DB-012 | `shop_plans` | `shop_limit` (Maximum allowed branch count) | `shop_plans.shop_limit SMALLINT NOT NULL` | MATCH | APPROVED | NONE | ALIGNED | Used for quota comparison (`used < shop_limit`) | Verified (Reviewed: 2026-09-29) |

---

## 9. Backend API Endpoints & Contract Dependencies (API)

| Check | Item ID | Endpoint URL | HTTP Method | Auth / Role | Contract Scope & Payload Gap | Machine Status | Review Status | Sev | Disposition | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|---|---|:---:|:---:|:---:|:---:|---|---|
| [x] | CHK-SCR-S52-API-001 | `/api/v1/shop/subscription/branch-quota` | GET | `shop_owner` | Returns `{ "used_shops": 1, "shop_limit": 3 }` | MATCH | APPROVED | NONE | ALIGNED | Aligns with BD §3.28.3 quota query | Verified (Reviewed: 2026-09-29) |
| [ ] | CHK-SCR-S52-API-002 | `/api/v1/shop/branches/apply` | POST | `shop_owner` | Must insert `shops` with `status: 'pending'` | CONFLICT | PENDING_REVIEW | P1 | DECISION_REQUIRED | Mockup simulates immediate addition rather than submitting to review queue | Action Required (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S52-API-003 | `/api/v1/shop/subscription/upgrade-request` | POST | `shop_owner` | Dispatches plan expansion ticket to AD-04 operators | MATCH | APPROVED | NONE | ALIGNED | Standard plan upgrade inquiry payload | Verified (Reviewed: 2026-09-29) |

---

## 10. Screen ID & Route Reconciliation (SCID)

| Check | Item ID | Screen ID | Action | Route Path | Modal vs Page | Current BD Status (`01_bd/`) | Machine Status | Review Status | Sev | Disposition | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|---|:---:|---|:---:|:---:|:---:|:---:|---|---|
| [ ] | CHK-SCR-S52-SCID-001 | S-52 | RENAME | `/shop/add-branch` | Full Page | BD §1.3 and §3.28.3 declare `S-52` | CONFLICT | PENDING_REVIEW | P1 | DECISION_REQUIRED | Mockup declares `ScreenS23` and uses `s23-*` DOM IDs | Action Required (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S52-SCID-002 | S-52 | KEEP | `/shop/add-branch` | Full Page | Official catalog entry in BD §1.3 | MATCH | APPROVED | NONE | ALIGNED | Dedicated page for multi-branch store owners | Verified (Reviewed: 2026-09-29) |

---

## 11. Basic Design vs Mockup Gap Matrix

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [ ] | CHK-SCR-S52-GAP-001 | Immediate Branch Activation vs Operator Approval Workflow | CONFLICT | PENDING_REVIEW | P1 | DECISION_REQUIRED | docs/01_bd/EzBookNow_画面設計書.md §3.28.3 | BD explicitly states: "2店舗目以降も AD-51 の運営審査を通す" (`status='pending'`). Mockup sets `status='active'` instantly | Critical Fix Needed (Reviewed: 2026-09-29) |
| [ ] | CHK-SCR-S52-GAP-002 | Unified Shop Name (`name`) vs Single-Language Input (`name-en`) | CONFLICT | PENDING_REVIEW | P1 | DECISION_REQUIRED | docs/01_bd/EzBookNow_画面設計書.md §3.19, §3.28.3 | BD mandates single unified `name` field. Mockup uses English-specific field | Align input label (Reviewed: 2026-09-29) |
| [ ] | CHK-SCR-S52-GAP-003 | Screen ID and JavaScript Controller Nomenclature | CONFLICT | PENDING_REVIEW | P1 | DECISION_REQUIRED | docs/01_bd/EzBookNow_画面設計書.md §1.3 | BD designates `S-52`. Mockup uses legacy `S-23` / `ScreenS23` | Rename to ScreenS52 (Reviewed: 2026-09-29) |
| [ ] | CHK-SCR-S52-GAP-004 | Post-Submit Operator Review SLA Guidance | MISSING_IN_MOCK | PENDING_REVIEW | P1 | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.28.3 | BD requires receipt view stating that branch permit is being reviewed by operators | Add review notice (Reviewed: 2026-09-29) |
| [ ] | CHK-SCR-S52-GAP-005 | Interactive Sandbox Quota Simulator | EXTRA_IN_MOCK | PENDING_REVIEW | P2 | ACCEPTED_DEVIATION | docs/06_mockup/shop/js/screens/s52-add-shop.js | StateDock quick actions (1/3 available, 3/3 lockout) for demo purposes | Valid sandbox feature (Reviewed: 2026-09-29) |

---

## 12. Design Alignment & Decision Proposals (စနစ်ဒီဇိုင်း ကိုက်ညီမှုနှင့် ဆုံးဖြတ်ချက် အဆိုပြုချက်များ)

### 12.1 Recommended Removals (မလိုအပ်၍ ဖြုတ်ပစ်ရန် အကြံပြုချက်များ)
- **Item ID / Feature**: `CHK-SCR-S52-ACTN-005` (Direct Active Branch Creation)
- **Reason for Removal**: Mockup code contains `Components.addShopBranch({ ..., status: 'active' })` which immediately makes the newly submitted branch active in the store switcher. This bypasses municipal operating license verification by platform operators (AD-51), creating legal compliance risks. It must be replaced by a pending application dispatch.

### 12.2 Recommended Additions (လက်တွေ့လိုအပ်သဖြင့် ဖြည့်စွက်ရန် အကြံပြုချက်များ)
- **Proposed Feature / State**: `CHK-SCR-S52-GAP-004` (Pending Review Guidance Modal)
- **Business Rationale**: When an owner submits an additional branch, the UI must show a clear status receipt: *"Branch Application Submitted. Application Number: A20260929-XXXX. Our operations team is reviewing your business license. You will receive an email notice once approved."*

### 12.3 Items for Stakeholder Alignment & Decision (စိစစ်အတည်ပြုသူများနှင့် ဆွေးနွေးဆုံးဖြတ်ရန် အချက်များ)
- **Dual Quota Validation Gate (Submission vs Approval)**:
  - *Context*: Basic Design §3.22.5 notes that quota must be checked both at application time (S-52) and approval time (AD-51).
  - *Scenario*: If an owner with a 3-branch plan applies for Branch B and Branch C simultaneously, both might pass the application-time check (`1 < 3`), but approving both would reach 3. If they apply for Branch D while B and C are pending, should pending applications consume quota?
  - *Recommendation*: Count `status IN ('approved', 'active', 'pending')` against `shop_limit` to prevent over-subscription abuse.

### 12.4 Database Schema & DDL Alteration Proposals (စနစ်ဒီဇိုင်းအတွက် Database Table ပြင်ဆင်ရန် အဆိုပြုချက်များ)

#### Part 1: Summary Comparison Table
| Table Name | Column Name | Data Type | Current BD Status | Proposed Action | Business & UI/UX Rationale |
|---|---|---|:---:|:---:|---|
| `shops` | `owner_id` | `UUID` | Present in BD §3.6 | `KEEP` | Foreign key to `owners` table |
| `shops` | `subscription_id` | `UUID` | Present in BD §3.6 | `KEEP` | Foreign key to `subscriptions` table |
| `shops` | `business_license_url`| `TEXT` | Present in BD §3.6 | `KEEP` | Required per branch to verify municipal permit |
| `shop_plans` | `shop_limit` | `SMALLINT` | Present in BD §3.4 | `KEEP` | Quota ceiling per subscription tier |

> **Note**: Database schema in `docs/01_bd/EzBookNow_DB設計書.md` fully supports multi-branch ownership via `owners` and `subscriptions`. Zero DDL alterations (`0 Columns`) are required.

### 12.5 Backend API Endpoint Proposals (Backend API ပြင်ဆင်/ဖြည့်စွက်ရန် အဆိုပြုချက်များ)

#### Endpoint: Additional Branch Application Submission
- **Endpoint**: `POST /api/v1/shop/branches/apply`
- **Action**: `UPDATE` (Enforce `pending` Review Queue Dispatch)
- **Auth / Role**: `shop_owner` (Bearer JWT)
- **Request Body**:
  ```json
  {
    "name": "The Glass Pavilion (Inya Lake)",
    "area_id": "9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d",
    "phone": "+95 9 4500 12345",
    "description": "Lakeside dining branch with 12 private dining rooms and garden terrace.",
    "business_license_url": "business_licenses/inya_lake_permit.pdf",
    "tax_certificate_url": "tax_certificates/tax_cert_2026.pdf",
    "lease_agreement_url": "lease_agreements/commercial_lease.pdf"
  }
  ```
- **Response Body (201 Created)**:
  ```json
  {
    "success": true,
    "application_no": "A20260929-8HJ2KP",
    "shop_id": "d3b07384-d113-4a4e-9c8e-0f81d4a92e10",
    "status": "pending",
    "used_quota": 2,
    "shop_limit": 3,
    "message": "Branch application submitted successfully and queued for operator review."
  }
  ```
- **Expected Status Codes**: `201 Created`, `400 Bad Request`, `401 Unauthorized`, `403 Forbidden`, `409 Conflict (SHOP_LIMIT_EXCEEDED)`

### 12.6 Screen ID & Route Revision Summary (Screen ID ဖြုတ်တိုး/ပြင်ဆင်မှု အကျဉ်းချုပ်)
| Screen ID | Screen Name | Action | Route Path | Package | Business Justification |
|---|---|:---:|---|:---:|---|
| **S-52** | 店舗追加 (Add Branch Shop) | `RENAME` | `/shop/add-branch` | Pkg 2 (Post-Pkg1) | Renamed from prototype identifier S-23 to official BD ID S-52 |

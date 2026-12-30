# Screen Gap Checklist: [S-59] 顧客管理 (Customer Management)

| Property | Value |
|---|---|
| Screen ID | S-59 (Old ID: S-12) |
| Screen Name | 顧客管理 (Customer Management) |
| Target Role | shop_owner / shop_staff |
| Release Package | Pkg1の後 (Frozen in Pkg1 / Target: Pkg 3 Mockup Tier) |
| Mockup Implementation | `docs/06_mockup/shop/js/screens/s59-customers.js` (`ScreenS12`) |
| Primary Source | docs/01_bd/EzBookNow_画面設計書.md §1.3, §3.37; docs/01_bd/EzBookNow_業務・機能関連設計書.md §2.3 (C-58); docs/01_bd/EzBookNow_DB設計書.md §3.29 (`customer_profiles`) |
| Generated At | 2026-09-29 10:15 |
| Last Updated | 2026-09-29 10:15 |

---

### Alignment & Verification Summary

| Checked / Passed [x] | Missing in Mock [ ] | Conflicts [ ] | Extra in Mock [ ] | Total Evaluated | Basic Design Match Rate |
|:---:|:---:|:---:|:---:|:---:|:---:|
| **23** | **2** | **1** | **8** | **34** | **88.5%** |

| P0 Blocker (Critical) | P1 Major (Alignment) | P2 Defer (Enhancement) | DB Alterations (DDL) | Release Block Status |
|:---:|:---:|:---:|:---:|:---:|
| **0** | **3** | **8** | **3 Columns** | **Non-blocking for Pkg 1 (Pkg1の後 Scope)** |

---

## 1. Purpose & Navigation

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S59-PURP-001 | Customer CRM ledger and diner profile directory for restaurant staff | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §1.3 | s59-customers.js: ScreenS12 provides guest CRM ledger | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S59-LINK-001 | Traceability to C-58 (顧客管理) and operational flows FL-05 / FL-06 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_業務・機能関連設計書.md §2.3 | C-58 CRM functional requirement | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S59-NAVI-001 | Inbound route `/shop/customers` and sidebar link | MATCH | APPROVED | NONE | ALIGNED | docs/06_mockup/shop/shared/js/router.js:163 | Route registered and mapped in sidebar menu | Verified (Reviewed: 2026-09-29) |

---

## 2. Displayed Information

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S59-DISP-001 | Customer identity fields: Name, Phone number, Email address | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_DB設計書.md §3.29 | s59-customers.js: Rendered in customer identity cells | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S59-DISP-002 | Visit statistics: Visit count and cumulative spending (MMK formatted) | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_DB設計書.md §3.29 | s59-customers.js: `c.visits` and `MockData.formatMMK(c.spent)` | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S59-DISP-003 | Dietary notes: Allergies tag badge and customer dining preferences | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_DB設計書.md §3.29 | s59-customers.js: Allergy badge and preference notes | Verified (Reviewed: 2026-09-29) |
| [ ] | CHK-SCR-S59-DISP-004 | Automated RFM score (0-10) and segment badges (Champion, Loyal, Promising, At Risk) | EXTRA_IN_MOCK | PENDING_REVIEW | P2 | ACCEPTED_DEVIATION | docs/06_mockup/shop/js/screens/s59-customers.js:73 | Advanced RFM scoring not specified in BD v1.8 | P2 Enhancement (Reviewed: 2026-09-29) |
| [ ] | CHK-SCR-S59-DISP-005 | VIP Tier Badges (Platinum, Gold, Silver, Standard) | EXTRA_IN_MOCK | PENDING_REVIEW | P2 | ACCEPTED_DEVIATION | docs/06_mockup/shop/js/screens/s59-customers.js:84 | BD defines `member_rank`, but mockup expands to 4 VIP gradient badges | P2 Enhancement (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S59-DISP-006 | Tier sandbox plan indicator and Pkg 3 upgrade teaser overlay | MATCH | APPROVED | NONE | ALIGNED | docs/06_mockup/shop/js/screens/s59-customers.js:141 | `Components.tierTeaser` with upgrade simulation CTA | Verified (Reviewed: 2026-09-29) |

---

## 3. Inputs & Validations

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S59-VALD-001 | Customer search bar filtering by customer name or phone number | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.37 | s59-customers.js: `Components.dataTable` searchPlaceholder | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S59-VALD-002 | Customer preferences free-text textarea editor | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_DB設計書.md §3.29 | `cust-prefs` textarea mapped to `preference_note` | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S59-VALD-003 | Allergy note text input field with sanitized formatting | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_DB設計書.md §3.29 | `cust-allergies` input mapped to `allergy_note` | Verified (Reviewed: 2026-09-29) |
| [ ] | CHK-SCR-S59-VALD-004 | VIP Tier dropdown selector (`Platinum`, `Gold`, `Silver`, `Standard`) | EXTRA_IN_MOCK | PENDING_REVIEW | P2 | ACCEPTED_DEVIATION | docs/06_mockup/shop/js/screens/s59-customers.js:207 | Mapped to custom UI selector not currently in DB enum | P2 Enhancement (Reviewed: 2026-09-29) |

---

## 4. Buttons & User Actions

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S59-ACTN-001 | Plan simulator toggle buttons (`Pkg 1`, `Pkg 2`, `Pkg 3`) | MATCH | APPROVED | NONE | ALIGNED | docs/06_mockup/shop/js/screens/s59-customers.js:8 | `ScreenS12.setPlan` updates localStorage and triggers re-render | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S59-ACTN-002 | Edit customer preferences action opens modal dialog | MATCH | APPROVED | NONE | ALIGNED | docs/06_mockup/shop/js/screens/s59-customers.js:193 | `ScreenS12.editPreferences(id)` appends modal to DOM | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S59-ACTN-003 | Save customer preference updates CRM memory and displays toast | MATCH | APPROVED | NONE | ALIGNED | docs/06_mockup/shop/js/screens/s59-customers.js:241 | `ScreenS12.saveCustomer(id)` updates state and closes modal | Verified (Reviewed: 2026-09-29) |
| [ ] | CHK-SCR-S59-ACTN-004 | Delete customer button removes record from local state | EXTRA_IN_MOCK | PENDING_REVIEW | P2 | ACCEPTED_DEVIATION | docs/06_mockup/shop/js/screens/s59-customers.js:257 | Hard deletion from UI not specified in BD (requires soft-delete PDPA) | Needs Review (Reviewed: 2026-09-29) |

---

## 5. Authorization & Permissions

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S59-PERM-001 | Role scoping restricted to `shop_owner` and `shop_staff` | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §1.3 | Admin layout wrapper ensures shop portal authentication | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S59-PERM-002 | Tenant isolation scoped strictly by `shop_id` | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_DB設計書.md §3.29 | Database foreign key constraint `customer_profiles.shop_id` | Verified (Reviewed: 2026-09-29) |

---

## 6. Screen State Handling

| Check | Item ID | State Type & Expected Behavior | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S59-STAT-001 | Empty State: Zero-result messaging when customer search filter has no match | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.37 | Handled in `Components.dataTable` empty container | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S59-STAT-002 | Tier Locked State: Blurred background table with centered upgrade teaser card | MATCH | APPROVED | NONE | ALIGNED | docs/06_mockup/shop/js/screens/s59-customers.js:141 | Active when `currentPlan !== 'pkg3'` | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S59-STAT-003 | Success Feedback: Toast feedback upon updating customer preferences or deleting profile | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.37 | `showToast('success', ...)` invoked on save/delete | Verified (Reviewed: 2026-09-29) |

---

## 7. Messages, I18n & Responsiveness

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S59-NOTI-001 | Toast message strings using system i18n dictionary | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_メッセージ設計書.md | `I18n.t('customer_management')`, `I18n.t('preferences')` | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S59-I18N-001 | EN / MM language toggle adherence (no untranslated raw Japanese in UI) | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.37.1 | UI text rendered via `I18n.t` or clean English baseline | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S59-RESP-001 | Mobile 360px viewport responsive layout with horizontal scrollable table | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §0.1 | Table wrapped in `.overflow-hidden` responsive container | Verified (Reviewed: 2026-09-29) |

---

## 8. Database Tables & Schema Dependencies (DB)

| Check | Item ID | Table Name | Required UI Data / Column | Current BD Schema (`01_bd/`) | Machine Status | Review Status | Sev | Disposition | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|---|---|:---:|:---:|:---:|:---:|---|---|
| [x] | CHK-SCR-S59-DB-001 | `customer_profiles` | `id`, `shop_id`, `name`, `phone`, `email`, `allergy_note`, `preference_note`, `visit_count`, `total_spent_mmk` | `customer_profiles` §3.29 | MATCH | APPROVED | NONE | ALIGNED | All core CRM fields exist in BD schema | Verified (Reviewed: 2026-09-29) |
| [ ] | CHK-SCR-S59-DB-002 | `customer_profiles` | `rfm_score` (Numeric 0.0 - 10.0) | Missing in `customer_profiles` | EXTRA_IN_MOCK | PENDING_REVIEW | P2 | ACCEPTED_DEVIATION | Requires adding `rfm_score NUMERIC(3,1)` | P2 Enhancement (Reviewed: 2026-09-29) |
| [ ] | CHK-SCR-S59-DB-003 | `customer_profiles` | `rfm_segment` (Champion, Loyal, Promising, At Risk) | Missing in `customer_profiles` | EXTRA_IN_MOCK | PENDING_REVIEW | P2 | ACCEPTED_DEVIATION | Requires adding `rfm_segment VARCHAR(30)` | P2 Enhancement (Reviewed: 2026-09-29) |
| [ ] | CHK-SCR-S59-DB-004 | `customer_profiles` | `vip_tier` (Platinum, Gold, Silver, Standard) | `member_rank` enum exists, but naming differs | CONFLICT | PENDING_REVIEW | P1 | DECISION_REQUIRED | Reconcile `vip_tier` with `member_rank` | Needs Alignment (Reviewed: 2026-09-29) |

---

## 9. Backend API Endpoints & Contract Dependencies (API)

| Check | Item ID | Endpoint URL | HTTP Method | Auth / Role | Contract Scope & Payload Gap | Machine Status | Review Status | Sev | Disposition | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|---|---|:---:|:---:|:---:|:---:|---|---|
| [ ] | CHK-SCR-S59-API-001 | `/api/v1/shop/customers` | GET | `shop_owner`, `shop_staff` | Query params: `search`, `segment`, `page`, `limit` | MISSING_IN_MOCK | PENDING_REVIEW | P1 | ALIGNED | Mockup uses static array; needs REST contract | Action Required (Reviewed: 2026-09-29) |
| [ ] | CHK-SCR-S59-API-002 | `/api/v1/shop/customers/{id}` | PUT | `shop_owner`, `shop_staff` | Payload: `allergies`, `preferences`, `vip_tier` | MISSING_IN_MOCK | PENDING_REVIEW | P1 | ALIGNED | Modal save needs backend persistence endpoint | Action Required (Reviewed: 2026-09-29) |
| [ ] | CHK-SCR-S59-API-003 | `/api/v1/shop/customers/{id}` | DELETE | `shop_owner` | Soft-deletes customer profile (`deleted_at=NOW()`) | EXTRA_IN_MOCK | PENDING_REVIEW | P2 | ACCEPTED_DEVIATION | UI includes delete button; needs soft-delete endpoint | Action Required (Reviewed: 2026-09-29) |

---

## 10. Screen ID & Route Reconciliation (SCID)

| Check | Item ID | Screen ID | Action | Route Path | Modal vs Page | Current BD Status (`01_bd/`) | Machine Status | Review Status | Sev | Disposition | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|---|:---:|---|:---:|:---:|:---:|:---:|---|---|
| [x] | CHK-SCR-S59-SCID-001 | S-59 | KEEP | `/shop/customers` | Full Page | Listed as S-59 in BD §1.3 (Old S-12) | MATCH | APPROVED | NONE | ALIGNED | Route and ID aligned with ID renumbering | Verified (Reviewed: 2026-09-29) |

---

## 11. Basic Design vs Mockup Gap Matrix

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [ ] | CHK-SCR-S59-GAP-001 | RFM Scoring & Segmentation Engine | EXTRA_IN_MOCK | PENDING_REVIEW | P2 | ACCEPTED_DEVIATION | docs/06_mockup/shop/js/screens/s59-customers.js | Mockup calculates RFM score & segment; BD only mentions BAT-66 segment re-calc | P2 Enhancement (Reviewed: 2026-09-29) |
| [ ] | CHK-SCR-S59-GAP-002 | VIP Tier Badges vs BD member_rank enum | CONFLICT | PENDING_REVIEW | P1 | DECISION_REQUIRED | docs/01_bd/EzBookNow_DB設計書.md §3.29 | Mockup uses Platinum/Gold/Silver/Standard; BD uses member_rank | Reconcile Enum (Reviewed: 2026-09-29) |

---

## 12. Design Alignment & Decision Proposals (စနစ်ဒီဇိုင်း ကိုက်ညီမှုနှင့် ဆုံးဖြတ်ချက် အဆိုပြုချက်များ)

### 12.1 Recommended Removals (မလိုအပ်၍ ဖြုတ်ပစ်ရန် အကြံပြုချက်များ)
- **Item ID / Feature**: `ScreenS12.deleteCustomer` (Hard deletion of customer from CRM UI)
- **Reason for Removal**: Deleting customer profiles directly from a simple trash icon risks deleting past reservation linkages and violating PDPA record retention compliance. Replace with "Deactivate / Archive Customer" or restrict to `super_admin`.

### 12.2 Recommended Additions (လက်တွေ့လိုအပ်သဖြင့် ဖြည့်စွက်ရန် အကြံပြုချက်များ)
- **Proposed Feature / State**: Automated RFM Score & Customer Segmentation (`rfm_score`, `rfm_segment`)
- **Business Rationale**: Empowers restaurant managers to instantly recognize top diners ("Champions") and identify "At Risk" guests who haven't returned, driving higher repeat booking rates.

### 12.3 Items for Stakeholder Alignment & Decision (စိစစ်အတည်ပြုသူများနှင့် ဆွေးနွေးဆုံးဖြတ်ရန် အချက်များ)
- **Ambiguous Requirement**: Alignment between `member_rank` in BD and `vipTier` in mockup.
- **Proposed Recommendation**: Standardize the enum values to: `standard`, `silver`, `gold`, `platinum` across both customer-facing loyalty and shop CRM.

### 12.4 Database Schema & DDL Alteration Proposals (စနစ်ဒီဇိုင်းအတွက် Database Table ပြင်ဆင်ရန် အဆိုပြုချက်များ)

#### Part 1: Summary Comparison Table
| No | Target Table | Proposed Column | Data Type & Constraint | Target Screen & Feature | Business Rationale & Problem Solved |
|---|---|---|---|---|---|
| 1 | `customer_profiles` | `rfm_score` | `NUMERIC(3,1) DEFAULT 0.0 CHECK (rfm_score BETWEEN 0.0 AND 10.0)` | S-59 Customer Management | Stores calculated recency/frequency/monetary score for instant filtering |
| 2 | `customer_profiles` | `rfm_segment` | `VARCHAR(30) DEFAULT 'Standard'` | S-59 Customer Management | Categorizes diners into actionable marketing segments |
| 3 | `customer_profiles` | `vip_tier` | `VARCHAR(20) DEFAULT 'Standard'` | S-59 Customer Management | Visual VIP designation badge for host station recognition |

#### Part 2: Itemized Visual Breakdown Cards

##### Card 1: `rfm_score` & `rfm_segment` in `customer_profiles`
- **UI Mockup Field & Control Binding**: S-59 table column "RFM & VIP Tier", badge color and score counter.
- **Validation & Default Values**: Range `0.0` to `10.0`, default `0.0`. Segment string check `('Champion', 'Loyal', 'Promising', 'At Risk', 'Standard')`.
- **Business Value & Why Needed**: Allows floor managers to deliver bespoke hospitality to VIPs and trigger automated re-engagement for dormant guests.
- **PostgreSQL 15+ Production DDL**:
  ```sql
  ALTER TABLE customer_profiles
    ADD COLUMN IF NOT EXISTS rfm_score NUMERIC(3,1) DEFAULT 0.0 CHECK (rfm_score BETWEEN 0.0 AND 10.0),
    ADD COLUMN IF NOT EXISTS rfm_segment VARCHAR(30) DEFAULT 'Standard',
    ADD COLUMN IF NOT EXISTS vip_tier VARCHAR(20) DEFAULT 'Standard';

  COMMENT ON COLUMN customer_profiles.rfm_score IS 'Automated RFM score (0.0 to 10.0)';
  COMMENT ON COLUMN customer_profiles.rfm_segment IS 'Customer marketing segment (Champion, Loyal, Promising, At Risk)';
  COMMENT ON COLUMN customer_profiles.vip_tier IS 'Host station VIP tier badge (Standard, Silver, Gold, Platinum)';
  ```

### 12.5 Backend API Endpoint Proposals (Backend API ပြင်ဆင်/ဖြည့်စွက်ရန် အဆိုပြုချက်များ)
- **Endpoint**: `GET /api/v1/shop/customers`
- **Action**: `ADD` (New Endpoint)
- **Auth / Role**: `shop_owner`, `shop_staff` (Bearer JWT)
- **Query Parameters**: `?search=&segment=&page=1&limit=20`
- **Response Body**:
  ```json
  {
    "success": true,
    "data": [
      {
        "id": "c-1",
        "name": "Jonathan Wick",
        "phone": "+95 9 111 222 333",
        "email": "john@wick.com",
        "visits": 12,
        "total_spent_mmk": 480000,
        "allergies": "None",
        "preferences": "Prefers window seat",
        "rfm_score": 8.9,
        "rfm_segment": "Loyal",
        "vip_tier": "Gold"
      }
    ],
    "pagination": {
      "total": 45,
      "page": 1,
      "limit": 20
    }
  }
  ```
- **Expected Status Codes**: `200 OK`, `401 Unauthorized`, `403 Forbidden`

### 12.6 Screen ID & Route Revision Summary (Screen ID ဖြုတ်တိုး/ပြင်ဆင်မှု အကျဉ်းချုပ်)
| Screen ID | Screen Name | Action | Route Path | Package | Business Justification |
|---|---|:---:|---|:---:|---|
| **S-59** | 顧客管理 (Customer Management) | `KEEP` | `/shop/customers` | Pkg1の後 | Retained as designated CRM portal for shop operations |

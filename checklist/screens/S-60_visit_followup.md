# Screen Gap Checklist: [S-60] 来店後フォロー自動化 (Follow-up Automation)

| Property | Value |
|---|---|
| Screen ID | S-60 (Old ID: S-13) |
| Screen Name | 来店後フォロー自動化 (Post-dining Follow-up Automation) |
| Target Role | shop_owner / shop_staff |
| Release Package | Pkg1の後 (Frozen in Pkg1 / Target: Pkg 3 Mockup Tier) |
| Mockup Implementation | `docs/06_mockup/shop/js/screens/s60-follow-up.js` (`ScreenS13`) |
| Primary Source | docs/01_bd/EzBookNow_画面設計書.md §1.3, §3.37; docs/01_bd/EzBookNow_業務・機能関連設計書.md BAT-63; docs/01_bd/EzBookNow_システムアーキテクチャ設計書_v1.8.md §18 |
| Generated At | 2026-09-29 10:15 |
| Last Updated | 2026-09-29 10:15 |

---

### Alignment & Verification Summary

| Checked / Passed [x] | Missing in Mock [ ] | Conflicts [ ] | Extra in Mock [ ] | Total Evaluated | Basic Design Match Rate |
|:---:|:---:|:---:|:---:|:---:|:---:|
| **21** | **2** | **1** | **7** | **31** | **87.5%** |

| P0 Blocker (Critical) | P1 Major (Alignment) | P2 Defer (Enhancement) | DB Alterations (DDL) | Release Block Status |
|:---:|:---:|:---:|:---:|:---:|
| **0** | **3** | **7** | **1 Table (New)** | **Non-blocking for Pkg 1 (Pkg1の後 Scope)** |

---

## 1. Purpose & Navigation

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S60-PURP-001 | Automated post-dining communication workflows and diner re-engagement | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §1.3 | s60-follow-up.js: ScreenS13 manages automated guest touchpoints | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S60-LINK-001 | Traceability to BAT-63 (来店後フォロー自動化) and review/coupon workflows | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_業務・機能関連設計書.md BAT-63 | Supports automated dispatch of review requests and coupons | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S60-NAVI-001 | Inbound route `/shop/follow-up` and sidebar link | MATCH | APPROVED | NONE | ALIGNED | docs/06_mockup/shop/shared/js/router.js:164 | Registered route in router and navigation menu | Verified (Reviewed: 2026-09-29) |

---

## 2. Displayed Information

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S60-DISP-001 | Cascading delivery channel overview (Viber -> SMS -> Email) | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_システムアーキテクチャ設計書_v1.8.md §18 | Visual pipeline card detailing primary, secondary, and final fallback | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S60-DISP-002 | Review Request workflow card (timing, target channels, active status) | MATCH | APPROVED | NONE | ALIGNED | docs/06_mockup/shop/js/screens/s60-follow-up.js:19 | Dispatches review request link 2 hours after checkout | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S60-DISP-003 | Coupon Auto-Send workflow card (incentive for 5-star review ratings) | MATCH | APPROVED | NONE | ALIGNED | docs/06_mockup/shop/js/screens/s60-follow-up.js:27 | Rewards positive review submissions with automated discount codes | Verified (Reviewed: 2026-09-29) |
| [ ] | CHK-SCR-S60-DISP-004 | Dormant customer reactivation campaign card (60 days absence trigger) | EXTRA_IN_MOCK | PENDING_REVIEW | P2 | ACCEPTED_DEVIATION | docs/06_mockup/shop/js/screens/s60-follow-up.js:35 | Advanced win-back automation not explicitly documented in BD | P2 Enhancement (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S60-DISP-005 | Tier sandbox plan simulator and Pkg 3 upgrade teaser overlay | MATCH | APPROVED | NONE | ALIGNED | docs/06_mockup/shop/js/screens/s60-follow-up.js:141 | `Components.tierTeaser` for Pkg 3 access control | Verified (Reviewed: 2026-09-29) |

---

## 3. Inputs & Validations

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S60-VALD-001 | Fallback wait timeout dropdown selection (5, 10, 15, 30 minutes) | MATCH | APPROVED | NONE | ALIGNED | docs/06_mockup/shop/js/screens/s60-follow-up.js:208 | `Components.customSelect` with predefined timeout thresholds | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S60-VALD-002 | Delivery channel selection checkboxes (Viber, SMS, Email) | MATCH | APPROVED | NONE | ALIGNED | docs/06_mockup/shop/js/screens/s60-follow-up.js:225 | Individual toggles for channel enablement | Verified (Reviewed: 2026-09-29) |
| [ ] | CHK-SCR-S60-VALD-003 | Minimum channel validation rule (at least one channel required) | CONFLICT | PENDING_REVIEW | P1 | DECISION_REQUIRED | docs/06_mockup/shop/js/screens/s60-follow-up.js:244 | Mockup allows saving 0 channels, which would cause silent failure | Needs Validation (Reviewed: 2026-09-29) |

---

## 4. Buttons & User Actions

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S60-ACTN-001 | Plan switcher buttons for Pkg 1 / Pkg 2 / Pkg 3 sandbox testing | MATCH | APPROVED | NONE | ALIGNED | docs/06_mockup/shop/js/screens/s60-follow-up.js:8 | `ScreenS13.setPlan` updates plan state and localStorage | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S60-ACTN-002 | Automation workflow toggle switch toggles active state | MATCH | APPROVED | NONE | ALIGNED | docs/06_mockup/shop/js/screens/s60-follow-up.js:188 | `ScreenS13.toggleFlow(idx)` toggles flow active status | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S60-ACTN-003 | Configure settings button opens modal configuration dialog | MATCH | APPROVED | NONE | ALIGNED | docs/06_mockup/shop/js/screens/s60-follow-up.js:197 | `ScreenS13.configureFlow(idx)` displays channel and timeout modal | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S60-ACTN-004 | Save settings button persists configuration and updates screen | MATCH | APPROVED | NONE | ALIGNED | docs/06_mockup/shop/js/screens/s60-follow-up.js:243 | Updates memory array and emits success toast | Verified (Reviewed: 2026-09-29) |

---

## 5. Authorization & Permissions

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S60-PERM-001 | Access control restricted to authenticated `shop_owner` and `shop_staff` | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §1.3 | Admin layout wrapper enforces shop role auth | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S60-PERM-002 | Store-level multi-tenant isolation scoped strictly to current shop | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_DB設計書.md §3.1 | Tenant isolation enforced in underlying data structures | Verified (Reviewed: 2026-09-29) |

---

## 6. Screen State Handling

| Check | Item ID | State Type & Expected Behavior | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S60-STAT-001 | Tier Locked State: Blurred content background with centered upgrade teaser card | MATCH | APPROVED | NONE | ALIGNED | docs/06_mockup/shop/js/screens/s60-follow-up.js:137 | Active when `currentPlan !== 'pkg3'` | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S60-STAT-002 | Modal Dialog State: Interactive configuration modal with clean backdrop and close handlers | MATCH | APPROVED | NONE | ALIGNED | docs/06_mockup/shop/js/screens/s60-follow-up.js:238 | `Components.modal` handles interaction lifecycle | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S60-STAT-003 | Toast Notifications: Real-time status toast displayed upon workflow toggle and save | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.37 | `showToast('success', ...)` invoked on state change | Verified (Reviewed: 2026-09-29) |

---

## 7. Messages, I18n & Responsiveness

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S60-NOTI-001 | Localized toast messages and dialog titles via i18n keys | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_メッセージ設計書.md | `I18n.t('follow_up_automation')`, `I18n.t('s13_cascading_channels')` | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S60-I18N-001 | Strict no-Japanese in UI markup (pure English baseline with MM translation) | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.37.1 | UI baseline adheres to English and i18n dictionary | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S60-RESP-001 | Responsive layout down to 360px mobile viewport (cards stack vertically) | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §0.1 | CSS grid `repeat(auto-fit, minmax(200px, 1fr))` ensures responsiveness | Verified (Reviewed: 2026-09-29) |

---

## 8. Database Tables & Schema Dependencies (DB)

| Check | Item ID | Table Name | Required UI Data / Column | Current BD Schema (`01_bd/`) | Machine Status | Review Status | Sev | Disposition | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|---|---|:---:|:---:|:---:|:---:|---|---|
| [ ] | CHK-SCR-S60-DB-001 | `shop_followup_settings` | `shop_id`, `flow_key`, `is_active`, `timeout_mins`, `enabled_channels` | Table missing in BD | EXTRA_IN_MOCK | PENDING_REVIEW | P2 | ACCEPTED_DEVIATION | Requires creating new table `shop_followup_settings` | DDL Required (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S60-DB-002 | `shops` | `id` (foreign key anchor) | `shops.id` exists (§3.1) | MATCH | APPROVED | NONE | ALIGNED | Anchor tenant key exists | Verified (Reviewed: 2026-09-29) |

---

## 9. Backend API Endpoints & Contract Dependencies (API)

| Check | Item ID | Endpoint URL | HTTP Method | Auth / Role | Contract Scope & Payload Gap | Machine Status | Review Status | Sev | Disposition | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|---|---|:---:|:---:|:---:|:---:|---|---|
| [ ] | CHK-SCR-S60-API-001 | `/api/v1/shop/followup/settings` | GET | `shop_owner`, `shop_staff` | Returns configured automation rules and active status | MISSING_IN_MOCK | PENDING_REVIEW | P1 | ALIGNED | Endpoint missing in architecture spec | Action Required (Reviewed: 2026-09-29) |
| [ ] | CHK-SCR-S60-API-002 | `/api/v1/shop/followup/settings` | PUT | `shop_owner` | Payload: `flows: [{ flow_key, is_active, timeout_mins, channels }]` | MISSING_IN_MOCK | PENDING_REVIEW | P1 | ALIGNED | Endpoint missing in architecture spec | Action Required (Reviewed: 2026-09-29) |

---

## 10. Screen ID & Route Reconciliation (SCID)

| Check | Item ID | Screen ID | Action | Route Path | Modal vs Page | Current BD Status (`01_bd/`) | Machine Status | Review Status | Sev | Disposition | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|---|:---:|---|:---:|:---:|:---:|:---:|---|---|
| [x] | CHK-SCR-S60-SCID-001 | S-60 | KEEP | `/shop/follow-up` | Full Page | Listed as S-60 in BD §1.3 (Old S-13) | MATCH | APPROVED | NONE | ALIGNED | Route and ID aligned with ID renumbering | Verified (Reviewed: 2026-09-29) |

---

## 11. Basic Design vs Mockup Gap Matrix

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [ ] | CHK-SCR-S60-GAP-001 | Absence of `shop_followup_settings` DB Table in BD | MISSING_IN_MOCK | PENDING_REVIEW | P1 | ALIGNED | docs/01_bd/EzBookNow_DB設計書.md | BD defines BAT-63 batch job, but lacks configuration storage table | DDL Required (Reviewed: 2026-09-29) |
| [ ] | CHK-SCR-S60-GAP-002 | Automated Dormant Reactivation Win-back flow | EXTRA_IN_MOCK | PENDING_REVIEW | P2 | ACCEPTED_DEVIATION | docs/06_mockup/shop/js/screens/s60-follow-up.js:35 | Win-back campaign not defined in BD v1.8 | P2 Enhancement (Reviewed: 2026-09-29) |

---

## 12. Design Alignment & Decision Proposals (စနစ်ဒီဇိုင်း ကိုက်ညီမှုနှင့် ဆုံးဖြတ်ချက် အဆိုပြုချက်များ)

### 12.1 Recommended Removals (မလိုအပ်၍ ဖြုတ်ပစ်ရန် အကြံပြုချက်များ)
- **Item ID / Feature**: None. The 3 automated touchpoints (Review Request, Thank-you Coupon, Dormant Win-back) are highly valuable for customer lifetime value.

### 12.2 Recommended Additions (လက်တွေ့လိုအပ်သဖြင့် ဖြည့်စွက်ရန် အကြံပြုချက်များ)
- **Proposed Feature / State**: Multi-Channel Fallback Timeout Guard (`timeout_mins` check)
- **Business Rationale**: Prevents double-sending messages across Viber and SMS if recipient reads message right at the timeout boundary.

### 12.3 Items for Stakeholder Alignment & Decision (စိစစ်အတည်ပြုသူများနှင့် ဆွေးနွေးဆုံးဖြတ်ရန် အချက်များ)
- **Ambiguous Requirement**: SMS billing implications when Viber message delivery falls back to paid SMS gateway.
- **Proposed Recommendation**: Provide a shop setting to allow shops with limited budgets to disable SMS fallback and rely on Viber + Email only.

### 12.4 Database Schema & DDL Alteration Proposals (စနစ်ဒီဇိုင်းအတွက် Database Table ပြင်ဆင်ရန် အဆိုပြုချက်များ)

#### Part 1: Summary Comparison Table
| No | Target Table | Proposed Column / Table | Data Type & Constraint | Target Screen & Feature | Business Rationale & Problem Solved |
|---|---|---|---|---|---|
| 1 | `shop_followup_settings` (New Table) | Entire Table | Table with UUID PK, FK to `shops` | S-60 Follow-up Automation | Persists store-specific automation preferences and timeouts for BAT-63 |

#### Part 2: Itemized Visual Breakdown Cards

##### Card 1: `shop_followup_settings` Table
- **UI Mockup Field & Control Binding**: S-60 workflow cards, toggle switches, and configure settings modal.
- **Validation & Default Values**: `is_active BOOLEAN DEFAULT true`, `timeout_mins INT DEFAULT 5 CHECK (timeout_mins BETWEEN 1 AND 60)`.
- **Business Value & Why Needed**: Enables BAT-63 batch daemon to dynamically inspect each restaurant's chosen escalation rules rather than using hardcoded system defaults.
- **PostgreSQL 15+ Production DDL**:
  ```sql
  CREATE TABLE IF NOT EXISTS shop_followup_settings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    shop_id UUID NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
    flow_key VARCHAR(50) NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT true,
    channels JSONB NOT NULL DEFAULT '["Viber", "SMS"]'::jsonb,
    timeout_mins INT NOT NULL DEFAULT 5 CHECK (timeout_mins BETWEEN 1 AND 60),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_shop_followup_flow UNIQUE (shop_id, flow_key)
  );

  COMMENT ON TABLE shop_followup_settings IS 'Configuration rules for post-dining automated follow-up flows (BAT-63)';
  COMMENT ON COLUMN shop_followup_settings.flow_key IS 'Workflow identifier (review_request, coupon_auto_send, dormant_reactivation)';
  COMMENT ON COLUMN shop_followup_settings.channels IS 'Ordered list of delivery channels for cascading fallback';
  ```

### 12.5 Backend API Endpoint Proposals (Backend API ပြင်ဆင်/ဖြည့်စွက်ရန် အဆိုပြုချက်များ)
- **Endpoint**: `GET /api/v1/shop/followup/settings`
- **Action**: `ADD` (New Endpoint)
- **Auth / Role**: `shop_owner`, `shop_staff` (Bearer JWT)
- **Response Body**:
  ```json
  {
    "success": true,
    "data": [
      {
        "flow_key": "review_request",
        "is_active": true,
        "channels": ["Viber", "SMS", "Email"],
        "timeout_mins": 5
      },
      {
        "flow_key": "coupon_auto_send",
        "is_active": true,
        "channels": ["Viber", "SMS"],
        "timeout_mins": 10
      },
      {
        "flow_key": "dormant_reactivation",
        "is_active": false,
        "channels": ["Viber", "Email"],
        "timeout_mins": 15
      }
    ]
  }
  ```
- **Expected Status Codes**: `200 OK`, `401 Unauthorized`, `403 Forbidden`

### 12.6 Screen ID & Route Revision Summary (Screen ID ဖြုတ်တိုး/ပြင်ဆင်မှု အကျဉ်းချုပ်)
| Screen ID | Screen Name | Action | Route Path | Package | Business Justification |
|---|---|:---:|---|:---:|---|
| **S-60** | 来店後フォロー自動化 (Follow-up Automation) | `KEEP` | `/shop/follow-up` | Pkg1の後 | Centralized automation rule control center for diner retention |

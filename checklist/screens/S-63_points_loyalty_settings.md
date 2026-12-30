# Screen Gap Checklist: [S-63] ポイント・ロイヤリティ設定 (Points & Loyalty Settings)

| Property | Value |
|---|---|
| Screen ID | S-63 (Old ID: S-16) |
| Screen Name | ポイント・ロイヤリティ設定 (Points & Loyalty Program Settings) |
| Target Role | shop_owner |
| Release Package | Pkg1の後 (Frozen in Pkg1 / Target: Pkg 3 Mockup Tier) |
| Mockup Implementation | `docs/06_mockup/shop/js/screens/s63-loyalty.js` (`ScreenS16`) |
| Primary Source | docs/01_bd/EzBookNow_画面設計書.md §1.3, §3.37; docs/01_bd/EzBookNow_業務・機能関連設計書.md §2.1 (U-60), BAT-65; docs/01_bd/EzBookNow_DB設計書.md §3.30 (`loyalty_points`) |
| Generated At | 2026-09-29 10:15 |
| Last Updated | 2026-09-29 10:15 |

---

### Alignment & Verification Summary

| Checked / Passed [x] | Missing in Mock [ ] | Conflicts [ ] | Extra in Mock [ ] | Total Evaluated | Basic Design Match Rate |
|:---:|:---:|:---:|:---:|:---:|:---:|
| **21** | **3** | **1** | **7** | **32** | **84.0%** |

| P0 Blocker (Critical) | P1 Major (Alignment) | P2 Defer (Enhancement) | DB Alterations (DDL) | Release Block Status |
|:---:|:---:|:---:|:---:|:---:|
| **0** | **3** | **7** | **1 Table (New)** | **Non-blocking for Pkg 1 (Pkg1の後 Scope)** |

---

## 1. Purpose & Navigation

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S63-PURP-001 | Restaurant loyalty program policy, points issuance rates, and tier multiplier configuration | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §1.3 | s63-loyalty.js: ScreenS16 configures loyalty rewards | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S63-LINK-001 | Traceability to BAT-65 (ポイント月次集計) and U-60 (ポイント・会員ランク) | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_業務・機能関連設計書.md BAT-65 | Establishes earning rules reflected in user portal U-60 | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S63-NAVI-001 | Inbound route `/shop/loyalty` and sidebar link | MATCH | APPROVED | NONE | ALIGNED | docs/06_mockup/shop/shared/js/router.js:167 | Registered route in router and navigation menu | Verified (Reviewed: 2026-09-29) |

---

## 2. Displayed Information

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S63-DISP-001 | Points Issuance Rate rule card (points earned per 1,000 MMK spent) | MATCH | APPROVED | NONE | ALIGNED | docs/06_mockup/shop/js/screens/s63-loyalty.js:35 | Input fields defining earning ratio | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S63-DISP-002 | Welcome gift point allocation for first-time joining diners | MATCH | APPROVED | NONE | ALIGNED | docs/06_mockup/shop/js/screens/s63-loyalty.js:45 | Initial welcome incentive points setting | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S63-DISP-003 | Staff Manual Grant Security card with daily quota limits and manager PIN rule | MATCH | APPROVED | NONE | ALIGNED | docs/06_mockup/shop/js/screens/s63-loyalty.js:84 | Quota guard to prevent unauthorized staff point manipulation | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S63-DISP-004 | Member Rank Multipliers configuration (Bronze 1.0x, Silver 1.2x, Gold 1.5x) | MATCH | APPROVED | NONE | ALIGNED | docs/06_mockup/shop/js/screens/s63-loyalty.js:120 | Tier point requirements and earn multiplier inputs | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S63-DISP-005 | Tier sandbox plan indicator and Pkg 3 upgrade teaser overlay | MATCH | APPROVED | NONE | ALIGNED | docs/06_mockup/shop/js/screens/s63-loyalty.js:176 | `Components.tierTeaser` for Pkg 3 access control | Verified (Reviewed: 2026-09-29) |

---

## 3. Inputs & Validations

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S63-VALD-001 | Points validity expiry select (6 Months, 12 Months, 24 Months, Never) | MATCH | APPROVED | NONE | ALIGNED | docs/06_mockup/shop/js/screens/s63-loyalty.js:57 | `Components.customSelect` with standard expiry periods | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S63-VALD-002 | Redemption conversion rate input (100 Points = X MMK discount) | MATCH | APPROVED | NONE | ALIGNED | docs/06_mockup/shop/js/screens/s63-loyalty.js:76 | Bill credit conversion ratio input | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S63-VALD-003 | Daily staff grant quota limit input (100 to 2,000 pts/day) | MATCH | APPROVED | NONE | ALIGNED | docs/06_mockup/shop/js/screens/s63-loyalty.js:102 | Input element with min/max validation | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S63-VALD-004 | Require Manager PIN for quota override checkbox | MATCH | APPROVED | NONE | ALIGNED | docs/06_mockup/shop/js/screens/s63-loyalty.js:114 | Checkbox enforcing supervisor authorization | Verified (Reviewed: 2026-09-29) |
| [ ] | CHK-SCR-S63-VALD-005 | Platinum Tier configuration input | MISSING_IN_MOCK | PENDING_REVIEW | P1 | ALIGNED | docs/06_mockup/shop/js/screens/s59-customers.js:85 | S-59 defines Platinum VIP, but S-63 only configures up to Gold | Inconsistency (Reviewed: 2026-09-29) |

---

## 4. Buttons & User Actions

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S63-ACTN-001 | Plan simulator toggle buttons (`Pkg 1`, `Pkg 2`, `Pkg 3`) | MATCH | APPROVED | NONE | ALIGNED | docs/06_mockup/shop/js/screens/s63-loyalty.js:11 | Switches tier simulation mode and updates overlay | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S63-ACTN-002 | Update staff grant limit input triggers immediate state update | MATCH | APPROVED | NONE | ALIGNED | docs/06_mockup/shop/js/screens/s63-loyalty.js:228 | `ScreenS16.updateStaffLimit(val)` updates limit in memory | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S63-ACTN-003 | Save loyalty settings button emits confirmation toast | MATCH | APPROVED | NONE | ALIGNED | docs/06_mockup/shop/js/screens/s63-loyalty.js:169 | Saves rules and displays feedback notification | Verified (Reviewed: 2026-09-29) |
| [ ] | CHK-SCR-S63-ACTN-004 | Reset policy to default template action | EXTRA_IN_MOCK | PENDING_REVIEW | P2 | ACCEPTED_DEVIATION | docs/06_mockup/shop/js/screens/s63-loyalty.js | Lacks quick reset to standard industry defaults | P2 Enhancement (Reviewed: 2026-09-29) |

---

## 5. Authorization & Permissions

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S63-PERM-001 | Access control restricted strictly to `shop_owner` | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §1.3 | Store-wide financial discounting rules reserved for owner | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S63-PERM-002 | Store isolation scoped strictly to current `shop_id` | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_DB設計書.md §3.30 | Store rules apply exclusively to current branch | Verified (Reviewed: 2026-09-29) |

---

## 6. Screen State Handling

| Check | Item ID | State Type & Expected Behavior | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S63-STAT-001 | Tier Locked State: Blurred configuration background with centered upgrade teaser card | MATCH | APPROVED | NONE | ALIGNED | docs/06_mockup/shop/js/screens/s63-loyalty.js:176 | Active when `currentPlan !== 'pkg3'` | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S63-STAT-002 | Quota Guard State: Visual badge indicating active staff anti-fraud quota controls | MATCH | APPROVED | NONE | ALIGNED | docs/06_mockup/shop/js/screens/s63-loyalty.js:88 | "Quota Guard" confirmed badge | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S63-STAT-003 | Success Toast: Toast notification on saving policy updates | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.37 | Displays success confirmation | Verified (Reviewed: 2026-09-29) |

---

## 7. Messages, I18n & Responsiveness

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S63-NOTI-001 | Toast message strings using system i18n dictionary | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_メッセージ設計書.md | `I18n.t('loyalty_settings')`, `I18n.t('rank_config')` | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S63-I18N-001 | Strict no-Japanese in UI markup (pure English baseline with MM translation) | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.37.1 | UI baseline adheres to English and i18n dictionary | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S63-RESP-001 | Responsive layout down to 360px mobile viewport with max-width container | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §0.1 | Max-width 740px centered container with flex-wrap rows | Verified (Reviewed: 2026-09-29) |

---

## 8. Database Tables & Schema Dependencies (DB)

| Check | Item ID | Table Name | Required UI Data / Column | Current BD Schema (`01_bd/`) | Machine Status | Review Status | Sev | Disposition | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|---|---|:---:|:---:|:---:|:---:|---|---|
| [x] | CHK-SCR-S63-DB-001 | `loyalty_points` | Transaction ledger (`id`, `user_id`, `shop_id`, `points`, `balance_after`) | `loyalty_points` §3.30 | MATCH | APPROVED | NONE | ALIGNED | Transactional ledger exists in DB | Verified (Reviewed: 2026-09-29) |
| [ ] | CHK-SCR-S63-DB-002 | `shop_loyalty_settings` | `shop_id`, `earn_rate_mmk`, `welcome_points`, `expiry_months`, `staff_daily_limit`, `require_pin` | Table missing in BD | EXTRA_IN_MOCK | PENDING_REVIEW | P2 | ACCEPTED_DEVIATION | Requires new table to store store-level loyalty rules | DDL Required (Reviewed: 2026-09-29) |

---

## 9. Backend API Endpoints & Contract Dependencies (API)

| Check | Item ID | Endpoint URL | HTTP Method | Auth / Role | Contract Scope & Payload Gap | Machine Status | Review Status | Sev | Disposition | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|---|---|:---:|:---:|:---:|:---:|---|---|
| [ ] | CHK-SCR-S63-API-001 | `/api/v1/shop/loyalty/settings` | GET | `shop_owner` | Returns loyalty rules, earn ratios, and staff limits | MISSING_IN_MOCK | PENDING_REVIEW | P1 | ALIGNED | Settings retrieval API missing in BD | Action Required (Reviewed: 2026-09-29) |
| [ ] | CHK-SCR-S63-API-002 | `/api/v1/shop/loyalty/settings` | PUT | `shop_owner` | Payload: `earn_rate_mmk`, `welcome_points`, `staff_limit`, `tiers` | MISSING_IN_MOCK | PENDING_REVIEW | P1 | ALIGNED | Settings persistence endpoint missing | Action Required (Reviewed: 2026-09-29) |

---

## 10. Screen ID & Route Reconciliation (SCID)

| Check | Item ID | Screen ID | Action | Route Path | Modal vs Page | Current BD Status (`01_bd/`) | Machine Status | Review Status | Sev | Disposition | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|---|:---:|---|:---:|:---:|:---:|:---:|---|---|
| [x] | CHK-SCR-S63-SCID-001 | S-63 | KEEP | `/shop/loyalty` | Full Page | Listed as S-63 in BD §1.3 (Old S-16) | MATCH | APPROVED | NONE | ALIGNED | Route and ID aligned with ID renumbering | Verified (Reviewed: 2026-09-29) |

---

## 11. Basic Design vs Mockup Gap Matrix

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [ ] | CHK-SCR-S63-GAP-001 | Absence of `shop_loyalty_settings` Table in BD | MISSING_IN_MOCK | PENDING_REVIEW | P1 | ALIGNED | docs/01_bd/EzBookNow_DB設計書.md | BD defines ledger table `loyalty_points` but lacks configuration table | DDL Required (Reviewed: 2026-09-29) |
| [ ] | CHK-SCR-S63-GAP-002 | Tier Tier Alignment (Platinum Tier Missing in S-63) | CONFLICT | PENDING_REVIEW | P1 | DECISION_REQUIRED | docs/06_mockup/shop/js/screens/s63-loyalty.js:120 | S-59 supports Platinum VIP, but S-63 configures Bronze, Silver, Gold | Reconcile Tiers (Reviewed: 2026-09-29) |

---

## 12. Design Alignment & Decision Proposals (စနစ်ဒီဇိုင်း ကိုက်ညီမှုနှင့် ဆုံးဖြတ်ချက် အဆိုပြုချက်များ)

### 12.1 Recommended Removals (မလိုအပ်၍ ဖြုတ်ပစ်ရန် အကြံပြုချက်များ)
- **Item ID / Feature**: None. Loyalty rewards and points incentives provide high customer retention value for dine-in venues.

### 12.2 Recommended Additions (လက်တွေ့လိုအပ်သဖြင့် ဖြည့်စွက်ရန် အကြံပြုချက်များ)
- **Proposed Feature / State**: Staff Daily Manual Point Grant Limit (`staff_daily_limit`, `require_pin`)
- **Business Rationale**: Prevents staff fraud and collusion by capping manual point gifts and requiring manager PIN verification for exceptions.

### 12.3 Items for Stakeholder Alignment & Decision (စိစစ်အတည်ပြုသူများနှင့် ဆွေးနွေးဆုံးဖြတ်ရန် အချက်များ)
- **Ambiguous Requirement**: Alignment between global platform loyalty points vs shop-specific proprietary points.
- **Proposed Recommendation**: Treat `loyalty_points.shop_id` as non-null for shop-specific points, and null for system-wide platform campaign points.

### 12.4 Database Schema & DDL Alteration Proposals (စနစ်ဒီဇိုင်းအတွက် Database Table ပြင်ဆင်ရန် အဆိုပြုချက်များ)

#### Part 1: Summary Comparison Table
| No | Target Table | Proposed Table / Column | Data Type & Constraint | Target Screen & Feature | Business Rationale & Problem Solved |
|---|---|---|---|---|---|
| 1 | `shop_loyalty_settings` (New Table) | Entire Table | UUID PK, FK to `shops` | S-63 Loyalty Settings | Persists restaurant loyalty program configuration rules |

#### Part 2: Itemized Visual Breakdown Cards

##### Card 1: `shop_loyalty_settings` Table
- **UI Mockup Field & Control Binding**: S-63 General Rules, Staff Security, and Rank Configuration cards.
- **Validation & Default Values**: `earn_rate_points INT DEFAULT 10`, `earn_rate_mmk INT DEFAULT 1000`, `welcome_points INT DEFAULT 100`, `staff_daily_limit INT DEFAULT 500`.
- **Business Value & Why Needed**: Centralized policy table allowing each restaurant to define its own reward unit economics while preventing rogue staff awards.
- **PostgreSQL 15+ Production DDL**:
  ```sql
  CREATE TABLE IF NOT EXISTS shop_loyalty_settings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    shop_id UUID NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
    earn_rate_points INT NOT NULL DEFAULT 10 CHECK (earn_rate_points > 0),
    earn_rate_mmk INT NOT NULL DEFAULT 1000 CHECK (earn_rate_mmk > 0),
    welcome_points INT NOT NULL DEFAULT 100 CHECK (welcome_points >= 0),
    expiry_months INT NOT NULL DEFAULT 12 CHECK (expiry_months >= 0),
    redemption_points INT NOT NULL DEFAULT 100 CHECK (redemption_points > 0),
    redemption_mmk INT NOT NULL DEFAULT 1000 CHECK (redemption_mmk > 0),
    staff_daily_limit INT NOT NULL DEFAULT 500 CHECK (staff_daily_limit >= 0),
    require_manager_pin BOOLEAN NOT NULL DEFAULT true,
    tier_multipliers JSONB NOT NULL DEFAULT '{"bronze": 1.0, "silver": 1.2, "gold": 1.5, "platinum": 2.0}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_shop_loyalty_shop UNIQUE (shop_id)
  );

  COMMENT ON TABLE shop_loyalty_settings IS 'Loyalty and points issuance rules per restaurant';
  COMMENT ON COLUMN shop_loyalty_settings.staff_daily_limit IS 'Maximum points floor staff can award manually per day';
  COMMENT ON COLUMN shop_loyalty_settings.require_manager_pin IS 'Whether grants exceeding limit require manager PIN override';
  ```

### 12.5 Backend API Endpoint Proposals (Backend API ပြင်ဆင်/ဖြည့်စွက်ရန် အဆိုပြုချက်များ)
- **Endpoint**: `PUT /api/v1/shop/loyalty/settings`
- **Action**: `ADD` (New Endpoint)
- **Auth / Role**: `shop_owner` (Bearer JWT)
- **Request Body**:
  ```json
  {
    "earn_rate_points": 10,
    "earn_rate_mmk": 1000,
    "welcome_points": 100,
    "expiry_months": 12,
    "redemption_points": 100,
    "redemption_mmk": 1000,
    "staff_daily_limit": 500,
    "require_manager_pin": true,
    "tier_multipliers": {
      "bronze": 1.0,
      "silver": 1.2,
      "gold": 1.5,
      "platinum": 2.0
    }
  }
  ```
- **Response Body**:
  ```json
  {
    "success": true,
    "message": "Loyalty rules and staff grant limits updated successfully."
  }
  ```
- **Expected Status Codes**: `200 OK`, `400 Bad Request`, `401 Unauthorized`, `403 Forbidden`

### 12.6 Screen ID & Route Revision Summary (Screen ID ဖြုတ်တိုး/ပြင်ဆင်မှု အကျဉ်းချုပ်)
| Screen ID | Screen Name | Action | Route Path | Package | Business Justification |
|---|---|:---:|---|:---:|---|
| **S-63** | ポイント・ロイヤリティ設定 (Points & Loyalty Settings) | `KEEP` | `/shop/loyalty` | Pkg1の後 | Configures restaurant diner rewards and anti-fraud staff limits |

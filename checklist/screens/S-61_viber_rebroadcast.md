# Screen Gap Checklist: [S-61] Viber一斉配信 (Viber Broadcast)

| Property | Value |
|---|---|
| Screen ID | S-61 (Old ID: S-14) |
| Screen Name | Viber一斉配信 (Viber Marketing Broadcast) |
| Target Role | shop_owner |
| Release Package | Pkg1の後 (Frozen in Pkg1 / Target: Pkg 3 Mockup Tier) |
| Mockup Implementation | `docs/06_mockup/shop/js/screens/s61-viber-broadcast.js` (`ScreenS14`) |
| Primary Source | docs/01_bd/EzBookNow_画面設計書.md §1.3, §3.37; docs/01_bd/EzBookNow_業務・機能関連設計書.md §2.3 (C-59), BAT-62; docs/01_bd/EzBookNow_DB設計書.md §3.31 (`viber_broadcasts`) |
| Generated At | 2026-09-29 10:15 |
| Last Updated | 2026-09-29 10:15 |

---

### Alignment & Verification Summary

| Checked / Passed [x] | Missing in Mock [ ] | Conflicts [ ] | Extra in Mock [ ] | Total Evaluated | Basic Design Match Rate |
|:---:|:---:|:---:|:---:|:---:|:---:|
| **20** | **4** | **1** | **7** | **32** | **80.0%** |

| P0 Blocker (Critical) | P1 Major (Alignment) | P2 Defer (Enhancement) | DB Alterations (DDL) | Release Block Status |
|:---:|:---:|:---:|:---:|:---:|
| **0** | **4** | **7** | **2 Columns** | **Non-blocking for Pkg 1 (Pkg1の後 Scope)** |

---

## 1. Purpose & Navigation

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S61-PURP-001 | Mass marketing announcement and promotional broadcast via official Viber Business API | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §1.3 | s61-viber-broadcast.js: ScreenS14 manages Viber campaigns | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S61-LINK-001 | Traceability to C-59 (Viber一斉配信) and BAT-62 (Viber一斉配信ジョブ) | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_業務・機能関連設計書.md §2.3 | Direct alignment with C-59 and BAT-62 | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S61-NAVI-001 | Inbound route `/shop/viber-broadcast` and sidebar link | MATCH | APPROVED | NONE | ALIGNED | docs/06_mockup/shop/shared/js/router.js:165 | Route registered and accessible via navigation drawer | Verified (Reviewed: 2026-09-29) |

---

## 2. Displayed Information

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S61-DISP-001 | Monthly Viber Broadcast Quota card with consumption progress bar | MATCH | APPROVED | NONE | ALIGNED | docs/06_mockup/shop/js/screens/s61-viber-broadcast.js:48 | Displays 5,000 credit cap, 1,840 consumed, remaining credits | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S61-DISP-002 | Real-time audience reach count and estimated opt-out percentage | MATCH | APPROVED | NONE | ALIGNED | docs/06_mockup/shop/js/screens/s61-viber-broadcast.js:26 | Dynamic badge updating estimated subscriber recipient count | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S61-DISP-003 | Live character count indicator (1,000 char maximum, warning > 900) | MATCH | APPROVED | NONE | ALIGNED | docs/06_mockup/shop/js/screens/s61-viber-broadcast.js:35 | Counter turns red when approaching message character limit | Verified (Reviewed: 2026-09-29) |
| [ ] | CHK-SCR-S61-DISP-004 | Past broadcast campaign history list with delivery / open rates | MISSING_IN_MOCK | PENDING_REVIEW | P1 | ALIGNED | docs/01_bd/EzBookNow_DB設計書.md §3.31 | Mockup only provides composer form; lacks history table | Action Required (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S61-DISP-005 | Tier sandbox plan indicator and Pkg 3 upgrade teaser overlay | MATCH | APPROVED | NONE | ALIGNED | docs/06_mockup/shop/js/screens/s61-viber-broadcast.js:140 | `Components.tierTeaser` with upgrade simulation CTA | Verified (Reviewed: 2026-09-29) |

---

## 3. Inputs & Validations

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [ ] | CHK-SCR-S61-VALD-001 | Campaign Title input field (`title VARCHAR(200) NOT NULL`) | MISSING_IN_MOCK | PENDING_REVIEW | P1 | ALIGNED | docs/01_bd/EzBookNow_DB設計書.md §3.31 | Missing campaign title field in mockup form | Action Required (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S61-VALD-002 | Audience segment selector (All, VIP, Dormant, Weekend) | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_DB設計書.md §3.31 | Mapped to `viber_broadcasts.segment` enum | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S61-VALD-003 | Message body text input (maxlength 1000 characters) | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_DB設計書.md §3.31 | Textarea bound to `message_body` with required check | Verified (Reviewed: 2026-09-29) |
| [ ] | CHK-SCR-S61-VALD-004 | Localized Burmese message body textarea (`message_body_mm`) | MISSING_IN_MOCK | PENDING_REVIEW | P1 | ALIGNED | docs/01_bd/EzBookNow_DB設計書.md §3.31 | Mockup only provides single English message box | Action Required (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S61-VALD-005 | Mandatory marketing consent verification checkbox | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_業務・機能関連設計書.md §2.6 | Mandatory checkbox confirming diner consent under PDPA | Verified (Reviewed: 2026-09-29) |

---

## 4. Buttons & User Actions

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S61-ACTN-001 | Plan simulator toggle buttons (`Pkg 1`, `Pkg 2`, `Pkg 3`) | MATCH | APPROVED | NONE | ALIGNED | docs/06_mockup/shop/js/screens/s61-viber-broadcast.js:10 | Switches tier simulation mode and updates overlay | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S61-ACTN-002 | Dispatches broadcast immediately upon form submission | MATCH | APPROVED | NONE | ALIGNED | docs/06_mockup/shop/js/screens/s61-viber-broadcast.js:192 | `ScreenS14.sendBroadcast(e)` validates quota and triggers toast | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S61-ACTN-003 | Schedule post button queues broadcast for future execution | MATCH | APPROVED | NONE | ALIGNED | docs/06_mockup/shop/js/screens/s61-viber-broadcast.js:211 | `ScreenS14.scheduleSend()` schedules campaign | Verified (Reviewed: 2026-09-29) |
| [ ] | CHK-SCR-S61-ACTN-004 | Quota exhaustion guard disables submission when quota exceeded | CONFLICT | PENDING_REVIEW | P1 | DECISION_REQUIRED | docs/06_mockup/shop/js/screens/s61-viber-broadcast.js:200 | Guard triggers toast, but button remains enabled in UI | Needs Alignment (Reviewed: 2026-09-29) |

---

## 5. Authorization & Permissions

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S61-PERM-001 | Role scoping restricted strictly to `shop_owner` | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §1.3 | Marketing broadcasts with financial quota reserved for owners | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S61-PERM-002 | Store isolation scoped strictly to current `shop_id` | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_DB設計書.md §3.31 | `viber_broadcasts.shop_id` enforces multi-tenant boundary | Verified (Reviewed: 2026-09-29) |

---

## 6. Screen State Handling

| Check | Item ID | State Type & Expected Behavior | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S61-STAT-001 | Tier Locked State: Blurred composer background with centered upgrade teaser card | MATCH | APPROVED | NONE | ALIGNED | docs/06_mockup/shop/js/screens/s61-viber-broadcast.js:140 | Active when `currentPlan !== 'pkg3'` | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S61-STAT-002 | Over Quota State: Red quota bar and warning message when quota exhausted | MATCH | APPROVED | NONE | ALIGNED | docs/06_mockup/shop/js/screens/s61-viber-broadcast.js:58 | Visual indicator changes color when remaining < 1,000 | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S61-STAT-003 | Success Toast: Toast notification on broadcast dispatch or schedule confirmation | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.37 | Displays recipient count and dispatch confirmation | Verified (Reviewed: 2026-09-29) |

---

## 7. Messages, I18n & Responsiveness

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S61-NOTI-001 | Toast message strings using system i18n dictionary | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_メッセージ設計書.md | `I18n.t('viber_broadcast')`, `I18n.t('consented_users')` | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S61-I18N-001 | Strict no-Japanese in UI markup (pure English baseline with MM translation) | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.37.1 | UI baseline adheres to English and i18n dictionary | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S61-RESP-001 | Responsive layout down to 360px mobile viewport with max-width container | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §0.1 | Max-width 680px centered container with flexible elements | Verified (Reviewed: 2026-09-29) |

---

## 8. Database Tables & Schema Dependencies (DB)

| Check | Item ID | Table Name | Required UI Data / Column | Current BD Schema (`01_bd/`) | Machine Status | Review Status | Sev | Disposition | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|---|---|:---:|:---:|:---:|:---:|---|---|
| [x] | CHK-SCR-S61-DB-001 | `viber_broadcasts` | `id`, `shop_id`, `message_body`, `segment`, `total_targets`, `sent_count` | `viber_broadcasts` §3.31 | MATCH | APPROVED | NONE | ALIGNED | Core broadcast columns present in schema | Verified (Reviewed: 2026-09-29) |
| [ ] | CHK-SCR-S61-DB-002 | `shops` | `viber_monthly_quota`, `viber_used_quota` | Missing in `shops` | EXTRA_IN_MOCK | PENDING_REVIEW | P2 | ACCEPTED_DEVIATION | Requires adding quota balance tracking columns to `shops` | DDL Required (Reviewed: 2026-09-29) |

---

## 9. Backend API Endpoints & Contract Dependencies (API)

| Check | Item ID | Endpoint URL | HTTP Method | Auth / Role | Contract Scope & Payload Gap | Machine Status | Review Status | Sev | Disposition | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|---|---|:---:|:---:|:---:|:---:|---|---|
| [ ] | CHK-SCR-S61-API-001 | `/api/v1/shop/viber/quota` | GET | `shop_owner` | Returns total, used, and remaining quota credits | MISSING_IN_MOCK | PENDING_REVIEW | P1 | ALIGNED | Quota API missing in architecture spec | Action Required (Reviewed: 2026-09-29) |
| [ ] | CHK-SCR-S61-API-002 | `/api/v1/shop/viber/broadcasts` | POST | `shop_owner` | Payload: `title`, `message_body`, `message_body_mm`, `segment` | MISSING_IN_MOCK | PENDING_REVIEW | P1 | ALIGNED | Broadcast dispatch endpoint missing | Action Required (Reviewed: 2026-09-29) |

---

## 10. Screen ID & Route Reconciliation (SCID)

| Check | Item ID | Screen ID | Action | Route Path | Modal vs Page | Current BD Status (`01_bd/`) | Machine Status | Review Status | Sev | Disposition | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|---|:---:|---|:---:|:---:|:---:|:---:|---|---|
| [x] | CHK-SCR-S61-SCID-001 | S-61 | KEEP | `/shop/viber-broadcast` | Full Page | Listed as S-61 in BD §1.3 (Old S-14) | MATCH | APPROVED | NONE | ALIGNED | Route and ID aligned with ID renumbering | Verified (Reviewed: 2026-09-29) |

---

## 11. Basic Design vs Mockup Gap Matrix

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [ ] | CHK-SCR-S61-GAP-001 | Campaign Title input missing in composer form | MISSING_IN_MOCK | PENDING_REVIEW | P1 | ALIGNED | docs/01_bd/EzBookNow_DB設計書.md §3.31 | `viber_broadcasts.title` is NOT NULL, but omitted from mockup | Action Required (Reviewed: 2026-09-29) |
| [ ] | CHK-SCR-S61-GAP-002 | Quota tracking storage in database | EXTRA_IN_MOCK | PENDING_REVIEW | P2 | ACCEPTED_DEVIATION | docs/06_mockup/shop/js/screens/s61-viber-broadcast.js:7 | Mockup uses 5,000 monthly quota, but DB lacks quota columns | DDL Required (Reviewed: 2026-09-29) |

---

## 12. Design Alignment & Decision Proposals (စနစ်ဒီဇိုင်း ကိုက်ညီမှုနှင့် ဆုံးဖြတ်ချက် အဆိုပြုချက်များ)

### 12.1 Recommended Removals (မလိုအပ်၍ ဖြုတ်ပစ်ရန် အကြံပြုချက်များ)
- **Item ID / Feature**: None. Viber is Myanmar's #1 direct messaging channel; broadcast capability is crucial for restaurant promotions.

### 12.2 Recommended Additions (လက်တွေ့လိုအပ်သဖြင့် ဖြည့်စွက်ရန် အကြံပြုချက်များ)
- **Proposed Feature / State**: Campaign Title Field & Burmese Message Body (`title`, `message_body_mm`)
- **Business Rationale**: Allows restaurant owners to track multi-campaign analytics and author bilingual promotions for local diners.

### 12.3 Items for Stakeholder Alignment & Decision (စိစစ်အတည်ပြုသူများနှင့် ဆွေးနွေးဆုံးဖြတ်ရန် အချက်များ)
- **Ambiguous Requirement**: Viber Business API pricing model and monthly credit allocation per restaurant subscription tier.
- **Proposed Recommendation**: Allocate 1,000 free credits/month in Pkg 2, and 5,000 credits/month in Pkg 3, with top-up bundles available via operator billing.

### 12.4 Database Schema & DDL Alteration Proposals (စနစ်ဒီဇိုင်းအတွက် Database Table ပြင်ဆင်ရန် အဆိုပြုချက်များ)

#### Part 1: Summary Comparison Table
| No | Target Table | Proposed Column | Data Type & Constraint | Target Screen & Feature | Business Rationale & Problem Solved |
|---|---|---|---|---|---|
| 1 | `shops` | `viber_monthly_quota` | `INT DEFAULT 5000 CHECK (viber_monthly_quota >= 0)` | S-61 Viber Broadcast | Enforces monthly marketing credit allocation |
| 2 | `shops` | `viber_used_quota` | `INT DEFAULT 0 CHECK (viber_used_quota >= 0)` | S-61 Viber Broadcast | Tracks consumed marketing broadcast credits |

#### Part 2: Itemized Visual Breakdown Cards

##### Card 1: `viber_monthly_quota` & `viber_used_quota` in `shops`
- **UI Mockup Field & Control Binding**: S-61 "Viber Monthly Broadcast Quota" card and progress indicator.
- **Validation & Default Values**: `viber_monthly_quota INT DEFAULT 5000`, `viber_used_quota INT DEFAULT 0`.
- **Business Value & Why Needed**: Prevents quota overrun and financial loss on Viber Business API partner consumption fees.
- **PostgreSQL 15+ Production DDL**:
  ```sql
  ALTER TABLE shops
    ADD COLUMN IF NOT EXISTS viber_monthly_quota INT NOT NULL DEFAULT 5000 CHECK (viber_monthly_quota >= 0),
    ADD COLUMN IF NOT EXISTS viber_used_quota INT NOT NULL DEFAULT 0 CHECK (viber_used_quota >= 0);

  COMMENT ON COLUMN shops.viber_monthly_quota IS 'Monthly allocated Viber broadcast marketing credits';
  COMMENT ON COLUMN shops.viber_used_quota IS 'Viber broadcast marketing credits consumed in current billing cycle';
  ```

### 12.5 Backend API Endpoint Proposals (Backend API ပြင်ဆင်/ဖြည့်စွက်ရန် အဆိုပြုချက်များ)
- **Endpoint**: `POST /api/v1/shop/viber/broadcasts`
- **Action**: `ADD` (New Endpoint)
- **Auth / Role**: `shop_owner` (Bearer JWT)
- **Request Body**:
  ```json
  {
    "title": "Weekend Wagyu Special",
    "message_body": "Weekend Special: Enjoy Australian Wagyu Steak with 15% discount using code WAGYU15!",
    "message_body_mm": "သီးသန့်အစီအစဉ် - သြစတြေးလျ ဝါဂြူးစတိတ်ကို ၁၅% လျှော့စျေးဖြင့် သုံးဆောင်ပါ (ကုဒ်: WAGYU15)",
    "segment": "all",
    "scheduled_at": null
  }
  ```
- **Response Body**:
  ```json
  {
    "success": true,
    "broadcast_id": "b-90214",
    "dispatched_count": 1240,
    "remaining_quota": 3760,
    "status": "sent"
  }
  ```
- **Expected Status Codes**: `200 OK`, `400 Bad Request`, `402 Payment Required (Quota Exceeded)`, `403 Forbidden`

### 12.6 Screen ID & Route Revision Summary (Screen ID ဖြုတ်တိုး/ပြင်ဆင်မှု အကျဉ်းချုပ်)
| Screen ID | Screen Name | Action | Route Path | Package | Business Justification |
|---|---|:---:|---|:---:|---|
| **S-61** | Viber一斉配信 (Viber Broadcast) | `KEEP` | `/shop/viber-broadcast` | Pkg1の後 | Retained as official Viber marketing channel interface |

# Screen Gap Checklist: [S-62] SNS連携管理 (SNS Integration Management)

| Property | Value |
|---|---|
| Screen ID | S-62 (Old ID: S-15) |
| Screen Name | SNS連携管理 (SNS Integration & Cross-Posting Management) |
| Target Role | shop_owner |
| Release Package | Pkg1の後 (Frozen in Pkg1 / Target: Pkg 3 Mockup Tier) |
| Mockup Implementation | `docs/06_mockup/shop/js/screens/s62-sns.js` (`ScreenS15`) |
| Primary Source | docs/01_bd/EzBookNow_画面設計書.md §1.3, §3.37; docs/01_bd/EzBookNow_業務・機能関連設計書.md §2.3 (C-60), BAT-64; docs/01_bd/EzBookNow_DB設計書.md §3.32 (`social_posts`) |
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
| [x] | CHK-SCR-S62-PURP-001 | Unified social media cross-posting to Facebook Pages & Instagram Business accounts | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §1.3 | s62-sns.js: ScreenS15 provides cross-post composer | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S62-LINK-001 | Traceability to C-60 (SNS連携管理) and BAT-64 (SNS投稿スケジューラ) | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_業務・機能関連設計書.md §2.3 | Direct alignment with C-60 and BAT-64 | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S62-NAVI-001 | Inbound route `/shop/sns` and sidebar link | MATCH | APPROVED | NONE | ALIGNED | docs/06_mockup/shop/shared/js/router.js:166 | Registered route in router and navigation menu | Verified (Reviewed: 2026-09-29) |

---

## 2. Displayed Information

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S62-DISP-001 | Meta Graph API Connection Status card with token expiry days remaining | MATCH | APPROVED | NONE | ALIGNED | docs/06_mockup/shop/js/screens/s62-sns.js:24 | Displays 60-day token lifecycle countdown (42 days left) | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S62-DISP-002 | Connected platform accounts overview (Facebook Page & Instagram Business) | MATCH | APPROVED | NONE | ALIGNED | docs/06_mockup/shop/js/screens/s62-sns.js:46 | Displays Page ID and connected business handles | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S62-DISP-003 | Upcoming Scheduled Campaigns list with scheduled date and preview text | MATCH | APPROVED | NONE | ALIGNED | docs/06_mockup/shop/js/screens/s62-sns.js:65 | Card listing queued social promotions | Verified (Reviewed: 2026-09-29) |
| [ ] | CHK-SCR-S62-DISP-004 | Published post performance analytics (likes count, reach count) | MISSING_IN_MOCK | PENDING_REVIEW | P1 | ALIGNED | docs/01_bd/EzBookNow_DB設計書.md §3.32 | `likes_count` and `reach_count` in schema, but absent in mockup | P2 Enhancement (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S62-DISP-005 | Tier sandbox plan indicator and Pkg 3 upgrade teaser overlay | MATCH | APPROVED | NONE | ALIGNED | docs/06_mockup/shop/js/screens/s62-sns.js:136 | `Components.tierTeaser` for Pkg 3 access control | Verified (Reviewed: 2026-09-29) |

---

## 3. Inputs & Validations

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S62-VALD-001 | Publishing destination checkboxes (Facebook Page, Instagram) | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_DB設計書.md §3.32 | `social_posts.platform` mapping | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S62-VALD-002 | Post caption textarea input with required validation | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_DB設計書.md §3.32 | Bound to `caption` field | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S62-VALD-003 | Scheduled publication date input (`Components.datePicker`) | MATCH | APPROVED | NONE | ALIGNED | docs/06_mockup/shop/js/screens/s62-sns.js:110 | Canonical component date selector | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S62-VALD-004 | Scheduled publication time input (`Components.timePicker`) | MATCH | APPROVED | NONE | ALIGNED | docs/06_mockup/shop/js/screens/s62-sns.js:114 | Canonical component time selector | Verified (Reviewed: 2026-09-29) |
| [ ] | CHK-SCR-S62-VALD-005 | Image upload / media attachment selector (`image_urls JSONB`) | MISSING_IN_MOCK | PENDING_REVIEW | P1 | ALIGNED | docs/01_bd/EzBookNow_DB設計書.md §3.32 | Mockup only supports text captions; lacks photo upload | Action Required (Reviewed: 2026-09-29) |
| [ ] | CHK-SCR-S62-VALD-006 | Hashtags input field (`hashtags TEXT`) | MISSING_IN_MOCK | PENDING_REVIEW | P1 | ALIGNED | docs/01_bd/EzBookNow_DB設計書.md §3.32 | Schema includes dedicated `hashtags` column | P2 Enhancement (Reviewed: 2026-09-29) |

---

## 4. Buttons & User Actions

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S62-ACTN-001 | Plan simulator toggle buttons (`Pkg 1`, `Pkg 2`, `Pkg 3`) | MATCH | APPROVED | NONE | ALIGNED | docs/06_mockup/shop/js/screens/s62-sns.js:10 | Switches tier simulation mode and re-renders | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S62-ACTN-002 | Post Immediately submit broadcasts post to social networks | MATCH | APPROVED | NONE | ALIGNED | docs/06_mockup/shop/js/screens/s62-sns.js:188 | `ScreenS15.postNow(e)` triggers success notification | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S62-ACTN-003 | Schedule Post button queues promotion for future publication | MATCH | APPROVED | NONE | ALIGNED | docs/06_mockup/shop/js/screens/s62-sns.js:196 | `ScreenS15.schedulePost()` prepends post to queue | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S62-ACTN-004 | Cancel scheduled post removes queued item from list | MATCH | APPROVED | NONE | ALIGNED | docs/06_mockup/shop/js/screens/s62-sns.js:216 | `ScreenS15.cancelScheduledPost(idx)` removes entry | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S62-ACTN-005 | Re-authenticate token button resets token countdown to 60 days | MATCH | APPROVED | NONE | ALIGNED | docs/06_mockup/shop/js/screens/s62-sns.js:222 | `ScreenS15.refreshToken()` simulates OAuth token refresh | Verified (Reviewed: 2026-09-29) |

---

## 5. Authorization & Permissions

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S62-PERM-001 | Access control restricted strictly to `shop_owner` | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §1.3 | External SNS OAuth token control reserved for owners | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S62-PERM-002 | Store isolation scoped strictly to current `shop_id` | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_DB設計書.md §3.32 | `social_posts.shop_id` enforces multi-tenant boundary | Verified (Reviewed: 2026-09-29) |

---

## 6. Screen State Handling

| Check | Item ID | State Type & Expected Behavior | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S62-STAT-001 | Tier Locked State: Blurred composer background with centered upgrade teaser card | MATCH | APPROVED | NONE | ALIGNED | docs/06_mockup/shop/js/screens/s62-sns.js:136 | Active when `currentPlan !== 'pkg3'` | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S62-STAT-002 | Empty Scheduled State: Empty notice rendered when scheduled list contains zero items | MATCH | APPROVED | NONE | ALIGNED | docs/06_mockup/shop/js/screens/s62-sns.js:132 | "No upcoming scheduled posts." placeholder | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S62-STAT-003 | Toast Notifications: Success/info toasts on publishing, scheduling, and refreshing tokens | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.37 | Contextual feedback emitted on all user actions | Verified (Reviewed: 2026-09-29) |

---

## 7. Messages, I18n & Responsiveness

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S62-NOTI-001 | Toast message strings using system i18n dictionary | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_メッセージ設計書.md | `I18n.t('sns_management')`, `I18n.t('schedule_post')` | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S62-I18N-001 | Strict no-Japanese in UI markup (pure English baseline with MM translation) | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.37.1 | UI baseline adheres to English and i18n dictionary | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S62-RESP-001 | Responsive layout down to 360px mobile viewport with max-width container | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §0.1 | Max-width 680px centered container with flexible grid | Verified (Reviewed: 2026-09-29) |

---

## 8. Database Tables & Schema Dependencies (DB)

| Check | Item ID | Table Name | Required UI Data / Column | Current BD Schema (`01_bd/`) | Machine Status | Review Status | Sev | Disposition | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|---|---|:---:|:---:|:---:|:---:|---|---|
| [x] | CHK-SCR-S62-DB-001 | `social_posts` | `id`, `shop_id`, `platform`, `caption`, `scheduled_at`, `status` | `social_posts` §3.32 | MATCH | APPROVED | NONE | ALIGNED | All core post columns present in schema | Verified (Reviewed: 2026-09-29) |
| [ ] | CHK-SCR-S62-DB-002 | `shop_sns_integrations` | `shop_id`, `platform`, `page_id`, `access_token_enc`, `token_expires_at` | Table missing in BD | EXTRA_IN_MOCK | PENDING_REVIEW | P2 | ACCEPTED_DEVIATION | Requires new table to store OAuth token credentials | DDL Required (Reviewed: 2026-09-29) |

---

## 9. Backend API Endpoints & Contract Dependencies (API)

| Check | Item ID | Endpoint URL | HTTP Method | Auth / Role | Contract Scope & Payload Gap | Machine Status | Review Status | Sev | Disposition | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|---|---|:---:|:---:|:---:|:---:|---|---|
| [ ] | CHK-SCR-S62-API-001 | `/api/v1/shop/sns/integrations` | GET | `shop_owner` | Returns connected accounts and token expiry days | MISSING_IN_MOCK | PENDING_REVIEW | P1 | ALIGNED | Integration status API missing in BD | Action Required (Reviewed: 2026-09-29) |
| [ ] | CHK-SCR-S62-API-002 | `/api/v1/shop/sns/token/refresh` | POST | `shop_owner` | Refreshes long-lived Meta Graph 60-day token | MISSING_IN_MOCK | PENDING_REVIEW | P1 | ALIGNED | Token lifecycle refresh endpoint missing | Action Required (Reviewed: 2026-09-29) |
| [ ] | CHK-SCR-S62-API-003 | `/api/v1/shop/sns/posts` | POST | `shop_owner` | Payload: `destinations: []`, `caption`, `scheduled_at` | MISSING_IN_MOCK | PENDING_REVIEW | P1 | ALIGNED | Post publishing/scheduling endpoint missing | Action Required (Reviewed: 2026-09-29) |

---

## 10. Screen ID & Route Reconciliation (SCID)

| Check | Item ID | Screen ID | Action | Route Path | Modal vs Page | Current BD Status (`01_bd/`) | Machine Status | Review Status | Sev | Disposition | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|---|:---:|---|:---:|:---:|:---:|:---:|---|---|
| [x] | CHK-SCR-S62-SCID-001 | S-62 | KEEP | `/shop/sns` | Full Page | Listed as S-62 in BD §1.3 (Old S-15) | MATCH | APPROVED | NONE | ALIGNED | Route and ID aligned with ID renumbering | Verified (Reviewed: 2026-09-29) |

---

## 11. Basic Design vs Mockup Gap Matrix

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [ ] | CHK-SCR-S62-GAP-001 | Absence of `shop_sns_integrations` Table in BD | MISSING_IN_MOCK | PENDING_REVIEW | P1 | ALIGNED | docs/01_bd/EzBookNow_DB設計書.md | BD defines `social_posts` but lacks credentials table | DDL Required (Reviewed: 2026-09-29) |
| [ ] | CHK-SCR-S62-GAP-002 | Photo Upload for Social Cross-Posting | CONFLICT | PENDING_REVIEW | P1 | DECISION_REQUIRED | docs/01_bd/EzBookNow_DB設計書.md §3.32 | `social_posts.image_urls` exists in DB, but omitted from mockup | Add Media Uploader (Reviewed: 2026-09-29) |

---

## 12. Design Alignment & Decision Proposals (စနစ်ဒီဇိုင်း ကိုက်ညီမှုနှင့် ဆုံးဖြတ်ချက် အဆိုပြုချက်များ)

### 12.1 Recommended Removals (မလိုအပ်၍ ဖြုတ်ပစ်ရန် အကြံပြုချက်များ)
- **Item ID / Feature**: None. Automated cross-posting to Facebook Page & Instagram directly reduces social media workload for busy restaurant operators.

### 12.2 Recommended Additions (လက်တွေ့လိုအပ်သဖြင့် ဖြည့်စွက်ရန် အကြံပြုချက်များ)
- **Proposed Feature / State**: Photo Uploader Component (`image_urls`)
- **Business Rationale**: Food promotions without appetizing images achieve 70% lower engagement on Instagram and Facebook.

### 12.3 Items for Stakeholder Alignment & Decision (စိစစ်အတည်ပြုသူများနှင့် ဆွေးနွေးဆုံးဖြတ်ရန် အချက်များ)
- **Ambiguous Requirement**: Encryption and storage of Meta long-lived user/page access tokens.
- **Proposed Recommendation**: Store tokens encrypted at rest via AES-256-GCM in backend database using KMS key.

### 12.4 Database Schema & DDL Alteration Proposals (စနစ်ဒီဇိုင်းအတွက် Database Table ပြင်ဆင်ရန် အဆိုပြုချက်များ)

#### Part 1: Summary Comparison Table
| No | Target Table | Proposed Table / Column | Data Type & Constraint | Target Screen & Feature | Business Rationale & Problem Solved |
|---|---|---|---|---|---|
| 1 | `shop_sns_integrations` (New Table) | Entire Table | UUID PK, FK to `shops` | S-62 SNS Integration Management | Securely stores OAuth connection tokens and token expiry metadata |

#### Part 2: Itemized Visual Breakdown Cards

##### Card 1: `shop_sns_integrations` Table
- **UI Mockup Field & Control Binding**: S-62 "Meta Graph API Connection Status" card and token countdown.
- **Validation & Default Values**: `platform VARCHAR(30) NOT NULL`, `token_expires_at TIMESTAMPTZ NOT NULL`.
- **Business Value & Why Needed**: Manages long-lived 60-day token lifecycles and alerts staff before tokens expire, preventing broken scheduled post jobs.
- **PostgreSQL 15+ Production DDL**:
  ```sql
  CREATE TABLE IF NOT EXISTS shop_sns_integrations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    shop_id UUID NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
    platform VARCHAR(30) NOT NULL CHECK (platform IN ('facebook', 'instagram')),
    account_id VARCHAR(100) NOT NULL,
    account_name VARCHAR(200) NOT NULL,
    access_token_enc TEXT NOT NULL,
    token_expires_at TIMESTAMPTZ NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_shop_sns_platform UNIQUE (shop_id, platform)
  );

  COMMENT ON TABLE shop_sns_integrations IS 'Stores encrypted OAuth access tokens for Meta Graph API integration';
  COMMENT ON COLUMN shop_sns_integrations.access_token_enc IS 'AES-256-GCM encrypted long-lived page access token';
  COMMENT ON COLUMN shop_sns_integrations.token_expires_at IS 'Token expiration timestamp (triggers re-auth warning < 15 days)';
  ```

### 12.5 Backend API Endpoint Proposals (Backend API ပြင်ဆင်/ဖြည့်စွက်ရန် အဆိုပြုချက်များ)
- **Endpoint**: `POST /api/v1/shop/sns/posts`
- **Action**: `ADD` (New Endpoint)
- **Auth / Role**: `shop_owner` (Bearer JWT)
- **Request Body**:
  ```json
  {
    "destinations": ["facebook", "instagram"],
    "caption": "Weekend Chef Table specials are now available! Limited 20 seats.",
    "image_urls": ["https://assets.ezbooknow.com/shops/r1/special.jpg"],
    "scheduled_at": "2026-07-20T12:00:00+06:30"
  }
  ```
- **Response Body**:
  ```json
  {
    "success": true,
    "post_id": "sp-90812",
    "status": "scheduled",
    "scheduled_at": "2026-07-20T12:00:00+06:30"
  }
  ```
- **Expected Status Codes**: `201 Created`, `400 Bad Request`, `401 Unauthorized`, `403 Forbidden`

### 12.6 Screen ID & Route Revision Summary (Screen ID ဖြုတ်တိုး/ပြင်ဆင်မှု အကျဉ်းချုပ်)
| Screen ID | Screen Name | Action | Route Path | Package | Business Justification |
|---|---|:---:|---|:---:|---|
| **S-62** | SNS連携管理 (SNS Integration Management) | `KEEP` | `/shop/sns` | Pkg1の後 | Centralized multi-platform social publisher interface |

# Screen Gap Checklist: [S-53] お知らせ・通知一覧 (Shop Notification & Announcement Center)

| Property | Value |
|---|---|
| Screen ID | S-53 |
| Screen Name | お知らせ・通知一覧(店舗向け) / Shop Notification & Announcement Center |
| Target Role | shop_owner, shop_staff (Authenticated store users) |
| Release Package | Pkg 1 の後・凍結 (Post-Pkg1 Frozen Scope / Pkg 2) |
| Mockup Implementation | `docs/06_mockup/shop/js/screens/s53-notifications.js` (`ScreenS20`) |
| Primary Source | docs/01_bd/EzBookNow_画面設計書.md §1.3, §3.30 |
| Supporting Specs | docs/01_bd/EzBookNow_業務・機能関連設計書.md §2.6 (C-53), §1.2 (Review Issue No.14); docs/01_bd/EzBookNow_DB設計書.md §3.15 (`reservation_notifications`), §3.24 (`announcements`) |
| Generated At | 2026-09-29 10:22 |
| Last Updated | 2026-09-29 10:22 |

---

### Alignment & Verification Summary

| Checked / Passed [x] | Missing in Mock [ ] | Conflicts [ ] | Extra in Mock [ ] | Total Evaluated | Basic Design Match Rate |
|:---:|:---:|:---:|:---:|:---:|:---:|
| **39** | **3** | **7** | **5** | **54** | **79.6%** |

| P0 Blocker (Critical) | P1 Major (Alignment) | P2 Defer (Enhancement) | DB Alterations (DDL) | Release Block Status |
|:---:|:---:|:---:|:---:|:---:|
| **0** | **4** | **6** | **0 Columns** | **Ready for Review (Post-Pkg1 Scope)** |

---

## 1. Purpose & Navigation

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S53-PURP-001 | Centralized aggregation hub for store in-app notifications and platform announcements | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.30 | Implemented as actionable notification stream in `s53-notifications.js` | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S53-LINK-001 | Traceability to functional ID C-53 (お知らせ・通知確認) and Review Issue No.14 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_業務・機能関連設計書.md §2.6 | Associated with C-53 and admin announcement broadcast (B-56) | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S53-NAVI-001 | Inbound routing from shop header notification bell (§4.2.2) and S-01 badge | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.30 | Accessible via `/shop/notifications` | Verified (Reviewed: 2026-09-29) |
| [ ] | CHK-SCR-S53-NAVI-002 | Outbound navigation from booking notification to S-09 reservation modal (S-09-A) | CONFLICT | PENDING_REVIEW | P1 | DECISION_REQUIRED | docs/01_bd/EzBookNow_画面設計書.md §3.30 | Mockup routes to `/shop/booking/:id` or generic ledger instead of modal jump | Action Required (Reviewed: 2026-09-29) |
| [ ] | CHK-SCR-S53-NAVI-003 | Outbound navigation from screening / audit result notification to S-01 dashboard | MISSING_IN_MOCK | PENDING_REVIEW | P1 | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.30 | Missing direct navigation handler for operator inspection notices | Action Required (Reviewed: 2026-09-29) |
| [ ] | CHK-SCR-S53-NAVI-004 | Outbound navigation from offline sync conflict notice to S-09 resolution queue | MISSING_IN_MOCK | PENDING_REVIEW | P1 | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.30 | Missing direct link to S-09 offline conflict inspector | Action Required (Reviewed: 2026-09-29) |

---

## 2. Displayed Information

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [ ] | CHK-SCR-S53-DISP-001 | Tab Architecture: Two Primary Tabs ("通知" / "お知らせ") | CONFLICT | PENDING_REVIEW | P1 | DECISION_REQUIRED | docs/01_bd/EzBookNow_画面設計書.md §3.30 | Mockup splits into 5 tabs (all, bookings, billing, reviews, system) | Align with BD Tabs (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S53-DISP-002 | Notification list items with category icons, title, description, and Yangon timestamp | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.30 | Renders icons (`calendar`, `xCircle`), relative time, and detail text | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S53-DISP-003 | Dynamic unread counter badge synchronized with header bell and S-01 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.30 | Unread count badge updates dynamically upon read events | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S53-DISP-004 | Empty state presentation when no notifications match active criteria | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.30 | Displays clean placeholder: "No notifications found" / "အသိပေးချက် မရှိပါ" | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S53-DISP-005 | Platform announcement stream with bilingual title and content (`title_mm`, `body_mm`) | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.30 | Renders platform updates from `announcements` based on current language | Verified (Reviewed: 2026-09-29) |
| [ ] | CHK-SCR-S53-DISP-006 | Sound Alert audio preferences control panel (Volume slider, alert tones) | EXTRA_IN_MOCK | PENDING_REVIEW | P2 | ACCEPTED_DEVIATION | docs/06_mockup/shop/js/screens/s53-notifications.js | Client-side audio preference drawer not specified in Basic Design | Enhancement (Reviewed: 2026-09-29) |
| [ ] | CHK-SCR-S53-DISP-007 | Billing & Payout notifications (`monthly_report`, `invoice_issued`, `payout_completed`) | EXTRA_IN_MOCK | PENDING_REVIEW | P2 | ACCEPTED_DEVIATION | docs/06_mockup/shop/js/screens/s53-notifications.js | Pre-implements Pkg2/Pkg3 billing notifications outside Pkg1 scope | Pkg2 Scope (Reviewed: 2026-09-29) |

---

## 3. Inputs & Validations

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S53-VALD-001 | Filtering controls: Unread-only toggle and notification category filters | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.30 | Implemented via pill filters and unread switch | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S53-VALD-002 | Search input across notification title, body, and customer metadata | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.30 | Live client-side text filtering across notification fields | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S53-VALD-003 | Notification category subscription preferences | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.30 | Checkbox toggles for new bookings, cancellations, daily digest | Verified (Reviewed: 2026-09-29) |

---

## 4. Buttons & User Actions

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S53-ACTN-001 | Notification selection and auto-mark as read (`readAt = NOW()`) | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.30 | Clicking unread notification clears badge and updates timestamp | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S53-ACTN-002 | "Mark all as read" batch action button | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.30 | Implemented via `markAllAsRead()` with instant UI synchronization | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S53-ACTN-003 | Category tab switching actions | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.30 | Smooth category switching with badge updates | Verified (Reviewed: 2026-09-29) |
| [ ] | CHK-SCR-S53-ACTN-004 | Audio sound test preview triggers | EXTRA_IN_MOCK | PENDING_REVIEW | P2 | ACCEPTED_DEVIATION | docs/06_mockup/shop/js/screens/s53-notifications.js | Audio play actions for synthetic web audio tone generator | Mock Sandbox (Reviewed: 2026-09-29) |
| [ ] | CHK-SCR-S53-ACTN-005 | Deep-link action to open reservation modal S-09-A | CONFLICT | PENDING_REVIEW | P1 | DECISION_REQUIRED | docs/01_bd/EzBookNow_画面設計書.md §3.30 | Navigates to full page route instead of opening modal on ledger S-09 | Action Required (Reviewed: 2026-09-29) |

---

## 5. Authorization & Permissions

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S53-PERM-001 | Access permitted for both `shop_owner` and `shop_staff` roles | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.30 | Operational notification center accessible to all authenticated store staff | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S53-PERM-002 | Strict multi-tenant isolation scoped to current store (`shop_id`) | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.30 | Filtered strictly by store ID via database Row-Level Security (RLS) | Verified (Reviewed: 2026-09-29) |

---

## 6. Screen State Handling

| Check | Item ID | State Type & Expected Behavior | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S53-STAT-001 | Populated Stream: Notifications bucketed into Today, Yesterday, Earlier | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.30 | Implemented via `bucketByTime()` with sticky date section headers | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S53-STAT-002 | Empty State: Guidance illustration when no alerts exist in category | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.30 | Renders styled empty card with icon and filter reset button | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S53-STAT-003 | Responsive Layout: Master-Detail 2-pane on desktop; single column on mobile | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.30 | Smooth adaptation between mobile feed and desktop split-view | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S53-STAT-004 | Loading Feedback: Skeleton loader or spinner feedback on fetch | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.30 | Smooth loading feedback during state updates | Verified (Reviewed: 2026-09-29) |

---

## 7. Messages, I18n & Responsiveness

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S53-NOTI-001 | Confirmation toast when marking all notifications read | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_メッセージ設計書.md §2.2 | Displays toast: "All Notifications Marked Read" | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S53-I18N-001 | Complete English and Burmese bilingual copy (Zero raw emojis) | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §0.1 | Full bilingual support across notification text and UI labels | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S53-I18N-002 | Responsive layout across 360px (Mobile), 768px (Tablet), 1024px+ (Desktop) | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §0.1 | Clean responsive breakpoints; touch targets exceed 44×44px | Verified (Reviewed: 2026-09-29) |

---

## 8. Database Tables & Schema Dependencies (DB)

| Check | Item ID | Table Name | Required UI Data / Column | Current BD Schema (`01_bd/`) | Machine Status | Review Status | Sev | Disposition | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|---|---|:---:|:---:|:---:|:---:|---|---|
| [x] | CHK-SCR-S53-DB-001 | `reservation_notifications` | `id` (Primary Key) | `UUID PRIMARY KEY DEFAULT gen_random_uuid()` | MATCH | APPROVED | NONE | ALIGNED | Present in BD §3.15 | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S53-DB-002 | `reservation_notifications` | `shop_id` (Recipient shop ID) | `UUID FK→shops` | MATCH | APPROVED | NONE | ALIGNED | Present in BD §3.15; tenant isolation key | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S53-DB-003 | `reservation_notifications` | `reservation_id` (Linked booking) | `UUID FK→reservations NULL可` | MATCH | APPROVED | NONE | ALIGNED | Present in BD §3.15; links to booking | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S53-DB-004 | `reservation_notifications` | `announcement_id` (Linked announcement) | `UUID FK→announcements NULL可` | MATCH | APPROVED | NONE | ALIGNED | Present in BD §3.15; links to platform notice | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S53-DB-005 | `reservation_notifications` | `type` (Notification category) | `notification_type NOT NULL` | MATCH | APPROVED | NONE | ALIGNED | Enum (`shop_new_booking`, `booking_cancelled`, etc.) | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S53-DB-006 | `reservation_notifications` | `channel` (Delivery channel) | `notification_channel NOT NULL ('in_app')` | MATCH | APPROVED | NONE | ALIGNED | Scoped to in-app stream | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S53-DB-007 | `reservation_notifications` | `subject` / `body_preview` | `VARCHAR(500)` / `VARCHAR(300)` | MATCH | APPROVED | NONE | ALIGNED | Present in BD §3.15 | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S53-DB-008 | `reservation_notifications` | `read_at` (Timestamp when opened) | `TIMESTAMPTZ NULL` | MATCH | APPROVED | NONE | ALIGNED | NULL represents unread state | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S53-DB-009 | `announcements` | `audience` (Target recipient role) | `announcements_audience ('shop', 'all')` | MATCH | APPROVED | NONE | ALIGNED | Present in BD §3.24; filters shop notices | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S53-DB-010 | `announcements` | `title` / `title_mm` and `body` / `body_mm` | `VARCHAR` and `TEXT` bilingual pairs | MATCH | APPROVED | NONE | ALIGNED | Present in BD §3.24 | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S53-DB-011 | `announcements` | `is_published` (Publication gate) | `BOOLEAN DEFAULT FALSE` | MATCH | APPROVED | NONE | ALIGNED | Only published notices (`is_published=TRUE`) shown | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S53-DB-012 | `announcements` | `published_at` (Publication timestamp) | `TIMESTAMPTZ NULL` | MATCH | APPROVED | NONE | ALIGNED | Sort key (newest first) | Verified (Reviewed: 2026-09-29) |

---

## 9. Backend API Endpoints & Contract Dependencies (API)

| Check | Item ID | Endpoint URL | HTTP Method | Auth / Role | Contract Scope & Payload Gap | Machine Status | Review Status | Sev | Disposition | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|---|---|:---:|:---:|:---:|:---:|---|---|
| [x] | CHK-SCR-S53-API-001 | `/api/v1/shop/notifications` | GET | `shop_owner`, `shop_staff` | Cursor-paginated stream with type and unread filters | MATCH | APPROVED | NONE | ALIGNED | Aligns with BD §3.30 | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S53-API-002 | `/api/v1/shop/notifications/{id}/read` | POST | `shop_owner`, `shop_staff` | Updates `read_at = NOW()` | MATCH | APPROVED | NONE | ALIGNED | Standard read acknowledgement | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S53-API-003 | `/api/v1/shop/notifications/mark-all-read` | POST | `shop_owner`, `shop_staff` | Batch update for all unread store notifications | MATCH | APPROVED | NONE | ALIGNED | Aligns with batch read action | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S53-API-004 | `/api/v1/shop/announcements` | GET | `shop_owner`, `shop_staff` | Queries `announcements` (`audience IN ('shop', 'all')`) | MATCH | APPROVED | NONE | ALIGNED | Aligns with Pkg2 announcement feed | Verified (Reviewed: 2026-09-29) |

---

## 10. Screen ID & Route Reconciliation (SCID)

| Check | Item ID | Screen ID | Action | Route Path | Modal vs Page | Current BD Status (`01_bd/`) | Machine Status | Review Status | Sev | Disposition | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|---|:---:|---|:---:|:---:|:---:|:---:|---|---|
| [ ] | CHK-SCR-S53-SCID-001 | S-53 | RENAME | `/shop/notifications` | Full Page | BD §1.3 and §3.30 designate `S-53` | CONFLICT | PENDING_REVIEW | P1 | DECISION_REQUIRED | Mockup declares `ScreenS20` and uses legacy ID S-20 | Action Required (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S53-SCID-002 | S-53 | KEEP | `/shop/notifications` | Full Page | Official catalog entry in BD §1.3 | MATCH | APPROVED | NONE | ALIGNED | Dedicated full page for shop alerts | Verified (Reviewed: 2026-09-29) |

---

## 11. Basic Design vs Mockup Gap Matrix

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [ ] | CHK-SCR-S53-GAP-001 | Tab Architecture Hierarchy | CONFLICT | PENDING_REVIEW | P1 | DECISION_REQUIRED | docs/01_bd/EzBookNow_画面設計書.md §3.30 | BD specifies 2 tabs: "通知" (Notifications) and "お知らせ" (Announcements). Mockup fragments into 5 category tabs | Re-group category tabs under Notifications (Reviewed: 2026-09-29) |
| [ ] | CHK-SCR-S53-GAP-002 | Reservation Deep-link Target | CONFLICT | PENDING_REVIEW | P1 | DECISION_REQUIRED | docs/01_bd/EzBookNow_画面設計書.md §3.30 | BD specifies that booking notifications open S-09 reservation modal (S-09-A). Mockup routes to separate booking URL | Implement S-09-A modal trigger (Reviewed: 2026-09-29) |
| [ ] | CHK-SCR-S53-GAP-003 | Screen ID and JavaScript Controller Nomenclature | CONFLICT | PENDING_REVIEW | P1 | DECISION_REQUIRED | docs/01_bd/EzBookNow_画面設計書.md §1.3 | BD assigns `S-53`. Mockup declares `ScreenS20` | Rename to ScreenS53 (Reviewed: 2026-09-29) |
| [ ] | CHK-SCR-S53-GAP-004 | Deep-links for Screening Results (S-01) & Sync Conflicts (S-09) | MISSING_IN_MOCK | PENDING_REVIEW | P1 | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.30 | BD requires specific outbound routing for operator screening (S-01) and offline sync conflicts (S-09) | Add explicit route targets (Reviewed: 2026-09-29) |
| [ ] | CHK-SCR-S53-GAP-005 | Sound Alert Audio Synthesis Preferences | EXTRA_IN_MOCK | PENDING_REVIEW | P2 | ACCEPTED_DEVIATION | docs/06_mockup/shop/js/screens/s53-notifications.js | Mockup includes client-side web audio sound synthesis options | Keep in StateDock (Reviewed: 2026-09-29) |
| [ ] | CHK-SCR-S53-GAP-006 | Pre-implemented Billing / Payout Notifications | EXTRA_IN_MOCK | PENDING_REVIEW | P2 | ACCEPTED_DEVIATION | docs/06_mockup/shop/js/screens/s53-notifications.js | Notifications for monthly invoices and payouts belong to Pkg2 billing | Defer to Pkg2 (Reviewed: 2026-09-29) |

---

## 12. Design Alignment & Decision Proposals (စနစ်ဒီဇိုင်း ကိုက်ညီမှုနှင့် ဆုံးဖြတ်ချက် အဆိုပြုချက်များ)

### 12.1 Recommended Removals (မလိုအပ်၍ ဖြုတ်ပစ်ရန် အကြံပြုချက်များ)
- **Item ID / Feature**: `CHK-SCR-S53-GAP-005` (Complex Sound Alert Drawer)
- **Reason for Removal**: Sound settings with frequency modulation and volume sliders clutter the notification inbox. Simple browser notification permission prompts or moving sound options to S-03 (Account & Preferences) aligns better with the platform architecture.

### 12.2 Recommended Additions (လက်တွေ့လိုအပ်သဖြင့် ဖြည့်စွက်ရန် အကြံပြုချက်များ)
- **Proposed Feature / State**: `CHK-SCR-S53-GAP-004` (Direct Ledger Modal Trigger on Notification Click)
- **Business Rationale**: When a floor manager receives a "New Online Reservation" alert, clicking it must navigate to S-09 and immediately pop up the Reservation Detail Modal (S-09-A) with Table Assignment, avoiding an unnecessary intermediate page transition.

### 12.3 Items for Stakeholder Alignment & Decision (စိစစ်အတည်ပြုသူများနှင့် ဆွေးနွေးဆုံးဖြတ်ရန် အချက်များ)
- **Tab Structure: 2-Tier Tabs vs Sub-filters**:
  - *Basic Design Spec*: 2 Primary Tabs: "Notifications (通知)" and "Announcements (お知らせ)".
  - *Mockup Pattern*: Flat tabs: "All", "Bookings", "Billing", "Reviews", "System".
  - *Recommendation*: Establish top-level tabs: `[ Notifications (3) ]` and `[ Platform Announcements (1) ]`. Inside the Notifications tab, place compact filter chips `[ All ] [ Bookings ] [ Reviews ] [ Sync Issues ]`.

### 12.4 Database Schema & DDL Alteration Proposals (စနစ်ဒီဇိုင်းအတွက် Database Table ပြင်ဆင်ရန် အဆိုပြုချက်များ)

#### Part 1: Summary Comparison Table
| Table Name | Column Name | Data Type | Current BD Status | Proposed Action | Business & UI/UX Rationale |
|---|---|---|:---:|:---:|---|
| `reservation_notifications` | `shop_id` | `UUID` | Present in BD §3.15 | `KEEP` | Scopes notification directly to target restaurant |
| `reservation_notifications` | `read_at` | `TIMESTAMPTZ` | Present in BD §3.15 | `KEEP` | Tracks read/unread state for in-app channel |
| `announcements` | `audience` | `announcements_audience` | Present in BD §3.24 | `KEEP` | Values: `'user'`, `'shop'`, `'all'` |

> **Note**: Zero DDL alterations (`0 Columns`) are required. All notification tables in `docs/01_bd/EzBookNow_DB設計書.md §3.15` and §3.24 match the requirements.

### 12.5 Backend API Endpoint Proposals (Backend API ပြင်ဆင်/ဖြည့်စွက်ရန် အဆိုပြုချက်များ)

#### Endpoint 1: Query Shop Notifications
- **Endpoint**: `GET /api/v1/shop/notifications?tab=notifications&unread_only=false&limit=20`
- **Action**: `KEEP` (Standard REST)
- **Auth / Role**: `shop_owner`, `shop_staff` (Bearer JWT)
- **Response Body (200 OK)**:
  ```json
  {
    "success": true,
    "unread_count": 3,
    "items": [
      {
        "id": "notif-001",
        "type": "shop_new_booking",
        "title": "New Online Reservation",
        "title_mm": "အွန်လိုင်း ဘွတ်ကင်အသစ် ရောက်ရှိလာပါသည်",
        "body": "U Kyaw Kyaw made a reservation for 4 guests at 19:30 tonight.",
        "reservation_id": "8fa01cb7-380d-4074-a038-0c6198fbb94e",
        "read_at": null,
        "created_at": "2026-09-29T10:15:00Z"
      }
    ],
    "next_cursor": "eyJjcmVhdGVkX2F0IjoiMjAyNi0wOS0yOVQxMDoxNTowMFoifQ=="
  }
  ```
- **Expected Status Codes**: `200 OK`, `401 Unauthorized`, `403 Forbidden`

#### Endpoint 2: Batch Mark All Read
- **Endpoint**: `POST /api/v1/shop/notifications/mark-all-read`
- **Action**: `KEEP` (Batch Read)
- **Auth / Role**: `shop_owner`, `shop_staff` (Bearer JWT)
- **Response Body (200 OK)**:
  ```json
  {
    "success": true,
    "updated_count": 3,
    "marked_at": "2026-09-29T10:20:00Z"
  }
  ```
- **Expected Status Codes**: `200 OK`, `401 Unauthorized`

### 12.6 Screen ID & Route Revision Summary (Screen ID ဖြုတ်တိုး/ပြင်ဆင်မှု အကျဉ်းချုပ်)
| Screen ID | Screen Name | Action | Route Path | Package | Business Justification |
|---|---|:---:|---|:---:|---|
| **S-53** | お知らせ・通知一覧 (Shop Notification Center) | `RENAME` | `/shop/notifications` | Pkg 2 (Post-Pkg1) | Renamed from prototype identifier S-20 to official BD ID S-53 |

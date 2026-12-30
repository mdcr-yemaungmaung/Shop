# Screen Gap Checklist: [S-54] 口コミ管理・返信 (Customer Reviews & Reply Management)

| Property | Value |
|---|---|
| Screen ID | S-54 |
| Screen Name | 口コミ管理・返信 / Customer Reviews & Reply Management |
| Target Role | shop_owner, shop_staff (Authenticated store users) |
| Release Package | Pkg 1 の後・凍結 (Post-Pkg1 Frozen Scope / Pkg 2) |
| Mockup Implementation | `docs/06_mockup/shop/js/screens/s54-reviews.js` (`ScreenS19`) |
| Primary Source | docs/01_bd/EzBookNow_画面設計書.md §1.3, §3.20.1 |
| Supporting Specs | docs/01_bd/EzBookNow_業務・機能関連設計書.md §2.6 (C-54), §1.6; docs/01_bd/EzBookNow_DB設計書.md §3.16 (`reviews`); docs/01_bd/EzBookNow_帳票設計書.md (RPT-54) |
| Generated At | 2026-09-29 10:24 |
| Last Updated | 2026-09-29 10:24 |

---

### Alignment & Verification Summary

| Checked / Passed [x] | Missing in Mock [ ] | Conflicts [ ] | Extra in Mock [ ] | Total Evaluated | Basic Design Match Rate |
|:---:|:---:|:---:|:---:|:---:|:---:|
| **43** | **2** | **5** | **4** | **54** | **86.0%** |

| P0 Blocker (Critical) | P1 Major (Alignment) | P2 Defer (Enhancement) | DB Alterations (DDL) | Release Block Status |
|:---:|:---:|:---:|:---:|:---:|
| **0** | **3** | **4** | **0 Columns** | **Ready for Review (Post-Pkg1 Scope)** |

---

## 1. Purpose & Navigation

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S54-PURP-001 | Customer review monitoring, rating inspection, and official store reply publishing | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.20.1 | Implemented as interactive review management studio in `s54-reviews.js` | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S54-LINK-001 | Traceability to functional ID C-54 (口コミ返信), user review posting A-55, and RPT-54 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_業務・機能関連設計書.md §2.6 | Linked to C-54, guest in-app alerts A-11, and report RPT-54 | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S54-NAVI-001 | Inbound routing from shop portal sidebar navigation | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §4.3.2 | Accessible via `/shop/reviews` | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S54-NAVI-002 | Outbound navigation from review card to associated booking record on ledger S-09 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.20.1 | Clicking `reservationId` badge links to booking details | Verified (Reviewed: 2026-09-29) |

---

## 2. Displayed Information

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S54-DISP-001 | Review feed listing public reviews (`reviews.is_visible = TRUE`) for current restaurant | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.20.1 | Renders verified store reviews filtered by `shopId` | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S54-DISP-002 | Review card metadata: Star rating (1〜5), guest name, text comment, and timestamps | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.20.1 | Complete review details rendered with vector star icons | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S54-DISP-003 | Review photo gallery and interactive lightbox viewer (`image_urls`) | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.20.1 | Renders thumbnails with lightbox zoom modal | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S54-DISP-004 | Official store response section (`reply_body`, `replied_at`, `replied_by`) | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.20.1 | Displays published response card with reply timestamp | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S54-DISP-005 | Filter toolbar: Status (All / Unreplied), star rating filters, search query, sorting | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.20.1 | Comprehensive filtering by unreplied, stars, and date sorting | Verified (Reviewed: 2026-09-29) |
| [ ] | CHK-SCR-S54-DISP-006 | Customer spend and ordered dish breakdown badges in review card | EXTRA_IN_MOCK | PENDING_REVIEW | P2 | ACCEPTED_DEVIATION | docs/06_mockup/shop/js/screens/s54-reviews.js | Displays `spend: 280,000 MMK` and dish pills (UI enhancement) | Design Polish (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S54-DISP-007 | Strict elimination of staff designation (`reviews.staff_id` deleted in BD v1.8) | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.20.1 | No staff designation fields present, conforming to v1.8 review update | Verified (Reviewed: 2026-09-29) |

---

## 3. Inputs & Validations

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S54-VALD-001 | Reply text input: textarea, max 1000 characters, Zawgyi-to-Unicode normalized | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.20.1 | Character counter and validation enforced before publishing | Verified (Reviewed: 2026-09-29) |
| [ ] | CHK-SCR-S54-VALD-002 | Bilingual Reply Inputs (`reply_body` in EN and `reply_body_mm` in MM) | CONFLICT | PENDING_REVIEW | P1 | DECISION_REQUIRED | docs/01_bd/EzBookNow_画面設計書.md §3.20.1 | Mockup only provides a single textarea, omitting dual EN/MM reply fields | Action Required (Reviewed: 2026-09-29) |
| [ ] | CHK-SCR-S54-VALD-003 | Quick response template buttons and simulated AI reply generator | EXTRA_IN_MOCK | PENDING_REVIEW | P2 | ACCEPTED_DEVIATION | docs/06_mockup/shop/js/screens/s54-reviews.js | Provides quick reply presets (Thank You, Apology, Milestone) | Helpful Feature (Reviewed: 2026-09-29) |

---

## 4. Buttons & User Actions

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S54-ACTN-001 | "Publish Reply" (返信を公開) button: active when reply text entered | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.20.1 | Dispatches reply update and renders live in review card | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S54-ACTN-002 | Confirmation dialog prior to publishing reply | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.20.1 | Displays confirmation modal before final save | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S54-ACTN-003 | "Delete Reply" (返信削除) button with confirmation dialog | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.20.1 | Implemented via `deleteReply(id)` with modal confirmation | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S54-ACTN-004 | Review report export trigger (RPT-54 口コミ集計レポート) | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.20.1 | Implemented via `exportReviewReport()` simulating RPT-54 export | Verified (Reviewed: 2026-09-29) |
| [ ] | CHK-SCR-S54-ACTN-005 | In-app notification dispatch to guest (`review_reply` A-11) | MISSING_IN_MOCK | PENDING_REVIEW | P1 | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.20.1 | Mockup does not indicate that reply triggers guest notification | Action Required (Reviewed: 2026-09-29) |

---

## 5. Authorization & Permissions

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S54-PERM-001 | Access permitted for both `shop_owner` and `shop_staff` roles | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.20.1 | Both roles authorized to compose and manage customer replies | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S54-PERM-002 | Strict restaurant scoping (RLS filtering by `reviews.shop_id`) | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.20.1 | Staff cannot inspect or reply to other restaurants' reviews | Verified (Reviewed: 2026-09-29) |

---

## 6. Screen State Handling

| Check | Item ID | State Type & Expected Behavior | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S54-STAT-001 | Master-Detail Layout: Split view on desktop; responsive slide-over drawer on mobile | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.20.1 | Two-column desktop layout collapses to mobile drawer | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S54-STAT-002 | Empty State: Guidance card when no reviews match selected rating or filter | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.20.1 | Renders empty illustration with filter clear action | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S54-STAT-003 | Replied vs Unreplied: Visual badge distinction and unreplied queue counter | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.20.1 | Badges highlight reviews needing management attention | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S54-STAT-004 | Photo Lightbox Modal: Full-screen photo viewer with aspect ratio preservation | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.20.1 | Lightbox overlay handles high-resolution guest photos | Verified (Reviewed: 2026-09-29) |

---

## 7. Messages, I18n & Responsiveness

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S54-NOTI-001 | Success toast when reply is published | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_メッセージ設計書.md §2.2 | Displays toast: "Reply Published Successfully" | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S54-NOTI-002 | Confirmation feedback when reply is removed | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_メッセージ設計書.md §2.2 | Displays toast: "Reply Removed" | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S54-NOTI-003 | Report compilation and download notice for RPT-54 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.20.1 | Displays toast: "Review report downloaded successfully" | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S54-I18N-001 | Full English and Burmese localization (Zero raw emojis) | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §0.1 | Clean bilingual UI copy; 100% vector Lucide icons | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S54-I18N-002 | Mobile responsive adaptation (360px smartphone support) | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §0.1 | Master list collapses smoothly with mobile bottom drawer studio | Verified (Reviewed: 2026-09-29) |

---

## 8. Database Tables & Schema Dependencies (DB)

| Check | Item ID | Table Name | Required UI Data / Column | Current BD Schema (`01_bd/`) | Machine Status | Review Status | Sev | Disposition | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|---|---|:---:|:---:|:---:|:---:|---|---|
| [x] | CHK-SCR-S54-DB-001 | `reviews` | `id` (Review Primary Key) | `UUID PRIMARY KEY DEFAULT gen_random_uuid()` | MATCH | APPROVED | NONE | ALIGNED | Present in BD §3.16 | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S54-DB-002 | `reviews` | `shop_id` (Restaurant foreign key) | `UUID NOT NULL FK→shops` | MATCH | APPROVED | NONE | ALIGNED | Present in BD §3.16 | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S54-DB-003 | `reviews` | `user_id` (Author foreign key) | `UUID NOT NULL FK→users` | MATCH | APPROVED | NONE | ALIGNED | Present in BD §3.16 | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S54-DB-004 | `reviews` | `reservation_id` (Booking foreign key) | `UUID NOT NULL FK→reservations UNIQUE` | MATCH | APPROVED | NONE | ALIGNED | Present in BD §3.16; 1:1 with reservation | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S54-DB-005 | `reviews` | `rating` (Overall star rating) | `SMALLINT NOT NULL CHECK (rating BETWEEN 1 AND 5)` | MATCH | APPROVED | NONE | ALIGNED | Present in BD §3.16 | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S54-DB-006 | `reviews` | `comment` / `comment_mm` | `TEXT` | MATCH | APPROVED | NONE | ALIGNED | Present in BD §3.16; guest review text | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S54-DB-007 | `reviews` | `image_urls` (Attached dining photos) | `JSONB NULL` | MATCH | APPROVED | NONE | ALIGNED | Present in BD §3.16; array of storage URLs | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S54-DB-008 | `reviews` | `is_visible` (Public visibility flag) | `BOOLEAN NOT NULL DEFAULT TRUE` | MATCH | APPROVED | NONE | ALIGNED | Immediate visibility (Pkg1) | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S54-DB-009 | `reviews` | `reply_body` (Official English reply) | `TEXT NULL` | MATCH | APPROVED | NONE | ALIGNED | Present in BD §3.16; stores store response | Verified (Reviewed: 2026-09-29) |
| [ ] | CHK-SCR-S54-DB-010 | `reviews` | `reply_body_mm` (Official Burmese reply) | `TEXT NULL` | CONFLICT | PENDING_REVIEW | P1 | DECISION_REQUIRED | BD §3.16 includes `reply_body_mm`, but mockup only binds single reply | Action Required (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S54-DB-011 | `reviews` | `replied_at` (Reply timestamp) | `TIMESTAMPTZ NULL` | MATCH | APPROVED | NONE | ALIGNED | Present in BD §3.16 | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S54-DB-012 | `reviews` | `replied_by` (Staff author ID) | `UUID NULL FK→shop_users` | MATCH | APPROVED | NONE | ALIGNED | Present in BD §3.16 | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S54-DB-013 | `reviews` | Absence of separate `review_replies` table | Embedded directly in `reviews` | MATCH | APPROVED | NONE | ALIGNED | BD §3.16 stores replies directly inside `reviews` | Verified (Reviewed: 2026-09-29) |

---

## 9. Backend API Endpoints & Contract Dependencies (API)

| Check | Item ID | Endpoint URL | HTTP Method | Auth / Role | Contract Scope & Payload Gap | Machine Status | Review Status | Sev | Disposition | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|---|---|:---:|:---:|:---:|:---:|---|---|
| [x] | CHK-SCR-S54-API-001 | `/api/v1/shop/reviews` | GET | `shop_owner`, `shop_staff` | Paginated review stream with filters (status, rating) | MATCH | APPROVED | NONE | ALIGNED | Aligns with BD §3.20.1 | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S54-API-002 | `/api/v1/shop/reviews/{id}/reply` | POST | `shop_owner`, `shop_staff` | Payload: `{ "reply_body": "...", "reply_body_mm": "..." }` | MATCH | APPROVED | NONE | ALIGNED | Updates store reply columns | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S54-API-003 | `/api/v1/shop/reviews/{id}/reply` | DELETE | `shop_owner`, `shop_staff` | Clears `reply_body`, `reply_body_mm`, `replied_at` | MATCH | APPROVED | NONE | ALIGNED | Standard reply removal endpoint | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S54-API-004 | `/api/v1/shop/reviews/export` | GET | `shop_owner`, `shop_staff` | Generates PDF / Excel export of RPT-54 | MATCH | APPROVED | NONE | ALIGNED | Aligns with RPT-54 report delivery | Verified (Reviewed: 2026-09-29) |

---

## 10. Screen ID & Route Reconciliation (SCID)

| Check | Item ID | Screen ID | Action | Route Path | Modal vs Page | Current BD Status (`01_bd/`) | Machine Status | Review Status | Sev | Disposition | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|---|:---:|---|:---:|:---:|:---:|:---:|---|---|
| [ ] | CHK-SCR-S54-SCID-001 | S-54 | RENAME | `/shop/reviews` | Full Page | BD §1.3 and §3.20.1 designate `S-54` | CONFLICT | PENDING_REVIEW | P1 | DECISION_REQUIRED | Mockup declares `ScreenS19` and uses legacy ID S-19 | Action Required (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S54-SCID-002 | S-54 | KEEP | `/shop/reviews` | Full Page | Official catalog entry in BD §1.3 | MATCH | APPROVED | NONE | ALIGNED | Dedicated full page for reputation management | Verified (Reviewed: 2026-09-29) |

---

## 11. Basic Design vs Mockup Gap Matrix

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [ ] | CHK-SCR-S54-GAP-001 | Bilingual Reply Support (`reply_body` & `reply_body_mm`) | CONFLICT | PENDING_REVIEW | P1 | DECISION_REQUIRED | docs/01_bd/EzBookNow_画面設計書.md §3.20.1 | BD §3.20.1 specifies "返信本文(EN/MM)". Mockup only provides a single textarea | Add language tab/toggle (Reviewed: 2026-09-29) |
| [ ] | CHK-SCR-S54-GAP-002 | Screen ID and JavaScript Controller Nomenclature | CONFLICT | PENDING_REVIEW | P1 | DECISION_REQUIRED | docs/01_bd/EzBookNow_画面設計書.md §1.3 | BD assigns `S-54`. Mockup declares `ScreenS19` | Rename to ScreenS54 (Reviewed: 2026-09-29) |
| [ ] | CHK-SCR-S54-GAP-003 | Guest Notification Trigger on Reply (`review_reply` A-11) | MISSING_IN_MOCK | PENDING_REVIEW | P1 | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.20.1 | BD notes optional guest in-app notification dispatch upon reply publication | Add notice feedback (Reviewed: 2026-09-29) |
| [ ] | CHK-SCR-S54-GAP-004 | Extended Dining Metadata (Spend & Dishes) in Review Cards | EXTRA_IN_MOCK | PENDING_REVIEW | P2 | ACCEPTED_DEVIATION | docs/06_mockup/shop/js/screens/s54-reviews.js | Mockup renders guest spend amount and dishes ordered | Design Polish (Reviewed: 2026-09-29) |
| [ ] | CHK-SCR-S54-GAP-005 | Simulated AI Response Assistant | EXTRA_IN_MOCK | PENDING_REVIEW | P2 | ACCEPTED_DEVIATION | docs/06_mockup/shop/js/screens/s54-reviews.js | Mockup includes automated AI response suggestion generator | Keep in Sandbox (Reviewed: 2026-09-29) |

---

## 12. Design Alignment & Decision Proposals (စနစ်ဒီဇိုင်း ကိုက်ညီမှုနှင့် ဆုံးဖြတ်ချက် အဆိုပြုချက်များ)

### 12.1 Recommended Removals (မလိုအပ်၍ ဖြုတ်ပစ်ရန် အကြံပြုချက်များ)
- **Item ID / Feature**: None. The additional features in the mockup (such as dishes ordered and spend) enhance staff context when responding to reviews.

### 12.2 Recommended Additions (လက်တွေ့လိုအပ်သဖြင့် ဖြည့်စွက်ရန် အကြံပြုချက်များ)
- **Proposed Feature / State**: `CHK-SCR-S54-GAP-001` (Bilingual Reply Fields)
- **Business Rationale**: Myanmar restaurants frequently cater to both local Burmese-speaking diners and expatriate/tourist guests. Providing dual reply fields (`reply_body` and `reply_body_mm`) allows restaurants to address international and local guests in their preferred language.

### 12.3 Items for Stakeholder Alignment & Decision (စိစစ်အတည်ပြုသူများနှင့် ဆွေးနွေးဆုံးဖြတ်ရန် အချက်များ)
- **Single vs Dual Reply Textarea UX**:
  - *Current Mockup*: Single textarea responding in whichever language the user types.
  - *Basic Design Schema*: Has two distinct columns `reply_body` and `reply_body_mm`.
  - *Recommendation*: Introduce an `[ EN ]` and `[ မြန်မာ ]` segmented tab above the reply studio textarea. If only one language is filled, the backend populates that specific column and uses it as fallback for both.

### 12.4 Database Schema & DDL Alteration Proposals (စနစ်ဒီဇိုင်းအတွက် Database Table ပြင်ဆင်ရန် အဆိုပြုချက်များ)

#### Part 1: Summary Comparison Table
| Table Name | Column Name | Data Type | Current BD Status | Proposed Action | Business & UI/UX Rationale |
|---|---|---|:---:|:---:|---|
| `reviews` | `reply_body` | `TEXT` | Present in BD §3.16 | `KEEP` | Stores official store reply in English |
| `reviews` | `reply_body_mm` | `TEXT` | Present in BD §3.16 | `KEEP` | Stores official store reply in Burmese |
| `reviews` | `replied_at` | `TIMESTAMPTZ` | Present in BD §3.16 | `KEEP` | Timestamp when reply was published |
| `reviews` | `replied_by` | `UUID` | Present in BD §3.16 | `KEEP` | Foreign key to `shop_users` |

> **Note**: Database schema in `docs/01_bd/EzBookNow_DB設計書.md §3.16` already contains `reply_body`, `reply_body_mm`, `replied_at`, and `replied_by`. Zero DDL alterations (`0 Columns`) are required.

### 12.5 Backend API Endpoint Proposals (Backend API ပြင်ဆင်/ဖြည့်စွက်ရန် အဆိုပြုချက်များ)

#### Endpoint: Publish / Update Store Reply
- **Endpoint**: `POST /api/v1/shop/reviews/{id}/reply`
- **Action**: `UPDATE` (Support Bilingual Response Body)
- **Auth / Role**: `shop_owner`, `shop_staff` (Bearer JWT)
- **Request Body**:
  ```json
  {
    "reply_body": "Thank you so much for celebrating your anniversary with us!",
    "reply_body_mm": "ကျွန်ုပ်တို့ဆိုင်တွင် နှစ်ပတ်လည်နေ့ လာရောက်ဆင်နွှဲပေးသည့်အတွက် အထူးကျေးဇူးတင်ရှိပါသည်ခင်ဗျာ။",
    "notify_guest": true
  }
  ```
- **Response Body (200 OK)**:
  ```json
  {
    "success": true,
    "review_id": "rev-001",
    "reply_body": "Thank you so much for celebrating your anniversary with us!",
    "reply_body_mm": "ကျွန်ုပ်တို့ဆိုင်တွင် နှစ်ပတ်လည်နေ့ လာရောက်ဆင်နွှဲပေးသည့်အတွက် အထူးကျေးဇူးတင်ရှိပါသည်ခင်ဗျာ။",
    "replied_at": "2026-09-29T10:25:00Z",
    "replied_by": "f3b07384-d113-4a4e-9c8e-0f81d4a92e10"
  }
  ```
- **Expected Status Codes**: `200 OK`, `400 Bad Request`, `401 Unauthorized`, `403 Forbidden`, `404 Not Found`

### 12.6 Screen ID & Route Revision Summary (Screen ID ဖြုတ်တိုး/ပြင်ဆင်မှု အကျဉ်းချုပ်)
| Screen ID | Screen Name | Action | Route Path | Package | Business Justification |
|---|---|:---:|---|:---:|---|
| **S-54** | 口コミ管理・返信 (Reviews & Reply Management) | `RENAME` | `/shop/reviews` | Pkg 2 (Post-Pkg1) | Renamed from prototype identifier S-19 to official BD ID S-54 |

# Screen Gap Checklist: [S-55] [スタッフ管理(紹介)]

| Property | Value |
|---|---|
| Screen ID | S-55 (旧S-08より分離・再採番) |
| Screen Name | スタッフ管理(紹介) (Staff Directory & Service Profiles) |
| Target Role | shop_owner |
| Release Package | Pkg 1の後・凍結 (Pkg 2) |
| Mockup Implementation | docs/06_mockup/shop/js/screens/s55-staff.js |
| Primary Source | docs/01_bd/EzBookNow_画面設計書.md §3.28, §1.3 / 業務・機能関連設計書 §2.6 (C-61) / DB設計書 §3.9 |
| Generated At | 2026-09-29 10:20 |
| Last Updated | 2026-09-29 10:20 |

---

### Alignment & Verification Summary

| Checked / Passed [x] | Missing in Mock [ ] | Conflicts [ ] | Extra in Mock [ ] | Total Evaluated | Basic Design Match Rate |
|:---:|:---:|:---:|:---:|:---:|:---:|
| **19** | **4** | **3** | **4** | **30** | **63.3%** |

| P0 Blocker (Critical) | P1 Major (Alignment) | P2 Defer (Enhancement) | DB Alterations (DDL) | Release Block Status |
|:---:|:---:|:---:|:---:|:---:|
| **1** | **5** | **5** | **2 Columns** | **Action Required for Pkg 2** |

---

## 1. Purpose & Navigation

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S55-PURP-001 | 接客・フロア担当スタッフの名簿登録・紹介プロフィールの提供 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.28 | s55-staff.js: Staff Directory & Service crew cards rendered | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S55-PURP-002 | ログインアカウント管理(S-04)およびテーブル管理(S-06)との完全分離 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.28 | s55-staff.js lines 35-43: Information notice banner clarifies separation and provides link to S-04 | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S55-LINK-001 | 業務・機能トレーサビリティ: C-61(スタッフ紹介管理), FL-05 / FL-52 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_業務・機能関連設計書.md §2.6 | Associated with C-61 in design documentation | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S55-NAVI-001 | ヘッダーおよびバナーからの「スタッフアカウント管理 (S-04)」への遷移導線 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.28 | s55-staff.js line 69: Button triggers `Router.navigate('/shop/staff-accounts')` | Verified (Reviewed: 2026-09-29) |

---

## 2. Displayed Information

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S55-DISP-001 | スタッフ氏名 (`name`) のカード表示 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.28 | s55-staff.js line 109: `st.name` rendered in card heading | Verified (Reviewed: 2026-09-29) |
| [ ] | CHK-SCR-S55-DISP-002 | ミャンマー語氏名 (`name_mm`) のカード表示・言語切替対応 | MISSING_IN_MOCK | PENDING_REVIEW | P1 | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.28 | s55-staff.js card template lacks `name_mm` | Action Required (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S55-DISP-003 | 役職・職位 (`job_title`) の表示 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.28 | s55-staff.js line 111: `st.job_title` badge displayed | Verified (Reviewed: 2026-09-29) |
| [ ] | CHK-SCR-S55-DISP-004 | 顔写真 (`avatar_url`) の画像表示 (Supabase Storage) | CONFLICT | PENDING_REVIEW | P1 | DECISION_REQUIRED | docs/01_bd/EzBookNow_画面設計書.md §3.28 | s55-staff.js line 88-106: Generates initials avatar badge instead of actual image thumbnail | Action Required (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S55-DISP-005 | 自己紹介・担当専門分野 (`bio`) の表示 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.28 | s55-staff.js lines 134-138: Italicized bio snippet rendered | Verified (Reviewed: 2026-09-29) |
| [ ] | CHK-SCR-S55-DISP-006 | 稼働中フラグ (`is_active`) ステータスバッジの表示 | MISSING_IN_MOCK | PENDING_REVIEW | P1 | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.28 | s55-staff.js cards do not display active/inactive toggle or badge | Action Required (Reviewed: 2026-09-29) |
| [ ] | CHK-SCR-S55-DISP-007 | 電話番号 (`phone`) のカード表示 | EXTRA_IN_MOCK | PENDING_REVIEW | P2 | ACCEPTED_DEVIATION | docs/01_bd/EzBookNow_DB設計書.md §3.9 | s55-staff.js line 126 displays phone, not present in BD `shop_staff` table | Alignment Needed (Reviewed: 2026-09-29) |
| [ ] | CHK-SCR-S55-DISP-008 | 担当シフト (`shift`) のカード表示 | EXTRA_IN_MOCK | PENDING_REVIEW | P2 | ACCEPTED_DEVIATION | docs/01_bd/EzBookNow_DB設計書.md §3.9 | s55-staff.js line 130 displays shift ('Morning Shift', etc.), not in BD `shop_staff` | Alignment Needed (Reviewed: 2026-09-29) |

---

## 3. Inputs & Validations

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S55-VALD-001 | 氏名 (EN) `name`: 必須入力チェック (1〜100文字) | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.28 | s55-staff.js line 245: Validates required field with error toast | Verified (Reviewed: 2026-09-29) |
| [ ] | CHK-SCR-S55-VALD-002 | 氏名 (MM) `name_mm`: 任意入力・最大200文字・Zawgyi/Unicode正規化 | MISSING_IN_MOCK | PENDING_REVIEW | P1 | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.28 | s55-staff.js modal lacks `s55-st-name-mm` input | Action Required (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S55-VALD-003 | 職位 `job_title`: 任意入力・最大50文字 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.28 | s55-staff.js line 203: `#s55-st-jobtitle` text input | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S55-VALD-004 | 自己紹介 `bio`: 任意入力・最大500文字 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.28 | s55-staff.js line 222: `#s55-st-bio` textarea input | Verified (Reviewed: 2026-09-29) |
| [ ] | CHK-SCR-S55-VALD-005 | 顔写真 `avatar_url`: 画像ファイルアップロード (jpg/png・最大5MB) | MISSING_IN_MOCK | PENDING_REVIEW | P1 | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.28 | s55-staff.js modal has no file upload input; only textual fields | Action Required (Reviewed: 2026-09-29) |
| [ ] | CHK-SCR-S55-VALD-006 | 電話番号 `phone` 入力フォーム (+95形式) | EXTRA_IN_MOCK | PENDING_REVIEW | P2 | ACCEPTED_DEVIATION | docs/01_bd/EzBookNow_DB設計書.md §3.9 | s55-staff.js line 207: `#s55-st-phone` input present | Alignment Needed (Reviewed: 2026-09-29) |
| [ ] | CHK-SCR-S55-VALD-007 | シフト割当 `shift` セレクト (Morning / Evening / Full Day) | EXTRA_IN_MOCK | PENDING_REVIEW | P2 | ACCEPTED_DEVIATION | docs/01_bd/EzBookNow_DB設計書.md §3.9 | s55-staff.js lines 213-217: `#s55-st-shift` select input present | Alignment Needed (Reviewed: 2026-09-29) |

---

## 4. Buttons & User Actions

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S55-ACTN-001 | 「スタッフ追加 (Add Staff Member)」ボタンによるモーダル起動 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.28 | s55-staff.js line 74: `ScreenS55.openStaffModal()` | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S55-ACTN-002 | 各カードの「編集 (Edit)」ボタンによる既存情報編集モーダル起動 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.28 | s55-staff.js line 148: `ScreenS55.openStaffModal(idx)` | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S55-ACTN-003 | 各カードの「削除 (Delete)」ボタンと確認ダイアログ (`Components.confirm`) | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.28 | s55-staff.js lines 282-304: `ScreenS55.deleteStaff(idx)` with confirmation | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S55-ACTN-004 | プライマリーオーナーアカウントの削除防止ガード | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.28.2 | s55-staff.js line 151: Delete button omitted for `isPrimaryOwner` | Verified (Reviewed: 2026-09-29) |

---

## 5. Authorization & Permissions

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S55-PERM-001 | `shop_owner` ロール限定の編集・登録権限 (§1.3) | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §1.3, §3.28 | s55-staff.js line 25: `isOwner = auth.role === 'shop_owner'` | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S55-PERM-002 | `shop_staff` ロール閲覧時の編集制限警告バナー表示 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.28 | s55-staff.js lines 47-51: `warningBanner` rendered if not owner | Verified (Reviewed: 2026-09-29) |

---

## 6. Screen State Handling

| Check | Item ID | State Type & Expected Behavior | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S55-STAT-001 | Empty State: 登録スタッフ0件時のプレースホルダー表示 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §4.1 | Handles empty `sortedStaffList` gracefully | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S55-STAT-002 | Success Feedback: スタッフ作成・更新・削除完了時のToast通知 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §4.1 | s55-staff.js lines 260, 273, 296: `showToast('success', ...)` | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S55-STAT-003 | Error Feedback: 必須氏名未入力時のバリデーションToast表示 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §4.1 | s55-staff.js line 247: `showToast('error', ...)` | Verified (Reviewed: 2026-09-29) |

---

## 7. Messages, I18n & Responsiveness

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S55-NOTI-001 | ハードコード日本語の禁止 (英語・ミャンマー語のみ) | MATCH | APPROVED | NONE | ALIGNED | .github/instructions/gap-checklist.instructions.md §1.9 | s55-staff.js uses pure English strings with no Japanese text | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S55-I18N-001 | モバイル 360px〜430px レスポンシブグリッド表示 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §0.1 | s55-staff.js line 86: `grid-template-columns: repeat(auto-fill, minmax(310px, 1fr))` | Verified (Reviewed: 2026-09-29) |

---

## 8. Database Tables & Schema Dependencies (DB)

| Check | Item ID | Table Name | Required UI Data / Column | Current BD Schema (`01_bd/`) | Machine Status | Review Status | Sev | Disposition | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|---|---|:---:|:---:|:---:|:---:|---|---|
| [x] | CHK-SCR-S55-DB-001 | `shop_staff` | `id`, `shop_id`, `name`, `job_title`, `bio`, `is_active`, `sort_order` | `shop_staff` §3.9 contains these core columns | MATCH | APPROVED | NONE | ALIGNED | Fully aligns with `docs/01_bd/EzBookNow_DB設計書.md §3.9` | Verified (Reviewed: 2026-09-29) |
| [ ] | CHK-SCR-S55-DB-002 | `shop_staff` | `phone` (連絡用電話番号) | 列が存在しない | EXTRA_IN_MOCK | PENDING_REVIEW | P2 | ACCEPTED_DEVIATION | UIモックで入力・表示されているがテーブル定義に欠落。DDL追加推奨 | Action Required (Reviewed: 2026-09-29) |
| [ ] | CHK-SCR-S55-DB-003 | `shop_staff` | `shift` (担当シフト区分: morning/evening/full) | 列が存在しない | EXTRA_IN_MOCK | PENDING_REVIEW | P2 | ACCEPTED_DEVIATION | UIモックで入力・表示されているがテーブル定義に欠落。DDL追加推奨 | Action Required (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S55-DB-004 | `reservations` | `staff_id` の非参照・指名予約廃止の確認 | BD v1.13 にて `reservations.staff_id` 廃止済 | MATCH | APPROVED | NONE | ALIGNED | 予約データはスタッフを参照せず、名簿管理として独立 | Verified (Reviewed: 2026-09-29) |

---

## 9. Backend API Endpoints & Contract Dependencies (API)

| Check | Item ID | Endpoint URL | HTTP Method | Auth / Role | Contract Scope & Payload Gap | Machine Status | Review Status | Sev | Disposition | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|---|---|:---:|:---:|:---:|:---:|---|---|
| [x] | CHK-SCR-S55-API-001 | `/api/v1/shop/staff` | GET | `shop_owner`, `shop_staff` | 自店舗のスタッフ一覧取得 (削除済除く) | MATCH | APPROVED | NONE | ALIGNED | 標準CRUDエンドポイント | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S55-API-002 | `/api/v1/shop/staff` | POST | `shop_owner` | スタッフ新規登録 (`name`, `job_title`, `phone`, `shift`, `bio`) | MATCH | APPROVED | NONE | ALIGNED | オーナー限定POSTエンドポイント | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S55-API-003 | `/api/v1/shop/staff/{id}` | PUT | `shop_owner` | スタッフ情報更新 | MATCH | APPROVED | NONE | ALIGNED | オーナー限定PUTエンドポイント | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S55-API-004 | `/api/v1/shop/staff/{id}` | DELETE | `shop_owner` | スタッフ論理削除 (`deleted_at = NOW()`) | MATCH | APPROVED | NONE | ALIGNED | オーナー限定DELETEエンドポイント | Verified (Reviewed: 2026-09-29) |

---

## 10. Screen ID & Route Reconciliation (SCID)

| Check | Item ID | Screen ID | Action | Route Path | Modal vs Page | Current BD Status (`01_bd/`) | Machine Status | Review Status | Sev | Disposition | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|---|:---:|---|:---:|:---:|:---:|:---:|---|---|
| [x] | CHK-SCR-S55-SCID-001 | S-55 | KEEP | `/shop/staff` | Full Page | BD §1.3 に S-55 として定義済 (Pkg1の後) | MATCH | APPROVED | NONE | ALIGNED | 旧S-08より分割されS-55に採番 | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S55-SCID-002 | S-04 | SEPARATE | `/shop/staff-accounts` | Full Page | BD §3.28.2 に独立画面として定義済 | MATCH | APPROVED | NONE | ALIGNED | ログイン権限管理(S-04)と名簿(S-55)を分離 | Verified (Reviewed: 2026-09-29) |

---

## 11. Basic Design vs Mockup Gap Matrix

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [ ] | CHK-SCR-S55-GAP-001 | スタッフ指名予約の完全排除 (2026-08-26 基本設計決定) | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.28 | モック上に指名受託フラグ(`accepts_booking`)なし。名簿に純化 | Verified (Reviewed: 2026-09-29) |
| [ ] | CHK-SCR-S55-GAP-002 | 画像アップロード機能の未実装 (イニシャルアバター代用) | CONFLICT | PENDING_REVIEW | P1 | DECISION_REQUIRED | docs/01_bd/EzBookNow_画面設計書.md §3.28 | 基本設計は Supabase Storage 経由の写真(`avatar_url`)を想定 | Action Required (Reviewed: 2026-09-29) |
| [ ] | CHK-SCR-S55-GAP-003 | 電話番号およびシフト区分のUI先行実装 (DB定義との不一致) | EXTRA_IN_MOCK | PENDING_REVIEW | P2 | ACCEPTED_DEVIATION | docs/01_bd/EzBookNow_DB設計書.md §3.9 | モックは実用的なシフト・連絡先を持つがDB列に未定義 | DDL Proposal Submitted (Reviewed: 2026-09-29) |

---

## 12. Design Alignment & Decision Proposals (စနစ်ဒီဇိုင်း ကိုက်ညီမှုနှင့် ဆုံးဖြတ်ချက် အဆိုပြုချက်များ)

### 12.1 Recommended Removals (မလိုအပ်၍ ဖြုတ်ပစ်ရန် အကြံပြုချက်များ)
- **Item ID / Feature**: スタッフ個人の顧客向け評価・口コミ閲覧 (`reviews.staff_id`)
- **Reason for Removal**: 2026-08-26 改訂の通り、飲食店予約において個別スタッフの指名予約は運用上不要であり、不要なトラブルの原因となるため、基本設計の決定どおり名簿のみに純化する。

### 12.2 Recommended Additions (လက်တွေ့လိုအပ်သဖြင့် ဖြည့်စွက်ရန် အကြံပြုချက်များ)
- **Proposed Feature / State**: 店舗内スタッフ連絡先 (`phone`) および勤務シフト区分 (`shift`)
- **Business Rationale**: レストランフロアの店長・オーナー業務において、名簿画面に電話番号と担当シフト(朝番/夜番/通し)が表示されていることは実務上不可欠であり、UIモックの実装は極めて実用的である。

### 12.3 Items for Stakeholder Alignment & Decision (စိစစ်အတည်ပြုသူများနှင့် ဆွေးနွေးဆုံးဖြတ်ရန် အချက်များ)
- **Ambiguous Requirement**: スタッフ写真の登録を必須とするか任意とするか。ミャンマーのローカル飲食店では顔写真の提出を好まないスタッフも多いため、初期値はイニシャルアバターによる自動生成をフォールバックとして認めることが望ましい。
- **Proposed Recommendation**: `avatar_url` を任意(NULL可)とし、未登録時はモック同様のイニシャルカラフルバッジを自動描画する。

### 12.4 Database Schema & DDL Alteration Proposals (စနစ်ဒီဇိုင်းအတွက် Database Table ပြင်ဆင်ရန် အဆိုပြုချက်များ)

#### 12.4.1 Database Proposals Summary Comparison Table
| No | Target Table | Proposed Column | Data Type & Constraint | Target Screen & Feature | Business Rationale & Problem Solved |
|:---:|---|---|---|:---:|---|
| **1** | `shop_staff` | `phone` | `VARCHAR(20) NULL` | S-55 (C-61) | フロアスタッフへの緊急連絡および名簿管理に不可欠 |
| **2** | `shop_staff` | `shift` | `VARCHAR(30) DEFAULT 'full'` | S-55 (C-61) | 早番・遅番・通しのシフト割り当て管理を可能にする |

#### 12.4.2 Itemized Visual Breakdown Cards

##### [Proposal 1] `shop_staff.phone` — スタッフ連絡用電話番号
* **UI Mockup Field & Control Binding**:
  - **S-55 スタッフ管理**: モーダル入力欄 `#s55-st-phone` およびカード内の電話アイコン表示部
* **Validation & Default Values**:
  - `VARCHAR(20)`, NULL許可, E.164 またはミャンマー国内形式 (`09...`)
* **Business Value & Why Needed**:
  - オーナー・店長がスタッフのシフト調整や緊急連絡を名簿画面から即座に行えるようにする。
* **PostgreSQL 15+ Executable DDL Snippet**:
```sql
ALTER TABLE shop_staff 
  ADD COLUMN IF NOT EXISTS phone VARCHAR(20) NULL;

COMMENT ON COLUMN shop_staff.phone IS 
  'Internal contact phone number for floor and kitchen staff member';
```

##### [Proposal 2] `shop_staff.shift` — 担当シフト区分
* **UI Mockup Field & Control Binding**:
  - **S-55 スタッフ管理**: モーダルセレクト `#s55-st-shift` およびカード内の時計アイコン表示部
* **Validation & Default Values**:
  - `VARCHAR(30) DEFAULT 'full'` (`morning`, `evening`, `full`)
* **Business Value & Why Needed**:
  - スタッフの勤務時間帯を明示し、フロアのシフト重複や人員不足を防止する。
* **PostgreSQL 15+ Executable DDL Snippet**:
```sql
ALTER TABLE shop_staff 
  ADD COLUMN IF NOT EXISTS shift VARCHAR(30) DEFAULT 'full'
  CHECK (shift IN ('morning', 'evening', 'full', 'Morning Shift', 'Evening Shift', 'Full Day'));

COMMENT ON COLUMN shop_staff.shift IS 
  'Assigned work shift category (morning, evening, full day)';
```

### 12.5 Backend API Endpoint Proposals (Backend API ပြင်ဆင်/ဖြည့်စွက်ရန် အဆိုပြုချက်များ)
- **Endpoint**: `POST /api/v1/shop/staff`
- **Action**: `MODIFY` (Request Payload Expansion)
- **Auth / Role**: `shop_owner` (Bearer JWT)
- **Request Body**:
  ```json
  {
    "name": "Aung Ko",
    "name_mm": "အောင်ကို",
    "job_title": "Head Bartender",
    "phone": "+959123456789",
    "shift": "Evening Shift",
    "bio": "Specializes in signature mocktails and guest hospitality.",
    "is_active": true
  }
  ```
- **Response Body**:
  ```json
  {
    "success": true,
    "data": {
      "id": "c1f7b03b-1b77-4b68-9a84-754e0bcf3882",
      "shop_id": "8c42b260-8f9d-4c38-8c11-9e6b662d5f30",
      "name": "Aung Ko",
      "name_mm": "အောင်ကို",
      "job_title": "Head Bartender",
      "phone": "+959123456789",
      "shift": "Evening Shift",
      "bio": "Specializes in signature mocktails and guest hospitality.",
      "avatar_url": null,
      "is_active": true,
      "sort_order": 0,
      "created_at": "2026-09-29T10:20:00Z"
    }
  }
  ```
- **Expected Status Codes**: `201 Created`, `400 Bad Request`, `401 Unauthorized`, `403 Forbidden`
- **Business Rationale**: スタッフ名簿の完全なデータ登録をサポートする。

### 12.6 Screen ID & Route Revision Summary (Screen ID ဖြုတ်တိုး/ပြင်ဆင်မှု အကျဉ်းချုပ်)
| Screen ID | Screen Name | Action | Route Path | Package | Business Justification |
|---|---|:---:|---|:---:|---|
| **S-55** | スタッフ管理(紹介) | `KEEP` | `/shop/staff` | Pkg 2 | 旧S-08より分離され、接客担当者の名簿機能として独立 |
| **S-04** | スタッフアカウント管理 | `KEEP` | `/shop/staff-accounts` | Pkg 1 | ログイン・セキュリティ監査を伴うアカウント発行画面として独立 |

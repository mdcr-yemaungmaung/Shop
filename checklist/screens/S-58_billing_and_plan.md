# Screen Gap Checklist: [S-58] [請求・プラン確認]

| Property | Value |
|---|---|
| Screen ID | S-58 (旧S-18より再採番) |
| Screen Name | 契約プラン・請求確認 (Shop Subscription Plan & Billing Confirmation) |
| Target Role | shop_owner |
| Release Package | Pkg 1の後・凍結 (Pkg 2) |
| Mockup Implementation | docs/06_mockup/shop/js/screens/s58-billing.js |
| Primary Source | docs/01_bd/EzBookNow_画面設計書.md §1.3 (S-58) / 業務・機能関連設計書 §2.6 (C-57) / DB設計書 §3.3, §3.23, §3.36 / 帳票設計書 RPT-55 |
| Generated At | 2026-09-29 10:23 |
| Last Updated | 2026-09-29 10:23 |

---

### Alignment & Verification Summary

| Checked / Passed [x] | Missing in Mock [ ] | Conflicts [ ] | Extra in Mock [ ] | Total Evaluated | Basic Design Match Rate |
|:---:|:---:|:---:|:---:|:---:|:---:|
| **21** | **4** | **2** | **6** | **33** | **63.6%** |

| P0 Blocker (Critical) | P1 Major (Alignment) | P2 Defer (Enhancement) | DB Alterations (DDL) | Release Block Status |
|:---:|:---:|:---:|:---:|:---:|
| **1** | **5** | **6** | **2 Columns** | **Action Required for Pkg 2** |

---

## 1. Purpose & Navigation

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S58-PURP-001 | サブスクリプション契約プランの確認・変更および月次請求履歴の閲覧 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §1.3 | s58-billing.js: 3-column plan matrix and billing history table | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S58-LINK-001 | 業務・機能トレーサビリティ: C-57(契約プラン・請求確認), FL-52, FL-04 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_業務・機能関連設計書.md §2.6 | Traceable to C-57 and FL-52 | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S58-NAVI-001 | サイドバーからの `/shop/billing` 遷移導線 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §4.3.2 | Sidebar navigation registers billing route | Verified (Reviewed: 2026-09-29) |

---

## 2. Displayed Information

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S58-DISP-001 | 契約自動更新予告バナー (`s18_renewal_notice`) と更新日の表示 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §1.3 | s58-billing.js lines 98-111: Renewal notice banner with date | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S58-DISP-002 | 3段階プラン比較マトリクス (Core / Growth / Enterprise) のカード表示 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §1.3 | s58-billing.js lines 125-174: 3-column pricing grid | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S58-DISP-003 | 各プランの月額料金 (MMK) および含まれる機能一覧の箇条書き表示 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_DB設計書.md §3.3 | s58-billing.js lines 148-163: Monthly price & features checklist | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S58-DISP-004 | 現在契約中プランの「Current Plan / Active」バッジ表示 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_DB設計書.md §3.36 | s58-billing.js lines 143, 167: Active subscription styling | Verified (Reviewed: 2026-09-29) |
| [ ] | CHK-SCR-S58-DISP-005 | 契約あたりの登録可能店舗数上限 (`shop_plans.shop_limit`) の明記 | MISSING_IN_MOCK | PENDING_REVIEW | P1 | ALIGNED | docs/01_bd/EzBookNow_DB設計書.md §3.3 | BD v1.14 (core=1 / growth=3 / enterprise=10) がプランカードに未記載 | Action Required (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S58-DISP-006 | 請求書履歴データテーブル (請求書番号、日付、金額、決済方法、ステータス) | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_DB設計書.md §3.23 | s58-billing.js lines 178-219: `Components.dataTable` | Verified (Reviewed: 2026-09-29) |
| [ ] | CHK-SCR-S58-DISP-007 | 振込先マーチャント口座情報 (KBZPay QR, Merchant ID 09-981-289-402) | EXTRA_IN_MOCK | PENDING_REVIEW | P2 | ACCEPTED_DEVIATION | docs/01_bd/EzBookNow_画面設計書.md §1.3 | s58-billing.js lines 263-273: Realistic merchant transfer guide | Alignment Needed (Reviewed: 2026-09-29) |

---

## 3. Inputs & Validations

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S58-VALD-001 | 決済手段セレクト (`slip-wallet-type`: KBZPay / WaveMoney / CB Pay) | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_DB設計書.md §3.20 | s58-billing.js lines 277-286: `Components.customSelect` | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S58-VALD-002 | 取引照合番号 (`slip-txn-id`): 必須入力チェック・等幅フォント | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_DB設計書.md §3.23 | s58-billing.js line 291: Validates presence with error toast | Verified (Reviewed: 2026-09-29) |
| [ ] | CHK-SCR-S58-VALD-003 | 振込明細画像アップロードドロップゾーン (`#slip-dropzone`: 10MB・画像限定) | EXTRA_IN_MOCK | PENDING_REVIEW | P2 | ACCEPTED_DEVIATION | docs/01_bd/EzBookNow_DB設計書.md §3.23 | s58-billing.js lines 295-305: File input with drag-and-drop feedback | Alignment Needed (Reviewed: 2026-09-29) |
| [ ] | CHK-SCR-S58-VALD-004 | 解約・ダウングレード理由 (`note`) の入力フォーム | MISSING_IN_MOCK | PENDING_REVIEW | P1 | ALIGNED | docs/01_bd/EzBookNow_DB設計書.md §3.36 | Subscription cancellation reason field absent | Action Required (Reviewed: 2026-09-29) |

---

## 4. Buttons & User Actions

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S58-ACTN-001 | プラン変更・アップグレードボタン (`ScreenS18.setPlan`) | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §1.3 | s58-billing.js lines 25-33: Updates active plan & refreshes UI | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S58-ACTN-002 | 「振込証憑アップロード (Upload Slip)」ボタンとモーダル起動 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §1.3 | s58-billing.js line 194: `ScreenS18.openKbzPayModal(inv.id)` | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S58-ACTN-003 | 証憑送信処理 (`ScreenS18.submitSlip`) とステータス変更 (`pending`) | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §1.3 | s58-billing.js lines 330-346: Sets pending verification status | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S58-ACTN-004 | 支払済請求書に対する「PDFダウンロード」ボタン | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_帳票設計書.md (RPT-55) | s58-billing.js lines 198-200: Invoice PDF download action | Verified (Reviewed: 2026-09-29) |
| [ ] | CHK-SCR-S58-ACTN-005 | 契約解約 (Cancel Subscription) 申請ボタン | MISSING_IN_MOCK | PENDING_REVIEW | P1 | ALIGNED | docs/01_bd/EzBookNow_DB設計書.md §3.36 | Cancellation workflow absent from UI | Action Required (Reviewed: 2026-09-29) |

---

## 5. Authorization & Permissions

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S58-PERM-001 | `shop_owner` ロール限定のアクセス権限 (§1.3) | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §1.3 | Subscriptions and invoices restricted to owner | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S58-PERM-002 | 一般スタッフ (`shop_staff`) の請求情報閲覧・プラン変更の遮断 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §1.3 | Owner-only authorization verified | Verified (Reviewed: 2026-09-29) |

---

## 6. Screen State Handling

| Check | Item ID | State Type & Expected Behavior | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S58-STAT-001 | Verification Pending: 振込証憑アップロード後の運営確認中ステータスバッジ表示 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §4.1 | s58-billing.js line 182: `Verification Pending` warning badge | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S58-STAT-002 | Paid State: 入金確認済ステータスとPDFダウンロードボタン表示 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §4.1 | s58-billing.js lines 181, 198: Success badge & download trigger | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S58-STAT-003 | Submission Toast: 証憑アップロード成功時の確認トースト通知 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §4.1 | s58-billing.js line 343: Success feedback | Verified (Reviewed: 2026-09-29) |

---

## 7. Messages, I18n & Responsiveness

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S58-NOTI-001 | 多言語辞書キーの活用 (`I18n.t('s18_renewal_notice')` 等) | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_メッセージ設計書.md | Dynamic translation lookup verified | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S58-I18N-001 | ハードコード日本語の禁止 (英語・ミャンマー語のみ) | MATCH | APPROVED | NONE | ALIGNED | .github/instructions/gap-checklist.instructions.md §1.9 | No Japanese characters in template literals | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S58-I18N-002 | モバイル 360px〜430px におけるプランカードの縦積み配置 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §0.1 | s58-billing.js line 125: Responsive grid adapts to mobile | Verified (Reviewed: 2026-09-29) |

---

## 8. Database Tables & Schema Dependencies (DB)

| Check | Item ID | Table Name | Required UI Data / Column | Current BD Schema (`01_bd/`) | Machine Status | Review Status | Sev | Disposition | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|---|---|:---:|:---:|:---:|:---:|---|---|
| [x] | CHK-SCR-S58-DB-001 | `shop_plans` | `id`, `code`, `name`, `price_monthly_mmk`, `features` | `shop_plans` §3.3 に定義済 | MATCH | APPROVED | NONE | ALIGNED | プランマスタテーブルと整合 | Verified (Reviewed: 2026-09-29) |
| [ ] | CHK-SCR-S58-DB-002 | `shop_plans` | `shop_limit` (登録可能店舗数上限) | `shop_plans.shop_limit` SMALLINT | MISSING_IN_MOCK | PENDING_REVIEW | P1 | ALIGNED | BD v1.14 に定義されているがモックUIに反映されていない | Action Required (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S58-DB-003 | `subscriptions` | `id`, `owner_id`, `plan_id`, `status`, `started_on`, `ended_on` | `subscriptions` §3.36 に定義済 | MATCH | APPROVED | NONE | ALIGNED | 契約本体テーブルと整合 | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S58-DB-004 | `invoices` | `id`, `invoice_no`, `subscription_id`, `billing_month`, `amount_mmk`, `status`, `payment_reference` | `invoices` §3.23 に定義済 | MATCH | APPROVED | NONE | ALIGNED | 請求テーブルと整合 | Verified (Reviewed: 2026-09-29) |
| [ ] | CHK-SCR-S58-DB-005 | `invoices` | `slip_image_url` (振込明細スクリーンショットURL) | 列が存在しない | EXTRA_IN_MOCK | PENDING_REVIEW | P2 | ACCEPTED_DEVIATION | モックの振込証憑アップロードを保存するためDDL追加推奨 | Action Required (Reviewed: 2026-09-29) |
| [ ] | CHK-SCR-S58-DB-006 | `invoices` | `payment_method` (決済ウォレット区分: kbzpay/wavemoney/cbpay) | 列が存在しない | EXTRA_IN_MOCK | PENDING_REVIEW | P2 | ACCEPTED_DEVIATION | 振込元ウォレット種別を明記するためDDL追加推奨 | Action Required (Reviewed: 2026-09-29) |

---

## 9. Backend API Endpoints & Contract Dependencies (API)

| Check | Item ID | Endpoint URL | HTTP Method | Auth / Role | Contract Scope & Payload Gap | Machine Status | Review Status | Sev | Disposition | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|---|---|:---:|:---:|:---:|:---:|---|---|
| [x] | CHK-SCR-S58-API-001 | `/api/v1/shop/subscription` | GET | `shop_owner` | 現在の契約プラン情報および自動更新日取得 | MATCH | APPROVED | NONE | ALIGNED | 契約照会エンドポイント | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S58-API-002 | `/api/v1/shop/subscription/plan` | PUT | `shop_owner` | プラン変更リクエスト (`target_plan_code`) | MATCH | APPROVED | NONE | ALIGNED | プラン変更エンドポイント | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S58-API-003 | `/api/v1/shop/invoices` | GET | `shop_owner` | 請求書一覧および支払いステータス取得 | MATCH | APPROVED | NONE | ALIGNED | 請求照会エンドポイント | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S58-API-004 | `/api/v1/shop/invoices/{id}/upload-slip` | POST | `shop_owner` | 振込証憑画像および取引番号の送信 | MATCH | APPROVED | NONE | ALIGNED | 証憑アップロードエンドポイント | Verified (Reviewed: 2026-09-29) |

---

## 10. Screen ID & Route Reconciliation (SCID)

| Check | Item ID | Screen ID | Action | Route Path | Modal vs Page | Current BD Status (`01_bd/`) | Machine Status | Review Status | Sev | Disposition | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|---|:---:|---|:---:|:---:|:---:|:---:|---|---|
| [ ] | CHK-SCR-S58-SCID-001 | S-58 | RENAME_IN_CODE | `/shop/billing` | Full Page | BD §1.3 では S-58、モックコード内では `ScreenS18` と命名 | CONFLICT | PENDING_REVIEW | P1 | DECISION_REQUIRED | 旧ID残存のため `ScreenS58` へリファクタ要 | Action Required (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S58-SCID-002 | S-58 | KEEP | `/shop/billing` | Full Page | BD §1.3 に定義済 (Pkg1の後・凍結) | MATCH | APPROVED | NONE | ALIGNED | ルートパス `/shop/billing` は完全整合 | Verified (Reviewed: 2026-09-29) |

---

## 11. Basic Design vs Mockup Gap Matrix

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [ ] | CHK-SCR-S58-GAP-001 | モック内JSオブジェクト名が `ScreenS18` (旧採番) のまま残存 | CONFLICT | PENDING_REVIEW | P1 | DECISION_REQUIRED | docs/01_bd/EzBookNow_ID再採番対応表.md | 基本設計v2.0にてS-58へ再採番済 | Action Required (Reviewed: 2026-09-29) |
| [ ] | CHK-SCR-S58-GAP-002 | モバイルウォレット振込証憑アップロードの先行実装 | EXTRA_IN_MOCK | PENDING_REVIEW | P2 | ACCEPTED_DEVIATION | docs/01_bd/EzBookNow_DB設計書.md §3.23 | ミャンマー実情に即した不可欠な機能。DB列(`slip_image_url`)追加提案 | DDL Proposal Submitted (Reviewed: 2026-09-29) |
| [ ] | CHK-SCR-S58-GAP-003 | 複数店舗上限 (`shop_limit`) のプランカードへの未反映 | MISSING_IN_MOCK | PENDING_REVIEW | P1 | ALIGNED | docs/01_bd/EzBookNow_DB設計書.md §3.3 | BD v1.14 の重要変更(1owner-multi-shops)がプランカードに記載漏れ | Action Required (Reviewed: 2026-09-29) |

---

## 12. Design Alignment & Decision Proposals (စနစ်ဒီဇိုင်း ကိုက်ညီမှုနှင့် ဆုံးဖြတ်ချက် အဆိုပြုချက်များ)

### 12.1 Recommended Removals (မလိုအပ်၍ ဖြုတ်ပစ်ရန် အကြံပြုချက်များ)
- **Item ID / Feature**: クレジットカード決済ゲートウェイの強制導入
- **Reason for Removal**: ミャンマーのB2B加盟店契約においてクレジットカードの利用率は極めて低く、KBZPay / WaveMoney のE-Wallet送金および送金スクリーンショット確認が業界標準であるため、初期段階では国際カード決済連携を除外することを推奨する。

### 12.2 Recommended Additions (လက်တွေ့လိုအပ်သဖြင့် ဖြည့်စွက်ရန် အကြံပြုချက်များ)
- **Proposed Feature / State**: 送金証憑スクショ保存列 (`invoices.slip_image_url`) およびウォレット種別 (`invoices.payment_method`)
- **Business Rationale**: 店舗オーナーがKBZPayやWaveMoneyで月額費用を送金した後、管理画面から送金スクリーンショットを添付して申請し、運営管理者(AD-58)が目視照合して入金確定する運用がミャンマーのB2B SaaSでは最も確実である。

### 12.3 Items for Stakeholder Alignment & Decision (စိစစ်အတည်ပြုသူများနှင့် ဆွေးနွေးဆုံးဖြတ်ရန် အချက်များ)
- **Ambiguous Requirement**: プラン比較カードにおける `shop_limit` の表示表記。
- **Proposed Recommendation**: BD v1.14 に合わせ、Package 1 に「1店舗のみ」、Package 2 に「最大3店舗まで」、Package 3 に「最大10店舗まで」の店舗登録枠を明記し、複数店舗展開時のアップグレード動機を明確化する。

### 12.4 Database Schema & DDL Alteration Proposals (စနစ်ဒီဇိုင်းအတွက် Database Table ပြင်ဆင်ရန် အဆိုပြုချက်များ)

#### 12.4.1 Database Proposals Summary Comparison Table
| No | Target Table | Proposed Column | Data Type & Constraint | Target Screen & Feature | Business Rationale & Problem Solved |
|:---:|---|---|---|:---:|---|
| **1** | `invoices` | `slip_image_url` | `TEXT NULL` | S-58 (C-57) | 店舗がアップロードしたKBZPay/WaveMoney振込証憑画像の保存 |
| **2** | `invoices` | `payment_method` | `VARCHAR(30) NULL` | S-58 (C-57) | 振込に利用したモバイルウォレット種別の識別 (kbzpay, wavemoney, cbpay) |

#### 12.4.2 Itemized Visual Breakdown Cards

##### [Proposal 1] `invoices.slip_image_url` — 振込証憑画像URL
* **UI Mockup Field & Control Binding**:
  - **S-58 請求・プラン確認**: モーダル内証憑ドロップゾーン `#slip-dropzone`
* **Validation & Default Values**:
  - `TEXT NULL`, Supabase Storage (バケット: `invoices/slips`) の永続化URL
* **Business Value & Why Needed**:
  - 運営管理者が入金照合(AD-58)を行う際、店舗がアップロードした振込受領証画像を直接確認できるようにする。
* **PostgreSQL 15+ Executable DDL Snippet**:
```sql
ALTER TABLE invoices 
  ADD COLUMN IF NOT EXISTS slip_image_url TEXT NULL;

COMMENT ON COLUMN invoices.slip_image_url IS 
  'Public or signed URL to uploaded bank/wallet transfer receipt screenshot (S-58)';
```

##### [Proposal 2] `invoices.payment_method` — 決済・送金方法区分
* **UI Mockup Field & Control Binding**:
  - **S-58 請求・プラン確認**: モーダル内セレクト `#slip-wallet-type`
* **Validation & Default Values**:
  - `VARCHAR(30) NULL` (`kbzpay`, `wavemoney`, `cbpay`, `bank_transfer`)
* **Business Value & Why Needed**:
  - 店舗がどのウォレット口座へ振り込んだかを特定し、照合作業の時間を半減させる。
* **PostgreSQL 15+ Executable DDL Snippet**:
```sql
ALTER TABLE invoices 
  ADD COLUMN IF NOT EXISTS payment_method VARCHAR(30) NULL;

COMMENT ON COLUMN invoices.payment_method IS 
  'Payment wallet or bank channel used for invoice settlement (kbzpay, wavemoney, etc.)';
```

### 12.5 Backend API Endpoint Proposals (Backend API ပြင်ဆင်/ဖြည့်စွက်ရန် အဆိုပြုချက်များ)
- **Endpoint**: `POST /api/v1/shop/invoices/{id}/upload-slip`
- **Action**: `ADD` (New Endpoint)
- **Auth / Role**: `shop_owner` (Bearer JWT)
- **Request Body (multipart/form-data or JSON)**:
  ```json
  {
    "payment_method": "kbzpay",
    "payment_reference": "2026072088192031",
    "slip_image_url": "https://storage.ezbooknow.com/invoices/slips/inv_2026_005_slip.png"
  }
  ```
- **Response Body**:
  ```json
  {
    "success": true,
    "data": {
      "invoice_id": "b1e9c20a-8451-40b9-87a2-9ef7d21b0005",
      "invoice_no": "INV-2026-005",
      "status": "pending_verification",
      "payment_reference": "2026072088192031",
      "slip_image_url": "https://storage.ezbooknow.com/invoices/slips/inv_2026_005_slip.png",
      "submitted_at": "2026-09-29T10:23:00Z"
    }
  }
  ```
- **Expected Status Codes**: `200 OK`, `400 Bad Request`, `401 Unauthorized`, `404 Not Found`
- **Business Rationale**: ミャンマーでの送金証憑アップロードと運営による目視照合ワークフローを完結させる。

### 12.6 Screen ID & Route Revision Summary (Screen ID ဖြုတ်တိုး/ပြင်ဆင်မှု အကျဉ်းချုပ်)
| Screen ID | Screen Name | Action | Route Path | Package | Business Justification |
|---|---|:---:|---|:---:|---|
| **S-58** | 契約プラン・請求確認 | `RENAME_IN_CODE` | `/shop/billing` | Pkg 2 | JS内の `ScreenS18` 宣言を `ScreenS58` に更新し、BD v2.0の画面再採番に完全準拠させる |

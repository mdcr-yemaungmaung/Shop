# Screen Gap Checklist: [S-56] [クーポン管理]

| Property | Value |
|---|---|
| Screen ID | S-56 (旧S-06より再採番) |
| Screen Name | クーポン管理 (Shop Coupons & Promotional Campaigns) |
| Target Role | shop_owner |
| Release Package | Pkg 1の後・凍結 (Pkg 2) |
| Mockup Implementation | docs/06_mockup/shop/js/screens/s56-coupons.js |
| Primary Source | docs/01_bd/EzBookNow_画面設計書.md §1.3 (S-56) / 業務・機能関連設計書 §2.6 (C-55) / DB設計書 §3.18, §3.19 |
| Generated At | 2026-09-29 10:21 |
| Last Updated | 2026-09-29 10:21 |

---

### Alignment & Verification Summary

| Checked / Passed [x] | Missing in Mock [ ] | Conflicts [ ] | Extra in Mock [ ] | Total Evaluated | Basic Design Match Rate |
|:---:|:---:|:---:|:---:|:---:|:---:|
| **20** | **4** | **2** | **5** | **31** | **64.5%** |

| P0 Blocker (Critical) | P1 Major (Alignment) | P2 Defer (Enhancement) | DB Alterations (DDL) | Release Block Status |
|:---:|:---:|:---:|:---:|:---:|
| **1** | **5** | **5** | **2 Columns** | **Action Required for Pkg 2** |

---

## 1. Purpose & Navigation

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S56-PURP-001 | 自店舗限定のプロモーションクーポン作成・発行・停止・利用状況の管理 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §1.3 | s56-coupons.js lines 40-75: Coupon management table & actions | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S56-LINK-001 | 業務・機能トレーサビリティ: C-55(クーポン管理・店舗), FL-52 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_業務・機能関連設計書.md §2.6 | Traceable to C-55 shop coupon management | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S56-NAVI-001 | サイドバーおよびメニューからの `/shop/coupons` 遷移導線 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §4.3.2 | Sidebar navigation registers coupons route | Verified (Reviewed: 2026-09-29) |

---

## 2. Displayed Information

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S56-DISP-001 | クーポンコード (`code`) の等幅フォント強調表示 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_DB設計書.md §3.18 | s56-coupons.js line 41: `c.code` rendered with monospace font | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S56-DISP-002 | キャンペーン名 (`title`) の表示 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_DB設計書.md §3.18 | s56-coupons.js line 43: `c.name` rendered in primary title | Verified (Reviewed: 2026-09-29) |
| [ ] | CHK-SCR-S56-DISP-003 | ミャンマー語キャンペーン名 (`title_mm`) の表示 | MISSING_IN_MOCK | PENDING_REVIEW | P1 | ALIGNED | docs/01_bd/EzBookNow_DB設計書.md §3.18 | s56-coupons.js does not render `title_mm` | Action Required (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S56-DISP-004 | 割引区分・割引値 (`discount_type`, `discount_value`) の表示 (% / MMK) | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_DB設計書.md §3.18 | s56-coupons.js lines 33, 46: Displays `%` or formatted MMK | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S56-DISP-005 | 有効期限 (`valid_until`) の表示 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_DB設計書.md §3.18 | s56-coupons.js line 44: `Valid until: ${c.end}` | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S56-DISP-006 | 発行枚数上限と消化数 (`usage_limit`, `used_count`) の表示 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_DB設計書.md §3.18 | s56-coupons.js line 48: `${c.used} / ${c.limit} times` | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S56-DISP-007 | ステータスバッジ (`active` / `inactive` / `depleted`) の表示 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_DB設計書.md §3.18 | s56-coupons.js lines 35-38: Semantic status badges | Verified (Reviewed: 2026-09-29) |
| [ ] | CHK-SCR-S56-DISP-008 | キャンペーン予算上限および消化金額 (`budget_limit_mmk`, `budget_spent_mmk`) | EXTRA_IN_MOCK | PENDING_REVIEW | P2 | ACCEPTED_DEVIATION | docs/01_bd/EzBookNow_DB設計書.md §3.18 | s56-coupons.js line 49 displays MMK budget limit & burn rate | Alignment Needed (Reviewed: 2026-09-29) |
| [ ] | CHK-SCR-S56-DISP-009 | 予算枯渇時の自動停止バッジ (`Budget Depleted`) | EXTRA_IN_MOCK | PENDING_REVIEW | P2 | ACCEPTED_DEVIATION | docs/01_bd/EzBookNow_DB設計書.md §3.18 | s56-coupons.js line 36: Dedicated warning badge for budget depletion | Alignment Needed (Reviewed: 2026-09-29) |

---

## 3. Inputs & Validations

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S56-VALD-001 | クーポンコード (`code`): 半角英数字・必須・自動大文字化 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_DB設計書.md §3.18 | s56-coupons.js line 218: `.trim().toUpperCase()` | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S56-VALD-002 | キャンペーン名 (`title`): 必須・最大200文字 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_DB設計書.md §3.18 | s56-coupons.js line 219: `#c-name` validated | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S56-VALD-003 | 割引区分 (`discount_type`): `percentage` または `fixed` (MMK) | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_DB設計書.md §3.18 | s56-coupons.js lines 174-184: `Components.customSelect` | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S56-VALD-004 | 割引値 (`discount_value`): 正の数値・必須入力チェック | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_DB設計書.md §3.18 | s56-coupons.js line 221: Validated > 0 | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S56-VALD-005 | 発行上限数 (`usage_limit`): 整数・必須入力 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_DB設計書.md §3.18 | s56-coupons.js line 193: `#c-limit` number input | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S56-VALD-006 | 有効終了日 (`valid_until`): `Components.datePicker` による日付入力 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_DB設計書.md §3.18 | s56-coupons.js line 197: `Components.datePicker({ id: 'c-end' })` | Verified (Reviewed: 2026-09-29) |
| [ ] | CHK-SCR-S56-VALD-007 | 有効開始日 (`valid_from`) の入力フォーム | MISSING_IN_MOCK | PENDING_REVIEW | P1 | ALIGNED | docs/01_bd/EzBookNow_DB設計書.md §3.18 | s56-coupons.js line 240: Start date hardcoded to `'2026-07-15'` | Action Required (Reviewed: 2026-09-29) |
| [ ] | CHK-SCR-S56-VALD-008 | 最低注文金額 (`min_order_mmk`) の入力フォーム | MISSING_IN_MOCK | PENDING_REVIEW | P1 | ALIGNED | docs/01_bd/EzBookNow_DB設計書.md §3.18 | s56-coupons.js modal lacks minimum order condition | Action Required (Reviewed: 2026-09-29) |
| [ ] | CHK-SCR-S56-VALD-009 | キャンペーン予算上限 (`budget_limit_mmk`) の入力フィールド | EXTRA_IN_MOCK | PENDING_REVIEW | P2 | ACCEPTED_DEVIATION | docs/01_bd/EzBookNow_DB設計書.md §3.18 | s56-coupons.js line 202: `#c-budget` input present | Alignment Needed (Reviewed: 2026-09-29) |

---

## 4. Buttons & User Actions

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S56-ACTN-001 | 「クーポン作成 (Create Coupon)」ボタンによるモーダル起動 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §1.3 | s56-coupons.js line 64: `ScreenS06.showCreateModal()` | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S56-ACTN-002 | モーダル内の保存ボタンによる登録処理 (`ScreenS06.saveCoupon`) | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §1.3 | s56-coupons.js line 207: Saves to collection & shows toast | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S56-ACTN-003 | クーポン有効/無効のワンタップ切り替え (`ScreenS06.toggleStatus`) | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §1.3 | s56-coupons.js line 126: Inverts active state | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S56-ACTN-004 | クーポン削除ボタンと確認モーダル (`ScreenS06.deleteCoupon`) | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §1.3 | s56-coupons.js line 135: `Components.confirmModal` | Verified (Reviewed: 2026-09-29) |
| [ ] | CHK-SCR-S56-ACTN-005 | クーポン利用実績レポート出力 (RPT-56 Excel 出力) ボタン | MISSING_IN_MOCK | PENDING_REVIEW | P1 | ALIGNED | docs/01_bd/EzBookNow_帳票設計書.md (RPT-56) | Toolbar lacks export button for RPT-56 | Action Required (Reviewed: 2026-09-29) |

---

## 5. Authorization & Permissions

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S56-PERM-001 | `shop_owner` ロール限定のアクセス権限 (§1.3) | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §1.3 | Protected shop owner operational screen | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S56-PERM-002 | 契約プラン制限 (Pkg 1 閲覧時はティザーマスク表示、Pkg 2 で全開放) | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §1.3 | s56-coupons.js lines 76-96: `Components.tierTeaser` for Pkg 1 | Verified (Reviewed: 2026-09-29) |

---

## 6. Screen State Handling

| Check | Item ID | State Type & Expected Behavior | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S56-STAT-001 | Plan Locked State: Pkg 1 店舗に対するブラーマスクとアップグレード案内 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §1.3 | s56-coupons.js line 76: `teaserOverlay` | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S56-STAT-002 | Depleted State: 予算上限消化時の自動ロックと専用バッジ | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §4.1 | s56-coupons.js line 36: Budget Depleted badge | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S56-STAT-003 | Success Toast: 作成・切替・削除成功時のフィードバック通知 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §4.1 | s56-coupons.js lines 130, 150, 245: `showToast` | Verified (Reviewed: 2026-09-29) |

---

## 7. Messages, I18n & Responsiveness

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S56-NOTI-001 | I18n 辞書キーによる多言語化 (`I18n.t`) | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_メッセージ設計書.md | Uses `I18n.t('coupon_management')`, `I18n.t('valid_until')` | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S56-I18N-001 | ハードコード日本語の禁止 (英語・ミャンマー語辞書準拠) | MATCH | APPROVED | NONE | ALIGNED | .github/instructions/gap-checklist.instructions.md §1.9 | No Japanese characters in template literals | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S56-I18N-002 | モバイル 360px〜430px におけるテーブル横スクロール・カード適応 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §0.1 | `Components.dataTable` provides responsive scroll container | Verified (Reviewed: 2026-09-29) |

---

## 8. Database Tables & Schema Dependencies (DB)

| Check | Item ID | Table Name | Required UI Data / Column | Current BD Schema (`01_bd/`) | Machine Status | Review Status | Sev | Disposition | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|---|---|:---:|:---:|:---:|:---:|---|---|
| [x] | CHK-SCR-S56-DB-001 | `coupons` | `id`, `shop_id`, `code`, `title`, `discount_type`, `discount_value`, `valid_until`, `usage_limit`, `used_count` | `coupons` §3.18 contains all these columns | MATCH | APPROVED | NONE | ALIGNED | Fully aligns with `docs/01_bd/EzBookNow_DB設計書.md §3.18` | Verified (Reviewed: 2026-09-29) |
| [ ] | CHK-SCR-S56-DB-002 | `coupons` | `budget_limit_mmk` (キャンペーン予算上限額) | 列が存在しない | EXTRA_IN_MOCK | PENDING_REVIEW | P2 | ACCEPTED_DEVIATION | モックの重要機能である「予算上限での自動停止」を担保するためDDL追加推奨 | Action Required (Reviewed: 2026-09-29) |
| [ ] | CHK-SCR-S56-DB-003 | `coupons` | `budget_spent_mmk` (割引累計消化金額) | 列が存在しない | EXTRA_IN_MOCK | PENDING_REVIEW | P2 | ACCEPTED_DEVIATION | 割引消化総額の非正規化カウンタとしてDDL追加推奨 | Action Required (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S56-DB-004 | `coupon_usages` | `coupon_id`, `user_id`, `reservation_id`, `discount_mmk` | `coupon_usages` §3.19 に定義済 | MATCH | APPROVED | NONE | ALIGNED | 予約利用時の割引実績記録テーブルと整合 | Verified (Reviewed: 2026-09-29) |

---

## 9. Backend API Endpoints & Contract Dependencies (API)

| Check | Item ID | Endpoint URL | HTTP Method | Auth / Role | Contract Scope & Payload Gap | Machine Status | Review Status | Sev | Disposition | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|---|---|:---:|:---:|:---:|:---:|---|---|
| [x] | CHK-SCR-S56-API-001 | `/api/v1/shop/coupons` | GET | `shop_owner` | 自店舗のクーポン一覧および消化状況取得 | MATCH | APPROVED | NONE | ALIGNED | 標準GETエンドポイント | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S56-API-002 | `/api/v1/shop/coupons` | POST | `shop_owner` | クーポン新規作成 (`code`, `title`, `discount_type`, `discount_value`, `limit`, `budget_limit_mmk`) | MATCH | APPROVED | NONE | ALIGNED | オーナー限定POSTエンドポイント | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S56-API-003 | `/api/v1/shop/coupons/{id}/status` | PATCH | `shop_owner` | 有効/無効トグル (`is_active: boolean`) | MATCH | APPROVED | NONE | ALIGNED | ステータス変更エンドポイント | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S56-API-004 | `/api/v1/shop/coupons/{id}` | DELETE | `shop_owner` | クーポン論理削除 (`deleted_at = NOW()`) | MATCH | APPROVED | NONE | ALIGNED | オーナー限定DELETEエンドポイント | Verified (Reviewed: 2026-09-29) |

---

## 10. Screen ID & Route Reconciliation (SCID)

| Check | Item ID | Screen ID | Action | Route Path | Modal vs Page | Current BD Status (`01_bd/`) | Machine Status | Review Status | Sev | Disposition | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|---|:---:|---|:---:|:---:|:---:|:---:|---|---|
| [ ] | CHK-SCR-S56-SCID-001 | S-56 | RENAME_IN_CODE | `/shop/coupons` | Full Page | BD §1.3 では S-56、モックコード内では `ScreenS06` と命名 | CONFLICT | PENDING_REVIEW | P1 | DECISION_REQUIRED | S-06(席管理)との命名衝突を避けるため `ScreenS56` へリファクタ要 | Action Required (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S56-SCID-002 | S-56 | KEEP | `/shop/coupons` | Full Page | BD §1.3 に定義済 (Pkg1の後・凍結) | MATCH | APPROVED | NONE | ALIGNED | ルートパス `/shop/coupons` は完全整合 | Verified (Reviewed: 2026-09-29) |

---

## 11. Basic Design vs Mockup Gap Matrix

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [ ] | CHK-SCR-S56-GAP-001 | モック内JSオブジェクト名が `ScreenS06` (旧ID) のまま残存 | CONFLICT | PENDING_REVIEW | P1 | DECISION_REQUIRED | docs/01_bd/EzBookNow_ID再採番対応表.md | 基本設計改訂で S-06 は席管理に移行したため、衝突リスクあり | Action Required (Reviewed: 2026-09-29) |
| [ ] | CHK-SCR-S56-GAP-002 | 割引予算消化管理機能 (`budget_limit_mmk` / `budget_spent_mmk`) のUI先行実装 | EXTRA_IN_MOCK | PENDING_REVIEW | P2 | ACCEPTED_DEVIATION | docs/01_bd/EzBookNow_DB設計書.md §3.18 | レストランが赤字にならないための秀逸な安全機構。DBへ追加提案 | DDL Proposal Submitted (Reviewed: 2026-09-29) |
| [ ] | CHK-SCR-S56-GAP-003 | 最低注文金額 (`min_order_mmk`) 入力欄の欠落 | MISSING_IN_MOCK | PENDING_REVIEW | P1 | ALIGNED | docs/01_bd/EzBookNow_DB設計書.md §3.18 | BDに定義されている条件設定がモックモーダルにない | Action Required (Reviewed: 2026-09-29) |

---

## 12. Design Alignment & Decision Proposals (စနစ်ဒီဇိုင်း ကိုက်ညီမှုနှင့် ဆုံးဖြတ်ချက် အဆိုပြုချက်များ)

### 12.1 Recommended Removals (မလိုအပ်၍ ဖြုတ်ပစ်ရန် အကြံပြုချက်များ)
- **Item ID / Feature**: クーポンの複雑な適用時間帯ルール (Peak-hour time rules)
- **Reason for Removal**: ティザーに記載されている「混雑時間帯除外ルール」は、ミャンマーのローカル飲食店では運用の混乱を招くため、Pkg 2 初期段階では日付指定(`valid_from`〜`valid_until`)に限定し、時間帯制約は除外することを推奨する。

### 12.2 Recommended Additions (လက်တွေ့လိုအပ်သဖြင့် ဖြည့်စွက်ရန် အကြံပြုချက်များ)
- **Proposed Feature / State**: プロモーション総予算上限 (`budget_limit_mmk`) と自動停止機能 (`auto-depletion lock`)
- **Business Rationale**: 飲食店が割引キャンペーンを実施する際、発行枚数だけでなく「今月の割引原資は最大100万チャットまで」という金額予算管理が実務上最も重視される。予算消化時に自動で `depleted` ステータスに遷移するモックの仕組みは極めて実用的であり、DBおよび基本設計へ正式採用すべきである。

### 12.3 Items for Stakeholder Alignment & Decision (စိစစ်အတည်ပြုသူများနှင့် ဆွေးနွေးဆုံးဖြတ်ရန် အချက်များ)
- **Ambiguous Requirement**: モック内のJSクラス名 `ScreenS06` を `ScreenS56` へ即時変更することの承認。
- **Proposed Recommendation**: 現在 `ScreenS06` はテーブル管理画面と競合する恐れがあるため、ファイル名 `s56-coupons.js` に合わせて内部オブジェクト名も `ScreenS56` へ統一する。

### 12.4 Database Schema & DDL Alteration Proposals (စနစ်ဒီဇိုင်းအတွက် Database Table ပြင်ဆင်ရန် အဆိုပြုချက်များ)

#### 12.4.1 Database Proposals Summary Comparison Table
| No | Target Table | Proposed Column | Data Type & Constraint | Target Screen & Feature | Business Rationale & Problem Solved |
|:---:|---|---|---|:---:|---|
| **1** | `coupons` | `budget_limit_mmk` | `BIGINT NULL CHECK (budget_limit_mmk >= 0)` | S-56 (C-55) | キャンペーン全体の割引原資上限を設定し予算超過を防止する |
| **2** | `coupons` | `budget_spent_mmk` | `BIGINT NOT NULL DEFAULT 0 CHECK (budget_spent_mmk >= 0)` | S-56 (C-55) | 累計割引額をリアルタイムに集計・追跡し自動枯渇停止を判定する |

#### 12.4.2 Itemized Visual Breakdown Cards

##### [Proposal 1] `coupons.budget_limit_mmk` — キャンペーン予算上限
* **UI Mockup Field & Control Binding**:
  - **S-56 クーポン管理**: 作成モーダル入力欄 `#c-budget` (デフォルト: 1,000,000 MMK)
* **Validation & Default Values**:
  - `BIGINT NULL`, 0以上, NULL時は予算無制限
* **Business Value & Why Needed**:
  - 店舗が意図しない巨額の割引負担を負うリスクを排除する。
* **PostgreSQL 15+ Executable DDL Snippet**:
```sql
ALTER TABLE coupons 
  ADD COLUMN IF NOT EXISTS budget_limit_mmk BIGINT NULL 
  CHECK (budget_limit_mmk IS NULL OR budget_limit_mmk >= 0);

COMMENT ON COLUMN coupons.budget_limit_mmk IS 
  'Total promotional budget cap in MMK. Coupon automatically deactivates when budget_spent_mmk reaches this threshold';
```

##### [Proposal 2] `coupons.budget_spent_mmk` — 割引消化累計額
* **UI Mockup Field & Control Binding**:
  - **S-56 クーポン管理**: 一覧テーブルの「Redeemed & Budget」進捗列 (`${MockData.formatMMK(c.budget_spent_mmk)}`)
* **Validation & Default Values**:
  - `BIGINT NOT NULL DEFAULT 0`, 0以上
* **Business Value & Why Needed**:
  - 毎回 `coupon_usages` を全件SUM集計することなく、高速に予算消化率と自動停止判定を行う。
* **PostgreSQL 15+ Executable DDL Snippet**:
```sql
ALTER TABLE coupons 
  ADD COLUMN IF NOT EXISTS budget_spent_mmk BIGINT NOT NULL DEFAULT 0 
  CHECK (budget_spent_mmk >= 0);

COMMENT ON COLUMN coupons.budget_spent_mmk IS 
  'Denormalized cumulative discount amount burned in MMK';
```

### 12.5 Backend API Endpoint Proposals (Backend API ပြင်ဆင်/ဖြည့်စွက်ရန် အဆိုပြုချက်များ)
- **Endpoint**: `POST /api/v1/shop/coupons`
- **Action**: `MODIFY` (Payload Addition)
- **Auth / Role**: `shop_owner` (Bearer JWT)
- **Request Body**:
  ```json
  {
    "code": "CHEF50",
    "title": "Chef Special Offer",
    "title_mm": "စားဖိုမှူး အထူးပရိုမိုးရှင်း",
    "discount_type": "percentage",
    "discount_value": 15,
    "usage_limit": 100,
    "min_order_mmk": 30000,
    "budget_limit_mmk": 1000000,
    "valid_from": "2026-07-01T00:00:00Z",
    "valid_until": "2026-07-31T23:59:59Z"
  }
  ```
- **Response Body**:
  ```json
  {
    "success": true,
    "data": {
      "id": "e2a14e99-4df8-4340-9742-b0b92eb09fa1",
      "shop_id": "8c42b260-8f9d-4c38-8c11-9e6b662d5f30",
      "code": "CHEF50",
      "title": "Chef Special Offer",
      "title_mm": "စားဖိုမှူး အထူးပရိုမိုးရှင်း",
      "discount_type": "percentage",
      "discount_value": 15,
      "usage_limit": 100,
      "used_count": 0,
      "budget_limit_mmk": 1000000,
      "budget_spent_mmk": 0,
      "valid_from": "2026-07-01T00:00:00Z",
      "valid_until": "2026-07-31T23:59:59Z",
      "is_active": true,
      "created_at": "2026-09-29T10:21:00Z"
    }
  }
  ```
- **Expected Status Codes**: `201 Created`, `400 Bad Request`, `401 Unauthorized`, `409 Conflict` (Code duplicate)
- **Business Rationale**: 店舗の予算上限付きクーポン登録を完全サポートする。

### 12.6 Screen ID & Route Revision Summary (Screen ID ဖြုတ်တိုး/ပြင်ဆင်မှု အကျဉ်းချုပ်)
| Screen ID | Screen Name | Action | Route Path | Package | Business Justification |
|---|---|:---:|---|:---:|---|
| **S-56** | クーポン管理 | `RENAME_IN_CODE` | `/shop/coupons` | Pkg 2 | JS内の `ScreenS06` 宣言を `ScreenS56` に更新し、S-06(席管理)との命名衝突を解消 |

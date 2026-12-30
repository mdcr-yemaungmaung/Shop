# Business Flow Gap Checklist: [FL-04] 店舗登録〜運用開始(運営代行)

| Property | Value |
|---|---|
| Flow ID | FL-04 |
| Flow Name | 店舗登録〜運用開始(運営代行) |
| Release Package | Pkg 1 (Core MVP) |
| Primary Roles / Actors | operator (運営者), shop_owner (店舗管理者), NestJS, Supabase Auth |
| Primary Source | docs/01_bd/EzBookNow_業務・機能関連設計書.md §1.6 |
| Mockup Variant | docs/06_mockup/shop/ (および admin/) |
| Generated At | 2026-09-29 10:15 |
| Last Updated | 2026-09-29 10:15 |

---

### Alignment & Verification Summary

| Checked / Passed [x] | Pending / Gaps [ ] | Total Evaluated | Basic Design Match Rate |
|:---:|:---:|:---:|:---:|
| **9** | **0** | **9** | **100.0%** |

---

## 1. Flow Purpose & Conditions

- **Purpose**: 営業活動で加盟が合意した店舗を運営者が直接登録し、店舗アカウントを発行、店舗が初期設定（営業時間・席・店舗情報・メニュー）を行って受付を開始する。
- **Trigger / Precondition**: 運営が営業活動で加盟合意し、店舗情報・契約プラン・オーナー連絡先を受領する。
- **End Condition (Success)**: 店舗が初期設定を完了し、S-01で「受付を開始する」を実行して `shops.status='active'` に遷移、予約リンク・店頭QR(S-08)を発行してSNS等に掲出する。
- **End Condition (Abnormal / Cancelled)**: 運営登録の中止、または初期パスワード設定リンクの有効期限切れ(24時間)。

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-FL04-PURP-001 | 運営代行による店舗登録フロー(申請・審査なし)の明確化 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_業務・機能関連設計書.md §1.6 | Pkg1はAD-04起点でowners+subscriptions+shopsを一括生成 | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-FL04-PURP-002 | 初期ステータス `approved`(受付準備中)から `active` への遷移条件定義 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_業務・機能関連設計書.md §1.6 | 営業時間・席・公開メニュー充足で「受付を開始する」ボタン活性化 | Verified (Reviewed: 2026-09-29) |

---

## 2. Actors & Functions Mapping

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-FL04-ACTR-001 | 運営(operator)と店舗オーナー(shop_owner)の責務分離 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_業務・機能関連設計書.md §1.6 | 登録はoperator、初期設定と受付開始はshop_ownerが担当 | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-FL04-FUNC-001 | 関連機能ID (B-03, C-01, C-02, C-03, C-04, C-05, C-06) の網羅 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_業務・機能関連設計書.md §1.6, §2.2 | S-02, S-03, S-04, S-05, S-06, S-07, S-08, S-01連携完了 | Verified (Reviewed: 2026-09-29) |

---

## 3. Screen Sequence

```mermaid
flowchart TD
    A["営業合意・情報受領"] --> B["運営: AD-04 店舗登録"]
    B --> C["DB: owners + subscriptions + shops 作成 (status='approved')"]
    C --> D["shop_users 自動発行 & MAIL-14 送信"]
    D --> E["店舗: PW設定 → S-02 ログイン"]
    E --> F["初期設定 (S-05 営業時間 / S-06 席 / S-07 店舗情報・メニュー)"]
    F --> G["S-01「受付を開始する」押下 → status='active'"]
    G --> H["S-08 予約リンク・QR発行 → 店頭・SNS掲出"]
```

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-FL04-SEQN-001 | 画面遷移シーケンスの整合性 (AD-04 → S-02 → S-05/06/07 → S-01 → S-08) | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_業務・機能関連設計書.md §1.6 | モックアップ実装のルーティングと完全一致 | Verified (Reviewed: 2026-09-29) |

---

## 4. Business Rules & Constraints

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-FL04-RULE-001 | 公開要件バリデーション (営業時間・席・公開メニュー登録必須) | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_業務・機能関連設計書.md §1.6 | s01-dashboard.js にて要件充足判定とバッジ制御を実装 | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-FL04-RULE-002 | 監査ログ `operation_logs` 記録義務 (登録・発行) | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_業務・機能関連設計書.md §1.6 | operator登録、店舗受付開始の両契機で監査ログ記録 | Verified (Reviewed: 2026-09-29) |

---

## 5. Step-by-Step Flow Execution

### 5.1 Normal Flow (Happy Path)
1. operatorがAD-04で店舗情報、契約プラン、オーナー連絡先を入力し登録。
2. NestJSが単一トランザクションで `owners` + `subscriptions` + `shops` を作成し、初期ステータス `approved` を設定。
3. `shop_users` (role='owner') を自動生成し、初期PW設定リンク付きMAIL-14を送信。
4. 店舗オーナーがパスワードを設定し、S-02でログイン。
5. S-05で営業時間、S-06で席・テーブル、S-07で店舗情報・メニュー・ブランド設定を完了。
6. S-01ダッシュボードの「受付を開始する」ボタンが活性化し、押下すると `status='active'` に更新。
7. S-08で自店の予約リンク(`/s/{slug}`)およびQRコードを発行し、SNSや店頭POPに掲出。

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-FL04-NORM-001 | 正常系ステップ 1〜7 の通貫動作 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_業務・機能関連設計書.md §1.6 | モックアップ各画面でスムーズに再現可能 | Verified (Reviewed: 2026-09-29) |

### 5.2 Alternative & Error Flows
- パスワード設定リンクの期限切れ（24時間）: ログイン画面(S-02)のパスワードリセット(S-03)より再発行。
- 公開要件未充足時のS-01ガード: 未登録項目（営業時間・席・メニュー）のガイドリンクを表示し、誤公開を防止。

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-FL04-ALTR-001 | 公開要件未充足時のガイド制御とリンク遷移 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_業務・機能関連設計書.md §1.6 | s01-dashboard.js 未完了ステップ誘導カード実装 | Verified (Reviewed: 2026-09-29) |

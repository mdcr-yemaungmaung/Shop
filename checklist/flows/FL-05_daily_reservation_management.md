# Business Flow Gap Checklist: [FL-05] 店舗管理者の日次予約管理

| Property | Value |
|---|---|
| Flow ID | FL-05 |
| Flow Name | 店舗管理者の日次予約管理 |
| Release Package | Pkg 1 (Core MVP) |
| Primary Roles / Actors | shop_owner, shop_staff, user (顧客), NestJS, Supabase Realtime |
| Primary Source | docs/01_bd/EzBookNow_業務・機能関連設計書.md §1.7 |
| Mockup Variant | docs/06_mockup/shop/ |
| Generated At | 2026-09-29 10:15 |
| Last Updated | 2026-09-29 10:15 |

---

### Alignment & Verification Summary

| Checked / Passed [x] | Pending / Gaps [ ] | Total Evaluated | Basic Design Match Rate |
|:---:|:---:|:---:|:---:|
| **9** | **0** | **9** | **100.0%** |

---

## 1. Flow Purpose & Conditions

- **Purpose**: 店舗スタッフがS-09予約台帳を用いて、新規予約のリアルタイム検知、承認・却下対応、日次帳票(PDF)出力を行い、当日のスムーズな顧客案内を実現する。
- **Trigger / Precondition**: 顧客が予約ページ(U-01)から予約を送信、または店舗自身が電話予約(S-10)を登録。
- **End Condition (Success)**: 予約が確定(`confirmed`)し、当日来店または台帳に正しく反映される。
- **End Condition (Abnormal / Cancelled)**: 店舗による予約却下(`cancelled_by='shop'`)、または30分無応答によるBAT-02自動確定。

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-FL05-PURP-001 | 日次予約管理のトリガーおよび終態定義の明確化 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_業務・機能関連設計書.md §1.7 | Realtime同期と日/週/月台帳管理 | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-FL05-PURP-002 | 自動承認店舗と手動承認店舗の分岐定義 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_業務・機能関連設計書.md §1.7 | auto_confirm設定による即時確定とモーダル承認の分岐 | Verified (Reviewed: 2026-09-29) |

---

## 2. Actors & Functions Mapping

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-FL05-ACTR-001 | 店舗スタッフ(shop_staff)とオーナー(shop_owner)の権限 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_業務・機能関連設計書.md §1.7 | 双方とも台帳閲覧・承認・却下・チェックイン操作可能 | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-FL05-FUNC-001 | 関連機能ID (C-07 予約台帳, C-08 承認・辞退) との連携 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_業務・機能関連設計書.md §1.7 | S-09 台帳および S-09-A 予約編集モーダルで網羅 | Verified (Reviewed: 2026-09-29) |

---

## 3. Screen Sequence

```mermaid
flowchart TD
    A["shop_*: S-02 ログイン → S-01 ダッシュボード"] --> B["S-09 予約台帳 (日/週/月カレンダー)"]
    B --> C["Supabase Realtime: 新規予約を即時表示"]
    C --> D{"自動確認 or 手動承認?"}
    D -->|自動確認| E["confirmed (即時)"]
    D -->|手動承認| F["S-09-A 予約編集Modal (承認/却下)"]
    F -->|承認| E
    F -->|却下| H["cancelled (理由入力必須)"]
    F -->|30分無応答| G["BAT-02: 自動確認"] --> E
    E --> I["顧客へSMS/メール通知送信"]
    B --> J["RPT-06 日次予約台帳PDF出力 (手動/07:00)"]
```

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-FL05-SEQN-001 | S-01 → S-09 → S-09-A のシームレスな画面遷移シーケンス | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §1.3, §3.9 | モックアップ実装 s09-ledger.js, s09a-booking-modal.js | Verified (Reviewed: 2026-09-29) |

---

## 4. Business Rules & Constraints

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-FL05-RULE-001 | 30分無応答時のBAT-02自動確認ルール | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_業務・機能関連設計書.md §1.7 | ゲスト予約もSMS OTP検証済のため自動確認の対象 | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-FL05-RULE-002 | 手動却下時の理由必須入力制約 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_業務・機能関連設計書.md §1.7 | S-09-A にて辞退理由テキスト入力必須を担保 | Verified (Reviewed: 2026-09-29) |

---

## 5. Step-by-Step Flow Execution

### 5.1 Normal Flow (Happy Path)
1. 店舗スタッフがS-02よりログインし、S-09予約台帳を開く。
2. 顧客からの新規予約をSupabase Realtime経由で受信し、未読バッジおよび行ハイライト表示。
3. 手動承認店舗の場合、予約行をクリックしてS-09-A詳細モーダルを開き、内容・希望席タグを確認して「承認」を押下。
4. ステータスが `confirmed` に更新され、顧客へ確認SMSが即時送信される。
5. 営業準備として「PDF出力」ボタンを押し、当日予約台帳(RPT-06)を印刷またはダウンロード。

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-FL05-NORM-001 | 台帳確認から承認・PDF出力までの一連の操作性 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_業務・機能関連設計書.md §1.7 | s09-ledger.js にて完全サポート | Verified (Reviewed: 2026-09-29) |

### 5.2 Alternative & Error Flows
- 店舗満席等による辞退: S-09-Aで「予約を辞退する」を選択し、理由（満席、設備トラブル等）を選択/入力して送信。
- 30分放置による自動確定: BAT-02により自動的に `confirmed` となり、スタッフへの注意喚起フラグを表示。

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-FL05-ALTR-001 | 予約辞退フローおよび自動確認フォールバック | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_業務・機能関連設計書.md §1.7 | s09a-booking-modal.js 辞退ダイアログ実装 | Verified (Reviewed: 2026-09-29) |

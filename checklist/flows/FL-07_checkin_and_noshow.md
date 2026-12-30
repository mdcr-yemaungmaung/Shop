# Business Flow Gap Checklist: [FL-07] チェックイン・ノーショー確定

| Property | Value |
|---|---|
| Flow ID | FL-07 |
| Flow Name | チェックイン・ノーショー確定 |
| Release Package | Pkg 1 (Core MVP) |
| Primary Roles / Actors | shop_staff, shop_owner, BAT-06 (Batch), NestJS |
| Primary Source | docs/01_bd/EzBookNow_業務・機能関連設計書.md §1.9 |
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

- **Purpose**: 来店当日の顧客チェックインを記録し、来店しなかった顧客に対しては猶予時間後の自動バッチ(BAT-06)または手動操作でノーショー確定を行い、店舗の回転率とノーショー実績を適正管理する。
- **Trigger / Precondition**: 当日予約の来店時刻(`starts_at`)の到来。
- **End Condition (Success)**: チェックイン記録により `status='checked_in'` (退店時 `completed`)、またはノーショー確定により `status='no_show'` となり、`no_show_count` が加算される。
- **End Condition (Abnormal / Cancelled)**: 誤確定時の取り消し操作（来店日翌日まで・理由必須入力・`no_show_count`減算）。

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-FL07-PURP-001 | 当日チェックインおよびノーショー自動確定サイクルの定義 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_業務・機能関連設計書.md §1.9 | 台帳上のワンクリックチェックインとBAT-06連携 | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-FL07-PURP-002 | 誤確定時の取り消し猶予期限および履歴保護 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_業務・機能関連設計書.md §1.9 | 翌日まで取り消し可能・operation_logs記録 | Verified (Reviewed: 2026-09-29) |

---

## 2. Actors & Functions Mapping

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-FL07-ACTR-001 | 店舗スタッフ(shop_staff)とバッチ(BAT-06)の役割分担 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_業務・機能関連設計書.md §1.9 | スタッフ手動優先、毎時xx:30バッチによる自動回収 | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-FL07-FUNC-001 | 機能ID C-10 (来店管理: チェックイン/ノーショー) との紐付け | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_業務・機能関連設計書.md §1.9, §2.2 | S-09 予約台帳および S-09-A 詳細モーダルで完全対応 | Verified (Reviewed: 2026-09-29) |

---

## 3. Screen Sequence

```mermaid
flowchart TD
    A["予約: confirmed (来店当日)"] --> B{"顧客来店?"}
    B -->|来店| C["店舗スタッフ: S-09で「チェックイン」押下"]
    C --> D["status: confirmed → checked_in"]
    D --> E["退店時: status=completed"]
    B -->|未来店| F["終了時刻経過でS-09に「未チェックイン」警告バッジ"]
    F --> G{"猶予時間内に店舗確認?"}
    G -->|確認・手動ノーショー| H["S-09-A: ノーショー確定押下"]
    G -->|放置| I["BAT-06: 毎時xx:30 自動ノーショー処理<br/>(猶予 shops.no_show_grace_min / 既定60分)"]
    H --> J["status='no_show' / no_show_count加算"]
    I --> J
    J -.誤確定救済.-> K["ノーショー取り消し (翌日まで・理由必須) → checked_in へ復帰"]
```

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-FL07-SEQN-001 | 台帳S-09でのステータス遷移（confirmed → checked_in / no_show） | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §1.3, §3.9 | s09-ledger.js, s09a-booking-modal.js | Verified (Reviewed: 2026-09-29) |

---

## 4. Business Rules & Constraints

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-FL07-RULE-001 | 店舗別のノーショー猶予時間設定 (`shops.no_show_grace_min`) | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_業務・機能関連設計書.md §1.9 | 既定60分、S-07運用設定にてカスタマイズ可能 | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-FL07-RULE-002 | Pkg1での顧客ノーショー通知・口コミ依頼の除外 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_業務・機能関連設計書.md §1.9 | 異議申立窓口未整備のため通知なし、口コミはPkg1以降 | Verified (Reviewed: 2026-09-29) |

---

## 5. Step-by-Step Flow Execution

### 5.1 Normal Flow (Happy Path)
1. 予約客が来店した際、スタッフがS-09予約台帳の一覧またはS-09-A詳細モーダルで「チェックイン」を押下。
2. ステータスが `checked_in` に遷移し、台帳バッジが緑色「着席」に更新。
3. 顧客退店時に「退店完了」を押すことで `completed` に記録。

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-FL07-NORM-001 | チェックインおよび着席中管理の操作性 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_業務・機能関連設計書.md §1.9 | s09-ledger.js アクションボタン実装 | Verified (Reviewed: 2026-09-29) |

### 5.2 Alternative & Error Flows
- ノーショー自動処理: 来店予定時刻から `no_show_grace_min`（例: 60分）経過後、BAT-06により自動的に `no_show` に移行。
- 誤確定の取り消し: スタッフの押し間違えの場合、翌日中であればS-09-Aから「ノーショーを取り消す」を選択し、理由を入力して `checked_in` または `completed` へ復旧可能。

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-FL07-ALTR-001 | 未チェックイン警告バッジおよび取り消し操作 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_業務・機能関連設計書.md §1.9 | s09a-booking-modal.js ノーショー取り消しモーダル | Verified (Reviewed: 2026-09-29) |

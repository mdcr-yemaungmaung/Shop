# Business Flow Gap Checklist: [FL-09] 受付停止〜契約終了

| Property | Value |
|---|---|
| Flow ID | FL-09 |
| Flow Name | 受付停止〜契約終了 |
| Release Package | Pkg 1 (Core MVP) |
| Primary Roles / Actors | shop_owner, operator, super_admin, BAT-08 (Batch), NestJS |
| Primary Source | docs/01_bd/EzBookNow_業務・機能関連設計書.md §1.11 |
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

- **Purpose**: 店舗の受付一時停止(休止)および解約・閉店時のフローを定義し、既存予約の保護、顧客への閉店通知、90日間のデータ保持とBAT-08による匿名化を実施する。
- **Trigger / Precondition**: 店舗から運営への受付停止または解約の連絡(メール/電話による手作業受付)。
- **End Condition (Success)**: 一時停止の場合は `shops.status='suspended'`、閉店の場合は `shops.status='closed'` となり、予約ページが停止表示または404化され、データが適正に保持・匿名化される。
- **End Condition (Abnormal / Cancelled)**: 運営によるヒアリングでの解約取り下げ、または受付再開による `active` 復帰。

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-FL09-PURP-001 | 手作業受付(MU)とAD-04でのシステム反映の明確化 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_業務・機能関連設計書.md §1.11 | Pkg1では店舗画面からのワンタッチ解約は設けず運営代行で制御 | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-FL09-PURP-002 | `suspended` (受付停止中) と `closed` (閉店) の状態区分 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_業務・機能関連設計書.md §1.11 | ステータス設計書およびDB設計書と完全一致 | Verified (Reviewed: 2026-09-29) |

---

## 2. Actors & Functions Mapping

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-FL09-ACTR-001 | 運営管理者(operator)および特権管理者(super_admin)の権限統制 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_業務・機能関連設計書.md §1.11 | 一時停止はoperator、解約閉店はsuper_adminのみ許可 | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-FL09-FUNC-001 | 機能ID B-03 (店舗管理) および通知 (MAIL-11, MAIL-21) 連携 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_業務・機能関連設計書.md §1.11, §2.2 | 予約客への閉店通知および所属スタッフへの停止通知 | Verified (Reviewed: 2026-09-29) |

---

## 3. Screen Sequence

```mermaid
flowchart TD
    A["店舗: 受付停止/解約を運営へ連絡 (メール・電話)"] --> B["運営(operator): 依頼内容確認・合意"]
    B --> C{"一時停止 or 契約終了?"}
    C -->|一時停止| D["AD-04: 受付停止に設定 (status='suspended')"]
    D --> E["予約ページ:「受付停止中」表示 (既存予約は台帳S-09で対応継続)"]
    D --> F["MAIL-21: 所属shop_usersへ通知"]
    C -->|契約終了| G["AD-04: 閉店に設定 (status='closed' ※super_admin)"]
    G --> H["将来予約を一括キャンセル"]
    H --> I["MAIL-11: 予約客へ閉店通知 (shop_closed)"]
    G --> J["予約ページを404化"]
    G --> K["店舗データ90日保持 → BAT-08で匿名化"]
```

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-FL09-SEQN-001 | 停止・解約シーケンスと店舗側ダッシュボード(S-01)表示制御 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §1.3, §3.1 | s01-dashboard.js にて停止中バナー表示を実装 | Verified (Reviewed: 2026-09-29) |

---

## 4. Business Rules & Constraints

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-FL09-RULE-001 | 一時停止中の既存予約の履行義務 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_業務・機能関連設計書.md §1.11 | 新規予約のみブロックし、確定済み予約はS-09で対応継続 | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-FL09-RULE-002 | 閉店後のデータ90日保持とPDPA準拠の匿名化 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_業務・機能関連設計書.md §1.11 | 90日経過後にBAT-08が個人情報を匿名化し統計用レコードとして保持 | Verified (Reviewed: 2026-09-29) |

---

## 5. Step-by-Step Flow Execution

### 5.1 Normal Flow (Happy Path)
1. 店舗が改装や休業に伴い、運営窓口へ一時停止を申し出。
2. 運営者がAD-04にて対象店舗を `status='suspended'` に更新。
3. 予約リンク(`/s/{slug}`)が「現在受付を停止しております」表示となり、新規予約の入力が遮断される。
4. 店舗スタッフはS-02ログイン後、S-09予約台帳で休業日前の既存予約客のチェックインを継続管理。
5. 改装終了後、運営へ再開を連絡し、公開要件充足により `status='active'` に復帰。

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-FL09-NORM-001 | 受付停止から再開までの一貫した整合性 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_業務・機能関連設計書.md §1.11 | ステータス連動UI制御 | Verified (Reviewed: 2026-09-29) |

### 5.2 Alternative & Error Flows
- 閉店・契約終了: super_adminが閉店処理を実行。将来予約客全員へMAIL-11が自動送付され、メール未所持客には店舗スタッフが電話連絡を実施。

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-FL09-ALTR-001 | 閉店時の一括キャンセルおよび通知フロー | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_業務・機能関連設計書.md §1.11 | 一括ステータス変更とメールキューイング | Verified (Reviewed: 2026-09-29) |

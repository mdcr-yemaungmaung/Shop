# Business Flow Gap Checklist: [FL-06] 手動電話予約登録(オフライン対応)

| Property | Value |
|---|---|
| Flow ID | FL-06 |
| Flow Name | 手動電話予約登録(オフライン対応) |
| Release Package | Pkg 1 (Core MVP - ミャンマー市場必須) |
| Primary Roles / Actors | shop_owner, shop_staff, customer (電話客), Service Worker (IndexedDB), NestJS |
| Primary Source | docs/01_bd/EzBookNow_業務・機能関連設計書.md §1.8 |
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

- **Purpose**: 全予約の40〜60%を占める電話予約を店舗スタッフが迅速に手動登録し、通信障害時（オフライン時）でもIndexedDBにキューイングして復旧後に自動同期する。
- **Trigger / Precondition**: 顧客からの電話予約依頼、またはウォークイン客の直接受付。
- **End Condition (Success)**: 予約が即時または同期後に `confirmed` となり、予約台帳(S-09)に反映される。電話番号宛へのSMS通知は任意。
- **End Condition (Abnormal / Cancelled)**: 空席重複による別枠再提案、またはオフライン同期時の競合エラー(MAIL-23通知・店舗スタッフによる電話調整)。

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-FL06-PURP-001 | 電話予約の代理登録およびオフライン耐性の仕様定義 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_業務・機能関連設計書.md §1.8 | Pkg1最重要機能としてS-10およびS-09-Bで提供 | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-FL06-PURP-002 | オフライン時の同期キューイングと冪等性管理 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_業務・機能関連設計書.md §1.8 | client_request_id (UUID) による一意キー制御 | Verified (Reviewed: 2026-09-29) |

---

## 2. Actors & Functions Mapping

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-FL06-ACTR-001 | 店舗スタッフ(shop_staff)の代理登録権限 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_業務・機能関連設計書.md §1.8 | source='phone'としてスタッフ操作で登録 | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-FL06-FUNC-001 | 機能ID C-09 (手動予約登録) との完全紐付け | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_業務・機能関連設計書.md §1.8, §2.2 | S-10 単独画面および S-09-B モーダルで共通実装 | Verified (Reviewed: 2026-09-29) |

---

## 3. Screen Sequence

```mermaid
flowchart TD
    A["顧客: 電話で予約依頼"] --> B["店舗スタッフ: S-10 手動予約画面 (または S-09-B Modal)"]
    B --> C["顧客氏名・電話番号・日時・人数・コース・希望席タグ入力"]
    C --> D{"通信状態"}
    D -->|オンライン| E["NestJS: POST /v1/reservations (source='phone')"]
    D -->|オフライン| F["Service Worker: IndexedDBキューに保存 (client_request_id採番)"]
    F --> G["台帳S-09に「同期待ち(pending_sync)」表示"]
    G --> H["通信復旧時 (Background Sync) 自動再送信"]
    H --> E
    E --> I{"排他チェック (pg_advisory_xact_lock)"}
    I -->|競合なし| J["confirmed 確定 → 台帳S-09反映"]
    I -->|競合あり(オンライン)| K["別枠提案 → 再入力"]
    I -->|競合あり(オフライン同期)| L["台帳S-09に同期失敗警告バッジ表示 + MAIL-23通知"]
```

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-FL06-SEQN-001 | S-10 / S-09-B から台帳 S-09 への同期シーケンス | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §1.3, §3.10 | s10-manual-booking.js, s09b-new-booking-modal.js | Verified (Reviewed: 2026-09-29) |

---

## 4. Business Rules & Constraints

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-FL06-RULE-001 | 電話番号OTP検証の省略ルール | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_業務・機能関連設計書.md §1.8 | 店舗と電話通話中であるためSMS OTPは不要(即時登録) | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-FL06-RULE-002 | オフライン閲覧用キャッシュ (直近7日データ+卓割当マスタ) | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_業務・機能関連設計書.md §1.8 | PWAキャッシュにより圏外でも台帳閲覧可能 | Verified (Reviewed: 2026-09-29) |

---

## 5. Step-by-Step Flow Execution

### 5.1 Normal Flow (Happy Path)
1. 電話を受けながらS-10または台帳上の「＋新規予約(S-09-B)」を開く。
2. 顧客名、電話番号、来店希望日時、人数、コース、希望席タグ（窓際、TV前など）を入力。
3. 空席枠のリアルタイム判定がOKであれば「登録を確定」を押下。
4. `source='phone'`, `status='confirmed'` として即座に台帳へ反映され、顧客に口頭で予約成立を伝達。

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-FL06-NORM-001 | 電話受付から30秒以内のクイック登録操作性 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_業務・機能関連設計書.md §1.8 | 入力フォームのキーボード最適化とバリデーション | Verified (Reviewed: 2026-09-29) |

### 5.2 Alternative & Error Flows
- オフライン登録: ネット切断中に登録すると「未同期 1件」バッジが台帳に黄色で表示。ネット復旧時にバックグラウンドで自動同期され、成功時に緑色バッジに変化。
- オフライン同期競合: 万が一オンライン予約と重複した場合は赤色警告バッジを表示し、スタッフが電話で顧客へ連絡し時間変更を合意。

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-FL06-ALTR-001 | オフラインキューおよび競合解決インジケータ | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_業務・機能関連設計書.md §1.8 | s10-manual-booking.js オフラインシミュレーション対応 | Verified (Reviewed: 2026-09-29) |

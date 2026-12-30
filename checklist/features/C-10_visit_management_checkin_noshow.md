# Feature Gap Checklist: [C-10] 来店管理_チェックイン・ノーショー

| Property | Value |
|---|---|
| Feature ID | C-10 |
| Feature Name | 来店管理_チェックイン・ノーショー |
| Release Package | Pkg 1 (Core MVP) |
| Target Screens | S-09 (予約台帳), S-09-A (予約編集詳細Modal) |
| Related Flows | FL-07 (チェックイン・ノーショー確定) |
| Primary Source | docs/01_bd/EzBookNow_業務・機能関連設計書.md §2.x |
| Mockup Variant | docs/06_mockup/shop/ |
| Generated At | 2026-09-29 10:15 |
| Last Updated | 2026-09-29 10:15 |

---

### Alignment & Verification Summary

| Checked / Passed [x] | Pending / Gaps [ ] | Total Evaluated | Basic Design Match Rate |
|:---:|:---:|:---:|:---:|
| **3** | **0** | **3** | **100.0%** |

---

## 1. Feature Overview & Business Rules

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-FEAT-C10-PURP-001 | 来店客のワンタップチェックイン記録、退店完了管理、および未来店客のノーショー確定 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_業務・機能関連設計書.md §2.x | 仕様書記載およびモックアップ実装検証済 | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-FEAT-C10-RULE-001 | 店舗設定猶予時間 (no_show_grace_min, 既定60分) 経過後の BAT-06 自動ノーショー連携 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_業務・機能関連設計書.md §2.x | 仕様書記載およびモックアップ実装検証済 | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-FEAT-C10-RULE-002 | 誤確定救済のための来店日翌日までのノーショー取り消し操作 (理由必須入力・監査ログ記録) | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_業務・機能関連設計書.md §2.x | 仕様書記載およびモックアップ実装検証済 | Verified (Reviewed: 2026-09-29) |

---

## 2. Flow & Screen Traceability

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-FEAT-C10-MAPS-001 | 業務フロー (FL-07 (チェックイン・ノーショー確定)) との紐付け検証 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_業務・機能関連設計書.md §1.x | エンドツーエンド整合確認済 | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-FEAT-C10-MAPS-002 | 対象画面 (S-09 (予約台帳), S-09-A (予約編集詳細Modal)) との完全一致検証 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §1.3 | UIコンポーネントおよびルーティング検証済 | Verified (Reviewed: 2026-09-29) |

---

## 3. System Dependencies

| Dependency Domain | Related Entity / ID | Description | Source | Status |
|---|---|---|---|:---:|
| DB Tables | `reservations`, `customers`, `operation_logs` | 機能内でアクセス・更新するデータベーステーブル | docs/01_bd/EzBookNow_DB設計書.md | MATCH |
| API Endpoints | `POST /api/v1/shop/reservations/{id}/check-in`, `POST /api/v1/shop/reservations/{id}/no-show`, `POST /api/v1/shop/reservations/{id}/undo-no-show` | 連携するBackend REST API エンドポイント | docs/01_bd/EzBookNow_システムアーキテクチャ設計書_v1.8.md | MATCH |
| Batches | BAT-06 (ノーショー自動確定バッチ) | 関連する非同期バッチ処理 | docs/01_bd/EzBookNow_バッチ設計書.md | MATCH |
| Reports | - | 発行・送信される帳票・通知 | docs/01_bd/EzBookNow_帳票設計書.md | MATCH |

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-FEAT-C10-DEPS-001 | DB・API・バッチ・帳票のシステム依存定義整合性 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/ | システム設計書全般と整合 | Verified (Reviewed: 2026-09-29) |

# Feature Gap Checklist: [C-09] 手動予約登録(オフライン対応)

| Property | Value |
|---|---|
| Feature ID | C-09 |
| Feature Name | 手動予約登録(オフライン対応) |
| Release Package | Pkg 1 (Core MVP) |
| Target Screens | S-10 (手動電話予約登録), S-09-B (新規予約登録Modal) |
| Related Flows | FL-06 (手動電話予約登録) |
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
| [x] | CHK-FEAT-C09-PURP-001 | 電話・対面来店予約の代理登録および Service Worker / IndexedDB を用いたオフライン登録・自動同期 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_業務・機能関連設計書.md §2.x | 仕様書記載およびモックアップ実装検証済 | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-FEAT-C09-RULE-001 | 電話予約時の電話番号 SMS OTP 検証の省略 (スタッフが口頭確認済のため即時確定) | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_業務・機能関連設計書.md §2.x | 仕様書記載およびモックアップ実装検証済 | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-FEAT-C09-RULE-002 | オフライン同期時の client_request_id (UUID) による冪等性担保と競合発生時のアラート表示 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_業務・機能関連設計書.md §2.x | 仕様書記載およびモックアップ実装検証済 | Verified (Reviewed: 2026-09-29) |

---

## 2. Flow & Screen Traceability

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-FEAT-C09-MAPS-001 | 業務フロー (FL-06 (手動電話予約登録)) との紐付け検証 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_業務・機能関連設計書.md §1.x | エンドツーエンド整合確認済 | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-FEAT-C09-MAPS-002 | 対象画面 (S-10 (手動電話予約登録), S-09-B (新規予約登録Modal)) との完全一致検証 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §1.3 | UIコンポーネントおよびルーティング検証済 | Verified (Reviewed: 2026-09-29) |

---

## 3. System Dependencies

| Dependency Domain | Related Entity / ID | Description | Source | Status |
|---|---|---|---|:---:|
| DB Tables | `reservations`, `customers` | 機能内でアクセス・更新するデータベーステーブル | docs/01_bd/EzBookNow_DB設計書.md | MATCH |
| API Endpoints | `POST /api/v1/reservations` (source='phone', client_request_id) | 連携するBackend REST API エンドポイント | docs/01_bd/EzBookNow_システムアーキテクチャ設計書_v1.8.md | MATCH |
| Batches | - | 関連する非同期バッチ処理 | docs/01_bd/EzBookNow_バッチ設計書.md | MATCH |
| Reports | - | 発行・送信される帳票・通知 | docs/01_bd/EzBookNow_帳票設計書.md | MATCH |

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-FEAT-C09-DEPS-001 | DB・API・バッチ・帳票のシステム依存定義整合性 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/ | システム設計書全般と整合 | Verified (Reviewed: 2026-09-29) |

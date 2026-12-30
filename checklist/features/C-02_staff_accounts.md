# Feature Gap Checklist: [C-02] 店舗スタッフアカウント管理

| Property | Value |
|---|---|
| Feature ID | C-02 |
| Feature Name | 店舗スタッフアカウント管理 |
| Release Package | Pkg 1 (Core MVP) |
| Target Screens | S-04 (スタッフアカウント管理) |
| Related Flows | FL-04 (店舗登録〜運用開始) |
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
| [x] | CHK-FEAT-C02-PURP-001 | オーナーによる店舗スタッフアカウントの発行・停止・削除管理 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_業務・機能関連設計書.md §2.x | 仕様書記載およびモックアップ実装検証済 | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-FEAT-C02-RULE-001 | ロール別アクセス制御 (shop_owner は全権限、shop_staff は台帳・手動予約・チェックインのみ) | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_業務・機能関連設計書.md §2.x | 仕様書記載およびモックアップ実装検証済 | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-FEAT-C02-RULE-002 | スタッフ招待時のワンタイムPW設定リンク送信 (有効期限24時間) | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_業務・機能関連設計書.md §2.x | 仕様書記載およびモックアップ実装検証済 | Verified (Reviewed: 2026-09-29) |

---

## 2. Flow & Screen Traceability

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-FEAT-C02-MAPS-001 | 業務フロー (FL-04 (店舗登録〜運用開始)) との紐付け検証 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_業務・機能関連設計書.md §1.x | エンドツーエンド整合確認済 | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-FEAT-C02-MAPS-002 | 対象画面 (S-04 (スタッフアカウント管理)) との完全一致検証 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §1.3 | UIコンポーネントおよびルーティング検証済 | Verified (Reviewed: 2026-09-29) |

---

## 3. System Dependencies

| Dependency Domain | Related Entity / ID | Description | Source | Status |
|---|---|---|---|:---:|
| DB Tables | `shop_users`, `operation_logs` | 機能内でアクセス・更新するデータベーステーブル | docs/01_bd/EzBookNow_DB設計書.md | MATCH |
| API Endpoints | `GET /api/v1/shop/staff-accounts`, `POST /api/v1/shop/staff-accounts`, `PATCH /api/v1/shop/staff-accounts/{id}`, `DELETE /api/v1/shop/staff-accounts/{id}` | 連携するBackend REST API エンドポイント | docs/01_bd/EzBookNow_システムアーキテクチャ設計書_v1.8.md | MATCH |
| Batches | - | 関連する非同期バッチ処理 | docs/01_bd/EzBookNow_バッチ設計書.md | MATCH |
| Reports | MAIL-17 (スタッフ招待メール) | 発行・送信される帳票・通知 | docs/01_bd/EzBookNow_帳票設計書.md | MATCH |

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-FEAT-C02-DEPS-001 | DB・API・バッチ・帳票のシステム依存定義整合性 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/ | システム設計書全般と整合 | Verified (Reviewed: 2026-09-29) |

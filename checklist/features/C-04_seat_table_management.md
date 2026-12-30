# Feature Gap Checklist: [C-04] 席管理(席属性タグ)

| Property | Value |
|---|---|
| Feature ID | C-04 |
| Feature Name | 席管理(席属性タグ) |
| Release Package | Pkg 1 (Core MVP) |
| Target Screens | S-06 (座席・テーブル管理) |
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
| [x] | CHK-FEAT-C04-PURP-001 | テーブル番号、着席人数 (最小・最大)、席属性タグ (窓際、静か、TV前、禁煙等) の管理 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_業務・機能関連設計書.md §2.x | 仕様書記載およびモックアップ実装検証済 | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-FEAT-C04-RULE-001 | 席単位の EXCLUDE 制約によるダブルブッキング防止 (枠ベースUIと席ベースDBの二層構造) | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_業務・機能関連設計書.md §2.x | 仕様書記載およびモックアップ実装検証済 | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-FEAT-C04-RULE-002 | 卓の無効化・稼働停止時の空き枠自動再計算 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_業務・機能関連設計書.md §2.x | 仕様書記載およびモックアップ実装検証済 | Verified (Reviewed: 2026-09-29) |

---

## 2. Flow & Screen Traceability

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-FEAT-C04-MAPS-001 | 業務フロー (FL-04 (店舗登録〜運用開始)) との紐付け検証 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_業務・機能関連設計書.md §1.x | エンドツーエンド整合確認済 | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-FEAT-C04-MAPS-002 | 対象画面 (S-06 (座席・テーブル管理)) との完全一致検証 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §1.3 | UIコンポーネントおよびルーティング検証済 | Verified (Reviewed: 2026-09-29) |

---

## 3. System Dependencies

| Dependency Domain | Related Entity / ID | Description | Source | Status |
|---|---|---|---|:---:|
| DB Tables | `shop_tables` | 機能内でアクセス・更新するデータベーステーブル | docs/01_bd/EzBookNow_DB設計書.md | MATCH |
| API Endpoints | `GET /api/v1/shop/tables`, `POST /api/v1/shop/tables`, `PATCH /api/v1/shop/tables/{id}`, `DELETE /api/v1/shop/tables/{id}` | 連携するBackend REST API エンドポイント | docs/01_bd/EzBookNow_システムアーキテクチャ設計書_v1.8.md | MATCH |
| Batches | BAT-03 (席×時間枠の空き状況生成) | 関連する非同期バッチ処理 | docs/01_bd/EzBookNow_バッチ設計書.md | MATCH |
| Reports | - | 発行・送信される帳票・通知 | docs/01_bd/EzBookNow_帳票設計書.md | MATCH |

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-FEAT-C04-DEPS-001 | DB・API・バッチ・帳票のシステム依存定義整合性 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/ | システム設計書全般と整合 | Verified (Reviewed: 2026-09-29) |

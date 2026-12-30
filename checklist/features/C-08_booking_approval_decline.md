# Feature Gap Checklist: [C-08] 予約承認・辞退

| Property | Value |
|---|---|
| Feature ID | C-08 |
| Feature Name | 予約承認・辞退 |
| Release Package | Pkg 1 (Core MVP) |
| Target Screens | S-09-A (予約編集詳細Modal) |
| Related Flows | FL-05 (店舗管理者の日次予約管理) |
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
| [x] | CHK-FEAT-C08-PURP-001 | 手動承認店舗における顧客予約の審査・受諾および満席・事情による辞退操作 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_業務・機能関連設計書.md §2.x | 仕様書記載およびモックアップ実装検証済 | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-FEAT-C08-RULE-001 | 辞退時の理由選択・追記事由入力必須化と顧客への即時SMS通知 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_業務・機能関連設計書.md §2.x | 仕様書記載およびモックアップ実装検証済 | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-FEAT-C08-RULE-002 | 希望席タグ (Preferred Seat Tags) の確認と空席テーブルへの手動割当 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_業務・機能関連設計書.md §2.x | 仕様書記載およびモックアップ実装検証済 | Verified (Reviewed: 2026-09-29) |

---

## 2. Flow & Screen Traceability

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-FEAT-C08-MAPS-001 | 業務フロー (FL-05 (店舗管理者の日次予約管理)) との紐付け検証 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_業務・機能関連設計書.md §1.x | エンドツーエンド整合確認済 | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-FEAT-C08-MAPS-002 | 対象画面 (S-09-A (予約編集詳細Modal)) との完全一致検証 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §1.3 | UIコンポーネントおよびルーティング検証済 | Verified (Reviewed: 2026-09-29) |

---

## 3. System Dependencies

| Dependency Domain | Related Entity / ID | Description | Source | Status |
|---|---|---|---|:---:|
| DB Tables | `reservations` | 機能内でアクセス・更新するデータベーステーブル | docs/01_bd/EzBookNow_DB設計書.md | MATCH |
| API Endpoints | `POST /api/v1/shop/reservations/{id}/confirm`, `POST /api/v1/shop/reservations/{id}/decline` | 連携するBackend REST API エンドポイント | docs/01_bd/EzBookNow_システムアーキテクチャ設計書_v1.8.md | MATCH |
| Batches | BAT-02 (30分無応答自動確認フォールバック) | 関連する非同期バッチ処理 | docs/01_bd/EzBookNow_バッチ設計書.md | MATCH |
| Reports | RPT-01 (予約確認書/SMS/メール) | 発行・送信される帳票・通知 | docs/01_bd/EzBookNow_帳票設計書.md | MATCH |

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-FEAT-C08-DEPS-001 | DB・API・バッチ・帳票のシステム依存定義整合性 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/ | システム設計書全般と整合 | Verified (Reviewed: 2026-09-29) |

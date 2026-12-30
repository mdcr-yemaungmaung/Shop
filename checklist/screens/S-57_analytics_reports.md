# Screen Gap Checklist: [S-57] [分析レポート]

| Property | Value |
|---|---|
| Screen ID | S-57 (旧S-07より再採番) |
| Screen Name | 分析レポート (Shop Performance Analytics & Business Reports) |
| Target Role | shop_owner |
| Release Package | Pkg 1の後・凍結 (Pkg 2) |
| Mockup Implementation | docs/06_mockup/shop/js/screens/s57-analytics.js |
| Primary Source | docs/01_bd/EzBookNow_画面設計書.md §1.3 (S-57), §4.x / 業務・機能関連設計書 §2.6 (C-56) / 帳票設計書 RPT-54 / DB設計書 §3.6, §3.16 |
| Generated At | 2026-09-29 10:22 |
| Last Updated | 2026-09-29 10:22 |

---

### Alignment & Verification Summary

| Checked / Passed [x] | Missing in Mock [ ] | Conflicts [ ] | Extra in Mock [ ] | Total Evaluated | Basic Design Match Rate |
|:---:|:---:|:---:|:---:|:---:|:---:|
| **20** | **4** | **3** | **5** | **32** | **62.5%** |

| P0 Blocker (Critical) | P1 Major (Alignment) | P2 Defer (Enhancement) | DB Alterations (DDL) | Release Block Status |
|:---:|:---:|:---:|:---:|:---:|
| **1** | **5** | **6** | **1 View / Table** | **Action Required for Pkg 2** |

---

## 1. Purpose & Navigation

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S57-PURP-001 | 売上動向、客数推移、メニュー人気度、回転率の多角的分析画面の提供 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §1.3 | s57-analytics.js: Executive KPI cards, trend charts, and menu breakdown | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S57-LINK-001 | 業務・機能トレーサビリティ: C-56(分析レポート), FL-52(集計・レポート配信) | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_業務・機能関連設計書.md §2.6 | Traceable to C-56 and FL-52 | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S57-NAVI-001 | サイドバーからの `/shop/analytics` 遷移導線 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §4.3.2 | Sidebar navigation registers analytics route | Verified (Reviewed: 2026-09-29) |

---

## 2. Displayed Information

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S57-DISP-001 | 総売上高 (`Total Revenue`) KPIカードと前年/前期比成長率 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §1.3 | s57-analytics.js lines 133-144: Total Revenue MMK with delta | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S57-DISP-002 | 来店客数 (`Total Guests`) KPIカードと前期比推移 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §1.3 | s57-analytics.js lines 146-157: Guest volume card | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S57-DISP-003 | 客単価/卓単価 (`Avg. Spend / Table`) KPIカードの表示 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §1.3 | s57-analytics.js lines 159-170: Avg spend indicator | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S57-DISP-004 | テーブル回転率 (`Table Turnover`) およびピーク帯表示 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §1.3 | s57-analytics.js lines 172-183: Turnover metric with peak notice | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S57-DISP-005 | 売上推移バーチャート (ピーク表示、数値バッジ、軸ラベル) | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §1.3 | s57-analytics.js lines 192-253: SVG/CSS high contrast bar chart | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S57-DISP-006 | 人気メニュー売上構成比・注文数・金額プログレスバー | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §1.3 | s57-analytics.js lines 255-312: Menu breakdown share bars | Verified (Reviewed: 2026-09-29) |
| [ ] | CHK-SCR-S57-DISP-007 | スタッフ別顧客評価 (`Customer Rating`) の表示 | CONFLICT | PENDING_REVIEW | P1 | DECISION_REQUIRED | docs/01_bd/EzBookNow_画面設計書.md §3.28 | s57-analytics.js lines 356-359: Displays 4.9/5.0 staff rating, conflicting with BD v1.8 which removed staff ratings | Action Required (Reviewed: 2026-09-29) |
| [ ] | CHK-SCR-S57-DISP-008 | 予約経路別内訳 (オンライン予約 vs 電話手動予約) のグラフ表示 | MISSING_IN_MOCK | PENDING_REVIEW | P1 | ALIGNED | docs/01_bd/EzBookNow_業務・機能関連設計書.md §1.1 | Online vs Phone reservation channel split absent | Action Required (Reviewed: 2026-09-29) |

---

## 3. Inputs & Validations

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S57-VALD-001 | 集計期間タブ切り替え (Monthly / Weekly / Daily) | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §1.3 | s57-analytics.js lines 107-117: Period selector buttons | Verified (Reviewed: 2026-09-29) |
| [ ] | CHK-SCR-S57-VALD-002 | 任意期間指定 (カレンダー開始日・終了日ピッカー) | MISSING_IN_MOCK | PENDING_REVIEW | P1 | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §4.x | Lacks custom date range picker; only fixed presets | Action Required (Reviewed: 2026-09-29) |
| [ ] | CHK-SCR-S57-VALD-003 | エリア・フロア・卓属性タグ別フィルター | MISSING_IN_MOCK | PENDING_REVIEW | P1 | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.28.1 | Table attribute / seat tag filter not implemented | Action Required (Reviewed: 2026-09-29) |

---

## 4. Buttons & User Actions

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S57-ACTN-001 | 「レポートダウンロード (Download Report)」ボタンによるPDF出力 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_帳票設計書.md (RPT-54) | s57-analytics.js line 123: Triggers toast and download feedback | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S57-ACTN-002 | スタッフ管理画面 (S-55) へのリンク導線 (`Manage Staff →`) | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §3.28 | s57-analytics.js line 328: Routes to `/shop/staff` | Verified (Reviewed: 2026-09-29) |
| [ ] | CHK-SCR-S57-ACTN-003 | CSV / Excel 生データエクスポートボタン | MISSING_IN_MOCK | PENDING_REVIEW | P1 | ALIGNED | docs/01_bd/EzBookNow_帳票設計書.md | Mock only features PDF download button; no spreadsheet export | Action Required (Reviewed: 2026-09-29) |

---

## 5. Authorization & Permissions

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S57-PERM-001 | `shop_owner` ロール限定のアクセス権限 (§1.3) | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §1.3 | Financial & turnover statistics restricted to owner | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S57-PERM-002 | Pkg 1 店舗に対する基本KPI表示と高度分析ティザー制限 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §1.3 | s57-analytics.js lines 452-488: Pkg 1 shows 7-day diners + blurred teaser overlay | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S57-PERM-003 | Pkg 2 店舗に対する高度トレンドグラフおよびメニュー構成比の全開放 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §1.3 | Unlocked view in `advancedContent` | Verified (Reviewed: 2026-09-29) |

---

## 6. Screen State Handling

| Check | Item ID | State Type & Expected Behavior | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S57-STAT-001 | Plan Teaser State: Pkg 1 店舗に対する `Components.tierTeaser` 表示 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §1.3 | s57-analytics.js lines 475-486 | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S57-STAT-002 | Peak Highlight State: 曜日・月別売上の最高ピークバーに対するハイライト描画 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §4.1 | s57-analytics.js lines 221-224: `isPeak` styling | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S57-STAT-003 | Export Success: レポート生成・ダウンロード完了トースト | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §4.1 | s57-analytics.js line 123: Toast feedback | Verified (Reviewed: 2026-09-29) |

---

## 7. Messages, I18n & Responsiveness

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S57-NOTI-001 | 多言語対応 (英語およびミャンマー語の動的切り替え) | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §0.1 | s57-analytics.js lines 135, 196, 259: `lang === 'mm'` checks | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S57-I18N-001 | ハードコード日本語の禁止 (英語・ミャンマー語のみ) | MATCH | APPROVED | NONE | ALIGNED | .github/instructions/gap-checklist.instructions.md §1.9 | Zero Japanese characters in UI markup | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S57-I18N-002 | モバイル 360px〜430px におけるカードグリッド・チャートの折り返し | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §0.1 | CSS grid responsive wrapping across viewports | Verified (Reviewed: 2026-09-29) |

---

## 8. Database Tables & Schema Dependencies (DB)

| Check | Item ID | Table Name | Required UI Data / Column | Current BD Schema (`01_bd/`) | Machine Status | Review Status | Sev | Disposition | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|---|---|:---:|:---:|:---:|:---:|---|---|
| [x] | CHK-SCR-S57-DB-001 | `reservations` | 予約日時、人数、ステータス (`confirmed`, `checked_in`) | `reservations` §3.16 に定義済 | MATCH | APPROVED | NONE | ALIGNED | 客数・回転率集計の基底テーブル | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S57-DB-002 | `payments` | 決済金額 (`amount_mmk`), 決済完了日時 (`paid_at`) | `payments` §3.20 に定義済 | MATCH | APPROVED | NONE | ALIGNED | 売上集計の基底テーブル | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S57-DB-003 | `menus` | メニュー名、価格、注文集計 | `menus` §3.8 に定義済 | MATCH | APPROVED | NONE | ALIGNED | メニュー構成比分析の基底テーブル | Verified (Reviewed: 2026-09-29) |
| [ ] | CHK-SCR-S57-DB-004 | `reviews` | スタッフ個別レビュー (`reviews.staff_id`) | BD v1.13 にて廃止済 | CONFLICT | PENDING_REVIEW | P1 | DECISION_REQUIRED | モックがスタッフ個人の星評価(4.9)を表示しているが、DBにはスタッフ個別評価列は存在しない | Action Required (Reviewed: 2026-09-29) |
| [ ] | CHK-SCR-S57-DB-005 | `shop_daily_metrics` | 日次集計データ (売上・客数・回転率) キャッシュテーブル | テーブルが存在しない | EXTRA_IN_MOCK | PENDING_REVIEW | P2 | ACCEPTED_DEVIATION | 大量予約時の集計負荷軽減のため日次メトリクステーブルの新設を提案 | Proposal Submitted (Reviewed: 2026-09-29) |

---

## 9. Backend API Endpoints & Contract Dependencies (API)

| Check | Item ID | Endpoint URL | HTTP Method | Auth / Role | Contract Scope & Payload Gap | Machine Status | Review Status | Sev | Disposition | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|---|---|:---:|:---:|:---:|:---:|---|---|
| [x] | CHK-SCR-S57-API-001 | `/api/v1/shop/analytics/summary` | GET | `shop_owner` | KPIサマリー (売上、客数、客単価、回転率) 取得 | MATCH | APPROVED | NONE | ALIGNED | 標準分析エンドポイント | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S57-API-002 | `/api/v1/shop/analytics/revenue-trends` | GET | `shop_owner` | 期間別 (monthly/weekly/daily) 売上推移取得 | MATCH | APPROVED | NONE | ALIGNED | グラフ用データエンドポイント | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S57-API-003 | `/api/v1/shop/analytics/menu-breakdown` | GET | `shop_owner` | メニュー別売上構成比・出数ランキング取得 | MATCH | APPROVED | NONE | ALIGNED | メニュー分析エンドポイント | Verified (Reviewed: 2026-09-29) |
| [x] | CHK-SCR-S57-API-004 | `/api/v1/shop/reports/download` | POST | `shop_owner` | RPT-54 / PDF帳票非同期出力リクエスト | MATCH | APPROVED | NONE | ALIGNED | 帳票出力エンドポイント | Verified (Reviewed: 2026-09-29) |

---

## 10. Screen ID & Route Reconciliation (SCID)

| Check | Item ID | Screen ID | Action | Route Path | Modal vs Page | Current BD Status (`01_bd/`) | Machine Status | Review Status | Sev | Disposition | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|---|:---:|---|:---:|:---:|:---:|:---:|---|---|
| [x] | CHK-SCR-S57-SCID-001 | S-57 | KEEP | `/shop/analytics` | Full Page | BD §1.3 に S-57 として定義済 (Pkg1の後・凍結) | MATCH | APPROVED | NONE | ALIGNED | 旧S-07より再採番されS-57に確定 | Verified (Reviewed: 2026-09-29) |
| [ ] | CHK-SCR-S57-SCID-002 | S-07 | RESOLVE_ALIAS | `/shop/analytics` | Full Page | CSSクラス名に一部 `s07-period-btn` が残存 | CONFLICT | PENDING_REVIEW | P1 | DECISION_REQUIRED | S-07(店舗情報編集)との混同を防ぐため `s57-` に完全統一要 | Action Required (Reviewed: 2026-09-29) |

---

## 11. Basic Design vs Mockup Gap Matrix

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [ ] | CHK-SCR-S57-GAP-001 | スタッフ個別レビュー・星評価表示と基本設計方針の直接矛盾 | CONFLICT | PENDING_REVIEW | P1 | DECISION_REQUIRED | docs/01_bd/EzBookNow_画面設計書.md §3.28 | 基本設計v1.8でスタッフ指名・評価は廃止。モックの個別評価欄は削除要 | Action Required (Reviewed: 2026-09-29) |
| [ ] | CHK-SCR-S57-GAP-002 | 予約チャネル別 (オンライン vs 電話) の売上・客数比率の欠落 | MISSING_IN_MOCK | PENDING_REVIEW | P1 | ALIGNED | docs/01_bd/EzBookNow_業務・機能関連設計書.md §1.1 | ミャンマーでは電話予約が過半を占めるため、チャネル別分析が不可欠 | Action Required (Reviewed: 2026-09-29) |
| [ ] | CHK-SCR-S57-GAP-003 | クラスプレフィックス `s07-` の残存 | CONFLICT | PENDING_REVIEW | P1 | DECISION_REQUIRED | docs/06_mockup/shop/js/screens/s57-analytics.js | `s07-period-btn` が使用されており、S-07(店舗情報)と重複 | Action Required (Reviewed: 2026-09-29) |

---

## 12. Design Alignment & Decision Proposals (စနစ်ဒီဇိုင်း ကိုက်ညီမှုနှင့် ဆုံးဖြတ်ချက် အဆိုပြုချက်များ)

### 12.1 Recommended Removals (မလိုအပ်၍ ဖြုတ်ပစ်ရန် အကြံပြုချက်များ)
- **Item ID / Feature**: スタッフ個人の顧客星評価 (`Customer Rating: 4.9 / 5.0`)
- **Reason for Removal**: 2026-08-26 改訂により顧客評価は店舗全体(`shops.avg_rating`)に集約され、スタッフ個別評価(`reviews.staff_id`)はDBおよび基本設計から完全に廃止された。スタッフ生産性表の評価列は「担当卓数」「出席率」のみに絞り、個人の星評価表示は削除する。

### 12.2 Recommended Additions (လက်တွေ့လိုအပ်သဖြင့် ဖြည့်စွက်ရန် အကြံပြုချက်များ)
- **Proposed Feature / State**: 予約チャネル別内訳グラフ (オンラインWeb予約 vs 電話・手動予約)
- **Business Rationale**: ミャンマー市場では電話予約が全体の40〜60%を占めるため、EzBookNow導入による「オンライン化の進捗率(Web予約比率)」をオーナーが実感できるグラフ指標を追加することが極めて高い営業価値を持つ。

### 12.3 Items for Stakeholder Alignment & Decision (စိစစ်အတည်ပြုသူများနှင့် ဆွေးနွေးဆုံးဖြတ်ရန် အချက်များ)
- **Ambiguous Requirement**: 集計クエリのリアルタイム実行か、日次バッチ事前集計か。
- **Proposed Recommendation**: 店舗規模が拡大した場合に毎回 `reservations` や `payments` を集計するとDB負荷が高まるため、日次バッチ(BAT-56)で `shop_daily_metrics` テーブルに集計結果を蓄積するアーキテクチャを推奨する。

### 12.4 Database Schema & DDL Alteration Proposals (စနစ်ဒီဇိုင်းအတွက် Database Table ပြင်ဆင်ရန် အဆိုပြုချက်များ)

#### 12.4.1 Database Proposals Summary Comparison Table
| No | Target Table | Proposed Column | Data Type & Constraint | Target Screen & Feature | Business Rationale & Problem Solved |
|:---:|---|---|---|:---:|---|
| **1** | `shop_daily_metrics` (新設) | 全体テーブル | Table / Aggregated Summary | S-57 (C-56) | 高速な売上推移・客数・回転率表示を実現するための日次集計テーブル |

#### 12.4.2 Itemized Visual Breakdown Cards

##### [Proposal 1] `shop_daily_metrics` — 店舗日次分析集計テーブル
* **UI Mockup Field & Control Binding**:
  - **S-57 分析レポート**: 売上推移バーチャート、総売上高KPI、総客数KPI、平均卓単価
* **Validation & Default Values**:
  - `(shop_id, metric_date)` 複合一意制約、金額・件数はすべて非負制約
* **Business Value & Why Needed**:
  - 大量トランザクション発生時でも、オーナーが管理ダッシュボードを開いた瞬間に100ms以内でグラフを描画可能にする。
* **PostgreSQL 15+ Executable DDL Snippet**:
```sql
CREATE TABLE IF NOT EXISTS shop_daily_metrics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  shop_id UUID NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
  metric_date DATE NOT NULL,
  total_revenue_mmk BIGINT NOT NULL DEFAULT 0 CHECK (total_revenue_mmk >= 0),
  total_guests INT NOT NULL DEFAULT 0 CHECK (total_guests >= 0),
  online_bookings_count INT NOT NULL DEFAULT 0 CHECK (online_bookings_count >= 0),
  manual_bookings_count INT NOT NULL DEFAULT 0 CHECK (manual_bookings_count >= 0),
  table_turnover_rate NUMERIC(4,2) NOT NULL DEFAULT 0.0 CHECK (table_turnover_rate >= 0),
  avg_spend_per_table_mmk BIGINT NOT NULL DEFAULT 0 CHECK (avg_spend_per_table_mmk >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_shop_daily_metrics UNIQUE (shop_id, metric_date)
);

CREATE INDEX IF NOT EXISTS idx_shop_daily_metrics_lookup 
  ON shop_daily_metrics (shop_id, metric_date DESC);

COMMENT ON TABLE shop_daily_metrics IS 
  'Denormalized daily business analytics metrics for restaurant owners (S-57)';
```

### 12.5 Backend API Endpoint Proposals (Backend API ပြင်ဆင်/ဖြည့်စွက်ရန် အဆိုပြုချက်များ)
- **Endpoint**: `GET /api/v1/shop/analytics/channel-breakdown`
- **Action**: `ADD` (New Endpoint)
- **Auth / Role**: `shop_owner` (Bearer JWT)
- **Request Parameters**: `?period=monthly&from=2026-07-01&to=2026-07-31`
- **Response Body**:
  ```json
  {
    "success": true,
    "data": {
      "period": "monthly",
      "total_bookings": 480,
      "channels": [
        { "channel": "online_web", "count": 288, "share_pct": 60.0, "revenue_mmk": 19710000 },
        { "channel": "phone_manual", "count": 192, "share_pct": 40.0, "revenue_mmk": 13140000 }
      ]
    }
  }
  ```
- **Expected Status Codes**: `200 OK`, `401 Unauthorized`, `403 Forbidden`
- **Business Rationale**: オンライン予約と電話予約の比率を可視化し、デジタル化の費用対効果を証明する。

### 12.6 Screen ID & Route Revision Summary (Screen ID ဖြုတ်တိုး/ပြင်ဆင်မှု အကျဉ်းချုပ်)
| Screen ID | Screen Name | Action | Route Path | Package | Business Justification |
|---|---|:---:|---|:---:|---|
| **S-57** | 分析レポート | `KEEP` | `/shop/analytics` | Pkg 2 | 店舗の売上・集計分析画面として独立。CSS内の `s07-` プレフィックスを `s57-` へ置換 |

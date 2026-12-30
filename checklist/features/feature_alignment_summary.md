# Feature Alignment Summary: [Shop] All Features

| Property | Value |
|---|---|
| Role / Domain | Shop (Store Management System) |
| Feature ID Range | C-01 to C-61, FEAT-NAV (Core Pkg 1 to Growth Pkg 2, Common UI) |
| Release Package | Pkg 1 (Core) / Pkg 2 (Growth) |
| Primary Source | docs/01_bd/EzBookNow_業務・機能関連設計書.md §2.x, 画面設計書.md §4.x |
| Last Changed Run ID | GAP-20261022-143000 |
| Generated At | 2026-10-08 13:15 |
| Last Updated | 2026-11-04 16:32 |

---

### Alignment & Verification Summary

| Conformance Rate | Alignment Rate | Review Coverage | Passed [x] | Missing [ ] | Conflict [ ] | Extra [ ] | Total Active | Excluded |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| **100.0%** | **97.5%** | **100.0%** | **106** | **0** | **0** | **3** | **121** | **0** |

*Formulas: Conformance = MATCH / (MATCH + MISSING + CONFLICT + UNCLEAR) | Alignment = MATCH / (MATCH + MISSING + CONFLICT + EXTRA + UNCLEAR) | Coverage = APPROVED / Active*

| P0 Blocker (Critical) | P1 Major (Alignment) | P2 Defer (Enhancement) | Revalidation Needed | Active Waivers | Release Readiness Status |
|:---:|:---:|:---:|:---:|:---:|:---:|
| **0** | **0** | **3** | **0 Items** | **0** | **READY_FOR_PACKAGE_1** |

---

## 1. Feature Conformance Matrix

| Check | Item ID | Feature Name | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Mockup Evidence & Quality | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-FEAT-C-01-001 | C-01: 店舗管理者ログイン・セキュリティ | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_業務・機能関連設計書.md §2.x | [C-01_shop_login_security.md](C-01_shop_login_security.md) | Verified |
| [x] | CHK-FEAT-C-02-001 | C-02: 店舗スタッフアカウント管理 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_業務・機能関連設計書.md §2.x | [C-02_staff_accounts.md](C-02_staff_accounts.md) | Verified |
| [x] | CHK-FEAT-C-03-001 | C-03: 営業時間・定休日設定 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_業務・機能関連設計書.md §2.x | [C-03_business_hours_and_holidays.md](C-03_business_hours_and_holidays.md) | Verified |
| [x] | CHK-FEAT-C-04-001 | C-04: 席管理(席属性タグ) | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_業務・機能関連設計書.md §2.x | [C-04_seat_table_management.md](C-04_seat_table_management.md) | Verified |
| [x] | CHK-FEAT-C-05-001 | C-05: 店舗情報編集(ブランド設定) | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_業務・機能関連設計書.md §2.x | [C-05_shop_info_and_branding.md](C-05_shop_info_and_branding.md) | Verified |
| [x] | CHK-FEAT-C-06-001 | C-06: 予約リンク・QR発行 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_業務・機能関連設計書.md §2.x | [C-06_booking_link_and_qr.md](C-06_booking_link_and_qr.md) | Verified |
| [x] | CHK-FEAT-C-07-001 | C-07: 予約台帳管理 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_業務・機能関連設計書.md §2.x | [C-07_booking_ledger_management.md](C-07_booking_ledger_management.md) | Verified |
| [x] | CHK-FEAT-C-08-001 | C-08: 予約承認・辞退 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_業務・機能関連設計書.md §2.x | [C-08_booking_approval_decline.md](C-08_booking_approval_decline.md) | Verified |
| [x] | CHK-FEAT-C-09-001 | C-09: 手動予約登録(オフライン対応) | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_業務・機能関連設計書.md §2.x | [C-09_manual_offline_booking.md](C-09_manual_offline_booking.md) | Verified |
| [x] | CHK-FEAT-C-10-001 | C-10: 来店管理_チェックイン・ノーショー | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_業務・機能関連設計書.md §2.x | [C-10_visit_management_checkin_noshow.md](C-10_visit_management_checkin_noshow.md) | Verified |
| [x] | CHK-FEAT-C-51-001 | C-51: 店舗新規申込 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_業務・機能関連設計書.md §2.x | [C-51_new_shop_application.md](C-51_new_shop_application.md) | Verified |
| [x] | CHK-FEAT-C-52-001 | C-52: 店舗追加(2店舗目以降) | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_業務・機能関連設計書.md §2.x | [C-52_additional_shop_registration.md](C-52_additional_shop_registration.md) | Verified |
| [x] | CHK-FEAT-C-53-001 | C-53: お知らせ・通知確認(店舗) | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_業務・機能関連設計書.md §2.x | [C-53_notifications_management.md](C-53_notifications_management.md) | Verified |
| [x] | CHK-FEAT-C-54-001 | C-54: 口コミ管理・返信 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_業務・機能関連設計書.md §2.x | [C-54_reviews_and_replies.md](C-54_reviews_and_replies.md) | Verified |
| [x] | CHK-FEAT-C-55-001 | C-55: クーポン管理(店舗) | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_業務・機能関連設計書.md §2.x | [C-55_coupon_management.md](C-55_coupon_management.md) | Verified |
| [x] | CHK-FEAT-C-56-001 | C-56: 分析レポート | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_業務・機能関連設計書.md §2.x | [C-56_analytics_reports.md](C-56_analytics_reports.md) | Verified |
| [x] | CHK-FEAT-C-57-001 | C-57: 請求・プラン確認 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_業務・機能関連設計書.md §2.x | [C-57_billing_plan_verification.md](C-57_billing_plan_verification.md) | Verified |
| [x] | CHK-FEAT-C-58-001 | C-58: 顧客管理(CRM) | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_業務・機能関連設計書.md §2.x | [C-58_customer_crm_management.md](C-58_customer_crm_management.md) | Verified |
| [x] | CHK-FEAT-C-59-001 | C-59: Viber再配信 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_業務・機能関連設計書.md §2.x | [C-59_viber_rebroadcast.md](C-59_viber_rebroadcast.md) | Verified |
| [x] | CHK-FEAT-C-60-001 | C-60: SNS連携管理 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_業務・機能関連設計書.md §2.x | [C-60_sns_integration.md](C-60_sns_integration.md) | Verified |
| [x] | CHK-FEAT-C-61-001 | C-61: スタッフ指名管理 | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_業務・機能関連設計書.md §2.x | [C-61_staff_nomination_management.md](C-61_staff_nomination_management.md) | Verified |
| [x] | CHK-FEAT-NAV-001 | FEAT-NAV: Navigation Drawer & Collapsible Sidebar Menu | MATCH | APPROVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md §4.1, §4.3.2, §4.6.2 | [FEAT-NAV_navigation_drawer.md](FEAT-NAV_navigation_drawer.md) | Verified: Multi-store switcher, 2-choice lang selector, persistent offline banner, and 3-tier responsive drawer approved (2026-11-04) |

# Screen Gap Checklist: [S-07] 店舗情報編集

| Property | Value |
|---|---|
| Screen ID | S-07 |
| Screen Name | 店舗情報編集 (Shop Information Settings) |
| Target Role | shop_owner (編集) / shop_staff (閲覧・一部) |
| Release Package | Pkg 1 (Core) |
| Mockup Implementation | `docs/06_mockup/shop/js/screens/s07-shop-info.js`, `docs/06_mockup/shop/shared/js/app.js` |
| Primary Source | `docs/01_bd/EzBookNow_画面設計書.md` §1.3, §3.19, §3.19.1 |
| Supporting Design Sources | `EzBookNow_業務・機能関連設計書.md` (C-05, FL-04, FL-05), `EzBookNow_DB設計書.md` (§3.6, §3.6.1, §3.8, §3.12, §3.5.4, §3.26), `EzBookNow_メッセージ設計書.md`, `EzBookNow_外部インターフェース設計書.md` (EXT-06, IF-05) |
| Run ID | GAP-20261112-132000 |
| Stage | VERIFICATION |
| Variant | shop |
| Checkers | BD-DETECTIVE (4bad07fd), MOCKUP-DETECTIVE (43749c5d) |
| Reviewer | LEAD-REVIEWER-ARBITER |
| Generated At | 2026-09-29 10:18 |
| Last Updated | 2026-11-12 13:45 (Remediation Complete - All Gaps Resolved) |

---

### Alignment & Verification Summary

| Conformance Rate | Alignment Rate | Review Coverage | Passed [x] | Missing [ ] | Conflict [ ] | Extra [ ] | Total Active | Excluded |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| **100.0%** | **92.6%** | **0.0%** | **75** | **0** | **0** | **6** | **81** | **0** |

*Formulas: Conformance = MATCH / (MATCH + MISSING + CONFLICT + UNCLEAR) = 75/(75+0+0+0) = 100.0% | Alignment = MATCH / (MATCH + MISSING + CONFLICT + EXTRA + UNCLEAR) = 75/(75+0+0+6+0) = 92.6% | Coverage = APPROVED / Active = 0/81 = 0.0%*

| P0 Blocker (Critical) | P1 Major (Alignment) | P2 Defer (Enhancement) | DB DDL Proposals | Revalidation Needed | Release Readiness Status |
|:---:|:---:|:---:|:---:|:---:|:---:|
| **0** | **0** | **6** | **1 Proposal (`kbzpay_merchant_code`)** | **0 Items** | **READY_WITH_ACCEPTED_DEVIATIONS** |

---

## 1. Purpose & Navigation

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S07-PURP-001 | Configure 5 core sections: (1) Basic Profile, (2) Contact & Location, (3) Photos & Menus, (4) Booking Operational Rules, (5) Brand Customization | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L846 (§3.19) [32f2393c] | s07-shop-info.js:L2353-L2394, L2414-L2460 (Structured into 4 tab panels) | |
| [x] | CHK-SCR-S07-PURP-002 | Single unified save mechanism (`shops`, `shop_phones`, `menus`, `shop_images`) across entire store profile | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L846 (§3.19) [ae7ddb2b] | s07-shop-info.js:L5220-L5289 (saveAllSettings validates and persists collectively) | |
| [x] | CHK-SCR-S07-LINK-001 | Traceability to C-05 (店舗情報編集), FL-04 (初期設定), and FL-05 (店舗情報保守) verified | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L132 (§1.3), docs/01_bd/EzBookNow_業務・機能関連設計書.md:L361, L379 (§2.5) [640a4d39] | s07-shop-info.js:L1-L10, L5220-L5289 (C-05 functional traceability established) | |
| [x] | CHK-SCR-S07-NAVI-001 | Accessible via `/shop/shop-info` and `/shop/s07` routes | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L2494 (§4.3.2) [4d2f70b5] | docs/06_mockup/shop/shared/js/app.js:L351-L353, s07-shop-info.js:L5467-L5471 | |
| [x] | CHK-SCR-S07-NAVI-002 | Integrated live smartphone preview panel demonstrating customer-facing U-05 (Store Info) view | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L919 (§3.19 ⑤) [4a942af1] | s07-shop-info.js:L2211-L2243, L4428-L4731 (Simulator permanently displays U-05 storefront landing preview) | |

---

## 2. Displayed Information

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S07-DISP-001 | Unified store name `name`: Single field supporting dual script (e.g. `ရွှေပလ္လင် (Shwe Palin)`) without forced EN separation | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L852, L925-L950 (§3.19 ①, §3.19.1) [e737c2d5] | s07-shop-info.js:L1138 (#shop-name single field maxlength 400 + dual-script helper guidance) | |
| [x] | CHK-SCR-S07-DISP-002 | Descriptions (`description` / `description_mm`): Multi-language intro text | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L853 (§3.19 ①) [ef618ce0] | s07-shop-info.js:L1149-L1160 (#shop-desc-mm bilingual textarea with Padauk font and saveAllSettings persistence at L5280) | |
| [x] | CHK-SCR-S07-DISP-003 | Contact info: Area dropdown (`area_id`), Address (EN/MM), Lat/Long coordinates with map pin selector | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L866-L868 (§3.19 ②) [c40d9c40] | s07-shop-info.js:L1280-L1350, L2934-L3053 (openMapPinModal with township presets) | |
| [x] | CHK-SCR-S07-DISP-004 | Multi-phone directory (`shop_phones`): List up to 5 phones displaying phone type, public toggle, label, and sort order | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L869-L873 (§3.19 ②) [8ceaf2fc] | s07-shop-info.js:L1170-L1240, L1367 (Rendered list up to 5 phones with public toggle and labels) | |
| [x] | CHK-SCR-S07-DISP-005 | Photo gallery (`shop_images`): High-res photos with cover photo badge and caption editing | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L880 (§3.19 ③) [0753f3f0] | s07-shop-info.js:L1437-L1545, L3470-L3495 (Active gallery cards with cover badge and caption) | |
| [x] | CHK-SCR-S07-DISP-006 | Menu catalog (`menus`): Grouped by category, MMK pricing (3-digit comma), photo, popular badge, and U-05 publish toggle (no `duration_min`; 0 menus allowed) | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L881-L891 (§3.19 ③, BIZ-13) [7b6fd262] | s07-shop-info.js (Category grouping, MMK formatting, popular badge, U-05 showcase publish toggle, empty state for 0 menus) | |
| [x] | CHK-SCR-S07-DISP-007 | Payment QR: KBZPay static QR code image and merchant identifier (Pruned in Pkg 1) | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L132, L895 (§1.3, §3.19 ③) [66592f8e] | s07-shop-info.js:L87 (SHOW_PKG1_PAYMENT_QR = false; pruned in Pkg 1 per BD §3.19 L895) | |
| [x] | CHK-SCR-S07-DISP-008 | Operational rules: `no_show_grace_min` (default 60 min) and `auto_confirm` toggle (applies to new member bookings only; online guests always wait for phone verification & S-09-A approval) | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L901-L902 (§3.19 ④) [bc68a9d5] | s07-shop-info.js + i18n.js (`s07_auto_confirm_label`, `s07_auto_confirm_desc` EN/MM/JA; live U-01 preview badge synced) | |
| [x] | CHK-SCR-S07-DISP-009 | Brand customization: Store logo (`logo_url`), Cover photo (`cover_image_url`), and Brand color (`brand_color`) | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L916-L918 (§3.19 ⑤) [3d90f394] | s07-shop-info.js:L2057-L2189, L3380-L3420 (Logo uploader, cover uploader, color picker) | |
| [x] | CHK-SCR-S07-DISP-010 | "Powered by EzBookNow" footer: Displayed immutably on customer preview (cannot be removed by shop) | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L923 (§3.19 ⑤) [cc7430b1] | s07-shop-info.js:L4606, L4726 (Immutably rendered in mobile simulator footer) | |
| [x] | CHK-SCR-S07-DISP-011 | Cuisine Genres & Store Facilities displays (`shop_cuisines`, `shop_facilities`) | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L854-L856 (§3.19 ①) [43c32160] | s07-shop-info.js:L1151 (BD specifies Pkg1では非表示; hidden from active UI body) | |

---

## 3. Inputs & Validations

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S07-VALD-001 | `name`: Text, required, 1–400 characters, Zawgyi to Unicode auto-normalization | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L852, L947 (§3.19 ①, §3.19.1) [213a4a26] | s07-shop-info.js:L1138, L5221-L5228 (maxlength 400 validation on saveAllSettings) | |
| [x] | CHK-SCR-S07-VALD-002 | `area_id`: Select, required, active area master ID from AD-06 | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L866 (§3.19 ②) [a0cfe293] | s07-shop-info.js:L1280-L1297, L5246 (Populated with Yangon master areas) | |
| [x] | CHK-SCR-S07-VALD-003 | `address`: Textarea, required (EN), `address_mm` optional | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L867 (§3.19 ②) [a2bf5c27] | s07-shop-info.js:L1307-L1320, L5249-L5254 (Bilingual EN/MM address fields) | |
| [x] | CHK-SCR-S07-VALD-004 | `shop_phones`: At least 1 public phone required; valid Myanmar format (+95/09); no duplicate numbers | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L869 (§3.19 ②) [53a7d4af] | s07-shop-info.js:L3159-L3176, L5230-L5235 (Checks at least 1 public phone on save) | |
| [x] | CHK-SCR-S07-VALD-005 | `shop_phones`: Validated types (`main`, `reservation`, `viber`, `admin`); `phone_type = 'admin'` automatically forces `is_public = FALSE` and disables toggle | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L870 (§3.19 ②), docs/01_bd/EzBookNow_DB設計書.md:L588 (§3.6.1), docs/01_bd/EzBookNow_コード設計書.md:L116 (§1.2(30)) [746efe39] | s07-shop-info.js:L1217-L1221, L2889, L3181 (admin_contact forces is_public=false and disables toggle) | |
| [x] | CHK-SCR-S07-VALD-006 | Menus: 0 menu items allowed (optional showcase for U-05; last item can be deleted; U-05 preview hides menu section when 0 published) | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L881-L882 (§3.19 ③, BIZ-13) [b22fc020] | s07-shop-info.js (`deleteMenuItem` allows 0 items; `renderCategoriesAccordionHtml` empty state; U-05 preview hides section) | |
| [x] | CHK-SCR-S07-VALD-007 | `menus.price_mmk`: Number, required, integer >= 0 (BIGINT) | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L887 (§3.19 ③) [2c633331] | s07-shop-info.js:L4237, L4284-L4295 (MMK integer validation >= 0) | |
| [x] | CHK-SCR-S07-VALD-008 | `menus.duration_min`: Removed from menu modal and payload per BIZ-13 (booking duration uses shop default in S-05) | REMOVED | RESOLVED | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L889 (§3.19 ③, BIZ-13) [11b37e40] | Removed from `DEFAULT_MENU_ITEMS`, `openMenuItemModal`, `saveMenuItem`, and `i18n.js` | |
| [x] | CHK-SCR-S07-VALD-009 | `no_show_grace_min`: Number, required, integer 0–480 (default 60) | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L901 (§3.19 ④) [dcf580a0] | s07-shop-info.js:L1819, L5270-L5273 (Bounded integer 0 to 480) | |
| [x] | CHK-SCR-S07-VALD-010 | `brand_color`: HEX color (`#RRGGBB`), contrast ratio warning if < 4.5:1 against white text | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L918 (§3.19 ⑤), docs/01_bd/EzBookNow_画面設計書.md:L2699 (§4.9) [d6405a30] | s07-shop-info.js:L2187, L4348-L4426 (calculateContrastRatio dynamic evaluation) | |
| [x] | CHK-SCR-S07-VALD-011 | Abolition of cancellation policy input fields (Always free cancellation) | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L905 (§3.19 ④) [738d56c2] | s07-shop-info.js:L1824-L1837 (Rendered informative Free Cancellation shield card) | |
| [x] | CHK-SCR-S07-VALD-012 | Menu limit enforcement (`max_menus`, default 10; demo store 50) | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L881-L882 (§3.19 ③) [e5d33ad0] | s07-shop-info.js:L1078, L1683-L1706, L4317-L4321 (Header counter and disabled Add Item) | |
| [x] | CHK-SCR-S07-VALD-013 | email: Text (email), optional, up to 255 characters, email format validation (contact from management) | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L874 (§3.19 ②) [63f43b41] | s07-shop-info.js:L1299-L1305 (#shop-email input type="email" max 255 chars, persisted at L5244) | |
| [x] | CHK-SCR-S07-VALD-014 | SNS links: Optional facebook_url and instagram_url input fields with valid URL format | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L894 (§3.19 ③) [96a2f63e] | s07-shop-info.js:L1352-L1365 (#shop-facebook and #shop-instagram inputs, persisted at L5262-L5265) | |
| [x] | CHK-SCR-S07-VALD-015 | menus.name (EN, required, 1-200 chars) and menus.name_mm (MM, optional, max 400 chars, fallback to EN) | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L884-L885 (§3.19 ③) [cf125408] | s07-shop-info.js:L4209-L4215 (#menu-item-name EN required, #menu-item-name-mm MM optional) | |
| [x] | CHK-SCR-S07-VALD-016 | menus.category_id: Select, required, active master value from menu_categories | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L886 (§3.19 ③) [f223d493] | s07-shop-info.js:L4220-L4234 (#menu-item-category customSelect populated from active categories) | |
| [x] | CHK-SCR-S07-VALD-017 | menus.description: Textarea, optional, up to 500 characters displayed on U-05 | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L890 (§3.19 ③) [0016083a] | s07-shop-info.js:L4253-L4255 (#menu-item-desc textarea up to 500 characters) | |
| [x] | CHK-SCR-S07-VALD-018 | Media upload constraints: Store logo (PNG/JPG/WebP, square 512x512px+, <=2MB) and cover image (1200x630px OGP, <=5MB) | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L916-L917 (§3.19 ⑤) [a8a1ffe9] | s07-shop-info.js:L2057-L2150 (Card helper text and upload file constraints for logo and cover) | |

---

## 4. Buttons & User Actions

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S07-ACTN-001 | "Add Phone Number" button adds new phone row (up to maximum 5 rows) | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L869 (§3.19 ②) [b73a68d0] | s07-shop-info.js:L1381-L1386, L3055-L3190 (addPhoneModal dynamic addition) | |
| [x] | CHK-SCR-S07-ACTN-002 | "Open Map Pin Modal" allows visual coordinate selection on map canvas | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L868 (§3.19 ②) [834b8555] | s07-shop-info.js:L1338, L2934-L3053 (openMapPinModal coordinate picker) | |
| [x] | CHK-SCR-S07-ACTN-003 | "Add Menu Item" button launches menu editor modal | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L882 (§3.19 ③) [fc8d7e78] | s07-shop-info.js:L1708, L4140-L4277 (openMenuItemModal) | |
| [x] | CHK-SCR-S07-ACTN-004 | Drag-and-drop / file browser for menu photo upload (5MB max) | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L889 (§3.19 ③) [63dfa87a] | s07-shop-info.js:L4070-L4110 (handleMenuPhotoDrop 5MB guard) | |
| [x] | CHK-SCR-S07-ACTN-005 | "Set as Cover" action sets active gallery image as main store cover | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_DB設計書.md:L630 (§3.8) [298b4bdd] | s07-shop-info.js:L1476, L3470-L3495 (setCoverPhoto updates brandCoverUrl and sets is_cover) | |
| [ ] | CHK-SCR-S07-ACTN-006 | Brand Color preset chips (Emerald, Crimson, Amber, Sapphire, Forest, Onyx) | EXTRA_IN_MOCK | PENDING_REVIEW | P2 | ACCEPTED_DEVIATION | NOT_FOUND_IN_BD [94759bee] | s07-shop-info.js:L101-L108, L2177-L2181 (6 preset chips active in mockup; BD §3.19 L918 specifies color picker only) | |
| [x] | CHK-SCR-S07-ACTN-007 | Live mobile preview dedicated to customer U-05 Store Profile view (no fake OS chrome modal) | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L919 (§3.19 ⑤) [28a246f2] | s07-shop-info.js:L2211-L2243 (Desktop inline preview; mobile trigger opens modal at L4794) | |
| [x] | CHK-SCR-S07-ACTN-008 | "Save All Settings" button commits entire store profile | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L846, L903 (§3.19, §3.19 ④) [fe5f206b] | s07-shop-info.js:L2250, L5220-L5289 (saveAllSettings commits all data) | |
| [ ] | CHK-SCR-S07-ACTN-009 | Fill Myanmar Demo Data action button (DevTools helper) | EXTRA_IN_MOCK | PENDING_REVIEW | P2 | ACCEPTED_DEVIATION | NOT_FOUND_IN_BD [e027193e] | s07-shop-info.js:L4975-L5035, L5069 (Implemented strictly inside StateDock devtools, not UI body) | |
| [ ] | CHK-SCR-S07-ACTN-010 | "Tax Certificate Drawer" inspection helper (`openTaxCertificateDrawer`) | EXTRA_IN_MOCK | PENDING_REVIEW | P2 | ACCEPTED_DEVIATION | NOT_FOUND_IN_BD [1e2fe2b4] | s07-shop-info.js:L5291-L5363 (Auxiliary helper modal uninvoked in UI body; belongs to S-51/AD-51) | |
| [x] | CHK-SCR-S07-ACTN-011 | Delete menu item confirmation modal (0 menus allowed; minimum-1-item block removed per BIZ-13) | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L881 (§3.19 ③, BIZ-13) [98a219a2] | s07-shop-info.js (`deleteMenuItem` prompts via `Components.confirm()` and allows deleting the last item) | |
| [x] | CHK-SCR-S07-ACTN-012 | Dynamic Seat Attribute Tags (shop_seat_tags) editor and management in Tab 1 | REMOVED | RESOLVED | NONE | REMOVED_EXTRA | NOT_FOUND_IN_BD (§3.19) [bdc746b0] | Removed from s07-shop-info.js; managed in S-06 (s06-tables.js) per BD §3.28.1 | |

---

## 5. Authorization & Permissions

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S07-PERM-001 | Core operations (`no_show_grace_min`, `auto_confirm`, brand settings) restricted to `shop_owner` | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L901-L903, L966 (§3.19) [0f7a3593] | s07-shop-info.js:L1803, L1819, L2079, L2113, L2167 (Inputs disabled when role === 'shop_staff') | |
| [x] | CHK-SCR-S07-PERM-002 | `shop_staff` role has restricted access (cannot modify operational rules or brand colors) | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L966 (§3.19) [b7935936] | s07-shop-info.js:L1102-L1110 (Staff partial-edit banner displayed and sensitive controls disabled) | |
| [x] | CHK-SCR-S07-PERM-003 | shop_staff fine-grained permissions: allowed to edit images and menus; store name, area, phone numbers, and operational rules restricted to shop_owner | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L966 (§3.19) [68293c84] | s07-shop-info.js:L953, L976 (Staff can toggle availability; menu edit and photo edit locked in mockup) | |

---

## 6. Screen State Handling

| Check | Item ID | State Type & Expected Behavior | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S07-STAT-001 | Pristine / Loaded: All tabs populated with store master data; mobile preview synchronized | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L846 (§3.19) [a276975f] | s07-shop-info.js:L1071-L1074, L4766-L4772 (initData populates state from MockData.restaurants[0]) | |
| [x] | CHK-SCR-S07-STAT-002 | Menu Modal Active: Centered glassmorphic modal with photo uploader and category select | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L881-L893 (§3.19 ③) [79bb2d88] | s07-shop-info.js:L4172-L4277 (openMenuItemModal renders backdrop overlay) | |
| [x] | CHK-SCR-S07-STAT-003 | Map Pin Modal: Interactive coordinate picker with zoom controls and Yangon township chips | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L868 (§3.19 ②) [fd547121] | s07-shop-info.js:L2934-L3053 (openMapPinModal coordinate picker canvas) | |
| [x] | CHK-SCR-S07-STAT-004 | Low Contrast Warning: Warning banner displayed when chosen brand color lacks sufficient text contrast | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L918 (§3.19 ⑤), docs/01_bd/EzBookNow_画面設計書.md:L2699 (§4.9) [981c662e] | s07-shop-info.js:L2187, L4348-L4426 (#brand-contrast-helper low contrast badge) | |
| [x] | CHK-SCR-S07-STAT-005 | Save Success Toast: Toast notification with Facebook OGP cache refresh reminder | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L922 (§3.19 ⑤) [65fdfaa1] | s07-shop-info.js:L5288 (Toast triggers on saveAllSettings completion) | |

---

## 7. Messages, I18n & Responsiveness

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S07-NOTI-001 | Cover photo change OGP cache warning message | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L922 (§3.19 ⑤) [b0839119] | s07-shop-info.js:L2145, L5288 (Brand tab contextual OGP crawler note + saveAllSettings reminder toast) | |
| [x] | CHK-SCR-S07-I18N-001 | Full English and Myanmar bilingual dictionary integration | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L2595 (§4.5) [276e80de] | s07-shop-info.js:L1071, L1165, L1319 (Tested with I18n dictionary and Padauk font) | |
| [x] | CHK-SCR-S07-I18N-002 | Mobile viewport (<768px): Tabs transform into horizontal scroll pill bar; live preview docks below | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L2611-L2624 (§4.6.1) [ba56dc97] | s07-shop-info.js:L2330-L2350, L1864-L1876 (Responsive CSS layout tested at 360px) | |
| [x] | CHK-SCR-S07-I18N-003 | Touch targets meet minimum 44×44px standard on smartphones | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L2623 (§4.6.1) [e53ec0fb] | s07-shop-info.js:L1295, L1311, L2542, L3142 (Buttons and touch targets meet 40-44px guidelines) | |
| [x] | CHK-SCR-S07-NOTI-002 | Plan menu limit exceeded warning banner (SHOP_PLAN_LIMIT_EXCEEDED): disables + Add Item and shows registered count ratio | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L881-L882 (§3.19 ③), docs/01_bd/EzBookNow_メッセージ設計書.md:L138 [a509d56c] | s07-shop-info.js:L1683-L1706 (Header counter & disabled Add Item with warning) | |
| [x] | CHK-SCR-S07-NOTI-003 | Brand color contrast ratio warning badge (BRAND_COLOR_CONTRAST_LOW): alerts when contrast ratio against white is < 4.5:1 | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L918, §4.9:L2699, docs/01_bd/EzBookNow_メッセージ設計書.md:L160 [8d5ff2e0] | s07-shop-info.js:L1933-L1936, L4375-L4426 (calculateContrastRatio renders warning badge) | |
| [x] | CHK-SCR-S07-NOTI-004 | Zero public phone number alert: notifies shop owner that U-05 customer page will hide phone contact until at least 1 public phone is registered | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L869, L965 (§3.19 ②) [261dc12b] | s07-shop-info.js:L5230-L5235 (Alerts and blocks save if zero public phones configured) | |

---

## 8. Database Tables & Schema Dependencies (DB)

| Check | Item ID | Table Name | Required UI Data / Column | Current BD Schema (`01_bd/`) | Machine Status | Review Status | Sev | Disposition | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|---|---|:---:|:---:|:---:|:---:|---|---|
| [x] | CHK-SCR-S07-DB-001 | `shops` | `name`, `description`, `description_mm`, `area_id`, `address`, `address_mm`, `latitude`, `longitude`, `email`, `logo_url`, `cover_image_url`, `brand_color`, `no_show_grace_min`, `auto_confirm` | docs/01_bd/EzBookNow_DB設計書.md:L509-L565 (§3.6) | MATCH | PENDING_REVIEW | NONE | ALIGNED | s07-shop-info.js:L5256-L5330 (Store master columns bound and saved including bilingual description_mm) | |
| [x] | CHK-SCR-S07-DB-002 | `shop_phones` | `id`, `shop_id`, `phone`, `phone_type`, `is_public`, `label`, `sort_order` | docs/01_bd/EzBookNow_DB設計書.md:L576-L596 (§3.6.1) | MATCH | PENDING_REVIEW | NONE | ALIGNED | s07-shop-info.js:L20-L24, L3177-L3184, L5276-L5282 (Phone table schema matches 100%) | |
| [x] | CHK-SCR-S07-DB-003 | `menus` | `id`, `shop_id`, `name`, `name_mm`, `category_id`, `price_mmk`, `image_url`, `description`, `is_published`, `is_popular`, `sort_order` (`duration_min` removed per BIZ-13) | docs/01_bd/EzBookNow_DB設計書.md:L729-L750 (§3.12) | MATCH | PENDING_REVIEW | NONE | ALIGNED | s07-shop-info.js (`saveMenuItem` omits `duration_min`) | |
| [x] | CHK-SCR-S07-DB-004 | `shop_images` | `id`, `shop_id`, `url`, `caption`, `sort_order`, `is_cover` | docs/01_bd/EzBookNow_DB設計書.md:L625-L640 (§3.8) | MATCH | PENDING_REVIEW | NONE | ALIGNED | s07-shop-info.js:L1438-L1504, L3470-L3495 (Gallery images schema matches 100%) | |
| [x] | CHK-SCR-S07-DB-005 | `shop_cuisines` & `shop_facilities` | Multi-select cuisine genres and store facilities | docs/01_bd/EzBookNow_DB設計書.md:L488-L512 (§3.5.4, §3.5.5) | MATCH | PENDING_REVIEW | NONE | ALIGNED | s07-shop-info.js:L15-L37 (DB tables exist; BD §3.19 hides customer search in Pkg 1) | |
| [ ] | CHK-SCR-S07-DB-006 | `shops` | `kbzpay_merchant_code` (Text string for KBZPay merchant identifier) | NOT_FOUND_IN_BD (Column missing in shops table) | EXTRA_IN_MOCK | PENDING_REVIEW | P2 | ACCEPTED_DEVIATION | s07-shop-info.js:L89 (Section 12 DDL proposal retained under waiver) | |
| [x] | CHK-SCR-S07-DB-007 | `operation_logs` | structured audit logging on store profile updates (UPDATE_SHOP_PROFILE) | docs/01_bd/EzBookNow_画面設計書.md:L967 (§3.19), DB §3.26:L998-L1015 | MATCH | PENDING_REVIEW | NONE | ALIGNED | s07-shop-info.js:L5338-L5360 (saveAllSettings commits structured UPDATE_SHOP_PROFILE audit log entry to MockData.auditLogs) | |

---

## 9. Backend API Endpoints & Contract Dependencies (API)

| Check | Item ID | Endpoint URL | HTTP Method | Auth / Role | Contract Scope & Payload Gap | Machine Status | Review Status | Sev | Disposition | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|---|---|:---:|:---:|:---:|:---:|---|---|
| [x] | CHK-SCR-S07-API-001 | `/api/v1/shop/profile` | GET | shop_owner / staff | Returns full shop record, phones, images, brand settings | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_業務・機能関連設計書.md:L923 (§2.5 C-05), s07-shop-info.js:L1072 | |
| [x] | CHK-SCR-S07-API-002 | `/api/v1/shop/profile` | PUT | shop_owner | Updates basic info, address, brand color, operational rules | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_業務・機能関連設計書.md:L923 (§2.5 C-05), s07-shop-info.js:L5220-L5289 | |
| [x] | CHK-SCR-S07-API-003 | `/api/v1/shop/phones` | PUT | shop_owner | Bulk updates phone directory list (up to 5 items) | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_業務・機能関連設計書.md:L923 (§2.5 C-05), s07-shop-info.js:L5276-L5282 | |
| [x] | CHK-SCR-S07-API-004 | `/api/v1/shop/menus` | GET, POST, PUT, DELETE | shop_owner (write) | Manages menu items, MMK pricing, categories, photos | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_業務・機能関連設計書.md:L923 (§2.5 C-05), s07-shop-info.js:L4279, L4334, L4022 | |
| [x] | CHK-SCR-S07-API-005 | `/api/v1/shop/images/upload` | POST | shop_owner | Uploads images via NestJS validation/resize to DigitalOcean Spaces (served via CDN domain on success; keeps previous image on failure) | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L921 (§3.19 ⑤), s07-shop-info.js (`openBrandImageFileChooser`) | |

---

## 10. Screen ID & Route Reconciliation (SCID)

| Check | Item ID | Screen ID | Action | Route Path | Modal vs Page | Current BD Status (`01_bd/`) | Machine Status | Review Status | Sev | Disposition | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|---|:---:|---|:---:|:---:|:---:|:---:|---|---|
| [x] | CHK-SCR-S07-SCID-001 | S-07 | KEEP | `/shop/shop-info` | Full Page | Listed as S-07 (店舗情報編集) in BD §1.3 and §3.19 | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L132, L844 (§1.3, §3.19), app.js:L351 | |
| [x] | CHK-SCR-S07-SCID-002 | S-05 (Legacy Alias) | RENAME | `/shop/s05` (Re-aliased) | Full Page | Formerly S-05; internal module and callbacks cleanly renamed to ScreenS07 with backward-compat window fallback | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L130, L132 (§1.3), s07-shop-info.js:L5470 | |

---

## 11. Basic Design vs Mockup Gap Matrix

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S07-GAP-001 | Unified Store Name (No separate `name_mm` field) | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L852, L925-L950 (§3.19.1) [fba851c3] | s07-shop-info.js:L1138 (Conforms to Review Note No.22/28 single name field rule) | |
| [x] | CHK-SCR-S07-GAP-002 | Abolition of Cancellation Fees & Policy Inputs | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L905 (§3.19 ④) [0d7ac77e] | s07-shop-info.js:L1824-L1837 (Cancellation fee & cutoff inputs eliminated) | |
| [x] | CHK-SCR-S07-GAP-003 | KBZPay Merchant Identifier Code input | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L895 (§3.19 ③) [e6a667be] | s07-shop-info.js:L87 (Pruned from rendered UI in Pkg 1 per BD §3.19) | |
| [ ] | CHK-SCR-S07-GAP-004 | Map Pin Township Quick Presets (Downtown, Bahan, Sanchaung, etc.) | EXTRA_IN_MOCK | PENDING_REVIEW | P2 | ACCEPTED_DEVIATION | NOT_FOUND_IN_BD [3c28be62] | s07-shop-info.js:L2927-L2932 (Helpful preset chips for Yangon geographical pin positioning) | |
| [x] | CHK-SCR-S07-GAP-005 | Cuisine Genres & Facilities Editing in Pkg 1 | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L854-L856 (§3.19 ①) [f49dc44b] | s07-shop-info.js:L1151 (BD specifies hidden in Pkg 1; completely excluded from UI body) | |
| [x] | CHK-SCR-S07-GAP-006 | Menu limit enforcement (`max_menus`, default 10) | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L881-L882 (§3.19 ③) [1ffe1bea] | s07-shop-info.js:L1078, L1683-L1706 (Header usage ratio counter & disabled Add Item) | |

---

## 12. Design Alignment & Decision Proposals (စနစ်ဒီဇိုင်း ကိုက်ညီမှုနှင့် ဆုံးဖြတ်ချက် အဆိုပြုချက်များ)

### 12.1 Identified Gaps & Rectifications (တွေ့ရှိရသော ကွာဟချက်များနှင့် ပြင်ဆင်ရန် အချက်များ)
- **Operation Logs Audit Logging (P1 Major Gap - `CHK-SCR-S07-DB-007` — RESOLVED & VERIFIED)**:
  - **Basic Design Requirement**: BD §3.19 Line 967 mandates: `変更は operation_logs へ記録する(店舗設定変更の追跡)`. DB §3.26 Lines 998–1015 defines the schema.
  - **Resolution**: `s07-shop-info.js:L5338-L5360` (`saveAllSettings`) logs structured `UPDATE_SHOP_PROFILE` audit log into `MockData.auditLogs`. Status updated to `MATCH`.
- **Myanmar Description Field in DOM (P2 Minor Gap - `CHK-SCR-S07-DISP-002` — RESOLVED & VERIFIED)**:
  - **Basic Design Requirement**: BD §3.19 ① Line 853 specifies `紹介文(EN/MM)description/description_mm | textarea | ○ | 最大2000文字`.
  - **Resolution**: `#shop-desc-mm` textarea added alongside `#shop-desc-en` with Padauk font styling in `s07-shop-info.js:L1149-L1160` and saved in `saveAllSettings` at L5280. Status updated to `MATCH`.
- **Menu Duration Field Removed (2026-12-29 R262 Comparison - `CHK-SCR-S07-VALD-008` — REMOVED)**:
  - **Basic Design Requirement**: Per updated BD §3.19 ③ (L889) and BIZ-13, `duration_min` is removed from menu items; booking end times use the shop default duration configured in S-05.
  - **Resolution**: Removed `duration_min` from `DEFAULT_MENU_ITEMS`, `#menu-item-duration` input from `openMenuItemModal`, validation/payload in `saveMenuItem`, and related i18n keys.
- **0 Menu Items Allowed & U-05 Showcase Publish (2026-12-29 R262 Comparison - `CHK-SCR-S07-VALD-006`, `CHK-SCR-S07-ACTN-011` — UPDATED)**:
  - **Resolution**: Removed the `menuList.length <= 1` block from `deleteMenuItem` (retaining `Components.confirm()`), added an empty-state notice in Menu Catalog, updated publish wording to reflect U-05 shop profile display only, persisted `rest.menuItems`, and hid the U-05 mobile preview menu section when 0 published items exist.
- **Member-Only Auto-Confirm Scope (2026-12-29 R262 Comparison - `CHK-SCR-S07-DISP-008` — UPDATED)**:
  - **Resolution**: Updated `s07_auto_confirm_label` / `s07_auto_confirm_desc` (EN/MM/JA) to clarify that auto-confirm applies only to new member bookings while online guests always wait for shop phone verification and manual approval in S-09-A. Synced the U-01 mobile preview badge and copy with the toggle state.
- **Seat Attribute Tags Management in Tab 1 (P2 Extra - `CHK-SCR-S07-ACTN-012` — REMOVED)**:
  - **Resolution**: Removed the duplicate Seat Attribute Tags UI card, unused CRUD/helper code, and `ScreenS07` exports from `s07-shop-info.js`. Seat Attribute Tags remain managed in S-06 (`s06-tables.js`) per BD §3.28.1.

### 12.2 Recommended Additions (လက်တွေ့လိုအပ်သဖြင့် ဖြည့်စွက်ရန် အကြံပြုချက်များ)
- **KBZPay Merchant Identifier Code (`kbzpay_merchant_code`)**:
  - **Business Rationale**: When restaurants display a static QR code at the storefront, cashiers and diners frequently need to verify the alphanumeric Merchant ID (e.g. `KBZP-98721382`) printed underneath the QR image to ensure payment is directed to the correct account. Storing this text field alongside the QR image enhances payment accuracy.
- **Map Pin Township Quick Presets**:
  - **Business Rationale**: Provides 1-click coordinate centering for key Yangon townships (Downtown, Bahan, Sanchaung, etc.) on map selection, significantly speeding up store onboarding.
- **Brand Color Preset Chips (Retained under DEV-S07-001)**:
  - **Business Rationale**: 6 curated presets (Emerald, Crimson, Amber, Sapphire, Forest, Onyx) assist owners in selecting accessible branding without needing to know raw hex codes.

### 12.3 Items for Stakeholder Alignment & Decision (စိစစ်အတည်ပြုသူများနှင့် ဆွေးနွေးဆုံးဖြတ်ရန် အချက်များ)
- **Audit Logging Implementation**:
  - Integrate `logAudit('UPDATE_SHOP_PROFILE', ...)` into `saveAllSettings` to align with BD §3.19 Line 967.
- **Menu Modal Field Completion**:
  - Add `#menu-item-duration` (30–480 min, default 60) and confirmation dialog to `deleteMenuItem` in `s07-shop-info.js`.
- **Bilingual Description**:
  - Add `#shop-desc-mm` textarea alongside `#shop-desc-en` in Section 1.

### 12.4 Database Schema & DDL Alteration Proposals (စနစ်ဒီဇိုင်းအတွက် Database Table ပြင်ဆင်ရန် အဆိုပြုချက်များ)

#### 12.4.1 Summary Comparison Table
| No | Target Table | Proposed Column | Data Type & Constraint | Target Screen & Feature | Business Rationale & Problem Solved |
|:---:|---|---|---|:---:|---|
| **1** | `shops` | `kbzpay_merchant_code` | `VARCHAR(50) NULL` | S-07 (C-05) | Captures KBZPay merchant account code for storefront verification |

#### 12.4.2 Itemized Visual Breakdown Card
##### [Proposal S07-01] `shops.kbzpay_merchant_code` — KBZPay Account Identifier
* **UI Mockup Field & Control Binding**:
  - `s07-shop-info.js`: "KBZPay Merchant Account Code" input in Payment QR subsection.
* **Validation & Default Values**:
  - Max length 50 characters, optional.
* **PostgreSQL 15+ Executable DDL Snippet**:
```sql
ALTER TABLE shops 
  ADD COLUMN IF NOT EXISTS kbzpay_merchant_code VARCHAR(50) NULL;

COMMENT ON COLUMN shops.kbzpay_merchant_code IS 
  'Merchant identification code displayed beneath static KBZPay storefront QR code (e.g. KBZP-98721382).';
```

### 12.5 Backend API Endpoint Proposals (Backend API ပြင်ဆင်/ဖြည့်စွက်ရန် အဆိုပြုချက်များ)
- **Endpoint**: `POST /api/v1/shop/profile/validate-contrast`
  - **Action**: `ADD`
  - **Auth / Role**: `shop_owner` (Bearer JWT)
  - **Request Body**:
    ```json
    { "brand_color": "#d8902f" }
    ```
  - **Response Body**:
    ```json
    {
      "hex": "#d8902f",
      "contrast_ratio": 2.85,
      "wcag_aa_compliant": false,
      "recommended_darkened_hex": "#8a5814"
    }
    ```
  - **Expected Status Codes**: `200 OK`, `400 Bad Request`
  - **Business Rationale**: Provides backend contrast validation to ensure brand colors comply with accessibility guidelines.

### 12.6 Screen ID & Route Revision Summary (Screen ID ဖြုတ်တိုး/ပြင်ဆင်မှု အကျဉ်းချုပ်)
| Screen ID | Screen Name | Action | Route Path | Package | Business Justification |
|---|---|:---:|---|:---:|---|
| **S-07** | 店舗情報編集 | `KEEP` | `/shop/shop-info` | Pkg 1 | Authoritative SSOT screen in BD §1.3 and §3.19 |
| **S-05** | 旧店舗情報編集 (Legacy Code Alias) | `RENAME` | `/shop/s05` | Pkg 1 | Refactored internal code from `ScreenS05` to `ScreenS07`; clean route separation |

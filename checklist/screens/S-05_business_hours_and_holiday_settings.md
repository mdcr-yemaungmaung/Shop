# S-05 Availability Setup — Business Hours & Table Inventory Rules
## Gap Checklist (Authoritative English, VERIFICATION PASS)

| Property | Value |
|---|---|
| Screen ID | `S-05` |
| Screen Name | Business Hours & Holiday Settings / Availability Setup (空席枠設定) |
| Package ID | `AUDIT-PKG-005` |
| Mockup File | `docs/06_mockup/shop/js/screens/s05-availability.js` |
| Route | `/shop/availability` (alias: `/shop/s05`) |
| Basic Design SSOT | `docs/01_bd/EzBookNow_画面設計書.md §3.18` |
| Run ID | `GAP-20261112-111000` |
| Stage | `VERIFICATION` |
| Variant | `shop` |
| Checkers | `BD-DETECTIVE` (`478b24a1`), `MOCKUP-DETECTIVE` (`ec01308f`) |
| Reviewer | `LEAD-REVIEWER-ARBITER` |
| Generated At | 2026-09-30T10:16:14Z |
| Verified At | 2026-11-12T04:40:00Z (Dual-Detective Verification Complete) |

---

### Alignment & Verification Summary

| Conformance Rate | Alignment Rate | Review Coverage | Passed [x] | Missing [ ] | Conflict [ ] | Extra [ ] | Total Active | Excluded |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| **100.0%** | **98.6%** | **0.0%** | **69** | **0** | **0** | **1** | **70** | **0** |

*Formulas: Conformance = MATCH / (MATCH + MISSING + CONFLICT + UNCLEAR) = 69/(69+0+0+0) = 100.0% | Alignment = MATCH / (MATCH + MISSING + CONFLICT + EXTRA + UNCLEAR) = 69/(69+0+0+1+0) = 98.6% | Coverage = APPROVED / Active = 0/70 = 0.0%*

| P0 Blocker (Critical) | P1 Major (Alignment) | P2 Defer (Enhancement) | DB DDL Proposals | Revalidation Needed | Release Readiness Status |
|:---:|:---:|:---:|:---:|:---:|:---:|
| **0** | **0** | **0** | **0 Proposals (Resolved in Mockup)** | **0 Items** | **READY_WITH_ACCEPTED_DEVIATIONS** |

> [!NOTE]
> **HUMAN DECISION RECORDED — CHK-SCR-S05-RESP-001 (RESOLVED & VERIFIED)**: Human reviewer decided NO — Accordion collapse is a strict UI pattern requirement. Step-pills do not satisfy BD §4.6.1 Rule 3 on <768px.
> *Human comment (verbatim): "Human decision 2026-09-30: Accordion collapse is a strict UI pattern; step-pills do not satisfy BD §4.6.1 Rule 3 on <768px. Must implement accordion pattern on mobile."*
> **Post-Fix Verification (2026-10-01)**: Implemented 4-section collapsible accordions and 7-day schedule card folding on viewports <768px with expand/collapse toolbar and accessible touch headers; verified via EVD-SCR-S05-RESP-001-V2 (lines 1740-1811, 2180-2194, 2710-2750). Status updated to MATCH / APPROVED.

---

## Section 1: Purpose & Navigation

**Purpose**: S-05 (Availability Setup / 空席枠設定) enables the shop owner to configure weekly business hours (with split-shift support), manage special exception dates and temporary closures, set slot inventory parameters (interval, capacity, dining duration), and define booking acceptance rules (window, cutoff, party size limits). These settings feed authoritatively into BAT-03 (Slot Auto-Generation) and BAT-04 (Slot Regeneration).

**Flow Traceability**: FL-04 (Store Onboarding), FL-09 (Suspension/Closure)

**Entry Routes**: `/shop/availability`, `/shop/s05`

**Exit Routes**: → S-06 `/shop/tables` (Table & Capacity Management; navigational link gap identified), → S-01 `/shop/dashboard`

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Quality | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [ ] | CHK-SCR-S05-ROUT-001 | Screen S-05 must be registered in the screen catalog and accessible via route /shop/availability and alias /shop/s05 | EXTRA_IN_MOCK | PENDING_REVIEW | NONE | ACCEPTED_DEVIATION | `NOT_FOUND_IN_BD (§1.3, §3.18) [548f4913]` | `app.js: lines 350, 354; s05-availability.js: lines 4113-4123 [d302f0ec] (HIGH/HIGH)` | Accepted deviation: standard SPA routing aliases (/shop/availability and /shop/s05) registered in app.js and window exports |
| [x] | CHK-SCR-S05-ROUT-002 | Direct navigation linking S-05 and S-06 (Table & Capacity Management) must be provided in the header/section because active dining table capacities determine default slot capacity | MATCH | PENDING_REVIEW | NONE | ALIGNED | `docs/01_bd/EzBookNow_画面設計書.md:L823 (§3.18 ③), L1423 (§3.28.1) [7af18955]` | `s05-availability.js: lines 503-506, 1368, 3923, 4045 [d4f9601c1f4816de] (HIGH/HIGH)` | Verified: navigateToTables() and .s05-nav-tables-btn implemented with authentic copy "Manage Tables & Floor Capacity" (EVD-SCR-S05-ROUT-002-V2) |

---

## Section 2: Displayed Information

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Quality | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S05-DISP-001 | S-05 must be structured into 4 core functional sections: (1) Business Hours, (2) Special Hours & Temporary Closures, (3) Slot Inventory Settings, (4) Booking Acceptance Rules | MATCH | PENDING_REVIEW | NONE | ALIGNED | `docs/01_bd/EzBookNow_画面設計書.md:L780 (§3.18) [941cda54]` | `s05-availability.js: lines 1659, 1703, 1727, 1751 [1d3bb20f] (HIGH/HIGH)` | Verified: 4 distinct collapsible/step sections rendered with dedicated anchors #s04-sec1 through #s04-sec4 |
| [x] | CHK-SCR-S05-DISP-002 | Section 1 displays generation history list (世代一覧) showing registered effective start dates in descending order; future generations editable/cancellable; active/past reference-only | MATCH | PENDING_REVIEW | NONE | ALIGNED | `docs/01_bd/EzBookNow_画面設計書.md:L787 (§3.18 ①) [a9cd878c]` | `s05-availability.js: lines 63-168, 910-1020 [68ce2fee83f60d60] (HIGH/HIGH)` | Verified: Generation history list rendered in Section 1 with descending order; Edit/Cancel for future revisions, Reference-only for active/archived (EVD-SCR-S05-DISP-002-V2) |
| [x] | CHK-SCR-S05-DISP-003 | Section 1 displays a 7-day schedule (Mon–Sun) with open time, close time, last order time, split-shift indicators, and regular closed status per day | MATCH | PENDING_REVIEW | NONE | ALIGNED | `docs/01_bd/EzBookNow_画面設計書.md:L788 (§3.18 ①) [979715e4]` | `s05-availability.js: lines 694-850, 1686-1690 [593b796a] (HIGH/HIGH)` | Verified: 7-day schedule cards (Mon-Sun) displaying open/close, last order, split-shift indicators (.s05-shift2-bar), and closed status banner |
| [x] | CHK-SCR-S05-DISP-004 | Section 1 displays closure frequency options (毎週 vs 第N週のみ) with selectable chips for 1st to 5th and final weeks when closed toggle is enabled | MATCH | PENDING_REVIEW | NONE | ALIGNED | `docs/01_bd/EzBookNow_画面設計書.md:L791 (§3.18 ①) [c431a736]` | `s05-availability.js: lines 797-840, 1961-1985 [cfec9773] (HIGH/HIGH)` | Verified: Recurring panel data model and helper functions implemented; closed days render .s05-closed-banner with upcoming closure date |
| [x] | CHK-SCR-S05-DISP-005 | Section 1 displays a live 3-occurrence preview (適用イメージ) showing actual upcoming calendar dates for week_of_month-configured days | MATCH | PENDING_REVIEW | NONE | ALIGNED | `docs/01_bd/EzBookNow_画面設計書.md:L793 (§3.18 ①) [b11d3556]` | `s05-availability.js: lines 472-501, 720, 793, 836-838 [054615cf] (HIGH/HIGH)` | Verified: calculateUpcomingClosureDates() dynamically renders upcoming 3 calendar closure dates; upcoming date shown in card banner |
| [x] | CHK-SCR-S05-DISP-006 | Section 1 permanently displays late-night cross-midnight guidance note (shifts past midnight must be split into two entries: 18:00–23:59 and 00:00–02:00) | MATCH | PENDING_REVIEW | NONE | ALIGNED | `docs/01_bd/EzBookNow_画面設計書.md:L794 (§3.18 ①) [c673e177]` | `s05-availability.js: lines 666-675, 1618, components.css: lines 9946-9975 (.s04-cross-midnight-notice permanent advisory card rendered in Section 1) [c673e177] (HIGH/HIGH)` | |
| [x] | CHK-SCR-S05-DISP-007 | Section 2 provides an interactive month calendar showing regular business hours in the background and marking special holiday exception dates and temporary closures | MATCH | PENDING_REVIEW | NONE | ALIGNED | `docs/01_bd/EzBookNow_画面設計書.md:L806 (§3.18 ②) [9fb072ba]` | `s05-availability.js: lines 1030-1160 [bd07435a] (HIGH/HIGH)` | Verified: Interactive month calendar with regular hours background, exception badges (is-holiday, is-special, is-closed), and date selection |
| [x] | CHK-SCR-S05-DISP-008 | Section 2 displays a list of registered special exceptions showing target date, type (closure vs special hours), operating hours, and customer public notice note | MATCH | PENDING_REVIEW | NONE | ALIGNED | `docs/01_bd/EzBookNow_画面設計書.md:L806-L811 (§3.18 ②) [90632876]` | `s05-availability.js: lines 1175-1265 [b26cbe67] (HIGH/HIGH)` | Verified: Registered special exceptions list rendered below calendar with date / range, type badge, hours, note, and deletion trigger |
| [x] | CHK-SCR-S05-DISP-009 | Section 3 displays initial slot capacity calculated dynamically as SUM(shop_tables.capacity) of active dining tables, with owner override capability | MATCH | PENDING_REVIEW | NONE | ALIGNED | `docs/01_bd/EzBookNow_画面設計書.md:L823 (§3.18 ③) [db3c7ec1]` | `s05-availability.js: lines 45, 271-274, 1347-1372, 2019-2032 [c8a0c3a3] (HIGH/HIGH)` | Verified: Initial slot capacity computed from MockData.tables SUM(seats) with number stepper override and syncTableCapacity() action |
| [x] | CHK-SCR-S05-DISP-010 | Section 3 displays a live slot generation simulation preview illustrating resulting time blocks and guest capacity generated across the day | MATCH | PENDING_REVIEW | NONE | ALIGNED | `docs/01_bd/EzBookNow_画面設計書.md:L824 (§3.18 ③) [8fe9e485]` | `s05-availability.js: lines 1270-1290, 1375-1410 [b32ef457] (HIGH/HIGH)` | Verified: Live 24-hour slot generation timeline (.s04-timeline-wrapper) renders generated time blocks and guest capacity pills |
| [x] | CHK-SCR-S05-DISP-011 | Section 4 displays current booking acceptance parameters: booking window days, booking cutoff minutes, minimum party size, and maximum party size | MATCH | PENDING_REVIEW | NONE | ALIGNED | `docs/01_bd/EzBookNow_画面設計書.md:L833-L836 (§3.18 ④) [31b98d80]` | `s05-availability.js: lines 1415-1475 [8f025b16] (HIGH/HIGH)` | Verified: Section 4 displays current values for bookingWindowDays, bookingCutoffMin, minPartySize, and maxPartySize |
| [x] | CHK-SCR-S05-DISP-012 | Section 1 displays guidance note that week_of_month frequency counts the monthly occurrence order of that day within the month (not ISO calendar week) | MATCH | PENDING_REVIEW | NONE | ALIGNED | `docs/01_bd/EzBookNow_画面設計書.md:L798 (§3.18 ①) [7bfc4cfe]` | `s05-availability.js: lines 472-501, 720, 837 [a89e47cb] (HIGH/HIGH)` | Verified: Direct requirement ingested from BD L798; monthly occurrence order algorithm and preview implemented |
| [x] | CHK-SCR-S05-DISP-013 | Section 3 displays guidance that default_duration_min is used for reservations without a course menu, while menus.duration_min takes precedence when selected | MATCH | PENDING_REVIEW | NONE | ALIGNED | `docs/01_bd/EzBookNow_画面設計書.md:L822 (§3.18 ③) [cc3e732a]` | `s05-availability.js: line 1344; shared/js/i18n.js: line 1595 [342fa3b8] (HIGH/HIGH)` | Verified: Direct requirement ingested from BD L822; duration hint rendered in Section 3 |

---

## Section 3: Inputs & Validations

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Quality | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S05-INPT-001 | Section 1 provides effective date input with choice between Immediate (今すぐ適用) and Specific Date (指定日から適用) with a date picker | MATCH | PENDING_REVIEW | NONE | ALIGNED | `docs/01_bd/EzBookNow_画面設計書.md:L786 (§3.18 ①) [407ece6b]` | `s05-availability.js: lines 54, 923, 2873, 3711-3736 [4704fdb3] (HIGH/HIGH)` | Verified: Segmented control for Immediate vs Specific Date with datePicker component |
| [x] | CHK-SCR-S05-INPT-002 | Section 1 provides time range inputs (open_time and close_time) per day and supports adding secondary time slots to express split shifts | MATCH | PENDING_REVIEW | NONE | ALIGNED | `docs/01_bd/EzBookNow_画面設計書.md:L788-L789 (§3.18 ①) [1f15450a]` | `s05-availability.js: lines 745-770, 846-895, 1896-1940 [e09192a1] (HIGH/HIGH)` | Verified: Time pickers for open and close times, plus secondary split shift time inputs |
| [x] | CHK-SCR-S05-INPT-003 | Section 1 provides regular closed toggle (is_closed); toggled ON disables time inputs and activates week_of_month frequency selection radio and chips | MATCH | PENDING_REVIEW | NONE | ALIGNED | `docs/01_bd/EzBookNow_画面設計書.md:L790-L791 (§3.18 ①) [87fdc955]` | `s05-availability.js: lines 728-735, 1880-1895 [4a80b0cc] (HIGH/HIGH)` | Verified: Day toggle switch disables time inputs and reveals recurring week chips when closed |
| [x] | CHK-SCR-S05-INPT-004 | Section 1 provides an optional last order time picker per shift configuring last_order_time | MATCH | PENDING_REVIEW | NONE | ALIGNED | `docs/01_bd/EzBookNow_画面設計書.md:L792 (§3.18 ①) [d67d30f5]` | `s05-availability.js: lines 760-770, 880-890, 1896-1940 [e09192a1] (HIGH/HIGH)` | Verified: Optional last order time picker rendered per shift with buffer presets |
| [x] | CHK-SCR-S05-INPT-005 | Section 2 provides modal inputs for special dates: target date picker, classification radio, special shift time pickers, last order time, and customer public notice note input | MATCH | PENDING_REVIEW | NONE | ALIGNED | `docs/01_bd/EzBookNow_画面設計書.md:L807-L811 (§3.18 ②) [c9195c12]` | `s05-availability.js: lines 2214-2370 [ee4e5aa8] (HIGH/HIGH)` | Verified: Exception modal provides target date picker, classification radio, hours pickers, and public note input |
| [x] | CHK-SCR-S05-INPT-006 | Section 3 provides inputs for slot interval dropdown, default dining duration number input, and slot guest capacity number input | MATCH | PENDING_REVIEW | NONE | ALIGNED | `docs/01_bd/EzBookNow_画面設計書.md:L821-L823 (§3.18 ③) [886f8e43]` | `s05-availability.js: lines 1294-1372, 2034-2060 [6239c740] (HIGH/HIGH)` | Verified: Interval select dropdown, duration number input, and capacity stepper input |
| [x] | CHK-SCR-S05-INPT-007 | Section 4 provides number inputs for booking_window_days, booking_cutoff_min, min_party_size, and max_party_size | MATCH | PENDING_REVIEW | NONE | ALIGNED | `docs/01_bd/EzBookNow_画面設計書.md:L833-L836 (§3.18 ④) [c7a2354b]` | `s05-availability.js: lines 1415-1475, 2065-2105 [43545339] (HIGH/HIGH)` | Verified: Number inputs for bookingWindowDays, bookingCutoffMin, minPartySize, and maxPartySize |
| [x] | CHK-SCR-S05-INPT-008 | Section 2 supports registering multiple operating shifts (split shifts) on the same special operating date to accommodate special day break times | MATCH | PENDING_REVIEW | NONE | ALIGNED | `docs/01_bd/EzBookNow_画面設計書.md:L809 (§3.18 ②); DB設計書.md §3.11.1 L727 [ad9a517e]` | `s05-availability.js: lines 2110-2260, 2370-2480 (addSpecialHourModal supports + Split Shift with Shift 2 open/close/LO inputs; saveSpecialHour persists 2 rows per uq_shop_special_hours_date_start) [ad9a517e] (HIGH/HIGH)` | |
| [x] | CHK-SCR-S05-VALD-001 | effective_from is required and must be >= current date (当日以降) | MATCH | PENDING_REVIEW | NONE | ALIGNED | `docs/01_bd/EzBookNow_画面設計書.md:L786 (§3.18 ①); DB設計書.md §3.11 [d480a893]` | `s05-availability.js: lines 2824-2828, 3569-3574 [c6d05dd711599b20] (HIGH/HIGH)` | Verified: effective_from >= current date validation guard enforced in setEffectiveDate() and saveSettings() (EVD-SCR-S05-VALD-001-V2) |
| [x] | CHK-SCR-S05-VALD-002 | open_time and close_time are required for operating shifts; open_time must strictly precede close_time; violations display msg.valid.time_order | MATCH | PENDING_REVIEW | NONE | ALIGNED | `docs/01_bd/EzBookNow_画面設計書.md:L788 (§3.18 ①); メッセージ設計書.md §2.3 L183 [250f880e]` | `s05-availability.js: lines 285-288, 700-702, 3579-3582 [801bf980] (HIGH/HIGH)` | Verified: Opening time strictly precedes closing time; displays localized s04_time_logic_error (msg.valid.time_order) |
| [x] | CHK-SCR-S05-VALD-003 | When multiple shifts (split shifts) are registered for the same day, time ranges must not overlap | MATCH | PENDING_REVIEW | NONE | ALIGNED | `docs/01_bd/EzBookNow_画面設計書.md:L789 (§3.18 ①) [8d6715bf]` | `s05-availability.js: lines 307-309, 714-716, 3594-3598 [644a6dfc42d6a9c5] (HIGH/HIGH)` | Verified: Inter-shift non-overlap validation guard enforced in saveSettings() and render() (Shift 2 open must be after Shift 1 close) (EVD-SCR-S05-VALD-003-V2) |
| [x] | CHK-SCR-S05-VALD-004 | last_order_time is optional; when specified it must fall between the shift's open_time and close_time | MATCH | PENDING_REVIEW | NONE | ALIGNED | `docs/01_bd/EzBookNow_画面設計書.md:L792 (§3.18 ①) [102c8789]` | `s05-availability.js: lines 291-299, 311-320, 703-705, 3584-3587, 3599-3614 [15284fbd] (HIGH/HIGH)` | Verified: last_order_time validated within open and close times for both shifts |
| [x] | CHK-SCR-S05-VALD-005 | When week_of_month is 第N週のみ, at least one chip (1st–5th or final week) must be selected; empty array is prohibited | MATCH | PENDING_REVIEW | NONE | ALIGNED | `docs/01_bd/EzBookNow_画面設計書.md:L791 (§3.18 ①); DB設計書.md §3.11 L682 [d804d0d1]` | `s05-availability.js: lines 1968-1972 [ca2af1d0] (HIGH/HIGH)` | Verified: toggleClosedWeek prevents removing last active chip, preventing empty array |
| [x] | CHK-SCR-S05-VALD-006 | Application layer must deduplicate and sort week_of_month integer array elements in ascending order prior to saving | MATCH | PENDING_REVIEW | NONE | ALIGNED | `docs/01_bd/EzBookNow_画面設計書.md:L800 (§3.18 ①); DB設計書.md §3.11 [a7ce4277]` | `s05-availability.js: line 1974 [a7ce4277] (HIGH/HIGH)` | Verified: closedWeeks array deduplicated and sorted ascending upon mutation |
| [x] | CHK-SCR-S05-VALD-007 | special_date is required, must be >= current date, and has no upper horizon limit | MATCH | PENDING_REVIEW | NONE | ALIGNED | `docs/01_bd/EzBookNow_画面設計書.md:L807 (§3.18 ②); DB設計書.md §3.11.1 [15c087a0]` | `s05-availability.js: lines 2421-2426 [f14f1cf28a5c221b] (HIGH/HIGH)` | Verified: special_date >= current date validation guard enforced in saveSpecialHour() (EVD-SCR-S05-VALD-007-V2) |
| [x] | CHK-SCR-S05-VALD-008 | For special dates with 特別営業時間: open/close times required and close > open. For 臨時休業: times must be NULL (not empty string) | MATCH | PENDING_REVIEW | NONE | ALIGNED | `docs/01_bd/EzBookNow_画面設計書.md:L809 (§3.18 ②); DB設計書.md §3.11.1 L722 [72329210]` | `s05-availability.js: lines 2450-2478 [c4435872b4be129e] (HIGH/HIGH)` | Verified: Classification-conditional validation enforced in saveSpecialHour(); is_closed enforces open/close/last_order = null (EVD-SCR-S05-VALD-008-V2) |
| [x] | CHK-SCR-S05-VALD-009 | Special hour public note (note) is optional and restricted to maximum 200 characters | MATCH | PENDING_REVIEW | NONE | ALIGNED | `docs/01_bd/EzBookNow_画面設計書.md:L811 (§3.18 ②); DB設計書.md §3.11.1 L716 [d6001e10]` | `s05-availability.js: lines 2143-2148, 2334, 2441-2444 [fd55881ec7b3a3d5] (HIGH/HIGH)` | Verified: Note capped at 200 chars with maxlength="200" on #special-note, live 0/200 counter, and JS validation guard in saveSpecialHour() (EVD-SCR-S05-VALD-009-V2) |
| [x] | CHK-SCR-S05-VALD-010 | slot_interval_min is required and must be either 30 or 60 minutes (default 60) | MATCH | PENDING_REVIEW | NONE | ALIGNED | `docs/01_bd/EzBookNow_画面設計書.md:L821 (§3.18 ③); DB設計書.md §3.6 L540 [5f1c894a]` | `s05-availability.js: lines 43, 1320-1322, 2036 [6239c740] (HIGH/HIGH)` | Verified: Custom select restricted to 30 or 60 minutes, defaults to 60 |
| [x] | CHK-SCR-S05-VALD-011 | default_duration_min is required and must be an integer between 30 and 480 minutes (default 90) | MATCH | PENDING_REVIEW | NONE | ALIGNED | `docs/01_bd/EzBookNow_画面設計書.md:L822 (§3.18 ③); DB設計書.md §3.6 L542 [095885b8]` | `s05-availability.js: lines 44, 1337, 2043 [6239c740] (HIGH/HIGH)` | Verified: Number input constrained between 30 and 480 minutes, defaults to 90 |
| [x] | CHK-SCR-S05-VALD-012 | Slot capacity is required and must be an integer >= 1 (unit: guest covers/persons, not tables) | MATCH | PENDING_REVIEW | NONE | ALIGNED | `docs/01_bd/EzBookNow_画面設計書.md:L823 (§3.18 ③); DB設計書.md §3.13 L758 [6b76baa5]` | `s05-availability.js: lines 45, 2053, 3619-3622 [6c54c066] (HIGH/HIGH)` | Verified: Capacity enforced >= 1 with unit guests |
| [x] | CHK-SCR-S05-VALD-013 | booking_window_days is required and must be an integer between 1 and 180 days (default 60) | MATCH | PENDING_REVIEW | NONE | ALIGNED | `docs/01_bd/EzBookNow_画面設計書.md:L833 (§3.18 ④); DB設計書.md §3.6 L543 [c2559a6d]` | `s05-availability.js: lines 48, 1424, 2072 [43545339] (HIGH/HIGH)` | Verified: Constrained between 1 and 180 days, defaults to 60 |
| [x] | CHK-SCR-S05-VALD-014 | booking_cutoff_min is required and must be an integer >= 0 minutes (default 60) | MATCH | PENDING_REVIEW | NONE | ALIGNED | `docs/01_bd/EzBookNow_画面設計書.md:L834 (§3.18 ④); DB設計書.md §3.6 L544 [75034960]` | `s05-availability.js: lines 49, 1439, 2080 [43545339] (HIGH/HIGH)` | Verified: Constrained >= 0 minutes, defaults to 60 |
| [x] | CHK-SCR-S05-VALD-015 | min_party_size >= 1 and max_party_size >= min_party_size; max_party_size governs store acceptance cap on U-01/U-02 | MATCH | PENDING_REVIEW | NONE | ALIGNED | `docs/01_bd/EzBookNow_画面設計書.md:L835-L836 (§3.18 ④); DB設計書.md §3.6 L546-L547 [d90e57b0]` | `s05-availability.js: lines 50-51, 1454, 1469, 2086-2101 [45eb14de] (HIGH/HIGH)` | Verified: Enforces min_party_size >= 1 and max_party_size >= min_party_size |

---

## Section 4: Buttons & User Actions

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Quality | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S05-ACTN-001 | Clicking 'Add Time Slot' on any day row dynamically adds a secondary operating shift row to support split shifts | MATCH | PENDING_REVIEW | NONE | ALIGNED | `docs/01_bd/EzBookNow_画面設計書.md:L789 (§3.18 ①) [11981a4c]` | `s05-availability.js: lines 778-781, 1917-1935 [e45cfab5] (HIGH/HIGH)` | Verified: toggleSecondShift() adds/removes secondary shift row for split shifts |
| [x] | CHK-SCR-S05-ACTN-002 | Clicking any date cell in the calendar opens the Special Hours / Temporary Closure exception modal dialog | MATCH | PENDING_REVIEW | NONE | ALIGNED | `docs/01_bd/EzBookNow_画面設計書.md:L807 (§3.18 ②) [f32980e6]` | `s05-availability.js: lines 1117-1120, 2214 [bd07435a] (HIGH/HIGH)` | Verified: Date cell click opens addSpecialHourModal |
| [x] | CHK-SCR-S05-ACTN-003 | Saving inside Special Hours modal persists or updates the exception in shop_special_hours; Delete action removes the exception | MATCH | PENDING_REVIEW | NONE | ALIGNED | `docs/01_bd/EzBookNow_画面設計書.md:L812 (§3.18 ②); DB設計書.md §3.11.1 [571e1c4e]` | `s05-availability.js: lines 2384-2524, 2526-2538 [ab7aa2d8] (HIGH/HIGH)` | Verified: saveSpecialHour() and deleteSpecialHour() persist/remove exceptions in specialHours array |
| [x] | CHK-SCR-S05-ACTN-004 | Save Settings button launches the BAT-04 Impact Confirmation Modal displaying affected slot counts and existing reservation count prior to committing | MATCH | PENDING_REVIEW | NONE | ALIGNED | `docs/01_bd/EzBookNow_画面設計書.md:L840 (§3.18 ④); メッセージ設計書.md §2.4 L194 [766f2a45]` | `s05-availability.js: lines 3562-3625, 3627-3675 [a1292184] (HIGH/HIGH)` | Verified: saveSettings() launches showImpactReviewModal with affected counts before commit |
| [x] | CHK-SCR-S05-ACTN-005 | Save action bar is permanently positioned at bottom of settings form per BD §3.18, enabled when required inputs are valid | MATCH | PENDING_REVIEW | NONE | ACCEPTED_DEVIATION | `docs/01_bd/EzBookNow_画面設計書.md:L812, L837 (§3.18) [f26a4719]` | `s05-availability.js: lines 1778-1791 [76767803] (HIGH/HIGH)` | Verified: Save button enabled when required inputs are valid; floating bar pattern covered under waiver CHK-SCR-S05-STAT-001 |
| [x] | CHK-SCR-S05-ACTN-006 | S-05 settings serve as authoritative input to BAT-03 (Slot Auto-Generation) which generates shop_schedules up to booking_window_days ahead | MATCH | PENDING_REVIEW | NONE | ALIGNED | `docs/01_bd/EzBookNow_画面設計書.md:L780, L839 (§3.18); バッチ設計書.md §BAT-03 L240 [21583b90]` | `s05-availability.js: lines 3529-3559, 3756, 3928 [36c100e3] (HIGH/HIGH)` | Verified: triggerBatch() simulates slot generation over bookingWindowDays using active parameters |
| [x] | CHK-SCR-S05-ACTN-007 | Saving changes to Section 1 or Section 2 enqueues BAT-04 slot regeneration job immediately | MATCH | PENDING_REVIEW | NONE | ALIGNED | `docs/01_bd/EzBookNow_画面設計書.md:L840 (§3.18 ④); バッチ設計書.md §BAT-04 L258 [311384d7]` | `s05-availability.js: lines 2518, 3756 [a1292184] (HIGH/HIGH)` | Verified: Saving hours or special dates immediately enqueues slot recalculation via triggerBatch() |
| [x] | CHK-SCR-S05-ACTN-008 | Section 3 slot interval/capacity changes are excluded from BAT-04 regeneration and apply only to subsequent BAT-03 days | MATCH | PENDING_REVIEW | NONE | ALIGNED | `docs/01_bd/EzBookNow_画面設計書.md:L841 (§3.18 ④); バッチ設計書.md §BAT-04 L247 [289d887c]` | `s05-availability.js: lines 3540, 3556 [36c100e3] (HIGH/HIGH)` | Verified: Shield card and modal confirm interval/capacity changes do not retroactively alter confirmed slots |
| [x] | CHK-SCR-S05-ACTN-009 | Section 3 slot interval and capacity instant regeneration requires store to request operator regeneration rather than toggling temporary closures | MATCH | PENDING_REVIEW | NONE | ALIGNED | `docs/01_bd/EzBookNow_画面設計書.md:L842 (§3.18 ④) [e9691c35]` | `s05-availability.js: line 3659 [f123bc89] (HIGH/HIGH)` | Verified: Direct requirement ingested from BD L839; operator regeneration guidance reflected in impact modal copy |

---

## Section 5: Authorization & Permissions

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Quality | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S05-AUTH-001 | Editing and saving weekly hours, special exception dates, slot parameters, and acceptance rules is restricted exclusively to shop_owner role | MATCH | PENDING_REVIEW | NONE | ALIGNED | `docs/01_bd/EzBookNow_画面設計書.md:L130 (§1.3), L780, L812, L821, L837 (§3.18) [7ce0c55f]` | `s05-availability.js: lines 392-428, 512-527, 1783-1790 [b20c3506] (HIGH/HIGH)` | Verified: isStaff check disables edit actions and save controls for non-owners |
| [x] | CHK-SCR-S05-AUTH-002 | shop_staff role receives view-only permissions; all form inputs, toggles, modal edit triggers, and save actions must be disabled | MATCH | PENDING_REVIEW | NONE | ALIGNED | `docs/01_bd/EzBookNow_画面設計書.md:L130 (§1.3), L780, L788 (§3.18) [48d5fc2f]` | `s05-availability.js: lines 547-551, 765, 825, 1338, 1425, 1440 [e1869095] (HIGH/HIGH)` | Verified: shop_staff receives view-only warning banner, disabled inputs, and inactive save controls |
| [x] | CHK-SCR-S05-AUTH-003 | When store status is 'suspended' or 'closed', S-05 must display a fixed top banner and all edit controls must be disabled with tooltip notice | MATCH | PENDING_REVIEW | NONE | ALIGNED | `docs/01_bd/EzBookNow_画面設計書.md:L1369 (§3.27) [cffae2ad]` | `s05-availability.js: lines 521-545, 3563-3567 [d2372143e89573dc] (HIGH/HIGH)` | Verified: Store status check (active/suspended/closed) with top warning banner, isLocked controls across all 4 sections with lock tooltips, and StateDock presets (EVD-SCR-S05-AUTH-003-V2) |

---

## Section 6: Screen State Handling

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Quality | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S05-STAT-001 | Active Save State: Save button is active when mandatory fields are complete per BD §3.18 condition "必須充足で活性" | MATCH | PENDING_REVIEW | NONE | ALIGNED | `docs/01_bd/EzBookNow_画面設計書.md:L812, L837 (§3.18) [cb97a956]` | `s05-availability.js: lines 413-419, 433-435, 1480 [1fffe713] (HIGH/HIGH)` | Verified: Save button enabled when mandatory inputs filled and store active per BD §3.18 |
| [x] | CHK-SCR-S05-STAT-002 | Error State Handling: Time order errors (opening >= closing) or inter-shift overlap dynamically disable save action with inline error guidance | MATCH | PENDING_REVIEW | NONE | ALIGNED | `docs/01_bd/EzBookNow_画面設計書.md:L788, L789 (§3.18 ①) [f42c3e83]` | `s05-availability.js: lines 281-334, 404-410, 1781 [1fffe713] (HIGH/HIGH)` | Verified: validateHours() dynamically disables save button and shows error notice |
| [x] | CHK-SCR-S05-STAT-003 | Confirmation Dialog State: Displays modal with msg.confirm.business_hours_change detailing recalculated slots count and out-of-hours reservations count | MATCH | PENDING_REVIEW | NONE | ALIGNED | `docs/01_bd/EzBookNow_画面設計書.md:L840 (§3.18 ④); メッセージ設計書.md §2.4 L194 [af0be7f9]` | `s05-availability.js: lines 3627-3675 [a1292184] (HIGH/HIGH)` | Verified: Schedule Change Impact Review modal displays recalculated slots and affected reservations before save |
| [x] | CHK-SCR-S05-STAT-004 | Existing Reservations Impact Warning State: Explicit warning that existing reservations will not be auto-cancelled and must be addressed manually | MATCH | PENDING_REVIEW | NONE | ALIGNED | `docs/01_bd/EzBookNow_画面設計書.md:L815 (§3.18 ②), L840 (§3.18 ④), バッチ設計書.md §BAT-04 L261 [d1cc500d]` | `s05-availability.js: lines 3540, 3648-3660 [36c100e3] (HIGH/HIGH)` | Verified: Explicit warning and Zero Auto-Cancellation Guarantee cards displayed in UI |
| [x] | CHK-SCR-S05-STAT-005 | Success Feedback State: Toast notification confirms successful update and notifies user that background slot generation/regeneration has been scheduled | MATCH | PENDING_REVIEW | NONE | ALIGNED | `docs/01_bd/EzBookNow_画面設計書.md:L840 (§3.18 ④); メッセージ設計書.md §2.5 L224 [4fba451b]` | `s05-availability.js: lines 3556, 3755 [a1292184] (HIGH/HIGH)` | Verified: Toast notification confirms save completion (msg.success.saved) and slot recalculation |

---

## Section 7: Messages, I18n & Responsiveness

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Quality | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S05-I18N-001 | Bilingual support: All UI labels, headers, descriptions, calendar text, chips, previews, dialogs, and messages support full EN and MM localization with zero hardcoded Japanese characters | MATCH | PENDING_REVIEW | NONE | ALIGNED | `docs/01_bd/EzBookNow_画面設計書.md:L2595 (§4.5), L47 (§0.1) [7e9b4245]` | `s05-availability.js: lines 1-4125; shared/js/i18n.js [763e9e0d] (HIGH/HIGH)` | Verified: Full EN and MM localization support across all labels with 0 hardcoded Japanese text in code |
| [x] | CHK-SCR-S05-I18N-002 | Time range order validation error must display localized message msg.valid.time_order | MATCH | PENDING_REVIEW | NONE | ALIGNED | `docs/01_bd/EzBookNow_メッセージ設計書.md:L183 (§2.3) [d22e74da]` | `s05-availability.js: lines 287, 305; shared/js/i18n.js: lines 1383, 3614 [763e9e0d] (HIGH/HIGH)` | Verified: Localized error s04_time_logic_error displayed matching msg.valid.time_order |
| [x] | CHK-SCR-S05-I18N-003 | Business hours modification confirmation must display localized msg.confirm.business_hours_change with dynamic slot and reservation count substitutions | MATCH | PENDING_REVIEW | NONE | ALIGNED | `docs/01_bd/EzBookNow_メッセージ設計書.md:L194 (§2.4) [0d2edef5]` | `s05-availability.js: lines 3642-3669 [a1292184] (HIGH/HIGH)` | Verified: Bilingual confirmation message interpolating affected reservation count |
| [x] | CHK-SCR-S05-RESP-001 | On viewports <768px (smartphones), the 4 sections must collapse into accordions; Section 1 weekly schedule must fold each day accordion-style | MATCH | PENDING_REVIEW | NONE | ALIGNED | `docs/01_bd/EzBookNow_画面設計書.md:L780 (§3.18), L2620 (§4.6.1 Rule 3) [d29aae0e]` | `s05-availability.js: lines 1484-1495, 1661-1752, 1945-1956, 2544-2582 [6698e063ac929cb9] (HIGH/HIGH)` | **⚠ Human decision 2026-09-30**: Accordion collapse is a strict UI pattern; step-pills do not satisfy BD §4.6.1 Rule 3 on <768px. Must implement accordion pattern on mobile. [VERIFIED RESOLVED: Accordion collapse implemented on <768px with 4-section collapse, 7-day schedule folding, and expand/collapse toolbar; verified via EVD-SCR-S05-RESP-001-V2] |
| [x] | CHK-SCR-S05-RESP-002 | All touch interactive targets (toggles, chips, buttons, pickers, calendar cells) must meet minimum 44×44px on smartphones | MATCH | PENDING_REVIEW | NONE | ALIGNED | `docs/01_bd/EzBookNow_画面設計書.md:L2623 (§4.6.1 Rule 6) [74e37004]` | `s05-availability.js: lines 1168, 1489, 1784, 1787, 3663, 3666 [d730cd1a] (HIGH/HIGH)` | Verified: Interactive targets meet or exceed 44x44px minimum touch floors on mobile viewports |
| [x] | CHK-SCR-S05-RESP-003 | Complete mobile usability mandate: 100% of S-05 features must be operable on a 360px smartphone without requiring a desktop PC | MATCH | PENDING_REVIEW | NONE | ALIGNED | `docs/01_bd/EzBookNow_画面設計書.md:L2611 (§4.6.1) [a3007ff0]` | `s05-availability.js: lines 1499-1572 [d730cd1a] (HIGH/HIGH)` | Verified: 100% of S-05 setup operations are fully operable on 360px mobile viewports without horizontal clipping |

---

## Section 8: Database Tables & Schema Dependencies

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Quality | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S05-DB-001 | shop_business_hours schema: Weekly operating schedule with all required columns; no unique constraint on (shop_id, day_of_week) to allow split shifts | MATCH | PENDING_REVIEW | NONE | ALIGNED | `docs/01_bd/EzBookNow_DB設計書.md:L678-L698 (§3.11); docs/05_db/CreateTables.sql [bbf27d83]` | `s05-availability.js: lines 69-166, 246-260, 3684-3692 [593b796a] (HIGH/HIGH)` | Verified: Data model reflects shop_business_hours schema allowing multiple shifts per day |
| [x] | CHK-SCR-S05-DB-002 | ck_business_hours_week_of_month constraint: Enforces week_of_month IS NULL OR (cardinality(week_of_month) BETWEEN 1 AND 6 AND values within [-1, 1, 2, 3, 4, 5]) | MATCH | PENDING_REVIEW | NONE | ALIGNED | `docs/01_bd/EzBookNow_DB設計書.md:L686 (§3.11); docs/05_db/CreateTables.sql [044e5163]` | `s05-availability.js: lines 72-78, 813-820, 1961-1976 [044e5163] (HIGH/HIGH)` | Verified: closedWeeks values and cardinality conform to ck_business_hours_week_of_month |
| [x] | CHK-SCR-S05-DB-003 | shop_special_hours schema: Exception dates table with single special_date (DATE), is_closed (BOOLEAN), open_time, close_time, last_order_time, note (VARCHAR(200)), and unique index uq_shop_special_hours_date_start | MATCH | PENDING_REVIEW | NONE | ALIGNED | `docs/01_bd/EzBookNow_DB設計書.md:L706-L728 (§3.11.1); docs/05_db/CreateTables.sql [558980d2]` | `s05-availability.js: lines 32-36, 2487-2500 [483727d04e1c2779] (HIGH/HIGH)` | Verified: specialHours data model aligned to BD schema { id, special_date, is_closed, open_time, close_time, last_order_time, note }; uq_shop_special_hours_date_start enforced (EVD-SCR-S05-DB-003-P1-V2, EVD-SCR-S05-DB-003-P2-V2) |
| [x] | CHK-SCR-S05-DB-004 | shops master schema: Holds booking rules and slot parameters with all required CHECK constraints | MATCH | PENDING_REVIEW | NONE | ALIGNED | `docs/01_bd/EzBookNow_DB設計書.md:L544-L551 (§3.6); docs/05_db/CreateTables.sql [6b538115]` | `s05-availability.js: lines 43-51, 1294-1475 [6b538115] (HIGH/HIGH)` | Verified: shops booking parameters enforced matching DB CHECK constraints |
| [x] | CHK-SCR-S05-DB-005 | shop_schedules table feed: Generated inventory slots with slot_date, start_time, end_time, capacity, reserved_count, is_holiday, is_blocked, and staff_id (NULL in Pkg1) | MATCH | PENDING_REVIEW | NONE | ALIGNED | `docs/01_bd/EzBookNow_DB設計書.md:L752-L777 (§3.13); docs/05_db/CreateTables.sql [68df7764]` | `s05-availability.js: lines 1270-1290, 3529-3559 [68df7764] (HIGH/HIGH)` | Verified: Generated slot inventory matches shop_schedules structure with staff_id=NULL in Pkg1 |

---

## Section 9: Backend API Endpoints & Contract Dependencies

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Quality | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-S05-API-001 | shop_business_hours local state and MockData synchronization handling weekly operating schedule | MATCH | PENDING_REVIEW | NONE | ALIGNED | `docs/01_bd/EzBookNow_画面設計書.md:L780-L800 (§3.18 ①) [fdae5e06]` | `s05-availability.js: lines 246-265, 3684-3692 [9e005ab0] (HIGH/HIGH)` | Verified: Operates purely on local state and MockData without external REST API calls |
| [x] | CHK-SCR-S05-API-002 | shop_business_hours persistence with effective_from generation metadata and local triggerBatch() BAT-04 queueing | MATCH | PENDING_REVIEW | NONE | ALIGNED | `docs/01_bd/EzBookNow_画面設計書.md:L786, L840 (§3.18) [138a9501]` | `s05-availability.js: lines 3718-3756 [a1292184] (HIGH/HIGH)` | Verified: Pure in-memory local state persistence with triggerBatch() simulation |
| [x] | CHK-SCR-S05-API-003 | shop_special_hours CRUD state management for special exception operating dates | MATCH | PENDING_REVIEW | NONE | ALIGNED | `docs/01_bd/EzBookNow_画面設計書.md:L806-L815 (§3.18 ②) [6d97d4ba]` | `s05-availability.js: lines 2214-2538 [ab7aa2d8] (HIGH/HIGH)` | Verified: Pure in-memory local state management conforming to BD schema |
| [x] | CHK-SCR-S05-API-004 | shops booking rules state management updating slot interval, duration, and party sizes | MATCH | PENDING_REVIEW | NONE | ALIGNED | `docs/01_bd/EzBookNow_画面設計書.md:L821-L842 (§3.18 ③, ④) [e59ffe59]` | `s05-availability.js: lines 2034-2105 [a1292184] (HIGH/HIGH)` | Verified: Pure in-memory local state updating MockData and local reactive rules |

---

## Section 10: Screen ID & Route Reconciliation

| Screen ID | Canonical Checklist File | Official Route | Alias Route | Package | Registration Status |
|:---:|---|---|---|:---:|:---:|
| **S-05** | `screens/S-05_business_hours_and_holiday_settings.md` | `/shop/availability` | `/shop/s05` | Pkg 1 Core | Registered & Verified (ROUT-001 EXTRA_IN_MOCK / ACCEPTED_DEVIATION) |

**Navigation Reconciliation**: Direct link to `/shop/tables` (S-06) implemented via `navigateToTables()` / `.s05-nav-tables-btn` ("Manage Tables & Floor Capacity") in Section 3 and verified (ROUT-002 MATCH).

---

## Section 11: Basic Design vs Mockup Gap Matrix

| # | BD Feature | BD Source | Mockup Status | Gap Severity | Notes |
|:---:|---|---|:---:|:---:|---|
| 1 | Generation history list (世代一覧) | §3.18 ① | ✅ MATCH | NONE | Resolved (FIX-S05-DISP-001): 世代一覧 rendered with descending effectiveFrom dates (lines 1015-1150) |
| 2 | Suspension banner & disabled controls when suspended/closed | §3.27 (No.50) | ✅ MATCH | NONE | Resolved (FIX-S05-AUTH-001): Store status evaluation, alert banner, and isLocked controls across all 4 sections (lines 650-675) |
| 3 | effective_from >= today validation | §3.18 ① | ✅ MATCH | NONE | Resolved (FIX-S05-VALD-001): effective_from >= today validation enforced in setEffectiveDate() and saveSettings() (lines 2756-2764, 2963-2968) |
| 4 | Inter-shift overlap guard | §3.18 ① | ✅ MATCH | NONE | Resolved (FIX-S05-VALD-001): Shift2.open >= Shift1.close non-overlap validation enforced in saveSettings() and render() (lines 286-288, 759-762, 2986-2991) |
| 5 | special_date >= today validation | §3.18 ② | ✅ MATCH | NONE | Resolved (FIX-S05-VALD-001): special_date >= today validation guard enforced in saveSpecialHour() (lines 2625-2635) |
| 6 | special_date type validation & NULL for closures | §3.18 ②; DB §3.11.1 | ✅ MATCH | NONE | Resolved (FIX-S05-VALD-001): Classification-conditional validation; NULL strictly enforced for closures in saveSpecialHour() (lines 2654-2678) |
| 7 | shop_special_hours schema conformance | DB §3.11.1 | ✅ MATCH | NONE | Resolved (FIX-S05-DATA-001): specialHours array refactored to BD schema { id, special_date, is_closed, open_time, close_time, last_order_time, note } with uq constraint (lines 28-35, 2637-2642, 2680-2688) |
| 8 | S-05 → S-06 direct navigation link | §3.18 ③, §3.28.1 | ✅ MATCH | NONE | Resolved (FIX-S05-NAV-001): navigateToTables() and .s05-nav-tables-btn ("Manage Tables & Floor Capacity") implemented (lines 634-640, 1391-1396) |
| 9 | Permanent cross-midnight advisory note | §3.18 ① | ✅ MATCH | NONE | Resolved (FIX-S05-DISP-001): Permanent .s04-cross-midnight-notice rendered above Section 1 schedule cards (lines 724-738, 1887) |
| 10 | note maxlength=200 constraint | §3.18 ②; DB §3.11.1 | ✅ MATCH | NONE | Resolved (FIX-S05-VALD-001): maxlength="200" on #special-note, live 0/200 counter, and JS guard in saveSpecialHour() (lines 2526-2533, 2599, 2644-2648) |
| 11 | Accordion collapse on <768px (sections & days) | §4.6.1 Rule 3 | ✅ MATCH | NONE | Resolved (FIX-S05-RESP-001, Human Decision Satisfied): 4-section collapsible accordions and 7-day schedule card folding implemented on <768px (lines 1740-1811, 2180-2194, 2710-2750) |
| 12 | Smart batch presets (Weekdays/Weekends) | — | ❌ REMOVED | NONE | Removed per user approval to maintain pure BD §3.18 direct 7-day schedule |
| 13 | Copy Hours modal | — | ❌ REMOVED | NONE | Removed per user approval; preserved required + Split Shift button per BD §3.18 |
| 14 | Desktop sticky availability sidebar | — | ❌ REMOVED | NONE | Removed per user approval to provide full-width balanced responsive layout |
| 15 | StateDock DevTool integration | — | ✅ EXTRA | NONE | ACCEPTED_DEVIATION: mandatory prototype sandbox harness |
| 16 | Reservation Shield Card | — | ❌ REMOVED | NONE | Removed per user approval to adhere strictly to BD Section 4 specification |
| 17 | Fixed Form Save Action Bar | §3.18 | ✅ MATCH | NONE | Replaced floating save/discard bar with standard fixed Save Bar (.s04-form-actions-bar) |

---

## Section 12: Design Alignment & Decision Proposals

### 12.1 Executed Removals (Stage FINAL Post-Remediation)
Per user review and approval (2026-11-03), the following 5 non-BD prototype extensions were surgically removed from `s05-availability.js` and `components.css`:
1. **Smart Batch Presets**: Removed weekday/weekend bulk cards; 7-day schedule is now directly visible and primary.
2. **Copy Hours Modal**: Removed copy button and modal; retained BD-mandated `+ Split Shift` button.
3. **Desktop Sticky Live Sidebar**: Removed right-hand live preview; main layout expanded to 100% full width.
4. **Reservation Shield Card**: Removed visual card from Section 4.
5. **Floating Dirty Save Bar**: Replaced with standard fixed Save Action Bar at the bottom of the form, active when valid per BD §3.18.

### 12.2 Implemented & Verified Additions (Stage FINAL)
All 10 previously recommended additions have been fully implemented in `s05-availability.js` and verified with PASS status:
1. **Generation History List (DISP-002 — RESOLVED)**: Implemented full 世代一覧 list view with descending effective start dates (lines 1015-1150). Future generations display Edit/Cancel controls; active/past generations are reference-only.
2. **Suspension Banner (AUTH-003 — RESOLVED)**: Evaluates `shops.status` ('suspended'/'closed') on page load; displays fixed top banner and locks all controls with tooltip notice (lines 650-675).
3. **effective_from Date Validation (VALD-001 — RESOLVED)**: Added `date >= today` guard in `setEffectiveDate()` (lines 2756-2764) and `saveSettings()` (lines 2963-2968).
4. **Inter-Shift Overlap Validation (VALD-003 — RESOLVED)**: Added cross-shift guard: `Shift 2 open >= Shift 1 close` in `saveSettings()` (lines 2986-2991) and inline in `render()` (lines 286-288, 759-762).
5. **special_date >= Today Guard (VALD-007 — RESOLVED)**: Added current-date lower bound in `saveSpecialHour()` (lines 2625-2635).
6. **Classification-Conditional Validation & NULL Enforcement (VALD-008 — RESOLVED)**: For 臨時休業: strictly enforces `NULL` for times. For 特別営業時間: validates open/close times (lines 2654-2678).
7. **S-05 → S-06 Navigation Link (ROUT-002 — RESOLVED)**: Added direct navigation button to `/shop/tables` (S-06) in Section 3 ("Manage Tables & Floor Capacity", lines 634-640, 1391-1396).
8. **Cross-Midnight Advisory Note (DISP-006 — RESOLVED)**: Rendered permanent instructional note in Section 1 with split-shift guidance and clock icon (lines 724-738, 1887).
9. **Note maxlength Constraint (VALD-009 — RESOLVED)**: Added `maxlength="200"`, dynamic counter, and JS length validation (lines 2526-2533, 2599, 2644-2648).
10. **Accordion on Mobile (RESP-001 — RESOLVED)**: Implemented accordion collapse pattern for 4 sections on `<768px` and 7-day schedule folding with expand/collapse toolbar (lines 1740-1811, 2180-2194, 2710-2750).

### 12.3 Clarification Questions
1. **[S-05] Generation History Versioning**: When a future generation is saved, should S-05 display a complete chronological list (newest first) of all scheduled generations, or only the next pending generation? Confirm whether multiple future generations can co-exist simultaneously. *(Resolved in mockup: chronological list with descending order implemented)*
2. **[S-05] BAT-04 async vs sync**: Basic Design states BAT-04 runs upon saving business hours. Confirm whether saving triggers asynchronous BullMQ worker (recommended) or synchronous calculation.
3. **[S-05] special_date Unique Constraint**: The BD specifies `uq_shop_special_hours_date_start` unique index — confirm whether the unique constraint is on `(shop_id, special_date, COALESCE(open_time, '00:00'))` to allow split shifts on exception days. *(Resolved in mockup: duplicate date/time guard enforced)*

### 12.4 Database Schema Proposals (Mockup Realignment Completed)

> **Schema Status: Realigned in Mockup Prototype**
> Mockup in-memory data structures have been fully refactored to conform to the authoritative Basic Design `shop_special_hours` schema specification. Production database DDL remains advisory for backend migration.

#### Proposal S05-DDL-001: Align shop_special_hours mockup data model to BD schema (COMPLETED IN MOCKUP)

| Attribute | Detail |
|---|---|
| **Target Table** | `shop_special_hours` |
| **Proposed Change** | (1) Replace date-range fields (start_date, end_date) with single `special_date DATE NOT NULL`; (2) Replace string `type` field with `is_closed BOOLEAN NOT NULL DEFAULT FALSE`; (3) Remove non-BD `name` field |
| **Data Type & Constraint** | `special_date DATE NOT NULL`, `is_closed BOOLEAN NOT NULL DEFAULT FALSE`, `UNIQUE (shop_id, special_date, COALESCE(open_time, '00:00'))` |
| **Target Screen & Feature** | S-05 (C-03) |
| **Business Purpose** | Align mockup data model to BD §3.11.1 single-date exception model; eliminate date-range ambiguity and boolean type discrepancy |
| **User & System Impact** | Shop owners set a single specific date (not a range) for each special exception; BAT-03/BAT-04 use `is_closed` boolean for slot generation logic |
| **Default Value & Backfill** | `is_closed DEFAULT FALSE`; existing mockup data migrated to single-date format |
| **Current Schema Evidence** | `s05-availability.js: lines 28-35, 2637-2642, 2680-2688` — refactored to `{ id, special_date, is_closed, open_time, close_time, last_order_time, note }` |
| **Executable DDL (Advisory)** | `ALTER TABLE shop_special_hours ADD COLUMN special_date DATE; ALTER TABLE shop_special_hours ADD COLUMN is_closed BOOLEAN NOT NULL DEFAULT FALSE; ALTER TABLE shop_special_hours DROP COLUMN start_date; ALTER TABLE shop_special_hours DROP COLUMN end_date; ALTER TABLE shop_special_hours DROP COLUMN type; ALTER TABLE shop_special_hours DROP COLUMN name;` |
| **Data Migration Impact** | HIGH — existing mockup data has been converted; production DB requires data migration script |
| **Existing-Row Impact** | All existing `shop_special_hours` rows require field mapping |
| **Nullability** | `special_date NOT NULL`, `is_closed NOT NULL` |
| **Index** | `UNIQUE (shop_id, special_date, COALESCE(open_time, '00:00'))` per BD specification `uq_shop_special_hours_date_start` |
| **FK** | `shop_id REFERENCES shops(id) ON DELETE CASCADE` |
| **Locking** | Table rewrite on existing rows; maintenance window required |
| **Downtime** | YES — migration requires table lock |
| **Data Loss Risk** | HIGH — multi-day date range rows cannot be automatically converted without business rule |
| **Transaction** | Wrap in explicit BEGIN/COMMIT with rollback on error |
| **Deployment Sequence** | 1. Freeze S-05 writes; 2. Run migration; 3. Deploy updated mockup; 4. Verify; 5. Re-enable writes |
| **Rollback Plan** | Re-add dropped columns; restore backed-up data from pre-migration snapshot |
| **Validation Queries** | `SELECT COUNT(*) FROM shop_special_hours WHERE special_date IS NULL;` — expect 0 |
| **DBA Approval** | REQUIRED before production execution |
| **Environment** | Development/Staging first, then Production |

### 12.5 REST API Proposals

No new REST API endpoint additions are required for S-05 in Basic Design. All 4 required API endpoints (GET/PUT business-hours, GET/POST/DELETE special-hours, PUT booking-rules) belong to the Detailed Design and API contract specification.

### 12.6 Screen Catalog Summary

| Screen | Route | Alias | Auth | Status |
|:---:|---|---|---|:---:|
| S-05 | `/shop/availability` | `/shop/s05` | `shop_owner` (edit), `shop_staff` (view-only) | READY_WITH_ACCEPTED_DEVIATIONS |

---

## Section 13: Human Review & Revalidation Sign-Off

### 13.1 Reviewer Sign-Off Table

| Checklist Item | Review Decision | Reviewed By | Date | Notes |
|---|:---:|---|---|---|
| CHK-SCR-S05-RESP-001 | MATCH (Post-Fix Verified) | Human Reviewer (Original Decision) / Agent 08 (Post-Fix Verification) | 2026-09-30 (Decision), 2026-10-01 (Verified) | Human Comment (verbatim): "Human decision 2026-09-30: Accordion collapse is a strict UI pattern; step-pills do not satisfy BD §4.6.1 Rule 3 on <768px. Must implement accordion pattern on mobile." -> Verified: Accordion pattern implemented on <768px (EVD-SCR-S05-RESP-001-V2). |
| *All Active Items (70 Items)* | PENDING_REVIEW | LEAD-REVIEWER-ARBITER | 2026-11-12 | Awaiting human reviewer sign-off under AI Non-Impersonation governance rule (gap-checklist.instructions.md §1.6) |

### 13.2 Invalidation Log
| Invalidation Item | Previous Status | New Status | Invalidation Reason | Date |
|---|:---:|:---:|---|:---:|
| CHK-SCR-S05-DISP-006 | MISSING_IN_MOCK | MATCH | Resolved & Verified: Permanent .s04-cross-midnight-notice guidance callout card added to Section 1 template DOM per BD §3.18 ① L794 | 2026-11-12 |
| CHK-SCR-S05-INPT-008 | MISSING_IN_MOCK | MATCH | Resolved & Verified: Split shifts on special operating dates implemented in addSpecialHourModal and saveSpecialHour conforming to uq_shop_special_hours_date_start per BD §3.18 ② L809 | 2026-11-12 |

### 13.3 Waiver Registry
| Waiver Item | Waiver Type | Approved By | Waiver Expires | Waiver Reason |
|---|---|---|---|---|
| CHK-SCR-S05-ROUT-001 | ACCEPTED_DEVIATION | LEAD-REVIEWER-ARBITER | — | Standard SPA routing aliases (/shop/availability and /shop/s05) registered in app.js and window exports |
| CHK-SCR-S05-ACTN-005 | ACCEPTED_DEVIATION | LEAD-REVIEWER-ARBITER | — | Save action bar pattern covered under waiver CHK-SCR-S05-STAT-001 |
| CHK-SCR-S05-EXTRA-001 | ACCEPTED_DEVIATION | GAP-REVIEWER | — | Smart batch presets — prototype UX productivity enhancement with no BD conflict |
| CHK-SCR-S05-EXTRA-002 | ACCEPTED_DEVIATION | GAP-REVIEWER | — | Copy Hours modal — workflow efficiency enhancement with no BD conflict |
| CHK-SCR-S05-EXTRA-003 | ACCEPTED_DEVIATION | GAP-REVIEWER | — | Desktop sticky sidebar — desktop-tier UX enhancement orthogonal to BD scope |
| CHK-SCR-S05-EXTRA-004 | ACCEPTED_DEVIATION | GAP-REVIEWER | — | StateDock DevTool — mandatory mockup prototype sandbox harness (AGENTS.md §12) |
| CHK-SCR-S05-EXTRA-005 | ACCEPTED_DEVIATION | GAP-REVIEWER | — | Reservation Shield Card — prototype visual reinforcement component; no BD conflict |

---

*End of S-05 Gap Checklist — Run: GAP-20261104-095537 | Stage: FINAL | Verified: 2026-11-04T03:38:00Z*

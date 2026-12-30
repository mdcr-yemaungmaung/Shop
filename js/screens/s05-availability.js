/* ============================================================
   EzBookNow Screen S-05 — Shop Availability & Operating Hours Screen
   Conforms strictly to Basic Design: Screen Design Specification §3.18 & §4.6.1 (Rule 3)
   Architecture:
     - Section 1: Regular Weekly Business Hours & Split Shifts (shop_business_hours)
       with Generation History List, Cross-Midnight guidance, and Week-of-Month recurring closures
     - Section 2: Interactive Month Calendar & Single-Date Exceptions (shop_special_hours)
     - Section 3: Slot Settings, Table Capacity Sync & Direct Navigation to Table Management
     - Section 4: Booking Acceptance Rules & Reservation Shield Protection
     - Mobile (<768px): Responsive accordion collapse pattern for 4 sections and 7-day schedule cards
     - Authentic SaaS Prototypes (Zero raw emojis, zero visible engineering IDs in UI body)
   Token-Only Styling: 100% Kinetic Glass Design Tokens (var(--color-*))
   ============================================================ */

const ScreenS04 = (() => {
  let list = [];

  // Active In-Memory Scenario & Role Tracking (DevTools / State Dock)
  let currentScenarioId = 'standard';
  let activeDemoStateId = 'standard';
  let simulatedRole = 'shop_owner';

  // Store Operational Status (CHK-SCR-S05-AUTH-003): 'active' | 'suspended' | 'closed'
  let storeStatus = 'active';

  // Active ScrollSpy / Tab Section: 'sec1' | 'sec2' | 'sec3' | 'sec4'
  let activeTab = 'sec1';

  // Section 2: Normalized shop_special_hours (CHK-SCR-S05-DB-003)
  // Schema: { id, special_date, is_closed, open_time, close_time, last_order_time, note }
  let editingExceptionId = null; // Track if editing existing exception in modal
  const defaultSpecialHours = [
    { id: 1, special_date: '2026-11-15', end_date: '2026-11-15', is_closed: true, open_time: null, close_time: null, last_order_time: null, note: 'Mid-Autumn Staff Training Holiday' },
    { id: 2, special_date: '2026-11-24', end_date: '2026-11-27', is_closed: true, open_time: null, close_time: null, last_order_time: null, note: 'Tazaungdaing Holiday Festival (4 Days)' },
    { id: 3, special_date: '2026-12-24', end_date: '2026-12-24', is_closed: false, open_time: '11:30', close_time: '14:30', last_order_time: '14:00', note: 'Christmas Eve Special Service (Split Shift)' },
    { id: 4, special_date: '2026-12-24', end_date: '2026-12-24', is_closed: false, open_time: '17:30', close_time: '22:00', last_order_time: '21:30', note: 'Christmas Eve Special Service (Split Shift)' },
    { id: 5, special_date: '2026-12-31', end_date: '2026-12-31', is_closed: false, open_time: '17:00', close_time: '02:00', last_order_time: '01:00', note: 'New Year Eve Countdown Dinner' }
  ];
  let specialHours = [];
  let specialHoursBranch = null;

  // Calendar View State for Section 2 (Defaults to current system date)
  let calendarYear = (typeof MockData !== 'undefined' && MockData.systemDate) ? parseInt(MockData.systemDate.split('-')[0], 10) : new Date().getFullYear();
  let calendarMonth = (typeof MockData !== 'undefined' && MockData.systemDate) ? (parseInt(MockData.systemDate.split('-')[1], 10) - 1) : new Date().getMonth();

  // Section 3: Slot settings
  let slotIntervalMin = 60;       // 30 or 60 min
  let defaultDurationMin = 90;     // 30 to 480 min

  // Section 4: Booking rules
  let bookingWindowDays = 60;      // 1 to 180 days (default 60)
  let bookingCutoffMin = 60;       // min before arrival (default 60)
  let minPartySize = 1;            // min guests
  let maxPartySize = 10;           // max guests

  // Effective Date Management (effective_from)
  let effectiveDateType = 'immediate'; // 'immediate' | 'specific'
  let effectiveDateVal = '2026-12-01';

  // Section 1 Generation History List (CHK-SCR-S05-DISP-002)
  // Ordered descending by effectiveFrom
  let pastGenerationsExpanded = true;
  let isEditingSchedule = false; // Track if currently in in-place schedule editor mode
  let editingRevisionId = null; // Track if currently editing a future revision
  let activeScheduleBackup = null; // Stash active schedule while editing revision
  let scheduleGenerations = [
    {
      id: 'gen-2026-12-01',
      effectiveFrom: '2026-12-01',
      status: 'scheduled',
      label: 'Winter Season Revision',
      version: 'v2.1',
      note: 'Adjusted weekend dinner operating hours',
      listData: [
        { day: 'monday', open: '11:00', close: '15:00', lastOrder: '14:30', isOpen: true, hasSecondShift: true, secondOpen: '17:00', secondClose: '22:00', secondLastOrder: '21:00', closureType: 'weekly', closedWeeks: [1, 2, 3, 4, 5] },
        { day: 'tuesday', open: '11:00', close: '15:00', lastOrder: '14:30', isOpen: true, hasSecondShift: true, secondOpen: '17:00', secondClose: '22:00', secondLastOrder: '21:00', closureType: 'weekly', closedWeeks: [1, 2, 3, 4, 5] },
        { day: 'wednesday', open: '11:00', close: '15:00', lastOrder: '14:30', isOpen: true, hasSecondShift: false, secondOpen: '17:00', secondClose: '22:00', secondLastOrder: '21:00', closureType: 'weekly', closedWeeks: [1, 2, 3, 4, 5] },
        { day: 'thursday', open: '11:00', close: '15:00', lastOrder: '14:30', isOpen: true, hasSecondShift: true, secondOpen: '17:00', secondClose: '22:00', secondLastOrder: '21:00', closureType: 'weekly', closedWeeks: [1, 2, 3, 4, 5] },
        { day: 'friday', open: '11:00', close: '15:00', lastOrder: '14:30', isOpen: true, hasSecondShift: true, secondOpen: '17:00', secondClose: '23:00', secondLastOrder: '22:00', closureType: 'weekly', closedWeeks: [1, 2, 3, 4, 5] },
        { day: 'saturday', open: '10:00', close: '23:30', lastOrder: '22:30', isOpen: true, hasSecondShift: false, secondOpen: '17:30', secondClose: '22:30', secondLastOrder: '21:30', closureType: 'weekly', closedWeeks: [1, 2, 3, 4, 5] },
        { day: 'sunday', open: '10:00', close: '23:00', lastOrder: '22:00', isOpen: true, hasSecondShift: false, secondOpen: '17:30', secondClose: '22:30', secondLastOrder: '21:30', closureType: 'weekly', closedWeeks: [1, 2, 3, 4, 5] }
      ],
      scheduleSnapshot: [
        { day: 'Mon', isOpen: true, hours: '11:00 – 22:00', lastOrder: '21:00', breakTime: '15:00 – 17:00' },
        { day: 'Tue', isOpen: true, hours: '11:00 – 22:00', lastOrder: '21:00', breakTime: '15:00 – 17:00' },
        { day: 'Wed', isOpen: true, hours: '11:00 – 22:00', lastOrder: '21:00', breakTime: '15:00 – 17:00' },
        { day: 'Thu', isOpen: true, hours: '11:00 – 22:00', lastOrder: '21:00', breakTime: '15:00 – 17:00' },
        { day: 'Fri', isOpen: true, hours: '11:00 – 23:00', lastOrder: '22:00', breakTime: '15:00 – 17:00' },
        { day: 'Sat', isOpen: true, hours: '10:00 – 23:30', lastOrder: '22:30', breakTime: 'None' },
        { day: 'Sun', isOpen: true, hours: '10:00 – 23:00', lastOrder: '22:00', breakTime: 'None' }
      ]
    },
    {
      id: 'gen-2026-10-01',
      effectiveFrom: '2026-10-01',
      status: 'active',
      label: 'Standard Operating Hours',
      version: 'v2.0',
      note: 'Current active business schedule',
      listData: [
        { day: 'monday', open: '11:00', close: '15:00', lastOrder: '14:30', isOpen: true, hasSecondShift: true, secondOpen: '17:00', secondClose: '22:00', secondLastOrder: '21:00', closureType: 'weekly', closedWeeks: [1, 2, 3, 4, 5] },
        { day: 'tuesday', open: '11:00', close: '15:00', lastOrder: '14:30', isOpen: true, hasSecondShift: true, secondOpen: '17:00', secondClose: '22:00', secondLastOrder: '21:00', closureType: 'weekly', closedWeeks: [1, 2, 3, 4, 5] },
        { day: 'wednesday', open: '11:00', close: '15:00', lastOrder: '14:30', isOpen: true, hasSecondShift: false, secondOpen: '17:00', secondClose: '22:00', secondLastOrder: '21:00', closureType: 'weekly', closedWeeks: [1, 2, 3, 4, 5] },
        { day: 'thursday', open: '11:00', close: '15:00', lastOrder: '14:30', isOpen: true, hasSecondShift: true, secondOpen: '17:00', secondClose: '22:00', secondLastOrder: '21:00', closureType: 'weekly', closedWeeks: [1, 2, 3, 4, 5] },
        { day: 'friday', open: '11:00', close: '15:00', lastOrder: '14:30', isOpen: true, hasSecondShift: true, secondOpen: '17:00', secondClose: '22:00', secondLastOrder: '21:00', closureType: 'weekly', closedWeeks: [1, 2, 3, 4, 5] },
        { day: 'saturday', open: '10:00', close: '23:00', lastOrder: '22:00', isOpen: true, hasSecondShift: false, secondOpen: '17:30', secondClose: '22:30', secondLastOrder: '21:30', closureType: 'weekly', closedWeeks: [1, 2, 3, 4, 5] },
        { day: 'sunday', open: '10:00', close: '23:00', lastOrder: '22:00', isOpen: true, hasSecondShift: false, secondOpen: '17:30', secondClose: '22:30', secondLastOrder: '21:30', closureType: 'weekly', closedWeeks: [1, 2, 3, 4, 5] }
      ],
      scheduleSnapshot: [
        { day: 'Mon', isOpen: true, hours: '11:00 – 22:00', lastOrder: '21:00', breakTime: '15:00 – 17:00' },
        { day: 'Tue', isOpen: true, hours: '11:00 – 22:00', lastOrder: '21:00', breakTime: '15:00 – 17:00' },
        { day: 'Wed', isOpen: true, hours: '11:00 – 22:00', lastOrder: '21:00', breakTime: '15:00 – 17:00' },
        { day: 'Thu', isOpen: true, hours: '11:00 – 22:00', lastOrder: '21:00', breakTime: '15:00 – 17:00' },
        { day: 'Fri', isOpen: true, hours: '11:00 – 22:00', lastOrder: '21:00', breakTime: '15:00 – 17:00' },
        { day: 'Sat', isOpen: true, hours: '10:00 – 23:00', lastOrder: '22:00', breakTime: 'None' },
        { day: 'Sun', isOpen: true, hours: '10:00 – 23:00', lastOrder: '22:00', breakTime: 'None' }
      ]
    },
    {
      id: 'gen-2026-06-01',
      effectiveFrom: '2026-06-01',
      status: 'archived',
      label: 'Summer Operating Hours',
      version: 'v1.2',
      note: 'Previous operating schedule (Wed Closed)',
      listData: [
        { day: 'monday', open: '11:30', close: '14:30', lastOrder: '14:00', isOpen: true, hasSecondShift: true, secondOpen: '17:00', secondClose: '21:30', secondLastOrder: '20:30', closureType: 'weekly', closedWeeks: [1, 2, 3, 4, 5] },
        { day: 'tuesday', open: '11:30', close: '14:30', lastOrder: '14:00', isOpen: true, hasSecondShift: true, secondOpen: '17:00', secondClose: '21:30', secondLastOrder: '20:30', closureType: 'weekly', closedWeeks: [1, 2, 3, 4, 5] },
        { day: 'wednesday', open: '11:30', close: '21:30', lastOrder: '20:30', isOpen: false, hasSecondShift: false, secondOpen: '17:00', secondClose: '21:30', secondLastOrder: '20:30', closureType: 'weekly', closedWeeks: [1, 2, 3, 4, 5] },
        { day: 'thursday', open: '11:30', close: '14:30', lastOrder: '14:00', isOpen: true, hasSecondShift: true, secondOpen: '17:00', secondClose: '21:30', secondLastOrder: '20:30', closureType: 'weekly', closedWeeks: [1, 2, 3, 4, 5] },
        { day: 'friday', open: '11:30', close: '14:30', lastOrder: '14:00', isOpen: true, hasSecondShift: true, secondOpen: '17:00', secondClose: '22:00', secondLastOrder: '21:00', closureType: 'weekly', closedWeeks: [1, 2, 3, 4, 5] },
        { day: 'saturday', open: '11:00', close: '22:30', lastOrder: '21:30', isOpen: true, hasSecondShift: false, secondOpen: '17:00', secondClose: '22:00', secondLastOrder: '21:00', closureType: 'weekly', closedWeeks: [1, 2, 3, 4, 5] },
        { day: 'sunday', open: '11:00', close: '22:00', lastOrder: '21:00', isOpen: true, hasSecondShift: false, secondOpen: '17:00', secondClose: '22:00', secondLastOrder: '21:00', closureType: 'weekly', closedWeeks: [1, 2, 3, 4, 5] }
      ],
      scheduleSnapshot: [
        { day: 'Mon', isOpen: true, hours: '11:30 – 21:30', lastOrder: '20:30', breakTime: '14:30 – 17:00' },
        { day: 'Tue', isOpen: true, hours: '11:30 – 21:30', lastOrder: '20:30', breakTime: '14:30 – 17:00' },
        { day: 'Wed', isOpen: false, hours: 'Closed', lastOrder: '—', breakTime: '—' },
        { day: 'Thu', isOpen: true, hours: '11:30 – 21:30', lastOrder: '20:30', breakTime: '14:30 – 17:00' },
        { day: 'Fri', isOpen: true, hours: '11:30 – 22:00', lastOrder: '21:00', breakTime: '14:30 – 17:00' },
        { day: 'Sat', isOpen: true, hours: '11:00 – 22:30', lastOrder: '21:30', breakTime: 'None' },
        { day: 'Sun', isOpen: true, hours: '11:00 – 22:00', lastOrder: '21:00', breakTime: 'None' }
      ]
    },
    {
      id: 'gen-2026-01-01',
      effectiveFrom: '2026-01-01',
      status: 'archived',
      label: 'Initial Store Setup',
      version: 'v1.0',
      note: 'Grand opening schedule (Sun Closed)',
      listData: [
        { day: 'monday', open: '12:00', close: '21:00', lastOrder: '20:00', isOpen: true, hasSecondShift: false, secondOpen: '17:00', secondClose: '21:00', secondLastOrder: '20:00', closureType: 'weekly', closedWeeks: [1, 2, 3, 4, 5] },
        { day: 'tuesday', open: '12:00', close: '21:00', lastOrder: '20:00', isOpen: true, hasSecondShift: false, secondOpen: '17:00', secondClose: '21:00', secondLastOrder: '20:00', closureType: 'weekly', closedWeeks: [1, 2, 3, 4, 5] },
        { day: 'wednesday', open: '12:00', close: '21:00', lastOrder: '20:00', isOpen: true, hasSecondShift: false, secondOpen: '17:00', secondClose: '21:00', secondLastOrder: '20:00', closureType: 'weekly', closedWeeks: [1, 2, 3, 4, 5] },
        { day: 'thursday', open: '12:00', close: '21:00', lastOrder: '20:00', isOpen: true, hasSecondShift: false, secondOpen: '17:00', secondClose: '21:00', secondLastOrder: '20:00', closureType: 'weekly', closedWeeks: [1, 2, 3, 4, 5] },
        { day: 'friday', open: '12:00', close: '22:00', lastOrder: '21:00', isOpen: true, hasSecondShift: false, secondOpen: '17:00', secondClose: '22:00', secondLastOrder: '21:00', closureType: 'weekly', closedWeeks: [1, 2, 3, 4, 5] },
        { day: 'saturday', open: '12:00', close: '22:00', lastOrder: '21:00', isOpen: true, hasSecondShift: false, secondOpen: '17:00', secondClose: '22:00', secondLastOrder: '21:00', closureType: 'weekly', closedWeeks: [1, 2, 3, 4, 5] },
        { day: 'sunday', open: '12:00', close: '21:00', lastOrder: '20:00', isOpen: false, hasSecondShift: false, secondOpen: '17:00', secondClose: '21:00', secondLastOrder: '20:00', closureType: 'weekly', closedWeeks: [1, 2, 3, 4, 5] }
      ],
      scheduleSnapshot: [
        { day: 'Mon', isOpen: true, hours: '12:00 – 21:00', lastOrder: '20:00', breakTime: 'None' },
        { day: 'Tue', isOpen: true, hours: '12:00 – 21:00', lastOrder: '20:00', breakTime: 'None' },
        { day: 'Wed', isOpen: true, hours: '12:00 – 21:00', lastOrder: '20:00', breakTime: 'None' },
        { day: 'Thu', isOpen: true, hours: '12:00 – 21:00', lastOrder: '20:00', breakTime: 'None' },
        { day: 'Fri', isOpen: true, hours: '12:00 – 22:00', lastOrder: '21:00', breakTime: 'None' },
        { day: 'Sat', isOpen: true, hours: '12:00 – 22:00', lastOrder: '21:00', breakTime: 'None' },
        { day: 'Sun', isOpen: false, hours: 'Closed', lastOrder: '—', breakTime: '—' }
      ]
    }
  ];

  // Smart Batching & Live Preview State
  let customizeIndividualDays = true;  // Auto-expanded by default for immediate discoverability
  let activeMobileDayIdx = 0;          // 0 = Monday for Mobile Day Tab Carousel
  let previewDayIndex = 0;             // 0 = Monday for Live 24h Timeline Simulation

  // Operational Batch Presets In-Memory State
  let batchWeekday = { open: '11:00', close: '22:00', lastOrder: '21:00' };
  let batchWeekend = { open: '10:00', close: '23:00', lastOrder: '22:00' };
  let batchCustomLO = { weekdays: false, weekends: false };

  // Responsive Accordion Expansion States (CHK-SCR-S05-RESP-001)
  let expandedSections = {
    sec1: true,
    sec2: true,
    sec3: true,
    sec4: true
  };

  // Mobile individual day accordion expansion map
  let expandedDays = {
    0: true,
    1: false,
    2: false,
    3: false,
    4: false,
    5: false,
    6: false
  };

  let initialized = false;
  let baselineSnapshot = null;

  // Helper: Return ISO date string for today (YYYY-MM-DD)
  function getTodayIso() {
    return MockData.getBusinessDate();
  }

  function syncSpecialHoursBranch() {
    const branchId = Components.getActiveBranchId();
    if (branchId === specialHoursBranch) return;
    const defaults = branchId === 'branch_main' ? defaultSpecialHours : [];
    try {
      const saved = JSON.parse(localStorage.getItem('s05_special_hours:' + branchId) || 'null');
      specialHours = Array.isArray(saved) ? saved : [...defaults];
    } catch (error) {
      specialHours = [...defaults];
    }
    specialHoursBranch = branchId;
    updateSavedSpecialHours();
  }

  function updateSavedSpecialHours() {
    if (!baselineSnapshot) return;
    const snapshot = JSON.parse(baselineSnapshot);
    snapshot.specialHours = specialHours;
    baselineSnapshot = JSON.stringify(snapshot);
  }

  function saveSpecialHoursList(next) {
    try {
      localStorage.setItem('s05_special_hours:' + specialHoursBranch, JSON.stringify(next));
    } catch (error) {
      showToast('error', I18n.t('s05_toast_val_err'), I18n.t('s05_exceptions_storage_error'));
      return false;
    }
    specialHours = next;
    updateSavedSpecialHours();
    return true;
  }

  function captureSnapshot() {
    return JSON.stringify({
      list: list.map(item => ({
        day: item.day,
        open: item.open,
        close: item.close,
        lastOrder: item.lastOrder,
        isOpen: item.isOpen,
        hasSecondShift: !!item.hasSecondShift,
        secondOpen: item.secondOpen,
        secondClose: item.secondClose,
        secondLastOrder: item.secondLastOrder,
        closedWeeks: item.closedWeeks ? [...item.closedWeeks] : []
      })),
      specialHours: specialHours.map(s => ({ ...s })),
      scheduleGenerations: scheduleGenerations.map(g => ({ ...g })),
      slotIntervalMin,
      defaultDurationMin,
      bookingWindowDays,
      bookingCutoffMin,
      minPartySize,
      maxPartySize,
      effectiveDateType,
      effectiveDateVal,
      storeStatus
    });
  }

  function initData() {
    if (initialized) return;
    const activeGen = scheduleGenerations.find(g => g.status === 'active') || scheduleGenerations[0];
    const baseHours = (activeGen && activeGen.listData) ? activeGen.listData : [
      { day: 'monday', open: '11:00', close: '15:00', lastOrder: '14:30', isOpen: true, hasSecondShift: true, secondOpen: '17:00', secondClose: '22:00', secondLastOrder: '21:00' },
      { day: 'tuesday', open: '11:00', close: '15:00', lastOrder: '14:30', isOpen: true, hasSecondShift: true, secondOpen: '17:00', secondClose: '22:00', secondLastOrder: '21:00' },
      { day: 'wednesday', open: '11:00', close: '15:00', lastOrder: '14:30', isOpen: true, hasSecondShift: false, secondOpen: '17:00', secondClose: '22:00', secondLastOrder: '21:00' },
      { day: 'thursday', open: '11:00', close: '15:00', lastOrder: '14:30', isOpen: true, hasSecondShift: true, secondOpen: '17:00', secondClose: '22:00', secondLastOrder: '21:00' },
      { day: 'friday', open: '11:00', close: '15:00', lastOrder: '14:30', isOpen: true, hasSecondShift: true, secondOpen: '17:00', secondClose: '23:00', secondLastOrder: '22:00' },
      { day: 'saturday', open: '10:00', close: '23:00', lastOrder: '22:00', isOpen: true, hasSecondShift: false, secondOpen: '17:30', secondClose: '22:30', secondLastOrder: '21:30' },
      { day: 'sunday', open: '10:00', close: '22:00', lastOrder: '21:00', isOpen: true, hasSecondShift: false, secondOpen: '17:30', secondClose: '22:30', secondLastOrder: '21:30' }
    ];

    list = baseHours.map((item, idx) => ({
      ...item,
      hasSecondShift: item.hasSecondShift ?? false,
      secondOpen: item.secondOpen || '17:00',
      secondClose: item.secondClose || '22:00',
      secondLastOrder: item.secondLastOrder || '21:00',
      closureType: item.isOpen ? 'weekly' : 'specific',
      closedWeeks: item.isOpen ? [1, 2, 3, 4, 5] : [2, 4]
    }));

    if (list[0]) {
      batchWeekday = { open: list[0].open || '11:00', close: list[0].close || '22:00', lastOrder: list[0].lastOrder || '21:00' };
    }
    if (list[5]) {
      batchWeekend = { open: list[5].open || '10:00', close: list[5].close || '23:00', lastOrder: list[5].lastOrder || '22:00' };
    }

    initialized = true;
    if (!baselineSnapshot) {
      baselineSnapshot = captureSnapshot();
    }
  }

  // Business hours time logic check & Shift 2 overlap check (CHK-SCR-S05-VALD-003)
  function validateHours() {
    for (let i = 0; i < list.length; i++) {
      const item = list[i];
      if (item.isOpen) {
        const isShift1Overnight = item.close <= '06:00' && item.open >= '12:00';
        if (item.open >= item.close && !isShift1Overnight) {
          return I18n.t('s04_time_logic_error');
        }
        if (item.lastOrder) {
          if (!isShift1Overnight) {
            if (item.lastOrder < item.open || item.lastOrder > item.close) {
              return `${I18n.t(item.day)}: Last Order must be within opening hours.`;
            }
          } else {
            const isValidLO = (item.lastOrder >= item.open && item.lastOrder <= '23:59') ||
                              (item.lastOrder >= '00:00' && item.lastOrder <= item.close);
            if (!isValidLO) {
              return `${I18n.t(item.day)}: Last Order must be within operating hours.`;
            }
          }
        }
        if (item.hasSecondShift) {
          const isShift2Overnight = item.secondClose <= '06:00' && item.secondOpen >= '12:00';
          if (item.secondOpen >= item.secondClose && !isShift2Overnight) {
            return I18n.t('s04_time_logic_error');
          }
          if (item.secondOpen < item.close && !isShift1Overnight) {
            return 'Shift 2 opening time must be after Shift 1 closing time.';
          }
          if (item.secondLastOrder) {
            if (!isShift2Overnight) {
              if (item.secondLastOrder < item.secondOpen || item.secondLastOrder > item.secondClose) {
                return `${I18n.t(item.day)} Shift 2: Last Order must be within opening hours.`;
              }
            } else {
              const isValidSecondLO = (item.secondLastOrder >= item.secondOpen && item.secondLastOrder <= '23:59') ||
                                      (item.secondLastOrder >= '00:00' && item.secondLastOrder <= item.secondClose);
              if (!isValidSecondLO) {
                return `${I18n.t(item.day)} Shift 2: Last Order must be within operating hours.`;
              }
            }
          }
        }
      }
    }
    return '';
  }

  // Duration & Last Order buffer calculation helper
  function calculateDurationInfo(open, close, lastOrder) {
    if (!open || !close) return null;
    const [oH, oM] = open.split(':').map(Number);
    const [cH, cM] = close.split(':').map(Number);
    let openMin = oH * 60 + oM;
    let closeMin = cH * 60 + cM;
    if (closeMin <= openMin) closeMin += 24 * 60;
    const totalMin = closeMin - openMin;
    const durH = Math.floor(totalMin / 60);
    const durM = totalMin % 60;
    const durationStr = durM > 0 ? `${durH}h ${durM}m` : `${durH}h`;

    let loBufferStr = '0m';
    let bufferMin = 0;
    if (lastOrder) {
      const [lH, lM] = lastOrder.split(':').map(Number);
      let loMin = lH * 60 + lM;
      if (loMin < openMin && closeMin > 24 * 60) loMin += 24 * 60;
      bufferMin = closeMin - loMin;
      if (bufferMin > 0) {
        const bH = Math.floor(bufferMin / 60);
        const bM = bufferMin % 60;
        loBufferStr = bH > 0 && bM > 0 ? `${bH}h ${bM}m` : (bH > 0 ? `${bH}h` : `${bM}m`);
      }
    }
    return { durationStr, loBufferStr, totalMin, bufferMin };
  }

  function checkIsDirty() {
    if (!baselineSnapshot) return false;
    return captureSnapshot() !== baselineSnapshot;
  }

  function discardChanges() {
    if (!baselineSnapshot) return;
    try {
      const snap = JSON.parse(baselineSnapshot);
      list = snap.list.map(item => ({
        ...item,
        closedWeeks: [...(item.closedWeeks || [])]
      }));
      specialHours = snap.specialHours.map(s => ({ ...s }));
      scheduleGenerations = (snap.scheduleGenerations || []).map(g => ({ ...g }));
      slotIntervalMin = snap.slotIntervalMin;
      defaultDurationMin = snap.defaultDurationMin;
      bookingWindowDays = snap.bookingWindowDays;
      bookingCutoffMin = snap.bookingCutoffMin;
      minPartySize = snap.minPartySize;
      maxPartySize = snap.maxPartySize;
      effectiveDateType = snap.effectiveDateType;
      effectiveDateVal = snap.effectiveDateVal;
      storeStatus = snap.storeStatus;
      render();
      showToast('info', I18n.t('s05_toast_changes_discarded'), I18n.t('s05_toast_changes_discarded_desc'));
    } catch (e) {
      console.error('Error discarding changes:', e);
    }
  }

  function updateFloatingSaveBar() {
    const isDirty = checkIsDirty();
    const auth = (Router && typeof Router.getAuth === 'function' ? Router.getAuth() : null) || { role: simulatedRole };
    const effectiveRole = auth?.role || simulatedRole;
    const isStaff = effectiveRole === 'shop_staff';
    const currentStoreStatus = (typeof MockData !== 'undefined' && MockData.currentShop && MockData.currentShop.status)
      ? MockData.currentShop.status
      : storeStatus;
    const isStoreLocked = currentStoreStatus === 'suspended' || currentStoreStatus === 'closed';
    const bar = document.querySelector('.s04-floating-save-bar');
    if (bar) {
      bar.classList.toggle('is-visible', isDirty && !isStaff && !isStoreLocked);
      const saveBtn = bar.querySelector('.s04-btn-save');
      const noticeText = bar.querySelector('.notice-text span:last-child');
      const errorMsg = validateHours();

      if (noticeText) {
        noticeText.innerHTML = errorMsg
          ? `<span style="color:var(--color-error); font-weight:700;">${errorMsg}</span>`
          : (I18n.t('s04_unsaved_changes'));
      }

      if (saveBtn) {
        const isDisabled = isStaff || isStoreLocked || !isDirty || !!errorMsg;
        saveBtn.disabled = isDisabled;
        if (isDisabled) {
          saveBtn.setAttribute('disabled', '');
        } else {
          saveBtn.removeAttribute('disabled');
        }
        if (errorMsg) {
          saveBtn.title = errorMsg;
        } else if (isStaff) {
          saveBtn.title = I18n.t('s04_readonly_owner_warning');
        } else if (isStoreLocked) {
          saveBtn.title = 'Modifications are locked while the store is suspended or closed.';
        } else {
          saveBtn.title = '';
        }
      }
    }
  }

  function updateSaveButton() {
    updateFloatingSaveBar();
  }

  function syncDayRowUI(idx) {
    const item = list[idx];
    if (!item) return;
    const duration = calculateDurationInfo(item.open, item.close, item.lastOrder);

    if (typeof Components !== 'undefined' && Components.setTimePickerValue) {
      Components.setTimePickerValue(`s04-day-${idx}-lo`, item.lastOrder || '21:00');
    }

    const chipsContainer = document.getElementById(`s04-day-buffer-chips-${idx}`);
    if (chipsContainer) {
      const chip30 = chipsContainer.querySelector('[data-buffer="30"]');
      const chip60 = chipsContainer.querySelector('[data-buffer="60"]');
      const is30 = duration && duration.bufferMin === 30;
      const is60 = duration && duration.bufferMin === 60;
      if (chip30) chip30.classList.toggle('is-active', is30);
      if (chip60) chip60.classList.toggle('is-active', is60);
    }
  }

  function applyDayBuffer(idx, bufferMin) {
    const item = list[idx];
    if (!item || !item.close) return;
    const [cH, cM] = item.close.split(':').map(Number);
    let closeMin = cH * 60 + cM;
    let loMin = closeMin - bufferMin;
    if (loMin < 0) loMin += 24 * 60;
    const lH = String(Math.floor(loMin / 60)).padStart(2, '0');
    const lM = String(loMin % 60).padStart(2, '0');
    item.lastOrder = `${lH}:${lM}`;
    syncDayRowUI(idx);
    updateSaveButton();
  }

  // Live calculation of next 3 calendar closure dates for a recurring day of week
  function calculateUpcomingClosureDates(dayOfWeekIndex, closedWeeks) {
    if (!closedWeeks || closedWeeks.length === 0) return [];
    const results = [];
    const todayIso = getTodayIso();
    const [tY, tM, tD] = todayIso.split('-').map(Number);
    const cursor = new Date(tY, tM - 1, tD);

    for (let dayOffset = 0; dayOffset < 120 && results.length < 3; dayOffset++) {
      const checkDate = new Date(cursor.getFullYear(), cursor.getMonth(), cursor.getDate() + dayOffset);
      const jsDay = checkDate.getDay();
      const dow = jsDay === 0 ? 6 : jsDay - 1;

      if (dow === dayOfWeekIndex) {
        const dateNum = checkDate.getDate();
        const weekOfMonth = Math.floor((dateNum - 1) / 7) + 1;
        const daysInCurrentMonth = new Date(checkDate.getFullYear(), checkDate.getMonth() + 1, 0).getDate();
        const isLastInMonth = (dateNum + 7) > daysInCurrentMonth;

        const isMatch = closedWeeks.includes(weekOfMonth) || (closedWeeks.includes(-1) && isLastInMonth);

        if (isMatch) {
          const monthStr = checkDate.toLocaleDateString('en-US', { month: 'short' });
          const dayName = checkDate.toLocaleDateString('en-US', { weekday: 'short' });
          results.push(`${monthStr} ${dateNum} (${dayName})`);
        }
      }
    }
    return results;
  }

  // Section 3: Direct Navigation Action to Table Management (CHK-SCR-S05-ROUT-002)
  function navigateToTables() {
    if (typeof Router !== 'undefined' && typeof Router.navigate === 'function') {
      Router.navigate('/shop/tables');
    } else {
      window.location.hash = '#/shop/tables';
    }
  }

  function render() {
    syncSpecialHoursBranch();
    initData();
    const auth = (Router && typeof Router.getAuth === 'function' ? Router.getAuth() : null) || { role: simulatedRole };
    const effectiveRole = auth?.role || simulatedRole;
    const isStaff = effectiveRole === 'shop_staff';

    // Store status evaluation (CHK-SCR-S05-AUTH-003)
    const currentStoreStatus = (typeof MockData !== 'undefined' && MockData.currentShop && MockData.currentShop.status)
      ? MockData.currentShop.status
      : storeStatus;
    const isSuspendedOrClosed = currentStoreStatus === 'suspended' || currentStoreStatus === 'closed';
    const isLocked = isStaff || isSuspendedOrClosed;
    const lockTooltip = isSuspendedOrClosed
      ? 'Modifications are locked while the store is suspended or closed.'
      : (isStaff ? (I18n.t('s04_readonly_owner_warning')) : '');

    // Prominent Top Alert Banner for Suspended/Closed store status
    const storeStatusBanner = isSuspendedOrClosed ? `
      <div class="p-3 mb-4 flex items-center justify-between gap-3 s05-store-status-banner" style="border-radius:var(--radius-md); font-weight:600; font-size:13px; border:1px solid ${currentStoreStatus === 'suspended' ? 'var(--color-warning)' : 'var(--color-error)'}; background:${currentStoreStatus === 'suspended' ? 'var(--color-warning-container)' : 'var(--color-error-container)'}; color:${currentStoreStatus === 'suspended' ? 'var(--color-on-warning-container)' : 'var(--color-on-error-container)'};">
        <div class="flex items-center gap-2">
          <span style="display:inline-flex;align-items:center;">
            ${currentStoreStatus === 'suspended' ? Components.icon('alertTriangle', 18) : Components.icon('alertOctagon', 18)}
          </span>
          <span>
            ${currentStoreStatus === 'suspended'
              ? (I18n.t('s05_store_suspended_banner'))
              : (I18n.t('s05_store_closed_banner'))}
          </span>
        </div>
        <span class="badge ${currentStoreStatus === 'suspended' ? 'badge--warning' : 'badge--error'}" style="text-transform:uppercase; font-size:11px; padding:2px 8px; font-weight:700;">
          ${currentStoreStatus}
        </span>
      </div>
    ` : '';

    const staffWarningBanner = (!isSuspendedOrClosed && isStaff) ? `
      <div class="p-3 mb-4 bg-error-container text-on-error-container flex items-center gap-2" style="border-radius:var(--radius-md); font-weight:600; font-size:13px; border:1px solid var(--color-error);">
        <span style="display:inline-flex;align-items:center;">${Components.icon('alertTriangle', 16)}</span>
        <span>${I18n.t('s04_readonly_owner_warning')}</span>
      </div>
    ` : '';

    // Business hours time logic check & Shift 2 overlap check (CHK-SCR-S05-VALD-003)
    const timeRangeErrorMsg = validateHours();
    const isDirty = checkIsDirty();
    const saveDisabledAttr = (isLocked || !isDirty || timeRangeErrorMsg) ? 'disabled' : '';

    // Step-Pills Navigation Bar (aligned with S-07 .s05-segmented-bar)
    const stepPillsHtml = `
      <div class="s04-step-pills-wrap">
        <div class="s05-segmented-bar" style="margin-bottom:0;" role="tablist">
          <button type="button" role="tab" class="s05-tab-btn ${activeTab === 'sec1' ? 'active' : ''}"
                  id="s04-tab-sec1" data-tab="sec1" aria-selected="${activeTab === 'sec1' ? 'true' : 'false'}"
                  onclick="ScreenS04.switchTab('sec1')">
            <span class="s05-tab-label s05-tab-label--full">${I18n.t('s04_sec1_title')}</span>
            <span class="s05-tab-label s05-tab-label--short">${I18n.t('s04_sec1_short')}</span>
          </button>
          <button type="button" role="tab" class="s05-tab-btn ${activeTab === 'sec2' ? 'active' : ''}"
                  id="s04-tab-sec2" data-tab="sec2" aria-selected="${activeTab === 'sec2' ? 'true' : 'false'}"
                  onclick="ScreenS04.switchTab('sec2')">
            <span class="s05-tab-label s05-tab-label--full">${I18n.t('s04_sec2_title')}</span>
            <span class="s05-tab-label s05-tab-label--short">${I18n.t('s04_sec2_short')}</span>
          </button>
          <button type="button" role="tab" class="s05-tab-btn ${activeTab === 'sec3' ? 'active' : ''}"
                  id="s04-tab-sec3" data-tab="sec3" aria-selected="${activeTab === 'sec3' ? 'true' : 'false'}"
                  onclick="ScreenS04.switchTab('sec3')">
            <span class="s05-tab-label s05-tab-label--full">${I18n.t('s04_sec3_title')}</span>
            <span class="s05-tab-label s05-tab-label--short">${I18n.t('s04_sec3_short')}</span>
          </button>
          <button type="button" role="tab" class="s05-tab-btn ${activeTab === 'sec4' ? 'active' : ''}"
                  id="s04-tab-sec4" data-tab="sec4" aria-selected="${activeTab === 'sec4' ? 'true' : 'false'}"
                  onclick="ScreenS04.switchTab('sec4')">
            <span class="s05-tab-label s05-tab-label--full">${I18n.t('s04_sec4_title')}</span>
            <span class="s05-tab-label s05-tab-label--short">${I18n.t('s04_sec4_short')}</span>
          </button>
        </div>
      </div>
    `;

    // Section 1 State: isEditingSchedule or editingRevisionId
    const isEditMode = isEditingSchedule || !!editingRevisionId;

    // View Mode: Active Standard Operating Hours Card & 7-Day Table
    const activeGen = scheduleGenerations.find(g => g.status === 'active') || {
      version: 'v2.0',
      label: 'Standard Operating Hours',
      effectiveFrom: '2026-10-01'
    };

    const weeklyTableRowsHtml = list.map((item, idx) => {
      const dayLabel = I18n.t(item.day) || item.day;
      const isOpen = item.isOpen;
      const statusBadge = isOpen
        ? `<span class="badge badge--success" style="font-size:11px; padding:2px 8px; font-weight:700;">${I18n.t('s05_open_label')}</span>`
        : `<span class="badge badge--neutral" style="font-size:11px; padding:2px 8px;">${I18n.t('s05_closed_label')}</span>`;

      const shift1Text = isOpen
        ? `<strong>${item.open} – ${item.close}</strong> <span style="color:var(--color-on-surface-variant); font-size:11.5px; margin-left:6px;">(Last Order: ${item.lastOrder || '—'})</span>`
        : `<span style="color:var(--color-on-surface-variant);">—</span>`;

      const shift2Text = (isOpen && item.hasSecondShift)
        ? `<strong>${item.secondOpen} – ${item.secondClose}</strong> <span style="color:var(--color-on-surface-variant); font-size:11.5px; margin-left:6px;">(Last Order: ${item.secondLastOrder || '—'})</span>`
        : `<span style="color:var(--color-on-surface-variant); font-size:12px;">${I18n.t('s05_none_label')}</span>`;

      return `
        <tr style="border-bottom:1px solid var(--color-outline-variant); transition:background 120ms ease;">
          <td style="padding:10px 14px; font-size:13px; font-weight:700; color:var(--color-on-surface);">${dayLabel}</td>
          <td style="padding:10px 14px;">${statusBadge}</td>
          <td style="padding:10px 14px; font-size:12.5px;">${shift1Text}</td>
          <td style="padding:10px 14px; font-size:12.5px;">${shift2Text}</td>
        </tr>
      `;
    }).join('');

    const activeScheduleSummaryCardHtml = `
      <div class="s05-active-schedule-card mb-4" style="background:var(--color-surface); border:1px solid var(--color-outline-variant); border-radius:var(--radius-lg, 12px); overflow:hidden; box-shadow:var(--shadow-sm);">
        <div style="padding:14px 18px; border-bottom:1px solid var(--color-outline-variant); display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px; background:var(--color-surface-container-low);">
          <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
            <span style="font-size:14.5px; font-weight:800; color:var(--color-on-surface); display:inline-flex; align-items:center; gap:8px;">
              ${Components.icon('clock', 16)}
              <span>${I18n.t('s05_current_hours_title')}</span>
            </span>
            <span class="badge badge--success" style="font-size:11px; padding:3px 8px; font-weight:700;">
              ${Components.icon('check', 11)} ${I18n.t('active')}
            </span>
            <span class="s05-version-chip">${activeGen.version || 'v2.0'}</span>
            <span style="font-size:12px; color:var(--color-on-surface-variant);">${activeGen.effectiveFrom}</span>
            <span class="badge badge--primary" style="font-size:11px; font-weight:600; padding:2px 8px;">${I18n.t('s05_days_count')}</span>
          </div>
          ${!isLocked ? `
            <button type="button" class="btn btn-primary btn-sm s05-btn-edit-active" onclick="ScreenS04.startEditingActiveSchedule()" style="font-size:12px; font-weight:700; padding:5px 14px; min-height:34px; display:inline-flex; align-items:center; gap:6px; box-shadow:var(--shadow-sm);" title="${I18n.t('s05_edit_hours_tooltip')}">
              ${Components.icon('edit', 13)}
              <span>${I18n.t('s05_edit_hours_btn')}</span>
            </button>
          ` : ''}
        </div>

        <div style="overflow-x:auto;">
          <table class="s05-snapshot-table" style="width:100%; border-collapse:collapse; text-align:left;">
            <thead>
              <tr style="border-bottom:1px solid var(--color-outline-variant); background:var(--color-surface); font-size:11.5px; color:var(--color-on-surface-variant); text-transform:uppercase; letter-spacing:0.04em;">
                <th style="padding:10px 14px; font-weight:700; width:140px;">${I18n.t('s05_col_day')}</th>
                <th style="padding:10px 14px; font-weight:700; width:110px;">${I18n.t('s05_col_status')}</th>
                <th style="padding:10px 14px; font-weight:700; width:calc((100% - 250px) / 2);">${I18n.t('s05_col_shift1')}</th>
                <th style="padding:10px 14px; font-weight:700; width:calc((100% - 250px) / 2);">${I18n.t('s05_col_shift2')}</th>
              </tr>
            </thead>
            <tbody>
              ${weeklyTableRowsHtml}
            </tbody>
          </table>
        </div>
      </div>
    `;

    // CHK-SCR-S05-DISP-006: Permanent Cross-Midnight Guidance Notice (BD §3.18 ① L794)
    const crossMidnightNoticeHtml = `
      <div class="s04-cross-midnight-notice">
        <span class="s04-cross-midnight-notice__icon">
          ${Components.icon('clock', 16)}
        </span>
        <div class="s04-cross-midnight-notice__content">
          <strong class="s04-cross-midnight-notice__title">${I18n.t('s05_cross_midnight_title')}:</strong>
          <span>${I18n.t('s05_cross_midnight_desc')}</span>
        </div>
      </div>
    `;

    // Edit Mode Workspace Header Banner
    const activeEditingGen = editingRevisionId ? scheduleGenerations.find(g => g.id === editingRevisionId) : null;
    const editingRevisionBannerHtml = isEditMode ? `
      <div class="s05-editing-revision-banner" id="s05-sticky-revision-banner">
        <div style="display:flex; align-items:center; gap:12px;">
          <span style="color:var(--color-primary); display:inline-flex; background:var(--color-surface); padding:8px; border-radius:50%; box-shadow:var(--shadow-sm); flex-shrink:0;">
            ${Components.icon('edit', 16)}
          </span>
          <div>
            <div style="font-weight:700; font-size:14px; color:var(--color-on-primary-container); display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
              <span>${activeEditingGen ? `Editing Scheduled Revision: <strong>${activeEditingGen.version} (${activeEditingGen.label})</strong>` : (effectiveDateType === 'specific' ? `Creating New Scheduled Revision Draft` : `Editing Active Operating Hours (Standard Schedule v2.0)`)}</span>
              <span class="badge badge--primary" style="font-size:10px; padding:2px 7px; font-weight:700;">${I18n.t('s05_edit_workspace')}</span>
            </div>
            <div style="font-size:12px; color:var(--color-on-surface-variant); margin-top:2px;">
              ${activeEditingGen ? `Effective Date: <strong>${activeEditingGen.effectiveFrom}</strong> • Changes apply to this future revision only.` : (effectiveDateType === 'specific' ? `Effective Date: <strong>${effectiveDateVal}</strong> • Will be saved as a new future revision.` : `Changes will take effect immediately upon saving.`)}
            </div>
          </div>
        </div>
        <div style="display:flex; align-items:center; gap:8px; flex-shrink:0;">
          <button type="button" class="btn btn-outline btn-sm" onclick="ScreenS04.cancelEditingSchedule()" style="font-size:12px; min-height:34px; background:var(--color-surface); font-weight:600;">
            ${Components.icon('arrowLeft', 13)} <span>${I18n.t('s05_back_to_overview')}</span>
          </button>
        </div>
      </div>
    ` : '';

    // Section 1: Weekly Schedule Cards Redesigned (Exact Match to Reference media_1792738131937_aeaf1005.png)
    const hourRows = list.map((item, idx) => {
      const dayLabel = I18n.t(item.day);

      let rowErrors = [];
      if (item.isOpen) {
        const isShift1Overnight = item.close <= '06:00' && item.open >= '12:00';
        if (item.open >= item.close && !isShift1Overnight) {
          rowErrors.push(I18n.t('s04_row_error_open_close'));
        }
        if (item.lastOrder && !isShift1Overnight && (item.lastOrder < item.open || item.lastOrder > item.close)) {
          rowErrors.push(I18n.t('s04_row_error_lo'));
        }
        if (item.hasSecondShift) {
          const isShift2Overnight = item.secondClose <= '06:00' && item.secondOpen >= '12:00';
          if (item.secondOpen >= item.secondClose && !isShift2Overnight) {
            rowErrors.push(I18n.t('s04_row_error_shift2'));
          }
          if (item.secondLastOrder && !isShift2Overnight && (item.secondLastOrder < item.secondOpen || item.secondLastOrder > item.secondClose)) {
            rowErrors.push(I18n.t('s04_row_error_shift2_lo'));
          }
          if (item.secondOpen < item.close && !isShift1Overnight) {
            rowErrors.push('Shift 2 opening time must be after Shift 1 closing time.');
          }
        }
      }
      const hasRowError = rowErrors.length > 0;
      const upcomingClosureDates = !item.isOpen ? calculateUpcomingClosureDates(idx, item.closedWeeks || [1, 2, 3, 4, 5]) : [];

      return `
        <div class="s05-day-card s04-day-card ${!item.isOpen ? 'is-closed' : ''} ${hasRowError ? 'has-error' : ''}" data-day-index="${idx}">
          <!-- Shift 1 Primary Row -->
          <div class="s05-day-row s05-shift-1-row">
            <!-- Col 1: Day Name & Toggle -->
            <div class="s05-col-day">
              <span class="s05-day-name">${dayLabel}</span>
              <label class="toggle s05-day-toggle" title="${isLocked ? lockTooltip : 'Toggle Operating Day'}">
                <input type="checkbox" ${item.isOpen ? 'checked' : ''} ${isLocked ? 'disabled' : ''} onchange="ScreenS04.toggleDay('${item.day}')">
                <span class="toggle__slider"></span>
              </label>
              <span class="s05-toggle-status-text ${item.isOpen ? 'is-open' : 'is-closed'}">
                ${item.isOpen ? (I18n.t('open')) : (I18n.t('closed'))}
              </span>
            </div>

            ${item.isOpen ? `
              <!-- Col 2: Shift 1 Controls -->
              <div class="s05-col-shift-controls">
                <span class="s05-shift-label">Shift 1:</span>
                <div class="s05-time-pair">
                  ${Components.timePicker({
                    id: `s04-day-${idx}-open`,
                    value: item.open,
                    disabled: isLocked,
                    className: 's05-time-clean',
                    onChange: `ScreenS04.updateTime(${idx}, 'open', value)`
                  })}
                  <span class="s05-time-sep">–</span>
                  ${Components.timePicker({
                    id: `s04-day-${idx}-close`,
                    value: item.close,
                    disabled: isLocked,
                    className: 's05-time-clean',
                    onChange: `ScreenS04.updateTime(${idx}, 'close', value)`
                  })}
                </div>

                <div class="s05-lo-box-wrap">
                  <span class="s05-lo-label">Last Order:</span>
                  ${Components.timePicker({
                    id: `s04-day-${idx}-lo`,
                    value: item.lastOrder,
                    disabled: isLocked,
                    className: 's05-lo-pill',
                    onChange: `ScreenS04.updateTime(${idx}, 'lastOrder', value)`
                  })}
                </div>
              </div>

              <!-- Col 3: Actions -->
              ${!isLocked ? `
                <div class="s05-col-actions">
                  ${item.hasSecondShift ? `
                    <span class="s05-shift-count-text">2 Shifts</span>
                  ` : `
                    <button type="button" class="btn btn-ghost btn-sm s05-split-btn" onclick="ScreenS04.toggleSecondShift(${idx})" title="${I18n.t('s05_add_split_shift_title')}">
                      ${Components.icon('plus', 13)} <span>+ Split Shift</span>
                    </button>
                  `}
                </div>
              ` : ''}
            ` : `
              <!-- Closed Day Summary Banner & Week-of-Month Recurring Controls (BD §3.18) -->
              <div class="s05-closed-banner flex flex-col gap-2" style="width:100%;">
                <div class="flex items-center justify-between gap-3 flex-wrap">
                  <div class="flex items-center gap-3">
                    <span class="s05-closed-badge">
                      ${Components.icon('calendar', 13)} ${item.closureType === 'specific' ? (I18n.t('s04_recurring_monthly_closure')) : (I18n.t('s04_regular_closure'))}
                    </span>
                    ${upcomingClosureDates.length > 0 ? `
                      <span class="s05-closed-next" style="font-size:11.5px; color:var(--color-on-surface-variant);">${I18n.t('s04_next_prefix')} <strong>${upcomingClosureDates[0]}</strong></span>
                    ` : ''}
                  </div>
                  ${!isLocked ? `
                    <div class="flex items-center gap-3" style="font-size:12px; font-weight:600;">
                      <label class="flex items-center gap-1.5" style="cursor:pointer;">
                        <input type="radio" name="closure-type-${idx}" value="weekly" ${(!item.closureType || item.closureType === 'weekly') ? 'checked' : ''} onchange="ScreenS04.setClosureType(${idx}, 'weekly')">
                        <span>${I18n.t('s04_closure_every_week')}</span>
                      </label>
                      <label class="flex items-center gap-1.5" style="cursor:pointer;">
                        <input type="radio" name="closure-type-${idx}" value="specific" ${item.closureType === 'specific' ? 'checked' : ''} onchange="ScreenS04.setClosureType(${idx}, 'specific')">
                        <span>${I18n.t('s04_closure_specific_weeks')}</span>
                      </label>
                    </div>
                  ` : ''}
                </div>

                ${item.closureType === 'specific' ? `
                  <div class="flex items-center gap-1.5 flex-wrap pt-2" style="border-top:1px dashed var(--color-outline-variant);">
                    <span style="font-size:11px; font-weight:700; color:var(--color-on-surface-variant); margin-right:4px;">${I18n.t('s04_closed_weeks_label')}</span>
                    ${[
                      { num: 1, label: I18n.t('s04_week_chip_1') },
                      { num: 2, label: I18n.t('s04_week_chip_2') },
                      { num: 3, label: I18n.t('s04_week_chip_3') },
                      { num: 4, label: I18n.t('s04_week_chip_4') },
                      { num: 5, label: I18n.t('s04_week_chip_5') },
                      { num: -1, label: I18n.t('s04_week_chip_last') }
                    ].map(w => {
                      const isSel = (item.closedWeeks || []).includes(w.num);
                      return `
                        <button type="button" class="btn btn-sm ${isSel ? 'btn-primary' : 'btn-ghost'}"
                                onclick="ScreenS04.toggleClosedWeek(${idx}, ${w.num})"
                                ${isLocked ? 'disabled' : ''}
                                style="font-size:11px; padding:2px 10px; min-height:28px; border-radius:var(--radius-full); ${isSel ? 'font-weight:700;' : ''}">
                          ${w.label}
                        </button>
                      `;
                    }).join('')}
                    ${!isLocked ? `
                      <button type="button" class="btn btn-secondary btn-sm" onclick="ScreenS04.setBiWeekly(${idx})" style="font-size:10.5px; padding:2px 10px; min-height:28px; margin-left:6px; border-radius:var(--radius-full);">
                        ${I18n.t('s04_biweekly_btn')}
                      </button>
                    ` : ''}
                    ${upcomingClosureDates.length > 1 ? `
                      <span style="font-size:11px; color:var(--color-on-surface-variant); margin-left:8px;">Upcoming: ${upcomingClosureDates.slice(0, 3).join(', ')}</span>
                    ` : ''}
                  </div>
                ` : ''}
              </div>
            `}
          </div>

          <!-- Shift 2 Secondary Row (when hasSecondShift is true) -->
          ${item.isOpen && item.hasSecondShift ? `
            <div class="s05-day-row s05-shift-2-row">
              <!-- Col 1: Shift 2 Lead Indicator -->
              <div class="s05-col-day s05-col-shift2-lead">
                <span class="s05-shift2-bar"></span>
              </div>

              <!-- Col 2: Shift 2 Controls (perfectly aligned with Shift 1) -->
              <div class="s05-col-shift-controls">
                <span class="s05-shift-label">Shift 2:</span>
                <div class="s05-time-pair">
                  ${Components.timePicker({
                    id: `s04-day-${idx}-second-open`,
                    value: item.secondOpen,
                    disabled: isLocked,
                    className: 's05-time-clean',
                    onChange: `ScreenS04.updateSecondTime(${idx}, 'secondOpen', value)`
                  })}
                  <span class="s05-time-sep">–</span>
                  ${Components.timePicker({
                    id: `s04-day-${idx}-second-close`,
                    value: item.secondClose,
                    disabled: isLocked,
                    className: 's05-time-clean',
                    onChange: `ScreenS04.updateSecondTime(${idx}, 'secondClose', value)`
                  })}
                </div>

                <div class="s05-lo-box-wrap">
                  <span class="s05-lo-label">Last Order:</span>
                  ${Components.timePicker({
                    id: `s04-day-${idx}-second-lo`,
                    value: item.secondLastOrder,
                    disabled: isLocked,
                    className: 's05-lo-pill',
                    onChange: `ScreenS04.updateSecondTime(${idx}, 'secondLastOrder', value)`
                  })}
                </div>
              </div>

              <!-- Col 3: Remove Shift 2 Action -->
              ${!isLocked ? `
                <div class="s05-col-actions">
                  <button type="button" class="btn btn-ghost btn-sm s05-remove-shift-btn" onclick="ScreenS04.toggleSecondShift(${idx})" title="${I18n.t('s05_remove_shift2_title')}">
                    ${Components.icon('trash', 13)} <span>${I18n.t('s04_remove_shift2')}</span>
                  </button>
                </div>
              ` : ''}
            </div>
          ` : ''}

          <!-- Row Error Message if any -->
          ${hasRowError ? `
            <div class="s05-row-error-banner" style="font-size:12px; color:var(--color-error); font-weight:600; padding:4px 8px; background:var(--color-error-container); border-radius:var(--radius-xs); display:inline-flex; align-items:center; gap:6px;">
              ${Components.icon('alertCircle', 13)}
              <span>${rowErrors.join(' ')}</span>
            </div>
          ` : ''}
        </div>
      `;
    }).join('');

        // Schedule Revision Timeline Card (Clean Standalone)
    const effectiveDateCardHtml = `
      <div class="s05-revision-timeline-card mb-4 ${pastGenerationsExpanded ? 'is-expanded' : ''}" style="background:var(--color-surface); border:1px solid var(--color-outline-variant); border-radius:var(--radius-lg, 12px); overflow:hidden; box-shadow:var(--shadow-sm);">
          <div class="s05-archive-header-wrap">
            <button type="button" class="s05-archive-trigger" onclick="ScreenS04.togglePastGenerations()" aria-expanded="${pastGenerationsExpanded}">
              <span style="display:inline-flex; align-items:center; gap:8px;">
                ${Components.icon('history', 15)}
                <span>${I18n.t('s05_schedule_revision_history')}</span>
                <span class="badge badge--neutral" style="font-size:10.5px; padding:2px 7px;">${scheduleGenerations.length} Records</span>
              </span>
              <span class="s05-chevron-icon-wrap" style="color:var(--color-on-surface-variant); display:inline-flex; align-items:center; margin-left:6px;">
                ${Components.icon(pastGenerationsExpanded ? 'chevronDown' : 'chevronRight', 16)}
              </span>
            </button>
            ${!isLocked ? `
              <button type="button" class="btn btn-primary btn-sm s05-btn-add-revision" onclick="ScreenS04.promptCreateScheduleRevision()" style="font-size:12px; font-weight:700; padding:5px 14px; min-height:34px; display:inline-flex; align-items:center; gap:6px; box-shadow:var(--shadow-sm); flex-shrink:0;" title="${I18n.t('s05_create_revision_title')}">
                ${Components.icon('plus', 13)}
                <span>${I18n.t('s05_add_new_revision')}</span>
              </button>
            ` : ''}
          </div>

          <div class="s05-archive-list" style="display:${pastGenerationsExpanded ? 'flex' : 'none'}; flex-direction:column;">
            ${scheduleGenerations.map(gen => {
              const isScheduled = gen.status === 'scheduled';
              const isActive = gen.status === 'active';
              const isBeingEdited = editingRevisionId === gen.id;
              const statusBadge = isScheduled
                ? `<span class="badge badge--primary" style="font-size:10.5px; padding:2px 7px;">${I18n.t('s05_status_scheduled')}</span>`
                : (isActive
                  ? `<span class="badge badge--success" style="font-size:10.5px; padding:2px 7px;">${I18n.t('s05_status_active')}</span>`
                  : `<span class="badge badge--neutral" style="font-size:10.5px; padding:2px 7px;">${I18n.t('s05_archived_badge')}</span>`);

              return `
                <div class="s05-archive-row ${isBeingEdited ? 'is-editing' : ''}">
                  <!-- 1. Date & Status -->
                  <div class="s05-archive-meta">
                    <span class="tabular-nums font-bold" style="font-size:12.5px; color:var(--color-primary); min-width:80px;">${gen.effectiveFrom}</span>
                    ${statusBadge}
                  </div>

                  <!-- 2. Name & Version (Line 1: Name, Line 2: Version) -->
                  <div class="s05-archive-info">
                    <span class="s05-archive-title">${gen.label}</span>
                    <span class="s05-version-chip">${gen.version}</span>
                  </div>

                  <!-- 3. Action Buttons -->
                  <div class="s05-archive-actions">
                    <!-- 1. View Snapshot Button -->
                    <button type="button" class="btn btn-outline btn-sm" onclick="ScreenS04.openRevisionSnapshotModal('${gen.id}')" title="${I18n.t('s05_view_snapshot_title')}">
                      ${Components.icon('eye', 13)} <span>${I18n.t('s05_view_btn')}</span>
                    </button>

                    <!-- 2. Edit / Reschedule Action -->
                    ${!isLocked ? (
                      isBeingEdited ? `
                        <span class="badge badge--primary s05-editing-badge" style="font-size:11px; padding:4px 10px; min-height:30px; display:inline-flex; align-items:center; gap:5px; font-weight:700; background:var(--color-primary); color:var(--color-on-primary);">
                          ${Components.icon('edit', 12)} <span>${I18n.t('s05_currently_editing')}</span>
                        </span>
                      ` : (
                        isScheduled ? `
                          <button type="button" class="btn btn-outline btn-sm" onclick="ScreenS04.promptRescheduleGeneration('${gen.id}')" style="color:var(--color-primary);" title="${I18n.t('s05_reschedule_date_title')}">
                            ${Components.icon('calendar', 12)} <span>${I18n.t('s05_reschedule_btn')}</span>
                          </button>
                          <button type="button" class="btn btn-outline btn-sm" onclick="ScreenS04.editGeneration('${gen.id}')" title="${I18n.t('s05_edit_revision_title')}">
                            ${Components.icon('edit', 12)} <span>${I18n.t('edit')}</span>
                          </button>
                        ` : (
                          isActive ? `
                            <button type="button" class="btn btn-outline btn-sm" onclick="ScreenS04.editActiveGeneration()" title="${I18n.t('s05_edit_active_title')}">
                              ${Components.icon('edit', 12)} <span>${I18n.t('edit')}</span>
                            </button>
                          ` : `
                            <button type="button" class="btn btn-outline btn-sm" onclick="ScreenS04.promptScheduleUpcoming('${gen.id}')" style="color:var(--color-primary);" title="${I18n.t('s05_reschedule_archived_title')}">
                              ${Components.icon('calendar', 12)} <span>${I18n.t('s05_reschedule_btn')}</span>
                            </button>
                            <button type="button" class="btn btn-outline btn-sm" onclick="ScreenS04.cloneGeneration('${gen.id}')" title="${I18n.t('s05_edit_hours_title')}">
                              ${Components.icon('edit', 12)} <span>${I18n.t('edit')}</span>
                            </button>
                          `
                        )
                      )
                    ) : ''}

                    <!-- 3. Active / Set Active Action -->
                    ${isActive ? `
                      <span class="badge badge--success">
                        ${Components.icon('check', 12)} ${I18n.t('s05_active_badge')}
                      </span>
                    ` : (
                      !isLocked ? `
                        <button type="button" class="btn btn-outline btn-sm" onclick="ScreenS04.promptActivateGeneration('${gen.id}')" style="color:var(--color-primary); font-weight:600;" title="${I18n.t('s05_activate_schedule_title')}">
                          ${Components.icon('checkCircle', 13)} <span>${I18n.t('s05_activate_btn')}</span>
                        </button>
                      ` : ''
                    )}

                    <!-- 4. Remove / Delete Action -->
                    ${!isLocked ? (
                      isActive ? `
                        <button type="button" class="btn btn-outline btn-sm" disabled style="opacity:0.35; cursor:not-allowed;" title="${I18n.t('s05_active_cannot_remove_title')}">
                          ${Components.icon('trash', 13)} <span>${I18n.t('s07_remove')}</span>
                        </button>
                      ` : `
                        <button type="button" class="btn btn-outline btn-sm btn-remove" onclick="ScreenS04.promptDeleteGeneration('${gen.id}')" title="${I18n.t('s05_remove_record_title')}">
                          ${Components.icon('trash', 13)} <span>${I18n.t('s07_remove')}</span>
                        </button>
                      `
                    ) : ''}
                  </div>
                </div>
              `;
            }).join('')}
          </div>
      </div>
    `;
    // Section 2: Interactive Month Calendar (shop_special_hours)
    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    const currentMonthTitle = `${monthNames[calendarMonth]} ${calendarYear}`;
    const todayIso = getTodayIso();

    const firstDayIndex = new Date(calendarYear, calendarMonth, 1).getDay();
    const startOffset = firstDayIndex === 0 ? 6 : firstDayIndex - 1;
    const daysInMonth = new Date(calendarYear, calendarMonth + 1, 0).getDate();
    const prevMonthDays = new Date(calendarYear, calendarMonth, 0).getDate();

    let calendarCells = [];

    // Preceding month trailing days
    for (let i = startOffset - 1; i >= 0; i--) {
      calendarCells.push(`
        <div class="s04-calendar-cell is-other-month">
          <span class="s04-cal-day-num" style="font-size:11px; font-weight:600;">${prevMonthDays - i}</span>
        </div>
      `);
    }

    // Current month days
    for (let d = 1; d <= daysInMonth; d++) {
      const dayDate = new Date(calendarYear, calendarMonth, d);
      const dateString = `${calendarYear}-${String(calendarMonth + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const isToday = dateString === todayIso;
      const isPast = dateString < todayIso;

      const jsDay = dayDate.getDay();
      const dow = jsDay === 0 ? 6 : jsDay - 1;
      const dayConfig = list[dow];
      const weekOfMonth = Math.floor((d - 1) / 7) + 1;
      const isLastInMonth = (d + 7) > daysInMonth;

      let isRegularClosed = false;
      let recurringClosureLabel = 'Closed';
      let recurringClosureTooltip = 'Regular Weekly Store Closure';

      if (dayConfig && !dayConfig.isOpen) {
        if (dayConfig.closureType === 'specific') {
          const closedWeeks = dayConfig.closedWeeks || [];
          const isWeekMatched = closedWeeks.includes(weekOfMonth) || (closedWeeks.includes(-1) && isLastInMonth);
          if (isWeekMatched) {
            isRegularClosed = true;
            const weekLabels = { 1: '1st', 2: '2nd', 3: '3rd', 4: '4th', 5: '5th' };
            const wLabel = isLastInMonth && closedWeeks.includes(-1) && !closedWeeks.includes(weekOfMonth) ? 'Last' : (weekLabels[weekOfMonth] || `${weekOfMonth}th`);
            const dowShort = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][dow];
            recurringClosureLabel = `Closed (${wLabel} ${dowShort})`;
            recurringClosureTooltip = `Recurring Monthly Closure: ${wLabel} ${dowShort} of month`;
          }
        } else {
          isRegularClosed = true;
          recurringClosureLabel = 'Closed';
          recurringClosureTooltip = 'Regular Weekly Store Closure';
        }
      }

      // Match single special_date or multi-day date range (CHK-SCR-S05-DB-003, CHK-SCR-S05-INPT-008)
      const matchedSpecials = specialHours.filter(h => {
        const endDate = h.end_date || h.special_date;
        return dateString >= h.special_date && dateString <= endDate;
      });
      const matchedSpecial = matchedSpecials[0];

      let cellClasses = [];
      if (isToday) cellClasses.push('is-today');
      if (isPast) cellClasses.push('is-past');

      let badgeHtml = '';
      let dotHtml = '';
      let cellTitle = dateString;

      if (matchedSpecial) {
        if (matchedSpecial.is_closed) {
          cellClasses.push('is-holiday');
          const isRange = matchedSpecial.end_date && matchedSpecial.end_date !== matchedSpecial.special_date;
          const badgeText = matchedSpecial.note || (isRange ? 'Holiday Range' : 'Temporary Closure');
          badgeHtml = `<span class="s04-calendar-badge badge--error" title="${matchedSpecial.note}">${badgeText}</span>`;
          dotHtml = `<span class="s04-calendar-dot s04-calendar-dot--holiday" title="${matchedSpecial.note}"></span>`;
          cellTitle = `${dateString}: ${matchedSpecial.note} (Temporary Closure)`;
        } else {
          cellClasses.push('is-special');
          const hasMultipleShifts = matchedSpecials.length > 1;
          const badgeText = hasMultipleShifts ? 'Split Shift' : `${matchedSpecial.open_time}-${matchedSpecial.close_time}`;
          badgeHtml = `<span class="s04-calendar-badge badge--accent" title="${matchedSpecial.note}">${badgeText}</span>`;
          dotHtml = `<span class="s04-calendar-dot s04-calendar-dot--special" title="${matchedSpecial.note}"></span>`;
          const shiftsSummary = matchedSpecials.map((s, idx) => `Shift ${idx + 1}: ${s.open_time}-${s.close_time}`).join(' • ');
          cellTitle = `${dateString}: ${shiftsSummary} (${matchedSpecial.note})`;
        }
      } else if (isRegularClosed) {
        cellClasses.push('is-closed');
        badgeHtml = `<span class="s04-calendar-badge badge--neutral" title="${recurringClosureTooltip}">${recurringClosureLabel}</span>`;
        dotHtml = `<span class="s04-calendar-dot s04-calendar-dot--closed" title="${recurringClosureTooltip}"></span>`;
        cellTitle = `${dateString}: ${recurringClosureTooltip}`;
      }

      // View-only for past exceptions & inactive for empty past dates
      let clickAttr = '';
      if (!isPast || matchedSpecial) {
        clickAttr = `onclick="ScreenS04.openDateExceptionModal('${dateString}')"`;
      } else {
        cellTitle += ' (Past Date - Reference Only)';
      }

      calendarCells.push(`
        <div class="s04-calendar-cell ${cellClasses.join(' ')}" ${clickAttr} title="${cellTitle}">
          <span class="s04-cal-day-num" style="font-size:12px; font-weight:700;">${d}</span>
          ${badgeHtml}
          ${dotHtml}
        </div>
      `);
    }

    const remaining = (7 - (calendarCells.length % 7)) % 7;
    for (let j = 1; j <= remaining; j++) {
      calendarCells.push(`
        <div class="s04-calendar-cell is-other-month">
          <span class="s04-cal-day-num" style="font-size:11px; font-weight:600;">${j}</span>
        </div>
      `);
    }

    const specialHoursContent = `
      <div class="s04-sec2-grid">
        <div class="s04-calendar-card">
          <!-- Calendar Controls & Title -->
          <div class="s04-calendar-header">
            <div class="s04-calendar-header__left">
              <h4 style="font-size:16px; font-weight:700; color:var(--color-on-surface); margin:0; font-family:var(--font-headline);">
                ${currentMonthTitle}
              </h4>
              <div class="flex gap-1">
                <button type="button" class="btn btn-ghost btn-sm" onclick="ScreenS04.navigateMonth(-1)" style="padding:4px 8px;" aria-label="${I18n.t('s05_prev_month')}">
                  ${Components.icon('chevronLeft', 16)}
                </button>
                <button type="button" class="btn btn-ghost btn-sm" onclick="ScreenS04.navigateMonth(1)" style="padding:4px 8px;" aria-label="${I18n.t('s05_next_month')}">
                  ${Components.icon('chevronRight', 16)}
                </button>
              </div>
            </div>

            <div class="s04-calendar-header__right">
              <span class="s04-calendar-hint" style="font-size:11.5px; color:var(--color-on-surface-variant);">
                ${I18n.t('s04_calendar_hint')}
              </span>
              <button type="button" class="btn btn-secondary btn-sm s04-btn-add-exception"
                      onclick="ScreenS04.addSpecialHourModal()"
                      ${isLocked ? 'disabled' : ''} title="${isLocked ? lockTooltip : ''}" style="min-height:44px;">
                <span style="display:inline-flex;align-items:center;gap:5px;white-space:nowrap;">${Components.icon('plus', 14)} ${I18n.t('s04_add_exception_btn')}</span>
              </button>
            </div>
          </div>

          <!-- 7-Day Grid -->
          <div class="s04-calendar-grid">
            <div class="s04-calendar-weekday">${I18n.t('s05_weekday_mon')}</div>
            <div class="s04-calendar-weekday">${I18n.t('s05_weekday_tue')}</div>
            <div class="s04-calendar-weekday">${I18n.t('s05_weekday_wed')}</div>
            <div class="s04-calendar-weekday">${I18n.t('s05_weekday_thu')}</div>
            <div class="s04-calendar-weekday">${I18n.t('s05_weekday_fri')}</div>
            <div class="s04-calendar-weekday">${I18n.t('s05_weekday_sat')}</div>
            <div class="s04-calendar-weekday">${I18n.t('s05_weekday_sun')}</div>
            ${calendarCells.join('')}
          </div>

          <!-- Calendar Status Legend -->
          <div class="s04-calendar-legend">
            <div class="s04-legend-item">
              <span class="s04-legend-dot s04-legend-dot--regular"></span>
              <span class="s04-legend-text">${I18n.t('s04_calendar_legend_regular')}</span>
            </div>
            <div class="s04-legend-item">
              <span class="s04-legend-dot s04-legend-dot--closed"></span>
              <span class="s04-legend-text">${I18n.t('s04_calendar_legend_closed')}</span>
            </div>
            <div class="s04-legend-item">
              <span class="s04-legend-dot s04-legend-dot--holiday"></span>
              <span class="s04-legend-text">${I18n.t('s04_calendar_legend_holiday')}</span>
            </div>
            <div class="s04-legend-item">
              <span class="s04-legend-dot s04-legend-dot--special"></span>
              <span class="s04-legend-text">${I18n.t('s04_calendar_legend_special')}</span>
            </div>
          </div>
        </div>

        <!-- Chronological Exception Cards List (CHK-SCR-S05-DB-003) -->
        <div class="s04-exceptions-container">
          <span style="font-size:13px; font-weight:700; color:var(--color-on-surface); letter-spacing:-0.01em;">${I18n.t('s05_registered_exceptions_title')}</span>
          <div class="s04-exceptions-list">
            ${specialHours.length === 0 ? `
              <div style="font-size:12px; color:var(--color-on-surface-variant); padding:20px; text-align:center; background:var(--color-surface-container-low); border-radius:var(--radius-lg, 12px); border:1px dashed var(--color-outline-variant);">
                ${I18n.t('s04_no_special_hours')}
              </div>
            ` : (() => {
              // Group special hours by date signature for unified multi-shift display (CHK-SCR-S05-INPT-008)
              const groupedExceptions = [];
              const processedDates = new Set();
              for (const h of specialHours) {
                const dateKey = `${h.special_date}_${h.end_date || h.special_date}_${h.is_closed}`;
                if (!processedDates.has(dateKey)) {
                  processedDates.add(dateKey);
                  const allShiftsForDate = specialHours.filter(x =>
                    x.special_date === h.special_date &&
                    (x.end_date || x.special_date) === (h.end_date || h.special_date) &&
                    x.is_closed === h.is_closed
                  ).sort((a, b) => (a.open_time || '').localeCompare(b.open_time || ''));
                  groupedExceptions.push({
                    ...h,
                    shifts: allShiftsForDate
                  });
                }
              }

              return groupedExceptions.map(h => {
                const isRange = h.end_date && h.end_date !== h.special_date;
                let daysCount = 1;
                if (isRange) {
                  const sDate = new Date(h.special_date);
                  const eDate = new Date(h.end_date);
                  daysCount = Math.max(1, Math.round((eDate - sDate) / (1000 * 60 * 60 * 24)) + 1);
                }
                const isSplitShift = !h.is_closed && h.shifts && h.shifts.length > 1;

                return `
                <div class="s04-exception-card">
                  <div class="s04-exception-card__top">
                    <div class="s04-exception-card__badge-group" style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
                      <span class="s04-exception-badge ${h.is_closed ? 's04-exception-badge--closed' : 's04-exception-badge--special'}">
                        ${h.is_closed ? Components.icon('xCircle', 12) : Components.icon('clock', 12)}
                        ${h.is_closed ? I18n.t('s04_temp_closure') : I18n.t('s04_special_hours_badge')}
                      </span>
                      ${isSplitShift ? `
                        <span class="badge badge--primary" style="font-size:10.5px; font-weight:700; padding:2px 8px; border-radius:var(--radius-full, 9999px); display:inline-flex; align-items:center; gap:4px;">
                          ${Components.icon('clock', 11)}
                          <span>Split Shift (${h.shifts.length} Shifts)</span>
                        </span>
                      ` : ''}
                      ${isRange ? `
                        <span class="badge badge--warning" style="font-size:10.5px; font-weight:700; padding:2px 8px; border-radius:var(--radius-full, 9999px); display:inline-flex; align-items:center; gap:4px;">
                          ${Components.icon('calendar', 11)}
                          <span>${daysCount} Days Holiday Range</span>
                        </span>
                      ` : ''}
                    </div>
                    ${!isLocked ? `
                      <div style="display:flex; align-items:center; gap:4px;">
                        <button type="button" class="btn btn-ghost btn-sm" onclick="ScreenS04.editSpecialHourModal(${h.id})" aria-label="${I18n.t('s05_edit_exception')}" title="${I18n.t('s05_edit_exception')}" style="min-height:32px; padding:4px 8px; color:var(--color-primary);">
                          ${Components.icon('edit', 14)}
                        </button>
                        <button type="button" class="s04-exception-card__delete-btn" onclick="ScreenS04.deleteSpecialHour(${h.id})" aria-label="${I18n.t('s05_delete_exception')}" title="${I18n.t('s05_delete_exception')}">
                          ${Components.icon('trash', 16)}
                        </button>
                      </div>
                    ` : ''}
                  </div>

                  <h4 class="s04-exception-card__title">${h.note || (h.is_closed ? (isRange ? `Holiday Closure (${daysCount} Days)` : 'Temporary Closure') : (isSplitShift ? 'Special Operating Hours (Split Shift)' : 'Special Operating Hours'))}</h4>

                  <div class="s04-exception-card__chips">
                    <div class="s04-exception-chip">
                      <span class="s04-exception-chip__icon">${Components.icon('calendar', 13)}</span>
                      ${isRange ? `
                        <span><strong>${h.special_date}</strong> <span style="margin:0 3px; color:var(--color-on-surface-variant);">~</span> <strong>${h.end_date}</strong> <span style="color:var(--color-on-surface-variant); font-size:11px; margin-left:4px;">(${daysCount} Days)</span></span>
                      ` : `
                        <span><strong>${h.special_date}</strong></span>
                      `}
                    </div>
                    ${!h.is_closed ? (
                      isSplitShift ? `
                        <div class="s04-exception-chip-group" style="display:flex; flex-direction:column; gap:4px; margin-top:2px; width:100%;">
                          ${h.shifts.map((s, sIdx) => `
                            <div class="s04-exception-chip" style="font-size:12px;">
                              <span class="s04-exception-chip__icon">${Components.icon('clock', 12)}</span>
                              <span><strong>Shift ${sIdx + 1}:</strong> <strong>${s.open_time}</strong> – <strong>${s.close_time}</strong> ${s.last_order_time ? `<span style="opacity:0.8; margin-left:4px;">(LO: ${s.last_order_time})</span>` : ''}</span>
                            </div>
                          `).join('')}
                        </div>
                      ` : `
                        <div class="s04-exception-chip">
                          <span class="s04-exception-chip__icon">${Components.icon('clock', 13)}</span>
                          <span><strong>${h.open_time}</strong> – <strong>${h.close_time}</strong> ${h.last_order_time ? `<span style="opacity:0.8;">(LO: ${h.last_order_time})</span>` : ''}</span>
                        </div>
                      `
                    ) : ''}
                  </div>
                </div>
                `;
              }).join('');
            })()}
          </div>
        </div>
      </div>
    `;

    // Section 3: Slot Settings with Direct Navigation to Tables (CHK-SCR-S05-ROUT-002)
    const previewSlots = [];
    const openH = 11;
    const closeH = 22;
    for (let h = openH; h < closeH; h += (slotIntervalMin / 60)) {
      const hFloor = Math.floor(h);
      const m = (h % 1) * 60;
      const startStr = `${String(hFloor).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
      const endH = Math.floor(h + (slotIntervalMin / 60));
      const endM = ((h + (slotIntervalMin / 60)) % 1) * 60;
      const endStr = `${String(endH).padStart(2, '0')}:${String(endM).padStart(2, '0')}`;
      previewSlots.push(`${startStr} - ${endStr}`);
    }

    const branchId = Components.getActiveBranchId();
    const capacityRows = MockData.slotCapacity.forBranch(branchId);
    const tableSeats = MockData.slotCapacity.seats(branchId);
    const slotCapacity = MockData.slotCapacity.onDate(capacityRows, getTodayIso(), tableSeats);
    const slotConfigContent = `
      <div class="grid grid-3 gap-4 mb-4 s04-sec3-grid" style="display:grid; grid-template-columns:repeat(auto-fit, minmax(min(240px, 100%), 1fr)); align-items:start;">
        <!-- Slot Interval -->
        <div class="form-group mb-0 flex flex-col">
          <label class="form-label" for="s04-slot-interval-select" style="font-size:12.5px; font-weight:700; color:var(--color-on-surface-variant); height:22px; display:flex; align-items:center; margin-bottom:8px;">
            ${I18n.t('s04_slot_interval_label')}<span class="required">*</span>
          </label>
          <div class="flex items-center" style="height:38px; width:100%; max-width:240px;" title="${isLocked ? lockTooltip : I18n.t('s04_slot_interval_label')}">
            ${Components.customSelect({
              id: 's04-slot-interval-select',
              name: 's04_slot_interval',
              value: String(slotIntervalMin),
              size: 'sm',
              fullWidth: true,
              style: 'width:100%; max-width:240px;',
              disabled: isLocked,
              onChange: 'ScreenS04.updateSlotInterval',
              options: [
                { value: '30', label: I18n.t('s05_slot_interval_30'), icon: 'clock' },
                { value: '60', label: I18n.t('s05_slot_interval_60'), icon: 'clock' }
              ]
            })}
          </div>
          <span class="form-hint" style="font-size:11px; margin-top:8px; line-height:1.55;">${I18n.t('s04_slot_interval_hint', { min: slotIntervalMin })}</span>
        </div>

        <!-- Default Stay Duration -->
        <div class="form-group mb-0 flex flex-col">
          <label class="form-label" for="s04-default-duration-input" style="font-size:12.5px; font-weight:700; color:var(--color-on-surface-variant); height:22px; display:flex; align-items:center; margin-bottom:8px;">
            ${I18n.t('s04_default_duration_label')}<span class="required">*</span>
          </label>
          <div class="flex items-center gap-2" style="height:38px;">
            <div style="display:inline-flex; align-items:center; height:38px; border:1px solid var(--color-outline-variant); border-radius:var(--radius-md); background:var(--color-surface); padding:0 10px 0 0; overflow:hidden; box-sizing:border-box;">
              <input id="s04-default-duration-input" type="number" class="s04-time-input"
                     style="width:75px; height:36px; border:none; outline:none; padding:0 8px; font-size:14px; font-weight:700; color:var(--color-on-surface); background:transparent; text-align:center;"
                     min="30" max="480" step="15"
                     value="${defaultDurationMin}" ${!isLocked ? '' : 'disabled'} title="${isLocked ? lockTooltip : ''}"
                     oninput="ScreenS04.updateDuration(this.value)"
                     onchange="ScreenS04.updateDuration(this.value, true)">
              <span style="font-size:12px; font-weight:600; color:var(--color-on-surface-variant); border-left:1px solid var(--color-outline-variant); padding-left:8px; line-height:1;">${I18n.t('s05_unit_min')}</span>
            </div>
          </div>
          <span class="form-hint" style="font-size:11px; margin-top:8px; line-height:1.55;">${I18n.t('s04_default_duration_hint')}</span>
        </div>

      </div>

      <section class="mb-4" aria-labelledby="s05-capacity-heading">
        <div class="flex items-center justify-between gap-2 flex-wrap mb-2">
          <h3 class="form-label mb-0" id="s05-capacity-heading">${I18n.t('s04_capacity_label')}</h3>
          <button type="button" class="btn btn-ghost btn-sm s05-nav-tables-btn" onclick="ScreenS04.navigateToTables()">
            ${I18n.t('s05_manage_tables')} ${Components.icon('arrowRight', 14)}
          </button>
        </div>
        <p class="form-hint mb-3">${I18n.t('s05_capacity_fallback', { seats: tableSeats })}</p>
        ${isLocked ? '' : `
          <form id="s05-capacity-form" class="flex items-end flex-wrap gap-3 mb-4" onsubmit="ScreenS04.reviewCapacity(event)">
            <div class="form-group" style="margin:0;" role="group" aria-labelledby="s05-capacity-start-label">
              <span class="form-label" id="s05-capacity-start-label">${I18n.t('s05_capacity_start')}</span>
              ${Components.datePicker({ id: 's05-capacity-start', value: getTodayIso(), min: getTodayIso(), fullWidth: true })}
            </div>
            <div class="form-group" style="margin:0;">
              <label class="form-label" for="s05-capacity-limit">${I18n.t('s05_capacity_limit')}</label>
              <input class="form-input" id="s05-capacity-limit" type="number" min="1" max="${tableSeats}" required ${tableSeats ? '' : 'disabled'}>
            </div>
            <div class="flex flex-wrap gap-2">
              <button class="btn btn-outline" type="submit" ${tableSeats ? '' : 'disabled'}>${I18n.t('s05_capacity_review')}</button>
              <span id="s05-capacity-cancel-edit" hidden><button class="btn btn-ghost" type="button" onclick="ScreenS04.editCapacity('')">${I18n.t('cancel')}</button></span>
            </div>
          </form>
        `}
        ${capacityRows.length ? `
          <ul class="flex flex-col gap-2 pl-0" aria-label="${I18n.t('s05_capacity_periods')}">
            ${capacityRows.map((row, index) => `
              <li class="flex items-center justify-between flex-wrap gap-2">
                <span class="text-sm">${capacityPeriod(row.effectiveFrom, capacityRows[index + 1]?.effectiveFrom)}</span>
                <div class="flex items-center flex-wrap gap-2">
                  <span class="badge badge--info">${I18n.t('s05_capacity_guests', { count: row.capacity })}</span>
                  ${!isLocked && row.effectiveFrom >= getTodayIso() ? `
                    <button class="btn btn-ghost btn-sm" type="button" aria-label="${I18n.t('edit')} ${row.effectiveFrom}" onclick="ScreenS04.editCapacity('${row.effectiveFrom}')">${I18n.t('edit')}</button>
                  ` : ''}
                </div>
              </li>
            `).join('')}
          </ul>
        ` : `<p class="form-hint">${I18n.t('s05_capacity_no_periods')}</p>`}
      </section>
      <!-- Live 24-Hour Slot Timeline Simulation Bar -->
      <div class="s04-timeline-wrapper">
        <div class="flex justify-between items-center mb-2 flex-wrap gap-2">
          <span style="font-size:13px; font-weight:700; color:var(--color-on-surface); display:flex; align-items:center; gap:6px;">
            ${Components.icon('activity', 15)} ${I18n.t('s04_timeline_title')}
          </span>
          <span class="badge badge--info" id="s04-timeline-summary-badge" style="font-size:11px; font-weight:700;">
            ${I18n.t('s05_slots_summary_badge', { slots: previewSlots.length, guests: slotCapacity })}
          </span>
        </div>

        <div class="s04-timeline-ruler">
          ${[...Array(24).keys()].map(h => `<div>${h}</div>`).join('')}
        </div>

        <div class="s04-timeline-track mb-3">
          ${[...Array(24).keys()].map(h => {
            const isOpenHour = h >= 11 && h < 22;
            const isBreakHour = h >= 15 && h < 17;
            let cls = 'is-closed';
            if (isOpenHour) cls = isBreakHour ? 'is-break' : 'is-open';
            return `<div class="s04-timeline-hour ${cls}">${h}</div>`;
          }).join('')}
        </div>

        <div class="s04-slots-pills-row">
          ${previewSlots.map(s => `
            <div class="s04-slot-pill">
              ${Components.icon('clock', 12)}
              <span>${s}</span>
              <span style="opacity:0.75; font-size:10px;">(${slotCapacity}${I18n.t('s05_unit_pax_short')})</span>
            </div>
          `).join('')}
        </div>
      </div>
    `;

    // Section 4: Booking Acceptance Rules
    const bookingRulesContent = `
      <div class="grid grid-4 gap-4 s04-sec4-grid" style="display:grid; grid-template-columns:repeat(auto-fit, minmax(200px, 1fr));">
        <!-- Booking Window Days -->
        <div class="form-group mb-0">
          <label class="form-label" style="font-size:12.5px; font-weight:700; color:var(--color-on-surface-variant);" for="s04-booking-window-input">
            ${I18n.t('s04_booking_window_label')}<span class="required">*</span>
          </label>
          <div class="flex items-center gap-2">
            <input id="s04-booking-window-input" type="number" class="s04-time-input" style="width:100px;" min="1" max="180"
                   value="${bookingWindowDays}" ${!isLocked ? '' : 'disabled'} title="${isLocked ? lockTooltip : ''}"
                   oninput="ScreenS04.updateRule('bookingWindowDays', this.value)"
                   onchange="ScreenS04.updateRule('bookingWindowDays', this.value, true)">
            <span style="font-size:12px; color:var(--color-on-surface-variant);">${I18n.t('s05_unit_days_ahead')}</span>
          </div>
          <span id="s04-booking-window-hint" class="form-hint" style="font-size:11px;">${I18n.t('s04_booking_window_hint', { days: bookingWindowDays })}</span>
        </div>

        <!-- Cutoff Minutes -->
        <div class="form-group mb-0">
          <label class="form-label" style="font-size:12.5px; font-weight:700; color:var(--color-on-surface-variant);" for="s04-booking-cutoff-input">
            ${I18n.t('s04_cutoff_label')}<span class="required">*</span>
          </label>
          <div class="flex items-center gap-2">
            <input id="s04-booking-cutoff-input" type="number" class="s04-time-input" style="width:100px;" min="0" max="1440" step="15"
                   value="${bookingCutoffMin}" ${!isLocked ? '' : 'disabled'} title="${isLocked ? lockTooltip : ''}"
                   oninput="ScreenS04.updateRule('bookingCutoffMin', this.value)"
                   onchange="ScreenS04.updateRule('bookingCutoffMin', this.value, true)">
            <span style="font-size:12px; color:var(--color-on-surface-variant);">${I18n.t('s05_unit_min_before')}</span>
          </div>
          <span id="s04-booking-cutoff-hint" class="form-hint" style="font-size:11px;">${I18n.t('s04_cutoff_hint', { min: bookingCutoffMin })}</span>
        </div>

        <!-- Min Party Size -->
        <div class="form-group mb-0">
          <label class="form-label" style="font-size:12.5px; font-weight:700; color:var(--color-on-surface-variant);" for="s04-min-party-input">
            ${I18n.t('s04_min_party_label')}<span class="required">*</span>
          </label>
          <div class="flex items-center gap-2">
            <input id="s04-min-party-input" type="number" class="s04-time-input" style="width:90px;" min="1" max="20"
                   value="${minPartySize}" ${!isLocked ? '' : 'disabled'} title="${isLocked ? lockTooltip : ''}"
                   oninput="ScreenS04.updateRule('minPartySize', this.value)"
                   onchange="ScreenS04.updateRule('minPartySize', this.value, true)">
            <span style="font-size:12px; color:var(--color-on-surface-variant);">${I18n.t('s05_unit_guests')}</span>
          </div>
          <span class="form-hint" style="font-size:11px;">${I18n.t('s05_min_party_hint')}</span>
        </div>

        <!-- Max Party Size -->
        <div class="form-group mb-0">
          <label class="form-label" style="font-size:12.5px; font-weight:700; color:var(--color-on-surface-variant);" for="s04-max-party-input">
            ${I18n.t('s04_max_party_label')}<span class="required">*</span>
          </label>
          <div class="flex items-center gap-2">
            <input id="s04-max-party-input" type="number" class="s04-time-input" style="width:90px;" min="${minPartySize}" max="100"
                   value="${maxPartySize}" ${!isLocked ? '' : 'disabled'} title="${isLocked ? lockTooltip : ''}"
                   oninput="ScreenS04.updateRule('maxPartySize', this.value)"
                   onchange="ScreenS04.updateRule('maxPartySize', this.value, true)">
            <span style="font-size:12px; color:var(--color-on-surface-variant);">${I18n.t('s05_unit_guests')}</span>
          </div>
          <span class="form-hint" style="font-size:11px;">${I18n.t('s05_max_party_hint')}</span>
        </div>
      </div>
    `;

    // Inline Scoped Styles for S07-aligned Full Row Display Architecture
    const responsiveAccordionStyles = `
    `;

    // Master Layout Flow
    const content = `
      ${responsiveAccordionStyles}
      ${storeStatusBanner}
      ${staffWarningBanner}
      ${Components.pageHeader(I18n.t('s04_title'))}

      <div class="s04-page-container" style="width:100%; box-sizing:border-box;">
        <!-- Step-Pills Full-Row Segmented Tab Bar -->
        ${stepPillsHtml}

        <!-- Tab 1 Panel: Operating Hours -->
        <div class="s04-section-panel ${activeTab === 'sec1' ? 'is-active' : ''}" id="s04-sec1" role="tabpanel" aria-labelledby="s04-tab-sec1">
          <div style="width:100%; box-sizing:border-box; padding-bottom:24px;">
            ${crossMidnightNoticeHtml}
            ${isEditMode ? `
              <!-- In-Place Schedule Editor Workspace -->
              <div class="s05-schedule-editor-workspace" style="width:100%; box-sizing:border-box;">
                ${editingRevisionBannerHtml}

                <!-- 7-Day Weekly Shift Editor Cards -->
                <div class="s04-days-grid-wrap is-expanded" id="s04-individual-days-section" style="margin-top:16px;">
                  <div class="s05-days-container flex flex-col" style="gap:12px;">
                    ${hourRows}
                  </div>
                </div>
              </div>
            ` : `
              <!-- View Mode: Current Standard Operating Hours (Read-Only Weekly Table) -->
              ${activeScheduleSummaryCardHtml}

              <!-- Schedule Revision Timeline Card -->
              ${effectiveDateCardHtml}
            `}
          </div>
        </div>

        <!-- Tab 2 Panel: Special & Holiday Hours -->
        <div class="s04-section-panel ${activeTab === 'sec2' ? 'is-active' : ''}" id="s04-sec2" role="tabpanel" aria-labelledby="s04-tab-sec2">
          <div style="width:100%; box-sizing:border-box; padding-bottom:24px;">
            ${specialHoursContent}
          </div>
        </div>

        <!-- Tab 3 Panel: Slot Settings & Direct Navigation -->
        <div class="s04-section-panel ${activeTab === 'sec3' ? 'is-active' : ''}" id="s04-sec3" role="tabpanel" aria-labelledby="s04-tab-sec3">
          <div style="width:100%; box-sizing:border-box; padding-bottom:24px;">
            ${slotConfigContent}
          </div>
        </div>

        <!-- Tab 4 Panel: Booking Acceptance Rules -->
        <div class="s04-section-panel ${activeTab === 'sec4' ? 'is-active' : ''}" id="s04-sec4" role="tabpanel" aria-labelledby="s04-tab-sec4">
          <div style="width:100%; box-sizing:border-box; padding-bottom:24px;">
            <div class="card s04-rules-card" style="background:var(--color-surface); border:1px solid var(--color-outline-variant); border-radius:var(--radius-lg, 12px); padding:24px 28px; box-shadow:var(--shadow-sm); margin-bottom:20px;">
              <div style="padding-bottom:18px; margin-bottom:20px; border-bottom:1px solid var(--color-outline-variant); display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px;">
                <div>
                  <h3 style="font-size:16px; font-weight:700; color:var(--color-on-surface); margin:0;">${I18n.t('s05_rules_title')}</h3>
                </div>
                <span id="s04-sec4-window-badge" class="badge badge--neutral" style="font-size:11.5px; font-weight:600; padding:3px 10px;">${bookingWindowDays}d Window</span>
              </div>
              ${bookingRulesContent}
            </div>
          </div>
        </div>

        <!-- Global Floating Save Actions Bar (Revealed dynamically on Dirty State) -->
        <div class="s04-floating-save-bar ${isDirty && !isLocked ? 'is-visible' : ''}">
          <div class="notice-text">
            <span class="s04-dirty-dot"></span>
            <span>${timeRangeErrorMsg ? `<span style="color:var(--color-error); font-weight:700;">${timeRangeErrorMsg}</span>` : (I18n.t('s04_unsaved_changes'))}</span>
          </div>
          <div class="flex gap-2 s04-floating-actions" style="align-items:center;">
            <button type="button" class="btn btn-ghost btn-sm s04-btn-discard" onclick="ScreenS04.discardChanges()" style="font-weight:600; font-size:12.5px; min-height:44px;">
              ${I18n.t('s04_discard_btn')}
            </button>
            <button type="button" class="btn btn-primary btn-sm s04-btn-save" ${saveDisabledAttr} onclick="ScreenS04.saveSettings()" title="${timeRangeErrorMsg || (isLocked ? lockTooltip : '')}" style="font-weight:700; font-size:12.5px; padding:6px 16px; min-height:44px;">
              <span style="display:inline-flex;align-items:center;gap:4px;">${Components.icon('check', 14)} ${I18n.t('s04_save_all_btn')}</span>
            </button>
          </div>
        </div>

      </div>
    `;

    // Preserve scroll position across in-screen re-renders to prevent jarring flickers and layout jumps
    const scrollContainer = document.querySelector('.admin-content');
    const prevAdminScroll = scrollContainer ? scrollContainer.scrollTop : 0;
    const prevWinScroll = window.scrollY || (document.documentElement && document.documentElement.scrollTop) || 0;

    App.renderAdminPage('shop', 'Availability Settings', content);

    // Instant & next-frame scroll restoration
    if (scrollContainer && prevAdminScroll > 0) {
      const newAdmin = document.querySelector('.admin-content');
      if (newAdmin) newAdmin.scrollTop = prevAdminScroll;
    }
    if (prevWinScroll > 0) {
      window.scrollTo(0, prevWinScroll);
      requestAnimationFrame(() => {
        window.scrollTo(0, prevWinScroll);
        const el = document.querySelector('.admin-content');
        if (el && prevAdminScroll > 0) el.scrollTop = prevAdminScroll;
      });
    }

    if (typeof StateDock !== 'undefined') {
      StateDock.setStates(demoStates);
    }

    setupScrollSpy();
  }

  let isProgrammaticScroll = false;
  let scrollSpyAttached = false;

  function setupScrollSpy() {
    // In tabbed mode on desktop, tabs are explicitly selected via switchTab()
  }

  // Step-Pills Tab Switcher with Auto-Expand and View Alignment
  function switchTab(secKey) {
    activeTab = secKey;

    // 1. Update pill tabs active state
    document.querySelectorAll('.s04-step-pills-wrap .s05-tab-btn').forEach(btn => {
      const tabKey = btn.getAttribute('data-tab') || btn.id.replace('s04-tab-', '');
      const isTarget = tabKey === secKey;
      btn.classList.toggle('active', isTarget);
      btn.setAttribute('aria-selected', isTarget ? 'true' : 'false');
    });
    document.querySelectorAll('.s04-cap-tab-btn').forEach(btn => {
      const tabKey = btn.getAttribute('data-tab') || btn.id.replace('s04-tab-', '');
      const isTarget = tabKey === secKey;
      btn.classList.toggle('is-active', isTarget);
      btn.setAttribute('aria-selected', isTarget ? 'true' : 'false');
    });

    // 2. Toggle section panels visibility (Tab Isolation Mode: only active tab displayed)
    document.querySelectorAll('.s04-section-panel').forEach(panel => {
      const isTarget = panel.id === 's04-' + secKey;
      panel.classList.toggle('is-active', isTarget);
    });

    // 3. Scroll smoothly to top of content area
    const adminScrollEl = document.querySelector('.admin-content');
    if (adminScrollEl) {
      adminScrollEl.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  function jumpToSection(secKey) {
    switchTab(secKey);
  }

  function navigateMonth(delta) {
    calendarMonth += delta;
    if (calendarMonth < 0) {
      calendarMonth = 11;
      calendarYear--;
    } else if (calendarMonth > 11) {
      calendarMonth = 0;
      calendarYear++;
    }
    render();
  }

  function updateTime(idx, field, val) {
    if (list[idx]) {
      list[idx][field] = val;
      if (field === 'lastOrder' || field === 'close' || field === 'open') {
        syncDayRowUI(idx);
        updateSaveButton();
      } else {
        render();
      }
    }
  }

  function updateSecondTime(idx, field, val) {
    if (list[idx]) {
      list[idx][field] = val;
      render();
    }
  }

  function toggleSecondShift(idx) {
    if (list[idx]) {
      list[idx].hasSecondShift = !list[idx].hasSecondShift;
      if (list[idx].hasSecondShift) {
        // If first shift close overlaps with or is after secondOpen, adjust to clean split shift
        if (!list[idx].secondOpen || list[idx].close >= list[idx].secondOpen) {
          list[idx].close = '15:00';
          list[idx].lastOrder = '14:30';
          list[idx].secondOpen = '17:00';
          list[idx].secondClose = '22:00';
          list[idx].secondLastOrder = '21:00';
        }
      }
      render();
    }
  }

  function toggleDay(day) {
    const item = list.find(h => h.day === day);
    if (item) {
      item.isOpen = !item.isOpen;
      if (!item.isOpen && !item.closedWeeks) {
        item.closedWeeks = [1, 2, 3, 4, 5];
      }
      render();
    }
  }

  function toggleDayAccordion(idx) {
    expandedDays[idx] = !expandedDays[idx];
    const cards = document.querySelectorAll('.s04-day-card');
    if (cards && cards[idx]) {
      cards[idx].classList.toggle('is-day-expanded', !!expandedDays[idx]);
      const body = cards[idx].querySelector('.s04-day-body');
      if (body) body.classList.toggle('is-expanded', !!expandedDays[idx]);
      const chevronBtn = cards[idx].querySelector('.s04-day-accordion-chevron');
      if (chevronBtn) {
        chevronBtn.innerHTML = expandedDays[idx] ? Components.icon('chevronUp', 16) : Components.icon('chevronDown', 16);
      }
    } else {
      render();
    }
  }

  function toggleClosedWeek(idx, weekNum) {
    if (!list[idx]) return;
    if (!list[idx].closedWeeks) list[idx].closedWeeks = [1, 2, 3, 4, 5];
    const wIdx = list[idx].closedWeeks.indexOf(weekNum);
    if (wIdx > -1) {
      if (list[idx].closedWeeks.length > 1) {
        list[idx].closedWeeks.splice(wIdx, 1);
      } else {
        showToast('warning', I18n.t('s05_toast_sel_required'), I18n.t('s05_toast_closure_week_min'));
        return;
      }
    } else {
      list[idx].closedWeeks.push(weekNum);
      list[idx].closedWeeks.sort((a, b) => a - b);
    }
    render();
  }

  function setClosureType(idx, type) {
    if (!list[idx]) return;
    list[idx].closureType = type;
    if (type === 'weekly') {
      list[idx].closedWeeks = [1, 2, 3, 4, 5];
    } else {
      if (!list[idx].closedWeeks || list[idx].closedWeeks.length >= 5) {
        list[idx].closedWeeks = [2, 4]; // Default bi-weekly preset per BD §3.18
      }
    }
    render();
  }

  function setAllClosedWeeks(idx) {
    if (!list[idx]) return;
    list[idx].closedWeeks = [1, 2, 3, 4, 5];
    render();
  }

  function setBiWeekly(idx) {
    if (!list[idx]) return;
    list[idx].closedWeeks = [2, 4];
    render();
  }

  function selectMobileDay(idx) {
    activeMobileDayIdx = Math.max(0, Math.min(list.length - 1, idx));
    render();
  }

  function prevMobileDay() {
    activeMobileDayIdx = (activeMobileDayIdx - 1 + list.length) % list.length;
    render();
  }

  function nextMobileDay() {
    activeMobileDayIdx = (activeMobileDayIdx + 1) % list.length;
    render();
  }

  function updateSlotInterval(val) {
    slotIntervalMin = parseInt(val, 10) || 60;
    render();
  }

  function updateDuration(val, isCommitted = false) {
    const num = parseInt(val, 10);
    if (!isNaN(num)) {
      defaultDurationMin = Math.max(30, Math.min(480, num));
    }
    const input = document.getElementById('s04-default-duration-input');
    if (input && (isCommitted || document.activeElement !== input)) {
      input.value = defaultDurationMin;
    }
    updateFloatingSaveBar();
  }

  function capacityPeriod(start, nextStart) {
    if (!nextStart) return I18n.t('s05_capacity_from', { start });
    const end = new Date(nextStart + 'T00:00:00Z');
    end.setUTCDate(end.getUTCDate() - 1);
    const endDate = end.toISOString().slice(0, 10);
    return start === endDate ? start : I18n.t('s05_capacity_through', { start, end: endDate });
  }

  function canEditBookingSettings() {
    const role = Router.getAuth()?.role || simulatedRole;
    const statuses = [localStorage.getItem('s01_shop_status'), MockData.currentShop?.status, storeStatus];
    return role === 'shop_owner' && !statuses.some(status => ['suspended', 'closed'].includes(status));
  }

  function editCapacity(effectiveFrom) {
    const form = document.getElementById('s05-capacity-form');
    if (!form || !canEditBookingSettings()) return;
    const rows = MockData.slotCapacity.forBranch(Components.getActiveBranchId());
    const row = rows.find(item => item.effectiveFrom === effectiveFrom && effectiveFrom >= getTodayIso());
    form.dataset.editDate = row?.effectiveFrom || '';
    document.getElementById('s05-capacity-cancel-edit').hidden = !row;
    Components.selectDatePickerDate('s05-capacity-start', row?.effectiveFrom || getTodayIso(), '');
    const limit = document.getElementById('s05-capacity-limit');
    limit.value = row?.capacity ?? '';
    if (row) limit.focus();
  }

  function reviewCapacity(event) {
    event?.preventDefault();
    if (!canEditBookingSettings()) return;
    const effectiveFrom = document.getElementById('s05-capacity-start')?.value;
    const capacity = Number(document.getElementById('s05-capacity-limit')?.value);
    const branchId = Components.getActiveBranchId();
    const model = MockData.slotCapacity;
    const rows = model.forBranch(branchId);
    const seats = model.seats(branchId);
    const editDate = document.getElementById('s05-capacity-form')?.dataset.editDate;
    const remaining = rows.filter(row => row.effectiveFrom !== editDate);
    const duplicate = remaining.some(row => row.effectiveFrom === effectiveFrom);
    if (duplicate || !effectiveFrom || effectiveFrom < getTodayIso() || !Number.isInteger(capacity) || capacity < 1 || capacity > seats) {
      const key = duplicate ? 's05_capacity_duplicate' : 's05_capacity_invalid';
      showToast('error', I18n.t('s05_toast_val_err'), I18n.t(key, { seats }));
      return;
    }
    // Moving a period can also change capacity before its new start date.
    const next = [...remaining, { effectiveFrom, capacity }].sort((a, b) => a.effectiveFrom.localeCompare(b.effectiveFrom));
    const nextStart = next.find(row => row.effectiveFrom > effectiveFrom)?.effectiveFrom;
    const conflicts = model.conflicts(branchId, rows, next, seats, seats);
    const cancelText = I18n.t('s05_impact_review_again');
    const modalId = 's05-capacity-review';
    Components.modal({
      id: modalId,
      title: I18n.t(conflicts.length ? 's05_capacity_blocked' : 's05_capacity_review'),
      size: 'sm',
      cancelText,
      confirmText: I18n.t('s05_capacity_save'),
      content: `
        <p class="text-sm">${capacityPeriod(effectiveFrom, nextStart)} · ${I18n.t('s05_capacity_guests', { count: capacity })}</p>
        ${conflicts.length ? `
          <p class="text-sm" role="alert">${I18n.t('s05_capacity_conflicts')}</p>
          <ul class="flex flex-col gap-2" style="max-block-size:12rem; overflow:auto;">
            ${conflicts.map(slot => `<li>${I18n.t('s05_capacity_conflict_slot', slot)}</li>`).join('')}
          </ul>
        ` : ''}
      `,
      footerButtonsHtml: conflicts.length ? `<button type="button" class="btn btn-outline" id="${modalId}-btn-cancel">${cancelText}</button>` : '',
      onConfirm: () => {
        if (conflicts.length || !canEditBookingSettings() || Components.getActiveBranchId() !== branchId) return;
        if (effectiveFrom < getTodayIso() || JSON.stringify(model.forBranch(branchId)) !== JSON.stringify(rows) ||
            model.seats(branchId) !== seats || model.conflicts(branchId, rows, next, seats, seats).length) {
          showToast('warning', I18n.t('s05_capacity_review'), I18n.t('s05_capacity_changed'));
          return;
        }
        try {
          model.save(branchId, next);
        } catch (error) {
          showToast('error', I18n.t('s05_capacity_blocked'), I18n.t('s05_capacity_storage_error'));
          return;
        }
        render();
        showToast('success', I18n.t('s05_capacity_saved'));
      }
    });
  }

  function updateRule(key, val, isCommitted = false) {
    const num = parseInt(val, 10);
    if (isNaN(num) && !isCommitted) return;

    if (key === 'bookingWindowDays') {
      bookingWindowDays = Math.max(1, Math.min(180, isNaN(num) ? 60 : num));
      const input = document.getElementById('s04-booking-window-input');
      if (input && (isCommitted || document.activeElement !== input)) input.value = bookingWindowDays;
      const hint = document.getElementById('s04-booking-window-hint');
      if (hint) hint.textContent = I18n.t('s04_booking_window_hint', { days: bookingWindowDays });
      const badge = document.getElementById('s04-sec4-window-badge');
      if (badge) badge.textContent = `${bookingWindowDays}d Window`;
    } else if (key === 'bookingCutoffMin') {
      bookingCutoffMin = Math.max(0, Math.min(1440, isNaN(num) ? 60 : num));
      const input = document.getElementById('s04-booking-cutoff-input');
      if (input && (isCommitted || document.activeElement !== input)) input.value = bookingCutoffMin;
      const hint = document.getElementById('s04-booking-cutoff-hint');
      if (hint) hint.textContent = I18n.t('s04_cutoff_hint', { min: bookingCutoffMin });
    } else if (key === 'minPartySize') {
      minPartySize = Math.max(1, Math.min(20, isNaN(num) ? 1 : num));
      const input = document.getElementById('s04-min-party-input');
      if (input && (isCommitted || document.activeElement !== input)) input.value = minPartySize;
      const maxInput = document.getElementById('s04-max-party-input');
      if (maxInput) {
        maxInput.min = String(minPartySize);
        if (maxPartySize < minPartySize) {
          maxPartySize = minPartySize;
          maxInput.value = maxPartySize;
        }
      }
    } else if (key === 'maxPartySize') {
      maxPartySize = Math.max(minPartySize, Math.min(100, isNaN(num) ? 10 : num));
      const input = document.getElementById('s04-max-party-input');
      if (input && (isCommitted || document.activeElement !== input)) input.value = maxPartySize;
    }
    updateFloatingSaveBar();
  }

  // Normalized Exception Modal (CHK-SCR-S05-DB-003, CHK-SCR-S05-VALD-007, -008, -009)
  function openDateExceptionModal(dateString) {
    const isStoreLocked = storeStatus === 'suspended' || storeStatus === 'closed';
    if (isStoreLocked) {
      showToast('warning', I18n.t('s05_toast_store_locked'), I18n.t('s05_toast_store_locked_desc'));
      return;
    }
    const todayIso = getTodayIso();
    const isPast = dateString < todayIso;

    const matched = specialHours.find(h => {
      const endDate = h.end_date || h.special_date;
      return dateString >= h.special_date && dateString <= endDate;
    });

    if (matched) {
      editSpecialHourModal(matched.id, isPast);
    } else {
      if (isPast) {
        showToast('info', I18n.t('s05_toast_past_date'), I18n.t('s05_toast_past_date_desc'));
        return;
      }
      addSpecialHourModal(dateString, 'single', null, false);
    }
  }

  function editSpecialHourModal(id, isReadOnly = false) {
    const isStoreLocked = storeStatus === 'suspended' || storeStatus === 'closed';
    if (isStoreLocked && !isReadOnly) {
      showToast('warning', I18n.t('s05_toast_store_locked'), I18n.t('s05_toast_store_locked_desc'));
      return;
    }
    const existing = specialHours.find(h => h.id === id);
    if (!existing) return;
    const isRange = existing.end_date && existing.end_date !== existing.special_date;
    addSpecialHourModal(existing.special_date, isRange ? 'range' : 'single', existing, isReadOnly);
  }

  function updateNoteCounter(val) {
    const counter = document.getElementById('special-note-counter');
    if (counter) {
      const len = (val || '').length;
      counter.textContent = `${len} / 200`;
      counter.style.color = len >= 200 ? 'var(--color-error)' : 'var(--color-outline)';
    }
  }

  function onExceptionTypeChange(isClosed) {
    const timeRow = document.getElementById('special-time-row');
    const shift2Toggle = document.getElementById('special-shift2-toggle-wrap');
    const shift2Wrap = document.getElementById('special-shift2-wrap');
    if (timeRow) {
      timeRow.style.display = isClosed ? 'none' : 'flex';
    }
    if (shift2Toggle) {
      const isShift2Visible = shift2Wrap && shift2Wrap.style.display !== 'none';
      shift2Toggle.style.display = (isClosed || isShift2Visible) ? 'none' : 'flex';
    }
    if (shift2Wrap && isClosed) {
      shift2Wrap.style.display = 'none';
    }
    updateRangeDaysCount();
    validateSpecialHoursTimes();
  }

  function toggleSpecialShift2() {
    const wrap = document.getElementById('special-shift2-wrap');
    const toggleWrap = document.getElementById('special-shift2-toggle-wrap');
    if (wrap) {
      wrap.style.display = 'block';
      setTimeout(() => {
        wrap.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }, 50);
    }
    if (toggleWrap) toggleWrap.style.display = 'none';
    validateSpecialHoursTimes();
  }

  function removeSpecialShift2() {
    const wrap = document.getElementById('special-shift2-wrap');
    const toggleWrap = document.getElementById('special-shift2-toggle-wrap');
    if (wrap) wrap.style.display = 'none';
    if (toggleWrap) toggleWrap.style.display = 'flex';
    validateSpecialHoursTimes();
  }

  function onDateModeChange(mode) {
    const singleWrap = document.getElementById('special-single-date-wrap');
    const rangeWrap = document.getElementById('special-range-date-wrap');
    if (singleWrap && rangeWrap) {
      if (mode === 'range') {
        singleWrap.style.display = 'none';
        rangeWrap.style.display = 'block';
        updateRangeDaysCount();
      } else {
        singleWrap.style.display = 'block';
        rangeWrap.style.display = 'none';
      }
    }
  }

  function updateRangeDaysCount() {
    const startInput = document.getElementById('special-start-date');
    const endInput = document.getElementById('special-end-date');
    const calcBadge = document.getElementById('special-range-calc');
    const saveBtn = document.querySelector('#special-hour-modal .btn-primary');
    if (!startInput || !endInput || !calcBadge) return;

    const sVal = startInput.value ? startInput.value.trim() : '';
    const eVal = endInput.value ? endInput.value.trim() : '';

    const isClosedRadio = document.querySelector('input[name="special-is-closed"]:checked');
    const isClosed = isClosedRadio ? isClosedRadio.value === 'true' : true;

    if (!sVal || !eVal) {
      calcBadge.className = 'badge badge--neutral mt-2';
      calcBadge.innerHTML = `${Components.icon('calendar', 14)} <span>${I18n.t('s05_exc_select_dates')}</span>`;
      return;
    }

    if (eVal < sVal) {
      calcBadge.className = 'badge badge--error mt-2';
      calcBadge.innerHTML = `${Components.icon('alertTriangle', 14)} <span>End date (${eVal}) cannot be before start date (${sVal})</span>`;
      if (saveBtn) {
        saveBtn.setAttribute('disabled', 'disabled');
        saveBtn.style.opacity = '0.5';
        saveBtn.style.cursor = 'not-allowed';
      }
      return;
    }

    const sDate = new Date(sVal);
    const eDate = new Date(eVal);
    const days = Math.round((eDate - sDate) / (1000 * 60 * 60 * 24)) + 1;
    const dayUnit = days === 1 ? 'Day' : 'Days';

    if (isClosed) {
      calcBadge.className = 'badge badge--warning mt-2';
      calcBadge.innerHTML = `${Components.icon('calendar', 14)} <span><strong>${sVal}</strong> ~ <strong>${eVal}</strong> • <strong>${days} ${dayUnit} Closure</strong></span>`;
    } else {
      calcBadge.className = 'badge badge--primary mt-2';
      calcBadge.innerHTML = `${Components.icon('calendar', 14)} <span><strong>${sVal}</strong> ~ <strong>${eVal}</strong> • <strong>${days} ${dayUnit} Special Hours</strong></span>`;
    }

    validateSpecialHoursTimes();
  }

  function openDateRangeModal(defaultDate = '') {
    if (!defaultDate) {
      const today = new Date();
      defaultDate = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
    }
    addSpecialHourModal(defaultDate, 'range');
  }

  function closeSpecialHourModal() {
    if (typeof Components !== 'undefined' && Components.closeAllPopovers) {
      Components.closeAllPopovers();
    }
    const modal = document.getElementById('special-hour-modal');
    if (modal) modal.remove();
  }

  function addSpecialHourModal(defaultDate = '', initialMode = 'single', existingItem = null, isReadOnly = false) {
    const isStoreLocked = storeStatus === 'suspended' || storeStatus === 'closed';
    if (isStoreLocked && !isReadOnly) {
      showToast('warning', I18n.t('s05_toast_store_locked'), I18n.t('s05_toast_store_locked_desc'));
      return;
    }
    editingExceptionId = existingItem ? existingItem.id : null;

    if (!defaultDate) {
      if (existingItem) {
        defaultDate = existingItem.special_date;
      } else {
        const today = new Date();
        defaultDate = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
      }
    }
    const endDateVal = existingItem ? (existingItem.end_date || existingItem.special_date) : defaultDate;
    const isClosedVal = existingItem ? existingItem.is_closed : true;

    // Detect if there are multiple shifts registered for this date (CHK-SCR-S05-INPT-008)
    let companionShift = null;
    if (existingItem && !existingItem.is_closed) {
      companionShift = specialHours.find(h => h.id !== existingItem.id && h.special_date === existingItem.special_date && !h.is_closed);
    }
    const hasSecondShift = !!companionShift;
    const shift1Item = (hasSecondShift && (companionShift.open_time || '') < (existingItem.open_time || '')) ? companionShift : existingItem;
    const shift2Item = (hasSecondShift && (companionShift.open_time || '') < (existingItem.open_time || '')) ? existingItem : companionShift;

    const openTimeVal = (shift1Item && shift1Item.open_time) || '11:30';
    const closeTimeVal = (shift1Item && shift1Item.close_time) || '15:00';
    const lastOrderVal = (shift1Item && shift1Item.last_order_time) || '14:30';

    const shift2OpenVal = (shift2Item && shift2Item.open_time) || '17:30';
    const shift2CloseVal = (shift2Item && shift2Item.close_time) || '22:00';
    const shift2LoVal = (shift2Item && shift2Item.last_order_time) || '21:30';

    const noteVal = (existingItem && existingItem.note) || '';
    const modalTitle = isReadOnly
      ? 'View Holiday / Operating Exception (Reference Only)'
      : (existingItem ? 'Edit Holiday / Operating Exception' : (I18n.t('s04_modal_special_title')));
    const saveBtnLabel = existingItem ? (I18n.t('save')) : (I18n.t('create'));

    const initSDate = new Date(defaultDate);
    const initEDate = new Date(endDateVal);
    const initDays = (endDateVal >= defaultDate) ? (Math.round((initEDate - initSDate) / (1000 * 60 * 60 * 24)) + 1) : 1;
    const initDayUnit = initDays === 1 ? 'Day' : 'Days';
    const initBadgeClass = isClosedVal ? 'badge--warning' : 'badge--primary';
    const initTypeLabel = isClosedVal ? 'Closure' : 'Special Hours';

    const modalHtml = `
      <div class="modal-backdrop" id="special-hour-modal" onclick="if(event.target===this)ScreenS04.closeSpecialHourModal()">
        <div class="modal animate-scale-in" style="max-width:520px; max-height:85vh; display:flex; flex-direction:column; background:var(--color-surface); border:1px solid var(--color-outline-variant); border-radius:var(--radius-lg, 12px); overflow:hidden;">
          <div class="modal__header" style="flex-shrink:0; border-radius:var(--radius-lg, 12px) var(--radius-lg, 12px) 0 0;">
            <h3 class="modal__title" style="color:var(--color-on-surface);">${modalTitle}</h3>
            <button class="modal__close" onclick="ScreenS04.closeSpecialHourModal()" style="display:inline-flex;align-items:center;justify-content:center;">${Components.icon('x', 18)}</button>
          </div>
          <div class="modal__body flex flex-col gap-4" style="flex:1 1 auto; min-height:0; overflow-y:auto; overflow-x:hidden; padding:20px; max-height:calc(85vh - 130px);">
            ${isReadOnly ? `
              <div class="p-3 mb-1 flex items-center gap-2" style="border-radius:var(--radius-md, 8px); font-size:12px; font-weight:600; background:var(--color-surface-container-high); color:var(--color-on-surface-variant); border:1px solid var(--color-outline-variant);">
                ${Components.icon('info', 16)}
                <span>${I18n.t('s05_exc_past_readonly')}</span>
              </div>
            ` : ''}

            <div class="form-group mb-0">
              <label class="form-label" style="font-weight:700; color:var(--color-on-surface-variant);">${I18n.t('s05_exc_classification')}<span class="required">*</span></label>
              <div class="flex gap-4">
                <label class="flex items-center gap-2" style="cursor:pointer; font-size:13px; font-weight:600;">
                  <input type="radio" name="special-is-closed" value="true" ${isClosedVal ? 'checked' : ''} ${isReadOnly ? 'disabled' : ''} onchange="ScreenS04.onExceptionTypeChange(true)">
                  <span>${I18n.t('s05_exc_temp_closure')}</span>
                </label>
                <label class="flex items-center gap-2" style="cursor:pointer; font-size:13px; font-weight:600;">
                  <input type="radio" name="special-is-closed" value="false" ${!isClosedVal ? 'checked' : ''} ${isReadOnly ? 'disabled' : ''} onchange="ScreenS04.onExceptionTypeChange(false)">
                  <span>${I18n.t('s05_exc_special_hours')}</span>
                </label>
              </div>
            </div>

            <!-- Date Selection Mode Switcher (Single Date vs Date Range) -->
            <div class="form-group mb-0">
              <label class="form-label" style="font-weight:700; color:var(--color-on-surface-variant);">${I18n.t('s05_exc_date_mode')}<span class="required">*</span></label>
              <div class="flex gap-4 flex-wrap">
                <label class="flex items-center gap-2" style="cursor:pointer; font-size:13px; font-weight:600;">
                  <input type="radio" name="special-date-mode" value="single" ${initialMode === 'range' ? '' : 'checked'} ${isReadOnly ? 'disabled' : ''} onchange="ScreenS04.onDateModeChange('single')">
                  <span>${I18n.t('s04_date_mode_single')}</span>
                </label>
                <label class="flex items-center gap-2" style="cursor:pointer; font-size:13px; font-weight:600;">
                  <input type="radio" name="special-date-mode" value="range" ${initialMode === 'range' ? 'checked' : ''} ${isReadOnly ? 'disabled' : ''} onchange="ScreenS04.onDateModeChange('range')">
                  <span>${I18n.t('s04_date_mode_range')}</span>
                </label>
              </div>
            </div>

            <!-- Single special_date Picker (CHK-SCR-S05-DB-003) -->
            <div id="special-single-date-wrap" class="form-group mb-0" style="${initialMode === 'range' ? 'display:none;' : ''}">
              <label class="form-label" style="font-weight:700; color:var(--color-on-surface-variant);">${I18n.t('s05_exc_date_label')}<span class="required">*</span></label>
              ${Components.datePicker({ id: 'special-date', value: defaultDate, fullWidth: true })}
            </div>

            <!-- Date Range Pickers (Start Date ~ End Date) -->
            <div id="special-range-date-wrap" class="form-group mb-0" style="${initialMode === 'range' ? 'display:block;' : 'display:none;'}">
              <div class="form-row s04-modal-range-grid" style="display:grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap:12px; align-items: start;">
                <div>
                  <label class="form-label" style="font-weight:700; color:var(--color-on-surface-variant); font-size:12px;">${I18n.t('s05_exc_start_date')}<span class="required">*</span></label>
                  ${Components.datePicker({ id: 'special-start-date', value: defaultDate, fullWidth: true, onChange: 'ScreenS04.updateRangeDaysCount()' })}
                </div>
                <div>
                  <label class="form-label" style="font-weight:700; color:var(--color-on-surface-variant); font-size:12px;">${I18n.t('s05_exc_end_date')}<span class="required">*</span></label>
                  ${Components.datePicker({ id: 'special-end-date', value: endDateVal, fullWidth: true, onChange: 'ScreenS04.updateRangeDaysCount()' })}
                </div>
              </div>
              <div id="special-range-calc" class="badge ${initBadgeClass} mt-2" style="font-size:12px; display:inline-flex; align-items:center; gap:6px; padding:6px 12px; width:fit-content;">
                ${Components.icon('calendar', 14)}
                <span><strong>${defaultDate}</strong> ~ <strong>${endDateVal}</strong> • <strong>${initDays} ${initDayUnit} ${initTypeLabel}</strong></span>
              </div>
            </div>

            <!-- Special Hours Times (Hidden for Closures) -->
            <div id="special-time-row" class="flex flex-col gap-2" style="${isClosedVal ? 'display:none;' : 'display:flex;'}">
              <div class="flex justify-between items-center mb-1">
                <span style="font-size:12px; font-weight:700; color:var(--color-on-surface); display:inline-flex; align-items:center; gap:4px;">
                  ${Components.icon('clock', 12)}
                  <span>${I18n.t('s05_exc_shift1_title')}</span>
                </span>
              </div>
              <div class="form-row s05-modal-time-grid" style="display:grid; grid-template-columns: repeat(auto-fit, minmax(130px, 1fr)); gap:10px; align-items: start;">
                <div class="form-group mb-0 s04-time-field">
                  <label class="form-label" style="font-size:11px; font-weight:700; color:var(--color-on-surface-variant);">${I18n.t('s05_exc_open_time')}<span class="required">*</span></label>
                  ${Components.timePicker({ id: 'special-open', value: openTimeVal, fullWidth: true, onChange: 'ScreenS04.validateSpecialHoursTimes()' })}
                </div>
                <div class="form-group mb-0 s04-time-field">
                  <label class="form-label" style="font-size:11px; font-weight:700; color:var(--color-on-surface-variant);">${I18n.t('s05_exc_close_time')}<span class="required">*</span></label>
                  ${Components.timePicker({ id: 'special-close', value: closeTimeVal, fullWidth: true, onChange: 'ScreenS04.validateSpecialHoursTimes()' })}
                </div>
                <div class="form-group mb-0 s04-time-field">
                  <label class="form-label" style="font-size:11px; font-weight:700; color:var(--color-on-surface-variant);">${I18n.t('s05_exc_last_order')}</label>
                  ${Components.timePicker({ id: 'special-lo', value: lastOrderVal, fullWidth: true, onChange: 'ScreenS04.validateSpecialHoursTimes()' })}
                </div>
              </div>
              <div id="special-shift1-warn" class="badge badge--danger mt-1" style="display:none; font-size:11.5px; align-items:center; gap:6px; padding:6px 10px; width:fit-content; background:var(--color-error-container); color:var(--color-error); border:1px solid var(--color-error); border-radius:var(--radius-sm, 6px);">
                ${Components.icon('alertCircle', 14)}
                <span id="special-shift1-warn-text">${I18n.t('s05_exc_close_after_open')}</span>
              </div>

              <!-- Shift 2 Toggle Button (CHK-SCR-S05-INPT-008) -->
              <div id="special-shift2-toggle-wrap" style="${(!isClosedVal && !hasSecondShift && !isReadOnly) ? 'display:flex;' : 'display:none;'} justify-content:flex-start; margin-top:4px;">
                <button type="button" class="btn btn-outline btn-xs" id="special-add-shift2-btn" onclick="ScreenS04.toggleSpecialShift2()" style="font-size:11.5px; display:inline-flex; align-items:center; gap:6px;">
                  ${Components.icon('plus', 12)}
                  <span>${I18n.t('s04_add_shift2')}</span>
                </button>
              </div>

              <!-- Shift 2 Controls (Split Shift) -->
              <div id="special-shift2-wrap" style="${(!isClosedVal && hasSecondShift) ? 'display:block;' : 'display:none;'} margin-top:8px; padding:12px 14px; background:var(--color-surface-container-low); border-radius:var(--radius-md, 8px); border:1px dashed var(--color-outline-variant);">
                <div class="flex justify-between items-center mb-2">
                  <span style="font-size:12px; font-weight:700; color:var(--color-on-surface); display:inline-flex; align-items:center; gap:6px;">
                    ${Components.icon('clock', 12)}
                    <span>${I18n.t('s04_shift2_title')}</span>
                  </span>
                  ${!isReadOnly ? `
                    <button type="button" class="btn btn-ghost btn-xs text-danger" onclick="ScreenS04.removeSpecialShift2()" style="font-size:11px; padding:2px 8px; min-height:24px; color:var(--color-error); display:inline-flex; align-items:center; gap:4px;">
                      ${Components.icon('trash', 12)}
                      <span>${I18n.t('s04_remove_shift2')}</span>
                    </button>
                  ` : ''}
                </div>
                <div class="form-row s05-modal-time-grid" style="display:grid; grid-template-columns: repeat(auto-fit, minmax(130px, 1fr)); gap:10px; align-items: start;">
                  <div class="form-group mb-0 s04-time-field">
                    <label class="form-label" style="font-size:11px; font-weight:700; color:var(--color-on-surface-variant);">${I18n.t('s05_exc_shift2_open')}<span class="required">*</span></label>
                    ${Components.timePicker({ id: 'special-open-2', value: shift2OpenVal, fullWidth: true, onChange: 'ScreenS04.validateSpecialHoursTimes()' })}
                  </div>
                  <div class="form-group mb-0 s04-time-field">
                    <label class="form-label" style="font-size:11px; font-weight:700; color:var(--color-on-surface-variant);">${I18n.t('s05_exc_shift2_close')}<span class="required">*</span></label>
                    ${Components.timePicker({ id: 'special-close-2', value: shift2CloseVal, fullWidth: true, onChange: 'ScreenS04.validateSpecialHoursTimes()' })}
                  </div>
                  <div class="form-group mb-0 s04-time-field">
                    <label class="form-label" style="font-size:11px; font-weight:700; color:var(--color-on-surface-variant);">${I18n.t('s05_exc_shift2_lo')}</label>
                    ${Components.timePicker({ id: 'special-lo-2', value: shift2LoVal, fullWidth: true, onChange: 'ScreenS04.validateSpecialHoursTimes()' })}
                  </div>
                </div>
                <div id="special-shift2-warn" class="badge badge--danger mt-1" style="display:none; font-size:11.5px; align-items:center; gap:6px; padding:6px 10px; width:fit-content; background:var(--color-error-container); color:var(--color-error); border:1px solid var(--color-error); border-radius:var(--radius-sm, 6px);">
                  ${Components.icon('alertCircle', 14)}
                  <span id="special-shift2-warn-text">${I18n.t('s05_exc_shift2_close_after')}</span>
                </div>
              </div>
            </div>

            <!-- Public Note Input with Maxlength 200 and Dynamic Counter (CHK-SCR-S05-VALD-009) -->
            <div class="form-group mb-0">
              <div class="flex justify-between items-center mb-1">
                <label class="form-label mb-0" style="font-size:12px; font-weight:600; color:var(--color-on-surface-variant);">${I18n.t('s04_public_note')}</label>
                <span id="special-note-counter" style="font-size:11px; color:var(--color-on-surface-variant);">${noteVal.length} / 200</span>
              </div>
              <input type="text" class="form-input" id="special-note" value="${noteVal.replace(/"/g, '&quot;')}" ${isReadOnly ? 'disabled readonly' : ''} placeholder="${I18n.t('s05_exc_note_placeholder')}" maxlength="200" oninput="ScreenS04.updateNoteCounter(this.value)" style="background:var(--color-surface-container-low); border:1.5px solid var(--color-outline-variant); height:38px;">
            </div>
          </div>
          <div class="modal__footer flex justify-between items-center" style="flex-shrink:0; background:var(--color-surface); border-top:1px solid var(--color-outline-variant); border-radius:0 0 var(--radius-lg, 12px) var(--radius-lg, 12px); padding:14px 20px;">
            <div>
              ${(!isReadOnly && existingItem) ? `
                <button type="button" class="btn btn-danger btn-sm" onclick="ScreenS04.deleteSpecialHour(${existingItem.id})" style="display:inline-flex; align-items:center; gap:6px;">
                  ${Components.icon('trash', 14)}
                  <span>Delete</span>
                </button>
              ` : `
                <button type="button" class="btn btn-outline btn-sm" onclick="ScreenS04.closeSpecialHourModal()">${isReadOnly ? 'Close' : (I18n.t('cancel'))}</button>
              `}
            </div>
            <div style="display:flex; align-items:center; gap:8px;">
              ${!isReadOnly ? `
                ${existingItem ? `
                  <button type="button" class="btn btn-ghost" onclick="ScreenS04.closeSpecialHourModal()">${I18n.t('cancel')}</button>
                ` : ''}
                <button type="button" class="btn btn-primary" onclick="ScreenS04.saveSpecialHour()">${saveBtnLabel}</button>
              ` : ''}
            </div>
          </div>
        </div>
      </div>
    `;
    const existing = document.getElementById('special-hour-modal');
    if (existing) existing.remove();
    const div = document.createElement('div');
    div.innerHTML = modalHtml;
    document.body.appendChild(div.firstElementChild);

    const sInp = document.getElementById('special-start-date');
    const eInp = document.getElementById('special-end-date');
    if (sInp) sInp.addEventListener('change', updateRangeDaysCount);
    if (eInp) eInp.addEventListener('change', updateRangeDaysCount);

    const mBody = document.querySelector('#special-hour-modal .modal__body');
    if (mBody) {
      mBody.scrollTop = 0;
    }

    updateRangeDaysCount();
    validateSpecialHoursTimes();
  }

  // Real-Time Inline Validation for Operating Exception Modal Times
  function validateSpecialHoursTimes() {
    const isClosedRadio = document.querySelector('input[name="special-is-closed"]:checked');
    const isClosed = isClosedRadio ? isClosedRadio.value === 'true' : false;
    const saveBtn = document.querySelector('#special-hour-modal .btn-primary');

    if (isClosed) {
      const warn1 = document.getElementById('special-shift1-warn');
      const warn2 = document.getElementById('special-shift2-warn');
      if (warn1) warn1.style.display = 'none';
      if (warn2) warn2.style.display = 'none';
      if (saveBtn) {
        saveBtn.removeAttribute('disabled');
        saveBtn.style.opacity = '1';
        saveBtn.style.cursor = 'pointer';
      }
      return true;
    }

    const openEl = document.getElementById('special-open');
    const closeEl = document.getElementById('special-close');
    const loEl = document.getElementById('special-lo');
    const warn1 = document.getElementById('special-shift1-warn');
    const warn1Text = document.getElementById('special-shift1-warn-text');

    let isValid = true;

    if (openEl && closeEl) {
      const open = openEl.value.trim();
      const close = closeEl.value.trim();
      const lo = loEl ? loEl.value.trim() : '';
      const isSpanningMidnight = close <= '06:00' && open >= '12:00';
      const closeWrap = document.getElementById('special-close_wrapper');

      if (close && open && close <= open && !isSpanningMidnight) {
        isValid = false;
        if (warn1) {
          warn1.style.display = 'inline-flex';
          if (warn1Text) warn1Text.textContent = 'Closing time must be after opening time (or early morning for overnight shifts).';
        }
        if (closeWrap) closeWrap.style.outline = '2px solid var(--color-error)';
      } else if (lo && close && !isSpanningMidnight && (lo < open || lo > close)) {
        isValid = false;
        if (warn1) {
          warn1.style.display = 'inline-flex';
          if (warn1Text) warn1Text.textContent = 'Last order must be between Open Time and Close Time.';
        }
        if (closeWrap) closeWrap.style.outline = '';
      } else {
        if (warn1) warn1.style.display = 'none';
        if (closeWrap) closeWrap.style.outline = '';
      }
    }

    // Shift 2 check
    const shift2Wrap = document.getElementById('special-shift2-wrap');
    const hasShift2 = shift2Wrap && shift2Wrap.style.display !== 'none';
    if (hasShift2) {
      const s2OpenEl = document.getElementById('special-open-2');
      const s2CloseEl = document.getElementById('special-close-2');
      const s2LoEl = document.getElementById('special-lo-2');
      const warn2 = document.getElementById('special-shift2-warn');
      const warn2Text = document.getElementById('special-shift2-warn-text');

      if (s2OpenEl && s2CloseEl) {
        const s2Open = s2OpenEl.value.trim();
        const s2Close = s2CloseEl.value.trim();
        const s2Lo = s2LoEl ? s2LoEl.value.trim() : '';
        const isS2Overnight = s2Close <= '06:00' && s2Open >= '12:00';
        const s2CloseWrap = document.getElementById('special-close-2_wrapper');

        if (s2Close && s2Open && s2Close <= s2Open && !isS2Overnight) {
          isValid = false;
          if (warn2) {
            warn2.style.display = 'inline-flex';
            if (warn2Text) warn2Text.textContent = 'Shift 2 Close Time must be after Shift 2 Open Time.';
          }
          if (s2CloseWrap) s2CloseWrap.style.outline = '2px solid var(--color-error)';
        } else if (s2Lo && s2Close && !isS2Overnight && (s2Lo < s2Open || s2Lo > s2Close)) {
          isValid = false;
          if (warn2) {
            warn2.style.display = 'inline-flex';
            if (warn2Text) warn2Text.textContent = 'Shift 2 Last order must be between Open Time and Close Time.';
          }
          if (s2CloseWrap) s2CloseWrap.style.outline = '';
        } else {
          if (warn2) warn2.style.display = 'none';
          if (s2CloseWrap) s2CloseWrap.style.outline = '';
        }
      }
    }

    if (saveBtn) {
      if (!isValid) {
        saveBtn.setAttribute('disabled', 'disabled');
        saveBtn.style.opacity = '0.5';
        saveBtn.style.cursor = 'not-allowed';
      } else {
        saveBtn.removeAttribute('disabled');
        saveBtn.style.opacity = '1';
        saveBtn.style.cursor = 'pointer';
      }
    }

    return isValid;
  }

  // Save Special Hour with Full Validations (CHK-SCR-S05-VALD-007, -008, -009, CHK-SCR-S05-INPT-008, CHK-SCR-S05-DB-003)
  function saveSpecialHour() {
    if (!canEditBookingSettings()) return;
    const isClosedRadio = document.querySelector('input[name="special-is-closed"]:checked');
    const is_closed = isClosedRadio ? isClosedRadio.value === 'true' : true;

    if (!is_closed && !validateSpecialHoursTimes()) {
      showToast('error', I18n.t('s05_toast_val_err'), I18n.t('s05_toast_invalid_shift_hrs'));
      return;
    }
    const dateModeRadio = document.querySelector('input[name="special-date-mode"]:checked');
    const isRangeMode = dateModeRadio ? dateModeRadio.value === 'range' : false;

    let special_date = '';
    let end_date = '';

    if (isRangeMode) {
      const startEl = document.getElementById('special-start-date');
      const endEl = document.getElementById('special-end-date');
      special_date = startEl ? startEl.value.trim() : '';
      end_date = endEl ? endEl.value.trim() : '';

      if (!special_date || !end_date) {
        showToast('error', I18n.t('s05_toast_val_err'), I18n.t('s05_toast_select_both_dates'));
        return;
      }
      if (end_date < special_date) {
        showToast('error', I18n.t('s05_toast_val_err'), I18n.t('s05_toast_end_before_start'));
        return;
      }
    } else {
      const dateInput = document.getElementById('special-date');
      special_date = dateInput ? dateInput.value.trim() : '';
      end_date = special_date;

      if (!special_date) {
        showToast('error', I18n.t('s05_toast_val_err'), I18n.t('s05_toast_select_exc_date'));
        return;
      }
    }

    const noteInput = document.getElementById('special-note');
    const note = noteInput ? noteInput.value.trim() : '';

    // CHK-SCR-S05-VALD-007: special_date >= current date (today) for new exceptions
    const todayStr = getTodayIso();
    if (!editingExceptionId && special_date < todayStr) {
      showToast('error', I18n.t('s05_toast_val_err'), I18n.t('s05_toast_exc_date_future'));
      return;
    }

    // Identify target date being edited to exclude companion shifts from duplicate collision
    const existing = editingExceptionId ? specialHours.find(h => h.id === editingExceptionId) : null;
    const oldSpecialDate = existing ? existing.special_date : null;

    // Overlap / duplicate check with other dates (exclude current date being edited)
    const isOverlap = specialHours.some(h => {
      if (oldSpecialDate && h.special_date === oldSpecialDate) return false;
      if (editingExceptionId && h.id === editingExceptionId) return false;
      const hEnd = h.end_date || h.special_date;
      return (special_date <= hEnd && end_date >= h.special_date);
    });

    if (isOverlap) {
      showToast('error', I18n.t('s05_toast_date_conflict'), I18n.t('s05_toast_date_conflict_desc'));
      return;
    }

    // CHK-SCR-S05-VALD-009: Maxlength 200 enforcement
    if (note && note.length > 200) {
      showToast('error', I18n.t('s05_toast_val_err'), I18n.t('s05_toast_note_max'));
      return;
    }

    let open_time = null;
    let close_time = null;
    let last_order_time = null;

    let hasShift2 = false;
    let shift2_open = null;
    let shift2_close = null;
    let shift2_lo = null;

    // CHK-SCR-S05-VALD-008: Classification-conditional validation
    if (!is_closed) {
      const openEl = document.getElementById('special-open');
      const closeEl = document.getElementById('special-close');
      const loEl = document.getElementById('special-lo');

      open_time = openEl ? openEl.value.trim() : '';
      close_time = closeEl ? closeEl.value.trim() : '';
      last_order_time = loEl ? loEl.value.trim() || null : null;

      if (!open_time || !close_time) {
        showToast('error', I18n.t('s05_toast_val_err'), I18n.t('s05_toast_special_req_times'));
        return;
      }

      if (close_time <= open_time) {
        // Support overnight shifts spanning past midnight (e.g., 17:00 ~ 02:00)
        const isSpanningMidnight = close_time <= '06:00' && open_time >= '12:00';
        if (!isSpanningMidnight) {
          showToast('error', I18n.t('s05_toast_val_err'), I18n.t('s05_toast_close_after_open'));
          return;
        }
      }
      if (last_order_time && (last_order_time < open_time || (last_order_time > close_time && close_time > open_time))) {
        showToast('error', I18n.t('s05_toast_val_err'), I18n.t('s05_toast_lo_in_shift1'));
        return;
      }

      // CHK-SCR-S05-INPT-008: Shift 2 Validation (Split Shifts / 中休み on Special Dates)
      const shift2Wrap = document.getElementById('special-shift2-wrap');
      hasShift2 = shift2Wrap && shift2Wrap.style.display !== 'none';
      if (hasShift2) {
        const s2OpenEl = document.getElementById('special-open-2');
        const s2CloseEl = document.getElementById('special-close-2');
        const s2LoEl = document.getElementById('special-lo-2');

        shift2_open = s2OpenEl ? s2OpenEl.value.trim() : '';
        shift2_close = s2CloseEl ? s2CloseEl.value.trim() : '';
        shift2_lo = s2LoEl ? s2LoEl.value.trim() || null : null;

        if (!shift2_open || !shift2_close) {
          showToast('error', I18n.t('s05_toast_val_err'), I18n.t('s05_toast_shift2_req'));
          return;
        }
        if (shift2_close <= shift2_open) {
          const isS2Overnight = shift2_close <= '06:00' && shift2_open >= '12:00';
          if (!isS2Overnight) {
            showToast('error', I18n.t('s05_toast_val_err'), I18n.t('s05_toast_shift2_close_after'));
            return;
          }
        }
        if (shift2_open < close_time && !(close_time <= '06:00' && open_time >= '12:00')) {
          showToast('error', I18n.t('s05_toast_val_err'), I18n.t('s05_toast_shift2_after_shift1'));
          return;
        }
        if (shift2_lo && (shift2_lo < shift2_open || (shift2_lo > shift2_close && shift2_close > shift2_open))) {
          showToast('error', I18n.t('s05_toast_val_err'), I18n.t('s05_toast_shift2_lo_range'));
          return;
        }
      }
    } else {
      // Enforce strict NULLs for closures
      open_time = null;
      close_time = null;
      last_order_time = null;
    }

    const isRange = end_date && end_date !== special_date;
    const sDate = new Date(special_date);
    const eDate = new Date(end_date);
    const daysCount = isRange ? (Math.round((eDate - sDate) / (1000 * 60 * 60 * 24)) + 1) : 1;

    const noteToSave = note || (is_closed ? (isRange ? `Holiday Closure (${daysCount} Days)` : 'Temporary Closure') : (hasShift2 ? 'Special Operating Hours (Split Shift)' : 'Special Operating Hours'));

    const data = { editingId: editingExceptionId, oldSpecialDate, special_date, end_date, is_closed,
      open_time, close_time, last_order_time, noteToSave, hasShift2, shift2_open, shift2_close, shift2_lo, isRange, daysCount };
    if (!is_closed) {
      commitSpecialHour(data);
      return;
    }
    const branchId = Components.getActiveBranchId();
    const bookings = MockData.slotCapacity.futureBookings(branchId)
      .filter(booking => booking.date >= special_date && booking.date <= end_date);
    const pending = bookings.filter(booking => booking.status === 'pending').length;
    const confirmed = bookings.filter(booking => booking.status === 'confirmed').length;
    Components.modal({
      id: 's05-closure-review',
      title: I18n.t('s05_closure_review'),
      size: 'sm',
      content: `
        <p class="text-sm">${isRange ? `${special_date} – ${end_date}` : special_date}</p>
        <ul class="flex flex-col gap-2">
          <li>${I18n.t('s05_closure_pending', { count: pending })}</li>
          <li>${I18n.t('s05_closure_confirmed', { count: confirmed })}</li>
        </ul>
        <p class="text-sm">${I18n.t('s05_closure_keep_bookings')}</p>
      `,
      cancelText: I18n.t('cancel'),
      confirmText: I18n.t('s05_closure_save'),
      onConfirm: () => {
        if (canEditBookingSettings() && Components.getActiveBranchId() === branchId) commitSpecialHour(data);
      }
    });
  }

  function commitSpecialHour(data) {
    const { editingId, oldSpecialDate, special_date, end_date, is_closed,
      open_time, close_time, last_order_time, noteToSave, hasShift2, shift2_open, shift2_close, shift2_lo, isRange, daysCount } = data;
    const next = specialHours.filter(h => oldSpecialDate ? h.special_date !== oldSpecialDate : h.id !== editingId);

    const baseId = Date.now();
    if (is_closed) {
      next.push({
        id: baseId,
        special_date,
        end_date,
        is_closed: true,
        open_time: null,
        close_time: null,
        last_order_time: null,
        note: noteToSave
      });
    } else {
      // Shift 1
      next.push({
        id: baseId,
        special_date,
        end_date,
        is_closed: false,
        open_time: open_time,
        close_time: close_time,
        last_order_time: last_order_time,
        note: noteToSave
      });
      // Shift 2 (CHK-SCR-S05-INPT-008 & CHK-SCR-S05-DB-003 uq_shop_special_hours_date_start)
      if (hasShift2 && shift2_open && shift2_close) {
        next.push({
          id: baseId + 1,
          special_date,
          end_date,
          is_closed: false,
          open_time: shift2_open,
          close_time: shift2_close,
          last_order_time: shift2_lo,
          note: noteToSave
        });
      }
    }

    next.sort((a, b) => a.special_date.localeCompare(b.special_date) || (a.open_time || '').localeCompare(b.open_time || ''));
    if (!saveSpecialHoursList(next)) return;
    editingExceptionId = null;
    const successMsg = isRange
      ? `Holiday range for ${special_date} ~ ${end_date} (${daysCount} days) saved successfully.`
      : (hasShift2
        ? `Special hours with split shifts for ${special_date} saved successfully.`
        : `Exception for ${special_date} saved successfully.`);
    showToast('success', I18n.t('s05_toast_exc_scheduled'), successMsg);

    closeSpecialHourModal();
    render();
  }

  function deleteSpecialHour(id) {
    const isStoreLocked = storeStatus === 'suspended' || storeStatus === 'closed';
    if (isStoreLocked) {
      showToast('warning', I18n.t('s05_toast_store_locked'), I18n.t('s05_toast_store_locked_desc'));
      return;
    }
    const item = specialHours.find(h => h.id === id);
    if (!item) return;
    const targetDate = item.special_date;
    const label = (item.end_date && item.end_date !== item.special_date)
      ? `Holiday range (${item.special_date} ~ ${item.end_date})`
      : item.special_date;

    // CHK-SCR-S05-INPT-008: Remove all shifts for this date
    if (!saveSpecialHoursList(specialHours.filter(h => h.special_date !== targetDate))) return;
    editingExceptionId = null;
    closeSpecialHourModal();
    showToast('success', I18n.t('s05_toast_removed_title'), I18n.t('s05_toast_removed_item', { label }));
    render();
  }

  // Section Accordion Toggle Handlers (CHK-SCR-S05-RESP-001)
  function toggleSection(secKey) {
    if (expandedSections[secKey] !== undefined) {
      expandedSections[secKey] = !expandedSections[secKey];
      const panel = document.getElementById('s04-' + secKey);
      if (panel) {
        panel.classList.toggle('is-expanded', expandedSections[secKey]);
        const body = panel.querySelector('.s04-section-body');
        if (body) body.classList.toggle('is-expanded', expandedSections[secKey]);
        const chevron = panel.querySelector('.s04-section-chevron');
        if (chevron) {
          chevron.innerHTML = expandedSections[secKey] ? Components.icon('chevronUp', 18) : Components.icon('chevronDown', 18);
        }
      } else {
        render();
      }
    }
  }

  function toggleAllSections(expand) {
    const shouldExpand = !!expand;
    ['sec1', 'sec2', 'sec3', 'sec4'].forEach(k => {
      expandedSections[k] = shouldExpand;
      const panel = document.getElementById('s04-' + k);
      if (panel) {
        panel.classList.toggle('is-expanded', shouldExpand);
        const body = panel.querySelector('.s04-section-body');
        if (body) body.classList.toggle('is-expanded', shouldExpand);
        const chevron = panel.querySelector('.s04-section-chevron');
        if (chevron) {
          chevron.innerHTML = shouldExpand ? Components.icon('chevronUp', 18) : Components.icon('chevronDown', 18);
        }
      }
    });
    render();
  }

  function toggleAllSectionsUnified() {
    const allExpanded = ['sec1', 'sec2', 'sec3', 'sec4'].every(k => expandedSections[k]);
    toggleAllSections(!allExpanded);
  }

  function setEffectiveType(type) {
    effectiveDateType = type;
    render();
  }

  // CHK-SCR-S05-VALD-001: effective_from >= current date validation
  function setEffectiveDate(val) {
    const todayStr = getTodayIso();
    if (val < todayStr) {
      showToast('error', I18n.t('s05_toast_val_err'), I18n.t('s05_toast_eff_date_future'));
      return;
    }
    effectiveDateVal = val;
    render();
  }

  // Generation History Actions (CHK-SCR-S05-DISP-002)
  function generateSnapshotFromList(items) {
    const dayNames = {
      monday: 'Mon', tuesday: 'Tue', wednesday: 'Wed', thursday: 'Thu',
      friday: 'Fri', saturday: 'Sat', sunday: 'Sun'
    };
    return items.map(item => {
      const shortDay = dayNames[item.day] || item.day;
      if (!item.isOpen) {
        return { day: shortDay, isOpen: false, hours: 'Closed', lastOrder: '—', breakTime: '—' };
      }
      const hoursStr = `${item.open} – ${item.close}`;
      const breakStr = item.hasSecondShift ? `${item.close} – ${item.secondOpen}` : 'None';
      return {
        day: shortDay,
        isOpen: true,
        hours: item.hasSecondShift ? `${item.open}–${item.close}, ${item.secondOpen}–${item.secondClose}` : hoursStr,
        lastOrder: item.lastOrder,
        breakTime: breakStr
      };
    });
  }

  function editGeneration(genId) {
    const isStoreLocked = storeStatus === 'suspended' || storeStatus === 'closed';
    if (isStoreLocked) {
      showToast('warning', I18n.t('s05_toast_store_locked'), I18n.t('s05_toast_store_locked_desc'));
      return;
    }
    const gen = scheduleGenerations.find(g => g.id === genId);
    if (!gen) return;
    if (gen.status !== 'scheduled') {
      showToast('info', I18n.t('s05_toast_ref_only'), I18n.t('s05_toast_ref_only_desc'));
      return;
    }

    // Stash active schedule if not already editing
    if (!editingRevisionId) {
      activeScheduleBackup = JSON.parse(JSON.stringify(list));
    }

    editingRevisionId = gen.id;
    isEditingSchedule = true;
    effectiveDateType = 'specific';
    effectiveDateVal = gen.effectiveFrom;

    // Load revision's operating hours into editor form
    if (gen.listData && Array.isArray(gen.listData) && gen.listData.length === 7) {
      list = JSON.parse(JSON.stringify(gen.listData));
    }

    if (list[0]) {
      batchWeekday = { open: list[0].open || '11:00', close: list[0].close || '22:00', lastOrder: list[0].lastOrder || '21:00' };
    }
    if (list[5]) {
      batchWeekend = { open: list[5].open || '10:00', close: list[5].close || '23:00', lastOrder: list[5].lastOrder || '22:00' };
    }

    showToast('info', I18n.t('s05_toast_loaded_rev'), I18n.t('s05_toast_loaded_rev_desc', { version: gen.version, label: gen.label }));
    pastGenerationsExpanded = false; // Auto-collapse timeline card to remove visual clutter
    render();

    // Auto-scroll smoothly to schedule editor header banner
    setTimeout(() => {
      const target = document.getElementById('s05-sticky-revision-banner') || document.querySelector('.s05-schedule-editor-workspace');
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 60);
  }

  function startEditingActiveSchedule() {
    const isStoreLocked = storeStatus === 'suspended' || storeStatus === 'closed';
    if (isStoreLocked) {
      showToast('warning', I18n.t('s05_toast_store_locked'), I18n.t('s05_toast_store_locked_desc'));
      return;
    }
    if (!editingRevisionId && !activeScheduleBackup) {
      activeScheduleBackup = JSON.parse(JSON.stringify(list));
    }
    isEditingSchedule = true;
    editingRevisionId = null;
    effectiveDateType = 'immediate';
    showToast('info', I18n.t('s05_toast_edit_active'), I18n.t('s05_toast_edit_active_desc'));
    render();
    setTimeout(() => {
      const target = document.getElementById('s05-sticky-revision-banner') || document.querySelector('.s05-schedule-editor-workspace');
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 60);
  }

  function cancelEditingSchedule() {
    if (activeScheduleBackup) {
      list = JSON.parse(JSON.stringify(activeScheduleBackup));
      activeScheduleBackup = null;
    }
    isEditingSchedule = false;
    editingRevisionId = null;
    effectiveDateType = 'immediate';

    if (list[0]) {
      batchWeekday = { open: list[0].open || '11:00', close: list[0].close || '22:00', lastOrder: list[0].lastOrder || '21:00' };
    }
    if (list[5]) {
      batchWeekend = { open: list[5].open || '10:00', close: list[5].close || '23:00', lastOrder: list[5].lastOrder || '22:00' };
    }

    showToast('info', I18n.t('s05_toast_cancelled_title'), I18n.t('s05_toast_returned_overview'));
    render();
  }

  function exitRevisionMode() {
    cancelEditingSchedule();
  }

  function editActiveGeneration() {
    startEditingActiveSchedule();
  }

  function cloneGeneration(genId) {
    const isStoreLocked = storeStatus === 'suspended' || storeStatus === 'closed';
    if (isStoreLocked) {
      showToast('warning', I18n.t('s05_toast_store_locked'), I18n.t('s05_toast_store_locked_desc'));
      return;
    }
    const gen = scheduleGenerations.find(g => g.id === genId);
    if (!gen) return;

    if (!editingRevisionId && !activeScheduleBackup) {
      activeScheduleBackup = JSON.parse(JSON.stringify(list));
    }

    // Load hours into editor form
    if (gen.listData && Array.isArray(gen.listData) && gen.listData.length === 7) {
      list = JSON.parse(JSON.stringify(gen.listData));
    }

    if (list[0]) {
      batchWeekday = { open: list[0].open || '11:00', close: list[0].close || '22:00', lastOrder: list[0].lastOrder || '21:00' };
    }
    if (list[5]) {
      batchWeekend = { open: list[5].open || '10:00', close: list[5].close || '23:00', lastOrder: list[5].lastOrder || '22:00' };
    }

    // Set to specific future date or today
    effectiveDateType = 'specific';
    effectiveDateVal = '2026-12-15';
    editingRevisionId = null; // Create as a new draft
    isEditingSchedule = true;
    customizeIndividualDays = true; // Auto-expand individual days

    pastGenerationsExpanded = false;
    render();
    showToast('success', I18n.t('s05_toast_hours_cloned'), I18n.t('s05_toast_hours_cloned_desc', { version: gen.version, label: gen.label }));

    setTimeout(() => {
      const banner = document.getElementById('s05-sticky-revision-banner') || document.querySelector('.s05-schedule-editor-workspace');
      if (banner) {
        banner.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 60);
  }

  let rescheduleTargetDateVal = '';

  function promptRescheduleGeneration(genId) {
    const isStoreLocked = storeStatus === 'suspended' || storeStatus === 'closed';
    if (isStoreLocked) {
      showToast('warning', I18n.t('s05_toast_store_locked'), I18n.t('s05_toast_store_locked_desc'));
      return;
    }
    const gen = scheduleGenerations.find(g => g.id === genId);
    if (!gen || gen.status !== 'scheduled') return;

    rescheduleTargetDateVal = gen.effectiveFrom;
    const modalId = 's05-reschedule-modal';
    const old = document.getElementById(modalId);
    if (old) old.remove();

    const div = document.createElement('div');
    div.id = modalId;
    div.className = 'modal-backdrop flex items-center justify-center animate-fade-in';
    div.style.cssText = 'position:fixed; inset:0; z-index:99999; background:color-mix(in srgb, var(--color-on-surface) 55%, transparent); display:flex; align-items:center; justify-content:center; padding:16px; backdrop-filter:blur(2px);';

    div.innerHTML = `
      <div class="modal card animate-scale-up" style="max-width:440px; width:100%; border-radius:var(--radius-lg, 14px); background:var(--color-surface); border:1px solid var(--color-outline-variant); box-shadow:var(--shadow-lg); padding:0;">
        <div style="padding:16px 20px; border-bottom:1px solid var(--color-outline-variant); display:flex; justify-content:space-between; align-items:center; background:var(--color-surface-container-low); border-radius:var(--radius-lg, 14px) var(--radius-lg, 14px) 0 0;">
          <h4 style="font-weight:700; color:var(--color-on-surface); margin:0; display:inline-flex; align-items:center; gap:8px; font-size:15px;">
            ${Components.icon('calendar', 18)}
            <span>Reschedule Effective Date</span>
          </h4>
          <button type="button" class="btn btn-ghost btn-sm" onclick="document.getElementById('${modalId}').remove()" style="padding:4px; min-height:auto;">
            ${Components.icon('x', 16)}
          </button>
        </div>

        <div style="padding:20px; font-size:13px; color:var(--color-on-surface); line-height:1.55; display:flex; flex-direction:column; gap:16px;">
          <div>
            <div style="font-size:12px; color:var(--color-on-surface-variant); margin-bottom:4px; font-weight:600;">Revision:</div>
            <div style="font-weight:700; font-size:14px; display:inline-flex; align-items:center; gap:8px;">
              <span>${gen.label}</span>
              <span class="badge badge--primary" style="font-size:11px; padding:2px 7px;">${gen.version}</span>
            </div>
          </div>

          <div>
            <label style="display:block; font-size:12px; font-weight:700; margin-bottom:6px; color:var(--color-on-surface);">
              New Effective Date
            </label>
            <div>
              ${Components.datePicker({
                id: 's05-reschedule-picker',
                value: gen.effectiveFrom,
                onChange: 'ScreenS04.onRescheduleDateChange(value)'
              })}
            </div>
            <div style="font-size:11.5px; color:var(--color-on-surface-variant); margin-top:6px;">
              Currently scheduled for: <strong style="color:var(--color-on-surface);">${gen.effectiveFrom}</strong>
            </div>
          </div>
        </div>

        <div style="padding:14px 20px; border-top:1px solid var(--color-outline-variant); display:flex; justify-content:flex-end; gap:10px; background:var(--color-surface-container-lowest); border-radius:0 0 var(--radius-lg, 14px) var(--radius-lg, 14px);">
          <button type="button" class="btn btn-secondary btn-sm" onclick="document.getElementById('${modalId}').remove()" style="min-height:38px;">
            Cancel
          </button>
          <button type="button" class="btn btn-primary btn-sm" onclick="ScreenS04.confirmRescheduleGeneration('${gen.id}')" style="display:inline-flex; align-items:center; gap:6px; min-height:38px; font-weight:700;">
            ${Components.icon('check', 14)}
            <span>Save Date</span>
          </button>
        </div>
      </div>
    `;
    document.body.appendChild(div);
  }

  function onRescheduleDateChange(newVal) {
    if (newVal) {
      rescheduleTargetDateVal = newVal;
    }
  }

  function confirmRescheduleGeneration(genId) {
    const modal = document.getElementById('s05-reschedule-modal');
    if (modal) modal.remove();

    const gen = scheduleGenerations.find(g => g.id === genId);
    if (!gen || !rescheduleTargetDateVal) return;

    const oldDate = gen.effectiveFrom;
    const newDate = rescheduleTargetDateVal;

    gen.effectiveFrom = newDate;
    gen.note = `Rescheduled to take effect on ${newDate}`;

    // If currently editing this revision, sync effectiveDateVal
    if (editingRevisionId === gen.id) {
      effectiveDateVal = newDate;
    }

    // Re-sort scheduleGenerations descending
    scheduleGenerations.sort((a, b) => b.effectiveFrom.localeCompare(a.effectiveFrom));

    showToast('success', I18n.t('s05_toast_rescheduled'), I18n.t('s05_toast_rescheduled_desc', { version: gen.version, label: gen.label, date: newDate }));
    render();
  }

  let scheduleUpcomingTargetDateVal = '';

  function promptScheduleUpcoming(genId) {
    const isStoreLocked = storeStatus === 'suspended' || storeStatus === 'closed';
    if (isStoreLocked) {
      showToast('warning', I18n.t('s05_toast_store_locked'), I18n.t('s05_toast_store_locked_desc'));
      return;
    }
    const gen = scheduleGenerations.find(g => g.id === genId);
    if (!gen) return;

    // Default to future date (e.g., 2026-12-01 if 2026-11-01 is taken)
    const existingDates = scheduleGenerations.filter(g => g.status === 'scheduled').map(g => g.effectiveFrom);
    scheduleUpcomingTargetDateVal = existingDates.includes('2026-11-01') ? '2026-12-01' : '2026-11-01';

    const modalId = 's05-schedule-upcoming-modal';
    const old = document.getElementById(modalId);
    if (old) old.remove();

    const div = document.createElement('div');
    div.id = modalId;
    div.className = 'modal-backdrop flex items-center justify-center animate-fade-in';
    div.style.cssText = 'position:fixed; inset:0; z-index:99999; background:color-mix(in srgb, var(--color-on-surface) 55%, transparent); display:flex; align-items:center; justify-content:center; padding:16px; backdrop-filter:blur(2px);';

    div.innerHTML = `
      <div class="modal card animate-scale-up" style="max-width:440px; width:100%; border-radius:var(--radius-lg, 14px); background:var(--color-surface); border:1px solid var(--color-outline-variant); box-shadow:var(--shadow-lg); padding:0;">
        <div style="padding:16px 20px; border-bottom:1px solid var(--color-outline-variant); display:flex; justify-content:space-between; align-items:center; background:var(--color-surface-container-low); border-radius:var(--radius-lg, 14px) var(--radius-lg, 14px) 0 0;">
          <h4 style="font-weight:700; color:var(--color-on-surface); margin:0; display:inline-flex; align-items:center; gap:8px; font-size:15px;">
            ${Components.icon('calendar', 18)}
            <span>Schedule as Upcoming Revision</span>
          </h4>
          <button type="button" class="btn btn-ghost btn-sm" onclick="document.getElementById('${modalId}').remove()" style="padding:4px; min-height:auto;">
            ${Components.icon('x', 16)}
          </button>
        </div>

        <div style="padding:20px; font-size:13px; color:var(--color-on-surface); line-height:1.55; display:flex; flex-direction:column; gap:16px;">
          <div>
            <div style="font-size:12px; color:var(--color-on-surface-variant); margin-bottom:4px; font-weight:600;">Source Version:</div>
            <div style="font-weight:700; font-size:14px; display:inline-flex; align-items:center; gap:8px;">
              <span>${gen.label}</span>
              <span class="badge badge--neutral" style="font-size:11px; padding:2px 7px;">${gen.version}</span>
              <span class="badge" style="font-size:10.5px; background:var(--color-surface-container-high); color:var(--color-on-surface-variant);">${gen.effectiveFrom}</span>
            </div>
          </div>

          <div>
            <label style="display:block; font-size:12px; font-weight:700; margin-bottom:6px; color:var(--color-on-surface);">
              Target Effective Date
            </label>
            <div>
              ${Components.datePicker({
                id: 's05-schedule-upcoming-picker',
                value: scheduleUpcomingTargetDateVal,
                onChange: 'ScreenS04.onScheduleUpcomingDateChange(value)'
              })}
            </div>
          </div>
        </div>

        <div style="padding:14px 20px; border-top:1px solid var(--color-outline-variant); display:flex; justify-content:flex-end; gap:10px; background:var(--color-surface-container-lowest); border-radius:0 0 var(--radius-lg, 14px) var(--radius-lg, 14px);">
          <button type="button" class="btn btn-secondary btn-sm" onclick="document.getElementById('${modalId}').remove()" style="min-height:38px;">
            Cancel
          </button>
          <button type="button" class="btn btn-primary btn-sm" onclick="ScreenS04.confirmScheduleUpcoming('${gen.id}')" style="display:inline-flex; align-items:center; gap:6px; min-height:38px; font-weight:700;">
            ${Components.icon('check', 14)}
            <span>Schedule Revision</span>
          </button>
        </div>
      </div>
    `;
    document.body.appendChild(div);
  }

  function onScheduleUpcomingDateChange(newVal) {
    if (newVal) {
      scheduleUpcomingTargetDateVal = newVal;
    }
  }

  function confirmScheduleUpcoming(genId) {
    const isStoreLocked = storeStatus === 'suspended' || storeStatus === 'closed';
    if (isStoreLocked) {
      showToast('warning', I18n.t('s05_toast_store_locked'), I18n.t('s05_toast_store_locked_desc'));
      return;
    }
    const gen = scheduleGenerations.find(g => g.id === genId);
    if (!gen) return;

    const modal = document.getElementById('s05-schedule-upcoming-modal');
    if (modal) modal.remove();

    const targetDate = scheduleUpcomingTargetDateVal || '2026-12-01';
    const nextVer = `v2.${scheduleGenerations.length}`;

    // Create new scheduled revision
    const newGen = {
      id: `gen-${targetDate}-${Date.now()}`,
      effectiveFrom: targetDate,
      status: 'scheduled',
      label: `${gen.label} (Upcoming)`,
      version: nextVer,
      note: `Scheduled from ${gen.version} to take effect on ${targetDate}`,
      listData: JSON.parse(JSON.stringify(gen.listData || list)),
      scheduleSnapshot: gen.scheduleSnapshot ? JSON.parse(JSON.stringify(gen.scheduleSnapshot)) : generateSnapshotFromList(gen.listData || list)
    };

    scheduleGenerations.unshift(newGen);
    scheduleGenerations.sort((a, b) => b.effectiveFrom.localeCompare(a.effectiveFrom));

    showToast('success', I18n.t('s05_toast_rev_scheduled'), I18n.t('s05_toast_rev_scheduled_desc', { newVer: newGen.version, date: targetDate, version: gen.version, label: gen.label }));
    render();

    setTimeout(() => {
      const card = document.getElementById('s05-timeline-accordion') || document.querySelector('.s05-timeline-row');
      if (card) {
        card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    }, 100);
  }

  let newRevisionLabelVal = 'Upcoming Season Operating Hours';
  let newRevisionDateVal = '2026-12-01';
  let newRevisionBaseTemplateVal = 'active';

  function promptCreateScheduleRevision() {
    const isStoreLocked = storeStatus === 'suspended' || storeStatus === 'closed';
    if (isStoreLocked) {
      showToast('warning', I18n.t('s05_toast_store_locked'), I18n.t('s05_toast_store_locked_desc'));
      return;
    }

    const existingDates = scheduleGenerations.filter(g => g.status === 'scheduled').map(g => g.effectiveFrom);
    if (!existingDates.includes('2026-12-01')) {
      newRevisionDateVal = '2026-12-01';
    } else {
      newRevisionDateVal = '2027-01-01';
    }
    newRevisionLabelVal = 'Upcoming Season Operating Hours';
    newRevisionBaseTemplateVal = 'active';

    const modalId = 's05-create-revision-modal';
    const old = document.getElementById(modalId);
    if (old) old.remove();

    const div = document.createElement('div');
    div.id = modalId;
    div.className = 'modal-backdrop flex items-center justify-center animate-fade-in';
    div.style.cssText = 'position:fixed; inset:0; z-index:99999; background:color-mix(in srgb, var(--color-on-surface) 55%, transparent); display:flex; align-items:center; justify-content:center; padding:16px; backdrop-filter:blur(2px);';

    div.innerHTML = `
      <div class="modal card animate-scale-up" style="max-width:440px; width:100%; border-radius:var(--radius-lg, 14px); background:var(--color-surface); border:1px solid var(--color-outline-variant); box-shadow:var(--shadow-lg); padding:0;">
        <div style="padding:16px 20px; border-bottom:1px solid var(--color-outline-variant); display:flex; justify-content:space-between; align-items:center; background:var(--color-surface-container-low); border-radius:var(--radius-lg, 14px) var(--radius-lg, 14px) 0 0;">
          <h4 style="font-weight:700; color:var(--color-on-surface); margin:0; display:inline-flex; align-items:center; gap:8px; font-size:15px;">
            ${Components.icon('calendar', 18)}
            <span>Add New Schedule Revision</span>
          </h4>
          <button type="button" class="btn btn-ghost btn-sm" onclick="document.getElementById('${modalId}').remove()" style="padding:4px; min-height:auto;">
            ${Components.icon('x', 16)}
          </button>
        </div>

        <div style="padding:20px; font-size:13px; color:var(--color-on-surface); line-height:1.55; display:flex; flex-direction:column; gap:16px;">
          <!-- Field 1: Revision Name -->
          <div>
            <label for="s05-input-rev-label" style="display:block; font-size:12px; font-weight:700; margin-bottom:6px; color:var(--color-on-surface);">
              Revision Name
            </label>
            <input type="text" id="s05-input-rev-label" class="form-input" value="${newRevisionLabelVal}" placeholder="${I18n.t('s05_revision_label_placeholder')}" oninput="ScreenS04.onNewRevisionLabelChange(this.value)" style="width:100%; height:44px; min-height:44px; font-size:13.5px; font-weight:600; padding:0 14px; border-radius:var(--radius-md); border:1.5px solid var(--color-outline-variant); background:var(--color-surface); box-sizing:border-box;">
          </div>

          <!-- Field 2: Target Effective Date -->
          <div>
            <label style="display:block; font-size:12px; font-weight:700; margin-bottom:6px; color:var(--color-on-surface);">
              Effective Date
            </label>
            <div>
              ${Components.datePicker({
                id: 's05-new-revision-date-picker',
                value: newRevisionDateVal,
                onChange: 'ScreenS04.onNewRevisionDateChange(value)'
              })}
            </div>
          </div>

          <!-- Field 3: Base Template / Starting Hours -->
          <div>
            <label style="display:block; font-size:12px; font-weight:700; margin-bottom:6px; color:var(--color-on-surface);">
              Copy Operating Hours From
            </label>
            ${Components.customSelect({
              id: 's05-select-rev-base',
              name: 's05_rev_base',
              value: newRevisionBaseTemplateVal || 'active',
              options: [
                { value: 'active', label: 'Current Active Schedule (v2.0)' },
                ...scheduleGenerations.filter(g => g.status !== 'active').map(g => ({
                  value: g.id,
                  label: `${g.version} (${g.label})`
                })),
                { value: 'clean', label: 'Clean Standard Template (11:00 – 22:00 Everyday)' }
              ],
              onChange: 'ScreenS04.onNewRevisionBaseChange',
              fullWidth: true
            })}
          </div>
        </div>

        <div style="padding:14px 20px; border-top:1px solid var(--color-outline-variant); display:flex; justify-content:flex-end; gap:10px; background:var(--color-surface-container-lowest); border-radius:0 0 var(--radius-lg, 14px) var(--radius-lg, 14px);">
          <button type="button" class="btn btn-secondary btn-sm" onclick="document.getElementById('${modalId}').remove()" style="min-height:38px;">
            Cancel
          </button>
          <button type="button" class="btn btn-primary btn-sm" onclick="ScreenS04.confirmCreateScheduleRevision()" style="display:inline-flex; align-items:center; gap:6px; min-height:38px; font-weight:700;">
            ${Components.icon('check', 14)}
            <span>Create Revision</span>
          </button>
        </div>
      </div>
    `;
    document.body.appendChild(div);
  }

  function onNewRevisionLabelChange(val) {
    newRevisionLabelVal = val;
  }

  function onNewRevisionDateChange(val) {
    if (val) {
      newRevisionDateVal = val;
    }
  }

  function onNewRevisionBaseChange(val) {
    newRevisionBaseTemplateVal = val;
  }

  function confirmCreateScheduleRevision() {
    const isStoreLocked = storeStatus === 'suspended' || storeStatus === 'closed';
    if (isStoreLocked) {
      showToast('warning', I18n.t('s05_toast_store_locked'), I18n.t('s05_toast_store_locked_desc'));
      return;
    }

    const modal = document.getElementById('s05-create-revision-modal');
    if (modal) modal.remove();

    const labelVal = (newRevisionLabelVal && newRevisionLabelVal.trim()) || 'Upcoming Season Hours';
    const targetDate = newRevisionDateVal || '2026-12-01';
    const nextVer = `v2.${scheduleGenerations.length}`;

    // Determine base hours list
    let baseList = null;
    if (newRevisionBaseTemplateVal === 'clean') {
      baseList = [
        { day: 'monday', open: '11:00', close: '22:00', lastOrder: '21:00', isOpen: true, hasSecondShift: false, secondOpen: '17:00', secondClose: '22:00', secondLastOrder: '21:00', closureType: 'weekly', closedWeeks: [1, 2, 3, 4, 5] },
        { day: 'tuesday', open: '11:00', close: '22:00', lastOrder: '21:00', isOpen: true, hasSecondShift: false, secondOpen: '17:00', secondClose: '22:00', secondLastOrder: '21:00', closureType: 'weekly', closedWeeks: [1, 2, 3, 4, 5] },
        { day: 'wednesday', open: '11:00', close: '22:00', lastOrder: '21:00', isOpen: true, hasSecondShift: false, secondOpen: '17:00', secondClose: '22:00', secondLastOrder: '21:00', closureType: 'weekly', closedWeeks: [1, 2, 3, 4, 5] },
        { day: 'thursday', open: '11:00', close: '22:00', lastOrder: '21:00', isOpen: true, hasSecondShift: false, secondOpen: '17:00', secondClose: '22:00', secondLastOrder: '21:00', closureType: 'weekly', closedWeeks: [1, 2, 3, 4, 5] },
        { day: 'friday', open: '11:00', close: '22:00', lastOrder: '21:00', isOpen: true, hasSecondShift: false, secondOpen: '17:00', secondClose: '22:00', secondLastOrder: '21:00', closureType: 'weekly', closedWeeks: [1, 2, 3, 4, 5] },
        { day: 'saturday', open: '10:00', close: '23:00', lastOrder: '22:00', isOpen: true, hasSecondShift: false, secondOpen: '17:00', secondClose: '22:00', secondLastOrder: '21:00', closureType: 'weekly', closedWeeks: [1, 2, 3, 4, 5] },
        { day: 'sunday', open: '10:00', close: '23:00', lastOrder: '22:00', isOpen: true, hasSecondShift: false, secondOpen: '17:00', secondClose: '22:00', secondLastOrder: '21:00', closureType: 'weekly', closedWeeks: [1, 2, 3, 4, 5] }
      ];
    } else if (newRevisionBaseTemplateVal === 'active') {
      const activeGen = scheduleGenerations.find(g => g.status === 'active');
      baseList = (activeGen && activeGen.listData) ? JSON.parse(JSON.stringify(activeGen.listData)) : JSON.parse(JSON.stringify(list));
    } else {
      const chosenGen = scheduleGenerations.find(g => g.id === newRevisionBaseTemplateVal);
      baseList = (chosenGen && chosenGen.listData) ? JSON.parse(JSON.stringify(chosenGen.listData)) : JSON.parse(JSON.stringify(list));
    }

    const newGen = {
      id: `gen-${targetDate}-${Date.now()}`,
      effectiveFrom: targetDate,
      status: 'scheduled',
      label: labelVal,
      version: nextVer,
      note: `New scheduled revision effective from ${targetDate}`,
      listData: JSON.parse(JSON.stringify(baseList)),
      scheduleSnapshot: generateSnapshotFromList(baseList)
    };

    scheduleGenerations.unshift(newGen);
    scheduleGenerations.sort((a, b) => b.effectiveFrom.localeCompare(a.effectiveFrom));

    // Stash active schedule for rollback
    if (!editingRevisionId) {
      activeScheduleBackup = JSON.parse(JSON.stringify(list));
    }

    // Immediately open in revision editing mode
    editingRevisionId = newGen.id;
    effectiveDateType = 'specific';
    effectiveDateVal = newGen.effectiveFrom;
    list = JSON.parse(JSON.stringify(newGen.listData));
    customizeIndividualDays = true;

    if (list[0]) {
      batchWeekday = { open: list[0].open || '11:00', close: list[0].close || '22:00', lastOrder: list[0].lastOrder || '21:00' };
    }
    if (list[5]) {
      batchWeekend = { open: list[5].open || '10:00', close: list[5].close || '23:00', lastOrder: list[5].lastOrder || '22:00' };
    }

    showToast('success', I18n.t('s05_toast_rev_created'), I18n.t('s05_toast_rev_created_desc', { newVer: newGen.version, label: newGen.label, date: targetDate }));
    render();

    setTimeout(() => {
      const target = document.getElementById('s04-batch-card-weekdays') || document.querySelector('.s05-editing-revision-banner') || document.querySelector('.s05-days-container');
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 120);
  }

  function promptActivateGeneration(genId) {
    const isStoreLocked = storeStatus === 'suspended' || storeStatus === 'closed';
    if (isStoreLocked) {
      showToast('warning', I18n.t('s05_toast_store_locked'), I18n.t('s05_toast_store_locked_desc'));
      return;
    }
    const gen = scheduleGenerations.find(g => g.id === genId);
    if (!gen || gen.status === 'active') return;

    const modalId = 's05-confirm-activate-modal';
    const old = document.getElementById(modalId);
    if (old) old.remove();

    const div = document.createElement('div');
    div.id = modalId;
    div.className = 'modal-backdrop flex items-center justify-center animate-fade-in';
    div.innerHTML = `
      <div class="card animate-scale-up" style="max-width:480px; width:92%; border-radius:var(--radius-lg, 16px); background:var(--color-surface); border:1px solid var(--color-outline-variant); box-shadow:var(--shadow-xl); overflow:hidden; padding:0;">
        <div style="padding:18px 24px; border-bottom:1px solid var(--color-outline-variant); display:flex; justify-content:space-between; align-items:center;">
          <div style="display:flex; align-items:center; gap:10px; font-weight:700; font-size:15px; color:var(--color-on-surface);">
            ${Components.icon('checkCircle', 18)}
            <span>Activate Schedule Immediately</span>
          </div>
          <button type="button" onclick="document.getElementById('${modalId}').remove()" style="background:none; border:none; cursor:pointer; color:var(--color-on-surface-variant);">
            ${Components.icon('x', 18)}
          </button>
        </div>
        <div style="padding:22px 24px;">
          <p style="font-size:13.5px; color:var(--color-on-surface); line-height:1.6; margin-top:0; margin-bottom:14px;">
            Are you sure you want to promote <strong>${gen.version} (${gen.label})</strong> to the <strong>Live Active Schedule</strong> immediately?
          </p>
          <div style="background:var(--color-surface-container-low); border:1px solid var(--color-outline-variant); border-radius:var(--radius-md); padding:12px 16px; font-size:12px; color:var(--color-on-surface-variant); margin-bottom:20px; line-height:1.55;">
            • The currently active schedule will be archived automatically.<br>
            • Future booking slots and 24h timeline will synchronize immediately.
          </div>
          <div style="display:flex; justify-content:flex-end; gap:10px;">
            <button type="button" class="btn btn-secondary btn-sm" onclick="document.getElementById('${modalId}').remove()" style="min-height:38px;">
              Cancel
            </button>
            <button type="button" class="btn btn-primary btn-sm" onclick="ScreenS04.confirmActivateGeneration('${gen.id}')" style="display:inline-flex; align-items:center; gap:6px; min-height:38px;">
              ${Components.icon('check', 14)}
              <span>Confirm & Activate Now</span>
            </button>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(div);
  }

  function confirmActivateGeneration(genId) {
    const modal = document.getElementById('s05-confirm-activate-modal');
    if (modal) modal.remove();

    const targetGen = scheduleGenerations.find(g => g.id === genId);
    if (!targetGen) return;

    // Archive current active gen
    const currentActive = scheduleGenerations.find(g => g.status === 'active');
    if (currentActive) {
      currentActive.status = 'archived';
      currentActive.note = `Archived when ${targetGen.version} was activated.`;
    }

    // Promote targetGen
    targetGen.status = 'active';
    targetGen.effectiveFrom = getTodayIso();

    // If it has listData, apply to list
    if (targetGen.listData && Array.isArray(targetGen.listData) && targetGen.listData.length === 7) {
      list = JSON.parse(JSON.stringify(targetGen.listData));
    }
    if (list[0]) {
      batchWeekday = { open: list[0].open || '11:00', close: list[0].close || '22:00', lastOrder: list[0].lastOrder || '21:00' };
    }
    if (list[5]) {
      batchWeekend = { open: list[5].open || '10:00', close: list[5].close || '23:00', lastOrder: list[5].lastOrder || '22:00' };
    }

    if (editingRevisionId === genId) {
      editingRevisionId = null;
      activeScheduleBackup = null;
    }
    effectiveDateType = 'immediate';

    // Auto-expand Customize Individual Days as requested by user
    customizeIndividualDays = true;

    showToast('success', I18n.t('s05_toast_restored_active'), I18n.t('s05_toast_restored_active_desc', { version: targetGen.version }));
    render();

    setTimeout(() => {
      const daysSection = document.getElementById('s04-individual-days-section') || document.querySelector('.s04-days-grid-wrap') || document.querySelector('.s04-accordion-toggle-btn');
      if (daysSection) {
        daysSection.classList.add('s05-highlight-pulse');
        setTimeout(() => daysSection.classList.remove('s05-highlight-pulse'), 1800);
      }
    }, 120);
  }

  function promptDeleteGeneration(genId) {
    const isStoreLocked = storeStatus === 'suspended' || storeStatus === 'closed';
    if (isStoreLocked) {
      showToast('warning', I18n.t('s05_toast_store_locked'), I18n.t('s05_toast_store_locked_desc'));
      return;
    }
    const gen = scheduleGenerations.find(g => g.id === genId);
    if (!gen) return;
    if (gen.status === 'active') {
      showToast('error', I18n.t('s05_toast_cannot_delete'), I18n.t('s05_toast_cannot_delete_active'));
      return;
    }

    const modalId = 's05-confirm-delete-modal';
    const old = document.getElementById(modalId);
    if (old) old.remove();

    const div = document.createElement('div');
    div.id = modalId;
    div.className = 'modal-backdrop flex items-center justify-center animate-fade-in';
    div.innerHTML = `
      <div class="card animate-scale-up" style="max-width:440px; width:92%; border-radius:var(--radius-lg, 16px); background:var(--color-surface); border:1px solid var(--color-outline-variant); box-shadow:var(--shadow-xl); overflow:hidden; padding:0;">
        <div style="padding:18px 24px; border-bottom:1px solid var(--color-outline-variant); display:flex; justify-content:space-between; align-items:center;">
          <div style="display:flex; align-items:center; gap:10px; font-weight:700; font-size:15px; color:var(--color-error);">
            ${Components.icon('trash', 18)}
            <span>Remove Schedule Revision</span>
          </div>
          <button type="button" onclick="document.getElementById('${modalId}').remove()" style="background:none; border:none; cursor:pointer; color:var(--color-on-surface-variant);">
            ${Components.icon('x', 18)}
          </button>
        </div>
        <div style="padding:22px 24px;">
          <p style="font-size:13.5px; color:var(--color-on-surface); line-height:1.6; margin-top:0; margin-bottom:16px;">
            Are you sure you want to permanently remove <strong>${gen.version} (${gen.label})</strong> from the revision history?
          </p>
          <div style="display:flex; justify-content:flex-end; gap:10px;">
            <button type="button" class="btn btn-outline btn-sm" onclick="document.getElementById('${modalId}').remove()" style="min-height:38px;">
              Cancel
            </button>
            <button type="button" class="btn btn-danger btn-sm" onclick="ScreenS04.confirmDeleteGeneration('${gen.id}')" style="display:inline-flex; align-items:center; gap:6px; min-height:38px;">
              ${Components.icon('trash', 14)}
              <span>Delete Revision</span>
            </button>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(div);
  }

  function confirmDeleteGeneration(genId) {
    const modal = document.getElementById('s05-confirm-delete-modal');
    if (modal) modal.remove();

    const gen = scheduleGenerations.find(g => g.id === genId);
    if (!gen || gen.status === 'active') return;

    if (editingRevisionId === genId) {
      if (activeScheduleBackup) {
        list = JSON.parse(JSON.stringify(activeScheduleBackup));
        activeScheduleBackup = null;
      }
      editingRevisionId = null;
      effectiveDateType = 'immediate';
    }

    scheduleGenerations = scheduleGenerations.filter(g => g.id !== genId);
    showToast('success', I18n.t('s05_toast_rev_removed'), I18n.t('s05_toast_rev_removed_desc', { version: gen.version }));
    render();
  }

  function cancelGeneration(genId) {
    const isStoreLocked = storeStatus === 'suspended' || storeStatus === 'closed';
    if (isStoreLocked) {
      showToast('warning', I18n.t('s05_toast_store_locked'), I18n.t('s05_toast_store_locked_desc'));
      return;
    }
    const gen = scheduleGenerations.find(g => g.id === genId);
    if (!gen) return;
    if (gen.status !== 'scheduled') {
      showToast('error', I18n.t('s05_toast_cannot_cancel'), I18n.t('s05_toast_cannot_cancel_desc'));
      return;
    }

    if (editingRevisionId === genId) {
      if (activeScheduleBackup) {
        list = JSON.parse(JSON.stringify(activeScheduleBackup));
        activeScheduleBackup = null;
      }
      editingRevisionId = null;
      effectiveDateType = 'immediate';
    }

    scheduleGenerations = scheduleGenerations.filter(g => g.id !== genId);
    showToast('success', I18n.t('s05_toast_rev_cancelled'), I18n.t('s05_toast_rev_cancelled_desc', { version: gen.version, date: gen.effectiveFrom }));
    render();
  }

  function togglePastGenerations(forceState) {
    if (typeof forceState === 'boolean') {
      pastGenerationsExpanded = forceState;
    } else {
      pastGenerationsExpanded = !pastGenerationsExpanded;
    }
    const card = document.querySelector('.s05-revision-timeline-card');
    if (!card) {
      render();
      return;
    }
    const trigger = card.querySelector('.s05-archive-trigger');
    const chevronWrap = card.querySelector('.s05-chevron-icon-wrap');
    const list = card.querySelector('.s05-archive-list');

    card.classList.toggle('is-expanded', pastGenerationsExpanded);
    if (trigger) trigger.setAttribute('aria-expanded', pastGenerationsExpanded ? 'true' : 'false');
    if (chevronWrap) chevronWrap.innerHTML = Components.icon(pastGenerationsExpanded ? 'chevronDown' : 'chevronRight', 16);
    if (list) {
      list.style.display = pastGenerationsExpanded ? 'flex' : 'none';
    } else {
      render();
    }

    if (pastGenerationsExpanded) {
      card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }

  function openRevisionSnapshotModal(genId) {
    const gen = scheduleGenerations.find(g => g.id === genId);
    if (!gen) return;

    const snapshot = gen.scheduleSnapshot || [
      { day: 'Mon', isOpen: true, hours: '11:00 – 22:00', lastOrder: '21:00', breakTime: '15:00 – 17:00' },
      { day: 'Tue', isOpen: true, hours: '11:00 – 22:00', lastOrder: '21:00', breakTime: '15:00 – 17:00' },
      { day: 'Wed', isOpen: true, hours: '11:00 – 22:00', lastOrder: '21:00', breakTime: '15:00 – 17:00' },
      { day: 'Thu', isOpen: true, hours: '11:00 – 22:00', lastOrder: '21:00', breakTime: '15:00 – 17:00' },
      { day: 'Fri', isOpen: true, hours: '11:00 – 22:00', lastOrder: '21:00', breakTime: '15:00 – 17:00' },
      { day: 'Sat', isOpen: true, hours: '10:00 – 23:00', lastOrder: '22:00', breakTime: 'None' },
      { day: 'Sun', isOpen: true, hours: '10:00 – 23:00', lastOrder: '22:00', breakTime: 'None' }
    ];

    const isScheduled = gen.status === 'scheduled';
    const isActiveGen = gen.status === 'active';
    const statusBadge = isScheduled
      ? `<span class="badge badge--primary" style="font-size:11px; padding:2px 7px;">${I18n.t('s05_status_scheduled')}</span>`
      : (isActiveGen
        ? `<span class="badge badge--success" style="font-size:11px; padding:2px 7px;">${I18n.t('s05_status_active')}</span>`
        : `<span class="badge badge--neutral" style="font-size:11px; padding:2px 7px;">${I18n.t('s05_archived_badge')}</span>`);

    const modalHtml = `
      <div class="modal-backdrop" id="s05-snapshot-modal" onclick="if(event.target===this)this.remove()">
        <div class="modal animate-scale-in" style="max-width:580px; width:92%; background:var(--color-surface); border:1px solid var(--color-outline-variant); border-radius:var(--radius-lg, 12px); box-shadow:var(--shadow-xl); overflow:hidden;">
          <div class="modal__header" style="border-bottom:1px solid var(--color-outline-variant); padding:16px 20px; display:flex; justify-content:space-between; align-items:center;">
            <div style="display:flex; align-items:center; gap:10px;">
              <span style="color:var(--color-primary); display:inline-flex;">${Components.icon('clock', 20)}</span>
              <div>
                <h3 class="modal__title" style="margin:0; font-size:15px; font-weight:700; color:var(--color-on-surface);">
                  ${I18n.t('s05_snapshot_modal_title')}
                </h3>
                <div style="font-size:12px; color:var(--color-on-surface-variant); display:flex; align-items:center; gap:8px; margin-top:2px; flex-wrap:wrap;">
                  <span>${gen.label}</span>
                  <span class="s05-version-chip">${gen.version}</span>
                  ${statusBadge}
                </div>
              </div>
            </div>
            <button class="modal__close" onclick="document.getElementById('s05-snapshot-modal').remove()" style="display:inline-flex; align-items:center; justify-content:center; border:none; background:transparent; cursor:pointer;" aria-label="${I18n.t('close')}">
              ${Components.icon('x', 18)}
            </button>
          </div>

          <div class="modal__body" style="padding:18px 20px; display:flex; flex-direction:column; gap:14px; max-height:68vh; overflow-y:auto;">
            <div style="background:var(--color-surface-container-low); padding:10px 14px; border-radius:var(--radius-md, 8px); border:1px solid var(--color-outline-variant); font-size:12px; color:var(--color-on-surface);">
              <strong>${isScheduled ? I18n.t('s05_takes_effect') : I18n.t('s05_effective_since')}:</strong>
              <span class="tabular-nums font-bold" style="color:var(--color-primary); margin-left:4px;">${gen.effectiveFrom}</span>
              <div style="color:var(--color-on-surface-variant); margin-top:3px; font-size:11.5px; line-height:1.55;">${gen.note || ''}</div>
            </div>

            <div style="overflow-x:auto;">
              <table class="s05-snapshot-table">
                <thead>
                  <tr>
                    <th>Day</th>
                    <th>Status</th>
                    <th>Hours</th>
                    <th>${I18n.t('s05_exc_last_order')}</th>
                    <th>Midday Break</th>
                  </tr>
                </thead>
                <tbody>
                  ${snapshot.map(row => `
                    <tr>
                      <td style="font-weight:700; color:var(--color-on-surface);">${row.day}</td>
                      <td>
                        <span class="badge ${row.isOpen ? 'badge--success' : 'badge--neutral'}" style="font-size:10.5px; padding:2px 6px;">
                          ${row.isOpen ? 'Open' : 'Closed'}
                        </span>
                      </td>
                      <td class="tabular-nums">${row.hours}</td>
                      <td class="tabular-nums">${row.lastOrder}</td>
                      <td>${row.breakTime}</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>

          <div class="modal__footer" style="padding:14px 20px; border-top:1px solid var(--color-outline-variant); display:flex; justify-content:flex-end;">
            <button type="button" class="btn btn-secondary btn-sm" onclick="document.getElementById('s05-snapshot-modal').remove()" style="min-height:38px; padding:0 18px;">
              ${I18n.t('close')}
            </button>
          </div>
        </div>
      </div>
    `;

    const existing = document.getElementById('s05-snapshot-modal');
    if (existing) existing.remove();
    document.body.insertAdjacentHTML('beforeend', modalHtml);
  }

  function setTestRole(role) {
    simulatedRole = role;
    activeDemoStateId = (role === 'shop_staff') ? 'role_staff' : 'role_owner';
    if (Router && Router.authState && Router.authState.shop) {
      Router.authState.shop.role = role;
    }
    showToast('info', I18n.t('s05_toast_role_changed'), I18n.t('s05_toast_role_changed_desc', { role: role === 'shop_owner' ? I18n.t('s05_role_owner') : I18n.t('s05_role_staff') }));
    render();
    if (typeof StateDock !== 'undefined') StateDock.refresh();
  }

  // CHK-SCR-S05-AUTH-003: Operational Status Setter
  function setStoreStatus(status) {
    storeStatus = status;
    activeDemoStateId = 'status_' + status;
    if (typeof MockData !== 'undefined' && MockData.currentShop) {
      MockData.currentShop.status = status;
    }
    showToast(status === 'active' ? 'success' : 'warning', 'Store Status Changed', `Store operational status set to: ${status}`);
    render();
    if (typeof StateDock !== 'undefined') StateDock.refresh();
  }

  function triggerBatch() {
    const overlay = document.createElement('div');
    overlay.className = 'modal-backdrop flex items-center justify-center';
    overlay.style.zIndex = '9999999';
    overlay.innerHTML = `
      <div class="card p-6 flex flex-col items-center gap-4 text-center animate-scale-in" style="max-width:380px; border-radius:var(--radius-lg); background:var(--color-surface); border:1px solid var(--color-outline-variant);">
        <div style="animation: spin 1.5s linear infinite; color:var(--color-primary);">${Components.icon('refresh', 36)}</div>
        <div>
          <h4 style="font-weight:700; color:var(--color-on-surface); margin:0;">Synchronizing Slot Inventory</h4>
          <p style="font-size:12px; color:var(--color-on-surface-variant); margin-top:6px; line-height:1.55;">
            Recalculating booking slots for the next <strong>${bookingWindowDays} days</strong> (${slotIntervalMin}-min interval)...<br>
            <span style="color:var(--color-on-success-container); font-weight:700;">Preserving 100% of existing customer bookings.</span>
          </p>
        </div>
        <div style="width:100%; height:4px; background:var(--color-surface-container); border-radius:2px; overflow:hidden;">
          <div style="width:100%; height:100%; background:var(--color-primary); animation: progress-fill 1.6s ease-in-out forwards;"></div>
        </div>
      </div>
    `;
    document.body.appendChild(overlay);

    setTimeout(() => {
      overlay.remove();
      showToast('success', I18n.t('s05_toast_sync_done'), I18n.t('s05_toast_sync_done_desc'));
      if (typeof StateDock !== 'undefined') StateDock.refresh();
    }, 1600);
  }

  // Save Settings with Validations (CHK-SCR-S05-VALD-001, -003)
  function saveSettings() {
    const isStoreLocked = storeStatus === 'suspended' || storeStatus === 'closed';
    if (isStoreLocked) {
      showToast('warning', I18n.t('s05_toast_store_locked'), I18n.t('s05_toast_store_locked_desc'));
      return;
    }

    // CHK-SCR-S05-VALD-001: effective_from >= current date validation
    const todayStr = getTodayIso();
    if (effectiveDateType === 'specific' && effectiveDateVal < todayStr) {
      showToast('error', I18n.t('s05_toast_val_err'), I18n.t('s05_toast_eff_date_future'));
      return;
    }

    for (let i = 0; i < list.length; i++) {
      const item = list[i];
      if (item.isOpen) {
        const isShift1Overnight = item.close <= '06:00' && item.open >= '12:00';
        if (item.open >= item.close && !isShift1Overnight) {
          showToast('error', I18n.t('s05_toast_val_err'), I18n.t('s05_toast_day_open_close', { day: I18n.t(item.day) }));
          return;
        }
        if (!isShift1Overnight && (item.lastOrder < item.open || item.lastOrder > item.close)) {
          showToast('error', I18n.t('s05_toast_val_err'), I18n.t('s05_toast_day_lo_range', { day: I18n.t(item.day) }));
          return;
        }
        if (item.hasSecondShift) {
          const isShift2Overnight = item.secondClose <= '06:00' && item.secondOpen >= '12:00';
          if (item.secondOpen >= item.secondClose && !isShift2Overnight) {
            showToast('error', I18n.t('s05_toast_val_err'), I18n.t('s05_toast_day_s2_open_close', { day: I18n.t(item.day) }));
            return;
          }
          // CHK-SCR-S05-VALD-003: Inter-shift non-overlap validation
          if (item.secondOpen < item.close && !isShift1Overnight) {
            showToast('error', I18n.t('s05_toast_val_err'), I18n.t('s05_toast_day_s2_after_s1', { day: I18n.t(item.day) }));
            return;
          }
          // Shift 2 Last Order validation (daytime & overnight)
          if (item.secondLastOrder) {
            if (!isShift2Overnight) {
              if (item.secondLastOrder < item.secondOpen || item.secondLastOrder > item.secondClose) {
                showToast('error', I18n.t('s05_toast_val_err'), I18n.t('s05_toast_day_s2_lo_range', { day: I18n.t(item.day), open: item.secondOpen, close: item.secondClose }));
                return;
              }
            } else {
              const isValidSecondLO = (item.secondLastOrder >= item.secondOpen && item.secondLastOrder <= '23:59') ||
                                      (item.secondLastOrder >= '00:00' && item.secondLastOrder <= item.secondClose);
              if (!isValidSecondLO) {
                showToast('error', I18n.t('s05_toast_val_err'), I18n.t('s05_toast_day_s2_lo_op_range', { day: I18n.t(item.day), open: item.secondOpen, close: item.secondClose }));
                return;
              }
            }
          }
        }
      }
    }

    showImpactReviewModal(2);
  }

  function showImpactReviewModal(affectedCount = 2) {
    const modalId = 's04-impact-review-modal';
    const old = document.getElementById(modalId);
    if (old) old.remove();

    const div = document.createElement('div');
    div.id = modalId;
    div.className = 'modal-backdrop flex items-center justify-center animate-fade-in';
    div.innerHTML = `
      <div class="card animate-scale-up" style="max-width:500px; width:100%; border-radius:var(--radius-lg, 16px); background:var(--color-surface); border:1px solid var(--color-outline-variant); box-shadow:var(--shadow-xl); overflow:hidden; padding:0;">
        <div style="padding:18px 24px; border-bottom:1px solid var(--color-outline-variant); display:flex; justify-content:space-between; align-items:center;">
          <div style="display:flex; align-items:center; gap:10px; font-weight:700; font-size:15px; color:var(--color-on-surface);">
            ${Components.icon('shield', 18)}
            <span>${I18n.t('s05_impact_modal_title')}</span>
          </div>
          <button type="button" onclick="document.getElementById('${modalId}').remove()" style="background:none; border:none; cursor:pointer; color:var(--color-on-surface-variant);">
            ${Components.icon('x', 18)}
          </button>
        </div>
        <div style="padding:22px 24px;">
          <p style="font-size:13px; color:var(--color-on-surface); line-height:1.6; margin-top:0; margin-bottom:16px;">
            ${I18n.t('s05_impact_modal_body', { count: affectedCount })}
          </p>
          <div style="background:var(--color-surface-container-low); border:1px solid var(--color-outline-variant); border-radius:var(--radius-md); padding:12px 16px; font-size:12px; color:var(--color-on-surface); margin-bottom:20px; display:flex; align-items:flex-start; gap:8px;">
            ${Components.icon('info', 16)}
            <div>
              ${I18n.t('s05_impact_modal_info')}
            </div>
          </div>
          <div style="display:flex; justify-content:flex-end; gap:10px;">
            <button type="button" class="btn btn-secondary btn-sm" onclick="document.getElementById('${modalId}').remove()" style="min-height:44px;">
              ${I18n.t('s05_impact_review_again')}
            </button>
            <button type="button" class="btn btn-primary btn-sm" onclick="ScreenS04.confirmSave()" style="display:inline-flex; align-items:center; gap:6px; min-height:44px;">
              ${Components.icon('check', 14)}
              <span>${I18n.t('s05_impact_confirm_save')}</span>
            </button>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(div);
  }

  function confirmSave() {
    const m = document.getElementById('s04-impact-review-modal');
    if (m) m.remove();
    executeSave();
  }

  function executeSave() {
    if (typeof MockData !== 'undefined') {
      MockData.businessHours = list.map(item => ({
        day: item.day,
        open: item.open,
        close: item.close,
        lastOrder: item.lastOrder,
        isOpen: item.isOpen
      }));
    }
    if (typeof ScreenS01 !== 'undefined' && typeof ScreenS01.syncGatekeeper === 'function') {
      ScreenS01.syncGatekeeper('hours', list.some(item => item.isOpen));
    }

    if (editingRevisionId) {
      const targetGen = scheduleGenerations.find(g => g.id === editingRevisionId);
      if (targetGen) {
        targetGen.effectiveFrom = effectiveDateVal;
        targetGen.listData = JSON.parse(JSON.stringify(list));
        targetGen.scheduleSnapshot = generateSnapshotFromList(list);
        targetGen.note = 'Updated scheduled operating hours';
      }
      // Restore active schedule and exit revision mode upon save (Decision 2)
      if (activeScheduleBackup) {
        list = JSON.parse(JSON.stringify(activeScheduleBackup));
        activeScheduleBackup = null;
      }
      editingRevisionId = null;
      effectiveDateType = 'immediate';
      if (list[0]) {
        batchWeekday = { open: list[0].open || '11:00', close: list[0].close || '22:00', lastOrder: list[0].lastOrder || '21:00' };
      }
      if (list[5]) {
        batchWeekend = { open: list[5].open || '10:00', close: list[5].close || '23:00', lastOrder: list[5].lastOrder || '22:00' };
      }
    } else if (effectiveDateType === 'specific') {
      const existingGen = scheduleGenerations.find(g => g.effectiveFrom === effectiveDateVal);
      if (existingGen && existingGen.status === 'scheduled') {
        existingGen.listData = JSON.parse(JSON.stringify(list));
        existingGen.scheduleSnapshot = generateSnapshotFromList(list);
      } else {
        const nextVer = `v2.${scheduleGenerations.length}`;
        scheduleGenerations.unshift({
          id: `gen-${effectiveDateVal}-${Date.now()}`,
          effectiveFrom: effectiveDateVal,
          status: 'scheduled',
          label: 'Scheduled Schedule Revision',
          version: nextVer,
          note: `Modified operating hours scheduled for ${effectiveDateVal}`,
          listData: JSON.parse(JSON.stringify(list)),
          scheduleSnapshot: generateSnapshotFromList(list)
        });
        scheduleGenerations.sort((a, b) => b.effectiveFrom.localeCompare(a.effectiveFrom));
      }
    } else {
      const activeGen = scheduleGenerations.find(g => g.status === 'active');
      if (activeGen) {
        activeGen.listData = JSON.parse(JSON.stringify(list));
        activeGen.scheduleSnapshot = generateSnapshotFromList(list);
      }
    }

    baselineSnapshot = captureSnapshot();

    const effectiveNotice = effectiveDateType === 'specific'
      ? `Changes scheduled to take effect on ${effectiveDateVal}.`
      : 'Changes take effect immediately on upcoming slots.';

    isEditingSchedule = false;
    editingRevisionId = null;
    activeScheduleBackup = null;
    render();
    showToast('success', I18n.t('s05_toast_saved_title'), I18n.t('s05_toast_saved_desc', { notice: effectiveNotice }));
    triggerBatch();
  }

  // Operational Scenarios Configuration
  const SCENARIOS = {
    standard: {
      name: 'Standard Single Shift',
      desc: 'Mon–Sun 11:00–22:00, Tuesday closed, single shift, 60m slots, 36 seats capacity',
      hours: [
        { day: 'monday', open: '11:00', close: '22:00', lastOrder: '21:00', isOpen: true, hasSecondShift: false, secondOpen: '17:30', secondClose: '22:30', secondLastOrder: '21:30', closureType: 'weekly', closedWeeks: [1, 2, 3, 4, 5] },
        { day: 'tuesday', open: '11:00', close: '22:00', lastOrder: '21:00', isOpen: false, hasSecondShift: false, secondOpen: '17:30', secondClose: '22:30', secondLastOrder: '21:30', closureType: 'specific', closedWeeks: [2, 4] },
        { day: 'wednesday', open: '11:00', close: '22:00', lastOrder: '21:00', isOpen: true, hasSecondShift: false, secondOpen: '17:30', secondClose: '22:30', secondLastOrder: '21:30', closureType: 'weekly', closedWeeks: [1, 2, 3, 4, 5] },
        { day: 'thursday', open: '11:00', close: '22:00', lastOrder: '21:00', isOpen: true, hasSecondShift: false, secondOpen: '17:30', secondClose: '22:30', secondLastOrder: '21:30', closureType: 'weekly', closedWeeks: [1, 2, 3, 4, 5] },
        { day: 'friday', open: '11:00', close: '23:00', lastOrder: '22:00', isOpen: true, hasSecondShift: false, secondOpen: '17:30', secondClose: '23:00', secondLastOrder: '22:00', closureType: 'weekly', closedWeeks: [1, 2, 3, 4, 5] },
        { day: 'saturday', open: '10:00', close: '23:00', lastOrder: '22:00', isOpen: true, hasSecondShift: false, secondOpen: '17:30', secondClose: '23:00', secondLastOrder: '22:00', closureType: 'weekly', closedWeeks: [1, 2, 3, 4, 5] },
        { day: 'sunday', open: '10:00', close: '22:00', lastOrder: '21:00', isOpen: true, hasSecondShift: false, secondOpen: '17:30', secondClose: '22:30', secondLastOrder: '21:30', closureType: 'weekly', closedWeeks: [1, 2, 3, 4, 5] }
      ],
      specialHours: [
        { id: 1, special_date: '2026-11-15', end_date: '2026-11-15', is_closed: true, open_time: null, close_time: null, last_order_time: null, note: 'Mid-Autumn Staff Training Holiday' },
        { id: 2, special_date: '2026-11-24', end_date: '2026-11-27', is_closed: true, open_time: null, close_time: null, last_order_time: null, note: 'Tazaungdaing Holiday Festival (4 Days)' },
        { id: 3, special_date: '2026-12-31', end_date: '2026-12-31', is_closed: false, open_time: '17:00', close_time: '02:00', last_order_time: '01:00', note: 'New Year Eve Countdown Dinner' }
      ],
      slotIntervalMin: 60,
      defaultDurationMin: 90,
      bookingWindowDays: 60,
      bookingCutoffMin: 60,
      minPartySize: 1,
      maxPartySize: 10,
      effectiveDateType: 'immediate'
    },
    split_shifts: {
      name: 'Split Shift Dining (Lunch & Dinner)',
      desc: 'All 7 days open with distinct Lunch (11:00–15:00) and Dinner (17:30–23:00) shifts',
      hours: [
        { day: 'monday', open: '11:00', close: '15:00', lastOrder: '14:00', isOpen: true, hasSecondShift: true, secondOpen: '17:30', secondClose: '22:30', secondLastOrder: '21:30', closureType: 'weekly', closedWeeks: [] },
        { day: 'tuesday', open: '11:00', close: '15:00', lastOrder: '14:00', isOpen: true, hasSecondShift: true, secondOpen: '17:30', secondClose: '22:30', secondLastOrder: '21:30', closureType: 'weekly', closedWeeks: [] },
        { day: 'wednesday', open: '11:00', close: '15:00', lastOrder: '14:00', isOpen: true, hasSecondShift: true, secondOpen: '17:30', secondClose: '22:30', secondLastOrder: '21:30', closureType: 'weekly', closedWeeks: [] },
        { day: 'thursday', open: '11:00', close: '15:00', lastOrder: '14:00', isOpen: true, hasSecondShift: true, secondOpen: '17:30', secondClose: '22:30', secondLastOrder: '21:30', closureType: 'weekly', closedWeeks: [] },
        { day: 'friday', open: '11:00', close: '15:00', lastOrder: '14:00', isOpen: true, hasSecondShift: true, secondOpen: '17:30', secondClose: '23:30', secondLastOrder: '22:30', closureType: 'weekly', closedWeeks: [] },
        { day: 'saturday', open: '11:00', close: '15:30', lastOrder: '14:30', isOpen: true, hasSecondShift: true, secondOpen: '17:30', secondClose: '23:30', secondLastOrder: '22:30', closureType: 'weekly', closedWeeks: [] },
        { day: 'sunday', open: '11:00', close: '15:30', lastOrder: '14:30', isOpen: true, hasSecondShift: true, secondOpen: '17:30', secondClose: '22:30', secondLastOrder: '21:30', closureType: 'weekly', closedWeeks: [] }
      ],
      specialHours: [
        { id: 1, special_date: '2026-11-15', end_date: '2026-11-15', is_closed: true, open_time: null, close_time: null, last_order_time: null, note: 'Mid-Autumn Staff Training Holiday' },
        { id: 2, special_date: '2026-12-31', end_date: '2026-12-31', is_closed: false, open_time: '17:00', close_time: '02:00', last_order_time: '01:00', note: 'New Year Eve Countdown Dinner' }
      ],
      slotIntervalMin: 60,
      defaultDurationMin: 90,
      bookingWindowDays: 60,
      bookingCutoffMin: 60,
      minPartySize: 1,
      maxPartySize: 12,
      effectiveDateType: 'immediate'
    },
    holiday_closure: {
      name: 'Holiday & Festival Closure',
      desc: 'Active festival closure exceptions + November Tazaungdaing Holiday closure',
      hours: [
        { day: 'monday', open: '11:00', close: '22:00', lastOrder: '21:00', isOpen: true, hasSecondShift: false, secondOpen: '17:30', secondClose: '22:30', secondLastOrder: '21:30', closureType: 'weekly', closedWeeks: [1, 2, 3, 4, 5] },
        { day: 'tuesday', open: '11:00', close: '22:00', lastOrder: '21:00', isOpen: false, hasSecondShift: false, secondOpen: '17:30', secondClose: '22:30', secondLastOrder: '21:30', closureType: 'specific', closedWeeks: [2, 4] },
        { day: 'wednesday', open: '11:00', close: '22:00', lastOrder: '21:00', isOpen: true, hasSecondShift: false, secondOpen: '17:30', secondClose: '22:30', secondLastOrder: '21:30', closureType: 'weekly', closedWeeks: [1, 2, 3, 4, 5] },
        { day: 'thursday', open: '11:00', close: '22:00', lastOrder: '21:00', isOpen: true, hasSecondShift: false, secondOpen: '17:30', secondClose: '22:30', secondLastOrder: '21:30', closureType: 'weekly', closedWeeks: [1, 2, 3, 4, 5] },
        { day: 'friday', open: '11:00', close: '23:00', lastOrder: '22:00', isOpen: true, hasSecondShift: false, secondOpen: '17:30', secondClose: '23:00', secondLastOrder: '22:00', closureType: 'weekly', closedWeeks: [1, 2, 3, 4, 5] },
        { day: 'saturday', open: '10:00', close: '23:00', lastOrder: '22:00', isOpen: true, hasSecondShift: false, secondOpen: '17:30', secondClose: '23:00', secondLastOrder: '22:00', closureType: 'weekly', closedWeeks: [1, 2, 3, 4, 5] },
        { day: 'sunday', open: '10:00', close: '22:00', lastOrder: '21:00', isOpen: true, hasSecondShift: false, secondOpen: '17:30', secondClose: '22:30', secondLastOrder: '21:30', closureType: 'weekly', closedWeeks: [1, 2, 3, 4, 5] }
      ],
      specialHours: [
        { id: 1, special_date: '2026-11-15', end_date: '2026-11-15', is_closed: true, open_time: null, close_time: null, last_order_time: null, note: 'Staff Development Holiday' },
        { id: 2, special_date: '2026-11-24', end_date: '2026-11-27', is_closed: true, open_time: null, close_time: null, last_order_time: null, note: 'Tazaungdaing Holiday Festival (4 Days)' },
        { id: 3, special_date: '2026-12-31', end_date: '2026-12-31', is_closed: false, open_time: '17:00', close_time: '02:00', last_order_time: '01:00', note: 'New Year Eve Countdown Dinner' }
      ],
      slotIntervalMin: 60,
      defaultDurationMin: 90,
      bookingWindowDays: 30,
      bookingCutoffMin: 90,
      minPartySize: 2,
      maxPartySize: 8,
      effectiveDateType: 'immediate'
    },
    peak_rush: {
      name: 'High-Turnover Peak Rush',
      desc: 'Rapid 30-min booking intervals, strict 120-min cutoff, max 6 party size, 48 table capacity',
      hours: [
        { day: 'monday', open: '11:00', close: '15:00', lastOrder: '14:00', isOpen: true, hasSecondShift: true, secondOpen: '17:00', secondClose: '22:30', secondLastOrder: '21:30', closureType: 'weekly', closedWeeks: [] },
        { day: 'tuesday', open: '11:00', close: '15:00', lastOrder: '14:00', isOpen: true, hasSecondShift: true, secondOpen: '17:00', secondClose: '22:30', secondLastOrder: '21:30', closureType: 'weekly', closedWeeks: [] },
        { day: 'wednesday', open: '11:00', close: '15:00', lastOrder: '14:00', isOpen: true, hasSecondShift: true, secondOpen: '17:00', secondClose: '22:30', secondLastOrder: '21:30', closureType: 'weekly', closedWeeks: [] },
        { day: 'thursday', open: '11:00', close: '15:00', lastOrder: '14:00', isOpen: true, hasSecondShift: true, secondOpen: '17:00', secondClose: '22:30', secondLastOrder: '21:30', closureType: 'weekly', closedWeeks: [] },
        { day: 'friday', open: '11:00', close: '15:00', lastOrder: '14:00', isOpen: true, hasSecondShift: true, secondOpen: '17:00', secondClose: '23:30', secondLastOrder: '22:30', closureType: 'weekly', closedWeeks: [] },
        { day: 'saturday', open: '10:30', close: '15:00', lastOrder: '14:00', isOpen: true, hasSecondShift: true, secondOpen: '16:30', secondClose: '23:30', secondLastOrder: '22:30', closureType: 'weekly', closedWeeks: [] },
        { day: 'sunday', open: '10:30', close: '15:00', lastOrder: '14:00', isOpen: true, hasSecondShift: true, secondOpen: '16:30', secondClose: '22:30', secondLastOrder: '21:30', closureType: 'weekly', closedWeeks: [] }
      ],
      specialHours: [
        { id: 1, special_date: '2026-10-15', is_closed: true, open_time: null, close_time: null, last_order_time: null, note: 'Mid-Autumn Staff Training Holiday' },
        { id: 2, special_date: '2026-12-31', is_closed: false, open_time: '17:00', close_time: '02:00', last_order_time: '01:00', note: 'New Year Eve Countdown Dinner' }
      ],
      slotIntervalMin: 30,
      defaultDurationMin: 60,
      bookingWindowDays: 14,
      bookingCutoffMin: 120,
      minPartySize: 1,
      maxPartySize: 6,
      effectiveDateType: 'immediate'
    }
  };

  function applyScenario(scenarioId) {
    const sc = SCENARIOS[scenarioId];
    if (!sc) return;
    currentScenarioId = scenarioId;
    activeDemoStateId = scenarioId;

    list = JSON.parse(JSON.stringify(sc.hours));
    specialHours = JSON.parse(JSON.stringify(sc.specialHours));
    slotIntervalMin = sc.slotIntervalMin;
    defaultDurationMin = sc.defaultDurationMin;
    bookingWindowDays = sc.bookingWindowDays;
    bookingCutoffMin = sc.bookingCutoffMin;
    minPartySize = sc.minPartySize;
    maxPartySize = sc.maxPartySize;
    effectiveDateType = sc.effectiveDateType;

    showToast('info', `Preset Applied: ${sc.name}`, sc.desc);
    render();
    if (typeof StateDock !== 'undefined') {
      StateDock.refresh();
    }
  }

  function resetToDefaults() {
    activeDemoStateId = 'standard';
    applyScenario('standard');
    setTestRole('shop_owner');
    setStoreStatus('active');
    showToast('success', I18n.t('s05_toast_reset_defaults'), I18n.t('s05_toast_reset_defaults_desc'));
  }

  // Floating State Dock DevTool Configuration
  const demoStates = {
    screenId: 'S-05',
    title: 'Operating Hours & Availability (S-05) States',
    subtitle: 'Simulate business hours scenarios, staff permissions & schedule sync',
    inlineSubtitles: true,
    hideHelpButtons: true,
    currentState: () => {
      return activeDemoStateId || currentScenarioId || 'standard';
    },
    getCurrentState: () => {
      return activeDemoStateId || currentScenarioId || 'standard';
    },
    actions: [
      {
        label: 'Simulate Cutoff Adjustment',
        icon: 'edit',
        primary: true,
        action: () => {
          updateRule('bookingCutoffMin', bookingCutoffMin === 60 ? 45 : 60);
          showToast('info', 'Cutoff Time Updated', 'Booking cutoff set to ' + bookingCutoffMin + ' minutes.');
        }
      },
      {
        label: 'Navigate to Tables',
        icon: 'arrowRight',
        action: () => navigateToTables()
      },
      {
        label: 'Trigger Slot Batch Simulation',
        icon: 'refresh',
        action: () => triggerBatch()
      },
      {
        label: 'Open Slot Settings',
        icon: 'activity',
        action: () => jumpToSection('sec3')
      },
      {
        label: 'Expand All 4 Sections',
        icon: 'maximize2',
        action: () => toggleAllSections(true)
      },
      {
        label: 'Collapse All 4 Sections',
        icon: 'minimize2',
        action: () => toggleAllSections(false)
      },
      {
        label: 'Reset to Factory Defaults',
        icon: 'sparkles',
        action: () => resetToDefaults()
      }
    ],
    states: [
      {
        id: 'standard',
        label: 'Standard Single Shift (Mon–Sun, Tue Closed)',
        helpMm: 'ပုံမှန် နေ့စဉ်တစ်ချိန်ဖွင့်ချိန် (အင်္ဂါနေ့ ပိတ်ရက် သတ်မှတ်ထားသည့် အခြေအနေ)',
        icon: 'calendar',
        apply: () => applyScenario('standard')
      },
      {
        id: 'split_shifts',
        label: 'Split Shifts (Lunch 11–15 & Dinner 17:30–23)',
        helpMm: 'နေ့လယ်စာ နှင့် ညစာ ခွဲခြားဖွင့်လှစ်ပြီး နေ့လယ်အနားယူချိန် ပါရှိသည့် အခြေအနေ (BD §3.18 ①)',
        icon: 'activity',
        apply: () => applyScenario('split_shifts')
      },
      {
        id: 'holiday_closure',
        label: 'Holiday Closure (Active Blackouts)',
        helpMm: 'ရုံးပိတ်ရက်နှင့် အထူးပိတ်ရက်များ သတ်မှတ်ထားပြီး ကြိုတင်စာရင်း လက်ခံမှု ပိတ်ထားသည့် အခြေအနေ (BD §3.18 ②)',
        icon: 'alertTriangle',
        apply: () => applyScenario('holiday_closure')
      },
      {
        id: 'peak_rush',
        label: 'Peak Rush (30m Slots, Strict 120m Cutoff)',
        helpMm: 'မိနစ် ၃၀ ကြားကာလ စားပွဲခွဲဝေမှုနှင့် ကြိုတင်စာရင်းပိတ်ချိန် မိနစ် ၁၂၀ သတ်မှတ်ထားသည့် အခြေအနေ',
        icon: 'zap',
        apply: () => applyScenario('peak_rush')
      },
      {
        id: 'status_active',
        label: 'Store Status: Active (Normal Operations)',
        helpMm: 'ဆိုင်ဖွင့်လှစ်ထားပြီး ကြိုတင်စာရင်းများ ပုံမှန်လက်ခံဆောင်ရွက်နေသည့် အခြေအနေ',
        icon: 'checkCircle',
        apply: () => setStoreStatus('active')
      },
      {
        id: 'status_suspended',
        label: 'Store Status: Suspended (Locked with Warning)',
        helpMm: 'ဆိုင်အား အုပ်ချုပ်သူမှ ယာယီရပ်ဆိုင်းထားသဖြင့် ပြင်ဆင်ခွင့်ပိတ်ထားသည့် အခြေအနေ (BD §3.27 / §3.37)',
        icon: 'alertTriangle',
        apply: () => setStoreStatus('suspended')
      },
      {
        id: 'status_closed',
        label: 'Store Status: Closed (Locked with Banner)',
        helpMm: 'ဆိုင်ပိတ်သိမ်းထားသဖြင့် ဆိုင်ဆိုင်ရာ အချက်အလက်များ လုံးဝပြင်ဆင်၍မရတော့သည့် အခြေအနေ',
        icon: 'alertOctagon',
        apply: () => setStoreStatus('closed')
      },
      {
        id: 'role_owner',
        label: 'Role: Shop Owner (Full Edit)',
        helpMm: 'ဆိုင်ပိုင်ရှင် အကောင့်ဖြစ်၍ ဖွင့်ချိန်၊ စည်းမျဉ်းများနှင့် စားပွဲစာရင်း အပြည့်အဝ ပြင်ဆင်နိုင်သည့် အခြေအနေ',
        icon: 'check',
        apply: () => setTestRole('shop_owner')
      },
      {
        id: 'role_staff',
        label: 'Role: Shop Staff (Read-Only Warning)',
        helpMm: 'ဆိုင်ဝန်ထမ်း အကောင့်ဖြစ်၍ ဖွင့်ချိန်နှင့် စည်းမျဉ်းများ ကြည့်ရှုခွင့်သာရှိပြီး ပြင်ဆင်ခွင့် ကန့်သတ်ထားသည့် အခြေအနေ',
        icon: 'shield',
        apply: () => setTestRole('shop_staff')
      }
    ],
    renderDiagnostics: () => {
      const activeSc = SCENARIOS[currentScenarioId] || SCENARIOS.standard;
      const openCount = list.filter(d => d.isOpen).length;
      return `
        <div>Store Status: <strong>${storeStatus.toUpperCase()}</strong></div>
        <div>Current Session Role: <strong>${simulatedRole === 'shop_owner' ? 'Store Owner' : 'Store Staff (Read-Only)'}</strong></div>
        <div>Active Scenario: <strong>${activeSc.name}</strong></div>
        <div>Active ScrollSpy Tab: <strong>${activeTab.toUpperCase()}</strong></div>
        <div>Weekly Open Days: <strong>${openCount} / 7 days</strong></div>
        <div>Slot Interval & Capacity: <strong>${slotIntervalMin}m</strong></div>
        <div>Special Holiday Closures: <strong>${specialHours.length} event(s)</strong></div>
        <div>Booking Window & Cutoff: <strong>${bookingWindowDays}d window | ${bookingCutoffMin}m cutoff</strong></div>
        <div>Party Size Limits: <strong>${minPartySize} – ${maxPartySize} guests</strong></div>
      `;
    }
  };

  function getOperatingHoursForDate(dateStr) {
    syncSpecialHoursBranch();
    if (!dateStr || typeof dateStr !== 'string') return null;
    const parts = dateStr.split('-').map(Number);
    if (parts.length !== 3 || parts.some(isNaN)) return null;
    const [y, m, d] = parts;
    const targetDate = new Date(y, m - 1, d);
    if (isNaN(targetDate.getTime())) return null;

    // 1. Check Special Hours / Holiday Exceptions first (highest priority)
    const matchingSpecials = specialHours.filter(sh => {
      const start = sh.special_date;
      const end = sh.end_date || sh.special_date;
      return start && dateStr >= start && dateStr <= end;
    });
    if (matchingSpecials.length > 0) {
      if (matchingSpecials.some(sh => sh.is_closed)) {
        return { isClosed: true, shifts: [], source: 'special' };
      }
      const shifts = matchingSpecials
        .filter(sh => sh.open_time && sh.close_time)
        .map(sh => ({ open: sh.open_time, close: sh.close_time }));
      return { isClosed: shifts.length === 0, shifts, source: 'special' };
    }

    // 2. Find applicable Weekly Schedule Generation (latest effectiveFrom <= dateStr)
    const sortedGens = [...scheduleGenerations].sort((a, b) =>
      (b.effectiveFrom || '').localeCompare(a.effectiveFrom || '')
    );
    const gen = sortedGens.find(g => g.effectiveFrom && g.effectiveFrom <= dateStr)
      || sortedGens.find(g => g.status === 'active')
      || sortedGens[sortedGens.length - 1];
    if (!gen || !Array.isArray(gen.listData)) return null;

    const jsDay = targetDate.getDay();
    const dow = jsDay === 0 ? 6 : jsDay - 1;
    const dayRule = gen.listData[dow];
    if (!dayRule) return null;

    let isClosedToday = false;
    if (!dayRule.isOpen) {
      if (dayRule.closureType === 'specific' && Array.isArray(dayRule.closedWeeks)) {
        const weekOfMonth = Math.floor((d - 1) / 7) + 1;
        const daysInMonth = new Date(y, m, 0).getDate();
        const isLastInMonth = (d + 7) > daysInMonth;
        isClosedToday = dayRule.closedWeeks.includes(weekOfMonth)
          || (dayRule.closedWeeks.includes(-1) && isLastInMonth);
      } else {
        isClosedToday = true;
      }
    }

    if (isClosedToday) {
      return { isClosed: true, shifts: [], source: 'weekly', generationId: gen.id };
    }

    const shifts = [];
    if (dayRule.open && dayRule.close) {
      shifts.push({ open: dayRule.open, close: dayRule.close });
    }
    if (dayRule.hasSecondShift && dayRule.secondOpen && dayRule.secondClose) {
      shifts.push({ open: dayRule.secondOpen, close: dayRule.secondClose });
    }

    return { isClosed: shifts.length === 0, shifts, source: 'weekly', generationId: gen.id };
  }

  return {
    render,
    editCapacity,
    reviewCapacity,
    getOperatingHoursForDate,
    switchTab,
    jumpToSection,
    navigateMonth,
    toggleDay,
    toggleDayAccordion,
    toggleClosedWeek,
    setAllClosedWeeks,
    setBiWeekly,
    applyDayBuffer,
    navigateToTables,
    updateTime,
    updateSecondTime,
    toggleSecondShift,
    updateSlotInterval,
    updateDuration,
    updateRule,
    openDateExceptionModal,
    addSpecialHourModal,
    closeSpecialHourModal,
    editSpecialHourModal,
    openDateRangeModal,
    setClosureType,
    onExceptionTypeChange,
    onDateModeChange,
    updateRangeDaysCount,
    updateNoteCounter,
    validateSpecialHoursTimes,
    saveSpecialHour,
    deleteSpecialHour,
    toggleSpecialShift2,
    removeSpecialShift2,
    setTestRole,
    setStoreStatus,
    applyScenario,
    resetToDefaults,
    toggleSection,
    toggleAllSections,
    toggleAllSectionsUnified,
    setEffectiveType,
    setEffectiveDate,
    editGeneration,
    cancelGeneration,
    exitRevisionMode,
    editActiveGeneration,
    startEditingActiveSchedule,
    cancelEditingSchedule,
    cloneGeneration,
    promptActivateGeneration,
    confirmActivateGeneration,
    promptRescheduleGeneration,
    onRescheduleDateChange,
    confirmRescheduleGeneration,
    promptScheduleUpcoming,
    onScheduleUpcomingDateChange,
    confirmScheduleUpcoming,
    promptCreateScheduleRevision,
    onNewRevisionLabelChange,
    onNewRevisionDateChange,
    onNewRevisionBaseChange,
    confirmCreateScheduleRevision,
    promptDeleteGeneration,
    confirmDeleteGeneration,
    togglePastGenerations,
    openRevisionSnapshotModal,
    selectMobileDay,
    prevMobileDay,
    nextMobileDay,
    triggerBatch,
    saveSettings,
    confirmSave,
    checkIsDirty,
    discardChanges,
    updateFloatingSaveBar,
    updateSaveButton,
    demoStates
  };
})();

if (typeof window !== 'undefined') {
  window.ScreenS05 = ScreenS04;
  window.ScreenS05Availability = ScreenS04;
  window.ScreenS04 = ScreenS04;
  window.ScreenS05DemoStates = ScreenS04.demoStates;

  if (typeof StateDock !== 'undefined' && typeof StateDock.register === 'function') {
    StateDock.register('S-05', ScreenS04.demoStates);
    StateDock.register('/shop/availability', ScreenS04.demoStates);
    StateDock.register('availability', ScreenS04.demoStates);
    StateDock.register('/shop/s05', ScreenS04.demoStates);
    StateDock.register('s05', ScreenS04.demoStates);
  }
}

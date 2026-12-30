/* ============================================================
   EzBookNow Screen S-02 — Booking Ledger (Compact UX Redesign)
   4-View System: Day | Week | Month | List
   Design goals: compact, less vertical scroll, content-first.
   ============================================================ */

const ScreenS09 = (() => {
  // State
  let activeView = (typeof window !== 'undefined' && window.innerWidth < 768) ? 'day' : 'day';
  let activeRange = 'day';      // 'day' | 'week' | 'month' | 'all'
  let shiftFilter = 'all';      // 'all' | 'dinner' | 'lunch'
  let timeFilter = 'all';       // 'all' | 'HH:MM' (Day view exact booking time)
  let selectedDate = (typeof MockData !== 'undefined' && MockData.getBusinessDate) ? MockData.getBusinessDate() : '2026-07-20';
  let calendarMonth = (typeof MockData !== 'undefined' && MockData.getSimulatedNow) ? MockData.getSimulatedNow().getMonth() : 6;        // 0-indexed
  let calendarYear = (typeof MockData !== 'undefined' && MockData.getSimulatedNow) ? MockData.getSimulatedNow().getFullYear() : 2026;
  let searchQuery = '';
  let statusFilter = 'all';
  let attentionOnly = false;
  let isPdfModalOpen = false;
  let isOffline = false;
  let realtimeQueue = [];
  let pendingSyncCount = 0;
  let activeConflictId = null;
  let activeTrialEndedId = null;
  let isTrialEndedModalOpen = false;
  let trialEndedModalBooking = null;
  let showAllHours = false;
  let lastUpdatedTime = (typeof MockData !== 'undefined' && MockData.getSimulatedNow)
    ? `${String(MockData.getSimulatedNow().getMonth() + 1).padStart(2, '0')}/${String(MockData.getSimulatedNow().getDate()).padStart(2, '0')} ${String(MockData.getSimulatedNow().getHours()).padStart(2, '0')}:${String(MockData.getSimulatedNow().getMinutes()).padStart(2, '0')}`
    : '07/20 15:30';
  let isCacheStale = false;
  let isWsDisconnected = false;
  let isMobileSearchOpen = false;
  let isUtilityMenuOpen = false;
  let ledgerScenario = 'normal'; // 'normal' | 'offline' | 'conflict' | 'empty' | 'rush'
  let previousCounts = {};
  let isHudRevealed = false;
  let contactStatusFilter = 'all'; // 'all' | 'not_started' | 'in_progress' | 'unable' | 'done'
  let contactCases = [
    {
      id: 'CC-101',
      bookingId: 'BK-20260720-411',
      guestName: 'U Kyaw Min',
      phone: '+95 9 512 889 341',
      date: selectedDate,
      time: '19:00',
      guests: 4,
      eventType: 'holiday',
      failureReason: 'no_email',
      status: 'not_started',
      claimedBy: null,
      revealReason: '',
      revealed: false,
      escalated: false
    },
    {
      id: 'CC-102',
      bookingId: 'BK-20260720-418',
      guestName: 'Daw Ei Mon',
      phone: '+95 9 798 221 045',
      date: selectedDate,
      time: '20:00',
      guests: 2,
      eventType: 'cancelled',
      failureReason: 'bounced',
      status: 'in_progress',
      claimedBy: 'Ma Thandar (Host)',
      revealReason: 'Notify guest regarding table cancellation after email bounce',
      revealed: true,
      escalated: false
    }
  ];

  function maskGuestName(name) {
    if (!name) return '***';
    const parts = String(name).trim().split(/\s+/);
    return parts.map((p, idx) => idx === 0 && parts.length > 1 ? p : (p.charAt(0) + '***')).join(' ');
  }

  function maskPhoneNumber(phone) {
    if (!phone) return '09-***-****';
    const digits = String(phone).replace(/\D/g, '');
    if (digits.length <= 4) return '***-' + digits;
    const prefix = digits.slice(0, 2);
    const suffix = digits.slice(-2);
    return `${prefix}-***-**${suffix}`;
  }

  function getOpenContactCasesCount() {
    return (contactCases || []).filter(c => c.status !== 'done' && !c.escalated).length;
  }

  function getContactCaseBadgeHtml(c) {
    if (!c) return '';
    if (c.escalated) {
      return `<span class="s09-booking-cell__status s09-cc-badge s09-cc-badge--escalated" style="background:var(--color-info-container); color:var(--color-primary); border:1px solid var(--color-outline-variant); font-size:11px; font-weight:600; padding:2px 7px; border-radius:var(--radius-full); display:inline-flex; align-items:center; gap:4px;">${Components.icon('externalLink', 11)}<span>${I18n.t('contact_case_escalated_badge')}</span></span>`;
    }
    const cfgMap = {
      not_started: { bg: 'var(--color-warning-container)', color: 'var(--color-on-warning-container)', border: 'var(--color-warning)', icon: 'phone' },
      in_progress: { bg: 'var(--color-info-container)', color: 'var(--color-primary)', border: 'var(--color-outline-variant)', icon: 'phone' },
      done:        { bg: 'var(--color-success-container)', color: 'var(--color-on-success-container)', border: 'var(--color-success-container)', icon: 'checkCircle' },
      unable:      { bg: 'var(--color-error-container)', color: 'var(--color-on-error-container)', border: 'var(--color-error-container)', icon: 'alertTriangle' }
    };
    const cfg = cfgMap[c.status] || cfgMap.not_started;
    const statusLabel = I18n.t(`contact_case_status_${c.status}`) || I18n.t('contact_required_filter');
    const prefixLabel = c.status === 'done' ? '' : `${I18n.t('contact_required_filter')} · `;
    return `<span class="s09-booking-cell__status s09-cc-badge" style="background:${cfg.bg}; color:${cfg.color}; border:1px solid ${cfg.border}; font-size:11px; font-weight:600; padding:2px 7px; border-radius:var(--radius-full); display:inline-flex; align-items:center; gap:4px;">${Components.icon(cfg.icon, 11)}<span>${prefixLabel}${statusLabel}</span></span>`;
  }

  function claimAndRevealContactCase(caseId, reason) {
    const c = (contactCases || []).find(item => item.id === caseId);
    if (!c) return false;
    const trimmed = String(reason || '').trim();
    if (!trimmed) {
      showToast('warning', I18n.t('validation_error'), I18n.t('contact_case_reason_required'));
      return false;
    }
    const auth = (typeof Router !== 'undefined' && typeof Router.getAuth === 'function') ? Router.getAuth() : null;
    c.claimedBy = (auth && auth.name) ? auth.name : 'Shop Host';
    c.revealReason = trimmed;
    c.revealed = true;
    if (c.status === 'not_started') c.status = 'in_progress';
    render();
    return true;
  }

  function updateContactCaseStatus(caseId, newStatus) {
    const c = (contactCases || []).find(item => item.id === caseId);
    if (!c) return;
    c.status = newStatus;
    render();
  }

  function escalateContactCase(caseId) {
    const c = (contactCases || []).find(item => item.id === caseId);
    if (!c || c.status !== 'unable') return;
    c.escalated = true;
    showToast('info', I18n.t('contact_case_escalated_badge'), `${c.bookingId}`);
    render();
  }

  function setContactStatusFilter(val) {
    contactStatusFilter = val || 'all';
    render();
  }

  // Helpers
  const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const DAY_NAMES_FULL = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

  function parseDateParts(dateStr) {
    const parts = (dateStr || '').split('-').map(Number);
    if (parts.length < 3 || isNaN(parts[0]) || isNaN(parts[1]) || isNaN(parts[2])) {
      const now = (typeof MockData !== 'undefined' && MockData.getSimulatedNow) ? MockData.getSimulatedNow() : new Date();
      return { year: now.getFullYear(), month: now.getMonth() + 1, day: now.getDate() };
    }
    return { year: parts[0], month: parts[1], day: parts[2] };
  }

  function formatDateISO(year, month, day) {
    return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  }

  function addCalendarDays(dateStr, days) {
    const { year, month, day } = parseDateParts(dateStr);
    const dt = new Date(year, month - 1, day + days);
    return formatDateISO(dt.getFullYear(), dt.getMonth() + 1, dt.getDate());
  }

  function formatDate(d) {
    const parts = (d || '').split('-');
    return parts.length >= 3 ? `${parts[0]}-${parts[1]}-${parts[2]}` : d;
  }

  function formatNavDateDisplay(dateStr, range = activeRange) {
    if (range === 'all') {
      return I18n.t('all_time_record');
    }

    const now = (typeof MockData !== 'undefined' && MockData.getSimulatedNow) ? MockData.getSimulatedNow() : new Date();
    const realToday = formatDateISO(now.getFullYear(), now.getMonth() + 1, now.getDate());
    const simToday = (typeof MockData !== 'undefined' && MockData.getBusinessDate) ? MockData.getBusinessDate() : realToday;
    const monthNamesShort = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sept', 'Oct', 'Nov', 'Dec'];
    const monthNamesCompact = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

    if (range === 'month') {
      const mName = MONTH_NAMES[calendarMonth] || '';
      const nowParts = simToday.split('-');
      const isCurrentMonth = (parseInt(nowParts[0], 10) === calendarYear && (parseInt(nowParts[1], 10) - 1) === calendarMonth);
      const suffix = isCurrentMonth ? ` (${I18n.t('this_month')})` : '';
      const desktopLabel = `${mName} ${calendarYear}${suffix}`;
      const mobileLabel = `${(monthNamesCompact[calendarMonth] || mName)} ${calendarYear}`;
      return `<span class="s09-date-desktop">${desktopLabel}</span><span class="s09-date-mobile">${mobileLabel}</span>`;
    }

    if (range === 'week') {
      const week = getWeekRange(dateStr || selectedDate);
      const isThisWeek = (simToday >= week.start && simToday <= week.end);
      const suffix = isThisWeek ? ` (${I18n.t('this_week')})` : '';

      const partsStart = week.start.split('-').map(Number);
      const partsEnd = week.end.split('-').map(Number);

      let desktopLabel = '';
      let mobileLabel = '';
      if (partsStart[1] === partsEnd[1]) {
        desktopLabel = `${partsStart[2]} – ${partsEnd[2]} ${monthNamesShort[partsStart[1] - 1]} ${partsEnd[0]}${suffix}`;
        mobileLabel = `${partsStart[2]}–${partsEnd[2]} ${monthNamesCompact[partsStart[1] - 1]}`;
      } else if (partsStart[0] === partsEnd[0]) {
        desktopLabel = `${partsStart[2]} ${monthNamesShort[partsStart[1] - 1]} – ${partsEnd[2]} ${monthNamesShort[partsEnd[1] - 1]} ${partsEnd[0]}${suffix}`;
        mobileLabel = `${partsStart[2]} ${monthNamesCompact[partsStart[1] - 1]} – ${partsEnd[2]} ${monthNamesCompact[partsEnd[1] - 1]}`;
      } else {
        desktopLabel = `${partsStart[2]} ${monthNamesShort[partsStart[1] - 1]} ${partsStart[0]} – ${partsEnd[2]} ${monthNamesShort[partsEnd[1] - 1]} ${partsEnd[0]}${suffix}`;
        mobileLabel = `${partsStart[2]} ${monthNamesCompact[partsStart[1] - 1]} – ${partsEnd[2]} ${monthNamesCompact[partsEnd[1] - 1]}`;
      }
      return `<span class="s09-date-desktop">${desktopLabel}</span><span class="s09-date-mobile">${mobileLabel}</span>`;
    }

    // Default 'day'
    if (!dateStr) return '';
    const parts = dateStr.split('-');
    if (parts.length < 3) return dateStr;
    const y = parseInt(parts[0], 10);
    const m = parseInt(parts[1], 10);
    const d = parseInt(parts[2], 10);
    const dt = new Date(y, m - 1, d);
    const dayName = DAY_NAMES[dt.getDay()] || '';
    const monthShort = monthNamesShort[m - 1] || '';
    const monthCompact = monthNamesCompact[m - 1] || monthShort;

    const isToday = (dateStr === simToday);
    const todayLabel = isToday ? ` (${I18n.t('today')})` : '';

    const desktopLabel = `${dayName}, ${d} ${monthShort} ${y}${todayLabel}`;
    const mobileLabel = `${dayName}, ${d} ${monthCompact}`;

    return `<span class="s09-date-desktop">${desktopLabel}</span><span class="s09-date-mobile">${mobileLabel}</span>`;
  }

  function formatTime12h(time24) {
    const [h, m] = time24.split(':');
    const hr = parseInt(h);
    const ampm = hr >= 12 ? 'PM' : 'AM';
    const hr12 = hr === 0 ? 12 : hr > 12 ? hr - 12 : hr;
    return `${hr12}:${m} ${ampm}`;
  }

  function getDayOfWeek(dateStr) {
    const { year, month, day } = parseDateParts(dateStr);
    const dt = new Date(year, month - 1, day);
    return dt.getDay();
  }

  function getWeekRange(dateStr) {
    const { year, month, day } = parseDateParts(dateStr);
    const dt = new Date(year, month - 1, day);
    const dow = dt.getDay();
    // Monday as start of week: Sunday (0) offset is -6, otherwise 1 - dow
    const diffToMonday = dow === 0 ? -6 : 1 - dow;
    const startDt = new Date(year, month - 1, day + diffToMonday);
    const endDt = new Date(startDt.getFullYear(), startDt.getMonth(), startDt.getDate() + 6);
    return {
      start: formatDateISO(startDt.getFullYear(), startDt.getMonth() + 1, startDt.getDate()),
      end: formatDateISO(endDt.getFullYear(), endDt.getMonth() + 1, endDt.getDate())
    };
  }

  function getShopGracePeriodMin() {
    try {
      const shop = Router.getAuth() || {};
      return shop.no_show_grace_min || (MockData.shop && MockData.shop.no_show_grace_min) || 30;
    } catch (e) {
      return 30;
    }
  }

  function getGracePeriodStatus(b) {
    if (b.status !== 'confirmed') return null;
    if (!b.time || !b.date) return null;
    const bookingDt = new Date(`${b.date}T${b.time}:00+06:30`);
    const simulatedNow = (typeof MockData !== 'undefined' && MockData.getSimulatedNow)
      ? MockData.getSimulatedNow()
      : new Date();
    const diffMs = simulatedNow - bookingDt;
    const diffMin = Math.floor(diffMs / 60000);
    const graceMin = getShopGracePeriodMin();

    if (diffMin > 0 && diffMin <= graceMin) {
      return { status: 'in_grace', elapsed: diffMin, remaining: graceMin - diffMin, graceMin };
    } else if (diffMin > graceMin) {
      return { status: 'expired', elapsed: diffMin, graceMin };
    }
    return null;
  }

  function isUncheckedIn(b) {
    if (b.status !== 'confirmed') return false;
    if (!b.time || !b.date) return false;
    const now = (typeof MockData !== 'undefined' && MockData.getSimulatedNow) ? MockData.getSimulatedNow() : new Date();
    const duration = b.duration_min || 90;
    const [h, m] = b.time.split(':').map(Number);
    const startDt = new Date(`${b.date}T${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:00+06:30`);
    const endDt = new Date(startDt.getTime() + duration * 60 * 1000);
    const graceMin = (typeof MockData !== 'undefined' && MockData.shop && MockData.shop.no_show_grace_min) || 30;
    const graceEndDt = new Date(endDt.getTime() + graceMin * 60 * 1000);
    return now >= endDt && now <= graceEndDt;
  }

  function parseTimeToMins(timeStr) {
    if (!timeStr || typeof timeStr !== 'string') return null;
    const [h, m] = timeStr.split(':').map(Number);
    if (isNaN(h) || isNaN(m)) return null;
    return h * 60 + m;
  }

  function isOutOfHours(b) {
    if (!b || !b.time) return false;
    if (b.status !== 'pending' && b.status !== 'confirmed') return false;
    const isWalkIn = b.source === 'walk_in'
      || b.is_walk_in === true
      || (b.name && b.name.toLowerCase().includes('walk-in'));
    if (isWalkIn) return false;

    const mins = parseTimeToMins(b.time);
    if (mins === null) return false;

    const s05Api = (typeof ScreenS05 !== 'undefined' && typeof ScreenS05.getOperatingHoursForDate === 'function')
      ? ScreenS05
      : ((typeof ScreenS04 !== 'undefined' && typeof ScreenS04.getOperatingHoursForDate === 'function') ? ScreenS04 : null);

    if (s05Api && b.date) {
      const schedule = s05Api.getOperatingHoursForDate(b.date);
      if (schedule) {
        if (schedule.isClosed) return true;
        const inShift = (schedule.shifts || []).some(shift => {
          const openMin = parseTimeToMins(shift.open);
          const closeMin = parseTimeToMins(shift.close);
          if (openMin === null || closeMin === null) return false;
          if (closeMin >= openMin) {
            return mins >= openMin && mins <= closeMin;
          }
          // Cross-midnight shift (e.g., 17:00 - 02:00)
          return mins >= openMin || mins <= closeMin;
        });
        return !inShift;
      }
    }

    // Fallback when S-05 schedule is unavailable
    const isLunch = mins >= 660 && mins <= 900;   // 11:00 - 15:00
    const isDinner = mins >= 1020 && mins <= 1320; // 17:00 - 22:00
    return !isLunch && !isDinner;
  }

  // ============================================================
  // SHIFT OCCUPANCY & CAPACITY METER UTILITIES
  // ============================================================
  function calculateDayCapacity(dateStr, list) {
    const TOTAL_SEATS = 110;
    const todayList = list.filter(b =>
      b.date === dateStr && !['cancelled', 'no_show'].includes(b.status)
    );
    const lunchList = todayList.filter(b => {
      if (!b.time) return false;
      const [h] = b.time.split(':').map(Number);
      return h >= 11 && h < 16;
    });
    const dinnerList = todayList.filter(b => {
      if (!b.time) return false;
      const [h] = b.time.split(':').map(Number);
      return h >= 16;
    });
    const lunchPax  = lunchList.reduce((s, b) => s + (parseInt(b.guests, 10) || 0), 0);
    const dinnerPax = dinnerList.reduce((s, b) => s + (parseInt(b.guests, 10) || 0), 0);
    return {
      total:      TOTAL_SEATS,
      lunchPax,   lunchPct:   Math.min(100, Math.round((lunchPax  / TOTAL_SEATS) * 100)),
      dinnerPax,  dinnerPct:  Math.min(100, Math.round((dinnerPax / TOTAL_SEATS) * 100)),
      overallPct: Math.min(100, Math.round(((lunchPax + dinnerPax) / (TOTAL_SEATS * 2)) * 100))
    };
  }

  function renderDayCapacityMeter(stats, allList) {
    // When shift filter is active, show only that shift
    if (shiftFilter === 'lunch') {
      const pct = stats.lunchPct;
      const urgency = pct >= 90 ? 'critical' : pct >= 70 ? 'busy' : 'normal';
      const barColor = pct >= 90 ? 'var(--color-error)' : pct >= 70 ? 'var(--color-warning)' : 'var(--color-success)';
      return `
        <div class="s09-capacity-meter" id="s09-capacity-meter">
          <div class="s09-cap-meter-label">
            ${Components.icon('utensils', 13)}
            <span>${I18n.t('s09_lunch_occupancy')}</span>
            <span class="s09-cap-urgency-badge s09-cap-urgency-badge--${urgency}">${urgency === 'critical' ? I18n.t('s09_cap_full') : urgency === 'busy' ? I18n.t('s09_cap_busy') : I18n.t('s09_cap_available')}</span>
          </div>
          <div class="s09-cap-bar-track">
            <div class="s09-cap-bar-fill" style="width:${pct}%; background:${barColor};"></div>
          </div>
          <div class="s09-cap-meter-stats">
            <span>${stats.lunchPax} / ${stats.total} pax</span>
            <span class="s09-cap-meter-pct">${pct}%</span>
          </div>
        </div>
      `;
    }
    if (shiftFilter === 'dinner') {
      const pct = stats.dinnerPct;
      const urgency = pct >= 90 ? 'critical' : pct >= 70 ? 'busy' : 'normal';
      const barColor = pct >= 90 ? 'var(--color-error)' : pct >= 70 ? 'var(--color-warning)' : 'var(--color-success)';
      return `
        <div class="s09-capacity-meter" id="s09-capacity-meter">
          <div class="s09-cap-meter-label">
            ${Components.icon('clock', 13)}
            <span>${I18n.t('s09_dinner_occupancy')}</span>
            <span class="s09-cap-urgency-badge s09-cap-urgency-badge--${urgency}">${urgency === 'critical' ? I18n.t('s09_cap_full') : urgency === 'busy' ? I18n.t('s09_cap_busy') : I18n.t('s09_cap_available')}</span>
          </div>
          <div class="s09-cap-bar-track">
            <div class="s09-cap-bar-fill" style="width:${pct}%; background:${barColor};"></div>
          </div>
          <div class="s09-cap-meter-stats">
            <span>${stats.dinnerPax} / ${stats.total} pax</span>
            <span class="s09-cap-meter-pct">${pct}%</span>
          </div>
        </div>
      `;
    }
    // Full day — dual segmented bar
    const lUrgency = stats.lunchPct >= 90 ? 'critical' : stats.lunchPct >= 70 ? 'busy' : 'normal';
    const dUrgency = stats.dinnerPct >= 90 ? 'critical' : stats.dinnerPct >= 70 ? 'busy' : 'normal';
    return `
      <div class="s09-capacity-meter" id="s09-capacity-meter">
        <div class="s09-cap-meter-dual">
          <div class="s09-cap-shift-block">
            <div class="s09-cap-meter-label">
              ${Components.icon('utensils', 12)}
              <span>${I18n.t('s09_shift_lunch')}</span>
              <span class="s09-cap-urgency-badge s09-cap-urgency-badge--${lUrgency}">${stats.lunchPct}%</span>
            </div>
            <div class="s09-cap-bar-track">
              <div class="s09-cap-bar-fill s09-cap-bar-fill--lunch" style="width:${stats.lunchPct}%;"></div>
            </div>
            <div class="s09-cap-meter-stats">
              <span>${stats.lunchPax}pax</span><span>of ${stats.total}</span>
            </div>
          </div>
          <div class="s09-cap-divider"></div>
          <div class="s09-cap-shift-block">
            <div class="s09-cap-meter-label">
              ${Components.icon('clock', 12)}
              <span>${I18n.t('s09_shift_dinner')}</span>
              <span class="s09-cap-urgency-badge s09-cap-urgency-badge--${dUrgency}">${stats.dinnerPct}%</span>
            </div>
            <div class="s09-cap-bar-track">
              <div class="s09-cap-bar-fill s09-cap-bar-fill--dinner" style="width:${stats.dinnerPct}%;"></div>
            </div>
            <div class="s09-cap-meter-stats">
              <span>${stats.dinnerPax}pax</span><span>of ${stats.total}</span>
            </div>
          </div>
        </div>
      </div>
    `;
  }
  function isReservationForCurrentShop(r, shopId) {
    const resShopId = r && (r.shopId ?? r.shop_id);
    return resShopId === undefined || resShopId === null || String(resShopId) === String(shopId);
  }

  function getAllReservations() {
    let queue = [];
    try {
      const raw = localStorage.getItem('pending_bookings');
      if (raw) queue = JSON.parse(raw);
    } catch (e) {
      queue = [];
    }
    if (!Array.isArray(queue)) queue = [];
    const portalCfg = (typeof MockData !== 'undefined' && MockData.shopPortalConfig) ? MockData.shopPortalConfig : {};
    const shop = (typeof Router !== 'undefined' && typeof Router.getAuth === 'function' ? Router.getAuth() : null) || portalCfg.fallbackShop || { id: 'r1' };
    const shopId = shop.id || shop.shop_id || 'r1';
    const baseList = [...queue, ...MockData.shopReservations].filter(r => isReservationForCurrentShop(r, shopId));
    const merged = baseList.map(r => {
      const cc = (contactCases || []).find(c => c.bookingId === r.id);
      return cc ? { ...r, contactCase: cc } : r;
    });
    (contactCases || []).forEach(c => {
      if (!merged.some(r => r.id === c.bookingId)) {
        const eventLabel = c.eventType === 'closure'
          ? I18n.t('contact_case_event_closure')
          : (c.eventType === 'holiday' ? I18n.t('contact_case_event_holiday') : I18n.t('contact_case_event_cancelled'));
        const failLabel = c.failureReason === 'no_email'
          ? I18n.t('contact_case_failure_no_email')
          : I18n.t('contact_case_failure_bounced');
        merged.push({
          id: c.bookingId,
          shop_id: shopId,
          name: c.guestName,
          phone: c.phone,
          date: c.date || selectedDate,
          time: c.time,
          guests: c.guests,
          status: c.eventType === 'cancelled' ? 'cancelled' : 'confirmed',
          table: null,
          user_id: null,
          source: 'online',
          notes: `${eventLabel} · ${failLabel}`,
          contactCase: c
        });
      }
    });
    return merged;
  }

  function getReservationById(id) {
    if (!id) return null;
    return getAllReservations().find(r => r.id === id) || null;
  }

  function isAttentionRequired(r) {
    if (!r) return false;
    if (r.is_conflict || r.status === 'sync_conflict') return true;
    if (r.sync_error === 'trial_ended' || r.status === 'sync_trial_ended') return true;
    if (r.pending_sync || r.source === 'offline_queue') return true;
    if (r.status === 'cancelled' || r.status === 'completed' || r.status === 'no_show') return false;
    if (r.attention_needed) return true;
    if (r.is_unchecked_in || isUncheckedIn(r)) return true;
    const isWalkIn = r.source === 'walk_in' || r.is_walk_in === true || (r.name && r.name.toLowerCase().includes('walk-in'));
    const isActivePreArrival = r.status === 'pending' || r.status === 'confirmed';
    if (isActivePreArrival && !isWalkIn && (r.is_out_of_hours || isOutOfHours(r))) return true;
    return false;
  }

  function getScopedReservations() {
    if (ledgerScenario === 'empty') {
      return [];
    }
    let list = getAllReservations();
    const week = getWeekRange(selectedDate);

    if (statusFilter === 'contact_required') {
      // Automatically scope across all dates so urgent phone contact cases on other dates are never hidden
    } else if (activeRange === 'day' || (!activeRange && activeView === 'day')) {
      list = list.filter(r => r.date === selectedDate);
    } else if (activeRange === 'week' || (!activeRange && activeView === 'week')) {
      list = list.filter(r => r.date >= week.start && r.date <= week.end);
    } else if (activeRange === 'month' || (!activeRange && activeView === 'month')) {
      const monthPrefix = `${calendarYear}-${String(calendarMonth + 1).padStart(2, '0')}`;
      list = list.filter(r => r.date && r.date.startsWith(monthPrefix));
    } else if (activeRange === 'all') {
      // all dates included
    } else if (activeView === 'list') {
      list = list.filter(r => r.date >= week.start && r.date <= week.end);
    }

    if (shiftFilter === 'lunch') {
      list = list.filter(r => {
        const [h, m] = (r.time || '00:00').split(':').map(Number);
        const mins = h * 60 + m;
        return mins >= 11 * 60 && mins <= 15 * 60;
      });
    } else if (shiftFilter === 'dinner') {
      list = list.filter(r => {
        const [h, m] = (r.time || '00:00').split(':').map(Number);
        const mins = h * 60 + m;
        return mins >= 17 * 60 && mins <= 23 * 60;
      });
    }

    return list;
  }

  /**
   * Apply non-time filters (status, attention, search) to the current scoped reservations.
   * Used by both the Day time-slot ribbon and getFilteredReservations().
   */
  function applyNonTimeFilters(scopedList) {
    let list = scopedList;

    if (statusFilter === 'contact_required') {
      list = list.filter(r => Boolean(r.contactCase));
      if (contactStatusFilter !== 'all') {
        list = list.filter(r => r.contactCase && r.contactCase.status === contactStatusFilter);
      }
    } else if (statusFilter === 'cancelled') {
      list = list.filter(r => r.status === 'cancelled');
    } else if (statusFilter === 'no_show') {
      list = list.filter(r => r.status === 'no_show');
    } else if (statusFilter !== 'all') {
      list = list.filter(r => r.status === statusFilter);
    }

    if (attentionOnly) {
      list = list.filter(isAttentionRequired);
    }

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      list = list.filter(r =>
        (r.name && r.name.toLowerCase().includes(q)) ||
        (r.name_mm && r.name_mm.includes(q)) ||
        (r.id && r.id.toLowerCase().includes(q)) ||
        (r.phone && r.phone.includes(q))
      );
    }

    return list;
  }

  function getFilteredReservations() {
    let list = applyNonTimeFilters(getScopedReservations());

    if (activeRange === 'day' && statusFilter !== 'contact_required' && timeFilter !== 'all') {
      list = list.filter(r => r.time === timeFilter);
    }

    list.sort((a, b) => {
      if (a.date === b.date) return (a.time || '').localeCompare(b.time || '');
      return (a.date || '').localeCompare(b.date || '');
    });

    return list;
  }

  function getStatusCounts() {
    if (ledgerScenario === 'empty') {
      return {
        total: 0,
        totalGuests: 0,
        confirmed: 0,
        pending: 0,
        checked_in: 0,
        completed: 0,
        cancelled: 0,
        no_show: 0,
        attention_required: 0,
        pendingGuestCallbacks: 0,
        vipCount: 0,
        estSpendFormatted: '0 Ks'
      };
    }
    const list = getScopedReservations();
    const totalGuests = list.reduce((sum, r) => sum + (parseInt(r.guests, 10) || 0), 0);
    const attentionCount = list.filter(isAttentionRequired).length;
    const vipCount = list.filter(r => (r.table && r.table.startsWith('VIP')) || (r.preferred_seat_tags && r.preferred_seat_tags.includes('VIP Room'))).length;
    const estSpend = totalGuests * 35000;
    const estSpendFormatted = estSpend >= 1000000
      ? `${(estSpend / 1000000).toFixed(1)}M Ks`
      : `${estSpend.toLocaleString()} Ks`;

    return {
      total: list.length,
      totalGuests: totalGuests,
      confirmed: list.filter(r => r.status === 'confirmed').length,
      pending: list.filter(r => r.status === 'pending').length,
      checked_in: list.filter(r => r.status === 'checked_in').length,
      completed: list.filter(r => r.status === 'completed').length,
      cancelled: list.filter(r => r.status === 'cancelled').length,
      no_show: list.filter(r => r.status === 'no_show').length,
      attention_required: attentionCount,
      pendingGuestCallbacks: attentionCount,
      vipCount: vipCount,
      estSpendFormatted: estSpendFormatted
    };
  }

  function getBookingsForDate(dateStr) {
    return getAllReservations().filter(r => r.date === dateStr);
  }

  function getStatusColor(status) {
    const palette = {
      confirmed: 'var(--color-success)',
      pending: 'var(--color-warning)',
      checked_in: 'var(--color-primary)',
      completed: 'var(--color-on-surface-variant)',
      cancelled: 'var(--color-error)',
      no_show: 'var(--color-error)',
      sync_conflict: 'var(--color-error)',
      sync_trial_ended: 'var(--color-error)'
    };
    return palette[status] || palette.confirmed;
  }

  function getMonthCellClass(dayData) {
    if (!dayData || dayData.total === 0) return '';
    const statusOrder = ['confirmed', 'pending', 'checked_in', 'completed', 'cancelled', 'no_show', 'sync_conflict', 'sync_trial_ended'];
    const dominant = statusOrder.find(status => (dayData[status] || 0) > 0) || 'confirmed';
    return `s09-month-cell--${dominant}`;
  }

  function getStatusStyle(status) {
    if (typeof Components !== 'undefined' && Components.getReservationStatusConfig) {
      return Components.getReservationStatusConfig(status);
    }
    const styles = {
      confirmed:        { bg: 'var(--color-reservation-status-confirmed-bg)', text: 'var(--color-reservation-status-confirmed)', border: 'var(--color-reservation-status-confirmed-border)', dot: 'var(--color-success)' },
      pending:          { bg: 'var(--color-reservation-status-pending-bg)', text: 'var(--color-reservation-status-pending)', border: 'var(--color-reservation-status-pending-border)', dot: 'var(--color-warning)' },
      checked_in:       { bg: 'var(--color-reservation-status-checked-in-bg)', text: 'var(--color-reservation-status-checked-in)', border: 'var(--color-reservation-status-checked-in-border)', dot: 'var(--color-reservation-status-checked-in)' },
      completed:        { bg: 'var(--color-reservation-status-completed-bg)', text: 'var(--color-reservation-status-completed)', border: 'var(--color-reservation-status-completed-border)', dot: 'var(--color-reservation-status-completed)' },
      cancelled:        { bg: 'var(--color-reservation-status-cancelled-bg)', text: 'var(--color-reservation-status-cancelled)', border: 'var(--color-reservation-status-cancelled-border)', dot: 'var(--color-error)' },
      no_show:          { bg: 'var(--color-reservation-status-no-show-bg)', text: 'var(--color-reservation-status-no-show)', border: 'var(--color-reservation-status-no-show-border)', dot: 'var(--color-error)' },
      sync_conflict:    { bg: 'var(--color-reservation-status-cancelled-bg)', text: 'var(--color-reservation-status-cancelled)', border: 'var(--color-reservation-status-cancelled-border)', dot: 'var(--color-error)' },
      sync_trial_ended: { bg: 'var(--color-reservation-status-cancelled-bg)', text: 'var(--color-reservation-status-cancelled)', border: 'var(--color-reservation-status-cancelled-border)', dot: 'var(--color-error)' }
    };
    return styles[status] || styles.confirmed;
  }
  function render() {
    // Process incoming route parameters (e.g. from S-01 Action Center deep links)
    const params = (typeof Router !== 'undefined' && typeof Router.getParams === 'function') ? Router.getParams() : {};
    let hasIncomingParams = false;
    if (params && Object.keys(params).length > 0) {
      if (params.date && /^\d{4}-\d{2}-\d{2}$/.test(params.date)) {
        selectedDate = params.date;
        const dateParts = params.date.split('-');
        if (dateParts.length === 3) {
          calendarYear = parseInt(dateParts[0], 10);
          calendarMonth = parseInt(dateParts[1], 10) - 1;
        }
        hasIncomingParams = true;
      }
      if (params.range && ['day', 'week', 'month', 'all'].includes(params.range)) {
        activeRange = params.range;
        if (params.range === 'month') activeView = 'month';
        else if (params.range === 'week') activeView = 'week';
        else if (params.range === 'day') activeView = 'day';
        hasIncomingParams = true;
      }
      if (params.view && ['day', 'week', 'month', 'list', 'columns'].includes(params.view)) {
        activeView = params.view;
        if (params.view === 'month') activeRange = 'month';
        hasIncomingParams = true;
      }
      if (params.shift && ['all', 'lunch', 'dinner'].includes(params.shift)) {
        shiftFilter = params.shift;
        hasIncomingParams = true;
      }
      if (params.status && ['all', 'confirmed', 'pending', 'checked_in', 'completed', 'cancelled', 'no_show', 'attention_required'].includes(params.status)) {
        if (params.status === 'attention_required') {
          statusFilter = 'all';
          attentionOnly = true;
        } else {
          statusFilter = params.status;
        }
        hasIncomingParams = true;
      }
      if (params.attention === 'true' || params.attention === '1') {
        attentionOnly = true;
        hasIncomingParams = true;
      }
      if (params.filter === 'guest_callback') {
        statusFilter = 'pending';
        hasIncomingParams = true;
      }
      if (params.filter === 'conflict') {
        statusFilter = 'all';
        attentionOnly = true;
        const firstConflict = getAllReservations().find(r => r.status === 'sync_conflict');
        if (firstConflict) {
          activeConflictId = firstConflict.id;
          if (firstConflict.date && !params.date) {
            selectedDate = firstConflict.date;
            const cParts = firstConflict.date.split('-');
            if (cParts.length === 3) {
              calendarYear = parseInt(cParts[0], 10);
              calendarMonth = parseInt(cParts[1], 10) - 1;
            }
          }
        }
        hasIncomingParams = true;
      }
      if (params.filter === 'offline') {
        isOffline = true;
        hasIncomingParams = true;
      }

      // One-time route param consumption:
      // Clear params and normalize address bar hash to prevent filter-locking on re-render
      if (hasIncomingParams) {
        Object.keys(params).forEach(k => delete params[k]);
        if (typeof window !== 'undefined' && window.history && typeof window.history.replaceState === 'function') {
          const cleanHash = (window.location.hash || '').split('?')[0] || '#/shop/ledger';
          window.history.replaceState(null, '', cleanHash);
        }
      }
    }

    const lang = I18n.getLang();
    const counts = getStatusCounts();
    const filtered = getFilteredReservations();

    const isMobile = (typeof window !== 'undefined' && window.innerWidth < 768);
    let viewHtml = '';
    if (statusFilter === 'contact_required') {
      viewHtml = renderListView(filtered);
    } else if (activeRange === 'day') {
      viewHtml = renderDayView(filtered);
    } else if (activeRange === 'week') {
      if (isMobile) {
        viewHtml = renderWeekSummaryCardsMobile(filtered);
      } else if (activeView === 'columns' || activeView === 'week') {
        viewHtml = renderWeekColumnsView(filtered);
      } else {
        viewHtml = renderWeekListView(filtered);
      }
    } else if (activeRange === 'month') {
      if (isMobile) {
        viewHtml = renderMonthSummaryCardsMobile(filtered);
      } else if (activeView === 'list') {
        viewHtml = renderMonthListView(filtered);
      } else {
        viewHtml = renderMonthView(filtered);
      }
    } else {
      viewHtml = renderListView(filtered);
    }

    // Preserve scroll position across in-page re-renders
    const winY = (typeof window !== 'undefined') ? (window.scrollY || window.pageYOffset || 0) : 0;
    const adminContentEl = typeof document !== 'undefined' ? document.querySelector('.admin-content') : null;
    const contentY = adminContentEl ? adminContentEl.scrollTop : 0;
    const savedScrollY = Math.max(winY, contentY);
    const savedStatusRibbonScroll = typeof document !== 'undefined' ? (document.getElementById('s09-tier4-ribbon')?.scrollLeft || 0) : 0;
    const savedTimeRibbonScroll = typeof document !== 'undefined' ? (document.getElementById('s09-time-ribbon')?.scrollLeft || 0) : 0;

    const activeEl = typeof document !== 'undefined' ? document.activeElement : null;
    const isSearchFocused = activeEl && activeEl.classList && activeEl.classList.contains('s09-search-field');
    const selStart = isSearchFocused ? activeEl.selectionStart : null;
    const selEnd = isSearchFocused ? activeEl.selectionEnd : null;

    const pageHeaderHtml = (typeof Components !== 'undefined' && typeof Components.pageHeader === 'function')
      ? Components.pageHeader(I18n.t('booking_ledger'))
      : `<div class="page-header"><div><h1 class="page-header__title">${I18n.t('booking_ledger')}</h1></div></div>`;

    const content = `
      <div class="s09-shell">
        ${pageHeaderHtml}
        <div class="s09-unified-hud ${isHudRevealed ? 'is-revealed' : ''} ${savedScrollY > 15 ? 'is-scrolled' : ''}" id="s09-unified-hud">
          <div class="s09-topbar-panel" id="s09-topbar-panel">
            ${renderTopBar(counts, filtered.length, filtered)}
            ${renderAlertBar()}
          </div>
          ${activeRange === 'contact_cases' ? '' : `
            <div class="s09-ribbon-panel" id="s09-ribbon-panel">
              ${renderStatusRibbon(counts)}
            </div>
          `}
        </div>
        <div class="s09-view-container">
          ${viewHtml}
        </div>
      </div>
      ${isPdfModalOpen ? renderPdfModal() : ''}
      ${isTrialEndedModalOpen ? renderTrialEndedModal() : ''}
      <button class="s09-fab-new-booking" onclick="ScreenS09.openNewBookingModal()" title="${I18n.t('new_booking')}" aria-label="${I18n.t('new_booking')}">
        ${Components.icon('plus', 24)}
      </button>
    `;

    const existingContentInner = typeof document !== 'undefined' ? document.querySelector('.admin-content__inner') : null;
    if (existingContentInner && document.querySelector('.s09-shell')) {
      existingContentInner.innerHTML = content;
    } else {
      App.renderAdminPage('shop', I18n.t('sidebar_booking_ledger'), content);
    }

    if (savedScrollY > 0) {
      if (typeof window !== 'undefined' && window.scrollTo) {
        window.scrollTo(0, savedScrollY);
      }
      if (adminContentEl && adminContentEl.scrollTop !== undefined) {
        adminContentEl.scrollTop = savedScrollY;
      }
    }

    if (typeof document !== 'undefined') {
      const statusRibbonEl = document.getElementById('s09-tier4-ribbon');
      if (statusRibbonEl && savedStatusRibbonScroll > 0) {
        statusRibbonEl.scrollLeft = savedStatusRibbonScroll;
      }
      const timeRibbonEl = document.getElementById('s09-time-ribbon');
      if (timeRibbonEl) {
        if (savedTimeRibbonScroll > 0) {
          timeRibbonEl.scrollLeft = savedTimeRibbonScroll;
        }
        const activeTimeTab = timeRibbonEl.querySelector('.s09-time-tab.active');
        if (activeTimeTab) {
          const tabLeft = activeTimeTab.offsetLeft;
          const tabRight = tabLeft + activeTimeTab.offsetWidth;
          const viewLeft = timeRibbonEl.scrollLeft;
          const viewRight = viewLeft + timeRibbonEl.clientWidth;
          if (tabLeft < viewLeft) {
            timeRibbonEl.scrollLeft = Math.max(0, tabLeft - 12);
          } else if (tabRight > viewRight) {
            timeRibbonEl.scrollLeft = tabRight - timeRibbonEl.clientWidth + 12;
          }
        }
      }
    }

    if (isSearchFocused) {
      const newSearch = document.querySelector('.s09-search-field');
      if (newSearch) {
        newSearch.focus();
        if (selStart !== null) newSearch.setSelectionRange(selStart, selEnd);
      }
    }

    setTimeout(() => {
      attachRibbonScrollHandlers();
      attachScrollHudHandler();
      if (activeConflictId) {
        const conflictEl = document.querySelector('.s09-ledger-row--conflict, .s09-list-row--conflict, .s09-alert--conflict');
        if (conflictEl && conflictEl.scrollIntoView) {
          conflictEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      }
    }, 50);

    if (typeof StateDock !== 'undefined') {
      StateDock.setStates(typeof ScreenS09DemoStates !== 'undefined' ? ScreenS09DemoStates : (window.ScreenS09DemoStates || {}));
    }
  }

  // ============================================================
  // UNIFIED CONTROL BOX & TOP KPI ARCHITECTURE (Photo-Exact Layout)
  // Section 1 (Topmost): 4 KPI Summary Cards
  // ============================================================
  // UNIFIED 2-ROW COMPACT CONTROL DECK (S-02 Redesign)
  // Row 1: RANGE Switcher (Left) + Actions Cluster [Sync] [Export] [+ Add Booking] (Right)
  // Row 2: Date Nav + Shifts (Left) + Integrated Search Bar (Right)
  // ============================================================
  function renderViewSwitcher() {
    if (activeRange === 'day' || activeRange === 'all' || activeRange === 'contact_cases') {
      return '';
    }
    if (activeRange === 'week') {
      const isCols = (activeView === 'columns' || activeView === 'week');
      return `
        <div class="s09-view-switcher" role="tablist" aria-label="${I18n.t('s09_aria_view_mode')}">
          <button class="s09-view-tab ${!isCols ? 'active' : ''}" onclick="ScreenS09.setView('list')" role="tab" aria-selected="${!isCols}">
            <span>${I18n.t('s02_view_list')}</span>
          </button>
          <button class="s09-view-tab ${isCols ? 'active' : ''}" onclick="ScreenS09.setView('columns')" role="tab" aria-selected="${isCols}">
            <span>${I18n.t('s02_view_columns')}</span>
          </button>
        </div>
      `;
    }
    if (activeRange === 'month') {
      const isMonth = (activeView === 'month');
      return `
        <div class="s09-view-switcher" role="tablist" aria-label="${I18n.t('s09_aria_view_mode')}">
          <button class="s09-view-tab ${isMonth ? 'active' : ''}" onclick="ScreenS09.setView('month')" role="tab" aria-selected="${isMonth}">
            <span>${I18n.t('s02_view_calendar')}</span>
          </button>
          <button class="s09-view-tab ${!isMonth ? 'active' : ''}" onclick="ScreenS09.setView('list')" role="tab" aria-selected="${!isMonth}">
            <span>${I18n.t('s02_view_list')}</span>
          </button>
        </div>
      `;
    }
    return '';
  }

  function renderTopBar(counts, filteredCount = 0, filtered = []) {
    const formattedDateText = formatNavDateDisplay(selectedDate, activeRange);
    const lang = I18n.getLang();
    let todayPillLabel = I18n.t('today');
    if (activeRange === 'week') {
      todayPillLabel = I18n.t('this_week');
    } else if (activeRange === 'month') {
      todayPillLabel = I18n.t('this_month');
    }

    const lastUpdatedLabel = I18n.t('last_updated_at', { time: lastUpdatedTime });
    const staleTooltip = I18n.t('stale_data_warning', { time: lastUpdatedTime });

    // Range tabs with dynamic single-line bilingual / i18n support
    const rangeTabs = [
      { id: 'day',   label: I18n.t('ledger_tab_day') },
      { id: 'week',  label: I18n.t('ledger_tab_week') },
      { id: 'month', label: I18n.t('ledger_tab_month') },
      { id: 'all',   label: I18n.t('ledger_tab_all') }
    ];

    const dayScoped = activeRange === 'day' ? applyNonTimeFilters(getScopedReservations()) : [];
    const availableTimes = Array.from(new Set(dayScoped.map(r => r.time).filter(Boolean))).sort();
    if (activeRange === 'day' && timeFilter !== 'all' && !availableTimes.includes(timeFilter)) {
      timeFilter = 'all';
    }

    const isFilterActive = Boolean(searchQuery || statusFilter !== 'all' || shiftFilter !== 'all' || attentionOnly || (activeRange === 'day' && timeFilter !== 'all'));

    return `
      <header class="s09-topbar">
        <!-- ROW 1: RANGE SWITCHER (LEFT) + ACTIONS CLUSTER (RIGHT) -->
        <div class="s09-toolbar-row-primary">
          <!-- Left: Range Switcher -->
          <div class="s09-range-container">
            <div class="s09-range-switcher" role="tablist" aria-label="${I18n.t('s09_aria_range_filter')}">
              ${rangeTabs.map(t => `
                <button class="s09-range-tab ${activeRange === t.id ? 'active' : ''}" onclick="ScreenS09.setRange('${t.id}')" role="tab" aria-selected="${activeRange === t.id}">
                  <span class="s09-range-label">${t.label}</span>
                  ${t.badge > 0 ? `<span style="margin-left:5px; padding:1px 6px; border-radius:var(--radius-full); background:var(--color-error); color:var(--color-on-error); font-size:10.5px; font-weight:700; line-height:1.3;">${t.badge}</span>` : ''}
                </button>
              `).join('')}
            </div>
          </div>

          <!-- Right: Actions Cluster [View Switcher] [+ Add Booking] -->
          <div class="s09-action-cluster">
            ${renderViewSwitcher()}

            <!-- Primary + Add Booking Button -->
            <button class="s09-add-booking-btn" onclick="ScreenS09.openNewBookingModal()" title="${I18n.t('new_booking')}">
              ${Components.icon('plus', 16)} <span>${I18n.t('new_booking')}</span>
            </button>
          </div>
        </div>

        <div class="s09-topbar-divider" role="separator" aria-hidden="true"></div>

        <!-- ROW 2: DATE NAV + SHIFTS (LEFT) + SEARCH (RIGHT) -->
        <div class="s09-toolbar-row-secondary">
          <div class="s09-toolbar-left-cluster">
            <div class="s09-date-nav-group">
              <button class="s09-date-nav-arrow ${activeRange === 'all' ? 'disabled' : ''}"
                      onclick="${activeRange === 'all' ? '' : 'ScreenS09.navigateDate(-1)'}"
                      title="${I18n.t('previous')}"
                      aria-label="${I18n.t('s09_aria_prev_date')}"
                      ${activeRange === 'all' ? 'disabled style="opacity:0.35; pointer-events:none; cursor:not-allowed;"' : ''}>
                ${Components.icon('chevronLeft', 16)}
              </button>
              ${Components.datePicker({
                id: 's09-date-picker',
                value: selectedDate,
                displayValue: formattedDateText,
                onChange: 'ScreenS09.setDate(value)',
                className: `s09-ledger-datepicker ${activeRange === 'all' ? 's09-datepicker--all' : ''}`
              })}
              <button class="s09-date-nav-arrow ${activeRange === 'all' ? 'disabled' : ''}"
                      onclick="${activeRange === 'all' ? '' : 'ScreenS09.navigateDate(1)'}"
                      title="${I18n.t('next')}"
                      aria-label="${I18n.t('s09_aria_next_date')}"
                      ${activeRange === 'all' ? 'disabled style="opacity:0.35; pointer-events:none; cursor:not-allowed;"' : ''}>
                ${Components.icon('chevronRight', 16)}
              </button>
              <button class="s09-date-today-pill" onclick="ScreenS09.goToday()">
                ${todayPillLabel}
              </button>
            </div>

            <div class="s09-shift-group" role="group" aria-label="${I18n.t('s09_aria_shift_filter')}">
              <button class="s09-shift-tab ${shiftFilter === 'all' ? 'active' : ''}" onclick="ScreenS09.setShiftFilter('all')" aria-pressed="${shiftFilter === 'all'}">
                ${I18n.t('shift_all')}
              </button>
              <button class="s09-shift-tab ${shiftFilter === 'dinner' ? 'active' : ''}" onclick="ScreenS09.setShiftFilter('dinner')" aria-pressed="${shiftFilter === 'dinner'}">
                ${I18n.t('shift_dinner')}
              </button>
              <button class="s09-shift-tab ${shiftFilter === 'lunch' ? 'active' : ''}" onclick="ScreenS09.setShiftFilter('lunch')" aria-pressed="${shiftFilter === 'lunch'}">
                ${I18n.t('shift_lunch')}
              </button>
            </div>
          </div>

          <!-- Right: Search Bar + Operational Tools -->
          <div class="s09-search-container">
            <div class="s09-search-bar">
              <span class="s09-search-icon">${Components.icon('search', 14)}</span>
              <input type="text" class="s09-search-field" placeholder="${I18n.t('search_customer')}"
                value="${searchQuery}" oninput="ScreenS09.setSearch(this.value)"
                aria-label="${I18n.t('s02_search_aria_label')}" />
              ${searchQuery ? `<button class="s09-search-clear" onclick="ScreenS09.setSearch(''); event.stopPropagation();" title="${I18n.t('clear')}" aria-label="${I18n.t('s02_clear_search')}">${Components.icon('x', 14)}</button>` : ''}
            </div>

            <!-- Compact Operational Tools (Reset Filters, Sync & PDF Export) -->
            <div class="s09-search-tools">
              ${isFilterActive ? `
                <button class="s09-reset-filters-btn" onclick="ScreenS09.resetFilters()" title="${I18n.t('reset')}" aria-label="${I18n.t('reset')}">
                  ${Components.icon('rotateCcw', 13)}
                  <span>${I18n.t('reset')}</span>
                </button>
              ` : ''}

              <button class="s09-tool-icon-btn s09-sync-btn ${isOffline ? 's09-sync-btn--offline' : 's09-sync-btn--online'} ${isCacheStale ? 's09-sync-btn--stale' : ''}"
                      onclick="${isCacheStale ? 'ScreenS09.forceResync()' : 'ScreenS09.manualResync(event)'}"
                      title="${isOffline ? (I18n.t('offline_click_to_sync')) : (isCacheStale ? staleTooltip : `${lastUpdatedLabel} • ${I18n.t('sync_now')}`)}"
                      aria-label="${isOffline ? (I18n.t('offline_click_to_sync')) : `${lastUpdatedLabel} - ${I18n.t('sync_now')}`}">
                ${Components.icon(isOffline || isCacheStale ? 'alertTriangle' : 'refresh', 14)}
                <span class="s09-sync-status-dot ${isOffline ? 's09-dot--offline' : (isCacheStale ? 's09-dot--stale' : 's09-dot--online')}"></span>
                ${isOffline && pendingSyncCount > 0 ? `<span class="s09-sync-count-badge" title="${pendingSyncCount} pending">${pendingSyncCount}</span>` : ''}
              </button>
              <button class="s09-tool-icon-btn s09-export-btn" onclick="ScreenS09.openPdfModal()" title="${I18n.t('export_ledger')}" aria-label="${I18n.t('export_ledger')}">
                ${Components.icon('fileText', 14)}
              </button>
            </div>
          </div>
        </div>
      </header>
    `;
  }

  function renderContactSubFilterRow() {
    if (statusFilter !== 'contact_required') return '';
    const subChips = [
      { id: 'all', label: I18n.t('contact_case_filter_all') },
      { id: 'not_started', label: I18n.t('contact_case_status_not_started') },
      { id: 'in_progress', label: I18n.t('contact_case_status_in_progress') },
      { id: 'unable', label: I18n.t('contact_case_status_unable') },
      { id: 'done', label: I18n.t('contact_case_status_done') }
    ];
    return `
      <div class="s09-time-row s09-contact-subfilter-row" style="display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap; padding-top:6px;">
        <div class="s09-time-group" role="group" aria-label="${I18n.t('contact_cases_title')}" style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
          ${subChips.map(ch => `
            <button type="button" class="s09-time-tab ${contactStatusFilter === ch.id ? 'active' : ''}" onclick="ScreenS09.setContactStatusFilter('${ch.id}')" aria-pressed="${contactStatusFilter === ch.id}">
              ${ch.label}
            </button>
          `).join('')}
        </div>
      </div>
    `;
  }

  function renderDayTimeFilterRow() {
    if (statusFilter === 'contact_required') {
      return renderContactSubFilterRow();
    }
    if (activeRange !== 'day') return '';
    const dayScoped = applyNonTimeFilters(getScopedReservations());
    const availableTimes = Array.from(new Set(dayScoped.map(r => r.time).filter(Boolean))).sort();
    if (availableTimes.length === 0) return '';
    if (timeFilter !== 'all' && !availableTimes.includes(timeFilter)) {
      timeFilter = 'all';
    }
    return `
      <div class="s09-time-row">
        <div class="s09-ribbon-scroll-wrapper">
          <button type="button" class="s09-ribbon-scroll-btn s09-ribbon-scroll-btn--prev is-hidden" id="s09-time-prev-btn" onclick="ScreenS09.slideTimeRibbon(-200)" title="${I18n.t('previous')}" aria-label="${I18n.t('s09_aria_scroll_left')}">
            ${Components.icon('chevronLeft', 14)}
          </button>
          <div class="s09-time-group" id="s09-time-ribbon" role="group" aria-label="${I18n.t('time_all')}">
            <button type="button" class="s09-time-tab ${timeFilter === 'all' ? 'active' : ''}" onclick="ScreenS09.setTimeFilter('all')" aria-pressed="${timeFilter === 'all'}">
              <span>${I18n.t('time_all')}</span>
            </button>
            ${availableTimes.map(tm => {
              const hasAttention = dayScoped.some(r => r.time === tm && (r.status === 'pending' || isAttentionRequired(r)));
              return `
              <button type="button" class="s09-time-tab ${timeFilter === tm ? 'active' : ''}" onclick="ScreenS09.setTimeFilter('${tm}')" aria-pressed="${timeFilter === tm}">
                <span>${tm}</span>
                ${hasAttention ? '<span class="s09-time-tab__dot" aria-hidden="true"></span>' : ''}
              </button>
            `;
            }).join('')}
          </div>
          <button type="button" class="s09-ribbon-scroll-btn s09-ribbon-scroll-btn--next is-hidden" id="s09-time-next-btn" onclick="ScreenS09.slideTimeRibbon(200)" title="${I18n.t('next')}" aria-label="${I18n.t('s09_aria_scroll_right')}">
            ${Components.icon('chevronRight', 14)}
          </button>
        </div>
      </div>
    `;
  }

  function renderStatusRibbon(counts) {
    return `
      <div class="s09-outside-controls" role="region" aria-label="${I18n.t('s09_aria_status_filter')}">
        <div class="s09-ribbon-scroll-wrapper">
          <button class="s09-ribbon-scroll-btn s09-ribbon-scroll-btn--prev is-hidden" id="s09-ribbon-prev-btn" onclick="ScreenS09.slideRibbon(-200)" title="${I18n.t('previous')}" aria-label="${I18n.t('s09_aria_scroll_left')}">
            ${Components.icon('chevronLeft', 14)}
          </button>
          <div class="s09-tier4-ribbon" id="s09-tier4-ribbon">
            ${renderStatusRibbonPills(counts)}
          </div>
          <button class="s09-ribbon-scroll-btn s09-ribbon-scroll-btn--next is-hidden" id="s09-ribbon-next-btn" onclick="ScreenS09.slideRibbon(200)" title="${I18n.t('next')}" aria-label="${I18n.t('s09_aria_scroll_right')}">
            ${Components.icon('chevronRight', 14)}
          </button>
        </div>
        ${renderDayTimeFilterRow()}
      </div>
    `;
  }

  function renderStatusRibbonPills(counts) {
    const pendingLabel = I18n.t('status_pending');
    const noShowLabel = I18n.t('status_no_show');

    const openCasesCount = getOpenContactCasesCount();
    const pills = [
      { id: 'all',              label: I18n.t('all_bookings') },
      { id: 'confirmed',        label: I18n.t('status_confirmed') },
      { id: 'checked_in',       label: I18n.t('status_checked_in') },
      { id: 'completed',        label: I18n.t('status_completed') },
      { id: 'cancelled',        label: I18n.t('status_cancelled') },
      { id: 'no_show',          label: noShowLabel },
      { id: 'pending',          label: pendingLabel, badge: counts.pending || 0, badgeTone: 'warn' },
      { id: 'contact_required', label: I18n.t('contact_required_filter'), badge: openCasesCount, badgeTone: 'error' }
    ];

    return pills.map(p => `
      <button class="s09-ribbon-pill s09-ribbon-pill--${p.id} ${statusFilter === p.id ? 'active' : ''}" onclick="ScreenS09.setStatusFilter('${p.id}')" role="tab" aria-selected="${statusFilter === p.id}" aria-pressed="${statusFilter === p.id}">
        <span class="s09-ribbon-pill__label">${p.label}</span>
        ${p.badge > 0 ? `<span class="s09-ribbon-pill__count ${p.badgeTone ? `s09-ribbon-pill__count--${p.badgeTone}` : ''}">${p.badge}</span>` : ''}
      </button>
    `).join('');
  }

  // ============================================================
  // SLIM ALERT STRIP (offline + sync conflicts, compact)
  // ============================================================
  function renderAlertBar() {
    const parts = [];

    // 1. WebSocket Live Stream Disconnection Banner
    if (isWsDisconnected) {
      parts.push(`
        <div class="s09-alert s09-alert--warn" style="background:var(--color-warning-container); border:1px solid var(--color-warning); border-radius:var(--radius-md, 8px); display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:8px; margin-bottom:8px; box-sizing:border-box;">
          <div style="display:flex; align-items:center; gap:8px; font-size:12px; color:var(--color-on-warning-container); min-width:0; flex:1 1 200px;">
            <span class="ez-kpi-live-pulse ez-kpi-live-pulse--connecting"></span>
            <span style="word-break:break-word;"><strong>${I18n.t('s02_sse_disconnected_title')}:</strong> ${I18n.t('s02_sse_auto_reconnect')}</span>
          </div>
          <button class="btn btn-sm btn-primary s09-btn-action" onclick="ScreenS09.forceReconnectLiveStream()" style="font-size:12px; min-height:36px; padding:6px 14px; white-space:nowrap; flex-shrink:0;">
            ${Components.icon('refresh', 12)} ${I18n.t('s02_reconnect_now')}
          </button>
        </div>
      `);
    }

    // 2. Cache Staleness Visual Warning Banner (> 2 hours)
    if (isCacheStale) {
      parts.push(Components.stalenessBanner({
        hoursAgo: 2,
        onResync: 'ScreenS09.forceResync()'
      }));
    }

    // 3. Offline Mode
    if (isOffline) {
      parts.push(`
        <div class="s09-alert s09-alert--offline">
          <span class="s09-alert__icon">${Components.icon('refresh', 13)}</span>
          <span class="s09-alert__msg"><strong>${I18n.t('offline_mode')}</strong> — ${I18n.t('offline_banner_text')}</span>
          ${pendingSyncCount > 0 ? `<span class="s09-pill s09-pill--warn">${pendingSyncCount} pending</span>` : ''}
        </div>
      `);
    }

    const conflicts = getAllReservations().filter(r => r.status === 'sync_conflict');
    conflicts.slice(0, 3).forEach(c => {
      const isOpen = activeConflictId === c.id;
      parts.push(`
        <div class="s09-alert s09-alert--conflict ${isOpen ? 'open' : ''}">
          <span class="s09-alert__icon">${Components.icon('alertTriangle', 13)}</span>
          <span class="s09-alert__msg">
            <strong>${c.id}</strong> ${c.name} · ${c.date} ${c.time} ·
            <a href="tel:${c.phone}" style="color:inherit; text-decoration:underline;">${c.phone}</a>
          </span>
          <button class="s09-alert__toggle" onclick="event.stopPropagation(); ScreenS09.toggleConflictDetail('${c.id}')">${isOpen ? '▲ ' : '▼ '}${I18n.t('details')}</button>
          <button class="s09-alert__dismiss" onclick="event.stopPropagation(); ScreenS09.resolveConflict('${c.id}')" title="${I18n.t('s09_aria_dismiss')}">${Components.icon('x', 12)}</button>
        </div>
        ${isOpen ? `<div class="s09-conflict-panel">${I18n.t('sync_conflict_instruction')}</div>` : ''}
      `);
    });

    const trialErrors = getAllReservations().filter(r => r.sync_error === 'trial_ended' || r.status === 'sync_trial_ended');
    trialErrors.slice(0, 3).forEach(t => {
      const isOpen = activeTrialEndedId === t.id;
      parts.push(`
        <div class="s09-alert s09-alert--trial-ended ${isOpen ? 'open' : ''}">
          <span class="s09-alert__icon">${Components.icon('alertCircle', 13)}</span>
          <span class="s09-alert__msg">
            <strong>${t.reservation_no || t.id}</strong> ${t.name} · ${t.date} ${t.time} ·
            <a href="tel:${t.phone}" style="color:inherit; text-decoration:underline;">${t.phone}</a>
            — <strong style="color:var(--color-error);">${I18n.t('trial_ended_sync_badge')}</strong>
          </span>
          <button class="s09-alert__toggle" onclick="event.stopPropagation(); ScreenS09.openTrialEndedModal('${t.id}')">${Components.icon('externalLink', 12)} ${I18n.t('details')}</button>
          <button class="s09-alert__dismiss" onclick="event.stopPropagation(); ScreenS09.resolveTrialEndedError('${t.id}')" title="${I18n.t('s09_aria_dismiss')}">${Components.icon('x', 12)}</button>
        </div>
        ${isOpen ? `<div class="s09-trial-ended-panel">
          <div style="font-weight:700; color:var(--color-error); margin-bottom:4px;">${I18n.t('subscription_trial_ended_title')}</div>
          <div style="margin-bottom:6px;">${I18n.t('subscription_trial_ended_msg')}</div>
          <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;">
            <button class="btn btn-sm btn-primary" onclick="event.stopPropagation(); ScreenS09.openTrialEndedModal('${t.id}')" style="font-size:11.5px; padding:4px 10px;">${Components.icon('fileText', 12)} ${I18n.t('view_details')}</button>
            <a href="tel:${t.phone}" class="btn btn-sm btn-secondary" style="font-size:11.5px; padding:4px 10px; text-decoration:none; display:inline-flex; align-items:center; gap:4px;">${Components.icon('phone', 12)} ${I18n.t('call_customer')}</a>
          </div>
        </div>` : ''}
      `);
    });

    return parts.join('');
  }

  function renderDateLabel() {
    if (activeView === 'day' || activeView === 'week' || activeView === 'list') {
      return Components.datePicker({
        id: 's09-date-picker',
        value: selectedDate,
        onChange: 'ScreenS09.setDate(value)'
      });
    }
    if (activeView === 'month') {
      const monthName = MONTH_NAMES[calendarMonth] || '';
      return Components.datePicker({
        id: 's09-month-picker',
        value: `${calendarYear}-${String(calendarMonth + 1).padStart(2, '0')}-01`,
        displayValue: `${monthName} ${calendarYear}`,
        onChange: 'ScreenS09.setDate(value)'
      });
    }
    return formatDate(selectedDate);
  }  // ============================================================
  // UNIFIED LEDGER ROW COMPONENT (Photo-Exact Matching Images 2 & 3)
  // ============================================================
  function renderLedgerRow(b) {
    const isNonMember = !b.user_id || b.user_id === 'null' || b.user_id === null;
    const duration = b.duration_min || (parseInt(b.guests, 10) >= 6 ? 120 : (parseInt(b.guests, 10) >= 4 ? 90 : 75));
    let statusBadgesHtml = (typeof Components !== 'undefined' && Components.reservationStatusBadges)
      ? Components.reservationStatusBadges(b, { isUncheckedIn, isOutOfHours })
      : `<span class="s09-booking-cell__status"><span class="s09-booking-cell__dot"></span><span>${b.status}</span></span>`;

    if (isNonMember && (b.guest_phone_verified_at || b.phone_verified)) {
      statusBadgesHtml += `
        <span class="s09-booking-cell__status" style="background:var(--color-success-container); color:var(--color-on-success-container); border:1px solid var(--color-success-container); font-size:11.5px; font-weight:600; display:inline-flex; align-items:center; gap:4px; padding:2px 7px; border-radius:var(--radius-full, 9999px);">
          ${Components.icon('checkCircle', 12)}
          <span>${I18n.t('phone_verified_badge')}</span>
        </span>
      `;
    }

    if (b.contactCase) {
      statusBadgesHtml += getContactCaseBadgeHtml(b.contactCase);
    }

    // Tactile action buttons matching Basic Design §3.16:
    // [Approve] (primary)  [Check In] (light)  [No-Show] (elapsed)  [Assign] (red)
    let actionBtnsHtml = '';
    if (b.status === 'pending' || b.attention_needed) {
      actionBtnsHtml = `
        <button class="s09-row-btn s09-row-btn--approve" onclick="event.stopPropagation(); ScreenS09.approveBooking('${b.id}')" title="${I18n.t('approve')}">
          ${Components.icon('check', 12)}
          <span>${I18n.t('approve')}</span>
        </button>
        <button class="s09-row-btn s09-row-btn--default" onclick="event.stopPropagation(); ScreenS09.updateStatus('${b.id}', 'checked_in')" title="${I18n.t('check_in')}">
          ${Components.icon('userCheck', 12)}
          <span>${I18n.t('check_in')}</span>
        </button>
        <button class="s09-row-btn s09-row-btn--assign" onclick="event.stopPropagation(); ScreenS09.openBookingDetail('${b.id}')" title="${I18n.t('s02_assign')}">
          ${Components.icon('grid', 12)}
          <span>${I18n.t('s02_assign')}</span>
        </button>
      `;
    } else if (b.status === 'confirmed') {
      const now = (typeof MockData !== 'undefined' && MockData.getSimulatedNow) ? MockData.getSimulatedNow() : new Date();
      const [bh, bm] = (b.time || '00:00').split(':').map(Number);
      const bookingStartDt = new Date(`${b.date}T${String(bh).padStart(2, '0')}:${String(bm).padStart(2, '0')}:00+06:30`);
      const isElapsed = bookingStartDt <= now;

      actionBtnsHtml = `
        <button class="s09-row-btn s09-row-btn--default" onclick="event.stopPropagation(); ScreenS09.updateStatus('${b.id}', 'checked_in')" title="${I18n.t('check_in')}">
          ${Components.icon('userCheck', 12)}
          <span>${I18n.t('check_in')}</span>
        </button>
        ${isElapsed ? `
          <button class="s09-row-btn s09-row-btn--default" onclick="event.stopPropagation(); ScreenS09.updateStatus('${b.id}', 'no_show')" title="${I18n.t('no_show')}">
            ${Components.icon('userX', 12)} <span>${I18n.t('no_show')}</span>
          </button>
        ` : ''}
        ${!b.table ? `
          <button class="s09-row-btn s09-row-btn--assign" onclick="event.stopPropagation(); ScreenS09.openBookingDetail('${b.id}')" title="${I18n.t('s02_assign')}">
            ${Components.icon('grid', 12)}
            <span>${I18n.t('s02_assign')}</span>
          </button>
        ` : ''}
      `;
    } else if (b.status === 'checked_in') {
      actionBtnsHtml = `
        <button class="s09-row-btn s09-row-btn--verify" onclick="event.stopPropagation(); ScreenS09.updateStatus('${b.id}', 'completed')" title="${I18n.t('s02_seat')}">
          ${Components.icon('checkCircle', 12)}
          <span>${I18n.t('s02_seat')}</span>
        </button>
      `;
    } else if (b.status === 'no_show') {
      actionBtnsHtml = `
        <button class="s09-row-btn s09-row-btn--default" onclick="event.stopPropagation(); ScreenS09.openUndoNoShowModal('${b.id}')" title="${I18n.t('undo_no_show')}">
          ${Components.icon('rotateCcw', 12)} ${I18n.t('undo_no_show')}
        </button>
      `;
    } else {
      actionBtnsHtml = `
        <button class="s09-row-btn s09-row-btn--default" onclick="event.stopPropagation(); ScreenS09.openBookingDetail('${b.id}')" title="${I18n.t('details')}">
          ${I18n.t('details')} ${Components.icon('chevronRight', 12)}
        </button>
      `;
    }

    // Special notes / Allergy line (Line 3: always present, showing "—" if empty)
    let notesText = '';
    if (b.allergies) {
      notesText = `<div class="s09-ledger-row__notes-line s09-ledger-row__notes-line--allergy">Allergy: ${b.allergies} ${(b.notes ? '(' + b.notes + ')' : '')}</div>`;
    } else if (b.special_requests) {
      notesText = `<div class="s09-ledger-row__notes-line">${b.special_requests}</div>`;
    } else if (b.notes) {
      notesText = `<div class="s09-ledger-row__notes-line">(${b.notes})</div>`;
    } else if (b.attention_needed) {
      notesText = `<div class="s09-ledger-row__notes-line">(Large group. If no answer by 19:00, release slot for waitlist.)</div>`;
    } else {
      notesText = `<div class="s09-ledger-row__notes-line s09-ledger-row__notes-line--empty">—</div>`;
    }

    const tableLabel = b.table
      ? `<span class="s09-ledger-row__table-tag">${b.table.startsWith('Table') ? b.table : `${I18n.t('table_label')} ${b.table}`}</span>`
      : `<span style="color:var(--color-on-error-container); font-weight:600; display:inline-flex; align-items:center; gap:3px;">${Components.icon('alertTriangle', 12)} ${I18n.t('s02_unassigned_table')}</span>`;

    const prefLabel = b.seating_pref || (b.preferred_seat_tags ? b.preferred_seat_tags.join(', ') : (b.table ? 'Standard' : 'No Preference'));
    const rawGuestName = String(b.name || '').replace(/^(Walk-in Party)\s*\(\s*\d+\s*Pax\s*\)$/i, '$1');
    const isContactMasked = Boolean(b.contactCase && !b.contactCase.revealed);
    const guestDisplayName = isContactMasked ? maskGuestName(rawGuestName) : rawGuestName;
    const phoneDisplayHtml = isContactMasked
      ? `<span class="s09-ledger-row__phone" style="color:var(--color-on-surface-variant); cursor:default;">${maskPhoneNumber(b.phone)}</span>`
      : `<a href="tel:${b.phone}" class="s09-ledger-row__phone" onclick="event.stopPropagation();">${b.phone}</a>`;

    return `
      <div class="s09-ledger-row ${b.id === activeConflictId || b.status === 'sync_conflict' ? 's09-ledger-row--conflict' : ''} ${b.id === activeTrialEndedId || b.sync_error === 'trial_ended' || b.status === 'sync_trial_ended' ? 's09-ledger-row--trial-ended' : ''}" tabindex="0" role="button" aria-label="${I18n.t('s09_booking_aria', { id: b.id, name: guestDisplayName, time: b.time })}" onclick="ScreenS09.openBookingDetail('${b.id}')" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();ScreenS09.openBookingDetail('${b.id}');}">
        <div class="s09-ledger-row__time-col">
          <span class="s09-ledger-row__time">${b.time ? b.time.substring(0, 5) : '--:--'}</span>
          <span class="s09-ledger-row__duration">${duration}m</span>
        </div>
        <div class="s09-ledger-row__center">
          <div class="s09-ledger-row__top-line">
            <span class="s09-ledger-row__guest-name" title="${guestDisplayName.replace(/"/g, '&quot;')}">${guestDisplayName}</span>
            <span class="s09-ledger-row__pax-pill">(${b.guests}pax)</span>
            <div class="s09-ledger-row__badges-inline">
              ${statusBadgesHtml}
            </div>
          </div>
          <div class="s09-ledger-row__meta-line">
            ${phoneDisplayHtml}
            <span>•</span>
            ${tableLabel}
            <span>•</span>
            <span>${prefLabel}</span>
          </div>
          ${notesText}
        </div>
        <div class="s09-ledger-row__actions" onclick="event.stopPropagation();">
          ${actionBtnsHtml}
        </div>
      </div>
    `;
  }

  // ============================================================
  // DAY VIEW (Image 2) — Clean, High-End Card List with Service Header
  // ============================================================
  /**
   * Sort bookings within a time-slot group by operational action priority:
   * Pending / Attention Needed -> Confirmed -> Checked-in -> Completed -> Cancelled / No-Show.
   */
  function sortBookingsByActionPriority(bookings) {
    const getPriority = (b) => {
      if (b.status === 'pending' || isAttentionRequired(b)) return 0;
      if (b.status === 'confirmed') return 1;
      if (b.status === 'checked_in') return 2;
      if (b.status === 'completed') return 3;
      return 4;
    };
    return [...bookings].sort((a, b) => {
      const pa = getPriority(a);
      const pb = getPriority(b);
      if (pa !== pb) return pa - pb;
      return String(a.id || '').localeCompare(String(b.id || ''));
    });
  }

  function renderDayView(list) {
    if (!list || list.length === 0) {
      return `
        <div class="s09-day-list-view">
          <div class="s09-empty-state" style="padding:48px 20px;">
            <div style="opacity:0.3; margin-bottom:14px; display:flex; justify-content:center;">${Components.icon('calendar', 40)}</div>
            <h3 style="font-size:16px; font-weight:600; margin-bottom:8px;">${I18n.t('no_bookings_for_date')}</h3>
            <p style="font-size:12px; color:var(--color-on-surface-variant);">${I18n.t('try_different_filters')}</p>
          </div>
        </div>
      `;
    }

    const s05Api = (typeof ScreenS05 !== 'undefined' && typeof ScreenS05.getOperatingHoursForDate === 'function')
      ? ScreenS05
      : ((typeof ScreenS04 !== 'undefined' && typeof ScreenS04.getOperatingHoursForDate === 'function') ? ScreenS04 : null);
    const daySchedule = s05Api ? s05Api.getOperatingHoursForDate(selectedDate) : null;

    let shiftBadgeText = '';
    if (daySchedule && daySchedule.isClosed) {
      shiftBadgeText = I18n.t('status_closed');
    } else if (daySchedule && Array.isArray(daySchedule.shifts) && daySchedule.shifts.length > 0) {
      const s1 = daySchedule.shifts[0];
      const s2 = daySchedule.shifts[1];
      if (shiftFilter === 'lunch') {
        shiftBadgeText = `${I18n.t('shift_lunch')}: ${s1.open} – ${s1.close}`;
      } else if (shiftFilter === 'dinner') {
        const dShift = s2 || s1;
        shiftBadgeText = `${I18n.t('shift_dinner')}: ${dShift.open} – ${dShift.close}`;
      } else {
        const lastClose = (s2 || s1).close;
        shiftBadgeText = `${I18n.t('shift_all')}: ${s1.open} – ${lastClose}`;
      }
    } else {
      shiftBadgeText = shiftFilter === 'lunch'
        ? `${I18n.t('shift_lunch')}: 11:00 – 15:00`
        : (shiftFilter === 'dinner'
          ? `${I18n.t('shift_dinner')}: 17:00 – 22:00`
          : `${I18n.t('shift_all')}: 11:00 – 22:00`);
    }

    // Calculate capacity from ALL reservations for this date (not just filtered list)
    const allForDay = getAllReservations().filter(b => b.date === selectedDate);
    const capStats = calculateDayCapacity(selectedDate, allForDay);

    let dayContentHtml = '';
    if (timeFilter === 'all') {
      dayContentHtml = `
        <div class="s09-day-service-list">
          ${list.map(b => renderLedgerRow(b)).join('')}
        </div>
      `;
    } else {
      // Group bookings by time slot when a specific time filter is active
      const slotMap = new Map();
      list.forEach(b => {
        const key = b.time || '--:--';
        if (!slotMap.has(key)) slotMap.set(key, []);
        slotMap.get(key).push(b);
      });
      const sortedSlots = Array.from(slotMap.keys()).sort();

      const timeGroupCardsHtml = sortedSlots.map(slotTime => {
        const slotBookings = sortBookingsByActionPriority(slotMap.get(slotTime));
        const slotPax = slotBookings.reduce((sum, b) => sum + (parseInt(b.guests, 10) || 0), 0);
        const countUnit = slotBookings.length === 1 ? I18n.t('booking') : I18n.t('bookings_count_unit');
        return `
          <div class="s09-week-group-card s09-day-time-group">
            <div class="s09-week-group-header">
              <div class="s09-week-group-title s09-day-time-group__title">
                ${Components.icon('clock', 15)}
                <span>${slotTime}</span>
              </div>
              <div class="s09-week-group-meta">
                <span class="s09-week-group-counts">${slotBookings.length} ${countUnit} · ${slotPax} pax</span>
              </div>
            </div>
            <div class="s09-week-group-body s09-day-time-group-grid">
              ${slotBookings.map(b => renderLedgerRow(b)).join('')}
            </div>
          </div>
        `;
      }).join('');

      dayContentHtml = `
        <div class="s09-day-time-groups">
          ${timeGroupCardsHtml}
        </div>
      `;
    }

    return `
      <div class="s09-day-list-view">
        <div class="s09-day-service-header">
          <div class="s09-day-service-info">
            <span class="s09-day-service-dot"></span>
            <span style="font-weight:600; letter-spacing:0.01em;">${shiftBadgeText}</span>
          </div>
          <div style="font-size:12px; font-weight:600; color:var(--color-on-surface-variant);">
            ${list.length} ${list.length === 1 ? (I18n.t('booking')) : (I18n.t('bookings_count_unit'))}
          </div>
        </div>
        ${renderDayCapacityMeter(capStats, allForDay)}
        ${dayContentHtml}
      </div>
    `;
  }

  // ============================================================
  // WEEK LIST VIEW (Image 3) — Grouped by Day with [Focus Day] Action
  // ============================================================
  function renderWeekListView(list) {
    const week = getWeekRange(selectedDate);
    const days = [];
    for (let i = 0; i < 7; i++) {
      days.push(addCalendarDays(week.start, i));
    }

    const monthNamesShort = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sept', 'Oct', 'Nov', 'Dec'];
    const partsStart = week.start.split('-').map(Number);
    const partsEnd = week.end.split('-').map(Number);
    const weekLabel = `${partsStart[2]} ${monthNamesShort[partsStart[1] - 1]} – ${partsEnd[2]} ${monthNamesShort[partsEnd[1] - 1]}, ${partsEnd[0]}`;
    const totalGuests = list.reduce((sum, b) => sum + (parseInt(b.guests, 10) || 0), 0);

    const summaryHeaderHtml = `
      <div class="s09-view-summary-header">
        <div class="s09-view-summary-text">
          Showing <strong>${list.length} bookings</strong> (<strong>${totalGuests} guests</strong>) in ${weekLabel}
        </div>
        <div class="s09-summary-legend">
          <span><span class="s09-legend-dot s09-legend-dot--checked-in"></span> ${I18n.t('s09_legend_checked_in')}</span>
          <span><span class="s09-legend-dot s09-legend-dot--seated"></span> ${I18n.t('s09_legend_seated')}</span>
          <span><span class="s09-legend-dot s09-legend-dot--late"></span> ${I18n.t('s09_legend_late')}</span>
          <span><span class="s09-legend-dot s09-legend-dot--tel-action"></span> ${I18n.t('s09_legend_tel_action')}</span>
        </div>
      </div>
    `;

    const daySections = days.map(dayStr => {
      const dayBookings = list.filter(b => b.date === dayStr);
      const { year: dy, month: dm, day: dd } = parseDateParts(dayStr);
      const dObj = new Date(dy, dm - 1, dd);
      const dayGuests = dayBookings.reduce((sum, b) => sum + (parseInt(b.guests, 10) || 0), 0);
      const title = `${DAY_NAMES_FULL[dObj.getDay()]}, ${dd} ${monthNamesShort[dm - 1]} ${dy}`;

      return `
        <div class="s09-week-group-card">
          <div class="s09-week-group-header">
            <div class="s09-week-group-title">${title}</div>
            <div class="s09-week-group-meta">
              <span class="s09-week-group-counts">
                ${dayBookings.length} ${dayBookings.length === 1 ? 'booking' : 'bookings'} · ${dayGuests} ${dayGuests === 1 ? 'guest' : 'guests'}
              </span>
              <button class="s09-focus-day-btn" onclick="ScreenS09.focusDay('${dayStr}')" title="${I18n.t('s02_focus_day')}">
                ${I18n.t('s02_focus_day')}
              </button>
            </div>
          </div>
          <div class="s09-week-group-body">
            ${dayBookings.length > 0
              ? dayBookings.map(b => renderLedgerRow(b)).join('')
              : `<div class="s09-empty-state" style="padding:24px 16px; font-size:12px;">${I18n.t('no_bookings')}</div>`
            }
          </div>
        </div>
      `;
    }).join('');

    return `
      <div class="s09-week-list-wrapper">
        ${summaryHeaderHtml}
        <div class="s09-week-list-view">
          ${daySections}
        </div>
      </div>
    `;
  }

  // ============================================================
  // MOBILE WEEK SUMMARY CARDS (<768px per BD §3.16)
  // ============================================================
  function renderWeekSummaryCardsMobile(list) {
    const week = getWeekRange(selectedDate);
    const days = [];
    for (let i = 0; i < 7; i++) {
      days.push(addCalendarDays(week.start, i));
    }
    const monthNamesShort = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const partsStart = week.start.split('-').map(Number);
    const partsEnd = week.end.split('-').map(Number);
    const weekLabel = `${partsStart[2]} ${monthNamesShort[partsStart[1] - 1]} – ${partsEnd[2]} ${monthNamesShort[partsEnd[1] - 1]}`;
    const totalGuests = list.reduce((sum, b) => sum + (parseInt(b.guests, 10) || 0), 0);
    const simToday = (typeof MockData !== 'undefined' && MockData.getBusinessDate ? MockData.getBusinessDate() : '2026-07-20');

    return `
      <div class="s09-mobile-week-summary" style="display:flex; flex-direction:column; gap:12px; padding:4px 0 24px;">
        <div style="background:var(--color-surface); border:1px solid var(--color-outline-variant); border-radius:var(--radius-lg, 12px); padding:14px; box-shadow:0 1px 3px color-mix(in srgb, var(--color-inverse-surface) 4%, transparent);">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <div>
              <div style="font-size:11px; text-transform:uppercase; font-weight:700; color:var(--color-on-surface-variant); letter-spacing:0.04em;">${I18n.t('week_overview')}</div>
              <div style="font-size:16px; font-weight:700; color:var(--color-on-surface); margin-top:2px;">${weekLabel}</div>
            </div>
            <div style="text-align:right;">
              <span style="font-size:18px; font-weight:700; color:var(--color-primary);">${list.length}</span>
              <span style="font-size:12px; color:var(--color-on-surface-variant);"> ${I18n.t('bookings_count_unit')}</span>
              <div style="font-size:11.5px; color:var(--color-on-surface-variant);">${totalGuests} ${I18n.t('guests')}</div>
            </div>
          </div>
        </div>

        <div style="display:flex; flex-direction:column; gap:8px;">
          ${days.map(dayStr => {
            const dayBookings = list.filter(b => b.date === dayStr);
            const dow = getDayOfWeek(dayStr);
            const isToday = dayStr === simToday;
            const isSelected = dayStr === selectedDate;
            const { day: dd } = parseDateParts(dayStr);
            const confirmedCount = dayBookings.filter(b => b.status === 'confirmed').length;
            const checkedInCount = dayBookings.filter(b => b.status === 'checked_in' || b.status === 'completed').length;
            const pendingCount = dayBookings.filter(b => b.status === 'pending').length;

            return `
              <div class="s09-mobile-day-card" onclick="ScreenS09.selectDayView('${dayStr}')" style="display:flex; align-items:center; justify-content:space-between; background:var(--color-surface); border:1px solid ${isSelected ? 'var(--color-primary)' : 'var(--color-outline-variant)'}; border-radius:var(--radius-md, 8px); padding:12px 14px; cursor:pointer; transition:all 0.15s ease;">
                <div style="display:flex; align-items:center; gap:12px;">
                  <div style="width:42px; text-align:center; padding:4px 0; border-radius:var(--radius-sm); background:${isToday ? 'var(--color-primary)' : 'var(--color-surface-container)'}; color:${isToday ? 'var(--color-on-primary)' : 'var(--color-on-surface)'};">
                    <div style="font-size:10px; font-weight:700; text-transform:uppercase;">${DAY_NAMES[dow]}</div>
                    <div style="font-size:15px; font-weight:700; line-height:1.55;">${dd}</div>
                  </div>
                  <div>
                    <div style="font-weight:700; font-size:13.5px; color:var(--color-on-surface);">
                      ${dayBookings.length} ${dayBookings.length === 1 ? 'booking' : 'bookings'}
                      ${isToday ? `<span style="font-size:10px; background:var(--color-accent-container); color:var(--color-on-accent-container); padding:2px 6px; border-radius:var(--radius-full); margin-left:6px; font-weight:600;">${I18n.t('today')}</span>` : ''}
                    </div>
                    <div style="display:flex; align-items:center; gap:6px; margin-top:3px; font-size:11.5px; color:var(--color-on-surface-variant);">
                      <span>${confirmedCount} conf</span>
                      <span>•</span>
                      <span>${checkedInCount} in</span>
                      ${pendingCount > 0 ? `<span>•</span><span style="color:var(--color-on-warning-container); font-weight:600;">${pendingCount} pending</span>` : ''}
                    </div>
                  </div>
                </div>
                <div style="display:inline-flex; align-items:center; color:var(--color-primary);">
                  ${Components.icon('chevronRight', 18)}
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  // ============================================================
  // MOBILE MONTH SUMMARY CARDS (<768px per BD §3.16)
  // ============================================================
  function renderMonthSummaryCardsMobile(list) {
    const mName = MONTH_NAMES[calendarMonth] || '';
    const confirmedCount = list.filter(b => b.status === 'confirmed').length;
    const checkedInCount = list.filter(b => b.status === 'checked_in' || b.status === 'completed').length;
    const pendingCount = list.filter(b => b.status === 'pending').length;

    const daysInMonth = new Date(calendarYear, calendarMonth + 1, 0).getDate();
    const weeks = [];
    let curWeek = [];
    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = formatDateISO(calendarYear, calendarMonth + 1, d);
      curWeek.push(dateStr);
      const dow = new Date(calendarYear, calendarMonth, d).getDay();
      if (dow === 6 || d === daysInMonth) {
        weeks.push([...curWeek]);
        curWeek = [];
      }
    }

    return `
      <div class="s09-mobile-month-summary" style="display:flex; flex-direction:column; gap:12px; padding:4px 0 24px;">
        <div style="background:var(--color-surface); border:1px solid var(--color-outline-variant); border-radius:var(--radius-lg, 12px); padding:14px; box-shadow:0 1px 3px color-mix(in srgb, var(--color-inverse-surface) 4%, transparent);">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <div>
              <div style="font-size:11px; text-transform:uppercase; font-weight:700; color:var(--color-on-surface-variant); letter-spacing:0.04em;">${I18n.t('month_overview')}</div>
              <div style="font-size:16px; font-weight:700; color:var(--color-on-surface); margin-top:2px;">${mName} ${calendarYear}</div>
            </div>
            <div style="text-align:right;">
              <span style="font-size:18px; font-weight:700; color:var(--color-primary);">${list.length}</span>
              <span style="font-size:12px; color:var(--color-on-surface-variant);"> ${I18n.t('bookings_count_unit')}</span>
            </div>
          </div>
          <div style="display:flex; gap:12px; margin-top:10px; padding-top:10px; border-top:1px solid var(--color-outline-variant); font-size:12px; color:var(--color-on-surface-variant);">
            <span><strong>${confirmedCount}</strong> ${I18n.t('s09_status_confirmed')}</span>
            <span><strong>${checkedInCount}</strong> ${I18n.t('s09_status_seated')}</span>
            ${pendingCount > 0 ? `<span style="color:var(--color-on-warning-container);"><strong>${pendingCount}</strong> ${I18n.t('s09_status_pending')}</span>` : ''}
          </div>
        </div>

        <div style="display:flex; flex-direction:column; gap:8px;">
          ${weeks.map((weekDays, wIdx) => {
            const weekBookings = list.filter(b => weekDays.includes(b.date));
            const startD = weekDays[0].split('-')[2];
            const endD = weekDays[weekDays.length - 1].split('-')[2];

            return `
              <div style="background:var(--color-surface); border:1px solid var(--color-outline-variant); border-radius:var(--radius-md, 8px); padding:12px 14px;">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
                  <span style="font-weight:700; font-size:13px; color:var(--color-on-surface);">Week ${wIdx + 1} (${startD} – ${endD} ${mName.substring(0, 3)})</span>
                  <span style="font-size:12px; font-weight:600; color:var(--color-primary);">${weekBookings.length} bookings</span>
                </div>
                <div style="display:flex; gap:6px; flex-wrap:wrap;">
                  ${weekDays.map(dStr => {
                    const cnt = list.filter(b => b.date === dStr).length;
                    const dNum = dStr.split('-')[2];
                    const isSel = dStr === selectedDate;
                    return `
                      <button onclick="ScreenS09.selectDayView('${dStr}')" style="min-width:34px; height:34px; padding:0 4px; border-radius:var(--radius-sm); border:1px solid ${isSel ? 'var(--color-primary)' : (cnt > 0 ? 'var(--color-outline)' : 'var(--color-outline-variant)')}; background:${isSel ? 'var(--color-primary)' : (cnt > 0 ? 'var(--color-surface-container)' : 'var(--color-surface)')}; color:${isSel ? 'var(--color-on-primary)' : 'var(--color-on-surface)'}; font-size:11px; font-weight:${cnt > 0 ? '700' : '500'}; display:inline-flex; flex-direction:column; align-items:center; justify-content:center; cursor:pointer;">
                        <span>${parseInt(dNum, 10)}</span>
                        ${cnt > 0 ? `<span style="font-size:8px; line-height:1; ${isSel ? 'color:var(--color-on-primary);' : 'color:var(--color-primary);'}">${cnt}</span>` : ''}
                      </button>
                    `;
                  }).join('')}
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  // ============================================================
  // WEEK COLUMNS VIEW (Image 4) — 7-column Column Timeline & Mobile Day List
  // ============================================================
  function renderWeekColumnsView(list) {
    const week = getWeekRange(selectedDate);
    const days = [];
    for (let i = 0; i < 7; i++) {
      days.push(addCalendarDays(week.start, i));
    }

    const monthNamesShort = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sept', 'Oct', 'Nov', 'Dec'];
    const simToday = (typeof MockData !== 'undefined' && MockData.getBusinessDate ? MockData.getBusinessDate() : '2026-07-20');

    // Interactive Day Quick-Jump Strip (shown prominently on tablet / narrow viewports)
    const dayStripHtml = `
      <div class="s09-week-day-strip" role="tablist" aria-label="${I18n.t('s09_aria_week_days_jump')}">
        <div class="s09-week-day-strip__scroll">
          ${days.map(day => {
            const dayBookings = list.filter(b => b.date === day);
            const dow = getDayOfWeek(day);
            const isToday = day === simToday;
            const isSelected = day === selectedDate;
            const dayDate = day.split('-')[2];
            return `
              <button class="s09-week-strip-btn ${isToday ? 's09-week-strip-btn--today' : ''} ${isSelected ? 's09-week-strip-btn--selected' : ''}"
                      onclick="ScreenS09.scrollToWeekDay('${day}')"
                      type="button"
                      role="tab"
                      aria-selected="${isSelected}"
                      aria-label="${DAY_NAMES_FULL[dow]}, ${dayDate} (${dayBookings.length} bookings)">
                <span class="s09-week-strip-btn__dow">${DAY_NAMES[dow]}</span>
                <span class="s09-week-strip-btn__date">${dayDate}</span>
                ${isToday ? `<span class="s09-week-strip-btn__today-dot" title="${I18n.t('today')}"></span>` : ''}
                <span class="s09-week-strip-btn__count">${dayBookings.length}</span>
              </button>
            `;
          }).join('')}
        </div>
      </div>
    `;

    // 7-column timeline / horizontal-scroll board
    const dayColumns = days.map(day => {
      const dayBookings = list.filter(b => b.date === day);
      const dow = getDayOfWeek(day);
      const isToday = day === simToday;
      const isSelected = day === selectedDate;
      return `
        <div class="s09-week-day ${isToday ? 's09-week-day--today' : ''} ${isSelected ? 's09-week-day--selected' : ''}" id="s09-col-${day}">
          <div class="s09-week-day__header">
            <div class="s09-week-day__name">${DAY_NAMES[dow]}</div>
            <div class="s09-week-day__date">${day.split('-')[2]}</div>
          </div>
          <div class="s09-week-day__count">${dayBookings.length} ${I18n.t('bookings_count_unit')}</div>
          <div class="s09-week-day__body">
            ${dayBookings.length > 0
              ? dayBookings.map(b => renderBookingCellCompact(b)).join('')
              : `<div class="s09-week-day__empty">${I18n.t('no_bookings')}</div>`
            }
          </div>
          <div class="s09-week-col-footer" style="padding:8px 10px; border-top:1px solid var(--color-outline-variant); background:var(--color-surface);">
            <button class="btn btn-xs btn-ghost" style="width:100%; justify-content:center; color:var(--color-primary); font-size:12px;" onclick="ScreenS09.bookForDate('${day}')">
              ${Components.icon('plus', 12)} ${I18n.t('new_booking')}
            </button>
          </div>
        </div>
      `;
    }).join('');

    // Mobile: 7-day summary card list (<768px)
    const mobileCards = days.map(day => {
      const dayBookings = list.filter(b => b.date === day);
      const dow = getDayOfWeek(day);
      const isToday = day === simToday;
      const dayGuests = dayBookings.reduce((sum, b) => sum + (parseInt(b.guests, 10) || 0), 0);
      const dayDate = day.split('-')[2];
      const monthShort = monthNamesShort[parseInt(day.split('-')[1], 10) - 1] || '';

      return `
        <div class="s09-mobile-week-card ${isToday ? 's09-mobile-week-card--today' : ''}"
             onclick="ScreenS09.focusDay('${day}')"
             tabindex="0"
             role="button"
             aria-label="${DAY_NAMES_FULL[dow]}, ${dayDate} ${monthShort}. ${dayBookings.length} bookings, ${dayGuests} guests. Tap to view day ledger."
             onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();ScreenS09.focusDay('${day}');}">
          <div class="s09-mobile-week-card__left">
            <div class="s09-mobile-week-card__date-badge">
              <span class="s09-mobile-week-card__dow">${DAY_NAMES[dow]}</span>
              <span class="s09-mobile-week-card__day">${dayDate}</span>
            </div>
            <div class="s09-mobile-week-card__info">
              <div class="s09-mobile-week-card__title">
                ${DAY_NAMES_FULL[dow]}, ${dayDate} ${monthShort}
                ${isToday ? `<span class="s09-mobile-week-today-pill">${I18n.t('today')}</span>` : ''}
              </div>
              <div class="s09-mobile-week-card__meta">
                ${dayBookings.length > 0
                  ? `<span>${dayBookings.length} ${dayBookings.length === 1 ? (I18n.t('booking')) : (I18n.t('bookings_count_unit'))}</span> · <span>${dayGuests} ${dayGuests === 1 ? (I18n.t('guest')) : (I18n.t('guests'))}</span>`
                  : `<span class="s09-mobile-week-card__empty-label">${I18n.t('no_bookings')}</span>`
                }
              </div>
            </div>
          </div>
          <div class="s09-mobile-week-card__right">
            <span class="s09-mobile-week-card__chevron">${Components.icon('chevronRight', 18)}</span>
          </div>
        </div>
      `;
    }).join('');

    return `
      ${dayStripHtml}
      <div class="s09-week-view" id="s09-week-desktop">${dayColumns}</div>
      <div class="s09-mobile-week-list" id="s09-week-mobile">${mobileCards}</div>
    `;
  }

  function renderWeekView(list) {
    if (activeView === 'columns' || activeView === 'week') {
      return renderWeekColumnsView(list);
    }
    return renderWeekListView(list);
  }

  // ============================================================
  // MONTH CALENDAR VIEW (Image 1 & 5) — Full Width Grid + Day Panel
  // ============================================================
  function renderMonthView(list) {
    const firstDay = new Date(calendarYear, calendarMonth, 1);
    const lastDay = new Date(calendarYear, calendarMonth + 1, 0);
    const startDay = firstDay.getDay() === 0 ? 6 : firstDay.getDay() - 1; // Monday start
    const totalDays = lastDay.getDate();
    const mName = MONTH_NAMES[calendarMonth] || '';
    const monthNamesShort = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sept', 'Oct', 'Nov', 'Dec'];
    const totalGuests = list.reduce((sum, b) => sum + (parseInt(b.guests, 10) || 0), 0);

    const now = (typeof MockData !== 'undefined' && MockData.getSimulatedNow) ? MockData.getSimulatedNow() : new Date();
    const simToday = (typeof MockData !== 'undefined' && MockData.getBusinessDate)
      ? MockData.getBusinessDate()
      : `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

    const summaryHeaderHtml = `
      <div class="s09-view-summary-header">
        <div class="s09-view-summary-text">
          Showing <strong>${list.length} bookings</strong> (<strong>${totalGuests} guests</strong>) in ${mName} ${calendarYear}
        </div>
        <div class="s09-summary-legend">
          <span><span class="s09-legend-dot s09-legend-dot--checked-in"></span> ${I18n.t('s09_legend_checked_in')}</span>
          <span><span class="s09-legend-dot s09-legend-dot--seated"></span> ${I18n.t('s09_legend_seated')}</span>
          <span><span class="s09-legend-dot s09-legend-dot--late"></span> ${I18n.t('s09_legend_late')}</span>
          <span><span class="s09-legend-dot s09-legend-dot--tel-action"></span> ${I18n.t('s09_legend_tel_action')}</span>
        </div>
      </div>
    `;

    // Booking map by date
    const bookingMap = {};
    list.forEach(b => {
      if (!bookingMap[b.date]) bookingMap[b.date] = [];
      bookingMap[b.date].push(b);
    });

    let cellsHtml = '';
    const prevMonthLast = new Date(calendarYear, calendarMonth, 0).getDate();
    for (let i = startDay - 1; i >= 0; i--) {
      const d = prevMonthLast - i;
      cellsHtml += `
        <div class="s09-month-cell-full s09-month-cell-full--other">
          <div class="s09-month-cell-full__top">
            <span class="s09-month-cell-full__day-num" style="color:var(--color-on-surface-variant);">${d}</span>
          </div>
          <div class="s09-month-cell-full__empty">${I18n.t('s09_month_empty')}</div>
        </div>
      `;
    }

    for (let d = 1; d <= totalDays; d++) {
      const dateStr = `${calendarYear}-${String(calendarMonth + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const isSelected = (dateStr === selectedDate);
      const isToday = (dateStr === simToday);
      const dayBookings = bookingMap[dateStr] || [];
      const dayGuests = dayBookings.reduce((sum, b) => sum + (parseInt(b.guests, 10) || 0), 0);

      let itemsHtml = '';
      if (dayBookings.length > 0) {
        const top2 = dayBookings.slice(0, 2);
        itemsHtml = `
          <div class="s09-month-cell-full__items">
            ${top2.map(b => {
              const isDark = (b.status === 'checked_in');
              const isWarm = (b.status === 'pending' || b.attention_needed);
              const pillClass = isDark ? 's09-month-pill-preview--dark' : (isWarm ? 's09-month-pill-preview--warm' : '');
              return `
                <div class="s09-month-pill-preview ${pillClass}" title="${b.time} ${b.name} (${b.guests} guests)">
                  <span>${b.time ? b.time.substring(0, 5) : ''} ${b.name.split(' ')[0]}</span>
                  <span>(${b.guests})</span>
                </div>
              `;
            }).join('')}
            ${dayBookings.length > 2 ? `<div class="s09-month-cell-full__more">${I18n.t('s09_month_more', { count: dayBookings.length - 2 })}</div>` : ''}
          </div>
        `;
      } else {
        itemsHtml = `<div class="s09-month-cell-full__empty">${I18n.t('s09_month_empty')}</div>`;
      }

      const statusDotColor = dayBookings.some(b => b.status === 'checked_in') ? 'var(--color-success)' : (dayBookings.some(b => b.attention_needed) ? 'var(--color-warning)' : 'var(--color-on-warning-container)');

      // Mobile indicator dots & summary
      const statusDots = [];
      if (dayBookings.length > 0) {
        if (dayBookings.some(b => b.status === 'checked_in')) statusDots.push('var(--color-success)');
        if (dayBookings.some(b => b.attention_needed || b.status === 'pending')) statusDots.push('var(--color-warning)');
        if (dayBookings.some(b => b.status === 'confirmed')) statusDots.push('var(--color-inverse-surface)');
      }

      cellsHtml += `
        <div class="s09-month-cell-full ${isSelected ? 's09-month-cell-full--selected' : ''}"
             onclick="ScreenS09.selectMonthDate('${dateStr}')"
             tabindex="0"
             role="button"
             aria-label="${dateStr}, ${dayBookings.length} bookings">
          <div class="s09-month-cell-full__top">
            <span class="s09-month-cell-full__day-num">${d}</span>
            ${dayBookings.length > 0 ? `
              <span class="s09-month-cell-full__count-badge">
                <span style="width:6px; height:6px; border-radius:50%; background:${statusDotColor}; display:inline-block;"></span>
                ${dayBookings.length} <span class="s09-month-bkg-text">${I18n.t('s09_month_bkg_abbr')}</span>
              </span>
            ` : ''}
          </div>
          ${itemsHtml}
          <!-- Mobile-only compact indicators -->
          <div class="s09-month-cell-full__mobile-indicators">
            ${dayBookings.length > 0 ? `
              <div class="s09-month-mobile-dots">
                ${statusDots.slice(0, 3).map(color => `<span class="s09-month-mobile-dot" style="background:${color};"></span>`).join('')}
              </div>
              <span class="s09-month-mobile-pax">${dayGuests}p</span>
            ` : `<span class="s09-month-mobile-empty">—</span>`}
          </div>
          <div class="s09-month-cell-full__bottom">
            <span class="s09-month-cell-full__pax">
              ${dayGuests > 0 ? `${Components.icon('users', 11)} ${dayGuests}pax` : ''}
            </span>
            ${isSelected ? `
              <a href="javascript:void(0)" class="s09-month-cell-full__day-view-link" onclick="event.stopPropagation(); ScreenS09.focusDay('${dateStr}')">
                ${I18n.t('s02_day_view_link')}
              </a>
            ` : ''}
          </div>
        </div>
      `;
    }

    const endDay = lastDay.getDay() === 0 ? 6 : lastDay.getDay() - 1;
    for (let i = 1; i <= 6 - endDay; i++) {
      cellsHtml += `
        <div class="s09-month-cell-full s09-month-cell-full--other">
          <div class="s09-month-cell-full__top">
            <span class="s09-month-cell-full__day-num" style="color:var(--color-on-surface-variant);">${i}</span>
          </div>
          <div class="s09-month-cell-full__empty">${I18n.t('s09_month_empty')}</div>
          <div class="s09-month-cell-full__mobile-indicators">
            <span class="s09-month-mobile-empty">—</span>
          </div>
        </div>
      `;
    }

    // Selected Day bottom panel (New Image)
    const selD = new Date(selectedDate + 'T00:00:00+06:30');
    const isSelToday = (selectedDate === simToday);
    const selectedDayBookings = list.filter(b => b.date === selectedDate);
    const selectedDayGuests = selectedDayBookings.reduce((sum, b) => sum + (parseInt(b.guests, 10) || 0), 0);
    const formattedSelDate = `${DAY_NAMES_FULL[selD.getDay()]}, ${selD.getDate()} ${monthNamesShort[selD.getMonth()]} ${selD.getFullYear()}`;

    const bottomPanelHtml = `
      <div class="s09-month-selected-day-panel" id="s09-month-selected-day-panel">
        <div class="s09-month-panel-header">
          <div class="s09-month-panel-title-area">
            <div class="s09-month-panel-title-row">
              <span class="s09-month-panel-title">${formattedSelDate}</span>
              ${isSelToday ? `<span class="s09-month-panel-today-badge">${I18n.t('today')}</span>` : ''}
            </div>
            <div class="s09-month-panel-subtitle">
              ${selectedDayBookings.length} ${selectedDayBookings.length === 1 ? (I18n.t('booking')) : (I18n.t('bookings_count_unit'))} · ${selectedDayGuests} ${selectedDayGuests === 1 ? (I18n.t('guest')) : (I18n.t('guests'))}
            </div>
          </div>
          <div class="s09-month-panel-actions">
            <button class="s09-btn-switch-day" onclick="ScreenS09.focusDay('${selectedDate}')">
              ${Components.icon('calendar', 14)} <span>${I18n.t('s02_switch_to_day_ledger')}</span>
            </button>
          </div>
        </div>
        <div class="s09-month-booking-grid">
          ${selectedDayBookings.length > 0 ? selectedDayBookings.map((b, idx) => {
            const isSelectedCard = (idx === 0);
            const sc = getStatusStyle(b.status);
            let statusLabel = I18n.t('status_' + b.status) || b.status;
            let statusClass = 's09-month-card__status';
            let statusStyle = `background:${sc.bg}; color:${sc.text}; border:1px solid ${sc.border};`;
            if (b.attention_needed || b.status === 'pending') {
              if (b.guest_phone_verified_at || b.phone_verified) {
                statusLabel = I18n.t('phone_verified_badge');
                statusStyle = 'background:var(--color-success-container); color:var(--color-on-success-container); border:1px solid var(--color-success-container);';
              } else {
                const pendingSc = getStatusStyle('pending');
                statusLabel = I18n.t('status_pending');
                statusStyle = `background:${pendingSc.bg}; color:${pendingSc.text}; border:1px solid ${pendingSc.border};`;
              }
            } else if (b.status === 'checked_in' || b.status === 'confirmed') {
              statusLabel = I18n.t('status_' + b.status);
            }
            const guestText = parseInt(b.guests, 10) === 1 ? I18n.t('s09_guest_one') : I18n.t('s09_guest_many', { count: b.guests });
            return `
              <div class="s09-month-booking-card ${isSelectedCard ? 's09-month-booking-card--selected' : ''}" onclick="ScreenS09.openBookingDetail('${b.id}')">
                <div class="s09-month-card__top">
                  <span class="s09-month-card__time">${b.time ? b.time.substring(0, 5) : ''}</span>
                  <span class="s09-month-card__guests">${guestText}</span>
                </div>
                <div class="s09-month-card__name">${b.name}</div>
                <div class="s09-month-card__bottom">
                  <span class="s09-month-card__table">${b.table ? `${I18n.t('table_label')} ${b.table}` : (I18n.t('s02_unassigned_table'))}</span>
                  <span class="${statusClass}" style="${statusStyle}">${statusLabel}</span>
                </div>
              </div>
            `;
          }).join('') : `
            <div style="grid-column: 1 / -1; padding:32px 16px; text-align:center; color:var(--color-on-surface-variant); font-size:12px; background:var(--color-surface-dim); border-radius:var(--radius-md, 8px);">
              ${I18n.t('no_bookings_for_date')}
            </div>
          `}
        </div>
      </div>
    `;

    return `
      <div class="s09-month-view-wrapper">
        ${summaryHeaderHtml}
        <div class="s09-month-calendar-full">
          <div class="s09-month-grid-full-header">
            <div class="s09-month-col-title">${I18n.t('s09_day_mon')}</div>
            <div class="s09-month-col-title">${I18n.t('s09_day_tue')}</div>
            <div class="s09-month-col-title">${I18n.t('s09_day_wed')}</div>
            <div class="s09-month-col-title">${I18n.t('s09_day_thu')}</div>
            <div class="s09-month-col-title">${I18n.t('s09_day_fri')}</div>
            <div class="s09-month-col-title s09-month-col-title--weekend">${I18n.t('s09_day_sat')}</div>
            <div class="s09-month-col-title s09-month-col-title--weekend">${I18n.t('s09_day_sun')}</div>
          </div>
          <div class="s09-month-grid-full">
            ${cellsHtml}
          </div>
        </div>
        ${bottomPanelHtml}
      </div>
    `;
  }

  // ============================================================
  // MONTH LIST VIEW — Grouped month-wide list by date
  // ============================================================
  function renderMonthListView(list) {
    const monthPrefix = `${calendarYear}-${String(calendarMonth + 1).padStart(2, '0')}`;
    const mName = MONTH_NAMES[calendarMonth] || '';
    const monthNamesShort = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sept', 'Oct', 'Nov', 'Dec'];
    const totalGuests = list.reduce((sum, b) => sum + (parseInt(b.guests, 10) || 0), 0);

    const summaryHeaderHtml = `
      <div class="s09-view-summary-header">
        <div class="s09-view-summary-text">
          Showing <strong>${list.length} bookings</strong> (<strong>${totalGuests} guests</strong>) in ${mName} ${calendarYear}
        </div>
        <div class="s09-summary-legend">
          <span><span class="s09-legend-dot s09-legend-dot--checked-in"></span> ${I18n.t('s09_legend_checked_in')}</span>
          <span><span class="s09-legend-dot s09-legend-dot--seated"></span> ${I18n.t('s09_legend_seated')}</span>
          <span><span class="s09-legend-dot s09-legend-dot--late"></span> ${I18n.t('s09_legend_late')}</span>
          <span><span class="s09-legend-dot s09-legend-dot--tel-action"></span> ${I18n.t('s09_legend_tel_action')}</span>
        </div>
      </div>
    `;

    // Unique dates with bookings
    const uniqueDates = Array.from(new Set(list.map(b => b.date))).sort();

    if (uniqueDates.length === 0) {
      return `
        <div class="s09-month-list-wrapper">
          ${summaryHeaderHtml}
          <div class="s09-empty-state" style="padding:48px 20px;">
            <div style="opacity:0.3; margin-bottom:14px; display:flex; justify-content:center;">${Components.icon('calendar', 40)}</div>
            <h3 style="font-size:16px; font-weight:600; margin-bottom:8px;">${I18n.t('no_bookings_for_date')}</h3>
            <p style="font-size:12px; color:var(--color-on-surface-variant);">${I18n.t('try_different_filters')}</p>
          </div>
        </div>
      `;
    }

    const dateCardsHtml = uniqueDates.map(dStr => {
      const dayBookings = list.filter(b => b.date === dStr);
      const dObj = new Date(dStr + 'T00:00:00+06:30');
      const dayGuests = dayBookings.reduce((sum, b) => sum + (parseInt(b.guests, 10) || 0), 0);
      const title = `${DAY_NAMES_FULL[dObj.getDay()]}, ${dObj.getDate()} ${monthNamesShort[dObj.getMonth()]} ${dObj.getFullYear()}`;

      return `
        <div class="s09-week-group-card">
          <div class="s09-week-group-header">
            <div class="s09-week-group-title">${title}</div>
            <div class="s09-week-group-meta">
              <span class="s09-week-group-counts">
                ${dayBookings.length} ${dayBookings.length === 1 ? 'booking' : 'bookings'} · ${dayGuests} ${dayGuests === 1 ? 'guest' : 'guests'}
              </span>
              <button class="s09-focus-day-btn" onclick="ScreenS09.focusDay('${dStr}')" title="${I18n.t('s02_focus_day')}">
                ${I18n.t('s02_focus_day')}
              </button>
            </div>
          </div>
          <div class="s09-week-group-body">
            ${dayBookings.map(b => renderLedgerRow(b)).join('')}
          </div>
        </div>
      `;
    }).join('');

    return `
      <div class="s09-month-list-wrapper">
        ${summaryHeaderHtml}
        <div class="s09-week-list-view">
          ${dateCardsHtml}
        </div>
      </div>
    `;
  }

  function renderBookingCellCompact(b) {
    const sc = getStatusStyle(b.status);
    const statusLabel = I18n.t('status_' + b.status) || b.status;
    const timeDisplay = b.time ? b.time.substring(0, 5) : '--:--';
    const isGuest = !b.user_id || b.user_id === 'null' || b.user_id === null;
    const isCallbackRequired = isGuest && b.status === 'pending' && !b.guest_phone_verified_at;

    // Status badge style (unified with DESIGN.md --color-reservation-status-* tokens)
    const badgeSc = (b.attention_needed && b.status !== 'pending') ? getStatusStyle('pending') : sc;
    const badgeBg = badgeSc.bg;
    const badgeText = badgeSc.text;

    // Seating / Table label
    const tableDisplay = b.table
      ? (b.table.startsWith('Table') ? b.table : `Table ${b.table}`)
      : (b.seating_pref ? b.seating_pref : (b.preferred_seat_tags && b.preferred_seat_tags[0] ? b.preferred_seat_tags[0] : (I18n.t('s02_unassigned_table'))));

    // Tag pills (operational badges only; allergies & notes remain in Detail modal)
    const tagList = [];
    if (isCallbackRequired) {
      tagList.push({
        text: `<span class="s09-week-col-tag__icon">${Components.icon('phone', 10)}</span><span>${I18n.t('callback_required_badge')}</span>`,
        type: 'callback'
      });
    }

    // Lifecycle Action Button based on Basic Design & User Selection
    let actionBtnHtml = '';
    if (b.status === 'confirmed') {
      actionBtnHtml = `
        <button class="s09-week-col-btn s09-week-col-btn--primary" onclick="event.stopPropagation(); ScreenS09.updateStatus('${b.id}', 'checked_in')">
          ${Components.icon('userCheck', 11)} <span>${I18n.t('check_in')}</span>
        </button>
      `;
    } else if (b.status === 'checked_in') {
      actionBtnHtml = `
        <button class="s09-week-col-btn s09-week-col-btn--solid-primary" onclick="event.stopPropagation(); ScreenS09.updateStatus('${b.id}', 'completed')">
          ${Components.icon('checkCircle', 11)} <span>${I18n.t('s02_seat')}</span>
        </button>
      `;
    } else if (b.status === 'pending' || b.attention_needed) {
      actionBtnHtml = `
        <button class="s09-week-col-btn s09-week-col-btn--solid-primary" onclick="event.stopPropagation(); ScreenS09.approveBooking('${b.id}')">
          ${Components.icon('check', 11)} <span>${I18n.t('s02_verify')}</span>
        </button>
      `;
    } else if (b.status === 'no_show') {
      actionBtnHtml = `
        <button class="s09-week-col-btn s09-week-col-btn--warn" onclick="event.stopPropagation(); ScreenS09.openUndoNoShowModal('${b.id}')">
          ${Components.icon('rotateCcw', 11)} <span>${I18n.t('undo_no_show')}</span>
        </button>
      `;
    } else {
      actionBtnHtml = `
        <button class="s09-week-col-btn s09-week-col-btn--ghost" onclick="event.stopPropagation(); ScreenS09.openBookingDetail('${b.id}')">
          <span>${I18n.t('details')}</span> ${Components.icon('chevronRight', 11)}
        </button>
      `;
    }

    return `
      <div class="s09-week-col-card"
           tabindex="0"
           role="button"
           aria-label="${I18n.t('s09_booking_guests_aria', { id: b.id, name: b.name, guests: b.guests, time: timeDisplay })}"
           onclick="ScreenS09.openBookingDetail('${b.id}')"
           onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();ScreenS09.openBookingDetail('${b.id}');}">
        <!-- Row 1: Time pill & Pax -->
        <div class="s09-week-col-card__top">
          <span class="s09-week-col-card__time">${timeDisplay}</span>
          <span class="s09-week-col-card__pax">${b.guests}pax</span>
        </div>

        <!-- Row 2: Customer Name -->
        <div class="s09-week-col-card__name">${b.name}</div>

        <!-- Row 3: Table / Area & Status badge -->
        <div class="s09-week-col-card__table-row">
          <span class="s09-week-col-card__table" title="${tableDisplay}">${tableDisplay}</span>
          <span class="s09-week-col-card__status" style="background:${badgeBg}; color:${badgeText};">${statusLabel}</span>
        </div>

        ${tagList.length > 0 ? `
          <div class="s09-week-col-card__divider"></div>
          <div class="s09-week-col-card__tags">
            ${tagList.map(t => `<span class="s09-week-col-tag s09-week-col-tag--${t.type}">${t.text}</span>`).join('')}
          </div>
        ` : ''}

        <div class="s09-week-col-card__divider"></div>

        <!-- Row 5: Action Button + Chevron -->
        <div class="s09-week-col-card__footer">
          ${actionBtnHtml}
          <span class="s09-week-col-card__chevron">${Components.icon('chevronRight', 14)}</span>
        </div>
      </div>
    `;
  }


// ============================================================
  // LIST VIEW — Dense table (Desktop/Tablet) + Cards (Mobile)
  // ============================================================
  function renderMobileBookingCard(b) {
    const isNonMember = !b.user_id || b.user_id === 'null' || b.user_id === null;
    const sc = getStatusStyle(b.status);

    let mobileActionBtns = '';
    if (b.status === 'confirmed') {
      mobileActionBtns = `
        <button class="s09-touch-btn s09-touch-btn--success" onclick="event.stopPropagation(); ScreenS09.updateStatus('${b.id}', 'checked_in')">${Components.icon('userCheck', 13)} ${I18n.t('check_in')}</button>
        <button class="s09-touch-btn s09-touch-btn--danger" onclick="event.stopPropagation(); ScreenS09.updateStatus('${b.id}', 'no_show')">${Components.icon('x', 13)} No-show</button>
      `;
    } else if (b.status === 'pending') {
      mobileActionBtns = `
        <button class="s09-touch-btn s09-touch-btn--primary" onclick="event.stopPropagation(); ScreenS09.approveBooking('${b.id}')">${Components.icon('check', 13)} ${I18n.t('confirm')}</button>
        <button class="s09-touch-btn s09-touch-btn--danger" onclick="event.stopPropagation(); ScreenS09.updateStatus('${b.id}', 'cancelled')">${Components.icon('x', 13)} ${I18n.t('cancel')}</button>
      `;
    } else if (b.status === 'checked_in') {
      mobileActionBtns = `
        <button class="s09-touch-btn s09-touch-btn--primary" onclick="event.stopPropagation(); ScreenS09.updateStatus('${b.id}', 'completed')">${Components.icon('checkCircle', 13)} Complete</button>
      `;
    } else if (b.status === 'no_show') {
      mobileActionBtns = `
        <button class="s09-touch-btn s09-touch-btn--warning" onclick="event.stopPropagation(); ScreenS09.openUndoNoShowModal('${b.id}')">${Components.icon('rotateCcw', 13)} ${I18n.t('undo_no_show')}</button>
      `;
    }

    const isContactMasked = Boolean(b.contactCase && !b.contactCase.revealed);
    const mobileDisplayName = isContactMasked ? maskGuestName(b.name) : b.name;
    const mobileContactBadge = b.contactCase ? getContactCaseBadgeHtml(b.contactCase) : '';

    return `
      <div class="s09-mobile-booking-card ${b.id === activeConflictId || b.status === 'sync_conflict' ? 's09-ledger-row--conflict' : ''} ${b.id === activeTrialEndedId || b.sync_error === 'trial_ended' || b.status === 'sync_trial_ended' ? 's09-ledger-row--trial-ended' : ''}"
           tabindex="0"
           role="button"
           aria-label="${I18n.t('s09_booking_guests_aria', { id: b.id, name: mobileDisplayName, guests: b.guests, time: `${b.date} ${formatTime12h(b.time)}` })}"
           onclick="ScreenS09.openBookingDetail('${b.id}')"
           onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();ScreenS09.openBookingDetail('${b.id}');}">
        <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:6px;">
          <div>
            <div style="font-size:16px; font-weight:700; color:var(--color-on-surface);">${mobileDisplayName}</div>
            <div style="font-size:12px; color:var(--color-on-surface-variant); margin-top:2px;">
              <span style="display:inline-flex;align-items:center;gap:3px;">${Components.icon('calendar', 11)} ${b.date.slice(5)}</span>
              <span style="margin-left:6px;display:inline-flex;align-items:center;gap:3px;">${Components.icon('clock', 11)} ${formatTime12h(b.time)}</span>
            </div>
          </div>
          <div class="s09-ledger-row__badges-inline" style="display:flex; align-items:center; gap:4px; flex-wrap:wrap; justify-content:flex-end;">
            ${(typeof Components !== 'undefined' && Components.reservationStatusBadges)
              ? Components.reservationStatusBadges(b, { isUncheckedIn, isOutOfHours })
              : `<span class="s09-booking-cell__status" style="background:${sc.bg}; color:${sc.text};"><span class="s09-booking-cell__dot" style="background:${sc.dot};"></span><span>${I18n.t('status_' + b.status) || b.status}</span></span>`}
            ${mobileContactBadge}
          </div>
        </div>
        <div style="display:flex; align-items:center; gap:12px; font-size:12px; color:var(--color-on-surface-variant); margin-bottom:${mobileActionBtns ? '8px' : '0'};">
          <span style="display:inline-flex;align-items:center;gap:3px;">${Components.icon('users', 12)} ${b.guests}</span>
          <span style="display:inline-flex;align-items:center;gap:3px;">${Components.icon('armchair', 12)} ${b.table ? `${I18n.t('table_label')} ${b.table}` : (I18n.t('s02_unassigned_table'))}</span>
          <span style="display:inline-flex;align-items:center;gap:3px;">${Components.icon('tag', 12)} ${b.id}</span>
          ${isNonMember ? `<span style="display:inline-flex;align-items:center;gap:3px;color:var(--color-account-status-remanded);">${Components.icon('phone', 12)}</span>` : ''}
        </div>
        ${mobileActionBtns ? `<div class="s09-booking-cell__actions" onclick="event.stopPropagation();" style="display:flex; gap:8px; flex-wrap:wrap;">${mobileActionBtns}</div>` : ''}
      </div>
    `;
  }
function renderListView(list) {
    if (list.length === 0) {
      return `
        <div class="s09-empty-state" style="padding:48px 20px;">
          <div style="opacity:0.3; margin-bottom:14px; display:flex; justify-content:center;">${Components.icon('fileText', 40)}</div>
          <h3 style="font-size:16px; font-weight:600; margin-bottom:8px;">${I18n.t('no_results')}</h3>
          <p style="font-size:12px; color:var(--color-on-surface-variant);">${I18n.t('try_different_filters')}</p>
        </div>
      `;
    }

    const rows = list.map(b => {
      const isNonMember = !b.user_id || b.user_id === 'null' || b.user_id === null;
      const isPendingSync = b.pending_sync === true || b.source === 'offline_queue';
      const hasConflict = b.status === 'sync_conflict';
      const sc = getStatusStyle(b.status);
      const isContactMasked = Boolean(b.contactCase && !b.contactCase.revealed);
      const listDisplayName = isContactMasked ? maskGuestName(b.name) : b.name;
      const listContactBadge = b.contactCase ? getContactCaseBadgeHtml(b.contactCase) : '';

      return `
        <tr class="s09-list-row ${hasConflict || b.id === activeConflictId ? 's09-list-row--conflict' : ''} ${b.id === activeTrialEndedId || b.sync_error === 'trial_ended' || b.status === 'sync_trial_ended' ? 's09-list-row--trial-ended' : ''}"
            tabindex="0"
            role="button"
            aria-label="${I18n.t('s09_booking_guests_aria', { id: b.id, name: listDisplayName, guests: b.guests, time: `${b.date} ${formatTime12h(b.time)}` })}"
            onclick="ScreenS09.openBookingDetail('${b.id}')"
            onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();ScreenS09.openBookingDetail('${b.id}');}">
          <td style="white-space:nowrap;"><span class="s-booking-id">${b.id}</span></td>
          <td style="white-space:nowrap; word-break:keep-all;">
            <div class="s-customer-name" style="font-weight:600; color:var(--color-on-surface); white-space:nowrap; display:inline-flex; align-items:center; gap:4px;">
              <span>${listDisplayName}</span>
              ${isNonMember ? `<span class="s09-tag s09-tag--phone" title="${I18n.t('s09_guest_tag_title')}">` + Components.icon('phone', 11) + '</span>' : ''}
            </div>
          </td>
          <td style="white-space:nowrap;">${formatDate(b.date)}</td>
          <td style="font-weight:600; white-space:nowrap;">${formatTime12h(b.time)}</td>
          <td style="white-space:nowrap;">${Components.icon('users', 11)} ${b.guests}</td>
          <td style="white-space:nowrap;">
            <div style="display:inline-flex; align-items:center; gap:4px; flex-wrap:wrap;">
              ${(typeof Components !== 'undefined' && Components.reservationStatusBadges)
                ? Components.reservationStatusBadges(b, { isUncheckedIn, isOutOfHours })
                : `<span class="s09-booking-cell__status" style="background:${sc.bg}; color:${sc.text};"><span class="s09-booking-cell__dot" style="background:${sc.dot};"></span><span>${I18n.t('status_' + b.status) || b.status}</span></span>`}
              ${listContactBadge}
            </div>
          </td>
          <td onclick="event.stopPropagation();" style="white-space:nowrap;">
            <div style="display:flex; gap:4px;">
              ${b.status === 'confirmed' ? `
                <button class="btn btn-sm s09-btn-action s09-btn-action--success" onclick="ScreenS09.updateStatus('${b.id}', 'checked_in')">${Components.icon('userCheck', 12)} ${I18n.t('check_in')}</button>
                <button class="btn btn-sm s09-btn-action s09-btn-action--danger" onclick="ScreenS09.updateStatus('${b.id}', 'no_show')">${Components.icon('userX', 12)} ${I18n.t('no_show')}</button>
              ` : ''}
              ${b.status === 'no_show' ? `
                <button class="btn btn-sm s09-btn-action s09-btn-action--warning" style="font-weight:600; display:inline-flex; align-items:center; gap:4px;" onclick="ScreenS09.openUndoNoShowModal('${b.id}')">${Components.icon('rotateCcw', 12)} ${I18n.t('undo_no_show')}</button>
              ` : ''}
              ${b.status === 'pending' ? `
                <button class="btn btn-sm btn-primary s09-btn-action" onclick="ScreenS09.approveBooking('${b.id}')">${Components.icon('check', 12)} ${I18n.t('confirm')}</button>
                <button class="btn btn-sm s09-btn-action s09-btn-action--danger" onclick="ScreenS09.updateStatus('${b.id}', 'cancelled')">${Components.icon('x', 12)} ${I18n.t('cancel')}</button>
              ` : ''}
              <button class="btn btn-sm btn-ghost s09-btn-action s09-btn-action--details" onclick="ScreenS09.openBookingDetail('${b.id}')">${I18n.t('details')} ${Components.icon('chevronRight', 12)}</button>
            </div>
          </td>
        </tr>
      `;
    }).join('');

    // Mobile card list (shown via CSS at <768px, table hidden)
    const mobileCards = list.map(b => renderMobileBookingCard(b)).join('');

    return `
      <div class="s09-list-view">
        <div class="s09-list-count">${Components.icon('tag', 12)} ${list.length} ${I18n.t('results')}</div>
        <div class="data-table-wrapper">
          <div class="data-table-responsive">
            <table class="data-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>${I18n.t('customer')}</th>
                  <th>${I18n.t('date')}</th>
                  <th>${I18n.t('time')}</th>
                  <th>${I18n.t('guests')}</th>
                  <th>${I18n.t('status')}</th>
                  <th>${I18n.t('actions')}</th>
                </tr>
              </thead>
              <tbody>${rows}</tbody>
            </table>
          </div>
        </div>
        <div class="s09-mobile-card-list">${mobileCards}</div>
      </div>
    `;
  }
// ============================================================
  // PDF MODAL
  // ============================================================
  function renderPdfModal() {
    const list = getBookingsForDate(selectedDate);
    const total = list.length;
    const confirmed = list.filter(r => r.status === 'confirmed').length;
    const checkedIn = list.filter(r => r.status === 'checked_in').length;
    const noShow = list.filter(r => r.status === 'no_show').length;
    const cancelled = list.filter(r => r.status === 'cancelled').length;

    return `
      <div class="s09-modal-overlay" onclick="if(event.target===this) ScreenS09.closePdfModal()">
        <div class="s09-modal" role="dialog" aria-modal="true" aria-labelledby="s09-pdf-title" style="max-width:720px;">
          <div class="s09-modal__header">
            <h3 id="s09-pdf-title" style="font-weight:700; font-size:16px; margin:0;">
              <span style="display:inline-flex;align-items:center;gap:6px;">${Components.icon('fileText', 16)} ${I18n.t('pdf_report_title')}</span>
            </h3>
            <button class="s09-modal__close" aria-label="${I18n.t('modal_close')}" style="display:inline-flex;align-items:center;justify-content:center;" onclick="ScreenS09.closePdfModal()">${Components.icon('x', 18)}</button>
          </div>
          <div class="s09-modal__body">
            <div id="pdf-printable-area" style="padding:22px; border:1px solid var(--color-surface-container-highest); background:var(--color-surface-container-low); font-family:var(--font-mono, monospace); font-size:12px; line-height:1.55; border-radius:var(--radius-lg, 12px);">
              <div style="text-align:center; margin-bottom:18px;">
                <h2 style="margin:0; font-size:16px; font-weight:700; letter-spacing:0.02em; color:var(--color-on-surface);">${I18n.t('s09_pdf_heading')}</h2>
                <div style="font-size:12px; color:var(--color-on-surface-variant); margin-top:2px;">${I18n.t('s09_pdf_digest', { ref: selectedDate.replace(/-/g, '') })}</div>
                <div style="font-size:12px; color:var(--color-on-surface-variant);">${I18n.t('s09_pdf_date_time', { date: selectedDate })}</div>
              </div>
              <div style="margin-bottom:16px; border-bottom:1px dashed var(--color-surface-container-highest); padding-bottom:12px; font-size:12px;">
                <strong style="color:var(--color-on-surface);">${I18n.t('s09_pdf_summary_stats')}</strong><br>
                -----------------------------------------------------<br>
                ${I18n.t('s09_pdf_total_scheduled', { total })}<br>
                ${I18n.t('s09_pdf_confirmed_checked', { confirmed, checkedIn })}<br>
                ${I18n.t('s09_pdf_noshow_cancelled', { noShow, cancelled })}<br>
                -----------------------------------------------------
              </div>
              <div class="s09-pdf-table-wrapper" style="width:100%; max-width:100%; overflow-x:auto; -webkit-overflow-scrolling:touch; margin-top:8px;">
                <table style="width:100%; min-width:480px; text-align:left; border-collapse:collapse; font-size:12px;">
                <thead>
                  <tr style="border-bottom:1px dashed var(--color-surface-container-highest); color:var(--color-on-surface);">
                    <th style="padding:6px 0;">ID</th>
                    <th style="padding:6px 0;">${I18n.t('customer')}</th>
                    <th style="padding:6px 0;">${I18n.t('time')}</th>
                    <th style="padding:6px 0;">${I18n.t('guests')}</th>
                    <th style="padding:6px 0;">${I18n.t('table')}</th>
                    <th style="padding:6px 0;">${I18n.t('status')}</th>
                  </tr>
                </thead>
                <tbody>
                  ${list.map(r => `
                    <tr style="border-bottom:1px solid var(--color-surface-dim);">
                      <td style="padding:6px 0; font-weight:600;">${r.id}</td>
                      <td style="padding:6px 0;">${r.name}</td>
                      <td style="padding:6px 0;">${r.time}</td>
                      <td style="padding:6px 0;">${r.guests}</td>
                      <td style="padding:6px 0;">${r.table || I18n.t('s09_auto_table')}</td>
                      <td style="padding:6px 0; font-weight:700;">${r.status.toUpperCase()}</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
              </div>
            </div>
          </div>
          <div class="s09-modal__footer" style="display:flex; justify-content:flex-end; align-items:center; gap:8px; flex-wrap:wrap;">
            <button type="button" class="btn btn-sm btn-secondary" onclick="ScreenS09.openPdfDirect()" title="${I18n.t('open_pdf')}">
              ${Components.icon('externalLink', 14)} <span>${I18n.t('open_pdf')}</span>
            </button>
            <button type="button" class="btn btn-sm btn-secondary" onclick="ScreenS09.sharePdf()" title="${I18n.t('share')}">
              ${Components.icon('share', 14)} <span>${I18n.t('share')}</span>
            </button>
            <button type="button" class="btn btn-sm btn-secondary" onclick="window.print()" title="${I18n.t('s02_print_document')}">
              ${Components.icon('printer', 14)} <span>${I18n.t('s02_print_document')}</span>
            </button>
            <button type="button" class="btn btn-sm btn-primary" onclick="ScreenS09.closePdfModal()">${I18n.t('close')}</button>
          </div>
        </div>
      </div>
    `;
  }

  // ============================================================
  // TRIAL ENDED SYNC FAILURE MODAL (BD §3.15 L739, §3.16)
  // ============================================================
  function renderTrialEndedModal() {
    if (!trialEndedModalBooking) return '';
    const b = trialEndedModalBooking;
    return `
      <div class="s09-modal-overlay" onclick="if(event.target===this) ScreenS09.closeTrialEndedModal()">
        <div class="s09-modal" role="dialog" aria-modal="true" aria-labelledby="s09-trial-ended-title" style="max-width:580px;">
          <div class="s09-modal__header" style="background:var(--color-error-container); border-bottom:1px solid var(--color-error-container); padding:16px 20px;">
            <h3 id="s09-trial-ended-title" style="font-weight:700; font-size:16px; margin:0; color:var(--color-error); display:inline-flex; align-items:center; gap:8px;">
              ${Components.icon('alertCircle', 18)}
              <span>${I18n.t('subscription_trial_ended_title')}</span>
            </h3>
            <button class="s09-modal__close" aria-label="${I18n.t('modal_close')}" style="display:inline-flex;align-items:center;justify-content:center; color:var(--color-error);" onclick="ScreenS09.closeTrialEndedModal()">${Components.icon('x', 18)}</button>
          </div>
          <div class="s09-modal__body" style="padding:20px; font-size:13px; line-height:1.55;">
            <div style="background:var(--color-surface-container-low); border:1px solid var(--color-outline-variant); border-radius:var(--radius-md, 8px); padding:14px 16px; margin-bottom:16px;">
              <div style="display:grid; grid-template-columns:110px 1fr; gap:8px; font-size:12.5px;">
                <span style="color:var(--color-on-surface-variant);">${I18n.t('reservation_id')}:</span>
                <strong style="color:var(--color-on-surface);">${b.reservation_no || b.id}</strong>

                <span style="color:var(--color-on-surface-variant);">${I18n.t('customer_name')}:</span>
                <span style="font-weight:600; color:var(--color-on-surface);">${b.name}</span>

                <span style="color:var(--color-on-surface-variant);">${I18n.t('phone')}:</span>
                <span><a href="tel:${b.phone}" style="color:var(--color-primary); font-weight:600; text-decoration:underline;">${b.phone}</a></span>

                <span style="color:var(--color-on-surface-variant);">${I18n.t('schedule')}:</span>
                <span>${b.date} · ${b.time} (${b.guests || 2} ${I18n.t('guests')})</span>

                <span style="color:var(--color-on-surface-variant);">${I18n.t('table')}:</span>
                <span>${b.table || I18n.t('s09_auto_table')}</span>

                <span style="color:var(--color-on-surface-variant);">${I18n.t('status')}:</span>
                <span style="display:inline-flex; align-items:center; gap:6px;">
                  <span class="s09-pill s09-pill--error" style="background:var(--color-error-container); color:var(--color-on-error-container); font-size:11px; font-weight:700; padding:2px 8px; border-radius:var(--radius-full);">403 SUBSCRIPTION_TRIAL_ENDED</span>
                </span>
              </div>
            </div>

            <div style="border-left:3px solid var(--color-warning); background:var(--color-warning-container); padding:12px 14px; border-radius:var(--radius-xs); margin-bottom:16px; color:var(--color-on-warning-container);">
              <div style="font-weight:700; margin-bottom:4px; display:inline-flex; align-items:center; gap:6px;">
                ${Components.icon('alertTriangle', 14)}
                <span>${I18n.t('s09_trial_bd_rule')}</span>
              </div>
              <p style="margin:0; font-size:12px;">
                ${I18n.t('trial_ended_sync_blocked_desc')}
              </p>
            </div>

            <div style="font-size:12.5px; color:var(--color-on-surface-variant);">
              <strong style="color:var(--color-on-surface);">${I18n.t('s09_trial_staff_actions_title')}</strong>
              <ol style="margin:6px 0 0 18px; padding:0;">
                <li>${I18n.t('s09_trial_action_1')}</li>
                <li>${I18n.t('s09_trial_action_2')}</li>
                <li>${I18n.t('s09_trial_action_3')}</li>
              </ol>
            </div>
          </div>
          <div class="s09-modal__footer" style="display:flex; justify-content:space-between; align-items:center; gap:8px; padding:14px 20px; border-top:1px solid var(--color-outline-variant);">
            <a href="tel:${b.phone}" class="btn btn-sm btn-secondary" style="text-decoration:none; display:inline-flex; align-items:center; gap:6px;">
              ${Components.icon('phone', 14)} <span>${I18n.t('call_customer')}</span>
            </a>
            <div style="display:flex; gap:8px;">
              <button type="button" class="btn btn-sm btn-outline-error" onclick="ScreenS09.resolveTrialEndedError('${b.id}')" style="color:var(--color-error); border:1px solid var(--color-error); background:transparent; cursor:pointer; padding:6px 12px; border-radius:var(--radius-sm); display:inline-flex; align-items:center; gap:4px;">
                ${Components.icon('check', 14)} <span>${I18n.t('dismiss')}</span>
              </button>
              <button type="button" class="btn btn-sm btn-primary" onclick="ScreenS09.closeTrialEndedModal()">${I18n.t('close')}</button>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function openTrialEndedModal(id) {
    const booking = getAllReservations().find(r => r.id === id);
    if (booking) {
      trialEndedModalBooking = booking;
      isTrialEndedModalOpen = true;
      activeTrialEndedId = id;
      render();
    }
  }

  function closeTrialEndedModal() {
    isTrialEndedModalOpen = false;
    trialEndedModalBooking = null;
    render();
  }

  function resolveTrialEndedError(id) {
    if (typeof MockData !== 'undefined' && MockData.shopReservations) {
      const idx = MockData.shopReservations.findIndex(r => r.id === id);
      if (idx !== -1) {
        MockData.shopReservations.splice(idx, 1);
      }
    }
    showToast('info', I18n.t('s09_toast_resolved'), I18n.t('s09_toast_trial_dismissed', { id }));
    if (activeTrialEndedId === id) activeTrialEndedId = null;
    if (trialEndedModalBooking && trialEndedModalBooking.id === id) {
      isTrialEndedModalOpen = false;
      trialEndedModalBooking = null;
    }
    render();
  }
// ============================================================
  // STATE ACTIONS
  // ============================================================
  function setView(view) {
    activeView = view;
    render();
  }

  function setRange(range) {
    if (range === 'contact_cases') {
      statusFilter = 'contact_required';
      activeRange = 'all';
      activeView = 'list';
      render();
      return;
    }
    activeRange = range;
    if (range === 'month') {
      activeView = 'month';
      if (selectedDate) {
        const parts = selectedDate.split('-');
        if (parts.length >= 2) {
          calendarYear = parseInt(parts[0], 10);
          calendarMonth = parseInt(parts[1], 10) - 1;
        }
      }
    } else if (range === 'week') {
      activeView = 'week';
    } else if (range === 'day') {
      activeView = 'day';
    } else if (range === 'all') {
      activeView = 'list';
    }
    render();
  }

  function focusDay(dateStr) {
    if (!dateStr) return;
    selectedDate = dateStr;
    const parts = dateStr.split('-');
    if (parts.length === 3) {
      calendarYear = parseInt(parts[0], 10);
      calendarMonth = parseInt(parts[1], 10) - 1;
    }
    activeRange = 'day';
    activeView = 'list';
    render();
  }

  function bookForDate(dateStr) {
    if (dateStr) {
      selectedDate = dateStr;
      const parts = dateStr.split('-');
      if (parts.length === 3) {
        calendarYear = parseInt(parts[0], 10);
        calendarMonth = parseInt(parts[1], 10) - 1;
      }
    }
    openNewBookingModal();
  }

  function setDate(dateStr) {
    if (!dateStr) return;
    selectedDate = dateStr;
    const parts = dateStr.split('-');
    calendarYear = parseInt(parts[0]);
    calendarMonth = parseInt(parts[1]) - 1;
    if (activeRange === 'all') {
      activeRange = 'day';
      activeView = 'day';
    }
    render();
  }

  function setMonth(monthStr) {
    if (!monthStr) return;
    const parts = monthStr.split('-');
    calendarYear = parseInt(parts[0]);
    calendarMonth = parseInt(parts[1]) - 1;
    render();
  }

  function selectDayView(dateStr) {
    selectedDate = dateStr;
    activeView = 'day';
    activeRange = 'day';
    render();
  }

  function navigateDate(delta) {
    if (activeRange === 'all') {
      return;
    }
    if (activeRange === 'month' || activeView === 'month') {
      calendarMonth += delta;
      if (calendarMonth > 11) { calendarMonth = 0; calendarYear++; }
      if (calendarMonth < 0) { calendarMonth = 11; calendarYear--; }
      selectedDate = formatDateISO(calendarYear, calendarMonth + 1, 1);
    } else if (activeRange === 'week' || activeView === 'week') {
      selectedDate = addCalendarDays(selectedDate, delta * 7);
      const { year, month } = parseDateParts(selectedDate);
      calendarMonth = month - 1;
      calendarYear = year;
    } else {
      selectedDate = addCalendarDays(selectedDate, delta);
      const { year, month } = parseDateParts(selectedDate);
      calendarMonth = month - 1;
      calendarYear = year;
    }
    render();
  }

  function goToday() {
    const today = (typeof MockData !== 'undefined' && MockData.getBusinessDate)
      ? MockData.getBusinessDate()
      : formatDateISO(new Date().getFullYear(), new Date().getMonth() + 1, new Date().getDate());
    const { year, month } = parseDateParts(today);
    selectedDate = today;
    calendarMonth = month - 1;
    calendarYear  = year;
    if (activeRange === 'all') {
      activeRange = 'day';
      activeView = 'day';
    }
    render();
  }

  function selectMonthDate(dateStr) {
    selectedDate = dateStr;
    render();
    if (typeof window !== 'undefined' && window.innerWidth < 768) {
      setTimeout(() => {
        const panel = document.getElementById('s09-month-selected-day-panel');
        if (panel) {
          panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 50);
    }
  }

  function scrollToWeekDay(dateStr) {
    selectedDate = dateStr;
    render();
    setTimeout(() => {
      const col = document.getElementById('s09-col-' + dateStr);
      if (col) {
        col.scrollIntoView({ behavior: 'smooth', inline: 'start', block: 'nearest' });
      }
    }, 50);
  }

  function setStatusFilter(val) {
    statusFilter = val;
    render();
  }

  function setTimeFilter(val) {
    if (!val || val === 'all' || timeFilter === val) {
      timeFilter = 'all';
    } else {
      timeFilter = val;
    }
    render();
  }

  function toggleAttentionFilter() {
    attentionOnly = !attentionOnly;
    render();
  }

  function setSearch(val) {
    searchQuery = val;
    render();
  }

  function resetFilters() {
    searchQuery = '';
    statusFilter = 'all';
    contactStatusFilter = 'all';
    shiftFilter = 'all';
    timeFilter = 'all';
    attentionOnly = false;
    render();
  }

  function toggleShowAllHours() {
    showAllHours = !showAllHours;
    render();
  }

  function updateStatus(id, newStatus) {
    const res = MockData.shopReservations.find(r => r.id === id);
    if (res) {
      if (isOffline) {
        res.pending_sync = true;
        showToast('info', I18n.t('s09_toast_queued_offline_title'), I18n.t('s09_toast_queued_offline_msg', { id }));
      } else {
        res.status = newStatus;
        showToast('success', I18n.t('s09_toast_status_updated_title'), I18n.t('s09_toast_status_updated_msg', { id, status: newStatus.toUpperCase() }));
        if (typeof MockData !== 'undefined' && MockData.saveReservations) {
          MockData.saveReservations();
        }
        window.dispatchEvent(new CustomEvent('ez-booking-updated', { detail: { booking: res } }));
      }
      render();
    }
  }

  function approveBooking(id) {
    const res = (MockData.shopReservations || []).find(r => r.id === id);
    if (!res) return;
    const isGuest = !res.user_id || res.user_id === 'null' || res.user_id === null;
    const isOnlineSource = (res.source === 'online' || !res.source);

    // If non-member online guest without phone verification, show canonical confirmation modal (BD §3.16)
    if (isGuest && isOnlineSource && !res.guest_phone_verified_at) {
      const confirmMsg = I18n.t('confirm_guest_phone_msg', { name: res.name, phone: res.phone || '' });
      if (typeof Components !== 'undefined' && typeof Components.modal === 'function') {
        Components.modal({
          title: I18n.t('confirm_guest_phone_title'),
          size: 'sm',
          body: `<p style="margin:0; font-size:13.5px; line-height:1.55; color:var(--color-on-surface);">${confirmMsg}</p>`,
          actions: [
            { label: I18n.t('cancel'), variant: 'secondary', onClick: (close) => close() },
            {
              label: I18n.t('confirm_guest_phone_btn'),
              variant: 'primary',
              onClick: (close) => {
                res.guest_phone_verified_at = new Date().toISOString();
                res.attention_needed = false;
                close();
                updateStatus(id, 'confirmed');
              }
            }
          ]
        });
      }
      return;
    }

    res.attention_needed = false;
    updateStatus(id, 'confirmed');
  }

  function toggleConflictDetail(id) {
    activeConflictId = activeConflictId === id ? null : id;
    render();
  }

  function resolveConflict(id) {
    const idx = MockData.shopReservations.findIndex(r => r.id === id);
    if (idx !== -1) {
      MockData.shopReservations.splice(idx, 1);
      showToast('success', I18n.t('s09_toast_resolved_title'), I18n.t('s09_toast_resolved_msg', { id }));
      if (activeConflictId === id) activeConflictId = null;
      render();
    }
  }

  // ============================================================
  // BOOKING DETAIL / NEW BOOKING (S-03A / S-03B integration)
  // ============================================================
  function openBookingDetail(id) {
    if (typeof ScreenS09A !== 'undefined') {
      ScreenS09A.open(id, () => render());
    }
  }

  function openNewBookingModal() {
    if (typeof ScreenS09B !== 'undefined') {
      ScreenS09B.open(() => render());
    }
  }

  function openUndoNoShowModal(id) {
    if (typeof ScreenS09A !== 'undefined' && typeof ScreenS09A.openUndoNoShowModal === 'function') {
      ScreenS09A.openUndoNoShowModal(id);
    }
  }

  // ============================================================
  // PDF EXPORT MODAL
  // ============================================================
  function openPdfModal() { isPdfModalOpen = true; render(); }
  function closePdfModal() { isPdfModalOpen = false; render(); }

  function openPdfDirect() {
    const printArea = document.getElementById('pdf-printable-area');
    if (printArea) {
      const win = window.open('', '_blank');
      if (win) {
        win.document.write(`<!DOCTYPE html><html><head><title>Daily Reservation Ledger - ${selectedDate}</title><style>body{font-family:monospace;padding:24px;background:var(--color-bg);}table{width:100%;border-collapse:collapse;}th,td{padding:6px;border-bottom:1px solid var(--color-surface-container-highest);text-align:left;}</style></head><body>${printArea.outerHTML}</body></html>`);
        win.document.close();
      } else {
        showToast('info', I18n.t('s09_toast_pdf_export_title'), I18n.t('s09_toast_pdf_export_msg', { date: selectedDate }));
      }
    }
  }

  function sharePdf() {
    if (typeof navigator !== 'undefined' && navigator.share) {
      navigator.share({
        title: `EzBookNow Daily Ledger - ${selectedDate}`,
        text: `Daily reservation ledger summary for ${selectedDate}.`,
        url: window.location.href
      }).catch(() => {});
    } else {
      showToast('success', I18n.t('s09_toast_digest_shared_title'), I18n.t('s09_toast_digest_shared_msg', { date: selectedDate }));
    }
  }

  function formatCurrentUpdatedTime() {
    const now = (typeof MockData !== 'undefined' && MockData.getSimulatedNow) ? MockData.getSimulatedNow() : new Date();
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    const dd = String(now.getDate()).padStart(2, '0');
    const hh = String(now.getHours()).padStart(2, '0');
    const min = String(now.getMinutes()).padStart(2, '0');
    return `${mm}/${dd} ${hh}:${min}`;
  }

  // ============================================================
  // AUTHENTIC RESYNC & NETWORK ACTIONS
  // ============================================================
  function manualResync(event) {
    const btn = event && (event.currentTarget || event.target.closest('button'));
    if (btn) btn.classList.add('is-syncing');

    setTimeout(() => {
      if (btn) btn.classList.remove('is-syncing');
      if (isOffline) {
        // Reconnect network and flush local queue
        isOffline = false;
        ledgerScenario = 'normal';
        let localBookings = [];
        try {
          const raw = localStorage.getItem('pending_bookings');
          if (raw) localBookings = JSON.parse(raw);
        } catch (e) {
          localBookings = [];
        }
        if (Array.isArray(localBookings) && localBookings.length > 0) {
          localBookings.forEach(b => {
            b.status = 'confirmed';
            delete b.pending_sync;
            MockData.shopReservations.unshift(b);
          });
          try {
            localStorage.removeItem('pending_bookings');
          } catch (e) {}
        }
        if (realtimeQueue.length > 0) {
          realtimeQueue.forEach(b => MockData.shopReservations.unshift(b));
          realtimeQueue = [];
        }
        pendingSyncCount = 0;
        isCacheStale = false;
        showToast('success', I18n.t('s09_toast_reconnected'), I18n.t('s09_toast_reconnected_desc'));
      } else {
        lastUpdatedTime = formatCurrentUpdatedTime();
        isCacheStale = false;
        showToast('success', I18n.t('s09_toast_synced'), I18n.t('s09_toast_synced_desc'));
      }
      render();
      if (typeof StateDock !== 'undefined') StateDock.refresh();
    }, 450);
  }

  function toggleNetwork(forceState) {
    if (typeof forceState === 'boolean') {
      isOffline = forceState;
    } else {
      isOffline = !isOffline;
    }
    ledgerScenario = isOffline ? 'offline' : 'normal';
    if (isOffline) {
      pendingSyncCount = Math.floor(Math.random() * 3) + 1;
      showToast('info', I18n.t('s09_toast_offline_sim'), I18n.t('s09_toast_offline_sim_desc'));
    } else {
      pendingSyncCount = 0;
      showToast('success', I18n.t('s09_toast_online_restored'), I18n.t('s09_toast_online_restored_desc'));
    }
    render();
    if (typeof StateDock !== 'undefined') StateDock.refresh();
  }

  function setScenario(scenarioId) {
    ledgerScenario = scenarioId;
    if (scenarioId !== 'trial_ended') {
      activeTrialEndedId = null;
      isTrialEndedModalOpen = false;
      trialEndedModalBooking = null;
    }

    if (scenarioId === 'normal') {
      isOffline = false;
      isWsDisconnected = false;
      pendingSyncCount = 0;
      activeConflictId = null;
      isCacheStale = false;
      if (activeRange === 'contact_cases') activeRange = 'day';
      lastUpdatedTime = formatCurrentUpdatedTime();
      if (typeof MockData !== 'undefined' && MockData.shopReservations) {
        MockData.shopReservations = MockData.shopReservations.filter(r => 
          !r.id.startsWith('SR-R') && 
          !r.id.startsWith('SR-P') && 
          r.id !== 'SR-999' && 
          r.id !== 'SR-LS01' && 
          r.id !== 'SR-TE01' && 
          r.id !== 'SR-UC01' && 
          r.id !== 'SR-GP01' && 
          r.id !== 'SR-OH01'
        );
      }
      if (typeof MockData !== 'undefined' && MockData.getBusinessDate) {
        selectedDate = MockData.getBusinessDate();
      }
      showToast('success', I18n.t('s09_toast_normal_ops'), I18n.t('s09_toast_normal_ops_desc'));
    } else if (scenarioId === 'unchecked_in') {
      isOffline = false;
      pendingSyncCount = 0;
      activeConflictId = null;
      isCacheStale = false;
      const ucBooking = {
        id: 'SR-UC01',
        reservation_no: 'BK-20260720-101',
        name: 'U Hla Win (Unchecked-in Alert)',
        phone: '+95 9 790 334 556',
        date: selectedDate,
        time: '12:00',
        guests: 4,
        table: 'T-01',
        status: 'confirmed',
        is_unchecked_in: true,
        source: 'online',
        user_id: 'usr-101',
        notes: 'Arrival grace period (60m) passed without check-in. Unchecked-in warning active.'
      };
      if (typeof MockData !== 'undefined' && MockData.shopReservations) {
        if (!MockData.shopReservations.some(r => r.id === 'SR-UC01')) {
          MockData.shopReservations.unshift(ucBooking);
        }
      }
      showToast('warning', I18n.t('s09_toast_unchecked_warn'), I18n.t('s09_toast_unchecked_warn_desc'));
    } else if (scenarioId === 'guest_pending') {
      isOffline = false;
      pendingSyncCount = 0;
      activeConflictId = null;
      isCacheStale = false;
      const gpBooking = {
        id: 'SR-GP01',
        reservation_no: 'BK-20260720-202',
        name: 'Daw Khin Thida (Guest Callback)',
        phone: '+95 9 771 998 877',
        date: selectedDate,
        time: '19:00',
        guests: 3,
        table: null,
        status: 'pending',
        source: 'online',
        user_id: null,
        attention_needed: true,
        notes: 'Non-member guest booking. Requires telephone identity verification before approval (BD §3.16).'
      };
      if (typeof MockData !== 'undefined' && MockData.shopReservations) {
        if (!MockData.shopReservations.some(r => r.id === 'SR-GP01')) {
          MockData.shopReservations.unshift(gpBooking);
        }
      }
      showToast('info', I18n.t('s09_toast_callback_req'), I18n.t('s09_toast_callback_req_desc'));
    } else if (scenarioId === 'outside_hours') {
      isOffline = false;
      pendingSyncCount = 0;
      activeConflictId = null;
      isCacheStale = false;
      const ohBooking = {
        id: 'SR-OH01',
        reservation_no: 'BK-20260720-303',
        name: 'Ko Aung Kyaw (Outside Hours)',
        phone: '+95 9 511 223 344',
        date: selectedDate,
        time: '15:30',
        guests: 2,
        table: 'T-03',
        status: 'confirmed',
        is_out_of_hours: true,
        source: 'online',
        user_id: 'usr-303',
        notes: 'Business hours changed; booking now falls into closure period.'
      };
      if (typeof MockData !== 'undefined' && MockData.shopReservations) {
        if (!MockData.shopReservations.some(r => r.id === 'SR-OH01')) {
          MockData.shopReservations.unshift(ohBooking);
        }
      }
      showToast('warning', I18n.t('s09_toast_outside_hours'), I18n.t('s09_toast_outside_hours_desc'));
    } else if (scenarioId === 'cache_stale') {
      isOffline = false;
      isCacheStale = true;
      lastUpdatedTime = '10:15';
      showToast('warning', I18n.t('s09_toast_stale_sim'), I18n.t('s09_toast_stale_sim_desc'));
    } else if (scenarioId === 'trial_ended') {
      isOffline = false;
      isCacheStale = false;
      pendingSyncCount = 0;
      activeConflictId = null;
      activeTrialEndedId = 'SR-TE01';
      const trialBooking = {
        id: 'SR-TE01',
        reservation_no: 'BK-20260720-998',
        name: 'Daw Sandar (Trial Expired Booking)',
        phone: '+95 9 790 112 334',
        date: selectedDate,
        time: '18:45',
        guests: 3,
        table: 'T-02',
        status: 'sync_trial_ended',
        sync_error: 'trial_ended',
        source: 'phone',
        user_id: null,
        notes: 'Offline manual registration failed background sync because store subscription trial ended.'
      };
      if (typeof MockData !== 'undefined' && MockData.shopReservations) {
        if (!MockData.shopReservations.some(r => r.id === 'SR-TE01')) {
          MockData.shopReservations.unshift(trialBooking);
        }
      }
      showToast('warning', I18n.t('s09_toast_trial_scenario'), I18n.t('s09_toast_trial_scenario_desc'));
    } else if (scenarioId === 'offline') {
      isOffline = true;
      isCacheStale = false;
      pendingSyncCount = 2;
      showToast('info', I18n.t('s09_toast_offline_q_sim'), I18n.t('s09_toast_offline_q_sim_desc'));
    } else if (scenarioId === 'conflict') {
      isOffline = false;
      isCacheStale = false;
      const conflictBooking = {
        id: 'SR-999',
        name: 'Daw Nu Nu (Concurrent Edit Conflict)',
        phone: '+95 9 450 667 889',
        date: selectedDate,
        time: '19:30',
        guests: 4,
        table: 'T-04',
        status: 'sync_conflict',
        source: 'online',
        user_id: 'usr-demo-conflict',
        notes: 'Overlapping reservation edited concurrently in offline and online modes.'
      };
      if (typeof MockData !== 'undefined' && MockData.shopReservations) {
        if (!MockData.shopReservations.some(r => r.id === 'SR-999')) {
          MockData.shopReservations.unshift(conflictBooking);
        }
      }
      activeConflictId = 'SR-999';
      showToast('info', I18n.t('s09_toast_conflict_sim'), I18n.t('s09_toast_conflict_sim_desc'));
      toggleConflictDetail('SR-999');
    } else if (scenarioId === 'empty') {
      isOffline = false;
      isCacheStale = false;
      pendingSyncCount = 0;
      activeConflictId = null;
      showToast('info', I18n.t('s09_toast_empty_state'), I18n.t('s09_toast_empty_state_desc'));
    } else if (scenarioId === 'rush') {
      isOffline = false;
      isCacheStale = false;
      pendingSyncCount = 0;
      activeConflictId = null;
      const rushBookings = (typeof MockData !== 'undefined' && MockData.demoPresets && typeof MockData.demoPresets.getRushBookings === 'function')
        ? MockData.demoPresets.getRushBookings(selectedDate)
        : [];
      if (typeof MockData !== 'undefined' && MockData.shopReservations) {
        rushBookings.forEach(b => {
          if (!MockData.shopReservations.some(r => r.id === b.id)) {
            MockData.shopReservations.unshift(b);
          }
        });
      }
      showToast('success', I18n.t('s09_toast_peak_rush'), I18n.t('s09_toast_peak_rush_desc'));
    } else if (scenarioId === 'contact_cases') {
      isOffline = false;
      isWsDisconnected = false;
      isCacheStale = false;
      activeRange = 'contact_cases';
      showToast('info', I18n.t('contact_cases_title'), I18n.t('contact_cases_subtitle'));
    } else if (scenarioId === 'late_sync') {
      isOffline = false;
      isWsDisconnected = false;
      isCacheStale = false;
      activeRange = 'day';
      const lateBooking = {
        id: 'SR-LS01',
        reservation_no: 'BK-20260720-777',
        name: 'U Min Thu (Arrived Late-Sync)',
        phone: '+95 9 420 551 223',
        date: selectedDate,
        time: '12:30',
        guests: 4,
        table: 'T-02',
        status: 'confirmed',
        sync_status: 'arrived_late_sync',
        arrived_while_offline: true,
        source: 'phone',
        user_id: null,
        notes: 'Guest arrived while offline; synced after billing close. Requires arrival & billing reconciliation.'
      };
      if (typeof MockData !== 'undefined' && MockData.shopReservations && !MockData.shopReservations.some(r => r.id === 'SR-LS01')) {
        MockData.shopReservations.unshift(lateBooking);
      }
      showToast('warning', I18n.t('sync_arrived_title'), I18n.t('sync_arrived_desc'));
    } else if (scenarioId === 'sse_disconnected') {
      isOffline = false;
      isWsDisconnected = true;
      showToast('warning', I18n.t('s02_sse_disconnected_title'), I18n.t('s02_sse_auto_reconnect'));
    }

    render();
    if (typeof StateDock !== 'undefined') StateDock.refresh();
  }

    function resetLedgerState() {
    setScenario('normal');
  }

  // ============================================================
  // REALTIME SIMULATION (Demo)
  // ============================================================
  function simulateRealtimeBooking() {
    const names = ['Ko Thiha', 'Daw Mya', 'U Kyaw Zin', 'Ma Su Su', 'Ko Naing Win'];
    lastUpdatedTime = formatCurrentUpdatedTime();
    const newBooking = {
      id: `SR-${String(Math.floor(Math.random() * 900) + 100)}`,
      name: names[Math.floor(Math.random() * names.length)],
      phone: `+95 9 ${Math.floor(Math.random() * 900) + 100} ${Math.floor(Math.random() * 900) + 100}`,
      date: selectedDate,
      time: `${String(Math.floor(Math.random() * 12) + 11).padStart(2, '0')}:${Math.random() > 0.5 ? '00' : '30'}`,
      guests: Math.floor(Math.random() * 6) + 1,
      table: null,
      status: 'confirmed',
      source: 'online',
      user_id: `usr-${Math.floor(Math.random() * 1000)}`,
      preferred_seat_tags: [],
      notes: '',
      _isNew: true
    };
    if (isOffline) {
      realtimeQueue.push(newBooking);
      pendingSyncCount = realtimeQueue.length;
      isCacheStale = true;
      showToast('info', I18n.t('s09_toast_queued_offline'), I18n.t('s09_toast_queued_offline_desc', { name: newBooking.name }));
    } else {
      MockData.shopReservations.unshift(newBooking);
      if (typeof MockData !== 'undefined' && MockData.saveReservations) {
        MockData.saveReservations();
      }
      window.dispatchEvent(new CustomEvent('ez-booking-received', { detail: { booking: newBooking } }));
      showToast('success', I18n.t('s09_toast_new_booking'), I18n.t('s09_toast_new_booking_desc', { name: newBooking.name, guests: newBooking.guests }));
    }
    render();
  }

  // Auto-simulate new bookings periodically (demo realtime feed)
  let realtimeInterval = null;
  function startRealtimeSimulation() {
    if (realtimeInterval) clearInterval(realtimeInterval);
    realtimeInterval = setInterval(() => {
      if (Math.random() > 0.7) {
        simulateRealtimeBooking();
      }
    }, 15000);
  }

  // ============================================================
  // TOAST NOTIFICATIONS
  // ============================================================
  function showToast(type, title, message) {
    if (typeof window !== 'undefined' && typeof window.showToast === 'function') {
      window.showToast(type, title, message);
    } else if (typeof Components !== 'undefined' && typeof Components.showToast === 'function') {
      Components.showToast({ type, title, message });
    }
  }

  function toggleStaleCache() {
    isCacheStale = !isCacheStale;
    if (isCacheStale) {
      showToast('info', I18n.t('s09_toast_cache_stale_title'), I18n.t('s09_toast_stale_sim_desc'));
    } else {
      showToast('success', I18n.t('s09_toast_cache_reset'), I18n.t('s09_toast_cache_reset_desc'));
    }
    render();
  }

  function forceResync() {
    lastUpdatedTime = formatCurrentUpdatedTime();
    isCacheStale = false;
    showToast('success', I18n.t('s09_toast_cache_resynced'), I18n.t('s09_toast_cache_resynced_desc'));
    render();
  }

  function forceReconnectLiveStream() {
    isWsDisconnected = false;
    lastUpdatedTime = formatCurrentUpdatedTime();
    showToast('success', I18n.t('s09_toast_stream_reconnected'), I18n.t('s09_toast_stream_reconnected_desc'));
    render();
  }

  function toggleLiveStreamDisconnect() {
    isWsDisconnected = !isWsDisconnected;
    if (isWsDisconnected) {
      showToast('info', I18n.t('s09_toast_stream_disconnected'), I18n.t('s09_toast_stream_disconnected_desc'));
    } else {
      showToast('success', I18n.t('s09_toast_stream_active'), I18n.t('s09_toast_stream_active_desc'));
    }
    render();
  }

  function setShiftFilter(shift) {
    shiftFilter = shift;
    render();
  }

  function triggerDateInput() {
    const el = document.getElementById('s09-native-date-input');
    if (el) {
      if (typeof el.showPicker === 'function') {
        try {
          el.showPicker();
        } catch (e) {
          el.focus();
          el.click();
        }
      } else {
        el.focus();
        el.click();
      }
    }
  }

  function updateHorizontalScrollButtons(ribbonId, prevBtnId, nextBtnId) {
    const ribbon = document.getElementById(ribbonId);
    const prevBtn = document.getElementById(prevBtnId);
    const nextBtn = document.getElementById(nextBtnId);
    if (!ribbon || !prevBtn || !nextBtn) return;

    // Content fits without scrolling (desktop or wide viewports)
    const hasOverflow = ribbon.scrollWidth > (ribbon.clientWidth + 2);
    if (!hasOverflow) {
      prevBtn.classList.add('is-hidden');
      nextBtn.classList.add('is-hidden');
      return;
    }

    // Has overflow - update directional visibility based on scroll offset
    const atStart = ribbon.scrollLeft <= 4;
    const atEnd = Math.ceil(ribbon.scrollLeft + ribbon.clientWidth) >= (ribbon.scrollWidth - 4);

    if (atStart) {
      prevBtn.classList.add('is-hidden');
    } else {
      prevBtn.classList.remove('is-hidden');
    }

    if (atEnd) {
      nextBtn.classList.add('is-hidden');
    } else {
      nextBtn.classList.remove('is-hidden');
    }
  }

  function updateRibbonScrollButtons() {
    updateHorizontalScrollButtons('s09-tier4-ribbon', 's09-ribbon-prev-btn', 's09-ribbon-next-btn');
    updateHorizontalScrollButtons('s09-time-ribbon', 's09-time-prev-btn', 's09-time-next-btn');
  }

  function slideHorizontalRibbon(ribbonId, prevBtnId, nextBtnId, offset) {
    const ribbon = document.getElementById(ribbonId);
    if (ribbon) {
      ribbon.scrollBy({ left: offset, behavior: 'smooth' });
      setTimeout(() => updateHorizontalScrollButtons(ribbonId, prevBtnId, nextBtnId), 320);
    }
  }

  function slideRibbon(offset) {
    slideHorizontalRibbon('s09-tier4-ribbon', 's09-ribbon-prev-btn', 's09-ribbon-next-btn', offset);
  }

  function slideTimeRibbon(offset) {
    slideHorizontalRibbon('s09-time-ribbon', 's09-time-prev-btn', 's09-time-next-btn', offset);
  }

  function attachHorizontalRibbonHandlers(ribbonId, prevBtnId, nextBtnId) {
    const ribbon = document.getElementById(ribbonId);
    if (!ribbon) return;

    const refreshButtons = () => updateHorizontalScrollButtons(ribbonId, prevBtnId, nextBtnId);

    // Check scroll buttons on ribbon scroll
    if (!ribbon.__scrollBound) {
      ribbon.__scrollBound = true;
      ribbon.addEventListener('scroll', refreshButtons, { passive: true });
    }

    // Responsive window resize & ResizeObserver listeners
    if (!ribbon.__resizeBound) {
      ribbon.__resizeBound = true;
      // RAF-throttled: updateHorizontalScrollButtons reads scrollWidth/clientWidth
      // (layout-forcing properties); capping to 60fps prevents layout thrash on drag
      let _ribbonResizeRAF = false;
      window.addEventListener('resize', () => {
        if (!_ribbonResizeRAF) {
          _ribbonResizeRAF = true;
          requestAnimationFrame(() => { refreshButtons(); _ribbonResizeRAF = false; });
        }
      }, { passive: true });
      if (typeof ResizeObserver !== 'undefined') {
        const ro = new ResizeObserver(() => refreshButtons());
        ro.observe(ribbon);
        if (ribbon.parentElement) ro.observe(ribbon.parentElement);
      }
    }

    // Mouse wheel horizontal scrolling
    if (!ribbon.__wheelBound) {
      ribbon.__wheelBound = true;
      ribbon.addEventListener('wheel', (e) => {
        if (e.deltaY !== 0 && Math.abs(e.deltaY) >= Math.abs(e.deltaX)) {
          e.preventDefault();
          ribbon.scrollLeft += e.deltaY;
          refreshButtons();
        }
      }, { passive: false });
    }

    // Mouse drag-to-scroll (grab and slide)
    if (!ribbon.__dragBound) {
      ribbon.__dragBound = true;
      let isDown = false;
      let startX = 0;
      let scrollLeft = 0;
      let hasDragged = false;

      ribbon.addEventListener('mousedown', (e) => {
        isDown = true;
        hasDragged = false;
        startX = e.pageX - ribbon.offsetLeft;
        scrollLeft = ribbon.scrollLeft;
        ribbon.classList.add('dragging');
      });

      window.addEventListener('mousemove', (e) => {
        if (!isDown) return;
        const x = e.pageX - ribbon.offsetLeft;
        const walk = (x - startX) * 1.5;
        if (Math.abs(walk) > 4) {
          hasDragged = true;
        }
        ribbon.scrollLeft = scrollLeft - walk;
        refreshButtons();
      });

      window.addEventListener('mouseup', () => {
        if (!isDown) return;
        isDown = false;
        ribbon.classList.remove('dragging');
        refreshButtons();
      });

      // Prevent pill button click if the user was actively dragging
      ribbon.addEventListener('click', (e) => {
        if (hasDragged) {
          e.stopPropagation();
          e.preventDefault();
          hasDragged = false;
        }
      }, true);
    }

    // Immediate calculation + delayed check for font rendering
    refreshButtons();
    setTimeout(refreshButtons, 60);
  }

  function attachRibbonScrollHandlers() {
    attachHorizontalRibbonHandlers('s09-tier4-ribbon', 's09-ribbon-prev-btn', 's09-ribbon-next-btn');
    attachHorizontalRibbonHandlers('s09-time-ribbon', 's09-time-prev-btn', 's09-time-next-btn');
  }

  // ============================================================
  // DIRECTIONAL SCROLL HUD (Auto-hide Top Bar on Scroll Down, Reveal on Scroll Up)
  // ============================================================
  let lastScrollY = 0;
  let scrollTicking = false;
  let hudScrollCleanup = null;

  function attachScrollHudHandler() {
    if (hudScrollCleanup) {
      hudScrollCleanup();
      hudScrollCleanup = null;
    }

    const hud = document.getElementById('s09-unified-hud');
    const topbarPanel = document.getElementById('s09-topbar-panel');
    if (!hud || !topbarPanel) return;

    const adminContent = document.querySelector('.admin-content');

    function getScrollTop() {
      const winY = (typeof window !== 'undefined') ? (window.scrollY || window.pageYOffset || 0) : 0;
      const contentY = adminContent ? adminContent.scrollTop : 0;
      return Math.max(winY, contentY);
    }

    function updateTopbarHeight() {
      const h = topbarPanel.offsetHeight;
      if (h && h > 0) {
        hud.style.setProperty('--s09-topbar-h', `${h}px`);
      }
    }
    updateTopbarHeight();

    lastScrollY = getScrollTop();

    function updateScrollHud() {
      const currentScrollY = getScrollTop();
      const deltaY = currentScrollY - lastScrollY;
      const topbarH = topbarPanel.offsetHeight || 180;

      updateTopbarHeight();

      // Close open datepicker popovers or custom select menus during active scrolling
      if (Math.abs(deltaY) > 5) {
        const openPickers = topbarPanel.querySelectorAll('.ez-datepicker-wrapper.open, .custom-select-wrapper.open');
        openPickers.forEach(el => el.classList.remove('open'));
      }

      // 1. Pinned styling for HUD card: elevation & bottom corner rounding
      if (currentScrollY > 15) {
        hud.classList.add('is-scrolled');
      } else {
        hud.classList.remove('is-scrolled');
      }

      // 2. Mid-page slide down / slide up behavior:
      // Closes ONLY when scrolling down (deltaY > 4) or when scrolled all the way to the top
      if (currentScrollY <= 10) {
        // Natural resting zone at the very top of page
        isHudRevealed = false;
        hud.classList.remove('is-revealed');
      } else if (deltaY > 4) {
        // User actively scrolled DOWN: slide the topbar back up behind header!
        isHudRevealed = false;
        hud.classList.remove('is-revealed');
      } else if (deltaY < -4) {
        // User actively scrolled UP: slide the topbar down into view!
        isHudRevealed = true;
        hud.classList.add('is-revealed');
      } else {
        // Inactive scroll delta (e.g. user clicked filter pill, shift, range, date, or typed search):
        // PRESERVE existing isHudRevealed state! Zero auto-closing on selection!
        if (isHudRevealed) {
          hud.classList.add('is-revealed');
        } else {
          hud.classList.remove('is-revealed');
        }
      }

      lastScrollY = currentScrollY;
    }

    function onScroll() {
      if (!scrollTicking) {
        if (typeof window !== 'undefined' && window.requestAnimationFrame) {
          window.requestAnimationFrame(() => {
            updateScrollHud();
            scrollTicking = false;
          });
        } else {
          updateScrollHud();
          scrollTicking = false;
        }
        scrollTicking = true;
      }
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    if (adminContent) {
      adminContent.addEventListener('scroll', onScroll, { passive: true });
    }

    // Initial evaluation to maintain state across filter re-renders
    updateScrollHud();

    hudScrollCleanup = () => {
      window.removeEventListener('scroll', onScroll);
      if (adminContent) {
        adminContent.removeEventListener('scroll', onScroll);
      }
    };
  }

  // ============================================================
  // NON-DISRUPTIVE LIVE DELTA UPDATES (Preserves open popovers & focus)
  // ============================================================
  function refreshLedgerLive(booking, isNew = true) {
    const hash = window.location.hash || '';
    if (!hash.includes('/shop/ledger')) return;

    const viewContainer = document.querySelector('.s09-view-container');
    // If viewContainer is not mounted, fallback to full render
    if (!viewContainer) {
      render();
      return;
    }

    const counts = getStatusCounts();
    const filtered = getFilteredReservations();

    const isMobile = (typeof window !== 'undefined' && window.innerWidth < 768);
    let viewHtml = '';
    if (statusFilter === 'contact_required') {
      viewHtml = renderListView(filtered);
    } else if (activeRange === 'day') {
      viewHtml = renderDayView(filtered);
    } else if (activeRange === 'week') {
      if (isMobile) {
        viewHtml = renderWeekSummaryCardsMobile(filtered);
      } else if (activeView === 'columns' || activeView === 'week') {
        viewHtml = renderWeekColumnsView(filtered);
      } else {
        viewHtml = renderWeekListView(filtered);
      }
    } else if (activeRange === 'month') {
      if (isMobile) {
        viewHtml = renderMonthSummaryCardsMobile(filtered);
      } else if (activeView === 'list') {
        viewHtml = renderMonthListView(filtered);
      } else {
        viewHtml = renderMonthView(filtered);
      }
    } else {
      viewHtml = renderListView(filtered);
    }

    // In-place view container update (Top bar, DatePicker, Search input, Shift tabs remain 100% untouched!)
    viewContainer.innerHTML = viewHtml;

    // Live update status ribbon pills only (never touch outer wrapper or chevron scroll buttons!)
    const ribbonEl = document.getElementById('s09-tier4-ribbon');
    if (ribbonEl) {
      ribbonEl.innerHTML = renderStatusRibbonPills(counts);
      updateRibbonScrollButtons();
    }

    // Live update capacity meter if present in Day view
    if (activeRange === 'day') {
      const allForDay = getAllReservations().filter(b => b.date === selectedDate);
      const capStats = calculateDayCapacity(selectedDate, allForDay);
      const meterEl = document.getElementById('s09-capacity-meter');
      if (meterEl) {
        meterEl.outerHTML = renderDayCapacityMeter(capStats, allForDay);
      }
    }

    // Subtle micro-interaction highlight WITHOUT any forced scrollIntoView
    if (booking && booking.id) {
      setTimeout(() => {
        // ─── DAY VIEW: subtle glow on matching row if visible (NO auto-scroll) ───
        if (activeRange === 'day') {
          const row = document.querySelector(`.s09-ledger-row[aria-label*="${booking.id}"]`);
          if (row) {
            const cls = isNew ? 's01-booking-row--just-added' : 's01-booking-row--just-updated';
            row.classList.add(cls);
            setTimeout(() => row.classList.remove(cls), 2500);
          }
        }

        // ─── WEEK COLUMNS VIEW: pulse column header + slide card ─────────
        if (activeRange === 'week' && activeView === 'columns' && booking.date) {
          const weekCols = document.querySelectorAll('#s09-week-desktop .s09-week-day');
          weekCols.forEach(col => {
            const btn = col.querySelector('.s09-week-col-footer button');
            if (btn) {
              const onclk = btn.getAttribute('onclick') || '';
              const match = onclk.match(/bookForDate\('([^']+)'\)/);
              if (match && match[1] === booking.date) {
                const countEl = col.querySelector('.s09-week-day__count');
                if (countEl) {
                  countEl.classList.add('s09-week-col-pulse');
                  setTimeout(() => countEl.classList.remove('s09-week-col-pulse'), 600);
                }
                const firstCard = col.querySelector('.s09-week-day__body > :first-child');
                if (firstCard) {
                  firstCard.classList.add('s09-week-card--just-added');
                  setTimeout(() => firstCard.classList.remove('s09-week-card--just-added'), 1800);
                }
              }
            }
          });
        }

        // ─── MONTH VIEW: glow-ring pulse on calendar cell ───────────
        if (activeRange === 'month' && booking.date) {
          const monthCells = document.querySelectorAll('.s09-month-cell-full');
          monthCells.forEach(cell => {
            const onclk = cell.getAttribute('onclick') || '';
            if (onclk.includes(`'${booking.date}'`)) {
              cell.classList.add('s09-cal-day--just-updated');
              setTimeout(() => cell.classList.remove('s09-cal-day--just-updated'), 2000);
            }
          });
        }

        // ─── ALL / TABLE VIEW: flash top row ────────────────────────────
        if (activeRange === 'all' || (!activeRange && activeView === 'list')) {
          const firstRow = document.querySelector('.s09-ledger-row');
          if (firstRow) {
            const cls = isNew ? 's01-booking-row--just-added' : 's01-booking-row--just-updated';
            firstRow.classList.add(cls);
            setTimeout(() => firstRow.classList.remove(cls), 2500);
          }
        }
      }, 60);
    }
  }

  // ============================================================
  // EVENT LISTENERS (Reactive WebSocket & Live Stream Updates)
  // ============================================================
  if (typeof window !== 'undefined') {
    window.addEventListener('ez-booking-received', (e) => {
      const booking = e && e.detail ? e.detail.booking : null;
      refreshLedgerLive(booking, true);
    });

    window.addEventListener('ez-booking-updated', (e) => {
      const booking = e && e.detail ? e.detail.booking : null;
      refreshLedgerLive(booking, false);
    });

    window.addEventListener('ez-clock-changed', () => {
      const hash = window.location.hash || '';
      if (hash.includes('/shop/ledger')) {
        if (typeof MockData !== 'undefined' && MockData.getBusinessDate) {
          selectedDate = MockData.getBusinessDate();
          calendarMonth = MockData.getSimulatedNow().getMonth();
          calendarYear = MockData.getSimulatedNow().getFullYear();
        }
        render();
      }
    });

    window.addEventListener('ez-simulation-reset', () => {
      const hash = window.location.hash || '';
      if (hash.includes('/shop/ledger')) {
        if (typeof MockData !== 'undefined' && MockData.getBusinessDate) {
          selectedDate = MockData.getBusinessDate();
          calendarMonth = MockData.getSimulatedNow().getMonth();
          calendarYear = MockData.getSimulatedNow().getFullYear();
        }
        render();
      }
    });
  }

  // ============================================================
  // PUBLIC API
  // ============================================================
  return {
    render,
    resetFilters,
    slideRibbon,
    slideTimeRibbon,
    updateRibbonScrollButtons,
    setView,
    setRange,
    setShiftFilter,
    triggerDateInput,
    setDate,
    setMonth,
    selectDayView,
    focusDay,
    bookForDate,
    navigateDate,
    goToday,
    selectMonthDate,
    scrollToWeekDay,
    setStatusFilter,
    setTimeFilter,
    toggleAttentionFilter,
    setSearch,
    toggleShowAllHours,
    updateStatus,
    approveBooking,
    toggleConflictDetail,
    resolveConflict,
    openTrialEndedModal,
    closeTrialEndedModal,
    resolveTrialEndedError,
    openBookingDetail,
    openNewBookingModal,
    openUndoNoShowModal,
    openPdfModal,
    closePdfModal,
    openPdfDirect,
    sharePdf,
    manualResync,
    toggleNetwork,
    setScenario,
    resetLedgerState,
    getScenario: () => ledgerScenario,
    isOfflineMode: () => isOffline,
    simulateRealtimeBooking,
    startRealtimeSimulation,
    toggleStaleCache,
    forceResync,
    forceReconnectLiveStream,
    toggleLiveStreamDisconnect,
    getReservationById,
    claimAndRevealContactCase,
    updateContactCaseStatus,
    escalateContactCase,
    setContactStatusFilter,
    maskGuestName,
    maskPhoneNumber,
    toggleMobileSearch: () => { isMobileSearchOpen = !isMobileSearchOpen; render(); },
    toggleUtilityMenu: (e) => { if (e) e.stopPropagation(); isUtilityMenuOpen = !isUtilityMenuOpen; render(); },
    closeUtilityMenu: () => { if (isUtilityMenuOpen) { isUtilityMenuOpen = false; render(); } },
    destroy: () => {
      // Clear timers and remove transient event listeners
      if (hudScrollCleanup) {
        hudScrollCleanup();
        hudScrollCleanup = null;
      }
      isMobileSearchOpen = false;
      isUtilityMenuOpen = false;
    },
    demoStates: null // bound below
  };
})();

// Auto-close utility menu on outside click
if (typeof document !== 'undefined') {
  document.addEventListener('click', (e) => {
    if (typeof ScreenS09 !== 'undefined' && ScreenS09.closeUtilityMenu) {
      if (!e.target.closest('.s09-mobile-utility-wrap')) {
        ScreenS09.closeUtilityMenu();
      }
    }
  });
}

// Floating State Dock DevTool Configuration
const ScreenS09DemoStates = {
  screenId: 'S-09',
  title: 'Booking Ledger (S-09) States',
  subtitle: 'Simulate Live Bookings, Network State & Operational Scenarios',
  currentState: () => {
    if (typeof ScreenS09 !== 'undefined' && ScreenS09.getScenario) return ScreenS09.getScenario();
    return 'normal';
  },
  actions: [
    {
      label: 'Simulate Incoming Booking',
      icon: 'sparkles',
      primary: true,
      action: () => ScreenS09.simulateRealtimeBooking()
    },
    {
      label: 'Toggle Network (Offline / Online)',
      icon: 'refresh',
      action: () => ScreenS09.toggleNetwork()
    },
    {
      label: 'Toggle 2h Stale Cache Warning',
      icon: 'clock',
      action: () => ScreenS09.toggleStaleCache()
    },
    {
      label: 'Reset Ledger to Normal State',
      icon: 'check',
      action: () => ScreenS09.resetLedgerState()
    }
  ],
  states: [
    {
      id: 'normal',
      label: 'Normal Online Operations',
      helpMm: 'အွန်လိုင်း ပုံမှန်လည်ပတ်နေပြီး ကြိုတင်စာရင်းများ အချိန်နှင့်တပြေးညီ လက်ခံနေသည့် အခြေအနေ',
      icon: 'check',
      apply: () => ScreenS09.setScenario('normal')
    },
    {
      id: 'unchecked_in',
      label: 'Unchecked-in Warning',
      helpMm: 'လာရောက်ချိန် မိနစ် ၆၀ ကျော်လွန်သော်လည်း Check-in မဝင်သေးသည့် သတိပေးချက်',
      icon: 'clock',
      apply: () => ScreenS09.setScenario('unchecked_in')
    },
    {
      id: 'guest_pending',
      label: 'Call-back Required (Guest Booking)',
      helpMm: 'အဖွဲ့ဝင်မဟုတ်သော ဧည့်သည်စာရင်းဖြစ်၍ ဖုန်းဖြင့် အတည်ပြုရန် လိုအပ်သည့် အခြေအနေ',
      icon: 'phone',
      apply: () => ScreenS09.setScenario('guest_pending')
    },
    {
      id: 'outside_hours',
      label: 'Outside Business Hours',
      helpMm: 'ဆိုင်ဖွင့်ချိန် ပြင်ဆင်လိုက်ခြင်းကြောင့် ဖွင့်ချိန်ပြင်ပကျရောက်သွားသော ကြိုတင်စာရင်း သတိပေးချက်',
      icon: 'alertTriangle',
      apply: () => ScreenS09.setScenario('outside_hours')
    },
    {
      id: 'cache_stale',
      label: 'Stale Cache Warning (>2 Hours)',
      helpMm: 'နောက်ဆုံး စင့်ခ်လုပ်ထားချိန် ၂ နာရီကျော်လွန်၍ အချက်အလက် ဟောင်းနွမ်းနေကြောင်း သတိပေးချက်',
      icon: 'refresh',
      apply: () => ScreenS09.setScenario('cache_stale')
    },
    {
      id: 'offline',
      label: 'Offline Mode (Local Queue Simulation)',
      helpMm: 'အင်တာနက်ပြတ်တောက်နေပြီး ကြိုတင်စာရင်းများကို Local စက်တွင် ယာယီသိမ်းဆည်းထားသည့် အခြေအနေ',
      icon: 'alertTriangle',
      apply: () => ScreenS09.setScenario('offline')
    },
    {
      id: 'conflict',
      label: 'Sync Conflict Alert Scenario (409)',
      helpMm: 'တစ်ချိန်တည်း ပြင်ဆင်မိ၍ 409 အချက်အလက် ပဋိပက္ခဖြစ်ပေါ်နေသည့် အခြေအနေ',
      icon: 'shield',
      apply: () => ScreenS09.setScenario('conflict')
    },
    {
      id: 'trial_ended',
      label: 'Trial Ended Sync Failure Scenario (BD §3.15)',
      helpMm: 'အခမဲ့စမ်းသပ်ကာလ ကုန်ဆုံးသွားသဖြင့် အော့ဖ်လိုင်းစာရင်း စင့်ခ်မရတော့သည့် အခြေအနေ',
      icon: 'alertCircle',
      apply: () => ScreenS09.setScenario('trial_ended')
    },
    {
      id: 'rush',
      label: 'Peak Rush (Full Capacity & Queue)',
      helpMm: 'စားပွဲများ အပြည့်ဖြစ်နေပြီး အတည်ပြုရန် စောင့်ဆိုင်းနေသော စာရင်းများရှိသည့် အခြေအနေ',
      icon: 'zap',
      apply: () => ScreenS09.setScenario('rush')
    },
    {
      id: 'empty',
      label: 'Empty Ledger State (0 Bookings)',
      helpMm: 'ယနေ့အတွက် ကြိုတင်စာရင်း မရှိသေးသည့် အခြေအနေ',
      icon: 'calendar',
      apply: () => ScreenS09.setScenario('empty')
    },
    {
      id: 'contact_cases',
      label: 'Shop Contact Cases (Email Failed)',
      helpMm: 'Email မရှိ သို့မဟုတ် မရောက်သဖြင့် ဆိုင်မှ ဖုန်းဆက်ရမည့် အမှုစာရင်း',
      icon: 'phone',
      apply: () => ScreenS09.setScenario('contact_cases')
    },
    {
      id: 'late_sync',
      label: 'Arrived Late-Sync Reconciliation',
      helpMm: 'အင်တာနက်ပြတ်စဉ် လာရောက်ပြီးမှ နောက်ကျ စင့်ခ်လုပ်ထားသည့် ဘွတ်ကင် စစ်ဆေးရန်',
      icon: 'clock',
      apply: () => ScreenS09.setScenario('late_sync')
    },
    {
      id: 'sse_disconnected',
      label: 'SSE Live Stream Disconnected',
      helpMm: 'SSE တိုက်ရိုက်အပ်ဒိတ် ပြတ်တောက်ပြီး Snapshot ပြန်ယူရန် လိုအပ်သည့် အခြေအနေ',
      icon: 'refresh',
      apply: () => ScreenS09.setScenario('sse_disconnected')
    }
  ],
  renderDiagnostics: () => {
    const list = (typeof MockData !== 'undefined' && MockData.shopReservations) ? MockData.shopReservations : [];
    const sc = (typeof ScreenS09 !== 'undefined' && ScreenS09.getScenario) ? ScreenS09.getScenario() : 'normal';
    const total = (sc === 'empty') ? 0 : list.length;
    const confirmed = (sc === 'empty') ? 0 : list.filter(r => r.status === 'confirmed').length;
    const pending = (sc === 'empty') ? 0 : list.filter(r => r.status === 'pending').length;
    const isOff = (typeof ScreenS09 !== 'undefined' && ScreenS09.isOfflineMode) ? ScreenS09.isOfflineMode() : false;
    return `
      <div>Active Scenario: <strong>${sc.toUpperCase()}</strong></div>
      <div>Total Bookings: <strong>${total}</strong> (Confirmed: ${confirmed} · Pending: ${pending})</div>
      <div>Network: <strong style="color:${isOff ? 'var(--color-error)' : 'var(--color-on-success-container)'}">${isOff ? 'OFFLINE (Local Queue)' : 'ONLINE (WebSocket Active)'}</strong></div>
      <div>Active View: <strong>Day / Shift Timeline</strong></div>
    `;
  }
};
if (typeof window !== 'undefined') {
  ScreenS09.demoStates = ScreenS09DemoStates;
  window.ScreenS09 = ScreenS09;
  window.ScreenS09 = ScreenS09;
  window.ScreenS09DemoStates = ScreenS09DemoStates;
  window.ScreenS09DemoStates = ScreenS09DemoStates;
}

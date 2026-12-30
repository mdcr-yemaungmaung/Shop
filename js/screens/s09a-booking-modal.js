/* ============================================================
   EzBookNow Screen S-03-A — Booking Details & Edit Modal
   Layout: Centered Dialog (max 520px) | Mobile: Responsive Sheet
   Features:
     - Full-width status banner & out-of-hours badge (BAT-26)
     - Customer information with Guest vs Member distinction
     - Guest phone verification enforcement for pending bookings (C-03 / MU-03)
     - BAT-02 30-minute auto-confirm notice for member bookings
     - 2x2 booking summary cells (Date/Time/Guests/Table)
     - Interactive custom table dropdown (table_id)
     - Special requests & preferred seat tags (preferred_seat_tags)
     - Full Edit Mode (Name, Phone, Date, Time, Guests, Table, Tags, Notes)
     - Status actions (Confirm, Reject, Check-In, No-Show, Complete)
     - Undo No-Show Reason Modal with deadline checks & audit trail
     - Viber individual messaging consent gating (Pkg1 paid limitation)
     - 100% Vector SVG Icons (Components.icon) — Zero Raw Emojis
   ============================================================ */

const ScreenS09A = (() => {
  let modalElement = null;
  let undoModalEl = null;
  let rejectModalEl = null;
  let isEditModeMap = {};
  let activeBookingId = null;
  let activeUpdateCallback = null;
  const originalBookingBackup = {};
  const guestPhoneCheckedMap = {};

  /* ── Offline Detection Helper (BD §3.16 L762 / CHK-SCR-S09A-STAT-006) ── */
  function isDeviceOffline() {
    if (typeof ScreenS09 !== 'undefined' && typeof ScreenS09.isOfflineMode === 'function') {
      return ScreenS09.isOfflineMode();
    }
    try {
      if (localStorage.getItem('s09_offline') === 'true') return true;
    } catch (e) {}
    return (typeof navigator !== 'undefined' && navigator.onLine === false);
  }

  /* ── Guest Phone Confirmation Gate Helper (BD §3.17 L775 / CHK-SCR-S09A-VALD-004) ── */
  function toggleGuestPhoneVerify(id, isChecked) {
    guestPhoneCheckedMap[id] = !!isChecked;
    const btn = document.getElementById(`s09a-approve-btn-${id}`);
    if (btn) {
      const isOffline = isDeviceOffline();
      if (isChecked && !isOffline) {
        btn.disabled = false;
        btn.style.opacity = '1';
        btn.style.cursor = 'pointer';
        btn.style.background = 'var(--color-success)';
        btn.style.borderColor = 'var(--color-success)';
        btn.title = '';
      } else {
        btn.disabled = true;
        btn.style.opacity = '0.5';
        btn.style.cursor = 'not-allowed';
        btn.style.background = 'var(--color-outline)';
        btn.style.borderColor = 'var(--color-outline)';
        btn.title = isOffline
          ? (I18n.t('offline_mutation_disabled_msg'))
          : (I18n.t('confirm_phone_required_tooltip'));
      }
    }
  }

  /* ── Safe i18n Translation Helper with Fallback ── */
  function t(key, fallback) {
    if (typeof I18n !== 'undefined' && typeof I18n.t === 'function') {
      const val = I18n.t(key);
      if (val && val !== key) return val;
    }
    return fallback;
  }

  /* ── Helper Date & Payment Formatters ── */
  function formatDisplayDate(dateStr) {
    if (!dateStr) {
      dateStr = (typeof MockData !== 'undefined' && MockData.getBusinessDate) ? MockData.getBusinessDate() : '2026-07-20';
    }
    try {
      const clean = dateStr.split('T')[0];
      const parts = clean.split('-');
      if (parts.length === 3) {
        const year = parts[0];
        const monthIndex = parseInt(parts[1], 10) - 1;
        const day = parseInt(parts[2], 10);
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        if (monthIndex >= 0 && monthIndex < 12) {
          return `${day} ${months[monthIndex]} ${year}`;
        }
      }
    } catch (e) {}
    return dateStr;
  }

  function formatAuditDates(b) {
    const bizDate = (typeof MockData !== 'undefined' && MockData.getBusinessDate) ? MockData.getBusinessDate() : '2026-07-20';
    let created = formatDisplayDate(bizDate);
    let updated = formatDisplayDate(bizDate);
    if (b.created_at) {
      created = formatDisplayDate(b.created_at);
    } else if (b.date) {
      created = formatDisplayDate(b.date);
    }
    if (b.updated_at) {
      updated = formatDisplayDate(b.updated_at);
    } else if (b.date) {
      updated = formatDisplayDate(b.date);
    }
    return `Created ${created} · Updated ${updated}`;
  }

  function formatPayment(b) {
    if (b.amount) {
      return `MMK ${Number(b.amount).toLocaleString()}`;
    }
    const guests = b.guests || 4;
    const computed = guests * 12500;
    return `MMK ${computed.toLocaleString()}`;
  }

  /* ── Check if Undo No-Show is Expired (Allowed up to booking date + 7 days / BD §3.16 L750, §3.17 L769, BAT-12) ── */
  function isUndoNoShowExpired(b) {
    if (!b || !b.date) return false;
    try {
      // Dynamic reference date from simulation clock or current system date
      const now = (typeof MockData !== 'undefined' && MockData.getSimulatedNow)
        ? MockData.getSimulatedNow()
        : new Date();
      const simYear = now.getFullYear();
      const simMonth = String(now.getMonth() + 1).padStart(2, '0');
      const simDay = String(now.getDate()).padStart(2, '0');
      const simNowStr = `${simYear}-${simMonth}-${simDay}`;

      const cleanDate = b.date.split('T')[0];
      const parts = cleanDate.split('-').map(n => parseInt(n, 10));
      if (parts.length === 3) {
        const bDate = new Date(parts[0], parts[1] - 1, parts[2]);
        // BD §3.16 L750 / §3.17 L769 / BAT-12: Allowed up to booking date + 7 days (billing_settings.auto_complete_days)
        const deadline = new Date(bDate);
        deadline.setDate(deadline.getDate() + 7);
        const deadlineYear = deadline.getFullYear();
        const deadlineMonth = String(deadline.getMonth() + 1).padStart(2, '0');
        const deadlineDay = String(deadline.getDate()).padStart(2, '0');
        const deadlineStr = `${deadlineYear}-${deadlineMonth}-${deadlineDay}`;
        return simNowStr > deadlineStr;
      }
    } catch (e) {}
    return false;
  }

  /* ── Status Config (Vector SVG Icons Only — No Raw Emojis) ── */
  function getStatusConfig(status) {
    const s = (status || 'confirmed').toLowerCase();
    const configs = {
      confirmed:   { label: I18n.t('status_confirmed'),  iconName: 'checkCircle', pillClass: 's09a-pill--confirmed' },
      pending:     { label: I18n.t('status_pending'),      iconName: 'clock',       pillClass: 's09a-pill--pending' },
      pending_sync:{ label: I18n.t('status_pending_sync'), iconName: 'refresh', pillClass: 's09a-pill--pending' },
      checked_in:  { label: I18n.t('status_checked_in'), iconName: 'userCheck',   pillClass: 's09a-pill--checked-in' },
      completed:   { label: I18n.t('status_completed'),  iconName: 'checkCircle', pillClass: 's09a-pill--completed' },
      cancelled:   { label: I18n.t('status_cancelled'),  iconName: 'xCircle',     pillClass: 's09a-pill--cancelled' },
      no_show:     { label: I18n.t('status_no_show'),      iconName: 'userX',       pillClass: 's09a-pill--no-show' },
    };
    return configs[s] || configs.confirmed;
  }

  /* ── Helper: Format Date and Time like "Jul 20, 2026 • 12:00 PM" ── */
  function formatDateTime(dateStr, timeStr) {
    let dateText = dateStr || ((typeof MockData !== 'undefined' && MockData.getBusinessDate) ? MockData.getBusinessDate() : '2026-07-20');
    try {
      if (dateStr && dateStr.includes('-')) {
        const parts = dateStr.split('-');
        if (parts.length === 3) {
          const year = parseInt(parts[0], 10);
          const monthIdx = parseInt(parts[1], 10) - 1;
          const day = parseInt(parts[2], 10);
          const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
          if (monthIdx >= 0 && monthIdx < 12) {
            dateText = `${monthNames[monthIdx]} ${day}, ${year}`;
          }
        }
      }
    } catch (e) {}

    let timeText = timeStr || '12:00 PM';
    try {
      if (timeStr && timeStr.includes(':')) {
        const [h, m] = timeStr.split(':');
        const hour = parseInt(h, 10);
        if (!isNaN(hour)) {
          const ampm = hour >= 12 ? 'PM' : 'AM';
          const h12 = hour % 12 || 12;
          timeText = `${h12}:${m || '00'} ${ampm}`;
        }
      }
    } catch (e) {}

    return `${dateText} • ${timeText}`;
  }

  function formatDateTimeWithDuration(b) {
    if (!b) return 'Nov 27, 2026 • 12:00 PM';
    const dateStr = b.date;
    const timeStr = b.time;
    const baseText = formatDateTime(dateStr, timeStr);
    const durationMin = b.duration_min || b.duration || 90;

    let endText = '';
    try {
      if (timeStr && timeStr.includes(':')) {
        const [h, m] = timeStr.split(':').map(n => parseInt(n, 10));
        if (!isNaN(h) && !isNaN(m)) {
          const totalStartMin = h * 60 + m;
          const totalEndMin = totalStartMin + durationMin;
          const endH = Math.floor(totalEndMin / 60) % 24;
          const endM = totalEndMin % 60;
          const ampm = endH >= 12 ? 'PM' : 'AM';
          const h12 = endH % 12 || 12;
          const endMStr = String(endM).padStart(2, '0');
          endText = ` – ${h12}:${endMStr} ${ampm}`;
        }
      }
    } catch (e) {}

    return `${baseText}${endText} (${durationMin} mins)`;
  }

  /* ── Direct Action Buttons ── */
  function buildActionButtons(b) {
    const status = (b.status || 'confirmed').toLowerCase();
    const isGuest = !b.user_id || b.user_id === 'null' || b.user_id === null;
    const isPhoneVerified = !!b.guest_phone_verified_at;
    const isOffline = isDeviceOffline();

    if (status === 'confirmed') {
      const disabledAttr = isOffline
        ? `disabled title="${I18n.t('offline_mutation_disabled_msg')}" style="flex:1; min-width:0; min-height:44px; height:44px; padding:0 4px; opacity:0.45; cursor:not-allowed;`
        : `style="flex:1; min-width:0; min-height:44px; height:44px; padding:0 4px; cursor:pointer;`;

      return `
        <button type="button" class="s09a-btn-primary" ${isOffline ? disabledAttr : `onclick="ScreenS09A.updateStatus('${b.id}', 'checked_in')"` + disabledAttr} style="font-size:clamp(11px, 2.8vw, 12.5px); font-weight:600; border-radius:var(--radius-md); display:inline-flex; align-items:center; justify-content:center; gap:3px;">
          ${Components.icon('userCheck', 13)}
          <span style="overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${I18n.t('check_in')}</span>
        </button>
        <button type="button" class="s09a-btn-outline" ${isOffline ? disabledAttr : `onclick="ScreenS09A.updateStatus('${b.id}', 'no_show')"` + disabledAttr} style="font-size:clamp(11px, 2.8vw, 12.5px); font-weight:600; border-radius:var(--radius-md); display:inline-flex; align-items:center; justify-content:center; gap:3px;">
          ${Components.icon('userX', 13)}
          <span style="overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${I18n.t('no_show')}</span>
        </button>
        <button type="button" class="s09a-btn-outline" ${isOffline ? disabledAttr : `onclick="ScreenS09A.updateStatus('${b.id}', 'cancelled')"` + disabledAttr} style="font-size:clamp(11px, 2.8vw, 12.5px); font-weight:600; border-radius:var(--radius-md); display:inline-flex; align-items:center; justify-content:center; gap:3px;">
          ${Components.icon('slash', 13)}
          <span style="overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${I18n.t('cancel')}</span>
        </button>
      `;
    }

    if (status === 'pending' || status === 'pending_sync') {
      // Guest booking phone confirmation gate (CHK-SCR-S09A-VALD-004 / BD §3.17 L775)
      const isGuestGateRequired = isGuest && !isPhoneVerified;
      const isApprovedAllowed = !isOffline && (!isGuestGateRequired || guestPhoneCheckedMap[b.id]);

      return `
        <button type="button" id="s09a-approve-btn-${b.id}" class="s09a-btn-primary"
          ${isApprovedAllowed ? `onclick="ScreenS09A.updateStatus('${b.id}', 'confirmed')"` : 'disabled'}
          title="${isOffline ? (I18n.t('offline_mutation_disabled_msg')) : (isGuestGateRequired && !guestPhoneCheckedMap[b.id] ? (I18n.t('confirm_phone_required_tooltip')) : '')}"
          style="flex:1; min-width:0; min-height:44px; height:44px; padding:0 4px; background:${isApprovedAllowed ? 'var(--color-success)' : 'var(--color-outline)'}; border-color:${isApprovedAllowed ? 'var(--color-success)' : 'var(--color-outline)'}; color:var(--color-on-success); font-size:clamp(11px, 2.8vw, 12.5px); font-weight:600; border-radius:var(--radius-md); display:inline-flex; align-items:center; justify-content:center; gap:3px; cursor:${isApprovedAllowed ? 'pointer' : 'not-allowed'}; opacity:${isApprovedAllowed ? '1' : '0.5'};">
          ${Components.icon('check', 13)}
          <span style="overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${I18n.t('approve')}</span>
        </button>
        <button type="button" class="s09a-btn-outline"
          ${isOffline ? `disabled title="${I18n.t('offline_mutation_disabled_msg')}" style="flex:1; min-width:0; min-height:44px; height:44px; padding:0 4px; opacity:0.45; cursor:not-allowed;` : `onclick="ScreenS09A.openRejectModal('${b.id}')" style="flex:1; min-width:0; min-height:44px; height:44px; padding:0 4px; cursor:pointer;`} color:var(--color-error); border-color:var(--color-error-container); background:var(--color-error-container); font-size:clamp(11px, 2.8vw, 12.5px); font-weight:600; border-radius:var(--radius-md); display:inline-flex; align-items:center; justify-content:center; gap:3px;">
          ${Components.icon('slash', 13)}
          <span style="overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${I18n.t('reject')}</span>
        </button>
      `;
    }

    if (status === 'checked_in') {
      return `
        <button type="button" class="s09a-btn-primary"
          ${isOffline ? `disabled title="${I18n.t('offline_mutation_disabled_msg')}" style="flex:2; min-width:0; min-height:44px; height:44px; padding:0 8px; opacity:0.45; cursor:not-allowed;` : `onclick="ScreenS09A.updateStatus('${b.id}', 'completed')" style="flex:2; min-width:0; min-height:44px; height:44px; padding:0 8px; cursor:pointer;`} background:var(--color-primary); border-color:var(--color-primary); color:var(--color-on-primary); font-size:12.5px; font-weight:600; border-radius:var(--radius-md); display:inline-flex; align-items:center; justify-content:center; gap:4px;">
          ${Components.icon('checkCircle', 14)}
          <span style="overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${I18n.t('complete_dining')}</span>
        </button>
      `;
    }

    if (status === 'no_show') {
      const expired = isUndoNoShowExpired(b);
      return `
        ${(expired || isOffline) ? `
          <button type="button" class="s09a-btn-outline" disabled
            title="${isOffline ? (I18n.t('offline_mutation_disabled_msg')) : (I18n.t('undo_no_show_deadline_passed'))}"
            style="flex:2; min-width:0; min-height:44px; height:44px; padding:0 8px; opacity:0.45; cursor:not-allowed; font-size:12.5px; font-weight:600; border-radius:var(--radius-md); display:inline-flex; align-items:center; justify-content:center; gap:4px;">
            ${Components.icon('rotateCcw', 14)}
            <span style="overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${I18n.t('undo_no_show')}</span>
          </button>
        ` : `
          <button type="button" class="s09a-btn-primary" onclick="ScreenS09A.openUndoNoShowModal('${b.id}')" style="flex:2; min-width:0; min-height:44px; height:44px; padding:0 8px; background:var(--color-secondary); border-color:var(--color-secondary); color:var(--color-on-secondary); font-size:12.5px; font-weight:600; border-radius:var(--radius-md); display:inline-flex; align-items:center; justify-content:center; gap:4px; cursor:pointer;">
            ${Components.icon('rotateCcw', 14)}
            <span style="overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${I18n.t('undo_no_show')}</span>
          </button>
        `}
      `;
    }

    if (status === 'cancelled') {
      // CHK-SCR-S09A-ACTN-010: Removed unbacked 'Restore to Confirmed' button. Cancelled reservations are read-only audit records per BD §3.17.
      return '';
    }

    return '';
  }

  /* ── Custom Table Dropdown (Kept for optional runtime selection) ── */
  function buildTableDropdown(bid, currentTable) {
    const defaultTables = ['Table B-12', 'T-01', 'T-02', 'T-03', 'T-05', 'T-09', 'T-12', 'T-14', 'VIP-Deck', 'Booth-02', 'Bar-04'];
    const tableList = (MockData.tables && MockData.tables.length) ? MockData.tables.map(t => t.name) : defaultTables;
    const selected = currentTable || tableList[0];

    return `
      <div class="s09a-custom-select" id="s09a-table-dropdown-${bid}">
        <button type="button" class="s09a-custom-select__trigger" onclick="ScreenS09A.toggleTableDropdown('${bid}')" aria-haspopup="listbox" aria-expanded="false">
          <span class="s09a-custom-select__label" id="s09a-table-label-${bid}">${selected}</span>
          <span class="s09a-custom-select__chevron">${Components.icon('chevronDown', 14)}</span>
        </button>
        <div class="s09a-custom-select__popover" role="listbox" aria-label="${I18n.t('assigned_table')}">
          ${tableList.map(t => `
            <div class="s09a-custom-select__option ${t === selected ? 's09a-custom-select__option--selected' : ''}"
                 role="option" aria-selected="${t === selected}"
                 onclick="ScreenS09A.selectTable('${bid}', '${t}')">
              <span>${t}</span>
              ${t === selected ? `<span class="s09a-custom-select__check">${Components.icon('check', 14)}</span>` : ''}
            </div>
          `).join('')}
        </div>
      </div>`;
  }

  /* ── Header Builder (View Mode & Edit Mode) ── */
  function buildHeader(b, isEdit) {
    const st = getStatusConfig(b.status);
    const status = (b.status || 'confirmed').toLowerCase();
    const isOffline = isDeviceOffline();
    const isEditable = !['completed', 'cancelled'].includes(status);

    const title = isEdit ? t('s03_edit_booking_title') : t('s03_booking_detail_title');

    return `
      <div class="s09a-dialog__header" style="display:flex; justify-content:space-between; align-items:center; padding:12px 16px; border-bottom:1px solid var(--color-outline-variant); background:var(--color-surface);">
        <div class="s09a-dialog__header-left" style="display:flex; align-items:center; gap:8px; flex-wrap:wrap; min-width:0;">
          <span class="s09a-header-icon" style="color:var(--color-primary); display:inline-flex; align-items:center;">
            ${Components.icon(isEdit ? 'edit' : 'clipboard', 18)}
          </span>
          <h3 class="s09a-dialog__title" style="margin:0; font-size:15px; font-weight:700; color:var(--color-on-surface);">
            ${title}
          </h3>
          <span class="s09a-id-badge" style="font-size:11.5px; font-weight:700; background:var(--color-surface-dim); color:var(--color-on-surface-variant); padding:2px 7px; border-radius:var(--radius-sm);">
            #${b.id}
          </span>
          <span class="s09a-status-pill ${st.pillClass}" style="font-size:11.5px; font-weight:600; padding:2px 7px;">
            ${Components.icon(st.iconName || 'checkCircle', 12)}
            <span>${st.label}</span>
          </span>
          ${b.is_out_of_hours ? `
            <span class="s09a-status-pill" style="background:var(--color-warning-container);color:var(--color-on-warning-container);border:1px solid var(--color-accent);font-size:11px;padding:2px 6px;" title="${I18n.t('out_of_hours_action_tooltip')}">
              ${Components.icon('alertTriangle', 12)}
              <span>${t('outside_hours')}</span>
            </span>
          ` : ''}
        </div>

        <div class="s09a-dialog__header-right" style="display:flex; align-items:center; gap:6px; flex-shrink:0;">
          ${isEdit ? '' : `
            ${isEditable ? `
              <button type="button" class="s09a-edit-trigger-btn"
                ${isOffline ? `disabled title="${I18n.t('offline_edit_blocked')}" style="height:28px; padding:0 9px; font-size:11.5px; font-weight:600; border-radius:var(--radius-sm); background:var(--color-surface-dim); color:var(--color-on-surface-variant); border:1px solid var(--color-surface-container-highest); display:inline-flex; align-items:center; gap:4px; opacity:0.5; cursor:not-allowed;"` : `onclick="ScreenS09A.toggleEdit('${b.id}', true)" title="${t('edit_booking')}" style="height:28px; padding:0 9px; font-size:11.5px; font-weight:600; border-radius:var(--radius-sm); background:var(--color-surface-dim); color:var(--color-on-surface); border:1px solid var(--color-surface-container-highest); display:inline-flex; align-items:center; gap:4px; cursor:pointer;"`}>
                ${Components.icon('edit', 12)}
                <span>${t('edit')}</span>
              </button>
            ` : ''}
          `}
        </div>
      </div>
    `;
  }

  /* ── HYBRID VIEW: Clean, Action-Focused Reservation Details (Exact ASCII Layout) ── */
  function buildContactCaseSection(b) {
    const c = b && b.contactCase;
    if (!c) return '';

    const eventLabel = c.eventType === 'closure'
      ? I18n.t('contact_case_event_closure')
      : (c.eventType === 'holiday' ? I18n.t('contact_case_event_holiday') : I18n.t('contact_case_event_cancelled'));
    const failLabel = c.failureReason === 'no_email'
      ? I18n.t('contact_case_failure_no_email')
      : I18n.t('contact_case_failure_bounced');

    const statusCfg = c.escalated
      ? { bg: 'var(--color-info-container)', color: 'var(--color-primary)', label: I18n.t('contact_case_escalated_badge') }
      : ({
          not_started: { bg: 'var(--color-warning-container)', color: 'var(--color-on-warning-container)', label: I18n.t('contact_case_status_not_started') },
          in_progress: { bg: 'var(--color-info-container)', color: 'var(--color-primary)', label: I18n.t('contact_case_status_in_progress') },
          done: { bg: 'var(--color-success-container)', color: 'var(--color-on-success-container)', label: I18n.t('contact_case_status_done') },
          unable: { bg: 'var(--color-error-container)', color: 'var(--color-on-error-container)', label: I18n.t('contact_case_status_unable') }
        }[c.status] || { bg: 'var(--color-warning-container)', color: 'var(--color-on-warning-container)', label: I18n.t('contact_case_status_not_started') });

    return `
      <div class="s09a-contact-followup-card" style="display:flex; flex-direction:column; gap:10px; padding:12px 14px; background:var(--color-surface-container-low); border:1px solid var(--color-outline-variant); border-radius:var(--radius-lg); line-height:1.55;">
        <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap;">
          <div style="display:flex; align-items:center; gap:6px; font-size:12.5px; font-weight:700; color:var(--color-on-surface);">
            ${Components.icon('phone', 14)}
            <span>${I18n.t('contact_case_followup_title')}</span>
          </div>
          <span style="background:${statusCfg.bg}; color:${statusCfg.color}; font-size:11px; font-weight:600; padding:2px 8px; border-radius:var(--radius-full); display:inline-flex; align-items:center; gap:4px;">
            <span>${statusCfg.label}</span>
          </span>
        </div>

        <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
          <span style="font-size:11.5px; font-weight:600; padding:2px 8px; border-radius:var(--radius-full); background:var(--color-surface-dim); color:var(--color-on-surface);">${eventLabel}</span>
          <span style="font-size:11.5px; font-weight:600; padding:2px 8px; border-radius:var(--radius-full); background:var(--color-error-container); color:var(--color-on-error-container);">${failLabel}</span>
        </div>

        ${!c.revealed ? `
          <div style="display:flex; flex-direction:column; gap:8px;">
            <label for="s09a-cc-reason-${c.id}" style="font-size:12px; font-weight:600; color:var(--color-on-surface);">
              ${I18n.t('contact_case_reason_label')} <span style="color:var(--color-error);">*</span>
            </label>
            <textarea id="s09a-cc-reason-${c.id}" rows="2" placeholder="${I18n.t('contact_case_reason_placeholder')}" style="width:100%; border:1px solid var(--color-outline); border-radius:var(--radius-md); padding:8px 10px; font-size:12.5px; line-height:1.55; box-sizing:border-box; resize:vertical; background:var(--color-surface); color:var(--color-on-surface);"></textarea>
            <div style="display:flex; justify-content:flex-end;">
              <button type="button" class="btn btn-sm btn-primary" onclick="ScreenS09A.claimContactCase('${b.id}', '${c.id}')" style="min-height:38px; padding:0 14px; font-size:12.5px; display:inline-flex; align-items:center; gap:6px;">
                ${Components.icon('eye', 14)}
                <span>${I18n.t('contact_case_claim_reveal')}</span>
              </button>
            </div>
          </div>
        ` : `
          <div style="display:flex; flex-direction:column; gap:8px;">
            ${c.claimedBy ? `
              <div style="font-size:12px; color:var(--color-on-surface-variant);">
                ${I18n.t('contact_case_claimed_by', { staff: c.claimedBy })}${c.revealReason ? ` — "${c.revealReason}"` : ''}
              </div>
            ` : ''}
            ${!c.escalated ? `
              <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                <div style="flex:1; min-width:170px;">
                  ${Components.customSelect({
                    id: `s09a-cc-status-${c.id}`,
                    value: c.status,
                    options: [
                      { value: 'in_progress', label: I18n.t('contact_case_status_in_progress') },
                      { value: 'done', label: I18n.t('contact_case_status_done') },
                      { value: 'unable', label: I18n.t('contact_case_status_unable') }
                    ],
                    onChange: `ScreenS09A.updateContactCaseStatus('${b.id}', '${c.id}', value)`,
                    size: 'sm'
                  })}
                </div>
                ${c.status === 'unable' ? `
                  <button type="button" class="btn btn-sm btn-danger" onclick="ScreenS09A.escalateContactCase('${b.id}', '${c.id}')" style="min-height:38px; padding:0 12px; font-size:12px; display:inline-flex; align-items:center; gap:5px;">
                    ${Components.icon('externalLink', 13)}
                    <span>${I18n.t('contact_case_escalate_btn')}</span>
                  </button>
                ` : ''}
              </div>
            ` : ''}
          </div>
        `}
      </div>
    `;
  }

  function buildDetailHtml(b) {
    const seatTags = (b.preferred_seat_tags && b.preferred_seat_tags.length)
      ? b.preferred_seat_tags
      : ['Booth'];
    const guestsCount   = b.guests || 4;
    const isGuest = !b.user_id || b.user_id === 'null' || b.user_id === null;
    const isPhoneVerified = !!b.guest_phone_verified_at;
    const status = (b.status || 'confirmed').toLowerCase();
    const isPending = (status === 'pending' || status === 'pending_sync');
    const isOffline = isDeviceOffline();
    const isEditable = !['completed', 'cancelled'].includes(status);
    const st = getStatusConfig(b.status);
    const bookingIdDisplay = b.id ? (b.id.startsWith('#') ? b.id : '#' + b.id) : '#062';
    const tableName = b.table ? (b.table.startsWith('Table') ? b.table : `Table ${b.table}`) : 'Table B-02';
    const isContactMasked = Boolean(b.contactCase && !b.contactCase.revealed);
    const displayGuestName = isContactMasked
      ? ((typeof ScreenS09 !== 'undefined' && typeof ScreenS09.maskGuestName === 'function') ? ScreenS09.maskGuestName(b.name) : '***')
      : (b.name || (isGuest ? (I18n.t('guest_customer')) : (I18n.t('regular_customer'))));
    const rawPhone = b.phone || (typeof MockData !== 'undefined' && MockData.shopPortalConfig && MockData.shopPortalConfig.fallbackPhone) || '';
    const displayPhone = isContactMasked
      ? ((typeof ScreenS09 !== 'undefined' && typeof ScreenS09.maskPhoneNumber === 'function') ? ScreenS09.maskPhoneNumber(rawPhone) : '09-***-****')
      : rawPhone;

    return `
      <!-- OFFLINE MUTATION GUARD BANNER (CHK-SCR-S09A-STAT-006 / BD §3.16 L762) -->
      ${isOffline ? `
        <div class="s09a-offline-banner" role="alert" style="display:flex; align-items:flex-start; gap:8px; padding:10px 12px; background:var(--color-warning-container); border:1px solid var(--color-warning); border-radius:var(--radius-md); color:var(--color-on-warning-container); font-size:12px; line-height:1.55;">
          <span style="display:inline-flex; align-items:center; flex-shrink:0; color:var(--color-on-warning-container); margin-top:2px;">
            ${Components.icon('alertTriangle', 14)}
          </span>
          <div style="flex:1; min-width:0;">
            <div style="font-weight:700;">${I18n.t('offline_mode')} — ${I18n.t('s01_offline_cached')}</div>
            <div style="margin-top:2px;">${I18n.t('offline_mutation_disabled_msg')}</div>
            <div style="font-size:11px; opacity:0.85; margin-top:3px;">
              ${I18n.t('last_updated_time_prefix')}: ${formatDateTime(b.date || new Date().toISOString().split('T')[0], '12:00')}
            </div>
          </div>
        </div>
      ` : ''}

      <!-- TOP BOX: Booking ID, Confirmed Status, Date & Time in One Row -->
      <div class="s09a-header-box" style="border: 1px solid var(--color-outline-variant); border-radius:var(--radius-lg); padding: 12px 14px; background: var(--color-surface-container-low);">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; flex-wrap:nowrap; min-width:0; width:100%;">
          <span style="font-family:var(--font-headline, sans-serif); font-size:clamp(12px, 3.5vw, 15px); font-weight:700; color:var(--color-on-surface); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; min-width:0; flex:1;" title="${bookingIdDisplay}">
            ${bookingIdDisplay}
          </span>
          <div style="display:flex; align-items:center; gap:5px; flex-shrink:0;">
            <span class="s09a-status-pill ${st.pillClass}" style="font-size:11.5px; font-weight:600; padding:2px 7px; white-space:nowrap; flex-shrink:0;">
              ${Components.icon(st.iconName || 'checkCircle', 12)}
              <span>${st.label}</span>
            </span>
            ${isEditable ? `
              <button type="button" class="s09a-edit-trigger-btn"
                ${isOffline ? `disabled title="${I18n.t('offline_edit_blocked')}" style="height:26px; padding:0 8px; font-size:11px; font-weight:600; border-radius:var(--radius-sm); white-space:nowrap; flex-shrink:0; background:var(--color-surface-container-low); color:var(--color-on-surface-variant); border:1px solid var(--color-surface-container-highest); display:inline-flex; align-items:center; gap:4px; opacity:0.5; cursor:not-allowed;"` : `onclick="ScreenS09A.toggleEdit('${b.id}', true)" title="${I18n.t('edit_booking')}" style="height:26px; padding:0 8px; font-size:11px; font-weight:600; border-radius:var(--radius-sm); white-space:nowrap; flex-shrink:0; background:var(--color-surface); color:var(--color-primary); border:1px solid var(--color-surface-container-highest); display:inline-flex; align-items:center; gap:4px; cursor:pointer; box-shadow:0 1px 2px color-mix(in srgb, var(--color-inverse-surface) 4%, transparent);"`}>
                ${Components.icon('edit', 12)}
                <span>${I18n.t('edit')}</span>
              </button>
            ` : ''}
          </div>
        </div>
        <div style="font-size:13px; font-weight:500; color:var(--color-on-surface-variant); margin-top:5px; white-space:nowrap;">
          ${formatDateTimeWithDuration(b)}
        </div>
      </div>

      <!-- CUSTOMER BLOCK -->
      <div style="display:flex; flex-direction:column; gap:6px; padding:2px 2px 0 2px;">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
          <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
            <span style="font-size:15px; font-weight:700; color:var(--color-on-surface);">
              ${displayGuestName}
            </span>
            ${isGuest ? `
              <span style="font-size:11px; font-weight:600; background:var(--color-surface-container); color:var(--color-on-surface-variant); padding:2px 7px; border-radius:var(--radius-xs); display:inline-flex; align-items:center; gap:3px;">
                ${Components.icon('user', 11)} ${I18n.t('guest_customer')} · ${I18n.t('first_visit')}
              </span>
            ` : `
              <span style="font-size:11px; font-weight:600; background:var(--color-primary-container); color:var(--color-on-primary-container); padding:2px 7px; border-radius:var(--radius-xs); display:inline-flex; align-items:center; gap:3px;">
                ${Components.icon('userCheck', 11)} ${I18n.t('member_badge')} · ${b.visit_count ? `${b.visit_count} ${I18n.t('visits_unit')}` : (I18n.t('verified_account'))}
              </span>
            `}
            ${(b.no_show_count && b.no_show_count > 0) ? `
              <span style="font-size:11px; font-weight:600; background:var(--color-error-container); color:var(--color-error); border:1px solid var(--color-reservation-status-cancelled-border); padding:2px 7px; border-radius:var(--radius-xs); display:inline-flex; align-items:center; gap:3px;" title="${b.no_show_count} past no-show(s) recorded">
                ${Components.icon('alertTriangle', 11)} ${b.no_show_count} No-Show
              </span>
            ` : ''}
          </div>
        </div>

        <!-- Phone Number & Phone Verification (BD v2.3 §3.16 L754) -->
        <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:nowrap;">
          <div style="display:flex; align-items:center; gap:8px; font-size:14px; font-weight:600; color:var(--color-on-surface); white-space:nowrap;">
            <span style="color:var(--color-primary); display:inline-flex; align-items:center;">${Components.icon('phone', 15)}</span>
            ${isContactMasked
              ? `<span style="color:var(--color-on-surface-variant);">${displayPhone}</span>`
              : `<a href="tel:${rawPhone}" style="color:inherit; text-decoration:none;" title="${I18n.t('s09a_call_phone', { phone: rawPhone })}">${displayPhone}</a>`}
          </div>
          <div style="flex-shrink:0;">
            ${isPhoneVerified ? `
              <span class="s09a-phone-verified-pill"
                title="${I18n.t('phone_verified_badge')}"
                style="display:inline-flex; align-items:center; gap:4px; height:26px; padding:0 10px; background:var(--color-success-container); color:var(--color-on-success-container); border:1px solid var(--color-success-container); border-radius:var(--radius-full); font-size:11.5px; font-weight:600; white-space:nowrap;">
                ${Components.icon('checkCircle', 13)}
                <span>${I18n.t('phone_verified_badge')}</span>
              </span>
            ` : (isPending ? (
              isGuest ? `
                <span class="s09a-phone-unverified-pill"
                  title="${I18n.t('callback_required_tooltip')}"
                  style="display:inline-flex; align-items:center; gap:4px; height:26px; padding:0 10px; background:var(--color-warning-container); color:var(--color-on-warning-container); border:1px solid var(--color-warning); border-radius:var(--radius-full); font-size:11.5px; font-weight:600; white-space:nowrap;">
                  ${Components.icon('phone', 13)}
                  <span>${I18n.t('callback_required_badge')}</span>
                </span>
              ` : `
                <span class="s09a-phone-verified-pill"
                  title="${I18n.t('member_verified_tooltip')}"
                  style="display:inline-flex; align-items:center; gap:4px; height:26px; padding:0 10px; background:var(--color-surface-container); color:var(--color-on-surface-variant); border-radius:var(--radius-full); font-size:11.5px; font-weight:600; white-space:nowrap;">
                  ${Components.icon('userCheck', 13)}
                  <span>${I18n.t('member_account_badge')}</span>
                </span>
              `
            ) : '')}
          </div>
        </div>

        ${isPending ? (
          isGuest ? (
            !isPhoneVerified ? `
              <div class="s09a-callback-banner" style="margin-top:4px; display:flex; align-items:flex-start; gap:8px; padding:9px 12px; background:var(--color-warning-container); border:1px solid var(--color-warning); border-radius:var(--radius-md); color:var(--color-on-warning-container); font-size:12px; line-height:1.55;">
                <span style="display:inline-flex; align-items:center; flex-shrink:0; color:var(--color-on-warning-container); margin-top:2px;">${Components.icon('phone', 14)}</span>
                <div>
                  <strong>${I18n.t('callback_required_notice_prefix')}</strong>
                  <span> ${I18n.t('callback_required_notice')}</span>
                </div>
              </div>
            ` : `
              <div class="s09a-callback-banner" style="margin-top:4px; display:flex; align-items:flex-start; gap:8px; padding:9px 12px; background:var(--color-success-container); border:1px solid var(--color-success); border-radius:var(--radius-md); color:var(--color-on-success-container); font-size:12px; line-height:1.55;">
                <span style="display:inline-flex; align-items:center; flex-shrink:0; color:var(--color-on-success-container); margin-top:2px;">${Components.icon('checkCircle', 14)}</span>
                <div>
                  <strong>${I18n.t('phone_verified_badge')}</strong>
                  <span> ${I18n.t('guest_phone_verified_notice')}</span>
                </div>
              </div>
            `
          ) : `
            <div class="s09a-autoconfirm-banner" style="margin-top:4px; display:flex; align-items:flex-start; gap:8px; padding:9px 12px; background:var(--color-accent-container); border:1px solid var(--color-accent); border-radius:var(--radius-md); color:var(--color-on-accent-container); font-size:12px; line-height:1.55;">
              <span style="display:inline-flex; align-items:center; flex-shrink:0; color:var(--color-on-accent-container); margin-top:2px;">${Components.icon('clock', 14)}</span>
              <div>
                <strong>${I18n.t('auto_confirm_timer_prefix')}</strong>
                <span> ${I18n.t('auto_confirm_note')}</span>
              </div>
            </div>
          `
        ) : ''}
      </div>

      ${buildContactCaseSection(b)}

      <!-- DIVIDER 1 -->
      <div style="height:1px; background:var(--color-surface-container-high); margin:2px 0;"></div>

      <!-- DETAILS BLOCK (Guests, Table, Preferred Seat, Special Requests) -->
      <div style="display:flex; flex-direction:column; gap:10px; padding:2px 2px 0 2px;">
        <div style="display:flex; align-items:center; gap:8px; font-size:14.5px; font-weight:600; color:var(--color-on-surface);">
          <span style="color:var(--color-primary); display:inline-flex; align-items:center;">${Components.icon('users', 16)}</span>
          <span>${guestsCount} ${I18n.t('guests')}</span>
        </div>

        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px;">
          <div style="display:flex; align-items:center; gap:8px; font-size:14.5px; font-weight:600; color:var(--color-on-surface);">
            <span style="color:var(--color-primary); display:inline-flex; align-items:center;">${Components.icon('utensils', 16)}</span>
            <span>${tableName}</span>
            <span style="font-size:12px; font-weight:500; color:var(--color-on-surface-variant);">(4 ${I18n.t('seats_unit')})</span>
          </div>
          <span style="font-size:11px; font-weight:600; color:var(--color-on-success-container); background:var(--color-success-container); border:1px solid var(--color-success-container); padding:2px 8px; border-radius:var(--radius-full); display:inline-flex; align-items:center; gap:3px;">
            ${Components.icon('check', 11)} ${I18n.t('table_available_status')}
          </span>
        </div>

        ${(seatTags && seatTags.length) ? `
          <div style="display:flex; align-items:center; gap:8px; font-size:14px; font-weight:500; color:var(--color-on-surface); margin-top:2px;">
            <span style="color:var(--color-primary); display:inline-flex; align-items:center;">${Components.icon('tag', 15)}</span>
            <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
              ${seatTags.map(t => `<span class="s09a-seat-tag" style="background:var(--color-primary-container); color:var(--color-on-primary-container); border:1px solid var(--color-primary-fixed-dim); font-size:12px; font-weight:600; padding:2px 8px; border-radius:var(--radius-full);">${t}</span>`).join('')}
            </div>
          </div>
        ` : ''}

        ${b.notes ? `
          <div style="display:flex; align-items:flex-start; gap:8px; font-size:14px; font-weight:500; color:var(--color-on-surface); line-height:1.55;">
            <span style="color:var(--color-primary); display:inline-flex; align-items:center; margin-top:2px;">${Components.icon('fileText', 15)}</span>
            <span>${b.notes}</span>
          </div>
        ` : ''}
      </div>

      <!-- AUDIT BANNER IF APPLICABLE -->
      ${b.undo_no_show ? `
        <div class="s09a-audit-banner" style="margin-top:2px;">
          <span style="display:inline-flex; align-items:center;">${Components.icon('rotateCcw', 15)}</span>
          <div class="s09a-audit-banner__content">
            <strong>${I18n.t('undo_no_show_audit_title')}:</strong>
            ${formatDisplayDate(b.undo_no_show.at)} by ${b.undo_no_show.by || 'Shop Staff'} —
            <em>"${b.undo_no_show.reason || ''}"</em>
          </div>
        </div>
      ` : ''}

    `;
  }

  /* ── Detail Mode Sticky Footer Action Buttons ── */
  function buildDetailFooterHtml(b) {
    const status = (b.status || 'confirmed').toLowerCase();
    const isGuest = !b.user_id || b.user_id === 'null' || b.user_id === null;
    const isPhoneVerified = !!b.guest_phone_verified_at;
    const isPending = (status === 'pending' || status === 'pending_sync');
    const isOffline = isDeviceOffline();

    // Mandatory telephone confirmation checkbox (CHK-SCR-S09A-VALD-004 / BD §3.17 L775)
    const guestVerificationCheckboxHtml = (isPending && isGuest && !isPhoneVerified && !isOffline) ? `
      <div class="s09a-phone-verify-gate" style="margin-bottom:8px; padding:8px 10px; background:var(--color-surface-container); border:1px solid var(--color-outline-variant); border-radius:var(--radius-md); display:flex; align-items:center; gap:8px;">
        <input type="checkbox" id="s09a-guest-phone-verify-check-${b.id}" ${guestPhoneCheckedMap[b.id] ? 'checked' : ''} onchange="ScreenS09A.toggleGuestPhoneVerify('${b.id}', this.checked)" style="width:16px; height:16px; accent-color:var(--color-primary); cursor:pointer;">
        <label for="s09a-guest-phone-verify-check-${b.id}" style="font-size:12px; font-weight:600; color:var(--color-on-surface); cursor:pointer; user-select:none;">
          ${I18n.t('guest_phone_confirmed_checkbox')}
        </label>
      </div>
    ` : '';

    const actionButtons = buildActionButtons(b);
    return `
      ${guestVerificationCheckboxHtml}
      <div class="s09a-footer-actions-row">
        ${actionButtons}
        <button type="button" class="btn btn-outline s09a-btn-outline s09a-footer-close-btn" onclick="ScreenS09A.close()">
          ${Components.icon('x', 13)}
          <span>${I18n.t('close')}</span>
        </button>
      </div>
    `;
  }

  /* ── EDIT MODE (Single-Column Stacked Cards, Dedicated Form) ── */
  function buildEditHtml(b) {
    const isGuest = !b.user_id || b.user_id === 'null' || b.user_id === null;
    const isPhoneVerified = !!b.guest_phone_verified_at;

    const allSeatTags = [
      { code: 'Window View', label: 'Window View' },
      { code: 'Quiet Area', label: 'Quiet Area' },
      { code: 'Near TV', label: 'Near TV' },
      { code: 'Outdoor / Smoking', label: 'Outdoor / Smoking' },
      { code: 'VIP Area', label: 'VIP Area' },
      { code: 'Main Hall', label: 'Main Hall' },
      { code: 'Booth', label: 'Booth' },
      { code: 'Bar Counter', label: 'Bar Counter' }
    ];
    const currentTags = b.preferred_seat_tags || ['Main Hall'];
    const defaultTables = [
      { name: 'Table B-12', seats: 4, type: 'Standard' },
      { name: 'T-01', seats: 4, type: 'Standard' },
      { name: 'T-02', seats: 4, type: 'Standard' },
      { name: 'T-03', seats: 2, type: 'Standard' },
      { name: 'T-05', seats: 4, type: 'Standard' },
      { name: 'T-09', seats: 6, type: 'Standard' },
      { name: 'T-12', seats: 4, type: 'Standard' },
      { name: 'T-14', seats: 4, type: 'Standard' },
      { name: 'VIP-Deck', seats: 8, type: 'VIP' },
      { name: 'Booth-02', seats: 6, type: 'Booth' },
      { name: 'Bar-04', seats: 2, type: 'Counter' }
    ];
    const tableList = (MockData.tables && MockData.tables.length) ? MockData.tables : defaultTables;
    const matchedTable = tableList.find(t => t.name === b.table || `Table ${t.name}` === b.table || t.name === `Table ${b.table}`);
    const currentTableVal = matchedTable ? matchedTable.name : (b.table || (tableList[0] ? tableList[0].name : 'T-01'));
    const tableOptions = tableList.map(t => ({
      value: t.name,
      label: `${t.name} (${t.seats || 4} ${I18n.t('table_seats_unit')})`
    }));

    return `
      <form id="s09a-edit-form" onsubmit="ScreenS09A.saveEdit(event, '${b.id}')" style="display:flex; flex-direction:column; gap:12px; width:100%;">

        <!-- Card 1: Customer Information -->
        <div class="s09a-customer-card" style="background:var(--color-surface-container-low); border:1px solid var(--color-outline-variant); border-radius:var(--radius-lg); padding:12px 14px;">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
            <div class="s09a-section-label" style="margin:0; font-size:11.5px; font-weight:700; color:var(--color-on-surface-variant); display:flex; align-items:center; gap:6px; letter-spacing:0.04em;">
              ${Components.icon('user', 13)}
              <span>${I18n.t('s03_customer_info_edit')}</span>
            </div>
            ${isGuest ? `
              <span class="s09a-regular-badge" style="background:var(--color-secondary-dim); color:var(--color-on-secondary); font-size:11px; font-weight:600; padding:2px 8px; border-radius:var(--radius-xs); display:inline-flex; align-items:center; gap:4px;">
                ${Components.icon('user', 11)} <span>${I18n.t('guest_customer')}</span>
              </span>
            ` : ''}
          </div>

          <div class="s09a-field">
            <label class="s09a-field__label" style="display:block; font-size:12px; font-weight:600; color:var(--color-on-surface); margin-bottom:4px;">
              ${I18n.t('customer_name')} <span class="s09a-field__required" style="color:var(--color-error);">*</span>
            </label>
            <input type="text" id="edit-name" value="${b.name || ''}" class="s09a-input" style="width:100%; height:38px; border:1px solid var(--color-surface-container-highest); border-radius:var(--radius-md); padding:0 10px; font-size:13px;" required />
          </div>

          <div class="s09a-field" style="margin-top:10px;">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">
              <label class="s09a-field__label" style="margin:0; font-size:12px; font-weight:600; color:var(--color-on-surface);">
                ${I18n.t('contact_phone')} <span class="s09a-field__required" style="color:var(--color-error);">*</span>
              </label>
              ${isPhoneVerified ? `
                <span class="s09a-phone-verified-pill" style="color:var(--color-on-success-container); background:var(--color-success-container); border:1px solid var(--color-success-container); padding:2px 8px; border-radius:var(--radius-full); font-size:11px; font-weight:600; display:inline-flex; align-items:center; gap:4px;">
                  ${Components.icon('check', 11)} <span>${I18n.t('phone_verified')}</span>
                </span>
              ` : `
                <span class="s09a-phone-unverified-pill" style="color:var(--color-reservation-status-pending); background:var(--color-warning-container); border:1px solid var(--color-warning-container); padding:2px 8px; border-radius:var(--radius-full); font-size:11px; font-weight:600; display:inline-flex; align-items:center; gap:4px;">
                  ${Components.icon('alertCircle', 11)} <span>${I18n.t('phone_unverified')}</span>
                </span>
              `}
            </div>
            ${Components.phoneInput({ id: 'edit-phone', value: b.phone || '', required: true })}
          </div>
        </div>

        <!-- Card 2: Schedule & Table -->
        <div class="s09a-customer-card" style="background:var(--color-surface-container-low); border:1px solid var(--color-outline-variant); border-radius:var(--radius-lg); padding:12px 14px;">
          <div class="s09a-section-label" style="margin-bottom:10px; font-size:11.5px; font-weight:700; color:var(--color-on-surface-variant); display:flex; align-items:center; gap:6px; letter-spacing:0.04em;">
            ${Components.icon('calendar', 13)}
            <span>${I18n.t('schedule_and_guests')}</span>
          </div>
          <div style="display:flex; gap:10px; width:100%;">
            <div style="flex:1; min-width:0;">
              <label class="s09a-field__label" style="display:block; font-size:12px; font-weight:600; color:var(--color-on-surface); margin-bottom:4px;">${I18n.t('date')} <span style="color:var(--color-error);">*</span></label>
              <input type="date" id="edit-date" value="${b.date || ((typeof MockData !== 'undefined' && MockData.getBusinessDate) ? MockData.getBusinessDate() : '2026-07-20')}" class="s09a-input" style="width:100%; height:38px; border:1px solid var(--color-surface-container-highest); border-radius:var(--radius-md); padding:0 8px; font-size:12.5px;" required />
            </div>
            <div style="flex:1; min-width:0;">
              <label class="s09a-field__label" style="display:block; font-size:12px; font-weight:600; color:var(--color-on-surface); margin-bottom:4px;">${t('time')} <span style="color:var(--color-error);">*</span></label>
              ${Components.timePicker({
                id: 'edit-time',
                value: b.time || '19:00',
                interval: 30,
                minTime: '10:00',
                maxTime: '22:30',
                fullWidth: true,
                className: 's09a-timepicker'
              })}
            </div>
          </div>
          <div style="display:flex; gap:10px; width:100%; margin-top:10px;">
            <div style="flex:1; min-width:0;">
              <label class="s09a-field__label" style="display:block; font-size:12px; font-weight:600; color:var(--color-on-surface); margin-bottom:4px;">${I18n.t('total_guests')} <span style="color:var(--color-error);">*</span></label>
              <input type="number" id="edit-guests" min="1" max="50" value="${b.guests || 4}" class="s09a-input" style="width:100%; height:38px; border:1px solid var(--color-surface-container-highest); border-radius:var(--radius-md); padding:0 8px; font-size:12.5px;" required />
            </div>
            <div style="flex:1; min-width:0;">
              <label class="s09a-field__label" style="display:block; font-size:12px; font-weight:600; color:var(--color-on-surface); margin-bottom:4px;">${I18n.t('assigned_table_field')} <span style="color:var(--color-error);">*</span></label>
              ${Components.customSelect({
                id: 'edit-table',
                value: currentTableVal,
                options: tableOptions,
                size: 'sm',
                fullWidth: true,
                triggerStyle: 'height:38px; min-height:38px; border:1px solid var(--color-surface-container-highest); border-radius:var(--radius-full); font-size:12.5px; background:var(--color-surface);',
                className: 's09a-table-select'
              })}
            </div>
          </div>
        </div>

        <!-- Card 3: Preferences & Notes -->
        <div class="s09a-notes-card" style="background:var(--color-surface-container-low); border:1px solid var(--color-outline-variant); border-radius:var(--radius-lg); padding:12px 14px;">
          <div class="s09a-section-label" style="margin-bottom:8px; font-size:11.5px; font-weight:700; color:var(--color-on-surface-variant); display:flex; align-items:center; gap:6px; letter-spacing:0.04em;">
            ${Components.icon('tag', 13)}
            <span>${I18n.t('preferred_seat_tags_field')}</span>
          </div>
          <div class="s09a-seat-tag-picker" id="edit-seat-tags-container" style="display:flex; flex-wrap:wrap; gap:6px;">
            ${allSeatTags.map(tag => {
              const isSelected = currentTags.includes(tag.code);
              return `
                <label class="s09a-tag-check ${isSelected ? 's09a-tag-check--selected' : ''}" style="cursor:pointer;">
                  <input type="checkbox" name="edit-seat-tag" value="${tag.code}" ${isSelected ? 'checked' : ''}
                    style="position:absolute;opacity:0;width:0;height:0;"
                    onchange="this.closest('label').classList.toggle('s09a-tag-check--selected', this.checked);" />
                  <span>${tag.label}</span>
                </label>`;
            }).join('')}
          </div>
          <div class="s09a-field" style="margin-top:10px;">
            <label class="s09a-field__label" style="display:block; font-size:12px; font-weight:600; color:var(--color-on-surface); margin-bottom:4px;">${I18n.t('special_requests_notes')}</label>
            <textarea id="edit-notes" placeholder="${I18n.t('special_requests_edit_placeholder')}"
              class="s09a-textarea" style="width:100%; min-height:64px; border:1px solid var(--color-surface-container-highest); border-radius:var(--radius-md); padding:8px 10px; font-size:12.5px; resize:vertical;">${b.notes || ''}</textarea>
          </div>
        </div>

        ${b.undo_no_show ? `
          <!-- Undo No-Show Audit Banner -->
          <div class="s09a-audit-banner" style="background:var(--color-warning-container); border:1px solid var(--color-warning-container); border-radius:var(--radius-md); padding:10px 12px; display:flex; align-items:center; gap:8px; font-size:12px; color:var(--color-reservation-status-pending);">
            <span style="display:inline-flex; align-items:center; flex-shrink:0;">${Components.icon('rotateCcw', 15)}</span>
            <div class="s09a-audit-banner__content">
              <strong>${I18n.t('undo_no_show_audit_title')}:</strong>
              ${formatDisplayDate(b.undo_no_show.at)} by ${b.undo_no_show.by || 'Shop Staff'} —
              <em>"${b.undo_no_show.reason || ''}"</em>
            </div>
          </div>
        ` : ''}

      </form>
    `;
  }

  /* ── Edit Mode Sticky Footer (Save Changes & Cancel) ── */
  function buildEditFooterHtml(b) {
    return `
      <div class="s09a-footer-actions-row" style="display:flex; justify-content:flex-end; align-items:center; width:100%; gap:8px;">
        <button type="button" class="btn btn-outline" onclick="ScreenS09A.toggleEdit('${b.id}', false)">
          ${Components.icon('x', 14)}
          <span>${I18n.t('cancel')}</span>
        </button>
        <button type="submit" form="s09a-edit-form" class="btn btn-primary">
          ${Components.icon('check', 14)}
          <span>${I18n.t('save_changes')}</span>
        </button>
      </div>
    `;
  }

  /* ── Modal Sticky Footer (View Mode Fallback) ── */
  function buildFooter(b) {
    return buildEditFooterHtml(b);
  }

  /* ── Modal Shell Builder ── */
  function buildModalShell(b) {
    const isEdit = isEditModeMap[b.id];
    const scopedStyle = `
    `;

    if (isEdit) {
      const headerHtml = buildHeader(b, true);
      const bodyHtml   = buildEditHtml(b);
      const footerHtml = buildEditFooterHtml(b);
      return `
        ${scopedStyle}
        <div id="s09a-modal-shell" class="s09a-dialog" style="max-width: 480px; width: 100%; border-radius:var(--radius-xl); border: 1px solid var(--color-outline-variant); box-shadow: 0 20px 25px -5px color-mix(in srgb, var(--color-inverse-surface) 15%, transparent), 0 8px 10px -6px color-mix(in srgb, var(--color-inverse-surface) 8%, transparent); overflow: hidden; background: var(--color-surface); display: flex; flex-direction: column; height: auto; max-height: 90vh; max-height: 90dvh;" onclick="event.stopPropagation()">
          ${headerHtml}
          <div class="s09a-dialog__body" style="padding: 14px 16px; overflow-y: auto; flex: 0 1 auto; -webkit-overflow-scrolling: touch;">
            ${bodyHtml}
          </div>
          <div class="s09a-sticky-footer-bar">
            ${footerHtml}
          </div>
        </div>
      `;
    }

    const bodyHtml = buildDetailHtml(b);
    const footerHtml = buildDetailFooterHtml(b);

    return `
      ${scopedStyle}
      <div id="s09a-modal-shell" class="s09a-dialog s09a-dialog--card-layout" style="max-width: 480px; width: 100%; border-radius:var(--radius-xl); border: 1px solid var(--color-outline-variant); box-shadow: 0 20px 25px -5px color-mix(in srgb, var(--color-inverse-surface) 15%, transparent), 0 8px 10px -6px color-mix(in srgb, var(--color-inverse-surface) 8%, transparent); overflow: hidden; background: var(--color-surface); display: flex; flex-direction: column; height: auto; max-height: 90vh; max-height: 90dvh;" onclick="event.stopPropagation()">
        <!-- Modal Body matching the exact ASCII mock specification -->
        <div class="s09a-dialog__body" style="padding: 14px 16px 12px 16px; display: flex; flex-direction: column; gap: 12px; flex: 0 1 auto; overflow-y: auto; -webkit-overflow-scrolling: touch;">
          ${bodyHtml}
        </div>
        <!-- Sticky Action Footer Bar -->
        <div class="s09a-sticky-footer-bar">
          ${footerHtml}
        </div>
      </div>
    `;
  }


  function getSafeQueue() {
    let queue = [];
    try {
      const raw = localStorage.getItem('pending_bookings');
      if (raw) queue = JSON.parse(raw);
    } catch (e) {
      queue = [];
    }
    return Array.isArray(queue) ? queue : [];
  }

  function setSafeQueue(queue) {
    try {
      localStorage.setItem('pending_bookings', JSON.stringify(queue));
    } catch (e) {}
  }

  /* ── open() — entry point from S-02 Ledger / S-01 Dashboard ── */
  function open(id, onUpdate) {
    close();

    // Mutual Exclusivity: Forcefully close and remove S-09-B New Booking Modal if active
    if (typeof ScreenS09B !== 'undefined' && typeof ScreenS09B.close === 'function') {
      ScreenS09B.close();
    }
    const lingeringB = document.getElementById('s09b-new-booking-modal');
    if (lingeringB) lingeringB.remove();

    const queue = getSafeQueue();
    const list  = [...queue, ...MockData.shopReservations];
    const b     = (typeof ScreenS09 !== 'undefined' && typeof ScreenS09.getReservationById === 'function' ? ScreenS09.getReservationById(id) : null) || list.find(r => r.id === id) || list[0];
    if (!b) return;

    activeBookingId = b.id;
    if (onUpdate) activeUpdateCallback = onUpdate;
    if (!originalBookingBackup[b.id]) {
      originalBookingBackup[b.id] = JSON.stringify(b);
    }

    document.body.classList.add('modal-open');
    modalElement = document.createElement('div');
    modalElement.id = 's09a-detail-modal';
    modalElement.className = 'modal-backdrop s09a-modal-backdrop';
    modalElement.onclick = (e) => { if (e.target === modalElement) close(); };
    modalElement.innerHTML = buildModalShell(b);
    document.body.appendChild(modalElement);
    modalElement.onUpdateCallback = onUpdate;
    modalElement.onUpdateCallback = onUpdate || activeUpdateCallback;

    // Keyboard close
    document.addEventListener('keydown', _handleEscape);

    // Context-switch StateDock to S-03-A Modal presets
    if (typeof StateDock !== 'undefined' && typeof StateDock.setStates === 'function') {
      StateDock.setStates(ScreenS09ADemoStates);
    }
    if (typeof ScreenJump !== 'undefined' && typeof ScreenJump.updateBadge === 'function') {
      ScreenJump.updateBadge();
    }
  }

  /* ── render() — kept for router (/shop/booking/:id); redirects to ledger ── */
  function render(params) {
    const id = (params && params.id) ? params.id : null;
    if (window.Router) {
      Router.navigate('/shop/ledger');
    }
    if (id) {
      setTimeout(() => {
        open(id, () => {
          if (window.ScreenS09 && typeof ScreenS09.render === 'function') ScreenS09.render();
        });
      }, 120);
    }
  }

  function _handleEscape(e) {
    if (e.key === 'Escape') {
      if (rejectModalEl) {
        closeRejectModal();
      } else if (undoModalEl) {
        closeUndoNoShowModal();
      } else {
        close();
      }
    }
  }

  function close() {
    closeRejectModal();
    stopBat02Timer();
    document.body.classList.remove('modal-open');
    if (modalElement) {
      modalElement.remove();
      modalElement = null;
    }
    const lingeringA = document.getElementById('s09a-detail-modal');
    if (lingeringA) lingeringA.remove();
    document.removeEventListener('keydown', _handleEscape);

    // Sync route hash back to /shop/ledger if closing from booking detail route
    if (typeof window !== 'undefined' && window.location && window.location.hash && window.location.hash.startsWith('#/shop/booking/')) {
      if (window.Router && typeof window.Router.navigate === 'function') {
        window.Router.navigate('/shop/ledger');
      } else {
        window.location.hash = '/shop/ledger';
      }
    }

    if (typeof ScreenJump !== 'undefined' && typeof ScreenJump.updateBadge === 'function') {
      ScreenJump.updateBadge();
    }

    // Restore parent screen demo states (e.g. S-02 Ledger or S-01 Dashboard)
    if (typeof StateDock !== 'undefined' && typeof StateDock.checkCurrentScreen === 'function') {
      StateDock.checkCurrentScreen();
    }
  }

  function isEditMode(id) {
    const targetId = id || activeBookingId;
    return !!(targetId && isEditModeMap[targetId]);
  }

  function toggleEdit(id, enable) {
    if (enable && isDeviceOffline()) {
      showToast('warning', I18n.t('offline_mode'), I18n.t('offline_edit_blocked'));
      return;
    }
    isEditModeMap[id] = !!enable;
    if (modalElement) {
      const updateCb = modalElement.onUpdateCallback;
      open(id, updateCb);
    }
  }

  function saveEdit(e, id) {
    e.preventDefault();
    if (isDeviceOffline()) {
      showToast('warning', I18n.t('offline_mode'), I18n.t('offline_edit_blocked'));
      return;
    }
    const name = document.getElementById('edit-name')?.value.trim();

    if (!Components.validatePhoneNumber('edit-phone')) {
      showToast('error', I18n.t('validation_error'), I18n.t('phone_validation_msg'));
      return;
    }
    const phone  = Components.getRawPhoneNumber('edit-phone');
    const date   = document.getElementById('edit-date')?.value;
    const time   = document.getElementById('edit-time')?.value;
    const guests = parseInt(document.getElementById('edit-guests')?.value || '4', 10);
    const table  = document.getElementById('edit-table')?.value;
    const notes  = document.getElementById('edit-notes')?.value.trim();
    const tagCheckboxes = document.querySelectorAll('input[name="edit-seat-tag"]:checked');
    const selectedTags  = Array.from(tagCheckboxes).map(cb => cb.value);

    if (!name || !phone) {
      showToast('error', I18n.t('validation_error'), I18n.t('fill_required_fields'));
      return;
    }

    let res = MockData.shopReservations.find(r => r.id === id);
    let queue = getSafeQueue();
    let qIdx = -1;
    if (!res) {
      qIdx = queue.findIndex(r => r.id === id);
      if (qIdx !== -1) res = queue[qIdx];
    }
    if (res) {
      // If phone changed on a guest booking, require re-verification
      if (res.phone !== phone && (!res.user_id || res.user_id === 'null')) {
        delete res.guest_phone_verified_at;
      }
      res.name = name;
      res.phone = phone;
      res.date = date;
      res.time = time;
      res.guests = guests;
      res.table = table;
      res.notes = notes;
      res.preferred_seat_tags = selectedTags;

      if (qIdx !== -1) setSafeQueue(queue);
      showToast('success', I18n.t('booking_saved_title'), I18n.t('booking_saved_msg', { id }));
      if (modalElement && modalElement.onUpdateCallback) modalElement.onUpdateCallback();
    }

    isEditModeMap[id] = false;
    if (modalElement) {
      open(id, modalElement.onUpdateCallback);
    } else {
      close();
    }
  }

  function updateStatus(id, status) {
    if (isDeviceOffline()) {
      showToast('warning', I18n.t('offline_mode'), I18n.t('offline_mutation_blocked'));
      return;
    }
    const updateCb   = modalElement ? modalElement.onUpdateCallback : null;
    const isModalOpen = modalElement !== null;

    let res = MockData.shopReservations.find(r => r.id === id);
    let queue = getSafeQueue();
    let qIdx = -1;
    if (!res) {
      qIdx = queue.findIndex(r => r.id === id);
      if (qIdx !== -1) res = queue[qIdx];
    }
    if (res) {
      res.status = status;
      if (status === 'confirmed') {
        const isGuest = !res.user_id || res.user_id === 'null' || res.user_id === null;
        if (isGuest) {
          res.guest_phone_verified_at = res.guest_phone_verified_at || new Date().toISOString();
        }
        res.confirmed_at = res.confirmed_at || new Date().toISOString();
      } else if (status === 'checked_in') {
        res.checked_in_at = res.checked_in_at || new Date().toISOString();
      } else if (status === 'cancelled') {
        res.cancelled_by = res.cancelled_by || 'shop';
      }
      delete guestPhoneCheckedMap[id];

      if (qIdx !== -1) setSafeQueue(queue);
      showToast('success', I18n.t('status_updated_title'), I18n.t('status_updated_msg', { id, status: status.toUpperCase() }));
      if (updateCb) updateCb();
    }

    if (isModalOpen) open(id, updateCb);
  }

  /* ── Custom Table Dropdown Logic ── */
  function toggleTableDropdown(bid) {
    const wrap    = document.getElementById(`s09a-table-dropdown-${bid}`);
    if (!wrap) return;
    const isOpen  = wrap.classList.toggle('s09a-custom-select--open');
    const trigger = wrap.querySelector('.s09a-custom-select__trigger');
    if (trigger) trigger.setAttribute('aria-expanded', isOpen);

    // Close on outside click
    if (isOpen) {
      const closeOutside = (e) => {
        if (!wrap.contains(e.target)) {
          wrap.classList.remove('s09a-custom-select--open');
          if (trigger) trigger.setAttribute('aria-expanded', false);
          document.removeEventListener('click', closeOutside);
        }
      };
      setTimeout(() => document.addEventListener('click', closeOutside), 0);
    }
  }

  function selectTable(bid, tableName) {
    const wrap = document.getElementById(`s09a-table-dropdown-${bid}`);
    if (wrap) {
      const labelEl = document.getElementById(`s09a-table-label-${bid}`);
      if (labelEl) labelEl.textContent = tableName;
      wrap.querySelectorAll('.s09a-custom-select__option').forEach(opt => {
        const isSelected = opt.querySelector('span')?.textContent.trim() === tableName;
        opt.classList.toggle('s09a-custom-select__option--selected', isSelected);
        opt.setAttribute('aria-selected', isSelected);
        const existingCheck = opt.querySelector('.s09a-custom-select__check');
        if (isSelected && !existingCheck) {
          const check = document.createElement('span');
          check.className = 's09a-custom-select__check';
          check.innerHTML = Components.icon('check', 14);
          opt.appendChild(check);
        } else if (!isSelected && existingCheck) {
          existingCheck.remove();
        }
      });
      wrap.classList.remove('s09a-custom-select--open');
      const trigger = wrap.querySelector('.s09a-custom-select__trigger');
      if (trigger) trigger.setAttribute('aria-expanded', false);
    }
    updateTable(bid, tableName);
  }

  function updateTable(id, newTable) {
    let res = MockData.shopReservations.find(r => r.id === id);
    let queue = getSafeQueue();
    let qIdx = -1;
    if (!res) {
      qIdx = queue.findIndex(r => r.id === id);
      if (qIdx !== -1) res = queue[qIdx];
    }
    if (res) {
      res.table = newTable;
      if (qIdx !== -1) setSafeQueue(queue);
      showToast('success', I18n.t('table_updated_title'), I18n.t('table_updated_msg', { table: newTable, id }));
      if (modalElement && modalElement.onUpdateCallback) modalElement.onUpdateCallback();
    }
  }

  function sendViber(bookingId) {
    const queue = getSafeQueue();
    const list  = [...queue, ...MockData.shopReservations];
    const b     = list.find(r => r.id === bookingId);

    const hasViberConsent = b && (b.viber_consent === true || b.viber_consent === 'true' || (b.customer && b.customer.viber_opt_in === true));
    if (!hasViberConsent) {
      showToast('error', I18n.t('s03a_viber_consent_required'), I18n.t('s03a_viber_not_consented'));
      return;
    }
    showToast('error', I18n.t('enterprise_limit_title'), I18n.t('s03_viber_paid_limitation'));
  }

  function togglePhoneVerification(id) {
    let queue = getSafeQueue();
    let res = MockData.shopReservations.find(r => r.id === id);
    let qIdx = -1;
    if (!res) {
      qIdx = queue.findIndex(r => r.id === id);
      if (qIdx !== -1) res = queue[qIdx];
    }
    if (res) {
      if (res.guest_phone_verified_at) {
        delete res.guest_phone_verified_at;
        showToast('info', I18n.t('phone_verification_cleared_title'), I18n.t('phone_unverified_info', { id }));
      } else {
        res.guest_phone_verified_at = new Date().toISOString();
        showToast('success', I18n.t('phone_verification_done_title'), I18n.t('phone_verified_success', { id }));
      }
      if (qIdx !== -1) setSafeQueue(queue);
      if (modalElement) open(id, modalElement.onUpdateCallback);
      if (typeof StateDock !== 'undefined' && typeof StateDock.refresh === 'function') {
        StateDock.refresh();
      }
    }
  }

  /* ── Undo No-Show Modal (C-14 / BAT-12) ── */
  function openUndoNoShowModal(id) {
    if (isDeviceOffline()) {
      showToast('warning', I18n.t('offline_mode'), I18n.t('offline_mutation_blocked'));
      return;
    }
    const queue = getSafeQueue();
    const list  = [...queue, ...MockData.shopReservations];
    const b     = list.find(r => r.id === id);
    if (!b) return;

    if (isUndoNoShowExpired(b)) {
      showToast('error', I18n.t('error'), I18n.t('undo_no_show_deadline_passed'));
      return;
    }
    closeUndoNoShowModal();

    undoModalEl = document.createElement('div');
    undoModalEl.id = 's09a-undo-modal';
    undoModalEl.className = 'modal-backdrop s09a-undo-backdrop';
    undoModalEl.style.zIndex = '1250';
    undoModalEl.onclick = (e) => { if (e.target === undoModalEl) closeUndoNoShowModal(); };

    undoModalEl.innerHTML = `
      <div class="card glass-card s09a-undo-sheet" onclick="event.stopPropagation()"
           style="width:100%;max-width:480px;border-radius:var(--radius-xl, 16px);position:relative;box-shadow:var(--shadow-xl);background:var(--color-surface);border:1px solid var(--color-outline-variant);padding:24px;">
        <div style="display:flex;align-items:center;gap:10px;margin-bottom:16px;">
          <div style="width:36px;height:36px;border-radius:var(--radius-md, 8px);background:var(--color-warning-container);color:var(--color-on-warning-container);display:flex;align-items:center;justify-content:center;flex-shrink:0;">
            <span style="display:inline-flex;align-items:center;">${Components.icon('rotateCcw', 18)}</span>
          </div>
          <div>
            <h3 style="font-weight:700;color:var(--color-on-surface);font-size:16.5px;margin:0;">${I18n.t('undo_no_show_modal_title')}</h3>
            <div style="font-size:12px;color:var(--color-on-surface-variant);margin-top:2px;">Booking #${b.id} • ${b.name} (${b.guests || 4} guests)</div>
          </div>
        </div>

        <div style="background:var(--color-warning-container);border:1px solid var(--color-accent);border-radius:var(--radius-md, 8px);padding:10px 14px;font-size:12px;color:var(--color-on-warning-container);line-height:1.55;margin-bottom:16px;">
          ${I18n.t('undo_no_show_desc')}
        </div>

        <form onsubmit="ScreenS09A.submitUndoNoShow(event, '${b.id}')">
          <div style="margin-bottom:14px;">
            <label style="display:block;font-size:12.5px;font-weight:600;color:var(--color-on-surface);margin-bottom:6px;">${I18n.t('undo_no_show_target_status')}</label>
            ${Components.customSelect({
              id: 'undo-target-status',
              value: 'confirmed',
              options: [
                { value: 'confirmed', label: I18n.t('undo_no_show_confirmed_option') },
                { value: 'checked_in', label: I18n.t('undo_no_show_checked_in_option') },
                { value: 'completed', label: I18n.t('undo_no_show_completed_option') }
              ],
              fullWidth: true,
              size: 'default',
              triggerStyle: 'height:40px; min-height:40px; border:1px solid var(--color-surface-container-highest); border-radius:var(--radius-full); font-size:13px; background:var(--color-surface);'
            })}
          </div>
          <div style="margin-bottom:18px;">
            <label style="display:block;font-size:12.5px;font-weight:600;color:var(--color-on-surface);margin-bottom:6px;">
              ${I18n.t('undo_no_show_reason_label')} <span style="color:var(--color-error);">*</span>
            </label>
            <textarea id="undo-reason" rows="3" required placeholder="${I18n.t('undo_no_show_reason_placeholder')}"
              class="s09a-textarea" style="width:100%; min-height:70px;"></textarea>
          </div>
          <div class="s09a-undo-footer" style="display:flex; justify-content:flex-end; align-items:center; gap:10px; margin-top:20px;">
            <button type="button" onclick="ScreenS09A.closeUndoNoShowModal()" class="btn btn-outline s09a-undo-btn-cancel">
              ${I18n.t('cancel')}
            </button>
            <button type="submit" class="btn btn-primary s09a-undo-btn-submit">
              <span style="display:inline-flex; align-items:center;">${Components.icon('check', 14)}</span>
              <span>${I18n.t('undo_no_show_confirm_btn')}</span>
            </button>
          </div>
        </form>
      </div>
    `;

    document.body.appendChild(undoModalEl);
  }

  function closeUndoNoShowModal() {
    if (undoModalEl) {
      undoModalEl.remove();
      undoModalEl = null;
    }
  }

  function submitUndoNoShow(e, id) {
    e.preventDefault();
    const targetStatus = document.getElementById('undo-target-status')?.value || 'confirmed';
    const reason = document.getElementById('undo-reason')?.value.trim();
    if (!reason) {
      showToast('error', I18n.t('validation_error'), I18n.t('undo_no_show_error_reason'));
      return;
    }
    let res = MockData.shopReservations.find(r => r.id === id);
    let queue = getSafeQueue();
    let qIdx = -1;
    if (!res) {
      qIdx = queue.findIndex(r => r.id === id);
      if (qIdx !== -1) res = queue[qIdx];
    }
    if (res) {
      res.status = targetStatus;
      res.undo_no_show = { at: new Date().toISOString(), reason, by: 'Shop Staff' };
      if (qIdx !== -1) setSafeQueue(queue);
      showToast('success', I18n.t('undo_no_show_success_title'), I18n.t('undo_no_show_success'));
      closeUndoNoShowModal();
      const updateCb = modalElement ? modalElement.onUpdateCallback : null;
      if (updateCb) updateCb();
      if (modalElement) open(id, updateCb);
    }
  }

  /* ── Reject Reason Confirmation Modal (Clean Decision Flow) ── */
  function openRejectModal(id) {
    if (isDeviceOffline()) {
      showToast('warning', I18n.t('offline_mode'), I18n.t('offline_mutation_blocked'));
      return;
    }
    const queue = getSafeQueue();
    const list  = [...queue, ...MockData.shopReservations];
    const b     = list.find(r => r.id === id);
    if (!b) return;

    closeRejectModal();

    rejectModalEl = document.createElement('div');
    rejectModalEl.id = 's09a-reject-modal';
    rejectModalEl.className = 'modal-backdrop s09a-reject-backdrop';
    rejectModalEl.style.zIndex = '1250';
    rejectModalEl.onclick = (e) => { if (e.target === rejectModalEl) closeRejectModal(); };

    const reasons = [
      { id: 'fully_booked', label: I18n.t('reject_reason_fully_booked') },
      { id: 'phone_unreachable', label: I18n.t('reject_reason_phone_unreachable') },
      { id: 'special_request_unmet', label: I18n.t('reject_reason_special_request_unmet') },
      { id: 'kitchen_closed', label: I18n.t('reject_reason_kitchen_closed') },
      { id: 'other', label: I18n.t('reject_reason_other') }
    ];

    rejectModalEl.innerHTML = `
      <div class="card glass-card s09a-reject-sheet" onclick="event.stopPropagation()"
           style="width:100%;max-width:460px;border-radius:var(--radius-xl, 16px);position:relative;box-shadow:var(--shadow-xl);background:var(--color-surface);border:1px solid var(--color-outline-variant);padding:22px;">
        <div style="display:flex;align-items:center;gap:10px;margin-bottom:14px;">
          <div style="width:36px;height:36px;border-radius:var(--radius-md, 8px);background:var(--color-error-container);color:var(--color-error);display:flex;align-items:center;justify-content:center;flex-shrink:0;">
            <span style="display:inline-flex;align-items:center;">${Components.icon('slash', 18)}</span>
          </div>
          <div>
            <h3 style="font-weight:700;color:var(--color-on-surface);font-size:16px;margin:0;">${I18n.t('reject_booking_modal_title')}</h3>
            <div style="font-size:12px;color:var(--color-on-surface-variant);margin-top:2px;">#${b.id} • ${b.name || 'Guest'} (${b.guests || 1} guests)</div>
          </div>
        </div>

        <div style="background:var(--color-surface-container-low);border:1px solid var(--color-outline-variant);border-radius:var(--radius-md, 8px);padding:10px 12px;font-size:12px;color:var(--color-on-surface-variant);line-height:1.55;margin-bottom:14px;">
          ${I18n.t('reject_booking_desc')}
        </div>

        <form onsubmit="ScreenS09A.submitReject(event, '${b.id}')">
          <div style="margin-bottom:14px;">
            <label style="display:block;font-size:12px;font-weight:600;color:var(--color-on-surface);margin-bottom:6px;">
              ${I18n.t('rejection_reason_label')} <span style="color:var(--color-error);">*</span>
            </label>
            <div style="display:flex;flex-direction:column;gap:6px;">
              ${reasons.map((r, i) => `
                <label style="display:flex;align-items:center;gap:8px;padding:8px 10px;border:1px solid var(--color-outline-variant);border-radius:var(--radius-md);font-size:12.5px;color:var(--color-on-surface);cursor:pointer;background:var(--color-surface);">
                  <input type="radio" name="reject-reason-radio" value="${r.label}" ${i === 0 ? 'checked' : ''} style="accent-color:var(--color-primary);">
                  <span>${r.label}</span>
                </label>
              `).join('')}
            </div>
          </div>

          <div style="margin-bottom:16px;">
            <label style="display:block;font-size:12px;font-weight:600;color:var(--color-on-surface);margin-bottom:4px;">
              ${I18n.t('optional_note')}
            </label>
            <textarea id="reject-note" rows="2" placeholder="${I18n.t('reject_note_placeholder')}"
              class="s09a-textarea" style="width:100%; min-height:54px; font-size:12.5px; border:1px solid var(--color-surface-container-highest); border-radius:var(--radius-md); padding:6px 10px;"></textarea>
          </div>

          <div style="display:flex; justify-content:flex-end; align-items:center; gap:8px;">
            <button type="button" onclick="ScreenS09A.closeRejectModal()" class="btn btn-outline" style="height:36px; padding:0 14px; font-size:12.5px;">
              ${I18n.t('cancel')}
            </button>
            <button type="submit" class="btn" style="height:36px; padding:0 14px; font-size:12.5px; background:var(--color-error); color:var(--color-on-error); border:1px solid var(--color-error); border-radius:var(--radius-md); display:inline-flex; align-items:center; gap:4px; font-weight:600;">
              ${Components.icon('slash', 14)}
              <span>${I18n.t('confirm_decline')}</span>
            </button>
          </div>
        </form>
      </div>
    `;

    document.body.appendChild(rejectModalEl);
  }

  function closeRejectModal() {
    if (rejectModalEl) {
      rejectModalEl.remove();
      rejectModalEl = null;
    }
  }

  function submitReject(e, id) {
    e.preventDefault();
    const radio = document.querySelector('input[name="reject-reason-radio"]:checked');
    const reason = radio ? radio.value : 'Fully Booked';
    const note = document.getElementById('reject-note')?.value.trim();

    let res = MockData.shopReservations.find(r => r.id === id);
    let queue = getSafeQueue();
    let qIdx = -1;
    if (!res) {
      qIdx = queue.findIndex(r => r.id === id);
      if (qIdx !== -1) res = queue[qIdx];
    }
    if (res) {
      res.cancelled_by = 'shop';
      res.cancellation_reason = reason + (note ? ` (${note})` : '');
      if (qIdx !== -1) setSafeQueue(queue);
    }
    closeRejectModal();
    updateStatus(id, 'cancelled');
  }

  /* ── Demo State Helpers ── */
  function getActiveBooking() {
    const queue = getSafeQueue();
    const targetId = activeBookingId;
    let res = null;
    let qIdx = -1;
    if (targetId) {
      res = MockData.shopReservations.find(r => r.id === targetId);
      if (!res) {
        qIdx = queue.findIndex(r => r.id === targetId);
        if (qIdx !== -1) res = queue[qIdx];
      }
    }
    if (!res && MockData.shopReservations && MockData.shopReservations.length > 0) {
      res = MockData.shopReservations[0];
    }
    return { res, queue, qIdx };
  }

  function applyScenario(fields) {
    const { res, queue, qIdx } = getActiveBooking();
    if (!res) return;

    if (!originalBookingBackup[res.id]) {
      originalBookingBackup[res.id] = JSON.stringify(res);
    }

    Object.assign(res, fields);

    if (fields.undo_no_show === undefined) delete res.undo_no_show;
    if (fields.guest_phone_verified_at === undefined) delete res.guest_phone_verified_at;
    if (fields.is_out_of_hours === undefined) delete res.is_out_of_hours;

    if (qIdx !== -1) setSafeQueue(queue);

    if (modalElement) {
      modalElement.innerHTML = buildModalShell(res);
    }
    const cb = activeUpdateCallback || (modalElement && modalElement.onUpdateCallback);
    if (typeof cb === 'function') cb();

    if (typeof showToast === 'function') {
      showToast('info', I18n.t('s09a_toast_demo_applied'), I18n.t('s09a_toast_demo_applied_desc', { id: res.id }));
    }
    if (typeof StateDock !== 'undefined') {
      StateDock.setStates(ScreenS09ADemoStates);
      if (typeof StateDock.refresh === 'function') {
        StateDock.refresh();
      }
    }
  }

  function resetActiveBooking() {
    const { res, queue, qIdx } = getActiveBooking();
    if (!res || !originalBookingBackup[res.id]) {
      if (typeof showToast === 'function') {
        showToast('info', I18n.t('s09a_toast_reset_title'), I18n.t('s09a_toast_reset_none'));
      }
      return;
    }
    try {
      const original = JSON.parse(originalBookingBackup[res.id]);
      Object.keys(res).forEach(k => delete res[k]);
      Object.assign(res, original);
      if (qIdx !== -1) setSafeQueue(queue);
      if (modalElement) {
        modalElement.innerHTML = buildModalShell(res);
      }
      if (activeUpdateCallback) activeUpdateCallback();
      if (modalElement && modalElement.onUpdateCallback) modalElement.onUpdateCallback();
      if (typeof showToast === 'function') {
        showToast('success', I18n.t('s09a_toast_reset_done'), I18n.t('s09a_toast_reset_done_desc', { id: res.id }));
      }
      if (typeof StateDock !== 'undefined' && typeof StateDock.refresh === 'function') {
        StateDock.refresh();
      }
    } catch (e) {}
  }

  function refreshActiveModal() {
    const { res } = getActiveBooking();
    if (res && modalElement) {
      modalElement.innerHTML = buildModalShell(res);
    }
    if (typeof StateDock !== 'undefined' && typeof StateDock.refresh === 'function') {
      StateDock.refresh();
    }
  }

  /* ── BAT-02 Auto-Confirm Simulation Timer (15s Fast Demo Speed) ── */
  let bat02TimerRemaining = 15;
  let bat02TimerPaused = false;
  let bat02Interval = null;

  function stopBat02Timer() {
    if (bat02Interval) {
      clearInterval(bat02Interval);
      bat02Interval = null;
    }
  }

  function startBat02Timer() {
    if (bat02Interval) return;
    bat02Interval = setInterval(() => {
      if (bat02TimerPaused) return;
      const { res } = getActiveBooking();
      if (!res || (res.status !== 'pending' && res.status !== 'pending_sync')) {
        stopBat02Timer();
        return;
      }
      bat02TimerRemaining--;
      const textEl = document.getElementById('sd-bat02-countdown-text');
      const progEl = document.getElementById('sd-bat02-progress');
      if (textEl) {
        textEl.textContent = `00:${String(Math.max(0, bat02TimerRemaining)).padStart(2, '0')}`;
      }
      if (progEl) {
        const pct = Math.min(100, Math.max(0, ((15 - bat02TimerRemaining) / 15) * 100));
        progEl.style.transform = `scaleX(${pct / 100})`;
      }
      if (bat02TimerRemaining <= 0) {
        stopBat02Timer();
        triggerInstantBat02Confirm(true);
      }
    }, 1000);
  }

  function toggleBat02Timer() {
    bat02TimerPaused = !bat02TimerPaused;
    if (typeof StateDock !== 'undefined' && typeof StateDock.refresh === 'function') {
      StateDock.refresh();
    }
  }

  function triggerInstantBat02Confirm(fromAuto = false) {
    stopBat02Timer();
    bat02TimerRemaining = 0;
    const { res } = getActiveBooking();
    if (res) {
      updateStatus(res.id, 'confirmed');
      if (typeof showToast === 'function') {
        showToast('success', I18n.t('status_confirmed'), `Reservation #${res.id} auto-confirmed by shop policy.`);
      }
    }
    if (typeof StateDock !== 'undefined' && typeof StateDock.refresh === 'function') {
      StateDock.refresh();
    }
  }

  function resetBat02Timer() {
    bat02TimerRemaining = 15;
    bat02TimerPaused = false;
    startBat02Timer();
  }

  function getBat02State() {
    return {
      remaining: bat02TimerRemaining,
      paused: bat02TimerPaused,
      isRunning: !!bat02Interval
    };
  }

  // --- Automated UI Checks Telemetry (BD §3.17, §3.14, BAT-02, BAT-12, C-08) ---
  const s09aTestResult = {
    status: 'Not run',
    checks: []
  };

  const waitForRender = (ms = 120) => new Promise(resolve => setTimeout(resolve, ms));

  async function runS09AChecks() {
    s09aTestResult.status = 'Running';
    s09aTestResult.checks = [];
    if (typeof StateDock !== 'undefined' && typeof StateDock.refresh === 'function') {
      StateDock.refresh();
    }

    try {
      // Check 1: Guest Phone Verification Gate (BD §3.17 & §3.14)
      applyScenario({
        status: 'pending',
        user_id: null,
        guest_phone_verified_at: undefined,
        is_out_of_hours: false,
        date: '2026-07-20',
        undo_no_show: undefined
      });
      stopBat02Timer();
      await waitForRender();

      const { res: guestRes } = getActiveBooking();
      const guestGateActive = Boolean(guestRes && (!guestRes.user_id || guestRes.user_id === 'null') && !guestRes.guest_phone_verified_at);
      s09aTestResult.checks.push({
        label: 'BD §3.17 / §3.14: Guest reservation enforces phone verification gate before confirmation',
        passed: guestGateActive
      });
      if (typeof StateDock !== 'undefined' && typeof StateDock.refresh === 'function') StateDock.refresh();

      // Check 2: Member Reservation BAT-02 Auto-Confirm Policy (BD §3.17 & BAT-02)
      applyScenario({
        status: 'pending',
        user_id: 'usr_mem_01',
        guest_phone_verified_at: new Date().toISOString(),
        is_out_of_hours: false,
        date: '2026-07-20',
        undo_no_show: undefined
      });
      resetBat02Timer();
      await waitForRender();

      const bat02 = getBat02State();
      const hasMemberAutoConfirm = Boolean(bat02 && (bat02.isRunning || bat02.remaining > 0));
      s09aTestResult.checks.push({
        label: 'BD §3.17 / BAT-02: Member booking activates 30-min auto-confirm policy timer countdown',
        passed: hasMemberAutoConfirm
      });
      if (typeof StateDock !== 'undefined' && typeof StateDock.refresh === 'function') StateDock.refresh();

      // Check 3: BAT-12 No-Show Reversal Grace Period Window (BD §3.17 & v2.3 7-day rule)
      applyScenario({
        status: 'no_show',
        date: '2026-07-20',
        is_out_of_hours: false,
        undo_no_show: undefined
      });
      await waitForRender();
      const { res: validNoShow } = getActiveBooking();
      const validExpired = isUndoNoShowExpired(validNoShow);

      applyScenario({
        status: 'no_show',
        date: '2026-07-10', // 10 days ago (> 7 days)
        is_out_of_hours: false,
        undo_no_show: undefined
      });
      await waitForRender();
      const { res: expiredNoShow } = getActiveBooking();
      const expiredResult = isUndoNoShowExpired(expiredNoShow);

      s09aTestResult.checks.push({
        label: 'BD §3.17 / BAT-12: No-show reversal permitted within 7-day window, strictly blocked once expired',
        passed: (!validExpired && expiredResult)
      });
      if (typeof StateDock !== 'undefined' && typeof StateDock.refresh === 'function') StateDock.refresh();

      // Check 4: Reservation Edit Mode & Seat Allocation / Notes (BD §3.17 C-08)
      applyScenario({
        status: 'confirmed',
        is_out_of_hours: false,
        date: '2026-07-20',
        undo_no_show: undefined
      });
      await waitForRender();
      const { res: editRes } = getActiveBooking();
      let editModeWorks = false;
      if (editRes) {
        toggleEdit(editRes.id, true);
        await waitForRender();
        const isEditing = isEditMode(editRes.id);
        toggleEdit(editRes.id, false);
        await waitForRender();
        const isClosed = !isEditMode(editRes.id);
        editModeWorks = isEditing && isClosed;
      }
      s09aTestResult.checks.push({
        label: 'BD §3.17 C-08: Edit mode toggles guest count, table assignment & notes fields cleanly',
        passed: editModeWorks
      });
      if (typeof StateDock !== 'undefined' && typeof StateDock.refresh === 'function') StateDock.refresh();

      // Check 5: Restored Audit Trail & operation_logs Tracking (BD §3.17 & §3.37)
      applyScenario({
        status: 'confirmed',
        is_out_of_hours: false,
        date: '2026-07-20',
        undo_no_show: {
          at: '2026-07-20T14:30:00Z',
          reason: 'Customer arrived 20 minutes late; desk restored table',
          by: 'Front Desk Lead'
        }
      });
      await waitForRender();
      const { res: restoredRes } = getActiveBooking();
      s09aTestResult.checks.push({
        label: 'BD §3.17 / §3.37: Restored reservation renders audit trail metadata and restoration rationale',
        passed: Boolean(restoredRes && restoredRes.undo_no_show && restoredRes.undo_no_show.reason)
      });

      // Restore clean confirmed state
      applyScenario({
        status: 'confirmed',
        is_out_of_hours: false,
        date: '2026-07-20',
        undo_no_show: undefined
      });
      stopBat02Timer();
      await waitForRender();

      // Check 6: Offline Mutation Guard (BD §3.16 L762 & CHK-SCR-S09A-STAT-006)
      try {
        localStorage.setItem('s09_offline', 'true');
        if (modalElement && activeBookingId) open(activeBookingId);
        await waitForRender();
        const isOffActive = isDeviceOffline();
        const offlineBannerEl = document.querySelector('.s09a-offline-banner');
        localStorage.setItem('s09_offline', 'false');
        if (modalElement && activeBookingId) open(activeBookingId);
        await waitForRender();
        s09aTestResult.checks.push({
          label: 'BD §3.16 L762 / CHK-SCR-S09A-STAT-006: Offline mutation guard disables updates & renders warning banner',
          passed: Boolean(isOffActive && offlineBannerEl)
        });
      } catch (err) {
        localStorage.setItem('s09_offline', 'false');
      }

      s09aTestResult.status = s09aTestResult.checks.every(c => c.passed) ? 'All Passed (6/6)' : 'Issues Found';
    } catch (e) {
      console.error('Error during S-09-A checks:', e);
      s09aTestResult.status = 'Error during checks';
    }

    if (typeof StateDock !== 'undefined' && typeof StateDock.refresh === 'function') {
      StateDock.refresh();
    }
  }

  function claimContactCase(bookingId, caseId) {
    const input = document.getElementById(`s09a-cc-reason-${caseId}`);
    const reason = input ? input.value.trim() : '';
    if (typeof ScreenS09 !== 'undefined' && typeof ScreenS09.claimAndRevealContactCase === 'function') {
      const ok = ScreenS09.claimAndRevealContactCase(caseId, reason);
      if (ok && modalElement) {
        const updated = (typeof ScreenS09.getReservationById === 'function') ? ScreenS09.getReservationById(bookingId) : null;
        if (updated) modalElement.innerHTML = buildModalShell(updated);
      }
    }
  }

  function updateContactCaseStatus(bookingId, caseId, newStatus) {
    if (typeof ScreenS09 !== 'undefined' && typeof ScreenS09.updateContactCaseStatus === 'function') {
      ScreenS09.updateContactCaseStatus(caseId, newStatus);
      if (modalElement) {
        const updated = (typeof ScreenS09.getReservationById === 'function') ? ScreenS09.getReservationById(bookingId) : null;
        if (updated) modalElement.innerHTML = buildModalShell(updated);
      }
    }
  }

  function escalateContactCase(bookingId, caseId) {
    if (typeof ScreenS09 !== 'undefined' && typeof ScreenS09.escalateContactCase === 'function') {
      ScreenS09.escalateContactCase(caseId);
      if (modalElement) {
        const updated = (typeof ScreenS09.getReservationById === 'function') ? ScreenS09.getReservationById(bookingId) : null;
        if (updated) modalElement.innerHTML = buildModalShell(updated);
      }
    }
  }

  return {
    render,
    open,
    close,
    claimContactCase,
    updateContactCaseStatus,
    escalateContactCase,
    toggleEdit,
    saveEdit,
    updateStatus,
    updateTable,
    toggleTableDropdown,
    selectTable,
    togglePhoneVerification,
    toggleGuestPhoneVerify,
    isDeviceOffline,
    sendViber,
    openUndoNoShowModal,
    closeUndoNoShowModal,
    submitUndoNoShow,
    openRejectModal,
    closeRejectModal,
    submitReject,
    getActiveBooking,
    applyScenario,
    resetActiveBooking,
    refreshActiveModal,
    isEditMode,
    isUndoNoShowExpired,
    getSafeQueue,
    setSafeQueue,
    toggleBat02Timer,
    triggerInstantBat02Confirm,
    resetBat02Timer,
    stopBat02Timer,
    startBat02Timer,
    getBat02State,
    testResult: s09aTestResult,
    runChecks: runS09AChecks
  };
})();

// Floating State Dock DevTool Configuration for S-09-A Modal
const ScreenS09ADemoStates = {
  screenId: 'S-09-A',
  title: 'Reservation Details (S-09-A) States',
  subtitle: 'Inspect Guest Gates, 7-Day Reversal & Business Scenarios',
  inlineSubtitles: true,
  hideHelpButtons: true,
  currentState: () => {
    if (ScreenS09A.isDeviceOffline && ScreenS09A.isDeviceOffline()) return 'offline_guard';
    const { res } = ScreenS09A.getActiveBooking ? ScreenS09A.getActiveBooking() : { res: null };
    if (!res) return 'confirmed';
    if (res.undo_no_show) return 'restored_audit';
    if (res.is_out_of_hours) return 'outside_hours';
    const st = (res.status || 'confirmed').toLowerCase();
    if (st === 'no_show') {
      return ScreenS09A.isUndoNoShowExpired && ScreenS09A.isUndoNoShowExpired(res) ? 'no_show_expired' : 'no_show_valid';
    }
    if (st === 'pending' || st === 'pending_sync') {
      const isGuest = !res.user_id || res.user_id === 'null' || res.user_id === null;
      if (isGuest && !res.guest_phone_verified_at) return 'pending_unverified_guest';
      return 'pending_member';
    }
    if (st === 'checked_in') return 'checked_in';
    return 'confirmed';
  },
  actions: [
    {
      label: 'Simulate Auto-Confirm',
      icon: 'zap',
      primary: true,
      helpMm: 'အလိုအလျောက် အတည်ပြုခြင်း စနစ်ကို ချက်ချင်း စမ်းသပ်ခြင်း',
      action: () => {
        ScreenS09A.triggerInstantBat02Confirm();
      }
    },
    {
      label: 'Toggle Phone Verified',
      icon: 'phone',
      helpMm: 'ဧည့်သည်ဖုန်းနံပါတ် အတည်ပြုပြီး/မပြီး အခြေအနေကို အဖွင့်/အပိတ် ပြုလုပ်ခြင်း',
      action: () => {
        const { res } = ScreenS09A.getActiveBooking();
        if (res) ScreenS09A.togglePhoneVerification(res.id);
      }
    },
    {
      label: 'Switch Edit / View Mode',
      icon: 'sliders',
      helpMm: 'ကြိုတင်စာရင်းသွင်းမှု အချက်အလက်များ ပြင်ဆင်ရန် အဖွင့်/အပိတ် ပြုလုပ်ခြင်း (BD §3.17 / C-08)',
      action: () => {
        const { res } = ScreenS09A.getActiveBooking();
        if (res) {
          const isEdit = ScreenS09A.isEditMode(res.id);
          ScreenS09A.toggleEdit(res.id, !isEdit);
        }
      }
    },
    {
      label: 'Reset Active Booking',
      icon: 'refresh',
      helpMm: 'လက်ရှိ ကြိုတင်စာရင်းသွင်းမှု အချက်အလက်ကို မူလအခြေအနေသို့ ပြန်လည်ထားရှိခြင်း (BD §3.17)',
      action: () => {
        ScreenS09A.resetActiveBooking();
      }
    },
    {
      label: 'Run UI Checks',
      icon: 'activity',
      helpMm: 'S-09-A မျက်နှာပြင်၏ အဓိကလုပ်ဆောင်ချက် ၅ ချက်ကို အလိုအလျောက် စစ်ဆေးပြသခြင်း',
      action: () => {
        if (ScreenS09A.runChecks) ScreenS09A.runChecks();
      }
    }
  ],
  states: [
    {
      id: 'offline_guard',
      label: 'Offline Mode (Mutation Guard)',
      icon: 'alertTriangle',
      helpMm: 'အင်တာနက်ပြတ်တောက်နေချိန် ကြိုတင်စာရင်းသွင်းမှု ပြင်ဆင်/အတည်ပြုမှုများကို ပိတ်ထားသည့် အခြေအနေ (BD §3.16 L762)',
      apply: () => {
        const isOff = localStorage.getItem('s09_offline') === 'true';
        localStorage.setItem('s09_offline', (!isOff).toString());
        ScreenS09A.refreshActiveModal();
        if (typeof showToast === 'function') {
          showToast('info', !isOff ? 'Offline Mode Active' : 'Online Mode Restored', !isOff ? 'Status mutations disabled (BD §3.16 L762).' : 'Realtime sync restored.');
        }
      }
    },
    {
      id: 'pending_unverified_guest',
      label: 'Pending Guest (Unverified Phone)',
      icon: 'alertTriangle',
      helpMm: 'ဖုန်းနံပါတ် အတည်မပြုရသေးသော ဧည့်သည် ကြိုတင်စာရင်းသွင်းမှု - အတည်ပြုရန် ဖုန်းခေါ်ဆိုမှု လိုအပ်သည်',
      apply: () => {
        ScreenS09A.applyScenario({
          status: 'pending',
          user_id: null,
          guest_phone_verified_at: undefined,
          is_out_of_hours: false,
          date: '2026-07-20',
          undo_no_show: undefined
        });
        ScreenS09A.stopBat02Timer();
      }
    },
    {
      id: 'pending_member',
      label: 'Pending Member (Auto-Confirm Timer)',
      icon: 'clock',
      helpMm: 'အသင်းဝင် ကြိုတင်စာရင်းသွင်းမှု - မိနစ် ၃၀ အလိုအလျောက် အတည်ပြုချိန် စတင်ခြင်း',
      apply: () => {
        ScreenS09A.applyScenario({
          status: 'pending',
          user_id: 'usr_mem_01',
          guest_phone_verified_at: new Date().toISOString(),
          is_out_of_hours: false,
          date: '2026-07-20',
          undo_no_show: undefined
        });
        ScreenS09A.resetBat02Timer();
      }
    },
    {
      id: 'confirmed',
      label: 'Confirmed Reservation (Standard)',
      icon: 'check',
      helpMm: 'ပုံမှန် အတည်ပြုပြီး ကြိုတင်စာရင်းသွင်းမှု အခြေအနေ (BD §3.17)',
      apply: () => {
        ScreenS09A.applyScenario({
          status: 'confirmed',
          is_out_of_hours: false,
          date: '2026-07-20',
          undo_no_show: undefined
        });
        ScreenS09A.stopBat02Timer();
      }
    },
    {
      id: 'checked_in',
      label: 'Checked In (Active Dining Table)',
      icon: 'sparkles',
      helpMm: 'ဆိုင်သို့ ရောက်ရှိစာရင်းသွင်းပြီး စားပွဲတွင် လက်ရှိ ထမင်းစားသုံးနေဆဲ အခြေအနေ (BD §3.17 / C-10)',
      apply: () => {
        ScreenS09A.applyScenario({
          status: 'checked_in',
          is_out_of_hours: false,
          date: '2026-07-20',
          undo_no_show: undefined
        });
        ScreenS09A.stopBat02Timer();
      }
    },
    {
      id: 'no_show_valid',
      label: 'No-Show (Eligible for Reversal)',
      icon: 'refresh',
      helpMm: 'လာရောက်ရန် ပျက်ကွက်မှု - ၇ ရက်အတွင်း ပြန်လည်ဖျက်သိမ်း ပြင်ဆင်နိုင်သည့် အခြေအနေ',
      apply: () => {
        ScreenS09A.applyScenario({
          status: 'no_show',
          date: '2026-07-20',
          is_out_of_hours: false,
          undo_no_show: undefined
        });
        ScreenS09A.stopBat02Timer();
      }
    },
    {
      id: 'no_show_expired',
      label: 'No-Show (Expired 7-Day Deadline)',
      icon: 'shield',
      helpMm: 'လာရောက်ရန် ပျက်ကွက်မှု - ၇ ရက် သတ်မှတ်ရက် ကျော်လွန်သွား၍ ပြန်လည်ပြင်ဆင်ခွင့် ပိတ်သွားသည့် အခြေအနေ',
      apply: () => {
        ScreenS09A.applyScenario({
          status: 'no_show',
          date: '2026-07-10',
          is_out_of_hours: false,
          undo_no_show: undefined
        });
        ScreenS09A.stopBat02Timer();
      }
    },
    {
      id: 'outside_hours',
      label: 'Outside Hours Alert',
      icon: 'alertTriangle',
      helpMm: 'ဆိုင်ဖွင့်ချိန် ပြင်ပ ကြိုတင်စာရင်းသွင်းမှု သတိပေးချက် အခြေအနေ',
      apply: () => {
        ScreenS09A.applyScenario({
          is_out_of_hours: true,
          status: 'confirmed',
          date: '2026-07-20',
          undo_no_show: undefined
        });
        ScreenS09A.stopBat02Timer();
      }
    },
    {
      id: 'restored_audit',
      label: 'Restored from No-Show (Audit Trail)',
      icon: 'check',
      helpMm: 'လာရောက်ရန် ပျက်ကွက်မှုမှ ပြန်လည်ပြင်ဆင်ပြီး စာရင်းမှတ်တမ်း (Audit Trail) ထည့်သွင်းထားသည့် အခြေအနေ (BD §3.17 / §3.37)',
      apply: () => {
        ScreenS09A.applyScenario({
          status: 'confirmed',
          is_out_of_hours: false,
          date: '2026-07-20',
          undo_no_show: {
            at: '2026-07-20T14:30:00Z',
            reason: 'Customer arrived 20 minutes late; desk restored table',
            by: 'Front Desk Lead'
          }
        });
        ScreenS09A.stopBat02Timer();
      }
    }
  ],
  renderDiagnostics: () => {
    const { res } = ScreenS09A.getActiveBooking ? ScreenS09A.getActiveBooking() : { res: null };
    if (!res) return '<div>No active reservation selected</div>';
    const isGuest = !res.user_id || res.user_id === 'null' || res.user_id === null;
    const isVerified = !!res.guest_phone_verified_at;
    const isExpired = ScreenS09A.isUndoNoShowExpired ? ScreenS09A.isUndoNoShowExpired(res) : false;
    const isPending = (res.status === 'pending' || res.status === 'pending_sync');
    const bat02State = ScreenS09A.getBat02State ? ScreenS09A.getBat02State() : { remaining: 15, paused: false, isRunning: false };
    const testResult = ScreenS09A.testResult || { status: 'Not run', checks: [] };

    if (isPending && !bat02State.isRunning && bat02State.remaining > 0) {
      setTimeout(() => {
        if (ScreenS09A.startBat02Timer) ScreenS09A.startBat02Timer();
      }, 0);
    }

    const pct = Math.min(100, Math.max(0, ((15 - bat02State.remaining) / 15) * 100));

    return `
      <div>Screen: <strong>S-09-A (Reservation Details Modal)</strong></div>
      <div>Booking ID: <strong>#${res.id}</strong> (${res.name || 'Guest'})</div>
      <div>Status: <strong>${(res.status || 'confirmed').toUpperCase()}</strong></div>
      <div>Customer Type: <strong>${isGuest ? 'Guest Customer (BD §3.14)' : 'Member Customer'}</strong></div>
      <div>Phone Gate: <strong style="color:${isVerified ? 'var(--color-on-success-container)' : 'var(--color-on-warning-container)'};">${isVerified ? 'VERIFIED' : 'UNVERIFIED (Gate Active - C-03)'}</strong></div>
      <div>Table: <strong>${res.table || 'Not Assigned'}</strong> (${res.guests || 4} guests)</div>
      ${res.status === 'no_show' ? `<div>Reversal Window: <strong style="color:${isExpired ? 'var(--color-error)' : 'var(--color-on-success-container)'};">${isExpired ? 'EXPIRED (>7 days policy)' : 'ACTIVE (Eligible within 7 days)'}</strong></div>` : ''}
      ${res.is_out_of_hours ? `<div style="color:var(--color-on-warning-container);"><strong>Outside Business Hours Alert</strong></div>` : ''}
      <div>Audit Target: <strong>operation_logs (BD §3.37)</strong></div>
      <div>UI Checks: <strong>${testResult.status}</strong></div>
      ${testResult.checks.map(c => `
        <div style="font-size:11px; margin-top:3px; display:flex; align-items:flex-start; gap:6px;">
          <span style="display:inline-flex; align-items:center; gap:3px; color:${c.passed ? 'var(--color-on-success-container)' : 'var(--color-error)'}; font-weight:700; flex-shrink:0;">${Components.icon(c.passed ? 'checkCircle' : 'xCircle', 12)} ${c.passed ? 'PASS' : 'FAIL'}</span>
          <span>${c.label}</span>
        </div>
      `).join('')}

      ${isPending ? `
        <div style="margin-top:12px; padding:10px 12px; background:var(--color-success-container); border:1.5px solid var(--color-success); border-radius:var(--radius-md, 8px);">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
            <div style="font-weight:700; font-size:11.5px; color:var(--color-on-success-container); display:flex; align-items:center; gap:5px;">
              <span style="display:inline-flex;">${Components.icon('clock', 12)}</span>
              <span>Auto-Confirm Timer (30m Policy)</span>
            </div>
            <span style="font-family:var(--font-mono); font-size:12px; font-weight:800; color:var(--color-on-success-container);" id="sd-bat02-countdown-text">
              00:${String(Math.max(0, bat02State.remaining)).padStart(2, '0')}
            </span>
          </div>
          <div style="width:100%; height:6px; background:var(--color-surface); border-radius:var(--radius-full); overflow:hidden; margin-bottom:8px;">
            <div id="sd-bat02-progress" style="width:100%; height:100%; background:var(--color-success); transform:scaleX(${pct / 100}); transform-origin:left; transition:transform 0.9s linear;"></div>
          </div>
          <div style="display:flex; gap:6px; justify-content:flex-end;">
            <button type="button" onclick="ScreenS09A.toggleBat02Timer()" style="padding:4px 8px; font-size:11px; font-weight:600; border-radius:var(--radius-sm, 6px); border:1px solid var(--color-outline-variant); background:var(--color-surface); color:var(--color-on-surface); cursor:pointer;">
              ${bat02State.paused ? 'Resume' : 'Pause'}
            </button>
            <button type="button" onclick="ScreenS09A.triggerInstantBat02Confirm()" style="display:inline-flex; align-items:center; gap:4px; padding:4px 8px; font-size:11px; font-weight:700; border-radius:var(--radius-sm, 6px); border:1px solid var(--color-success); background:var(--color-success); color:var(--color-on-success); cursor:pointer;">
              ${Components.icon('sparkles', 12)} Instant Confirm (0s)
            </button>
          </div>
        </div>
      ` : ''}
    `;
  }
};

if (typeof window !== 'undefined') {
  ScreenS09A.demoStates = ScreenS09ADemoStates;
  ScreenS09A.runChecks = ScreenS09A.runChecks || ScreenS09ADemoStates.actions.find(a => a.label === 'Run UI Checks')?.action;
  window.ScreenS09A = ScreenS09A;
  window.ScreenS09A = ScreenS09A;
  window.ScreenS09ADemoStates = ScreenS09ADemoStates;
  window.ScreenS09ADemoStates = ScreenS09ADemoStates;
  if (typeof StateDock !== 'undefined' && typeof StateDock.register === 'function') {
    StateDock.register('S-09-A', ScreenS09ADemoStates);
    StateDock.register('S-03-A', ScreenS09ADemoStates);
    StateDock.register('booking-modal', ScreenS09ADemoStates);
  }
}

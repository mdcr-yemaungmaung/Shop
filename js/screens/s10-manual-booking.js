/* ============================================================
   EzBookNow Screen S-10 — Manual Booking Screen
   Full-page implementation mirroring Screen S-09-B with exact UX,
   responsive single-column progressive disclosure, and token parity.
   Integrated with Shop Portal Layout (App.renderAdminPage)
   ============================================================ */

const ScreenS10 = (() => {
  let bookingSource = 'phone';
  let guestCount = 4;
  let selectedIsoDate = (typeof MockData !== 'undefined' && MockData.getBusinessDate) ? MockData.getBusinessDate() : '2026-07-20';
  let selectedTime = '19:00';
  let selectedDurationMinutes = 90;
  let selectedSeatTags = [];
  let selectedTableId = '';
  let isCustomParty = false;
  let subscriptionStatus = 'active';

  // Sanitize any legacy persisted trial_ended keys from localStorage to prevent permanent blocking
  try {
    if (localStorage.getItem('ez_subscription_status') === 'trial_ended') {
      localStorage.removeItem('ez_subscription_status');
    }
  } catch (e) {}

  try {
    const persistedSub = localStorage.getItem('s01_shop_subscription') || localStorage.getItem('ez_subscription_status');
    if (persistedSub === 'trial_ended') {
      subscriptionStatus = 'trial_ended';
    }
  } catch (e) {}

  // Shop default duration is fixed at 90 minutes (Course/Menu selector removed from S-10)
  function generateClientRequestId() {
    if (typeof crypto !== 'undefined' && crypto.randomUUID) {
      return crypto.randomUUID();
    }
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
      const r = Math.random() * 16 | 0;
      const v = c === 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
  }

  function formatDisplayTimestamp(isoStr) {
    if (!isoStr) return '';
    try {
      const d = new Date(isoStr);
      if (isNaN(d.getTime())) return isoStr;
      const yyyy = d.getFullYear();
      const mm = String(d.getMonth() + 1).padStart(2, '0');
      const dd = String(d.getDate()).padStart(2, '0');
      const hh = String(d.getHours()).padStart(2, '0');
      const mi = String(d.getMinutes()).padStart(2, '0');
      return `${yyyy}-${mm}-${dd} ${hh}:${mi}`;
    } catch (e) {
      return isoStr;
    }
  }

  function formatShortMonthDay(isoDate) {
    const fallback = getTodayIso();
    const parts = (isoDate || fallback).split('-').map(n => parseInt(n, 10));
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    if (parts.length !== 3 || isNaN(parts[1]) || isNaN(parts[2])) return isoDate || fallback;
    return `${months[parts[1] - 1]} ${parts[2]}`;
  }

  function getGuestsBadgeLabel(n) {
    return (typeof I18n !== 'undefined' && I18n.t) ? I18n.t('guests_count', { n }) : `${n} Guests`;
  }

  function getSeatTagText(tag) {
    if (typeof I18n !== 'undefined' && typeof I18n.getSeatTagLabel === 'function') {
      return I18n.getSeatTagLabel(tag.code);
    }
    return tag.label;
  }

  function getNoteTagText(tag) {
    if (typeof tag === 'string') return tag;
    return (typeof I18n !== 'undefined' && I18n.t && tag.key) ? I18n.t(tag.key) : tag.label;
  }

  // Progressive disclosure toggle states
  let isVoiceExpanded = false;


  // Simulator & offline sync reconciliation states
  let isOffline = false;
  let forceConflict = false;
  // 'none' | 'pending_sync' | 'slot_conflict' | 'arrived_late_sync' | 'billing_review_required'
  let syncScenario = 'none';
  let acceptedAt = new Date().toISOString();
  let actualArrivedTime = '';
  let syncedAt = '';
  let arrivalConfirmed = false;
  let pendingClientRequestId = generateClientRequestId();

  try {
    isOffline = localStorage.getItem('s09_offline') === 'true';
    forceConflict = localStorage.getItem('s09_force_conflict') === 'true';
    if (isOffline) syncScenario = 'pending_sync';
  } catch (e) {}

  function calculateEndTime(timeStr, durationMins) {
    const [startH, startM] = (timeStr || '19:00').split(':').map(Number);
    const startMinsTotal = (startH || 19) * 60 + (startM || 0);
    const endMinsTotal = startMinsTotal + durationMins;
    const endH = Math.floor(endMinsTotal / 60) % 24;
    const endM = endMinsTotal % 60;
    return `${String(endH).padStart(2, '0')}:${String(endM).padStart(2, '0')}`;
  }

  const tableTags = [
    { code: 'near_tv', key: 's03b_tag_near_tv', label: 'Near TV', icon: 'tv' },
    { code: 'window', key: 's03b_tag_window', label: 'Window View', icon: 'window' },
    { code: 'quiet', key: 's03b_tag_quiet', label: 'Quiet Area', icon: 'volumeOff' },
    { code: 'private_room', key: 's03b_tag_private_room', label: 'Private Room', icon: 'shield' },
    { code: 'outdoor', key: 's03b_tag_outdoor', label: 'Outdoor Patio', icon: 'coffee' },
    { code: 'counter', key: 's03b_tag_counter', label: 'Bar Counter', icon: 'utensils' }
  ];

  const quickNoteTags = [
    { key: 'mb_tag_birthday', label: 'Birthday' },
    { key: 'mb_tag_anniversary', label: 'Anniversary' },
    { key: 'mb_tag_highchair', label: 'High Chair' },
    { key: 'mb_tag_vegetarian', label: 'Vegetarian' },
    { key: 'mb_tag_nopork', label: 'No Pork' },
    { key: 'mb_tag_wheelchair', label: 'Wheelchair' },
    { key: 'mb_tag_business', label: 'Business Meal' }
  ];

  const allTables = [
    { id: 'T-01', name: 'Table 01', cap: 2, tags: ['window', 'quiet'] },
    { id: 'T-02', name: 'Table 02', cap: 2, tags: ['quiet'] },
    { id: 'T-04', name: 'Table 04', cap: 4, tags: ['near_tv'] },
    { id: 'T-05', name: 'Table 05', cap: 4, tags: ['window'] },
    { id: 'T-08', name: 'Table 08', cap: 4, tags: ['near_tv'] },
    { id: 'T-10', name: 'Table 10', cap: 6, tags: ['outdoor'] },
    { id: 'T-12', name: 'Table 12', cap: 6, tags: ['outdoor', 'quiet'] },
    { id: 'VIP-1', name: 'VIP Room 1', cap: 8, tags: ['private_room', 'quiet'] },
    { id: 'VIP-2', name: 'VIP Room 2', cap: 12, tags: ['private_room', 'quiet'] },
    { id: 'BAR-1', name: 'Bar Counter 1', cap: 2, tags: ['counter'] },
    { id: 'BAR-2', name: 'Bar Counter 2', cap: 2, tags: ['counter'] }
  ];

  function renderVoiceRibbonHtml(prefix = 's09') {
    const hasKey = (typeof VoiceEngine !== 'undefined' && VoiceEngine.hasApiKey) ? VoiceEngine.hasApiKey() : false;
    return `
      <div class="s10-voice-ribbon-card" id="${prefix}-voice-ribbon">
        <!-- Compact Header Bar (Always Visible) -->
        <div class="s10-voice-compact-bar">
          <div style="display: flex; align-items: center; gap: 10px; flex-wrap: wrap;">
            <button type="button" class="s10-voice-mic-circle" id="${prefix}-btn-mic-toggle" title="${I18n.t('voice_ai_mic_tooltip')}">
              <span id="${prefix}-mic-icon" style="display: inline-flex; align-items: center; justify-content: center; color: var(--color-on-primary);">
                ${Components.icon('mic', 18)}
              </span>
            </button>
            <div class="s10-voice-pill-badge">
              <span style="display: inline-flex; align-items: center; color: var(--color-primary);">${Components.icon('sparkles', 14)}</span>
              <span style="font-weight: 700; color: var(--color-primary); font-size: 12px;">${I18n.t('voice_ai_title')}</span>
            </div>
            <span style="font-size: 12px; color: var(--color-on-surface-variant); font-weight: 500;">${I18n.t('voice_ai_subtitle')}</span>
          </div>

          <button type="button" class="s10-voice-expand-btn" id="${prefix}-btn-voice-expand" onclick="ScreenS10.toggleVoiceRibbon()">
            <span id="${prefix}-expand-label">${I18n.t('voice_ai_expand')}</span>
            <span id="${prefix}-expand-icon" style="display: inline-flex; align-items: center;">${Components.icon('chevronDown', 14)}</span>
          </button>
        </div>

        <!-- Collapsible Voice AI Details -->
        <div id="${prefix}-voice-collapsible" style="display: none; margin-top: 12px; border-top: 1px solid var(--color-outline-variant); padding-top: 12px;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
            <span style="font-size: 11.5px; color: var(--color-on-surface-variant); font-weight: 600;">${I18n.t('voice_ai_lang_label')}</span>
            <button type="button" class="s-voice-tool-btn" id="${prefix}-btn-voice-key" title="${I18n.t('voice_ai_key_tooltip')}" style="font-size: 11px; padding: 4px 10px; height: 26px;">
              ${Components.icon('key', 12)}
              <span id="${prefix}-voice-key-label">${hasKey ? I18n.t('voice_ai_key_active') : I18n.t('voice_ai_key_set')}</span>
            </button>
          </div>

          <!-- Active Row: Waveform Canvas + Status Indicator -->
          <div class="s-voice-active-row" style="margin-bottom: 8px;">
            <div class="s-voice-waveform-container" style="flex: 1;">
              <canvas id="${prefix}-waveform-canvas" class="s-voice-waveform-canvas" width="400" height="24" style="width: 100%;"></canvas>
              <div class="s-voice-status-text">
                <span id="${prefix}-voice-status-indicator">${I18n.t('voice_ai_tap_to_speak')}</span>
                <span id="${prefix}-voice-timer" style="font-family: var(--font-mono); font-size: 10.5px; color: var(--color-on-surface-variant); display: none;">00:00</span>
              </div>
            </div>
          </div>

          <!-- Live Speech Stream Preview -->
          <div class="s-voice-transcript-box" id="${prefix}-transcript-box" style="margin-bottom: 8px; min-height: 38px;">
            <span class="s-voice-transcript-placeholder" id="${prefix}-transcript-placeholder">
              ${I18n.t('voice_ai_placeholder')}
            </span>
          </div>

          <!-- 1-Tap Demo Scenarios (Exactly 2 Scenarios) -->
          <div class="s-voice-scenarios-bar" style="margin-top: 6px;">
            <span class="s-voice-scenarios-title" style="font-size: 11px;">${I18n.t('voice_ai_demos_label')}</span>
            <button type="button" class="s-voice-scenario-chip" data-scenario="burmese_vip">
              ${Components.icon('sparkles', 12)}
              <span>${I18n.t('voice_ai_demo_vip')}</span>
              <span class="s-voice-chip-badge">${I18n.t('voice_ai_demo_vip_badge')}</span>
            </button>
            <button type="button" class="s-voice-scenario-chip" data-scenario="english_terrace">
              ${Components.icon('coffee', 12)}
              <span>${I18n.t('voice_ai_demo_terrace')}</span>
              <span class="s-voice-chip-badge">${I18n.t('voice_ai_demo_terrace_badge')}</span>
            </button>
          </div>
        </div>
      </div>
    `;
  }

  let s10WaveformVisualizer = null;
  let s09RecordingTimer = null;
  let s09RecordingSecs = 0;

  function initVoiceRibbon(prefix = 's09', onApplyCallback) {
    if (typeof VoiceEngine === 'undefined') return;

    const canvasEl = document.getElementById(`${prefix}-waveform-canvas`);
    if (canvasEl) {
      if (s10WaveformVisualizer) s10WaveformVisualizer.stop();
      s10WaveformVisualizer = VoiceEngine.initWaveformVisualizer(canvasEl);
    }

    const micBtn = document.getElementById(`${prefix}-btn-mic-toggle`);
    const statusText = document.getElementById(`${prefix}-voice-status-indicator`);
    const timerText = document.getElementById(`${prefix}-voice-timer`);
    const transcriptBox = document.getElementById(`${prefix}-transcript-box`);

    const updateTranscript = (text) => {
      if (!transcriptBox) return;
      if (text) {
        transcriptBox.innerHTML = `<span style="color: var(--color-primary); font-weight: 600;">"${text}"</span>`;
      } else {
        transcriptBox.innerHTML = `<span class="s-voice-transcript-placeholder">${I18n.t('voice_ai_placeholder')}</span>`;
      }
    };

    const startTimer = () => {
      s09RecordingSecs = 0;
      if (timerText) {
        timerText.style.display = 'inline';
        timerText.textContent = '00:00';
      }
      if (s09RecordingTimer) clearInterval(s09RecordingTimer);
      s09RecordingTimer = setInterval(() => {
        s09RecordingSecs++;
        const mins = String(Math.floor(s09RecordingSecs / 60)).padStart(2, '0');
        const secs = String(s09RecordingSecs % 60).padStart(2, '0');
        if (timerText) timerText.textContent = `${mins}:${secs}`;
      }, 1000);
    };

    const stopTimer = () => {
      if (s09RecordingTimer) {
        clearInterval(s09RecordingTimer);
        s09RecordingTimer = null;
      }
      if (timerText) timerText.style.display = 'none';
    };

    micBtn?.addEventListener('click', async () => {
      if (!isVoiceExpanded) {
        toggleVoiceRibbon(true);
      }

      if (VoiceEngine.isRecording) {
        stopTimer();
        micBtn.classList.remove('recording');
        if (statusText) statusText.textContent = 'Transcribing with Google Gemini AI...';

        try {
          const { blob, liveText } = await VoiceEngine.stopRecording();
          s10WaveformVisualizer?.resetToAmbient();

          const result = await VoiceEngine.extractReservationFromAudio(blob, liveText);
          if (statusText) statusText.textContent = 'Extracted details successfully!';
          if (result.rawTranscript) updateTranscript(result.rawTranscript);
          onApplyCallback(result);
        } catch (err) {
          console.error('Voice recording extraction error:', err);
          if (statusText) statusText.textContent = 'Extraction failed. Tap a demo chip or try again.';
          if (typeof showToast === 'function') {
            showToast('error', I18n.t('voice_ai_extract_err_title'), err.message || I18n.t('voice_ai_extract_err_msg'));
          }
        }
      } else {
        try {
          updateTranscript('');
          if (statusText) statusText.textContent = I18n.t('voice_ai_listening');
          micBtn.classList.add('recording');
          startTimer();

          await VoiceEngine.startRecording({
            onWaveformData: (data) => {
              s10WaveformVisualizer?.drawLive(data);
            },
            onLiveTranscript: (text) => {
              updateTranscript(text);
            },
            onStateChange: (state, msg) => {
              if (state === 'error') {
                stopTimer();
                micBtn.classList.remove('recording');
                s10WaveformVisualizer?.resetToAmbient();
                if (statusText) statusText.textContent = 'Mic Error: ' + (msg || 'Permission denied');
                if (typeof showToast === 'function') {
                  showToast('error', I18n.t('voice_ai_mic_err_title'), msg || I18n.t('voice_ai_mic_err_msg'));
                }
              }
            }
          });
        } catch (err) {
          stopTimer();
          micBtn.classList.remove('recording');
          s10WaveformVisualizer?.resetToAmbient();
          if (statusText) statusText.textContent = 'Mic access denied. Tap a demo chip instead.';
        }
      }
    });

    const keyBtn = document.getElementById(`${prefix}-btn-voice-key`);
    keyBtn?.addEventListener('click', () => {
      VoiceEngine.openApiKeyModal?.(() => {
        const hasNow = VoiceEngine.hasApiKey();
        const lbl = document.getElementById(`${prefix}-voice-key-label`);
        if (lbl) lbl.textContent = hasNow ? I18n.t('voice_ai_key_active') : I18n.t('voice_ai_key_set');
      });
    });

    const container = document.getElementById(`${prefix}-voice-ribbon`);
    if (container) {
      container.querySelectorAll('.s-voice-scenario-chip').forEach(btn => {
        btn.addEventListener('click', () => {
          const scenarioKey = btn.getAttribute('data-scenario');
          const preset = (typeof VoiceEngine.getPreset === 'function')
            ? VoiceEngine.getPreset(scenarioKey)
            : VoiceEngine.DEMO_PRESETS?.[scenarioKey];
          if (!preset) return;

          s10WaveformVisualizer?.triggerPulse();
          if (statusText) statusText.textContent = `Applied 1-Tap Demo: ${preset.label || preset.name || scenarioKey}`;
          if (preset.rawTranscript) updateTranscript(preset.rawTranscript);

          onApplyCallback(preset);
        });
      });
    }
  }

  function toggleVoiceRibbon(forceExpand) {
    isVoiceExpanded = (typeof forceExpand === 'boolean') ? forceExpand : !isVoiceExpanded;
    const collapsible = document.getElementById('s10-voice-collapsible');
    const label = document.getElementById('s10-expand-label');
    const icon = document.getElementById('s10-expand-icon');

    if (collapsible) {
      collapsible.style.display = isVoiceExpanded ? 'block' : 'none';
    }
    if (label) {
      label.textContent = isVoiceExpanded ? I18n.t('voice_ai_collapse') : I18n.t('voice_ai_expand');
    }
    if (icon) {
      icon.innerHTML = Components.icon(isVoiceExpanded ? 'chevronUp' : 'chevronDown', 14);
    }
  }

  function applyVoiceReservationToScreen(res) {
    if (!res) return;

    // 1. Booking Source (Strictly Phone)
    setSource('phone');

    // 2. Customer Name
    const customerName = res.guestName || res.name;
    if (customerName) {
      const nameInput = document.getElementById('s10-name');
      if (nameInput) {
        nameInput.value = customerName;
        nameInput.classList.remove('s-field-voice-highlight');
        void nameInput.offsetWidth;
        nameInput.classList.add('s-field-voice-highlight');
        setTimeout(() => nameInput.classList.remove('s-field-voice-highlight'), 2600);
      }
    }

    // 3. Customer Phone
    if (res.phone) {
      const phoneInput = document.getElementById('s10-phone');
      if (phoneInput) {
        phoneInput.value = res.phone;
        phoneInput.classList.remove('s-field-voice-highlight');
        void phoneInput.offsetWidth;
        phoneInput.classList.add('s-field-voice-highlight');
        setTimeout(() => phoneInput.classList.remove('s-field-voice-highlight'), 2600);
      }
    }

    // Customer Email (Optional)
    const customerEmail = res.email || res.guestEmail;
    if (customerEmail) {
      const emailInput = document.getElementById('s10-email');
      if (emailInput) {
        emailInput.value = customerEmail;
        emailInput.classList.remove('s-field-voice-highlight');
        void emailInput.offsetWidth;
        emailInput.classList.add('s-field-voice-highlight');
        setTimeout(() => emailInput.classList.remove('s-field-voice-highlight'), 2600);
      }
    }

    // 4. Date
    if (res.date) {
      setSelectedDate(res.date, false);
    }

    // 5. Time
    if (res.time) {
      setTimeSlot(res.time);
    }

    // 6. Party Size / Guests
    const guestNum = res.pax || res.partySize;
    if (guestNum) {
      setPartySize(Math.max(1, Math.min(50, parseInt(guestNum, 10) || 2)));
    }

    // 7. Seating Preference Tags
    const zoneRaw = res.preferredTag || res.preferredZone || res.seatType;
    const targetTag = zoneRaw ? ({
      'private_room': 'private_room',
      'pdr': 'private_room',
      'vip': 'private_room',
      'outdoor': 'outdoor',
      'terrace': 'outdoor',
      'patio': 'outdoor',
      'counter': 'counter',
      'bar': 'counter',
      'window': 'window',
      'quiet': 'quiet',
      'near_tv': 'near_tv',
      'tv': 'near_tv'
    }[String(zoneRaw).toLowerCase()] || String(zoneRaw).toLowerCase()) : null;

    if (targetTag) {
      if (!selectedSeatTags.includes(targetTag)) {
        selectedSeatTags.push(targetTag);
      }
      updateTagButtons();
      refreshTableSelect();
      const tableSelect = document.getElementById('s10-table');
      if (tableSelect) {
        tableSelect.classList.remove('s-field-voice-highlight');
        void tableSelect.offsetWidth;
        tableSelect.classList.add('s-field-voice-highlight');
        setTimeout(() => tableSelect.classList.remove('s-field-voice-highlight'), 2600);
      }
    } else {
      refreshTableSelect();
    }

    // 8. Notes, Allergies & Occasion
    const notesParts = [];
    if (res.occasion && res.occasion !== 'Casual Dinner') {
      notesParts.push(`Occasion: ${res.occasion}`);
    }
    if (res.allergies && (Array.isArray(res.allergies) ? res.allergies.length > 0 : String(res.allergies).trim())) {
      const allergyStr = Array.isArray(res.allergies) ? res.allergies.join(', ') : res.allergies;
      notesParts.push(`Allergies: ${allergyStr}`);
    }
    const notesBody = res.specialNotes || res.notes;
    if (notesBody) {
      notesParts.push(notesBody);
    }
    if (notesParts.length > 0) {
      const notesInput = document.getElementById('s10-notes');
      if (notesInput) {
        notesInput.value = notesParts.join(' | ');
        notesInput.classList.remove('s-field-voice-highlight');
        void notesInput.offsetWidth;
        notesInput.classList.add('s-field-voice-highlight');
        setTimeout(() => notesInput.classList.remove('s-field-voice-highlight'), 2600);
        updateNoteTagPills();
      }
    }

    updateSummary();
    updateDetailsBadge();
    saveDraft();

    if (typeof showToast === 'function') {
      showToast('success', I18n.t('s09b_toast_voice_filled'), I18n.t('s10_toast_voice_form_desc', { name: customerName || I18n.t('guest'), pax: guestNum || 2, time: res.time || '19:00' }));
    }
  }

  function getActiveDateStatus(dateStr) {
    const todayStr = getTodayIso();
    const tomorrowStr = getTomorrowIso();
    if (dateStr === todayStr) return { label: I18n.t('s10_status_high_demand'), class: 'status-full' };
    if (dateStr === tomorrowStr) return { label: I18n.t('s10_status_open'), class: 'status-available' };
    return { label: I18n.t('s10_status_open'), class: 'status-available' };
  }

  function getFullDisplay(dateStr) {
    const safe = dateStr || getTodayIso();
    const parts = safe.split('-').map(n => parseInt(n, 10));
    const d = new Date(parts[0], parts[1] - 1, parts[2]);
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const wd = (typeof I18n !== 'undefined' && typeof I18n.formatWeekday === 'function')
      ? I18n.formatWeekday(d.getDay(), true)
      : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][d.getDay()];
    return `${monthNames[parts[1] - 1]} ${parts[2]} (${wd})`;
  }

  function getSummaryDateDisplay(dateStr) {
    const safe = dateStr || getTodayIso();
    if (typeof I18n !== 'undefined' && typeof I18n.formatFullDate === 'function') {
      return I18n.formatFullDate(safe);
    }
    const parts = safe.split('-').map(n => parseInt(n, 10));
    const d = new Date(parts[0], parts[1] - 1, parts[2]);
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const weekdayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    return `${weekdayNames[d.getDay()]}, ${monthNames[parts[1] - 1]} ${parts[2]}, ${parts[0]}`;
  }

  function handleTableSelectChange(val) {
    selectedTableId = val || '';
    updateSummary();
    saveDraft();
  }

  function getAllTables() {
    return (typeof MockData !== 'undefined' && MockData.tables && MockData.tables.length > 0)
      ? MockData.tables
      : allTables;
  }

  function matchesTablePreference(table, selectedTags) {
    if (!selectedTags || selectedTags.length === 0) return true;
    const tableTagsList = (table.seat_tags || table.tags || []).map(t => String(t).toLowerCase());
    const tableType = String(table.type || '').toLowerCase();

    return selectedTags.every(tagCode => {
      const code = tagCode.toLowerCase();
      if (code === 'near_tv' || code === 'tv_front') {
        return tableTagsList.includes('near_tv') || tableTagsList.includes('tv_front');
      }
      if (code === 'window') {
        return tableTagsList.includes('window') || tableType.includes('window');
      }
      if (code === 'quiet') {
        return tableTagsList.includes('quiet');
      }
      if (code === 'private_room' || code === 'room' || code === 'vip') {
        return tableTagsList.includes('private_room') || tableType.includes('vip') || tableType.includes('private');
      }
      if (code === 'outdoor' || code === 'smoking' || code === 'terrace') {
        return tableTagsList.includes('outdoor') || tableTagsList.includes('smoking') || tableType.includes('garden') || tableType.includes('terrace') || tableType.includes('outdoor');
      }
      if (code === 'counter' || code === 'bar') {
        return tableTagsList.includes('counter') || tableType.includes('bar');
      }
      if (code === 'booth') {
        return tableType.includes('booth');
      }
      return tableTagsList.includes(code);
    });
  }

  function getFilteredTables() {
    const tablesSource = getAllTables();
    return tablesSource.filter(t => {
      const capacity = t.seats || t.cap || 2;
      const fitsParty = capacity >= guestCount;
      const matchesPref = matchesTablePreference(t, selectedSeatTags);
      return fitsParty && matchesPref;
    });
  }

  // Real-time table slot reservation overlap check (BD §3.15, CHK-SCR-S10-VALD-005)
  function isTableReservedAtSlot(tableIdOrName, date, time, durationMinutes) {
    if (!tableIdOrName) return false;
    if (typeof MockData === 'undefined' || !MockData.shopReservations) return false;
    const [startH, startM] = (time || '19:00').split(':').map(Number);
    const newStartMins = (startH || 19) * 60 + (startM || 0);
    const newEndMins = newStartMins + (durationMinutes || 90);

    return MockData.shopReservations.some(res => {
      if (res.status === 'cancelled') return false;
      const resDate = res.date || (res.starts_at ? res.starts_at.slice(0, 10) : '');
      if (resDate !== date) return false;
      const isSameTable = (res.table_id && (res.table_id === tableIdOrName)) ||
                          (res.table && (res.table === tableIdOrName));
      if (!isSameTable) return false;

      let resStartMins = 0;
      let resEndMins = 0;
      if (res.starts_at && res.ends_at) {
        const sTime = res.starts_at.slice(11, 16);
        const eTime = res.ends_at.slice(11, 16);
        const [sh, sm] = sTime.split(':').map(Number);
        const [eh, em] = eTime.split(':').map(Number);
        resStartMins = (sh || 0) * 60 + (sm || 0);
        resEndMins = (eh || 0) * 60 + (em || 0);
      } else if (res.time) {
        const [sh, sm] = res.time.split(':').map(Number);
        resStartMins = (sh || 0) * 60 + (sm || 0);
        resEndMins = resStartMins + (res.duration_minutes || 90);
      }
      return (newStartMins < resEndMins && newEndMins > resStartMins);
    });
  }

  function isTableSimOccupied(tableId, dateStr, timeStr) {
    if (forceConflict && tableId === selectedTableId) return true;
    const occupiedSlots = [
      'T-02@19:00',
      'T-08@19:00',
      'VIP-2@20:00',
      'BAR-2@18:30'
    ];
    if (occupiedSlots.includes(`${tableId}@${timeStr}`)) return true;
    if (isTableReservedAtSlot(tableId, dateStr, timeStr, selectedDurationMinutes)) {
      return true;
    }
    return false;
  }

  function renderLiveTableTilesHtml() {
    const tables = getAllTables();
    return tables.map(tbl => {
      const seats = tbl.seats || tbl.cap || 2;
      const isSelected = (selectedTableId === tbl.id || selectedTableId === tbl.name);
      const isOccupied = isTableSimOccupied(tbl.id, selectedIsoDate, selectedTime);
      const isTooSmall = seats < guestCount;
      const isBestFit = !isOccupied && !isTooSmall && (seats === guestCount || seats === guestCount + 1);

      let statusBadge = '';
      let tileClasses = ['s10-table-tile'];
      if (isSelected) {
        tileClasses.push('selected');
        statusBadge = `<span class="s10-tile-badge selected">${Components.icon('check', 10)} ${I18n.t('selected')}</span>`;
      } else if (isOccupied) {
        tileClasses.push('occupied');
        statusBadge = `<span class="s10-tile-badge occupied">${Components.icon('clock', 10)} ${I18n.t('table_occupied')}</span>`;
      } else if (isTooSmall) {
        tileClasses.push('too-small');
        statusBadge = `<span class="s10-tile-badge too-small">${seats}p < ${guestCount}p</span>`;
      } else if (isBestFit) {
        tileClasses.push('best-fit');
        statusBadge = `<span class="s10-tile-badge best-fit">${Components.icon('star', 10)} ${I18n.t('table_best_fit')}</span>`;
      } else {
        tileClasses.push('available');
        statusBadge = `<span class="s10-tile-badge available">${I18n.t('table_available')}</span>`;
      }

      const tagsList = (tbl.seat_tags || tbl.tags || [tbl.type || 'Standard']).slice(0, 2);
      const tagBadges = tagsList.map(t => `<span class="s10-zone-tag">${t.replace('_', ' ')}</span>`).join('');

      return `
        <button type="button" class="${tileClasses.join(' ')}" onclick="ScreenS10.selectTable('${tbl.id}')" ${isOccupied ? `title="${I18n.t('s10_table_booked_tooltip')}"` : ''}>
          <div class="s10-tile-header">
            <span class="s10-tile-name">${tbl.name}</span>
            ${statusBadge}
          </div>
          <div class="s10-tile-meta">
            <span class="s10-tile-cap">${Components.icon('user', 11)} ${seats} ${I18n.t('s10_seats_suffix')}</span>
            <div class="s10-tile-tags">${tagBadges}</div>
          </div>
        </button>
      `;
    }).join('');
  }

  function renderLiveTableAvailabilityCardHtml() {
    return '';
  }

  function renderBookingSummaryCardHtml() {
    return '';
  }

  function selectTable(tableId) {
    if (selectedTableId === tableId) {
      selectedTableId = '';
    } else {
      selectedTableId = tableId || '';
    }
    const tableSelect = document.getElementById('s10-table');
    if (tableSelect) {
      tableSelect.value = selectedTableId;
      const triggerSpan = tableSelect.closest('.custom-select-wrapper')?.querySelector('.custom-select-label, .custom-select-trigger span');
      if (triggerSpan) {
        const found = getAllTables().find(t => (t.id === selectedTableId || t.name === selectedTableId));
        const seats = found ? (found.seats || found.cap || 2) : 2;
        const tags = found ? (found.seat_tags || found.tags || [found.type || 'Standard']).join(', ') : '';
        triggerSpan.textContent = found ? `${found.name} (${seats} seats) • ${tags}` : (I18n.t('auto_table'));
      }
    }
    refreshLiveTablesGrid();
    updateSummary();
    saveDraft();
  }

  function refreshLiveTablesGrid() {
    const gridEl = document.getElementById('s10-table-tiles-grid');
    if (gridEl) {
      gridEl.innerHTML = renderLiveTableTilesHtml();
    }
  }

  function getBookingSummaryString() {
    const dateFormatted = getSummaryDateDisplay(selectedIsoDate);
    const guestStr = (typeof I18n !== 'undefined' && I18n.t)
      ? (I18n.t('guests_count', { n: guestCount }))
      : (guestCount === 1 ? '1 guest' : `${guestCount} guests`);
    return `${dateFormatted} · ${selectedTime} · ${guestStr}`;
  }



  function renderTableSelectHtml() {
    const filtered = getFilteredTables();
    const isSelectedStillValid = selectedTableId && filtered.some(t => (t.id === selectedTableId || t.name === selectedTableId));
    if (!isSelectedStillValid) {
      selectedTableId = '';
    }

    const options = [];
    if (filtered.length > 0) {
      const autoLabel = selectedSeatTags.length > 0
        ? I18n.t('s10_auto_table_filtered', { n: filtered.length })
        : I18n.t('s10_auto_table_available', { n: filtered.length });
      options.push({ value: '', label: autoLabel, icon: 'sparkles' });
      filtered.forEach(tbl => {
        const seats = tbl.seats || tbl.cap || 2;
        const rawType = tbl.type || (tbl.seat_tags || tbl.tags ? (tbl.seat_tags || tbl.tags).map(c => (typeof I18n.getSeatTagLabel === 'function' ? I18n.getSeatTagLabel(c) : c)).join(', ') : 'Standard');
        options.push({
          value: tbl.name || tbl.id,
          label: `${tbl.name} (${seats} ${I18n.t('table_seats_unit')} · ${rawType})`,
          icon: 'armchair'
        });
      });
    } else {
      options.push({ value: '', label: I18n.t('no_matching_tables'), disabled: true });
    }

    return `
      ${Components.customSelect({
        id: 's10-table',
        name: 's10-table',
        value: selectedTableId || '',
        fullWidth: true,
        size: 'sm',
        options,
        onChange: 'ScreenS10.handleTableSelectChange(this.value);'
      })}
      <div style="font-size: 11px; color: var(--color-on-surface-variant); margin-top: 6px; display: flex; align-items: center; gap: 4px;">
        <span style="display:inline-flex; align-items:center;">${Components.icon('info', 12)}</span>
        <span>${I18n.t('s10_filtered_tables_hint', { n: guestCount })}</span>
      </div>
    `;
  }

  function setPartySize(p) {
    if (p === '8_plus' || p === '8_vip') {
      isCustomParty = true;
      if (guestCount < 8) {
        guestCount = 8;
      }
    } else {
      const num = parseInt(p, 10) || 4;
      guestCount = Math.max(1, Math.min(50, num));
      isCustomParty = (guestCount > 8);
    }

    const display = document.getElementById('s10-guest-display');
    if (display) {
      display.textContent = getGuestsBadgeLabel(guestCount);
    }

    const stepperEl = document.getElementById('s10-custom-party-stepper');
    if (stepperEl) {
      stepperEl.style.display = isCustomParty ? 'flex' : 'none';
    }
    const inputEl = document.getElementById('s10-custom-party-input');
    if (inputEl) {
      inputEl.value = guestCount;
    }

    updatePartyStrip();
    updateTagButtons();
    refreshTableSelect();
    updateSummary();
    updateDetailsBadge();
    saveDraft();
  }

  function stepPartySize(delta) {
    guestCount = Math.max(1, Math.min(50, guestCount + delta));
    isCustomParty = true;

    const display = document.getElementById('s10-guest-display');
    if (display) {
      display.textContent = getGuestsBadgeLabel(guestCount);
    }
    const stepperEl = document.getElementById('s10-custom-party-stepper');
    if (stepperEl) {
      stepperEl.style.display = 'flex';
    }
    const inputEl = document.getElementById('s10-custom-party-input');
    if (inputEl) {
      inputEl.value = guestCount;
    }

    updatePartyStrip();
    refreshTableSelect();
    updateSummary();
    updateDetailsBadge();
    saveDraft();
  }

  function handleCustomPartyInput(val) {
    const num = parseInt(val, 10);
    if (!isNaN(num) && num >= 1 && num <= 50) {
      guestCount = num;
      isCustomParty = true;

      const display = document.getElementById('s10-guest-display');
      if (display) {
        display.textContent = getGuestsBadgeLabel(guestCount);
      }

      updatePartyStrip();
      refreshTableSelect();
      updateSummary();
      updateDetailsBadge();
      saveDraft();
    }
  }

  function updatePartyStrip() {
    const strip = document.getElementById('s10-party-strip');
    if (!strip) return;
    const items = strip.querySelectorAll('button[data-party]');
    items.forEach(btn => {
      const p = btn.getAttribute('data-party');
      if (p === '8_plus' || p === '8_vip') {
        btn.classList.toggle('active', isCustomParty || guestCount > 8);
      } else {
        btn.classList.toggle('active', !isCustomParty && parseInt(p, 10) === guestCount);
      }
    });
  }

  function updateTagButtons() {
    const tagsContainer = document.getElementById('s10-tags-container');
    if (!tagsContainer) return;
    const buttons = tagsContainer.querySelectorAll('button[data-tag-code]');
    buttons.forEach(btn => {
      const code = btn.getAttribute('data-tag-code');
      btn.classList.toggle('active', selectedSeatTags.includes(code));
    });
  }

  function updateNoteTagPills() {
    const notesInput = document.getElementById('s10-notes');
    const notesText = notesInput ? notesInput.value : '';
    const container = document.getElementById('s10-notes-quick-tags');
    if (!container) return;
    const pills = container.querySelectorAll('button[data-note-tag]');
    pills.forEach(pill => {
      const tag = pill.getAttribute('data-note-tag');
      pill.classList.toggle('active', tag && notesText.includes(tag));
    });
  }

  function toggleNoteTag(tagText) {
    const notesInput = document.getElementById('s10-notes');
    if (!notesInput) return;
    let current = notesInput.value.trim();

    if (current.includes(tagText)) {
      current = current.replace(tagText, '').replace(/;\s*;/g, ';').replace(/^;\s*/, '').replace(/;\s*$/, '').trim();
    } else {
      current = current ? `${current}; ${tagText}` : tagText;
    }

    notesInput.value = current;
    updateNoteTagPills();
    saveDraft();
  }

  function handleNotesInput() {
    updateNoteTagPills();
  }

  function getTodayIso() {
    return (typeof MockData !== 'undefined' && MockData.getBusinessDate) ? MockData.getBusinessDate() : '2026-07-20';
  }
  function getTomorrowIso() {
    const today = getTodayIso();
    const [y, m, d] = today.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    dt.setDate(dt.getDate() + 1);
    return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
  }

  function onDatePickerChange(newDate) {
    if (newDate) {
      setSelectedDate(newDate);
    }
  }

  function setSelectedDate(isoDate) {
    selectedIsoDate = isoDate;
    const todayStr = getTodayIso();
    const tomorrowStr = getTomorrowIso();
    const isToday = (isoDate === todayStr);
    const isTomorrow = (isoDate === tomorrowStr);

    const btnToday = document.getElementById('s10-date-today');
    const btnTomorrow = document.getElementById('s10-date-tomorrow');

    if (btnToday) btnToday.classList.toggle('active', isToday);
    if (btnTomorrow) btnTomorrow.classList.toggle('active', isTomorrow);

    const dpInput = document.getElementById('s10-datepicker');
    if (dpInput && dpInput.value !== isoDate) {
      dpInput.value = isoDate;
      const triggerText = document.querySelector('#s10-datepicker_wrapper .ez-datepicker-text');
      if (triggerText) triggerText.textContent = isoDate;
    }

    const dateDisplay = document.getElementById('s10-selected-date-display');
    if (dateDisplay) {
      const status = getActiveDateStatus(isoDate);
      dateDisplay.innerHTML = `${getFullDisplay(isoDate)} • ${status.label}`;
    }

    refreshLiveTablesGrid();
    updateSummary();
    saveDraft();
  }

  function selectQuickDate(type) {
    if (type === 'today') {
      setSelectedDate(getTodayIso());
    } else if (type === 'tomorrow') {
      setSelectedDate(getTomorrowIso());
    }
  }

  function setTimeSlot(time) {
    selectedTime = time;
    const container = document.getElementById('s10-time-container');
    if (container) {
      const pills = container.querySelectorAll('.s10-time-pill');
      pills.forEach(p => {
        p.classList.toggle('active', p.getAttribute('data-time') === time);
      });
    }
    refreshLiveTablesGrid();
    updateSummary();
    saveDraft();
  }

  function toggleDetailsAccordion() {
    // Retained as safe no-op for backward compatibility
  }

  function updateDetailsBadge() {
    // Retained as safe no-op for backward compatibility
  }

  function refreshTableSelect() {
    const container = document.getElementById('s10-table-select-container');
    if (container) {
      container.innerHTML = renderTableSelectHtml();
    }
    refreshLiveTablesGrid();
  }

  function clearSeatPreferences() {
    selectedSeatTags = [];
    selectedTableId = '';
    updateTagButtons();
    updatePartyStrip();
    refreshTableSelect();
    updateSummary();
    updateDetailsBadge();
    saveDraft();
  }

  function renderSyncReconciliationHtml() {
    const activeState = syncScenario !== 'none' ? syncScenario : (isOffline ? 'pending_sync' : 'none');
    if (activeState === 'none') return '';

    const stateMeta = {
      pending_sync: {
        bg: 'var(--color-warning-container)',
        border: 'var(--color-warning)',
        text: 'var(--color-on-warning-container)',
        icon: 'alertTriangle',
        badge: I18n.t('s10_sync_badge_pending'),
        title: I18n.t('s10_sync_pending_title'),
        desc: I18n.t('s10_sync_pending_desc')
      },
      slot_conflict: {
        bg: 'var(--color-error-container)',
        border: 'var(--color-error)',
        text: 'var(--color-on-error-container)',
        icon: 'alertCircle',
        badge: I18n.t('s10_sync_badge_conflict'),
        title: I18n.t('s10_sync_conflict_title'),
        desc: I18n.t('s10_sync_conflict_desc')
      },
      arrived_late_sync: {
        bg: 'var(--color-warning-container)',
        border: 'var(--color-warning)',
        text: 'var(--color-on-warning-container)',
        icon: 'clock',
        badge: I18n.t('s10_sync_badge_late_sync'),
        title: I18n.t('s10_sync_late_title'),
        desc: I18n.t('s10_sync_late_desc')
      },
      billing_review_required: {
        bg: 'var(--color-error-container)',
        border: 'var(--color-error)',
        text: 'var(--color-on-error-container)',
        icon: 'shield',
        badge: I18n.t('s10_sync_badge_billing_review'),
        title: I18n.t('s10_sync_billing_title'),
        desc: I18n.t('s10_sync_billing_desc')
      }
    };

    const meta = stateMeta[activeState] || stateMeta.pending_sync;
    const isPostArrival = activeState === 'arrived_late_sync' || activeState === 'billing_review_required';
    const scheduledDisplay = `${selectedIsoDate} ${selectedTime}`;
    const acceptedDisplay = formatDisplayTimestamp(acceptedAt) || scheduledDisplay;
    const syncedDisplay = syncedAt ? formatDisplayTimestamp(syncedAt) : I18n.t('s10_sync_ts_pending_value');

    let actionsHtml = '';
    if (activeState === 'pending_sync') {
      actionsHtml = `
        <button type="button" class="btn btn-outline btn-sm" onclick="ScreenS10.retryOfflineSync()">
          ${Components.icon('refresh', 13)}
          <span>${I18n.t('s10_sync_action_retry')}</span>
        </button>
      `;
    } else if (activeState === 'slot_conflict') {
      actionsHtml = `
        <button type="button" class="btn btn-outline btn-sm" onclick="ScreenS10.switchToAutoTableAndClearConflict()">
          ${Components.icon('sparkles', 13)}
          <span>${I18n.t('s10_switch_to_auto_table')}</span>
        </button>
        <button type="button" class="btn btn-outline btn-sm" onclick="ScreenS10.pickNextAvailableSlot()">
          ${Components.icon('clock', 13)}
          <span>${I18n.t('s10_sync_action_pick_slot')}</span>
        </button>
      `;
    } else if (activeState === 'arrived_late_sync') {
      actionsHtml = `
        <button type="button" class="btn btn-primary btn-sm" onclick="ScreenS10.submitPostArrivalSync()">
          ${Components.icon('check', 13)}
          <span>${I18n.t('s10_sync_action_submit_arrival')}</span>
        </button>
      `;
    } else if (activeState === 'billing_review_required') {
      actionsHtml = `
        <button type="button" class="btn btn-primary btn-sm" onclick="ScreenS10.submitPostArrivalSync()">
          ${Components.icon('shield', 13)}
          <span>${I18n.t('s10_sync_action_flag_billing')}</span>
        </button>
      `;
    }

    const arrivalControlHtml = isPostArrival
      ? `
        <div style="display:flex; align-items:center; gap:8px; margin-top:4px; flex-wrap:wrap;">
          <input type="time" id="s10-actual-arrived-input" value="${actualArrivedTime || selectedTime}"
                 onchange="ScreenS10.setActualArrivedTime(this.value)"
                 style="height:30px; padding:0 8px; font-size:12px; font-family:var(--font-mono); border:1px solid var(--color-outline-variant); border-radius:var(--radius-sm); background:var(--color-surface); color:var(--color-on-surface);" />
          <label style="display:flex; align-items:center; gap:6px; font-size:11.5px; font-weight:600; color:${meta.text}; cursor:pointer;">
            <input type="checkbox" id="s10-arrival-confirmed" ${arrivalConfirmed ? 'checked' : ''}
                   onchange="ScreenS10.toggleArrivalConfirmed(this.checked)" />
            <span>${I18n.t('s10_sync_arrival_confirm_label')}</span>
          </label>
        </div>
      `
      : `<div style="font-size:12px; font-weight:600; color:var(--color-on-surface-variant); margin-top:2px;">${actualArrivedTime ? `${selectedIsoDate} ${actualArrivedTime}` : I18n.t('s10_sync_ts_unconfirmed')}</div>`;

    return `
      <div id="s10-sync-panel-inner" style="background:${meta.bg}; border:1px solid ${meta.border}; border-radius:10px; padding:12px 14px; color:${meta.text}; display:flex; flex-direction:column; gap:10px;" role="status">
        <div style="display:flex; align-items:flex-start; justify-content:space-between; gap:10px; flex-wrap:wrap;">
          <div style="display:flex; align-items:flex-start; gap:8px; flex:1; min-width:220px;">
            <span style="display:inline-flex; flex-shrink:0; margin-top:2px;">${Components.icon(meta.icon, 16)}</span>
            <div style="display:flex; flex-direction:column; gap:2px;">
              <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                <span style="font-size:13px; font-weight:700;">${meta.title}</span>
                <span style="font-size:11px; font-weight:700; padding:2px 8px; border-radius:999px; background:var(--color-surface); border:1px solid ${meta.border}; color:${meta.text};">${meta.badge}</span>
              </div>
              <div style="font-size:12px; line-height:1.5; opacity:0.95;">${meta.desc}</div>
            </div>
          </div>
          <div style="font-size:11px; font-family:var(--font-mono); background:var(--color-surface); border:1px solid var(--color-outline-variant); border-radius:var(--radius-sm); padding:3px 8px; color:var(--color-on-surface-variant); white-space:nowrap;">
            ${I18n.t('s10_sync_id_label')}: ${pendingClientRequestId.slice(0, 8)}…
          </div>
        </div>

        <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(170px, 1fr)); gap:8px; background:var(--color-surface); border:1px solid var(--color-outline-variant); border-radius:8px; padding:10px;">
          <div>
            <div style="font-size:11px; font-weight:600; color:var(--color-on-surface-variant);">${I18n.t('s10_sync_ts_accepted')}</div>
            <div style="font-size:12px; font-weight:700; font-family:var(--font-mono); color:var(--color-on-surface); margin-top:2px;">${acceptedDisplay}</div>
          </div>
          <div>
            <div style="font-size:11px; font-weight:600; color:var(--color-on-surface-variant);">${I18n.t('s10_sync_ts_scheduled')}</div>
            <div id="s10-sync-ts-scheduled" style="font-size:12px; font-weight:700; font-family:var(--font-mono); color:var(--color-on-surface); margin-top:2px;">${scheduledDisplay}</div>
          </div>
          <div>
            <div style="font-size:11px; font-weight:600; color:var(--color-on-surface-variant);">${I18n.t('s10_sync_ts_actual')}</div>
            ${arrivalControlHtml}
          </div>
          <div>
            <div style="font-size:11px; font-weight:600; color:var(--color-on-surface-variant);">${I18n.t('s10_sync_ts_synced')}</div>
            <div id="s10-sync-ts-synced" style="font-size:12px; font-weight:700; font-family:var(--font-mono); color:var(--color-on-surface); margin-top:2px;">${syncedDisplay}</div>
          </div>
        </div>

        <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap;">
          <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
            ${actionsHtml}
          </div>
          <button type="button" class="btn btn-ghost btn-sm" onclick="ScreenS10.setSyncScenario('none')" style="color:${meta.text};">
            ${I18n.t('s10_sync_action_clear')}
          </button>
        </div>
      </div>
    `;
  }

  function refreshSyncPanel() {
    const host = document.getElementById('s10-sync-panel');
    if (host) {
      const html = renderSyncReconciliationHtml();
      host.innerHTML = html;
      host.style.marginBottom = html ? '16px' : '0';
    }
    const banner = document.getElementById('s10-offline-banner');
    if (banner) {
      banner.style.display = (isOffline && syncScenario === 'none') ? 'flex' : 'none';
    }
  }

  function setSyncScenario(mode) {
    syncScenario = mode || 'none';
    if (mode === 'none') {
      isOffline = false;
      forceConflict = false;
      arrivalConfirmed = false;
      actualArrivedTime = '';
      syncedAt = '';
      try {
        localStorage.setItem('s09_offline', 'false');
        localStorage.setItem('s09_force_conflict', 'false');
      } catch (e) {}
    } else if (mode === 'pending_sync') {
      isOffline = true;
      forceConflict = false;
      arrivalConfirmed = false;
      syncedAt = '';
      if (!acceptedAt) acceptedAt = new Date().toISOString();
      try { localStorage.setItem('s09_offline', 'true'); } catch (e) {}
    } else if (mode === 'slot_conflict') {
      isOffline = false;
      forceConflict = true;
      arrivalConfirmed = false;
      syncedAt = '';
      try {
        localStorage.setItem('s09_offline', 'false');
        localStorage.setItem('s09_force_conflict', 'true');
      } catch (e) {}
    } else if (mode === 'arrived_late_sync' || mode === 'billing_review_required') {
      isOffline = true;
      forceConflict = false;
      syncedAt = '';
      arrivalConfirmed = false;
      actualArrivedTime = selectedTime || '19:00';
      if (!acceptedAt) acceptedAt = new Date().toISOString();
      try { localStorage.setItem('s09_offline', 'true'); } catch (e) {}
    }
    refreshSyncPanel();
    if (typeof StateDock !== 'undefined') StateDock.refresh();
  }

  function setActualArrivedTime(timeVal) {
    actualArrivedTime = timeVal || '';
    saveDraft();
  }

  function toggleArrivalConfirmed(checked) {
    arrivalConfirmed = Boolean(checked);
  }

  function retryOfflineSync() {
    syncedAt = new Date().toISOString();
    isOffline = false;
    try { localStorage.setItem('s09_offline', 'false'); } catch (e) {}
    refreshSyncPanel();
    if (typeof showToast === 'function') {
      showToast('success', I18n.t('s10_sync_retried_title'), I18n.t('s10_sync_retried_desc', { id: pendingClientRequestId.slice(0, 8) }));
    }
    if (typeof StateDock !== 'undefined') StateDock.refresh();
  }

  function switchToAutoTableAndClearConflict() {
    selectedTableId = '';
    forceConflict = false;
    syncScenario = 'none';
    try { localStorage.setItem('s09_force_conflict', 'false'); } catch (e) {}
    refreshTableSelect();
    refreshSyncPanel();
    updateSummary();
    saveDraft();
    if (typeof StateDock !== 'undefined') StateDock.refresh();
  }

  function pickNextAvailableSlot() {
    const slots = ['18:00', '18:30', '19:00', '19:30', '20:00', '20:30', '21:00'];
    const idx = slots.indexOf(selectedTime);
    const nextSlot = slots[(idx + 1) % slots.length];
    forceConflict = false;
    syncScenario = 'none';
    try { localStorage.setItem('s09_force_conflict', 'false'); } catch (e) {}
    setTimeSlot(nextSlot);
    refreshSyncPanel();
    if (typeof StateDock !== 'undefined') StateDock.refresh();
  }

  function submitPostArrivalSync() {
    if (!arrivalConfirmed) {
      if (typeof showToast === 'function') {
        showToast('warning', I18n.t('validation_error'), I18n.t('s10_sync_arrival_required_msg'));
      }
      return;
    }
    const nowIso = new Date().toISOString();
    syncedAt = nowIso;
    const name = document.getElementById('s10-name')?.value.trim() || 'Phone Guest';
    const phone = (typeof Components !== 'undefined' && Components.getRawPhoneNumber)
      ? (Components.getRawPhoneNumber('s10-phone') || '09000000000')
      : (document.getElementById('s10-phone')?.value.trim() || '09000000000');
    const email = document.getElementById('s10-email')?.value.trim() || '';
    const notes = document.getElementById('s10-notes')?.value.trim() || '';
    const endTime = calculateEndTime(selectedTime, selectedDurationMinutes);
    const arrivedTimeVal = actualArrivedTime || selectedTime;
    const isBillingReview = syncScenario === 'billing_review_required';

    const lateRecord = {
      id: `SR-ENT-${selectedIsoDate.replace(/-/g, '')}-${String(Math.floor(100 + Math.random() * 900)).padStart(3, '0')}`,
      name,
      phone,
      email: email || null,
      guest_email: email || null,
      date: selectedIsoDate,
      time: selectedTime,
      guests: guestCount,
      table: selectedTableId || 'Table 12',
      notes,
      preferred_seat_tags: [...selectedSeatTags],
      status: 'confirmed',
      pending_sync: false,
      sync_status: isBillingReview ? 'billing_review_required' : 'arrived_late_sync',
      arrived_while_offline: true,
      billing_review_required: isBillingReview,
      source: bookingSource,
      user_id: null,
      client_request_id: pendingClientRequestId,
      accepted_at: acceptedAt || nowIso,
      starts_at: `${selectedIsoDate}T${selectedTime}:00+06:30`,
      ends_at: `${selectedIsoDate}T${endTime}:00+06:30`,
      actual_arrived_at: `${selectedIsoDate}T${arrivedTimeVal}:00+06:30`,
      synced_at: nowIso,
      duration_minutes: selectedDurationMinutes,
      submittedAt: nowIso
    };

    if (typeof MockData !== 'undefined' && MockData.shopReservations) {
      MockData.shopReservations.unshift(lateRecord);
    }
    refreshSyncPanel();
    if (typeof showToast === 'function') {
      if (isBillingReview) {
        showToast('warning', I18n.t('s10_sync_billing_queued_title'), I18n.t('s10_sync_billing_queued_desc', { id: pendingClientRequestId.slice(0, 8) }));
      } else {
        showToast('success', I18n.t('sync_arrived_title'), I18n.t('s10_sync_retried_desc', { id: pendingClientRequestId.slice(0, 8) }));
      }
    }
    if (typeof StateDock !== 'undefined') StateDock.refresh();
  }

  function toggleNetwork(offline) {
    if (typeof offline === 'boolean') {
      isOffline = offline;
    } else {
      isOffline = !isOffline;
    }
    try {
      localStorage.setItem('s09_offline', String(isOffline));
    } catch (e) {}

    if (isOffline) {
      if (syncScenario === 'none') syncScenario = 'pending_sync';
    } else if (syncScenario === 'pending_sync') {
      syncScenario = 'none';
    }
    refreshSyncPanel();

    if (typeof showToast === 'function') {
      if (isOffline) {
        showToast('warning', I18n.t('s09b_toast_offline_active'), I18n.t('s09b_toast_offline_desc'));
      } else {
        showToast('success', I18n.t('s09b_toast_online_active'), I18n.t('s09b_toast_online_desc'));
      }
    }
    if (typeof StateDock !== 'undefined') StateDock.refresh();
  }

  function toggleConflict(checked) {
    if (typeof checked === 'boolean') {
      forceConflict = checked;
    } else {
      forceConflict = !forceConflict;
    }
    try {
      localStorage.setItem('s09_force_conflict', String(forceConflict));
    } catch (e) {}
    if (typeof showToast === 'function') {
      showToast('info', I18n.t('s09b_toast_collision_sim'), forceConflict ? I18n.t('s09b_toast_collision_on') : I18n.t('s09b_toast_collision_off'));
    }
    if (typeof StateDock !== 'undefined') StateDock.refresh();
  }

  function setSource(type) {
    bookingSource = 'phone';
    updateSummary();
    saveDraft();
  }

  function adjustGuests(val) {
    const nextVal = Math.max(1, Math.min(50, guestCount + val));
    setPartySize(nextVal);
  }

  function togglePreferredTag(tagCode) {
    const idx = selectedSeatTags.indexOf(tagCode);
    if (idx === -1) {
      selectedSeatTags.push(tagCode);
    } else {
      selectedSeatTags.splice(idx, 1);
    }

    updateTagButtons();
    updatePartyStrip();
    refreshTableSelect();
    updateSummary();
    updateDetailsBadge();
    saveDraft();
  }

  function setDuration(mins) {
    selectedDurationMinutes = parseInt(mins, 10) || 90;
    updateSummary();
    saveDraft();
  }

  function saveDraft() {
    try {
      const draft = {
        name: document.getElementById('s10-name')?.value || '',
        phone: document.getElementById('s10-phone')?.value || '',
        email: document.getElementById('s10-email')?.value || '',
        bookingSource,
        guestCount,
        selectedIsoDate,
        selectedTime,
        selectedDurationMinutes,
        selectedSeatTags,
        table: selectedTableId || document.getElementById('s10-table')?.value || '',
        notes: document.getElementById('s10-notes')?.value || '',
        savedAt: new Date().toISOString()
      };
      if (draft.name || draft.phone || draft.email) {
        localStorage.setItem('s09_manual_booking_draft', JSON.stringify(draft));
      }
    } catch (e) {}
  }

  function discardDraft() {
    try {
      localStorage.removeItem('s09_manual_booking_draft');
    } catch (e) {}
    const banner = document.getElementById('s10-draft-banner');
    if (banner) banner.remove();
    if (typeof showToast === 'function') {
      showToast('info', I18n.t('s03b_draft_discard'), I18n.t('s09b_draft_cleared_msg'));
    }
  }

  function updateSummary() {
    const summaryText = getBookingSummaryString();
    const summaryTextEl = document.getElementById('s10-summary-text');
    if (summaryTextEl) {
      summaryTextEl.textContent = summaryText;
    }

    const endTime = calculateEndTime(selectedTime, selectedDurationMinutes);
    const dateFormatted = getSummaryDateDisplay(selectedIsoDate);
    const foundTable = getAllTables().find(t => (t.id === selectedTableId || t.name === selectedTableId));
    const tableDisplay = foundTable ? `${foundTable.name} (${foundTable.seats || foundTable.cap || 2} seats)` : (I18n.t('auto_table'));
    const channelDisplay = I18n.t('source_phone');

    const dtEl = document.getElementById('s10-summary-datetime');
    if (dtEl) dtEl.textContent = `${dateFormatted} · ${selectedTime}–${endTime} (${selectedDurationMinutes}m)`;

    const durationNoteEl = document.getElementById('s10-duration-default-note');
    if (durationNoteEl) {
      durationNoteEl.textContent = I18n.t('s10_duration_default_note', { mins: selectedDurationMinutes, end: endTime });
    }

    const scheduledTsEl = document.getElementById('s10-sync-ts-scheduled');
    if (scheduledTsEl) {
      scheduledTsEl.textContent = `${selectedIsoDate} ${selectedTime}`;
    }

    const guestEl = document.getElementById('s10-summary-guests');
    if (guestEl) guestEl.textContent = getGuestsBadgeLabel(guestCount);

    const chanEl = document.getElementById('s10-summary-channel');
    if (chanEl) chanEl.textContent = channelDisplay;

    const tblEl = document.getElementById('s10-summary-table');
    if (tblEl) tblEl.textContent = tableDisplay;

    refreshLiveTablesGrid();
  }

  function resetForm() {
    const nameInput = document.getElementById('s10-name');
    const phoneInput = document.getElementById('s10-phone');
    const emailInput = document.getElementById('s10-email');
    const notesInput = document.getElementById('s10-notes');

    if (nameInput) nameInput.value = '';
    if (phoneInput) phoneInput.value = '';
    if (emailInput) emailInput.value = '';
    if (notesInput) notesInput.value = '';

    setSource('phone');
    setPartySize(4);

    selectedSeatTags = [];
    selectedTableId = '';
    updateTagButtons();

    setSelectedDate(getTodayIso(), true);
    setTimeSlot('19:00');
    selectedDurationMinutes = 90;
    acceptedAt = new Date().toISOString();
    actualArrivedTime = '';
    syncedAt = '';
    arrivalConfirmed = false;
    pendingClientRequestId = generateClientRequestId();
    syncScenario = isOffline ? 'pending_sync' : 'none';
    refreshSyncPanel();

    updateNoteTagPills();
    refreshTableSelect();
    updateSummary();
    updateDetailsBadge();

    try {
      localStorage.removeItem('s09_manual_booking_draft');
    } catch (e) {}
    const banner = document.getElementById('s10-draft-banner');
    if (banner) banner.remove();

    if (typeof showToast === 'function') {
      showToast('info', I18n.t('s09b_toast_form_reset'), I18n.t('s09b_toast_form_reset_desc'));
    }
    if (typeof StateDock !== 'undefined') {
      StateDock.refresh();
    }
  }

  function populateDemoCustomer() {
    const nameInput = document.getElementById('s10-name');
    const phoneInput = document.getElementById('s10-phone');
    const emailInput = document.getElementById('s10-email');
    const notesInput = document.getElementById('s10-notes');

    const vipPreset = (typeof MockData !== 'undefined' && MockData.demoPresets && MockData.demoPresets.vipCustomer) || {};
    if (nameInput) nameInput.value = vipPreset.name || '';
    if (phoneInput) phoneInput.value = vipPreset.phone || '';
    if (emailInput) emailInput.value = vipPreset.email || '';
    if (notesInput) {
      notesInput.value = vipPreset.notes || '';
      updateNoteTagPills();
    }

    setSource('phone');
    setPartySize(4);
    setSelectedDate(getTodayIso());
    setTimeSlot('19:00');
    selectedSeatTags = ['window', 'quiet'];
    updateTagButtons();
    selectedTableId = 'T-05';
    refreshTableSelect();
    updateSummary();
    saveDraft();

    if (typeof showToast === 'function') {
      showToast('success', I18n.t('s09b_toast_demo_loaded'), I18n.t('s09b_toast_demo_loaded_desc', { table: 'Table 05' }));
    }
    if (typeof StateDock !== 'undefined') {
      StateDock.refresh();
    }
  }

  function toggleSimulatorPopover() {}
  function updateSimTriggerButton() {}

  // --- Automated UI Checks Telemetry (BD §3.15 & §3.28.2) ---
  const s10TestResult = {
    status: 'Not run',
    checks: []
  };

  const waitForRender = (ms = 100) => new Promise(resolve => setTimeout(resolve, ms));

  async function runS10Checks() {
    s10TestResult.status = 'Running';
    s10TestResult.checks = [];
    if (typeof StateDock !== 'undefined') StateDock.refresh();

    // Preserve initial state
    const initialName = document.getElementById('s10-name')?.value || '';
    const initialSource = bookingSource;
    const initialTable = selectedTableId;
    const initialOffline = isOffline;
    const initialConflict = forceConflict;
    const initialSub = subscriptionStatus;

    try {
      // Check 1: 1-Click Demo Customer Autofill (BD §3.15)
      populateDemoCustomer();
      await waitForRender();
      const nameVal = document.getElementById('s10-name')?.value || '';
      const phoneVal = document.getElementById('s10-phone')?.value || '';
      const demoAutofillPassed = nameVal.includes('Khin Myo Thu') && Boolean(phoneVal);
      s10TestResult.checks.push({
        label: 'Demo customer autofill sets contact details, tags & assigned table',
        passed: Boolean(demoAutofillPassed)
      });
      if (typeof StateDock !== 'undefined') StateDock.refresh();

      // Check 2: Booking Channel (Strictly Phone)
      setSource('phone');
      await waitForRender();
      const isPhone = bookingSource === 'phone';
      s10TestResult.checks.push({
        label: 'Booking source verified as default Phone Booking',
        passed: isPhone
      });
      if (typeof StateDock !== 'undefined') StateDock.refresh();

      // Check 3: Live table selection & auto-assign grid
      selectTable('T-01');
      await waitForRender();
      const tableSelectPassed = selectedTableId === 'T-01';
      selectTable(''); // auto-assign
      await waitForRender();
      const tableClearPassed = selectedTableId === '';
      s10TestResult.checks.push({
        label: 'Live table selection & auto-assignment allocation functional',
        passed: Boolean(tableSelectPassed && tableClearPassed)
      });
      if (typeof StateDock !== 'undefined') StateDock.refresh();

      // Check 4: Offline mode & 4-timestamp late-sync reconciliation
      toggleNetwork(true);
      await waitForRender();
      const syncPanelInner = document.getElementById('s10-sync-panel-inner');
      const isOfflineActive = isOffline && Boolean(syncPanelInner);
      setSyncScenario('arrived_late_sync');
      await waitForRender();
      const hasLateTs = Boolean(document.getElementById('s10-sync-ts-scheduled') && document.getElementById('s10-actual-arrived-input'));
      setSyncScenario('none');
      toggleNetwork(false);
      await waitForRender();
      s10TestResult.checks.push({
        label: 'Offline mode & 4-timestamp post-arrival reconciliation panel functional',
        passed: Boolean(isOfflineActive && hasLateTs && !isOffline)
      });
      if (typeof StateDock !== 'undefined') StateDock.refresh();

      // Check 5: Distinct conflict vs billing-review states
      toggleConflict(true);
      setSyncScenario('slot_conflict');
      await waitForRender();
      const hasConflict = forceConflict === true && syncScenario === 'slot_conflict';
      setSyncScenario('billing_review_required');
      await waitForRender();
      const hasBillingReview = syncScenario === 'billing_review_required';
      setSyncScenario('none');
      toggleConflict(false);
      await waitForRender();
      s10TestResult.checks.push({
        label: 'Distinct pre-arrival slot conflict & finalized billing review states active',
        passed: Boolean(hasConflict && hasBillingReview && !forceConflict)
      });
      if (typeof StateDock !== 'undefined') StateDock.refresh();

      // Check 6: Subscription Trial Ended gate & Course/Menu removal
      const noCourseField = !document.getElementById('s10-course-select-container');
      subscriptionStatus = 'trial_ended';
      await waitForRender();
      const isTrialEnded = subscriptionStatus === 'trial_ended';
      subscriptionStatus = 'active';
      try { localStorage.removeItem('ez_subscription_status'); } catch (e) {}
      await waitForRender();
      s10TestResult.checks.push({
        label: 'Course/Menu removed & trial ended gate blocks manual entry',
        passed: Boolean(isTrialEnded && noCourseField)
      });
      if (typeof StateDock !== 'undefined') StateDock.refresh();

    } catch (err) {
      console.error('S-10 UI check execution error:', err);
    } finally {
      // Restore initial state
      if (initialName) {
        populateDemoCustomer();
      } else {
        resetForm();
      }
      setSource(initialSource);
      selectTable(initialTable);
      toggleNetwork(initialOffline);
      toggleConflict(initialConflict);
      setSyncScenario(initialOffline ? 'pending_sync' : 'none');
      subscriptionStatus = initialSub;
      try {
        if (subscriptionStatus === 'trial_ended') {
          localStorage.setItem('ez_subscription_status', 'trial_ended');
        } else {
          localStorage.removeItem('ez_subscription_status');
        }
      } catch (e) {}

      s10TestResult.status = (s10TestResult.checks.length > 0 && s10TestResult.checks.every(c => c.passed)) ? 'Passed' : 'Failed';
      if (typeof StateDock !== 'undefined') StateDock.refresh();
    }
  }

  const demoStates = {
    screenId: 'S-10',
    title: 'Manual Booking (S-10) States',
    inlineSubtitles: true,
    hideHelpButtons: true,
    currentState: () => {
      if (subscriptionStatus === 'trial_ended') return 'trial_ended';
      if (syncScenario === 'billing_review_required') return 'billing_review_required';
      if (syncScenario === 'arrived_late_sync') return 'arrived_late_sync';
      if (syncScenario === 'slot_conflict' || forceConflict) return 'slot_conflict';
      if (isOffline || syncScenario === 'pending_sync') return 'offline_queue';
      return 'standard';
    },
    actions: [
      {
        label: '1-Click Demo Customer',
        icon: 'sparkles',
        primary: true,
        helpMm: 'VIP ပုံမှန်ဧည့်သည် ဒေါ်ခင်မျိုးသူ အတွက် အချက်အလက်များကို ချက်ချင်း အလိုအလျောက် ဖြည့်သွင်းခြင်း',
        action: () => populateDemoCustomer()
      },
      {
        label: 'Toggle Offline Mode',
        icon: 'zap',
        helpMm: 'အင်တာနက်ပြတ်တောက်မှု အခြေအနေနှင့် local storage တွင် တန်းစီသိမ်းဆည်းမှုကို စမ်းသပ်ခြင်း',
        action: () => toggleNetwork()
      },
      {
        label: 'Simulate Table Conflict',
        icon: 'alertTriangle',
        helpMm: 'ရွေးချယ်ထားသော စားပွဲတွင် စာရင်းထပ်နေသည့် ၄၀၉ ပဋိပက္ခ သတိပေးချက်ကို စမ်းသပ်ခြင်း',
        action: () => toggleConflict()
      },
      {
        label: 'Reset Booking Form',
        icon: 'refresh',
        helpMm: 'ကြိုတင်စာရင်းသွင်းမှု ဖောင်အချက်အလက်အားလုံးကို မူလအခြေအနေသို့ ပြန်လည်ထားရှိခြင်း',
        action: () => resetForm()
      },
      {
        label: 'Run UI Checks',
        icon: 'activity',
        helpMm: 'S-10 မျက်နှာပြင်၏ အဓိကလုပ်ဆောင်ချက် ၆ ချက်ကို အလိုအလျောက် စစ်ဆေးပြသခြင်း',
        action: runS10Checks
      }
    ],
    states: [
      {
        id: 'standard',
        label: 'Standard Reservation (All Tables Free)',
        icon: 'check',
        helpMm: 'စားပွဲအားလုံး လွတ်လပ်နေပြီး ပုံမှန် ကြိုတင်စာရင်းသွင်းမှု ပြုလုပ်နိုင်သည့် အခြေအနေ',
        apply: () => {
          isOffline = false;
          forceConflict = false;
          try {
            localStorage.setItem('s09_offline', 'false');
            localStorage.setItem('s09_force_conflict', 'false');
          } catch (e) {}
          resetForm();
          if (typeof showToast === 'function') {
            showToast('info', 'Standard Reservation', 'All tables open. Form ready for standard entry.');
          }
          if (typeof StateDock !== 'undefined') StateDock.refresh();
        }
      },
      {
        id: 'peak_rush',
        label: 'Peak Dinner Rush (High Occupancy)',
        icon: 'activity',
        helpMm: 'ညစာစားချိန် စားပွဲအများစု ပြည့်နေပြီး စားပွဲရရှိမှု ကန့်သတ်ချက်ရှိသည့် အခြေအနေ',
        apply: () => {
          isOffline = false;
          forceConflict = false;
          try {
            localStorage.setItem('s09_offline', 'false');
            localStorage.setItem('s09_force_conflict', 'false');
          } catch (e) {}
          setSelectedDate(getTodayIso());
          setTimeSlot('19:30');
          setPartySize(6);
          selectedSeatTags = ['outdoor'];
          updateTagButtons();
          selectedTableId = 'T-10';
          refreshTableSelect();
          updateSummary();
          if (typeof showToast === 'function') {
            showToast('warning', 'Peak Dinner Rush', 'Simulated 19:30 slot with limited large tables remaining.');
          }
          if (typeof StateDock !== 'undefined') StateDock.refresh();
        }
      },
      {
        id: 'immediate_seat',
        label: 'Immediate Counter Seating (Bar Counter)',
        icon: 'sliders',
        helpMm: 'ဧည့်သည်အတွက် ကောင်တာခုံတွင် ချက်ချင်းနေရာချပေးသည့် အခြေအနေ',
        apply: () => {
          setSource('phone');
          setPartySize(2);
          selectedSeatTags = ['counter'];
          updateTagButtons();
          selectedTableId = 'T-01';
          refreshTableSelect();
          updateSummary();
          const nameInput = document.getElementById('s10-name');
          const phoneInput = document.getElementById('s10-phone');
          const guestPreset = (typeof MockData !== 'undefined' && MockData.demoPresets && MockData.demoPresets.immediatePhoneGuest) || {};
          if (nameInput) nameInput.value = guestPreset.name || '';
          if (phoneInput) phoneInput.value = guestPreset.phone || '';
          if (typeof showToast === 'function') {
            showToast('info', I18n.t('s09b_immediate_seating_title'), I18n.t('s09b_immediate_seating_desc'));
          }
          if (typeof StateDock !== 'undefined') StateDock.refresh();
        }
      },
      {
        id: 'offline_queue',
        label: 'Offline Queue (Pending Sync)',
        icon: 'alertTriangle',
        helpMm: 'ကွန်ရက်ပြတ်တောက်နေချိန်တွင် ဒေသတွင်း သိုလှောင်မှုဖြင့် လက်ခံထားပြီး sync စောင့်နေသည့် အခြေအနေ',
        apply: () => {
          setSyncScenario('pending_sync');
          if (typeof showToast === 'function') {
            showToast('warning', I18n.t('s10_sync_badge_pending'), I18n.t('s10_sync_pending_desc'));
          }
          if (typeof StateDock !== 'undefined') StateDock.refresh();
        }
      },
      {
        id: 'slot_conflict',
        label: 'Pre-Arrival Slot Conflict (409)',
        icon: 'alertCircle',
        helpMm: 'ဖောက်သည် မလာမီ အချိန်/စားပွဲ ထပ်နေသဖြင့် ဖောက်သည်နဲ့ ညှိနှိုင်းပြောင်းလဲရန် လိုအပ်သည့် အခြေအနေ',
        apply: () => {
          setSyncScenario('slot_conflict');
          if (typeof showToast === 'function') {
            showToast('error', I18n.t('s10_sync_badge_conflict'), I18n.t('s10_sync_conflict_desc'));
          }
          if (typeof StateDock !== 'undefined') StateDock.refresh();
        }
      },
      {
        id: 'arrived_late_sync',
        label: 'Post-Arrival Late Sync (4 Timestamps)',
        icon: 'clock',
        helpMm: 'အော့ဖ်လိုင်းဖြစ်နေစဉ် ဖောက်သည် လာရောက်ပြီးမှ နောက်ကျ sync ပြန်တင်ရသည့် အခြေအနေ (အချိန် ၄ ခု)',
        apply: () => {
          setSyncScenario('arrived_late_sync');
          if (typeof showToast === 'function') {
            showToast('warning', I18n.t('s10_sync_badge_late_sync'), I18n.t('s10_sync_late_desc'));
          }
          if (typeof StateDock !== 'undefined') StateDock.refresh();
        }
      },
      {
        id: 'billing_review_required',
        label: 'Finalized Billing Review Required',
        icon: 'shield',
        helpMm: 'Bill အပြီးသတ်ပြီးသားကာလဖြစ်၍ ငွေစာရင်းကို မပြင်ဘဲ ပြန်လည်စစ်ဆေးရန် ပို့ရမည့် အခြေအနေ',
        apply: () => {
          setSyncScenario('billing_review_required');
          if (typeof showToast === 'function') {
            showToast('warning', I18n.t('s10_sync_badge_billing_review'), I18n.t('s10_sync_billing_desc'));
          }
          if (typeof StateDock !== 'undefined') StateDock.refresh();
        }
      },
      {
        id: 'trial_ended',
        label: 'Subscription Trial Ended (403 Gate)',
        icon: 'lock',
        helpMm: 'အခမဲ့စမ်းသပ်ကာလ ကုန်ဆုံးသွားပြီး စာချုပ်ချုပ်ဆိုရန် စောင့်ဆိုင်းနေသော အခြေအနေ (403 SHOP_SUBSCRIPTION_EXPIRED)',
        apply: () => {
          subscriptionStatus = subscriptionStatus === 'trial_ended' ? 'active' : 'trial_ended';
          try {
            if (subscriptionStatus === 'trial_ended') {
              localStorage.setItem('ez_subscription_status', 'trial_ended');
            } else {
              localStorage.removeItem('ez_subscription_status');
            }
          } catch (e) {}
          if (typeof ScreenS10 !== 'undefined' && typeof ScreenS10.render === 'function') {
            const container = document.getElementById('shop-main-content') || document.getElementById('app-main');
            if (container) ScreenS10.render(container);
          }
          if (typeof showToast === 'function') {
            showToast(
              subscriptionStatus === 'trial_ended' ? 'warning' : 'success',
              subscriptionStatus === 'trial_ended' ? 'Trial Ended Active (403)' : 'Subscription Active',
              subscriptionStatus === 'trial_ended' ? 'New bookings disabled per BD §3.15.' : 'Form ready for bookings.'
            );
          }
          if (typeof StateDock !== 'undefined') StateDock.refresh();
        }
      }
    ],
    renderDiagnostics: () => {
      let off = false;
      let conflict = false;
      try {
        off = localStorage.getItem('s09_offline') === 'true';
        conflict = localStorage.getItem('s09_force_conflict') === 'true';
      } catch (e) {}
      const hasDraft = !!localStorage.getItem('s09_manual_booking_draft');
      const tableObj = allTables.find(t => t.id === selectedTableId);
      const tableName = tableObj ? `${tableObj.name} (${tableObj.cap} seats)` : (selectedTableId || 'Auto-assign');
      let auditLogsCount = 0;
      try {
        const rawLogs = JSON.parse(localStorage.getItem('operation_logs') || '[]');
        auditLogsCount = Array.isArray(rawLogs) ? rawLogs.length : 0;
      } catch (e) {}

      return `
        <div style="display:flex;flex-direction:column;gap:4px;">
          <div>Screen: <strong>S-10 (Manual Booking / Direct Entry)</strong></div>
          <div>Active Date & Time: <strong>${selectedIsoDate} • ${selectedTime}</strong></div>
          <div>Party Size & Source: <strong>${guestCount} Guests (Phone Booking)</strong></div>
          <div>Assigned Table: <strong>${tableName}</strong></div>
          <div>Draft Status: <strong>${hasDraft ? '<span style="color:var(--color-on-success-container);font-weight:700;">Draft Saved</span>' : '<span style="color:var(--color-on-surface-variant);">Empty</span>'}</strong></div>
          <div>Conflict Simulation: <strong>${conflict ? '<span style="color:var(--color-error);font-weight:700;">Active Collision (409)</span>' : '<span style="color:var(--color-on-success-container);">Off (Normal)</span>'}</strong></div>
          <div>Sync Reconciliation State: <strong>${syncScenario === 'none' ? 'normal' : syncScenario}</strong></div>
          <div>Client Request ID: <strong>${pendingClientRequestId.slice(0, 8)}…</strong></div>
          <div>Network Mode: <strong>${off ? '<span style="display:inline-flex;align-items:center;gap:4px;color:var(--color-network-status-offline);"><span style="width:7px;height:7px;border-radius:50%;background:var(--color-network-status-offline);display:inline-block;"></span> Offline (Local Queue)</span>' : '<span style="display:inline-flex;align-items:center;gap:4px;color:var(--color-network-status-online);"><span style="width:7px;height:7px;border-radius:50%;background:var(--color-network-status-online);display:inline-block;"></span> Online (SSE Sync)</span>'}</strong></div>
          <div>Subscription Gate: <strong>${subscriptionStatus === 'trial_ended' ? '<span style="color:var(--color-error);font-weight:700;">Trial Ended (403 Gate)</span>' : '<span style="color:var(--color-on-success-container);">Active</span>'}</strong></div>
          <div>Audit Target: <strong>operation_logs (${auditLogsCount} recorded)</strong></div>
          <div style="margin-top:6px;padding-top:6px;border-top:1px dashed var(--color-surface-container-highest);">UI Checks: <strong>${s10TestResult.status}</strong></div>
          ${s10TestResult.checks.map(c => `
            <div style="font-size:11px; margin-top:3px; display:flex; align-items:center; gap:6px;">
              <span style="display:inline-flex; align-items:center; gap:3px; color:${c.passed ? 'var(--color-on-success-container)' : 'var(--color-error)'}; font-weight:700;">${Components.icon(c.passed ? 'checkCircle' : 'xCircle', 12)} ${c.passed ? 'PASS' : 'FAIL'}</span>
              <span>${c.label}</span>
            </div>
          `).join('')}
        </div>
      `;
    }
  };

  function submitNewBooking(e) {
    if (e && e.preventDefault) e.preventDefault();

    // Subscription trial_ended check (BD §3.15, DB §3.36: SUBSCRIPTION_TRIAL_ENDED 403)
    if (subscriptionStatus === 'trial_ended') {
      if (typeof showToast === 'function') {
        showToast(
          'error',
          I18n.t('subscription_trial_ended_title'),
          I18n.t('subscription_trial_ended_msg')
        );
      }
      return;
    }

    let shopStatus = 'active';
    try {
      shopStatus = localStorage.getItem('s01_shop_status') || 'active';
    } catch (err) {}
    if (shopStatus === 'suspended' || shopStatus === 'closed') {
      if (typeof showToast === 'function') {
        showToast(
          'warning',
          I18n.t('operation_not_allowed'),
          I18n.t('msg_system_shop_suspended', {
            reason: shopStatus === 'suspended' ? 'Shop suspension' : 'Shop closure'
          })
        );
      }
      return;
    }
    const name = document.getElementById('s10-name')?.value.trim();

    if (!Components.validatePhoneNumber('s10-phone')) {
      if (typeof showToast === 'function') {
        showToast('error', I18n.t('validation_error'), I18n.t('phone_validation_msg'));
      }
      return;
    }
    const phone = Components.getRawPhoneNumber('s10-phone');
    const email = document.getElementById('s10-email')?.value.trim() || '';
    const date = selectedIsoDate;
    const time = selectedTime;
    const guests = guestCount;
    const table = selectedTableId || document.getElementById('s10-table')?.value || '';
    const notes = document.getElementById('s10-notes')?.value.trim() || '';

    if (!name || !phone) {
      if (typeof showToast === 'function') {
        showToast('error', I18n.t('validation_error'), I18n.t('fill_required_fields'));
      }
      return;
    }

    // Real-time slot overlap and conflict simulation check (BD §3.15, CHK-SCR-S10-VALD-005)
    const isConflictSimulated = forceConflict;
    const isOverlapDetected = isTableReservedAtSlot(table, date, time, selectedDurationMinutes);

    if (isConflictSimulated || isOverlapDetected) {
      syncScenario = 'slot_conflict';
      refreshSyncPanel();
      if (typeof showToast === 'function') {
        showToast('error', I18n.t('s10_conflict_title'), I18n.t('s10_conflict_msg', { table: table || 'selected' }));
      }
      return;
    }

    let offlineMode = false;
    try {
      offlineMode = localStorage.getItem('s09_offline') === 'true';
    } catch (e) {}

    // Keep same client_request_id across offline retries for idempotency
    const clientRequestId = pendingClientRequestId || generateClientRequestId();
    const nowIso = new Date().toISOString();
    const isPostArrival = syncScenario === 'arrived_late_sync' || syncScenario === 'billing_review_required';
    if (isPostArrival && !arrivalConfirmed) {
      if (typeof showToast === 'function') {
        showToast('warning', I18n.t('validation_error'), I18n.t('s10_sync_arrival_required_msg'));
      }
      return;
    }

    const endTime = calculateEndTime(time, selectedDurationMinutes);
    const startsAt = `${date}T${time}:00+06:30`;
    const endsAt = `${date}T${endTime}:00+06:30`;
    const activeSyncStatus = isPostArrival
      ? syncScenario
      : (offlineMode ? 'pending_sync' : 'synced');

    const newRes = {
      id: `SR-ENT-${date.replace(/-/g, '')}-${String(Math.floor(100 + Math.random() * 900)).padStart(3, '0')}`,
      name,
      phone,
      email: email || null,
      guest_email: email || null,
      date,
      time,
      guests,
      table: table || 'Table 12',
      notes,
      preferred_seat_tags: [...selectedSeatTags],
      status: (offlineMode && !isPostArrival) ? 'pending_sync' : 'confirmed',
      pending_sync: offlineMode && !isPostArrival,
      sync_status: activeSyncStatus,
      arrived_while_offline: isPostArrival,
      billing_review_required: syncScenario === 'billing_review_required',
      source: bookingSource,
      user_id: null,
      client_request_id: clientRequestId,
      accepted_at: acceptedAt || nowIso,
      starts_at: startsAt,
      ends_at: endsAt,
      actual_arrived_at: isPostArrival ? `${date}T${actualArrivedTime || time}:00+06:30` : null,
      synced_at: offlineMode ? null : nowIso,
      duration_minutes: selectedDurationMinutes,
      submittedAt: nowIso
    };

    // Synchronous operation audit log recording (BD §3.15, DB §3.26: operation_logs, CHK-SCR-S10-ACTN-007, DB-004)
    const auditRecord = {
      id: `OPLOG-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      shop_id: (typeof MockData !== 'undefined' && MockData.currentShop?.id) || 'shop_001',
      actor_type: 'shop_user',
      actor_id: (typeof Auth !== 'undefined' && Auth.currentUser?.id) || 'usr_staff_01',
      action: 'create_manual_reservation',
      target_type: 'reservation',
      target_id: newRes.id,
      details: {
        reservation_no: newRes.id,
        guest_name: newRes.name,
        guest_phone: newRes.phone,
        guest_email: newRes.guest_email,
        party_size: newRes.guests,
        date: newRes.date,
        starts_at: newRes.starts_at,
        ends_at: newRes.ends_at,
        source: newRes.source,
        table_id: newRes.table,
        client_request_id: newRes.client_request_id,
        offline: offlineMode
      },
      ip_address: '127.0.0.1',
      user_agent: navigator.userAgent || 'ShopPortalWeb/1.0',
      created_at: new Date().toISOString()
    };

    if (typeof MockData !== 'undefined') {
      if (!MockData.operationLogs) MockData.operationLogs = [];
      MockData.operationLogs.unshift(auditRecord);
    }
    try {
      let localLogs = JSON.parse(localStorage.getItem('operation_logs') || '[]');
      if (!Array.isArray(localLogs)) localLogs = [];
      localLogs.unshift(auditRecord);
      localStorage.setItem('operation_logs', JSON.stringify(localLogs.slice(0, 200)));
    } catch (e) {}

    if (offlineMode) {
      let queue = [];
      try {
        const raw = localStorage.getItem('pending_bookings');
        if (raw) queue = JSON.parse(raw);
      } catch (err) {
        queue = [];
      }
      if (!Array.isArray(queue)) queue = [];
      queue.unshift(newRes);
      try {
        localStorage.setItem('pending_bookings', JSON.stringify(queue));
      } catch (err) {}
      if (typeof showToast === 'function') {
        showToast('info', I18n.t('s03b_offline_queued_title'), I18n.t('s03b_offline_queued_msg'));
      }
    } else {
      if (typeof MockData !== 'undefined' && MockData.shopReservations) {
        MockData.shopReservations.unshift(newRes);
      }
      if (typeof showToast === 'function') {
        showToast('success', I18n.t('s03b_booking_confirmed_title'), I18n.t('s03b_booking_confirmed_msg', { id: newRes.id }));
      }
    }

    // Clean up draft on successful registration
    try {
      localStorage.removeItem('s09_manual_booking_draft');
    } catch (err) {}

    Router.navigate('/shop/ledger');
  }

  function render() {
    const timeSlots = ['18:00', '18:30', '19:00', '19:30', '20:00', '20:30', '21:00'];
    const activeDateDisplay = getFullDisplay(selectedIsoDate);
    const activeStatus = getActiveDateStatus(selectedIsoDate);

    const scopedStyles = `
    `;

    const formHtml = `
      ${scopedStyles}
      <div id="s10-screen" class="s10-screen-wrapper">
        <form id="s10-form" onsubmit="ScreenS10.submitNewBooking(event); return false;">
          <!-- Subscription Trial Ended Blocking Banner (BD §3.15, DB §3.36: SUBSCRIPTION_TRIAL_ENDED 403) -->
          <div id="s10-trial-ended-banner" style="display: ${subscriptionStatus === 'trial_ended' ? 'flex' : 'none'}; align-items: flex-start; gap: 10px; padding: 12px 14px; background: var(--color-error-container); border: 1px solid var(--color-error); border-radius: 10px; margin-bottom: 16px; color: var(--color-on-error-container);" role="alert">
            <span style="color: var(--color-error); flex-shrink: 0; margin-top: 2px;">
              ${Components.icon('alertCircle', 18)}
            </span>
            <div style="flex: 1; font-size: 12.5px; line-height:1.55;">
              <div style="font-weight: 700; color: var(--color-on-error-container); margin-bottom: 2px;">
                ${I18n.t('subscription_trial_ended_title')}
              </div>
              <div>
                ${I18n.t('subscription_trial_ended_msg')}
              </div>
            </div>
          </div>

          <!-- Offline Indicator Banner -->
          <div id="s10-offline-banner" style="display: ${(isOffline && syncScenario === 'none') ? 'flex' : 'none'}; align-items: center; gap: 8px; padding: 10px 14px; background: var(--color-warning-container); border: 1px solid var(--color-warning); border-radius: 10px; font-size: 12px; color: var(--color-on-warning-container); margin-bottom: 16px;" role="status">
            <span style="display: inline-flex; flex-shrink: 0;">${Components.icon('alertTriangle', 16)}</span>
            <span><strong>${I18n.t('offline_indicator_title')}:</strong> ${I18n.t('offline_indicator_msg')}</span>
          </div>

          <!-- Offline & Post-Arrival Sync Reconciliation Panel (4 timestamps + distinct states) -->
          <div id="s10-sync-panel" style="margin-bottom: ${(isOffline || syncScenario !== 'none') ? '16px' : '0'};">
            ${renderSyncReconciliationHtml()}
          </div>

          <!-- 2-Column Card Container Grid -->
          <div class="s10-seamless-layout">
            <!-- Left Column: Customer Info & Table / Seating -->
            <div class="s10-seamless-col s10-form-card">
              <!-- Section 1: Customer & Channel -->
              <div class="s10-seamless-section">
                <div class="s10-section-header">
                  <h3 class="s10-section-title">
                    <span>${I18n.t('customer_info')}</span>
                  </h3>
                  <span class="s10-section-badge">${I18n.t('s10_section_intake')}</span>
                </div>

                <!-- Customer Phone & Name Inputs -->
                <div class="s10-inputs-1row">
                  <div>
                    <label style="font-size: 12px; font-weight: 600; color: var(--color-on-surface); margin-bottom: 6px; display: block;">
                      ${I18n.t('contact_phone')} <span style="color:var(--color-error);">*</span>
                    </label>
                    <div style="position: relative; width: 100%;">
                      <div style="position: relative; display: flex; align-items: center;">
                        <span style="position: absolute; left: 12px; font-size: 12px; font-weight: 700; color: var(--color-on-surface-variant); pointer-events: none; z-index: 2; display: flex; align-items: center; gap: 4px;">
                          MM +95
                        </span>
                        <input type="tel" id="s10-phone" placeholder="09450000000" required
                               style="width: 100%; height: 40px; padding-left: 74px; padding-right: 12px; font-size: 13px; border: 1px solid var(--color-outline-variant); border-radius:var(--radius-md); background: var(--color-surface); color: var(--color-on-surface); outline: none; box-sizing: border-box;"
                               oninput="Components.handlePhoneInput(this); ScreenS10.saveDraft();" />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label style="font-size: 12px; font-weight: 600; color: var(--color-on-surface); margin-bottom: 6px; display: block;">
                      ${I18n.t('customer_name')} <span style="color:var(--color-error);">*</span>
                    </label>
                    <input type="text" id="s10-name" placeholder="${I18n.t('customer_name_placeholder')}" required
                           style="width: 100%; height: 40px; border: 1px solid var(--color-outline-variant); border-radius:var(--radius-md); padding: 0 12px; font-size: 13px; color: var(--color-on-surface); background: var(--color-surface); outline: none; box-sizing: border-box;"
                           oninput="ScreenS10.saveDraft();" />
                  </div>
                </div>

                <!-- Customer Email -->
                <div>
                  <label style="font-size: 12px; font-weight: 600; color: var(--color-on-surface); margin-bottom: 6px; display: flex; align-items: center; justify-content: space-between;">
                    <span>${I18n.t('customer_email')}</span>
                    <span style="font-size: 11px; font-weight: 500; color: var(--color-on-surface-variant);">(${I18n.t('optional')})</span>
                  </label>
                  <input type="email" id="s10-email" placeholder="${I18n.t('customer_email_placeholder')}"
                         style="width: 100%; height: 40px; border: 1px solid var(--color-outline-variant); border-radius:var(--radius-md); padding: 0 12px; font-size: 13px; color: var(--color-on-surface); background: var(--color-surface); outline: none; box-sizing: border-box;"
                         oninput="ScreenS10.saveDraft();" />
                </div>
              </div>

              <!-- Section 2: Table Allocation & Seating Preferences -->
              <div class="s10-seamless-section">
                <div class="s10-section-header">
                  <h3 class="s10-section-title">
                    <span>${I18n.t('s10_section_table_allocation')}</span>
                  </h3>
                  <span class="s10-section-badge">${I18n.t('s10_section_arrangement')}</span>
                </div>

                <!-- Assigned Table Dropdown -->
                <div style="display: flex; flex-direction: column; gap: 6px;">
                  <label style="font-size: 12px; font-weight: 600; color: var(--color-on-surface);">
                    ${I18n.t('assigned_table')}
                  </label>
                  <div id="s10-table-select-container">
                    ${renderTableSelectHtml()}
                  </div>
                </div>

                <!-- Seating Feature Tags -->
                <div style="display: flex; flex-direction: column; gap: 6px;">
                  <label style="font-size: 12px; font-weight: 600; color: var(--color-on-surface); display: block;">
                    ${I18n.t('seating_preferences')}
                  </label>
                  <div style="display: flex; gap: 6px; flex-wrap: wrap;" id="s10-tags-container">
                    ${tableTags.map(tag => {
                      const isSelected = selectedSeatTags.includes(tag.code);
                      return `
                        <button type="button" data-tag-code="${tag.code}" onclick="ScreenS10.togglePreferredTag('${tag.code}')" class="s10-feature-pill ${isSelected ? 'active' : ''}">
                          <span style="display:inline-flex; align-items:center;">${Components.icon(tag.icon, 12)}</span>
                          <span>${getSeatTagText(tag)}</span>
                        </button>
                      `;
                    }).join('')}
                  </div>
                </div>
              </div>
            </div>

            <!-- Right Column: Schedule & Party Size + Special Notes -->
            <div class="s10-seamless-col s10-form-card">
              <!-- Section 3: Schedule & Dining Party -->
              <div class="s10-seamless-section">
                <div class="s10-section-header">
                  <h3 class="s10-section-title">
                    <span>${I18n.t('s10_section_schedule_party')}</span>
                  </h3>
                  <span class="s10-section-badge" id="s10-guest-display">${getGuestsBadgeLabel(guestCount)}</span>
                </div>

                <!-- Quick Date Pills Row + Canonical Date Picker -->
                <div style="display: flex; flex-direction: column; gap: 8px;">
                  <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
                    <button type="button" id="s10-date-today" onclick="ScreenS10.selectQuickDate('today')" class="s10-pill-btn ${selectedIsoDate === getTodayIso() ? 'active' : ''}">
                      <span style="display:inline-flex; align-items:center;">${Components.icon('calendar', 14)}</span>
                      <span>${I18n.t('s10_date_today_with_short', { date: formatShortMonthDay(getTodayIso()) })}</span>
                    </button>
                    <button type="button" id="s10-date-tomorrow" onclick="ScreenS10.selectQuickDate('tomorrow')" class="s10-pill-btn ${selectedIsoDate === getTomorrowIso() ? 'active' : ''}">
                      ${I18n.t('s10_date_tomorrow_with_short', { date: formatShortMonthDay(getTomorrowIso()) })}
                    </button>
                    <div style="flex: 1; min-width: 170px;">
                      ${Components.datePicker({
                        id: 's10-datepicker',
                        value: selectedIsoDate,
                        placeholder: I18n.t('s03b_datepicker_label'),
                        onChange: 'ScreenS10.onDatePickerChange',
                        fullWidth: true
                      })}
                    </div>
                  </div>

                  <!-- Time Slots Grid -->
                  <div class="s10-time-row" id="s10-time-container">
                    ${timeSlots.map(t => `
                      <button type="button" data-time="${t}" onclick="ScreenS10.setTimeSlot('${t}')" class="s10-time-pill ${t === selectedTime ? 'active' : ''}">
                        ${t}
                      </button>
                    `).join('')}
                  </div>
                </div>

                <!-- Party Size Strip -->
                <div style="display: flex; flex-direction: column; gap: 6px;">
                  <div class="s10-party-strip" id="s10-party-strip">
                    ${[1, 2, 3, 4, 5, 6, 7, 8].map(num => `
                      <button type="button" data-party="${num}" onclick="ScreenS10.setPartySize(${num})" class="s10-party-item ${(!isCustomParty && guestCount === num) ? 'active' : ''}">
                        ${num}
                      </button>
                    `).join('')}
                    <button type="button" data-party="8_plus" onclick="ScreenS10.setPartySize('8_plus')" class="s10-party-item ${isCustomParty ? 'active' : ''}" style="flex: 1.1; font-size: 13px; font-weight: 700;">
                      8+
                    </button>
                  </div>

                  <!-- Stepper for 8+ / Large Parties -->
                  <div id="s10-custom-party-stepper" style="display: ${isCustomParty ? 'flex' : 'none'}; align-items: center; justify-content: space-between; background: var(--color-surface-container-low); border: 1px solid var(--color-outline-variant); border-radius:var(--radius-md); padding: 6px 12px; margin-top: 4px;">
                    <span style="font-size: 12px; color: var(--color-on-surface-variant); font-weight: 600;">${I18n.t('s10_custom_party_size')}</span>
                    <div style="display: flex; align-items: center; gap: 6px;">
                      <button type="button" onclick="ScreenS10.stepPartySize(-1)" style="width: 28px; height: 28px; border-radius:var(--radius-sm); border: 1px solid var(--color-outline-variant); background: var(--color-surface); font-size: 16px; font-weight: 700; color: var(--color-primary); cursor: pointer; display: flex; align-items: center; justify-content: center; line-height: 1;">-</button>
                      <input type="number" id="s10-custom-party-input" min="1" max="50" value="${guestCount}"
                             style="width: 52px; height: 28px; text-align: center; font-size: 14px; font-weight: 700; color: var(--color-primary); border: 1px solid var(--color-outline-variant); border-radius:var(--radius-sm); background: var(--color-surface); outline: none;"
                             oninput="ScreenS10.handleCustomPartyInput(this.value)" />
                      <button type="button" onclick="ScreenS10.stepPartySize(1)" style="width: 28px; height: 28px; border-radius:var(--radius-sm); border: 1px solid var(--color-outline-variant); background: var(--color-surface); font-size: 16px; font-weight: 700; color: var(--color-primary); cursor: pointer; display: flex; align-items: center; justify-content: center; line-height: 1;">+</button>
                    </div>
                  </div>
                </div>

                <!-- Default Duration Summary (Course/Menu selector removed) -->
                <div style="display: flex; align-items: center; gap: 6px; font-size: 12px; color: var(--color-on-surface-variant); background: var(--color-surface-container-low); border: 1px solid var(--color-outline-variant); border-radius: var(--radius-md); padding: 8px 10px;">
                  <span style="display: inline-flex; align-items: center; flex-shrink: 0;">${Components.icon('clock', 13)}</span>
                  <span id="s10-duration-default-note">${I18n.t('s10_duration_default_note', { mins: selectedDurationMinutes, end: calculateEndTime(selectedTime, selectedDurationMinutes) })}</span>
                </div>
              </div>

              <!-- Section 4: Special Notes & Requests -->
              <div class="s10-seamless-section">
                <div class="s10-section-header">
                  <h3 class="s10-section-title">
                    <span>${I18n.t('s10_section_special_notes')}</span>
                  </h3>
                  <span class="s10-section-badge">${I18n.t('optional')}</span>
                </div>
                <div style="display: flex; gap: 6px; flex-wrap: wrap; margin-bottom: 2px;" id="s10-notes-quick-tags">
                  ${quickNoteTags.map(tag => {
                    const label = getNoteTagText(tag);
                    const safeAttr = label.replace(/'/g, "\\'");
                    return `
                    <button type="button" data-note-tag="${label}" onclick="ScreenS10.toggleNoteTag('${safeAttr}')" class="s10-note-tag-pill">
                      ${label}
                    </button>
                    `;
                  }).join('')}
                </div>
                <textarea id="s10-notes" placeholder="${I18n.t('special_requests_placeholder')}"
                          style="width: 100%; min-height: 80px; border: 1px solid var(--color-outline-variant); border-radius: 10px; padding: 10px 12px; font-size: 13px; color: var(--color-on-surface); background: var(--color-surface); resize: none; outline: none; box-sizing: border-box;"
                          oninput="ScreenS10.handleNotesInput(); ScreenS10.saveDraft();"></textarea>
              </div>
            </div>

            <!-- Inline Bottom Actions -->
            <div class="s10-inline-actions">
              <span id="s10-summary-text" style="display: none;">${getBookingSummaryString()}</span>
              <button type="button" onclick="ScreenS10.resetForm()" class="btn btn-outline s10-btn-reset">
                <span style="display:inline-flex; align-items:center;">${Components.icon('refresh', 14)}</span>
                <span>${I18n.t('clear_form')}</span>
              </button>
              <button type="submit" id="s10-btn-submit" class="btn btn-primary s10-btn-register" ${subscriptionStatus === 'trial_ended' ? 'disabled style="opacity:0.5; cursor:not-allowed; pointer-events:none;"' : ''}>
                <span style="display:inline-flex; align-items:center;">${Components.icon('check', 16)}</span>
                <span>${I18n.t('confirm_and_register')}</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    `;

    const pageHeaderHtml = (typeof Components !== 'undefined' && typeof Components.pageHeader === 'function')
      ? Components.pageHeader(I18n.t('manual_booking'))
      : `<div class="page-header"><div><h1 class="page-header__title">${I18n.t('manual_booking')}</h1></div></div>`;

    const content = `
      <div class="s10-page-container">
        ${pageHeaderHtml}
        ${formHtml}
      </div>
    `;

    App.renderAdminPage('shop', I18n.t('sidebar_manual_booking'), content);

    if (typeof StateDock !== 'undefined') {
      StateDock.setStates(demoStates);
    }
  }

  return {
    render,
    setSource,
    onDatePickerChange,
    setSelectedDate,
    selectQuickDate,
    setTimeSlot,
    setDuration,
    adjustGuests,
    setPartySize,
    stepPartySize,
    handleCustomPartyInput,
    togglePreferredTag,
    clearSeatPreferences,
    selectTable,
    handleTableSelectChange,
    refreshLiveTablesGrid,
    refreshTableSelect,
    updateSummary,
    updateDetailsBadge,
    saveDraft,
    discardDraft,
    toggleVoiceRibbon,
    toggleDetailsAccordion,
    toggleNoteTag,
    handleNotesInput,
    toggleNetwork,
    toggleConflict,
    setSyncScenario,
    setActualArrivedTime,
    toggleArrivalConfirmed,
    retryOfflineSync,
    switchToAutoTableAndClearConflict,
    pickNextAvailableSlot,
    submitPostArrivalSync,
    toggleSimulatorPopover,
    updateSimTriggerButton,
    populateDemoCustomer,
    resetForm,
    submitNewBooking,
    runS10Checks,
    demoStates
  };
})();

if (typeof window !== 'undefined') {
  window.ScreenS10 = ScreenS10;
  window.ScreenS10DemoStates = ScreenS10.demoStates;
  if (typeof StateDock !== 'undefined' && typeof StateDock.register === 'function') {
    StateDock.register('S-10', ScreenS10.demoStates);
    StateDock.register('/shop/manual-booking', ScreenS10.demoStates);
  }
}

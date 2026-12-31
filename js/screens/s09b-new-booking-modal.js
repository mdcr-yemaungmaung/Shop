/* ============================================================
   EzBookNow Screen S-03-B — Quick New Booking Modal Screen
   Responsive single-column progressive-disclosure modal dialog
   ============================================================ */

const ScreenS09B = (() => {
  let modalElement = null;

  let bookingSource = 'phone';
  let guestCount = 4;
  let selectedIsoDate = (typeof MockData !== 'undefined' && MockData.getBusinessDate) ? MockData.getBusinessDate() : '2026-07-20';
  let selectedTime = '19:00';
  let selectedDurationMinutes = 90;
  let selectedSeatTags = [];
  let selectedTableId = '';
  let isCustomParty = false;

  // Shop default duration is fixed at 90 minutes (Course/Menu selector removed from S-09-B)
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
  let isDetailsExpanded = false;

  // Simulator, offline sync reconciliation & subscription states
  // Clean default: active and online. Simulation states are activated via StateDock on demand.
  let isOffline = false;
  let forceConflict = false;
  let subscriptionStatus = 'active';
  // 'none' | 'pending_sync' | 'slot_conflict' | 'arrived_late_sync' | 'billing_review_required'
  let syncScenario = 'none';
  let acceptedAt = new Date().toISOString();
  let actualArrivedTime = '';
  let syncedAt = '';
  let arrivalConfirmed = false;
  let pendingClientRequestId = generateClientRequestId();

  // Sanitize any legacy persisted trial_ended / offline keys from localStorage to prevent permanent blocking
  try {
    if (localStorage.getItem('ez_subscription_status') === 'trial_ended') {
      localStorage.removeItem('ez_subscription_status');
    }
    if (localStorage.getItem('s09_offline') === 'true') {
      localStorage.setItem('s09_offline', 'false');
    }
    if (localStorage.getItem('s09_force_conflict') === 'true') {
      localStorage.setItem('s09_force_conflict', 'false');
    }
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
    { code: 'near_tv', key: 's03b_tag_near_tv', label: 'Near TV', icon: 'barChart' },
    { code: 'window', key: 's03b_tag_window', label: 'Window View', icon: 'eye' },
    { code: 'quiet', key: 's03b_tag_quiet', label: 'Quiet Area', icon: 'shield' },
    { code: 'private_room', key: 's03b_tag_private_room', label: 'Private Room', icon: 'lock' },
    { code: 'outdoor', key: 's03b_tag_outdoor', label: 'Outdoor Patio', icon: 'utensils' },
    { code: 'counter', key: 's03b_tag_counter', label: 'Bar Counter', icon: 'armchair' }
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

  function renderVoiceRibbonHtml(prefix = 's03b') {
    const hasKey = (typeof VoiceEngine !== 'undefined' && VoiceEngine.hasApiKey) ? VoiceEngine.hasApiKey() : false;
    return `
      <div class="s09b-voice-ribbon-card" id="${prefix}-voice-ribbon">
        <!-- Compact Header Bar (Always Visible) -->
        <div class="s09b-voice-compact-bar">
          <div style="display: flex; align-items: center; gap: 10px; flex-wrap: wrap;">
            <button type="button" class="s09b-voice-mic-circle" id="${prefix}-btn-mic-toggle" title="${I18n.t('voice_ai_mic_tooltip')}">
              <span id="${prefix}-mic-icon" style="display: inline-flex; align-items: center; justify-content: center; color: var(--color-on-primary);">
                ${Components.icon('sparkles', 18)}
              </span>
            </button>
            <div class="s09b-voice-pill-badge">
              <span style="display: inline-flex; align-items: center; color: var(--color-primary);">${Components.icon('sparkles', 14)}</span>
              <span style="font-weight: 700; color: var(--color-primary); font-size: 12px;">${I18n.t('voice_ai_title')}</span>
            </div>
            <span style="font-size: 12px; color: var(--color-on-surface-variant); font-weight: 500;">${I18n.t('voice_ai_subtitle')}</span>
          </div>

          <button type="button" class="s09b-voice-expand-btn" id="${prefix}-btn-voice-expand" onclick="ScreenS09B.toggleVoiceRibbon()">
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

          <!-- 1-Tap Demo Scenarios -->
          <div class="s-voice-scenarios-bar" style="margin-top: 6px;">
            <span class="s-voice-scenarios-title" style="font-size: 11px;">${I18n.t('voice_ai_demos_label')}</span>
            <button type="button" class="s-voice-scenario-chip" data-scenario="burmese_vip">
              ${Components.icon('sparkles', 12)}
              <span>${I18n.t('voice_ai_demo_vip')}</span>
              <span class="s-voice-chip-badge">${I18n.t('voice_ai_demo_vip_badge')}</span>
            </button>
            <button type="button" class="s-voice-scenario-chip" data-scenario="english_terrace">
              ${Components.icon('utensils', 12)}
              <span>${I18n.t('voice_ai_demo_terrace')}</span>
              <span class="s-voice-chip-badge">${I18n.t('voice_ai_demo_terrace_badge')}</span>
            </button>
          </div>
        </div>
      </div>
    `;
  }

  let s03bWaveformVisualizer = null;
  let s03bRecordingTimer = null;
  let s03bRecordingSecs = 0;

  function initVoiceRibbon(prefix = 's03b', onApplyCallback) {
    if (typeof VoiceEngine === 'undefined') return;

    const canvasEl = document.getElementById(`${prefix}-waveform-canvas`);
    if (canvasEl) {
      if (s03bWaveformVisualizer) s03bWaveformVisualizer.stop();
      s03bWaveformVisualizer = VoiceEngine.initWaveformVisualizer(canvasEl);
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
      s03bRecordingSecs = 0;
      if (timerText) {
        timerText.style.display = 'inline';
        timerText.textContent = '00:00';
      }
      if (s03bRecordingTimer) clearInterval(s03bRecordingTimer);
      s03bRecordingTimer = setInterval(() => {
        s03bRecordingSecs++;
        const mins = String(Math.floor(s03bRecordingSecs / 60)).padStart(2, '0');
        const secs = String(s03bRecordingSecs % 60).padStart(2, '0');
        if (timerText) timerText.textContent = `${mins}:${secs}`;
      }, 1000);
    };

    const stopTimer = () => {
      if (s03bRecordingTimer) {
        clearInterval(s03bRecordingTimer);
        s03bRecordingTimer = null;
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
          s03bWaveformVisualizer?.resetToAmbient();

          const result = await VoiceEngine.extractReservationFromAudio(blob, liveText);
          if (statusText) statusText.textContent = 'Extracted details successfully!';
          if (result.rawTranscript) updateTranscript(result.rawTranscript);
          onApplyCallback(result);
        } catch (err) {
          console.error('Voice recording extraction error:', err);
          if (statusText) statusText.textContent = I18n.t('voice_ai_extract_failed');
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
              s03bWaveformVisualizer?.drawLive(data);
            },
            onLiveTranscript: (text) => {
              updateTranscript(text);
            },
            onStateChange: (state, msg) => {
              if (state === 'error') {
                stopTimer();
                micBtn.classList.remove('recording');
                s03bWaveformVisualizer?.resetToAmbient();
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
          s03bWaveformVisualizer?.resetToAmbient();
          if (statusText) statusText.textContent = I18n.t('voice_ai_mic_denied');
        }
      }
    });

    const ribbonEl = document.getElementById(`${prefix}-voice-ribbon`);
    ribbonEl?.querySelectorAll('.s-voice-scenario-chip').forEach(chip => {
      chip.addEventListener('click', () => {
        const scenarioKey = chip.getAttribute('data-scenario');
        const preset = VoiceEngine.getPreset(scenarioKey);
        if (preset) {
          updateTranscript(preset.rawTranscript);
          if (statusText) statusText.textContent = I18n.t('voice_ai_applied_demo', { label: preset.label });
          onApplyCallback(preset);
        }
      });
    });

    document.getElementById(`${prefix}-btn-voice-key`)?.addEventListener('click', () => {
      VoiceEngine.openApiKeyModal(() => {
        const keyLabel = document.getElementById(`${prefix}-voice-key-label`);
        if (keyLabel) {
          keyLabel.textContent = VoiceEngine.hasApiKey() ? I18n.t('voice_ai_key_active') : I18n.t('voice_ai_key_set');
        }
      });
    });
  }

  function toggleVoiceRibbon(forceExpand) {
    if (typeof forceExpand === 'boolean') {
      isVoiceExpanded = forceExpand;
    } else {
      isVoiceExpanded = !isVoiceExpanded;
    }

    const collEl = document.getElementById('s09b-voice-collapsible');
    const labelEl = document.getElementById('s09b-expand-label');
    const iconEl = document.getElementById('s09b-expand-icon');

    if (collEl) {
      collEl.style.display = isVoiceExpanded ? 'block' : 'none';
    }
    if (labelEl) {
      labelEl.innerText = isVoiceExpanded ? I18n.t('voice_ai_collapse') : I18n.t('voice_ai_expand');
    }
    if (iconEl) {
      iconEl.innerHTML = Components.icon('chevronDown', 14);
      iconEl.style.transform = isVoiceExpanded ? 'rotate(180deg)' : 'none';
      iconEl.style.transition = 'transform 0.2s ease';
    }
  }

  function applyVoiceReservationToModal(res) {
    if (!res) return;

    // 1. Booking Source (Strictly Phone)
    setSource('phone');

    // 2. Customer Name
    if (res.guestName) {
      const nameInput = document.getElementById('new-book-name');
      if (nameInput) {
        nameInput.value = res.guestName;
        nameInput.classList.remove('s-field-voice-highlight');
        void nameInput.offsetWidth;
        nameInput.classList.add('s-field-voice-highlight');
        setTimeout(() => nameInput.classList.remove('s-field-voice-highlight'), 2600);
      }
    }

    // 3. Customer Phone
    if (res.phone) {
      const phoneInput = document.getElementById('new-book-phone');
      if (phoneInput) {
        phoneInput.value = res.phone;
        phoneInput.classList.remove('s-field-voice-highlight');
        void phoneInput.offsetWidth;
        phoneInput.classList.add('s-field-voice-highlight');
        setTimeout(() => phoneInput.classList.remove('s-field-voice-highlight'), 2600);
      }
    }

    // 4. Date
    if (res.date) {
      setSelectedDate(res.date);
    }

    // 5. Time
    if (res.time) {
      setTimeSlot(res.time);
    }

    // 6. Party Size / Guests
    if (res.pax) {
      setPartySize(Math.max(1, Math.min(50, res.pax)));
    }

    // 7. Seating Preference Tags
    const targetTag = res.preferredTag || (res.preferredZone ? {
      'private_room': 'private_room',
      'pdr': 'private_room',
      'outdoor': 'outdoor',
      'terrace': 'outdoor',
      'counter': 'counter',
      'bar': 'counter',
      'window': 'window',
      'quiet': 'quiet'
    }[res.preferredZone.toLowerCase()] : null);

    if (targetTag) {
      if (!selectedSeatTags.includes(targetTag)) {
        selectedSeatTags.push(targetTag);
      }
      updateTagButtons();
      refreshTableSelect();
      const tableSelect = document.getElementById('new-book-table');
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
    if (res.allergies && res.allergies.length > 0) {
      notesParts.push(`Allergies: ${res.allergies.join(', ')}`);
    }
    if (res.specialNotes) {
      notesParts.push(res.specialNotes);
    }
    if (notesParts.length > 0) {
      const notesInput = document.getElementById('new-book-notes');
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
    if (typeof showToast === 'function') {
      showToast('success', I18n.t('s09b_toast_voice_filled'), I18n.t('s09b_toast_voice_modal_desc', { name: res.guestName || I18n.t('guest'), pax: res.pax || 2, time: res.time || '19:00' }));
    }
  }

  function matchesTablePreference(table, selectedTags) {
    if (!selectedTags || selectedTags.length === 0) return true;
    const tableTagsList = (table.seat_tags || []).map(t => String(t).toLowerCase());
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

  // Real-time table slot reservation overlap check (BD §3.15, CHK-SCR-S09B-VALD-005)
  function isTableReservedAtSlot(table, date, time, durationMinutes) {
    if (typeof MockData === 'undefined' || !MockData.shopReservations) return false;
    const [startH, startM] = (time || '19:00').split(':').map(Number);
    const newStartMins = (startH || 19) * 60 + (startM || 0);
    const newEndMins = newStartMins + (durationMinutes || 90);

    return MockData.shopReservations.some(res => {
      if (res.status === 'cancelled') return false;
      const resDate = res.date || (res.starts_at ? res.starts_at.slice(0, 10) : '');
      if (resDate !== date) return false;
      const isSameTable = (res.table_id && (res.table_id === table.id || res.table_id === table.name)) ||
                          (res.table && (res.table === table.name || res.table === table.id));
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

  function getFilteredTables() {
    const allTables = MockData.tables || [];
    return allTables.filter(t => {
      const fitsParty = (t.seats || 2) >= guestCount;
      const matchesPref = matchesTablePreference(t, selectedSeatTags);
      return fitsParty && matchesPref;
    });
  }

  function renderTableSelectHtml(selectedTableValue = '') {
    const filtered = getFilteredTables();
    const isSelectedStillValid = selectedTableValue && filtered.some(t => t.name === selectedTableValue);
    const currentVal = isSelectedStillValid ? selectedTableValue : '';

    const options = [];
    if (filtered.length > 0) {
      const autoLabel = selectedSeatTags.length > 0
        ? I18n.t('s10_auto_table_filtered_short', { n: filtered.length })
        : I18n.t('s10_auto_table_short', { n: filtered.length });
      options.push({ value: '', label: autoLabel, icon: 'sparkles' });
      filtered.forEach(t => {
        const isReserved = isTableReservedAtSlot(t, selectedIsoDate, selectedTime, selectedDurationMinutes);
        const labelText = isReserved
          ? `${t.name} (${t.seats} ${I18n.t('table_seats_unit')} · ${t.type}) — [Reserved ${selectedTime}]`
          : `${t.name} (${t.seats} ${I18n.t('table_seats_unit')} · ${t.type})`;
        options.push({
          value: t.name,
          label: labelText,
          icon: isReserved ? 'alertTriangle' : 'armchair'
        });
      });
    } else {
      options.push({ value: '', label: I18n.t('s03b_table_unassigned'), icon: 'armchair' });
    }

    const selectHtml = Components.customSelect({
      id: 'new-book-table',
      name: 'new-book-table',
      value: currentVal,
      fullWidth: true,
      size: 'sm',
      options,
      onChange: 'ScreenS09B.handleTableSelectChange'
    });

    const noMatchWarningHtml = filtered.length === 0
      ? `
        <div id="s09b-no-table-warning" style="display: flex; align-items: flex-start; gap: 6px; padding: 8px 10px; background: var(--color-error-container); border: 1px solid var(--color-reservation-status-cancelled-border); border-radius:var(--radius-md); margin-top: 4px; font-size: 11.5px; color: var(--color-on-error-container);">
          <span style="display: inline-flex; align-items: center; color: var(--color-error); flex-shrink: 0; margin-top: 1px;">${Components.icon('alertTriangle', 16)}</span>
          <div>
            <strong>${I18n.t('no_matching_tables_prefix')}</strong>
            ${I18n.t('no_tables_capacity_match', { guests: guestCount, criteria: selectedSeatTags.length > 0 ? selectedSeatTags.join(', ') : I18n.t('criteria_fallback') })}
          </div>
        </div>
      `
      : '';

    return selectHtml;
  }

  function handleTableSelectChange(val) {
    selectedTableId = val || '';
    updateSummary();
    updateDetailsBadge();
    saveDraft();
    if (typeof StateDock !== 'undefined') StateDock.refresh();
  }

  function refreshTableSelect(forceVal) {
    const container = document.getElementById('s09b-table-select-container');
    const tableSelect = document.getElementById('new-book-table');
    const currentVal = forceVal !== undefined ? forceVal : (selectedTableId || (tableSelect ? tableSelect.value : ''));
    if (container) {
      container.innerHTML = renderTableSelectHtml(currentVal);
    }
  }

  function clearSeatPreferences() {
    selectedSeatTags = [];
    updateTagButtons();
    refreshTableSelect();
    updateSummary();
    updateDetailsBadge();
  }

  const timeSlots = ['18:00', '18:30', '19:00', '19:30', '20:00', '20:30', '21:00', '21:30'];

  function getDateStatus(isoDate) {
    const parts = isoDate.split('-').map(n => parseInt(n, 10));
    const d = new Date(parts[0], parts[1] - 1, parts[2]);
    const dayOfWeek = d.getDay();
    const dayNum = d.getDate();

    if (dayOfWeek === 0) {
      return { status: 'closed', label: I18n.t('date_status_closed'), dotColor: 'var(--color-outline)', bg: 'var(--color-surface-dim)', color: 'var(--color-on-surface-variant)' };
    }
    if (dayNum === 10 || dayNum === 24) {
      return { status: 'full', label: I18n.t('date_status_full'), dotColor: 'var(--color-error)', bg: 'var(--color-error-container)', color: 'var(--color-on-error-container)' };
    }
    if (dayOfWeek === 6 || dayNum === 7 || dayNum === 14) {
      return { status: 'limited', label: I18n.t('date_status_limited'), dotColor: 'var(--color-account-status-remanded)', bg: 'var(--color-warning-container)', color: 'var(--color-on-warning-container)' };
    }
    return { status: 'available', label: I18n.t('date_status_available'), dotColor: 'var(--color-primary)', bg: 'var(--color-primary-fixed-dim)', color: 'var(--color-primary)' };
  }

  function getFullDisplay(isoDate) {
    return I18n.formatFullDate(isoDate);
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

  function selectQuickDate(type) {
    if (type === 'today') {
      setSelectedDate(getTodayIso());
    } else if (type === 'tomorrow') {
      setSelectedDate(getTomorrowIso());
    }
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
    const activeDateDisplay = getFullDisplay(selectedIsoDate);
    const activeStatus = getDateStatus(selectedIsoDate);

    // Update Quick Date Pills
    const btnToday = document.getElementById('s09b-date-today');
    const btnTomorrow = document.getElementById('s09b-date-tomorrow');

    if (btnToday) btnToday.classList.toggle('active', selectedIsoDate === todayStr);
    if (btnTomorrow) btnTomorrow.classList.toggle('active', selectedIsoDate === tomorrowStr);

    const dpInput = document.getElementById('s09b-datepicker');
    if (dpInput && dpInput.value !== isoDate) {
      dpInput.value = isoDate;
      const triggerText = document.querySelector('#s09b-datepicker_wrapper .ez-datepicker-text');
      if (triggerText) triggerText.textContent = isoDate;
    }

    const dateDisplay = document.getElementById('s09b-selected-date-display');
    if (dateDisplay) {
      dateDisplay.innerText = `${activeDateDisplay} • ${activeStatus.label}`;
    }

    updateSummary();
    saveDraft();
  }

  function setTimeSlot(time) {
    selectedTime = time;
    const timeContainer = document.getElementById('s09b-time-container');
    if (timeContainer) {
      const timeButtons = timeContainer.querySelectorAll('button[data-time]');
      timeButtons.forEach(btn => {
        const btnTime = btn.getAttribute('data-time');
        btn.classList.toggle('active', btnTime === selectedTime);
      });
    }

    updateSummary();
    saveDraft();
  }

  function toggleDetailsAccordion() {
    isDetailsExpanded = !isDetailsExpanded;
    const bodyEl = document.getElementById('s09b-details-body');
    const chevronEl = document.getElementById('s09b-details-chevron');

    if (bodyEl) {
      bodyEl.style.display = isDetailsExpanded ? 'flex' : 'none';
    }
    if (chevronEl) {
      chevronEl.innerHTML = Components.icon('chevronDown', 15);
      chevronEl.style.transform = isDetailsExpanded ? 'rotate(180deg)' : 'none';
      chevronEl.style.transition = 'transform 0.2s ease';
    }
  }

  function updateDetailsBadge() {
    const badgeEl = document.getElementById('s09b-details-badge');
    const tableSelect = document.getElementById('new-book-table');
    const tableName = tableSelect && tableSelect.value ? tableSelect.value : I18n.t('s10_auto_table_label');
    if (badgeEl) {
      const parts = [tableName];
      if (selectedSeatTags.length > 0) {
        parts.push(`${selectedSeatTags.length} Tags`);
      }
      badgeEl.innerText = parts.join(' · ');
    }
  }

  function setPartySize(val) {
    if (val === '8_plus' || val === '8_vip') {
      isCustomParty = true;
      if (guestCount < 8) {
        guestCount = 8;
      }
    } else {
      const num = parseInt(val, 10) || 4;
      guestCount = Math.max(1, Math.min(50, num));
      isCustomParty = (guestCount > 8);
    }

    const guestDisplay = document.getElementById('s09b-guest-display');
    if (guestDisplay) {
      guestDisplay.innerText = getGuestsBadgeLabel(guestCount);
    }

    const stepperEl = document.getElementById('s09b-custom-party-stepper');
    if (stepperEl) {
      stepperEl.style.display = isCustomParty ? 'flex' : 'none';
    }
    const inputEl = document.getElementById('s09b-custom-party-input');
    if (inputEl) {
      inputEl.value = guestCount;
    }

    updatePartyStrip();
    refreshTableSelect();
    updateSummary();
    updateDetailsBadge();
    saveDraft();
  }

  function stepPartySize(delta) {
    guestCount = Math.max(1, Math.min(50, guestCount + delta));
    isCustomParty = true;

    const guestDisplay = document.getElementById('s09b-guest-display');
    if (guestDisplay) {
      guestDisplay.innerText = getGuestsBadgeLabel(guestCount);
    }
    const stepperEl = document.getElementById('s09b-custom-party-stepper');
    if (stepperEl) {
      stepperEl.style.display = 'flex';
    }
    const inputEl = document.getElementById('s09b-custom-party-input');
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

      const guestDisplay = document.getElementById('s09b-guest-display');
      if (guestDisplay) {
        guestDisplay.innerText = getGuestsBadgeLabel(guestCount);
      }

      updatePartyStrip();
      refreshTableSelect();
      updateSummary();
      updateDetailsBadge();
      saveDraft();
    }
  }

  function updatePartyStrip() {
    const strip = document.getElementById('s09b-party-strip');
    if (!strip) return;
    const buttons = strip.querySelectorAll('button[data-party]');
    buttons.forEach(btn => {
      const p = btn.getAttribute('data-party');
      if (p === '8_plus' || p === '8_vip') {
        btn.classList.toggle('active', isCustomParty || guestCount > 8);
      } else {
        btn.classList.toggle('active', !isCustomParty && parseInt(p, 10) === guestCount);
      }
    });
  }

  function updateTagButtons() {
    const tagsContainer = document.getElementById('s09b-tags-container');
    if (!tagsContainer) return;
    const tagButtons = tagsContainer.querySelectorAll('button[data-tag-code]');
    tagButtons.forEach(btn => {
      const code = btn.getAttribute('data-tag-code');
      btn.classList.toggle('active', selectedSeatTags.includes(code));
    });
  }

  function toggleNoteTag(tag) {
    const notesInput = document.getElementById('new-book-notes');
    if (!notesInput) return;

    let currentVal = notesInput.value.trim();
    const tags = currentVal.split(/\s*,\s*|\s*\|\s*/).map(s => s.trim()).filter(Boolean);
    const existingIndex = tags.findIndex(t => t.toLowerCase() === tag.toLowerCase());

    if (existingIndex >= 0) {
      tags.splice(existingIndex, 1);
    } else {
      tags.push(tag);
    }

    notesInput.value = tags.join(', ');
    updateNoteTagPills();
    saveDraft();
  }

  function handleNotesInput() {
    updateNoteTagPills();
  }

  function updateNoteTagPills() {
    const notesInput = document.getElementById('new-book-notes');
    const val = (notesInput?.value || '').toLowerCase();
    const pillsContainer = document.getElementById('s09b-notes-quick-tags');
    if (!pillsContainer) return;

    pillsContainer.querySelectorAll('button[data-note-tag]').forEach(btn => {
      const tag = btn.getAttribute('data-note-tag').toLowerCase();
      btn.classList.toggle('active', val.includes(tag));
    });
  }

  let isSimPopoverOpen = false;

  function toggleSimulatorPopover(forceState) {
    const popover = document.getElementById('s09b-sim-popover');
    if (!popover) return;
    if (typeof forceState === 'boolean') {
      isSimPopoverOpen = forceState;
    } else {
      isSimPopoverOpen = !isSimPopoverOpen;
    }
    popover.style.display = isSimPopoverOpen ? 'block' : 'none';
  }

  function updateSimTriggerButton() {
    const triggerBtn = document.getElementById('s09b-sim-trigger-btn');
    if (!triggerBtn) return;
    const dot = isOffline ? 'var(--color-account-status-remanded)' : 'var(--color-success)';
    const statusText = isOffline ? 'Offline' : 'Online';
    const conflictBadge = forceConflict ? ' (+409)' : '';
    triggerBtn.innerHTML = `
      <span style="width: 7px; height: 7px; border-radius: 50%; background: ${dot}; display: inline-block;"></span>
      <span>Sim: ${statusText}${conflictBadge}</span>
      <span style="font-size: 10px; color: var(--color-on-surface-variant); margin-left: 2px;">▾</span>
    `;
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
        <button type="button" class="btn btn-outline btn-sm" onclick="ScreenS09B.retryOfflineSync()">
          ${Components.icon('refresh', 13)}
          <span>${I18n.t('s10_sync_action_retry')}</span>
        </button>
      `;
    } else if (activeState === 'slot_conflict') {
      actionsHtml = `
        <button type="button" class="btn btn-outline btn-sm" onclick="ScreenS09B.selectAlternativeSlot('auto_table')">
          ${Components.icon('sparkles', 13)}
          <span>${I18n.t('s10_switch_to_auto_table')}</span>
        </button>
        <button type="button" class="btn btn-outline btn-sm" onclick="ScreenS09B.pickNextAvailableSlot()">
          ${Components.icon('clock', 13)}
          <span>${I18n.t('s10_sync_action_pick_slot')}</span>
        </button>
      `;
    } else if (activeState === 'arrived_late_sync') {
      actionsHtml = `
        <button type="button" class="btn btn-primary btn-sm" onclick="ScreenS09B.submitPostArrivalSync()">
          ${Components.icon('check', 13)}
          <span>${I18n.t('s10_sync_action_submit_arrival')}</span>
        </button>
      `;
    } else if (activeState === 'billing_review_required') {
      actionsHtml = `
        <button type="button" class="btn btn-primary btn-sm" onclick="ScreenS09B.submitPostArrivalSync()">
          ${Components.icon('shield', 13)}
          <span>${I18n.t('s10_sync_action_flag_billing')}</span>
        </button>
      `;
    }

    const arrivalControlHtml = isPostArrival
      ? `
        <div style="display:flex; align-items:center; gap:8px; margin-top:4px; flex-wrap:wrap;">
          <input type="time" id="s09b-actual-arrived-input" value="${actualArrivedTime || selectedTime}"
                 onchange="ScreenS09B.setActualArrivedTime(this.value)"
                 style="height:30px; padding:0 8px; font-size:12px; font-family:var(--font-mono); border:1px solid var(--color-outline-variant); border-radius:var(--radius-sm); background:var(--color-surface); color:var(--color-on-surface);" />
          <label style="display:flex; align-items:center; gap:6px; font-size:11.5px; font-weight:600; color:${meta.text}; cursor:pointer;">
            <input type="checkbox" id="s09b-arrival-confirmed" ${arrivalConfirmed ? 'checked' : ''}
                   onchange="ScreenS09B.toggleArrivalConfirmed(this.checked)" />
            <span>${I18n.t('s10_sync_arrival_confirm_label')}</span>
          </label>
        </div>
      `
      : `<div style="font-size:12px; font-weight:600; color:var(--color-on-surface-variant); margin-top:2px;">${actualArrivedTime ? `${selectedIsoDate} ${actualArrivedTime}` : I18n.t('s10_sync_ts_unconfirmed')}</div>`;

    return `
      <div id="s09b-sync-panel-inner" style="background:${meta.bg}; border:1px solid ${meta.border}; border-radius:10px; padding:12px 14px; color:${meta.text}; display:flex; flex-direction:column; gap:10px;" role="status">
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

        <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(150px, 1fr)); gap:8px; background:var(--color-surface); border:1px solid var(--color-outline-variant); border-radius:8px; padding:10px;">
          <div>
            <div style="font-size:11px; font-weight:600; color:var(--color-on-surface-variant);">${I18n.t('s10_sync_ts_accepted')}</div>
            <div style="font-size:12px; font-weight:700; font-family:var(--font-mono); color:var(--color-on-surface); margin-top:2px;">${acceptedDisplay}</div>
          </div>
          <div>
            <div style="font-size:11px; font-weight:600; color:var(--color-on-surface-variant);">${I18n.t('s10_sync_ts_scheduled')}</div>
            <div id="s09b-sync-ts-scheduled" style="font-size:12px; font-weight:700; font-family:var(--font-mono); color:var(--color-on-surface); margin-top:2px;">${scheduledDisplay}</div>
          </div>
          <div>
            <div style="font-size:11px; font-weight:600; color:var(--color-on-surface-variant);">${I18n.t('s10_sync_ts_actual')}</div>
            ${arrivalControlHtml}
          </div>
          <div>
            <div style="font-size:11px; font-weight:600; color:var(--color-on-surface-variant);">${I18n.t('s10_sync_ts_synced')}</div>
            <div id="s09b-sync-ts-synced" style="font-size:12px; font-weight:700; font-family:var(--font-mono); color:var(--color-on-surface); margin-top:2px;">${syncedDisplay}</div>
          </div>
        </div>

        <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap;">
          <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
            ${actionsHtml}
          </div>
          <button type="button" class="btn btn-ghost btn-sm" onclick="ScreenS09B.setSyncScenario('none')" style="color:${meta.text};">
            ${I18n.t('s10_sync_action_clear')}
          </button>
        </div>
      </div>
    `;
  }

  function refreshSyncPanel() {
    const host = document.getElementById('s09b-sync-panel');
    if (host) {
      const html = renderSyncReconciliationHtml();
      host.innerHTML = html;
      host.style.marginBottom = html ? '12px' : '0';
    }
    const banner = document.getElementById('s09b-offline-banner');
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

  function pickNextAvailableSlot() {
    const idx = timeSlots.indexOf(selectedTime);
    const nextSlot = timeSlots[(idx + 1) % timeSlots.length];
    selectAlternativeSlot(nextSlot);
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
    const name = document.getElementById('new-book-name')?.value.trim() || 'Phone Guest';
    const phone = (typeof Components !== 'undefined' && Components.getRawPhoneNumber)
      ? (Components.getRawPhoneNumber('new-book-phone') || '09000000000')
      : (document.getElementById('new-book-phone')?.value.trim() || '09000000000');
    const email = document.getElementById('new-book-email')?.value.trim() || '';
    const notes = document.getElementById('new-book-notes')?.value.trim() || '';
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
    syncScenario = forceConflict ? 'slot_conflict' : (isOffline ? 'pending_sync' : 'none');
    try {
      localStorage.setItem('s09_force_conflict', String(forceConflict));
    } catch (e) {}
    refreshSyncPanel();
    if (typeof showToast === 'function') {
      showToast('info', I18n.t('s09b_toast_collision_sim'), forceConflict ? I18n.t('s09b_toast_collision_on') : I18n.t('s09b_toast_collision_off'));
    }
    if (typeof StateDock !== 'undefined') StateDock.refresh();
  }

  function selectAlternativeSlot(target) {
    if (target === 'auto_table') {
      const tableSelect = document.getElementById('new-book-table');
      if (tableSelect) tableSelect.value = '';
      selectedTableId = '';
      refreshTableSelect('');
    } else {
      setTimeSlot(target);
    }
    forceConflict = false;
    syncScenario = 'none';
    try {
      localStorage.setItem('s09_force_conflict', 'false');
    } catch (e) {}
    refreshSyncPanel();
    if (typeof showToast === 'function') {
      showToast('info', I18n.t('s09b_toast_slot_updated'), I18n.t('s09b_toast_slot_updated_desc', { slot: target }));
    }
    updateSummary();
    if (typeof StateDock !== 'undefined') StateDock.refresh();
  }

  function populateDemoCustomer() {
    const nameInput = document.getElementById('new-book-name');
    const phoneInput = document.getElementById('new-book-phone');
    const emailInput = document.getElementById('new-book-email');
    const notesInput = document.getElementById('new-book-notes');

    const vipPreset = (typeof MockData !== 'undefined' && MockData.demoPresets && MockData.demoPresets.vipCustomer) || {};
    if (nameInput) {
      nameInput.value = vipPreset.name || '';
      nameInput.classList.remove('s-field-voice-highlight');
      void nameInput.offsetWidth;
      nameInput.classList.add('s-field-voice-highlight');
      setTimeout(() => nameInput.classList.remove('s-field-voice-highlight'), 2000);
    }
    if (phoneInput) {
      phoneInput.value = vipPreset.phone || '';
      phoneInput.classList.remove('s-field-voice-highlight');
      void phoneInput.offsetWidth;
      phoneInput.classList.add('s-field-voice-highlight');
      setTimeout(() => phoneInput.classList.remove('s-field-voice-highlight'), 2000);
    }
    if (emailInput) {
      emailInput.value = vipPreset.email || '';
    }
    if (notesInput) {
      notesInput.value = vipPreset.notes || '';
      updateNoteTagPills();
    }

    setSource('phone');
    setPartySize(4);

    selectedSeatTags = ['window', 'quiet'];
    updateTagButtons();

    setSelectedDate(getTodayIso(), true);
    setTimeSlot('19:00');

    const filtered = getFilteredTables();
    const targetTable = filtered.find(t => t.name === 'W-03' || t.name === 'T-05' || t.name === 'W-01') || filtered[0];
    selectedTableId = targetTable ? targetTable.name : 'Table 05';

    refreshTableSelect(selectedTableId);
    updateSummary();
    updateDetailsBadge();
    saveDraft();

    const tableName = targetTable ? targetTable.name : (selectedTableId || 'Table 05');
    if (typeof showToast === 'function') {
      showToast('success', I18n.t('s09b_toast_demo_loaded'), I18n.t('s09b_toast_demo_loaded_desc', { table: tableName }));
    }
    if (typeof StateDock !== 'undefined') {
      StateDock.refresh();
    }
  }

  function resetForm() {
    const nameInput = document.getElementById('new-book-name');
    const phoneInput = document.getElementById('new-book-phone');
    const emailInput = document.getElementById('new-book-email');
    const notesInput = document.getElementById('new-book-notes');

    if (nameInput) nameInput.value = '';
    if (phoneInput) phoneInput.value = '';
    if (emailInput) emailInput.value = '';
    if (notesInput) notesInput.value = '';

    setSource('phone');
    setPartySize(4);

    selectedSeatTags = [];
    updateTagButtons();

    selectedTableId = '';
    setSelectedDate(getTodayIso(), true);
    setTimeSlot('19:00');
    selectedDurationMinutes = 90;
    acceptedAt = new Date().toISOString();
    actualArrivedTime = '';
    syncedAt = '';
    arrivalConfirmed = false;
    pendingClientRequestId = generateClientRequestId();

    updateNoteTagPills();
    refreshTableSelect('');
    updateSummary();
    updateDetailsBadge();

    subscriptionStatus = 'active';
    isOffline = false;
    forceConflict = false;
    syncScenario = 'none';
    try {
      localStorage.removeItem('ez_subscription_status');
      localStorage.setItem('s09_offline', 'false');
      localStorage.setItem('s09_force_conflict', 'false');
      localStorage.removeItem('s03b_modal_draft');
    } catch (e) {}

    const banner = document.getElementById('s09b-draft-banner');
    if (banner) banner.remove();

    const trialBanner = document.getElementById('s09b-trial-ended-banner');
    if (trialBanner) trialBanner.style.display = 'none';

    refreshSyncPanel();

    const submitBtn = document.getElementById('s09b-btn-submit');
    if (submitBtn) {
      submitBtn.removeAttribute('disabled');
      submitBtn.style.opacity = '1';
      submitBtn.style.pointerEvents = 'auto';
      submitBtn.style.cursor = 'pointer';
    }

    if (typeof showToast === 'function') {
      showToast('info', I18n.t('s09b_toast_form_reset'), I18n.t('s09b_toast_form_reset_desc'));
    }
    if (typeof StateDock !== 'undefined') {
      StateDock.refresh();
    }
  }

  // --- Automated UI Checks Telemetry (BD §3.15 & S-04 Parity) ---
  const s09bTestResult = {
    status: 'Not run',
    checks: []
  };

  const waitForRender = (ms = 120) => new Promise(resolve => setTimeout(resolve, ms));

  async function runS09bChecks() {
    s09bTestResult.status = 'Running';
    s09bTestResult.checks = [];
    if (typeof StateDock !== 'undefined') StateDock.refresh();

    // Ensure modal is open before testing form DOM elements
    if (!document.getElementById('s09b-new-booking-modal')) {
      ScreenS09B.open();
      await waitForRender(200);
    }

    try {
      // Check 1: Customer name/phone autofill
      populateDemoCustomer();
      await waitForRender();
      const nameInput = document.getElementById('new-book-name');
      const phoneInput = document.getElementById('new-book-phone');
      const hasCustomerData = Boolean(nameInput && phoneInput && nameInput.value.trim().length > 0 && phoneInput.value.trim().length > 0);
      s09bTestResult.checks.push({
        label: 'Customer name & phone autofill populated successfully',
        passed: hasCustomerData
      });
      if (typeof StateDock !== 'undefined') StateDock.refresh();

      // Check 2: Party size & table capacity mapping
      setPartySize(4);
      refreshTableSelect();
      await waitForRender();
      const guestCounter = document.getElementById('s09b-guest-display') ||
        document.getElementById('s09b-custom-party-input') ||
        document.getElementById('s09b-party-size-display') ||
        document.querySelector('.s09b-counter-val');
      const tableWrapper = document.getElementById('new-book-table_wrapper');
      const tableSelect = document.getElementById('new-book-table');
      const partyCorrect = guestCounter
        ? (guestCounter.textContent || guestCounter.value || '').includes('4')
        : (guestCount === 4);
      const customOptions = tableWrapper ? tableWrapper.querySelectorAll('.custom-select-option') : [];
      const nativeOptions = (tableSelect && tableSelect.options) ? tableSelect.options : [];
      const filteredTables = typeof getFilteredTables === 'function' ? getFilteredTables() : [];
      const allFitCapacity = filteredTables.length > 0 && filteredTables.every(t => (t.seats || t.capacity || 2) >= 4);
      const hasTableOptions = Boolean(customOptions.length > 0 || nativeOptions.length > 0 || filteredTables.length > 0);
      s09bTestResult.checks.push({
        label: 'Party size counter updates & filters table capacity options',
        passed: Boolean(partyCorrect && hasTableOptions && allFitCapacity)
      });
      if (typeof StateDock !== 'undefined') StateDock.refresh();

      // Check 3: Course/Menu removed & 4-timestamp late-sync reconciliation states active
      const noCourseField = !document.getElementById('s09b-course-select-container');
      setSyncScenario('arrived_late_sync');
      await waitForRender();
      const hasLateTs = Boolean(document.getElementById('s09b-sync-ts-scheduled') && document.getElementById('s09b-actual-arrived-input'));
      setSyncScenario('billing_review_required');
      await waitForRender();
      const hasBillingReview = syncScenario === 'billing_review_required';
      setSyncScenario('none');
      s09bTestResult.checks.push({
        label: 'Course/Menu removed & 4-timestamp late-sync / billing-review states functional',
        passed: Boolean(noCourseField && hasLateTs && hasBillingReview)
      });
      if (typeof StateDock !== 'undefined') StateDock.refresh();

      // Check 4: Reset form action restores defaults & clears draft
      resetForm();
      await waitForRender();
      const clearedName = document.getElementById('new-book-name');
      const isCleared = clearedName ? clearedName.value === '' : true;
      const draftCleared = !localStorage.getItem('s03b_modal_draft');
      s09bTestResult.checks.push({
        label: 'Reset Form action restores defaults and flushes draft state',
        passed: Boolean(isCleared && draftCleared)
      });

      s09bTestResult.status = (s09bTestResult.checks.length > 0 && s09bTestResult.checks.every(c => c.passed)) ? 'Passed' : 'Failed';
      if (typeof StateDock !== 'undefined') StateDock.refresh();
    } catch (err) {
      console.error('Error during S09B UI Checks:', err);
      s09bTestResult.status = 'Failed';
      if (typeof StateDock !== 'undefined') StateDock.refresh();
    }
  }

  const demoStates = {
    screenId: 'S-09-B',
    title: 'New Booking Modal (S-09-B) States',
    badge: 'MODAL',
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
        helpMm: 'နမူနာဧည့်သည် (ဒေါ်ခင်မျိုးသူ) ၏ အမည်၊ ဖုန်းနှင့် စားပွဲအချက်အလက်များကို ချက်ချင်းဖြည့်သွင်းခြင်း',
        action: () => populateDemoCustomer()
      },
      {
        label: 'Reset Form',
        icon: 'refresh',
        helpMm: 'ကြိုတင်စာရင်းသွင်းမှု ဖောင်အချက်အလက်အားလုံးကို မူလအခြေအနေသို့ ပြန်လည်ရှင်းလင်းခြင်း',
        action: () => resetForm()
      },
      {
        label: 'Toggle Offline Mode',
        icon: 'zap',
        helpMm: 'အင်တာနက်ပြတ်တောက်မှုနှင့် Local Storage တွင် ယာယီသိမ်းဆည်းမှု အခြေအနေကို စမ်းသပ်ခြင်း',
        action: () => toggleNetwork()
      },
      {
        label: 'Simulate Conflict',
        icon: 'alertTriangle',
        helpMm: 'စားပွဲနေရာထပ်နေမှု (409 Conflict) ကြောင့် ဧည့်သည်နှင့် နှုတ်ဖြင့်ညှိနှိုင်းရမည့် အခြေအနေကို စမ်းသပ်ခြင်း',
        action: () => toggleConflict()
      },
      {
        label: 'Toggle Trial Ended (403)',
        icon: 'lock',
        helpMm: 'စမ်းသပ်ကာလကုန်ဆုံး၍ ကြိုတင်စာရင်းသွင်းမှု ပိတ်ပင်ထားသည့် အခြေအနေ (403 SHOP_SUBSCRIPTION_EXPIRED)',
        action: () => {
          subscriptionStatus = subscriptionStatus === 'trial_ended' ? 'active' : 'trial_ended';
          try {
            if (subscriptionStatus === 'trial_ended') {
              localStorage.setItem('ez_subscription_status', 'trial_ended');
            } else {
              localStorage.removeItem('ez_subscription_status');
            }
          } catch (e) {}
          ScreenS09B.open(null, { preserveSimulation: true });
        }
      },
      {
        label: 'Run UI Checks',
        icon: 'activity',
        helpMm: 'S-09-B မိုဒယ်လ်မျက်နှာပြင်၏ ဖောင်လုပ်ဆောင်ချက် ၄ ချက်ကို အလိုအလျောက် စစ်ဆေးပြသခြင်း',
        action: runS09bChecks
      }
    ],
    states: [
      {
        id: 'standard',
        label: 'Standard Reservation (All Tables Free)',
        icon: 'check',
        helpMm: 'စားပွဲအားလုံး အလွတ်ရှိပြီး ပုံမှန်ကြိုတင်စာရင်းသွင်းမှု ပြုလုပ်နိုင်သည့် အခြေအနေ',
        apply: () => {
          isOffline = false;
          forceConflict = false;
          subscriptionStatus = 'active';
          try {
            localStorage.setItem('s09_offline', 'false');
            localStorage.setItem('s09_force_conflict', 'false');
            localStorage.setItem('ez_subscription_status', 'active');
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
        helpMm: 'ညစာစားချိန် အမြင့်ဆုံးဖြစ်ပြီး စားပွဲကြီးများ ရှားပါးနေသည့် အခြေအနေ',
        apply: () => {
          isOffline = false;
          forceConflict = false;
          subscriptionStatus = 'active';
          try {
            localStorage.setItem('s09_offline', 'false');
            localStorage.setItem('s09_force_conflict', 'false');
            localStorage.setItem('ez_subscription_status', 'active');
          } catch (e) {}
          setSelectedDate(getTodayIso());
          setTimeSlot('19:30');
          setPartySize(6);
          selectedSeatTags = ['outdoor'];
          updateTagButtons();
          selectedTableId = 'G-03';
          refreshTableSelect('G-03');
          updateSummary();
          if (typeof showToast === 'function') {
            showToast('warning', 'Peak Dinner Rush', 'Simulated 19:30 slot with limited large tables remaining.');
          }
          if (typeof StateDock !== 'undefined') StateDock.refresh();
        }
      },
      {
        id: 'immediate_seat',
        label: 'Immediate Counter Seating (Bar-01)',
        icon: 'sliders',
        helpMm: 'ဧည့်သည်အား ကောင်တာခုံတွင် ချက်ချင်းနေရာချထားပေးခြင်း',
        apply: () => {
          setSource('phone');
          setPartySize(2);
          selectedSeatTags = ['counter'];
          updateTagButtons();
          selectedTableId = 'BAR-01';
          refreshTableSelect('BAR-01');
          updateSummary();
          const nameInput = document.getElementById('new-book-name');
          const phoneInput = document.getElementById('new-book-phone');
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
        helpMm: 'လိုင်းမရှိချိန် ဒေတာများကို ဒေသတွင်းသိမ်းဆည်းပြီး ပြန်ချိတ်ဆက်ချိန်တွင် မူရင်း ID ဖြင့် ပြန်ပို့သည့် အခြေအနေ',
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
        helpMm: 'ဖောက်သည် မလာမီ အချိန်/စားပွဲ ထပ်နေသဖြင့် ဖောက်သည်နှင့် ညှိနှိုင်းပြောင်းလဲရန် လိုအပ်သည့် အခြေအနေ',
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
        label: 'Subscription Trial Ended (403 Blocked)',
        icon: 'lock',
        helpMm: 'စနစ်စမ်းသပ်ကာလ ကုန်ဆုံးသွားသဖြင့် ကြိုတင်စာရင်းသွင်းမှု ဖန်တီးခွင့် ပိတ်ပင်ထားသည့် အခြေအနေ',
        apply: () => {
          subscriptionStatus = 'trial_ended';
          try {
            localStorage.setItem('ez_subscription_status', 'trial_ended');
          } catch (e) {}
          ScreenS09B.open(null, { preserveSimulation: true });
          if (typeof showToast === 'function') {
            showToast('error', 'Trial Ended (403)', 'Subscription status set to trial_ended. Booking submission is disabled.');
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
      const hasDraft = !!localStorage.getItem('s03b_modal_draft');
      const tableSelect = document.getElementById('new-book-table');
      const currentTableVal = selectedTableId || (tableSelect ? tableSelect.value : '');
      const tables = (typeof MockData !== 'undefined' && MockData.tables) ? MockData.tables : [];
      const tableObj = tables.find(t => t.name === currentTableVal || t.id === currentTableVal);
      const tableName = tableObj ? `${tableObj.name} (${tableObj.seats || tableObj.capacity || 2} seats)` : (currentTableVal || 'Auto-assign');

      let auditLogsCount = 0;
      try {
        const rawLogs = JSON.parse(localStorage.getItem('operation_logs') || '[]');
        auditLogsCount = Array.isArray(rawLogs) ? rawLogs.length : 0;
      } catch (e) {}

      return `
        <div style="display:flex;flex-direction:column;gap:4px;">
          <div>Screen: <strong>S-09-B (New Booking Modal)</strong></div>
          <div>Active Reservation: <strong>${selectedIsoDate} • ${selectedTime} (${guestCount} Guests)</strong></div>
          <div>Booking Channel: <strong>${bookingSource === 'phone' ? 'Phone Reservation' : 'Walk-in Guest'}</strong></div>
          <div>Assigned Table: <strong>${tableName}</strong></div>
          <div>Subscription: <strong>${subscriptionStatus === 'trial_ended' ? '<span style="color:var(--color-error);font-weight:700;">trial_ended (403 Blocked)</span>' : '<span style="color:var(--color-on-success-container);font-weight:700;">' + subscriptionStatus + '</span>'}</strong></div>
          <div>Draft Storage: <strong>${hasDraft ? '<span style="color:var(--color-on-success-container);font-weight:700;">Draft Saved</span>' : '<span style="color:var(--color-on-surface-variant);">Empty</span>'}</strong></div>
          <div>Conflict Collision: <strong>${conflict ? '<span style="color:var(--color-error);font-weight:700;">Active 409 Collision</span>' : '<span style="color:var(--color-on-success-container);">Off (Normal)</span>'}</strong></div>
          <div>Sync Reconciliation State: <strong>${syncScenario === 'none' ? 'normal' : syncScenario}</strong></div>
          <div>Client Request ID: <strong>${pendingClientRequestId.slice(0, 8)}…</strong></div>
          <div>Network Mode: <strong>${off ? '<span style="display:inline-flex;align-items:center;gap:4px;color:var(--color-error);"><span style="width:7px;height:7px;border-radius:50%;background:var(--color-error);display:inline-block;"></span> Offline (Local Queue)</span>' : '<span style="display:inline-flex;align-items:center;gap:4px;color:var(--color-network-status-online);"><span style="width:7px;height:7px;border-radius:50%;background:var(--color-network-status-online);display:inline-block;"></span> Online (SSE Sync)</span>'}</strong></div>
          <div>Audit Target: <strong>operation_logs (${auditLogsCount} recorded)</strong></div>
          <div style="margin-top:6px;padding-top:6px;border-top:1px solid color-mix(in srgb, var(--color-surface) 10%, transparent);">
            <div>UI Checks: <strong style="color:${s09bTestResult.status === 'Passed' ? 'var(--color-on-success-container)' : (s09bTestResult.status === 'Failed' ? 'var(--color-error)' : 'var(--color-surface-container-highest)')};">${s09bTestResult.status}</strong></div>
            ${s09bTestResult.checks.map(c => `
              <div style="font-size:11px; margin-top:3px; display:flex; align-items:center; gap:6px;">
                <span style="display:inline-flex; align-items:center; gap:3px; color:${c.passed ? 'var(--color-on-success-container)' : 'var(--color-error)'}; font-weight:700;">${Components.icon(c.passed ? 'checkCircle' : 'xCircle', 12)} ${c.passed ? 'PASS' : 'FAIL'}</span>
                <span>${c.label}</span>
              </div>
            `).join('')}
          </div>
        </div>
      `;
    }
  };

  function render() {
    if (window.Router) {
      Router.navigate('/shop/ledger');
    } else {
      window.location.hash = '/shop/ledger';
    }
    setTimeout(() => {
      open(() => {
        if (typeof ScreenS09 !== 'undefined' && typeof ScreenS09.render === 'function') {
          ScreenS09.render();
        }
      });
    }, 120);
  }

  function open(onSuccess, options = {}) {
    close();

    // Mutual Exclusivity: Forcefully close and remove S-09-A Booking Detail Modal if active
    if (typeof ScreenS09A !== 'undefined' && typeof ScreenS09A.close === 'function') {
      ScreenS09A.close();
    }
    const lingeringA = document.getElementById('s09a-detail-modal');
    if (lingeringA) lingeringA.remove();

    // Standard Clean Default: Unless explicitly preserving a simulation scenario (e.g. from StateDock),
    // always guarantee active & online status with clean submission form (no blocking banners).
    if (!options || !options.preserveSimulation) {
      subscriptionStatus = 'active';
      isOffline = false;
      forceConflict = false;
      syncScenario = 'none';
      arrivalConfirmed = false;
      actualArrivedTime = '';
      syncedAt = '';
      try {
        localStorage.removeItem('ez_subscription_status');
        localStorage.setItem('s09_offline', 'false');
        localStorage.setItem('s09_force_conflict', 'false');
      } catch (e) {}
    }

    const activeDateDisplay = getFullDisplay(selectedIsoDate);
    const activeStatus = getDateStatus(selectedIsoDate);

    // Check for existing unsaved draft
    let savedDraftJson = null;
    try {
      savedDraftJson = localStorage.getItem('s03b_modal_draft');
    } catch (e) {}
    let hasDraft = false;
    let draftData = null;
    if (savedDraftJson) {
      try {
        draftData = JSON.parse(savedDraftJson);
        if (draftData && (draftData.name || draftData.phone)) {
          hasDraft = true;
        }
      } catch (e) {}
    }

    modalElement = document.createElement('div');
    modalElement.id = 's09b-new-booking-modal';
    modalElement.className = 'modal-backdrop s09b-modal-backdrop';
    modalElement.onclick = (e) => {
      if (e.target === modalElement) close();
    };

    modalElement.innerHTML = `

      <div id="s09b-screen" class="s09b-modal-sheet-modern" onclick="if (!event.target.closest('#s09b-sim-trigger-btn') && !event.target.closest('#s09b-sim-popover')) ScreenS09B.toggleSimulatorPopover(false); event.stopPropagation();">
      <form id="s09b-form" class="s09b-modal-form" onsubmit="return false;">

        <!-- Modal Header (Pinned at top) -->
        <div class="s09b-modal-header">
          <div>
            <h3 style="font-size:20px; font-weight:700; color:var(--color-on-surface); margin:0;">
              ${I18n.t('s03b_modal_title')}
            </h3>
          </div>
          <button type="button" class="s09b-close-circle" title="${I18n.t('close')}" onclick="ScreenS09B.close()">
            ${Components.icon('x', 16)}
          </button>
        </div>

        <!-- Scrollable Modal Body -->
        <div class="s09b-modal-body">

        <!-- Subscription Trial Ended Blocking Banner (BD §3.15, DB §3.36: SUBSCRIPTION_TRIAL_ENDED 403) -->
        <div id="s09b-trial-ended-banner" style="display: ${subscriptionStatus === 'trial_ended' ? 'flex' : 'none'}; align-items: flex-start; gap: 10px; padding: 12px 14px; background: var(--color-error-container); border: 1px solid var(--color-error); border-radius: 10px; margin-bottom: 12px; color: var(--color-on-error-container);" role="alert">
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
        <div id="s09b-offline-banner" style="display: ${(isOffline && syncScenario === 'none') ? 'flex' : 'none'}; flex-direction: column; gap: 4px; padding: 10px 14px; background: var(--color-warning-container); border: 1px solid var(--color-warning); border-radius: 10px; font-size: 12px; color: var(--color-on-warning-container); margin-bottom: 12px;" role="status">
          <div style="display: flex; align-items: center; gap: 8px;">
            <span style="display: inline-flex; flex-shrink: 0;">${Components.icon('wifiOff', 16)}</span>
            <span><strong>${I18n.t('offline_indicator_title')}</strong></span>
            <span style="margin-left: auto; background: var(--color-warning-container); color: var(--color-reservation-status-pending); font-size: 10.5px; font-weight: 700; padding: 2px 6px; border-radius:var(--radius-xs); border: 1px solid var(--color-warning-container);">
              ${I18n.t('verbal_resolution_policy')}
            </span>
          </div>
          <div style="margin-left: 24px; font-size: 11.5px; line-height:1.55;">
            ${I18n.t('s03b_offline_sync_notice')}
          </div>
        </div>

        <!-- Offline & Post-Arrival Sync Reconciliation Panel (4 timestamps + distinct states) -->
        <div id="s09b-sync-panel" style="margin-bottom: ${(isOffline || syncScenario !== 'none') ? '12px' : '0'};">
          ${renderSyncReconciliationHtml()}
        </div>


        <!-- 1. Customer Inputs (Direct, No Outer Card) -->
        <div class="s09b-inputs-1row" style="margin-top: 2px;">
          <div>
            <label style="font-size: 12px; font-weight: 600; color: var(--color-on-surface-variant); margin-bottom: 6px; display: block;">
              ${I18n.t('contact_phone')} <span style="color:var(--color-error);">*</span>
            </label>
            <div style="position: relative; width: 100%;">
              <div style="position: relative; display: flex; align-items: center;">
                <span style="position: absolute; left: 12px; font-size: 12px; font-weight: 700; color: var(--color-on-surface-variant); pointer-events: none; z-index: 2; display: flex; align-items: center; gap: 4px;">
                  MM +95
                </span>
                <input type="tel" id="new-book-phone" placeholder="09450000000" required
                       style="width: 100%; height: 42px; padding-left: 74px; padding-right: 12px; font-size: 13.5px; border: 1px solid var(--color-surface-container-highest); border-radius: 10px; background: var(--color-surface); color: var(--color-on-surface); outline: none; box-sizing: border-box;"
                       oninput="Components.handlePhoneInput(this); ScreenS09B.saveDraft();" />
              </div>
            </div>
          </div>

          <div>
            <label style="font-size: 12px; font-weight: 600; color: var(--color-on-surface-variant); margin-bottom: 6px; display: block;">
              ${I18n.t('customer_name')} <span style="color:var(--color-error);">*</span>
            </label>
            <input type="text" id="new-book-name" placeholder="${I18n.t('customer_name_placeholder')}" required
                   style="width: 100%; height: 42px; border: 1px solid var(--color-surface-container-highest); border-radius: 10px; padding: 0 14px; font-size: 13.5px; color: var(--color-on-surface); background: var(--color-surface); outline: none; box-sizing: border-box;"
                   oninput="ScreenS09B.saveDraft();" />
          </div>
        </div>

        <!-- Optional Customer Email Input (BD §3.15, CHK-SCR-S09B-DISP-009) -->
        <div style="margin-top: 10px;">
          <label style="font-size: 12px; font-weight: 600; color: var(--color-on-surface-variant); margin-bottom: 6px; display: flex; align-items: center; justify-content: space-between;">
            <span>${I18n.t('customer_email')}</span>
            <span style="font-size: 11px; font-weight: 500; color: var(--color-on-surface-variant);">(${I18n.t('optional')})</span>
          </label>
          <input type="email" id="new-book-email" placeholder="${I18n.t('customer_email_placeholder')}"
                 style="width: 100%; height: 40px; border: 1px solid var(--color-surface-container-highest); border-radius: 10px; padding: 0 14px; font-size: 13.5px; color: var(--color-on-surface); background: var(--color-surface); outline: none; box-sizing: border-box;"
                 oninput="ScreenS09B.saveDraft();" />
        </div>

        <!-- 2. SCHEDULE Section (No Outer Card) -->
        <div style="display: flex; flex-direction: column; gap: 8px;">
          <!-- Quick Date Pills Row + Canonical Date Picker -->
          <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
            <button type="button" id="s09b-date-today" onclick="ScreenS09B.selectQuickDate('today')" class="s09b-pill-btn ${selectedIsoDate === getTodayIso() ? 'active' : ''}">
              <span style="display:inline-flex; align-items:center;">${Components.icon('calendar', 14)}</span>
              <span>${I18n.t('s10_date_today_with_short', { date: formatShortMonthDay(getTodayIso()) })}</span>
            </button>
            <button type="button" id="s09b-date-tomorrow" onclick="ScreenS09B.selectQuickDate('tomorrow')" class="s09b-pill-btn ${selectedIsoDate === getTomorrowIso() ? 'active' : ''}">
              ${I18n.t('s10_date_tomorrow_with_short', { date: formatShortMonthDay(getTomorrowIso()) })}
            </button>
            <div style="flex: 1; min-width: 170px;">
              ${Components.datePicker({
                id: 's09b-datepicker',
                value: selectedIsoDate,
                placeholder: I18n.t('s03b_datepicker_label'),
                onChange: 'ScreenS09B.onDatePickerChange',
                fullWidth: true
              })}
            </div>
          </div>

          <!-- Time Slots Horizontal Row -->
          <div class="s09b-time-row" id="s09b-time-container">
            ${timeSlots.map(t => `
              <button type="button" data-time="${t}" onclick="ScreenS09B.setTimeSlot('${t}')" class="s09b-time-pill ${t === selectedTime ? 'active' : ''}">
                ${t}
              </button>
            `).join('')}
          </div>
        </div>

        <!-- 3. SELECT PARTY SIZE Section (No Outer Card) -->
        <div style="display: flex; flex-direction: column; gap: 8px;">
          <div class="s09b-section-header" style="margin-bottom: 0;">
            <div style="display: flex; align-items: center; gap: 6px;">
              <span style="display:inline-flex; align-items:center; color:var(--color-primary);">${Components.icon('user', 14)}</span>
              <span class="s09b-section-title">${I18n.t('party_size_title')}</span>
            </div>
            <span style="font-family: var(--font-headline); font-size: 16px; font-weight: 700; color: var(--color-primary);" id="s09b-guest-display">${getGuestsBadgeLabel(guestCount)}</span>
          </div>

          <!-- Number Strip (1 through 8, 8+) -->
          <div class="s09b-party-strip" id="s09b-party-strip">
            ${[1, 2, 3, 4, 5, 6, 7, 8].map(num => `
              <button type="button" data-party="${num}" onclick="ScreenS09B.setPartySize(${num})" class="s09b-party-item ${(!isCustomParty && guestCount === num) ? 'active' : ''}">
                ${num}
              </button>
            `).join('')}
            <button type="button" data-party="8_plus" onclick="ScreenS09B.setPartySize('8_plus')" class="s09b-party-item ${isCustomParty ? 'active' : ''}" style="flex: 1.1; font-size: 13px; font-weight: 700;">
              8+
            </button>
          </div>

          <!-- Stepper for 8+ / Large Parties (e.g. 20 guests) -->
          <div id="s09b-custom-party-stepper" style="display: ${isCustomParty ? 'flex' : 'none'}; align-items: center; justify-content: space-between; background: var(--color-surface-container); border: 1px solid var(--color-outline-variant); border-radius:var(--radius-md); padding: 6px 12px; margin-top: 4px;">
            <span style="font-size: 12px; color: var(--color-on-surface-variant); font-weight: 600;">${I18n.t('s10_custom_party_size')}</span>
            <div style="display: flex; align-items: center; gap: 8px;">
              <button type="button" class="s09b-stepper-btn" onclick="ScreenS09B.stepPartySize(-1)">-</button>
              <input type="number" id="s09b-custom-party-input" class="s09b-stepper-val" min="1" max="50" value="${guestCount}"
                     oninput="ScreenS09B.handleCustomPartyInput(this.value)" />
              <button type="button" class="s09b-stepper-btn" onclick="ScreenS09B.stepPartySize(1)">+</button>
            </div>
          </div>
        </div>

        <!-- 4. Default Duration Summary & Table Assignment (Course/Menu removed) -->
        <div style="display: flex; flex-direction: column; gap: 10px; margin-top: 4px;">
          <div style="display: flex; align-items: center; gap: 6px; font-size: 12px; color: var(--color-on-surface-variant); background: var(--color-surface-container-low); border: 1px solid var(--color-outline-variant); border-radius: var(--radius-md); padding: 8px 10px;">
            <span style="display: inline-flex; align-items: center; flex-shrink: 0;">${Components.icon('clock', 13)}</span>
            <span id="s09b-duration-default-note">${I18n.t('s10_duration_default_note', { mins: selectedDurationMinutes, end: calculateEndTime(selectedTime, selectedDurationMinutes) })}</span>
          </div>

          <!-- Assigned Table -->
          <div>
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
              <label style="font-size: 12px; font-weight: 600; color: var(--color-on-surface-variant);">
                ${I18n.t('assigned_table')}
              </label>
              <span style="font-size: 11.5px; color: var(--color-on-surface-variant);">${I18n.t('optional')}</span>
            </div>
            <div id="s09b-table-select-container">
              ${renderTableSelectHtml()}
            </div>
          </div>
        </div>

        <!-- 5. Seating Feature Tags (BD §3.15, chips multiple choice) -->
        <div style="margin-top: 8px;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
            <label style="font-size: 12px; font-weight: 600; color: var(--color-on-surface-variant);">
              ${I18n.t('seating_tags_title')}
            </label>
            <span style="font-size: 11.5px; color: var(--color-on-surface-variant);">${I18n.t('optional')}</span>
          </div>
          <div style="display: flex; gap: 6px; flex-wrap: wrap;" id="s09b-tags-container">
            ${tableTags.map(tag => {
              const isSelected = selectedSeatTags.includes(tag.code);
              return `
                <button type="button" data-tag-code="${tag.code}" onclick="ScreenS09B.togglePreferredTag('${tag.code}')" class="s09b-feature-pill ${isSelected ? 'active' : ''}">
                  <span style="display:inline-flex; align-items:center;">${Components.icon(tag.icon, 12)}</span>
                  <span>${getSeatTagText(tag)}</span>
                </button>
              `;
            }).join('')}
          </div>
        </div>

        <!-- 6. Special Requests & Notes (BD §3.15) -->
        <div style="margin-top: 8px;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
            <label style="font-size: 12px; font-weight: 600; color: var(--color-on-surface-variant);">
              ${I18n.t('special_requests_title')}
            </label>
            <span style="font-size: 11.5px; color: var(--color-on-surface-variant);">${I18n.t('optional')}</span>
          </div>
          <div style="display: flex; gap: 6px; flex-wrap: wrap; margin-bottom: 8px;" id="s09b-notes-quick-tags">
            ${quickNoteTags.map(tag => {
              const label = getNoteTagText(tag);
              const safeAttr = label.replace(/'/g, "\\'");
              return `
              <button type="button" data-note-tag="${label}" onclick="ScreenS09B.toggleNoteTag('${safeAttr}')" class="s09b-note-tag-pill">
                ${label}
              </button>
              `;
            }).join('')}
          </div>
          <textarea id="new-book-notes" placeholder="${I18n.t('special_requests_placeholder')}"
                    style="width: 100%; min-height: 68px; border: 1px solid var(--color-surface-container-highest); border-radius: 10px; padding: 10px 12px; font-size: 13px; color: var(--color-on-surface); background: var(--color-surface); resize: none; outline: none; box-sizing: border-box;"
                    oninput="ScreenS09B.handleNotesInput();"></textarea>
        </div>

        </div><!-- /.s09b-modal-body -->

        <!-- Sticky Footer: Summary & Action Buttons -->
        <div class="s09b-modal-footer">
          <div class="s09b-summary-info">
            <span style="font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em; color: var(--color-on-surface-variant);">
              ${I18n.t('booking_summary')}
            </span>
            <span id="s09b-summary-text" style="font-size: 14px; font-weight: 700; color: var(--color-primary);">
              ${activeDateDisplay} • ${selectedTime} • ${getGuestsBadgeLabel(guestCount)}
            </span>
          </div>

          <div class="s09b-footer-actions">
            <button type="button" onclick="ScreenS09B.resetForm()" class="btn btn-outline s09b-btn-reset">
              <span style="display:inline-flex; align-items:center;">${Components.icon('refresh', 14)}</span>
              <span>${I18n.t('clear_form')}</span>
            </button>
            <button type="submit" id="s09b-btn-submit" class="btn btn-primary s09b-btn-register" ${subscriptionStatus === 'trial_ended' ? 'disabled style="opacity:0.5; cursor:not-allowed; pointer-events:none;"' : ''}>
              <span style="display:inline-flex; align-items:center;">${Components.icon('check', 16)}</span>
              <span>${I18n.t('btn_register_booking')}</span>
            </button>
          </div>
        </div>

      </form>
      </div>
    `;

    modalElement.onclick = (e) => {
      if (e.target === modalElement) close();
    };
    document.body.appendChild(modalElement);
    // Voice AI ribbon omitted for strict BD §3.15 parity

    // Keyboard ESC key dismissal and Focus Trapping (BD §4.6.2, CHK-SCR-S09B-NAVI-003)
    const handleKeydown = (e) => {
      if (e.key === 'Escape' || e.keyCode === 27) {
        e.preventDefault();
        close();
        return;
      }
      if (e.key === 'Tab') {
        const focusableSelectors = 'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
        const focusables = modalElement ? modalElement.querySelectorAll(focusableSelectors) : [];
        if (focusables.length === 0) return;
        const firstEl = focusables[0];
        const lastEl = focusables[focusables.length - 1];
        if (e.shiftKey) {
          if (document.activeElement === firstEl) {
            e.preventDefault();
            lastEl.focus();
          }
        } else {
          if (document.activeElement === lastEl) {
            e.preventDefault();
            firstEl.focus();
          }
        }
      }
    };
    document.addEventListener('keydown', handleKeydown);
    modalElement._keydownHandler = handleKeydown;

    setTimeout(() => {
      const phoneInput = document.getElementById('new-book-phone');
      if (phoneInput) phoneInput.focus();
    }, 100);

    const form = document.getElementById('s09b-form');
    if (form) {
      form.addEventListener('submit', (e) => {
        submitNewBooking(e, onSuccess);
      });
    }

    if (hasDraft && draftData) {
      if (draftData.name) {
        const el = document.getElementById('new-book-name');
        if (el) el.value = draftData.name;
      }
      if (draftData.phone) {
        const el = document.getElementById('new-book-phone');
        if (el) el.value = draftData.phone;
      }
      if (draftData.email) {
        const el = document.getElementById('new-book-email');
        if (el) el.value = draftData.email;
      }
      if (draftData.notes) {
        const el = document.getElementById('new-book-notes');
        if (el) {
          el.value = draftData.notes;
          updateNoteTagPills();
        }
      }
      if (draftData.bookingSource) setSource(draftData.bookingSource);
      if (draftData.selectedIsoDate) setSelectedDate(draftData.selectedIsoDate);
      if (draftData.selectedTime) setTimeSlot(draftData.selectedTime);
      if (draftData.guestCount) {
        setPartySize(draftData.guestCount);
      }
      refreshTableSelect();
      updateSummary();
      updateDetailsBadge();
    }

    if (options?.floorTable) {
      const floorTable = (MockData.tables || []).find(table => table.name === options.floorTable);
      if (floorTable) {
        if (options.floorDate) setSelectedDate(options.floorDate);
        const capacity = Number(floorTable.capacity || floorTable.seats) || 2;
        if (guestCount > capacity) setPartySize(capacity);
        if (!matchesTablePreference(floorTable, selectedSeatTags)) clearSeatPreferences();
        refreshTableSelect(floorTable.name);
        handleTableSelectChange(floorTable.name);
      }
    }

    // Context-switch StateDock to S-09-B Modal presets (matching S-03-A pattern)
    if (typeof StateDock !== 'undefined' && typeof StateDock.setStates === 'function') {
      StateDock.setStates(demoStates);
    }
    if (typeof ScreenJump !== 'undefined' && typeof ScreenJump.updateBadge === 'function') {
      ScreenJump.updateBadge();
    }
    // Safety re-assertion for any delayed async route handlers
    setTimeout(() => {
      if (document.getElementById('s09b-new-booking-modal')) {
        if (typeof StateDock !== 'undefined' && typeof StateDock.setStates === 'function') {
          StateDock.setStates(demoStates);
        }
        if (typeof ScreenJump !== 'undefined' && typeof ScreenJump.updateBadge === 'function') {
          ScreenJump.updateBadge();
        }
      }
    }, 150);
  }

  function close() {
    // Auto-save form draft before unmounting to preserve user input
    try {
      saveDraft();
    } catch (e) {}

    if (modalElement && modalElement._keydownHandler) {
      document.removeEventListener('keydown', modalElement._keydownHandler);
      modalElement._keydownHandler = null;
    }
    if (typeof VoiceEngine !== 'undefined' && VoiceEngine.cleanupMedia) {
      VoiceEngine.cleanupMedia();
    }
    if (s03bWaveformVisualizer) {
      s03bWaveformVisualizer.stop();
      s03bWaveformVisualizer = null;
    }
    if (s03bRecordingTimer) {
      clearInterval(s03bRecordingTimer);
      s03bRecordingTimer = null;
    }
    if (modalElement) {
      modalElement.remove();
      modalElement = null;
    }
    const lingeringB = document.getElementById('s09b-new-booking-modal');
    if (lingeringB) lingeringB.remove();

    // Sync route hash back to /shop/ledger if closing from new-booking route
    if (typeof window !== 'undefined' && window.location && window.location.hash && window.location.hash.includes('/shop/new-booking')) {
      if (window.Router && typeof window.Router.navigate === 'function') {
        window.Router.navigate('/shop/ledger');
      } else {
        window.location.hash = '/shop/ledger';
      }
    }

    if (typeof StateDock !== 'undefined') {
      StateDock.checkCurrentScreen();
    }
    if (typeof ScreenJump !== 'undefined' && ScreenJump.updateBadge) {
      ScreenJump.updateBadge();
    }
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
        name: document.getElementById('new-book-name')?.value || '',
        phone: document.getElementById('new-book-phone')?.value || '',
        email: document.getElementById('new-book-email')?.value || '',
        bookingSource,
        guestCount,
        selectedIsoDate,
        selectedTime,
        selectedDurationMinutes,
        selectedSeatTags,
        table: document.getElementById('new-book-table')?.value || '',
        notes: document.getElementById('new-book-notes')?.value || '',
        savedAt: new Date().toISOString()
      };
      if (draft.name || draft.phone) {
        localStorage.setItem('s03b_modal_draft', JSON.stringify(draft));
      }
    } catch (e) {}
  }

  function discardDraft() {
    try {
      localStorage.removeItem('s03b_modal_draft');
    } catch (e) {}
    const banner = document.getElementById('s09b-draft-banner');
    if (banner) banner.remove();
    if (typeof showToast === 'function') {
      showToast('info', I18n.t('s03b_draft_discard'), I18n.t('s09b_draft_cleared_msg'));
    }
  }

  function updateSummary() {
    const activeDateDisplay = getFullDisplay(selectedIsoDate);
    const endTime = calculateEndTime(selectedTime, selectedDurationMinutes);
    const summaryTextEl = document.getElementById('s09b-summary-text');
    if (summaryTextEl) {
      summaryTextEl.innerText = `${activeDateDisplay} • ${selectedTime} • ${guestCount} guests`;
    }
    const durationNoteEl = document.getElementById('s09b-duration-default-note');
    if (durationNoteEl) {
      durationNoteEl.textContent = I18n.t('s10_duration_default_note', { mins: selectedDurationMinutes, end: endTime });
    }
    const scheduledTsEl = document.getElementById('s09b-sync-ts-scheduled');
    if (scheduledTsEl) {
      scheduledTsEl.textContent = `${selectedIsoDate} ${selectedTime}`;
    }
  }

  // IndexedDB Sync Queue for Offline Bookings (BD §3.15, §18)
  function queueOfflineReservation(resObj) {
    if (typeof window !== 'undefined' && window.indexedDB) {
      try {
        const req = window.indexedDB.open('EzBookNow_OfflineDB', 1);
        req.onupgradeneeded = (e) => {
          const db = e.target.result;
          if (!db.objectStoreNames.contains('sync_queue')) {
            db.createObjectStore('sync_queue', { keyPath: 'id' });
          }
        };
        req.onsuccess = (e) => {
          const db = e.target.result;
          const tx = db.transaction('sync_queue', 'readwrite');
          tx.objectStore('sync_queue').put(resObj);
        };
      } catch (err) {
        console.warn('[OfflineDB] IndexedDB error:', err);
      }
    }
    // Dual write to localStorage for synchronous S-09 ledger reading
    let queue = [];
    try {
      const raw = localStorage.getItem('pending_bookings');
      if (raw) queue = JSON.parse(raw);
    } catch (e) {
      queue = [];
    }
    if (!Array.isArray(queue)) queue = [];
    queue.unshift(resObj);
    try {
      localStorage.setItem('pending_bookings', JSON.stringify(queue));
    } catch (e) {}
  }

  function submitNewBooking(e, onSuccess) {
    e.preventDefault();

    // Subscription trial_ended blocking check (BD §3.15, DB §3.36: SUBSCRIPTION_TRIAL_ENDED 403)
    if (subscriptionStatus === 'trial_ended') {
      if (typeof showToast === 'function') {
        showToast('error', I18n.t('subscription_trial_ended_title'), I18n.t('subscription_trial_ended_msg'));
      }
      return;
    }

    const name = document.getElementById('new-book-name').value.trim();

    if (!Components.validatePhoneNumber('new-book-phone')) {
      if (typeof showToast === 'function') {
        showToast('error', I18n.t('validation_error'), I18n.t('phone_validation_msg'));
      }
      return;
    }
    const phone = Components.getRawPhoneNumber('new-book-phone');
    const email = document.getElementById('new-book-email')?.value.trim() || '';
    const date = selectedIsoDate;
    const time = selectedTime;
    const guests = guestCount;
    const table = document.getElementById('new-book-table')?.value || '';
    const notes = document.getElementById('new-book-notes')?.value.trim() || '';

    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      if (typeof showToast === 'function') {
        showToast('error', I18n.t('validation_error'), I18n.t('invalid_email'));
      }
      return;
    }
    if (!name || !phone) {
      if (typeof showToast === 'function') {
        showToast('error', I18n.t('validation_error'), I18n.t('fill_required_fields'));
      }
      return;
    }

    // Real-time table slot reservation overlap check (BD §3.15, CHK-SCR-S09B-VALD-005)
    if (table) {
      const allTables = (typeof MockData !== 'undefined' && MockData.tables) || [];
      const chosenTable = allTables.find(t => t.name === table || t.id === table);
      if (chosenTable && isTableReservedAtSlot(chosenTable, date, time, selectedDurationMinutes)) {
        if (typeof showToast === 'function') {
          showToast('error', I18n.t('s09b_table_overlap_title'), I18n.t('s09b_table_overlap_msg', { table: chosenTable.name, time }));
        }
        return;
      }
    }

    // 409 Conflict Simulation & pre-arrival slot conflict handling
    if (forceConflict) {
      syncScenario = 'slot_conflict';
      refreshSyncPanel();
      if (typeof showToast === 'function') {
        showToast('error', I18n.t('s09b_conflict_409_title'), I18n.t('s09b_conflict_409_msg'));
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

    // Synchronous operation audit log recording (BD §3.15, DB §3.26: operation_logs, CHK-SCR-S09B-ACTN-008, DB-004)
    const auditRecord = {
      id: `OPLOG-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      shop_id: (typeof MockData !== 'undefined' && MockData.currentShop?.id) || 'shop_001',
      actor_type: 'shop_user',
      actor_id: (typeof Auth !== 'undefined' && Auth.currentUser?.id) || 'usr_staff_01',
      action: 'create_manual_reservation',
      target_type: 'reservation',
      target_id: newRes.id,
      details: {
        source: bookingSource,
        guest_name: name,
        guest_phone: phone,
        guest_email: email || null,
        party_size: guests,
        starts_at: startsAt,
        ends_at: endsAt,
        table: table || 'Table 12',
        client_request_id: clientRequestId,
        is_offline: offlineMode
      },
      ip_address: '127.0.0.1',
      created_at: new Date().toISOString()
    };
    if (typeof MockData !== 'undefined') {
      MockData.operationLogs = MockData.operationLogs || [];
      MockData.operationLogs.unshift(auditRecord);
    }
    try {
      let localLogs = JSON.parse(localStorage.getItem('operation_logs') || '[]');
      if (!Array.isArray(localLogs)) localLogs = [];
      localLogs.unshift(auditRecord);
      localStorage.setItem('operation_logs', JSON.stringify(localLogs.slice(0, 200)));
    } catch (e) {}

    if (offlineMode) {
      queueOfflineReservation(newRes);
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
      localStorage.removeItem('s03b_modal_draft');
    } catch (e) {}

    if (onSuccess) onSuccess();
    close();
  }

  return {
    render,
    open,
    close,
    setSource,
    setSelectedDate,
    selectQuickDate,
    onDatePickerChange,
    setTimeSlot,
    setDuration,
    adjustGuests,
    setPartySize,
    stepPartySize,
    handleCustomPartyInput,
    togglePreferredTag,
    clearSeatPreferences,
    handleTableSelectChange,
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
    pickNextAvailableSlot,
    submitPostArrivalSync,
    toggleSimulatorPopover,
    updateSimTriggerButton,
    populateDemoCustomer,
    resetForm,
    selectAlternativeSlot,
    isTableReservedAtSlot,
    runS09bChecks,
    demoStates
  };
})();

if (typeof window !== 'undefined') {
  ScreenS09B.demoStates = ScreenS09B.demoStates || ScreenS09B.demoStates;
  ScreenS09B.runS09bChecks = ScreenS09B.runS09bChecks;
  window.ScreenS09B = ScreenS09B;
  window.ScreenS09B = ScreenS09B;
  window.ScreenS09BDemoStates = ScreenS09B.demoStates;
  window.ScreenS09BDemoStates = ScreenS09B.demoStates;
  if (typeof StateDock !== 'undefined' && typeof StateDock.register === 'function') {
    StateDock.register('S-09-B', ScreenS09B.demoStates);
    StateDock.register('S-09b', ScreenS09B.demoStates);
    StateDock.register('S-03-B', ScreenS09B.demoStates);
    StateDock.register('new-booking-modal', ScreenS09B.demoStates);
  }
}

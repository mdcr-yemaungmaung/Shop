/* ============================================================
   EzBookNow Live Stream Engine — shared/js/live-stream-engine.js
   Ambient Real-time Event Stream, Auto-Ticker & Notification Engine.
   Features:
   - Live clock ticking with speed multipliers (1x, 10x, 60x, Pause)
   - Ambient periodic restaurant events (incoming booking, check-in, table cleared)
   - Real interactive toast notifications with soft audio chime (Web Audio API)
   - Dispatches custom events (ez-time-tick, ez-booking-received, ez-booking-updated)
   - 1-Click manual trigger APIs for State Dock demo controls
   ============================================================ */

(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.LiveStreamEngine = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  let isAutoLive = false;
  let tickerInterval = null;
  let ambientTimeout = null;
  let lastStatusCheckMinute = -1;

  // Restore auto-live preference from sessionStorage (default to paused on initial launch)
  try {
    // Clear legacy localStorage key so previous sessions do not force auto-live
    if (localStorage.getItem('ez_sim_autolive') !== null) {
      localStorage.removeItem('ez_sim_autolive');
    }
    const savedAuto = sessionStorage.getItem('ez_sim_autolive');
    if (savedAuto !== null) isAutoLive = (savedAuto === 'true');
  } catch (e) {}

  // --- AudioContext Auto-Unlock and Web Audio Synthesis ---
  let sharedAudioCtx = null;
  function getAudioContext() {
    if (!sharedAudioCtx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (AudioContext) {
        sharedAudioCtx = new AudioContext();
      }
    }
    if (sharedAudioCtx && sharedAudioCtx.state === 'suspended') {
      sharedAudioCtx.resume().catch(() => {});
    }
    return sharedAudioCtx;
  }

  // Global unlock listener on first user interaction
  if (typeof window !== 'undefined') {
    const unlockAudio = () => {
      getAudioContext();
      window.removeEventListener('click', unlockAudio);
      window.removeEventListener('keydown', unlockAudio);
      window.removeEventListener('touchstart', unlockAudio);
    };
    window.addEventListener('click', unlockAudio, { once: true, passive: true });
    window.addEventListener('keydown', unlockAudio, { once: true, passive: true });
    window.addEventListener('touchstart', unlockAudio, { once: true, passive: true });
  }

  // Default sound preferences: soundAlerts is false (muted) by default on startup
  const DEFAULT_SOUND_PREFS = {
    soundAlerts: false,
    volume: 75,
    newBookingSound: true,
    checkinSound: true,
    cancelSound: true,
    infoSound: true
  };

  // Migration: Ensure legacy localStorage (which previously had soundAlerts: true by default) is updated
  try {
    const SOUND_PREFS_VERSION = 'v2_muted_default';
    const currentVersion = localStorage.getItem('shop_notification_prefs_version');
    if (currentVersion !== SOUND_PREFS_VERSION) {
      const raw = localStorage.getItem('shop_notification_prefs');
      if (raw) {
        const parsed = JSON.parse(raw);
        parsed.soundAlerts = false;
        localStorage.setItem('shop_notification_prefs', JSON.stringify(parsed));
      }
      localStorage.setItem('shop_notification_prefs_version', SOUND_PREFS_VERSION);
    }
  } catch (e) {}

  function getSoundPreferences() {
    try {
      const raw = localStorage.getItem('shop_notification_prefs');
      if (raw) {
        return Object.assign({}, DEFAULT_SOUND_PREFS, JSON.parse(raw));
      }
    } catch (e) {}
    return Object.assign({}, DEFAULT_SOUND_PREFS);
  }

  // --- Soft Synthesized Bell Chime (Web Audio API — 100% Dependency-Free) ---
  // Uses the beloved sine wave timbre with semantic variations based on notification type
  function playChime(type = 'new_booking', force = false) {
    try {
      const prefs = getSoundPreferences();
      if (!force && !prefs.soundAlerts) return;

      // Check per-event toggle (only if not forced preview)
      if (!force) {
        if (type === 'new_booking' && prefs.newBookingSound === false) return;
        if ((type === 'check_in' || type === 'walk_in') && prefs.checkinSound === false) return;
        if (type === 'cancellation' && prefs.cancelSound === false) return;
        if ((type === 'table_cleared' || type === 'info') && prefs.infoSound === false) return;
      }

      const ctx = getAudioContext();
      if (!ctx) return;

      const volumePercent = (prefs.volume !== undefined ? prefs.volume : 75) / 100;
      const baseGain = 0.22 * volumePercent;
      if (baseGain <= 0.001) return;

      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';

      if (type === 'new_booking') {
        // Beloved signature chime: 880Hz (A5) rising to 1320Hz (E6)
        osc.frequency.setValueAtTime(880, now);
        osc.frequency.exponentialRampToValueAtTime(1320, now + 0.12);
        gain.gain.setValueAtTime(baseGain, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.85);
        osc.start(now);
        osc.stop(now + 0.9);
      } else if (type === 'check_in' || type === 'walk_in') {
        // Welcoming bright single bell ping: 1046Hz (C6)
        osc.frequency.setValueAtTime(1046, now);
        osc.frequency.exponentialRampToValueAtTime(1046, now + 0.05);
        gain.gain.setValueAtTime(baseGain * 0.95, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.65);
        osc.start(now);
        osc.stop(now + 0.7);
      } else if (type === 'cancellation') {
        // Soft caution two-tone downward bell: 880Hz (A5) -> 659Hz (E5)
        osc.frequency.setValueAtTime(880, now);
        osc.frequency.exponentialRampToValueAtTime(659, now + 0.18);
        gain.gain.setValueAtTime(baseGain * 0.85, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.75);
        osc.start(now);
        osc.stop(now + 0.8);
      } else {
        // Table cleared / info: Soft gentle high bell (1320Hz)
        osc.frequency.setValueAtTime(1320, now);
        gain.gain.setValueAtTime(baseGain * 0.75, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
        osc.start(now);
        osc.stop(now + 0.6);
      }

      osc.connect(gain);
      gain.connect(ctx.destination);
    } catch (e) {
      // Audio playback silently guarded if user hasn't interacted yet
    }
  }

  // --- Notification Badge Incrementor ---
  function incrementTopBarNotificationBadge() {
    try {
      const badges = document.querySelectorAll('.notification-badge, [data-badge="notifications"], #nav-notif-badge, .badge-count');
      badges.forEach(badge => {
        let count = parseInt(badge.textContent.trim(), 10) || 0;
        count++;
        badge.textContent = count > 99 ? '99+' : count;
        badge.style.display = 'inline-flex';
        badge.classList.remove('pulse-badge');
        void badge.offsetWidth; // trigger reflow
        badge.classList.add('pulse-badge');
      });
    } catch (e) {}
  }

  // --- Trigger Bell Icon Swing / Shake Micro-Interaction ---
  function animateTopBarBell() {
    try {
      const bellButtons = document.querySelectorAll('.header-btn, .notification-bell-trigger');
      bellButtons.forEach(btn => {
        const svg = btn.querySelector('svg, .icon-bell, [data-icon="bell"]');
        if (svg) {
          svg.classList.remove('bell-ring-active');
          void svg.offsetWidth; // trigger reflow
          svg.classList.add('bell-ring-active');
          setTimeout(() => svg.classList.remove('bell-ring-active'), 800);
        }
      });
    } catch (e) {}
  }

  // --- Add Live Notification into SSOT MockData.shopNotifications ---
  function addShopNotification(notifData) {
    if (typeof MockData === 'undefined' || !Array.isArray(MockData.shopNotifications)) return null;

    const nowIso = (typeof MockData.Clock !== 'undefined')
      ? MockData.Clock.getSimulatedNow().toISOString()
      : new Date().toISOString();

    const notif = {
      id: `sn-live-${Date.now().toString().slice(-6)}`,
      type: notifData.type || 'shop_new_booking',
      title: notifData.title || 'New Notification',
      title_mm: notifData.title_mm || notifData.title || 'အသိပေးချက်အသစ်',
      body: notifData.body || '',
      body_mm: notifData.body_mm || notifData.body || '',
      readAt: null,
      createdAt: nowIso,
      meta: notifData.meta || {}
    };

    MockData.shopNotifications.unshift(notif);

    // Broadcast globally so all active screens and header refresh in real time
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('ez-notification-received', { detail: { notification: notif } }));
    }

    return notif;
  }

  // --- Trigger Real UI Toast Notification ---
  function showNotificationToast(title, message, type = 'success', notifType = 'new_booking', actionLabel = null, onAction = null) {
    playChime(notifType);
    incrementTopBarNotificationBadge();
    animateTopBarBell();

    if (typeof showToast === 'function') {
      showToast(type, title, message, 6500);
    } else if (typeof Components !== 'undefined' && typeof Components.toast === 'function') {
      Components.toast({
        title: title,
        message: message,
        type: type,
        duration: 6500
      });
    }
  }

  // --- Manual / Programmatic Triggers ---

  function getShopStatus() {
    let shopStatus = '';
    try {
      shopStatus = localStorage.getItem('s01_shop_status') || '';
    } catch (e) {}
    if (!shopStatus && typeof window !== 'undefined' && window.ScreenS01?.getRenderState) {
      shopStatus = window.ScreenS01.getRenderState().shopStatus || '';
    }
    return shopStatus || 'active';
  }

  function isNewBookingIntakeBlocked() {
    const shopStatus = getShopStatus();
    return shopStatus === 'suspended' || shopStatus === 'closed';
  }

  function triggerNewBooking(custom = {}) {
    if (typeof MockData === 'undefined' || isNewBookingIntakeBlocked()) return;

    const baseToday = MockData.getBusinessDate();
    const nowTime = MockData.getSimulatedTimeStr();
    const [nowH, nowM] = nowTime.split(':').map(Number);

    // Pick target timeslot (evening if daytime, or next 1-2 hours)
    let targetTime = '19:30';
    if (nowH < 13) targetTime = '13:00';
    else if (nowH >= 13 && nowH < 17) targetTime = '18:30';
    else if (nowH >= 17 && nowH < 20) targetTime = `${String(nowH + 1).padStart(2, '0')}:00`;
    else targetTime = '20:30';

    // Pick an available table
    const allTables = MockData.tables || [];
    const reservedTables = (MockData.shopReservations || [])
      .filter(r => r.date === baseToday && r.time === targetTime)
      .map(r => r.table);
    const available = allTables.filter(t => !reservedTables.includes(t.name));
    const assignedTable = available.length > 0 ? available[Math.floor(Math.random() * available.length)] : allTables[0];

    const names = [
      'ဒေါ်လှယဉ်မင်း', 'ဦးကိုကိုနိုင်', 'မသဇင်နွယ်', 'Daw Su Su Lwin',
      'ဦးအောင်မြင့်မြတ်', 'မအိအိဖြိုး', 'ဦးကျော်လင်းအောင်', 'David Anderson'
    ];
    const pickedName = custom.name || names[Math.floor(Math.random() * names.length)];
    const guests = custom.guests || (assignedTable ? Math.min(assignedTable.seats, 4) : 2);
    const id = `SR-LIVE-${Date.now().toString().slice(-6)}`;

    const newBooking = {
      id: id,
      name: pickedName,
      phone: `+95 9 ${Math.floor(100 + Math.random() * 899)} ${Math.floor(100 + Math.random() * 899)} ${Math.floor(100 + Math.random() * 899)}`,
      date: custom.date || baseToday,
      time: custom.time || targetTime,
      guests: guests,
      table: custom.table || (assignedTable ? assignedTable.name : 'T-01'),
      status: 'confirmed',
      source: 'online',
      tag: guests >= 6 ? 'VIP' : undefined,
      preferred_seat_tags: assignedTable ? [assignedTable.type] : ['Main Hall'],
      notes: 'Real-time online reservation via EzBookNow app',
      isLiveStreamed: true
    };

    MockData.shopReservations.unshift(newBooking);
    MockData.saveReservations();

    addShopNotification({
      type: 'shop_new_booking',
      title: 'New Booking Received',
      title_mm: 'ဘွတ်ကင်အသစ် ရောက်ရှိနေပြီ',
      body: `${newBooking.name} made a new reservation (${newBooking.id}) for ${newBooking.guests} guests at ${newBooking.time} on Table ${newBooking.table}.`,
      body_mm: `${newBooking.name} မှ စားပွဲ ${newBooking.table} တွင် ဧည့်သည် ${newBooking.guests} ဦးအတွက် ${newBooking.time} ဘွတ်ကင် (${newBooking.id}) ဝင်ရောက်လာပြီ`,
      meta: { reservationId: newBooking.id, table: newBooking.table, guests: newBooking.guests }
    });

    // Broadcast
    window.dispatchEvent(new CustomEvent('ez-booking-received', { detail: { booking: newBooking } }));

    // Show Toast
    showNotificationToast(
      'New Online Booking',
      `${newBooking.name} • ${newBooking.table} (${newBooking.guests} Guests) at ${newBooking.time}`,
      'success',
      'new_booking'
    );

    return newBooking;
  }

  function triggerWalkIn(custom = {}) {
    if (typeof MockData === 'undefined' || isNewBookingIntakeBlocked()) return;

    const baseToday = MockData.getBusinessDate();
    const nowTime = MockData.getSimulatedTimeStr();
    const allTables = MockData.tables || [];

    // Find currently unoccupied table
    const currentOccupied = (MockData.shopReservations || [])
      .filter(r => r.date === baseToday && r.status === 'checked_in')
      .map(r => r.table);
    const freeTables = allTables.filter(t => !currentOccupied.includes(t.name));
    const table = freeTables.length > 0 ? freeTables[0] : allTables[0];

    const names = ['ဦးမောင်မောင် (Walk-in)', 'ဧည့်သည် (Walk-in)', 'Mr. Robert (Walk-in)'];
    const pickedName = custom.name || names[Math.floor(Math.random() * names.length)];
    const guests = custom.guests || 2;
    const id = `SR-WALK-${Date.now().toString().slice(-6)}`;

    const walkInBooking = {
      id: id,
      name: pickedName,
      phone: '+95 9 000 111 222',
      date: baseToday,
      time: nowTime,
      guests: guests,
      table: table ? table.name : 'T-02',
      status: 'checked_in',
      source: 'walk_in',
      notes: 'Walk-in guest seated immediately by host station',
      isLiveStreamed: true
    };

    MockData.shopReservations.unshift(walkInBooking);
    MockData.saveReservations();

    addShopNotification({
      type: 'shop_new_booking',
      title: 'Walk-in Guest Seated',
      title_mm: 'တိုက်ရိုက်ဧည့်သည် (Walk-in) နေရာချထားပြီ',
      body: `${walkInBooking.name} seated at Table ${walkInBooking.table} (${walkInBooking.guests} guests).`,
      body_mm: `${walkInBooking.name} အား စားပွဲ ${walkInBooking.table} တွင် ဧည့်သည် ${walkInBooking.guests} ဦး ချက်ချင်း နေရာချထားပြီး`,
      meta: { reservationId: walkInBooking.id, table: walkInBooking.table, guests: walkInBooking.guests }
    });

    window.dispatchEvent(new CustomEvent('ez-booking-received', { detail: { booking: walkInBooking } }));

    showNotificationToast(
      'Walk-in Guest Seated',
      `${walkInBooking.name} seated at ${walkInBooking.table} (${walkInBooking.guests} Guests)`,
      'info',
      'walk_in'
    );

    return walkInBooking;
  }

  function triggerCheckIn() {
    if (typeof MockData === 'undefined') return;
    const baseToday = MockData.getBusinessDate();

    // Find first confirmed booking for today that is not yet checked in
    const candidate = (MockData.shopReservations || []).find(r => r.date === baseToday && r.status === 'confirmed');
    if (!candidate) return;

    candidate.status = 'checked_in';
    candidate.notes = 'Guest arrived & checked in at host station';
    MockData.saveReservations();

    addShopNotification({
      type: 'booking_confirmed',
      title: 'Guest Arrived & Checked-In',
      title_mm: 'ဧည့်သည် ရောက်ရှိပြီး စားပွဲထိုင်နေပြီ',
      body: `${candidate.name} arrived and checked in at Table ${candidate.table}.`,
      body_mm: `${candidate.name} ရောက်ရှိလာပြီး စားပွဲ ${candidate.table} တွင် နေရာယူထားပါသည်`,
      meta: { reservationId: candidate.id, table: candidate.table }
    });

    window.dispatchEvent(new CustomEvent('ez-booking-updated', { detail: { booking: candidate } }));

    showNotificationToast(
      'Guest Arrived & Checked-In',
      `${candidate.name} is now seated at Table ${candidate.table}`,
      'info',
      'check_in'
    );
  }

  function triggerTableCleared() {
    if (typeof MockData === 'undefined') return;
    const baseToday = MockData.getBusinessDate();

    // Find checked-in booking
    const candidate = (MockData.shopReservations || []).find(r => r.date === baseToday && r.status === 'checked_in');
    if (!candidate) return;

    candidate.status = 'completed';
    candidate.notes = 'Dining completed. Table cleared for next turn.';
    MockData.saveReservations();

    addShopNotification({
      type: 'booking_confirmed',
      title: 'Table Cleared & Available',
      title_mm: 'စားပွဲ ရှင်းလင်းပြီး နေရာလွတ်ပြီ',
      body: `Table ${candidate.table} is now sanitized and ready for the next seating.`,
      body_mm: `စားပွဲ ${candidate.table} အား သန့်ရှင်းရေးပြုလုပ်ပြီးဖြစ်၍ နောက်ဧည့်သည်အတွက် အဆင်သင့်ဖြစ်ပါသည်`,
      meta: { reservationId: candidate.id, table: candidate.table }
    });

    window.dispatchEvent(new CustomEvent('ez-booking-updated', { detail: { booking: candidate } }));

    showNotificationToast(
      'Table Cleared',
      `Table ${candidate.table} is now sanitized & available for seating`,
      'info',
      'table_cleared'
    );
  }

  function triggerCancellation() {
    if (typeof MockData === 'undefined') return;
    const baseToday = MockData.getBusinessDate();

    // Find confirmed booking for today
    const candidate = (MockData.shopReservations || []).find(r => r.date === baseToday && r.status === 'confirmed');
    if (!candidate) return;

    candidate.status = 'cancelled';
    candidate.notes = 'Guest cancelled reservation via phone or app';
    MockData.saveReservations();

    addShopNotification({
      type: 'booking_cancelled',
      title: 'Booking Cancelled by Guest',
      title_mm: 'ဧည့်သည်မှ ဘွတ်ကင် ဖျက်သိမ်းလိုက်ပြီ',
      body: `${candidate.name} cancelled reservation (${candidate.id}) for Table ${candidate.table || 'Table'}.`,
      body_mm: `${candidate.name} မှ စားပွဲ ${candidate.table || 'စားပွဲ'} အတွက် ဘွတ်ကင် (${candidate.id}) ကို ဖျက်သိမ်းလိုက်ပြီ`,
      meta: { reservationId: candidate.id, table: candidate.table }
    });

    window.dispatchEvent(new CustomEvent('ez-booking-updated', { detail: { booking: candidate } }));

    showNotificationToast(
      'Reservation Cancelled',
      `${candidate.name} cancelled booking for ${candidate.table || 'Table'}`,
      'warning',
      'cancellation'
    );
  }

  function triggerPendingBooking(custom = {}) {
    if (typeof MockData === 'undefined' || isNewBookingIntakeBlocked()) return;

    const baseToday = MockData.getBusinessDate();
    const nowTime = MockData.getSimulatedTimeStr();
    const [nowH] = nowTime.split(':').map(Number);
    const targetTime = nowH < 13 ? '13:00' : '19:30';

    const allTables = MockData.tables || [];
    const table = allTables.find(t => t.seats >= 4) || allTables[0];
    const names = ['ဦးသန်းလွင်ဦး', 'ဒေါ်သင်းသင်းအေး', 'Daw Khin Sandar', 'Mr. Jonathan Lee', 'မအေးမွန်ဇင်'];
    const pickedName = custom.name || names[Math.floor(Math.random() * names.length)];
    const id = `SR-PEND-${Date.now().toString().slice(-6)}`;

    const pendingBooking = {
      id: id,
      name: pickedName,
      phone: `+95 9 ${Math.floor(100 + Math.random() * 899)} ${Math.floor(100 + Math.random() * 899)} ${Math.floor(100 + Math.random() * 899)}`,
      date: custom.date || baseToday,
      time: custom.time || targetTime,
      guests: custom.guests || 6,
      table: table ? table.name : 'T-05',
      status: 'pending',
      source: 'online',
      tag: 'VIP',
      user_id: 'u_' + Date.now().toString().slice(-4),
      preferred_seat_tags: ['VIP Private Room'],
      notes: 'Special VIP banquet request (Requires Store Approval)',
      isLiveStreamed: true
    };

    MockData.shopReservations.unshift(pendingBooking);
    MockData.saveReservations();

    window.dispatchEvent(new CustomEvent('ez-booking-received', { detail: { booking: pendingBooking } }));

    showNotificationToast(
      'Pending Approval Required',
      `${pendingBooking.name} • VIP Room (${pendingBooking.guests} Guests) needs confirmation`,
      'warning',
      'new_booking'
    );

    return pendingBooking;
  }

  function triggerApprovePending() {
    if (typeof MockData === 'undefined') return;
    const baseToday = MockData.getBusinessDate();

    // Find first pending booking for today
    const candidate = (MockData.shopReservations || []).find(r => r.date === baseToday && r.status === 'pending');
    if (!candidate) return;

    candidate.status = 'confirmed';
    candidate.notes = (candidate.notes || '') + ' [Approved by Store Host]';
    MockData.saveReservations();

    window.dispatchEvent(new CustomEvent('ez-booking-updated', { detail: { booking: candidate } }));

    showNotificationToast(
      'Booking Confirmed',
      `${candidate.name}'s reservation confirmed & table reserved`,
      'success',
      'check_in'
    );

    return candidate;
  }

  function triggerGuestCallback() {
    if (typeof MockData === 'undefined' || isNewBookingIntakeBlocked()) return;
    const baseToday = MockData.getBusinessDate();

    const names = ['ဦးစိုးမိုးနိုင် (ဧည့်သစ်)', 'မဆုမြတ်မွန် (ဧည့်သစ်)', 'Unregistered Guest'];
    const pickedName = names[Math.floor(Math.random() * names.length)];
    const id = `SR-CALL-${Date.now().toString().slice(-6)}`;

    const callbackBooking = {
      id: id,
      name: pickedName,
      phone: `+95 9 799 ${Math.floor(100 + Math.random() * 899)} ${Math.floor(10 + Math.random() * 89)}`,
      date: baseToday,
      time: '20:00',
      guests: 3,
      table: 'T-03',
      status: 'pending',
      source: 'web_guest',
      user_id: null,
      notes: 'Unverified guest phone — requires manual callback confirmation',
      isLiveStreamed: true
    };

    MockData.shopReservations.unshift(callbackBooking);
    MockData.saveReservations();

    window.dispatchEvent(new CustomEvent('ez-booking-received', { detail: { booking: callbackBooking } }));

    showNotificationToast(
      'Guest Phone Verification Needed',
      `Callback required for ${callbackBooking.name} (${callbackBooking.phone})`,
      'error',
      'cancellation'
    );

    return callbackBooking;
  }

  // --- Natural Rush Wave Engine (Global Across All Shop Screens) ---
  // Bursts of 2-4 events (2.5s apart), followed by calm pauses (8s-12s lull)
  let currentWaveEventsRemaining = 0;

  function scheduleNextWaveTick() {
    if (ambientTimeout) clearTimeout(ambientTimeout);
    if (!isAutoLive) return;

    const speed = (typeof MockData !== 'undefined' && MockData.Clock) ? MockData.Clock.getSpeed() : 1;
    if (speed === 0) return; // Simulation paused

    if (currentWaveEventsRemaining <= 0) {
      // Start a new burst wave with 2 to 4 events, following an 8s - 12s calm lull
      currentWaveEventsRemaining = Math.floor(2 + Math.random() * 3); // 2, 3, or 4 events
      const baseLullMs = Math.floor(8000 + Math.random() * 4000); // 8s to 12s
      const lullMs = Math.max(2500, baseLullMs / Math.max(1, speed));
      ambientTimeout = setTimeout(() => {
        executeWaveTick();
      }, lullMs);
    } else {
      // Next event inside current burst wave (2.5s delay for smooth micro-interactions)
      const baseEventDelayMs = 2500;
      const eventDelayMs = Math.max(1000, baseEventDelayMs / Math.max(1, speed));
      ambientTimeout = setTimeout(() => {
        executeWaveTick();
      }, eventDelayMs);
    }
  }

  function executeWaveTick() {
    if (!isAutoLive) return;
    if (isNewBookingIntakeBlocked()) {
      scheduleNextWaveTick();
      return;
    }
    currentWaveEventsRemaining--;

    // Dynamic wave distribution:
    // 35% New Online Booking (Today's Bookings +1)
    // 25% Pending Approval Booking (Action Center +1 Pending)
    // 20% Host Approves Pending Booking (Action Center -1 Resolved)
    // 12% Guest Check-in (Checked-in +1)
    // 5% Table Cleared / Completed
    // 3% Reservation Cancelled
    const rand = Math.random();
    if (rand < 0.35) {
      triggerNewBooking();
    } else if (rand < 0.60) {
      triggerPendingBooking();
    } else if (rand < 0.80) {
      triggerApprovePending();
    } else if (rand < 0.92) {
      triggerCheckIn();
    } else if (rand < 0.97) {
      triggerTableCleared();
    } else {
      triggerCancellation();
    }

    scheduleNextWaveTick();
  }

  // --- Main Ticker Loop (Runs every 1000ms) ---
  function startTicker() {
    if (tickerInterval) clearInterval(tickerInterval);

    tickerInterval = setInterval(() => {
      if (typeof MockData === 'undefined' || !MockData.Clock) return;

      const speed = MockData.Clock.getSpeed();
      if (speed === 0) return; // Paused

      // If accelerated speed (10x or 60x), add extra simulated time
      if (speed > 1) {
        MockData.Clock._offsetMs += (speed - 1) * 1000;
      }

      const now = MockData.Clock.getSimulatedNow();
      const currentMinute = now.getMinutes();

      // Recalculate today's booking statuses once every simulated minute
      if (currentMinute !== lastStatusCheckMinute) {
        lastStatusCheckMinute = currentMinute;
        MockData.recalculateTodayStatuses();
      }

      // Dispatch 1-second tick event for clocks, countdowns, and now-lines
      window.dispatchEvent(new CustomEvent('ez-time-tick', {
        detail: {
          now: now,
          businessDate: MockData.Clock.getBusinessDate(),
          timeStr: MockData.Clock.getSimulatedTimeStr(),
          seconds: now.getSeconds()
        }
      }));
    }, 1000);

    if (isAutoLive) {
      scheduleNextWaveTick();
    }
  }

  // --- Public Controls ---
  function start() {
    isAutoLive = true;
    try {
      localStorage.removeItem('ez_sim_autolive');
      sessionStorage.setItem('ez_sim_autolive', 'true');
    } catch (e) {}
    currentWaveEventsRemaining = 2;
    scheduleNextWaveTick();
    window.dispatchEvent(new CustomEvent('ez-autolive-changed', { detail: { isAutoLive: true } }));
  }

  function pause() {
    isAutoLive = false;
    try {
      localStorage.removeItem('ez_sim_autolive');
      sessionStorage.setItem('ez_sim_autolive', 'false');
    } catch (e) {}
    if (ambientTimeout) {
      clearTimeout(ambientTimeout);
      ambientTimeout = null;
    }
    window.dispatchEvent(new CustomEvent('ez-autolive-changed', { detail: { isAutoLive: false } }));
  }

  function toggleAutoLive() {
    if (isAutoLive) pause();
    else start();
    return isAutoLive;
  }

  // Auto-boot on load
  if (typeof window !== 'undefined') {
    if (document.readyState === 'loading') {
      window.addEventListener('DOMContentLoaded', () => {
        startTicker();
        if (isAutoLive) scheduleNextWaveTick();
      });
    } else {
      startTicker();
      if (isAutoLive) scheduleNextWaveTick();
    }
  }

  return {
    start,
    pause,
    toggleAutoLive,
    isAutoLive: () => isAutoLive,
    triggerNewBooking,
    triggerPendingBooking,
    triggerApprovePending,
    triggerGuestCallback,
    triggerWalkIn,
    triggerCheckIn,
    triggerTableCleared,
    triggerCancellation,
    getSoundPreferences,
    playChime
  };
});

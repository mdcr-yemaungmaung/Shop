/* ============================================================
   EzBookNow Screen S-01 — Shop Management Dashboard Screen
   Conforms strictly to Basic Design: docs/01_bd/EzBookNow_画面設計書.md §3.27
   Language: English & Burmese (I18n supported)
   Icon Standard: Strict 100% Vector Lucide SVGs (Zero Raw Emojis)
   ============================================================ */

const ScreenS01 = (() => {
  const t = (key, params) => (typeof I18n !== 'undefined' && I18n.t ? I18n.t(key, params) : key);

  // Read shop status from local storage (default is active / published)
  let shopStatus = 'active';
  try {
    shopStatus = localStorage.getItem('s01_shop_status') || 'active';
  } catch (e) {
    shopStatus = 'active';
  }

  async function testPublishingRequirementsMessage() {
    if (await showPublishingRequirementsUnmetAlert()) return;

    await Components.alert({
      title: t('warning'),
      message: 'Select the Publishing Requirements Unmet State Dock state before running this test.',
      type: 'info'
    });
  }

  // Gatekeepers for "Start Publishing"
  let gateHours = true;
  let gateTables = true;
  let gateMenu = true;
    try {
    const savedHours = localStorage.getItem('s01_gate_hours');
    if (savedHours !== null) gateHours = savedHours === 'true';
    const savedTables = localStorage.getItem('s01_gate_tables');
    if (savedTables !== null) gateTables = savedTables === 'true';
    const savedMenu = localStorage.getItem('s01_gate_menu');
    if (savedMenu !== null) gateMenu = savedMenu === 'true';
      } catch (e) {}

  // Dynamic simulated business date (from MockData.Clock)
  function getActiveDate() {
    return (typeof MockData !== 'undefined' && MockData.getBusinessDate)
      ? MockData.getBusinessDate()
      : '2026-07-20';
  }

  function getCurrentShopRole() {
    let role = '';
    try {
      role = localStorage.getItem('shop_user_role') || '';
    } catch (e) {}

    if (!role && typeof Router !== 'undefined' && typeof Router.getAuth === 'function') {
      const auth = Router.getAuth();
      role = auth && auth.role ? auth.role : '';
    }

    return role || 'shop_owner';
  }

  // Data Freshness & Cache Staleness Tracker (Architecture v1.8 §18.4)
  let s01LastUpdated = Date.now();
  let s01ForceStale = false;
  let s01ActionCenterCleared = false;
  let s01ActionCenterOverride = null;
  let emptyBookingsBackup = null;
  let emptyBookingsWasAutoLive = false;
  const s01TestResult = { status: 'Not run', checks: [] };

  function refreshDashboardData() {
    s01LastUpdated = Date.now();
    s01ForceStale = false;
    const now = new Date();
    const timeStr = `${String(now.getMonth() + 1).padStart(2, '0')}/${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    if (typeof showToast === 'function') {
      showToast('info', t('s01_data_fresh'), I18n.t('msg_system_last_updated', { datetime: timeStr }));
    }
    render();
  }

  function toggleForceStale() {
    s01ForceStale = !s01ForceStale;
    render();
  }

  // Read-only snapshot of S-01 closure state (used by Components & LiveStreamEngine)
  function getRenderState() {
    const elapsedHours = (Date.now() - s01LastUpdated) / (1000 * 60 * 60);
    const isStale = s01ForceStale || elapsedHours >= 2;
    return {
      shopStatus,
      currentRole: getCurrentShopRole(),
      activeDate: getActiveDate(),
      gateHours,
      gateTables,
      gateMenu,
            isLiveStreamActive: getLiveStreamActive(),
      lastUpdated: s01LastUpdated,
      isStale,
      s01ForceStale,
      isActionCenterCleared: s01ActionCenterCleared,
      actionCenterOverride: s01ActionCenterOverride
    };
  }

  function syncGatekeeper(gate, val) {
    const isReady = Boolean(val);
    if (gate === 'hours') gateHours = isReady;
    if (gate === 'tables') gateTables = isReady;
    if (gate === 'menu') gateMenu = isReady;
        try {
      localStorage.setItem('s01_gate_hours', gateHours);
      localStorage.setItem('s01_gate_tables', gateTables);
      localStorage.setItem('s01_gate_menu', gateMenu);
          } catch (e) {}
  }

  function setGatekeeper(gate, val) {
    syncGatekeeper(gate, val);
    render();
  }

  // Live SSE / WebSocket Subscription & Ticker Animation (CHK-SCR-S01-STAT-006)
  function getLiveStreamActive() {
    if (typeof LiveStreamEngine !== 'undefined' && typeof LiveStreamEngine.isAutoLive === 'function') {
      return LiveStreamEngine.isAutoLive();
    }
    return true;
  }

  function toggleLiveStream() {
    let active = true;
    if (typeof LiveStreamEngine !== 'undefined' && typeof LiveStreamEngine.toggleAutoLive === 'function') {
      active = LiveStreamEngine.toggleAutoLive();
    }
    if (typeof showToast === 'function') {
      showToast('info',
        active ? t("s01_live_stream_resumed") : t("s01_live_stream_paused"),
        active ? t("s01_live_stream_subscribed") : t("s01_live_stream_paused_desc"));
    }
    render();
  }

  async function showPublishingRequirementsUnmetAlert() {
    const missing = [];
    if (!gateHours) missing.push(t('sidebar_availability'));
    if (!gateTables) missing.push(t('sidebar_staff_tables'));
    if (!gateMenu) missing.push(t('sidebar_shop_info'));
    
    if (missing.length === 0) return false;

    await Components.alert({
      title: t('warning'),
      message: t('SHOP_PUBLISH_REQUIREMENTS_UNMET', { missing: missing.join(', ') }),
      type: 'warning'
    });
    return true;
  }

  async function startAcceptingBookings() {
    const role = getCurrentShopRole();

    if (shopStatus !== 'approved' || role !== 'shop_owner') {
      await Components.alert({
        title: t('warning'),
        message: role !== 'shop_owner'
          ? t("s01_owner_start_required")
          : t("s01_setup_status_required"),
        type: 'warning'
      });
      return;
    }

    if (await showPublishingRequirementsUnmetAlert()) return;

    const confirmed = await Components.confirm({
      title: t('confirm'),
      message: t('msg_confirm_shop_publish')
    });
    if (!confirmed) return;

    shopStatus = 'active';
    try {
      localStorage.setItem('s01_shop_status', 'active');
    } catch (e) {}

    if (typeof showToast === 'function') {
      showToast('success', t('s01_status_active'), t('s01_onboarding_title'));
    }

    render();
  }

  const startPublishing = startAcceptingBookings;

  function showBullMqSlotGenModal() {}
  function cancelBullMqSlotGen() {}
  function finishBullMqSlotGen() {}
  function showCelebratoryLaunchModal() {}
  function copyStorefrontUrl() {}
  function downloadStorefrontQr() {}
  function closeCelebrateModal() {}

  function changeShopStatus(status) {
    restoreEmptyBookingsScenario();
    shopStatus = status;
    try {
      localStorage.setItem('s01_shop_status', status);
    } catch (e) {}
    if (typeof showToast === 'function') {
      showToast('info', t('s01_status_changed'), `${t('s01_status_set_to')} ${t(`s01_status_${status}`)}.`);
    }
    render();
  }

  function simulateRealtimeBooking() {
    if (typeof LiveStreamEngine !== 'undefined' && LiveStreamEngine.triggerNewBooking) {
      LiveStreamEngine.triggerNewBooking();
    }
  }

  function simulatePendingBooking() {
    if (typeof LiveStreamEngine !== 'undefined' && LiveStreamEngine.triggerPendingBooking) {
      LiveStreamEngine.triggerPendingBooking();
    }
  }

  function simulateApprovePending() {
    if (typeof LiveStreamEngine !== 'undefined' && LiveStreamEngine.triggerApprovePending) {
      LiveStreamEngine.triggerApprovePending();
    }
  }

  function simulateGuestCallback() {
    // Guest callbacks abolished in BD v2.2 - redirect to simulatePendingBooking
    simulatePendingBooking();
  }

  function simulateQuickCheckIn() {
    if (typeof LiveStreamEngine !== 'undefined' && LiveStreamEngine.triggerCheckIn) {
      LiveStreamEngine.triggerCheckIn();
    }
  }

  function simulateTableCompletion() {
    if (typeof LiveStreamEngine !== 'undefined' && LiveStreamEngine.triggerTableCleared) {
      LiveStreamEngine.triggerTableCleared();
    }
  }

  function simulateCancellation() {
    if (typeof LiveStreamEngine !== 'undefined' && LiveStreamEngine.triggerCancellation) {
      LiveStreamEngine.triggerCancellation();
    }
  }

  // ============================================================
  // NATURAL RUSH WAVE SIMULATION (Unified through LiveStreamEngine)
  // Simulation runs globally in LiveStreamEngine across all screens.
  // ============================================================
  function toggleLiveSimulation() {
    if (typeof LiveStreamEngine !== 'undefined' && LiveStreamEngine.toggleAutoLive) {
      const active = LiveStreamEngine.toggleAutoLive();
      if (typeof showToast === 'function') {
        showToast(
          active ? 'success' : 'info',
          active ? t("s01_simulation_resumed") : t("s01_simulation_paused"),
          active ? t("s01_simulation_resumed_desc") : t("s01_simulation_paused_desc")
        );
      }
    }
    render();
  }

  function startLiveSimulationEngine() {
    if (typeof LiveStreamEngine !== 'undefined' && LiveStreamEngine.start) {
      LiveStreamEngine.start();
    }
  }

  // ============================================================
  // ACTION CENTER ZERO-STATE & TASK SIMULATION
  // Allows testing the empty / all-clear state vs urgent tasks
  // ============================================================
  function clearAllActionTasks() {
    if (emptyBookingsBackup === null) {
      restoreEmptyBookingsScenario();
    }
    s01ActionCenterCleared = true;
    s01ActionCenterOverride = {
      pendingActionCount: 0,
      syncConflictCount: 0,
      syncWaitCount: 0
    };

    // Resolve all urgent tasks in mock data
    (MockData.shopReservations || []).forEach(r => {
      if (r.is_conflict || r.status === 'sync_conflict') {
        r.is_conflict = false;
        r.status = 'confirmed';
        r.notes = 'Conflict resolved';
      }
      if (r.status === 'pending') {
        r.status = 'confirmed';
        r.guest_phone_verified_at = new Date().toISOString();
        r.attention_needed = false;
      }
    });

    try {
      localStorage.removeItem('s09_offline_queue');
    } catch (e) {}

    if (typeof MockData !== 'undefined' && typeof MockData.saveReservations === 'function') {
      MockData.saveReservations();
    }

    if (typeof showToast === 'function') {
      showToast(
        'success',
        t("s01_action_center_cleared"),
        t("s01_action_center_cleared_desc")
      );
    }
    render();
  }

  function restoreActionTasks(options = {}) {
    if (!options.preserveEmptyBookings) {
      restoreEmptyBookingsScenario();
    }
    s01ActionCenterCleared = false;
    s01ActionCenterOverride = {
      pendingActionCount: 4,
      syncConflictCount: 1,
      syncWaitCount: 0
    };
    const activeDate = getActiveDate();
    const todays = (MockData.shopReservations || []).filter(r => r.date === activeDate);

    // Re-create 4 pending approval items (BD v2.2 standard)
    let pendingCount = 0;
    for (let i = 0; i < todays.length && pendingCount < 4; i++) {
      const b = todays[i];
      if (b.status !== 'completed' && b.status !== 'cancelled' && b.status !== 'no_show') {
        b.status = 'pending';
        b.attention_needed = false;
        pendingCount++;
      }
    }

    // Re-create 1 sync conflict item
    if (todays.length > 5) {
      const conflictBooking = todays[5];
      conflictBooking.is_conflict = true;
      conflictBooking.status = 'pending';
      conflictBooking.table = 'T-07';
      conflictBooking.notes = 'Sync Conflict: Double booking detected during offline sync';
    }

    if (typeof MockData !== 'undefined' && typeof MockData.saveReservations === 'function') {
      MockData.saveReservations();
    }

    if (typeof showToast === 'function') {
      showToast(
        'info',
        t("s01_action_center_restored"),
        t("s01_action_center_restored_desc")
      );
    }
    render();
  }

  function enterEmptyBookingsScenario() {
    if (emptyBookingsBackup !== null || typeof MockData === 'undefined' || !Array.isArray(MockData.shopReservations)) {
      return;
    }

    emptyBookingsBackup = JSON.parse(JSON.stringify(MockData.shopReservations));
    emptyBookingsWasAutoLive = typeof LiveStreamEngine !== 'undefined' &&
      typeof LiveStreamEngine.isAutoLive === 'function' &&
      LiveStreamEngine.isAutoLive();

    restoreActionTasks({ preserveEmptyBookings: true });

    if (emptyBookingsWasAutoLive && typeof LiveStreamEngine.pause === 'function') {
      LiveStreamEngine.pause();
    }

    const activeDate = getActiveDate();
    const remainingReservations = MockData.shopReservations.filter((reservation) => reservation.date !== activeDate);
    MockData.shopReservations.splice(0, MockData.shopReservations.length, ...remainingReservations);
    if (typeof MockData.saveReservations === 'function') {
      MockData.saveReservations();
    }

    if (typeof showToast === 'function') {
      showToast('info', t('s01_toast_zero_today'), t('s01_toast_zero_today_desc'));
    }
    render();
  }

  function restoreEmptyBookingsScenario() {
    if (emptyBookingsBackup === null || typeof MockData === 'undefined' || !Array.isArray(MockData.shopReservations)) {
      return;
    }

    const restoredReservations = emptyBookingsBackup;
    const shouldResumeAutoLive = emptyBookingsWasAutoLive;
    emptyBookingsBackup = null;
    emptyBookingsWasAutoLive = false;
    MockData.shopReservations.splice(0, MockData.shopReservations.length, ...restoredReservations);
    if (typeof MockData.saveReservations === 'function') {
      MockData.saveReservations();
    }
    if (shouldResumeAutoLive && typeof LiveStreamEngine !== 'undefined' && typeof LiveStreamEngine.start === 'function') {
      LiveStreamEngine.start();
    }
  }

  function isActionCenterCleared() {
    return s01ActionCenterCleared;
  }

  async function runS01Checks() {
    const waitForRender = () => new Promise((resolve) => window.setTimeout(resolve, 0));
    const snapshot = {
      reservations: typeof MockData !== 'undefined' && Array.isArray(MockData.shopReservations)
        ? JSON.parse(JSON.stringify(MockData.shopReservations))
        : null,
      shopStatus,
      gateHours,
      gateTables,
      gateMenu,
      actionCenterCleared: s01ActionCenterCleared,
      actionCenterOverride: s01ActionCenterOverride,
      forceStale: s01ForceStale,
      language: typeof I18n !== 'undefined' && typeof I18n.getLang === 'function'
        ? I18n.getLang()
        : 'en',
      role: (() => {
        try {
          return localStorage.getItem('shop_user_role');
        } catch (e) {
          return null;
        }
      })(),
      authRole: typeof Router !== 'undefined' && Router.authState && Router.authState.shop
        ? Router.authState.shop.role
        : null,
      autoLive: typeof LiveStreamEngine !== 'undefined' &&
        typeof LiveStreamEngine.isAutoLive === 'function' &&
        LiveStreamEngine.isAutoLive()
    };
    let observedBookingLinkPath = null;
    let observedPublishingAlert = null;
    let observedPublishConfirmation = null;
    let observedCatalogMessages = null;
    const responsiveEvidence = {
      hasKpiGrid: false,
      kpiCardCount: 0,
      hasMobileLaunch: false
    };
    const checks = [
      {
        label: 'Dashboard baseline renders operational sections',
        apply: () => {
          restoreEmptyBookingsScenario();
          gateHours = true;
          gateTables = true;
          gateMenu = true;
          restoreActionTasks();
          changeShopStatus('active');
        },
        assert: () => Boolean(document.querySelector(`[aria-label="${I18n.t('s01_action_center')}"]`)) &&
          Boolean(document.querySelector('.s09-day-list-view')) &&
          Boolean(document.querySelector('.s01-action-card--warning')) &&
          Boolean(document.querySelector('.s01-action-card--error'))
      },
      {
        label: 'Action Center zero state shows resolved banner',
        apply: () => clearAllActionTasks(),
        assert: () => Boolean(document.querySelector('.s01-action-clear-banner')) &&
          !document.querySelector('.s01-action-card--warning') &&
          !document.querySelector('.s01-action-card--error')
      },
      {
        label: 'Empty bookings state shows booking-link CTA',
        apply: () => {
          restoreEmptyBookingsScenario();
          enterEmptyBookingsScenario();
        },
        assert: () => Boolean(document.querySelector('.s01-bookings-empty')) &&
          Array.from(document.querySelectorAll('.s01-bookings-empty button'))
            .some((button) => button.textContent.includes(I18n.t('s01_get_booking_link')))
      },
      {
        label: 'Booking-link CTA navigates to booking-link screen',
        apply: () => {
          observedBookingLinkPath = null;
          const originalNavigate = typeof Router !== 'undefined' ? Router.navigate : null;
          if (typeof Router !== 'undefined' && typeof originalNavigate === 'function') {
            Router.navigate = (path) => {
              observedBookingLinkPath = path;
            };
          }
          const button = Array.from(document.querySelectorAll('.s01-bookings-empty button'))
            .find((candidate) => candidate.textContent.includes(I18n.t('s01_get_booking_link')));
          if (button) button.click();
          if (typeof Router !== 'undefined' && typeof originalNavigate === 'function') {
            Router.navigate = originalNavigate;
          }
        },
        assert: () => observedBookingLinkPath === '/shop/booking-link'
      },
      {
        label: 'Publishing requirements unmet state explains all three gates',
        apply: async () => {
          restoreEmptyBookingsScenario();
          s01ActionCenterCleared = false;
          s01ActionCenterOverride = null;
          gateHours = false;
          gateTables = false;
          gateMenu = false;
          try {
            localStorage.setItem('s01_gate_hours', 'false');
            localStorage.setItem('s01_gate_tables', 'false');
            localStorage.setItem('s01_gate_menu', 'false');
          } catch (e) {}
          changeShopStatus('approved');
          const originalAlert = Components.alert;
          Components.alert = (options) => {
            observedPublishingAlert = options;
            return Promise.resolve();
          };
          try {
            await showPublishingRequirementsUnmetAlert();
          } finally {
            Components.alert = originalAlert;
          }
        },
        assert: () => Boolean(document.querySelector('.s01-onboarding-hub')) &&
          document.querySelectorAll('.s01-gate-card.is-pending').length === 3 &&
          Array.from(document.querySelectorAll('.s01-onboarding-hero button'))
            .some((button) => button.disabled && button.textContent.includes(I18n.t('s01_steps_remaining', { count: 3 }))) &&
          Boolean(observedPublishingAlert) &&
          observedPublishingAlert.type === 'warning' &&
          typeof observedPublishingAlert.message === 'string' &&
          observedPublishingAlert.message.length > 0
      },
      {
        label: 'S-01 message catalog resolves publication and suspension messages',
        apply: () => {
          const originalLang = snapshot.language;
          const catalog = {};
          ['en', 'mm', 'ja'].forEach((lang) => {
            I18n.setLang(lang);
            catalog[lang] = {
              unmet: I18n.t('SHOP_PUBLISH_REQUIREMENTS_UNMET', { missing: 'Business Hours, Tables, Public Menu' }),
              confirm: I18n.t('msg_confirm_shop_publish'),
              updated: I18n.t('msg_system_last_updated', { datetime: '10/15 10:32' }),
              suspended: I18n.t('msg_system_shop_suspended', { reason: 'Compliance review' })
            };
          });
          I18n.setLang(originalLang);
          observedCatalogMessages = catalog;
        },
        assert: () => ['en', 'mm', 'ja'].every((lang) => {
          const messages = observedCatalogMessages && observedCatalogMessages[lang];
          return messages &&
            Object.values(messages).every((message) =>
              typeof message === 'string' &&
              message.length > 0 &&
              !message.includes('SHOP_PUBLISH_REQUIREMENTS_UNMET') &&
              !message.includes('msg_confirm_shop_publish') &&
              !message.includes('msg_system_last_updated') &&
              !message.includes('msg_system_shop_suspended') &&
              !message.includes('{missing}') &&
              !message.includes('{datetime}') &&
              !message.includes('{reason}')
            );
        }) &&
          observedCatalogMessages.en.confirm.includes('online booking page') &&
          !observedCatalogMessages.en.confirm.includes('search results') &&
          observedCatalogMessages.mm.confirm.includes('အွန်လိုင်း') &&
          !observedCatalogMessages.mm.confirm.includes('ရှာဖွေမှုရလဒ်') &&
          observedCatalogMessages.ja.confirm.includes('オンライン予約ページ') &&
          !observedCatalogMessages.ja.confirm.includes('検索結果')
      },
      {
        label: 'Publish confirmation uses the direct-booking message',
        apply: async () => {
          changeUserRole('shop_owner');
          gateHours = true;
          gateTables = true;
          gateMenu = true;
          changeShopStatus('approved');
          const originalConfirm = Components.confirm;
          Components.confirm = (options) => {
            observedPublishConfirmation = options;
            return Promise.resolve(false);
          };
          try {
            await startAcceptingBookings();
          } finally {
            Components.confirm = originalConfirm;
          }
        },
        assert: () => Boolean(observedPublishConfirmation) &&
          observedPublishConfirmation.message === observedCatalogMessages.en.confirm
      },
      {
        label: 'All gatekeepers enable the owner launch action',
        apply: () => {
          gateHours = true;
          gateTables = true;
          gateMenu = true;
          s01ActionCenterCleared = false;
          s01ActionCenterOverride = null;
          try {
            localStorage.setItem('s01_gate_hours', 'true');
            localStorage.setItem('s01_gate_tables', 'true');
            localStorage.setItem('s01_gate_menu', 'true');
          } catch (e) {}
          changeShopStatus('approved');
        },
        assert: () => document.querySelectorAll('.s01-gate-card.is-completed').length === 3 &&
          Array.from(document.querySelectorAll('.s01-onboarding-hero button'))
            .some((button) => !button.disabled && button.textContent.includes(I18n.t('s01_start_accepting_bookings')))
      },
      {
        label: 'Suspended state shows the operational lock banner',
        apply: () => {
          restoreActionTasks();
          changeShopStatus('suspended');
        },
        assert: () => Boolean(document.querySelector('.s01-status-alert--suspended')) &&
          !document.querySelector('.s01-onboarding-hub')
      },
      {
        label: 'Closed state shows the termination banner',
        apply: () => changeShopStatus('closed'),
        assert: () => Boolean(document.querySelector('.s01-status-alert--closed'))
      },
      {
        label: 'Staff role cannot launch accepting bookings',
        apply: () => {
          gateHours = true;
          gateTables = true;
          gateMenu = true;
          changeShopStatus('approved');
          changeUserRole('shop_staff');
        },
        assert: () => Boolean(document.querySelector('.s01-onboarding-hub')) &&
          document.querySelector('.s01-onboarding-hub').textContent.includes(I18n.t('s01_only_owner'))
      },
      {
        label: 'Stale cache state shows refresh warning',
        apply: () => {
          restoreActionTasks();
          changeShopStatus('active');
          s01ForceStale = true;
          render();
        },
        assert: () => Boolean(document.querySelector('.s01-status-alert--stale')) &&
          Boolean(document.querySelector('#s01-freshness-btn'))
      },
      {
        label: 'Responsive dashboard structure exposes mobile and KPI layouts',
        apply: () => {
          changeUserRole('shop_owner');
          changeShopStatus('active');
          responsiveEvidence.hasKpiGrid = Boolean(document.querySelector('.s01-kpi-grid'));
          responsiveEvidence.kpiCardCount = document.querySelectorAll('.s01-kpi-card').length;
          gateHours = true;
          gateTables = true;
          gateMenu = true;
          changeShopStatus('approved');
          responsiveEvidence.hasMobileLaunch = Boolean(document.querySelector('.s01-mobile-sticky-launch'));
        },
        assert: () => responsiveEvidence.hasKpiGrid &&
          responsiveEvidence.kpiCardCount === 4 &&
          responsiveEvidence.hasMobileLaunch
      },
      {
        label: 'Incoming approval restoration reopens Action Center',
        apply: () => {
          changeUserRole('shop_owner');
          changeShopStatus('active');
          restoreActionTasks();
        },
        assert: () => Boolean(document.querySelector('.s01-action-card--warning')) &&
          Boolean(document.querySelector('.s01-action-card--error')) &&
          !document.querySelector('.s01-action-clear-banner')
      }
    ];

    s01TestResult.status = 'Running';
    s01TestResult.checks = [];
    if (typeof StateDock !== 'undefined') StateDock.refresh();

    try {
      for (const check of checks) {
        try {
          await check.apply();
          await waitForRender();
          s01TestResult.checks.push({ label: check.label, passed: Boolean(await check.assert()) });
        } catch (error) {
          s01TestResult.checks.push({ label: check.label, passed: false });
          console.error('[S01] UI check failed:', check.label, error);
        }
        if (typeof StateDock !== 'undefined') StateDock.refresh();
      }
      s01TestResult.status = s01TestResult.checks.every((check) => check.passed) ? 'Passed' : 'Failed';
    } finally {
      restoreEmptyBookingsScenario();
      if (snapshot.reservations && typeof MockData !== 'undefined' && Array.isArray(MockData.shopReservations)) {
        MockData.shopReservations.splice(0, MockData.shopReservations.length, ...snapshot.reservations);
        if (typeof MockData.saveReservations === 'function') MockData.saveReservations();
      }
      shopStatus = snapshot.shopStatus;
      gateHours = snapshot.gateHours;
      gateTables = snapshot.gateTables;
      gateMenu = snapshot.gateMenu;
      s01ActionCenterCleared = snapshot.actionCenterCleared;
      s01ActionCenterOverride = snapshot.actionCenterOverride;
      s01ForceStale = snapshot.forceStale;
      if (typeof I18n !== 'undefined' && typeof I18n.setLang === 'function') {
        I18n.setLang(snapshot.language);
      }
      try {
        localStorage.setItem('s01_shop_status', shopStatus);
        localStorage.setItem('s01_gate_hours', String(gateHours));
        localStorage.setItem('s01_gate_tables', String(gateTables));
        localStorage.setItem('s01_gate_menu', String(gateMenu));
        if (snapshot.role === null) {
          localStorage.removeItem('shop_user_role');
        } else {
          localStorage.setItem('shop_user_role', snapshot.role);
        }
      } catch (e) {}
      if (typeof Router !== 'undefined' && Router.authState && Router.authState.shop) {
        Router.authState.shop.role = snapshot.authRole;
      }
      if (typeof LiveStreamEngine !== 'undefined' && typeof LiveStreamEngine.isAutoLive === 'function') {
        const autoLive = LiveStreamEngine.isAutoLive();
        if (snapshot.autoLive && !autoLive && typeof LiveStreamEngine.start === 'function') LiveStreamEngine.start();
        if (!snapshot.autoLive && autoLive && typeof LiveStreamEngine.pause === 'function') LiveStreamEngine.pause();
      }
      render();
      if (typeof StateDock !== 'undefined') StateDock.refresh();
    }
  }

  function releaseActionCenterForUrgentBooking(booking) {
    if (!s01ActionCenterCleared || !booking) return false;

    const isUrgentBooking = booking.status === 'pending' ||
      booking.status === 'sync_conflict' ||
      booking.is_conflict === true;
    if (!isUrgentBooking) return false;

    s01ActionCenterCleared = false;
    s01ActionCenterOverride = null;
    return true;
  }

  // Module-scoped live state shared across method invocations
  let s01PreviousKpiMetrics = null;
  let s01PreviousActionMetrics = null;
  let s01PreviousBookingMap = new Map();
  let s01JustAddedBookingIds = new Set();
  let s01JustUpdatedBookingIds = new Set();
  let s01ActiveDeltas = {
    booking: null,
    checkin: null,
    pendingApproval: null,
    completed: null,
    pendingAction: null,
    syncConflict: null,
    syncWait: null
  };

  const S01_CONTRACT_USAGE_MODE_KEY = 's01_contract_usage_mode';

  function getS01ContractUsageState() {
    let mode = 'trial';
    try {
      mode = localStorage.getItem(S01_CONTRACT_USAGE_MODE_KEY) || 'trial';
    } catch (e) {}

    const scenarios = (typeof MockData !== 'undefined' && MockData.s01ContractUsageScenarios)
      ? MockData.s01ContractUsageScenarios
      : {};
    const scenarioKey = ['trial', 'trial_warning', 'starter', 'standard', 'unlimited', 'cancelled', 'trial_ended'].includes(mode) ? mode : 'trial';
    const scenario = scenarios[scenarioKey] || null;

    return {
      mode,
      scenarioKey,
      scenario,
      isLoading: mode === 'usage_loading',
      hasError: mode === 'usage_error',
      isStale: mode === 'usage_stale'
    };
  }

  function getS01DateOffset(dateString, offset) {
    const date = new Date(`${dateString}T12:00:00`);
    date.setDate(date.getDate() + offset);
    return date.toISOString().slice(0, 10);
  }

  function getS01TierAvailability(dateString, shopId) {
    const tables = typeof MockData !== 'undefined' && Array.isArray(MockData.tables) ? MockData.tables : [];
    const reservations = typeof MockData !== 'undefined' && Array.isArray(MockData.shopReservations) ? MockData.shopReservations : [];
    const tierDefinitions = [
      { key: 'two_tops', label: 's01_two_tops', matches: table => table.capacity === 2 },
      { key: 'four_tops', label: 's01_four_tops', matches: table => table.capacity === 4 },
      { key: 'six_tops', label: 's01_six_tops', matches: table => table.capacity === 6 },
      { key: 'private', label: 's01_private_seating', matches: table => table.type === 'VIP Room' || String(table.name).startsWith('VIP-') }
    ];
    const activeReservations = reservations.filter(reservation =>
      isS01ReservationForShop(reservation, shopId) &&
      reservation.date === dateString &&
      reservation.status !== 'cancelled' &&
      reservation.status !== 'no_show' &&
      reservation.table &&
      reservation.table !== 'Auto' &&
      reservation.table !== '—' &&
      reservation.table !== 'Unassigned'
    );

    return tierDefinitions.map(tier => {
      const tierTables = tables.filter(table => table.is_active !== false && tier.matches(table));
      const tableNames = new Set(tierTables.map(table => table.name));
      const total = tierTables.reduce((sum, table) => sum + (table.capacity || table.seats || 0), 0);
      const occupied = activeReservations
        .filter(reservation => tableNames.has(reservation.table))
        .reduce((sum, reservation) => sum + (reservation.guests || 0), 0);
      const remaining = Math.max(0, total - occupied);
      return {
        key: tier.key,
        label: tier.label,
        total,
        remaining,
        percentage: total > 0 ? Math.round((remaining / total) * 100) : 0
      };
    });
  }

  function isS01ReservationForShop(reservation, shopId) {
    const reservationShopId = reservation && (reservation.shopId ?? reservation.shop_id);
    return reservationShopId === undefined || reservationShopId === null ||
      String(reservationShopId) === String(shopId);
  }

  function requiresS01ManualApproval(reservation, shopAutoConfirm) {
    if (!reservation || reservation.status !== 'pending') return false;
    const isGuestReservation = reservation.is_guest === true ||
      (reservation.source === 'online' && !reservation.user_id);
    return shopAutoConfirm === false || isGuestReservation;
  }

  function renderDashboardView(eventDetail) {
    const lang = I18n.getLang();
    const t = (key, params) => (typeof I18n !== 'undefined' && I18n.t ? I18n.t(key, params) : key);
    const portalCfg = (typeof MockData !== 'undefined' && MockData.shopPortalConfig) ? MockData.shopPortalConfig : {};
    const shop = Router.getAuth() || portalCfg.fallbackShop || { name: '', id: 'r1' };
    const shopId = shop.id || shop.shop_id || 'r1';
    const shopAutoConfirm = shop.auto_confirm !== undefined ? shop.auto_confirm : true;

    // Process incoming live events
    if (eventDetail && eventDetail.type === 'received' && eventDetail.booking && eventDetail.booking.id) {
      if (typeof ScreenS01 !== 'undefined' && typeof ScreenS01.releaseActionCenterForUrgentBooking === 'function') {
        ScreenS01.releaseActionCenterForUrgentBooking(eventDetail.booking);
      }
      s01JustAddedBookingIds.add(eventDetail.booking.id);
      setTimeout(() => s01JustAddedBookingIds.delete(eventDetail.booking.id), 5000);
    } else if (eventDetail && eventDetail.type === 'updated' && eventDetail.booking && eventDetail.booking.id) {
      if (typeof ScreenS01 !== 'undefined' && typeof ScreenS01.releaseActionCenterForUrgentBooking === 'function') {
        ScreenS01.releaseActionCenterForUrgentBooking(eventDetail.booking);
      }
      s01JustUpdatedBookingIds.add(eventDetail.booking.id);
      setTimeout(() => s01JustUpdatedBookingIds.delete(eventDetail.booking.id), 2000);
    }

    // Offline simulation (S-09 network sandbox)
    let isOffline = false;
    let localQueue = [];
    try {
      isOffline = localStorage.getItem('s09_offline') === 'true';
      const raw = localStorage.getItem('pending_bookings');
      if (raw) localQueue = JSON.parse(raw);
    } catch (e) {
      localQueue = [];
    }
    if (!Array.isArray(localQueue)) localQueue = [];

    // --- Live state bridge from ScreenS01 closure (single source of truth) ---
    const ext = (typeof ScreenS01 !== 'undefined' && typeof ScreenS01.getRenderState === 'function')
      ? ScreenS01.getRenderState() : {};
    const shopStatus = ext.shopStatus || 'approved';
    const activeDate = ext.activeDate || ((typeof MockData !== 'undefined' && MockData.getBusinessDate) ? MockData.getBusinessDate() : '2026-07-20');
    const gateHours = ext.gateHours !== undefined ? ext.gateHours : true;
    const gateTables = ext.gateTables !== undefined ? ext.gateTables : true;
    const gateMenu = ext.gateMenu !== undefined ? ext.gateMenu : true;
    const gateStaff = ext.gateStaff !== undefined ? ext.gateStaff : true;
    const isLiveStreamActive = ext.isLiveStreamActive !== undefined ? ext.isLiveStreamActive : true;
    const actionCenterOverride = ext.actionCenterOverride || null;
    const lastUpdated = ext.lastUpdated || Date.now();
    const isStale = ext.isStale || false;

    const dObj = new Date(lastUpdated);
    const pad = (n) => String(n).padStart(2, '0');
    const formattedUpdated = `${pad(dObj.getMonth() + 1)}/${pad(dObj.getDate())} ${pad(dObj.getHours())}:${pad(dObj.getMinutes())}`;
    const lastUpdatedLabel = t('msg_system_last_updated', { datetime: formattedUpdated });

    // Pending sync queue & conflicts -> S-02
    const syncConflictCount = actionCenterOverride && actionCenterOverride.syncConflictCount !== undefined
      ? actionCenterOverride.syncConflictCount
      : MockData.shopReservations.filter(r =>
        isS01ReservationForShop(r, shopId) && (r.is_conflict || r.status === 'sync_conflict')
      ).length;
    const syncWaitCount = actionCenterOverride && actionCenterOverride.syncWaitCount !== undefined
      ? actionCenterOverride.syncWaitCount
      : localQueue.length;

    const allReservations = [...localQueue, ...MockData.shopReservations]
      .filter(reservation => isS01ReservationForShop(reservation, shopId));
    const todaysBookings = allReservations.filter(r => r.date === activeDate);

    // Dynamic diff check across all bookings for background ticks or external changes
    if (s01PreviousBookingMap.size > 0) {
      todaysBookings.forEach(b => {
        if (!s01PreviousBookingMap.has(b.id)) {
          s01JustAddedBookingIds.add(b.id);
          setTimeout(() => s01JustAddedBookingIds.delete(b.id), 5000);
        } else if (s01PreviousBookingMap.get(b.id) !== b.status) {
          s01JustUpdatedBookingIds.add(b.id);
          setTimeout(() => s01JustUpdatedBookingIds.delete(b.id), 2000);
        }
      });
    }
    s01PreviousBookingMap = new Map(todaysBookings.map(b => [b.id, b.status]));

    // --- 4 KPI metrics (§3.27, strictly supported data) ---
    const bookingCount = todaysBookings.length;
    const confirmedCount = todaysBookings.filter(r => r.status === 'confirmed').length;
    const checkedInCount = todaysBookings.filter(r => r.status === 'checked_in').length;
    const pendingApprovalCount = todaysBookings.filter(r => r.status === 'pending').length;
    const completedCount = todaysBookings.filter(r => r.status === 'completed').length;
    const cancelledCount = todaysBookings.filter(r => r.status === 'cancelled').length;
    const noShowCount = todaysBookings.filter(r => r.status === 'no_show').length;

    // --- Live Diff Tracking & Dynamic Delta Computation for Subtle Micro-Interactions (§3.27) ---
    const rawBookingDelta = s01PreviousKpiMetrics !== null ? (bookingCount - s01PreviousKpiMetrics.bookingCount) : 0;
    const rawCheckinDelta = s01PreviousKpiMetrics !== null ? (checkedInCount - s01PreviousKpiMetrics.checkedInCount) : 0;
    const rawPendingApprovalDelta = s01PreviousKpiMetrics !== null ? (pendingApprovalCount - s01PreviousKpiMetrics.pendingApprovalCount) : 0;
    const rawCompletedDelta = s01PreviousKpiMetrics !== null ? (completedCount - s01PreviousKpiMetrics.completedCount) : 0;

    const now = Date.now();
    if (rawBookingDelta !== 0) s01ActiveDeltas.booking = { val: rawBookingDelta, expires: now + 3000 };
    else if (s01ActiveDeltas.booking && s01ActiveDeltas.booking.expires <= now) s01ActiveDeltas.booking = null;

    if (rawCheckinDelta !== 0) s01ActiveDeltas.checkin = { val: rawCheckinDelta, expires: now + 3000 };
    else if (s01ActiveDeltas.checkin && s01ActiveDeltas.checkin.expires <= now) s01ActiveDeltas.checkin = null;

    if (rawPendingApprovalDelta !== 0) s01ActiveDeltas.pendingApproval = { val: rawPendingApprovalDelta, expires: now + 3000 };
    else if (s01ActiveDeltas.pendingApproval && s01ActiveDeltas.pendingApproval.expires <= now) s01ActiveDeltas.pendingApproval = null;

    if (rawCompletedDelta !== 0) s01ActiveDeltas.completed = { val: rawCompletedDelta, expires: now + 3000 };
    else if (s01ActiveDeltas.completed && s01ActiveDeltas.completed.expires <= now) s01ActiveDeltas.completed = null;

    const bookingDelta = s01ActiveDeltas.booking ? s01ActiveDeltas.booking.val : 0;
    const checkinDelta = s01ActiveDeltas.checkin ? s01ActiveDeltas.checkin.val : 0;
    const pendingApprovalDelta = s01ActiveDeltas.pendingApproval ? s01ActiveDeltas.pendingApproval.val : 0;
    const completedDelta = s01ActiveDeltas.completed ? s01ActiveDeltas.completed.val : 0;

    const isBookingChanged = rawBookingDelta !== 0;
    const isCheckinChanged = rawCheckinDelta !== 0;
    const isPendingApprovalChanged = rawPendingApprovalDelta !== 0;
    const isCompletedChanged = rawCompletedDelta !== 0;

    // --- Availability capacity metric (shop_schedules §3.27) ---
    const todayTierAvailability = getS01TierAvailability(activeDate, shopId);
    const totalCapacity = todayTierAvailability.reduce((sum, tier) => sum + tier.total, 0);
    const availableSeats = todayTierAvailability.reduce((sum, tier) => sum + tier.remaining, 0);
    const vacancyPercentage = totalCapacity > 0
      ? Math.round((availableSeats / totalCapacity) * 100)
      : 0;
    const occupancyPercentage = 100 - vacancyPercentage;
    const isFull = totalCapacity === 0 || availableSeats === 0;

    const tomorrowTierAvailability = getS01TierAvailability(getS01DateOffset(activeDate, 1), shopId);
    const tomorrowTotalCapacity = tomorrowTierAvailability.reduce((sum, tier) => sum + tier.total, 0);
    const tomorrowAvailableSeats = tomorrowTierAvailability.reduce((sum, tier) => sum + tier.remaining, 0);
    const tomorrowVacancy = tomorrowTotalCapacity > 0
      ? Math.round((tomorrowAvailableSeats / tomorrowTotalCapacity) * 100)
      : 0;
    const tomorrowOccupancy = 100 - tomorrowVacancy;
    const todayMeterFillClass = isFull ? 's01-meter-fill--error' : (occupancyPercentage > 80 ? 's01-meter-fill--warning' : 's01-meter-fill--success');
    const todayValClass = isFull ? 's01-gauge-val--error' : (occupancyPercentage > 80 ? 's01-gauge-val--warning' : 's01-gauge-val--success');

    // Cache current counts for subsequent live diff comparisons
    s01PreviousKpiMetrics = {
      bookingCount,
      checkedInCount,
      pendingApprovalCount,
      completedCount
    };

    // --- Urgent queue counts (§3.27 Action Center) ---
    const getOpStatus = (typeof ScreenS01 !== 'undefined' && ScreenS01.getOperationalStatus)
      ? ScreenS01.getOperationalStatus
      : (r => r.status);

    const pendingApprovalsList = todaysBookings.filter(r => r.status === 'pending');
    const syncConflictsList = todaysBookings.filter(r => getOpStatus(r) === 'sync_conflict');

    const pendingActionCount = actionCenterOverride && actionCenterOverride.pendingActionCount !== undefined
      ? actionCenterOverride.pendingActionCount
      : pendingApprovalsList.length;

    // Action Center Live Diff Tracking & Dynamic Delta Computation
    const rawPendingActionDelta = s01PreviousActionMetrics !== null ? (pendingActionCount - s01PreviousActionMetrics.pendingActionCount) : 0;
    const rawSyncConflictDelta = s01PreviousActionMetrics !== null ? (syncConflictCount - s01PreviousActionMetrics.syncConflictCount) : 0;
    const rawSyncWaitDelta = s01PreviousActionMetrics !== null ? (syncWaitCount - s01PreviousActionMetrics.syncWaitCount) : 0;

    if (rawPendingActionDelta !== 0) s01ActiveDeltas.pendingAction = { val: rawPendingActionDelta, expires: now + 3000 };
    else if (s01ActiveDeltas.pendingAction && s01ActiveDeltas.pendingAction.expires <= now) s01ActiveDeltas.pendingAction = null;

    if (rawSyncConflictDelta !== 0) s01ActiveDeltas.syncConflict = { val: rawSyncConflictDelta, expires: now + 3000 };
    else if (s01ActiveDeltas.syncConflict && s01ActiveDeltas.syncConflict.expires <= now) s01ActiveDeltas.syncConflict = null;

    if (rawSyncWaitDelta !== 0) s01ActiveDeltas.syncWait = { val: rawSyncWaitDelta, expires: now + 3000 };
    else if (s01ActiveDeltas.syncWait && s01ActiveDeltas.syncWait.expires <= now) s01ActiveDeltas.syncWait = null;

    const pendingActionDelta = s01ActiveDeltas.pendingAction ? s01ActiveDeltas.pendingAction.val : 0;
    const syncConflictDelta = s01ActiveDeltas.syncConflict ? s01ActiveDeltas.syncConflict.val : 0;
    const syncWaitDelta = s01ActiveDeltas.syncWait ? s01ActiveDeltas.syncWait.val : 0;

    const isPendingActionChanged = rawPendingActionDelta !== 0;
    const isSyncConflictChanged = rawSyncConflictDelta !== 0;
    const isSyncWaitChanged = rawSyncWaitDelta !== 0;

    // Cache current action metrics
    s01PreviousActionMetrics = {
      pendingActionCount,
      syncConflictCount,
      syncWaitCount
    };

    const currentRole = ext.currentRole || 'shop_owner';
    const isOwner = currentRole === 'shop_owner';
    const isSuspended = shopStatus === 'suspended';
    const isLockedAll = shopStatus === 'pending' || shopStatus === 'rejected' || shopStatus === 'closed';
    const canOperate = shopStatus === 'active' || shopStatus === 'approved' || shopStatus === 'suspended';
    const contractUsageState = getS01ContractUsageState();


    const contractScenario = contractUsageState.scenario;
    const contractUsage = contractScenario ? contractScenario.subscription_usage : null;
    const contractStatus = contractScenario && contractScenario.subscription
      ? contractScenario.subscription.status
      : null;
    const isTrialEnded = contractStatus === 'trial_ended';
    const isTrialWarning = contractStatus === 'trial' && contractUsage && (
      contractScenario.trial_warning === true ||
      (typeof contractUsage.trial_days_remaining === 'number' && contractUsage.trial_days_remaining <= 7) ||
      (contractUsage.trial_visit_limit && contractUsage.completed_count >= contractUsage.trial_visit_limit - 5)
    );
    const trialBannerHtml = isOwner && (isTrialWarning || isTrialEnded) ? `
      <section class="s01-trial-banner ${isTrialEnded ? 's01-trial-banner--ended' : 's01-trial-banner--warning'}" role="alert" aria-live="polite">
        <span class="s01-trial-banner__icon" aria-hidden="true">${Components.icon(isTrialEnded ? 'alertTriangle' : 'clock', 19)}</span>
        <div class="s01-trial-banner__body">
          <h2 class="s01-trial-banner__title">${t(isTrialEnded ? 's01_trial_ended_title' : 's01_trial_warning_title')}</h2>
          <p class="s01-trial-banner__desc">${t(isTrialEnded ? 's01_trial_ended_desc' : 's01_trial_warning_desc', { days: contractUsage ? contractUsage.trial_days_remaining : 0 })}</p>
          ${isTrialEnded ? `<p class="s01-trial-banner__contact"><strong>${t('s01_operations_contact')}:</strong> ${portalCfg.supportEmail || ''} / ${portalCfg.supportPhone || ''}</p>` : ''}
        </div>
      </section>
    ` : '';

    const statusLabel =
      shopStatus === 'active' ? t("s01_status_active") :
      shopStatus === 'approved' ? t("s01_status_approved") :
      shopStatus === 'suspended' ? t("s01_status_suspended") :
      shopStatus === 'closed' ? t("s01_status_closed") :
      shopStatus === 'pending' ? t("s01_status_pending") :
      shopStatus === 'remanded' ? t("s01_status_remanded") :
      t("s01_status_rejected");

    // =========================================================
    // 1. PAGE HEADER (Hero Header with Status, Date & Actions)
    // =========================================================
    const newResDisabled = isLockedAll || isSuspended ? 'disabled' : '';
    const statusChipClass =
      shopStatus === 'active' ? 's01-page-chip--status-active' :
      shopStatus === 'approved' ? 's01-page-chip--status-approved' :
      shopStatus === 'suspended' ? 's01-page-chip--status-suspended' : '';

    const headerHtml = `
      <header class="s01-page-header" role="banner">
        <div id="s01-sr-announcements" class="sr-only" role="status" aria-live="polite" aria-atomic="true"></div>
        <div class="s01-page-header__left">
          <h1 class="s01-page-header__title">
            <span>${t("sidebar_dashboard")}</span>
          </h1>
          <div class="s01-freshness ${isStale ? 's01-freshness--stale' : ''}" id="s01-freshness-bar" role="status" aria-live="polite" title="${isStale ? t("s01_data_stale") : t("s01_data_fresh")}">
            <span class="s01-freshness__beacon" aria-hidden="true">
              <span class="s01-freshness__beacon-ping"></span>
            </span>
            <span class="s01-freshness__text">
              <span class="s01-freshness__tag">${isStale ? t("s01_data_stale") : t("s01_data_fresh")}</span>
              <span class="s01-freshness__dot" aria-hidden="true">•</span>
              <span class="s01-freshness__time">${formattedUpdated}</span>
            </span>
            <button type="button" class="s01-freshness__btn" id="s01-freshness-btn" onclick="ScreenS01.refreshDashboardData()" title="${t("s01_quick_refresh")}" aria-label="${t("s01_quick_refresh")}">
              ${Components.icon('refresh', 13)}
            </button>
          </div>
        </div>
        <div class="s01-page-header__actions">
          <button type="button" class="btn btn-primary s01-walkin-header-btn"
                  ${(isLockedAll || isSuspended) ? 'disabled title="' + t('s01_settings_locked') + '"' : ''}
                  onclick="ScreenS01.openQuickWalkInModal()"
                  style="display:inline-flex; align-items:center; gap:8px; font-weight:700; min-height:40px; padding:0 16px;">
            ${Components.icon('userCheck', 16)}
            <span>${t("s01_quick_walkin")}</span>
          </button>
        </div>
      </header>
    `;

    // =========================================================
    // 2. ONBOARDING COMMAND CENTER & STATUS ALERTS
    // =========================================================
    let statusAlertHtml = '';
    let onboardingHubHtml = '';

    if (shopStatus === 'approved') {
      const allGatesPassed = gateHours && gateTables && gateMenu;
      const pendingGateCount = (!gateHours ? 1 : 0) + (!gateTables ? 1 : 0) + (!gateMenu ? 1 : 0);

      onboardingHubHtml = `
        <section class="card s01-onboarding-hub" style="margin-bottom:24px; padding:20px 24px; border:1px solid var(--color-outline-variant); border-radius:var(--radius-lg, 12px); background:var(--color-surface-container-lowest);" aria-labelledby="s01-setup-guide-heading">
          <div style="display:flex; justify-content:space-between; align-items:flex-start; flex-wrap:wrap; gap:16px; margin-bottom:16px; border-bottom:1px solid var(--color-outline-variant); padding-bottom:16px;">
            <div>
              <div class="s01-onboarding-eyebrow">
                ${Components.icon('sparkles', 14)}
                <span>${t("s01_onboarding_phase")}</span>
              </div>
              <h2 id="s01-setup-guide-heading" class="s01-onboarding-title">
                ${t("s01_onboarding_title")}
              </h2>
              <p class="s01-onboarding-subtitle">
                ${t("s01_onboarding_subtitle")}
              </p>
            </div>
            <div class="s01-onboarding-hero">
              ${isOwner ? `
                <button type="button" class="btn btn-primary s01-start-accepting-btn" onclick="ScreenS01.startAcceptingBookings()" ${!allGatesPassed ? 'disabled' : ''} style="gap:8px; font-weight:700; min-height:44px;">
                  ${Components.icon(allGatesPassed ? 'sparkles' : 'lock', 16)} <span>${allGatesPassed ? t("s01_start_accepting_bookings") : t("s01_steps_remaining", { count: pendingGateCount })}</span>
                </button>
              ` : `
                <span class="badge badge--neutral" style="gap:4px; padding:8px 12px;">${Components.icon('shield', 14)} ${t("s01_only_owner")}</span>
              `}
            </div>
          </div>

          <div class="s01-gate-grid" style="display:grid; grid-template-columns:repeat(auto-fit, minmax(260px, 1fr)); gap:12px;">
            <!-- Gate 1: Business Hours (S-05) -->
            <div class="s01-gate-card ${gateHours ? 'is-completed' : 'is-pending'}" style="padding:14px; border:1px solid var(--color-outline-variant); border-radius:var(--radius-md, 8px); display:flex; gap:12px; align-items:flex-start;">
              <div class="s01-gate-icon-wrapper">
                ${Components.icon(gateHours ? 'checkCircle' : 'clock', 20)}
              </div>
              <div style="flex:1;">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">
                  <strong class="s01-gate-title" style="font-size:13px;">${t("s01_gate_hours")}</strong>
                  <span class="badge ${gateHours ? 'badge--success' : 'badge--warning'}" style="font-size:10px;">${gateHours ? t("s01_configured") : t("pending")}</span>
                </div>
                <p class="s01-gate-desc" style="font-size:12px; margin:0 0 8px 0; line-height:1.55;">${t("s01_gate_hours_desc")}</p>
                <button type="button" class="btn btn-xs ${gateHours ? 'btn-outline' : 'btn-primary'}" onclick="Router.navigate('/shop/availability')">
                  ${gateHours ? t("s01_edit") : t("s01_set_business_hours")} →
                </button>
              </div>
            </div>

            <!-- Gate 2: Table Layout (S-06) -->
            <div class="s01-gate-card ${gateTables ? 'is-completed' : 'is-pending'}" style="padding:14px; border:1px solid var(--color-outline-variant); border-radius:var(--radius-md, 8px); display:flex; gap:12px; align-items:flex-start;">
              <div class="s01-gate-icon-wrapper">
                ${Components.icon(gateTables ? 'checkCircle' : 'grid', 20)}
              </div>
              <div style="flex:1;">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">
                  <strong class="s01-gate-title" style="font-size:13px;">${t("s01_gate_tables")}</strong>
                  <span class="badge ${gateTables ? 'badge--success' : 'badge--warning'}" style="font-size:10px;">${gateTables ? t("s01_tables_registered") : t("pending")}</span>
                </div>
                <p class="s01-gate-desc" style="font-size:12px; margin:0 0 8px 0; line-height:1.55;">${t("s01_gate_tables_desc")}</p>
                <button type="button" class="btn btn-xs ${gateTables ? 'btn-outline' : 'btn-primary'}" onclick="Router.navigate('/shop/tables')">
                  ${gateTables ? t("s01_edit") : t("s01_register_tables")} →
                </button>
              </div>
            </div>

            <!-- Gate 3: Public Menu (S-07) -->
            <div class="s01-gate-card ${gateMenu ? 'is-completed' : 'is-pending'}" style="padding:14px; border:1px solid var(--color-outline-variant); border-radius:var(--radius-md, 8px); display:flex; gap:12px; align-items:flex-start;">
              <div class="s01-gate-icon-wrapper">
                ${Components.icon(gateMenu ? 'checkCircle' : 'bookOpen', 20)}
              </div>
              <div style="flex:1;">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">
                  <strong class="s01-gate-title" style="font-size:13px;">${t("s01_gate_menus")}</strong>
                  <span class="badge ${gateMenu ? 'badge--success' : 'badge--warning'}" style="font-size:10px;">${gateMenu ? t("s01_menu_ready") : t("pending")}</span>
                </div>
                <p class="s01-gate-desc" style="font-size:12px; margin:0 0 8px 0; line-height:1.55;">${t("s01_gate_menus_desc")}</p>
                <button type="button" class="btn btn-xs ${gateMenu ? 'btn-outline' : 'btn-primary'}" onclick="Router.navigate('/shop/shop-info?tab=menus')">
                  ${gateMenu ? t("s01_edit") : t("s01_add_menu_item")} →
                </button>
              </div>
            </div>

            <!-- Recommended Item: Cover Photo & Phone -->
            <div class="s01-gate-card is-booster" style="padding:14px; border:1px solid var(--color-outline-variant); border-radius:var(--radius-md, 8px); display:flex; gap:12px; align-items:flex-start;">
              <div class="s01-gate-icon-wrapper">
                ${Components.icon('image', 20)}
              </div>
              <div style="flex:1;">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">
                  <strong class="s01-gate-title" style="font-size:13px;">${t("s01_booster_cover")}</strong>
                  <span class="badge badge--info" style="font-size:10px;">${t("s01_onboarding_tier2_badge")}</span>
                </div>
                <p class="s01-gate-desc" style="font-size:12px; margin:0 0 8px 0; line-height:1.55;">${t("s01_booster_cover_desc")}</p>
                <button type="button" class="btn btn-xs btn-outline" onclick="Router.navigate('/shop/shop-info')">
                  ${t("s01_upload_cover")} →
                </button>
              </div>
            </div>
          </div>
          <div class="s01-mobile-sticky-launch">
            ${isOwner ? `
              <button type="button" class="btn btn-primary" onclick="ScreenS01.startAcceptingBookings()" ${!allGatesPassed ? 'disabled' : ''} style="width:100%; min-height:44px; font-weight:700;">
                ${Components.icon(allGatesPassed ? 'sparkles' : 'lock', 16)} <span>${allGatesPassed ? t("s01_start_accepting_bookings") : t("s01_steps_remaining", { count: pendingGateCount })}</span>
              </button>
            ` : ''}
          </div>
        </section>
      `;
    } else if (shopStatus === 'suspended') {
      statusAlertHtml = `
        <div class="s01-status-alert s01-status-alert--suspended card" role="alert">
          <div style="display:flex; align-items:flex-start; gap:12px;">
            <span class="s01-alert-icon--error">${Components.icon('slash', 22)}</span>
            <div style="flex:1;">
              <h2 class="s01-alert-title">${t("s01_suspension_title")}</h2>
              <p class="s01-alert-desc">${t('msg_system_shop_suspended', { reason: t('s01_suspension_reason') })}<br><strong>${t('s01_suspension_date')}:</strong> ${portalCfg.defaultSuspensionDate || ''}<br><strong>${t('s01_resume_procedure')}:</strong> ${t('s01_resume_procedure_desc')}<br><strong>${t('s01_operations_contact')}:</strong> ${portalCfg.supportEmail || ''} / ${portalCfg.supportPhone || ''}</p>
              <div style="display:flex; gap:10px;">
                <button type="button" class="btn btn-sm btn-outline" onclick="Router.navigate('/shop/ledger')">${t("sidebar_booking_ledger")}</button>
              </div>
            </div>
          </div>
        </div>`;
    } else if (shopStatus === 'closed') {
      statusAlertHtml = `
        <div class="s01-status-alert s01-status-alert--closed card" role="alert">
          <div style="display:flex; align-items:center; gap:12px;">
            <span class="s01-alert-icon--neutral">${Components.icon('lock', 22)}</span>
            <div>
              <h2 class="s01-alert-title">${t("s01_closed_title")}</h2>
              <p class="s01-alert-desc" style="margin:0;">${t("s01_closed_desc")}</p>
            </div>
          </div>
        </div>`;
    } else if (shopStatus === 'pending') {
      statusAlertHtml = `
        <div class="s01-status-alert s01-status-alert--pending card" role="alert">
          <div style="display:flex; align-items:center; gap:12px;">
            <span class="s01-alert-icon--warning">${Components.icon('clock', 22)}</span>
            <div>
              <h2 class="s01-alert-title">${t("s01_pending_title")}</h2>
              <p class="s01-alert-desc" style="margin:0;">${t("s01_pending_desc")}</p>
            </div>
          </div>
        </div>`;
    } else if (shopStatus === 'remanded') {
      statusAlertHtml = `
        <div class="s01-status-alert s01-status-alert--remanded card" role="alert">
          <div style="display:flex; align-items:flex-start; gap:12px;">
            <span class="s01-alert-icon--error">${Components.icon('alertTriangle', 22)}</span>
            <div>
              <h2 class="s01-alert-title">${t("s01_remanded_title")}</h2>
              <p class="s01-alert-desc">${t("s01_remanded_desc")}</p>
              <button type="button" class="btn btn-sm btn-primary" onclick="Router.navigate('/shop/application?mode=revise')">
                ${Components.icon('edit', 16)} <span>${t("s01_revise_application")} →</span>
              </button>
            </div>
          </div>
        </div>`;
    } else if (shopStatus === 'rejected') {
      statusAlertHtml = `
        <div class="s01-status-alert s01-status-alert--rejected card" role="alert">
          <div style="display:flex; align-items:flex-start; gap:12px;">
            <span class="s01-alert-icon--error">${Components.icon('alertTriangle', 22)}</span>
            <div>
              <h2 class="s01-alert-title">${t("s01_rejected_title")}</h2>
              <p class="s01-alert-desc">${t("s01_rejected_desc")}</p>
              <button type="button" class="btn btn-sm btn-primary" onclick="Router.navigate('/shop/application')">${t("s01_review_resubmit")}</button>
            </div>
          </div>
        </div>`;
    }

    const offlineAlertHtml = isOffline ? `
      <div class="s01-status-alert s01-status-alert--offline card" role="alert">
        <div style="display:flex; align-items:center; gap:10px;">
          <span class="s01-alert-icon--warning">${Components.icon('refresh', 20)}</span>
          <div>
            <h2 class="s01-alert-title" style="margin:0;">${t("s01_offline_title")}</h2>
            <p class="s01-alert-desc" style="margin:2px 0 0;">${t('offline_banner_text')}</p>
          </div>
        </div>
        <span class="badge badge--warning">${t("s01_offline_cached")}</span>
      </div>` : '';

    const staleAlertHtml = (!isOffline && isStale) ? `
      <div class="s01-status-alert s01-status-alert--stale card" role="alert">
        <div style="display:flex; align-items:center; gap:10px;">
          <span class="s01-alert-icon--warning">${Components.icon('clock', 20)}</span>
          <div>
            <h2 class="s01-alert-title" style="margin:0;">${t("s01_stale_title")}</h2>
            <p class="s01-alert-desc" style="margin:2px 0 0;">${t('msg_system_cache_stale', { datetime: formattedUpdated })}</p>
          </div>
        </div>
        <button type="button" class="btn btn-sm btn-outline" onclick="ScreenS01.refreshDashboardData()" style="flex-shrink:0;">
          ${Components.icon('refresh', 14)} <span>${t("s01_quick_refresh")}</span>
        </button>
      </div>` : '';

    // =========================================================
    // 3. ACTION REQUIRED CENTER (§3.27 Action Required)
    // =========================================================
    let actionCenterHtml = '';
    const isActionCenterCleared = (ext && ext.isActionCenterCleared) ||
      (typeof ScreenS01 !== 'undefined' && ScreenS01.isActionCenterCleared && ScreenS01.isActionCenterCleared());

    if (canOperate) {
      const urgentTotal = isActionCenterCleared
        ? 0
        : (pendingActionCount + syncConflictCount + syncWaitCount);
      const actionCards = [];

      // 1. Pending Approvals (Visible only when unresolved items exist)
      if (pendingActionCount > 0) {
        actionCards.push(`
          <div class="s01-action-card s01-action-card--warning ${isPendingActionChanged ? 's01-action-card--just-updated' : ''}" role="button" tabindex="0"
               onclick="Router.navigate('/shop/ledger?range=day&date=' + encodeURIComponent('${activeDate}') + '&shift=all&status=pending')"
               onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();this.click();}"
               title="${t("s01_pending_approvals")}: ${pendingActionCount}">
            <div class="s01-action-card__info">
              <div class="s01-action-card__value-row">
                <span class="s01-action-card__value">${pendingActionCount}</span>
                <span class="s01-action-card__label">${t("s01_pending_approvals")}</span>
                <span class="badge badge--warning" style="font-size:10px; font-weight:700; text-transform:uppercase; padding:1px 6px;">${t('s01_priority_high')}</span>
              </div>
              <span class="s01-action-card__hint">${t('s01_pending_hint', { count: pendingActionCount })}</span>
            </div>
            <span class="s01-action-card__cta" aria-hidden="true">
              <span>${t("s01_review_approvals")}</span>
              ${Components.icon('arrowRight', 14)}
            </span>
          </div>
        `);
      }

      // 2. Sync Conflicts (Visible only when conflicts exist)
      if (syncConflictCount > 0) {
        actionCards.push(`
          <div class="s01-action-card s01-action-card--error ${isSyncConflictChanged ? 's01-action-card--just-updated' : ''}" role="button" tabindex="0"
               onclick="Router.navigate('/shop/ledger?range=day&date=' + encodeURIComponent('${activeDate}') + '&shift=all&filter=conflict')"
               onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();this.click();}"
               title="${t("s01_sync_conflicts")}: ${syncConflictCount}">
            <div class="s01-action-card__info">
              <div class="s01-action-card__value-row">
                <span class="s01-action-card__value">${syncConflictCount}</span>
                <span class="s01-action-card__label">${t("s01_sync_conflicts")}</span>
                <span class="badge badge--error" style="font-size:10px; font-weight:700; text-transform:uppercase; padding:1px 6px;">${t('s01_priority_urgent')}</span>
              </div>
              <span class="s01-action-card__hint">${t("s01_sync_hint")}</span>
            </div>
            <span class="s01-action-card__cta" aria-hidden="true">
              <span>${t("s01_resolve_conflicts")}</span>
              ${Components.icon('arrowRight', 14)}
            </span>
          </div>
        `);
      }

      // 3. Offline Queue (Visible only when offline queued bookings exist)
      if (syncWaitCount > 0) {
        actionCards.push(`
          <div class="s01-action-card s01-action-card--info ${isSyncWaitChanged ? 's01-action-card--just-updated' : ''}" role="button" tabindex="0"
               onclick="Router.navigate('/shop/ledger?range=day&date=' + encodeURIComponent('${activeDate}') + '&shift=all&filter=offline')"
               onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();this.click();}"
               title="${t("s01_offline_queue")}: ${syncWaitCount}">
            <div class="s01-action-card__info">
              <div class="s01-action-card__value-row">
                <span class="s01-action-card__value">${syncWaitCount}</span>
                <span class="s01-action-card__label">${t("s01_offline_queue")}</span>
                <span class="badge badge--info" style="font-size:10px; font-weight:700; text-transform:uppercase; padding:1px 6px;">${t('s01_priority_info')}</span>
              </div>
              <span class="s01-action-card__hint">${t('s01_sync_wait_hint', { count: syncWaitCount })}</span>
            </div>
            <span class="s01-action-card__cta" aria-hidden="true">
              <span>${t("s01_sync_queue")}</span>
              ${Components.icon('arrowRight', 14)}
            </span>
          </div>
        `);
      }

      if (urgentTotal === 0) {
        actionCenterHtml = `
          <section class="s01-action-center s01-action-center--empty" aria-label="${t("s01_action_center")}">
            <div class="s01-section-header">
              <h2 class="s01-section-title">
                <span>${t("s01_action_center")}</span>
              </h2>
              <span class="badge badge--success" style="font-weight:700;">${t("s01_all_tasks_resolved")}</span>
            </div>
            <div class="s01-action-clear-banner" style="padding:10px 12px; margin-bottom:0;">
              <div class="s01-action-clear-banner__left" style="gap:8px;">
                <span class="s01-action-clear-banner__icon">${Components.icon('checkCircle', 14)}</span>
                <div>
                  <p class="s01-action-clear-banner__desc" style="margin:0; font-size:11.5px;">${t("s01_all_tasks_desc")}</p>
                </div>
              </div>
            </div>
            <button id="s01-test-clear-action-center" type="button" aria-hidden="true" tabindex="-1" style="opacity:0;position:absolute;width:1px;height:1px;pointer-events:none;" onclick="ScreenS01.clearAllActionTasks()"></button>
          </section>`;
      } else {
        actionCenterHtml = `
          <section class="s01-action-center" aria-label="${t("s01_action_center")}">
            <div class="s01-section-header" style="cursor:pointer;" onclick="Router.navigate('/shop/ledger?range=day&date=' + encodeURIComponent('${activeDate}') + '&shift=all&status=attention_required')" title="${t('attention_required')} (${urgentTotal})" role="button" tabindex="0" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();this.click();}">
              <h2 class="s01-section-title">
                <span>${t("s01_action_center")}</span>
              </h2>
              <span class="badge badge--error" style="font-weight:700;">${urgentTotal} ${t(urgentTotal === 1 ? "s01_pending_task_singular" : "s01_pending_tasks")}</span>
            </div>
            <div class="s01-action-grid">${actionCards.join('')}</div>
            <button id="s01-test-clear-action-center" type="button" aria-hidden="true" tabindex="-1" style="opacity:0;position:absolute;width:1px;height:1px;pointer-events:none;" onclick="ScreenS01.clearAllActionTasks()"></button>
          </section>`;
      }
    }

    // =========================================================
    // 4. TOP BENTO METRIC STRIP (4 KPIs + Integrated Availability §3.27)
    // =========================================================
    let metricsHtml = '';
    if (shopStatus === 'active' || shopStatus === 'approved') {
      metricsHtml = `
        <section class="s01-metrics-section s01-bento-section" aria-labelledby="s01-metrics-title">
          <div class="s01-section-header">
            <h2 id="s01-metrics-title" class="s01-section-title">
              <span>${t("s01_todays_metrics")}</span>
            </h2>
          </div>
          <div class="s01-bento-grid s01-kpi-grid">
            <!-- 1. Today's Bookings KPI Card -->
            <div class="s01-kpi-card s01-bento-kpi s01-kpi-card--primary ${isBookingChanged ? 's01-kpi-card--just-updated' : ''}"
              title="${t("s01_todays_bookings")}">
              <div class="s01-kpi-card__info">
                <span class="s01-kpi-card__label">${t("s01_todays_bookings")}</span>
                <div class="s01-kpi-card__val-row">
                  <span class="s01-kpi-card__value ${bookingCount === 0 ? 's01-kpi-card__value--zero' : ''}">${bookingCount}</span>
                  ${bookingDelta !== 0 ? `<span class="s01-kpi-delta-float">${bookingDelta > 0 ? '+' : ''}${bookingDelta}</span>` : ''}
                </div>
                <span class="s01-kpi-card__sublabel">${t("s01_kpi_sub_bookings", { confirmed: confirmedCount })}</span>
              </div>
            </div>

            <!-- 2. Checked-in KPI Card -->
            <div class="s01-kpi-card s01-bento-kpi s01-kpi-card--success ${isCheckinChanged ? 's01-kpi-card--just-updated' : ''}"
              title="${t("s01_checked_in_metric")}">
              <div class="s01-kpi-card__info">
                <span class="s01-kpi-card__label">${t("s01_checked_in_metric")}</span>
                <div class="s01-kpi-card__val-row">
                  <span class="s01-kpi-card__value ${checkedInCount === 0 ? 's01-kpi-card__value--zero' : ''}">${checkedInCount}</span>
                  ${checkinDelta !== 0 ? `<span class="s01-kpi-delta-float">${checkinDelta > 0 ? '+' : ''}${checkinDelta}</span>` : ''}
                </div>
                <span class="s01-kpi-card__sublabel">${t("s01_kpi_sub_checked_in")}</span>
              </div>
            </div>

            <!-- 3. Pending Approval KPI Card -->
            <div class="s01-kpi-card s01-bento-kpi s01-kpi-card--warning ${isPendingApprovalChanged ? 's01-kpi-card--just-updated' : ''}"
              title="${t("s01_pending_approval_metric")}">
              <div class="s01-kpi-card__info">
                <span class="s01-kpi-card__label">${t("s01_pending_approval_metric")}</span>
                <div class="s01-kpi-card__val-row">
                  <span class="s01-kpi-card__value ${pendingApprovalCount === 0 ? 's01-kpi-card__value--zero' : ''}">${pendingApprovalCount}</span>
                  ${pendingApprovalDelta !== 0 ? `<span class="s01-kpi-delta-float">${pendingApprovalDelta > 0 ? '+' : ''}${pendingApprovalDelta}</span>` : ''}
                </div>
                <span class="s01-kpi-card__sublabel">${t("s01_kpi_sub_pending")}</span>
              </div>
            </div>

            <!-- 4. Completed KPI Card -->
            <div class="s01-kpi-card s01-bento-kpi s01-kpi-card--secondary ${isCompletedChanged ? 's01-kpi-card--just-updated' : ''}"
              title="${t("s01_completed_metric")}">
              <div class="s01-kpi-card__info">
                <span class="s01-kpi-card__label">${t("s01_completed_metric")}</span>
                <div class="s01-kpi-card__val-row">
                  <span class="s01-kpi-card__value ${completedCount === 0 ? 's01-kpi-card__value--zero' : ''}">${completedCount}</span>
                  ${completedDelta !== 0 ? `<span class="s01-kpi-delta-float">${completedDelta > 0 ? '+' : ''}${completedDelta}</span>` : ''}
                </div>
                <span class="s01-kpi-card__sublabel">${t("s01_kpi_sub_completed", { cancelled: cancelledCount, noShow: noShowCount })}</span>
              </div>
            </div>
          </div>
        </section>`;
    }

    // =========================================================
    // 4.5. OWNER CONTRACT & USAGE SNAPSHOT (§3.27)
    // =========================================================
    let contractUsageHtml = '';
    if (isOwner) {
      const contract = contractUsageState.scenario;
      const usage = contract ? contract.subscription_usage : null;
      const plan = contract ? contract.shop_plan : null;
      const billing = contract ? contract.billing_settings : null;

      if (contractUsageState.isLoading) {
        contractUsageHtml = `
          <section class="s01-contract-container" aria-labelledby="s01-contract-title">
            <div class="s01-section-header" style="margin-bottom:8px;">
              <h2 id="s01-contract-title" class="s01-section-title" style="margin:0;">
                <span>${t('s01_contract_usage_title')}</span>
              </h2>
            </div>
            <div class="s01-contract-card card s01-contract-card--loading" aria-busy="true">
              <div class="s01-contract-skeleton" aria-label="${t('s01_contract_loading')}">
                <span></span><span></span><span></span>
              </div>
            </div>
          </section>`;
      } else if (contractUsageState.hasError || !contract || !usage || !plan || !billing) {
        contractUsageHtml = `
          <section class="s01-contract-container" aria-labelledby="s01-contract-title">
            <div class="s01-section-header" style="margin-bottom:8px;">
              <h2 id="s01-contract-title" class="s01-section-title" style="margin:0;">
                <span>${t('s01_contract_usage_title')}</span>
              </h2>
            </div>
            <div class="s01-contract-card card s01-contract-card--error" role="alert">
              <div class="s01-contract-state">
                <span class="s01-contract-state__icon">${Components.icon('alertCircle', 20)}</span>
                <div>
                  <strong>${t('s01_contract_unavailable')}</strong>
                  <p>${t('s01_contract_retry_desc')}</p>
                </div>
                <button type="button" class="btn btn-sm btn-outline" onclick="ScreenS01.retryContractUsage()">
                  ${Components.icon('refresh', 14)} <span>${t('s01_contract_retry')}</span>
                </button>
              </div>
            </div>
          </section>`;
      } else {
        const usageCount = (usage.completed_count || 0) + (usage.checked_in_count || 0);
        const quotaLabel = plan.monthly_reservation_quota === null
          ? t('s01_contract_unlimited')
          : plan.monthly_reservation_quota;
        const planCode = contract.subscription.status === 'trial_ended' ? 'trial_ended' : (contract.subscription.status === 'cancelled' ? 'cancelled' : (plan.code === 'unlimited' ? 'standard' : plan.code));
        const statusLabel = planCode === 'trial_ended'
          ? t('s01_contract_trial_ended')
          : planCode === 'cancelled'
            ? `${plan.name} (${t('s01_contract_cancelled')})`
            : (plan.name === 'Unlimited' ? t('s01_plan_standard') : plan.name);

        // BD §3.27 L1361 (2026-10-25 No.81): 利用できる期間
        // トライアル中: 「〈trial_ends_on〉まで無料」
        // 有料契約(継続中): 「継続中 (毎月自動で続きます)」
        // 解約を受け付けた契約: 「〈ended_on〉まで利用できます」
        let periodLabel = '';
        if (contract.subscription.status === 'trial') {
          const trialEndsDate = contract.subscription.trial_ends_on || '2026-08-30';
          periodLabel = t('s01_contract_period_trial', { date: trialEndsDate });
        } else if (contract.subscription.status === 'cancelled' || contract.subscription.ended_on) {
          const endedDate = contract.subscription.ended_on || '2026-08-31';
          periodLabel = t('s01_contract_period_ended', { date: endedDate });
        } else if (contract.subscription.status === 'active') {
          periodLabel = t('s01_contract_period_active');
        }

        const detailsHtml = planCode === 'trial'
          ? `
            <div class="s01-contract-stat">
              <span class="s01-contract-stat__label">${t('s01_contract_remaining')}</span>
              <strong>${usage.trial_days_remaining} ${t('days')}</strong>
            </div>
            <div class="s01-contract-stat">
              <span class="s01-contract-stat__label">${t('s01_contract_visits')}</span>
              <strong>${plan.monthly_reservation_quota ? `${usageCount} / ${quotaLabel}` : `${usageCount} ${t('s01_contract_visits')}`}</strong>
            </div>`
          : planCode === 'starter'
            ? `
              <div class="s01-contract-stat">
                <span class="s01-contract-stat__label">${t('s01_contract_this_month')}</span>
                <strong>${usageCount} / ${quotaLabel}</strong>
              </div>
              <div class="s01-contract-stat">
                <span class="s01-contract-stat__label">${t('s01_contract_overage')}</span>
                <strong>${usage.overage_count}</strong>
              </div>
              <div class="s01-contract-stat">
                <span class="s01-contract-stat__label">${t('s01_contract_overage_fee')}</span>
                <strong>${MockData.formatMMK(usage.estimated_overage_fee_mmk)}</strong>
              </div>`
            : (planCode === 'standard' || planCode === 'unlimited' || planCode === 'cancelled')
              ? `
                <div class="s01-contract-stat">
                  <span class="s01-contract-stat__label">${t('s01_contract_this_month')}</span>
                  <strong>${usageCount} ${t('s01_contract_visits')}</strong>
                </div>
                <div class="s01-contract-stat">
                  <span class="s01-contract-stat__label">${t('s01_contract_shops')}</span>
                  <strong>${usage.shop_count || 1}</strong>
                </div>`
              : `
                <div class="s01-contract-stat s01-contract-stat--wide">
                  <span class="s01-contract-stat__label">${t('s01_contract_trial_ended_desc')}</span>
                  <strong>${usageCount} / ${quotaLabel}</strong>
                </div>`;

        contractUsageHtml = `
          <section class="s01-contract-container" aria-labelledby="s01-contract-title">
            <div class="s01-section-header s01-contract-section-header">
              <h2 id="s01-contract-title" class="s01-section-title" style="white-space:nowrap; margin:0;">
                <span>${t('s01_contract_usage_title')}</span>
              </h2>
              <span class="s01-contract-plan-badge" style="flex-shrink:0;">${statusLabel}</span>
            </div>
            <div class="s01-contract-card card">
              <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:10px; min-width:0;">
                <p class="s01-contract-card__subtitle" style="margin:0; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;" title="${t('s01_contract_usage_subtitle')}">${t('s01_contract_usage_subtitle')}</p>
                ${periodLabel ? `
                  <span class="s01-contract-period-badge">
                    ${Components.icon('calendar', 12)}
                    <span>${periodLabel}</span>
                  </span>
                ` : ''}
              </div>
              <div class="s01-contract-stats" style="margin-top:0;">${detailsHtml}</div>
            </div>
          </section>`;
      }
    }

    // =========================================================
    // 5. RECENT BOOKINGS / UPCOMING ARRIVALS (Matches Original Design)
    // =========================================================
    let bookingsHtml = '';
    if (canOperate) {
      // Strictly actionable reservations only (pending, confirmed, checked_in)
      // Past completed, cancelled, and no-show records are excluded from S-01 Recent Bookings per operations standard
      const activeList = todaysBookings.filter(r => r.status === 'confirmed' || r.status === 'checked_in' || r.status === 'pending');
      activeList.sort((a, b) => {
        // Newly added / live-streamed items take priority at the top
        const aIsNew = s01JustAddedBookingIds.has(a.id);
        const bIsNew = s01JustAddedBookingIds.has(b.id);
        if (aIsNew && !bIsNew) return -1;
        if (!aIsNew && bIsNew) return 1;

        // Specific demo priorities if any
        if (a.id === 'SR-104') return -1;
        if (b.id === 'SR-104') return 1;
        if (a.id === 'SR-105') return -1;
        if (b.id === 'SR-105') return 1;

        return (a.time || '').localeCompare(b.time || '');
      });
      const displayBookings = activeList.slice(0, 10);

      const emptyBlock = `
        <div class="empty-state s01-bookings-empty">
          <div class="empty-state__icon s01-bookings-empty__icon">${Components.icon('calendar', 36)}</div>
          <h3 class="s01-bookings-empty__title">${t("s01_empty_bookings_title")}</h3>
          <p class="s01-bookings-empty__desc">${t("s01_empty_bookings_desc")}</p>
          <button type="button" class="btn btn-primary" onclick="Router.navigate('/shop/booking-link')" style="margin-top:16px; gap:8px;">
            ${Components.icon('share', 16)} <span>${t("s01_get_booking_link")}</span>
          </button>
        </div>`;

      // 5.A High-End Kinetic Glass Booking Rows (Exact S-02 Ledger Day View Match)
      const bookingsCardsHtml = displayBookings.length === 0 ? emptyBlock : `
        <div class="s09-day-list-view">
          ${displayBookings.map(b => {
            const duration = b.duration_min || b.duration || (parseInt(b.guests, 10) >= 6 ? 120 : (parseInt(b.guests, 10) >= 4 ? 90 : 75));
            const statusBadgeHtml = (typeof Components !== 'undefined' && Components.reservationStatusBadges)
              ? Components.reservationStatusBadges(b)
              : `<span class="s09-booking-cell__status"><span class="s09-booking-cell__dot"></span><span>${b.status}</span></span>`;

            // Special notes / Allergy line
            let notesContent = '';
            let isAllergy = false;
            if (b.allergies) {
              notesContent = `(${t('s01_allergy_note')}: ${b.allergies}${b.notes ? ' (' + b.notes + ')' : ''})`;
              isAllergy = true;
            } else if (b.special_requests) {
              notesContent = `(${b.special_requests})`;
            } else if (b.notes) {
              notesContent = `(${b.notes})`;
            } else if (b.attention_needed) {
              notesContent = `(${t('s01_large_group_note')})`;
            }

            // Table tag formatting
            let tableLabel = '';
            if (b.table && b.table !== 'Auto' && b.table !== '—') {
              const formatted = b.table.startsWith('TABLE') || b.table.startsWith('Table') ? b.table.toUpperCase() : `${t('s01_table_prefix')} ${b.table}`;
              tableLabel = `<span class="s09-ledger-row__table-tag">${formatted}</span>`;
            } else {
              tableLabel = `<span class="s01-table-unassigned">${Components.icon('alertTriangle', 12)} ${t("s01_unassigned")}</span>`;
            }

            // Seating preference label
            const prefLabel = b.seating_pref || (b.preferred_seat_tags ? b.preferred_seat_tags.join(', ') :
              (b.table && b.table.startsWith('VIP') ? t('s01_seating_private') :
              (b.table && b.table.startsWith('W') ? t('s01_seating_window') :
              (b.table && b.table.startsWith('B') ? t('s01_seating_booth') :
              (b.table && b.table.startsWith('G') ? t('s01_seating_terrace') : t('s01_seating_standard'))))));

            const isJustAdded = s01JustAddedBookingIds.has(b.id);
            const isJustUpdated = s01JustUpdatedBookingIds.has(b.id);
            const animClass = isJustAdded ? 's01-booking-row--just-added' : (isJustUpdated ? 's01-booking-row--just-updated' : '');
            const newBadgeHtml = isJustAdded ? `<span class="s01-new-badge">${t("s01_new_badge")}</span>` : '';

            return `
              <div class="s09-ledger-row s01-touch-card s01-ledger-row--2lines ${animClass}" tabindex="0" role="button"
                   data-guest="${b.name}" data-phone="${b.phone || ''}" data-id="${b.id}" data-time="${b.time}"
                   aria-label="${t('s01_accessibility_booking_item', { id: b.id, name: b.name, time: b.time })}"
                   onclick="ScreenS01.openBookingModal('${b.id}')"
                   onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();ScreenS01.openBookingModal('${b.id}');}">
                <div class="s09-ledger-row__time-col">
                  <span class="s09-ledger-row__time">${b.time ? b.time.substring(0, 5) : '--:--'}</span>
                  <span class="s09-ledger-row__duration">${duration}${t('s01_minutes_suffix')}</span>
                </div>
                <div class="s09-ledger-row__center">
                  <div class="s09-ledger-row__top-line">
                    <span class="s09-ledger-row__guest-name" title="${String(b.name || '').replace(/"/g, '&quot;')}">${b.name}</span>
                    <span class="s09-ledger-row__pax-pill">(${b.guests}${t('s01_pax_suffix')})</span>
                    <div class="s09-ledger-row__badges-inline">
                      ${statusBadgeHtml}
                      ${newBadgeHtml}
                    </div>
                  </div>
                  <div class="s09-ledger-row__meta-line s01-ledger-row__meta-2lines">
                    ${tableLabel}
                    <span class="s01-meta-sep" aria-hidden="true">•</span>
                    <span class="s01-meta-pref">${prefLabel}</span>
                    ${notesContent ? `
                      <span class="s01-meta-sep" aria-hidden="true">•</span>
                      <span class="s01-meta-notes ${isAllergy ? 's01-meta-notes--allergy' : ''}" title="${notesContent.replace(/"/g, '&quot;')}">${notesContent}</span>
                    ` : ''}
                  </div>
                </div>
                <div class="s09-ledger-row__actions">
                  <span class="s01-booking-row__arrow" aria-hidden="true">${Components.icon('chevronRight', 18)}</span>
                </div>
              </div>`;
          }).join('')}
        </div>`;

      bookingsHtml = `
        <section class="s01-bookings-container" aria-labelledby="s01-bookings-title">
          <div class="s01-section-header">
            <h2 id="s01-bookings-title" class="s01-section-title">
              <span>${t("s01_recent_bookings")}</span>
            </h2>
            <button type="button" class="s01-section-link" onclick="Router.navigate('/shop/ledger?range=day&date=' + encodeURIComponent('${activeDate}') + '&shift=all&status=all')">
              <span>${t("s01_full_ledger")}</span>
              <span class="s01-section-link__icon">${Components.icon('arrowRight', 14)}</span>
            </button>
          </div>
          ${bookingsCardsHtml}
          <div id="s01-no-filter-results" class="empty-state s01-bookings-empty" style="display:none;">
            <div class="empty-state__icon s01-bookings-empty__icon">${Components.icon('search', 28)}</div>
            <p class="s01-bookings-empty__title">${t("s01_no_matching")}</p>
            <p class="s01-bookings-empty__desc">${t("s01_no_matching_desc")}</p>
          </div>
        </section>`;
    }

    // =========================================================
    // 6. FLOOR AVAILABILITY OVERVIEW (Right Sidebar)
    // =========================================================
    const allFloorTables = (typeof MockData !== 'undefined' && Array.isArray(MockData.tables))
      ? MockData.tables
      : [];
    const tableBookingStatusMap = {};
    (typeof MockData !== 'undefined' && Array.isArray(MockData.shopReservations) ? MockData.shopReservations : [])
      .filter(r => r.date === activeDate && r.table)
      .forEach(r => {
        const key = String(r.table).trim().toUpperCase();
        if (r.status === 'checked_in') {
          tableBookingStatusMap[key] = 'occupied';
        } else if ((r.status === 'confirmed' || r.status === 'pending') && tableBookingStatusMap[key] !== 'occupied') {
          tableBookingStatusMap[key] = 'reserved';
        }
      });

    const floorZoneMap = new Map();
    allFloorTables.forEach(tbl => {
      const zoneName = tbl.type || 'Main Hall';
      if (!floorZoneMap.has(zoneName)) {
        floorZoneMap.set(zoneName, { name: zoneName, occupied: 0, reserved: 0, available: 0, maint: 0, total: 0 });
      }
      const zone = floorZoneMap.get(zoneName);
      zone.total += 1;
      if (tbl.is_active === false || tbl.status === 'maintenance') {
        zone.maint += 1;
      } else {
        const tState = tableBookingStatusMap[String(tbl.name || '').trim().toUpperCase()];
        if (tState === 'occupied') {
          zone.occupied += 1;
        } else if (tState === 'reserved') {
          zone.reserved += 1;
        } else {
          zone.available += 1;
        }
      }
    });

    const floorZones = Array.from(floorZoneMap.values());
    const totalFloorTables = floorZones.reduce((sum, z) => sum + z.total, 0);
    const totalFloorOpen = floorZones.reduce((sum, z) => sum + z.available, 0);

    const floorRowsHtml = floorZones.map(zone => {
      const occPct = zone.total > 0 ? (zone.occupied / zone.total) * 100 : 0;
      const resPct = zone.total > 0 ? (zone.reserved / zone.total) * 100 : 0;
      const availPct = zone.total > 0 ? (zone.available / zone.total) * 100 : 0;
      const maintPct = zone.total > 0 ? (zone.maint / zone.total) * 100 : 0;

      const segmentsHtml = [
        zone.occupied > 0 ? `<span class="s01-floor-bar__seg s01-floor-bar__seg--occupied" style="width:${occPct.toFixed(2)}%"></span>` : '',
        zone.reserved > 0 ? `<span class="s01-floor-bar__seg s01-floor-bar__seg--reserved" style="width:${resPct.toFixed(2)}%"></span>` : '',
        zone.available > 0 ? `<span class="s01-floor-bar__seg s01-floor-bar__seg--available" style="width:${availPct.toFixed(2)}%"></span>` : '',
        zone.maint > 0 ? `<span class="s01-floor-bar__seg s01-floor-bar__seg--maint" style="width:${maintPct.toFixed(2)}%"></span>` : ''
      ].join('');

      return `
        <div class="s01-floor-row">
          <div class="s01-floor-row__header">
            <span class="s01-floor-row__name">${zone.name}</span>
            <span class="s01-floor-row__meta">${t('s01_floor_zone_summary', { open: zone.available, total: zone.total, occ: zone.occupied })}</span>
          </div>
          <div class="s01-floor-bar" role="img" aria-label="${zone.name}: ${t('s01_floor_zone_summary', { open: zone.available, total: zone.total, occ: zone.occupied })}">
            ${segmentsHtml}
          </div>
        </div>
      `;
    }).join('');

    const availabilitySidebarHtml = `
      <section class="s01-availability-container" aria-labelledby="s01-availability-title">
        <div class="s01-section-header">
          <h2 id="s01-availability-title" class="s01-section-title">
            <span>${t("s01_floor_availability")}</span>
          </h2>
          <button type="button" class="s01-section-link" onclick="Router.navigate('/shop/tables')">
            <span>${t("s01_floor_plan")}</span>
            <span class="s01-section-link__icon">${Components.icon('arrowRight', 14)}</span>
          </button>
        </div>
        <div class="s01-floor-card card">
          <div class="s01-floor-card__subtitle">${t("s01_open_now", { open: totalFloorOpen, total: totalFloorTables })}</div>

          <div class="s01-floor-list">
            ${floorRowsHtml}
          </div>

          <div class="s01-floor-legend">
            <span class="s01-floor-legend__item">
              <span class="s01-floor-legend__dot s01-floor-legend__dot--occupied"></span>
              <span>${t("s01_floor_occupied")}</span>
            </span>
            <span class="s01-floor-legend__item">
              <span class="s01-floor-legend__dot s01-floor-legend__dot--reserved"></span>
              <span>${t("s01_floor_reserved")}</span>
            </span>
            <span class="s01-floor-legend__item">
              <span class="s01-floor-legend__dot s01-floor-legend__dot--available"></span>
              <span>${t("s01_floor_available")}</span>
            </span>
            <span class="s01-floor-legend__item">
              <span class="s01-floor-legend__dot s01-floor-legend__dot--maint"></span>
              <span>${t("s01_floor_maint")}</span>
            </span>
          </div>
        </div>
      </section>
    `;

    // =========================================================
    // 7. AUXILIARY RAIL: Booking Acceptance Readiness (§3.27.1)
    // (Managed canonically by onboardingHubHtml)
    // =========================================================
    let readinessHtml = '';

    // =========================================================
    // 8. AUXILIARY RAIL: Quick Operations Launchpad
    // (Consolidated into Header Primary Action: Quick Walk-in)
    // =========================================================
    let quickActionsHtml = '';

    // =========================================================
    // 10. PAGE COMPOSITION (Optimized Staff Cockpit Layout)
    // 1. KPI (Top full-width, 4 equal cards)
    // 2. Cockpit 2-column:
    //    - Left (Main Area): Upcoming Bookings
    //    - Right (32% Sidebar): 1. Action Center -> 2. Table Availability -> 3. Contract & Usage
    // =========================================================
    const pageBodyHtml = `
      ${shopStatus === 'approved' ? onboardingHubHtml : ''}
      ${statusAlertHtml}
      ${metricsHtml}
      <div class="s01-cockpit">
        <!-- Primary Column: Upcoming Bookings (Left Column on Desktop, Mobile Order 2) -->
        <main class="s01-cockpit__primary" role="region" aria-label="${t('s01_accessibility_operations_stream')}">
          ${bookingsHtml}
        </main>
        <!-- Right Sidebar (32% Desktop): 1. Action Center -> 2. Table Availability -> 3. Contract & Usage -->
        <aside class="s01-cockpit__rail s01-rail-grid" role="complementary" aria-label="${t('s01_accessibility_management_rail')}">
          ${actionCenterHtml}
          ${availabilitySidebarHtml}
          ${contractUsageHtml}
        </aside>
      </div>
    `;

    const content = `
      <div class="s01-dashboard">
        ${headerHtml}
        ${trialBannerHtml}
        ${offlineAlertHtml}
        ${staleAlertHtml}
        ${pageBodyHtml}
      </div>
    `;

    App.renderAdminPage('shop', 'Shop Portal', content);

    // Clean up temporary updated class after micro-interaction completes (1000ms)
    const updatedCards = document.querySelectorAll('.s01-kpi-card--just-updated, .s01-action-card--just-updated');
    if (updatedCards.length > 0) {
      setTimeout(() => {
        updatedCards.forEach(card => {
          card.classList.remove('s01-kpi-card--just-updated');
          card.classList.remove('s01-action-card--just-updated');
        });
      }, 1000);
    }

    // Clean up floating delta badges after animation completes (3100ms)
    const deltaBadges = document.querySelectorAll('.s01-kpi-delta-float');
    if (deltaBadges.length > 0) {
      setTimeout(() => {
        deltaBadges.forEach(b => b.remove());
      }, 3100);
    }

    // Clean up temporary updated/added classes on booking rows
    const updatedBookingRows = document.querySelectorAll('.s01-booking-row--just-updated');
    if (updatedBookingRows.length > 0) {
      setTimeout(() => {
        updatedBookingRows.forEach(r => r.classList.remove('s01-booking-row--just-updated'));
      }, 1200);
    }

    const addedBookingRows = document.querySelectorAll('.s01-booking-row--just-added');
    if (addedBookingRows.length > 0) {
      setTimeout(() => {
        addedBookingRows.forEach(r => r.classList.remove('s01-booking-row--just-added'));
      }, 1400);
    }

    // Gracefully dissolve temporary "NEW" pill badges after 5 seconds
    const newBadges = document.querySelectorAll('.s01-new-badge');
    if (newBadges.length > 0) {
      setTimeout(() => {
        newBadges.forEach(b => {
          b.style.transition = 'opacity 0.45s ease-out, transform 0.45s ease-out';
          b.style.opacity = '0';
          b.style.transform = 'scale(0.8)';
          setTimeout(() => b.remove(), 450);
        });
      }, 5000);
    }
  }

  // Responsive S-01 view (merged into ScreenS01)
  let pendingRenderRaf = null;
  let accumulatedEventDetail = null;

  function scheduleRender(eventDetail) {
    // Prioritize richer booking event details if multiple events fire in same frame
    if (!accumulatedEventDetail || (eventDetail && (eventDetail.type === 'received' || eventDetail.type === 'updated'))) {
      accumulatedEventDetail = eventDetail;
    }
    if (pendingRenderRaf) return;
    pendingRenderRaf = requestAnimationFrame(() => {
      pendingRenderRaf = null;
      const detail = accumulatedEventDetail;
      accumulatedEventDetail = null;
      render(detail);
    });
  }

  function render(eventDetail) {
    if (pendingRenderRaf) {
      cancelAnimationFrame(pendingRenderRaf);
      pendingRenderRaf = null;
      accumulatedEventDetail = null;
    }
    if (typeof StateDock !== 'undefined') {
      StateDock.setStates(demoStates);
    }
    try {
      renderDashboardView(eventDetail);
    } catch (e) {
      console.error('[S01] Error rendering S-01 dashboard view:', e);
    }
  }

  function changeUserRole(role) {
    const nextRole = role === 'shop_staff' ? 'shop_staff' : 'shop_owner';
    try {
      localStorage.setItem('shop_user_role', nextRole);
    } catch (e) {}
    if (typeof Router !== 'undefined' && Router.authState && Router.authState.shop) {
      Router.authState.shop.role = nextRole;
    }
    if (typeof showToast === 'function') {
      showToast('info', t('s01_toast_role_changed'), t('s01_toast_role_changed_desc', { role: nextRole === 'shop_owner' ? t('s01_role_owner') : t('s01_role_staff') }));
    }
    render();
  }

  function setContractUsageMode(mode) {
    const validModes = ['trial', 'trial_warning', 'starter', 'standard', 'unlimited', 'cancelled', 'trial_ended', 'usage_loading', 'usage_error', 'usage_stale'];
    const nextMode = validModes.includes(mode) ? mode : 'trial';
    try {
      localStorage.setItem('s01_contract_usage_mode', nextMode);
      localStorage.setItem('shop_user_role', 'shop_owner');
    } catch (e) {}
    render();
    if (typeof StateDock !== 'undefined') StateDock.refresh();
  }

  function retryContractUsage() {
    let currentMode = 'trial';
    try {
      currentMode = localStorage.getItem('s01_contract_usage_mode') || 'trial';
    } catch (e) {}
    setContractUsageMode(['trial_warning', 'starter', 'unlimited', 'trial_ended'].includes(currentMode) ? currentMode : 'trial');
  }

  // --- Host Command Center Quick Floor Actions ---
  let s01WalkInSelectedTable = '';
  let s01WalkInCurrentPax = 2;
  let s01WalkInSelectedPreference = null;
  let s01WalkInCustomNameActive = false;

  const s01TableTags = [
    { code: 'near_tv', label: 'Near TV', icon: 'tv' },
    { code: 'window', label: 'Window View', icon: 'window' },
    { code: 'quiet', label: 'Quiet Area', icon: 'volumeOff' },
    { code: 'private_room', label: 'Private Room', icon: 'shield' },
    { code: 'outdoor', label: 'Outdoor Patio', icon: 'coffee' },
    { code: 'counter', label: 'Bar Counter', icon: 'utensils' }
  ];

  function closeQuickWalkInModal() {
    const modal = document.getElementById('s01-quick-walkin-modal');
    if (modal) modal.remove();
  }

  function getWalkInDefaultName(tableName) {
    return `Walk-in - ${tableName || getConcreteWalkInTable() || 'T-01'}`;
  }

  function toggleCustomWalkInName() {
    s01WalkInCustomNameActive = !s01WalkInCustomNameActive;
    const wrapper = document.getElementById('s01-walkin-custom-name-wrapper');
    const toggleText = document.getElementById('s01-walkin-custom-name-toggle-text');
    const input = document.getElementById('s01-walkin-name-input');
    const t = (key, params) => (typeof I18n !== 'undefined' && I18n.t ? I18n.t(key, params) : key);

    if (wrapper) wrapper.style.display = s01WalkInCustomNameActive ? 'block' : 'none';
    if (toggleText) {
      toggleText.textContent = s01WalkInCustomNameActive
        ? t('s01_hide_custom_name')
        : t('s01_add_custom_name');
    }
    if (s01WalkInCustomNameActive && input) {
      input.focus();
    }
  }

  function matchesWalkInPreference(table, selectedTag) {
    if (!selectedTag) return true;
    const tableTagsList = (table.seat_tags || table.tags || []).map(t => String(t).toLowerCase());
    const tableType = String(table.type || '').toLowerCase();
    const code = selectedTag.toLowerCase();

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
    return tableTagsList.includes(code);
  }

  function getWalkInTablesData() {
    const currentActiveDate = getActiveDate();
    const masterTables = (typeof MockData !== 'undefined' && Array.isArray(MockData.tables) && MockData.tables.length > 0)
      ? MockData.tables.filter(t => t.is_active !== false)
      : [
          { id: 'tbl-t-1', name: 'T-01', capacity: 2, seats: 2, type: 'Main Hall', seat_tags: ['near_entrance'] },
          { id: 'tbl-t-2', name: 'T-02', capacity: 2, seats: 2, type: 'Main Hall', seat_tags: ['near_entrance'] },
          { id: 'tbl-t-3', name: 'T-03', capacity: 2, seats: 2, type: 'Main Hall', seat_tags: ['near_tv'] },
          { id: 'tbl-t-4', name: 'T-04', capacity: 2, seats: 2, type: 'Main Hall', seat_tags: ['near_tv'] },
          { id: 'tbl-t-7', name: 'T-07', capacity: 4, seats: 4, type: 'Main Hall', seat_tags: ['quiet'] },
          { id: 'tbl-t-8', name: 'T-08', capacity: 4, seats: 4, type: 'Main Hall', seat_tags: ['quiet'] },
          { id: 'tbl-w-1', name: 'W-01', capacity: 2, seats: 2, type: 'Window Area', seat_tags: ['window', 'quiet'] },
          { id: 'tbl-w-3', name: 'W-03', capacity: 4, seats: 4, type: 'Window Area', seat_tags: ['window'] },
          { id: 'tbl-b-1', name: 'B-01', capacity: 4, seats: 4, type: 'Booth Section', seat_tags: ['quiet'] },
          { id: 'tbl-b-3', name: 'B-03', capacity: 6, seats: 6, type: 'Booth Section', seat_tags: ['quiet'] },
          { id: 'tbl-vip-1', name: 'VIP-01', capacity: 8, seats: 8, type: 'VIP Room', seat_tags: ['private_room', 'quiet'] },
          { id: 'tbl-g-1', name: 'G-01', capacity: 4, seats: 4, type: 'Outdoor Terrace', seat_tags: ['outdoor', 'quiet'] },
          { id: 'tbl-bar-1', name: 'BAR-01', capacity: 1, seats: 1, type: 'Main Hall', seat_tags: ['counter', 'near_tv'] }
        ];

    const activeReservations = (typeof MockData !== 'undefined' && Array.isArray(MockData.shopReservations))
      ? MockData.shopReservations.filter(r => r.date === currentActiveDate && (r.status === 'checked_in' || r.status === 'seated'))
      : [];
    const occupiedTableNames = new Set(
      activeReservations.map(r => r.table && r.table.split(' ')[0]).filter(Boolean)
    );

    return masterTables.map(tbl => {
      const cap = tbl.capacity || tbl.seats || 2;
      const isOccupied = occupiedTableNames.has(tbl.name);
      return {
        ...tbl,
        capacity: cap,
        seat_tags: tbl.seat_tags || tbl.tags || [],
        isOccupied,
        isAvailable: !isOccupied
      };
    });
  }

  function getWalkInFilteredTables() {
    const tables = getWalkInTablesData();
    return tables.filter(t => {
      if (!t.isAvailable) return false;
      if (t.capacity < s01WalkInCurrentPax) return false;
      if (s01WalkInSelectedPreference && !matchesWalkInPreference(t, s01WalkInSelectedPreference)) {
        return false;
      }
      return true;
    });
  }

  function getConcreteWalkInTable() {
    const filtered = getWalkInFilteredTables();
    if (s01WalkInSelectedTable && s01WalkInSelectedTable !== '__auto__') {
      const found = filtered.find(t => t.name === s01WalkInSelectedTable);
      if (found) return found.name;
    }
    return filtered.length > 0 ? filtered[0].name : '';
  }

  function renderWalkInPreferencesHtml() {
    const t = (key, params) => (typeof I18n !== 'undefined' && I18n.t ? I18n.t(key, params) : key);
    return `
      <div style="display: flex; flex-direction: column; gap: 8px;">
        <div style="display: flex; align-items: center; justify-content: space-between;">
          <label style="font-size: var(--text-label-md, 14px); font-weight: 700; color: var(--color-on-surface); display: block;">
            ${t('seating_preferences')}
          </label>
          ${s01WalkInSelectedPreference ? `
            <button type="button" onclick="ScreenS01.clearWalkInPreference()" style="background: none; border: none; font-size: 11px; color: var(--color-primary); font-weight: 600; cursor: pointer; text-decoration: underline; padding: 0;">
              ${t('clear')}
            </button>
          ` : ''}
        </div>
        <div style="display: flex; gap: 6px; flex-wrap: wrap;" id="s01-walkin-preferences-container">
          ${s01TableTags.map(tag => {
            const isSelected = s01WalkInSelectedPreference === tag.code;
            return `
              <button type="button" data-tag-code="${tag.code}" onclick="ScreenS01.toggleWalkInPreference('${tag.code}')" class="s01-feature-pill ${isSelected ? 'active' : ''}">
                <span style="display:inline-flex; align-items:center;">${Components.icon(tag.icon, 13)}</span>
                <span>${tag.label}</span>
              </button>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  function getWalkInTableLiveStatusLabel(tbl) {
    if (!tbl || tbl.is_active === false) return 'Inactive';
    const todayStr = getActiveDate();
    const nowStr = (typeof MockData !== 'undefined' && MockData.getSimulatedTimeStr) ? MockData.getSimulatedTimeStr() : '18:30';
    const toMin = (hhmm) => {
      const p = String(hhmm || '0:0').split(':').map(Number);
      return (p[0] || 0) * 60 + (p[1] || 0);
    };
    const nowMin = toMin(nowStr);
    const tblLower = String(tbl.name || '').trim().toLowerCase();
    const all = (typeof MockData !== 'undefined' && Array.isArray(MockData.shopReservations)) ? MockData.shopReservations : [];
    const dayBookings = all
      .filter(r => {
        if (!r || r.date !== todayStr) return false;
        if (r.status === 'cancelled' || r.status === 'no_show' || r.status === 'completed') return false;
        if (String(r.table || '').trim().toLowerCase() === tblLower) return true;
        return Array.isArray(r.combined_tables) && r.combined_tables.some(ct => String(ct).trim().toLowerCase() === tblLower);
      })
      .sort((a, b) => toMin(a.time) - toMin(b.time));

    const seated = dayBookings.find(r => r.status === 'checked_in' && nowMin >= toMin(r.time) - 15 && nowMin < toMin(r.time) + 90);
    if (seated) return 'Seated';
    const reservedSoon = dayBookings.find(r => (r.status === 'confirmed' || r.status === 'pending') && nowMin >= toMin(r.time) - 30 && nowMin < toMin(r.time) + 90);
    if (reservedSoon) return `Reserved ${reservedSoon.time}`;
    const next = dayBookings.find(r => toMin(r.time) > nowMin);
    if (next) return `Vacant · Next ${next.time}`;
    return 'Vacant';
  }

  function openLiveFloorFromWalkIn() {
    closeQuickWalkInModal();
    if (typeof ScreenS06Tables !== 'undefined' && typeof ScreenS06Tables.setLiveFloorActive === 'function') {
      ScreenS06Tables.setLiveFloorActive(true);
    }
    if (typeof Router !== 'undefined' && typeof Router.navigate === 'function') {
      Router.navigate('#/shop/tables');
    } else {
      window.location.hash = '#/shop/tables';
    }
  }

  function renderWalkInTableSelectHtml() {
    const t = (key, params) => (typeof I18n !== 'undefined' && I18n.t ? I18n.t(key, params) : key);
    const filtered = getWalkInFilteredTables();

    // Verify or assign selection
    if (s01WalkInSelectedTable && s01WalkInSelectedTable !== '__auto__') {
      const exists = filtered.some(t => t.name === s01WalkInSelectedTable);
      if (!exists) {
        s01WalkInSelectedTable = filtered.length > 0 ? filtered[0].name : '';
      }
    } else if (s01WalkInSelectedTable !== '__auto__') {
      s01WalkInSelectedTable = filtered.length > 0 ? filtered[0].name : '';
    }

    const options = [];
    if (filtered.length > 0) {
      const autoLabel = s01WalkInSelectedPreference
        ? `${filtered.length} seats available (Filtered)`
        : `Auto Table (${filtered.length} tables available)`;
      options.push({ value: '__auto__', label: autoLabel, icon: 'sparkles' });
      filtered.forEach(tbl => {
        const seats = tbl.capacity || tbl.seats || 2;
        const typeInfo = tbl.type || (tbl.seat_tags && tbl.seat_tags.length > 0 ? tbl.seat_tags.join(', ') : 'Standard');
        const liveLabel = getWalkInTableLiveStatusLabel(tbl);
        options.push({
          value: tbl.name,
          label: `${tbl.name} (${seats}p · ${typeInfo} · ${liveLabel})`,
          icon: 'armchair'
        });
      });
    } else {
      options.push({
        value: '',
        label: t('s01_no_matching_tables_available'),
        disabled: true
      });
    }

    const currentValue = s01WalkInSelectedTable || (filtered.length > 0 ? filtered[0].name : '');

    return `
      <div style="display: flex; flex-direction: column; gap: 8px;">
        <label style="font-size: var(--text-label-md, 14px); font-weight: 700; color: var(--color-on-surface); display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap;">
          <span style="display: inline-flex; align-items: center; gap: 8px;">
            <span>${t('assigned_table')}</span>
            ${filtered.length > 0 ? `
              <span class="badge" style="background: color-mix(in srgb, var(--color-success) 12%, transparent); color: var(--color-on-success-container); font-size: 11px; font-weight: 700; padding: 2px 8px; border-radius:var(--radius-full);">
                ${filtered.length} ${t('available')}
              </span>
            ` : `
              <span class="badge" style="background: color-mix(in srgb, var(--color-error) 12%, transparent); color: var(--color-on-error-container); font-size: 11px; font-weight: 700; padding: 2px 8px; border-radius:var(--radius-full);">
                0 ${t('available')}
              </span>
            `}
          </span>
          <a href="#/shop/tables"
             onclick="event.preventDefault(); ScreenS01.openLiveFloorFromWalkIn();"
             style="font-size: 11.5px; font-weight: 700; color: var(--color-primary); text-decoration: none; display: inline-flex; align-items: center; gap: 4px;">
            <span>${t('s01_view_live_floor')}</span>
            ${Components.icon('arrowRight', 12)}
          </a>
        </label>
        <div id="s01-walkin-table-select-wrapper">
          ${Components.customSelect({
            id: 's01-walkin-table-select',
            name: 's01-walkin-table-select',
            value: currentValue,
            fullWidth: true,
            direction: 'down',
            size: 'default',
            options,
            onChange: 'ScreenS01.handleWalkInTableSelectChange(value);'
          })}
        </div>
        ${(s01WalkInSelectedPreference && filtered.length === 0) ? `
          <div style="font-size: 11px; margin-top: 4px; display: flex; align-items: center; justify-content: flex-end;">
            <button type="button" onclick="ScreenS01.clearWalkInPreference()" style="background: none; border: none; color: var(--color-primary); font-weight: 700; font-size: 11px; text-decoration: underline; cursor: pointer; padding: 0;">
              ${t('clear_filter')}
            </button>
          </div>
        ` : ''}
      </div>
    `;
  }

  function showQuickWalkInModal() {
    const existing = document.getElementById('s01-quick-walkin-modal');
    if (existing) existing.remove();

    const t = (key, params) => (typeof I18n !== 'undefined' && I18n.t ? I18n.t(key, params) : key);

    s01WalkInCurrentPax = 2;
    s01WalkInSelectedPreference = null;
    s01WalkInCustomNameActive = false;

    const filtered = getWalkInFilteredTables();
    s01WalkInSelectedTable = filtered.length > 0 ? filtered[0].name : '';
    const concreteTable = getConcreteWalkInTable();
    const defaultName = getWalkInDefaultName(concreteTable);

    const modalHtml = `
      <div id="s01-quick-walkin-modal" class="s01-walkin-backdrop" onclick="if(event.target===this) ScreenS01.closeQuickWalkInModal();" role="dialog" aria-modal="true" aria-labelledby="s01-walkin-title">
        <div class="s01-walkin-modal">
          <!-- Header (Clean Light Theme) -->
          <div class="s01-walkin-header">
            <div style="display:flex; align-items:center; gap:12px; min-width:0;">
              <span style="color:var(--color-primary); display:flex; align-items:center; justify-content:center; width:36px; height:36px; border-radius:var(--radius-md, 8px); background:var(--color-surface-variant, var(--color-surface-dim)); border:1px solid var(--color-outline-variant); flex-shrink:0;">
                ${Components.icon('utensils', 18)}
              </span>
              <div style="min-width:0;">
                <h3 id="s01-walkin-title" style="margin:0; font-family:var(--font-headline, 'Outfit', sans-serif); font-size:var(--text-body-lg, 18px); font-weight:700; line-height:1.35; color:var(--color-on-surface);">
                  ${t('s01_walkin_title')}
                </h3>
              </div>
            </div>
            <button type="button" onclick="ScreenS01.closeQuickWalkInModal()" aria-label="${t('s01_close_modal')}" style="background:none; border:none; color:var(--color-on-surface-variant); cursor:pointer; padding:8px; min-width:40px; min-height:40px; display:inline-flex; align-items:center; justify-content:center; border-radius:var(--radius-md, 8px); transition:all 0.15s ease; flex-shrink:0;">
              ${Components.icon('x', 18)}
            </button>
          </div>

          <!-- Body Form -->
          <form id="s01-walkin-form" onsubmit="event.preventDefault(); ScreenS01.submitQuickWalkIn();" class="s01-walkin-body">
            <!-- 1. Party Size Stepper & Quick Chips -->
            <div>
              <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:8px;">
                <label for="s01-walkin-pax-input" style="font-size:var(--text-label-md, 13px); font-weight:700; color:var(--color-on-surface); display:flex; align-items:center; gap:6px;">
                  ${Components.icon('users', 16)}
                  <span>${t('s01_party_size')}</span>
                </label>
                <span id="s01-walkin-pax-summary" style="font-size:12px; font-weight:600; color:var(--color-primary);">
                  ${s01WalkInCurrentPax} ${t('s01_pax_label')}
                </span>
              </div>
              <div style="display:flex; align-items:center; gap:8px; flex-wrap:nowrap; width:100%;">
                <div class="s01-walkin-stepper">
                  <button type="button" class="s01-walkin-stepper-btn" onclick="ScreenS01.changeWalkInPax(-1)" aria-label="${t('s01_decrease_party_size')}">
                    ${Components.icon('minus', 14)}
                  </button>
                  <input type="number" id="s01-walkin-pax-input" class="s01-walkin-stepper-input" min="1" max="30" value="${s01WalkInCurrentPax}" oninput="ScreenS01.setWalkInPax(this.value)">
                  <button type="button" class="s01-walkin-stepper-btn" onclick="ScreenS01.changeWalkInPax(1)" aria-label="${t('s01_increase_party_size')}">
                    ${Components.icon('plus', 14)}
                  </button>
                </div>
                <div class="s01-pax-quick-chips" style="display:flex; gap:5px; flex-wrap:nowrap; overflow-x:auto; scrollbar-width:none; -webkit-overflow-scrolling:touch; flex:1; min-width:0;">
                  ${[1, 2, 4, 6, 8].map(pax => `
                    <button type="button" class="s01-walkin-pax-chip ${pax === s01WalkInCurrentPax ? 'is-active' : ''}" data-pax="${pax}" onclick="ScreenS01.setWalkInPax(${pax})">
                      ${pax} ${t('s01_pax_label')}
                    </button>
                  `).join('')}
                </div>
              </div>
            </div>

            <!-- 2. Seating Preferences (Single-select pills) -->
            <div id="s01-walkin-preferences-section">
              ${renderWalkInPreferencesHtml()}
            </div>

            <!-- 3. Assigned Table Reference as S10 (Dropdown + Info Note) -->
            <input type="hidden" id="s01-walkin-table-input" value="${concreteTable}">
            <div id="s01-walkin-assigned-table-section">
              ${renderWalkInTableSelectHtml()}
            </div>

            <!-- 4. Guest Name ID (Auto Table-linked) -->
            <div class="s01-walkin-name-section" style="padding:10px 14px; background:var(--color-surface-variant, var(--color-bg)); border-radius:var(--radius-md, 8px); border:1px solid var(--color-outline-variant);">
              <div style="display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:8px;">
                <div style="display:flex; align-items:center; gap:8px;">
                  <span style="color:var(--color-on-surface-variant); display:flex; align-items:center;">
                    ${Components.icon('tag', 14)}
                  </span>
                  <span style="font-size:12px; color:var(--color-on-surface-variant); font-weight:600;">
                    ${t('s01_guest_id_label')}:
                  </span>
                  <span id="s01-walkin-default-name-badge" class="badge" style="background:var(--color-primary); color:var(--color-on-primary); font-size:12px; font-weight:700; padding:3px 10px; border-radius:var(--radius-full);">
                    ${defaultName}
                  </span>
                </div>
                <button type="button" id="s01-walkin-custom-name-toggle" onclick="ScreenS01.toggleCustomWalkInName()" class="btn btn-ghost" style="background:none; border:none; color:var(--color-primary); font-size:11px; font-weight:600; cursor:pointer; padding:2px 6px; display:inline-flex; align-items:center; gap:4px;">
                  ${Components.icon('edit', 12)}
                  <span id="s01-walkin-custom-name-toggle-text">${t('s01_add_custom_name')}</span>
                </button>
              </div>
              <div id="s01-walkin-custom-name-wrapper" style="display:none; margin-top:8px;">
                <input type="text" id="s01-walkin-name-input" class="form-input" placeholder="${defaultName}" style="width:100%; min-height:38px; font-size:var(--text-body-sm, 13px); border-radius:var(--radius-sm, 6px); box-sizing:border-box;">
              </div>
            </div>

            <!-- Footer Actions -->
            <div class="s01-walkin-footer" style="display:flex; align-items:center; justify-content:flex-end; gap:10px; margin-top:6px; padding-top:14px; border-top:1px solid var(--color-outline-variant);">
              <button type="button" class="btn btn-outline" onclick="ScreenS01.closeQuickWalkInModal()" style="min-height:44px; padding:0 18px;">
                ${t('cancel')}
              </button>
              <button type="submit" id="s01-walkin-submit-btn" class="btn btn-primary" ${filtered.length === 0 ? 'disabled style="min-height:44px; font-weight:700; display:inline-flex; align-items:center; gap:8px; padding:0 20px; opacity:0.5; cursor:not-allowed;"' : 'style="min-height:44px; font-weight:700; display:inline-flex; align-items:center; gap:8px; padding:0 20px;"'}>
                ${Components.icon('check', 16)}
                <span id="s01-walkin-submit-label">
                  ${filtered.length === 0 ? t('s01_no_matching_tables') : t('s01_seat_btn_text', { table: concreteTable, guests: s01WalkInCurrentPax })}
                </span>
              </button>
            </div>
          </form>
        </div>
      </div>
    `;

    const div = document.createElement('div');
    div.innerHTML = modalHtml;
    document.body.appendChild(div.firstElementChild);
  }

  function toggleWalkInPreference(tagCode) {
    if (s01WalkInSelectedPreference === tagCode) {
      s01WalkInSelectedPreference = null;
    } else {
      s01WalkInSelectedPreference = tagCode;
    }
    refreshWalkInUI();
  }

  function clearWalkInPreference() {
    s01WalkInSelectedPreference = null;
    refreshWalkInUI();
  }

  function handleWalkInTableSelectChange(val) {
    s01WalkInSelectedTable = val;
    const concreteTable = getConcreteWalkInTable();
    const tableInput = document.getElementById('s01-walkin-table-input');
    if (tableInput) tableInput.value = concreteTable;

    const defaultName = getWalkInDefaultName(concreteTable);
    const badge = document.getElementById('s01-walkin-default-name-badge');
    if (badge) badge.textContent = defaultName;
    const nameInput = document.getElementById('s01-walkin-name-input');
    if (nameInput) nameInput.placeholder = defaultName;

    updateWalkInSubmitLabel();
  }

  function changeWalkInPax(delta) {
    const input = document.getElementById('s01-walkin-pax-input');
    if (!input) return;
    const current = parseInt(input.value, 10) || 2;
    const next = Math.max(1, Math.min(30, current + delta));
    input.value = next;
    setWalkInPax(next);
  }

  function setWalkInPax(val) {
    const pax = Math.max(1, Math.min(30, parseInt(val, 10) || 1));
    s01WalkInCurrentPax = pax;

    const input = document.getElementById('s01-walkin-pax-input');
    if (input && input.value !== String(pax)) input.value = pax;

    const summary = document.getElementById('s01-walkin-pax-summary');
    const t = (key, params) => (typeof I18n !== 'undefined' && I18n.t ? I18n.t(key, params) : key);
    if (summary) summary.textContent = `${pax} ${t('s01_pax_label')}`;

    document.querySelectorAll('.s01-walkin-pax-chip').forEach(chip => {
      const p = parseInt(chip.getAttribute('data-pax'), 10);
      if (p === pax) chip.classList.add('is-active');
      else chip.classList.remove('is-active');
    });

    refreshWalkInUI();
  }

  function selectWalkInTable(tableName) {
    handleWalkInTableSelectChange(tableName);
  }

  function filterWalkInZone(zone) {
    // Legacy stub preserved for backwards compatibility
    refreshWalkInUI();
  }

  function toggleWalkInShowAll(forceVal) {
    // Legacy stub preserved for backwards compatibility
    refreshWalkInUI();
  }

  function refreshWalkInUI() {
    const prefSection = document.getElementById('s01-walkin-preferences-section');
    if (prefSection) {
      prefSection.innerHTML = renderWalkInPreferencesHtml();
    }

    const tableSection = document.getElementById('s01-walkin-assigned-table-section');
    if (tableSection) {
      tableSection.innerHTML = renderWalkInTableSelectHtml();
    }

    const concreteTable = getConcreteWalkInTable();
    const tableInput = document.getElementById('s01-walkin-table-input');
    if (tableInput) tableInput.value = concreteTable;

    const defaultName = getWalkInDefaultName(concreteTable);
    const badge = document.getElementById('s01-walkin-default-name-badge');
    if (badge) badge.textContent = defaultName;
    const nameInput = document.getElementById('s01-walkin-name-input');
    if (nameInput) nameInput.placeholder = defaultName;

    updateWalkInSubmitLabel();
  }

  function updateWalkInSubmitLabel() {
    const submitBtn = document.getElementById('s01-walkin-submit-btn');
    const label = document.getElementById('s01-walkin-submit-label');
    if (!submitBtn || !label) return;
    const t = (key, params) => (typeof I18n !== 'undefined' && I18n.t ? I18n.t(key, params) : key);
    const filtered = getWalkInFilteredTables();
    const concreteTable = getConcreteWalkInTable();

    if (filtered.length === 0 || !concreteTable) {
      submitBtn.disabled = true;
      submitBtn.style.opacity = '0.5';
      submitBtn.style.cursor = 'not-allowed';
      label.textContent = t('s01_no_matching_tables');
    } else {
      submitBtn.disabled = false;
      submitBtn.style.opacity = '1';
      submitBtn.style.cursor = 'pointer';
      label.textContent = t('s01_seat_btn_text', { table: concreteTable, guests: s01WalkInCurrentPax || 2 });
    }
  }

  function submitQuickWalkIn() {
    const t = (key, params) => (typeof I18n !== 'undefined' && I18n.t ? I18n.t(key, params) : key);
    const filtered = getWalkInFilteredTables();
    if (filtered.length === 0) return;

    const paxInput = document.getElementById('s01-walkin-pax-input');
    const tableInput = document.getElementById('s01-walkin-table-input');
    const nameInput = document.getElementById('s01-walkin-name-input');
    const guests = parseInt(paxInput ? paxInput.value : '2', 10) || s01WalkInCurrentPax || 2;
    const concreteTable = getConcreteWalkInTable();
    const table = (tableInput && tableInput.value) ? tableInput.value : (concreteTable || 'T-01');
    if (!table) return;

    // Table-linked default name ID e.g. "Walk-in - T-01"
    const defaultName = getWalkInDefaultName(table);
    const name = (s01WalkInCustomNameActive && nameInput && nameInput.value.trim())
      ? nameInput.value.trim()
      : defaultName;

    const now = new Date();
    const hours = String(now.getHours()).padStart(2, '0');
    const mins = String(now.getMinutes()).padStart(2, '0');
    const timeStr = `${hours}:${mins}`;

    const newBooking = {
      id: `WI-${Math.floor(100 + Math.random() * 900)}`,
      name: name,
      phone: '—',
      date: getActiveDate(),
      time: timeStr,
      guests: guests,
      table: table,
      status: 'checked_in',
      source: 'walk_in',
      notes: t('s01_notes_quick_walkin')
    };

    if (Array.isArray(MockData.shopReservations)) {
      MockData.shopReservations.unshift(newBooking);
    }
    if (typeof MockData !== 'undefined' && typeof MockData.saveReservations === 'function') {
      MockData.saveReservations();
    }

    closeQuickWalkInModal();

    if (typeof showToast === 'function') {
      showToast('success', t('s01_guest_seated'), t('s01_walkin_seated_desc', { name, table: newBooking.table, guests }));
    }
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('ez-booking-received', { detail: { booking: newBooking } }));
    }
    render();
  }

  function quickSeat(bookingId) {
    const booking = (MockData.shopReservations || []).find(r => r.id === bookingId);
    if (!booking) return;
    booking.status = 'checked_in';
    if (!booking.table || booking.table === 'Auto' || booking.table === '—') {
      booking.table = 'T-03';
    }
    if (typeof showToast === 'function') {
      showToast('success', t('s01_guest_seated'), t('s01_guest_seated_desc', { name: booking.name, table: booking.table }));
    }
    render();
  }

  function quickCheckIn(bookingId) {
    const booking = (MockData.shopReservations || []).find(r => r.id === bookingId);
    if (!booking) return;
    booking.status = 'confirmed';
    if (typeof showToast === 'function') {
      showToast('info', t('s01_guest_checked_in'), t('s01_guest_checked_in_desc', { name: booking.name }));
    }
    render();
  }

  function quickComplete(bookingId) {
    const booking = (MockData.shopReservations || []).find(r => r.id === bookingId);
    if (!booking) return;
    booking.status = 'completed';
    render();
  }

  function updateStatus(bookingId, newStatus) {
    const booking = (MockData.shopReservations || []).find(r => r.id === bookingId);
    if (!booking) return;
    booking.status = newStatus;
    if (newStatus === 'checked_in' && (!booking.table || booking.table === 'Auto' || booking.table === '—')) {
      booking.table = 'T-03';
    }
    if (typeof showToast === 'function') {
      const titleKey = newStatus === 'confirmed' ? 's01_reservation_confirmed' :
        newStatus === 'checked_in' ? 's01_guest_checked_in' :
        newStatus === 'completed' ? 's01_reservation_completed' : 's01_status_updated';
      const msg = t('s01_status_operation_message', {
        name: booking.name,
        id: booking.id,
        status: t(`s01_status_${newStatus}`)
      });
      const title = t(titleKey);
      showToast('success', title, msg);
    }
    render();
  }

  // Operational state tracking for scanability, phone privacy, and contextual menus
  const unmaskedPhones = new Set();
  const expandedCardIds = new Set();
  let activeMoreMenuId = null;

  function getOperationalStatus(b) {
    if (!b) return 'confirmed';
    if (b.is_conflict || b.status === 'sync_conflict') return 'sync_conflict';
    if (b.status === 'cancelled') return 'cancelled';
    if (b.status === 'no_show') return 'no_show';
    if (b.status === 'completed') return 'completed';

    if (b.status === 'pending') {
      return 'pending_approval';
    }

    const notesLower = (b.notes || '').toLowerCase();
    const isNotesSeated = notesLower.includes('seated and currently dining') || notesLower.includes('seated') || notesLower.includes('dining');
    if (b.seated_at || isNotesSeated) {
      return 'seated';
    }

    if (b.checked_in_at || b.status === 'checked_in') {
      const hasTable = b.table && b.table !== '—' && b.table !== 'Auto' && b.table !== 'Unassigned';
      if (hasTable) {
        return 'table_assigned';
      }
      return 'checked_in';
    }

    if (b.arrived_at) {
      return 'arrived';
    }

    return 'confirmed';
  }

  function markArrived(bookingId) {
    const booking = (MockData.shopReservations || []).find(r => r.id === bookingId);
    if (!booking) return;
    booking.arrived_at = Date.now();
    booking.notes = (booking.notes || '').replace(/Arriving soon.*/i, '').trim();
    if (typeof showToast === 'function') {
      showToast('info', t('s01_guest_arrived'), t('s01_guest_arrived_desc', { name: booking.name, guests: booking.guests }));
    }
    render();
  }

  function checkIn(bookingId) {
    const booking = (MockData.shopReservations || []).find(r => r.id === bookingId);
    if (!booking) return;
    booking.status = 'checked_in';
    booking.checked_in_at = Date.now();
    if (typeof showToast === 'function') {
      showToast('success', t('s01_guest_checked_in'), t('s01_checked_in_success', { name: booking.name }));
    }
    render();
  }

  function seatGuests(bookingId) {
    const booking = (MockData.shopReservations || []).find(r => r.id === bookingId);
    if (!booking) return;
    booking.status = 'checked_in';
    booking.seated_at = Date.now();
    booking.notes = t('s01_notes_seated');
    if (typeof showToast === 'function') {
      showToast('success', t('s01_guests_seated'), t('s01_guests_seated_desc', { name: booking.name, table: booking.table }));
    }
    render();
  }

  function completeService(bookingId) {
    const booking = (MockData.shopReservations || []).find(r => r.id === bookingId);
    if (!booking) return;
    booking.status = 'completed';
    booking.completed_at = Date.now();
    booking.notes = t('s01_notes_dining_completed');
    if (typeof showToast === 'function') {
      showToast('success', t('s01_service_completed'), t('s01_service_completed_desc', { table: booking.table }));
    }
    render();
  }

  function verifyPhone(bookingId) {
    const booking = (MockData.shopReservations || []).find(r => r.id === bookingId);
    if (!booking) return;
    booking.guest_phone_verified_at = new Date().toISOString();
    booking.attention_needed = false;
    booking.status = 'confirmed';
    if (typeof showToast === 'function') {
      showToast('success', t('s01_phone_verified'), t('s01_phone_verified_desc', { name: booking.name }));
    }
    render();
  }

  function reviewApproval(bookingId) {
    const booking = (MockData.shopReservations || []).find(r => r.id === bookingId);
    if (!booking) return;
    booking.status = 'confirmed';
    if (typeof showToast === 'function') {
      showToast('success', t('s01_reservation_approved'), t('s01_reservation_approved_desc', { name: booking.name }));
    }
    render();
  }

  function resolveConflict(bookingId) {
    const booking = (MockData.shopReservations || []).find(r => r.id === bookingId);
    if (!booking) return;
    booking.is_conflict = false;
    booking.status = 'confirmed';
    booking.table = 'T-04';
    booking.notes = t('s01_notes_conflict_resolved');
    if (typeof showToast === 'function') {
      showToast('success', t('s01_sync_conflict_resolved'), t('s01_sync_conflict_resolved_desc', { name: booking.name }));
    }
    render();
  }

  function assignTable(bookingId) {
    const booking = (MockData.shopReservations || []).find(r => r.id === bookingId);
    if (!booking) return;
    if (!booking.table || booking.table === '—' || booking.table === 'Auto' || booking.table === 'Unassigned') {
      booking.table = 'T-02';
    }
    if (typeof showToast === 'function') {
      showToast('info', t('s01_table_assigned'), t('s01_table_assigned_desc', { table: booking.table, name: booking.name }));
    }
    render();
  }

  function cancelBooking(bookingId) {
    const booking = (MockData.shopReservations || []).find(r => r.id === bookingId);
    if (!booking) return;
    booking.status = 'cancelled';
    booking.notes = t('s01_notes_cancelled');
    if (typeof showToast === 'function') {
      showToast('info', t('s01_reservation_cancelled'), t('s01_reservation_cancelled_desc', { name: booking.name }));
    }
    activeMoreMenuId = null;
    render();
  }

  function markNoShow(bookingId) {
    const booking = (MockData.shopReservations || []).find(r => r.id === bookingId);
    if (!booking) return;
    booking.status = 'no_show';
    booking.notes = t('s01_notes_no_show');
    if (typeof showToast === 'function') {
      showToast('warning', t('s01_marked_no_show'), t('s01_marked_no_show_desc', { name: booking.name }));
    }
    activeMoreMenuId = null;
    render();
  }

  function reopenBooking(bookingId) {
    const booking = (MockData.shopReservations || []).find(r => r.id === bookingId);
    if (!booking) return;
    booking.status = 'confirmed';
    booking.arrived_at = Date.now();
    booking.notes = t('s01_notes_reopened');
    if (typeof showToast === 'function') {
      showToast('success', t('s01_booking_reopened'), t('s01_booking_reopened_desc', { name: booking.name }));
    }
    activeMoreMenuId = null;
    render();
  }

  function togglePhoneMask(bookingId, event) {
    if (event) event.stopPropagation();
    if (unmaskedPhones.has(bookingId)) {
      unmaskedPhones.delete(bookingId);
    } else {
      unmaskedPhones.add(bookingId);
    }
    render();
  }

  function isPhoneUnmasked(bookingId) {
    return unmaskedPhones.has(bookingId);
  }

  function formatMaskedPhone(phone, isUnmasked) {
    if (!phone) return (typeof MockData !== 'undefined' && MockData.shopPortalConfig && MockData.shopPortalConfig.maskedPhoneFallback) || '••••••••';
    if (isUnmasked) return phone;
    const clean = phone.trim();
    if (clean.length > 8) {
      const start = clean.substring(0, 4);
      const end = clean.substring(clean.length - 4);
      return `${start} •••• ${end}`;
    }
    return '••••••••';
  }

  function toggleMoreMenu(bookingId, event) {
    if (event) event.stopPropagation();
    activeMoreMenuId = (activeMoreMenuId === bookingId) ? null : bookingId;
    render();
  }

  function closeMoreMenu() {
    if (activeMoreMenuId !== null) {
      activeMoreMenuId = null;
      render();
    }
  }

  function toggleMobileAccordion(bookingId, event) {
    if (event) event.stopPropagation();
    if (expandedCardIds.has(bookingId)) {
      expandedCardIds.delete(bookingId);
    } else {
      expandedCardIds.add(bookingId);
    }
    render();
  }

  function isCardExpanded(bookingId) {
    return expandedCardIds.has(bookingId);
  }

  function handleQuickAction(bookingId, currentStatus, event) {
    if (event) event.stopPropagation();
    const opStatus = getOperationalStatus((MockData.shopReservations || []).find(r => r.id === bookingId));
    if (opStatus === 'pending_approval') reviewApproval(bookingId);
    else if (opStatus === 'sync_conflict') resolveConflict(bookingId);
    else if (opStatus === 'confirmed') markArrived(bookingId);
    else if (opStatus === 'arrived') checkIn(bookingId);
    else if (opStatus === 'checked_in') assignTable(bookingId);
    else if (opStatus === 'table_assigned') seatGuests(bookingId);
    else if (opStatus === 'seated') completeService(bookingId);
    else openBookingModal(bookingId);
  }

  function openBookingModal(bookingId) {
    if (typeof ScreenS09A !== 'undefined' && typeof ScreenS09A.open === 'function') {
      ScreenS09A.open(bookingId, () => render());
    } else {
      Router.navigate(`/shop/ledger?id=${bookingId}`);
    }
  }

  function showSuspensionCustomerDialog() {}
  function dispatchSuspensionAlerts() {}

  // --- Scenario State Tracking & Telemetry ---
  let currentScenario = 'active';

  // --- StateDock Scenario Presets per BD §3.27 ---
  function applyDemoState(stateKey) {
    currentScenario = stateKey;
    try {
      if (stateKey === 'active') {
        restoreEmptyBookingsScenario();
        try {
          localStorage.setItem('s09_offline', 'false');
          localStorage.setItem('shop_user_role', 'shop_owner');
        } catch (e) {}
        syncGatekeeper('hours', true);
        syncGatekeeper('tables', true);
        syncGatekeeper('menu', true);
        syncGatekeeper('staff', true);
        restoreActionTasks();
        changeShopStatus('active');
      } else if (stateKey === 'action_clear') {
        clearAllActionTasks();
      } else if (stateKey === 'empty_bookings_today') {
        restoreEmptyBookingsScenario();
        changeShopStatus('active');
        enterEmptyBookingsScenario();
      } else if (stateKey === 'approved') {
        try {
          localStorage.setItem('s09_offline', 'false');
          localStorage.setItem('shop_user_role', 'shop_owner');
        } catch (e) {}
        changeShopStatus('approved');
      } else if (stateKey === 'publishing_requirements_unmet') {
        try {
          localStorage.setItem('s09_offline', 'false');
          localStorage.setItem('shop_user_role', 'shop_owner');
        } catch (e) {}
        setGatekeeper('hours', false);
        setGatekeeper('tables', false);
        setGatekeeper('menu', false);
        setGatekeeper('staff', false);
        changeShopStatus('approved');
      } else if (stateKey === 'onboarding_0_of_3') {
        try {
          localStorage.setItem('s09_offline', 'false');
          localStorage.setItem('shop_user_role', 'shop_owner');
        } catch (e) {}
        setGatekeeper('hours', false);
        setGatekeeper('tables', false);
        setGatekeeper('menu', false);
        changeShopStatus('approved');
      } else if (stateKey === 'onboarding_2_of_3') {
        try {
          localStorage.setItem('s09_offline', 'false');
          localStorage.setItem('shop_user_role', 'shop_owner');
        } catch (e) {}
        setGatekeeper('hours', true);
        setGatekeeper('tables', true);
        setGatekeeper('menu', false);
        changeShopStatus('approved');
      } else if (stateKey === 'onboarding_3_of_3') {
        try {
          localStorage.setItem('s09_offline', 'false');
          localStorage.setItem('shop_user_role', 'shop_owner');
        } catch (e) {}
        setGatekeeper('hours', true);
        setGatekeeper('tables', true);
        setGatekeeper('menu', true);
        changeShopStatus('approved');
      } else if (stateKey === 'suspended') {
        try {
          localStorage.setItem('s09_offline', 'false');
          localStorage.setItem('shop_user_role', 'shop_owner');
        } catch (e) {}
        changeShopStatus('suspended');
      } else if (stateKey === 'offline') {
        restoreEmptyBookingsScenario();
        try {
          localStorage.setItem('s09_offline', 'true');
        } catch (e) {}
        if (typeof showToast === 'function') {
          showToast('warning', t('s01_toast_offline_active'), t('s01_toast_offline_desc'));
        }
        render();
      } else if (stateKey === 'staff_view') {
        restoreEmptyBookingsScenario();
        try {
          localStorage.setItem('s09_offline', 'false');
        } catch (e) {}
        changeUserRole('shop_staff');
      } else if (stateKey === 'stale_cache') {
        restoreEmptyBookingsScenario();
        toggleForceStale(true);
        if (typeof showToast === 'function') {
          showToast('warning', t('s01_toast_stale_active'), t('s01_toast_stale_desc'));
        }
      } else if (stateKey === 'closed') {
        try {
          localStorage.setItem('s09_offline', 'false');
          localStorage.setItem('shop_user_role', 'shop_owner');
        } catch (e) {}
        changeShopStatus('closed');
      } else if (stateKey.startsWith('contract_')) {
        const mode = stateKey.replace('contract_', '');
        setContractUsageMode(mode);
      }
    } catch (e) {
      console.error('Error applying S-01 demo state:', e);
    }
    if (typeof StateDock !== 'undefined' && typeof StateDock.refresh === 'function') {
      StateDock.refresh();
    }
  }

  const demoStates = {
    screenId: 'S-01',
    title: 'Shop Dashboard (S-01) States',
    inlineSubtitles: true,
    hideHelpButtons: true,
    currentState: () => {
      return currentScenario || 'active';
    },
    actions: [
      {
        label: 'Reset Simulation Baseline',
        icon: 'refresh',
        primary: true,
        helpMm: 'ဆိုင်ဒိုင်ခွက်နှင့် လုပ်ငန်းလည်ပတ်မှု အခြေအနေများကို မူလအတိုင်း ပြန်လည်ထားရှိခြင်း',
        action: () => {
          currentScenario = 'active';
          restoreEmptyBookingsScenario();
          try {
            localStorage.removeItem('s01_shop_status');
            localStorage.removeItem('shop_user_role');
            localStorage.removeItem('s01_contract_usage_mode');
            localStorage.removeItem('s09_offline');
            localStorage.removeItem('s01_gate_hours');
            localStorage.removeItem('s01_gate_tables');
            localStorage.removeItem('s01_gate_menu');
                      } catch (e) {}
          shopStatus = 'active';
          s01ActionCenterCleared = false;
          s01ActionCenterOverride = null;
          gateHours = true;
          gateTables = true;
          gateMenu = true;
                    isLiveStreamActive = true;
          if (typeof LiveStreamEngine !== 'undefined' && LiveStreamEngine.start) {
            LiveStreamEngine.start();
          }
          if (typeof showToast === 'function') {
            showToast('success', 'Simulation Reset', 'Restored to baseline. Auto wave simulation restarted.');
          }
          render();
        }
      },
      {
        label: 'Run UI Checks',
        icon: 'activity',
        helpMm: 'S-01 မျက်နှာပြင်၏ အဓိကလုပ်ဆောင်ချက် ၈ ချက်ကို အလိုအလျောက် စစ်ဆေးပြသခြင်း',
        action: () => runS01Checks()
      },
      {
        label: '1-Click Clear Action Center (Zero State)',
        icon: 'checkCircle',
        helpMm: 'လုပ်ဆောင်ရန် အရေးကြီးသည့် လုပ်ငန်းအားလုံးကို တစ်ချက်နှိပ်၍ ပြီးပြတ်စေခြင်း',
        action: () => clearAllActionTasks()
      },
      {
        label: '1-Click Restore Urgent Tasks (Default)',
        icon: 'alertTriangle',
        helpMm: 'ချက်ချင်းဆောင်ရွက်ရန် လိုအပ်သော အရေးကြီး ကြိုတင်စာရင်းများကို ပြန်လည်ဖော်ပြခြင်း',
        action: () => restoreActionTasks()
      },
      {
        label: () => (typeof LiveStreamEngine !== 'undefined' && LiveStreamEngine.isAutoLive && LiveStreamEngine.isAutoLive())
          ? 'Pause Auto Wave Simulation'
          : 'Resume Auto Wave Simulation',
        icon: () => (typeof LiveStreamEngine !== 'undefined' && LiveStreamEngine.isAutoLive && LiveStreamEngine.isAutoLive())
          ? 'pause'
          : 'play',
        helpMm: 'ဧည့်သည်ကြိုတင်စာရင်း အဝင်အထွက် သဘာဝအတိုင်း အလိုအလျောက် လှုပ်ရှားမှုကို ဖွင့်/ပိတ်ခြင်း',
        action: () => toggleLiveSimulation()
      },
      {
        label: '1-Click Realtime Booking (+1)',
        icon: 'sparkles',
        helpMm: 'အွန်လိုင်းမှ ချက်ချင်း ကြိုတင်စာရင်းအသစ် ၁ ခု ထပ်မံရောက်ရှိလာခြင်းကို စမ်းသပ်ခြင်း',
        action: () => simulateRealtimeBooking()
      },
      {
        label: '1-Click Guest Check-in (+1)',
        icon: 'checkCircle',
        helpMm: 'ရောက်ရှိလာသော ဧည့်သည်အား စားပွဲနေရာချထားပြီး Check-in လုပ်ဆောင်ခြင်း',
        action: () => simulateQuickCheckIn()
      },
      {
        label: '1-Click Table Cleared (Complete)',
        icon: 'check',
        helpMm: 'စားသောက်ပြီး ဧည့်သည်ထွက်ခွာ၍ စားပွဲရှင်းလင်းပြီးစီးကြောင်း မှတ်တမ်းတင်ခြင်း',
        action: () => simulateTableCompletion()
      },
      {
        label: '1-Click Pending Booking (+1)',
        icon: 'clock',
        helpMm: 'ဆိုင်မှ အတည်ပြုပေးရန် စောင့်ဆိုင်းနေသော ကြိုတင်စာရင်း ၁ ခု ဖန်တီးခြင်း',
        action: () => simulatePendingBooking()
      },
      {
        label: '1-Click Approve Pending (-1)',
        icon: 'checkCircle',
        helpMm: 'စောင့်ဆိုင်းနေသော ကြိုတင်စာရင်းကို အတည်ပြုပေးခြင်း',
        action: () => simulateApprovePending()
      },
      {
        label: 'Toggle Network Mode',
        icon: 'refresh',
        helpMm: 'အင်တာနက် အွန်လိုင်းနှင့် အော့ဖ်လိုင်း အခြေအနေတို့အကြား အပြန်အလှန် ပြောင်းလဲခြင်း',
        action: () => {
          let isOff = false;
          try {
            isOff = localStorage.getItem('s09_offline') === 'true';
            localStorage.setItem('s09_offline', (!isOff).toString());
          } catch (e) {}
          if (typeof showToast === 'function') {
            showToast('info', !isOff ? 'Network Mode: Offline' : 'Network Mode: Online',
              !isOff ? 'Disconnected. Local queueing enabled.' : 'Connected. Real-time sync resumed.');
          }
          render();
        }
      },
      {
        label: 'Test Unmet Publishing Requirements',
        icon: 'alertCircle',
        helpMm: 'ဆိုင်လွှင့်တင်ရန် လိုအပ်ချက်များ မပြည့်စုံသည့် သတိပေးချက် မက်ဆေ့ခ်ျကို စစ်ဆေးပြသခြင်း',
        action: () => testPublishingRequirementsMessage()
      }
    ],
    states: [
      // === Lifecycle & Gatekeepers ===
      {
        id: 'onboarding_0_of_3',
        label: '[Publishing Gates] 0/3 Incomplete (Fresh Approved Shop - BD §3.27.1)',
        icon: 'clock',
        helpMm: 'ဆိုင်သစ်စတင်ဖွင့်လှစ်ခြင်း - သတ်မှတ်ချက် ၃ ချက်စလုံး မပြည့်စုံသေးသည့် အခြေအနေ (BD §3.27.1)',
        apply: () => applyDemoState('onboarding_0_of_3')
      },
      {
        id: 'onboarding_2_of_3',
        label: '[Publishing Gates] 2/3 Setup Completed (Menu Needed - BD §3.27.1)',
        icon: 'refresh',
        helpMm: 'ဖွင့်ချိန်နှင့် စားပွဲပြင်ဆင်ပြီး မီနူးအချက်အလက် ထပ်မံဖြည့်သွင်းရန် လိုအပ်သည့် အခြေအနေ (BD §3.27.1)',
        apply: () => applyDemoState('onboarding_2_of_3')
      },
      {
        id: 'onboarding_3_of_3',
        label: '[Publishing Gates] 3/3 Launch Ready (Ready to Publish - BD §3.27.1)',
        icon: 'sparkles',
        helpMm: 'ဆိုင်ဖွင့်သတ်မှတ်ချက် ၃ ချက်စလုံး ပြည့်စုံပြီး လွှင့်တင်ရန် အသင့်ဖြစ်သည့် အခြေအနေ (BD §3.27.1)',
        apply: () => applyDemoState('onboarding_3_of_3')
      },
      {
        id: 'publishing_requirements_unmet',
        label: '[Lifecycle & Setup] Publishing Requirements Unmet (Message Test)',
        icon: 'alertCircle',
        helpMm: 'ဆိုင်လွှင့်တင်ရန် လိုအပ်ချက်များ မပြည့်စုံသေးကြောင်း သတိပေးချက် စစ်ဆေးခြင်း',
        apply: () => applyDemoState('publishing_requirements_unmet')
      },
      {
        id: 'approved',
        label: '[Lifecycle & Setup] Preparation & Gatekeepers',
        icon: 'settings',
        helpMm: 'ဆိုင်ဖွင့်ပြင်ဆင်မှုအဆင့်နှင့် စတင်အသုံးပြုခြင်း ဂိတ်ကီးပါး ၄ ချက် စီမံခြင်း',
        apply: () => applyDemoState('approved')
      },
      {
        id: 'suspended',
        label: '[Lifecycle & Setup] Suspended (Customer Protection Protocol)',
        icon: 'alertTriangle',
        helpMm: 'ဝန်ဆောင်မှုရပ်ဆိုင်းခံရပြီး ကြိုတင်စာရင်းများကို အလိုအလျောက် အကြောင်းကြားသည့် အခြေအနေ',
        apply: () => applyDemoState('suspended')
      },
      {
        id: 'closed',
        label: '[Lifecycle & Setup] Closed (Contract Termination Processing)',
        icon: 'shield',
        helpMm: 'စာချုပ်ရပ်စဲပြီး လုပ်ငန်းအပြီးပိတ်သိမ်းခြင်း လုပ်ငန်းစဉ် အခြေအနေ',
        apply: () => applyDemoState('closed')
      },

      // === Operations & Live Sync ===
      {
        id: 'active',
        label: '[Live & Operations] Urgent Tasks Active (Default Live Dashboard)',
        icon: 'alertTriangle',
        helpMm: 'ပုံမှန် လုပ်ငန်းလည်ပတ်မှု - ချက်ချင်းဆောင်ရွက်ရန် လိုအပ်သော ကြိုတင်စာရင်းများနှင့် လုပ်ငန်းစဉ်များ',
        apply: () => applyDemoState('active')
      },
      {
        id: 'action_clear',
        label: '[Live & Operations] Action Center: All Tasks Clear (Zero State)',
        icon: 'checkCircle',
        helpMm: 'ဆောင်ရွက်ရန်ကျန်ရှိသော လုပ်ငန်းစဉ်အားလုံး ပြီးပြတ်ရှင်းလင်းသွားသည့် အခြေအနေ',
        apply: () => applyDemoState('action_clear')
      },
      {
        id: 'empty_bookings_today',
        label: '[Live & Operations] Zero Bookings Today (Empty State)',
        icon: 'calendar',
        helpMm: 'ယနေ့အတွက် ကြိုတင်စာရင်းသွင်းမှု မရှိသေးဘဲ ကြိုတင်စာရင်းလင့်ခ် ရယူရန် ညွှန်ပြသည့် အခြေအနေ',
        apply: () => applyDemoState('empty_bookings_today')
      },
      {
        id: 'offline',
        label: '[Live & Operations] Offline Mode (Local Queue Simulation)',
        icon: 'alertTriangle',
        helpMm: 'အင်တာနက်လိုင်းပြတ်တောက်နေချိန် ဒေသတွင်း သိမ်းဆည်းထားပြီး ပြန်ချိတ်ချိန်တွင် စင့်ခ်လုပ်မည့် အခြေအနေ',
        apply: () => applyDemoState('offline')
      },
      {
        id: 'staff_view',
        label: '[Live & Operations] Staff Member View (Restricted Role)',
        icon: 'shield',
        helpMm: 'ဆိုင်ဝန်ထမ်းအဆင့် ကြည့်ရှုမှု - ဆိုင်ပိုင်ရှင် သီးသန့်လုပ်ပိုင်ခွင့်များကို ကန့်သတ်ထားသည့် အခြေအနေ',
        apply: () => applyDemoState('staff_view')
      },
      {
        id: 'stale_cache',
        label: '[Live & Operations] Stale Cache Warning (>2h Aging Simulation)',
        icon: 'clock',
        helpMm: 'ဒေတာနောက်ဆုံးရယူချိန် ၂ နာရီကျော်လွန်၍ အချက်အလက် ဟောင်းနွမ်းနေကြောင်း သတိပေးချက်',
        apply: () => applyDemoState('stale_cache')
      },

      // === Contract & Billing Plans (BD v2.5 / 2026-10-25 No.78, No.81) ===
      {
        id: 'contract_trial',
        label: '[Contract & Plan] Free Trial (Active Period)',
        icon: 'creditCard',
        helpMm: 'အခမဲ့ စမ်းသပ်ကာလ ၆၀ ရက်အတွင်း Standard အတိုင်း အသုံးပြုနိုင်သည့် အခြေအနေ',
        apply: () => applyDemoState('contract_trial')
      },
      {
        id: 'contract_trial_warning',
        label: '[Contract & Plan] Trial Ending Soon (Grace Period Alert)',
        icon: 'clock',
        helpMm: 'အခမဲ့ စမ်းသပ်ကာလ ကုန်ဆုံးရန် နီးကပ်နေပြီး ပလန်ရွေးချယ်ရန် သတိပေးသည့် အခြေအနေ',
        apply: () => applyDemoState('contract_trial_warning')
      },
      {
        id: 'contract_trial_ended',
        label: '[Contract & Plan] Trial Ended (Booking Acceptance Blocked)',
        icon: 'alertTriangle',
        helpMm: 'စမ်းသပ်ကာလ ကုန်ဆုံးသွားပြီး ကြိုတင်စာရင်း လက်ခံမှု ရပ်တန့်သွားသည့် အခြေအနေ',
        apply: () => applyDemoState('contract_trial_ended')
      },
      {
        id: 'contract_starter',
        label: '[Contract & Plan] Starter Plan (Quota Tracking)',
        icon: 'creditCard',
        helpMm: 'စတားတား ပလန် - လစဉ် ကြိုတင်စာရင်း ၇၅ အထိ လက်ခံအသုံးပြုနိုင်သည့် အခြေအနေ',
        apply: () => applyDemoState('contract_starter')
      },
      {
        id: 'contract_standard',
        label: '[Contract & Plan] Standard Plan',
        icon: 'creditCard',
        helpMm: 'စတန်းဒတ် ပလန် - ကန့်သတ်ချက်မရှိ လုပ်ငန်းလည်ပတ်နိုင်သည့် အခြေအနေ',
        apply: () => applyDemoState('contract_standard')
      },
      {
        id: 'contract_cancelled',
        label: '[Contract & Plan] Cancelled Plan (Available until ended_on)',
        icon: 'alertCircle',
        helpMm: 'စာချုပ်ဖျက်သိမ်းပြီး သတ်မှတ်ရက် ended_on အထိ ဆက်လက်အသုံးပြုနိုင်သည့် အခြေအနေ',
        apply: () => applyDemoState('contract_cancelled')
      },
      {
        id: 'contract_loading',
        label: '[Contract & Plan] Contract State Loading (Skeleton)',
        icon: 'clock',
        helpMm: 'စာချုပ်အချက်အလက်များကို ဆာဗာမှ ရယူနေဆဲ အခြေအနေ',
        apply: () => applyDemoState('contract_loading')
      },
      {
        id: 'contract_error',
        label: '[Contract & Plan] Contract Fetch Error (Retry Action)',
        icon: 'alertCircle',
        helpMm: 'စာချုပ်အချက်အလက် ရယူမှု မအောင်မြင်၍ ပြန်လည်ကြိုးစားရန် ပြသသည့် အခြေအနေ',
        apply: () => applyDemoState('contract_error')
      },
      {
        id: 'contract_stale',
        label: '[Contract & Plan] Contract Stale Snapshot',
        icon: 'clock',
        helpMm: 'ကွန်ရက်မရရှိချိန် နောက်ဆုံးရယူခဲ့သော စာချုပ်ဒေတာဟောင်းကို ဖော်ပြသည့် အခြေအနေ',
        apply: () => applyDemoState('contract_stale')
      }
    ],
    renderDiagnostics: () => {
      let isOff = false;
      let role = 'shop_owner';
      try {
        isOff = localStorage.getItem('s09_offline') === 'true';
        role = localStorage.getItem('shop_user_role') || 'shop_owner';
      } catch (e) {}
      const gatesOk = gateHours && gateTables && gateMenu;
      const elapsedHours = (Date.now() - s01LastUpdated) / (1000 * 60 * 60);
      const isStale = s01ForceStale || elapsedHours >= 2;
      return `
        <div style="display:flex;flex-direction:column;gap:4px;">
          <div>Screen: <strong>S-01 (Shop Dashboard)</strong></div>
          <div>Active Scenario: <strong>${currentScenario || 'active'}</strong></div>
          <div>Shop Status: <strong style="color:var(--color-primary);text-transform:capitalize;">${shopStatus}</strong></div>
          <div>Action Center: <strong>${s01ActionCenterCleared ? '<span style="color:var(--color-on-success-container);font-weight:700;">● All Tasks Clear (Zero State)</span>' : '<span style="color:var(--color-error);font-weight:700;">● Urgent Tasks Active</span>'}</strong></div>
          <div>Active Role: <strong>${role === 'shop_owner' ? 'Store Owner (shop_owner)' : 'Store Staff (shop_staff - Read-Only)'}</strong></div>
          <div>Data Freshness: <strong>${isStale ? '<span style="color:var(--color-on-warning-container);font-weight:700;">Stale Cache (&gt;2h)</span>' : '<span style="color:var(--color-on-success-container);font-weight:700;">Live Synced</span>'}</strong></div>
          <div>Setup Gatekeepers: <strong>${gatesOk ? '<span style="color:var(--color-on-success-container);font-weight:700;">All 4 Configured</span>' : '<span style="color:var(--color-on-warning-container);font-weight:700;">Missing Requirements</span>'}</strong></div>
          <div>SSE Live Stream: <strong>${getLiveStreamActive() ? '<span style="color:var(--color-on-success-container);">Subscribed (Push active)</span>' : '<span style="color:var(--color-on-surface-variant);">Paused</span>'}</strong></div>
          <div>Auto Wave Simulation: <strong>${(typeof LiveStreamEngine !== 'undefined' && LiveStreamEngine.isAutoLive && LiveStreamEngine.isAutoLive()) ? '<span style="color:var(--color-on-success-container);font-weight:700;">● Active (Natural Bursts &amp; Lulls)</span>' : '<span style="color:var(--color-on-surface-variant);">Paused</span>'}</strong></div>
          <div>Network Mode: <strong>${isOff ? '<span style="display:inline-flex;align-items:center;gap:4px;color:var(--color-error);"><span style="width:7px;height:7px;border-radius:50%;background:var(--color-error);display:inline-block;"></span> Offline (Local Queue)</span>' : '<span style="display:inline-flex;align-items:center;gap:4px;color:var(--color-on-success-container);"><span style="width:7px;height:7px;border-radius:50%;background:var(--color-success);display:inline-block;"></span> Online (Realtime Sync)</span>'}</strong></div>
          <div>Audit Target: <strong>operation_logs / reservations (BD §3.27)</strong></div>
          <div>UI Checks: <strong>${s01TestResult.status}</strong></div>
          ${s01TestResult.checks.map((check) => `
            <div style="font-size:11px; margin-top:3px; display:flex; align-items:center; gap:6px;">
              <span style="color:${check.passed ? 'var(--color-on-success-container)' : 'var(--color-error)'}; font-weight:700;">[${check.passed ? 'PASS' : 'FAIL'}]</span>
              <span>${check.label}</span>
            </div>
          `).join('')}
        </div>
      `;
    }
  };

  return {
    render,
    scheduleRender,
    getRenderState,
    refreshDashboardData,
    toggleForceStale,
    clearAllActionTasks,
    restoreActionTasks,
    isActionCenterCleared,
    releaseActionCenterForUrgentBooking,
    toggleTableRow: () => {},
    toggleDetails: () => {},
    changeShopStatus,

    changeUserRole,
    simulateRealtimeBooking,
    simulateQuickCheckIn,
    simulateTableCompletion,
    simulateCancellation,
    toggleLiveSimulation,
    startLiveSimulationEngine,
    setGatekeeper,
    syncGatekeeper,
    startAcceptingBookings,
    startPublishing,
    testPublishingRequirementsMessage,
    toggleLiveStream,
    finishBullMqSlotGen,
    cancelBullMqSlotGen,
    showSuspensionCustomerDialog,
    dispatchSuspensionAlerts,
    openBookingModal,
    openQuickWalkInModal: showQuickWalkInModal,
    showQuickWalkInModal,
    openLiveFloorFromWalkIn,
    closeQuickWalkInModal,
    changeWalkInPax,
    setWalkInPax,
    selectWalkInPax: setWalkInPax,
    selectWalkInTable,
    toggleWalkInPreference,
    clearWalkInPreference,
    handleWalkInTableSelectChange,
    filterWalkInZone,
    toggleWalkInShowAll,
    toggleCustomWalkInName,
    submitQuickWalkIn,
    quickSeat,
    quickCheckIn,
    quickComplete,
    updateStatus,
    handleQuickAction,
    getOperationalStatus,
    markArrived,
    checkIn,
    seatGuests,
    completeService,
    verifyPhone: reviewApproval,
    reviewApproval,
    resolveConflict,
    assignTable,
    cancelBooking,
    markNoShow,
    reopenBooking,
    togglePhoneMask,
    isPhoneUnmasked,
    formatMaskedPhone,
    toggleMoreMenu,
    closeMoreMenu,
    activeMoreMenuId: () => activeMoreMenuId,
    toggleMobileAccordion,
    isCardExpanded,
    setContractUsageMode,
    retryContractUsage,
    copyStorefrontUrl,
    downloadStorefrontQr,
    closeCelebrateModal,
    applyDemoState,
    demoStates
  };
})();

if (typeof window !== 'undefined') {
  window.ScreenS01 = ScreenS01;
  window.ScreenS01DemoStates = ScreenS01.demoStates;
  if (typeof StateDock !== 'undefined' && typeof StateDock.register === 'function') {
    StateDock.register('S-01', ScreenS01.demoStates);
    StateDock.register('/shop/dashboard', ScreenS01.demoStates);
    StateDock.register('dashboard', ScreenS01.demoStates);
  }

  // Dismiss open "More" dropdown popover when clicking outside
  document.addEventListener('click', (e) => {
    if (typeof ScreenS01 !== 'undefined' && ScreenS01.activeMoreMenuId && ScreenS01.activeMoreMenuId()) {
      if (!e.target.closest('.s01-more-menu-container') && !e.target.closest('.s01-btn-more')) {
        ScreenS01.closeMoreMenu();
      }
    }
  });

  // Listen to global autolive changes across all screens
  window.addEventListener('ez-autolive-changed', () => {
    const hash = window.location.hash || '';
    const isDashboard = hash.includes('/shop/dashboard') || hash === '' || hash === '#/' || hash === '#/shop';
    if (isDashboard && typeof ScreenS01 !== 'undefined' && typeof ScreenS01.scheduleRender === 'function') {
      ScreenS01.scheduleRender();
    }
  });

  window.addEventListener('ez-booking-received', (e) => {
    const hash = window.location.hash || '';
    if (hash.includes('/shop/dashboard') || hash === '' || hash === '#/' || hash === '#/shop') {
      ScreenS01.scheduleRender({ type: 'received', booking: e && e.detail ? e.detail.booking : null });
    }
  });

  window.addEventListener('ez-booking-updated', (e) => {
    const hash = window.location.hash || '';
    if (hash.includes('/shop/dashboard') || hash === '' || hash === '#/' || hash === '#/shop') {
      ScreenS01.scheduleRender({ type: 'updated', booking: e && e.detail ? e.detail.booking : null });
    }
  });

  window.addEventListener('ez-clock-changed', (e) => {
    const hash = window.location.hash || '';
    if (hash.includes('/shop/dashboard') || hash === '' || hash === '#/' || hash === '#/shop') {
      ScreenS01.scheduleRender({ type: 'clock', detail: e ? e.detail : null });
    }
  });

  window.addEventListener('ez-notification-received', (e) => {
    const hash = window.location.hash || '';
    if (hash.includes('/shop/dashboard') || hash === '' || hash === '#/' || hash === '#/shop') {
      ScreenS01.scheduleRender({ type: 'notification', detail: e ? e.detail : null });
    }
  });
}

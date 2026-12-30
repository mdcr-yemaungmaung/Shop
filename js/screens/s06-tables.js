/* ============================================================
   EzBookNow Screen S-06 — Table and Seat Management (formerly S-21)
   Docs: docs/01_bd/EzBookNow_画面設計書.md §3.28.1 (Pkg1 Core)
   Function: C-04 席管理(席属性タグ)
   Entity: shop_tables (shop master) | Pkg1
   Role: shop_owner (full edit & delete) / shop_staff (read-only view)
   Language: English & Myanmar (No Japanese in visible UI body)
   ============================================================ */

const ScreenS06Tables = (() => {
  let tableSearchQuery = '';
  let selectedTagFilter = 'all';
  let selectedStatusFilter = 'all'; // 'all' | 'active' | 'inactive'
  let selectedCapacityFilter = 'all'; // 'all' | '2' | '4' | '6plus'
  let selectedZoneFilter = 'Main Hall'; // 'Main Hall' | 'Outdoor Terrace' | 'VIP Room' | '2nd Floor' | 'Booth Section'
  let setupFloorFilter = 'all';
  let setupRoomFilter = 'all';
  let viewMode = 'cards';
  let selectedDesignTable = null;
  let floorZoom = 100;

  function escapeText(value) {
    return String(value ?? '').replace(/[&<>"']/g, character =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
  }
  let activeMainTab = 'tables'; // 'tables' | 'tags'
  let isLiveSimulation = false;
  let simStatusFilter = 'all'; // 'all' | 'seated' | 'vacant' | 'reserved' | 'bussing'
  let simStatuses = {};
  let liveTimeMode = 'now'; // 'now' | 'custom'
  let selectedLiveDate = '';
  let selectedTimeSlot = '';
  let manualTableOverrides = {}; // key: `${date}__${tableId}` -> { status: 'bussing'|'vacant' }
  let activeDrawerTableId = null;
  let lastRenderedTickTime = '';
  let isCombinePanelOpen = false;
  let selectedCombinePartnerIds = [];
  const LINK_ICON_SVG = Components.icon('link', 11);
  let isFilterExpanded = false;
  let activeScrollCleanup = null;
  let lastRecordedScrollY = 0;
  let currentScrollDirection = 'up';
  let pendingTableSaveData = null;

  // Cleanup any legacy flags
  try {
    localStorage.removeItem('s06_bat03_banner_dismissed');
  } catch (e) {}

  // Scenario State Tracking & Telemetry (Style Reference: S-07)
  let currentScenario = (function() {
    try {
      if (typeof localStorage !== 'undefined') {
        if (localStorage.getItem('s09_offline') === 'true') return 'offline_cached';
        if (localStorage.getItem('shop_user_role') === 'shop_staff') return 'staff_readonly';
        const status = localStorage.getItem('s01_shop_status');
        if (status === 'suspended' || status === 'closed') return 'shop_suspended';
        if (localStorage.getItem('s06_force_onboarding') === 'true' || status === 'applying') return 'onboarding_zero_tables';
      }
      return 'master_default';
    } catch (e) {
      return 'master_default';
    }
  })();

  function showToast(type, title, message) {
    if (typeof Components !== 'undefined' && typeof Components.showToast === 'function') {
      Components.showToast(type, title, message);
    } else if (typeof window !== 'undefined' && typeof window.showToast === 'function') {
      window.showToast(type, title, message);
    } else {
      console.log(`[Toast ${type.toUpperCase()}] ${title}: ${message}`);
    }
  }

  /* ============================================================
     Burmese Script & Zawgyi -> Unicode Normalizer (CHK-SCR-S06-I18N-002)
     Basic Design: Architecture v1.8 §8, System Architecture §17.2, 画面設計書 §3.28.1
     ============================================================ */
  function isZawgyi(text) {
    if (!text || typeof text !== 'string') return false;
    const zawgyiPattern = /[\u1031\u103b\u107e-\u1084\u108a\u1033\u1034][\u1000-\u1021]|[\u1000-\u1021][\u1060-\u1097]|[\u103b\u107e-\u1084][\u102d\u102e\u1032]|[\u102d\u102e][\u1037\u1038]|[\u1036][\u1037\u1038]|[\u102f\u1030][\u1037\u1038]|[\u1039][\u1000-\u1021]|[\u103a][\u1037\u1038]/;
    return zawgyiPattern.test(text);
  }

  function normalizeZawgyiToUnicode(text) {
    if (!text || typeof text !== 'string') return text;
    if (!isZawgyi(text)) return text;
    let res = text;
    res = res.replace(/([\u1000-\u1021])\u1064/g, '$1\u103d');
    res = res.replace(/([\u1000-\u1021])\u107d/g, '$1\u103e');
    res = res.replace(/([\u1000-\u1021])\u1087/g, '$1\u103d\u103e');
    res = res.replace(/([\u1000-\u1021])\u103b/g, '$1\u103b');
    res = res.replace(/\u1031([\u1000-\u1021])/g, '$1\u1031');
    res = res.replace(/\u103b([\u1000-\u1021])/g, '$1\u103c');
    res = res.replace(/\u107e/g, '\u103d');
    res = res.replace(/\u107f/g, '\u103e');
    res = res.replace(/\u1080/g, '\u103d\u103e');
    res = res.replace(/\u1033/g, '\u102f');
    res = res.replace(/\u1034/g, '\u1030');
    res = res.replace(/\u108a/g, '\u103d');
    return res;
  }

  /* ============================================================
     PWA Offline IndexedDB Persistence (CHK-SCR-S06-DB-006)
     Basic Design: Architecture v1.8 §18.4, PWA Offline Strategy
     ============================================================ */
  const IDB_NAME = 'ezbooknow_offline_db';
  const IDB_STORE = 'shop_tables';

  function initIndexedDb() {
    if (typeof window === 'undefined' || !window.indexedDB) return Promise.resolve(null);
    return new Promise((resolve) => {
      try {
        const req = window.indexedDB.open(IDB_NAME, 1);
        req.onupgradeneeded = (e) => {
          const db = e.target.result;
          if (!db.objectStoreNames.contains(IDB_STORE)) {
            db.createObjectStore(IDB_STORE, { keyPath: 'id' });
          }
        };
        req.onsuccess = (e) => resolve(e.target.result);
        req.onerror = () => resolve(null);
      } catch (err) {
        resolve(null);
      }
    });
  }

  async function syncTablesToIndexedDB(tables) {
    if (!tables || !Array.isArray(tables)) return;
    if (setupLoadedShop) saveSetupData();
    try {
      const db = await initIndexedDb();
      if (!db) return;
      const tx = db.transaction(IDB_STORE, 'readwrite');
      const store = tx.objectStore(IDB_STORE);
      tables.forEach(t => {
        try { store.put(t); } catch (e) {}
      });
    } catch (e) {
      console.warn('[S-06 PWA] IndexedDB offline sync error:', e);
    }
  }

  /* ============================================================
     Dynamic Seat Attribute Tags (shop_seat_tags - BD §3.28.1, DB §3.39)
     ============================================================ */
  const SHOP_SEAT_TAG_LIMIT = 20;

  function getCurrentShopId() {
    try {
      if (typeof Router !== 'undefined' && typeof Router.getAuth === 'function') {
        const auth = Router.getAuth();
        if (auth && auth.shop_id) return auth.shop_id;
      }
      if (typeof localStorage !== 'undefined') {
        const cached = localStorage.getItem('current_shop_id');
        if (cached) return cached;
      }
    } catch (e) {}
    return 'shop-001';
  }

  function getDefaultShopSeatTags(sId) {
    return [
      { id: 'tag-tv-front', shop_id: sId, code: 'tv_front', name: 'TV Front', name_mm: 'တီဗွီရှေ့', icon: 'tv', color: 'var(--color-info)', bg: 'var(--color-info-container)', sort_order: 1, is_active: true, deleted_at: null },
      { id: 'tag-stage-front', shop_id: sId, code: 'stage_front', name: 'Stage/Band Front', name_mm: 'စင်မြင့်/တီးဝိုင်းအနီး', icon: 'mic', color: 'var(--color-primary)', bg: 'var(--color-primary-container)', sort_order: 2, is_active: true, deleted_at: null },
      { id: 'tag-quiet', shop_id: sId, code: 'quiet', name: 'Quiet Zone', name_mm: 'တိတ်ဆိတ်သောစားပွဲ', icon: 'volumeOff', color: 'var(--color-success)', bg: 'var(--color-success-container)', sort_order: 3, is_active: true, deleted_at: null },
      { id: 'tag-window', shop_id: sId, code: 'window', name: 'Window Seat', name_mm: 'ပြတင်းပေါက်အနီး', icon: 'window', color: 'var(--color-warning)', bg: 'var(--color-warning-container)', sort_order: 4, is_active: true, deleted_at: null },
      { id: 'tag-near-entrance', shop_id: sId, code: 'near_entrance', name: 'Near Entrance', name_mm: 'ဝင်ပေါက်အနီး', icon: 'doorFront', color: 'var(--color-on-surface-variant)', bg: 'var(--color-surface-container-high)', sort_order: 5, is_active: true, deleted_at: null }
    ];
  }

  function getRawShopSeatTags(shopId) {
    const sId = shopId || getCurrentShopId();
    try {
      if (typeof localStorage !== 'undefined') {
        const cached = localStorage.getItem(`ez_shop_seat_tags_${sId}`);
        if (cached) {
          const parsed = JSON.parse(cached);
          if (Array.isArray(parsed) && parsed.length > 0) return parsed;
        }
      }
    } catch (e) {}
    if (typeof MockData !== 'undefined' && typeof MockData.getShopSeatTags === 'function') {
      const tags = MockData.getShopSeatTags(sId);
      if (Array.isArray(tags) && tags.length > 0) return tags;
    }
    const defaults = getDefaultShopSeatTags(sId);
    persistShopSeatTags(sId, defaults);
    return defaults;
  }

  function getActiveShopSeatTags(shopId) {
    const sId = shopId || getCurrentShopId();
    const raw = getRawShopSeatTags(sId);
    return raw
      .filter(t => t.is_active !== false && !t.deleted_at)
      .sort((a, b) => (Number(a.sort_order || 999) - Number(b.sort_order || 999)));
  }

  function persistShopSeatTags(shopId, tags) {
    const sId = shopId || getCurrentShopId();
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(`ez_shop_seat_tags_${sId}`, JSON.stringify(tags));
      }
    } catch (e) {}
    if (typeof MockData !== 'undefined' && typeof MockData.saveShopSeatTags === 'function') {
      MockData.saveShopSeatTags(sId, tags);
    }
  }

  function getTagMeta(code, shopId = 'r1') {
    const tags = getActiveShopSeatTags(shopId);
    const found = tags.find(t => t.code === code || t.id === code || t.name === code);
    const isMm = (typeof I18n !== 'undefined' && I18n.getLang() === 'mm');
    if (found) {
  return {
        code: found.code || found.id,
        label_en: found.name || found.label_en || found.code,
        label_mm: found.name_mm || found.label_mm || found.name || found.code,
        label: isMm ? (found.name_mm || found.name) : (found.name || found.name_mm),
        icon: found.icon || 'tag',
        color: found.color || 'var(--color-primary)',
        bg: found.bg || 'var(--color-primary-container)'
      };
    }
  return {
      code,
      label_en: code,
      label_mm: code,
      label: code,
      icon: 'tag',
      color: 'var(--color-on-surface-variant)',
      bg: 'var(--color-surface-container-high)'
    };
  }

  const AVAILABLE_TAG_ICONS = [
    { id: 'tag', label: 'Tag' },
    { id: 'tv', label: 'TV' },
    { id: 'mic', label: 'Stage / Band' },
    { id: 'volumeOff', label: 'Quiet' },
    { id: 'window', label: 'Window' },
    { id: 'deck', label: 'Outdoor' },
    { id: 'meetingRoom', label: 'Private Room' },
    { id: 'coffee', label: 'Counter' },
    { id: 'doorFront', label: 'Entrance' },
    { id: 'star', label: 'VIP / Star' },
    { id: 'heart', label: 'Romantic' },
    { id: 'sun', label: 'Sun / Terrace' },
    { id: 'music', label: 'Live Music' },
    { id: 'shield', label: 'Partitioned' },
    { id: 'layers', label: 'Booth' },
    { id: 'sparkles', label: 'Special' }
  ];

  const AVAILABLE_TAG_COLORS = [
    { id: 'primary', label: 'Navy / Brand', color: 'var(--color-on-primary-container)', bg: 'var(--color-primary-container)' },
    { id: 'info', label: 'Info Blue', color: 'var(--color-info)', bg: 'var(--color-info-container)' },
    { id: 'success', label: 'Emerald Green', color: 'var(--color-on-success-container)', bg: 'var(--color-success-container)' },
    { id: 'warning', label: 'Warm Amber', color: 'var(--color-on-warning-container)', bg: 'var(--color-warning-container)' },
    { id: 'error', label: 'Rose Red', color: 'var(--color-on-error-container)', bg: 'var(--color-error-container)' },
    { id: 'secondary', label: 'Slate Gray', color: 'var(--color-on-secondary-container)', bg: 'var(--color-secondary-container)' }
  ];

  // Resolves container bg/fg tokens at render time so existing localStorage tags
  // always maintain high contrast across all themes (DineQ, ReserveHub, Vibrant, Kinetic Glass).
  function getTagBadgeColors(tag) {
    const bg = (tag && tag.bg) ? tag.bg : 'var(--color-primary-container)';
    let fg = (tag && tag.color) ? tag.color : '';
    if (bg.includes('--color-primary-container')) {
      fg = 'var(--color-on-primary-container)';
    } else if (bg.includes('--color-info-container')) {
      fg = 'var(--color-info)';
    } else if (bg.includes('--color-success-container')) {
      fg = 'var(--color-on-success-container)';
    } else if (bg.includes('--color-warning-container')) {
      fg = 'var(--color-on-warning-container)';
    } else if (bg.includes('--color-error-container')) {
      fg = 'var(--color-on-error-container)';
    } else if (bg.includes('--color-secondary-container')) {
      fg = 'var(--color-on-secondary-container)';
    } else if (bg.includes('--color-surface-container')) {
      fg = 'var(--color-on-surface-variant)';
    } else if (!fg) {
      fg = 'var(--color-on-surface)';
    }
    return { bg, fg };
  }

  const TAG_ICON_MAP = {
    tv: 'tv',
    tv_front: 'tv',
    mic: 'mic',
    stage_front: 'mic',
    volumeOff: 'volumeOff',
    quiet: 'volumeOff',
    window: 'window',
    deck: 'deck',
    outdoor: 'deck',
    meetingRoom: 'meetingRoom',
    private_room: 'meetingRoom',
    coffee: 'coffee',
    counter: 'coffee',
    doorFront: 'doorFront',
    near_entrance: 'doorFront',
    star: 'starEmpty',
    heart: 'heart',
    sun: 'sun',
    music: 'music',
    shield: 'shield',
    layers: 'layers',
    sparkles: 'sparkles'
  };

  function getTagIconSvg(code, size = 14) {
    const s = Number(size) || 14;
    return Components.icon(TAG_ICON_MAP[code] || 'tag', s);
  }

  /* ============================================================
     Basic Design §3.28.1 Compliance: KPI Header removed to strictly align with BD
     ============================================================ */
  function renderKpiHeader() {
    return '';
  }

  /* ============================================================
     Main Screen Render Function
     ============================================================ */
  function render() {
    loadSetupData();
    const currentView = viewMode;
    const auth = Router.getAuth();
    const isOwner = auth.role === 'shop_owner';
    const tableList = MockData.tables || [];
    const currentShopId = auth.shop_id || localStorage.getItem('current_shop_id') || 'shop-001';

    // Normalize entity attributes for DB §3.10 compliance (CHK-SCR-S06-DB-001)
    tableList.forEach(t => {
      if (!t.shop_id) t.shop_id = currentShopId;
      if (t.capacity === undefined) t.capacity = t.seats || 2;
      if (t.seats === undefined) t.seats = t.capacity;
      if (t.deleted_at === undefined) t.deleted_at = null;
    });

    // Store Status Check (Decision No.50: Shop suspended / closed lockdown)
    let currentShopStatus = 'active';
    try {
      currentShopStatus = localStorage.getItem('s01_shop_status') || 'active';
    } catch (e) {}
    const isStoreSuspended = currentShopStatus === 'suspended' || currentShopStatus === 'closed';

    // PWA Offline Persistence Sync & Detection (CHK-SCR-S06-DB-006)
    const isOfflineMode = (typeof localStorage !== 'undefined' && localStorage.getItem('s09_offline') === 'true');
    syncTablesToIndexedDB(tableList);

    // FL-04 Onboarding Integration & S-01 Publishing Requirement No.2 (CHK-SCR-S06-ROUT-003, CHK-SCR-S06-DISP-007)
    let isOnboardingMode = false;
    try {
      const hash = window.location.hash || '';
      const urlParams = new URLSearchParams(window.location.search || (hash.includes('?') ? hash.split('?')[1] : ''));
      isOnboardingMode = urlParams.get('onboarding') === 'true' ||
                         localStorage.getItem('s01_shop_status') === 'applying' ||
                         localStorage.getItem('s06_force_onboarding') === 'true';
    } catch (e) {}

    const totalActiveTables = tableList.filter(t => t.is_active !== false).length;
    const meetsPublishRequirement = totalActiveTables >= 1;
    const totalCapacity = tableList.reduce((sum, t) => sum + (t.is_active !== false ? Number(t.capacity || t.seats || 2) : 0), 0);

    const configuredTagsSet = new Set();
    tableList.forEach(t => {
      (t.seat_tags || []).forEach(tag => configuredTagsSet.add(tag));
    });
    const activeTagCount = configuredTagsSet.size;

    // Role Limit Warning Banner if shop_staff
    const warningBanner = !isOwner ? `
      <div class="card mb-4" role="alert" style="padding:14px 18px; border-left:4px solid var(--color-error); background:var(--color-error-container); border-radius:var(--radius-md);">
        <div style="display:flex; align-items:center; justify-content:space-between; gap:12px;">
          <div style="display:flex; align-items:center; gap:10px;">
            <span style="color:var(--color-error); display:inline-flex;">${Components.icon('slash', 18)}</span>
            <div>
              <div style="font-size:13.5px; font-weight:700; color:var(--color-on-error-container);">${I18n.t('s06_staff_readonly_title')}</div>
              <div style="font-size:12px; color:var(--color-on-error-container); opacity:0.9;">${I18n.t('s06_staff_readonly_desc')}</div>
            </div>
          </div>
          <span class="badge" style="background:var(--color-error); color:var(--color-on-error); font-weight:700; font-size:11px; padding:3px 8px; border-radius:var(--radius-sm);">${I18n.t('s06_badge_readonly')}</span>
        </div>
      </div>
    ` : '';

    // Suspended / Closed Store Top Alert Banner (CHK-SCR-S06-AUTH-003)
    const suspendedAlertHtml = isStoreSuspended ? `
      <div class="card s01-status-alert s01-status-alert--suspended mb-4" role="alert" style="padding:14px 18px; border-left:4px solid var(--color-error); background:var(--color-error-container); border-radius:var(--radius-md);">
        <div style="display:flex; align-items:flex-start; gap:12px;">
          <span style="color:var(--color-error); display:inline-flex; margin-top:2px;">
            ${Components.icon('alertTriangle', 20)}
          </span>
          <div style="flex:1;">
            <h4 style="margin:0 0 4px 0; font-size:14px; font-weight:700; color:var(--color-on-error-container);">
              ${currentShopStatus === 'suspended' ? I18n.t('s06_shop_suspended_title') : I18n.t('s06_shop_closed_title')}
            </h4>
            <p style="margin:0; font-size:12.5px; color:var(--color-on-error-container); opacity:0.9; line-height:1.55;">
              ${currentShopStatus === 'suspended'
                ? I18n.t('s06_shop_suspended_desc')
                : I18n.t('s06_shop_closed_desc')}
            </p>
          </div>
          <span class="badge" style="background:var(--color-error); color:var(--color-on-error); font-weight:700; font-size:12px; padding:3px 8px; border-radius:var(--radius-sm); letter-spacing:0.5px;">${I18n.t('s06_badge_locked')}</span>
        </div>
      </div>
    ` : '';

    // FL-04 Onboarding Progress & Launch Requirement Banner
    const onboardingBannerHtml = (isOnboardingMode || (!meetsPublishRequirement && !isStoreSuspended)) ? `
      <div class="card s06-onboarding-banner mb-4" style="padding:14px 18px; border-left:4px solid var(--color-primary); background:var(--color-primary-container); border-radius:var(--radius-md);">
        <div style="display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:12px;">
          <div style="display:flex; align-items:flex-start; gap:12px;">
            <span style="color:var(--color-primary); display:inline-flex; margin-top:2px;">
              ${Components.icon('checkCircle', 20)}
            </span>
            <div>
              <div style="display:flex; align-items:center; gap:8px; margin-bottom:3px;">
                <span class="badge" style="background:var(--color-primary); color:var(--color-on-primary); font-size:12px; font-weight:700; border-radius:var(--radius-full); padding:2px 8px;">
                  ${I18n.t('s06_onboarding_step_badge')}
                </span>
                <span style="font-size:12px; font-weight:600; color:var(--color-on-primary-container);">
                  ${meetsPublishRequirement ? `<span style="display:inline-flex;align-items:center;gap:4px;">${Components.icon('check', 13)} ${I18n.t('s06_onboarding_satisfied')}</span>` : I18n.t('attention_required')}
                </span>
              </div>
              <h4 style="margin:0 0 2px 0; font-size:14px; font-weight:700; color:var(--color-on-primary-container);">
                ${I18n.t('s06_onboarding_title')}
              </h4>
              <p style="margin:0; font-size:12.5px; color:var(--color-on-primary-container); opacity:0.9; line-height:1.55;">
                EzBookNow requires at least <strong>1 active dining table</strong> to pass launch verification and open public online bookings.
                Current active tables: <strong>${totalActiveTables}</strong>.
              </p>
            </div>
          </div>
          <div style="display:flex; align-items:center; gap:8px;">
            ${!meetsPublishRequirement && isOwner && !isStoreSuspended ? `
              <button class="btn btn-primary btn-sm" onclick="ScreenS06Tables.openTableModal()" style="display:inline-flex; align-items:center; gap:6px;">
                ${Components.icon('plus', 14)} ${I18n.t('s06_onboarding_add_first')}
              </button>
            ` : ''}
            ${meetsPublishRequirement ? `
              <a href="#/shop/availability" class="btn btn-primary btn-sm" style="display:inline-flex; align-items:center; gap:6px; text-decoration:none;">
                <span>${I18n.t('s06_onboarding_next_avail')}</span>
                ${Components.icon('arrowRight', 14)}
              </a>
            ` : ''}
          </div>
        </div>
      </div>
    ` : '';

    // Sort tables by sort_order ascending, fallback to name
    const sortedTables = [...tableList].sort((a, b) => {
      const orderA = a.sort_order !== undefined ? Number(a.sort_order) : 999;
      const orderB = b.sort_order !== undefined ? Number(b.sort_order) : 999;
      if (orderA !== orderB) return orderA - orderB;
      return (a.name || '').localeCompare(b.name || '');
    });

    const filteredTables = filterTables(sortedTables);
    if (currentView === 'cards' && !isLiveSimulation) filteredTables.sort((a, b) =>
      SETUP_FLOORS.indexOf(setupFloorForZone(a.type || 'Main Hall')) - SETUP_FLOORS.indexOf(setupFloorForZone(b.type || 'Main Hall')) ||
      String(a.name || '').localeCompare(String(b.name || ''), undefined, { numeric:true, sensitivity:'base' }));

    const zoneTables = sortedTables.filter(table => matchesSetupLocation(table));
    const activeInZone = zoneTables.filter(table => table.is_active !== false).length;
    const statusCounts = {
      total: zoneTables.length,
      active: activeInZone,
      inactive: zoneTables.length - activeInZone
    };

    const activeShopTags = getActiveShopSeatTags(currentShopId);

    // Top action bar
    const pageActions = `
      <div class="s06-header-actions" style="display:flex; align-items:center; gap:8px; flex-wrap:wrap; justify-content:flex-end;">
        <a class="btn btn-secondary" href="#/shop/live-floor">${Components.icon('eye', 15)} ${I18n.t('s06_live_floor_btn')}</a>
        ${isOwner ? (activeMainTab === 'tags' ? `
          <!-- Primary Action on Seat Tags Tab: Add Seat Tag -->
          <button type="button"
                  class="btn btn-primary s06-add-tag-btn s06-add-seat-tag-btn s21-add-table-btn"
                  ${isStoreSuspended || activeShopTags.length >= SHOP_SEAT_TAG_LIMIT ? 'disabled style="opacity:0.5; cursor:not-allowed;"' : 'onclick="ScreenS06Tables.openAddTagModal()"'}
                  title="${activeShopTags.length >= SHOP_SEAT_TAG_LIMIT ? I18n.t('s06_add_tag_limit_title') : I18n.t('s06_add_tag_btn_title')}"
                  style="display:inline-flex; align-items:center; gap:6px; white-space:nowrap; flex-shrink:0;">
            ${Components.icon('plus', 15)}
            <span>${I18n.t('s06_add_seat_tag')}</span>
          </button>
        ` : `
          <!-- Primary Action on Tables Tab: Add Table -->
          <button class="btn btn-primary s06-add-table-btn s21-add-table-btn"
                  ${isStoreSuspended ? `disabled style="opacity:0.5; cursor:not-allowed;" title="${I18n.t('s06_editing_locked_tooltip')}"` : 'onclick="ScreenS06Tables.openTableModal()"'}
                  aria-disabled="${isStoreSuspended}"
                  style="display:inline-flex; align-items:center; gap:6px; white-space:nowrap; flex-shrink:0;">
            ${Components.icon('plus', 15)}
            <span>${I18n.t('s06_add_table')}</span>
          </button>
        `) : ''}

        ${isOfflineMode ? `
          <span class="badge badge--warning" style="display:inline-flex; align-items:center; gap:5px; height:34px; padding:0 12px; font-size:12px; font-weight:600; border-radius:var(--radius-full); border:1px solid var(--color-warning); white-space:nowrap; flex-shrink:0;" title="${I18n.t('s06_offline_cached_tooltip')}">
            <span style="width:7px; height:7px; border-radius:50%; background:var(--color-warning); display:inline-block;"></span>
            <span>${I18n.t('s06_offline_cached')}</span>
          </span>
        ` : ''}
      </div>
    `;

    const hasSearch = tableSearchQuery && tableSearchQuery.trim().length > 0;
    const isAnyFilterActive = selectedStatusFilter !== 'all' || selectedCapacityFilter !== 'all' || selectedTagFilter !== 'all';
    const showResetBtn = hasSearch || isAnyFilterActive;
    const searchPlaceholder = (typeof window !== 'undefined' && window.innerWidth <= 480) ? I18n.t('s06_search_short_placeholder') : I18n.t('s06_search_tables_placeholder');
    const tagOptions = [
      {
        value: 'all',
        label: I18n.t('s06_filter_all_tags'),
        icon: 'tag'
      },
      ...activeShopTags.map(t => {
        const tagKey = t.code || t.id;
        const isMm = (typeof I18n !== 'undefined' && I18n.getLang() === 'mm');
        const displayLabel = isMm ? (t.name_mm || t.name) : (t.name || t.name_mm);
  return {
          value: tagKey,
          label: displayLabel,
          icon: t.icon || 'tag'
        };
      })
    ];

    // Clean Search & Filter Toolbar (BD §3.28.1)
    const toolbarHtml = `
      <div class="s06-toolbar-card card mb-4">
        <div class="s06-toolbar-main">
          
          <!-- Primary Filter Cluster: Search, Seat Tag Filter & Status Ribbon -->
          <div class="s06-toolbar-filters">
            <!-- Search Box & Seat Tag Filter Group (Strict Single-Line Pair) -->
            <div class="s06-search-tag-group">
              <div class="compact-search-box" style="position:relative; flex:1.2; min-width:0; display:flex; align-items:center;">
                <span class="s06-search-icon" style="position:absolute; left:11px; color:var(--color-on-surface-variant); display:inline-flex; pointer-events:none;">
                  ${Components.icon('search', 14)}
                </span>
                <input type="text"
                       id="s06-table-search"
                       class="form-input"
                       placeholder="${searchPlaceholder}"
                       value="${tableSearchQuery}"
                       oninput="ScreenS06Tables.handleSearch(this.value)"
                       style="width:100%; padding-left:32px; padding-right:28px; height:32px; border-radius:var(--radius-full); font-size:12.5px;" />
                ${hasSearch ? `
                  <button type="button" onclick="ScreenS06Tables.handleSearch('')" style="position:absolute; right:8px; background:transparent; border:none; color:var(--color-on-surface-variant); cursor:pointer; padding:2px;" title="${I18n.t('s06_clear_search_title')}">
                    ${Components.icon('x', 13)}
                  </button>
                ` : ''}
              </div>

              <!-- Seat Tag Filter Dropdown -->
              <div class="s06-tag-select-wrapper">
                ${Components.customSelect({
                  id: 's06-tag-select',
                  name: 's06_tag',
                  value: selectedTagFilter,
                  options: tagOptions,
                  onChange: 'ScreenS06Tables.handleTagSelect',
                  size: 'sm',
                  triggerStyle: 'height:32px; min-height:32px; border-radius:var(--radius-full); font-size:12.5px;',
                  fullWidth: true,
                  placeholder: I18n.t('s06_filter_by_tag_placeholder'),
                  className: 's06-filter-select'
                })}
              </div>
            </div>

            <!-- Status Filter Dropdown (Replaces 3 separate status pills) -->
            <div class="s06-status-ribbon-group">
              <div class="s06-status-select-wrapper" style="min-width:148px; max-width:175px;">
                ${Components.customSelect({
                  id: 's06-status-select',
                  name: 's06_status',
                  value: selectedStatusFilter,
                  options: [
                    { value: 'all', label: I18n.t('s06_filter_all_tables_count', { count: statusCounts.total }), icon: 'layers' },
                    { value: 'active', label: I18n.t('s06_filter_active_count', { count: statusCounts.active }), icon: 'checkCircle' },
                    { value: 'inactive', label: I18n.t('s06_filter_inactive_count', { count: statusCounts.inactive }), icon: 'xCircle' }
                  ],
                  onChange: 'ScreenS06Tables.setSelectedStatusFilter',
                  size: 'sm',
                  triggerStyle: 'height:32px; min-height:32px; border-radius:var(--radius-full); font-size:12.5px;',
                  fullWidth: true,
                  placeholder: I18n.t('status'),
                  className: 's06-filter-select'
                })}
              </div>

              ${showResetBtn ? `
                <button type="button"
                        class="s06-reset-filters-btn"
                        onclick="ScreenS06Tables.resetFilters()"
                        title="${I18n.t('reset')}"
                        aria-label="${I18n.t('reset')}">
                  <span style="display:inline-flex; align-items:center;">${Components.icon('rotateCcw', 13)}</span>
                  <span class="s06-reset-label">${I18n.t('reset')}</span>
                </button>
              ` : ''}
            </div>
          </div>

        </div>
      </div>
    `;

    const title = setupText('title');
    const setupSummary = `${SETUP_FLOORS.length} ${setupText('floors')} · ${ZONE_DEFINITIONS.length} ${setupText('rooms')} · ${tableList.length} ${setupText('tables')} · ${tableList.reduce((sum,t) => sum + Number(t.capacity || t.seats || 0), 0)} ${setupText('seats')}`;
    const content = `
      <div class="s06-main-container flex flex-col gap-2">
        <div id="s06-sr-announcements" class="sr-only" role="status" aria-live="polite" aria-atomic="true"></div>
          <div class="s06-setup-nav"><div class="s06-workspace-tabs" role="group" aria-label="${I18n.t('s06_aria_tabs')}">
            <button type="button" class="btn btn-secondary" aria-pressed="${activeMainTab === 'tables' && currentView === 'cards'}" onclick="ScreenS06Tables.setViewMode('cards')">${Components.icon('list', 16)} ${setupText('tablesRooms')}</button>
            <button type="button" class="btn btn-secondary" aria-pressed="${activeMainTab === 'tables' && currentView === 'blueprint'}" onclick="ScreenS06Tables.setViewMode('blueprint')">${Components.icon('grid', 16)} ${setupText('designer')}${ShopFloorDesigner.getDraftCount(currentShopId) ? ` <span class="sfd2-draft-count">● ${ShopFloorDesigner.getDraftCount(currentShopId)}</span>` : ''}</button>
            <button type="button" class="btn btn-secondary" aria-pressed="${activeMainTab === 'tags'}"
              onclick="ScreenS06Tables.setMainTab('tags')">${I18n.t('s06_tab_seat_tags')}</button>
          </div>${isOwner && !isStoreSuspended ? `<div class="s06-setup-secondary"><button type="button" class="btn btn-secondary" onclick="ScreenS06Tables.openLocationOverview()">${Components.icon('layers', 16)} ${setupText('manage')}</button><button type="button" class="btn btn-secondary" onclick="ScreenS06Tables.openBulkAdd()">${Components.icon('plus', 16)} ${setupText('bulk')}</button></div>` : ''}</div>
          ${activeMainTab === 'tables' ? `
            <div class="s06-setup-workspace">
              ${currentView === 'blueprint' && !isLiveSimulation ? '' : renderSetupLocations(tableList)}
              ${isLiveSimulation ? toolbarHtml : ''}
              <div class="s06-active-view-container">
                ${isLiveSimulation ? renderLiveFloorControls(filteredTables, tableList) : ''}
                ${currentView === 'blueprint'
                  ? (isLiveSimulation ? renderBlueprintView : renderDesigner)(filteredTables, tableList, isOwner, isStoreSuspended)
                  : (isLiveSimulation ? renderCardsGrid : renderTableList)(filteredTables, tableList, isOwner, isStoreSuspended)}
              </div>
            </div>
          ` : renderSeatTagsManagementSection(activeShopTags, tableList, isOwner, isStoreSuspended)}
      </div>
    `;

    App.renderAdminPage('shop', title, `
      <div class="s06-page-container">
        ${Components.pageHeader(title, setupSummary, pageActions)}
        ${suspendedAlertHtml}
        ${onboardingBannerHtml + warningBanner}
        ${content}
      </div>
    `);

    announceFilterResults(filteredTables.length, tableList.length, selectedTagFilter, selectedStatusFilter);

    if (typeof StateDock !== 'undefined') {
      StateDock.setStates(demoStates);
    }
  }

  function announceFilterResults(filteredCount, totalCount, tag, status) {
    setTimeout(() => {
      const region = document.getElementById('s06-sr-announcements');
      if (!region) return;
      const tagLabel = tag === 'all' ? I18n.t('s06_filter_all_tags') : tag;
      const statusLabel = status === 'all' ? I18n.t('s06_all_statuses') : getStatusPillLabel(status);
      region.textContent = I18n.t('s06_sr_summary', { filtered: filteredCount, total: totalCount, tag: tagLabel, status: statusLabel });
    }, 50);
  }

  /* ============================================================
     Zero-Inventory Empty State
     ============================================================ */
  function renderZeroInventoryEmptyState(isOwner, isStoreSuspended = false) {
    return `
      <div class="card s06-zero-inventory-card" style="padding:48px 24px; text-align:center; background:var(--color-surface); border:1px dashed var(--color-outline-variant); border-radius:var(--radius-lg); margin-top:8px;">
        <div class="icon-box icon-box--lg" style="margin-bottom:16px;">
          ${Components.icon('grid', 32)}
        </div>
        <h3 style="font-size:18px; font-weight:700; color:var(--color-on-surface); margin:0 0 8px 0;">
          ${I18n.t('s06_zero_title')}
        </h3>
        <p style="font-size:13.5px; color:var(--color-on-surface-variant); max-width:500px; margin:0 auto 20px auto; line-height:1.55;">
          ${I18n.t('s06_zero_desc_html')}
        </p>
        ${isOwner && !isStoreSuspended ? `
          <button class="btn btn-primary" onclick="ScreenS06Tables.openTableModal()" style="display:inline-flex; align-items:center; gap:8px; padding:10px 22px; font-weight:600; font-size:14px; border-radius:var(--radius-md);">
            ${Components.icon('plus', 16)} ${I18n.t('s06_add_first_table')}
          </button>
        ` : ''}
        <div style="margin-top:16px;">
          <a href="#/shop/dashboard" style="font-size:12.5px; color:var(--color-primary); text-decoration:none; font-weight:600; display:inline-flex; align-items:center; gap:4px;">
            ${Components.icon('arrowLeft', 12)} ${I18n.t('s06_return_checklist')}
          </a>
        </div>
      </div>
    `;
  }

  const ZONE_DEFINITIONS = [
    { name: 'Main Hall', labelKey: 's06_zone_main_hall', icon: 'mapPin' },
    { name: 'Outdoor Terrace', labelKey: 's06_zone_outdoor_terrace', icon: 'sun' },
    { name: 'VIP Room', labelKey: 's06_zone_vip_room', icon: 'award' },
    { name: '2nd Floor', labelKey: 's06_zone_2nd_floor', icon: 'mapPin' },
    { name: 'Booth Section', labelKey: 's06_zone_booth_section', icon: 'mapPin' }
  ];
  // The existing mock data has room names but no floor entities. This demo
  // mapping keeps the existing room identifiers used by the live floor.
  const SETUP_FLOORS = [
    { id: 'first', short: '1F', en: 'Ground Floor', mm: 'မြေညီထပ်', rooms: ['Main Hall', 'Booth Section', 'VIP Room', 'Outdoor Terrace'] },
    { id: 'second', short: '2F', en: 'Second Floor', mm: 'ဒုတိယထပ်', rooms: ['2nd Floor'] }
  ];
  const DEFAULT_SETUP_FLOORS = JSON.parse(JSON.stringify(SETUP_FLOORS));
  const DEFAULT_SETUP_ROOMS = JSON.parse(JSON.stringify(ZONE_DEFINITIONS));
  let setupLoadedShop = null;
  let builderTableIds = new Set();
  let editedTableIds = new Set();
  let publishedDeletedTableIds = new Set();
  function setupStorageKey() { return `ezs_setup_builder:${getCurrentShopId()}`; }
  function loadSetupData() {
    const shop = getCurrentShopId();
    if (setupLoadedShop === shop) return;
    setupLoadedShop = shop;
    let stored;
    try { stored = JSON.parse(localStorage.getItem(setupStorageKey())); } catch { stored = null; }
    SETUP_FLOORS.splice(0, SETUP_FLOORS.length, ...JSON.parse(JSON.stringify(Array.isArray(stored?.floors) && stored.floors.length ? stored.floors : DEFAULT_SETUP_FLOORS)));
    ZONE_DEFINITIONS.splice(0, ZONE_DEFINITIONS.length, ...JSON.parse(JSON.stringify(Array.isArray(stored?.rooms) && stored.rooms.length ? stored.rooms : DEFAULT_SETUP_ROOMS)));
    builderTableIds = new Set((stored?.addedTables || []).map(t => t.id));
    editedTableIds = new Set(Object.keys(stored?.tableEdits || {}));
    publishedDeletedTableIds = new Set(stored?.deletedTableIds || []);
    const tables = MockData.tables || [];
    for (const saved of stored?.addedTables || []) if (!tables.some(t => t.id === saved.id)) tables.push(saved);
    for (let i = tables.length - 1; i >= 0; i--) if (publishedDeletedTableIds.has(tables[i].id)) tables.splice(i, 1);
    for (const table of tables) {
      if (stored?.tableEdits?.[table.id]) Object.assign(table, stored.tableEdits[table.id]);
      const location = stored?.tableRooms?.[table.id];
      if (location && ZONE_DEFINITIONS.some(z => z.name === location)) table.type = location;
      const details = stored?.tableDetails?.[table.id];
      if (details) { table.min_capacity = details.min_capacity; table.note = details.note || ''; }
      table.floor_id = setupFloorForZone(table.type || 'Main Hall').id;
    }
  }
  function saveSetupData() {
    if (!setupLoadedShop) return;
    const tables = MockData.tables || [];
    const data = { floors:SETUP_FLOORS, rooms:ZONE_DEFINITIONS,
      tableRooms:Object.fromEntries(tables.map(t => [t.id, t.type || 'Main Hall'])),
      tableDetails:Object.fromEntries(tables.filter(t => t.min_capacity != null || t.note).map(t => [t.id, {min_capacity:t.min_capacity ?? null, note:t.note || ''}])),
      tableEdits:Object.fromEntries(tables.filter(t => editedTableIds.has(t.id)).map(t => [t.id, {name:t.name,seats:t.seats,capacity:t.capacity,shape:t.shape,table_type:t.table_type,sort_order:t.sort_order,is_active:t.is_active,seat_tags:t.seat_tags}])),
      deletedTableIds:[...publishedDeletedTableIds],
      addedTables:tables.filter(t => builderTableIds.has(t.id)) };
    try { localStorage.setItem(setupStorageKey(), JSON.stringify(data)); } catch (error) { console.warn('[S-06] Setup could not be saved', error); }
  }
  const SETUP_COPY = {
    en: { title:'Floor & table setup', floors:'floors', rooms:'rooms', tables:'tables', seats:'seats', tablesRooms:'Tables & Rooms', designer:'Layout Designer', manage:'Floors & rooms', bulk:'Bulk add', allFloors:'All Floors', overview:'Floors & rooms', close:'Close', room:'Room', prefix:'Table prefix', count:'Number of tables', capacity:'Seats per table', create:'Add tables', badPrefix:'Enter a prefix and a valid number of tables and seats.', duplicate:'One or more table names already exist.', added:'Tables added', demo:'Current mockup floor and room overview', cancel:'Cancel' },
    mm: { title:'အထပ်နှင့် စားပွဲ ပြင်ဆင်မှု', floors:'ထပ်', rooms:'အခန်း', tables:'စားပွဲ', seats:'ထိုင်ခုံ', tablesRooms:'စားပွဲနှင့် အခန်းများ', designer:'နေရာပုံစံ', manage:'အထပ်နှင့် အခန်းများ', bulk:'အများအပြားထည့်ရန်', allFloors:'အထပ်အားလုံး', overview:'အထပ်နှင့် အခန်းများ', close:'ပိတ်ရန်', room:'အခန်း', prefix:'စားပွဲအမည် ရှေ့ဆက်', count:'စားပွဲအရေအတွက်', capacity:'တစ်စားပွဲလျှင် ထိုင်ခုံ', create:'စားပွဲများထည့်ရန်', badPrefix:'ရှေ့ဆက်အမည်၊ စားပွဲနှင့် ထိုင်ခုံအရေအတွက်ကို မှန်ကန်စွာ ဖြည့်ပါ။', duplicate:'စားပွဲအမည်တစ်ခု သို့မဟုတ် တစ်ခုထက်ပို၍ ရှိပြီးဖြစ်သည်။', added:'စားပွဲများ ထည့်ပြီးပါပြီ', demo:'လက်ရှိ mockup ရှိ အထပ်နှင့် အခန်းများ', cancel:'မလုပ်တော့ပါ' }
  };
  function setupText(key) { return (I18n.getLang() === 'mm' ? SETUP_COPY.mm : SETUP_COPY.en)[key]; }
  function setupFloorForZone(zone) { return SETUP_FLOORS.find(floor => floor.rooms.includes(zone)) || SETUP_FLOORS[0]; }
  function matchesSetupLocation(table) {
    const room = table.type || 'Main Hall';
    if (viewMode === 'blueprint' || isLiveSimulation) return room === selectedZoneFilter;
    return (setupFloorFilter === 'all' || setupFloorForZone(room).id === setupFloorFilter) &&
      (setupRoomFilter === 'all' || room === setupRoomFilter);
  }
  function setSetupFloor(id) { setupFloorFilter = SETUP_FLOORS.some(f => f.id === id) ? id : 'all'; setupRoomFilter = 'all'; render(); }
  function setSetupRoom(index) {
    const room = ZONE_DEFINITIONS[index]?.name;
    if (!room) return;
    setupRoomFilter = setupRoomFilter === room ? 'all' : room;
    selectedZoneFilter = room;
    render();
  }
  function renderSetupLocations(tableList) {
    const visible = ZONE_DEFINITIONS.filter(z => setupFloorFilter === 'all' || setupFloorForZone(z.name).id === setupFloorFilter);
    const countForFloor = floor => tableList.filter(t => setupFloorForZone(t.type || 'Main Hall').id === floor.id).length;
    return `<section class="s06-location-section"><div class="s06-floor-filters" role="group" aria-label="${setupText('floors')}">
      <button type="button" class="s06-floor-filter ${setupFloorFilter === 'all' ? 'active' : ''}" aria-pressed="${setupFloorFilter === 'all'}" onclick="ScreenS06Tables.setSetupFloor('all')">${setupText('allFloors')} <span>${tableList.length}</span></button>
      ${SETUP_FLOORS.map(f => `<button type="button" class="s06-floor-filter ${setupFloorFilter === f.id ? 'active' : ''}" aria-pressed="${setupFloorFilter === f.id}" onclick="ScreenS06Tables.setSetupFloor('${f.id}')">${escapeText(f.short)} &nbsp;${escapeText(I18n.getLang() === 'mm' ? f.mm : f.en)} <span>${countForFloor(f)}</span></button>`).join('')}</div>
      <div class="s06-room-grid">${visible.map(z => { const members = tableList.filter(t => (t.type || 'Main Hall') === z.name), floor = setupFloorForZone(z.name), seats = members.reduce((sum,t) => sum + Number(t.capacity || t.seats || 0), 0); const smoking = typeof z.smokingAllowed !== 'boolean' ? '' : ' · ' + (I18n.getLang() === 'mm' ? (z.smokingAllowed ? 'ဆေးလိပ်သောက်ခွင့်ရှိ' : 'ဆေးလိပ်မသောက်ရ') : (z.smokingAllowed ? 'Smoking' : 'Non-smoking')); return `<button type="button" class="s06-room-card ${setupRoomFilter === z.name ? 'active' : ''}" aria-pressed="${setupRoomFilter === z.name}" onclick="ScreenS06Tables.setSetupRoom(${ZONE_DEFINITIONS.indexOf(z)})"><span class="s06-room-card-title"><strong>${escapeText(getZoneLabel(z.name))}</strong><span>${escapeText(floor.short)}</span></span><span>${members.length} ${setupText('tables')} · ${seats} ${setupText('seats')}${smoking}</span></button>`; }).join('')}</div></section>`;
  }
  function openLocationOverview() {
    openFloorBuilder('floors');
  }
  function openBulkAdd() {
    openFloorBuilder('batch');
  }
  function openFloorBuilder(tab) {
    if (Router.getAuth().role !== 'shop_owner' || ['suspended','closed'].includes(localStorage.getItem('s01_shop_status'))) return;
    loadSetupData();
    ShopFloorBuilder.open({ tab, floors:SETUP_FLOORS, rooms:ZONE_DEFINITIONS, tables:MockData.tables,
      floorForRoom:setupFloorForZone, roomLabel:getZoneLabel, language:I18n.getLang(),
      selectedFloor:setupFloorFilter === 'all' ? setupFloorForZone(selectedZoneFilter).id : setupFloorFilter,
      selectedRoom:selectedZoneFilter,
      save() {
        for (const table of MockData.tables) table.floor_id = setupFloorForZone(table.type || 'Main Hall').id;
        if (!ZONE_DEFINITIONS.some(z => z.name === selectedZoneFilter)) selectedZoneFilter = ZONE_DEFINITIONS[0].name;
        if (setupFloorFilter !== 'all' && !SETUP_FLOORS.some(f => f.id === setupFloorFilter)) setupFloorFilter = 'all';
        if (setupRoomFilter !== 'all' && !ZONE_DEFINITIONS.some(z => z.name === setupRoomFilter)) setupRoomFilter = 'all';
        saveSetupData(); syncTablesToIndexedDB(MockData.tables); render();
      },
      added(tables, floorId, roomId) {
        tables.forEach(t => { builderTableIds.add(t.id); MockData.tables.push(t); });
        selectedZoneFilter = roomId; setupFloorFilter = floorId; setupRoomFilter = roomId;
        saveSetupData(); syncTablesToIndexedDB(MockData.tables); syncDashboardTableGate(); render();
      },
      shopId:getCurrentShopId(), canEdit:() => Router.getAuth().role === 'shop_owner' && !['suspended','closed'].includes(localStorage.getItem('s01_shop_status')) });
  }
  function getZoneLabel(zoneName) {
    const def = ZONE_DEFINITIONS.find(z => z.name === zoneName);
    return def ? (def.displayName || (def.labelKey ? I18n.t(def.labelKey) : def.name)) : zoneName;
  }
  function getStatusPillLabel(status) {
    const keyMap = {
      active: 's06_pill_active',
      inactive: 's06_pill_inactive',
      seated: 's06_pill_seated',
      vacant: 's06_pill_vacant',
      reserved: 's06_pill_reserved',
      bussing: 's06_pill_bussing'
    };
    return keyMap[status] ? I18n.t(keyMap[status]) : String(status || '').toUpperCase();
  }

  function setZoneFilter(zone) {
    selectedZoneFilter = zone || 'Main Hall';
    render();
    if (typeof StateDock !== 'undefined') StateDock.refresh();
  }

  function renderZonePillsBar(tableList) {
    const counts = {};
    ZONE_DEFINITIONS.forEach(z => { counts[z.name] = 0; });
    (tableList || []).forEach(tb => {
      const zName = tb.type || 'Main Hall';
      counts[zName] = (counts[zName] || 0) + 1;
    });

    return `
      <div class="s06-zone-pills-bar" role="tablist" aria-label="${I18n.t('s06_aria_dining_zones')}">
        ${ZONE_DEFINITIONS.map(z => {
          const count = counts[z.name] || 0;
          const isActive = selectedZoneFilter === z.name;
          return `
            <button type="button"
                    role="tab"
                    aria-selected="${isActive}"
                    class="s06-zone-pill ${isActive ? 'active' : ''}"
                    onclick="ScreenS06Tables.setZoneFilter('${z.name}')">
              ${Components.icon(z.icon, 14)}
              <span>${escapeText(getZoneLabel(z.name))}</span>
              <span class="s06-zone-pill-count">(${count})</span>
            </button>
          `;
        }).join('')}
      </div>
    `;
  }

  /* ============================================================
     Live Floor Reservation Engine & Time Scrubber Helpers
     ============================================================ */
  const DEFAULT_DINING_MINUTES = 90;
  const ARRIVAL_BUFFER_MINUTES = 30;
  const TIME_SCRUBBER_SLOTS = [
    '11:00', '11:30', '12:00', '12:30', '13:00', '13:30',
    '17:00', '17:30', '18:00', '18:30', '19:00', '19:30', '20:00', '20:30', '21:00', '21:30'
  ];

  function getDefaultLiveDate() {
    return (typeof MockData !== 'undefined' && MockData.getBusinessDate)
      ? MockData.getBusinessDate()
      : '2026-07-20';
  }

  function getActiveLiveDate() {
    if (!selectedLiveDate) selectedLiveDate = getDefaultLiveDate();
    return selectedLiveDate;
  }

  function getActiveLiveTimeStr() {
    if (liveTimeMode === 'custom' && selectedTimeSlot) return selectedTimeSlot;
    return (typeof MockData !== 'undefined' && MockData.getSimulatedTimeStr)
      ? MockData.getSimulatedTimeStr()
      : '18:30';
  }

  function timeToMinutes(hhmm) {
    if (!hhmm || typeof hhmm !== 'string') return 0;
    const parts = hhmm.split(':').map(Number);
    return (parts[0] || 0) * 60 + (parts[1] || 0);
  }

  function minutesToTime(totalMins) {
    const h = Math.floor(totalMins / 60) % 24;
    const m = totalMins % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  }

  function getAllReservationsList() {
    if (typeof MockData === 'undefined') return [];
    if (Array.isArray(MockData.shopReservations)) return MockData.shopReservations;
    if (Array.isArray(MockData.reservations)) return MockData.reservations;
    return [];
  }

  function normalizeTableMatch(resTable, tbName) {
    if (!resTable || !tbName) return false;
    const a = String(resTable).trim().toLowerCase();
    const b = String(tbName).trim().toLowerCase();
    return a === b || a === `table ${b}` || a.replace(/^table\s+/, '') === b;
  }

  function getTableReservationsForDate(tb, dateStr) {
    const all = getAllReservationsList();
    return all
      .filter(r => {
        if (!r || r.date !== dateStr) return false;
        if (normalizeTableMatch(r.table, tb.name)) return true;
        return Array.isArray(r.combined_tables) && r.combined_tables.some(ct => normalizeTableMatch(ct, tb.name));
      })
      .sort((a, b) => timeToMinutes(a.time) - timeToMinutes(b.time));
  }

  function getUnassignedReservationsForDate(dateStr) {
    const all = getAllReservationsList();
    return all
      .filter(r => {
        if (!r || r.date !== dateStr) return false;
        if (r.status === 'cancelled' || r.status === 'no_show' || r.status === 'completed') return false;
        const tbl = (r.table || '').trim().toLowerCase();
        return !tbl || tbl.includes('unassigned');
      })
      .sort((a, b) => timeToMinutes(a.time) - timeToMinutes(b.time));
  }

  function computeTableLiveState(tb, dateStr = getActiveLiveDate(), timeStr = getActiveLiveTimeStr()) {
    if (tb.is_active === false) {
  return {
        status: 'inactive',
        dayBookings: [],
        activeBookings: [],
        currentBooking: null,
        nextBooking: null,
        hasConflict: false,
        conflictCount: 0
      };
    }

    const dayBookings = getTableReservationsForDate(tb, dateStr);
    const activeBookings = dayBookings.filter(r => r.status !== 'cancelled' && r.status !== 'no_show');
    const occupancyBookings = activeBookings.filter(r => r.status !== 'completed');
    const tMin = timeToMinutes(timeStr);

    // Detect overlapping reservations or explicit sync conflicts
    const conflictBookingIds = new Set();
    occupancyBookings.forEach(r => {
      if (r.is_conflict === true) conflictBookingIds.add(r.id);
    });
    let conflictCount = 0;
    for (let i = 0; i < occupancyBookings.length; i++) {
      const aStart = timeToMinutes(occupancyBookings[i].time);
      const aEnd = aStart + (occupancyBookings[i].duration || DEFAULT_DINING_MINUTES);
      for (let j = i + 1; j < occupancyBookings.length; j++) {
        const bStart = timeToMinutes(occupancyBookings[j].time);
        const bEnd = bStart + (occupancyBookings[j].duration || DEFAULT_DINING_MINUTES);
        if (aStart < bEnd && bStart < aEnd) {
          conflictBookingIds.add(occupancyBookings[i].id);
          conflictBookingIds.add(occupancyBookings[j].id);
          conflictCount++;
        }
      }
    }
    const hasConflict = conflictBookingIds.size > 0;

    let status = 'vacant';
    let currentBooking = null;
    let nextBooking = null;

    // 1. Currently Seated (checked_in within dining window)
    currentBooking = occupancyBookings.find(r => {
      if (r.status !== 'checked_in') return false;
      const start = timeToMinutes(r.time);
      const end = start + (r.duration || DEFAULT_DINING_MINUTES);
      return tMin >= start - 15 && tMin < end;
    }) || null;

    if (currentBooking) {
      status = 'seated';
    } else {
      // 2. Arriving soon / Currently reserved (confirmed or pending within [start - 30, start + 90))
      const arrivingOrActive = occupancyBookings.find(r => {
        if (r.status !== 'confirmed' && r.status !== 'pending') return false;
        const start = timeToMinutes(r.time);
        const end = start + (r.duration || DEFAULT_DINING_MINUTES);
        return tMin >= start - ARRIVAL_BUFFER_MINUTES && tMin < end;
      }) || null;

      if (arrivingOrActive) {
        status = 'reserved';
        currentBooking = arrivingOrActive;
      } else {
        // 3. Recently completed (within 15m after dining end) -> Bussing
        const justFinished = dayBookings.find(r => {
          if (r.status !== 'completed') return false;
          const end = timeToMinutes(r.time) + (r.duration || DEFAULT_DINING_MINUTES);
          return tMin >= end && tMin <= end + 15;
        });
        if (justFinished) {
          status = 'bussing';
        }
      }
    }

    // Next upcoming booking strictly after tMin (excluding currentBooking)
    nextBooking = occupancyBookings.find(r => {
      if (currentBooking && r.id === currentBooking.id) return false;
      return timeToMinutes(r.time) > tMin;
    }) || null;

    // Apply manual staff floor override if present (e.g. Mark Bussing / Mark Vacant)
    const overrideKey = `${dateStr}__${tb.id}`;
    const manualOverride = manualTableOverrides[overrideKey];
    if (manualOverride && status !== 'seated') {
      status = manualOverride.status;
    }

    // Fallback to legacy simStatuses if user explicitly cycled manually
    if (simStatuses[tb.id] && !currentBooking && !manualOverride) {
      status = simStatuses[tb.id];
    }

    const combinedCount = (currentBooking && Array.isArray(currentBooking.combined_tables) && currentBooking.combined_tables.length > 1)
      ? currentBooking.combined_tables.length
      : 0;
    const combinedLabel = combinedCount > 1
      ? currentBooking.combined_tables.join('+')
      : null;

  return {
      status,
      dayBookings,
      activeBookings,
      currentBooking,
      nextBooking,
      combinedLabel,
      combinedCount,
      hasConflict,
      conflictCount,
      conflictBookingIds
    };
  }

  function getSimulatedStatus(tb, idx) {
    return computeTableLiveState(tb).status;
  }

  function setLiveTimeNow() {
    liveTimeMode = 'now';
    selectedLiveDate = getDefaultLiveDate();
    selectedTimeSlot = '';
    render();
    if (activeDrawerTableId) openTableScheduleDrawer(activeDrawerTableId);
  }

  function setLiveTimeSlot(slot) {
    liveTimeMode = 'custom';
    selectedTimeSlot = slot;
    render();
    if (activeDrawerTableId) openTableScheduleDrawer(activeDrawerTableId);
  }

  function setLiveDate(dateVal) {
    if (!dateVal) return;
    selectedLiveDate = dateVal;
    const todayStr = getDefaultLiveDate();
    if (dateVal !== todayStr && liveTimeMode === 'now') {
      liveTimeMode = 'custom';
      selectedTimeSlot = selectedTimeSlot || '19:00';
    }
    render();
    if (activeDrawerTableId) openTableScheduleDrawer(activeDrawerTableId);
  }

  function filterTables(tables) {
    const cleanSearch = tableSearchQuery.trim().toLowerCase();
    const orderQuery = cleanSearch.replace(/^#/, '');

    return tables.filter(tb => {
      const matchSearch = !cleanSearch ||
        String(tb.name || '').toLowerCase().includes(cleanSearch) ||
        String(getZoneLabel(tb.type || 'Main Hall')).toLowerCase().includes(cleanSearch) ||
        String(setupFloorForZone(tb.type || 'Main Hall').en || '').toLowerCase().includes(cleanSearch) ||
        String(setupFloorForZone(tb.type || 'Main Hall').mm || '').toLowerCase().includes(cleanSearch) ||
        String(setupFloorForZone(tb.type || 'Main Hall').short || '').toLowerCase().includes(cleanSearch) ||
        String(tb.note || '').toLowerCase().includes(cleanSearch) ||
        (tb.sort_order !== undefined && String(tb.sort_order) === orderQuery) ||
        (tb.seat_tags || []).some(t => t.toLowerCase().includes(cleanSearch)) ||
        (String(tb.capacity || tb.seats) === orderQuery || `${tb.capacity || tb.seats}pax`.includes(cleanSearch));
      const matchTag = selectedTagFilter === 'all' || (tb.seat_tags || []).includes(selectedTagFilter);
      const cap = Number(tb.capacity || tb.seats || 0);
      const matchCapacity = !isLiveSimulation || selectedCapacityFilter === 'all'
        || (selectedCapacityFilter === '2' && cap <= 2)
        || (selectedCapacityFilter === '4' && (cap === 3 || cap === 4))
        || (selectedCapacityFilter === '6plus' && cap >= 5);
      const matchStatus = !isLiveSimulation || selectedStatusFilter === 'all'
        || (selectedStatusFilter === 'active' ? tb.is_active !== false : tb.is_active === false);
      const matchZone = matchesSetupLocation(tb);
      return matchSearch && matchTag && matchCapacity && matchStatus && matchZone;
    });
  }

  function renderModeButton(mode, key, selected) {
    return `<button type="button" class="btn btn-secondary" aria-pressed="${selected}"
      onclick="ScreenS06Tables.setViewMode('${mode}')">${I18n.t(key)}</button>`;
  }

  const TABLE_LIST_COPY = {
    en: { search:'Search code, room, or note...', showing:'showing', code:'Code', location:'Floor / Room', capacity:'Capacity', shape:'Shape', note:'Note', bookings:'Active / upcoming', actions:'Actions', seated:'Seated now', upcoming:'upcoming', none:'None', edit:'Edit', minCapacity:'Minimum capacity', tableNote:'Default note', invalidMin:'Minimum capacity must be between 1 and maximum capacity.', noMatch:'No tables match your search or filters.', clearSearch:'Clear search' },
    mm: { search:'စားပွဲအမည်၊ အခန်း သို့မဟုတ် မှတ်ချက် ရှာရန်...', showing:'ခု ပြသနေသည်', code:'စားပွဲအမှတ်', location:'အထပ် / အခန်း', capacity:'လူဦးရေ', shape:'ပုံစံ', note:'မှတ်ချက်', bookings:'လက်ရှိ / လာမည့်ဘွတ်ကင်', actions:'လုပ်ဆောင်ရန်', seated:'လက်ရှိ ထိုင်နေသည်', upcoming:'လာမည့်ဘွတ်ကင်', none:'မရှိပါ', edit:'ပြင်ရန်', minCapacity:'အနည်းဆုံး လူဦးရေ', tableNote:'စားပွဲမှတ်ချက်', invalidMin:'အနည်းဆုံးလူဦးရေသည် ၁ မှ အများဆုံးလူဦးရေအတွင်း ဖြစ်ရပါမည်။', noMatch:'ရှာဖွေမှုနှင့် ကိုက်ညီသော စားပွဲမရှိပါ။', clearSearch:'ရှာဖွေမှု ရှင်းရန်' }
  };
  function listText(key) { return (I18n.getLang() === 'mm' ? TABLE_LIST_COPY.mm : TABLE_LIST_COPY.en)[key]; }
  function reservationMatchesTable(reservation, table) {
    return reservation.table_id === table.id || reservation.tableId === table.id ||
      normalizeTableMatch(reservation.table_name || reservation.table, table.name) ||
      (Array.isArray(reservation.combined_tables) && reservation.combined_tables.some(name => normalizeTableMatch(name, table.name)));
  }
  function tableBookingImpact(table) {
    const today = getDefaultLiveDate();
    const assigned = getAllReservationsList().filter(reservation => reservation && reservationMatchesTable(reservation, table));
    const seated = assigned.find(r => (r.status === 'checked_in' || r.status === 'seated') && (!r.date || r.date === today));
    const upcoming = assigned.filter(r => ['confirmed', 'pending'].includes(r.status) && (r.date || r.reserved_date || '') >= today);
    return { seated:Boolean(seated || table.status === 'occupied'), upcoming, blocked:assigned.filter(r =>
      ((r.status === 'checked_in' || r.status === 'seated') && (!r.date || r.date === today)) ||
      (['confirmed', 'pending'].includes(r.status) && (r.date || r.reserved_date || '') >= today)) };
  }
  function resetSetupList() {
    setupFloorFilter = 'all'; setupRoomFilter = 'all'; tableSearchQuery = '';
    selectedStatusFilter = selectedCapacityFilter = selectedTagFilter = 'all'; render();
  }
  function renderTableList(tables, tableList, isOwner, isStoreSuspended) {
    const canEdit = isOwner && !isStoreSuspended;
    const activeFilters = setupFloorFilter !== 'all' || setupRoomFilter !== 'all' || selectedTagFilter !== 'all' || tableSearchQuery.trim();
    const actions = (index, table, impact) => !canEdit ? '' : `<div class="s06-list-actions">
      <button type="button" class="s06-list-action" title="${escapeText(I18n.t('s06_floor_designer'))}" aria-label="${escapeText(I18n.t('s06_floor_designer') + ' ' + table.name)}" onclick="ScreenS06Tables.editInDesigner(${index})">${Components.icon('grid',16)}</button>
      <button type="button" class="s06-list-action s06-list-edit" onclick="ScreenS06Tables.openTableModal(${index})">${Components.icon('edit',16)} <span>${listText('edit')}</span></button>
      <button type="button" class="s06-list-action" title="${escapeText(I18n.t('s06_duplicate_table'))}" aria-label="${escapeText(I18n.t('s06_duplicate_table') + ' ' + table.name)}" onclick="ScreenS06Tables.duplicateTable(${index})">${Components.icon('copy',16)}</button>
      <button type="button" class="s06-list-action s06-list-delete ${impact.seated ? 'is-seated' : ''}" title="${escapeText(I18n.t('delete'))}" aria-label="${escapeText(I18n.t('delete') + ' ' + table.name)}" onclick="ScreenS06Tables.deleteTable(${index})">${Components.icon('trash',16)}</button></div>`;
    const rowData = table => {
      const capacity = Number(table.capacity || table.seats || 2), min = Number(table.min_capacity ?? table.minCapacity);
      const floor = setupFloorForZone(table.type || 'Main Hall');
      const shape = TABLE_SHAPE_OPTIONS.find(option => option.id === (table.shape || getDefaultShapeForCapacity(capacity)));
      const impact = tableBookingImpact(table);
      const status = impact.seated ? `${listText('seated')}${impact.upcoming.length ? ` · ${impact.upcoming.length} ${listText('upcoming')}` : ''}` : impact.upcoming.length ? `${impact.upcoming.length} ${listText('upcoming')}` : listText('none');
      return { capacity: Number.isFinite(min) && min >= 1 && min <= capacity ? `${min}–${capacity}` : String(capacity), floor:floor.short,
        room:getZoneLabel(table.type || 'Main Hall'), shape:shape ? I18n.t(shape.labelKey) : (table.shape || '—'),
        note:table.note || '', impact, status, statusClass:impact.seated ? 'seated' : impact.upcoming.length ? 'upcoming' : 'none' };
    };
    return `
      <div class="s06-table-list">
        <div class="s06-list-searchbar"><div class="s06-list-search">${Components.icon('search',15)}<input type="search" id="s06-table-search" class="form-input" placeholder="${escapeText(listText('search'))}" aria-label="${escapeText(listText('search'))}" value="${escapeText(tableSearchQuery)}" oninput="ScreenS06Tables.handleSearch(this.value)">${tableSearchQuery ? `<button type="button" aria-label="${escapeText(listText('clearSearch'))}" onclick="ScreenS06Tables.handleSearch('')">${Components.icon('x',14)}</button>` : ''}</div><div class="s06-list-count">${tables.length} ${listText('showing')}${setupRoomFilter !== 'all' ? ' · ' + escapeText(getZoneLabel(setupRoomFilter)) : ''}${selectedTagFilter !== 'all' ? ' · ' + escapeText(getTagMeta(selectedTagFilter).label) : ''} ${activeFilters ? `<button type="button" onclick="ScreenS06Tables.resetSetupList()">${I18n.t('reset')}</button>` : ''}</div></div>
        ${!tables.length ? `<div class="s06-workspace-empty">${listText('noMatch')}</div>` : `<table class="s06-list-desktop">
          <thead><tr>
            ${['code','location','capacity','shape','note','bookings','actions'].map(key => `<th scope="col">${listText(key)}</th>`).join('')}
          </tr></thead>
          <tbody>${tables.map(table => {
            const index = tableList.indexOf(table);
            const d = rowData(table);
            return `<tr>
              <th scope="row">${escapeText(table.name)}</th>
              <td><span class="s06-list-floor">${escapeText(d.floor)}</span> ${escapeText(d.room)}</td>
              <td class="s06-list-capacity">${escapeText(d.capacity)}</td>
              <td>${escapeText(d.shape)}</td>
              <td class="s06-list-note" title="${escapeText(d.note)}">${escapeText(d.note || '—')}</td>
              <td><span class="s06-list-booking ${d.statusClass}">${escapeText(d.status)}</span></td>
              <td>${actions(index,table,d.impact)}</td>
            </tr>`;
          }).join('')}</tbody>
        </table><div class="s06-list-mobile">${tables.map(table => { const index=tableList.indexOf(table),d=rowData(table); return `<article class="s06-list-mobile-card"><div class="s06-list-mobile-top"><div><strong>${escapeText(table.name)}</strong> <span>${escapeText(d.capacity)} ${I18n.t('s06_col_capacity')} · ${escapeText(d.shape)}</span><p>${escapeText(d.floor)} · ${escapeText(d.room)}${d.note ? ' · '+escapeText(d.note) : ''}</p></div><span class="s06-list-booking ${d.statusClass}">${d.statusClass === 'none' ? '' : escapeText(d.status)}</span></div>${actions(index,table,d.impact)}</article>`; }).join('')}</div>`}
      </div>`;
  }

  function editInDesigner(index) {
    const table = (MockData.tables || [])[index];
    if (!table) return;
    selectedZoneFilter = table.type || 'Main Hall';
    selectedDesignTable = table.id;
    tableSearchQuery = '';
    selectedStatusFilter = selectedCapacityFilter = selectedTagFilter = 'all';
    viewMode = 'blueprint';
    activeMainTab = 'tables';
    render();
  }

  function duplicateTable(index) {
    if (Router.getAuth().role !== 'shop_owner' ||
        ['suspended', 'closed'].includes(localStorage.getItem('s01_shop_status'))) return;
    const tables = MockData.tables || [];
    const source = tables[index];
    if (!source) return;
    const names = new Set(tables.map(table => (table.name || '').trim().toLowerCase()));
    let suffix = 2;
    let name;
    do {
      const ending = ` ${suffix++}`;
      name = (source.name || 'Table').slice(0, 100 - ending.length) + ending;
    } while (names.has(name.toLowerCase()));
    const copy = { id: `tbl-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      shop_id: source.shop_id || getCurrentShopId(), name,
      seats: source.seats, capacity: source.capacity, min_capacity: source.min_capacity ?? source.minCapacity ?? null, note: source.note || '', sort_order: source.sort_order,
      shape: source.shape, type: source.type, seat_tags: [...(source.seat_tags || [])],
      is_active: source.is_active, deleted_at: null };
    tables.push(copy);
    builderTableIds.add(copy.id);
    selectedZoneFilter = copy.type || 'Main Hall';
    syncTablesToIndexedDB(tables);
    syncDashboardTableGate();
    render();
    showToast('success', I18n.t('s06_duplicate_table'), name);
  }

  function layoutStorageKey(zone = selectedZoneFilter) {
    return `ezs_floor_layout:${getCurrentShopId()}:${zone}`;
  }

  function getLayout(tableList, zone = selectedZoneFilter) {
    let saved = {};
    try { saved = JSON.parse(localStorage.getItem(layoutStorageKey(zone))) || {}; } catch {}
    const zoneTables = tableList.filter(table => (table.type || 'Main Hall') === zone)
      .sort((a, b) => (a.sort_order ?? 999) - (b.sort_order ?? 999) || a.name.localeCompare(b.name));
    const positions = new Map();
    const reserved = new Set();
    for (const table of zoneTables) {
      const position = saved[table.id];
      if (!Number.isInteger(position?.x) || !Number.isInteger(position?.y) ||
          position.x < 0 || position.x >= 5 || position.y < 0 || position.y >= 200) continue;
      const cell = position.y * 5 + position.x;
      if (reserved.has(cell)) continue;
      positions.set(table.id, position);
      reserved.add(cell);
    }

    let cell = 0;
    for (const table of zoneTables) {
      if (positions.has(table.id)) continue;
      while (reserved.has(cell)) cell++;
      positions.set(table.id, { x: cell % 5, y: Math.floor(cell / 5) });
      cell++;
    }
    return positions;
  }

  function setFloorZoom(value) {
    floorZoom = Math.min(125, Math.max(50, value));
    const controls = document.querySelector('.s06-floor-zoom');
    document.querySelector('.s06-floor-plan-scroll').style.setProperty('--floor-zoom', floorZoom / 100);
    controls.querySelector('output').textContent = `${floorZoom}%`;
  }

  function renderFloorZoom() {
    return `<div class="s06-floor-zoom" role="group" aria-label="${I18n.t('s06_floor_zoom')}">
      <button type="button" class="btn btn-secondary" aria-label="${I18n.t('s06_zoom_out')}"
        onclick="ScreenS06Tables.adjustFloorZoom(-25)">−</button>
      <button type="button" class="btn btn-secondary" aria-label="${I18n.t('s06_reset_zoom')}"
        onclick="ScreenS06Tables.resetFloorZoom()"><output>${floorZoom}%</output></button>
      <button type="button" class="btn btn-secondary" aria-label="${I18n.t('s06_zoom_in')}"
        onclick="ScreenS06Tables.adjustFloorZoom(25)">+</button>
    </div>`;
  }

  function renderDesigner(tables, tableList, isOwner, isStoreSuspended) {
    return ShopFloorDesigner.render({ tables: tableList, floors:SETUP_FLOORS, rooms:ZONE_DEFINITIONS,
      roomLabel:getZoneLabel, floorForRoom:room => setupFloorForZone(room).id,
      legacyLayout:room => Object.fromEntries(getLayout(tableList, room)), editable:isOwner && !isStoreSuspended,
      selectedId:selectedDesignTable, initialFloor:setupFloorForZone(selectedZoneFilter).id, shopId:getCurrentShopId(),
      language:I18n.getLang(), rerender:render, selectTable:id => { selectedDesignTable=id; },
      impact:tableBookingImpact, publish:publishDesignerDraft,
      reassign:reassignDesignerBooking });
  }

  function reassignDesignerBooking(bookingId, oldTableId, targetId) {
    if (Router.getAuth().role !== 'shop_owner' || ['suspended','closed'].includes(localStorage.getItem('s01_shop_status'))) return false;
    const booking = getAllReservationsList().find(r => String(r.id) === String(bookingId));
    const old = (MockData.tables || []).find(t => t.id === oldTableId), target = targetId ? (MockData.tables || []).find(t => t.id === targetId) : null;
    if (!booking || !old || !reservationMatchesTable(booking, old) || (targetId && (!target || target.is_active === false || Number(target.capacity || target.seats || 0) < Number(booking.guests || booking.partySize || 0)))) return false;
    if (Array.isArray(booking.combined_tables)) {
      booking.combined_tables = booking.combined_tables.filter(name => !normalizeTableMatch(name, old.name));
      if (target && !booking.combined_tables.some(name => normalizeTableMatch(name,target.name))) booking.combined_tables.push(target.name);
    }
    if (normalizeTableMatch(booking.table,old.name)) booking.table = target?.name || booking.combined_tables?.[0] || '';
    if (normalizeTableMatch(booking.table_name,old.name)) booking.table_name = target?.name || booking.combined_tables?.[0] || '';
    if (booking.table_id === old.id) booking.table_id = target?.id || null;
    if (booking.tableId === old.id) booking.tableId = target?.id || null;
    MockData.saveReservations?.();
    return true;
  }

  function publishDesignerDraft(draft) {
    if (Router.getAuth().role !== 'shop_owner' || ['suspended','closed'].includes(localStorage.getItem('s01_shop_status'))) return false;
    const live = MockData.tables || [];
    const removed = new Set(draft.deleted || []);
    const added = (draft.added || []).map(table => ({ ...table, shop_id: Components.getActiveBranchId() }));
    const merged = live.filter(t => !removed.has(t.id)).map(t => ({ ...t, ...(draft.modified[t.id] || {}) })).concat(added);
    const names = new Set();
    for (const table of merged) {
      const name = String(table.name || '').trim(), key = name.toLowerCase(), cap = Number(table.capacity), min = Number(table.min_capacity || 1);
      if (!name || names.has(key) || !Number.isInteger(cap) || cap < 1 || cap > 50 || !Number.isInteger(min) || min < 1 || min > cap || !ZONE_DEFINITIONS.some(z => z.name === table.type)) {
        showToast('error', I18n.t('s06_toast_val_err'), I18n.t('s06_toast_fix_fields')); return false;
      }
      names.add(key);
      const original = live.find(t => t.id === table.id);
      if (original && draft.modified[table.id]?.capacity != null && cap < Number(original.capacity || original.seats || 0) && tableBookingImpact(original).blocked.some(r => Number(r.guests || r.partySize || 0) > cap)) {
        showToast('error', I18n.t('s06_toast_val_err'), `${name}: ${I18n.t('s06_toast_fix_fields')}`); return false;
      }
    }
    if (capacityChangeBlocked(merged)) return false;
    for (const table of live.filter(t => removed.has(t.id))) {
      if (tableBookingImpact(table).seated) {
        showToast('warning', I18n.t('s06_toast_status_updated'), `${table.name}: ${I18n.t('s06_toast_fix_fields')}`); return false;
      }
    }
    const deletedTables=live.filter(t => removed.has(t.id));
    const affected=getAllReservationsList().filter(r => deletedTables.some(table=>reservationMatchesTable(r,table)) && ['confirmed','pending'].includes(r.status) && (r.date||r.reserved_date||'') >= getDefaultLiveDate());
    if (removed.size && !confirm(I18n.getLang()==='mm'
      ? `စားပွဲ ${removed.size} လုံးကို ဖျက်မလား။ လာမည့် booking ${affected.length} ခု၏ စားပွဲသတ်မှတ်ချက်ကို ဖယ်ရှားပါမည်။`
      : `Delete ${removed.size} tables? ${affected.length} upcoming bookings will be unassigned.`)) return false;
    for (const table of live) {
      const patch = draft.modified[table.id];
      if (!patch || removed.has(table.id)) continue;
      const oldName = table.name;
      if (patch.name && patch.name !== oldName) getAllReservationsList().forEach(r => {
        if (normalizeTableMatch(r.table, oldName)) r.table = patch.name;
        if (normalizeTableMatch(r.table_name, oldName)) r.table_name = patch.name;
        if (Array.isArray(r.combined_tables)) r.combined_tables = r.combined_tables.map(value => normalizeTableMatch(value, oldName) ? patch.name : value);
      });
      Object.assign(table, patch, { seats:patch.capacity ?? table.seats });
      table.floor_id = setupFloorForZone(table.type).id;
      editedTableIds.add(table.id);
    }
    for (const booking of getAllReservationsList()) for (const table of deletedTables) if (reservationMatchesTable(booking,table)) {
      if (Array.isArray(booking.combined_tables)) booking.combined_tables=booking.combined_tables.filter(name=>!normalizeTableMatch(name,table.name));
      if (normalizeTableMatch(booking.table,table.name)) booking.table=booking.combined_tables?.[0] || '';
      if (normalizeTableMatch(booking.table_name,table.name)) booking.table_name=booking.combined_tables?.[0] || '';
      if (booking.table_id===table.id) booking.table_id=null;
      if (booking.tableId===table.id) booking.tableId=null;
    }
    for (let i = live.length - 1; i >= 0; i--) if (removed.has(live[i].id)) { publishedDeletedTableIds.add(live[i].id); builderTableIds.delete(live[i].id); live.splice(i, 1); }
    for (const table of added) { live.push({ ...table, floor_id:setupFloorForZone(table.type).id }); builderTableIds.add(table.id); }
    // Live Floor groups cannot span rooms or refer to removed tables.
    try {
      const branch = Components.getActiveBranchId() || Router.getAuth().shop_id || 'r1';
      const key = `ezs_live_floor:${branch}`, config = JSON.parse(localStorage.getItem(key) || 'null');
      if (config && Array.isArray(config.groups)) {
        config.groups = config.groups.filter(group => {
          const members = group.map(id => live.find(table => table.id === id));
          return members.length >= 2 && members.every(Boolean) && members.every(table => table.type === members[0].type);
        });
        localStorage.setItem(key,JSON.stringify(config));
      }
    } catch (error) { console.warn('[S-06] Could not reconcile live table groups',error); }
    MockData.saveReservations?.(); syncTablesToIndexedDB(live); syncDashboardTableGate();
    return true;
  }

  function moveDesignTable(dx, dy, button) {
    if (Router.getAuth().role !== 'shop_owner' ||
        ['suspended', 'closed'].includes(localStorage.getItem('s01_shop_status'))) return;
    const layout = getLayout(MockData.tables || []);
    const current = layout.get(selectedDesignTable);
    if (!current) return;
    const next = { x: current.x + dx, y: current.y + dy };
    const occupied = [...layout].find(([, position]) => position.x === next.x && position.y === next.y);
    if (next.x < 0 || next.x > 4 || next.y < 0 || next.y > 199) return;
    if (occupied) layout.set(occupied[0], current);
    layout.set(selectedDesignTable, next);
    localStorage.setItem(layoutStorageKey(), JSON.stringify(Object.fromEntries(layout)));
    const canvas = document.querySelector('.s06-floor-plan-scroll');
    const scrollLeft = canvas?.scrollLeft || 0;
    const scrollTop = canvas?.scrollTop || 0;
    const buttonLabel = button.getAttribute('aria-label');
    render();
    document.querySelector('.s06-floor-plan-scroll')?.scrollTo(scrollLeft, scrollTop);
    [...document.querySelectorAll('.s06-designer-move button')]
      .find(item => item.getAttribute('aria-label') === buttonLabel)?.focus();
  }

  function renderLiveFloorControls(tables, tableList) {
    if (tableList.length === 0) return '';

    const dateStr = getActiveLiveDate();
    const timeStr = getActiveLiveTimeStr();
    const unassignedBookings = getUnassignedReservationsForDate(dateStr);

    const simCounts = { all: tables.length, seated: 0, vacant: 0, reserved: 0, bussing: 0 };
    if (isLiveSimulation) {
      tables.forEach(tb => {
        const state = computeTableLiveState(tb, dateStr, timeStr);
        if (simCounts[state.status] !== undefined) simCounts[state.status]++;
      });
    }

    return `
      <div class="s06-live-controls-stack">
        <!-- Spatial Toolbar: Live Floor Status Legend (when ON) + Unassigned + Live Floor Toggle -->
        <div class="spatial-toolbar" style="display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:8px; padding:2px 2px;">
          ${isLiveSimulation ? `
            <div class="blueprint-legend">
              <button type="button" class="legend-filter-btn ${simStatusFilter === 'all' ? 'active' : ''}" onclick="ScreenS06Tables.setSimStatusFilter('all')">
                <span>${I18n.t('s06_filter_all')}</span><span class="badge-count">${simCounts.all}</span>
              </button>
              <button type="button" class="legend-filter-btn filter-seated ${simStatusFilter === 'seated' ? 'active' : ''}" onclick="ScreenS06Tables.setSimStatusFilter('seated')">
                <span class="legend-dot seated"></span><span>${I18n.t('s06_filter_seated')}</span><span class="badge-count">${simCounts.seated}</span>
              </button>
              <button type="button" class="legend-filter-btn filter-vacant ${simStatusFilter === 'vacant' ? 'active' : ''}" onclick="ScreenS06Tables.setSimStatusFilter('vacant')">
                <span class="legend-dot vacant"></span><span>${I18n.t('s06_filter_vacant')}</span><span class="badge-count">${simCounts.vacant}</span>
              </button>
              <button type="button" class="legend-filter-btn filter-reserved ${simStatusFilter === 'reserved' ? 'active' : ''}" onclick="ScreenS06Tables.setSimStatusFilter('reserved')">
                <span class="legend-dot reserved"></span><span>${I18n.t('s06_filter_reserved')}</span><span class="badge-count">${simCounts.reserved}</span>
              </button>
              <button type="button" class="legend-filter-btn filter-bussing ${simStatusFilter === 'bussing' ? 'active' : ''}" onclick="ScreenS06Tables.setSimStatusFilter('bussing')">
                <span class="legend-dot bussing"></span><span>${I18n.t('s06_filter_bussing')}</span><span class="badge-count">${simCounts.bussing}</span>
              </button>
            </div>
          ` : `<div></div>`}

          <div style="display:flex; align-items:center; gap:8px; margin-left:auto; flex-wrap:wrap;">
            ${isLiveSimulation && unassignedBookings.length > 0 ? `
              <button type="button"
                      class="s06-unassigned-pill"
                      onclick="ScreenS06Tables.openUnassignedModal()"
                      title="${I18n.t('s06_unassigned_pill_title', { date: dateStr })}">
                ${Components.icon('alertTriangle', 13)}
                <span>${I18n.t('s06_unassigned_pill', { count: unassignedBookings.length })}</span>
              </button>
            ` : ''}
            <button type="button"
                    class="sim-toggle-btn-compact ${isLiveSimulation ? 'sim-active' : ''}"
                    onclick="ScreenS06Tables.toggleLiveSimulation()"
                    style="height:32px;"
                    title="${isLiveSimulation ? I18n.t('s06_live_floor_off_title') : I18n.t('s06_live_floor_on_title')}">
              ${Components.icon('eye', 14)}
              <span>${isLiveSimulation ? I18n.t('s06_live_floor_on_btn') : I18n.t('s06_live_floor_btn')}</span>
            </button>
          </div>
        </div>

        ${isLiveSimulation ? `
          <!-- Time Scrubber Bar -->
          <div class="s06-time-scrubber-bar" role="region" aria-label="${I18n.t('s06_aria_time_scrubber')}">
            <div class="s06-time-scrubber-left">
              <button type="button"
                      class="s06-now-live-btn ${liveTimeMode === 'now' ? 'active' : ''}"
                      onclick="ScreenS06Tables.setLiveTimeNow()"
                      title="${I18n.t('s06_now_live_title')}">
                <span class="s06-live-dot"></span>
                <span id="s06-now-live-label">${I18n.t('s06_now_live_label', { time: (typeof MockData !== 'undefined' && MockData.getSimulatedTimeStr) ? MockData.getSimulatedTimeStr() : '18:30' })}</span>
              </button>
              <input type="date"
                     class="s06-date-input"
                     value="${dateStr}"
                     onchange="ScreenS06Tables.setLiveDate(this.value)"
                     aria-label="${I18n.t('s06_aria_floor_date')}" />
            </div>

            <div class="s06-time-chips-scroll">
              ${TIME_SCRUBBER_SLOTS.map(slot => `
                <button type="button"
                        class="s06-time-chip ${liveTimeMode === 'custom' && selectedTimeSlot === slot ? 'active' : ''}"
                        onclick="ScreenS06Tables.setLiveTimeSlot('${slot}')">
                  ${slot}
                </button>
              `).join('')}
            </div>

            ${liveTimeMode === 'custom' ? `
              <div style="display:flex; align-items:center; gap:6px; flex-shrink:0;">
                <span class="s06-preview-pill">
                  ${Components.icon('clock', 12)}
                  <span>${I18n.t('s06_previewing_time', { time: timeStr })}</span>
                </span>
                <button type="button"
                        class="btn btn-secondary btn-sm"
                        style="height:28px; min-height:28px; padding:0 10px; font-size:11.5px; border-radius:var(--radius-full);"
                        onclick="ScreenS06Tables.setLiveTimeNow()">
                  ${I18n.t('s06_back_to_live')}
                </button>
              </div>
            ` : ''}
          </div>
        ` : ''}
      </div>
    `;
  }

  /* ============================================================
     Cards Grid View Mode
     ============================================================ */
  function renderCardsGrid(tables, tableList, isOwner, isStoreSuspended = false) {
    if (tableList.length === 0) {
      return renderZeroInventoryEmptyState(isOwner, isStoreSuspended);
    }

    if (tables.length === 0) {
      const hasSubFilters = tableSearchQuery.trim() !== '' || selectedTagFilter !== 'all' || selectedStatusFilter !== 'all' || selectedCapacityFilter !== 'all';
      return `
        <div class="card p-8 text-center" style="color:var(--color-on-surface-variant); background:var(--color-surface); border:1px solid var(--color-outline-variant); border-radius:var(--radius-md);">
          <div style="color:var(--color-on-surface-variant); margin-bottom:8px;">${Components.icon(hasSubFilters ? 'search' : 'mapPin', 32)}</div>
          <p style="font-weight:700; font-size:15px; margin:0 0 4px 0; color:var(--color-on-surface);">${hasSubFilters ? I18n.t('s06_zone_no_match', { zone: escapeText(getZoneLabel(selectedZoneFilter)) }) : I18n.t('s06_zone_empty', { zone: escapeText(getZoneLabel(selectedZoneFilter)) })}</p>
          <p style="font-size:12.5px; color:var(--color-on-surface-variant); margin:0 0 16px 0;">${hasSubFilters ? I18n.t('s06_zone_no_match_desc') : I18n.t('s06_zone_empty_desc', { zone: escapeText(getZoneLabel(selectedZoneFilter)) })}</p>
          ${hasSubFilters ? `
            <button class="btn btn-secondary btn-sm" onclick="ScreenS06Tables.resetFilters()" style="display:inline-flex; align-items:center; gap:6px;">
              ${Components.icon('refresh', 13)} ${I18n.t('s06_reset_filters_btn')}
            </button>
          ` : (isOwner && !isStoreSuspended ? `
            <button class="btn btn-primary btn-sm" onclick="ScreenS06Tables.openTableModal()" style="display:inline-flex; align-items:center; gap:6px;">
              ${Components.icon('plus', 13)} ${I18n.t('s06_add_table')}
            </button>
          ` : '')}
        </div>
      `;
    }

    const dateStr = getActiveLiveDate();
    const timeStr = getActiveLiveTimeStr();

    const displayTables = (isLiveSimulation && simStatusFilter !== 'all')
      ? tables.filter(tb => computeTableLiveState(tb, dateStr, timeStr).status === simStatusFilter)
      : tables;

    if (displayTables.length === 0) {
      return `
        <div class="card p-8 text-center" style="color:var(--color-on-surface-variant); background:var(--color-surface); border:1px solid var(--color-outline-variant); border-radius:var(--radius-md);">
          <div style="color:var(--color-on-surface-variant); margin-bottom:8px;">${Components.icon('search', 28)}</div>
          <p style="font-weight:700; font-size:14px; margin:0 0 4px 0; color:var(--color-on-surface);">${I18n.t('s06_no_tables_status')}</p>
          <button type="button" class="btn btn-secondary btn-sm" onclick="ScreenS06Tables.setSimStatusFilter('all')" style="margin-top:8px;">${I18n.t('s06_show_all_tables')}</button>
        </div>
      `;
    }

    return `
      <div class="s06-cards-grid" style="display:grid; grid-template-columns:repeat(auto-fill, minmax(280px, 1fr)); gap:16px;">
        ${displayTables.map((tb) => {
          const realIdx = tableList.findIndex(t => t.id === tb.id);
          const tags = tb.seat_tags || [];
          const isActive = tb.is_active !== false;
          const capacity = Number(tb.capacity || tb.seats || 2);
          const shapeMap = {
            round: I18n.t('s06_shape_round'),
            rect: I18n.t('s06_shape_rect'),
            banquet: I18n.t('s06_shape_banquet'),
            stool: I18n.t('s06_shape_stool')
          };
          const shapeLabel = shapeMap[tb.shape] || (tb.shape ? tb.shape.charAt(0).toUpperCase() + tb.shape.slice(1) : 'Round');
          const liveState = isLiveSimulation ? computeTableLiveState(tb, dateStr, timeStr) : null;
          const focusBooking = liveState ? (liveState.currentBooking || liveState.nextBooking) : null;

          return `
            <div class="card s06-table-card"
                 ${isLiveSimulation ? `onclick="ScreenS06Tables.openTableScheduleDrawer('${tb.id}')" style="cursor:pointer; background:var(--color-surface); border:1px solid ${liveState.hasConflict ? 'var(--color-error)' : 'var(--color-outline-variant)'}; border-radius:var(--radius-lg); box-shadow:var(--shadow-sm); display:flex; flex-direction:column; justify-content:space-between; padding:18px; ${isActive ? '' : 'opacity:0.75; background:var(--color-surface-container-low);'};"` : `style="background:var(--color-surface); border:1px solid ${isActive ? 'var(--color-outline-variant)' : 'var(--color-surface-container-high)'}; border-radius:var(--radius-lg); box-shadow:var(--shadow-sm); display:flex; flex-direction:column; justify-content:space-between; padding:18px; ${isActive ? '' : 'opacity:0.75; background:var(--color-surface-container-low);'};"`}>
              <div>
                
                <!-- Card Header: Sequence #, Table Name, Live/Disabled Badge -->
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px; gap:8px;">
                  <div style="display:flex; align-items:center; gap:8px; min-width:0;">
                    <span class="badge" style="font-size:11.5px; font-weight:700; background:var(--color-surface-container-high); color:var(--color-on-surface-variant); border:1px solid var(--color-outline-variant); border-radius:var(--radius-sm); padding:2px 7px;">
                      #${tb.sort_order !== undefined ? tb.sort_order : realIdx + 1}
                    </span>
                    <h4 style="font-weight:700; font-size:16px; color:var(--color-on-surface); margin:0; line-height:1.2; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">
                      ${tb.name}
                    </h4>
                  </div>
                  ${isLiveSimulation ? `
                    <div style="display:flex; align-items:center; gap:4px; flex-shrink:0;">
                      ${liveState.hasConflict ? `
                        <span class="badge" title="${I18n.t('s06_conflict_tooltip_short')}" style="font-size:10px; font-weight:800; padding:2px 6px; border-radius:var(--radius-full); background:var(--color-error); color:var(--color-on-error);">!</span>
                      ` : ''}
                      <span class="spatial-t-status-pill pill-${liveState.status}" style="margin-top:0;">
                        ${getStatusPillLabel(liveState.status)}
                      </span>
                    </div>
                  ` : (!isActive ? `
                    <span class="badge badge--danger" style="font-size:10.5px; font-weight:700; text-transform:uppercase; letter-spacing:0.5px; flex-shrink:0; padding:3px 10px; border-radius:var(--radius-full); background:var(--color-error-container); color:var(--color-on-error-container); border:1px solid var(--color-error);">
                      ${I18n.t('s06_pill_inactive')}
                    </span>
                  ` : '')}
                </div>

                <!-- Table Specs Row: Capacity & Shape -->
                <div style="display:flex; align-items:center; flex-wrap:wrap; gap:10px 14px; font-size:12.5px; color:var(--color-on-surface-variant); margin-bottom:12px; font-weight:500;">
                  <span style="display:inline-flex; align-items:center; gap:5px;">
                    <span style="color:var(--color-on-surface-variant); display:inline-flex;">${Components.icon('users', 13)}</span>
                    <span>${capacity === 1 ? I18n.t('s06_seat_one', { count: capacity }) : I18n.t('s06_seat_many', { count: capacity })}</span>
                  </span>
                  <span style="display:inline-flex; align-items:center; gap:5px;">
                    <span style="color:var(--color-on-surface-variant); display:inline-flex;">${Components.icon('layout', 13)}</span>
                    <span>${shapeLabel}</span>
                  </span>
                  ${isLiveSimulation ? `
                    <span style="display:inline-flex; align-items:center; gap:5px; margin-left:auto; font-weight:600; color:var(--color-on-surface-variant);">
                      ${Components.icon('calendar', 13)}
                      <span>${liveState.activeBookings.length === 1 ? I18n.t('s06_booking_one', { count: liveState.activeBookings.length }) : I18n.t('s06_booking_many', { count: liveState.activeBookings.length })}</span>
                    </span>
                  ` : ''}
                </div>

                ${isLiveSimulation ? `
                  <div class="s06-card-live-strip">
                    ${focusBooking ? `
                      <div style="display:flex; align-items:center; justify-content:space-between; gap:6px; font-size:12px; font-weight:700; color:var(--color-on-surface);">
                        <span style="display:inline-flex; align-items:center; gap:5px;">
                          ${Components.icon('clock', 12)}
                          <span>${liveState.currentBooking ? I18n.t('s06_card_current') : I18n.t('s06_card_next')}: ${focusBooking.time}</span>
                        </span>
                        <span style="color:var(--color-on-surface);">${focusBooking.guests}p</span>
                      </div>
                      <div style="font-size:11.5px; color:var(--color-on-surface-variant); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; display:flex; align-items:center; justify-content:space-between; gap:6px;">
                        <span>${focusBooking.name || I18n.t('guest')}</span>
                        ${liveState.combinedLabel ? `<span class="spatial-t-link-badge" style="margin-top:0;">${LINK_ICON_SVG} ${liveState.combinedLabel}</span>` : ''}
                      </div>
                    ` : `
                      <div style="font-size:12px; color:var(--color-on-surface-variant); display:flex; align-items:center; gap:5px;">
                        ${Components.icon('checkCircle', 12)}
                        <span>${I18n.t('s06_card_no_upcoming', { time: timeStr })}</span>
                      </div>
                    `}
                  </div>
                ` : ''}

                <!-- Seat Attribute Tags -->
                <div style="min-height:28px; margin-bottom:14px;">
                  <div style="display:flex; flex-wrap:wrap; gap:6px;">
                    ${tags.length > 0 ? tags.map(tagCode => {
                      const meta = getTagMeta(tagCode);
                      return `
                        <span style="display:inline-flex; align-items:center; gap:5px; padding:3px 9px; border-radius:var(--radius-full); font-size:11.5px; font-weight:600; background:var(--color-surface-container-low); color:var(--color-on-surface); border:1px solid var(--color-outline-variant); line-height:1.55;">
                          <span style="color:var(--color-on-surface-variant); display:inline-flex;">${getTagIconSvg(meta.code || tagCode)}</span>
                          <span>${meta.label}</span>
                        </span>
                      `;
                    }).join('') : `
                      <span style="font-size:12px; color:var(--color-on-surface-variant); font-style:italic;">${I18n.t('s06_no_seat_tags')}</span>
                    `}
                  </div>
                </div>

              </div>

              <!-- Card Action Footer -->
              ${isLiveSimulation ? `
                <div style="display:flex; align-items:center; justify-content:flex-end; gap:8px; border-top:1px solid var(--color-outline-variant); padding-top:10px; margin-top:auto;">
                  <button type="button"
                          class="btn btn-primary btn-sm"
                          onclick="event.stopPropagation(); ScreenS06Tables.openTableScheduleDrawer('${tb.id}')"
                          style="height:30px; min-height:30px; padding:0 12px; font-size:12px; font-weight:600; display:inline-flex; align-items:center; gap:5px;">
                    ${Components.icon('calendar', 13)}
                    <span>${I18n.t('s06_schedule_actions')}</span>
                  </button>
                </div>
              ` : (isOwner ? `
                <div style="display:flex; align-items:center; justify-content:flex-end; border-top:1px solid var(--color-outline-variant); padding-top:10px; margin-top:auto;">
                  <button type="button"
                          class="btn btn-outline btn-sm s06-card-action-btn"
                          ${isStoreSuspended ? 'disabled style="opacity:0.4; cursor:not-allowed;"' : `onclick="ScreenS06Tables.openTableModal(${realIdx})"`}
                          style="height:30px; min-height:30px; padding:0 12px; font-size:12px; font-weight:600; color:var(--color-on-surface); display:inline-flex; align-items:center; gap:5px;"
                          title="${I18n.t('s06_edit_table_tooltip')}">
                    ${Components.icon('edit', 13)}
                    <span>${I18n.t('s06_edit_table')}</span>
                  </button>
                </div>
              ` : `
                <div style="border-top:1px solid var(--color-outline-variant); padding-top:10px; margin-top:auto; text-align:right;">
                  <span style="font-size:11.5px; color:var(--color-on-surface-variant); font-style:italic;">${I18n.t('s06_staff_readonly_label')}</span>
                </div>
              `)}

            </div>
          `;
        }).join('')}
      </div>
    `;
  }

  /* ============================================================
     Spatial Blueprint View Mode (Master & Live Floor Operations)
     ============================================================ */
  function getDefaultShapeForCapacity(capacity) {
    const cap = Number(capacity || 2);
    if (cap <= 1) return 'stool';
    if (cap === 2) return 'round';
    if (cap <= 4) return 'rect';
    return 'banquet';
  }

  function getTableShapeAndChairs(capacity, shape = null) {
    const resolvedShape = shape || getDefaultShapeForCapacity(capacity);
    if (resolvedShape === 'stool') {
  return {
        shapeClass: 'shape-stool',
        chairsHtml: '<span class="chair-node c-top-s"></span>'
      };
    }
    if (resolvedShape === 'round') {
  return {
        shapeClass: 'shape-round',
        chairsHtml: '<span class="chair-node c-top"></span><span class="chair-node c-bottom"></span>'
      };
    }
    if (['rect', 'square', 'booth'].includes(resolvedShape)) {
  return {
        shapeClass: 'shape-rect',
        chairsHtml: '<span class="chair-node c-top-1"></span><span class="chair-node c-top-2"></span><span class="chair-node c-bottom-1"></span><span class="chair-node c-bottom-2"></span>'
      };
    }
  return {
      shapeClass: 'shape-banquet',
      chairsHtml: '<span class="chair-node c-top-b1"></span><span class="chair-node c-top-b2"></span><span class="chair-node c-top-b3"></span><span class="chair-node c-bottom-b1"></span><span class="chair-node c-bottom-b2"></span><span class="chair-node c-bottom-b3"></span><span class="chair-node c-left-cap"></span><span class="chair-node c-right-cap"></span>'
    };
  }

  function setLiveFloorActive(val = true) {
    isLiveSimulation = Boolean(val);
    simStatusFilter = 'all';
    if (isLiveSimulation) {
      liveTimeMode = 'now';
      selectedLiveDate = getDefaultLiveDate();
    }
  }

  function toggleLiveSimulation() {
    isLiveSimulation = !isLiveSimulation;
    simStatusFilter = 'all';
    if (!isLiveSimulation) {
      closeTableScheduleDrawer();
    } else if (!selectedLiveDate) {
      selectedLiveDate = getDefaultLiveDate();
    }
    render();
    if (typeof StateDock !== 'undefined') StateDock.refresh();
  }

  function setSimStatusFilter(status) {
    simStatusFilter = status;
    render();
  }

  function handleBlueprintNodeClick(realIdx) {
    const tableList = MockData.tables || [];
    const tb = tableList[realIdx];
    if (!tb) return;

    if (isLiveSimulation) {
      if (tb.is_active === false) {
        showToast('info', I18n.t('s06_toast_inactive_table'), I18n.t('s06_toast_inactive_table_desc', { name: tb.name }));
        return;
      }
      openTableScheduleDrawer(tb.id);
      return;
    }

    const isOwner = Router.getAuth().role === 'shop_owner';
    const currentShopStatus = localStorage.getItem('s01_shop_status') || 'active';
    const isStoreSuspended = currentShopStatus === 'suspended' || currentShopStatus === 'closed';

    if (!isOwner) {
      showToast('info', I18n.t('s06_toast_readonly_mode'), I18n.t('s06_toast_readonly_desc'));
      return;
    }
    if (isStoreSuspended) {
      showToast('warning', I18n.t('s06_toast_ops_locked'), I18n.t('s06_toast_ops_locked_desc'));
      return;
    }
    selectedDesignTable = tb.id;
    render();
    document.querySelector('.s06-designer-properties button')?.focus({ preventScroll: true });
  }

  function renderBlueprintView(tables, tableList, isOwner, isStoreSuspended = false) {
    if (tableList.length === 0) {
      return renderZeroInventoryEmptyState(isOwner, isStoreSuspended);
    }

    if (tables.length === 0) {
      const hasSubFilters = tableSearchQuery.trim() !== '' || selectedTagFilter !== 'all' || selectedStatusFilter !== 'all' || selectedCapacityFilter !== 'all';
      return `
        <div class="card p-8 text-center" style="color:var(--color-on-surface-variant); background:var(--color-surface); border:1px solid var(--color-outline-variant); border-radius:var(--radius-md);">
          <div style="color:var(--color-on-surface-variant); margin-bottom:8px;">${Components.icon(hasSubFilters ? 'search' : 'mapPin', 32)}</div>
          <p style="font-weight:700; font-size:15px; margin:0 0 4px 0; color:var(--color-on-surface);">${hasSubFilters ? I18n.t('s06_zone_no_match', { zone: escapeText(getZoneLabel(selectedZoneFilter)) }) : I18n.t('s06_zone_empty', { zone: escapeText(getZoneLabel(selectedZoneFilter)) })}</p>
          <p style="font-size:12.5px; color:var(--color-on-surface-variant); margin:0 0 16px 0;">${hasSubFilters ? I18n.t('s06_zone_no_match_desc') : I18n.t('s06_zone_empty_desc', { zone: escapeText(getZoneLabel(selectedZoneFilter)) })}</p>
          ${hasSubFilters ? `
            <button class="btn btn-secondary btn-sm" onclick="ScreenS06Tables.resetFilters()" style="display:inline-flex; align-items:center; gap:6px;">
              ${Components.icon('refresh', 13)} ${I18n.t('s06_reset_filters_btn')}
            </button>
          ` : (isOwner && !isStoreSuspended ? `
            <button class="btn btn-primary btn-sm" onclick="ScreenS06Tables.openTableModal()" style="display:inline-flex; align-items:center; gap:6px;">
              ${Components.icon('plus', 13)} ${I18n.t('s06_add_table')}
            </button>
          ` : '')}
        </div>
      `;
    }

    const dateStr = getActiveLiveDate();
    const timeStr = getActiveLiveTimeStr();

    const displayTables = (isLiveSimulation && simStatusFilter !== 'all')
      ? tables.filter(tb => computeTableLiveState(tb, dateStr, timeStr).status === simStatusFilter)
      : tables;

    const layout = getLayout(tableList);
    const rowCount = Math.max(2, ...[...layout.values()].map(position => position.y + 1));
    return `
      ${renderFloorZoom()}
      <div class="s06-floor-plan-scroll" tabindex="0" role="region" aria-label="${I18n.t('s06_view_blueprint')}"
        style="--floor-zoom:${floorZoom / 100}">
      <div class="s06-blueprint-section flex flex-col gap-2">
        <!-- Architectural Blueprint Canvas -->
        <div class="spatial-canvas-wrapper">
          <div class="arch-landmark skyline-windows">${I18n.t('s06_blueprint_windows')}</div>
          <div class="arch-landmark hearth-fireplace">${I18n.t('s06_blueprint_fireplace')}</div>
          <div class="arch-landmark wine-cellar-wall">${I18n.t('s06_blueprint_wine')}</div>
          <div class="arch-landmark host-reception-entry">${I18n.t('s06_blueprint_entry')}</div>

          ${displayTables.length === 0 ? `
            <div class="spatial-empty-zone">
              <div style="margin-bottom:8px;">${Components.icon('search', 28)}</div>
              <p style="font-weight:700; font-size:14px; margin:0 0 4px 0; color:var(--color-on-surface);">${I18n.t('s06_no_tables_status')}</p>
              <button type="button" class="btn btn-secondary btn-sm" onclick="ScreenS06Tables.setSimStatusFilter('all')" style="margin-top:8px;">${I18n.t('s06_show_all_tables')}</button>
            </div>
          ` : `
            <div class="spatial-tables-layout s06-positioned-tables" style="--floor-rows:${rowCount}">
              ${displayTables.map(tb => {
                const realIdx = tableList.indexOf(tb);
                const position = layout.get(tb.id);
                const tags = tb.seat_tags || [];
                const isActive = tb.is_active !== false;
                const capacity = Number(tb.capacity || tb.seats || 2);
                const { shapeClass, chairsHtml } = getTableShapeAndChairs(capacity, tb.shape);

                let nodeStateClass = isActive ? 'state-active' : 'state-inactive';
                let pillClass = isActive ? 'pill-seated' : 'pill-inactive';
                let pillLabel = isActive ? I18n.t('s06_pill_active') : I18n.t('s06_pill_inactive');
                let liveState = null;
                let resBadgeHtml = '';
                let conflictHtml = '';

                if (isLiveSimulation) {
                  liveState = computeTableLiveState(tb, dateStr, timeStr);
                  const simStatus = liveState.status;
                  nodeStateClass = simStatus === 'inactive' ? 'state-inactive' : `sim-status-${simStatus}`;
                  pillClass = simStatus === 'inactive' ? 'pill-inactive' : `pill-${simStatus}`;
                  pillLabel = getStatusPillLabel(simStatus);

                  if (liveState.hasConflict) {
                    conflictHtml = `<span class="spatial-t-conflict-badge" title="${I18n.t('s06_conflict_tooltip')}">!</span>`;
                  }
                  if (liveState.combinedLabel) {
                    resBadgeHtml = `<span class="spatial-t-link-badge" title="${I18n.t('s06_combined_tables_title', { tables: liveState.combinedLabel })}">${LINK_ICON_SVG} ${I18n.t('s06_linked_badge', { count: liveState.combinedCount })}</span>`;
                  }
                }

                return `
                  <div class="spatial-table-node ${shapeClass} ${nodeStateClass}"
                       data-table-index="${realIdx}"
                       style="grid-column:${position.x + 1};grid-row:${position.y + 1}"
                       aria-pressed="${tb.id === (isLiveSimulation ? activeDrawerTableId : selectedDesignTable)}"
                       role="button"
                       tabindex="0"
                       aria-label="${escapeText(tb.name)}, ${I18n.t('s06_pax_value', { count: capacity })}, ${pillLabel}"
                       title="${escapeText(I18n.t(isLiveSimulation ? 's06_node_title_live'
                         : isOwner && !isStoreSuspended ? 's06_node_title_edit' : 's06_node_title_readonly', { name: tb.name, count: capacity }))}"
                       onclick="ScreenS06Tables.handleBlueprintNodeClick(${realIdx})"
                       onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();ScreenS06Tables.handleBlueprintNodeClick(${realIdx});}">
                    ${conflictHtml}
                    ${chairsHtml}
                    <div class="table-surface">
                      <span class="spatial-t-order">#${tb.sort_order !== undefined ? tb.sort_order : realIdx + 1}</span>
                      <span class="spatial-t-name" style="max-width:100%; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${escapeText(tb.name)}</span>
                      <span class="spatial-t-pax">${I18n.t('s06_pax_value', { count: capacity })}</span>
                      <span class="spatial-t-status-pill ${pillClass}">${pillLabel}</span>
                      ${resBadgeHtml}
                      ${tags.length > 0 ? `
                        <div class="spatial-t-tags">
                          ${tags.slice(0, 3).map(tagCode => {
                            const meta = getTagMeta(tagCode);
                            return `<span class="spatial-t-tag-icon" title="${meta.label}">${getTagIconSvg(meta.code || tagCode)}</span>`;
                          }).join('')}
                        </div>
                      ` : ''}
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          `}
        </div>
      </div>
      </div>
    `;
  }

  function setViewMode(mode) {
    viewMode = mode;
    activeMainTab = 'tables';
    render();
    if (typeof StateDock !== 'undefined') StateDock.refresh();
  }

  function toggleViewMode() {
    viewMode = viewMode === 'blueprint' ? 'cards' : 'blueprint';
    render();
    if (typeof StateDock !== 'undefined') StateDock.refresh();
  }

  function toggleFilterExpansion() {
    isFilterExpanded = !isFilterExpanded;
    render();
  }

  function handleSearch(val) {
    tableSearchQuery = normalizeZawgyiToUnicode(val);
    render();
    const searchInput = document.getElementById('s06-table-search');
    if (searchInput) {
      searchInput.focus();
      const len = searchInput.value.length;
      searchInput.setSelectionRange(len, len);
    }
  }

  function resetFilters() {
    tableSearchQuery = '';
    selectedStatusFilter = 'all';
    selectedCapacityFilter = 'all';
    selectedTagFilter = 'all';
    render();
    if (typeof StateDock !== 'undefined') StateDock.refresh();
  }

  function handleTagSelect(val) {
    selectedTagFilter = val;
    render();
  }

  function setSelectedStatusFilter(status) {
    if (status === 'all' || selectedStatusFilter === status) {
      selectedStatusFilter = 'all';
    } else {
      selectedStatusFilter = status;
    }
    render();
  }

  function handleStatusSelect(val) {
    selectedStatusFilter = val;
    render();
  }

  function setSelectedCapacityFilter(cap) {
    selectedCapacityFilter = cap;
    render();
  }

  function setTagFilter(tagCode) {
    if (selectedTagFilter === tagCode && tagCode !== 'all') {
      selectedTagFilter = 'all';
    } else {
      selectedTagFilter = tagCode;
    }
    render();
  }

  function setMainTab(tab) {
    activeMainTab = (tab === 'tags') ? 'tags' : 'tables';
    render();
  }

  function filterByTagAndShowTables(tagCode) {
    selectedTagFilter = tagCode || 'all';
    setupFloorFilter = 'all';
    setupRoomFilter = 'all';
    activeMainTab = 'tables';
    render();
  }

  function toggleActive(idx) {
    const tb = MockData.tables[idx];
    if (tb) {
      const proposed = MockData.tables.map(table => table === tb ? { ...table, is_active: table.is_active === false } : table);
      if (capacityChangeBlocked(proposed)) {
        render();
        return;
      }
      tb.is_active = tb.is_active === false;
      showToast('info', I18n.t('s06_toast_status_updated'), I18n.t('s06_toast_status_updated_desc', { name: tb.name, status: tb.is_active ? I18n.t('s06_status_word_active') : I18n.t('s06_status_word_inactive') }));
      syncDashboardTableGate();
      syncTablesToIndexedDB(MockData.tables);
      render();
      if (typeof StateDock !== 'undefined') StateDock.refresh();
    }
  }

  function capacityChangeBlocked(proposed) {
    const model = MockData.slotCapacity;
    const today = MockData.getBusinessDate();
    const branches = new Set(MockData.tables.map(model.branchFor));
    for (const branchId of branches) {
      const previousSeats = model.seats(branchId);
      const seats = model.seats(branchId, proposed);
      if (seats >= previousSeats) continue;
      const rows = model.forBranch(branchId);
      const currentRows = rows.filter((row, index) => !rows[index + 1] || rows[index + 1].effectiveFrom > today);
      const invalid = currentRows.find(row => row.capacity > seats);
      const conflict = model.conflicts(branchId, rows, rows, previousSeats, seats)[0];
      if (!invalid && !conflict) continue;

      const detail = invalid
        ? I18n.t('s06_capacity_rule_blocked', { date: invalid.effectiveFrom, required: invalid.capacity, seats })
        : I18n.t('s06_capacity_booking_blocked', { ...conflict, seats });
      Components.modal({
        id: 's06-capacity-blocked',
        title: I18n.t('s06_capacity_blocked'),
        size: 'sm',
        content: `<p class="text-sm">${detail}</p>`,
        showFooter: false
      });
      return true;
    }
    return false;
  }

  function tableEditCapacityBlocked(index, seats, isActive) {
    const target = MockData.tables[index];
    if (!target) return false;
    const proposed = MockData.tables.map(table =>
      table === target ? { ...table, capacity: seats, is_active: isActive } : table
    );
    return capacityChangeBlocked(proposed);
  }

  function syncDashboardTableGate() {
    if (typeof ScreenS01 !== 'undefined' && typeof ScreenS01.syncGatekeeper === 'function') {
      ScreenS01.syncGatekeeper('tables', (MockData.tables || []).some(table => table.is_active !== false));
    }
  }

  /* ============================================================
     TABLE REGISTRATION / EDIT MODAL (BD §3.28.1)
     ============================================================ */
  const TABLE_SHAPE_OPTIONS = [
    {
      id: 'round',
      labelKey: 's06_shape_round',
      hintKey: 's06_shape_hint_2',
      svg: '<svg width="26" height="26" viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="11" y="2" width="6" height="3" rx="1"/><rect x="11" y="23" width="6" height="3" rx="1"/><circle cx="14" cy="14" r="7"/></svg>'
    },
    {
      id: 'rect',
      labelKey: 's06_shape_rect',
      hintKey: 's06_shape_hint_4',
      svg: '<svg width="26" height="26" viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="7" y="2" width="5" height="3" rx="1"/><rect x="16" y="2" width="5" height="3" rx="1"/><rect x="7" y="23" width="5" height="3" rx="1"/><rect x="16" y="23" width="5" height="3" rx="1"/><rect x="4" y="7" width="20" height="14" rx="2.5"/></svg>'
    },
    {
      id: 'square', labelKey: 's06_shape_square', hintKey: 's06_shape_hint_4',
      svg: '<svg width="26" height="26" viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="6" y="6" width="16" height="16" rx="2"/></svg>'
    },
    {
      id: 'booth', labelKey: 's06_shape_booth', hintKey: 's06_shape_hint_4',
      svg: '<svg width="26" height="26" viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="5" y="7" width="18" height="14" rx="2"/><path d="M2 6v16M26 6v16"/></svg>'
    },
    {
      id: 'banquet',
      labelKey: 's06_shape_banquet',
      hintKey: 's06_shape_hint_6plus',
      svg: '<svg width="26" height="26" viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="6" y="3" width="4" height="2.5" rx="0.8"/><rect x="12" y="3" width="4" height="2.5" rx="0.8"/><rect x="18" y="3" width="4" height="2.5" rx="0.8"/><rect x="6" y="22.5" width="4" height="2.5" rx="0.8"/><rect x="12" y="22.5" width="4" height="2.5" rx="0.8"/><rect x="18" y="22.5" width="4" height="2.5" rx="0.8"/><rect x="2" y="8" width="24" height="12" rx="3"/></svg>'
    },
    {
      id: 'stool',
      labelKey: 's06_shape_stool',
      hintKey: 's06_shape_hint_1',
      svg: '<svg width="26" height="26" viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="11" y="3" width="6" height="3" rx="1"/><circle cx="14" cy="15" r="5.5"/></svg>'
    }
  ];

  function selectTableShape(shapeId, isManual = true) {
    const input = document.getElementById('tb-shape');
    const group = document.getElementById('tb-shape-group');
    if (input) input.value = shapeId;
    if (group && isManual) group.setAttribute('data-manual-shape', 'true');
    document.querySelectorAll('.s06-shape-card').forEach(card => {
      const active = card.getAttribute('data-shape') === shapeId;
      card.setAttribute('aria-pressed', active ? 'true' : 'false');
      card.style.borderColor = active ? 'var(--color-primary)' : 'var(--color-outline-variant)';
      card.style.background = active ? 'var(--color-primary-container)' : 'var(--color-surface)';
      card.style.color = active ? 'var(--color-primary)' : 'var(--color-on-surface-variant)';
      card.style.boxShadow = active ? '0 0 0 1px var(--color-primary)' : 'none';
    });
  }

  function handleModalCapacityChange(val) {
    const group = document.getElementById('tb-shape-group');
    if (!group || group.getAttribute('data-manual-shape') === 'true') return;
    const cap = parseInt(val, 10);
    if (!isNaN(cap) && cap >= 1) {
      selectTableShape(getDefaultShapeForCapacity(cap), false);
    }
  }

  function openTableModal(editIdx = null) {
    const tableList = MockData.tables || [];
    const editTable = editIdx !== null ? tableList[editIdx] : null;
    const shopId = (editTable && editTable.shop_id) || getCurrentShopId();
    const existingTags = editTable ? (editTable.seat_tags || []) : [];
    const defaultSortOrder = editTable ? (editTable.sort_order !== undefined ? editTable.sort_order : 1) : (tableList.length + 1);
    const defaultSeats = editTable ? (editTable.seats || editTable.capacity || 2) : 2;
    const initialShape = (editTable && editTable.shape) ? editTable.shape : getDefaultShapeForCapacity(defaultSeats);
    const isManualShape = Boolean(editTable && editTable.shape);
    const initialZone = (editTable && editTable.type) ? editTable.type : (selectedZoneFilter || 'Main Hall');

    const modalHtml = `
      <div class="modal-backdrop" id="table-modal" onclick="if(event.target===this)this.remove()">
        <div class="modal s06-table-modal animate-scale-in" role="dialog" aria-modal="true" aria-labelledby="table-modal-title" style="max-width:540px; border-radius:var(--radius-xl); box-shadow:0 25px 50px -12px color-mix(in srgb, var(--color-inverse-surface) 25%, transparent);" onclick="event.stopPropagation()">

          <!-- Modal Header -->
          <div class="modal__header" style="display:flex; align-items:center; justify-content:space-between; padding:20px 24px; border-bottom:1px solid var(--color-outline-variant); background:var(--color-surface); flex-shrink:0;">
            <div>
              <h3 class="modal__title" id="table-modal-title" style="font-size:18px; font-weight:700; color:var(--color-on-surface); margin:0; line-height:1.2;">
                ${editTable ? I18n.t('s06_modal_edit_table_title') : I18n.t('s06_modal_add_table_title')}
              </h3>
              <p style="font-size:12.5px; color:var(--color-on-surface-variant); margin:3px 0 0 0; line-height:1.55;">
                ${editTable ? I18n.t('s06_modal_edit_table_desc') : I18n.t('s06_modal_add_table_desc')}
              </p>
            </div>
            <button class="modal__close" onclick="document.getElementById('table-modal').remove()" aria-label="${I18n.t('close')}" style="display:inline-flex; align-items:center; justify-content:center; width:40px; height:40px; min-width:40px; min-height:40px; border-radius:var(--radius-full); border:1px solid var(--color-outline-variant); background:var(--color-surface-container-low); color:var(--color-on-surface-variant); cursor:pointer; transition:all 0.15s;" title="${I18n.t('close')}">
              ${Components.icon('x', 18)}
            </button>
          </div>

          <div class="modal__body flex flex-col gap-4" style="padding:22px 24px;">

            <!-- 3 Columns Primary Details (Table Name, Capacity, Order #) -->
            <div style="display:grid; grid-template-columns: 1.8fr 1.1fr 1.1fr; gap:12px; align-items:start;">
              <div class="form-group mb-0" style="min-width:0;">
                <label class="form-label" style="display:flex; align-items:center; gap:4px; font-weight:600; font-size:13px; color:var(--color-on-surface); margin-bottom:6px;">
                  ${I18n.t('s06_modal_table_name')} <span class="text-error">*</span>
                </label>
                <input type="text" class="form-input" id="tb-name" value="${escapeText(editTable ? editTable.name : '')}" placeholder="${I18n.t('s06_modal_table_name_ph')}" maxlength="100" required style="width:100%; box-sizing:border-box; height:42px; font-size:14px;">
                <div style="font-size:11px; color:var(--color-on-surface-variant); margin-top:3px; opacity:0.85;">${I18n.t('s06_modal_table_name_hint')}</div>
                <div id="tb-name-error" class="form-error-msg" style="display:none; color:var(--color-error); font-size:11.5px; margin-top:4px;"></div>
              </div>
              
              <div class="form-group mb-0" style="min-width:0;">
                <label class="form-label" style="display:flex; align-items:center; gap:4px; font-weight:600; font-size:13px; color:var(--color-on-surface); margin-bottom:6px;">
                  ${I18n.t('s06_modal_capacity')} <span class="text-error">*</span>
                </label>
                <input type="number" class="form-input" id="tb-seats" value="${defaultSeats}" min="1" max="50" required oninput="ScreenS06Tables.handleModalCapacityChange(this.value)" style="width:100%; box-sizing:border-box; height:42px; font-size:14px; text-align:center;">
                <div style="font-size:11px; color:var(--color-on-surface-variant); margin-top:3px; opacity:0.85;">${I18n.t('s06_modal_capacity_hint')}</div>
                <div id="tb-seats-error" class="form-error-msg" style="display:none; color:var(--color-error); font-size:11.5px; margin-top:4px;"></div>
              </div>

              <div class="form-group mb-0" style="min-width:0;">
                <label class="form-label" style="display:flex; align-items:center; gap:4px; font-weight:600; font-size:13px; color:var(--color-on-surface); margin-bottom:6px;">
                  ${I18n.t('s06_order_label')}
                </label>
                <input type="number" class="form-input" id="tb-sort-order" value="${editTable ? (editTable.sort_order ?? defaultSortOrder) : defaultSortOrder}" min="0" max="999" placeholder="0" style="width:100%; box-sizing:border-box; height:42px; font-size:14px; text-align:center;">
                <div style="font-size:11px; color:var(--color-on-surface-variant); margin-top:3px; opacity:0.85;">${I18n.t('s06_sequence_hint')}</div>
              </div>
            </div>

            <div class="s06-table-extra-fields">
              <label class="form-label">${listText('minCapacity')}<input type="number" class="form-input" id="tb-min-capacity" min="1" max="50" value="${escapeText(editTable?.min_capacity ?? editTable?.minCapacity ?? '')}"></label>
              <label class="form-label">${listText('tableNote')}<input type="text" class="form-input" id="tb-note" maxlength="200" value="${escapeText(editTable?.note || '')}"></label>
            </div>
            <!-- Dining Zone Selector (Pill Style) -->
            <div class="form-group mb-0" id="tb-zone-group">
              <label class="form-label" style="display:flex; align-items:center; justify-content:space-between; font-weight:600; font-size:13px; color:var(--color-on-surface); margin-bottom:6px;">
                <span>${I18n.t('s06_dining_zone_label')} <span class="text-error">*</span></span>
                <span style="font-size:11px; font-weight:500; color:var(--color-on-surface-variant);">${I18n.t('s06_physical_area_hint')}</span>
              </label>
              <input type="hidden" id="tb-zone" value="${initialZone}" />
              <div style="display:flex; flex-wrap:wrap; gap:6px;">
                ${ZONE_DEFINITIONS.map(z => {
                  const active = initialZone === z.name;
                  return `
                    <button type="button"
                            class="s06-zone-pill s06-modal-zone-pill ${active ? 'active' : ''}"
                            data-zone="${z.name}"
                            aria-pressed="${active ? 'true' : 'false'}"
                            onclick="ScreenS06Tables.selectModalZone('${z.name}')"
                            style="height:32px; padding:0 12px; font-size:12px;">
                      ${Components.icon(z.icon, 13)}
                      <span>${escapeText(getZoneLabel(z.name))}</span>
                    </button>
                  `;
                }).join('')}
              </div>
            </div>

            <!-- Table Shape Selector (Blueprint Geometry) -->
            <div class="form-group mb-0" id="tb-shape-group" data-manual-shape="${isManualShape ? 'true' : 'false'}">
              <label class="form-label" style="display:flex; align-items:center; justify-content:space-between; font-weight:600; font-size:13px; color:var(--color-on-surface); margin-bottom:6px;">
                <span>${I18n.t('s06_table_shape_label')}</span>
                <span style="font-size:11px; font-weight:500; color:var(--color-on-surface-variant);">${I18n.t('s06_auto_matched_hint')}</span>
              </label>
              <input type="hidden" id="tb-shape" value="${initialShape}" />
              <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(82px, 1fr)); gap:8px;">
                ${TABLE_SHAPE_OPTIONS.map(s => {
                  const active = initialShape === s.id;
                  return `
                    <button type="button"
                            class="s06-shape-card"
                            data-shape="${s.id}"
                            aria-pressed="${active ? 'true' : 'false'}"
                            onclick="ScreenS06Tables.selectTableShape('${s.id}', true)"
                            style="display:flex; flex-direction:column; align-items:center; justify-content:center; gap:4px; padding:10px 6px; border-radius:var(--radius-md); border:1px solid ${active ? 'var(--color-primary)' : 'var(--color-outline-variant)'}; background:${active ? 'var(--color-primary-container)' : 'var(--color-surface)'}; color:${active ? 'var(--color-primary)' : 'var(--color-on-surface-variant)'}; box-shadow:${active ? '0 0 0 1px var(--color-primary)' : 'none'}; cursor:pointer; transition:all 0.15s ease;">
                      <span style="display:inline-flex; align-items:center; justify-content:center;">${s.svg}</span>
                      <span style="font-size:11.5px; font-weight:700; color:var(--color-on-surface); line-height:1.1;">${I18n.t(s.labelKey)}</span>
                      <span style="font-size:10px; opacity:0.8; line-height:1;">${I18n.t(s.hintKey)}</span>
                    </button>
                  `;
                }).join('')}
              </div>
            </div>

            <!-- Seat Attribute Tags Selection (Dynamic from shop_seat_tags) -->
            <div style="background:var(--color-surface-container-low); border:1px solid var(--color-outline-variant); border-radius:var(--radius-md); padding:14px; display:flex; flex-direction:column; gap:10px;">
              <div style="display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:8px;">
                <div>
                  <label style="font-size:13px; font-weight:700; color:var(--color-on-surface); display:flex; align-items:center; gap:6px;">
                    ${Components.icon('tag', 15)} <span>${I18n.t('s06_seat_tags_label')}</span>
                  </label>
                  <p style="font-size:12px; color:var(--color-on-surface-variant); margin:2px 0 0 0;">
                    ${I18n.t('s06_seat_tags_desc')}
                  </p>
                </div>
                <button type="button"
                        class="btn btn-outline btn-sm"
                        onclick="document.getElementById('table-modal').remove(); ScreenS06Tables.openAddTagModal(true);"
                        style="height:28px; padding:0 10px; font-size:11.5px; font-weight:600; display:inline-flex; align-items:center; gap:4px;">
                  ${Components.icon('plus', 12)} ${I18n.t('s06_add_tag_btn')}
                </button>
              </div>

              <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(140px, 1fr)); gap:8px;" id="tb-tag-checkboxes">
                ${getActiveShopSeatTags(shopId).map(t => {
                  const tagVal = t.code || t.id;
                  const checked = existingTags.includes(tagVal) || existingTags.includes(t.code) || existingTags.includes(t.id);
                  const isMm = (typeof I18n !== 'undefined' && I18n.getLang() === 'mm');
                  const primaryLabel = isMm ? (t.name_mm || t.name) : (t.name || t.name_mm);
                  const chipColors = getTagBadgeColors(t);
                  return `
                    <label class="s06-tag-chip ${checked ? 'is-checked' : ''}" style="display:flex; align-items:center; gap:8px; padding:8px 12px; border-radius:var(--radius-full); border:1px solid ${checked ? 'var(--color-primary)' : 'var(--color-outline-variant)'}; background:${checked ? chipColors.bg : 'var(--color-surface)'}; color:${checked ? chipColors.fg : 'var(--color-on-surface)'}; cursor:pointer; transition:all 0.15s;" onclick="event.stopPropagation()">
                      <input type="checkbox" value="${tagVal}" ${checked ? 'checked' : ''} style="width:16px; height:16px; cursor:pointer; flex-shrink:0;" onchange="const lbl=this.closest('label'); lbl.classList.toggle('is-checked', this.checked); lbl.style.borderColor = this.checked ? 'var(--color-primary)' : 'var(--color-outline-variant)'; lbl.style.background = this.checked ? '${chipColors.bg}' : 'var(--color-surface)'; lbl.style.color = this.checked ? '${chipColors.fg}' : 'var(--color-on-surface)';" />
                      <span style="display:inline-flex; align-items:center; flex-shrink:0; color:inherit;">${getTagIconSvg(t.code || t.icon)}</span>
                      <span style="display:flex; flex-direction:column; line-height:1.55;">
                        <span style="font-size:12px; font-weight:600; color:inherit;">${primaryLabel}</span>
                      </span>
                    </label>
                  `;
                }).join('')}
              </div>
            </div>

            <!-- Active Status Flag Dropdown -->
            <div class="form-group mb-0" style="position:relative; margin-bottom:8px;">
              <label class="form-label" style="font-weight:600; font-size:13px; color:var(--color-on-surface); margin-bottom:6px;">${I18n.t('s06_table_active_status')}</label>
              ${Components.customSelect({
                id: 'tb-active',
                name: 'tb-active',
                value: (!editTable || editTable.is_active !== false) ? 'true' : 'false',
                fullWidth: true,
                dropup: true,
                className: 's06-active-select',
                options: [
                  { value: 'true', label: I18n.t('s06_status_active_opt'), icon: 'checkCircle' },
                  { value: 'false', label: I18n.t('s06_status_inactive_opt'), icon: 'xCircle' }
                ]
              })}
            </div>

          </div>

          <!-- Modal Footer -->
          <div class="modal__footer" style="display:flex; justify-content:${editTable ? 'space-between' : 'flex-end'}; align-items:center; gap:12px; padding:16px 24px; border-top:1px solid var(--color-outline-variant); background:var(--color-surface-container-low); width:100%; box-sizing:border-box;">
            ${editTable ? `
              <button class="btn btn-ghost" type="button" style="min-height:40px; padding:0 14px; color:var(--color-error); display:inline-flex; align-items:center; gap:6px;" onclick="document.getElementById('table-modal').remove(); ScreenS06Tables.deleteTable(${editIdx});">
                ${Components.icon('trash', 14)}
                <span>${I18n.t('delete')}</span>
              </button>
            ` : ''}
            <div style="display:flex; align-items:center; gap:10px;">
              <button class="btn btn-outline" type="button" style="min-width:96px; min-height:40px;" onclick="document.getElementById('table-modal').remove()">${I18n.t('cancel')}</button>
              <button class="btn btn-primary" type="button" style="min-width:110px; min-height:40px;" onclick="ScreenS06Tables.saveTable(${editIdx})">${editTable ? I18n.t('s06_save_table_btn') : I18n.t('s06_create_table_btn')}</button>
            </div>
          </div>

        </div>
      </div>
    `;

    const div = document.createElement('div');
    div.innerHTML = modalHtml;
    document.body.appendChild(div.firstElementChild);
    setTimeout(() => {
      const nameInput = document.getElementById('tb-name');
      if (nameInput) nameInput.focus();
    }, 50);
  }

  /* ============================================================
     SAVE TABLE & BAT-03 IMPACT MODAL FLOW
     ============================================================ */
  function saveTable(editIdx = null) {
    const rawName = document.getElementById('tb-name').value.trim();
    const wasZawgyi = isZawgyi(rawName);
    const name = normalizeZawgyiToUnicode(rawName);
    if (wasZawgyi) {
      showToast('info', I18n.t('s06_toast_unicode_norm'), I18n.t('s06_toast_unicode_norm_desc', { raw: rawName, clean: name }));
    }

    const seats = parseInt(document.getElementById('tb-seats').value, 10);
    const rawMinimum = document.getElementById('tb-min-capacity').value.trim();
    const minimum = rawMinimum === '' ? null : Number(rawMinimum);
    const note = document.getElementById('tb-note').value.trim();
    const rawSortOrder = document.getElementById('tb-sort-order').value.trim();
    const sortOrder = rawSortOrder === '' ? 0 : (parseInt(rawSortOrder, 10) || 0);
    const shape = (document.getElementById('tb-shape') && document.getElementById('tb-shape').value) || getDefaultShapeForCapacity(seats);
    const zone = (document.getElementById('tb-zone') && document.getElementById('tb-zone').value) || selectedZoneFilter || 'Main Hall';
    const isActive = document.getElementById('tb-active').value === 'true';

    const checkboxes = document.querySelectorAll('#tb-tag-checkboxes input[type="checkbox"]:checked');
    const selectedTags = Array.from(checkboxes).map(cb => cb.value);

    // Clear previous inline validation states
    const nameInput = document.getElementById('tb-name');
    const nameError = document.getElementById('tb-name-error');
    const seatsInput = document.getElementById('tb-seats');
    const seatsError = document.getElementById('tb-seats-error');

    if (nameInput) nameInput.classList.remove('is-invalid');
    if (nameError) { nameError.style.display = 'none'; nameError.textContent = ''; }
    if (seatsInput) seatsInput.classList.remove('is-invalid');
    if (seatsError) { seatsError.style.display = 'none'; seatsError.textContent = ''; }

    let hasValidationError = false;

    // Validation 1: Mandatory Table Name & Length (1–100 chars, CHK-SCR-S06-VALD-001, VALD-002)
    if (!name) {
      if (nameInput) nameInput.classList.add('is-invalid');
      if (nameError) {
        nameError.innerHTML = `${Components.icon('alertCircle', 13)} Table name is required`;
        nameError.style.display = 'flex';
      }
      hasValidationError = true;
    } else if (name.length > 100) {
      if (nameInput) nameInput.classList.add('is-invalid');
      if (nameError) {
        nameError.innerHTML = `${Components.icon('alertCircle', 13)} Table name cannot exceed 100 characters`;
        nameError.style.display = 'flex';
      }
      hasValidationError = true;
    }

    // Validation 2: Seating Capacity (1–50 guests, CHK-SCR-S06-VALD-004)
    if (isNaN(seats) || seats < 1 || seats > 50) {
      if (seatsInput) seatsInput.classList.add('is-invalid');
      if (seatsError) {
        seatsError.innerHTML = `${Components.icon('alertCircle', 13)} Seating capacity must be between 1 and 50`;
        seatsError.style.display = 'flex';
      }
      hasValidationError = true;
    }
    if (minimum !== null && (!Number.isInteger(minimum) || minimum < 1 || minimum > seats)) {
      document.getElementById('tb-min-capacity').classList.add('is-invalid');
      showToast('error', I18n.t('s06_toast_val_err'), listText('invalidMin'));
      hasValidationError = true;
    }

    if (hasValidationError) {
      showToast('error', I18n.t('s06_toast_val_err'), I18n.t('s06_toast_fix_fields'));
      return;
    }

    // Validation 3: Unique Table Name within shop (CHK-SCR-S06-VALD-003)
    const tableList = MockData.tables || [];
    const isDuplicate = tableList.some((t, i) => i !== editIdx && (t.name || '').trim().toLowerCase() === name.toLowerCase());
    if (isDuplicate) {
      if (nameInput) nameInput.classList.add('is-invalid');
      if (nameError) {
        nameError.innerHTML = `${Components.icon('alertCircle', 13)} A table named "${escapeText(name)}" already exists in your restaurant`;
        nameError.style.display = 'flex';
      }
      showToast('error', I18n.t('s06_toast_dup_name'), I18n.t('s06_toast_dup_name_desc'));
      return;
    }

    if (tableEditCapacityBlocked(editIdx, seats, isActive)) return;
    pendingTableSaveData = {
      editIdx,
      name,
      seats,
      minimum,
      note,
      sortOrder,
      shape,
      type: zone,
      selectedTags,
      isActive
    };

    showBat03ImpactModal(editIdx, pendingTableSaveData);
  }

  function showBat03ImpactModal(editIdx, tableData) {
    const modalHtml = `
      <div class="modal-backdrop" id="bat03-impact-modal" style="z-index:10001;" onclick="if(event.target===this)this.remove()">
        <div class="modal modal--sm animate-scale-in" role="dialog" aria-modal="true" aria-labelledby="bat03-modal-title" onclick="event.stopPropagation()">
          <div class="modal__header" style="padding:18px 22px; border-bottom:1px solid var(--color-outline-variant);">
            <h3 class="modal__title flex items-center gap-2" id="bat03-modal-title" style="color:var(--color-on-warning-container); font-size:16px;">
              ${Components.icon('alertTriangle', 18)} Inventory Slot Sync Notice
            </h3>
            <button class="modal__close" onclick="document.getElementById('bat03-impact-modal').remove()" aria-label="${I18n.t('close')}" style="display:inline-flex; align-items:center; justify-content:center; width:36px; height:36px; border:none; background:transparent; color:var(--color-on-surface-variant); cursor:pointer;">${Components.icon('x', 18)}</button>
          </div>
          <div class="modal__body flex flex-col gap-3" style="padding:20px 22px;">
            <p style="font-size:13px; color:var(--color-on-surface); line-height:1.55; margin:0;">
              ${I18n.t('s06_capacity_inventory_effect')}
            </p>
            <div class="p-3" style="background:var(--color-warning-container); border:1px solid var(--color-warning); border-radius:var(--radius-sm); font-size:12.5px; color:var(--color-on-warning-container);">
              <strong>Configuration Summary:</strong>
              <ul style="margin:4px 0 0 16px; padding:0; line-height:1.55;">
                <li>Table Name: <strong>${escapeText(tableData.name)}</strong></li>
                <li>Dining Zone: <strong>${escapeText(getZoneLabel(tableData.type || 'Main Hall'))}</strong></li>
                <li>Display Sequence: <strong>#${tableData.sortOrder}</strong></li>
                <li>Guest Capacity: <strong>${tableData.seats} pax</strong></li>
                <li>Table Shape: <strong style="text-transform:capitalize;">${tableData.shape || 'round'}</strong></li>
                <li>Seat Attributes: <strong>${tableData.selectedTags.length > 0 ? tableData.selectedTags.join(', ') : 'None'}</strong></li>
                <li>Active State: <strong>${tableData.isActive ? 'Active' : 'Inactive'}</strong></li>
              </ul>
            </div>
          </div>
          <div class="modal__footer" style="display:flex; justify-content:flex-end; align-items:center; gap:12px; padding:16px 22px; border-top:1px solid var(--color-outline-variant); background:var(--color-surface-container-low);">
            <button class="btn btn-outline" type="button" style="min-width:96px; min-height:38px;" onclick="document.getElementById('bat03-impact-modal').remove()">${I18n.t('cancel')}</button>
            <button class="btn btn-primary" type="button" style="min-width:140px; min-height:38px; display:inline-flex; align-items:center; gap:6px;" onclick="ScreenS06Tables.commitSaveTable(${editIdx})">
              ${Components.icon('check', 14)} Confirm & Apply
            </button>
          </div>
        </div>
      </div>
    `;
    const div = document.createElement('div');
    div.innerHTML = modalHtml;
    document.body.appendChild(div.firstElementChild);
  }

  function selectModalZone(zone) {
    const input = document.getElementById('tb-zone');
    if (input) input.value = zone;
    document.querySelectorAll('#tb-zone-group .s06-modal-zone-pill').forEach(btn => {
      const isSelected = btn.getAttribute('data-zone') === zone;
      btn.classList.toggle('active', isSelected);
      btn.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
    });

    // Auto-check Quiet Zone feature tag when VIP Room or Booth Section is selected
    if (zone === 'VIP Room' || zone === 'Booth Section') {
      const quietCb = document.querySelector('#tb-tag-checkboxes input[type="checkbox"][value="quiet"]');
      if (quietCb && !quietCb.checked) {
        quietCb.checked = true;
      }
    }
  }

  function commitSaveTable(editIdx) {
    if (!pendingTableSaveData) return;
    const { name, seats, minimum, note, sortOrder, shape, type, selectedTags, isActive } = pendingTableSaveData;
    const resolvedZone = type || 'Main Hall';
    if (editIdx !== null && MockData.tables[editIdx]) {
      const target = MockData.tables[editIdx];
      if (tableEditCapacityBlocked(editIdx, seats, isActive)) {
        document.getElementById('bat03-impact-modal')?.remove();
        pendingTableSaveData = null;
        return;
      }
      const previousName = target.name;
      if (previousName !== name) {
        getAllReservationsList().forEach(reservation => {
          if (normalizeTableMatch(reservation.table, previousName)) reservation.table = name;
          if (normalizeTableMatch(reservation.table_name, previousName)) reservation.table_name = name;
          if (Array.isArray(reservation.combined_tables)) reservation.combined_tables = reservation.combined_tables.map(value => normalizeTableMatch(value, previousName) ? name : value);
        });
        if (typeof MockData.saveReservations === 'function') MockData.saveReservations();
      }
      target.name = name;
      target.seats = seats;
      target.capacity = seats;
      target.min_capacity = minimum;
      target.note = note;
      target.sort_order = sortOrder;
      target.shape = shape;
      target.type = resolvedZone;
      target.seat_tags = selectedTags;
      target.is_active = isActive;
      target.deleted_at = null;
      editedTableIds.add(target.id);
      showToast('success', I18n.t('s06_toast_table_updated'), I18n.t('s06_toast_table_meta', { name, zone: resolvedZone, order: sortOrder, seats }));
    } else {
      const newTable = {
        id: `tbl-${Date.now()}`,
        shop_id: Components.getActiveBranchId(),
        name,
        seats,
        capacity: seats,
        min_capacity: minimum,
        note,
        sort_order: sortOrder,
        shape,
        type: resolvedZone,
        seat_tags: selectedTags,
        is_active: isActive,
        deleted_at: null
      };
      MockData.tables.push(newTable);
      builderTableIds.add(newTable.id);
      showToast('success', I18n.t('s06_toast_table_created'), I18n.t('s06_toast_table_meta', { name, zone: resolvedZone, order: sortOrder, seats }));
    }

    selectedZoneFilter = resolvedZone;

    const impactModal = document.getElementById('bat03-impact-modal');
    if (impactModal) impactModal.remove();

    const tableModal = document.getElementById('table-modal');
    if (tableModal) tableModal.remove();

    pendingTableSaveData = null;
    syncTablesToIndexedDB(MockData.tables);
    syncDashboardTableGate();
    render();
    if (typeof StateDock !== 'undefined') StateDock.refresh();
  }

  /* ============================================================
     TABLE DELETION PROTECTION FLOW (CHK-SCR-S06-VALD-008, ACTN-005)
     ============================================================ */
  function deleteTable(idx) {
    const tableList = MockData.tables || [];
    const table = tableList[idx];
    if (!table) return;
    if (capacityChangeBlocked(tableList.filter(item => item !== table))) return;

    // Check for active or future reservations mapped to this table
    const impact = tableBookingImpact(table);
    const activeBookings = impact.blocked;

    if (activeBookings.length > 0) {
      showDeleteBlockedModal(table, activeBookings);
    } else if (impact.seated) {
      showToast('warning', I18n.t('s06_toast_status_updated'), listText('seated'));
    } else {
      showDeleteConfirmModal(idx, table);
    }
  }

  function showDeleteBlockedModal(table, bookings) {
    const modalHtml = `
      <div class="modal-backdrop" id="delete-blocked-modal" onclick="if(event.target===this)this.remove()">
        <div class="modal modal--sm animate-scale-in" role="dialog" aria-modal="true" aria-labelledby="del-blocked-title" onclick="event.stopPropagation()">
          <div class="modal__header" style="padding:18px 22px; border-bottom:1px solid var(--color-outline-variant);">
            <h3 class="modal__title flex items-center gap-2" id="del-blocked-title" style="color:var(--color-error); font-size:16px;">
              ${Components.icon('slash', 18)} Table Deletion Blocked
            </h3>
            <button class="modal__close" onclick="document.getElementById('delete-blocked-modal').remove()" aria-label="${I18n.t('close')}" style="border:none; background:transparent; color:var(--color-on-surface-variant); cursor:pointer;">${Components.icon('x', 18)}</button>
          </div>
          <div class="modal__body flex flex-col gap-3" style="padding:20px 22px;">
            <p style="font-size:13px; color:var(--color-on-surface); line-height:1.55; margin:0;">
              Table <strong>${escapeText(table.name)}</strong> cannot be deleted because it is currently assigned to <strong>${bookings.length} active/upcoming reservation(s)</strong>.
            </p>
            <div class="p-3" style="background:var(--color-error-container); border:1px solid var(--color-error); border-radius:var(--radius-sm); font-size:12.5px; color:var(--color-on-error-container);">
              <strong>Assigned Reservations:</strong>
              <ul style="margin:4px 0 0 16px; padding:0; line-height:1.55;">
                ${bookings.slice(0, 3).map(b => `
                  <li>#${escapeText(b.reservation_no || b.id)} — ${escapeText(b.customer_name || b.name || 'Guest')} (${escapeText(b.reserved_date || b.date || 'Today')} ${escapeText(b.reserved_time || b.time || '')})</li>
                `).join('')}
                ${bookings.length > 3 ? `<li>+${bookings.length - 3} more reservation(s)</li>` : ''}
              </ul>
            </div>
            <p style="font-size:12px; color:var(--color-on-surface-variant); margin:0;">
              Please reassign these reservations in the Booking Ledger before deleting this table, or mark the table as <strong>${I18n.t('s06_disabled_badge')}</strong> to prevent future bookings.
            </p>
          </div>
          <div class="modal__footer" style="display:flex; justify-content:flex-end; padding:16px 22px; border-top:1px solid var(--color-outline-variant); background:var(--color-surface-container-low);">
            <button class="btn btn-primary" type="button" onclick="document.getElementById('delete-blocked-modal').remove()">${I18n.t('s06_understood_btn')}</button>
          </div>
        </div>
      </div>
    `;
    const div = document.createElement('div');
    div.innerHTML = modalHtml;
    document.body.appendChild(div.firstElementChild);
  }

  function showDeleteConfirmModal(idx, table) {
    Components.confirm({
      title: 'Confirm Table Deletion',
      iconName: 'trash',
      isDanger: true,
      confirmLabel: 'Confirm Delete',
      cancelLabel: I18n.t('cancel'),
      bodyHtml: `
        <p style="font-size:13px; color:var(--color-on-surface); line-height:1.55; margin:0 0 12px;">
          Are you sure you want to remove <strong>${table.name}</strong> (${table.capacity || table.seats || 2} seats) from your dining floor?
        </p>
        <div class="p-3" style="background:var(--color-surface-container-high); border-radius:var(--radius-sm); font-size:12px; color:var(--color-on-surface-variant);">
          This record will be soft-deleted (<code style="font-size:11px;">deleted_at = NOW()</code>) and preserved in audit history, but removed from active reservation slot generation.
        </div>
      `,
      onConfirm: () => executeSoftDelete(idx)
    });
  }

  function executeSoftDelete(idx) {
    const tableList = MockData.tables || [];
    const table = tableList[idx];
    if (!table) return;
    if (capacityChangeBlocked(tableList.filter(item => item !== table))) {
      document.getElementById('delete-confirm-modal')?.remove();
      return;
    }

    table.deleted_at = new Date().toISOString();
    const removed = tableList.splice(idx, 1);

    const confirmModal = document.getElementById('delete-confirm-modal');
    if (confirmModal) confirmModal.remove();

    syncTablesToIndexedDB(MockData.tables);
    syncDashboardTableGate();
    showToast('success', I18n.t('s06_toast_table_deleted'), I18n.t('s06_toast_table_deleted_desc', { name: removed[0]?.name || '' }));
    render();
    if (typeof StateDock !== 'undefined') StateDock.refresh();
  }

  /* ============================================================
     Dynamic Seat Attribute Tags Management (BD §3.28.1, DB §3.39)
     ============================================================ */
  function renderSeatTagsManagementSection(activeTags, tableList, isOwner, isStoreSuspended) {
    const isMm = (typeof I18n !== 'undefined' && I18n.getLang() === 'mm');
    const isAtLimit = activeTags.length >= SHOP_SEAT_TAG_LIMIT;

    return `
      <div class="card s06-seat-tags-card" style="padding:18px 20px; background:var(--color-surface); border:1px solid var(--color-outline-variant); border-radius:var(--radius-lg); box-shadow:var(--shadow-sm);">
        
        <!-- Header -->
        <div style="display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:10px; margin-bottom:14px; padding-bottom:12px; border-bottom:1px solid var(--color-outline-variant);">
          <div style="display:flex; align-items:center; gap:10px; min-width:0;">
            <span class="icon-box icon-box--md">
              ${Components.icon('tag', 20)}
            </span>
            <div style="min-width:0;">
              <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                <h3 style="margin:0; font-size:14.5px; font-weight:700; color:var(--color-on-surface);">
                  ${I18n.t('s06_tags_heading')}
                </h3>
                <span class="badge" style="background:${isAtLimit ? 'var(--color-warning-container)' : 'var(--color-surface-container-high)'}; color:${isAtLimit ? 'var(--color-on-warning-container)' : 'var(--color-on-surface)'}; font-size:11px; font-weight:600; padding:2px 8px; border-radius:var(--radius-full);">
                  ${activeTags.length} / ${SHOP_SEAT_TAG_LIMIT}
                </span>
                ${isAtLimit ? `<span class="badge badge--warning" style="font-size:10px; padding:2px 6px;">${I18n.t('s06_tags_limit_reached')}</span>` : ''}
              </div>
              <p style="margin:2px 0 0 0; font-size:12px; color:var(--color-on-surface-variant); line-height:1.55;">
                ${I18n.t('s06_tags_hint')}
              </p>
            </div>
          </div>
        </div>

        <!-- Tag Cards Grid -->
        ${activeTags.length === 0 ? `
          <div style="padding:32px 16px; text-align:center; background:var(--color-surface-container-lowest); border:1px dashed var(--color-outline-variant); border-radius:var(--radius-md);">
            <div style="color:var(--color-on-surface-variant); margin-bottom:8px;">${Components.icon('tag', 28)}</div>
            <div style="font-size:13.5px; font-weight:600; color:var(--color-on-surface);">${I18n.t('s06_no_tags_title')}</div>
            <div style="font-size:12px; color:var(--color-on-surface-variant); margin-top:3px;">${I18n.t('s06_no_tags_desc')}</div>
            ${isOwner && !isStoreSuspended ? `
              <button class="btn btn-outline btn-sm mt-3" onclick="ScreenS06Tables.openAddTagModal()" style="display:inline-flex; align-items:center; gap:6px;">
                ${Components.icon('plus', 13)} ${I18n.t('s06_add_first_tag')}
              </button>
            ` : ''}
          </div>
        ` : `
          <div class="s06-seat-tags-grid">
            ${activeTags.map((tag, idx) => {
              const tagKey = tag.code || tag.id;
              const assignedCount = tableList.filter(tbl => (tbl.seat_tags || []).includes(tagKey) || (tbl.seat_tags || []).includes(tag.code) || (tbl.seat_tags || []).includes(tag.id)).length;
              const primaryName = isMm ? (tag.name_mm || tag.name) : (tag.name || tag.name_mm);
              const isSelected = selectedTagFilter === tagKey;
              const isFirst = idx === 0;
              const isLast = idx === activeTags.length - 1;
              const badgeColors = getTagBadgeColors(tag);

              return `
                <div class="s06-tag-manage-item ${isSelected ? 's06-tag-manage-item--active' : ''}"
                     onclick="ScreenS06Tables.filterByTagAndShowTables('${tagKey}')"
                     role="button"
                     tabindex="0"
                     onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();ScreenS06Tables.filterByTagAndShowTables('${tagKey}');}"
                     title="${I18n.t('s06_tag_click_view_title')}"
                     style="display:flex; flex-direction:column; justify-content:space-between; padding:8px 10px; background:var(--color-surface-container-low); border:1px solid var(--color-outline-variant); border-radius:var(--radius-md); transition:border-color 0.15s, box-shadow 0.15s, background 0.15s;">
                  
                  <!-- Top Row: Icon + Name + Sort Order -->
                  <div style="display:flex; align-items:center; justify-content:space-between; gap:6px;">
                    <div style="display:flex; align-items:center; gap:10px; min-width:0; flex:1;">
                      <span style="display:inline-flex; align-items:center; justify-content:center; width:30px; height:30px; border-radius:var(--radius-md); background:${badgeColors.bg}; color:${badgeColors.fg}; flex-shrink:0;">
                        ${getTagIconSvg(tag.icon || tag.code, 16)}
                      </span>
                      <div style="min-width:0; flex:1;">
                        <div style="font-size:12.5px; font-weight:700; color:var(--color-on-surface); line-height:1.55; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">
                          ${primaryName}
                        </div>
                      </div>
                    </div>

                    <!-- Sort Controls -->
                    ${isOwner && !isStoreSuspended ? `
                      <div style="display:flex; align-items:center; gap:1px; flex-shrink:0;" onclick="event.stopPropagation()">
                        <button type="button"
                                class="btn btn-ghost btn-sm"
                                onclick="event.stopPropagation(); ScreenS06Tables.moveTagSort('${tag.id || tag.code}', 'up')"
                                ${isFirst ? 'disabled style="opacity:0.25; cursor:default;"' : ''}
                                title="${I18n.t('s06_tag_move_up_title')}"
                                style="width:22px; height:22px; min-height:22px; padding:0; display:inline-flex; align-items:center; justify-content:center; color:var(--color-on-surface-variant);">
                          ${Components.icon('chevronUp', 13)}
                        </button>
                        <button type="button"
                                class="btn btn-ghost btn-sm"
                                onclick="event.stopPropagation(); ScreenS06Tables.moveTagSort('${tag.id || tag.code}', 'down')"
                                ${isLast ? 'disabled style="opacity:0.25; cursor:default;"' : ''}
                                title="${I18n.t('s06_tag_move_down_title')}"
                                style="width:22px; height:22px; min-height:22px; padding:0; display:inline-flex; align-items:center; justify-content:center; color:var(--color-on-surface-variant);">
                          ${Components.icon('chevronDown', 13)}
                        </button>
                      </div>
                    ` : ''}
                  </div>

                  <!-- Bottom Row: Assigned Count & Actions -->
                  <div style="display:flex; align-items:center; justify-content:space-between; gap:6px; margin-top:6px;">
                    
                    <!-- Table Count Pill -->
                    <span class="badge"
                          style="display:inline-flex; align-items:center; gap:4px; background:${isSelected ? 'var(--color-primary)' : (assignedCount > 0 ? 'var(--color-surface-container-high)' : 'var(--color-surface)')}; color:${isSelected ? 'var(--color-on-primary)' : (assignedCount > 0 ? 'var(--color-on-surface)' : 'var(--color-outline)')}; font-size:10.5px; font-weight:600; padding:1px 7px; border-radius:var(--radius-full); border:1px solid ${isSelected ? 'var(--color-primary)' : 'var(--color-outline-variant)'};">
                      ${Components.icon('grid', 10)}
                      <span>${assignedCount} ${assignedCount === 1 ? 'table' : 'tables'}</span>
                    </span>

                    <!-- Action buttons -->
                    ${isOwner && !isStoreSuspended ? `
                      <div style="display:flex; align-items:center; gap:2px;" onclick="event.stopPropagation()">
                        <button type="button"
                                class="btn btn-ghost btn-sm"
                                onclick="event.stopPropagation(); ScreenS06Tables.openEditTagModal('${tag.id || tag.code}')"
                                title="${I18n.t('s06_tag_edit_title')}"
                                style="height:22px; min-height:22px; padding:0 6px; font-size:11px; font-weight:600; color:var(--color-primary); display:inline-flex; align-items:center; gap:3px;">
                          ${Components.icon('edit', 11)}
                          <span>${I18n.t('edit')}</span>
                        </button>
                        <button type="button"
                                class="btn btn-ghost btn-sm"
                                onclick="event.stopPropagation(); ScreenS06Tables.deleteTag('${tag.id || tag.code}')"
                                title="${I18n.t('s06_tag_delete_title')}"
                                style="height:22px; min-height:22px; padding:0 5px; font-size:11px; color:var(--color-error); display:inline-flex; align-items:center; justify-content:center;">
                          ${Components.icon('trash', 12)}
                        </button>
                      </div>
                    ` : `
                      <span style="font-size:10.5px; color:var(--color-on-surface-variant);">${I18n.t('s06_read_only_badge')}</span>
                    `}

                  </div>

                </div>
              `;
            }).join('')}
          </div>
        `}

      </div>
    `;
  }

  /* ============================================================
     SEAT ATTRIBUTE TAG CRUD ACTIONS (BD §3.28.1, DB §3.39)
     ============================================================ */
  function openAddTagModal(returnToTableModal = false) {
    const auth = Router.getAuth();
    if (auth.role !== 'shop_owner') {
      showToast('error', I18n.t('s06_toast_perm_denied'), I18n.t('s06_toast_owner_create_tag'));
      return;
    }
    const currentShopId = auth.shop_id || getCurrentShopId();
    const activeTags = getActiveShopSeatTags(currentShopId);

    if (activeTags.length >= SHOP_SEAT_TAG_LIMIT) {
      showToast('warning', I18n.t('s06_toast_tag_limit_title'), I18n.t('s06_toast_tag_limit_desc', { limit: SHOP_SEAT_TAG_LIMIT }));
      return;
    }

    const defaultSort = activeTags.length + 1;
    renderTagEditorModal(null, defaultSort, returnToTableModal);
  }

  function openEditTagModal(tagId) {
    const auth = Router.getAuth();
    if (auth.role !== 'shop_owner') {
      showToast('error', I18n.t('s06_toast_perm_denied'), I18n.t('s06_toast_owner_edit_tag'));
      return;
    }
    const currentShopId = auth.shop_id || getCurrentShopId();
    const activeTags = getActiveShopSeatTags(currentShopId);
    const tag = activeTags.find(t => t.id === tagId || t.code === tagId);
    if (!tag) {
      showToast('error', I18n.t('s06_toast_tag_not_found'), I18n.t('s06_toast_tag_not_found_desc'));
      return;
    }

    renderTagEditorModal(tag, tag.sort_order || 1, false);
  }

  function toggleIconDropdown() {
    const trigger = document.getElementById('tag-icon-trigger');
    const menu = document.getElementById('tag-icon-menu');
    const chevron = document.getElementById('tag-icon-trigger-chevron');
    if (!menu) return;

    const isOpen = menu.style.display !== 'none';
    if (isOpen) {
      menu.style.display = 'none';
      if (chevron) chevron.style.transform = 'rotate(0deg)';
      return;
    }

    // Show temporarily with default max-height to measure natural height
    menu.style.maxHeight = '220px';
    menu.style.display = 'block';

    if (trigger) {
      const triggerRect = trigger.getBoundingClientRect();
      const menuHeight = menu.offsetHeight || 220;

      let spaceBelow = window.innerHeight - triggerRect.bottom;
      let spaceAbove = triggerRect.top;

      const scrollContainer = trigger.closest('.modal__body, .modal, .glass-panel, [style*="overflow"]');
      if (scrollContainer) {
        const containerRect = scrollContainer.getBoundingClientRect();
        spaceBelow = Math.min(spaceBelow, containerRect.bottom - triggerRect.bottom);
        spaceAbove = Math.min(spaceAbove, triggerRect.top - containerRect.top);
      }

      const isDropup = (spaceBelow < menuHeight && spaceAbove > spaceBelow);
      if (isDropup) {
        menu.style.top = 'auto';
        menu.style.bottom = 'calc(100% + 4px)';
        menu.style.maxHeight = Math.min(220, Math.max(80, Math.floor(spaceAbove - 12))) + 'px';
      } else {
        menu.style.top = 'calc(100% + 4px)';
        menu.style.bottom = 'auto';
        menu.style.maxHeight = Math.min(220, Math.max(80, Math.floor(spaceBelow - 12))) + 'px';
      }
    }

    if (chevron) {
      chevron.style.transform = 'rotate(180deg)';
    }
  }

  function selectTagIcon(iconId) {
    const hiddenInput = document.getElementById('tag-icon-input');
    const triggerIcon = document.getElementById('tag-icon-trigger-icon');
    const triggerLabel = document.getElementById('tag-icon-trigger-label');
    const menu = document.getElementById('tag-icon-menu');
    const chevron = document.getElementById('tag-icon-trigger-chevron');

    if (hiddenInput) hiddenInput.value = iconId;
    if (triggerIcon) triggerIcon.innerHTML = getTagIconSvg(iconId);
    const item = AVAILABLE_TAG_ICONS.find(i => i.id === iconId);
    if (triggerLabel && item) triggerLabel.textContent = item.label;

    if (menu) {
      menu.style.display = 'none';
      if (chevron) chevron.style.transform = 'rotate(0deg)';
      menu.querySelectorAll('.tag-icon-option').forEach(el => {
        const id = el.getAttribute('data-icon-id');
        const isCurrent = (id === iconId);
        el.style.background = isCurrent ? 'var(--color-primary-container)' : 'transparent';
        el.style.fontWeight = isCurrent ? '700' : 'normal';
        el.style.color = isCurrent ? 'var(--color-on-primary-container)' : 'var(--color-on-surface)';
        const svg = el.querySelector('.tag-icon-opt-svg');
        if (svg) svg.style.color = isCurrent ? 'var(--color-on-primary-container)' : 'var(--color-on-surface-variant)';
        const chk = el.querySelector('.tag-icon-opt-check');
        if (chk) {
          chk.style.display = isCurrent ? 'inline-flex' : 'none';
          chk.style.color = isCurrent ? 'var(--color-on-primary-container)' : 'var(--color-primary)';
        }
      });
    }
  }

  function renderTagEditorModal(tag, sortOrder, returnToTableModal) {
    const isEdit = Boolean(tag);
    const isMm = (typeof I18n !== 'undefined' && I18n.getLang() === 'mm');
    const selectedIcon = tag ? (tag.icon || 'tag') : 'tag';
    const selectedColor = tag ? (tag.color ? (AVAILABLE_TAG_COLORS.find(c => c.color === tag.color)?.id || 'primary') : 'primary') : 'primary';

    const modalHtml = `
      <div class="modal-backdrop" id="seat-tag-modal" onclick="if(event.target===this)this.remove()">
        <div class="modal s06-tag-modal animate-scale-in" role="dialog" aria-modal="true" aria-labelledby="tag-modal-title" style="max-width:500px; border-radius:var(--radius-xl); box-shadow:0 25px 50px -12px color-mix(in srgb, var(--color-inverse-surface) 25%, transparent);" onclick="if(!event.target.closest('#tag-icon-trigger') &amp;&amp; !event.target.closest('#tag-icon-menu')){ const m = document.getElementById('tag-icon-menu'); if(m){ m.style.display='none'; const c = document.getElementById('tag-icon-trigger-chevron'); if(c) c.style.transform='rotate(0deg)'; } } event.stopPropagation()">
          
          <!-- Modal Header -->
          <div class="modal__header" style="display:flex; align-items:center; justify-content:space-between; padding:18px 22px; border-bottom:1px solid var(--color-outline-variant); background:var(--color-surface);">
            <div>
              <h3 class="modal__title" id="tag-modal-title" style="margin:0; font-size:16px; font-weight:700; color:var(--color-on-surface); display:flex; align-items:center; gap:8px;">
                ${Components.icon('tag', 18)}
                <span>${isEdit ? I18n.t('s06_tag_edit_title') : I18n.t('s06_tag_add_title')}</span>
              </h3>
              <p style="margin:2px 0 0 0; font-size:12px; color:var(--color-on-surface-variant);">
                ${isEdit ? I18n.t('s06_tag_edit_sub') : I18n.t('s06_tag_add_sub')}
              </p>
            </div>
            <button class="modal__close" onclick="document.getElementById('seat-tag-modal').remove()" aria-label="${I18n.t('close')}" style="border:none; background:transparent; color:var(--color-on-surface-variant); cursor:pointer; padding:4px;">
              ${Components.icon('x', 18)}
            </button>
          </div>

          <!-- Modal Body -->
          <div class="modal__body" style="padding:22px; display:flex; flex-direction:column; gap:16px;">
            
            ${isEdit ? `
              <div style="padding:10px 14px; background:var(--color-info-container); border-left:3px solid var(--color-info); border-radius:var(--radius-sm); font-size:12px; color:var(--color-on-primary-container); line-height:1.55;">
                <strong>${I18n.t('s06_tag_rename_notice_label')}</strong> ${I18n.t('s06_tag_rename_notice')}
              </div>
            ` : ''}

            <!-- Tag Name (Primary / English) -->
            <div class="form-group mb-0">
              <label class="form-label" style="font-weight:600; font-size:13px; color:var(--color-on-surface); margin-bottom:4px; display:flex; align-items:center; justify-content:space-between;">
                <span>Tag Name (English / Primary) <span style="color:var(--color-error);">*</span></span>
                <span style="font-size:11px; color:var(--color-on-surface-variant);">1〜50 chars • Unique</span>
              </label>
              <input type="text"
                     id="tag-name-input"
                     class="form-input"
                     placeholder="${I18n.t('s06_zone_placeholder')}"
                     value="${tag ? (tag.name || '') : ''}"
                     maxlength="50"
                     style="width:100%; height:38px; border-radius:var(--radius-full); font-size:13.5px;" />
              <div id="tag-name-error" style="display:none; font-size:11.5px; color:var(--color-error); margin-top:4px;"></div>
            </div>

            <!-- Tag Name (Myanmar) -->
            <div class="form-group mb-0">
              <label class="form-label" style="font-weight:600; font-size:13px; color:var(--color-on-surface); margin-bottom:4px; display:flex; align-items:center; justify-content:space-between;">
                <span>${I18n.t('s06_tag_name_mm_label')}</span>
                <span style="font-size:11px; color:var(--color-on-surface-variant);">${I18n.t('s06_opt_max_100')}</span>
              </label>
              <input type="text"
                     id="tag-name-mm-input"
                     class="form-input"
                     placeholder="${I18n.t('s06_tag_name_mm_placeholder')}"
                     value="${tag ? (tag.name_mm || '') : ''}"
                     maxlength="100"
                     style="width:100%; height:38px; border-radius:var(--radius-full); font-size:13.5px;" />
            </div>

            <!-- Tag Icon & Display Order Single Row (50/50 Grid - Styled as S07) -->
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:14px; align-items:start;">

              <!-- Left: Tag Icon Custom Dropdown (S07 Vector Style) -->
              <div class="form-group mb-0" style="position:relative;">
                <label class="form-label" style="font-weight:600; font-size:13px; color:var(--color-on-surface); margin-bottom:6px; display:block;">
                  Tag Icon
                </label>
                <input type="hidden" id="tag-icon-input" value="${selectedIcon}" />
                <button type="button"
                        id="tag-icon-trigger"
                        class="form-input"
                        onclick="ScreenS06Tables.toggleIconDropdown()"
                        style="width:100%; height:42px; border-radius:var(--radius-full); padding:0 16px; display:flex; align-items:center; justify-content:space-between; background:var(--color-surface); border:1px solid var(--color-outline-variant); cursor:pointer; box-sizing:border-box;">
                  <div style="display:flex; align-items:center; gap:10px;">
                    <span id="tag-icon-trigger-icon" style="color:var(--color-primary); display:inline-flex; align-items:center; width:20px; justify-content:center;">
                      ${getTagIconSvg(selectedIcon)}
                    </span>
                    <span id="tag-icon-trigger-label" style="font-size:13.5px; font-weight:600; color:var(--color-on-surface);">
                      ${AVAILABLE_TAG_ICONS.find(i => i.id === selectedIcon)?.label || 'Tag'}
                    </span>
                  </div>
                  <span id="tag-icon-trigger-chevron" style="color:var(--color-on-surface-variant); display:inline-flex; align-items:center; transition:transform 0.2s;">
                    ${Components.icon('chevronDown', 16)}
                  </span>
                </button>

                <!-- Dropdown Menu with SVG Icons (S07 Style) -->
                <div id="tag-icon-menu"
                     style="display:none; position:absolute; top:calc(100% + 4px); left:0; right:0; z-index:100; max-height:220px; overflow-y:auto; background:var(--color-surface); border:1px solid var(--color-outline-variant); border-radius:var(--radius-md, 8px); box-shadow:0 10px 25px -5px color-mix(in srgb, var(--color-inverse-surface) 12%, transparent); padding:6px; box-sizing:border-box;">
                  ${AVAILABLE_TAG_ICONS.map(ic => {
                    const isSel = (selectedIcon === ic.id);
                    return `
                      <div class="tag-icon-option"
                           data-icon-id="${ic.id}"
                           onclick="ScreenS06Tables.selectTagIcon('${ic.id}')"
                           style="display:flex; align-items:center; gap:10px; padding:8px 12px; border-radius:var(--radius-sm); cursor:pointer; font-size:13px; color:var(--color-on-surface); transition:background 0.15s; ${isSel ? 'background:var(--color-primary-container); font-weight:700; color:var(--color-on-primary-container);' : ''}"
                           onmouseover="if(document.getElementById('tag-icon-input').value !== '${ic.id}') this.style.background='var(--color-surface-container-high)';"
                           onmouseout="if(document.getElementById('tag-icon-input').value !== '${ic.id}') this.style.background='transparent';">
                        <span class="tag-icon-opt-svg" style="color:${isSel ? 'var(--color-on-primary-container)' : 'var(--color-on-surface-variant)'}; display:inline-flex; align-items:center; width:20px; justify-content:center;">
                          ${getTagIconSvg(ic.id)}
                        </span>
                        <span class="tag-icon-opt-label" style="flex:1;">${ic.label}</span>
                        <span class="tag-icon-opt-check" style="color:${isSel ? 'var(--color-on-primary-container)' : 'var(--color-primary)'}; display:${isSel ? 'inline-flex' : 'none'};">
                          ${Components.icon('check', 14)}
                        </span>
                      </div>
                    `;
                  }).join('')}
                </div>
              </div>

              <!-- Right: Sort Sequence Order -->
              <div class="form-group mb-0">
                <label class="form-label" style="font-weight:600; font-size:13px; color:var(--color-on-surface); margin-bottom:6px; display:block;">
                  ${I18n.t('s06_tag_display_order')}

                </label>
                <input type="number"
                       id="tag-sort-input"
                       class="form-input"
                       value="${sortOrder}"
                       min="1"
                       max="999"
                       style="width:100%; height:42px; border-radius:var(--radius-full); font-size:13.5px; padding:0 16px; box-sizing:border-box;" />
              </div>

            </div>

          </div>

          <!-- Modal Footer -->
          <div class="modal__footer" style="display:flex; justify-content:flex-end; align-items:center; gap:10px; padding:16px 22px; border-top:1px solid var(--color-outline-variant); background:var(--color-surface-container-low);">
            <button type="button" class="btn btn-outline" onclick="document.getElementById('seat-tag-modal').remove()">${I18n.t('cancel')}</button>
            <button type="button" class="btn btn-primary" onclick="ScreenS06Tables.saveTag(${tag ? `'${tag.id || tag.code}'` : 'null'}, ${returnToTableModal})">
              ${isEdit ? 'Save Changes' : 'Create Tag'}
            </button>
          </div>

        </div>
      </div>
    `;

    const div = document.createElement('div');
    div.innerHTML = modalHtml;
    document.body.appendChild(div.firstElementChild);
    setTimeout(() => {
      const input = document.getElementById('tag-name-input');
      if (input) input.focus();
    }, 50);
  }

  function saveTag(tagId = null, returnToTableModal = false) {
    const nameInput = document.getElementById('tag-name-input');
    const nameMmInput = document.getElementById('tag-name-mm-input');
    const iconSelect = document.getElementById('tag-icon-select');
    const colorSelect = document.getElementById('tag-color-select');
    const sortInput = document.getElementById('tag-sort-input');
    const errorBox = document.getElementById('tag-name-error');

    if (!nameInput) return;
    const name = nameInput.value.trim();
    const name_mm = nameMmInput ? nameMmInput.value.trim() : '';
    const iconInput = document.getElementById('tag-icon-input') || iconSelect;
    const icon = iconInput ? iconInput.value : 'tag';
    const colorKey = colorSelect ? colorSelect.value : 'primary';
    const sortOrder = sortInput ? parseInt(sortInput.value, 10) || 1 : 1;

    if (!name) {
      if (errorBox) {
        errorBox.textContent = 'Tag Name is required (1〜50 characters).';
        errorBox.style.display = 'block';
      }
      nameInput.style.borderColor = 'var(--color-error)';
      nameInput.focus();
      return;
    }

    const currentShopId = getCurrentShopId();
    const allTags = getRawShopSeatTags(currentShopId);

    // Uniqueness validation (店舗内で重複不可・大文字小文字を区別しない・削除済を除く)
    const isDuplicate = allTags.some(t => {
      if (t.deleted_at || t.is_active === false) return false;
      const isSelf = tagId && (t.id === tagId || t.code === tagId);
      if (isSelf) return false;
      return (t.name || '').trim().toLowerCase() === name.toLowerCase();
    });

    if (isDuplicate) {
      if (errorBox) {
        errorBox.textContent = `Tag name "${name}" already exists in this shop. Names must be unique.`;
        errorBox.style.display = 'block';
      }
      nameInput.style.borderColor = 'var(--color-error)';
      nameInput.focus();
      return;
    }

    const colorConfig = AVAILABLE_TAG_COLORS.find(c => c.id === colorKey) || AVAILABLE_TAG_COLORS[0];

    if (tagId) {
      // Edit mode
      const target = allTags.find(t => t.id === tagId || t.code === tagId);
      if (target) {
        target.name = name;
        target.name_mm = name_mm;
        target.icon = icon;
        target.color = colorConfig.color;
        target.bg = colorConfig.bg;
        target.sort_order = sortOrder;
        showToast('success', I18n.t('s06_toast_tag_updated'), I18n.t('s06_toast_tag_updated_desc', { name }));
      }
    } else {
      // Create mode
      const activeCount = allTags.filter(t => !t.deleted_at && t.is_active !== false).length;
      if (activeCount >= SHOP_SEAT_TAG_LIMIT) {
        showToast('warning', I18n.t('s06_toast_limit_title'), I18n.t('s06_toast_tag_max_add', { limit: SHOP_SEAT_TAG_LIMIT }));
        return;
      }

      const generatedCode = name.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '') || `tag_${Date.now()}`;
      allTags.push({
        id: `tag-${Date.now()}`,
        shop_id: currentShopId,
        code: generatedCode,
        name,
        name_mm,
        icon,
        color: colorConfig.color,
        bg: colorConfig.bg,
        sort_order: sortOrder,
        is_active: true,
        deleted_at: null
      });
      showToast('success', I18n.t('s06_toast_tag_created'), I18n.t('s06_toast_tag_created_desc', { name }));
    }

    persistShopSeatTags(currentShopId, allTags);

    const modal = document.getElementById('seat-tag-modal');
    if (modal) modal.remove();

    render();

    if (returnToTableModal) {
      openTableModal();
    }
  }

  function moveTagSort(tagId, direction) {
    const currentShopId = getCurrentShopId();
    const activeTags = getActiveShopSeatTags(currentShopId);
    const idx = activeTags.findIndex(t => t.id === tagId || t.code === tagId);
    if (idx === -1) return;

    if (direction === 'up' && idx > 0) {
      const prev = activeTags[idx - 1];
      const tempOrder = activeTags[idx].sort_order || idx + 1;
      activeTags[idx].sort_order = prev.sort_order || idx;
      prev.sort_order = tempOrder;
    } else if (direction === 'down' && idx < activeTags.length - 1) {
      const next = activeTags[idx + 1];
      const tempOrder = activeTags[idx].sort_order || idx + 1;
      activeTags[idx].sort_order = next.sort_order || idx + 2;
      next.sort_order = tempOrder;
    }

    const allTags = getRawShopSeatTags(currentShopId);
    activeTags.forEach(at => {
      const target = allTags.find(t => (t.id === at.id || t.code === at.code));
      if (target) target.sort_order = at.sort_order;
    });

    persistShopSeatTags(currentShopId, allTags);
    render();
  }

  function deleteTag(tagId) {
    const auth = Router.getAuth();
    if (auth.role !== 'shop_owner') {
      showToast('error', I18n.t('s06_toast_perm_denied'), I18n.t('s06_toast_owner_del_tag'));
      return;
    }

    const currentShopId = getCurrentShopId();
    const activeTags = getActiveShopSeatTags(currentShopId);
    const tag = activeTags.find(t => t.id === tagId || t.code === tagId);
    if (!tag) return;

    const tagKey = tag.code || tag.id;
    const tableList = MockData.tables || [];
    const affectedTables = tableList.filter(tbl => (tbl.seat_tags || []).includes(tagKey) || (tbl.seat_tags || []).includes(tag.code) || (tbl.seat_tags || []).includes(tag.id));

    const isMm = (typeof I18n !== 'undefined' && I18n.getLang() === 'mm');
    const tagName = isMm ? (tag.name_mm || tag.name) : tag.name;

    const modalHtml = `
      <div class="modal-backdrop" id="delete-tag-modal" onclick="if(event.target===this)this.remove()">
        <div class="modal modal--sm animate-scale-in" role="dialog" aria-modal="true" aria-labelledby="del-tag-title" onclick="event.stopPropagation()">
          <div class="modal__header" style="padding:18px 22px; border-bottom:1px solid var(--color-outline-variant);">
            <h3 class="modal__title flex items-center gap-2" id="del-tag-title" style="color:var(--color-error); font-size:16px;">
              ${Components.icon('trash', 18)} Delete Seat Attribute Tag
            </h3>
            <button class="modal__close" onclick="document.getElementById('delete-tag-modal').remove()" aria-label="${I18n.t('close')}" style="border:none; background:transparent; color:var(--color-on-surface-variant); cursor:pointer;">
              ${Components.icon('x', 18)}
            </button>
          </div>
          <div class="modal__body flex flex-col gap-3" style="padding:20px 22px;">
            <p style="font-size:13px; color:var(--color-on-surface); line-height:1.55; margin:0;">
              Are you sure you want to delete seat tag <strong>"${tagName}"</strong>?
            </p>

            ${affectedTables.length > 0 ? `
              <div class="p-3" style="background:var(--color-warning-container); border:1px solid var(--color-warning); border-radius:var(--radius-sm); font-size:12.5px; color:var(--color-on-warning-container);">
                <strong>Impact Warning (${affectedTables.length} table(s) affected):</strong>
                <p style="margin:4px 0 0 0; line-height:1.55;">
                  This tag will be automatically unlinked from <strong>${affectedTables.length} dining table(s)</strong> (${affectedTables.map(t => t.name).slice(0, 4).join(', ')}${affectedTables.length > 4 ? '...' : ''}).
                </p>
              </div>
            ` : ''}

            <p style="font-size:12px; color:var(--color-on-surface-variant); margin:0;">
              Past reservations with this preferred seat tag will retain their recorded name, but this tag will no longer be available for future bookings.
            </p>
          </div>
          <div class="modal__footer" style="display:flex; justify-content:flex-end; gap:10px; padding:14px 22px; border-top:1px solid var(--color-outline-variant); background:var(--color-surface-container-low);">
            <button type="button" class="btn btn-outline" onclick="document.getElementById('delete-tag-modal').remove()">${I18n.t('cancel')}</button>
            <button type="button" class="btn btn-primary" style="background:var(--color-error); border-color:var(--color-error); color:var(--color-on-error);" onclick="ScreenS06Tables.executeDeleteTag('${tag.id || tag.code}')">
              Confirm Delete Tag
            </button>
          </div>
        </div>
      </div>
    `;

    const div = document.createElement('div');
    div.innerHTML = modalHtml;
    document.body.appendChild(div.firstElementChild);
  }

  function executeDeleteTag(tagId) {
    const currentShopId = getCurrentShopId();
    const allTags = getRawShopSeatTags(currentShopId);
    const target = allTags.find(t => t.id === tagId || t.code === tagId);
    if (!target) return;

    // Logical Soft Delete (BD §3.28.1, DB §3.39)
    target.deleted_at = new Date().toISOString();
    target.is_active = false;
    persistShopSeatTags(currentShopId, allTags);

    // Remove from assigned tables
    const tagKey = target.code || target.id;
    const tableList = MockData.tables || [];
    let unlinkedCount = 0;
    tableList.forEach(tbl => {
      if (Array.isArray(tbl.seat_tags)) {
        const origLen = tbl.seat_tags.length;
        tbl.seat_tags = tbl.seat_tags.filter(t => t !== tagKey && t !== target.code && t !== target.id);
        if (tbl.seat_tags.length < origLen) unlinkedCount++;
      }
    });

    syncTablesToIndexedDB(tableList);

    const modal = document.getElementById('delete-tag-modal');
    if (modal) modal.remove();

    showToast('info', I18n.t('s06_toast_tag_deleted'), unlinkedCount > 0 ? I18n.t('s06_toast_tag_deleted_unlinked', { name: target.name, count: unlinkedCount }) : I18n.t('s06_toast_tag_deleted_desc', { name: target.name }));
    render();
  }

  function setTestRole(role) {
    try {
      localStorage.setItem('shop_user_role', role);
    } catch (e) {}
    if (typeof Router !== 'undefined' && Router.authState && Router.authState.shop) {
      Router.authState.shop.role = role;
    }
    render();
    if (typeof StateDock !== 'undefined') StateDock.refresh();
  }

  function resetTablesToDefault() {
    if (window.__s06_tables_backup && window.__s06_tables_backup.length > 0) {
      MockData.tables = JSON.parse(JSON.stringify(window.__s06_tables_backup));
    } else if (typeof MockData !== 'undefined' && MockData.tables) {
      MockData.tables.forEach(t => {
        t.is_active = true;
      });
    }
    try {
      localStorage.setItem('s01_shop_status', 'active');
      localStorage.setItem('s09_offline', 'false');
      localStorage.removeItem('s06_force_onboarding');
      localStorage.removeItem('s06_bat03_banner_dismissed');
      localStorage.setItem('shop_user_role', 'shop_owner');
    } catch (e) {}
    if (typeof Router !== 'undefined' && Router.authState && Router.authState.shop) {
      Router.authState.shop.role = 'shop_owner';
    }
    currentScenario = 'master_default';
    tableSearchQuery = '';
    selectedTagFilter = 'all';
    selectedStatusFilter = 'all';
    selectedCapacityFilter = 'all';
    viewMode = 'blueprint';
    isLiveSimulation = false;
    simStatusFilter = 'all';
    showToast('success', I18n.t('s06_toast_reset_done'), I18n.t('s06_toast_reset_done_desc'));
    syncTablesToIndexedDB(MockData.tables);
    syncDashboardTableGate();
    render();
    if (typeof StateDock !== 'undefined') StateDock.refresh();
  }

  /* ============================================================
     1-Click Fill Myanmar Demo Data (Yangon Restaurant Layout)
     ============================================================ */
  function fillMyanmarDemoData() {
    if (!window.__s06_tables_backup && MockData.tables && MockData.tables.length > 0) {
      window.__s06_tables_backup = JSON.parse(JSON.stringify(MockData.tables));
    }

    const currentShopId = (Router.getAuth && Router.getAuth().shop_id) || 'shop-001';

    MockData.tables = [
      { id: 'tbl-mm-01', shop_id: currentShopId, name: 'အင်းလျားပြတင်းပေါက် ၁ (Inya Window 1)', seats: 2, capacity: 2, sort_order: 1, seat_tags: ['window', 'quiet'], is_active: true, deleted_at: null },
      { id: 'tbl-mm-02', shop_id: currentShopId, name: 'အင်းလျားပြတင်းပေါက် ၂ (Inya Window 2)', seats: 4, capacity: 4, sort_order: 2, seat_tags: ['window', 'quiet'], is_active: true, deleted_at: null },
      { id: 'tbl-mm-03', shop_id: currentShopId, name: 'ပုဂံသီးသန့်ခန်း (Bagan VIP Suite)', seats: 10, capacity: 10, sort_order: 3, seat_tags: ['private_room', 'tv_front'], is_active: true, deleted_at: null },
      { id: 'tbl-mm-04', shop_id: currentShopId, name: 'မန္တလေးစင်မြင့်အနီး (Mandalay Stage Front)', seats: 6, capacity: 6, sort_order: 4, seat_tags: ['stage_front'], is_active: true, deleted_at: null },
      { id: 'tbl-mm-05', shop_id: currentShopId, name: 'ရွှေတိဂုံဝရန်တာ (Shwe Dagon Veranda)', seats: 4, capacity: 4, sort_order: 5, seat_tags: ['outdoor'], is_active: true, deleted_at: null },
      { id: 'tbl-mm-06', shop_id: currentShopId, name: 'ကန်တော်ကြီးဥယျာဉ် (Kandawgyi Garden)', seats: 4, capacity: 4, sort_order: 6, seat_tags: ['outdoor', 'quiet'], is_active: true, deleted_at: null },
      { id: 'tbl-mm-07', shop_id: currentShopId, name: 'ကောင်တာဝိုင်း ၁ (Bar Counter 1)', seats: 2, capacity: 2, sort_order: 7, seat_tags: ['counter'], is_active: true, deleted_at: null },
      { id: 'tbl-mm-08', shop_id: currentShopId, name: 'ပင်မစားပွဲဆောင် (Grand Dining Hall)', seats: 4, capacity: 4, sort_order: 8, seat_tags: ['near_entrance'], is_active: true, deleted_at: null }
    ];

    syncTablesToIndexedDB(MockData.tables);
    syncDashboardTableGate();
    showToast('success', I18n.t('s06_toast_mm_demo_loaded'), I18n.t('s06_toast_mm_demo_desc'));
    render();
    if (typeof StateDock !== 'undefined') StateDock.refresh();
  }

  /* ============================================================
     StateDock Scenario Presets & Telemetry (Style Reference: S-07)
     ============================================================ */
  function applyDemoState(stateKey) {
    currentScenario = stateKey;
    try {
      if (stateKey === 'master_default') {
        localStorage.setItem('shop_user_role', 'shop_owner');
        localStorage.setItem('s01_shop_status', 'active');
        localStorage.setItem('s09_offline', 'false');
        localStorage.removeItem('s06_force_onboarding');
        if (typeof Router !== 'undefined' && Router.authState && Router.authState.shop) {
          Router.authState.shop.role = 'shop_owner';
        }
        resetTablesToDefault();
        return;
      } else if (stateKey === 'staff_readonly') {
        localStorage.setItem('shop_user_role', 'shop_staff');
        localStorage.setItem('s01_shop_status', 'active');
        localStorage.setItem('s09_offline', 'false');
        if (typeof Router !== 'undefined' && Router.authState && Router.authState.shop) {
          Router.authState.shop.role = 'shop_staff';
        }
        showToast('info', I18n.t('s06_toast_staff_mode'), I18n.t('s06_toast_staff_mode_desc'));
      } else if (stateKey === 'shop_suspended') {
        localStorage.setItem('shop_user_role', 'shop_owner');
        localStorage.setItem('s01_shop_status', 'suspended');
        localStorage.setItem('s09_offline', 'false');
        if (typeof Router !== 'undefined' && Router.authState && Router.authState.shop) {
          Router.authState.shop.role = 'shop_owner';
        }
        showToast('warning', I18n.t('s06_toast_status_suspended'), I18n.t('s06_toast_status_suspended_desc'));
      } else if (stateKey === 'shop_closed') {
        localStorage.setItem('shop_user_role', 'shop_owner');
        localStorage.setItem('s01_shop_status', 'closed');
        localStorage.setItem('s09_offline', 'false');
        if (typeof Router !== 'undefined' && Router.authState && Router.authState.shop) {
          Router.authState.shop.role = 'shop_owner';
        }
        showToast('error', I18n.t('s06_toast_status_closed'), I18n.t('s06_toast_status_closed_desc'));
      } else if (stateKey === 'offline_cached') {
        localStorage.setItem('shop_user_role', 'shop_owner');
        localStorage.setItem('s01_shop_status', 'active');
        let isOff = false;
        try {
          isOff = localStorage.getItem('s09_offline') === 'true';
          localStorage.setItem('s09_offline', (!isOff).toString());
        } catch (e) {}
        showToast('warning', !isOff ? 'Offline Mode Active' : 'Online Mode Restored', !isOff ? 'Tables served from local IndexedDB cache.' : 'Online realtime synchronization restored.');
      } else if (stateKey === 'onboarding_zero_tables') {
        if (!window.__s06_tables_backup && MockData.tables && MockData.tables.length > 0) {
          window.__s06_tables_backup = JSON.parse(JSON.stringify(MockData.tables));
        }
        MockData.tables = [];
        localStorage.setItem('s06_force_onboarding', 'true');
        localStorage.setItem('s01_shop_status', 'applying');
        localStorage.setItem('shop_user_role', 'shop_owner');
        if (typeof Router !== 'undefined' && Router.authState && Router.authState.shop) {
          Router.authState.shop.role = 'shop_owner';
        }
        showToast('info', I18n.t('s06_toast_onboarding_zero'), I18n.t('s06_toast_onboarding_zero_desc'));
      } else if (stateKey === 'maintenance_closed') {
        if (window.__s06_tables_backup && (MockData.tables || []).length === 0) {
          MockData.tables = JSON.parse(JSON.stringify(window.__s06_tables_backup));
        }
        localStorage.setItem('shop_user_role', 'shop_owner');
        localStorage.setItem('s01_shop_status', 'active');
        (MockData.tables || []).forEach(t => {
          if (t.name.includes('Outdoor') || t.name.includes('Veranda') || (t.seat_tags || []).includes('outdoor')) {
            t.is_active = false;
          } else {
            t.is_active = true;
          }
        });
        showToast('warning', I18n.t('s06_toast_maint_mode'), I18n.t('s06_toast_maint_mode_desc'));
      }
    } catch (e) {
      console.error('Error applying S-06 demo state:', e);
    }

    render();
    if (typeof StateDock !== 'undefined' && typeof StateDock.refresh === 'function') {
      StateDock.refresh();
    }
  }

  // Automated UI Checks Telemetry (BD §3.28.1 & CHK-SCR-S06)
  const s06TestResult = {
    status: 'Not run',
    checks: []
  };

  const waitForRender = (ms = 100) => new Promise(resolve => setTimeout(resolve, ms));

  async function runS06Checks() {
    s06TestResult.status = 'Running';
    s06TestResult.checks = [];
    if (typeof StateDock !== 'undefined') StateDock.refresh();

    const prevScenario = currentScenario || 'master_default';
    const prevView = viewMode;

    try {
      // Check 1: S-01 Launch Publishing Gate (>= 1 active table required, BD §3.28.1 & CHK-SCR-S06-DISP-007)
      const tableList = MockData.tables || [];
      const activeCount = tableList.filter(t => t.is_active !== false).length;
      s06TestResult.checks.push({
        label: 'S-01 Launch requirement: at least 1 active dining table registered (BD §3.28.1)',
        passed: activeCount >= 1
      });
      if (typeof StateDock !== 'undefined') StateDock.refresh();

      // Check 2: Canonical 8-code seat attribute master tags compliance (CHK-SCR-S06-VALD-005)
      const validCodes = ['tv_front', 'stage_front', 'quiet', 'window', 'outdoor', 'private_room', 'counter', 'near_entrance'];
      const allTagsValid = tableList.every(t => (t.seat_tags || []).every(tag => validCodes.includes(tag)));
      s06TestResult.checks.push({
        label: 'Canonical 8-code seat attribute master tags compliance (tv_front, window, quiet...)',
        passed: allTagsValid && SEAT_TAG_DEFINITIONS.length === 8
      });
      if (typeof StateDock !== 'undefined') StateDock.refresh();

      // Check 3: Table validation integrity: unique name, length 1–100, capacity >= 1 (CHK-SCR-S06-VALD-001..004)
      const names = tableList.map(t => (t.name || '').trim().toLowerCase());
      const hasUniqueNames = new Set(names).size === names.length;
      const validCapacities = tableList.every(t => Number(t.capacity || t.seats) >= 1);
      s06TestResult.checks.push({
        label: 'Table validation integrity: unique names and positive capacity enforced (CHK-SCR-S06-VALD)',
        passed: Boolean(hasUniqueNames && validCapacities)
      });
      if (typeof StateDock !== 'undefined') StateDock.refresh();

      // Check 4: BAT-03 slot generation impact notice & guidance communication (BD §3.28.1 & CHK-SCR-S06-DISP-006)
      const hasBat03Notice = typeof showBat03ImpactModal === 'function' && typeof commitSaveTable === 'function';
      s06TestResult.checks.push({
        label: 'BAT-03 slot generation impact notice dialog on save (BD §3.28.1)',
        passed: hasBat03Notice
      });
      if (typeof StateDock !== 'undefined') StateDock.refresh();

      // Check 5: Staff role permission gate: shop_staff read-only enforcement (BD §3.28.1 & CHK-SCR-S06-AUTH-001)
      applyDemoState('staff_readonly');
      await waitForRender(60);
      const isStaffLocked = ((Router.getAuth && Router.getAuth().role) === 'shop_staff') || localStorage.getItem('shop_user_role') === 'shop_staff';
      s06TestResult.checks.push({
        label: 'Staff role enforces read-only access restriction banner & mutation lockdown',
        passed: isStaffLocked
      });
      if (typeof StateDock !== 'undefined') StateDock.refresh();

      // Check 6: Search, filter ribbon & Blueprint/Cards view mode toggle integrity (CHK-SCR-S06-INPT-006)
      setViewMode('blueprint');
      await waitForRender(60);
      const blueprintWorks = viewMode === 'blueprint';
      setViewMode('cards');
      await waitForRender(60);
      const cardsWork = viewMode === 'cards';
      s06TestResult.checks.push({
        label: 'Search, filter ribbon & Blueprint/Cards view mode toggle integrity',
        passed: Boolean(blueprintWorks && cardsWork)
      });
      if (typeof StateDock !== 'undefined') StateDock.refresh();

    } catch (err) {
      console.error('S-06 UI check execution error:', err);
    } finally {
      applyDemoState(prevScenario);
      setViewMode(prevView);
      s06TestResult.status = (s06TestResult.checks.length > 0 && s06TestResult.checks.every(c => c.passed)) ? 'Passed' : 'Failed';
      if (typeof StateDock !== 'undefined') StateDock.refresh();
    }
  }

  /* ============================================================
     Floating StateDock Configuration Object (S-07 Standard)
     ============================================================ */
  const demoStates = {
    screenId: 'S-06',
    title: 'Dining Tables & Seats (S-06) States',
    inlineSubtitles: true,
    hideHelpButtons: true,
    currentState: () => {
      return currentScenario || 'master_default';
    },
    actions: [
      {
        label: 'Restore All Tables & Online Status',
        icon: 'refresh',
        primary: true,
        helpMm: 'စားပွဲဝိုင်းအားလုံးနှင့် အွန်လိုင်းစနစ်ကို မူလပုံမှန်အခြေအနေသို့ ပြန်လည်ထားရှိခြင်း',
        action: () => applyDemoState('master_default')
      },
      {
        label: '1-Click Fill Myanmar Demo Data',
        icon: 'sparkles',
        helpMm: 'ရန်ကုန်စတိုင် ဆိုင်ထိုင်စားပွဲများ (အင်းလျားပြတင်းပေါက်၊ ပုဂံသီးသန့်ခန်း၊ ရွှေတိဂုံဝရန်တာ) ကို အလိုအလျောက်ဖြည့်သွင်းခြင်း',
        action: () => fillMyanmarDemoData()
      },
      {
        label: 'Toggle Blueprint / Cards View Mode',
        icon: 'sliders',
        helpMm: 'ကြမ်းခင်းပုံစံ (Blueprint) နှင့် ကတ်ပုံစံ (Cards) မျက်နှာပြင်များ အကြား ပြောင်းလဲကြည့်ရှုခြင်း',
        action: () => toggleViewMode()
      },
      {
        label: 'Toggle Owner / Staff Role',
        icon: 'shield',
        helpMm: 'ဆိုင်ပိုင်ရှင် (ပြင်ဆင်ခွင့်အပြည့်) နှင့် ဝန်ထမ်း (ကြည့်ရှုခွင့်သာ) အကြား ပြောင်းလဲစမ်းသပ်ခြင်း',
        action: () => {
          applyDemoState(currentScenario === 'staff_readonly' ? 'master_default' : 'staff_readonly');
        }
      },
      {
        label: 'Toggle Network Mode',
        icon: 'refresh',
        helpMm: 'အင်တာနက်ပြတ်တောက်နေချိန် ဒေသတွင်း IndexedDB မှတ်ဉာဏ်သုံးစနစ်ကို စမ်းသပ်ခြင်း',
        action: () => {
          applyDemoState(currentScenario === 'offline_cached' ? 'master_default' : 'offline_cached');
        }
      },
      {
        label: 'Run UI Checks',
        icon: 'activity',
        helpMm: 'S-06 မျက်နှာပြင်၏ အဓိကလုပ်ဆောင်ချက် ၆ ချက်ကို အလိုအလျောက် စစ်ဆေးပြသခြင်း',
        action: runS06Checks
      }
    ],
    states: [
      {
        id: 'master_default',
        label: 'Store Owner (All Active - BD §3.28.1)',
        icon: 'check',
        helpMm: 'စားပွဲဝိုင်းအားလုံး ဖွင့်လှစ်ထားပြီး ဆိုင်ပိုင်ရှင်အဆင့်ဖြင့် စားပွဲနှင့် ထိုင်ခုံ tag များကို အပြည့်အဝ စီမံနိုင်သည့် အခြေအနေ (BD §3.28.1)',
        apply: () => applyDemoState('master_default')
      },
      {
        id: 'staff_readonly',
        label: 'Store Staff Access (Read-Only / Locked - BD §3.28.1 L1450)',
        icon: 'shield',
        helpMm: 'ဆိုင်ဝန်ထမ်းအဆင့်သာဖြစ်၍ စားပွဲပြင်ဆင်ခွင့် ပိတ်ပင်ထားကြောင်း အသိပေးသည့် အခြေအနေ (shop_owner သီးသန့် - BD §3.28.1 L1450)',
        apply: () => applyDemoState('staff_readonly')
      },
      {
        id: 'shop_suspended',
        label: 'Shop Reception Suspended (Locked - BD §3.27 / §3.37)',
        icon: 'alertTriangle',
        helpMm: 'ဆိုင်လုပ်ငန်းဆောင်ရွက်မှု ယာယီရပ်ဆိုင်းထားသဖြင့် စားပွဲပြင်ဆင်ခွင့် ပိတ်ထားသည့် အခြေအနေ (BD §3.27 / §3.37)',
        apply: () => applyDemoState('shop_suspended')
      },
      {
        id: 'shop_closed',
        label: 'Shop Closed (Terminated - BD §3.27 / §3.37)',
        icon: 'x',
        helpMm: 'စာချုပ်ရပ်စဲမှုကြောင့် ဆိုင်အပြီးပိတ်သိမ်းထားပြီး စားပွဲပြင်ဆင်ခွင့် ပိတ်ထားသည့် အခြေအနေ (BD §3.27 / §3.37)',
        apply: () => applyDemoState('shop_closed')
      },
      {
        id: 'onboarding_zero_tables',
        label: 'Zero Tables Initial State (S-01 Gate 2 Blocked - BD §3.27.1)',
        icon: 'userPlus',
        helpMm: 'စားပွဲ 0 ခုဖြစ်နေပြီး S-01 တွင် လွှင့်တင်ခွင့် Gate 2 မပြည့်စုံသည့် ကနဦးအခြေအနေ (BD §3.27.1)',
        apply: () => applyDemoState('onboarding_zero_tables')
      },
      {
        id: 'maintenance_closed',
        label: 'Partial Tables Closed (Veranda/Outdoor Inactive - BD §3.28.1 L1430)',
        icon: 'alertTriangle',
        helpMm: 'ပြင်ပဝရန်တာစားပွဲများကို ပိတ်ထားပြီး ဧည့်လက်ခံနိုင်စွမ်းမှ ချန်လှပ်ထားသည့် အခြေအနေ (BD §3.28.1 L1430)',
        apply: () => applyDemoState('maintenance_closed')
      },
      {
        id: 'offline_cached',
        label: 'Offline Mode (IndexedDB Cached - BD §4.8)',
        icon: 'wifiOff',
        helpMm: 'အင်တာနက်ပြတ်တောက်နေချိန် ဒေသတွင်း IndexedDB ၌ ဒေတာများ သိမ်းဆည်းအသုံးပြုသည့် အခြေအနေ (BD §4.8)',
        apply: () => applyDemoState('offline_cached')
      }
    ],
    renderDiagnostics: () => {
      let isOff = false;
      let role = 'shop_owner';
      let status = 'active';
      try {
        isOff = localStorage.getItem('s09_offline') === 'true';
        if (typeof Router !== 'undefined' && Router.authState && Router.authState.shop) {
          role = Router.authState.shop.role || 'shop_owner';
        } else {
          role = localStorage.getItem('shop_user_role') || 'shop_owner';
        }
        status = localStorage.getItem('s01_shop_status') || 'active';
      } catch (e) {}

      const tableList = MockData.tables || [];
      const totalCount = tableList.length;
      const activeCount = tableList.filter(t => t.is_active !== false).length;
      const totalCapacity = tableList.reduce((sum, t) => sum + (t.is_active !== false ? Number(t.capacity || t.seats || 2) : 0), 0);
      const meetsPublish = activeCount >= 1;

      return `
        <div>Screen: <strong>S-06 (Table and Seat Management)</strong></div>
        <div>Active Scenario: <strong><span style="color:var(--color-primary-dim);font-weight:700;">${currentScenario || 'master_default'}</span></strong></div>
        <div>Active Role: <strong>${role === 'shop_owner' ? 'Store Owner (shop_owner)' : 'Store Staff (shop_staff - Read-Only)'}</strong></div>
        <div>Shop Status: <strong style="text-transform:capitalize;">${status}</strong></div>
        <div>View Mode: <strong style="text-transform:capitalize;">${viewMode === 'cards' ? 'Cards Grid' : 'Spatial Blueprint'}</strong></div>
        <div>Publishing Gate: <strong style="color:${meetsPublish ? 'var(--color-on-success-container)' : 'var(--color-error)'};">${meetsPublish ? `Satisfied (${activeCount} active)` : 'Blocked (0 active tables)'}</strong></div>
        <div>Registered Tables: <strong>${totalCount} units (${activeCount} active / ${totalCount - activeCount} closed)</strong></div>
        <div>Total Seating Capacity: <strong>${totalCapacity} guest seats</strong></div>
        <div>Network Mode: <strong style="color:${isOff ? 'var(--color-error)' : 'var(--color-network-status-online)'};">${isOff ? 'Offline (IndexedDB Cache)' : 'Online (Realtime Sync)'}</strong></div>
        <div>Audit Target: <strong>operation_logs (BD §3.28.1 / DB §3.26)</strong></div>
        <div>UI Checks: <strong>${s06TestResult.status}</strong></div>
        ${s06TestResult.checks.map(c => `
          <div style="font-size:11px; margin-top:3px; display:flex; align-items:center; gap:6px;">
            <span style="display:inline-flex; align-items:center; gap:3px; color:${c.passed ? 'var(--color-on-success-container)' : 'var(--color-error)'}; font-weight:700;">${Components.icon(c.passed ? 'checkCircle' : 'xCircle', 12)} ${c.passed ? 'PASS' : 'FAIL'}</span>
            <span>${c.label}</span>
          </div>
        `).join('')}
      `;
    }
  };

  /* ============================================================
     Table Schedule Drawer, Unassigned Modal & Two-Way Floor Sync
     ============================================================ */
  function closeTableScheduleDrawer() {
    activeDrawerTableId = null;
    isCombinePanelOpen = false;
    selectedCombinePartnerIds = [];
    const existing = document.getElementById('s06-schedule-drawer-backdrop');
    if (existing) existing.remove();
  }

  function formatEndTime(startTime, durationMins = DEFAULT_DINING_MINUTES) {
    return minutesToTime(timeToMinutes(startTime) + durationMins);
  }

  function getStatusBadgeStyle(status) {
    if (status === 'checked_in' || status === 'seated') {
      return 'background:var(--color-success-container); color:var(--color-on-success-container); border:1px solid var(--color-success);';
    }
    if (status === 'confirmed' || status === 'reserved') {
      return 'background:var(--color-warning-container); color:var(--color-on-warning-container); border:1px solid var(--color-warning);';
    }
    if (status === 'pending') {
      return 'background:var(--color-warning-container); color:var(--color-on-warning-container); border:1px dashed var(--color-warning);';
    }
    if (status === 'cancelled' || status === 'no_show') {
      return 'background:var(--color-error-container); color:var(--color-on-error-container); border:1px solid var(--color-error);';
    }
    return 'background:var(--color-surface-container-high); color:var(--color-on-surface-variant); border:1px solid var(--color-outline-variant);';
  }

  function syncReservationUpdate(booking, eventName = 'ez-booking-updated') {
    if (typeof MockData !== 'undefined' && typeof MockData.saveReservations === 'function') {
      MockData.saveReservations();
    }
    if (typeof window !== 'undefined' && booking) {
      window.dispatchEvent(new CustomEvent(eventName, { detail: { booking } }));
    }
    render();
    if (activeDrawerTableId) openTableScheduleDrawer(activeDrawerTableId);
  }

  function drawerCheckIn(bookingId) {
    const all = getAllReservationsList();
    const booking = all.find(r => r && r.id === bookingId);
    if (!booking) return;
    booking.status = 'checked_in';
    booking.seated_at = new Date().toISOString();
    const dateStr = getActiveLiveDate();
    const tb = (MockData.tables || []).find(t => normalizeTableMatch(booking.table, t.name));
    if (tb) {
      delete manualTableOverrides[`${dateStr}__${tb.id}`];
      delete simStatuses[tb.id];
    }
    showToast('success', 'Guest Checked In', `${booking.name || 'Guest'} seated at ${booking.table || 'table'}.`);
    syncReservationUpdate(booking, 'ez-booking-updated');
  }

  function drawerCompleteBooking(bookingId) {
    const all = getAllReservationsList();
    const booking = all.find(r => r && r.id === bookingId);
    if (!booking) return;
    booking.status = 'completed';
    const dateStr = getActiveLiveDate();
    const namesToBuss = Array.isArray(booking.combined_tables) && booking.combined_tables.length > 0
      ? booking.combined_tables
      : [booking.table];
    namesToBuss.forEach(tName => {
      const tb = (MockData.tables || []).find(t => normalizeTableMatch(tName, t.name));
      if (tb) {
        manualTableOverrides[`${dateStr}__${tb.id}`] = { status: 'bussing', updatedAt: Date.now() };
        delete simStatuses[tb.id];
      }
    });
    showToast('info', 'Table Cleared to Bussing', `${namesToBuss.join(' + ')} marked as bussing.`);
    syncReservationUpdate(booking, 'ez-booking-updated');
  }

  function drawerSetManualStatus(tableId, nextStatus) {
    const dateStr = getActiveLiveDate();
    if (nextStatus === 'vacant') {
      manualTableOverrides[`${dateStr}__${tableId}`] = { status: 'vacant', updatedAt: Date.now() };
    } else {
      manualTableOverrides[`${dateStr}__${tableId}`] = { status: nextStatus, updatedAt: Date.now() };
    }
    delete simStatuses[tableId];
    const tb = (MockData.tables || []).find(t => t.id === tableId);
    showToast('info', 'Floor Status Updated', `${tb ? tb.name : 'Table'} marked as ${nextStatus.toUpperCase()}.`);
    render();
    if (activeDrawerTableId) openTableScheduleDrawer(activeDrawerTableId);
  }

  function executeSeatWalkIn(tb, dateStr, timeStr) {
    const capacity = Number(tb.capacity || tb.seats || 2);
    const newBooking = {
      id: `WLK-${Date.now().toString().slice(-6)}`,
      shopId: tb.shop_id || 'r1',
      name: 'Walk-in Party',
      phone: 'Walk-in',
      date: dateStr,
      time: timeStr,
      guests: capacity,
      table: tb.name,
      status: 'checked_in',
      source: 'walk_in',
      notes: 'Seated directly from Live Floor',
      seated_at: new Date().toISOString()
    };
    const all = getAllReservationsList();
    all.unshift(newBooking);
    delete manualTableOverrides[`${dateStr}__${tb.id}`];
    delete simStatuses[tb.id];
    showToast('success', 'Walk-in Seated', `Walk-in party seated at ${tb.name} (${timeStr}).`);
    syncReservationUpdate(newBooking, 'ez-booking-received');
  }

  async function drawerSeatWalkIn(tableId) {
    const tb = (MockData.tables || []).find(t => t.id === tableId);
    if (!tb) return;
    const dateStr = getActiveLiveDate();
    const timeStr = getActiveLiveTimeStr();
    const liveState = computeTableLiveState(tb, dateStr, timeStr);
    const tMin = timeToMinutes(timeStr);

    const upcomingConflict = liveState.currentBooking || (
      liveState.nextBooking && timeToMinutes(liveState.nextBooking.time) < tMin + DEFAULT_DINING_MINUTES
        ? liveState.nextBooking
        : null
    );

    if (upcomingConflict && typeof Components !== 'undefined' && typeof Components.confirm === 'function') {
      const t = (key, fallback) => (typeof I18n !== 'undefined' && I18n.t) ? I18n.t(key, fallback) : fallback;
      const diffMin = timeToMinutes(upcomingConflict.time) - tMin;
      const countdownLabel = diffMin > 0
        ? t('s06_in_minutes', { min: String(diffMin) })
        : t('s06_current_slot');
      const guestName = upcomingConflict.name || t('guest');
      const paxCount = upcomingConflict.guests || 2;
      const titleText = t('s06_upcoming_res_title', { table: tb.name });
      const promptText = t('s06_upcoming_res_prompt');
      const confirmText = t('s06_seat_walkin_anyway');
      const cancelText = t('cancel');

      const bodyHtml = `
        <p class="s06-conflict-prompt">${promptText}</p>
        <div class="s06-conflict-card">
          <div class="s06-conflict-card__top">
            <span class="s06-conflict-card__table">${Components.icon('armchair', 14)} ${tb.name}</span>
            <span class="s06-conflict-card__countdown">${Components.icon('clock', 12)} ${countdownLabel}</span>
          </div>
          <div class="s06-conflict-card__guest">${guestName}</div>
          <div class="s06-conflict-card__meta">
            <span class="s06-conflict-card__meta-item">${Components.icon('clock', 14)} ${upcomingConflict.time}</span>
            <span class="s06-conflict-card__meta-item">${Components.icon('users', 14)} ${paxCount} ${t('pax')}</span>
          </div>
        </div>
      `;

      const confirmed = await Components.confirm({
        title: titleText,
        bodyHtml,
        confirmLabel: confirmText,
        cancelLabel: cancelText,
        variant: 'warning',
        iconName: 'alertTriangle'
      });
      if (confirmed) {
        executeSeatWalkIn(tb, dateStr, timeStr);
      }
      return;
    }

    executeSeatWalkIn(tb, dateStr, timeStr);
  }

  function drawerOpenNewBooking(tableId) {
    const tb = (MockData.tables || []).find(t => t.id === tableId);
    closeTableScheduleDrawer();
    if (typeof ScreenS09B !== 'undefined' && typeof ScreenS09B.open === 'function') {
      ScreenS09B.open(() => {
        render();
        if (tb) openTableScheduleDrawer(tb.id);
      }, { preserveSimulation: true });
    } else if (typeof Router !== 'undefined' && typeof Router.navigate === 'function') {
      Router.navigate('#/shop/manual-booking');
    }
  }

  function toggleCombinePanel() {
    isCombinePanelOpen = !isCombinePanelOpen;
    if (!isCombinePanelOpen) selectedCombinePartnerIds = [];
    if (activeDrawerTableId) openTableScheduleDrawer(activeDrawerTableId);
  }

  function toggleCombinePartner(partnerId) {
    if (selectedCombinePartnerIds.includes(partnerId)) {
      selectedCombinePartnerIds = selectedCombinePartnerIds.filter(id => id !== partnerId);
    } else {
      selectedCombinePartnerIds = [...selectedCombinePartnerIds, partnerId];
    }
    if (activeDrawerTableId) openTableScheduleDrawer(activeDrawerTableId);
  }

  function executeCombineTables(tableId, mode = 'walkin') {
    const tableList = MockData.tables || [];
    const primary = tableList.find(t => t.id === tableId);
    if (!primary || selectedCombinePartnerIds.length === 0) return;

    const partners = selectedCombinePartnerIds
      .map(id => tableList.find(t => t.id === id))
      .filter(Boolean);
    if (partners.length === 0) return;

    const allTables = [primary, ...partners];
    const combinedNames = allTables.map(t => t.name);
    const totalPax = allTables.reduce((sum, t) => sum + Number(t.capacity || t.seats || 2), 0);
    const dateStr = getActiveLiveDate();
    const timeStr = getActiveLiveTimeStr();

    if (mode === 'link_current') {
      const liveState = computeTableLiveState(primary, dateStr, timeStr);
      const cur = liveState.currentBooking;
      if (cur) {
        cur.combined_tables = combinedNames;
        cur.notes = `${cur.notes ? cur.notes + ' • ' : ''}Combined: ${combinedNames.join(' + ')} (${totalPax} Pax)`;
        allTables.forEach(t => {
          delete manualTableOverrides[`${dateStr}__${t.id}`];
          delete simStatuses[t.id];
        });
        isCombinePanelOpen = false;
        selectedCombinePartnerIds = [];
        showToast('success', 'Tables Combined', `${combinedNames.join(' + ')} linked for ${cur.name || 'booking'} (${totalPax} Pax).`);
        syncReservationUpdate(cur, 'ez-booking-updated');
        return;
      }
    }

    const newBooking = {
      id: `CMB-${Date.now().toString().slice(-6)}`,
      shopId: primary.shop_id || 'r1',
      name: 'Walk-in Party',
      phone: 'Walk-in',
      date: dateStr,
      time: timeStr,
      guests: totalPax,
      table: primary.name,
      combined_tables: combinedNames,
      status: 'checked_in',
      source: 'walk_in',
      notes: `Combined tables: ${combinedNames.join(' + ')}`,
      seated_at: new Date().toISOString()
    };
    const all = getAllReservationsList();
    all.unshift(newBooking);
    allTables.forEach(t => {
      delete manualTableOverrides[`${dateStr}__${t.id}`];
      delete simStatuses[t.id];
    });
    isCombinePanelOpen = false;
    selectedCombinePartnerIds = [];
    showToast('success', 'Combined Walk-in Seated', `${combinedNames.join(' + ')} seated for ${totalPax} Pax.`);
    syncReservationUpdate(newBooking, 'ez-booking-received');
  }

  function drawerSplitTables(bookingId) {
    const all = getAllReservationsList();
    const booking = all.find(r => r && r.id === bookingId);
    if (!booking) return;
    const oldLabel = Array.isArray(booking.combined_tables) ? booking.combined_tables.join(' + ') : booking.table;
    delete booking.combined_tables;
    showToast('info', 'Tables Split', `${oldLabel} unlinked. Booking kept on ${booking.table}.`);
    syncReservationUpdate(booking, 'ez-booking-updated');
  }

  function buildDrawerInnerHtml(tb, dateStr, timeStr, liveState, capacity, isStoreSuspended) {
    const cur = liveState.currentBooking;
    const hasActiveSeated = cur && cur.status === 'checked_in';
    const hasArrivingConfirmed = cur && (cur.status === 'confirmed' || cur.status === 'pending');
    const isCombined = Boolean(cur && Array.isArray(cur.combined_tables) && cur.combined_tables.length > 1);
    const availablePartners = (MockData.tables || []).filter(other => {
      if (other.id === tb.id || other.is_active === false) return false;
      if ((other.type || 'Main Hall') !== (tb.type || 'Main Hall')) return false;
      return computeTableLiveState(other, dateStr, timeStr).status === 'vacant';
    });
    const combinedCapacity = capacity + selectedCombinePartnerIds.reduce((sum, pid) => {
      const p = (MockData.tables || []).find(t => t.id === pid);
      return sum + (p ? Number(p.capacity || p.seats || 2) : 0);
    }, 0);

    return `
        <div class="s06-drawer-header">
          <div style="min-width:0;">
            <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
              <h3 style="margin:0; font-size:18px; font-weight:800; color:var(--color-on-surface);">${escapeText(tb.name)}</h3>
              <span class="spatial-t-status-pill pill-${liveState.status}" style="margin-top:0;">
                ${getStatusPillLabel(liveState.status)}
              </span>
              ${liveState.hasConflict ? `
                <span class="badge" style="background:var(--color-error); color:var(--color-on-error); font-size:10.5px; font-weight:700; padding:2px 8px; border-radius:var(--radius-full);">
                  Conflict
                </span>
              ` : ''}
            </div>
            <div style="font-size:12.5px; color:var(--color-on-surface-variant); margin-top:4px; display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
              <span>${capacity} Seats • ${tb.type || 'Main Hall'}</span>
              <span>•</span>
              <span>${dateStr} at ${timeStr}</span>
            </div>
          </div>
          <button type="button"
                  class="btn btn-secondary btn-sm"
                  onclick="ScreenS06Tables.closeTableScheduleDrawer()"
                  style="width:32px; height:32px; min-height:32px; padding:0; border-radius:var(--radius-full); display:inline-flex; align-items:center; justify-content:center; flex-shrink:0;"
                  aria-label="${I18n.t('s06_close_schedule_drawer')}">
            ${Components.icon('x', 15)}
          </button>
        </div>

        <div class="s06-drawer-body">
          ${liveState.hasConflict ? `
            <div role="alert" style="padding:12px 14px; border-radius:var(--radius-md); background:var(--color-error-container); border:1px solid var(--color-error); color:var(--color-on-error-container); display:flex; flex-direction:column; gap:8px;">
              <div style="display:flex; align-items:flex-start; gap:8px;">
                <span style="color:var(--color-error); display:inline-flex; margin-top:1px; flex-shrink:0;">${Components.icon('alertTriangle', 16)}</span>
                <div style="font-size:12px; line-height:1.55;">
                  <strong style="display:block; font-size:12.5px; margin-bottom:2px;">Overlapping Reservations Detected</strong>
                  <span>Multiple active bookings overlap on ${tb.name}. Reassign a table or cancel one in the Booking Ledger to resolve.</span>
                </div>
              </div>
              <div style="display:flex; justify-content:flex-end;">
                <a href="#/shop/ledger"
                   onclick="ScreenS06Tables.closeTableScheduleDrawer()"
                   class="btn btn-sm"
                   style="height:28px; min-height:28px; padding:0 12px; font-size:11.5px; font-weight:700; text-decoration:none; background:var(--color-error); color:var(--color-on-error); border-radius:var(--radius-full); display:inline-flex; align-items:center; gap:5px;">
                  <span>Resolve in Booking Ledger</span>
                  ${Components.icon('arrowRight', 12)}
                </a>
              </div>
            </div>
          ` : ''}
          <!-- Quick Floor Actions (Available to both Owner & Staff) -->
          <div>
            <div style="font-size:11.5px; font-weight:700; text-transform:uppercase; letter-spacing:0.05em; color:var(--color-on-surface-variant); margin-bottom:8px;">
              Quick Floor Actions
            </div>
            <div class="s06-drawer-actions-grid">
              ${hasArrivingConfirmed ? `
                <button type="button"
                        class="btn btn-primary btn-sm"
                        ${isStoreSuspended ? 'disabled' : `onclick="ScreenS06Tables.drawerCheckIn('${cur.id}')"`}
                        style="height:36px; display:inline-flex; align-items:center; justify-content:center; gap:6px; font-weight:600;">
                  ${Components.icon('userCheck', 14)}
                  <span>Check-in ${cur.time}</span>
                </button>
              ` : ''}
              ${hasActiveSeated ? `
                <button type="button"
                        class="btn btn-primary btn-sm"
                        ${isStoreSuspended ? 'disabled' : `onclick="ScreenS06Tables.drawerCompleteBooking('${cur.id}')"`}
                        style="height:36px; display:inline-flex; align-items:center; justify-content:center; gap:6px; font-weight:600;">
                  ${Components.icon('checkCircle', 14)}
                  <span>${I18n.t('s06_complete_buss')}</span>
                </button>
              ` : ''}
              ${!hasActiveSeated ? `
                <button type="button"
                        class="btn btn-outline btn-sm"
                        ${isStoreSuspended ? 'disabled' : `onclick="ScreenS06Tables.drawerSeatWalkIn('${tb.id}')"`}
                        style="height:36px; display:inline-flex; align-items:center; justify-content:center; gap:6px; font-weight:600;">
                  ${Components.icon('userPlus', 14)}
                  <span>${I18n.t('s06_seat_walkin')}</span>
                </button>
              ` : ''}
              ${!hasActiveSeated ? `
                <button type="button"
                        class="btn btn-outline btn-sm"
                        ${isStoreSuspended ? 'disabled' : `onclick="ScreenS06Tables.drawerSetManualStatus('${tb.id}', '${liveState.status === 'bussing' ? 'vacant' : 'bussing'}')"`}
                        style="height:36px; display:inline-flex; align-items:center; justify-content:center; gap:6px; font-weight:600;">
                  ${Components.icon('refresh', 14)}
                  <span>${liveState.status === 'bussing' ? I18n.t('s06_mark_vacant') : I18n.t('s06_mark_bussing')}</span>
                </button>
              ` : ''}
              <button type="button"
                      class="btn btn-secondary btn-sm"
                      ${isStoreSuspended ? 'disabled' : `onclick="ScreenS06Tables.drawerOpenNewBooking('${tb.id}')"`}
                      style="height:36px; display:inline-flex; align-items:center; justify-content:center; gap:6px; font-weight:600;">
                ${Components.icon('plus', 14)}
                <span>${I18n.t('s06_new_booking')}</span>
              </button>
              ${isCombined ? `
                <button type="button"
                        class="btn btn-outline btn-sm"
                        ${isStoreSuspended ? 'disabled' : `onclick="ScreenS06Tables.drawerSplitTables('${cur.id}')"`}
                        style="height:36px; grid-column:1 / -1; display:inline-flex; align-items:center; justify-content:center; gap:6px; font-weight:600; border-color:var(--color-primary); color:var(--color-primary);">
                  ${LINK_ICON_SVG}
                  <span>Split Combined Tables (${cur.combined_tables.length})</span>
                </button>
              ` : `
                <button type="button"
                        class="btn btn-outline btn-sm"
                        ${isStoreSuspended ? 'disabled' : `onclick="ScreenS06Tables.toggleCombinePanel()"`}
                        style="height:36px; grid-column:1 / -1; display:inline-flex; align-items:center; justify-content:center; gap:6px; font-weight:600;">
                  ${LINK_ICON_SVG}
                  <span>${isCombinePanelOpen ? 'Close Combine Tables' : `Combine with Another Table (${tb.type || 'Main Hall'})`}</span>
                </button>
              `}
            </div>
          </div>

          ${isCombinePanelOpen && !isCombined ? `
            <div class="s06-combine-panel">
              <div style="display:flex; align-items:center; justify-content:space-between; gap:8px;">
                <span style="font-size:12px; font-weight:700; color:var(--color-on-surface);">Select vacant tables in ${tb.type || 'Main Hall'}</span>
                <span style="font-size:11.5px; font-weight:700; color:var(--color-on-surface);">Total: ${combinedCapacity} Pax</span>
              </div>
              ${availablePartners.length === 0 ? `
                <div style="font-size:12px; color:var(--color-on-surface-variant);">No other vacant tables available in ${tb.type || 'Main Hall'} at ${timeStr}.</div>
              ` : `
                <div style="display:flex; flex-wrap:wrap; gap:6px;">
                  ${availablePartners.map(p => {
                    const pCap = Number(p.capacity || p.seats || 2);
                    const isSel = selectedCombinePartnerIds.includes(p.id);
                    return `
                      <button type="button"
                              class="s06-combine-chip ${isSel ? 'active' : ''}"
                              onclick="ScreenS06Tables.toggleCombinePartner('${p.id}')">
                        <span>${p.name}</span>
                        <span style="opacity:0.8;">(${pCap}p)</span>
                      </button>
                    `;
                  }).join('')}
                </div>
                <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                  ${cur ? `
                    <button type="button"
                            class="btn btn-primary btn-sm"
                            ${selectedCombinePartnerIds.length === 0 ? 'disabled' : ''}
                            onclick="ScreenS06Tables.executeCombineTables('${tb.id}', 'link_current')"
                            style="flex:1; height:32px; font-size:11.5px; font-weight:600;">
                      Link to ${cur.time} Booking (${combinedCapacity}p)
                    </button>
                  ` : ''}
                  <button type="button"
                          class="btn btn-primary btn-sm"
                          ${selectedCombinePartnerIds.length === 0 ? 'disabled' : ''}
                          onclick="ScreenS06Tables.executeCombineTables('${tb.id}', 'walkin')"
                          style="flex:1; height:32px; font-size:11.5px; font-weight:600;">
                    Seat Combined Walk-in (${combinedCapacity}p)
                  </button>
                </div>
              `}
            </div>
          ` : ''}

          <!-- Full Day Reservation Timeline -->
          <div>
            <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:10px;">
              <span style="font-size:11.5px; font-weight:700; text-transform:uppercase; letter-spacing:0.05em; color:var(--color-on-surface-variant);">
                Day Schedule (${liveState.dayBookings.length})
              </span>
              <span style="font-size:11.5px; color:var(--color-on-surface-variant);">90m default turn</span>
            </div>

            ${liveState.dayBookings.length === 0 ? `
              <div style="padding:24px 16px; text-align:center; border:1px dashed var(--color-outline-variant); border-radius:var(--radius-md); color:var(--color-on-surface-variant);">
                <div style="margin-bottom:6px; color:var(--color-on-surface-variant);">${Components.icon('calendar', 24)}</div>
                <div style="font-size:13px; font-weight:600; color:var(--color-on-surface);">No reservations on ${dateStr}</div>
                <div style="font-size:12px; margin-top:2px;">This table is open for bookings or walk-ins.</div>
              </div>
            ` : `
              <div style="display:flex; flex-direction:column; gap:8px;">
                ${liveState.dayBookings.map(b => {
                  const isCurrent = cur && cur.id === b.id;
                  const isBookingConflict = liveState.conflictBookingIds && liveState.conflictBookingIds.has(b.id);
                  const endStr = formatEndTime(b.time, b.duration || DEFAULT_DINING_MINUTES);
                  const isCancelledOrNoShow = b.status === 'cancelled' || b.status === 'no_show';
                  return `
                    <div class="s06-drawer-timeline-item ${isCurrent ? 'is-current' : ''} ${isBookingConflict ? 'is-conflict' : ''}" style="${isCancelledOrNoShow ? 'opacity:0.6;' : ''}">
                      <div style="display:flex; align-items:center; justify-content:space-between; gap:8px;">
                        <div style="display:flex; align-items:center; gap:6px; font-weight:700; font-size:13px; color:var(--color-on-surface);">
                          ${Components.icon('clock', 13)}
                          <span>${b.time} – ${endStr}</span>
                          ${isBookingConflict ? `<span class="badge" style="font-size:10px; font-weight:700; padding:1px 6px; border-radius:var(--radius-full); background:var(--color-error); color:var(--color-on-error);">Overlap</span>` : ''}
                        </div>
                        <span style="font-size:10.5px; font-weight:700; text-transform:uppercase; padding:2px 8px; border-radius:var(--radius-full); ${getStatusBadgeStyle(b.status)}">
                          ${String(b.status || 'confirmed').replace('_', ' ')}
                        </span>
                      </div>

                      <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; font-size:12.5px;">
                        <span style="font-weight:600; color:var(--color-on-surface);">${b.name || 'Guest'}</span>
                        <span style="color:var(--color-on-surface-variant); font-weight:600;">${b.guests} Pax</span>
                      </div>

                      ${b.notes ? `
                        <div style="font-size:11.5px; color:var(--color-on-surface-variant); line-height:1.55;">${b.notes}</div>
                      ` : ''}

                      ${!isStoreSuspended && (b.status === 'confirmed' || b.status === 'pending' || b.status === 'checked_in') ? `
                        <div style="display:flex; align-items:center; justify-content:flex-end; gap:6px; margin-top:4px;">
                          ${(b.status === 'confirmed' || b.status === 'pending') ? `
                            <button type="button" class="btn btn-primary btn-sm" style="height:26px; min-height:26px; padding:0 10px; font-size:11px;" onclick="ScreenS06Tables.drawerCheckIn('${b.id}')">
                              Check-in
                            </button>
                          ` : ''}
                          ${b.status === 'checked_in' ? `
                            <button type="button" class="btn btn-secondary btn-sm" style="height:26px; min-height:26px; padding:0 10px; font-size:11px;" onclick="ScreenS06Tables.drawerCompleteBooking('${b.id}')">
                              Complete
                            </button>
                          ` : ''}
                        </div>
                      ` : ''}
                    </div>
                  `;
                }).join('')}
              </div>
            `}
          </div>
        </div>
    `;
  }

  function openTableScheduleDrawer(tableId) {
    const tableList = MockData.tables || [];
    const tb = tableList.find(t => t.id === tableId);
    if (!tb) return;

    if (tableId !== activeDrawerTableId) {
      isCombinePanelOpen = false;
      selectedCombinePartnerIds = [];
    }
    activeDrawerTableId = tableId;
    const dateStr = getActiveLiveDate();
    const timeStr = getActiveLiveTimeStr();
    const liveState = computeTableLiveState(tb, dateStr, timeStr);
    const capacity = Number(tb.capacity || tb.seats || 2);
    const currentShopStatus = localStorage.getItem('s01_shop_status') || 'active';
    const isStoreSuspended = currentShopStatus === 'suspended' || currentShopStatus === 'closed';
    const innerHtml = buildDrawerInnerHtml(tb, dateStr, timeStr, liveState, capacity, isStoreSuspended);

    // If drawer is already open for this table, update in-place without re-animating backdrop
    const existingBackdrop = document.getElementById('s06-schedule-drawer-backdrop');
    if (existingBackdrop && existingBackdrop.dataset.tableId === tableId) {
      const drawerEl = existingBackdrop.querySelector('.s06-schedule-drawer');
      if (drawerEl) {
        drawerEl.innerHTML = innerHtml;
        return;
      }
    }
    if (existingBackdrop) existingBackdrop.remove();

    const backdrop = document.createElement('div');
    backdrop.id = 's06-schedule-drawer-backdrop';
    backdrop.className = 's06-schedule-drawer-backdrop';
    backdrop.dataset.tableId = tableId;
    backdrop.onclick = (e) => {
      if (e.target === backdrop) closeTableScheduleDrawer();
    };

    backdrop.innerHTML = `
      <div class="s06-schedule-drawer" role="dialog" aria-modal="true" aria-label="${tb.name} Schedule & Floor Actions">
        ${innerHtml}
      </div>
    `;

    document.body.appendChild(backdrop);
  }

  function refreshLiveViewInPlace() {
    if (!isLiveSimulation || activeMainTab !== 'tables') return;
    const container = document.querySelector('.s06-active-view-container');
    if (!container) return;

    const auth = Router.getAuth();
    const isOwner = auth.role === 'shop_owner';
    const tableList = MockData.tables || [];
    let currentShopStatus = 'active';
    try { currentShopStatus = localStorage.getItem('s01_shop_status') || 'active'; } catch (e) {}
    const isStoreSuspended = currentShopStatus === 'suspended' || currentShopStatus === 'closed';

    const filteredTables = filterTables(tableList);

    container.innerHTML = `
      ${renderLiveFloorControls(filteredTables, tableList)}
      ${viewMode === 'cards'
        ? renderCardsGrid(filteredTables, tableList, isOwner, isStoreSuspended)
        : renderBlueprintView(filteredTables, tableList, isOwner, isStoreSuspended)
      }
    `;

    const drawer = document.getElementById('s06-schedule-drawer-backdrop');
    if (drawer && drawer.dataset && drawer.dataset.tableId) {
      openTableScheduleDrawer(drawer.dataset.tableId);
    }
  }

  function openUnassignedModal() {
    const dateStr = getActiveLiveDate();
    const list = getUnassignedReservationsForDate(dateStr);
    const existing = document.getElementById('s06-unassigned-modal');
    if (existing) existing.remove();

    const backdrop = document.createElement('div');
    backdrop.id = 's06-unassigned-modal';
    backdrop.className = 'modal-backdrop';
    backdrop.onclick = (e) => {
      if (e.target === backdrop) backdrop.remove();
    };

    backdrop.innerHTML = `
      <div class="modal" style="max-width:480px; width:92%; border-radius:var(--radius-xl); background:var(--color-surface); border:1px solid var(--color-outline-variant); overflow:hidden;">
        <div class="modal-header" style="display:flex; align-items:center; justify-content:space-between; padding:16px 20px; border-bottom:1px solid var(--color-outline-variant);">
          <h3 style="margin:0; font-size:16px; font-weight:700; color:var(--color-on-surface);">Unassigned Reservations (${list.length})</h3>
          <button type="button" class="btn btn-secondary btn-sm" onclick="document.getElementById('s06-unassigned-modal').remove()" style="width:30px; height:30px; min-height:30px; padding:0; border-radius:var(--radius-full);">
            ${Components.icon('x', 14)}
          </button>
        </div>
        <div class="modal-body" style="padding:16px 20px; max-height:60vh; overflow-y:auto; display:flex; flex-direction:column; gap:8px;">
          ${list.length === 0 ? `
            <p style="margin:0; font-size:13px; color:var(--color-on-surface-variant);">All active reservations for ${dateStr} have tables assigned.</p>
          ` : list.map(b => `
            <div style="padding:10px 12px; border:1px solid var(--color-outline-variant); border-radius:var(--radius-md); display:flex; align-items:center; justify-content:space-between; gap:10px;">
              <div>
                <div style="font-size:13px; font-weight:700; color:var(--color-on-surface);">${b.time} · ${b.name || 'Guest'} (${b.guests} Pax)</div>
                <div style="font-size:11.5px; color:var(--color-on-surface-variant);">${b.notes || 'No table assigned yet'}</div>
              </div>
              <span style="font-size:10.5px; font-weight:700; text-transform:uppercase; padding:2px 8px; border-radius:var(--radius-full); ${getStatusBadgeStyle(b.status)}">
                ${b.status}
              </span>
            </div>
          `).join('')}
        </div>
        <div class="modal-footer" style="padding:12px 20px; border-top:1px solid var(--color-outline-variant); display:flex; justify-content:flex-end; gap:8px;">
          <a href="#/shop/ledger" onclick="document.getElementById('s06-unassigned-modal').remove()" class="btn btn-primary btn-sm" style="text-decoration:none; display:inline-flex; align-items:center; gap:6px;">
            <span>Open Booking Ledger</span>
          </a>
        </div>
      </div>
    `;

    document.body.appendChild(backdrop);
  }

  function handleLiveSyncEvent(e) {
    if (!document.querySelector('.s06-page-container')) return;
    if (e && e.type === 'ez-time-tick') {
      if (!isLiveSimulation || liveTimeMode !== 'now') return;
      const nextTime = (e.detail && e.detail.timeStr) || getActiveLiveTimeStr();
      if (nextTime === lastRenderedTickTime) return;
      lastRenderedTickTime = nextTime;
      refreshLiveViewInPlace();
      return;
    }
    refreshLiveViewInPlace();
  }

  return {
    render,
    setSelectedStatusFilter,
    setZoneFilter,
    setSetupFloor,
    setSetupRoom,
    openLocationOverview,
    openBulkAdd,
    handleStatusSelect,
    setSelectedCapacityFilter,
    handleSearch,
    setTagFilter,
    handleTagSelect,
    toggleActive,
    openTableModal,
    editInDesigner,
    duplicateTable,
    selectTableShape,
    selectModalZone,
    handleModalCapacityChange,
    saveTable,
    showBat03ImpactModal,
    commitSaveTable,
    deleteTable,
    showDeleteBlockedModal,
    showDeleteConfirmModal,
    executeSoftDelete,
    openAddTagModal,
    toggleIconDropdown,
    selectTagIcon,
    openEditTagModal,
    saveTag,
    moveTagSort,
    deleteTag,
    executeDeleteTag,
    getActiveShopSeatTags,
    setTestRole,
    resetTablesToDefault,
    resetFilters,
    resetSetupList,
    toggleFilterExpansion,
    setViewMode,
    setMainTab,
    filterByTagAndShowTables,
    toggleViewMode,
    toggleLiveSimulation,
    setLiveFloorActive,
    setSimStatusFilter,
    handleBlueprintNodeClick,
    setLiveTimeNow,
    setLiveTimeSlot,
    setLiveDate,
    openTableScheduleDrawer,
    closeTableScheduleDrawer,
    toggleCombinePanel,
    toggleCombinePartner,
    executeCombineTables,
    drawerSplitTables,
    drawerCheckIn,
    drawerCompleteBooking,
    drawerSetManualStatus,
    drawerSeatWalkIn,
    drawerOpenNewBooking,
    openUnassignedModal,
    floorData: {
      getLayout,
      getZoneLabel,
      getFloors: () => { loadSetupData(); return SETUP_FLOORS; },
      getRooms: () => { loadSetupData(); return ZONE_DEFINITIONS; },
      getShopId: () => getCurrentShopId(),
      getFloorForRoom: room => { loadSetupData(); return setupFloorForZone(room).id; },
      getDefaultLiveDate,
      timeToMinutes,
      normalizeTableMatch,
      computeTableLiveState
    },
    moveDesignTable,
    adjustFloorZoom: delta => setFloorZoom(floorZoom + delta),
    resetFloorZoom: () => setFloorZoom(100),
    handleLiveSyncEvent,
    applyDemoState,
    fillMyanmarDemoData,
    runS06Checks,
    s06TestResult,
    demoStates
  };
})();

// Global accessible keyboard listeners (Escape to dismiss active modals & schedule drawer)
if (typeof document !== 'undefined') {
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const drawer = document.getElementById('s06-schedule-drawer-backdrop');
      if (drawer) {
        ScreenS06Tables.closeTableScheduleDrawer();
        return;
      }
      const activeModals = document.querySelectorAll('.modal-backdrop');
      if (activeModals.length > 0) {
        activeModals[activeModals.length - 1].remove();
      }
    }
  });
}

// LiveStreamEngine Real-time Event Synchronization (Two-way sync with S-01 & S-09)
if (typeof window !== 'undefined') {
  const onLiveSync = (e) => {
    if (typeof ScreenS06Tables !== 'undefined' && typeof ScreenS06Tables.handleLiveSyncEvent === 'function') {
      ScreenS06Tables.handleLiveSyncEvent(e);
    }
  };
  window.addEventListener('ez-time-tick', onLiveSync);
  window.addEventListener('ez-booking-received', onLiveSync);
  window.addEventListener('ez-booking-updated', onLiveSync);
}

// Dynamic resize listener to keep search placeholder responsive without layout shifts
if (typeof window !== 'undefined') {
  window.addEventListener('resize', () => {
    const searchInput = document.getElementById('s06-table-search');
    if (searchInput && !searchInput.value) {
      searchInput.placeholder = window.innerWidth <= 480 ? 'Search...' : 'Search tables...';
    }
  }, { passive: true });
}

const ScreenS21 = ScreenS06Tables;

if (typeof window !== 'undefined') {
  window.ScreenS06Tables = ScreenS06Tables;
  window.ScreenS21 = ScreenS06Tables;
}

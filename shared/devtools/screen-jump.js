/* ============================================================
   EzBookNow Screen Jump — devtools/screen-jump.js
   Modern SaaS / Prototype Tool Screen Jump DevTool.
   Features:
   - Search bar positioned at the top of drawer controls
   - Real-time auto-detected UI/UX Variant segmented tab control
   - Drawer-only instant variant filtering (commits on screen click)
   - Real-time match counter & package filter chips
   - Compact screen rows with crisp monospace IDs and active highlights
   - Standalone & embedded iframe support with instant Hub return
   ============================================================ */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.ScreenJump = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const CATALOG = (typeof ScreenCatalog !== 'undefined') ? ScreenCatalog : null;
  const archivePackageFilters = globalThis.ScreenJumpProfile?.packageFilters;
  const packageFilters = archivePackageFilters || [['Pkg1', 'Pkg1'], ['Pkg1の後', 'Pkg1の後']];

  let config = { app: 'user', basePath: '' };
  let activeAppFilter = 'All';
  let userSelectedAppFilter = 'All';
  let activePkgFilter = 'All';
  let currentAppVariant = 'yoyaku';
  let drawerSelectedVariant = 'yoyaku';

  const VARIANT_THEMES = {
    default: {
      name: 'Kinetic Glass',
      accent: '#aaf457',
      accentText: '#0F1142',
      badgeBg: 'linear-gradient(135deg, #0b0f19 0%, #1e1b4b 100%)',
      badgeRing: '#6366f1',
      badgeHoverRing: '#818cf8',
      headerBg: 'linear-gradient(135deg, #0b0f19 0%, #171c38 100%)',
      headerBorder: '#aaf457',
      pillBg: '#fef08a',
      pillColor: '#854d0e',
      pillBorder: '#fde047'
    },
    saasadmin: {
      name: 'SaaS Admin',
      accent: '#3b82f6',
      accentText: '#ffffff',
      badgeBg: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
      badgeRing: '#3b82f6',
      badgeHoverRing: '#60a5fa',
      headerBg: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
      headerBorder: '#3b82f6',
      pillBg: '#dbeafe',
      pillColor: '#1e40af',
      pillBorder: '#bfdbfe'
    },
    reserve: {
      name: 'Shop Reserve',
      accent: '#10b981',
      accentText: '#ffffff',
      badgeBg: 'linear-gradient(135deg, #042f2e 0%, #0F4C5C 100%)',
      badgeRing: '#10b981',
      badgeHoverRing: '#34d399',
      headerBg: 'linear-gradient(135deg, #042f2e 0%, #0F4C5C 100%)',
      headerBorder: '#10b981',
      pillBg: '#d1fae5',
      pillColor: '#065f46',
      pillBorder: '#a7f3d0'
    },
    yoyaku: {
      name: 'Yoyaku',
      accent: '#9B1C25',
      accentText: '#ffffff',
      badgeBg: 'linear-gradient(135deg, #241A18 0%, #3D2B28 100%)',
      badgeRing: 'rgba(155, 28, 37, 0.45)',
      badgeHoverRing: '#9B1C25',
      headerBg: 'linear-gradient(135deg, #241A18 0%, #3D2B28 100%)',
      headerBorder: '#9B1C25',
      pillBg: '#F2B84B',
      pillColor: '#241A18',
      pillBorder: '#D49A2B'
    },
    modern: {
      name: 'Modern',
      accent: '#00d4ff',
      accentText: '#0b0d14',
      badgeBg: 'linear-gradient(135deg, #0b0d14 0%, #131622 100%)',
      badgeRing: '#00d4ff',
      badgeHoverRing: '#38bdf8',
      headerBg: 'linear-gradient(135deg, #0b0d14 0%, #131622 100%)',
      headerBorder: '#00d4ff',
      pillBg: '#002b3d',
      pillColor: '#00d4ff',
      pillBorder: '#00d4ff'
    },
    deluxe: {
      name: 'Deluxe',
      accent: '#FF5252',
      accentText: '#FFFFFF',
      badgeBg: 'linear-gradient(135deg, #1F1610 0%, #3D1A16 100%)',
      badgeRing: '#FF5252',
      badgeHoverRing: '#FF7676',
      headerBg: 'linear-gradient(135deg, #1F1610 0%, #3D1A16 100%)',
      headerBorder: '#FF5252',
      pillBg: '#FFE5E5',
      pillColor: '#C92A2A',
      pillBorder: '#FFC9C9'
    },
    premier: {
      name: 'Premier',
      accent: '#E8590C',
      accentText: '#FFFFFF',
      badgeBg: 'linear-gradient(135deg, #0D0F12 0%, #20150E 100%)',
      badgeRing: '#E8590C',
      badgeHoverRing: '#F97316',
      headerBg: 'linear-gradient(135deg, #0D0F12 0%, #20150E 100%)',
      headerBorder: '#E8590C',
      pillBg: '#FFEDD5',
      pillColor: '#9A3412',
      pillBorder: '#FED7AA'
    },
    concept: {
      name: 'Concept',
      accent: '#D97706',
      accentText: '#FFFFFF',
      badgeBg: 'linear-gradient(135deg, #1C120C 0%, #2D1F17 100%)',
      badgeRing: '#D97706',
      badgeHoverRing: '#F59E0B',
      headerBg: 'linear-gradient(135deg, #1C120C 0%, #2D1F17 100%)',
      headerBorder: '#D97706',
      pillBg: '#FEF3C7',
      pillColor: '#92400E',
      pillBorder: '#FDE68A'
    },
    experience: {
      name: 'Experience',
      accent: '#F97316',
      accentText: '#FFFFFF',
      badgeBg: 'linear-gradient(135deg, #1C1917 0%, #292524 100%)',
      badgeRing: '#F97316',
      badgeHoverRing: '#FB923C',
      headerBg: 'linear-gradient(135deg, #1C1917 0%, #292524 100%)',
      headerBorder: '#F97316',
      pillBg: '#FFEDD5',
      pillColor: '#9A3412',
      pillBorder: '#FED7AA'
    },
    nextgen: {
      name: 'NextGen',
      accent: '#EA580C',
      accentText: '#FFFFFF',
      badgeBg: 'linear-gradient(135deg, #0F172A 0%, #1E293B 100%)',
      badgeRing: '#EA580C',
      badgeHoverRing: '#F97316',
      headerBg: 'linear-gradient(135deg, #0F172A 0%, #1E293B 100%)',
      headerBorder: '#EA580C',
      pillBg: '#FFEDD5',
      pillColor: '#C2410C',
      pillBorder: '#FED7AA'
    },
    'reserve-fresh': {
      name: 'Fresh Glass',
      accent: '#2fa866',
      accentText: '#ffffff',
      badgeBg: 'linear-gradient(135deg, #0d1712 0%, #1b2a22 100%)',
      badgeRing: '#2fa866',
      badgeHoverRing: '#4ade80',
      headerBg: 'linear-gradient(135deg, #0d1712 0%, #14291e 100%)',
      headerBorder: '#2fa866',
      pillBg: '#d8efe3',
      pillColor: '#14291e',
      pillBorder: '#d3d8d6'
    },
    redesign: {
      name: 'Neon Bites',
      accent: '#ff4d4f',
      accentText: '#ffffff',
      badgeBg: 'linear-gradient(135deg, #1f0b10 0%, #3b141e 100%)',
      badgeRing: '#ff4d4f',
      badgeHoverRing: '#ff7875',
      headerBg: 'linear-gradient(135deg, #1f0b10 0%, #3b141e 100%)',
      headerBorder: '#ff4d4f',
      pillBg: '#ffe4e6',
      pillColor: '#e11d48',
      pillBorder: '#fecdd3'
    },
    reservehub: {
      name: 'ReserveHub',
      accent: '#d4a373',
      accentText: '#1f0b10',
      badgeBg: 'linear-gradient(135deg, #1f0b10 0%, #3a1c22 100%)',
      badgeRing: '#d4a373',
      badgeHoverRing: '#e6ba8e',
      headerBg: 'linear-gradient(135deg, #1f0b10 0%, #3a1c22 100%)',
      headerBorder: '#d4a373',
      pillBg: '#fef3c7',
      pillColor: '#92400e',
      pillBorder: '#fde68a'
    }
  };

  function getTheme(variantId) {
    return VARIANT_THEMES[variantId] || VARIANT_THEMES.default;
  }

  /* ---------- helpers ---------- */

  function currentHash() {
    return window.location.hash || '';
  }

  function currentPath() {
    let path = currentHash().replace(/^#/, '').split('?')[0];
    const pathname = window.location.pathname || '';
    if (currentAppVariant === 'yoyaku') path = path.replace(/^\/(?:user-yoyaku|user)(?=\/)/, '');
    return path || (currentAppVariant === 'yoyaku' && pathname.startsWith('/s/') ? pathname : '/');
  }

  function getInitialDrawerVariant() {
    const variant = CATALOG.getPickerVariants().find(v => v.id === currentAppVariant);
    if (variant && (config.app !== 'user' || CATALOG.isUserPickerVariant(variant.id))) return variant.id;
    return 'yoyaku';
  }

  function findCurrentScreen() {
    if (!CATALOG) return null;

    // ── Priority 0: Modal DOM presence (before any hash/path checks)
    // S-09-B and S-09-A modals open as overlays on top of /shop/ledger.
    // Detect them by DOM element presence so the active highlight and badge are correct.
    if (document.getElementById('s09b-new-booking-modal') || document.getElementById('s09b-new-booking-modal') || document.getElementById('s09b-modal-shell') || document.getElementById('s09b-screen')) {
      const s09b = CATALOG.findByPath('/shop/new-booking', currentAppVariant) || CATALOG.findByPath('/shop/new-booking');
      if (s09b) return s09b;
    }
    if (document.getElementById('s09a-detail-modal')) {
      const s09a = CATALOG.findByPath('/shop/booking/RES-2026-001', currentAppVariant) || CATALOG.findByPath('/shop/booking/RES-2026-001');
      if (s09a) return s09a;
    }
    if (document.getElementById('s02a-password-reset-screen')) {
      const s02a = CATALOG.findByPath('/reset-password', currentAppVariant) || CATALOG.findByPath('/reset-password');
      if (s02a) return s02a;
    }

    let path = currentPath();
    if (!path.startsWith('/')) path = '/' + path;

    if (config.app === 'user' && currentAppVariant === 'reservehub') {
      const exactMatch = CATALOG.findByPath(path, currentAppVariant);
      if (exactMatch) return exactMatch;
    }
    if (config.app === 'user' && currentAppVariant === 'reserve-fresh') {
      const match = CATALOG.matchReserveScreen(path);
      return CATALOG.allScreens(currentAppVariant).find(screen => screen.id === match?.id) || null;
    }

    // Direct alias check for S-02-A (/reset-password, /shop/reset-password, /shop/password-reset, /shop/s02a)
    if (path === '/shop/reset-password' || path === '/reset-password' || path === '/shop/password-reset' || path === '/shop/s02a') {
      const s02a = CATALOG.findByPath('/reset-password', currentAppVariant) || CATALOG.findByPath('/reset-password');
      if (s02a) return s02a;
    }

    // Check direct match
    let direct = CATALOG.findByPath(path, currentAppVariant) || CATALOG.findByPath(path);
    if (direct) return direct;

    // Check with app prefix if omitted
    if (config.app === 'admin' && !path.startsWith('/admin')) {
      direct = CATALOG.findByPath('/admin' + path, currentAppVariant) || CATALOG.findByPath('/admin' + path);
      if (direct) return direct;
    }
    if (config.app === 'user' && !path.startsWith('/user')) {
      direct = CATALOG.findByPath('/user' + path, currentAppVariant) || CATALOG.findByPath('/user' + path);
      if (direct) return direct;
    }
    if (config.app === 'shop' && !path.startsWith('/shop')) {
      direct = CATALOG.findByPath('/shop' + path, currentAppVariant) || CATALOG.findByPath('/shop' + path);
      if (direct) return direct;
    }

    // Friendly route aliases for standalone variants
    if (currentAppVariant === 'yoyaku') {
      if (path.includes('/complete')) return CATALOG.findByPath('/s/gilded-fork/complete', currentAppVariant);
      if (path.includes('/confirm')) return CATALOG.findByPath('/s/gilded-fork/confirm', currentAppVariant);
      if (path.includes('/book')) return CATALOG.findByPath('/s/gilded-fork/book', currentAppVariant);
      if (path.includes('/info')) return CATALOG.findByPath('/s/gilded-fork/info', currentAppVariant);
      if (path.startsWith('/s/')) return CATALOG.findByPath('/s/gilded-fork', currentAppVariant);
      if (path.startsWith('/reservations')) return CATALOG.findByPath('/reservations/RSV-2026-001', currentAppVariant);
      if (path.startsWith('/lookup')) return CATALOG.findByPath('/login', currentAppVariant);
      if (path.startsWith('/otp')) return CATALOG.findByPath('/otp', currentAppVariant);
    }
    if (currentAppVariant === 'deluxe') {
      if (path.includes('restaurant')) return CATALOG.findByPath('/user/shop/r1', currentAppVariant);
      if (path.includes('search')) return CATALOG.findByPath('/user/search', currentAppVariant);
      if (path.includes('booking') || path.includes('mypage')) return CATALOG.findByPath('/user/mypage', currentAppVariant);
      return CATALOG.findByPath('/user/home', currentAppVariant);
    }
    if (currentAppVariant === 'premier') {
      return CATALOG.findByPath('/user/home', currentAppVariant);
    }
    if (currentAppVariant === 'concept') {
      if (path.includes('detail') || path.includes('shop')) return CATALOG.findByPath('/user/shop/r1', currentAppVariant);
      if (path.includes('booking')) return CATALOG.findByPath('/user/booking-input/r1', currentAppVariant);
      return CATALOG.findByPath('/user/home', currentAppVariant);
    }
    if (currentAppVariant === 'experience') {
      if (path.includes('2') || path.includes('detail') || path.includes('shop')) return CATALOG.findByPath('/user/shop/r1', currentAppVariant);
      if (path.includes('3') || path.includes('booking')) return CATALOG.findByPath('/user/booking-input/r1', currentAppVariant);
      return CATALOG.findByPath('/user/home', currentAppVariant);
    }
    if (currentAppVariant === 'nextgen') {
      if (path.includes('discover')) return CATALOG.findByPath('/user/home', currentAppVariant);
      if (path.includes('search')) return CATALOG.findByPath('/user/search', currentAppVariant);
      if (path.includes('restaurant')) return CATALOG.findByPath('/user/shop/r1', currentAppVariant);
      if (path.includes('checkout')) return CATALOG.findByPath('/user/booking-input/r1', currentAppVariant);
      if (path.includes('confirmation')) return CATALOG.findByPath('/user/booking-complete', currentAppVariant);
      if (path.includes('bookings') || path.includes('mypage')) return CATALOG.findByPath('/user/mypage', currentAppVariant);
      if (path.includes('booking/')) return CATALOG.findByPath('/user/booking/RES-2026-001', currentAppVariant);
      if (path.includes('waitlist')) return CATALOG.findByPath('/user/waitlist', currentAppVariant);
      if (path.includes('profile') || path.includes('account')) return CATALOG.findByPath('/user/account-settings', currentAppVariant);
      if (path.includes('auth') || path.includes('login')) return CATALOG.findByPath('/user/login', currentAppVariant);
      if (path.includes('notifications')) return CATALOG.findByPath('/user/notifications', currentAppVariant);
    }
    if (currentAppVariant === 'redesign') {
      if (path.includes('restaurant')) return CATALOG.findByPath('/user/shop/r1', currentAppVariant);
      return CATALOG.findByPath('/user/home', currentAppVariant);
    }
    if (currentAppVariant === 'reservehub') {
      if (path === '/' || path.includes('U-12')) return CATALOG.findByPath('/', currentAppVariant);
      if (path.includes('confirm') || path.includes('U-03') || path.includes('U06')) return CATALOG.findByPath('/s/gilded-fork/confirm', currentAppVariant);
      if (path.includes('complete') || path.includes('U-04') || path.includes('U07')) return CATALOG.findByPath('/s/gilded-fork/complete', currentAppVariant);
      if (path.includes('book') || path.includes('U-02') || path.includes('U05')) return CATALOG.findByPath('/s/gilded-fork/book', currentAppVariant);
      if (path.includes('info') || path.includes('U-05') || path.includes('U03')) return CATALOG.findByPath('/s/gilded-fork/info', currentAppVariant);
      if (path.includes('login') || path.includes('U-06') || path.includes('U10')) return CATALOG.findByPath('/login', currentAppVariant);
      if (path.includes('register') || path.includes('U-07') || path.includes('U11')) return CATALOG.findByPath('/register', currentAppVariant);
      if (path.includes('forgot-password') || path.includes('reset') || path.includes('U-08') || path.includes('U12')) return CATALOG.findByPath('/forgot-password', currentAppVariant);
      if (path.includes('mypage') || path.includes('U-09') || path.includes('U08')) return CATALOG.findByPath('/mypage', currentAppVariant);
      if (path.includes('reservations') || path.includes('U-10') || path.includes('U09')) return CATALOG.findByPath('/reservations/RSV-2026-001', currentAppVariant);
      if (path.includes('settings') || path.includes('U-11') || path.includes('U20')) return CATALOG.findByPath('/settings', currentAppVariant);
      if (path.includes('notifications') || path.includes('U-14')) return CATALOG.findByPath('/notifications', currentAppVariant);
      if (path.includes('search') || path.includes('U-52') || path.includes('U02')) return CATALOG.findByPath('/search', currentAppVariant);
      return CATALOG.findByPath('/s/gilded-fork', currentAppVariant);
    }
    for (const s of CATALOG.allScreens(currentAppVariant)) {
      const pattern = s.path.replace(/:[^/]+/g, '[^/]+');
      const re = new RegExp('^' + pattern.replace(/\//g, '\\/') + '$');
      if (re.test(path) || (config.app && re.test('/' + config.app + path))) return s;
    }
    for (const s of CATALOG.allScreens()) {
      const pattern = s.path.replace(/:[^/]+/g, '[^/]+');
      const re = new RegExp('^' + pattern.replace(/\//g, '\\/') + '$');
      if (re.test(path) || (config.app && re.test('/' + config.app + path))) return s;
    }
    return null;
  }

  function getPkgBadgeStyle(pkg) {
    if (pkg === 'Pkg1') return 'background:var(--color-info-subtle, rgba(3,105,161,0.12)); color:var(--color-info, #0369a1); border:1px solid var(--color-info-border, rgba(3,105,161,0.25));';
    if (pkg === 'Pkg1の後' || pkg === 'Post-Pkg1') return 'background:var(--color-purple-subtle, rgba(126,34,206,0.12)); color:var(--color-purple, #7e22ce); border:1px solid var(--color-purple-border, rgba(126,34,206,0.25));';
    if (pkg === 'Pkg2') return 'background:var(--color-success-subtle, rgba(21,128,61,0.12)); color:var(--color-success, #15803d); border:1px solid var(--color-success-border, rgba(21,128,61,0.25));';
    if (pkg === 'Pkg3') return 'background:var(--color-purple-subtle, rgba(126,34,206,0.12)); color:var(--color-purple, #7e22ce); border:1px solid var(--color-purple-border, rgba(126,34,206,0.25));';
    return 'background:var(--color-surface-subtle, rgba(71,85,105,0.08)); color:var(--color-text-muted, #475569); border:1px solid var(--color-border-subtle, rgba(226,232,240,0.8));';
  }

  function getCurrentAppInfo() {
    let currentEntry = 'index.html';
    let rootPrefix = '';

    if (config.app === 'hub') {
      return { currentEntry: 'index.html', rootPrefix: '' };
    }

    try {
      const path = (window.location.pathname || '').replace(/\\/g, '/');
      const isArchived = path.includes('_archive/variants');

      // 1. Calculate rootPrefix strictly by filesystem depth relative to 06_mockup
      if (path.includes('admin-saasadmin/admin')) {
        rootPrefix = '../../../../';
      } else if (path.includes('_archive/variants')) {
        rootPrefix = '../../../';
      } else if (path.includes('_archive/')) {
        rootPrefix = '../../';
      } else if (path.startsWith('/s/')) {
        rootPrefix = '/';
      } else if (
        path.includes('/shop/') || path.includes('/admin/') ||
        path.includes('/user-yoyaku/') ||
        path.endsWith('/shop') || path.endsWith('/admin')
      ) {
        rootPrefix = '../';
      } else {
        // Root index.html or root 06_mockup
        rootPrefix = '';
      }

      // 2. Determine currentEntry for same-entry checks
      if (path.includes('admin-saasadmin/admin')) {
        currentEntry = isArchived ? '_archive/variants/admin-saasadmin/admin/index.html' : 'admin-saasadmin/admin/index.html';
      } else if (path.includes('admin-modern')) {
        currentEntry = isArchived ? '_archive/variants/admin-modern/index.html' : 'admin-modern/index.html';
      } else if (path.includes('shop-fresh')) {
        currentEntry = isArchived ? '_archive/variants/shop-fresh/index.html' : 'shop-fresh/index.html';
      } else if (path.includes('user-deluxe')) {
        currentEntry = isArchived ? '_archive/variants/user-deluxe/index.html' : 'user-deluxe/index.html';
      } else if (path.includes('user-nextgen')) {
        currentEntry = isArchived ? '_archive/variants/user-nextgen/index.html' : 'user-nextgen/index.html';
      } else if (path.includes('user-redesign')) {
        currentEntry = isArchived ? '_archive/variants/user-redesign/index.html' : 'user-redesign/index.html';
      } else if (path.includes('user-reservehub')) {
        currentEntry = isArchived ? '_archive/variants/user-reservehub/index.html' : 'user-reservehub/index.html';
      } else if (path.includes('/reserve/') || path.endsWith('/reserve') || path.includes('reserve/index.html')) {
        currentEntry = isArchived ? '_archive/variants/reserve/index.html' : 'reserve/index.html';
      } else if (path.includes('logo-concepts')) {
        currentEntry = '_archive/logo-concepts/index.html';
      } else if (path.includes('/admin/') || path.endsWith('/admin') || path.includes('admin/index.html')) {
        currentEntry = 'admin/index.html';
      } else if (path.includes('/shop/') || path.endsWith('/shop') || path.includes('shop/index.html')) {
        currentEntry = 'shop/index.html';
      } else if (isArchived && (path.includes('/user/') || path.endsWith('/user') || path.includes('user/index.html'))) {
        currentEntry = '_archive/variants/user/index.html';
      } else if (path.includes('user-yoyaku') || path.startsWith('/s/')) {
        currentEntry = 'user-yoyaku/index.html';
      } else {
        currentEntry = 'index.html';
      }
    } catch(e) {}

    return { currentEntry, rootPrefix };
  }

  function repoRootPrefix() {
    return getCurrentAppInfo().rootPrefix;
  }

  /* ---------- drawer UI ---------- */

  function toggleDrawer() {
    const drawer = document.getElementById('screen-jump-drawer');
    const overlay = document.getElementById('screen-jump-overlay');
    if (drawer && overlay) {
      const isOpen = drawer.classList.contains('open');
      if (!isOpen) {
        // Reset drawer selection to the current active app variant
        drawerSelectedVariant = getInitialDrawerVariant();
        const input = document.getElementById('screen-search-input');
        if (input) input.value = '';

        // Retain the user's manual selection across open/close (defaults to 'All')
        activeAppFilter = userSelectedAppFilter;
        setAppFilterUI(userSelectedAppFilter);

        activePkgFilter = 'All';
        setPkgFilterUI('All');
        renderVariantSelector();
        renderDrawerItems();
        filterScreens('');

        setTimeout(() => {
          const searchInput = document.getElementById('screen-search-input');
          if (searchInput) searchInput.focus();
        }, 80);
      }
      drawer.classList.toggle('open');
      overlay.classList.toggle('open');
    }
  }

  function toggleVariantDropdown(e) {
    if (e) e.stopPropagation();
    const wrap = document.getElementById('sj-variant-dropdown-wrap');
    if (wrap) {
      wrap.classList.toggle('open');
    }
  }

  function closeVariantDropdown() {
    const wrap = document.getElementById('sj-variant-dropdown-wrap');
    if (wrap) {
      wrap.classList.remove('open');
    }
  }

  function selectVariant(variantId, preferredApp) {
    const variant = CATALOG?.getPickerVariants().find(v => v.id === variantId);
    if (!variant) return;

    const current = findCurrentScreen();
    const targetApp = variant.apps.find(app => app === preferredApp || (!preferredApp && app === config.app)) || variant.apps[0];
    const targetScreens = CATALOG.allScreens(variant.id, true).filter(screen => screen.app === targetApp);
    const landingId = { user: 'U-01', shop: 'S-01', admin: 'AD-01' }[targetApp];
    const target = targetScreens.find(screen => current?.app === targetApp && screen.id === current.id)
      || targetScreens.find(screen => screen.id === landingId)
      || targetScreens[0];
    if (!target) return;

    drawerSelectedVariant = variant.id;
    closeVariantDropdown();
    jumpTo(target.id, target.path, target.app);
  }

  function setVariant(variantId) {
    selectVariant(variantId);
  }

  function renderAppBadgesHtml(apps) {
    if (!Array.isArray(apps) || apps.length === 0) return '';
    return apps.map(a => {
      const appKey = (a || '').toLowerCase();
      const label = appKey.toUpperCase();
      return `<span class="sj-var-app-badge ${appKey}">${label}</span>`;
    }).join('');
  }

  function renderVariantSelector() {
    const trigger = document.getElementById('sj-dropdown-trigger');
    const menu = document.getElementById('sj-dropdown-menu');
    if (!trigger || !menu || !CATALOG) return;

    const variants = CATALOG.getPickerVariants();
    const activeVar = variants.find(v => v.id === drawerSelectedVariant) || variants[0];
    const activeTheme = getTheme(activeVar.id);
    const activeBadgesHtml = renderAppBadgesHtml(activeVar.apps);

    // Update Trigger Bar UI
    trigger.innerHTML = `
      <div style="display:flex;align-items:center;gap:6px;flex:1;overflow:hidden;">
        <span class="sj-var-dot" style="background:${activeTheme.accent};box-shadow:0 0 0 2px ${activeTheme.badgeRing || '#cbd5e1'};"></span>
        <span style="font-weight:700;font-size:12px;color:#0f172a;white-space:nowrap;">${activeVar.name}</span>
        <div class="sj-var-badges-row">${activeBadgesHtml}</div>
        <span style="font-size:11px;color:#64748b;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">— ${activeVar.description || ''}</span>
      </div>
      <svg class="sj-var-chevron" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
        <polyline points="6 9 12 15 18 9"></polyline>
      </svg>
    `;

    // Categorize by target role with User Experiences first
    const userVariants = variants.filter(v => v.apps.includes('user'));
    const shopVariants = variants.filter(v => !v.apps.includes('user') && v.apps.includes('shop'));
    const adminVariants = variants.filter(v => !v.apps.includes('user') && !v.apps.includes('shop') && v.apps.includes('admin'));
    const otherVariants = variants.filter(v => !v.apps.some(app => ['user', 'shop', 'admin'].includes(app)));

    const groups = [
      {
        title: 'USER EXPERIENCES',
        app: 'user',
        icon: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-1.5px;margin-right:4px;"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',
        items: userVariants
      },
      {
        title: 'SHOP MANAGEMENT',
        app: 'shop',
        icon: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-1.5px;margin-right:4px;"><path d="m2 7 4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7"/><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><path d="M15 22v-4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4"/><path d="M2 7h20"/></svg>',
        items: shopVariants
      },
      {
        title: 'ADMIN CONSOLES',
        app: 'admin',
        icon: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-1.5px;margin-right:4px;"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
        items: adminVariants
      }
    ];

    if (otherVariants.length > 0) {
      groups.push({
        title: 'ADDITIONAL CONCEPTS',
        icon: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-1.5px;margin-right:4px;"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',
        items: otherVariants
      });
    }

    let html = '';

    for (const group of groups) {
      if (!group.items || group.items.length === 0) continue;
      html += `
        <div class="sj-menu-group">
          <div class="sj-menu-group-title">
            <span style="display:inline-flex;align-items:center;">${group.icon} ${group.title}</span>
            <span class="sj-menu-group-count">${group.items.length}</span>
          </div>
      `;
      for (const v of group.items) {
        const isSelected = v.id === drawerSelectedVariant;
        const vTheme = getTheme(v.id);
        const vBadgesHtml = renderAppBadgesHtml(v.apps);
        html += `
          <div class="sj-menu-item ${isSelected ? 'selected' : ''}" onclick="ScreenJump.selectVariant('${v.id}', '${group.app || ''}')">
            <span class="sj-item-color-pill" style="background:${vTheme.accent};"></span>
            <div class="sj-item-text-wrap">
              <div class="sj-item-title-row">
                <span class="sj-item-title">${v.name}</span>
                <div class="sj-var-badges-row">${vBadgesHtml}</div>
                ${isSelected ? '<span class="sj-item-active-tag">Active</span>' : ''}
              </div>
              <div class="sj-item-desc">${v.description || v.name}</div>
            </div>
            ${isSelected ? `
              <svg class="sj-item-check" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#22c55e" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="20 6 9 17 4 12"></polyline>
              </svg>
            ` : ''}
          </div>
        `;
      }
      html += `</div>`;
    }

    menu.innerHTML = html;
  }

  function setAppFilter(app) {
    userSelectedAppFilter = app;
    activeAppFilter = app;
    setAppFilterUI(app);
    const input = document.getElementById('screen-search-input');
    filterScreens(input ? input.value : '');
  }

  function setAppFilterUI(app) {
    document.querySelectorAll('.sj-app-chip-btn').forEach(btn => {
      if (btn.dataset.appFilter === app) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });
  }

  function setPkgFilter(pkg) {
    activePkgFilter = pkg;
    setPkgFilterUI(pkg);
    const input = document.getElementById('screen-search-input');
    filterScreens(input ? input.value : '');
  }

  function setPkgFilterUI(pkg) {
    document.querySelectorAll('.sj-chip-btn').forEach(btn => {
      if (btn.dataset.pkg === pkg) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });
  }

  function filterScreens(query) {
    const rawQ = query || '';
    const q = rawQ.toLowerCase().replace(/[^a-z0-9]/g, '');

    // If user is searching, switch to All apps; if cleared, restore user's selected app filter
    if (q) {
      activeAppFilter = 'All';
      setAppFilterUI('All');
    } else {
      activeAppFilter = userSelectedAppFilter;
      setAppFilterUI(userSelectedAppFilter);
    }

    const items = document.querySelectorAll('.sj-item');
    let visibleCount = 0;

    items.forEach(item => {
      const id = item.querySelector('.sj-item-id').textContent.toLowerCase().replace(/[^a-z0-9]/g, '');
      const name = item.querySelector('.sj-item-name').textContent.toLowerCase();
      const itemPkg = item.dataset.pkg;
      const itemApp = item.dataset.app;
      const matchesSearch = !q || id.includes(q) || name.includes(rawQ.toLowerCase());
      const matchesApp = (activeAppFilter === 'All') || (itemApp && itemApp === activeAppFilter);
      const matchesPkg = (activePkgFilter === 'All') ||
        (itemPkg && itemPkg === activePkgFilter) ||
        (!archivePackageFilters && activePkgFilter === 'Pkg1の後' && ['Post-Pkg1', 'Pkg2', 'Pkg3'].includes(itemPkg)) ||
        (archivePackageFilters && activePkgFilter === 'Pkg2' && itemApp === 'user' && ['Pkg1の後', 'Post-Pkg1'].includes(itemPkg));

      const isVisible = matchesSearch && matchesApp && matchesPkg;
      item.style.display = isVisible ? 'flex' : 'none';
      if (isVisible) visibleCount++;
    });

    const body = document.querySelector('.sj-drawer-body');
    if (body) {
      let currentSection = null;
      let currentBadge = null;
      let sectionVisibleCount = 0;
      for (const child of body.children) {
        if (child.classList.contains('sj-section-title')) {
          if (currentSection) {
            currentSection.style.display = sectionVisibleCount > 0 ? 'flex' : 'none';
            if (currentBadge) currentBadge.textContent = sectionVisibleCount;
          }
          currentSection = child;
          currentBadge = child.querySelector('.sj-section-badge');
          sectionVisibleCount = 0;
        } else if (child.classList.contains('sj-item')) {
          if (child.style.display !== 'none') sectionVisibleCount++;
        }
      }
      if (currentSection) {
        currentSection.style.display = sectionVisibleCount > 0 ? 'flex' : 'none';
        if (currentBadge) currentBadge.textContent = sectionVisibleCount;
      }
    }

    const countBadge = document.getElementById('sj-match-count');
    if (countBadge) {
      countBadge.textContent = `${visibleCount} screens`;
    }
  }

  function jumpFirstVisible() {
    const input = document.getElementById('screen-search-input');
    const q = (input ? input.value : '').trim();
    const items = Array.from(document.querySelectorAll('.sj-item')).filter(el => el.style.display !== 'none');
    if (items.length === 0) return;

    // Check exact match first
    const normQ = q.toUpperCase().replace(/[^A-Z0-9]/g, '');
    let target = items.find(el => {
      const idEl = el.querySelector('.sj-item-id');
      const id = idEl ? idEl.textContent.trim().toUpperCase().replace(/[^A-Z0-9]/g, '') : '';
      return id === normQ;
    });

    if (!target) target = items[0];
    if (target) {
      target.click();
    }
  }

  function renderDrawerItems() {
    const body = document.querySelector('.sj-drawer-body');
    if (!body || !CATALOG) return;

    const sections = CATALOG.getJumpSections(drawerSelectedVariant);
    const currentScreen = findCurrentScreen();
    let sectionsHtml = '';
    let officialScreenCount = 0;

    if (sections.length === 0) {
      sectionsHtml = '<div style="padding:32px 16px;text-align:center;color:#94a3b8;font-size:12.5px;">No screens implemented in this variant.</div>';
    } else {
      for (const sec of sections) {
        const officialInSec = sec.screens.filter(s => !s.isExtra && s.app !== 'hub').length;
        officialScreenCount += officialInSec;
        const isExtraSec = sec.screens.every(s => s.isExtra || s.app === 'hub');
        const badgeLabel = isExtraSec ? (sec.app === 'hub' ? 'HUB' : 'EXTRA') : officialInSec;
        const badgeCustomStyle = isExtraSec ? 'background:var(--color-warning-subtle, rgba(180,83,9,0.12)); color:var(--color-warning, #b45309); border:1px solid var(--color-warning-border, rgba(180,83,9,0.25));' : '';
        sectionsHtml += `
          <div class="sj-section-title">
            <span>${sec.section}</span>
            <span class="sj-section-badge" style="${badgeCustomStyle}">${badgeLabel}</span>
          </div>
        `;
        for (const s of sec.screens) {
          const isHub = s.app === 'hub' || s.id === 'HUB-01';
          const screenApp = s.app || sec.app || '';
          const isActive = s.id === currentScreen?.id && s.entry === currentScreen.entry && screenApp === currentScreen.app;
          const badgeStyle = isHub ? 'background:var(--color-warning-subtle, rgba(180,83,9,0.12)); color:var(--color-warning, #b45309); border:1px solid var(--color-warning-border, rgba(180,83,9,0.25));' : (s.pkg ? getPkgBadgeStyle(s.pkg) : 'background:var(--color-surface-subtle, rgba(100,116,139,0.08)); color:var(--color-text-muted, #64748b); border:1px solid var(--color-border-subtle, rgba(226,232,240,0.8));');
          const badgeText = isHub ? 'HUB' : (s.pkg || 'EXTRA');
          sectionsHtml += `
            <div class="sj-item ${drawerSelectedVariant === 'reserve-fresh' ? 'sj-item-reserve' : ''} ${isActive ? 'active' : ''}" id="nav-item-${s.id}" data-app="${screenApp}" data-pkg="${s.pkg || ''}" data-extra="${s.isExtra ? 'true' : 'false'}"
                 onclick="ScreenJump.jumpTo('${s.id}', '${s.path}', '${screenApp}')">
              <span class="sj-item-id ${isActive ? 'active' : ''}">${s.id}</span>
              <span class="sj-item-name">${s.name}</span>
              <span class="sj-item-pkg" style="${badgeStyle}">${badgeText}</span>
            </div>
          `;
        }
      }
    }

    body.innerHTML = sectionsHtml;
    const countBadge = document.getElementById('sj-match-count');
    if (countBadge) {
      countBadge.textContent = `${officialScreenCount} screens`;
    }

    const input = document.getElementById('screen-search-input');
    filterScreens(input ? input.value : '');
  }

  function makeElementDraggable(elmnt) {
    let pos3 = 0, pos4 = 0, isDragged = false;
    elmnt.addEventListener('mousedown', dragMouseDown);
    elmnt.addEventListener('touchstart', dragTouchStart, { passive: false });

    function checkDockPosition(el) {
      const rect = el.getBoundingClientRect();
      const distRight = window.innerWidth - rect.right;
      if (distRight < 35) {
        el.classList.remove('detached');
        el.style.right = "0px";
        el.style.left = "auto";
      } else {
        el.classList.add('detached');
      }
    }

    function dragMouseDown(e) {
      e = e || window.event;
      e.preventDefault();
      isDragged = false;
      pos3 = e.clientX;
      pos4 = e.clientY;
      elmnt.classList.add('dragging');
      document.addEventListener('mouseup', closeDragElement);
      document.addEventListener('mousemove', elementDrag);
    }
    function elementDrag(e) {
      e = e || window.event;
      e.preventDefault();
      const dx = pos3 - e.clientX;
      const dy = pos4 - e.clientY;
      if (Math.abs(dx) > 3 || Math.abs(dy) > 3) isDragged = true;
      pos3 = e.clientX;
      pos4 = e.clientY;
      const rect = elmnt.getBoundingClientRect();
      let newTop = Math.max(0, Math.min(window.innerHeight - rect.height, rect.top - dy));
      let newLeft = Math.max(0, Math.min(window.innerWidth - rect.width, rect.left - dx));
      elmnt.style.top = newTop + "px";
      elmnt.style.left = newLeft + "px";
      elmnt.style.bottom = "auto";
      elmnt.style.right = "auto";
    }
    function closeDragElement() {
      document.removeEventListener('mouseup', closeDragElement);
      document.removeEventListener('mousemove', elementDrag);
      elmnt.classList.remove('dragging');
      checkDockPosition(elmnt);
    }
    function dragTouchStart(e) {
      isDragged = false;
      const touch = e.touches[0];
      pos3 = touch.clientX;
      pos4 = touch.clientY;
      elmnt.classList.add('dragging');
      document.addEventListener('touchend', closeTouchElement);
      document.addEventListener('touchmove', elementTouchMove, { passive: false });
    }
    function elementTouchMove(e) {
      const touch = e.touches[0];
      const dx = pos3 - touch.clientX;
      const dy = pos4 - touch.clientY;
      if (Math.abs(dx) > 3 || Math.abs(dy) > 3) {
        isDragged = true;
        if (e.cancelable) e.preventDefault();
      }
      pos3 = touch.clientX;
      pos4 = touch.clientY;
      const rect = elmnt.getBoundingClientRect();
      let newTop = Math.max(0, Math.min(window.innerHeight - rect.height, rect.top - dy));
      let newLeft = Math.max(0, Math.min(window.innerWidth - rect.width, rect.left - dx));
      elmnt.style.top = newTop + "px";
      elmnt.style.left = newLeft + "px";
      elmnt.style.bottom = "auto";
      elmnt.style.right = "auto";
    }
    function closeTouchElement() {
      document.removeEventListener('touchend', closeTouchElement);
      document.removeEventListener('touchmove', elementTouchMove);
      elmnt.classList.remove('dragging');
      checkDockPosition(elmnt);
    }
    elmnt.addEventListener('click', (e) => {
      if (isDragged) {
        e.stopImmediatePropagation();
        e.preventDefault();
      } else {
        toggleDrawer();
      }
    });
  }

  function injectStyles() {
    if (document.getElementById('screen-jump-style')) return;
    const style = document.createElement('style');
    style.id = 'screen-jump-style';
    style.innerHTML = `
      /* --- Floating Badge (Edge Peek / Hover Reveal / Draggable) --- */
      #screen-id-badge {
        position: fixed; bottom: 16px; right: 0px;
        background: var(--sj-badge-bg, linear-gradient(135deg, #0b0f19 0%, #1e1b4b 100%));
        color: #ffffff; padding: 6px 12px 6px 10px; border-radius: 20px 0 0 20px;
        font-family: var(--font-body, 'Inter', sans-serif); font-size: 11.5px;
        font-weight: 700; letter-spacing: 0.02em; z-index: 999999;
        box-shadow: -2px 4px 16px rgba(15, 23, 42, 0.4), 0 0 0 1px var(--sj-badge-ring, #6366f1);
        backdrop-filter: blur(8px); cursor: pointer; user-select: none;
        touch-action: none; opacity: 0.55;
        transform: translateX(calc(100% - 36px));
        transition: opacity 0.22s cubic-bezier(0.16, 1, 0.3, 1), transform 0.25s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.22s ease, border-radius 0.2s ease;
        display: inline-flex; align-items: center; gap: 6px;
      }
      #screen-id-badge:hover,
      #screen-id-badge.dragging {
        opacity: 1; transform: translateX(0);
        box-shadow: -4px 6px 24px rgba(15, 23, 42, 0.65), 0 0 0 2px var(--sj-badge-hover-ring, #818cf8);
      }
      #screen-id-badge.detached {
        border-radius: 20px; transform: none; opacity: 0.6;
        box-shadow: 0 4px 16px rgba(15, 23, 42, 0.4), 0 0 0 1.5px var(--sj-badge-ring, #6366f1);
      }
      #screen-id-badge.detached:hover,
      #screen-id-badge.detached.dragging {
        opacity: 1; transform: translateY(-2px);
        box-shadow: 0 8px 24px rgba(15, 23, 42, 0.6), 0 0 0 2px var(--sj-badge-hover-ring, #818cf8);
      }
      @media (max-width: 768px) {
        #screen-id-badge { bottom: calc(var(--mobile-nav-height, 56px) + 12px); font-size: 10.5px; padding: 5px 10px 5px 9px; }
      }
      .sj-badge-icon {
        display: flex; align-items: center; justify-content: center; flex-shrink: 0;
      }
      .sj-badge-details {
        display: inline-flex; align-items: center; gap: 5px; white-space: nowrap;
      }
      .sj-variant-pill {
        font-size: 9.5px; font-weight: 700; padding: 1.5px 6px; border-radius: 999px;
        background: var(--sj-pill-bg, #fef08a); color: var(--sj-pill-color, #854d0e); border: 1px solid var(--sj-pill-border, #fde047);
      }
      .sj-pkg-badge {
        font-size: 9.5px; font-weight: 800; padding: 1px 6px; border-radius: 10px; color: #ffffff;
      }
      .sj-pkg-badge.pkg-1 { background: #0284c7; }
      .sj-pkg-badge.pkg-post { background: #7c3aed; }
      .sj-pkg-badge.pkg-2 { background: #16a34a; }
      .sj-pkg-badge.pkg-3 { background: #7c3aed; }
      .sj-jump-label {
        font-size: 9.5px; color: #94a3b8; margin-left: 1px;
      }

      /* --- Drawer Shell --- */
      #screen-jump-drawer {
        position: fixed; top: 0; right: -390px; width: 390px; height: 100vh;
        background: #ffffff; box-shadow: -8px 0 32px rgba(15, 23, 42, 0.14);
        z-index: 9999999; transition: right 0.28s cubic-bezier(0.16, 1, 0.3, 1);
        display: flex; flex-direction: column; font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
        border-left: 1px solid #e2e8f0;
      }
      #screen-jump-drawer.open { right: 0; }
      @media (max-width: 480px) {
        #screen-jump-drawer { width: 100vw; right: -100vw; }
      }
      .screen-jump-overlay {
        position: fixed; top: 0; left: 0; width: 100vw; height: 100vh;
        background: rgba(15, 23, 42, 0.35); z-index: 9999998; display: none; backdrop-filter: blur(2px);
      }
      .screen-jump-overlay.open { display: block; }

      /* --- Drawer Header --- */
      .sj-header {
        padding: 12px 16px; background: var(--sj-header-bg, linear-gradient(135deg, #0b0f19 0%, #171c38 100%));
        border-bottom: 2px solid var(--sj-accent, #aaf457); color: #ffffff;
        display: flex; justify-content: space-between; align-items: center; flex-shrink: 0;
      }
      .sj-header-title {
        font-family: 'Outfit', sans-serif; font-size: 14px; font-weight: 700; margin: 0;
        color: #ffffff; display: flex; align-items: center; gap: 6px; letter-spacing: -0.01em;
      }
      .sj-header-app-tag {
        font-size: 10px; font-weight: 600; padding: 1.5px 6px; border-radius: 4px;
        background: rgba(255, 255, 255, 0.12); color: #cbd5e1; text-transform: uppercase;
      }
      .sj-hub-btn {
        display: inline-flex; align-items: center; gap: 4px; padding: 4px 9px;
        background: rgba(255, 255, 255, 0.1); color: var(--sj-accent, #aaf457); border: 1px solid var(--sj-accent, #aaf457);
        border-radius: 6px; font-size: 11px; font-weight: 700; cursor: pointer;
        transition: all 0.15s ease;
      }
      .sj-hub-btn:hover {
        background: var(--sj-accent, #aaf457); color: var(--sj-accent-text, #0b0f19); transform: translateY(-1px);
      }
      .sj-close-btn {
        border: none; background: none; font-size: 18px; cursor: pointer; color: #94a3b8;
        padding: 2px 6px; line-height: 1; border-radius: 4px; transition: color 0.15s;
      }
      .sj-close-btn:hover { color: #ffffff; }

      /* --- Unified Controls Bar (Top Search, Variant Selector, Chips) --- */
      .sj-controls-bar {
        padding: 10px 14px 8px; border-bottom: 1px solid #e2e8f0; background: #ffffff;
        display: flex; flex-direction: column; gap: 8px; flex-shrink: 0;
      }
      .sj-search-wrap {
        position: relative; width: 100%;
      }
      .sj-search-input {
        width: 100%; height: 32px; padding: 0 75px 0 30px; font-size: 12px;
        border: 1px solid #cbd5e1; border-radius: 6px; outline: none; background: #ffffff;
        color: #0f172a; transition: border-color 0.15s, box-shadow 0.15s;
      }
      .sj-search-input:focus {
        border-color: #6366f1; box-shadow: 0 0 0 2px rgba(99, 102, 241, 0.15);
      }
      .sj-search-icon {
        position: absolute; left: 9px; top: 50%; transform: translateY(-50%);
        color: #94a3b8; pointer-events: none;
      }
      .sj-match-count {
        position: absolute; right: 8px; top: 50%; transform: translateY(-50%);
        font-size: 10px; font-weight: 700; color: #64748b; background: #f1f5f9;
        padding: 2px 6px; border-radius: 4px; pointer-events: none;
      }

      /* --- App Filter Chips --- */
      .sj-app-chips-bar {
        display: flex; gap: 4px;
      }
      .sj-app-chip-btn {
        flex: 1; padding: 4.5px 0; font-size: 10.5px; font-weight: 600; border-radius: 5px;
        border: 1px solid #e2e8f0; background: #f8fafc; color: #475569; cursor: pointer;
        transition: all 0.12s ease; text-align: center;
      }
      .sj-app-chip-btn:hover { background: #f1f5f9; color: #0f172a; }
      .sj-app-chip-btn.active {
        font-weight: 700; color: #ffffff; border-color: transparent;
      }
      .sj-app-chip-btn[data-app-filter="All"].active { background: #0f172a; }
      .sj-app-chip-btn[data-app-filter="user"].active { background: #0284c7; }
      .sj-app-chip-btn[data-app-filter="shop"].active { background: #16a34a; }
      .sj-app-chip-btn[data-app-filter="admin"].active { background: #7c3aed; }

      /* --- Custom Modern SaaS Variant Dropdown Popover --- */
      .sj-custom-dropdown-wrap {
        position: relative; width: 100%; user-select: none;
      }
      .sj-dropdown-trigger {
        display: flex; align-items: center; justify-content: space-between; gap: 8px;
        background: #ffffff; border: 1.5px solid #e2e8f0; border-radius: 8px;
        padding: 6px 10px; cursor: pointer; transition: all 0.18s cubic-bezier(0.16, 1, 0.3, 1);
        box-shadow: 0 1px 2px rgba(15, 23, 42, 0.05);
      }
      .sj-dropdown-trigger:hover {
        border-color: #cbd5e1; background: #f8fafc;
      }
      .sj-custom-dropdown-wrap.open .sj-dropdown-trigger {
        border-color: #6366f1; box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.15); background: #ffffff;
      }
      .sj-var-dot {
        width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0;
      }
      .sj-var-chevron {
        color: #64748b; transition: transform 0.2s cubic-bezier(0.16, 1, 0.3, 1); flex-shrink: 0;
      }
      .sj-custom-dropdown-wrap.open .sj-var-chevron {
        transform: rotate(180deg); color: #6366f1;
      }

      /* Popover Menu Panel */
      .sj-dropdown-menu {
        position: absolute; top: calc(100% + 6px); left: 0; width: 100%; max-height: 290px;
        background: #ffffff; border: 1px solid #e2e8f0; border-radius: 10px;
        box-shadow: 0 16px 36px rgba(15, 23, 42, 0.16), 0 2px 8px rgba(15, 23, 42, 0.06);
        z-index: 10000; overflow-y: auto; padding: 6px;
        opacity: 0; transform: translateY(-8px) scale(0.98); pointer-events: none;
        transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
      }
      .sj-custom-dropdown-wrap.open .sj-dropdown-menu {
        opacity: 1; transform: translateY(0) scale(1); pointer-events: auto;
      }
      .sj-dropdown-menu::-webkit-scrollbar { width: 5px; }
      .sj-dropdown-menu::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 4px; }
      .sj-dropdown-menu::-webkit-scrollbar-thumb:hover { background: #94a3b8; }

      .sj-menu-group {
        margin-bottom: 6px;
      }
      .sj-menu-group:last-child {
        margin-bottom: 0;
      }
      .sj-menu-group-title {
        font-family: 'Outfit', sans-serif; font-size: 10px; font-weight: 800;
        color: #64748b; padding: 6px 8px 3px; letter-spacing: 0.04em;
        display: flex; align-items: center; justify-content: space-between;
      }
      .sj-menu-group-count {
        background: #f1f5f9; color: #475569; padding: 1px 5px; border-radius: 999px; font-size: 9px; font-weight: 700;
      }
      .sj-menu-item {
        display: flex; align-items: center; gap: 9px; padding: 6px 8px;
        border-radius: 7px; cursor: pointer; transition: all 0.12s ease;
      }
      .sj-menu-item:hover {
        background: #f1f5f9;
      }
      .sj-menu-item.selected {
        background: #f8fafc; border: 1px solid #e2e8f0;
      }
      .sj-item-color-pill {
        width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0;
      }
      .sj-item-text-wrap {
        flex: 1; min-width: 0;
      }
      .sj-item-title-row {
        display: flex; align-items: center; gap: 6px;
      }
      .sj-item-title {
        font-size: 12px; font-weight: 700; color: #0f172a; white-space: nowrap;
      }
      .sj-var-badges-row {
        display: inline-flex; align-items: center; gap: 3px;
      }
      .sj-var-app-badge {
        font-size: 8.5px; font-weight: 800; padding: 1px 4.5px; border-radius: 4px;
        letter-spacing: 0.03em; text-transform: uppercase; line-height: 1.2;
      }
      .sj-var-app-badge.user {
        background: #e0f2fe; color: #0369a1; border: 1px solid #bae6fd;
      }
      .sj-var-app-badge.shop {
        background: #dcfce7; color: #15803d; border: 1px solid #bbf7d0;
      }
      .sj-var-app-badge.admin {
        background: #f3e8ff; color: #6b21a8; border: 1px solid #e9d5ff;
      }
      .sj-item-active-tag {
        font-size: 9px; font-weight: 700; color: #16a34a; background: #dcfce7;
        padding: 1px 5px; border-radius: 999px;
      }
      .sj-item-desc {
        font-size: 10.5px; color: #64748b; white-space: nowrap; overflow: hidden;
        text-overflow: ellipsis; margin-top: 1px;
      }
      .sj-item-check {
        flex-shrink: 0; margin-left: auto;
      }

      /* --- Package Filter Chips --- */
      .sj-chips-bar {
        display: flex; gap: 4px;
      }
      .sj-chip-btn {
        flex: 1; padding: 4px 0; font-size: 10.5px; font-weight: 600; border-radius: 5px;
        border: 1px solid #e2e8f0; background: #f8fafc; color: #475569; cursor: pointer;
        transition: all 0.12s ease; text-align: center;
      }
      .sj-chip-btn:hover { background: #f1f5f9; color: #0f172a; }
      .sj-chip-btn.active {
        font-weight: 700; color: #ffffff; border-color: transparent;
      }
      .sj-chip-btn[data-pkg="All"].active { background: #0f172a; }
      .sj-chip-btn[data-pkg="Pkg1"].active { background: #0284c7; }
      .sj-chip-btn[data-pkg="Pkg1の後"].active { background: #7c3aed; }
      .sj-chip-btn[data-pkg="Pkg2"].active { background: #16a34a; }
      .sj-chip-btn[data-pkg="Pkg3"].active { background: #7c3aed; }
      .sj-chip-btn[data-pkg="AI"].active { background: #d97706; }

      /* --- Screen Items List --- */
      .sj-drawer-body {
        padding: 8px 12px; overflow-y: auto; flex: 1;
      }
      .sj-drawer-body::-webkit-scrollbar { width: 5px; }
      .sj-drawer-body::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 4px; }
      .sj-drawer-body::-webkit-scrollbar-thumb:hover { background: #94a3b8; }

      .sj-section-title {
        font-family: var(--font-body, 'Inter', sans-serif); font-size: 11px; font-weight: 700;
        color: #64748b; margin-top: 10px; margin-bottom: 4px;
        letter-spacing: 0.02em; text-transform: none;
        padding: 2px 4px; display: flex; align-items: center; justify-content: space-between;
        border-bottom: 1px solid #f1f5f9;
      }
      .sj-section-badge {
        font-size: 9.5px; font-weight: 700; color: #94a3b8; background: #f1f5f9;
        padding: 1px 5px; border-radius: 4px;
      }

      .sj-item {
        display: flex; align-items: center; padding: 5px 8px; border-radius: 6px;
        margin-bottom: 2px; cursor: pointer; transition: all 0.12s ease;
        border-left: 2.5px solid transparent; background: transparent;
      }
      .sj-item:hover {
        background: #f8fafc; transform: translateX(2px);
      }
      .sj-item.active {
        background: #f0fdf4; border-left-color: #22c55e;
      }
      .sj-item-id {
        font-family: 'Outfit', monospace; font-size: 11px; font-weight: 700;
        min-width: 52px; color: #334155; background: #f1f5f9; padding: 1.5px 5px;
        border-radius: 4px; text-align: center; margin-right: 8px; flex-shrink: 0;
      }
      .sj-item-id.active {
        background: #dcfce7; color: #15803d;
      }
      .sj-item-name {
        flex: 1; font-size: 12.5px; color: #334155; font-weight: 500;
        white-space: nowrap; overflow: hidden; text-overflow: ellipsis; padding-right: 6px;
      }
      .sj-item-reserve .sj-item-name {
        min-width: 0; white-space: normal; overflow-wrap: anywhere; line-height: 1.35;
      }
      .sj-item.active .sj-item-name {
        color: #0f172a; font-weight: 600;
      }
      .sj-item-pkg {
        font-size: 9.5px; font-weight: 700; padding: 1.5px 6px; border-radius: 999px; flex-shrink: 0;
      }
    `;
    document.head.appendChild(style);
  }

  function buildDrawer() {
    let drawer = document.getElementById('screen-jump-drawer');
    let overlay = document.getElementById('screen-jump-overlay');
    if (drawer) return;

    overlay = document.createElement('div');
    overlay.className = 'screen-jump-overlay';
    overlay.id = 'screen-jump-overlay';
    overlay.addEventListener('click', toggleDrawer);
    document.body.appendChild(overlay);

    activeAppFilter = userSelectedAppFilter;

    drawer = document.createElement('div');
    drawer.id = 'screen-jump-drawer';
    drawer.className = 'devtools audit-ignore';
    drawer.innerHTML = `
      <!-- Header -->
      <div class="sj-header">
        <h3 class="sj-header-title">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#aaf457" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
            <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>
          </svg>
          EzBookNow
          <span class="sj-header-app-tag">${config.app}</span>
        </h3>
        <div style="display:flex;align-items:center;gap:6px;">
          <button class="sj-hub-btn" onclick="ScreenJump.jumpTo('${currentAppVariant === 'reserve-fresh' ? 'U-12' : 'U-01'}')" title="Go to Home Page">
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
              <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
              <polyline points="9 22 9 12 15 12 15 22"/>
            </svg>
            <span>Home</span>
          </button>
          <button class="sj-close-btn" onclick="ScreenJump.toggleDrawer()" title="Close Drawer" aria-label="Close Drawer">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>
      </div>

      <!-- Controls Bar: 1. Top Search, 2. App Filter Chips, 3. Segmented Variant Bar, 4. Package Filter Chips -->
      <div class="sj-controls-bar">
        <!-- 1. Top Search Bar -->
        <div class="sj-search-wrap">
          <svg class="sj-search-icon" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
            <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
          </svg>
          <input type="text" id="screen-search-input" class="sj-search-input"
            placeholder="Search by ID or name (e.g. u02, s05)..."
            oninput="ScreenJump.filterScreens(this.value)"
            onkeydown="if(event.key==='Enter'){ScreenJump.jumpFirstVisible();event.preventDefault();}">
          <span id="sj-match-count" class="sj-match-count">0 screens</span>
        </div>

        <!-- 2. App Filter Chips -->
        <div class="sj-app-chips-bar" id="app-filter-container">
          <button class="sj-app-chip-btn ${userSelectedAppFilter === 'All' ? 'active' : ''}" data-app-filter="All" onclick="ScreenJump.setAppFilter('All')">All</button>
          <button class="sj-app-chip-btn ${userSelectedAppFilter === 'user' ? 'active' : ''}" data-app-filter="user" onclick="ScreenJump.setAppFilter('user')">User</button>
          <button class="sj-app-chip-btn ${userSelectedAppFilter === 'shop' ? 'active' : ''}" data-app-filter="shop" onclick="ScreenJump.setAppFilter('shop')">Shop</button>
          <button class="sj-app-chip-btn ${userSelectedAppFilter === 'admin' ? 'active' : ''}" data-app-filter="admin" onclick="ScreenJump.setAppFilter('admin')">Admin</button>
        </div>

        <!-- 3. Custom Modern Variant Selector Popover -->
        <div class="sj-custom-dropdown-wrap" id="sj-variant-dropdown-wrap">
          <div class="sj-dropdown-trigger" id="sj-dropdown-trigger" onclick="ScreenJump.toggleVariantDropdown(event)" title="Select UI/UX Design System or Prototype Variant">
            <!-- Rendered by renderVariantSelector -->
          </div>
          <div class="sj-dropdown-menu" id="sj-dropdown-menu">
            <!-- Options populated dynamically -->
          </div>
        </div>

        <!-- 4. Package Filter Chips -->
        <div class="sj-chips-bar" id="pkg-filter-container">
          <button class="sj-chip-btn active" data-pkg="All" onclick="ScreenJump.setPkgFilter('All')">All Pkg</button>
          ${packageFilters.map(([id, label]) => `<button class="sj-chip-btn" data-pkg="${id}" onclick="ScreenJump.setPkgFilter('${id}')">${currentAppVariant === 'reserve-fresh' && id === 'Pkg1の後' ? 'Post-Pkg1' : label}</button>`).join('')}
        </div>
      </div>

      <!-- Screen List Body -->
      <div class="sj-drawer-body"></div>
    `;
    document.body.appendChild(drawer);

    // Click outside to close custom variant dropdown
    document.addEventListener('click', (e) => {
      const wrap = document.getElementById('sj-variant-dropdown-wrap');
      if (wrap && !wrap.contains(e.target)) {
        wrap.classList.remove('open');
      }
    });

    renderVariantSelector();
    renderDrawerItems();
  }

  function injectBadge() {
    if (document.getElementById('screen-id-badge')) return;
    injectStyles();
    const badge = document.createElement('div');
    badge.id = 'screen-id-badge';
    badge.className = 'devtools audit-ignore';
    document.body.appendChild(badge);
    makeElementDraggable(badge);
    updateBadge();
  }

  function updateBadge() {
    const badge = document.getElementById('screen-id-badge');
    if (!badge || !CATALOG) return;
    const theme = getTheme(currentAppVariant);
    badge.style.setProperty('--sj-badge-bg', theme.badgeBg);
    badge.style.setProperty('--sj-badge-ring', theme.badgeRing);
    badge.style.setProperty('--sj-badge-hover-ring', theme.badgeHoverRing);
    badge.style.setProperty('--sj-pill-bg', theme.pillBg);
    badge.style.setProperty('--sj-pill-color', theme.pillColor);
    badge.style.setProperty('--sj-pill-border', theme.pillBorder);

    const drawerEl = document.getElementById('screen-jump-drawer');
    if (drawerEl) {
      drawerEl.style.setProperty('--sj-header-bg', theme.headerBg);
      drawerEl.style.setProperty('--sj-accent', theme.accent);
      drawerEl.style.setProperty('--sj-accent-text', theme.accentText);
    }

    const matched = findCurrentScreen();
    const screenId = matched ? matched.id : 'Unknown';
    const pkgCls = matched && matched.pkg === 'Pkg1' ? 'pkg-1' : (matched && (matched.pkg === 'Pkg1の後' || matched.pkg === 'Post-Pkg1')) ? 'pkg-post' : matched && matched.pkg === 'Pkg2' ? 'pkg-2' : 'pkg-3';
    const pkgBadge = (matched && matched.pkg && matched.app !== 'hub') ? `<span class="sj-pkg-badge ${pkgCls}">${matched.pkg}</span>` : '';

    const variantObj = CATALOG.getPickerVariants().find(v => v.id === currentAppVariant && (config.app !== 'user' || v.apps.includes('user')));
    const variantTag = (currentAppVariant && currentAppVariant !== 'default' && variantObj)
      ? `<span class="sj-variant-pill">${variantObj.name}</span>`
      : '';

    badge.innerHTML = `
      <div class="sj-badge-icon">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="${theme.accent}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
          <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>
        </svg>
      </div>
      <div class="sj-badge-details">
        <span class="sj-badge-id">${screenId}</span>${variantTag}${pkgBadge}
        <span class="sj-jump-label">(Jump)</span>
      </div>
    `;

    document.querySelectorAll('.sj-item').forEach(el => el.classList.remove('active'));
    document.querySelectorAll('.sj-item-id').forEach(el => el.classList.remove('active'));
    if (matched && CATALOG.allScreens(drawerSelectedVariant, true).some(screen => screen.id === matched.id && screen.app === matched.app && screen.entry === matched.entry)) {
      const activeEl = document.querySelector(`.sj-item[id="nav-item-${matched.id}"][data-app="${matched.app}"]`);
      if (activeEl) {
        activeEl.classList.add('active');
        const idSpan = activeEl.querySelector('.sj-item-id');
        if (idSpan) idSpan.classList.add('active');
        activeEl.scrollIntoView({ block: 'nearest' });
      }
    }
  }

  /* ---------- public API ---------- */

  function jumpTo(id, targetPath, targetApp) {
    if (!CATALOG) return;
    const normalizeId = value => String(value || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    const screens = CATALOG.allScreens(drawerSelectedVariant, true).filter(s => !targetApp || s.app === targetApp);
    const route = targetPath || (typeof id === 'string' && id.startsWith('/') ? id : null);
    const normalizedId = normalizeId(id);
    const matches = screens.filter(s => (route && s.path === route) || (normalizedId && normalizeId(s.id) === normalizedId));
    const screen = matches.find(s => s.path === route) || matches.find(s => s.app === config.app) || matches[0];
    if (!screen) return;

    const selectedVariant = screen.app === 'user' && !CATALOG.isUserPickerVariant(drawerSelectedVariant) ? 'yoyaku' : drawerSelectedVariant;
    try {
      localStorage.setItem('ez_active_variant', selectedVariant);
    } catch (e) {}

    const drawer = document.getElementById('screen-jump-drawer');
    if (drawer?.classList.contains('open')) toggleDrawer();

    // Special handling for HUB
    if (screen.app === 'hub' || screen.id === 'HUB-01') {
      const hubUrl = (config.app === 'hub' ? '' : repoRootPrefix()) + 'index.html#/hub';
      if (window.top && window.top !== window.self) {
        window.top.location.href = hubUrl;
      } else if (config.app === 'hub') {
        window.location.hash = '/hub';
      } else {
        window.location.href = hubUrl;
      }
      return;
    }

    if (config.app === 'hub') {
      const iframe = document.getElementById('stage-iframe');
      if (iframe) {
        iframe.src = screen.entry + '#' + screen.path;
        if (typeof window.switchAppStage === 'function') {
          document.querySelectorAll('.stage-tab').forEach(t => t.classList.remove('active'));
          const activeTab = document.getElementById('tab-' + screen.app);
          if (activeTab) activeTab.classList.add('active');
          window.currentApp = screen.app;
        }
      }
      return;
    }

    const appInfo = getCurrentAppInfo();
    const isSameEntry = (appInfo.currentEntry === screen.entry);

    if (isSameEntry) {
      updateBadge();
      requestAnimationFrame(() => {
        if (window.location.hash === ('#' + screen.path) || window.location.hash === screen.path) {
          if (typeof Router !== 'undefined' && typeof Router.handleRoute === 'function') {
            Router.handleRoute();
          }
        } else {
          window.location.hash = screen.path;
        }
      });
    } else {
      window.location.href = appInfo.rootPrefix + screen.entry + '#' + screen.path;
    }
  }

  function init(options) {
    config = Object.assign({ app: 'user', basePath: '' }, options || {});
    if (!CATALOG) {
      console.warn('[ScreenJump] ScreenCatalog must be loaded first.');
      return;
    }

    if (options && options.defaultFilter) {
      activeAppFilter = options.defaultFilter;
      userSelectedAppFilter = options.defaultFilter;
    } else if (config.app && config.app !== 'hub') {
      activeAppFilter = config.app;
      userSelectedAppFilter = config.app;
    }

    if (options && options.variant) {
      currentAppVariant = options.variant;
    } else if (CATALOG.detectVariantFromLocation) {
      currentAppVariant = CATALOG.detectVariantFromLocation();
    }
    drawerSelectedVariant = getInitialDrawerVariant();

    injectStyles();
    buildDrawer();
    injectBadge();
    window.addEventListener('hashchange', updateBadge);

    // Global keyboard shortcuts: Alt+J or Ctrl+J to toggle drawer, Escape to close
    window.addEventListener('keydown', (e) => {
      const isJ = (e.key === 'j' || e.key === 'J');
      if ((e.altKey && isJ) || ((e.ctrlKey || e.metaKey) && isJ)) {
        e.preventDefault();
        toggleDrawer();
      } else if (e.key === 'Escape') {
        const drawer = document.getElementById('screen-jump-drawer');
        if (drawer && drawer.classList.contains('open')) {
          toggleDrawer();
        }
      }
    });

    // Auto-probe candidate variants in background and update segmented control
    if (CATALOG.probeAvailableVariants) {
      CATALOG.probeAvailableVariants(repoRootPrefix()).then(() => {
        renderVariantSelector();
      });
    }
  }

  return {
    init,
    jumpTo,
    jumpFirstVisible,
    toggleDrawer,
    filterScreens,
    setAppFilter,
    setPkgFilter,
    setVariant,
    toggleVariantDropdown,
    selectVariant,
    updateBadge,
    getActiveVariant: () => currentAppVariant,
    getDrawerVariant: () => drawerSelectedVariant,
    getCurrentScreen: findCurrentScreen,
    getConfig: () => config,
    get config() { return config; }
  };
});

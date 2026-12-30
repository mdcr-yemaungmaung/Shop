/* ============================================================
   EzBookNow Screen Catalog — devtools/screen-catalog.js
   Single authoritative registry of all prototype screens across
   all apps plus the Hub. Uses canonical route paths verified against
   the application router (shared/js/router.js & shared/js/app.js).

   Supports Auto-Detection of Available UI/UX Variants.
   ============================================================ */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.ScreenCatalog = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // app → default entry html file (relative to repo root)
  const APP_ENTRY = {
    hub: 'index.html',
    user: 'user-yoyaku/index.html',
    shop: 'shop/index.html',
    admin: 'admin/index.html',
    'logo-concepts': '_archive/logo-concepts/index.html'
  };

  const USER_PICKER_IDS = ['yoyaku', 'reserve-fresh', 'reservehub'];

  // Known candidate variant definitions
  const RESERVE_SCREENS = [
    { id: 'U-01', name: 'Booking Page (SNS Landing)', path: '/s/junior-duck', pattern: /^\/s\/([\w-]+)$/, pkg: 'Pkg1' },
    { id: 'U-02', name: 'Booking Input', path: '/s/junior-duck/book?preview=1', pattern: /^\/s\/([\w-]+)\/book$/, pkg: 'Pkg1' },
    { id: 'U-03', name: 'Booking Confirmation', path: '/s/junior-duck/confirm?preview=1', pattern: /^\/s\/([\w-]+)\/confirm$/, pkg: 'Pkg1' },
    { id: 'U-04', name: 'Booking Complete', path: '/s/junior-duck/complete/DEMO?preview=1', pattern: /^\/s\/([\w-]+)\/complete\/([\w-]+)$/, pkg: 'Pkg1' },
    { id: 'U-05', name: 'Restaurant Information', path: '/s/junior-duck/info', pattern: /^\/s\/([\w-]+)\/info$/, pkg: 'Pkg1' },
    { id: 'U-06', name: 'Login / Reservation Lookup', path: '/login', pattern: /^\/login$/, pkg: 'Pkg1' },
    { id: 'U-07', name: 'Member Registration', path: '/register', pattern: /^\/register$/, pkg: 'Pkg1' },
    { id: 'U-08', name: 'Password Reset', path: '/forgot-password', pattern: /^\/forgot-password$/, pkg: 'Pkg1' },
    { id: 'U-09', name: 'My Page (Reservation History)', path: '/mypage?preview=1', pattern: /^\/mypage$/, pkg: 'Pkg1' },
    { id: 'U-10', name: 'Reservation Details, Changes & Cancellation', path: '/reservations/RES-9842?preview=1', pattern: /^\/reservations\/([\w-]+)$/, pkg: 'Pkg1' },
    { id: 'U-11', name: 'Account Settings & Withdrawal', path: '/settings?preview=1', pattern: /^\/settings$/, pkg: 'Pkg1' },
    { id: 'U-12', name: 'Service Introduction (Root Landing Page)', path: '/', pattern: /^\/$/, pkg: 'Pkg1' },
    { id: 'U-14', name: 'Notification Center (In-App)', path: '/notifications?preview=1', pattern: /^\/notifications$/, pkg: 'Pkg1' },
    { id: 'U-51', name: 'Home (Discover)', path: '/discover', pattern: /^\/discover$/, pkg: 'Post-Pkg1' },
    { id: 'U-52', name: 'Search Results', path: '/search', pattern: /^\/search$/, pkg: 'Post-Pkg1' },
    { id: 'DS-01', name: 'UI Lab & Design System', path: '/lab', pattern: /^\/lab$/, isExtra: true }
  ];

  function matchReserveScreen(path) {
    for (const screen of RESERVE_SCREENS) {
      const match = screen.pattern.exec(path.replace(/\/$/, '') || '/');
      if (match) return { id: screen.id, params: match.slice(1) };
    }
    return null;
  }

  const KNOWN_VARIANTS = [
    {
      id: 'yoyaku',
      name: 'Yoyaku',
      description: 'Yoyaku Consumer Dining Mobile Experience',
      apps: ['user'],
      appEntries: {
        hub: 'index.html',
        user: 'user-yoyaku/index.html',
        shop: 'shop/index.html',
        admin: 'admin/index.html',
        'logo-concepts': '_archive/logo-concepts/index.html'
      },
      screens: {
        user: [
          'U-01', 'U-02', 'U-03', 'U-04', 'U-05', 'U-06', 'U-07', 'U-08', 'U-09', 'U-10', 'U-11', 'U-12',
          'U-13', 'U-14', 'U-51', 'U-52', 'U-53', 'U-54', 'U-56', 'U-57', 'U-58', 'U-60',
          'DS-01'
        ],
        shop: [],
        admin: []
      }
    },
    {
      id: 'default',
      name: 'Default',
      description: 'EzBookNow Default Design System',
      apps: ['user', 'shop', 'admin'],
      appEntries: {
        hub: 'index.html',
        user: '_archive/variants/user/index.html',
        shop: 'shop/index.html',
        admin: 'admin/index.html',
        'logo-concepts': '_archive/logo-concepts/index.html'
      },
      screens: '*'
    },
    {
      id: 'reserve-fresh',
      name: 'Fresh Glass',
      description: 'Reserve Fresh Glass Dining Experience PWA',
      apps: ['user'],
      appEntries: {
        hub: 'index.html',
        user: '_archive/variants/reserve/index.html',
        shop: 'shop/index.html',
        admin: 'admin/index.html',
        'logo-concepts': '_archive/logo-concepts/index.html'
      },
      screens: {
        shop: [],
        admin: []
      },
      userScreens: RESERVE_SCREENS
    },
    {
      id: 'reservehub',
      name: 'ReserveHub',
      description: 'ReserveHub Premium Luxury Dining PWA',
      apps: ['user'],
      appEntries: {
        hub: 'index.html',
        user: '_archive/variants/user-reservehub/index.html',
        shop: 'shop/index.html',
        admin: 'admin/index.html',
        'logo-concepts': '_archive/logo-concepts/index.html'
      },
      screens: {
        shop: [],
        admin: []
      },
      userScreens: [
        { id: 'U-01', name: 'Booking Page (SNS Landing)', path: '/s/gilded-fork', pkg: 'Pkg1' },
        { id: 'U-02', name: 'Booking Input', path: '/s/gilded-fork/book', pkg: 'Pkg1' },
        { id: 'U-03', name: 'Booking Confirmation', path: '/s/gilded-fork/confirm', pkg: 'Pkg1' },
        { id: 'U-04', name: 'Booking Complete & QR Pass', path: '/s/gilded-fork/complete', pkg: 'Pkg1' },
        { id: 'U-05', name: 'Restaurant Information', path: '/s/gilded-fork/info', pkg: 'Pkg1' },
        { id: 'U-06', name: 'Login / Reservation Lookup', path: '/login', pkg: 'Pkg1' },
        { id: 'U-07', name: 'Member Registration', path: '/register', pkg: 'Pkg1' },
        { id: 'U-08', name: 'Password Reset', path: '/forgot-password', pkg: 'Pkg1' },
        { id: 'U-09', name: 'My Page (Reservation History)', path: '/mypage', pkg: 'Pkg1' },
        { id: 'U-10', name: 'Reservation Details & Actions', path: '/reservations/RSV-2026-001', pkg: 'Pkg1' },
        { id: 'U-11', name: 'Account Settings & Withdrawal', path: '/settings', pkg: 'Pkg1' },
        { id: 'U-12', name: 'Service Introduction (Root LP)', path: '/', pkg: 'Pkg1' },
        { id: 'U-14', name: 'Notification Center', path: '/notifications', pkg: 'Pkg1' },
        { id: 'U-52', name: 'Search & Filter Results', path: '/search', pkg: 'Pkg1の後' }
      ]
    },
    {
      id: 'deluxe',
      name: 'Deluxe',
      description: 'DineEase Deluxe Gourmet Dining PWA',
      apps: ['user'],
      appEntries: {
        hub: 'index.html',
        user: '_archive/variants/user-deluxe/index.html',
        shop: 'shop/index.html',
        admin: 'admin/index.html',
        'logo-concepts': '_archive/logo-concepts/index.html'
      },
      screens: {
        user: ['U-01', 'U-02', 'U-03', 'U-08'],
        shop: [],
        admin: []
      }
    },
    {
      id: 'nextgen',
      name: 'NextGen',
      description: 'EzBookNow NextGen Myanmar Consumer Dining PWA',
      apps: ['user'],
      appEntries: {
        hub: 'index.html',
        user: '_archive/variants/user-nextgen/index.html',
        shop: 'shop/index.html',
        admin: 'admin/index.html',
        'logo-concepts': '_archive/logo-concepts/index.html'
      },
      screens: {
        user: ['U-01', 'U-02', 'U-03', 'U-05', 'U-07', 'U-08', 'U-09', 'U-10', 'U-15', 'U-18', 'U-20', 'U-21'],
        shop: [],
        admin: []
      }
    },
    {
      id: 'redesign',
      name: 'Neon Bites',
      description: 'EzBookNow Myanmar Redesign Concept',
      apps: ['user'],
      appEntries: {
        hub: 'index.html',
        user: '_archive/variants/user-redesign/index.html',
        shop: 'shop/index.html',
        admin: 'admin/index.html',
        'logo-concepts': '_archive/logo-concepts/index.html'
      },
      screens: {
        user: ['U-01', 'U-03', 'U-05'],
        shop: [],
        admin: []
      }
    },
    {
      id: 'saasadmin',
      name: 'SaaS Admin',
      description: 'SaaS Admin Portal Redesign',
      apps: ['admin'],
      appEntries: {
        hub: 'index.html',
        user: 'index.html',
        shop: 'shop/index.html',
        admin: '_archive/variants/admin-saasadmin/admin/index.html',
        'logo-concepts': '_archive/logo-concepts/index.html'
      },
      screens: {
        user: [],
        shop: [],
        admin: ['AD-01', 'AD-02', 'AD-03', 'AD-04', 'AD-05', 'AD-06', 'AD-07', 'AD-08', 'AD-09', 'AD-10', 'AD-11', 'AD-12', 'AD-13', 'AD-14', 'AD-15', 'AD-16', 'AD-17']
      }
    },
    {
      id: 'modern',
      name: 'Modern',
      description: 'EzBookNow Enterprise Admin Console V2 (Deep Space Cyan)',
      apps: ['admin'],
      appEntries: {
        hub: 'index.html',
        user: 'index.html',
        shop: 'shop/index.html',
        admin: '_archive/variants/admin-modern/index.html',
        'logo-concepts': '_archive/logo-concepts/index.html'
      },
      screens: {
        user: [],
        shop: [],
        admin: ['AD-01', 'AD-02', 'AD-03', 'AD-04', 'AD-05', 'AD-06', 'AD-07', 'AD-08', 'AD-09', 'AD-10', 'AD-11', 'AD-12', 'AD-13', 'AD-14', 'AD-15', 'AD-16', 'AD-17', 'DS-01']
      }
    }
  ];

  // Base verified variants existing on disk in this repository
  const BASE_ACTIVE_IDS = ['yoyaku', 'default', 'reserve-fresh', 'reservehub', 'deluxe', 'nextgen', 'redesign', 'shop-reserve-pwa', 'saasadmin', 'modern'];
  let discoveredVariants = null;

  // Probes candidate variant entry files at runtime to only display variants that actually exist on disk
  async function probeAvailableVariants(repoPrefix) {
    const prefix = typeof repoPrefix === 'string' ? repoPrefix : '';
    const verified = [...KNOWN_VARIANTS.filter(v => BASE_ACTIVE_IDS.includes(v.id))];

    // Check non-base candidates (like modern) if added dynamically
    const extraCandidates = KNOWN_VARIANTS.filter(v => !BASE_ACTIVE_IDS.includes(v.id));
    for (const v of extraCandidates) {
      let exists = false;
      for (const entryPath of Object.values(v.appEntries)) {
        if (entryPath === 'index.html') continue;
        try {
          const res = await fetch(prefix + entryPath, { method: 'HEAD' });
          if (res.ok || res.status === 304 || res.status === 200) {
            exists = true;
            break;
          }
        } catch (e) {}
      }
      if (exists) {
        verified.push(v);
      }
    }

    discoveredVariants = verified;
    return discoveredVariants;
  }

  function getVariants() {
    if (discoveredVariants && discoveredVariants.length > 0) return discoveredVariants;
    return KNOWN_VARIANTS.filter(v => BASE_ACTIVE_IDS.includes(v.id));
  }

  function getVariant(variantId) {
    const list = getVariants();
    return list.find(v => v.id === (variantId || 'yoyaku')) || KNOWN_VARIANTS.find(v => v.id === variantId) || list[0];
  }

  function getVariantApps(variantId) {
    const v = getVariant(variantId);
    if (!v) return ['user'];
    if (Array.isArray(v.apps) && v.apps.length > 0) return v.apps;
    if (v.screens === '*') return ['user', 'shop', 'admin'];
    const apps = [];
    if (v.screens && typeof v.screens === 'object') {
      if (v.screens.user && v.screens.user.length > 0) apps.push('user');
      if (v.screens.shop && v.screens.shop.length > 0) apps.push('shop');
      if (v.screens.admin && v.screens.admin.length > 0) apps.push('admin');
    }
    return apps.length > 0 ? apps : ['user'];
  }

  function isUserPickerVariant(variantId) {
    return USER_PICKER_IDS.includes(variantId);
  }

  function getPickerVariants() {
    const variants = getVariants();
    const userVariants = USER_PICKER_IDS.map(id => variants.find(v => v.id === id)).filter(Boolean);
    const otherVariants = variants
      .filter(v => !isUserPickerVariant(v.id))
      .map(v => ({ ...v, apps: getVariantApps(v.id).filter(app => app !== 'user') }))
      .filter(v => v.apps.length > 0);
    return [...userVariants, ...otherVariants];
  }

  const sections = [
    {
      section: 'Brand Concepts',
      app: 'logo-concepts',
      screens: [
        { id: 'LOGO-01', name: 'Logo Concepts Showcase', path: '/logo-concepts', isExtra: true, note: 'Brand visual identities showcase' }
      ]
    },
    {
      section: 'User Portal (U-xx)',
      app: 'user',
      screens: [
        // Package 1: Core MVP (13 Screens)
        { id: 'U-01', name: 'Booking Page (SNS Landing)', path: '/s/gilded-fork', pkg: 'Pkg1' },
        { id: 'U-02', name: 'Booking Input Form', path: '/s/gilded-fork/book', pkg: 'Pkg1' },
        { id: 'U-03', name: 'Booking Confirmation', path: '/s/gilded-fork/confirm', pkg: 'Pkg1' },
        { id: 'U-04', name: 'Booking Complete & QR Pass', path: '/s/gilded-fork/complete', pkg: 'Pkg1' },
        { id: 'U-05', name: 'Shop Information', path: '/s/gilded-fork/info', pkg: 'Pkg1' },
        { id: 'U-06', name: 'Login & Reservation Lookup', path: '/login', pkg: 'Pkg1' },
        { id: 'U-07', name: 'Member Registration', path: '/register', pkg: 'Pkg1' },
        { id: 'U-08', name: 'Password Reset', path: '/forgot-password', pkg: 'Pkg1' },
        { id: 'U-09', name: 'My Page (Reservations)', path: '/mypage', pkg: 'Pkg1' },
        { id: 'U-10', name: 'Reservation Details & Cancel', path: '/reservations/RSV-2026-001', pkg: 'Pkg1' },
        { id: 'U-11', name: 'Account Settings', path: '/settings', pkg: 'Pkg1' },
        { id: 'U-12', name: 'Service Intro (Root LP)', path: '/', pkg: 'Pkg1' },
        { id: 'U-14', name: 'Notification Center', path: '/notifications', pkg: 'Pkg1' },

        // Post-Pkg1 Deferred (8 Screens)
        { id: 'U-51', name: 'Home Discovery (Top Page)', path: '/discover', pkg: 'Pkg1の後' },
        { id: 'U-52', name: 'Search & Filter Results', path: '/search', pkg: 'Pkg1の後' },
        { id: 'U-53', name: 'Reviews & Ratings', path: '/reviews', pkg: 'Pkg1の後' },
        { id: 'U-54', name: 'Coupons & Promotions', path: '/coupons', pkg: 'Pkg1の後' },
        { id: 'U-56', name: 'Notification Settings', path: '/notification-settings', pkg: 'Pkg1の後' },
        { id: 'U-57', name: 'Online Pre-payment', path: '/payment', pkg: 'Pkg1の後' },
        { id: 'U-58', name: 'Announcements Detail', path: '/announcements', pkg: 'Pkg1の後' },
        { id: 'U-60', name: 'Points & Loyalty', path: '/points', pkg: 'Pkg1の後' },

        // Extra / Living Lab (1 Screen)
        { id: 'DS-01', name: 'UI Lab & Design System', path: '/design-system', isExtra: true, note: 'Living UI Lab & Design Tokens Studio' }
      ]
    },
    {
      section: 'Shop Manager (S-xx)',
      app: 'shop',
      screens: [
        { id: 'S-01', name: 'Dashboard', path: '/shop/dashboard', pkg: 'Pkg1' },
        { id: 'S-02', name: 'Shop Login', path: '/shop/login', pkg: 'Pkg1' },
        { id: 'S-02-A', name: 'Password Setup & Reset', path: '/reset-password', pkg: 'Pkg1' },
        { id: 'S-03', name: 'Security & 2FA', path: '/shop/security', pkg: 'Pkg1' },
        { id: 'S-04', name: 'Staff Accounts', path: '/shop/staff-accounts', pkg: 'Pkg1' },
        { id: 'S-05', name: 'Availability Settings', path: '/shop/availability', pkg: 'Pkg1' },
        { id: 'S-06', name: 'Table Floor Plan', path: '/shop/tables', pkg: 'Pkg1' },
        { id: 'S-07', name: 'Shop Info Settings', path: '/shop/shop-info', pkg: 'Pkg1' },
        { id: 'S-08', name: 'Booking Link & QR', path: '/shop/booking-link', pkg: 'Pkg1' },
        { id: 'S-09', name: 'Booking Ledger', path: '/shop/ledger', pkg: 'Pkg1' },
        { id: 'S-09-A', name: 'Booking Detail Modal', path: '/shop/booking/RES-2026-001', pkg: 'Pkg1' },
        { id: 'S-09-B', name: 'New Booking Modal', path: '/shop/new-booking', pkg: 'Pkg1' },
        { id: 'S-10', name: 'Manual Booking / Walk-in', path: '/shop/manual-booking', pkg: 'Pkg1' },
        { id: 'S-51', name: 'Registration Application', path: '/shop/application', pkg: 'Pkg1の後' },
        { id: 'S-52', name: 'Add Branch Shop', path: '/shop/add-branch', pkg: 'Pkg1の後' },
        { id: 'S-53', name: 'Notifications Center', path: '/shop/notifications', pkg: 'Pkg1の後' },
        { id: 'S-54', name: 'Review Management', path: '/shop/reviews', pkg: 'Pkg1の後' },
        { id: 'S-55', name: 'Staff Profiles (Frozen)', path: '/shop/staff', pkg: 'Pkg1の後' },
        { id: 'S-56', name: 'Coupon Management', path: '/shop/coupons', pkg: 'Pkg1の後' },
        { id: 'S-57', name: 'Analytics & Reports', path: '/shop/analytics', pkg: 'Pkg1の後' },
        { id: 'S-58', name: 'Billing & Invoices', path: '/shop/billing', pkg: 'Pkg1の後' },
        { id: 'S-59', name: 'Customer Management (CRM)', path: '/shop/customers', pkg: 'Pkg1の後' },
        { id: 'S-60', name: 'Follow-up Messages', path: '/shop/follow-up', pkg: 'Pkg1の後' },
        { id: 'S-61', name: 'Viber / SMS Broadcast', path: '/shop/viber-broadcast', pkg: 'Pkg1の後' },
        { id: 'S-62', name: 'SNS Integration', path: '/shop/sns', pkg: 'Pkg1の後' },
        { id: 'S-63', name: 'Loyalty / Stamp Card', path: '/shop/loyalty', pkg: 'Pkg1の後' }
      ]
    },
    {
      section: 'Admin Console (AD-xx)',
      app: 'admin',
      screens: [
        // Pkg1 (初回リリース: 7 screens)
        { id: 'AD-01', name: 'Operations Dashboard', path: '/admin/dashboard', pkg: 'Pkg1' },
        { id: 'AD-02', name: 'Admin Login', path: '/admin/login', pkg: 'Pkg1' },
        { id: 'AD-03', name: 'Operator Account Management', path: '/admin/operators', pkg: 'Pkg1' },
        { id: 'AD-04', name: 'Shop Registration & Management', path: '/admin/shop-management', pkg: 'Pkg1' },
        { id: 'AD-05', name: 'User Management', path: '/admin/users', pkg: 'Pkg1' },
        { id: 'AD-06', name: 'Master Data Management', path: '/admin/master', pkg: 'Pkg1' },
        { id: 'AD-07', name: 'Audit Log View', path: '/admin/audit-log', pkg: 'Pkg1' },

        // Pkg1の後 (Post-Pkg1: 10 screens)
        { id: 'AD-51', name: 'Shop Review & Approval', path: '/admin/shop-review', pkg: 'Pkg1の後' },
        { id: 'AD-52', name: 'Reports Summary', path: '/admin/reports', pkg: 'Pkg1の後' },
        { id: 'AD-53', name: 'Coupons Admin', path: '/admin/coupons', pkg: 'Pkg1の後' },
        { id: 'AD-54', name: 'Billing & Subscriptions', path: '/admin/billing', pkg: 'Pkg1の後' },
        { id: 'AD-55', name: 'System Announcements', path: '/admin/announcements', pkg: 'Pkg1の後' },
        { id: 'AD-56', name: 'Refund Management', path: '/admin/refunds', pkg: 'Pkg1の後' },
        { id: 'AD-57', name: 'Invoice Management', path: '/admin/invoices', pkg: 'Pkg1の後' },
        { id: 'AD-58', name: 'Ranking Settings', path: '/admin/ranking', pkg: 'Pkg1の後' },
        { id: 'AD-59', name: 'Marketing Analytics', path: '/admin/analytics', pkg: 'Pkg1の後' },
        { id: 'AD-60', name: 'Points Management', path: '/admin/points', pkg: 'Pkg1の後' },

        // Extra / Studio
        { id: 'DS-01', name: 'Design System & Theme Studio', path: '/admin/design-system', isExtra: true, note: 'Admin V2 Theme & Component Studio' },
        { id: 'AD-18', name: 'Appearance & Theme', path: '/admin/appearance', isExtra: true, note: 'Theme & Appearance Settings' },
        { id: 'AD-X1', name: 'Security Settings (shared S-10)', path: '/admin/security', isExtra: true, note: 'Admin Security & 2FA' }
      ]
    }
  ].map(section => globalThis.ScreenJumpProfile?.sections?.[section.app] || section);

  function getEntryForApp(app, variantId) {
    const v = getVariant(variantId);
    if (v && v.appEntries && v.appEntries[app]) {
      return v.appEntries[app];
    }
    return APP_ENTRY[app] || APP_ENTRY.user;
  }

  function isScreenInVariant(screenId, variantId) {
    const v = getVariant(variantId);
    if (!v) return false;
    if (v.screens === '*') return true;
    if (v.userScreens?.some(screen => screen.id === screenId)) return true;
    if (Array.isArray(v.screens)) return v.screens.includes(screenId);
    if (typeof v.screens === 'object') {
      for (const list of Object.values(v.screens)) {
        if (Array.isArray(list) && list.includes(screenId)) return true;
      }
    }
    return sections.some(sec => sec.screens.some(s => s.id === screenId));
  }

  function detectVariantFromLocation() {
    try {
      const path = (typeof window !== 'undefined' ? (window.location.pathname || '') + (window.location.href || '') : '');
      // Check explicit variant folders first
      if (path.includes('user-deluxe')) return 'deluxe';
      if (path.includes('user-nextgen')) return 'nextgen';
      if (path.includes('user-yoyaku') || path.includes('shop-yoyaku') || path.includes('admin-yoyaku') || window.location.pathname.startsWith('/s/')) return 'yoyaku';
      if (path.includes('user-redesign')) return 'redesign';
      if (path.includes('user-reservehub')) return 'reservehub';
      if (path.includes('admin-modern')) return 'modern';
      if (path.includes('admin-saasadmin')) return 'saasadmin';
      if (path.includes('/reserve/') || path.includes('\\reserve\\') || path.includes('reserve-fresh') || path.endsWith('/reserve')) return 'reserve-fresh';
      if (path.includes('logo-concepts')) return 'default';

      // Explicit default app folders
      if (path.includes('/user/') || path.includes('\\user\\') || path.includes('/shop/') || path.includes('\\shop\\') || path.includes('/admin/') || path.includes('\\admin\\')) {
        return 'default';
      }

      if (typeof localStorage !== 'undefined') {
        const stored = localStorage.getItem('ez_active_variant');
        const list = getPickerVariants();
        if (stored && list.some(v => v.id === stored)) return stored;
      }
    } catch (e) {}
    return 'yoyaku';
  }

  function getScreensForVariant(variantId) {
    const v = getVariant(variantId);
    if (!v) return sections;

    if (v.screens === '*') {
      return sections.map(sec => ({
        ...sec,
        screens: sec.screens.map(s => ({
          ...s,
          entry: getEntryForApp(sec.app, variantId)
        }))
      }));
    }

    const filteredSections = [];
    for (const sec of sections) {
      if (sec.app === 'user' && v.userScreens) {
        filteredSections.push({
          ...sec,
          screens: v.userScreens.map(s => ({ ...s, entry: getEntryForApp('user', variantId) }))
        });
        continue;
      }
      if (sec.app === 'hub') {
        filteredSections.push({
          ...sec,
          screens: sec.screens.map(s => ({ ...s, entry: getEntryForApp(sec.app, variantId) }))
        });
        continue;
      }
      if (sec.app === 'logo-concepts') {
        if (variantId === 'default') {
          filteredSections.push({
            ...sec,
            screens: sec.screens.map(s => ({ ...s, entry: getEntryForApp(sec.app, variantId) }))
          });
        }
        continue;
      }
      let allowedList = null;
      if (Array.isArray(v.screens)) {
        allowedList = v.screens;
      } else if (typeof v.screens === 'object' && v.screens[sec.app]) {
        allowedList = v.screens[sec.app];
      }

      if (allowedList && allowedList.length > 0) {
        const matchingScreens = sec.screens.filter(s => allowedList.includes(s.id));
        if (matchingScreens.length > 0) {
          filteredSections.push({
            ...sec,
            screens: matchingScreens.map(s => ({
              ...s,
              entry: getEntryForApp(sec.app, variantId)
            }))
          });
        }
      } else if (sec.app === 'shop' || sec.app === 'admin' || sec.app === 'user') {
        // Fallback: If variant doesn't have custom screens for this app, include the default screens for this app
        filteredSections.push({
          ...sec,
          screens: sec.screens.map(s => ({
            ...s,
            entry: getEntryForApp(sec.app, 'default')
          }))
        });
      }
    }
    return filteredSections;
  }

  function getJumpSections(variantId) {
    const selected = getScreensForVariant(variantId);
    if (isUserPickerVariant(variantId)) return selected;
    const userSection = getScreensForVariant(USER_PICKER_IDS[0]).find(sec => sec.app === 'user');
    return selected.map(sec => sec.app === 'user' ? userSection : sec);
  }

  function allScreens(variantId, forJump = false) {
    const list = [];
    const secList = forJump ? getJumpSections(variantId) : variantId ? getScreensForVariant(variantId) : sections;
    for (const sec of secList) {
      for (const s of sec.screens) {
        list.push({
          id: s.id,
          name: s.name,
          app: sec.app,
          path: s.path,
          entry: s.entry || getEntryForApp(sec.app, variantId),
          pkg: s.pkg,
          isExtra: s.isExtra || false,
          note: s.note || '',
          section: sec.section
        });
      }
    }
    return list;
  }

  function findByPath(path, variantId) {
    return allScreens(variantId).find(s => s.path === path) || null;
  }

  return {
    APP_ENTRY,
    KNOWN_VARIANTS,
    probeAvailableVariants,
    getVariants,
    getVariant,
    getVariantApps,
    getPickerVariants,
    isUserPickerVariant,
    sections,
    getEntryForApp,
    isScreenInVariant,
    detectVariantFromLocation,
    getScreensForVariant,
    getJumpSections,
    allScreens,
    findByPath,
    matchReserveScreen
  };
});

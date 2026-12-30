/* ============================================================
   EzBookNow App — Bootstrap & Route Registration
   ============================================================ */

/* --- Resize Performance Guard ---
   Sets `data-resizing` on <html> while the user drags the DevTools
   responsive bar. The CSS rule in design-system.css zeroes all
   transition/animation durations during this window, eliminating the
   "snap into place after a few seconds" lag caused by layout-affecting
   transitions (margin-left, width) re-queuing on every drag pixel.
   Attribute is removed 150ms after the last resize event fires, so
   normal micro-interaction transitions resume immediately after release.
   A requestAnimationFrame gate ensures DOM work is capped to 60fps. */
(function () {
  var resizeTimer;
  var rafPending = false;
  var html = document.documentElement;

  function onResizeRAF() {
    html.setAttribute('data-resizing', '');
    rafPending = false;
  }

  window.addEventListener('resize', function () {
    if (!rafPending) {
      rafPending = true;
      requestAnimationFrame(onResizeRAF);
    }
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {
      html.removeAttribute('data-resizing');
    }, 150);
  }, { passive: true });
})();

var App = (() => {
  function render() {
    Router.handleRoute();
  }

  // === Helper to mount User portal pages ===
  function renderUserPage(content) {
    const app = document.getElementById('app');
    if (app) {
      app.innerHTML = `
        <div class="user-layout">
          ${Components.userHeader()}
          <main class="user-content animate-fade-in">${content}</main>
          ${Components.userFooter()}
          ${Components.userMobileNav()}
        </div>
      `;
    }
  }

  let lastRenderedShopRoute = '';
  let lastRenderedShopLang = '';
  let lastRenderedBranchId = '';

  // === Helper to mount Shop portal pages ===
  function renderShopPage(title, content) {
    const app = document.getElementById('app');
    if (!app) return;

    const currentHash = (window.location.hash || '').split('?')[0];
    const isRouteChange = lastRenderedShopRoute !== currentHash;
    lastRenderedShopRoute = currentHash;

    const currentLang = (typeof I18n !== 'undefined' && typeof I18n.getLang === 'function') ? I18n.getLang() : 'en';
    const isLangChange = lastRenderedShopLang && lastRenderedShopLang !== currentLang;
    lastRenderedShopLang = currentLang;

    const currentBranchId = (typeof Components !== 'undefined' && typeof Components.getActiveBranchId === 'function')
      ? Components.getActiveBranchId() : '';
    const isBranchChange = lastRenderedBranchId && lastRenderedBranchId !== currentBranchId;
    lastRenderedBranchId = currentBranchId;

    const existingLayout = app.querySelector('.admin-layout.shop-layout');
    const existingContentInner = existingLayout ? existingLayout.querySelector('.admin-content__inner') : null;

    // Smart Layout Preservation: If the shop layout is already mounted in the DOM,
    // preserve the sidebar (#admin-sidebar, including its .open state and scroll position),
    // the overlay (#sidebar-overlay), and header intact.
    // Update only the page content in-place to prevent jarring re-mounts and accidental menu closures.
    if (existingLayout && existingContentInner && !isLangChange && !isBranchChange) {
      // 1. Update header title if provided
      if (title) {
        const titleEl = existingLayout.querySelector('.admin-header__title');
        if (titleEl) {
          titleEl.textContent = title;
        }
      }

      // Close open dropdowns in header on route change
      if (isRouteChange) {
        existingLayout.querySelectorAll('.dropdown__menu.open').forEach(m => m.classList.remove('open'));
      }

      // Capture active interaction states before in-place DOM update (Project-Wide Non-Disruptive Live Updates)
      const activeEl = document.activeElement;
      const isInputActive = activeEl && (activeEl.tagName === 'INPUT' || activeEl.tagName === 'TEXTAREA') && existingContentInner.contains(activeEl);
      const activeInputId = isInputActive ? activeEl.id : null;
      const activeInputClass = isInputActive && !activeEl.id ? activeEl.className : null;
      const activeCursorStart = isInputActive ? activeEl.selectionStart : null;
      const activeCursorEnd = isInputActive ? activeEl.selectionEnd : null;

      const openDatePickerIds = Array.from(existingContentInner.querySelectorAll('.ez-datepicker-wrapper.open')).map(el => el.id).filter(Boolean);
      const openSelectIds = Array.from(existingContentInner.querySelectorAll('.custom-select-wrapper.open')).map(el => el.id).filter(Boolean);

      const prevWindowScrollY = window.scrollY;
      const adminContent = existingLayout.querySelector('.admin-content');
      const prevAdminScrollTop = adminContent ? adminContent.scrollTop : 0;

      // 2. In-place content update
      existingContentInner.innerHTML = content;

      // Restore active interaction states if not a route navigation
      if (!isRouteChange) {
        openDatePickerIds.forEach(id => {
          const dp = document.getElementById(id);
          if (dp) dp.classList.add('open');
        });
        openSelectIds.forEach(id => {
          const cs = document.getElementById(id);
          if (cs) cs.classList.add('open');
        });
        if (activeInputId) {
          const el = document.getElementById(activeInputId);
          if (el && typeof el.focus === 'function') {
            el.focus();
            if (activeCursorStart !== null && typeof el.setSelectionRange === 'function') {
              el.setSelectionRange(activeCursorStart, activeCursorEnd);
            }
          }
        } else if (activeInputClass) {
          const el = existingContentInner.querySelector('.' + activeInputClass.trim().split(/\s+/).join('.'));
          if (el && typeof el.focus === 'function') {
            el.focus();
            if (activeCursorStart !== null && typeof el.setSelectionRange === 'function') {
              el.setSelectionRange(activeCursorStart, activeCursorEnd);
            }
          }
        }
      }

      // 3. Update active state in sidebar navigation
      const route = (window.location.hash.slice(1) || '').split('?')[0];
      const sidebarItems = existingLayout.querySelectorAll('.admin-sidebar__item');
      sidebarItems.forEach(item => {
        const onclickAttr = item.getAttribute('onclick') || '';
        const match = onclickAttr.match(/Router\.navigate\('([^']+)'\)/);
        if (match && match[1]) {
          const itemPath = match[1];
          const isActive = (route === itemPath) || (itemPath.startsWith('/shop/booking/') && route.startsWith('/shop/booking/'));
          item.classList.toggle('active', isActive);
        }
      });

      // 4. Update mobile navigation active state if present
      const mobileNavItems = existingLayout.querySelectorAll('.shop-mobile-nav__item, .mobile-nav__item');
      mobileNavItems.forEach(item => {
        const onclickAttr = item.getAttribute('onclick') || '';
        const match = onclickAttr.match(/Router\.navigate\('([^']+)'\)/);
        if (match && match[1]) {
          const itemPath = match[1];
          const isActive = (route === itemPath) || (itemPath.startsWith('/shop/booking/') && route.startsWith('/shop/booking/'));
          item.classList.toggle('active', isActive);
        }
      });

      // 5. Scroll handling:
      // If triggered by route navigation (user clicked another screen), scroll to top.
      // If triggered in-place by a real-time event (noti / clock / booking arrival on same route), preserve current scroll.
      if (isRouteChange) {
        window.scrollTo(0, 0);
        const adminContent = existingLayout.querySelector('.admin-content');
        if (adminContent) {
          adminContent.scrollTop = 0;
        }
      }

      return;
    }

    // Full layout mount (initial load, language change, or navigating from outside shop portal)
    const wasSidebarOpen = existingLayout ? existingLayout.querySelector('#admin-sidebar')?.classList.contains('open') : false;
    app.innerHTML = Components.shopLayout(title, content);
    if (wasSidebarOpen) {
      const newSidebar = app.querySelector('#admin-sidebar');
      const newOverlay = app.querySelector('#sidebar-overlay');
      if (newSidebar) newSidebar.classList.add('open');
      if (newOverlay) newOverlay.classList.add('active');
    }
  }

  let lastRenderedAdminRoute = '';

  // === Helper to mount Admin/Shop portal pages ===
  function renderAdminPage(portal, title, content) {
    if (portal === 'shop') {
      return renderShopPage(title, content);
    }
    const app = document.getElementById('app');
    if (!app) return;

    const currentHash = (window.location.hash || '').split('?')[0];
    const isRouteChange = lastRenderedAdminRoute !== currentHash;
    lastRenderedAdminRoute = currentHash;

    const existingLayout = app.querySelector('.admin-layout:not(.shop-layout)');
    const existingContentInner = existingLayout ? existingLayout.querySelector('.admin-content__inner') : null;

    if (existingLayout && existingContentInner) {
      if (title) {
        const titleEl = existingLayout.querySelector('.admin-header__title');
        if (titleEl) titleEl.textContent = title;
      }
      // Capture active interaction states before in-place DOM update
      const activeEl = document.activeElement;
      const isInputActive = activeEl && (activeEl.tagName === 'INPUT' || activeEl.tagName === 'TEXTAREA') && existingContentInner.contains(activeEl);
      const activeInputId = isInputActive ? activeEl.id : null;
      const activeInputClass = isInputActive && !activeEl.id ? activeEl.className : null;
      const activeCursorStart = isInputActive ? activeEl.selectionStart : null;
      const activeCursorEnd = isInputActive ? activeEl.selectionEnd : null;

      const openDatePickerIds = Array.from(existingContentInner.querySelectorAll('.ez-datepicker-wrapper.open')).map(el => el.id).filter(Boolean);
      const openSelectIds = Array.from(existingContentInner.querySelectorAll('.custom-select-wrapper.open')).map(el => el.id).filter(Boolean);

      existingContentInner.innerHTML = content;

      if (!isRouteChange) {
        openDatePickerIds.forEach(id => {
          const dp = document.getElementById(id);
          if (dp) dp.classList.add('open');
        });
        openSelectIds.forEach(id => {
          const cs = document.getElementById(id);
          if (cs) cs.classList.add('open');
        });
        if (activeInputId) {
          const el = document.getElementById(activeInputId);
          if (el && typeof el.focus === 'function') {
            el.focus();
            if (activeCursorStart !== null && typeof el.setSelectionRange === 'function') {
              el.setSelectionRange(activeCursorStart, activeCursorEnd);
            }
          }
        } else if (activeInputClass) {
          const el = existingContentInner.querySelector('.' + activeInputClass.trim().split(/\s+/).join('.'));
          if (el && typeof el.focus === 'function') {
            el.focus();
            if (activeCursorStart !== null && typeof el.setSelectionRange === 'function') {
              el.setSelectionRange(activeCursorStart, activeCursorEnd);
            }
          }
        }
      }

      const route = (window.location.hash.slice(1) || '').split('?')[0];
      const sidebarItems = existingLayout.querySelectorAll('.admin-sidebar__item');
      sidebarItems.forEach(item => {
        const onclickAttr = item.getAttribute('onclick') || '';
        const match = onclickAttr.match(/Router\.navigate\('([^']+)'\)/);
        if (match && match[1]) {
          const itemPath = match[1];
          const isActive = (route === itemPath);
          item.classList.toggle('active', isActive);
        }
      });

      if (isRouteChange) {
        window.scrollTo(0, 0);
        const adminContent = existingLayout.querySelector('.admin-content');
        if (adminContent) adminContent.scrollTop = 0;
      }
      return;
    }

    const wasSidebarOpen = existingLayout ? existingLayout.querySelector('#admin-sidebar')?.classList.contains('open') : false;
    app.innerHTML = `
      <div class="admin-layout">
        ${Components.adminSidebar(portal)}
        <div class="sidebar-overlay" id="sidebar-overlay" onclick="Components.closeSidebar()"></div>
        <div style="flex:1;display:flex;flex-direction:column;min-width:0;">
          ${Components.adminHeader(title, portal)}
          <main class="admin-content animate-fade-in">
            <div class="admin-content__inner">${content}</div>
          </main>
        </div>
      </div>
    `;
    if (wasSidebarOpen) {
      const newSidebar = app.querySelector('#admin-sidebar');
      const newOverlay = app.querySelector('#sidebar-overlay');
      if (newSidebar) newSidebar.classList.add('open');
      if (newOverlay) newOverlay.classList.add('active');
    }
  }

  // === Helper for Login pages ===
  function renderLoginPage(content) {
    const app = document.getElementById('app');
    if (app) {
      app.innerHTML = `
        <div class="login-layout animate-fade-in">
          <div class="login-card">${content}</div>
        </div>
      `;
    }
  }

  const appInstance = { init, render, renderShopPage, renderUserPage, renderAdminPage, renderLoginPage };
  if (typeof window !== 'undefined') {
    window.App = appInstance;
  }

  // =========================================================
  // REGISTER ALL ROUTES
  // =========================================================

  // --- User Routes ---
  Router.register('/user/home', () => { if (typeof ScreenU01 !== 'undefined') ScreenU01.render(); });
  Router.register('/user/search', (p) => { if (typeof ScreenU02 !== 'undefined') ScreenU02.render(p); });
  Router.register('/user/shop/:id', (p) => { if (typeof ScreenU03 !== 'undefined') ScreenU03.render(p); });
  Router.register('/user/calendar/:id', (p) => { if (typeof ScreenU04 !== 'undefined') ScreenU04.render(p); });
  Router.register('/user/booking-input/:id', (p) => { if (typeof ScreenU05 !== 'undefined') ScreenU05.render(p); });
  Router.register('/user/booking-confirm', () => { if (typeof ScreenU06 !== 'undefined') ScreenU06.render(); });
  Router.register('/user/booking-complete', () => { if (typeof ScreenU07 !== 'undefined') ScreenU07.render(); });
  Router.register('/user/mypage', () => { if (typeof ScreenU08 !== 'undefined') ScreenU08.render(); });
  Router.register('/user/booking/:id', (p) => { if (typeof ScreenU09 !== 'undefined') ScreenU09.render(p); });
  Router.register('/user/login', () => { if (typeof ScreenU10 !== 'undefined') ScreenU10.render(); });
  Router.register('/user/register', () => { if (typeof ScreenU11 !== 'undefined') ScreenU11.render(); });
  Router.register('/user/password-reset', () => { if (typeof ScreenU12 !== 'undefined') ScreenU12.render(); });
  Router.register('/user/review/:id', (p) => { if (typeof ScreenU13 !== 'undefined') ScreenU13.render(p); });
  Router.register('/user/coupons', () => { if (typeof ScreenU14 !== 'undefined') ScreenU14.render(); });
  Router.register('/user/notifications', () => { if (typeof ScreenU15 !== 'undefined') ScreenU15.render(); });
  Router.register('/user/points', () => { if (typeof ScreenU16 !== 'undefined') ScreenU16.render(); });
  Router.register('/user/notification-settings', () => { if (typeof ScreenU17 !== 'undefined') ScreenU17.render(); });
  Router.register('/user/payment', () => { if (typeof ScreenU18 !== 'undefined') ScreenU18.render(); });
  Router.register('/user/announcements', () => { if (typeof ScreenU19 !== 'undefined') ScreenU19.render(); });
  Router.register('/user/account-settings', () => { if (typeof ScreenU20 !== 'undefined') ScreenU20.render(); });
  Router.register('/user/waitlist', () => { if (typeof ScreenU21 !== 'undefined') ScreenU21.render(); });
  Router.register('/user/appearance', () => { if (typeof ScreenAppearance !== 'undefined') ScreenAppearance.render(); });

  // --- Shop Routes ---
  Router.register('/shop/dashboard', () => { if (typeof ScreenS01 !== 'undefined') ScreenS01.render(); });
  Router.register('/shop/ledger', () => { if (typeof ScreenS09 !== 'undefined') ScreenS09.render(); });
  Router.register('/shop/booking/:id', (p) => { if (typeof ScreenS09A !== 'undefined') ScreenS09A.render(p); });
  Router.register('/shop/new-booking', () => { if (typeof ScreenS09B !== 'undefined') ScreenS09B.render(); });
  Router.register('/shop/availability', () => { const s = window.ScreenS05Availability || window.ScreenS05 || window.ScreenS04; if (s) s.render(); });
  Router.register('/shop/shop-info', () => { const s = window.ScreenS07ShopInfo || window.ScreenS07; if (s) s.render(); });
  Router.register('/shop/info', () => { const s = window.ScreenS07ShopInfo || window.ScreenS07; if (s) s.render(); });
  Router.register('/shop/s07', () => { const s = window.ScreenS07ShopInfo || window.ScreenS07; if (s) s.render(); });
  Router.register('/shop/s05', () => { const s = window.ScreenS05Availability || window.ScreenS05 || window.ScreenS04; if (s) s.render(); });
  Router.register('/shop/coupons', () => { if (typeof ScreenS06 !== 'undefined') ScreenS06.render(); });
  Router.register('/shop/analytics', () => { const s = window.ScreenS57 || window.ScreenS07; if (s) s.render(); });
  Router.register('/shop/s57', () => { const s = window.ScreenS57 || window.ScreenS07; if (s) s.render(); });
  Router.register('/shop/booking-link', () => { if (typeof ScreenS08 !== 'undefined') ScreenS08.render(); });
  Router.register('/shop/qr', () => { if (typeof ScreenS08 !== 'undefined') ScreenS08.render(); });
  Router.register('/shop/staff', () => { if (typeof ScreenS55 !== 'undefined') ScreenS55.render(); });
  Router.register('/shop/staff-tables', () => { if (typeof ScreenS55 !== 'undefined') ScreenS55.render(); });
  Router.register('/shop/manual-booking', () => { if (typeof ScreenS10 !== 'undefined') ScreenS10.render(); });
  Router.register('/shop/security', () => { if (typeof ScreenS03 !== 'undefined') ScreenS03.render(); });
  Router.register('/shop/login', () => { const s = window.ScreenS02Login || window.ScreenS11; if (s) s.render(); });
  for (const route of ['/reset-password', '/shop/reset-password', '/shop/password-reset', '/shop/s02a']) {
    Router.register(route, (params) => ScreenS02PasswordReset.openLink(params));
  }
  Router.register('/shop/customers', () => { if (typeof ScreenS12 !== 'undefined') ScreenS12.render(); });
  Router.register('/shop/follow-up', () => { if (typeof ScreenS13 !== 'undefined') ScreenS13.render(); });
  Router.register('/shop/viber-broadcast', () => { if (typeof ScreenS14 !== 'undefined') ScreenS14.render(); });
  Router.register('/shop/sns', () => { if (typeof ScreenS15 !== 'undefined') ScreenS15.render(); });
  Router.register('/shop/loyalty', () => { if (typeof ScreenS16 !== 'undefined') ScreenS16.render(); });
  Router.register('/shop/application', () => { if (typeof ScreenS17 !== 'undefined') ScreenS17.render(); });
  Router.register('/shop/billing', () => { if (typeof ScreenS18 !== 'undefined') ScreenS18.render(); });
  Router.register('/shop/reviews', () => { if (typeof ScreenS19 !== 'undefined') ScreenS19.render(); });
  Router.register('/shop/notifications', () => { if (typeof ScreenS20 !== 'undefined') ScreenS20.render(); });
  Router.register('/shop/tables', () => { const s = window.ScreenS06Tables || window.ScreenS21; if (s) s.render(); });
  Router.register('/shop/live-floor', () => { if (window.ScreenLiveFloor) window.ScreenLiveFloor.render(); });
  Router.register('/shop/s06', () => { const s = window.ScreenS06Tables || window.ScreenS21; if (s) s.render(); });
  Router.register('/shop/s21', () => { const s = window.ScreenS06Tables || window.ScreenS21; if (s) s.render(); });
  Router.register('/shop/staff-accounts', () => { const s = window.ScreenS04Staff || window.ScreenS22; if (s) s.render(); });
  Router.register('/shop/s22', () => { const s = window.ScreenS04Staff || window.ScreenS22; if (s) s.render(); });
  Router.register('/shop/add-branch', () => { if (typeof ScreenS23 !== 'undefined') ScreenS23.render(); });
  Router.register('/shop/add-shop', () => { if (typeof ScreenS23 !== 'undefined') ScreenS23.render(); });
  Router.register('/shop/s23', () => { if (typeof ScreenS23 !== 'undefined') ScreenS23.render(); });
  Router.register('/shop/appearance', () => { if (typeof ScreenAppearance !== 'undefined') ScreenAppearance.render(); });
  Router.register('/shop/design-system', () => { if (typeof ScreenDesignSystem !== 'undefined') ScreenDesignSystem.render(); });


  // --- Admin Routes ---
  Router.register('/admin/dashboard', () => { if (typeof ScreenAD01 !== 'undefined') ScreenAD01.render(); });
  Router.register('/admin/shop-review', () => { if (typeof ScreenAD02 !== 'undefined') ScreenAD02.render(); });
  Router.register('/admin/shops', () => { if (typeof ScreenAD02 !== 'undefined') ScreenAD02.render(); });
  Router.register('/admin/users', () => { if (typeof ScreenAD03 !== 'undefined') ScreenAD03.render(); });
  Router.register('/admin/reports', () => { if (typeof ScreenAD04 !== 'undefined') ScreenAD04.render(); });
  Router.register('/admin/coupons', () => { if (typeof ScreenAD05 !== 'undefined') ScreenAD05.render(); });
  Router.register('/admin/billing', () => { if (typeof ScreenAD06 !== 'undefined') ScreenAD06.render(); });
  Router.register('/admin/announcements', () => { if (typeof ScreenAD07 !== 'undefined') ScreenAD07.render(); });
  Router.register('/admin/audit-log', () => { if (typeof ScreenAD08 !== 'undefined') ScreenAD08.render(); });
  Router.register('/admin/ranking', () => { if (typeof ScreenAD09 !== 'undefined') ScreenAD09.render(); });
  Router.register('/admin/login', () => { if (typeof ScreenAD10 !== 'undefined') ScreenAD10.render(); });
  Router.register('/admin/invoices', () => { if (typeof ScreenAD11 !== 'undefined') ScreenAD11.render(); });
  Router.register('/admin/analytics', () => { if (typeof ScreenAD12 !== 'undefined') ScreenAD12.render(); });
  Router.register('/admin/points', () => { if (typeof ScreenAD13 !== 'undefined') ScreenAD13.render(); });
  Router.register('/admin/refunds', () => { if (typeof ScreenAD14 !== 'undefined') ScreenAD14.render(); });
  Router.register('/admin/operators', () => { if (typeof ScreenAD15 !== 'undefined') ScreenAD15.render(); });
  Router.register('/admin/master', () => { if (typeof ScreenAD16 !== 'undefined') ScreenAD16.render(); });
  Router.register('/admin/security', () => { if (typeof ScreenS03 !== 'undefined') ScreenS03.render(); });
  Router.register('/admin/shop-management', () => { if (typeof ScreenAD17 !== 'undefined') ScreenAD17.render(); });
  Router.register('/admin/appearance', () => { if (typeof ScreenAppearance !== 'undefined') ScreenAppearance.render(); });
  Router.register('/logo-concepts', () => { if (typeof ScreenLogoConcepts !== 'undefined') ScreenLogoConcepts.render(); });

  // Default redirect
  Router.register('/', () => Router.navigate('/shop/dashboard'));

  // Boot
  function init() {
    try {
      // Demo defaults — pre-fill sessionStorage for easy full-flow testing
      if (!sessionStorage.getItem('booking_date')) {
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        sessionStorage.setItem('booking_date', tomorrow.toISOString());
      }
      if (!sessionStorage.getItem('booking_time')) sessionStorage.setItem('booking_time', '7:00 PM');
      if (!sessionStorage.getItem('booking_guests')) sessionStorage.setItem('booking_guests', '4');
      if (!sessionStorage.getItem('booking_payment')) sessionStorage.setItem('booking_payment', 'at_store');

      if (typeof I18n !== 'undefined' && I18n.setLang) {
        I18n.setLang(I18n.getLang()); // Apply initial language
      }
      render();
    } catch (err) {
      console.error('App init warning:', err);
      // Fallback render if initial route calculation encounters an issue
      try {
        if (typeof Router !== 'undefined' && Router.handleRoute) {
          Router.handleRoute();
        }
      } catch (e) {
        console.error('Fallback render failed:', e);
      }
    }
  }

  // Start app when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      init();
    });
  } else {
    init();
  }

  return { init, render, renderUserPage, renderAdminPage, renderLoginPage };
})();


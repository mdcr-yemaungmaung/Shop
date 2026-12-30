/* ============================================================
   EzBookNow State Dock — devtools/state-dock.js
   Full Slide-in Drawer & Scenario Simulator DevTool for Client Demos.
   Features:
   - Floating badge button matching Screen Jump design language
   - Full right-side slide-in drawer with backdrop overlay
   - Auto-activates only on screens that declare `demoStates`
   - Completely hidden on unfinished/unconfigured screens
   - Crisp SVG vector icons (100% zero raw Unicode emojis)
   - One-click demo actions, state scenario presets, live diagnostics
   ============================================================ */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.StateDock = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  let currentConfig = null;
  let isOpen = false;
  let currentTab = (function () {
    try {
      return sessionStorage.getItem('ez_state_dock_tab') || null;
    } catch (e) {
      return null;
    }
  })();
  const registry = {};

  const ICONS = {
    zap: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>',
    refresh: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67"/></svg>',
    check: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
    x: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>',
    sliders: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/></svg>',
    shield: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
    alertTriangle: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>',
    activity: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>',
    calendar: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>',
    sparkles: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3z"/></svg>',
    checkCircle: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>',
    clock: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>',
    trending: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>',
    pause: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>',
    play: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="5 3 19 12 5 21 5 3"/></svg>'
  };

  function escapeHtml(value) {
    return String(value || '').replace(/[&<>"']/g, (char) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[char]);
  }

  function getHelpText(item) {
    const helpText = item && item.helpMm;
    return typeof helpText === 'function' ? helpText() : helpText;
  }

  function renderHelpControl(item, group, idx) {
    return '';
  }

  function closeHelpPopovers(drawer, returnFocus) {
    return;
  }

  function wireHelpInteractions(drawer) {
    if (!drawer || drawer.dataset.stateHelpWired === 'true') return;
    drawer.dataset.stateHelpWired = 'true';

    let tooltip = drawer.querySelector('#state-dock-floating-tooltip');
    if (!tooltip) {
      tooltip = document.createElement('div');
      tooltip.id = 'state-dock-floating-tooltip';
      tooltip.className = 'state-dock-floating-tooltip devtools audit-ignore';
      tooltip.setAttribute('role', 'tooltip');
      tooltip.hidden = true;
      drawer.appendChild(tooltip);
    }

    let hideTimeout = null;
    let longPressTimer = null;
    let isLongPress = false;
    let touchStartX = 0;
    let touchStartY = 0;

    const showTooltip = (targetEl, text) => {
      if (!text) return;
      if (hideTimeout) { clearTimeout(hideTimeout); hideTimeout = null; }
      tooltip.textContent = text;
      tooltip.hidden = false;
      tooltip.classList.add('visible');

      const drawerRect = drawer.getBoundingClientRect();
      const rect = targetEl.getBoundingClientRect();

      let top = rect.top - drawerRect.top - tooltip.offsetHeight - 8;
      let left = rect.left - drawerRect.left;

      if (top < 10) {
        top = rect.bottom - drawerRect.top + 8;
      }
      if (left + 280 > drawer.clientWidth) {
        left = Math.max(10, drawer.clientWidth - 290);
      }
      if (left < 10) left = 10;

      tooltip.style.top = `${top}px`;
      tooltip.style.left = `${left}px`;
    };

    const hideTooltip = () => {
      tooltip.classList.remove('visible');
      hideTimeout = setTimeout(() => {
        tooltip.hidden = true;
      }, 160);
    };

    drawer.addEventListener('mouseover', (event) => {
      const target = event.target.closest('[data-state-tooltip]');
      if (target) {
        const text = target.getAttribute('data-state-tooltip');
        showTooltip(target, text);
      }
    });

    drawer.addEventListener('mouseout', (event) => {
      const target = event.target.closest('[data-state-tooltip]');
      if (target) {
        hideTooltip();
      }
    });

    drawer.addEventListener('touchstart', (event) => {
      const target = event.target.closest('[data-state-tooltip]');
      if (!target) return;
      const touch = event.touches[0];
      touchStartX = touch.clientX;
      touchStartY = touch.clientY;
      isLongPress = false;

      longPressTimer = setTimeout(() => {
        isLongPress = true;
        const text = target.getAttribute('data-state-tooltip');
        showTooltip(target, text);
      }, 400);
    }, { passive: true });

    drawer.addEventListener('touchmove', (event) => {
      if (!longPressTimer) return;
      const touch = event.touches[0];
      if (Math.abs(touch.clientX - touchStartX) > 10 || Math.abs(touch.clientY - touchStartY) > 10) {
        clearTimeout(longPressTimer);
        longPressTimer = null;
      }
    }, { passive: true });

    drawer.addEventListener('touchend', (event) => {
      if (longPressTimer) {
        clearTimeout(longPressTimer);
        longPressTimer = null;
      }
      if (isLongPress) {
        event.preventDefault();
        event.stopPropagation();
        setTimeout(() => hideTooltip(), 3000);
        isLongPress = false;
      }
    });

    drawer.addEventListener('click', (event) => {
      const trigger = event.target.closest('[data-state-help]');
      if (trigger) {
        event.preventDefault();
        event.stopPropagation();
        const target = drawer.querySelector(`#${trigger.getAttribute('aria-controls')}`);
        const shouldOpen = target && target.hidden;
        closeHelpPopovers(drawer);
        if (shouldOpen) {
          target.hidden = false;
          trigger.setAttribute('aria-expanded', 'true');
          trigger.setAttribute('aria-describedby', target.id);
        }
        return;
      }
      if (!event.target.closest('.state-dock-help-popover')) closeHelpPopovers(drawer);
    });
    drawer.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && drawer.querySelector('.state-dock-help-popover:not([hidden])')) {
        event.preventDefault();
        event.stopPropagation();
        closeHelpPopovers(drawer, true);
      }
    });
    document.addEventListener('pointerdown', (event) => {
      if (!drawer.contains(event.target)) {
        closeHelpPopovers(drawer);
        hideTooltip();
      }
    });
  }

  function getIconSvg(name) {
    if (!name) return ICONS.zap;
    const key = typeof name === 'function' ? name() : name;
    if (ICONS[key]) return ICONS[key];
    if (typeof Components !== 'undefined' && typeof Components.icon === 'function') {
      const compIcon = Components.icon(key, 14);
      if (compIcon) return compIcon;
    }
    return ICONS.zap;
  }

  function injectStyles() {
    if (document.getElementById('state-dock-styles')) return;
    const style = document.createElement('style');
    style.id = 'state-dock-styles';
    style.textContent = `
      /* --- Floating Trigger Badge (Screen Jump Style / Draggable / Edge Peek) --- */
      #state-dock-badge {
        position: fixed;
        bottom: 58px;
        right: 0px;
        z-index: 999990;
        background: linear-gradient(135deg, #0f172a 0%, #1e1b4b 100%);
        color: #ffffff;
        padding: 6px 12px 6px 10px;
        border-radius: 20px 0 0 20px;
        font-family: 'Outfit', 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
        font-size: 11.5px;
        font-weight: 700;
        letter-spacing: 0.02em;
        box-shadow: -2px 4px 16px rgba(15, 23, 42, 0.4), 0 0 0 1.5px #6366f1;
        backdrop-filter: blur(8px);
        cursor: pointer;
        user-select: none;
        touch-action: none;
        opacity: 0.55;
        transform: translateX(calc(100% - 36px));
        transition: opacity 0.22s cubic-bezier(0.16, 1, 0.3, 1), transform 0.25s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.22s ease, border-radius 0.2s ease;
        display: none; /* Controlled by checkCurrentScreen / setStates */
        align-items: center;
        gap: 7px;
        white-space: nowrap;
      }
      #state-dock-badge:hover,
      #state-dock-badge.dragging {
        opacity: 1;
        transform: translateX(0);
        box-shadow: -4px 6px 24px rgba(15, 23, 42, 0.65), 0 0 0 2px #818cf8;
      }
      #state-dock-badge.detached {
        border-radius: 20px;
        transform: none;
        opacity: 0.6;
        box-shadow: 0 4px 16px rgba(15, 23, 42, 0.4), 0 0 0 1.5px #6366f1;
      }
      #state-dock-badge.detached:hover,
      #state-dock-badge.detached.dragging {
        opacity: 1;
        transform: translateY(-2px);
        box-shadow: 0 8px 24px rgba(15, 23, 42, 0.6), 0 0 0 2px #818cf8;
      }
      @media (max-width: 768px) {
        #state-dock-badge {
          bottom: calc(var(--mobile-nav-height, 56px) + 52px);
          font-size: 10.5px;
          padding: 5px 10px 5px 9px;
        }
        body:has(.s04-floating-save-bar.is-visible) #state-dock-badge {
          bottom: calc(var(--mobile-nav-height, 60px) + 140px) !important;
        }
      }
      #state-dock-badge .sd-badge-icon {
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
        color: #a5b4fc;
      }
      #state-dock-badge .sd-badge-label {
        display: inline-flex;
        align-items: center;
        white-space: nowrap;
      }
      #state-dock-badge .sd-badge-count {
        background: rgba(99, 102, 241, 0.3);
        color: #e0e7ff;
        border: 1px solid rgba(165, 180, 252, 0.4);
        border-radius: 9999px;
        padding: 1px 7px;
        font-size: 10.5px;
        font-weight: 800;
        flex-shrink: 0;
      }

      /* --- Backdrop Overlay --- */
      .state-dock-overlay {
        position: fixed;
        inset: 0;
        background: rgba(15, 23, 42, 0.4);
        z-index: 999998;
        display: none;
        backdrop-filter: blur(2px);
        transition: opacity 0.22s ease;
      }
      .state-dock-overlay.open {
        display: block;
      }

      /* --- Right Slide-in Drawer Shell --- */
      .state-dock-drawer {
        position: fixed;
        top: 0;
        right: -450px;
        width: 430px;
        max-width: 100vw;
        height: 100vh;
        background: #ffffff;
        box-shadow: -8px 0 32px rgba(15, 23, 42, 0.2);
        z-index: 999999;
        display: flex;
        flex-direction: column;
        font-family: 'Outfit', 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
        border-left: 1px solid #e2e8f0;
        transition: right 0.28s cubic-bezier(0.16, 1, 0.3, 1);
        box-sizing: border-box;
      }
      .state-dock-drawer.open {
        right: 0;
      }
      .state-dock-drawer * {
        box-sizing: border-box;
      }
      @media (max-width: 480px) {
        .state-dock-drawer {
          width: 100vw;
        }
      }

      /* --- Drawer Header (Matches Screen Jump) --- */
      .state-dock-header {
        padding: 12px 16px;
        background: linear-gradient(135deg, #0f172a 0%, #1e1b4b 100%);
        border-bottom: 2px solid #6366f1;
        color: #ffffff;
        display: flex;
        justify-content: space-between;
        align-items: center;
        flex-shrink: 0;
        gap: 10px;
      }
      .state-dock-header-title {
        font-size: 13.5px;
        font-weight: 700;
        margin: 0;
        color: #ffffff;
        display: flex;
        align-items: center;
        gap: 8px;
        letter-spacing: -0.01em;
        min-width: 0;
        flex: 1 1 auto;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .state-dock-header-controls {
        display: flex;
        align-items: center;
        gap: 8px;
        flex-shrink: 0;
      }
      .state-dock-header-tag {
        font-size: 10px;
        font-weight: 700;
        padding: 2px 7px;
        border-radius: 4px;
        background: rgba(99, 102, 241, 0.25);
        color: #c7d2fe;
        border: 1px solid rgba(129, 140, 248, 0.4);
        text-transform: uppercase;
      }

      /* --- Tabbed Navigation Bar --- */
      .state-dock-tabs {
        display: flex;
        background: #0f172a;
        border-bottom: 1px solid #334155;
        padding: 6px 12px 0 12px;
        gap: 6px;
        flex-shrink: 0;
        overflow-x: auto;
        scrollbar-width: none; /* Firefox */
        -ms-overflow-style: none; /* IE & Edge */
      }
      .state-dock-tabs::-webkit-scrollbar {
        display: none; /* Chrome, Safari, Opera */
      }
      .state-dock-tab {
        background: transparent;
        border: none;
        border-bottom: 2px solid transparent;
        color: #94a3b8;
        font-family: inherit;
        font-size: 11.5px;
        font-weight: 700;
        padding: 8px 12px;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        gap: 6px;
        transition: all 0.15s ease;
        border-radius: 6px 6px 0 0;
        white-space: nowrap;
      }
      .state-dock-tab:hover {
        color: #e2e8f0;
        background: rgba(255, 255, 255, 0.05);
      }
      .state-dock-tab.active {
        color: #ffffff;
        background: rgba(99, 102, 241, 0.18);
        border-bottom-color: #6366f1;
      }
      .sd-tab-badge {
        font-size: 10px;
        font-weight: 800;
        padding: 1px 6px;
        border-radius: 9999px;
        background: rgba(255, 255, 255, 0.1);
        color: #cbd5e1;
      }
      .state-dock-tab.active .sd-tab-badge {
        background: #4f46e5;
        color: #ffffff;
      }
      .state-dock-close-btn {
        border: none;
        background: transparent;
        cursor: pointer;
        color: #94a3b8;
        width: 36px;
        min-width: 36px;
        height: 36px;
        min-height: 36px;
        padding: 0;
        line-height: 1;
        border-radius: 8px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        transition: color 0.15s, background 0.15s;
        touch-action: manipulation;
      }
      .state-dock-close-btn:hover {
        color: #ffffff;
        background: rgba(255, 255, 255, 0.1);
      }

      /* --- Drawer Body --- */
      .state-dock-body {
        flex: 1;
        overflow-y: auto;
        padding: 16px;
        background: #f8fafc;
      }
      .state-dock-section {
        margin-bottom: 20px;
      }
      .state-dock-section:last-child {
        margin-bottom: 0;
      }
      .state-dock-label {
        font-size: 11px;
        font-weight: 800;
        text-transform: uppercase;
        letter-spacing: 0.05em;
        color: #64748b;
        margin-bottom: 8px;
        display: flex;
        align-items: center;
        gap: 6px;
      }

      /* Quick Actions */
      .state-dock-actions-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 8px;
      }
      .state-dock-actions-grid.stack {
        grid-template-columns: 1fr;
      }
      .state-dock-action-btn {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        padding: 10px 12px;
        border-radius: 9px;
        font-size: 12px;
        font-weight: 700;
        cursor: pointer;
        transition: all 0.15s ease;
        border: 1px solid #cbd5e1;
        background: #ffffff;
        color: #0f172a;
        box-shadow: 0 1px 2px rgba(0, 0, 0, 0.04);
        width: 100%;
        text-align: left;
      }
      .state-dock-action-btn.has-sub {
        justify-content: flex-start;
        padding: 11px 14px;
        border-radius: 10px;
        border: 1.5px solid #e2e8f0;
      }
      .state-dock-action-btn:hover {
        background: #f8fafc;
        border-color: #cbd5e1;
        transform: translateX(2px);
      }
      .state-dock-action-btn.primary {
        background: #4f46e5;
        border-color: #4338ca;
        color: #ffffff;
        box-shadow: 0 2px 8px rgba(79, 70, 229, 0.25);
      }
      .state-dock-action-btn.primary:hover {
        background: #4338ca;
      }

      /* Integrated Clean Card Anatomy (Icon + Title + Burmese Subtitle) */
      .sd-card-content {
        display: flex;
        align-items: flex-start;
        gap: 12px;
        width: 100%;
        min-width: 0;
      }
      .sd-card-icon {
        flex-shrink: 0;
        margin-top: 2px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
      }
      .sd-card-text {
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        text-align: left;
        flex: 1 1 auto;
        min-width: 0;
      }
      .sd-card-title {
        font-size: 13px;
        font-weight: 700;
        line-height: 1.35;
        letter-spacing: -0.01em;
        word-break: break-word;
      }
      .sd-card-subtitle {
        font-family: 'Outfit', 'Inter', -apple-system, BlinkMacSystemFont, 'Noto Sans Myanmar', 'Myanmar Text', sans-serif;
        font-size: 11px;
        font-weight: 400;
        line-height: 1.5;
        margin-top: 3px;
        color: #64748b;
        word-break: break-word;
      }
      .state-dock-action-btn.primary .sd-card-subtitle {
        color: #e0e7ff;
        opacity: 0.92;
      }
      .state-dock-scenario-item.active .sd-card-subtitle {
        color: #4338ca;
      }
      .state-dock-scenario-check {
        margin-left: auto;
        padding-left: 8px;
        flex-shrink: 0;
        margin-top: 2px;
        color: #4f46e5;
        display: inline-flex;
      }
      /* --- Sticky Bottom Drawer Footer --- */
      .state-dock-footer {
        flex-shrink: 0;
        padding: 10px 14px;
        background: #ffffff;
        border-top: 1px solid #e2e8f0;
        box-shadow: 0 -3px 12px rgba(15, 23, 42, 0.05);
        display: flex;
        align-items: center;
        justify-content: center;
      }
      #sd-btn-nuclear-reset {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 100%;
        background: linear-gradient(135deg, #e11d48 0%, #be123c 100%);
        color: #ffffff;
        border: none;
        box-shadow: 0 2px 8px rgba(225, 29, 72, 0.25);
        font-size: 11.5px;
        font-weight: 700;
        padding: 8px 12px;
        border-radius: 8px;
        cursor: pointer;
        gap: 6px;
        transition: all 0.16s ease;
      }
      #sd-btn-nuclear-reset:hover {
        background: linear-gradient(135deg, #be123c 0%, #9f1239 100%) !important;
        transform: translateY(-1px);
        box-shadow: 0 4px 12px rgba(225, 29, 72, 0.35) !important;
      }
      #sd-btn-nuclear-reset:active {
        transform: translateY(0);
      }

      /* Preset Scenarios */
      .state-dock-scenarios-list {
        display: flex;
        flex-direction: column;
        gap: 7px;
      }
      .state-dock-scenario-item {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 10px 14px;
        border-radius: 10px;
        border: 1.5px solid #e2e8f0;
        background: #ffffff;
        cursor: pointer;
        transition: all 0.16s ease;
        font-size: 13px;
        font-weight: 600;
        color: #1e293b;
      }
      .state-dock-scenario-item:hover {
        border-color: #cbd5e1;
        background: #f8fafc;
        transform: translateX(2px);
      }
      .state-dock-scenario-item.active {
        border-color: #6366f1;
        background: #eef2ff;
        color: #3730a3;
        font-weight: 700;
        box-shadow: 0 2px 8px rgba(99, 102, 241, 0.15);
      }
      .state-dock-scenario-check {
        color: #4f46e5;
        display: inline-flex;
      }



      /* Diagnostics Card */
      .state-dock-card {
        padding: 12px 14px;
        background: #ffffff;
        border: 1px solid #e2e8f0;
        border-radius: 10px;
        font-size: 12px;
        color: #475569;
        line-height: 1.6;
        box-shadow: 0 1px 2px rgba(0, 0, 0, 0.04);
      }
      .state-dock-card strong {
        color: #0f172a;
      }

      /* Floating Tooltip (Hover & Long-press for State/Action Burmese explanations) */
      .state-dock-floating-tooltip {
        position: absolute;
        z-index: 1000000;
        width: max-content;
        max-width: 280px;
        padding: 8px 12px;
        background: #0f172a;
        color: #f8fafc;
        border: 1px solid #334155;
        border-radius: 8px;
        font-family: 'Outfit', 'Inter', -apple-system, BlinkMacSystemFont, 'Noto Sans Myanmar', 'Myanmar Text', sans-serif;
        font-size: 11.5px;
        font-weight: 500;
        line-height: 1.5;
        box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.45), 0 8px 10px -6px rgba(0, 0, 0, 0.35);
        pointer-events: none;
        opacity: 0;
        transform: translateY(4px);
        transition: opacity 160ms ease-out, transform 160ms ease-out;
      }
      .state-dock-floating-tooltip.visible {
        opacity: 1;
        transform: translateY(0);
      }
    `;
    document.head.appendChild(style);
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

  function ensureElements() {
    injectStyles();

    // 1. Trigger Badge
    let badge = document.getElementById('state-dock-badge');
    if (!badge) {
      badge = document.createElement('div');
      badge.id = 'state-dock-badge';
      badge.className = 'devtools audit-ignore';
      badge.innerHTML = `
        <span class="sd-badge-icon">${ICONS.sliders}</span>
        <span class="sd-badge-label">Demo States</span>
        <span class="sd-badge-count" id="state-dock-badge-count">0</span>
      `;
      document.body.appendChild(badge);
      makeElementDraggable(badge);
    }

    // 2. Backdrop Overlay
    let overlay = document.getElementById('state-dock-overlay');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.id = 'state-dock-overlay';
      overlay.className = 'state-dock-overlay devtools audit-ignore';
      document.body.appendChild(overlay);
      overlay.addEventListener('click', () => closeDrawer());
    }

    // 3. Right Slide-in Drawer
    let drawer = document.getElementById('state-dock-drawer');
    if (!drawer) {
      drawer = document.createElement('div');
      drawer.id = 'state-dock-drawer';
      drawer.className = 'state-dock-drawer devtools audit-ignore';
      document.body.appendChild(drawer);
    }
  }

  function toggleDrawer() {
    isOpen = !isOpen;
    updateDrawerOpenState();
  }

  function openDrawer() {
    isOpen = true;
    updateDrawerOpenState();
  }

  function closeDrawer() {
    isOpen = false;
    updateDrawerOpenState();
  }

  function updateDrawerOpenState() {
    const drawer = document.getElementById('state-dock-drawer');
    const overlay = document.getElementById('state-dock-overlay');
    if (drawer && overlay) {
      if (!isOpen) closeHelpPopovers(drawer);
      if (isOpen) {
        drawer.classList.add('open');
        overlay.classList.add('open');
      } else {
        drawer.classList.remove('open');
        overlay.classList.remove('open');
      }
    }
  }

  function updateActiveStateOnly() {
    if (!currentConfig) return false;
    const drawer = document.getElementById('state-dock-drawer');
    if (!drawer) return false;
    const body = drawer.querySelector('.state-dock-body');
    if (!body) return false;

    // 1. Update active scenario highlight & checkmark
    const activeId = (typeof currentConfig.currentState === 'function')
      ? currentConfig.currentState()
      : currentConfig.currentState;

    const items = drawer.querySelectorAll('[data-state-idx]');
    if (items.length > 0 && currentConfig.states) {
      items.forEach(item => {
        const idx = parseInt(item.getAttribute('data-state-idx'), 10);
        const st = currentConfig.states[idx];
        const isActive = st && (st.id === activeId);
        item.classList.toggle('active', Boolean(isActive));
        item.setAttribute('aria-pressed', String(Boolean(isActive)));
        const iconWrap = item.querySelector('[data-state-icon]');
        if (iconWrap) iconWrap.style.color = isActive ? '#4f46e5' : '#94a3b8';
        const check = item.querySelector('.state-dock-scenario-check');
        const cardContent = item.querySelector('.sd-card-content') || item;
        if (isActive && !check) cardContent.insertAdjacentHTML('beforeend', `<span class="state-dock-scenario-check">${ICONS.check}</span>`);
        if (!isActive && check) check.remove();
      });
    }

    // 2. Update dynamic action buttons (label, icon, primary state)
    const actionsList = currentConfig && (currentConfig.actions || currentConfig.quickActions);
    const actionBtns = drawer.querySelectorAll('[data-act-idx]');
    if (actionBtns.length > 0 && actionsList) {
      let primaryFound = false;
      actionBtns.forEach(btn => {
        const idx = parseInt(btn.getAttribute('data-act-idx'), 10);
        const act = actionsList[idx];
        if (act) {
          if (typeof act.label === 'function' || typeof act.icon === 'function') {
            const label = typeof act.label === 'function' ? act.label() : act.label;
            const iconHtml = getIconSvg(act.icon);
            const titleEl = btn.querySelector('.sd-card-title');
            if (titleEl) {
              titleEl.textContent = label;
              const iconEl = btn.querySelector('.sd-card-icon');
              if (iconEl) iconEl.innerHTML = iconHtml;
            } else {
              btn.innerHTML = `<span style="display:inline-flex;">${iconHtml}</span><span>${label}</span>`;
            }
          }
          const rawPrimary = typeof act.primary === 'function' ? act.primary() : Boolean(act.primary);
          const isPrimary = rawPrimary && !primaryFound;
          if (isPrimary) primaryFound = true;
          btn.classList.toggle('primary', Boolean(isPrimary));
          const check = btn.querySelector('.state-dock-scenario-check');
          const cardContent = btn.querySelector('.sd-card-content') || btn;
          if (isPrimary && !check) {
            cardContent.insertAdjacentHTML('beforeend', `<span class="state-dock-scenario-check">${ICONS.check}</span>`);
          } else if (!isPrimary && check) {
            check.remove();
          }
        }
      });
    }

    // 3. Update diagnostics if present
    if (typeof currentConfig.renderDiagnostics === 'function') {
      const card = drawer.querySelector('.state-dock-card');
      if (card) {
        card.innerHTML = currentConfig.renderDiagnostics();
      }
    }

    // 4. Update badge count
    const badgeCount = document.getElementById('state-dock-badge-count');
    if (badgeCount && currentConfig.states) {
      badgeCount.textContent = currentConfig.states.length;
    }

    return true;
  }

  function detectApp() {
    const path = (window.location.pathname || '').replace(/\\/g, '/');
    const hash = window.location.hash || '';
    if (typeof ScreenJump !== 'undefined' && ScreenJump.config && ScreenJump.config.app) {
      return ScreenJump.config.app;
    }
    if (path.includes('/shop') || hash.includes('/shop')) return 'shop';
    if (path.includes('/admin') || hash.includes('/admin')) return 'admin';
    return 'user';
  }

  function executeNuclearReset() {
    try {
      localStorage.clear();
      sessionStorage.clear();
    } catch (e) {
      console.warn('StateDock: Storage clear error', e);
    }
    const app = detectApp();
    let targetHash = '#/';
    if (app === 'shop') {
      targetHash = '#/shop/login';
    } else if (app === 'admin') {
      targetHash = '#/login';
    } else {
      targetHash = '#/';
    }

    try {
      const cleanPath = (window.location.pathname || '').replace(/\\/g, '/');
      const cleanUrl = cleanPath + targetHash;
      window.history.replaceState(null, '', cleanUrl);
    } catch (e) {}

    window.location.hash = targetHash;
    window.location.reload();
  }

  function renderDrawerContent() {
    ensureElements();
    const badge = document.getElementById('state-dock-badge');
    const drawer = document.getElementById('state-dock-drawer');
    const badgeCount = document.getElementById('state-dock-badge-count');
    if (drawer) {
      drawer.classList.toggle('u01-state-dock', currentConfig?.className === 'u01-state-dock');
    }
    wireHelpInteractions(drawer);

    // State Dock badge is always visible across all screens
    if (badge) badge.style.display = 'inline-flex';

    // Preserve scroll position of state-dock-body
    const existingBody = drawer ? drawer.querySelector('.state-dock-body') : null;
    const savedScrollTop = existingBody ? existingBody.scrollTop : 0;

    const hasStates = !!(currentConfig && currentConfig.states && currentConfig.states.length > 0);
    const actionsList = (currentConfig && (currentConfig.actions || currentConfig.quickActions)) ? (currentConfig.actions || currentConfig.quickActions) : null;
    const hasDiagnostics = !!(currentConfig && typeof currentConfig.renderDiagnostics === 'function');
    const activeId = (currentConfig && typeof currentConfig.currentState === 'function')
      ? currentConfig.currentState()
      : (currentConfig ? currentConfig.currentState : null);

    const count = hasStates ? currentConfig.states.length : 0;
    if (badgeCount) {
      badgeCount.textContent = count;
      badgeCount.style.display = count > 0 ? 'inline-block' : 'none';
    }

    const app = detectApp();
    const isShop = (app === 'shop');
    const isAdmin = (app === 'admin');
    const title = (currentConfig && typeof currentConfig.title === 'function')
      ? currentConfig.title()
      : ((currentConfig && currentConfig.title) || (isShop ? 'Shop Sandbox & State Dock' : (isAdmin ? 'Admin Console States & Sandbox' : 'User Booking States & Sandbox')));

    // 0. Dedicated Nuclear Wipe Reset Definition
    const resetDesc = isShop
      ? 'Completely wipe all localStorage & sessionStorage, clear suspended status, reset reservations, and reload to normal login.'
      : (isAdmin
        ? 'Completely wipe all localStorage & sessionStorage, clear admin session, reset tables and reload.'
        : 'Completely wipe all localStorage & sessionStorage, clear booking state, reset user session, and reload.');
    const resetBtnText = isShop ? 'Reset Entire Shop & Reload' : 'Reset Entire App & Reload';

    // 1. Determine available tabs and active tab
    const availableTabs = [];
    if (actionsList && actionsList.length > 0) availableTabs.push('actions');
    if (hasStates) availableTabs.push('presets');
    if (hasDiagnostics) availableTabs.push('diagnostics');

    let activeTab = currentTab || (currentConfig && currentConfig.defaultTab);
    if (!activeTab || !availableTabs.includes(activeTab)) {
      activeTab = (currentConfig && currentConfig.defaultTab && availableTabs.includes(currentConfig.defaultTab))
        ? currentConfig.defaultTab
        : (availableTabs[0] || 'actions');
      currentTab = activeTab;
    }

    const tabsHtml = (availableTabs.length > 1) ? `
      <div class="state-dock-tabs" role="tablist">
        ${availableTabs.includes('actions') ? `
          <button type="button" role="tab" class="state-dock-tab ${activeTab === 'actions' ? 'active' : ''}" data-dock-tab="actions" aria-selected="${activeTab === 'actions'}">
            <span style="display:inline-flex;">${ICONS.zap}</span>
            <span>Quick Actions</span>
            <span class="sd-tab-badge">${actionsList.length}</span>
          </button>
        ` : ''}
        ${availableTabs.includes('presets') ? `
          <button type="button" role="tab" class="state-dock-tab ${activeTab === 'presets' ? 'active' : ''}" data-dock-tab="presets" aria-selected="${activeTab === 'presets'}">
            <span style="display:inline-flex;">${ICONS.sliders}</span>
            <span>Scenario Presets</span>
            <span class="sd-tab-badge">${currentConfig.states.length}</span>
          </button>
        ` : ''}
        ${availableTabs.includes('diagnostics') ? `
          <button type="button" role="tab" class="state-dock-tab ${activeTab === 'diagnostics' ? 'active' : ''}" data-dock-tab="diagnostics" aria-selected="${activeTab === 'diagnostics'}">
            <span style="display:inline-flex;">${ICONS.activity}</span>
            <span>Diagnostics</span>
          </button>
        ` : ''}
      </div>
    ` : '';

    // 2. Actions HTML (Always Detailed with Burmese Subtitle)
    if (drawer) drawer.classList.remove('has-state-help');
    let actionsHtml = '';
    if (actionsList && actionsList.length > 0) {
      let primaryFound = false;
      actionsHtml = `
        <div class="state-dock-section">
          <div class="state-dock-label">
            <span style="color:#6366f1;display:inline-flex;">${ICONS.zap}</span>
            Quick Demo Actions
          </div>
          <div class="state-dock-actions-grid stack">
            ${actionsList.map((act, idx) => {
              const label = typeof act.label === 'function' ? act.label() : act.label;
              const iconHtml = getIconSvg(act.icon);
              const rawPrimary = typeof act.primary === 'function' ? act.primary() : !!act.primary;
              const isPrimary = rawPrimary && !primaryFound;
              if (isPrimary) primaryFound = true;
              const helpText = getHelpText(act);
              const showInlineSub = !!helpText;
              return `
                <button type="button" class="state-dock-action-btn ${isPrimary ? 'primary' : ''} ${showInlineSub ? 'has-sub' : ''}" data-act-idx="${idx}">
                  <span class="sd-card-content">
                    <span class="sd-card-icon">${iconHtml}</span>
                    <span class="sd-card-text">
                      <span class="sd-card-title">${label}</span>
                      ${showInlineSub ? `<span class="sd-card-subtitle">${escapeHtml(helpText)}</span>` : ''}
                    </span>
                    ${isPrimary ? `<span class="state-dock-scenario-check">${ICONS.check}</span>` : ''}
                  </span>
                </button>
              `;
            }).join('')}
          </div>
        </div>
      `;
    }

    // 3. Scenarios HTML (Always Detailed with Burmese Subtitle)
    let scenariosHtml = '';
    if (hasStates) {
      scenariosHtml = `
        <div class="state-dock-section">
          <div class="state-dock-label">
            <span style="color:#6366f1;display:inline-flex;">${ICONS.sliders}</span>
            Simulation Scenario Presets
          </div>
          <div class="state-dock-scenarios-list">
            ${currentConfig.states.map((st, idx) => {
              const isActive = (st.id === activeId);
              const label = typeof st.label === 'function' ? st.label() : st.label;
              const iconHtml = getIconSvg(st.icon) || ICONS.sliders;
              const helpText = getHelpText(st);
              const showInlineSub = !!helpText;
              return `
                <button type="button" class="state-dock-scenario-item ${isActive ? 'active' : ''} ${showInlineSub ? 'has-sub' : ''}" data-state-idx="${idx}" aria-pressed="${isActive ? 'true' : 'false'}">
                  <span class="sd-card-content">
                    <span data-state-icon class="sd-card-icon" style="color:${isActive ? '#4f46e5' : '#94a3b8'};">${iconHtml}</span>
                    <span class="sd-card-text">
                      <span class="sd-card-title">${label}</span>
                      ${showInlineSub ? `<span class="sd-card-subtitle">${escapeHtml(helpText)}</span>` : ''}
                    </span>
                    ${isActive ? `<span class="state-dock-scenario-check">${ICONS.check}</span>` : ''}
                  </span>
                </button>
              `;
            }).join('')}
          </div>
        </div>
      `;
    }

    // 4. Diagnostics HTML
    let diagnosticsHtml = '';
    if (currentConfig && typeof currentConfig.renderDiagnostics === 'function') {
      diagnosticsHtml = `
        <div class="state-dock-section">
          <div class="state-dock-label">
            <span style="color:#6366f1;display:inline-flex;">${ICONS.activity}</span>
            Active Diagnostics
          </div>
          <div class="state-dock-card">
            ${currentConfig.renderDiagnostics()}
          </div>
        </div>
      `;
    }

    // 5. Active Tab Body Content
    let activeBodyHtml = '';
    if (activeTab === 'actions') {
      activeBodyHtml = actionsHtml;
    } else if (activeTab === 'presets') {
      activeBodyHtml = scenariosHtml;
    } else if (activeTab === 'diagnostics') {
      activeBodyHtml = diagnosticsHtml;
    }

    drawer.innerHTML = `
      <!-- Header -->
      <div class="state-dock-header">
        <h3 class="state-dock-header-title">
          <span style="color:#818cf8;display:inline-flex;">${ICONS.sliders}</span>
          <span>${title}</span>
        </h3>
        <div class="state-dock-header-controls">
          ${currentConfig?.headerTag === false ? '' : '<span class="state-dock-header-tag">Sandbox</span>'}
          <button type="button" class="state-dock-close-btn" id="state-dock-close-btn" title="Close Drawer" aria-label="Close demo states">
            ${ICONS.x}
          </button>
        </div>
      </div>

      <!-- Tab Navigation Bar -->
      ${tabsHtml}

      <!-- Body -->
      <div class="state-dock-body">
        ${activeBodyHtml}
      </div>

      <!-- Sticky Bottom Footer -->
      <div class="state-dock-footer">
        <button type="button" id="sd-btn-nuclear-reset" title="${escapeHtml(resetDesc)}">
          <span style="display:inline-flex;">${ICONS.refresh}</span>
          <span>${resetBtnText}</span>
        </button>
      </div>
    `;

    // Tab button click listeners
    drawer.querySelectorAll('[data-dock-tab]').forEach(tabBtn => {
      tabBtn.onclick = (e) => {
        e.stopPropagation();
        const targetBtn = e.target.closest('[data-dock-tab]') || tabBtn;
        const targetTab = targetBtn.getAttribute('data-dock-tab');
        if (targetTab && targetTab !== currentTab) {
          currentTab = targetTab;
          try {
            sessionStorage.setItem('ez_state_dock_tab', targetTab);
          } catch (err) {}
          renderDrawerContent();
        }
      };
    });

    // Close button
    const closeBtn = document.getElementById('state-dock-close-btn');
    if (closeBtn) {
      closeBtn.onclick = () => closeDrawer();
    }

    // Nuclear Reset Button Listener
    const btnNuclear = document.getElementById('sd-btn-nuclear-reset');
    if (btnNuclear) {
      btnNuclear.onclick = (e) => {
        e.stopPropagation();
        executeNuclearReset();
      };
    }

    // Action button clicks
    drawer.querySelectorAll('[data-act-idx]').forEach(btn => {
      btn.onclick = (e) => {
        e.stopPropagation();
        const idx = parseInt(btn.getAttribute('data-act-idx'), 10);
        const actionsList = (currentConfig && (currentConfig.actions || currentConfig.quickActions)) ? (currentConfig.actions || currentConfig.quickActions) : null;
        const act = actionsList ? actionsList[idx] : null;
        const actionFn = act && (typeof act.action === 'function' ? act.action : (typeof act.onClick === 'function' ? act.onClick : null));
        if (actionFn) {
          actionFn();
          if (!updateActiveStateOnly()) {
            renderDrawerContent();
          }
        }
      };
    });

    // Scenario item clicks
    drawer.querySelectorAll('[data-state-idx]').forEach(item => {
      item.onclick = (e) => {
        e.stopPropagation();
        const idx = parseInt(item.getAttribute('data-state-idx'), 10);
        const st = (currentConfig && currentConfig.states) ? currentConfig.states[idx] : null;
        if (st && typeof st.apply === 'function') {
          st.apply();
          if (!updateActiveStateOnly()) {
            renderDrawerContent();
          }
        }
      };
    });

    // Restore scroll position so live data updates or state switches don't jump to top
    const newBody = drawer.querySelector('.state-dock-body');
    if (newBody && savedScrollTop > 0) {
      newBody.scrollTop = savedScrollTop;
      requestAnimationFrame(() => {
        if (newBody && newBody.scrollTop !== savedScrollTop) {
          newBody.scrollTop = savedScrollTop;
        }
      });
    }
  }

  function getActiveModalStates() {
    const elB = document.getElementById('s09b-new-booking-modal') || document.getElementById('s09b-modal-shell') || document.getElementById('s09b-screen');
    const elA = document.getElementById('s09a-detail-modal') || document.getElementById('s09a-modal-shell');
    if (elA && elB) {
      const pos = elA.compareDocumentPosition(elB);
      if (pos & Node.DOCUMENT_POSITION_FOLLOWING) {
        return (window.ScreenS09B && window.ScreenS09B.demoStates) || (window.ScreenS09B && window.ScreenS09B.demoStates) || window.ScreenS09BDemoStates || window.ScreenS09BDemoStates;
      } else {
        return (window.ScreenS09A && window.ScreenS09A.demoStates) ? window.ScreenS09A.demoStates : (window.ScreenS09ADemoStates || window.ScreenS09ADemoStates);
      }
    }
    if (elB && ((window.ScreenS09B && window.ScreenS09B.demoStates) || (window.ScreenS09B && window.ScreenS09B.demoStates) || window.ScreenS09BDemoStates || window.ScreenS09BDemoStates)) {
      return (window.ScreenS09B && window.ScreenS09B.demoStates) || (window.ScreenS09B && window.ScreenS09B.demoStates) || window.ScreenS09BDemoStates || window.ScreenS09BDemoStates;
    }
    if (elA && ((window.ScreenS09A && window.ScreenS09A.demoStates) || window.ScreenS09ADemoStates || window.ScreenS09ADemoStates)) {
      return (window.ScreenS09A && window.ScreenS09A.demoStates) ? window.ScreenS09A.demoStates : (window.ScreenS09ADemoStates || window.ScreenS09ADemoStates);
    }
    if (document.getElementById('u11-account-settings-container') && ((window.ScreenU11 && window.ScreenU11.demoStates) || window.ScreenU11DemoStates)) {
      return (window.ScreenU11 && window.ScreenU11.demoStates) || window.ScreenU11DemoStates;
    }
    return null;
  }

  function setStates(config) {
    const activeModalConfig = getActiveModalStates();
    if (activeModalConfig && config && config !== activeModalConfig) {
      // Guard: An active modal is mounted in DOM; prevent background screen from overriding modal demo states
      return;
    }
    const isSameConfig = (currentConfig === config);
    currentConfig = config;
    const drawer = document.getElementById('state-dock-drawer');
    if (drawer) {
      drawer.classList.toggle('u01-state-dock', currentConfig?.className === 'u01-state-dock');
    }
    const body = drawer?.querySelector('.state-dock-body');
    if (isSameConfig && body) {
      updateActiveStateOnly();
    } else {
      renderDrawerContent();
    }
  }

  function clearStates() {
    currentConfig = null;
    renderDrawerContent();
  }

  function register(screenId, config) {
    if (!screenId) return;
    registry[screenId] = config;
    checkCurrentScreen();
  }

  function checkCurrentScreen() {
    const hash = window.location.hash || '';

    // ── Priority 1: Modal DOM presence (must run BEFORE hash checks)
    // Modals render as overlays on top of an underlying route (e.g. S-09-B opens
    // at #/shop/ledger). If we check the hash first, the ledger route wins and
    // overwrites the modal's demo states. Check DOM first so modals always win.
    let found = getActiveModalStates();

    if (!found) {
      // ── Priority 2: ScreenJump current screen resolution (exact screen ID match)
      if (typeof ScreenJump !== 'undefined' && typeof ScreenJump.getCurrentScreen === 'function') {
        const cur = ScreenJump.getCurrentScreen();
        if (cur && cur.id && registry[cur.id]) {
          found = registry[cur.id];
        }
      }
    }

    if (!found) {
      // ── Priority 3: Registry specific matching (sorted by key specificity / length descending)
      const sortedKeys = Object.keys(registry).sort((a, b) => b.length - a.length);
      for (const key of sortedKeys) {
        if (!key) continue;
        // Avoid greedy prefix match on '/s/' when specific subpaths exist
        if ((key === '/s/' || key === '/s') && (hash.includes('/book') || hash.includes('/confirm') || hash.includes('/complete') || hash.includes('/info'))) {
          continue;
        }
        if (hash.includes(key)) {
          found = registry[key];
          break;
        }
      }
    }

    if (!found) {
      // ── Priority 4: Exact route pattern matching for User App (U-01 ~ U-05)
      const cleanHash = (hash || '').split('?')[0].replace(/^#\/(?:user-yoyaku|user)\//, '#/');
      if (/\/s\/[^/?#]+\/book\/?$/.test(cleanHash) && registry['U-02']) {
        found = registry['U-02'];
      } else if (/\/s\/[^/?#]+\/confirm\/?$/.test(cleanHash) && registry['U-03']) {
        found = registry['U-03'];
      } else if (/\/s\/[^/?#]+\/complete\/?$/.test(cleanHash) && registry['U-04']) {
        found = registry['U-04'];
      } else if (/\/s\/[^/?#]+\/info\/?$/.test(cleanHash) && registry['U-05']) {
        found = registry['U-05'];
      } else if (/\/s\/[^/?#]+\/?$/.test(cleanHash) && registry['U-01']) {
        found = registry['U-01'];
      }
    }

    if (!found) {
      // ── Priority 5: Hash-based route detection (fallback)
      if ((hash.includes('/shop/new-booking') || hash.includes('new-booking') || hash.includes('s09b')) && (window.ScreenS09B || window.ScreenS09B) && ((window.ScreenS09B && window.ScreenS09B.demoStates) || (window.ScreenS09B && window.ScreenS09B.demoStates))) {
        found = (window.ScreenS09B && window.ScreenS09B.demoStates) || (window.ScreenS09B && window.ScreenS09B.demoStates);
      } else if (hash.includes('/shop/login') && (window.ScreenS02Login || window.ScreenS11) && ((window.ScreenS02Login && window.ScreenS02Login.demoStates) || (window.ScreenS11 && window.ScreenS11.demoStates))) {
        found = (window.ScreenS02Login && window.ScreenS02Login.demoStates) || (window.ScreenS11 && window.ScreenS11.demoStates);
      } else if ((hash.includes('/reset-password') || hash.includes('/shop/reset-password') || hash.includes('/shop/password-reset') || hash.includes('s02a') || document.getElementById('s02a-password-reset-screen')) && (window.ScreenS02PasswordReset || window.ScreenS02A) && ((window.ScreenS02PasswordReset && window.ScreenS02PasswordReset.demoStates) || (window.ScreenS02A && window.ScreenS02A.demoStates))) {
        found = (window.ScreenS02PasswordReset && window.ScreenS02PasswordReset.demoStates) || (window.ScreenS02A && window.ScreenS02A.demoStates);
      } else if ((hash.includes('/shop/security') || hash.includes('/admin/security')) && (window.ScreenS03 || window.ScreenS03DemoStates) && ((window.ScreenS03 && window.ScreenS03.demoStates) || window.ScreenS03DemoStates)) {
        found = (window.ScreenS03 && window.ScreenS03.demoStates) || window.ScreenS03DemoStates;
      } else if (hash.includes('/shop/ledger') && (window.ScreenS09 || window.ScreenS09DemoStates)) {
        found = (window.ScreenS09 && window.ScreenS09.demoStates) ? window.ScreenS09.demoStates : window.ScreenS09DemoStates;
      } else if ((hash.includes('/shop/booking-link') || hash.includes('/shop/qr') || hash.includes('/shop/staff-tables')) && window.ScreenS08 && window.ScreenS08.demoStates) {
        found = window.ScreenS08.demoStates;
      } else if ((hash.includes('/shop/dashboard') || hash === '' || hash === '#/' || hash === '#/shop') && window.ScreenS01 && window.ScreenS01.demoStates) {
        found = window.ScreenS01.demoStates;
      } else if ((hash.includes('manual-booking') || hash.includes('/shop/manual-booking') || hash.includes('s10') || document.getElementById('s10-form')) && window.ScreenS10 && window.ScreenS10.demoStates) {
        found = window.ScreenS10.demoStates;
      } else if ((hash.includes('add-branch') || hash.includes('/shop/add-branch') || hash.includes('add-shop') || hash.includes('/shop/add-shop') || hash.includes('s23') || hash.includes('branch') || document.getElementById('s23-branch-form') || document.querySelector('.s23-wrapper') || document.querySelector('.s23-container')) && window.ScreenS23 && window.ScreenS23.demoStates) {
        found = window.ScreenS23.demoStates;
      } else if ((hash.includes('/shop/tables') || hash.includes('s21') || hash.includes('s06')) && (window.ScreenS06Tables || window.ScreenS21) && (window.ScreenS06Tables || window.ScreenS21).demoStates) {
        found = (window.ScreenS06Tables || window.ScreenS21).demoStates;
      } else if ((hash.includes('/shop/shop-info') || hash.includes('s07') || document.getElementById('shop-name')) && (window.ScreenS07ShopInfo || window.ScreenS07) && (window.ScreenS07ShopInfo || window.ScreenS07).demoStates) {
        found = (window.ScreenS07ShopInfo || window.ScreenS07).demoStates;
      } else if ((hash.includes('/shop/availability') || hash.includes('s05') || hash.includes('s04') || document.getElementById('s04-tab-sec1') || document.getElementById('s05-tab-sec1')) && (window.ScreenS05Availability || window.ScreenS05 || window.ScreenS04) && (window.ScreenS05Availability || window.ScreenS05 || window.ScreenS04).demoStates) {
        found = (window.ScreenS05Availability || window.ScreenS05 || window.ScreenS04).demoStates;
      } else if ((hash.includes('/shop/staff-accounts') || hash.includes('s22') || document.getElementById('s22-invite-modal')) && (window.ScreenS04Staff || window.ScreenS22) && (window.ScreenS04Staff || window.ScreenS22).demoStates) {
        found = (window.ScreenS04Staff || window.ScreenS22).demoStates;
      } else if ((hash.includes('/settings') || hash.includes('/account') || document.getElementById('u11-account-settings-container')) && ((window.ScreenU11 && window.ScreenU11.demoStates) || window.ScreenU11DemoStates)) {
        found = (window.ScreenU11 && window.ScreenU11.demoStates) || window.ScreenU11DemoStates;
      }
    }

    if (found) {
      setStates(found);
    } else {
      // Guard: if current screen is mounted in the DOM and already set its demoStates, keep it active
      if (currentConfig && (
        (document.getElementById('s02a-password-reset-screen') && ((window.ScreenS02PasswordReset && currentConfig === window.ScreenS02PasswordReset.demoStates) || (window.ScreenS02A && currentConfig === window.ScreenS02A.demoStates) || currentConfig === window.ScreenS02PasswordResetDemoStates)) ||
        ((document.getElementById('s09b-new-booking-modal') || document.getElementById('s09b-modal-shell') || document.getElementById('s09b-screen')) && (currentConfig === (window.ScreenS09B && window.ScreenS09B.demoStates) || currentConfig === (window.ScreenS09B && window.ScreenS09B.demoStates) || currentConfig === window.ScreenS09BDemoStates || currentConfig === window.ScreenS09BDemoStates)) ||
        (document.getElementById('s09a-detail-modal') && ((window.ScreenS09A && currentConfig === window.ScreenS09A.demoStates) || currentConfig === window.ScreenS09ADemoStates || currentConfig === window.ScreenS09ADemoStates)) ||
        (document.getElementById('u11-account-settings-container') && ((window.ScreenU11 && currentConfig === window.ScreenU11.demoStates) || currentConfig === window.ScreenU11DemoStates)) ||
        (window.ScreenS23 && currentConfig === window.ScreenS23.demoStates && (document.getElementById('s23-branch-form') || document.querySelector('.s23-wrapper') || document.querySelector('.s23-container'))) ||
        (window.ScreenS10 && currentConfig === window.ScreenS10.demoStates && document.getElementById('s10-form')) ||
        (window.ScreenS21 && currentConfig === window.ScreenS21.demoStates) ||
        ((window.ScreenS07ShopInfo || window.ScreenS07) && currentConfig === (window.ScreenS07ShopInfo || window.ScreenS07).demoStates && document.getElementById('shop-name')) ||
        ((window.ScreenS05Availability || window.ScreenS05 || window.ScreenS04) && currentConfig === (window.ScreenS05Availability || window.ScreenS05 || window.ScreenS04).demoStates && (document.getElementById('s04-tab-sec1') || document.getElementById('s05-tab-sec1') || document.querySelector('.s04-step-pills-wrap'))) ||
        ((window.ScreenS03 || window.ScreenS03DemoStates) && (currentConfig === (window.ScreenS03 && window.ScreenS03.demoStates) || currentConfig === window.ScreenS03DemoStates) && document.querySelector('.s03-wrapper'))
      )) {
        return;
      }
      clearStates();
    }
  }

  function init() {
    ensureElements();
    if (typeof window !== 'undefined') {
      if (window.ScreenS03 && window.ScreenS03.demoStates) {
        registry['S-03'] = registry['S-03'] || window.ScreenS03.demoStates;
        registry['/shop/security'] = registry['/shop/security'] || window.ScreenS03.demoStates;
        registry['security'] = registry['security'] || window.ScreenS03.demoStates;
      }
    }
    renderDrawerContent();

    window.addEventListener('hashchange', () => {
      setTimeout(checkCurrentScreen, 50);
    });

    // Global keyboard shortcut: Escape to close
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && isOpen) {
        closeDrawer();
      }
    });

    // Multi-pass check on boot to catch slow DOM/script loads
    [0, 50, 150, 300, 600].forEach(delay => {
      setTimeout(checkCurrentScreen, delay);
    });
  }

  return {
    init,
    register,
    setStates,
    clearStates,
    refresh: () => renderDrawerContent(),
    toggleDrawer,
    openDrawer,
    closeDrawer,
    checkCurrentScreen,
    getConfig: () => currentConfig,
    getRegistry: () => registry,
    resetAll: executeNuclearReset
  };
});

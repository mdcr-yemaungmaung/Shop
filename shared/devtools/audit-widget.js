/**
 * ============================================================================
 * EzBookNow Shared DevTools — Ultra-Refined Floating Glass Usability Inspector
 * ============================================================================
 * High-End Raycast/Linear-grade In-Browser Usability & Design Inspector:
 * - Floating Frosted Glass Card (width: 420px, max-height: 620px, deep blur 28px).
 * - Stacked Edge-Peek Floating Trigger Badge (bottom: 64px, right: 0px).
 * - Draggable Header with Screen Boundary Clamping & Smooth Momentum.
 * - One-Click Minimize / Expand Toggle (Compact Mini Mode vs Full Inspector).
 * - Real-Time Search & Category Filter Chips with Dynamic Match Counters.
 * - Interactive Scroll-to-Element & Live Bounding Box with Category Pin Badge.
 * - 100% Rule #3 Compliant: Crisp Lucide Vector SVGs (Zero Raw Emojis).
 * - Rule-Enforcing 1-Click "Copy AI Fix Prompt" and "Download MD Report".
 * ============================================================================
 */

(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.EzAuditWidget = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  if (document.getElementById('ez-audit-host')) return;

  // ==========================================================================
  // 1. SELF-CONTAINED LUCIDE VECTOR SVGS (Rule #3 Compliance)
  // ==========================================================================
  const SVG_ICONS = {
    shieldCheck: `<svg class="ez-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/></svg>`,
    scan: `<svg class="ez-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7V5a2 2 0 0 1 2-2h2"/><path d="M17 3h2a2 2 0 0 1 2 2v2"/><path d="M21 17v2a2 2 0 0 1-2 2h-2"/><path d="M7 21H5a2 2 0 0 1-2-2v-2"/><circle cx="12" cy="12" r="3"/><path d="m16 16-1.9-1.9"/></svg>`,
    rotateCw: `<svg class="ez-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/></svg>`,
    minimize: `<svg class="ez-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="4" x2="20" y1="12" y2="12"/></svg>`,
    maximize: `<svg class="ez-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="14" height="14" x="5" y="5" rx="2"/><path d="M15 3h6v6"/><path d="m21 3-7 7"/></svg>`,
    x: `<svg class="ez-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>`,
    search: `<svg class="ez-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>`,
    copy: `<svg class="ez-icon" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>`,
    download: `<svg class="ez-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" y2="3"/></svg>`,
    check: `<svg class="ez-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`,
    target: `<svg class="ez-icon" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>`,
    sparkles: `<svg class="ez-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z"/></svg>`,
    chevronDown: `<svg class="ez-icon" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>`
  };

  const EMOJI_LUCIDE_MAP = {
    '🔥': { icon: 'flame', desc: 'Flame / Hot' },
    '✨': { icon: 'sparkles', desc: 'Sparkles / AI' },
    '🍽️': { icon: 'utensils', desc: 'Utensils / Dining' },
    '🍴': { icon: 'utensils', desc: 'Utensils' },
    '🍛': { icon: 'soup', desc: 'Soup / Curry' },
    '🍲': { icon: 'soup', desc: 'Hot Pot' },
    '🍸': { icon: 'wine', desc: 'Cocktail' },
    '🍷': { icon: 'wine', desc: 'Wine' },
    '🍺': { icon: 'beer', desc: 'Beer' },
    '☕': { icon: 'coffee', desc: 'Coffee' },
    '⭐': { icon: 'star', desc: 'Star Rating' },
    '🌟': { icon: 'star', desc: 'Star' },
    '📍': { icon: 'map-pin', desc: 'Location' },
    '📅': { icon: 'calendar', desc: 'Calendar' },
    '🕒': { icon: 'clock', desc: 'Clock' },
    '⏰': { icon: 'clock', desc: 'Schedule' },
    '👤': { icon: 'user', desc: 'User' },
    '👥': { icon: 'users', desc: 'Guests' },
    '💳': { icon: 'credit-card', desc: 'Card' },
    '🔍': { icon: 'search', desc: 'Search' },
    '⚡': { icon: 'zap', desc: 'Instant' },
    '🏷️': { icon: 'tag', desc: 'Tag' },
    '🎉': { icon: 'party-popper', desc: 'Party' },
    '🍰': { icon: 'cake', desc: 'Cake' },
    '🍣': { icon: 'fish', desc: 'Sushi' },
    '🍕': { icon: 'pizza', desc: 'Pizza' },
    '🍔': { icon: 'sandwich', desc: 'Burger' },
    '🥗': { icon: 'salad', desc: 'Salad' },
    '🍜': { icon: 'soup', desc: 'Ramen' },
    '🥩': { icon: 'drumstick', desc: 'Meat' },
    '🍾': { icon: 'wine', desc: 'Champagne' },
    '❤️': { icon: 'heart', desc: 'Favorite' }
  };

  // ==========================================================================
  // 2. ULTRA-REFINED FROSTED GLASS STYLES
  // ==========================================================================
  const INLINE_CSS = `
    #ez-audit-host {
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Plus Jakarta Sans', sans-serif;
      font-size: 13.5px;
      line-height: 1.5;
      color: #f8fafc;
      box-sizing: border-box;
      position: static;
      z-index: 9999990;
      -webkit-font-smoothing: antialiased;
    }
    :where(#ez-audit-host, #ez-audit-host *) {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }
    .ez-icon {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      vertical-align: middle;
      flex-shrink: 0;
    }

    /* Custom Scrollbars */
    #ez-audit-host ::-webkit-scrollbar {
      width: 7px;
      height: 7px;
    }
    #ez-audit-host ::-webkit-scrollbar-track {
      background: rgba(15, 23, 42, 0.6);
      border-radius: 999px;
    }
    #ez-audit-host ::-webkit-scrollbar-thumb {
      background: rgba(100, 116, 139, 0.5);
      border-radius: 999px;
      border: 2px solid transparent;
      background-clip: padding-box;
    }
    #ez-audit-host ::-webkit-scrollbar-thumb:hover {
      background: rgba(148, 163, 184, 0.85);
    }

    /* --- Stacked Edge-Peek Floating Trigger Badge --- */
    #ez-audit-badge {
      position: fixed;
      bottom: 64px;
      right: 0px;
      background: var(--sj-badge-bg, linear-gradient(135deg, #0b0f19 0%, #1e1b4b 100%));
      color: #ffffff;
      padding: 7px 14px 7px 12px;
      border-radius: 20px 0 0 20px;
      font-family: 'Outfit', 'Inter', sans-serif;
      font-size: 12px;
      font-weight: 700;
      letter-spacing: 0.02em;
      z-index: 9999992;
      box-shadow: -2px 4px 18px rgba(15, 23, 42, 0.5), 0 0 0 1px var(--sj-badge-ring, #6366f1);
      backdrop-filter: blur(14px);
      -webkit-backdrop-filter: blur(14px);
      cursor: pointer;
      user-select: none;
      touch-action: none;
      opacity: 0.8;
      transform: translateX(calc(100% - 38px));
      transition: opacity 0.22s cubic-bezier(0.16, 1, 0.3, 1), transform 0.25s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.22s ease, border-radius 0.2s ease;
      display: inline-flex;
      align-items: center;
      gap: 7px;
    }
    #ez-audit-badge:hover,
    #ez-audit-badge.dragging {
      opacity: 1;
      transform: translateX(0);
      box-shadow: -4px 6px 26px rgba(15, 23, 42, 0.75), 0 0 0 2px var(--sj-badge-hover-ring, #818cf8);
    }
    #ez-audit-badge.detached {
      border-radius: 20px;
      transform: none;
      opacity: 0.9;
      box-shadow: 0 4px 18px rgba(15, 23, 42, 0.5), 0 0 0 1.5px var(--sj-badge-ring, #6366f1);
    }
    #ez-audit-badge.detached:hover,
    #ez-audit-badge.detached.dragging {
      opacity: 1;
      transform: translateY(-2px);
      box-shadow: 0 8px 26px rgba(15, 23, 42, 0.75), 0 0 0 2px var(--sj-badge-hover-ring, #818cf8);
    }
    @media (max-width: 768px) {
      #ez-audit-badge {
        bottom: calc(var(--mobile-nav-height, 56px) + 56px);
        font-size: 11px;
        padding: 6px 12px 6px 10px;
      }
    }
    .ez-badge-score-pill {
      font-size: 10.5px;
      font-weight: 800;
      padding: 2px 8px;
      border-radius: 999px;
      letter-spacing: 0.3px;
    }
    .ez-score-poor { background: #ef4444; color: #fff; }
    .ez-score-avg { background: #f59e0b; color: #fff; }
    .ez-score-good { background: #10b981; color: #fff; }

    /* --- High-End Floating Frosted Glass Window --- */
    #ez-audit-panel {
      position: fixed;
      top: 20px;
      right: 24px;
      width: 500px;
      max-width: calc(100vw - 32px);
      max-height: min(740px, 85vh);
      background: rgba(13, 18, 30, 0.94);
      backdrop-filter: blur(28px) saturate(190%);
      -webkit-backdrop-filter: blur(28px) saturate(190%);
      border: 1px solid rgba(255, 255, 255, 0.14);
      border-radius: 18px;
      box-shadow: inset 0 1px 1px 0 rgba(255, 255, 255, 0.2), 0 25px 60px -15px rgba(0, 0, 0, 0.88), 0 0 0 1px rgba(255, 255, 255, 0.08);
      z-index: 9999995;
      display: flex;
      flex-direction: column;
      overflow: hidden;
      opacity: 0;
      pointer-events: none;
      transform: scale(0.96) translateY(8px);
      transition: opacity 0.22s cubic-bezier(0.16, 1, 0.3, 1), transform 0.22s cubic-bezier(0.16, 1, 0.3, 1), max-height 0.25s ease, width 0.25s ease;
    }
    #ez-audit-panel.open {
      opacity: 1;
      pointer-events: auto;
      transform: scale(1) translateY(0);
    }
    #ez-audit-panel.minimized {
      height: 50px !important;
      max-height: 50px !important;
      width: auto !important;
      min-width: 440px !important;
      max-width: calc(100vw - 32px) !important;
      border-radius: 14px;
    }
    #ez-audit-panel.minimized .ez-panel-header {
      padding: 8px 14px;
      height: 100%;
      border-bottom: none;
    }
    #ez-audit-panel.minimized .ez-panel-body,
    #ez-audit-panel.minimized .ez-panel-controls,
    #ez-audit-panel.minimized .ez-panel-footer,
    #ez-audit-panel.minimized .ez-score-hero {
      display: none !important;
    }

    /* Mobile Bottom Sheet Drawer (< 768px) */
    @media (max-width: 768px) {
      #ez-audit-panel {
        top: auto !important;
        bottom: 0 !important;
        left: 0 !important;
        right: 0 !important;
        width: 100vw !important;
        max-width: 100vw !important;
        max-height: 84vh !important;
        border-radius: 22px 22px 0 0 !important;
        border-bottom: none !important;
        border-left: none !important;
        border-right: none !important;
        transform: translateY(100%);
        box-shadow: 0 -10px 40px rgba(0, 0, 0, 0.85);
      }
      #ez-audit-panel.open {
        transform: translateY(0);
      }
      #ez-audit-panel.minimized {
        height: 52px !important;
        max-height: 52px !important;
        width: 100vw !important;
        min-width: 100vw !important;
        border-radius: 18px 18px 0 0 !important;
      }
      #ez-audit-panel.minimized .ez-panel-header {
        padding: 8px 12px;
      }
      #ez-audit-panel.minimized .ez-header-full-title {
        display: none !important;
      }
      #ez-audit-panel.minimized .ez-header-short-title {
        display: inline !important;
      }
      .ez-mobile-handle-bar {
        display: block !important;
      }
    }
    .ez-mobile-handle-bar {
      display: none;
      width: 38px;
      height: 4px;
      background: rgba(255, 255, 255, 0.35);
      border-radius: 999px;
      margin: 8px auto 2px auto;
    }

    /* Draggable Header */
    .ez-panel-header {
      padding: 14px 18px;
      background: linear-gradient(180deg, rgba(255, 255, 255, 0.06) 0%, rgba(255, 255, 255, 0.02) 100%);
      border-bottom: 1px solid rgba(255, 255, 255, 0.1);
      display: flex;
      align-items: center;
      justify-content: space-between;
      cursor: grab;
      user-select: none;
      flex-shrink: 0;
    }
    .ez-panel-header:active {
      cursor: grabbing;
    }
    .ez-header-left {
      display: flex;
      align-items: center;
      gap: 8px;
      min-width: 0;
    }
    .ez-header-icon-badge {
      width: 28px;
      height: 28px;
      border-radius: 8px;
      background: linear-gradient(135deg, #6366f1 0%, #4f46e5 100%);
      color: #fff;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 2px 10px rgba(99, 102, 241, 0.45);
      flex-shrink: 0;
    }
    .ez-header-title {
      font-size: 14px;
      font-weight: 800;
      color: #ffffff;
      font-family: 'Outfit', sans-serif;
      letter-spacing: -0.2px;
      white-space: nowrap;
      line-height: 1;
    }
    .ez-header-short-title {
      display: none;
    }
    .ez-header-full-title {
      display: inline;
    }
    .ez-header-tag {
      font-size: 11px;
      font-weight: 700;
      padding: 2px 7px;
      border-radius: 6px;
      background: rgba(99, 102, 241, 0.22);
      color: #c7d2fe;
      border: 1px solid rgba(99, 102, 241, 0.4);
      letter-spacing: 0.3px;
      white-space: nowrap;
      line-height: 1.2;
    }
    /* Header Controls */
    .ez-header-right {
      display: flex;
      align-items: center;
      gap: 6px;
      flex-shrink: 0;
    }
    .ez-btn-glass {
      background: rgba(255, 255, 255, 0.07);
      border: 1px solid rgba(255, 255, 255, 0.12);
      color: #cbd5e1;
      cursor: pointer;
      width: 32px;
      height: 32px;
      border-radius: 8px;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.15s ease;
    }
    .ez-btn-glass:hover {
      background: rgba(255, 255, 255, 0.18);
      color: #fff;
      border-color: rgba(255, 255, 255, 0.25);
      transform: translateY(-1px);
    }

    /* Score Summary Hero */
    .ez-score-hero {
      padding: 12px 18px;
      background: linear-gradient(180deg, rgba(255, 255, 255, 0.03) 0%, rgba(0, 0, 0, 0.25) 100%);
      border-bottom: 1px solid rgba(255, 255, 255, 0.08);
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-shrink: 0;
      gap: 14px;
    }
    .ez-score-left {
      display: flex;
      align-items: baseline;
      gap: 4px;
    }
    .ez-score-number {
      font-size: 30px;
      font-weight: 900;
      font-family: 'Outfit', sans-serif;
      line-height: 1;
      letter-spacing: -0.5px;
    }
    .ez-score-sub {
      font-size: 13px;
      color: #94a3b8;
      font-weight: 700;
    }
    .ez-sev-chips {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      align-items: center;
      font-size: 11px;
      font-weight: 700;
    }
    .ez-sev-chip {
      padding: 4px 10px;
      border-radius: 7px;
      background: rgba(255, 255, 255, 0.06);
      display: inline-flex;
      align-items: center;
      gap: 4px;
      cursor: pointer;
      user-select: none;
      transition: all 0.15s ease;
    }
    .ez-sev-chip:hover {
      transform: translateY(-1px);
      filter: brightness(1.2);
    }
    .ez-sev-chip.active {
      box-shadow: 0 0 0 2px #ffffff, 0 2px 8px rgba(0, 0, 0, 0.4);
      filter: brightness(1.35);
      font-weight: 800;
    }
    .ez-sev-crit { color: #fca5a5; background: rgba(239, 68, 68, 0.18); border: 1px solid rgba(239, 68, 68, 0.45); }
    .ez-sev-maj { color: #fdba74; background: rgba(249, 115, 22, 0.18); border: 1px solid rgba(249, 115, 22, 0.45); }
    .ez-sev-min { color: #fde047; background: rgba(234, 179, 8, 0.18); border: 1px solid rgba(234, 179, 8, 0.45); }
    .ez-sev-sug { color: #cbd5e1; background: rgba(148, 163, 184, 0.18); border: 1px solid rgba(148, 163, 184, 0.38); }

    /* Controls Bar: Search & Category Chips */
    .ez-panel-controls {
      padding: 12px 18px;
      background: rgba(0, 0, 0, 0.3);
      border-bottom: 1px solid rgba(255, 255, 255, 0.08);
      display: flex;
      flex-direction: column;
      gap: 10px;
      flex-shrink: 0;
    }
    .ez-search-box {
      position: relative;
      display: flex;
      align-items: center;
    }
    .ez-search-icon {
      position: absolute;
      left: 12px;
      color: #94a3b8;
      pointer-events: none;
      display: flex;
    }
    .ez-search-input {
      width: 100%;
      height: 36px;
      background: rgba(15, 23, 42, 0.65);
      border: 1px solid rgba(255, 255, 255, 0.12);
      border-radius: 9px;
      padding: 0 34px 0 42px;
      color: #ffffff;
      font-size: 13px;
      font-family: inherit;
      outline: none;
      transition: all 0.15s ease;
    }
    .ez-search-input::placeholder {
      color: #94a3b8;
    }
    .ez-search-input:focus {
      border-color: #818cf8;
      background: rgba(15, 23, 42, 0.85);
      box-shadow: 0 0 0 2px rgba(99, 102, 241, 0.25);
    }
    .ez-search-clear-btn {
      position: absolute;
      right: 10px;
      background: none;
      border: none;
      color: #94a3b8;
      cursor: pointer;
      padding: 4px;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 4px;
      transition: color 0.15s ease;
    }
    .ez-search-clear-btn:hover {
      color: #fff;
    }
    .ez-filter-chips {
      display: flex;
      flex-wrap: nowrap;
      overflow-x: auto;
      gap: 6px;
      padding: 2px 2px 6px 2px;
      scrollbar-width: thin;
      scrollbar-color: rgba(100, 116, 139, 0.4) transparent;
      -webkit-overflow-scrolling: touch;
      touch-action: pan-x;
      cursor: grab;
      user-select: none;
      scroll-behavior: smooth;
    }
    .ez-filter-chips.is-dragging {
      cursor: grabbing;
      scroll-behavior: auto;
    }
    .ez-filter-chips::-webkit-scrollbar {
      height: 4px;
      display: block;
    }
    .ez-filter-chips::-webkit-scrollbar-track {
      background: rgba(15, 23, 42, 0.35);
      border-radius: 999px;
    }
    .ez-filter-chips::-webkit-scrollbar-thumb {
      background: rgba(100, 116, 139, 0.45);
      border-radius: 999px;
    }
    .ez-filter-chips::-webkit-scrollbar-thumb:hover {
      background: rgba(148, 163, 184, 0.8);
    }
    .ez-filter-chip {
      white-space: nowrap;
      flex-shrink: 0;
      min-height: 30px;
      padding: 5px 12px;
      border-radius: 999px;
      font-size: 12px;
      font-weight: 600;
      background: rgba(30, 41, 59, 0.7);
      color: #cbd5e1;
      border: 1px solid rgba(255, 255, 255, 0.1);
      cursor: pointer;
      transition: all 0.15s ease;
      user-select: none;
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }
    .ez-filter-chip:hover {
      background: rgba(51, 65, 85, 0.9);
      color: #ffffff;
      border-color: rgba(255, 255, 255, 0.2);
    }
    .ez-filter-chip.active {
      background: #6366f1;
      color: #ffffff;
      border-color: #818cf8;
      box-shadow: 0 2px 10px rgba(99, 102, 241, 0.45);
    }
    .ez-filter-chip-count {
      font-size: 11px;
      opacity: 0.85;
      font-weight: 700;
      background: rgba(0, 0, 0, 0.25);
      padding: 1px 6px;
      border-radius: 999px;
    }

    /* Scrollable Body with Adequate Scroll Clearance */
    .ez-panel-body {
      flex: 1;
      overflow-y: auto;
      padding: 16px 18px 64px 18px;
      scroll-padding-top: 14px;
      scroll-padding-bottom: 64px;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    /* Enhanced Issue Card with Severity Accent Borders */
    .ez-issue-card {
      background: rgba(30, 41, 59, 0.72);
      border: 1px solid rgba(255, 255, 255, 0.1);
      border-left: 3.5px solid #94a3b8;
      border-radius: 13px;
      padding: 13px 15px;
      cursor: pointer;
      transition: all 0.18s cubic-bezier(0.16, 1, 0.3, 1);
      display: flex;
      flex-direction: column;
      gap: 10px;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.25);
    }
    .ez-issue-card.ez-card-critical { border-left-color: #ef4444; }
    .ez-issue-card.ez-card-major { border-left-color: #f97316; }
    .ez-issue-card.ez-card-minor { border-left-color: #eab308; }
    .ez-issue-card.ez-card-suggestion { border-left-color: #94a3b8; }

    .ez-issue-card:hover {
      background: rgba(51, 65, 85, 0.85);
      border-color: rgba(129, 140, 248, 0.5);
      transform: translateY(-2px);
      box-shadow: 0 8px 24px -4px rgba(0, 0, 0, 0.5);
    }
    .ez-issue-card.ez-card-critical:hover { border-left-color: #ef4444; }
    .ez-issue-card.ez-card-major:hover { border-left-color: #f97316; }
    .ez-issue-card.ez-card-minor:hover { border-left-color: #eab308; }
    .ez-issue-card.ez-card-suggestion:hover { border-left-color: #94a3b8; }

    .ez-issue-card.selected {
      border-color: #a855f7;
      border-left-color: #c084fc;
      background: rgba(168, 85, 247, 0.14);
      box-shadow: 0 0 0 2px rgba(168, 85, 247, 0.45), 0 8px 24px -4px rgba(0, 0, 0, 0.5);
    }

    /* Collapsible Accordion Header */
    .ez-card-summary {
      display: flex;
      flex-direction: column;
      gap: 7px;
      user-select: none;
    }
    .ez-card-meta {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }
    .ez-meta-left {
      display: flex;
      align-items: center;
      gap: 6px;
    }
    .ez-meta-right {
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .ez-id-badge {
      font-family: ui-monospace, SFMono-Regular, Consolas, monospace;
      font-size: 11px;
      font-weight: 800;
      background: rgba(15, 23, 42, 0.75);
      color: #93c5fd;
      border: 1px solid rgba(147, 197, 253, 0.3);
      padding: 2px 7px;
      border-radius: 5px;
      letter-spacing: 0.3px;
    }
    .ez-sev-tag {
      font-size: 10.5px;
      font-weight: 800;
      padding: 2px 7px;
      border-radius: 5px;
      text-transform: uppercase;
      letter-spacing: 0.4px;
    }
    .ez-sev-tag-critical { background: rgba(239, 68, 68, 0.22); color: #fca5a5; border: 1px solid rgba(239, 68, 68, 0.5); }
    .ez-sev-tag-major { background: rgba(249, 115, 22, 0.22); color: #fdba74; border: 1px solid rgba(249, 115, 22, 0.5); }
    .ez-sev-tag-minor { background: rgba(234, 179, 8, 0.22); color: #fde047; border: 1px solid rgba(234, 179, 8, 0.5); }
    .ez-sev-tag-suggestion { background: rgba(148, 163, 184, 0.2); color: #e2e8f0; border: 1px solid rgba(148, 163, 184, 0.4); }
    .ez-cat-name {
      font-size: 11px;
      font-weight: 700;
      color: #94a3b8;
      letter-spacing: 0.2px;
    }
    .ez-card-chevron {
      color: #94a3b8;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: transform 0.22s cubic-bezier(0.16, 1, 0.3, 1), color 0.15s ease;
    }
    .ez-issue-card:hover .ez-card-chevron {
      color: #e2e8f0;
    }
    .ez-issue-card.expanded .ez-card-chevron {
      transform: rotate(180deg);
      color: #cbd5e1;
    }
    .ez-card-heading {
      font-size: 14px;
      font-weight: 700;
      color: #ffffff;
      line-height: 1.35;
    }

    /* Expandable Details Container */
    .ez-card-details {
      display: none;
      flex-direction: column;
      gap: 10px;
      padding-top: 8px;
      border-top: 1px solid rgba(255, 255, 255, 0.08);
      animation: ezCardExpand 0.18s ease-out;
    }
    .ez-issue-card.expanded .ez-card-details {
      display: flex;
    }
    @keyframes ezCardExpand {
      from { opacity: 0; transform: translateY(-3px); }
      to { opacity: 1; transform: translateY(0); }
    }

    .ez-card-explanation {
      font-size: 13px;
      color: #cbd5e1;
      line-height: 1.5;
    }
    .ez-metric-chip {
      display: inline-block;
      align-self: flex-start;
      font-family: ui-monospace, SFMono-Regular, Consolas, monospace;
      font-size: 11.5px;
      background: rgba(15, 23, 42, 0.8);
      border: 1px solid rgba(56, 189, 248, 0.3);
      color: #38bdf8;
      padding: 3px 8px;
      border-radius: 6px;
      word-break: break-all;
    }

    /* Dual-Action Selector Bar */
    .ez-selector-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      font-family: ui-monospace, Consolas, monospace;
      font-size: 11.5px;
      color: #cbd5e1;
      padding: 4px 6px 4px 10px;
      background: rgba(15, 23, 42, 0.75);
      border-radius: 8px;
      border: 1px solid rgba(255, 255, 255, 0.12);
      transition: all 0.15s ease;
      min-height: 36px;
    }
    .ez-selector-row:hover {
      background: rgba(15, 23, 42, 0.95);
      border-color: rgba(129, 140, 248, 0.35);
    }
    .ez-selector-left {
      display: flex;
      align-items: center;
      gap: 8px;
      min-width: 0;
      flex: 1;
    }
    .ez-selector-text {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      color: #93c5fd;
    }
    .ez-selector-actions {
      display: flex;
      align-items: center;
      gap: 5px;
      flex-shrink: 0;
    }
    .ez-selector-btn {
      font-size: 11px;
      font-family: inherit;
      color: #cbd5e1;
      background: rgba(255, 255, 255, 0.08);
      border: 1px solid rgba(255, 255, 255, 0.14);
      border-radius: 6px;
      font-weight: 600;
      display: flex;
      align-items: center;
      gap: 4px;
      padding: 4px 8px;
      min-height: 28px;
      cursor: pointer;
      transition: all 0.15s ease;
    }
    .ez-selector-btn:hover {
      background: rgba(99, 102, 241, 0.3);
      color: #fff;
      border-color: rgba(129, 140, 248, 0.5);
    }
    .ez-selector-btn.ez-btn-inspect {
      background: rgba(168, 85, 247, 0.18);
      border-color: rgba(168, 85, 247, 0.4);
      color: #e9d5ff;
    }
    .ez-selector-btn.ez-btn-inspect:hover {
      background: rgba(168, 85, 247, 0.35);
      border-color: rgba(168, 85, 247, 0.65);
      color: #ffffff;
      box-shadow: 0 0 10px rgba(168, 85, 247, 0.4);
    }

    /* Enhanced Recommendation Box with Sparkles Vector SVG */
    .ez-try-recommendation {
      background: rgba(16, 185, 129, 0.09);
      border-left: 3px solid rgba(16, 185, 129, 0.75);
      border-top: 1px solid rgba(16, 185, 129, 0.15);
      border-right: 1px solid rgba(16, 185, 129, 0.15);
      border-bottom: 1px solid rgba(16, 185, 129, 0.15);
      padding: 9px 12px;
      border-radius: 0 8px 8px 0;
      font-size: 12.5px;
      color: #cbd5e1;
      line-height: 1.45;
      display: flex;
      align-items: flex-start;
      gap: 8px;
    }
    .ez-try-icon {
      color: #34d399;
      margin-top: 2px;
      flex-shrink: 0;
    }
    .ez-try-content {
      flex: 1;
    }
    .ez-try-content strong {
      color: #34d399;
      font-weight: 700;
      margin-right: 4px;
    }

    /* Fixed Footer Actions with 60/40 Flex Balance */
    .ez-panel-footer {
      padding: 13px 18px;
      padding-bottom: max(13px, env(safe-area-inset-bottom, 13px));
      padding-left: max(18px, env(safe-area-inset-left, 18px));
      padding-right: max(18px, env(safe-area-inset-right, 18px));
      background: rgba(10, 14, 23, 0.98);
      border-top: 1px solid rgba(255, 255, 255, 0.1);
      display: flex;
      gap: 10px;
      flex-shrink: 0;
      box-shadow: 0 -4px 16px rgba(0, 0, 0, 0.4);
    }
    .ez-btn-primary {
      flex: 1.5;
      min-height: 42px;
      background: linear-gradient(135deg, #6366f1 0%, #4f46e5 100%);
      color: #fff;
      border: none;
      padding: 10px 16px;
      border-radius: 9px;
      font-weight: 700;
      font-size: 12.5px;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 7px;
      box-shadow: 0 4px 14px rgba(99, 102, 241, 0.4);
      transition: all 0.15s ease;
    }
    .ez-btn-primary:hover {
      background: linear-gradient(135deg, #4f46e5 0%, #4338ca 100%);
      box-shadow: 0 6px 18px rgba(99, 102, 241, 0.6);
      transform: translateY(-1px);
    }
    .ez-btn-secondary {
      flex: 1;
      min-height: 42px;
      background: rgba(30, 41, 59, 0.85);
      color: #f1f5f9;
      border: 1px solid rgba(255, 255, 255, 0.14);
      padding: 10px 16px;
      border-radius: 9px;
      font-weight: 600;
      font-size: 12.5px;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 7px;
      transition: all 0.15s ease;
    }
    .ez-btn-secondary:hover {
      background: rgba(51, 65, 85, 0.95);
      color: #fff;
      border-color: rgba(255, 255, 255, 0.25);
      transform: translateY(-1px);
    }

    /* Live Bounding Box Highlighter */
    #ez-live-highlighter {
      position: absolute;
      pointer-events: none;
      z-index: 999990;
      border: 2px solid #a855f7;
      border-radius: 8px;
      background: rgba(168, 85, 247, 0.14);
      box-shadow: 0 0 0 1px rgba(168, 85, 247, 0.5), 0 0 28px rgba(168, 85, 247, 0.5);
      transition: all 0.22s cubic-bezier(0.16, 1, 0.3, 1);
      display: none;
    }
    #ez-live-badge-tag {
      position: absolute;
      top: -28px;
      left: 0;
      background: #9333ea;
      color: #fff;
      font-size: 11.5px;
      font-weight: 800;
      padding: 4px 10px;
      border-radius: 9999px;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.55);
      white-space: nowrap;
      letter-spacing: 0.2px;
    }

    /* Floto-like On-Page Issue Markers */
    #ez-markers-container {
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      pointer-events: none;
      z-index: 999980;
    }
    .ez-issue-marker {
      position: absolute;
      pointer-events: auto;
      width: 24px;
      height: 24px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 11.5px;
      font-weight: 800;
      color: #fff;
      cursor: pointer;
      box-shadow: 0 3px 8px rgba(0,0,0,0.4), 0 0 0 2px rgba(255,255,255,0.2);
      transform: translate(-12px, -12px);
      transition: transform 0.15s ease, box-shadow 0.15s ease;
      font-family: 'Outfit', 'Inter', sans-serif;
    }
    .ez-issue-marker:hover, .ez-issue-marker.active {
      transform: translate(-12px, -12px) scale(1.15);
      box-shadow: 0 6px 12px rgba(0,0,0,0.5), 0 0 0 2px #fff;
      z-index: 999985;
    }
    .ez-issue-marker.critical { background: #ef4444; }
    .ez-issue-marker.major { background: #f97316; }
    .ez-issue-marker.minor { background: #eab308; }
    .ez-issue-marker.suggestion { background: #94a3b8; }
  `;

  // Inject CSS into page
  const styleEl = document.createElement('style');
  styleEl.id = 'ez-audit-style';
  styleEl.textContent = INLINE_CSS;
  document.head.appendChild(styleEl);

  // ==========================================================================
  // 3. AUDIT ENGINE & HELPER UTILITIES
  // ==========================================================================
  function getCssSelector(el) {
    if (!el || el.nodeType !== Node.ELEMENT_NODE) return '';
    if (el.id && document.querySelectorAll('#' + CSS.escape(el.id)).length === 1) return '#' + el.id;

    const path = [];
    let curr = el;
    while (curr && curr.nodeType === Node.ELEMENT_NODE && curr !== document.body && curr !== document.documentElement) {
      let selector = curr.nodeName.toLowerCase();
      if (curr.id) {
        selector = '#' + curr.id;
        path.unshift(selector);
        break;
      } else {
        let sibling = curr;
        let nth = 1;
        while (sibling = sibling.previousElementSibling) {
          if (sibling.nodeName.toLowerCase() === selector) nth++;
        }
        if (nth > 1 || curr.nextElementSibling) selector += `:nth-of-type(${nth})`;
      }
      path.unshift(selector);
      curr = curr.parentElement;
    }
    return path.join(' > ');
  }

  function getCleanSnippet(el, maxLen = 180) {
    if (!el || !el.outerHTML) return '';
    const clone = el.cloneNode(false);
    let str = clone.outerHTML || '';
    if (str.length > maxLen) str = str.substring(0, maxLen) + '…>';
    return str;
  }

  function parseColor(str) {
    if (!str) return null;
    const m = str.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
    return m ? [parseInt(m[1], 10), parseInt(m[2], 10), parseInt(m[3], 10), m[4] !== undefined ? parseFloat(m[4]) : 1.0] : null;
  }

  function getLuminance(r, g, b) {
    const a = [r, g, b].map(v => {
      v /= 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    });
    return a[0] * 0.2126 + a[1] * 0.7152 + a[2] * 0.0722;
  }

  function getContrastRatio(fg, bg) {
    if (!fg || !bg) return null;
    let lum1 = getLuminance(fg[0], fg[1], fg[2]);
    let lum2 = getLuminance(bg[0], bg[1], bg[2]);
    return (Math.max(lum1, lum2) + 0.05) / (Math.min(lum1, lum2) + 0.05);
  }

  function getEffectiveBgColor(el) {
    let curr = el;
    while (curr && curr !== document) {
      const style = window.getComputedStyle(curr);
      const bg = parseColor(style.backgroundColor);
      if (bg && bg[3] > 0.2) return bg;
      curr = curr.parentElement;
    }
    return [255, 255, 255, 1];
  }

  const SYSTEM_FONT_FALLBACKS = new Set([
    'sans-serif', 'serif', 'monospace', 'cursive', 'fantasy', 'system-ui',
    '-apple-system', 'blinkmacsystemfont', 'segoe ui', 'roboto', 'helvetica neue',
    'arial', 'noto sans', 'apple color emoji', 'segoe ui emoji', 'segoe ui symbol',
    'lucida console', 'courier new', 'consolas', 'cascadia mono', 'menlo', 'monaco', 'ui-monospace'
  ]);

  const EMOJI_REGEX = /[\u{1F300}-\u{1F5FF}\u{1F600}-\u{1F64F}\u{1F680}-\u{1F6FF}\u{1F700}-\u{1F77F}\u{1F780}-\u{1F7FF}\u{1F800}-\u{1F8FF}\u{1F900}-\u{1F9FF}\u{1FA00}-\u{1FA6F}\u{1FA70}-\u{1FAFF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/u;

  function executeAudit() {
    const root = document.body || document.documentElement;
    const pageUrl = window.location.href;
    const pageTitle = document.title || 'Prototype Screen';

    const issues = [];
    let issueCounter = 1;

    function addIssue(data) {
      issues.push({
        id: issueCounter++,
        title: data.title,
        severity: data.severity || 'Minor',
        category: data.category || 'Consistency',
        metric: data.metric || '',
        selector: data.selector || '',
        elementSnippet: data.elementSnippet || '',
        explanation: data.explanation || '',
        recommendation: data.recommendation || ''
      });
    }

    const allElements = Array.from(root.querySelectorAll('*')).filter(el => {
      if (['SCRIPT', 'STYLE', 'NOSCRIPT', 'TEMPLATE'].includes(el.tagName)) return false;
      if (el.closest('#ez-audit-host') || el.closest('#ez-audit-overlay') || el.closest('#screen-jump-host') || el.closest('#screen-jump-drawer') || el.closest('#screen-id-badge') || el.closest('[id^="screen-jump"]') || el.closest('#sj-dropdown-host') || el.closest('[id^="sj-"]') || el.closest('#ez-live-highlighter') || el.closest('.devtools') || el.closest('.audit-ignore') || el.closest('.leaflet-container') || el.classList.contains('audit-ignore')) return false;
      const style = window.getComputedStyle(el);
      if (style.display === 'none' || style.visibility === 'hidden' || parseFloat(style.opacity) === 0) return false;
      const rect = el.getBoundingClientRect();
      return (rect.width > 0 && rect.height > 0);
    });

    const fontFamilies = new Map();
    const fontSizes = new Map();
    const textColors = new Map();
    const borderRadii = new Map();
    const buttonStyles = new Map();

    let hardcodedColorCount = 0;
    const seenHardcodedElements = new Set();

    allElements.forEach(el => {
      const style = window.getComputedStyle(el);
      const isCodeElement = el.tagName === 'CODE' || el.tagName === 'PRE' || el.tagName === 'KBD' || el.tagName === 'SAMP' || el.closest('pre, code');
      const hasDirectText = Array.from(el.childNodes).some(n => n.nodeType === Node.TEXT_NODE && n.textContent.trim().length > 0);

      if (!isCodeElement && (hasDirectText || ['P', 'SPAN', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'BUTTON', 'A', 'LABEL', 'INPUT'].includes(el.tagName))) {
        const rawFamily = style.fontFamily || '';
        const firstFamily = rawFamily.split(',')[0].replace(/['"]/g, '').trim();
        const normalized = firstFamily.toLowerCase();

        if (firstFamily && !SYSTEM_FONT_FALLBACKS.has(normalized)) {
          fontFamilies.set(firstFamily, (fontFamilies.get(firstFamily) || 0) + 1);
        }

        const fs = style.fontSize;
        if (fs) fontSizes.set(fs, (fontSizes.get(fs) || 0) + 1);
        const col = style.color;
        if (col && col !== 'rgba(0, 0, 0, 0)') textColors.set(col, (textColors.get(col) || 0) + 1);
      }

      const br = style.borderRadius;
      if (br && br !== '0px' && br !== '0') borderRadii.set(br, (borderRadii.get(br) || 0) + 1);

      if (el.tagName === 'BUTTON' || el.classList.contains('btn') || el.getAttribute('role') === 'button') {
        const btnKey = `${style.paddingTop} ${style.paddingRight} | ${style.fontSize} | ${style.borderRadius} | ${style.backgroundColor} | ${style.color}`;
        buttonStyles.set(btnKey, (buttonStyles.get(btnKey) || 0) + 1);
      }

      const inlineStyle = el.getAttribute('style') || '';
      if (inlineStyle && !isCodeElement) {
        const hexMatch = inlineStyle.match(/(?:color|background|border|fill|stroke)[^;:]*:\s*(#[0-9a-fA-F]{3,8}|rgba?\([^)]+\))/i);
        if (hexMatch && !inlineStyle.includes('var(')) {
          const selector = getCssSelector(el);
          if (!seenHardcodedElements.has(selector) && hardcodedColorCount < 4) {
            seenHardcodedElements.add(selector);
            hardcodedColorCount++;
            addIssue({
              title: 'Hardcoded color in inline style',
              severity: 'Major',
              category: 'Consistency',
              metric: `Inline style '${hexMatch[1]}'`,
              selector,
              elementSnippet: getCleanSnippet(el),
              explanation: `Element defines hardcoded color literal '${hexMatch[1]}' in inline style attribute. Project instructions strictly prohibit hardcoded colors to maintain theme reactivity.`,
              recommendation: `Replace hardcoded color with semantic CSS design token (e.g. var(--primary), var(--surface), var(--text-main), var(--outline)).`
            });
          }
        }
      }
    });

    if (fontFamilies.size > 3) {
      addIssue({
        title: 'Too many typefaces',
        severity: fontFamilies.size > 4 ? 'Major' : 'Minor',
        category: 'Consistency',
        metric: `${fontFamilies.size} distinct font families (aim 3 or fewer)`,
        selector: 'body',
        explanation: `Found ${fontFamilies.size} distinct custom font families (${Array.from(fontFamilies.keys()).join(', ')}). Too many suggests no shared system and a less cohesive feel.`,
        recommendation: `Standardize on primary brand typography tokens (e.g. 'Plus Jakarta Sans', var(--font-sans)) and a single secondary display font.`
      });
    }

    if (fontSizes.size > 10) {
      addIssue({
        title: 'No consistent type scale',
        severity: fontSizes.size > 15 ? 'Major' : 'Minor',
        category: 'Consistency',
        metric: `${fontSizes.size} distinct font sizes (aim 10 or fewer)`,
        selector: 'body',
        explanation: `Found ${fontSizes.size} distinct font sizes (a tidy interface usually stays under 10). Too many suggests no shared system.`,
        recommendation: `Refactor ad-hoc font sizes to design system typography scale variables (var(--font-size-xs) through var(--font-size-2xl)).`
      });
    }

    if (textColors.size > 12) {
      addIssue({
        title: 'Too many text colours',
        severity: 'Minor',
        category: 'Consistency',
        metric: `${textColors.size} distinct text colours (aim 12 or fewer)`,
        selector: 'body',
        explanation: `Found ${textColors.size} distinct text colours (a tidy interface usually stays under 12).`,
        recommendation: `Consolidate text colors using semantic CSS variables (var(--color-text-main), var(--color-text-muted)).`
      });
    }

    if (borderRadii.size > 6) {
      addIssue({
        title: 'Inconsistent corner radii',
        severity: 'Minor',
        category: 'Consistency',
        metric: `${borderRadii.size} distinct border radii (aim 6 or fewer)`,
        selector: 'body',
        explanation: `Found ${borderRadii.size} distinct border radii (a tidy interface usually stays under 6).`,
        recommendation: `Unify corner radii using standard tokens: sm (4px), md (8px), lg (12px), xl (16px), full (9999px).`
      });
    }

    if (buttonStyles.size > 5) {
      addIssue({
        title: 'Many button styles',
        severity: buttonStyles.size > 15 ? 'Major' : 'Minor',
        category: 'Consistency',
        metric: `${buttonStyles.size} distinct button styles (aim 5 or fewer)`,
        selector: 'button, .btn',
        explanation: `Found ${buttonStyles.size} distinct button styles (a tidy interface usually stays under 5).`,
        recommendation: `Standardize on unified button components: Primary, Secondary, Ghost, Outline, and Icon.`
      });
    }

    let smallTextCount = 0;
    let truncatedCount = 0;
    let capsCount = 0;
    let contrastCount = 0;
    let touchTargetCount = 0;
    let emojiViolationCount = 0;

    const seenSmallTexts = new Set();
    const seenTruncated = new Set();
    const seenCaps = new Set();
    const seenContrast = new Set();
    const seenTouchTargets = new Set();
    const seenEmojiElements = new Set();

    allElements.forEach(el => {
      const style = window.getComputedStyle(el);
      const text = (el.textContent || '').trim();
      const rect = el.getBoundingClientRect();
      const selector = getCssSelector(el);
      const snippet = getCleanSnippet(el);

      const fontSizePx = parseFloat(style.fontSize);
      if (fontSizePx > 0 && fontSizePx < 11.95 && text.length > 2) {
        const textKey = text.slice(0, 20);
        if (!seenSmallTexts.has(textKey) && smallTextCount < 5) {
          seenSmallTexts.add(textKey);
          smallTextCount++;
          const formattedFs = (fontSizePx % 1 === 0) ? `${fontSizePx}px` : `${Math.round(fontSizePx * 10) / 10}px`;
          addIssue({
            title: 'Body text is very small',
            severity: fontSizePx <= 10.5 ? 'Major' : 'Minor',
            category: 'Typography',
            metric: `Font size ${formattedFs} (min ~12px)`,
            selector,
            elementSnippet: snippet,
            explanation: `Text here is ${formattedFs}. Body copy below ~12px is hard to read, especially on mobile.`,
            recommendation: `Increase font size to at least 12px (var(--font-size-xs)) or 13px/14px for body content.`
          });
        }
      }

      if (style.textOverflow === 'ellipsis' || style.overflow === 'hidden' || style.overflowX === 'hidden') {
        if (!el.closest('.leaflet-container') && !el.classList.contains('leaflet-container') && !['CANVAS', 'SVG', 'VIDEO'].includes(el.tagName) && el.scrollWidth > el.clientWidth + 2 && text.length > 8) {
          const textKey = text.slice(0, 25);
          if (!seenTruncated.has(textKey) && truncatedCount < 4) {
            seenTruncated.add(textKey);
            truncatedCount++;
            addIssue({
              title: 'Text is truncated',
              severity: 'Minor',
              category: 'Typography',
              metric: `Content clipped (ellipsis)`,
              selector,
              elementSnippet: snippet,
              explanation: `This text is clipped with an ellipsis because it does not fit its container, so part of the content is hidden.`,
              recommendation: `Adjust container width or let text wrap naturally if line count permits.`
            });
          }
        }
      }

      const isUppercase = style.textTransform === 'uppercase' || (text.length > 18 && text === text.toUpperCase() && /[A-Z]/.test(text));
      if (isUppercase && text.length > 20) {
        const textKey = text.slice(0, 25);
        if (!seenCaps.has(textKey) && capsCount < 3) {
          seenCaps.add(textKey);
          capsCount++;
          addIssue({
            title: 'Long all-caps text',
            severity: 'Minor',
            category: 'Typography',
            metric: `${text.length} chars in all-caps`,
            selector,
            elementSnippet: snippet,
            explanation: `Long runs of uppercase text are harder and slower to read than sentence case. Reserve all-caps for short labels.`,
            recommendation: `Switch to sentence case (e.g. 'Good morning · Yangon & Mandalay') with subtle letter-spacing.`
          });
        }
      }

      if (text.length > 1 && rect.width > 0 && rect.height > 0) {
        const hasDirectText = Array.from(el.childNodes).some(n => n.nodeType === Node.TEXT_NODE && n.textContent.trim().length > 0);
        if (hasDirectText) {
          const fg = parseColor(style.color);
          const bg = getEffectiveBgColor(el);
          if (fg && bg && fg[3] > 0.5) {
            const ratio = getContrastRatio(fg, bg);
            const isLarge = fontSizePx >= 18 || (fontSizePx >= 14 && parseInt(style.fontWeight, 10) >= 700);
            const threshold = isLarge ? 3.0 : 4.5;
            if (ratio !== null && ratio < threshold && ratio > 1.05) {
              const contrastKey = text.slice(0, 20);
              if (!seenContrast.has(contrastKey) && contrastCount < 4) {
                seenContrast.add(contrastKey);
                contrastCount++;
                addIssue({
                  title: 'Low text contrast ratio',
                  severity: ratio < 3.0 ? 'Major' : 'Minor',
                  category: 'Accessibility',
                  metric: `Contrast ratio ${ratio.toFixed(2)}:1 (WCAG AA requires ${threshold}:1)`,
                  selector,
                  elementSnippet: snippet,
                  explanation: `Text "${text.slice(0, 30)}..." has a contrast ratio of ${ratio.toFixed(2)}:1 against background.`,
                  recommendation: `Darken text color or adjust background to ensure at least ${threshold}:1 contrast ratio.`
                });
              }
            }
          }
        }
      }

      const isInteractive = el.tagName === 'BUTTON' || el.tagName === 'A' || el.getAttribute('role') === 'button' || (el.classList.contains('btn') && !el.closest('button, a'));
      if (isInteractive && (rect.width < 38 || rect.height < 38) && rect.width > 0 && rect.height > 0) {
        const targetKey = selector.split('>').slice(-2).join('>');
        if (!seenTouchTargets.has(targetKey) && touchTargetCount < 3) {
          seenTouchTargets.add(targetKey);
          touchTargetCount++;
          addIssue({
            title: 'Small interactive touch target',
            severity: 'Minor',
            category: 'Spacing & alignment',
            metric: `Target size ${Math.round(rect.width)}×${Math.round(rect.height)}px (min ~44×44px)`,
            selector,
            elementSnippet: snippet,
            explanation: `Interactive element has physical touch target of only ${Math.round(rect.width)}×${Math.round(rect.height)}px.`,
            recommendation: `Increase element padding or hit area to at least 44×44px.`
          });
        }
      }

      if (text && EMOJI_REGEX.test(text) && !el.closest('code, pre')) {
        const matched = text.match(EMOJI_REGEX);
        const emojiChar = matched ? matched[0] : '';
        const recIcon = EMOJI_LUCIDE_MAP[emojiChar] || { icon: 'sparkles', desc: 'Vector Icon' };

        if (!seenEmojiElements.has(selector) && emojiViolationCount < 4) {
          seenEmojiElements.add(selector);
          emojiViolationCount++;
          addIssue({
            title: `Raw emoji '${emojiChar}' used in UI`,
            severity: 'Major',
            category: 'Consistency',
            metric: `Raw Unicode emoji '${emojiChar}' in UI text`,
            selector,
            elementSnippet: snippet,
            explanation: `Project Rule #3 strictly prohibits raw Unicode emojis in UI controls because they render inconsistently across OSs.`,
            recommendation: `Replace raw emoji '${emojiChar}' with crisp vector Lucide SVG icon '${recIcon.icon}' (e.g. Components.icon('${recIcon.icon}') or inline SVG).`
          });
        }
      }
    });

    const headings = Array.from(root.querySelectorAll('h1, h2, h3, h4, h5, h6')).filter(h => {
      const s = window.getComputedStyle(h);
      return s.display !== 'none' && s.visibility !== 'hidden';
    });
    let prevLevel = 0;
    headings.forEach(h => {
      const level = parseInt(h.tagName.substring(1), 10);
      if (prevLevel > 0 && level > prevLevel + 1) {
        addIssue({
          title: 'Heading level skipped',
          severity: 'Minor',
          category: 'Layout',
          metric: `H${prevLevel} to H${level}`,
          selector: getCssSelector(h),
          elementSnippet: getCleanSnippet(h),
          explanation: `This is an H${level} but the previous heading was H${prevLevel}. Skipping levels breaks document outline.`,
          recommendation: `Change heading to H${prevLevel + 1} or adjust hierarchy.`
        });
      }
      prevLevel = level;
    });

    let score = 100;
    const severityCounts = { Critical: 0, Major: 0, Minor: 0, Suggestion: 0 };
    const categoryCounts = {};

    issues.forEach(iss => {
      severityCounts[iss.severity] = (severityCounts[iss.severity] || 0) + 1;
      categoryCounts[iss.category] = (categoryCounts[iss.category] || 0) + 1;
      if (iss.severity === 'Critical') score -= 12;
      else if (iss.severity === 'Major') score -= 3.5;
      else if (iss.severity === 'Minor') score -= 1.2;
      else if (iss.severity === 'Suggestion') score -= 0.3;
    });

    score = Math.max(10, Math.min(100, Math.round(score)));

    const categorySummary = Object.entries(categoryCounts)
      .sort((a, b) => b[1] - a[1])
      .map(([cat, count]) => `${cat} ${count}`)
      .join(', ');

    return {
      timestamp: new Date().toISOString(),
      pageTitle,
      pageUrl,
      score,
      totalIssues: issues.length,
      severityCounts,
      categoryCounts,
      categorySummary,
      tokenMetrics: {
        fontFamiliesCount: fontFamilies.size,
        fontFamilies: Array.from(fontFamilies.keys()),
        fontSizesCount: fontSizes.size,
        textColorsCount: textColors.size,
        borderRadiiCount: borderRadii.size,
        buttonStylesCount: buttonStyles.size
      },
      issues
    };
  }

  function generateAiFixPrompt(data) {
    if (!data) return '';
    let md = `You are an expert senior front-end engineer specialized in the EzBookNow design system.\n\n`;
    md += `Below is an automated Usability & Design Audit Report for:\n`;
    md += `- **Page Title:** ${data.pageTitle || 'Prototype Screen'}\n`;
    md += `- **URL / Screen:** ${data.pageUrl || 'docs/06_mockup'}\n`;
    md += `- **Usability Health Score:** ${data.score}/100 (${data.totalIssues} issues found)\n`;
    md += `- **Severity Breakdown:** Critical: ${data.severityCounts.Critical || 0} | Major: ${data.severityCounts.Major || 0} | Minor: ${data.severityCounts.Minor || 0} | Suggestion: ${data.severityCounts.Suggestion || 0}\n\n`;
    md += `### 🚨 MANDATORY PROJECT RULES & INSTRUCTIONS (Zero Exception):\n`;
    md += `1. **Tokens Only & Dynamic Theme Reactivity (Zero Hardcoded Colors)**:\n`;
    md += `   Strictly prohibit hardcoded hex (\`#...\`), \`rgb(...)\`, \`rgba(...)\`, or \`hsl(...)\` color literals in CSS rules or inline \`style="..."\`. All colors, backgrounds, borders, and shadows MUST resolve to CSS design tokens / custom properties (e.g. \`var(--primary)\`, \`var(--surface)\`, \`var(--text-main)\`, \`var(--outline)\`).\n`;
    md += `2. **Rule #3 UI Icon Standards (No Raw Emojis)**:\n`;
    md += `   Strictly prohibit raw Unicode emojis (e.g., 🍛, 🍲, 🔥, 🍸, 🍽️, ✨) as UI icons, badges, tabs, or buttons. Always replace them with themeable Lucide vector SVGs via \`Components.icon('icon-name')\` or inline SVG with \`currentColor\`.\n`;
    md += `3. **One Variant = One Design Language**:\n`;
    md += `   Preserve the target variant's established design contract and typography scale. Replicate existing sibling screen structures verbatim; do not invent foreign styles or Tailwind defaults.\n`;
    md += `4. **Step-by-Step Fixes & Verification**:\n`;
    md += `   Fix the issues issue-by-issue in sequential order. Provide clean code diffs for affected files and manual verification steps.\n\n`;
    md += `---\n\n`;
    md += `## 📋 Usability & Design Audit Issues:\n\n`;

    data.issues.forEach(iss => {
      md += `### #${iss.id} [${iss.severity.toUpperCase()}] ${iss.title} (${iss.category})\n`;
      if (iss.selector) md += `- **Selector:** \`${iss.selector}\`\n`;
      if (iss.metric) md += `- **Metric:** \`${iss.metric}\`\n`;
      md += `- **Root Cause:** ${iss.explanation}\n`;
      md += `- **Recommended Fix:** ${iss.recommendation}\n`;
      if (iss.elementSnippet) {
        md += `**Target Element:**\n\`\`\`html\n${iss.elementSnippet}\n\`\`\`\n`;
      }
      md += `\n`;
    });

    return md;
  }

  // Export globally
  window.EzAuditCore = { runAudit: executeAudit, getCssSelector, getContrastRatio, generateAiFixPrompt, EMOJI_LUCIDE_MAP };

  // ==========================================================================
  // 4. FLOATING GLASS CONTROLLER & MINIMIZE / DRAGGABLE LOGIC
  // ==========================================================================
  function initAuditWidget() {
    const host = document.createElement('div');
    host.id = 'ez-audit-host';
    document.body.appendChild(host);

    // Live In-Page Bounding Box & Attached Pin Badge
    const highlighter = document.createElement('div');
    highlighter.id = 'ez-live-highlighter';
    highlighter.innerHTML = '<span id="ez-live-badge-tag">#1 · Issue</span>';
    document.body.appendChild(highlighter);

    let auditData = null;
    let activeFilter = 'all';
    let activeSeverity = 'all';
    let searchQuery = '';
    let selectedIssueId = null;
    let isMinimized = false;

    function renderMarkers() {
      let container = document.getElementById('ez-markers-container');
      if (!container) {
        container = document.createElement('div');
        container.id = 'ez-markers-container';
        document.body.appendChild(container);
      }
      container.innerHTML = '';
      
      const panel = document.getElementById('ez-audit-panel');
      if (!auditData || !auditData.issues || !panel || !panel.classList.contains('open')) {
        return;
      }

      const scrollX = window.pageXOffset || document.documentElement.scrollLeft;
      const scrollY = window.pageYOffset || document.documentElement.scrollTop;

      auditData.issues.forEach(iss => {
        if (!iss.selector || iss.selector === 'body' || iss.selector.startsWith('button, .btn')) return;
        try {
          const el = document.querySelector(iss.selector);
          if (el) {
            const rect = el.getBoundingClientRect();
            if (rect.width > 0 && rect.height > 0) {
              const marker = document.createElement('div');
              marker.className = `ez-issue-marker ${iss.severity.toLowerCase()}`;
              marker.textContent = iss.id;
              marker.style.top = `${rect.top + scrollY}px`;
              marker.style.left = `${rect.left + scrollX}px`;
              marker.title = `#${iss.id} · ${iss.title}`;
              
              if (selectedIssueId === iss.id) marker.classList.add('active');
              
              marker.onclick = (e) => {
                e.stopPropagation();
                if (!panel.classList.contains('open')) openPanel();
                if (isMinimized) {
                  isMinimized = false;
                  renderPanel();
                }
                
                // Clear filters to ensure card is visible
                let filtersChanged = false;
                if (activeFilter !== 'all' && activeFilter !== iss.category) { activeFilter = 'all'; filtersChanged = true; }
                if (activeSeverity !== 'all' && activeSeverity !== iss.severity) { activeSeverity = 'all'; filtersChanged = true; }
                if (searchQuery) { searchQuery = ''; filtersChanged = true; }
                
                if (filtersChanged) renderPanel();
                
                setTimeout(() => {
                  const card = document.querySelector(`.ez-issue-card[data-id="${iss.id}"]`);
                  if (card) {
                    card.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    if (!card.classList.contains('expanded')) card.classList.add('expanded');
                    
                    selectedIssueId = iss.id;
                    document.querySelectorAll('.ez-issue-card').forEach(c => c.classList.remove('selected'));
                    card.classList.add('selected');
                    highlightElement(iss.selector, `#${iss.id} · ${iss.category}`);
                    
                    document.querySelectorAll('.ez-issue-marker').forEach(m => m.classList.remove('active'));
                    marker.classList.add('active');
                  }
                }, 50);
              };
              container.appendChild(marker);
            }
          }
        } catch (e) {}
      });
    }

    function getFilteredIssues() {
      if (!auditData || !auditData.issues) return [];
      return auditData.issues.filter(iss => {
        const matchesCat = (activeFilter === 'all' || iss.category === activeFilter);
        if (!matchesCat) return false;
        const matchesSev = (activeSeverity === 'all' || iss.severity.toLowerCase() === activeSeverity.toLowerCase());
        if (!matchesSev) return false;
        if (!searchQuery) return true;
        const q = searchQuery.toLowerCase();
        return (
          iss.title.toLowerCase().includes(q) ||
          iss.explanation.toLowerCase().includes(q) ||
          (iss.metric && iss.metric.toLowerCase().includes(q)) ||
          (iss.selector && iss.selector.toLowerCase().includes(q)) ||
          `#${iss.id}`.includes(q)
        );
      });
    }

    function runAndRender() {
      auditData = executeAudit();
      renderBadge();
      renderPanel();
    }

    function highlightElement(selector, title) {
      if (!selector || selector === 'body' || selector.startsWith('button, .btn')) {
        highlighter.style.display = 'none';
        return;
      }
      try {
        const el = document.querySelector(selector);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
          setTimeout(() => {
            const rect = el.getBoundingClientRect();
            const scrollX = window.pageXOffset || document.documentElement.scrollLeft;
            const scrollY = window.pageYOffset || document.documentElement.scrollTop;

            highlighter.style.display = 'block';
            highlighter.style.top = `${rect.top + scrollY - 3}px`;
            highlighter.style.left = `${rect.left + scrollX - 3}px`;
            highlighter.style.width = `${rect.width + 6}px`;
            highlighter.style.height = `${rect.height + 6}px`;

            const badgeTag = document.getElementById('ez-live-badge-tag');
            if (badgeTag) badgeTag.textContent = title || 'Issue Target';
          }, 220);
        } else {
          highlighter.style.display = 'none';
        }
      } catch (e) {
        highlighter.style.display = 'none';
      }
    }

    function renderBadge() {
      if (!auditData) return;
      let badge = document.getElementById('ez-audit-badge');
      if (!badge) {
        badge = document.createElement('div');
        badge.id = 'ez-audit-badge';
        badge.setAttribute('role', 'button');
        badge.setAttribute('tabindex', '0');
        host.appendChild(badge);
        makeElementDraggable(badge, togglePanel);

        badge.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            togglePanel();
          }
        });
      }

      const panel = document.getElementById('ez-audit-panel');
      badge.setAttribute('aria-label', `Usability Inspector: Score ${auditData.score} out of 100 with ${auditData.totalIssues} issues`);
      badge.setAttribute('aria-expanded', panel && panel.classList.contains('open') ? 'true' : 'false');

      const scoreClass = auditData.score >= 80 ? 'ez-score-good' : auditData.score >= 45 ? 'ez-score-avg' : 'ez-score-poor';

      badge.innerHTML = `
        <span class="ez-icon">${SVG_ICONS.shieldCheck}</span>
        <span style="letter-spacing:0.02em;">Audit</span>
        <span class="ez-badge-score-pill ${scoreClass}">${auditData.score} / 100</span>
      `;
    }

    function renderPanel() {
      if (!auditData) return;

      let panel = document.getElementById('ez-audit-panel');
      if (!panel) {
        panel = document.createElement('div');
        panel.id = 'ez-audit-panel';
        host.appendChild(panel);
      }

      const scoreColor = auditData.score >= 80 ? '#10b981' : auditData.score >= 45 ? '#f59e0b' : '#ef4444';
      const filtered = getFilteredIssues();

      panel.className = `ez-audit-panel ${panel.classList.contains('open') ? 'open' : ''} ${isMinimized ? 'minimized' : ''}`;

      panel.innerHTML = `
        <div class="ez-mobile-handle-bar"></div>
        <!-- Draggable Header -->
        <div class="ez-panel-header" id="ezPanelHeader">
          <div class="ez-header-left">
            <div class="ez-header-icon-badge">${SVG_ICONS.shieldCheck}</div>
            <span class="ez-header-title"><span class="ez-header-full-title">Usability Inspector</span><span class="ez-header-short-title">Inspector</span></span>
            <span class="ez-header-tag">${auditData.totalIssues} Issues</span>
            ${isMinimized ? `<span class="ez-badge-score-pill ${auditData.score >= 80 ? 'ez-score-good' : auditData.score >= 45 ? 'ez-score-avg' : 'ez-score-poor'}">${auditData.score} / 100</span>` : ''}
          </div>
          <div class="ez-header-right">
            <button class="ez-btn-glass" id="ezRerunBtn" title="Re-Audit Screen">${SVG_ICONS.rotateCw}</button>
            <button class="ez-btn-glass" id="ezMinBtn" title="${isMinimized ? 'Expand' : 'Minimize'}">${isMinimized ? SVG_ICONS.maximize : SVG_ICONS.minimize}</button>
            <button class="ez-btn-glass" id="ezCloseBtn" title="Close Inspector">${SVG_ICONS.x}</button>
          </div>
        </div>

        <!-- Score Hero -->
        <div class="ez-score-hero">
          <div class="ez-score-left">
            <span class="ez-score-number" style="color:${scoreColor}">${auditData.score}</span>
            <span class="ez-score-sub">/100</span>
          </div>
          <div class="ez-sev-chips" id="ezSevChips">
            <span class="ez-sev-chip ez-sev-crit ${activeSeverity === 'Critical' ? 'active' : ''}" data-sev="Critical" role="button" tabindex="0" title="Filter Critical Issues">Crit ${auditData.severityCounts.Critical || 0}</span>
            <span class="ez-sev-chip ez-sev-maj ${activeSeverity === 'Major' ? 'active' : ''}" data-sev="Major" role="button" tabindex="0" title="Filter Major Issues">Maj ${auditData.severityCounts.Major || 0}</span>
            <span class="ez-sev-chip ez-sev-min ${activeSeverity === 'Minor' ? 'active' : ''}" data-sev="Minor" role="button" tabindex="0" title="Filter Minor Issues">Min ${auditData.severityCounts.Minor || 0}</span>
            <span class="ez-sev-chip ez-sev-sug ${activeSeverity === 'Suggestion' ? 'active' : ''}" data-sev="Suggestion" role="button" tabindex="0" title="Filter Suggestions">Sug ${auditData.severityCounts.Suggestion || 0}</span>
          </div>
        </div>

        <!-- Controls: Search & Category Chips -->
        <div class="ez-panel-controls">
          <div class="ez-search-box">
            <span class="ez-search-icon">${SVG_ICONS.search}</span>
            <input type="text" class="ez-search-input" id="ezSearchInput" placeholder="Filter ${auditData.totalIssues} issues..." value="${searchQuery}">
            ${searchQuery ? `<button class="ez-search-clear-btn" id="ezSearchClearBtn" title="Clear Search">${SVG_ICONS.x}</button>` : ''}
          </div>
          <div class="ez-filter-chips" id="ezFilterChips">
            <span class="ez-filter-chip ${activeFilter === 'all' ? 'active' : ''}" data-cat="all" role="button" tabindex="0">All <span class="ez-filter-chip-count">(${auditData.totalIssues})</span></span>
            ${Object.entries(auditData.categoryCounts).map(([cat, cnt]) => `
              <span class="ez-filter-chip ${activeFilter === cat ? 'active' : ''}" data-cat="${cat}" role="button" tabindex="0">${cat} <span class="ez-filter-chip-count">(${cnt})</span></span>
            `).join('')}
          </div>
        </div>

        <!-- Scrollable Issue Cards Body -->
        <div class="ez-panel-body" id="ezPanelBody">
          ${filtered.length > 0 ? filtered.map(iss => {
            const isSel = (iss.id === selectedIssueId);
            return `
              <div class="ez-issue-card ez-card-${iss.severity.toLowerCase()} expanded ${isSel ? 'selected' : ''}" data-id="${iss.id}" data-selector="${iss.selector}" data-title="#${iss.id} · ${iss.category}">
                <!-- Clickable Accordion Summary Header -->
                <div class="ez-card-summary" role="button" tabindex="0" title="Click to toggle issue details">
                  <div class="ez-card-meta">
                    <div class="ez-meta-left">
                      <span class="ez-id-badge">#${iss.id}</span>
                      <span class="ez-sev-tag ez-sev-tag-${iss.severity.toLowerCase()}">${iss.severity}</span>
                    </div>
                    <div class="ez-meta-right">
                      <span class="ez-cat-name">${iss.category}</span>
                      <span class="ez-card-chevron">${SVG_ICONS.chevronDown}</span>
                    </div>
                  </div>
                  <h4 class="ez-card-heading">${iss.title}</h4>
                </div>

                <!-- Expandable Details Container -->
                <div class="ez-card-details">
                  <p class="ez-card-explanation">${iss.explanation}</p>
                  ${iss.metric ? `<div class="ez-metric-chip">${iss.metric}</div>` : ''}
                  ${iss.selector && iss.selector !== 'body' ? `
                    <div class="ez-selector-row">
                      <div class="ez-selector-left" title="${iss.selector.replace(/"/g, '&quot;')}">
                        <span>${SVG_ICONS.target}</span>
                        <span class="ez-selector-text">${iss.selector}</span>
                      </div>
                      <div class="ez-selector-actions">
                        <button type="button" class="ez-selector-btn ez-btn-inspect" title="Highlight target on screen" data-inspect-id="${iss.id}" data-inspect-selector="${iss.selector.replace(/"/g, '&quot;')}" data-inspect-title="#${iss.id} · ${iss.category}">${SVG_ICONS.target} <span>Inspect</span></button>
                        <button type="button" class="ez-selector-btn ez-selector-copy-btn" title="Copy selector" data-copy-selector="${iss.selector.replace(/"/g, '&quot;')}">${SVG_ICONS.copy} <span>Copy</span></button>
                      </div>
                    </div>
                  ` : ''}
                  ${iss.recommendation ? `
                    <div class="ez-try-recommendation">
                      <span class="ez-try-icon">${SVG_ICONS.sparkles}</span>
                      <div class="ez-try-content"><strong>Try:</strong> ${iss.recommendation}</div>
                    </div>
                  ` : ''}
                </div>
              </div>
            `;
          }).join('') : `
            <div style="text-align:center; color:#94a3b8; padding:36px 16px; font-size:13px; display:flex; flex-direction:column; align-items:center; gap:8px;">
              ${auditData.totalIssues === 0 
                ? `<div style="color:#10b981; margin-bottom:4px;">${SVG_ICONS.shieldCheck}</div><strong style="color:#f8fafc; font-size:14px;">Screen Audit Passed!</strong><span>Zero usability issues detected on this screen.</span>` 
                : `<div style="color:#94a3b8; margin-bottom:4px;">${SVG_ICONS.search}</div><span>No issues match active filter or search query.</span>`}
            </div>
          `}
        </div>

        <!-- Fixed Footer Actions -->
        <div class="ez-panel-footer">
          <button class="ez-btn-primary" id="ezCopyPromptBtn">${SVG_ICONS.copy} Full Fix Prompt</button>
          <button class="ez-btn-secondary" id="ezDownloadMdBtn">${SVG_ICONS.download} Download MD</button>
        </div>
      `;

      // Event Handlers
      const header = document.getElementById('ezPanelHeader');
      const closeBtn = document.getElementById('ezCloseBtn');
      const minBtn = document.getElementById('ezMinBtn');
      const rerunBtn = document.getElementById('ezRerunBtn');
      const searchInput = document.getElementById('ezSearchInput');
      const searchClearBtn = document.getElementById('ezSearchClearBtn');
      const copyBtn = document.getElementById('ezCopyPromptBtn');
      const dlBtn = document.getElementById('ezDownloadMdBtn');

      if (header) makeWindowDraggable(panel, header);
      if (closeBtn) closeBtn.onclick = closePanel;

      if (minBtn) {
        minBtn.onclick = () => {
          isMinimized = !isMinimized;
          renderPanel();
        };
      }

      if (rerunBtn) {
        rerunBtn.onclick = () => {
          rerunBtn.style.transform = 'rotate(360deg)';
          setTimeout(() => {
            rerunBtn.style.transform = 'none';
            runAndRender();
            openPanel();
          }, 250);
        };
      }

      if (searchInput) {
        searchInput.oninput = (e) => {
          searchQuery = e.target.value;
          renderPanel();
          const newSearch = document.getElementById('ezSearchInput');
          if (newSearch) {
            newSearch.focus();
            newSearch.setSelectionRange(searchQuery.length, searchQuery.length);
          }
        };
      }

      if (searchClearBtn) {
        searchClearBtn.onclick = () => {
          searchQuery = '';
          renderPanel();
          const newSearch = document.getElementById('ezSearchInput');
          if (newSearch) newSearch.focus();
        };
      }

      const sevChipsWrap = document.getElementById('ezSevChips');
      if (sevChipsWrap) {
        sevChipsWrap.querySelectorAll('.ez-sev-chip').forEach(chip => {
          const toggleSev = () => {
            const sev = chip.getAttribute('data-sev');
            activeSeverity = (activeSeverity === sev) ? 'all' : sev;
            renderPanel();
          };
          chip.onclick = toggleSev;
          chip.onkeydown = (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              toggleSev();
            }
          };
        });
      }

      const chipsWrap = document.getElementById('ezFilterChips');
      if (chipsWrap) {
        let isDown = false;
        let startX = 0;
        let scrollStart = 0;
        let hasDragged = false;

        chipsWrap.addEventListener('wheel', (e) => {
          if (Math.abs(e.deltaY) >= Math.abs(e.deltaX) && e.deltaY !== 0) {
            e.preventDefault();
            chipsWrap.scrollLeft += e.deltaY * 0.9;
          }
        }, { passive: false });

        chipsWrap.addEventListener('mousedown', (e) => {
          isDown = true;
          hasDragged = false;
          startX = e.pageX - chipsWrap.offsetLeft;
          scrollStart = chipsWrap.scrollLeft;
          chipsWrap.classList.add('is-dragging');
        });

        const stopDrag = () => {
          if (isDown) {
            isDown = false;
            chipsWrap.classList.remove('is-dragging');
          }
        };

        window.addEventListener('mouseup', stopDrag);
        chipsWrap.addEventListener('mouseleave', stopDrag);

        chipsWrap.addEventListener('mousemove', (e) => {
          if (!isDown) return;
          const x = e.pageX - chipsWrap.offsetLeft;
          const walk = (x - startX) * 1.2;
          if (Math.abs(walk) > 5) {
            hasDragged = true;
          }
          chipsWrap.scrollLeft = scrollStart - walk;
        });

        chipsWrap.querySelectorAll('.ez-filter-chip').forEach(chip => {
          const selectCat = () => {
            if (hasDragged) {
              hasDragged = false;
              return;
            }
            activeFilter = chip.getAttribute('data-cat');
            renderPanel();
          };
          chip.onclick = selectCat;
          chip.onkeydown = (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              activeFilter = chip.getAttribute('data-cat');
              renderPanel();
            }
          };
        });

        const activeChip = chipsWrap.querySelector('.ez-filter-chip.active');
        if (activeChip) {
          activeChip.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'nearest' });
        }
      }

      const bodyWrap = document.getElementById('ezPanelBody');
      if (bodyWrap) {
        bodyWrap.querySelectorAll('.ez-issue-card').forEach(card => {
          const summary = card.querySelector('.ez-card-summary');
          const id = parseInt(card.getAttribute('data-id'), 10);
          const sel = card.getAttribute('data-selector');
          const title = card.getAttribute('data-title');

          const toggleAccordion = () => {
            const wasExpanded = card.classList.contains('expanded');
            if (!wasExpanded) {
              card.classList.add('expanded');
              selectedIssueId = id;
              document.querySelectorAll('.ez-issue-card').forEach(c => c.classList.remove('selected'));
              card.classList.add('selected');
              highlightElement(sel, title);
              document.querySelectorAll('.ez-issue-marker').forEach(m => {
                if (m.textContent === String(id)) m.classList.add('active');
                else m.classList.remove('active');
              });
            } else {
              card.classList.remove('expanded');
              if (selectedIssueId === id) {
                selectedIssueId = null;
                card.classList.remove('selected');
                highlightElement(null, null);
                document.querySelectorAll('.ez-issue-marker').forEach(m => m.classList.remove('active'));
              }
            }
          };
          if (summary) {
            summary.onclick = (e) => {
              e.stopPropagation();
              toggleAccordion();
            };
            summary.onkeydown = (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                e.stopPropagation();
                toggleAccordion();
              }
            };
          }

          // Inspect button (highlights target element on page)
          const inspectBtn = card.querySelector('.ez-btn-inspect');
          if (inspectBtn) {
            inspectBtn.onclick = (e) => {
              e.stopPropagation();
              selectedIssueId = id;
              document.querySelectorAll('.ez-issue-card').forEach(c => c.classList.remove('selected'));
              card.classList.add('selected');
              highlightElement(sel, title);

              // Auto-minimize drawer to bottom bar on mobile so user can inspect element clearly
              if (window.innerWidth <= 768) {
                isMinimized = true;
                renderPanel();
              }
            };
          }

          // Copy Selector button
          const selectorCopyBtn = card.querySelector('.ez-selector-copy-btn');
          if (selectorCopyBtn) {
            selectorCopyBtn.onclick = (e) => {
              e.stopPropagation();
              const selText = selectorCopyBtn.getAttribute('data-copy-selector');
              if (selText) {
                navigator.clipboard.writeText(selText).then(() => {
                  const origHtml = selectorCopyBtn.innerHTML;
                  selectorCopyBtn.innerHTML = `<span style="color:#34d399;font-weight:700;display:flex;align-items:center;gap:3px;">${SVG_ICONS.check} Copied!</span>`;
                  setTimeout(() => { selectorCopyBtn.innerHTML = origHtml; }, 1800);
                });
              }
            };
          }
        });
      }

      if (copyBtn) {
        copyBtn.onclick = () => {
          const md = generateAiFixPrompt(auditData);
          navigator.clipboard.writeText(md).then(() => {
            const oldHtml = copyBtn.innerHTML;
            copyBtn.innerHTML = `${SVG_ICONS.check} Copied to Clipboard!`;
            setTimeout(() => { copyBtn.innerHTML = oldHtml; }, 2000);
          });
        };
      }

      if (dlBtn) {
        dlBtn.onclick = () => {
          const md = generateAiFixPrompt(auditData);
          const blob = new Blob([md], { type: 'text/markdown' });
          const a = document.createElement('a');
          a.href = URL.createObjectURL(blob);
          a.download = `audit_${auditData.score}pts.md`;
          a.click();
        };
      }
      renderMarkers();
    }

    function togglePanel() {
      const panel = document.getElementById('ez-audit-panel');
      if (panel) {
        if (panel.classList.contains('open')) {
          closePanel();
        } else {
          openPanel();
        }
      }
    }

    function openPanel() {
      const panel = document.getElementById('ez-audit-panel');
      const badge = document.getElementById('ez-audit-badge');
      if (panel) {
        panel.classList.add('open');
        renderMarkers();
      }
      if (badge) {
        badge.setAttribute('aria-expanded', 'true');
      }
    }

    function closePanel() {
      const panel = document.getElementById('ez-audit-panel');
      const badge = document.getElementById('ez-audit-badge');
      if (panel) {
        panel.classList.remove('open');
        highlighter.style.display = 'none';
        renderMarkers();
      }
      if (badge) {
        badge.setAttribute('aria-expanded', 'false');
      }
    }

    // Draggable Badge (Bottom-right edge peek)
    function makeElementDraggable(elmnt, onClickCallback) {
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
        } else if (onClickCallback) {
          onClickCallback();
        }
      });
    }

    // Draggable Floating Window (Clamped inside viewport with Touch & Mouse support)
    function makeWindowDraggable(panel, handle) {
      let isDragging = false;
      let startX, startY, initX, initY;

      handle.addEventListener('mousedown', onMouseDown);
      handle.addEventListener('touchstart', onTouchStart, { passive: false });

      function onMouseDown(e) {
        if (e.target.closest('.ez-btn-glass') || e.target.closest('button')) return;
        isDragging = true;
        startX = e.clientX;
        startY = e.clientY;
        const rect = panel.getBoundingClientRect();
        initX = rect.left;
        initY = rect.top;
        document.addEventListener('mousemove', onMouseMove);
        document.addEventListener('mouseup', onMouseUp);
      }

      function onMouseMove(e) {
        if (!isDragging) return;
        const dx = e.clientX - startX;
        const dy = e.clientY - startY;
        const maxX = window.innerWidth - panel.offsetWidth - 10;
        const maxY = window.innerHeight - panel.offsetHeight - 10;
        panel.style.left = `${Math.max(10, Math.min(maxX, initX + dx))}px`;
        panel.style.top = `${Math.max(10, Math.min(maxY, initY + dy))}px`;
        panel.style.right = 'auto';
      }

      function onMouseUp() {
        isDragging = false;
        document.removeEventListener('mousemove', onMouseMove);
        document.removeEventListener('mouseup', onMouseUp);
      }

      function onTouchStart(e) {
        if (e.target.closest('.ez-btn-glass') || e.target.closest('button')) return;
        if (window.innerWidth <= 768) return; // Allow natural bottom sheet behavior on mobile
        isDragging = true;
        const touch = e.touches[0];
        startX = touch.clientX;
        startY = touch.clientY;
        const rect = panel.getBoundingClientRect();
        initX = rect.left;
        initY = rect.top;
        document.addEventListener('touchmove', onTouchMove, { passive: false });
        document.addEventListener('touchend', onTouchEnd);
      }

      function onTouchMove(e) {
        if (!isDragging) return;
        const touch = e.touches[0];
        const dx = touch.clientX - startX;
        const dy = touch.clientY - startY;
        const maxX = window.innerWidth - panel.offsetWidth - 10;
        const maxY = window.innerHeight - panel.offsetHeight - 10;
        panel.style.left = `${Math.max(10, Math.min(maxX, initX + dx))}px`;
        panel.style.top = `${Math.max(10, Math.min(maxY, initY + dy))}px`;
        panel.style.right = 'auto';
        if (e.cancelable) e.preventDefault();
      }

      function onTouchEnd() {
        isDragging = false;
        document.removeEventListener('touchmove', onTouchMove);
        document.removeEventListener('touchend', onTouchEnd);
      }
    }

    // Global Escape Key Listener (ISSUE-001)
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        const panel = document.getElementById('ez-audit-panel');
        if (panel && panel.classList.contains('open')) {
          closePanel();
          const badge = document.getElementById('ez-audit-badge');
          if (badge) badge.focus();
        }
      }
    });

    setTimeout(runAndRender, 600);
    window.addEventListener('hashchange', () => setTimeout(runAndRender, 400));
    window.addEventListener('resize', renderMarkers);
    window.addEventListener('scroll', () => {
      if (window.ezAuditScrollTimeout) clearTimeout(window.ezAuditScrollTimeout);
      window.ezAuditScrollTimeout = setTimeout(renderMarkers, 100);
    }, { passive: true });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAuditWidget);
  } else {
    initAuditWidget();
  }

  return {
    runAudit: executeAudit,
    generateAiFixPrompt
  };
});

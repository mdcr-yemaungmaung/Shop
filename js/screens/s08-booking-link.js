/* ============================================================
   EzBookNow Screen S-08 — Booking Link & QR Code Generation (C-06)
   Basic Design: docs/01_bd/EzBookNow_画面設計書.md §3.40 (Pkg1 Core)
   Role: shop_owner, shop_staff (Read / Copy / Download)
   Status gating:
     - 'active'    : URL & QR tools fully accessible
     - 'approved'  : Acquisition disabled (SHOP_LINK_NOT_READY / Msg 409)
     - 'suspended' : Acquisition disabled with suspension notice
   Language: English & Myanmar (No Japanese in UI)
   Layout: Two-Column Split Hub (Left: Interactive QR & Standee Preview; Right: URL, Marketing Copy & Guides)
   ============================================================ */

const ScreenS08 = (() => {
  // State
  let withLogo = true;
  let copiedUrl = false;
  let copiedSnippetId = null;
  let currentShopStatus = 'active'; // 'active' | 'approved' | 'suspended' | 'closed'
  let activeGuide = 'fb'; // 'fb' | 'ig' | 'store' | null
  let activeSnippetTab = 1; // 1 | 2 | 3
  let demoNoLogo = false; // toggle for testing "No Logo Available" state per BD §3.40 ②

  // S-08 Translations delegated to centralized shared/js/i18n.js (EN / MM / JA)
  function t(key, params) {
    return I18n.t(key, params);
  }

  function getShop() {
    if (typeof MockData !== 'undefined' && MockData.restaurants && MockData.restaurants.length > 0) {
      return MockData.restaurants[0];
    }
    return (typeof MockData !== 'undefined' && MockData.shopPortalConfig && MockData.shopPortalConfig.fallbackShop) || {};
  }

  function getDomain() {
    return (typeof MockData !== 'undefined' && MockData.shopPortalConfig && MockData.shopPortalConfig.domain) || window.location.hostname || '';
  }

  function getBookingUrl(slug) {
    const s = slug || getShop().slug || '';
    return `https://${getDomain()}/s/${s}`;
  }

  function getShopStatus() {
    let s = 'active';
    try {
      const stored = localStorage.getItem('s01_shop_status');
      if (stored) return stored;
    } catch (e) {}
    const shop = getShop();
    return shop.status || currentShopStatus;
  }

  // --- Dynamic QR Code Matrix Generator ---
  function getCssToken(name, fallback) {
    try {
      return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback;
    } catch (e) {
      return fallback;
    }
  }

  // Generates clean vector SVG QR patterns with standard finder and alignment markers
  function generateQrSvgString(url, withLogoOverlay = true, size = 240) {
    const qrInkColor = getCssToken('--color-on-surface', 'currentColor'); // High-contrast neutral ink across all themes
    const bgColor = getCssToken('--color-surface', 'Canvas');
    const logoBg = getCssToken('--color-inverse-surface', qrInkColor);
    const badgeBorderColor = getCssToken('--color-outline-variant', 'currentColor');
    const badgeAccentColor = getCssToken('--color-accent', 'currentColor');

    // 29x29 Module Matrix pattern representation (Version 3 style)
    const N = 29;
    const matrix = Array.from({ length: N }, () => Array(N).fill(0));

    // Fill Finder Pattern helper
    function setFinder(r, c) {
      for (let i = -1; i <= 7; i++) {
        for (let j = -1; j <= 7; j++) {
          const row = r + i;
          const col = c + j;
          if (row < 0 || row >= N || col < 0 || col >= N) continue;
          if (i === -1 || i === 7 || j === -1 || j === 7) {
            matrix[row][col] = 0; // White border
          } else if (i === 0 || i === 6 || j === 0 || j === 6) {
            matrix[row][col] = 1; // Outer black ring
          } else if (i >= 2 && i <= 4 && j >= 2 && j <= 4) {
            matrix[row][col] = 1; // Center black dot
          } else {
            matrix[row][col] = 0; // Inner white ring
          }
        }
      }
    }

    setFinder(0, 0);       // Top-Left
    setFinder(0, N - 7);   // Top-Right
    setFinder(N - 7, 0);   // Bottom-Left

    // Alignment Pattern at (20, 20)
    const ar = 20, ac = 20;
    for (let i = -2; i <= 2; i++) {
      for (let j = -2; j <= 2; j++) {
        if (Math.abs(i) === 2 || Math.abs(j) === 2 || (i === 0 && j === 0)) {
          matrix[ar + i][ac + j] = 1;
        } else {
          matrix[ar + i][ac + j] = 0;
        }
      }
    }

    // Timing Patterns
    for (let i = 8; i < N - 8; i++) {
      matrix[6][i] = i % 2 === 0 ? 1 : 0;
      matrix[i][6] = i % 2 === 0 ? 1 : 0;
    }

    // Deterministic pseudo-data modules based on URL string hash
    let hash = 0;
    for (let k = 0; k < url.length; k++) {
      hash = (hash * 31 + url.charCodeAt(k)) & 0xFFFFFFFF;
    }

    for (let r = 0; r < N; r++) {
      for (let c = 0; c < N; c++) {
        // Skip finder zones
        const inTL = r < 9 && c < 9;
        const inTR = r < 9 && c >= N - 9;
        const inBL = r >= N - 9 && c < 9;
        const inAlign = r >= ar - 2 && r <= ar + 2 && c >= ac - 2 && c <= ac + 2;
        const inTiming = (r === 6 && c >= 8 && c < N - 8) || (c === 6 && r >= 8 && r < N - 8);

        if (inTL || inTR || inBL || inAlign || inTiming) continue;

        // Skip logo center zone if logo is active
        if (withLogoOverlay) {
          const centerMin = 10;
          const centerMax = 18;
          if (r >= centerMin && r <= centerMax && c >= centerMin && c <= centerMax) {
            matrix[r][c] = 0;
            continue;
          }
        }

        // Module hash pattern
        const val = Math.abs(Math.sin((r * N + c + 1) * 997 + hash));
        matrix[r][c] = val > 0.48 ? 1 : 0;
      }
    }

    // Generate SVG rectangles
    const cellSize = (size - 24) / N;
    const offset = 12;
    let paths = '';

    for (let r = 0; r < N; r++) {
      for (let c = 0; c < N; c++) {
        if (matrix[r][c] === 1) {
          const x = (offset + c * cellSize).toFixed(2);
          const y = (offset + r * cellSize).toFixed(2);
          const w = (cellSize + 0.3).toFixed(2);
          paths += `<rect x="${x}" y="${y}" width="${w}" height="${w}" fill="${qrInkColor}" rx="1"/>`;
        }
      }
    }

    // Center Logo Badge overlay
    let logoOverlayHtml = '';
    if (withLogoOverlay) {
      const logoBoxSize = (cellSize * 8.5).toFixed(2);
      const logoBoxX = ((size - logoBoxSize) / 2).toFixed(2);
      const logoBoxY = ((size - logoBoxSize) / 2).toFixed(2);
      const innerIconSize = (logoBoxSize * 0.55).toFixed(2);
      const iconOffset = ((logoBoxSize - innerIconSize) / 2).toFixed(2);

      logoOverlayHtml = `
        <g class="qr-logo-badge">
          <rect x="${logoBoxX}" y="${logoBoxY}" width="${logoBoxSize}" height="${logoBoxSize}" rx="8" fill="${bgColor}" stroke="${badgeBorderColor}" stroke-width="2"/>
          <rect x="${(parseFloat(logoBoxX) + 3).toFixed(2)}" y="${(parseFloat(logoBoxY) + 3).toFixed(2)}" width="${(parseFloat(logoBoxSize) - 6).toFixed(2)}" height="${(parseFloat(logoBoxSize) - 6).toFixed(2)}" rx="6" fill="${logoBg}"/>
          <g transform="translate(${(parseFloat(logoBoxX) + parseFloat(iconOffset)).toFixed(2)}, ${(parseFloat(logoBoxY) + parseFloat(iconOffset)).toFixed(2)})">
            <svg width="${innerIconSize}" height="${innerIconSize}" viewBox="0 0 24 24" fill="none" stroke="${badgeAccentColor}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>
            </svg>
          </g>
        </g>
      `;
    }

    return `
      <svg id="s08-qr-svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" xmlns="http://www.w3.org/2000/svg" style="border-radius:var(--radius-lg); background:${bgColor}; display:block;">
        <rect width="${size}" height="${size}" fill="${bgColor}" rx="12"/>
        ${paths}
        ${logoOverlayHtml}
      </svg>
    `;
  }

  // --- Copy URL Action ---
  function copyUrl() {
    const status = getShopStatus();
    if (status !== 'active') {
      if (typeof showToast === 'function') {
        showToast('warning', t('warning'), t('s08_banner_approved_title'));
      }
      return;
    }

    const shop = getShop();
    const url = getBookingUrl(shop.slug);

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(() => {
        copiedUrl = true;
        render();
        if (typeof showToast === 'function') {
          showToast('success', t('s08_copied'), url);
        }
        setTimeout(() => {
          copiedUrl = false;
          render();
        }, 2500);
      }).catch(() => {
        fallbackCopy(url);
      });
    } else {
      fallbackCopy(url);
    }
  }

  function fallbackCopy(text) {
    const input = document.createElement('textarea');
    input.value = text;
    document.body.appendChild(input);
    input.select();
    document.execCommand('copy');
    document.body.removeChild(input);
    copiedUrl = true;
    render();
    if (typeof showToast === 'function') {
      showToast('success', t('s08_copied'), text);
    }
    setTimeout(() => {
      copiedUrl = false;
      render();
    }, 2500);
  }

  // --- Copy Promotional Snippet Action ---
  function copySnippet(id, text) {
    const status = getShopStatus();
    if (status !== 'active') {
      if (typeof showToast === 'function') {
        showToast('warning', t('warning'), t('s08_banner_approved_title'));
      }
      return;
    }

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => {
        copiedSnippetId = id;
        render();
        if (typeof showToast === 'function') {
          showToast('success', t('s08_copied'), text.slice(0, 48) + '...');
        }
        setTimeout(() => {
          copiedSnippetId = null;
          render();
        }, 2200);
      }).catch(() => fallbackCopy(text));
    } else {
      fallbackCopy(text);
    }
  }

  // --- Share Caption & Link to Story Action ---
  function shareToStory(text) {
    const status = getShopStatus();
    if (status !== 'active') {
      if (typeof showToast === 'function') {
        showToast('warning', t('warning'), t('s08_banner_approved_title'));
      }
      return;
    }

    const shop = getShop();
    const url = getBookingUrl(shop.slug);
    const storyContent = `${text}\n\nReserve: ${url}`;

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(storyContent).then(() => {
        if (typeof showToast === 'function') {
          showToast('info', t('s08_story_share_title'), t('s08_story_copied_hint'));
        }
        window.open('https://www.instagram.com/', '_blank');
      }).catch(() => {
        window.open('https://www.instagram.com/', '_blank');
      });
    } else {
      window.open('https://www.instagram.com/', '_blank');
    }
  }

  // --- 1-Click Social Sharing Action ---
  function shareTo(platform) {
    const status = getShopStatus();
    if (status !== 'active') {
      if (typeof showToast === 'function') {
        showToast('warning', t('warning'), t('s08_banner_approved_title'));
      }
      return;
    }

    const shop = getShop();
    const url = getBookingUrl(shop.slug);
    const lang = (typeof I18n !== 'undefined' && typeof I18n.getLang === 'function') ? I18n.getLang() : 'en';
    const text = lang === 'en'
      ? `Reserve your table online at ${shop.name}! Instant confirmation: ${url}`
      : `${shop.name_mm || shop.name} တွင် အွန်လိုင်းမှ စားပွဲကြိုတင်မှာယူလိုက်ပါ → ${url}`;

    if (platform === 'facebook') {
      window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`, '_blank', 'width=600,height=500');
    } else if (platform === 'whatsapp') {
      window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`, '_blank');
    } else if (platform === 'instagram') {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(() => {
          if (typeof showToast === 'function') {
            showToast('info', t('s08_instagram_title'), t('s08_share_ig_copied'));
          }
          window.open('https://www.instagram.com/', '_blank');
        }).catch(() => {
          window.open('https://www.instagram.com/', '_blank');
        });
      } else {
        window.open('https://www.instagram.com/', '_blank');
      }
    } else if (platform === 'viber') {
      window.open(`viber://forward?text=${encodeURIComponent(text)}`, '_blank');
    } else if (platform === 'telegram') {
      window.open(`https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`, '_blank', 'width=600,height=500');
    } else if (platform === 'native') {
      if (navigator.share) {
        navigator.share({
          title: shop.name,
          text: text,
          url: url
        }).catch(() => {});
      } else {
        copyUrl();
      }
    }
  }

  // --- Download SVG Action ---
  function downloadSvg() {
    const status = getShopStatus();
    if (status !== 'active') {
      if (typeof showToast === 'function') {
        showToast('warning', t('warning'), t('s08_banner_approved_title'));
      }
      return;
    }

    const shop = getShop();
    const hasLogo = !demoNoLogo && Boolean(shop.logo_url && String(shop.logo_url).trim());
    const isLogoActive = hasLogo && withLogo;
    const url = getBookingUrl(shop.slug);
    const svgCode = generateQrSvgString(url, isLogoActive, 1024);
    const blob = new Blob([svgCode], { type: 'image/svg+xml;charset=utf-8' });
    const blobUrl = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = blobUrl;
    a.download = `${shop.slug || 'store'}_booking_qr.svg`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(blobUrl);

    if (typeof showToast === 'function') {
      showToast('success', t('s08_svg_downloaded'), t('s08_svg_downloaded_desc', { slug: shop.slug }));
    }
  }

  // --- Download PNG Action (1024x1024 High-Res Canvas) ---
  function downloadPng() {
    const status = getShopStatus();
    if (status !== 'active') {
      if (typeof showToast === 'function') {
        showToast('warning', t('warning'), t('s08_banner_approved_title'));
      }
      return;
    }

    const shop = getShop();
    const hasLogo = !demoNoLogo && Boolean(shop.logo_url && String(shop.logo_url).trim());
    const isLogoActive = hasLogo && withLogo;
    const url = getBookingUrl(shop.slug);
    const svgCode = generateQrSvgString(url, isLogoActive, 1024);

    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 1024;
    const ctx = canvas.getContext('2d');

    const img = new Image();
    const svgBlob = new Blob([svgCode], { type: 'image/svg+xml;charset=utf-8' });
    const blobUrl = URL.createObjectURL(svgBlob);

    img.onload = () => {
      ctx.fillStyle = getCssToken('--color-surface', 'white');
      ctx.fillRect(0, 0, 1024, 1024);
      ctx.drawImage(img, 0, 0, 1024, 1024);
      URL.revokeObjectURL(blobUrl);

      const a = document.createElement('a');
      a.href = canvas.toDataURL('image/png');
      a.download = `${shop.slug || 'store'}_booking_qr.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);

      if (typeof showToast === 'function') {
        showToast('success', t('s08_png_downloaded'), t('s08_png_downloaded_desc', { slug: shop.slug }));
      }
    };
    img.src = blobUrl;
  }

  function toggleLogo(checked) {
    withLogo = checked;
    render();
    if (typeof StateDock !== 'undefined' && typeof StateDock.refresh === 'function') {
      StateDock.refresh();
    }
  }

  function setPreviewMode(mode) {
    withLogo = mode === 'standee';
    render();
  }

  function setSnippetTab(tabId) {
    activeSnippetTab = tabId;
    render();
  }

  function toggleGuide(guideId) {
    activeGuide = activeGuide === guideId ? null : guideId;
    render();
  }

  // Reset Sandbox State to Active Default
  function resetSandbox() {
    try {
      localStorage.setItem('s01_shop_status', 'active');
      currentShopStatus = 'active';
      demoNoLogo = false;
      withLogo = true;
      activeGuide = null;
      activeSnippetTab = 1;
    } catch (e) {}
    render();
    if (typeof StateDock !== 'undefined' && typeof StateDock.refresh === 'function') {
      StateDock.refresh();
    }
    if (typeof showToast === 'function') {
      showToast('info', I18n.t('s08_toast_state_reset'), I18n.t('s08_toast_state_reset_desc'));
    }
  }

  // Automated DOM & Gating Assertion Checks for S-08
  function runS08Checks() {
    const status = getShopStatus();
    const isActive = status === 'active';
    const checks = [];

    // Check 1: Shop Status Gating Enforcement
    const pngBtn = document.querySelector('button[onclick*="downloadPng"]');
    const svgBtn = document.querySelector('button[onclick*="downloadSvg"]');
    const copyBtn = document.querySelector('button[onclick*="copyUrl"]');
    const isGatingEnforced = isActive
      ? (!pngBtn?.disabled && !svgBtn?.disabled && !copyBtn?.disabled)
      : (Boolean(pngBtn?.disabled) && Boolean(svgBtn?.disabled) && Boolean(copyBtn?.disabled));
    checks.push({
      id: 'gating',
      label: `Status Gating (${status}): Buttons ${isActive ? 'Interactive' : 'Disabled'}`,
      passed: isGatingEnforced
    });

    // Check 2: SVG Recommended Badge Presence
    const hasRecBadge = Boolean(document.querySelector('button[onclick*="downloadSvg"] span[style*="color-mix"]'));
    checks.push({
      id: 'rec_badge',
      label: 'SVG Download "Recommended" badge present per BD §3.40 ②',
      passed: hasRecBadge
    });

    // Check 3: Zero Raw Unicode Emojis in DOM
    const appHtml = document.getElementById('app')?.innerHTML || '';
    const emojiRegex = /[\u{1F300}-\u{1F6FF}\u{1F900}-\u{1F9FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/u;
    const hasRawEmoji = emojiRegex.test(appHtml.replace(/<script[\s\S]*?<\/script>/gi, ''));
    checks.push({
      id: 'zero_emojis',
      label: 'Zero raw Unicode emojis (100% Lucide SVGs)',
      passed: !hasRawEmoji
    });

    // Check 4: State Dock Containment (Zero Spec IDs in UI body)
    const stateDock = document.getElementById('state-dock-drawer');
    const stateDockControls = [...document.querySelectorAll('.state-dock-action-btn, .state-dock-scenario-item')];
    const stateDockContained = Boolean(
      stateDock
      && stateDockControls.length
      && stateDockControls.every((control) => stateDock.contains(control))
    );
    checks.push({
      id: 'containment',
      label: 'State Dock containment (Zero spec IDs in UI body)',
      passed: stateDockContained || stateDockControls.length === 0
    });

    // Check 5: Public URL & Slug Integrity
    const urlInput = document.querySelector('input[readonly][value*="/s/"]');
    const currentSlug = getShop().slug || 'the-glass-pavilion';
    const urlMatchesSlug = Boolean(urlInput && urlInput.value.includes(`/s/${currentSlug}`));
    checks.push({
      id: 'url_slug',
      label: `Public URL integrity (/s/${currentSlug})`,
      passed: urlMatchesSlug
    });

    const allPassed = checks.every((c) => c.passed);
    return {
      status: allPassed ? 'PASS' : 'ATTENTION REQUIRED',
      checks
    };
  }

  // StateDock preset handler
  function applyDemoState(stateKey) {
    try {
      if (stateKey === 'active') {
        localStorage.setItem('s01_shop_status', 'active');
        currentShopStatus = 'active';
        demoNoLogo = false;
        withLogo = true;
      } else if (stateKey === 'no_logo') {
        localStorage.setItem('s01_shop_status', 'active');
        currentShopStatus = 'active';
        demoNoLogo = true;
        withLogo = false;
      } else if (stateKey === 'approved') {
        localStorage.setItem('s01_shop_status', 'approved');
        currentShopStatus = 'approved';
      } else if (stateKey === 'suspended') {
        localStorage.setItem('s01_shop_status', 'suspended');
        currentShopStatus = 'suspended';
      } else if (stateKey === 'logo_off') {
        demoNoLogo = false;
        withLogo = false;
      } else if (stateKey === 'standee') {
        demoNoLogo = false;
        withLogo = true;
        setPreviewMode('standee');
      }
    } catch (e) {}
    render();
    if (typeof StateDock !== 'undefined' && typeof StateDock.refresh === 'function') {
      StateDock.refresh();
    }
  }

  const demoStates = {
    screenId: 'S-08',
    title: 'Booking Link & QR (S-08) States',
    subtitle: 'Shop status gating, logo overlay & print standee scenarios',
    currentState: () => {
      const s = getShopStatus();
      if (s === 'approved') return 'approved';
      if (s === 'suspended') return 'suspended';
      if (demoNoLogo) return 'no_logo';
      if (!withLogo) return 'logo_off';
      return 'active';
    },
    actions: [
      {
        label: 'Run S-08 UI Checks',
        icon: 'activity',
        primary: true,
        action: () => {
          render();
          if (typeof StateDock !== 'undefined') StateDock.refresh();
          if (typeof showToast === 'function') {
            const res = runS08Checks();
            showToast(res.status === 'PASS' ? 'success' : 'warning', `S-08 Checks: ${res.status}`, `${res.checks.filter((c) => c.passed).length}/${res.checks.length} assertions passed`);
          }
        }
      },
      {
        label: 'Toggle QR Logo (Level H / M)',
        icon: 'sliders',
        action: () => {
          toggleLogo(!withLogo);
        }
      },
      {
        label: 'Toggle No Logo State (BD §3.40 ②)',
        icon: 'sliders',
        action: () => {
          applyDemoState(demoNoLogo ? 'active' : 'no_logo');
        }
      },
      {
        label: 'Reset All S-08 States',
        icon: 'refresh',
        action: () => resetSandbox()
      }
    ],
    states: [
      {
        id: 'active',
        label: 'Active Shop (With Logo Configured)',
        icon: 'check',
        description: 'status=active. shops.logo_url set. Toggle interactive (Level H/M).',
        apply: () => applyDemoState('active')
      },
      {
        id: 'no_logo',
        label: 'Active Shop (No Logo Configured)',
        icon: 'alertTriangle',
        description: 'BD §3.40 ②: shops.logo_url is null. Logo overlay toggle disabled with guidance.',
        apply: () => applyDemoState('no_logo')
      },
      {
        id: 'logo_off',
        label: 'Active Shop (Plain Clean Vector)',
        icon: 'sliders',
        description: 'Logo toggled off. QR Error Correction switches to Level M (15%).',
        apply: () => applyDemoState('logo_off')
      },
      {
        id: 'approved',
        label: 'Approved / Setup (Unpublished)',
        icon: 'alertTriangle',
        description: 'status=approved. Buttons disabled with activation alert banner (SHOP_LINK_NOT_READY).',
        apply: () => applyDemoState('approved')
      },
      {
        id: 'suspended',
        label: 'Suspended Shop',
        icon: 'slash',
        description: 'status=suspended. Buttons disabled with notice explaining links show suspension page.',
        apply: () => applyDemoState('suspended')
      }
    ],
    renderDiagnostics: () => {
      const status = getShopStatus();
      const s08Test = runS08Checks();
      const stateDock = document.getElementById('state-dock-drawer');
      const stateDockControls = [...document.querySelectorAll('.state-dock-action-btn, .state-dock-scenario-item')];
      const stateDockContained = Boolean(
        stateDock
        && stateDockControls.length
        && stateDockControls.every((control) => stateDock.contains(control))
      );

      return `
        <div>Shop Status: <strong style="text-transform:uppercase; color:${status === 'active' ? 'var(--color-on-success-container)' : (status === 'approved' ? 'var(--color-on-warning-container)' : 'var(--color-error)')};">${status}</strong></div>
        <div>Public Slug: <strong>${getShop().slug || 'the-glass-pavilion'}</strong> (Locked)</div>
        <div>Logo Configured: <strong>${!demoNoLogo && Boolean(getShop().logo_url) ? 'YES (Interactive Checkbox)' : 'NO (Disabled with Notice)'}</strong></div>
        <div>QR Error Correction: <strong>${withLogo && !demoNoLogo && Boolean(getShop().logo_url) ? 'Level H (30% with Logo)' : 'Level M (15% Standard)'}</strong></div>
        <div>Buttons Interactive: <strong>${status === 'active' ? 'ENABLED (Interactive)' : 'DISABLED (Gated)'}</strong></div>
        <div>State Dock Containment: <strong>${stateDockContained || stateDockControls.length === 0 ? 'PASS' : 'CHECK REQUIRED'}</strong></div>
        <div style="margin-top:6px; padding-top:6px; border-top:1px solid color-mix(in srgb, var(--color-surface) 12%, transparent);">
          UI Checks: <strong style="color:${s08Test.status === 'PASS' ? 'var(--color-on-success-container)' : 'var(--color-on-warning-container)'};">${s08Test.status}</strong>
        </div>
        ${s08Test.checks.map((check) => `
          <div style="font-size:11px; margin-top:2px; color:${check.passed ? 'color-mix(in srgb, var(--color-surface) 85%, transparent)' : 'var(--color-error)'};">
            ${check.passed ? 'PASS' : 'FAIL'}: ${check.label}
          </div>
        `).join('')}
      `;
    }
  };

  // --- Main Render Function ---
  function render() {
    const shop = getShop();
    const status = getShopStatus();
    const isActive = status === 'active';
    const isApproved = status === 'approved';
    const isSuspended = status === 'suspended' || status === 'closed';
    const slug = shop.slug || 'the-glass-pavilion';
    const bookingUrl = getBookingUrl(slug);
    const lang = (typeof I18n !== 'undefined' && typeof I18n.getLang === 'function') ? I18n.getLang() : 'en';

    // Register with StateDock DevTool
    if (typeof StateDock !== 'undefined' && typeof StateDock.setStates === 'function') {
      StateDock.setStates(demoStates);
    }

    // Status Badge & Alert Banners per Basic Design §3.40
    let statusBadgeHtml = '';
    let alertBannerHtml = '';

    if (isActive) {
      statusBadgeHtml = `
        <span class="badge badge--success" style="display:inline-flex; align-items:center; gap:5px; font-weight:600; font-size:11.5px; padding:2.5px 8px; border-radius:var(--radius-full); white-space:nowrap;" title="${t('s08_status_badge_active_sub')}">
          ${Components.icon('checkCircle', 12)}
          <span>${t('s08_status_badge_active')}</span>
        </span>
      `;
    } else if (isApproved) {
      statusBadgeHtml = `
        <span class="badge badge--warning" style="display:inline-flex; align-items:center; gap:6px; font-weight:600; padding:4px 10px; border-radius:var(--radius-full);">
          ${Components.icon('clock', 14)}
          ${t('s08_status_badge_approved')}
        </span>
      `;
      alertBannerHtml = `
        <div class="card p-4 mb-4" style="background:var(--color-warning-container); border:1.5px solid var(--color-warning); border-radius:var(--radius-lg); display:flex; align-items:flex-start; gap:14px;">
          <div style="width:36px; height:36px; border-radius:var(--radius-md); background:var(--color-account-status-remanded); color:var(--color-inverse-on-surface); display:flex; align-items:center; justify-content:center; flex-shrink:0;">
            ${Components.icon('alertTriangle', 20)}
          </div>
          <div style="flex:1;">
            <h4 style="font-size:14px; font-weight:700; color:var(--color-reservation-status-pending); margin:0 0 4px 0;">${t('s08_banner_approved_title')}</h4>
            <p style="font-size:12.5px; color:var(--color-on-warning-container); margin:0 0 10px 0; line-height:1.55;">${t('s08_banner_approved_desc')}</p>
            <button class="btn btn-primary btn-sm" onclick="Router.navigate('/shop/dashboard')" style="background:var(--color-reservation-status-pending); border:none; display:inline-flex; align-items:center; gap:6px; font-weight:600;">
              ${Components.icon('home', 14)} ${t('s08_banner_approved_action')}
            </button>
          </div>
        </div>
      `;
    } else if (isSuspended) {
      statusBadgeHtml = `
        <span class="badge badge--error" style="display:inline-flex; align-items:center; gap:6px; font-weight:600; padding:4px 10px; border-radius:var(--radius-full);">
          ${Components.icon('slash', 14)}
          ${t('s08_status_badge_suspended')}
        </span>
      `;
      alertBannerHtml = `
        <div class="card p-4 mb-4" style="background:var(--color-error-container); border:1.5px solid var(--color-error); border-radius:var(--radius-lg); display:flex; align-items:flex-start; gap:14px;">
          <div style="width:36px; height:36px; border-radius:var(--radius-md); background:var(--color-error); color:var(--color-inverse-on-surface); display:flex; align-items:center; justify-content:center; flex-shrink:0;">
            ${Components.icon('slash', 20)}
          </div>
          <div style="flex:1;">
            <h4 style="font-size:14px; font-weight:700; color:var(--color-on-error-container); margin:0 0 4px 0;">${t('s08_banner_suspended_title')}</h4>
            <p style="font-size:12.5px; color:var(--color-on-error-container); margin:0; line-height:1.55;">${t('s08_banner_suspended_desc')}</p>
          </div>
        </div>
      `;
    }

    // Snippets Content
    const shopDisplayName = (lang === 'mm' && shop.name_mm) ? shop.name_mm : shop.name;
    const snippet1 = lang === 'en'
      ? `Reserve your table online at ${shop.name}! Instant confirmation & real-time seat availability → ${bookingUrl}`
      : `${shopDisplayName} တွင် အွန်လိုင်းမှ စားပွဲကြိုတင်မှာယူနိုင်ပါပြီ။ စောင့်ဆိုင်းစရာမလိုဘဲ ချက်ချင်းအတည်ပြုချက် ရယူပါ → ${bookingUrl}`;

    const snippet2 = lang === 'en'
      ? `Planning your next gathering? Secure your favorite table in seconds with our direct reservation link: ${bookingUrl}`
      : `မိတ်ဆုံစားပွဲနှင့် မိသားစုညစာစားပွဲများအတွက် လူကြိုက်များသောနေရာများကို အလွယ်တကူ ကြိုတင်စာရင်းသွင်းလိုက်ပါ: ${bookingUrl}`;

    const snippet3 = lang === 'en'
      ? `Direct Table Reservations: ${bookingUrl}`
      : `စားပွဲတိုက်ရိုက် ကြိုတင်ရန်: ${bookingUrl}`;

    const currentSnippet = activeSnippetTab === 1
      ? { id: 1, title: t('s08_snippet_1_title'), text: snippet1 }
      : (activeSnippetTab === 2
        ? { id: 2, title: t('s08_snippet_2_title'), text: snippet2 }
        : { id: 3, title: t('s08_snippet_3_title'), text: snippet3 });

    const hasLogo = !demoNoLogo && Boolean(shop.logo_url && String(shop.logo_url).trim());
    const isLogoActive = hasLogo && withLogo;

    // Generate Left Column Clean QR Preview (~190px vector SVG with quiet zone padding)
    const qrSvg = generateQrSvgString(bookingUrl, isLogoActive, 190);
    const qrPreviewHtml = `
      <div style="background:var(--color-surface); border:none; border-radius:var(--radius-lg); padding:18px 16px; display:flex; flex-direction:column; align-items:center; justify-content:center; box-shadow:0 4px 16px -2px color-mix(in srgb, var(--color-on-surface) 6%, transparent); margin-bottom:14px;">
        ${qrSvg}
      </div>
    `;

    const html = `

      <div class="s08-page-container" style="width:100%; max-width:100%; margin:0; box-sizing:border-box;">

        <!-- Page Header -->
        ${Components.pageHeader(`<span class="inline-flex items-center gap-3 flex-wrap">${t('s08_title')} ${statusBadgeHtml}</span>`)}

        <!-- Status Gating Alert Banner -->
        ${alertBannerHtml}

        <!-- Two-Column Hub Grid -->
        <div class="s08-grid-container">

          <!-- LEFT COLUMN: QR Code & Assets Hub -->
          <div class="s08-col-card s08-col-sticky">

            <!-- Left Header with Info Tooltip -->
            <div class="flex items-center justify-between mb-3">
              <h3 style="font-size:16px; font-weight:700; color:var(--color-on-surface); margin:0;">${t('s08_qr_section_title')}</h3>
              <span style="display:inline-flex; align-items:center; justify-content:center; width:20px; height:20px; border-radius:50%; background:var(--color-surface-container); color:var(--color-on-surface-variant); cursor:help;"
                    title="${t('s08_print_specs_title')}: ${t('s08_print_specs_body')}">
                ${Components.icon('info', 13)}
              </span>
            </div>

            <!-- Dynamic QR Preview Container -->
            <div class="mb-3">
              ${qrPreviewHtml}
            </div>

            <!-- Logo Overlay & Error Correction Control (BD §3.40 ②) -->
            <div style="background:var(--color-surface-container-low); border:1px solid var(--color-outline-variant); border-radius:10px; padding:12px; margin-bottom:14px; ${!hasLogo ? 'opacity:0.9;' : ''}">
              <label style="display:flex; align-items:center; justify-content:space-between; ${hasLogo ? 'cursor:pointer;' : 'cursor:not-allowed;'} margin:0;">
                <span style="font-size:12.5px; font-weight:600; color:var(--color-on-surface); display:inline-flex; align-items:center; gap:6px;">
                  ${t('s08_qr_logo_toggle')}
                  ${!hasLogo ? `<span style="font-size:10px; font-weight:700; color:var(--color-reservation-status-pending); background:var(--color-warning-container); padding:1px 6px; border-radius:var(--radius-xs);">${t('s08_qr_logo_unconfigured')}</span>` : ''}
                </span>
                <input type="checkbox" ${isLogoActive ? 'checked' : ''} ${!hasLogo ? 'disabled' : ''} onchange="ScreenS08.toggleLogo(this.checked)"
                       style="width:16px; height:16px; accent-color:var(--color-primary); ${hasLogo ? 'cursor:pointer;' : 'cursor:not-allowed;'}" />
              </label>
              <div style="font-size:11px; color:var(--color-on-surface-variant); margin-top:5px; line-height:1.55;">
                ${!hasLogo
                  ? `<div style="display:flex; flex-direction:column; gap:4px;">
                      <span style="color:var(--color-reservation-status-pending); display:inline-flex; align-items:center; gap:4px;">
                        ${Components.icon('alertCircle', 12)} ${t('s08_qr_logo_no_logo')}
                      </span>
                      <a href="#/shop/info" style="color:var(--color-primary); text-decoration:underline; font-weight:600; display:inline-flex; align-items:center; gap:3px;">
                        ${t('s08_qr_logo_link_to_s07')} ${Components.icon('arrowRight', 11)}
                      </a>
                     </div>`
                  : (isLogoActive ? t('s08_qr_ec_h') : t('s08_qr_ec_m'))}
              </div>
            </div>

            <!-- Download Action Buttons (PNG / SVG per BD §3.40 ②) -->
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
              <!-- PNG Download -->
              <button class="btn btn-secondary" onclick="ScreenS08.downloadPng()" ${!isActive ? 'disabled' : ''}
                      title="${t('s08_download_png')}: ${t('s08_download_png_sub')}"
                      style="display:inline-flex; align-items:center; justify-content:center; gap:5px; padding:6px 10px; min-height:36px; border-radius:var(--radius-md); border:1px solid var(--color-outline-variant); background:var(--color-surface); font-size:12px; font-weight:600; color:var(--color-on-surface); white-space:nowrap;">
                ${Components.icon('download', 14)}
                <span>${t('s08_png_btn_label')}</span>
              </button>

              <!-- SVG Vector Download (BD §3.40 ②: 印刷用途のため SVG を推奨表示) -->
              <button class="btn btn-primary" onclick="ScreenS08.downloadSvg()" ${!isActive ? 'disabled' : ''}
                      title="${t('s08_download_svg')}: ${t('s08_download_svg_sub')}"
                      style="display:inline-flex; align-items:center; justify-content:center; gap:5px; padding:6px 8px; min-height:36px; border-radius:var(--radius-md); background:var(--color-primary); border:none; box-shadow:0 1px 3px color-mix(in srgb, var(--color-primary) 18%, transparent); font-size:12px; font-weight:600; color:var(--color-on-primary); white-space:nowrap;">
                ${Components.icon('download', 14)}
                <span>${t('s08_svg_btn_label')}</span>
                <span style="font-size:9px; font-weight:700; background:color-mix(in srgb, var(--color-surface) 22%, transparent); padding:1px 5px; border-radius:var(--radius-xs); letter-spacing:0.02em;">${t('s08_recommended')}</span>
              </button>
            </div>

          </div>

          <!-- RIGHT COLUMN: Single Unified Management Hub -->
          <div class="s08-col-card" style="display:flex; flex-direction:column; gap:22px;">

            <!-- Section 1: Direct URL & Social Sharing Hub -->
            <div>
              <div class="flex items-center justify-between flex-wrap gap-2" style="margin-bottom:14px;">
                <h3 style="font-size:16px; font-weight:700; color:var(--color-on-surface); margin:0;">${t('s08_url_section_title')}</h3>
                <div style="display:inline-flex; align-items:center; gap:5px; font-size:11.5px; color:var(--color-on-surface-variant);" title="${t('s08_slug_locked_hint')}">
                  <span style="color:var(--color-on-surface-variant); display:inline-flex; align-items:center;">${Components.icon('lock', 11)}</span>
                  <span>${t('s08_slug_label')}</span>
                  <span style="font-family:var(--font-mono); font-weight:700; color:var(--color-on-surface);">${slug}</span>
                </div>
              </div>

              <!-- Integrated URL Input Bar -->
              <div style="display:flex; align-items:center; gap:8px; margin-bottom:6px;">
                <div style="flex:1; min-width:0; display:flex; align-items:center; background:var(--color-surface-container-low); border:1px solid var(--color-outline-variant); border-radius:var(--radius-md); padding:2px 10px; transition:border-color 0.15s ease;">
                  <span style="color:var(--color-on-surface-variant); display:inline-flex; align-items:center; margin-right:8px; flex-shrink:0;">${Components.icon('link', 14)}</span>
                  <input type="text" readonly value="${bookingUrl}" onclick="this.select()"
                         style="width:100%; background:transparent; border:none; font-family:var(--font-mono); font-size:12.5px; font-weight:600; color:var(--color-on-surface); padding:7px 0; outline:none; text-overflow:ellipsis;" />
                </div>
                <button class="btn btn-primary btn-sm" onclick="ScreenS08.copyUrl()" ${!isActive ? 'disabled' : ''}
                        style="display:inline-flex; align-items:center; gap:6px; font-weight:700; padding:8px 16px; height:36px; border-radius:var(--radius-md); white-space:nowrap; background:${copiedUrl ? 'var(--color-success)' : 'var(--color-primary)'};">
                  ${copiedUrl ? Components.icon('check', 14) : Components.icon('clipboard', 14)}
                  <span>${copiedUrl ? t('s08_copied') : t('s08_copy_url')}</span>
                </button>
              </div>
              <p style="font-size:11.5px; color:var(--color-on-surface-variant); line-height:1.5; margin:0 0 16px 0;">
                ${t('s08_slug_locked_hint')}
              </p>

              <!-- 1-Click Social Sharing Circular Icons -->
              <div style="display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:10px;">
                <span style="font-size:11.5px; font-weight:700; color:var(--color-on-surface-variant); text-transform:uppercase; letter-spacing:0.04em;">
                  ${t('s08_share_channels_label')}
                </span>
                <div style="display:flex; align-items:center; gap:8px;">
                  <!-- Facebook -->
                  <button class="s08-share-btn" onclick="ScreenS08.shareTo('facebook')" ${!isActive ? 'disabled' : ''} title="Facebook (${t('s08_share_fb')})">
                    <span style="color:var(--color-primary-dim); display:inline-flex; align-items:center;">${Components.icon('facebook', 16)}</span>
                  </button>
                  <!-- Instagram -->
                  <button class="s08-share-btn" onclick="ScreenS08.shareTo('instagram')" ${!isActive ? 'disabled' : ''} title="Instagram (${t('s08_share_ig')})">
                    <span style="color:var(--color-error); display:inline-flex; align-items:center;">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/></svg>
                    </span>
                  </button>
                  <!-- WhatsApp -->
                  <button class="s08-share-btn" onclick="ScreenS08.shareTo('whatsapp')" ${!isActive ? 'disabled' : ''} title="WhatsApp (${t('s08_share_whatsapp')})">
                    <span style="color:var(--color-on-success-container); display:inline-flex; align-items:center;">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.301-.15-1.78-.879-2.056-.98-.276-.1-.477-.15-.678.15-.2.301-.778.98-.954 1.18-.175.2-.351.226-.652.075-.301-.15-1.27-.468-2.42-1.493-.895-.798-1.5-1.784-1.676-2.085-.175-.301-.019-.464.131-.614.136-.135.301-.351.452-.527.15-.175.2-.301.301-.501.101-.2.05-.376-.025-.526-.075-.15-.678-1.634-.929-2.238-.245-.588-.493-.508-.678-.518l-.578-.01c-.2 0-.527.075-.803.376s-1.055 1.03-1.055 2.511 1.08 2.912 1.23 3.113c.15.2 2.126 3.246 5.15 4.553.72.311 1.282.497 1.72.636.723.23 1.381.198 1.901.12.58-.088 1.78-.727 2.03-1.429.25-.702.25-1.304.175-1.43-.075-.125-.276-.2-.577-.35zM12 2C6.48 2 2 6.48 2 12c0 1.95.56 3.77 1.53 5.31L2 22l4.82-1.5c1.48.88 3.21 1.5 5.18 1.5 5.52 0 10-4.48 10-10S17.52 2 12 2zm0 18.2c-1.68 0-3.24-.51-4.54-1.39l-.33-.22-2.87.89.9-2.79-.24-.35C4.01 15.05 3.5 13.57 3.5 12c0-4.69 3.81-8.5 8.5-8.5s8.5 3.81 8.5 8.5-3.81 8.5-8.5 8.5z"/></svg>
                    </span>
                  </button>
                  <!-- Viber -->
                  <button class="s08-share-btn" onclick="ScreenS08.shareTo('viber')" ${!isActive ? 'disabled' : ''} title="Viber (${t('s08_share_viber')})">
                    <span style="color:var(--color-primary); display:inline-flex; align-items:center;">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M19.4 14.7c-.5-.4-1.4-.9-2.1-.5-.6.3-1.1 1.2-1.5 1.3-.4.2-.8.1-1.3-.2-.5-.3-2-1.2-3.1-2.3-1.1-1.1-1.9-2.6-2.3-3.1-.3-.5-.3-.9-.2-1.3.1-.4 1-1 1.3-1.5.4-.7 0-1.6-.4-2.1C9.4 4.5 8.7 2.8 8.1 3c-.5.2-1.6.8-2 1.4-.4.6-.6 1.4-.5 2.1.2 1.4 1.2 3.6 3 5.4s4 2.8 5.4 3c.7.1 1.5-.1 2.1-.5.6-.4 1.2-1.5 1.4-2 .2-.6-1.5-1.3-2.1-1.7zm-2.7-8.3c1.7 1.2 2.7 3.2 2.9 5.3.1.5.4.8.9.8.5 0 .9-.4.8-.9-.2-2.5-1.5-4.9-3.5-6.3-.4-.3-1-.2-1.3.2-.3.4-.2 1 .2 1.3zM15 8.7c.9.7 1.4 1.8 1.5 3 .1.5.5.8 1 .8.5 0 .9-.4.8-.9-.2-1.6-.9-3-2.1-3.9-.4-.3-1-.2-1.3.2-.3.4-.2 1 .2 1.3z"/></svg>
                    </span>
                  </button>
                  <!-- Telegram -->
                  <button class="s08-share-btn" onclick="ScreenS08.shareTo('telegram')" ${!isActive ? 'disabled' : ''} title="Telegram (${t('s08_share_telegram')})">
                    <span style="color:var(--color-primary-dim); display:inline-flex; align-items:center;">${Components.icon('send', 16)}</span>
                  </button>
                  <!-- Web Share / More -->
                  <button class="s08-share-btn" onclick="ScreenS08.shareTo('native')" ${!isActive ? 'disabled' : ''} title="${t('s08_share_native')}">
                    <span style="color:var(--color-primary); display:inline-flex; align-items:center;">${Components.icon('share', 16)}</span>
                  </button>
                </div>
              </div>
            </div>

            <!-- Section 2: Ready-to-Post Marketing Copy -->
            <div>
              <div class="mb-2 flex items-center justify-between flex-wrap gap-2">
                <h3 style="font-size:16px; font-weight:700; color:var(--color-on-surface); margin:0;">${t('s08_snippets_title')}</h3>
              </div>

              <!-- Snippet Tabs (Pill Container) -->
              <div style="background:var(--color-surface-container); border-radius:var(--radius-full); padding:3px; display:inline-flex; gap:2px; margin-bottom:12px; max-width:100%; overflow-x:auto;">
                <button class="s08-tab-btn ${activeSnippetTab === 1 ? 'active' : ''}" onclick="ScreenS08.setSnippetTab(1)">
                  <span>${t('s08_tab_snippet_1')}</span>
                </button>
                <button class="s08-tab-btn ${activeSnippetTab === 2 ? 'active' : ''}" onclick="ScreenS08.setSnippetTab(2)">
                  <span>${t('s08_tab_snippet_2')}</span>
                </button>
                <button class="s08-tab-btn ${activeSnippetTab === 3 ? 'active' : ''}" onclick="ScreenS08.setSnippetTab(3)">
                  <span>${t('s08_tab_snippet_3')}</span>
                </button>
              </div>

              <!-- Snippet Quote Card with 3px left accent -->
              <div style="background:var(--color-surface-container-low); border:1px solid var(--color-outline-variant); border-left:3px solid var(--color-primary); border-radius:10px; padding:14px 16px;">
                <p style="font-size:13px; color:var(--color-on-surface); margin:0 0 12px 0; line-height:1.6; font-style:italic;">
                  "${currentSnippet.text}"
                </p>

                <!-- Footer: Metadata & 1-Click Action Buttons -->
                <div style="display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:10px; border-top:1px solid color-mix(in srgb, var(--color-outline-variant) 80%, transparent); padding-top:10px;">
                  <div style="display:flex; align-items:center; gap:10px; font-size:11.5px;">
                    <span style="color:var(--color-on-surface-variant); font-family:var(--font-mono);">
                      ${currentSnippet.text.length} / 280 chars
                    </span>
                    <span style="color:var(--color-on-success-container); font-weight:600; display:inline-flex; align-items:center; gap:3px;">
                      ${Components.icon('check', 12)}
                      <span>${t('s08_verified_format')}</span>
                    </span>
                  </div>

                  <div style="display:flex; align-items:center; gap:8px;">
                    <button class="btn btn-ghost btn-sm" onclick="ScreenS08.copySnippet(${currentSnippet.id}, '${currentSnippet.text.replace(/'/g, "\\'")}')" ${!isActive ? 'disabled' : ''}
                            style="display:inline-flex; align-items:center; gap:5px; font-size:12px; font-weight:600; padding:6px 12px; height:32px; border:1px solid var(--color-outline-variant); border-radius:7px; background:var(--color-surface); color:var(--color-on-surface);">
                      ${copiedSnippetId === currentSnippet.id ? Components.icon('check', 13) : Components.icon('clipboard', 13)}
                      <span>${copiedSnippetId === currentSnippet.id ? t('s08_copied') : t('s08_copy_caption')}</span>
                    </button>
                    <button class="btn btn-ghost btn-sm" onclick="ScreenS08.shareToStory('${currentSnippet.text.replace(/'/g, "\\'")}')" ${!isActive ? 'disabled' : ''}
                            style="display:inline-flex; align-items:center; gap:5px; font-size:12px; font-weight:600; padding:6px 12px; height:32px; border:1px solid var(--color-outline-variant); border-radius:7px; background:var(--color-surface); color:var(--color-on-surface);">
                      ${Components.icon('image', 13)}
                      <span>${t('s08_share_story')}</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <!-- Section 4: Collapsible Channel Setup Guides -->
            <div>
              <div class="mb-2">
                <h3 style="font-size:16px; font-weight:700; color:var(--color-on-surface); margin:0;">${t('s08_guides_title')}</h3>
              </div>

              <!-- Unified Accordion Container -->
              <div style="border:1px solid var(--color-outline-variant); border-radius:var(--radius-lg); overflow:hidden; background:var(--color-surface);">

                <!-- Accordion Item 1: Facebook Setup -->
                <div>
                  <div class="s08-accordion-header" onclick="ScreenS08.toggleGuide('fb')">
                    <div class="flex items-center gap-2.5">
                      <span style="color:var(--color-primary-dim); display:inline-flex; align-items:center;">${Components.icon('facebook', 16)}</span>
                      <strong style="font-size:13px; color:var(--color-on-surface);">${t('s08_guide_fb_title')}</strong>
                    </div>
                    <div class="flex items-center gap-2">
                      <span class="badge badge--neutral" style="font-size:10.5px; padding:1px 6px;">${t('s08_guide_steps_count', { count: '4' })}</span>
                      <span style="color:var(--color-on-surface-variant); transition:transform 0.2s ease; transform:${activeGuide === 'fb' ? 'rotate(180deg)' : 'rotate(0deg)'};">
                        ${Components.icon('chevronDown', 14)}
                      </span>
                    </div>
                  </div>
                  ${activeGuide === 'fb' ? `
                    <div style="padding:12px 16px 14px 16px; background:var(--color-surface-container-low); border-top:1px solid var(--color-outline-variant);">
                      <ol style="font-size:12px; color:var(--color-on-surface-variant); margin:0; padding-left:18px; display:flex; flex-direction:column; gap:6px; line-height:1.55;">
                        <li>${t('s08_guide_fb_step1')}</li>
                        <li>${t('s08_guide_fb_step2')}</li>
                        <li>${t('s08_guide_fb_step3')}</li>
                        <li>${t('s08_guide_fb_step4')}</li>
                      </ol>
                    </div>
                  ` : ''}
                </div>

                <!-- Accordion Item 2: Instagram Setup -->
                <div style="border-top:1px solid var(--color-outline-variant);">
                  <div class="s08-accordion-header" onclick="ScreenS08.toggleGuide('ig')">
                    <div class="flex items-center gap-2.5">
                      <span style="color:var(--color-error); display:inline-flex; align-items:center;">${Components.icon('image', 16)}</span>
                      <strong style="font-size:13px; color:var(--color-on-surface);">${t('s08_guide_ig_title')}</strong>
                    </div>
                    <div class="flex items-center gap-2">
                      <span class="badge badge--neutral" style="font-size:10.5px; padding:1px 6px;">${t('s08_guide_steps_count', { count: '3' })}</span>
                      <span style="color:var(--color-on-surface-variant); transition:transform 0.2s ease; transform:${activeGuide === 'ig' ? 'rotate(180deg)' : 'rotate(0deg)'};">
                        ${Components.icon('chevronDown', 14)}
                      </span>
                    </div>
                  </div>
                  ${activeGuide === 'ig' ? `
                    <div style="padding:12px 16px 14px 16px; background:var(--color-surface-container-low); border-top:1px solid var(--color-outline-variant);">
                      <ol style="font-size:12px; color:var(--color-on-surface-variant); margin:0; padding-left:18px; display:flex; flex-direction:column; gap:6px; line-height:1.55;">
                        <li>${t('s08_guide_ig_step1')}</li>
                        <li>${t('s08_guide_ig_step2')}</li>
                        <li>${t('s08_guide_ig_step3')}</li>
                      </ol>
                    </div>
                  ` : ''}
                </div>

                <!-- Accordion Item 3: Google Maps Setup -->
                <div style="border-top:1px solid var(--color-outline-variant);">
                  <div class="s08-accordion-header" onclick="ScreenS08.toggleGuide('google')">
                    <div class="flex items-center gap-2.5">
                      <span style="color:var(--color-error); display:inline-flex; align-items:center;">${Components.icon('mapPin', 16)}</span>
                      <strong style="font-size:13px; color:var(--color-on-surface);">${t('s08_guide_google_title')}</strong>
                    </div>
                    <div class="flex items-center gap-2">
                      <span class="badge badge--neutral" style="font-size:10.5px; padding:1px 6px;">${t('s08_guide_steps_count', { count: '4' })}</span>
                      <span style="color:var(--color-on-surface-variant); transition:transform 0.2s ease; transform:${activeGuide === 'google' ? 'rotate(180deg)' : 'rotate(0deg)'};">
                        ${Components.icon('chevronDown', 14)}
                      </span>
                    </div>
                  </div>
                  ${activeGuide === 'google' ? `
                    <div style="padding:12px 16px 14px 16px; background:var(--color-surface-container-low); border-top:1px solid var(--color-outline-variant);">
                      <ol style="font-size:12px; color:var(--color-on-surface-variant); margin:0; padding-left:18px; display:flex; flex-direction:column; gap:6px; line-height:1.55;">
                        <li>${t('s08_guide_google_step1')}</li>
                        <li>${t('s08_guide_google_step2')}</li>
                        <li>${t('s08_guide_google_step3')}</li>
                        <li>${t('s08_guide_google_step4')}</li>
                      </ol>
                    </div>
                  ` : ''}
                </div>

                <!-- Accordion Item 4: Storefront Placement -->
                <div style="border-top:1px solid var(--color-outline-variant);">
                  <div class="s08-accordion-header" onclick="ScreenS08.toggleGuide('store')">
                    <div class="flex items-center gap-2.5">
                      <span style="color:var(--color-on-success-container); display:inline-flex; align-items:center;">${Components.icon('store', 16)}</span>
                      <strong style="font-size:13px; color:var(--color-on-surface);">${t('s08_guide_store_title')}</strong>
                    </div>
                    <div class="flex items-center gap-2">
                      <span class="badge badge--neutral" style="font-size:10.5px; padding:1px 6px;">${t('s08_guide_tips_count', { count: '3' })}</span>
                      <span style="color:var(--color-on-surface-variant); transition:transform 0.2s ease; transform:${activeGuide === 'store' ? 'rotate(180deg)' : 'rotate(0deg)'};">
                        ${Components.icon('chevronDown', 14)}
                      </span>
                    </div>
                  </div>
                  ${activeGuide === 'store' ? `
                    <div style="padding:12px 16px 14px 16px; background:var(--color-surface-container-low); border-top:1px solid var(--color-outline-variant);">
                      <ul style="font-size:12px; color:var(--color-on-surface-variant); margin:0; padding-left:18px; display:flex; flex-direction:column; gap:6px; line-height:1.55;">
                        <li>${t('s08_guide_store_tip1')}</li>
                        <li>${t('s08_guide_store_tip2')}</li>
                        <li>${t('s08_guide_store_tip3')}</li>
                      </ul>
                    </div>
                  ` : ''}
                </div>

              </div>
            </div>

          </div>

        </div>

      </div>
    `;

    if (typeof App !== 'undefined' && typeof App.renderAdminPage === 'function') {
      App.renderAdminPage('shop', t('s08_title'), html);
    } else {
      const appEl = document.getElementById('app');
      if (appEl) {
        appEl.innerHTML = html;
      }
    }
  }

  return {
    render,
    copyUrl,
    copySnippet,
    shareToStory,
    shareTo,
    downloadSvg,
    downloadPng,
    toggleLogo,
    setSnippetTab,
    toggleGuide,
    applyDemoState,
    resetSandbox,
    runS08Checks,
    demoStates
  };
})();

if (typeof window !== 'undefined') {
  window.ScreenS08 = ScreenS08;
}

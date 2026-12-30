/* ============================================================
   EzBookNow Screen DS-01 — Shop Design System & Component Workbench
   Modeled on the Admin V2 Design System Studio (admin-modern #/design-system)
   and adapted to the Shop app:
     • Renders the REAL Shop component kit (btn, badge, form, card, kpi,
       data-table, modal, toast…) plus the 79-icon Components.icon() Lucide
       registry — zero Material Symbols, zero raw emojis.
     • Bilingual EN/MM copy through I18n with English fallbacks.
     • Live theme switching through the Shop ThemeManager and registry.
   ============================================================ */

const ScreenDesignSystem = (() => {
  let currentCategory = 'overview';

  // Snippet registry for "Copy code" buttons (avoids HTML-attribute escaping).
  const SNIPPETS = {};

  // === Small helpers ===
  function t(key, fallback) {
    const v = (typeof I18n !== 'undefined' && I18n.t) ? I18n.t(key) : null;
    return v && v !== key ? v : (fallback || key);
  }

  function icon(name, size) {
    if (typeof Components !== 'undefined' && Components.icon) {
      return Components.icon(name, size || 18);
    }
    return '';
  }

  function tokenValue(name) {
    try {
      return getComputedStyle(document.documentElement).getPropertyValue('--color-' + name).trim();
    } catch (e) { return ''; }
  }

  // === Theme (color) switching through the Shop ThemeManager ===
  function getRegisteredThemes() {
    try {
      if (typeof ThemeManager !== 'undefined' && ThemeManager.getThemes) {
        const list = ThemeManager.getThemes();
        if (list && list.length) return list;
      }
    } catch (e) { /* ignore */ }
    try {
      if (window.THEME_REGISTRY && window.THEME_REGISTRY.themes) return window.THEME_REGISTRY.themes;
    } catch (e) { /* ignore */ }
    return [];
  }

  function currentThemeId() {
    try {
      const raw = localStorage.getItem('ezs_theme');
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return parsed && parsed.id ? parsed.id : null;
    } catch (e) { return null; }
  }

  async function applyTheme(id, control) {
    if (typeof ThemeManager === 'undefined') return;
    try {
      const theme = await ThemeManager.apply(id);
      if (theme) {
        ThemeManager.save(id);
        const restoreFocus = document.activeElement === control;
        render();
        if (restoreFocus) document.getElementById(control.id)?.focus({ preventScroll: true });
        if (typeof showToast === 'function') {
          showToast('success', t('theme_applied', 'Theme Applied'),
            theme.name + ' ' + t('theme_active_now', 'is now active across the Shop app.'));
        }
      }
    } catch (e) {
      if (typeof showToast === 'function') {
        showToast('error', t('theme_error', 'Theme Error'), t('theme_error_msg', 'Could not apply the selected theme.'));
      }
    }
  }

  function resetTheme() {
    if (typeof ThemeManager === 'undefined') return;
    ThemeManager.reset();
    render();
    if (typeof showToast === 'function') {
      showToast('info', t('theme_reset', 'Theme Reset'), t('theme_reset_msg', 'Using the app default design system.'));
    }
  }

  // === Card tab switcher ===
  function switchCardTab(cardId, tabKey) {
    const card = document.getElementById(cardId);
    if (!card) return;
    card.querySelectorAll('.studio-tab-btn').forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-tab') === tabKey);
    });
    card.querySelectorAll('.studio-tab-panel').forEach(panel => {
      panel.classList.toggle('active', panel.getAttribute('data-panel') === tabKey);
    });
  }

  // === Copy code snippet ===
  function copySnippet(key) {
    const text = SNIPPETS[key];
    if (!text) return;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => {
        if (typeof showToast === 'function') {
          showToast('success', 'Copied to Clipboard', t('snippet_copied', 'Code snippet copied successfully.'));
        }
      }).catch(() => {
        if (typeof showToast === 'function') showToast('info', 'Clipboard', t('snippet_ready', 'Code ready for use.'));
      });
    } else if (typeof showToast === 'function') {
      showToast('info', 'Clipboard', t('snippet_ready', 'Code ready for use.'));
    }
  }

  // === Category rail model ===
  const themeCount = getRegisteredThemes().length || 4;
  const iconCount = (Components && Components.icons) ? Object.keys(Components.icons).length : 79;
  const RAIL_GROUPS = [
    {
      title: t('rail_foundation', 'Foundation'),
      items: [
        { key: 'overview', label: t('cat_overview', 'Overview'), icon: 'grid', badge: 'v2' },
        { key: 'themes', label: t('cat_themes', 'Themes & Colors'), icon: 'sliders', badge: String(themeCount) },
        { key: 'tokens', label: t('cat_tokens', 'Design Tokens'), icon: 'settings' },
        { key: 'typography', label: t('cat_typography', 'Typography'), icon: 'edit' },
        { key: 'icons', label: t('cat_icons', 'Icon Library'), icon: 'star', badge: String(iconCount) }
      ]
    },
    {
      title: t('rail_components', 'Components'),
      items: [
        { key: 'buttons', label: t('cat_buttons', 'Buttons & Actions'), icon: 'check' },
        { key: 'badges', label: t('cat_badges', 'Badges & Status'), icon: 'tag' },
        { key: 'forms', label: t('cat_forms', 'Form Controls'), icon: 'edit' },
        { key: 'cards', label: t('cat_cards', 'Cards & KPIs'), icon: 'creditCard' },
        { key: 'tables', label: t('cat_tables', 'Data Tables'), icon: 'list' },
        { key: 'overlays', label: t('cat_overlays', 'Modals & Alerts'), icon: 'info' },
        { key: 'toasts', label: t('cat_toasts', 'Toast Notifications'), icon: 'bell' }
      ]
    }
  ];

  function setCategory(catKey) {
    currentCategory = catKey;
    render();
  }

  // === Shared card wrapper ===
  function studioCard(opts) {
    const { id, title, desc, iconName, tone, content, code, codeKey, tabs } = opts;
    const copyBtn = codeKey
      ? `<button type="button" class="studio-copy-btn" onclick="ScreenDesignSystem.copySnippet('${codeKey}')">${icon('share2', 13)} ${t('copy_code', 'Copy')}</button>`
      : '';
    const tabsHtml = tabs ? `
      <div class="studio-tab-bar" role="tablist">
        ${tabs.map(tb => `<button type="button" class="studio-tab-btn ${tb.active ? 'active' : ''}" data-tab="${tb.key}" onclick="ScreenDesignSystem.switchCardTab('${id}', '${tb.key}')">${tb.label}</button>`).join('')}
      </div>` : '';
    return `
      <div class="studio-card" ${id ? `id="${id}"` : ''}>
        <div class="studio-card-header">
          <div class="studio-card-title-wrap">
            <span class="studio-card-icon studio-card-icon--${tone || 'primary'}">${icon(iconName || 'grid', 16)}</span>
            <div>
              <h3 class="studio-card-title">${title}</h3>
              ${desc ? `<p class="studio-card-desc">${desc}</p>` : ''}
            </div>
          </div>
          <div class="studio-card-actions">
            ${tabsHtml}
            ${copyBtn}
          </div>
        </div>
        <div class="studio-card-body">${content}</div>
        ${code ? `<div class="studio-code"><pre><code>${code}</code></pre></div>` : ''}
      </div>
    `;
  }

  function registerSnippet(key, code) {
    SNIPPETS[key] = code;
  }


  // === Render the full workbench inside the Shop shell ===
  function render() {
    const themes = getRegisteredThemes();
    const savedId = currentThemeId();
    const activeTheme = themes.find(x => x.id === savedId) || themes[0] || null;
    const activeName = activeTheme ? activeTheme.name : t('app_default', 'App Default');

    const railHtml = `
      <aside class="studio-rail" aria-label="${t('rail_label', 'Design system categories')}">
        ${RAIL_GROUPS.map(group => `
          <div class="studio-rail-group">
            <div class="studio-rail-title">${group.title}</div>
            ${group.items.map(c => `
              <button type="button" class="studio-rail-item ${currentCategory === c.key ? 'active' : ''}" onclick="ScreenDesignSystem.setCategory('${c.key}')">
                <span class="studio-rail-item-left">
                  <span class="studio-rail-item-icon">${icon(c.icon, 16)}</span>
                  <span>${c.label}</span>
                </span>
                ${c.badge ? `<span class="studio-rail-item-badge">${c.badge}</span>` : ''}
              </button>
            `).join('')}
          </div>
        `).join('')}
      </aside>
    `;

    const toolbarHtml = `
      <div class="studio-toolbar">
        <div class="studio-toolbar-left">
          <div class="studio-toolbar-brand">
            <span class="studio-toolbar-brand-icon">${icon('sliders', 20)}</span>
            <div>
              <div class="studio-toolbar-name">${t('studio_name', 'Shop Design System Studio')}</div>
              <div class="studio-toolbar-sub">${t('live_theme', 'Live theme')}: <strong>${activeName}</strong></div>
            </div>
          </div>
        </div>
        <div class="studio-toolbar-right">
          <span class="studio-toolbar-label">${t('theme_colors', 'Theme colors')}</span>
          <div class="studio-accent-strip">
            ${themes.map(th => `
              <button type="button" class="studio-accent-dot ${savedId === th.id ? 'active' : ''}" title="${th.name} · ${th.colors?.accent || th.primary || ''}" aria-label="${t('apply_theme', 'Apply theme')} ${th.name}" style="background:${th.colors?.accent || th.primary || 'var(--color-primary)'}" onclick="ScreenDesignSystem.applyTheme('${th.id}')"></button>
            `).join('')}
          </div>
          <button type="button" class="btn btn-outline btn-sm" onclick="ScreenDesignSystem.resetTheme()">${icon('undo', 14)} ${t('use_default', 'Reset')}</button>
        </div>
      </div>
    `;

    const stageHtml = `<div class="studio-stage">${renderStage()}</div>`;

    App.renderAdminPage('shop', t('shop_design_system', 'Design System'), `
      <div class="studio-workbench animate-fade-in">
        ${railHtml}
        <div class="studio-main">
          ${toolbarHtml}
          ${stageHtml}
        </div>
      </div>
    `);
  }

  function renderStage() {
    switch (currentCategory) {
      case 'themes': return renderThemesStage();
      case 'tokens': return renderTokensStage();
      case 'typography': return renderTypographyStage();
      case 'icons': return renderIconsStage();
      case 'buttons': return renderButtonsStage();
      case 'badges': return renderBadgesStage();
      case 'forms': return renderFormsStage();
      case 'cards': return renderCardsStage();
      case 'tables': return renderTablesStage();
      case 'overlays': return renderOverlaysStage();
      case 'toasts': return renderToastsStage();
      case 'overview':
      default: return renderOverviewStage();
    }
  }


  // ==========================================================
  // 1. OVERVIEW & ARCHITECTURE
  // ==========================================================
  function renderOverviewStage() {
    const stats = [
      { icon: 'grid', label: t('ov_shop_screens', 'Shop Screens'), value: '23', note: t('ov_screens_note', 'S-01 – S-23 operational screens') },
      { icon: 'star', label: t('ov_lucide_icons', 'Vector Icons'), value: String(iconCount), note: t('ov_icons_note', 'Lucide-style Components.icon() registry') },
      { icon: 'sliders', label: t('ov_themes', 'Design Systems'), value: String(themeCount), note: t('ov_themes_note', 'Registered in shop/registry.json') },
      { icon: 'checkCircle', label: t('ov_components', 'Component Helpers'), value: '24+', note: t('ov_components_note', 'Buttons, forms, tables, overlays, toasts') }
    ];

    const inventory = [
      { icon: 'check', label: t('inv_buttons', 'Buttons & Actions'), cls: 'btn-primary' },
      { icon: 'tag', label: t('inv_badges', 'Badges & Status'), cls: 'badge--confirmed' },
      { icon: 'edit', label: t('inv_forms', 'Form Controls'), cls: 'form-input' },
      { icon: 'creditCard', label: t('inv_cards', 'Cards & KPIs'), cls: 'kpi-card' },
      { icon: 'list', label: t('inv_tables', 'Data Tables'), cls: 'data-table-wrapper' },
      { icon: 'info', label: t('inv_overlays', 'Modals & Alerts'), cls: 'modal' },
      { icon: 'bell', label: t('inv_toasts', 'Toasts'), cls: 'toast' },
      { icon: 'sliders', label: t('inv_themes', 'Theme Engine'), cls: 'ThemeManager' }
    ];

    const overviewCard = studioCard({
      title: t('ov_title', 'Shop Component Workbench'),
      desc: t('ov_desc', 'A living catalog of every UI/UX component used across the Shop portal, with live design-system theming.'),
      iconName: 'grid',
      tone: 'primary',
      content: `
        <div class="studio-stat-grid">
          ${stats.map(s => `
            <div class="studio-stat">
              <span class="studio-stat-icon">${icon(s.icon, 18)}</span>
              <div>
                <div class="studio-stat-value">${s.value}</div>
                <div class="studio-stat-label">${s.label}</div>
                <div class="studio-stat-note">${s.note}</div>
              </div>
            </div>
          `).join('')}
        </div>
      `
    });

    const inventoryCard = studioCard({
      title: t('ov_inventory_title', 'Component Inventory'),
      desc: t('ov_inventory_desc', 'Everything is rendered from the live Shop component kit — switch rail categories to inspect each one.'),
      iconName: 'list',
      tone: 'info',
      content: `
        <div class="studio-inventory">
          ${inventory.map(item => `
            <div class="studio-inventory-item">
              <span class="studio-inventory-icon">${icon(item.icon, 16)}</span>
              <span>${item.label}</span>
              <code>${item.cls}</code>
            </div>
          `).join('')}
        </div>
      `
    });

    const howCard = studioCard({
      title: t('ov_how_title', 'How to use this workbench'),
      desc: t('ov_how_desc', 'Three quick actions to get the most out of the studio.'),
      iconName: 'target',
      tone: 'success',
      content: `
        <div class="studio-steps">
          <div class="studio-step"><span class="studio-step-num">1</span><div><strong>${t('ov_step1_t', 'Explore categories')}</strong><p>${t('ov_step1_d', 'Pick a foundation or component group from the left rail.')}</p></div></div>
          <div class="studio-step"><span class="studio-step-num">2</span><div><strong>${t('ov_step2_t', 'Switch themes instantly')}</strong><p>${t('ov_step2_d', 'Click a color dot in the toolbar to apply a registered design system live.')}</p></div></div>
          <div class="studio-step"><span class="studio-step-num">3</span><div><strong>${t('ov_step3_t', 'Copy snippets')}</strong><p>${t('ov_step3_d', 'Use the Copy button on each card to reuse production-ready markup.')}</p></div></div>
        </div>
      `
    });

    return overviewCard + inventoryCard + howCard;
  }


  // ==========================================================
  // 2. THEMES & BRAND COLORS (live switching)
  // ==========================================================
  function renderThemesStage() {
    const themes = getRegisteredThemes();
    const savedId = currentThemeId();
    registerSnippet('snippet-theme-apply',
      `// Apply a registered design system (Shop)
await ThemeManager.apply('kinetic-glass');
ThemeManager.save('kinetic-glass');  // persists to localStorage 'ezs_theme'`);

    const themeCards = themes.map(th => {
      const active = savedId === th.id;
      const swatchColor = th.colors?.accent || th.primary;
      const swatchText = th.colors?.['on-accent'] || th.colors?.['on-primary'] || 'var(--color-on-primary)';
      return `
        <button type="button" id="studio-theme-${th.id}" class="studio-swatch-card ${active ? 'active' : ''}" style="--swatch-color:${swatchColor || 'var(--color-primary)'}; --swatch-secondary:${th.secondary || 'var(--color-secondary)'};" onclick="ScreenDesignSystem.applyTheme('${th.id}', this)" aria-pressed="${active}">
          <span class="studio-swatch-preview" style="background:var(--swatch-color); color:${swatchText};">
            <span>${th.name}</span>
            ${active ? `<span class="studio-swatch-active">${icon('check', 14)} ${t('active_now', 'ACTIVE')}</span>` : ''}
          </span>
          <span class="studio-swatch-meta">
            <span class="studio-swatch-dot" style="background:var(--swatch-color)"></span>
            <span class="studio-swatch-dot" style="background:var(--swatch-secondary)"></span>
            <span class="studio-swatch-dot" style="background:var(--color-surface-container-high)"></span>
            <code>${swatchColor || ''} · ${th.secondary || ''}</code>
          </span>
        </button>
      `;
    }).join('');

    return studioCard({
      title: t('themes_title', 'Registered Design Systems'),
      desc: t('themes_desc', 'Each theme is a full DESIGN.md in shop/design-systems/. Click to apply instantly — the entire Shop re-themes via CSS variables.'),
      iconName: 'sliders',
      tone: 'primary',
      codeKey: 'snippet-theme-apply',
      content: `
        <div class="studio-swatch-grid">${themeCards || `<div class="studio-state-cell">${t('themes_empty', 'No registered themes found.')}</div>`}</div>
        <div class="studio-toolbar-row">
          <button type="button" class="btn btn-outline" onclick="ScreenDesignSystem.resetTheme()">${icon('undo', 16)} ${t('use_default', 'Reset to App Default')}</button>
          <span class="text-body-sm text-muted">${t('themes_persist', 'Selection persists to the ezs_theme storage key.')}</span>
        </div>
      `
    });
  }


  // ==========================================================
  // 3. DESIGN TOKENS & SURFACES
  // ==========================================================
  function renderTokensStage() {
    registerSnippet('snippet-token-use',
      `/* Reference design tokens instead of hardcoded hex */
background: var(--color-primary);
color: var(--color-on-primary);
border: 1px solid var(--color-outline-variant);
border-radius: var(--radius-md);
padding: var(--space-4);`);

    const colorGroups = [
      {
        title: t('tok_brand', 'Brand & State Colors'),
        tokens: [
          ['primary', 'Primary'], ['on-primary', 'On Primary'], ['primary-container', 'Primary Container'], ['on-primary-container', 'On Primary Container'],
          ['secondary', 'Secondary'], ['on-secondary', 'On Secondary'], ['secondary-container', 'Secondary Container'], ['on-secondary-container', 'On Secondary Container'],
          ['accent', 'Accent'], ['on-accent', 'On Accent'], ['accent-container', 'Accent Container'], ['on-accent-container', 'On Accent Container'],
          ['error', 'Error'], ['on-error', 'On Error'], ['error-container', 'Error Container'], ['on-error-container', 'On Error Container'],
          ['success', 'Success'], ['on-success', 'On Success'], ['success-container', 'Success Container'], ['on-success-container', 'On Success Container'],
          ['warning', 'Warning'], ['on-warning', 'On Warning'], ['warning-container', 'Warning Container'], ['on-warning-container', 'On Warning Container'],
          ['info', 'Info'], ['info-container', 'Info Container']
        ]
      },
      {
        title: t('tok_surfaces', 'Surfaces & Neutrals'),
        tokens: [
          ['bg', 'Background'], ['surface', 'Surface'], ['surface-dim', 'Surface Dim'], ['surface-bright', 'Surface Bright'],
          ['surface-container-lowest', 'Container Lowest'], ['surface-container-low', 'Container Low'], ['surface-container', 'Container'],
          ['surface-container-high', 'Container High'], ['surface-container-highest', 'Container Highest'],
          ['on-surface', 'On Surface'], ['on-surface-variant', 'On Surface Variant'],
          ['inverse-surface', 'Inverse Surface'], ['inverse-on-surface', 'Inverse On Surface'],
          ['outline', 'Outline'], ['outline-variant', 'Outline Variant'], ['surface-tint', 'Surface Tint']
        ]
      }
    ];

    const colorBlocks = colorGroups.map(group => `
      <div class="studio-token-group">
        <div class="studio-token-group-title">${group.title}</div>
        <div class="studio-token-grid">
          ${group.tokens.map(([key, label]) => {
            const val = tokenValue(key);
            const isText = String(key).indexOf('on-') === 0;
            return `
              <div class="studio-token-row">
                <span class="studio-token-swatch" style="background:${isText ? 'transparent' : 'var(--color-' + key + ')'}; ${isText ? 'box-shadow: inset 0 0 0 1px var(--color-outline-variant); color: var(--color-' + key + ');' : ''}"></span>
                <div class="studio-token-info">
                  <div class="studio-token-name">${label}</div>
                  <div class="studio-token-hex">${val || '—'}</div>
                </div>
                <code class="studio-token-var">--color-${key}</code>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `).join('');

    const radii = [
      ['--radius-sm', 'sm', '4px'], ['--radius-md', 'md', '8px'], ['--radius-lg', 'lg', '12px'],
      ['--radius-xl', 'xl', '16px'], ['--radius-full', 'full', '9999px']
    ];
    const radiusHtml = `
      <div class="studio-radius-row">
        ${radii.map(([v, label]) => `
          <div class="studio-radius-cell">
            <span class="studio-radius-demo" style="border-radius:${v};"></span>
            <code>${v}</code>
            <span class="text-label-sm text-muted">${label}</span>
          </div>
        `).join('')}
      </div>
    `;

    const spaces = [
      ['--space-1', '4px'], ['--space-2', '8px'], ['--space-3', '12px'], ['--space-4', '16px'], ['--space-5', '20px'],
      ['--space-6', '24px'], ['--space-8', '32px'], ['--space-10', '40px'], ['--space-12', '48px']
    ];
    const spaceHtml = `
      <div class="studio-space-list">
        ${spaces.map(([v, px]) => `
          <div class="studio-space-row">
            <code class="studio-space-name">${v}</code>
            <span class="studio-space-bar" style="width:${px};"></span>
            <span class="text-label-sm text-muted">${px}</span>
          </div>
        `).join('')}
      </div>
    `;

    return studioCard({
      title: t('tok_title', 'Design Tokens & Surfaces'),
      desc: t('tok_desc', 'Live values read from the active theme via getComputedStyle — switch themes to see them update.'),
      iconName: 'settings',
      tone: 'secondary',
      codeKey: 'snippet-token-use',
      content: `
        ${colorBlocks}
        <div class="studio-token-group">
          <div class="studio-token-group-title">${t('tok_radius', 'Corner Radius Scale')}</div>
          ${radiusHtml}
        </div>
        <div class="studio-token-group">
          <div class="studio-token-group-title">${t('tok_spacing', 'Spacing Scale (4px base)')}</div>
          ${spaceHtml}
        </div>
      `
    });
  }


  // ==========================================================
  // 4. BILINGUAL TYPOGRAPHY
  // ==========================================================
  function renderTypographyStage() {
    registerSnippet('snippet-type-scale',
      `.text-headline-lg { font-family: var(--font-headline); font-size: 32px; font-weight: 600; line-height: 40px; }
.text-body-md   { font-family: var(--font-body); font-size: 16px; font-weight: 400; line-height: 24px; }`);

    const specimens = [
      { cls: 'text-headline-xl', label: 'Headline XL', size: '48 / 700', en: 'Grand Table & Dining', mm: 'ဂရန်း စားပွဲနှင့် ထမင်းဝိုင်း' },
      { cls: 'text-headline-lg', label: 'Headline LG', size: '32 / 600', en: "Tonight's Reservations", mm: 'ယနေ့ည ကြိုတင်စာရင်းများ' },
      { cls: 'text-headline-md', label: 'Headline MD', size: '24 / 600', en: 'Booking Ledger Overview', mm: 'ဘွတ်ကင် မှတ်တမ်း ခြုံငုံသုံးသပ်ချက်' },
      { cls: 'text-headline-sm', label: 'Headline SM', size: '20 / 500', en: 'Table Availability', mm: 'စားပွဲ ရနိုင်မှု' },
      { cls: 'text-body-lg', label: 'Body LG', size: '18 / 400', en: 'Walk-in guests can be seated immediately.', mm: 'ဧည့်သည်များ ချက်ချင်း နေရာချနိုင်ပါသည်။' },
      { cls: 'text-body-md', label: 'Body MD', size: '16 / 400', en: 'Manage staff shifts, table capacity and daily service windows.', mm: 'ဝန်ထမ်းအချိန်ဇယား၊ စားပွဲပမာဏနှင့် ဖွင့်ချိန်များကို စီမံပါ။' },
      { cls: 'text-body-sm', label: 'Body SM', size: '14 / 400', en: 'Coupons expire after 30 days.', mm: 'ကူပွန်များသည် ရက် ၃၀ အကြာတွင် သက်တမ်းကုန်ပါသည်။' },
      { cls: 'text-label-md', label: 'Label MD', size: '14 / 600', en: 'GUEST COUNT', mm: 'ဧည့်သည် ဦးရေ' },
      { cls: 'text-label-sm', label: 'Label SM', size: '12 / 500', en: 'CONFIRMED · PENDING · CANCELLED', mm: 'အတည်ပြု · ဆိုင်းငံ့ · ပယ်ဖျက်' }
    ];

    return studioCard({
      title: t('type_title', 'Bilingual Typography Scale'),
      desc: t('type_desc', 'Outfit for headlines, Inter for body — both with Padauk / Noto Sans Myanmar fallbacks. English and Myanmar specimens below.'),
      iconName: 'edit',
      tone: 'info',
      codeKey: 'snippet-type-scale',
      content: `
        ${specimens.map(s => `
          <div class="studio-type-specimen">
            <div class="studio-type-sample">
              <div class="${s.cls}" style="margin:0;">${s.en}</div>
              <div class="${s.cls} studio-mm" style="margin:0;">${s.mm}</div>
            </div>
            <div class="studio-type-meta">
              <code>${s.cls}</code>
              <span>${s.size}</span>
            </div>
          </div>
        `).join('')}
      `
    });
  }


  // ==========================================================
  // 5. ICON LIBRARY (Lucide registry)
  // ==========================================================
  function renderIconsStage() {
    registerSnippet('snippet-icon-use',
      `// Render a Lucide-style vector icon (themeable currentColor)
${'`'}${'${'}Components.icon('bell', 18)${'}'}${'`'}`);

    const names = (Components && Components.icons) ? Object.keys(Components.icons) : [];
    const cells = names.map(name => `
      <div class="studio-icon-cell" title="${name}">
        <span class="studio-icon-cell__glyph">${icon(name, 20)}</span>
        <code class="studio-icon-cell__name">${name}</code>
      </div>
    `).join('');

    return studioCard({
      title: t('icons_title', 'Lucide Icon Registry'),
      desc: t('icons_desc', `${names.length} mapped vector icons available through Components.icon(name, size). Only registered names are permitted — zero raw emojis.`),
      iconName: 'star',
      tone: 'warning',
      codeKey: 'snippet-icon-use',
      content: `<div class="studio-icon-grid">${cells}</div>`
    });
  }

  // ==========================================================
  // 6. BUTTONS & ACTIONS
  // ==========================================================
  function renderButtonsStage() {
    registerSnippet('snippet-btn-html',
      `<button class="btn btn-primary">${'${'}Components.icon('plus', 16)} New Booking</button>
<button class="btn btn-secondary">Secondary</button>
<button class="btn btn-outline btn-sm">Outline Small</button>
<button class="btn btn-danger" disabled>Delete</button>`);

    const variantRow = [
      { cls: 'btn-primary', label: t('btn_primary', 'Primary') },
      { cls: 'btn-secondary', label: t('btn_secondary', 'Secondary') },
      { cls: 'btn-outline', label: t('btn_outline', 'Outline') },
      { cls: 'btn-ghost', label: t('btn_ghost', 'Ghost') },
      { cls: 'btn-danger', label: t('btn_danger', 'Danger') },
      { cls: 'btn-success', label: t('btn_success', 'Success') }
    ];

    const sizeRow = [
      { cls: 'btn-primary btn-sm', label: t('btn_sm', 'Small'), html: false },
      { cls: 'btn-primary', label: t('btn_default', 'Default'), html: false },
      { cls: 'btn-primary btn-lg', label: t('btn_lg', 'Large'), html: false },
      { cls: 'btn-outline btn-icon', label: icon('phone', 18), html: true },
      { cls: 'btn-primary btn-icon', label: icon('plus', 18), html: true }
    ];

    const iconRow = [
      { cls: 'btn-primary', html: icon('plus', 16) + ' ' + t('btn_new_booking', 'New Booking') },
      { cls: 'btn-secondary', html: icon('download', 16) + ' ' + t('btn_export', 'Export') },
      { cls: 'btn-danger', html: icon('trash', 16) + ' ' + t('btn_delete', 'Delete') },
      { cls: 'btn-success', html: icon('check', 16) + ' ' + t('btn_confirm', 'Confirm') }
    ];

    const content = `
      <div class="studio-states-grid">
        ${variantRow.map(b => `<button type="button" class="btn ${b.cls}">${b.label}</button>`).join('')}
      </div>
      <div class="studio-token-group-title" style="margin-top:var(--space-4);">${t('btn_sizes_title', 'Sizes')}</div>
      <div class="studio-states-grid">
        ${sizeRow.map(b => `<button type="button" class="btn ${b.cls}">${b.html ? b.label : b.label}</button>`).join('')}
      </div>
      <div class="studio-token-group-title" style="margin-top:var(--space-4);">${t('btn_icons_title', 'With Icons')}</div>
      <div class="studio-states-grid">
        ${iconRow.map(b => `<button type="button" class="btn ${b.cls}">${b.html}</button>`).join('')}
      </div>
      <div class="studio-token-group-title" style="margin-top:var(--space-4);">${t('btn_states_title', 'States')}</div>
      <div class="studio-states-grid">
        <button type="button" class="btn btn-primary" disabled>${t('btn_disabled', 'Disabled')}</button>
        <button type="button" class="btn btn-primary"><span class="studio-btn-spinner"></span> ${t('btn_loading', 'Loading')}</button>
        <button type="button" class="btn btn-outline" onclick="ScreenDesignSystem.demoToast()">${icon('bell', 16)} ${t('btn_hover', 'Trigger Toast')}</button>
      </div>
      <div class="studio-token-group-title" style="margin-top:var(--space-4);">${t('btn_block_title', 'Block / Full-width')}</div>
      <button type="button" class="btn btn-primary btn-block">${icon('store', 16)} ${t('btn_block_label', 'Publish Shop')}</button>
    `;

    return studioCard({
      title: t('btn_title', 'Button System & Actions'),
      desc: t('btn_desc', '6 variants × 3 sizes with icon, disabled, loading and block states. Minimum 44px touch targets.'),
      iconName: 'check',
      tone: 'primary',
      codeKey: 'snippet-btn-html',
      content
    });
  }

  function demoToast() {
    if (typeof showToast === 'function') {
      showToast('info', t('toast_demo_title', 'Toast Notification'), t('toast_demo_msg', 'This is a live toast rendered by the global showToast() system.'));
    }
  }


  // ==========================================================
  // 7. BADGES & STATUS CHIPS
  // ==========================================================
  function renderBadgesStage() {
    registerSnippet('snippet-badge-html',
      `<span class="badge badge--confirmed"><span class="badge-dot"></span> Confirmed</span>
<span class="badge badge--pending"><span class="badge-dot"></span> Pending</span>
// Or via helper
Components.statusBadge('checked_in');`);

    const badgeItems = [
      ['confirmed', 'Confirmed'], ['active', 'Active'], ['success', 'Success'],
      ['pending', 'Pending'], ['waiting', 'Waiting'], ['reviewing', 'Reviewing'],
      ['cancelled', 'Cancelled'], ['error', 'Error'], ['rejected', 'Rejected'],
      ['no-show', 'No Show'], ['checked-in', 'Checked In'], ['completed', 'Completed'],
      ['expired', 'Expired'], ['notified', 'Notified'], ['info', 'Info']
    ];

    const badgeContent = `
      <div class="studio-token-group-title">${t('badge_variants', 'Badge Variants')}</div>
      <div class="studio-badge-grid">
        ${badgeItems.map(([cls, label]) => `<span class="badge badge--${cls}"><span class="badge-dot"></span> ${label}</span>`).join('')}
      </div>
      <div class="studio-token-group-title" style="margin-top:var(--space-4);">${t('badge_helper', 'statusBadge() Helper Output')}</div>
      <div class="studio-badge-grid">
        ${['confirmed', 'pending', 'checked_in', 'completed', 'cancelled', 'no_show', 'paid', 'suspended'].map(st => Components.statusBadge(st)).join('')}
      </div>
    `;

    return studioCard({
      title: t('badge_title', 'Badges, Chips & Status'),
      desc: t('badge_desc', 'Semantic status chips for the reservation lifecycle and account states. Reservation statuses stay separate from account operational states.'),
      iconName: 'tag',
      tone: 'warning',
      codeKey: 'snippet-badge-html',
      content: badgeContent
    });
  }


  // ==========================================================
  // 8. FORM CONTROLS
  // ==========================================================
  function renderFormsStage() {
    registerSnippet('snippet-form-html',
      `<div class="form-group">
  <label class="form-label">Guest Name <span class="required">*</span></label>
  <input class="form-input" type="text" placeholder="e.g. Aung Aung" />
</div>
<label class="form-check"><input type="checkbox" /> SMS confirmation</label>
<label class="toggle"><input type="checkbox" /><span class="toggle__slider"></span></label>`);

    const content = `
      <div class="grid grid-2" style="gap:var(--space-4); grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));">
        <div class="form-group">
          <label class="form-label">${t('form_guest_name', 'Guest Name')} <span class="required">*</span></label>
          <input class="form-input" type="text" placeholder="${t('form_guest_ph', 'e.g. Aung Aung')}" value="Maung Maung" />
        </div>
        <div class="form-group">
          <label class="form-label">${t('form_service', 'Service')}</label>
          <select class="form-select">
            <option>${t('form_lunch', 'Lunch Service')}</option>
            <option>${t('form_dinner', 'Dinner Service')}</option>
            <option>${t('form_brunch', 'Weekend Brunch')}</option>
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">${t('form_email', 'Email')}</label>
          <div class="form-input-icon">
            <span class="input-icon">${icon('mail', 16)}</span>
            <input class="form-input" type="email" placeholder="owner@shop.com" />
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">${t('form_error', 'Phone (Validation Error)')}</label>
          <input class="form-input error" type="text" value="0998-77" />
          <span class="form-error">${icon('alertCircle', 14)} ${t('form_error_msg', 'Invalid Myanmar phone number format')}</span>
        </div>
        <div class="form-group">
          <label class="form-label">${t('form_success', 'Phone (Validated)')}</label>
          <input class="form-input" type="text" value="09 765 432 100" style="border-color:var(--color-success); box-shadow:0 0 0 1px var(--color-success);" />
          <span class="form-hint" style="color:var(--color-on-success-container);">${icon('checkCircle', 14)} ${t('form_valid', 'Valid Myanmar number')}</span>
        </div>
        <div class="form-group">
          <label class="form-label">${t('form_notes', 'Special Requests')}</label>
          <textarea class="form-textarea" placeholder="${t('form_notes_ph', 'Window seat, birthday cake…')}"></textarea>
        </div>
      </div>
      <div class="studio-token-group-title" style="margin-top:var(--space-2);">${t('form_selection', 'Selection Controls')}</div>
      <div class="studio-form-extra">
        <label class="form-check"><input type="checkbox" checked /> ${t('form_sms', 'Send SMS confirmation')}</label>
        <label class="form-check"><input type="radio" name="dss-pre" checked /> ${t('form_walkin', 'Walk-in')}</label>
        <label class="form-check"><input type="radio" name="dss-pre" /> ${t('form_advance', 'Advance booking')}</label>
        <span style="display:inline-flex; align-items:center; gap:var(--space-2);">
          <label class="toggle"><input type="checkbox" checked /><span class="toggle__slider"></span></label>
          <span class="text-body-sm">${t('form_toggle', 'Auto-assign table')}</span>
        </span>
      </div>
      <div class="studio-token-group-title" style="margin-top:var(--space-4);">${t('form_custom', 'Custom Select & Phone Input')}</div>
      <div class="grid grid-2" style="gap:var(--space-4); grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));">
        <div class="form-group">
          <label class="form-label">${t('form_tier', 'Subscription Tier')}</label>
          ${Components.customSelect({
            id: 'dss-preview-tier',
            value: 'pro',
            fullWidth: true,
            options: [
              { value: 'pro', label: t('tier_pro', 'Professional Plan'), icon: 'store', badge: t('tier_active', 'Active'), badgeClass: 'badge--success' },
              { value: 'growth', label: t('tier_growth', 'Growth Plan'), icon: 'trending' },
              { value: 'free', label: t('tier_free', 'Free Trial'), icon: 'sparkles' }
            ]
          })}
        </div>
        <div class="form-group">
          <label class="form-label">${t('form_phone', 'Phone Input')}</label>
          ${Components.phoneInput({ id: 'dss-phone', value: '09 765 432 100' })}
        </div>
      </div>
    `;

    return studioCard({
      title: t('form_title', 'Form Controls & Inputs'),
      desc: t('form_desc', 'High-contrast fields with 44px touch targets, visible validation states and consistent focus rings.'),
      iconName: 'edit',
      tone: 'secondary',
      codeKey: 'snippet-form-html',
      content
    });
  }


  // ==========================================================
  // 9. CARDS & KPIs
  // ==========================================================
  function renderCardsStage() {
    registerSnippet('snippet-card-html',
      `<div class="card">
  <div class="card__header"><h3 class="card__title">Daily Overview</h3></div>
  <p class="card__subtitle">Subtitle text here</p>
</div>
Components.kpiCard('calendar', 'Today’s Bookings', '42', '+12% vs yesterday', 'up', 'primary');`);

    const content = `
      <div class="grid grid-2" style="gap:var(--space-4); grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));">
        <div class="card">
          <div class="card__header"><h3 class="card__title">${t('card_default', 'Default Card')}</h3></div>
          <p class="card__subtitle">${t('card_sub', 'Rounded surface with subtle elevation — the default content container.')}</p>
        </div>
        <div class="card card--glass">
          <div class="card__header"><h3 class="card__title">${t('card_glass', 'Glass Card')}</h3></div>
          <p class="card__subtitle">${t('card_glass_sub', 'Frosted backdrop-blur surface used for floating panels.')}</p>
        </div>
        <div class="card card--outlined">
          <div class="card__header"><h3 class="card__title">${t('card_outlined', 'Outlined Card')}</h3></div>
          <p class="card__subtitle">${t('card_outlined_sub', 'Border-only surface on tinted backgrounds.')}</p>
        </div>
        <div class="card card--hover">
          <div class="card__header"><h3 class="card__title">${t('card_hover', 'Hover Card')}</h3></div>
          <p class="card__subtitle">${t('card_hover_sub', 'Elevates on hover — great for tappable tiles.')}</p>
        </div>
      </div>
      <div class="studio-token-group-title" style="margin-top:var(--space-4);">${t('card_kpi', 'KPI / Stat Cards')}</div>
      <div class="grid grid-2" style="gap:var(--space-4); grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));">
        ${Components.kpiCard('calendar', t('kpi_bookings', 'Today’s Bookings'), '42', '+12% ' + t('kpi_vs', 'vs yesterday'), 'up', 'primary')}
        ${Components.kpiCard('checkCircle', t('kpi_checked', 'Checked In'), '28', t('kpi_on_track', 'On track'), 'up', 'success')}
        ${Components.kpiCard('users', t('kpi_guests', 'Guests Served'), '136', '+8% ' + t('kpi_vs', 'vs last week'), 'up', 'warning')}
        ${Components.kpiCard('alertCircle', t('kpi_noshow', 'No-Shows'), '3', '-2 ' + t('kpi_vs', 'vs yesterday'), 'down', 'error')}
        ${Components.kpiCard('star', t('kpi_rating', 'Avg Rating'), '4.8', Components.starRating(4.8).replace('<div class="star-rating', '<div style="display:inline-flex;" class="star-rating'), 'up', 'info')}
      </div>
    `;

    return studioCard({
      title: t('card_title', 'Cards & KPI Surfaces'),
      desc: t('card_desc', 'Card variants plus the kpiCard() helper with colored accents and trend indicators.'),
      iconName: 'creditCard',
      tone: 'success',
      codeKey: 'snippet-card-html',
      content
    });
  }

  // ==========================================================
  // 10. DATA TABLES
  // ==========================================================
  function renderTablesStage() {
    registerSnippet('snippet-table-html',
      `Components.dataTable({
  columns: ['Guest', 'Time', 'Table', 'Status', 'Amount'],
  rows: \`<tr><td>...</td></tr>\`,
  searchPlaceholder: 'Search guests…',
  pagination: true
});`);

    const rows = [
      ['Maung Maung', '12:30 PM', 'T4', Components.statusBadge('confirmed'), 'MMK 120,000'],
      ['Su Su', '12:45 PM', 'T2', Components.statusBadge('checked_in'), 'MMK 86,000'],
      ['Ko Ko', '1:00 PM', 'T7', Components.statusBadge('pending'), 'MMK 54,500'],
      ['Hnin Hnin', '1:15 PM', 'T1', Components.statusBadge('completed'), 'MMK 210,000'],
      ['Aung Aung', '1:30 PM', 'T5', Components.statusBadge('cancelled'), '—']
    ];

    const rowsHtml = rows.map(r =>
      `<tr>${r.map((c, i) => i === 3 ? `<td>${c}</td>` : `<td>${c}</td>`).join('')}</tr>`
    ).join('');

    const content = Components.dataTable({
      columns: ['Guest', 'Time', 'Table', 'Status', 'Amount'],
      rows: rowsHtml,
      searchPlaceholder: t('table_search', 'Search guests…'),
      actions: `<button type="button" class="btn btn-primary btn-sm">${icon('plus', 14)} ${t('table_add', 'Add')}</button>`,
      pagination: true
    });

    return studioCard({
      title: t('table_title', 'Enterprise Data Tables'),
      desc: t('table_desc', 'High-density responsive tables that collapse to touch-friendly cards on mobile.'),
      iconName: 'list',
      tone: 'info',
      codeKey: 'snippet-table-html',
      content
    });
  }


  // ==========================================================
  // 11. MODALS & ALERTS (overlays)
  // ==========================================================
  function openDemoModal(size) {
    const existing = document.getElementById('dss-demo-modal');
    if (existing) existing.remove();
    const isSm = size === 'sm';
    const modal = document.createElement('div');
    modal.id = 'dss-demo-modal';
    modal.className = 'modal-backdrop animate-fade-in';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.innerHTML = `
      <div class="modal ${isSm ? 'modal--sm' : 'modal--lg'} animate-scale-in" onclick="event.stopPropagation()">
        <div class="modal__header">
          <h3 class="modal__title">${isSm ? t('modal_sm', 'Compact Dialog') : t('modal_lg', 'Large Booking Dialog')}</h3>
          <button type="button" class="modal__close" aria-label="Close" onclick="ScreenDesignSystem.closeDemoModal()">${icon('x', 18)}</button>
        </div>
        <div class="modal__body" style="padding:var(--space-5) var(--space-6);">
          ${isSm
            ? `<p class="text-body-sm" style="color:var(--color-on-surface-variant); line-height:1.6;">${t('modal_sm_msg', 'A compact 400px dialog for quick confirmations and lightweight actions.')}</p>`
            : `<div class="grid grid-2" style="gap:var(--space-4);">
                 <div class="form-group"><label class="form-label">${t('modal_guest', 'Guest')}</label><input class="form-input" value="Maung Maung" /></div>
                 <div class="form-group"><label class="form-label">${t('modal_guests', 'Guests')}</label><input class="form-input" type="number" value="4" /></div>
               </div>
               <div class="form-group"><label class="form-label">${t('modal_notes', 'Requests')}</label><textarea class="form-textarea" placeholder="${t('modal_notes_ph', 'Window seat…')}"></textarea></div>`}
        </div>
        <div class="modal__footer" style="display:flex; justify-content:flex-end; gap:var(--space-2); padding:var(--space-4) var(--space-6); border-top:1px solid var(--color-outline-variant);">
          <button type="button" class="btn btn-ghost" onclick="ScreenDesignSystem.closeDemoModal()">${t('cancel', 'Cancel')}</button>
          <button type="button" class="btn btn-primary" onclick="ScreenDesignSystem.closeDemoModal()">${isSm ? t('ok', 'OK') : t('save', 'Save')}</button>
        </div>
      </div>
    `;
    modal.addEventListener('click', () => ScreenDesignSystem.closeDemoModal());
    document.body.appendChild(modal);
  }

  function closeDemoModal() {
    const modal = document.getElementById('dss-demo-modal');
    if (!modal) return;
    modal.classList.add('removing');
    setTimeout(() => { if (modal.parentElement) modal.remove(); }, 150);
  }

  async function demoAlert() {
    if (typeof Components !== 'undefined' && Components.alert) {
      await Components.alert({ title: t('alert_demo', 'Notice'), message: t('alert_demo_msg', 'This is the imperative alert() dialog rendered by the design system.'), type: 'info' });
    } else if (typeof alert === 'function') { alert(t('alert_demo', 'Notice')); }
  }

  async function demoConfirm() {
    if (typeof Components !== 'undefined' && Components.confirm) {
      const ok = await Components.confirm({ title: t('confirm_demo', 'Confirm Action'), message: t('confirm_demo_msg', 'Delete this booking? This cannot be undone.'), confirmLabel: t('delete', 'Delete'), isDanger: true });
      if (ok && typeof showToast === 'function') showToast('success', t('confirm_done', 'Confirmed'), t('confirm_done_msg', 'The demo booking was deleted.'));
    }
  }


  function renderOverlaysStage() {
    registerSnippet('snippet-modal-html',
      `<div class="modal-backdrop">
  <div class="modal modal--sm">
    <div class="modal__header"><h3 class="modal__title">Title</h3></div>
    <div class="modal__body">Body content</div>
  </div>
</div>
// Imperative variants
await Components.alert({ title, message, type: 'info' });
const ok = await Components.confirm({ title, message, isDanger: true });`);

    const content = `
      <div class="studio-states-grid">
        <button type="button" class="btn btn-secondary" onclick="ScreenDesignSystem.openDemoModal('sm')">${icon('info', 16)} ${t('modal_open_sm', 'Open Compact Modal')}</button>
        <button type="button" class="btn btn-primary" onclick="ScreenDesignSystem.openDemoModal('lg')">${icon('info', 16)} ${t('modal_open_lg', 'Open Large Modal')}</button>
        <button type="button" class="btn btn-outline" onclick="ScreenDesignSystem.demoAlert()">${icon('info', 16)} ${t('alert_trigger', 'Trigger Alert')}</button>
        <button type="button" class="btn btn-danger" onclick="ScreenDesignSystem.demoConfirm()">${icon('alertTriangle', 16)} ${t('confirm_trigger', 'Trigger Confirm')}</button>
      </div>
      <p class="text-body-sm text-muted" style="margin-top:var(--space-3);">${t('modal_note', 'Modals adapt into full-height bottom sheets on mobile viewports.')}</p>
    `;

    return studioCard({
      title: t('modal_title', 'Modals, Dialogs & Alerts'),
      desc: t('modal_desc', 'Scrim + centered dialog patterns, plus the imperative alert() and confirm() helpers.'),
      iconName: 'info',
      tone: 'error',
      codeKey: 'snippet-modal-html',
      content
    });
  }

  // ==========================================================
  // 12. TOAST NOTIFICATIONS
  // ==========================================================
  function renderToastsStage() {
    registerSnippet('snippet-toast-use',
      `showToast('success', 'Booking Confirmed', 'Reservation RES-2026-001 is set.');
showToast('error', 'Sync Failed', 'Could not reach the server.');
showToast('warning', 'Capacity Full', 'This slot is fully booked.');
showToast('info', 'Reminder', 'Auto-assign is enabled.');`);

    const kinds = [
      ['success', 'Success', 'checkCircle'],
      ['info', 'Information', 'info'],
      ['warning', 'Warning', 'alertTriangle'],
      ['error', 'Error', 'alertCircle']
    ];

    const content = `
      <div class="studio-states-grid">
        ${kinds.map(([type, label, ic]) => `
          <button type="button" class="btn btn-outline" onclick="showToast('${type}', '${label}', '${t('toast_demo_msg', 'A live notification from the global toast system.')}')">${icon(ic, 16)} ${label}</button>
        `).join('')}
      </div>
      <p class="text-body-sm text-muted" style="margin-top:var(--space-3);">${t('toast_note', 'Toasts pause their auto-dismiss timer on hover and keyboard focus.')}</p>
    `;

    return studioCard({
      title: t('toast_title', 'Toast Notifications'),
      desc: t('toast_desc', 'Non-blocking status feedback rendered by the global showToast() system.'),
      iconName: 'bell',
      tone: 'warning',
      codeKey: 'snippet-toast-use',
      content
    });
  }

  // ==========================================================
  // Public API
  // ==========================================================
  return {
    render,
    setCategory,
    switchCardTab,
    copySnippet,
    applyTheme,
    resetTheme,
    openDemoModal,
    closeDemoModal,
    demoAlert,
    demoConfirm,
    demoToast
  };
})();


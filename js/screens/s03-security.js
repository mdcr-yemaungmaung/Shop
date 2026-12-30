/* ============================================================
   EzBookNow Screen S-03 — Security Settings (セキュリティ設定)
   ------------------------------------------------------------
   Renumbered from legacy S-10 (EzBookNow_ID再採番対応表.md §3.2)
   Basic Design .... 画面設計書 §3.29 / §3.21.2, メッセージ設計書, コード設計書 §1.2(1)
   Design System ... Kinetic Glass (DESIGN.md) — semantic tokens only, no raw emoji
   Structure ....... One-page unified settings container (Language, Password, 2FA, Sessions)
                     with bottom Global Save button + Modal dialogs for complex wizards
                     (2FA Setup, Deactivation, Device Migration, Recovery Reissue)
   Closed gaps ..... 10 one-time recovery codes, unused-code counter with <=1 warning,
                     and the「リカバリコードを再発行」flow (TOTP + confirm dialog)
   DevTools ........ Phase 1/2 simulator + audit trail moved to StateDock
                     (`ScreenS03.demoStates`); historical audit log stays in AD-07
   ============================================================ */

const ScreenS03 = (() => {
  /* ── Persistence keys (S-03, legacy S-10 fallback) ─────────── */
  const KEYS = {
    twofa: 's03_2fa_enabled',
    phase: 's03_phase',
    remaining: 's03_recovery_remaining'
  };
  const LEGACY_KEYS = {
    twofa: 's10_2fa_enabled',
    phase: 's10_phase'
  };

  /* ── Basic Design constants (画面設計書 §3.29) ──────────────── */
  const RECOVERY_TOTAL = 10;              // 2FA有効化時に10個を1回だけ表示
  const RECOVERY_WARN_AT = 1;             // 残1個以下は警告表示し再発行を促す
  const PASSWORD_MIN_LENGTH = 8;          // 非機能要件定義書 3.1
  const DEMO_AUTH = (typeof MockData !== 'undefined' && MockData.demoAuth) ? MockData.demoAuth : {};
  const DEMO_TOTP_CODE = DEMO_AUTH.totpCode || '';
  const DEMO_CURRENT_PASSWORDS = DEMO_AUTH.currentPasswords ? [...DEMO_AUTH.currentPasswords] : [];
  const SECRET_KEY_RAW = DEMO_AUTH.secretKeyRaw || '';
  const SECRET_KEY_DISPLAY = DEMO_AUTH.secretKeyDisplay || '';
  const TOAST_MS = 4200;

  /* ── i18n / icon helpers (English baseline, zero hardcoded copy) ── */
  function t(key, params) {
    let value = I18n.t(key, params);
    if (typeof value === 'string') {
      value = value.replace(/\s*[\(（]BD\s*§3\.29[\)）]/gi, '').replace(/NFR-SEC-01\s*·?\s*/gi, '');
    }
    return value;
  }

  function icon(name, size = 18) {
    if (typeof Components !== 'undefined' && typeof Components.icon === 'function') {
      return Components.icon(name, size);
    }
    return '';
  }

  function announce(message) {
    const el = document.getElementById('s03-sr-announcements');
    if (el) {
      el.textContent = '';
      setTimeout(() => { el.textContent = message; }, 50);
    }
  }

  function toast(type, title, message) {
    if (typeof showToast === 'function') {
      showToast(type, title, message, TOAST_MS);
    }
    announce(`${title}: ${message}`);
  }

  /* ── Persistence helpers ───────────────────────────────────── */
  function readRaw(key, legacyKey) {
    try {
      const value = localStorage.getItem(key);
      if (value !== null && value !== undefined) return value;
      if (legacyKey) return localStorage.getItem(legacyKey);
    } catch (e) { /* storage unavailable */ }
    return null;
  }

  function readFlag(flagKey, legacyKey) {
    const raw = readRaw(flagKey, legacyKey);
    if (raw === null) return false;
    return raw === 'true' || raw === '1';
  }

  function writeRaw(key, value) {
    try { localStorage.setItem(key, String(value)); } catch (e) { /* ignore */ }
  }

  function writeFlag(key, enabled) {
    writeRaw(key, enabled ? 'true' : 'false');
  }

  /* ── Runtime state ─────────────────────────────────────────── */
  let twofaEnabled = readFlag(KEYS.twofa, LEGACY_KEYS.twofa);
  let isPhase2 = readRaw(KEYS.phase, LEGACY_KEYS.phase) === '2';

  let storedRemaining = parseInt(readRaw(KEYS.remaining, null), 10);
  let recoveryRemaining = Number.isFinite(storedRemaining)
    ? Math.min(Math.max(storedRemaining, 0), RECOVERY_TOTAL)
    : (twofaEnabled ? RECOVERY_TOTAL : 0);

  // One-time reveal buffer: codes are shown exactly once after activation/reissue.
  let revealedCodes = null;

  // Modal dialog controls
  let showSetupWizard = false;
  let showDeactivateWizard = false;
  let showReissueModal = false;
  let migrationMode = false;
  let migrationStep = 1;                 // 1 = Authorize with current TOTP or recovery code, 2 = New QR setup
  let migrationAuthMethod = 'totp';       // 'totp' | 'recovery'

  let showCurrentPwd = false;
  let showNewPwd = false;
  let showConfirmPwd = false;

  // Language selection state
  let pendingLang = null;

  /* ── Active login sessions (BD §3.29 ログインセッション一覧) ── */
  let sessions = defaultSessions();
  let passwordChanged = false;

  /* ── Mock authorization scope (BD §3.29: 本人アカウントのみ) ── */
  function getActiveRole() {
    try {
      if (typeof Router !== 'undefined' && typeof Router.getAuth === 'function') {
        const auth = Router.getAuth();
        if (auth && auth.role) return auth.role;
      }
      const saved = localStorage.getItem('shop_user_role');
      if (saved) return saved;
    } catch (e) { /* ignore */ }
    return 'shop_owner';
  }

  /* ── Simulated Database Store (BD §3.7, §3.21.2, §3.26) ────── */
  function getMockDb() {
    const currentLang = typeof I18n !== 'undefined' && typeof I18n.getLang === 'function' ? I18n.getLang() : 'en';
    const activeDbLang = toDbLangCode(currentLang);
    let db = null;
    try {
      const stored = localStorage.getItem('s03_mock_db');
      if (stored) db = JSON.parse(stored);
    } catch (e) { /* ignore */ }

    if (!db) {
      db = {
        shop_users: {
          id: 'usr-shop-001',
          shop_id: 'shp-001',
          email: 'owner@ezbooknow.demo',
          role: getActiveRole(),
          preferred_lang: activeDbLang,
          updated_at: new Date().toISOString()
        },
        auth_mfa_factors: [
          {
            id: 'factor-totp-001',
            user_id: 'usr-shop-001',
            factor_type: 'totp',
            friendly_name: 'Primary Authenticator',
            status: twofaEnabled ? 'verified' : 'unverified',
            secret: SECRET_KEY_RAW,
            created_at: new Date().toISOString()
          }
        ],
        operation_logs: JSON.parse(localStorage.getItem('s03_security_events') || '[]')
      };
    } else {
      if (db.shop_users) {
        db.shop_users.preferred_lang = activeDbLang;
      }
    }
    saveMockDb(db);
    return db;
  }

  function saveMockDb(db) {
    try {
      localStorage.setItem('s03_mock_db', JSON.stringify(db));
    } catch (e) { /* ignore */ }
  }

  /* ── Audit trail mirror (operation_logs §3.26) ─────────────── */
  function logAudit(action, detail) {
    try {
      const logs = JSON.parse(localStorage.getItem('s03_security_events') || '[]');
      const entry = {
        id: 'log-' + Date.now().toString(36),
        at: new Date().toISOString(),
        action,
        detail,
        user_id: 'usr-shop-001',
        target: 'operation_logs'
      };
      logs.unshift(entry);
      localStorage.setItem('s03_security_events', JSON.stringify(logs.slice(0, 100)));

      const db = getMockDb();
      db.operation_logs = logs.slice(0, 50);
      saveMockDb(db);
    } catch (e) { /* ignore */ }
  }

  /* ── Recovery code generation (BD §3.29: 10 single-use codes) ── */
  function generateRecoveryCodes(count = RECOVERY_TOTAL) {
    const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    const list = [];
    for (let i = 0; i < count; i += 1) {
      let head = '';
      let tail = '';
      for (let j = 0; j < 4; j += 1) {
        head += alphabet.charAt(Math.floor(Math.random() * alphabet.length));
        tail += alphabet.charAt(Math.floor(Math.random() * alphabet.length));
      }
      list.push(head + '-' + tail);
    }
    return list;
  }

  function setRecoveryRemaining(value) {
    recoveryRemaining = Math.min(Math.max(value, 0), RECOVERY_TOTAL);
    writeRaw(KEYS.remaining, recoveryRemaining);
  }

  /* ── Screen-scoped styles (semantic tokens only, 360px safe) ── */
  function stylesHtml() {
    return `
    `;
  }

  /* ── Header: Standard Page Header (BD §3.29) ── */
  function headerHtml() {
    const titleHtml = t('security_settings');

    if (typeof Components !== 'undefined' && typeof Components.pageHeader === 'function') {
      return Components.pageHeader(titleHtml);
    }
    return `
      <div class="page-header" style="margin-bottom:20px;">
        <div>
          <h1 class="page-header__title">${titleHtml}</h1>
        </div>
      </div>
    `;
  }

  /* ── Section 1: Display Language (BD §3.29 表示言語) ────────── */
  function languageSectionHtml() {
    const curLang = pendingLang !== null
      ? pendingLang
      : ((typeof I18n !== 'undefined' && typeof I18n.getLang === 'function') ? I18n.getLang() : 'en');

    const selectHtml = Components.customSelect({
      id: 's03-lang-select',
      value: curLang,
      options: [
        { value: 'en', label: 'English' },
        { value: 'mm', label: 'မြန်မာ' },
        { value: 'ja', label: '日本語' }
      ],
      onChange: 'ScreenS03.setPendingLang',
      style: 'height:40px; font-size:13px; font-weight:600; width:100%;'
    });

    return `
      <div class="s03-section s03-section--lang" id="s03-sec-language">
        <div class="s03-lang-row">
          <div class="s03-lang-info">
            <h2 class="s03-section__title">
              <span style="color:var(--color-primary); display:inline-flex;">${icon('globe', 20)}</span>
              ${t('s03_lang_section_title')}
            </h2>
            <p class="s03-section__desc">${t('s03_lang_hint')}</p>
          </div>
          <div class="s03-lang-control" aria-label="${t('s03_lang_section_title')}">
            ${selectHtml}
          </div>
        </div>
      </div>
    `;
  }

  /* ── Section 2: Password change (BD §3.29 パスワード変更) ───── */
  function passwordFieldHtml(id, labelKey, type, onToggle, placeholder, defaultValue = '') {
    const isNewOrConfirm = id === 'pwd-new' || id === 'pwd-confirm';
    const focusAttrs = isNewOrConfirm
      ? 'onfocus="ScreenS03.handlePasswordFocus()" onblur="ScreenS03.handlePasswordBlur()"'
      : '';

    return `
      <div>
        <label class="s03-label" for="${id}">${t(labelKey)}</label>
        <div class="s03-input-wrap">
          <input type="${type}" class="s03-input" id="${id}" autocomplete="off"
                 placeholder="${placeholder || ''}"
                 value="${defaultValue}"
                 ${focusAttrs}
                 oninput="ScreenS03.validatePasswordForm(); ScreenS03.clearPwdAlert()">
          <button type="button" class="s03-eye" aria-label="${t('s03_toggle_visibility')}"
                  onclick="ScreenS03.togglePasswordVis('${onToggle}')">
            ${icon(showCurrentPwd && onToggle === 'current' || showNewPwd && onToggle === 'new' || showConfirmPwd && onToggle === 'confirm' ? 'eyeOff' : 'eye', 16)}
          </button>
        </div>
      </div>
    `;
  }

  function passwordRulesHtml() {
    const rules = [
      { id: 'rule-length', label: t('password_req_length') },
      { id: 'rule-letters', label: t('password_req_letters') },
      { id: 'rule-numbers', label: t('password_req_numbers') },
      { id: 'rule-match', label: t('password_match_status') }
    ];
    return `
      <div class="s03-rules">
        ${rules.map((rule) => `
          <div class="s03-rule" id="${rule.id}">
            <span class="s03-rule__icon rule-icon">${icon('x', 12)}</span>
            <span>${rule.label}</span>
          </div>
        `).join('')}
      </div>
    `;
  }

  function passwordSectionHtml() {
    return `
      <div class="s03-section" id="s03-sec-password">
        <div class="s03-section__header">
          <div>
            <h2 class="s03-section__title">
              <span style="color:var(--color-primary); display:inline-flex;">${icon('key', 20)}</span>
              ${t('change_password_title')}
            </h2>
            <p class="s03-section__desc">${t('s03_pwd_blank_hint')}</p>
          </div>
          <span class="s03-badge s03-badge--neutral">${t('s03_password_policy_badge')}</span>
        </div>

        <div class="s03-form-constrained">
          <div id="pwd-alert" class="s03-banner s03-banner--error" role="alert"></div>

          <div style="margin-bottom:18px;">
            ${passwordFieldHtml('pwd-current', 'current_password', showCurrentPwd ? 'text' : 'password', 'current', t('s03_pwd_current_placeholder'), 'password123')}
          </div>

          <div class="s03-password-fields-wrap">
            <div class="s03-grid-2">
              ${passwordFieldHtml('pwd-new', 'new_password', showNewPwd ? 'text' : 'password', 'new', t('s03_pwd_new_placeholder'), '')}
              ${passwordFieldHtml('pwd-confirm', 'confirm_new_password', showConfirmPwd ? 'text' : 'password', 'confirm', t('s03_pwd_confirm_placeholder'), '')}
            </div>

            <div id="pwd-rules-popover" class="s03-popover" role="tooltip" aria-hidden="true">
              <div class="s03-popover__title">
                <span style="color:var(--color-primary); display:inline-flex;">${icon('shield', 14)}</span>
                ${t('password_policy_title')}
              </div>
              ${passwordRulesHtml()}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  /* ── Section 3: Two-Factor Authentication (BD §3.29) ───────── */
  function twoFactorSectionHtml() {
    const isLow = recoveryRemaining <= RECOVERY_WARN_AT;
    const canCopy = Array.isArray(revealedCodes) && revealedCodes.length > 0;

    return `
      <div class="s03-section" id="s03-sec-2fa">
        <div class="s03-section__header" style="margin-bottom:14px;">
          <div>
            <h2 class="s03-section__title">
              <span style="color:var(--color-primary); display:inline-flex;">${icon('shield', 20)}</span>
              ${t('two_factor_title')}
            </h2>
            <p class="s03-section__desc">${t('two_factor_desc')}</p>
          </div>
          <span class="s03-badge ${twofaEnabled ? 's03-badge--on' : 's03-badge--off'}">
            ${twofaEnabled
              ? icon('check', 14) + ' ' + t('s03_2fa_active_badge')
              : icon('x', 14) + ' ' + t('s03_2fa_inactive_badge')}
          </span>
        </div>

        <div class="s03-list-rows" style="display:flex; flex-direction:column; gap:10px; margin-bottom:14px;">
          <!-- Row 1: Authenticator App -->
          <div class="s03-list-row" style="display:flex; justify-content:space-between; align-items:center; gap:12px; padding:12px 16px; background:var(--color-surface-container-low); border:1px solid var(--color-outline-variant); border-radius:var(--radius-md); flex-wrap:wrap;">
            <div style="display:flex; align-items:center; gap:12px; min-width:200px;">
              <span style="color:var(--color-primary); display:inline-flex;">${icon('smartphone', 20)}</span>
              <div>
                <div style="font-size:13.5px; font-weight:700; color:var(--color-on-surface);">${t('s03_auth_app_title')}</div>
                <div style="font-size:12px; color:var(--color-on-surface-variant);">${t('s03_auth_app_desc')}</div>
              </div>
            </div>

            <div style="display:flex; align-items:center; gap:8px;">
              ${twofaEnabled ? `
                <button type="button" class="btn btn-outline btn-sm" onclick="ScreenS03.startDeviceMigration()">
                  ${icon('refresh', 14)} ${t('s03_change_app_btn')}
                </button>
                <button type="button" class="btn btn-ghost btn-sm" style="color:var(--color-error);" onclick="ScreenS03.trigger2FAWizard()">
                  ${icon('lock', 14)} ${t('disable_2fa')}
                </button>
              ` : `
                <button type="button" class="btn btn-primary btn-sm" onclick="ScreenS03.trigger2FAWizard()">
                  ${icon('shield', 14)} ${t('enable_2fa')}
                </button>
              `}
            </div>
          </div>

          <!-- Row 2: Recovery Codes -->
          <div class="s03-list-row" style="display:flex; justify-content:space-between; align-items:center; gap:12px; padding:12px 16px; background:var(--color-surface-container-low); border:1px solid ${twofaEnabled && isLow ? 'var(--color-accent)' : 'var(--color-outline-variant)'}; border-radius:var(--radius-md); flex-wrap:wrap;">
            <div style="display:flex; align-items:center; gap:12px; min-width:200px;">
              <span style="color:var(--color-primary); display:inline-flex;">${icon('key', 20)}</span>
              <div>
                <div style="display:flex; align-items:center; gap:8px;">
                  <span style="font-size:13.5px; font-weight:700; color:var(--color-on-surface);">${t('backup_codes_title')}</span>
                  ${twofaEnabled ? `
                    <span class="s03-badge ${isLow ? 's03-badge--warn' : 's03-badge--neutral'}" style="font-size:11px; padding:2px 8px;">
                      ${recoveryRemaining} / ${RECOVERY_TOTAL} remaining
                    </span>
                  ` : ''}
                </div>
                <div style="font-size:12px; color:var(--color-on-surface-variant);">
                  ${twofaEnabled
                    ? (isLow ? `<span style="color:var(--color-on-warning-container); font-weight:600;">${t('s03_low_backup_codes_warn')}</span>` : `${t('s03_backup_codes_desc')}`)
                    : `${t('s03_backup_codes_auto_gen')}`}
                </div>
              </div>
            </div>

            <div style="display:flex; align-items:center; gap:8px;">
              ${twofaEnabled ? `
                ${canCopy ? `
                  <button type="button" class="btn btn-ghost btn-sm" onclick="ScreenS03.copyBackupCodes()">
                    ${icon('clipboard', 14)} ${t('copy_backup_codes')}
                  </button>
                  <button type="button" class="btn btn-ghost btn-sm" onclick="ScreenS03.downloadBackupCodes()">
                    ${icon('download', 14)} ${t('download_backup_codes')}
                  </button>
                ` : ''}
                <button type="button" class="btn btn-outline btn-sm" onclick="ScreenS03.openReissueModal()">
                  ${icon('rotateCcw', 14)} ${t('s03_recovery_reissue_btn')}
                </button>
              ` : `
                <span style="font-size:12px; color:var(--color-on-surface-variant);">—</span>
              `}
            </div>
          </div>
        </div>

        ${canCopy ? `
          <div style="background:var(--color-surface-container-low); border:1px solid var(--color-outline-variant); border-radius:var(--radius-md); padding:12px 16px; margin-bottom:12px;">
            <div style="font-size:12px; color:var(--color-on-surface-variant); margin-bottom:8px; font-weight:600;">
              ${t('s03_recovery_reveal_notice')}
            </div>
            <div class="s03-code-grid">
              ${revealedCodes.map((code) => `<span class="s03-code" style="font-size:12px; padding:6px 8px;">${code}</span>`).join('')}
            </div>
          </div>
        ` : ''}
      </div>
    `;
  }

  /* ── Section 4: Active login sessions (BD §3.29 ログインセッション一覧) ── */
  function sessionsSectionHtml() {
    const remoteCount = sessions.filter((s) => !s.current).length;

    const rows = sessions.map((session) => `
      <div class="s03-session">
        <div class="s03-session__device">
          <span style="color:var(--color-primary); display:inline-flex;">${icon(session.icon, 24)}</span>
          <div>
            <div class="s03-session__name">
              ${session.device}
              ${session.current ? `<span class="s03-badge s03-badge--on">${icon('check', 12)} ${t('s03_current_device')}</span>` : ''}
            </div>
            <div class="s03-session__meta">
              IP: ${session.ip} &middot; ${session.current
                ? `${t('s03_session_active_now')} (${session.lastActiveTime || '2026-11-10 16:30'})`
                : `${session.lastActiveTime || '2026-11-10 14:30'} (${t('s03_session_2h')})`}
            </div>
          </div>
        </div>
        ${session.current
          ? `<span class="s03-badge s03-badge--neutral s03-session__action">${t('s03_session_online')}</span>`
          : `<button type="button" class="btn btn-ghost btn-sm s03-session__action" style="color:var(--color-error);" onclick="ScreenS03.revokeSession('${session.id}')">
               ${icon('logOut', 14)} ${t('s03_revoke_session')}
             </button>`}
      </div>
    `).join('');

    return `
      <div class="s03-section" id="s03-sec-sessions">
        <div class="s03-section__header">
          <div>
            <h2 class="s03-section__title">
              <span style="color:var(--color-primary); display:inline-flex;">${icon('smartphone', 20)}</span>
              ${t('active_sessions_title')}
            </h2>
            <p class="s03-section__desc">${t('s03_sessions_subtitle')}</p>
          </div>
          <button type="button" class="btn btn-danger btn-sm" ${remoteCount === 0 ? 'disabled' : ''} onclick="ScreenS03.revokeOtherSessions()">
            ${icon('logOut', 14)} ${t('revoke_other_sessions')}
          </button>
        </div>
        ${passwordChanged && Router.getPortal() === 'shop' ? `<p class="s03-section__desc" role="status">${t('s03_password_session_result')}</p>` : ''}
        <div>${rows}</div>
      </div>
    `;
  }

  /* ── Section 5: Global Save Footer (BD §3.29 保存ボタン) ────── */
  function footerBarHtml() {
    return `
      <div class="s03-footer-bar" id="s03-footer-bar" style="justify-content:flex-end;">
        <div class="s03-actions">
          <button type="button" class="btn btn-outline" onclick="ScreenS03.resetForm()">
            ${t('cancel')}
          </button>
          <button type="button" id="s03-global-save-btn" class="btn btn-primary" onclick="ScreenS03.handleGlobalSave(event)">
            ${icon('check', 16)} ${t('save_changes')}
          </button>
        </div>
      </div>
    `;
  }

  /* ── QR SVG Helper ─────────────────────────────────────────── */
  function qrSvgHtml() {
    return `
      <svg width="118" height="118" viewBox="0 0 100 100" role="img" aria-label="${t('s03_qr_alt')}" style="display:block; background:var(--color-surface);">
        <rect width="100" height="100" fill="var(--color-surface)"/>
        <rect x="5" y="5" width="25" height="25" fill="var(--color-primary)"/>
        <rect x="8" y="8" width="19" height="19" fill="var(--color-surface)"/>
        <rect x="12" y="12" width="11" height="11" fill="var(--color-primary)"/>
        <rect x="70" y="5" width="25" height="25" fill="var(--color-primary)"/>
        <rect x="73" y="8" width="19" height="19" fill="var(--color-surface)"/>
        <rect x="77" y="12" width="11" height="11" fill="var(--color-primary)"/>
        <rect x="5" y="70" width="25" height="25" fill="var(--color-primary)"/>
        <rect x="8" y="73" width="19" height="19" fill="var(--color-surface)"/>
        <rect x="12" y="77" width="11" height="11" fill="var(--color-primary)"/>
        <rect x="35" y="10" width="8" height="8" fill="var(--color-primary)"/>
        <rect x="50" y="10" width="8" height="8" fill="var(--color-primary)"/>
        <rect x="35" y="25" width="15" height="8" fill="var(--color-primary)"/>
        <rect x="10" y="35" width="12" height="12" fill="var(--color-primary)"/>
        <rect x="28" y="40" width="10" height="10" fill="var(--color-primary)"/>
        <rect x="45" y="35" width="15" height="15" fill="var(--color-primary)"/>
        <rect x="68" y="38" width="12" height="12" fill="var(--color-primary)"/>
        <rect x="85" y="35" width="10" height="15" fill="var(--color-primary)"/>
        <rect x="35" y="55" width="20" height="10" fill="var(--color-primary)"/>
        <rect x="60" y="55" width="10" height="10" fill="var(--color-primary)"/>
        <rect x="75" y="55" width="15" height="15" fill="var(--color-primary)"/>
        <rect x="35" y="70" width="10" height="20" fill="var(--color-primary)"/>
        <rect x="50" y="75" width="15" height="10" fill="var(--color-primary)"/>
        <rect x="70" y="75" width="20" height="15" fill="var(--color-primary)"/>
      </svg>
    `;
  }

  /* ── Modal 1: 2FA Setup Dialog ─────────────────────────────── */
  function setupModalHtml() {
    if (!showSetupWizard || migrationMode) return '';

    return `
      <div class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="s03-setup-title" onclick="ScreenS03.cancel2FAWizard()">
        <div class="modal modal--sm" style="max-width:580px;" onclick="event.stopPropagation()">
          <div class="modal__header">
            <h3 class="modal__title" id="s03-setup-title" style="display:flex; align-items:center; gap:8px;">
              ${icon('shield', 20)} ${t('s03_setup_title')}
            </h3>
            <button type="button" class="modal__close" aria-label="${t('close')}" onclick="ScreenS03.cancel2FAWizard()">
              ${icon('x', 18)}
            </button>
          </div>
          <div class="modal__body">
            <p class="s03-section__desc" style="margin-bottom:16px;">
              ${t('twofa_setup_desc')}
            </p>

            <div id="totp-alert" class="s03-banner s03-banner--error" role="alert"></div>

            <div style="display:flex; gap:20px; align-items:center; flex-wrap:wrap; background:var(--color-surface-container-low); padding:18px; border-radius:var(--radius-lg); border:1px solid var(--color-outline-variant); margin-bottom:16px;">
              <div class="s03-qr">
                ${qrSvgHtml()}
                <span class="s03-qr__caption">${t('s03_scan_caption')}</span>
              </div>

              <div style="flex:1; min-width:230px;">
                <span class="s03-label">${t('s03_secret_label')}</span>
                <div style="display:flex; align-items:center; gap:8px; margin-bottom:16px; flex-wrap:wrap;">
                  <code class="s03-secret" style="font-size:13px; padding:6px 12px;">${SECRET_KEY_DISPLAY}</code>
                  <button type="button" class="btn btn-ghost btn-sm" onclick="ScreenS03.copySecretKey('${SECRET_KEY_RAW}')">
                    ${icon('clipboard', 14)} ${t('s03_copy_key')}
                  </button>
                </div>

                <span class="s03-label">${t('s03_setup_code_label')}</span>
                <div class="s03-totp-row">
                  <input type="text" class="s03-input s03-input--code" id="totp-code" inputmode="numeric" maxlength="6"
                         pattern="\\d{6}" placeholder="${DEMO_TOTP_CODE}" autocomplete="one-time-code"
                         oninput="ScreenS03.validateTOTPForm(); ScreenS03.clearTOTPAlert()">
                </div>
                <p style="font-size:12px; color:var(--color-on-surface-variant); margin:8px 0 0 0;">
                  ${t('s03_demo_code_hint')} <code style="color:var(--color-primary); font-weight:700;">${DEMO_TOTP_CODE}</code>
                </p>
              </div>
            </div>
          </div>
          <div class="modal__footer" style="display:flex; justify-content:flex-end; gap:8px;">
            <button type="button" class="btn btn-outline" onclick="ScreenS03.cancel2FAWizard()">
              ${t('cancel')}
            </button>
            <button type="button" id="totp-verify-btn" class="btn btn-primary" disabled onclick="ScreenS03.verify2FAActivation()">
              ${icon('check', 16)} ${t('confirm')}
            </button>
          </div>
        </div>
      </div>
    `;
  }

  /* ── Modal 2: 2FA Deactivation Dialog ──────────────────────── */
  function deactivateModalHtml() {
    if (!showDeactivateWizard) return '';

    return `
      <div class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="s03-deact-title" onclick="ScreenS03.cancel2FAWizard()">
        <div class="modal modal--sm" style="max-width:520px;" onclick="event.stopPropagation()">
          <div class="modal__header">
            <h3 class="modal__title" id="s03-deact-title" style="display:flex; align-items:center; gap:8px; color:var(--color-error);">
              ${icon('lock', 20)} ${t('s03_deactivate_title')}
            </h3>
            <button type="button" class="modal__close" aria-label="${t('close')}" onclick="ScreenS03.cancel2FAWizard()">
              ${icon('x', 18)}
            </button>
          </div>
          <div class="modal__body">
            <p style="margin:0 0 16px 0; font-size:13.5px; line-height:1.55;">
              ${t('s03_deactivate_desc')}
            </p>
            <div id="totp-deact-alert" class="s03-banner s03-banner--error" role="alert"></div>
            <label class="s03-label" for="totp-deact-code">${t('s03_current_totp_label')}</label>
            <input type="text" class="s03-input s03-input--code" id="totp-deact-code" inputmode="numeric" maxlength="6"
                   pattern="\\d{6}" placeholder="${DEMO_TOTP_CODE}" autocomplete="one-time-code"
                   oninput="ScreenS03.validateDeactForm(); ScreenS03.clearDeactAlert()">
            <p style="font-size:12px; color:var(--color-on-surface-variant); margin:8px 0 0 0;">
              ${t('s03_demo_code_hint')} <code style="color:var(--color-primary); font-weight:700;">${DEMO_TOTP_CODE}</code>
            </p>
          </div>
          <div class="modal__footer" style="display:flex; justify-content:flex-end; gap:8px;">
            <button type="button" class="btn btn-outline" onclick="ScreenS03.cancel2FAWizard()">
              ${t('cancel')}
            </button>
            <button type="button" id="totp-deact-btn" class="btn btn-danger" disabled onclick="ScreenS03.confirm2FADeactivation()">
              ${t('s03_confirm_deactivate')}
            </button>
          </div>
        </div>
      </div>
    `;
  }

  /* ── Modal 3: Device Migration Wizard Dialog ───────────────── */
  function migrationModalHtml() {
    if (!migrationMode) return '';
    const isTotp = migrationAuthMethod === 'totp';

    return `
      <div class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="s03-migration-title" onclick="ScreenS03.cancel2FAWizard()">
        <div class="modal modal--sm" style="max-width:580px;" onclick="event.stopPropagation()">
          <div class="modal__header">
            <h3 class="modal__title" id="s03-migration-title" style="display:flex; align-items:center; gap:8px;">
              ${icon('shield', 20)} ${t('s03_device_migration_title')}
            </h3>
            <button type="button" class="modal__close" aria-label="${t('close')}" onclick="ScreenS03.cancel2FAWizard()">
              ${icon('x', 18)}
            </button>
          </div>
          <div class="modal__body">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; margin-bottom:14px;">
              <span class="s03-badge s03-badge--neutral">${t('s03_setup_step', { step: migrationStep })}: ${migrationStep === 1 ? t('s03_step1_auth') : t('s03_step2_new_device')}</span>
            </div>

            <div id="migration-alert" class="s03-banner s03-banner--error" role="alert"></div>

            ${migrationStep === 1 ? `
              <p class="s03-section__desc" style="margin-bottom:16px;">
                ${t('s03_migration_step1_desc')}
              </p>

              <div style="background:var(--color-surface-container-low); padding:18px; border-radius:var(--radius-lg); border:1px solid var(--color-outline-variant); margin-bottom:16px;">
                <label class="s03-label" style="margin-bottom:10px;">${t('s03_verify_method_label')}</label>
                <div style="display:flex; gap:10px; margin-bottom:16px; flex-wrap:wrap;">
                  <button type="button" class="btn ${isTotp ? 'btn-primary' : 'btn-outline'} btn-sm" onclick="ScreenS03.setMigrationMethod('totp')">
                    ${icon('smartphone', 14)} ${t('s03_method_totp')}
                  </button>
                  <button type="button" class="btn ${!isTotp ? 'btn-primary' : 'btn-outline'} btn-sm" onclick="ScreenS03.setMigrationMethod('recovery')">
                    ${icon('key', 14)} ${t('s03_method_recovery')}
                  </button>
                </div>

                ${isTotp ? `
                  <span class="s03-label">${t('s03_current_totp_label')}</span>
                  <div class="s03-totp-row">
                    <input type="text" class="s03-input s03-input--code" id="migration-totp-code" inputmode="numeric" maxlength="6"
                           pattern="\\d{6}" placeholder="${DEMO_TOTP_CODE}" autocomplete="one-time-code"
                           oninput="ScreenS03.validateMigrationStep1Form(); ScreenS03.clearMigrationAlert()">
                  </div>
                  <p style="font-size:12px; color:var(--color-on-surface-variant); margin:8px 0 0 0;">
                    ${t('s03_demo_code_hint')} <code style="color:var(--color-primary); font-weight:700;">${DEMO_TOTP_CODE}</code>
                  </p>
                ` : `
                  <span class="s03-label">${t('s03_recovery_input_label')}</span>
                  <div class="s03-totp-row">
                    <input type="text" class="s03-input" id="migration-recovery-code" maxlength="9"
                           placeholder="ABCD-2345" style="max-width:220px; text-transform:uppercase; font-weight:700; text-align:center; letter-spacing:0.15em;"
                           oninput="ScreenS03.validateMigrationStep1Form(); ScreenS03.clearMigrationAlert()">
                  </div>
                  <p style="font-size:12px; color:var(--color-on-surface-variant); margin:8px 0 0 0;">
                    ${t('s03_recovery_hint')} <strong style="color:var(--color-primary);">${recoveryRemaining} / ${RECOVERY_TOTAL}</strong>
                  </p>
                `}
              </div>
            ` : `
              <div class="s03-note s03-note--info" style="margin-bottom:14px;">
                <span style="display:inline-flex; flex-shrink:0;">${icon('info', 16)}</span>
                <span>${t('s03_migration_step2_notice')}</span>
              </div>

              <div style="display:flex; gap:20px; align-items:center; flex-wrap:wrap; background:var(--color-surface-container-low); padding:18px; border-radius:var(--radius-lg); border:1px solid var(--color-outline-variant); margin-bottom:16px;">
                <div class="s03-qr">
                  ${qrSvgHtml()}
                  <span class="s03-qr__caption">${t('s03_scan_caption')}</span>
                </div>

                <div style="flex:1; min-width:230px;">
                  <span class="s03-label">${t('s03_secret_label')}</span>
                  <div style="display:flex; align-items:center; gap:8px; margin-bottom:16px; flex-wrap:wrap;">
                    <code class="s03-secret" style="font-size:13px; padding:6px 12px;">${SECRET_KEY_DISPLAY}</code>
                    <button type="button" class="btn btn-ghost btn-sm" onclick="ScreenS03.copySecretKey('${SECRET_KEY_RAW}')">
                      ${icon('clipboard', 14)} ${t('s03_copy_key')}
                    </button>
                  </div>

                  <span class="s03-label">${t('s03_setup_code_label')}</span>
                  <div class="s03-totp-row">
                    <input type="text" class="s03-input s03-input--code" id="totp-code" inputmode="numeric" maxlength="6"
                           pattern="\\d{6}" placeholder="${DEMO_TOTP_CODE}" autocomplete="one-time-code"
                           oninput="ScreenS03.validateTOTPForm(); ScreenS03.clearTOTPAlert()">
                  </div>
                  <p style="font-size:12px; color:var(--color-on-surface-variant); margin:8px 0 0 0;">
                    ${t('s03_demo_code_hint')} <code style="color:var(--color-primary); font-weight:700;">${DEMO_TOTP_CODE}</code>
                  </p>
                </div>
              </div>
            `}
          </div>
          <div class="modal__footer" style="display:flex; justify-content:flex-end; gap:8px;">
            <button type="button" class="btn btn-outline" onclick="ScreenS03.cancel2FAWizard()">
              ${t('cancel')}
            </button>
            ${migrationStep === 1 ? `
              <button type="button" id="migration-step1-btn" class="btn btn-primary" disabled onclick="ScreenS03.verifyMigrationStep1()">
                ${icon('arrowRight', 16)} ${t('next')}
              </button>
            ` : `
              <button type="button" id="totp-verify-btn" class="btn btn-primary" disabled onclick="ScreenS03.verify2FAActivation()">
                ${icon('check', 16)} ${t('confirm')}
              </button>
            `}
          </div>
        </div>
      </div>
    `;
  }

  /* ── Modal 4: Reissue recovery codes (TOTP + confirm dialog) ── */
  function reissueModalHtml() {
    if (!showReissueModal) return '';

    return `
      <div class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="s03-reissue-title" onclick="ScreenS03.closeReissueModal()">
        <div class="modal modal--sm" style="max-width:540px;" onclick="event.stopPropagation()">
          <div class="modal__header">
            <h3 class="modal__title" id="s03-reissue-title" style="display:flex; align-items:center; gap:8px;">
              ${icon('rotateCcw', 18)} ${t('s03_recovery_reissue_title')}
            </h3>
            <button type="button" class="modal__close" aria-label="${t('close')}" onclick="ScreenS03.closeReissueModal()">
              ${icon('x', 18)}
            </button>
          </div>
          <div class="modal__body">
            <div class="s03-note s03-note--warn" style="margin-bottom:16px;">
              <span style="display:inline-flex; flex-shrink:0;">${icon('alertTriangle', 16)}</span>
              <span>${t('s03_recovery_reissue_desc')}</span>
            </div>

            <div id="reissue-alert" class="s03-banner s03-banner--error" role="alert"></div>

            <label class="s03-label" for="reissue-totp-code">${t('s03_recovery_reissue_code_label')}</label>
            <input type="text" class="s03-input s03-input--code" id="reissue-totp-code" inputmode="numeric" maxlength="6"
                   pattern="\\d{6}" placeholder="${DEMO_TOTP_CODE}" autocomplete="one-time-code"
                   oninput="ScreenS03.validateReissueForm(); ScreenS03.clearReissueAlert()">
            <p style="font-size:12px; color:var(--color-on-surface-variant); margin:8px 0 0 0;">
              ${t('s03_demo_code_hint')} <code style="color:var(--color-primary); font-weight:700;">${DEMO_TOTP_CODE}</code>
            </p>
          </div>
          <div class="modal__footer" style="display:flex; justify-content:flex-end; gap:8px;">
            <button type="button" class="btn btn-outline" onclick="ScreenS03.closeReissueModal()">
              ${t('cancel')}
            </button>
            <button type="button" class="btn btn-primary" id="reissue-confirm-btn" disabled onclick="ScreenS03.confirmReissue()">
              ${icon('rotateCcw', 14)} ${t('s03_recovery_reissue_confirm_btn')}
            </button>
          </div>
        </div>
      </div>
    `;
  }

  /* ── Screen composition ────────────────────────────────────── */
  function render() {
    // DevTool integration: phase simulator + audit trail live in StateDock
    if (typeof StateDock !== 'undefined' && typeof StateDock.setStates === 'function') {
      try { StateDock.setStates(demoStates); } catch (e) { /* devtool optional */ }
    }

    const content = `
      ${stylesHtml()}
      <div id="s03-sr-announcements" class="sr-only" role="status" aria-live="polite" aria-atomic="true"></div>
      <div class="s03-wrapper">
        ${headerHtml()}
        <div class="s03-layout-grid">
          <!-- Left Column (60%): Main Settings Form Panel -->
          <div class="s03-panel">
            ${languageSectionHtml()}
            ${passwordSectionHtml()}
            ${twoFactorSectionHtml()}
            ${footerBarHtml()}
          </div>

          <!-- Right Column (40%): Active Sessions -->
          <div class="s03-panel">
            ${sessionsSectionHtml()}
          </div>
        </div>
      </div>
      ${setupModalHtml()}
      ${deactivateModalHtml()}
      ${migrationModalHtml()}
      ${reissueModalHtml()}
    `;

    App.renderAdminPage(Router.getPortal(), t('sidebar_security'), content);

    setTimeout(() => {
      validatePasswordForm();
      validateTOTPForm();
      validateDeactForm();
      validateReissueForm();
      validateMigrationStep1Form();
    }, 40);
  }

  /* ── Backward-compatible tab/section navigation ───────────── */
  function switchTab(sectionId) {
    const el = document.getElementById('s03-sec-' + sectionId);
    if (el && typeof el.scrollIntoView === 'function') {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  /* ── Password visibility toggle ────────────────────────────── */
  function togglePasswordVis(type) {
    const inputIds = { current: 'pwd-current', new: 'pwd-new', confirm: 'pwd-confirm' };
    const input = document.getElementById(inputIds[type]);
    if (!input) return;
    const reveal = input.type === 'password';
    input.type = reveal ? 'text' : 'password';
    if (type === 'current') showCurrentPwd = reveal;
    if (type === 'new') showNewPwd = reveal;
    if (type === 'confirm') showConfirmPwd = reveal;
    const button = input.parentElement ? input.parentElement.querySelector('.s03-eye') : null;
    if (button) button.innerHTML = icon(reveal ? 'eyeOff' : 'eye', 16);
  }

  function updateRuleBadge(id, isValid) {
    const el = document.getElementById(id);
    if (!el) return;
    const badge = el.querySelector('.rule-icon');
    el.style.color = isValid ? 'var(--color-success)' : 'var(--color-on-surface-variant)';
    if (badge) {
      badge.style.background = isValid ? 'var(--color-success-container)' : 'var(--color-surface-container-high)';
      badge.style.color = isValid ? 'var(--color-on-success-container)' : 'var(--color-on-surface-variant)';
      badge.innerHTML = icon(isValid ? 'check' : 'x', 12);
    }
  }

  function clearPwdAlert() {
    const banner = document.getElementById('pwd-alert');
    if (banner) banner.style.display = 'none';
  }

  function showPwdAlert(message) {
    const banner = document.getElementById('pwd-alert');
    if (!banner) return;
    banner.style.display = 'flex';
    banner.innerHTML = `<span style="display:inline-flex; flex-shrink:0;">${icon('alertTriangle', 16)}</span><span>${message}</span>`;
  }

  function validatePasswordForm() {
    const curEl = document.getElementById('pwd-current');
    const newEl = document.getElementById('pwd-new');
    const confEl = document.getElementById('pwd-confirm');
    if (!newEl || !confEl) return;

    const curVal = curEl ? curEl.value.trim() : '';
    const newVal = newEl.value;
    const confVal = confEl.value;

    const hasPwdChange = newVal.length > 0 || confVal.length > 0;
    const hasMinLength = newVal.length >= PASSWORD_MIN_LENGTH;
    const hasLetters = /[A-Za-z]/.test(newVal);
    const hasNumbers = /\d/.test(newVal);
    const hasMatch = newVal.length > 0 && newVal === confVal;

    updateRuleBadge('rule-length', hasMinLength);
    updateRuleBadge('rule-letters', hasLetters);
    updateRuleBadge('rule-numbers', hasNumbers);
    updateRuleBadge('rule-match', hasMatch);

    const saveBtn = document.getElementById('s03-global-save-btn');
    if (saveBtn) {
      if (hasPwdChange) {
        saveBtn.disabled = !(curVal.length > 0 && hasMinLength && hasLetters && hasNumbers && hasMatch);
      } else {
        saveBtn.disabled = false;
      }
    }
  }

  function resetPasswordForm() {
    const curEl = document.getElementById('pwd-current');
    if (curEl) {
      curEl.value = 'password123';
      curEl.type = 'password';
    }
    ['pwd-new', 'pwd-confirm'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) {
        el.value = '';
        el.type = 'password';
      }
    });
    showCurrentPwd = false;
    showNewPwd = false;
    showConfirmPwd = false;
    ['current', 'new', 'confirm'].forEach((type) => {
      const inputIds = { current: 'pwd-current', new: 'pwd-new', confirm: 'pwd-confirm' };
      const input = document.getElementById(inputIds[type]);
      const button = input && input.parentElement ? input.parentElement.querySelector('.s03-eye') : null;
      if (button) button.innerHTML = icon('eye', 16);
    });
    setPasswordPopover(false);
    clearPwdAlert();
    validatePasswordForm();
  }

  function setPasswordPopover(visible) {
    const popover = document.getElementById('pwd-rules-popover');
    if (!popover) return;
    popover.classList.toggle('s03-popover--visible', visible);
    popover.setAttribute('aria-hidden', String(!visible));
  }

  function resetForm() {
    resetPasswordForm();
    pendingLang = null;
    render();
  }

  /* ── Primary Global Save Handler (BD §3.29 保存ボタン) ───────── */
  function handleGlobalSave(event) {
    if (event && typeof event.preventDefault === 'function') event.preventDefault();
    clearPwdAlert();

    const curEl = document.getElementById('pwd-current');
    const newEl = document.getElementById('pwd-new');
    const confEl = document.getElementById('pwd-confirm');

    const curVal = curEl ? curEl.value.trim() : '';
    const newVal = newEl ? newEl.value : '';
    const confVal = confEl ? confEl.value : '';

    const isChangingPassword = newVal.length > 0 || confVal.length > 0;

    if (isChangingPassword) {
      if (!curVal) {
        showPwdAlert(t('s03_err_current_pw_required'));
        toast('error', t('s03_err_current_password_title'), t('s03_err_current_pw_required'));
        return;
      }
      if (DEMO_CURRENT_PASSWORDS.indexOf(curVal) === -1) {
        showPwdAlert(t('s03_err_current_password_desc'));
        toast('error', t('s03_err_current_password_title'), t('AUTH_INVALID_CREDENTIALS'));
        return;
      }
      if (newVal.length < PASSWORD_MIN_LENGTH || !/[A-Za-z]/.test(newVal) || !/\d/.test(newVal)) {
        showPwdAlert(t('s03_err_password_policy'));
        toast('error', t('error'), t('s03_err_password_policy'));
        return;
      }
      if (newVal !== confVal) {
        showPwdAlert(t('passwords_not_match'));
        toast('error', t('error'), t('passwords_not_match'));
        return;
      }

      const isShop = Router.getPortal() === 'shop';
      if (isShop) {
        const email = Router.getAuth()?.email || DEMO_AUTH.defaultOwnerEmail;
        Router.revokeShopSessions(email, true);
      }
      sessions = sessions.filter((session) => session.current);
      passwordChanged = isShop;
      const db = getMockDb();
      const userEmail = (db && db.shop_users && db.shop_users.email) || 'owner@ezbooknow.demo';
      logAudit('change_password', 'Password changed; other device refresh tokens revoked; security alert email dispatched to ' + userEmail);
      resetPasswordForm();
    }

    let langChanged = false;
    const targetLang = pendingLang !== null
      ? pendingLang
      : ((typeof I18n !== 'undefined' && typeof I18n.getLang === 'function') ? I18n.getLang() : 'en');

    const curActiveLang = (typeof I18n !== 'undefined' && typeof I18n.getLang === 'function') ? I18n.getLang() : 'en';
    if (targetLang !== curActiveLang) {
      changeLanguage(targetLang, true);
      langChanged = true;
    }
    pendingLang = null;

    const passwordMessage = t(passwordChanged ? 's03_password_session_result' : 'msg.success.password_changed');
    if (isChangingPassword && langChanged) {
      toast('success',
        t('s03_msg_settings_saved'),
        passwordMessage + ' ' + t('s03_msg_lang_updated_desc'));
    } else if (isChangingPassword) {
      toast('success',
        t('s03_msg_password_changed_title'),
        passwordMessage + ' ' + t('s03_msg_email_alert_desc'));
    } else if (langChanged) {
      toast('success',
        t('s03_lang_changed_title'),
        t('s03_msg_lang_updated_desc'));
    } else {
      toast('info',
        t('s03_msg_settings_saved'),
        t('s03_msg_no_changes'));
    }

    render();
  }

  function handlePasswordUpdate(event) {
    handleGlobalSave(event);
  }

  /* ── Shared inline banner helpers ──────────────────────────── */
  function showBanner(id, message) {
    const banner = document.getElementById(id);
    if (!banner) return;
    banner.style.display = 'flex';
    banner.innerHTML = `<span style="display:inline-flex; flex-shrink:0;">${icon('alertTriangle', 16)}</span><span>${message}</span>`;
  }

  function hideBanner(id) {
    const banner = document.getElementById(id);
    if (banner) banner.style.display = 'none';
  }

  /* ── TOTP enrollment interactions ──────────────────────────── */
  function trigger2FAWizard() {
    if (twofaEnabled) {
      showDeactivateWizard = true;
      showSetupWizard = false;
    } else {
      showSetupWizard = true;
      showDeactivateWizard = false;
    }
    migrationMode = false;
    render();
  }

  function startDeviceMigration() {
    migrationMode = true;
    migrationStep = 1;
    migrationAuthMethod = 'totp';
    showSetupWizard = false;
    showDeactivateWizard = false;
    toast('info',
      t('s03_device_migration_title'),
      t('s03_device_migration_step1_notice'));
    render();
  }

  function cancel2FAWizard() {
    showSetupWizard = false;
    showDeactivateWizard = false;
    migrationMode = false;
    migrationStep = 1;
    render();
  }

  function validateTOTPForm() {
    const input = document.getElementById('totp-code');
    const button = document.getElementById('totp-verify-btn');
    if (!input || !button) return;
    button.disabled = !/^\d{6}$/.test(input.value.trim());
  }

  function clearTOTPAlert() {
    hideBanner('totp-alert');
  }

  function copySecretKey(rawKey) {
    const key = rawKey || SECRET_KEY_RAW;
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      navigator.clipboard.writeText(key);
    }
    toast('success', t('s03_msg_copied_title'), t('s03_msg_copy_key_desc'));
  }

  function verify2FAActivation() {
    const input = document.getElementById('totp-code');
    if (!input) return;
    const code = input.value.trim();

    if (code !== DEMO_TOTP_CODE) {
      showBanner('totp-alert', t('AUTH_MFA_INVALID'));
      toast('error', t('s03_err_mfa_title'), t('AUTH_MFA_INVALID'));
      return;
    }

    const wasMigration = migrationMode;
    twofaEnabled = true;
    writeFlag(KEYS.twofa, true);
    setRecoveryRemaining(RECOVERY_TOTAL);
    revealedCodes = generateRecoveryCodes(RECOVERY_TOTAL);   // displayed exactly once per BD §3.29
    showSetupWizard = false;
    showDeactivateWizard = false;
    migrationMode = false;
    migrationStep = 1;

    const db = getMockDb();
    if (db && db.auth_mfa_factors) {
      if (wasMigration) {
        db.auth_mfa_factors.forEach((f) => {
          if (f.status === 'verified') f.status = 'revoked';
        });
      }
      db.auth_mfa_factors.push({
        id: 'factor-totp-' + Date.now().toString(36),
        user_id: 'usr-shop-001',
        factor_type: 'totp',
        friendly_name: wasMigration ? 'Migrated Authenticator Device' : 'Primary Authenticator',
        status: 'verified',
        secret: SECRET_KEY_RAW,
        created_at: new Date().toISOString()
      });
      saveMockDb(db);
    }

    logAudit(
      wasMigration ? 'migrate_2fa' : 'enable_2fa',
      wasMigration
        ? 'Old TOTP factor revoked; new authenticator enrolled; 10 recovery codes reissued'
        : 'TOTP factor verified; 10 recovery codes issued'
    );
    toast('success',
      wasMigration
        ? t('s03_msg_migration_title')
        : t('s03_msg_mfa_enabled_title'),
      wasMigration
        ? t('s03_msg_migration_success_desc')
        : t('msg.success.mfa_enabled'));

    render();
  }

  /* ── Device migration: Step 1 identity authorization ──────── */
  function setMigrationMethod(method) {
    migrationAuthMethod = method;
    render();
  }

  function clearMigrationAlert() {
    hideBanner('migration-alert');
  }

  function validateMigrationStep1Form() {
    const isTotp = migrationAuthMethod === 'totp';
    const input = document.getElementById(isTotp ? 'migration-totp-code' : 'migration-recovery-code');
    const button = document.getElementById('migration-step1-btn');
    if (!input || !button) return;
    const val = input.value.trim();
    button.disabled = isTotp ? !/^\d{6}$/.test(val) : val.length < 8;
  }

  function verifyMigrationStep1() {
    const isTotp = migrationAuthMethod === 'totp';
    const input = document.getElementById(isTotp ? 'migration-totp-code' : 'migration-recovery-code');
    if (!input) return;
    const val = input.value.trim();

    if (isTotp) {
      if (val !== DEMO_TOTP_CODE) {
        showBanner('migration-alert', t('AUTH_MFA_INVALID'));
        toast('error', t('s03_err_mfa_title'), t('AUTH_MFA_INVALID'));
        return;
      }
    } else {
      if (val.length < 8) {
        showBanner('migration-alert', t('s03_err_recovery_invalid'));
        toast('error', t('s03_err_mfa_title'), t('s03_err_recovery_invalid'));
        return;
      }
      setRecoveryRemaining(Math.max(0, recoveryRemaining - 1));
    }

    logAudit('authorize_migration', 'Old authenticator migration authorized via ' + (isTotp ? 'current TOTP' : 'backup recovery code'));
    toast('info',
      t('s03_migration_verified_title'),
      t('s03_migration_verified_desc'));

    migrationStep = 2;
    render();
  }

  /* ── TOTP deactivation interactions ────────────────────────── */
  function validateDeactForm() {
    const input = document.getElementById('totp-deact-code');
    const button = document.getElementById('totp-deact-btn');
    if (!input || !button) return;
    button.disabled = !/^\d{6}$/.test(input.value.trim());
  }

  function clearDeactAlert() {
    hideBanner('totp-deact-alert');
  }

  function confirm2FADeactivation() {
    const input = document.getElementById('totp-deact-code');
    if (!input) return;
    const code = input.value.trim();

    if (code !== DEMO_TOTP_CODE) {
      showBanner('totp-deact-alert', t('twofa_code_invalid'));
      toast('error', t('s03_err_mfa_title'), t('s03_err_mfa_desc'));
      return;
    }

    twofaEnabled = false;
    writeFlag(KEYS.twofa, false);
    setRecoveryRemaining(0);
    revealedCodes = null;
    showDeactivateWizard = false;
    showSetupWizard = false;

    logAudit('disable_2fa', 'TOTP factor removed; all recovery codes invalidated');
    toast('success',
      t('s03_msg_mfa_disabled_title'),
      t('s03_msg_mfa_disabled_desc'));
    render();
  }

  /* ── Reissue recovery codes (BD §3.29「リカバリコードを再発行」) ── */
  function openReissueModal() {
    showReissueModal = true;
    render();
  }

  function closeReissueModal() {
    showReissueModal = false;
    render();
  }

  function validateReissueForm() {
    const input = document.getElementById('reissue-totp-code');
    const button = document.getElementById('reissue-confirm-btn');
    if (!input || !button) return;
    button.disabled = !/^\d{6}$/.test(input.value.trim());
  }

  function clearReissueAlert() {
    hideBanner('reissue-alert');
  }

  async function confirmReissue() {
    const input = document.getElementById('reissue-totp-code');
    if (!input) return;
    const code = input.value.trim();

    if (code !== DEMO_TOTP_CODE) {
      showBanner('reissue-alert', t('twofa_code_invalid'));
      toast('error', t('s03_err_mfa_title'), t('s03_err_mfa_desc'));
      return;
    }

    let approved = true;
    if (typeof Components !== 'undefined' && typeof Components.confirm === 'function') {
      approved = await Components.confirm({
        title: t('s03_recovery_reissue_confirm_title'),
        message: t('s03_recovery_reissue_confirm_msg', { count: recoveryRemaining }),
        confirmLabel: t('s03_recovery_reissue_confirm_btn'),
        cancelLabel: t('cancel'),
        isDanger: true,
        iconName: 'rotateCcw'
      });
    }
    if (!approved) return;

    revealedCodes = generateRecoveryCodes(RECOVERY_TOTAL);
    setRecoveryRemaining(RECOVERY_TOTAL);
    showReissueModal = false;
    logAudit('regenerate_recovery_codes', 'All previous recovery codes invalidated; 10 new codes issued');
    toast('success',
      t('s03_msg_recovery_reissued_title'),
      t('s03_msg_recovery_reissued_desc'));
    render();
  }

  /* ── Recovery code utilities ───────────────────────────────── */
  function copyBackupCodes() {
    const codes = Array.isArray(revealedCodes) ? revealedCodes : [];
    if (!codes.length) return;
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      navigator.clipboard.writeText(codes.join('\n'));
    }
    toast('success', t('s03_msg_copied_title'), t('s03_msg_copy_codes_desc'));
  }

  function downloadBackupCodes() {
    const codes = Array.isArray(revealedCodes) ? revealedCodes : [];
    if (!codes.length) return;
    const header = [
      'EzBookNow — Account Recovery Codes',
      'Generated: ' + new Date().toISOString(),
      'Each code can be used only once.',
      ''
    ].join('\n');
    const blob = new Blob([header + codes.join('\n')], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'ezbooknow_recovery_codes.txt';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast('success', t('s03_msg_downloaded_title'), t('s03_msg_downloaded_desc'));
  }

  /* ── Session revocation (BD §3.29「他の端末からログアウト」) ─── */
  function defaultSessions() {
    return [
      {
        id: 'ses-current',
        device: 'Windows PC (Chrome 126.0)',
        ip: '103.115.21.4',
        location: 'Yangon, Myanmar',
        lastActiveTime: '2026-11-10 16:30',
        current: true,
        icon: 'globe'
      },
      {
        id: 'ses-iphone',
        device: 'iPhone 15 Pro (Safari Mobile)',
        ip: '180.211.89.12',
        location: 'Mandalay, Myanmar',
        lastActiveTime: '2026-11-10 14:30',
        current: false,
        icon: 'smartphone'
      }
    ];
  }

  function revokeSession(sessionId) {
    const target = sessions.filter((session) => session.id === sessionId)[0];
    if (!target || target.current) return;

    const run = () => {
      sessions = sessions.filter((session) => session.id !== sessionId);
      logAudit('revoke_session', 'Session revoked: ' + target.device + '; refresh token invalidated');
      toast('success',
        t('s03_msg_session_revoked_title'),
        t('s03_msg_session_revoked_desc'));
      render();
    };

    if (typeof Components !== 'undefined' && typeof Components.confirm === 'function') {
      Components.confirm({
        title: t('s03_revoke_session_title'),
        message: t('s03_revoke_session_msg', { device: target.device, ip: target.ip }),
        confirmLabel: t('s03_revoke_confirm_btn'),
        cancelLabel: t('cancel'),
        isDanger: true,
        iconName: 'logOut'
      }).then((approved) => { if (approved) run(); });
      return;
    }
    run();
  }

  function revokeOtherSessions() {
    const remoteCount = sessions.filter((session) => !session.current).length;
    if (remoteCount === 0) return;

    const run = () => {
      sessions = sessions.filter((session) => session.current);
      logAudit('revoke_other_sessions', remoteCount + ' remote session(s) revoked');
      toast('success',
        t('s03_msg_sessions_revoked_title'),
        t('s03_msg_sessions_revoked_desc'));
      render();
    };

    if (typeof Components !== 'undefined' && typeof Components.confirm === 'function') {
      Components.confirm({
        title: t('s03_revoke_others_title'),
        message: t('s03_revoke_others_msg'),
        confirmLabel: t('s03_revoke_others_confirm'),
        cancelLabel: t('cancel'),
        isDanger: true,
        iconName: 'logOut'
      }).then((approved) => { if (approved) run(); });
      return;
    }
    run();
  }

  /* ── Display language → shop_users.preferred_lang ───────────── */
  const LANG_UI_TO_DB = { en: 'en', mm: 'my', ja: 'ja' };

  function toDbLangCode(uiLang) {
    return LANG_UI_TO_DB[uiLang] || uiLang;
  }

  function setPendingLang(lang) {
    pendingLang = lang;
  }

  let isSyncingLang = false;
  function changeLanguage(lang, silent = false) {
    if (isSyncingLang) return;
    const isSilent = typeof silent === 'boolean' ? silent : false;
    isSyncingLang = true;
    try {
      if (typeof I18n !== 'undefined') {
        if (typeof I18n.getLang === 'function' && I18n.getLang() !== lang) {
          if (typeof I18n.setLang === 'function') {
            I18n.setLang(lang);
          }
        }
      }
      const dbCode = toDbLangCode(lang);
      writeRaw('shop_user_preferred_lang', dbCode);

      const db = getMockDb();
      if (db && db.shop_users) {
        db.shop_users.preferred_lang = dbCode;
        db.shop_users.updated_at = new Date().toISOString();
        saveMockDb(db);
      }

      logAudit('update_preferred_lang', 'shop_users.preferred_lang set to ' + dbCode + '; notifications language synchronized');

      if (!isSilent) {
        const langNames = { en: t('s03_lang_name_en'), mm: t('s03_lang_name_mm'), ja: t('s03_lang_name_ja') };
        toast('success',
          t('s03_lang_changed_title'),
          t('s03_msg_lang_updated_desc', { lang: langNames[lang] || lang }));
      }
    } finally {
      isSyncingLang = false;
    }
  }

  /* ── StateDock DevTool: phase simulator + audit trail ──────── */
  function applyDemoState(stateKey) {
    if (stateKey === 'twofa_inactive') {
      twofaEnabled = false;
      writeFlag(KEYS.twofa, false);
      setRecoveryRemaining(0);
      revealedCodes = null;
    } else if (stateKey === 'twofa_active') {
      twofaEnabled = true;
      writeFlag(KEYS.twofa, true);
      setRecoveryRemaining(RECOVERY_TOTAL);
      revealedCodes = generateRecoveryCodes(RECOVERY_TOTAL);
    } else if (stateKey === 'recovery_low') {
      twofaEnabled = true;
      writeFlag(KEYS.twofa, true);
      setRecoveryRemaining(RECOVERY_WARN_AT);
      revealedCodes = null;
    } else if (stateKey === 'recovery_exhausted') {
      twofaEnabled = true;
      writeFlag(KEYS.twofa, true);
      setRecoveryRemaining(0);
      revealedCodes = null;
    } else if (stateKey === 'phase2_mandatory') {
      isPhase2 = true;
      writeRaw(KEYS.phase, '2');
    } else if (stateKey === 'sessions_multi') {
      sessions = defaultSessions();
      passwordChanged = false;
    }

    showSetupWizard = false;
    showDeactivateWizard = false;
    showReissueModal = false;
    render();
    if (typeof StateDock !== 'undefined' && typeof StateDock.refresh === 'function') StateDock.refresh();
  }

  function resetSecurityMock() {
    twofaEnabled = false;
    writeFlag(KEYS.twofa, false);
    isPhase2 = false;
    writeRaw(KEYS.phase, '1');
    setRecoveryRemaining(0);
    revealedCodes = null;
    sessions = defaultSessions();
    passwordChanged = false;
    pendingLang = null;
    showSetupWizard = false;
    showDeactivateWizard = false;
    showReissueModal = false;
    try { localStorage.removeItem('s03_security_events'); } catch (e) { /* ignore */ }
    toast('info', t('s03_msg_reset_title'), t('s03_msg_reset_desc'));
    render();
    if (typeof StateDock !== 'undefined' && typeof StateDock.refresh === 'function') StateDock.refresh();
  }

  function copyAuditTrail() {
    let events = [];
    try { events = JSON.parse(localStorage.getItem('s03_security_events') || '[]'); } catch (e) { /* ignore */ }
    const text = events.length
      ? events.map((ev) => `${ev.at} | ${ev.action} | ${ev.detail}`).join('\n')
      : 'No security events recorded yet.';
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      navigator.clipboard.writeText(text);
    }
    toast('success', t('s03_msg_copied_title'), t('s03_msg_copy_audit_desc'));
  }

  const demoStates = {
    screenId: 'S-03',
    title: 'Security Settings Scenarios',
    subtitle: 'Phase policy, recovery thresholds & live mockDb mirror (Diagnostics tab)',
    defaultTab: 'diagnostics',
    currentState: () => {
      if (isPhase2 && !twofaEnabled) return 'phase2_mandatory';
      if (!twofaEnabled) return 'twofa_inactive';
      if (recoveryRemaining <= 0) return 'recovery_exhausted';
      if (recoveryRemaining <= RECOVERY_WARN_AT) return 'recovery_low';
      return 'twofa_active';
    },
    actions: [
      {
        label: 'Inspect Database Mirror (mockDb)',
        icon: 'database',
        primary: true,
        action: () => {
          if (typeof StateDock !== 'undefined') {
            const diagTabBtn = document.querySelector('[data-dock-tab="diagnostics"]');
            if (diagTabBtn) diagTabBtn.click();
          }
          const db = getMockDb();
          const activeFactor = (db.auth_mfa_factors || []).find((f) => f.status === 'verified');
          toast('info',
            'Database Store Mirror (mockDb)',
            'shop_users.preferred_lang: ' + ((db.shop_users && db.shop_users.preferred_lang) || 'en') +
            ' | auth.mfa_factors: ' + (activeFactor ? activeFactor.id : 'None') +
            ' | operation_logs: ' + (db.operation_logs || []).length + ' events'
          );
        }
      },
      {
        label: 'Open TOTP Setup Wizard',
        icon: 'shield',
        primary: true,
        action: () => {
          twofaEnabled = false;
          writeFlag(KEYS.twofa, false);
          setRecoveryRemaining(0);
          showSetupWizard = true;
          showDeactivateWizard = false;
          render();
        }
      },
      {
        label: 'Open Reissue Recovery Codes',
        icon: 'refresh',
        action: () => {
          showReissueModal = true;
          render();
        }
      },
      {
        label: 'Copy Audit Trail (JSON)',
        icon: 'clipboard',
        action: () => copyAuditTrail()
      },
      {
        label: 'Copy Simulated DB (JSON)',
        icon: 'database',
        action: () => {
          const db = getMockDb();
          if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
            navigator.clipboard.writeText(JSON.stringify(db, null, 2));
          }
          toast('success', 'Copied', 'Simulated database state (shop_users, auth_mfa_factors, operation_logs) copied to clipboard.');
        }
      },
      {
        label: 'Reset Security Sandbox',
        icon: 'rotateCcw',
        action: () => resetSecurityMock()
      }
    ],
    states: [
      {
        id: 'twofa_inactive',
        label: '2FA Inactive (Phase 1 Optional)',
        icon: 'shield',
        description: 'Second factor not configured: red badge and the Enable 2FA call-to-action.',
        apply: () => applyDemoState('twofa_inactive')
      },
      {
        id: 'twofa_active',
        label: '2FA Active · 10 Codes One-Time Reveal',
        icon: 'check',
        description: 'BD §3.29 default: 10 single-use codes displayed exactly once, 10 / 10 remaining.',
        apply: () => applyDemoState('twofa_active')
      },
      {
        id: 'recovery_low',
        label: 'Recovery Codes ≤ 1 (Warning)',
        icon: 'alertTriangle',
        description: 'Demonstrates the amber warning banner and reissue prompt required by BD §3.29.',
        apply: () => applyDemoState('recovery_low')
      },
      {
        id: 'recovery_exhausted',
        label: 'Recovery Codes Exhausted (0 / 10)',
        icon: 'alertTriangle',
        description: 'Lockout risk state: no unused recovery codes remain.',
        apply: () => applyDemoState('recovery_exhausted')
      },
      {
        id: 'phase2_mandatory',
        label: 'Phase 2 Mandatory 2FA (Force Redirect)',
        icon: 'lock',
        description: 'Phase 2 policy simulator used by the router guard to force-redirect shop routes to S-03.',
        apply: () => applyDemoState('phase2_mandatory')
      },
      {
        id: 'sessions_multi',
        label: 'Multiple Active Sessions',
        icon: 'smartphone',
        description: 'Two active devices. Change your password and check that this device stays signed in.',
        apply: () => applyDemoState('sessions_multi')
      }
    ],
    renderDiagnostics: () => {
      let events = [];
      try { events = JSON.parse(localStorage.getItem('s03_security_events') || '[]'); } catch (e) { /* ignore */ }
      const trail = events.slice(0, 4)
        .map((ev) => `<div>&middot; <strong>${ev.action}</strong> — ${ev.detail}</div>`)
        .join('') || '<div>No security events recorded yet.</div>';

      const db = getMockDb();
      const activeFactor = (db.auth_mfa_factors || []).find((f) => f.status === 'verified');

      return `
        <div>Deployment Phase: <strong>${isPhase2 ? 'Phase 2 (Mandatory 2FA)' : 'Phase 1 (Optional 2FA)'}</strong></div>
        <div>2FA (TOTP): <strong>${twofaEnabled ? 'Active' : 'Inactive'}</strong></div>
        <div>Unused Recovery Codes: <strong>${recoveryRemaining} / ${RECOVERY_TOTAL}</strong></div>
        <div>Active Sessions: <strong>${sessions.length}</strong></div>
        <div style="margin-top:6px; padding-top:6px; border-top:1px solid var(--color-outline-variant);">
          <strong>Database Store Mirror (<code>mockDb</code>):</strong>
          <div>&middot; <code>shop_users.preferred_lang</code>: <strong>${(db.shop_users && db.shop_users.preferred_lang) || 'en'}</strong></div>
          <div>&middot; <code>auth.mfa_factors</code>: <strong>${activeFactor ? activeFactor.id + ' (' + activeFactor.status + ')' : 'None'}</strong></div>
          <div>&middot; <code>operation_logs</code>: <strong>${(db.operation_logs || []).length} recorded events</strong></div>
        </div>
        <div style="margin-top:6px;">Audit trail mirror (<code>operation_logs</code>):</div>
        ${trail}
      `;
    }
  };

  return {
    render,
    demoStates,
    // Navigation helper
    switchTab,
    // Password
    togglePasswordVis,
    handlePasswordFocus: () => setPasswordPopover(true),
    handlePasswordBlur: () => setPasswordPopover(false),
    validatePasswordForm,
    resetPasswordForm,
    clearPwdAlert,
    handlePasswordUpdate,
    // Primary Global Save
    handleGlobalSave,
    resetForm,
    // Two-factor (TOTP)
    trigger2FAWizard,
    startDeviceMigration,
    cancel2FAWizard,
    setMigrationMethod,
    validateMigrationStep1Form,
    clearMigrationAlert,
    verifyMigrationStep1,
    validateTOTPForm,
    clearTOTPAlert,
    copySecretKey,
    verify2FAActivation,
    validateDeactForm,
    clearDeactAlert,
    confirm2FADeactivation,
    // Recovery codes
    openReissueModal,
    closeReissueModal,
    validateReissueForm,
    clearReissueAlert,
    confirmReissue,
    copyBackupCodes,
    downloadBackupCodes,
    // Sessions
    revokeSession,
    revokeOtherSessions,
    // Preferences & policy
    changeLanguage,
    setPendingLang,
    // DevTool helpers
    applyDemoState,
    resetSecurityMock,
    copyAuditTrail,
    getMockDb
  };
})();

// Global registration
window.ScreenS03 = ScreenS03;

// Synchronize language changes from global header switcher
if (typeof window !== 'undefined') {
  window.addEventListener('langchange', (e) => {
    const lang = e.detail && e.detail.lang;
    if (lang && typeof ScreenS03 !== 'undefined' && typeof ScreenS03.changeLanguage === 'function') {
      ScreenS03.changeLanguage(lang, true);
    }
  });
}

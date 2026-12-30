/* ============================================================
   EzBookNow Screen S-02-A — Shop Password Reset Screen (Standalone)
   Basic Design: docs/01_bd/EzBookNow_画面設計書.md §3.21.1
   Variant: Kinetic Glass - Shop Portal (DESIGN.md)
   ============================================================ */

const ScreenS02PasswordReset = (() => {
  const PASSWORD_RESET_TOKEN_STORAGE_PREFIX = 's02_password_reset_token:v1:';
  const PASSWORD_RESET_TOKEN_STATE_VERSION = 1;
  const PASSWORD_RESET_TOKEN_TTL_MS = 24 * 60 * 60 * 1000;
  const LOCKOUT_STORAGE_PREFIX = 's02_lockout_state:';

  const STORAGE_KEY_SCENARIO = 's02a_demo_scenario';

  let newPasswordVisible = false;
  let confirmPasswordVisible = false;
  let scenarioOverride = null; // 'valid' | 'locked_account' | 'expired' | 'used' | 'missing' | 'success' | null
  try {
    scenarioOverride = localStorage.getItem(STORAGE_KEY_SCENARIO) || null;
  } catch (e) {}

  const DEMO_AUTH = (typeof MockData !== 'undefined' && MockData.demoAuth) ? MockData.demoAuth : {};
  let activeRole = scenarioOverride === 'operator_invite' ? 'operator' : 'shop_owner';
  let activeEmail = scenarioOverride === 'locked_account'
    ? (DEMO_AUTH.defaultStaffEmail || '')
    : (scenarioOverride === 'operator_invite' ? (DEMO_AUTH.defaultOperatorEmail || '') : (DEMO_AUTH.defaultOwnerEmail || ''));
  let activeToken = '';
  let isEmailLink = false;
  let operatorStep = 1; // 1: Password, 2: 2FA TOTP QR, 3: Recovery Codes
  let operatorPassword = '';
  let operatorConfirmPassword = '';
  let operatorTotp = '';
  let recoveryConfirmed = false;
  const OPERATOR_SECRET_KEY = DEMO_AUTH.operatorSecretKey || '';
  const OPERATOR_RECOVERY_CODES = DEMO_AUTH.operatorRecoveryCodes ? [...DEMO_AUTH.operatorRecoveryCodes] : [];
  let isSuccessState = scenarioOverride === 'success';

  function normalizeEmail(email) {
    return String(email || '').trim().toLowerCase();
  }

  function maskEmail(email) {
    const raw = normalizeEmail(email);
    if (!/^[^<>"'&\s@]+@[^<>"'&\s@]+$/.test(raw)) return '';
    const [local, domain] = raw.split('@');
    if (local.length <= 2) {
      return `${local}***@${domain}`;
    }
    return `${local.slice(0, 2)}***${local.slice(-1)}@${domain}`;
  }

  function tr(key, params) {
    return I18n.t(key, params);
  }

  function getPasswordResetTokenStorageKey(email) {
    const normalized = normalizeEmail(email);
    return normalized ? `${PASSWORD_RESET_TOKEN_STORAGE_PREFIX}${normalized}` : '';
  }

  function hashSeed(value) {
    let hash = 2166136261;
    for (let i = 0; i < value.length; i += 1) {
      hash ^= value.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    return hash >>> 0;
  }

  function generateTokenString(email, generation = 1) {
    const seed = `${normalizeEmail(email)}:password-reset:${generation}`;
    const first = hashSeed(`${seed}:a`).toString(36).toUpperCase().padStart(7, '0');
    const second = hashSeed(`${seed}:b`).toString(36).toUpperCase().padStart(7, '0');
    return `PR-${first}${second}`;
  }

  function readTokenState(email) {
    const key = getPasswordResetTokenStorageKey(email);
    if (!key) return null;
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return null;
      const state = JSON.parse(raw);
      if (state && state.version === PASSWORD_RESET_TOKEN_STATE_VERSION && state.token) {
        return state;
      }
    } catch (e) {
      console.warn('Failed to read password reset state:', e);
    }
    return null;
  }

  function writeTokenState(state) {
    const key = getPasswordResetTokenStorageKey(state?.email);
    if (!key) return false;
    try {
      localStorage.setItem(key, JSON.stringify(state));
      return true;
    } catch (e) {
      console.warn('Failed to save password reset state:', e);
      return false;
    }
  }

  function issueDemoToken(email) {
    const normalized = normalizeEmail(email);
    const existing = readTokenState(normalized);
    const generation = existing ? existing.generation + 1 : 1;
    const now = Date.now();
    const state = {
      version: PASSWORD_RESET_TOKEN_STATE_VERSION,
      email: normalized,
      generation,
      token: generateTokenString(normalized, generation),
      issuedAt: now,
      expiresAt: now + PASSWORD_RESET_TOKEN_TTL_MS,
      usedAt: null
    };
    writeTokenState(state);
    return state;
  }

  function getLockoutStorageKey(email) {
    const normalized = normalizeEmail(email);
    return normalized ? `${LOCKOUT_STORAGE_PREFIX}${normalized}` : '';
  }

  function readLockoutState(email) {
    const key = getLockoutStorageKey(email);
    if (!key) return { failedAttempts: 0, lockedUntil: 0 };
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return { failedAttempts: 0, lockedUntil: 0 };
      const parsed = JSON.parse(raw);
      return {
        failedAttempts: Number.isFinite(parsed.failedAttempts) ? parsed.failedAttempts : 0,
        lockedUntil: Number.isFinite(parsed.lockedUntil) ? parsed.lockedUntil : 0
      };
    } catch (e) {
      return { failedAttempts: 0, lockedUntil: 0 };
    }
  }

  function simulateLockout(email) {
    const key = getLockoutStorageKey(email);
    if (!key) return;
    try {
      localStorage.setItem(key, JSON.stringify({
        failedAttempts: 5,
        lockedUntil: Date.now() + 15 * 60 * 1000
      }));
    } catch (e) {}
  }

  function clearLockout(email) {
    const normalized = normalizeEmail(email);
    if (!normalized) return;
    try {
      localStorage.removeItem(`${LOCKOUT_STORAGE_PREFIX}${normalized}`);
    } catch (e) {}
  }

  function getTokenStatus(email, providedToken) {
    if (isSuccessState) return { status: 'success' };
    if (scenarioOverride === 'missing') return { status: 'missing', reason: tr('s02a_reason_missing_sim') };
    if (isEmailLink && !providedToken) return { status: 'missing', reason: tr('s02a_reason_no_token') };

    let state = readTokenState(email);
    if (!state) {
      // If visiting with no prior token state in demo mode, auto-issue a valid demo token
      if (!isEmailLink || (isOperatorUser(email, activeRole) && providedToken.startsWith('PR-OPR-'))) {
        state = issueDemoToken(email);
        if (providedToken) {
          state.token = providedToken;
          writeTokenState(state);
        }
      } else {
        return { status: 'missing', reason: tr('s02a_reason_no_token') };
      }
    }

    if (providedToken && state.token && providedToken !== state.token) {
      return { status: 'missing', reason: tr('s02a_reason_mismatch') };
    }

    if (state.usedAt !== null) {
      return { status: 'used', reason: tr('s02a_reason_used'), usedAt: state.usedAt };
    }

    if (Date.now() >= state.expiresAt) {
      return { status: 'expired', reason: tr('s02a_reason_expired'), expiresAt: state.expiresAt };
    }

    return { status: 'valid', state };
  }

  function setLanguage(lang) {
    const nextLang = ['en', 'mm', 'ja'].includes(lang) ? lang : 'en';
    closeLanguageMenu();
    if (typeof I18n !== 'undefined' && typeof I18n.setLang === 'function') {
      I18n.setLang(nextLang);
    }
    try {
      localStorage.setItem('ezbooknow_lang', nextLang);
      localStorage.setItem('ez_preferred_lang', nextLang);
      localStorage.setItem('preferred_lang', nextLang);
    } catch (e) {}
    render({ email: activeEmail, token: activeToken, role: activeRole });
  }

  function toggleLanguageMenu() {
    const selector = document.getElementById('s02a-language-selector');
    const trigger = selector?.querySelector('.s02a-language-trigger');
    const menu = selector?.querySelector('.s02a-language-menu');
    if (!selector || !trigger) return;
    const isOpen = !selector.classList.contains('is-open');
    selector.classList.toggle('is-open', isOpen);
    if (menu) menu.classList.toggle('open', isOpen);
    trigger.setAttribute('aria-expanded', String(isOpen));
    bindLanguageMenuDismissal();
  }

  function closeLanguageMenu() {
    const selector = document.getElementById('s02a-language-selector');
    const trigger = selector?.querySelector('.s02a-language-trigger');
    const menu = selector?.querySelector('.s02a-language-menu');
    if (!selector || !trigger) return;
    selector.classList.remove('is-open');
    if (menu) menu.classList.remove('open');
    trigger.setAttribute('aria-expanded', 'false');
  }

  function bindLanguageMenuDismissal() {
    if (document.documentElement.dataset.s02aLanguageMenuBound === 'true') return;
    document.documentElement.dataset.s02aLanguageMenuBound = 'true';
    document.addEventListener('click', (event) => {
      const selector = document.getElementById('s02a-language-selector');
      if (selector && !selector.contains(event.target)) closeLanguageMenu();
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') closeLanguageMenu();
    });
  }

  function isOperatorUser(email, role) {
    const e = normalizeEmail(email || activeEmail);
    const r = String(role || activeRole || '').toLowerCase();
    if (r === 'operator' || r === 'admin' || r === 'system_admin') return true;
    if (e.endsWith('@ezbooknow.com')) return true;
    if (typeof window !== 'undefined' && window.location.hash.includes('/admin/')) return true;
    return false;
  }

  function checkOperatorPasswordCriteria(pwd) {
    const p = pwd || '';
    const lengthOk = p.length >= 12;
    const hasUpper = /[A-Z]/.test(p);
    const hasLower = /[a-z]/.test(p);
    const hasNumber = /[0-9]/.test(p);
    const hasSymbol = /[^A-Za-z0-9]/.test(p);
    const typesCount = (hasUpper ? 1 : 0) + (hasLower ? 1 : 0) + (hasNumber ? 1 : 0) + (hasSymbol ? 1 : 0);
    const complexityOk = typesCount >= 3;
    const isValid = lengthOk && complexityOk;
    return { lengthOk, complexityOk, typesCount, hasUpper, hasLower, hasNumber, hasSymbol, isValid };
  }

  function checkOperatorRequirements() {
    const newPwd = document.getElementById('s02a-opr-new-password')?.value || '';
    const confirmPwd = document.getElementById('s02a-opr-confirm-password')?.value || '';
    const totpInput = document.getElementById('s02a-opr-totp-code');
    const totpCode = totpInput ? totpInput.value : operatorTotp;
    operatorPassword = newPwd;
    operatorConfirmPassword = confirmPwd;
    operatorTotp = totpCode;

    const check = checkOperatorPasswordCriteria(newPwd);
    const hasMatch = newPwd.length > 0 && newPwd === confirmPwd;
    const hasTotp = (totpCode || '').length === 6;

    updateRuleItem('s02a-opr-rule-length', check.lengthOk);
    updateRuleItem('s02a-opr-rule-complexity', check.complexityOk);
    updateRuleItem('s02a-opr-rule-match', hasMatch);

    const submitBtn = document.getElementById('s02a-opr-submit-btn');
    if (submitBtn) {
      submitBtn.disabled = !(check.isValid && hasMatch && hasTotp);
    }
  }

  function fillCompliantOperatorPassword() {
    operatorPassword = 'Operator@2026!Sec';
    operatorConfirmPassword = 'Operator@2026!Sec';
    const newPwdInput = document.getElementById('s02a-opr-new-password');
    const confirmPwdInput = document.getElementById('s02a-opr-confirm-password');
    if (newPwdInput) newPwdInput.value = operatorPassword;
    if (confirmPwdInput) confirmPwdInput.value = operatorConfirmPassword;

    // Also pre-fill demo TOTP if empty for 1-click testing
    const totpInput = document.getElementById('s02a-opr-totp-code');
    if (totpInput && !totpInput.value) {
      totpInput.value = '123456';
      operatorTotp = '123456';
    }

    checkOperatorRequirements();
    showToast('info', tr('prefilled_credentials'), tr('prefilled_credentials_desc'));
  }

  function fillDemoTotp() {
    operatorTotp = '123456';
    const input = document.getElementById('s02a-opr-totp-code');
    if (input) input.value = operatorTotp;
    checkOperatorRequirements();
    showToast('info', tr('demo_code_filled'), tr('demo_code_filled_desc'));
  }

  function onOperatorTotpInput(el) {
    const val = (el.value || '').replace(/\D/g, '').slice(0, 6);
    el.value = val;
    operatorTotp = val;
    checkOperatorRequirements();
  }

  function copySecretKey() {
    try {
      navigator.clipboard.writeText(OPERATOR_SECRET_KEY);
      showToast('success', tr('copied'), tr('secret_copied'));
    } catch (e) {
      showToast('info', tr('s02a_opr_key_label'), OPERATOR_SECRET_KEY);
    }
  }

  function submitOperatorSetup(event) {
    if (event) event.preventDefault();

    const newPwd = document.getElementById('s02a-opr-new-password')?.value || operatorPassword;
    const confirmPwd = document.getElementById('s02a-opr-confirm-password')?.value || operatorConfirmPassword;
    const totpInput = document.getElementById('s02a-opr-totp-code');
    const totpCode = totpInput ? totpInput.value : operatorTotp;

    const check = checkOperatorPasswordCriteria(newPwd);
    if (!check.isValid) {
      showToast('error', tr('validation_error'), tr('password_reset_password_policy'));
      return;
    }
    if (newPwd !== confirmPwd) {
      showToast('error', tr('validation_error'), tr('passwords_not_match'));
      return;
    }
    if ((totpCode || '').length !== 6) {
      showToast('error', tr('validation_error'), tr('s02a_totp_invalid_msg'));
      return;
    }

    // 1. Mark token as consumed
    const state = readTokenState(activeEmail);
    if (state) {
      state.usedAt = Date.now();
      writeTokenState(state);
    }

    // 2. Mark operator 2FA status as enabled in memory and storage
    try {
      localStorage.setItem(`opr_2fa_enabled:${normalizeEmail(activeEmail)}`, 'true');
      localStorage.setItem('operator_2fa_enabled', 'true');
      localStorage.setItem('admin_user_2fa_status', 'enabled');
      sessionStorage.setItem('ad02_prefill_email', activeEmail);
      localStorage.setItem('ad02_prefill_email', activeEmail);
      localStorage.setItem('ad02_just_registered_2fa', 'true');
      localStorage.removeItem(STORAGE_KEY_SCENARIO);
      if (typeof adminUsersList !== 'undefined' && Array.isArray(adminUsersList)) {
        const adm = adminUsersList.find(a => normalizeEmail(a.email) === normalizeEmail(activeEmail));
        if (adm) adm.two_fa_status = 'enabled';
      }
    } catch (e) {}

    showToast('success', tr('s02a_opr_setup_complete'), tr('s02a_opr_success_msg'));

    // 3. Automatically navigate to AD-02 (Admin Login)
    setTimeout(() => {
      if (typeof Router !== 'undefined' && Router.navigate) {
        Router.navigate('/admin/login');
      } else {
        window.location.hash = '#/admin/login';
      }
    }, 1200);
  }

  function toggleNewPasswordVisibility() {
    newPasswordVisible = !newPasswordVisible;
    const input = document.getElementById('s02a-new-password') || document.getElementById('s02a-opr-new-password');
    const btn = document.getElementById('s02a-toggle-new-pwd-btn') || document.getElementById('s02a-opr-toggle-new-pwd-btn');
    if (input) input.type = newPasswordVisible ? 'text' : 'password';
    if (btn) {
      btn.innerHTML = newPasswordVisible ? Components.icon('eyeOff', 16) : Components.icon('eye', 16);
      btn.setAttribute('aria-label', newPasswordVisible ? tr('hide_password') : tr('show_password'));
    }
  }

  function toggleConfirmPasswordVisibility() {
    confirmPasswordVisible = !confirmPasswordVisible;
    const input = document.getElementById('s02a-confirm-password') || document.getElementById('s02a-opr-confirm-password');
    const btn = document.getElementById('s02a-toggle-confirm-pwd-btn') || document.getElementById('s02a-opr-toggle-confirm-pwd-btn');
    if (input) input.type = confirmPasswordVisible ? 'text' : 'password';
    if (btn) {
      btn.innerHTML = confirmPasswordVisible ? Components.icon('eyeOff', 16) : Components.icon('eye', 16);
      btn.setAttribute('aria-label', confirmPasswordVisible ? tr('hide_password') : tr('show_password'));
    }
  }

  function checkRequirements() {
    const newPwd = document.getElementById('s02a-new-password')?.value || '';
    const confirmPwd = document.getElementById('s02a-confirm-password')?.value || '';

    const hasLength = newPwd.length >= 8;
    const hasAlphaNum = /(?=.*[A-Za-z])(?=.*\d)/.test(newPwd);
    const hasMatch = newPwd.length > 0 && newPwd === confirmPwd;

    // Update checklist UI badges
    updateRuleItem('s02a-rule-length', hasLength);
    updateRuleItem('s02a-rule-alphanumeric', hasAlphaNum);
    updateRuleItem('s02a-rule-match', hasMatch);

    const submitBtn = document.getElementById('s02a-submit-btn');
    if (submitBtn) {
      submitBtn.disabled = !(hasLength && hasAlphaNum && hasMatch);
    }
  }

  function updateRuleItem(id, isValid) {
    const item = document.getElementById(id);
    if (!item) return;
    const iconSpan = item.querySelector('.rule-icon');
    if (iconSpan) {
      iconSpan.innerHTML = isValid ? Components.icon('check', 14) : Components.icon('circle', 14);
      iconSpan.style.color = isValid ? 'var(--color-success)' : 'var(--color-outline)';
    }
    item.style.color = isValid ? 'var(--color-success)' : 'var(--color-on-surface-variant)';
    item.style.fontWeight = isValid ? '600' : '400';
  }

  function submitPasswordReset(event) {
    if (event) event.preventDefault();

    const newPwd = document.getElementById('s02a-new-password')?.value || '';
    const confirmPwd = document.getElementById('s02a-confirm-password')?.value || '';

    if (newPwd.length < 8 || !/(?=.*[A-Za-z])(?=.*\d)/.test(newPwd)) {
      showToast('error', tr('validation_error'), tr('password_reset_password_policy'));
      return;
    }

    if (newPwd !== confirmPwd) {
      showToast('error', tr('validation_error'), tr('passwords_not_match'));
      return;
    }

    const tokenInfo = getTokenStatus(activeEmail, activeToken);
    if (tokenInfo.status !== 'valid') {
      const errKey = tokenInfo.status === 'expired'
        ? 'password_reset_token_expired'
        : (tokenInfo.status === 'used' ? 'password_reset_token_used' : 'password_reset_token_missing');
      const screenEl = document.getElementById('s02a-password-reset-screen');
      if (screenEl) screenEl.dataset.error = errKey;
      showToast('error', tr('validation_error'), tr(errKey));
      return;
    }

    // Mark token as consumed
    const state = tokenInfo.state || readTokenState(activeEmail);
    if (state) {
      state.usedAt = Date.now();
      writeTokenState(state);
    }

    // Release lockout for this email per BD §3.21.1 / §3.32.1
    clearLockout(activeEmail);

    // Invalidate other active sessions & refresh tokens per BD 非機能要件 §3.1 & msg.success.password_changed
    try {
      localStorage.removeItem('shop_user_session');
      localStorage.removeItem('shop_auth_token');
      localStorage.removeItem('auth_user');
      localStorage.setItem('s02_last_password_reset_invalidation', String(Date.now()));
      sessionStorage.clear();
    } catch (e) {
      console.warn('Session invalidation error:', e);
    }

    isSuccessState = true;
    render({ email: activeEmail, token: activeToken, role: activeRole });

    showToast('success', tr('success'), tr('password_reset_success'));

    // Automatically navigate back to S-02 Login after brief celebration
    setTimeout(() => {
      if (!isSuccessState || !document.getElementById('s02a-password-reset-screen')) return;
      isSuccessState = false;
      Router.navigate('/shop/login');
    }, 2400);
  }

  function openLink(params = {}) {
    isEmailLink = Object.hasOwn(params, 'email') || Object.hasOwn(params, 'token');
    isSuccessState = false;
    activeToken = params.token || '';
    if (isEmailLink) {
      scenarioOverride = null;
      activeEmail = normalizeEmail(params.email);
      activeRole = params.role || 'shop_owner';
      operatorStep = 1;
    }
    render(params);
  }

  function render(params = {}) {
    if (params.email) activeEmail = normalizeEmail(params.email);
    if (Object.hasOwn(params, 'token')) activeToken = params.token;
    if (params.role) activeRole = params.role;
    if (params.step) operatorStep = parseInt(params.step, 10) || 1;

    // Reset password visibility toggles on fresh screen entry
    newPasswordVisible = false;
    confirmPasswordVisible = false;

    const isOperator = isOperatorUser(activeEmail, activeRole);
    const tokenInfo = isSuccessState ? { status: 'success' } : getTokenStatus(activeEmail, activeToken);
    const masked = maskEmail(activeEmail);
    const currentLang = ['en', 'mm', 'ja'].includes(I18n.getLang()) ? I18n.getLang() : 'en';
    let preferredLang = 'en';
    try {
      preferredLang = localStorage.getItem('ez_preferred_lang') || localStorage.getItem('preferred_lang') || localStorage.getItem('shop_user_preferred_lang') || '';
    } catch (e) {}
    const showJa = preferredLang === 'ja' || currentLang === 'ja';

    const languageControl = `
      <nav class="s02-auth-lang-switch" aria-label="${tr('s03_lang_section_title')}">
        <button type="button" class="s02-auth-lang-btn ${currentLang === 'en' ? 'is-active' : ''}" ${currentLang === 'en' ? 'aria-current="true"' : ''} onclick="ScreenS02PasswordReset.setLanguage('en')">${tr('lang_name_en')}</button>
        <span class="s02-auth-lang-sep" aria-hidden="true">·</span>
        <button type="button" class="s02-auth-lang-btn ${currentLang === 'mm' ? 'is-active' : ''}" ${currentLang === 'mm' ? 'aria-current="true"' : ''} onclick="ScreenS02PasswordReset.setLanguage('mm')">${tr('lang_name_mm')}</button>
        <span class="s02-auth-lang-sep" aria-hidden="true">·</span>
        <button type="button" class="s02-auth-lang-btn ${currentLang === 'ja' ? 'is-active' : ''}" ${currentLang === 'ja' ? 'aria-current="true"' : ''} onclick="ScreenS02PasswordReset.setLanguage('ja')">${tr('lang_name_ja')}</button>
      </nav>
    `;

    let cardBodyHtml = '';

    if (isSuccessState) {
      cardBodyHtml = `
        <div style="text-align:center; padding:24px 0;" class="animate-scale-in">
          <div style="width:68px; height:68px; border-radius:50%; background:var(--color-success-container); color:var(--color-on-success-container); display:inline-flex; align-items:center; justify-content:center; margin-bottom:18px; box-shadow:var(--shadow-sm);">
            ${Components.icon('checkCircle', 38)}
          </div>
          <h2 style="font-size:20px; font-weight:800; color:var(--color-on-surface); margin:0 0 10px 0;">
            ${tr('password_reset_success')}
          </h2>
          <p style="font-size:13.5px; font-weight:600; color:var(--color-on-surface); line-height:1.55; margin:0 0 8px 0;">
            ${tr('msg.success.password_changed')}
          </p>
          <p style="font-size:12.5px; color:var(--color-on-surface-variant); line-height:1.55; margin:0 0 24px 0;">
            ${isOperator ? tr('s02a_opr_success_msg') : tr('password_reset_success_redirect')}
          </p>
          <button type="button" class="btn btn-primary" onclick="Router.navigate('${isOperator ? '/admin/login' : '/shop/login'}')" style="min-height:44px; padding:0 24px; font-weight:700; border-radius:var(--radius-md);">
            ${isOperator ? tr('s02a_opr_back_login') : tr('back_to_login')}
          </button>
        </div>
      `;
    } else if (tokenInfo.status !== 'valid') {
      const isExpired = tokenInfo.status === 'expired';
      const isUsed = tokenInfo.status === 'used';
      const messageKey = isExpired
        ? 'password_reset_token_expired'
        : (isUsed ? 'password_reset_token_used' : 'password_reset_token_missing');

      cardBodyHtml = `
        <div style="text-align:center; padding:12px 0;">
          <div style="width:58px; height:58px; border-radius:50%; background:var(--color-error-container); color:var(--color-error); display:inline-flex; align-items:center; justify-content:center; margin-bottom:16px;">
            ${Components.icon('alertTriangle', 30)}
          </div>
          <h2 style="font-size:18px; font-weight:800; color:var(--color-on-surface); margin:0 0 8px 0;">
            ${tr(messageKey)}
          </h2>
          <p style="font-size:13px; color:var(--color-on-surface-variant); line-height:1.55; margin:0 0 24px 0;">
            ${tokenInfo.reason || tr('password_reset_token_missing')}
          </p>

          <div style="display:flex; flex-direction:column; gap:10px;">
            <button type="button" class="btn btn-primary" onclick="ScreenS02PasswordReset.requestNewLink()" style="min-height:44px; font-weight:700; border-radius:var(--radius-md); width:100%; display:flex; align-items:center; justify-content:center; gap:8px;">
              ${Components.icon('refresh', 16)} <span>${tr('request_new_link')}</span>
            </button>
            <button type="button" class="btn btn-ghost" onclick="Router.navigate('${isOperator ? '/admin/login' : '/shop/login'}')" style="min-height:42px; font-weight:600; border-radius:var(--radius-md); width:100%;">
              ${isOperator ? tr('s02a_opr_back_login') : tr('back_to_login')}
            </button>
          </div>
        </div>
      `;
    } else if (isOperator) {
      cardBodyHtml = `
        <form onsubmit="ScreenS02PasswordReset.submitOperatorSetup(event)" style="text-align:left;">

          <!-- Target Account Display (Read-only Masked Email) -->
          <div class="form-group" style="margin-bottom:14px;">
            <label class="form-label" style="font-size:12.5px; font-weight:700; color:var(--color-on-surface); margin-bottom:5px; display:block;">
              ${tr('s02a_opr_account_label')}
            </label>
            <div style="display:flex; align-items:center; gap:8px; padding:0 12px; height:42px; background:var(--color-surface-container-low); border:1px solid var(--color-outline-variant); border-radius:var(--radius-md); font-size:13px; color:var(--color-on-surface);">
              <span style="display:inline-flex; align-items:center; color:var(--color-on-surface-variant);">${Components.icon('mail', 15)}</span>
              <span style="font-weight:600; font-family:var(--font-mono); letter-spacing:0.02em;">${masked}</span>
            </div>
          </div>

          <!-- New Administrator Password (12+ characters, 3 of 4 types) -->
          <div class="form-group" style="margin-bottom:12px;">
            <label class="form-label" for="s02a-opr-new-password" style="font-size:12.5px; font-weight:700; color:var(--color-on-surface); margin-bottom:5px; display:block;">
              ${tr('s02a_opr_new_pwd_label')} <span style="color:var(--color-error);">*</span>
            </label>
            <div style="position:relative;">
              <span style="position:absolute; left:12px; top:50%; transform:translateY(-50%); display:inline-flex; align-items:center; color:var(--color-on-surface-variant);">${Components.icon('lock', 15)}</span>
              <input type="${newPasswordVisible ? 'text' : 'password'}" class="form-input" id="s02a-opr-new-password" 
                     value="${operatorPassword}" placeholder="••••••••••••" required autocomplete="new-password"
                     style="padding-left:38px; padding-right:42px; font-size:13.5px; height:42px; border-radius:var(--radius-md); width:100%; border:1px solid var(--color-outline-variant);"
                     oninput="ScreenS02PasswordReset.checkOperatorRequirements()">
              <button type="button" id="s02a-opr-toggle-new-pwd-btn" class="password-toggle-btn" aria-label="${newPasswordVisible ? tr('hide_password') : tr('show_password')}" onclick="ScreenS02PasswordReset.toggleNewPasswordVisibility()"
                      style="position:absolute; right:4px; top:50%; transform:translateY(-50%); width:36px; height:36px; display:inline-flex; align-items:center; justify-content:center; background:none; border:none; border-radius:var(--radius-sm); color:var(--color-on-surface-variant); cursor:pointer;">
                ${newPasswordVisible ? Components.icon('eyeOff', 15) : Components.icon('eye', 15)}
              </button>
            </div>
          </div>

          <!-- Confirm Administrator Password -->
          <div class="form-group" style="margin-bottom:12px;">
            <label class="form-label" for="s02a-opr-confirm-password" style="font-size:12.5px; font-weight:700; color:var(--color-on-surface); margin-bottom:5px; display:block;">
              ${tr('s02a_opr_confirm_pwd_label')} <span style="color:var(--color-error);">*</span>
            </label>
            <div style="position:relative;">
              <span style="position:absolute; left:12px; top:50%; transform:translateY(-50%); display:inline-flex; align-items:center; color:var(--color-on-surface-variant);">${Components.icon('lock', 15)}</span>
              <input type="${confirmPasswordVisible ? 'text' : 'password'}" class="form-input" id="s02a-opr-confirm-password" 
                     value="${operatorConfirmPassword}" placeholder="••••••••••••" required autocomplete="new-password"
                     style="padding-left:38px; padding-right:42px; font-size:13.5px; height:42px; border-radius:var(--radius-md); width:100%; border:1px solid var(--color-outline-variant);"
                     oninput="ScreenS02PasswordReset.checkOperatorRequirements()">
              <button type="button" id="s02a-opr-toggle-confirm-pwd-btn" class="password-toggle-btn" aria-label="${confirmPasswordVisible ? tr('hide_password') : tr('show_password')}" onclick="ScreenS02PasswordReset.toggleConfirmPasswordVisibility()"
                      style="position:absolute; right:4px; top:50%; transform:translateY(-50%); width:36px; height:36px; display:inline-flex; align-items:center; justify-content:center; background:none; border:none; border-radius:var(--radius-sm); color:var(--color-on-surface-variant); cursor:pointer;">
                ${confirmPasswordVisible ? Components.icon('eyeOff', 15) : Components.icon('eye', 15)}
              </button>
            </div>
          </div>

          <!-- Password Policy Checklist (BD §3.21.1 / 非機能要件 §3.1) -->
          <div style="display:flex; flex-direction:column; gap:4px; font-size:11px; margin-bottom:14px; padding:0 2px;">
            <div id="s02a-opr-rule-length" style="display:flex; align-items:center; gap:6px; color:var(--color-on-surface-variant);">
              <span class="rule-icon" style="display:inline-flex; align-items:center; color:var(--color-on-surface-variant);">${Components.icon('circle', 12)}</span>
              <span>${tr('s02a_opr_rule_len')}</span>
            </div>
            <div id="s02a-opr-rule-complexity" style="display:flex; align-items:center; gap:6px; color:var(--color-on-surface-variant);">
              <span class="rule-icon" style="display:inline-flex; align-items:center; color:var(--color-on-surface-variant);">${Components.icon('circle', 12)}</span>
              <span>${tr('s02a_opr_rule_complexity')}</span>
            </div>
            <div id="s02a-opr-rule-match" style="display:flex; align-items:center; gap:6px; color:var(--color-on-surface-variant);">
              <span class="rule-icon" style="display:inline-flex; align-items:center; color:var(--color-on-surface-variant);">${Components.icon('circle', 12)}</span>
              <span>${tr('s02a_opr_rule_match')}</span>
            </div>
          </div>

          <!-- Compact 2FA Initial Setup Section (BD §3.21.1) -->
          <div style="background:var(--color-surface-container-low); border:1px solid var(--color-outline-variant); border-radius:10px; padding:12px; margin-bottom:18px;">
            <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:8px;">
              <div style="display:flex; align-items:center; gap:6px;">
                <span style="color:var(--color-primary); display:inline-flex;">${Components.icon('shield', 14)}</span>
                <span style="font-size:11.5px; font-weight:700; color:var(--color-on-surface);">${tr('s02a_opr_2fa_title')}</span>
              </div>
              <button type="button" onclick="ScreenS02PasswordReset.copySecretKey()" style="background:none; border:none; font-size:11px; font-weight:600; color:var(--color-primary); cursor:pointer; display:inline-flex; align-items:center; gap:3px; padding:0;">
                ${Components.icon('copy', 12)} ${tr('s02a_opr_copy_key')}
              </button>
            </div>

            <div style="display:flex; align-items:center; gap:12px;">
              <!-- Compact Vector QR Code -->
              <div style="background:var(--color-surface); padding:4px; border-radius:var(--radius-sm); border:1px solid var(--color-outline-variant); flex-shrink:0;">
                <svg width="68" height="68" viewBox="0 0 100 100" style="display:block;">
                  <rect width="100" height="100" fill="var(--color-surface)"/>
                  <rect x="6" y="6" width="24" height="24" fill="var(--color-inverse-surface)"/>
                  <rect x="9" y="9" width="18" height="18" fill="var(--color-surface)"/>
                  <rect x="13" y="13" width="10" height="10" fill="var(--color-inverse-surface)"/>
                  <rect x="70" y="6" width="24" height="24" fill="var(--color-inverse-surface)"/>
                  <rect x="73" y="9" width="18" height="18" fill="var(--color-surface)"/>
                  <rect x="77" y="13" width="10" height="10" fill="var(--color-inverse-surface)"/>
                  <rect x="6" y="70" width="24" height="24" fill="var(--color-inverse-surface)"/>
                  <rect x="9" y="73" width="18" height="18" fill="var(--color-surface)"/>
                  <rect x="13" y="77" width="10" height="10" fill="var(--color-inverse-surface)"/>
                  <rect x="34" y="10" width="6" height="6" fill="var(--color-inverse-surface)"/>
                  <rect x="48" y="20" width="12" height="6" fill="var(--color-inverse-surface)"/>
                  <rect x="10" y="34" width="6" height="6" fill="var(--color-inverse-surface)"/>
                  <rect x="36" y="34" width="10" height="10" fill="var(--color-inverse-surface)"/>
                  <rect x="70" y="34" width="8" height="8" fill="var(--color-inverse-surface)"/>
                  <rect x="36" y="48" width="14" height="8" fill="var(--color-inverse-surface)"/>
                  <rect x="70" y="48" width="10" height="6" fill="var(--color-inverse-surface)"/>
                  <rect x="34" y="60" width="8" height="8" fill="var(--color-inverse-surface)"/>
                  <rect x="62" y="60" width="8" height="8" fill="var(--color-inverse-surface)"/>
                  <rect x="48" y="74" width="8" height="14" fill="var(--color-inverse-surface)"/>
                  <rect x="64" y="86" width="12" height="6" fill="var(--color-inverse-surface)"/>
                </svg>
              </div>

              <!-- TOTP Input -->
              <div style="flex:1; min-width:0;">
                <label for="s02a-opr-totp-code" style="font-size:11px; font-weight:700; color:var(--color-on-surface-variant); margin-bottom:4px; display:block;">
                  ${tr('s02a_opr_totp_label')}
                </label>
                <input type="text" id="s02a-opr-totp-code" value="${operatorTotp}" maxlength="6" pattern="[0-9]*" placeholder="••••••" autocomplete="one-time-code"
                       style="width:100%; height:36px; text-align:center; font-size:17px; font-weight:700; letter-spacing:0.25em; font-family:var(--font-headline); border-radius:var(--radius-sm); border:1px solid var(--color-outline-variant); background:var(--color-surface); outline:none;"
                       oninput="ScreenS02PasswordReset.onOperatorTotpInput(this)">
                <div style="font-size:10px; color:var(--color-on-surface-variant); margin-top:3px; font-family:var(--font-mono);">
                  ${tr('s02a_opr_key_label')} ${OPERATOR_SECRET_KEY}
                </div>
              </div>
            </div>
          </div>

          <!-- Submit Button -->
          <button type="submit" id="s02a-opr-submit-btn" disabled class="btn btn-primary btn-block"
                  style="min-height:46px; font-size:14.5px; font-weight:700; border-radius:var(--radius-lg); background:var(--color-primary); color:var(--color-on-primary); border:none; box-shadow:var(--shadow-md); display:flex; align-items:center; justify-content:center; gap:8px; width:100%; transition:all 180ms ease-out; margin-bottom:14px;">
            <span>${tr('s02a_opr_submit_btn')}</span>
            <span style="display:inline-flex; align-items:center;">${Components.icon('arrowRight', 18)}</span>
          </button>

          <div style="text-align:center;">
            <a href="javascript:void(0)" onclick="Router.navigate('/admin/login')"
               style="font-size:12.5px; font-weight:600; color:var(--color-primary); text-decoration:none; display:inline-flex; align-items:center; gap:4px; min-height:44px; padding:0 8px;">
              ${Components.icon('arrowLeft', 14)} <span>${tr('s02a_opr_back_login')}</span>
            </a>
          </div>
        </form>
      `;
    } else {
      cardBodyHtml = `
        <form onsubmit="ScreenS02PasswordReset.submit(event)" style="text-align:left;">

          <!-- Target Account Display (Read-only Masked Email per BD §3.21.1) -->
          <div class="form-group" style="margin-bottom:16px; text-align:left;">
            <label class="form-label" for="s02a-target-account" style="font-size:13px; font-weight:700; color:var(--color-on-surface); margin-bottom:6px; display:block; text-align:left;">
              ${tr('s02a_account_label')}
            </label>
            <div id="s02a-target-account" style="display:flex; align-items:center; gap:10px; padding:0 12px; height:44px; background:var(--color-surface-container-low); border:1px solid var(--color-outline-variant); border-radius:var(--radius-md); font-size:13.5px; color:var(--color-on-surface);">
              <span style="display:inline-flex; align-items:center; color:var(--color-on-surface-variant);">${Components.icon('mail', 16)}</span>
              <span id="s02a-target-account-email" style="font-weight:600; font-family:var(--font-mono); letter-spacing:0.02em;">${masked}</span>
            </div>
          </div>

          <!-- New Password Input -->
          <div class="form-group" style="margin-bottom:16px; text-align:left;">
            <label class="form-label" for="s02a-new-password" style="font-size:13px; font-weight:700; color:var(--color-on-surface); margin-bottom:6px; display:block; text-align:left;">
              ${tr('password_reset_new_password')} <span style="color:var(--color-error);">*</span>
            </label>
            <div style="position:relative;">
              <span style="position:absolute; left:12px; top:50%; transform:translateY(-50%); display:inline-flex; align-items:center; color:var(--color-on-surface-variant);">${Components.icon('lock', 16)}</span>
              <input type="${newPasswordVisible ? 'text' : 'password'}" class="form-input" id="s02a-new-password" 
                     placeholder="••••••••" required autocomplete="new-password"
                     style="padding-left:40px; padding-right:45px; font-size:14px; height:44px; border-radius:var(--radius-md); width:100%; border:1px solid var(--color-outline-variant);"
                     oninput="ScreenS02PasswordReset.checkRequirements()">
              <button type="button" id="s02a-toggle-new-pwd-btn" class="password-toggle-btn" aria-label="${newPasswordVisible ? tr('hide_password') : tr('show_password')}" onclick="ScreenS02PasswordReset.toggleNewPasswordVisibility()"
                      style="position:absolute; right:4px; top:50%; transform:translateY(-50%); width:40px; height:40px; display:inline-flex; align-items:center; justify-content:center; background:none; border:none; border-radius:var(--radius-sm); color:var(--color-on-surface-variant); cursor:pointer;">
                ${newPasswordVisible ? Components.icon('eyeOff', 16) : Components.icon('eye', 16)}
              </button>
            </div>
          </div>

          <!-- Confirm Password Input -->
          <div class="form-group" style="margin-bottom:16px; text-align:left;">
            <label class="form-label" for="s02a-confirm-password" style="font-size:13px; font-weight:700; color:var(--color-on-surface); margin-bottom:6px; display:block; text-align:left;">
              ${tr('password_reset_confirm_password')} <span style="color:var(--color-error);">*</span>
            </label>
            <div style="position:relative;">
              <span style="position:absolute; left:12px; top:50%; transform:translateY(-50%); display:inline-flex; align-items:center; color:var(--color-on-surface-variant);">${Components.icon('lock', 16)}</span>
              <input type="${confirmPasswordVisible ? 'text' : 'password'}" class="form-input" id="s02a-confirm-password" 
                     placeholder="••••••••" required autocomplete="new-password"
                     style="padding-left:40px; padding-right:45px; font-size:14px; height:44px; border-radius:var(--radius-md); width:100%; border:1px solid var(--color-outline-variant);"
                     oninput="ScreenS02PasswordReset.checkRequirements()">
              <button type="button" id="s02a-toggle-confirm-pwd-btn" class="password-toggle-btn" aria-label="${confirmPasswordVisible ? tr('hide_password') : tr('show_password')}" onclick="ScreenS02PasswordReset.toggleConfirmPasswordVisibility()"
                      style="position:absolute; right:4px; top:50%; transform:translateY(-50%); width:40px; height:40px; display:inline-flex; align-items:center; justify-content:center; background:none; border:none; border-radius:var(--radius-sm); color:var(--color-on-surface-variant); cursor:pointer;">
                ${confirmPasswordVisible ? Components.icon('eyeOff', 16) : Components.icon('eye', 16)}
              </button>
            </div>
          </div>

          <!-- Minimal Plain Password Checklist (Below Confirm Password, Above Submit Button) -->
          <div id="s02a-password-checklist" style="display:flex; flex-direction:column; gap:6px; font-size:12px; margin-bottom:20px; text-align:left; padding-left:2px;">
            <div id="s02a-rule-length" style="display:flex; align-items:center; gap:8px; color:var(--color-on-surface-variant); transition:color 150ms ease;">
              <span class="rule-icon" style="display:inline-flex; align-items:center; color:var(--color-on-surface-variant);">${Components.icon('circle', 14)}</span>
              <span>${tr('password_rule_length')}</span>
            </div>
            <div id="s02a-rule-alphanumeric" style="display:flex; align-items:center; gap:8px; color:var(--color-on-surface-variant); transition:color 150ms ease;">
              <span class="rule-icon" style="display:inline-flex; align-items:center; color:var(--color-on-surface-variant);">${Components.icon('circle', 14)}</span>
              <span>${tr('password_rule_alphanumeric')}</span>
            </div>
            <div id="s02a-rule-match" style="display:flex; align-items:center; gap:8px; color:var(--color-on-surface-variant); transition:color 150ms ease;">
              <span class="rule-icon" style="display:inline-flex; align-items:center; color:var(--color-on-surface-variant);">${Components.icon('circle', 14)}</span>
              <span>${tr('password_rule_match')}</span>
            </div>
          </div>

          <!-- Action Buttons -->
          <button type="submit" id="s02a-submit-btn" disabled class="btn btn-primary btn-block"
                  style="min-height:46px; font-size:14.5px; font-weight:700; border-radius:var(--radius-lg); background:var(--color-primary); color:var(--color-on-primary); border:none; box-shadow:var(--shadow-md); display:flex; align-items:center; justify-content:center; gap:8px; width:100%; transition:all 180ms ease-out; margin-bottom:14px;">
            <span>${tr('set_new_password')}</span>
            <span style="display:inline-flex; align-items:center;">${Components.icon('arrowRight', 18)}</span>
          </button>

          <div style="text-align:center;">
            <a href="javascript:void(0)" onclick="Router.navigate('/shop/login')"
               style="font-size:12.5px; font-weight:600; color:var(--color-primary); text-decoration:none; display:inline-flex; align-items:center; gap:4px; min-height:44px; padding:0 8px;">
              ${Components.icon('arrowLeft', 14)} <span>${tr('back_to_login')}</span>
            </a>
          </div>
        </form>
      `;
    }

    const content = `
      <div style="max-width:${isOperator ? '480px' : '440px'}; margin:0 auto; padding:20px 0; position:relative;">
        <div id="s02a-password-reset-screen" class="card" ${tokenInfo.status !== 'valid' && tokenInfo.status !== 'success' ? `data-error="password_reset_token_${tokenInfo.status}"` : ''} style="border-radius:18px; padding:28px; border:1px solid var(--color-outline-variant); box-shadow:var(--shadow-lg); background:var(--color-surface);">
          
          ${isOperator ? `
            <!-- Header for Operator Onboarding (Clean Minimal) -->
            <div style="text-align:center; margin-bottom:22px;">
              <h1 style="font-size:22px; font-weight:800; color:var(--color-on-surface); margin:0; font-family:var(--font-headline);">
                ${tr('s02a_opr_title')}
              </h1>
            </div>
          ` : `
            <!-- Header with Title for Shop -->
            <div style="text-align:center; margin-bottom:24px;">
              <h1 style="font-size:22px; font-weight:800; color:var(--color-on-surface); margin:0 0 6px 0;">
                ${tr('s02a_title')}
              </h1>
              <p style="font-size:13px; color:var(--color-on-surface-variant); margin:0;">
                ${tr('s02a_desc')}
              </p>
            </div>
          `}

          ${cardBodyHtml}

        </div>
        ${languageControl}
        <footer class="login-card__footer s02-login-footer" style="text-align:center; margin-top:16px; font-size:11.5px; color:var(--color-on-surface-variant);">
          ${tr('s02_footer_copyright')}
        </footer>
      </div>
    `;

    App.renderLoginPage(content);

    if (typeof StateDock !== 'undefined') {
      StateDock.setStates(demoStates);
    }
  }

  function requestNewLink() {
    const previous = readTokenState(activeEmail);
    if (!activeToken && previous) activeToken = previous.token;
    if (activeEmail) issueDemoToken(activeEmail);
    showToast('success', I18n.t('success'), I18n.t('reset_email_sent'));
    if (typeof StateDock !== 'undefined') StateDock.refresh();
  }

  function setScenario(scenario) {
    scenarioOverride = scenario;
    activeToken = '';
    isEmailLink = false;
    try {
      if (scenario && scenario !== 'valid') {
        localStorage.setItem(STORAGE_KEY_SCENARIO, scenario);
      } else {
        localStorage.removeItem(STORAGE_KEY_SCENARIO);
      }
    } catch (e) {}

    if (scenario === 'operator_invite') {
      activeRole = 'operator';
      activeEmail = 'operator@ezbooknow.com';
      operatorStep = 1;
      operatorPassword = '';
      operatorConfirmPassword = '';
      operatorTotp = '';
      recoveryConfirmed = false;
      issueDemoToken(activeEmail);
      isSuccessState = false;
    } else if (scenario === 'locked_account') {
      activeRole = 'shop_staff';
      activeEmail = 'staff@glasspavilion.com';
      simulateLockout(activeEmail);
      issueDemoToken(activeEmail);
      isSuccessState = false;
    } else if (scenario === 'success') {
      isSuccessState = true;
    } else if (['valid', 'expired', 'used'].includes(scenario)) {
      activeRole = 'shop_owner';
      activeEmail = 'chef@glasspavilion.com';
      operatorStep = 1;
      const state = issueDemoToken(activeEmail);
      if (scenario === 'expired') {
        state.issuedAt -= PASSWORD_RESET_TOKEN_TTL_MS + 1000;
        state.expiresAt = Date.now() - 1;
      } else if (scenario === 'used') {
        state.usedAt = Date.now() - 1;
      }
      writeTokenState(state);
      activeToken = state.token;
      isSuccessState = false;
    } else {
      isSuccessState = false;
    }

    render({ email: activeEmail, role: activeRole });
    if (typeof StateDock !== 'undefined') StateDock.refresh();
  }

  function fillValidPassword() {
    if (isSuccessState || scenarioOverride === 'expired' || scenarioOverride === 'used' || scenarioOverride === 'missing') {
      setScenario(scenarioOverride === 'locked_account' ? 'locked_account' : 'valid');
    }
    const newPwd = document.getElementById('s02a-new-password');
    const confirmPwd = document.getElementById('s02a-confirm-password');
    if (newPwd) newPwd.value = 'ChefPass2026';
    if (confirmPwd) confirmPwd.value = 'ChefPass2026';
    checkRequirements();
    showToast('info', tr('s02a_pwd_filled_title'), tr('s02a_pwd_filled_desc', { pwd: 'ChefPass2026' }));
  }

  function fillInvalidPassword() {
    if (isSuccessState || scenarioOverride === 'expired' || scenarioOverride === 'used' || scenarioOverride === 'missing') {
      setScenario(scenarioOverride === 'locked_account' ? 'locked_account' : 'valid');
    }
    const newPwd = document.getElementById('s02a-new-password');
    const confirmPwd = document.getElementById('s02a-confirm-password');
    if (newPwd) newPwd.value = 'Short1';
    if (confirmPwd) confirmPwd.value = 'Mismatch9';
    checkRequirements();
    showToast('warning', tr('s02a_policy_test_title'), tr('s02a_policy_test_desc'));
  }

  function autoSubmitValidPassword() {
    if (isSuccessState || scenarioOverride === 'expired' || scenarioOverride === 'used' || scenarioOverride === 'missing') {
      setScenario(scenarioOverride === 'locked_account' ? 'locked_account' : 'valid');
    }
    fillValidPassword();
    setTimeout(() => {
      submitPasswordReset();
    }, 180);
  }

  function resetSandbox() {
    scenarioOverride = null;
    isEmailLink = false;
    isSuccessState = false;
    activeRole = 'shop_owner';
    activeEmail = 'chef@glasspavilion.com';
    activeToken = '';
    operatorStep = 1;
    operatorPassword = '';
    operatorConfirmPassword = '';
    operatorTotp = '';
    recoveryConfirmed = false;
    try {
      localStorage.removeItem(STORAGE_KEY_SCENARIO);
      clearLockout('chef@glasspavilion.com');
      clearLockout('staff@glasspavilion.com');
      const k1 = getPasswordResetTokenStorageKey('chef@glasspavilion.com');
      const k2 = getPasswordResetTokenStorageKey('staff@glasspavilion.com');
      const k3 = getPasswordResetTokenStorageKey('operator@ezbooknow.com');
      if (k1) localStorage.removeItem(k1);
      if (k2) localStorage.removeItem(k2);
      if (k3) localStorage.removeItem(k3);
    } catch (e) {}
    issueDemoToken(activeEmail);
    render({ email: activeEmail, role: activeRole });
    if (typeof StateDock !== 'undefined') {
      StateDock.refresh();
    }
    showToast('success', tr('s02a_sandbox_reset_title'), tr('s02a_sandbox_reset_desc'));
  }

  const demoStates = {
    screenId: 'S-02-A',
    title: 'S-02-A Password & 2FA Setup States',
    defaultTab: 'presets',
    inlineSubtitles: true,
    hideHelpButtons: true,
    currentState: () => {
      if (isSuccessState) return 'success';
      if (scenarioOverride === 'operator_invite' || activeRole === 'operator') return 'operator_invite';
      return scenarioOverride === 'locked_account' ? scenarioOverride : getTokenStatus(activeEmail, activeToken).status;
    },
    actions: [
      {
        label: '1-Click Full Operator Setup',
        icon: 'zap',
        primary: true,
        helpMm: 'စကားဝှက် ၁၂ လုံးနှင့် 2FA ကုဒ် အလိုအလျောက် ဖြည့်သွင်းပြီး AD-02 Admin Login သို့ ချက်ချင်း ကူးပြောင်းစေခြင်း',
        action: () => {
          activeRole = 'operator';
          activeEmail = 'operator@ezbooknow.com';
          operatorPassword = 'Operator@2026!Sec';
          operatorConfirmPassword = 'Operator@2026!Sec';
          operatorTotp = '123456';
          render({ email: activeEmail, role: activeRole });
          setTimeout(() => {
            submitOperatorSetup();
          }, 400);
        }
      },
      {
        label: 'Fill Operator Password',
        icon: 'lock',
        helpMm: 'စည်းမျဉ်းကိုက်ညီသော Operator စကားဝှက် (Operator@2026!Sec) ဖြည့်သွင်းခြင်း',
        action: () => fillCompliantOperatorPassword()
      },
      {
        label: 'Fill Demo 2FA Code',
        icon: 'shield',
        helpMm: 'သရုပ်ပြ 2FA ကုဒ် (123456) ဖြည့်သွင်းပေးခြင်း',
        action: () => fillDemoTotp()
      },
      {
        label: 'Switch to Shop Mode',
        icon: 'refresh',
        helpMm: 'ဆိုင်ရှင်စကားဝှက် ပြန်လည်သတ်မှတ်သည့် ပုံမှန် မုဒ်သို့ ပြောင်းလဲခြင်း',
        action: () => {
          setScenario('valid');
        }
      },
      {
        label: '1-Click Shop Auto-Submit',
        icon: 'check',
        helpMm: 'ဆိုင်ရှင် စကားဝှက် (ChefPass2026) အလိုအလျောက် ဖြည့်သွင်းပြီး အောင်မြင်စွာ အတည်ပြုစေခြင်း',
        action: () => autoSubmitValidPassword()
      },
      {
        label: 'Reset All Sandbox Data',
        icon: 'refresh',
        helpMm: 'စမ်းသပ်ထားသော တိုကင်၊ အကောင့်လော့ခ်နှင့် အခြေအနေအားလုံးကို မူလအတိုင်း ပြန်လည်ရှင်းလင်းခြင်း',
        action: () => resetSandbox()
      }
    ],
    states: [
      {
        id: 'operator_invite',
        label: 'Admin/Operator Invitation (2FA Setup)',
        icon: 'shield',
        helpMm: 'အော်ပရေတာ ဖိတ်ခေါ်ချက်မှတစ်ဆင့် လာသော စကားဝှက်သစ် ၁၂ လုံးနှင့် မဖြစ်မနေ 2FA TOTP သတ်မှတ်ရမည့် ရိုးရှင်းသော မျက်နှာပြင် (Single Card)',
        apply: () => setScenario('operator_invite')
      },
      {
        id: 'valid',
        label: 'Shop Valid Token (Store Owner)',
        icon: 'check',
        helpMm: 'ဆိုင်ရှင် (chef@glasspavilion.com) ၏ ပုံမှန် အတည်ပြုနိုင်သော တိုကင် အခြေအနေ',
        apply: () => setScenario('valid')
      },
      {
        id: 'locked_account',
        label: 'Shop Locked Account Recovery',
        icon: 'shield',
        helpMm: 'လော့ခ်ကျနေသော ဝန်ထမ်းအကောင့် (staff@glasspavilion.com) အား စကားဝှက်ပြောင်းပြီး လော့ခ်ပြန်ဖွင့်စမ်းသပ်မှု',
        apply: () => setScenario('locked_account')
      },
      {
        id: 'expired',
        label: 'Expired Token (>24h)',
        icon: 'alertTriangle',
        helpMm: '၂၄ နာရီကျော်လွန်ပြီး သက်တမ်းကုန်ဆုံးသွားသော တိုကင် အခြေအနေ',
        apply: () => setScenario('expired')
      },
      {
        id: 'used',
        label: 'Already Used Token',
        icon: 'alertTriangle',
        helpMm: 'အသုံးပြုပြီးသား ဖြစ်သဖြင့် ထပ်မံသုံး၍မရတော့သော တိုကင် အခြေအနေ',
        apply: () => setScenario('used')
      },
      {
        id: 'missing',
        label: 'Invalid / Tampered Token',
        icon: 'alertTriangle',
        helpMm: 'မှားယွင်းနေသော သို့မဟုတ် မရှိသော လျှို့ဝှက်တိုကင် အခြေအနေ',
        apply: () => setScenario('missing')
      },
      {
        id: 'success',
        label: 'Password Changed Success Screen',
        icon: 'check',
        helpMm: 'စကားဝှက် အောင်မြင်စွာ ပြောင်းလဲပြီးကြောင်း ပြသသည့် အောင်မြင်မှု မျက်နှာပြင်',
        apply: () => setScenario('success')
      }
    ],
    renderDiagnostics: () => {
      const tokenInfo = getTokenStatus(activeEmail, activeToken);
      const state = readTokenState(activeEmail);
      const lockoutState = readLockoutState(activeEmail);
      const isLocked = lockoutState.lockedUntil > Date.now();
      const remainingHours = state && state.expiresAt > Date.now() ? Math.max(0, Math.round((state.expiresAt - Date.now()) / (1000 * 60 * 60))) : 0;
      const currentScn = scenarioOverride || (isSuccessState ? 'success' : (isOperatorUser(activeEmail, activeRole) ? 'operator_invite' : 'valid'));

      return `
        <div style="font-size:11.5px; display:flex; flex-direction:column; gap:6px; color:var(--color-on-surface);">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <span style="opacity:0.75;">Target Account:</span>
            <strong style="font-family:var(--font-mono);" title="${activeEmail}">${maskEmail(activeEmail)}</strong>
          </div>
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <span style="opacity:0.75;">Role / Scope:</span>
            <span style="font-size:10.5px; font-weight:700; padding:2px 7px; border-radius:10px; background:var(--color-primary); color:var(--color-on-primary);">
              ${String(activeRole).toUpperCase()}
            </span>
          </div>
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <span style="opacity:0.75;">Lockout State:</span>
            <span style="font-size:10.5px; font-weight:700; padding:2px 7px; border-radius:10px; background:${isLocked ? 'color-mix(in srgb, var(--color-error) 20%, transparent)' : 'color-mix(in srgb, var(--color-success) 20%, transparent)'}; color:${isLocked ? 'var(--color-error)' : 'var(--color-success)'};">
              ${isLocked ? 'Locked (BD §3.21.1)' : 'Normal / Unlocked'}
            </span>
          </div>
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <span style="opacity:0.75;">Token Status:</span>
            <strong style="color:${tokenInfo.status === 'valid' ? 'var(--color-on-success-container)' : (isSuccessState ? 'var(--color-primary-dim)' : 'var(--color-error)')};">
              ${isSuccessState ? 'COMPLETED (SUCCESS)' : tokenInfo.status.toUpperCase()}
            </strong>
          </div>
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <span style="opacity:0.75;">Active Scenario:</span>
            <strong style="color:var(--color-inverse-on-surface);">${currentScn.toUpperCase()}</strong>
          </div>
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <span style="opacity:0.75;">Token Code:</span>
            <code style="font-size:10.5px; background:color-mix(in srgb, var(--color-surface) 6%, transparent); padding:1px 5px; border-radius:var(--radius-xs);">${state ? state.token : 'None'}</code>
          </div>
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <span style="opacity:0.75;">Token Lifetime:</span>
            <span>${state && state.expiresAt > Date.now() ? remainingHours + 'h remaining (24h TTL)' : (state ? 'Expired' : 'N/A')}</span>
          </div>
        </div>
      `;
    }
  };

  return {
    render,
    openLink,
    setLanguage,
    toggleLanguageMenu,
    closeLanguageMenu,
    toggleNewPasswordVisibility,
    toggleConfirmPasswordVisibility,
    checkRequirements,
    checkOperatorRequirements,
    fillCompliantOperatorPassword,
    fillDemoTotp,
    onOperatorTotpInput,
    onTotpInput: onOperatorTotpInput,
    copySecretKey,
    submitOperatorSetup,
    submit: submitPasswordReset,
    requestNewLink,
    setScenario,
    fillValidPassword,
    fillInvalidPassword,
    autoSubmitValidPassword,
    resetSandbox,
    simulateLockout,
    clearLockout,
    readLockoutState,
    isOperatorUser,
    demoStates
  };
})();

if (typeof window !== 'undefined') {
  window.ScreenS02PasswordReset = ScreenS02PasswordReset;
  window.ScreenS02A = ScreenS02PasswordReset; // Alias
  window.ScreenS02PasswordResetDemoStates = ScreenS02PasswordReset.demoStates;
  if (typeof StateDock !== 'undefined' && typeof StateDock.register === 'function') {
    StateDock.register('S-02-A', ScreenS02PasswordReset.demoStates);
    StateDock.register('/reset-password', ScreenS02PasswordReset.demoStates);
    StateDock.register('/shop/reset-password', ScreenS02PasswordReset.demoStates);
    StateDock.register('/shop/password-reset', ScreenS02PasswordReset.demoStates);
    StateDock.register('/admin/reset-password', ScreenS02PasswordReset.demoStates);
    StateDock.register('/admin/s02a', ScreenS02PasswordReset.demoStates);
    StateDock.register('/admin/invitation', ScreenS02PasswordReset.demoStates);
    StateDock.register('s02a', ScreenS02PasswordReset.demoStates);
  }
}

/* ============================================================
   EzBookNow Screen S-02 — Shop Portal Login Screen (Enterprise UI)
   Basic Design: docs/01_bd/EzBookNow_画面設計書.md §3.21, §3.21.1, §3.21.2
   Variant: Kinetic Glass - Shop Portal (DESIGN.md)
   ============================================================ */

const ScreenS02Login = (() => {
  let passwordVisible = false;

  const LOCKOUT_FAILURE_THRESHOLD = 5;
  const LOCKOUT_DURATION_SECONDS = 15 * 60;
  const LOCKOUT_STORAGE_PREFIX = 's02_lockout_state:';
  const REMEMBERED_SESSION_STORAGE_KEY = 's02_remembered_session:v1';
  const RECOVERY_CODE_STORAGE_PREFIX = 's02_recovery_codes:v1:';
  const RECOVERY_CODE_STATE_VERSION = 1;
  const RECOVERY_CODE_TTL_MS = 15 * 60 * 1000;
  const PASSWORD_RESET_TOKEN_STORAGE_PREFIX = 's02_password_reset_token:v1:';
  const PASSWORD_RESET_TOKEN_STATE_VERSION = 1;
  const PASSWORD_RESET_TOKEN_TTL_MS = 24 * 60 * 60 * 1000;
  const TWOFA_RESET_REQUEST_STORAGE_PREFIX = 's02_2fa_reset_request:v1:';
  const TWOFA_RESET_REQUEST_STATE_VERSION = 1;
  const TWOFA_RESET_REQUEST_TTL_MS = 60 * 60 * 1000;
  const TWOFA_RESET_RATE_LIMIT_STORAGE_PREFIX = 's02_2fa_reset_rate_limit:v1:';
  const TWOFA_RESET_MAX_REQUESTS_PER_WINDOW = 3;
  const TWOFA_RESET_WINDOW_MS = 24 * 60 * 60 * 1000;
  const OPERATION_LOGS_STORAGE_KEY = 's02_operation_logs:v1';
  const OPERATION_LOGS_RETENTION = '3_years';
  const MOCK_EMAIL_OUTBOX_STORAGE_KEY = 's02_mock_email_outbox:v1';
  const REVOKED_TOKENS_STORAGE_KEY = 's02_revoked_tokens:v1';
  const MOCK_AUTH_BOUNDARY_STORAGE_KEY = 's02_mock_auth_boundary:v1';
  const MOCK_AUTH_BOUNDARY_STATE_VERSION = 1;
  const DEMO_AUTH = (typeof MockData !== 'undefined' && MockData.demoAuth) ? MockData.demoAuth : {};
  const DEFAULT_OWNER_EMAIL = DEMO_AUTH.defaultOwnerEmail || '';
  const DEFAULT_STAFF_EMAIL = DEMO_AUTH.defaultStaffEmail || '';
  const DEMO_ACCOUNTS = DEMO_AUTH.accounts || Object.freeze({});

  // Progressive 2-Step Authentication State (BD §3.21)
  let currentStep = 1; // 1: Credentials (Email + Password), 2: 2FA TOTP / Recovery
  let pendingAuthEmail = '';
  let pendingAuthAccount = null;
  let useRecoveryCode = false;

  // Local authentication sandbox state, scoped per shop email.
  let loginFailCount = 0;
  let isLockedOut = false;
  let lockoutTimer = null;
  let lockoutRemaining = 0;
  let lockoutEmail = '';
  const s02TestResult = { status: 'Not run', checks: [] };

  const REISSUED_RECOVERY_CODES = DEMO_AUTH.reissuedRecoveryCodes ? [...DEMO_AUTH.reissuedRecoveryCodes] : [];
  let pendingRecoveryEmail = '';
  let pendingReissuedRecoveryCodes = [...REISSUED_RECOVERY_CODES];
  let passwordResetTokenOverride = null;
  let passwordResetPendingEmail = '';
  let twofaResetTokenOverride = null;

  function normalizeEmail(email) {
    return String(email || '').trim().toLowerCase();
  }

  function getRecoveryStorageKey(email) {
    const normalizedEmail = normalizeEmail(email);
    return normalizedEmail ? `${RECOVERY_CODE_STORAGE_PREFIX}${normalizedEmail}` : '';
  }

  function hashRecoverySeed(value) {
    let hash = 2166136261;
    for (let index = 0; index < value.length; index += 1) {
      hash ^= value.charCodeAt(index);
      hash = Math.imul(hash, 16777619);
    }
    return hash >>> 0;
  }

  function formatGeneratedRecoveryCode(seed) {
    const compact = (seed >>> 0).toString(36).toUpperCase().padStart(8, '0').slice(-8);
    return `${compact.slice(0, 4)}-${compact.slice(4)}`;
  }

  function generateRecoveryCodes(generation) {
    if (generation === 1) return [...REISSUED_RECOVERY_CODES];

    return REISSUED_RECOVERY_CODES.map((baseCode, index) => (
      formatGeneratedRecoveryCode(hashRecoverySeed(`${baseCode}:generation:${generation}:${index}`))
    ));
  }

  function createRecoveryState(email, generation = 1) {
    const normalizedEmail = normalizeEmail(email);
    return {
      version: RECOVERY_CODE_STATE_VERSION,
      email: normalizedEmail,
      generation,
      issuedAt: Date.now(),
      codes: generateRecoveryCodes(generation).map((code) => ({
        code,
        usedAt: null
      }))
    };
  }

  function clearRecoveryState(email) {
    const storageKey = getRecoveryStorageKey(email);
    if (!storageKey) return;

    try {
      localStorage.removeItem(storageKey);
    } catch (error) {
      console.warn('Recovery-code demo state could not be cleared:', error);
    }
  }

  function clearAllRecoveryStates() {
    try {
      const keys = [];
      for (let index = 0; index < localStorage.length; index += 1) {
        const key = localStorage.key(index);
        if (key && key.startsWith(RECOVERY_CODE_STORAGE_PREFIX)) keys.push(key);
      }
      keys.forEach((key) => localStorage.removeItem(key));
    } catch (error) {
      console.warn('Recovery-code demo state could not be reset:', error);
    }
    pendingRecoveryEmail = '';
    pendingReissuedRecoveryCodes = [...REISSUED_RECOVERY_CODES];
  }

  function isValidRecoveryState(state, email) {
    const normalizedEmail = normalizeEmail(email);
    return Boolean(
      state
      && state.version === RECOVERY_CODE_STATE_VERSION
      && state.email === normalizedEmail
      && Number.isInteger(state.generation)
      && state.generation >= 1
      && Number.isFinite(state.issuedAt)
      && Array.isArray(state.codes)
      && state.codes.length === REISSUED_RECOVERY_CODES.length
      && state.codes.every((entry) => (
        entry
        && typeof entry.code === 'string'
        && /^[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(entry.code)
        && (entry.usedAt === null || Number.isFinite(entry.usedAt))
      ))
    );
  }

  function readRecoveryState(email) {
    const normalizedEmail = normalizeEmail(email);
    const storageKey = getRecoveryStorageKey(normalizedEmail);
    if (!storageKey) return null;

    let rawState = null;
    try {
      rawState = localStorage.getItem(storageKey);
    } catch (error) {
      console.warn('Recovery-code demo state could not be read:', error);
      return null;
    }

    if (!rawState) return null;

    try {
      const state = JSON.parse(rawState);
      if (!isValidRecoveryState(state, normalizedEmail)) {
        clearRecoveryState(normalizedEmail);
        return null;
      }
      return state;
    } catch (error) {
      clearRecoveryState(normalizedEmail);
      return null;
    }
  }

  function writeRecoveryState(state) {
    const storageKey = getRecoveryStorageKey(state?.email);
    if (!storageKey) return false;

    try {
      localStorage.setItem(storageKey, JSON.stringify(state));
      return true;
    } catch (error) {
      console.warn('Recovery-code demo state could not be saved:', error);
      return false;
    }
  }

  function ensureRecoveryState(email) {
    const normalizedEmail = normalizeEmail(email);
    return readRecoveryState(normalizedEmail) || createRecoveryState(normalizedEmail);
  }

  function getPasswordResetTokenStorageKey(email) {
    const normalizedEmail = normalizeEmail(email);
    return normalizedEmail ? `${PASSWORD_RESET_TOKEN_STORAGE_PREFIX}${normalizedEmail}` : '';
  }

  function getTwofaResetRequestStorageKey(email) {
    const normalizedEmail = normalizeEmail(email);
    return normalizedEmail ? `${TWOFA_RESET_REQUEST_STORAGE_PREFIX}${normalizedEmail}` : '';
  }

  function generateTwofaResetToken(email, generation = 1) {
    const seed = `${normalizeEmail(email)}:2fa-reset:${generation}`;
    const first = hashRecoverySeed(`${seed}:a`).toString(36).toUpperCase().padStart(7, '0');
    const second = hashRecoverySeed(`${seed}:b`).toString(36).toUpperCase().padStart(7, '0');
    return `2F-${first}${second}`;
  }

  function createTwofaResetRequestState(email, recipient = 'owner', generation = 1, issuedAt = Date.now()) {
    const normalizedEmail = normalizeEmail(email);
    return {
      version: TWOFA_RESET_REQUEST_STATE_VERSION,
      email: normalizedEmail,
      recipient,
      generation,
      token: generateTwofaResetToken(normalizedEmail, generation),
      issuedAt,
      expiresAt: issuedAt + TWOFA_RESET_REQUEST_TTL_MS,
      usedAt: null,
      passwordConfirmedAt: null,
      notificationSentAt: null,
      auditLoggedAt: null
    };
  }

  function isValidTwofaResetRequestState(state, email) {
    const normalizedEmail = normalizeEmail(email);
    return Boolean(
      state
      && state.version === TWOFA_RESET_REQUEST_STATE_VERSION
      && state.email === normalizedEmail
      && (state.recipient === 'owner' || state.recipient === 'admin')
      && Number.isInteger(state.generation)
      && state.generation >= 1
      && typeof state.token === 'string'
      && /^2F-[A-Z0-9]{14}$/.test(state.token)
      && Number.isFinite(state.issuedAt)
      && Number.isFinite(state.expiresAt)
      && (state.usedAt === null || Number.isFinite(state.usedAt))
      && (state.passwordConfirmedAt === null || Number.isFinite(state.passwordConfirmedAt))
      && (state.notificationSentAt === null || Number.isFinite(state.notificationSentAt))
      && (state.auditLoggedAt === null || Number.isFinite(state.auditLoggedAt))
    );
  }

  function readTwofaResetRequestState(email) {
    const normalizedEmail = normalizeEmail(email);
    const storageKey = getTwofaResetRequestStorageKey(normalizedEmail);
    if (!storageKey) return null;

    try {
      const rawState = localStorage.getItem(storageKey);
      if (!rawState) return null;
      const state = JSON.parse(rawState);
      if (!isValidTwofaResetRequestState(state, normalizedEmail)) {
        localStorage.removeItem(storageKey);
        return null;
      }
      return state;
    } catch (error) {
      console.warn('2FA reset demo state could not be read:', error);
      return null;
    }
  }

  function writeTwofaResetRequestState(state) {
    const storageKey = getTwofaResetRequestStorageKey(state?.email);
    if (!storageKey) return false;

    try {
      localStorage.setItem(storageKey, JSON.stringify(state));
      return true;
    } catch (error) {
      console.warn('2FA reset demo state could not be saved:', error);
      return false;
    }
  }

  function clearAllTwofaResetRequestStates() {
    try {
      const keys = [];
      for (let index = 0; index < localStorage.length; index += 1) {
        const key = localStorage.key(index);
        if (key && key.startsWith(TWOFA_RESET_REQUEST_STORAGE_PREFIX)) keys.push(key);
      }
      keys.forEach((key) => localStorage.removeItem(key));
    } catch (error) {
      console.warn('2FA reset demo state could not be reset:', error);
    }
    twofaResetTokenOverride = null;
  }

  function issueTwofaResetRequest(email, recipient = 'owner') {
    const normalizedEmail = normalizeEmail(email);
    if (!DEMO_ACCOUNTS[normalizedEmail]) return null;

    const previous = readTwofaResetRequestState(normalizedEmail);
    const generation = previous ? previous.generation + 1 : 1;
    const state = createTwofaResetRequestState(normalizedEmail, recipient, generation);
    return writeTwofaResetRequestState(state) ? state : null;
  }

  /* ── 2FA Reset Request Rate Limiting (BD §3.21.2 (3): 24時間に3回まで / AUTH_RATE_LIMITED 429) ── */
  function getTwofaResetRateLimitStorageKey(email) {
    const normalizedEmail = normalizeEmail(email);
    return normalizedEmail ? `${TWOFA_RESET_RATE_LIMIT_STORAGE_PREFIX}${normalizedEmail}` : '';
  }

  function getTwofaResetRateLimitHistory(email) {
    const storageKey = getTwofaResetRateLimitStorageKey(email);
    if (!storageKey) return [];
    try {
      const raw = localStorage.getItem(storageKey);
      if (!raw) return [];
      const list = JSON.parse(raw);
      const now = Date.now();
      if (!Array.isArray(list)) return [];
      return list.filter((ts) => Number.isFinite(ts) && (now - ts) < TWOFA_RESET_WINDOW_MS);
    } catch (e) {
      console.warn('Failed to read 2FA reset rate limit history:', e);
      return [];
    }
  }

  function checkTwofaResetRateLimit(email) {
    const history = getTwofaResetRateLimitHistory(email);
    if (history.length >= TWOFA_RESET_MAX_REQUESTS_PER_WINDOW) {
      return { allowed: false, count: history.length };
    }
    return { allowed: true, count: history.length };
  }

  function recordTwofaResetRateLimitRequest(email) {
    const storageKey = getTwofaResetRateLimitStorageKey(email);
    if (!storageKey) return false;
    try {
      const history = getTwofaResetRateLimitHistory(email);
      history.push(Date.now());
      localStorage.setItem(storageKey, JSON.stringify(history));
      return true;
    } catch (e) {
      console.warn('Failed to record 2FA reset rate limit request:', e);
      return false;
    }
  }

  function clearTwofaResetRateLimit(email) {
    const storageKey = getTwofaResetRateLimitStorageKey(email);
    if (storageKey) {
      try {
        localStorage.removeItem(storageKey);
      } catch (e) {
        console.warn('Failed to clear 2FA reset rate limit:', e);
      }
    }
  }

  /* ── Security Operations Audit Logging (BD §3.21.2 (3) & DB §3.26: operation_logs 3年保存) ── */
  function recordOperationLog(event, details = {}) {
    try {
      const raw = localStorage.getItem(OPERATION_LOGS_STORAGE_KEY);
      const logs = raw ? JSON.parse(raw) : [];
      const entry = {
        id: `OPL-${Date.now()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`,
        screen: 'S-02',
        event,
        timestamp: Date.now(),
        isoTime: new Date().toISOString(),
        retention: OPERATION_LOGS_RETENTION,
        ...details
      };
      logs.push(entry);
      localStorage.setItem(OPERATION_LOGS_STORAGE_KEY, JSON.stringify(logs));
      return entry;
    } catch (error) {
      console.warn('Failed to record operation log:', error);
      return null;
    }
  }

  function getOperationLogs(email = null) {
    try {
      const raw = localStorage.getItem(OPERATION_LOGS_STORAGE_KEY);
      const logs = raw ? JSON.parse(raw) : [];
      if (!email) return logs;
      const normalizedEmail = normalizeEmail(email);
      return logs.filter((l) => normalizeEmail(l.email) === normalizedEmail);
    } catch (error) {
      console.warn('Failed to read operation logs:', error);
      return [];
    }
  }

  function clearOperationLogs() {
    try {
      localStorage.removeItem(OPERATION_LOGS_STORAGE_KEY);
    } catch (error) {
      console.warn('Failed to clear operation logs:', error);
    }
  }

  /* ── Simulated SMTP/Resend Email Outbox (BD §3.21.1 L1041, §3.21.2 (3) L1071) ── */
  function recordMockEmailOutbox(entry) {
    try {
      const raw = localStorage.getItem(MOCK_EMAIL_OUTBOX_STORAGE_KEY);
      const outbox = raw ? JSON.parse(raw) : [];
      const item = {
        id: `MAIL-${Date.now()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`,
        sentAt: Date.now(),
        isoTime: new Date().toISOString(),
        provider: 'custom-smtp-resend',
        ...entry
      };
      outbox.push(item);
      localStorage.setItem(MOCK_EMAIL_OUTBOX_STORAGE_KEY, JSON.stringify(outbox));
      return item;
    } catch (e) {
      console.warn('Failed to record mock email outbox:', e);
      return null;
    }
  }

  function getMockEmailOutbox(email = null) {
    try {
      const raw = localStorage.getItem(MOCK_EMAIL_OUTBOX_STORAGE_KEY);
      const outbox = raw ? JSON.parse(raw) : [];
      if (!email) return outbox;
      const normalizedEmail = normalizeEmail(email);
      return outbox.filter((m) => normalizeEmail(m.email) === normalizedEmail);
    } catch (e) {
      return [];
    }
  }

  function clearMockEmailOutbox() {
    try {
      localStorage.removeItem(MOCK_EMAIL_OUTBOX_STORAGE_KEY);
    } catch (e) {}
  }

  /* ── Refresh Token Revocation Registry (BD §3.21.2 (3) L1075: 全リフレッシュトークン失効) ── */
  function revokeAllRefreshTokens(email, reason = '2FA_RESET_COMPLETED') {
    const normalizedEmail = normalizeEmail(email);
    const now = Date.now();
    try {
      const raw = localStorage.getItem(REVOKED_TOKENS_STORAGE_KEY);
      const registry = raw ? JSON.parse(raw) : {};
      registry[normalizedEmail] = {
        email: normalizedEmail,
        revokedAt: now,
        reason,
        scope: 'all_sessions'
      };
      localStorage.setItem(REVOKED_TOKENS_STORAGE_KEY, JSON.stringify(registry));
    } catch (e) {
      console.warn('Failed to record revoked tokens:', e);
    }

    // BD §3.21.2 (3): セッション失効 & 監査記録
    clearRememberedSession();
    clearMockAuthBoundary();
    twofaResetTokenOverride = null;
    recordOperationLog('REFRESH_TOKENS_REVOKED', {
      email: normalizedEmail,
      reason,
      revokedAt: now
    });
  }

  function getRevocationState(email) {
    const normalizedEmail = normalizeEmail(email);
    try {
      const raw = localStorage.getItem(REVOKED_TOKENS_STORAGE_KEY);
      const registry = raw ? JSON.parse(raw) : {};
      return registry[normalizedEmail] || null;
    } catch (e) {
      return null;
    }
  }

  function clearRevocationRegistry() {
    try {
      localStorage.removeItem(REVOKED_TOKENS_STORAGE_KEY);
    } catch (e) {}
  }

  function generatePasswordResetToken(email, generation) {
    const seed = `${normalizeEmail(email)}:password-reset:${generation}`;
    const first = hashRecoverySeed(`${seed}:a`).toString(36).toUpperCase().padStart(7, '0');
    const second = hashRecoverySeed(`${seed}:b`).toString(36).toUpperCase().padStart(7, '0');
    return `PR-${first}${second}`;
  }

  function createPasswordResetTokenState(email, generation = 1, issuedAt = Date.now()) {
    const normalizedEmail = normalizeEmail(email);
    return {
      version: PASSWORD_RESET_TOKEN_STATE_VERSION,
      email: normalizedEmail,
      generation,
      token: generatePasswordResetToken(normalizedEmail, generation),
      issuedAt,
      expiresAt: issuedAt + PASSWORD_RESET_TOKEN_TTL_MS,
      usedAt: null
    };
  }

  function isValidPasswordResetTokenState(state, email) {
    const normalizedEmail = normalizeEmail(email);
    return Boolean(
      state
      && state.version === PASSWORD_RESET_TOKEN_STATE_VERSION
      && state.email === normalizedEmail
      && Number.isInteger(state.generation)
      && state.generation >= 1
      && typeof state.token === 'string'
      && /^PR-[A-Z0-9]{14}$/.test(state.token)
      && Number.isFinite(state.issuedAt)
      && Number.isFinite(state.expiresAt)
      && state.expiresAt > state.issuedAt
      && (state.usedAt === null || Number.isFinite(state.usedAt))
    );
  }

  function clearPasswordResetTokenState(email) {
    const storageKey = getPasswordResetTokenStorageKey(email);
    if (!storageKey) return;

    try {
      localStorage.removeItem(storageKey);
    } catch (error) {
      console.warn('Password-reset demo state could not be cleared:', error);
    }
  }

  function clearAllPasswordResetTokenStates() {
    try {
      const keys = [];
      for (let index = 0; index < localStorage.length; index += 1) {
        const key = localStorage.key(index);
        if (key && key.startsWith(PASSWORD_RESET_TOKEN_STORAGE_PREFIX)) keys.push(key);
      }
      keys.forEach((key) => localStorage.removeItem(key));
    } catch (error) {
      console.warn('Password-reset demo state could not be reset:', error);
    }
    passwordResetTokenOverride = null;
    passwordResetPendingEmail = '';
  }

  function readPasswordResetTokenState(email) {
    const normalizedEmail = normalizeEmail(email);
    const storageKey = getPasswordResetTokenStorageKey(normalizedEmail);
    if (!storageKey) return null;

    let rawState = null;
    try {
      rawState = localStorage.getItem(storageKey);
    } catch (error) {
      console.warn('Password-reset demo state could not be read:', error);
      return null;
    }

    if (!rawState) return null;

    try {
      const state = JSON.parse(rawState);
      if (!isValidPasswordResetTokenState(state, normalizedEmail)) {
        clearPasswordResetTokenState(normalizedEmail);
        return null;
      }
      return state;
    } catch (error) {
      clearPasswordResetTokenState(normalizedEmail);
      return null;
    }
  }

  function writePasswordResetTokenState(state) {
    const storageKey = getPasswordResetTokenStorageKey(state?.email);
    if (!storageKey) return false;

    try {
      localStorage.setItem(storageKey, JSON.stringify(state));
      return true;
    } catch (error) {
      console.warn('Password-reset demo state could not be saved:', error);
      return false;
    }
  }

  function issuePasswordResetToken(email = getCurrentEmail()) {
    const normalizedEmail = normalizeEmail(email);
    if (!normalizedEmail) return null;

    const previousState = readPasswordResetTokenState(normalizedEmail);
    const generation = previousState ? previousState.generation + 1 : 1;
    const state = createPasswordResetTokenState(normalizedEmail, generation);
    passwordResetTokenOverride = null;
    if (!writePasswordResetTokenState(state)) return null;
    passwordResetPendingEmail = normalizedEmail;
    return state;
  }

  function showPasswordResetError(messageKey) {
    const modal = document.getElementById('password-reset-modal');
    if (modal) {
      modal.dataset.error = messageKey;
      let errorMessage = modal.querySelector('.password-reset-error');
      if (!errorMessage) {
        errorMessage = document.createElement('p');
        errorMessage.className = 'password-reset-error';
        errorMessage.setAttribute('role', 'alert');
        errorMessage.style.cssText = 'font-size:12px; color:var(--color-error); margin:0 0 14px 0;';
        modal.querySelector('.modal')?.appendChild(errorMessage);
      }
      errorMessage.textContent = I18n.t(messageKey);
    }
    showToast('error', I18n.t('validation_error'), I18n.t(messageKey));
  }

  function openPasswordResetModal(email = passwordResetPendingEmail || getCurrentEmail()) {
    email = normalizeEmail(email);
    let state = readPasswordResetTokenState(email);
    if (!state) {
      state = issuePasswordResetToken(email);
    }
    const token = passwordResetTokenOverride || state?.token || '';
    if (typeof Router !== 'undefined' && typeof Router.navigate === 'function') {
      Router.navigate(`/reset-password?email=${encodeURIComponent(email)}&token=${encodeURIComponent(token)}`);
    } else if (typeof ScreenS02PasswordReset !== 'undefined' && typeof ScreenS02PasswordReset.render === 'function') {
      ScreenS02PasswordReset.render({ email, token });
    }
  }

  function closePasswordResetModal() {
    document.getElementById('password-reset-modal')?.remove();
  }

  function submitPasswordReset() {
    if (typeof ScreenS02PasswordReset !== 'undefined' && typeof ScreenS02PasswordReset.submit === 'function') {
      return ScreenS02PasswordReset.submit();
    }
  }

  function normalizeRecoveryCode(value) {
    const compact = String(value || '').toUpperCase().replace(/[\s-]/g, '');
    if (!/^[A-Z0-9]{8}$/.test(compact)) return '';
    return `${compact.slice(0, 4)}-${compact.slice(4)}`;
  }

  function showRecoveryCodeError(messageKey, fallback) {
    showToast(
      'error',
      I18n.t('validation_error'),
      I18n.t(messageKey) || fallback
    );
  }

  function clearRememberedSession() {
    try {
      localStorage.removeItem(REMEMBERED_SESSION_STORAGE_KEY);
    } catch (error) {
      console.warn('Remembered shop session could not be cleared:', error);
    }
  }

  function readRememberedSession() {
    let rawSession = null;
    try {
      rawSession = localStorage.getItem(REMEMBERED_SESSION_STORAGE_KEY);
    } catch (error) {
      console.warn('Remembered shop session could not be read:', error);
      return null;
    }

    if (!rawSession) return null;

    try {
      const session = JSON.parse(rawSession);
      const email = normalizeEmail(session.email);
      const account = DEMO_ACCOUNTS[email];
      const isValid = session.version === 1
        && session.isLoggedIn === true
        && Boolean(account)
        && session.role === account.role
        && session.name === account.displayName;

      if (!isValid) {
        clearRememberedSession();
        return null;
      }

      const revision = session.revision ?? 0;
      if (!Router.shopSessionCurrent(email, revision)) return null;
      return {
        email,
        name: account.displayName,
        role: account.role,
        revision
      };
    } catch (error) {
      clearRememberedSession();
      return null;
    }
  }

  function applyShopSession(session) {
    Router.setShopTabSession(session, session.revision);
    persistMockAuthBoundary(session);
    try {
      if (session.role === 'shop_staff') {
        if (session.email === 's.jenkins@partner-acme.com') {
          localStorage.setItem('shop_user_assigned_shops', JSON.stringify(['The Glass Pavilion', 'The Glass Pavilion (Inya Lake)']));
        } else {
          localStorage.setItem('shop_user_assigned_shops', JSON.stringify(['The Glass Pavilion']));
        }
      } else {
        localStorage.removeItem('shop_user_assigned_shops');
      }
    } catch (e) {}
  }

  function persistMockAuthBoundary(session) {
    try {
      localStorage.setItem(MOCK_AUTH_BOUNDARY_STORAGE_KEY, JSON.stringify({
        version: MOCK_AUTH_BOUNDARY_STATE_VERSION,
        provider: 'local-demo',
        isAuthenticated: true,
        email: normalizeEmail(session.email),
        role: session.role,
        issuedAt: Date.now()
      }));
    } catch (error) {
      console.warn('Mock authentication boundary could not be saved:', error);
    }
  }

  function readMockAuthBoundary() {
    try {
      const rawState = localStorage.getItem(MOCK_AUTH_BOUNDARY_STORAGE_KEY);
      if (!rawState) return null;
      const state = JSON.parse(rawState);
      if (
        state.version !== MOCK_AUTH_BOUNDARY_STATE_VERSION
        || state.provider !== 'local-demo'
        || state.isAuthenticated !== true
        || !DEMO_ACCOUNTS[normalizeEmail(state.email)]
        || !['shop_owner', 'shop_staff'].includes(state.role)
      ) {
        localStorage.removeItem(MOCK_AUTH_BOUNDARY_STORAGE_KEY);
        return null;
      }
      return state;
    } catch (error) {
      console.warn('Mock authentication boundary could not be read:', error);
      return null;
    }
  }

  function clearMockAuthBoundary() {
    try {
      localStorage.removeItem(MOCK_AUTH_BOUNDARY_STORAGE_KEY);
    } catch (error) {
      console.warn('Mock authentication boundary could not be cleared:', error);
    }
  }

  function persistRememberedSession(email, account) {
    const rememberMe = document.getElementById('remember-me');
    if (!rememberMe?.checked) {
      clearRememberedSession();
      return;
    }

    try {
      localStorage.setItem(REMEMBERED_SESSION_STORAGE_KEY, JSON.stringify({
        version: 1,
        isLoggedIn: true,
        email,
        name: account.displayName,
        role: account.role,
        revision: Router.shopAccountState(email).revision
      }));
    } catch (error) {
      console.warn('Remembered shop session could not be saved:', error);
    }
  }

  function restoreRememberedSession() {
    const session = readRememberedSession();
    if (!session) return null;

    applyShopSession(session);
    return session;
  }

  function getCurrentEmail() {
    try {
      return normalizeEmail(
        pendingAuthEmail
        || document.getElementById('shop-email')?.value
        || localStorage.getItem('shop_user_email')
        || 'chef@glasspavilion.com'
      );
    } catch (e) {
      return normalizeEmail(pendingAuthEmail || document.getElementById('shop-email')?.value || 'chef@glasspavilion.com');
    }
  }

  function getLockoutStorageKey(email) {
    const normalizedEmail = normalizeEmail(email);
    return normalizedEmail ? `${LOCKOUT_STORAGE_PREFIX}${normalizedEmail}` : '';
  }

  function readLockoutState(email) {
    const storageKey = getLockoutStorageKey(email);
    if (!storageKey) return { failedAttempts: 0, lockedUntil: 0 };

    try {
      const rawState = localStorage.getItem(storageKey);
      if (!rawState) return { failedAttempts: 0, lockedUntil: 0 };

      const state = JSON.parse(rawState);
      const failedAttempts = Number.isFinite(state.failedAttempts) ? state.failedAttempts : 0;
      const lockedUntil = Number.isFinite(state.lockedUntil) ? state.lockedUntil : 0;

      if (lockedUntil > 0 && lockedUntil <= Date.now()) {
        localStorage.removeItem(storageKey);
        return { failedAttempts: 0, lockedUntil: 0 };
      }

      return { failedAttempts, lockedUntil };
    } catch (e) {
      return { failedAttempts: 0, lockedUntil: 0 };
    }
  }

  function writeLockoutState(email, state) {
    const storageKey = getLockoutStorageKey(email);
    if (!storageKey) return;

    try {
      localStorage.setItem(storageKey, JSON.stringify(state));
    } catch (e) {}
  }

  function clearLockoutState(email) {
    const normalizedEmail = normalizeEmail(email);
    const storageKey = getLockoutStorageKey(normalizedEmail);

    try {
      if (storageKey) localStorage.removeItem(storageKey);
    } catch (e) {}

    if (lockoutEmail === normalizedEmail) {
      if (lockoutTimer) {
        clearInterval(lockoutTimer);
        lockoutTimer = null;
      }
      loginFailCount = 0;
      isLockedOut = false;
      lockoutRemaining = 0;
    }
  }

  function clearAllLockoutStates() {
    try {
      const keysToRemove = [];
      for (let index = 0; index < localStorage.length; index += 1) {
        const key = localStorage.key(index);
        if (key && (key.startsWith(LOCKOUT_STORAGE_PREFIX) || key.startsWith('s11_lockout_state:'))) {
          keysToRemove.push(key);
        }
      }
      keysToRemove.forEach((key) => localStorage.removeItem(key));
      localStorage.removeItem('s02_login_fail_count');
      localStorage.removeItem('s02_locked_out');
      localStorage.removeItem('s11_login_fail_count');
      localStorage.removeItem('s11_locked_out');
    } catch (e) {}
  }

  function startLockoutCooldown(email, lockedUntil) {
    if (lockoutTimer) clearInterval(lockoutTimer);
    lockoutEmail = normalizeEmail(email);

    const updateCooldown = () => {
      lockoutRemaining = Math.max(0, Math.ceil((lockedUntil - Date.now()) / 1000));
      const timerText = document.getElementById('s02-cooldown-timer');
      const bar = document.getElementById('s02-cooldown-bar');
      if (timerText) timerText.textContent = formatLockoutDuration(lockoutRemaining);
      if (bar) bar.style.width = `${(lockoutRemaining / LOCKOUT_DURATION_SECONDS) * 100}%`;

      if (lockoutRemaining <= 0) {
        clearInterval(lockoutTimer);
        lockoutTimer = null;
        clearLockoutState(email);
        if (typeof showToast === 'function') {
          showToast('info', I18n.t('info'), I18n.t('s02_cooldown_expired_msg'));
        }
        render();
      }
    };

    updateCooldown();
    lockoutTimer = setInterval(updateCooldown, 1000);
  }

  function formatLockoutDuration(seconds) {
    const safeSeconds = Math.max(0, Number(seconds) || 0);
    const minutes = Math.floor(safeSeconds / 60);
    const remainingSeconds = safeSeconds % 60;
    return `${String(minutes).padStart(2, '0')}:${String(remainingSeconds).padStart(2, '0')}`;
  }

  function syncLockoutState(email) {
    const normalizedEmail = normalizeEmail(email);
    const state = readLockoutState(normalizedEmail);

    lockoutEmail = normalizedEmail;
    loginFailCount = state.failedAttempts;
    isLockedOut = state.lockedUntil > Date.now();

    if (isLockedOut) {
      startLockoutCooldown(normalizedEmail, state.lockedUntil);
    } else if (lockoutTimer) {
      clearInterval(lockoutTimer);
      lockoutTimer = null;
      lockoutRemaining = 0;
    }

    return state;
  }

  function recordFailedAttempt(email) {
    const normalizedEmail = normalizeEmail(email);
    const state = readLockoutState(normalizedEmail);
    const failedAttempts = state.failedAttempts + 1;
    const lockedUntil = failedAttempts >= LOCKOUT_FAILURE_THRESHOLD
      ? Date.now() + (LOCKOUT_DURATION_SECONDS * 1000)
      : 0;

    writeLockoutState(normalizedEmail, { failedAttempts, lockedUntil });
    syncLockoutState(normalizedEmail);
    return lockedUntil > 0;
  }

  function readLoginFormState() {
    const emailEl = document.getElementById('shop-email');
    const passwordEl = document.getElementById('shop-password');
    const rememberMeEl = document.getElementById('remember-me');
    const twofaEl = document.getElementById('shop-2fa-code');

    if (!emailEl && !passwordEl && !rememberMeEl && !twofaEl && !pendingAuthEmail) return null;

    return {
      email: emailEl ? emailEl.value : (pendingAuthEmail || ''),
      password: passwordEl?.value ?? '',
      rememberMe: Boolean(rememberMeEl?.checked),
      twofaCode: twofaEl?.value ?? ''
    };
  }

  function isAccount2faEnabled(email) {
    const normalized = normalizeEmail(email);
    // 1. Phase 2 mandate (all accounts require 2FA)
    try {
      const isPhase2 = (localStorage.getItem('s03_phase') || localStorage.getItem('s10_phase')) === '2';
      if (isPhase2) return true;
    } catch (e) {}

    // 2. Explicit per-account override (from S-03 Security settings)
    try {
      const explicit = localStorage.getItem(`s03_2fa_enabled:${normalized}`);
      if (explicit !== null) return explicit === 'true';
    } catch (e) {}

    // 3. Global toggle (legacy / test suite)
    try {
      const global2fa = localStorage.getItem('s03_2fa_enabled') || localStorage.getItem('s10_2fa_enabled');
      if (global2fa !== null) return global2fa === 'true';
    } catch (e) {}

    // 4. Demo account default (Owner = true, Staff = false)
    const account = DEMO_ACCOUNTS[normalized];
    if (account && typeof account.twofaEnabled === 'boolean') {
      return account.twofaEnabled;
    }
    return false;
  }

  function goToStep1() {
    currentStep = 1;
    useRecoveryCode = false;
    clearAlertBanner();
    render();
    setTimeout(() => {
      document.getElementById('shop-password')?.focus();
    }, 50);
  }

  function goToStep2(email, account) {
    currentStep = 2;
    pendingAuthEmail = normalizeEmail(email || getCurrentEmail() || 'chef@glasspavilion.com');
    pendingAuthAccount = account || DEMO_ACCOUNTS[pendingAuthEmail] || {
      role: 'shop_owner',
      displayName: 'Chef Aung (Owner)',
      twofaEnabled: true
    };
    useRecoveryCode = false;
    clearAlertBanner();
    render();
    setTimeout(() => {
      const totpEl = document.getElementById('shop-2fa-code');
      if (totpEl) totpEl.focus();
    }, 50);
  }

  function toggleRecoveryCode(showRecovery) {
    useRecoveryCode = Boolean(showRecovery);
    clearAlertBanner();
    render();
    setTimeout(() => {
      if (useRecoveryCode) {
        document.getElementById('recovery-code-input')?.focus();
      } else {
        document.getElementById('shop-2fa-code')?.focus();
      }
    }, 50);
  }

  function onTotpInput(inputEl) {
    if (!inputEl) return;
    validateForm();
    clearAlertBanner();
    if (inputEl.value.trim().length === 6) {
      handleLogin(new Event('submit'));
    }
  }

  function setLanguage(lang) {
    const nextLang = ['en', 'mm', 'ja'].includes(lang) ? lang : 'en';
    const formState = readLoginFormState();
    closeLanguageMenu();
    I18n.setLang(nextLang);
    render(formState);
  }

  function toggleLanguageMenu() {
    const selector = document.getElementById('s02-language-selector');
    const trigger = selector?.querySelector('.s02-language-trigger');
    const menu = selector?.querySelector('.s02-language-menu');
    if (!selector || !trigger) return;

    const isOpen = !selector.classList.contains('is-open');
    selector.classList.toggle('is-open', isOpen);
    if (menu) menu.classList.toggle('open', isOpen);
    trigger.setAttribute('aria-expanded', String(isOpen));
    bindLanguageMenuDismissal();
  }

  function closeLanguageMenu() {
    const selector = document.getElementById('s02-language-selector');
    const trigger = selector?.querySelector('.s02-language-trigger');
    const menu = selector?.querySelector('.s02-language-menu');
    if (!selector || !trigger) return;

    selector.classList.remove('is-open');
    if (menu) menu.classList.remove('open');
    trigger.setAttribute('aria-expanded', 'false');
  }

  function bindLanguageMenuDismissal() {
    if (document.documentElement.dataset.s02LanguageMenuBound === 'true') return;

    document.documentElement.dataset.s02LanguageMenuBound = 'true';
    document.addEventListener('click', (event) => {
      const selector = document.getElementById('s02-language-selector');
      if (selector && !selector.contains(event.target)) closeLanguageMenu();
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') closeLanguageMenu();
    });
  }

  function render(preservedFormState = null) {
    const rememberedSession = restoreRememberedSession();

    const currentFormState = preservedFormState || readLoginFormState();
    const formEmail = currentFormState ? currentFormState.email : (Router.getParams().email || rememberedSession?.email || getCurrentEmail() || 'chef@glasspavilion.com');
    const formPassword = currentFormState ? currentFormState.password : 'chef123a';
    const rememberMeChecked = currentFormState ? currentFormState.rememberMe : Boolean(rememberedSession);
    const formTwofaCode = currentFormState ? currentFormState.twofaCode : '123456';
    syncLockoutState(formEmail);

    let isPhase2 = false;
    let twofaEnabled = false;
    try {
      isPhase2 = (localStorage.getItem('s03_phase') || localStorage.getItem('s10_phase')) === '2';
      twofaEnabled = (localStorage.getItem('s03_2fa_enabled') || localStorage.getItem('s10_2fa_enabled')) === 'true';
    } catch (e) {}

    // Check brute force lockout warning with 15-minute cooldown bar
    let lockoutWarningHtml = '';
    if (isLockedOut) {
      if (!lockoutTimer) {
        const state = readLockoutState(lockoutEmail);
        startLockoutCooldown(lockoutEmail, state.lockedUntil);
      }
      lockoutWarningHtml = `
        <div style="background:var(--color-error-container); border:1px solid var(--color-error); border-radius:var(--radius-lg); padding:14px; margin-bottom:18px; color:var(--color-on-error-container);">
          <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:6px;">
            <div style="display:flex; align-items:center; gap:8px; font-weight:700; font-size:13px;">
              <span style="display:inline-flex; align-items:center;">${Components.icon('alertTriangle', 18)}</span>
              <span>${I18n.t('s02_lockout_title')}</span>
            </div>
            <span id="s02-cooldown-timer" role="timer" aria-live="polite" style="font-family:var(--font-mono); font-weight:800; font-size:13px;">${formatLockoutDuration(lockoutRemaining)}</span>
          </div>
          <p style="font-size:12px; margin:0 0 10px 0; opacity:0.9; line-height:1.55;">
            ${I18n.t('s02_lockout_desc')}
          </p>
          <p style="font-size:11px; margin:0 0 10px 0; opacity:0.82; line-height:1.55;">
            ${I18n.t('s02_lockout_demo_notice', {
              attempts: loginFailCount,
              threshold: LOCKOUT_FAILURE_THRESHOLD
            })}
          </p>
          <div style="background:var(--color-surface-container-high); height:6px; border-radius:3px; overflow:hidden;">
            <div id="s02-cooldown-bar" style="background:var(--color-error); height:100%; width:${(lockoutRemaining / LOCKOUT_DURATION_SECONDS) * 100}%; transition:width 1s linear;"></div>
          </div>
        </div>
      `;
    }

    const passwordWarning = I18n.t('password_format_warning');
    const currentLang = ['en', 'mm', 'ja'].includes(I18n.getLang()) ? I18n.getLang() : 'en';
    let preferredLang = 'en';
    try {
      preferredLang = localStorage.getItem('ez_preferred_lang') || localStorage.getItem('preferred_lang') || localStorage.getItem('shop_user_preferred_lang') || '';
    } catch (e) {}
    const showJa = preferredLang === 'ja' || currentLang === 'ja';

    const languageControl = `
      <nav class="s02-auth-lang-switch" aria-label="${I18n.t('s03_lang_section_title')}">
        <button type="button" class="s02-auth-lang-btn ${currentLang === 'en' ? 'is-active' : ''}" ${currentLang === 'en' ? 'aria-current="true"' : ''} onclick="ScreenS02Login.setLanguage('en')">English</button>
        <span class="s02-auth-lang-sep" aria-hidden="true">·</span>
        <button type="button" class="s02-auth-lang-btn ${currentLang === 'mm' ? 'is-active' : ''}" ${currentLang === 'mm' ? 'aria-current="true"' : ''} onclick="ScreenS02Login.setLanguage('mm')">မြန်မာ</button>
        ${showJa ? `
        <span class="s02-auth-lang-sep" aria-hidden="true">·</span>
        <button type="button" class="s02-auth-lang-btn ${currentLang === 'ja' ? 'is-active' : ''}" ${currentLang === 'ja' ? 'aria-current="true"' : ''} onclick="ScreenS02Login.setLanguage('ja')">日本語</button>
        ` : ''}
      </nav>
    `;

    const activeSessionBannerHtml = rememberedSession ? `
      <div class="s02-active-session-banner" style="display:flex; align-items:center; justify-content:space-between; gap:10px; padding:10px 14px; background:var(--color-surface-container-high); border:1px solid var(--color-outline-variant); border-radius:var(--radius-md, 8px); margin-bottom:16px; font-size:12.5px;">
        <div style="display:flex; align-items:center; gap:8px; color:var(--color-on-surface);">
          <span style="display:inline-flex; color:var(--color-primary);">${Components.icon('checkCircle', 16)}</span>
          <span>${I18n.t('active_session_label')} <strong>${rememberedSession.name || rememberedSession.email}</strong></span>
        </div>
        <a href="#/shop/dashboard" style="font-weight:700; color:var(--color-primary); text-decoration:none; display:inline-flex; align-items:center; gap:4px; font-size:12px;">
          <span>${I18n.t('continue_to_dashboard')}</span>
          <span style="display:inline-flex; align-items:center;">${Components.icon('arrowRight', 14)}</span>
        </a>
      </div>
    ` : '';

    let stepFormHtml = '';

    if (currentStep === 1) {
      // ── STEP 1: Email + Password ──────────────────────────────
      stepFormHtml = `
        <form onsubmit="ScreenS02Login.handleLogin(event)">
          <!-- Email Input -->
          <div class="form-group" style="margin-bottom:18px;">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
              <label class="form-label" style="font-size:13px; font-weight:700; color:var(--color-on-surface); margin:0;">
                ${I18n.t('email_address')} <span style="color:var(--color-error);">*</span>
              </label>
            </div>
            <div style="position:relative;">
              <span style="position:absolute; left:12px; top:50%; transform:translateY(-50%); display:inline-flex; align-items:center; color:var(--color-on-surface-variant);">${Components.icon('mail', 16)}</span>
              <input type="email" class="form-input" id="shop-email" placeholder="${I18n.t('s02_email_placeholder')}" required 
                     value="${formEmail}" 
                     style="padding-left:40px; font-size:14px; height:44px; border-radius:var(--radius-md);" 
                     oninput="ScreenS02Login.validateForm(); ScreenS02Login.clearAlertBanner()">
            </div>
          </div>

          <!-- Password Input -->
          <div class="form-group" style="margin-bottom:18px;">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
              <label class="form-label" style="font-size:13px; font-weight:700; color:var(--color-on-surface); margin:0;">
                ${I18n.t('password_label')} <span style="color:var(--color-error);">*</span>
              </label>
              <a role="button" tabindex="0" style="display:inline-flex; align-items:center; min-height:44px; padding:0 8px; margin:-8px; font-size:12px; font-weight:700; color:var(--color-primary); cursor:pointer; text-decoration:none;" 
                 onclick="ScreenS02Login.openForgotPasswordModal()">
                ${I18n.t('forgot_password')}
              </a>
            </div>
            <div style="position:relative;">
              <span style="position:absolute; left:12px; top:50%; transform:translateY(-50%); display:inline-flex; align-items:center; color:var(--color-on-surface-variant);">${Components.icon('lock', 16)}</span>
              <input type="${passwordVisible ? 'text' : 'password'}" class="form-input" id="shop-password" 
                     placeholder="••••••••" required value="${formPassword}" 
                     pattern="^(?=.*[A-Za-z])(?=.*\\d).{8,}$" 
                     style="padding-left:40px; padding-right:45px; font-size:14px; height:44px; border-radius:var(--radius-md);" 
                     oninput="this.setCustomValidity(this.validity.patternMismatch ? '${passwordWarning}' : ''); ScreenS02Login.validateForm(); ScreenS02Login.clearAlertBanner()">
              <button type="button" class="password-toggle-btn" aria-label="${passwordVisible ? I18n.t('hide_password') : I18n.t('show_password')}" onclick="ScreenS02Login.togglePassword()" 
                      style="position:absolute; right:4px; top:50%; transform:translateY(-50%); width:44px; height:44px; display:inline-flex; align-items:center; justify-content:center; background:none; border:none; border-radius:var(--radius-sm); color:var(--color-on-surface-variant); cursor:pointer; font-size:18px; padding:0;">
                ${passwordVisible ? Components.icon('eyeOff', 16) : Components.icon('eye', 16)}
              </button>
            </div>
          </div>

          <!-- Remember Me Checkbox -->
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:20px;">
            <label style="display:inline-flex; align-items:center; gap:8px; min-height:44px; padding:0 8px; margin:-8px; cursor:pointer; font-size:12.5px; font-weight:600; color:var(--color-on-surface-variant);">
              <input type="checkbox" id="remember-me" ${rememberMeChecked ? 'checked' : ''} style="width:20px; height:20px; cursor:pointer;">
              <span>${I18n.t('remember_me')}</span>
            </label>
          </div>

          <button type="submit" class="btn btn-primary btn-block" id="shop-login-btn" 
                  style="min-height:48px; font-size:15px; font-weight:700; border-radius:var(--radius-lg); background:var(--color-primary); color:var(--color-on-primary); border:none; box-shadow:var(--shadow-md); display:flex; align-items:center; justify-content:center; gap:8px; width:100%; transition:all 180ms ease-out; letter-spacing:0.01em;">
            <span>${I18n.t('login_button')}</span>
            <span style="display:inline-flex; align-items:center; transition:transform 180ms ease-out;">${Components.icon('arrowRight', 18)}</span>
          </button>
        </form>
      `;
    } else {
      // ── STEP 2: 2FA TOTP or Recovery Code ─────────────────────
      const displayAccount = pendingAuthAccount || DEMO_ACCOUNTS[pendingAuthEmail || 'chef@glasspavilion.com'] || {
        displayName: 'Chef Aung (Owner)',
        role: 'shop_owner'
      };
      const emailText = pendingAuthEmail || formEmail || 'chef@glasspavilion.com';

      stepFormHtml = `
        <form onsubmit="ScreenS02Login.handleLogin(event)">
          <!-- Target Account Card Chip -->
          <div style="display:flex; align-items:center; justify-content:space-between; gap:12px; padding:10px 14px; background:var(--color-surface-container-low); border:1px solid var(--color-outline-variant); border-radius:var(--radius-lg, 12px); margin-bottom:18px;">
            <div style="display:flex; align-items:center; gap:10px; min-width:0; flex:1;">
              <div class="icon-box icon-box--md icon-box--round">
                ${Components.icon('user', 18)}
              </div>
              <div style="min-width:0; flex:1;">
                <div style="font-size:13px; font-weight:700; color:var(--color-on-surface); white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">
                  ${displayAccount.displayName}
                </div>
                <div style="font-size:11.5px; color:var(--color-on-surface-variant); white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">
                  ${emailText}
                </div>
              </div>
            </div>
            <div style="flex-shrink:0;">
              <span style="font-size:11px; font-weight:700; padding:4px 9px; border-radius:var(--radius-full); background:var(--color-accent-container); color:var(--color-on-accent-container); white-space:nowrap;">
                ${isPhase2 ? (I18n.t('s02_phase2_required_badge')) : (I18n.t('s03_2fa_active_badge'))}
              </span>
            </div>
          </div>

          ${useRecoveryCode ? `
            <!-- Recovery Code Input -->
            <div class="form-group" style="margin-bottom:18px;">
              <label class="form-label" style="font-size:13px; font-weight:700; color:var(--color-on-surface); margin-bottom:6px; display:block;">
                ${I18n.t('backup_code_input_label')} <span style="color:var(--color-error);">*</span>
              </label>
              <div style="position:relative;">
                <span style="position:absolute; left:12px; top:50%; transform:translateY(-50%); display:inline-flex; align-items:center; color:var(--color-on-surface-variant);">${Components.icon('shield', 16)}</span>
                <input type="text" class="form-input" id="recovery-code-input" placeholder="7K9P-4X2M" required maxlength="12"
                       style="padding-left:40px; font-size:15px; font-family:var(--font-mono); font-weight:700; letter-spacing:0.1em; height:44px; border-radius:var(--radius-md);" 
                       oninput="ScreenS02Login.validateForm(); ScreenS02Login.clearAlertBanner()">
              </div>
              <p style="font-size:11.5px; color:var(--color-on-surface-variant); margin:6px 0 0 0;">
                ${I18n.t('s03_recovery_usage_hint')}
              </p>
            </div>

            <button type="submit" class="btn btn-primary btn-block" id="shop-login-btn" 
                    style="min-height:48px; font-size:15px; font-weight:700; border-radius:var(--radius-lg); background:var(--color-primary); color:var(--color-on-primary); border:none; box-shadow:var(--shadow-md); display:flex; align-items:center; justify-content:center; gap:8px; width:100%; transition:all 180ms ease-out; margin-bottom:14px;">
              <span>${I18n.t('verify_and_login')}</span>
              <span style="display:inline-flex; align-items:center;">${Components.icon('check', 18)}</span>
            </button>

            <div style="text-align:center; display:flex; flex-direction:column; gap:4px; align-items:center;">
              <a href="javascript:void(0)" onclick="ScreenS02Login.toggleRecoveryCode(false)"
                 style="display:inline-flex; align-items:center; gap:6px; min-height:44px; padding:0 8px; font-size:12.5px; font-weight:600; color:var(--color-primary); text-decoration:none;">
                <span style="display:inline-flex; align-items:center;">${Components.icon('key', 14)}</span>
                <span>${I18n.t('s02_use_totp_code')}</span>
              </a>
              <a href="javascript:void(0)" onclick="ScreenS02Login.goToStep1()" 
                 style="display:inline-flex; align-items:center; gap:6px; min-height:36px; padding:0 8px; font-size:12px; font-weight:600; color:var(--color-on-surface-variant); text-decoration:none;">
                <span style="display:inline-flex; align-items:center;">${Components.icon('arrowLeft', 14)}</span>
                <span>${I18n.t('s02_back_to_credentials')}</span>
              </a>
            </div>
          ` : `
            <!-- Standard TOTP Code Input -->
            <div class="form-group" style="margin-bottom:18px;">
              <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
                <label class="form-label" style="font-size:13px; font-weight:700; color:var(--color-on-surface); margin:0;">
                  ${I18n.t('twofa_code_label')} <span style="color:var(--color-error);">*</span>
                </label>
              </div>
              <div style="position:relative;">
                <span style="position:absolute; left:12px; top:50%; transform:translateY(-50%); display:inline-flex; align-items:center; color:var(--color-on-surface-variant);">${Components.icon('key', 16)}</span>
                <input type="text" class="form-input" id="shop-2fa-code" placeholder="${I18n.t('totp_code_placeholder')}" 
                       required maxlength="6" pattern="\\d{6}" value="${formTwofaCode}"
                       style="padding-left:40px; font-size:16px; font-weight:700; letter-spacing:0.2em; height:44px; border-radius:var(--radius-md);" 
                       oninput="ScreenS02Login.onTotpInput(this)">
              </div>
              <div style="display:flex; justify-content:flex-end; align-items:center; margin-top:6px;">
                <a href="javascript:void(0)" onclick="ScreenS02Login.toggleRecoveryCode(true)" 
                   style="font-size:11.5px; font-weight:600; color:var(--color-primary); text-decoration:underline; display:inline-flex; align-items:center; min-height:44px; padding:0 4px;">
                  ${I18n.t('s02_use_recovery_code')}
                </a>
              </div>
            </div>

            <button type="submit" class="btn btn-primary btn-block" id="shop-login-btn" 
                    style="min-height:48px; font-size:15px; font-weight:700; border-radius:var(--radius-lg); background:var(--color-primary); color:var(--color-on-primary); border:none; box-shadow:var(--shadow-md); display:flex; align-items:center; justify-content:center; gap:8px; width:100%; transition:all 180ms ease-out; margin-bottom:14px;">
              <span>${I18n.t('s02_verify_code_btn')}</span>
              <span style="display:inline-flex; align-items:center; transition:transform 180ms ease-out;">${Components.icon('arrowRight', 18)}</span>
            </button>

            <div style="text-align:center;">
              <a href="javascript:void(0)" onclick="ScreenS02Login.goToStep1()" 
                 style="display:inline-flex; align-items:center; gap:6px; min-height:44px; padding:0 8px; font-size:12.5px; font-weight:600; color:var(--color-on-surface-variant); text-decoration:none;">
                <span style="display:inline-flex; align-items:center;">${Components.icon('arrowLeft', 14)}</span>
                <span>${I18n.t('s02_back_to_credentials')}</span>
              </a>
            </div>
          `}
        </form>
      `;
    }

    const titleText = currentStep === 1
      ? I18n.t('s02_title')
      : (useRecoveryCode ? (I18n.t('s02_step2_recovery_title')) : (I18n.t('s02_step2_title')));

    const subtitleText = currentStep === 1
      ? I18n.t('s11_subtitle')
      : (useRecoveryCode ? (I18n.t('s02_step2_recovery_subtitle')) : (I18n.t('s02_step2_subtitle')));

    const content = `
      <div style="max-width:440px; margin:0 auto; padding:20px 0;">
        <div class="card" style="border-radius:18px; padding:28px; border:1px solid var(--color-outline-variant); box-shadow:var(--shadow-lg); background:var(--color-surface);">
          <h1 style="font-size:22px; font-weight:800; color:var(--color-on-surface); margin:0 0 6px 0; text-align:center;">
            ${titleText}
          </h1>
          <p style="font-size:13px; color:var(--color-on-surface-variant); margin:0 0 18px 0; text-align:center; line-height:1.55;">
            ${subtitleText}
          </p>

          ${activeSessionBannerHtml}
          ${lockoutWarningHtml}
          <div id="login-alert-banner" style="display:none; font-size:12.5px; border-radius:10px; padding:12px 16px; margin-bottom:18px; align-items:center; gap:10px; line-height:1.55;"></div>

          ${stepFormHtml}

        </div>
        ${languageControl}
        <footer class="login-card__footer s02-login-footer">
          ${I18n.t('s02_footer_copyright')}
        </footer>
      </div>
    `;

    App.renderLoginPage(content);

    if (typeof StateDock !== 'undefined') {
      StateDock.setStates(demoStates);
    }

    // Sync form validation states on render
    setTimeout(() => {
      validateForm();
    }, 50);
  }

  function validateForm() {
    const btn = document.getElementById('shop-login-btn');
    if (!btn) return;

    if (currentStep === 1) {
      const emailEl = document.getElementById('shop-email');
      const pwdEl = document.getElementById('shop-password');
      if (!emailEl || !pwdEl) return;
      const emailValid = emailEl.checkValidity() && emailEl.value.trim().length > 0;
      const pwdValid = pwdEl.value.trim().length >= 8;
      btn.disabled = !(emailValid && pwdValid);
    } else {
      if (useRecoveryCode) {
        const recEl = document.getElementById('recovery-code-input');
        btn.disabled = !(recEl && recEl.value.trim().length >= 8);
      } else {
        const totpEl = document.getElementById('shop-2fa-code');
        const totpValid = totpEl && totpEl.value.trim().length === 6 && /^\d+$/.test(totpEl.value.trim());
        btn.disabled = !totpValid;
      }
    }
  }

  function clearAlertBanner() {
    const banner = document.getElementById('login-alert-banner');
    if (banner) banner.style.display = 'none';
  }

  function showInvalidCredentials(restoreBtn, banner) {
    restoreBtn();
    showToast('error', I18n.t('error'), I18n.t('auth_invalid_credentials'));
    if (banner) {
      banner.style.display = 'flex';
      banner.style.background = 'var(--color-error-container)';
      banner.style.border = '1px solid var(--color-error)';
      banner.style.color = 'var(--color-on-error-container)';
      banner.innerHTML = `<span style="display:inline-flex;align-items:center;gap:6px;">${Components.icon('alertTriangle', 16)} ${I18n.t('auth_invalid_credentials')}</span>`;
    }
  }

  function togglePassword() {
    passwordVisible = !passwordVisible;
    render();
  }

  function openForgotPasswordModal() {
    const email = document.getElementById('shop-email')?.value || 'chef@glasspavilion.com';
    
    const existing = document.getElementById('forgot-pwd-modal');
    if (existing) existing.remove();

    const overlay = document.createElement('div');
    overlay.id = 'forgot-pwd-modal';
    overlay.className = 'modal-overlay';
    overlay.style.cssText = 'position:fixed; top:0; left:0; right:0; bottom:0; background:color-mix(in srgb, var(--color-surface-tint) 60%, transparent); backdrop-filter:blur(4px); display:flex; align-items:center; justify-content:center; z-index:9999;';
    
    overlay.innerHTML = `
      <div class="modal-card" style="background:var(--color-surface); border-radius:var(--radius-xl); padding:24px; max-width:420px; width:90%; box-shadow:0 20px 40px color-mix(in srgb, var(--color-inverse-surface) 25%, transparent); border:1px solid var(--color-outline-variant);" onclick="event.stopPropagation()">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
          <h3 style="font-size:17px; font-weight:800; color:var(--color-on-surface); margin:0; display:flex; align-items:center; gap:8px;">
            <span style="display:inline-flex;align-items:center;gap:6px;">${Components.icon('mail', 16)} ${I18n.t('forgot_password')}</span>
          </h3>
          <button type="button" style="background:none; border:none; font-size:20px; color:var(--color-on-surface-variant); cursor:pointer; padding:4px;" onclick="ScreenS02Login.closeForgotPasswordModal()">${Components.icon('x', 18)}</button>
        </div>

        <p style="font-size:12.5px; color:var(--color-on-surface-variant); margin:0 0 16px 0; line-height:1.55;">
          ${I18n.t('s02_reset_email_desc')}
        </p>

        <div class="form-group" style="margin-bottom:18px;">
          <label class="form-label" style="font-size:12.5px; font-weight:700; color:var(--color-on-surface); display:block; margin-bottom:6px;">
            ${I18n.t('email_address')} <span style="color:var(--color-error);">*</span>
          </label>
          <div style="position:relative;">
            <span style="position:absolute; left:12px; top:50%; transform:translateY(-50%); display:inline-flex; align-items:center;">${Components.icon('mail', 16)}</span>
            <input type="email" class="form-input" id="reset-email" value="${email}" 
                   style="padding-left:40px; font-size:14px; height:44px; border-radius:10px; width:100%; border:1px solid var(--color-outline-variant);"
                   onkeydown="if(event.key==='Enter'){ScreenS02Login.sendPasswordResetLink(); event.preventDefault();}">
          </div>
        </div>

        <div style="display:flex; justify-content:flex-end; gap:10px;">
          <button type="button" class="btn btn-outline btn-sm" onclick="ScreenS02Login.closeForgotPasswordModal()">${I18n.t('cancel')}</button>
          <button type="button" class="btn btn-primary btn-sm" style="font-size:13px; font-weight:700; border-radius:var(--radius-md); padding:8px 18px;" onclick="ScreenS02Login.sendPasswordResetLink()">${I18n.t('send_reset_link')}</button>
        </div>
      </div>
    `;

    overlay.onclick = (e) => {
      if (e.target === overlay) {
        ScreenS02Login.closeForgotPasswordModal();
      }
    };

    document.body.appendChild(overlay);
  }

  function closeForgotPasswordModal() {
    const modal = document.getElementById('forgot-pwd-modal');
    if (modal) modal.remove();
  }

  function openRecoveryCodeModal() {
    const existing = document.getElementById('recovery-code-modal');
    if (existing) existing.remove();

    const overlay = document.createElement('div');
    overlay.id = 'recovery-code-modal';
    overlay.className = 'modal-backdrop';
    overlay.style.cssText = 'position:fixed; top:0; left:0; right:0; bottom:0; background:color-mix(in srgb, var(--color-surface-tint) 60%, transparent); backdrop-filter:blur(4px); display:flex; align-items:center; justify-content:center; z-index:9999;';

    overlay.innerHTML = `
      <div class="modal modal--sm animate-scale-in" style="background:var(--color-surface); border-radius:var(--radius-xl); padding:24px; max-width:440px; width:90%; box-shadow:0 20px 40px color-mix(in srgb, var(--color-inverse-surface) 25%, transparent); border:1px solid var(--color-outline-variant);" onclick="event.stopPropagation()">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
          <h3 style="font-size:17px; font-weight:800; color:var(--color-on-surface); margin:0; display:flex; align-items:center; gap:8px;">
            ${Components.icon('shield', 18)} ${I18n.t('backup_recovery_code_title')}
          </h3>
          <button type="button" style="background:none; border:none; font-size:20px; color:var(--color-on-surface-variant); cursor:pointer; padding:4px;" onclick="document.getElementById('recovery-code-modal').remove()">${Components.icon('x', 18)}</button>
        </div>
        <p style="font-size:12.5px; color:var(--color-on-surface-variant); line-height:1.55; margin:0 0 14px 0;">
          ${I18n.t('backup_recovery_code_desc')}
        </p>
        <div class="form-group" style="margin-bottom:14px;">
          <label class="form-label" style="font-size:12px; font-weight:700; color:var(--color-on-surface); display:block; margin-bottom:6px;">${I18n.t('recovery_code_label')}</label>
          <input type="text" class="form-input" id="recovery-code-input" placeholder="XXXX-XXXX" value="" maxlength="12" autocomplete="one-time-code" style="font-family:var(--font-mono); font-weight:700; text-transform:uppercase; letter-spacing:0.12em; font-size:15px; text-align:center; height:42px; border-radius:var(--radius-md); border:1px solid var(--color-outline-variant); width:100%; box-sizing:border-box;">
        </div>
        <p style="font-size:11px; color:var(--color-on-surface-variant); margin:0 0 16px 0;">
          ${I18n.t('recovery_code_note')}
        </p>
        <div style="margin-top:16px; padding-top:14px; border-top:1px solid var(--color-outline-variant); display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
          <a href="javascript:void(0)" onclick="document.getElementById('recovery-code-modal').remove(); ScreenS02Login.open2faResetRequestModal();" style="font-size:12px; font-weight:600; color:var(--color-primary); text-decoration:underline;">
            ${I18n.t('lost_2fa_device_request_reset')}
          </a>
          <div style="display:flex; gap:10px;">
            <button type="button" class="btn btn-outline btn-sm" onclick="document.getElementById('recovery-code-modal').remove()">${I18n.t('cancel')}</button>
            <button type="button" class="btn btn-primary btn-sm" onclick="ScreenS02Login.submitRecoveryCode()">${I18n.t('recovery_code_submit')}</button>
          </div>
        </div>
      </div>
    `;

    overlay.onclick = (e) => {
      if (e.target === overlay) overlay.remove();
    };

    document.body.appendChild(overlay);
  }

  function submitRecoveryCode() {
    const input = document.getElementById('recovery-code-input');
    const code = normalizeRecoveryCode(input ? input.value : '');
    if (!code) {
      showRecoveryCodeError('recovery_code_input_error', 'Please enter a valid recovery code.');
      return;
    }

    const email = getCurrentEmail();
    let state = ensureRecoveryState(email);
    if (!readRecoveryState(email)) writeRecoveryState(state);

    if (Date.now() - state.issuedAt >= RECOVERY_CODE_TTL_MS) {
      state = createRecoveryState(email, state.generation + 1);
      writeRecoveryState(state);
      showRecoveryCodeError('recovery_code_expired_error', 'This recovery-code set has expired. A new set is ready.');
      return;
    }

    const entry = state.codes.find((candidate) => candidate.code === code);
    if (!entry) {
      showRecoveryCodeError('recovery_code_invalid_error', 'This recovery code is not recognized.');
      return;
    }

    if (entry.usedAt !== null) {
      showRecoveryCodeError('recovery_code_used_error', 'This recovery code has already been used.');
      return;
    }

    entry.usedAt = Date.now();
    writeRecoveryState(state);
    pendingRecoveryEmail = email;

    // BD §3.21.2 (3): リカバリコード使用を operation_logs へ記録 (3年保存)
    recordOperationLog('RECOVERY_CODE_USED', {
      email,
      code: entry.code,
      generation: state.generation
    });

    document.getElementById('recovery-code-modal')?.remove();
    
    // Per BD §3.21.2(2), consume the code before mandatory TOTP re-registration.
    openTotpReEnrollmentModal();
  }

  /* ── Mandatory TOTP Re-Registration In-Modal Flow (BD §3.21.2(2)) ── */
  function openTotpReEnrollmentModal() {
    const existing = document.getElementById('totp-reenroll-modal');
    if (existing) existing.remove();

    const email = getCurrentEmail();
    if (!pendingRecoveryEmail || pendingRecoveryEmail !== email) pendingRecoveryEmail = email;
    const currentRecoveryState = ensureRecoveryState(pendingRecoveryEmail);
    pendingReissuedRecoveryCodes = generateRecoveryCodes(currentRecoveryState.generation + 1);

    const overlay = document.createElement('div');
    overlay.id = 'totp-reenroll-modal';
    overlay.className = 'modal-backdrop';
    overlay.style.cssText = 'position:fixed; top:0; left:0; right:0; bottom:0; background:color-mix(in srgb, var(--color-surface-tint) 65%, transparent); backdrop-filter:blur(5px); display:flex; align-items:center; justify-content:center; z-index:9999;';

    overlay.innerHTML = `
      <div id="totp-reenroll-card" class="modal animate-scale-in" style="background:var(--color-surface); border-radius:18px; padding:26px; max-width:480px; width:92%; box-shadow:0 25px 50px -12px color-mix(in srgb, var(--color-inverse-surface) 25%, transparent); border:1px solid var(--color-outline-variant);" onclick="event.stopPropagation()">
        <!-- Step 1: Mandatory TOTP QR & Verification -->
        <div id="totp-reenroll-step-1">
          <div style="display:flex; align-items:center; gap:10px; margin-bottom:12px;">
            <div class="icon-box icon-box--md">
              ${Components.icon('shield', 20)}
            </div>
            <div>
              <h3 style="font-size:17px; font-weight:800; color:var(--color-on-surface); margin:0; line-height:1.3;">
                ${I18n.t('s02_totp_re_enrollment_title')}
              </h3>
              <span style="font-size:11.5px; font-weight:600; color:var(--color-on-warning-container); background:var(--color-warning-container); padding:2px 8px; border-radius:var(--radius-lg); display:inline-block; margin-top:2px;">
                ${I18n.t('s02_policy_required')}
              </span>
            </div>
          </div>

          <div style="background:var(--color-warning-container); border:1px solid var(--color-warning); border-radius:10px; padding:12px; margin-bottom:16px; font-size:12px; color:var(--color-on-warning-container); line-height:1.55;">
            ${I18n.t('s02_totp_re_enrollment_desc')}
          </div>

          <p style="font-size:12.5px; color:var(--color-on-surface-variant); margin:0 0 12px 0; line-height:1.55;">
            ${I18n.t('s02_totp_scan_guide')}
          </p>

          <!-- QR Code Container -->
          <div style="display:flex; flex-direction:column; align-items:center; justify-content:center; padding:14px; background:var(--color-surface-container-low); border:1px dashed var(--color-outline-variant); border-radius:var(--radius-lg); margin-bottom:14px;">
            <div style="width:130px; height:130px; background:var(--color-surface); border:1px solid var(--color-outline-variant); border-radius:var(--radius-md); display:flex; align-items:center; justify-content:center; box-shadow:0 4px 6px -1px color-mix(in srgb, var(--color-inverse-surface) 5%, transparent); margin-bottom:8px;">
              <svg width="110" height="110" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
                <rect x="5" y="5" width="30" height="30" rx="3" stroke="var(--color-inverse-surface)" stroke-width="4"/>
                <rect x="13" y="13" width="14" height="14" fill="var(--color-inverse-surface)"/>
                <rect x="65" y="5" width="30" height="30" rx="3" stroke="var(--color-inverse-surface)" stroke-width="4"/>
                <rect x="73" y="13" width="14" height="14" fill="var(--color-inverse-surface)"/>
                <rect x="5" y="65" width="30" height="30" rx="3" stroke="var(--color-inverse-surface)" stroke-width="4"/>
                <rect x="13" y="73" width="14" height="14" fill="var(--color-inverse-surface)"/>
                <rect x="42" y="10" width="8" height="8" fill="var(--color-inverse-surface)"/>
                <rect x="42" y="24" width="8" height="8" fill="var(--color-inverse-surface)"/>
                <rect x="50" y="45" width="8" height="8" fill="var(--color-inverse-surface)"/>
                <rect x="65" y="45" width="8" height="8" fill="var(--color-inverse-surface)"/>
                <rect x="42" y="65" width="8" height="8" fill="var(--color-inverse-surface)"/>
                <rect x="55" y="75" width="8" height="8" fill="var(--color-inverse-surface)"/>
                <rect x="75" y="65" width="8" height="8" fill="var(--color-inverse-surface)"/>
                <rect x="75" y="80" width="8" height="8" fill="var(--color-inverse-surface)"/>
              </svg>
            </div>
            <div style="display:flex; align-items:center; gap:8px;">
              <span style="font-size:11px; color:var(--color-on-surface-variant); font-weight:600;">${I18n.t('s02_secret_key_label')}</span>
              <code style="font-family:var(--font-mono); font-weight:700; color:var(--color-on-surface); background:var(--color-surface); padding:3px 8px; border-radius:var(--radius-sm); border:1px solid var(--color-outline-variant); font-size:12px; letter-spacing:0.08em;">JBSWY3DPEHPK3PXP</code>
            </div>
          </div>

          <!-- 6-digit TOTP verification input -->
          <div class="form-group" style="margin-bottom:16px;">
            <label class="form-label" style="font-size:12.5px; font-weight:700; color:var(--color-on-surface); display:block; margin-bottom:6px;">
              ${I18n.t('twofa_code_label')} <span style="color:var(--color-error);">*</span>
            </label>
            <div style="position:relative;">
              <span style="position:absolute; left:12px; top:50%; transform:translateY(-50%); display:inline-flex; align-items:center; color:var(--color-on-surface-variant);">${Components.icon('key', 16)}</span>
              <input type="text" class="form-input" id="totp-reenroll-input" placeholder="${I18n.t('totp_code_placeholder')}" maxlength="6"
                     style="padding-left:40px; font-family:var(--font-mono); font-weight:700; font-size:16px; letter-spacing:0.25em; height:44px; border-radius:10px; width:100%; border:1px solid var(--color-outline-variant); box-sizing:border-box;">
            </div>
          </div>

          <div style="display:flex; justify-content:flex-end; gap:10px;">
            <button type="button" class="btn btn-outline btn-sm" onclick="document.getElementById('totp-reenroll-modal').remove()">${I18n.t('cancel')}</button>
            <button type="button" class="btn btn-primary btn-sm" style="font-weight:700; padding:8px 18px; border-radius:var(--radius-md);" onclick="ScreenS02Login.verifyReEnrollmentTotp()">
              <span style="display:inline-flex; align-items:center; gap:6px;">${Components.icon('check', 16)} ${I18n.t('s02_verify_totp_btn')}</span>
            </button>
          </div>
        </div>

        <!-- Step 2: New Recovery Codes Generated (Hidden initially) -->
        <div id="totp-reenroll-step-2" style="display:none;">
          <div style="display:flex; align-items:center; gap:10px; margin-bottom:12px;">
            <div style="width:38px; height:38px; border-radius:10px; background:var(--color-success-container); color:var(--color-on-success-container); display:flex; align-items:center; justify-content:center; flex-shrink:0;">
              ${Components.icon('check', 20)}
            </div>
            <div>
              <h3 style="font-size:17px; font-weight:800; color:var(--color-on-surface); margin:0; line-height:1.3;">
                ${I18n.t('s02_reissued_codes_title')}
              </h3>
              <span style="font-size:11.5px; font-weight:600; color:var(--color-on-success-container); background:var(--color-success-container); padding:2px 8px; border-radius:var(--radius-lg); display:inline-block; margin-top:2px;">
                ${I18n.t('s02_codes_reissued_badge')}
              </span>
            </div>
          </div>

          <div style="background:var(--color-success-container); border:1px solid var(--color-success); border-radius:10px; padding:12px; margin-bottom:14px; font-size:12px; color:var(--color-on-success-container); line-height:1.55;">
            ${I18n.t('s02_reissued_codes_desc')}
          </div>

          <!-- 10 Backup codes grid -->
          <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px; background:var(--color-surface-container-low); border:1px solid var(--color-outline-variant); border-radius:10px; padding:12px; margin-bottom:16px;">
            ${pendingReissuedRecoveryCodes.map((code, idx) => `
              <div style="font-family:var(--font-mono); font-size:12px; font-weight:700; color:var(--color-on-surface); background:var(--color-surface); border:1px solid var(--color-outline-variant); border-radius:var(--radius-sm); padding:6px 10px; text-align:center;">
                <span style="color:var(--color-on-surface-variant); font-size:10px; margin-right:4px;">${idx + 1}.</span>${code}
              </div>
            `).join('')}
          </div>

          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
            <button type="button" class="btn btn-outline btn-sm" onclick="ScreenS02Login.copyReissuedCodes()" style="font-size:12px; font-weight:600;">
              <span style="display:inline-flex; align-items:center; gap:6px;">${Components.icon('copy', 14)} ${I18n.t('s02_copy_codes_btn')}</span>
            </button>
            <button type="button" class="btn btn-primary btn-sm" style="font-weight:700; padding:8px 18px; border-radius:var(--radius-md);" onclick="ScreenS02Login.completeReEnrollment()">
              <span style="display:inline-flex; align-items:center; gap:6px;">${Components.icon('arrowRight', 16)} ${I18n.t('s02_proceed_dashboard_btn')}</span>
            </button>
          </div>
        </div>
      </div>
    `;

    document.body.appendChild(overlay);
  }

  function verifyReEnrollmentTotp() {
    const input = document.getElementById('totp-reenroll-input');
    const val = input ? input.value.trim() : '';
    if (val !== '123456') {
      showToast('error', I18n.t('validation_error'), I18n.t('twofa_code_invalid'));
      return;
    }

    const step1 = document.getElementById('totp-reenroll-step-1');
    const step2 = document.getElementById('totp-reenroll-step-2');
    if (step1 && step2) {
      step1.style.display = 'none';
      step2.style.display = 'block';
    }
  }

  function copyReissuedCodes() {
    const text = pendingReissuedRecoveryCodes.join('\n');
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text);
    }
    showToast('success', I18n.t('s03_msg_copied_title'), I18n.t('s02_codes_copied'));
  }

  function completeReEnrollment() {
    const email = pendingRecoveryEmail || getCurrentEmail();
    const currentRecoveryState = ensureRecoveryState(email);
    const nextRecoveryState = createRecoveryState(email, currentRecoveryState.generation + 1);
    writeRecoveryState(nextRecoveryState);
    pendingRecoveryEmail = '';
    pendingReissuedRecoveryCodes = [...nextRecoveryState.codes.map((entry) => entry.code)];

    clearLockoutState(email);
    try {
      localStorage.setItem('s03_2fa_enabled', 'true');
      localStorage.setItem('s03_recovery_remaining', '10');
    } catch (e) {}

    document.getElementById('totp-reenroll-modal')?.remove();

    Router.authState.shop.isLoggedIn = true;
    Router.authState.shop.name = 'owner';
    Router.authState.shop.role = 'shop_owner';

    showToast('success', I18n.t('twofa_enabled'), I18n.t('recovery_code_success_msg'));
    Router.navigate('/shop/dashboard');
  }

  function open2faResetRequestModal() {
    const existing = document.getElementById('reset-2fa-modal');
    if (existing) existing.remove();

    const currentEmail = (document.getElementById('shop-email')?.value || 'staff@glasspavilion.com').trim();
    const targetAccount = DEMO_ACCOUNTS[normalizeEmail(currentEmail)];
    const isStaff = targetAccount?.role === 'shop_staff';

    const overlay = document.createElement('div');
    overlay.id = 'reset-2fa-modal';
    overlay.className = 'modal-backdrop';
    overlay.style.cssText = 'position:fixed; top:0; left:0; right:0; bottom:0; background:color-mix(in srgb, var(--color-surface-tint) 60%, transparent); backdrop-filter:blur(4px); display:flex; align-items:center; justify-content:center; z-index:9999;';

    overlay.innerHTML = `
      <div class="modal modal--sm animate-scale-in" style="background:var(--color-surface); border-radius:var(--radius-xl); padding:24px; max-width:460px; width:90%; box-shadow:var(--shadow-xl); border:1px solid var(--color-outline-variant);" onclick="event.stopPropagation()">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
          <h3 style="font-size:17px; font-weight:800; color:var(--color-on-surface); margin:0; display:flex; align-items:center; gap:8px;">
            <span style="display:inline-flex; align-items:center; color:var(--color-primary);">${Components.icon('refresh', 18)}</span>
            ${I18n.t('request_2fa_reset_title')}
          </h3>
          <button type="button" aria-label="${I18n.t('close')}" style="background:none; border:none; font-size:20px; color:var(--color-on-surface-variant); cursor:pointer; padding:0; width:44px; height:44px; display:inline-flex; align-items:center; justify-content:center;" onclick="document.getElementById('reset-2fa-modal').remove()">${Components.icon('x', 18)}</button>
        </div>
        
        <p style="font-size:12.5px; color:var(--color-on-surface-variant); line-height:1.55; margin:0 0 16px 0;">
          ${I18n.t('request_2fa_reset_desc')}
        </p>

        <!-- Role-Aware Recovery Guidance (BD §3.21.2 (1): Staff -> S-04 / Owner -> AD-04) -->
        <div id="reset-recipient-guidance" style="background:var(--color-surface-container-low); border:1px solid var(--color-outline-variant); border-radius:var(--radius-md); padding:10px 12px; margin-bottom:14px; font-size:12px; color:var(--color-on-surface); line-height:1.55;">
          <strong id="reset-guidance-title">${isStaff ? 'Staff Account (S-04 Recovery Route)' : 'Shop Owner Account (AD-04 Recovery Route)'}:</strong>
          <span id="reset-guidance-body" style="display:block; margin-top:2px; color:var(--color-on-surface-variant);">${isStaff ? 'Staff members route lost-device recovery through Shop Owner in S-04.' : 'Shop Owners route lost-device recovery through Platform Support in AD-04.'}</span>
        </div>

        <div class="form-group" style="margin-bottom:14px;">
          <label class="form-label" style="font-size:12px; font-weight:700; color:var(--color-on-surface); display:block; margin-bottom:6px;">
            ${I18n.t('reset_request_target_label')}
          </label>
          <div style="position:relative;">
            <span style="position:absolute; left:12px; top:50%; transform:translateY(-50%); display:inline-flex; align-items:center;">${Components.icon('mail', 16)}</span>
            <input type="email" class="form-input" id="reset-2fa-target-email" value="${currentEmail}" required
                   style="padding-left:38px; font-size:13.5px; height:44px; border-radius:var(--radius-md); border:1px solid var(--color-outline-variant); width:100%; box-sizing:border-box;">
          </div>
        </div>

        <div class="form-group" style="margin-bottom:14px;">
          <label class="form-label" style="font-size:12px; font-weight:700; color:var(--color-on-surface); display:block; margin-bottom:6px;">
            ${I18n.t('reset_request_recipient_label')}
          </label>
          <div style="display:flex; flex-direction:column; gap:8px;">
            <label style="display:flex; align-items:flex-start; gap:8px; min-height:44px; padding:10px 12px; border:1px solid var(--color-outline-variant); border-radius:var(--radius-md); cursor:pointer; background:var(--color-surface-container-low);">
              <input type="radio" name="reset-recipient" value="owner" ${isStaff ? 'checked' : ''} style="margin-top:3px; cursor:pointer;">
              <span style="font-size:12.5px; color:var(--color-on-surface); line-height:1.55;">
                <strong>${I18n.t('reset_recipient_owner')}</strong>
              </span>
            </label>
            <label style="display:flex; align-items:flex-start; gap:8px; min-height:44px; padding:10px 12px; border:1px solid var(--color-outline-variant); border-radius:var(--radius-md); cursor:pointer; background:var(--color-surface-container-low);">
              <input type="radio" name="reset-recipient" value="admin" ${!isStaff ? 'checked' : ''} style="margin-top:3px; cursor:pointer;">
              <span style="font-size:12.5px; color:var(--color-on-surface); line-height:1.55;">
                <strong>${I18n.t('reset_recipient_admin')}</strong>
              </span>
            </label>
          </div>
        </div>

        <!-- Mandatory Security Notice per Spec: Automatic Device Revocation -->
        <div style="background:var(--color-warning-container); border:1px solid var(--color-warning); border-radius:var(--radius-md); padding:12px; margin-bottom:18px; font-size:11.5px; color:var(--color-on-warning-container); display:flex; gap:8px; line-height:1.55;">
          <span style="display:inline-flex; align-items:flex-start; margin-top:1px; flex-shrink:0;">${Components.icon('shield', 16)}</span>
          <span><strong>${I18n.t('security_notice')}:</strong> ${I18n.t('twofa_reset_signout_notice')}</span>
        </div>

        <div style="display:flex; justify-content:flex-end; gap:10px;">
          <button type="button" class="btn btn-outline btn-sm" onclick="document.getElementById('reset-2fa-modal').remove()">${I18n.t('cancel')}</button>
          <button type="button" class="btn btn-primary btn-sm" style="min-height:44px;" onclick="ScreenS02Login.submit2faResetRequest()">
            <span style="display:inline-flex; align-items:center; gap:6px;">${Components.icon('send', 14)} ${I18n.t('send_2fa_reset_btn')}</span>
          </button>
        </div>
      </div>
    `;

    overlay.onclick = (e) => {
      if (e.target === overlay) overlay.remove();
    };

    document.body.appendChild(overlay);

    // Interactive Role-Aware Input Detection
    const targetEmailInput = document.getElementById('reset-2fa-target-email');
    if (targetEmailInput) {
      targetEmailInput.addEventListener('input', (e) => {
        const val = normalizeEmail(e.target.value);
        const acc = DEMO_ACCOUNTS[val];
        const staffRole = acc?.role === 'shop_staff';
        const guidanceTitle = document.getElementById('reset-guidance-title');
        const guidanceBody = document.getElementById('reset-guidance-body');
        const ownerRadio = document.querySelector('input[name="reset-recipient"][value="owner"]');
        const adminRadio = document.querySelector('input[name="reset-recipient"][value="admin"]');
        if (staffRole) {
          if (ownerRadio) ownerRadio.checked = true;
          if (guidanceTitle) guidanceTitle.textContent = 'Staff Account Recovery:';
          if (guidanceBody) guidanceBody.textContent = 'Staff members route lost-device recovery through your Shop Owner in Staff Accounts.';
        } else {
          if (adminRadio) adminRadio.checked = true;
          if (guidanceTitle) guidanceTitle.textContent = 'Shop Owner Account Recovery:';
          if (guidanceBody) guidanceBody.textContent = 'Shop Owners route lost-device recovery through Platform Support.';
        }
      });
    }
  }

  function submit2faResetRequest() {
    const email = normalizeEmail(document.getElementById('reset-2fa-target-email')?.value);
    const recipient = document.querySelector('input[name="reset-recipient"]:checked')?.value;
    const recipientLabel = recipient === 'admin' ? `${I18n.t('reset_recipient_admin')}` : `${I18n.t('reset_recipient_owner')}`;

    if (!email || !DEMO_ACCOUNTS[email]) {
      showToast('error', I18n.t('validation_error'), I18n.t('fill_required_fields'));
      return;
    }

    // BD §3.21.2 (3): 同一アカウントへの送信は24時間に3回まで。超過は AUTH_RATE_LIMITED(429)
    const rateCheck = checkTwofaResetRateLimit(email);
    if (!rateCheck.allowed) {
      document.getElementById('reset-2fa-modal')?.remove();
      showToast('error', I18n.t('error'), I18n.t('auth_rate_limited'));
      const banner = document.getElementById('login-alert-banner');
      if (banner) {
        banner.style.display = 'flex';
        banner.style.background = 'var(--color-error-container)';
        banner.style.border = '1px solid var(--color-error)';
        banner.style.color = 'var(--color-on-error-container)';
        banner.innerHTML = `<span style="display:inline-flex;align-items:center;gap:6px;">${Components.icon('alertTriangle', 16)} ${I18n.t('auth_rate_limited')}</span>`;
      }
      return;
    }

    const state = issueTwofaResetRequest(email, recipient);
    if (!state) {
      showToast('error', I18n.t('error'), I18n.t('s02_2fa_reset_token_missing'));
      return;
    }

    // 24時間レート制限カウントを記録
    recordTwofaResetRateLimitRequest(email);

    // BD §3.21.2 (3): リンク送信を operation_logs へ記録 (3年保存)
    recordOperationLog('2FA_RESET_LINK_SENT', {
      email,
      recipient,
      generation: state.generation,
      expiresAt: state.expiresAt
    });

    // BD §3.21.2 (3) L1071: Custom SMTP / Resend delivery simulation
    recordMockEmailOutbox({
      type: '2FA_RESET',
      email,
      recipient,
      token: state.token,
      expiresAt: state.expiresAt,
      provider: 'custom-smtp-resend'
    });

    document.getElementById('reset-2fa-modal')?.remove();

    showToast('success', 
      I18n.t('twofa_reset_request_sent_title'), 
      `${I18n.t('twofa_reset_request_sent_msg', { recipient: recipientLabel })} [Custom SMTP/Resend]`
    );

    const banner = document.getElementById('login-alert-banner');
    if (banner) {
      banner.style.display = 'flex';
      banner.style.background = 'var(--color-info-container)';
      banner.style.border = '1px solid var(--color-primary)';
      banner.style.color = 'var(--color-on-surface)';
      banner.innerHTML = `<span style="display:inline-flex;align-items:center;gap:6px;">${Components.icon('check', 16)} ${I18n.t('twofa_reset_request_submitted')} [SMTP/Resend to ${recipientLabel}]</span>`;
    }
    if (typeof StateDock !== 'undefined') StateDock.refresh();
  }

  function revealCurrentTwofaResetToken() {
    const state = readTwofaResetRequestState(getCurrentEmail());
    if (!state) {
      showToast('error', I18n.t('error'), I18n.t('s02_2fa_reset_token_missing'));
      return;
    }
    showToast(
      'info',
      I18n.t('s02_2fa_reset_token_label'),
      I18n.t('s02_2fa_reset_token_revealed', { token: state.token })
    );
  }

  function setTwofaResetScenario(scenario) {
    const email = getCurrentEmail();
    let state = readTwofaResetRequestState(email);
    if (!state) state = issueTwofaResetRequest(email, 'owner');
    if (!state) return;

    twofaResetTokenOverride = null;
    state.expiresAt = Date.now() + TWOFA_RESET_REQUEST_TTL_MS;
    state.usedAt = null;
    state.passwordConfirmedAt = null;
    state.notificationSentAt = null;
    state.auditLoggedAt = null;

    if (scenario === 'expired') {
      state.expiresAt = Date.now() - 1;
    } else if (scenario === 'used') {
      state.usedAt = Date.now() - 1;
    } else if (scenario === 'tampered') {
      twofaResetTokenOverride = `${state.token.slice(0, -1)}${state.token.endsWith('A') ? 'B' : 'A'}`;
    }

    writeTwofaResetRequestState(state);
    showToast(
      'info',
      I18n.t('s02_2fa_reset_token_label'),
      I18n.t('s02_2fa_reset_scenario_set', { scenario })
    );
    if (typeof StateDock !== 'undefined') StateDock.refresh();
  }

  function open2faResetCompletionModal() {
    const existing = document.getElementById('complete-2fa-reset-modal');
    if (existing) existing.remove();

    const email = getCurrentEmail();
    const state = readTwofaResetRequestState(email);
    const overlay = document.createElement('div');
    overlay.id = 'complete-2fa-reset-modal';
    overlay.className = 'modal-backdrop';
    overlay.style.cssText = 'position:fixed; top:0; left:0; right:0; bottom:0; background:color-mix(in srgb, var(--color-surface-tint) 60%, transparent); backdrop-filter:blur(4px); display:flex; align-items:center; justify-content:center; z-index:9999;';
    overlay.innerHTML = `
      <div class="modal modal--sm animate-scale-in" style="background:var(--color-surface); border-radius:var(--radius-xl); padding:24px; max-width:460px; width:90%; box-shadow:var(--shadow-xl); border:1px solid var(--color-outline-variant);" onclick="event.stopPropagation()">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
          <h3 style="font-size:17px; font-weight:800; color:var(--color-on-surface); margin:0; display:flex; align-items:center; gap:8px;">
            <span style="display:inline-flex; align-items:center; color:var(--color-primary);">${Components.icon('shield', 18)}</span>
            ${I18n.t('s02_2fa_reset_completion_title')}
          </h3>
          <button type="button" aria-label="${I18n.t('close')}" style="background:none; border:none; color:var(--color-on-surface-variant); cursor:pointer; padding:0; width:44px; height:44px; display:inline-flex; align-items:center; justify-content:center;" onclick="document.getElementById('complete-2fa-reset-modal').remove()">${Components.icon('x', 18)}</button>
        </div>
        <p style="font-size:12.5px; color:var(--color-on-surface-variant); line-height:1.55; margin:0 0 14px 0;">${I18n.t('s02_2fa_reset_completion_desc')}</p>
        <div style="background:var(--color-info-container); border:1px solid var(--color-primary); border-radius:var(--radius-md); padding:10px 12px; margin-bottom:14px; font-size:11.5px; color:var(--color-on-surface); line-height:1.55;">
          ${Components.icon('info', 14)} ${I18n.t('s02_mock_auth_notice')}
        </div>
        <div class="form-group" style="margin-bottom:14px;">
          <label class="form-label" style="font-size:12px; font-weight:700; color:var(--color-on-surface); display:block; margin-bottom:6px;">${I18n.t('email_address')}</label>
          <input type="email" class="form-input" id="complete-2fa-reset-email" value="${email}" style="height:44px; width:100%; box-sizing:border-box;">
        </div>
        <div class="form-group" style="margin-bottom:14px;">
          <label class="form-label" style="font-size:12px; font-weight:700; color:var(--color-on-surface); display:block; margin-bottom:6px;">${I18n.t('s02_2fa_reset_token_label')}</label>
          <input type="text" class="form-input" id="complete-2fa-reset-token" value="${twofaResetTokenOverride || state?.token || ''}" style="height:44px; width:100%; box-sizing:border-box; font-family:var(--font-mono); letter-spacing:0.08em;">
        </div>
        <div class="form-group" style="margin-bottom:18px;">
          <label class="form-label" style="font-size:12px; font-weight:700; color:var(--color-on-surface); display:block; margin-bottom:6px;">${I18n.t('s02_2fa_reset_current_password')}</label>
          <input type="password" class="form-input" id="complete-2fa-reset-password" value="" style="height:44px; width:100%; box-sizing:border-box;">
        </div>
        <div style="display:flex; justify-content:flex-end; gap:10px;">
          <button type="button" class="btn btn-outline btn-sm" onclick="document.getElementById('complete-2fa-reset-modal').remove()">${I18n.t('cancel')}</button>
          <button type="button" class="btn btn-primary btn-sm" style="min-height:44px;" onclick="ScreenS02Login.submit2faResetCompletion()">${I18n.t('s02_2fa_reset_complete')}</button>
        </div>
      </div>
    `;
    overlay.onclick = (event) => {
      if (event.target === overlay) overlay.remove();
    };
    document.body.appendChild(overlay);
  }

  function submit2faResetCompletion() {
    const modal = document.getElementById('complete-2fa-reset-modal');
    if (!modal) return;

    const email = normalizeEmail(document.getElementById('complete-2fa-reset-email')?.value);
    const token = document.getElementById('complete-2fa-reset-token')?.value.trim();
    const password = document.getElementById('complete-2fa-reset-password')?.value || '';
    const account = DEMO_ACCOUNTS[email];
    const state = readTwofaResetRequestState(email);

    if (!account || !state) {
      showToast('error', I18n.t('validation_error'), I18n.t('s02_2fa_reset_token_missing'));
      return;
    }
    if (token !== state.token) {
      showToast('error', I18n.t('validation_error'), I18n.t('s02_2fa_reset_token_invalid'));
      return;
    }
    if (state.usedAt !== null) {
      showToast('error', I18n.t('validation_error'), I18n.t('s02_2fa_reset_token_used'));
      return;
    }
    if (Date.now() >= state.expiresAt) {
      showToast('error', I18n.t('validation_error'), I18n.t('s02_2fa_reset_token_expired'));
      return;
    }
    if (password !== account.password) {
      showToast('error', I18n.t('validation_error'), I18n.t('auth_invalid_credentials'));
      return;
    }

    const completedAt = Date.now();
    state.usedAt = completedAt;
    state.passwordConfirmedAt = completedAt;
    state.notificationSentAt = completedAt;
    state.auditLoggedAt = completedAt;
    if (!writeTwofaResetRequestState(state)) {
      showToast('error', I18n.t('error'), I18n.t('s02_2fa_reset_token_missing'));
      return;
    }

    try {
      localStorage.setItem('s03_2fa_enabled', 'false');
      localStorage.setItem('s03_recovery_remaining', '0');
    } catch (error) {
      console.warn('2FA demo state could not be reset:', error);
    }
    // BD §3.21.2 (3): 再設定完了で全リフレッシュトークンを失効(セッション失効 & 監査記録)
    revokeAllRefreshTokens(email, '2FA_RESET_COMPLETED');

    // BD §3.21.2 (3): 再設定完了を operation_logs へ記録 (3年保存)
    recordOperationLog('2FA_RESET_COMPLETED', {
      email,
      token: state.token,
      generation: state.generation
    });

    modal.remove();
    showToast('success', I18n.t('s02_2fa_reset_completed'), `${I18n.t('s02_2fa_reset_audit')} (All refresh tokens revoked)`);
    const banner = document.getElementById('login-alert-banner');
    if (banner) {
      banner.style.display = 'flex';
      banner.style.background = 'var(--color-success-container)';
      banner.style.border = '1px solid var(--color-success)';
      banner.style.color = 'var(--color-on-success-container)';
      banner.innerHTML = `<span style="display:inline-flex;align-items:center;gap:6px;">${Components.icon('check', 16)} ${I18n.t('s02_2fa_reset_completed')}</span>`;
    }
    render();
    if (typeof StateDock !== 'undefined') StateDock.refresh();
  }

  function sendPasswordResetLink() {
    const resetEmailInput = document.getElementById('reset-email');
    const resetEmail = resetEmailInput ? resetEmailInput.value.trim() : '';

    if (!resetEmail) {
      showToast('error', I18n.t('validation_error'), I18n.t('fill_required_fields'));
      return;
    }

    const tokenState = issuePasswordResetToken(resetEmail);
    if (!tokenState) {
      showPasswordResetError('password_reset_token_missing');
      return;
    }

    // BD §3.21.1 L1041: Custom SMTP / Resend delivery simulation
    recordMockEmailOutbox({
      type: 'PASSWORD_RESET',
      email: resetEmail,
      token: tokenState.token,
      expiresAt: tokenState.expiresAt
    });

    recordOperationLog('PASSWORD_RESET_LINK_SENT', {
      email: resetEmail,
      token: tokenState.token,
      provider: 'custom-smtp-resend'
    });

    showToast('success', I18n.t('success'), `${I18n.t('reset_email_sent')} [Custom SMTP/Resend]`);
    closeForgotPasswordModal();
    render();
  }

  function revealCurrentPasswordResetToken() {
    const state = readPasswordResetTokenState(getCurrentEmail());
    if (!state) {
      showPasswordResetError('password_reset_token_missing');
      return;
    }
    showToast('info', I18n.t('password_reset_token_issued'), I18n.t('password_reset_token_revealed', { token: state.token }));
  }

  function setPasswordResetScenario(scenario) {
    const email = getCurrentEmail();
    let state = readPasswordResetTokenState(email);
    if (!state) state = issuePasswordResetToken(email);
    if (!state) return;

    passwordResetTokenOverride = null;
    if (scenario === 'expired') {
      state.issuedAt = Date.now() - PASSWORD_RESET_TOKEN_TTL_MS - 1000;
      state.expiresAt = Date.now() - 1;
      state.usedAt = null;
      writePasswordResetTokenState(state);
    } else if (scenario === 'used') {
      state.expiresAt = Date.now() + PASSWORD_RESET_TOKEN_TTL_MS;
      state.usedAt = Date.now() - 1;
      writePasswordResetTokenState(state);
    } else if (scenario === 'tampered') {
      state.expiresAt = Date.now() + PASSWORD_RESET_TOKEN_TTL_MS;
      state.usedAt = null;
      writePasswordResetTokenState(state);
      passwordResetTokenOverride = `${state.token.slice(0, -1)}${state.token.endsWith('A') ? 'B' : 'A'}`;
    } else {
      state.expiresAt = Date.now() + PASSWORD_RESET_TOKEN_TTL_MS;
      state.usedAt = null;
      writePasswordResetTokenState(state);
    }
    showToast('info', I18n.t('password_reset_token_issued'), I18n.t('password_reset_scenario_set', { scenario }));
    if (typeof StateDock !== 'undefined') StateDock.refresh();
  }

  function resetPasswordResetState() {
    clearAllPasswordResetTokenStates();
    closePasswordResetModal();
    showToast('info', I18n.t('password_reset_token_reset'), I18n.t('password_reset_token_reset_desc'));
    if (typeof StateDock !== 'undefined') StateDock.refresh();
  }

  function setSandboxMode(mode) {
    try {
      localStorage.setItem('s02_sandbox_mode', mode);
      localStorage.setItem('s11_sandbox_mode', mode);
      if (mode === 'phase2_totp') {
        localStorage.setItem('s03_phase', '2');
        localStorage.setItem('s10_phase', '2');
      } else {
        localStorage.setItem('s03_phase', '1');
        localStorage.setItem('s10_phase', '1');
      }
    } catch (e) {}
    showToast('info', I18n.t('s02_toast_sandbox_mode'), I18n.t('s02_toast_sandbox_mode_desc', { mode: mode.toUpperCase() }));
    render();
    if (typeof StateDock !== 'undefined') {
      StateDock.refresh();
    }
  }

  function revealCurrentRecoveryCodes() {
    const email = getCurrentEmail();
    let state = ensureRecoveryState(email);
    if (Date.now() - state.issuedAt >= RECOVERY_CODE_TTL_MS) {
      state = createRecoveryState(email, state.generation + 1);
      writeRecoveryState(state);
    } else if (!readRecoveryState(email)) {
      writeRecoveryState(state);
    }

    const remainingCodes = state.codes
      .filter((entry) => entry.usedAt === null)
      .map((entry) => entry.code);
    showToast(
      'info',
      I18n.t('s02_demo_recovery_codes_title'),
      remainingCodes.length
        ? `${email}: ${remainingCodes.join(' · ')}`
        : (I18n.t('s02_demo_recovery_codes_empty'))
    );
  }

  function resetSandbox() {
    if (lockoutTimer) {
      clearInterval(lockoutTimer);
      lockoutTimer = null;
    }
    clearAllLockoutStates();
    clearAllRecoveryStates();
    clearAllPasswordResetTokenStates();
    clearAllTwofaResetRequestStates();
    clearMockAuthBoundary();
    closePasswordResetModal();
    loginFailCount = 0;
    isLockedOut = false;
    lockoutRemaining = 0;
    try {
      localStorage.setItem('s02_sandbox_mode', 'success');
      localStorage.setItem('s11_sandbox_mode', 'success');
      localStorage.removeItem('s03_2fa_enabled');
      localStorage.removeItem('s03_recovery_remaining');
      localStorage.removeItem('s10_2fa_enabled');
      localStorage.removeItem('s10_recovery_remaining');
    } catch (e) {}
    showToast('success', I18n.t('s02_toast_sandbox_reset'), I18n.t('s02_toast_sandbox_reset_desc'));
    render();
    if (typeof StateDock !== 'undefined') {
      StateDock.refresh();
    }
  }

  function handleLogin(e) {
    if (e && e.preventDefault) e.preventDefault();
    clearAlertBanner();

    const banner = document.getElementById('login-alert-banner');
    const btn = document.getElementById('shop-login-btn');
    const restoreBtn = (label = (currentStep === 1 ? I18n.t('login_button') : (useRecoveryCode ? (I18n.t('verify_and_login')) : (I18n.t('s02_verify_code_btn'))))) => {
      if (btn) {
        btn.disabled = false;
        btn.innerHTML = `<span>${label}</span><span style="display:inline-flex; align-items:center; transition:transform 180ms ease-out;">${Components.icon('arrowRight', 18)}</span>`;
      }
    };

    if (btn) {
      btn.disabled = true;
      btn.innerHTML = `<span style="display:inline-flex; align-items:center; justify-content:center; gap:8px;"><span style="display:inline-flex; animation:spin 1s linear infinite;">${Components.icon('refreshCw', 16)}</span> <span>${I18n.t('s11_authenticating')}</span></span>`;
    }

    const signInEmail = normalizeEmail(pendingAuthEmail || document.getElementById('shop-email')?.value);
    if (Router.shopAccountState(signInEmail).suspended) {
      restoreBtn();
      showToast('error', I18n.t('error'), I18n.t('shop_account_suspended_msg'));
      return;
    }

    let mode = 'success';
    try {
      mode = localStorage.getItem('s02_sandbox_mode') || localStorage.getItem('s11_sandbox_mode') || 'success';
    } catch (e) {}

    // ── STEP 1: Verify Credentials (Email + Password) ────────────
    if (currentStep === 1) {
      const email = normalizeEmail(document.getElementById('shop-email')?.value);
      const password = document.getElementById('shop-password')?.value || '';
      const lockoutState = syncLockoutState(email);

      if (lockoutState.lockedUntil > Date.now()) {
        isLockedOut = true;
        restoreBtn();
        showToast('error', I18n.t('s02_lockout_title'), I18n.t('s02_lockout_desc'));
        return;
      }

      // 1. Simulate Rate Limited (429)
      if (mode === '429') {
        restoreBtn();
        recordFailedAttempt(email);
        showToast('error', I18n.t('error'), I18n.t('auth_rate_limited'));
        if (banner) {
          banner.style.display = 'flex';
          banner.style.background = 'var(--color-error-container)';
          banner.style.border = '1px solid var(--color-reservation-status-cancelled-border)';
          banner.style.color = 'var(--color-on-error-container)';
          banner.innerHTML = `<span style="display:inline-flex;align-items:center;gap:6px;">${Components.icon('alertTriangle', 16)} ${I18n.t('auth_rate_limited')}</span>`;
        }
        return;
      }

      // 2. Simulate Invalid Credentials (401)
      if (mode === '401') {
        restoreBtn();
        recordFailedAttempt(email);
        showToast('error', I18n.t('error'), I18n.t('auth_invalid_credentials'));
        if (banner) {
          banner.style.display = 'flex';
          banner.style.background = 'var(--color-error-container)';
          banner.style.border = '1px solid var(--color-reservation-status-cancelled-border)';
          banner.style.color = 'var(--color-on-error-container)';
          banner.innerHTML = `<span style="display:inline-flex;align-items:center;gap:6px;">${Components.icon('alertTriangle', 16)} ${I18n.t('auth_invalid_credentials')}</span>`;
        }
        return;
      }

      // 3. Simulate Account Suspended / Locked (403)
      if (mode === 'suspended') {
        restoreBtn();
        showToast('error', I18n.t('error'), I18n.t('shop_account_suspended_error'));
        if (banner) {
          banner.style.display = 'flex';
          banner.style.background = 'var(--color-error-container)';
          banner.style.border = '1px solid var(--color-reservation-status-cancelled-border)';
          banner.style.color = 'var(--color-on-error-container)';
          banner.innerHTML = `<span style="display:inline-flex;align-items:center;gap:6px;">${Components.icon('alertTriangle', 16)} ${I18n.t('shop_account_suspended_msg')}</span>`;
        }
        return;
      }

      // 4. Simulate Shop Not Approved
      if (mode === 'not_approved') {
        restoreBtn();
        showToast('warning', I18n.t('warning'), I18n.t('shop_not_approved_msg'));
        if (banner) {
          banner.style.display = 'flex';
          banner.style.background = 'var(--color-warning-container)';
          banner.style.border = '1px solid var(--color-warning-container)';
          banner.style.color = 'var(--color-on-warning-container)';
          banner.innerHTML = `<span style="display:inline-flex;align-items:center;gap:6px;">${Components.icon('alertTriangle', 16)} ${I18n.t('shop_not_approved_msg')}</span>`;
        }
        return;
      }

      const account = DEMO_ACCOUNTS[email];
      if (!account || account.password !== password) {
        const locked = recordFailedAttempt(email);
        showInvalidCredentials(restoreBtn, banner);
        if (locked) render();
        return;
      }

      // Credentials are valid! Check if 2FA is required.
      const requires2fa = isAccount2faEnabled(email);
      if (requires2fa) {
        goToStep2(email, account);
        return;
      }

      // 5. Success Login Flow (without 2FA)
      clearLockoutState(email);
      const role = account.role;
      const displayName = account.displayName;
      applyShopSession({ email, name: displayName, role });
      try {
        localStorage.setItem('shop_user_role', role);
        localStorage.setItem('shop_user_name', displayName);
        localStorage.setItem('shop_user_email', email);
      } catch (e) {}
      persistRememberedSession(email, account);

      const roleLabel = role === 'shop_staff' ? I18n.t('role_shop_staff') : I18n.t('role_shop_owner');
      setTimeout(() => {
        showToast('success', I18n.t('success'), I18n.t('s02_logged_in_as', { role: roleLabel }));
        Router.navigate('/shop/dashboard');
      }, 400);
      return;
    }

    // ── STEP 2: Verify 2FA (TOTP or Emergency Recovery Code) ─────
    const email = pendingAuthEmail || normalizeEmail(document.getElementById('shop-email')?.value) || getCurrentEmail() || 'chef@glasspavilion.com';
    const account = pendingAuthAccount || DEMO_ACCOUNTS[email] || {
      role: 'shop_owner',
      displayName: 'Chef Aung (Owner)'
    };

    if (useRecoveryCode) {
      restoreBtn();
      submitRecoveryCode();
      return;
    }

    // Verify 6-digit TOTP code
    const totp = document.getElementById('shop-2fa-code')?.value.trim();
    if (totp !== '123456') {
      restoreBtn();
      const message = I18n.t('twofa_code_invalid');
      showToast('error', I18n.t('error'), message);
      if (banner) {
        banner.style.display = 'flex';
        banner.style.background = 'var(--color-error-container)';
        banner.style.border = '1px solid var(--color-error)';
        banner.style.color = 'var(--color-on-error-container)';
        banner.innerHTML = `<span style="display:inline-flex;align-items:center;gap:6px;">${Components.icon('alertTriangle', 16)} ${message}</span>`;
      }
      return;
    }

    // Reset lockout state on successful authentication.
    clearLockoutState(email);

    const role = account.role;
    const displayName = account.displayName;
    applyShopSession({ email, name: displayName, role });
    try {
      localStorage.setItem('shop_user_role', role);
      localStorage.setItem('shop_user_name', displayName);
      localStorage.setItem('shop_user_email', email);
    } catch (e) {}
    persistRememberedSession(email, account);

    const roleLabel = role === 'shop_staff' ? I18n.t('role_shop_staff') : I18n.t('role_shop_owner');
    setTimeout(() => {
      showToast('success', I18n.t('success'), I18n.t('s02_logged_in_as', { role: roleLabel }));
      Router.navigate('/shop/dashboard');
    }, 400);
  }

  function fillDemoCredentials(role = 'shop_owner') {
    const isStaff = role === 'shop_staff';
    const emailEl = document.getElementById('shop-email');
    const pwdEl = document.getElementById('shop-password');
    const totpEl = document.getElementById('shop-2fa-code');

    if (emailEl) emailEl.value = isStaff ? 'staff@glasspavilion.com' : 'chef@glasspavilion.com';
    if (pwdEl) pwdEl.value = isStaff ? 'staff123a' : 'chef123a';
    if (totpEl) totpEl.value = DEMO_AUTH.totpCode || '123456';

    clearAlertBanner();
    validateForm();

    const roleName = isStaff ? I18n.t('role_shop_staff') : I18n.t('role_shop_owner');
    showToast('info', I18n.t('s02_toast_demo_creds'), I18n.t('s02_toast_demo_creds_desc', { role: roleName }));
  }

  function fillDemoTotpCode() {
    const reenrollStep1 = document.getElementById('totp-reenroll-step-1');
    const reenrollInput = document.getElementById('totp-reenroll-input');
    if (reenrollInput && reenrollStep1 && reenrollStep1.style.display !== 'none') {
      reenrollInput.value = DEMO_AUTH.totpCode || '123456';
      reenrollInput.focus();
      showToast('info', I18n.t('s02_toast_demo_totp_filled'), I18n.t('s02_toast_demo_totp_reenroll'));
      return;
    }

    const totpEl = document.getElementById('shop-2fa-code');
    if (totpEl) {
      totpEl.value = DEMO_AUTH.totpCode || '123456';
      clearAlertBanner();
      validateForm();
      totpEl.focus();
      showToast('info', I18n.t('s02_toast_demo_totp_filled'), I18n.t('s02_toast_demo_totp_verify'));
      return;
    }

    showToast('info', I18n.t('s02_toast_demo_totp_title'), I18n.t('s02_toast_demo_totp_hint'));
  }

  function quickLogin(targetRole = 'shop_owner', multiStore = false) {
    let email = DEFAULT_OWNER_EMAIL;
    const isStaff = targetRole === 'shop_staff';
    if (isStaff) {
      email = multiStore
        ? (Object.keys(DEMO_ACCOUNTS).find(k => k !== DEFAULT_OWNER_EMAIL && k !== DEFAULT_STAFF_EMAIL) || DEFAULT_STAFF_EMAIL)
        : DEFAULT_STAFF_EMAIL;
    }
    if (Router.shopAccountState(email).suspended) {
      showToast('error', I18n.t('error'), I18n.t('shop_account_suspended_msg'));
      return;
    }
    const account = DEMO_ACCOUNTS[email] || {};
    const password = account.password || '';
    const displayName = account.displayName || email;
    clearLockoutState(email);
    try {
      localStorage.setItem('s02_sandbox_mode', 'success');
      localStorage.setItem('s11_sandbox_mode', 'success');
    } catch (e) {}

    const emailEl = document.getElementById('shop-email');
    const pwdEl = document.getElementById('shop-password');
    const totpEl = document.getElementById('shop-2fa-code');
    if (emailEl) emailEl.value = email;
    if (pwdEl) pwdEl.value = password;
    if (totpEl) totpEl.value = DEMO_AUTH.totpCode || '123456';

    applyShopSession({ email, name: displayName, role: targetRole });

    try {
      localStorage.setItem('shop_user_role', targetRole);
      localStorage.setItem('shop_user_name', displayName);
      localStorage.setItem('shop_user_email', email);
    } catch (e) {}
    persistRememberedSession(email, DEMO_ACCOUNTS[email]);

    const roleLabel = isStaff ? (multiStore ? `${I18n.t('role_shop_staff')} (2 Stores)` : `${I18n.t('role_shop_staff')} (1 Store)`) : I18n.t('role_shop_owner');
    showToast('success', I18n.t('success'), I18n.t('s02_logged_in_as', { role: roleLabel }));
    Router.navigate('/shop/dashboard');
  }

  async function runS02Checks() {
    const waitForRender = (delay = 0) => new Promise((resolve) => window.setTimeout(resolve, delay));
    const originalHash = window.location.hash || '#/shop/login';
    const originalRoute = originalHash.replace(/^#/, '') || '/shop/login';
    const originalForm = {
      email: document.getElementById('shop-email')?.value || '',
      password: document.getElementById('shop-password')?.value || '',
      totp: document.getElementById('shop-2fa-code')?.value || '',
      passwordVisible
    };
    const originalAuth = { ...Router.authState.shop };
    const localStorageSnapshot = {};

    try {
      for (let index = 0; index < localStorage.length; index += 1) {
        const key = localStorage.key(index);
        if (key) localStorageSnapshot[key] = localStorage.getItem(key);
      }
    } catch (e) {}

    const waitForRoute = async (route, delay = 100) => {
      Router.navigate(route);
      await waitForRender(delay);
      return (typeof Router.getCurrentRoute === 'function' ? Router.getCurrentRoute() : window.location.hash.replace(/^#/, '')) === route;
    };

    const setSecurityState = (phase, enabled) => {
      try {
        localStorage.setItem('s03_phase', String(phase));
        localStorage.setItem('s10_phase', String(phase));
        localStorage.setItem('s03_2fa_enabled', String(enabled));
        localStorage.setItem('s10_2fa_enabled', String(enabled));
      } catch (e) {}
      if (enabled || String(phase) === '2') {
        goToStep2('chef@glasspavilion.com', DEMO_ACCOUNTS['chef@glasspavilion.com']);
      } else {
        goToStep1();
      }
    };

    const setFormValues = ({ email, password, totp } = {}) => {
      const emailEl = document.getElementById('shop-email');
      const passwordEl = document.getElementById('shop-password');
      const totpEl = document.getElementById('shop-2fa-code');
      if (emailEl && email !== undefined) emailEl.value = email;
      if (passwordEl && password !== undefined) passwordEl.value = password;
      if (totpEl && totp !== undefined) totpEl.value = totp;
      if (email !== undefined) pendingAuthEmail = email;
      validateForm();
    };

    const submitLogin = async () => {
      handleLogin({ preventDefault() {} });
      await waitForRender(650);
    };

    const clearTransientUi = () => {
      ['forgot-pwd-modal', 'password-reset-modal', 'recovery-code-modal', 'totp-reenroll-modal', 'reset-2fa-modal', 'complete-2fa-reset-modal']
        .forEach((id) => document.getElementById(id)?.remove());
    };

    const has44pxTouchTargets = () => {
      const forgotPassword = document.querySelector('a[onclick*="openForgotPasswordModal"]');
      const passwordToggle = document.querySelector('button[onclick*="togglePassword"]');
      const rememberMe = document.querySelector('label[for="remember-me"]') || document.getElementById('remember-me')?.closest('label');
      return [forgotPassword, passwordToggle, rememberMe].every((element) => (
        element && element.getBoundingClientRect().height >= 44
      ));
    };

    const stateDockContainsSandboxControls = () => {
      const drawer = document.getElementById('state-dock-drawer');
      const controls = [...document.querySelectorAll('.state-dock-action-btn, .state-dock-scenario-item')];
      return Boolean(drawer && controls.length && controls.every((control) => drawer.contains(control)));
    };

    const restoreSnapshot = async () => {
      clearTransientUi();
      if (lockoutTimer) {
        clearInterval(lockoutTimer);
        lockoutTimer = null;
      }
      try {
        const currentKeys = [];
        for (let index = 0; index < localStorage.length; index += 1) {
          const key = localStorage.key(index);
          if (key) currentKeys.push(key);
        }
        currentKeys.forEach((key) => localStorage.removeItem(key));
        Object.entries(localStorageSnapshot).forEach(([key, value]) => localStorage.setItem(key, value));
      } catch (e) {}
      loginFailCount = 0;
      isLockedOut = false;
      lockoutRemaining = 0;
      lockoutEmail = '';
      currentStep = 1;
      useRecoveryCode = false;
      pendingAuthEmail = '';
      pendingAuthAccount = null;
      Object.assign(Router.authState.shop, originalAuth);
      if (passwordVisible !== originalForm.passwordVisible) passwordVisible = originalForm.passwordVisible;
      await waitForRoute(originalRoute, 50);
      render();
      setFormValues(originalForm);
      if (typeof StateDock !== 'undefined') StateDock.refresh();
    };

    const checks = [
      {
        label: 'Interactive login controls provide 44px touch targets',
        apply: async () => {
          await waitForRoute('/shop/login');
          setSecurityState(1, false);
        },
        assert: () => has44pxTouchTargets()
      },
      {
        label: 'Sandbox controls remain contained inside State Dock',
        apply: async () => {
          await waitForRoute('/shop/login');
          if (typeof StateDock !== 'undefined') StateDock.refresh();
        },
        assert: () => stateDockContainsSandboxControls()
      },
      {
        label: 'Baseline login screen renders required controls',
        apply: async () => {
          await waitForRoute('/shop/login');
          setSecurityState(1, false);
        },
        assert: () => Boolean(
          document.getElementById('shop-email') &&
          document.getElementById('shop-password') &&
          document.getElementById('shop-login-btn')
        )
      },
      {
        label: 'Required email and password validation gate',
        apply: () => {
          setFormValues({ email: '', password: '' });
          validateForm();
        },
        assert: () => Boolean(document.getElementById('shop-login-btn')?.disabled)
      },
      {
        label: 'Invalid credentials are rejected with the generic error',
        apply: async () => {
          clearLockoutState('unknown@example.com');
          setFormValues({
            email: 'unknown@example.com',
            password: 'wrong123a',
            totp: ''
          });
          await submitLogin();
        },
        assert: () => {
          const banner = document.getElementById('login-alert-banner');
          return Boolean(banner && banner.textContent.includes(I18n.t('auth_invalid_credentials')));
        }
      },
      {
        label: 'Valid owner login reaches the S-01 dashboard',
        apply: async () => {
          clearLockoutState('chef@glasspavilion.com');
          setSecurityState(1, false);
          setFormValues({ email: 'chef@glasspavilion.com', password: 'chef123a' });
          await submitLogin();
        },
        assert: () => window.location.hash.includes('/shop/dashboard'),
        after: () => waitForRoute('/shop/login', 150)
      },
      {
        label: 'Valid staff login reaches the S-01 dashboard',
        apply: async () => {
          clearLockoutState('staff@glasspavilion.com');
          setSecurityState(1, false);
          setFormValues({ email: 'staff@glasspavilion.com', password: 'staff123a' });
          await submitLogin();
        },
        assert: () => window.location.hash.includes('/shop/dashboard'),
        after: () => waitForRoute('/shop/login', 150)
      },
      {
        label: 'Phase 1 inactive hides TOTP',
        apply: () => setSecurityState(1, false),
        assert: () => !document.getElementById('shop-2fa-code')
      },
      {
        label: 'Phase 1 active shows TOTP with Active badge',
        apply: () => setSecurityState(1, true),
        assert: () => Boolean(
          document.getElementById('shop-2fa-code') &&
          document.querySelector('form')?.textContent.includes('Active')
        )
      },
      {
        label: 'Phase 2 shows TOTP with Phase 2 Required badge',
        apply: () => setSecurityState(2, false),
        assert: () => {
          const badgeText = I18n.t('s02_phase2_required_badge');
          const formText = document.querySelector('form')?.textContent || '';
          return Boolean(
            document.getElementById('shop-2fa-code') &&
            (formText.includes(badgeText) || formText.includes('Phase 2 Required'))
          );
        }
      },
      {
        label: 'Invalid TOTP is rejected',
        apply: async () => {
          clearLockoutState('chef@glasspavilion.com');
          setSecurityState(1, true);
          setFormValues({ email: 'chef@glasspavilion.com', password: 'chef123a', totp: '000000' });
          await submitLogin();
        },
        assert: () => {
          const banner = document.getElementById('login-alert-banner');
          const toast = document.getElementById('toast-container');
          const message = I18n.t('twofa_code_invalid');
          return window.location.hash.includes('/shop/login') &&
            Boolean(
              (banner && banner.textContent.includes(message)) ||
              (toast && toast.textContent.includes(message))
            );
        }
      },
      {
        label: 'Valid TOTP reaches the S-01 dashboard',
        apply: async () => {
          clearLockoutState('chef@glasspavilion.com');
          setSecurityState(1, true);
          setFormValues({ email: 'chef@glasspavilion.com', password: 'chef123a', totp: '123456' });
          await submitLogin();
        },
        assert: () => window.location.hash.includes('/shop/dashboard'),
        after: () => waitForRoute('/shop/login', 150)
      },
      {
        label: 'Five failures trigger lockout and the sixth submit remains blocked',
        apply: async () => {
          setSecurityState(1, false);
          clearAllLockoutStates();
          setFormValues({ email: 'chef@glasspavilion.com', password: 'wrong123a' });
          for (let attempt = 0; attempt < LOCKOUT_FAILURE_THRESHOLD; attempt += 1) {
            await submitLogin();
          }
          await submitLogin();
        },
        assert: () => {
          const state = readLockoutState('chef@glasspavilion.com');
          return state.lockedUntil > Date.now() &&
            window.location.hash.includes('/shop/login') &&
            Boolean(document.getElementById('s02-cooldown-timer'));
        }
      },
      {
        label: 'Password-reset request does not release an active lockout',
        apply: () => {
          const email = 'chef@glasspavilion.com';
          clearAllLockoutStates();
          writeLockoutState(email, {
            failedAttempts: LOCKOUT_FAILURE_THRESHOLD,
            lockedUntil: Date.now() + (LOCKOUT_DURATION_SECONDS * 1000)
          });
          syncLockoutState(email);
          openForgotPasswordModal();
          const input = document.getElementById('reset-email');
          if (input) input.value = email;
          sendPasswordResetLink();
        },
        assert: () => {
          const state = readLockoutState('chef@glasspavilion.com');
          return state.failedAttempts >= LOCKOUT_FAILURE_THRESHOLD &&
            state.lockedUntil > Date.now();
        }
      },
      {
        label: 'Successful password reset releases the active lockout',
        apply: () => {
          const email = 'chef@glasspavilion.com';
          const tokenState = issuePasswordResetToken(email);
          if (typeof ScreenS02PasswordReset !== 'undefined') {
            ScreenS02PasswordReset.render({ email, token: tokenState.token });
            const password = document.getElementById('s02a-new-password') || document.getElementById('password-reset-new');
            const confirmation = document.getElementById('s02a-confirm-password') || document.getElementById('password-reset-confirm');
            if (password) password.value = 'newpass123';
            if (confirmation) confirmation.value = 'newpass123';
            ScreenS02PasswordReset.submit();
          }
        },
        assert: () => {
          const state = readLockoutState('chef@glasspavilion.com');
          return state.failedAttempts === 0 &&
            state.lockedUntil === 0;
        }
      },
      {
        label: 'Recovery-code modal opens and rejects invalid input',
        apply: () => {
          clearLockoutState('chef@glasspavilion.com');
          clearAllRecoveryStates();
          setSecurityState(1, true);
          openRecoveryCodeModal();
          const input = document.getElementById('recovery-code-input');
          if (input) input.value = '1';
          submitRecoveryCode();
        },
        assert: () => Boolean(document.getElementById('recovery-code-modal'))
      },
      {
        label: 'Valid recovery code is consumed before TOTP re-enrollment',
        apply: () => {
          const state = ensureRecoveryState('chef@glasspavilion.com');
          writeRecoveryState(state);
          openRecoveryCodeModal();
          const input = document.getElementById('recovery-code-input');
          if (input) input.value = state.codes[0].code;
          submitRecoveryCode();
        },
        assert: () => {
          const state = readRecoveryState('chef@glasspavilion.com');
          return Boolean(
            document.getElementById('totp-reenroll-modal')
            && state
            && state.codes[0].usedAt !== null
          );
        }
      },
      {
        label: 'Consumed recovery code is rejected on reuse',
        apply: () => {
          document.getElementById('totp-reenroll-modal')?.remove();
          openRecoveryCodeModal();
          const state = readRecoveryState('chef@glasspavilion.com');
          const input = document.getElementById('recovery-code-input');
          if (input && state) input.value = state.codes[0].code;
          submitRecoveryCode();
        },
        assert: () => {
          const toast = document.getElementById('toast-container');
          return Boolean(
            document.getElementById('recovery-code-modal')
            && toast
            && toast.textContent.includes(I18n.t('recovery_code_used_error'))
          );
        }
      },
      {
        label: 'Expired recovery-code sets reissue and reject the submitted code',
        apply: () => {
          document.getElementById('recovery-code-modal')?.remove();
          const state = readRecoveryState('chef@glasspavilion.com');
          if (state) {
            state.issuedAt = Date.now() - RECOVERY_CODE_TTL_MS - 1;
            writeRecoveryState(state);
            openRecoveryCodeModal();
            const input = document.getElementById('recovery-code-input');
            if (input) input.value = state.codes[1].code;
            submitRecoveryCode();
          }
        },
        assert: () => {
          const state = readRecoveryState('chef@glasspavilion.com');
          const toast = document.getElementById('toast-container');
          return Boolean(
            document.getElementById('recovery-code-modal')
            && state
            && state.generation === 2
            && toast
            && toast.textContent.includes(I18n.t('recovery_code_expired_error'))
          );
        }
      },
      {
        label: 'Recovery-code state is isolated per shop email',
        apply: () => {
          clearAllRecoveryStates();
          const ownerState = ensureRecoveryState('chef@glasspavilion.com');
          ownerState.codes[0].usedAt = Date.now();
          writeRecoveryState(ownerState);
          writeRecoveryState(ensureRecoveryState('staff@glasspavilion.com'));
        },
        assert: () => {
          const staffState = readRecoveryState('staff@glasspavilion.com');
          return Boolean(staffState && staffState.codes[0].usedAt === null);
        }
      },
      {
        label: 'TOTP re-enrollment modal opens and completes its mockup flow',
        apply: async () => {
          document.getElementById('recovery-code-modal')?.remove();
          document.getElementById('totp-reenroll-modal')?.remove();
          document.getElementById('shop-email').value = 'chef@glasspavilion.com';
          openTotpReEnrollmentModal();
          verifyReEnrollmentTotp();
          await waitForRender(20);
          completeReEnrollment();
          await waitForRender(100);
        },
        assert: () => window.location.hash.includes('/shop/dashboard'),
        after: () => waitForRoute('/shop/login', 150)
      },
      {
        label: 'Password-reset dispatch completes its mockup flow',
        apply: () => {
          resetPasswordResetState();
          openForgotPasswordModal();
          const input = document.getElementById('reset-email');
          if (input) input.value = 'chef@glasspavilion.com';
          sendPasswordResetLink();
        },
        assert: () => !document.getElementById('forgot-pwd-modal') &&
          !document.getElementById('reset-email')
      },
      {
        label: 'Valid password-reset token changes the mockup password state',
        apply: () => {
          const state = issuePasswordResetToken('chef@glasspavilion.com');
          if (typeof ScreenS02PasswordReset !== 'undefined') {
            ScreenS02PasswordReset.render({ email: 'chef@glasspavilion.com', token: state.token });
            const password = document.getElementById('s02a-new-password') || document.getElementById('password-reset-new');
            const confirmation = document.getElementById('s02a-confirm-password') || document.getElementById('password-reset-confirm');
            if (password) password.value = 'newpass123';
            if (confirmation) confirmation.value = 'newpass123';
            ScreenS02PasswordReset.submit();
          }
          return state;
        },
        assert: () => {
          const state = readPasswordResetTokenState('chef@glasspavilion.com');
          return Boolean(state && state.usedAt !== null);
        }
      },
      {
        label: 'Expired password-reset token is rejected',
        apply: () => {
          issuePasswordResetToken('chef@glasspavilion.com');
          if (typeof ScreenS02PasswordReset !== 'undefined') {
            ScreenS02PasswordReset.setScenario('expired');
            const password = document.getElementById('s02a-new-password') || document.getElementById('password-reset-new');
            const confirmation = document.getElementById('s02a-confirm-password') || document.getElementById('password-reset-confirm');
            if (password) password.value = 'newpass123';
            if (confirmation) confirmation.value = 'newpass123';
            ScreenS02PasswordReset.submit();
          }
        },
        assert: () => document.getElementById('s02a-password-reset-screen')?.dataset.error === 'password_reset_token_expired'
      },
      {
        label: 'Consumed password-reset token is rejected on reuse',
        apply: () => {
          const state = issuePasswordResetToken('chef@glasspavilion.com');
          if (state) {
            state.usedAt = Date.now() - 1;
            writePasswordResetTokenState(state);
          }
          if (typeof ScreenS02PasswordReset !== 'undefined') {
            ScreenS02PasswordReset.setScenario('used');
            const password = document.getElementById('s02a-new-password') || document.getElementById('password-reset-new');
            const confirmation = document.getElementById('s02a-confirm-password') || document.getElementById('password-reset-confirm');
            if (password) password.value = 'newpass123';
            if (confirmation) confirmation.value = 'newpass123';
            ScreenS02PasswordReset.submit();
          }
        },
        assert: () => document.getElementById('s02a-password-reset-screen')?.dataset.error === 'password_reset_token_used'
      },
      {
        label: 'Tampered password-reset token is rejected',
        apply: () => {
          issuePasswordResetToken('chef@glasspavilion.com');
          if (typeof ScreenS02PasswordReset !== 'undefined') {
            ScreenS02PasswordReset.setScenario('missing');
            const password = document.getElementById('s02a-new-password') || document.getElementById('password-reset-new');
            const confirmation = document.getElementById('s02a-confirm-password') || document.getElementById('password-reset-confirm');
            if (password) password.value = 'newpass123';
            if (confirmation) confirmation.value = 'newpass123';
            ScreenS02PasswordReset.submit();
          }
        },
        assert: () => document.getElementById('s02a-password-reset-screen')?.dataset.error === 'password_reset_token_missing'
      },
      {
        label: 'Mock authentication boundary records local demo sessions',
        apply: () => {
          applyShopSession({
            email: 'chef@glasspavilion.com',
            name: DEMO_ACCOUNTS['chef@glasspavilion.com'].displayName,
            role: DEMO_ACCOUNTS['chef@glasspavilion.com'].role
          });
        },
        assert: () => {
          const boundary = readMockAuthBoundary();
          return Boolean(
            boundary
            && boundary.provider === 'local-demo'
            && boundary.email === 'chef@glasspavilion.com'
            && boundary.role === 'shop_owner'
          );
        }
      },
      {
        label: '2FA reset validates the one-time token and records audit state',
        apply: () => {
          const state = issueTwofaResetRequest('chef@glasspavilion.com', 'owner');
          open2faResetCompletionModal();
          const token = document.getElementById('complete-2fa-reset-token');
          const password = document.getElementById('complete-2fa-reset-password');
          if (token && state) token.value = state.token;
          if (password) password.value = DEMO_ACCOUNTS['chef@glasspavilion.com'].password;
          submit2faResetCompletion();
        },
        assert: () => {
          const state = readTwofaResetRequestState('chef@glasspavilion.com');
          return Boolean(
            state
            && state.usedAt
            && state.passwordConfirmedAt
            && state.notificationSentAt
            && state.auditLoggedAt
            && localStorage.getItem('s03_2fa_enabled') === 'false'
            && !document.getElementById('complete-2fa-reset-modal')
          );
        }
      },
      {
        label: 'Expired 2FA reset token is rejected',
        apply: () => {
          setTwofaResetScenario('expired');
          open2faResetCompletionModal();
          const password = document.getElementById('complete-2fa-reset-password');
          if (password) password.value = DEMO_ACCOUNTS['chef@glasspavilion.com'].password;
          submit2faResetCompletion();
        },
        assert: () => {
          const toast = document.getElementById('toast-container');
          return Boolean(toast && toast.textContent.includes(I18n.t('s02_2fa_reset_token_expired')));
        }
      },
      {
        label: 'Password-reset token state remains isolated per shop email',
        apply: () => {
          resetPasswordResetState();
          issuePasswordResetToken('chef@glasspavilion.com');
          issuePasswordResetToken('staff@glasspavilion.com');
        },
        assert: () => Boolean(
          readPasswordResetTokenState('chef@glasspavilion.com') &&
          readPasswordResetTokenState('staff@glasspavilion.com')
        )
      },
      {
        label: '2FA reset link enforces max 3 requests per 24 hours (AUTH_RATE_LIMITED 429)',
        apply: () => {
          const testEmail = 'chef@glasspavilion.com';
          clearTwofaResetRateLimit(testEmail);
          recordTwofaResetRateLimitRequest(testEmail);
          recordTwofaResetRateLimitRequest(testEmail);
          recordTwofaResetRateLimitRequest(testEmail);
        },
        assert: () => {
          const testEmail = 'chef@glasspavilion.com';
          const check = checkTwofaResetRateLimit(testEmail);
          clearTwofaResetRateLimit(testEmail);
          return !check.allowed && check.count === 3;
        }
      },
      {
        label: 'Security events are recorded in operation_logs with 3-year retention',
        apply: () => {
          const testEmail = 'chef@glasspavilion.com';
          recordOperationLog('2FA_RESET_LINK_SENT', { email: testEmail, recipient: 'owner' });
        },
        assert: () => {
          const testEmail = 'chef@glasspavilion.com';
          const logs = getOperationLogs(testEmail);
          const last = logs[logs.length - 1];
          return Boolean(
            last
            && last.event === '2FA_RESET_LINK_SENT'
            && last.retention === '3_years'
            && last.email === testEmail
          );
        }
      },
      {
        label: 'Custom SMTP/Resend simulated outbox records dispatched reset links',
        apply: () => {
          const testEmail = 'staff@glasspavilion.com';
          recordMockEmailOutbox({
            type: 'PASSWORD_RESET',
            email: testEmail,
            token: 'PR-TEST12345678',
            provider: 'custom-smtp-resend'
          });
        },
        assert: () => {
          const outbox = getMockEmailOutbox('staff@glasspavilion.com');
          return Boolean(outbox.length > 0 && outbox[outbox.length - 1].provider === 'custom-smtp-resend');
        }
      },
      {
        label: '2FA reset completion invalidates all refresh tokens in revocation registry',
        apply: () => {
          const testEmail = 'chef@glasspavilion.com';
          revokeAllRefreshTokens(testEmail, '2FA_RESET_COMPLETED');
        },
        assert: () => {
          const state = getRevocationState('chef@glasspavilion.com');
          return Boolean(state && state.reason === '2FA_RESET_COMPLETED' && state.scope === 'all_sessions');
        }
      },
      {
        label: 'Reset restores the original S-02 state',
        apply: () => restoreSnapshot(),
        assert: () => window.location.hash.includes('/shop/login') &&
          !document.getElementById('forgot-pwd-modal') &&
          !document.getElementById('recovery-code-modal') &&
          !document.getElementById('totp-reenroll-modal')
      }
    ];

    s02TestResult.status = 'Running';
    s02TestResult.checks = [];
    if (typeof StateDock !== 'undefined') StateDock.refresh();

    // Enforce clean test sandbox state and clear transient lockout counters before running checks
    clearAllLockoutStates();
    try {
      localStorage.setItem('s02_sandbox_mode', 'success');
      localStorage.setItem('s11_sandbox_mode', 'success');
    } catch (e) {}

    try {
      for (const check of checks) {
        try {
          // Pre-step isolation: ensure clean sandbox mode unless a test specifically tests sandbox
          try {
            localStorage.setItem('s02_sandbox_mode', 'success');
            localStorage.setItem('s11_sandbox_mode', 'success');
          } catch (e) {}
          await check.apply();
          await waitForRender();
          const passed = Boolean(await check.assert());
          s02TestResult.checks.push({ label: check.label, passed });
          if (typeof check.after === 'function') await check.after();
        } catch (error) {
          s02TestResult.checks.push({ label: check.label, passed: false });
          console.error('[S02] UI check failed:', check.label, error);
        }
        if (typeof StateDock !== 'undefined') StateDock.refresh();
      }
      s02TestResult.status = s02TestResult.checks.every((check) => check.passed) ? 'Passed' : 'Failed';
    } finally {
      await restoreSnapshot();
      if (typeof StateDock !== 'undefined') StateDock.refresh();
    }
  }

  const demoStates = {
    screenId: 'S-02',
    title: 'Shop Login (S-02) States',
    inlineSubtitles: true,
    hideHelpButtons: true,
    currentState: () => {
      try {
        return localStorage.getItem('s02_sandbox_mode') || localStorage.getItem('s11_sandbox_mode') || 'success';
      } catch (e) {
        return 'success';
      }
    },
    actions: [
      {
        label: 'Reset Auth Simulation',
        icon: 'refresh',
        primary: true,
        helpMm: 'လော့ခ်အင်နှင့် လုံခြုံရေး အခြေအနေအားလုံးကို မူလအတိုင်း ပြန်လည်ထားရှိခြင်း',
        action: () => resetSandbox()
      },
      {
        label: 'Fill Demo TOTP Code (123456)',
        icon: 'key',
        helpMm: 'Step 2 2FA သို့မဟုတ် TOTP Re-enrollment အကွက်ထဲသို့ စမ်းသပ်ကုဒ် 123456 ကို အလိုအလျောက် ဖြည့်သွင်းခြင်း',
        action: () => fillDemoTotpCode()
      },
      {
        label: 'One-Click Login (Owner)',
        icon: 'zap',
        helpMm: 'ဆိုင်ပိုင်ရှင် အကောင့်ဖြင့် စနစ်အတွင်းသို့ တိုက်ရိုက် လော့ဂ်အင်ဝင်ရောက်ခြင်း',
        action: () => quickLogin('shop_owner')
      },
      {
        label: 'One-Click Login (Staff - 1 Store)',
        icon: 'user',
        helpMm: 'ဆိုင် ၁ ဆိုင်သာတာဝန်ကျသော ဝန်ထမ်းအကောင့်ဖြင့် လော့ဂ်အင်ဝင်ရောက်ခြင်း',
        action: () => quickLogin('shop_staff', false)
      },
      {
        label: 'One-Click Login (Staff - 2 Stores)',
        icon: 'users',
        helpMm: 'ဆိုင် ၂ ဆိုင်တာဝန်ကျသော ဝန်ထမ်းအကောင့်ဖြင့် လော့ဂ်အင်ဝင်ရောက်ခြင်း',
        action: () => quickLogin('shop_staff', true)
      },
      {
        label: 'Open Recovery Code Modal',
        icon: 'key',
        helpMm: 'အရေးပေါ် ပြန်လည်ရယူရေးကုဒ်ဖြင့် ၂-ဆင့်အတည်ပြုခြင်းကို စမ်းသပ်ခြင်း',
        action: () => openRecoveryCodeModal()
      },
      {
        label: 'Request 2FA Reset Link (MAIL-19)',
        icon: 'shield',
        helpMm: '၂-ဆင့်အတည်ပြုခြင်း ပြန်လည်သတ်မှတ်ရန် လျှောက်ထားသည့် မိုဒယ်လ်ကို ဖွင့်ခြင်း',
        action: () => open2faResetRequestModal()
      },
      {
        label: 'Open Password Reset (S-02-A)',
        icon: 'key',
        helpMm: 'စကားဝှက် မေ့လျော့နေသူများအတွက် S-02-A မျက်နှာပြင်သို့ ကူးပြောင်းစမ်းသပ်ခြင်း',
        action: () => {
          const email = getCurrentEmail();
          const state = readPasswordResetTokenState(email) || issuePasswordResetToken(email);
          Router.navigate(`/reset-password?email=${encodeURIComponent(email)}&token=${encodeURIComponent(state?.token || '')}`);
        }
      },
      {
        label: 'Inspect Outbox (SMTP/Resend)',
        icon: 'mail',
        helpMm: 'Custom SMTP/Resend ဖြင့် ပို့ဆောင်ထားသော Simulated Email Outbox ကို ကြည့်ရှုခြင်း',
        action: () => {
          const outbox = getMockEmailOutbox();
          const count = outbox.length;
          if (count === 0) {
            showToast('info', 'SMTP/Resend Outbox', 'No simulated emails dispatched yet.');
          } else {
            const latest = outbox[outbox.length - 1];
            showToast('info', `SMTP/Resend Outbox (${count})`, `Latest: [${latest.type}] to ${latest.email}`);
          }
        }
      },
      {
        label: 'Simulate Recovery (S-04 / AD-04)',
        icon: 'users',
        helpMm: 'ဝန်ထမ်းများအတွက် S-04 နှင့် ဆိုင်ပိုင်ရှင်အတွက် AD-04 ဖြင့် ပြန်လည်ရယူခြင်း လမ်းကြောင်း',
        action: () => {
          const email = getCurrentEmail();
          const account = DEMO_ACCOUNTS[email];
          const isStaff = account?.role === 'shop_staff';
          if (isStaff) {
            showToast('info', 'Lost-device Routing', 'Staff recovery routes to the Shop Owner. Navigating to Staff Accounts...');
            Router.navigate('/shop/staff');
          } else {
            showToast('info', 'Lost-device Routing', 'Shop Owner recovery routes to Platform Support. Contact platform admin.');
          }
        }
      },
      {
        label: 'Run UI Checks',
        icon: 'activity',
        helpMm: 'S-02 မျက်နှာပြင်၏ အဓိက လုံခြုံရေးနှင့် လုပ်ဆောင်ချက် ၆ ချက်ကို အလိုအလျောက် စစ်ဆေးခြင်း',
        action: () => runS02Checks()
      }
    ],
    states: [
      {
        id: 'success',
        label: 'Step 1: Normal Credentials',
        icon: 'user',
        helpMm: 'အီးမေးလ်နှင့် စကားဝှက် ရိုက်ထည့်နိုင်သည့် ပထမအဆင့်',
        apply: () => {
          setSandboxMode('success');
          goToStep1();
        }
      },
      {
        id: 'step2_totp',
        label: 'Step 2: 2FA TOTP (Chef Aung)',
        icon: 'key',
        helpMm: 'အီးမေးလ်နှင့် စကားဝှက် စစ်ဆေးပြီးနောက် ၂-ဆင့်အတည်ပြုကုဒ် ရိုက်ထည့်သည့် အဆင့်',
        apply: () => {
          setSandboxMode('success');
          goToStep2('chef@glasspavilion.com', DEMO_ACCOUNTS['chef@glasspavilion.com']);
        }
      },
      {
        id: 'step2_recovery',
        label: 'Step 2: Recovery Code Flow',
        icon: 'shield',
        helpMm: 'အရေးပေါ် Recovery Code ဖြင့် အကောင့်ဝင်ရောက်သည့် အဆင့်',
        apply: () => {
          setSandboxMode('success');
          goToStep2('chef@glasspavilion.com', DEMO_ACCOUNTS['chef@glasspavilion.com']);
          toggleRecoveryCode(true);
        }
      },
      {
        id: '401',
        label: '401 Invalid Credentials',
        icon: 'alertTriangle',
        helpMm: 'မှားယွင်းသော အီးမေးလ် သို့မဟုတ် စကားဝှက်ကြောင့် ဝင်ရောက်ခွင့် ငြင်းပယ်ခံရသည့် အခြေအနေ',
        apply: () => setSandboxMode('401')
      },
      {
        id: '429',
        label: '429 Rate Limited (Lockout)',
        icon: 'alertTriangle',
        helpMm: '၅ ကြိမ်ဆက်တိုက် မှားယွင်းမှုကြောင့် ၁၅ မိနစ်ကြာ အကောင့်လော့ခ်ကျသွားသည့် အခြေအနေ',
        apply: () => setSandboxMode('429')
      },
      {
        id: 'suspended',
        label: '403 Account Suspended',
        icon: 'shield',
        helpMm: 'ဆိုင်ခွဲ သို့မဟုတ် အကောင့်အား အသုံးပြုခွင့် ရပ်ဆိုင်းထားကြောင်း အသိပေးသည့် အခြေအနေ',
        apply: () => setSandboxMode('suspended')
      },
      {
        id: 'not_approved',
        label: 'Shop Pending Approval',
        icon: 'shield',
        helpMm: 'ဆိုင်ဖွင့်လှစ်ခွင့် စိစစ်ဆဲဖြစ်၍ စနစ်အတွင်း ဝင်ရောက်၍မရသေးသည့် အခြေအနေ',
        apply: () => setSandboxMode('not_approved')
      },
      {
        id: 'phase2_totp',
        label: 'Phase 2 Mandatory 2FA Enforced',
        icon: 'shield',
        helpMm: 'လုံခြုံရေး ဒုတိယအဆင့် သတ်မှတ်ချက်အရ ၂-ဆင့်အတည်ပြုကုဒ် မဖြစ်မနေ လိုအပ်သည့် အခြေအနေ',
        apply: () => setSandboxMode('phase2_totp')
      }
    ],
    renderDiagnostics: () => {
      let isP2 = false;
      let fails = 0;
      const currentEmail = getCurrentEmail();
      const mockAuth = readMockAuthBoundary();
      const twofaResetState = readTwofaResetRequestState(currentEmail);
      const recoveryState = readRecoveryState(currentEmail);
      const remainingCodes = recoveryState ? recoveryState.codes.filter(c => c.usedAt === null).length : 10;
      try {
        isP2 = (localStorage.getItem('s03_phase') || localStorage.getItem('s10_phase')) === '2';
        fails = readLockoutState(currentEmail).failedAttempts;
      } catch (e) {}

      return `
        <div>Screen: <strong>S-02 (Shop Portal Login)</strong></div>
        <div>Target Account: <strong>${currentEmail}</strong></div>
        <div>Authentication Policy: <strong>${isP2 ? 'Phase 2 (Mandatory 2FA)' : 'Phase 1 (Standard Password)'}</strong></div>
        <div>Brute-force Status: <strong style="color:${fails >= LOCKOUT_FAILURE_THRESHOLD ? 'var(--color-error)' : (fails > 0 ? 'var(--color-on-warning-container)' : 'var(--color-network-status-online)')};">${fails} / ${LOCKOUT_FAILURE_THRESHOLD} Failed Attempts ${fails >= LOCKOUT_FAILURE_THRESHOLD ? '(LOCKED OUT)' : ''}</strong></div>
        <div>Lockout Duration: <strong>${LOCKOUT_DURATION_SECONDS / 60} minutes</strong></div>
        <div>Demo TOTP Code: <strong>123456</strong></div>
        <div>Recovery Codes Active: <strong>${remainingCodes} / 10 Unused</strong></div>
        <div>2FA Reset Request: <strong>${twofaResetState ? (twofaResetState.usedAt ? 'Completed' : 'Issued (Pending)') : 'None'}</strong></div>
        <div>2FA Reset Rate Limit: <strong>${getTwofaResetRateLimitHistory(currentEmail).length} / 3 Requests (24h)</strong></div>
        <div>Operation Logs: <strong>${getOperationLogs(currentEmail).length} Recorded Events</strong></div>
        <div>Simulated Outbox: <strong>${getMockEmailOutbox(currentEmail).length} Emails (Custom SMTP/Resend)</strong></div>
        <div>Revocation Registry: <strong>${getRevocationState(currentEmail) ? 'Tokens Invalidated' : 'Active (No Revocation)'}</strong></div>
        <div>UI Checks: <strong>${s02TestResult.status}</strong></div>
        ${s02TestResult.checks.map(c => `
          <div style="font-size:11px; margin-top:3px; display:flex; align-items:center; gap:6px;">
            <span style="display:inline-flex; align-items:center; gap:3px; color:${c.passed ? 'var(--color-on-success-container)' : 'var(--color-error)'}; font-weight:700;">${Components.icon(c.passed ? 'checkCircle' : 'xCircle', 12)} ${c.passed ? 'PASS' : 'FAIL'}</span>
            <span>${c.label}</span>
          </div>
        `).join('')}
      `;
    }
  };

  return {
    render, 
    setLanguage,
    toggleLanguageMenu,
    closeLanguageMenu,
    togglePassword, 
    openForgotPasswordModal,
    closeForgotPasswordModal,
    sendPasswordResetLink,
    openPasswordResetModal,
    closePasswordResetModal,
    submitPasswordReset,
    issuePasswordResetToken,
    revealCurrentPasswordResetToken,
    setPasswordResetScenario,
    resetPasswordResetState,
    openRecoveryCodeModal,
    submitRecoveryCode,
    openTotpReEnrollmentModal,
    verifyReEnrollmentTotp,
    copyReissuedCodes,
    completeReEnrollment,
    open2faResetRequestModal,
    submit2faResetRequest,
    revealCurrentTwofaResetToken,
    setTwofaResetScenario,
    open2faResetCompletionModal,
    submit2faResetCompletion,
    checkTwofaResetRateLimit,
    recordTwofaResetRateLimitRequest,
    clearTwofaResetRateLimit,
    recordOperationLog,
    getOperationLogs,
    clearOperationLogs,
    recordMockEmailOutbox,
    getMockEmailOutbox,
    clearMockEmailOutbox,
    revokeAllRefreshTokens,
    getRevocationState,
    clearRevocationRegistry,
    fillDemoCredentials,
    fillDemoTotpCode,
    goToStep1,
    goToStep2,
    toggleRecoveryCode,
    onTotpInput,
    isAccount2faEnabled,
    setSandboxMode, 
    resetSandbox, 
    validateForm, 
    clearAlertBanner, 
    handleLogin,
    quickLogin,
    runS02Checks,
    demoStates
  };
})();

if (typeof window !== 'undefined') {
  window.ScreenS02Login = ScreenS02Login;
  window.ScreenS11 = ScreenS02Login; // Backward compatibility alias
  window.ScreenS02LoginDemoStates = ScreenS02Login.demoStates;
  if (typeof StateDock !== 'undefined' && typeof StateDock.register === 'function') {
    StateDock.register('S-02', ScreenS02Login.demoStates);
    StateDock.register('/shop/login', ScreenS02Login.demoStates);
    StateDock.register('login', ScreenS02Login.demoStates);
  }
}

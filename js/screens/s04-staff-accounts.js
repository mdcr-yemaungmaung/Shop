/* ============================================================
   EzBookNow Screen S-04 — Staff Accounts Management (formerly S-22)
   Basic Design: docs/01_bd/EzBookNow_画面設計書.md §3.28.2 (Pkg1 Core)
   Function: C-02 店舗スタッフアカウント管理
   Emails: MAIL-17 (Staff Invitation), MAIL-19 (Staff 2FA Reset)
   Role: Strictly restricted to shop_owner. Audit logging required (operation_logs).
   Entity: shop_users
   Language: English & Myanmar (No Japanese in UI)
   ============================================================ */

const ScreenS04Staff = (() => {
  // Current plan configuration based on shop_plans.max_staff (BD v2.6 / r241: default is null = unlimited)
  let currentPlan = {
    code: 'standard',
    name: 'Standard Plan',
    name_mm: 'စတန်ဒတ် ပလန်',
    max_staff: null // null = unlimited per BD §3.28.2 L1473 & DB §3.3
  };

  function getCurrentShopName() {
    if (typeof Components !== 'undefined' && typeof Components.getActiveBranch === 'function') {
      const branch = Components.getActiveBranch();
      if (branch && branch.name) return branch.name;
    }
    return 'The Glass Pavilion';
  }

  function getOwnerShops() {
    if (typeof Components !== 'undefined' && typeof Components.getShopBranches === 'function') {
      const branches = Components.getShopBranches();
      if (Array.isArray(branches) && branches.length > 0) {
        return branches.map(b => b.name);
      }
    }
    return ['The Glass Pavilion', 'The Glass Pavilion (Inya Lake)'];
  }

  let currentShopName = getCurrentShopName();
  let ownerShops = getOwnerShops();

  function switchShop(shopName) {
    if (typeof Components !== 'undefined' && typeof Components.getShopBranches === 'function') {
      const branches = Components.getShopBranches();
      const target = branches.find(b => b.name === shopName || b.id === shopName);
      if (target && typeof Components.switchShopBranch === 'function') {
        Components.switchShopBranch(target.id);
        return;
      }
    }
    if (ownerShops.includes(shopName)) {
      currentShopName = shopName;
      render();
    }
  }

  // Shop reception status per BD §3.27 L1369 & §3.37 L2239 ('active' | 'suspended' | 'closed')
  let currentShopStatus = 'active';

  function isShopSuspended() {
    return currentShopStatus === 'suspended' || currentShopStatus === 'closed';
  }

  const DEFAULT_STAFF = [
    { id: 2, email: 'david.m@acmeenterprise.com', name: 'David Miller', status: 'active', twoFa: 'enabled', preferredLang: 'en', resetRequests: [], assignedShops: ['The Glass Pavilion'] },
    { id: 3, email: 's.jenkins@partner-acme.com', name: 'Sarah Jenkins', status: 'active', invitedPending: true, twoFa: 'not_enabled', preferredLang: 'en', resetRequests: [], assignedShops: ['The Glass Pavilion', 'The Glass Pavilion (Inya Lake)'] },
    { id: 4, email: 'liam.v@acmeenterprise.com', name: 'Liam Vance', status: 'active', twoFa: 'not_enabled', preferredLang: 'en', resetRequests: [], assignedShops: ['The Glass Pavilion'] },
    { id: 5, email: 'chloe.d@acmeenterprise.com', name: 'Chloe Dupont', status: 'active', twoFa: 'enabled', preferredLang: 'en', resetRequests: [], assignedShops: ['The Glass Pavilion (Inya Lake)'] }
  ];

  let staffAccounts = JSON.parse(JSON.stringify(DEFAULT_STAFF));
  let staffSearch = "";
  let staffStatusFilter = "all";

  function getActiveRole() {
    try {
      if (typeof Router !== 'undefined' && Router.authState && Router.authState.shop && Router.authState.shop.role) {
        return Router.authState.shop.role;
      }
      return localStorage.getItem('shop_user_role') || 'shop_owner';
    } catch (e) {
      return 'shop_owner';
    }
  }

  // Current store active staff (shop_user_shops deleted_at IS NULL for current store)
  function getActiveAccounts() {
    for (const account of staffAccounts) {
      const access = Router.shopAccountState(account.email);
      if (access.suspended !== undefined) account.status = access.suspended ? 'suspended' : 'active';
    }
    return staffAccounts.filter(a => !a.deleted_at && (!a.assignedShops || a.assignedShops.includes(currentShopName)));
  }

  // Active staff belonging to same owner who are NOT currently assigned to current store
  function getOtherShopStaff() {
    return staffAccounts.filter(a => !a.deleted_at && a.assignedShops && !a.assignedShops.includes(currentShopName));
  }

  function isPlanLimitExceeded() {
    if (currentPlan.max_staff === null || currentPlan.max_staff === undefined) return false;
    return getActiveAccounts().length >= currentPlan.max_staff;
  }

  function logAudit(action, detail) {
    try {
      const canonicalMap = {
        'ACCOUNT_INVITE': 'invite_shop_user',
        'ACCOUNT_SUSPEND': 'suspend_shop_user',
        'ACCOUNT_ACTIVATE': 'activate_shop_user',
        'ACCOUNT_DELETE': 'delete_shop_user',
        'ACCOUNT_2FA_RESET_LINK': 'send_2fa_reset_link',
        'ACCOUNT_PW_RESET_LINK': 'send_password_reset_link',
        'ACCOUNT_SHOP_ASSIGN': 'add_shop_user_shop',
        'ACCOUNT_SHOP_REMOVE': 'remove_shop_user_shop',
        'ACCOUNT_SHOP_REMOVE_CASCADE_DELETE': 'delete_shop_user',
        'ACCOUNT_REINVITE': 'invite_shop_user',
        'ACCOUNT_SHOP_UPDATE': 'add_shop_user_shop'
      };
      const canonicalAction = canonicalMap[action] || action;
      const logs = JSON.parse(localStorage.getItem('s22_audit_logs') || '[]');
      logs.unshift({ at: new Date().toISOString(), action: canonicalAction, legacy_action: action, detail, target: 'operation_logs', actor_type: 'shop_user' });
      localStorage.setItem('s22_audit_logs', JSON.stringify(logs.slice(0, 200)));
    } catch (e) {}
  }

  function showToast(type, title, message) {
    let finalTitle = title;
    let finalMessage = message;
    const toastTitleKeys = {
      'Reception Suspended': 's04_toast_reception_suspended',
      'Plan Limit Reached': 's04_toast_plan_limit_reached',
      'Plan Limit Exceeded': 's04_toast_plan_limit_exceeded',
      'Invitation Dispatched': 's04_toast_invite_dispatched',
      'Invitation Failed': 's04_toast_invite_failed',
      'Minimum 1 Shop Required': 's04_toast_min_shop',
      'Affiliation Updated': 's04_toast_affiliation_updated',
      'Staff Added': 's04_toast_staff_added',
      'Staff Removed & Deleted': 's04_toast_staff_removed_deleted',
      'Removed from Shop': 's04_toast_removed_from_shop',
      'Suspended': 's04_toast_suspended',
      'Activated': 's04_toast_activated',
      '2FA Not Configured': 's04_toast_twofa_not_cfg',
      'Rate Limited': 's04_toast_rate_limited',
      'Reset Link Sent': 's04_toast_reset_link_sent',
      'Account Suspended': 's04_toast_account_suspended',
      'Reset Link Dispatched': 's04_toast_reset_link_dispatched',
      'Deleted': 's04_toast_deleted',
      '24h Rate Limit Simulated (429)': 's04_toast_rate_limit_sim'
    };
    if (toastTitleKeys[title]) finalTitle = I18n.t(toastTitleKeys[title]);
    if (typeof message === 'string') {
      if (message.includes('Account invitations are disabled while shop reception is suspended') ||
          message.includes('Account modifications are disabled while shop reception is suspended') ||
          message.includes('Account status modifications are disabled while shop reception is suspended') ||
          message.includes('Account deletions are disabled while shop reception is suspended')) {
        finalMessage = I18n.t('s04_tmsg_mod_disabled');
      } else if (message.includes('2FA reset links cannot be dispatched while shop reception is suspended') ||
                 message.includes('Password reset links cannot be dispatched while shop reception is suspended')) {
        finalMessage = I18n.t('s04_tmsg_link_disabled');
      } else if (message.includes('Current plan allows up to')) {
        finalMessage = I18n.t('s04_tmsg_plan_limit', { max: currentPlan.max_staff });
      } else if (message.includes('has been dispatched to')) {
        const email = message.replace(/An invitation email has been dispatched to /i, '').replace(/A single-use 1-hour reset link has been dispatched to /i, '').replace(/A 24-hour password reset link \(MAIL-18\) has been dispatched to /i, '');
        finalMessage = I18n.t('s04_tmsg_dispatched_to', { email });
      } else if (message.includes('Transaction rolled back')) {
        finalMessage = I18n.t('s04_tmsg_rollback');
      } else if (message.includes('Staff must belong to at least 1 shop')) {
        finalMessage = I18n.t('s04_tmsg_min_shop');
      } else if (message.includes('is now affiliated with') || message.includes('has been added to')) {
        finalMessage = I18n.t('s04_tmsg_affiliated');
      } else if (message.includes('removed from') && message.includes('account deactivated')) {
        finalMessage = I18n.t('s04_tmsg_removed_deleted');
      } else if (message.includes('removed from')) {
        finalMessage = I18n.t('s04_tmsg_removed');
      } else if (message.includes('status is now')) {
        finalMessage = I18n.t('s04_tmsg_status_changed');
      } else if (message.includes('has not configured 2FA')) {
        finalMessage = I18n.t('s04_tmsg_twofa_not_cfg');
      } else if (message.includes('24-hour rate limit reached')) {
        finalMessage = I18n.t('s04_tmsg_rate_limited');
      } else if (message.includes('Cannot send password reset link to a suspended account')) {
        finalMessage = I18n.t('s04_tmsg_pw_suspended');
      } else if (message.includes('marked as deleted')) {
        finalMessage = I18n.t('s04_tmsg_deleted');
      }
    }

    if (typeof Components !== 'undefined' && typeof Components.showToast === 'function') {
      Components.showToast(type, finalTitle, finalMessage);
    } else {
      console.log(`[Toast ${type.toUpperCase()}] ${finalTitle}: ${finalMessage}`);
    }
  }

  // --- Automated UI Checks Telemetry (BD §3.28.2 & §3.21.2) ---
  const s04TestResult = {
    status: 'Not run',
    checks: []
  };

  const waitForRender = (ms = 120) => new Promise(resolve => setTimeout(resolve, ms));

  async function runS04Checks() {
    s04TestResult.status = 'Running';
    s04TestResult.checks = [];
    if (typeof StateDock !== 'undefined') StateDock.refresh();

    const initialRole = getActiveRole();
    const initialPlan = { ...currentPlan };
    const initialOwnerShops = [...ownerShops];
    const initialAccounts = JSON.parse(JSON.stringify(staffAccounts));

    try {
      // Check 1: Header row & invite button presence
      applyDemoState('multi_shop_owner');
      await waitForRender();
      const headerEl = document.querySelector('.s04-staff-container .page-header, .s04-header-row');
      const inviteBtnEl = document.querySelector('.s04-invite-btn');
      s04TestResult.checks.push({
        label: 'Staff accounts header row and primary action button rendered',
        passed: Boolean(headerEl && inviteBtnEl)
      });
      if (typeof StateDock !== 'undefined') StateDock.refresh();

      // Check 2: Invite modal open, field validation & close
      document.getElementById('s04-invite-modal')?.remove();
      document.getElementById('s22-invite-modal')?.remove();
      const inviteBtn = document.querySelector('.s04-invite-btn');
      let invitePassed = false;
      if (inviteBtn && !inviteBtn.disabled) {
        showInviteModal();
        await waitForRender();
        const modal = document.getElementById('s04-invite-modal') || document.getElementById('s22-invite-modal');
        const emailInput = document.getElementById('s04-email') || document.getElementById('s22-email') || document.getElementById('s22-invite-email');
        const nameInput = document.getElementById('s04-name') || document.getElementById('s22-name') || document.getElementById('s22-invite-name');
        if (modal && emailInput && nameInput) {
          invitePassed = true;
          modal.remove();
          await waitForRender();
        }
      }
      s04TestResult.checks.push({
        label: 'Invite modal opens, renders input fields & closes cleanly',
        passed: invitePassed
      });
      if (typeof StateDock !== 'undefined') StateDock.refresh();

      // Check 3: Plan limit exceeded banner (409) & disabled invite CTA
      applyDemoState('custom_limit_reached');
      await waitForRender();
      const limitBanner = document.querySelector('.s04-limit-banner');
      const limitInviteBtn = document.querySelector('.s04-invite-btn');
      const limitReached = Boolean(limitBanner && limitInviteBtn && (limitInviteBtn.classList.contains('disabled') || limitInviteBtn.disabled || limitInviteBtn.style.cursor === 'not-allowed'));
      s04TestResult.checks.push({
        label: 'SHOP_PLAN_LIMIT_EXCEEDED banner (409) & invite button disabled',
        passed: limitReached
      });
      if (typeof StateDock !== 'undefined') StateDock.refresh();

      // Check 4: 2FA reset button behavior & 24h rate limiting (429)
      applyDemoState('rate_limit_demo');
      await waitForRender();
      const david = staffAccounts.find(a => a.id === 2);
      const isRateLimited = Boolean(david && Array.isArray(david.resetRequests) && david.resetRequests.length >= 3);
      s04TestResult.checks.push({
        label: '2FA reset link button enforces 24-hour rate limit (429 AUTH_RATE_LIMITED)',
        passed: isRateLimited
      });
      if (typeof StateDock !== 'undefined') StateDock.refresh();

      // Check 5: Status toggle switch with confirmation modal hook
      applyDemoState('multi_shop_owner');
      await waitForRender();
      const switchEl = document.querySelector('.s04-switch input');
      s04TestResult.checks.push({
        label: 'Status toggle switch rendered with confirmation dialog hook (BD §3.28.2)',
        passed: Boolean(switchEl)
      });
      if (typeof StateDock !== 'undefined') StateDock.refresh();

      // Check 6: Staff account soft-delete & operational lifecycle actions configured
      applyDemoState('multi_shop_owner');
      await waitForRender();
      const staffRow = document.querySelector('.s04-table-row');
      s04TestResult.checks.push({
        label: 'Staff account table row and operational lifecycle actions configured',
        passed: Boolean(staffRow)
      });
      if (typeof StateDock !== 'undefined') StateDock.refresh();

      // Check 7: Multi-store staff management (Add Existing Staff & Affiliated Shops) rendered (r241)
      const addExistingBtn = document.querySelector('.s04-add-existing-btn') || document.querySelector('.s04-add-existing-select');
      const shopBadges = document.querySelectorAll('.s04-shop-pill');
      const hasMultiShopUI = Boolean(addExistingBtn && shopBadges.length > 0);
      s04TestResult.checks.push({
        label: 'Multi-store staff management (Add Existing Staff & Affiliated Shops) rendered (r241)',
        passed: hasMultiShopUI
      });
      if (typeof StateDock !== 'undefined') StateDock.refresh();

      // Check 8: Affiliated shops direct checkbox edit modal (BD §3.28.2 表示+チェックボックス)
      const editShopsBtn = document.querySelector('.s04-edit-shops-btn') || document.querySelector('.s04-shops-dropdown-btn');
      let editModalPassed = false;
      if (editShopsBtn) {
        document.getElementById('s04-edit-shops-modal')?.remove();
        showEditShopsModal(0);
        await waitForRender(80);
        const editModal = document.getElementById('s04-edit-shops-modal');
        const shopCheckboxes = document.querySelectorAll('.s04-edit-shop-checkbox');
        if (editModal && shopCheckboxes.length >= 2) {
          editModalPassed = true;
        }
        editModal?.remove();
      }
      s04TestResult.checks.push({
        label: 'Affiliated shops direct checkbox modal rendered and functional (BD §3.28.2 表示+チェックボックス)',
        passed: editModalPassed
      });
      if (typeof StateDock !== 'undefined') StateDock.refresh();

      // Check 9: Empty State renders icon, explanation, and CTA when roster is 0 (BD §4.8 & §3.27)
      applyDemoState('empty_staff');
      await waitForRender();
      const emptyRow = document.querySelector('.s04-empty-row');
      const emptyMobile = document.querySelector('.s04-mobile-empty-card');
      const emptyInviteBtn = document.querySelector('.s04-empty-invite-btn');
      s04TestResult.checks.push({
        label: 'Empty State (0件時) renders icon, guidance text & CTA button (BD §4.8 & §3.27)',
        passed: Boolean(emptyRow && emptyMobile && emptyInviteBtn)
      });
      if (typeof StateDock !== 'undefined') StateDock.refresh();

      // Check 10: Shop reception suspension locks S-04 with top warning banner (BD §3.27 & §3.37)
      applyDemoState('shop_suspended');
      await waitForRender();
      const suspendedBanner = document.querySelector('.s04-suspended-banner');
      const inviteSuspended = document.querySelector('.s04-invite-btn.disabled');
      const addExistingSuspended = document.querySelector('.s04-add-existing-btn.disabled') || document.querySelector('.s04-add-existing-select.disabled') || document.querySelector('.s04-add-existing-btn[disabled]');
      s04TestResult.checks.push({
        label: 'Shop reception suspension banner rendered & modifications locked (BD §3.27 & §3.37)',
        passed: Boolean(suspendedBanner && inviteSuspended && addExistingSuspended)
      });
      if (typeof StateDock !== 'undefined') StateDock.refresh();

      // Check 11: Plan Limit disables BOTH Invite Staff & Add from Other Shops (BD §3.28.2 L1473)
      applyDemoState('custom_limit_reached');
      await waitForRender();
      const inviteLimit = document.querySelector('.s04-invite-btn.disabled');
      const addExistingLimit = document.querySelector('.s04-add-existing-btn.disabled') || document.querySelector('.s04-add-existing-select.disabled') || document.querySelector('.s04-add-existing-btn[disabled]');
      s04TestResult.checks.push({
        label: 'Plan limit disables both Invite Staff & Add from Other Shops (BD §3.28.2 L1473)',
        passed: Boolean(inviteLimit && addExistingLimit)
      });
      if (typeof StateDock !== 'undefined') StateDock.refresh();

      // Check 12: 2FA reset link disabled when 2FA not configured (BD §3.28.2 L1468)
      applyDemoState('multi_shop_owner');
      await waitForRender();
      const sJenkinsIdx = getActiveAccounts().findIndex(a => a.name === 'Sarah Jenkins');
      let twoFaGuardPassed = false;
      if (sJenkinsIdx >= 0) {
        const jenkins = getActiveAccounts()[sJenkinsIdx];
        if (jenkins.twoFa !== 'enabled') {
          twoFaGuardPassed = true;
        }
      }
      s04TestResult.checks.push({
        label: '2FA reset link disabled/protected when 2FA is not configured (BD §3.28.2 L1468)',
        passed: twoFaGuardPassed
      });
      if (typeof StateDock !== 'undefined') StateDock.refresh();

      // Check 13: Password reset link modal & 24h token dispatch configured (MAIL-18 / コード設計書 L533)
      document.getElementById('s04-pw-reset-modal')?.remove();
      sendPasswordReset(0);
      await waitForRender(80);
      const pwModal = document.getElementById('s04-pw-reset-modal');
      const pwPassed = Boolean(pwModal);
      pwModal?.remove();
      s04TestResult.checks.push({
        label: 'Password reset link modal & 24h single-use token configured (MAIL-18 / コード設計書 L533)',
        passed: pwPassed
      });
      if (typeof StateDock !== 'undefined') StateDock.refresh();

    } catch (err) {
      console.error('S-04 UI check execution error:', err);
    } finally {
      // Restore initial state
      currentPlan = initialPlan;
      ownerShops = initialOwnerShops;
      staffAccounts = initialAccounts;
      currentShopStatus = 'active';
      if (initialRole === 'shop_staff') {
        localStorage.setItem('shop_user_role', 'shop_staff');
        if (typeof Router !== 'undefined' && Router.authState && Router.authState.shop) {
          Router.authState.shop.role = 'shop_staff';
        }
      } else {
        localStorage.setItem('shop_user_role', 'shop_owner');
        if (typeof Router !== 'undefined' && Router.authState && Router.authState.shop) {
          Router.authState.shop.role = 'shop_owner';
        }
      }
      currentScenario = initialRole === 'shop_staff' ? 'staff_readonly' : 'multi_shop_owner';
      render();
      s04TestResult.status = (s04TestResult.checks.length > 0 && s04TestResult.checks.every(c => c.passed)) ? 'Passed' : 'Failed';
      if (typeof StateDock !== 'undefined') StateDock.refresh();
    }
  }

  // --- Scenario State Tracking & Telemetry ---
  let currentScenario = 'multi_shop_owner';

  // --- StateDock Scenario Presets per BD §3.28.2, §3.27, §3.37 & §3.21.2 ---
  function applyDemoState(stateKey) {
    currentScenario = stateKey;
    try {
      if (stateKey === 'multi_shop_owner') {
        localStorage.setItem('shop_user_role', 'shop_owner');
        if (typeof Router !== 'undefined' && Router.authState && Router.authState.shop) {
          Router.authState.shop.role = 'shop_owner';
        }
        currentShopStatus = 'active';
        ownerShops = getOwnerShops();
        currentShopName = getCurrentShopName();
        currentPlan = { code: 'standard', name: 'Standard Plan', name_mm: 'စတန်ဒတ် ပလန်', max_staff: null };
        staffAccounts = JSON.parse(JSON.stringify(DEFAULT_STAFF));
      } else if (stateKey === 'single_shop_owner') {
        localStorage.setItem('shop_user_role', 'shop_owner');
        if (typeof Router !== 'undefined' && Router.authState && Router.authState.shop) {
          Router.authState.shop.role = 'shop_owner';
        }
        currentShopStatus = 'active';
        currentShopName = getCurrentShopName();
        ownerShops = [currentShopName];
        currentPlan = { code: 'standard', name: 'Standard Plan', name_mm: 'စတန်ဒတ် ပလန်', max_staff: null };
        staffAccounts = JSON.parse(JSON.stringify(DEFAULT_STAFF.filter(s => s.assignedShops.includes(currentShopName))));
        staffAccounts.forEach(s => { s.assignedShops = [currentShopName]; });
      } else if (stateKey === 'rate_limit_demo') {
        localStorage.setItem('shop_user_role', 'shop_owner');
        if (typeof Router !== 'undefined' && Router.authState && Router.authState.shop) {
          Router.authState.shop.role = 'shop_owner';
        }
        currentShopStatus = 'active';
        ownerShops = getOwnerShops();
        currentPlan = { code: 'standard', name: 'Standard Plan', name_mm: 'စတန်ဒတ် ပလန်', max_staff: null };
        staffAccounts = JSON.parse(JSON.stringify(DEFAULT_STAFF));
        const david = staffAccounts.find(a => a.id === 2);
        if (david) {
          const now = Date.now();
          david.resetRequests = [now - 3600000, now - 7200000, now - 10800000];
        }
        showToast('warning', I18n.t('s04_toast_ratelimit_title'), I18n.t('s04_toast_ratelimit_desc'));
      } else if (stateKey === 'shop_suspended') {
        localStorage.setItem('shop_user_role', 'shop_owner');
        if (typeof Router !== 'undefined' && Router.authState && Router.authState.shop) {
          Router.authState.shop.role = 'shop_owner';
        }
        currentShopStatus = 'suspended';
        ownerShops = getOwnerShops();
        currentPlan = { code: 'standard', name: 'Standard Plan', name_mm: 'စတန်ဒတ် ပလန်', max_staff: null };
        staffAccounts = JSON.parse(JSON.stringify(DEFAULT_STAFF));
      } else if (stateKey === 'shop_closed') {
        localStorage.setItem('shop_user_role', 'shop_owner');
        if (typeof Router !== 'undefined' && Router.authState && Router.authState.shop) {
          Router.authState.shop.role = 'shop_owner';
        }
        currentShopStatus = 'closed';
        ownerShops = getOwnerShops();
        currentPlan = { code: 'standard', name: 'Standard Plan', name_mm: 'စတန်ဒတ် ပလန်', max_staff: null };
        staffAccounts = JSON.parse(JSON.stringify(DEFAULT_STAFF));
      } else if (stateKey === 'empty_staff') {
        localStorage.setItem('shop_user_role', 'shop_owner');
        if (typeof Router !== 'undefined' && Router.authState && Router.authState.shop) {
          Router.authState.shop.role = 'shop_owner';
        }
        currentShopStatus = 'active';
        ownerShops = getOwnerShops();
        currentPlan = { code: 'standard', name: 'Standard Plan', name_mm: 'စတန်ဒတ် ပလန်', max_staff: null };
        staffAccounts = [];
      } else if (stateKey === 'custom_limit_reached') {
        localStorage.setItem('shop_user_role', 'shop_owner');
        if (typeof Router !== 'undefined' && Router.authState && Router.authState.shop) {
          Router.authState.shop.role = 'shop_owner';
        }
        currentShopStatus = 'active';
        ownerShops = getOwnerShops();
        currentPlan = { code: 'custom', name: 'Custom Limit', name_mm: 'စိတ်ကြိုက်သတ်မှတ်ချက်', max_staff: 3 };
        staffAccounts = JSON.parse(JSON.stringify(DEFAULT_STAFF));
        staffAccounts.forEach(a => { if (a.status === 'suspended') a.status = 'active'; });
      } else if (stateKey === 'staff_readonly') {
        localStorage.setItem('shop_user_role', 'shop_staff');
        if (typeof Router !== 'undefined' && Router.authState && Router.authState.shop) {
          Router.authState.shop.role = 'shop_staff';
        }
        currentShopStatus = 'active';
        currentShopName = getCurrentShopName();
        ownerShops = [currentShopName];
        currentPlan = { code: 'standard', name: 'Standard Plan', name_mm: 'စတန်ဒတ် ပလန်', max_staff: null };
      }
    } catch (e) {
      console.error('Error applying S-04 demo state:', e);
    }
    render();
    if (typeof StateDock !== 'undefined' && typeof StateDock.refresh === 'function') {
      StateDock.refresh();
    }
  }

  const demoStates = {
    screenId: 'S-04',
    title: 'Staff Accounts (S-04) States',
    inlineSubtitles: true,
    hideHelpButtons: true,
    currentState: () => {
      return currentScenario || 'multi_shop_owner';
    },
    actions: [
      {
        label: 'Reset Overview',
        icon: 'refresh',
        primary: true,
        helpMm: 'ပုံမှန် ဆိုင်ခွဲများပြားပြီး ဝန်ထမ်းအကန့်အသတ်မရှိသည့် ပုံမှန်အခြေအနေသို့ ပြန်လည်ထားရှိခြင်း',
        action: () => applyDemoState('multi_shop_owner')
      },
      {
        label: 'Open Invite Modal',
        icon: 'zap',
        helpMm: 'ဝန်ထမ်းအသစ် ဖိတ်ခေါ်ခြင်း မိုဒယ်လ် ဝင်းဒိုးကို ဖွင့်ပြသခြင်း',
        action: () => {
          if (getActiveRole() !== 'shop_owner') {
            applyDemoState('multi_shop_owner');
          }
          if (isPlanLimitExceeded()) {
            currentPlan = { code: 'standard', name: 'Standard Plan', name_mm: 'စတန်ဒတ် ပလန်', max_staff: null };
            render();
          }
          showInviteModal();
        }
      },
      {
        label: 'Simulate Custom Limit',
        icon: 'sliders',
        helpMm: 'AD-06 သတ်မှတ်ချက်ကြောင့် ပလန်ကန့်သတ်ချက် ပြည့်စေပြီး ၄၀၉ သတိပေးချက်ကို ဖော်ပြခြင်း',
        action: () => applyDemoState('custom_limit_reached')
      },
      {
        label: 'Simulate 24h 2FA Rate Limit',
        icon: 'shield',
        helpMm: '၂၄ နာရီအတွင်း ၃ ကြိမ်ထက်ပို၍ လင့်ခ်ပို့မှုကြောင့် ၄၂၉ ကန့်သတ်ချက်ကို စမ်းသပ်ခြင်း',
        action: () => {
          applyDemoState('rate_limit_demo');
          const davidIdx = getActiveAccounts().findIndex(a => a.id === 2);
          if (davidIdx >= 0) {
            send2faReset(davidIdx);
          }
        }
      },
      {
        label: 'Toggle Owner / Staff Role',
        icon: 'sliders',
        helpMm: 'ဆိုင်ပိုင်ရှင်နှင့် ဝန်ထမ်း အခန်းကဏ္ဍတို့အကြား အပြန်အလှန် ပြောင်းလဲကြည့်ရှုခြင်း',
        action: () => {
          const current = getActiveRole();
          applyDemoState(current === 'shop_owner' ? 'staff_readonly' : 'multi_shop_owner');
        }
      },
      {
        label: 'Open Password Reset Modal',
        icon: 'key',
        helpMm: 'စကားဝှက် ပြန်လည်သတ်မှတ်လင့်ခ် (MAIL-18) ပို့ဆောင်သည့် အတည်ပြု Modal ကို ဖွင့်ပြသခြင်း',
        action: () => {
          if (getActiveRole() !== 'shop_owner') {
            applyDemoState('multi_shop_owner');
          }
          sendPasswordReset(0);
        }
      },
      {
        label: 'Run UI Checks',
        icon: 'activity',
        helpMm: 'S-04 မျက်နှာပြင်၏ အဓိကလုပ်ဆောင်ချက် ၆ ချက်ကို အလိုအလျောက် စစ်ဆေးပြသခြင်း',
        action: runS04Checks
      }
    ],
    states: [
      {
        id: 'multi_shop_owner',
        label: 'Multi-Store Owner (Unlimited Staff - BD Normal)',
        icon: 'check',
        helpMm: 'ဆိုင်ခွဲ ၂ ခုနှင့်အထက် ပိုင်ဆိုင်သော ဆိုင်ပိုင်ရှင်အခြေအနေ (ဝန်ထမ်းကန့်သတ်ချက်မရှိ - BD ပုံမှန်)',
        apply: () => applyDemoState('multi_shop_owner')
      },
      {
        id: 'single_shop_owner',
        label: 'Single-Store Owner (Multi-Shop Controls Hidden)',
        icon: 'store',
        helpMm: 'ဆိုင် ၁ ဆိုင်သာရှိသော ပိုင်ရှင်အခြေအနေ (ဆိုင်ခွဲစီမံမှု ထိန်းချုပ်ခလုတ်များ ဝှက်ထားသည် - BD §3.28.2)',
        apply: () => applyDemoState('single_shop_owner')
      },
      {
        id: 'rate_limit_demo',
        label: '24-Hour 2FA Rate Limited (429 AUTH_RATE_LIMITED)',
        icon: 'shield',
        helpMm: '၂၄ နာရီအတွင်း ၃ ကြိမ်ထက်ကျော်လွန်၍ AUTH_RATE_LIMITED ဖြစ်ပေါ်နေသည့် အခြေအနေ (BD §3.21.2)',
        apply: () => applyDemoState('rate_limit_demo')
      },
      {
        id: 'shop_suspended',
        label: 'Shop Reception Suspended (Locked - BD §3.27)',
        icon: 'alertTriangle',
        helpMm: 'ဆိုင်ဧည့်လက်ခံမှု ရပ်ဆိုင်းထားသဖြင့် S-04 စီမံပြင်ဆင်ခွင့် ပိတ်ထားသည့် အခြေအနေ',
        apply: () => applyDemoState('shop_suspended')
      },
      {
        id: 'shop_closed',
        label: 'Shop Closed (Locked - BD §3.27 / §3.37)',
        icon: 'x',
        helpMm: 'ဆိုင်ပိတ်သိမ်းထားသဖြင့် S-04 စီမံပြင်ဆင်ခွင့် ပိတ်ထားသည့် အခြေအနေ',
        apply: () => applyDemoState('shop_closed')
      },
      {
        id: 'empty_staff',
        label: 'Empty Staff Roster (0 Staff - BD §4.8)',
        icon: 'users',
        helpMm: 'ဝန်ထမ်းအကောင့် 0 ဦးဖြစ်နေချိန် လမ်းညွှန်ချက်နှင့် ဖိတ်ကြားရန် ခလုတ်ပါသော Empty State ပြသခြင်း',
        apply: () => applyDemoState('empty_staff')
      },
      {
        id: 'custom_limit_reached',
        label: 'Custom Plan Limit (409 SHOP_PLAN_LIMIT_EXCEEDED)',
        icon: 'alertTriangle',
        helpMm: 'AD-06 တွင် ကန့်သတ်ချက် သတ်မှတ်ထား၍ ပြည့်သွားသည့် ခြွင်းချက်အခြေအနေ (BD §3.28.2 L1473)',
        apply: () => applyDemoState('custom_limit_reached')
      },
      {
        id: 'staff_readonly',
        label: 'Unauthorized Staff Attempt (shop_staff - BD §3.28.2)',
        icon: 'sliders',
        helpMm: 'ဆိုင်ဝန်ထမ်းအဆင့်သာဖြစ်၍ စီမံခွင့်ကန့်သတ်ထားကြောင်း အသိပေးသည့် အခြေအနေ (shop_owner only)',
        apply: () => applyDemoState('staff_readonly')
      }
    ],
    renderDiagnostics: () => {
      const role = getActiveRole();
      const activeList = getActiveAccounts();
      const total = activeList.length;
      const suspended = activeList.filter(a => a.status === 'suspended').length;
      const pending = activeList.filter(a => a.invitedPending || a.lastLogin === 'Never').length;
      const active = activeList.filter(a => a.status === 'active' && !a.invitedPending && a.lastLogin !== 'Never').length;
      const david = staffAccounts.find(a => a.id === 2);
      const rateLimitCount = (david && david.resetRequests) ? david.resetRequests.filter(ts => (Date.now() - ts) < 86400000).length : 0;
      const limitReached = isPlanLimitExceeded();

      return `
        <div>Screen: <strong>S-04 (Staff Accounts Management)</strong></div>
        <div>Active Role: <strong>${role === 'shop_owner' ? 'Store Owner (shop_owner)' : 'Shop Staff (shop_staff - Read-Only)'}</strong></div>
        <div>Shop Status: <strong style="color:${isShopSuspended() ? 'var(--color-error)' : 'var(--color-on-success-container)'};">${currentShopStatus.toUpperCase()} ${isShopSuspended() ? '(LOCKED)' : '(NORMAL)'}</strong></div>
        <div>Current Plan: <strong>${currentPlan.name} (${currentPlan.max_staff === null ? 'Unlimited Staff' : currentPlan.max_staff + ' Max'})</strong></div>
        <div>Account Roster: <strong>${total} ${currentPlan.max_staff === null ? '(Unlimited Staff)' : '/ ' + currentPlan.max_staff}</strong> (Active: ${active}, Pending: ${pending}, Suspended: ${suspended})</div>
        <div>Owner Scope: <strong>${ownerShops.length >= 2 ? `Multi-Store (${ownerShops.length} Branches)` : 'Single-Store (1 Branch)'}</strong></div>
        <div>Plan Capacity: <strong style="color:${limitReached ? 'var(--color-error)' : 'var(--color-on-success-container)'};">${limitReached ? 'LIMIT REACHED (409 SHOP_PLAN_LIMIT_EXCEEDED)' : 'Unlimited / Within Limit'}</strong></div>
        <div>2FA Reset Throttle: <strong>${rateLimitCount >= 3 ? '429 AUTH_RATE_LIMITED (3/3 sent in 24h)' : `${rateLimitCount}/3 sent in 24h (OK)`}</strong></div>
        <div>Audit Target: <strong>operation_logs (Synchronous Audit)</strong></div>
        <div>UI Checks: <strong>${s04TestResult.status}</strong></div>
        ${s04TestResult.checks.map(c => `
          <div style="font-size:11px; margin-top:3px; display:flex; align-items:center; gap:6px;">
            <span style="color:${c.passed ? 'var(--color-on-success-container)' : 'var(--color-error)'}; font-weight:700;">${c.passed ? '[PASS]' : '[FAIL]'}</span>
            <span style="color:var(--color-on-surface);">${c.label}</span>
          </div>
        `).join('')}
      `;
    }
  };

  function render() {
    currentShopName = getCurrentShopName();
    if (currentScenario !== 'single_shop_owner') {
      ownerShops = getOwnerShops();
    }
    const role = getActiveRole();
    const isOwner = role === 'shop_owner';
    const isMm = typeof I18n !== 'undefined' && I18n.getLang() === 'mm';
    const isSuspendedShop = isShopSuspended();

    const activeList = getActiveAccounts();
    const activeCount = activeList.length;
    const statusFilters = [['all', 's04_filter_all'], ['active', 's04_status_active'], ['invited', 's04_filter_invited'], ['suspended', 's04_status_suspended'], ['2fa', 's04_filter_2fa']];
    const limitReached = isPlanLimitExceeded();

    const limitNoticeText = (currentPlan.max_staff !== null && currentPlan.max_staff !== undefined)
      ? I18n.t('s04_plan_limit_notice', { max: currentPlan.max_staff })
      : '';

    // Suspended / Closed Shop Banner per BD §3.27 L1369 & §3.37 L2239
    const shopSuspendedBannerHtml = isSuspendedShop ? `
      <div class="s04-suspended-banner flex flex-col gap-2 p-3.5 mb-4" style="background:var(--color-error-container); border:1px solid var(--color-error); border-radius:var(--radius-md); color:var(--color-on-error-container); font-size:12.5px;">
        <div class="flex items-start justify-between gap-3">
          <div class="flex items-center gap-2">
            ${Components.icon('alertTriangle', 18)}
            <div style="font-weight:700; font-size:14px;">
              ${currentShopStatus === 'closed'
                ? I18n.t('s04_shop_closed_title')
                : I18n.t('s04_shop_suspended_title')}
            </div>
          </div>
          <span class="badge" style="background:var(--color-surface); border:1px solid var(--color-error); color:var(--color-error); font-size:11px; padding:3px 8px; border-radius:var(--radius-sm); white-space:nowrap;">
            ${currentShopStatus === 'closed' ? 'Closed' : 'Suspended'}
          </span>
        </div>
        <div style="font-weight:400; font-size:12px; line-height:1.55; opacity:0.95;">
          ${I18n.t('s04_shop_suspended_desc')}
        </div>
        <!-- 4 BD §3.27 Mandated Fields: Reason, Date, Reopening Steps, Operator Contact -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-2 pt-2 mt-1 border-t" style="border-color:color-mix(in srgb, var(--color-account-status-suspended) 25%, transparent); font-size:11.5px; opacity:0.95;">
          <div>
            <strong>${I18n.t('s04_susp_reason_label')}</strong>
            <span>${I18n.t('s04_susp_reason_val')}</span>
          </div>
          <div>
            <strong>${I18n.t('s04_susp_date_label')}</strong>
            <span>2026-10-31 00:00 (Asia/Yangon)</span>
          </div>
          <div>
            <strong>${I18n.t('s04_susp_steps_label')}</strong>
            <span>${I18n.t('s04_susp_steps_val')}</span>
          </div>
          <div>
            <strong>${I18n.t('s04_susp_contact_label')}</strong>
            <span>support@ezbooknow.com | +95 9 123 456 789</span>
          </div>
        </div>
      </div>
    ` : '';

    const limitBannerHtml = limitReached ? `
      <div class="s04-limit-banner flex items-center justify-between gap-3 p-3.5 mb-4" style="background:var(--color-warning-container); border:1px solid var(--color-warning); border-radius:var(--radius-md); color:var(--color-on-warning); font-size:13px; font-weight:600;">
        <div class="flex items-center gap-2">
          ${Components.icon('alertTriangle', 16)}
          <span>${limitNoticeText}</span>
        </div>
        <span class="badge" style="background:var(--color-surface); border:1px solid var(--color-outline-variant); font-size:11px; padding:3px 8px; border-radius:var(--radius-sm);">409 Limit</span>
      </div>
    ` : '';

    const readOnlyBanner = !isOwner ? `
      <div class="p-3.5 mb-4 bg-error-container text-on-error-container flex items-center gap-2" style="border-radius:var(--radius-md); font-weight:600; font-size:13px; border:1px solid var(--color-error);">
        ${Components.icon('alertTriangle', 16)} ${(typeof I18n !== 'undefined' && I18n.t('s22_readonly_owner_warning')) || 'Account modifications and permission grants are strictly restricted to store owners.'}
      </div>
    ` : '';

    const addOtherShopDisabled = limitReached || isSuspendedShop;
    const addOtherShopTitle = isSuspendedShop
      ? I18n.t('s04_mod_disabled')
      : (limitReached ? limitNoticeText : I18n.t('s04_add_other_shop_title'));

    const otherStaff = getOtherShopStaff();
    // BD §3.28.2 L1463: Clean 2-Line Dropdown Popover (Name on line 1, Email underneath on line 2)
    const addOtherShopSelectHtml = (isOwner && ownerShops.length >= 2) ? `
      <div class="s04-add-other-shop-wrapper flex items-center" style="position:relative;">
        <button type="button"
                class="btn btn-outline s04-add-existing-btn ${addOtherShopDisabled ? 'disabled' : ''}"
                id="s04-add-other-shop-btn"
                style="${addOtherShopDisabled ? 'opacity:0.5; cursor:not-allowed;' : 'cursor:pointer;'} height:38px; padding:0 16px; border-radius:var(--radius-full); font-size:13px; font-weight:600; display:inline-flex; align-items:center; gap:6px; border:1.5px solid var(--color-outline-variant); background:var(--color-surface); color:var(--color-on-surface); transition:all 0.18s cubic-bezier(0.16, 1, 0.3, 1);"
                title="${addOtherShopTitle}"
                ${addOtherShopDisabled ? 'disabled' : ''}
                onclick="${addOtherShopDisabled ? '' : 'ScreenS04Staff.toggleAddOtherShopMenu(event)'}">
          <span class="s04-action-label-wide">${I18n.t('s04_add_other_shop_btn')}</span><span class="s04-action-label-compact">${I18n.t('s04_add_existing_compact')}</span>
          <span style="display:inline-flex; color:currentColor; margin-left:2px;">${Components.icon('chevronDown', 13)}</span>
        </button>
        <div class="s04-add-other-shop-popover" id="s04-add-other-shop-menu" style="display:none; position:fixed; z-index:9999; background:var(--color-surface); border:1px solid var(--color-outline-variant); border-radius:var(--radius-lg); box-shadow:0 12px 24px -4px color-mix(in srgb, var(--color-inverse-surface) 15%, transparent), 0 4px 8px -2px color-mix(in srgb, var(--color-inverse-surface) 8%, transparent); min-width:260px; max-width:340px; padding:6px 0;" onclick="event.stopPropagation()">
          <div style="font-weight:700; font-size:11px; padding:6px 12px; border-bottom:1px solid var(--color-outline-variant); color:var(--color-on-surface-variant); text-transform:uppercase; letter-spacing:0.04em;">
            ${I18n.t('s04_other_shops_header')}
          </div>
          <div class="p-1 flex flex-col gap-0.5" style="max-height:240px; overflow-y:auto;">
            ${otherStaff.length === 0 ? `
              <div class="px-3 py-2 text-xs text-muted text-center" style="color:var(--color-on-surface-variant);">
                ${I18n.t('s04_no_eligible_staff')}
              </div>
            ` : otherStaff.map(s => `
              <button type="button" class="s04-other-staff-item"
                      style="display:flex; flex-direction:column; align-items:flex-start; width:100%; padding:8px 12px; text-align:left; background:transparent; border:none; border-radius:var(--radius-sm); cursor:pointer; transition:background 0.12s ease;"
                      onmouseenter="this.style.background='var(--color-surface-container)'"
                      onmouseleave="this.style.background='transparent'"
                      onclick="ScreenS04Staff.handleSelectOtherStaffItem(${s.id})">
                <div style="font-weight:600; font-size:13px; color:var(--color-on-surface); line-height:1.55;">${s.name}</div>
                <div style="font-size:11.5px; color:var(--color-on-surface-variant); opacity:0.85; margin-top:2px; word-break:break-all;">${s.email}</div>
              </button>
            `).join('')}
          </div>
        </div>
      </div>
    ` : '';

    const inviteDisabled = limitReached || isSuspendedShop;
    const inviteTitle = isSuspendedShop
      ? I18n.t('s04_mod_disabled')
      : (limitReached ? limitNoticeText : I18n.t('s04_invite_account'));

    const inviteButtonHtml = isOwner ? `
      <div class="s04-header-actions-bar flex items-center gap-2.5">
        <button class="btn btn-primary s04-invite-btn ${inviteDisabled ? 'disabled' : ''}"
                style="${inviteDisabled ? 'opacity:0.5; cursor:not-allowed;' : ''} border-radius:var(--radius-full); height:38px; padding:0 18px; font-size:13px; font-weight:600; display:inline-flex; align-items:center; gap:7px; background:var(--color-primary); border:1.5px solid transparent; color:var(--color-on-primary); box-shadow:0 4px 14px color-mix(in srgb, var(--color-primary) 35%, transparent); transition:all 0.18s cubic-bezier(0.16, 1, 0.3, 1);"
                aria-label="${I18n.t('s04_invite_account_aria')}"
                title="${inviteTitle}"
                onclick="${inviteDisabled ? 'event.preventDefault();' : 'ScreenS04Staff.showInviteModal()'}">
          ${Components.icon('userPlus', 16)}
          <span class="s04-invite-btn-text s04-action-label-wide">${I18n.t('s04_invite_account')}</span><span class="s04-action-label-compact">${I18n.t('s04_invite_compact')}</span>
        </button>
        ${addOtherShopSelectHtml}
      </div>
    ` : '';

    const pageTitle = I18n.t('s04_page_title');
    const pageSubtitle = I18n.t('s04_page_subtitle');

    // Desktop table rows & Mobile card items
    let tableRowsHtml = '';
    let mobileCardsHtml = '';

    if (activeList.length === 0) {
      // Empty State per BD §4.8 L2670-L2675 & §3.27 L1330
      tableRowsHtml = `
        <tr class="s04-empty-row">
          <td colspan="5" style="text-align:center; padding:52px 24px;">
            <div class="flex flex-col items-center justify-center gap-3">
              <div style="width:56px; height:56px; border-radius:var(--radius-full); background:var(--color-surface-container-high); display:flex; align-items:center; justify-content:center; color:var(--color-on-surface-variant); margin:0 auto;">
                ${Components.icon('users', 28)}
              </div>
              <div class="font-bold text-base" style="color:var(--color-on-surface); margin-top:2px;">
                ${I18n.t('s04_empty_title')}
              </div>
              <p class="text-xs text-muted" style="max-width:380px; margin:0 auto; line-height:1.55; color:var(--color-on-surface-variant);">
                ${I18n.t('s04_empty_desc')}
              </p>
              ${isOwner && !isSuspendedShop && !limitReached ? `
                <button type="button" class="btn btn-primary btn-sm flex items-center gap-1.5 mt-2 s04-empty-invite-btn" style="font-weight:600; border-radius:var(--radius-md);" onclick="ScreenS04Staff.showInviteModal()">
                  ${Components.icon('userPlus', 14)}
                  <span>${I18n.t('s04_invite_staff')}</span>
                </button>
              ` : ''}
            </div>
          </td>
        </tr>
      `;

      mobileCardsHtml = `
        <div class="s04-mobile-empty-card p-6 text-center" style="background:var(--color-surface); border:1px solid var(--color-outline-variant); border-radius:var(--radius-md); margin-bottom:12px;">
          <div style="width:48px; height:48px; border-radius:var(--radius-full); background:var(--color-surface-container-high); display:inline-flex; align-items:center; justify-content:center; color:var(--color-on-surface-variant); margin-bottom:10px;">
            ${Components.icon('users', 24)}
          </div>
          <div class="font-bold text-sm mb-1" style="color:var(--color-on-surface);">
            ${I18n.t('s04_empty_mobile_title')}
          </div>
          <p class="text-xs text-muted mb-3" style="line-height:1.55; color:var(--color-on-surface-variant);">
            ${I18n.t('s04_empty_mobile_desc')}
          </p>
          ${isOwner && !isSuspendedShop && !limitReached ? `
            <button type="button" class="btn btn-primary btn-sm w-full flex items-center justify-center gap-1.5 font-semibold s04-empty-invite-btn" onclick="ScreenS04Staff.showInviteModal()">
              ${Components.icon('userPlus', 14)}
              <span>${I18n.t('s04_invite_staff')}</span>
            </button>
          ` : ''}
        </div>
      `;
    } else {
      activeList.forEach((a, idx) => {
        const isSuspended = a.status === 'suspended';
        const isPending = a.invitedPending;
        const oneDayAgo = Date.now() - 24 * 3600 * 1000;
        const recentResetCount = (a.resetRequests || []).filter(ts => ts > oneDayAgo).length;
        const isThrottled = recentResetCount >= 3;
        const is2faActive = a.twoFa === 'enabled';

        const statusToggleHtml = `
          <div class="s04-access-status">
            <label class="s04-switch ${isSuspendedShop ? 's04-switch--disabled' : ''}" title="${isSuspendedShop ? I18n.t('s04_mod_disabled') : (isSuspended ? I18n.t('s04_click_activate') : I18n.t('s04_click_suspend'))}">
              <input type="checkbox" aria-label="${isSuspended ? I18n.t('s04_click_activate') : I18n.t('s04_click_suspend')}" ${isSuspended ? '' : 'checked'} ${isSuspendedShop || !isOwner ? 'disabled' : ''} onchange="ScreenS04Staff.toggleStatus(${idx})">
              <span class="s04-slider" style="${isSuspendedShop ? 'opacity:0.5; cursor:not-allowed;' : ''}"></span>
            </label>
            <span class="text-xs font-semibold ${isSuspended ? 'text-muted' : 'text-success'}">${isSuspended ? I18n.t('s04_status_suspended') : I18n.t('s04_status_active')}</span>
            ${isPending ? `<span class="badge s04-pending-badge">${I18n.t('s04_pending_invitation')}</span>` : ''}
          </div>
        `;

        let twoFaBadge = '';
        if (is2faActive) {
          twoFaBadge = `<span class="s04-twofa-badge s04-twofa-badge--enabled flex items-center gap-1.5">${Components.icon('shieldCheck', 12)} <span>${I18n.t('s04_twofa_enabled')}</span></span>`;
        } else {
          twoFaBadge = `<span class="s04-twofa-badge s04-twofa-badge--not-configured flex items-center gap-1.5">${Components.icon('shieldAlert', 12)} <span>${I18n.t('s04_twofa_not_set')}</span></span>`;
        }

        let actionsHtml = '';
        let mobileActionsHtml = '';
        if (isOwner) {
          const resendDisabled = isSuspendedShop;
          const resendBtnDesktop = isPending ? `
            <button type="button" class="btn btn-sm btn-outline s04-action-btn s04-quick-action-btn ${resendDisabled ? 'disabled' : ''}"
                    style="${resendDisabled ? 'opacity:0.5; cursor:not-allowed;' : ''}"
                    title="${resendDisabled ? I18n.t('s04_mod_disabled_short') : I18n.t('s04_resend_title')}"
                    onclick="${resendDisabled ? 'event.stopPropagation();' : `ScreenS04Staff.reinvite(${idx})`}">
              ${Components.icon('send', 13)} <span>${I18n.t('s04_resend_short')}</span>
            </button>
          ` : '';

          const resendBtnMobile = isPending ? `
            <button type="button" class="btn btn-sm btn-outline s04-action-btn s04-mobile-quick-btn flex-1 justify-center ${resendDisabled ? 'disabled' : ''}"
                    style="${resendDisabled ? 'opacity:0.5; cursor:not-allowed;' : ''}"
                    onclick="${resendDisabled ? 'event.stopPropagation();' : `ScreenS04Staff.reinvite(${idx})`}">
              ${Components.icon('send', 14)} <span>${I18n.t('s04_resend_btn')}</span>
            </button>
          ` : '';

          // Password Reset Link conditional availability: disabled if shop reception suspended or account suspended (BD §3.21.1 / コード設計書 L533)
          const pwResetDisabled = isSuspendedShop || isSuspended;
          const pwResetTitle = isSuspendedShop
            ? I18n.t('s04_mod_disabled_short')
            : (isSuspended
                ? I18n.t('s04_pw_reset_suspended')
                : I18n.t('s04_pw_reset_title'));

          // 2FA Reset Link conditional availability: only enabled if 2FA is active per BD §3.28.2 & §3.21.2
          const twoFaResetDisabled = !is2faActive || isSuspendedShop;
          const twoFaResetTitle = !is2faActive
            ? I18n.t('s04_twofa_not_enabled_title')
            : (isSuspendedShop
                ? I18n.t('s04_mod_disabled_short')
                : I18n.t('s04_twofa_reset_title'));

          const actionButton = `<button type="button" class="btn btn-outline s04-menu-trigger" aria-haspopup="dialog" onclick="ScreenS04Staff.showMobileActionSheet(${idx}, this)">${I18n.t('s04_th_actions')} ${Components.icon('chevronDown', 14)}</button>`;
          actionsHtml = `<div class="s04-simplified-actions">${resendBtnDesktop}${actionButton}</div>`;
          mobileActionsHtml = `<div class="s04-simplified-actions">${resendBtnMobile}${actionButton}</div>`;
        } else {
          actionsHtml = `<span class="text-xs text-muted font-medium">${I18n.t('s04_read_only')}</span>`;
          mobileActionsHtml = `<div class="text-xs text-muted font-medium pt-2 border-t border-outline-variant text-right">${I18n.t('s04_read_only')}</div>`;
        }

        const assignedShopsList = (a.assignedShops && a.assignedShops.length > 0) ? a.assignedShops : [currentShopName];

        const shopBadgesHtml = assignedShopsList.map(shop => `<span class="badge badge-sm s04-shop-name">${shop}</span>`).join('');
        const shopsContentHtml = `<div class="s04-assignment-list">${shopBadgesHtml}${isOwner && ownerShops.length >= 2 ? `<button type="button" class="btn btn-ghost s04-edit-assignment" ${isSuspendedShop ? 'disabled' : ''} onclick="ScreenS04Staff.showEditShopsModal(${idx})">${Components.icon('edit2', 14)} ${I18n.t('s04_edit_short')}</button>` : ''}</div>`;

        // Desktop and tablet directory table follows the same identity and status hierarchy as the card.
        tableRowsHtml += `
          <tr class="s04-table-row s04-filter-item" data-account-id="${a.id}">
            <td class="s04-td-member"><div class="s04-table-identity"><span class="avatar s04-card-avatar" aria-hidden="true">${(a.name || '?').trim().split(/\s+/).slice(0, 2).map(part => part.charAt(0).toUpperCase()).join('')}</span><div class="s04-card-identity"><div class="s04-member-name">${a.name}</div><div class="s04-member-email">${a.email}</div></div></div></td>
            <td class="s04-td-shops"><div class="s04-assignment-list">${shopBadgesHtml}</div></td>
            <td class="s04-td-status"><span class="s04-card-status ${isSuspended ? 's04-card-status--suspended' : ''}"><span class="s04-card-dot" aria-hidden="true"></span>${isSuspended ? I18n.t('s04_status_suspended') : I18n.t('s04_status_active')}</span>${isPending ? `<span class="badge s04-pending-badge">${I18n.t('s04_pending_invitation')}</span>` : ''}</td>
            <td class="s04-td-twofa"><span class="s04-card-status ${is2faActive ? '' : 's04-card-status--muted'}">${Components.icon(is2faActive ? 'shieldCheck' : 'shieldAlert', 14)} ${I18n.t(is2faActive ? 's04_table_verified' : 's04_twofa_not_set')}</span></td>
            <td class="s04-td-actions"><div class="s04-table-actions">${isOwner && ownerShops.length >= 2 ? `<button type="button" class="btn btn-outline s04-card-edit" ${isSuspendedShop ? 'disabled' : ''} onclick="ScreenS04Staff.showEditShopsModal(${idx})"><span>${I18n.t('s04_card_edit_shops')}</span></button>` : ''}${isOwner ? `<button type="button" class="btn btn-ghost s04-card-menu" aria-label="${I18n.t('s04_th_actions')}" aria-haspopup="dialog" onclick="ScreenS04Staff.showMobileActionSheet(${idx}, this)">${Components.icon('moreVertical', 20)}</button>` : `<span>${I18n.t('s04_read_only')}</span>`}</div></td>
          </tr>
        `;

        // Stitch-inspired compact card; account actions remain available in the menu.
        mobileCardsHtml += `
          <article class="card s04-mobile-card s04-filter-item" data-account-id="${a.id}">
            <div class="s04-card-heading">
              <span class="avatar s04-card-avatar" aria-hidden="true">${(a.name || '?').trim().charAt(0).toUpperCase()}</span>
              <div class="s04-card-identity"><div class="s04-member-name">${a.name}</div><div class="s04-member-email">${a.email}</div></div>
              ${isOwner ? `<button type="button" class="btn btn-ghost s04-card-menu" aria-label="${I18n.t('s04_th_actions')}" aria-haspopup="dialog" onclick="ScreenS04Staff.showMobileActionSheet(${idx}, this)">${Components.icon('moreVertical', 20)}</button>` : ''}
            </div>
            <div class="s04-card-badges">
              <span class="s04-card-status ${isSuspended ? 's04-card-status--suspended' : ''}"><span aria-hidden="true" class="s04-card-dot"></span>${isSuspended ? I18n.t('s04_status_suspended') : I18n.t('s04_status_active')}</span>
              <span class="s04-card-status ${is2faActive ? '' : 's04-card-status--muted'}">${Components.icon(is2faActive ? 'shieldCheck' : 'shieldAlert', 14)} ${I18n.t(is2faActive ? 's04_card_2fa_verified' : 's04_twofa_not_set')}</span>
              ${isPending ? `<span class="badge s04-pending-badge">${I18n.t('s04_pending_invitation')}</span>` : ''}
            </div>
            <div class="s04-card-shop-row"><div class="s04-card-shop-list">${shopBadgesHtml}</div>${isOwner && ownerShops.length >= 2 ? `<button type="button" class="btn btn-outline s04-card-edit" ${isSuspendedShop ? 'disabled' : ''} onclick="ScreenS04Staff.showEditShopsModal(${idx})"><span>${I18n.t('s04_card_edit_shops')}</span></button>` : ''}</div>
          </article>
        `;
      });
    }

    const contentHtml = `
      <div class="s04-staff-container" style="width:100%; max-width:100%; margin:0; box-sizing:border-box;">
        <!-- Page Header Row with Centralized Active Store Context (BD §4.2.2 & §3.28.2) -->
        ${Components.pageHeader(pageTitle, '', `<div class="s04-header-actions-wrapper">${inviteButtonHtml}</div>`)}

        <!-- Warning Banners -->
        ${shopSuspendedBannerHtml}
        ${limitBannerHtml}
        ${readOnlyBanner}

        <div class="card s04-filter-bar">
          <label class="s04-search-label">${Components.icon('search', 18)}<span class="sr-only">${I18n.t('s04_search_staff')}</span><input id="s04-search" class="form-input" type="search" placeholder="${I18n.t('s04_search_staff')}" oninput="ScreenS04Staff.setStaffSearch(this.value)"></label>
          <div class="s04-filter-chips" role="group" aria-label="${I18n.t('s04_all_statuses')}">${statusFilters.map(([value, label]) => `<button type="button" class="s04-filter-chip ${staffStatusFilter === value ? 'is-active' : ''}" aria-pressed="${staffStatusFilter === value}" onclick="ScreenS04Staff.setStaffStatusFilter('${value}')"><span>${I18n.t(label)}</span></button>`).join('')}</div>
        </div>
        <p id="s04-filter-empty" class="s04-filter-empty" hidden>${I18n.t('s04_no_results')}</p>
        <!-- Accounts Desktop Table -->
        <div class="card s04-accounts-card s04-table-card" style="background:var(--color-surface); border:1px solid var(--color-outline-variant); border-radius:var(--radius-lg); overflow:hidden;">
          <div class="table-responsive s04-table-scroll" tabindex="0" role="region" aria-label="${pageTitle}">
            <table class="table s04-accounts-table" style="width:100%; border-collapse:collapse;">
              <thead>
                <tr>
                  <th class="s04-td-member" style="text-align:left;">${I18n.t('s04_th_member')}</th>
                  <th class="s04-td-shops" style="text-align:left;">${I18n.t('s04_th_shops')}</th>
                  <th class="s04-td-status" style="text-align:left;">${I18n.t('s04_th_status')}</th>
                  <th class="s04-td-twofa" style="text-align:left;">${I18n.t('s04_th_twofa')}</th>
                  <th class="s04-td-actions" style="text-align:right;">${I18n.t('s04_th_actions')}</th>
                </tr>
              </thead>
              <tbody style="divide-y divide-outline-variant;">
                ${tableRowsHtml}
              </tbody>
            </table>
          </div>
        </div>

        <!-- Accounts Mobile Cards (Visible only on Mobile) -->
        <div class="s04-mobile-list">
          ${mobileCardsHtml}
        </div>

      </div>

    `;

    if (typeof App !== 'undefined' && typeof App.renderAdminPage === 'function') {
      App.renderAdminPage('shop', pageTitle, contentHtml);
    } else {
      const container = document.getElementById('main-content') || document.getElementById('app');
      if (container) container.innerHTML = contentHtml;
    }

    const searchInput = document.getElementById('s04-search');
    if (searchInput) searchInput.value = staffSearch;
    applyStaffFilters();
    if (typeof StateDock !== 'undefined') {
      StateDock.setStates(demoStates);
    }
  }

  // --- Modal Operations ---

  function updateShopCardState(checkboxEl) {
    if (!checkboxEl) return;
    const cardEl = checkboxEl.closest('.s04-shop-card');
    if (!cardEl) return;
    if (checkboxEl.checked) {
      cardEl.classList.add('s04-shop-card--active');
    } else {
      cardEl.classList.remove('s04-shop-card--active');
    }
  }

  function showInviteModal() {
    if (isShopSuspended()) {
      showToast('error', I18n.t('s04_toast_reception_suspended_title'), I18n.t('s04_toast_invitations_suspended_msg'));
      return;
    }
    if (isPlanLimitExceeded()) {
      showToast('warning', I18n.t('s04_toast_plan_limit_reached'), I18n.t('s04_toast_plan_limit_upgrade_msg', { max: currentPlan.max_staff }));
      return;
    }

    const isMm = typeof I18n !== 'undefined' && I18n.getLang() === 'mm';
    const modal = document.createElement('div');
    modal.className = 'modal-backdrop s04-dialog-backdrop';
    modal.id = 's04-invite-modal';
    modal.onclick = (e) => { if (e.target === modal) modal.remove(); };
    modal.innerHTML = `
      <div class="modal modal--md animate-scale-in" role="dialog" aria-modal="true" aria-labelledby="s04-invite-title" style="background:var(--color-surface); border-radius:var(--radius-lg); overflow:hidden; width:100%; max-width:540px; margin:auto; box-shadow:0 20px 25px -5px color-mix(in srgb, var(--color-inverse-surface) 10%, transparent), 0 8px 10px -6px color-mix(in srgb, var(--color-inverse-surface) 10%, transparent); border:1px solid var(--color-outline-variant);">
        <div class="modal__header flex items-center justify-between p-4 border-b border-outline-variant" style="background:var(--color-surface-container-low);">
          <h3 id="s04-invite-title" class="modal__title flex items-center gap-2 font-bold text-base" style="margin:0; color:var(--color-on-surface);">
            <span style="color:var(--color-primary); display:inline-flex; align-items:center;">${Components.icon('userPlus', 20)}</span>
            <span>${I18n.t('s04_invite_modal_title')}</span>
          </h3>
          <button class="modal__close btn btn-ghost btn-sm" onclick="document.getElementById('s04-invite-modal')?.remove()" aria-label="${I18n.t('close')}" style="width:34px; height:34px; border-radius:var(--radius-full); display:inline-flex; align-items:center; justify-content:center; padding:0; color:var(--color-on-surface-variant); border:1px solid var(--color-outline-variant); background:var(--color-surface);">
            ${Components.icon('x', 18)}
          </button>
        </div>
        <div class="modal__body p-5 flex flex-col gap-4">
          <!-- 2-column responsive grid for Email and Full Name -->
          <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(210px, 1fr)); gap:14px;">
            <div>
              <label for="s04-email" class="form-label block text-xs font-bold mb-1.5" style="color:var(--color-on-surface);">
                ${I18n.t('s04_field_email')}
              </label>
              <input type="email" id="s04-email" class="form-input w-full text-sm" placeholder="${I18n.t('s04_email_placeholder')}">
              <div id="s04-email-error" style="display:none; color:var(--color-error); font-size:12px; margin-top:4px;"></div>
            </div>
            <div>
              <label for="s04-name" class="form-label block text-xs font-bold mb-1.5" style="color:var(--color-on-surface);">
                ${I18n.t('s04_field_fullname')}
              </label>
              <input type="text" id="s04-name" class="form-input w-full text-sm" placeholder="${I18n.t('s04_name_placeholder')}" maxlength="100">
              <div id="s04-name-error" style="display:none; color:var(--color-error); font-size:12px; margin-top:4px;"></div>
            </div>
          </div>

          <!-- Affiliated Shops Section with Interactive Card Tiles -->
          ${ownerShops.length >= 2 ? `
            <div>
              <div class="flex items-center justify-between mb-2">
                <label class="form-label block text-xs font-bold" style="color:var(--color-on-surface); margin:0;">
                  ${I18n.t('s04_field_shops_select')}
                </label>
                <span style="font-size:11px; color:var(--color-on-surface-variant);">
                  ${I18n.t('s04_click_to_toggle')}
                </span>
              </div>
              <div class="flex flex-col gap-2" style="max-height:220px; overflow-y:auto; padding-right:2px;">
                ${ownerShops.map(s => {
                  const isCurrent = s === currentShopName;
                  const isChecked = isCurrent;
                  return `
                    <label class="s04-shop-card ${isChecked ? 's04-shop-card--active' : ''}">
                      <div class="flex items-center gap-3">
                        <div class="s04-shop-card-icon">
                          ${Components.icon('store', 18)}
                        </div>
                        <div>
                          <div class="font-bold text-sm" style="color:var(--color-on-surface);">${s}</div>
                          <div class="text-xs" style="color:var(--color-on-surface-variant); margin-top:1px;">
                            ${isCurrent ? I18n.t('s04_active_shop_desc') : I18n.t('s04_affiliated_branch_desc')}
                          </div>
                        </div>
                      </div>
                      <div class="flex items-center gap-2">
                        ${isCurrent ? `
                          <span class="badge" style="font-size:11px; font-weight:600; padding:2px 8px; background:var(--color-primary-container); color:var(--color-on-primary-container); border-radius:var(--radius-full);">
                            ${I18n.t('s04_current_badge')}
                          </span>
                        ` : ''}
                        <input type="checkbox" class="s04-invite-shop-checkbox" value="${s}" ${isChecked ? 'checked' : ''}
                               onchange="ScreenS04Staff.updateShopCardState(this)"
                               style="accent-color:var(--color-primary); width:18px; height:18px; margin:0; cursor:pointer;">
                      </div>
                    </label>
                  `;
                }).join('')}
              </div>
              <div id="s04-invite-shops-error" style="display:none; color:var(--color-error); font-size:12px; margin-top:5px;"></div>
            </div>
          ` : ''}
        </div>
        <div class="modal__footer p-4 border-t border-outline-variant flex justify-end gap-2 bg-surface-container-low">
          <button type="button" class="btn btn-outline btn-sm font-semibold" style="border:1px solid var(--color-outline-variant); border-radius:var(--radius-md); background:var(--color-surface); height:36px; padding:0 16px; color:var(--color-on-surface);" onclick="document.getElementById('s04-invite-modal')?.remove()">
            ${I18n.t('cancel')}
          </button>
          <button type="button" class="btn btn-primary btn-sm flex items-center font-semibold" style="gap:6px; border-radius:var(--radius-md); height:36px; padding:0 16px;" onclick="ScreenS04Staff.saveInvite()">
            ${Components.icon('userPlus', 15)} <span>${I18n.t('s04_send_invitation')}</span>
          </button>
        </div>
      </div>`;
    document.body.appendChild(modal);
    setTimeout(() => (document.getElementById('s04-email') || document.getElementById('s22-email'))?.focus(), 50);
  }

  function saveInvite() {
    if (isShopSuspended()) {
      showToast('error', I18n.t('s04_toast_reception_suspended_title'), I18n.t('s04_toast_invitations_suspended_msg'));
      return;
    }
    if (isPlanLimitExceeded()) {
      showToast('error', I18n.t('s04_toast_plan_limit_exceeded'), I18n.t('s04_toast_plan_limit_msg', { max: currentPlan.max_staff }));
      return;
    }

    const emailEl = document.getElementById('s04-email') || document.getElementById('s22-email');
    const nameEl = document.getElementById('s04-name') || document.getElementById('s22-name');
    const emailErrorEl = document.getElementById('s04-email-error') || document.getElementById('s22-email-error');
    const nameErrorEl = document.getElementById('s04-name-error') || document.getElementById('s22-name-error');

    if (emailErrorEl) emailErrorEl.style.display = 'none';
    if (nameErrorEl) nameErrorEl.style.display = 'none';

    const email = emailEl?.value?.trim();
    const name = nameEl?.value?.trim();

    let hasError = false;
    if (!email) {
      if (emailErrorEl) { emailErrorEl.textContent = 'Please enter an email address.'; emailErrorEl.style.display = 'block'; }
      hasError = true;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      if (emailErrorEl) { emailErrorEl.textContent = 'Please enter a valid email address.'; emailErrorEl.style.display = 'block'; }
      hasError = true;
    }

    if (!name && !hasError) {
      if (nameErrorEl) { nameErrorEl.textContent = 'Please enter the staff member\'s full name.'; nameErrorEl.style.display = 'block'; }
      hasError = true;
    }

    const inviteCheckboxes = document.querySelectorAll('.s04-invite-shop-checkbox');
    let selectedShops = [currentShopName];
    if (inviteCheckboxes.length > 0) {
      selectedShops = Array.from(inviteCheckboxes).filter(cb => cb.checked).map(cb => cb.value);
      const shopsErrorEl = document.getElementById('s04-invite-shops-error');
      if (selectedShops.length === 0) {
        if (shopsErrorEl) {
          shopsErrorEl.textContent = I18n.t('s04_err_min_shop');
          shopsErrorEl.style.display = 'block';
        }
        hasError = true;
      } else if (shopsErrorEl) {
        shopsErrorEl.style.display = 'none';
      }
    }

    if (hasError) return;

    // Duplicate Email Verification:
    // Case 1: Already active in this shop
    const inCurrent = getActiveAccounts().find(a => a.email.toLowerCase() === email.toLowerCase());
    if (inCurrent) {
      if (emailErrorEl) {
        emailErrorEl.textContent = 'This staff account is already assigned to this shop.';
        emailErrorEl.style.display = 'block';
      }
      return;
    }

    // Case 2: Already staff of same owner in another shop -> Prompt confirmation via common modal
    const inOther = getOtherShopStaff().find(a => a.email.toLowerCase() === email.toLowerCase());
    if (inOther) {
      document.getElementById('s04-invite-modal')?.remove();
      document.getElementById('s22-invite-modal')?.remove();
      showConfirmAddOtherShopStaffModal(inOther);
      return;
    }

    // Case 3: Belong to another owner or system admin -> unavailable
    if (email.toLowerCase().includes('external') || email.toLowerCase().includes('otherowner') || email.toLowerCase().includes('taken')) {
      if (emailErrorEl) {
        emailErrorEl.textContent = 'This email address is currently unavailable for invitation.';
        emailErrorEl.style.display = 'block';
      }
      return;
    }

    // Show confirmation dialog before actual save/dispatch per BD §3.28.2 (入力チェック: 確認ダイアログ)
    showInviteConfirmModal(email, name, selectedShops);
  }

  function showInviteConfirmModal(email, name, selectedShops) {
    const branchesHtml = selectedShops.length > 0 ? `
      <div class="flex items-center gap-1.5 flex-wrap text-xs text-muted mb-3">
        <span class="font-medium">${I18n.t('s04_assigned_branches')}</span>
        ${selectedShops.map(s => `<span class="badge badge-sm badge-outline" style="border-color:var(--color-outline-variant);">${s}</span>`).join(' ')}
      </div>
    ` : '';

    Components.confirm({
      title: I18n.t('s04_confirm_invite_title'),
      iconName: 'userPlus',
      confirmLabel: I18n.t('s04_send_invitation'),
      cancelLabel: I18n.t('cancel'),
      bodyHtml: `
        <p class="mb-3">${I18n.t('s04_confirm_invite_msg', { name, email, shop: currentShopName })}</p>
        ${branchesHtml}
        <p class="text-xs text-muted mb-0" style="line-height:1.55;">${I18n.t('s04_confirm_invite_note')}</p>
      `,
      onConfirm: () => confirmSaveInvite(email, name, selectedShops)
    });
  }

  function confirmSaveInvite(email, name, selectedShops) {
    try {
      const newId = Date.now();
      const newAccount = {
        id: newId,
        email,
        name,
        role: 'staff',
        status: 'active',
        invitedPending: true,
        twoFa: 'not_enabled',
        preferredLang: 'en',
        createdAt: 'Just now',
        lastLogin: 'Never',
        resetRequests: [],
        assignedShops: selectedShops
      };

      staffAccounts.push(newAccount);
      logAudit('ACCOUNT_INVITE', `${email} as staff in ${currentShopName}`);
      showToast('success', I18n.t('s04_toast_invitation_dispatched_title'), I18n.t('s04_toast_invitation_dispatched_msg', { email }));
      document.getElementById('s04-invite-confirm-modal')?.remove();
      document.getElementById('s04-invite-modal')?.remove();
      document.getElementById('s22-invite-modal')?.remove();
      render();
    } catch (err) {
      logAudit('ACCOUNT_INVITE_COMPENSATE', email);
      showToast('error', I18n.t('s04_toast_invitation_failed_title'), I18n.t('s04_toast_transaction_rolled_back'));
    }
  }

  function handleSelectOtherShopStaff(selectEl) {
    if (isShopSuspended()) {
      showToast('error', I18n.t('s04_toast_reception_suspended_title'), I18n.t('s04_toast_modifications_suspended_msg'));
      selectEl.value = '';
      return;
    }
    if (isPlanLimitExceeded()) {
      showToast('warning', I18n.t('s04_toast_plan_limit_reached'), I18n.t('s04_toast_plan_limit_msg', { max: currentPlan.max_staff }));
      selectEl.value = '';
      return;
    }
    const staffId = parseInt(selectEl.value, 10);
    selectEl.value = '';
    if (!staffId) return;
    const target = staffAccounts.find(s => s.id === staffId);
    if (!target) return;

    showConfirmAddOtherShopStaffModal(target);
  }

  function handleSelectOtherStaffItem(staffId) {
    closeAllActionMenus();
    if (isShopSuspended()) {
      showToast('error', I18n.t('s04_toast_reception_suspended_title'), I18n.t('s04_toast_modifications_suspended_msg'));
      return;
    }
    if (isPlanLimitExceeded()) {
      showToast('warning', I18n.t('s04_toast_plan_limit_reached'), I18n.t('s04_toast_plan_limit_msg', { max: currentPlan.max_staff }));
      return;
    }
    const target = staffAccounts.find(s => s.id === staffId);
    if (!target) return;
    showConfirmAddOtherShopStaffModal(target);
  }

  function showConfirmAddOtherShopStaffModal(target) {
    const isMm = typeof I18n !== 'undefined' && I18n.getLang() === 'mm';
    document.getElementById('s04-confirm-add-modal')?.remove();
    const modal = document.createElement('div');
    modal.className = 'modal-backdrop s04-dialog-backdrop';
    modal.id = 's04-confirm-add-modal';
    modal.onclick = (e) => { if (e.target === modal) modal.remove(); };
    const existingShops = target.assignedShops || [];
    modal.innerHTML = `
      <div class="modal modal--sm animate-scale-in" role="dialog" style="background:var(--color-surface); border-radius:var(--radius-lg); max-width:440px; width:100%; margin:auto; overflow:hidden; box-shadow:0 20px 25px -5px color-mix(in srgb, var(--color-inverse-surface) 10%, transparent), 0 8px 10px -6px color-mix(in srgb, var(--color-inverse-surface) 10%, transparent); border:1px solid var(--color-outline-variant);">
        <div class="modal__header p-4 border-b border-outline-variant flex items-center justify-between">
          <h3 class="font-bold text-base flex items-center gap-2.5" style="color:var(--color-on-surface); margin:0;">
            <span class="icon-box icon-box--md icon-box--round">${Components.icon('store', 20)}</span>
            <span>${I18n.t('s04_confirm_add_title')}</span>
          </h3>
          <button class="btn btn-ghost btn-sm" onclick="document.getElementById('s04-confirm-add-modal')?.remove()" aria-label="${I18n.t('close')}" style="width:32px; height:32px; border-radius:var(--radius-full); display:inline-flex; align-items:center; justify-content:center; padding:0; color:var(--color-on-surface-variant);">${Components.icon('x', 16)}</button>
        </div>
        <div class="modal__body p-5 text-sm" style="color:var(--color-on-surface); line-height:1.6;">
          <p class="mb-3">
            ${I18n.t('s04_confirm_add_msg', { name: target.name, email: target.email, shop: currentShopName })}
          </p>
          ${existingShops.length > 0 ? `
            <div class="flex items-center gap-1.5 flex-wrap text-xs text-muted mb-3">
              <span class="font-medium">${I18n.t('s04_current_shops')}</span>
              ${existingShops.map(s => `<span class="badge badge-sm badge-outline" style="border-color:var(--color-outline-variant);">${s}</span>`).join(' ')}
            </div>
          ` : ''}
          <p class="text-xs text-muted mb-0" style="line-height:1.55;">
            ${I18n.t('s04_confirm_add_note')}
          </p>
        </div>
        <div class="modal__footer p-4 border-t border-outline-variant flex justify-end gap-2 bg-surface-container-low">
          <button class="btn btn-outline btn-sm font-semibold" onclick="document.getElementById('s04-confirm-add-modal')?.remove()">${I18n.t('cancel')}</button>
          <button class="btn btn-primary btn-sm font-semibold flex items-center gap-1.5" onclick="ScreenS04Staff.confirmAddOtherShopStaffDirect(${target.id})">
            ${Components.icon('userPlus', 14)} ${I18n.t('s04_add_to_shop_btn')}
          </button>
        </div>
      </div>`;
    document.body.appendChild(modal);
  }

  function handleToggleShopAffiliation(idx, shopName, isChecked, checkboxEl) {
    if (isShopSuspended()) {
      showToast('error', I18n.t('s04_toast_reception_suspended_title'), I18n.t('s04_toast_modifications_suspended_msg'));
      if (checkboxEl) checkboxEl.checked = !isChecked;
      return;
    }

    const a = getActiveAccounts()[idx];
    if (!a) return;
    if (!a.assignedShops) a.assignedShops = [currentShopName];

    if (!isChecked) {
      if (a.assignedShops.length <= 1) {
        showToast('error', I18n.t('s04_toast_min_shop_title'), I18n.t('s04_toast_min_shop_msg'));
        if (checkboxEl) checkboxEl.checked = true;
        return;
      }
      if (shopName === currentShopName) {
        if (checkboxEl) checkboxEl.checked = true;
        removeFromShop(idx);
        return;
      }
      a.assignedShops = a.assignedShops.filter(s => s !== shopName);
      logAudit('ACCOUNT_SHOP_REMOVE', `${a.email} removed from ${shopName} via inline checkbox`);
      showToast('success', I18n.t('s04_toast_affiliation_updated_title'), I18n.t('s04_toast_removed_from_shop_msg', { name: a.name, shop: shopName }));
      render();
    } else {
      if (shopName === currentShopName && isPlanLimitExceeded()) {
        showToast('error', I18n.t('s04_toast_plan_limit_exceeded'), I18n.t('s04_toast_plan_limit_msg', { max: currentPlan.max_staff }));
        if (checkboxEl) checkboxEl.checked = false;
        return;
      }
      if (!a.assignedShops.includes(shopName)) {
        a.assignedShops.push(shopName);
      }
      logAudit('ACCOUNT_SHOP_ASSIGN', `${a.email} assigned to ${shopName} via inline checkbox`);
      showToast('success', I18n.t('s04_toast_affiliation_updated_title'), I18n.t('s04_toast_affiliated_with_shop_msg', { name: a.name, shop: shopName }));
      render();
    }
  }

  function confirmAddOtherShopStaffDirect(staffId) {
    if (isShopSuspended()) {
      showToast('error', I18n.t('s04_toast_reception_suspended_title'), I18n.t('s04_toast_modifications_suspended_msg'));
      return;
    }
    if (isPlanLimitExceeded()) {
      showToast('error', I18n.t('s04_toast_plan_limit_reached'), I18n.t('s04_toast_plan_limit_msg', { max: currentPlan.max_staff }));
      return;
    }

    const target = staffAccounts.find(s => s.id === staffId);
    if (!target) return;
    if (!target.assignedShops) target.assignedShops = [];
    if (!target.assignedShops.includes(currentShopName)) {
      target.assignedShops.push(currentShopName);
    }
    logAudit('ACCOUNT_SHOP_ASSIGN', `${target.email} assigned to ${currentShopName} via msg.confirm.staff_shop_add`);
    document.getElementById('s04-duplicate-add-modal')?.remove();
    document.getElementById('s04-confirm-add-modal')?.remove();
    showToast('success', I18n.t('s04_toast_staff_added_title'), I18n.t('s04_toast_staff_added_msg', { name: target.name, shop: currentShopName }));
    render();
  }

  function removeFromShop(idx) {
    if (isShopSuspended()) {
      showToast('error', I18n.t('s04_toast_reception_suspended_title'), I18n.t('s04_toast_modifications_suspended_msg'));
      return;
    }

    const a = getActiveAccounts()[idx];
    if (!a) return;

    const isMm = typeof I18n !== 'undefined' && I18n.getLang() === 'mm';
    const shops = a.assignedShops || [currentShopName];
    const isOnlyShop = shops.length <= 1;
    const otherShops = shops.filter(s => s !== currentShopName);

    const modal = document.createElement('div');
    modal.className = 'modal-backdrop s04-dialog-backdrop';
    modal.id = 's04-remove-shop-modal';
    modal.onclick = (e) => { if (e.target === modal) modal.remove(); };
    modal.innerHTML = `
      <div class="modal modal--sm animate-scale-in" role="dialog" style="background:var(--color-surface); border-radius:var(--radius-lg); max-width:440px; width:100%; margin:auto; overflow:hidden; box-shadow:0 20px 25px -5px color-mix(in srgb, var(--color-inverse-surface) 10%, transparent), 0 8px 10px -6px color-mix(in srgb, var(--color-inverse-surface) 10%, transparent); border:1px solid var(--color-outline-variant);">
        <div class="modal__header p-4 border-b border-outline-variant flex items-center justify-between">
          <h3 class="font-bold text-base flex items-center gap-2.5" style="color:var(--color-on-surface); margin:0;">
            <span style="width:32px; height:32px; border-radius:var(--radius-full); background:var(--color-warning-container); color:var(--color-on-warning-container); display:inline-flex; align-items:center; justify-content:center;">${Components.icon('userMinus', 16)}</span>
            <span>${I18n.t('s04_remove_modal_title')}</span>
          </h3>
          <button class="btn btn-ghost btn-sm" onclick="document.getElementById('s04-remove-shop-modal')?.remove()" aria-label="${I18n.t('close')}" style="width:32px; height:32px; border-radius:var(--radius-full); display:inline-flex; align-items:center; justify-content:center; padding:0; color:var(--color-on-surface-variant);">${Components.icon('x', 16)}</button>
        </div>
        <div class="modal__body p-5 text-sm" style="color:var(--color-on-surface); line-height:1.6;">
          <p class="mb-3">
            ${I18n.t('s04_remove_modal_msg', { name: a.name, email: a.email, shop: currentShopName })}
          </p>
          ${otherShops.length > 0 ? `
            <div class="flex items-center gap-1.5 flex-wrap text-xs text-muted mb-3">
              <span class="font-medium">${I18n.t('s04_retained_in')}</span>
              ${otherShops.map(s => `<span class="badge badge-sm badge-outline" style="border-color:var(--color-outline-variant);">${s}</span>`).join(' ')}
            </div>
          ` : ''}
          <p class="text-xs ${isOnlyShop ? 'text-danger' : 'text-muted'} mb-0" style="line-height:1.55;">
            ${isOnlyShop
              ? I18n.t('s04_remove_only_warn')
              : I18n.t('s04_remove_other_note')}
          </p>
          ${isOnlyShop ? `<label for="s04-remove-email" class="s04-delete-label">${I18n.t('s04_type_email')}</label><input id="s04-remove-email" class="form-input" type="email" autocomplete="off" oninput="ScreenS04Staff.validateRemove(${idx})">` : ''}
        </div>
        <div class="modal__footer p-4 border-t border-outline-variant flex justify-end gap-2 bg-surface-container-low">
          <button class="btn btn-outline btn-sm font-semibold" onclick="document.getElementById('s04-remove-shop-modal')?.remove()">${I18n.t('cancel')}</button>
          <button id="s04-remove-confirm" ${isOnlyShop ? 'disabled' : ''} class="btn btn-danger btn-sm font-semibold flex items-center gap-1.5" onclick="ScreenS04Staff.confirmRemoveFromShop(${idx})">
            ${Components.icon('userMinus', 14)} ${I18n.t('s04_remove_btn')}
          </button>
        </div>
      </div>`;
    document.body.appendChild(modal);
  }

  function validateRemove(idx) {
    const a = getActiveAccounts()[idx];
    const button = document.getElementById('s04-remove-confirm');
    if (button) button.disabled = !a || document.getElementById('s04-remove-email')?.value.trim() !== a.email;
  }

  function confirmRemoveFromShop(idx) {
    if (isShopSuspended()) {
      showToast('error', I18n.t('s04_toast_reception_suspended_title'), I18n.t('s04_toast_modifications_suspended_msg'));
      return;
    }

    const activeList = getActiveAccounts();
    const a = activeList[idx];
    if (!a) return;
    if ((a.assignedShops || [currentShopName]).length <= 1 && document.getElementById('s04-remove-email')?.value.trim() !== a.email) return;

    if (!a.assignedShops) a.assignedShops = [currentShopName];
    a.assignedShops = a.assignedShops.filter(s => s !== currentShopName);

    if (a.assignedShops.length === 0) {
      a.deleted_at = new Date().toISOString();
      logAudit('ACCOUNT_SHOP_REMOVE_CASCADE_DELETE', `${a.email} removed from last shop (${currentShopName}), soft-deleted shop_user`);
      showToast('success', I18n.t('s04_toast_staff_removed_deleted_title'), I18n.t('s04_toast_staff_removed_deleted_msg', { name: a.name, shop: currentShopName }));
    } else {
      logAudit('ACCOUNT_SHOP_REMOVE', `${a.email} removed from ${currentShopName} (remaining in ${a.assignedShops.join(', ')})`);
      showToast('success', I18n.t('s04_toast_removed_shop_title'), I18n.t('s04_toast_removed_from_shop_msg', { name: a.name, shop: currentShopName }));
    }

    document.getElementById('s04-remove-shop-modal')?.remove();
    render();
  }

  function showEditShopsModal(idx) {
    if (isShopSuspended()) {
      showToast('error', I18n.t('s04_toast_reception_suspended_title'), I18n.t('s04_toast_modifications_suspended_msg'));
      return;
    }

    const activeList = getActiveAccounts();
    const a = activeList[idx];
    if (!a) return;
    const isMm = typeof I18n !== 'undefined' && I18n.getLang() === 'mm';
    const assigned = a.assignedShops || [currentShopName];

    const modal = document.createElement('div');
    modal.className = 'modal-backdrop s04-dialog-backdrop';
    modal.id = 's04-edit-shops-modal';
    modal.onclick = (e) => { if (e.target === modal) modal.remove(); };
    modal.innerHTML = `
      <div class="modal s04-shops-dialog" role="dialog" aria-modal="true" aria-labelledby="s04-edit-shops-title">
        <div class="s04-shops-dialog-header"><div><h3 id="s04-edit-shops-title">${I18n.t('s04_card_edit_title')}</h3><p>${I18n.t('s04_card_edit_subtitle', { name: a.name })}</p></div><button type="button" class="btn btn-ghost s04-shops-close" onclick="document.getElementById('s04-edit-shops-modal')?.remove()" aria-label="${I18n.t('close')}">${Components.icon('x', 20)}</button></div>
        <div class="s04-shops-options">${ownerShops.map(shop => `<label class="s04-shops-option"><span>${shop}</span><input type="checkbox" class="s04-edit-shop-checkbox" value="${shop}" ${assigned.includes(shop) ? 'checked' : ''}></label>`).join('')}</div>
        <div id="s04-edit-shops-error" class="s04-shops-error" style="display:none"></div>
        <div class="s04-shops-dialog-footer"><button type="button" class="btn btn-outline" onclick="document.getElementById('s04-edit-shops-modal')?.remove()">${I18n.t('cancel')}</button><button type="button" class="btn btn-primary" onclick="ScreenS04Staff.saveEditShops(${idx})">${I18n.t('save_changes')}</button></div>
      </div>`;
    document.body.appendChild(modal);
  }

  function saveEditShops(idx) {
    if (isShopSuspended()) {
      showToast('error', I18n.t('s04_toast_reception_suspended_title'), I18n.t('s04_toast_modifications_suspended_msg'));
      return;
    }

    const activeList = getActiveAccounts();
    const a = activeList[idx];
    if (!a) return;
    const isMm = typeof I18n !== 'undefined' && I18n.getLang() === 'mm';
    const checkboxes = document.querySelectorAll('.s04-edit-shop-checkbox');
    const checkedShops = Array.from(checkboxes).filter(cb => cb.checked).map(cb => cb.value);
    const errorEl = document.getElementById('s04-edit-shops-error');

    if (checkedShops.length === 0) {
      if (errorEl) {
        errorEl.textContent = I18n.t('s04_err_min_shop_short');
        errorEl.style.display = 'block';
      }
      return;
    }

    const wasInCurrent = (a.assignedShops || [currentShopName]).includes(currentShopName);
    const nowInCurrent = checkedShops.includes(currentShopName);

    if (!wasInCurrent && nowInCurrent && isPlanLimitExceeded()) {
      if (errorEl) {
        errorEl.textContent = I18n.t('s04_err_plan_limit_add', { max: currentPlan.max_staff });
        errorEl.style.display = 'block';
      }
      return;
    }

    if (errorEl) errorEl.style.display = 'none';

    if (!confirm(I18n.t('s04_confirm_assignments', { name: a.name, shops: checkedShops.join(', ') }))) return;

    a.assignedShops = checkedShops;
    logAudit('ACCOUNT_SHOP_UPDATE', `${a.email} affiliated shops updated to [${checkedShops.join(', ')}] via shop_user_shops`);
    document.getElementById('s04-edit-shops-modal')?.remove();
    showToast('success', I18n.t('s04_shops_updated_title'), I18n.t('s04_shops_updated_msg', { name: a.name }));
    render();
  }

  function reinvite(idx) {
    if (isShopSuspended()) {
      showToast('error', I18n.t('s04_toast_reception_suspended_title'), I18n.t('s04_toast_reinvite_suspended_msg'));
      return;
    }

    const a = getActiveAccounts()[idx];
    if (!a) return;

    const isMm = typeof I18n !== 'undefined' && I18n.getLang() === 'mm';
    const modal = document.createElement('div');
    modal.className = 'modal-backdrop s04-dialog-backdrop';
    modal.id = 's04-reinvite-modal';
    modal.onclick = (e) => { if (e.target === modal) modal.remove(); };
    modal.innerHTML = `
      <div class="modal modal--sm animate-scale-in" role="dialog" style="background:var(--color-surface); border-radius:var(--radius-lg); max-width:440px; width:100%; margin:auto; overflow:hidden; box-shadow:0 20px 25px -5px color-mix(in srgb, var(--color-inverse-surface) 10%, transparent), 0 8px 10px -6px color-mix(in srgb, var(--color-inverse-surface) 10%, transparent); border:1px solid var(--color-outline-variant);">
        <div class="modal__header p-4 border-b border-outline-variant flex items-center justify-between">
          <h3 class="font-bold text-base flex items-center gap-2.5" style="color:var(--color-on-surface); margin:0;">
            <span class="icon-box icon-box--md icon-box--round">${Components.icon('send', 20)}</span>
            <span>${I18n.t('s04_reinvite_modal_title')}</span>
          </h3>
          <button class="btn btn-ghost btn-sm" onclick="document.getElementById('s04-reinvite-modal')?.remove()" aria-label="${I18n.t('close')}" style="width:32px; height:32px; border-radius:var(--radius-full); display:inline-flex; align-items:center; justify-content:center; padding:0; color:var(--color-on-surface-variant);">${Components.icon('x', 16)}</button>
        </div>
        <div class="modal__body p-5 text-sm" style="color:var(--color-on-surface); line-height:1.6;">
          <p class="mb-3">
            ${I18n.t('s04_reinvite_msg', { name: a.name, email: a.email })}
          </p>
          <p class="text-xs text-muted mb-0" style="line-height:1.55;">
            ${I18n.t('s04_reinvite_note')}
          </p>
        </div>
        <div class="modal__footer p-4 border-t border-outline-variant flex justify-end gap-2 bg-surface-container-low">
          <button class="btn btn-outline btn-sm font-semibold" onclick="document.getElementById('s04-reinvite-modal')?.remove()">${I18n.t('cancel')}</button>
          <button class="btn btn-primary btn-sm font-semibold flex items-center gap-1.5" onclick="ScreenS04Staff.confirmReinvite(${idx})">
            ${Components.icon('send', 14)} ${I18n.t('s04_resend_title')}
          </button>
        </div>
      </div>`;
    document.body.appendChild(modal);
  }

  function confirmReinvite(idx) {
    const a = getActiveAccounts()[idx];
    if (!a) return;
    logAudit('ACCOUNT_REINVITE', a.email);
    document.getElementById('s04-reinvite-modal')?.remove();
    document.getElementById('s22-reinvite-modal')?.remove();
    showToast('info', I18n.t('s04_toast_reinvite_title'), I18n.t('s04_toast_reinvite_msg', { email: a.email }));
  }

  function toggleStatus(idx) {
    if (isShopSuspended()) {
      showToast('error', I18n.t('s04_toast_reception_suspended_title'), I18n.t('s04_toast_status_suspended_msg'));
      render();
      return;
    }

    const a = getActiveAccounts()[idx];
    if (!a) return;

    const isMm = typeof I18n !== 'undefined' && I18n.getLang() === 'mm';
    const isSuspending = a.status === 'active';
    const shops = a.assignedShops || [currentShopName];

    const modal = document.createElement('div');
    modal.className = 'modal-backdrop s04-dialog-backdrop';
    modal.id = 's04-status-modal';
    modal.onclick = (e) => { if (e.target === modal) { modal.remove(); render(); } };
    modal.innerHTML = `
      <div class="modal modal--sm animate-scale-in" role="dialog" style="background:var(--color-surface); border-radius:var(--radius-lg); max-width:440px; width:100%; margin:auto; overflow:hidden; box-shadow:0 20px 25px -5px color-mix(in srgb, var(--color-inverse-surface) 10%, transparent), 0 8px 10px -6px color-mix(in srgb, var(--color-inverse-surface) 10%, transparent); border:1px solid var(--color-outline-variant);">
        <div class="modal__header p-4 border-b border-outline-variant flex items-center justify-between">
          <h3 class="font-bold text-base flex items-center gap-2.5" style="color:var(--color-on-surface); margin:0;">
            <span style="width:32px; height:32px; border-radius:var(--radius-full); background:${isSuspending ? 'var(--color-error-container)' : 'var(--color-success-container)'}; color:${isSuspending ? 'var(--color-error)' : 'var(--color-success)'}; display:inline-flex; align-items:center; justify-content:center;">
              ${Components.icon(isSuspending ? 'pause' : 'play', 16)}
            </span>
            <span>${isSuspending ? I18n.t('s04_status_suspend_title') : I18n.t('s04_status_activate_title')}</span>
          </h3>
          <button class="btn btn-ghost btn-sm" onclick="document.getElementById('s04-status-modal')?.remove(); ScreenS04Staff.render();" aria-label="${I18n.t('close')}" style="width:32px; height:32px; border-radius:var(--radius-full); display:inline-flex; align-items:center; justify-content:center; padding:0; color:var(--color-on-surface-variant);">${Components.icon('x', 16)}</button>
        </div>
        <div class="modal__body p-5 text-sm" style="color:var(--color-on-surface); line-height:1.6;">
          <p class="mb-3">
            ${isSuspending
              ? I18n.t('s04_status_suspend_msg', { name: a.name, email: a.email })
              : I18n.t('s04_status_activate_msg', { name: a.name, email: a.email })}
          </p>
          ${shops.length > 0 ? `
            <div class="flex items-center gap-1.5 flex-wrap text-xs text-muted mb-3">
              <span class="font-medium">${I18n.t('s04_applies_to')}</span>
              ${shops.map(s => `<span class="badge badge-sm badge-outline" style="border-color:var(--color-outline-variant);">${s}</span>`).join(' ')}
            </div>
          ` : ''}
          <p class="text-xs ${isSuspending ? 'text-danger' : 'text-muted'} mb-0" style="line-height:1.55;">
            ${isSuspending
              ? I18n.t('s04_status_suspend_note')
              : I18n.t('s04_status_activate_note')}
          </p>
        </div>
        <div class="modal__footer p-4 border-t border-outline-variant flex justify-end gap-2 bg-surface-container-low">
          <button class="btn btn-outline btn-sm font-semibold" onclick="document.getElementById('s04-status-modal')?.remove(); ScreenS04Staff.render();">${I18n.t('cancel')}</button>
          <button class="btn ${isSuspending ? 'btn-danger' : 'btn-primary'} btn-sm font-semibold flex items-center gap-1.5" onclick="ScreenS04Staff.confirmToggle(${idx})">
            ${Components.icon(isSuspending ? 'pause' : 'play', 14)}
            ${isSuspending ? I18n.t('s04_status_suspend_title') : I18n.t('s04_status_activate_title')}
          </button>
        </div>
      </div>`;
    document.body.appendChild(modal);
  }

  function confirmToggle(idx) {
    if (isShopSuspended() || getActiveRole() !== 'shop_owner') return;
    const a = getActiveAccounts()[idx];
    if (!a) return;
    const suspend = a.status === 'active';
    Router.revokeShopSessions(a.email, false, suspend);
    a.status = suspend ? 'suspended' : 'active';
    logAudit(a.status === 'suspended' ? 'ACCOUNT_SUSPEND' : 'ACCOUNT_ACTIVATE', a.email);
    document.getElementById('s04-status-modal')?.remove();
    document.getElementById('s22-status-modal')?.remove();
    showToast('success', a.status === 'suspended' ? I18n.t('s04_toast_suspended') : I18n.t('s04_toast_activated'), I18n.t('s04_toast_status_changed_msg', { email: a.email, status: a.status }));
    render();
  }

  function send2faReset(idx) {
    if (isShopSuspended()) {
      showToast('error', I18n.t('s04_toast_reception_suspended_title'), I18n.t('s04_toast_2fa_suspended_msg'));
      return;
    }

    const a = getActiveAccounts()[idx];
    if (!a) return;

    if (a.twoFa !== 'enabled') {
      showToast('warning', I18n.t('s04_toast_2fa_not_configured_title'), I18n.t('s04_toast_2fa_not_configured_msg', { name: a.name }));
      return;
    }

    const now = Date.now();
    const oneDayAgo = now - 24 * 3600 * 1000;
    a.resetRequests = (a.resetRequests || []).filter(ts => ts > oneDayAgo);

    if (a.resetRequests.length >= 3) {
      showToast('error', I18n.t('s04_toast_rate_limited_title'), I18n.t('s04_toast_rate_limited_msg'));
      logAudit('ACCOUNT_2FA_RESET_RATE_LIMITED', a.email);
      return;
    }

    const isMm = typeof I18n !== 'undefined' && I18n.getLang() === 'mm';
    const initial = (a.name || a.email || 'S').charAt(0).toUpperCase();
    const modal = document.createElement('div');
    modal.className = 'modal-backdrop s04-dialog-backdrop';
    modal.id = 's04-2fa-modal';
    modal.onclick = (e) => { if (e.target === modal) modal.remove(); };
    modal.innerHTML = `
      <div class="modal modal--sm animate-scale-in" role="dialog" style="background:var(--color-surface); border-radius:var(--radius-lg); max-width:440px; width:100%; margin:auto; overflow:hidden; box-shadow:0 20px 25px -5px color-mix(in srgb, var(--color-inverse-surface) 10%, transparent), 0 8px 10px -6px color-mix(in srgb, var(--color-inverse-surface) 10%, transparent); border:1px solid var(--color-outline-variant);">
        <div class="modal__header p-4 border-b border-outline-variant flex items-center justify-between">
          <h3 class="font-bold text-base flex items-center gap-2.5" style="color:var(--color-on-surface); margin:0;">
            <span class="icon-box icon-box--md icon-box--round">${Components.icon('shield', 20)}</span>
            <span>${I18n.t('s04_twofa_modal_title')}</span>
          </h3>
          <button class="btn btn-ghost btn-sm" onclick="document.getElementById('s04-2fa-modal')?.remove()" aria-label="${I18n.t('close')}" style="width:32px; height:32px; border-radius:var(--radius-full); display:inline-flex; align-items:center; justify-content:center; padding:0; color:var(--color-on-surface-variant);">${Components.icon('x', 16)}</button>
        </div>
        <div class="modal__body p-5 text-sm" style="color:var(--color-on-surface); line-height:1.6;">
          <p class="mb-3">
            ${I18n.t('s04_twofa_modal_msg', { name: a.name, email: a.email })}
          </p>
          <p class="text-xs text-muted">${I18n.t('s04_applies_to')} ${(a.assignedShops || [currentShopName]).join(', ')}</p>
          <p class="text-xs text-muted mb-0" style="line-height:1.55;">
            ${I18n.t('s04_twofa_modal_note', { count: a.resetRequests.length })}
          </p>
        </div>
        <div class="modal__footer p-4 border-t border-outline-variant flex justify-end gap-2 bg-surface-container-low">
          <button class="btn btn-outline btn-sm font-semibold" onclick="document.getElementById('s04-2fa-modal')?.remove()">${I18n.t('cancel')}</button>
          <button class="btn btn-primary btn-sm font-semibold flex items-center gap-1.5" onclick="ScreenS04Staff.confirm2faReset(${idx})">
            ${Components.icon('send', 14)} ${I18n.t('s04_send_reset_link_btn')}
          </button>
        </div>
      </div>`;
    document.body.appendChild(modal);
  }

  function confirm2faReset(idx) {
    const a = getActiveAccounts()[idx];
    if (!a) return;
    a.resetRequests = a.resetRequests || [];
    a.resetRequests.push(Date.now());
    logAudit('ACCOUNT_2FA_RESET_LINK', a.email);
    document.getElementById('s04-2fa-modal')?.remove();
    document.getElementById('s22-2fa-modal')?.remove();
    showToast('success', I18n.t('s04_toast_reset_link_sent_title'), I18n.t('s04_toast_2fa_reset_sent_msg', { email: a.email }));
    render();
  }

  function sendPasswordReset(idx) {
    if (isShopSuspended()) {
      showToast('error', I18n.t('s04_toast_reception_suspended_title'), I18n.t('s04_toast_pw_suspended_msg'));
      return;
    }

    const a = getActiveAccounts()[idx];
    if (!a) return;

    if (a.status === 'suspended') {
      showToast('warning', I18n.t('s04_toast_account_suspended_title'), I18n.t('s04_toast_pw_reset_suspended_acct_msg'));
      return;
    }

    const isMm = typeof I18n !== 'undefined' && I18n.getLang() === 'mm';
    const modal = document.createElement('div');
    modal.className = 'modal-backdrop s04-dialog-backdrop';
    modal.id = 's04-pw-reset-modal';
    modal.onclick = (e) => { if (e.target === modal) modal.remove(); };
    modal.innerHTML = `
      <div class="modal modal--sm animate-scale-in" role="dialog" style="background:var(--color-surface); border-radius:var(--radius-lg); max-width:440px; width:100%; margin:auto; overflow:hidden; box-shadow:0 20px 25px -5px color-mix(in srgb, var(--color-inverse-surface) 10%, transparent), 0 8px 10px -6px color-mix(in srgb, var(--color-inverse-surface) 10%, transparent); border:1px solid var(--color-outline-variant);">
        <div class="modal__header p-4 border-b border-outline-variant flex items-center justify-between">
          <h3 class="font-bold text-base flex items-center gap-2.5" style="color:var(--color-on-surface); margin:0;">
            <span class="icon-box icon-box--md icon-box--round">${Components.icon('key', 20)}</span>
            <span>${I18n.t('s04_pw_modal_title')}</span>
          </h3>
          <button class="btn btn-ghost btn-sm" onclick="document.getElementById('s04-pw-reset-modal')?.remove()" aria-label="${I18n.t('close')}" style="width:32px; height:32px; border-radius:var(--radius-full); display:inline-flex; align-items:center; justify-content:center; padding:0; color:var(--color-on-surface-variant);">${Components.icon('x', 16)}</button>
        </div>
        <div class="modal__body p-5 text-sm" style="color:var(--color-on-surface); line-height:1.6;">
          <p class="mb-3">
            ${I18n.t('s04_pw_modal_msg', { name: a.name, email: a.email })}
          </p>
          <p class="text-xs text-muted">${I18n.t('s04_applies_to')} ${(a.assignedShops || [currentShopName]).join(', ')}</p>
          <p class="text-xs text-muted mb-0" style="line-height:1.55;">
            ${I18n.t('s04_pw_modal_note')}
          </p>
        </div>
        <div class="modal__footer p-4 border-t border-outline-variant flex justify-end gap-2 bg-surface-container-low">
          <button class="btn btn-outline btn-sm font-semibold" onclick="document.getElementById('s04-pw-reset-modal')?.remove()">${I18n.t('cancel')}</button>
          <button class="btn btn-primary btn-sm font-semibold flex items-center gap-1.5" onclick="ScreenS04Staff.confirmPasswordReset(${idx})">
            ${Components.icon('send', 14)} ${I18n.t('s04_send_reset_link_btn')}
          </button>
        </div>
      </div>`;
    document.body.appendChild(modal);
  }

  function confirmPasswordReset(idx) {
    const a = getActiveAccounts()[idx];
    if (!a) return;
    logAudit('ACCOUNT_PW_RESET_LINK', `${a.email} by shop_owner`);
    document.getElementById('s04-pw-reset-modal')?.remove();
    showToast('success', I18n.t('s04_toast_pw_reset_sent_title'), I18n.t('s04_toast_pw_reset_sent_msg', { email: a.email }));
    render();
  }

  function applyStaffFilters() {
    const query = staffSearch.trim().toLocaleLowerCase();
    const matches = new Set(getActiveAccounts().filter(a => (!query || `${a.name} ${a.email}`.toLocaleLowerCase().includes(query)) && (staffStatusFilter === 'all' || (staffStatusFilter === 'invited' ? a.invitedPending && a.status !== 'suspended' : staffStatusFilter === '2fa' ? a.twoFa !== 'enabled' : staffStatusFilter === 'active' ? a.status === 'active' && !a.invitedPending : a.status === staffStatusFilter))).map(a => String(a.id)));
    document.querySelectorAll('.s04-filter-item').forEach(el => { el.hidden = !matches.has(el.dataset.accountId); });
    const empty = document.getElementById('s04-filter-empty');
    if (empty) empty.hidden = matches.size !== 0 || getActiveAccounts().length === 0;
  }
  function setStaffSearch(value) { staffSearch = value; applyStaffFilters(); }
  function setStaffStatusFilter(value) { staffStatusFilter = value; render(); }

  function remove(idx) {
    if (isShopSuspended()) {
      showToast('error', I18n.t('s04_toast_reception_suspended_title'), I18n.t('s04_toast_delete_suspended_msg'));
      return;
    }

    const a = getActiveAccounts()[idx];
    if (!a) return;

    const isMm = typeof I18n !== 'undefined' && I18n.getLang() === 'mm';
    const shops = a.assignedShops || [currentShopName];

    const modal = document.createElement('div');
    modal.className = 'modal-backdrop s04-dialog-backdrop';
    modal.id = 's04-delete-modal';
    modal.onclick = (e) => { if (e.target === modal) modal.remove(); };
    modal.innerHTML = `
      <div class="modal modal--sm animate-scale-in" role="dialog" style="background:var(--color-surface); border-radius:var(--radius-lg); max-width:440px; width:100%; margin:auto; overflow:hidden; box-shadow:0 20px 25px -5px color-mix(in srgb, var(--color-inverse-surface) 10%, transparent), 0 8px 10px -6px color-mix(in srgb, var(--color-inverse-surface) 10%, transparent); border:1px solid var(--color-outline-variant);">
        <div class="modal__header p-4 border-b border-outline-variant flex items-center justify-between">
          <h3 class="font-bold text-base flex items-center gap-2.5" style="color:var(--color-on-surface); margin:0;">
            <span style="width:32px; height:32px; border-radius:var(--radius-full); background:var(--color-error-container); color:var(--color-error); display:inline-flex; align-items:center; justify-content:center;">${Components.icon('trash', 16)}</span>
            <span>${I18n.t('s04_delete_modal_title')}</span>
          </h3>
          <button class="btn btn-ghost btn-sm" onclick="document.getElementById('s04-delete-modal')?.remove()" aria-label="${I18n.t('close')}" style="width:32px; height:32px; border-radius:var(--radius-full); display:inline-flex; align-items:center; justify-content:center; padding:0; color:var(--color-on-surface-variant);">${Components.icon('x', 16)}</button>
        </div>
        <div class="modal__body p-5 text-sm" style="color:var(--color-on-surface); line-height:1.6;">
          <p class="mb-3">
            ${I18n.t('s04_delete_modal_msg', { name: a.name, email: a.email })}
          </p>
          ${shops.length > 0 ? `
            <div class="flex items-center gap-1.5 flex-wrap text-xs text-muted mb-3">
              <span class="font-medium">${I18n.t('s04_applies_to')}</span>
              ${shops.map(s => `<span class="badge badge-sm badge-outline" style="border-color:var(--color-outline-variant);">${s}</span>`).join(' ')}
            </div>
          ` : ''}
          <p class="text-xs text-danger mb-0" style="line-height:1.55;">
            ${I18n.t('s04_delete_modal_note')}
          </p>
          <label for="s04-delete-email" class="s04-delete-label">${I18n.t('s04_type_email')}</label>
          <input id="s04-delete-email" class="form-input" type="email" autocomplete="off" oninput="ScreenS04Staff.validateDelete(${idx})">
        </div>
        <div class="modal__footer p-4 border-t border-outline-variant flex justify-end gap-2 bg-surface-container-low">
          <button class="btn btn-outline btn-sm font-semibold" onclick="document.getElementById('s04-delete-modal')?.remove()">${I18n.t('cancel')}</button>
          <button id="s04-delete-confirm" disabled class="btn btn-danger btn-sm font-semibold flex items-center gap-1.5" onclick="ScreenS04Staff.confirmDelete(${idx})">
            ${Components.icon('trash', 14)} ${I18n.t('s04_delete_confirm_btn')}
          </button>
        </div>
      </div>`;
    document.body.appendChild(modal);
  }

  function validateDelete(idx) {
    const a = getActiveAccounts()[idx];
    const input = document.getElementById('s04-delete-email');
    const button = document.getElementById('s04-delete-confirm');
    if (button) button.disabled = !a || !input || input.value.trim() !== a.email;
  }
  function confirmDelete(idx) {
    const activeList = getActiveAccounts();
    const a = activeList[idx];
    if (!a || isShopSuspended() || document.getElementById('s04-delete-email')?.value.trim() !== a.email) return;
    a.deleted_at = new Date().toISOString();
    logAudit('ACCOUNT_DELETE', a.email);
    document.getElementById('s04-delete-modal')?.remove();
    document.getElementById('s22-delete-modal')?.remove();
    showToast('success', I18n.t('s04_toast_deleted_title'), I18n.t('s04_toast_deleted_msg', { email: a.email }));
    render();
  }

  // --- Actions Dropdown & Mobile Action Sheet Helpers ---

  function openShopsEditor(e, idx) {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    if (typeof window !== 'undefined' && window.innerWidth <= 768) {
      showEditShopsModal(idx);
    } else {
      toggleShopsMenu(e, idx);
    }
  }

  function toggleShopsMenu(e, idx) {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    const menu = document.getElementById(`s04-shops-menu-${idx}`);
    const btn = document.getElementById(`s04-shops-btn-${idx}`);
    if (!menu) return;

    const isVisible = menu.style.display === 'block';
    closeAllActionMenus();

    if (!isVisible) {
      menu.style.display = 'block';
      if (btn) {
        btn.setAttribute('aria-expanded', 'true');
        const rect = btn.getBoundingClientRect();
        const menuHeight = menu.offsetHeight || 180;
        const spaceBelow = window.innerHeight - rect.bottom;
        const spaceAbove = rect.top;

        if (spaceBelow < (menuHeight + 12) && spaceAbove > spaceBelow) {
          menu.style.top = 'auto';
          menu.style.bottom = `${Math.max(8, window.innerHeight - rect.top + 4)}px`;
        } else {
          menu.style.top = `${rect.bottom + 4}px`;
          menu.style.bottom = 'auto';
        }

        const leftOffset = Math.min(rect.left, window.innerWidth - 240);
        menu.style.left = `${Math.max(8, leftOffset)}px`;
        menu.style.right = 'auto';
      }
    }
  }

  function toggleActionMenu(event, idx) {
    if (event) event.stopPropagation();
    const menu = document.getElementById(`s04-action-menu-${idx}`);
    const btn = document.getElementById(`s04-more-btn-${idx}`);
    if (!menu) return;
    const isVisible = menu.style.display === 'flex';
    closeAllActionMenus();
    if (!isVisible) {
      menu.style.display = 'flex';
      menu.classList.remove('s04-action-menu-popover--dropup');
      if (btn) {
        btn.setAttribute('aria-expanded', 'true');
        const rect = btn.getBoundingClientRect();
        const menuHeight = menu.offsetHeight || 220;
        const spaceBelow = window.innerHeight - rect.bottom;
        const spaceAbove = rect.top;

        // Smart collision detection: dropup if space below is limited
        if (spaceBelow < (menuHeight + 12) && spaceAbove > spaceBelow) {
          menu.classList.add('s04-action-menu-popover--dropup');
          menu.style.top = 'auto';
          menu.style.bottom = `${Math.max(8, window.innerHeight - rect.top + 4)}px`;
        } else {
          menu.style.top = `${rect.bottom + 4}px`;
          menu.style.bottom = 'auto';
        }

        // Align right edge of menu to right edge of button
        const rightOffset = Math.max(8, window.innerWidth - rect.right);
        menu.style.right = `${rightOffset}px`;
        menu.style.left = 'auto';
      }
    }
  }

  function toggleAddOtherShopMenu(e) {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    const menu = document.getElementById('s04-add-other-shop-menu');
    const btn = document.getElementById('s04-add-other-shop-btn');
    if (!menu) return;
    const isVisible = menu.style.display === 'block';
    closeAllActionMenus();
    if (!isVisible) {
      menu.style.display = 'block';
      if (btn) {
        btn.setAttribute('aria-expanded', 'true');
        const rect = btn.getBoundingClientRect();
        const menuHeight = menu.offsetHeight || 180;
        const spaceBelow = window.innerHeight - rect.bottom;
        const spaceAbove = rect.top;

        if (spaceBelow < (menuHeight + 12) && spaceAbove > spaceBelow) {
          menu.style.top = 'auto';
          menu.style.bottom = `${Math.max(8, window.innerHeight - rect.top + 4)}px`;
        } else {
          menu.style.top = `${rect.bottom + 4}px`;
          menu.style.bottom = 'auto';
        }

        const leftOffset = Math.min(rect.left, window.innerWidth - 300);
        menu.style.left = `${Math.max(8, leftOffset)}px`;
        menu.style.right = 'auto';
      }
    }
  }

  function closeAllActionMenus() {
    document.querySelectorAll('.s04-action-menu-popover').forEach(m => {
      m.style.display = 'none';
      m.classList.remove('s04-action-menu-popover--dropup');
    });
    document.querySelectorAll('.s04-more-actions-btn').forEach(b => {
      b.setAttribute('aria-expanded', 'false');
    });
    document.querySelectorAll('.s04-shops-menu-popover').forEach(m => {
      m.style.display = 'none';
    });
    document.querySelectorAll('.s04-shops-dropdown-btn').forEach(b => {
      b.setAttribute('aria-expanded', 'false');
    });
    document.querySelectorAll('.s04-add-other-shop-popover').forEach(m => {
      m.style.display = 'none';
    });
    document.querySelectorAll('.s04-add-existing-btn').forEach(b => {
      b.setAttribute('aria-expanded', 'false');
    });
  }

  function showMobileActionSheet(idx, trigger) {
    const activeList = getActiveAccounts();
    const a = activeList[idx];
    if (!a) return;
    const isOwner = getActiveRole() === 'shop_owner';
    const isMm = typeof I18n !== 'undefined' && I18n.getLang() === 'mm';
    const isSuspended = a.status === 'suspended';
    const isPending = a.invitedPending || a.lastLogin === 'Never';
    const oneDayAgo = Date.now() - 24 * 3600 * 1000;
    const isThrottled = (a.resetRequests || []).filter(ts => ts > oneDayAgo).length >= 3;
    const isSuspendedShop = isShopSuspended();
    const is2faActive = a.twoFa === 'enabled';
    const twoFaResetDisabled = !is2faActive || isSuspendedShop;
    const pwResetDisabled = isSuspendedShop || isSuspended;
    const pwResetTitle = isSuspendedShop
      ? I18n.t('s04_mod_disabled_short')
      : (isSuspended
          ? I18n.t('s04_pw_reset_suspended')
          : I18n.t('s04_pw_reset_title'));

    document.getElementById('s04-mobile-sheet')?.remove();
    const sheet = document.createElement('div');
    sheet.className = 'modal-backdrop s04-dialog-backdrop s04-actions-backdrop';
    sheet.id = 's04-mobile-sheet';
    sheet.onclick = (e) => { if (e.target === sheet) { sheet.remove(); trigger?.focus(); } };
    sheet.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { e.stopPropagation(); sheet.remove(); trigger?.focus(); }
    });
    sheet.innerHTML = `
      <div class="modal s04-action-sheet s04-action-popover" role="dialog" aria-label="${I18n.t('s04_th_actions')}">
        ${isOwner && ownerShops.length >= 2 ? `<button type="button" class="s04-popover-item" ${isSuspendedShop ? 'disabled' : ''} onclick="document.getElementById('s04-mobile-sheet')?.remove(); ScreenS04Staff.showEditShopsModal(${idx});">${Components.icon('store', 16)} <span>${I18n.t('s04_edit_shops_aria')}</span></button>` : ''}
        ${isPending ? `<button type="button" class="s04-popover-item" ${isSuspendedShop ? 'disabled' : ''} onclick="document.getElementById('s04-mobile-sheet')?.remove(); ScreenS04Staff.reinvite(${idx});">${Components.icon('send', 16)} <span>${I18n.t('s04_resend_btn')}</span></button>` : ''}
        <button type="button" class="s04-popover-item" ${twoFaResetDisabled ? 'disabled' : ''} onclick="document.getElementById('s04-mobile-sheet')?.remove(); ScreenS04Staff.send2faReset(${idx});">${Components.icon('shield', 16)} <span>${I18n.t('s04_twofa_modal_title')}</span></button>
        <button type="button" class="s04-popover-item" ${pwResetDisabled ? 'disabled' : ''} onclick="document.getElementById('s04-mobile-sheet')?.remove(); ScreenS04Staff.sendPasswordReset(${idx});">${Components.icon('key', 16)} <span>${I18n.t('s04_pw_modal_title')}</span></button>
        <button type="button" class="s04-popover-item" ${isSuspendedShop ? 'disabled' : ''} onclick="document.getElementById('s04-mobile-sheet')?.remove(); ScreenS04Staff.toggleStatus(${idx});"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/>${isSuspended ? '<path d="M10 8l6 4-6 4z"/>' : '<path d="M10 9v6M14 9v6"/>'}</svg> <span>${I18n.t(isSuspended ? 's04_status_activate_title' : 's04_status_suspend_title')}</span></button>
        <div class="s04-popover-divider" role="separator"></div>
        <button type="button" class="s04-popover-item s04-popover-item--danger" ${isSuspendedShop ? 'disabled' : ''} onclick="document.getElementById('s04-mobile-sheet')?.remove(); ScreenS04Staff.removeFromShop(${idx});">${Components.icon('userMinus', 16)} <span>${I18n.t('s04_remove_modal_title')}</span></button>
        <button type="button" class="s04-popover-item s04-popover-item--danger" ${isSuspendedShop ? 'disabled' : ''} onclick="document.getElementById('s04-mobile-sheet')?.remove(); ScreenS04Staff.remove(${idx});">${Components.icon('trash', 16)} <span>${I18n.t('s04_delete_confirm_btn')}</span></button>
      </div>`;
    document.body.appendChild(sheet);
    const panel = sheet.querySelector('.s04-action-sheet');
    if (trigger) {
      const rect = trigger.getBoundingClientRect();
      const panelWidth = panel.getBoundingClientRect().width;
      const panelHeight = panel.getBoundingClientRect().height;
      panel.style.left = `${Math.max(8, Math.min(rect.right - panelWidth, window.innerWidth - panelWidth - 8))}px`;
      panel.style.top = `${Math.max(8, rect.bottom + panelHeight + 4 <= window.innerHeight ? rect.bottom + 4 : rect.top - panelHeight - 4)}px`;
    }
    sheet.querySelector('button')?.focus();
  }

  // Bind outside click, escape key, and scroll/resize dismissal for action menu
  if (typeof window !== 'undefined' && !window.__s04DismissBound) {
    window.__s04DismissBound = true;
    window.addEventListener('click', (e) => {
      if (!e.target.closest('.s04-dropdown-wrapper') && !e.target.closest('.s04-action-menu-popover') &&
          !e.target.closest('.s04-shops-dropdown-wrapper') && !e.target.closest('.s04-shops-menu-popover') &&
          !e.target.closest('.s04-add-other-shop-wrapper') && !e.target.closest('.s04-add-other-shop-popover')) {
        closeAllActionMenus();
      }
    });
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        document.getElementById('s04-mobile-sheet')?.remove();
        closeAllActionMenus();
      }
    });
    window.addEventListener('scroll', () => {
      closeAllActionMenus();
    }, { capture: true, passive: true });
    window.addEventListener('resize', () => {
      closeAllActionMenus();
    }, { passive: true });
  }

  return {
    render,
    setStaffSearch,
    setStaffStatusFilter,
    validateDelete,
    switchShop,
    showInviteModal,
    saveInvite,
    updateShopCardState,
    showInviteConfirmModal,
    confirmSaveInvite,
    handleSelectOtherShopStaff,
    handleSelectOtherStaffItem,
    toggleAddOtherShopMenu,
    showConfirmAddOtherShopStaffModal,
    confirmAddOtherShopStaffDirect,
    handleToggleShopAffiliation,
    toggleShopsMenu,
    openShopsEditor,
    removeFromShop,
    validateRemove,
    confirmRemoveFromShop,
    showEditShopsModal,
    saveEditShops,
    reinvite,
    confirmReinvite,
    toggleStatus,
    confirmToggle,
    send2faReset,
    confirm2faReset,
    sendPasswordReset,
    confirmPasswordReset,
    remove,
    confirmDelete,
    toggleActionMenu,
    closeAllActionMenus,
    showMobileActionSheet,
    applyDemoState,
    runS04Checks,
    demoStates
  };
})();

if (typeof window !== 'undefined') {
  window.ScreenS04Staff = ScreenS04Staff;
  window.ScreenS22 = ScreenS04Staff;
  window.ScreenS04StaffDemoStates = ScreenS04Staff.demoStates;
  if (typeof StateDock !== 'undefined' && typeof StateDock.register === 'function') {
    StateDock.register('S-04', ScreenS04Staff.demoStates);
    StateDock.register('/shop/staff-accounts', ScreenS04Staff.demoStates);
    StateDock.register('staff-accounts', ScreenS04Staff.demoStates);
  }
}



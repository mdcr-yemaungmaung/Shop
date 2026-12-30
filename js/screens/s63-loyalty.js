/* ============================================================
   EzBookNow Screen S-16 — Points & Loyalty Settings Screen (Pkg3)
   ============================================================ */

const ScreenS16 = (() => {
  let currentPlan = 'pkg1';
  let staffGrantLimit = 500;
  let requireManagerPin = true;
  let expiryMonths = 12;

  function setPlan(plan) {
    currentPlan = plan;
    try {
      localStorage.setItem('shop_current_plan', plan);
    } catch (e) {}
    showToast('info', 'Plan Simulator', `Loyalty program plan set to: ${plan.toUpperCase()}`);
    render();
  }

  function render() {
    try {
      currentPlan = localStorage.getItem('shop_current_plan') || 'pkg1';
    } catch (e) {}
    const isLocked = currentPlan !== 'pkg3';

    const generalConfig = `
      <div class="card flex flex-col gap-5" style="border:1px solid var(--color-outline-variant);">
        <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid var(--color-surface-container);padding-bottom:8px;">
          <h3 class="text-label-md" style="font-weight:700; color:var(--color-primary); margin:0;">General Loyalty & Points Rules</h3>
          <span class="badge" style="background:#fef3c7;color:#92400e;font-size:11px;font-weight:700;">Active Policy</span>
        </div>
        
        <div class="form-row">
          <div class="form-group mb-0">
            <label class="form-label">Points Issuance Rate</label>
            <div class="flex gap-2 items-center">
              <input type="number" class="form-input" style="width:90px;" value="10" min="1">
              <span style="font-size:13px; color:var(--color-outline);">Points per</span>
              <input type="number" class="form-input" style="width:110px;" value="1000" min="100" step="100">
              <span style="font-size:13px; color:var(--color-outline);">MMK spent</span>
            </div>
          </div>

          <div class="form-group mb-0">
            <label class="form-label">Initial Join Welcome Gift</label>
            <div class="flex gap-2 items-center">
              <input type="number" class="form-input" style="width:100px;" value="100" min="0" step="50">
              <span style="font-size:13px; color:var(--color-outline);">Points</span>
            </div>
          </div>
        </div>

        <div class="form-row" style="padding-top:10px;border-top:1px solid var(--color-surface-container);">
          <div class="form-group mb-0">
            <label class="form-label">Points Validity / Expiry</label>
            <div class="flex gap-2 items-center">
              ${Components.customSelect({
                id: 'loyalty-expiry',
                name: 'loyalty-expiry',
                value: '12',
                style: 'width: 200px;',
                options: [
                  { value: '6', label: '6 Months from visit', icon: 'clock' },
                  { value: '12', label: '12 Months rolling', icon: 'clock' },
                  { value: '24', label: '24 Months', icon: 'clock' },
                  { value: '0', label: 'Never expires', icon: 'checkCircle' }
                ]
              })}
            </div>
          </div>

          <div class="form-group mb-0">
            <label class="form-label">Redemption Conversion</label>
            <div class="flex gap-2 items-center">
              <span style="font-size:13px; color:var(--color-outline);">100 Points =</span>
              <input type="number" class="form-input" style="width:100px;" value="1000">
              <span style="font-size:13px; color:var(--color-outline);">MMK bill credit</span>
            </div>
          </div>
        </div>
      </div>
    `;

    const staffSecurityConfig = `
      <div class="card flex flex-col gap-4" style="border:1px solid var(--color-outline-variant);">
        <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid var(--color-surface-container);padding-bottom:8px;">
          <h3 class="text-label-md" style="font-weight:700; color:var(--color-primary); margin:0;">Staff Manual Grant Security & Anti-Fraud</h3>
          <span class="badge badge--confirmed" style="font-size:11px;font-weight:700;">Quota Guard</span>
        </div>

        <div style="display:flex;flex-direction:column;gap:12px;">
          <div style="background:var(--color-surface-variant);padding:12px 16px;border-radius:var(--radius-md);display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
            <div>
              <div style="font-weight:700;font-size:13px;color:var(--color-on-surface);">
                ${I18n.t('s16_staff_grant_limit', { limit: staffGrantLimit })}
              </div>
              <div style="font-size:11.5px;color:var(--color-outline);margin-top:2px;">
                Maximum points a regular floor staff account may manually award per calendar day.
              </div>
            </div>
            <div class="flex gap-2 items-center">
              <input type="number" class="form-input" id="staff-limit-input" style="width:110px;height:36px;" value="${staffGrantLimit}" min="100" max="2000" step="50" onchange="ScreenS16.updateStaffLimit(this.value)">
              <span style="font-size:12px;color:var(--color-outline);">pts/day</span>
            </div>
          </div>

          <label style="display:flex;align-items:center;justify-content:space-between;padding:12px 16px;background:var(--color-surface-variant);border-radius:var(--radius-md);cursor:pointer;">
            <div>
              <div style="font-weight:700;font-size:13px;color:var(--color-on-surface);">Require Manager PIN for Quota Overrides</div>
              <div style="font-size:11.5px;color:var(--color-outline);margin-top:2px;">
                Grants exceeding daily limit require manager or primary owner PIN authorization at the host stand.
              </div>
            </div>
            <input type="checkbox" id="mgr-override-check" checked style="width:18px;height:18px;">
          </label>
        </div>
      </div>
    `;

    const tiersConfig = `
      <div class="card flex flex-col gap-4" style="border:1px solid var(--color-outline-variant);">
        <h3 class="text-label-md" style="font-weight:700; color:var(--color-primary); border-bottom:1px solid var(--color-surface-container); padding-bottom:8px;">${I18n.t('rank_config')}</h3>
        <div class="flex flex-col gap-4">
          <div class="flex justify-between items-center flex-wrap gap-4" style="padding:10px 14px;background:var(--color-surface-variant);border-radius:var(--radius-md);">
            <div style="font-weight:700; min-width:120px; color:#92400e;">Bronze Tier</div>
            <div class="flex gap-2 items-center">
              <input type="number" class="form-input" style="width:110px; height:36px;" value="0">
              <span style="font-size:12px; color:var(--color-outline);">PTS required</span>
            </div>
            <div class="flex gap-2 items-center">
              <input type="number" class="form-input" style="width:90px; height:36px;" value="1.0" step="0.1">
              <span style="font-size:12px; color:var(--color-outline);">multiplier</span>
            </div>
          </div>

          <div class="flex justify-between items-center flex-wrap gap-4" style="padding:10px 14px;background:var(--color-surface-variant);border-radius:var(--radius-md);">
            <div style="font-weight:700; min-width:120px; color:var(--color-primary);">Silver Tier</div>
            <div class="flex gap-2 items-center">
              <input type="number" class="form-input" style="width:110px; height:36px;" value="1000">
              <span style="font-size:12px; color:var(--color-outline);">PTS required</span>
            </div>
            <div class="flex gap-2 items-center">
              <input type="number" class="form-input" style="width:90px; height:36px;" value="1.2" step="0.1">
              <span style="font-size:12px; color:var(--color-outline);">multiplier</span>
            </div>
          </div>

          <div class="flex justify-between items-center flex-wrap gap-4" style="padding:10px 14px;background:var(--color-surface-variant);border-radius:var(--radius-md);">
            <div style="font-weight:700; min-width:120px; color:#d97706;">Gold VIP Tier</div>
            <div class="flex gap-2 items-center">
              <input type="number" class="form-input" style="width:110px; height:36px;" value="2500">
              <span style="font-size:12px; color:var(--color-outline);">PTS required</span>
            </div>
            <div class="flex gap-2 items-center">
              <input type="number" class="form-input" style="width:90px; height:36px;" value="1.5" step="0.1">
              <span style="font-size:12px; color:var(--color-outline);">multiplier</span>
            </div>
          </div>
        </div>
      </div>
    `;

    const mainContent = `
      <div class="flex flex-col gap-6">
        ${generalConfig}
        ${staffSecurityConfig}
        ${tiersConfig}
        <div class="flex justify-end mt-2">
          <button class="btn btn-primary" onclick="showToast('success', 'Loyalty Policy Saved', 'Loyalty rules and staff grant limits updated successfully.')">
            <span style="display:inline-flex;align-items:center;gap:4px;">${Components.icon('check', 14)} ${I18n.t('save')}</span>
          </button>
        </div>
      </div>
    `;

    const teaserOverlay = isLocked ? `
      <div style="position:relative; margin-top:16px;">
        <div style="filter:blur(3px); pointer-events:none; opacity:0.35;">
          ${mainContent}
        </div>
        <div style="position:absolute; inset:0; display:flex; align-items:center; justify-content:center; padding:20px; z-index:10;">
          ${Components.tierTeaser({
            pkg: 3,
            title: I18n.t('s16_pkg3_teaser_title'),
            desc: I18n.t('s16_pkg3_teaser_desc'),
            features: [
              'Custom points earning rate per 1,000 MMK spent',
              'Multi-tier multiplier progression (Bronze, Silver, Gold VIP)',
              'Staff manual grant quota cap with manager PIN override',
              'Automated points expiry and redemption credit conversion'
            ],
            onUpgrade: () => ScreenS16.setPlan('pkg3')
          })}
        </div>
      </div>
    ` : `
      <div style="margin-top:16px;">
        ${mainContent}
      </div>
    `;

    const planSwitcherHtml = `
      <div style="display:inline-flex;align-items:center;gap:4px;background:var(--color-surface-variant);border-radius:var(--radius-full);padding:2px 4px;border:1px solid var(--color-outline-variant);">
        <span style="font-size:11px;color:var(--color-outline);padding:0 6px;">Tier Sandbox:</span>
        <button class="btn btn-xs ${currentPlan === 'pkg1' ? 'btn-primary' : 'btn-ghost'}" style="padding:2px 8px;font-size:11px;border-radius:var(--radius-full);" onclick="ScreenS16.setPlan('pkg1')">Pkg 1</button>
        <button class="btn btn-xs ${currentPlan === 'pkg2' ? 'btn-primary' : 'btn-ghost'}" style="padding:2px 8px;font-size:11px;border-radius:var(--radius-full);" onclick="ScreenS16.setPlan('pkg2')">Pkg 2</button>
        <button class="btn btn-xs ${currentPlan === 'pkg3' ? 'btn-primary' : 'btn-ghost'}" style="padding:2px 8px;font-size:11px;border-radius:var(--radius-full);" onclick="ScreenS16.setPlan('pkg3')">Pkg 3</button>
      </div>
    `;

    const content = `
      <div style="max-width:740px; margin:0 auto;">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:12px;margin-bottom:8px;">
          <div>
            ${Components.pageHeader(I18n.t('loyalty_settings'), 'Reward regular diners, tier multipliers, and staff grant quotas')}
          </div>
          <div style="padding-top:4px;">
            ${planSwitcherHtml}
          </div>
        </div>
        ${teaserOverlay}
      </div>
    `;

    App.renderAdminPage('shop', I18n.t('sidebar_loyalty'), content);
  }

  function updateStaffLimit(val) {
    staffGrantLimit = parseInt(val, 10) || 500;
  }

  return { render, setPlan, updateStaffLimit };
})();

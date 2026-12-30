/* ============================================================
   EzBookNow Screen S-06 — Shop Coupons Screen
   ============================================================ */

const ScreenS06 = (() => {
  let currentPlan = 'pkg1';
  try {
    currentPlan = localStorage.getItem('shop_current_plan') || 'pkg1';
  } catch (e) {}

  let shopCoupons = [
    { code: 'CHEF50', name: 'Chef Special Offer', type: 'percentage', value: 15, limit: 100, used: 45, budget_limit_mmk: 1000000, budget_spent_mmk: 450000, start: '2026-07-01', end: '2026-07-31', status: 'active' },
    { code: 'VIP2000', name: 'VIP Flat Discount', type: 'fixed', value: 10000, limit: 50, used: 12, budget_limit_mmk: 500000, budget_spent_mmk: 120000, start: '2026-06-15', end: '2026-08-15', status: 'active' },
    { code: 'JULYOFF', name: 'July Blast Promotion', type: 'percentage', value: 10, limit: 200, used: 110, budget_limit_mmk: 1500000, budget_spent_mmk: 1500000, start: '2026-07-01', end: '2026-07-31', status: 'depleted' }
  ];

  function setPlanTier(tier) {
    currentPlan = tier;
    try {
      localStorage.setItem('shop_current_plan', tier);
    } catch (e) {}
    showToast('info', 'Plan Simulator', `Current plan set to: ${tier.toUpperCase()}`);
    render();
  }

  function render() {
    try {
      currentPlan = localStorage.getItem('shop_current_plan') || 'pkg1';
    } catch (e) {}
    const isLocked = currentPlan === 'pkg1';

    const rowsHtml = shopCoupons.map((c, idx) => {
      const discountLabel = c.type === 'percentage' ? `${c.value}%` : `${MockData.formatMMK(c.value)}`;
      const isDepleted = c.budget_spent_mmk >= c.budget_limit_mmk || c.status === 'depleted';
      const statusBadge = isDepleted
        ? `<span class="badge badge--expired" style="background:#fee2e2; color:#991b1b; border:1px solid #fca5a5;">Budget Depleted</span>`
        : `<span class="badge ${c.status === 'active' ? 'badge--success' : 'badge--expired'}">${c.status === 'active' ? I18n.t('coupon_active') : I18n.t('coupon_inactive')}</span>`;

      return `
        <tr>
          <td style="font-weight:600; color:var(--color-primary); font-family:monospace;">${c.code}</td>
          <td>
            <div style="font-weight:600;">${c.name}</div>
            <div style="font-size:11px;color:var(--color-outline);">${I18n.t('valid_until')}: ${c.end}</div>
          </td>
          <td style="font-weight:700;">${discountLabel}</td>
          <td>
            <div>${c.used} / ${c.limit} times</div>
            <div style="font-size:11px; color:#64748b;">${MockData.formatMMK(c.budget_spent_mmk)} / ${MockData.formatMMK(c.budget_limit_mmk)}</div>
          </td>
          <td>${statusBadge}</td>
          <td>
            <div class="flex gap-2">
              <button class="btn btn-ghost btn-sm" ${isLocked ? 'disabled' : ''} onclick="ScreenS06.toggleStatus(${idx})">Toggle</button>
              <button class="btn btn-ghost btn-sm" style="color:var(--color-error);" ${isLocked ? 'disabled' : ''} onclick="ScreenS06.deleteCoupon(${idx})">${I18n.t('delete')}</button>
            </div>
          </td>
        </tr>
      `;
    }).join('');

    const toolbarActions = `
      <div style="display:flex; align-items:center; gap:8px;">
        <button class="btn btn-primary btn-sm" ${isLocked ? 'disabled' : ''} onclick="ScreenS06.showCreateModal()">${Components.icon('plus', 14)} ${I18n.t('create_coupon')}</button>
      </div>
    `;

    const tableHtml = Components.dataTable({
      columns: ['Code', 'Campaign Name', 'Value', 'Redeemed & Budget', 'Status', 'Actions'],
      rows: rowsHtml,
      searchPlaceholder: 'Search coupon codes...',
      actions: toolbarActions,
      pagination: false
    });

    const teaserOverlay = isLocked ? `
      <div style="position:relative; margin-top:16px;">
        <div style="filter:blur(3px); pointer-events:none; opacity:0.6;">
          <div class="card p-0 overflow-hidden">
            ${tableHtml}
          </div>
        </div>
        <div style="position:absolute; inset:0; display:flex; align-items:center; justify-content:center; padding:20px; z-index:10;">
          ${Components.tierTeaser({
            pkg: 2,
            title: I18n.t('s06_pkg2_teaser_title'),
            desc: I18n.t('s06_pkg2_teaser_desc'),
            features: [
              'Custom fixed MMK and % discount promotions',
              'Total campaign budget limit with auto-depletion lock',
              'Peak-hour rules and minimum spend conditions'
            ],
            onUpgrade: () => ScreenS06.setPlanTier('pkg2')
          })}
        </div>
      </div>
    ` : `
      <div class="card p-0 overflow-hidden" style="margin-top:16px;">
        ${tableHtml}
      </div>
    `;

    const planSwitcherHtml = `
      <div style="display:inline-flex;align-items:center;gap:4px;background:var(--color-surface-variant);border-radius:var(--radius-full);padding:2px 4px;border:1px solid var(--color-outline-variant);">
        <span style="font-size:11px;color:var(--color-outline);padding:0 6px;">Tier Sandbox:</span>
        <button class="btn btn-xs ${currentPlan === 'pkg1' ? 'btn-primary' : 'btn-ghost'}" style="padding:2px 8px;font-size:11px;border-radius:var(--radius-full);" onclick="ScreenS06.setPlanTier('pkg1')">Pkg 1</button>
        <button class="btn btn-xs ${currentPlan === 'pkg2' ? 'btn-primary' : 'btn-ghost'}" style="padding:2px 8px;font-size:11px;border-radius:var(--radius-full);" onclick="ScreenS06.setPlanTier('pkg2')">Pkg 2</button>
      </div>
    `;

    const content = `
      <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:12px;margin-bottom:12px;">
        <div>
          ${Components.pageHeader(I18n.t('coupon_management'), 'Promotional codes, campaign budget controls, and redemption limits')}
        </div>
        <div style="padding-top:4px;">
          ${planSwitcherHtml}
        </div>
      </div>
      ${teaserOverlay}
    `;

    App.renderAdminPage('shop', I18n.t('sidebar_coupons'), content);
  }

  function toggleStatus(idx) {
    const c = shopCoupons[idx];
    if (c) {
      c.status = c.status === 'active' ? 'inactive' : 'active';
      showToast('success', 'Status Changed', `Coupon "${c.code}" toggled.`);
      render();
    }
  }

  function deleteCoupon(idx) {
    const confirmHtml = Components.confirmModal(
      I18n.t('delete'),
      'Are you sure you want to delete this coupon? Users will no longer be able to apply it.',
      `ScreenS06.executeDelete(${idx})`,
      I18n.t('delete'),
      true
    );
    const div = document.createElement('div');
    div.innerHTML = confirmHtml;
    document.body.appendChild(div.firstElementChild);
  }

  function executeDelete(idx) {
    shopCoupons.splice(idx, 1);
    showToast('success', 'Deleted', 'Coupon removed successfully.');
    render();
  }

  function showCreateModal() {
    const modalHtml = `
      <div class="modal-backdrop" id="coupon-modal" onclick="if(event.target===this)this.remove()">
        <div class="modal modal--sm modal--overflow-visible animate-scale-in">
          <div class="modal__header">
            <h3 class="modal__title">${I18n.t('create_coupon')}</h3>
            <button class="modal__close" onclick="document.getElementById('coupon-modal').remove()" style="display:inline-flex;align-items:center;justify-content:center;">${Components.icon('x', 18)}</button>
          </div>
          <div class="modal__body modal__body--overflow-visible flex flex-col gap-4">
            <div class="form-group mb-0">
              <label class="form-label">${I18n.t('coupon_code_label')}</label>
              <input type="text" class="form-input" id="c-code" placeholder="E.g. GOLD2026" required style="font-family:monospace;">
            </div>
            <div class="form-group mb-0">
              <label class="form-label">${I18n.t('coupon_name')}</label>
              <input type="text" class="form-input" id="c-name" placeholder="E.g. VIP Anniversary" required>
            </div>
            <div class="form-row">
              <div class="form-group mb-0">
                <label class="form-label">${I18n.t('discount_type')}</label>
                ${Components.customSelect({
                  id: 'c-type',
                  name: 'c-type',
                  value: 'percentage',
                  fullWidth: true,
                  options: [
                    { value: 'percentage', label: `${I18n.t('percentage')} (%)`, icon: 'tag' },
                    { value: 'fixed', label: `${I18n.t('fixed_amount')} (MMK)`, icon: 'dollarSign' }
                  ]
                })}
              </div>
              <div class="form-group mb-0">
                <label class="form-label">${I18n.t('discount_value')}</label>
                <input type="number" class="form-input" id="c-value" placeholder="10" required>
              </div>
            </div>
            <div class="form-row">
              <div class="form-group mb-0">
                <label class="form-label">${I18n.t('usage_limit')}</label>
                <input type="number" class="form-input" id="c-limit" value="100" required>
              </div>
              <div class="form-group mb-0">
                <label class="form-label">${I18n.t('end_date')}</label>
                ${Components.datePicker({ id: 'c-end', value: '2026-07-31', fullWidth: true })}
              </div>
            </div>
            <div class="form-group mb-0">
              <label class="form-label">${I18n.t('s06_budget_limit')}</label>
              <input type="number" class="form-input" id="c-budget" placeholder="1000000" value="1000000" required>
            </div>
          </div>
          <div class="modal__footer">
            <button class="btn btn-outline" onclick="document.getElementById('coupon-modal').remove()">${I18n.t('cancel')}</button>
            <button class="btn btn-primary" onclick="ScreenS06.saveCoupon()">${I18n.t('create')}</button>
          </div>
        </div>
      </div>
    `;
    const div = document.createElement('div');
    div.innerHTML = modalHtml;
    document.body.appendChild(div.firstElementChild);
  }

  function saveCoupon() {
    const code = document.getElementById('c-code').value.trim().toUpperCase();
    const name = document.getElementById('c-name').value.trim();
    const type = document.getElementById('c-type').value;
    const value = document.getElementById('c-value').value.trim();
    const limit = document.getElementById('c-limit').value.trim();
    const budget = document.getElementById('c-budget')?.value.trim() || '1000000';
    const end = document.getElementById('c-end').value;

    if(!code || !name || !value) {
      showToast('error', 'Error', 'Please fill all required parameters.');
      return;
    }

    shopCoupons.push({
      code,
      name,
      type,
      value: parseInt(value, 10),
      limit: parseInt(limit, 10),
      budget_limit_mmk: parseInt(budget, 10),
      budget_spent_mmk: 0,
      used: 0,
      start: '2026-07-15',
      end,
      status: 'active'
    });

    showToast('success', 'Created', `Coupon "${code}" registered successfully with budget ${MockData.formatMMK(parseInt(budget, 10))}.`);
    document.getElementById('coupon-modal').remove();
    render();
  }

  return { render, toggleStatus, deleteCoupon, executeDelete, showCreateModal, saveCoupon, setPlanTier, setPlan: setPlanTier };
})();

/* ============================================================
   EzBookNow Screen S-12 — Customer Management Screen (Pkg3)
   ============================================================ */

const ScreenS12 = (() => {
  let currentPlan = 'pkg1';

  function setPlan(plan) {
    currentPlan = plan;
    try {
      localStorage.setItem('shop_current_plan', plan);
    } catch (e) {}
    showToast('info', 'Plan Simulator', `Customer CRM plan set to: ${plan.toUpperCase()}`);
    render();
  }

  let list = [
    {
      id: 'c-1',
      name: 'Jonathan Wick',
      phone: '+95 9 111 222 333',
      email: 'john@wick.com',
      visits: 12,
      spent: 480000,
      allergies: 'None',
      prefs: 'Prefers window seat, drinks sparkling water.',
      rfmScore: 8.9,
      rfmSegment: 'Loyal',
      vipTier: 'Gold'
    },
    {
      id: 'c-2',
      name: 'Sarah Connor',
      phone: '+95 9 222 333 444',
      email: 'sarah@skynet.net',
      visits: 4,
      spent: 150000,
      allergies: 'Peanuts',
      prefs: 'Vegetarian meals, allergic to peanuts.',
      rfmScore: 6.4,
      rfmSegment: 'Promising',
      vipTier: 'Silver'
    },
    {
      id: 'c-3',
      name: 'Michael Corleone',
      phone: '+95 9 333 444 555',
      email: 'don@corleone.com',
      visits: 25,
      spent: 1800000,
      allergies: 'Seafood',
      prefs: 'VIP guest. Prefers private dining room.',
      rfmScore: 9.8,
      rfmSegment: 'Champion',
      vipTier: 'Platinum'
    },
    {
      id: 'c-4',
      name: 'Ellen Ripley',
      phone: '+95 9 444 555 666',
      email: 'ripley@nostromo.org',
      visits: 2,
      spent: 30000,
      allergies: 'None',
      prefs: 'Spicy condiments requested.',
      rfmScore: 3.5,
      rfmSegment: 'At Risk',
      vipTier: 'Standard'
    }
  ];

  function getSegmentBadge(segment) {
    const map = {
      'Champion': { bg: '#ecfdf5', color: '#047857', border: '#a7f3d0' },
      'Loyal':    { bg: '#eff6ff', color: '#1d4ed8', border: '#bfdbfe' },
      'Promising':{ bg: '#fefce8', color: '#a16207', border: '#fef08a' },
      'At Risk':  { bg: '#fef2f2', color: '#b91c1c', border: '#fecaca' }
    };
    const c = map[segment] || { bg: '#f1f5f9', color: '#475569', border: '#cbd5e1' };
    return `<span style="display:inline-block;padding:2px 8px;border-radius:12px;font-size:11px;font-weight:700;background:${c.bg};color:${c.color};border:1px solid ${c.border};">${segment}</span>`;
  }

  function getVipBadge(tier) {
    const map = {
      'Platinum': { bg: 'linear-gradient(135deg, #1e293b, #334155)', color: '#f8fafc' },
      'Gold':     { bg: 'linear-gradient(135deg, #b45309, #d97706)', color: '#fff' },
      'Silver':   { bg: 'linear-gradient(135deg, #64748b, #94a3b8)', color: '#fff' },
      'Standard': { bg: '#e2e8f0', color: '#475569' }
    };
    const style = map[tier] || { bg: '#e2e8f0', color: '#475569' };
    return `<span style="display:inline-block;padding:2px 8px;border-radius:12px;font-size:10.5px;font-weight:700;background:${style.bg};color:${style.color};letter-spacing:0.02em;">${tier} VIP</span>`;
  }

  function render() {
    try {
      currentPlan = localStorage.getItem('shop_current_plan') || 'pkg1';
    } catch (e) {}
    const isLocked = currentPlan !== 'pkg3';

    const rowsHtml = list.map(c => `
      <tr>
        <td style="font-weight:600; color:var(--color-primary);">${c.name}</td>
        <td>
          <div>${c.phone}</div>
          <div style="font-size:11px;color:var(--color-outline);">${c.email}</div>
        </td>
        <td>
          <div style="display:flex;flex-direction:column;gap:3px;align-items:flex-start;">
            <div style="display:flex;gap:6px;align-items:center;">
              ${getVipBadge(c.vipTier)}
              ${getSegmentBadge(c.rfmSegment)}
            </div>
            <div style="font-size:11px;color:var(--color-outline);font-weight:600;">
              RFM Score: <span style="color:var(--color-primary);font-weight:700;">${c.rfmScore}</span>/10
            </div>
          </div>
        </td>
        <td style="font-weight:700;">${c.visits} visits<br><span style="font-size:11px;color:var(--color-outline);font-weight:normal;">Spent: ${MockData.formatMMK(c.spent)}</span></td>
        <td>
          ${c.allergies !== 'None' ? `<span class="badge badge--cancelled">${c.allergies}</span>` : `<span class="badge badge--expired">None</span>`}
        </td>
        <td>
          <div style="font-size:12px; color:var(--color-on-surface-variant); max-width:220px; line-height:1.4;">${c.prefs}</div>
        </td>
        <td>
          <div class="flex gap-2">
            <button class="btn btn-ghost btn-sm" onclick="ScreenS12.editPreferences('${c.id}')">${I18n.t('edit')}</button>
            <button class="btn btn-ghost btn-icon" style="color:var(--color-error);" onclick="ScreenS12.deleteCustomer('${c.id}')">${Components.icon('trash', 16)}</button>
          </div>
        </td>
      </tr>
    `).join('');

    const tableHtml = Components.dataTable({
      columns: ['Name', 'Contact', 'RFM & VIP Tier', 'Visit Stats', 'Allergies', 'Preferences', 'Actions'],
      rows: rowsHtml,
      searchPlaceholder: 'Search customer name or phone...',
      pagination: true
    });

    const teaserOverlay = isLocked ? `
      <div style="position:relative; margin-top:16px;">
        <div style="filter:blur(3px); pointer-events:none; opacity:0.5;">
          <div class="card p-0 overflow-hidden">
            ${tableHtml}
          </div>
        </div>
        <div style="position:absolute; inset:0; display:flex; align-items:center; justify-content:center; padding:20px; z-index:10;">
          ${Components.tierTeaser({
            pkg: 3,
            title: I18n.t('s12_pkg3_teaser_title'),
            desc: I18n.t('s12_pkg3_teaser_desc'),
            features: [
              'Automated RFM customer scoring (Recency, Frequency, Monetary)',
              'VIP customer segmentation (Platinum, Gold, Silver tiers)',
              'Guest dining preferences and allergy audit trail',
              'Targeted retention triggers for at-risk customers'
            ],
            onUpgrade: () => ScreenS12.setPlan('pkg3')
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
        <button class="btn btn-xs ${currentPlan === 'pkg1' ? 'btn-primary' : 'btn-ghost'}" style="padding:2px 8px;font-size:11px;border-radius:var(--radius-full);" onclick="ScreenS12.setPlan('pkg1')">Pkg 1</button>
        <button class="btn btn-xs ${currentPlan === 'pkg2' ? 'btn-primary' : 'btn-ghost'}" style="padding:2px 8px;font-size:11px;border-radius:var(--radius-full);" onclick="ScreenS12.setPlan('pkg2')">Pkg 2</button>
        <button class="btn btn-xs ${currentPlan === 'pkg3' ? 'btn-primary' : 'btn-ghost'}" style="padding:2px 8px;font-size:11px;border-radius:var(--radius-full);" onclick="ScreenS12.setPlan('pkg3')">Pkg 3</button>
      </div>
    `;

    const content = `
      <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:12px;margin-bottom:12px;">
        <div>
          ${Components.pageHeader(I18n.t('customer_management'), 'Customer CRM, automated RFM intelligence & VIP tier management')}
        </div>
        <div style="padding-top:4px;">
          ${planSwitcherHtml}
        </div>
      </div>
      ${teaserOverlay}
    `;

    App.renderAdminPage('shop', I18n.t('sidebar_customers'), content);
  }

  function editPreferences(id) {
    const cust = list.find(c => c.id === id);
    if (!cust) return;

    const modalHtml = `
      <div class="modal-backdrop" id="cust-modal" onclick="if(event.target===this)this.remove()">
        <div class="modal modal--sm animate-scale-in">
          <div class="modal__header">
            <h3 class="modal__title">${I18n.t('preferences')} — ${cust.name}</h3>
            <button class="modal__close" style="display:inline-flex;align-items:center;justify-content:center;" onclick="document.getElementById('cust-modal').remove()">${Components.icon('x', 18)}</button>
          </div>
          <div class="modal__body flex flex-col gap-4">
            <div class="form-group mb-0">
              <label class="form-label">VIP Tier</label>
              ${Components.customSelect({
                id: 'cust-vip',
                name: 'cust-vip',
                value: cust.vipTier || 'Standard',
                fullWidth: true,
                options: [
                  { value: 'Platinum', label: 'Platinum VIP', icon: 'award' },
                  { value: 'Gold', label: 'Gold VIP', icon: 'award' },
                  { value: 'Silver', label: 'Silver VIP', icon: 'award' },
                  { value: 'Standard', label: 'Standard Guest', icon: 'user' }
                ]
              })}
            </div>
            <div class="form-group mb-0">
              <label class="form-label">${I18n.t('allergies')}</label>
              <input type="text" class="form-input" id="cust-allergies" value="${cust.allergies}">
            </div>
            <div class="form-group mb-0">
              <label class="form-label">${I18n.t('preferences')}</label>
              <textarea class="form-textarea" id="cust-prefs">${cust.prefs}</textarea>
            </div>
          </div>
          <div class="modal__footer">
            <button class="btn btn-outline" onclick="document.getElementById('cust-modal').remove()">${I18n.t('cancel')}</button>
            <button class="btn btn-primary" onclick="ScreenS12.saveCustomer('${id}')">${I18n.t('save')}</button>
          </div>
        </div>
      </div>
    `;
    const div = document.createElement('div');
    div.innerHTML = modalHtml;
    document.body.appendChild(div.firstElementChild);
  }

  function saveCustomer(id) {
    const allergies = document.getElementById('cust-allergies').value.trim();
    const prefs = document.getElementById('cust-prefs').value.trim();
    const vip = document.getElementById('cust-vip')?.value;
    
    const cust = list.find(c => c.id === id);
    if (cust) {
      cust.allergies = allergies || 'None';
      cust.prefs = prefs;
      if (vip) cust.vipTier = vip;
      showToast('success', 'Saved', 'Customer CRM profile updated.');
      document.getElementById('cust-modal').remove();
      render();
    }
  }

  function deleteCustomer(id) {
    const idx = list.findIndex(c => c.id === id);
    if(idx !== -1) {
      list.splice(idx, 1);
      showToast('success', 'Deleted', 'Customer entry removed from CRM database.');
      render();
    }
  }

  return { render, setPlan, editPreferences, saveCustomer, deleteCustomer };
})();

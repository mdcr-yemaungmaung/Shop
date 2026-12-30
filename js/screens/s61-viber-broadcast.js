/* ============================================================
   EzBookNow Screen S-14 — Viber Broadcast Screen (Pkg3)
   ============================================================ */

const ScreenS14 = (() => {
  let currentPlan = 'pkg1';
  let totalQuota = 5000;
  let usedQuota = 1840;

  function setPlan(plan) {
    currentPlan = plan;
    try {
      localStorage.setItem('shop_current_plan', plan);
    } catch (e) {}
    showToast('info', 'Plan Simulator', `Viber broadcast plan set to: ${plan.toUpperCase()}`);
    render();
  }

  const AUDIENCE_STATS = {
    all:     { count: 1240, optOut: '0.8' },
    vip:     { count: 180,  optOut: '0.2' },
    dormant: { count: 340,  optOut: '1.5' },
    weekend: { count: 520,  optOut: '0.6' }
  };

  function updateAudienceEstimate() {
    const target = document.getElementById('broadcast-target')?.value || 'all';
    const stats = AUDIENCE_STATS[target] || AUDIENCE_STATS.all;
    const estEl = document.getElementById('audience-estimate-badge');
    if (estEl) {
      estEl.innerHTML = `<span style="display:inline-flex;align-items:center;gap:4px;">${Components.icon('users', 14)} ${I18n.t('s14_audience_estimate', { count: stats.count.toLocaleString(), rate: stats.optOut })}</span>`;
    }
  }

  function updateCharCount() {
    const txt = document.getElementById('broadcast-msg')?.value || '';
    const cntEl = document.getElementById('char-count-label');
    if (cntEl) {
      cntEl.innerText = `${txt.length} / 1000 characters`;
      if (txt.length > 900) {
        cntEl.style.color = '#ef4444';
      } else {
        cntEl.style.color = 'var(--color-outline)';
      }
    }
  }

  function renderQuotaCard() {
    const remaining = totalQuota - usedQuota;
    const percent = Math.round((usedQuota / totalQuota) * 100);
    return `
      <div class="card" style="margin-bottom:20px;border:1px solid var(--color-outline-variant);background:var(--color-surface);">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;flex-wrap:wrap;gap:8px;">
          <div style="font-weight:700;font-size:13.5px;color:var(--color-on-surface);display:flex;align-items:center;gap:6px;">
            <span style="color:#7360f2;">${Components.icon('messageSquare', 18)}</span>
            Viber Monthly Broadcast Quota
          </div>
          <span class="badge ${remaining > 1000 ? 'badge--confirmed' : 'badge--cancelled'}" style="font-size:11px;font-weight:700;">
            ${remaining.toLocaleString()} credits remaining
          </span>
        </div>
        <div style="font-size:12px;color:var(--color-outline);margin-bottom:8px;">
          ${usedQuota.toLocaleString()} of ${totalQuota.toLocaleString()} monthly marketing messages dispatched (${percent}% consumed)
        </div>
        <div style="width:100%;height:8px;background:var(--color-surface-variant);border-radius:4px;overflow:hidden;">
          <div style="width:${percent}%;height:100%;background:${remaining > 1000 ? '#7360f2' : '#ef4444'};border-radius:4px;transition:width 0.3s;"></div>
        </div>
      </div>
    `;
  }

  function render() {
    try {
      currentPlan = localStorage.getItem('shop_current_plan') || 'pkg1';
    } catch (e) {}
    const isLocked = currentPlan !== 'pkg3';

    const broadcastForm = `
      ${renderQuotaCard()}
      <form class="card flex flex-col gap-5" onsubmit="ScreenS14.sendBroadcast(event)" style="border:1px solid var(--color-outline-variant);">
        <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid var(--color-surface-container);padding-bottom:10px;">
          <h3 class="text-label-md" style="font-weight:700; color:var(--color-primary); margin:0;">${I18n.t('viber_broadcast')}</h3>
          <span class="badge" style="background:#f3e8ff;color:#6b21a8;font-size:11px;font-weight:700;">Official Viber API</span>
        </div>
        
        <div class="form-group">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
            <label class="form-label" style="margin:0;">${I18n.t('segment_targeting')}</label>
            <span id="audience-estimate-badge" style="font-size:11.5px;color:var(--color-primary);font-weight:600;">
              <span style="display:inline-flex;align-items:center;gap:4px;">${Components.icon('users', 14)} ${I18n.t('s14_audience_estimate', { count: '1,240', rate: '0.8' })}</span>
            </span>
          </div>
          ${Components.customSelect({
            id: 'broadcast-target',
            name: 'broadcast-target',
            value: 'all',
            fullWidth: true,
            options: [
              { value: 'all', label: 'All Verified Customers (1,240 subscribers)', icon: 'users' },
              { value: 'vip', label: 'VIP Guest Segment Only (180 subscribers)', icon: 'award' },
              { value: 'dormant', label: 'Dormant Customers (340 subscribers)', icon: 'clock' },
              { value: 'weekend', label: 'Frequent Weekend Diners (520 subscribers)', icon: 'calendar' }
            ],
            onChange: 'ScreenS14.updateAudienceEstimate()'
          })}
        </div>

        <div class="form-group">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
            <label class="form-label" style="margin:0;">Message Content</label>
            <span id="char-count-label" style="font-size:11.5px;color:var(--color-outline);">0 / 1000 characters</span>
          </div>
          <textarea class="form-textarea" id="broadcast-msg" 
                    placeholder="Write your Viber promotional announcement here... (e.g., Weekend Special: Enjoy our new Australian Wagyu Steak with 15% discount using promo code WAGYU15!)" 
                    required maxlength="1000" style="min-height:130px;"
                    oninput="ScreenS14.updateCharCount()"></textarea>
        </div>

        <div class="form-group">
          <label class="form-check" style="display:flex;align-items:flex-start;gap:8px;cursor:pointer;">
            <input type="checkbox" checked required style="margin-top:2px;">
            <div>
              <span style="font-size:13px; font-weight:600;">${I18n.t('consented_users')}</span>
              <div class="form-hint" style="font-size:11.5px; margin-top:2px; color:var(--color-outline);">Messages will only be transmitted to customers with active marketing consent. Automated opt-out replies (STOP) are honored instantly.</div>
            </div>
          </label>
        </div>

        <div class="flex gap-3 justify-end mt-4">
          <button type="button" class="btn btn-secondary" onclick="ScreenS14.scheduleSend()">
            <span style="display:inline-flex;align-items:center;gap:4px;">${Components.icon('clock', 14)} ${I18n.t('schedule_post')}</span>
          </button>
          <button type="submit" class="btn btn-primary">
            <span style="display:inline-flex;align-items:center;gap:4px;">${Components.icon('send', 14)} ${I18n.t('viber_broadcast')}</span>
          </button>
        </div>
      </form>
    `;

    const teaserOverlay = isLocked ? `
      <div style="position:relative; margin-top:16px;">
        <div style="filter:blur(3px); pointer-events:none; opacity:0.35;">
          ${broadcastForm}
        </div>
        <div style="position:absolute; inset:0; display:flex; align-items:center; justify-content:center; padding:20px; z-index:10;">
          ${Components.tierTeaser({
            pkg: 3,
            title: I18n.t('s14_pkg3_teaser_title'),
            desc: I18n.t('s14_pkg3_teaser_desc'),
            features: [
              'Official Viber Business API integration with high deliverability',
              'Real-time verified audience reach & opt-out tracking',
              '5,000 monthly marketing message credit quota',
              'Segmented promotional campaigns & automated scheduling'
            ],
            onUpgrade: () => ScreenS14.setPlan('pkg3')
          })}
        </div>
      </div>
    ` : `
      <div style="margin-top:16px;">
        ${broadcastForm}
      </div>
    `;

    const planSwitcherHtml = `
      <div style="display:inline-flex;align-items:center;gap:4px;background:var(--color-surface-variant);border-radius:var(--radius-full);padding:2px 4px;border:1px solid var(--color-outline-variant);">
        <span style="font-size:11px;color:var(--color-outline);padding:0 6px;">Tier Sandbox:</span>
        <button class="btn btn-xs ${currentPlan === 'pkg1' ? 'btn-primary' : 'btn-ghost'}" style="padding:2px 8px;font-size:11px;border-radius:var(--radius-full);" onclick="ScreenS14.setPlan('pkg1')">Pkg 1</button>
        <button class="btn btn-xs ${currentPlan === 'pkg2' ? 'btn-primary' : 'btn-ghost'}" style="padding:2px 8px;font-size:11px;border-radius:var(--radius-full);" onclick="ScreenS14.setPlan('pkg2')">Pkg 2</button>
        <button class="btn btn-xs ${currentPlan === 'pkg3' ? 'btn-primary' : 'btn-ghost'}" style="padding:2px 8px;font-size:11px;border-radius:var(--radius-full);" onclick="ScreenS14.setPlan('pkg3')">Pkg 3</button>
      </div>
    `;

    const content = `
      <div style="max-width:680px; margin:0 auto;">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:12px;margin-bottom:8px;">
          <div>
            ${Components.pageHeader(I18n.t('viber_broadcast'), 'Targeted Viber promotional campaigns & subscriber broadcast management')}
          </div>
          <div style="padding-top:4px;">
            ${planSwitcherHtml}
          </div>
        </div>
        ${teaserOverlay}
      </div>
    `;

    App.renderAdminPage('shop', I18n.t('sidebar_viber'), content);
  }

  function sendBroadcast(e) {
    e.preventDefault();
    const target = document.getElementById('broadcast-target')?.value || 'all';
    const msg = document.getElementById('broadcast-msg')?.value.trim() || '';
    const stats = AUDIENCE_STATS[target] || AUDIENCE_STATS.all;

    if(!msg) return;

    if (usedQuota + stats.count > totalQuota) {
      showToast('error', 'Quota Exceeded', `Not enough remaining quota (${totalQuota - usedQuota} remaining, requires ${stats.count}).`);
      return;
    }

    usedQuota += stats.count;
    showToast('success', 'Viber Broadcast Dispatched', `Broadcast delivered to ${stats.count} recipients via Viber Business API.`);
    document.getElementById('broadcast-msg').value = '';
    render();
  }

  function scheduleSend() {
    const msg = document.getElementById('broadcast-msg')?.value.trim();
    if (!msg) {
      showToast('error', 'Validation Error', 'Please enter broadcast message text before scheduling.');
      return;
    }
    showToast('info', 'Broadcast Scheduled', 'Campaign scheduled for tomorrow at 10:00 AM MMT.');
  }

  return { render, setPlan, sendBroadcast, scheduleSend, updateAudienceEstimate, updateCharCount };
})();

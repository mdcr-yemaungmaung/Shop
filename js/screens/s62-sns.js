/* ============================================================
   EzBookNow Screen S-15 — SNS Management Screen (Pkg3)
   ============================================================ */

const ScreenS15 = (() => {
  let currentPlan = 'pkg1';
  let tokenDaysRemaining = 42;
  let isTokenRefreshing = false;

  function setPlan(plan) {
    currentPlan = plan;
    try {
      localStorage.setItem('shop_current_plan', plan);
    } catch (e) {}
    showToast('info', 'Plan Simulator', `SNS integration plan set to: ${plan.toUpperCase()}`);
    render();
  }

  let scheduledPosts = [
    { id: 'sp-1', platform: 'Facebook & Instagram', message: 'Weekend Chef Table specials are now available for booking! Limited 20 seats.', date: '2026-07-19', time: '11:00' },
    { id: 'sp-2', platform: 'Facebook Page', message: 'Rainy Season Dinner Promo: 10% off for reservations of 4+ guests.', date: '2026-07-22', time: '17:30' }
  ];

  function renderTokenStatusCard() {
    return `
      <div class="card" style="margin-bottom:20px;border:1px solid var(--color-outline-variant);background:var(--color-surface);">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:10px;margin-bottom:12px;">
          <div>
            <div style="font-weight:700;font-size:14px;color:var(--color-on-surface);display:flex;align-items:center;gap:6px;">
              <span style="color:#1877f2;">${Components.icon('share2', 18)}</span>
              Meta Graph API Connection Status
            </div>
            <div style="font-size:12px;color:var(--color-outline);margin-top:2px;">
              ${I18n.t('s15_token_refresh_notice', { days: tokenDaysRemaining })}
            </div>
          </div>
          <div style="display:flex;gap:6px;align-items:center;">
            <span class="badge badge--confirmed" style="font-size:11px;font-weight:700;">Active Token (v20.0)</span>
            <button class="btn btn-ghost btn-xs" onclick="ScreenS15.refreshToken()" style="font-size:11px;">
              <span style="display:inline-flex;align-items:center;gap:4px;">${Components.icon('refreshCw', 12)} Re-authenticate</span>
            </button>
          </div>
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(220px, 1fr));gap:10px;padding-top:8px;border-top:1px solid var(--color-surface-container);">
          <div style="font-size:12px;display:flex;align-items:center;gap:6px;color:var(--color-on-surface);">
            <span style="color:#16a34a;">${Components.icon('checkCircle', 14)}</span>
            <span><strong>Facebook:</strong> Yangon Garden Bistro (Page ID: 108429)</span>
          </div>
          <div style="font-size:12px;display:flex;align-items:center;gap:6px;color:var(--color-on-surface);">
            <span style="color:#16a34a;">${Components.icon('checkCircle', 14)}</span>
            <span><strong>Instagram:</strong> @yangongardenbistro (Business)</span>
          </div>
        </div>
      </div>
    `;
  }

  function render() {
    try {
      currentPlan = localStorage.getItem('shop_current_plan') || 'pkg1';
    } catch (e) {}
    const isLocked = currentPlan !== 'pkg3';

    const scheduledHtml = scheduledPosts.map((p, idx) => `
      <div style="padding:12px 14px;background:var(--color-surface-variant);border-radius:var(--radius-md);margin-bottom:8px;display:flex;justify-content:space-between;align-items:center;gap:12px;">
        <div style="flex:1;min-width:0;">
          <div style="display:flex;align-items:center;gap:6px;margin-bottom:3px;">
            <span class="badge" style="font-size:10px;background:var(--color-surface);color:var(--color-on-surface);border:1px solid var(--color-outline-variant);">${p.platform}</span>
            <span style="font-size:11px;color:var(--color-outline);"><span style="display:inline-flex;align-items:center;gap:3px;">${Components.icon('calendar', 12)} ${p.date} ${p.time}</span></span>
          </div>
          <div style="font-size:12.5px;color:var(--color-on-surface);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${p.message}</div>
        </div>
        <button class="btn btn-ghost btn-xs text-error" onclick="ScreenS15.cancelScheduledPost(${idx})" title="Cancel post">
          ${Components.icon('trash', 14)}
        </button>
      </div>
    `).join('');

    const snsComposer = `
      ${renderTokenStatusCard()}
      <form class="card flex flex-col gap-5" onsubmit="ScreenS15.postNow(event)" style="border:1px solid var(--color-outline-variant);">
        <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid var(--color-surface-container);padding-bottom:10px;">
          <h3 class="text-label-md" style="font-weight:700; color:var(--color-primary); margin:0;">SNS Multi-Platform Composer</h3>
          <span class="badge" style="background:#dbeafe;color:#1e40af;font-size:11px;font-weight:700;">Cross-Post Engine</span>
        </div>
        
        <div class="form-group">
          <label class="form-label">Publishing Destinations</label>
          <div class="flex gap-4 mt-1" style="flex-wrap:wrap;">
            <label class="form-check" style="cursor:pointer;">
              <input type="checkbox" id="sns-dest-fb" checked>
              <span style="font-size:13px;font-weight:600;">Facebook Page (Direct)</span>
            </label>
            <label class="form-check" style="cursor:pointer;">
              <input type="checkbox" id="sns-dest-ig" checked>
              <span style="font-size:13px;font-weight:600;">Instagram Feed & Stories</span>
            </label>
          </div>
        </div>

        <div class="form-group">
          <label class="form-label">Post Caption / Announcement</label>
          <textarea class="form-textarea" id="sns-msg" placeholder="Share daily chef specials, holiday reservation openings, or event menus..." required style="min-height:120px;"></textarea>
        </div>

        <div class="form-row">
          <div class="form-group mb-0">
            <label class="form-label">Schedule Date</label>
            ${Components.datePicker({ id: 'sns-date', value: '2026-07-20', fullWidth: true })}
          </div>
          <div class="form-group mb-0">
            <label class="form-label">Schedule Time</label>
            ${Components.timePicker({ id: 'sns-time', value: '12:00', fullWidth: true })}
          </div>
        </div>

        <div class="flex gap-3 justify-end mt-2">
          <button type="button" class="btn btn-secondary" onclick="ScreenS15.schedulePost()">
            <span style="display:inline-flex;align-items:center;gap:4px;">${Components.icon('clock', 14)} ${I18n.t('schedule_post')}</span>
          </button>
          <button type="submit" class="btn btn-primary">
            <span style="display:inline-flex;align-items:center;gap:4px;">${Components.icon('send', 14)} Post Immediately</span>
          </button>
        </div>
      </form>

      <div class="card" style="margin-top:20px;border:1px solid var(--color-outline-variant);">
        <h4 style="font-weight:700;font-size:13.5px;color:var(--color-on-surface);margin-bottom:12px;display:flex;align-items:center;gap:6px;">
          <span>${Components.icon('calendar', 16)}</span> Upcoming Scheduled Campaigns (${scheduledPosts.length})
        </h4>
        ${scheduledPosts.length > 0 ? scheduledHtml : `<div style="font-size:12px;color:var(--color-outline);text-align:center;padding:16px;">No upcoming scheduled posts.</div>`}
      </div>
    `;

    const teaserOverlay = isLocked ? `
      <div style="position:relative; margin-top:16px;">
        <div style="filter:blur(3px); pointer-events:none; opacity:0.35;">
          ${snsComposer}
        </div>
        <div style="position:absolute; inset:0; display:flex; align-items:center; justify-content:center; padding:20px; z-index:10;">
          ${Components.tierTeaser({
            pkg: 3,
            title: I18n.t('s15_pkg3_teaser_title'),
            desc: I18n.t('s15_pkg3_teaser_desc'),
            features: [
              'Meta Graph API integration for one-click cross-posting',
              'Automated 60-day token lifecycle refresh management',
              'Scheduled social promotions for dining holiday campaigns',
              'Unified Facebook Page and Instagram Business feed management'
            ],
            onUpgrade: () => ScreenS15.setPlan('pkg3')
          })}
        </div>
      </div>
    ` : `
      <div style="margin-top:16px;">
        ${snsComposer}
      </div>
    `;

    const planSwitcherHtml = `
      <div style="display:inline-flex;align-items:center;gap:4px;background:var(--color-surface-variant);border-radius:var(--radius-full);padding:2px 4px;border:1px solid var(--color-outline-variant);">
        <span style="font-size:11px;color:var(--color-outline);padding:0 6px;">Tier Sandbox:</span>
        <button class="btn btn-xs ${currentPlan === 'pkg1' ? 'btn-primary' : 'btn-ghost'}" style="padding:2px 8px;font-size:11px;border-radius:var(--radius-full);" onclick="ScreenS15.setPlan('pkg1')">Pkg 1</button>
        <button class="btn btn-xs ${currentPlan === 'pkg2' ? 'btn-primary' : 'btn-ghost'}" style="padding:2px 8px;font-size:11px;border-radius:var(--radius-full);" onclick="ScreenS15.setPlan('pkg2')">Pkg 2</button>
        <button class="btn btn-xs ${currentPlan === 'pkg3' ? 'btn-primary' : 'btn-ghost'}" style="padding:2px 8px;font-size:11px;border-radius:var(--radius-full);" onclick="ScreenS15.setPlan('pkg3')">Pkg 3</button>
      </div>
    `;

    const content = `
      <div style="max-width:680px; margin:0 auto;">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:12px;margin-bottom:8px;">
          <div>
            ${Components.pageHeader(I18n.t('sns_management'), 'Unified Meta Graph API cross-posting and campaign scheduler')}
          </div>
          <div style="padding-top:4px;">
            ${planSwitcherHtml}
          </div>
        </div>
        ${teaserOverlay}
      </div>
    `;

    App.renderAdminPage('shop', I18n.t('sidebar_sns'), content);
  }

  function postNow(e) {
    e.preventDefault();
    const msg = document.getElementById('sns-msg')?.value.trim();
    if(!msg) return;
    showToast('success', 'SNS Post Published', 'Post successfully broadcasted to Facebook Page and Instagram feed.');
    document.getElementById('sns-msg').value = '';
  }

  function schedulePost() {
    const msg = document.getElementById('sns-msg')?.value.trim();
    const date = document.getElementById('sns-date')?.value;
    const time = document.getElementById('sns-time')?.value;
    if (!msg) {
      showToast('error', 'Validation Error', 'Please enter post text before scheduling.');
      return;
    }
    scheduledPosts.unshift({
      id: 'sp-' + Date.now(),
      platform: 'Facebook & Instagram',
      message: msg,
      date: date || '2026-07-25',
      time: time || '12:00'
    });
    showToast('success', 'SNS Campaign Scheduled', `Post queued for publication on ${date} at ${time}.`);
    document.getElementById('sns-msg').value = '';
    render();
  }

  function cancelScheduledPost(idx) {
    scheduledPosts.splice(idx, 1);
    showToast('info', 'Post Removed', 'Scheduled campaign has been removed.');
    render();
  }

  function refreshToken() {
    tokenDaysRemaining = 60;
    showToast('success', 'Token Re-authenticated', 'Meta Graph API token extended for another 60 days.');
    render();
  }

  return { render, setPlan, postNow, schedulePost, cancelScheduledPost, refreshToken };
})();

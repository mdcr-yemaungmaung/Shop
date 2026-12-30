/* ============================================================
   EzBookNow Screen S-13 — Follow-up Automation Screen (Pkg3)
   ============================================================ */

const ScreenS13 = (() => {
  let currentPlan = 'pkg1';

  function setPlan(plan) {
    currentPlan = plan;
    try {
      localStorage.setItem('shop_current_plan', plan);
    } catch (e) {}
    showToast('info', 'Plan Simulator', `Follow-up automation plan set to: ${plan.toUpperCase()}`);
    render();
  }

  let automationFlows = [
    {
      key: 'review_request',
      label: I18n.t('review_request_flow'),
      desc: 'Sends an automated review request message 2 hours after checkout with direct rating links.',
      active: true,
      channels: ['Viber', 'SMS', 'Email'],
      timeoutMins: 5
    },
    {
      key: 'coupon_auto_send',
      label: I18n.t('coupon_auto_send'),
      desc: 'Sends a 10% thank-you coupon code automatically to diners who submit 5-star review ratings.',
      active: true,
      channels: ['Viber', 'SMS'],
      timeoutMins: 10
    },
    {
      key: 'dormant_reactivation',
      label: 'Dormant Customer Reactivation Flow',
      desc: 'Sends a custom chef special offer to diners who have not returned for 60 consecutive days.',
      active: false,
      channels: ['Viber', 'Email'],
      timeoutMins: 15
    }
  ];

  function renderCascadingPipeline() {
    return `
      <div class="card card--glass" style="margin-bottom:24px;border:1px solid var(--color-outline-variant);background:linear-gradient(135deg, rgba(99,102,241,0.04) 0%, rgba(139,92,246,0.06) 100%);">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;flex-wrap:wrap;gap:8px;">
          <div>
            <div style="font-size:14px;font-weight:700;color:var(--color-on-surface);display:flex;align-items:center;gap:6px;">
              <span style="color:var(--color-primary);">${Components.icon('gitCommit', 18)}</span>
              ${I18n.t('s13_cascading_channels')}
            </div>
            <div style="font-size:12px;color:var(--color-outline);margin-top:2px;">
              Guaranteed delivery: auto-escalates to next channel if primary notification fails or goes unread
            </div>
          </div>
          <span class="badge badge--info" style="font-size:11px;font-weight:700;">Zero-Drop Engine</span>
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(200px, 1fr));gap:12px;margin-top:14px;">
          <div style="background:var(--color-surface);border:1px solid var(--color-outline-variant);border-radius:var(--radius-md);padding:12px 14px;">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
              <span style="font-size:11px;font-weight:700;color:#6366f1;text-transform:uppercase;">Primary Channel</span>
              <span class="badge" style="background:#e0e7ff;color:#3730a3;font-size:10px;">Free Quota</span>
            </div>
            <div style="font-weight:700;font-size:13px;color:var(--color-on-surface);display:flex;align-items:center;gap:6px;">
              <span>${Components.icon('messageCircle', 16)}</span> Viber Business
            </div>
            <div style="font-size:11px;color:var(--color-outline);margin-top:4px;">Dispatches instantly. Listens for read receipt for 5 min.</div>
          </div>

          <div style="background:var(--color-surface);border:1px solid var(--color-outline-variant);border-radius:var(--radius-md);padding:12px 14px;">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
              <span style="font-size:11px;font-weight:700;color:#f59e0b;text-transform:uppercase;">Secondary Fallback</span>
              <span class="badge" style="background:#fef3c7;color:#92400e;font-size:10px;">Telecom SMS</span>
            </div>
            <div style="font-weight:700;font-size:13px;color:var(--color-on-surface);display:flex;align-items:center;gap:6px;">
              <span>${Components.icon('smartphone', 16)}</span> Local SMS Gateway
            </div>
            <div style="font-size:11px;color:var(--color-outline);margin-top:4px;">Triggers if Viber fails or recipient not on Viber.</div>
          </div>

          <div style="background:var(--color-surface);border:1px solid var(--color-outline-variant);border-radius:var(--radius-md);padding:12px 14px;">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
              <span style="font-size:11px;font-weight:700;color:#10b981;text-transform:uppercase;">Final Fallback</span>
              <span class="badge" style="background:#d1fae5;color:#065f46;font-size:10px;">Resend API</span>
            </div>
            <div style="font-weight:700;font-size:13px;color:var(--color-on-surface);display:flex;align-items:center;gap:6px;">
              <span>${Components.icon('mail', 16)}</span> Branded Email
            </div>
            <div style="font-size:11px;color:var(--color-outline);margin-top:4px;">Delivers receipt, voucher code, and receipt PDF.</div>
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

    const flowsHtml = automationFlows.map((flow, idx) => `
      <div class="card flex flex-col gap-4 card--glass relative overflow-hidden" style="border-left:5px solid ${flow.active ? 'var(--color-secondary)' : 'var(--color-outline-variant)'};">
        <div class="flex justify-between items-start">
          <div>
            <h4 style="font-weight:600; font-size:15px; color:var(--color-primary);">${flow.label}</h4>
            <p class="text-body-sm text-muted mt-1" style="max-width:500px; line-height:1.5;">${flow.desc}</p>
            <div style="display:flex;gap:6px;margin-top:8px;flex-wrap:wrap;">
              ${flow.channels.map(ch => `<span class="badge" style="font-size:10.5px;background:var(--color-surface-variant);color:var(--color-on-surface-variant);">${ch}</span>`).join('')}
              <span style="font-size:11px;color:var(--color-outline);padding-left:4px;display:flex;align-items:center;">Fallback timeout: ${flow.timeoutMins} min</span>
            </div>
          </div>
          <label class="toggle">
            <input type="checkbox" ${flow.active ? 'checked' : ''} onchange="ScreenS13.toggleFlow(${idx})">
            <span class="toggle__slider"></span>
          </label>
        </div>
        
        <div class="flex justify-end gap-2 border-top pt-3" style="border-top:1px solid var(--color-surface-container);">
          <button class="btn btn-ghost btn-sm" onclick="ScreenS13.configureFlow(${idx})">
            <span style="display:inline-flex;align-items:center;gap:4px;">${Components.icon('sliders', 14)} Configure Settings</span>
          </button>
        </div>
      </div>
    `).join('');

    const mainContent = `
      ${renderCascadingPipeline()}
      <div class="flex flex-col gap-4">
        ${flowsHtml}
      </div>
    `;

    const teaserOverlay = isLocked ? `
      <div style="position:relative; margin-top:16px;">
        <div style="filter:blur(3px); pointer-events:none; opacity:0.4;">
          ${mainContent}
        </div>
        <div style="position:absolute; inset:0; display:flex; align-items:center; justify-content:center; padding:20px; z-index:10;">
          ${Components.tierTeaser({
            pkg: 3,
            title: I18n.t('s13_pkg3_teaser_title'),
            desc: I18n.t('s13_pkg3_teaser_desc'),
            features: [
              'Automated post-dining review collection workflows',
              'Cascading multi-channel delivery fallback (Viber → SMS → Email)',
              'Dormant customer reactivation and automated coupon incentives',
              'Dynamic delivery receipts and delivery timeout fine-tuning'
            ],
            onUpgrade: () => ScreenS13.setPlan('pkg3')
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
        <button class="btn btn-xs ${currentPlan === 'pkg1' ? 'btn-primary' : 'btn-ghost'}" style="padding:2px 8px;font-size:11px;border-radius:var(--radius-full);" onclick="ScreenS13.setPlan('pkg1')">Pkg 1</button>
        <button class="btn btn-xs ${currentPlan === 'pkg2' ? 'btn-primary' : 'btn-ghost'}" style="padding:2px 8px;font-size:11px;border-radius:var(--radius-full);" onclick="ScreenS13.setPlan('pkg2')">Pkg 2</button>
        <button class="btn btn-xs ${currentPlan === 'pkg3' ? 'btn-primary' : 'btn-ghost'}" style="padding:2px 8px;font-size:11px;border-radius:var(--radius-full);" onclick="ScreenS13.setPlan('pkg3')">Pkg 3</button>
      </div>
    `;

    const content = `
      <div style="max-width:760px; margin:0 auto;">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:12px;margin-bottom:8px;">
          <div>
            ${Components.pageHeader(I18n.t('follow_up_automation'), 'Automated post-dining workflows and cascading customer re-engagement')}
          </div>
          <div style="padding-top:4px;">
            ${planSwitcherHtml}
          </div>
        </div>
        ${teaserOverlay}
      </div>
    `;

    App.renderAdminPage('shop', I18n.t('sidebar_follow_up'), content);
  }

  function toggleFlow(idx) {
    const flow = automationFlows[idx];
    if (flow) {
      flow.active = !flow.active;
      showToast('success', 'Automation', `Automation flow "${flow.label}" toggled.`);
      render();
    }
  }

  function configureFlow(idx) {
    const flow = automationFlows[idx];
    if (!flow) return;

    const modalHtml = `
      <div style="display:flex;flex-direction:column;gap:16px;">
        <p style="font-size:13px;color:var(--color-outline);margin:0;">
          Configure trigger timing and fallback cascade sequence for <strong>${flow.label}</strong>.
        </p>
        <div class="form-group mb-0">
          <label class="form-label">Fallback Wait Timeout</label>
          ${Components.customSelect({
            id: 'flow-timeout',
            name: 'flow-timeout',
            value: String(flow.timeoutMins),
            fullWidth: true,
            options: [
              { value: '5', label: '5 Minutes (Aggressive fallback)', icon: 'clock' },
              { value: '10', label: '10 Minutes (Standard)', icon: 'clock' },
              { value: '15', label: '15 Minutes (Relaxed)', icon: 'clock' },
              { value: '30', label: '30 Minutes', icon: 'clock' }
            ]
          })}
        </div>
        <div class="form-group mb-0">
          <label class="form-label">Enabled Channels</label>
          <div style="display:flex;gap:14px;margin-top:6px;">
            <label style="display:flex;align-items:center;gap:6px;cursor:pointer;font-size:13px;">
              <input type="checkbox" id="ch-viber" ${flow.channels.includes('Viber') ? 'checked' : ''}> Viber
            </label>
            <label style="display:flex;align-items:center;gap:6px;cursor:pointer;font-size:13px;">
              <input type="checkbox" id="ch-sms" ${flow.channels.includes('SMS') ? 'checked' : ''}> SMS
            </label>
            <label style="display:flex;align-items:center;gap:6px;cursor:pointer;font-size:13px;">
              <input type="checkbox" id="ch-email" ${flow.channels.includes('Email') ? 'checked' : ''}> Email
            </label>
          </div>
        </div>
      </div>
    `;

    Components.modal({
      title: `Settings — ${flow.label}`,
      content: modalHtml,
      confirmText: 'Save Settings',
      onConfirm: () => {
        const timeout = parseInt(document.getElementById('flow-timeout')?.value || '5', 10);
        const chs = [];
        if (document.getElementById('ch-viber')?.checked) chs.push('Viber');
        if (document.getElementById('ch-sms')?.checked) chs.push('SMS');
        if (document.getElementById('ch-email')?.checked) chs.push('Email');
        flow.timeoutMins = timeout;
        flow.channels = chs;
        showToast('success', 'Workflow Updated', `Settings saved for ${flow.label}.`);
        render();
      }
    });
  }

  return { render, setPlan, toggleFlow, configureFlow };
})();

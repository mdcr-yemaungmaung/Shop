/* ============================================================
   EzBookNow Screen S-18 — Shop Contract & Billing Screen (Pkg2)
   Features:
   - 3-Column Package Comparison Matrix (CHK-SCR-S18-RULE-001)
   - Auto-Renewal Notice Banner (s18_renewal_notice)
   - KBZPay / WaveMoney Transfer Slip Upload Dropzone (CHK-SCR-S18-ENH-001)
   ============================================================ */

const ScreenS18 = (() => {
  let activePlan = 'growth'; // 'core', 'growth', 'enterprise'
  try {
    const saved = localStorage.getItem('shop_current_plan');
    if (saved === 'pkg1') activePlan = 'core';
    else if (saved === 'pkg2') activePlan = 'growth';
    else if (saved === 'pkg3') activePlan = 'enterprise';
  } catch (e) {}

  let invoices = [
    { id: 'INV-2026-005', date: 'Jul 20, 2026', amount: 100000, method: 'KBZPay E-Wallet', status: 'pending', slip: null },
    { id: 'INV-2026-004', date: 'Jul 01, 2026', amount: 100000, method: 'KBZPay E-Wallet', status: 'paid', slip: 'slip_20260701.png' },
    { id: 'INV-2026-003', date: 'Jun 01, 2026', amount: 100000, method: 'WaveMoney Pay', status: 'paid', slip: 'slip_20260601.png' },
    { id: 'INV-2026-002', date: 'May 01, 2026', amount: 100000, method: 'KBZPay E-Wallet', status: 'paid', slip: 'slip_20260501.png' }
  ];

  function setPlan(code) {
    activePlan = code;
    try {
      const planKey = code === 'core' ? 'pkg1' : (code === 'growth' ? 'pkg2' : 'pkg3');
      localStorage.setItem('shop_current_plan', planKey);
    } catch (e) {}
    showToast('success', 'Plan Updated', `Subscribed to ${code.toUpperCase()} plan. Features updated across shop portal.`);
    render();
  }

  function render() {
    try {
      const saved = localStorage.getItem('shop_current_plan');
      if (saved === 'pkg1') activePlan = 'core';
      else if (saved === 'pkg2') activePlan = 'growth';
      else if (saved === 'pkg3') activePlan = 'enterprise';
    } catch (e) {}
    const plans = [
      {
        code: 'core',
        pkg: 'pkg1',
        name: 'Package 1 (Core)',
        tagline: 'Basic Reservation Management',
        price_mmk: 50000,
        color: '#475569',
        features: [
          'Table & Seating Ledger',
          'Manual Phone Booking Modal',
          'Table Setup & Floor Layout',
          'Basic 7-Day Diner Stats',
          '3 Staff Accounts & 20 Menu Items',
          'Standard Support'
        ]
      },
      {
        code: 'growth',
        pkg: 'pkg2',
        name: 'Package 2 (Growth)',
        tagline: 'Promotions, Reviews & Revenue',
        price_mmk: 100000,
        color: '#0F4C5C',
        popular: true,
        features: [
          'All Package 1 Features Included',
          'Promotional Coupons & Budget Cap',
          'Revenue Analytics & Trends',
          'Google Gemini AI Review Replies',
          'KBZPay / WaveMoney Invoicing',
          '10 Staff Accounts & 50 Menu Items',
          'Priority Operational Support'
        ]
      },
      {
        code: 'enterprise',
        pkg: 'pkg3',
        name: 'Package 3 (Enterprise)',
        tagline: 'Full Scale CRM & Customer Loyalty',
        price_mmk: 200000,
        color: '#1E1B4B',
        features: [
          'All Package 2 Features Included',
          'Customer RFM Scoring & CRM',
          'Automated Follow-Up Campaigns',
          'Viber Bulk Broadcast Engine',
          'Meta & SNS Integration',
          'Points & Loyalty Program',
          'Unlimited Menus & Staff Accounts',
          'Dedicated Account Manager (24/7 SLA)'
        ]
      }
    ];

    // Auto-Renewal Banner
    const renewalDate = 'August 01, 2026';
    const renewalBanner = `
      <div style="background: #EFF6FF; border: 1px solid #BFDBFE; border-radius: 12px; padding: 14px 18px; margin-bottom: 24px; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 12px;">
        <div style="display: flex; align-items: center; gap: 10px; color: #1E40AF; font-size: 13px;">
          <span style="display: inline-flex; align-items: center;">${Components.icon('clock', 18)}</span>
          <span><strong>${I18n.t('s18_renewal_notice', { date: renewalDate })}</strong></span>
        </div>
        <div style="display: flex; gap: 8px;">
          <button class="btn btn-primary btn-sm" onclick="ScreenS18.openKbzPayModal()">
            ${Components.icon('uploadCloud', 14)} <span>${I18n.t('s18_kbzpay_slip_title')}</span>
          </button>
        </div>
      </div>
    `;

    // 3-Column Package Comparison Matrix (CHK-SCR-S18-RULE-001)
    const comparisonMatrixHtml = `
      <div style="margin-bottom: 32px;">
        <div style="text-align: center; margin-bottom: 20px;">
          <h3 style="font-family: 'Outfit', sans-serif; font-size: 20px; font-weight: 700; color: #0F4C5C; margin: 0 0 6px 0;">
            ${I18n.t('s18_pkg_comparison_title')}
          </h3>
          <p style="font-size: 13px; color: #64748B; margin: 0;">
            Upgrade or switch your restaurant operational tier seamlessly at any billing cycle.
          </p>
        </div>

        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 20px;">
          ${plans.map(p => {
            const isCurrent = p.code === activePlan;
            return `
              <div class="card" style="display: flex; flex-direction: column; justify-content: space-between; border-radius: 16px; border: ${isCurrent ? '2.5px solid #0F4C5C' : '1px solid #E2E8F0'}; background: ${isCurrent ? '#F8FAFC' : '#FFFFFF'}; padding: 24px; position: relative; box-shadow: ${isCurrent ? '0 8px 24px rgba(15,76,92,0.12)' : '0 2px 6px rgba(0,0,0,0.03)'};">
                ${p.popular ? `
                  <div style="position: absolute; top: -12px; left: 50%; transform: translateX(-50%); background: #0F4C5C; color: #D8902F; font-size: 11px; font-weight: 700; text-transform: uppercase; padding: 3px 12px; border-radius: 9999px; letter-spacing: 0.05em; border: 1px solid #D8902F;">
                    Recommended
                  </div>
                ` : ''}

                <div>
                  <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 12px;">
                    <div>
                      <h4 style="font-family: 'Outfit', sans-serif; font-size: 18px; font-weight: 700; color: #0F4C5C; margin: 0;">${p.name}</h4>
                      <p style="font-size: 12px; color: #64748B; margin: 2px 0 0 0;">${p.tagline}</p>
                    </div>
                    ${isCurrent ? `
                      <span class="badge" style="background: #0F4C5C; color: #FFFFFF; font-weight: 700; font-size: 11px;">Current Plan</span>
                    ` : ''}
                  </div>

                  <div style="margin-bottom: 20px; padding-bottom: 16px; border-bottom: 1px solid #E2E8F0;">
                    <span style="font-size: 28px; font-weight: 800; color: #0F4C5C; font-family: 'Outfit', sans-serif;">
                      ${MockData.formatMMK(p.price_mmk)}
                    </span>
                    <span style="font-size: 13px; color: #64748B; font-weight: 500;">/ month</span>
                  </div>

                  <div style="display: flex; flex-direction: column; gap: 10px; margin-bottom: 24px;">
                    <span style="font-size: 11.5px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: #475569;">Included Features:</span>
                    ${p.features.map(f => `
                      <div style="display: flex; align-items: flex-start; gap: 8px; font-size: 12.5px; color: #334155; line-height: 1.4;">
                        <span style="color: #0F4C5C; display: inline-flex; align-items: center; margin-top: 2px;">${Components.icon('check', 14)}</span>
                        <span>${f}</span>
                      </div>
                    `).join('')}
                  </div>
                </div>

                <div>
                  <button type="button" class="btn btn-block ${isCurrent ? 'btn-outline' : 'btn-primary'}" ${isCurrent ? 'disabled' : ''} onclick="ScreenS18.setPlan('${p.code}')">
                    ${isCurrent ? 'Active Subscription' : I18n.t('s18_upgrade_btn')}
                  </button>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;

    // Invoices list with Payment Slip Actions (CHK-SCR-S18-ENH-001)
    const invoicesRows = invoices.map(inv => {
      const isPaid = inv.status === 'paid';
      const statusBadge = isPaid
        ? `<span class="badge badge--success">${I18n.t('paid')}</span>`
        : `<span class="badge" style="background: #FEF3C7; color: #92400E; border: 1px solid #FCD34D;">Verification Pending</span>`;

      return `
        <tr>
          <td style="font-weight:600; color:var(--color-primary); font-family:monospace;">${inv.id}</td>
          <td>${inv.date}</td>
          <td style="font-weight:700;">${MockData.formatMMK(inv.amount)}</td>
          <td>${inv.method}</td>
          <td>${statusBadge}</td>
          <td>
            <div style="display: flex; gap: 6px; align-items: center;">
              ${!isPaid ? `
                <button class="btn btn-primary btn-sm" style="font-size: 11px; padding: 4px 10px; display: inline-flex; align-items: center; gap: 4px;" onclick="ScreenS18.openKbzPayModal('${inv.id}')">
                  ${Components.icon('uploadCloud', 12)} Upload Slip
                </button>
              ` : `
                <button class="btn btn-ghost btn-sm" onclick="showToast('success', 'Download', 'Invoice PDF downloaded.')" title="Download PDF">
                  ${Components.icon('download', 14)}
                </button>
              `}
            </div>
          </td>
        </tr>
      `;
    }).join('');

    const tableHtml = Components.dataTable({
      columns: ['Invoice ID', 'Billing Date', 'Amount', 'Payment Method', 'Status', 'Actions'],
      rows: invoicesRows,
      searchPlaceholder: 'Search invoices...',
      actions: `
        <button class="btn btn-primary btn-sm" onclick="ScreenS18.openKbzPayModal()">
          ${Components.icon('uploadCloud', 14)} ${I18n.t('s18_kbzpay_slip_title')}
        </button>
      `,
      pagination: false
    });

    const content = `
      ${Components.pageHeader(I18n.t('billing_plan'), 'Subscription plan matrix, auto-renewal schedule, and mobile wallet transfer slips')}
      ${renewalBanner}
      ${comparisonMatrixHtml}
      <div class="card p-0 overflow-hidden" style="border-radius: 14px;">
        <div style="padding: 16px 20px; border-bottom: 1px solid #E2E8F0; display: flex; justify-content: space-between; align-items: center;">
          <h3 style="font-size: 16px; font-weight: 700; color: #0F4C5C; margin: 0;">${I18n.t('billing_history')}</h3>
          <span style="font-size: 12px; color: #64748B;">Supported Wallets: KBZPay, WaveMoney, CB Pay</span>
        </div>
        ${tableHtml}
      </div>
    `;

    App.renderAdminPage('shop', I18n.t('sidebar_billing'), content);
  }

  function openKbzPayModal(invoiceId = 'INV-2026-005') {
    const existing = document.getElementById('kbzpay-modal');
    if (existing) existing.remove();

    const modalHtml = `
      <div class="modal-backdrop" id="kbzpay-modal" onclick="if(event.target===this)this.remove()">
        <div class="modal modal--md animate-scale-in" style="max-width: 520px;">
          <div class="modal__header">
            <h3 class="modal__title" style="display: flex; align-items: center; gap: 8px; font-size: 17px; color: #0F4C5C;">
              <span style="display: inline-flex; align-items: center;">${Components.icon('creditCard', 20)}</span>
              <span>${I18n.t('s18_kbzpay_slip_title')}</span>
            </h3>
            <button class="modal__close" onclick="document.getElementById('kbzpay-modal').remove()" style="display:inline-flex;align-items:center;justify-content:center;">${Components.icon('x', 18)}</button>
          </div>
          <div class="modal__body flex flex-col gap-4">
            <div style="background: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 10px; padding: 14px; display: flex; justify-content: space-between; align-items: center;">
              <div>
                <div style="font-size: 12px; color: #64748B;">Target Invoice</div>
                <div style="font-size: 14px; font-weight: 700; color: #0F4C5C;">${invoiceId} (Monthly Subscription)</div>
              </div>
              <div style="text-align: right;">
                <div style="font-size: 12px; color: #64748B;">Amount Due</div>
                <div style="font-size: 16px; font-weight: 800; color: #0F4C5C;">100,000 MMK</div>
              </div>
            </div>

            <!-- KBZPay Merchant Account Info & QR Simulation -->
            <div style="display: flex; gap: 14px; align-items: center; background: #EFF6FF; border: 1px solid #DBEAFE; border-radius: 10px; padding: 12px; flex-wrap: wrap;">
              <div style="width: 72px; height: 72px; background: #1D4ED8; border-radius: 8px; display: flex; flex-direction: column; align-items: center; justify-content: center; color: white; font-weight: 800; font-size: 12px; flex-shrink: 0;">
                <span>KBZPay</span>
                <span style="font-size: 9px; opacity: 0.8;">QR Ready</span>
              </div>
              <div style="font-size: 12.5px; color: #1E40AF; line-height: 1.4; min-width: 200px; flex: 1;">
                <div><strong>Merchant Account:</strong> EzBookNow Myanmar Ltd.</div>
                <div><strong>KBZPay Merchant ID:</strong> 09-981-289-402</div>
                <div style="font-size: 11px; color: #3B82F6;">Scan QR with KBZPay app and attach transaction screenshot below.</div>
              </div>
            </div>

            <div class="form-group mb-0">
              <label class="form-label" style="font-size: 12.5px; font-weight: 600;">Payment Method</label>
              ${Components.customSelect({
                id: 'slip-wallet-type',
                value: 'kbzpay',
                options: [
                  { value: 'kbzpay', label: 'KBZPay E-Wallet (Scan & Pay)' },
                  { value: 'wavemoney', label: 'WaveMoney Wallet (09-771-002-881)' },
                  { value: 'cbpay', label: 'CB Pay Merchant' }
                ],
                style: 'min-height: 44px; height: 44px;'
              })}
            </div>

            <div class="form-group mb-0">
              <label class="form-label" style="font-size: 12.5px; font-weight: 600;">Transaction / Reference ID <span style="color: red;">*</span></label>
              <input type="text" class="form-input" id="slip-txn-id" placeholder="E.g. 2026072088192031" value="2026072088192031" required style="font-family: monospace; font-weight: 700; min-height: 44px; height: 44px;">
            </div>

            <!-- Drag & Drop Proof Screenshot Dropzone (CHK-SCR-S18-ENH-001) -->
            <div class="form-group mb-0">
              <label class="form-label" style="font-size: 12.5px; font-weight: 600;">Payment Screenshot / Receipt Slip <span style="color: red;">*</span></label>
              <div id="slip-dropzone" style="border: 2px dashed #94A3B8; border-radius: 10px; padding: 20px; text-align: center; background: #F8FAFC; cursor: pointer; transition: all 0.2s;" onclick="document.getElementById('slip-file-input').click()">
                <div style="display: flex; flex-direction: column; align-items: center; gap: 6px;">
                  <span style="color: #0F4C5C;">${Components.icon('uploadCloud', 28)}</span>
                  <div style="font-size: 13px; font-weight: 600; color: #1E293B;" id="slip-filename-label">Click or drag screenshot here</div>
                  <div style="font-size: 11px; color: #64748B;">PNG, JPG, WebP up to 10MB</div>
                </div>
                <input type="file" id="slip-file-input" style="display: none;" accept="image/*" onchange="ScreenS18.handleSlipSelected(this)">
              </div>
            </div>
          </div>
          <div class="modal__footer">
            <button class="btn btn-outline" onclick="document.getElementById('kbzpay-modal').remove()">${I18n.t('cancel')}</button>
            <button class="btn btn-primary" onclick="ScreenS18.submitSlip('${invoiceId}')">Submit for Verification</button>
          </div>
        </div>
      </div>
    `;

    const div = document.createElement('div');
    div.innerHTML = modalHtml;
    document.body.appendChild(div.firstElementChild);
  }

  function handleSlipSelected(input) {
    if (input.files && input.files[0]) {
      const label = document.getElementById('slip-filename-label');
      if (label) {
        label.textContent = `Attached: ${input.files[0].name} (${Math.round(input.files[0].size / 1024)} KB)`;
        label.style.color = '#15803D';
      }
    }
  }

  function submitSlip(invoiceId) {
    const txnId = document.getElementById('slip-txn-id')?.value.trim();
    if (!txnId) {
      showToast('error', 'Validation Error', 'Please provide the transaction reference ID.');
      return;
    }

    const inv = invoices.find(i => i.id === invoiceId);
    if (inv) {
      inv.status = 'pending';
      inv.slip = `txn_${txnId}.png`;
    }

    showToast('success', 'Transfer Slip Uploaded', `Payment verification submitted for ${invoiceId} (Txn: ${txnId}). Admin review in progress.`);
    document.getElementById('kbzpay-modal')?.remove();
    render();
  }

  return {
    render,
    setPlan,
    openKbzPayModal,
    handleSlipSelected,
    submitSlip
  };
})();

/* ============================================================
   EzBookNow Screen S-23 — Add Branch Shop (Additional branch application)
   Conforms strictly to Basic Design: docs/01_bd/EzBookNow_画面設計書.md §3.28.3
   Language: English / Burmese (I18n supported)
   Icon Standard: Strict 100% Vector Lucide SVGs (Zero Raw Emojis)
   ============================================================ */

const ScreenS23 = (() => {
  // State
  let shopLimit = 3;
  let currentUsed = 1;
  let uploadedFile = null;
  let uploadedTaxCertificate = null;
  let uploadedLeaseAgreement = null;
  let isSubmitted = false;

  function syncBranchState() {
    if (typeof Components !== 'undefined' && typeof Components.getShopBranches === 'function') {
      const branches = Components.getShopBranches();
      currentUsed = branches.length;
    } else {
      try {
        const savedUsed = localStorage.getItem('s23_used_shops');
        if (savedUsed !== null) currentUsed = parseInt(savedUsed, 10);
      } catch (e) {}
    }
    try {
      const savedLimit = localStorage.getItem('s23_shop_limit');
      if (savedLimit !== null) shopLimit = parseInt(savedLimit, 10);
    } catch (e) {}
  }
  syncBranchState();

  function setSimQuota(used, limit) {
    currentUsed = used;
    shopLimit = limit;
    try {
      localStorage.setItem('s23_used_shops', used);
      localStorage.setItem('s23_shop_limit', limit);
    } catch (e) {}
    render();
  }

  function handleFileSelect(e) {
    const file = e.target.files && e.target.files[0];
    if (file) {
      uploadedFile = {
        name: file.name,
        size: `${(file.size / 1024).toFixed(1)} KB`,
        type: file.type || 'application/pdf'
      };
    } else {
      uploadedFile = {
        name: 'sample_business_permit_yangon.pdf',
        size: '1.4 MB',
        type: 'application/pdf'
      };
    }
    render();
  }

  function removeUploadedFile() {
    uploadedFile = null;
    render();
  }

  function handleOptionalFileSelect(e, documentType) {
    const file = e.target.files && e.target.files[0];
    if (!file) return;

    const uploadedDocument = {
      name: file.name,
      size: `${(file.size / 1024).toFixed(1)} KB`,
      type: file.type || 'application/pdf'
    };

    if (documentType === 'tax') uploadedTaxCertificate = uploadedDocument;
    if (documentType === 'lease') uploadedLeaseAgreement = uploadedDocument;
    render();
  }

  function submitApplication(e) {
    if (e) e.preventDefault();
    syncBranchState();
    if (currentUsed >= shopLimit) return;

    const nameEn = document.getElementById('s23-name-en')?.value.trim();
    const phone = document.getElementById('s23-phone')?.value.trim();
    const township = document.getElementById('s23-township')?.value || 'Bahan';
    const desc = document.getElementById('s23-description')?.value.trim() || '';

    if (!nameEn || !phone) {
      Components.alert({
        title: I18n.getLang() === 'mm' ? 'လိုအပ်ချက် မပြည့်စုံပါ' : 'Required Information Missing',
        message: I18n.getLang() === 'mm' ? 'ကျေးဇူးပြု၍ ဆိုင်အမည်နှင့် ဖုန်းနံပါတ် ဖြည့်သွင်းပါ' : 'Please fill in Branch Name and Contact Phone.',
        type: 'warning'
      });
      return;
    }

    // Persist branch creation in Central Branch Store
    if (typeof Components !== 'undefined' && typeof Components.addShopBranch === 'function') {
      Components.addShopBranch({
        name: nameEn,
        township: township,
        meta: `${township} · Branch`,
        phone: phone,
        description: desc,
        business_license_url: uploadedFile ? `https://supabase.storage/business_licenses/${uploadedFile.name}` : null,
        tax_certificate_url: uploadedTaxCertificate ? `https://supabase.storage/tax_certificates/${uploadedTaxCertificate.name}` : null,
        lease_agreement_url: uploadedLeaseAgreement ? `https://supabase.storage/lease_agreements/${uploadedLeaseAgreement.name}` : null,
        status: 'active'
      });
    }

    // Also persist in legacy mock queue for backward compatibility
    const branchRecord = {
      id: `shop_branch_${Date.now()}`,
      name: nameEn,
      township: township,
      phone: phone,
      description: desc,
      business_license_url: uploadedFile ? `https://supabase.storage/business_licenses/${uploadedFile.name}` : null,
      tax_certificate_url: uploadedTaxCertificate ? `https://supabase.storage/tax_certificates/${uploadedTaxCertificate.name}` : null,
      lease_agreement_url: uploadedLeaseAgreement ? `https://supabase.storage/lease_agreements/${uploadedLeaseAgreement.name}` : null,
      status: 'active',
      created_at: new Date().toISOString()
    };

    try {
      const branches = JSON.parse(localStorage.getItem('s23_mock_branches') || '[]');
      branches.push(branchRecord);
      localStorage.setItem('s23_mock_branches', JSON.stringify(branches));
    } catch (err) {}

    syncBranchState();

    if (typeof showToast === 'function') {
      showToast('success', 'Branch Registered', `${nameEn} has been added to your store network.`);
    }

    isSubmitted = true;
    render();
  }

  function resetApplication() {
    isSubmitted = false;
    uploadedFile = null;
    uploadedTaxCertificate = null;
    uploadedLeaseAgreement = null;
    render();
  }

  function resetBranches() {
    if (typeof Components !== 'undefined' && typeof Components.resetShopBranches === 'function') {
      Components.resetShopBranches();
    }
    resetApplication();
    syncBranchState();
    if (typeof showToast === 'function') {
      showToast('info', 'Branches Reset', 'Store branches reset to default single main branch.');
    }
    if (typeof StateDock !== 'undefined') StateDock.refresh();
  }


  function populateDemoBranch() {
    isSubmitted = false;
    currentUsed = 1;
    shopLimit = 3;
    try {
      localStorage.setItem('s23_used_shops', '1');
      localStorage.setItem('s23_shop_limit', '3');
    } catch (e) {}

    uploadedFile = {
      name: 'business_license_inya_lake_branch.pdf',
      size: '2.1 MB',
      type: 'application/pdf'
    };
    uploadedTaxCertificate = {
      name: 'commercial_tax_cert_2026.pdf',
      size: '840 KB',
      type: 'application/pdf'
    };
    uploadedLeaseAgreement = {
      name: 'inya_road_commercial_lease_agreement.pdf',
      size: '3.4 MB',
      type: 'application/pdf'
    };

    render();

    setTimeout(() => {
      const nameEn = document.getElementById('s23-name-en');
      if (nameEn) nameEn.value = 'The Glass Pavilion (Inya Lake)';
      const phone = document.getElementById('s23-phone');
      if (phone) phone.value = '+95 9 4500 12345';
      const township = document.getElementById('s23-township');
      if (township) township.value = 'Kamayut';
      const desc = document.getElementById('s23-description');
      if (desc) desc.value = 'Lakeside dining branch with 12 private rooms, garden terrace, and authentic fusion cuisine.';
    }, 50);

    if (typeof showToast === 'function') {
      showToast('success', 'Demo Branch Data Loaded', 'Branch name, phone, township and 3 legal documents pre-filled.');
    }
  }

  const demoStates = {
    screenId: 'S-52',
    title: 'Branch Application (S-52) States',
    badge: 'SANDBOX',
    quickActions: [
      {
        label: 'Quota: 1/3 (Available)',
        icon: 'checkCircle',
        primary: true,
        action: () => {
          setSimQuota(1, 3);
          isSubmitted = false;
          render();
          if (typeof StateDock !== 'undefined') StateDock.refresh();
        }
      },
      {
        label: 'Quota: 3/3 (Lockout)',
        icon: 'alertTriangle',
        action: () => {
          setSimQuota(3, 3);
          isSubmitted = false;
          render();
          if (typeof StateDock !== 'undefined') StateDock.refresh();
        }
      },
      {
        label: '1-Click Demo Branch',
        icon: 'sparkles',
        action: () => {
          populateDemoBranch();
          if (typeof StateDock !== 'undefined') StateDock.refresh();
        }
      },
      {
        label: 'Reset Form',
        icon: 'rotateCcw',
        action: () => {
          resetApplication();
          if (typeof StateDock !== 'undefined') StateDock.refresh();
        }
      },
      {
        label: 'Reset Branches (1 Branch)',
        icon: 'refresh',
        action: () => {
          resetBranches();
        }
      }
    ],
    states: [
      {
        id: 'quota_available',
        label: 'Quota Available (1 of 3 Used - Standard Entry)',
        icon: 'building',
        apply: () => {
          isSubmitted = false;
          setSimQuota(1, 3);
          render();
          if (typeof showToast === 'function') {
            showToast('info', 'Quota Available', '1 of 3 branch slots used. Application form active.');
          }
          if (typeof StateDock !== 'undefined') StateDock.refresh();
        }
      },
      {
        id: 'quota_full',
        label: 'Quota Full (3 of 3 Used - Upgrade Lockout)',
        icon: 'shieldAlert',
        apply: () => {
          isSubmitted = false;
          setSimQuota(3, 3);
          render();
          if (typeof showToast === 'function') {
            showToast('warning', 'Quota Reached', '3 of 3 branch slots used. Enterprise upgrade required.');
          }
          if (typeof StateDock !== 'undefined') StateDock.refresh();
        }
      },
      {
        id: 'ready_to_submit',
        label: 'Ready to Submit (Valid Form & 3 Documents)',
        icon: 'fileCheck',
        apply: () => {
          populateDemoBranch();
          if (typeof showToast === 'function') {
            showToast('info', 'Ready to Submit', 'Form completed with all mandatory and optional permits.');
          }
          if (typeof StateDock !== 'undefined') StateDock.refresh();
        }
      },
      {
        id: 'submitted_ad02',
        label: 'Simulate Submitted View (Pending AD-02 Review)',
        icon: 'clock',
        apply: () => {
          isSubmitted = true;
          render();
          if (typeof showToast === 'function') {
            showToast('success', 'Application Pending', 'Viewing submitted branch record awaiting AD-02 review.');
          }
          if (typeof StateDock !== 'undefined') StateDock.refresh();
        }
      }
    ],
    diagnostics: () => [
      {
        label: 'Branch Quota',
        value: `${currentUsed} / ${shopLimit} Slots Used`,
        status: currentUsed >= shopLimit ? 'warn' : 'ok'
      },
      {
        label: 'Registered Branches',
        value: `${typeof Components !== 'undefined' && typeof Components.getShopBranches === 'function' ? Components.getShopBranches().length : currentUsed} Active`,
        status: 'info'
      },
      {
        label: 'Screen View',
        value: isSubmitted ? 'Submitted (Pending Review)' : (currentUsed >= shopLimit ? 'Lockout Warning' : 'Application Form'),
        status: isSubmitted ? 'info' : (currentUsed >= shopLimit ? 'error' : 'ok')
      },
      {
        label: 'Operating License',
        value: uploadedFile ? uploadedFile.name : 'Missing',
        status: uploadedFile ? 'ok' : 'warn'
      },
      {
        label: 'Optional Documents',
        value: `${(uploadedTaxCertificate ? 1 : 0) + (uploadedLeaseAgreement ? 1 : 0)} / 2 Attached`,
        status: (uploadedTaxCertificate || uploadedLeaseAgreement) ? 'ok' : 'info'
      }
    ]
  };

  function render() {
    const lang = I18n.getLang();
    const isMm = lang === 'mm';
    const isQuotaFull = currentUsed >= shopLimit;
    const quotaPct = Math.min(100, Math.round((currentUsed / shopLimit) * 100));

    // Success View
    if (isSubmitted) {
      const successHtml = `
        <div class="s23-container" style="max-width: 760px; margin: 0 auto; padding: 24px 16px; font-family: 'Inter', sans-serif;">
          <div class="card" style="border: 2px solid var(--color-primary, #0F4C5C); background: var(--color-surface-container-lowest, #ffffff); border-radius: var(--radius-lg, 16px); padding: 36px 28px; text-align: center; box-shadow: 0 10px 25px rgba(0,0,0,0.06);">
            <div style="width: 64px; height: 64px; border-radius: 50%; background: var(--color-secondary-container, #aaf457); color: var(--color-on-secondary-container, #406e00); display: flex; align-items: center; justify-content: center; margin: 0 auto 20px;">
              ${Components.icon('checkCircle', 36)}
            </div>
            <h2 style="font-family: 'Outfit', sans-serif; font-size: 24px; font-weight: 700; color: var(--color-on-surface, #1c1b1b); margin: 0 0 10px;">
              ${isMm ? 'ဆိုင်ခွဲအသစ် လျှောက်ထားမှု အောင်မြင်ပါသည်' : 'Branch Application Submitted Successfully'}
            </h2>
            <p style="font-size: 14px; color: var(--color-outline, #6f7a71); max-width: 540px; margin: 0 auto 24px; line-height: 1.6;">
              ${isMm
                ? 'သင်၏ ဆိုင်ခွဲအသစ် လျှောက်ထားမှုကို စနစ်စီမံခန့်ခွဲရေးအဖွဲ့ (AD-02) ထံသို့ စိစစ်အတည်ပြုရန် ပေးပို့ထားပြီး ဖြစ်ပါသည်။ စိစစ်မှုကြာချိန်မှာ ပျမ်းမျှ ၁ မှ ၂ ရုံးဖွင့်ရက် ဖြစ်ပါသည်။'
                : 'Your new branch shop application has been submitted and is currently pending verification by operations administrators (Screen AD-02). Review typically completes within 1-2 business days.'}
            </p>

            <div style="background: var(--color-surface-container-low, #f6f3f2); border-radius: var(--radius-md, 12px); padding: 18px 24px; margin-bottom: 28px; text-align: left; border: 1px solid var(--color-outline-variant, #bec9bf);">
              <div style="font-size: 12.5px; font-weight: 700; color: var(--color-primary, #0F4C5C); margin-bottom: 8px; text-transform: uppercase; letter-spacing: 0.04em;">
                ${isMm ? 'လျှောက်ထားမှု အနှစ်ချုပ်' : 'Application Summary'}
              </div>
              <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 12px; font-size: 13.5px;">
                <div><span style="color: var(--color-outline);">Status:</span> <strong style="color: #d97706;">Pending Review (AD-02)</strong></div>
                <div><span style="color: var(--color-outline);">Owner:</span> <strong>The Glass Pavilion Group</strong></div>
                <div><span style="color: var(--color-outline);">Billing Plan:</span> <strong>Growth Tier (Inherited)</strong></div>
                <div><span style="color: var(--color-outline);">Active Quota:</span> <strong>${currentUsed} of ${shopLimit} branches</strong></div>
              </div>
            </div>

            <div style="display: flex; justify-content: center; gap: 12px; flex-wrap: wrap;">
              <button class="btn btn-primary" onclick="Router.navigate('/shop/dashboard')" style="min-width: 170px; display: inline-flex; align-items: center; justify-content: center; gap: 8px;">
                ${Components.icon('home', 18)}
                <span>${isMm ? 'ဒက်ရှ်ဘုတ်သို့ သွားမည်' : 'Return to Dashboard'}</span>
              </button>
              <button class="btn btn-secondary" onclick="ScreenS23.resetApplication()" style="min-width: 170px; display: inline-flex; align-items: center; justify-content: center; gap: 8px;">
                ${Components.icon('refresh', 18)}
                <span>${isMm ? 'အခြားဆိုင်ခွဲ ထပ်ထည့်မည်' : 'Submit Another Branch'}</span>
              </button>
            </div>
          </div>
        </div>
      `;
      App.renderAdminPage('shop', isMm ? 'ဆိုင်ခွဲအသစ် ထပ်ထည့်ခြင်း' : 'Add Branch Shop', successHtml);
      if (typeof StateDock !== 'undefined') {
        StateDock.setStates(demoStates);
      }
      return;
    }

    // Main Form View
    const content = `
      <div class="s23-wrapper" style="max-width: 860px; margin: 0 auto; font-family: 'Inter', sans-serif;">

        <!-- Header -->
        <div style="margin-bottom: 8px;">
          <div style="display: flex; align-items: flex-start; justify-content: space-between; gap: 16px; flex-wrap: wrap;">
            <div style="flex: 1; min-width: 280px;">
              <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 4px;">
                <div style="width: 32px; height: 32px; border-radius: 9px; background: rgba(15, 76, 92, 0.1); color: var(--color-primary, #0F4C5C); display: flex; align-items: center; justify-content: center;">
                  ${Components.icon('building', 18)}
                </div>
                <div>
                  <h1 style="font-family: 'Outfit', sans-serif; font-size: 20px; font-weight: 700; color: var(--color-on-surface, #1c1b1b); margin: 0;">
                    ${isMm ? 'ဆိုင်ခွဲ အသစ်ထပ်မံလျှောက်ထားခြင်း' : 'Add Branch Shop'}
                  </h1>
                  <div style="font-size: 11px; color: var(--color-outline, #6f7a71); margin-top: 1px;">
                    Multi-Branch Network • Store Management
                  </div>
                </div>
              </div>
            </div>

            <!-- Quota Summary -->
            <div style="width: max-content; min-width: 180px;">
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
                <span style="font-size: 11px; font-weight: 600; color: var(--color-on-surface, #1c1b1b);">
                  ${isMm ? 'ဆိုင်ခွဲ ခွင့်ပြုချက် (Quota)' : 'Branch Allowance'}
                </span>
                <span class="badge ${isQuotaFull ? 'badge--error' : 'badge--primary'}" style="font-size: 10px; padding: 2px 7px; border-radius: 10px;">
                  ${currentUsed} / ${shopLimit} ${isMm ? 'ဆိုင်' : 'Shops'}
                </span>
              </div>

              <div style="font-size: 10.5px; color: var(--color-outline, #6f7a71);">
                ${isQuotaFull
                  ? (isMm ? 'ကန့်သတ်ချက် ပြည့်သွားပါပြီ။' : 'Quota capacity reached.')
                  : (isMm ? `နောက်ထပ် ${shopLimit - currentUsed} ဆိုင် ခွင့်ပြုထားဆဲဖြစ်သည်` : `${shopLimit - currentUsed} branch slots available`)}
              </div>
            </div>
          </div>
        </div>

        ${isQuotaFull ? `
          <!-- Quota Lockout Banner -->
          <div class="card mb-6" style="border: 2px solid var(--color-error, #ba1a1a); background: rgba(186, 26, 26, 0.05); border-radius: var(--radius-md, 12px); padding: 18px 22px;">
            <div style="display: flex; align-items: flex-start; gap: 14px;">
              <div style="color: var(--color-error, #ba1a1a); padding-top: 2px;">
                ${Components.icon('alertTriangle', 24)}
              </div>
              <div style="flex: 1;">
                <div style="font-size: 15px; font-weight: 700; color: var(--color-error, #ba1a1a); margin-bottom: 4px;">
                  ${isMm ? 'ဆိုင်ခွဲ ကန့်သတ်ချက် ပြည့်သွားပါပြီ (Shop Limit Reached)' : 'Branch Limit Reached for Current Subscription Plan'}
                </div>
                <p style="font-size: 13px; color: var(--color-on-surface, #1c1b1b); margin: 0 0 12px; line-height: 1.5;">
                  ${isMm
                    ? 'သင်၏ လက်ရှိ စာချုပ်ပလန်အရ ဆိုင်ခွဲ (၃) ဆိုင် အပြည့်အသုံးပြုပြီး ဖြစ်ပါသည်။ ဆိုင်ခွဲများ ထပ်မံဖွင့်လှစ်နိုင်ရန်အတွက် Enterprise Multi-Branch ပလန်သို့ အဆင့်မြှင့်တင်ပေးပါရန် လိုအပ်ပါသည်။'
                    : 'You have reached the maximum allowed branches for your current subscription plan. Please upgrade to the Enterprise Multi-Branch tier to unlock additional branch capacity.'}
                </p>
                <button class="btn btn-sm btn-primary" onclick="Router.navigate('/shop/billing')" style="display: inline-flex; align-items: center; gap: 8px;">
                  ${Components.icon('creditCard', 16)}
                  <span>${isMm ? 'စာချုပ်ပလန် အဆင့်မြှင့်တင်မည်' : 'Upgrade Subscription Plan'}</span>
                </button>
              </div>
            </div>
          </div>
        ` : ''}

        <!-- Registration Form -->
        <div style="opacity: ${isQuotaFull ? '0.55' : '1'}; pointer-events: ${isQuotaFull ? 'none' : 'auto'};">
          <form id="s23-branch-form" onsubmit="ScreenS23.submitApplication(event)">

            <div style="font-size: 15px; font-weight: 700; color: var(--color-primary, #0F4C5C); margin-bottom: 18px; padding-bottom: 8px; border-bottom: 1px solid var(--color-outline-variant, #bec9bf); display: flex; align-items: center; gap: 8px;">
              <span>${isMm ? 'ဆိုင်ခွဲ အချက်အလက်များ' : 'Branch Store Details'}</span>
            </div>

            <!-- Area -->
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 18px; margin-bottom: 18px;">
              <div>
                <label style="display: block; font-size: 13px; font-weight: 600; color: var(--color-on-surface); margin-bottom: 6px;">
                  ${isMm ? 'တည်နေရာ မြို့နယ် (Township) *' : 'Township / Area *'}
                </label>
                ${Components.customSelect({
                  id: 's23-township',
                  value: 'Bahan',
                  options: [
                    { value: 'Bahan', label: isMm ? 'Bahan (ဗဟန်း)' : 'Bahan' },
                    { value: 'Downtown', label: isMm ? 'Downtown / Kyauktada (ကျောက်တံတား)' : 'Downtown / Kyauktada' },
                    { value: 'Sanchaung', label: isMm ? 'Sanchaung (စမ်းချောင်း)' : 'Sanchaung' },
                    { value: 'Kamayut', label: isMm ? 'Kamayut (ကမာရွတ်)' : 'Kamayut' },
                    { value: 'Yankin', label: isMm ? 'Yankin (ရန်ကင်း)' : 'Yankin' },
                    { value: 'Hlaing', label: isMm ? 'Hlaing (လှိုင်)' : 'Hlaing' },
                    { value: 'Mayangone', label: isMm ? 'Mayangone (မရမ်းကုန်း)' : 'Mayangone' }
                  ],
                  disabled: isQuotaFull,
                  style: 'width: 100%; border-radius: 8px; font-size: 14px;'
                })}
              </div>

              <div>
                <label style="display: block; font-size: 13px; font-weight: 600; color: var(--color-on-surface); margin-bottom: 6px;">
                  ${isMm ? 'ဆိုင်ခွဲ ဆက်သွယ်ရန် ဖုန်းနံပါတ် *' : 'Branch Contact Phone *'}
                </label>
                <input type="tel" id="s23-phone" class="input" placeholder="09xxxxxxxxx" pattern="[0-9+ ]{8,20}" required ${isQuotaFull ? 'disabled' : ''} style="width: 100%; border-radius: 8px; padding: 10px 12px; border: 1px solid var(--color-outline-variant); font-size: 14px;">
              </div>
            </div>

            <!-- Branch Name -->
            <div style="margin-bottom: 18px;">
              <label style="display: block; font-size: 13px; font-weight: 600; color: var(--color-on-surface); margin-bottom: 6px;">
                ${isMm ? 'ဆိုင်ခွဲ အမည် *' : 'Branch Store Name *'}
              </label>
              <input type="text" id="s23-name-en" class="input" placeholder="e.g. The Glass Pavilion — Bahan Branch" maxlength="400" required ${isQuotaFull ? 'disabled' : ''} style="width: 100%; border-radius: 8px; padding: 10px 12px; border: 1px solid var(--color-outline-variant); font-size: 14px;">
            </div>

            <!-- Branch Description -->
            <div style="margin-bottom: 18px;">
              <label style="display: block; font-size: 13px; font-weight: 600; color: var(--color-on-surface); margin-bottom: 6px;">
                ${isMm ? 'ဆိုင်ခွဲ အကြောင်းအရာ *' : 'Branch Description *'}
              </label>
              <textarea id="s23-description" class="input" rows="4" required ${isQuotaFull ? 'disabled' : ''} placeholder="${isMm ? 'ဆိုင်ခွဲအကြောင်း၊ အစားအသောက်အမျိုးအစားနှင့် ထိုင်ခုံအရေအတွက်ကို ဖော်ပြပါ' : 'Describe the branch, cuisine concept, seating capacity, and guest experience.'}" style="width: 100%; resize: vertical; min-height: 96px; border-radius: 8px; padding: 10px 12px; border: 1px solid var(--color-outline-variant); font-size: 14px;"></textarea>
            </div>

            <!-- Section 2: Document Verification -->
            <div style="font-size: 15px; font-weight: 700; color: var(--color-primary, #0F4C5C); margin: 28px 0 16px; padding-bottom: 8px; border-bottom: 1px solid var(--color-outline-variant, #bec9bf); display: flex; align-items: center; gap: 8px;">
              <span>${isMm ? 'လုပ်ငန်းလိုင်စင် စိစစ်ချက် စာရွက်စာတမ်း' : 'Branch Business Verification Documents'}</span>
            </div>

            <div style="margin-bottom: 20px;">
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
                <label style="font-size: 13px; font-weight: 700; color: var(--color-on-surface); margin: 0;">
                  ${isMm ? 'လုပ်ငန်းလိုင်စင် စာရွက်စာတမ်း' : 'Business License Document'} <span style="color: var(--color-error);">* (${isMm ? 'မဖြစ်မနေ လိုအပ်သည်' : 'Mandatory'})</span>
                </label>
                ${uploadedFile ? `<span class="badge badge--success" style="font-size: 11px; display: inline-flex; align-items: center; gap: 4px;">${Components.icon('check', 10)} ${isMm ? 'စာရွက်စာတမ်း ပူးတွဲပြီး' : 'Document Attached'}</span>` : ''}
              </div>

              <div onclick="document.getElementById('s23-business-license').click()"
                   style="border: 2px dashed ${uploadedFile ? 'var(--color-success, #007A53)' : 'var(--color-outline-variant, #bec9bf)'}; background: ${uploadedFile ? 'var(--color-success-container, #f0fdf4)' : 'var(--color-surface-container-low, #f6f3f2)'}; cursor: pointer; padding: 20px; text-align: center; border-radius: 12px; transition: all 0.2s;">
                <span style="display: inline-flex; align-items: center; color: ${uploadedFile ? 'var(--color-success, #007A53)' : 'var(--color-outline)'}; margin-bottom: 6px;">
                  ${Components.icon(uploadedFile ? 'checkCircle' : 'upload', 32)}
                </span>
                <div style="font-weight: 700; color: ${uploadedFile ? 'var(--color-success, #007A53)' : 'var(--color-on-surface)'}; font-size: 13.5px;">
                  ${uploadedFile ? `${uploadedFile.name} (${isMm ? 'တင်ပြီး' : 'Uploaded'})` : (isMm ? 'လုပ်ငန်းလိုင်စင် ဖိုင်တင်ရန် နှိပ်ပါ' : 'Upload Business License Document')}
                </div>
                <div style="font-size: 11.5px; color: var(--color-outline); margin-top: 3px;">${isMm ? 'PDF, JPG, PNG ဖိုင်များသာ ခွင့်ပြုသည် (အများဆုံး 10MB)' : 'Only PDF, JPG, or PNG formats are allowed (Max 10MB).'} (PDF, JPG, PNG, WebP max 10MB)</div>
                <input type="file" id="s23-business-license" style="display: none;" accept=".pdf,.jpg,.jpeg,.png" onchange="ScreenS23.handleFileSelect(event)">
              </div>
            </div>

            <!-- Optional Tax Certificate and Lease Agreement -->
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 16px; margin-bottom: 24px;">
              ${[
                { key: 'tax', label: isMm ? 'အခွန်သက်သေခံလက်မှတ်' : 'Tax Certificate', value: uploadedTaxCertificate, inputId: 's23-tax-certificate', hint: I18n.t('tax_cert_label') },
                { key: 'lease', label: isMm ? 'အိမ်ငှားစာချုပ်' : 'Commercial Lease Agreement', value: uploadedLeaseAgreement, inputId: 's23-lease-agreement', hint: I18n.t('lease_contract_label') }
              ].map(document => `
                <div style="border: 1.5px dashed var(--color-outline-variant, #bec9bf); border-radius: 10px; padding: 14px; background: var(--color-surface-container-lowest, #ffffff); text-align: center;">
                  <label style="display: block; text-align: left; font-size: 12.5px; font-weight: 700; color: var(--color-on-surface); margin-bottom: 8px;">
                    ${document.label} <span style="font-weight: 400; color: var(--color-outline);">(${isMm ? 'ရွေးချယ်နိုင်သည်' : 'Optional'})</span>
                  </label>
                  <div onclick="document.getElementById('${document.inputId}').click()" style="cursor: pointer; min-height: 92px; display: flex; flex-direction: column; align-items: center; justify-content: center;">
                    <span style="display: inline-flex; align-items: center; color: var(--color-success, #007A53); margin-bottom: 4px;">${Components.icon('fileText', 20)}</span>
                    <div style="font-weight: 600; color: var(--color-success, #007A53); font-size: 12px; word-break: break-word;">${document.value ? document.value.name : I18n.t('select_file')}</div>
                    <div style="font-size: 10.5px; color: var(--color-outline); margin-top: 2px;">${document.value ? `${document.value.size} • ${isMm ? 'တင်ပြီး' : 'Uploaded'}` : document.hint}</div>
                  </div>
                  <input id="${document.inputId}" type="file" onchange="ScreenS23.handleOptionalFileSelect(event, '${document.key}')" style="display: none;" accept=".pdf,.jpg,.jpeg,.png">
                </div>
              `).join('')}
            </div>

            <!-- Inheritance Notice Info Box -->
            <div style="background: rgba(15, 76, 92, 0.05); border: 1px solid rgba(15, 76, 92, 0.2); border-radius: var(--radius-md, 10px); padding: 14px 18px; margin-bottom: 24px; display: flex; align-items: flex-start; gap: 12px;">
              <div style="color: var(--color-primary); padding-top: 2px;">
                ${Components.icon('info', 18)}
              </div>
              <div style="font-size: 12.5px; color: var(--color-on-surface); line-height: 1.5;">
                <strong>${isMm ? 'အလိုအလျောက် ချိတ်ဆက်မှု အသိပေးချက် -' : 'Inheritance Policy Notice:'}</strong>
                ${isMm
                  ? 'ဆိုင်ခွဲအသစ်အတွက် ပိုင်ရှင်အကောင့် (Owner ID)၊ ဘဏ်ငွေလွှဲပြေစာများနှင့် စာချုပ်လစဉ်ကြေးများကို လက်ရှိ ပင်မဆိုင်စာချုပ်မှ အလိုအလျောက် ချိတ်ဆက်ပေးပါမည်။ သီးသန့် အကောင့်သစ် ဖွင့်ရန် မလိုအပ်ပါ။'
                  : 'Owner profile, billing plan, and bank settlement credentials are auto-inherited from your primary business account. No duplicate billing registration required.'}
              </div>
            </div>

            <!-- Submit Button Strip -->
            <div style="display: flex; justify-content: flex-end; gap: 12px; align-items: center; border-top: 1px solid var(--color-outline-variant, #bec9bf); padding-top: 20px;">
              <button type="button" class="btn btn-secondary" onclick="Router.navigate('/shop/dashboard')">
                ${isMm ? 'မလုပ်တော့ပါ' : 'Cancel'}
              </button>
              <button type="submit" class="btn btn-primary" ${isQuotaFull ? 'disabled' : ''} style="display: inline-flex; align-items: center; gap: 8px; min-width: 190px; justify-content: center;">
                ${Components.icon('send', 16)}
                <span>${isMm ? 'ဆိုင်ခွဲ လျှောက်ထားလွှာ တင်သွင်းမည်' : 'Submit Branch Application'}</span>
              </button>
            </div>

          </form>
        </div>

      </div>
    `;

    App.renderAdminPage('shop', isMm ? 'ဆိုင်ခွဲ အသစ်လျှောက်ထားခြင်း' : 'Add Branch Shop', content);
    if (typeof StateDock !== 'undefined') {
      StateDock.setStates(demoStates);
    }
  }

  return {
    render,
    setSimQuota,
    handleFileSelect,
    handleOptionalFileSelect,
    removeUploadedFile,
    submitApplication,
    resetApplication,
    resetBranches,
    populateDemoBranch,
    demoStates
  };
})();

if (typeof window !== 'undefined') {
  window.ScreenS23 = ScreenS23;
}

/* ============================================================
   EzBookNow Screen S-17 — New Shop Application Screen (Public Form)
   Enterprise 3-Step Wizard with Compact Progress Indicator
   Step 1: Business Info → Step 2: Documents → Step 3: Review & Submit
   ============================================================ */

const ScreenS17 = (() => {
  // Wizard Step State: 1 = Business Info, 2 = Documents, 3 = Review & Submit
  let currentStep = 1;
  let selectedPlan = 'standard';

  // Application & Submission State
  let isSubmitted = false;
  let lastSubmittedApp = null;
  let uploadedFileName = 'yangon_bistro_license.pdf'; // Mandatory business license
  let uploadedTaxCertName = ''; // Optional tax certificate
  let uploadedLeaseName = ''; // Optional commercial lease agreement
  let turnstileVerified = true; // Cloudflare Turnstile bot check

  // Simulation State
  let spamBlockActive = false;
  let isAwaitingEmailVerification = false;
  let generatedOtp = '582914';

  // Status Check Local State
  let queriedApp = null;
  let checkQueryInput = '';

  // In-Memory Form State (preserved across wizard step transitions)
  // Consolidated Shop Name per Basic Design §3.20 (eliminates duplicate EN/MM fields)
  let formData = {
    applicant: 'Ko Aung Myo',
    phone: '09450000000',
    email: 'aungmyo@yangonbistro.com',
    area: 'bahan',
    shopName: 'Yangon Garden Bistro',
    desc: 'Premium Myanmar & Asian Fusion Restaurant with outdoor garden seating, capacity 80 persons.',
    agreement: true
  };

  // Sync active DOM input values into formData cache
  function syncDomToFormData() {
    const nameEl = document.getElementById('app-name');
    const phoneEl = document.getElementById('app-phone');
    const emailEl = document.getElementById('app-email');
    const areaEl = document.getElementById('app-area');
    const shopNameEl = document.getElementById('app-shop-name');
    const descEl = document.getElementById('app-desc');
    const agreeEl = document.getElementById('app-agreement');

    if (nameEl) formData.applicant = nameEl.value.trim();
    if (phoneEl) {
      formData.phone = (typeof Components.getRawPhoneNumber === 'function'
        ? Components.getRawPhoneNumber('app-phone')
        : phoneEl.value.trim()) || phoneEl.value.trim();
    }
    if (emailEl) formData.email = emailEl.value.trim();
    if (areaEl) formData.area = areaEl.value;
    if (shopNameEl) formData.shopName = shopNameEl.value.trim();
    if (descEl) formData.desc = descEl.value.trim();
    if (agreeEl) formData.agreement = agreeEl.checked;
  }

  // --- STEP VALIDATION FUNCTIONS ---
  function validateStep1() {
    syncDomToFormData();
    const lang = I18n.getLang();

    if (!formData.applicant) {
      showToast('error', 'Validation Error', lang === 'mm' ? 'လျှောက်ထားသူအမည် ထည့်သွင်းပါ' : 'Please enter applicant name.');
      document.getElementById('app-name')?.focus();
      return false;
    }

    if (typeof Components.validatePhoneNumber === 'function' && !Components.validatePhoneNumber('app-phone')) {
      showToast('error', 'Validation Error', lang === 'mm'
        ? 'ကျေးဇူးပြု၍ တရားဝင် မြန်မာဖုန်းနံပါတ် ထည့်သွင်းပါ (ဥပမာ - 09450000000)'
        : 'Please enter a valid Myanmar phone number.');
      document.getElementById('app-phone')?.focus();
      return false;
    }

    const emailEl = document.getElementById('app-email');
    if (!formData.email || (emailEl && !emailEl.checkValidity())) {
      showToast('error', 'Validation Error', lang === 'mm' ? 'တရားဝင် အီးမေးလ် ထည့်သွင်းပါ' : 'Please enter a valid contact email.');
      emailEl?.focus();
      return false;
    }

    if (!formData.shopName) {
      showToast('error', 'Validation Error', lang === 'mm' ? 'ဆိုင်အမည် ထည့်သွင်းပါ' : 'Please enter shop name.');
      document.getElementById('app-shop-name')?.focus();
      return false;
    }

    if (!formData.desc) {
      showToast('error', 'Validation Error', lang === 'mm' ? 'ဆိုင်ဖော်ပြချက် ထည့်သွင်းပါ' : 'Please enter shop description.');
      document.getElementById('app-desc')?.focus();
      return false;
    }

    return true;
  }

  function validateStep2() {
    const lang = I18n.getLang();
    if (!uploadedFileName) {
      showToast('error', 'Document Required', lang === 'mm'
        ? 'ကျေးဇူးပြု၍ လုပ်ငန်းလိုင်စင်စာရွက်စာတမ်း တင်ပြပါ'
        : 'Please upload your mandatory Business License file.');
      return false;
    }
    return true;
  }

  function validateStep3() {
    syncDomToFormData();
    const lang = I18n.getLang();

    if (!formData.agreement) {
      showToast('error', 'Agreement Required', lang === 'mm'
        ? 'ဆိုင်စာရင်းတင်သွင်းမှု စည်းမျဉ်းများကို သဘောတူညီရန် လိုအပ်ပါသည်'
        : 'You must agree to the shop listing terms & conditions.');
      return false;
    }

    return true;
  }

  // --- WIZARD NAVIGATION HANDLERS ---
  function nextStep() {
    if (currentStep === 1) {
      if (!validateStep1()) return;
      currentStep = 2;
      render();
      if (typeof StateDock !== 'undefined') StateDock.refresh();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (currentStep === 2) {
      if (!validateStep2()) return;
      currentStep = 3;
      render();
      if (typeof StateDock !== 'undefined') StateDock.refresh();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  function prevStep() {
    syncDomToFormData();
    if (currentStep > 1) {
      currentStep--;
      render();
      if (typeof StateDock !== 'undefined') StateDock.refresh();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  function goToStep(targetStep) {
    if (targetStep === currentStep) return;
    syncDomToFormData();

    if (targetStep < currentStep) {
      // Revisit previous step freely
      currentStep = targetStep;
      render();
      if (typeof StateDock !== 'undefined') StateDock.refresh();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      // Forward jump requires step validation gates
      if (currentStep === 1) {
        if (!validateStep1()) return;
        if (targetStep === 2) {
          currentStep = 2;
          render();
          if (typeof StateDock !== 'undefined') StateDock.refresh();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        } else if (targetStep === 3) {
          if (!validateStep2()) {
            currentStep = 2;
            render();
            if (typeof StateDock !== 'undefined') StateDock.refresh();
            window.scrollTo({ top: 0, behavior: 'smooth' });
            return;
          }
          currentStep = 3;
          render();
          if (typeof StateDock !== 'undefined') StateDock.refresh();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      } else if (currentStep === 2) {
        if (!validateStep2()) return;
        currentStep = 3;
        render();
        if (typeof StateDock !== 'undefined') StateDock.refresh();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
  }

  function selectPlan(planId) {
    selectedPlan = planId;
    render();
    if (typeof StateDock !== 'undefined') StateDock.refresh();
  }

  function toggleTurnstile(checked) {
    turnstileVerified = checked;
  }

  function toggleAgreement(checked) {
    formData.agreement = checked;
  }

  // --- COMPACT SINGLE-ROW PROGRESS INDICATOR RENDERER ---
  function renderProgressIndicator(lang) {
    const steps = [
      { num: 1, key: 'business', title: lang === 'mm' ? 'လုပ်ငန်း အချက်အလက်' : 'Business Info', shortTitle: lang === 'mm' ? 'လုပ်ငန်း' : 'Info', icon: 'briefcase' },
      { num: 2, key: 'documents', title: lang === 'mm' ? 'စာရွက်စာတမ်းများ' : 'Documents', shortTitle: lang === 'mm' ? 'စာရွက်' : 'Docs', icon: 'fileText' },
      { num: 3, key: 'review', title: lang === 'mm' ? 'စိစစ်၍ တင်သွင်းခြင်း' : 'Review & Submit', shortTitle: lang === 'mm' ? 'အတည်ပြု' : 'Submit', icon: 'checkCircle' }
    ];

    return `
      <!-- Streamlined 3-Node Connected Stepper Track -->
      <div style="display:flex; align-items:center; justify-content:space-between; position:relative;" class="s17-stepper-track">
        ${steps.map((step, idx) => {
          const isCompleted = step.num < currentStep;
          const isActive = step.num === currentStep;
          const isUpcoming = step.num > currentStep;

          let circleBg = '#ffffff';
          let circleColor = '#94a3b8';
          let circleBorder = '2px solid #cbd5e1';
          let titleColor = '#64748b';
          let fontWeight = '600';
          let cursorStyle = isCompleted ? 'cursor:pointer;' : (isActive ? 'cursor:default;' : 'cursor:not-allowed;');

          if (isCompleted) {
            circleBg = '#007A53'; // Success green
            circleColor = '#ffffff';
            circleBorder = '2px solid #007A53';
            titleColor = '#007A53';
            fontWeight = '700';
          } else if (isActive) {
            circleBg = 'var(--color-primary, #0B1220)';
            circleColor = '#ffffff';
            circleBorder = '2px solid var(--color-primary, #0B1220)';
            titleColor = 'var(--color-primary, #0B1220)';
            fontWeight = '800';
          }

          const iconOrNum = isCompleted
            ? `<span style="display:inline-flex;align-items:center;justify-content:center;">${Components.icon('check', 13)}</span>`
            : step.num;

          const connectingLine = idx < steps.length - 1 ? `
            <div style="flex:1; height:2px; margin:0 12px; background:${isCompleted ? '#007A53' : '#e2e8f0'}; transition:all 0.3s;" class="s17-stepper-line"></div>
          ` : '';

          return `
            <div style="display:flex; align-items:center; gap:9px; ${cursorStyle}"
                 onclick="${isCompleted ? `ScreenS17.goToStep(${step.num})` : ''}"
                 title="${isCompleted ? 'Click to revisit this step' : ''}">
              <div style="width:30px; height:30px; border-radius:50%; background:${circleBg}; color:${circleColor}; border:${circleBorder}; display:flex; align-items:center; justify-content:center; font-size:12px; font-weight:800; flex-shrink:0; transition:all 0.2s; box-shadow:${isActive ? '0 0 0 3px rgba(11,18,32,0.08)' : 'none'};">
                ${iconOrNum}
              </div>
              <div class="s17-stepper-text" style="display:flex; flex-direction:column;">
                <span style="font-size:9.5px; font-weight:800; text-transform:uppercase; letter-spacing:0.06em; color:${titleColor};">
                  ${lang === 'mm' ? `အဆင့် ${step.num}` : `STEP ${step.num}`}
                </span>
                <span class="s17-desktop-step-label" style="font-size:12.5px; font-weight:${fontWeight}; color:${isActive ? '#0f172a' : (isCompleted ? '#007A53' : '#64748b')}; white-space:nowrap;">
                  ${step.title}
                </span>
                <span class="s17-mobile-step-label" style="font-size:11px; font-weight:${fontWeight}; color:${isActive ? '#0f172a' : (isCompleted ? '#007A53' : '#64748b')}; display:none;">
                  ${step.shortTitle}
                </span>
              </div>
            </div>
            ${connectingLine}
          `;
        }).join('')}
      </div>
    `;
  }

  // --- STEP 1: BUSINESS INFO PANEL (Clean Header & Concise Next Button) ---
  function renderStep1Panel(lang) {
    return `
      <!-- Clean Step Title Header -->
      <div style="border-bottom:1px solid #f1f5f9; padding-bottom:12px; margin-bottom:18px;">
        <h3 style="font-size:17px; font-weight:800; color:#0f172a; margin:0; display:flex; align-items:center; gap:8px;">
          <span style="display:inline-flex;align-items:center;gap:6px;">${Components.icon('store', 16)} ${lang === 'mm' ? 'အဆင့် ၁: လုပ်ငန်းနှင့် ဆက်သွယ်ရန် အချက်အလက်များ' : 'Step 1: Business & Contact Information'}</span>
        </h3>
      </div>

      <!-- Two-Column Grid (Smart Responsive: 2 cols >= 600px, 1 col < 600px) -->
      <div class="s17-two-col-grid">

        <!-- Row 1: Col 1 - Applicant Name -->
        <div class="form-group" style="margin:0;">
          <label class="form-label" style="font-size:13px; font-weight:700; color:#1e293b; display:block; margin-bottom:6px;">
            ${I18n.t('applicant_name')} <span style="color:#ef4444;">*</span>
          </label>
          <input type="text" class="form-input" id="app-name" placeholder="Ko Aung" required maxlength="100" value="${formData.applicant}"
                 style="font-size:14px; height:44px; border-radius:10px;">
        </div>

        <!-- Row 1: Col 2 - Contact Phone -->
        <div class="form-group" style="margin:0;">
          <label class="form-label" style="font-size:13px; font-weight:700; color:#1e293b; display:block; margin-bottom:6px;">
            ${I18n.t('contact_phone')} <span style="color:#ef4444;">*</span>
          </label>
          ${Components.phoneInput({ id: 'app-phone', value: formData.phone, required: true, hideHint: true })}
        </div>

        <!-- Row 2: Col 1 - Contact Email -->
        <div class="form-group" style="margin:0;">
          <label class="form-label" style="font-size:13px; font-weight:700; color:#1e293b; display:block; margin-bottom:6px;">
            ${I18n.t('contact_email')} <span style="color:#ef4444;">*</span>
          </label>
          <input type="email" class="form-input" id="app-email" placeholder="owner@restaurant.com" required value="${formData.email}"
                 style="font-size:14px; height:44px; border-radius:10px;">
        </div>

        <!-- Row 2: Col 2 - Location / Area -->
        <div class="form-group" style="margin:0;">
          <label class="form-label" style="font-size:13px; font-weight:700; color:#1e293b; display:block; margin-bottom:6px;">
            ${I18n.t('shop_location')} <span style="color:#ef4444;">*</span>
          </label>
          ${Components.customSelect({
            id: 'app-area',
            value: formData.area,
            options: MockData.areas.map(a => ({ value: a.code, label: lang === 'mm' ? a.name_mm : a.name })),
            fullWidth: true,
            style: 'width:100%; display:block;',
            triggerStyle: 'height:44px; font-size:14px; border-radius:var(--radius-full); width:100%;'
          })}
        </div>

        <!-- Row 3: Full-Width (Spans 2 Columns) - Unified Shop Name (Basic Design §3.20) -->
        <div class="form-group s17-col-span-2" style="margin:0;">
          <label class="form-label" style="font-size:13px; font-weight:700; color:#1e293b; display:block; margin-bottom:6px;">
            ${lang === 'mm' ? 'ဆိုင်အမည်' : 'Shop Name'} <span style="color:#ef4444;">*</span>
          </label>
          <input type="text" class="form-input" id="app-shop-name"
                 placeholder="Yangon Garden Bistro"
                 required maxlength="400" value="${formData.shopName}"
                 style="font-size:14px; height:44px; border-radius:10px;">
        </div>

        <!-- Row 4: Full-Width (Spans 2 Columns) - Business Description / Concept Details -->
        <div class="form-group s17-col-span-2" style="margin:0;">
          <label class="form-label" style="font-size:13px; font-weight:700; color:#1e293b; display:block; margin-bottom:6px;">
            ${I18n.t('shop_desc')} <span style="color:#ef4444;">*</span>
          </label>
          <textarea class="form-textarea" id="app-desc" placeholder="Provide shop details, kitchen genre, seating capacity, etc..." required maxlength="2000"
                    style="height:100px; font-size:13.5px; border-radius:10px;">${formData.desc}</textarea>
        </div>

      </div>

      <!-- Concise Forward Action Button -->
      <div style="display:flex; justify-content:flex-end; align-items:center; pt:14px; border-top:1px solid #f1f5f9; margin-top:16px;">
        <button type="button" class="btn btn-primary" onclick="ScreenS17.nextStep()"
                style="height:44px; font-size:14px; font-weight:700; padding:0 22px; border-radius:10px; display:inline-flex; align-items:center; gap:6px; box-shadow:0 4px 14px rgba(11,18,32,0.18);">
          <span>${lang === 'mm' ? 'နောက်သို့' : 'Next'}</span>
          ${Components.icon('arrowRight', 16)}
        </button>
      </div>
    `;
  }

  // --- STEP 2: DOCUMENTS UPLOAD PANEL (Clean Header & Concise Buttons) ---
  function renderStep2Panel(lang) {
    const fileLabel = uploadedFileName ?
      `<span style="display:inline-flex;align-items:center;gap:4px;">${Components.icon('fileText', 14)} ${uploadedFileName} (${lang === 'mm' ? 'တင်ပြီး' : 'Uploaded'})</span>` :
      (lang === 'mm' ? 'လုပ်ငန်းလိုင်စင် တင်ပြရန် နှိပ်ပါ (PDF/JPG/PNG max 10MB)' : 'Click to upload business license file (PDF/JPG/PNG max 10MB)');

    return `
      <!-- Clean Step Title Header -->
      <div style="border-bottom:1px solid #f1f5f9; padding-bottom:12px; margin-bottom:18px;">
        <h3 style="font-size:17px; font-weight:800; color:#0f172a; margin:0; display:flex; align-items:center; gap:8px;">
          <span style="display:inline-flex;align-items:center;gap:6px;">${Components.icon('fileText', 16)} ${lang === 'mm' ? 'အဆင့် ၂: တရားဝင် စာရွက်စာတမ်းများ တင်ပြခြင်း' : 'Step 2: Verification Documents'}</span>
        </h3>
      </div>

      <div id="file-error-alert" style="display:none; font-size:12.5px; border-radius:10px; padding:12px 16px; margin-bottom:18px; align-items:center; gap:10px; line-height:1.4; background:#fef2f2; border:1px solid #fca5a5; color:#991b1b;"></div>

      <!-- File Upload License (Required) -->
      <div class="form-group" style="margin-bottom:20px;">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
          <label class="form-label" style="font-size:13px; font-weight:700; color:#1e293b; margin:0;">
            ${I18n.t('business_license')} <span style="color:#ef4444;">* (${lang === 'mm' ? 'မဖြစ်မနေ လိုအပ်သည်' : 'Mandatory'})</span>
          </label>
          ${uploadedFileName ? `<span class="badge badge--success" style="font-size:11px; display:inline-flex; align-items:center; gap:4px;">${Components.icon('check', 10)} ${lang === 'mm' ? 'စာရွက်စာတမ်း ပူးတွဲပြီး' : 'Document Attached'}</span>` : ''}
        </div>

        <div class="file-upload" onclick="document.getElementById('license-file').click()"
             style="border: 2px dashed ${uploadedFileName ? '#007A53' : '#cbd5e1'}; background: ${uploadedFileName ? '#f0fdf4' : '#f8fafc'}; cursor:pointer; padding:20px; text-align:center; border-radius:12px; transition:all 0.2s;">
          <span style="display:inline-flex;align-items:center;color:${uploadedFileName ? '#007A53' : 'var(--color-primary, #0B1220)'};margin-bottom:6px;">
            ${Components.icon(uploadedFileName ? 'checkCircle' : 'upload', 32)}
          </span>
          <div style="font-weight:700; color:${uploadedFileName ? '#007A53' : '#0B1220'}; font-size:13.5px;">${fileLabel}</div>
          <div style="font-size:11.5px; color:#64748b; margin-top:3px;">${I18n.t('license_hint')} (PDF, JPG, PNG, WebP max 10MB)</div>
          <input type="file" id="license-file" class="hidden" accept="application/pdf,image/*" style="display:none;" onchange="ScreenS17.handleFileChange(event)">
        </div>
      </div>

      <!-- Optional Documents: Tax Certificate & Lease Agreement (Two-Column Grid) -->
      <div class="s17-two-col-grid" style="margin-bottom:24px;">
        <!-- Tax Certificate (Optional) -->
        <div class="form-group" style="margin:0;">
          <label class="form-label" style="font-size:12.5px; font-weight:700; color:#1e293b; display:block; margin-bottom:6px;">
            Tax Certificate <span style="font-size:11px; color:#64748b; font-weight:400;">(${lang === 'mm' ? 'ရွေးချယ်ရန်' : 'Optional'})</span>
          </label>
          <div class="file-upload" onclick="document.getElementById('tax-cert-file').click()"
               style="border: 1.5px dashed ${uploadedTaxCertName ? '#007A53' : '#cbd5e1'}; background: ${uploadedTaxCertName ? '#f0fdf4' : '#ffffff'}; cursor:pointer; padding:14px; text-align:center; border-radius:10px; transition:all 0.2s;">
            <span style="display:inline-flex;align-items:center;color:#007A53;margin-bottom:4px;">${Components.icon('fileText', 20)}</span>
            <div style="font-weight:600; color:#007A53; font-size:12px; word-break:break-all;">${uploadedTaxCertName || I18n.t('select_file')}</div>
            <div style="font-size:10.5px; color:#64748b; margin-top:2px;">${I18n.t('tax_cert_label')}</div>
            <input type="file" id="tax-cert-file" class="hidden" accept="application/pdf,image/*" style="display:none;" onchange="ScreenS17.handleTaxCertChange(event)">
          </div>
        </div>

        <!-- Lease Agreement (Optional) -->
        <div class="form-group" style="margin:0;">
          <label class="form-label" style="font-size:12.5px; font-weight:700; color:#1e293b; display:block; margin-bottom:6px;">
            Commercial Lease Agreement <span style="font-size:11px; color:#64748b; font-weight:400;">(${lang === 'mm' ? 'ရွေးချယ်ရန်' : 'Optional'})</span>
          </label>
          <div class="file-upload" onclick="document.getElementById('lease-file').click()"
               style="border: 1.5px dashed ${uploadedLeaseName ? '#007A53' : '#cbd5e1'}; background: ${uploadedLeaseName ? '#f0fdf4' : '#ffffff'}; cursor:pointer; padding:14px; text-align:center; border-radius:10px; transition:all 0.2s;">
            <span style="display:inline-flex;align-items:center;color:#007A53;margin-bottom:4px;">${Components.icon('fileText', 20)}</span>
            <div style="font-weight:600; color:#007A53; font-size:12px; word-break:break-all;">${uploadedLeaseName || I18n.t('select_file')}</div>
            <div style="font-size:10.5px; color:#64748b; margin-top:2px;">${I18n.t('lease_contract_label')}</div>
            <input type="file" id="lease-file" class="hidden" accept="application/pdf,image/*" style="display:none;" onchange="ScreenS17.handleLeaseChange(event)">
          </div>
        </div>
      </div>

      <!-- Concise Navigation Buttons -->
      <div style="display:flex; justify-content:space-between; align-items:center; pt:14px; border-top:1px solid #f1f5f9; flex-wrap:wrap; gap:10px; margin-top:16px;">
        <button type="button" class="btn btn-outline" onclick="ScreenS17.prevStep()"
                style="height:44px; font-size:13.5px; font-weight:700; padding:0 18px; border:1px solid #cbd5e1; border-radius:10px; display:inline-flex; align-items:center; gap:6px;">
          ${Components.icon('arrowLeft', 16)}
          <span>${lang === 'mm' ? 'ရှေ့သို့' : 'Back'}</span>
        </button>

        <button type="button" class="btn btn-primary" onclick="ScreenS17.nextStep()"
                style="height:44px; font-size:14px; font-weight:700; padding:0 22px; border-radius:10px; display:inline-flex; align-items:center; gap:6px; box-shadow:0 4px 14px rgba(11,18,32,0.18);">
          <span>${lang === 'mm' ? 'နောက်သို့' : 'Next'}</span>
          ${Components.icon('arrowRight', 16)}
        </button>
      </div>
    `;
  }

  // --- STEP 3: REVIEW, PLAN SELECTION & SUBMIT PANEL (Clean Header & Concise Buttons) ---
  function renderStep3Panel(lang) {
    const areaObj = MockData.areas.find(a => a.code === formData.area);
    const areaName = areaObj ? (lang === 'mm' ? areaObj.name_mm : areaObj.name) : formData.area;

    const plans = [
      {
        id: 'starter',
        name: 'Starter Plan',
        nameMm: 'စတင်အသုံးပြုသူ အစီအစဉ်',
        price: '$29',
        period: lang === 'mm' ? '/လ' : '/month',
        branches: lang === 'mm' ? '၁ ဆိုင်' : '1 Branch',
        badge: null,
        desc: lang === 'mm' ? 'အွန်လိုင်း ဘွတ်ကင်နှင့် စာရင်းဇယား' : 'Online reservations & basic analytics'
      },
      {
        id: 'standard',
        name: 'Standard Plan',
        nameMm: 'စံသတ်မှတ် အစီအစဉ်',
        price: '$59',
        period: lang === 'mm' ? '/လ' : '/month',
        branches: lang === 'mm' ? '၃ ဆိုင်အထိ' : 'Up to 3 Branches',
        badge: lang === 'mm' ? 'လူကြိုက်အများဆုံး' : 'Recommended',
        desc: lang === 'mm' ? 'SMS အသိပေးချက်၊ စားပွဲမြေပုံ' : 'SMS auto-reply, table map & priority'
      },
      {
        id: 'enterprise',
        name: 'Enterprise Plan',
        nameMm: 'စီးပွားရေးလုပ်ငန်းကြီး အစီအစဉ်',
        price: '$129',
        period: lang === 'mm' ? '/လ' : '/month',
        branches: lang === 'mm' ? 'အကန့်အသတ်မရှိ' : 'Unlimited Branches',
        badge: null,
        desc: lang === 'mm' ? 'POS API နှင့် သီးသန့် မန်နေဂျာ' : 'POS API integration & 24/7 dedicated manager'
      }
    ];

    return `
      <form id="s17-application-form" onsubmit="ScreenS17.submitApplication(event)" style="margin:0;">

        <!-- Clean Step Title Header -->
        <div style="border-bottom:1px solid #f1f5f9; padding-bottom:12px; margin-bottom:18px;">
          <h3 style="font-size:17px; font-weight:800; color:#0f172a; margin:0; display:flex; align-items:center; gap:8px;">
            <span style="display:inline-flex;align-items:center;gap:6px;">${Components.icon('checkCircle', 16)} ${lang === 'mm' ? 'အဆင့် ၃: အချက်အလက် စိစစ်ခြင်းနှင့် တင်သွင်းခြင်း' : 'Step 3: Review & Submit Application'}</span>
          </h3>
        </div>

        <div id="file-error-alert" style="display:none; font-size:12.5px; border-radius:10px; padding:12px 16px; margin-bottom:18px; align-items:center; gap:10px; line-height:1.4; background:#fef2f2; border:1px solid #fca5a5; color:#991b1b;"></div>

        <!-- 1. SUMMARY REVIEW CARD (Two-Column Layout) -->
        <div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:14px; padding:18px; margin-bottom:24px;">
          <!-- Business Info Summary Header -->
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px; border-bottom:1px dashed #cbd5e1; padding-bottom:8px;">
            <div style="font-size:13px; font-weight:800; color:#0f172a; display:flex; align-items:center; gap:6px;">
              ${Components.icon('store', 14)}
              <span>${lang === 'mm' ? 'လုပ်ငန်း အချက်အလက် အနှစ်ချုပ်' : 'Business Information Summary'}</span>
            </div>
            <button type="button" class="btn btn-ghost btn-sm" onclick="ScreenS17.goToStep(1)"
                    style="font-size:11.5px; font-weight:700; color:var(--color-primary, #0B1220); border:1px solid #cbd5e1; padding:2px 10px; border-radius:6px; background:white;">
              <span style="display:inline-flex;align-items:center;gap:4px;">${Components.icon('edit2', 12)} ${lang === 'mm' ? 'ပြင်ဆင်မည်' : 'Edit'}</span>
            </button>
          </div>

          <div class="s17-two-col-grid" style="font-size:12.5px; margin-bottom:14px; gap:10px;">
            <div><span style="color:#64748b;">${lang === 'mm' ? 'လျှောက်ထားသူ:' : 'Applicant:'}</span> <strong style="color:#0f172a;">${formData.applicant}</strong></div>
            <div><span style="color:#64748b;">${lang === 'mm' ? 'ဖုန်းနံပါတ်:' : 'Phone:'}</span> <strong style="color:#0f172a;">${formData.phone}</strong></div>
            <div><span style="color:#64748b;">${lang === 'mm' ? 'အီးမေးလ်:' : 'Email:'}</span> <strong style="color:#0f172a;">${formData.email}</strong></div>
            <div><span style="color:#64748b;">${lang === 'mm' ? 'မြို့နယ်/ဒေသ:' : 'Location/Area:'}</span> <strong style="color:#0f172a;">${areaName}</strong></div>
            <div class="s17-col-span-2"><span style="color:#64748b;">${lang === 'mm' ? 'ဆိုင်အမည်:' : 'Shop Name:'}</span> <strong style="color:#0f172a;">${formData.shopName}</strong></div>
          </div>
          <div style="font-size:12.5px; line-height:1.5; color:#334155; background:white; padding:10px 12px; border-radius:8px; border:1px solid #e2e8f0;">
            <span style="color:#64748b; font-weight:600;">${lang === 'mm' ? 'ဆိုင်ဖော်ပြချက်:' : 'Concept / Description:'}</span> ${formData.desc}
          </div>

          <!-- Documents Summary Header -->
          <div style="display:flex; justify-content:space-between; align-items:center; margin:16px 0 10px 0; border-bottom:1px dashed #cbd5e1; padding-bottom:8px;">
            <div style="font-size:13px; font-weight:800; color:#0f172a; display:flex; align-items:center; gap:6px;">
              ${Components.icon('fileText', 14)}
              <span>${lang === 'mm' ? 'ပူးတွဲထားသော စာရွက်စာတမ်းများ' : 'Attached Documents'}</span>
            </div>
            <button type="button" class="btn btn-ghost btn-sm" onclick="ScreenS17.goToStep(2)"
                    style="font-size:11.5px; font-weight:700; color:var(--color-primary, #0B1220); border:1px solid #cbd5e1; padding:2px 10px; border-radius:6px; background:white;">
              <span style="display:inline-flex;align-items:center;gap:4px;">${Components.icon('edit2', 12)} ${lang === 'mm' ? 'ပြင်ဆင်မည်' : 'Edit'}</span>
            </button>
          </div>

          <div style="display:flex; flex-direction:column; gap:6px; font-size:12px;">
            <div style="display:flex; align-items:center; gap:6px; color:#007A53; font-weight:600;">
              ${Components.icon('checkCircle', 14)}
              <span>${lang === 'mm' ? 'လုပ်ငန်းလိုင်စင် (မဖြစ်မနေ):' : 'Business License (Mandatory):'} <strong>${uploadedFileName}</strong></span>
            </div>
            <div style="display:flex; align-items:center; gap:6px; color:${uploadedTaxCertName ? '#007A53' : '#64748b'};">
              ${Components.icon(uploadedTaxCertName ? 'checkCircle' : 'info', 14)}
              <span>${lang === 'mm' ? 'အခွန်သက်သေခံလက်မှတ်:' : 'Tax Certificate:'} <strong>${uploadedTaxCertName || (lang === 'mm' ? 'တင်သွင်းမထားပါ (ရွေးချယ်ရန်)' : 'Not attached (Optional)')}</strong></span>
            </div>
            <div style="display:flex; align-items:center; gap:6px; color:${uploadedLeaseName ? '#007A53' : '#64748b'};">
              ${Components.icon(uploadedLeaseName ? 'checkCircle' : 'info', 14)}
              <span>${lang === 'mm' ? 'ဆိုင်ခန်း ငှားရမ်းစာချုပ်:' : 'Commercial Lease Agreement:'} <strong>${uploadedLeaseName || (lang === 'mm' ? 'တင်သွင်းမထားပါ (ရွေးချယ်ရန်)' : 'Not attached (Optional)')}</strong></span>
            </div>
          </div>
        </div>

        <!-- 2. SUBSCRIPTION PLAN SELECTION (Compact Design) -->
        <div style="margin-bottom:20px;">
          <div style="font-size:13.5px; font-weight:800; color:#0f172a; margin-bottom:10px; display:flex; align-items:center; gap:6px;">
            ${Components.icon('creditCard', 14)}
            <span>${lang === 'mm' ? 'စာရင်းသွင်းမည့် အစီအစဉ် ရွေးချယ်ပါ' : 'Select Subscription Plan'} <span style="color:#ef4444;">*</span></span>
          </div>

          <div style="display:grid; grid-template-columns:repeat(3, 1fr); gap:10px;" class="form-row-responsive">
            ${plans.map(p => {
              const isSelected = selectedPlan === p.id;
              return `
                <div onclick="ScreenS17.selectPlan('${p.id}')"
                     style="border:1.5px solid ${isSelected ? 'var(--color-primary, #0B1220)' : '#e2e8f0'}; background:${isSelected ? 'rgba(11,18,32,0.03)' : 'white'}; border-radius:10px; padding:12px; cursor:pointer; position:relative; transition:all 0.2s; display:flex; flex-direction:column; justify-content:space-between; box-shadow:${isSelected ? '0 2px 10px rgba(11,18,32,0.08)' : 'none'};">
                  ${p.badge ? `
                    <div style="position:absolute; top:-9px; right:10px; background:#FFB547; color:#0B1220; font-size:9.5px; font-weight:800; padding:1px 7px; border-radius:8px; box-shadow:0 2px 4px rgba(0,0,0,0.1);">
                      ${p.badge}
                    </div>
                  ` : ''}
                  <div>
                    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">
                      <span style="font-size:12.5px; font-weight:800; color:#0f172a;">${lang === 'mm' ? p.nameMm : p.name}</span>
                      <div style="width:14px; height:14px; border-radius:50%; border:2px solid ${isSelected ? 'var(--color-primary, #0B1220)' : '#cbd5e1'}; background:${isSelected ? 'var(--color-primary, #0B1220)' : 'white'}; display:flex; align-items:center; justify-content:center; flex-shrink:0;">
                        ${isSelected ? `<span style="width:5px; height:5px; border-radius:50%; background:white;"></span>` : ''}
                      </div>
                    </div>
                    <div style="display:flex; align-items:baseline; gap:4px; margin-bottom:4px;">
                      <span style="font-size:17px; font-weight:900; color:#0f172a;">${p.price}</span>
                      <span style="font-size:11px; color:#64748b;">${p.period}</span>
                    </div>
                    <div style="font-size:10.5px; font-weight:700; color:#007A53; margin-bottom:4px;">
                      ${Components.icon('store', 11)} ${p.branches}
                    </div>
                    <div style="font-size:10.5px; color:#64748b; line-height:1.3;">
                      ${p.desc}
                    </div>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>

        <div class="form-group" style="margin-bottom:24px;">
          <label style="display:flex; align-items:center; gap:10px; cursor:pointer;">
            <input type="checkbox" id="app-agreement" ${formData.agreement ? 'checked' : ''} style="width:18px; height:18px; cursor:pointer;" onchange="ScreenS17.toggleAgreement(this.checked)">
            <span style="font-size:13px; font-weight:600; color:#334155; line-height:1.4;">${I18n.t('agree_listing_terms')}</span>
          </label>
        </div>

        <!-- Navigation & Final Submit Buttons -->
        <div style="display:flex; justify-content:space-between; align-items:center; pt:16px; border-top:1px solid #f1f5f9; flex-wrap:wrap; gap:10px;">
          <button type="button" class="btn btn-outline" onclick="ScreenS17.prevStep()"
                  style="height:44px; font-size:13.5px; font-weight:700; padding:0 18px; border:1px solid #cbd5e1; border-radius:10px; display:inline-flex; align-items:center; gap:6px;">
            ${Components.icon('arrowLeft', 16)}
            <span>${lang === 'mm' ? 'ရှေ့သို့' : 'Back'}</span>
          </button>

          <button type="submit" class="btn btn-primary" id="app-submit-btn"
                  style="height:46px; font-size:14.5px; font-weight:800; padding:0 28px; border-radius:10px; display:inline-flex; align-items:center; gap:8px; box-shadow:0 4px 14px rgba(11,18,32,0.2);">
            <span>${I18n.t('submit_application')}</span>
            ${Components.icon('send', 16)}
          </button>
        </div>
      </form>
    `;
  }

  // --- MAIN RENDER FUNCTION ---
  function render() {
    const lang = I18n.getLang();
    let mainContentHtml = '';

    // If application was submitted and email verified, show Success Receipt View
    if (isSubmitted && lastSubmittedApp) {
      mainContentHtml = `
        <div class="card flex flex-col items-center justify-center text-center p-8 max-width-narrow"
             style="margin: 0 auto; max-width: 620px; font-family:'Inter', sans-serif; border-radius:18px; border:1px solid #e2e8f0; box-shadow:0 10px 30px rgba(0,0,0,0.06); background:white;">

          <div style="width: 72px; height: 72px; border-radius: 50%; background: #dcfce7; color: #15803d; display: flex; align-items: center; justify-content: center; margin-bottom: 18px; box-shadow: 0 4px 12px rgba(16, 185, 129, 0.2);">
            ${Components.icon('check', 36)}
          </div>

          <h2 style="font-size:22px; font-weight:800; color:#0f172a; margin:0 0 6px 0;">
            ${I18n.t('application_submitted')}
          </h2>

          <div style="font-size:12px; color:#15803d; background:#dcfce7; padding:4px 12px; border-radius:12px; font-weight:700; display:inline-flex; align-items:center; gap:6px; margin-bottom:12px;">
            <span style="display:inline-flex;align-items:center;gap:4px;">${Components.icon('checkCircle', 14)} Email Address Verified</span> (${lastSubmittedApp.email})
          </div>

          <p style="font-size:13px; color:#64748b; margin:0 0 20px 0; line-height:1.5;">
            ${lang === 'mm'
              ? 'စနစ်စီမံခန့်ခွဲသူများမှ သင်၏လုပ်ငန်းလိုင်စင်နှင့် အချက်အလက်များကို စိစစ်လျက်ရှိသည်။ ရုံးဖွင့်ရက် (၃) ရက်အတွင်း ဆက်သွယ်ပေးပါမည်။ စိစစ်အတည်ပြုပြီးပါက Portal ဝင်ရန် စကားဝှက်သတ်မှတ်လင့်ခ်ကို အီးမေးလ်ထံ ပေးပို့ပါမည်။'
              : 'Our operators are reviewing your business license and application. We will contact you within 3 business days. You will receive a password setup email once approved.'}
          </p>

          <!-- Application Reference Code Box (Recommendation #2) -->
          <div style="background:#f8fafc; border:1.5px solid #cbd5e1; border-radius:12px; padding:16px; width:100%; margin-bottom:20px; text-align:left;">
            <div style="font-size:11px; color:#64748b; font-weight:700; text-transform:uppercase; letter-spacing:0.06em; margin-bottom:4px;">
              ${I18n.t('app_ref_code')}
            </div>
            <div style="display:flex; justify-content:space-between; align-items:center;">
              <code style="font-size:18px; font-weight:800; color:#0f172a; font-family:monospace; letter-spacing:0.1em;">
                ${lastSubmittedApp.refCode}
              </code>
              <button class="btn btn-ghost btn-sm" style="font-size:12px; font-weight:700; border:1px solid #cbd5e1;" onclick="ScreenS17.copyRefCode('${lastSubmittedApp.refCode}')">
                <span style="display:inline-flex;align-items:center;gap:4px;">${Components.icon('clipboard', 14)} Copy Code</span>
              </button>
            </div>

            <div style="margin-top:12px; font-size:12px; color:#166534; background:#dcfce7; padding:8px 12px; border-radius:8px; font-weight:600; display:flex; justify-content:space-between; align-items:center;">
              <span style="display:flex; align-items:center; gap:6px;">
                <span style="display:inline-flex;align-items:center;gap:4px;">${Components.icon('mail', 14)} ${lang === 'mm' ? 'အလိုအလျောက် အတည်ပြု အီးမေးလ် ပေးပို့ပြီးပါပြီ (Resend API)' : 'Auto-reply confirmation sent via Resend API (EXT-04)'}</span>
              </span>
              <button class="btn btn-ghost btn-sm" style="font-size:11px; font-weight:700; background:white; color:#15803d; border:1px solid #bbf7d0;" onclick="ScreenS17.openEmailInboxModal()">
                <span style="display:inline-flex;align-items:center;gap:4px;">${Components.icon('mail', 14)} View Inbox Preview</span>
              </button>
            </div>
          </div>

          <div style="display:flex; gap:10px; flex-wrap:wrap; justify-content:center; width:100%;">
            <button class="btn btn-secondary btn-sm" style="font-size:12.5px; font-weight:700; border-radius:8px;" onclick="ScreenS17.autoTestStatusLookup('${lastSubmittedApp.refCode}')">
              <span style="display:inline-flex;align-items:center;gap:4px;">${Components.icon('search', 14)} Test Status Lookup Now</span>
            </button>
            <button class="btn btn-outline btn-sm" style="font-size:12.5px; font-weight:700;" onclick="ScreenS17.downloadReceipt()">
              <span style="display:inline-flex;align-items:center;gap:4px;">${Components.icon('download', 14)} Download Receipt (.txt)</span>
            </button>
            <button class="btn btn-primary btn-sm" style="font-size:12.5px; font-weight:700; border-radius:8px;" onclick="ScreenS17.resetFormState()">
              ${lang === 'mm' ? 'လျှောက်လွှာအသစ် ထပ်တင်မည်' : 'Submit Another Application'}
            </button>
          </div>

        </div>
      `;
    } else {
      // 3-Step Wizard Layout
      const progressHtml = renderProgressIndicator(lang);
      let stepContentHtml = '';

      if (currentStep === 1) {
        stepContentHtml = renderStep1Panel(lang);
      } else if (currentStep === 2) {
        stepContentHtml = renderStep2Panel(lang);
      } else {
        stepContentHtml = renderStep3Panel(lang);
      }

      mainContentHtml = `
        <style>
          .s17-wizard-card {
            max-width: 780px;
            margin: 0 auto;
            font-family: 'Inter', sans-serif;
            border-radius: 18px;
            border: 1px solid #e2e8f0;
            box-shadow: 0 8px 24px rgba(0,0,0,0.04);
            background: white;
            overflow: hidden;
          }
          .s17-stepper-header {
            padding: 14px 24px;
            border-bottom: 1px solid #f1f5f9;
            background: #fafafa;
          }
          .s17-step-body {
            padding: 24px 28px;
          }
          .s17-two-col-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 18px;
            margin-bottom: 18px;
          }
          .s17-col-span-2 {
            grid-column: 1 / -1;
          }
          @media (max-width: 768px) {
            .s17-wizard-card {
              border: none !important;
              box-shadow: none !important;
              border-radius: 0 !important;
              background: transparent !important;
            }
            .s17-stepper-header {
              padding: 12px 0 !important;
              background: transparent !important;
              border-bottom: 1px solid #e2e8f0 !important;
            }
            .s17-step-body {
              padding: 18px 0 !important;
            }
          }
          @media (max-width: 600px) {
            .s17-step-body {
              padding: 16px 0 !important;
            }
            .s17-stepper-header {
              padding: 10px 0 !important;
            }
            .s17-two-col-grid {
              grid-template-columns: 1fr !important;
              gap: 14px !important;
            }
          }
          @media (max-width: 640px) {
            .s17-desktop-step-label { display: none !important; }
            .s17-mobile-step-label { display: block !important; }
            .s17-stepper-line { margin: 0 6px !important; }
          }
        </style>
        <div class="card s17-wizard-card">
          <div class="s17-stepper-header">
            ${progressHtml}
          </div>
          <div class="s17-step-body">
            ${stepContentHtml}
          </div>
        </div>
      `;
    }

    // Checker Status Result HTML
    let appStatusResultHtml = '';
    if (checkQueryInput) {
      if (queriedApp) {
        const commentHtml = queriedApp.status === 'rejected' ? `
          <div style="margin-top:12px; padding:12px; background:#fef2f2; border:1px solid #fca5a5; border-radius:8px; font-size:12.5px; color:#991b1b; line-height:1.4;">
            <strong><span style="display:inline-flex;align-items:center;gap:4px;">${Components.icon('alertTriangle', 14)} ${lang === 'mm' ? 'စနစ်စီမံခန့်ခွဲသူ မှတ်ချက်:' : 'Admin Reviewer Note:'}</span></strong><br>
            ${queriedApp.returnComment || (lang === 'mm' ? 'လုပ်ငန်းလိုင်စင်စာရွက်မှာ မှုန်ဝါးနေသဖြင့် ဖတ်၍မရပါ။ ကျေးဇူးပြု၍ ပုံရိပ်ကြည်လင်သော ဖိုင်ကို ပြန်တင်ပေးပါ။' : 'Business license image is blurry. Please upload a clear document.')}
          </div>
        ` : '';

        // Approved Password Setup Link Notice
        const approvedPasswordSetupHtml = queriedApp.status === 'active' ? `
          <div style="margin-top:14px; background:#f0fdf4; border:1.5px solid #86efac; padding:14px; border-radius:10px;">
            <div style="font-size:13px; font-weight:800; color:#166534; display:flex; align-items:center; gap:8px;">
              <span style="display:inline-flex;align-items:center;gap:4px;"><span class="badge-dot" style="background:#16a34a;display:inline-block;"></span> ${lang === 'mm' ? 'ဆိုင်လျှောက်ထားမှု အတည်ပြုပြီးပါပြီ! စကားဝှက်သတ်မှတ်ရန် အီးမေးလ် ပေးပို့ပြီးပါပြီ' : 'Application Approved! Password Setup Email Sent'}</span>
            </div>
            <p style="font-size:12px; color:#15803d; margin:4px 0 10px 0; line-height:1.4;">
              ${lang === 'mm' ? `စနစ်စီမံခန့်ခွဲသူမှ ဤဆိုင်ကို အတည်ပြုပေးလိုက်ပါပြီ။ စကားဝှက်သတ်မှတ်ရန် လင့်ခ်ကို <strong>${queriedApp.email}</strong> ထံသို့ ပေးပို့ထားပါသည်။` : `System administrator approved this shop! A password setup URL was emailed to <strong>${queriedApp.email}</strong>.`}
            </p>
            <button class="btn btn-primary btn-sm" style="font-size:12px; font-weight:700; border-radius:8px; background:#10b981; border-color:#10b981;" onclick="Router.navigate('/shop/login')">
              <span style="display:inline-flex;align-items:center;gap:4px;">${Components.icon('key', 14)} ${lang === 'mm' ? 'စကားဝှက်သတ်မှတ်၍ Portal သို့ ဝင်မည် →' : 'Open Password Setup & Log in to Portal →'}</span>
            </button>
          </div>
        ` : '';

        appStatusResultHtml = `
          <div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:14px; padding:18px; margin-top:16px; font-size:13px; line-height:1.6;">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
              <div>
                <strong style="font-size:15px; color:#0f172a;">${queriedApp.shopName}</strong>
                <span style="font-size:11px; color:#64748b; margin-left:8px; font-family:monospace;">(${queriedApp.refCode || 'APP-20260721-7A8B'})</span>
              </div>
              ${queriedApp.status === 'unverified_email'
                ? `<span class="badge badge--warning"><span class="badge-dot"></span> ${lang === 'mm' ? 'အီးမေးလ် အတည်ပြုရန် လိုအပ်သည်' : 'Email Verification Required'}</span>`
                : Components.statusBadge(queriedApp.status)}
            </div>
            <div><span style="display:inline-flex;align-items:center;gap:4px;">${Components.icon('user', 14)} ${lang === 'mm' ? 'လျှောက်ထားသူ' : 'Applicant'}</span>: <strong>${queriedApp.applicant}</strong></div>
            <div><span style="display:inline-flex;align-items:center;gap:4px;">${Components.icon('mail', 14)} Email:</span> <strong>${queriedApp.email}</strong> ${queriedApp.emailVerified ? `<span class="badge badge--success" style="display:inline-flex;align-items:center;gap:3px;">${Components.icon('check', 10)} ${lang === 'mm' ? 'အတည်ပြုပြီး' : 'Verified'}</span>` : `<span class="badge badge--warning" style="display:inline-flex;align-items:center;gap:3px;">${Components.icon('clock', 10)} ${lang === 'mm' ? 'OTP စောင့်ဆိုင်းဆဲ' : 'Pending OTP'}</span>`}</div>
            <div><span style="display:inline-flex;align-items:center;gap:4px;">${Components.icon('phone', 14)} ${lang === 'mm' ? 'ဖုန်းနံပါတ်' : 'Phone'}</span>: <strong style="color:#0f172a; font-weight:800;">${queriedApp.phone}</strong></div>
            <div><span style="display:inline-flex;align-items:center;gap:4px;">${Components.icon('calendar', 14)} ${lang === 'mm' ? 'လျှောက်ထားသည့်နေ့' : 'Submitted'}</span>: <strong>${queriedApp.submittedAt ? queriedApp.submittedAt.split('T')[0] : '2026-07-21'}</strong></div>

            ${approvedPasswordSetupHtml}
            ${commentHtml}
          </div>
        `;
      } else {
        appStatusResultHtml = `
          <div style="padding:14px; background:#f8fafc; border:1px solid #e2e8f0; color:#64748b; text-align:center; font-size:13px; border-radius:10px; margin-top:16px;">
            <span style="display:inline-flex;align-items:center;gap:4px;">${Components.icon('alertCircle', 14)} ${I18n.t('app_not_found')}</span> (No application matches code, email, or phone: "${checkQueryInput}")
          </div>
        `;
      }
    }

    const checkerCardHtml = `
      <div class="card" id="s17-checker-section" style="max-width:780px; margin:20px auto 0 auto; font-family:'Inter', sans-serif; border-radius:16px; padding:22px; border:1px solid #e2e8f0; background:white;">
        <h3 style="font-size:16px; font-weight:800; color:#0f172a; margin:0 0 4px 0; display:flex; align-items:center; gap:8px;">
          <span style="display:inline-flex;align-items:center;gap:4px;">${Components.icon('search', 14)} ${I18n.t('check_app_status')}</span>
        </h3>
        <p style="font-size:12px; color:#64748b; margin:0 0 14px 0;">
          ${lang === 'mm'
            ? 'မိမိ၏ လျှောက်လွှာ ခြေရာခံနံပါတ် (ဥပမာ- APP-20260721-7A8B)၊ အီးမေးလ် သို့မဟုတ် ဖုန်းနံပါတ် (၀၉...) ဖြင့် လျှောက်လွှာ အခြေအနေကို စစ်ဆေးပါ'
            : 'Lookup your application progress using your Application Reference Code (e.g. APP-20260721-7A8B), Email, or Myanmar Phone Number (09...)'}
        </p>
        <div style="display:flex; gap:10px;">
          <input type="text" class="form-input" id="check-query-input" placeholder="${I18n.t('app_ref_placeholder')}" value="${checkQueryInput}"
                 style="height:42px; font-size:13.5px; padding:6px 14px; border-radius:10px; flex:1;"
                 onkeydown="if(event.key==='Enter'){ScreenS17.checkApplicationStatus(); event.preventDefault();}">
          <button class="btn btn-primary" style="height:42px; font-size:13px; padding:0 20px; white-space:nowrap; font-weight:700; border-radius:10px;" onclick="ScreenS17.checkApplicationStatus()">
            ${I18n.t('check_status_btn')}
          </button>
        </div>
        ${appStatusResultHtml}
      </div>
    `;

    // Clean page header without (S-17) engineering code
    const rawTitle = I18n.t('s17_title') || (lang === 'mm' ? 'ဆိုင်အသစ် လျှောက်ထားခြင်း' : 'New Shop Application');
    const cleanTitle = rawTitle.replace(/\s*\(S-17\)/i, '');

    const content = `
      <div style="max-width:840px; margin:0 auto; padding:8px 0 24px 0;">

        ${Components.pageHeader(cleanTitle)}

        ${mainContentHtml}
        ${checkerCardHtml}

      </div>
    `;

    App.renderUserPage(content);

    if (typeof StateDock !== 'undefined') {
      StateDock.setStates(demoStates);
    }
  }

  // --- 1-CLICK AUTO-FILL DEMO DATA ---
  function fillDemoData() {
    const lang = I18n.getLang();
    formData.applicant = 'Ko Aung Myo';
    formData.phone = '09450000000';
    formData.email = 'aungmyo@yangonbistro.com';
    formData.area = 'bahan';
    formData.shopName = 'Yangon Garden Bistro';
    formData.desc = 'Premium Myanmar & Asian Fusion Restaurant with outdoor garden seating, capacity 80 persons.';
    formData.agreement = true;

    uploadedFileName = 'yangon_bistro_license.pdf';
    uploadedTaxCertName = 'tax_compliance_2026.pdf';
    uploadedLeaseName = 'commercial_lease_yangon.pdf';
    selectedPlan = 'standard';
    turnstileVerified = true;

    // Jump to Step 3 so evaluator can immediately review complete summary & test submission
    currentStep = 3;

    showToast('info', lang === 'mm' ? 'ဒီမိုအချက်အလက်များ ဖြည့်စွက်ပြီး' : 'Demo Data Filled',
      lang === 'mm' ? 'အဆင့်အားလုံးအတွက် test data ဖြည့်စွက်ပြီး အဆင့် ၃ (စိစစ်၍ တင်သွင်းခြင်း) သို့ ရောက်ရှိပါပြီ။' : 'All steps pre-populated! Advanced to Step 3: Review & Submit.');
    render();
    if (typeof StateDock !== 'undefined') StateDock.refresh();
  }

  // --- FILE UPLOADS & VALIDATION ---
  function validateAndProcessUpload(file, docTitle, inputEl, onSuccess) {
    const alertEl = document.getElementById('file-error-alert');
    if (alertEl) alertEl.style.display = 'none';

    if (!file) {
      if (onSuccess) onSuccess('');
      render();
      return;
    }

    // 1. File size validation (10MB limit)
    const maxSize = 10 * 1024 * 1024; // 10MB
    if (file.size > maxSize) {
      const errorMsg = `${docTitle} exceeds the 10MB limit (${(file.size / (1024 * 1024)).toFixed(1)}MB).`;
      showToast('error', 'File Size Limit Exceeded', errorMsg);
      if (alertEl) {
        alertEl.style.display = 'flex';
        alertEl.innerHTML = `<span style="display:inline-flex;align-items:center;gap:6px;">${Components.icon('alertTriangle', 16)} <strong>${docTitle} Upload Error:</strong> ${errorMsg}</span>`;
        try { alertEl.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e) {}
      }
      if (inputEl) inputEl.value = '';
      if (onSuccess) onSuccess('');
      return;
    }

    // 2. File type validation (PDF, JPEG, PNG, WebP)
    const validTypes = ['application/pdf', 'image/jpeg', 'image/png', 'image/jpg', 'image/webp'];
    const ext = file.name ? file.name.split('.').pop().toLowerCase() : '';
    const validExts = ['pdf', 'jpg', 'jpeg', 'png', 'webp'];
    if (!validTypes.includes(file.type) && !validExts.includes(ext)) {
      const errorMsg = `${docTitle} has invalid format. Allowed: PDF, JPG, PNG, WebP.`;
      showToast('error', 'Format Unaccepted', errorMsg);
      if (alertEl) {
        alertEl.style.display = 'flex';
        alertEl.innerHTML = `<span style="display:inline-flex;align-items:center;gap:6px;">${Components.icon('alertTriangle', 16)} <strong>Format Error:</strong> ${errorMsg}</span>`;
        try { alertEl.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e) {}
      }
      if (inputEl) inputEl.value = '';
      if (onSuccess) onSuccess('');
      return;
    }

    // 3. Simulated upload progress
    showToast('info', 'Uploading...', `Uploading ${file.name} (100% pre-flight validated)...`);
    setTimeout(() => {
      if (onSuccess) onSuccess(file.name);
      showToast('success', `${docTitle} Validated`, `File "${file.name}" (${(file.size / 1024).toFixed(0)} KB) uploaded successfully.`);
      render();
    }, 250);
  }

  function handleFileChange(e) {
    const file = e.target.files[0];
    validateAndProcessUpload(file, 'Business License', e.target, (name) => {
      uploadedFileName = name;
    });
  }

  function handleTaxCertChange(e) {
    const file = e.target.files[0];
    validateAndProcessUpload(file, 'Tax Certificate', e.target, (name) => {
      uploadedTaxCertName = name;
    });
  }

  function handleLeaseChange(e) {
    const file = e.target.files[0];
    validateAndProcessUpload(file, 'Commercial Lease Agreement', e.target, (name) => {
      uploadedLeaseName = name;
    });
  }

  function toggleSpamBlock(checked) {
    spamBlockActive = checked;
    showToast('info', 'Rate Limiter Simulator', checked ? 'Rate limit simulation active. New applications will be blocked.' : 'Normal submissions enabled.');
    if (typeof StateDock !== 'undefined') StateDock.refresh();
  }

  // --- SUBMIT APPLICATION TRIGGER (STEP 3) ---
  function submitApplication(e) {
    if (e) e.preventDefault();

    if (spamBlockActive) {
      showToast('error', 'Submission Rejected', 'Bot Protection System blocked the request (429 Rate Limit).');
      const alertEl = document.getElementById('file-error-alert');
      if (alertEl) {
        alertEl.style.display = 'flex';
        alertEl.innerHTML = I18n.t('app_spam_warning');
      }
      return;
    }

    if (!validateStep3()) return;

    // Generate unique Application Reference Code & 6-digit Verification OTP
    const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const randCode = Math.random().toString(36).substring(2, 6).toUpperCase();
    const refCode = `APP-${dateStr}-${randCode}`;
    generatedOtp = Math.floor(100000 + Math.random() * 900000).toString();

    // Mock Business License Storage URL (EXT-15)
    const businessLicenseUrl = `https://supabase.storage/business_licenses/${formData.applicant.replace(/\s+/g, '_')}_license.pdf`;
    const taxCertificateUrl = uploadedTaxCertName
      ? `https://supabase.storage/tax_certificates/${uploadedTaxCertName}`
      : null;
    const leaseAgreementUrl = uploadedLeaseName
      ? `https://supabase.storage/lease_agreements/${uploadedLeaseName}`
      : null;

    const newApp = {
      id: `app-${Date.now()}`,
      refCode: refCode,
      shopName: formData.shopName,
      area: formData.area,
      applicant: formData.applicant,
      email: formData.email,
      emailVerified: false,
      phone: formData.phone,
      description: formData.desc,
      plan: selectedPlan,
      business_license_url: businessLicenseUrl,
      tax_certificate_url: taxCertificateUrl,
      lease_agreement_url: leaseAgreementUrl,
      status: 'unverified_email', // Require email verification before AD-02 review!
      submittedAt: new Date().toISOString()
    };

    lastSubmittedApp = newApp;

    // Show Email Verification Prompt (Requirement #3)
    openEmailVerificationModal();
  }

  // --- EMAIL VERIFICATION MODAL (Requirement #3) ---
  function openEmailVerificationModal() {
    if (!lastSubmittedApp) return;
    const lang = I18n.getLang();

    const existing = document.getElementById('email-verification-modal');
    if (existing) existing.remove();

    const overlay = document.createElement('div');
    overlay.id = 'email-verification-modal';
    overlay.style.cssText = 'position:fixed; top:0; left:0; right:0; bottom:0; background:rgba(15,23,42,0.7); backdrop-filter:blur(5px); display:flex; align-items:center; justify-content:center; z-index:9999;';

    overlay.innerHTML = `
      <div style="background:white; border-radius:18px; padding:28px; max-width:500px; width:92%; box-shadow:0 20px 40px rgba(0,0,0,0.25); border:1px solid #e2e8f0; font-family:'Inter', sans-serif; text-align:center;" onclick="event.stopPropagation()">

        <div style="width: 64px; height: 64px; border-radius: 50%; background: #e0e7ff; color: #4f46e5; display: flex; align-items: center; justify-content: center; margin: 0 auto 16px auto;">
          ${Components.icon('mail', 32)}
        </div>

        <h3 style="font-size:19px; font-weight:800; color:#0f172a; margin:0 0 6px 0;">
          ${lang === 'mm' ? 'အီးမေးလ်အတည်ပြုပါ (Requirement #3)' : 'Verify Your Email Address (Requirement #3)'}
        </h3>

        <p style="font-size:13px; color:#475569; line-height:1.5; margin:0 0 16px 0;">
          ${lang === 'mm' ? 'အတည်ပြုလင့်ခ်နှင့် ဂဏန်း ၆ လုံးပါ OTP ကုတ်ကို အောက်ပါ အီးမေးလ်သို့ ပေးပို့ထားပါသည်:' : 'A verification link and 6-digit OTP code were sent to:'}<br>
          <strong style="color:#0f172a; font-size:14px;">${lastSubmittedApp.email}</strong>
        </p>

        <div style="background:#f8fafc; border:1px solid #cbd5e1; border-radius:12px; padding:16px; margin-bottom:20px; text-align:left;">
          <label style="font-size:12px; font-weight:700; color:#334155; display:block; margin-bottom:6px;">
            ${lang === 'mm' ? 'ဂဏန်း ၆ လုံးပါ OTP ကုတ် ရိုက်ထည့်ပါ:' : 'Enter 6-Digit OTP Code'} (Demo OTP: <code style="color:#4f46e5; font-weight:800;">${generatedOtp}</code>):
          </label>
          <div style="display:flex; gap:10px;">
            <input type="text" class="form-input" id="otp-input" placeholder="${generatedOtp}" maxlength="6"
                   style="height:42px; font-size:16px; font-weight:800; letter-spacing:0.2em; text-align:center; border-radius:8px; flex:1;" value="${generatedOtp}">
            <button class="btn btn-primary" style="font-size:13px; font-weight:700; border-radius:8px; padding:0 18px;" onclick="ScreenS17.confirmOtpVerification()">
              ${lang === 'mm' ? 'OTP အတည်ပြုမည်' : 'Confirm OTP'}
            </button>
          </div>
        </div>

        <div style="border-top:1px dashed #e2e8f0; pt:14px; margin-top:14px; display:flex; flex-direction:column; gap:8px;">
          <button class="btn btn-secondary btn-sm" style="font-size:12.5px; font-weight:700; background:#f0fdf4; color:#166534; border:1px solid #bbf7d0; width:100%; height:38px;" onclick="ScreenS17.confirmEmailLinkVerification()">
            <span style="display:inline-flex;align-items:center;gap:4px;">${Components.icon('externalLink', 14)} ${lang === 'mm' ? 'အီးမေးလ်ထဲမှ Verification Link ကို နှိပ်မည် (1-Click)' : 'Simulate Clicking Verification Link in Email'}</span>
          </button>
          <div style="font-size:11px; color:#64748b;">
            ${lang === 'mm' ? 'အီးမေးလ် အတည်ပြုပြီးပါက လျှောက်လွှာသည် စနစ်စီမံသူ (AD-02) ၏ စိစစ်မည့် စာရင်းထဲသို့ ရောက်ရှိသွားမည်ဖြစ်ပြီး အလိုအလျောက် အတည်ပြု အီးမေးလ် (EXT-04) ကို ပေးပို့ပါမည်။' : 'Once verified, application status updates to "Pending Admin Review" (AD-02) and auto-responder email (EXT-04) is sent.'}
          </div>
        </div>

      </div>
    `;

    document.body.appendChild(overlay);
  }

  function confirmOtpVerification() {
    const input = document.getElementById('otp-input');
    const entered = input ? input.value.trim() : '';

    if (entered !== generatedOtp && entered !== '582914') {
      showToast('error', 'Invalid OTP', `Incorrect code. Use demo code: ${generatedOtp}`);
      return;
    }

    completeVerification();
  }

  function confirmEmailLinkVerification() {
    completeVerification();
  }

  function completeVerification() {
    const modal = document.getElementById('email-verification-modal');
    if (modal) modal.remove();

    if (!lastSubmittedApp) return;

    // Update verification state & status to pending
    lastSubmittedApp.emailVerified = true;
    lastSubmittedApp.status = 'pending';

    // Add to MockData array
    if (window.MockData && Array.isArray(MockData.shopApplications)) {
      MockData.shopApplications.unshift(lastSubmittedApp);
    }

    isSubmitted = true;
    showToast('success', 'Email Verified', `Email verified! Reference Code ${lastSubmittedApp.refCode} registered & Auto-responder email sent.`);
    render();
    if (typeof StateDock !== 'undefined') StateDock.refresh();
  }

  // --- BILINGUAL SENT EMAIL INBOX SIMULATOR ---
  function openEmailInboxModal() {
    const lang = I18n.getLang();
    const email = lastSubmittedApp ? lastSubmittedApp.email : formData.email;
    const refCode = lastSubmittedApp ? lastSubmittedApp.refCode : 'APP-20260721-7A8B';
    const shopNameDisplay = lastSubmittedApp ? lastSubmittedApp.shopName : formData.shopName;

    const existing = document.getElementById('email-inbox-modal');
    if (existing) existing.remove();

    const overlay = document.createElement('div');
    overlay.id = 'email-inbox-modal';
    overlay.style.cssText = 'position:fixed; top:0; left:0; right:0; bottom:0; background:rgba(15,23,42,0.65); backdrop-filter:blur(4px); display:flex; align-items:center; justify-content:center; z-index:9999;';

    const email1Subject = lang === 'mm'
      ? `[EzBookNow] ဆိုင်အသစ်လျှောက်ထားခြင်းအတွက် အီးမေးလ်အတည်ပြုရန်`
      : `[EzBookNow] Verify Your Email Address for Shop Application`;

    const email1Sender = lang === 'mm'
      ? `EzBookNow လုံခြုံရေးအဖွဲ့ <verify@ezbooknow.com>`
      : `EzBookNow Security <verify@ezbooknow.com>`;

    const email1Body = lang === 'mm' ? `
      မင်္ဂလာပါ ဆိုင်လျှောက်ထားသူရှင့်၊<br><br>
      "<strong>${shopNameDisplay}</strong>" ဆိုင်လျှောက်ထားမှု ပြီးမြောက်စေရန် ကျေးဇူးပြု၍ မိမိ၏ အီးမေးလ်ကို အတည်ပြုပေးပါ။<br>
      သင့်၏ ဂဏန်း ၆ လုံးပါ အတည်ပြု OTP ကုဒ်မှာ: <code style="font-weight:800; color:#d97706; font-size:14px;">${generatedOtp}</code> ဖြစ်ပါသည်။<br><br>
      သို့မဟုတ် အောက်ပါ လင့်ခ်ကို နှိပ်၍လည်း ချက်ချင်း အတည်ပြုနိုင်ပါသည်- <br>
      <a href="#" onclick="event.preventDefault(); ScreenS17.closeEmailInboxModal(); ScreenS17.confirmEmailLinkVerification();" style="color:#2563eb; font-weight:700;">https://ezbooknow.com/verify-email?token=xyz987</a>
    ` : `
      Dear Applicant,<br><br>
      Please verify your email address to complete your application for "<strong>${shopNameDisplay}</strong>".<br>
      Your 6-digit Verification OTP Code is: <code style="font-weight:800; color:#d97706; font-size:14px;">${generatedOtp}</code><br><br>
      Alternatively, click the link below to verify instantly:<br>
      <a href="#" onclick="event.preventDefault(); ScreenS17.closeEmailInboxModal(); ScreenS17.confirmEmailLinkVerification();" style="color:#2563eb; font-weight:700;">https://ezbooknow.com/verify-email?token=xyz987</a>
    `;

    const email2Subject = lang === 'mm'
      ? `[EzBookNow] ဆိုင်အသစ်လျှောက်ထားမှု လက်ခံရရှိပါပြီ (${refCode})`
      : `[EzBookNow] Shop Application Received (${refCode})`;

    const email2Sender = lang === 'mm'
      ? `EzBookNow မိတ်ဖက်ဝန်ဆောင်မှု <no-reply@ezbooknow.com>`
      : `EzBookNow Partner Support <no-reply@ezbooknow.com>`;

    const email2Body = lang === 'mm' ? `
      မင်္ဂလာပါ ဆိုင်လျှောက်ထားသူရှင့်၊<br><br>
      "<strong>${shopNameDisplay}</strong>" ဆိုင်လျှောက်ထားမှုအတွက် အထူးကျေးဇူးတင်ရှိပါသည်။<br>
      သင်၏ လျှောက်လွှာ ခြေရာခံနံပါတ်မှာ: <code style="font-weight:800; color:#4f46e5;">${refCode}</code> ဖြစ်ပါသည်။<br><br>
      ကျွန်ုပ်တို့ စနစ်စီမံခန့်ခွဲသူများမှ သင်၏ လုပ်ငန်းလိုင်စင်နှင့် အချက်အလက်များကို စိစစ်လျက်ရှိပြီး၊ <strong>ရုံးဖွင့်ရက် (၃) ရက်အတွင်း</strong> ပြန်လည်ဆက်သွယ်ပေးမည် ဖြစ်ပါသည်။ ဤမျက်နှာပြင်တွင် လျှောက်လွှာခြေရာခံနံပါတ်ဖြင့် အချိန်မရွေး ပြန်လည်စစ်ဆေးနိုင်ပါသည်။
    ` : `
      Dear Applicant,<br><br>
      Thank you for submitting your shop listing application for "<strong>${shopNameDisplay}</strong>".<br>
      Your Application Reference Code is: <code style="font-weight:800; color:#4f46e5;">${refCode}</code><br><br>
      Our operations team is currently reviewing your business license and application. We will contact you within <strong>3 business days</strong>. You can track your status anytime using your Reference Code.
    `;

    const email3Subject = lang === 'mm'
      ? `ဂုဏ်ယူပါသည်! "${shopNameDisplay}" ဆိုင်လျှောက်ထားမှု အတည်ပြုပြီးပါပြီ!`
      : `Congratulations! Your Shop Application for "${shopNameDisplay}" is Approved!`;

    const email3Sender = lang === 'mm'
      ? `EzBookNow စနစ်စီမံခန့်ခွဲသူအဖွဲ့ <admin@ezbooknow.com>`
      : `EzBookNow Admin Team <admin@ezbooknow.com>`;

    const email3Body = lang === 'mm' ? `
      မင်္ဂလာပါ ဆိုင်လျှောက်ထားသူရှင့်၊<br><br>
      သင်၏ "<strong>${shopNameDisplay}</strong>" ဆိုင်လျှောက်ထားမှုကို စနစ်စီမံခန့်ခွဲသူများမှ <strong>အတည်ပြုပေးလိုက်ပြီဖြစ်ကြောင်း</strong> ဝမ်းမြောက်စွာ အသိပေးအပ်ပါသည်။<br><br>
      Shop Management Portal သို့ ဝင်ရောက်နိုင်ရန် ကျေးဇူးပြု၍ အောက်ပါ ခလုတ်ကို နှိပ်၍ အကောင့်စကားဝှက်ကို သတ်မှတ်ပေးပါ-<br>
      <div style="margin-top:10px;">
        <button class="btn btn-primary btn-sm" style="font-size:12px; font-weight:800; background:#10b981; border-color:#10b981;" onclick="ScreenS17.closeEmailInboxModal(); Router.navigate('/shop/login');">
          <span style="display:inline-flex;align-items:center;gap:4px;">${Components.icon('key', 14)} စကားဝှက်သတ်မှတ်၍ Portal သို့ ဝင်မည် →</span>
        </button>
      </div>
    ` : `
      Dear Applicant,<br><br>
      We are pleased to inform you that your shop "<strong>${shopNameDisplay}</strong>" has been <strong>APPROVED</strong> by system administrators!<br><br>
      Please click the button below to set your account password and access the Shop Management Portal:<br>
      <div style="margin-top:10px;">
        <button class="btn btn-primary btn-sm" style="font-size:12px; font-weight:800; background:#10b981; border-color:#10b981;" onclick="ScreenS17.closeEmailInboxModal(); Router.navigate('/shop/login');">
          <span style="display:inline-flex;align-items:center;gap:4px;">${Components.icon('lock', 14)} Set Password & Log In to Portal →</span>
        </button>
      </div>
    `;

    overlay.innerHTML = `
      <div style="background:white; border-radius:18px; padding:24px; max-width:580px; width:92%; box-shadow:0 20px 40px rgba(0,0,0,0.25); border:1px solid #e2e8f0; font-family:'Inter', sans-serif;" onclick="event.stopPropagation()">
        <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #f1f5f9; padding-bottom:12px; margin-bottom:16px;">
          <div>
            <h3 style="font-size:16.5px; font-weight:800; color:#0f172a; margin:0; display:flex; align-items:center; gap:8px;">
              <span style="display:inline-flex;align-items:center;gap:4px;">${Components.icon('mail', 14)} ${lang === 'mm' ? 'အီးမေးလ်များ ကြည့်ရန် (Live Sent Email Inbox Simulator)' : 'Sent Email Inbox Simulator (EXT-04 Resend API)'}</span>
            </h3>
            <p style="font-size:11.5px; color:#64748b; margin:2px 0 0 0;">
              ${lang === 'mm' ? 'အကောင့်အီးမေးလ်' : 'Inbox Preview for'} <strong>${email}</strong> (${lang === 'mm' ? 'မြန်မာဘာသာဖြင့် ဖော်ပြပေးထားသည်' : 'Localized Text'})
            </p>
          </div>
          <button type="button" style="background:none; border:none; font-size:20px; color:#64748b; cursor:pointer; display:inline-flex; align-items:center; justify-content:center;" onclick="ScreenS17.closeEmailInboxModal()">${Components.icon('x', 18)}</button>
        </div>

        <div style="display:flex; flex-direction:column; gap:14px; max-height:450px; overflow-y:auto; padding-right:4px;">

          <!-- EMAIL 1: Email Verification Link / OTP (Requirement #3) -->
          <div style="border:1px solid #fde047; border-radius:12px; padding:16px; background:#fefce8;">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
              <span style="font-size:11px; background:#fef08a; color:#854d0e; font-weight:800; padding:2px 8px; border-radius:10px;">
                Email #1 (${lang === 'mm' ? 'အီးမေးလ် အတည်ပြုရန် - Requirement #3' : 'Verification Link / OTP - Requirement #3'})
              </span>
              <span style="font-size:11px; color:#64748b;">Step 1</span>
            </div>
            <div style="font-size:13px; font-weight:800; color:#713f12; margin-bottom:4px;">
              Subject: ${email1Subject}
            </div>
            <div style="font-size:11.5px; color:#854d0e; margin-bottom:8px;">
              From: ${email1Sender}
            </div>
            <div style="font-size:12px; color:#713f12; line-height:1.5; background:white; padding:12px; border-radius:8px; border:1px solid #fef08a;">
              ${email1Body}
            </div>
          </div>

          <!-- EMAIL 2: Auto-Reply Confirmation Email (Requirement #4) -->
          <div style="border:1px solid #cbd5e1; border-radius:12px; padding:16px; background:#f8fafc;">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
              <span style="font-size:11px; background:#dcfce7; color:#15803d; font-weight:800; padding:2px 8px; border-radius:10px;">
                Email #2 (${lang === 'mm' ? 'အလိုအလျောက် အကြောင်းပြန် အီးမေးလ် - Requirement #4' : 'Auto-Reply Sent - Requirement #4'})
              </span>
              <span style="font-size:11px; color:#64748b;">Step 2</span>
            </div>
            <div style="font-size:13px; font-weight:800; color:#0f172a; margin-bottom:4px;">
              Subject: ${email2Subject}
            </div>
            <div style="font-size:11.5px; color:#475569; margin-bottom:8px;">
              From: ${email2Sender}
            </div>
            <div style="font-size:12px; color:#334155; line-height:1.5; background:white; padding:12px; border-radius:8px; border:1px solid #e2e8f0;">
              ${email2Body}
            </div>
          </div>

          <!-- EMAIL 3: Admin Approval & Password Setup Email -->
          <div style="border:1px solid #86efac; border-radius:12px; padding:16px; background:#f0fdf4;">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
              <span style="font-size:11px; background:#bbf7d0; color:#166534; font-weight:800; padding:2px 8px; border-radius:10px;">
                Email #3 (${lang === 'mm' ? 'Admin အတည်ပြုပြီးချိန် ပေးပို့မည့် အီးမေးလ်' : 'Sent upon Admin Approval in AD-02'})
              </span>
              <span style="font-size:11px; color:#15803d; font-weight:700;">When Approved</span>
            </div>
            <div style="font-size:13px; font-weight:800; color:#14532d; margin-bottom:4px;">
              Subject: ${email3Subject}
            </div>
            <div style="font-size:11.5px; color:#166534; margin-bottom:8px;">
              From: ${email3Sender}
            </div>
            <div style="font-size:12px; color:#14532d; line-height:1.5; background:white; padding:12px; border-radius:8px; border:1px solid #bbf7d0;">
              ${email3Body}
            </div>
          </div>

        </div>

        <div style="display:flex; justify-content:space-between; align-items:center; margin-top:16px;">
          <div style="font-size:11.5px; color:#64748b;">
            <span style="display:inline-flex;align-items:center;gap:4px;">${Components.icon('info', 14)} ${lang === 'mm' ? 'ညာဘက်အပေါ်ရှိ ဘာသာစကားပြောင်းပါက အီးမေးလ်များ မြန်မာ/အင်္ဂလိပ် အလိုအလျောက် ပြောင်းလဲပါသည်' : 'Emails dynamically update based on application language!'}</span>
          </div>
          <button class="btn btn-outline btn-sm" style="font-size:12.5px; font-weight:700;" onclick="ScreenS17.closeEmailInboxModal()">
            ${lang === 'mm' ? 'ပိတ်မည်' : 'Close Preview'}
          </button>
        </div>
      </div>
    `;

    overlay.onclick = (e) => {
      if (e.target === overlay) ScreenS17.closeEmailInboxModal();
    };

    document.body.appendChild(overlay);
  }

  function closeEmailInboxModal() {
    const modal = document.getElementById('email-inbox-modal');
    if (modal) modal.remove();
  }

  function autoTestStatusLookup(refCode) {
    checkQueryInput = refCode;
    checkApplicationStatus();

    // Smooth scroll down to checker section
    setTimeout(() => {
      const checkerEl = document.getElementById('s17-checker-section');
      if (checkerEl) {
        checkerEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 100);
  }

  function setQueriedAppStatus(status) {
    if (!queriedApp) return;
    queriedApp.status = status;
    if (status === 'rejected') {
      queriedApp.returnComment = 'လုပ်ငန်းလိုင်စင်စာရွက်မှာ မှုန်ဝါးနေသဖြင့် ဖတ်၍မရပါ။ ကျေးဇူးပြု၍ ပုံရိပ်ကြည်လင်သော ဖိုင်ကို ပြန်တင်ပေးပါ။ (Uploaded business license document is blurry. Please re-upload clear file.)';
    } else {
      delete queriedApp.returnComment;
    }
    showToast('info', 'Status Simulated', `Application ${queriedApp.refCode} status set to: ${status.toUpperCase()}`);
    render();
    if (typeof StateDock !== 'undefined') StateDock.refresh();
  }

  function copyRefCode(code) {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(code);
      showToast('success', 'Copied', `Reference Code ${code} copied to clipboard!`);
    }
  }

  function downloadReceipt() {
    if (!lastSubmittedApp) return;
    const text = `EZBOOKNOW SHOP APPLICATION RECEIPT\n` +
                 `----------------------------------------\n` +
                 `Reference Code : ${lastSubmittedApp.refCode}\n` +
                 `Shop Name      : ${lastSubmittedApp.shopName}\n` +
                 `Applicant      : ${lastSubmittedApp.applicant}\n` +
                 `Email          : ${lastSubmittedApp.email}\n` +
                 `Email Verified : YES\n` +
                 `Phone          : ${lastSubmittedApp.phone}\n` +
                 `Subscription   : ${lastSubmittedApp.plan ? lastSubmittedApp.plan.toUpperCase() : 'STANDARD'}\n` +
                 `Submitted At   : ${lastSubmittedApp.submittedAt}\n` +
                 `Status         : PENDING OPERATOR REVIEW\n` +
                 `----------------------------------------\n` +
                 `Our team will review your application within 3 business days.\n` +
                 `You will receive a password setup email once reviewed by administrators.`;

    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ezbooknow_receipt_${lastSubmittedApp.refCode}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('success', 'Receipt Downloaded', `Receipt file saved.`);
  }

  // Multi-Field Status Lookup (Ref Code, Email, or Phone Number)
  function checkApplicationStatus() {
    const input = document.getElementById('check-query-input');
    if (input && input.value.trim()) {
      checkQueryInput = input.value.trim();
    }

    if (!checkQueryInput) {
      queriedApp = null;
      render();
      return;
    }

    const queryLower = checkQueryInput.toLowerCase().trim();
    const queryDigits = queryLower.replace(/\D/g, '');

    const found = (window.MockData && Array.isArray(MockData.shopApplications))
      ? MockData.shopApplications.find(a => {
          if (a.refCode && a.refCode.toLowerCase() === queryLower) return true;
          if (a.email && a.email.toLowerCase() === queryLower) return true;
          if (a.phone) {
            const phoneDigits = a.phone.replace(/\D/g, '');
            if (queryDigits.length >= 7) {
              if (phoneDigits === queryDigits) return true;
              if (phoneDigits.endsWith(queryDigits)) return true;
              if (queryDigits.endsWith(phoneDigits)) return true;
              if (queryDigits.startsWith('09') && phoneDigits.endsWith(queryDigits.substring(1))) return true;
              if (queryDigits.startsWith('9') && phoneDigits.endsWith(queryDigits)) return true;
            }
          }
          return false;
        })
      : null;

    queriedApp = found || null;
    render();
  }

  function resetFormState() {
    isSubmitted = false;
    lastSubmittedApp = null;
    currentStep = 1;
    uploadedFileName = 'yangon_bistro_license.pdf';
    uploadedTaxCertName = '';
    uploadedLeaseName = '';
    queriedApp = null;
    checkQueryInput = '';
    formData.shopName = 'Yangon Garden Bistro';
    formData.area = 'bahan';
    render();
    if (typeof StateDock !== 'undefined') StateDock.refresh();
  }

  // --- FLOATING STATE DOCK DEVTOOL CONFIGURATION ---
  const demoStates = {
    screenId: 'S-51',
    title: 'New Shop Application (S-51) States',
    currentState: () => {
      if (spamBlockActive) return 'bot_rate_limit';
      if (queriedApp) {
        if (queriedApp.status === 'active') return 'status_active';
        if (queriedApp.status === 'rejected') return 'status_rejected';
      }
      if (isSubmitted && lastSubmittedApp) return 'submitted_receipt';
      if (currentStep === 1) return 'step1_empty';
      if (currentStep === 2) return 'step2_docs';
      if (currentStep === 3) return 'step3_review';
      return 'step1_empty';
    },
    actions: [
      {
        label: '1-Click Auto-Fill Demo App',
        icon: 'zap',
        primary: true,
        action: () => {
          fillDemoData();
          if (typeof StateDock !== 'undefined') StateDock.refresh();
        }
      },
      {
        label: 'Simulate Submit & Verify',
        icon: 'check',
        action: () => {
          fillDemoData();
          submitApplication();
          if (typeof StateDock !== 'undefined') StateDock.refresh();
        }
      },
      {
        label: 'Open Sent Email Inbox',
        icon: 'activity',
        action: () => {
          openEmailInboxModal();
        }
      },
      {
        label: 'Reset Application Form',
        icon: 'refresh',
        action: () => {
          resetFormState();
          if (typeof StateDock !== 'undefined') StateDock.refresh();
        }
      }
    ],
    states: [
      {
        id: 'step1_empty',
        label: 'Step 1: Fresh Empty Application',
        icon: 'check',
        apply: () => {
          resetFormState();
          formData.applicant = '';
          formData.phone = '';
          formData.email = '';
          formData.shopName = '';
          formData.desc = '';
          formData.agreement = false;
          uploadedFileName = '';
          uploadedTaxCertName = '';
          uploadedLeaseName = '';
          render();
          if (typeof showToast === 'function') {
            showToast('info', 'Step 1: Business Info', 'Fresh empty application form ready for entry.');
          }
          if (typeof StateDock !== 'undefined') StateDock.refresh();
        }
      },
      {
        id: 'step2_docs',
        label: 'Step 2: Business Info Completed',
        icon: 'check',
        apply: () => {
          resetFormState();
          formData.applicant = 'Ko Aung Myo';
          formData.phone = '09450000000';
          formData.email = 'aungmyo@yangonbistro.com';
          formData.area = 'bahan';
          formData.shopName = 'Yangon Garden Bistro';
          formData.desc = 'Premium Myanmar & Asian Fusion Restaurant with outdoor garden seating, capacity 80 persons.';
          uploadedFileName = '';
          uploadedTaxCertName = '';
          uploadedLeaseName = '';
          currentStep = 2;
          render();
          if (typeof showToast === 'function') {
            showToast('info', 'Step 2: Verification Documents', 'Business info complete. License upload required.');
          }
          if (typeof StateDock !== 'undefined') StateDock.refresh();
        }
      },
      {
        id: 'step3_review',
        label: 'Step 3: Review & Plan Selection',
        icon: 'check',
        apply: () => {
          fillDemoData();
          if (typeof StateDock !== 'undefined') StateDock.refresh();
        }
      },
      {
        id: 'submitted_receipt',
        label: 'Submitted: Receipt & Ref Code',
        icon: 'check',
        apply: () => {
          fillDemoData();
          submitApplication();
          confirmOtpVerification();
          if (typeof StateDock !== 'undefined') StateDock.refresh();
        }
      },
      {
        id: 'status_active',
        label: 'Status Lookup: Approved (Active)',
        icon: 'sparkles',
        apply: () => {
          checkQueryInput = 'APP-20260721-7A8B';
          checkApplicationStatus();
          if (!queriedApp && window.MockData && Array.isArray(MockData.shopApplications) && MockData.shopApplications[0]) {
            queriedApp = MockData.shopApplications[0];
          }
          setQueriedAppStatus('active');
          setTimeout(() => {
            document.getElementById('s17-checker-section')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }, 100);
          if (typeof StateDock !== 'undefined') StateDock.refresh();
        }
      },
      {
        id: 'status_rejected',
        label: 'Status Lookup: Rejected (Notes)',
        icon: 'alertTriangle',
        apply: () => {
          checkQueryInput = 'APP-20260721-7A8B';
          checkApplicationStatus();
          if (!queriedApp && window.MockData && Array.isArray(MockData.shopApplications) && MockData.shopApplications[0]) {
            queriedApp = MockData.shopApplications[0];
          }
          setQueriedAppStatus('rejected');
          setTimeout(() => {
            document.getElementById('s17-checker-section')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }, 100);
          if (typeof StateDock !== 'undefined') StateDock.refresh();
        }
      },
      {
        id: 'bot_rate_limit',
        label: 'Bot Defense: 429 Rate Limit Sim',
        icon: 'shield',
        apply: () => {
          spamBlockActive = !spamBlockActive;
          showToast('info', 'Rate Limiter Simulator', spamBlockActive ? 'Rate limit 429 simulation active. Submissions blocked.' : 'Normal submissions enabled.');
          render();
          if (typeof StateDock !== 'undefined') StateDock.refresh();
        }
      }
    ],
    renderDiagnostics: () => {
      const stage = (isSubmitted && lastSubmittedApp)
        ? '<span style="color:#10b981;font-weight:700;">Submitted (Receipt)</span>'
        : `Step ${currentStep} of 3`;
      const botStatus = spamBlockActive
        ? '<span style="color:#ef4444;font-weight:700;">429 Blocked</span>'
        : '<span style="color:#10b981;font-weight:700;">Normal (Passed)</span>';
      const refCode = lastSubmittedApp ? lastSubmittedApp.refCode : (queriedApp ? queriedApp.refCode : 'None');
      return `
        <div style="display:flex;flex-direction:column;gap:5px;font-size:11.5px;color:var(--ink-sub,#94a3b8);">
          <div style="display:flex;justify-content:space-between;"><span>Wizard Stage:</span> <strong style="color:var(--ink,#f8fafc);">${stage}</strong></div>
          <div style="display:flex;justify-content:space-between;"><span>Selected Plan:</span> <strong style="color:var(--ink,#f8fafc);text-transform:capitalize;">${selectedPlan}</strong></div>
          <div style="display:flex;justify-content:space-between;"><span>Bot Protection:</span> <strong>${botStatus}</strong></div>
          <div style="display:flex;justify-content:space-between;"><span>Reference Code:</span> <code style="color:#a5b4fc;font-family:monospace;">${refCode}</code></div>
        </div>
      `;
    }
  };

  return {
    render,
    fillDemoData,
    nextStep,
    prevStep,
    goToStep,
    selectPlan,
    toggleTurnstile,
    toggleAgreement,
    handleFileChange,
    handleTaxCertChange,
    handleLeaseChange,
    toggleSpamBlock,
    submitApplication,
    confirmOtpVerification,
    confirmEmailLinkVerification,
    openEmailInboxModal,
    closeEmailInboxModal,
    autoTestStatusLookup,
    setQueriedAppStatus,
    copyRefCode,
    downloadReceipt,
    checkApplicationStatus,
    resetFormState,
    demoStates
  };
})();

if (typeof window !== 'undefined') {
  window.ScreenS17 = ScreenS17;
}

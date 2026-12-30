/* ============================================================
   EzBookNow Screen S-20 — Shop Notification Center
   Architecture: Master-Detail Hub & Rich Actionable Stream
   Design Standard: Kinetic Glass (Shop Portal)
   Breakpoints: 360px (Mobile) / 768px (Tablet) / 1024px+ (Desktop)
   ============================================================ */

const ScreenS20 = (() => {
  let activeTab = 'all';
  let unreadOnly = false;
  let searchQuery = '';
  let visibleCount = 10;
  let currentPlan = 'pkg1';
  let selectedNotifId = null;

  let notificationPrefs = {
    newBooking: true,
    cancellation: true,
    dailyDigest: true,
    reviews: true,
    operatorAlerts: true,
    soundAlerts: false,
    volume: 75,
    newBookingSound: true,
    checkinSound: true,
    cancelSound: true,
    infoSound: true
  };

  try {
    const savedPrefs = localStorage.getItem('shop_notification_prefs');
    if (savedPrefs) {
      notificationPrefs = Object.assign(notificationPrefs, JSON.parse(savedPrefs));
    }
  } catch (e) {}

  const PAGE_SIZE = 10;
  function getRefDate() {
    return (typeof MockData !== 'undefined' && MockData.getBusinessDate) ? MockData.getBusinessDate() : '2026-07-20';
  }

  // Category & Tab mappings
  const TYPE_TAB = {
    shop_new_booking:   'bookings',
    booking_cancelled:  'bookings',
    booking_confirmed:  'bookings',
    booking_reminder:   'bookings',
    monthly_report:     'billing',
    invoice_issued:     'billing',
    payout_completed:   'billing',
    review_new:         'reviews',
    announcement:       'system',
    system_maintenance: 'system',
    feature_update:     'system',
  };

  const TYPE_CATEGORY_LABEL = {
    shop_new_booking:   'New Booking',
    booking_cancelled:  'Cancellation',
    booking_confirmed:  'Confirmed',
    booking_reminder:   'Reminder',
    monthly_report:     'Monthly Report',
    invoice_issued:     'Invoice',
    payout_completed:   'Payout',
    review_new:         'Customer Review',
    announcement:       'Platform Alert',
    system_maintenance: 'Maintenance',
    feature_update:     'Feature Update',
  };

  const TYPE_ICON_NAME = {
    shop_new_booking:   'calendar',
    booking_cancelled:  'xCircle',
    booking_confirmed:  'checkCircle',
    booking_reminder:   'clock',
    monthly_report:     'barChart',
    invoice_issued:     'fileText',
    payout_completed:   'dollarSign',
    review_new:         'star',
    announcement:       'bell',
    system_maintenance: 'settings',
    feature_update:     'sparkles',
  };

  const TYPE_NAV = {
    shop_new_booking:   (m) => m && m.reservationId ? `/shop/booking/${m.reservationId}` : '/shop/ledger',
    booking_cancelled:  (m) => m && m.reservationId ? `/shop/booking/${m.reservationId}` : '/shop/ledger',
    booking_confirmed:  (m) => m && m.reservationId ? `/shop/booking/${m.reservationId}` : '/shop/ledger',
    booking_reminder:   ()  => '/shop/ledger',
    monthly_report:     ()  => '/shop/billing',
    invoice_issued:     ()  => '/shop/billing',
    payout_completed:   ()  => '/shop/billing',
    review_new:         ()  => '/shop/reviews',
    announcement:       ()  => '/shop/dashboard',
    system_maintenance: ()  => '/shop/dashboard',
    feature_update:     ()  => '/shop/dashboard',
  };

  function initDefaultData() {
    if (!MockData.shopNotifications || MockData.shopNotifications.length === 0) {
      MockData.shopNotifications = [
        {
          id: 'notif-001',
          type: 'shop_new_booking',
          title: 'New Online Reservation',
          title_mm: 'အွန်လိုင်း ဘွတ်ကင်အသစ် ရောက်ရှိလာပါသည်',
          body: 'U Kyaw Kyaw made a reservation for 4 guests tonight at 19:30. Table assigned: T-04.',
          body_mm: 'ဦးကျော်ကျော် မှ ဧည့်သည် ၄ ဦးအတွက် ယနေ့ည ၁၉:၃၀ နာရီတွင် ဘွတ်ကင်ပြုလုပ်ထားပါသည်။ စားပွဲ: T-04',
          readAt: null,
          createdAt: '2026-07-20T17:45:00Z',
          meta: { reservationId: 'RES-2026-016', guests: 4, table: 'T-04', customer: 'U Kyaw Kyaw', phone: '+95 9 4210 8899', time: '19:30' }
        },
        {
          id: 'notif-002',
          type: 'booking_cancelled',
          title: 'Reservation Cancelled by Guest',
          title_mm: 'ဧည့်သည်မှ ဘွတ်ကင် ပယ်ဖျက်လိုက်ပါသည်',
          body: 'Ko Myo Htut cancelled reservation (RES-2026-014) for 2 guests scheduled at 20:00.',
          body_mm: 'ကိုမျိုးထွဋ် မှ ဧည့်သည် ၂ ဦးအတွက် ၂၀:၀၀ နာရီ ဘွတ်ကင် (RES-2026-014) ကို ပယ်ဖျက်လိုက်ပါသည်',
          readAt: null,
          createdAt: '2026-07-20T16:15:00Z',
          meta: { reservationId: 'RES-2026-014', guests: 2, table: 'T-02', customer: 'Ko Myo Htut', phone: '+95 9 4500 1234', time: '20:00' }
        },
        {
          id: 'notif-003',
          type: 'shop_new_booking',
          title: 'New Online Reservation',
          title_mm: 'အွန်လိုင်း ဘွတ်ကင်အသစ် ရောက်ရှိလာပါသည်',
          body: 'Daw Thida reserved a private booth for 6 guests on Jul 20 at 18:00.',
          body_mm: 'ဒေါ်သီတာ မှ ဧည့်သည် ၆ ဦးအတွက် ဇူလိုင် ၂၀ ရက် ၁၈:၀၀ နာရီတွင် သီးသန့်အကန့် ကြိုတင်မှာယူထားပါသည်',
          readAt: null,
          createdAt: '2026-07-20T14:30:00Z',
          meta: { reservationId: 'RES-2026-015', guests: 6, table: 'VIP-1', customer: 'Daw Thida', phone: '+95 9 5123 4567', time: '18:00' }
        },
        {
          id: 'notif-004',
          type: 'invoice_issued',
          title: 'Monthly Subscription Invoice Ready',
          title_mm: 'လစဉ် ဝန်ဆောင်မှု ငွေတောင်းခံလွှာ ထွက်ရှိပါပြီ',
          body: 'Invoice #INV-2026-07 for July 2026 operations is now ready for review and payment.',
          body_mm: '၂၀၂၆ ဇူလိုင်လအတွက် လုပ်ငန်းလည်ပတ်မှု ပြေစာ #INV-2026-07 စစ်ဆေးပြီး ပေးချေနိုင်ပါပြီ',
          readAt: '2026-07-19T09:00:00Z',
          createdAt: '2026-07-19T08:30:00Z',
          meta: { invoiceId: 'INV-2026-07', amount: '150,000 MMK', period: 'July 2026' }
        },
        {
          id: 'notif-005',
          type: 'review_new',
          title: 'New 5-Star Customer Review',
          title_mm: 'ကြယ် ၅ ပွင့် သုံးသပ်ချက်အသစ် ရရှိပါသည်',
          body: '"Exceptional outdoor ambience and prompt table seating! The Burmese tea leaf salad was world-class."',
          body_mm: '"ဝရန်တာလေကောင်းလေသန့်နှင့် ဝန်ဆောင်မှု အလွန်ကောင်းမွန်ပါသည်။ လက်ဖက်သုပ် အထူးအရသာရှိပါသည်"',
          readAt: '2026-07-19T11:20:00Z',
          createdAt: '2026-07-19T11:00:00Z',
          meta: { rating: 5, author: 'Ma Hnin Yu', date: '2026-07-19' }
        },
        {
          id: 'notif-006',
          type: 'monthly_report',
          title: 'June Performance Summary Available',
          title_mm: 'ဇွန်လ စွမ်းဆောင်ရည် အစီရင်ခံစာ ရရှိနိုင်ပါပြီ',
          body: 'Your total June covers reached 1,420 guests with an average dining rating of 4.8/5.0.',
          body_mm: 'ဇွန်လအတွင်း စုစုပေါင်း ဧည့်သည် ၁,၄၂၀ ဦး လာရောက်ခဲ့ပြီး ပျမ်းမျှအဆင့်သတ်မှတ်ချက် ၄.၈/၅.၀ ရရှိခဲ့ပါသည်',
          readAt: '2026-07-18T10:00:00Z',
          createdAt: '2026-07-18T09:15:00Z',
          meta: { totalCovers: 1420, avgRating: '4.8', period: 'June 2026' }
        },
        {
          id: 'notif-007',
          type: 'system_maintenance',
          title: 'Scheduled System Maintenance Completed',
          title_mm: 'စနစ်ပုံမှန် စစ်ဆေးထိန်းသိမ်းမှု ပြီးဆုံးပါပြီ',
          body: 'Platform infrastructure optimization completed successfully. Real-time push latency improved by 45%.',
          body_mm: 'ပလက်ဖောင်း အခြေခံစနစ် အဆင့်မြှင့်တင်မှု ပြီးဆုံးပြီး အချိန်နှင့်တစ်ပြေးညီ ပေးပို့မှု ၄၅% ပိုမိုမြန်ဆန်လာပါသည်',
          readAt: '2026-07-16T04:00:00Z',
          createdAt: '2026-07-16T03:00:00Z',
          meta: { duration: '45 mins', status: 'Completed' }
        },
        {
          id: 'notif-008',
          type: 'feature_update',
          title: 'New Feature: Table QR Order Integration',
          title_mm: 'လုပ်ဆောင်ချက်အသစ်: စားပွဲ QR မှတစ်ဆင့် အော်ဒါမှာယူမှု',
          body: 'Shop managers can now print dynamic guest QR codes directly from the Floor Plan management screen.',
          body_mm: 'ဆိုင်မန်နေဂျာများသည် စားပွဲ QR ကုဒ်များကို Floor Plan မျက်နှာပြင်မှ တိုက်ရိုက် ပရင့်ထုတ်နိုင်ပါပြီ',
          readAt: '2026-07-15T12:00:00Z',
          createdAt: '2026-07-15T10:30:00Z',
          meta: { version: 'v2.4.0', screen: 'S-05' }
        }
      ];
    }
  }

  function setPlan(plan) {
    currentPlan = plan;
    try {
      localStorage.setItem('shop_current_plan', plan);
    } catch (e) {}
    if (typeof showToast === 'function') {
      showToast('info', 'Tier Simulator', `Active store tier set to: ${plan.toUpperCase()}`);
    }
    render();
  }

  function getFilteredList() {
    initDefaultData();
    let list = MockData.shopNotifications || [];

    // Filter by Tab
    if (activeTab !== 'all') {
      if (activeTab === 'announcements') {
        list = list.filter(n => ['announcement', 'feature_update', 'system_maintenance'].includes(n.type));
      } else {
        list = list.filter(n => TYPE_TAB[n.type] === activeTab);
      }
    }

    // Filter by Unread Only
    if (unreadOnly) {
      list = list.filter(n => !n.readAt);
    }

    // Filter by Search Query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter(n =>
        (n.title && n.title.toLowerCase().includes(q)) ||
        (n.title_mm && n.title_mm.toLowerCase().includes(q)) ||
        (n.body && n.body.toLowerCase().includes(q)) ||
        (n.body_mm && n.body_mm.toLowerCase().includes(q)) ||
        (n.meta && n.meta.customer && n.meta.customer.toLowerCase().includes(q)) ||
        (n.meta && n.meta.reservationId && n.meta.reservationId.toLowerCase().includes(q))
      );
    }

    return list;
  }

  // Bucket list into Today, Yesterday, Earlier
  function bucketByTime(list) {
    const today = [];
    const yesterday = [];
    const earlier = [];
    const refDate = getRefDate();
    
    // Calculate yesterday based on refDate
    let yesterdayDate = '2026-07-19';
    try {
      const d = new Date(refDate);
      d.setDate(d.getDate() - 1);
      yesterdayDate = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    } catch (e) {}

    list.forEach(n => {
      if (!n.createdAt) {
        earlier.push(n);
        return;
      }
      const itemDate = n.createdAt.split('T')[0];
      if (itemDate === refDate) {
        today.push(n);
      } else if (itemDate === yesterdayDate) {
        yesterday.push(n);
      } else {
        earlier.push(n);
      }
    });

    return { today, yesterday, earlier };
  }

  function formatRelativeTime(isoString) {
    if (!isoString) return '';
    const lang = (typeof I18n !== 'undefined') ? I18n.getLang() : 'en';
    if (typeof MockData !== 'undefined' && typeof MockData.formatNotifTime === 'function') {
      return MockData.formatNotifTime(isoString, lang);
    }
    try {
      const d = new Date(isoString);
      const hours = d.getHours().toString().padStart(2, '0');
      const mins = d.getMinutes().toString().padStart(2, '0');
      const timeStr = `${hours}:${mins}`;
      const itemDate = isoString.split('T')[0];
      const refDate = getRefDate();

      if (itemDate === refDate) {
        return `Today ${timeStr}`;
      } else {
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        return `${months[d.getMonth()]} ${d.getDate()}, ${timeStr}`;
      }
    } catch (e) {
      return MockData.timeAgo ? MockData.timeAgo(isoString) : '';
    }
  }

  function renderCard(n, lang) {
    const isUnread = !n.readAt;
    const tab = TYPE_TAB[n.type] || 'system';
    const iconName = TYPE_ICON_NAME[n.type] || 'bell';
    const categoryLabel = TYPE_CATEGORY_LABEL[n.type] || 'Notification';
    const title = lang === 'mm' ? (n.title_mm || n.title) : n.title;
    const body  = lang === 'mm' ? (n.body_mm  || n.body)  : n.body;
    const timeLabel = formatRelativeTime(n.createdAt);

    return `
      <div class="s20-card ${isUnread ? 's20-card--unread' : ''}"
           onclick="ScreenS20.openDrawer('${n.id}')"
           role="button"
           tabindex="0"
           aria-label="${title}">

        <div class="s20-card-icon s20-card-icon--${tab}">
          ${Components.icon(iconName, 20)}
        </div>

        <div class="s20-card-content">
          <div class="s20-card-head">
            <span class="s20-category-chip s20-category-chip--${tab}">${categoryLabel}</span>
            <span class="s20-card-title">${title}</span>
          </div>

          <div class="s20-card-body">
            ${body}
          </div>

          <div class="s20-card-meta">
            <span style="font-variant-numeric:tabular-nums; display:inline-flex; align-items:center; gap:4px;">
              ${Components.icon('clock', 13)} ${timeLabel}
            </span>

            <div class="s20-card-actions" onclick="event.stopPropagation();">
              <button type="button" class="s20-btn-quick" onclick="ScreenS20.openDrawer('${n.id}')">
                <span>${I18n.t('s20_quick_preview') || 'View Details'}</span> →
              </button>

              <button type="button"
                      class="s20-btn-icon-read"
                      title="${isUnread ? (I18n.t('s20_mark_read_single') || 'Mark as read') : (I18n.t('s20_mark_unread_single') || 'Mark as unread')}"
                      onclick="ScreenS20.toggleNotifRead('${n.id}')">
                ${Components.icon(isUnread ? 'check' : 'undo', 14)}
              </button>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function renderGroup(title, items, lang) {
    if (!items || items.length === 0) return '';
    return `
      <div class="s20-group-header">
        <span>${title}</span>
        <span style="font-variant-numeric:tabular-nums; opacity:0.8;">${items.length}</span>
      </div>
      <div>
        ${items.map(n => renderCard(n, lang)).join('')}
      </div>
    `;
  }

  function renderDrawer() {
    if (!selectedNotifId) return '';
    initDefaultData();
    const notif = MockData.shopNotifications.find(n => n.id === selectedNotifId);
    if (!notif) return '';

    const lang = I18n.getLang();
    const tab = TYPE_TAB[notif.type] || 'system';
    const iconName = TYPE_ICON_NAME[notif.type] || 'bell';
    const categoryLabel = TYPE_CATEGORY_LABEL[notif.type] || 'Notification';
    const title = lang === 'mm' ? (notif.title_mm || notif.title) : notif.title;
    const body  = lang === 'mm' ? (notif.body_mm  || notif.body)  : notif.body;
    const timeLabel = formatRelativeTime(notif.createdAt);
    const m = notif.meta || {};
    const isUnread = !notif.readAt;

    let metaContent = '';
    if (m.customer || m.reservationId) {
      metaContent = `
        <div class="s20-drawer__meta-grid">
          <div class="s20-drawer__meta-item">
            <span class="s20-drawer__meta-label">Guest Name</span>
            <span class="s20-drawer__meta-value">${m.customer || '—'}</span>
          </div>
          <div class="s20-drawer__meta-item">
            <span class="s20-drawer__meta-label">Reservation ID</span>
            <span class="s20-drawer__meta-value" style="font-family:monospace;">${m.reservationId || '—'}</span>
          </div>
          <div class="s20-drawer__meta-item">
            <span class="s20-drawer__meta-label">Party Size</span>
            <span class="s20-drawer__meta-value">${m.guests ? `${m.guests} Guests` : '—'}</span>
          </div>
          <div class="s20-drawer__meta-item">
            <span class="s20-drawer__meta-label">Assigned Table</span>
            <span class="s20-drawer__meta-value">${m.table || 'Unassigned'}</span>
          </div>
          <div class="s20-drawer__meta-item">
            <span class="s20-drawer__meta-label">Scheduled Time</span>
            <span class="s20-drawer__meta-value">${m.time || '19:00'}</span>
          </div>
          <div class="s20-drawer__meta-item">
            <span class="s20-drawer__meta-label">Contact Phone</span>
            <span class="s20-drawer__meta-value">${m.phone || '—'}</span>
          </div>
        </div>
      `;
    } else if (m.invoiceId) {
      metaContent = `
        <div class="s20-drawer__meta-grid">
          <div class="s20-drawer__meta-item">
            <span class="s20-drawer__meta-label">Invoice #</span>
            <span class="s20-drawer__meta-value" style="font-family:monospace;">${m.invoiceId}</span>
          </div>
          <div class="s20-drawer__meta-item">
            <span class="s20-drawer__meta-label">Total Amount</span>
            <span class="s20-drawer__meta-value" style="color:var(--color-success); font-weight:700;">${m.amount}</span>
          </div>
          <div class="s20-drawer__meta-item">
            <span class="s20-drawer__meta-label">Billing Period</span>
            <span class="s20-drawer__meta-value">${m.period}</span>
          </div>
          <div class="s20-drawer__meta-item">
            <span class="s20-drawer__meta-label">Payment Status</span>
            <span class="s20-drawer__meta-value">Pending Review</span>
          </div>
        </div>
      `;
    } else if (m.rating) {
      metaContent = `
        <div class="s20-drawer__meta-grid">
          <div class="s20-drawer__meta-item">
            <span class="s20-drawer__meta-label">Customer Rating</span>
            <span class="s20-drawer__meta-value" style="color:#b45309; font-weight:700;">
              ${Components.icon('star', 14)} ${m.rating} / 5.0
            </span>
          </div>
          <div class="s20-drawer__meta-item">
            <span class="s20-drawer__meta-label">Reviewer</span>
            <span class="s20-drawer__meta-value">${m.author || 'Verified Customer'}</span>
          </div>
        </div>
      `;
    }

    const navFn = TYPE_NAV[notif.type];
    const targetUrl = navFn ? navFn(m) : '/shop/ledger';

    return `
      <div class="s20-drawer-backdrop active" onclick="ScreenS20.closeDrawer()">
        <div class="s20-drawer" onclick="event.stopPropagation();">
          <div class="s20-drawer-handle"></div>

          <div class="s20-drawer__header">
            <div style="display:flex; align-items:center; gap:10px;">
              <div class="s20-card-icon s20-card-icon--${tab}" style="width:36px; height:36px;">
                ${Components.icon(iconName, 18)}
              </div>
              <div>
                <span class="s20-category-chip s20-category-chip--${tab}">${categoryLabel}</span>
                <div style="font-size:11.5px; color:var(--color-outline); margin-top:2px;">
                  ${timeLabel}
                </div>
              </div>
            </div>

            <button type="button" class="btn btn-ghost btn-sm" onclick="ScreenS20.closeDrawer()" aria-label="Close">
              ${Components.icon('x', 18)}
            </button>
          </div>

          <div class="s20-drawer__body">
            <div>
              <h2 style="font-size:18px; font-weight:700; color:var(--color-primary); line-height:1.3; margin:0 0 8px 0;">
                ${title}
              </h2>
              <p style="font-size:14px; color:var(--color-on-surface-variant); line-height:1.6; margin:0;">
                ${body}
              </p>
            </div>

            ${metaContent}

            <div style="background:var(--color-surface-dim); border:1px solid var(--color-surface-container-high); border-radius:var(--radius-lg); padding:12px 14px; font-size:12px; color:var(--color-on-surface-variant); line-height:1.5;">
              <span style="font-weight:600; color:var(--color-primary); display:flex; align-items:center; gap:5px; margin-bottom:4px;">
                ${Components.icon('shield', 14)} Operational Integrity Guarantee
              </span>
              This in-app event notification is synchronized via real-time WebSocket stream and committed to the store operational ledger.
            </div>
          </div>

          <div class="s20-drawer__footer">
            <button type="button"
                    class="btn btn-secondary btn-sm"
                    onclick="ScreenS20.toggleNotifRead('${notif.id}')">
              ${Components.icon(isUnread ? 'check' : 'undo', 14)}
              <span>${isUnread ? (I18n.t('s20_mark_read_single') || 'Mark as read') : (I18n.t('s20_mark_unread_single') || 'Mark as unread')}</span>
            </button>

            <button type="button"
                    class="btn btn-primary btn-sm"
                    onclick="ScreenS20.closeDrawer(); Router.navigate('${targetUrl}')">
              <span>${I18n.t('s20_take_action') || 'Open in Booking Ledger'}</span>
              ${Components.icon('arrowRight', 14)}
            </button>
          </div>
        </div>
      </div>
    `;
  }

  function render() {
    initDefaultData();
    try {
      currentPlan = localStorage.getItem('shop_current_plan') || 'pkg1';
    } catch (e) {}

    const lang = I18n.getLang();
    const all = MockData.shopNotifications;
    const filtered = getFilteredList();
    const visible = filtered.slice(0, visibleCount);
    const hasMore = filtered.length > visibleCount;

    // Time-based chronological bucketing
    const { today, yesterday, earlier } = bucketByTime(visible);

    // Unread counts per channel
    const unreadCounts = {
      all:           all.filter(n => !n.readAt).length,
      bookings:      all.filter(n => TYPE_TAB[n.type] === 'bookings' && !n.readAt).length,
      billing:       all.filter(n => TYPE_TAB[n.type] === 'billing'  && !n.readAt).length,
      reviews:       all.filter(n => TYPE_TAB[n.type] === 'reviews'  && !n.readAt).length,
      system:        all.filter(n => TYPE_TAB[n.type] === 'system'   && !n.readAt).length,
      announcements: all.filter(n => ['announcement', 'feature_update', 'system_maintenance'].includes(n.type) && !n.readAt).length,
    };

    const todayAlertsCount = all.filter(n => n.createdAt && n.createdAt.split('T')[0] === getRefDate()).length;
    const urgentCount = unreadCounts.bookings;

    // Register State Dock Demo Scenarios (Rule 12 compliant)
    const demoStates = {
      screenId: 'S-53',
      title: 'Notification Center (S-53) States',
      currentState: () => currentPlan.toUpperCase(),
      actions: [
        {
          label: 'Simulate Realtime Booking Alert',
          icon: 'sparkles',
          primary: true,
          action: () => ScreenS20.simulateNewBookingNotif()
        },
        {
          label: 'Toggle Tier (Pkg 1 / Pkg 2)',
          icon: 'sliders',
          action: () => {
            const next = currentPlan === 'pkg1' ? 'pkg2' : 'pkg1';
            ScreenS20.setPlan(next);
          }
        },
        {
          label: 'Reset / Populate Demo Notifications',
          icon: 'refresh',
          action: () => ScreenS20.populateDemoData()
        },
        {
          label: 'Toggle Mark All Read / Unread',
          icon: 'checkCircle',
          action: () => {
            if (unreadCounts.all > 0) {
              ScreenS20.markAllRead();
            } else {
              MockData.shopNotifications.forEach(n => { n.readAt = null; });
              render();
            }
          }
        }
      ]
    };

    if (typeof StateDock !== 'undefined') {
      StateDock.setStates(demoStates);
    }

    // Channel definitions
    const channels = [
      { key: 'all',           label: I18n.t('s20_tab_all') || 'All',            icon: 'home' },
      { key: 'bookings',      label: I18n.t('s20_tab_bookings') || 'Bookings',  icon: 'calendar' },
      { key: 'billing',       label: I18n.t('s20_tab_billing') || 'Billing',    icon: 'fileText' },
      { key: 'reviews',       label: I18n.t('s20_tab_reviews') || 'Reviews',    icon: 'star' },
      { key: 'system',        label: I18n.t('s20_tab_system') || 'System',      icon: 'settings' },
    ];

    // Left Hub Sidebar HTML
    const hubSidebarHtml = `
      <aside class="s20-hub-sidebar" role="complementary">
        <!-- Summary KPI Card -->
        <div class="s20-kpi-summary-card">
          <div style="font-size:12px; font-weight:700; text-transform:uppercase; letter-spacing:0.04em; color:var(--color-outline);">
            ${I18n.t('s20_hub_summary') || 'Notification Overview'}
          </div>

          <div class="s20-kpi-row">
            <div class="s20-kpi-cell ${unreadCounts.all > 0 ? 's20-kpi-cell--highlight' : ''}">
              <div class="s20-kpi-cell__val">${unreadCounts.all}</div>
              <div class="s20-kpi-cell__label">${I18n.t('s20_total_unread') || 'Total Unread'}</div>
            </div>

            <div class="s20-kpi-cell">
              <div class="s20-kpi-cell__val">${todayAlertsCount}</div>
              <div class="s20-kpi-cell__label">${I18n.t('s20_today_alerts') || "Today's Alerts"}</div>
            </div>
          </div>

          ${urgentCount > 0 ? `
            <div style="margin-top:12px; padding:8px 10px; background:rgba(239, 68, 68, 0.08); border:1px solid rgba(239, 68, 68, 0.2); border-radius:var(--radius-md); font-size:12px; color:var(--color-error); display:flex; align-items:center; gap:6px;">
              ${Components.icon('alertCircle', 14)}
              <span><strong>${urgentCount}</strong> ${I18n.t('s20_urgent_action') || 'Action Required'}</span>
            </div>
          ` : ''}
        </div>

        <!-- Channel Filter Navigation -->
        <nav class="s20-channels-card" aria-label="Notification channels">
          <div style="font-size:11px; font-weight:700; text-transform:uppercase; letter-spacing:0.04em; color:var(--color-outline); padding:4px 8px 8px;">
            ${I18n.t('s20_channels') || 'Notification Channels'}
          </div>

          <div style="display:flex; flex-direction:column; gap:2px;">
            ${channels.map(c => `
              <div class="s20-channel-item ${activeTab === c.key ? 'active' : ''}"
                   onclick="ScreenS20.setTab('${c.key}')"
                   role="button"
                   tabindex="0">
                <div class="s20-channel-item__left">
                  ${Components.icon(c.icon, 16)}
                  <span>${c.label}</span>
                </div>
                <span class="s20-channel-badge ${unreadCounts[c.key] > 0 ? 's20-channel-badge--unread' : ''}">
                  ${unreadCounts[c.key] > 0 ? unreadCounts[c.key] : all.filter(n => c.key === 'all' ? true : TYPE_TAB[n.type] === c.key).length}
                </span>
              </div>
            `).join('')}
          </div>
        </nav>

        <!-- Quick Preferences Launcher Card -->
        <div class="s20-channels-card">
          <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:8px;">
            <span style="font-size:12px; font-weight:600; color:var(--color-on-surface); display:flex; align-items:center; gap:6px;">
              ${Components.icon('settings', 14)} ${I18n.t('s20_preferences_title') || 'Delivery Settings'}
            </span>
          </div>
          <p style="font-size:11.5px; color:var(--color-outline); margin:0 0 10px 0; line-height:1.45;">
            ${I18n.t('s20_preferences_desc') || 'Configure alert triggers, sound and push settings.'}
          </p>
          <button type="button" class="btn btn-secondary btn-sm" style="width:100%; justify-content:center;" onclick="ScreenS20.showNotificationPreferencesModal()">
            ${Components.icon('settings', 14)} <span>Configure</span>
          </button>
        </div>

        <!-- Realtime Status Widget -->
        <div class="s20-hub-status-card">
          <span style="display:inline-flex; align-items:center; gap:6px;">
            <span style="width:8px; height:8px; background:#22c55e; border-radius:50%; box-shadow:0 0 0 3px rgba(34, 197, 94, 0.2);"></span>
            <span>Realtime Live Stream</span>
          </span>
          <span style="font-family:monospace; font-size:11px; color:var(--color-outline);">ONLINE</span>
        </div>
      </aside>
    `;

    // Mobile Category Tabs Scroller
    const mobileTabsHtml = `
      <div class="s20-mobile-tabs-container">
        <div class="s20-mobile-tabs">
          ${channels.map(c => `
            <div class="s20-mobile-pill ${activeTab === c.key ? 'active' : ''}"
                 onclick="ScreenS20.setTab('${c.key}')"
                 role="button"
                 tabindex="0">
              ${Components.icon(c.icon, 14)}
              <span>${c.label}</span>
              ${unreadCounts[c.key] > 0 ? `
                <span class="s20-channel-badge s20-channel-badge--unread" style="font-size:10px; padding:1px 5px;">
                  ${unreadCounts[c.key]}
                </span>
              ` : ''}
            </div>
          `).join('')}
        </div>
      </div>
    `;

    // Action Toolbar HTML
    const toolbarHtml = `
      <div class="s20-toolbar">
        <div class="s20-toolbar__left">
          <!-- Search Box -->
          <div class="s20-search-box">
            ${Components.icon('search', 15)}
            <input type="text"
                   id="s20-search-input"
                   placeholder="${I18n.t('s20_search_placeholder') || 'Search notifications...'}"
                   value="${searchQuery}"
                   oninput="ScreenS20.setSearchQuery(this.value)">
            ${searchQuery ? `
              <button type="button" style="background:none; border:none; cursor:pointer; color:var(--color-outline);" onclick="ScreenS20.setSearchQuery('')">
                ${Components.icon('x', 14)}
              </button>
            ` : ''}
          </div>

          <!-- Unread Only Toggle Pill -->
          <div class="s20-unread-toggle ${unreadOnly ? 'active' : ''}"
               onclick="ScreenS20.toggleUnreadOnly()"
               role="button"
               tabindex="0">
            ${Components.icon(unreadOnly ? 'checkCircle' : 'slash', 13)}
            <span>${I18n.t('s20_unread_only') || 'Unread Only'}</span>
            ${unreadCounts.all > 0 ? `
              <span style="background:${unreadOnly ? 'rgba(255,255,255,0.25)' : 'var(--color-outline-variant)'}; color:${unreadOnly ? '#fff' : 'var(--color-on-surface)'}; padding:1px 6px; border-radius:10px; font-size:10.5px;">
                ${unreadCounts.all}
              </span>
            ` : ''}
          </div>
        </div>

        <div class="s20-toolbar__right">
          <button type="button" class="btn btn-ghost btn-sm" onclick="ScreenS20.showNotificationPreferencesModal()" title="Delivery Preferences">
            ${Components.icon('settings', 14)}
            <span class="s01-hide-mobile">Preferences</span>
          </button>

          ${unreadCounts.all > 0 ? `
            <button type="button" class="btn btn-secondary btn-sm" onclick="ScreenS20.markAllRead()">
              ${Components.icon('check', 14)}
              <span>${I18n.t('s20_mark_all_read') || 'Mark All as Read'}</span>
            </button>
          ` : ''}
        </div>
      </div>
    `;

    // Notification Feed Items
    let feedHtml = '';
    if (visible.length === 0) {
      feedHtml = `
        <div style="padding:48px 24px; text-align:center;">
          ${Components.emptyState('bell',
            I18n.t('no_notifications') || 'No Notifications',
            I18n.t('s20_no_notifs') || 'No notifications in this category yet.'
          )}
        </div>
      `;
    } else {
      feedHtml = `
        ${renderGroup(I18n.t('s20_filter_today') || 'Today', today, lang)}
        ${renderGroup(I18n.t('s20_filter_yesterday') || 'Yesterday', yesterday, lang)}
        ${renderGroup(I18n.t('s20_filter_earlier') || 'Earlier', earlier, lang)}

        <div style="text-align:center; padding:16px 20px; border-top:1px solid var(--color-surface-container-high);">
          ${hasMore
            ? `<button type="button" class="btn btn-ghost btn-sm" onclick="ScreenS20.loadMore()">
                 ${I18n.t('s20_load_more', { n: PAGE_SIZE }) || `Load ${PAGE_SIZE} more`} ↓
               </button>`
            : `<span style="font-size:11.5px; color:var(--color-outline);">
                 ${I18n.t('s20_end_of_notifs') || '— End of notifications —'}
               </span>`}
        </div>
      `;
    }

    // Page layout content
    const content = `
      ${Components.pageHeader(
        I18n.t('s20_notification_center') || 'Shop Notification Center',
        I18n.t('s20_subtitle') || 'Bookings, Billing, Reviews & System Announcements'
      )}

      <!-- Responsive 2-Column Hub Workspace -->
      <div class="s20-workspace">
        ${hubSidebarHtml}

        <main class="s20-feed-panel" role="main">
          ${mobileTabsHtml}
          ${toolbarHtml}
          <div>
            ${feedHtml}
          </div>
        </main>
      </div>

      <!-- Slide-Over Inspection Drawer / Bottom Sheet -->
      ${renderDrawer()}
    `;

    App.renderAdminPage(
      'shop',
      I18n.t('sidebar_shop_notifications') || 'Notifications',
      content
    );
  }

  function setTab(tab) {
    activeTab = tab;
    visibleCount = PAGE_SIZE;
    render();
  }

  function toggleUnreadOnly() {
    unreadOnly = !unreadOnly;
    visibleCount = PAGE_SIZE;
    render();
  }

  function setSearchQuery(q) {
    searchQuery = q || '';
    visibleCount = PAGE_SIZE;
    render();
    const input = document.getElementById('s20-search-input');
    if (input) {
      input.focus();
      input.selectionStart = input.selectionEnd = input.value.length;
    }
  }

  function loadMore() {
    visibleCount += PAGE_SIZE;
    render();
  }

  function openDrawer(id) {
    selectedNotifId = id;
    const notif = MockData.shopNotifications.find(n => n.id === id);
    if (notif && !notif.readAt) {
      notif.readAt = new Date().toISOString();
    }
    render();
  }

  function closeDrawer() {
    selectedNotifId = null;
    render();
  }

  function toggleNotifRead(id) {
    const notif = MockData.shopNotifications.find(n => n.id === id);
    if (!notif) return;
    notif.readAt = notif.readAt ? null : new Date().toISOString();
    render();
  }

  function markAllRead() {
    MockData.shopNotifications.forEach(n => {
      n.readAt = new Date().toISOString();
    });
    if (typeof showToast === 'function') {
      showToast('success',
        I18n.t('s20_toast_all_read_title') || 'Marked All as Read',
        I18n.t('s20_toast_all_read_msg') || 'All notifications have been marked as read.');
    }
    render();
  }

  function handleNotifClick(id) {
    openDrawer(id);
  }

  function populateDemoData() {
    MockData.shopNotifications = [];
    initDefaultData();
    if (typeof showToast === 'function') {
      showToast('info', 'Demo Notifications Reset', 'Default notification dataset has been restored.');
    }
    render();
  }

  function simulateNewBookingNotif() {
    const names = ['U Kyaw Kyaw', 'Daw Thida', 'Ko Myo Htut', 'Ma Myat Thu Zar', 'Ko Min Min', 'Daw Khin Win'];
    const namesMm = ['ဦးကျော်ကျော်', 'ဒေါ်သီတာ', 'ကိုမျိုးထွဋ်', 'မမြတ်သူဇာ', 'ကိုမင်းမင်း', 'ဒေါ်ခင်ဝင်း'];
    const rIdx = Math.floor(Math.random() * names.length);
    const randomName = names[rIdx];
    const randomNameMm = namesMm[rIdx];
    const guests = Math.floor(Math.random() * 5) + 1;
    const times = ['18:00', '18:30', '19:00', '19:30', '20:00'];
    const randomTime = times[Math.floor(Math.random() * times.length)];
    const resId = 'RES-LIVE-' + Math.floor(Math.random() * 9000 + 1000);
    const tableId = `T-0${Math.floor(Math.random() * 8 + 1)}`;

    MockData.shopNotifications.unshift({
      id: 'sim-' + Date.now(),
      type: 'shop_new_booking',
      title: 'New Online Reservation',
      title_mm: 'အွန်လိုင်း ဘွတ်ကင်အသစ် ရောက်ရှိလာပါသည်',
      body: `${randomName} made a reservation (${resId}) for ${guests} guest${guests > 1 ? 's' : ''} tonight at ${randomTime}. Table: ${tableId}.`,
      body_mm: `${randomNameMm} မှ ဧည့်သည် ${guests} ဦးအတွက် ညနေ ${randomTime} နာရီ ဘွတ်ကင် (${resId}) ပြုလုပ်ထားပါသည်။ စားပွဲ: ${tableId}`,
      readAt: null,
      createdAt: new Date().toISOString(),
      meta: { reservationId: resId, guests, table: tableId, customer: randomName, time: randomTime }
    });

    if (typeof showToast === 'function') {
      showToast('info',
        I18n.t('s20_toast_realtime_title') || 'Incoming Booking Alert',
        I18n.t('s20_toast_realtime_msg', { name: randomName }) || `New booking from ${randomName} received.`
      );
    }
    render();
  }

  function showNotificationPreferencesModal() {
    const vol = notificationPrefs.volume !== undefined ? notificationPrefs.volume : 75;

    const modalHtml = `
      <div style="display:flex; flex-direction:column; gap:20px; max-height:75vh; overflow-y:auto; padding-right:4px;">
        <!-- 1. OPERATIONAL DELIVERY CHANNELS -->
        <div>
          <h4 style="font-size:12px; font-weight:700; text-transform:uppercase; letter-spacing:0.05em; color:var(--color-outline); margin-bottom:10px;">
            Operational Delivery Triggers
          </h4>
          <div style="display:flex; flex-direction:column; gap:8px;">
            <label style="display:flex; align-items:center; justify-content:space-between; padding:10px 14px; background:var(--color-surface-dim); border:1px solid var(--color-surface-container-high); border-radius:var(--radius-md); cursor:pointer;">
              <div>
                <div style="font-size:13px; font-weight:600; color:var(--color-on-surface);">New Reservation Alerts</div>
                <div style="font-size:11.5px; color:var(--color-outline);">Instant visual alert on incoming online reservations</div>
              </div>
              <input type="checkbox" id="pref-booking" ${notificationPrefs.newBooking ? 'checked' : ''} style="width:18px; height:18px; accent-color:var(--color-primary);">
            </label>

            <label style="display:flex; align-items:center; justify-content:space-between; padding:10px 14px; background:var(--color-surface-dim); border:1px solid var(--color-surface-container-high); border-radius:var(--radius-md); cursor:pointer;">
              <div>
                <div style="font-size:13px; font-weight:600; color:var(--color-on-surface);">Cancellations & Modifications</div>
                <div style="font-size:11.5px; color:var(--color-outline);">Immediate notice when a diner cancels or modifies booking</div>
              </div>
              <input type="checkbox" id="pref-cancel" ${notificationPrefs.cancellation ? 'checked' : ''} style="width:18px; height:18px; accent-color:var(--color-primary);">
            </label>

            <label style="display:flex; align-items:center; justify-content:space-between; padding:10px 14px; background:var(--color-surface-dim); border:1px solid var(--color-surface-container-high); border-radius:var(--radius-md); cursor:pointer;">
              <div>
                <div style="font-size:13px; font-weight:600; color:var(--color-on-surface);">Daily Morning Digest (08:00 AM)</div>
                <div style="font-size:11.5px; color:var(--color-outline);">Pre-shift summary of day's booked covers and tables</div>
              </div>
              <input type="checkbox" id="pref-digest" ${notificationPrefs.dailyDigest ? 'checked' : ''} style="width:18px; height:18px; accent-color:var(--color-primary);">
            </label>
          </div>
        </div>

        <!-- 2. IN-STORE SOUND & CHIMES SUITE -->
        <div style="border-top:1px solid var(--color-surface-container-high); padding-top:16px;">
          <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:12px;">
            <div>
              <h4 style="font-size:13px; font-weight:700; color:var(--color-on-surface); margin:0; display:flex; align-items:center; gap:6px;">
                <span>${Components.icon('bell', 15)}</span>
                <span>In-Store Audio Chimes & Sound Alerts</span>
              </h4>
              <p style="font-size:11.5px; color:var(--color-outline); margin:2px 0 0;">
                Harmonic sine bell chimes synthesized in browser (100% offline ready)
              </p>
            </div>
            <label style="display:inline-flex; align-items:center; gap:6px; cursor:pointer; font-size:12px; font-weight:700; color:var(--color-primary);">
              <input type="checkbox" id="pref-sound" ${notificationPrefs.soundAlerts ? 'checked' : ''} style="width:18px; height:18px; accent-color:var(--color-primary);">
              <span>Enable Sound</span>
            </label>
          </div>

          <!-- Volume Slider Control -->
          <div style="background:var(--color-surface-dim); border:1px solid var(--color-surface-container-high); border-radius:var(--radius-md); padding:12px 14px; margin-bottom:12px;">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
              <span style="font-size:12.5px; font-weight:600; color:var(--color-on-surface);">Master Sound Volume</span>
              <span id="pref-vol-label" style="font-size:12px; font-weight:700; color:var(--color-primary); font-family:monospace;">${vol}%</span>
            </div>
            <input type="range" id="pref-sound-vol" min="0" max="100" value="${vol}"
                   style="width:100%; accent-color:var(--color-primary); cursor:pointer;"
                   oninput="document.getElementById('pref-vol-label').textContent = this.value + '%'">
          </div>

          <!-- Sound Tone Profiles with Test Play -->
          <div style="display:flex; flex-direction:column; gap:8px;">
            <!-- New Booking Sound -->
            <div style="display:flex; align-items:center; justify-content:space-between; padding:10px 14px; background:var(--color-surface); border:1px solid var(--color-surface-container-high); border-radius:var(--radius-md);">
              <div style="display:flex; align-items:center; gap:10px;">
                <input type="checkbox" id="pref-sound-booking" ${notificationPrefs.newBookingSound !== false ? 'checked' : ''} style="width:16px; height:16px; accent-color:var(--color-primary);">
                <div>
                  <div style="font-size:12.5px; font-weight:600; color:var(--color-on-surface);">New Reservation Chime</div>
                  <div style="font-size:11px; color:var(--color-outline);">Beloved rising harmonic double chime (880Hz → 1320Hz)</div>
                </div>
              </div>
              <button type="button" class="btn btn-secondary btn-sm" style="padding:4px 10px; font-size:11.5px;" onclick="if(typeof LiveStreamEngine!=='undefined') LiveStreamEngine.playChime('new_booking', true);">
                ${Components.icon('play', 12)}
                <span>Test Play</span>
              </button>
            </div>

            <!-- Check-in Sound -->
            <div style="display:flex; align-items:center; justify-content:space-between; padding:10px 14px; background:var(--color-surface); border:1px solid var(--color-surface-container-high); border-radius:var(--radius-md);">
              <div style="display:flex; align-items:center; gap:10px;">
                <input type="checkbox" id="pref-sound-checkin" ${notificationPrefs.checkinSound !== false ? 'checked' : ''} style="width:16px; height:16px; accent-color:var(--color-primary);">
                <div>
                  <div style="font-size:12.5px; font-weight:600; color:var(--color-on-surface);">Guest Check-in Ping</div>
                  <div style="font-size:11px; color:var(--color-outline);">Welcoming bright bell ping (1046Hz, C6)</div>
                </div>
              </div>
              <button type="button" class="btn btn-secondary btn-sm" style="padding:4px 10px; font-size:11.5px;" onclick="if(typeof LiveStreamEngine!=='undefined') LiveStreamEngine.playChime('check_in', true);">
                ${Components.icon('play', 12)}
                <span>Test Play</span>
              </button>
            </div>

            <!-- Cancellation Sound -->
            <div style="display:flex; align-items:center; justify-content:space-between; padding:10px 14px; background:var(--color-surface); border:1px solid var(--color-surface-container-high); border-radius:var(--radius-md);">
              <div style="display:flex; align-items:center; gap:10px;">
                <input type="checkbox" id="pref-sound-cancel" ${notificationPrefs.cancelSound !== false ? 'checked' : ''} style="width:16px; height:16px; accent-color:var(--color-primary);">
                <div>
                  <div style="font-size:12.5px; font-weight:600; color:var(--color-on-surface);">Cancellation Alert</div>
                  <div style="font-size:11px; color:var(--color-outline);">Soft caution downward two-tone (880Hz → 659Hz)</div>
                </div>
              </div>
              <button type="button" class="btn btn-secondary btn-sm" style="padding:4px 10px; font-size:11.5px;" onclick="if(typeof LiveStreamEngine!=='undefined') LiveStreamEngine.playChime('cancellation', true);">
                ${Components.icon('play', 12)}
                <span>Test Play</span>
              </button>
            </div>

            <!-- Table Cleared / Info Sound -->
            <div style="display:flex; align-items:center; justify-content:space-between; padding:10px 14px; background:var(--color-surface); border:1px solid var(--color-surface-container-high); border-radius:var(--radius-md);">
              <div style="display:flex; align-items:center; gap:10px;">
                <input type="checkbox" id="pref-sound-info" ${notificationPrefs.infoSound !== false ? 'checked' : ''} style="width:16px; height:16px; accent-color:var(--color-primary);">
                <div>
                  <div style="font-size:12.5px; font-weight:600; color:var(--color-on-surface);">Table Cleared / Info Tone</div>
                  <div style="font-size:11px; color:var(--color-outline);">Gentle high bell chime (1320Hz, E6)</div>
                </div>
              </div>
              <button type="button" class="btn btn-secondary btn-sm" style="padding:4px 10px; font-size:11.5px;" onclick="if(typeof LiveStreamEngine!=='undefined') LiveStreamEngine.playChime('table_cleared', true);">
                ${Components.icon('play', 12)}
                <span>Test Play</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    `;

    Components.modal({
      id: 's20-preferences-modal',
      size: 'lg',
      title: 'Notification & Audio Chimes Preferences',
      content: modalHtml,
      confirmText: 'Save Preferences',
      onConfirm: () => {
        const b = document.getElementById('pref-booking');
        const c = document.getElementById('pref-cancel');
        const d = document.getElementById('pref-digest');
        const s = document.getElementById('pref-sound');
        const volInput = document.getElementById('pref-sound-vol');
        const sB = document.getElementById('pref-sound-booking');
        const sC = document.getElementById('pref-sound-checkin');
        const sX = document.getElementById('pref-sound-cancel');
        const sI = document.getElementById('pref-sound-info');

        if (b) notificationPrefs.newBooking = b.checked;
        if (c) notificationPrefs.cancellation = c.checked;
        if (d) notificationPrefs.dailyDigest = d.checked;
        if (s) notificationPrefs.soundAlerts = s.checked;
        if (volInput) notificationPrefs.volume = parseInt(volInput.value, 10);
        if (sB) notificationPrefs.newBookingSound = sB.checked;
        if (sC) notificationPrefs.checkinSound = sC.checked;
        if (sX) notificationPrefs.cancelSound = sX.checked;
        if (sI) notificationPrefs.infoSound = sI.checked;

        try {
          localStorage.setItem('shop_notification_prefs', JSON.stringify(notificationPrefs));
        } catch (e) {}

        // Play confirmation chime
        if (notificationPrefs.soundAlerts && typeof LiveStreamEngine !== 'undefined' && LiveStreamEngine.playChime) {
          LiveStreamEngine.playChime('new_booking');
        }

        if (typeof showToast === 'function') {
          showToast('success', 'Preferences Saved', 'Notification delivery and chime settings updated successfully.');
        }
      }
    });
  }

  return {
    render,
    setTab,
    setPlan,
    loadMore,
    markAllRead,
    handleNotifClick,
    simulateNewBookingNotif,
    showNotificationPreferencesModal,
    openDrawer,
    closeDrawer,
    toggleUnreadOnly,
    setSearchQuery,
    toggleNotifRead,
    populateDemoData
  };
})();

if (typeof window !== 'undefined') {
  window.ScreenS20 = ScreenS20;

  window.addEventListener('ez-notification-received', () => {
    const hash = window.location.hash || '';
    if (hash.includes('/shop/notifications')) {
      ScreenS20.render();
    }
  });
}

/* ============================================================
   EzBookNow Mock Data — Realistic dummy data
   ============================================================ */

const MockData = (() => {
  // === Dynamic Clock & Time Machine Submodule ===
  const Clock = {
    _offsetMs: 0,
    _speed: 1, // 1 = real-time, 10 = 10x, 60 = 60x, 0 = paused

    init() {
      try {
        const saved = sessionStorage.getItem('ez_sim_clock_offset');
        if (saved !== null) this._offsetMs = parseInt(saved, 10) || 0;
        const savedSpeed = sessionStorage.getItem('ez_sim_clock_speed');
        if (savedSpeed !== null) this._speed = parseInt(savedSpeed, 10) || 1;
      } catch (e) {}
    },

    getSimulatedNow() {
      return new Date(Date.now() + this._offsetMs);
    },

    getBusinessDate() {
      const d = this.getSimulatedNow();
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      return `${y}-${m}-${day}`;
    },

    getSimulatedTimeStr() {
      const d = this.getSimulatedNow();
      const h = String(d.getHours()).padStart(2, '0');
      const m = String(d.getMinutes()).padStart(2, '0');
      return `${h}:${m}`;
    },

    setTimeTravel(targetDateStr, targetTimeStr = '12:30') {
      const [y, m, d] = targetDateStr.split('-').map(Number);
      const [hr, min] = targetTimeStr.split(':').map(Number);
      const targetDt = new Date(y, m - 1, d, hr, min, 0);
      this._offsetMs = targetDt.getTime() - Date.now();
      try {
        sessionStorage.setItem('ez_sim_clock_offset', String(this._offsetMs));
      } catch (e) {}
      this._notifyChange();
    },

    jumpToLunchRush() {
      const today = this.getBusinessDate();
      this.setTimeTravel(today, '12:30');
    },

    jumpToDinnerRush() {
      const today = this.getBusinessDate();
      this.setTimeTravel(today, '19:30');
    },

    jumpToTomorrow() {
      const d = this.getSimulatedNow();
      d.setDate(d.getDate() + 1);
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      this.setTimeTravel(`${y}-${m}-${day}`, '19:00');
    },

    resetToRealTime() {
      this._offsetMs = 0;
      this._speed = 1;
      try {
        sessionStorage.removeItem('ez_sim_clock_offset');
        sessionStorage.removeItem('ez_sim_clock_speed');
      } catch (e) {}
      this._notifyChange();
    },

    setSpeed(speed) {
      this._speed = speed;
      try {
        sessionStorage.setItem('ez_sim_clock_speed', String(speed));
      } catch (e) {}
    },

    getSpeed() {
      return this._speed;
    },

    _notifyChange() {
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('ez-clock-changed', {
          detail: {
            now: this.getSimulatedNow(),
            businessDate: this.getBusinessDate(),
            timeStr: this.getSimulatedTimeStr()
          }
        }));
      }
    }
  };

  Clock.init();

  // === Restaurants ===
  const restaurants = [
    {
      id: 'r1', name: 'The Glass Pavilion', name_mm: 'မှန်ခန်းမ',
      slug: 'the-glass-pavilion',
      cuisine: 'Fine Dining', cuisine_mm: 'အဆင့်မြင့်စားသောက်ဆိုင်',
      area: 'Bahan', area_mm: 'ဗဟန်း', rating: 4.8, reviewCount: 234,
      priceRange: '25,000 - 80,000', image: Paths.image('glass_pavilion.png'),
      logo_url: Paths.image('glass_pavilion.png'),
      cover_image_url: Paths.image('glass_pavilion.png'),
      brand_color: '#0f4c5c',
      images: [
        Paths.image('glass_pavilion.png'),
        Paths.image('about_banner.png'),
        Paths.image('menu_item_1.png')
      ],
      description: 'Award-winning fine dining with panoramic city views. Our chef creates innovative fusion dishes blending traditional Myanmar flavors with modern techniques.',
      description_mm: 'မြို့ပြမြင်ကွင်းကျယ်ပါသော ဆုရ အဆင့်မြင့်စားသောက်ဆိုင်။ မြန်မာ့ရိုးရာအရသာနှင့် ခေတ်မီနည်းပညာများကို ပေါင်းစပ်ထားသော ဆန်းသစ်ဟင်းလျာများ ဖန်တီးပါသည်။',
      hours: '11:00 AM - 10:00 PM', isOpen: true, status: 'active',
      phone: '+95 9 123 456 789', address: '123 Inya Road, Bahan Township, Yangon',
      menuItems: [
        { name: 'Crispy Soft Shell Crab', name_mm: 'ဂဏန်းပျော့ကြော်', category_name: 'Appetizers', price: 32000 },
        { name: 'Grilled Lobster', name_mm: 'ကင်ထားသော ကျောက်ပုစွန်', category_name: 'Main Dishes', price: 45000 },
        { name: 'Australian Wagyu Ribeye', name_mm: 'ဝါဂျူးအမဲသားစတိတ်', category_name: 'Main Dishes', price: 75000 },
        { name: 'Truffle Mushroom Fettuccine', name_mm: 'မှိုခေါက်ဆွဲ', category_name: 'Noodles & Pasta', price: 22000 },
        { name: 'Spicy Seafood Tom Yum Fried Rice', name_mm: 'တုံယမ်းထမင်းကြော်', category_name: 'Rice Dishes', price: 18500 },
        { name: 'Seafood Chowder', name_mm: 'ပင်လယ်စာဟင်းချိုခွက်', category_name: 'Soups', price: 24000 },
        { name: 'Molten Dark Chocolate Lava Cake', name_mm: 'ချောကလက်လာဗာကိတ်', category_name: 'Desserts', price: 14000 },
        { name: 'Signature Passionfruit Mojito', name_mm: 'မိုဟီတိုဖျော်ရည်', category_name: 'Beverages & Drinks', price: 12000 }
      ]
    },
    {
      id: 'r2', name: 'Golden Mandalay', name_mm: 'ရွှေမန္တလေး',
      cuisine: 'Myanmar Traditional', cuisine_mm: 'မြန်မာ့ရိုးရာ',
      area: 'Kamayut', area_mm: 'ကမာရွတ်', rating: 4.6, reviewCount: 189,
      priceRange: '8,000 - 25,000', image: Paths.image('golden_mandalay.png'),
      images: [Paths.image('golden_mandalay.png')],
      description: 'Authentic Myanmar cuisine in a traditional setting. Experience the rich flavors of Burmese home cooking.',
      description_mm: 'ရိုးရာပတ်ဝန်းကျင်တွင် စစ်မှန်သော မြန်မာအစားအသောက်။ မြန်မာ့အိမ်ချက်ဟင်းလျာ အရသာကြွယ်ဝမှုကို ခံစားပါ။',
      hours: '10:00 AM - 9:00 PM', isOpen: true, status: 'active',
      phone: '+95 9 234 567 890', address: '45 University Avenue, Kamayut',
      menuItems: [
        { name: 'Mohinga', name_mm: 'မုန့်ဟင်းခါး', price: 3000 },
        { name: 'Shan Noodles', name_mm: 'ရှမ်းခေါက်ဆွဲ', price: 3500 },
        { name: 'Laphet Thoke', name_mm: 'လက်ဖက်သုပ်', price: 4000 },
        { name: 'Fish Curry', name_mm: 'ငါးဟင်း', price: 8000 }
      ]
    },
    {
      id: 'r3', name: 'Sakura Garden', name_mm: 'ချယ်ရီပန်းခြံ',
      cuisine: 'Japanese', cuisine_mm: 'ဂျပန်',
      area: 'Sanchaung', area_mm: 'စမ်းချောင်း', rating: 4.5, reviewCount: 156,
      priceRange: '15,000 - 50,000', image: Paths.image('sakura_garden.png'),
      images: [Paths.image('sakura_garden.png')],
      description: 'Premium Japanese dining experience featuring fresh sushi, sashimi, and traditional kaiseki courses.',
      description_mm: 'လတ်ဆတ်သော ဆူရှီ၊ ဆာရှီမီနှင့် ရိုးရာ ကိုင်ဆက်ခိုစ်များ ပါဝင်သော ပရီမီယံ ဂျပန်စားသောက်အတွေ့အကြုံ။',
      hours: '11:30 AM - 10:30 PM', isOpen: true, status: 'active',
      phone: '+95 9 345 678 901', address: '78 Bargayar Road, Sanchaung',
      menuItems: [
        { name: 'Omakase Set', name_mm: 'အိုမကာဆေးအစုံ', price: 50000 },
        { name: 'Dragon Roll', name_mm: 'နဂါးလိပ်', price: 18000 },
        { name: 'Ramen', name_mm: 'ရာမင်', price: 12000 },
        { name: 'Tempura Set', name_mm: 'တင်ပူရာအစုံ', price: 15000 }
      ]
    },
    {
      id: 'r4', name: 'Spice Route', name_mm: 'အမွှေးအကြိုင်လမ်းကြောင်း',
      cuisine: 'Indian', cuisine_mm: 'အိန္ဒိယ',
      area: 'Dagon', area_mm: 'ဒဂုံ', rating: 4.3, reviewCount: 98,
      priceRange: '10,000 - 30,000', image: Paths.image('spice_route.png'),
      images: [Paths.image('spice_route.png')],
      description: 'Authentic North Indian and South Indian cuisine with tandoor specialties.',
      description_mm: 'တန်ဒိုးအထူးဟင်းလျာများပါဝင်သော စစ်မှန်သော မြောက်အိန္ဒိယနှင့် တောင်အိန္ဒိယဟင်းလျာ။',
      hours: '10:30 AM - 10:00 PM', isOpen: true, status: 'active',
      phone: '+95 9 456 789 012', address: '22 Anawrahta Road, Dagon',
      menuItems: [
        { name: 'Butter Chicken', name_mm: 'ထောပတ်ကြက်', price: 12000 },
        { name: 'Biryani', name_mm: 'ဗီရီယာနီ', price: 10000 },
        { name: 'Naan Bread', name_mm: 'နန်ပေါင်မုန့်', price: 3000 }
      ]
    },
    {
      id: 'r5', name: 'Lakeview Terrace', name_mm: 'ရေကန်ရှုခင်း',
      cuisine: 'International', cuisine_mm: 'အပြည်ပြည်ဆိုင်ရာ',
      area: 'Mayangone', area_mm: 'မရမ်းကုန်း', rating: 4.7, reviewCount: 312,
      priceRange: '20,000 - 60,000', image: Paths.image('lakeview_terrace.png'),
      images: [Paths.image('lakeview_terrace.png')],
      description: 'International fine dining overlooking Inya Lake. Featuring Mediterranean, Asian fusion, and European cuisine.',
      description_mm: 'အင်းလျားကန်ကိုမြင်ရသော အပြည်ပြည်ဆိုင်ရာ အဆင့်မြင့်စားသောက်ဆိုင်။',
      hours: '12:00 PM - 11:00 PM', isOpen: false, status: 'active',
      phone: '+95 9 567 890 123', address: '56 Inya Road, Mayangone',
      menuItems: [
        { name: 'Grilled Salmon', name_mm: 'ကင်ထားသောဆယ်လ်မွန်', price: 35000 },
        { name: 'Pasta Carbonara', name_mm: 'ပါစတာကာဘိုနာရာ', price: 22000 },
        { name: 'Tiramisu', name_mm: 'တီရာမီဆူ', price: 10000 }
      ]
    },
    {
      id: 'r6', name: 'Street Bites Cafe', name_mm: 'လမ်းဘေးစားဖိုခေါင်',
      cuisine: 'Cafe & Bistro', cuisine_mm: 'ကဖေးနှင့်ဘစ်ထရို',
      area: 'Hlaing', area_mm: 'လှိုင်', rating: 4.2, reviewCount: 78,
      priceRange: '5,000 - 15,000', image: Paths.image('street_bites_cafe.png'),
      images: [Paths.image('street_bites_cafe.png')],
      description: 'Trendy cafe with artisan coffee, brunch specials, and creative Asian-Western fusion bites.',
      description_mm: 'လက်မှုကဖေး၊ နံနက်စာအထူးနှင့် ဖန်တီးမှုဆန်သော အာရှ-အနောက်တိုင်း ပေါင်းစပ်ဟင်းလျာများ ပါဝင်သော ခေတ်မီကဖေးဆိုင်။',
      hours: '8:00 AM - 9:00 PM', isOpen: true, status: 'active',
      phone: '+95 9 678 901 234', address: '88 Pyay Road, Hlaing',
      menuItems: [
        { name: 'Avocado Toast', name_mm: 'ထောပတ်သီးတုတ်စ်', price: 7000 },
        { name: 'Latte', name_mm: 'လာတေး', price: 4500 },
        { name: 'Club Sandwich', name_mm: 'ကလပ်ဆန်းဒွစ်ချ်', price: 8000 }
      ]
    }
  ];

  // === Areas ===
  const areas = [
    { code: 'bahan', name: 'Bahan', name_mm: 'ဗဟန်း', region: 'Yangon', sort_order: 1, is_active: true, created_at: '2026-01-01', updated_at: '2026-01-01' },
    { code: 'kamayut', name: 'Kamayut', name_mm: 'ကမာရွတ်', region: 'Yangon', sort_order: 2, is_active: true, created_at: '2026-01-01', updated_at: '2026-01-01' },
    { code: 'sanchaung', name: 'Sanchaung', name_mm: 'စမ်းချောင်း', region: 'Yangon', sort_order: 3, is_active: true, created_at: '2026-01-01', updated_at: '2026-01-01' },
    { code: 'dagon', name: 'Dagon', name_mm: 'ဒဂုံ', region: 'Yangon', sort_order: 4, is_active: true, created_at: '2026-01-01', updated_at: '2026-01-01' },
    { code: 'mayangone', name: 'Mayangone', name_mm: 'မရမ်းကုန်း', region: 'Yangon', sort_order: 5, is_active: true, created_at: '2026-01-01', updated_at: '2026-01-01' },
    { code: 'hlaing', name: 'Hlaing', name_mm: 'လှိုင်', region: 'Yangon', sort_order: 6, is_active: true, created_at: '2026-01-01', updated_at: '2026-01-01' },
    { code: 'yankin', name: 'Yankin', name_mm: 'ရန်ကင်း', region: 'Yangon', sort_order: 7, is_active: true, created_at: '2026-01-01', updated_at: '2026-01-01' },
    { code: 'mandalay', name: 'Mandalay', name_mm: 'မန္တလေး', region: 'Mandalay', sort_order: 8, is_active: true, created_at: '2026-01-01', updated_at: '2026-01-01' }
  ];

  // === Cuisine Genres ===
  const cuisines = [
    { code: 'fine_dining', name: 'Fine Dining', name_mm: 'အဆင့်မြင့်စားသောက်ဆိုင်', sort_order: 1, is_active: true, created_at: '2026-01-01', updated_at: '2026-01-01' },
    { code: 'myanmar', name: 'Myanmar Traditional', name_mm: 'မြန်မာ့ရိုးရာ', sort_order: 2, is_active: true, created_at: '2026-01-01', updated_at: '2026-01-01' },
    { code: 'japanese', name: 'Japanese', name_mm: 'ဂျပန်', sort_order: 3, is_active: true, created_at: '2026-01-01', updated_at: '2026-01-01' },
    { code: 'indian', name: 'Indian', name_mm: 'အိန္ဒိယ', sort_order: 4, is_active: true, created_at: '2026-01-01', updated_at: '2026-01-01' },
    { code: 'international', name: 'International', name_mm: 'အပြည်ပြည်ဆိုင်ရာ', sort_order: 5, is_active: true, created_at: '2026-01-01', updated_at: '2026-01-01' },
    { code: 'cafe', name: 'Cafe & Bistro', name_mm: 'ကဖေးနှင့်ဘစ်ထရို', sort_order: 6, is_active: true, created_at: '2026-01-01', updated_at: '2026-01-01' },
    { code: 'chinese', name: 'Chinese', name_mm: 'တရုတ်', sort_order: 7, is_active: true, created_at: '2026-01-01', updated_at: '2026-01-01' },
    { code: 'thai', name: 'Thai', name_mm: 'ထိုင်း', sort_order: 8, is_active: true, created_at: '2026-01-01', updated_at: '2026-01-01' },
    { code: 'korean', name: 'Korean', name_mm: 'ကိုရီးယား', sort_order: 9, is_active: true, created_at: '2026-01-01', updated_at: '2026-01-01' }
  ];

  // === Curated Customer Pool (Realistic Diversity) ===
  const customerPool = [
    { name: 'ဦးကျော်ဇေယျ', phone: '+95 9 123 456 789', note: 'Chairman guest, priority service' },
    { name: 'ဒေါ်သန်းသန်းမြင့်', phone: '+95 9 234 567 890', note: 'High chair / ကလေးထိုင်ခုံ တောင်းဆိုထားသည်' },
    { name: 'ဦးစိုးမင်းထွန်း', phone: '+95 9 345 678 901', tag: 'Anniversary', note: '5th Anniversary, window view requested' },
    { name: 'Daw Thida Win', name_mm: 'ဒေါ်သီတာဝင်း', phone: '+95 9 456 789 012', allergy: 'Shellfish', note: 'Allergy: Shellfish' },
    { name: 'Marcus Vance', name_mm: 'မာကပ်စ် ဗန့်စ်', phone: '+95 9 555 123 456', tag: 'Business', allergy: 'Gluten', note: 'Executive meeting, Gluten-free' },
    { name: 'ဦးအေးလွင်', phone: '+95 9 567 890 123', note: 'Executive private dinner' },
    { name: 'ဒေါ်မြနဒီ', phone: '+95 9 678 901 234', note: 'Needs phone confirmation' },
    { name: 'မောင်ဆန်းလင်း', phone: '+95 9 789 012 345', note: 'Garden view preferred' },
    { name: 'ဦးကျော်သူ', phone: '+95 9 890 123 456', note: 'Solo diner, quiet spot' },
    { name: 'ဒေါ်လှလှဝင်း', phone: '+95 9 901 234 567', note: 'Wheelchair access / ဘီးတပ်ကုလားထိုင်' },
    { name: 'ဦးရဲထွန်း', phone: '+95 9 012 345 678', note: 'Family gathering' },
    { name: 'ဦးမျိုးမင်းအောင်', phone: '+95 9 450 111 222', tag: 'Regular', note: 'Prefers Main Hall' },
    { name: 'ဒေါ်နန်းမို့မို့', phone: '+95 9 450 222 333', note: 'Window view reservation' },
    { name: 'ဦးအောင်ကိုလတ်', phone: '+95 9 450 333 444', tag: 'Birthday', note: 'Birthday celebration, bringing cake' },
    { name: 'မချိုချိုထွေး', phone: '+95 9 450 444 555', note: 'Private dinner in VIP-02' },
    { name: 'ဦးဟန်စိုး', phone: '+95 9 450 555 666', note: 'Garden terrace evening' },
    { name: 'မောင်နိုင်ဝင်း', phone: '+95 9 450 666 777', note: 'Bar counter seat' },
    { name: 'Sophia Laurent', name_mm: 'ဆိုဖီယာ လော်ရန့်', phone: '+95 9 770 123 456', allergy: 'Nut Allergy', note: 'Vegetarian tasting menu' },
    { name: 'Kenji Sato', name_mm: 'ကန်ဂျီ ဆာတို', phone: '+95 9 780 234 567', tag: 'Business', note: 'Japanese business delegation' },
    { name: 'ဒေါ်ခင်စိုး', phone: '+95 9 333 444 555', note: 'Quiet corner table' },
    { name: 'ဦးကိုကိုလတ်', phone: '+95 9 666 777 888', note: 'Lunch meeting' },
    { name: 'မစန္ဒာဦး', phone: '+95 9 999 888 777', tag: 'Regular', note: 'Regular guest, table W-01 preferred' },
    { name: 'David Chen', name_mm: 'ဒေးဗစ် ချန်', phone: '+95 9 555 666 777', note: 'Window booth dinner' },
    { name: 'မအေးမြတ်နိုး', phone: '+95 9 222 333 444', note: 'Friends dinner party' },
    { name: 'ဦးဇော်မင်းဦး', phone: '+95 9 888 999 000', tag: 'VIP', note: 'VIP Room 1 booking' }
  ];

  function addDays(isoDateStr, days) {
    const [y, m, d] = isoDateStr.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    dt.setDate(dt.getDate() + days);
    const yStr = dt.getFullYear();
    const mStr = String(dt.getMonth() + 1).padStart(2, '0');
    const dStr = String(dt.getDate()).padStart(2, '0');
    return `${yStr}-${mStr}-${dStr}`;
  }

  // === Dynamic Customer User App Reservations ===
  const baseToday = Clock.getBusinessDate();
  const reservations = [
    { id: 'RES-2026-001', shopId: 'r1', shopName: 'The Glass Pavilion', shopName_mm: 'မှန်ခန်းမ', date: baseToday, time: '19:00', guests: 4, status: 'confirmed', name: 'ဦးကျော်ဇေယျ', phone: '+95 9 123 456 789', payment: 'at_store', amount: 180000, notes: 'Birthday celebration', createdAt: addDays(baseToday, -5) },
    { id: 'RES-2026-002', shopId: 'r2', shopName: 'Golden Mandalay', shopName_mm: 'ရွှေမန္တလေး', date: addDays(baseToday, -2), time: '12:00', guests: 2, status: 'pending', name: 'ဦးကျော်ဇေယျ', phone: '+95 9 123 456 789', payment: 'at_store', amount: 40000, notes: '', createdAt: addDays(baseToday, -6) },
    { id: 'RES-2026-003', shopId: 'r3', shopName: 'Sakura Garden', shopName_mm: 'ချယ်ရီပန်းခြံ', date: addDays(baseToday, -10), time: '19:30', guests: 6, status: 'completed', name: 'ဦးကျော်ဇေယျ', phone: '+95 9 123 456 789', payment: 'kbzpay', amount: 300000, notes: 'Business dinner', createdAt: addDays(baseToday, -15) },
    { id: 'RES-2026-004', shopId: 'r5', shopName: 'Lakeview Terrace', shopName_mm: 'ရေကန်ရှုခင်း', date: addDays(baseToday, -15), time: '18:00', guests: 2, status: 'cancelled', name: 'ဦးကျော်ဇေယျ', phone: '+95 9 123 456 789', payment: 'at_store', amount: 80000, notes: '', createdAt: addDays(baseToday, -19) },
    { id: 'RES-2026-005', shopId: 'r4', shopName: 'Spice Route', shopName_mm: 'အမွှေးအကြိုင်လမ်းကြောင်း', date: addDays(baseToday, -22), time: '20:00', guests: 3, status: 'completed', name: 'ဦးကျော်ဇေယျ', phone: '+95 9 123 456 789', payment: 'at_store', amount: 60000, notes: '', createdAt: addDays(baseToday, -25) }
  ];



  // === Staff ===
  const staffMembers = [
    {
      id: 'stf-1',
      name: 'Aung Ko',
      job_title: 'Head Chef',
      role: 'Chef',
      shift: 'Morning',
      phone: '+95 9 111 000 001',
      bio: 'Asian fusion cuisine specialist with 8 years of kitchen operations experience.',
      avatar_url: '',
      avatar: 'AK',
      accepts_booking: false,
      account_username: 'aungko_chef',
      account_status: 'active'
    },
    {
      id: 'stf-2',
      name: 'Mi Mi Aye',
      job_title: 'Senior Server & Hostess',
      role: 'Server',
      shift: 'Evening',
      phone: '+95 9 111 000 002',
      bio: 'Dedicated to warm hospitality, customer service, and reservation assignments.',
      avatar_url: '',
      avatar: 'MA',
      accepts_booking: true,
      account_username: 'mimi_server',
      account_status: 'active'
    },
    {
      id: 'stf-3',
      name: 'Zaw Win',
      job_title: 'Floor Manager',
      role: 'Manager',
      shift: 'Full Day',
      phone: '+95 9 111 000 003',
      bio: 'Manages shop staff scheduling, seating layouts, and VIP guest relations.',
      avatar_url: '',
      avatar: 'ZW',
      accepts_booking: true,
      account_username: 'zawwin_mgr',
      account_status: 'active'
    },
    {
      id: 'stf-4',
      name: 'Thida Soe',
      job_title: 'VIP Lounge Hostess',
      role: 'Server',
      shift: 'Morning',
      phone: '+95 9 111 000 004',
      bio: 'Specializes in VIP table assignments and private dining requests.',
      avatar_url: '',
      avatar: 'TS',
      accepts_booking: true,
      account_username: 'thidasoe_host',
      account_status: 'active'
    },
    {
      id: 'stf-5',
      name: 'Kyaw Zin',
      job_title: 'Head Bartender',
      role: 'Bartender',
      shift: 'Evening',
      phone: '+95 9 111 000 005',
      bio: 'Craft cocktail specialist managing counter seating and beverage service.',
      avatar_url: '',
      avatar: 'KZ',
      accepts_booking: false,
      account_username: 'kyawzin_bar',
      account_status: 'inactive'
    }
  ];

  // === Tables (28 Curated Fine Dining Tables Master Data ~ 100 Total Seats) ===
  const tables = [
    // 1. Main Dining Hall: T-01 to T-12 (12 tables, 36 seats)
    { id: 'tbl-t-1', name: 'T-01', seats: 2, capacity: 2, sort_order: 1, type: 'Main Hall', shape: 'round', is_active: true, seat_tags: ['near_entrance', 'tv_front'] },
    { id: 'tbl-t-2', name: 'T-02', seats: 2, capacity: 2, sort_order: 2, type: 'Main Hall', shape: 'round', is_active: true, seat_tags: ['near_entrance'] },
    { id: 'tbl-t-3', name: 'T-03', seats: 2, capacity: 2, sort_order: 3, type: 'Main Hall', shape: 'round', is_active: true, seat_tags: ['tv_front', 'quiet'] },
    { id: 'tbl-t-4', name: 'T-04', seats: 2, capacity: 2, sort_order: 4, type: 'Main Hall', shape: 'round', is_active: true, seat_tags: ['tv_front'] },
    { id: 'tbl-t-5', name: 'T-05', seats: 2, capacity: 2, sort_order: 5, type: 'Main Hall', shape: 'round', is_active: true, seat_tags: ['quiet'] },
    { id: 'tbl-t-6', name: 'T-06', seats: 2, capacity: 2, sort_order: 6, type: 'Main Hall', shape: 'round', is_active: true, seat_tags: ['quiet', 'window'] },
    { id: 'tbl-t-7', name: 'T-07', seats: 4, capacity: 4, sort_order: 7, type: 'Main Hall', shape: 'rect', is_active: true, seat_tags: ['stage_front', 'tv_front'] },
    { id: 'tbl-t-8', name: 'T-08', seats: 4, capacity: 4, sort_order: 8, type: 'Main Hall', shape: 'rect', is_active: true, seat_tags: ['stage_front'] },
    { id: 'tbl-t-9', name: 'T-09', seats: 4, capacity: 4, sort_order: 9, type: 'Main Hall', shape: 'rect', is_active: true, seat_tags: ['tv_front'] },
    { id: 'tbl-t-10', name: 'T-10', seats: 4, capacity: 4, sort_order: 10, type: 'Main Hall', shape: 'rect', is_active: true, seat_tags: ['tv_front'] },
    { id: 'tbl-t-11', name: 'T-11', seats: 4, capacity: 4, sort_order: 11, type: 'Main Hall', shape: 'rect', is_active: true, seat_tags: ['quiet'] },
    { id: 'tbl-t-12', name: 'T-12', seats: 4, capacity: 4, sort_order: 12, type: 'Main Hall', shape: 'rect', is_active: true, seat_tags: ['quiet'] },

    // 2. Main Hall Window Area: W-01 to W-04 (4 tables, 12 seats)
    { id: 'tbl-w-1', name: 'W-01', seats: 2, capacity: 2, sort_order: 13, type: 'Main Hall', shape: 'round', is_active: true, seat_tags: ['window', 'quiet'] },
    { id: 'tbl-w-2', name: 'W-02', seats: 2, capacity: 2, sort_order: 14, type: 'Main Hall', shape: 'round', is_active: true, seat_tags: ['window', 'quiet'] },
    { id: 'tbl-w-3', name: 'W-03', seats: 4, capacity: 4, sort_order: 15, type: 'Main Hall', shape: 'rect', is_active: true, seat_tags: ['window', 'stage_front'] },
    { id: 'tbl-w-4', name: 'W-04', seats: 4, capacity: 4, sort_order: 16, type: 'Main Hall', shape: 'rect', is_active: true, seat_tags: ['window', 'stage_front'] },

    // 3. Sofa & Booth Section: B-01 to B-04 (4 tables, 20 seats)
    { id: 'tbl-b-1', name: 'B-01', seats: 4, capacity: 4, sort_order: 17, type: 'Booth Section', shape: 'rect', is_active: true, seat_tags: ['quiet'] },
    { id: 'tbl-b-2', name: 'B-02', seats: 4, capacity: 4, sort_order: 18, type: 'Booth Section', shape: 'rect', is_active: true, seat_tags: ['quiet'] },
    { id: 'tbl-b-3', name: 'B-03', seats: 6, capacity: 6, sort_order: 19, type: 'Booth Section', shape: 'banquet', is_active: true, seat_tags: ['stage_front'] },
    { id: 'tbl-b-4', name: 'B-04', seats: 6, capacity: 6, sort_order: 20, type: 'Booth Section', shape: 'banquet', is_active: true, seat_tags: ['stage_front'] },

    // 4. VIP Private Rooms: VIP-01 to VIP-03 (3 rooms, 26 seats)
    { id: 'tbl-vip-1', name: 'VIP-01', seats: 8, capacity: 8, sort_order: 21, type: 'VIP Room', shape: 'banquet', is_active: true, seat_tags: ['quiet'] },
    { id: 'tbl-vip-2', name: 'VIP-02', seats: 8, capacity: 8, sort_order: 22, type: 'VIP Room', shape: 'banquet', is_active: true, seat_tags: ['quiet'] },
    { id: 'tbl-vip-3', name: 'VIP-03', seats: 10, capacity: 10, sort_order: 23, type: 'VIP Room', shape: 'banquet', is_active: true, seat_tags: ['quiet'] },

    // 5. Outdoor Terrace: G-01 to G-03 (3 tables, 14 seats)
    { id: 'tbl-g-1', name: 'G-01', seats: 4, capacity: 4, sort_order: 24, type: 'Outdoor Terrace', shape: 'round', is_active: true, seat_tags: ['quiet'] },
    { id: 'tbl-g-2', name: 'G-02', seats: 4, capacity: 4, sort_order: 25, type: 'Outdoor Terrace', shape: 'round', is_active: true, seat_tags: ['quiet'] },
    { id: 'tbl-g-3', name: 'G-03', seats: 6, capacity: 6, sort_order: 26, type: 'Outdoor Terrace', shape: 'banquet', is_active: true, seat_tags: ['stage_front'] },

    // 6. Bar Counter: BAR-01 to BAR-02 (2 seats)
    { id: 'tbl-bar-1', name: 'BAR-01', seats: 1, capacity: 1, sort_order: 27, type: 'Main Hall', shape: 'stool', is_active: true, seat_tags: ['tv_front'] },
    { id: 'tbl-bar-2', name: 'BAR-02', seats: 1, capacity: 1, sort_order: 28, type: 'Main Hall', shape: 'stool', is_active: true, seat_tags: ['tv_front'] }
  ];

  // === Canonical Initial Seat Attribute Tags (BD §3.28.1, コード設計書 §1.3, DB §3.39) ===
  const initialShopSeatTags = [
    { id: 'tag-tv-front', shop_id: 'r1', code: 'tv_front', name: 'TV Front', name_mm: 'တီဗွီရှေ့', icon: 'tv', color: 'var(--color-info)', bg: 'var(--color-info-container)', sort_order: 1, is_active: true },
    { id: 'tag-stage-front', shop_id: 'r1', code: 'stage_front', name: 'Stage/Band Front', name_mm: 'စင်မြင့်/တီးဝိုင်းအနီး', icon: 'mic', color: 'var(--color-primary)', bg: 'var(--color-primary-container)', sort_order: 2, is_active: true },
    { id: 'tag-quiet', shop_id: 'r1', code: 'quiet', name: 'Quiet Zone', name_mm: 'တိတ်ဆိတ်သောစားပွဲ', icon: 'volumeOff', color: 'var(--color-success)', bg: 'var(--color-success-container)', sort_order: 3, is_active: true },
    { id: 'tag-window', shop_id: 'r1', code: 'window', name: 'Window Seat', name_mm: 'ပြတင်းပေါက်အနီး', icon: 'window', color: 'var(--color-warning)', bg: 'var(--color-warning-container)', sort_order: 4, is_active: true },
    { id: 'tag-near-entrance', shop_id: 'r1', code: 'near_entrance', name: 'Near Entrance', name_mm: 'ဝင်ပေါက်အနီး', icon: 'doorFront', color: 'var(--color-on-surface-variant)', bg: 'var(--color-surface-container-high)', sort_order: 5, is_active: true }
  ];

  let shopSeatTags = [...initialShopSeatTags];

  function getShopSeatTags(shopId = 'r1') {
    try {
      if (typeof localStorage !== 'undefined') {
        const cached = localStorage.getItem(`ez_shop_seat_tags_${shopId}`);
        if (cached) {
          const parsed = JSON.parse(cached);
          if (Array.isArray(parsed) && parsed.length > 0) return parsed;
        }
      }
    } catch (e) {}
    return shopSeatTags.filter(t => !t.shop_id || String(t.shop_id) === String(shopId));
  }

  function saveShopSeatTags(shopId = 'r1', tags) {
    if (!Array.isArray(tags)) return;
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(`ez_shop_seat_tags_${shopId}`, JSON.stringify(tags));
      }
    } catch (e) {}
    shopSeatTags = tags;
  }

  // === Dynamic Rolling Realistic Reservations Generator (-7d to +30d) ===
  function generateRealisticReservations() {
    const resList = [];
    const baseDateStr = Clock.getBusinessDate();
    const nowTimeStr = Clock.getSimulatedTimeStr();
    const [nowH, nowM] = nowTimeStr.split(':').map(Number);
    const nowTotalMin = nowH * 60 + nowM;

    // Rolling window from -7 days to +30 days (38 days total)
    for (let dayOffset = -7; dayOffset <= 30; dayOffset++) {
      const targetDate = addDays(baseDateStr, dayOffset);
      const [ty, tm, td] = targetDate.split('-').map(Number);
      const targetDt = new Date(ty, tm - 1, td);
      const dayOfWeek = targetDt.getDay(); // 0 = Sun, 5 = Fri, 6 = Sat
      const isWeekend = (dayOfWeek === 5 || dayOfWeek === 6);
      const isToday = (dayOffset === 0);

      // Daily realistic booking count
      const targetCount = isWeekend ? 30 : (dayOfWeek === 0 ? 24 : 18);

      const lunchTimes = ['11:30', '12:00', '12:30', '13:00', '13:30'];
      const dinnerTimes = ['17:30', '18:00', '18:30', '19:00', '19:15', '19:30', '20:00', '20:30', '21:00'];

      const dateSeed = targetDate.split('-').reduce((a, b) => a * 31 + parseInt(b, 10), 7);

      for (let i = 0; i < targetCount; i++) {
        const tableIdx = (i + dateSeed) % tables.length;
        const table = tables[tableIdx];
        const isLunch = (i < Math.floor(targetCount * 0.35));
        const timeArray = isLunch ? lunchTimes : dinnerTimes;
        const timeSlot = timeArray[(i * 3 + dateSeed) % timeArray.length];

        const cust = customerPool[(i + dateSeed * 2) % customerPool.length];
        const resId = `SR-${targetDate.replace(/-/g, '')}-${String(i + 1).padStart(3, '0')}`;
        const guests = Math.max(1, Math.min(table.seats, (i % table.seats) + 1 + (table.seats > 4 ? 2 : 0)));

        let status = 'confirmed';
        let notes = cust.note || '';

        const [bh, bm] = timeSlot.split(':').map(Number);
        const bTotalMin = bh * 60 + bm;
        const diff = nowTotalMin - bTotalMin; // >0: past, <0: future

        if (dayOffset < 0) {
          // Past days
          if (i === 4) status = 'no_show';
          else if (i === 8) status = 'cancelled';
          else status = 'completed';
        } else if (dayOffset > 0) {
          // Future days
          if (i % 4 === 3) status = 'pending';
          else status = 'confirmed';
        } else {
          // TODAY! Time-aware status mapping
          if (diff > 90) {
            if (i === 1) status = 'cancelled';
            else if (i === 5) status = 'no_show';
            else status = 'completed';
          } else if (diff >= 0 && diff <= 90) {
            status = 'checked_in';
            notes = diff > 45 ? 'Dessert / Bill requested' : 'Seated and currently dining';
          } else if (diff >= -30 && diff < 0) {
            status = 'confirmed';
            notes = 'Arriving soon (within 30 mins)';
          } else {
            if (i % 5 === 0) status = 'pending';
            else status = 'confirmed';
          }
        }

        const isSeatedNow = (status === 'checked_in' && (notes.includes('dining') || notes.includes('Dessert')));
        const isArrivedNow = (isToday && diff >= -15 && diff < 0 && i % 3 === 0);

        // 1 Offline Sync Conflict Scenario on Today at 19:30 on Table T-07
        const isConflict = (isToday && i === 10);
        if (isConflict) {
          status = 'pending';
          notes = 'Sync Conflict: Double booking detected during offline sync';
        }

        const source = (i % 6 === 0) ? 'walk_in' : (i % 3 === 0 ? 'phone' : 'online');
        const userId = (i % 2 === 0) ? `usr-${(i + dateSeed) % 100}` : null;

        resList.push({
          id: resId,
          shopId: 'r1',
          name: isConflict ? 'ဦးဇော်ဝင်း (Double Booked)' : cust.name,
          name_mm: cust.name_mm || undefined,
          phone: cust.phone,
          date: targetDate,
          time: isConflict ? '19:30' : timeSlot,
          guests: guests,
          table: isConflict ? 'T-07' : table.name,
          status: isConflict ? 'pending' : status,
          is_conflict: isConflict ? true : undefined,
          source,
          is_guest: source === 'online' && !userId,
          user_id: userId,
          guest_phone_verified_at: (status !== 'pending' && (i % 2 !== 0)) ? `${targetDate}T08:00:00Z` : undefined,
          tag: cust.tag || (table.type === 'VIP Room' ? 'VIP Room' : undefined),
          preferred_seat_tags: [table.type],
          allergy: cust.allergy || undefined,
          notes: notes,
          seated_at: isSeatedNow ? `${targetDate}T${timeSlot}:00Z` : undefined,
          arrived_at: isArrivedNow ? `${targetDate}T${timeSlot}:00Z` : undefined
        });
      }
    }
    return resList;
  }

  // Initialize shopReservations from sessionStorage or freshly generated
  let shopReservations = [];
  try {
    const savedRes = sessionStorage.getItem('ez_shop_reservations_v4');
    if (savedRes) {
      shopReservations = JSON.parse(savedRes);
    }
  } catch (e) {}

  if (!shopReservations || shopReservations.length === 0) {
    shopReservations = generateRealisticReservations();
    try {
      sessionStorage.setItem('ez_shop_reservations_v4', JSON.stringify(shopReservations));
    } catch (e) {}
  }

  function saveReservations() {
    try {
      sessionStorage.setItem('ez_shop_reservations_v4', JSON.stringify(shopReservations));
    } catch (e) {}
  }

  function resetSimulationData() {
    try {
      sessionStorage.removeItem('ez_shop_reservations_v4');
      sessionStorage.removeItem('ez_sim_clock_offset');
      sessionStorage.removeItem('ez_sim_clock_speed');
    } catch (e) {}
    Clock.resetToRealTime();
    const fresh = generateRealisticReservations();
    shopReservations.length = 0;
    fresh.forEach(r => shopReservations.push(r));
    saveReservations();
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('ez-simulation-reset'));
      window.dispatchEvent(new CustomEvent('ez-clock-changed', {
        detail: {
          now: Clock.getSimulatedNow(),
          businessDate: Clock.getBusinessDate(),
          timeStr: Clock.getSimulatedTimeStr()
        }
      }));
    }
  }

  function recalculateTodayStatuses() {
    const todayStr = Clock.getBusinessDate();
    const nowTimeStr = Clock.getSimulatedTimeStr();
    const [nowH, nowM] = nowTimeStr.split(':').map(Number);
    const nowTotalMin = nowH * 60 + nowM;

    let updatedCount = 0;
    shopReservations.forEach(r => {
      if (r.date === todayStr && !r.is_conflict) {
        const [bh, bm] = r.time.split(':').map(Number);
        const bTotalMin = bh * 60 + bm;
        const diff = nowTotalMin - bTotalMin;

        if (r.status !== 'cancelled' && r.status !== 'no_show') {
          if (diff > 90 && r.status === 'checked_in' && !r.floor_seated_time) {
            r.status = 'completed';
            r.notes = 'Dining completed';
            r.seated_at = undefined;
            updatedCount++;
          } else if (diff >= 0 && diff <= 90 && r.status === 'confirmed') {
            r.status = 'checked_in';
            r.notes = 'Seated and currently dining';
            r.seated_at = Date.now();
            updatedCount++;
          }
        }
      }
    });

    if (updatedCount > 0) {
      saveReservations();
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('ez-booking-updated', { detail: { updatedCount } }));
      }
    }
  }


  // === Customers (S-12 CRM Master) ===
  const customers = [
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
    },
    {
      id: 'c-5',
      name: 'ဦးကျော်ကျော်',
      phone: '+95 9 555 666 777',
      email: 'kyawkyaw@gmail.com',
      visits: 8,
      spent: 320000,
      allergies: 'None',
      prefs: 'Quiet corner table.',
      rfmScore: 7.8,
      rfmSegment: 'Loyal',
      vipTier: 'Gold'
    },
    {
      id: 'c-6',
      name: 'ဒေါ်သီတာ',
      phone: '+95 9 777 888 999',
      email: 'thidar@gmail.com',
      visits: 15,
      spent: 650000,
      allergies: 'Gluten',
      prefs: 'Garden terrace view.',
      rfmScore: 9.1,
      rfmSegment: 'Champion',
      vipTier: 'Platinum'
    }
  ];

  // === Reviews (40 Authentic Verified Guest Records) ===
  // 40 comprehensive realistic customer reviews for EzBookNow Shop Portal
// Including Myanmar & International guests, 5★, 4★, 3★, 2★, 1★, spend, dishes, and curated dining photography

const reviews = [
  {
    id: 'rev-001',
    shopId: 'r1',
    userName: 'Daw Sandar Oo',
    rating: 5,
    comment: 'Absolutely amazing dining experience! The Wagyu steak was cooked to perfection, and the staff accommodated our anniversary celebration with utmost care and a complimentary dessert plate.',
    date: '2026-07-18',
    reservationId: 'RES-2026-018',
    visitDate: '2026-07-17',
    table: 'VIP-1',
    guests: 4,
    spend: '280,000 MMK',
    dishes: ['Grilled Wagyu Ribeye', 'Truffle Mashed Potatoes', 'House Vintage Cabernet'],
    photos: [Paths.image('menu_item_2.png'), Paths.image('glass_pavilion.png')],
    aspects: { food: '5★ Exceptional', service: '5★ Attentive', timing: 'Prompt', ambience: 'Romantic' },
    reply: 'Thank you so much for celebrating your special milestone with us, Daw Sandar Oo! It was our pleasure to host you and we look forward to your next visit.',
    repliedAt: '2026-07-18'
  },
  {
    id: 'rev-002',
    shopId: 'r1',
    userName: 'Ko Ko Aung',
    rating: 4,
    comment: 'Great outdoor ambiance and delightful desserts. Table service was slightly delayed during peak Friday dinner rush, but the food quality made up for it.',
    date: '2026-07-17',
    reservationId: 'RES-2026-012',
    visitDate: '2026-07-16',
    table: 'T-04',
    guests: 2,
    spend: '95,000 MMK',
    dishes: ['Peking Duck Rolls', 'Passionfruit Pavlova', 'Jasmine Blossom Tea'],
    photos: [Paths.image('lakeview_terrace.png')],
    aspects: { food: '5★ Great Taste', service: '3★ Delayed Peak', timing: 'Moderate', ambience: 'Pleasant' },
    reply: null,
    repliedAt: null
  },
  {
    id: 'rev-003',
    shopId: 'r1',
    userName: 'Lin Htwe',
    rating: 5,
    comment: 'Best fine dining terrace in Yangon! The fresh Andaman seafood platter and handcrafted cocktails are simply unmatched. A must-visit for foodies.',
    date: '2026-07-16',
    reservationId: 'RES-2026-009',
    visitDate: '2026-07-15',
    table: 'T-08',
    guests: 6,
    spend: '420,000 MMK',
    dishes: ['Andaman Seafood Platter', 'Lemongrass Martini', 'Garlic Butter Prawns'],
    photos: [Paths.image('menu_item_1.png'), Paths.image('lakeview_terrace.png')],
    aspects: { food: '5★ Exquisite', service: '5★ Dedicated', timing: 'Flawless', ambience: 'Scenic' },
    reply: 'Dear Lin Htwe, thank you wholeheartedly for the stellar review! We are ecstatic to hear you loved the seafood platter and cocktail pairings. See you soon!',
    repliedAt: '2026-07-17'
  },
  {
    id: 'rev-004',
    shopId: 'r1',
    userName: 'Thurein Tun',
    rating: 3,
    comment: 'Food was delicious as expected, but the seating near the kitchen corridor was quite noisy and drafty. Would appreciate a quieter booth next time.',
    date: '2026-07-15',
    reservationId: 'RES-2026-005',
    visitDate: '2026-07-14',
    table: 'T-01',
    guests: 2,
    spend: '78,000 MMK',
    dishes: ['Crispy Pork Belly', 'Spicy Tamarind Salad', 'Sparkling Limeade'],
    photos: [],
    aspects: { food: '4★ Good Flavor', service: '4★ Courteous', timing: 'Standard', ambience: '2★ Noisy Corridor' },
    reply: null,
    repliedAt: null
  },
  {
    id: 'rev-005',
    shopId: 'r1',
    userName: 'Emily Watson',
    rating: 5,
    comment: 'Exceptional hospitality! The manager personally introduced each course, and the wine recommendation was spot on. A true culinary gem.',
    date: '2026-07-14',
    reservationId: 'RES-2026-003',
    visitDate: '2026-07-13',
    table: 'VIP-2',
    guests: 4,
    spend: '340,000 MMK',
    dishes: ['Pan-Seared Sea Bass', 'Truffle Risotto', 'Chardonnay Reserva'],
    photos: [Paths.image('glass_pavilion.png')],
    aspects: { food: '5★ Culinary Art', service: '5★ Personalized', timing: 'Smooth', ambience: 'Sophisticated' },
    reply: 'Dear Emily, thank you so very much for dining with us! Our sommelier and kitchen team are thrilled by your compliments. We look forward to your return!',
    repliedAt: '2026-07-15'
  },
  {
    id: 'rev-006',
    shopId: 'r1',
    userName: 'U Tin Maung',
    rating: 2,
    comment: 'Waited almost 25 minutes past our booking time before our reserved table was cleared. The food was tasty, but the arrival experience requires attention.',
    date: '2026-07-13',
    reservationId: 'RES-2026-001',
    visitDate: '2026-07-12',
    table: 'T-06',
    guests: 3,
    spend: '110,000 MMK',
    dishes: ['Braised Short Ribs', 'Coconut Pandan Tart', 'Fresh Coconut Water'],
    photos: [],
    aspects: { food: '4★ Enjoyable', service: '2★ Long Table Wait', timing: '25m Delay', ambience: 'Crowded' },
    reply: null,
    repliedAt: null
  },
  {
    id: 'rev-007',
    shopId: 'r1',
    userName: 'May Thu Kyaw',
    rating: 5,
    comment: 'Hosted our corporate quarterly dinner here in the private dining suite. Flawless AV support, punctual food service, and great feedback from all our executives.',
    date: '2026-07-12',
    reservationId: 'RES-2026-024',
    visitDate: '2026-07-11',
    table: 'VIP-1',
    guests: 10,
    spend: '850,000 MMK',
    dishes: ['Executive Tasting Menu', 'Australian Lamb Cutlets', 'Valrhona Chocolate Fondant'],
    photos: [Paths.image('menu_item_2.png'), Paths.image('about_banner.png')],
    aspects: { food: '5★ Corporate High-end', service: '5★ Professional', timing: 'Punctual', ambience: 'Executive' },
    reply: 'Thank you May Thu Kyaw! It was an honor hosting your corporate dinner. Looking forward to accommodating your team for future company milestones.',
    repliedAt: '2026-07-13'
  },
  {
    id: 'rev-008',
    shopId: 'r1',
    userName: 'David Miller',
    rating: 4,
    comment: 'Impressed by the presentation and cleanliness. The cocktails are balanced, and the Wagyu cut was top-tier. Parking was a bit tight on Saturday evening.',
    date: '2026-07-11',
    reservationId: 'RES-2026-030',
    visitDate: '2026-07-10',
    table: 'T-03',
    guests: 2,
    spend: '145,000 MMK',
    dishes: ['Smoked Ribeye', 'Signature Negroni', 'Charred Asparagus'],
    photos: [Paths.image('menu_item_1.png')],
    aspects: { food: '5★ Top Tier', service: '4★ Friendly', timing: 'Prompt', ambience: 'Chic' },
    reply: null,
    repliedAt: null
  },
  {
    id: 'rev-009',
    shopId: 'r1',
    userName: 'Nan Cherry',
    rating: 5,
    comment: 'The lake view at twilight from the terrace was breathtaking. Service staff greeted us by name upon arrival and the dessert presentation was delightful!',
    date: '2026-07-10',
    reservationId: 'RES-2026-035',
    visitDate: '2026-07-09',
    table: 'Terrace-2',
    guests: 2,
    spend: '120,000 MMK',
    dishes: ['Tiger Prawn Risotto', 'Mango Basil Sorbet', 'Elderflower Spritz'],
    photos: [Paths.image('lakeview_terrace.png')],
    aspects: { food: '5★ Fresh & Bright', service: '5★ Personalized', timing: 'On Point', ambience: 'Breathtaking' },
    reply: 'Dear Nan Cherry, we are delighted to hear you enjoyed the scenic sunset view and hospitality! We cannot wait to welcome you back again.',
    repliedAt: '2026-07-10'
  },
  {
    id: 'rev-010',
    shopId: 'r1',
    userName: 'Zayar Min',
    rating: 1,
    comment: 'Extremely disappointing experience. We ordered medium steak but received it well-done and chewy. When we brought it up to our waiter, they were defensive.',
    date: '2026-07-09',
    reservationId: 'RES-2026-041',
    visitDate: '2026-07-08',
    table: 'T-02',
    guests: 2,
    spend: '135,000 MMK',
    dishes: ['Overcooked Striploin', 'House Red Wine', 'Caesar Salad'],
    photos: [],
    aspects: { food: '1★ Overcooked', service: '1★ Defensive', timing: 'Slow', ambience: 'Tense' },
    reply: null,
    repliedAt: null
  },
  {
    id: 'rev-011',
    shopId: 'r1',
    userName: 'Dr. Kyaw Swar',
    rating: 5,
    comment: 'Our family visits every month. The consistency in taste and staff etiquette is unmatched in Yangon. Truly a world-class venue.',
    date: '2026-07-08',
    reservationId: 'RES-2026-044',
    visitDate: '2026-07-07',
    table: 'VIP-2',
    guests: 5,
    spend: '390,000 MMK',
    dishes: ['Whole Roasted Sea Bass', 'Garlic Butter Lobster Tails', 'Matcha Lava Cake'],
    photos: [Paths.image('menu_item_2.png'), Paths.image('sakura_garden.png')],
    aspects: { food: '5★ Consistent Excellence', service: '5★ Courteous', timing: 'Swift', ambience: 'Family-friendly' },
    reply: 'Thank you Dr. Kyaw Swar! We treasure your family loyalty and always strive to keep every visit as memorable as the last.',
    repliedAt: '2026-07-09'
  },
  {
    id: 'rev-012',
    shopId: 'r1',
    userName: 'Sophie Tan',
    rating: 4,
    comment: 'Loved the ambiance and aesthetic lighting. The sushi rolls were surprisingly fresh and well-crafted. Cocktails took slightly longer than expected.',
    date: '2026-07-07',
    reservationId: 'RES-2026-048',
    visitDate: '2026-07-06',
    table: 'T-05',
    guests: 3,
    spend: '165,000 MMK',
    dishes: ['Salmon Aburi Rolls', 'Crispy Calamari', 'Yuzu Highball'],
    photos: [Paths.image('sakura_garden.png')],
    aspects: { food: '4★ Fresh & Artisanal', service: '4★ Pleasant', timing: '3★ Bar Delay', ambience: 'Aesthetic' },
    reply: null,
    repliedAt: null
  },
  {
    id: 'rev-013',
    shopId: 'r1',
    userName: 'Aung Kyaw Moe',
    rating: 5,
    comment: 'The Sunday brunch set is worth every penny! Free-flow artisan mocktails and fresh oysters made our weekend wonderful.',
    date: '2026-07-06',
    reservationId: 'RES-2026-052',
    visitDate: '2026-07-05',
    table: 'Terrace-1',
    guests: 4,
    spend: '220,000 MMK',
    dishes: ['Sunday Brunch Tier', 'Fresh Hokkaido Oysters', 'Artisan Mocktails'],
    photos: [Paths.image('menu_item_1.png'), Paths.image('glass_pavilion.png')],
    aspects: { food: '5★ Superb Value', service: '5★ Welcoming', timing: 'Continuous', ambience: 'Vibrant' },
    reply: 'Thank you Aung Kyaw Moe! Our weekend brunch is crafted to give guests a relaxed culinary oasis. See you again on Sunday!',
    repliedAt: '2026-07-07'
  },
  {
    id: 'rev-014',
    shopId: 'r1',
    userName: 'Hlaing Bwar',
    rating: 4,
    comment: 'Very polite waitstaff and comfortable seating. The signature soup was rich and piping hot. Great place to catch up with colleagues.',
    date: '2026-07-05',
    reservationId: 'RES-2026-056',
    visitDate: '2026-07-04',
    table: 'T-07',
    guests: 3,
    spend: '98,000 MMK',
    dishes: ['Seafood Chowder', 'Herb Roast Chicken', 'Iced Hibiscus Tea'],
    photos: [],
    aspects: { food: '4★ Rich Flavors', service: '5★ Polite', timing: 'Prompt', ambience: 'Comfortable' },
    reply: null,
    repliedAt: null
  },
  {
    id: 'rev-015',
    shopId: 'r1',
    userName: 'Charlotte Evans',
    rating: 5,
    comment: 'Outstanding wine list curated by a knowledgeable sommelier! Food was cooked with high precision. Best romantic spot in the city.',
    date: '2026-07-04',
    reservationId: 'RES-2026-061',
    visitDate: '2026-07-03',
    table: 'T-09',
    guests: 2,
    spend: '275,000 MMK',
    dishes: ['Duck Breast with Orange Glaze', 'Pinot Noir 2021', 'Creme Brulee'],
    photos: [Paths.image('menu_item_2.png')],
    aspects: { food: '5★ Masterful', service: '5★ Knowledgeable', timing: 'Relaxed', ambience: 'Intimate' },
    reply: 'Dear Charlotte, thank you for praising our wine pairings! We are delighted you had a romantic evening with us.',
    repliedAt: '2026-07-05'
  },
  {
    id: 'rev-016',
    shopId: 'r1',
    userName: 'Ko Myo Zaw',
    rating: 3,
    comment: 'The atmosphere is top-notch, but our main courses arrived lukewarm. Waiter offered to heat them up, which was appreciated, but shouldn’t happen at this price point.',
    date: '2026-07-03',
    reservationId: 'RES-2026-065',
    visitDate: '2026-07-02',
    table: 'T-03',
    guests: 2,
    spend: '140,000 MMK',
    dishes: ['Grilled Tenderloin', 'Mushroom Tagliatelle', 'Berry Lemonade'],
    photos: [],
    aspects: { food: '3★ Lukewarm', service: '4★ Helpful', timing: 'Delayed', ambience: 'Scenic' },
    reply: null,
    repliedAt: null
  },
  {
    id: 'rev-017',
    shopId: 'r1',
    userName: 'Ei Phyu Phyu',
    rating: 5,
    comment: 'Celebrated my mother’s 60th birthday here. The restaurant surprised her with a customized card signed by the staff and a floral centerpiece. Incredibly thoughtful!',
    date: '2026-07-02',
    reservationId: 'RES-2026-070',
    visitDate: '2026-07-01',
    table: 'VIP-1',
    guests: 8,
    spend: '620,000 MMK',
    dishes: ['Celebration Banquet Set', 'Steamed Red Snapper', 'Gold Leaf Opera Cake'],
    photos: [Paths.image('glass_pavilion.png'), Paths.image('about_banner.png')],
    aspects: { food: '5★ Sumptuous', service: '5★ Heartwarming', timing: 'Flawless', ambience: 'Celebratory' },
    reply: 'Happy 60th Birthday to your beloved mother, Ei Phyu Phyu! Hosting milestones like this is the heart of what we do. Warmest regards from the entire team.',
    repliedAt: '2026-07-02'
  },
  {
    id: 'rev-018',
    shopId: 'r1',
    userName: 'Brian O’Connor',
    rating: 4,
    comment: 'Solid dinner overall. The seafood bisque was velvety and packed with crab meat. Acoustic jazz quartet on Thursday was a delightful touch.',
    date: '2026-07-01',
    reservationId: 'RES-2026-073',
    visitDate: '2026-06-30',
    table: 'T-06',
    guests: 2,
    spend: '155,000 MMK',
    dishes: ['Crab Bisque', 'Angus Burger', 'Craft Pale Ale'],
    photos: [Paths.image('menu_item_1.png')],
    aspects: { food: '4★ Velvety & Rich', service: '4★ Efficient', timing: 'Normal', ambience: 'Live Jazz' },
    reply: null,
    repliedAt: null
  },
  {
    id: 'rev-019',
    shopId: 'r1',
    userName: 'Khin Myat Noe',
    rating: 5,
    comment: 'I love that their gluten-free options are clearly labeled and handled with extreme allergen care. Felt completely safe dining out.',
    date: '2026-06-30',
    reservationId: 'RES-2026-078',
    visitDate: '2026-06-29',
    table: 'T-04',
    guests: 2,
    spend: '115,000 MMK',
    dishes: ['Gluten-Free Risotto', 'Seared Scallops', 'Organic Mint Tea'],
    photos: [],
    aspects: { food: '5★ Allergen-Safe', service: '5★ Careful', timing: 'Fast', ambience: 'Clean' },
    reply: 'Thank you Khin Myat Noe! Food safety and allergen peace of mind are top priorities for our culinary kitchen.',
    repliedAt: '2026-07-01'
  },
  {
    id: 'rev-020',
    shopId: 'r1',
    userName: 'Min Thant Han',
    rating: 2,
    comment: 'The air conditioning in the back salon was dripping condensation on our table. Staff moved us to a smaller table, but it put a damper on our evening.',
    date: '2026-06-29',
    reservationId: 'RES-2026-082',
    visitDate: '2026-06-28',
    table: 'T-02',
    guests: 4,
    spend: '180,000 MMK',
    dishes: ['BBQ Pork Ribs', 'Loaded Potato Wedges', 'Craft Cider'],
    photos: [],
    aspects: { food: '3★ Decent', service: '3★ Apologetic', timing: 'Average', ambience: '1★ AC Leak' },
    reply: null,
    repliedAt: null
  },
  {
    id: 'rev-021',
    shopId: 'r1',
    userName: 'Yuki Takahashi',
    rating: 5,
    comment: 'Wonderful blend of Asian spices and modern culinary flair. The spicy prawn rolls and matcha dessert were authentic and beautifully plated.',
    date: '2026-06-28',
    reservationId: 'RES-2026-085',
    visitDate: '2026-06-27',
    table: 'Terrace-3',
    guests: 2,
    spend: '135,000 MMK',
    dishes: ['Spicy Prawn Tempura', 'Matcha Parfait', 'Japanese Sencha'],
    photos: [Paths.image('sakura_garden.png'), Paths.image('menu_item_2.png')],
    aspects: { food: '5★ Authentic Plating', service: '5★ Fast', timing: 'Swift', ambience: 'Tranquil' },
    reply: 'Arigato gozaimasu Yuki-san! We are thrilled to hear your appreciation for our culinary fusion and matcha creations.',
    repliedAt: '2026-06-29'
  },
  {
    id: 'rev-022',
    shopId: 'r1',
    userName: 'Daw Khin Saw',
    rating: 5,
    comment: 'The waitstaff are always so gracious with senior guests. Wheelchair access was seamless, and the manager reserved a ground-floor booth for us.',
    date: '2026-06-27',
    reservationId: 'RES-2026-089',
    visitDate: '2026-06-26',
    table: 'T-01',
    guests: 3,
    spend: '145,000 MMK',
    dishes: ['Braised Tender Beef', 'Steamed Jasmine Rice', 'Ginger Lemongrass Tea'],
    photos: [],
    aspects: { food: '5★ Comforting', service: '5★ Compassionate', timing: 'Paced', ambience: 'Accessible' },
    reply: 'Dear Daw Khin Saw, ensuring all our guests dine with absolute comfort and accessibility is our pleasure. See you and your family again soon!',
    repliedAt: '2026-06-28'
  },
  {
    id: 'rev-023',
    shopId: 'r1',
    userName: 'Alexander Wright',
    rating: 4,
    comment: 'Great cocktail menu with local Myanmar botanicals. Food was well-balanced. It gets quite bustling around 8 PM, so booking in advance is a must.',
    date: '2026-06-26',
    reservationId: 'RES-2026-092',
    visitDate: '2026-06-25',
    table: 'T-08',
    guests: 2,
    spend: '160,000 MMK',
    dishes: ['Botanical Gin Cocktail', 'Crispy Soft Shell Crab', 'Truffle Fries'],
    photos: [Paths.image('menu_item_1.png')],
    aspects: { food: '4★ Creative', service: '4★ Energetic', timing: 'Good', ambience: 'Lively' },
    reply: null,
    repliedAt: null
  },
  {
    id: 'rev-024',
    shopId: 'r1',
    userName: 'Wai Yan Phyo',
    rating: 5,
    comment: 'Had the degustation menu for our date night. Every course came with a detailed storytelling card. Felt like dining in a Michelin-starred Parisian restaurant!',
    date: '2026-06-25',
    reservationId: 'RES-2026-095',
    visitDate: '2026-06-24',
    table: 'VIP-2',
    guests: 2,
    spend: '310,000 MMK',
    dishes: ['7-Course Degustation', 'Smoked Duck Breast', 'Champagne Brut'],
    photos: [Paths.image('glass_pavilion.png'), Paths.image('menu_item_2.png')],
    aspects: { food: '5★ Michelin Worthy', service: '5★ Exquisite', timing: 'Synchronized', ambience: 'Enchanting' },
    reply: 'Thank you Wai Yan Phyo! Our Executive Chef designed the degustation to take our diners on a sensory journey. We are thrilled you loved it.',
    repliedAt: '2026-06-26'
  },
  {
    id: 'rev-025',
    shopId: 'r1',
    userName: 'Seng Nu',
    rating: 3,
    comment: 'The flavors were pleasant, but portions were on the smaller side for the price tag. Expected a bit more hearty serving for the main beef dish.',
    date: '2026-06-24',
    reservationId: 'RES-2026-099',
    visitDate: '2026-06-23',
    table: 'T-05',
    guests: 2,
    spend: '125,000 MMK',
    dishes: ['Slow-Cooked Beef Cheek', 'Glazed Baby Carrots', 'Sparkling Water'],
    photos: [],
    aspects: { food: '3★ Small Portions', service: '4★ Polite', timing: 'Prompt', ambience: 'Modern' },
    reply: null,
    repliedAt: null
  },
  {
    id: 'rev-026',
    shopId: 'r1',
    userName: 'Jessica Lee',
    rating: 5,
    comment: 'The garden terrace setting at sunset is unforgettable! We snapped gorgeous photos and the staff offered to take our group pictures without us even asking.',
    date: '2026-06-23',
    reservationId: 'RES-2026-104',
    visitDate: '2026-06-22',
    table: 'Terrace-2',
    guests: 5,
    spend: '270,000 MMK',
    dishes: ['Sunset Sangria Pitcher', 'Tapas Platter', 'Burrata Salad'],
    photos: [Paths.image('lakeview_terrace.png'), Paths.image('about_banner.png')],
    aspects: { food: '5★ Fresh Tapas', service: '5★ Proactive', timing: 'Smooth', ambience: 'Unforgettable Sunset' },
    reply: 'Thank you Jessica! Sunset on the terrace is pure magic. We are so glad our team could capture those memories for you.',
    repliedAt: '2026-06-24'
  },
  {
    id: 'rev-027',
    shopId: 'r1',
    userName: 'U Aung San',
    rating: 4,
    comment: 'Traditional Myanmar fusion Done right. High standards of hygiene, spotless open kitchen, and crisp table linens. Highly recommend to business hosts.',
    date: '2026-06-22',
    reservationId: 'RES-2026-108',
    visitDate: '2026-06-21',
    table: 'VIP-1',
    guests: 4,
    spend: '320,000 MMK',
    dishes: ['River Prawns with Tamarind Gravy', 'Steamed Rice Cakes', 'Lemongrass Tea'],
    photos: [Paths.image('golden_mandalay.png')],
    aspects: { food: '5★ Authentic Fusion', service: '4★ Formal', timing: 'Precise', ambience: 'Pristine' },
    reply: null,
    repliedAt: null
  },
  {
    id: 'rev-028',
    shopId: 'r1',
    userName: 'Nilar Win',
    rating: 5,
    comment: 'The mocktails are inventive! As someone who does not drink alcohol, I appreciated having complex, handcrafted zero-proof options rather than just sweet sodas.',
    date: '2026-06-21',
    reservationId: 'RES-2026-112',
    visitDate: '2026-06-20',
    table: 'T-04',
    guests: 2,
    spend: '88,000 MMK',
    dishes: ['Zero-Proof Botanical Tonic', 'Pan-Roasted Chicken', 'Lemon Posset'],
    photos: [Paths.image('menu_item_1.png')],
    aspects: { food: '5★ Inventive', service: '5★ Helpful', timing: 'Fast', ambience: 'Cozy' },
    reply: 'Thank you Nilar Win! Our bar team works hard on our zero-proof mocktails so every guest enjoys a layered, festive beverage.',
    repliedAt: '2026-06-22'
  },
  {
    id: 'rev-029',
    shopId: 'r1',
    userName: 'Marcus Sterling',
    rating: 1,
    comment: 'Bill included an unauthorized 15% surcharge that was not mentioned anywhere on the physical menu or booking portal. Management took 20 minutes to clarify.',
    date: '2026-06-20',
    reservationId: 'RES-2026-117',
    visitDate: '2026-06-19',
    table: 'T-07',
    guests: 2,
    spend: '190,000 MMK',
    dishes: ['Grilled Ribeye', 'Imported Beer', 'House Salad'],
    photos: [],
    aspects: { food: '3★ Average', service: '1★ Billing Confusion', timing: 'Excessive Billing Delay', ambience: 'Frustrating' },
    reply: null,
    repliedAt: null
  },
  {
    id: 'rev-030',
    shopId: 'r1',
    userName: 'Thida Swe',
    rating: 4,
    comment: 'Very pleasant lunch meeting. Fast Wi-Fi, quiet corners, and prompt bill settlement. The salmon fillet was moist with crispy skin.',
    date: '2026-06-19',
    reservationId: 'RES-2026-121',
    visitDate: '2026-06-18',
    table: 'T-02',
    guests: 2,
    spend: '105,000 MMK',
    dishes: ['Crisp Skin Salmon', 'Quinoa Salad', 'Sparkling Mineral Water'],
    photos: [Paths.image('menu_item_2.png')],
    aspects: { food: '5★ Perfectly Moist', service: '4★ Attentive', timing: 'Swift', ambience: 'Conducive to Work' },
    reply: null,
    repliedAt: null
  },
  {
    id: 'rev-031',
    shopId: 'r1',
    userName: 'Kyaw Zin Htet',
    rating: 5,
    comment: 'One of the smoothest booking experiences I’ve had in Yangon! Booked via EzBookNow, got table confirmation instantly, and our table was ready on the dot.',
    date: '2026-06-18',
    reservationId: 'RES-2026-125',
    visitDate: '2026-06-17',
    table: 'T-09',
    guests: 4,
    spend: '210,000 MMK',
    dishes: ['Grilled Seafood Symphony', 'Garlic Bread', 'House White Wine'],
    photos: [Paths.image('glass_pavilion.png')],
    aspects: { food: '5★ Delicious', service: '5★ Seamless', timing: 'Instant Readiness', ambience: 'Inviting' },
    reply: 'Thank you Kyaw Zin Htet! We are so glad our direct booking integration gave you a seamless host-stand arrival experience.',
    repliedAt: '2026-06-19'
  },
  {
    id: 'rev-032',
    shopId: 'r1',
    userName: 'Olivia Taylor',
    rating: 4,
    comment: 'The live saxophone player on Friday night set a wonderful mood. Food was nicely presented. A little noisy near the front door, but enjoyable.',
    date: '2026-06-17',
    reservationId: 'RES-2026-129',
    visitDate: '2026-06-16',
    table: 'T-01',
    guests: 2,
    spend: '135,000 MMK',
    dishes: ['Truffle Tagliatelle', 'Passionfruit Mocktail', 'Warm Lava Cake'],
    photos: [],
    aspects: { food: '4★ Flavorful', service: '4★ Warm', timing: 'Paced', ambience: 'Soulful Live Music' },
    reply: null,
    repliedAt: null
  },
  {
    id: 'rev-033',
    shopId: 'r1',
    userName: 'Tun Tun Naing',
    rating: 5,
    comment: 'The private room has top acoustic insulation and beautiful interior craftsmanship. Perfect for confidential business negotiations.',
    date: '2026-06-16',
    reservationId: 'RES-2026-133',
    visitDate: '2026-06-15',
    table: 'VIP-1',
    guests: 6,
    spend: '540,000 MMK',
    dishes: ['Prime Rib Roast', 'Lobster Thermidor', 'Vintage Bordeaux'],
    photos: [Paths.image('about_banner.png'), Paths.image('menu_item_2.png')],
    aspects: { food: '5★ Decadent', service: '5★ Discreet & Dedicated', timing: 'Impeccable', ambience: 'Private & Quiet' },
    reply: 'Thank you Tun Tun Naing! Discretion and world-class culinary standards are our promises for VIP room guests. We appreciate your high endorsement.',
    repliedAt: '2026-06-17'
  },
  {
    id: 'rev-034',
    shopId: 'r1',
    userName: 'Su Mon Hlaing',
    rating: 3,
    comment: 'Dessert was heavenly, but our tea was served in cups that had noticeable water marks. Expected cleaner glassware in a venue of this caliber.',
    date: '2026-06-15',
    reservationId: 'RES-2026-137',
    visitDate: '2026-06-14',
    table: 'T-06',
    guests: 2,
    spend: '65,000 MMK',
    dishes: ['Pistachio Eclair', 'Earl Grey Pot', 'Fresh Strawberry Tart'],
    photos: [],
    aspects: { food: '4★ Sweet Mastery', service: '3★ Glassware Detail', timing: 'Normal', ambience: 'Charming' },
    reply: null,
    repliedAt: null
  },
  {
    id: 'rev-035',
    shopId: 'r1',
    userName: 'Daniel Kim',
    rating: 5,
    comment: 'Outstanding hospitality! The bartender customized an off-menu cocktail based on my flavor preferences. Truly dedicated service.',
    date: '2026-06-14',
    reservationId: 'RES-2026-140',
    visitDate: '2026-06-13',
    table: 'T-03',
    guests: 2,
    spend: '148,000 MMK',
    dishes: ['Custom Yuzu Smoky Mezcal', 'Pork Belly Sliders', 'Truffle Fries'],
    photos: [Paths.image('menu_item_1.png')],
    aspects: { food: '5★ Artisanal Cocktails', service: '5★ Bespoke Bartending', timing: 'Fast', ambience: 'Energetic' },
    reply: 'Thank you Daniel! Our mixology team loves crafting bespoke drinks. We will let our head bartender know you appreciated his craft.',
    repliedAt: '2026-06-15'
  },
  {
    id: 'rev-036',
    shopId: 'r1',
    userName: 'Chit Oo Maung',
    rating: 4,
    comment: 'Came for our daughter’s graduation. Staff were cheerful, prompt with high chairs and kids cutlery, and the food was well-seasoned.',
    date: '2026-06-13',
    reservationId: 'RES-2026-144',
    visitDate: '2026-06-12',
    table: 'T-07',
    guests: 5,
    spend: '295,000 MMK',
    dishes: ['Family Seafood Paella', 'Crispy Calamari', 'Chocolate Brownie Sundae'],
    photos: [Paths.image('street_bites_cafe.png')],
    aspects: { food: '4★ Family Friendly', service: '5★ Cheerful', timing: 'Good', ambience: 'Festive' },
    reply: null,
    repliedAt: null
  },
  {
    id: 'rev-037',
    shopId: 'r1',
    userName: 'Hannah Schmidt',
    rating: 5,
    comment: 'The architecture of the Glass Pavilion with the natural sunlight pouring in is breathtaking. The Burrata salad was as fresh as any in Italy.',
    date: '2026-06-12',
    reservationId: 'RES-2026-148',
    visitDate: '2026-06-11',
    table: 'T-04',
    guests: 2,
    spend: '130,000 MMK',
    dishes: ['Imported Burrata Salad', 'Wild Mushroom Tart', 'Prosecco DOC'],
    photos: [Paths.image('glass_pavilion.png'), Paths.image('menu_item_2.png')],
    aspects: { food: '5★ Authentic Burrata', service: '5★ Attentive', timing: 'Prompt', ambience: 'Architectural Wonder' },
    reply: 'Vielen Dank Hannah! We designed the Glass Pavilion to maximize natural day-lighting and bring fresh Mediterranean flavors to Yangon.',
    repliedAt: '2026-06-13'
  },
  {
    id: 'rev-038',
    shopId: 'r1',
    userName: 'Myat Noe Thu',
    rating: 2,
    comment: 'Booked a terrace table for a romantic surprise 3 days in advance. When we arrived, they told us terrace was fully booked and put us near the restroom entrance.',
    date: '2026-06-11',
    reservationId: 'RES-2026-152',
    visitDate: '2026-06-10',
    table: 'T-01',
    guests: 2,
    spend: '90,000 MMK',
    dishes: ['Pan-Roasted Chicken', 'Caesar Salad', 'Sparkling Juice'],
    photos: [],
    aspects: { food: '3★ Ok', service: '1★ Seating Mishap', timing: 'Average', ambience: '1★ Near Restroom' },
    reply: null,
    repliedAt: null
  },
  {
    id: 'rev-039',
    shopId: 'r1',
    userName: 'Lucas Martin',
    rating: 5,
    comment: 'Superb dining experience from greeting to checkout. The ribeye was aged to perfection with genuine wood smoke aroma. Deserves all 5 stars.',
    date: '2026-06-10',
    reservationId: 'RES-2026-155',
    visitDate: '2026-06-09',
    table: 'T-08',
    guests: 2,
    spend: '260,000 MMK',
    dishes: ['45-Day Dry Aged Ribeye', 'Grilled Bone Marrow', 'Cabernet Sauvignon'],
    photos: [Paths.image('menu_item_2.png')],
    aspects: { food: '5★ Dry Aged Perfection', service: '5★ Polished', timing: 'Flawless', ambience: 'Intimate Luxury' },
    reply: 'Thank you Lucas! Our in-house dry aging program is a labor of passion. We are thrilled you enjoyed the smoke aroma and marbling.',
    repliedAt: '2026-06-11'
  },
  {
    id: 'rev-040',
    shopId: 'r1',
    userName: 'Daw Win Win Mar',
    rating: 4,
    comment: 'Very polite service and lovely ambient piano music. Our party of eight had a delightful Sunday lunch. We will certainly return next month.',
    date: '2026-06-08',
    reservationId: 'RES-2026-160',
    visitDate: '2026-06-07',
    table: 'VIP-2',
    guests: 8,
    spend: '510,000 MMK',
    dishes: ['Imperial Banquet Seafood Platter', 'Steamed Sea Bass', 'Mango Sago Pudding'],
    photos: [Paths.image('golden_mandalay.png'), Paths.image('lakeview_terrace.png')],
    aspects: { food: '5★ Generous & Fresh', service: '4★ Courteous', timing: 'Smooth', ambience: 'Gentle Piano Ambience' },
    reply: 'Dear Daw Win Win Mar, thank you for your gracious feedback! It was our pleasure to host your gathering, and we look forward to your next visit.',
    repliedAt: '2026-06-09'
  }
];

  // === Notifications ===
  const notifications = [
    { id: 'n1', type: 'reservation_confirmed', title: 'Reservation Confirmed', title_mm: 'ကြိုတင်မှာယူမှု အတည်ပြုပြီး', body: 'Your reservation at The Glass Pavilion on Jul 20 at 7:00 PM has been confirmed.', body_mm: 'မှန်ခန်းမ တွင် ဇူလိုင် ၂၀ ရက် ညနေ ၇ နာရီ ကြိုတင်မှာယူမှု အတည်ပြုပြီးပါပြီ။', readAt: null, createdAt: '2026-07-15T08:30:00', link: '#/user/booking/RES-2026-001' },
    { id: 'n2', type: 'reminder', title: 'Booking Reminder', title_mm: 'ကြိုတင်မှာယူမှု သတိပေးချက်', body: 'Reminder: Your reservation at Golden Mandalay is tomorrow at 12:00 PM.', body_mm: 'သတိပေးချက်: ရွှေမန္တလေး တွင် မနက်ဖြန် နေ့လည် ၁၂ နာရီ ကြိုတင်မှာယူမှု ရှိပါသည်။', readAt: null, createdAt: '2026-07-14T18:00:00', link: '#/user/booking/RES-2026-002' },
    { id: 'n3', type: 'review_reply', title: 'Review Reply', title_mm: 'သုံးသပ်ချက် ပြန်ကြားချက်', body: 'The Glass Pavilion replied to your review.', body_mm: 'မှန်ခန်းမ မှ သင့်သုံးသပ်ချက်ကို ပြန်ကြားပါပြီ။', readAt: '2026-07-13T10:00:00', createdAt: '2026-07-12T15:00:00', link: '#/user/shop/r1' },
    { id: 'n4', type: 'announcement', title: 'System Update', title_mm: 'စနစ်အပ်ဒိတ်', body: 'EzBookNow will undergo maintenance on Jul 25 from 2:00 AM to 4:00 AM.', body_mm: 'EzBookNow ကို ဇူလိုင် ၂၅ ရက် မနက် ၂ နာရီမှ ၄ နာရီထိ ပြုပြင်ထိန်းသိမ်းမည်။', readAt: '2026-07-10T09:00:00', createdAt: '2026-07-10T08:00:00', link: '#/user/announcements' }
  ];

  // === Shop Notifications (S-20) — reservation_notifications table mock ===
  // channel = 'in_app', scoped to current shop_id
  const shopNotifications = [
    // --- Operational Event History (§2) ---
    {
      id: 'sn-op-01', type: 'guest_arrived',
      title: 'Guest Arrived',
      title_mm: 'ဧည့်သည် ရောက်ရှိလာပါပြီ',
      body: `Ko Aung Myat (4 guests) arrived at front desk. Table T-03 ready for seating.`,
      body_mm: `ကိုအောင်မြတ် (ဧည့်သည် ၄ ဦး) ရှေ့ကောင်တာသို့ ရောက်ရှိလာပါပြီ။ စားပွဲ T-03 အဆင်သင့်ရှိပါသည်။`,
      readAt: null, createdAt: `${baseToday}T18:42:00`,
      meta: { reservationId: `RES-${baseToday.replace(/-/g, '')}-004`, table: 'T-03' }
    },
    {
      id: 'sn-op-02', type: 'table_seated',
      title: 'Guests Seated',
      title_mm: 'ဧည့်သည် နေရာထိုင်ပြီးပါပြီ',
      body: `Daw Mya Mya (2 guests) seated at Table T-02. Dining service commenced.`,
      body_mm: `ဒေါ်မြမြ (ဧည့်သည် ၂ ဦး) စားပွဲ T-02 တွင် နေရာထိုင်ပြီးပါပြီ။ စားသောက်မှု စတင်ပါပြီ။`,
      readAt: null, createdAt: `${baseToday}T18:25:00`,
      meta: { reservationId: `RES-${baseToday.replace(/-/g, '')}-002`, table: 'T-02' }
    },
    {
      id: 'sn-op-03', type: 'guest_checked_in',
      title: 'Guest Checked In',
      title_mm: 'ဧည့်သည် အတည်ပြုလက်ခံပြီးပါပြီ',
      body: `U Min Thant (3 guests) completed check-in for 19:00 dinner.`,
      body_mm: `ဦးမင်းသန့် (ဧည့်သည် ၃ ဦး) ၁၉:၀၀ ညစာအတွက် အတည်ပြုလက်ခံပြီးပါပြီ။`,
      readAt: `${baseToday}T18:10:00`, createdAt: `${baseToday}T18:05:00`,
      meta: { reservationId: `RES-${baseToday.replace(/-/g, '')}-003`, table: 'T-05' }
    },
    {
      id: 'sn-op-04', type: 'service_completed',
      title: 'Service Completed',
      title_mm: 'စားသောက်မှု ပြီးဆုံးပါပြီ',
      body: `Table VIP-1 concluded service and settled bill. Ready for sanitization.`,
      body_mm: `စားပွဲ VIP-1 စားသောက်မှု ပြီးဆုံး၍ ရှင်းလင်းရေး ပြုလုပ်နိုင်ပါပြီ။`,
      readAt: `${baseToday}T17:50:00`, createdAt: `${baseToday}T17:45:00`,
      meta: { reservationId: `RES-${baseToday.replace(/-/g, '')}-001`, table: 'VIP-1' }
    },
    {
      id: 'sn-01', type: 'shop_new_booking',
      title: 'New Booking Received',
      title_mm: 'ဘွတ်ကင်အသစ် ရောက်ရှိနေပြီ',
      body: `ဦးကျော်ကျော် made a new reservation (RES-${baseToday.replace(/-/g, '')}-016) for 4 guests on ${baseToday} at 7:00 PM.`,
      body_mm: `ဦးကျော်ကျော် မှ ညနေ ၇:၀၀ ဧည့်သည် ၄ ဦးအတွက် ဘွတ်ကင် (RES-${baseToday.replace(/-/g, '')}-016) ဝင်ရောက်လာပြီ`,
      readAt: null, createdAt: `${baseToday}T10:30:00`,
      meta: { reservationId: `RES-${baseToday.replace(/-/g, '')}-016` }
    },
    {
      id: 'sn-02', type: 'shop_new_booking',
      title: 'New Booking Received',
      title_mm: 'ဘွတ်ကင်အသစ် ရောက်ရှိနေပြီ',
      body: `ဒေါ်သီတာ made a new reservation (RES-${baseToday.replace(/-/g, '')}-015) for 2 guests on ${baseToday} at 12:30 PM.`,
      body_mm: `ဒေါ်သီတာ မှ နေ့လည် ၁၂:၃၀ ဧည့်သည် ၂ ဦးအတွက် ဘွတ်ကင် (RES-${baseToday.replace(/-/g, '')}-015) ဝင်ရောက်လာပြီ`,
      readAt: null, createdAt: `${baseToday}T08:15:00`,
      meta: { reservationId: `RES-${baseToday.replace(/-/g, '')}-015` }
    },
    {
      id: 'sn-03', type: 'booking_cancelled',
      title: 'Booking Cancelled by Guest',
      title_mm: 'ဧည့်သည်မှ ဘွတ်ကင် ဖျက်သိမ်းလိုက်ပြီ',
      body: `ကိုမျိုးထွဋ် cancelled their reservation for ${addDays(baseToday, -1)} at 8:00 PM. (4 guests)`,
      body_mm: `ကိုမျိုးထွဋ် မှ မနေ့က ညနေ ၈:၀၀ ဘွတ်ကင်ကို ဖျက်သိမ်းလိုက်ပြီ (ဧည့်သည် ၄ ဦး)`,
      readAt: null, createdAt: `${addDays(baseToday, -1)}T18:44:00`,
      meta: { reservationId: `RES-${addDays(baseToday, -1).replace(/-/g, '')}-014` }
    },
    {
      id: 'sn-04', type: 'booking_confirmed',
      title: 'Booking Auto-Confirmed',
      title_mm: 'ဘွတ်ကင် အလိုအလျောက် အတည်ပြုပြီ',
      body: `Reservation for မမြတ်သူဇာ (3 guests, ${addDays(baseToday, -2)} at 7:30 PM) has been auto-confirmed.`,
      body_mm: `မမြတ်သူဇာ ၏ ဘွတ်ကင် ဧည့်သည် ၃ ဦး (${addDays(baseToday, -2)} ညနေ ၇:၃၀) သည် အလိုအလျောက် အတည်ပြုပြီ`,
      readAt: `${addDays(baseToday, -2)}T14:00:00`, createdAt: `${addDays(baseToday, -2)}T12:00:00`,
      meta: { reservationId: `RES-${addDays(baseToday, -2).replace(/-/g, '')}-013` }
    },
    {
      id: 'sn-05', type: 'booking_reminder',
      title: 'Upcoming Booking Reminder',
      title_mm: 'ဘွတ်ကင် သတိပေးချက်',
      body: `You have 5 reservations scheduled for ${baseToday}. Earliest booking is at 12:00 PM.`,
      body_mm: `ယနေ့ (${baseToday}) ဘွတ်ကင် ၅ ခု ရှိပါသည်။ အစောဆုံး ဘွတ်ကင် နေ့လည် ၁၂:၀၀`,
      readAt: `${addDays(baseToday, -2)}T08:00:00`, createdAt: `${addDays(baseToday, -2)}T07:00:00`,
      meta: {}
    },
    {
      id: 'sn-06', type: 'shop_new_booking',
      title: 'New Booking Received',
      title_mm: 'ဘွတ်ကင်အသစ် ရောက်ရှိနေပြီ',
      body: 'ဒေါ်ဝင်းမြဝင်း made a reservation for 6 guests on VIP table requested.',
      body_mm: 'ဒေါ်ဝင်းမြဝင်း မှ ဧည့်သည် ၆ ဦး (VIP ဆောင် တောင်းဆို) ဘွတ်ကင် ဝင်ရောက်လာပြီ',
      readAt: `${addDays(baseToday, -3)}T20:00:00`, createdAt: `${addDays(baseToday, -3)}T19:45:00`,
      meta: { reservationId: `RES-${addDays(baseToday, -3).replace(/-/g, '')}-012` }
    },

    // --- Billing & Reports ---
    {
      id: 'sn-07', type: 'monthly_report',
      title: 'Monthly Performance Report Ready',
      title_mm: 'လစဉ် စွမ်းဆောင်ရည် အစီရင်ခံစာ ထွက်ရှိပြီ',
      body: 'Your store performance report is ready. Total revenue: 4,250,000 MMK. Booking count: 87.',
      body_mm: 'လစဉ် စွမ်းဆောင်ရည်အစီရင်ခံစာ ထွက်ရှိပြီ။ စုစုပေါင်းဝင်ငွေ ၄,၂၅၀,၀၀၀ ကျပ်။ ဘွတ်ကင် ၈၇ ခု',
      readAt: null, createdAt: `${addDays(baseToday, -10)}T09:00:00`,
      meta: {}
    },
    {
      id: 'sn-08', type: 'invoice_issued',
      title: 'Invoice Issued — Platform Subscription',
      title_mm: 'လစဉ်ဝန်ဆောင်ခ ပြေစာ ထုတ်ပေးပြီ',
      body: 'Invoice #INV-2026 for 100,000 MMK (Core Plan) has been issued.',
      body_mm: 'ပြေစာ #INV-2026 ၁၀၀,၀၀၀ ကျပ် (Core Plan) ထုတ်ပေးပြီ။',
      readAt: null, createdAt: `${addDays(baseToday, -15)}T08:30:00`,
      meta: {}
    },
    {
      id: 'sn-09', type: 'payout_completed',
      title: 'Payout Completed',
      title_mm: 'ငွေပေးချေမှု ပြီးစီးပြီ',
      body: 'Payout of 3,825,000 MMK (Monthly earnings after 10% commission) has been transferred to your KBZPay account.',
      body_mm: 'လစဉ်ဝင်ငွေ ကော်မရှင် ၁၀% နုတ်ပြီး ၃,၈၂၅,၀၀၀ ကျပ် သင့် KBZPay အကောင့်သို့ လွှဲပြောင်းပြီး',
      readAt: `${addDays(baseToday, -16)}T14:00:00`, createdAt: `${addDays(baseToday, -16)}T13:30:00`,
      meta: {}
    },

    // --- Reviews ---
    {
      id: 'sn-10', type: 'review_new',
      title: 'New Customer Review (5-Star)',
      title_mm: 'ဧည့်သည် သုံးသပ်ချက်အသစ် (၅ ကြယ်ပွင့်)',
      body: 'ဦးကျော်ဇေယျ left a 5-star review: "Outstanding service and ambiance. Will definitely return!"',
      body_mm: 'ဦးကျော်ဇေယျ မှ ၅ ကြယ်ပွင့် သုံးသပ်ချက်: "ဝန်ဆောင်မှုနှင့် ပတ်ဝန်းကျင် ကောင်းလှပါ၏"',
      readAt: null, createdAt: '2026-07-16T21:00:00',
      meta: {}
    },
    {
      id: 'sn-11', type: 'review_new',
      title: 'New Customer Review (3-Star)',
      title_mm: 'ဧည့်သည် သုံးသပ်ချက်အသစ် (၃ ကြယ်ပွင့်)',
      body: 'ဒေါ်ဖြူဖြူ left a 3-star review: "Food was good but service was a bit slow."',
      body_mm: 'ဒေါ်ဖြူဖြူ မှ ၃ ကြယ်ပွင့် သုံးသပ်ချက်: "အစားအစာ ကောင်းပေမယ့် ဝန်ဆောင်မှု နည်းနည်းနှေး"',
      readAt: '2026-07-15T10:00:00', createdAt: '2026-07-14T19:30:00',
      meta: {}
    },

    // --- System ---
    {
      id: 'sn-12', type: 'system_maintenance',
      title: 'Scheduled Maintenance — Jul 25',
      title_mm: 'စီစဉ်ထားသော ပြုပြင်ထိန်းသိမ်းမှု — ဇူလိုင် ၂၅',
      body: 'EzBookNow will undergo scheduled maintenance on Jul 25, 2026 from 2:00–4:00 AM MMT. Some features may be temporarily unavailable.',
      body_mm: '၂၀၂၆ ဇူလိုင် ၂၅ မနက် ၂:၀၀–၄:၀၀ (MMT) ပြုပြင်ထိန်းသိမ်းမှု ပြုလုပ်မည်။ ဝန်ဆောင်မှုအချို့ ယာယီ ရပ်ဆိုင်းသွားနိုင်ပါသည်',
      readAt: null, createdAt: '2026-07-13T09:00:00',
      meta: {}
    },
    {
      id: 'sn-13', type: 'feature_update',
      title: 'New Feature: S-20 Notification Center',
      title_mm: 'လုပ်ဆောင်ချက်အသစ်: S-20 အကြောင်းကြားစာ ဗဟိုဌာန',
      body: 'The Shop Notification Center (S-20) is now available in your dashboard. Manage all booking, billing, and review alerts in one place.',
      body_mm: 'ဆိုင် အကြောင်းကြားစာ ဗဟိုဌာန (S-20) ကို dashboard မှ ဝင်ရောက်နိုင်ပြီ။ ဘွတ်ကင်၊ ငွေကြေးနှင့် သုံးသပ်ချက် အကြောင်းကြားချက်များ တစ်နေရာတည်းမှ စီမံပါ',
      readAt: null, createdAt: '2026-07-17T07:00:00',
      meta: {}
    },
    {
      id: 'sn-14', type: 'announcement',
      title: 'System Announcement from EzBookNow',
      title_mm: 'EzBookNow မှ စနစ်ကြေညာချက်',
      body: 'Ramadan special booking hours support is now available. Enable extended hours in your Availability settings.',
      body_mm: 'ရမ်ဇာန် အထူးဘွတ်ကင်အချိန်ဆိုင်ရာ ပံ့ပိုးမှု ရရှိနိုင်ပြီ။ Availability ဆက်တင်တွင် ချဲ့ထွင်ထားသောအချိန်ကို ဖွင့်ပါ',
      readAt: '2026-07-10T10:00:00', createdAt: '2026-07-10T08:00:00',
      meta: {}
    },
  ];

  // === Coupons ===
  const coupons = [
    { id: 'c1', code: 'WELCOME20', name: 'Welcome Discount', name_mm: 'ကြိုဆိုလျှော့ဈေး', type: 'percentage', value: 20, minOrder: 20000, validUntil: '2026-08-31', claimed: false },
    { id: 'c2', code: 'LUNCH10', name: 'Lunch Special', name_mm: 'နေ့လည်စာအထူး', type: 'percentage', value: 10, minOrder: 10000, validUntil: '2026-07-31', claimed: true },
    { id: 'c3', code: 'BDAY5000', name: 'Birthday Treat', name_mm: 'မွေးနေ့လက်ဆောင်', type: 'fixed', value: 5000, minOrder: 15000, validUntil: '2026-12-31', claimed: false }
  ];

  // === Waitlist ===
  const waitlistEntries = [
    { id: 'wl-1', shopId: 'r1', shopName: 'The Glass Pavilion', date: '2026-07-22', timeSlot: '19:00', guests: 4, status: 'waiting', createdAt: '2026-07-14' },
    { id: 'wl-2', shopId: 'r5', shopName: 'Lakeview Terrace', date: '2026-07-25', timeSlot: '20:00', guests: 2, status: 'notified', claimExpiry: '2026-07-15T23:59:00', createdAt: '2026-07-12' }
  ];

  // === Announcements ===
  const announcements = [
    { id: 'ann-1', title: 'System Maintenance Notice', title_mm: 'စနစ်ပြုပြင်ထိန်းသိမ်းမှုအကြောင်းကြားစာ', body: 'EzBookNow will undergo scheduled maintenance on July 25, 2026 from 2:00 AM to 4:00 AM MMT. During this time, the platform may be temporarily unavailable.', body_mm: 'EzBookNow ကို ၂၀၂၆ ခုနှစ် ဇူလိုင်လ ၂၅ ရက်နေ့ မနက် ၂ နာရီမှ ၄ နာရီ (MMT) အထိ စီစဉ်ထားသော ပြုပြင်ထိန်းသိမ်းမှု ပြုလုပ်ပါမည်။', date: '2026-07-10' },
    { id: 'ann-2', title: 'New Feature: Waitlist Now Available', title_mm: 'လုပ်ဆောင်ချက်အသစ်: စောင့်ဆိုင်းစာရင်းရရှိနိုင်ပါပြီ', body: 'You can now join waitlists for fully booked restaurants. When a spot opens up, you will be notified immediately.', body_mm: 'ကြိုတင်မှာယူမှုပြည့်သော စားသောက်ဆိုင်များတွင် စောင့်ဆိုင်းစာရင်းဝင်နိုင်ပါပြီ။ နေရာလွတ်ရှိလာပါက ချက်ခြင်းအကြောင်းကြားပါမည်။', date: '2026-07-01' }
  ];

  // === Admin — Shop Applications ===
  const shopApplications = [
    { id: 'app-1', shopName: 'Monsoon Restaurant', shopName_mm: 'မွန်ဆွန်း စားသောက်ဆိုင်', area: 'Yangon', applicant: 'Ko Htet', email: 'kohtet@monsoon.com', phone: '+95 9 888 111 222', status: 'pending', submittedAt: '2026-07-14T10:00:00' },
    { id: 'app-2', shopName: 'Blue Mountain Coffee', shopName_mm: 'ဘလူးတောင်ကော်ဖီ', area: 'Mandalay', applicant: 'Ma Thin', email: 'mathin@bmc.com', phone: '+95 9 888 333 444', status: 'pending', submittedAt: '2026-07-13T14:00:00' },
    { id: 'app-3', shopName: 'River Breeze Restaurant', shopName_mm: 'မြစ်လေညှင်းစားသောက်ဆိုင်', area: 'Yangon', applicant: 'U Win', email: 'uwin@riverbreeze.com', phone: '+95 9 888 555 666', status: 'rejected', submittedAt: '2026-07-10T09:00:00' }
  ];

  // === Admin — Users ===
  const adminUsers = [
    { id: 'usr-1', name: 'ဦးကျော်ဇေယျ', email: 'alex@example.com', phone: '+95 9 123 456 789', status: 'active', registeredAt: '2026-01-15', lastLogin: '2026-07-15T08:30:00', auth_provider: 'email', no_show_count: 0, active_bookings: 2 },
    { id: 'usr-2', name: 'May Thet Hnin', email: 'maythet@gmail.com', phone: '+95 9 234 567 890', status: 'active', registeredAt: '2026-02-20', lastLogin: '2026-07-14T19:00:00', auth_provider: 'google', no_show_count: 1, active_bookings: 0 },
    { id: 'usr-3', name: 'Ko Zaw', email: 'kozaw@outlook.com', phone: '+95 9 345 678 901', status: 'suspended', registeredAt: '2026-03-10', lastLogin: '2026-06-01T12:00:00', auth_provider: 'email', no_show_count: 5, active_bookings: 0, suspend_reason: 'Frequent no-shows (5 times without prior notice)' },
    { id: 'usr-4', name: 'Su Su Lwin', email: 'susu@yahoo.com', phone: '+95 9 456 789 012', status: 'active', registeredAt: '2026-04-05', lastLogin: '2026-07-15T07:45:00', auth_provider: 'facebook', no_show_count: 0, active_bookings: 3 },
    { id: 'usr-5', name: 'Thiha Aung', email: 'thiha@gmail.com', phone: '+95 9 567 890 123', status: 'active', registeredAt: '2026-05-12', lastLogin: '2026-07-13T22:15:00', auth_provider: 'email', no_show_count: 2, active_bookings: 1 },
    { id: 'usr-6', name: 'Nandar Htay', email: 'nandar@outlook.com', phone: '+95 9 678 901 234', status: 'active', registeredAt: '2026-06-01', lastLogin: '2026-07-15T10:00:00', auth_provider: 'google', no_show_count: 0, active_bookings: 0 },
    { id: 'usr-7', name: 'Kyaw Swar', email: 'kyawswar@gmail.com', phone: '+95 9 789 012 345', status: 'deleted', registeredAt: '2026-01-20', lastLogin: '2026-05-10T14:00:00', auth_provider: 'email', no_show_count: 3, active_bookings: 0, deleted_at: '2026-06-15T09:00:00' },
    { id: 'usr-8', name: 'Htet Myat', email: 'htetmyat@yahoo.com', phone: '+95 9 890 123 456', status: 'active', registeredAt: '2026-03-25', lastLogin: '2026-07-12T18:30:00', auth_provider: 'facebook', no_show_count: 1, active_bookings: 1 }
  ];

  // === Admin — Audit Log ===
  const auditLogs = [
    {
      id: 'OPLOG-20260715-001',
      created_at: '2026-07-15T14:24:00',
      partition_name: 'operation_logs_y2026m07',
      actor_type: 'super_admin',
      actor_id: 'op-1',
      actor_name: 'ဒေါ်ဖြူဖြူသန်း',
      action: 'payout_processed',
      target_type: 'shops',
      target_id: 'r1',
      target_name: 'The Glass Pavilion (#44892)',
      request_id: 'req_9f8a7b6c5d4e',
      ip_address: '203.81.72.10',
      user_agent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/126.0.0.0',
      status: 'completed',
      type: 'payout_processed',
      operator: 'ဒေါ်ဖြူဖြူသန်း',
      target: 'The Glass Pavilion (#44892)',
      timestamp: '2026-07-15T14:24:00',
      request_body: {
        shop_id: 'r1',
        shop_name: 'The Glass Pavilion',
        payout_amount_mmk: 4500000,
        bank_account: 'CB Bank **** 8821',
        payout_reference: 'PAY-2026-0715-992',
        approval_flow: {
          checked_by: 'Min Thu (Operator)',
          approved_by: 'ဒေါ်ဖြူဖြူသန်း (Super Admin)',
          compliance_passed: true
        }
      }
    },
    {
      id: 'OPLOG-20260715-002',
      created_at: '2026-07-15T11:05:00',
      partition_name: 'operation_logs_y2026m07',
      actor_type: 'operator',
      actor_id: 'op-2',
      actor_name: 'Min Thu',
      action: 'approve_shop',
      target_type: 'shops',
      target_id: 'app-1',
      target_name: 'Monsoon Restaurant (app-1)',
      request_id: 'req_3a4b5c6d7e8f',
      ip_address: '203.81.72.11',
      user_agent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
      status: 'completed',
      type: 'approve_shop',
      operator: 'Min Thu',
      target: 'Monsoon Restaurant (app-1)',
      timestamp: '2026-07-15T11:05:00',
      request_body: {
        application_id: 'app-1',
        shop_name: 'Monsoon Restaurant',
        applicant_name: 'Ko Htet',
        license_number: 'YGN-REST-2026-88',
        assigned_plan: 'Growth',
        commission_rate: '8%',
        approved_at: '2026-07-15T11:05:00Z'
      }
    },
    {
      id: 'OPLOG-20260714-003',
      created_at: '2026-07-14T16:30:00',
      partition_name: 'operation_logs_y2026m07',
      actor_type: 'system',
      actor_id: 'sys-cron',
      actor_name: 'System Worker',
      action: 'suspend_user',
      target_type: 'users',
      target_id: 'usr-3',
      target_name: 'Ko Zaw (usr-3)',
      request_id: 'req_8b9c0d1e2f3a',
      ip_address: '10.0.4.12',
      user_agent: 'EzBookNow-Worker/2.4.0 (Linux x86_64)',
      status: 'completed',
      type: 'suspend_user',
      operator: 'System Worker',
      target: 'Ko Zaw (usr-3)',
      timestamp: '2026-07-14T16:30:00',
      request_body: {
        user_id: 'usr-3',
        user_name: 'Ko Zaw',
        trigger_rule: 'NFR-AUTO-SUSPEND-05',
        no_show_count: 5,
        recent_no_shows: ['RES-2026-031', 'RES-2026-044', 'RES-2026-049', 'RES-2026-052', 'RES-2026-060'],
        action_taken: 'Account suspended for 30 days',
        notify_user_sent: true
      }
    },
    {
      id: 'OPLOG-20260714-004',
      created_at: '2026-07-14T10:00:00',
      partition_name: 'operation_logs_y2026m07',
      actor_type: 'super_admin',
      actor_id: 'op-1',
      actor_name: 'ဒေါ်ဖြူဖြူသန်း',
      action: 'refund_booking',
      target_type: 'refunds',
      target_id: 'RES-2026-099',
      target_name: 'Reservation: RES-2026-099',
      request_id: 'req_7e8f9a0b1c2d',
      ip_address: '203.81.72.10',
      user_agent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/126.0.0.0',
      status: 'completed',
      type: 'refund_booking',
      operator: 'ဒေါ်ဖြူဖြူသန်း',
      target: 'Reservation: RES-2026-099',
      timestamp: '2026-07-14T10:00:00',
      request_body: {
        reservation_id: 'RES-2026-099',
        refund_id: 'ref-1',
        amount_mmk: 45000,
        gateway: 'KPay Instant Refund API',
        reason: 'Customer cancelled > 24 hours prior to booking time',
        gateway_transaction_id: 'KP-REF-20260714-9981'
      }
    },
    {
      id: 'OPLOG-20260713-005',
      created_at: '2026-07-13T09:15:00',
      partition_name: 'operation_logs_y2026m07',
      actor_type: 'operator',
      actor_id: 'op-3',
      actor_name: 'Phyu Phyu',
      action: 'update_master',
      target_type: 'master',
      target_id: 'area-04',
      target_name: 'Area: New Mandalay Zone',
      request_id: 'req_4d5e6f7a8b9c',
      ip_address: '103.25.241.88',
      user_agent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
      status: 'completed',
      type: 'update_master',
      operator: 'Phyu Phyu',
      target: 'Area: New Mandalay Zone',
      timestamp: '2026-07-13T09:15:00',
      request_body: {
        master_table: 'mst_areas',
        target_code: 'MDY-NEW-04',
        changes: {
          name_mm: { old: 'မန္တလေး တောင်ပိုင်း', new: 'မန္တလေး မြို့သစ်ဇုန်' },
          delivery_charge_mmk: { old: 1500, new: 2000 }
        }
      }
    },
    {
      id: 'OPLOG-20260712-006',
      created_at: '2026-07-12T08:30:00',
      partition_name: 'operation_logs_y2026m07',
      actor_type: 'super_admin',
      actor_id: 'op-1',
      actor_name: 'ဒေါ်ဖြူဖြူသန်း',
      action: 'export_rpt10',
      target_type: 'reports',
      target_id: 'RPT-10',
      target_name: 'RPT-10 Operation Log CSV',
      request_id: 'req_1a2b3c4d5e6f',
      ip_address: '203.81.72.10',
      user_agent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/126.0.0.0',
      status: 'completed',
      type: 'export_rpt10',
      operator: 'ဒေါ်ဖြူဖြူသန်း',
      target: 'RPT-10 Operation Log CSV',
      timestamp: '2026-07-12T08:30:00',
      request_body: {
        report_code: 'RPT-10',
        report_name: 'Audit Trail Operation Log Export',
        filter_date_start: '2026-07-01',
        filter_date_end: '2026-07-12',
        actor_filter: 'all',
        total_rows_exported: 1240,
        async_job_id: 'JOB-RPT10-20260712-09',
        audit_note: 'Audit the Auditor: Export recorded in operation_logs per PDPA security policy.'
      }
    },
    {
      id: 'OPLOG-20260625-007',
      created_at: '2026-06-25T15:10:00',
      partition_name: 'operation_logs_y2026m06',
      actor_type: 'user',
      actor_id: 'usr-1',
      actor_name: 'ဦးကျော်ဇေယျ',
      action: 'cancel_reservation',
      target_type: 'reservations',
      target_id: 'RES-2026-050',
      target_name: 'Sakura Garden (#RES-2026-050)',
      request_id: 'req_5e6f7a8b9c0d',
      ip_address: '103.81.75.12',
      user_agent: 'EzBookNow-iOSApp/3.1.0 (iPhone 15 Pro)',
      status: 'completed',
      type: 'cancel_reservation',
      operator: 'ဦးကျော်ဇေယျ',
      target: 'Sakura Garden (#RES-2026-050)',
      timestamp: '2026-06-25T15:10:00',
      request_body: {
        reservation_id: 'RES-2026-050',
        shop_id: 'r3',
        guests: 4,
        cancel_reason: 'Schedule conflict',
        cancellation_fee_applied: 0
      }
    },
    {
      id: 'OPLOG-20260518-008',
      created_at: '2026-05-18T10:00:00',
      partition_name: 'operation_logs_y2026m05',
      actor_type: 'system',
      actor_id: 'bat-10',
      actor_name: 'BAT-10 Archiver',
      action: 'archive_logs',
      target_type: 'system',
      target_id: 'operation_logs_y2023m05',
      target_name: 'Partition: operation_logs_y2023m05',
      request_id: 'req_6f7a8b9c0d1e',
      ip_address: '10.0.4.10',
      user_agent: 'EzBookNow-BatchRunner/1.0.0',
      status: 'completed',
      type: 'archive_logs',
      operator: 'BAT-10 Archiver',
      target: 'Partition: operation_logs_y2023m05',
      timestamp: '2026-05-18T10:00:00',
      request_body: {
        batch_job: 'BAT-10',
        action: 'cold_storage_archive_and_prune',
        target_partition: 'operation_logs_y2023m05',
        archived_rows: 542910,
        destination_bucket: 's3://ezbooknow-audit-archive-bucket/2023/m05.parquet',
        pruned_from_db: true,
        execution_time_seconds: 142.5
      }
    }
  ];

  // === Admin — Operators ===
  const operators = [
    { id: 'op-1', name: 'ဒေါ်ဖြူဖြူသန်း', email: 'phyuphyuthan@ezbooknow.com', role: 'super_admin', status: 'active', createdAt: '2025-06-01', lastLogin: '2026-07-15T09:00:00' },
    { id: 'op-2', name: 'Min Thu', email: 'minthu@ezbooknow.com', role: 'operator', status: 'active', createdAt: '2025-08-15', lastLogin: '2026-07-15T08:30:00' },
    { id: 'op-3', name: 'Phyu Phyu', email: 'phyuphyu@ezbooknow.com', role: 'operator', status: 'active', createdAt: '2026-01-10', lastLogin: '2026-07-14T18:00:00' }
  ];

  // === Plans ===
  const plans = [
    { code: 'core', name: 'Core', name_mm: 'Core', price_mmk: 50000, price_usd: null, max_menus: 20, max_staff: 3, features: { online_booking: true, manual_booking: true, basic_dashboard: true, coupons: false, analytics: false, online_payment: false, reviews: false, crm: false, viber_broadcast: false, sns: false, loyalty: false }, sort_order: 1, is_active: true, created_at: '2026-01-01', updated_at: '2026-01-01' },
    { code: 'growth', name: 'Growth', name_mm: 'Growth', price_mmk: 100000, price_usd: null, max_menus: 50, max_staff: 10, features: { online_booking: true, manual_booking: true, basic_dashboard: true, coupons: true, analytics: true, online_payment: true, reviews: true, crm: false, viber_broadcast: false, sns: false, loyalty: false }, sort_order: 2, is_active: true, created_at: '2026-01-01', updated_at: '2026-01-01' },
    { code: 'enterprise', name: 'Enterprise', name_mm: 'Enterprise', price_mmk: 200000, price_usd: null, max_menus: 999, max_staff: 999, features: { online_booking: true, manual_booking: true, basic_dashboard: true, coupons: true, analytics: true, online_payment: true, reviews: true, crm: true, viber_broadcast: true, sns: true, loyalty: true }, sort_order: 3, is_active: true, created_at: '2026-01-01', updated_at: '2026-01-01' }
  ];

  // === S-01 Contract & Usage Snapshot ===
  // Mirrors subscription_usages, shop_plans, and billing_settings (BD v2.5 / 2026-10-25 No.78, No.81).
  const s01ContractUsageScenarios = {
    trial: {
      subscription: { status: 'trial', plan_code: 'trial', trial_ends_on: '2026-08-30' },
      shop_plan: { code: 'trial', name: 'Free Trial', monthly_reservation_quota: null },
      subscription_usage: { completed_count: 21, checked_in_count: 2, trial_days_remaining: 42, overage_count: 0, estimated_overage_fee_mmk: 0, shop_count: 1 },
      billing_settings: { effective_from: '2026-07-01', timezone: 'Asia/Yangon', snapshot_at: '2026-07-19T23:59:59+06:30' }
    },
    trial_warning: {
      subscription: { status: 'trial', plan_code: 'trial', trial_ends_on: '2026-07-24' },
      shop_plan: { code: 'trial', name: 'Free Trial', monthly_reservation_quota: null },
      subscription_usage: { completed_count: 24, checked_in_count: 1, trial_days_remaining: 5, overage_count: 0, estimated_overage_fee_mmk: 0, shop_count: 1 },
      billing_settings: { effective_from: '2026-07-01', timezone: 'Asia/Yangon', snapshot_at: '2026-07-19T23:59:59+06:30' },
      trial_warning: true
    },
    starter: {
      subscription: { status: 'active', plan_code: 'starter' },
      shop_plan: { code: 'starter', name: 'Starter', monthly_reservation_quota: 75, overage_rate_mmk: 2500 },
      subscription_usage: { completed_count: 46, checked_in_count: 3, trial_days_remaining: null, overage_count: 0, estimated_overage_fee_mmk: 0, shop_count: 1 },
      billing_settings: { effective_from: '2026-07-01', timezone: 'Asia/Yangon', snapshot_at: '2026-07-19T23:59:59+06:30' }
    },
    standard: {
      subscription: { status: 'active', plan_code: 'standard' },
      shop_plan: { code: 'standard', name: 'Standard', monthly_reservation_quota: null, overage_rate_mmk: 0 },
      subscription_usage: { completed_count: 74, checked_in_count: 5, trial_days_remaining: null, overage_count: 0, estimated_overage_fee_mmk: 0, shop_count: 2 },
      billing_settings: { effective_from: '2026-07-01', timezone: 'Asia/Yangon', snapshot_at: '2026-07-19T23:59:59+06:30' }
    },
    unlimited: {
      subscription: { status: 'active', plan_code: 'standard' },
      shop_plan: { code: 'standard', name: 'Standard', monthly_reservation_quota: null, overage_rate_mmk: 0 },
      subscription_usage: { completed_count: 74, checked_in_count: 5, trial_days_remaining: null, overage_count: 0, estimated_overage_fee_mmk: 0, shop_count: 2 },
      billing_settings: { effective_from: '2026-07-01', timezone: 'Asia/Yangon', snapshot_at: '2026-07-19T23:59:59+06:30' }
    },
    cancelled: {
      subscription: { status: 'cancelled', plan_code: 'standard', ended_on: '2026-08-31' },
      shop_plan: { code: 'standard', name: 'Standard', monthly_reservation_quota: null, overage_rate_mmk: 0 },
      subscription_usage: { completed_count: 58, checked_in_count: 2, trial_days_remaining: null, overage_count: 0, estimated_overage_fee_mmk: 0, shop_count: 1 },
      billing_settings: { effective_from: '2026-07-01', timezone: 'Asia/Yangon', snapshot_at: '2026-07-19T23:59:59+06:30' }
    },
    trial_ended: {
      subscription: { status: 'trial_ended', plan_code: 'trial', trial_ends_on: '2026-07-15' },
      shop_plan: { code: 'trial', name: 'Free Trial', monthly_reservation_quota: null },
      subscription_usage: { completed_count: 30, checked_in_count: 0, trial_days_remaining: 0, overage_count: 0, estimated_overage_fee_mmk: 0, shop_count: 1 },
      billing_settings: { effective_from: '2026-07-01', timezone: 'Asia/Yangon', snapshot_at: '2026-07-19T23:59:59+06:30' }
    }
  };

  // === Time Slots ===
  function getTimeSlots() {
    return {
      lunch: [
        { time: '11:30 AM', available: 4 },
        { time: '12:00 PM', available: 2 },
        { time: '12:30 PM', available: 0 },
        { time: '1:00 PM', available: 3 },
        { time: '1:30 PM', available: 5 },
        { time: '2:00 PM', available: 1 }
      ],
      dinner: [
        { time: '6:00 PM', available: 6 },
        { time: '6:30 PM', available: 3 },
        { time: '7:00 PM', available: 2 },
        { time: '7:30 PM', available: 4 },
        { time: '8:00 PM', available: 1 },
        { time: '8:30 PM', available: 0 },
        { time: '9:00 PM', available: 2 },
        { time: '9:30 PM', available: 5 },
        { time: '10:00 PM', available: 0 }
      ]
    };
  }

  // === Business Hours ===
  const businessHours = [
    { day: 'monday', open: '10:00', close: '22:00', lastOrder: '21:00', isOpen: true },
    { day: 'tuesday', open: '10:00', close: '22:00', lastOrder: '21:00', isOpen: true },
    { day: 'wednesday', open: '10:00', close: '22:00', lastOrder: '21:00', isOpen: true },
    { day: 'thursday', open: '10:00', close: '22:00', lastOrder: '21:00', isOpen: true },
    { day: 'friday', open: '10:00', close: '23:00', lastOrder: '22:00', isOpen: true },
    { day: 'saturday', open: '11:00', close: '23:00', lastOrder: '22:00', isOpen: true },
    { day: 'sunday', open: '11:00', close: '21:00', lastOrder: '20:00', isOpen: true }
  ];

  // === Refunds ===
  const refunds = [
    { id: 'ref-1', reservationId: 'RES-2026-050', shopName: 'Sakura Garden', userName: 'Ko Myat', amount: 45000, status: 'requested', requestedAt: '2026-07-14' },
    { id: 'ref-2', reservationId: 'RES-2026-048', shopName: 'Lakeview Terrace', userName: 'Ma Hla', amount: 80000, status: 'approved', requestedAt: '2026-07-13' },
    { id: 'ref-3', reservationId: 'RES-2026-042', shopName: 'The Glass Pavilion', userName: 'U Tin', amount: 120000, status: 'processing', requestedAt: '2026-07-12' }
  ];

  // Helper: format MMK
  function formatMMK(amount) {
    return amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',') + ' MMK';
  }

  // Helper: format date
  function formatDate(dateStr) {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  }

  // Helper: Hybrid Notification Timestamp Formatter
  // < 5m: "Just now" / "ယခုလေးတင်"
  // Same day: "12:30 PM" / "နေ့လယ် ၁၂:၃၀"
  // Yesterday: "Yesterday 06:44 PM" / "မနေ့က ညနေ ၆:၄၄"
  // Older: "Jul 15"
  function formatNotifTime(dateStr, lang) {
    if (!dateStr) return '';
    const currentLang = lang || (typeof I18n !== 'undefined' ? I18n.getLang() : 'en');
    const isMm = currentLang === 'mm';
    const now = Clock.getSimulatedNow();
    const past = new Date(dateStr);
    const diffMs = now - past;

    // Within 5 minutes
    if (diffMs >= 0 && diffMs < 5 * 60 * 1000) {
      return isMm ? 'ယခုလေးတင်' : 'Just now';
    }

    const todayStr = Clock.getBusinessDate();
    const pastDateStr = `${past.getFullYear()}-${String(past.getMonth() + 1).padStart(2, '0')}-${String(past.getDate()).padStart(2, '0')}`;
    const yesterdayStr = addDays(todayStr, -1);

    // Format time: HH:mm with AM/PM or Myanmar time period
    let hours = past.getHours();
    const minutes = String(past.getMinutes()).padStart(2, '0');
    const ampm = hours >= 12 ? 'PM' : 'AM';
    const displayHours = hours % 12 || 12;
    const timeFormattedEn = `${displayHours}:${minutes} ${ampm}`;

    let mmPeriod = 'မနက်';
    if (hours >= 12 && hours < 16) mmPeriod = 'နေ့လည်';
    else if (hours >= 16 && hours < 19) mmPeriod = 'ညနေ';
    else if (hours >= 19 || hours < 5) mmPeriod = 'ည';
    const timeFormattedMm = `${mmPeriod} ${displayHours}:${minutes}`;

    if (pastDateStr === todayStr) {
      return isMm ? timeFormattedMm : timeFormattedEn;
    } else if (pastDateStr === yesterdayStr) {
      return isMm ? `မနေ့က ${timeFormattedMm}` : `Yesterday ${timeFormattedEn}`;
    } else {
      const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      return `${monthNames[past.getMonth()]} ${past.getDate()}`;
    }
  }

  // Helper: time ago (Clock-aware)
  function timeAgo(dateStr) {
    const now = Clock.getSimulatedNow();
    const past = new Date(dateStr);
    const diffMs = now - past;
    const diffMins = Math.floor(diffMs / 60000);
    if (diffMins < 1) return (typeof I18n !== 'undefined' && I18n.getLang() === 'mm') ? 'ယခုလေးတင်' : 'Just now';
    if (diffMins < 60) return `${diffMins}m ${(typeof I18n !== 'undefined' ? I18n.t('ago') : 'ago') || 'ago'}`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours}h ${(typeof I18n !== 'undefined' ? I18n.t('ago') : 'ago') || 'ago'}`;
    const diffDays = Math.floor(diffHours / 24);
    return `${diffDays}d ${(typeof I18n !== 'undefined' ? I18n.t('ago') : 'ago') || 'ago'}`;
  }

  // === Centralized Shop Portal Config, Demo Auth & Scenario Presets ===
  const shopPortalConfig = Object.freeze({
    domain: 'ezbooknow.com',
    supportEmail: 'support@ezbooknow.com',
    supportPhone: '09-770001111',
    defaultSuspensionDate: '2026-08-01',
    maskedPhoneFallback: '+95 9 ••• ••• 666',
    fallbackPhone: '+95 9 527 993 437',
    get fallbackShop() {
      return {
        id: 'r1',
        name: 'The Glass Pavilion',
        name_mm: 'ဖန်နန်းတော် စားသောက်ဆိုင်',
        slug: 'the-glass-pavilion',
        status: 'active',
        phone: '+95 9 123 456 789',
        logo_url: typeof Paths !== 'undefined' ? Paths.image('glass_pavilion.png') : 'glass_pavilion.png'
      };
    }
  });

  const demoAuth = Object.freeze({
    defaultOwnerEmail: 'chef@glasspavilion.com',
    defaultStaffEmail: 'staff@glasspavilion.com',
    defaultOperatorEmail: 'operator@ezbooknow.com',
    accounts: Object.freeze({
      'chef@glasspavilion.com': Object.freeze({
        password: 'chef123a',
        role: 'shop_owner',
        displayName: 'Chef Aung (Owner)',
        twofaEnabled: true
      }),
      'staff@glasspavilion.com': Object.freeze({
        password: 'staff123a',
        role: 'shop_staff',
        displayName: 'Maung Maung (Staff)',
        twofaEnabled: false
      }),
      's.jenkins@partner-acme.com': Object.freeze({
        password: 'staff123a',
        role: 'shop_staff',
        displayName: 'Sarah Jenkins (Staff - Multi-Store)',
        twofaEnabled: false
      })
    }),
    reissuedRecoveryCodes: Object.freeze([
      '7K9P-4X2M', '9D3F-8J1A', '2N5B-6Q8W', '4M1L-9P0Z', '8T2Y-3C5V',
      '1B7R-5N9K', '6Q4W-2M8L', '3C9P-7X1A', '5V2D-8J4F', '0Z6T-1B3R'
    ]),
    operatorSecretKey: 'EZBK-OPR7-K92X-M4W1',
    operatorRecoveryCodes: Object.freeze([
      'RC-9812-4019', 'RC-3321-8845', 'RC-7714-2091', 'RC-5520-9134', 'RC-6619-3320',
      'RC-1194-8821', 'RC-4402-7716', 'RC-8831-5509', 'RC-2245-6671', 'RC-9908-1143'
    ]),
    totpCode: '123456',
    currentPasswords: Object.freeze(['password123', 'admin123']),
    secretKeyRaw: 'EZBKSHP1SECRETM2',
    secretKeyDisplay: 'EZBK SHP1 SECR ETM2'
  });

  const demoPresets = Object.freeze({
    vipCustomer: Object.freeze({
      name: 'Daw Khin Myo Thu (ဒေါ်ခင်မျိုးသူ)',
      phone: '+95 9 791 234567',
      email: 'khinmyothu@example.com',
      notes: 'VIP regular customer; window seat preferred; gluten allergy.'
    }),
    immediatePhoneGuest: Object.freeze({
      name: 'Phone Guest (U Min Thu)',
      phone: '+95 9 421 987654'
    }),
    getRushBookings(selectedDate) {
      return [
        { id: 'SR-R01', name: 'Dr. Zarni Tun', phone: '+95 9 501 1234', date: selectedDate, time: '11:30', guests: 4, table: 'T-01', status: 'confirmed', source: 'online' },
        { id: 'SR-R02', name: 'Daw San San', phone: '+95 9 502 2345', date: selectedDate, time: '12:00', guests: 2, table: 'T-02', status: 'confirmed', source: 'online' },
        { id: 'SR-R03', name: 'U Myo Aung', phone: '+95 9 503 3456', date: selectedDate, time: '12:30', guests: 6, table: 'T-03', status: 'confirmed', source: 'online' },
        { id: 'SR-R04', name: 'Ma Hnin Wai', phone: '+95 9 504 4567', date: selectedDate, time: '13:00', guests: 4, table: 'T-04', status: 'confirmed', source: 'online' },
        { id: 'SR-R05', name: 'Ko Wai Yan', phone: '+95 9 505 5678', date: selectedDate, time: '18:00', guests: 2, table: 'T-01', status: 'confirmed', source: 'online' },
        { id: 'SR-R06', name: 'Daw Thet Mon', phone: '+95 9 506 6789', date: selectedDate, time: '18:30', guests: 4, table: 'T-02', status: 'confirmed', source: 'online' },
        { id: 'SR-R07', name: 'U Kyaw Swar', phone: '+95 9 507 7890', date: selectedDate, time: '19:00', guests: 8, table: 'VIP-1', status: 'confirmed', source: 'online' },
        { id: 'SR-R08', name: 'Ma Ei Phyu', phone: '+95 9 508 8901', date: selectedDate, time: '19:30', guests: 4, table: 'T-03', status: 'confirmed', source: 'online' },
        { id: 'SR-R09', name: 'Ko Min Min', phone: '+95 9 509 9012', date: selectedDate, time: '20:00', guests: 2, table: 'T-04', status: 'confirmed', source: 'online' },
        { id: 'SR-P01', name: 'U Bo Bo (Pending Approval)', phone: '+95 9 771 1122', date: selectedDate, time: '19:00', guests: 5, table: null, status: 'pending', source: 'online', attention_needed: true },
        { id: 'SR-P02', name: 'Daw Khin Khin (Pending)', phone: '+95 9 772 2233', date: selectedDate, time: '19:30', guests: 4, table: null, status: 'pending', source: 'online', attention_needed: true },
        { id: 'SR-P03', name: 'Ko Aung Thu (Callback)', phone: '+95 9 773 3344', date: selectedDate, time: '20:00', guests: 2, table: null, status: 'pending', source: 'online', user_id: null, attention_needed: true }
      ];
    }
  });

  // Legacy sample data belongs to the main branch.
  function branchFor(record) {
    const id = record.shop_id || record.shopId || 'branch_main';
    return id === 'r1' || id === 'shop-001' ? 'branch_main' : id;
  }

  const slotCapacity = {
    forBranch(branchId) {
      try {
        const rows = JSON.parse(localStorage.getItem(`shop_slot_capacities:${branchId}`) || '[]');
        return rows.sort((a, b) => a.effectiveFrom.localeCompare(b.effectiveFrom));
      } catch (error) {
        return [];
      }
    },
    save(branchId, rows) {
      localStorage.setItem(`shop_slot_capacities:${branchId}`, JSON.stringify(rows));
    },
    branchFor,
    seats(branchId, tableList = MockData.tables) {
      return tableList.reduce((sum, table) => {
        if (table.deleted_at || table.is_active === false || branchFor(table) !== branchId) return sum;
        return sum + Number(table.capacity ?? table.seats ?? 2);
      }, 0);
    },
    onDate(rows, date, seats) {
      return rows.reduce((capacity, row) => row.effectiveFrom <= date ? row.capacity : capacity, seats);
    },
    futureBookings(branchId) {
      const now = `${Clock.getBusinessDate()} ${Clock.getSimulatedTimeStr()}`;
      return shopReservations.filter(booking =>
        branchFor(booking) === branchId && `${booking.date} ${booking.time}` > now
      );
    },
    conflicts(branchId, previousRows, nextRows, previousSeats, nextSeats) {
      const bySlot = new Map();
      for (const booking of this.futureBookings(branchId)) {
        if (!['pending', 'confirmed', 'checked_in'].includes(booking.status)) continue;
        const { date, time } = booking;
        const key = `${date} ${time}`;
        const capacity = this.onDate(nextRows, date, nextSeats);
        if (capacity === this.onDate(previousRows, date, previousSeats)) continue;
        const slot = bySlot.get(key) || { date, time, capacity, reserved: 0 };
        slot.reserved += Number(booking.guests ?? booking.partySize ?? 0);
        bySlot.set(key, slot);
      }
      return [...bySlot.entries()].sort(([a], [b]) => a.localeCompare(b))
        .map(([, slot]) => slot).filter(slot => slot.reserved > slot.capacity);
    }
  };

  return {
    Clock, slotCapacity,
    getBusinessDate: () => Clock.getBusinessDate(),
    getSimulatedNow: () => Clock.getSimulatedNow(),
    getSimulatedTimeStr: () => Clock.getSimulatedTimeStr(),
    get activeBusinessDate() { return Clock.getBusinessDate(); },
    saveReservations,
    resetSimulationData,
    recalculateTodayStatuses,
    restaurants, areas, cuisines, reservations, shopReservations,
    staffMembers, tables, customers, reviews, notifications, shopNotifications, coupons,
    waitlistEntries, announcements, shopApplications, adminUsers,
    auditLogs, operators, plans, s01ContractUsageScenarios, refunds, businessHours,
    shopSeatTags, getShopSeatTags, saveShopSeatTags,
    shopPortalConfig, demoAuth, demoPresets,
    getTimeSlots, formatMMK, formatDate, timeAgo, formatNotifTime
  };
})();

if (typeof window !== 'undefined') {
  window.MockData = MockData;
}

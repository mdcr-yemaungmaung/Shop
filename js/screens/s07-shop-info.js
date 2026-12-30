/* ============================================================
   EzBookNow Screen S-07 — Shop Information Settings Screen
   Conforms strictly to Basic Design: docs/01_bd/EzBookNow_画面設計書.md §3.19
   4-Section Structure:
     - Basic Information (name unified, multi-cuisine, facilities)
     - Contact & Location (area, address, shop_phones list up to 5)
     - Media & Menus (photos, menu items with categories & photos, QR)
     - Booking Operations (auto_confirm, cancellation policy)
   Language: English & Myanmar (No Japanese in UI)
   ============================================================ */

const ScreenS07 = (() => {
  let menuList = [];
  let uploadedPhotos = [];
  let selectedCuisines = ['Fine Dining', 'Myanmar Traditional', 'Western'];
  let primaryCuisine = 'Fine Dining';
  let selectedFacilities = ['Wi-Fi', 'Parking', 'Air Conditioning', 'Generator (Backup Power)', 'Private Dining Rooms'];
  let showMoreCuisines = false;
  let showMoreFacilities = false;
  let phoneList = [
    { id: 1, number: '+95 9 4500 1111', phone_type: 'representative', is_public: true, label: 'Main Shop Line / MPT', sort_order: 1 },
    { id: 2, number: '+95 9 7700 2222', phone_type: 'reservation', is_public: true, label: 'Table Booking Hotline', sort_order: 2 },
    { id: 3, number: '+95 9 9500 3333', phone_type: 'viber_whatsapp', is_public: true, label: 'Viber Inquiries', sort_order: 3 }
  ];
  let isPhoneListExpanded = false;

  const ALL_CUISINES = [
    'Fine Dining', 'Myanmar Traditional', 'Western', 'Japanese', 'Chinese', 'Thai',
    'Asian Fusion', 'Café & Bakery', 'Seafood', 'Steakhouse', 'Bar & Grill', 'Vegetarian / Vegan'
  ];

  const ALL_FACILITIES = [
    'Wi-Fi', 'Parking', 'Air Conditioning', 'Generator (Backup Power)',
    'Wheelchair Accessible', 'Pet Friendly', 'Halal Certified', 'Private Dining Rooms',
    'Outdoor Seating', 'Live Music / Stage', 'Credit / Debit Card', 'KBZPay / WavePay',
    'Bar / Alcohol Served', 'Smoking Area'
  ];

  const CUISINE_ICONS = {
    'Fine Dining': 'utensils',
    'Myanmar Traditional': 'soup',
    'Western': 'utensils',
    'Japanese': 'fish',
    'Chinese': 'soup',
    'Thai': 'flame',
    'Asian Fusion': 'sparkles',
    'Café & Bakery': 'coffee',
    'Seafood': 'fish',
    'Steakhouse': 'flame',
    'Bar & Grill': 'wine',
    'Vegetarian / Vegan': 'leaf'
  };

  const FACILITY_ICONS = {
    'Wi-Fi': 'wifi',
    'Parking': 'car',
    'Air Conditioning': 'snowflake',
    'Generator (Backup Power)': 'zap',
    'Wheelchair Accessible': 'accessibility',
    'Pet Friendly': 'pawPrint',
    'Halal Certified': 'shieldCheck',
    'Private Dining Rooms': 'doorClosed',
    'Outdoor Seating': 'sun',
    'Live Music / Stage': 'music',
    'Credit / Debit Card': 'creditCard',
    'KBZPay / WavePay': 'smartphone',
    'Bar / Alcohol Served': 'wine',
    'Smoking Area': 'flame'
  };

  let initialized = false;
  let currentTab = 'profile'; // 'profile' | 'location' | 'menus'
  let expandedCategories = { 'Seafood': true, 'Main Course': false, 'Dessert': false, 'Drinks': false };
  let menuSearchQuery = '';
  let isGroupedByCategory = true;
  let activePhotoIndex = 2; // Default to photo 3 (Chef Signature Salmon), matching 3/3 photos in design
  let photoMenuOpen = false;
  let tempModalMenuPhoto = '';
  let editingMenuItemIndex = null;
  let tempSelectedCuisines = [];
  let tempPrimaryCuisine = '';
  let cuisineSearchQuery = '';
  let tempSelectedFacilities = [];
  let facilitySearchQuery = '';

  // KBZPay QR State (Basic Design §3.19 ③ L895: Pkg1では非表示 / Post-Pkg1 only per No.69)
  const SHOW_PKG1_PAYMENT_QR = false;
  let kbzQrConfigured = true; // true = has QR uploaded, false = empty/unconfigured state
  let kbzMerchantCode = 'KBZP-98721382';
  let kbzMerchantName = 'The Glass Pavilion KBZPay';

  // Brand & Appearance State (Basic Design §3.19 ⑤)
  function getCssToken(name) {
    try {
      return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
    } catch (e) {
      return '';
    }
  }

  function resolveColorToHex(value, fallbackToken = '--color-primary') {
    let raw = String(value || '').trim();
    const varMatch = raw.match(/^var\((--[^),\s]+)/);
    if (varMatch) {
      raw = getCssToken(varMatch[1]);
    }
    if (!raw && fallbackToken) {
      raw = getCssToken(fallbackToken);
    }
    if (/^#[0-9a-fA-F]{6}$/.test(raw)) return raw.toUpperCase();
    if (/^#[0-9a-fA-F]{3}$/.test(raw)) {
      return ('#' + raw[1] + raw[1] + raw[2] + raw[2] + raw[3] + raw[3]).toUpperCase();
    }
    const rgbMatch = raw.match(/^rgba?\((\d+),\s*(\d+),\s*(\d+)/i);
    if (rgbMatch) {
      const toHex = n => Math.max(0, Math.min(255, parseInt(n, 10))).toString(16).padStart(2, '0');
      return ('#' + toHex(rgbMatch[1]) + toHex(rgbMatch[2]) + toHex(rgbMatch[3])).toUpperCase();
    }
    return getCssToken('--color-primary') || '';
  }

  let brandLogoUrl = '';
  let brandCoverUrl = '';
  let brandColor = 'var(--color-primary)';
  let mobilePreviewMode = 'u05'; // 'u05' | 'u01'
  let simulatorSelectedDate = 0; // 0: Today, 1: Tomorrow, 2: Nov 12, 3: Nov 13
  let simulatorSelectedParty = 2; // 1, 2, 4, 6 guests
  let simulatorSelectedTime = '18:30'; // Selected booking time slot

  const BRAND_COLOR_PRESETS = [
    { name: 'Emerald Bistro', color: 'var(--color-primary)', desc: 'Refined deep teal' },
    { name: 'Crimson Wine', color: 'var(--color-account-status-rejected)', desc: 'Rich velvet maroon' },
    { name: 'Amber Glow', color: 'var(--color-on-warning-container)', desc: 'Warm golden terracotta' },
    { name: 'Sapphire Luxe', color: 'var(--color-primary-dim)', desc: 'Classic deep petrol' },
    { name: 'Forest Herb', color: 'var(--color-on-success-container)', desc: 'Botanical garden green' },
    { name: 'Onyx Charcoal', color: 'var(--color-on-surface)', desc: 'Sophisticated modern dark' }
  ];

  const DEFAULT_MENU_ITEMS = [
    // Seafood (12 items)
    { name: 'Grilled Lobster', name_mm: 'ကင်ထားသော ကျောက်ပုစွန်', category_name: 'Seafood', price: 45000, price_usd: 15.5, duration_min: 60, is_popular: true, is_published: true, description: 'Charcoal-grilled whole rock lobster with garlic herb butter and fresh lime.' },
    { name: 'Seafood Platter', name_mm: 'ပင်လယ်စာပန်းကန်', category_name: 'Seafood', price: 80000, price_usd: 27.5, duration_min: 75, is_popular: true, is_published: true, description: 'Assortment of lobster, tiger prawns, calamari, scallops, and mud crab with dipping sauces.' },
    { name: 'Tiger Prawn Garlic Butter', name_mm: 'ကြက်သွန်ဖြူထောပတ်ကျားပုစွန်', category_name: 'Seafood', price: 38000, price_usd: 13.0, duration_min: 50, is_popular: false, is_published: true, description: 'Jumbo tiger prawns sautéed in rich French butter and roasted garlic cloves.' },
    { name: 'Crispy Soft Shell Crab', name_mm: 'ဂဏန်းပျော့ကြော်', category_name: 'Seafood', price: 32000, price_usd: 11.0, duration_min: 45, is_popular: false, is_published: true, description: 'Golden deep-fried soft shell crab served with sweet chili tamarind dip.' },
    { name: 'Steamed Sea Bass Lime & Chili', name_mm: 'ကကတစ်သံပရာပေါင်း', category_name: 'Seafood', price: 28000, price_usd: 9.5, duration_min: 60, is_popular: false, is_published: true, description: 'Fresh whole barramundi steamed with fragrant lemongrass, garlic, and fresh lime chili broth.' },
    { name: 'Singapore Black Pepper Crab', name_mm: 'ငရုတ်ကောင်းမည်းဂဏန်း', category_name: 'Seafood', price: 55000, price_usd: 19.0, duration_min: 70, is_popular: false, is_published: true, description: 'Fresh live mud crab wok-tossed in cracked Sarawak black pepper and aromatic spices.' },
    { name: 'Garlic Butter Scallops', name_mm: 'ထောပတ်ကြက်သွန်ဖြူကမာခုံး', category_name: 'Seafood', price: 34000, price_usd: 11.5, duration_min: 40, is_popular: false, is_published: true, description: 'Pan-seared Hokkaido sea scallops with melted herb butter.' },
    { name: 'Fresh Oyster Platter (6 pcs)', name_mm: 'လတ်ဆတ်သောကမာခုံး', category_name: 'Seafood', price: 42000, price_usd: 14.5, duration_min: 30, is_popular: false, is_published: true, description: 'Chilled oysters served on crushed ice with mignonette and spicy seafood sauce.' },
    { name: 'Grilled River Prawns', name_mm: 'မီးကင်ပုစွန်ထုပ်', category_name: 'Seafood', price: 35000, price_usd: 12.0, duration_min: 55, is_popular: false, is_published: true, description: 'Fresh Ayeyarwady giant river prawns grilled with chili garlic dip.' },
    { name: 'Salt & Pepper Calamari', name_mm: 'ပြည်ကြီးငါးကြော်', category_name: 'Seafood', price: 22000, price_usd: 7.5, duration_min: 35, is_popular: false, is_published: true, description: 'Tender squid rings dusted with sea salt and cracked Sichuan pepper.' },
    { name: 'Salmon Carpaccio with Truffle', name_mm: 'ဆယ်လ်မွန်ငါးအစိမ်းသုပ်', category_name: 'Seafood', price: 36000, price_usd: 12.5, duration_min: 30, is_popular: false, is_published: true, description: 'Thinly sliced Norwegian salmon drizzled with extra virgin white truffle oil and capers.' },
    { name: 'Seafood Chowder in Sourdough', name_mm: 'ပင်လယ်စာဟင်းချိုခွက်', category_name: 'Seafood', price: 24000, price_usd: 8.0, duration_min: 40, is_popular: false, is_published: true, description: 'Creamy seafood soup packed with clams and shrimp served in a warm bread bowl.' },

    // Main Course (15 items)
    { name: 'Signature Roasted Chicken', name_mm: 'အထူးကြက်ကင်', category_name: 'Main Course', price: 26000, price_usd: 9.0, duration_min: 60, is_popular: true, is_published: true, description: 'Slow-roasted herb chicken with seasonal vegetables.' },
    { name: 'Australian Wagyu Ribeye (250g)', name_mm: 'သြစတြေးလျ ဝါဂျူးအမဲသားကင်', category_name: 'Main Course', price: 75000, price_usd: 26.0, duration_min: 65, is_popular: true, is_published: true, description: 'MB5+ Wagyu beef grilled to perfection with red wine jus and truffle mash.' },
    { name: 'Truffle Mushroom Fettuccine', name_mm: 'မှိုခေါက်ဆွဲ', category_name: 'Main Course', price: 22000, price_usd: 7.5, duration_min: 45, is_popular: false, is_published: true, description: 'Handmade fresh pasta with wild forest mushrooms, black truffle paste, and aged parmesan.' },
    { name: 'Braised New Zealand Lamb Shank', name_mm: 'သိုးသားစွပ်ပြုတ်ဟင်း', category_name: 'Main Course', price: 48000, price_usd: 16.5, duration_min: 80, is_popular: false, is_published: true, description: 'Slow-cooked lamb shank in rosemary red wine sauce with creamy polenta.' },
    { name: 'French Duck Confit', name_mm: 'ဘဲပေါင်ကြော်မွှေး', category_name: 'Main Course', price: 34000, price_usd: 11.5, duration_min: 60, is_popular: false, is_published: true, description: 'Crispy-skinned cured duck leg served with roasted baby potatoes and orange glaze.' },
    { name: 'Burmese Golden Pork Belly Curry', name_mm: 'ရွှေဖရုံသီးဝက်သားဟင်း', category_name: 'Main Course', price: 18000, price_usd: 6.0, duration_min: 50, is_popular: false, is_published: true, description: 'Tender pork belly simmered with golden sweet pumpkin, garlic, and Burmese aromatic spices.' },
    { name: 'Pad Thai Goong (Jumbo Prawn)', name_mm: 'ပဒ်ထိုင်းခေါက်ဆွဲကြော်', category_name: 'Main Course', price: 20000, price_usd: 7.0, duration_min: 40, is_popular: false, is_published: true, description: 'Classic stir-fried rice noodles with tamarind sauce, tofu, eggs, and grilled jumbo prawns.' },
    { name: 'Black Angus Bacon Burger', name_mm: 'အမဲသားဘာဂါ', category_name: 'Main Course', price: 24000, price_usd: 8.0, duration_min: 40, is_popular: false, is_published: true, description: '200g prime Angus beef patty with smoked bacon, aged cheddar, and brioche bun.' },
    { name: 'Chicken Tikka Masala with Naan', name_mm: 'ကြက်သားမာဆလာဟင်း', category_name: 'Main Course', price: 19000, price_usd: 6.5, duration_min: 45, is_popular: false, is_published: true, description: 'Tandoori spiced chicken chunks in creamy tomato gravy served with garlic butter naan.' },
    { name: 'Spicy Seafood Tom Yum Fried Rice', name_mm: 'တုံယမ်းထမင်းကြော်', category_name: 'Main Course', price: 18500, price_usd: 6.5, duration_min: 35, is_popular: false, is_published: true, description: 'Wok-charred Jasmine rice infused with spicy Tom Yum paste, calamari, and prawns.' },
    { name: 'Pan-Seared Salmon with Asparagus', name_mm: 'ဆယ်လ်မွန်ငါးကင်', category_name: 'Main Course', price: 38000, price_usd: 13.0, duration_min: 50, is_popular: false, is_published: true, description: 'Crispy skin salmon fillet with lemon hollandaise and grilled asparagus.' },
    { name: 'Grilled Kurobuta Pork Chop', name_mm: 'ကူရိုဘူတာဝက်သားကင်', category_name: 'Main Course', price: 32000, price_usd: 11.0, duration_min: 55, is_popular: false, is_published: true, description: 'Juicy Japanese black pork chop with apple compote and honey mustard sauce.' },
    { name: 'Wild Mushroom Truffle Risotto', name_mm: 'မှိုရီဆိုတိုထမင်း', category_name: 'Main Course', price: 25000, price_usd: 8.5, duration_min: 50, is_popular: false, is_published: true, description: 'Creamy carnaroli rice with porcini mushrooms, pecorino cheese, and truffle aroma.' },
    { name: 'Royal Mohinga Special Set', name_mm: 'နန်းတွင်းမုန့်ဟင်းခါး', category_name: 'Main Course', price: 12000, price_usd: 4.0, duration_min: 35, is_popular: false, is_published: true, description: 'Authentic rich catfish broth with rice noodles, crispy fritters, and boiled duck egg.' },
    { name: 'Japanese Crispy Chicken Katsu Curry', name_mm: 'ဂျပန်ကြက်သားကာရီ', category_name: 'Main Course', price: 21000, price_usd: 7.0, duration_min: 45, is_popular: false, is_published: true, description: 'Panko-breaded chicken cutlet with rich Japanese curry sauce over steamed rice.' },

    // Dessert (8 items)
    { name: 'Molten Dark Chocolate Lava Cake', name_mm: 'ချောကလက်လာဗာကိတ်', category_name: 'Dessert', price: 14000, price_usd: 5.0, duration_min: 30, is_popular: true, is_published: true, description: 'Warm Valrhona chocolate cake with molten center and Madagascar vanilla ice cream.' },
    { name: 'Traditional Shwe Yin Aye', name_mm: 'ရွှေရင်အေး', category_name: 'Dessert', price: 6500, price_usd: 2.2, duration_min: 20, is_popular: false, is_published: true, description: 'Chilled coconut milk dessert with sago pearls, agar jelly, sticky rice, and white bread.' },
    { name: 'Mango Sticky Rice with Coconut Cream', name_mm: 'သရက်သီးကောက်ညှင်း', category_name: 'Dessert', price: 9500, price_usd: 3.2, duration_min: 25, is_popular: true, is_published: true, description: 'Sweet Sein Ta Lone mango slices over warm pandan coconut sticky rice.' },
    { name: 'Classic Italian Tiramisu', name_mm: 'တီရာမီစူး', category_name: 'Dessert', price: 13000, price_usd: 4.5, duration_min: 25, is_popular: false, is_published: true, description: 'Espresso-soaked savoiardi ladyfingers layered with mascarpone cream.' },
    { name: 'Matcha Green Tea Panna Cotta', name_mm: 'လက်ဖက်စိမ်းပန်နာကော့တာ', category_name: 'Dessert', price: 11000, price_usd: 3.8, duration_min: 20, is_popular: false, is_published: true, description: 'Silky Kyoto matcha pudding topped with sweet red bean paste.' },
    { name: 'Vanilla Bean Crème Brûlée', name_mm: 'ခရင်မ်ဘရူလီ', category_name: 'Dessert', price: 12500, price_usd: 4.2, duration_min: 25, is_popular: false, is_published: true, description: 'Rich custard base topped with a contrasting layer of hardened caramelized sugar.' },
    { name: 'Artisan Coconut Gelato in Shell', name_mm: 'အုန်းသီးရေခဲမုန့်', category_name: 'Dessert', price: 8500, price_usd: 3.0, duration_min: 20, is_popular: false, is_published: true, description: 'Handcrafted fresh coconut gelato served in a halved coconut husk with toasted nuts.' },
    { name: 'New York Baked Cheesecake', name_mm: 'ချိစ်ကိတ်', category_name: 'Dessert', price: 13500, price_usd: 4.5, duration_min: 25, is_popular: false, is_published: true, description: 'Dense and creamy cheesecake on a buttery graham cracker crust with berry coulis.' },

    // Drinks (13 items)
    { name: 'Signature Passionfruit Mojito', name_mm: 'မိုဟီတိုဖျော်ရည်', category_name: 'Drinks', price: 12000, price_usd: 4.0, duration_min: 15, is_popular: true, is_published: true, description: 'Fresh passionfruit pulp, fresh mint leaves, lime juice, brown sugar, and sparkling soda.' },
    { name: 'Burbrit Local Craft IPA Draft', name_mm: 'ဒေသထွက်ဘီယာ', category_name: 'Drinks', price: 9500, price_usd: 3.2, duration_min: 15, is_popular: false, is_published: true, description: 'Pint of local Yangon microbrewery craft Indian Pale Ale with floral citrus notes.' },
    { name: 'Fresh Young Inya Coconut', name_mm: 'လတ်ဆတ်သောအုန်းရည်', category_name: 'Drinks', price: 6000, price_usd: 2.0, duration_min: 15, is_popular: false, is_published: true, description: 'Whole chilled young green coconut served with straw and spoon.' },
    { name: 'Iced Tamarind Mint Cooler', name_mm: 'မန်ကျည်းရည်အေး', category_name: 'Drinks', price: 5500, price_usd: 1.8, duration_min: 15, is_popular: false, is_published: true, description: 'Refreshing sweet and tangy tamarind nectar with muddled garden mint.' },
    { name: 'Sauvignon Blanc (Glass)', name_mm: 'ဝိုင်ဖြူ', category_name: 'Drinks', price: 16000, price_usd: 5.5, duration_min: 15, is_popular: false, is_published: true, description: 'Crisp New Zealand white wine with green apple and citrus flavors.' },
    { name: 'Cabernet Sauvignon (Glass)', name_mm: 'ဝိုင်နီ', category_name: 'Drinks', price: 17500, price_usd: 6.0, duration_min: 15, is_popular: false, is_published: true, description: 'Full-bodied Australian red wine with blackberry notes and subtle oak tannins.' },
    { name: 'Double Shot Espresso', name_mm: 'အက်စ်ပရက်ဆိုကော်ဖီ', category_name: 'Drinks', price: 4500, price_usd: 1.5, duration_min: 15, is_popular: false, is_published: true, description: 'Rich extract of roasted Shan State Arabica beans with crema.' },
    { name: 'Cold Brew Nitro Americano', name_mm: 'အမေရိကာနိုအေး', category_name: 'Drinks', price: 6500, price_usd: 2.2, duration_min: 15, is_popular: false, is_published: true, description: '18-hour cold steeped single-origin coffee infused with micro nitrogen bubbles.' },
    { name: 'Authentic Cha Yen Thai Milk Tea', name_mm: 'ထိုင်းလက်ဖက်ရည်အေး', category_name: 'Drinks', price: 5000, price_usd: 1.7, duration_min: 15, is_popular: false, is_published: true, description: 'Brewed Ceylon black tea infused with star anise, cardamom, and sweet condensed milk.' },
    { name: 'San Pellegrino Sparkling Water (500ml)', name_mm: 'ဓာတ်သတ္တုရေ', category_name: 'Drinks', price: 7500, price_usd: 2.5, duration_min: 15, is_popular: false, is_published: true, description: 'Chilled Italian sparkling mineral water with fresh lemon wedge.' },
    { name: 'Fresh Burmese Lime Soda', name_mm: 'သံပရာဆိုဒါ', category_name: 'Drinks', price: 4500, price_usd: 1.5, duration_min: 15, is_popular: false, is_published: true, description: 'Freshly squeezed local green lime juice with rock salt syrup and bubbly soda.' },
    { name: 'Wild Honey Lemonade', name_mm: 'ပျားရည်သံပရာရည်', category_name: 'Drinks', price: 5500, price_usd: 1.8, duration_min: 15, is_popular: false, is_published: true, description: 'Natural forest honey with fresh lemon juice and crushed ice.' },
    { name: 'Warm Lemongrass Ginger Tea', name_mm: 'စပါးလင်ဂျင်းလက်ဖက်ရည်', category_name: 'Drinks', price: 4000, price_usd: 1.4, duration_min: 15, is_popular: false, is_published: true, description: 'Steeped fresh lemongrass stalk with spicy ginger root and palm sugar.' }
  ];

  function initData(rest) {
    if (initialized) return;
    menuList = (rest.menuItems && rest.menuItems.length >= 10) ? [...rest.menuItems] : [...DEFAULT_MENU_ITEMS];

    // Ensure all items have default appetizing photos
    menuList.forEach(item => {
      if (!item.photo_url) {
        if (item.category_name === 'Seafood') item.photo_url = Paths.image('menu_item_1.png');
        else if (item.category_name === 'Main Course') item.photo_url = Paths.image('menu_item_2.png');
        else if (item.category_name === 'Dessert') item.photo_url = Paths.image('street_bites_cafe.png');
        else if (item.category_name === 'Drinks') item.photo_url = Paths.image('lakeview_terrace.png');
      }
    });

    uploadedPhotos = [
      {
        url: Paths.image('glass_pavilion.png'),
        caption: 'Main Dining Hall & Night Terrace',
        is_cover: true,
        sort_order: 0
      },
      {
        url: Paths.image('spice_route.png'),
        caption: 'Executive Chef Kitchen Station',
        is_cover: false,
        sort_order: 1
      },
      {
        url: Paths.image('menu_item_1.png'),
        caption: 'Chef Signature Salmon',
        is_cover: false,
        sort_order: 2
      }
    ];
    activePhotoIndex = 2; // Default to photo 3 ("Chef Signature Salmon"), matching 3/3 photos in design

    // Initialize Brand Settings (Basic Design §3.19 ⑤)
    brandLogoUrl = rest.logo_url || Paths.image('glass_pavilion.png');
    brandCoverUrl = rest.cover_image_url || Paths.image('glass_pavilion.png');
    brandColor = rest.brand_color || 'var(--color-primary)';
    mobilePreviewMode = 'u05';

    initialized = true;
  }

  const CATEGORY_KEYS = ['Seafood', 'Main Course', 'Dessert', 'Drinks'];
  const CATEGORY_I18N = {
    'Seafood': 's07_cat_seafood',
    'Main Course': 's07_cat_main_course',
    'Dessert': 's07_cat_dessert',
    'Drinks': 's07_cat_drinks'
  };
  function getCategoryLabel(cat) {
    return CATEGORY_I18N[cat] ? I18n.t(CATEGORY_I18N[cat]) : cat;
  }

  function getFilteredMenuList() {
    const query = menuSearchQuery.trim().toLowerCase();
    return query ? menuList.filter(item => {
      return (item.name && item.name.toLowerCase().includes(query)) ||
             (item.name_mm && item.name_mm.includes(query)) ||
             (item.category_name && item.category_name.toLowerCase().includes(query));
    }) : menuList;
  }

  function renderMenuItemRow(item, originalIdx, isStaff) {
    const photoSrc = item.photo_url || (item.category_name === 'Seafood' ? Paths.image('menu_item_1.png') : item.category_name === 'Main Course' ? Paths.image('menu_item_2.png') : item.category_name === 'Dessert' ? Paths.image('street_bites_cafe.png') : Paths.image('lakeview_terrace.png'));
    return `
      <div class="s05-menu-row">
        <!-- Left: Details & Titles (or Full Left Side on Mobile) -->
        <div class="s05-menu-left-details" style="display:flex; align-items:center; gap:12px; flex:1; min-width:0;">
          <!-- Menu Item Photo Thumbnail (Desktop: on the left, Mobile: hidden here, shown on right) -->
          <div class="s05-menu-photo-desktop" style="width:48px; height:48px; border-radius:var(--radius-md); overflow:hidden; border:1px solid var(--color-outline-variant); background:var(--color-surface-container-low); flex-shrink:0; display:flex; align-items:center; justify-content:center; cursor:pointer;" onclick="ScreenS07.editMenuItem(${originalIdx})" title="${I18n.t('s07_menu_photo_click_title')}">
            ${photoSrc ? `
              <img src="${photoSrc}" alt="${item.name}" style="width:100%; height:100%; object-fit:cover;" onerror="this.onerror=null; this.parentElement.innerHTML='<span style=\\'color:var(--color-on-surface-variant); display:flex;\\'>${Components.icon('image', 18)}</span>';">
            ` : `
              <span style="color:var(--color-on-surface-variant); display:flex;">${Components.icon('image', 18)}</span>
            `}
          </div>

          <div class="s05-menu-info" style="flex:1; min-width:0;">
            <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
              <span style="font-size:14px; font-weight:700; color:var(--color-on-surface); cursor:pointer;" onclick="ScreenS07.editMenuItem(${originalIdx})">${item.name}</span>
              ${item.is_popular ? `
                <span style="background:var(--color-warning); color:var(--color-on-warning); font-size:10px; font-weight:700; padding:2px 8px; border-radius:var(--radius-full); letter-spacing:0.02em;">${I18n.t('s07_menu_popular_badge')}</span>
              ` : ''}
            </div>
            ${item.name_mm ? `
              <div class="s05-menu-name-mm" style="font-size:12.5px; color:var(--color-on-surface-variant); margin-top:3px; line-height:1.55; font-family:var(--font-myanmar, 'Padauk', 'Noto Sans Myanmar', sans-serif); word-break:break-word;">
                ${item.name_mm}
              </div>
            ` : ''}

            <!-- Mobile-only Price & Actions Toolbar -->
            <div class="s05-menu-mobile-bottom" style="display:none; align-items:center; justify-content:space-between; margin-top:8px; gap:8px;">
              <span style="font-size:13.5px; font-weight:700; color:var(--color-on-surface);">
                ${Number(item.price).toLocaleString()} MMK
              </span>
              <div style="display:flex; align-items:center; gap:12px;">
                <!-- Status Toggle Dot -->
                <button type="button" onclick="ScreenS07.toggleItemAvailability(${originalIdx})" title="${item.is_published ? I18n.t('s07_menu_in_stock_title') : I18n.t('s07_menu_sold_out_title')}" style="background:transparent; border:none; cursor:pointer; padding:2px; display:inline-flex; align-items:center;">
                  <span style="width:14px; height:14px; border-radius:50%; background:${item.is_published ? 'linear-gradient(135deg, var(--color-success) 0%, var(--color-success) 50%, var(--color-on-success-container) 100%)' : 'linear-gradient(135deg, var(--color-outline-variant) 0%, var(--color-surface-container-highest) 100%)'}; box-shadow:${item.is_published ? 'inset 0 1px 2px color-mix(in srgb, var(--color-surface) 60%, transparent), 0 1px 4px color-mix(in srgb, var(--color-success) 40%, transparent)' : 'none'}; display:inline-block; transition:all 0.2s;"></span>
                </button>
                <!-- Edit Icon -->
                <button type="button" onclick="ScreenS07.editMenuItem(${originalIdx})" ${isStaff ? 'disabled' : ''} style="background:transparent; border:none; color:var(--color-on-surface-variant); cursor:${isStaff ? 'not-allowed' : 'pointer'}; padding:2px; display:inline-flex; align-items:center;" title="${I18n.t('s07_menu_edit_title')}">
                  ${Components.icon('edit', 16)}
                </button>
                <!-- Trash Icon -->
                <button type="button" onclick="ScreenS07.deleteMenuItem(${originalIdx})" ${isStaff ? 'disabled' : ''} style="background:transparent; border:none; color:var(--color-on-surface-variant); cursor:${isStaff ? 'not-allowed' : 'pointer'}; padding:2px; display:inline-flex; align-items:center;" title="${I18n.t('s07_menu_delete_title')}">
                  ${Components.icon('trash', 16)}
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Right (Desktop): Price, Green status toggle, Edit icon, Trash icon -->
        <div class="s05-menu-right-desktop" style="display:flex; align-items:center; gap:14px; flex-shrink:0;">
          <span style="font-size:14px; font-weight:700; color:var(--color-on-surface); min-width:85px; text-align:right;">
            ${Number(item.price).toLocaleString()} MMK
          </span>

          <!-- Status Toggle Dot (Glossy 3D sphere) -->
          <button type="button" onclick="ScreenS07.toggleItemAvailability(${originalIdx})" title="${item.is_published ? I18n.t('s07_menu_in_stock_title') : I18n.t('s07_menu_sold_out_title')}" style="background:transparent; border:none; cursor:pointer; padding:2px; display:inline-flex; align-items:center;">
            <span style="width:14px; height:14px; border-radius:50%; background:${item.is_published ? 'linear-gradient(135deg, var(--color-success) 0%, var(--color-success) 50%, var(--color-on-success-container) 100%)' : 'linear-gradient(135deg, var(--color-outline-variant) 0%, var(--color-surface-container-highest) 100%)'}; box-shadow:${item.is_published ? 'inset 0 1px 2px color-mix(in srgb, var(--color-surface) 60%, transparent), 0 1px 4px color-mix(in srgb, var(--color-success) 40%, transparent)' : 'none'}; display:inline-block; transition:all 0.2s;"></span>
          </button>

          <!-- Edit Menu Item & Photo Button -->
          <button type="button" onclick="ScreenS07.editMenuItem(${originalIdx})" ${isStaff ? 'disabled' : ''} style="background:transparent; border:none; color:var(--color-on-surface-variant); cursor:${isStaff ? 'not-allowed' : 'pointer'}; padding:4px; border-radius:var(--radius-sm); display:inline-flex; align-items:center; transition:color 0.2s;" onmouseover="this.style.color='var(--color-primary-dim)'" onmouseout="this.style.color='var(--color-on-surface-variant)'" title="${I18n.t('s07_menu_edit_photo_title')}">
            ${Components.icon('edit', 15)}
          </button>

          <!-- Trash Icon -->
          <button type="button" onclick="ScreenS07.deleteMenuItem(${originalIdx})" ${isStaff ? 'disabled' : ''} style="background:transparent; border:none; color:var(--color-on-surface-variant); cursor:${isStaff ? 'not-allowed' : 'pointer'}; padding:4px; border-radius:var(--radius-sm); display:inline-flex; align-items:center; transition:color 0.2s;" onmouseover="this.style.color='var(--color-error)'" onmouseout="this.style.color='var(--color-outline)'" title="${I18n.t('s07_menu_delete_title')}">
            ${Components.icon('trash', 15)}
          </button>
        </div>

        <!-- Right (Mobile): Dedicated Photo Thumbnail on Right Side -->
        <div class="s05-menu-photo-mobile" style="display:none; width:68px; height:68px; border-radius:10px; overflow:hidden; border:1px solid var(--color-outline-variant); background:var(--color-surface-container-low); flex-shrink:0; cursor:pointer;" onclick="ScreenS07.editMenuItem(${originalIdx})" title="${I18n.t('s07_menu_photo_click_title')}">
          ${photoSrc ? `
            <img src="${photoSrc}" alt="${item.name}" style="width:100%; height:100%; object-fit:cover;" onerror="this.onerror=null; this.parentElement.innerHTML='<span style=\\'color:var(--color-on-surface-variant); display:flex; align-items:center; justify-content:center; height:100%;\\'>${Components.icon('image', 22)}</span>';">
          ` : `
            <span style="color:var(--color-on-surface-variant); display:flex; align-items:center; justify-content:center; height:100%;">${Components.icon('image', 22)}</span>
          `}
        </div>
      </div>
    `;
  }

  function renderCategoriesAccordionHtml(filteredMenuList, isStaff) {
    if (!isGroupedByCategory) {
      return `
        <div style="background:var(--color-surface); border:1px solid var(--color-outline-variant); border-radius:var(--radius-md); max-height:400px; overflow-y:auto;">
          <div class="s05-category-body">
            ${filteredMenuList.length > 0 ? filteredMenuList.map(item => {
              const originalIdx = menuList.indexOf(item);
              return renderMenuItemRow(item, originalIdx, isStaff);
            }).join('') : `
              <div style="grid-column: 1 / -1; padding:20px 0; text-align:center; color:var(--color-on-surface-variant); font-size:13px;">${I18n.t('s07_menu_no_search_match')}</div>
            `}
          </div>
        </div>
      `;
    }

    return CATEGORY_KEYS.map(cat => {
      const catItems = filteredMenuList.filter(item => (item.category_name || '').toLowerCase() === cat.toLowerCase());
      const isExpanded = expandedCategories[cat] ?? (cat === 'Seafood');

      return `
        <div style="display:flex; flex-direction:column; border-radius:var(--radius-md); overflow:hidden; border:1px solid var(--color-outline-variant); background:var(--color-surface);">
          <!-- Category Header -->
          <div style="background:var(--color-surface); padding:12px 16px; display:flex; justify-content:space-between; align-items:center; cursor:pointer; user-select:none; ${isExpanded ? 'border-bottom:1px solid var(--color-surface-dim);' : ''}" onclick="ScreenS07.toggleCategoryExpand('${cat}')">
            <div style="display:flex; align-items:center; gap:8px; font-weight:700; font-size:14px; color:var(--color-on-surface);">
              <span style="display:inline-flex; align-items:center; color:var(--color-on-surface-variant);">${isExpanded ? Components.icon('chevronDown', 13) : Components.icon('chevronRight', 13)}</span>
              <span>${getCategoryLabel(cat)} (${catItems.length})</span>
            </div>
            <span style="font-size:12px; font-weight:500; color:var(--color-on-surface-variant);">
              ${isExpanded ? I18n.t('s07_collapse') : I18n.t('s07_expand')}
            </span>
          </div>

          <!-- Expanded List -->
          ${isExpanded ? `
            <div style="background:var(--color-surface);">
              <div class="s05-category-body" style="max-height:260px; overflow-y:auto;">
                ${catItems.length > 0 ? catItems.map(item => {
                  const originalIdx = menuList.indexOf(item);
                  return renderMenuItemRow(item, originalIdx, isStaff);
                }).join('') : `
                  <div style="grid-column: 1 / -1; padding:20px 0; text-align:center; color:var(--color-on-surface-variant); font-size:13px;">${I18n.t('s07_menu_no_cat_items')}</div>
                `}
              </div>
              <!-- Bottom scroll bar indicator -->
              <div style="padding:10px 16px; background:var(--color-surface); border-top:1px solid var(--color-surface-dim); display:flex; justify-content:space-between; align-items:center; font-size:11.5px; color:var(--color-on-surface-variant);">
                <span>${I18n.t('s07_menu_scroll_hint', { count: catItems.length })}</span>
                <span style="font-weight:600; color:var(--color-on-surface-variant); display:inline-flex; align-items:center; gap:3px;">${I18n.t('s07_menu_scroll_down')}</span>
              </div>
            </div>
          ` : ''}
        </div>
      `;
    }).join('');
  }

  function render() {
    if (typeof StateDock !== 'undefined') {
      StateDock.setStates(demoStates);
    }

    try {
      const savedRole = localStorage.getItem('shop_user_role');
      if (savedRole && Router.authState && Router.authState.shop) {
        Router.authState.shop.role = savedRole;
      }
    } catch (e) {}

    const lang = I18n.getLang();
    const rest = MockData.restaurants[0] || { name: 'The Glass Pavilion', address: '123 Inya Road, Bahan', cancel_hours: 24, cancel_fee_pct: 0, auto_confirm: true };
    initData(rest);

    const auth = Router.getAuth() || { role: 'shop_owner' };
    const isStaff = auth.role === 'shop_staff';
    const isOwner = auth.role === 'shop_owner';
    if (rest.max_menus === undefined) {
      rest.max_menus = 50; // Default Enterprise tier limit for demo store
    }
    const maxMenus = rest.max_menus || 50;
    const isLimitReached = menuList.length >= maxMenus;

    const hash = (typeof window !== 'undefined' && window.location.hash) ? window.location.hash : '';
    const hashTabMatch = hash.match(/[?&]tab=([a-z]+)/);
    const hashTab = hashTabMatch ? hashTabMatch[1] : null;

    if (hashTab && ['profile', 'location', 'menus', 'contact', 'brand'].includes(hashTab)) {
      currentTab = hashTab === 'contact' ? 'location' : hashTab;
    } else {
      const params = (typeof Router !== 'undefined' && typeof Router.getParams === 'function') ? Router.getParams() : {};
      if (params.tab && ['profile', 'location', 'menus', 'contact', 'brand'].includes(params.tab)) {
        currentTab = params.tab === 'contact' ? 'location' : params.tab;
      }
    }

    if (typeof Router !== 'undefined' && typeof Router.getParams === 'function') {
      const p = Router.getParams();
      if (p) p.tab = currentTab;
    }

    const warningBanner = isStaff ? `
      <div class="p-3 mb-4 bg-warning-container text-on-warning-container flex items-center justify-between gap-3" style="border-radius:var(--radius-md); font-weight:500; font-size:13px; border: 1px solid var(--color-warning);">
        <div class="flex items-center gap-2">
          <span style="display:inline-flex;align-items:center;vertical-align:middle;">${Components.icon('alertTriangle', 16)}</span>
          <span><strong>${I18n.t('s07_staff_partial_title')}</strong> ${I18n.t('s07_staff_partial_desc')}</span>
        </div>
        <span class="badge badge--warning" style="white-space:nowrap;">${I18n.t('s07_staff_partial_badge')}</span>
      </div>
    ` : '';

    // ==========================================
    // Section: Basic Information
    // ==========================================
    // Facilities now managed via modal

    const section1BasicInfo = `
      <div class="card s07-card s07-profile-card" style="background:var(--color-surface); border:1px solid var(--color-outline-variant); border-radius:var(--radius-lg); padding:20px 24px; box-shadow:0 1px 3px color-mix(in srgb, var(--color-inverse-surface) 4%, transparent); display:flex; flex-direction:column; gap:20px; height:100%; box-sizing:border-box;">
        <div style="padding-bottom:14px; border-bottom:1px solid var(--color-surface-dim);">
          <h3 style="font-size:16px; font-weight:700; color:var(--color-on-surface); margin:0; line-height:1.3;">
            ${I18n.t('s07_profile_card_title')}
          </h3>
        </div>

        <!-- Shop Name Field -->
        <div>
          <label style="font-size:13px; font-weight:600; color:var(--color-on-surface); display:block; margin-bottom:8px;">
            ${I18n.t('s07_shop_name_label')} <span style="color:var(--color-error);">*</span>
          </label>
          <input type="text" class="form-input" id="shop-name" value="${rest.name || 'The Glass Pavilion'}" maxlength="400" ${isStaff ? 'disabled' : ''} oninput="ScreenS07.updateSimulators()"
                 style="width:100%; border:1px solid var(--color-surface-container-highest); border-radius:var(--radius-md); padding:10px 14px; font-size:14px; color:var(--color-on-surface); background:var(--color-surface); box-sizing:border-box;">
        </div>

        <!-- Description Field (English) -->
        <div>
          <label style="font-size:13px; font-weight:600; color:var(--color-on-surface); display:block; margin-bottom:8px;">
            ${I18n.t('s07_desc_en_label')}
          </label>
          <textarea class="form-textarea" id="shop-desc-en" rows="3" maxlength="2000" ${isStaff ? 'disabled' : ''}
                    style="width:100%; border:1px solid var(--color-surface-container-highest); border-radius:var(--radius-md); padding:10px 14px; font-size:14px; color:var(--color-on-surface); line-height:1.55; background:var(--color-surface); box-sizing:border-box; resize:vertical;">${rest.description || 'Award-winning fine dining with panoramic city views. Our chef creates innovative fusion dishes blending traditional Myanmar flavors with modern techniques.'}</textarea>
        </div>

        <!-- Description Field (Myanmar - Optional, BD §3.19 ①) -->
        <div>
          <label style="font-size:13px; font-weight:600; color:var(--color-on-surface); display:block; margin-bottom:8px;">
            ${I18n.t('s07_desc_mm_label')}
          </label>
          <textarea class="form-textarea" id="shop-desc-mm" rows="3" maxlength="2000" ${isStaff ? 'disabled' : ''}
                    placeholder="${I18n.t('s07_desc_mm_placeholder')}"
                    style="width:100%; border:1px solid var(--color-surface-container-highest); border-radius:var(--radius-md); padding:10px 14px; font-size:14px; font-family:var(--font-myanmar, 'Padauk', 'Noto Sans Myanmar', sans-serif); color:var(--color-on-surface); line-height:1.55; background:var(--color-surface); box-sizing:border-box; resize:vertical;">${rest.description_mm || ''}</textarea>
        </div>

        <!-- BD §3.19: Cuisine genres (shop_cuisines) and facilities (shop_facilities) are hidden in Pkg 1 -->

      </div>
    `;

    // ==========================================
    // Section: Contact & Location (shop_phones list up to 5)
    // ==========================================
    const phoneRowsHtml = phoneList.map((p, idx) => {
      if (!isPhoneListExpanded && idx > 0) return '';
      return `
        <div class="s05-phone-row">
          <!-- Left: Phone icon + Number -->
          <div class="s05-phone-number" style="display:flex; align-items:center; gap:6px; font-weight:700; font-size:13px; color:var(--color-on-surface); white-space:nowrap;">
            <span style="color:var(--color-on-surface-variant); display:inline-flex; align-items:center; flex-shrink:0;">${Components.icon('phone', 15)}</span>
            <span>${p.number}</span>
          </div>

          <!-- Phone Inputs Group (Desktop 1-row: display:contents; Compact/Mobile: 50/50 side-by-side) -->
          <div class="s05-phone-inputs-group">
            <!-- Phone Type Select -->
            <div class="s05-phone-select-wrap" style="min-width:0; width:100%;">
              ${Components.customSelect({
                id: `phone-type-${idx}`,
                value: p.phone_type,
                options: [
                  { value: 'representative', label: I18n.t('s07_phone_type_rep') },
                  { value: 'reservation', label: I18n.t('s07_phone_type_res') },
                  { value: 'viber_whatsapp', label: I18n.t('s07_phone_type_viber') },
                  { value: 'admin_contact', label: I18n.t('s07_phone_type_admin') }
                ],
                disabled: isStaff,
                style: 'height:36px; font-size:12.5px; width:100%; min-width:0;',
                triggerStyle: 'min-height:36px; height:36px; width:100%; min-width:0; padding:0 10px; display:flex; justify-content:space-between; align-items:center; gap:6px; text-overflow:ellipsis; overflow:hidden;',
                onchange: `ScreenS07.updatePhoneType(${idx}, this.value)`
              })}
            </div>

            <!-- Line Note / Department Input -->
            <div class="s05-phone-label-wrap" style="min-width:0; width:100%;">
              <input type="text"
                     id="phone-label-${idx}"
                     class="form-input"
                     value="${p.label ? p.label.replace(/"/g, '&quot;') : ''}"
                     placeholder="${I18n.t('s07_phone_label_placeholder')}"
                     maxlength="60"
                     ${isStaff ? 'disabled' : ''}
                     oninput="ScreenS07.updatePhoneLabel(${idx}, this.value)"
                     style="height:36px; font-size:12.5px; padding:0 10px; border-radius:var(--radius-md, 8px); border:1px solid var(--color-outline-variant); background:var(--color-surface); color:var(--color-on-surface); width:100%; min-width:0; box-sizing:border-box;">
            </div>
          </div>

          <!-- Public Checkbox + Trash in aligned zone -->
          <div class="s05-phone-actions">
            <!-- Public Checkbox -->
            <label style="display:inline-flex; align-items:center; gap:6px; font-size:12.5px; font-weight:600; color:var(--color-on-surface); cursor:${p.phone_type === 'admin_contact' || isStaff ? 'not-allowed' : 'pointer'}; user-select:none; white-space:nowrap;">
              <input type="checkbox"
                     style="width:16px; height:16px; accent-color:var(--color-primary); cursor:${p.phone_type === 'admin_contact' || isStaff ? 'not-allowed' : 'pointer'}; border-radius:var(--radius-xs); flex-shrink:0;"
                     ${p.is_public ? 'checked' : ''}
                     ${p.phone_type === 'admin_contact' || isStaff ? 'disabled' : ''}
                     onchange="ScreenS07.updatePhonePublic(${idx}, this.checked)">
              <span>${I18n.t('s07_col_public')}</span>
            </label>

            <!-- Delete / Trash button -->
            <button type="button"
                    class="s05-phone-delete-btn"
                    title="${I18n.t('s07_delete_phone_title')}"
                    onclick="ScreenS07.deletePhone(${idx})"
                    ${isStaff ? 'disabled' : ''}
                    style="background:transparent; border:none; color:var(--color-on-surface-variant); cursor:${isStaff ? 'not-allowed' : 'pointer'}; padding:4px; border-radius:var(--radius-sm); display:inline-flex; align-items:center; justify-content:center; justify-self:end; transition:color 0.2s;"
                    onmouseover="this.style.color='var(--color-error)'"
                    onmouseout="this.style.color='var(--color-outline)'">
              ${Components.icon('trash', 16)}
            </button>
          </div>
        </div>
      `;
    }).join('');

    const section2ContactLocation = `
      <div class="s07-location-contact-grid">
        <!-- Left Column: Shop Location & Address Card -->
        <div class="card s07-card" style="background:var(--color-surface); border:1px solid var(--color-outline-variant); border-radius:var(--radius-lg); padding:20px 24px; box-shadow:0 1px 3px color-mix(in srgb, var(--color-inverse-surface) 4%, transparent); display:flex; flex-direction:column; gap:20px; box-sizing:border-box; height:100%;">
          <div style="padding-bottom:14px; border-bottom:1px solid var(--color-surface-dim);">
            <h3 style="font-size:16px; font-weight:700; color:var(--color-on-surface); margin:0; line-height:1.3;">
              ${I18n.t('s07_location_card_title')}
            </h3>
          </div>

          <!-- Area / Township & Contact Email -->
          <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(200px, 1fr)); gap:16px;">
            <div>
              <label style="font-size:13px; font-weight:600; color:var(--color-on-surface); display:block; margin-bottom:6px;">
                ${I18n.t('s07_area_label')} <span style="color:var(--color-error);">*</span>
              </label>
              ${Components.customSelect({
                id: 'shop-area',
                value: rest.area || 'Bahan',
                fullWidth: true,
                disabled: isStaff,
                options: [
                  { value: 'Bahan', label: I18n.t('s07_area_bahan') },
                  { value: 'Downtown', label: I18n.t('s07_area_downtown') },
                  { value: 'Sanchaung', label: I18n.t('s07_area_sanchaung') },
                  { value: 'Kamayut', label: I18n.t('s07_area_kamayut') },
                  { value: 'Yankin', label: I18n.t('s07_area_yankin') },
                  { value: 'Hlaing', label: I18n.t('s07_area_hlaing') },
                  { value: 'Mayangone', label: I18n.t('s07_area_mayangone') }
                ],
                style: 'height:42px; font-size:13.5px;',
                triggerStyle: 'min-height:42px; height:42px; border-radius:var(--radius-full); border:1px solid var(--color-surface-container-highest); background-color:var(--color-surface); color:var(--color-on-surface); padding:0 16px;'
              })}
            </div>
            <div>
              <label style="font-size:13px; font-weight:600; color:var(--color-on-surface); display:block; margin-bottom:6px;">
                ${I18n.t('s07_contact_email_label')}
              </label>
              <input type="email" class="form-input" id="shop-email" value="${rest.email || 'contact@theglasspavilion.com'}" style="height:42px; font-size:13.5px; border-radius:var(--radius-full); border:1px solid var(--color-surface-container-highest); background-color:var(--color-surface); color:var(--color-on-surface); padding:8px 16px; width:100%; box-sizing:border-box;" ${isStaff ? 'disabled' : ''}>
            </div>
          </div>

          <!-- Physical Address (English) -->
          <div>
            <label style="font-size:13px; font-weight:600; color:var(--color-on-surface); display:block; margin-bottom:6px;">
              ${I18n.t('s07_address_en_label')} <span style="color:var(--color-error);">*</span>
            </label>
            <input type="text" class="form-input" id="shop-address-en" value="${rest.address || '123 Inya Road, Bahan Township, Yangon'}" style="height:42px; font-size:13.5px; border-radius:var(--radius-md); border:1px solid var(--color-surface-container-highest); background-color:var(--color-surface); color:var(--color-on-surface); padding:8px 14px; width:100%; box-sizing:border-box;" ${isStaff ? 'disabled' : ''}>
          </div>

          <!-- Physical Address (Myanmar) -->
          <div>
            <label style="font-size:13px; font-weight:600; color:var(--color-on-surface); display:block; margin-bottom:6px;">
              ${I18n.t('s07_address_mm_label')}
            </label>
            <input type="text" class="form-input" id="shop-address-mm" value="${rest.address_mm || '၁၂၃ အင်းလျားလမ်း၊ ဗဟန်းမြို့နယ်၊ ရန်ကုန်'}" style="height:42px; font-size:13.5px; font-family:var(--font-myanmar, 'Padauk', 'Noto Sans Myanmar', sans-serif); border-radius:var(--radius-md); border:1px solid var(--color-surface-container-highest); background-color:var(--color-surface); color:var(--color-on-surface); padding:8px 14px; width:100%; box-sizing:border-box;" ${isStaff ? 'disabled' : ''}>
          </div>

          <!-- Latitude, Longitude & Pin on Map -->
          <div>
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px; margin-bottom:10px;">
              <div>
                <label style="font-size:13px; font-weight:600; color:var(--color-on-surface); display:block; margin-bottom:6px;">
                  ${I18n.t('s07_lat_label')}
                </label>
                <input type="number" class="form-input" id="shop-lat" value="16.8194" step="0.0001" style="height:42px; font-size:13.5px; border-radius:var(--radius-md); border:1px solid var(--color-surface-container-highest); background-color:var(--color-surface); color:var(--color-on-surface); padding:8px 14px; width:100%; box-sizing:border-box;" ${isStaff ? 'disabled' : ''}>
              </div>
              <div>
                <label style="font-size:13px; font-weight:600; color:var(--color-on-surface); display:block; margin-bottom:6px;">
                  ${I18n.t('s07_lng_label')}
                </label>
                <input type="number" class="form-input" id="shop-lng" value="96.1561" step="0.0001" style="height:42px; font-size:13.5px; border-radius:var(--radius-md); border:1px solid var(--color-surface-container-highest); background-color:var(--color-surface); color:var(--color-on-surface); padding:8px 14px; width:100%; box-sizing:border-box;" ${isStaff ? 'disabled' : ''}>
              </div>
            </div>
            <button type="button" class="btn btn-secondary" onclick="ScreenS07.openMapPinModal()" title="${I18n.t('s07_pin_on_map_tooltip')}" style="height:42px; width:100%; font-size:13.5px; font-weight:600; border-radius:var(--radius-md); display:inline-flex; align-items:center; justify-content:center; gap:8px;">
              ${Components.icon('mapPin', 16)} ${I18n.t('s07_pin_on_map_btn')}
            </button>
            <div onclick="ScreenS07.openMapPinModal()" style="height:100px; border-radius:var(--radius-md); overflow:hidden; border:1px solid var(--color-surface-container-highest); background:var(--color-surface-dim); position:relative; cursor:pointer; margin-top:10px;" title="${I18n.t('s07_map_preview_tooltip')}">
              <div style="width:100%; height:100%; background:radial-gradient(circle at 50% 50%, var(--color-surface) 10%, var(--color-surface-dim) 100%); display:flex; align-items:center; justify-content:center; position:relative;">
                <div style="position:absolute; inset:0; opacity:0.12; background-image:linear-gradient(var(--color-outline) 1px, transparent 1px), linear-gradient(90deg, var(--color-outline) 1px, transparent 1px); background-size:18px 18px;"></div>
                <div style="display:flex; flex-direction:column; align-items:center; gap:3px; z-index:2;">
                  <span style="color:var(--color-error); filter:drop-shadow(0 2px 4px color-mix(in srgb, var(--color-inverse-surface) 20%, transparent));">${Components.icon('mapPin', 22)}</span>
                  <span style="font-size:11px; font-weight:700; color:var(--color-on-surface); background:color-mix(in srgb, var(--color-surface) 92%, transparent); padding:2px 8px; border-radius:var(--radius-full); box-shadow:0 1px 3px color-mix(in srgb, var(--color-inverse-surface) 6%, transparent);">${rest.latitude || 16.8194}, ${rest.longitude || 96.1561}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Right Column: Contact Phones & Social Profiles (Unified Card) -->
        <div class="card s07-card" style="background:var(--color-surface); border:1px solid var(--color-outline-variant); border-radius:var(--radius-lg); padding:20px 24px; box-shadow:0 1px 3px color-mix(in srgb, var(--color-inverse-surface) 4%, transparent); display:flex; flex-direction:column; gap:20px; box-sizing:border-box; height:100%;">
          <!-- Unified Card Header -->
          <div style="padding-bottom:14px; border-bottom:1px solid var(--color-surface-dim);">
            <h3 style="font-size:16px; font-weight:700; color:var(--color-on-surface); margin:0; line-height:1.3;">
              ${I18n.t('s07_contact_social_card_title') || 'Contact & Social Profiles'}
            </h3>
          </div>

          <!-- Subsection 1: Contact Phone Numbers -->
          <div style="display:flex; flex-direction:column; gap:12px;">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap;">
              <div>
                <h4 style="font-size:14px; font-weight:700; color:var(--color-on-surface); margin:0; line-height:1.3;">
                  ${I18n.t('s07_contact_phones_title')} <span style="color:var(--color-error);">*</span>
                </h4>
                <div style="font-size:12px; color:var(--color-on-surface-variant); margin-top:2px;">
                  ${I18n.t('s07_phone_registered_count', { count: phoneList.length })}
                </div>
              </div>
              <div class="s05-phone-header-actions" style="display:flex; align-items:center; gap:8px;">
                ${phoneList.length > 1 ? `
                  <button type="button" class="btn btn-ghost btn-sm s05-phone-header-toggle" onclick="ScreenS07.togglePhoneListExpand()"
                          title="${isPhoneListExpanded ? I18n.t('s07_phone_collapse_title') : I18n.t('s07_phone_expand_title', { count: phoneList.length - 1 })}"
                          style="height:32px; padding:0 10px; font-size:12px; font-weight:600; color:var(--color-primary); background:var(--color-surface-container-low); border:1px solid var(--color-outline-variant); border-radius:var(--radius-md); cursor:pointer; display:inline-flex; align-items:center; gap:5px; white-space:nowrap; transition:all 0.2s;"
                          onmouseover="this.style.background='var(--color-surface-dim)';" onmouseout="this.style.background='var(--color-surface-container-low)';">
                    <span>${isPhoneListExpanded ? I18n.t('s07_collapse') : I18n.t('s07_phone_more_badge', { count: phoneList.length - 1 })}</span>
                    <span style="display:inline-flex; align-items:center; transition:transform 0.2s ease; ${isPhoneListExpanded ? 'transform:rotate(180deg);' : ''}">${Components.icon('chevronDown', 12)}</span>
                  </button>
                ` : ''}
                ${(phoneList.length < 5 && !isStaff) ? `
                  <button type="button" class="btn btn-primary btn-sm s05-btn-add-phone" onclick="ScreenS07.addPhoneModal()" title="${I18n.t('s07_add_phone_tooltip')}" style="height:32px; padding:0 12px; font-size:12px; font-weight:600; border-radius:var(--radius-md); border:none; background:var(--color-primary); color:var(--color-on-primary); cursor:pointer; display:inline-flex; align-items:center; justify-content:center; flex-shrink:0; white-space:nowrap; box-shadow:var(--shadow-sm, 0 1px 2px color-mix(in srgb, var(--color-inverse-surface) 6%, transparent));">
                    <span class="s05-add-phone-label">${I18n.t('s07_add_phone_btn')}</span>
                  </button>
                ` : ''}
              </div>
            </div>

            <div style="border:1px solid var(--color-outline-variant); border-radius:10px; padding:10px 14px; display:flex; flex-direction:column; gap:8px; background:var(--color-surface-container-low);">
              <!-- Column Header Strip (Wide desktop & 1-col tablet) -->
              <div class="s05-phone-header-row" style="padding:2px 0 6px 0; border-bottom:1px solid var(--color-outline-variant); font-size:11px; font-weight:700; color:var(--color-on-surface-variant); text-transform:uppercase; letter-spacing:0.04em;">
                <div>${I18n.t('s07_col_phone_number')}</div>
                <div>${I18n.t('s07_col_line_type')}</div>
                <div>${I18n.t('s07_col_line_note')}</div>
                <div style="text-align:center;">${I18n.t('s07_col_public')}</div>
                <div></div>
              </div>
              ${phoneRowsHtml}
            </div>
          </div>

          <!-- Subsection 2: Social Media & Public Profiles -->
          <div style="border-top:1px solid var(--color-surface-dim); padding-top:20px; display:flex; flex-direction:column; gap:14px;">
            <div>
              <h4 style="font-size:14px; font-weight:700; color:var(--color-on-surface); margin:0; line-height:1.3;">
                ${I18n.t('s07_social_card_title')}
              </h4>
              <div style="font-size:12px; color:var(--color-on-surface-variant); margin-top:2px;">
                ${I18n.t('s07_social_card_desc')}
              </div>
            </div>

            <div style="display:flex; flex-direction:column; gap:14px;">
              <div>
                <label style="font-size:13px; font-weight:600; color:var(--color-on-surface); display:block; margin-bottom:6px;">${I18n.t('s07_facebook_url_label')}</label>
                <input type="url" class="form-input" id="shop-facebook" value="${rest.facebook_url || 'https://facebook.com/theglasspavilion'}" ${isStaff ? 'disabled' : ''} style="height:42px; font-size:13.5px; border-radius:var(--radius-md); border:1px solid var(--color-surface-container-highest); background-color:var(--color-surface); color:var(--color-on-surface); padding:8px 14px; width:100%; box-sizing:border-box;">
              </div>
              <div>
                <label style="font-size:13px; font-weight:600; color:var(--color-on-surface); display:block; margin-bottom:6px;">${I18n.t('s07_instagram_url_label')}</label>
                <input type="url" class="form-input" id="shop-instagram" value="${rest.instagram_url || 'https://instagram.com/theglasspavilion'}" ${isStaff ? 'disabled' : ''} style="height:42px; font-size:13.5px; border-radius:var(--radius-md); border:1px solid var(--color-surface-container-highest); background-color:var(--color-surface); color:var(--color-on-surface); padding:8px 14px; width:100%; box-sizing:border-box;">
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    // ==========================================
    // Section: Media & Menus (photos, menu items, KBZPay QR)
    // ==========================================
    const renderPhotoGalleryCard = () => {
      const cardsHtml = uploadedPhotos.map((photo, idx) => {
        const isCover = photo.is_cover;
        return `
          <div class="s07-photo-card ${isCover ? 'is-cover' : ''}">
            <!-- Media Container -->
            <div class="s07-photo-card__media">
              <img src="${photo.url}" onerror="this.onerror=null; this.src=Paths.image('glass_pavilion.png');"
                   alt="${photo.caption || I18n.t('s07_photo_alt', { num: idx + 1 })}">
              ${isCover ? `
                <div class="s07-photo-card__cover-badge">
                  ${Components.icon('checkCircle', 12)} ${I18n.t('s07_primary_cover')}
                </div>
              ` : ''}
              <div class="s07-photo-card__index-badge">
                #${idx + 1}
              </div>
            </div>

            <!-- Card Body -->
            <div class="s07-photo-card__body">
              <div class="s07-photo-card__caption-wrap">
                <label class="s07-photo-card__label">
                  <span>${I18n.t('s07_photo_caption_label')}</span>
                  <span class="s07-photo-card__counter">${I18n.t('s07_photo_caption_max')}</span>
                </label>
                <input type="text"
                       class="form-input s07-photo-card__input"
                       value="${photo.caption || ''}"
                       placeholder="${I18n.t('s07_photo_caption_placeholder')}"
                       maxlength="100"
                       ${isStaff ? 'disabled' : ''}
                       oninput="ScreenS07.updatePhotoCaption(${idx}, this.value)">
              </div>

              <!-- Card Actions Toolbar -->
              <div class="s07-photo-card__actions">
                ${!isStaff ? `
                  ${!isCover ? `
                    <button type="button" class="s07-photo-card__btn-cover"
                            onclick="ScreenS07.setCoverPhoto(${idx})"
                            title="${I18n.t('s07_set_as_cover_title')}">
                      ${Components.icon('check', 13)} ${I18n.t('s07_set_as_cover')}
                    </button>
                  ` : `
                    <span class="s07-photo-card__active-label">
                      ${Components.icon('checkCircle', 13)} ${I18n.t('s07_active_cover')}
                    </span>
                  `}

                  ${uploadedPhotos.length > 1 ? `
                    <button type="button" class="s07-photo-card__btn-delete"
                            onclick="ScreenS07.confirmDeletePhoto(${idx})"
                            title="${I18n.t('s07_delete_photo_title')}"
                            aria-label="${I18n.t('s07_delete_photo_title')}">
                      ${Components.icon('trash', 15)}
                    </button>
                  ` : `
                    <span class="s07-photo-card__delete-disabled" title="${I18n.t('s07_min_photo_required')}" aria-label="${I18n.t('s07_min_photo_required')}">
                      ${Components.icon('lock', 14)}
                    </span>
                  `}
                ` : ''}
              </div>
            </div>
          </div>
        `;
      }).join('');

      return `
        <!-- Shop Photo Gallery Card (Photo Cards Grid) -->
        <div class="s07-gallery-card">
          <!-- Top Header -->
          <div class="s07-gallery-header">
            <div class="s07-gallery-header-left">
              <h3 class="s07-gallery-title">${I18n.t('s07_gallery_title')}</h3>
              <span class="s07-gallery-count-badge">${I18n.t('s07_gallery_count_badge', { count: uploadedPhotos.length })}</span>
            </div>
            ${!isStaff ? `
              <button type="button" class="btn btn-primary btn-sm" onclick="ScreenS07.openUploadPhotoModal()"
                      ${uploadedPhotos.length >= 10 ? 'disabled' : ''}
                      style="display:inline-flex; align-items:center; gap:6px; font-size:13px; font-weight:600; padding:7px 16px; border-radius:var(--radius-md, 8px); border:none; background:var(--color-primary); color:var(--color-on-primary); cursor:${uploadedPhotos.length >= 10 ? 'not-allowed' : 'pointer'}; opacity:${uploadedPhotos.length >= 10 ? '0.6' : '1'}; transition:all 0.15s ease;">
                ${Components.icon('plus', 15)} ${I18n.t('s07_upload_photo_btn')}
              </button>
            ` : ''}
          </div>

          <!-- Photo Cards Grid -->
          <div class="s07-gallery-grid">
            ${cardsHtml}

            <!-- Add Photo Tile (if less than 10 photos) -->
            ${(!isStaff && uploadedPhotos.length < 10) ? `
              <div class="s07-photo-card-add" onclick="ScreenS07.openUploadPhotoModal()" role="button" tabindex="0">
                <div class="s07-photo-card-add__icon">
                  ${Components.icon('plus', 22)}
                </div>
                <div class="s07-photo-card-add__title">${I18n.t('s07_add_photo_title')}</div>
                <div class="s07-photo-card-add__hint">${I18n.t('s07_slots_used', { count: uploadedPhotos.length })}</div>
                <span class="btn btn-secondary btn-xs" style="margin-top:6px; pointer-events:none;">
                  ${I18n.t('s07_browse_upload')}
                </span>
              </div>
            ` : ''}
          </div>
        </div>
      `;
    };

        const filteredMenuList = getFilteredMenuList();
    const categoriesAccordionHtml = renderCategoriesAccordionHtml(filteredMenuList, isStaff);

    const section3MediaMenus = `
      <div style="display:flex; flex-direction:column; gap:32px;">
        <!-- Top Visual Asset Tier: Full-Width Shop Photo Gallery Card -->
        ${renderPhotoGalleryCard()}

        <!-- Merchant KBZPay Static QR Block (Frozen for Pkg 1 per Basic Design §3.19 L895 / No.69) -->
        ${SHOW_PKG1_PAYMENT_QR ? (kbzQrConfigured ? `
        <div style="display:flex; flex-direction:column; gap:0;">
          <!-- Card Header -->
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:12px;">
            <div style="display:flex; align-items:center; gap:8px;">
              <span style="display:inline-flex; align-items:center; color:var(--color-primary);">${Components.icon('creditCard', 18)}</span>
              <strong style="font-size:15px; font-weight:700; color:var(--color-on-surface);">${I18n.t('s07_kbz_title')}</strong>
            </div>
            <span style="display:inline-flex; align-items:center; gap:5px; font-size:11.5px; font-weight:700; color:var(--color-on-success-container); background:var(--color-success-container); padding:3px 10px; border-radius:var(--radius-full);">
              ${Components.icon('checkCircle', 12)} ${I18n.t('active')}
            </span>
          </div>

          <!-- Horizontal Card: Thumbnail | Details | Actions -->
          <div style="display:flex; align-items:center; gap:16px; padding:14px 16px; background:var(--color-surface-container-low); border:1px solid var(--color-outline-variant); border-radius:var(--radius-lg); flex-wrap:wrap;">

            <!-- Left: Clickable QR Thumbnail -->
            <div onclick="ScreenS07.viewQRCodeModal()" title="${I18n.t('s07_kbz_view_fs_title')}"
                 style="flex-shrink:0; width:84px; height:84px; background:var(--color-surface); border:1.5px solid var(--color-surface-container-highest); border-radius:10px; display:flex; align-items:center; justify-content:center; cursor:pointer; position:relative; overflow:hidden; transition:box-shadow 0.15s ease;"
                 onmouseover="this.style.boxShadow='0 0 0 3px color-mix(in srgb, var(--color-inverse-surface) 15%, transparent)'; this.querySelector('.qr-zoom-overlay').style.opacity='1';"
                 onmouseout="this.style.boxShadow='none'; this.querySelector('.qr-zoom-overlay').style.opacity='0';">
              <svg width="60" height="60" viewBox="0 0 24 24" fill="var(--color-on-surface)">
                <path d="M3 3h8v8H3V3zm2 2v4h4V5H5zm8-2h8v8h-8V3zm2 2v4h4V5h-4zM3 13h8v8H3v-8zm2 2v4h4v-4H5zm13-2h3v2h-3v-2zm-5 0h2v3h-2v-3zm2 3h3v2h-3v-2zm3 2v3h-3v-3h3zm-5 0h2v3h-2v-3z"/>
              </svg>
              <!-- Hover zoom overlay -->
              <div class="qr-zoom-overlay" style="opacity:0; transition:opacity 0.15s; position:absolute; inset:0; background:color-mix(in srgb, var(--color-inverse-surface) 65%, transparent); display:flex; align-items:center; justify-content:center; border-radius:9px; color:var(--color-inverse-on-surface);">
                ${Components.icon('eye', 18)}
              </div>
            </div>

            <!-- Center: Merchant Details -->
            <div style="flex:1; min-width:150px; display:flex; flex-direction:column; gap:3px;">
              <div style="font-size:13.5px; font-weight:700; color:var(--color-on-surface);">${kbzMerchantName}</div>
              <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
                <span style="font-size:11px; font-weight:600; color:var(--color-on-surface-variant); text-transform:uppercase; letter-spacing:0.04em;">${I18n.t('s07_kbz_account_code')}</span>
                <span style="font-size:13px; font-weight:700; color:var(--color-on-surface); letter-spacing:0.5px; font-family:var(--font-mono);" id="kbz-code-display">${kbzMerchantCode}</span>
                <button type="button" onclick="ScreenS07.copyMerchantCode('${kbzMerchantCode}')"
                        title="${I18n.t('s07_kbz_copy_code_title')}"
                        style="display:inline-flex; align-items:center; padding:2px 6px; border-radius:5px; border:1px solid var(--color-surface-container-highest); background:var(--color-surface); color:var(--color-on-surface-variant); cursor:pointer; font-size:11px; gap:4px; line-height:1;"
                        onmouseover="this.style.background='var(--color-surface-dim)';" onmouseout="this.style.background='var(--color-surface)';">
                  ${Components.icon('clipboard', 12)} ${I18n.t('copy')}
                </button>
              </div>
              <div style="font-size:11px; color:var(--color-on-surface-variant); margin-top:1px;">${I18n.t('s07_kbz_helper_note')}</div>
            </div>

            <!-- Right: Action Buttons -->
            <div style="display:flex; align-items:center; gap:6px; flex-shrink:0; flex-wrap:wrap;">
              <!-- View Fullscreen -->
              <button type="button" onclick="ScreenS07.viewQRCodeModal()"
                      style="height:34px; padding:0 12px; font-size:12px; font-weight:600; border-radius:var(--radius-md); border:1px solid var(--color-surface-container-highest); background:var(--color-surface); color:var(--color-on-surface-variant); cursor:pointer; display:inline-flex; align-items:center; gap:5px; white-space:nowrap;"
                      onmouseover="this.style.background='var(--color-bg)';" onmouseout="this.style.background='var(--color-surface)';">
                ${Components.icon('eye', 13)} ${I18n.t('s07_kbz_view_fs_btn')}
              </button>
              <!-- Replace QR -->
              <button type="button"
                      onclick="${isStaff ? '' : 'ScreenS07.triggerQRUpload()'}"
                      ${isStaff ? `disabled title="${I18n.t('s07_kbz_staff_no_replace')}"` : ''}
                      style="height:34px; padding:0 12px; font-size:12px; font-weight:600; border-radius:var(--radius-md); border:1px solid var(--color-surface-container-highest); background:var(--color-surface); color:var(--color-on-surface-variant); cursor:${isStaff ? 'not-allowed' : 'pointer'}; display:inline-flex; align-items:center; gap:5px; white-space:nowrap; opacity:${isStaff ? '0.5' : '1'};"
                      onmouseover="if(!${isStaff}) this.style.background='var(--color-bg)';" onmouseout="this.style.background='var(--color-surface)';">
                ${Components.icon('upload', 13)} ${I18n.t('s07_replace')}
              </button>
              <!-- Remove QR -->
              <button type="button"
                      onclick="${isStaff ? '' : 'ScreenS07.confirmRemoveQR()'}"
                      ${isStaff ? `disabled title="${I18n.t('s07_kbz_staff_no_remove')}"` : ''}
                      style="height:34px; padding:0 12px; font-size:12px; font-weight:600; border-radius:var(--radius-md); border:1px solid var(--color-reservation-status-cancelled-border); background:var(--color-error-container); color:var(--color-on-error-container); cursor:${isStaff ? 'not-allowed' : 'pointer'}; display:inline-flex; align-items:center; gap:5px; white-space:nowrap; opacity:${isStaff ? '0.5' : '1'};"
                      onmouseover="if(!${isStaff}) this.style.background='var(--color-error-container)';" onmouseout="this.style.background='var(--color-error-container)';">
                ${Components.icon('trash', 13)} ${I18n.t('s07_remove')}
              </button>
            </div>
          </div>
        </div>
        ` : `
        <!-- Empty / Unconfigured State -->
        <div style="display:flex; flex-direction:column; gap:0;">
          <!-- Card Header -->
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:12px;">
            <div style="display:flex; align-items:center; gap:8px;">
              <span style="display:inline-flex; align-items:center; color:var(--color-primary);">${Components.icon('creditCard', 18)}</span>
              <strong style="font-size:15px; font-weight:700; color:var(--color-on-surface);">${I18n.t('s07_kbz_title')}</strong>
            </div>
            <span style="display:inline-flex; align-items:center; gap:5px; font-size:11.5px; font-weight:700; color:var(--color-on-surface-variant); background:var(--color-surface-dim); padding:3px 10px; border-radius:var(--radius-full);">
              ${I18n.t('s07_not_configured')}
            </span>
          </div>

          <!-- Drag-and-drop upload zone -->
          <div id="kbz-dropzone"
               ondragover="event.preventDefault(); document.getElementById('kbz-dropzone').style.borderColor='var(--color-primary)'; document.getElementById('kbz-dropzone').style.background='var(--color-primary-container)';"
               ondragleave="document.getElementById('kbz-dropzone').style.borderColor='var(--color-surface-container-highest)'; document.getElementById('kbz-dropzone').style.background='var(--color-bg)';"
               ondrop="event.preventDefault(); document.getElementById('kbz-dropzone').style.borderColor='var(--color-surface-container-highest)'; document.getElementById('kbz-dropzone').style.background='var(--color-bg)'; ScreenS07.handleQRFileDrop(event.dataTransfer.files[0]);"
               style="border:2px dashed var(--color-surface-container-highest); border-radius:var(--radius-lg); background:var(--color-surface-container-low); padding:28px 20px; text-align:center; transition:border-color 0.15s, background 0.15s;">
            <div style="display:flex; flex-direction:column; align-items:center; gap:10px;">
              <span style="color:var(--color-on-surface-variant);">${Components.icon('upload', 32)}</span>
              <div>
                <div style="font-size:14px; font-weight:600; color:var(--color-on-surface-variant); margin-bottom:2px;">${I18n.t('s07_kbz_dropzone_title')}</div>
                <div style="font-size:12px; color:var(--color-on-surface-variant);">${I18n.t('s07_or')}</div>
              </div>
              <button type="button" onclick="document.getElementById('kbz-file-input').click()"
                      style="height:36px; padding:0 18px; font-size:13px; font-weight:600; border-radius:var(--radius-md); border:1px solid var(--color-primary); background:var(--color-primary); color:var(--color-on-primary); cursor:pointer; display:inline-flex; align-items:center; gap:6px;"
                      onmouseover="this.style.background='var(--color-primary-hover)';" onmouseout="this.style.background='var(--color-primary)';">
                ${Components.icon('upload', 14)} ${I18n.t('s07_kbz_browse_file')}
              </button>
              <input type="file" id="kbz-file-input" accept="image/*" style="display:none;" onchange="ScreenS07.handleQRFileDrop(this.files[0])">
              <div style="font-size:11px; color:var(--color-on-surface-variant);">${I18n.t('s07_kbz_file_hint')}</div>
            </div>

            <!-- Merchant Account Code input for empty state -->
            <div style="margin-top:18px; padding-top:16px; border-top:1px solid var(--color-outline-variant); display:flex; align-items:center; gap:8px; justify-content:center; flex-wrap:wrap;">
              <label style="font-size:12px; font-weight:600; color:var(--color-on-surface-variant); white-space:nowrap;">${I18n.t('s07_kbz_merchant_code_label')}</label>
              <input type="text" id="kbz-code-input" value="${kbzMerchantCode}" placeholder="${I18n.t('s07_kbz_code_placeholder')}"
                     style="font-family:var(--font-mono); font-size:13px; font-weight:600; color:var(--color-on-surface); padding:5px 10px; border:1px solid var(--color-surface-container-highest); border-radius:var(--radius-sm); background:var(--color-surface); width:180px; letter-spacing:0.5px;"
                     onchange="ScreenS07.updateKBZMerchantCode(this.value)">
            </div>
          </div>
        </div>
        `) : ''}

        <!-- Menu Catalog Block -->
        <div style="display:flex; flex-direction:column; gap:16px;">
          <!-- Top Header -->
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:14px;">
            <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
              <h3 style="font-size:17px; font-weight:700; color:var(--color-on-surface); margin:0;">
                ${I18n.t('s07_menu_catalog_title')}
              </h3>
              <span style="font-size:12px; font-weight:600; padding:3px 10px; border-radius:var(--radius-full); background:${isLimitReached ? 'var(--color-error-container)' : 'var(--color-surface-dim)'}; color:${isLimitReached ? 'var(--color-on-error-container)' : 'var(--color-on-surface-variant)'}; border:1px solid ${isLimitReached ? 'var(--color-reservation-status-cancelled-border)' : 'var(--color-outline-variant)'}; display:inline-flex; align-items:center; gap:5px;">
                ${isLimitReached ? Components.icon('alertCircle', 13) : ''}
                ${I18n.t('s07_menu_items_count', { count: menuList.length, max: maxMenus })}
              </span>
            </div>
            <div style="display:flex; align-items:center; gap:12px; flex-wrap:wrap;">
              <!-- Search Input -->
              <div style="position:relative; width:220px;">
                <span style="position:absolute; left:12px; top:50%; transform:translateY(-50%); color:var(--color-on-surface-variant); display:inline-flex; align-items:center; pointer-events:none;">
                  ${Components.icon('search', 14)}
                </span>
                <input type="text" id="menu-search-input" placeholder="${I18n.t('s07_menu_search_placeholder')}" value="${menuSearchQuery}" oninput="ScreenS07.handleMenuSearch(this.value)" style="width:100%; height:36px; border-radius:var(--radius-full); border:1px solid var(--color-outline-variant); padding:6px 14px 6px 34px; font-size:12.5px; background:var(--color-surface); color:var(--color-on-surface); outline:none;">
              </div>

              <!-- Add Item Button & Plan Limit Guard (BD §3.19 ③) -->
              ${!isStaff ? (isLimitReached ? `
                <div style="display:inline-flex; align-items:center; gap:8px;">
                  <span style="font-size:11.5px; font-weight:600; color:var(--color-on-error-container); background:var(--color-error-container); border:1px solid var(--color-reservation-status-cancelled-border); padding:4px 10px; border-radius:var(--radius-sm); display:inline-flex; align-items:center; gap:4px;">
                    ${Components.icon('alertCircle', 13)} ${I18n.t('s07_plan_limit_badge', { max: maxMenus })}
                  </span>
                  <button type="button" class="btn btn-secondary btn-sm" disabled style="height:36px; padding:0 16px; font-size:13px; font-weight:600; border-radius:var(--radius-full); border:1.5px solid var(--color-surface-container-highest); background:var(--color-surface-container-low); color:var(--color-on-surface-variant); display:inline-flex; align-items:center; gap:5px; cursor:not-allowed; opacity:0.6;" title="${I18n.t('s07_plan_limit_tooltip', { max: maxMenus })}">
                    ${I18n.t('s07_add_item_btn')}
                  </button>
                </div>
              ` : `
                <button type="button" class="btn btn-secondary btn-sm" onclick="ScreenS07.addMenuItem()" style="height:36px; padding:0 16px; font-size:13px; font-weight:600; border-radius:var(--radius-full); border:1.5px solid var(--color-outline-variant); background:var(--color-surface); color:var(--color-on-surface); display:inline-flex; align-items:center; gap:5px; cursor:pointer;">
                  ${I18n.t('s07_add_item_btn')}
                </button>
              `) : ''}
            </div>
          </div>

          <!-- Accordion Categories -->
          <div id="s05-categories-accordion" style="display:flex; flex-direction:column; gap:10px; margin-top:4px;">
            ${categoriesAccordionHtml}
          </div>
        </div>
      </div>
    `;


    // ==========================================
    // Section: Booking Operations Settings (Basic Design §3.19 ④)
    // ==========================================
    const isAutoConfirm = rest.auto_confirm !== undefined ? !!rest.auto_confirm : true;
    const graceMin = rest.no_show_grace_min !== undefined ? rest.no_show_grace_min : 60;

    const section4BookingOperations = `

      <div class="card s07-card s07-rules-card" style="background:var(--color-surface); border:1px solid var(--color-outline-variant); border-radius:var(--radius-lg); padding:20px 24px; box-shadow:0 1px 3px color-mix(in srgb, var(--color-inverse-surface) 4%, transparent); display:flex; flex-direction:column; gap:20px; height:100%; box-sizing:border-box;">
        <div style="padding-bottom:14px; border-bottom:1px solid var(--color-surface-dim);">
          <h3 style="font-size:16px; font-weight:700; color:var(--color-on-surface); margin:0; line-height:1.3;">
            ${I18n.t('s07_rules_card_title')}
          </h3>
        </div>

        <div style="display:flex; flex-direction:column; gap:14px;">
          <!-- Setting Row 1: Instant Confirmation (Compact form row) -->
          <div style="display:flex; align-items:center; justify-content:space-between; gap:14px; padding:12px 14px; border:1px solid var(--color-outline-variant); border-radius:var(--radius-md); background:var(--color-surface-container-low);">
            <div style="flex:1; min-width:0;">
              <label for="shop-auto-confirm" style="font-size:13.5px; font-weight:700; color:var(--color-on-surface); margin:0; display:block; cursor:${isStaff ? 'not-allowed' : 'pointer'};">
                ${I18n.t('s07_auto_confirm_label')}
              </label>
              <div style="font-size:11.5px; color:var(--color-on-surface-variant); line-height:1.55; margin-top:3px;">
                ${I18n.t('s07_auto_confirm_desc')}
              </div>
            </div>
            <label class="booking-toggle-switch" title="${I18n.t('s07_auto_confirm_toggle_title')}" style="margin:0; flex-shrink:0;">
              <input type="checkbox" id="shop-auto-confirm" ${isAutoConfirm ? 'checked' : ''} ${isStaff ? 'disabled' : ''}>
              <span class="booking-toggle-slider"></span>
            </label>
          </div>

          <!-- Setting Row 2: No-Show Grace Period (Compact form row) -->
          <div style="display:flex; align-items:center; justify-content:space-between; gap:14px; padding:12px 14px; border:1px solid var(--color-outline-variant); border-radius:var(--radius-md); background:var(--color-surface-container-low);">
            <div style="flex:1; min-width:0;">
              <label for="shop-no-show-grace" style="font-size:13.5px; font-weight:700; color:var(--color-on-surface); margin:0; display:block;">
                ${I18n.t('s07_no_show_grace_label')} <span style="color:var(--color-error);">*</span>
              </label>
              <div style="font-size:11.5px; color:var(--color-on-surface-variant); line-height:1.55; margin-top:3px;">
                ${I18n.t('s07_no_show_grace_desc')}
              </div>
            </div>
            <div style="display:flex; align-items:center; gap:6px; flex-shrink:0;">
              <input type="number" class="form-input" id="shop-no-show-grace" value="${graceMin}" ${isStaff ? 'disabled' : ''} min="0" max="480" style="height:34px; width:64px; border-radius:var(--radius-sm); border:1px solid var(--color-surface-container-highest); background:var(--color-surface); color:var(--color-on-surface); font-size:13.5px; font-weight:700; text-align:center; padding:2px 4px;">
              <span style="font-size:12.5px; font-weight:600; color:var(--color-on-surface-variant);">${I18n.t('s07_unit_min')}</span>
            </div>
          </div>

          <!-- Free Cancellation Platform Guarantee Banner -->
          <div style="display:flex; align-items:flex-start; gap:10px; padding:12px 14px; background:var(--color-success-container); border:1px solid var(--color-success-container); border-radius:var(--radius-md); color:var(--color-on-success-container); font-size:12px; line-height:1.55;" title="${I18n.t('s07_free_cancel_tooltip')}">
            <span style="color:var(--color-on-success-container); display:inline-flex; align-items:center; flex-shrink:0; margin-top:1px;">
              ${Components.icon('shield', 15)}
            </span>
            <div style="flex:1;">
              <div style="font-weight:700; font-size:12.5px; margin-bottom:2px; display:flex; align-items:center; gap:5px;">
                <span>${I18n.t('s07_free_cancel_title')}</span>
                <span style="color:var(--color-on-success-container); display:inline-flex; align-items:center; opacity:0.8;">${Components.icon('info', 12)}</span>
              </div>
              <div style="font-size:11.5px; color:var(--color-on-success-container);">${I18n.t('s07_free_cancel_desc')}</div>
            </div>
          </div>
        </div>
      </div>
    `;

    // ==========================================
    // Section: Brand Identity & Appearance (Basic Design §3.19 ⑤)
    // ==========================================
    const contrastInfo = calculateContrastRatio(brandColor);

    const section5BrandSettings = `

      <div style="display:flex; flex-direction:column; gap:14px;">
        <div>
          <h3 style="font-size:16px; font-weight:700; color:var(--color-on-surface); margin:0;">
            ${I18n.t('s07_brand_title')}
          </h3>
        </div>

        <div class="brand-settings-grid">
          <!-- Left Column: Asset Upload & Color Picker -->
          <div style="display:flex; flex-direction:column; gap:12px;">

            <!-- Store Brand Logo -->
            <div class="brand-logo-card">
              <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
                <label style="font-size:13.5px; font-weight:700; color:var(--color-on-surface); margin:0; min-width:0;">
                  ${I18n.t('s07_brand_logo_title')}
                </label>
                <span class="badge badge--neutral" style="font-size:10.5px; padding:2px 8px; border-radius:var(--radius-full, 9999px); display:inline-flex; align-items:center; gap:4px;">
                  ${I18n.t('s07_brand_logo_badge')}
                </span>
              </div>

              <div style="display:flex; align-items:center; gap:14px; padding:2px 0;">
                <div style="width:56px; height:56px; border-radius:var(--radius-md, 10px); border:1px solid var(--color-outline-variant); background:var(--color-surface-variant, var(--color-bg)); overflow:hidden; display:flex; align-items:center; justify-content:center; flex-shrink:0; box-shadow:var(--shadow-sm);">
                  <img id="brand-logo-preview" src="${brandLogoUrl || Paths.image('glass_pavilion.png')}" alt="Logo" style="width:100%; height:100%; object-fit:cover;" onerror="this.onerror=null; this.src=Paths.image('glass_pavilion.png');">
                </div>
                <div style="display:flex; flex-direction:column; gap:6px; flex:1; min-width:0;">
                  <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                    <button type="button" class="btn btn-secondary btn-sm" onclick="${isStaff ? '' : 'ScreenS07.triggerBrandLogoUpload()'}" ${isStaff ? 'disabled' : ''} style="height:32px; padding:0 12px; font-size:12px; font-weight:600; border-radius:var(--radius-md, 6px); display:inline-flex; align-items:center; gap:6px;">
                      ${Components.icon('upload', 13)} ${I18n.t('s07_change_logo_btn')}
                    </button>
                    <button type="button" class="btn btn-outline btn-sm" onclick="${isStaff ? '' : 'ScreenS07.resetBrandLogo()'}" ${isStaff ? 'disabled' : ''} style="height:32px; padding:0 12px; font-size:12px; border-radius:var(--radius-md, 6px); display:inline-flex; align-items:center; gap:6px;">
                      ${Components.icon('rotateCcw', 12)} ${I18n.t('reset')}
                    </button>
                  </div>
                  <span style="font-size:11px; color:var(--color-on-surface-variant);">${I18n.t('s07_brand_logo_hint')}</span>
                </div>
              </div>
            </div>

            <!-- Cover Header Image (OGP) -->
            <div class="brand-cover-card">
              <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
                <label style="font-size:13.5px; font-weight:700; color:var(--color-on-surface); margin:0; min-width:0;">
                  ${I18n.t('s07_cover_title')}
                </label>
                <span class="badge badge--neutral" style="font-size:10.5px; padding:2px 8px; border-radius:var(--radius-full, 9999px); display:inline-flex; align-items:center; gap:4px;">
                  ${Components.icon('globe', 11)} ${I18n.t('s07_cover_badge')}
                </span>
              </div>

              <!-- Preview Canvas (1.91:1 Aspect Ratio Banner) -->
              <div class="brand-cover-canvas">
                <img id="brand-cover-preview" src="${brandCoverUrl || Paths.image('glass_pavilion.png')}" alt="Cover Image" class="brand-cover-img" onerror="this.onerror=null; this.src=Paths.image('glass_pavilion.png');">

                <!-- Desktop Hover Actions Overlay -->
                <div class="brand-cover-overlay">
                  <button type="button" class="brand-cover-overlay-btn brand-cover-overlay-btn--primary" onclick="${isStaff ? '' : 'ScreenS07.triggerBrandCoverUpload()'}" ${isStaff ? 'disabled' : ''} title="${I18n.t('s07_cover_upload_title')}">
                    ${Components.icon('upload', 13)} ${I18n.t('s07_change_cover_btn')}
                  </button>
                  <button type="button" class="brand-cover-overlay-btn brand-cover-overlay-btn--secondary" onclick="${isStaff ? '' : 'ScreenS07.useGalleryPhotoAsCover()'}" ${isStaff ? 'disabled' : ''} title="${I18n.t('s07_cover_gallery_title')}">
                    ${Components.icon('image', 13)} ${I18n.t('s07_from_gallery_btn')}
                  </button>
                  <button type="button" class="brand-cover-overlay-btn brand-cover-overlay-btn--secondary" onclick="${isStaff ? '' : 'ScreenS07.resetBrandCover()'}" ${isStaff ? 'disabled' : ''} title="${I18n.t('s07_cover_reset_title')}">
                    ${Components.icon('rotateCcw', 13)} ${I18n.t('reset')}
                  </button>
                </div>

                <div style="position:absolute; bottom:8px; right:8px; background:color-mix(in srgb, var(--color-on-surface) 75%, transparent); color:var(--color-inverse-on-surface); font-size:10.5px; font-weight:600; padding:2px 8px; border-radius:var(--radius-sm, 4px); backdrop-filter:blur(6px); display:inline-flex; align-items:center; gap:4px; box-shadow:0 1px 3px color-mix(in srgb, var(--color-inverse-surface) 30%, transparent); pointer-events:none;">
                  1200 × 630 px (1.91:1)
                </div>
              </div>

              <!-- Mobile/Touch Fallback Actions (always visible on <=767px) -->
              <div class="brand-cover-mobile-actions">
                <button type="button" class="btn btn-secondary btn-sm" onclick="${isStaff ? '' : 'ScreenS07.triggerBrandCoverUpload()'}" ${isStaff ? 'disabled' : ''} style="height:32px; padding:0 12px; font-size:12px; font-weight:600; border-radius:var(--radius-md, 6px); display:inline-flex; align-items:center; gap:6px;">
                  ${Components.icon('upload', 12)} ${I18n.t('s07_upload_cover_btn')}
                </button>
                <button type="button" class="btn btn-outline btn-sm" onclick="${isStaff ? '' : 'ScreenS07.useGalleryPhotoAsCover()'}" ${isStaff ? 'disabled' : ''} style="height:32px; padding:0 12px; font-size:12px; border-radius:var(--radius-md, 6px); display:inline-flex; align-items:center; gap:6px;">
                  ${Components.icon('image', 12)} ${I18n.t('s07_from_gallery_btn')}
                </button>
                <button type="button" class="btn btn-outline btn-sm" onclick="${isStaff ? '' : 'ScreenS07.resetBrandCover()'}" ${isStaff ? 'disabled' : ''} style="height:32px; padding:0 10px; font-size:12px; border-radius:var(--radius-md, 6px); display:inline-flex; align-items:center; gap:6px;">
                  ${Components.icon('rotateCcw', 12)} ${I18n.t('reset')}
                </button>
              </div>

              <!-- Metadata Specs Footer -->
              <div style="display:flex; align-items:center; justify-content:space-between; font-size:11.5px; color:var(--color-on-surface-variant); padding-top:4px; border-top:1px solid var(--color-outline-variant);">
                <span style="display:inline-flex; align-items:center; gap:4px;">
                  ${Components.icon('info', 12)} ${I18n.t('s07_cover_sns_hint')}
                </span>
                <span style="font-weight:600; color:var(--color-on-surface-variant);">${I18n.t('s07_cover_size_hint')}</span>
              </div>
            </div>

            <!-- Brand Accent Color & WCAG Contrast (Refined Layout) -->
            <div class="brand-accent-card">
              <!-- Tier 1: Clean Header with Title -->
              <label style="font-size:13.5px; font-weight:700; color:var(--color-on-surface); margin:0; display:block;">
                ${I18n.t('s07_accent_title')}
              </label>

              <!-- Tier 2: Interactive Controls Row (Clean, no inner box) -->
              <div style="display:flex; align-items:center; gap:12px; flex-wrap:wrap; padding:2px 0;">
                <div style="display:flex; align-items:center; gap:8px;">
                  <label for="brand-color-picker" style="position:relative; cursor:${isStaff ? 'not-allowed' : 'pointer'}; margin:0; display:inline-flex;">
                    <input type="color" id="brand-color-picker" value="${resolveColorToHex(brandColor)}" ${isStaff ? 'disabled' : ''} oninput="ScreenS07.setBrandColor(this.value)" style="position:absolute; opacity:0; width:100%; height:100%; top:0; left:0; cursor:pointer;">
                    <span id="brand-color-swatch-preview" style="width:34px; height:32px; border-radius:var(--radius-sm, 6px); border:1px solid var(--color-outline-variant); background:${brandColor}; display:inline-block; box-shadow:var(--shadow-sm); transition:transform var(--transition-fast, 150ms ease);"></span>
                  </label>
                  <div style="display:flex; align-items:center; background:var(--color-surface); border:1px solid var(--color-outline-variant); border-radius:var(--radius-sm, 6px); overflow:hidden;">
                    <span style="font-size:11px; font-weight:700; color:var(--color-on-surface-variant); padding:0 0 0 8px;">${I18n.t('s07_hex_label')}</span>
                    <input type="text" id="brand-color-hex" value="${resolveColorToHex(brandColor)}" ${isStaff ? 'disabled' : ''} maxlength="7" onchange="ScreenS07.setBrandColor(this.value)" style="width:80px; height:32px; font-family:var(--font-mono); font-weight:700; font-size:12.5px; border:none; padding:0 8px; color:var(--color-on-surface); text-transform:uppercase; outline:none; background:transparent;">
                  </div>
                </div>

                <div style="display:flex; align-items:center; gap:7px; flex-wrap:wrap;">
                  ${BRAND_COLOR_PRESETS.map(p => `
                    <button type="button" class="color-preset-pill ${resolveColorToHex(brandColor).toLowerCase() === resolveColorToHex(p.color).toLowerCase() ? 'active' : ''}" style="background:${p.color};" title="${p.name} — ${p.desc}" onclick="${isStaff ? '' : `ScreenS07.setBrandColor('${p.color}')`}" ${isStaff ? 'disabled' : ''} aria-label="${p.name}">
                      ${resolveColorToHex(brandColor).toLowerCase() === resolveColorToHex(p.color).toLowerCase() ? `<span style="color:var(--color-inverse-on-surface); display:inline-flex; filter:drop-shadow(0 1px 1px color-mix(in srgb, var(--color-inverse-surface) 50%, transparent));">${Components.icon('check', 13)}</span>` : ''}
                    </button>
                  `).join('')}
                </div>
              </div>

              <!-- Contextual Readability Footer Strip -->
              <div id="brand-contrast-helper">
                ${renderContrastHelper(contrastInfo)}
              </div>
            </div>

            <!-- Mobile Preview Trigger Card (Visible on mobile <768px only) -->
            <div class="s07-mobile-preview-trigger-card" style="display:none; flex-direction:column; gap:10px; padding:14px; background:var(--color-surface-container-low); border:1px solid var(--color-outline-variant); border-radius:10px;">
              <div style="display:flex; justify-content:space-between; align-items:center;">
                <div style="font-weight:700; font-size:13px; color:var(--color-on-surface);">
                  <span>${I18n.t('s07_mobile_preview_card_title')}</span>
                </div>
                <span class="badge badge--neutral" style="font-size:10.5px;">${I18n.t('s07_mobile_preview_interactive')}</span>
              </div>
              <p style="font-size:11.5px; color:var(--color-on-surface-variant); margin:0; line-height:1.55;">
                ${I18n.t('s07_mobile_preview_card_desc')}
              </p>
              <button type="button" class="btn btn-secondary btn-sm" onclick="ScreenS07.openMobilePreviewModal()" style="width:100%; height:38px; font-size:13px; font-weight:600; border-radius:var(--radius-md); display:inline-flex; align-items:center; justify-content:center; gap:6px;">
                ${Components.icon('eye', 14)} ${I18n.t('s07_open_mobile_sheet')}
              </button>
            </div>

          </div>

          <!-- Right Column: Interactive Smartphone Viewport Simulator (Desktop/Tablet only) -->
          <div class="s07-simulator-desktop-container" style="background:var(--color-surface); border:1px solid var(--color-outline-variant); border-radius:var(--radius-lg); padding:12px; box-shadow:0 2px 8px color-mix(in srgb, var(--color-inverse-surface) 3%, transparent); display:flex; flex-direction:column; align-items:center; gap:10px;">
            <div style="width:100%; display:flex; justify-content:space-between; align-items:center; gap:6px;">
              <div style="font-weight:700; font-size:13px; color:var(--color-on-surface);">
                <span>${I18n.t('s07_mobile_preview_title')}</span>
              </div>
              <div style="display:inline-flex; background:var(--color-surface-dim); padding:2px; border-radius:var(--radius-sm); border:1px solid var(--color-outline-variant); gap:2px;">
                <button type="button" class="btn btn-sm" data-simulator-mode="u05" onclick="ScreenS07.setPreviewMode('u05')" style="height:24px; padding:0 8px; font-size:11px; font-weight:600; border-radius:var(--radius-xs); border:none; background:${mobilePreviewMode === 'u05' ? 'var(--color-surface)' : 'transparent'}; color:${mobilePreviewMode === 'u05' ? 'var(--color-on-surface)' : 'var(--color-on-surface-variant)'}; box-shadow:${mobilePreviewMode === 'u05' ? '0 1px 2px color-mix(in srgb, var(--color-inverse-surface) 10%, transparent)' : 'none'}; cursor:pointer;">
                  ${I18n.t('s07_sim_tab_info')}
                </button>
                <button type="button" class="btn btn-sm" data-simulator-mode="u01" onclick="ScreenS07.setPreviewMode('u01')" style="height:24px; padding:0 8px; font-size:11px; font-weight:600; border-radius:var(--radius-xs); border:none; background:${mobilePreviewMode === 'u01' ? 'var(--color-surface)' : 'transparent'}; color:${mobilePreviewMode === 'u01' ? 'var(--color-on-surface)' : 'var(--color-on-surface-variant)'}; box-shadow:${mobilePreviewMode === 'u01' ? '0 1px 2px color-mix(in srgb, var(--color-inverse-surface) 10%, transparent)' : 'none'}; cursor:pointer;">
                  ${I18n.t('s07_sim_tab_booking')}
                </button>
              </div>
            </div>

            <!-- Phone Frame (Streamlined & Compact) -->
            <div style="width:100%; max-width:290px; border:6px solid var(--color-on-surface); border-radius:var(--radius-2xl); overflow:hidden; background:var(--color-surface-container-low); box-shadow:0 6px 18px color-mix(in srgb, var(--color-inverse-surface) 12%, transparent); display:flex; flex-direction:column; position:relative; min-height:420px;">
              <!-- Dynamic Island -->
              <div style="width:100%; height:18px; background:var(--color-on-surface); display:flex; justify-content:center; align-items:center; z-index:20;">
                <div style="width:50px; height:6px; background:var(--color-inverse-surface); border-radius:20px;"></div>
              </div>

              <!-- Interactive Simulator Viewport -->
              <div id="mobile-simulator-viewport" style="flex:1; display:flex; flex-direction:column; background:var(--color-surface); overflow-y:auto; max-height:410px;">
                ${renderMobileSimulatorContent()}
              </div>
            </div>
            <div style="font-size:10.5px; color:var(--color-on-surface-variant); text-align:center;">
              ${I18n.t('s07_sim_live_caption')}
            </div>
          </div>
        </div>
      </div>
    `;

    const renderSaveActionBar = () => `
      <div class="s07-save-action-bar" style="display:flex; justify-content:flex-end; align-items:center; gap:12px; margin-top:28px; padding-top:16px; border-top:1px solid var(--color-outline-variant); flex-wrap:wrap;">
        <button type="button" class="btn btn-outline" onclick="Router.navigate('/shop/dashboard')">${I18n.t('cancel')}</button>
        <button type="button" class="btn btn-primary" ${isStaff ? 'disabled' : ''} onclick="ScreenS07.saveAllSettings()">
          <span style="display:inline-flex;align-items:center;gap:6px;">${Components.icon('check', 16)} ${I18n.t('save_changes')}</span>
        </button>
      </div>
    `;

    const segmentedControlHtml = `
      <div class="s04-step-pills-wrap">
        <div class="s05-segmented-bar" style="margin-bottom:0;" role="tablist" aria-label="${I18n.t('s07_nav_aria')}">
          <button type="button"
                  class="s05-tab-btn ${currentTab === 'profile' ? 'active' : ''}"
                  data-tab="profile"
                  role="tab"
                  aria-selected="${currentTab === 'profile'}"
                  onclick="ScreenS07.setTab('profile')">
            <span class="s05-tab-label s05-tab-label--full">${I18n.t('s07_tab_profile_full')}</span>
            <span class="s05-tab-label s05-tab-label--short">${I18n.t('s07_tab_profile_short')}</span>
          </button>

          <button type="button"
                  class="s05-tab-btn ${currentTab === 'location' ? 'active' : ''}"
                  data-tab="location"
                  role="tab"
                  aria-selected="${currentTab === 'location'}"
                  onclick="ScreenS07.setTab('location')">
            <span class="s05-tab-label s05-tab-label--full">${I18n.t('s07_tab_location_full')}</span>
            <span class="s05-tab-label s05-tab-label--short">${I18n.t('s07_tab_location_short')}</span>
          </button>

          <button type="button"
                  class="s05-tab-btn ${currentTab === 'menus' ? 'active' : ''}"
                  data-tab="menus"
                  role="tab"
                  aria-selected="${currentTab === 'menus'}"
                  onclick="ScreenS07.setTab('menus')">
            <span class="s05-tab-label s05-tab-label--full">${I18n.t('s07_tab_menus_full')}</span>
            <span class="s05-tab-label s05-tab-label--short">${I18n.t('s07_tab_menus_short')}</span>
          </button>

          <button type="button"
                  class="s05-tab-btn ${currentTab === 'brand' ? 'active' : ''}"
                  data-tab="brand"
                  role="tab"
                  aria-selected="${currentTab === 'brand'}"
                  onclick="ScreenS07.setTab('brand')">
            <span class="s05-tab-label s05-tab-label--full">${I18n.t('s07_tab_brand_full')}</span>
            <span class="s05-tab-label s05-tab-label--short">${I18n.t('s07_tab_brand_short')}</span>
          </button>
        </div>
      </div>
    `;

    const content = `
      ${Components.pageHeader(I18n.t('s07_page_heading'))}

      ${warningBanner}

      <div class="s07-screen-container" style="width:100%; box-sizing:border-box;">
        ${segmentedControlHtml}

        <!-- Tab 1 Panel: Store Profile & Rules -->
        <div id="s05-panel-profile" class="s05-tab-panel" style="display:${currentTab === 'profile' ? 'block' : 'none'};">
          <div class="s07-profile-rules-grid">
            ${section1BasicInfo}
            ${section4BookingOperations}
          </div>
          ${renderSaveActionBar()}
        </div>

        <!-- Tab 2 Panel: Location & Contact -->
        <div id="s05-panel-location" class="s05-tab-panel" style="display:${currentTab === 'location' ? 'block' : 'none'};">
          <div style="display:flex; flex-direction:column; gap:32px;">
            ${section2ContactLocation}
            ${renderSaveActionBar()}
          </div>
        </div>

        <!-- Tab 3 Panel: Menus & Media -->
        <div id="s05-panel-menus" class="s05-tab-panel" style="display:${currentTab === 'menus' ? 'block' : 'none'};">
          <div style="display:flex; flex-direction:column; gap:32px;">
            ${section3MediaMenus}
            ${renderSaveActionBar()}
          </div>
        </div>

        <!-- Tab 4 Panel: Brand & Appearance -->
        <div id="s05-panel-brand" class="s05-tab-panel" style="display:${currentTab === 'brand' ? 'block' : 'none'};">
          <div style="display:flex; flex-direction:column; gap:32px;">
            ${section5BrandSettings}
            ${renderSaveActionBar()}
          </div>
        </div>
      </div>

    `;

    App.renderAdminPage('shop', I18n.t('s07_page_title'), content);

    if (photoMenuOpen) {
      setTimeout(() => {
        const handleOutsideClick = (e) => {
          if (!e.target.closest('#photo-menu-dropdown') && !e.target.closest('#photo-menu-btn')) {
            photoMenuOpen = false;
            document.removeEventListener('click', handleOutsideClick);
            render();
          }
        };
        document.addEventListener('click', handleOutsideClick);
      }, 50);
    }
  }

  function setTab(tabId) {
    if (tabId === 'contact') tabId = 'location';
    if (!['profile', 'location', 'menus', 'brand'].includes(tabId)) return;
    currentTab = tabId;

    try {
      const hash = `#/shop/shop-info?tab=${tabId}`;
      if (window.location.hash !== hash) {
        window.history.replaceState(null, '', hash);
      }
      if (typeof Router !== 'undefined' && typeof Router.getParams === 'function') {
        const p = Router.getParams();
        if (p) p.tab = tabId;
      }
    } catch (e) {
      console.warn('Could not update history state:', e);
    }

    const buttons = document.querySelectorAll('.s05-tab-btn');
    buttons.forEach(btn => {
      const isMatch = btn.getAttribute('data-tab') === tabId;
      btn.classList.toggle('active', isMatch);
      btn.setAttribute('aria-selected', isMatch ? 'true' : 'false');
    });

    const panels = document.querySelectorAll('.s05-tab-panel');
    panels.forEach(p => {
      p.style.display = (p.id === `s05-panel-${tabId}`) ? 'block' : 'none';
    });

    if (typeof StateDock !== 'undefined') {
      StateDock.refresh();
    }
  }

  function openCuisineModal() {
    tempSelectedCuisines = [...selectedCuisines];
    tempPrimaryCuisine = primaryCuisine;
    cuisineSearchQuery = '';

    const existing = document.getElementById('cuisine-genres-modal');
    if (existing) existing.remove();

    const modalHtml = `
      <div class="modal-backdrop" id="cuisine-genres-modal" onclick="if(event.target===this)this.remove()" style="position:fixed; inset:0; background:color-mix(in srgb, var(--color-inverse-surface) 50%, transparent); display:flex; align-items:center; justify-content:center; z-index:var(--z-modal-backdrop, 10000) !important; padding:16px;">
        <div class="modal modal--sm animate-scale-in" onclick="event.stopPropagation()" style="max-width:440px; width:100%; border-radius:var(--radius-lg); overflow:hidden; display:flex; flex-direction:column; max-height:85vh; box-shadow:0 20px 25px -5px color-mix(in srgb, var(--color-inverse-surface) 15%, transparent), 0 8px 10px -6px color-mix(in srgb, var(--color-inverse-surface) 10%, transparent); background:var(--color-surface);">
          <!-- Header -->
          <div class="modal__header" style="padding:16px 20px; border-bottom:1px solid var(--color-outline-variant); display:flex; justify-content:space-between; align-items:center; background:var(--color-surface); flex-shrink:0;">
            <h3 class="modal__title" style="margin:0; font-size:15px; font-weight:700; color:var(--color-on-surface);">${I18n.t('s07_cuisine_modal_title')}</h3>
            <button class="modal__close" onclick="document.getElementById('cuisine-genres-modal').remove()" style="background:transparent; border:none; color:var(--color-on-surface-variant); cursor:pointer; display:inline-flex; align-items:center; padding:4px; font-size:20px; line-height:1;">&times;</button>
          </div>

          <!-- Body -->
          <div class="modal__body" style="padding:16px 20px; background:var(--color-surface); overflow-y:auto; flex:1; display:flex; flex-direction:column; gap:12px;">
            <!-- Search -->
            <div style="position:relative;">
              <input type="text" id="cuisine-modal-search" placeholder="${I18n.t('s07_cuisine_search_placeholder')}" value="${cuisineSearchQuery}" oninput="ScreenS07.filterCuisineModal(this.value)"
                     style="width:100%; height:38px; border:1px solid var(--color-surface-container-highest); border-radius:var(--radius-md); padding:0 12px; font-size:13px; box-sizing:border-box; outline:none; transition:border-color 0.2s;"
                     onfocus="this.style.borderColor='var(--color-primary)'" onblur="this.style.borderColor='var(--color-surface-container-highest)'">
            </div>

            <!-- List -->
            <div id="cuisine-modal-list" style="display:flex; flex-direction:column; gap:2px; max-height:360px; overflow-y:auto; padding-right:2px;">
              ${renderCuisineModalItems()}
            </div>
          </div>

          <!-- Footer (1 row layout) -->
          <div class="modal__footer" style="padding:14px 18px max(16px, env(safe-area-inset-bottom, 16px)) 18px; border-top:1px solid var(--color-outline-variant); display:flex; flex-direction:row; flex-wrap:nowrap; justify-content:stretch; gap:10px; background:var(--color-surface-container-low); flex-shrink:0; box-sizing:border-box; width:100%;">
            <button type="button" class="btn btn-secondary btn-sm" onclick="document.getElementById('cuisine-genres-modal').remove()" style="flex:1 1 0; min-width:0; font-size:13px; height:40px; min-height:40px; padding:0 12px; border-radius:var(--radius-md); background:var(--color-surface); border:1px solid var(--color-surface-container-highest); color:var(--color-on-surface-variant); cursor:pointer; font-weight:600; display:inline-flex; align-items:center; justify-content:center; white-space:nowrap;">${I18n.t('cancel')}</button>
            <button type="button" class="btn btn-primary btn-sm" onclick="ScreenS07.applyCuisineModal()" style="flex:1 1 0; min-width:0; font-size:13px; height:40px; min-height:40px; padding:0 12px; border-radius:var(--radius-md); background:var(--color-primary); border:none; color:var(--color-on-primary); font-weight:600; cursor:pointer; display:inline-flex; align-items:center; justify-content:center; white-space:nowrap;">${I18n.t('apply')}</button>
          </div>
        </div>
      </div>
    `;

    const div = document.createElement('div');
    div.innerHTML = modalHtml;
    document.body.appendChild(div.firstElementChild);

    setTimeout(() => {
      const search = document.getElementById('cuisine-modal-search');
      if (search) search.focus();
    }, 50);
  }

  function renderCuisineModalItems() {
    const q = cuisineSearchQuery.toLowerCase().trim();
    const filtered = q ? ALL_CUISINES.filter(c => c.toLowerCase().includes(q)) : ALL_CUISINES;

    if (filtered.length === 0) {
      return `
        <div style="padding:24px 0; text-align:center; color:var(--color-on-surface-variant); font-size:13px;">
          ${I18n.t('s07_cuisine_no_match', { query: cuisineSearchQuery })}
        </div>
      `;
    }

    return filtered.map(c => {
      const isChecked = tempSelectedCuisines.includes(c);
      const isPrimary = tempPrimaryCuisine === c;

      return `
        <div onclick="ScreenS07.toggleTempCuisine('${c}')"
             style="display:flex; align-items:center; justify-content:space-between; padding:8px 10px; border-radius:var(--radius-sm); cursor:pointer; transition:background 0.12s; background:${isChecked ? 'var(--color-bg)' : 'var(--color-surface)'}; user-select:none;"
             onmouseover="this.style.background='var(--color-surface-dim)'"
             onmouseout="this.style.background='${isChecked ? 'var(--color-bg)' : 'var(--color-surface)'}'">

          <div style="display:flex; align-items:center; gap:10px;">
            <div style="width:18px; height:18px; border-radius:var(--radius-xs); border:1.5px solid ${isChecked ? 'var(--color-primary)' : 'var(--color-surface-container-highest)'}; background:${isChecked ? 'var(--color-primary)' : 'var(--color-surface)'}; display:flex; align-items:center; justify-content:center; flex-shrink:0; color:var(--color-on-primary); transition:all 0.15s;">
              ${isChecked ? Components.icon('check', 12) : ''}
            </div>
            <span style="width:26px; height:26px; border-radius:50%; background:var(--color-surface-dim); color:var(--color-primary); display:flex; align-items:center; justify-content:center; flex-shrink:0;">
              ${Components.icon(CUISINE_ICONS[c] || 'utensils', 14)}
            </span>
            <span style="font-size:13.5px; color:var(--color-on-surface); font-weight:${isChecked ? '600' : '400'};">
              ${c}
            </span>
          </div>

          <div onclick="event.stopPropagation();">
            ${isChecked ? (isPrimary ? `
              <span style="color:var(--color-account-status-remanded); font-size:12px; font-weight:700; display:inline-flex; align-items:center; gap:3px;">
                ${Components.icon('star', 12)} ${I18n.t('s07_primary_badge')}
              </span>
            ` : `
              <button type="button" onclick="ScreenS07.setTempPrimaryCuisine('${c}')"
                      style="background:transparent; border:1px solid var(--color-outline-variant); color:var(--color-on-surface-variant); font-size:11px; font-weight:500; padding:2px 8px; border-radius:var(--radius-full); cursor:pointer; transition:all 0.15s;"
                      onmouseover="this.style.borderColor='var(--color-warning)'; this.style.color='var(--color-account-status-remanded)'; this.style.background='var(--color-warning-container)';"
                      onmouseout="this.style.borderColor='var(--color-outline-variant)'; this.style.color='var(--color-on-surface-variant)'; this.style.background='transparent';"
                      title="${I18n.t('s07_set_primary_title')}">
                ${I18n.t('s07_set_primary_btn')}
              </button>
            `) : ''}
          </div>
        </div>
      `;
    }).join('');
  }

  function filterCuisineModal(query) {
    cuisineSearchQuery = query;
    const list = document.getElementById('cuisine-modal-list');
    if (list) {
      list.innerHTML = renderCuisineModalItems();
    }
  }

  function toggleTempCuisine(c) {
    if (tempSelectedCuisines.includes(c)) {
      if (tempSelectedCuisines.length === 1) {
        showToast('error', I18n.t('s07_toast_validation_error'), I18n.t('s07_toast_cuisine_min'));
        return;
      }
      tempSelectedCuisines = tempSelectedCuisines.filter(item => item !== c);
      if (tempPrimaryCuisine === c) {
        tempPrimaryCuisine = tempSelectedCuisines[0] || '';
      }
    } else {
      tempSelectedCuisines.push(c);
      if (!tempPrimaryCuisine) {
        tempPrimaryCuisine = c;
      }
    }

    const list = document.getElementById('cuisine-modal-list');
    if (list) {
      list.innerHTML = renderCuisineModalItems();
    }
  }

  function setTempPrimaryCuisine(c) {
    if (!tempSelectedCuisines.includes(c)) {
      tempSelectedCuisines.push(c);
    }
    tempPrimaryCuisine = c;
    const list = document.getElementById('cuisine-modal-list');
    if (list) {
      list.innerHTML = renderCuisineModalItems();
    }
  }

  function applyCuisineModal() {
    if (tempSelectedCuisines.length === 0) {
      showToast('error', I18n.t('s07_toast_validation_error'), I18n.t('s07_toast_cuisine_min'));
      return;
    }
    selectedCuisines = [...tempSelectedCuisines];
    if (!selectedCuisines.includes(tempPrimaryCuisine)) {
      primaryCuisine = selectedCuisines[0];
    } else {
      primaryCuisine = tempPrimaryCuisine;
    }
    const modal = document.getElementById('cuisine-genres-modal');
    if (modal) modal.remove();
    render();
    showToast('success', I18n.t('s07_toast_cuisine_updated'), I18n.t('s07_toast_cuisine_updated_desc', { count: selectedCuisines.length, primary: primaryCuisine }));
  }

  function openFacilitiesModal() {
    tempSelectedFacilities = [...selectedFacilities];
    facilitySearchQuery = '';

    const existing = document.getElementById('facilities-modal');
    if (existing) existing.remove();

    const modalHtml = `
      <div class="modal-backdrop" id="facilities-modal" onclick="if(event.target===this)this.remove()" style="position:fixed; inset:0; background:color-mix(in srgb, var(--color-inverse-surface) 50%, transparent); display:flex; align-items:center; justify-content:center; z-index:var(--z-modal-backdrop, 10000) !important; padding:16px;">
        <div class="modal modal--sm animate-scale-in" onclick="event.stopPropagation()" style="max-width:440px; width:100%; border-radius:var(--radius-lg); overflow:hidden; display:flex; flex-direction:column; max-height:85vh; box-shadow:0 20px 25px -5px color-mix(in srgb, var(--color-inverse-surface) 15%, transparent), 0 8px 10px -6px color-mix(in srgb, var(--color-inverse-surface) 10%, transparent); background:var(--color-surface);">
          <!-- Header -->
          <div class="modal__header" style="padding:16px 20px; border-bottom:1px solid var(--color-outline-variant); display:flex; justify-content:space-between; align-items:center; background:var(--color-surface); flex-shrink:0;">
            <h3 class="modal__title" style="margin:0; font-size:15px; font-weight:700; color:var(--color-on-surface);">${I18n.t('s07_facilities_modal_title')}</h3>
            <button class="modal__close" onclick="document.getElementById('facilities-modal').remove()" style="background:transparent; border:none; color:var(--color-on-surface-variant); cursor:pointer; display:inline-flex; align-items:center; padding:4px; font-size:20px; line-height:1;">&times;</button>
          </div>

          <!-- Body -->
          <div class="modal__body" style="padding:16px 20px; background:var(--color-surface); overflow-y:auto; flex:1; display:flex; flex-direction:column; gap:12px;">
            <!-- Search -->
            <div style="position:relative;">
              <input type="text" id="facility-modal-search" placeholder="${I18n.t('s07_facilities_search_placeholder')}" value="${facilitySearchQuery}" oninput="ScreenS07.filterFacilitiesModal(this.value)"
                     style="width:100%; height:38px; border:1px solid var(--color-surface-container-highest); border-radius:var(--radius-md); padding:0 12px; font-size:13px; box-sizing:border-box; outline:none; transition:border-color 0.2s;"
                     onfocus="this.style.borderColor='var(--color-primary)'" onblur="this.style.borderColor='var(--color-surface-container-highest)'">
            </div>

            <!-- List -->
            <div id="facility-modal-list" style="display:flex; flex-direction:column; gap:2px; max-height:360px; overflow-y:auto; padding-right:2px;">
              ${renderFacilitiesModalItems()}
            </div>
          </div>

          <!-- Footer (1 row layout) -->
          <div class="modal__footer" style="padding:14px 18px max(16px, env(safe-area-inset-bottom, 16px)) 18px; border-top:1px solid var(--color-outline-variant); display:flex; flex-direction:row; flex-wrap:nowrap; justify-content:stretch; gap:10px; background:var(--color-surface-container-low); flex-shrink:0; box-sizing:border-box; width:100%;">
            <button type="button" class="btn btn-secondary btn-sm" onclick="document.getElementById('facilities-modal').remove()" style="flex:1 1 0; min-width:0; font-size:13px; height:40px; min-height:40px; padding:0 12px; border-radius:var(--radius-md); background:var(--color-surface); border:1px solid var(--color-surface-container-highest); color:var(--color-on-surface-variant); cursor:pointer; font-weight:600; display:inline-flex; align-items:center; justify-content:center; white-space:nowrap;">${I18n.t('cancel')}</button>
            <button type="button" class="btn btn-primary btn-sm" onclick="ScreenS07.applyFacilitiesModal()" style="flex:1 1 0; min-width:0; font-size:13px; height:40px; min-height:40px; padding:0 12px; border-radius:var(--radius-md); background:var(--color-primary); border:none; color:var(--color-on-primary); font-weight:600; cursor:pointer; display:inline-flex; align-items:center; justify-content:center; white-space:nowrap;">${I18n.t('apply')}</button>
          </div>
        </div>
      </div>
    `;

    const div = document.createElement('div');
    div.innerHTML = modalHtml;
    document.body.appendChild(div.firstElementChild);

    setTimeout(() => {
      const search = document.getElementById('facility-modal-search');
      if (search) search.focus();
    }, 50);
  }

  function renderFacilitiesModalItems() {
    const q = facilitySearchQuery.toLowerCase().trim();
    const filtered = q ? ALL_FACILITIES.filter(f => f.toLowerCase().includes(q)) : ALL_FACILITIES;

    if (filtered.length === 0) {
      return `
        <div style="padding:24px 0; text-align:center; color:var(--color-on-surface-variant); font-size:13px;">
          ${I18n.t('s07_facilities_no_match', { query: facilitySearchQuery })}
        </div>
      `;
    }

    return filtered.map(f => {
      const isChecked = tempSelectedFacilities.includes(f);

      return `
        <div onclick="ScreenS07.toggleTempFacility('${f}')"
             style="display:flex; align-items:center; justify-content:space-between; padding:8px 10px; border-radius:var(--radius-sm); cursor:pointer; transition:background 0.12s; background:${isChecked ? 'var(--color-bg)' : 'var(--color-surface)'}; user-select:none;"
             onmouseover="this.style.background='var(--color-surface-dim)'"
             onmouseout="this.style.background='${isChecked ? 'var(--color-bg)' : 'var(--color-surface)'}'">

          <div style="display:flex; align-items:center; gap:10px;">
            <div style="width:18px; height:18px; border-radius:var(--radius-xs); border:1.5px solid ${isChecked ? 'var(--color-primary)' : 'var(--color-surface-container-highest)'}; background:${isChecked ? 'var(--color-primary)' : 'var(--color-surface)'}; display:flex; align-items:center; justify-content:center; flex-shrink:0; color:var(--color-on-primary); transition:all 0.15s;">
              ${isChecked ? Components.icon('check', 12) : ''}
            </div>
            <span style="width:26px; height:26px; border-radius:50%; background:var(--color-surface-dim); color:var(--color-primary); display:flex; align-items:center; justify-content:center; flex-shrink:0;">
              ${Components.icon(FACILITY_ICONS[f] || 'check', 14)}
            </span>
            <span style="font-size:13.5px; color:var(--color-on-surface); font-weight:${isChecked ? '600' : '400'};">
              ${f}
            </span>
          </div>
        </div>
      `;
    }).join('');
  }

  function filterFacilitiesModal(query) {
    facilitySearchQuery = query;
    const list = document.getElementById('facility-modal-list');
    if (list) {
      list.innerHTML = renderFacilitiesModalItems();
    }
  }

  function toggleTempFacility(f) {
    if (tempSelectedFacilities.includes(f)) {
      tempSelectedFacilities = tempSelectedFacilities.filter(item => item !== f);
    } else {
      tempSelectedFacilities.push(f);
    }

    const list = document.getElementById('facility-modal-list');
    if (list) {
      list.innerHTML = renderFacilitiesModalItems();
    }
  }

  function applyFacilitiesModal() {
    selectedFacilities = [...tempSelectedFacilities];
    const modal = document.getElementById('facilities-modal');
    if (modal) modal.remove();
    render();
    showToast('success', I18n.t('s07_toast_facilities_updated'), I18n.t('s07_toast_facilities_updated_desc', { count: selectedFacilities.length }));
  }

  function toggleCuisine(c) {
    if (selectedCuisines.includes(c)) {
      if (selectedCuisines.length === 1) {
        showToast('error', I18n.t('s07_toast_validation_error'), I18n.t('s07_toast_cuisine_min'));
        return;
      }
      selectedCuisines = selectedCuisines.filter(item => item !== c);
      if (primaryCuisine === c) {
        primaryCuisine = selectedCuisines[0];
      }
    } else {
      selectedCuisines.push(c);
    }
    render();
  }

  function setPrimaryCuisine(c) {
    primaryCuisine = c;
    render();
  }

  function toggleFacility(f) {
    if (selectedFacilities.includes(f)) {
      selectedFacilities = selectedFacilities.filter(item => item !== f);
    } else {
      selectedFacilities.push(f);
    }
    render();
  }

  function toggleMoreCuisines() {
    showMoreCuisines = !showMoreCuisines;
    render();
  }

  function toggleMoreFacilities() {
    showMoreFacilities = !showMoreFacilities;
    render();
  }

  function updatePhoneType(idx, type) {
    if (phoneList[idx]) {
      phoneList[idx].phone_type = type;
      if (type === 'admin_contact') {
        phoneList[idx].is_public = false;
      }
      render();
    }
  }

  function updatePhoneLabel(idx, label) {
    if (phoneList[idx]) {
      phoneList[idx].label = label.trim();
    }
  }

  function updatePhonePublic(idx, isPublic) {
    if (phoneList[idx]) {
      phoneList[idx].is_public = isPublic;
      render();
    }
  }

  function deletePhone(idx) {
    if (phoneList.length <= 1) {
      showToast('warning', I18n.t('s07_toast_min_required'), I18n.t('s07_toast_min_phone'));
      return;
    }
    const removed = phoneList.splice(idx, 1);
    if (phoneList.length <= 1) {
      isPhoneListExpanded = false;
    }
    showToast('info', I18n.t('s07_toast_phone_removed'), I18n.t('s07_toast_phone_removed_desc', { num: removed[0]?.number || '' }));
    render();
  }

  function togglePhoneListExpand() {
    isPhoneListExpanded = !isPhoneListExpanded;
    render();
  }

  const YANGON_TOWNSHIPS = [
    { nameKey: 's07_area_bahan', lat: 16.8194, lng: 96.1561, key: 'Bahan' },
    { nameKey: 's07_area_downtown', lat: 16.7745, lng: 96.1585, key: 'Downtown' },
    { nameKey: 's07_area_sanchaung', lat: 16.8052, lng: 96.1362, key: 'Sanchaung' },
    { nameKey: 's07_area_kamayut', lat: 16.8290, lng: 96.1301, key: 'Kamayut' },
    { nameKey: 's07_area_yankin', lat: 16.8378, lng: 96.1685, key: 'Yankin' },
    { nameKey: 's07_area_hlaing', lat: 16.8488, lng: 96.1264, key: 'Hlaing' },
    { nameKey: 's07_area_mayangone', lat: 16.8722, lng: 96.1472, key: 'Mayangone' }
  ];

  function openMapPinModal() {
    const curLat = parseFloat(document.getElementById('shop-lat')?.value) || 16.8194;
    const curLng = parseFloat(document.getElementById('shop-lng')?.value) || 96.1561;

    const modalHtml = `
      <div class="modal-backdrop" id="map-pin-modal" style="z-index:var(--z-modal-backdrop, 10000) !important;" onclick="if(event.target===this)this.remove()">
        <div class="modal modal--md animate-scale-in" onclick="event.stopPropagation()" style="max-width:540px; border-radius:var(--radius-xl); overflow:hidden; box-shadow:0 20px 25px -5px color-mix(in srgb, var(--color-inverse-surface) 10%, transparent), 0 10px 10px -5px color-mix(in srgb, var(--color-inverse-surface) 4%, transparent);">
          <div class="modal__header" style="padding:16px 22px; border-bottom:1px solid var(--color-outline-variant); display:flex; justify-content:space-between; align-items:center; background:var(--color-surface);">
            <div style="display:flex; align-items:center; gap:8px;">
              <span style="color:var(--color-primary); display:inline-flex; align-items:center;">${Components.icon('mapPin', 20)}</span>
              <h3 class="modal__title" style="margin:0; font-size:16px; font-weight:700; color:var(--color-on-surface);">${I18n.t('s07_map_modal_title')}</h3>
            </div>
            <button class="modal__close" onclick="document.getElementById('map-pin-modal').remove()" style="background:transparent; border:none; color:var(--color-on-surface-variant); cursor:pointer; display:inline-flex; align-items:center;">${Components.icon('x', 18)}</button>
          </div>
          <div class="modal__body flex flex-col gap-4" style="padding:22px; background:var(--color-surface);">
            <div style="font-size:12.5px; color:var(--color-on-surface-variant); line-height:1.55;">
              ${I18n.t('s07_map_modal_desc')}
            </div>

            <!-- Quick Presets -->
            <div>
              <label style="font-size:12px; font-weight:700; color:var(--color-on-surface); display:block; margin-bottom:8px;">${I18n.t('s07_map_presets_label')}</label>
              <div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(150px, 1fr)); gap:8px;">
                ${YANGON_TOWNSHIPS.map(t => `
                  <button type="button" class="btn btn-secondary btn-sm" onclick="ScreenS07.selectTownshipPreset(${t.lat}, ${t.lng}, '${t.key}')" style="text-align:left; padding:8px 10px; font-size:11.5px; border-radius:var(--radius-md); border:1px solid var(--color-surface-container-highest); background:var(--color-surface); color:var(--color-on-surface); display:flex; flex-direction:column; gap:2px; transition:border-color 0.2s, background 0.2s;" onmouseover="this.style.borderColor='var(--color-primary)';this.style.background='var(--color-surface-container-low)';" onmouseout="this.style.borderColor='var(--color-surface-container-highest)';this.style.background='var(--color-surface)';">
                    <strong style="font-size:12px; color:var(--color-primary);">${I18n.t(t.nameKey)}</strong>
                    <span style="font-size:10px; color:var(--color-on-surface-variant);">${t.lat}, ${t.lng}</span>
                  </button>
                `).join('')}
              </div>
            </div>

            <!-- Simulated Map Visual -->
            <div style="position:relative; height:180px; background:linear-gradient(135deg, var(--color-primary-container) 0%, var(--color-success-container) 100%); border-radius:var(--radius-lg); border:1px solid var(--color-surface-container-highest); overflow:hidden; display:flex; align-items:center; justify-content:center;">
              <!-- Map grid decorative lines -->
              <div style="position:absolute; inset:0; opacity:0.12; background-image:linear-gradient(var(--color-primary) 1px, transparent 1px), linear-gradient(90deg, var(--color-primary) 1px, transparent 1px); background-size:24px 24px;"></div>

              <!-- Inya Lake stylized shape -->
              <div style="position:absolute; top:25px; left:50px; width:110px; height:65px; border-radius:40% 60% 70% 30% / 40% 50% 60% 50%; background:var(--color-primary-fixed-dim); opacity:0.6;"></div>
              <div style="position:absolute; bottom:20px; right:40px; width:130px; height:45px; border-radius:60% 40% 50% 50%; background:var(--color-primary-fixed-dim); opacity:0.5;"></div>

              <!-- Pin Marker -->
              <div style="position:relative; z-index:2; display:flex; flex-direction:column; align-items:center;">
                <div style="background:var(--color-primary); color:var(--color-on-primary); border-radius:50%; width:38px; height:38px; display:flex; align-items:center; justify-content:center; box-shadow:0 4px 12px color-mix(in srgb, var(--color-inverse-surface) 35%, transparent); border:2px solid var(--color-surface);">
                  ${Components.icon('mapPin', 20)}
                </div>
                <div style="background:color-mix(in srgb, var(--color-on-surface) 90%, transparent); color:var(--color-inverse-on-surface); font-size:11px; font-weight:600; padding:3px 10px; border-radius:var(--radius-lg); margin-top:6px; white-space:nowrap; box-shadow:0 2px 6px color-mix(in srgb, var(--color-inverse-surface) 15%, transparent);" id="map-pin-badge">
                  ${I18n.t('s07_map_badge', { lat: curLat.toFixed(4), lng: curLng.toFixed(4) })}
                </div>
              </div>
            </div>

            <!-- Coordinate inputs -->
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:14px;">
              <div>
                <label style="font-size:12px; font-weight:600; color:var(--color-on-surface); display:block; margin-bottom:4px;">${I18n.t('s07_lat_label')}</label>
                <input type="number" id="modal-lat" value="${curLat}" step="0.0001" class="form-input" style="height:40px; font-size:13px; border-radius:var(--radius-md); border:1px solid var(--color-surface-container-highest); width:100%; padding:6px 12px;" oninput="ScreenS07.updateModalPinBadge()">
              </div>
              <div>
                <label style="font-size:12px; font-weight:600; color:var(--color-on-surface); display:block; margin-bottom:4px;">${I18n.t('s07_lng_label')}</label>
                <input type="number" id="modal-lng" value="${curLng}" step="0.0001" class="form-input" style="height:40px; font-size:13px; border-radius:var(--radius-md); border:1px solid var(--color-surface-container-highest); width:100%; padding:6px 12px;" oninput="ScreenS07.updateModalPinBadge()">
              </div>
            </div>
          </div>
          <div class="modal__footer" style="padding:14px 18px max(16px, env(safe-area-inset-bottom, 16px)) 18px; border-top:1px solid var(--color-outline-variant); display:flex; flex-direction:row; flex-wrap:nowrap; justify-content:stretch; align-items:center; gap:10px; background:var(--color-surface-container-low); box-sizing:border-box; width:100%;">
            <button type="button" class="btn btn-outline" onclick="document.getElementById('map-pin-modal').remove()" style="flex:1 1 0; min-width:0; min-height:44px; white-space:nowrap;">${I18n.t('cancel')}</button>
            <button type="button" class="btn btn-primary" onclick="ScreenS07.applyModalCoordinates()" style="flex:1 1 0; min-width:0; min-height:44px; white-space:nowrap;">${I18n.t('s07_map_apply_coords')}</button>
          </div>
        </div>
      </div>
    `;
    const div = document.createElement('div');
    div.innerHTML = modalHtml;
    document.body.appendChild(div.firstElementChild);
  }

  function selectTownshipPreset(lat, lng, areaKey) {
    const latInput = document.getElementById('modal-lat');
    const lngInput = document.getElementById('modal-lng');
    if (latInput) latInput.value = lat;
    if (lngInput) lngInput.value = lng;
    updateModalPinBadge();

    const areaSelect = document.getElementById('shop-area');
    if (areaSelect) {
      // customSelect stores value in a hidden input with this id
      Components.selectCustomOption('shop-area', areaKey, null, null);
    }
  }

  function updateModalPinBadge() {
    const lat = parseFloat(document.getElementById('modal-lat')?.value) || 0;
    const lng = parseFloat(document.getElementById('modal-lng')?.value) || 0;
    const badge = document.getElementById('map-pin-badge');
    if (badge) {
      badge.textContent = I18n.t('s07_map_badge', { lat: lat.toFixed(4), lng: lng.toFixed(4) });
    }
  }

  function applyModalCoordinates() {
    const lat = document.getElementById('modal-lat')?.value;
    const lng = document.getElementById('modal-lng')?.value;
    if (lat && document.getElementById('shop-lat')) {
      document.getElementById('shop-lat').value = lat;
    }
    if (lng && document.getElementById('shop-lng')) {
      document.getElementById('shop-lng').value = lng;
    }
    showToast('success', I18n.t('s07_toast_coords_applied'), I18n.t('s07_toast_coords_applied_desc', { lat, lng }));
    document.getElementById('map-pin-modal')?.remove();
  }

  function addPhoneModal() {
    if (phoneList.length >= 5) {
      showToast('warning', I18n.t('s07_toast_limit_reached'), I18n.t('s07_toast_phone_limit'));
      return;
    }
    const modalHtml = `
      <div class="modal-backdrop" id="add-phone-modal" style="z-index:var(--z-modal-backdrop, 10000) !important;" onclick="if(event.target===this)this.remove()">
        <div class="modal modal--sm animate-scale-in" onclick="event.stopPropagation()" style="max-width:440px; border-radius:14px; overflow:hidden;">
          <div class="modal__header" style="padding:16px 20px; border-bottom:1px solid var(--color-outline-variant); display:flex; justify-content:space-between; align-items:center; background:var(--color-surface);">
            <h3 class="modal__title" style="margin:0; font-size:15px; font-weight:700; color:var(--color-on-surface);">${I18n.t('s07_add_phone_modal_title')}</h3>
            <button class="modal__close" onclick="document.getElementById('add-phone-modal').remove()" style="background:transparent; border:none; color:var(--color-on-surface-variant); cursor:pointer; display:inline-flex; align-items:center;">${Components.icon('x', 18)}</button>
          </div>
          <div class="modal__body flex flex-col gap-4" style="padding:20px; background:var(--color-surface);">
            <div class="form-group mb-0">
              <label class="form-label" style="font-size:12.5px; font-weight:600; color:var(--color-on-surface); margin-bottom:6px; display:block;">${I18n.t('s07_col_phone_number')} <span class="required" style="color:var(--color-error);">*</span></label>
              <div style="display:flex; align-items:center; max-width:230px; width:100%;">
                <span style="display:inline-flex; align-items:center; justify-content:center; height:40px; padding:0 12px; background:var(--color-surface-dim); border:1px solid var(--color-surface-container-highest); border-right:none; border-radius:var(--radius-md) 0 0 8px; font-size:13px; font-weight:600; color:var(--color-on-surface-variant); user-select:none; flex-shrink:0;">+95</span>
                <input type="tel" class="form-input" id="new-phone-num" placeholder="9 1234 5678" maxlength="12"
                       oninput="this.value = this.value.replace(/[^0-9 ]/g, '')"
                       style="height:40px; border-radius:0 8px 8px 0; width:100%; font-size:13px; border:1px solid var(--color-surface-container-highest); box-sizing:border-box;">
              </div>
            </div>
            <div class="form-group mb-0">
              <label class="form-label" style="font-size:12.5px; font-weight:600; color:var(--color-on-surface); margin-bottom:4px; display:block;">${I18n.t('s07_usage_type_label')} <span class="required" style="color:var(--color-error);">*</span></label>
              ${Components.customSelect({
                id: 'new-phone-type',
                value: 'representative',
                options: [
                  { value: 'representative', label: I18n.t('s07_phone_type_rep') },
                  { value: 'reservation', label: I18n.t('s07_phone_type_res') },
                  { value: 'viber_whatsapp', label: I18n.t('s07_phone_type_viber') },
                  { value: 'admin_contact', label: I18n.t('s07_phone_type_admin_priv') }
                ],
                style: 'height:40px; font-size:13px;'
              })}
            </div>
            <div class="form-group mb-0">
              <label class="form-label" style="font-size:12.5px; font-weight:600; color:var(--color-on-surface); margin-bottom:4px; display:block;">${I18n.t('s07_label_optional')}</label>
              <input type="text" class="form-input" id="new-phone-label" placeholder="${I18n.t('s07_new_phone_label_placeholder')}" style="height:40px; border-radius:var(--radius-md); width:100%; font-size:13px;">
            </div>
          </div>
          <div class="modal__footer" style="padding:14px 18px max(16px, env(safe-area-inset-bottom, 16px)) 18px; border-top:1px solid var(--color-outline-variant); display:flex; flex-direction:row; flex-wrap:nowrap; justify-content:stretch; align-items:center; gap:10px; background:var(--color-surface-container-low); box-sizing:border-box; width:100%;">
            <button type="button" class="btn btn-ghost" onclick="document.getElementById('add-phone-modal').remove()" style="flex:1 1 0; min-width:0; display:inline-flex; align-items:center; justify-content:center; font-size:13px; font-weight:600; height:42px; min-height:42px; padding:0 12px; border:1px solid var(--color-surface-container-highest); border-radius:var(--radius-md); background:var(--color-surface); color:var(--color-on-surface-variant); cursor:pointer; white-space:nowrap;">
              ${I18n.t('cancel')}
            </button>
            <button type="button" class="btn btn-primary" onclick="ScreenS07.saveNewPhone()" style="flex:1 1 0; min-width:0; display:inline-flex; align-items:center; justify-content:center; background:var(--color-primary); color:var(--color-on-primary); border-radius:var(--radius-md); height:42px; min-height:42px; padding:0 12px; font-size:13px; font-weight:600; border:none; cursor:pointer; box-shadow:0 2px 6px color-mix(in srgb, var(--color-inverse-surface) 20%, transparent); white-space:nowrap;">
              ${I18n.t('create')}
            </button>
          </div>
        </div>
      </div>
    `;
    const div = document.createElement('div');
    div.innerHTML = modalHtml;
    document.body.appendChild(div.firstElementChild);
  }

  function saveNewPhone() {
    const rawNum = document.getElementById('new-phone-num') ? document.getElementById('new-phone-num').value.trim() : '';
    const type = document.getElementById('new-phone-type') ? document.getElementById('new-phone-type').value : 'representative';
    const label = document.getElementById('new-phone-label') ? document.getElementById('new-phone-label').value.trim() : '';

    // Remove any accidental +95 prefix or leading 0 if entered
    const cleaned = rawNum.replace(/^\+95\s*/, '').replace(/^0/, '').trim();
    const digitsOnly = cleaned.replace(/\D/g, '');

    if (!digitsOnly) {
      showToast('error', I18n.t('s07_toast_validation_error'), I18n.t('s07_toast_phone_enter'));
      return;
    }

    if (digitsOnly.length < 7) {
      showToast('error', I18n.t('s07_toast_validation_error'), I18n.t('s07_toast_phone_invalid'));
      return;
    }

    // Ensure it starts with 9 and format into international standard: +95 9 xxxx xxxx
    const standardDigits = digitsOnly.startsWith('9') ? digitsOnly : '9' + digitsOnly;
    const formattedNumber = `+95 ${standardDigits.slice(0, 1)} ${standardDigits.slice(1, 5)} ${standardDigits.slice(5)}`.trim();

    phoneList.push({
      id: Date.now(),
      number: formattedNumber,
      phone_type: type,
      is_public: type !== 'admin_contact',
      label,
      sort_order: phoneList.length + 1
    });

    showToast('success', I18n.t('s07_toast_phone_added'), I18n.t('s07_toast_phone_added_desc'));
    document.getElementById('add-phone-modal').remove();
    isPhoneListExpanded = true;
    render();
  }

  function selectGalleryPhoto(idx) {
    if (idx >= 0 && idx < uploadedPhotos.length) {
      activePhotoIndex = idx;
      photoMenuOpen = false;
      render();
    }
  }

  function prevGalleryPhoto() {
    if (uploadedPhotos.length === 0) return;
    activePhotoIndex = (activePhotoIndex - 1 + uploadedPhotos.length) % uploadedPhotos.length;
    photoMenuOpen = false;
    render();
  }

  function nextGalleryPhoto() {
    if (uploadedPhotos.length === 0) return;
    activePhotoIndex = (activePhotoIndex + 1) % uploadedPhotos.length;
    photoMenuOpen = false;
    render();
  }

  function togglePhotoMenu(e) {
    if (e) e.stopPropagation();
    photoMenuOpen = !photoMenuOpen;
    render();
  }

  function setCoverFromMenu() {
    if (!uploadedPhotos[activePhotoIndex]) return;
    uploadedPhotos.forEach((photo, idx) => {
      photo.is_cover = (idx === activePhotoIndex);
    });
    brandCoverUrl = uploadedPhotos[activePhotoIndex].url;
    rest.cover_image_url = brandCoverUrl;
    const coverEl = document.getElementById("brand-cover-preview");
    if (coverEl) coverEl.src = brandCoverUrl;
    if (typeof updateSimulators === "function") updateSimulators();
    photoMenuOpen = false;
    showToast('info', I18n.t('s07_toast_cover_assigned'), I18n.t('s07_toast_cover_assigned_desc'));
    render();
  }

  function deleteActivePhoto() {
    if (uploadedPhotos.length <= 1) {
      showToast('warning', I18n.t('s07_toast_notice'), I18n.t('s07_toast_min_photo_gallery'));
      return;
    }
    const wasCover = uploadedPhotos[activePhotoIndex]?.is_cover;
    uploadedPhotos.splice(activePhotoIndex, 1);
    if (uploadedPhotos.length > 0) {
      if (wasCover) {
        uploadedPhotos[0].is_cover = true;
        brandCoverUrl = uploadedPhotos[0].url;
        rest.cover_image_url = brandCoverUrl;
        const coverEl = document.getElementById("brand-cover-preview");
        if (coverEl) coverEl.src = brandCoverUrl;
        if (typeof updateSimulators === "function") updateSimulators();
      }
      if (activePhotoIndex >= uploadedPhotos.length) {
        activePhotoIndex = uploadedPhotos.length - 1;
      }
    } else {
      activePhotoIndex = 0;
    }
    photoMenuOpen = false;
    showToast('success', I18n.t('s07_toast_removed'), I18n.t('s07_toast_img_removed_desc'));
    render();
  }

  function updateActivePhotoCaption(val) {
    if (uploadedPhotos[activePhotoIndex]) {
      uploadedPhotos[activePhotoIndex].caption = val;
    }
  }

  function setCoverPhoto(idx) {
    if (!uploadedPhotos[idx]) return;

    // Move selected photo to #1 position
    const [selectedPhoto] = uploadedPhotos.splice(idx, 1);
    uploadedPhotos.unshift(selectedPhoto);

    // Update is_cover and sort_order flags
    uploadedPhotos.forEach((photo, i) => {
      photo.is_cover = (i === 0);
      photo.sort_order = i;
    });

    activePhotoIndex = 0;
    brandCoverUrl = uploadedPhotos[0].url;

    const rest = (typeof MockData !== 'undefined' && MockData.restaurants) ? MockData.restaurants[0] : null;
    if (rest) rest.cover_image_url = brandCoverUrl;

    const coverEl = document.getElementById("brand-cover-preview");
    if (coverEl) coverEl.src = brandCoverUrl;

    if (typeof updateSimulators === "function") updateSimulators();
    photoMenuOpen = false;

    showToast('success', I18n.t('s07_toast_cover_assigned'), I18n.t('s07_toast_cover_moved_desc'));
    render();

    // Auto-scroll the gallery to the beginning smoothly
    setTimeout(() => {
      const gridEl = document.querySelector('.s07-gallery-grid');
      if (gridEl) gridEl.scrollTo({ left: 0, behavior: 'smooth' });
    }, 50);
  }

  function confirmDeletePhoto(idx) {
    if (uploadedPhotos.length <= 1) {
      showToast('warning', I18n.t('s07_toast_notice'), I18n.t('s07_toast_min_photo_gallery'));
      return;
    }
    const targetPhoto = uploadedPhotos[idx];
    if (!targetPhoto) return;

    const existing = document.getElementById('s07-delete-photo-modal');
    if (existing) existing.remove();

    const isCover = targetPhoto.is_cover;
    const modalHtml = `
      <div class="modal-backdrop" id="s07-delete-photo-modal" onclick="if(event.target===this)this.remove()" style="position:fixed; inset:0; background:color-mix(in srgb, var(--color-inverse-surface) 50%, transparent); display:flex; align-items:center; justify-content:center; z-index:var(--z-modal-backdrop, 10000) !important; padding:16px;">
        <div class="modal" role="dialog" aria-modal="true" style="width:100%; max-width:420px; background:var(--color-surface); border-radius:var(--radius-xl); overflow:hidden; box-shadow:0 20px 40px color-mix(in srgb, var(--color-inverse-surface) 20%, transparent); animation:modalSlideIn 0.2s ease;">
          <div style="padding:20px 24px; border-bottom:1px solid var(--color-surface-dim); display:flex; align-items:center; justify-content:space-between;">
            <div style="display:flex; align-items:center; gap:10px;">
              <div style="width:36px; height:36px; border-radius:var(--radius-md); background:var(--color-error-container); color:var(--color-error); display:flex; align-items:center; justify-content:center;">
                ${Components.icon('trash', 18)}
              </div>
              <h3 style="margin:0; font-size:16px; font-weight:700; color:var(--color-on-surface);">${I18n.t('s07_del_photo_modal_title')}</h3>
            </div>
            <button type="button" onclick="document.getElementById('s07-delete-photo-modal').remove()" style="background:transparent; border:none; color:var(--color-on-surface-variant); cursor:pointer; padding:4px; display:inline-flex;">
              ${Components.icon('x', 18)}
            </button>
          </div>
          <div style="padding:20px 24px;">
            <p style="margin:0; font-size:14px; color:var(--color-on-surface-variant); line-height:1.55;">
              ${I18n.t('s07_del_photo_modal_msg')}
            </p>
          </div>
          <div style="padding:14px 24px 20px 24px; border-top:1px solid var(--color-surface-dim); display:flex; gap:10px; justify-content:flex-end;">
            <button type="button" class="btn btn-secondary btn-sm" onclick="document.getElementById('s07-delete-photo-modal').remove()" style="height:38px; padding:0 16px; border-radius:var(--radius-md); font-size:13px; font-weight:600;">
              ${I18n.t('cancel')}
            </button>
            <button type="button" class="btn btn-sm" onclick="ScreenS07.deletePhotoByIndex(${idx})" style="height:38px; padding:0 16px; border-radius:var(--radius-md); font-size:13px; font-weight:600; background:var(--color-error); color:var(--color-on-error); border:none;">
              ${I18n.t('s07_del_photo_btn')}
            </button>
          </div>
        </div>
      </div>
    `;
    document.body.insertAdjacentHTML('beforeend', modalHtml);
  }

  function deletePhotoByIndex(idx) {
    const modal = document.getElementById('s07-delete-photo-modal');
    if (modal) modal.remove();

    if (uploadedPhotos.length <= 1) {
      showToast('warning', I18n.t('s07_toast_notice'), I18n.t('s07_toast_min_photo_gallery'));
      return;
    }
    const wasCover = uploadedPhotos[idx]?.is_cover;
    uploadedPhotos.splice(idx, 1);
    if (uploadedPhotos.length > 0) {
      if (wasCover) {
        uploadedPhotos[0].is_cover = true;
        brandCoverUrl = uploadedPhotos[0].url;
        const rest = (typeof MockData !== 'undefined' && MockData.restaurants) ? MockData.restaurants[0] : null;
        if (rest) rest.cover_image_url = brandCoverUrl;
        const coverEl = document.getElementById("brand-cover-preview");
        if (coverEl) coverEl.src = brandCoverUrl;
        if (typeof updateSimulators === "function") updateSimulators();
      }
      uploadedPhotos.forEach((photo, i) => {
        photo.sort_order = i;
      });
      if (activePhotoIndex >= uploadedPhotos.length) {
        activePhotoIndex = Math.max(0, uploadedPhotos.length - 1);
      }
    } else {
      activePhotoIndex = 0;
    }
    photoMenuOpen = false;
    showToast('success', I18n.t('s07_toast_removed'), I18n.t('s07_toast_img_removed_desc'));
    render();
  }

  function updatePhotoCaption(idx, val) {
    if (uploadedPhotos[idx]) {
      uploadedPhotos[idx].caption = val;
    }
  }

  function triggerMockUpload() {
    if (uploadedPhotos.length >= 10) {
      showToast('warning', I18n.t('s07_toast_limit_reached'), I18n.t('s07_toast_max_photos'));
      return;
    }
    showToast('info', I18n.t('s07_toast_uploading'), I18n.t('s07_toast_uploading_storage'));
    setTimeout(() => {
      const mockImages = [
        Paths.image("street_bites_cafe.png"),
        Paths.image("spice_route.png"),
        Paths.image("lakeview_terrace.png"),
        Paths.image("sakura_garden.png"),
        Paths.image("menu_item_2.png")
      ];
      const randomUrl = mockImages[Math.floor(Math.random() * mockImages.length)];
      uploadedPhotos.push({
        url: randomUrl,
        caption: "Signature Dining Experience",
        is_cover: uploadedPhotos.length === 0,
        sort_order: uploadedPhotos.length
      });
      activePhotoIndex = uploadedPhotos.length - 1;
      photoMenuOpen = false;
      showToast('success', I18n.t('s07_toast_upload_complete'), I18n.t('s07_toast_upload_done_desc'));
      render();
    }, 600);
  }

  let modalUploadData = {
    url: "",
    caption: "",
    isCover: false
  };

  function openUploadPhotoModal() {
    if (uploadedPhotos.length >= 10) {
      showToast('warning', I18n.t('s07_toast_limit_reached'), I18n.t('s07_toast_max_photos'));
      return;
    }

    const existing = document.getElementById("s07-upload-photo-modal");
    if (existing) existing.remove();

    modalUploadData = {
      url: Paths.image("street_bites_cafe.png"),
      caption: "Modern Ambiance",
      isCover: uploadedPhotos.length === 0
    };

    const modalHtml = `
      <div class="modal-backdrop" id="s07-upload-photo-modal" style="z-index:var(--z-modal-backdrop, 10000) !important;" onclick="if(event.target===this)this.remove()">
        <div class="modal modal--sm animate-scale-in" onclick="event.stopPropagation()" style="max-width:500px; max-height:92vh; border-radius:var(--radius-xl); overflow:hidden; display:flex; flex-direction:column; box-shadow:0 25px 35px -5px color-mix(in srgb, var(--color-inverse-surface) 15%, transparent), 0 10px 15px -5px color-mix(in srgb, var(--color-inverse-surface) 8%, transparent); background:var(--color-surface);">
          <!-- Header -->
          <div class="modal__header" style="padding:16px 20px; border-bottom:1px solid var(--color-outline-variant); display:flex; justify-content:space-between; align-items:center; background:var(--color-surface); flex-shrink:0;">
            <div style="display:flex; align-items:center; gap:8px;">
              <span style="display:inline-flex; align-items:center; color:var(--color-primary);">${Components.icon("uploadCloud", 18)}</span>
              <h3 class="modal__title" style="margin:0; font-size:16px; font-weight:700; color:var(--color-on-surface);">${I18n.t('s07_upload_modal_title')}</h3>
              <span style="font-size:11.5px; font-weight:600; color:var(--color-on-surface-variant); background:var(--color-surface-container); padding:2px 8px; border-radius:var(--radius-full); border:1px solid var(--color-outline-variant);">
                ${I18n.t('s07_upload_modal_used', { count: uploadedPhotos.length })}
              </span>
            </div>
            <button class="modal__close" onclick="document.getElementById('s07-upload-photo-modal').remove()" style="background:transparent; border:none; color:var(--color-on-surface-variant); cursor:pointer; display:inline-flex; align-items:center; padding:4px;">
              ${Components.icon("x", 18)}
            </button>
          </div>

          <!-- Body -->
          <div class="modal__body" style="padding:20px; background:var(--color-surface); overflow-y:auto; flex:1; display:flex; flex-direction:column; gap:14px;">
            <!-- Dropzone -->
            <div class="s07-dropzone" onclick="document.getElementById('s07-file-input').click()">
              <input type="file" id="s07-file-input" accept="image/png,image/jpeg,image/webp" style="display:none;" onchange="ScreenS07.handleModalFileSelect(this)">
              <div id="s07-upload-preview-container" style="display:block; width:100%; aspect-ratio:16/9; max-height:160px; border-radius:var(--radius-md); overflow:hidden; position:relative; background:var(--color-surface-container-high);">
                <img id="s07-modal-preview-img" src="${modalUploadData.url}" style="width:100%; height:100%; object-fit:cover;">
              </div>
              <div id="s07-dropzone-prompt" style="display:flex; flex-direction:column; align-items:center; gap:4px;">
                <div style="font-size:13px; font-weight:600; color:var(--color-on-surface); display:flex; align-items:center; gap:5px;">
                  <span>${Components.icon("uploadCloud", 15)}</span> ${I18n.t('s07_upload_drop_title')}
                </div>
                <div style="font-size:11px; color:var(--color-on-surface-variant);">
                  ${I18n.t('s07_upload_drop_hint')}
                </div>
              </div>
            </div>

            <!-- Quick Presets -->
            <div>
              <label style="font-size:11.5px; font-weight:700; color:var(--color-on-surface-variant); text-transform:uppercase; letter-spacing:0.04em; display:block; margin-bottom:6px;">
                ${I18n.t('s07_upload_presets_label')}
              </label>
              <div style="display:flex; flex-wrap:wrap; gap:6px;">
                <button type="button" class="s07-preset-chip active" onclick="ScreenS07.pickModalPreset('street_bites_cafe.png', 'Modern Ambiance', this)">
                  ${Components.icon("coffee", 13)} ${I18n.t('s07_preset_ambiance')}
                </button>
                <button type="button" class="s07-preset-chip" onclick="ScreenS07.pickModalPreset('lakeview_terrace.png', 'Lakeview Terrace', this)">
                  ${Components.icon("sun", 13)} ${I18n.t('s07_preset_terrace')}
                </button>
                <button type="button" class="s07-preset-chip" onclick="ScreenS07.pickModalPreset('spice_route.png', 'Chef Specialty Cuisine', this)">
                  ${Components.icon("utensils", 13)} ${I18n.t('s07_preset_chef_special')}
                </button>
                <button type="button" class="s07-preset-chip" onclick="ScreenS07.pickModalPreset('sakura_garden.png', 'Garden Courtyard', this)">
                  ${Components.icon("flower", 13)} ${I18n.t('s07_preset_courtyard')}
                </button>
              </div>
            </div>

            <!-- Photo Caption -->
            <div>
              <label style="font-size:12.5px; font-weight:600; color:var(--color-on-surface); display:block; margin-bottom:5px;">
                ${I18n.t('s07_upload_caption_label')}
              </label>
              <input type="text" id="s07-modal-caption" value="Modern Ambiance" placeholder="${I18n.t('s07_upload_caption_placeholder')}" maxlength="100" class="form-input" style="height:38px; border-radius:var(--radius-md); width:100%; font-size:13px; border:1px solid var(--color-outline-variant); padding:0 12px; box-sizing:border-box;">
            </div>

            <!-- Set as Primary Cover Toggle -->
            <label style="display:flex; align-items:center; gap:8px; cursor:pointer; font-size:12.5px; font-weight:500; color:var(--color-on-surface); user-select:none;">
              <input type="checkbox" id="s07-modal-cover-check" ${uploadedPhotos.length === 0 ? "checked disabled" : ""} style="width:16px; height:16px; accent-color:var(--color-primary); cursor:pointer;">
              <span>${I18n.t('s07_upload_cover_check')}</span>
            </label>

            <!-- Format Guidelines Callout Box (Embedded directly in Modal) -->
            <div style="display:flex; align-items:flex-start; gap:8px; font-size:11.5px; color:var(--color-on-surface-variant); background:var(--color-surface-container-low); border:1px solid var(--color-outline-variant); border-radius:var(--radius-md, 8px); padding:10px 12px; line-height:1.55;">
              <span style="display:inline-flex; align-items:center; color:var(--color-primary); margin-top:1px;">${Components.icon("info", 14)}</span>
              <div>
                <strong>${I18n.t('s07_upload_guidelines_title')}</strong> ${I18n.t('s07_upload_guidelines_desc')}
              </div>
            </div>
          </div>

          <!-- Footer -->
          <div class="modal__footer">
            <button type="button" class="btn btn-secondary" onclick="document.getElementById('s07-upload-photo-modal').remove()" style="border:1px solid var(--color-outline); background:var(--color-surface); color:var(--color-on-surface); cursor:pointer;">
              ${I18n.t('cancel')}
            </button>
            <button type="button" class="btn btn-primary" onclick="ScreenS07.confirmModalUpload()" style="background:var(--color-primary); color:var(--color-on-primary); border:none; display:inline-flex; align-items:center; gap:6px; cursor:pointer;">
              ${Components.icon("uploadCloud", 15)} ${I18n.t('s07_upload_photo_btn')}
            </button>
          </div>
        </div>
      </div>
    `;

    document.body.insertAdjacentHTML("beforeend", modalHtml);
  }

  function handleModalFileSelect(input) {
    if (!input || !input.files || !input.files[0]) return;
    const file = input.files[0];
    const reader = new FileReader();
    reader.onload = (e) => {
      modalUploadData.url = e.target.result;
      const previewImg = document.getElementById("s07-modal-preview-img");
      if (previewImg) previewImg.src = modalUploadData.url;
      const captionInput = document.getElementById("s07-modal-caption");
      if (captionInput && !captionInput.value) {
        captionInput.value = file.name.replace(/\.[^/.]+$/, "").replace(/[-_]/g, " ");
      }
      document.querySelectorAll(".s07-preset-chip").forEach(c => c.classList.remove("active"));
    };
    reader.readAsDataURL(file);
  }

  function pickModalPreset(imageName, caption, btn) {
    modalUploadData.url = Paths.image(imageName);
    const previewImg = document.getElementById("s07-modal-preview-img");
    if (previewImg) previewImg.src = modalUploadData.url;
    const captionInput = document.getElementById("s07-modal-caption");
    if (captionInput) captionInput.value = caption;
    document.querySelectorAll(".s07-preset-chip").forEach(c => c.classList.remove("active"));
    if (btn) btn.classList.add("active");
  }

  function confirmModalUpload() {
    if (uploadedPhotos.length >= 10) {
      showToast('warning', I18n.t('s07_toast_limit_reached'), I18n.t('s07_toast_max_photos'));
      return;
    }

    const captionInput = document.getElementById("s07-modal-caption");
    const isCoverCheck = document.getElementById("s07-modal-cover-check");
    const isCover = isCoverCheck ? isCoverCheck.checked : false;
    const caption = captionInput ? captionInput.value.trim() : "";

    if (isCover) {
      uploadedPhotos.forEach(p => p.is_cover = false);
    }

    const newPhoto = {
      url: modalUploadData.url || Paths.image("street_bites_cafe.png"),
      caption: caption || "Shop Photo " + (uploadedPhotos.length + 1),
      is_cover: isCover || uploadedPhotos.length === 0,
      sort_order: uploadedPhotos.length
    };

    uploadedPhotos.push(newPhoto);
    activePhotoIndex = uploadedPhotos.length - 1;

    if (isCover) {
      brandCoverUrl = newPhoto.url;
      rest.cover_image_url = brandCoverUrl;
      const coverEl = document.getElementById("brand-cover-preview");
      if (coverEl) coverEl.src = brandCoverUrl;
      if (typeof updateSimulators === "function") updateSimulators();
    }

    const modal = document.getElementById("s07-upload-photo-modal");
    if (modal) modal.remove();

    showToast('success', I18n.t('s07_toast_upload_complete'), I18n.t('s07_toast_upload_new_desc'));
    render();
  }

  function viewQRCodeModal() {
    const code = kbzMerchantCode;
    const name = kbzMerchantName;
    const modalHtml = `
      <div class="modal-backdrop" id="qr-view-modal" style="z-index:var(--z-modal-backdrop, 10000) !important;" onclick="if(event.target===this)this.remove()">
        <div class="modal modal--sm animate-scale-in" onclick="event.stopPropagation()" style="max-width:420px; border-radius:var(--radius-xl); overflow:hidden; display:flex; flex-direction:column; box-shadow:0 24px 40px color-mix(in srgb, var(--color-inverse-surface) 14%, transparent);">
          <!-- Modal Header -->
          <div class="modal__header" style="padding:14px 18px; border-bottom:1px solid var(--color-outline-variant); display:flex; justify-content:space-between; align-items:center; background:var(--color-surface);">
            <h3 class="modal__title" style="margin:0; font-size:15px; font-weight:700; color:var(--color-on-surface); display:flex; align-items:center; gap:8px;">
              ${Components.icon('creditCard', 16)} ${I18n.t('s07_qr_modal_title')}
            </h3>
            <button class="modal__close" onclick="document.getElementById('qr-view-modal').remove()" style="background:transparent; border:none; color:var(--color-on-surface-variant); cursor:pointer; display:inline-flex; align-items:center; padding:4px;">
              ${Components.icon('x', 18)}
            </button>
          </div>

          <!-- Modal Body -->
          <div class="modal__body" style="padding:24px 20px; background:var(--color-surface); text-align:center; display:flex; flex-direction:column; align-items:center; gap:16px;">
            <!-- High-res QR Code -->
            <div id="qr-modal-canvas-wrap" style="background:var(--color-surface); border:1.5px solid var(--color-outline-variant); border-radius:14px; padding:20px; display:inline-flex; justify-content:center; align-items:center; box-shadow:0 2px 8px color-mix(in srgb, var(--color-inverse-surface) 6%, transparent);">
              <svg id="qr-modal-svg" width="200" height="200" viewBox="0 0 24 24" fill="var(--color-on-surface)">
                <path d="M3 3h8v8H3V3zm2 2v4h4V5H5zm8-2h8v8h-8V3zm2 2v4h4V5h-4zM3 13h8v8H3v-8zm2 2v4h4v-4H5zm13-2h3v2h-3v-2zm-5 0h2v3h-2v-3zm2 3h3v2h-3v-2zm3 2v3h-3v-3h3zm-5 0h2v3h-2v-3z"/>
              </svg>
            </div>

            <!-- Merchant Name -->
            <div style="font-size:14px; font-weight:700; color:var(--color-on-surface);">${name}</div>

            <!-- Account Code + Copy -->
            <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap; justify-content:center;">
              <span style="font-size:16px; font-weight:700; color:var(--color-on-surface); letter-spacing:0.8px; font-family:var(--font-mono);" id="qr-modal-code">${code}</span>
              <button onclick="ScreenS07.copyMerchantCode('${code}')"
                      style="display:inline-flex; align-items:center; gap:4px; padding:4px 10px; border:1px solid var(--color-surface-container-highest); border-radius:var(--radius-sm); background:var(--color-surface); color:var(--color-on-surface-variant); cursor:pointer; font-size:11.5px; font-weight:600;"
                      onmouseover="this.style.background='var(--color-surface-dim)';" onmouseout="this.style.background='var(--color-surface)';">
                ${Components.icon('clipboard', 13)} ${I18n.t('s07_qr_copy_code')}
              </button>
            </div>

            <!-- Active Status -->
            <div style="display:inline-flex; align-items:center; gap:5px; font-size:12px; font-weight:600; color:var(--color-on-success-container);">
              ${Components.icon('checkCircle', 13)} ${I18n.t('s07_qr_active_merchant')}
            </div>

            <!-- Helper note -->
            <div style="font-size:11.5px; color:var(--color-on-surface-variant); line-height:1.55; max-width:280px;">
              ${I18n.t('s07_kbz_helper_note')}
            </div>
          </div>

          <!-- Modal Footer (3 buttons in one row) -->
          <div class="modal__footer" style="padding:14px 16px max(16px, env(safe-area-inset-bottom, 16px)) 16px; border-top:1px solid var(--color-outline-variant); display:flex; flex-direction:row; flex-wrap:nowrap; align-items:center; justify-content:stretch; gap:8px; background:var(--color-surface-container-low); box-sizing:border-box; width:100%;">
            <button type="button" class="btn btn-primary" onclick="document.getElementById('qr-view-modal').remove(); ScreenS07.triggerQRUpload();" style="flex:1 1 0; min-width:0; display:inline-flex; align-items:center; justify-content:center; gap:5px; height:42px; min-height:42px; padding:0 8px; font-size:12.5px; font-weight:700; border-radius:10px; background:var(--color-primary); color:var(--color-on-primary); border:none; cursor:pointer; box-shadow:0 4px 12px color-mix(in srgb, var(--color-inverse-surface) 20%, transparent); white-space:nowrap;">
              ${Components.icon('upload', 14)} <span>${I18n.t('s07_qr_replace_btn')}</span>
            </button>
            <button type="button" class="btn btn-secondary" onclick="ScreenS07.downloadQRCode()" style="flex:1 1 0; min-width:0; display:inline-flex; align-items:center; justify-content:center; gap:5px; height:42px; min-height:42px; padding:0 8px; font-size:12.5px; font-weight:600; border:1px solid var(--color-surface-container-highest); border-radius:10px; background:var(--color-surface); color:var(--color-on-surface); cursor:pointer; box-sizing:border-box; white-space:nowrap;">
              ${Components.icon('download', 14)} <span>${I18n.t('s07_qr_download_btn')}</span>
            </button>
            <button type="button" class="btn btn-ghost" onclick="document.getElementById('qr-view-modal').remove()" style="flex:1 1 0; min-width:0; display:inline-flex; align-items:center; justify-content:center; font-size:12.5px; font-weight:600; height:42px; min-height:42px; padding:0 8px; border:1px solid var(--color-surface-container-highest); border-radius:10px; background:var(--color-surface); color:var(--color-on-surface-variant); cursor:pointer; white-space:nowrap;">
              ${I18n.t('close')}
            </button>
          </div>
        </div>
      </div>
    `;
    const existing = document.getElementById('qr-view-modal');
    if (existing) existing.remove();
    document.body.insertAdjacentHTML('beforeend', modalHtml);
  }

  function downloadQRCode() {
    // Create an off-screen canvas and draw the QR SVG to it, then trigger PNG download
    const canvas = document.createElement('canvas');
    canvas.width = 400;
    canvas.height = 400;
    const ctx = canvas.getContext('2d');
    // White background
    ctx.fillStyle = getCssToken('--color-surface') || 'white';
    ctx.fillRect(0, 0, 400, 400);
    // Draw the SVG as an image blob
    const svgEl = document.getElementById('qr-modal-svg');
    if (svgEl) {
      const svgData = new XMLSerializer().serializeToString(svgEl);
      const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(svgBlob);
      const img = new Image();
      img.onload = function() {
        ctx.drawImage(img, 50, 50, 300, 300);
        URL.revokeObjectURL(url);
        const a = document.createElement('a');
        a.href = canvas.toDataURL('image/png');
        a.download = 'KBZPay_Merchant_QR.png';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        showToast('success', I18n.t('s07_toast_downloaded'), I18n.t('s07_toast_qr_downloaded_desc'));
      };
      img.src = url;
    } else {
      showToast('info', I18n.t('s07_qr_download_btn'), I18n.t('s07_toast_qr_downloading'));
    }
  }

  function copyMerchantCode(code) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(code).then(() => {
        showToast('success', I18n.t('s07_toast_copied'), I18n.t('s07_toast_copied_code_desc', { code }));
      }).catch(() => {
        showToast('error', I18n.t('s07_toast_copy_failed'), I18n.t('s07_toast_copy_failed_desc'));
      });
    } else {
      // Fallback
      const ta = document.createElement('textarea');
      ta.value = code;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      showToast('success', I18n.t('s07_toast_copied'), I18n.t('s07_toast_copied_code_desc', { code }));
    }
  }

  function confirmRemoveQR() {
    const modalHtml = `
      <div class="modal-backdrop" id="qr-remove-modal" style="z-index:var(--z-modal-backdrop, 10000) !important;" onclick="if(event.target===this)this.remove()">
        <div class="modal modal--sm animate-scale-in" onclick="event.stopPropagation()" style="max-width:380px; border-radius:var(--radius-xl); overflow:hidden; box-shadow:0 20px 30px -5px color-mix(in srgb, var(--color-inverse-surface) 18%, transparent);">
          <div class="modal__header" style="padding:14px 18px; border-bottom:1px solid var(--color-error-container); background:var(--color-error-container); display:flex; justify-content:space-between; align-items:center;">
            <h3 style="margin:0; font-size:15px; font-weight:700; color:var(--color-error); display:flex; align-items:center; gap:8px;">
              ${Components.icon('alertTriangle', 16)} ${I18n.t('s07_qr_remove_title')}
            </h3>
            <button onclick="document.getElementById('qr-remove-modal').remove()" style="background:transparent; border:none; color:var(--color-on-surface-variant); cursor:pointer; display:inline-flex; align-items:center; padding:4px;">
              ${Components.icon('x', 16)}
            </button>
          </div>
          <div class="modal__body" style="padding:22px 20px; background:var(--color-surface);">
            <p style="margin:0; font-size:13.5px; color:var(--color-on-surface-variant); line-height:1.6;">
              ${I18n.t('s07_qr_remove_confirm_html')}<br>
              <span style="color:var(--color-on-surface-variant); font-size:12px;">${I18n.t('s07_qr_remove_sub')}</span>
            </p>
          </div>
          <!-- Modal Footer (2 buttons in one row) -->
          <div class="modal__footer" style="padding:14px 16px max(16px, env(safe-area-inset-bottom, 16px)) 16px; border-top:1px solid var(--color-error-container); display:flex; flex-direction:row; flex-wrap:nowrap; justify-content:stretch; align-items:center; gap:8px; background:var(--color-error-container); box-sizing:border-box; width:100%;">
            <button type="button" class="btn btn-ghost" onclick="document.getElementById('qr-remove-modal').remove()" style="flex:1 1 0; min-width:0; display:inline-flex; align-items:center; justify-content:center; font-size:13px; font-weight:600; height:42px; min-height:42px; padding:0 12px; border:1px solid var(--color-surface-container-highest); border-radius:10px; background:var(--color-surface); color:var(--color-on-surface-variant); cursor:pointer; white-space:nowrap;">
              ${I18n.t('cancel')}
            </button>
            <button type="button" class="btn btn-danger" onclick="document.getElementById('qr-remove-modal').remove(); ScreenS07.executeRemoveQR();" style="flex:1 1 0; min-width:0; display:inline-flex; align-items:center; justify-content:center; gap:6px; height:42px; min-height:42px; padding:0 12px; font-size:13px; font-weight:700; border-radius:10px; background:var(--color-error); color:var(--color-on-error); border:none; cursor:pointer; box-shadow:0 4px 12px color-mix(in srgb, var(--color-error) 25%, transparent); white-space:nowrap;">
              ${Components.icon('trash', 14)} <span>${I18n.t('s07_qr_remove_btn')}</span>
            </button>
          </div>
        </div>
      </div>
    `;
    const existing = document.getElementById('qr-remove-modal');
    if (existing) existing.remove();
    document.body.insertAdjacentHTML('beforeend', modalHtml);
  }

  function executeRemoveQR() {
    kbzQrConfigured = false;
    showToast('success', I18n.t('s07_toast_qr_removed'), I18n.t('s07_toast_qr_removed_desc'));
    render();
  }

  function handleQRFileDrop(file) {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showToast('error', I18n.t('s07_toast_invalid_file'), I18n.t('s07_toast_invalid_qr_file'));
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      showToast('error', I18n.t('s07_toast_file_too_large'), I18n.t('s07_toast_qr_size_err'));
      return;
    }
    showToast('info', I18n.t('s07_toast_uploading_qr'), I18n.t('s07_toast_uploading_qr_file', { file: file.name }));
    setTimeout(() => {
      kbzQrConfigured = true;
      showToast('success', I18n.t('s07_toast_qr_updated'), I18n.t('s07_toast_qr_updated_desc'));
      render();
    }, 700);
  }

  function updateKBZMerchantCode(value) {
    kbzMerchantCode = (value || '').trim();
  }

  function triggerQRUpload() {
    showToast('info', I18n.t('s07_toast_uploading_qr'), I18n.t('s07_toast_uploading_qr_static'));
    setTimeout(() => {
      kbzQrConfigured = true;
      showToast('success', I18n.t('s07_toast_complete'), I18n.t('s07_toast_qr_replaced_desc'));
      render();
    }, 600);
  }

  function updateImageCaption(index, val) {
    if (uploadedPhotos[index]) {
      uploadedPhotos[index].caption = val.trim();
    }
  }

  function setCoverImage(index, checked) {
    if (!checked) return;
    uploadedPhotos.forEach((photo, idx) => {
      photo.is_cover = idx === index;
    });
    showToast('info', I18n.t('s07_toast_cover_assigned'), I18n.t('s07_toast_cover_assigned_desc'));
    render();
  }

  function deletePhoto(index) {
    const wasCover = uploadedPhotos[index]?.is_cover;
    uploadedPhotos.splice(index, 1);
    if (wasCover && uploadedPhotos.length > 0) {
      uploadedPhotos[0].is_cover = true;
    }
    if (activePhotoIndex >= uploadedPhotos.length) {
      activePhotoIndex = Math.max(0, uploadedPhotos.length - 1);
    }
    photoMenuOpen = false;
    showToast('success', I18n.t('s07_toast_removed'), I18n.t('s07_toast_img_removed_desc'));
    render();
  }


  function togglePublishMenu(idx) {
    if (menuList[idx]) {
      menuList[idx].is_published = !menuList[idx].is_published;
      render();
    }
  }

  function toggleCategoryExpand(catName) {
    expandedCategories[catName] = !expandedCategories[catName];
    const container = document.getElementById('s05-categories-accordion');
    if (container) {
      const auth = (typeof Router !== 'undefined' && typeof Router.getAuth === 'function') ? Router.getAuth() : { role: 'shop_owner' };
      const isStaffUser = auth?.role === 'shop_staff';
      const filtered = getFilteredMenuList();
      container.innerHTML = renderCategoriesAccordionHtml(filtered, isStaffUser);
      return;
    }
    render();
  }

  function handleMenuSearch(query) {
    menuSearchQuery = query;
    if (query.trim()) {
      const q = query.trim().toLowerCase();
      Object.keys(expandedCategories).forEach(cat => {
        const hasMatch = menuList.some(item =>
          (item.category_name || '').toLowerCase() === cat.toLowerCase() &&
          ((item.name && item.name.toLowerCase().includes(q)) ||
           (item.name_mm && item.name_mm.includes(query.trim())))
        );
        if (hasMatch) {
          expandedCategories[cat] = true;
        }
      });
    }
    const container = document.getElementById('s05-categories-accordion');
    if (container) {
      const auth = (typeof Router !== 'undefined' && typeof Router.getAuth === 'function') ? Router.getAuth() : { role: 'shop_owner' };
      const isStaffUser = auth?.role === 'shop_staff';
      const filtered = getFilteredMenuList();
      container.innerHTML = renderCategoriesAccordionHtml(filtered, isStaffUser);
      return;
    }
    render();
    const input = document.getElementById('menu-search-input');
    if (input) {
      input.focus();
      input.selectionStart = input.selectionEnd = input.value.length;
    }
  }

  function toggleGroupingMode() {
    isGroupedByCategory = !isGroupedByCategory;
    const container = document.getElementById('s05-categories-accordion');
    if (container) {
      const auth = (typeof Router !== 'undefined' && typeof Router.getAuth === 'function') ? Router.getAuth() : { role: 'shop_owner' };
      const isStaffUser = auth?.role === 'shop_staff';
      const filtered = getFilteredMenuList();
      container.innerHTML = renderCategoriesAccordionHtml(filtered, isStaffUser);
      return;
    }
    render();
  }

  function toggleItemAvailability(idx) {
    if (menuList[idx]) {
      menuList[idx].is_published = !menuList[idx].is_published;
      const statusText = menuList[idx].is_published ? I18n.t('s07_toast_avail_in_stock') : I18n.t('s07_toast_avail_sold_out');
      showToast('info', I18n.t('s07_toast_avail_updated'), I18n.t('s07_toast_avail_desc', { name: menuList[idx].name, status: statusText }));
      const container = document.getElementById('s05-categories-accordion');
      if (container) {
        const auth = (typeof Router !== 'undefined' && typeof Router.getAuth === 'function') ? Router.getAuth() : { role: 'shop_owner' };
        const isStaffUser = auth?.role === 'shop_staff';
        const filtered = getFilteredMenuList();
        container.innerHTML = renderCategoriesAccordionHtml(filtered, isStaffUser);
        return;
      }
      render();
    }
  }

  function renderPhotoUploadUI() {
    if (tempModalMenuPhoto) {
      return `
        <div style="display:flex; align-items:center; gap:12px; padding:10px 12px; border:1px solid var(--color-outline-variant); border-radius:var(--radius-md); background:var(--color-surface-container-low);">
          <div style="width:68px; height:54px; border-radius:var(--radius-sm); overflow:hidden; border:1px solid var(--color-surface-container-highest); background:var(--color-surface); flex-shrink:0;">
            <img src="${tempModalMenuPhoto}" alt="Menu item preview" style="width:100%; height:100%; object-fit:cover;">
          </div>
          <div style="flex:1; min-width:0;">
            <div style="font-size:12px; font-weight:600; color:var(--color-on-success-container); display:inline-flex; align-items:center; gap:4px;">
              ${Components.icon('checkCircle', 13)} ${I18n.t('s07_menu_photo_attached')}
            </div>
            <div style="font-size:11px; color:var(--color-on-surface-variant); margin-top:2px;">${I18n.t('s07_menu_photo_attached_desc')}</div>
            <div style="display:flex; align-items:center; gap:8px; margin-top:6px;">
              <button type="button" class="btn btn-secondary btn-sm" onclick="document.getElementById('menu-item-photo-file').click()" style="padding:2px 10px; font-size:11.5px; height:26px; display:inline-flex; align-items:center; gap:4px; border-radius:var(--radius-sm); cursor:pointer;">
                ${Components.icon('upload', 12)} ${I18n.t('s07_menu_change_photo')}
              </button>
              <button type="button" onclick="ScreenS07.removeMenuPhoto()" style="background:transparent; border:none; color:var(--color-error); font-size:11.5px; cursor:pointer; padding:2px 6px; display:inline-flex; align-items:center; gap:3px;">
                ${Components.icon('trash', 12)} ${I18n.t('s07_remove')}
              </button>
            </div>
          </div>
          <input type="file" id="menu-item-photo-file" accept="image/*" style="display:none;" onchange="ScreenS07.handleMenuPhotoFile(this)">
        </div>
      `;
    }

    return `
      <div style="border:1.5px dashed var(--color-surface-container-highest); border-radius:var(--radius-md); padding:12px 14px; background:var(--color-surface-container-low); text-align:center; cursor:pointer; transition:all 0.2s;"
           onclick="document.getElementById('menu-item-photo-file').click()"
           ondragover="event.preventDefault(); this.style.borderColor='var(--color-primary-dim)'; this.style.background='var(--color-primary-container)';"
           ondragleave="this.style.borderColor='var(--color-surface-container-highest)'; this.style.background='var(--color-bg)';"
           ondrop="event.preventDefault(); ScreenS07.handleMenuPhotoDrop(event);">
        <div style="display:inline-flex; align-items:center; justify-content:center; width:34px; height:34px; border-radius:50%; background:var(--color-surface-container-high); color:var(--color-on-surface-variant); margin-bottom:4px;">
          ${Components.icon('image', 18)}
        </div>
        <div style="font-size:12.5px; font-weight:600; color:var(--color-on-surface);">${I18n.t('s07_menu_drop_title')}</div>
        <div style="font-size:11px; color:var(--color-on-surface-variant); margin-top:2px;">${I18n.t('s07_menu_drop_hint')}</div>
        <input type="file" id="menu-item-photo-file" accept="image/*" style="display:none;" onchange="ScreenS07.handleMenuPhotoFile(this)">
      </div>
      <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap; margin-top:8px;">
        <span style="font-size:11px; color:var(--color-on-surface-variant); font-weight:500;">${I18n.t('s07_menu_quick_presets')}</span>
        <button type="button" onclick="ScreenS07.setPresetMenuPhoto('${Paths.image('menu_item_1.png')}')" style="border:1px solid var(--color-outline-variant); background:var(--color-surface); border-radius:var(--radius-sm); padding:2px 8px; font-size:11px; color:var(--color-on-surface-variant); cursor:pointer;">${I18n.t('s07_preset_lobster')}</button>
        <button type="button" onclick="ScreenS07.setPresetMenuPhoto('${Paths.image('menu_item_2.png')}')" style="border:1px solid var(--color-outline-variant); background:var(--color-surface); border-radius:var(--radius-sm); padding:2px 8px; font-size:11px; color:var(--color-on-surface-variant); cursor:pointer;">${I18n.t('s07_preset_steak')}</button>
        <button type="button" onclick="ScreenS07.setPresetMenuPhoto('${Paths.image('golden_mandalay.png')}')" style="border:1px solid var(--color-outline-variant); background:var(--color-surface); border-radius:var(--radius-sm); padding:2px 8px; font-size:11px; color:var(--color-on-surface-variant); cursor:pointer;">${I18n.t('s07_preset_curry')}</button>
        <button type="button" onclick="ScreenS07.setPresetMenuPhoto('${Paths.image('street_bites_cafe.png')}')" style="border:1px solid var(--color-outline-variant); background:var(--color-surface); border-radius:var(--radius-sm); padding:2px 8px; font-size:11px; color:var(--color-on-surface-variant); cursor:pointer;">${I18n.t('s07_preset_dessert')}</button>
      </div>
    `;
  }

  function handleMenuPhotoFile(input) {
    if (input && input.files && input.files[0]) {
      const file = input.files[0];
      const reader = new FileReader();
      reader.onload = function(e) {
        tempModalMenuPhoto = e.target.result;
        refreshMenuPhotoBox();
      };
      reader.readAsDataURL(file);
    }
  }

  function handleMenuPhotoDrop(e) {
    if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      const reader = new FileReader();
      reader.onload = function(ev) {
        tempModalMenuPhoto = ev.target.result;
        refreshMenuPhotoBox();
      };
      reader.readAsDataURL(file);
    }
  }

  function setPresetMenuPhoto(url) {
    tempModalMenuPhoto = url;
    refreshMenuPhotoBox();
  }

  function removeMenuPhoto() {
    tempModalMenuPhoto = '';
    refreshMenuPhotoBox();
  }

  function refreshMenuPhotoBox() {
    const box = document.getElementById('menu-item-photo-box');
    if (box) {
      box.innerHTML = renderPhotoUploadUI();
    }
  }

  function addMenuItem(catPref) {
    const rest = MockData.restaurants[0] || {};
    const maxMenus = rest.max_menus || 50;
    if (menuList.length >= maxMenus) {
      showToast('warning', I18n.t('s07_toast_plan_limit_title'), I18n.t('s07_toast_plan_limit_add', { max: maxMenus }));
      return;
    }
    editingMenuItemIndex = null;
    tempModalMenuPhoto = '';
    const activeCategory = catPref || Object.keys(expandedCategories).find(k => expandedCategories[k]) || 'Seafood';
    openMenuItemModal({
      title: I18n.t('add_menu_item'),
      actionText: I18n.t('create'),
      name: '',
      name_mm: '',
      category: activeCategory,
      duration: 60,
      price: '',
      desc: '',
      popular: false,
      published: true
    });
  }

  function editMenuItem(idx) {
    if (!menuList[idx]) return;
    editingMenuItemIndex = idx;
    const item = menuList[idx];
    tempModalMenuPhoto = item.photo_url || (item.category_name === 'Seafood' ? Paths.image('menu_item_1.png') : item.category_name === 'Main Course' ? Paths.image('menu_item_2.png') : Paths.image('street_bites_cafe.png'));
    openMenuItemModal({
      title: I18n.t('s07_menu_edit_modal_title'),
      actionText: I18n.t('save_changes'),
      name: item.name || '',
      name_mm: item.name_mm || '',
      category: item.category_name || 'Seafood',
      duration: item.duration_min || 60,
      price: item.price || '',
      desc: item.description || '',
      popular: !!item.is_popular,
      published: item.is_published !== false
    });
  }

  function openMenuItemModal(data) {
    const existing = document.getElementById('add-menu-modal');
    if (existing) existing.remove();

    const modalHtml = `
      <div class="modal-backdrop" id="add-menu-modal" style="z-index:var(--z-modal-backdrop, 10000) !important;" onclick="if(event.target===this)this.remove()">
        <div class="modal modal--sm animate-scale-in" onclick="event.stopPropagation()" style="max-width:460px; max-height:90vh; border-radius:14px; overflow:hidden; display:flex; flex-direction:column; box-shadow:0 20px 25px -5px color-mix(in srgb, var(--color-inverse-surface) 10%, transparent), 0 8px 10px -6px color-mix(in srgb, var(--color-inverse-surface) 10%, transparent);">
          <div class="modal__header" style="padding:14px 18px; border-bottom:1px solid var(--color-outline-variant); display:flex; justify-content:space-between; align-items:center; background:var(--color-surface); flex-shrink:0;">
            <h3 class="modal__title" style="margin:0; font-size:15px; font-weight:700; color:var(--color-on-surface);">${data.title}</h3>
            <button class="modal__close" onclick="document.getElementById('add-menu-modal').remove()" style="background:transparent; border:none; color:var(--color-on-surface-variant); cursor:pointer; display:inline-flex; align-items:center; padding:4px;">${Components.icon('x', 18)}</button>
          </div>
          <div class="modal__body" style="padding:14px 18px; background:var(--color-surface); overflow-y:auto; flex:1; display:flex; flex-direction:column; gap:10px;">
            <div>
              <label class="form-label" style="font-size:12px; font-weight:600; color:var(--color-on-surface); margin-bottom:3px; display:block;">${I18n.t('s07_menu_name_en_label')} <span class="required" style="color:var(--color-error);">*</span></label>
              <input type="text" class="form-input" id="menu-item-name" value="${data.name}" placeholder="${I18n.t('s07_menu_name_en_placeholder')}" style="height:36px; border-radius:var(--radius-sm); width:100%; font-size:13px; border:1px solid var(--color-surface-container-highest); padding:0 12px; box-sizing:border-box;">
            </div>
            <div>
              <label class="form-label" style="font-size:12px; font-weight:600; color:var(--color-on-surface); margin-bottom:3px; display:block;">${I18n.t('s07_menu_name_mm_label')}</label>
              <input type="text" class="form-input" id="menu-item-name-mm" value="${data.name_mm}" placeholder="${I18n.t('s07_menu_name_mm_placeholder')}" style="height:36px; border-radius:var(--radius-sm); width:100%; font-size:13px; font-family:var(--font-myanmar, 'Padauk', 'Noto Sans Myanmar', sans-serif); border:1px solid var(--color-surface-container-highest); padding:0 12px; box-sizing:border-box;">
            </div>

            <!-- Category & Price in One Row -->
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px;">
              <div>
                <label class="form-label" style="font-size:12px; font-weight:600; color:var(--color-on-surface); margin-bottom:3px; display:block;">${I18n.t('s07_menu_category_label')} <span class="required" style="color:var(--color-error);">*</span></label>
                ${Components.customSelect({
                  id: 'menu-item-category',
                  value: data.category || 'Seafood',
                  fullWidth: true,
                  options: [
                    { value: 'Seafood', label: I18n.t('s07_cat_seafood') },
                    { value: 'Main Course', label: I18n.t('s07_cat_main_course') },
                    { value: 'Dessert', label: I18n.t('s07_cat_dessert') },
                    { value: 'Drinks', label: I18n.t('s07_cat_drinks') }
                  ],
                  style: 'height:42px; font-size:13.5px;',
                  triggerStyle: 'min-height:42px; height:42px; border-radius:var(--radius-full); border:1px solid var(--color-surface-container-highest); background-color:var(--color-surface); color:var(--color-on-surface); padding:0 16px;'
                })}
              </div>
              <div>
                <label class="form-label" style="font-size:12px; font-weight:600; color:var(--color-on-surface); margin-bottom:3px; display:block;">${I18n.t('s07_menu_price_label')} <span class="required" style="color:var(--color-error);">*</span></label>
                <input type="number" class="form-input" id="menu-item-price" value="${data.price}" placeholder="${I18n.t('s07_menu_price_placeholder')}" min="0" style="height:42px; border-radius:var(--radius-full); width:100%; font-size:13.5px; border:1px solid var(--color-surface-container-highest); background-color:var(--color-surface); color:var(--color-on-surface); padding:0 16px; box-sizing:border-box;">
              </div>
            </div>

            <!-- Expected Dining Duration (BD §3.19 ③) -->
            <div>
              <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:3px;">
                <label class="form-label mb-0" style="font-size:12px; font-weight:600; color:var(--color-on-surface); margin:0;">${I18n.t('s07_menu_duration_label')} <span class="required" style="color:var(--color-error);">*</span></label>
                <span style="font-size:11px; color:var(--color-on-surface-variant);">${I18n.t('s07_menu_duration_hint')}</span>
              </div>
              <input type="number" class="form-input" id="menu-item-duration" value="${data.duration || 60}" placeholder="60" min="30" max="480" step="15" style="height:36px; border-radius:var(--radius-sm); width:100%; font-size:13px; border:1px solid var(--color-surface-container-highest); padding:0 12px; box-sizing:border-box;">
            </div>

            <!-- Menu Item Photo Field -->
            <div>
              <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:3px;">
                <label class="form-label mb-0" style="font-size:12px; font-weight:600; color:var(--color-on-surface); margin:0;">${I18n.t('s07_menu_photo_opt_label')}</label>
                <span style="font-size:11px; color:var(--color-on-surface-variant);">${I18n.t('s07_menu_photo_opt_hint')}</span>
              </div>
              <div id="menu-item-photo-box">
                ${renderPhotoUploadUI()}
              </div>
            </div>

            <div>
              <label class="form-label" style="font-size:12px; font-weight:600; color:var(--color-on-surface); margin-bottom:3px; display:block;">${I18n.t('s07_menu_desc_opt_label')}</label>
              <textarea class="form-textarea" id="menu-item-desc" rows="2" placeholder="${I18n.t('s07_menu_desc_placeholder')}" style="border-radius:var(--radius-sm); width:100%; font-size:12.5px; border:1px solid var(--color-surface-container-highest); padding:8px 12px; box-sizing:border-box;">${data.desc}</textarea>
            </div>
            <div style="display:flex; align-items:center; gap:16px; padding-top:2px;">
              <label style="display:inline-flex; align-items:center; gap:6px; font-size:12.5px; font-weight:500; cursor:pointer; color:var(--color-on-surface);">
                <input type="checkbox" id="menu-item-popular" ${data.popular ? 'checked' : ''} style="cursor:pointer; width:15px; height:15px; accent-color:var(--color-primary);">
                <span>${I18n.t('s07_menu_mark_popular')}</span>
              </label>
              <label style="display:inline-flex; align-items:center; gap:6px; font-size:12.5px; font-weight:500; cursor:pointer; color:var(--color-on-surface);">
                <input type="checkbox" id="menu-item-published" ${data.published ? 'checked' : ''} style="cursor:pointer; width:15px; height:15px; accent-color:var(--color-primary);">
                <span>${I18n.t('s07_menu_published_active')}</span>
              </label>
            </div>
          </div>
          <div class="modal__footer" style="padding:14px 18px max(16px, env(safe-area-inset-bottom, 16px)) 18px; border-top:1px solid var(--color-outline-variant); display:flex; flex-direction:row; flex-wrap:nowrap; justify-content:stretch; align-items:center; gap:10px; background:var(--color-surface-container-low); flex-shrink:0; box-sizing:border-box; width:100%;">
            <button type="button" class="btn btn-ghost" onclick="document.getElementById('add-menu-modal').remove()" style="flex:1 1 0; min-width:0; display:inline-flex; align-items:center; justify-content:center; font-size:13px; font-weight:600; height:42px; min-height:42px; padding:0 12px; border:1px solid var(--color-surface-container-highest); border-radius:var(--radius-md); background:var(--color-surface); color:var(--color-on-surface-variant); cursor:pointer; white-space:nowrap;">${I18n.t('cancel')}</button>
            <button type="button" class="btn btn-primary" onclick="ScreenS07.saveMenuItem()" style="flex:1 1 0; min-width:0; display:inline-flex; align-items:center; justify-content:center; background:var(--color-primary); color:var(--color-on-primary); border-radius:var(--radius-md); height:42px; min-height:42px; padding:0 12px; font-size:13px; font-weight:600; border:none; cursor:pointer; box-shadow:0 2px 6px color-mix(in srgb, var(--color-inverse-surface) 15%, transparent); white-space:nowrap;">${data.actionText}</button>
          </div>
        </div>
      </div>
    `;
    const div = document.createElement('div');
    div.innerHTML = modalHtml;
    document.body.appendChild(div.firstElementChild);
  }

  function saveMenuItem() {
    const name = document.getElementById('menu-item-name').value.trim();
    const name_mm = document.getElementById('menu-item-name-mm').value.trim();
    const category = document.getElementById('menu-item-category').value;
    const desc = document.getElementById('menu-item-desc').value.trim();
    const price = document.getElementById('menu-item-price').value.trim();
    const durationEl = document.getElementById('menu-item-duration');
    const rawDuration = durationEl ? parseInt(durationEl.value, 10) : 60;
    const isPopular = document.getElementById('menu-item-popular').checked;
    const isPublished = document.getElementById('menu-item-published').checked;

    if (!name || !price) {
      showToast('error', I18n.t('s07_toast_validation_error'), I18n.t('s07_toast_menu_req'));
      return;
    }

    if (isNaN(rawDuration) || rawDuration < 30 || rawDuration > 480) {
      showToast('error', I18n.t('s07_toast_validation_error'), I18n.t('s07_toast_duration_err'));
      return;
    }
    const durationNum = rawDuration;

    const priceNum = parseInt(price, 10);

    const itemData = {
      name,
      name_mm,
      category_name: category,
      description: desc,
      price: priceNum,
      duration_min: durationNum,
      is_popular: isPopular,
      is_published: isPublished,
      photo_url: tempModalMenuPhoto || ''
    };

    if (editingMenuItemIndex !== null && menuList[editingMenuItemIndex]) {
      menuList[editingMenuItemIndex] = {
        ...menuList[editingMenuItemIndex],
        ...itemData
      };
      showToast('success', I18n.t('s07_toast_updated'), I18n.t('s07_toast_menu_updated_desc', { name }));
    } else {
      const rest = MockData.restaurants[0] || {};
      const maxMenus = rest.max_menus || 50;
      if (menuList.length >= maxMenus) {
        showToast('error', I18n.t('s07_toast_plan_limit_title'), I18n.t('s07_toast_plan_limit_save', { max: maxMenus }));
        return;
      }
      menuList.push(itemData);
      expandedCategories[category] = true;
      showToast('success', I18n.t('s07_toast_created'), I18n.t('s07_toast_menu_created_desc', { name, category: getCategoryLabel(category) }));
    }

    const modal = document.getElementById('add-menu-modal');
    if (modal) modal.remove();
    editingMenuItemIndex = null;
    tempModalMenuPhoto = '';
    render();
  }

  async function deleteMenuItem(idx) {
    if (menuList.length <= 1) {
      showToast('error', I18n.t('s07_toast_validation_error'), I18n.t('s07_toast_menu_min'));
      return;
    }
    const item = menuList[idx];
    const itemName = item?.name || 'this menu item';
    if (typeof Components !== 'undefined' && typeof Components.confirm === 'function') {
      const confirmed = await Components.confirm({
        title: I18n.t('s07_confirm_del_menu_title'),
        message: I18n.t('s07_confirm_del_menu_msg', { name: itemName }),
        confirmLabel: I18n.t('s07_confirm_del_menu_btn'),
        cancelLabel: I18n.t('cancel'),
        isDanger: true
      });
      if (!confirmed) return;
    }
    menuList.splice(idx, 1);
    showToast('success', I18n.t('s07_toast_deleted'), I18n.t('s07_toast_deleted_desc', { name: itemName }));
    render();
  }

  // ==========================================
  // Section ⑤ Brand & Appearance Helpers (Basic Design §3.19 ⑤)
  // ==========================================
  function calculateContrastRatio(hexColor) {
    hexColor = resolveColorToHex(hexColor);
    if (!hexColor || typeof hexColor !== 'string' || !hexColor.startsWith('#')) {
      return { ratio: 1.0, isCompliant: false, label: '1.0:1' };


    }
    let hex = hexColor.replace('#', '').trim();
    if (hex.length === 3) {
      hex = hex.split('').map(c => c + c).join('');
    }
    if (hex.length !== 6) {
      return { ratio: 1.0, isCompliant: false, label: '1.0:1' };
    }
    const r = parseInt(hex.substring(0, 2), 16) / 255;
    const g = parseInt(hex.substring(2, 4), 16) / 255;
    const b = parseInt(hex.substring(4, 6), 16) / 255;

    const sRGB = [r, g, b].map(val => {
      return val <= 0.03928 ? val / 12.92 : Math.pow((val + 0.055) / 1.055, 2.4);
    });
    const luminance = 0.2126 * sRGB[0] + 0.7152 * sRGB[1] + 0.0722 * sRGB[2];
    // Relative luminance of pure white is 1.0
    const ratio = (1.0 + 0.05) / (luminance + 0.05);
    const rounded = Math.round(ratio * 10) / 10;
    return {
      ratio: rounded,
      isCompliant: ratio >= 4.5,
      label: `${rounded.toFixed(1)}:1`
    };
  }

  function renderContrastBadge(contrast) {
    if (contrast.isCompliant) {
      return `
        <span class="brand-contrast-badge brand-contrast-badge--pass">
          <span style="display:inline-flex; flex-shrink:0;">${Components.icon('checkCircle', 13)}</span>
          <span>${I18n.t('s07_wcag_pass', { ratio: contrast.label })}</span>
        </span>
      `;
    }
    return `
      <span class="brand-contrast-badge brand-contrast-badge--warning">
        <span style="display:inline-flex; flex-shrink:0;">${Components.icon('alertTriangle', 13)}</span>
        <span>${I18n.t('s07_wcag_low', { ratio: contrast.label })}</span>
      </span>
    `;
  }

  function renderContrastHelper(contrast) {
    if (contrast.isCompliant) {
      return `
        <div style="display:flex; align-items:center; gap:6px; font-size:12px; line-height:1.55; padding:2px 0;">
          <span style="display:inline-flex; color:var(--color-on-success-container); flex-shrink:0;">${Components.icon('check', 14)}</span>
          <span style="font-weight:600; color:var(--color-on-surface);">${I18n.t('s07_wcag_pass', { ratio: contrast.label })}</span>
        </div>
      `;
    }
    return `
      <div style="display:flex; align-items:center; gap:6px; font-size:12px; line-height:1.55; padding:2px 0; color:var(--color-on-warning-container);">
        <span style="display:inline-flex; flex-shrink:0; color:var(--color-on-warning-container);">${Components.icon('alertTriangle', 14)}</span>
        <span style="font-weight:600;">${I18n.t('s07_wcag_low_desc', { ratio: contrast.label })}</span>
      </div>
    `;
  }

  function selectSimulatorDate(idx) {
    simulatorSelectedDate = Number(idx) || 0;
    updateSimulators();
  }

  function selectSimulatorParty(num) {
    simulatorSelectedParty = Number(num) || 2;
    updateSimulators();
  }

  function selectSimulatorTime(slot) {
    simulatorSelectedTime = String(slot || '18:30');
    updateSimulators();
  }

  function renderMobileSimulatorContent() {
    const shopNameInput = document.getElementById('shop-name');
    const shopName = (shopNameInput && shopNameInput.value.trim()) || MockData.restaurants[0]?.name || 'The Glass Pavilion';
    const shopArea = (MockData.restaurants[0]?.area || 'Bahan') + ', Yangon';
    const logoSrc = brandLogoUrl || Paths.image('glass_pavilion.png');
    const coverSrc = brandCoverUrl || Paths.image('glass_pavilion.png');

    // Real Gallery Photos (with fallback to high-resolution venue ambiance images)
    const galleryPhotos = [
      (uploadedPhotos && uploadedPhotos[0]?.url) || Paths.image('glass_pavilion.png'),
      (uploadedPhotos && uploadedPhotos[1]?.url) || Paths.image('lakeview_terrace.png'),
      (uploadedPhotos && uploadedPhotos[2]?.url) || Paths.image('about_banner.png')
    ];

    // Real Menu Items (with authentic real food dish photography)
    const signatureDishes = [
      {
        name: (menuList && menuList[0]?.name) || 'Grilled Rock Lobster',
        category: (menuList && menuList[0]?.category_name) || 'Seafood',
        price: (menuList && menuList[0]?.price) ? Number(menuList[0].price).toLocaleString() + ' MMK' : '45,000 MMK',
        photo: (menuList && menuList[0]?.photo_url) || Paths.image('menu_item_1.png'),
        desc: 'Charred rock lobster, garlic herb butter, grilled wild asparagus'
      },
      {
        name: (menuList && menuList[1]?.name) || 'Wagyu Ribeye Steak',
        category: (menuList && menuList[1]?.category_name) || 'Main Course',
        price: (menuList && menuList[1]?.price) ? Number(menuList[1].price).toLocaleString() + ' MMK' : '75,000 MMK',
        photo: (menuList && menuList[1]?.photo_url) || Paths.image('menu_item_2.png'),
        desc: 'A5 Miyazaki Wagyu, truffle glaze, velvety potato purée'
      },
      {
        name: (menuList && menuList[2]?.name) || 'Chef Signature Salmon Tartare',
        category: (menuList && menuList[2]?.category_name) || 'Seafood',
        price: (menuList && menuList[2]?.price) ? Number(menuList[2].price).toLocaleString() + ' MMK' : '38,000 MMK',
        photo: (menuList && menuList[2]?.photo_url) || Paths.image('cuisines/seafood.jpg'),
        desc: 'Norwegian salmon, avocado carpaccio, citrus ponzu pearls'
      }
    ];

    if (mobilePreviewMode === 'u01') {
      const today = new Date();
      const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      const dates = [0, 1, 2, 3].map((offset, idx) => {
        const d = new Date(today);
        d.setDate(today.getDate() + offset);
        return {
          label: idx === 0 ? I18n.t('s07_sim_today') : (idx === 1 ? I18n.t('s07_sim_tomorrow') : (typeof I18n.formatWeekday === 'function' ? I18n.formatWeekday(d.getDay(), true) : dayNames[d.getDay()])),
          date: `${monthNames[d.getMonth()]} ${d.getDate()}`,
          badge: idx === 2 ? I18n.t('s07_sim_few_left') : I18n.t('s07_sim_open'), badgeKey: idx === 2 ? 'few' : 'open'
        };
      });
      const partySizes = [1, 2, 4, 6];
      const timeSlots = ['18:00', '18:30', '19:00', '19:30', '20:00', '20:30'];
      const activeDateObj = dates[simulatorSelectedDate] || dates[0];

      return `
        <!-- Top Branded Header -->
        <div style="padding:9px 12px; background:var(--color-surface); border-bottom:1px solid var(--color-surface-dim); display:flex; align-items:center; justify-content:space-between; position:sticky; top:0; z-index:10;">
          <div style="display:flex; align-items:center; gap:8px;">
            <button type="button" onclick="ScreenS07.setPreviewMode('u05')" title="${I18n.t('s07_sim_back_info')}" style="width:26px; height:26px; border-radius:var(--radius-sm); border:1px solid var(--color-outline-variant); background:var(--color-surface-container-low); display:inline-flex; align-items:center; justify-content:center; color:var(--color-on-surface-variant); cursor:pointer; padding:0;">
              ${Components.icon('chevronLeft', 14)}
            </button>
            <img src="${logoSrc}" style="width:26px; height:26px; border-radius:var(--radius-sm); object-fit:cover; border:1px solid var(--color-outline-variant);" onerror="this.src=Paths.image('glass_pavilion.png');">
            <div>
              <div style="font-weight:700; font-size:12px; color:var(--color-on-surface); max-width:130px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; line-height:1.55;">${shopName}</div>
              <div style="font-size:9.5px; color:var(--color-on-surface-variant);">${I18n.t('s07_sim_table_booking')}</div>
            </div>
          </div>
          <span style="font-size:9.5px; font-weight:700; color:var(--color-on-success-container); background:var(--color-success-container); border:1px solid var(--color-success-container); padding:2px 6px; border-radius:var(--radius-full); display:inline-flex; align-items:center; gap:3px;">
            <span style="width:5px; height:5px; border-radius:50%; background:var(--color-success);"></span>${I18n.t('s07_sim_instant')}
          </span>
        </div>

        <!-- Venue Ambiance Banner (Real Picture Context) -->
        <div style="position:relative; height:68px; background:var(--color-on-surface); overflow:hidden; flex-shrink:0;">
          <img src="${coverSrc}" style="width:100%; height:100%; object-fit:cover;" onerror="this.src=Paths.image('glass_pavilion.png');">
          <div style="position:absolute; inset:0; background:linear-gradient(to right, color-mix(in srgb, var(--color-on-surface) 85%, transparent) 0%, color-mix(in srgb, var(--color-on-surface) 45%, transparent) 100%); display:flex; align-items:center; padding:0 12px;">
            <div>
              <div style="font-size:11px; font-weight:700; color:var(--color-inverse-on-surface); letter-spacing:0.2px;">${I18n.t('s07_sim_dinner_res')}</div>
              <div style="font-size:9.5px; color:var(--color-inverse-on-surface); display:flex; align-items:center; gap:4px; margin-top:2px;">
                <span style="display:inline-flex;">${Components.icon('mapPin', 10)}</span>
                <span>${shopArea}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Booking Form Container -->
        <div style="padding:12px; display:flex; flex-direction:column; gap:12px;">

          <!-- Step 1: Date Chips -->
          <div>
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
              <span style="font-size:10.5px; font-weight:700; text-transform:uppercase; color:var(--color-on-surface-variant); letter-spacing:0.4px;">${I18n.t('s07_sim_step_date')}</span>
              <span style="font-size:10px; font-weight:600; color:${brandColor};">${activeDateObj.label}, ${activeDateObj.date}</span>
            </div>
            <div style="display:grid; grid-template-columns:repeat(4, 1fr); gap:5px;">
              ${dates.map((d, idx) => {
                const isSelected = simulatorSelectedDate === idx;
                return `
                  <button type="button" onclick="ScreenS07.selectSimulatorDate(${idx})" style="padding:6px 2px; border-radius:7px; border:1.5px solid ${isSelected ? brandColor : 'var(--color-outline-variant)'}; background:${isSelected ? brandColor : 'var(--color-surface)'}; color:${isSelected ? 'var(--color-surface)' : 'var(--color-on-surface)'}; text-align:center; cursor:pointer; display:flex; flex-direction:column; align-items:center; gap:2px; box-shadow:${isSelected ? '0 2px 5px color-mix(in srgb, var(--color-inverse-surface) 15%, transparent)' : 'none'};">
                    <span style="font-size:9.5px; font-weight:600; opacity:${isSelected ? '0.9' : '0.7'};">${d.label}</span>
                    <span style="font-size:11.5px; font-weight:800;">${d.date.split(' ')[1]}</span>
                    <span style="font-size:8px; font-weight:700; padding:1px 4px; border-radius:var(--radius-xs); background:${isSelected ? 'color-mix(in srgb, var(--color-surface) 25%, transparent)' : (d.badgeKey === 'few' ? 'var(--color-warning-container)' : 'var(--color-success-container)')}; color:${isSelected ? 'var(--color-surface)' : (d.badgeKey === 'few' ? 'var(--color-on-warning-container)' : 'var(--color-on-success-container)')};">
                      ${d.badge}
                    </span>
                  </button>
                `;
              }).join('')}
            </div>
          </div>

          <!-- Step 2: Party Size -->
          <div>
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
              <span style="font-size:10.5px; font-weight:700; text-transform:uppercase; color:var(--color-on-surface-variant); letter-spacing:0.4px;">${I18n.t('s07_sim_step_party')}</span>
              <span style="font-size:10px; font-weight:600; color:var(--color-on-surface-variant);">${I18n.t('s07_sim_guests', { count: simulatorSelectedParty })}</span>
            </div>
            <div style="display:grid; grid-template-columns:repeat(4, 1fr); gap:5px;">
              ${partySizes.map(p => {
                const isSelected = simulatorSelectedParty === p;
                return `
                  <button type="button" onclick="ScreenS07.selectSimulatorParty(${p})" style="height:30px; border-radius:var(--radius-sm); border:1.5px solid ${isSelected ? brandColor : 'var(--color-outline-variant)'}; background:${isSelected ? brandColor : 'var(--color-surface)'}; color:${isSelected ? 'var(--color-surface)' : 'var(--color-on-surface-variant)'}; font-size:10.5px; font-weight:700; cursor:pointer; display:flex; align-items:center; justify-content:center; gap:3px;">
                    <span style="display:inline-flex; opacity:${isSelected ? '1' : '0.6'};">${Components.icon('users', 11)}</span>
                    <span>${p}P</span>
                  </button>
                `;
              }).join('')}
            </div>
          </div>

          <!-- Step 3: Time Slot Grid -->
          <div>
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
              <span style="font-size:10.5px; font-weight:700; text-transform:uppercase; color:var(--color-on-surface-variant); letter-spacing:0.4px;">${I18n.t('s07_sim_step_time')}</span>
              <span style="font-size:10px; font-weight:700; color:${brandColor};">${I18n.t('s07_sim_time_selected', { time: simulatorSelectedTime })}</span>
            </div>
            <div style="display:grid; grid-template-columns:repeat(3, 1fr); gap:5px;">
              ${timeSlots.map(t => {
                const isSelected = simulatorSelectedTime === t;
                return `
                  <button type="button" onclick="ScreenS07.selectSimulatorTime('${t}')" style="padding:6px 2px; text-align:center; font-size:11px; font-weight:700; border-radius:var(--radius-sm); border:1.5px solid ${isSelected ? brandColor : 'var(--color-outline-variant)'}; background:${isSelected ? brandColor : 'var(--color-surface)'}; color:${isSelected ? 'var(--color-surface)' : 'var(--color-on-surface-variant)'}; cursor:pointer; display:flex; align-items:center; justify-content:center; gap:3px; box-shadow:${isSelected ? '0 2px 4px color-mix(in srgb, var(--color-inverse-surface) 12%, transparent)' : 'none'};">
                    <span>${t}</span>
                    ${isSelected ? `<span style="display:inline-flex;">${Components.icon('check', 11)}</span>` : ''}
                  </button>
                `;
              }).join('')}
            </div>
          </div>

          <!-- Selected Table Experience with Real Picture -->
          <div style="border:1px solid var(--color-outline-variant); border-radius:9px; background:var(--color-surface-container-low); padding:8px 10px; display:flex; gap:9px; align-items:center;">
            <img src="${galleryPhotos[0]}" style="width:48px; height:48px; border-radius:var(--radius-sm); object-fit:cover; flex-shrink:0; border:1px solid var(--color-surface-container-highest);" onerror="this.src=Paths.image('glass_pavilion.png');">
            <div style="flex:1; min-width:0;">
              <div style="font-size:11px; font-weight:700; color:var(--color-on-surface); white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${I18n.t('s07_sim_window_seat')}</div>
              <div style="font-size:9.5px; color:var(--color-on-surface-variant); margin-top:1px;">${I18n.t('s07_sim_meta_summary', { day: activeDateObj.label, time: simulatorSelectedTime, count: simulatorSelectedParty })}</div>
              <div style="font-size:9px; color:var(--color-on-success-container); font-weight:600; display:flex; align-items:center; gap:3px; margin-top:2px;">
                <span style="display:inline-flex;">${Components.icon('check', 10)}</span>
                <span>${I18n.t('s07_sim_free_cancel')}</span>
              </div>
            </div>
          </div>

          <!-- Action Button in Brand Color -->
          <button type="button" style="width:100%; height:38px; border-radius:var(--radius-md); border:none; background:${brandColor}; color:var(--color-on-primary); font-weight:700; font-size:12.5px; cursor:pointer; display:flex; align-items:center; justify-content:center; gap:6px; box-shadow:0 3px 8px color-mix(in srgb, var(--color-inverse-surface) 14%, transparent); margin-top:2px;">
            <span>${I18n.t('s07_sim_continue_guest')}</span>
            <span style="display:inline-flex;">${Components.icon('arrowRight', 13)}</span>
          </button>

          <!-- Trust & Protection Notice -->
          <div style="text-align:center; font-size:9.5px; color:var(--color-on-surface-variant); display:flex; align-items:center; justify-content:center; gap:4px;">
            <span style="color:var(--color-on-success-container); display:inline-flex;">${Components.icon('shield', 12)}</span>
            <span>${I18n.t('s07_sim_instant_confirm')}</span>
          </div>
        </div>

        <!-- Permanent Powered by Footer -->
        <div style="margin-top:auto; padding:10px 12px; background:var(--color-surface-container-low); border-top:1px solid var(--color-surface-dim); display:flex; align-items:center; justify-content:center; gap:5px; font-size:9.5px; color:var(--color-on-surface-variant);">
          ${Components.icon('lock', 11)}
          <span>${I18n.t('s07_sim_powered_by')} <strong>EzBookNow</strong></span>
        </div>
      `;
    }

    // Default: U-05 Shop Info Page Preview
    return `
      <!-- Hero Cover with Gradient & Overlays (Real Picture) -->
      <div style="width:100%; height:138px; position:relative; background:var(--color-on-surface); flex-shrink:0; overflow:hidden;">
        <img src="${coverSrc}" style="width:100%; height:100%; object-fit:cover;" onerror="this.src=Paths.image('glass_pavilion.png');">
        <div style="position:absolute; inset:0; background:linear-gradient(to top, color-mix(in srgb, var(--color-on-surface) 85%, transparent) 0%, color-mix(in srgb, var(--color-on-surface) 20%, transparent) 60%, color-mix(in srgb, var(--color-on-surface) 50%, transparent) 100%);"></div>

        <!-- Top Badges Strip -->
        <div style="position:absolute; top:8px; left:10px; right:10px; display:flex; justify-content:space-between; align-items:center; z-index:2;">
          <span style="font-size:9.5px; font-weight:700; color:var(--color-on-success-container); background:color-mix(in srgb, var(--color-surface) 92%, transparent); backdrop-filter:blur(4px); padding:2px 7px; border-radius:var(--radius-full); display:inline-flex; align-items:center; gap:4px; box-shadow:0 1px 3px color-mix(in srgb, var(--color-inverse-surface) 20%, transparent);">
            <span style="width:5px; height:5px; border-radius:50%; background:var(--color-success);"></span>${I18n.t('s07_sim_open_now')}
          </span>
          <span style="background:color-mix(in srgb, var(--color-surface) 92%, transparent); backdrop-filter:blur(4px); border-radius:var(--radius-full); width:22px; height:22px; display:inline-flex; align-items:center; justify-content:center; color:var(--color-on-surface-variant); box-shadow:0 1px 3px color-mix(in srgb, var(--color-inverse-surface) 20%, transparent);">
            ${Components.icon('share', 11)}
          </span>
        </div>

        <!-- Bottom Inside Hero Overlay -->
        <div style="position:absolute; bottom:8px; left:10px; right:10px; display:flex; align-items:flex-end; z-index:2;">
          <span style="font-size:9px; font-weight:600; color:var(--color-inverse-on-surface); background:color-mix(in srgb, var(--color-inverse-surface) 40%, transparent); backdrop-filter:blur(3px); padding:2px 6px; border-radius:var(--radius-xs);">
            ${selectedCuisines.slice(0, 2).join(' • ') || 'Fine Dining'}
          </span>
        </div>
      </div>

      <!-- Shop Identity Box -->
      <div style="padding:0 12px; position:relative; margin-top:-22px; z-index:3;">
        <div style="display:flex; justify-content:space-between; align-items:flex-end;">
          <div style="width:48px; height:48px; border-radius:var(--radius-lg); border:2.5px solid var(--color-surface); background:var(--color-surface); box-shadow:0 2px 8px color-mix(in srgb, var(--color-inverse-surface) 18%, transparent); overflow:hidden; flex-shrink:0;">
            <img src="${logoSrc}" style="width:100%; height:100%; object-fit:cover;" onerror="this.src=Paths.image('glass_pavilion.png');">
          </div>
        </div>
        <div style="margin-top:5px;">
          <h4 style="margin:0; font-size:14.5px; font-weight:800; color:var(--color-on-surface); line-height:1.2;">${shopName}</h4>
          <div style="font-size:10.5px; color:var(--color-on-surface-variant); margin-top:2px; display:flex; align-items:center; gap:4px;">
            <span style="display:inline-flex; color:var(--color-on-surface-variant);">${Components.icon('mapPin', 11)}</span>
            <span>${shopArea}</span>
          </div>
        </div>
      </div>

      <!-- Action Button with Brand Color (Links directly to U-01 preview) -->
      <div style="padding:10px 12px 6px 12px;">
        <button type="button" onclick="ScreenS07.setPreviewMode('u01')" style="width:100%; height:38px; border-radius:var(--radius-md); border:none; background:${brandColor}; color:var(--color-on-primary); font-weight:700; font-size:12.5px; cursor:pointer; display:flex; align-items:center; justify-content:center; gap:6px; box-shadow:0 3px 8px color-mix(in srgb, var(--color-inverse-surface) 14%, transparent);">
          <span>${I18n.t('s07_sim_book_table')}</span>
          <span style="display:inline-flex;">${Components.icon('arrowRight', 13)}</span>
        </button>
        <div style="font-size:9.5px; color:var(--color-on-surface-variant); text-align:center; margin-top:4px;">
          ${I18n.t('s07_sim_no_fee')}
        </div>
      </div>

      <!-- Venue Ambiance Photo Gallery Strip (Real Pictures) -->
      <div style="padding:6px 12px; display:flex; flex-direction:column; gap:6px;">
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <span style="font-size:10.5px; font-weight:700; color:var(--color-on-surface-variant);">${I18n.t('s07_sim_ambiance')}</span>
          <span style="font-size:9.5px; color:${brandColor}; font-weight:600;">${I18n.t('s07_sim_3_photos')}</span>
        </div>
        <div style="display:grid; grid-template-columns:repeat(3, 1fr); gap:5px;">
          <div style="position:relative; height:54px; border-radius:var(--radius-sm); overflow:hidden; border:1px solid var(--color-outline-variant);">
            <img src="${galleryPhotos[0]}" style="width:100%; height:100%; object-fit:cover;" onerror="this.src=Paths.image('glass_pavilion.png');">
            <span style="position:absolute; bottom:2px; left:3px; font-size:7.5px; font-weight:700; color:var(--color-inverse-on-surface); background:color-mix(in srgb, var(--color-inverse-surface) 55%, transparent); padding:1px 3px; border-radius:3px;">${I18n.t('s07_sim_main_hall')}</span>
          </div>
          <div style="position:relative; height:54px; border-radius:var(--radius-sm); overflow:hidden; border:1px solid var(--color-outline-variant);">
            <img src="${galleryPhotos[1]}" style="width:100%; height:100%; object-fit:cover;" onerror="this.src=Paths.image('lakeview_terrace.png');">
            <span style="position:absolute; bottom:2px; left:3px; font-size:7.5px; font-weight:700; color:var(--color-inverse-on-surface); background:color-mix(in srgb, var(--color-inverse-surface) 55%, transparent); padding:1px 3px; border-radius:3px;">${I18n.t('s07_sim_terrace')}</span>
          </div>
          <div style="position:relative; height:54px; border-radius:var(--radius-sm); overflow:hidden; border:1px solid var(--color-outline-variant);">
            <img src="${galleryPhotos[2]}" style="width:100%; height:100%; object-fit:cover;" onerror="this.src=Paths.image('about_banner.png');">
            <span style="position:absolute; bottom:2px; left:3px; font-size:7.5px; font-weight:700; color:var(--color-inverse-on-surface); background:color-mix(in srgb, var(--color-inverse-surface) 55%, transparent); padding:1px 3px; border-radius:3px;">${I18n.t('s07_sim_private')}</span>
          </div>
        </div>
      </div>

      <!-- Signature Popular Dishes with Real Pictures -->
      <div style="padding:6px 12px 12px 12px; display:flex; flex-direction:column; gap:7px;">
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <span style="font-size:10.5px; font-weight:700; color:var(--color-on-surface-variant);">${I18n.t('s07_sim_signature_dishes')}</span>
          <span style="font-size:9.5px; color:var(--color-on-surface-variant); font-weight:600;">${I18n.t('s07_sim_chef_specials')}</span>
        </div>

        <div style="display:flex; flex-direction:column; gap:6px;">
          ${signatureDishes.map(dish => `
            <div style="display:flex; gap:8px; border:1px solid var(--color-surface-dim); border-radius:var(--radius-md); padding:6px; background:var(--color-surface-container-low); align-items:center;">
              <img src="${dish.photo}" style="width:44px; height:44px; border-radius:var(--radius-sm); object-fit:cover; flex-shrink:0; border:1px solid var(--color-outline-variant);" onerror="this.src=Paths.image('menu_item_1.png');">
              <div style="flex:1; min-width:0;">
                <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:4px;">
                  <div style="font-weight:700; font-size:11px; color:var(--color-on-surface); white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${dish.name}</div>
                  <div style="color:${brandColor}; font-weight:800; font-size:10.5px; white-space:nowrap;">${dish.price}</div>
                </div>
                <div style="font-size:9px; color:var(--color-on-surface-variant); margin-top:2px; line-height:1.55; display:-webkit-box; -webkit-line-clamp:1; -webkit-box-orient:vertical; overflow:hidden;">${dish.desc}</div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>

      <!-- Key Amenities Row -->
      <div style="padding:0 12px 12px 12px;">
        <div style="display:flex; flex-wrap:wrap; gap:4px;">
          <span style="font-size:9px; font-weight:600; color:var(--color-on-surface-variant); background:var(--color-surface-dim); padding:2px 6px; border-radius:var(--radius-xs); display:inline-flex; align-items:center; gap:3px;">
            <span style="width:4px; height:4px; border-radius:50%; background:var(--color-on-success-container);"></span> Wi-Fi
          </span>
          <span style="font-size:9px; font-weight:600; color:var(--color-on-surface-variant); background:var(--color-surface-dim); padding:2px 6px; border-radius:var(--radius-xs); display:inline-flex; align-items:center; gap:3px;">
            <span style="width:4px; height:4px; border-radius:50%; background:var(--color-on-success-container);"></span> Parking
          </span>
          <span style="font-size:9px; font-weight:600; color:var(--color-on-surface-variant); background:var(--color-surface-dim); padding:2px 6px; border-radius:var(--radius-xs); display:inline-flex; align-items:center; gap:3px;">
            <span style="width:4px; height:4px; border-radius:50%; background:var(--color-on-success-container);"></span> Air Conditioning
          </span>
        </div>
      </div>

      <!-- Permanent Powered by Footer -->
      <div style="margin-top:auto; padding:10px 12px; background:var(--color-surface-container-low); border-top:1px solid var(--color-surface-dim); display:flex; align-items:center; justify-content:center; gap:5px; font-size:9.5px; color:var(--color-on-surface-variant);">
        ${Components.icon('lock', 11)}
        <span>${I18n.t('s07_sim_powered_by')} <strong>EzBookNow</strong></span>
      </div>
    `;
  }

  function setBrandColor(c) {
    if (!c) return;
    c = resolveColorToHex(c) || c;
    brandColor = c;
    const picker = document.getElementById('brand-color-picker');
    const hexInput = document.getElementById('brand-color-hex');
    const swatchPreview = document.getElementById('brand-color-swatch-preview');
    if (picker) picker.value = c;
    if (hexInput) hexInput.value = c;
    if (swatchPreview) swatchPreview.style.backgroundColor = c;

    const contrast = calculateContrastRatio(c);
    const container = document.getElementById('brand-contrast-container');
    if (container) container.innerHTML = renderContrastBadge(contrast);

    const helperContainer = document.getElementById('brand-contrast-helper');
    if (helperContainer) helperContainer.innerHTML = renderContrastHelper(contrast);

    const pills = document.querySelectorAll('.color-preset-pill');
    pills.forEach(p => {
      const active = (p.getAttribute('title') || '').toLowerCase().includes(c.toLowerCase()) ||
                     (p.getAttribute('aria-label') || '').toLowerCase().includes(c.toLowerCase()) ||
                     p.style.backgroundColor === c;
      p.classList.toggle('active', active);
      if (active) {
        p.innerHTML = `<span style="color:var(--color-inverse-on-surface); display:inline-flex; filter:drop-shadow(0 1px 1px color-mix(in srgb, var(--color-inverse-surface) 50%, transparent));">${Components.icon('check', 13)}</span>`;
      } else {
        p.innerHTML = '';
      }
    });

    updateSimulators();
  }

  function updateSimulators() {
    const content = renderMobileSimulatorContent();
    const viewport = document.getElementById('mobile-simulator-viewport');
    if (viewport) viewport.innerHTML = content;
    const modalViewport = document.getElementById('modal-simulator-viewport');
    if (modalViewport) modalViewport.innerHTML = content;
  }

  function setPreviewMode(mode) {
    mobilePreviewMode = mode;
    updateSimulators();
    const btns = document.querySelectorAll('.brand-settings-grid .btn-sm, #s07-mobile-preview-modal .btn-sm, .s07-simulator-desktop-container .btn-sm');
    btns.forEach(b => {
      const modeAttr = b.getAttribute('data-simulator-mode');
      const isU05 = modeAttr === 'u05' || b.innerText.includes('Shop Info') || b.innerText.includes('U-05');
      const isU01 = modeAttr === 'u01' || b.innerText.includes('Booking') || b.innerText.includes('Reserve') || b.innerText.includes('U-01');
      if (isU05) {
        b.style.background = mode === 'u05' ? 'var(--color-surface)' : 'transparent';
        b.style.color = mode === 'u05' ? 'var(--color-on-surface)' : 'var(--color-on-surface-variant)';
        b.style.boxShadow = mode === 'u05' ? '0 1px 2px color-mix(in srgb, var(--color-inverse-surface) 10%, transparent)' : 'none';
      } else if (isU01) {
        b.style.background = mode === 'u01' ? 'var(--color-surface)' : 'transparent';
        b.style.color = mode === 'u01' ? 'var(--color-on-surface)' : 'var(--color-on-surface-variant)';
        b.style.boxShadow = mode === 'u01' ? '0 1px 2px color-mix(in srgb, var(--color-inverse-surface) 10%, transparent)' : 'none';
      }
    });
  }

  function openMobilePreviewModal() {
    const existing = document.getElementById('s07-mobile-preview-modal');
    if (existing) existing.remove();

    const modalHtml = `
      <div id="s07-mobile-preview-modal" class="modal-backdrop" onclick="if(event.target===this) this.remove()" style="position:fixed; inset:0; z-index:9999; background:color-mix(in srgb, var(--color-on-surface) 60%, transparent); backdrop-filter:blur(4px); display:flex; align-items:center; justify-content:center; padding:16px; box-sizing:border-box;">
        <div class="modal" role="dialog" aria-modal="true" aria-labelledby="modal-preview-title" style="background:var(--color-surface); border-radius:var(--radius-xl); width:100%; max-width:390px; max-height:92vh; display:flex; flex-direction:column; overflow:hidden; box-shadow:0 20px 40px color-mix(in srgb, var(--color-inverse-surface) 25%, transparent); border:1px solid var(--color-outline-variant);">
          <!-- Modal Header -->
          <div style="padding:14px 18px; border-bottom:1px solid var(--color-outline-variant); display:flex; align-items:center; justify-content:space-between; background:var(--color-surface); flex-shrink:0;">
            <div style="display:flex; align-items:center; gap:8px;">
              <span style="color:var(--color-primary); display:inline-flex;">${Components.icon('smartphone', 16)}</span>
              <h3 id="modal-preview-title" style="margin:0; font-size:14px; font-weight:700; color:var(--color-on-surface);">${I18n.t('s07_sim_mobile_modal_title')}</h3>
            </div>
            <button type="button" class="btn btn-ghost btn-sm" onclick="document.getElementById('s07-mobile-preview-modal').remove()" aria-label="${I18n.t('close')}" style="width:32px; height:32px; padding:0; display:inline-flex; align-items:center; justify-content:center; border-radius:var(--radius-md); border:none; cursor:pointer;">
              ${Components.icon('x', 16)}
            </button>
          </div>

          <!-- Switcher Bar -->
          <div style="padding:10px 18px; background:var(--color-surface-container-low); border-bottom:1px solid var(--color-outline-variant); display:flex; align-items:center; justify-content:space-between; flex-shrink:0;">
            <span style="font-size:11.5px; font-weight:600; color:var(--color-on-surface-variant);">${I18n.t('s07_sim_preview_screen')}</span>
            <div style="display:inline-flex; background:var(--color-surface-container-high); padding:2px; border-radius:var(--radius-sm); gap:2px;">
              <button type="button" class="btn btn-sm" data-simulator-mode="u05" onclick="ScreenS07.setPreviewMode('u05')" style="height:26px; padding:0 10px; font-size:11px; font-weight:600; border-radius:var(--radius-xs); border:none; background:${mobilePreviewMode === 'u05' ? 'var(--color-surface)' : 'transparent'}; color:${mobilePreviewMode === 'u05' ? 'var(--color-on-surface)' : 'var(--color-on-surface-variant)'}; cursor:pointer;">
                Shop Info
              </button>
              <button type="button" class="btn btn-sm" data-simulator-mode="u01" onclick="ScreenS07.setPreviewMode('u01')" style="height:26px; padding:0 10px; font-size:11px; font-weight:600; border-radius:var(--radius-xs); border:none; background:${mobilePreviewMode === 'u01' ? 'var(--color-surface)' : 'transparent'}; color:${mobilePreviewMode === 'u01' ? 'var(--color-on-surface)' : 'var(--color-on-surface-variant)'}; cursor:pointer;">
                Booking
              </button>
            </div>
          </div>

          <!-- Modal Body: Smartphone Viewport -->
          <div style="padding:16px; overflow-y:auto; display:flex; justify-content:center; background:var(--color-on-surface); flex:1;">
            <div style="width:100%; max-width:320px; border-radius:var(--radius-2xl); border:6px solid var(--color-outline-variant); background:var(--color-surface); box-shadow:0 10px 25px color-mix(in srgb, var(--color-inverse-surface) 50%, transparent); overflow:hidden; display:flex; flex-direction:column;">
              <!-- Phone Status Bar -->
              <div style="background:var(--color-surface-container-low); height:18px; display:flex; align-items:center; justify-content:space-between; padding:0 12px; font-size:9.5px; font-weight:700; color:var(--color-on-surface-variant); border-bottom:1px solid var(--color-surface-dim); flex-shrink:0;">
                <span>9:41</span>
                <div style="width:40px; height:8px; background:var(--color-surface-container-high); border-radius:var(--radius-full);"></div>
                <div style="display:flex; align-items:center; gap:3px;">
                  <span>5G</span>
                  <span>100%</span>
                </div>
              </div>

              <!-- Viewport Content Container -->
              <div id="modal-simulator-viewport" style="display:flex; flex-direction:column; min-height:460px; background:var(--color-surface);">
                ${renderMobileSimulatorContent()}
              </div>
            </div>
          </div>

          <!-- Modal Footer -->
          <div style="padding:12px 18px; border-top:1px solid var(--color-outline-variant); background:var(--color-surface); display:flex; justify-content:flex-end; flex-shrink:0;">
            <button type="button" class="btn btn-primary btn-sm" onclick="document.getElementById('s07-mobile-preview-modal').remove()" style="height:36px; padding:0 16px; font-size:12.5px; font-weight:600; border-radius:var(--radius-md);">
              ${I18n.t('s07_sim_close_preview')}
            </button>
          </div>
        </div>
      </div>
    `;

    const div = document.createElement('div');
    div.innerHTML = modalHtml;
    document.body.appendChild(div.firstElementChild);
  }

  function openBrandImageFileChooser(options) {
    const { accept = 'image/png,image/webp,image/jpeg', maxSizeMB = 2, label = 'image', onSuccess } = options;
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = accept;
    input.style.display = 'none';
    document.body.appendChild(input);

    input.onchange = (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) {
        input.remove();
        return;
      }
      if (!file.type.startsWith('image/')) {
        showToast('error', I18n.t('s07_toast_invalid_file_type'), I18n.t('s07_toast_select_valid_img', { accept }));
        input.remove();
        return;
      }
      if (file.size > maxSizeMB * 1024 * 1024) {
        showToast('error', I18n.t('s07_toast_file_too_large'), I18n.t('s07_toast_file_exceeds', { label, max: maxSizeMB, size: (file.size / (1024 * 1024)).toFixed(1) }));
        input.remove();
        return;
      }

      const reader = new FileReader();
      reader.onload = (loadEv) => {
        const resultUrl = loadEv.target.result;
        if (typeof onSuccess === 'function') {
          onSuccess(resultUrl, file);
        }
        input.remove();
      };
      reader.onerror = () => {
        showToast('error', I18n.t('s07_toast_read_error'), I18n.t('s07_toast_read_failed', { label }));
        input.remove();
      };
      reader.readAsDataURL(file);
    };

    input.click();
  }

  function triggerBrandLogoUpload() {
    openBrandImageFileChooser({
      accept: 'image/png,image/webp,image/jpeg',
      maxSizeMB: 2,
      label: I18n.t('s07_brand_logo_noun'),
      onSuccess: (dataUrl) => {
        brandLogoUrl = dataUrl;
        const logoEl = document.getElementById('brand-logo-preview');
        if (logoEl) logoEl.src = brandLogoUrl;
        updateSimulators();
        showToast('success', I18n.t('s07_toast_logo_updated'), I18n.t('s07_toast_logo_updated_desc'));
      }
    });
  }

  function resetBrandLogo() {
    brandLogoUrl = Paths.image('glass_pavilion.png');
    const logoEl = document.getElementById('brand-logo-preview');
    if (logoEl) logoEl.src = brandLogoUrl;
    updateSimulators();
    showToast('info', I18n.t('s07_toast_logo_reset'), I18n.t('s07_toast_logo_reset_desc'));
  }

  function triggerBrandCoverUpload() {
    openBrandImageFileChooser({
      accept: 'image/png,image/webp,image/jpeg',
      maxSizeMB: 5,
      label: I18n.t('s07_cover_image_noun'),
      onSuccess: (dataUrl) => {
        brandCoverUrl = dataUrl;
        const coverEl = document.getElementById('brand-cover-preview');
        if (coverEl) coverEl.src = brandCoverUrl;
        updateSimulators();
        showToast('success', I18n.t('s07_toast_cover_updated'), I18n.t('s07_toast_cover_updated_desc'));
      }
    });
  }

  function useGalleryPhotoAsCover() {
    const activePhoto = uploadedPhotos[activePhotoIndex] || uploadedPhotos[0];
    if (activePhoto && activePhoto.url) {
      brandCoverUrl = activePhoto.url;
      const coverEl = document.getElementById('brand-cover-preview');
      if (coverEl) coverEl.src = brandCoverUrl;
      updateSimulators();
      showToast('success', I18n.t('s07_toast_cover_synced'), I18n.t('s07_toast_cover_synced_desc'));
    }
  }

  function resetBrandCover() {
    brandCoverUrl = Paths.image('glass_pavilion.png');
    const coverEl = document.getElementById('brand-cover-preview');
    if (coverEl) coverEl.src = brandCoverUrl;
    updateSimulators();
    showToast('info', I18n.t('s07_toast_cover_reset'), I18n.t('s07_toast_cover_reset_desc'));
  }

  function updatePolicyPreview() {}
  function setTestRole(role) {
    try {
      localStorage.setItem('shop_user_role', role);
    } catch (e) {}
    if (typeof Router !== 'undefined' && Router.authState && Router.authState.shop) {
      Router.authState.shop.role = role;
    }
    if (typeof showToast === 'function') {
      showToast('info', I18n.t('s07_toast_role_changed'), I18n.t('s07_toast_role_changed_desc', { role: role === 'shop_owner' ? I18n.t('s07_role_owner_desc') : I18n.t('s07_role_staff_desc') }));
    }
    render();
    if (typeof StateDock !== 'undefined') StateDock.refresh();
  }

  function fillMyanmarDemoData() {
    const rest = MockData.restaurants[0] || {};
    rest.name = 'The Glass Pavilion (မှန်နန်းတော်)';
    rest.description = 'Modern European & Asian Fusion dining with panoramic views of Inya Lake.';
    rest.email = 'info@glasspavilion-yangon.com';
    rest.area = 'Bahan';
    rest.address = '123 Inya Road, Bahan Township, Yangon';
    rest.address_mm = 'အမှတ် ၁၂၃၊ အင်းယားလမ်း၊ ဗဟန်းမြို့နယ်၊ ရန်ကုန်မြို့။';
    rest.latitude = 16.8194;
    rest.longitude = 96.1561;
    rest.facebook_url = 'https://facebook.com/glasspavilionyangon';

    phoneList = [
      { id: 'ph-1', number: '+95 9 450 000 000', label: 'Front Desk / Reservations', is_public: true },
      { id: 'ph-2', number: '+95 1 500 123', label: 'Office / Administration', is_public: false }
    ];

    if (typeof showToast === 'function') {
      showToast('success', I18n.t('s07_toast_mm_demo_applied'), I18n.t('s07_toast_mm_demo_desc'));
    }
    render();
    if (typeof StateDock !== 'undefined') StateDock.refresh();
  }

  function resetSettingsToDefault() {
    try {
      localStorage.removeItem('shop_user_role');
      localStorage.removeItem('s09_offline');
      localStorage.removeItem('s01_shop_status');
    } catch (e) {}

    if (typeof Router !== 'undefined' && Router.authState && Router.authState.shop) {
      Router.authState.shop.role = 'shop_owner';
    }

    const rest = MockData.restaurants[0] || {};
    rest.name = 'The Glass Pavilion';
    rest.description = 'Experience refined dining with signature seasonal dishes crafted by culinary masters.';
    rest.email = 'contact@glasspavilion.com';
    rest.area = 'Bahan';
    rest.address = '123 Inya Road, Bahan';
    rest.address_mm = 'အမှတ် ၁၂၃၊ အင်းယားလမ်း၊ ဗဟန်းမြို့နယ်၊ ရန်ကုန်မြို့။';
    rest.latitude = 16.8194;
    rest.longitude = 96.1561;
    rest.facebook_url = 'https://facebook.com/glasspavilion';
    rest.cancel_hours = 24;
    rest.cancel_fee_pct = 0;
    rest.auto_confirm = true;
    rest.no_show_grace_min = 60;
    rest.logo_url = Paths.image('glass_pavilion.png');
    rest.cover_image_url = Paths.image('glass_pavilion.png');
    rest.brand_color = getCssToken('--color-primary') || 'var(--color-primary)';
    brandLogoUrl = rest.logo_url;
    brandCoverUrl = rest.cover_image_url;
    brandColor = rest.brand_color;
    mobilePreviewMode = 'u05';

    initData(rest);

    if (typeof showToast === 'function') {
      showToast('success', I18n.t('s07_toast_settings_restored'), I18n.t('s07_toast_settings_restored_desc'));
    }
    render();
    if (typeof StateDock !== 'undefined') StateDock.refresh();
  }

  const demoStates = {
    screenId: 'S-07',
    title: 'Shop Information & Brand Settings (S-07) States',
    subtitle: 'Simulate Owner vs Staff permissions, shop statuses & offline queueing',
    currentState: () => {
      let isOff = false;
      try { isOff = localStorage.getItem('s09_offline') === 'true'; } catch (e) {}
      if (isOff) return 'offline';

      let role = 'shop_owner';
      try {
        if (typeof Router !== 'undefined' && Router.authState && Router.authState.shop) {
          role = Router.authState.shop.role || 'shop_owner';
        } else {
          role = localStorage.getItem('shop_user_role') || 'shop_owner';
        }
      } catch (e) {}
      if (role === 'shop_staff') return 'staff_view';

      let status = 'active';
      try { status = localStorage.getItem('s01_shop_status') || 'active'; } catch (e) {}
      return status;
    },
    actions: [
      {
        label: '1-Click Fill Myanmar Demo Data',
        icon: 'sparkles',
        primary: true,
        action: () => fillMyanmarDemoData()
      },
      {
        label: 'Jump to Profile Tab',
        icon: 'sliders',
        action: () => setTab('profile')
      },
      {
        label: 'Jump to Location Tab',
        icon: 'sliders',
        action: () => setTab('location')
      },
      {
        label: 'Jump to Menus & Media',
        icon: 'sliders',
        action: () => setTab('menus')
      },
      {
        label: 'Jump to Brand & Appearance',
        icon: 'sliders',
        action: () => setTab('brand')
      },
      {
        label: 'Toggle Network Mode',
        icon: 'refresh',
        action: () => {
          let isOff = false;
          try {
            isOff = localStorage.getItem('s09_offline') === 'true';
            localStorage.setItem('s09_offline', (!isOff).toString());
          } catch (e) {}
          if (typeof showToast === 'function') {
            showToast('info', !isOff ? 'Network Mode: Offline' : 'Network Mode: Online',
              !isOff ? 'Disconnected. Local changes queued locally.' : 'Connected. Real-time sync resumed.');
          }
          render();
          if (typeof StateDock !== 'undefined') StateDock.refresh();
        }
      },
      {
        label: 'Reset All Settings to Defaults',
        icon: 'refresh',
        action: () => resetSettingsToDefault()
      }
    ],
    states: [
      {
        id: 'active',
        label: 'Shop Owner (Full Edit & Save)',
        icon: 'check',
        apply: () => {
          try {
            localStorage.setItem('s09_offline', 'false');
            localStorage.setItem('s01_shop_status', 'active');
          } catch (e) {}
          setTestRole('shop_owner');
          if (typeof StateDock !== 'undefined') StateDock.refresh();
        }
      },
      {
        id: 'staff_view',
        label: 'Staff View (Partial-Edit / Locked)',
        icon: 'shield',
        apply: () => {
          try {
            localStorage.setItem('s09_offline', 'false');
          } catch (e) {}
          setTestRole('shop_staff');
          if (typeof StateDock !== 'undefined') StateDock.refresh();
        }
      },
      {
        id: 'approved',
        label: 'Approved (Preparation & Gatekeepers)',
        icon: 'settings',
        apply: () => {
          try {
            localStorage.setItem('s09_offline', 'false');
            localStorage.setItem('s01_shop_status', 'approved');
          } catch (e) {}
          setTestRole('shop_owner');
          if (typeof showToast === 'function') {
            showToast('info', 'Status: Approved', 'Shop is approved and undergoing gatekeeper checks.');
          }
          render();
          if (typeof StateDock !== 'undefined') StateDock.refresh();
        }
      },
      {
        id: 'suspended',
        label: 'Suspended (Protocol Alert)',
        icon: 'alertTriangle',
        apply: () => {
          try {
            localStorage.setItem('s09_offline', 'false');
            localStorage.setItem('s01_shop_status', 'suspended');
          } catch (e) {}
          setTestRole('shop_owner');
          if (typeof showToast === 'function') {
            showToast('warning', 'Status: Suspended', 'Shop operations suspended due to protocol alert.');
          }
          render();
          if (typeof StateDock !== 'undefined') StateDock.refresh();
        }
      },
      {
        id: 'offline',
        label: 'Offline Mode (Local Queue)',
        icon: 'alertTriangle',
        apply: () => {
          try {
            localStorage.setItem('s09_offline', 'true');
          } catch (e) {}
          if (typeof showToast === 'function') {
            showToast('warning', 'Offline Mode Activated', 'Network connection simulated offline.');
          }
          render();
          if (typeof StateDock !== 'undefined') StateDock.refresh();
        }
      }
    ],
    renderDiagnostics: () => {
      let isOff = false;
      let role = 'shop_owner';
      let status = 'active';
      try {
        isOff = localStorage.getItem('s09_offline') === 'true';
        if (typeof Router !== 'undefined' && Router.authState && Router.authState.shop) {
          role = Router.authState.shop.role || 'shop_owner';
        } else {
          role = localStorage.getItem('shop_user_role') || 'shop_owner';
        }
        status = localStorage.getItem('s01_shop_status') || 'active';
      } catch (e) {}
      const hasPublicPhone = (phoneList || []).some(p => p.is_public);
      const rest = (typeof MockData !== 'undefined' && MockData.restaurants) ? MockData.restaurants[0] : null;
      const coords = rest ? `${rest.latitude || 16.8194}, ${rest.longitude || 96.1561}` : '16.8194, 96.1561';

      return `
        <div style="display:flex;flex-direction:column;gap:4px;">
          <div>Active Role: <strong>${role === 'shop_owner' ? 'Store Owner (Full Edit)' : '<span style="color:var(--color-account-status-remanded);font-weight:700;">Store Staff (Locked)</span>'}</strong></div>
          <div>Shop Status: <strong style="color:var(--color-on-surface);text-transform:capitalize;">${status}</strong></div>
          <div>Active Tab: <strong style="text-transform:capitalize;">${currentTab || 'profile'}</strong></div>
          <div>Public Contact Phone: <strong>${hasPublicPhone ? '<span style="color:var(--color-on-success-container);font-weight:700;">Configured</span>' : '<span style="color:var(--color-error);font-weight:700;">Required (§3.19)</span>'}</strong></div>
          <div>Location Coordinates: <strong>${coords}</strong></div>
          <div>Network Mode: <strong>${isOff ? '<span style="display:inline-flex;align-items:center;gap:4px;color:var(--color-network-status-offline);"><span style="width:7px;height:7px;border-radius:50%;background:var(--color-network-status-offline);display:inline-block;"></span> Offline (Local Queue)</span>' : '<span style="display:inline-flex;align-items:center;gap:4px;color:var(--color-network-status-online);"><span style="width:7px;height:7px;border-radius:50%;background:var(--color-network-status-online);display:inline-block;"></span> Online (Realtime Sync)</span>'}</strong></div>
        </div>
      `;
    }
  };

  function saveAllSettings() {
    const nameInput = document.getElementById('shop-name');
    const name = nameInput ? nameInput.value.trim() : '';
    if (!name) {
      showToast('error', I18n.t('s07_toast_validation_error'), I18n.t('s07_toast_name_req'));
      setTab('profile');
      if (nameInput) nameInput.focus();
      return;
    }

    const hasPublicPhone = phoneList.some(p => p.is_public);
    if (!hasPublicPhone) {
      showToast('error', I18n.t('s07_toast_validation_error'), I18n.t('s07_toast_public_phone_req'));
      setTab('location');
      return;
    }

    const rest = MockData.restaurants[0] || {};
    rest.name = name;

    const descEl = document.getElementById('shop-desc-en');
    if (descEl) rest.description = descEl.value;

    const descMmEl = document.getElementById('shop-desc-mm');
    if (descMmEl) rest.description_mm = descMmEl.value;

    const emailEl = document.getElementById('shop-email');
    if (emailEl) rest.email = emailEl.value;

    const areaEl = document.getElementById('shop-area');
    if (areaEl) rest.area = areaEl.value;

    const addrEnEl = document.getElementById('shop-address-en');
    if (addrEnEl) rest.address = addrEnEl.value;

    const addrMmEl = document.getElementById('shop-address-mm');
    if (addrMmEl) rest.address_mm = addrMmEl.value;

    const latEl = document.getElementById('shop-lat');
    if (latEl) rest.latitude = parseFloat(latEl.value) || 16.8194;

    const lngEl = document.getElementById('shop-lng');
    if (lngEl) rest.longitude = parseFloat(lngEl.value) || 96.1561;

    const fbEl = document.getElementById('shop-facebook');
    if (fbEl) rest.facebook_url = fbEl.value;

    const igEl = document.getElementById('shop-instagram');
    if (igEl) rest.instagram_url = igEl.value;

    const autoConfirmEl = document.getElementById('shop-auto-confirm');
    if (autoConfirmEl) rest.auto_confirm = autoConfirmEl.checked;

    const graceVal = parseInt(document.getElementById('shop-no-show-grace')?.value, 10);
    if (!isNaN(graceVal)) {
      rest.no_show_grace_min = Math.max(0, Math.min(480, graceVal));
    }

    // Persist Contact Phone Numbers & Labels
    phoneList.forEach((p, idx) => {
      const labelInput = document.getElementById(`phone-label-${idx}`);
      if (labelInput) p.label = labelInput.value.trim();
    });
    rest.phoneList = [...phoneList];
    rest.phones = [...phoneList];

    // Persist Brand Settings (shops.logo_url, shops.cover_image_url, shops.brand_color)
    rest.logo_url = brandLogoUrl;
    rest.cover_image_url = brandCoverUrl;
    rest.brand_color = brandColor;

    // Persist to operation_logs (BD §3.19 Line 967, DB §3.26)
    if (typeof MockData !== 'undefined' && Array.isArray(MockData.auditLogs)) {
      const nowIso = (typeof MockData.getSimulatedNow === 'function')
        ? MockData.getSimulatedNow().toISOString()
        : new Date().toISOString();
      const userRole = (typeof Router !== 'undefined' && Router.getAuth && Router.getAuth().role) || 'shop_owner';
      const actorName = (typeof Router !== 'undefined' && Router.getAuth && Router.getAuth().name) || 'Shop Manager';
      MockData.auditLogs.unshift({
        id: `OPLOG-${Date.now()}`,
        created_at: nowIso,
        partition_name: `operation_logs_y${nowIso.slice(0, 4)}m${nowIso.slice(5, 7)}`,
        actor_type: userRole,
        actor_id: 'shop-owner-1',
        actor_name: actorName,
        action: 'UPDATE_SHOP_PROFILE',
        category: 'shop_settings',
        severity: 'info',
        shop_id: rest.id || 'r1',
        target_type: 'shops',
        target_id: rest.id || 'r1',
        target_name: rest.name || 'Store Profile',
        status: 'completed',
        timestamp: nowIso
      });
    }

    showToast('success', I18n.t('s07_toast_saved_title'), I18n.t('s07_toast_saved_desc'));
  }

  function openTaxCertificateDrawer() {
    const drawerHtml = `
      <div class="modal-backdrop" id="tax-cert-drawer" style="z-index:10001;" onclick="if(event.target===this)this.remove()">
        <div class="modal modal--md animate-scale-in" style="max-width:600px;" onclick="event.stopPropagation()">
          <div class="modal__header">
            <h3 class="modal__title flex items-center gap-2" style="font-size:15px; color:var(--color-primary);">
              ${Components.icon('fileText', 18)} ${I18n.t('s05_tax_cert_preview')}
            </h3>
            <button class="modal__close" onclick="document.getElementById('tax-cert-drawer').remove()">${Components.icon('x', 18)}</button>
          </div>
          <div class="modal__body flex flex-col gap-3">
            <div class="p-3" style="background:var(--color-surface-container-low); border:1px solid var(--color-outline-variant); border-radius:var(--radius-md); font-size:12px;">
              <div class="flex justify-between items-center mb-2">
                <strong>${I18n.t('s07_tax_ird_title')}</strong>
                <span class="badge badge--success">${Components.icon('checkCircle', 12)} ${I18n.t('s07_tax_active_verified')}</span>
              </div>
              <div class="grid grid-2 gap-2" style="font-size:11.5px; color:var(--color-on-surface-variant);">
                <div>${I18n.t('s07_tax_taxpayer')} <strong>The Glass Bistro Co., Ltd.</strong></div>
                <div>${I18n.t('s07_tax_tin')} <strong>CT-2024-99812-YGN</strong></div>
                <div>${I18n.t('s07_tax_issued')} <strong>2024-01-15</strong></div>
                <div>${I18n.t('s07_tax_expiry')} <strong>2025-01-14</strong></div>
              </div>
            </div>
            <!-- Document Scan Preview -->
            <div style="border:1px solid var(--color-surface-container-highest); border-radius:var(--radius-md); padding:16px; background:var(--color-surface); text-align:center; min-height:260px; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:8px;">
              <div style="width:64px; height:64px; border-radius:50%; background:var(--color-surface-dim); display:flex; align-items:center; justify-content:center; color:var(--color-primary-dim);">
                ${Components.icon('shield', 32)}
              </div>
              <div style="font-weight:700; color:var(--color-on-surface); font-size:14px;">${I18n.t('s07_tax_doc_title')}</div>
              <div style="font-size:12px; color:var(--color-on-surface-variant); max-width:380px;">
                ${I18n.t('s07_tax_doc_desc')}
              </div>
              <div class="badge badge--neutral" style="font-size:11px; margin-top:6px;">${I18n.t('s07_tax_doc_hash')} sha256:4a88f7...91e2</div>
            </div>
          </div>
          <div class="modal__footer flex justify-between items-center">
            <span style="font-size:11px; color:var(--color-on-surface-variant);">${I18n.t('s07_tax_format_footer')}</span>
            <button class="btn btn-secondary btn-sm" onclick="document.getElementById('tax-cert-drawer').remove()">${I18n.t('dismiss')}</button>
          </div>
        </div>
      </div>
    `;
    const div = document.createElement('div');
    div.innerHTML = drawerHtml;
    document.body.appendChild(div.firstElementChild);
  }

  function triggerTaxCertUpload() {
    let supportsWebP = false;
    try {
      if (typeof document !== 'undefined') {
        const canvas = document.createElement('canvas');
        canvas.width = 1;
        canvas.height = 1;
        supportsWebP = canvas.toDataURL('image/webp').startsWith('data:image/webp');
      }
    } catch (e) {
      supportsWebP = false;
    }

    const format = supportsWebP ? 'WebP' : 'JPEG';
    const fileName = supportsWebP ? 'tax_cert_2024_compressed.webp' : 'tax_cert_2024_compressed.jpg';

    if (supportsWebP) {
      showToast('info', I18n.t('s07_toast_webp_title'), I18n.t('s07_toast_webp_desc'));
    } else {
      showToast('info', I18n.t('s07_toast_jpeg_title'), I18n.t('s07_toast_jpeg_desc'));
    }

    setTimeout(() => {
      showToast('success', I18n.t('tax_cert_attached_title'), I18n.t('file_attached_msg', { file: fileName }));
    }, 600);
  }

  return {
    render,
    setTab,
    toggleCuisine,
    toggleMoreCuisines,
    setPrimaryCuisine,
    openCuisineModal,
    filterCuisineModal,
    toggleTempCuisine,
    setTempPrimaryCuisine,
    applyCuisineModal,
    toggleFacility,
    toggleMoreFacilities,
    openFacilitiesModal,
    filterFacilitiesModal,
    toggleTempFacility,
    applyFacilitiesModal,
    updatePhoneType,
    updatePhoneLabel,
    updatePhonePublic,
    deletePhone,
    togglePhoneListExpand,
    addPhoneModal,
    saveNewPhone,
    triggerMockUpload,
    openUploadPhotoModal,
    handleModalFileSelect,
    pickModalPreset,
    confirmModalUpload,
    triggerQRUpload,
    viewQRCodeModal,
    downloadQRCode,
    copyMerchantCode,
    confirmRemoveQR,
    executeRemoveQR,
    handleQRFileDrop,
    updateKBZMerchantCode,
    updateImageCaption,
    setCoverImage,
    deletePhoto,
    selectGalleryPhoto,
    prevGalleryPhoto,
    nextGalleryPhoto,
    togglePhotoMenu,
    setCoverFromMenu,
    deleteActivePhoto,
    updateActivePhotoCaption,
    setCoverPhoto,
    confirmDeletePhoto,
    deletePhotoByIndex,
    updatePhotoCaption,
    togglePublishMenu,
    addMenuItem,
    editMenuItem,
    saveMenuItem,
    deleteMenuItem,
    handleMenuPhotoFile,
    handleMenuPhotoDrop,
    setPresetMenuPhoto,
    removeMenuPhoto,
    updatePolicyPreview,
    setTestRole,
    fillMyanmarDemoData,
    resetSettingsToDefault,
    demoStates,
    saveAllSettings,
    openTaxCertificateDrawer,
    triggerTaxCertUpload,
    openMapPinModal,
    selectTownshipPreset,
    updateModalPinBadge,
    applyModalCoordinates,
    toggleCategoryExpand,
    handleMenuSearch,
    toggleGroupingMode,
    toggleItemAvailability,
    setBrandColor,
    setPreviewMode,
    selectSimulatorDate,
    selectSimulatorParty,
    selectSimulatorTime,
    updateSimulators,
    triggerBrandLogoUpload,
    resetBrandLogo,
    triggerBrandCoverUpload,
    useGalleryPhotoAsCover,
    resetBrandCover,
    openMobilePreviewModal,
    setTab
  };
})();

if (typeof window !== 'undefined') {
  window.ScreenS07 = ScreenS07;
  window.ScreenS07ShopInfo = ScreenS07;
  if (typeof window.ScreenS05 === 'undefined') {
    window.ScreenS05 = ScreenS07; // Backwards-compatibility alias
  }
}

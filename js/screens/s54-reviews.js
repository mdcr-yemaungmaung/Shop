/* ============================================================
   EzBookNow Screen S-19 — Reviews Management & Response Console
   Architecture: Master-Detail Reputation Hub & AI Response Studio
   Design Standard: Kinetic Glass (Shop Portal)
   Breakpoints: 360px (Mobile) / 768px (Tablet) / 1024px+ (Desktop)
   ============================================================ */

const ScreenS19 = (() => {
  let activeFilter = 'all'; // 'all' | 'unreplied' | 'stars_5' | 'stars_3_4' | 'stars_1_2'
  let searchQuery = '';
  let sortBy = 'newest'; // 'newest' | 'oldest' | 'highest_rating' | 'lowest_rating'
  let selectedReviewId = null;
  let isEditingReply = false;
  let isMobileDrawerOpen = false;
  let visibleCount = 10;
  let isMobileSearchOpen = false;
  let activeLightboxPhoto = null;

  const PAGE_SIZE = 10;

  // Initialize or ensure default review data in MockData
  function ensureReviewData() {
    if (!MockData.reviews || MockData.reviews.length === 0) {
      // 40 comprehensive realistic customer reviews for EzBookNow Shop Portal
// Including Myanmar & International guests, 5★, 4★, 3★, 2★, 1★, spend, dishes, and curated dining photography

MockData.reviews = [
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
    }
  }

  function getSentiment(rating) {
    if (rating >= 4) return 'positive';
    if (rating === 3) return 'neutral';
    return 'critical';
  }

  function getInitials(name) {
    if (!name) return 'GS';
    const parts = name.trim().split(/\s+/);
    if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function getFilteredAndSortedList() {
    ensureReviewData();
    let list = [...MockData.reviews];

    // Filter by channel / rating
    if (activeFilter === 'unreplied') {
      list = list.filter(r => !r.reply);
    } else if (activeFilter === 'photos') {
      list = list.filter(r => r.photos && r.photos.length > 0);
    } else if (activeFilter === 'stars_5') {
      list = list.filter(r => r.rating === 5);
    } else if (activeFilter === 'stars_3_4') {
      list = list.filter(r => r.rating >= 3 && r.rating <= 4);
    } else if (activeFilter === 'stars_1_2') {
      list = list.filter(r => r.rating <= 2);
    }

    // Filter by search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter(r => {
        const nameMatch = (r.userName || '').toLowerCase().includes(q);
        const commentMatch = (r.comment || '').toLowerCase().includes(q);
        const resMatch = (r.reservationId || '').toLowerCase().includes(q);
        const dishMatch = (r.dishes || []).some(d => d.toLowerCase().includes(q));
        return nameMatch || commentMatch || resMatch || dishMatch;
      });
    }

    // Sorting
    list.sort((a, b) => {
      if (sortBy === 'newest') return new Date(b.date) - new Date(a.date);
      if (sortBy === 'oldest') return new Date(a.date) - new Date(b.date);
      if (sortBy === 'highest_rating') return b.rating - a.rating || new Date(b.date) - new Date(a.date);
      if (sortBy === 'lowest_rating') return a.rating - b.rating || new Date(b.date) - new Date(a.date);
      return 0;
    });

    return list;
  }

  // --- Render Response Studio (Shared between Desktop Console & Mobile Sheet) ---
  function renderResponseStudio(review, isDesktop = true) {
    if (!review) {
      return `
        <div class="s19-studio-empty">
          <div style="width:52px; height:52px; border-radius:var(--radius-full); background:var(--color-surface-dim); border:1px solid var(--color-surface-container-high); display:flex; align-items:center; justify-content:center; color:var(--color-outline);">
            ${Components.icon('messageSquare', 24)}
          </div>
          <h3 style="font-size:16px; font-weight:700; color:var(--color-on-surface); margin:0;">
            Select a Review
          </h3>
          <p style="font-size:13px; color:var(--color-outline); max-width:280px; margin:0; line-height:1.5;">
            Choose any guest review from the left queue to inspect dining history and compose an AI-assisted response.
          </p>
        </div>
      `;
    }

    const sent = getSentiment(review.rating);
    const sentBadge = sent === 'positive'
      ? `<span class="s19-badge-verified" style="background:var(--color-success-container); color:var(--color-on-success-container);">${Components.icon('smile', 12)} Positive Experience</span>`
      : (sent === 'neutral'
        ? `<span class="s19-badge-verified" style="background:var(--color-surface-dim); color:var(--color-on-surface-variant);">${Components.icon('minus', 12)} Neutral Feedback</span>`
        : `<span class="s19-badge-verified" style="background:rgba(239, 68, 68, 0.12); color:var(--color-error);">${Components.icon('alertCircle', 12)} Service Recovery Needed</span>`);

    const hasReply = !!review.reply;
    const showComposer = !hasReply || isEditingReply;

    // Aspects display
    const aspects = review.aspects || {
      food: review.rating >= 4 ? '5★ High Quality' : '3★ Moderate',
      service: review.rating >= 4 ? '5★ Attentive' : '2★ Attention Required',
      timing: 'Standard',
      ambience: 'Fine Dining Atmosphere'
    };

    return `
      <div class="s19-studio-scroll">
        <!-- Guest Profile & Rating Header -->
        <div style="display:flex; align-items:flex-start; justify-content:space-between; gap:16px; flex-wrap:wrap;">
          <div style="display:flex; align-items:center; gap:14px;">
            <div class="s19-card-avatar" style="width:48px; height:48px; font-size:17px; background:var(--color-surface-dim); color:var(--color-primary); border-color:var(--color-surface-container-high);">
              ${getInitials(review.userName)}
            </div>
            <div>
              <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                <h3 style="font-size:17px; font-weight:700; color:var(--color-on-surface); margin:0;">
                  ${review.userName}
                </h3>
                <span class="s19-badge-verified s19-badge-verified--icon-only" title="Verified Dining Guest" aria-label="Verified Dining Guest">
                  ${Components.icon('check', 11)}
                </span>
                ${sentBadge}
              </div>
              <div style="display:flex; align-items:center; gap:8px; margin-top:4px;">
                <div style="display:inline-flex; align-items:center; gap:2px; color:var(--color-primary);">
                  ${Components.starRating(review.rating)}
                </div>
                <span style="font-size:12px; color:var(--color-outline);">
                  • Reviewed on ${MockData.formatDate(review.date)}
                </span>
              </div>
            </div>
          </div>

          <div style="display:flex; align-items:center; gap:8px;">
            <button type="button" class="btn btn-secondary btn-sm" onclick="Router.navigate('/shop/customers')" style="display:inline-flex; align-items:center; gap:5px; font-size:12px;">
              ${Components.icon('user', 13)}
              <span>Guest CRM</span>
            </button>
            ${!isDesktop ? `
              <button type="button" class="btn btn-ghost btn-sm" onclick="ScreenS19.closeDrawer()" aria-label="Close studio">
                ${Components.icon('x', 18)}
              </button>
            ` : ''}
          </div>
        </div>

        <!-- Dining Context Grid -->
        <div>
          <div class="s19-studio-section-title" style="margin-bottom:10px;">
            ${Components.icon('coffee', 14)} Verified Dining Context
          </div>
          <div class="s19-drawer__meta-grid">
            <div class="s19-drawer__meta-item">
              <span class="s19-drawer__meta-label">Reservation</span>
              <span class="s19-drawer__meta-value" style="font-family:monospace; color:var(--color-primary); cursor:pointer;" onclick="Router.navigate('/shop/ledger')">
                ${review.reservationId || 'Walk-in'} ↗
              </span>
            </div>
            <div class="s19-drawer__meta-item">
              <span class="s19-drawer__meta-label">Visit Date</span>
              <span class="s19-drawer__meta-value">${review.visitDate ? MockData.formatDate(review.visitDate) : MockData.formatDate(review.date)}</span>
            </div>
            <div class="s19-drawer__meta-item">
              <span class="s19-drawer__meta-label">Table & Seating</span>
              <span class="s19-drawer__meta-value">${review.table || 'Standard Table'}</span>
            </div>
            <div class="s19-drawer__meta-item">
              <span class="s19-drawer__meta-label">Party Size</span>
              <span class="s19-drawer__meta-value">${review.guests ? `${review.guests} Guests` : '2 Guests'}</span>
            </div>
            <div class="s19-drawer__meta-item">
              <span class="s19-drawer__meta-label">Total Spend</span>
              <span class="s19-drawer__meta-value" style="color:var(--color-primary); font-weight:700;">${review.spend || '—'}</span>
            </div>
            <div class="s19-drawer__meta-item">
              <span class="s19-drawer__meta-label">Channel</span>
              <span class="s19-drawer__meta-value">Direct Booking</span>
            </div>
          </div>
        </div>

        <!-- Ordered Dishes -->
        ${(review.dishes && review.dishes.length > 0) ? `
          <div>
            <div class="s19-studio-section-title" style="margin-bottom:8px;">
              ${Components.icon('utensils', 14)} Ordered Dishes
            </div>
            <div class="s19-card-dishes">
              ${review.dishes.map(d => `
                <span class="s19-dish-tag">
                  ${Components.icon('check', 11)} ${d}
                </span>
              `).join('')}
            </div>
          </div>
        ` : ''}

        <!-- Aspect Sentiment Signals -->
        <div>
          <div class="s19-studio-section-title" style="margin-bottom:8px;">
            ${Components.icon('activity', 14)} Operational Aspect Signals
          </div>
          <div class="s19-aspect-chips">
            <span class="s19-aspect-chip ${review.rating >= 4 ? 's19-aspect-chip--positive' : ''}">
              ${Components.icon('checkCircle', 12)} Food: ${aspects.food}
            </span>
            <span class="s19-aspect-chip ${review.rating >= 4 ? 's19-aspect-chip--positive' : 's19-aspect-chip--warning'}">
              ${Components.icon(review.rating >= 4 ? 'checkCircle' : 'alertCircle', 12)} Service: ${aspects.service}
            </span>
            <span class="s19-aspect-chip">
              ${Components.icon('clock', 12)} Timing: ${aspects.timing}
            </span>
            <span class="s19-aspect-chip">
              ${Components.icon('home', 12)} Space: ${aspects.ambience}
            </span>
          </div>
        </div>

        <!-- Customer Review Statement -->
        <div>
          <div class="s19-studio-section-title" style="margin-bottom:8px;">
            ${Components.icon('messageSquare', 14)} Guest Statement
          </div>
          <div class="s19-drawer__review-box" style="font-size:14px; line-height:1.6; color:var(--color-on-surface);">
            "${review.comment}"
          </div>
        </div>

        <!-- Customer Attached Dining Photos -->
        ${(review.photos && review.photos.length > 0) ? `
          <div>
            <div class="s19-studio-section-title" style="margin-bottom:8px; justify-content:space-between;">
              <div style="display:flex; align-items:center; gap:8px;">
                ${Components.icon('image', 14)} Guest Photos (${review.photos.length})
              </div>
              <span class="s19-photo-badge">
                ${Components.icon('camera', 11)} Customer Verified
              </span>
            </div>
            <div class="s19-photo-gallery">
              ${review.photos.map((photoUrl, idx) => `
                <div class="s19-photo-card" onclick="ScreenS19.openPhotoLightbox('${photoUrl}', '${(review.userName || 'Guest').replace(/'/g, "\\'")}')" title="Click to enlarge photo">
                  <img src="${photoUrl}" alt="Guest dining photo ${idx + 1}" loading="lazy" />
                  <div class="s19-photo-zoom-hint">
                    ${Components.icon('maximize2', 18)}
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
        ` : ''}

        <!-- Response Console Studio -->
        <div style="border-top:1px solid var(--color-surface-container-high); padding-top:16px;">
          <div class="s19-studio-section-title" style="margin-bottom:12px; justify-content:space-between;">
            <div style="display:flex; align-items:center; gap:8px;">
              ${Components.icon('send', 14)} Public Response Studio
            </div>
            ${hasReply && !isEditingReply ? `
              <span class="s19-status-tag s19-status-tag--replied">
                ${Components.icon('check', 12)} Published ${review.repliedAt ? MockData.formatDate(review.repliedAt) : ''}
              </span>
            ` : `
              <span class="s19-status-tag s19-status-tag--needs-reply">
                ${Components.icon('clock', 12)} Response Required
              </span>
            `}
          </div>

          ${hasReply && !isEditingReply ? `
            <!-- Published Response Card -->
            <div class="s19-published-card">
              <div class="s19-published-header">
                <div class="s19-published-author">
                  <div style="width:24px; height:24px; border-radius:50%; background:var(--color-primary); color:var(--color-on-primary); display:flex; align-items:center; justify-content:center; font-size:11px;">
                    ${Components.icon('award', 13)}
                  </div>
                  <span>Executive Management</span>
                  <span style="font-size:11.5px; font-weight:400; color:var(--color-outline);">
                    • ${MockData.formatDate(review.repliedAt)}
                  </span>
                </div>
                <div style="display:flex; align-items:center; gap:6px;">
                  <button type="button" class="btn btn-ghost btn-sm py-1 px-2" style="font-size:12px; color:var(--color-primary);" onclick="ScreenS19.startEditReply()">
                    ${Components.icon('edit2', 12)} Edit
                  </button>
                  <button type="button" class="btn btn-ghost btn-sm py-1 px-2" style="font-size:12px; color:var(--color-error);" onclick="ScreenS19.deleteReply('${review.id}')">
                    ${Components.icon('trash2', 12)}
                  </button>
                </div>
              </div>
              <div style="font-size:13.5px; line-height:1.55; color:var(--color-on-surface-variant);">
                "${review.reply}"
              </div>
            </div>
          ` : `
            <!-- Reply Composer -->
            <div class="s19-composer-box">
              <div style="display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:8px;">
                <span style="font-size:12px; font-weight:600; color:var(--color-on-surface-variant); display:flex; align-items:center; gap:6px;">
                  ${Components.icon('sparkles', 13)} AI Smart Reply Tones:
                </span>
                <div class="s19-ai-tones-bar">
                  <button type="button" class="s19-tone-btn" onclick="ScreenS19.applyAiTone('grateful', '${review.userName.replace(/'/g, "\\'")}')">
                    ${Components.icon('heart', 12)} Gracious
                  </button>
                  <button type="button" class="s19-tone-btn" onclick="ScreenS19.applyAiTone('warm', '${review.userName.replace(/'/g, "\\'")}')">
                    ${Components.icon('sparkles', 12)} Warm & Friendly
                  </button>
                  <button type="button" class="s19-tone-btn" onclick="ScreenS19.applyAiTone('apology', '${review.userName.replace(/'/g, "\\'")}')">
                    ${Components.icon('shieldAlert', 12)} Recovery Apology
                  </button>
                  <button type="button" class="s19-tone-btn" onclick="ScreenS19.applyAiTone('vip', '${review.userName.replace(/'/g, "\\'")}')">
                    ${Components.icon('award', 12)} VIP Re-invite
                  </button>
                </div>
              </div>

              <textarea id="s19-console-reply-text" 
                        class="s19-composer-textarea"
                        placeholder="Write a personalized, professional public response to ${review.userName}..."
                        rows="4"
                        oninput="ScreenS19.handleReplyInput(this)">${review.reply || ''}</textarea>

              <div style="display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:10px;">
                <div style="display:flex; align-items:center; gap:12px; flex-wrap:wrap;">
                  <span style="font-size:11.5px; color:var(--color-outline);">
                    Responses appear publicly on your booking profile & notification emails.
                  </span>
                  <span id="s19-char-counter" class="s19-char-counter ${(review.reply || '').length > 500 ? 's19-char-counter--over' : ''}">
                    ${(review.reply || '').length} / 500
                  </span>
                </div>

                <div style="display:flex; align-items:center; gap:8px;">
                  ${isEditingReply ? `
                    <button type="button" class="btn btn-outline btn-sm" onclick="ScreenS19.cancelEditReply()">
                      Cancel
                    </button>
                  ` : ''}
                  <button type="button" class="btn btn-primary btn-sm" onclick="ScreenS19.submitConsoleReply('${review.id}')" style="display:inline-flex; align-items:center; gap:6px;">
                    ${Components.icon('send', 13)} Publish Public Reply
                  </button>
                </div>
              </div>
            </div>
          `}
        </div>
      </div>
    `;
  }

  // --- 3-Tier Kinetic Glass Drawer (< 1024px screens) ---
  function renderDrawer() {
    if (!isMobileDrawerOpen || !selectedReviewId) {
      document.body.classList.remove('s19-drawer-open');
      return '';
    }

    const review = MockData.reviews.find(r => r.id === selectedReviewId);
    if (!review) {
      document.body.classList.remove('s19-drawer-open');
      return '';
    }

    const sent = getSentiment(review.rating);
    const sentBadge = sent === 'positive'
      ? `<span class="s19-badge-verified" style="background:var(--color-success-container); color:var(--color-on-success-container);">${Components.icon('smile', 11)} Positive</span>`
      : (sent === 'neutral'
        ? `<span class="s19-badge-verified" style="background:var(--color-surface-dim); color:var(--color-on-surface-variant);">${Components.icon('minus', 11)} Neutral</span>`
        : `<span class="s19-badge-verified" style="background:rgba(239, 68, 68, 0.12); color:var(--color-error);">${Components.icon('alertCircle', 11)} Recovery</span>`);

    const hasReply = !!review.reply;
    const aspects = review.aspects || {
      food: review.rating >= 4 ? '5★ High Quality' : '3★ Moderate',
      service: review.rating >= 4 ? '5★ Attentive' : '2★ Attention Required',
      timing: 'Standard',
      ambience: 'Fine Dining Atmosphere'
    };

    return `
      <div class="s19-drawer-backdrop active" onclick="ScreenS19.closeDrawer()">
        <div class="s19-drawer" onclick="event.stopPropagation();">
          <div class="s19-drawer-handle"></div>

          <!-- Tier 1: Fixed Sticky Header -->
          <div class="s19-drawer__header">
            <div style="display:flex; align-items:center; gap:12px; min-width:0; flex:1;">
              <div class="s19-card-avatar" style="width:40px; height:40px; font-size:14px; flex-shrink:0; background:var(--color-surface-dim); color:var(--color-primary); border-color:var(--color-surface-container-high);">
                ${getInitials(review.userName)}
              </div>
              <div style="min-width:0; flex:1;">
                <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
                  <h3 style="font-size:15px; font-weight:700; color:var(--color-on-surface); margin:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">
                    ${review.userName}
                  </h3>
                  <span class="s19-badge-verified s19-badge-verified--icon-only" title="Verified Dining Guest" aria-label="Verified Dining Guest">
                    ${Components.icon('check', 11)}
                  </span>
                  ${sentBadge}
                </div>
                <div style="display:flex; align-items:center; gap:6px; margin-top:2px;">
                  <div style="display:inline-flex; align-items:center; gap:2px; color:var(--color-primary);">
                    ${Components.starRating(review.rating)}
                  </div>
                  <span style="font-size:11px; color:var(--color-outline);">
                    • ${MockData.formatDate(review.date)}
                  </span>
                </div>
              </div>
            </div>

            <div style="display:flex; align-items:center; gap:6px; flex-shrink:0;">
              <button type="button" class="btn btn-secondary btn-sm" onclick="ScreenS19.closeDrawer(); Router.navigate('/shop/customers');" style="display:inline-flex; align-items:center; gap:5px; font-size:12px; padding:6px 10px;">
                ${Components.icon('user', 13)}
                <span class="hide-mobile">Guest CRM</span>
              </button>
              <button type="button" class="btn btn-ghost btn-sm" onclick="ScreenS19.closeDrawer()" aria-label="Close review details" style="padding:6px 8px; border-radius:var(--radius-full);">
                ${Components.icon('x', 18)}
              </button>
            </div>
          </div>

          <!-- Tier 2: Scrollable Middle Body -->
          <div class="s19-drawer__body">
            <!-- Dining Context Grid -->
            <div>
              <div class="s19-studio-section-title" style="margin-bottom:8px;">
                ${Components.icon('coffee', 14)} Verified Dining Context
              </div>
              <div class="s19-drawer__meta-grid">
                <div class="s19-drawer__meta-item">
                  <span class="s19-drawer__meta-label">Reservation</span>
                  <span class="s19-drawer__meta-value" style="font-family:monospace; color:var(--color-primary); cursor:pointer;" onclick="ScreenS19.closeDrawer(); Router.navigate('/shop/ledger');">
                    ${review.reservationId || 'Walk-in'} ↗
                  </span>
                </div>
                <div class="s19-drawer__meta-item">
                  <span class="s19-drawer__meta-label">Visit Date</span>
                  <span class="s19-drawer__meta-value">${review.visitDate ? MockData.formatDate(review.visitDate) : MockData.formatDate(review.date)}</span>
                </div>
                <div class="s19-drawer__meta-item">
                  <span class="s19-drawer__meta-label">Table & Seating</span>
                  <span class="s19-drawer__meta-value">${review.table || 'Standard Table'}</span>
                </div>
                <div class="s19-drawer__meta-item">
                  <span class="s19-drawer__meta-label">Party Size</span>
                  <span class="s19-drawer__meta-value">${review.guests ? `${review.guests} Guests` : '2 Guests'}</span>
                </div>
                <div class="s19-drawer__meta-item">
                  <span class="s19-drawer__meta-label">Total Spend</span>
                  <span class="s19-drawer__meta-value" style="color:var(--color-primary); font-weight:700;">${review.spend || '—'}</span>
                </div>
                <div class="s19-drawer__meta-item">
                  <span class="s19-drawer__meta-label">Channel</span>
                  <span class="s19-drawer__meta-value">Direct Booking</span>
                </div>
              </div>
            </div>

            <!-- Ordered Dishes -->
            ${(review.dishes && review.dishes.length > 0) ? `
              <div>
                <div class="s19-studio-section-title" style="margin-bottom:8px;">
                  ${Components.icon('utensils', 14)} Ordered Dishes
                </div>
                <div class="s19-card-dishes">
                  ${review.dishes.map(d => `
                    <span class="s19-dish-tag">
                      ${Components.icon('check', 11)} ${d}
                    </span>
                  `).join('')}
                </div>
              </div>
            ` : ''}

            <!-- Aspect Sentiment Signals -->
            <div>
              <div class="s19-studio-section-title" style="margin-bottom:8px;">
                ${Components.icon('activity', 14)} Operational Aspect Signals
              </div>
              <div class="s19-aspect-chips">
                <span class="s19-aspect-chip ${review.rating >= 4 ? 's19-aspect-chip--positive' : ''}">
                  ${Components.icon('checkCircle', 12)} Food: ${aspects.food}
                </span>
                <span class="s19-aspect-chip ${review.rating >= 4 ? 's19-aspect-chip--positive' : 's19-aspect-chip--warning'}">
                  ${Components.icon(review.rating >= 4 ? 'checkCircle' : 'alertCircle', 12)} Service: ${aspects.service}
                </span>
                <span class="s19-aspect-chip">
                  ${Components.icon('clock', 12)} Timing: ${aspects.timing}
                </span>
                <span class="s19-aspect-chip">
                  ${Components.icon('home', 12)} Space: ${aspects.ambience}
                </span>
              </div>
            </div>

            <!-- Customer Review Statement -->
            <div>
              <div class="s19-studio-section-title" style="margin-bottom:8px;">
                ${Components.icon('messageSquare', 14)} Guest Statement
              </div>
              <div class="s19-drawer__review-box" style="font-size:14px; line-height:1.6; color:var(--color-on-surface);">
                "${review.comment}"
              </div>
            </div>

            <!-- Customer Attached Dining Photos -->
            ${(review.photos && review.photos.length > 0) ? `
              <div>
                <div class="s19-studio-section-title" style="margin-bottom:8px; justify-content:space-between;">
                  <div style="display:flex; align-items:center; gap:8px;">
                    ${Components.icon('image', 14)} Guest Photos (${review.photos.length})
                  </div>
                  <span class="s19-photo-badge">
                    ${Components.icon('camera', 11)} Customer Verified
                  </span>
                </div>
                <div class="s19-photo-gallery">
                  ${review.photos.map((photoUrl, idx) => `
                    <div class="s19-photo-card" onclick="ScreenS19.openPhotoLightbox('${photoUrl}', '${(review.userName || 'Guest').replace(/'/g, "\\'")}')" title="Click to enlarge photo">
                      <img src="${photoUrl}" alt="Guest dining photo ${idx + 1}" loading="lazy" />
                      <div class="s19-photo-zoom-hint">
                        ${Components.icon('maximize2', 18)}
                      </div>
                    </div>
                  `).join('')}
                </div>
              </div>
            ` : ''}

            <!-- If Published Response Already Exists -->
            ${hasReply && !isEditingReply ? `
              <div>
                <div class="s19-studio-section-title" style="margin-bottom:8px;">
                  ${Components.icon('checkCircle', 14)} Published Management Response
                </div>
                <div class="s19-published-card">
                  <div class="s19-published-header">
                    <div class="s19-published-author">
                      <div style="width:24px; height:24px; border-radius:50%; background:var(--color-primary); color:var(--color-on-primary); display:flex; align-items:center; justify-content:center; font-size:11px;">
                        ${Components.icon('award', 13)}
                      </div>
                      <span>Executive Management</span>
                      <span style="font-size:11.5px; font-weight:400; color:var(--color-outline);">
                        • ${MockData.formatDate(review.repliedAt)}
                      </span>
                    </div>
                  </div>
                  <div style="font-size:13.5px; line-height:1.55; color:var(--color-on-surface-variant);">
                    "${review.reply}"
                  </div>
                </div>
              </div>
            ` : ''}
          </div>

          <!-- Tier 3: Fixed Sticky Action Footer -->
          <div class="s19-drawer__footer">
            ${hasReply && !isEditingReply ? `
              <div style="display:flex; align-items:center; justify-content:space-between; width:100%; flex-wrap:wrap; gap:8px;">
                <span class="s19-status-tag s19-status-tag--replied">
                  ${Components.icon('check', 12)} Replied & Published
                </span>
                <div style="display:flex; align-items:center; gap:8px;">
                  <button type="button" class="btn btn-secondary btn-sm" onclick="ScreenS19.startEditReply()" style="display:inline-flex; align-items:center; gap:5px;">
                    ${Components.icon('edit2', 12)} Edit Reply
                  </button>
                  <button type="button" class="btn btn-ghost btn-sm" onclick="ScreenS19.deleteReply('${review.id}')" style="color:var(--color-error); display:inline-flex; align-items:center; gap:4px;">
                    ${Components.icon('trash2', 12)} Remove
                  </button>
                </div>
              </div>
            ` : `
              <div class="s19-composer-box" style="margin:0; border:none; background:transparent; padding:0; display:flex; flex-direction:column; gap:10px; width:100%;">
                <div style="display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:6px;">
                  <span style="font-size:11.5px; font-weight:600; color:var(--color-on-surface-variant); display:flex; align-items:center; gap:5px;">
                    ${Components.icon('sparkles', 12)} AI Smart Reply Tones:
                  </span>
                  <div class="s19-ai-tones-bar">
                    <button type="button" class="s19-tone-btn" onclick="ScreenS19.applyAiTone('grateful', '${review.userName.replace(/'/g, "\\'")}')">
                      ${Components.icon('heart', 11)} Gracious
                    </button>
                    <button type="button" class="s19-tone-btn" onclick="ScreenS19.applyAiTone('warm', '${review.userName.replace(/'/g, "\\'")}')">
                      ${Components.icon('sparkles', 11)} Warm
                    </button>
                    <button type="button" class="s19-tone-btn" onclick="ScreenS19.applyAiTone('apology', '${review.userName.replace(/'/g, "\\'")}')">
                      ${Components.icon('shieldAlert', 11)} Apology
                    </button>
                    <button type="button" class="s19-tone-btn" onclick="ScreenS19.applyAiTone('vip', '${review.userName.replace(/'/g, "\\'")}')">
                      ${Components.icon('award', 11)} VIP
                    </button>
                  </div>
                </div>

                <textarea id="s19-drawer-reply-text" 
                          class="s19-composer-textarea"
                          placeholder="Write a personalized, professional public response to ${review.userName}..."
                          rows="3"
                          oninput="ScreenS19.handleReplyInput(this)">${review.reply || ''}</textarea>

                <div style="display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:8px;">
                  <span id="s19-char-counter" class="s19-char-counter ${(review.reply || '').length > 500 ? 's19-char-counter--over' : ''}">
                    ${(review.reply || '').length} / 500
                  </span>

                  <div style="display:flex; align-items:center; gap:8px;">
                    ${isEditingReply ? `
                      <button type="button" class="btn btn-outline btn-sm" onclick="ScreenS19.cancelEditReply()">
                        Cancel
                      </button>
                    ` : ''}
                    <button type="button" class="btn btn-primary btn-sm" onclick="ScreenS19.submitConsoleReply('${review.id}')" style="display:inline-flex; align-items:center; gap:6px;">
                      ${Components.icon('send', 13)} Publish Public Reply
                    </button>
                  </div>
                </div>
              </div>
            `}
          </div>
        </div>
      </div>
    `;
  }

  function render() {
    ensureReviewData();

    const all = MockData.reviews;
    const filteredAndSorted = getFilteredAndSortedList();
    const visible = filteredAndSorted.slice(0, visibleCount);
    const hasMore = filteredAndSorted.length > visibleCount;

    // Ensure selected review ID is set
    if (!selectedReviewId && filteredAndSorted.length > 0) {
      selectedReviewId = filteredAndSorted[0].id;
    }

    const selectedReview = all.find(r => r.id === selectedReviewId) || filteredAndSorted[0] || null;

    // Calculate Operational Metrics
    const totalCount = all.length;
    const unrepliedCount = all.filter(r => !r.reply).length;
    const avgScore = totalCount > 0
      ? (all.reduce((acc, r) => acc + r.rating, 0) / totalCount).toFixed(1)
      : '0.0';
    const responseRate = totalCount > 0
      ? Math.round(((totalCount - unrepliedCount) / totalCount) * 100)
      : 100;
    const criticalCount = all.filter(r => r.rating <= 2).length;
    const photoCount = all.filter(r => r.photos && r.photos.length > 0).length;

    // Rating star counts
    const starCounts = {
      5: all.filter(r => r.rating === 5).length,
      4: all.filter(r => r.rating === 4).length,
      3: all.filter(r => r.rating === 3).length,
      2: all.filter(r => r.rating === 2).length,
      1: all.filter(r => r.rating === 1).length,
    };

    // Filter pills list
    const filterTabs = [
      { key: 'all',        label: I18n.t('all_reviews') || 'All',        count: totalCount },
      { key: 'unreplied',  label: I18n.t('unreplied') || 'Needs Reply', count: unrepliedCount, isAlert: unrepliedCount > 0 },
      { key: 'photos',     label: 'With Photos',                        count: photoCount },
      { key: 'stars_5',    label: '5★ Positive',                        count: starCounts[5] },
      { key: 'stars_3_4',  label: '3–4★ Neutral',                       count: starCounts[4] + starCounts[3] },
      { key: 'stars_1_2',  label: '1–2★ Critical',                      count: starCounts[2] + starCounts[1], isCritical: (starCounts[2] + starCounts[1]) > 0 },
    ];

    // State Dock Scenarios integration
    const demoStates = {
      screenId: 'S-54',
      title: 'Review Management (S-54) States',
      currentState: () => `${avgScore}★ (${totalCount} reviews, ${unrepliedCount} pending)`,
      actions: [
        {
          label: 'Simulate New 5★ Customer Review',
          icon: 'sparkles',
          primary: true,
          action: () => ScreenS19.simulateNewReview(5)
        },
        {
          label: 'Simulate Critical 1★ Customer Review',
          icon: 'alertTriangle',
          action: () => ScreenS19.simulateNewReview(1)
        },
        {
          label: 'Mark All Reviews as Replied',
          icon: 'checkCircle',
          action: () => ScreenS19.markAllReplied()
        },
        {
          label: 'Reset Demo Reviews to Initial State',
          icon: 'refreshCw',
          action: () => ScreenS19.resetDemoData()
        }
      ]
    };

    if (typeof StateDock !== 'undefined') {
      StateDock.setStates(demoStates);
    }

    // Top Reputation & Response SLA KPI Ribbon HTML
    const kpiRibbonHtml = `
      <div class="s19-kpi-ribbon">
        <!-- Metric 1: Overall CSAT -->
        <div class="s19-kpi-card">
          <div class="s19-kpi-header">
            <span class="s19-kpi-title">Guest Satisfaction</span>
            <div class="s19-kpi-icon-wrap" style="color:var(--color-primary);">
              ${Components.icon('star', 17)}
            </div>
          </div>
          <div class="s19-kpi-value-row">
            <span class="s19-kpi-main-val">${avgScore}</span>
            <span class="s19-kpi-sub">/ 5.0</span>
          </div>
          <div class="s19-kpi-footer">
            <div style="display:inline-flex; align-items:center; gap:2px; color:var(--color-primary);">
              ${Components.starRating(Math.round(Number(avgScore)))}
            </div>
            <span>• ${totalCount} Verified Reviews</span>
          </div>
        </div>

        <!-- Metric 2: Needs Response SLA -->
        <div class="s19-kpi-card">
          <div class="s19-kpi-header">
            <span class="s19-kpi-title">Pending Attention</span>
            <div class="s19-kpi-icon-wrap" style="color:${unrepliedCount > 0 ? 'var(--color-on-warning-container)' : 'var(--color-on-success-container)'}; background:${unrepliedCount > 0 ? 'var(--color-warning-container)' : 'var(--color-success-container)'};">
              ${Components.icon(unrepliedCount > 0 ? 'alertCircle' : 'checkCircle', 17)}
            </div>
          </div>
          <div class="s19-kpi-value-row">
            <span class="s19-kpi-main-val" style="color:${unrepliedCount > 0 ? 'var(--color-on-warning-container)' : 'var(--color-on-surface)'};">
              ${unrepliedCount}
            </span>
            <span class="s19-kpi-sub">unresponded</span>
          </div>
          <div class="s19-kpi-footer">
            ${criticalCount > 0 
              ? `<span style="color:var(--color-error); font-weight:600; display:inline-flex; align-items:center; gap:4px;">${Components.icon('alertTriangle', 12)} ${criticalCount} Critical Recovery</span>`
              : `<span style="color:var(--color-on-success-container); font-weight:600; display:inline-flex; align-items:center; gap:4px;">${Components.icon('check', 12)} No Service Recovery Incidents</span>`}
          </div>
        </div>

        <!-- Metric 3: Response Rate SLA -->
        <div class="s19-kpi-card">
          <div class="s19-kpi-header">
            <span class="s19-kpi-title">Response Rate</span>
            <div class="s19-kpi-icon-wrap">
              ${Components.icon('messageSquare', 17)}
            </div>
          </div>
          <div class="s19-kpi-value-row">
            <span class="s19-kpi-main-val">${responseRate}%</span>
            <span class="s19-kpi-sub">addressed</span>
          </div>
          <div class="s19-kpi-footer">
            <div style="flex:1; height:4px; background:var(--color-surface-container-high); border-radius:var(--radius-full); overflow:hidden;">
              <div style="width:${responseRate}%; height:100%; background:var(--color-primary); border-radius:var(--radius-full);"></div>
            </div>
            <span style="font-weight:600; font-size:11px;">Goal ≥ 90%</span>
          </div>
        </div>
      </div>
    `;

    // Sort Dropdown options
    const sortOptions = [
      { value: 'newest', label: 'Newest First', icon: 'calendar' },
      { value: 'oldest', label: 'Oldest First', icon: 'clock' },
      { value: 'highest_rating', label: 'Highest Rating', icon: 'star' },
      { value: 'lowest_rating', label: 'Lowest Rating', icon: 'alertCircle' },
    ];

    // Left Queue Items HTML
    let queueItemsHtml = '';
    if (visible.length === 0) {
      queueItemsHtml = `
        <div style="padding:48px 20px; text-align:center;">
          ${Components.emptyState('messageSquare', 'No Reviews Found', 'No guest feedback matches your active filter or search criteria.')}
        </div>
      `;
    } else {
      queueItemsHtml = visible.map(r => {
        const isSelected = r.id === selectedReviewId;
        const isUnreplied = !r.reply;
        const sent = getSentiment(r.rating);

        return `
          <div class="s19-queue-item ${isSelected ? 'selected' : ''}" 
               onclick="ScreenS19.selectReview('${r.id}', true)" 
               onkeydown="ScreenS19.handleCardKeydown(event, '${r.id}')"
               role="button" 
               tabindex="0"
               aria-selected="${isSelected ? 'true' : 'false'}"
               id="s19-queue-item-${r.id}">
            <div class="s19-queue-item-header">
              <div class="s19-queue-item-author">
                <div class="s19-card-avatar" style="width:36px; height:36px; font-size:13px;">
                  ${getInitials(r.userName)}
                </div>
                <div style="min-width:0;">
                  <div style="display:flex; align-items:center; gap:6px;">
                    <span class="s19-queue-item-name">${r.userName}</span>
                    <span class="s19-badge-verified s19-badge-verified--icon-only" title="Verified Dining Guest" aria-label="Verified Dining Guest">
                      ${Components.icon('check', 10)}
                    </span>
                  </div>
                  <div style="font-size:11.5px; color:var(--color-outline); margin-top:1px;">
                    ${MockData.formatDate(r.date)}
                  </div>
                </div>
              </div>

              <div style="display:inline-flex; align-items:center; gap:2px; color:var(--color-primary); flex-shrink:0;">
                ${Components.starRating(r.rating)}
              </div>
            </div>

            <div class="s19-queue-item-comment">
              "${r.comment}"
            </div>

            ${(r.photos && r.photos.length > 0) ? `
              <div class="s19-queue-item-photos-strip">
                ${r.photos.map(p => `
                  <img src="${p}" alt="Photo thumbnail" class="s19-queue-photo-thumb" loading="lazy" />
                `).join('')}
                <span class="s19-photo-badge" style="margin-left:2px;">
                  ${Components.icon('camera', 11)} ${r.photos.length}
                </span>
              </div>
            ` : ''}

            <div class="s19-queue-item-footer">
              <span style="font-size:11px; color:var(--color-outline); display:inline-flex; align-items:center; gap:4px;">
                ${Components.icon('tag', 11)} ${r.reservationId || 'Walk-in'}
              </span>

              ${isUnreplied ? `
                <span class="s19-status-tag s19-status-tag--needs-reply">
                  ${Components.icon('clock', 11)} Needs Reply
                </span>
              ` : `
                <span class="s19-status-tag s19-status-tag--replied">
                  ${Components.icon('check', 11)} Replied
                </span>
              `}
            </div>
          </div>
        `;
      }).join('');
    }

    // Assemble Page HTML
    const content = `
      <div class="s19-console-container">
        <!-- Page Header & Action Bar -->
        ${Components.pageHeader(
          I18n.t('review_management') || 'Reviews Management & Response Console',
          'Real-time customer feedback queue, dining history context, and AI-assisted reply studio'
        )}

        <!-- Top KPI Ribbon -->
        ${kpiRibbonHtml}

        <!-- Master-Detail Split Console Grid -->
        <div class="s19-console-grid">
          <!-- Left: Review Queue Panel -->
          <div class="s19-queue-panel">
            <!-- Filter Pills Tab Bar -->
            <div class="s19-queue-filter-tabs">
              ${filterTabs.map(tab => `
                <div class="s19-queue-pill ${activeFilter === tab.key ? 'active' : ''}"
                     onclick="ScreenS19.setFilter('${tab.key}')"
                     role="button"
                     tabindex="0">
                  <span>${tab.label}</span>
                  <span class="s19-pill-count">${tab.count}</span>
                </div>
              `).join('')}
            </div>

            <!-- Toolbar: Search & Sort Dropdown -->
            <div class="s19-toolbar" style="padding:12px 14px;">
              <div class="s19-search-box" style="flex:1; min-width:180px;">
                ${Components.icon('search', 15)}
                <input type="text" 
                       id="s19-search-input"
                       placeholder="Search guest, dish, reservation..." 
                       value="${searchQuery}" 
                       oninput="ScreenS19.setSearchQuery(this.value)">
                ${searchQuery ? `
                  <button type="button" class="s19-btn-icon-clear" onclick="ScreenS19.setSearchQuery('')" aria-label="Clear search">
                    ${Components.icon('x', 14)}
                  </button>
                ` : ''}
              </div>

              <div class="s19-sort-wrapper" style="min-width:150px;">
                ${Components.customSelect({
                  id: 's19_sort_select',
                  value: sortBy,
                  options: sortOptions,
                  onChange: 'ScreenS19.setSort',
                  size: 'sm'
                })}
              </div>

              <button type="button" class="btn btn-secondary btn-sm" onclick="ScreenS19.exportReviewReport()" title="Export Report" aria-label="Export Report">
                ${Components.icon('fileText', 14)}
              </button>
            </div>

            <!-- Queue Items List -->
            <div class="s19-queue-list">
              ${queueItemsHtml}
            </div>

            ${hasMore ? `
              <div style="padding:10px; text-align:center; border-top:1px solid var(--color-surface-container-high);">
                <button type="button" class="btn btn-ghost btn-sm" onclick="ScreenS19.loadMore()">
                  Load More Reviews (${filteredAndSorted.length - visibleCount} remaining)
                </button>
              </div>
            ` : ''}
          </div>

          <!-- Right: Response Console Studio Panel (Desktop / Tablet) -->
          <div class="s19-studio-panel">
            ${renderResponseStudio(selectedReview, true)}
          </div>
        </div>
      </div>

      <!-- Mobile Response Studio Bottom Sheet Drawer (< 1024px) -->
      ${renderDrawer()}

      <!-- Photo Lightbox Modal Overlay -->
      ${renderPhotoLightbox()}
    `;

    App.renderAdminPage('shop', I18n.t('sidebar_reviews') || 'Reviews', content);
    ensureKeydownListener();
  }

  function renderPhotoLightbox() {
    if (!activeLightboxPhoto) return '';
    return `
      <div class="s19-lightbox-backdrop" onclick="ScreenS19.closePhotoLightbox(event)">
        <div class="s19-lightbox-container" onclick="event.stopPropagation()">
          <button class="s19-lightbox-close" onclick="ScreenS19.closePhotoLightbox()" title="Close Lightbox (Esc)">
            ${Components.icon('x', 18)}
          </button>
          <img src="${activeLightboxPhoto.url}" alt="Customer dining review photo" class="s19-lightbox-img" />
          <div class="s19-lightbox-caption">
            ${Components.icon('camera', 13)} Photo uploaded by ${activeLightboxPhoto.userName || 'Dining Guest'}
          </div>
        </div>
      </div>
    `;
  }

  // --- Interaction Handlers ---

  let isKeydownAttached = false;
  function ensureKeydownListener() {
    if (isKeydownAttached) return;
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (activeLightboxPhoto) {
          closePhotoLightbox();
        } else if (isMobileDrawerOpen) {
          closeDrawer();
        }
      }
    });
    isKeydownAttached = true;
  }

  function openPhotoLightbox(url, userName = 'Guest') {
    activeLightboxPhoto = { url, userName };
    render();
  }

  function closePhotoLightbox(e) {
    if (e && e.target && e.target.classList.contains('s19-lightbox-img')) return;
    activeLightboxPhoto = null;
    render();
  }

  function selectReview(id, openMobileOnSmallScreens = false) {
    selectedReviewId = id;
    isEditingReply = false;
    if (openMobileOnSmallScreens && window.innerWidth < 1024) {
      isMobileDrawerOpen = true;
      document.body.classList.add('s19-drawer-open');
    }
    render();

    // Scroll selected item into view if in desktop list
    const item = document.getElementById(`s19-queue-item-${id}`);
    if (item && window.innerWidth >= 1024) {
      item.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }

  function openDrawer(id) {
    selectReview(id, true);
  }

  function closeDrawer() {
    isMobileDrawerOpen = false;
    document.body.classList.remove('s19-drawer-open');
    render();
  }

  function setFilter(filter) {
    activeFilter = filter;
    render();
  }

  function setSearchQuery(q) {
    searchQuery = q;
    render();
    const input = document.getElementById('s19-search-input');
    if (input) {
      input.focus();
      input.setSelectionRange(input.value.length, input.value.length);
    }
  }

  function setSort(val) {
    sortBy = val;
    render();
  }

  function loadMore() {
    visibleCount += PAGE_SIZE;
    render();
  }

  function startEditReply() {
    isEditingReply = true;
    render();
    const textarea = document.getElementById('s19-drawer-reply-text') || document.getElementById('s19-console-reply-text');
    if (textarea) textarea.focus();
  }

  function cancelEditReply() {
    isEditingReply = false;
    render();
  }

  function applyAiTone(tone, customerName = 'Guest') {
    const area = document.getElementById('s19-drawer-reply-text') || document.getElementById('s19-console-reply-text');
    if (!area) return;

    let draft = '';
    if (tone === 'grateful') {
      draft = `Dear ${customerName}, thank you so much for choosing to dine with us and sharing this wonderful review! We are thrilled to hear that your dishes and table service exceeded expectations. Our culinary and floor teams look forward to welcoming you back soon!`;
    } else if (tone === 'warm') {
      draft = `Hi ${customerName}! It was such a delight hosting you at our restaurant. Thank you warmly for taking the time to share your kind feedback. We can't wait to serve you again on your next dining visit!`;
    } else if (tone === 'apology') {
      draft = `Dear ${customerName}, thank you for your candid feedback. We sincerely apologize that your visit did not meet the high standards we always strive for. We take your comments seriously and are addressing this directly with our kitchen and host team. Please reach out to our manager so we can make things right on your next visit.`;
    } else if (tone === 'vip') {
      draft = `Dear ${customerName}, thank you for your patronage and continued loyalty. As a valued dining guest, your feedback is deeply appreciated. On your next reservation, please allow us to treat your party to a complimentary chef dessert tasting. See you soon!`;
    }

    area.value = draft;
    updateCharCounter(area.value.length);
    showToast('info', 'AI Response Assistant', `Applied ${tone.toUpperCase()} response draft.`);
  }

  function updateCharCounter(count) {
    const counters = document.querySelectorAll('.s19-char-counter');
    counters.forEach(counter => {
      counter.textContent = `${count} / 500`;
      if (count > 500) {
        counter.classList.add('s19-char-counter--over');
      } else {
        counter.classList.remove('s19-char-counter--over');
      }
    });
  }

  function handleReplyInput(el) {
    if (el) updateCharCounter(el.value.length);
  }

  function handleCardKeydown(e, currentId) {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const visible = getFilteredAndSortedList().slice(0, visibleCount);
      const currentIndex = visible.findIndex(r => r.id === currentId);
      if (currentIndex === -1) return;

      const targetIndex = e.key === 'ArrowDown'
        ? Math.min(currentIndex + 1, visible.length - 1)
        : Math.max(currentIndex - 1, 0);

      const targetRev = visible[targetIndex];
      if (targetRev && targetRev.id !== currentId) {
        selectReview(targetRev.id, false);
        const targetEl = document.getElementById(`s19-queue-item-${targetRev.id}`);
        if (targetEl) {
          targetEl.focus();
          targetEl.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        }
      }
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      selectReview(currentId, true);
    }
  }

  function submitConsoleReply(id) {
    const area = document.getElementById('s19-drawer-reply-text') || document.getElementById('s19-console-reply-text');
    const text = area ? area.value.trim() : '';
    if (!text) {
      showToast('error', 'Error', 'Please enter your reply message before publishing.');
      return;
    }

    const rev = MockData.reviews.find(r => r.id === id);
    if (rev) {
      rev.reply = text;
      rev.repliedAt = new Date().toISOString().split('T')[0];
      isEditingReply = false;
      showToast('success', 'Reply Published', `Public response published for ${rev.userName}.`);
      render();
    }
  }

  function deleteReply(id) {
    const rev = MockData.reviews.find(r => r.id === id);
    if (rev) {
      rev.reply = null;
      rev.repliedAt = null;
      isEditingReply = false;
      showToast('success', 'Reply Removed', 'Published response has been removed.');
      render();
    }
  }

  function exportReviewReport() {
    showToast('info', 'Review Report', 'Compiling customer satisfaction & sentiment breakdown...');
    setTimeout(() => {
      showToast('success', 'Report Exported', 'Review report downloaded successfully.');
    }, 600);
  }

  // --- Simulation & State Dock Preset Handlers ---

  function simulateNewReview(rating = 5) {
    const isFive = rating >= 4;
    const newId = 'rev-' + String(Date.now()).slice(-4);
    const names = isFive ? ['Daw Khin May', 'Kyaw Zayar', 'Hnin Ei Phyu', 'Arthur Pendelton'] : ['U Bo Bo', 'Aung Kyaw Thu'];
    const selectedName = names[Math.floor(Math.random() * names.length)];
    
    const commentsFive = [
      'Incredible dining experience! The chef special exceeded all expectations and the wine pairing was divine.',
      'Exceptional customer care and immaculate presentation. Will definitely bring our family again!'
    ];
    const commentsOne = [
      'Disappointed with our seating assignment and excessive waiting time despite having a confirmed booking.',
      'The acoustics were too loud and one of our entrees arrived lukewarm. Expected better attention to detail.'
    ];

    const newRev = {
      id: newId,
      shopId: 'r1',
      userName: selectedName,
      rating: rating,
      comment: isFive ? commentsFive[Math.floor(Math.random() * commentsFive.length)] : commentsOne[Math.floor(Math.random() * commentsOne.length)],
      date: new Date().toISOString().split('T')[0],
      reservationId: 'RES-2026-' + String(Math.floor(Math.random() * 800) + 100),
      visitDate: new Date().toISOString().split('T')[0],
      table: 'T-0' + (Math.floor(Math.random() * 8) + 1),
      guests: Math.floor(Math.random() * 4) + 2,
      spend: (Math.floor(Math.random() * 200) + 80) + ',000 MMK',
      dishes: isFive ? ['Chef Special Wagyu', 'Craft Cocktails'] : ['Grilled Pork Ribs', 'House Iced Tea'],
      photos: isFive ? [Paths.image('menu_item_2.png'), Paths.image('glass_pavilion.png')] : [],
      aspects: isFive 
        ? { food: '5★ Exceptional', service: '5★ Attentive', timing: 'Prompt', ambience: 'Immaculate' }
        : { food: '3★ Average', service: '2★ Delayed', timing: 'Overdue', ambience: 'Noisy' },
      reply: null,
      repliedAt: null
    };

    MockData.reviews.unshift(newRev);
    selectedReviewId = newId;
    showToast('info', 'New Customer Review', `Received ${rating}★ review from ${selectedName}.`);
    render();
  }

  function markAllReplied() {
    MockData.reviews.forEach(r => {
      if (!r.reply) {
        r.reply = `Dear ${r.userName}, thank you very much for dining with us and sharing your review. We look forward to seeing you again soon!`;
        r.repliedAt = new Date().toISOString().split('T')[0];
      }
    });
    showToast('success', 'All Reviews Replied', 'Generated standard acknowledgments for all pending reviews.');
    render();
  }

  function resetDemoData() {
    MockData.reviews = null;
    ensureReviewData();
    selectedReviewId = null;
    isEditingReply = false;
    showToast('info', 'Reset Reviews', 'Restored default demo review dataset.');
    render();
  }

  function toggleMobileSearch() {
    isMobileSearchOpen = !isMobileSearchOpen;
    render();
    if (isMobileSearchOpen) {
      setTimeout(() => {
        const input = document.getElementById('s19-search-input');
        if (input) input.focus();
      }, 50);
    }
  }

  return {
    render,
    setFilter,
    setSearchQuery,
    setSort,
    loadMore,
    selectReview,
    openDrawer,
    closeDrawer,
    openPhotoLightbox,
    closePhotoLightbox,
    startEditReply,
    cancelEditReply,
    applyAiTone,
    submitConsoleReply,
    submitDrawerReply: submitConsoleReply,
    deleteReply,
    exportReviewReport,
    simulateNewReview,
    markAllReplied,
    resetDemoData,
    toggleMobileSearch,
    handleReplyInput,
    updateCharCounter,
    handleCardKeydown
  };
})();

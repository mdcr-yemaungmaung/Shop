/* ============================================================
   EzBookNow Components — Shared UI Component Factories
   ============================================================ */

var Components = (() => {
  // === SVG Icons (inline, consistent style) ===
  const icons = {
    home: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>',
    bookOpen: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>',
    search: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>',
    calendar: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>',
    bell: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>',
    user: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',
    users: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
    settings: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>',
    logout: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>',
    menu: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/></svg>',
    x: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>',
    chevronLeft: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>',
    chevronRight: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>',
    chevronDown: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>',
    star: '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',
    starEmpty: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',
    heart: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>',
    heartFilled: '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>',
    mapPin: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>',
    clock: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>',
    phone: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>',
    plus: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>',
    minus: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"/></svg>',
    check: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
    alertCircle: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>',
    info: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>',
    upload: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 16 12 12 8 16"/><line x1="12" y1="12" x2="12" y2="21"/><path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3"/></svg>',
    download: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>',
    filter: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/></svg>',
    grid: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></svg>',
    columns: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="12" y1="3" x2="12" y2="21"/></svg>',
    list: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>',
    map: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6"/><line x1="8" y1="2" x2="8" y2="18"/><line x1="16" y1="6" x2="16" y2="22"/></svg>',
    layout: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18"/><path d="M9 21V9"/></svg>',
    blueprint: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18"/><path d="M9 21V9"/></svg>',
    layers: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>',
    eye: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>',
    eyeOff: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>',
    shield: '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
    utensils: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2v0a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3zm0 0v7"/></svg>',
    clipboard: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1" ry="1"/></svg>',
    barChart: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="20" x2="12" y2="10"/><line x1="18" y1="20" x2="18" y2="4"/><line x1="6" y1="20" x2="6" y2="16"/></svg>',
    pieChart: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21.21 15.89A10 10 0 1 1 8 2.83"/><path d="M22 12A10 10 0 0 0 12 2v10z"/></svg>',
    store: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>',
    creditCard: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="1" y="4" width="22" height="16" rx="2" ry="2"/><line x1="1" y1="10" x2="23" y2="10"/></svg>',
    tag: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/></svg>',
    globe: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>',
    lock: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>',
    mail: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>',
    image: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>',
    moreVertical: '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="5" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="12" cy="19" r="1.5"/></svg>',
    moreHorizontal: '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/></svg>',
    arrowRight: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>',
    arrowLeft: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>',
    qrCode: '<svg width="80" height="80" viewBox="0 0 24 24" fill="currentColor"><path d="M3 3h8v8H3V3zm2 2v4h4V5H5zm8-2h8v8h-8V3zm2 2v4h4V5h-4zM3 13h8v8H3v-8zm2 2v4h4v-4H5zm13-2h3v2h-3v-2zm-5 0h2v3h-2v-3zm2 3h3v2h-3v-2zm3 2v3h-3v-3h3zm-5 0h2v3h-2v-3z"/></svg>',
    facebook: '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>',
    trending: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>',
    dollarSign: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>',
    fileText: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>',
    messageSquare: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>',
    award: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="7"/><polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88"/></svg>',
    share: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>',
    externalLink: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>',
    target: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>',
    send: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>',
    refresh: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>',
    building: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="2" width="16" height="20" rx="2" ry="2"/><path d="M9 22v-4h6v4"/><path d="M8 6h.01"/><path d="M16 6h.01"/><path d="M12 6h.01"/><path d="M12 10h.01"/><path d="M12 14h.01"/><path d="M16 10h.01"/><path d="M16 14h.01"/><path d="M8 10h.01"/><path d="M8 14h.01"/></svg>',
    undo: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>',
    rotateCcw: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>',
    alertTriangle: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>',
    checkCircle: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>',
    xCircle: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>',
    slash: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="4.93" y1="4.93" x2="19.07" y2="19.07"/></svg>',
    userX: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="8.5" cy="7" r="4"/><line x1="18" y1="8" x2="23" y2="13"/><line x1="23" y1="8" x2="18" y2="13"/></svg>',
    userCheck: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="8.5" cy="7" r="4"/><polyline points="17 11 19 13 23 9"/></svg>',
    userPlus: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="8.5" cy="7" r="4"/><line x1="20" y1="8" x2="20" y2="14"/><line x1="23" y1="11" x2="17" y2="11"/></svg>',
    sparkles: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.912 5.885L20 10l-5.088 3.115L16 20l-4-3-4 3 1.088-6.885L4 10l6.088-1.115L12 3z"/></svg>',
    edit: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>',
    trash: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>',
    key: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 2l-2 2m-1.5 1.5L14 9l-1.5-1.5L10 10l-1.5-1.5L7 10 3 14v7h7l4-4 1.5-1.5L14 14l3.5-3.5 1.5 1.5L21 10z"/><circle cx="7.5" cy="16.5" r="1.5"/></svg>',
    armchair: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 9V6a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v3"/><path d="M3 11v5a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2z"/><path d="M5 18v2"/><path d="M19 18v2"/></svg>',
    shieldAlert: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>',
    hash: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="4" y1="9" x2="20" y2="9"/><line x1="4" y1="15" x2="20" y2="15"/><line x1="10" y1="3" x2="8" y2="21"/><line x1="16" y1="3" x2="14" y2="21"/></svg>',
    mic: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="23"/><line x1="8" y1="23" x2="16" y2="23"/></svg>',
    coffee: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8h1a4 4 0 0 1 0 8h-1"/><path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z"/><line x1="6" y1="1" x2="6" y2="4"/><line x1="10" y1="1" x2="10" y2="4"/><line x1="14" y1="1" x2="14" y2="4"/></svg>',
    gitCommit: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><line x1="1.05" y1="12" x2="7" y2="12"/><line x1="17.01" y1="12" x2="22.96" y2="12"/></svg>',
    messageCircle: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>',
    smartphone: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="2" width="14" height="20" rx="2" ry="2"/><line x1="12" y1="18" x2="12.01" y2="18"/></svg>',
    sliders: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/></svg>',
    slidersHorizontal: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="21" y1="4" x2="14" y2="4"/><line x1="10" y1="4" x2="3" y2="4"/><line x1="21" y1="12" x2="12" y2="12"/><line x1="8" y1="12" x2="3" y2="12"/><line x1="21" y1="20" x2="16" y2="20"/><line x1="12" y1="20" x2="3" y2="20"/><line x1="14" y1="2" x2="14" y2="6"/><line x1="8" y1="10" x2="8" y2="14"/><line x1="16" y1="18" x2="16" y2="22"/></svg>',
    share2: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>',
    refreshCw: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/></svg>',
    uploadCloud: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 16 12 12 8 16"/><line x1="12" y1="12" x2="12" y2="21"/><path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3"/></svg>',
    smile: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><line x1="9" y1="9" x2="9.01" y2="9"/><line x1="15" y1="9" x2="15.01" y2="9"/></svg>',
    wifiOff: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="1" y1="1" x2="23" y2="23"/><path d="M16.72 11.06A10.94 10.94 0 0 1 19 12.55"/><path d="M5 12.55a10.94 10.94 0 0 1 5.17-2.39"/><path d="M10.71 5.05A16 16 0 0 1 22.58 9"/><path d="M1.42 9a15.91 15.91 0 0 1 4.7-2.88"/><path d="M8.53 16.11a6 6 0 0 1 6.95 0"/><line x1="12" y1="20" x2="12.01" y2="20"/></svg>',
    pauseCircle: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="10" y1="15" x2="10" y2="9"/><line x1="14" y1="15" x2="14" y2="9"/></svg>',
    tv: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="20" height="15" rx="2" ry="2"/><polyline points="17 2 12 7 7 2"/></svg>',
    volume2: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>',
    volumeX: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>',
    volumeOff: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>',
    window: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="12" y1="3" x2="12" y2="21"/></svg>',
    deck: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>',
    meetingRoom: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21h18"/><path d="M5 21V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16"/><circle cx="14" cy="12" r="1"/></svg>',
    doorFront: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><polyline points="10 17 15 12 10 7"/><line x1="15" y1="12" x2="3" y2="12"/></svg>',
    megaphone: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m3 11 18-5v12L3 14v-3z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/></svg>',
    palette: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"/></svg>',
    wifi: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.55a11 11 0 0 1 14.08 0"/><path d="M1.42 9a16 16 0 0 1 21.16 0"/><path d="M8.53 16.11a6 6 0 0 1 6.95 0"/><line x1="12" y1="20" x2="12.01" y2="20"/></svg>',
    car: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/><path d="M5 17H3v-4"/></svg>',
    snowflake: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="2" y1="12" x2="22" y2="12"/><line x1="12" y1="2" x2="12" y2="22"/><path d="m20 16-4-4 4-4"/><path d="m4 8 4 4-4 4"/><path d="m16 4-4 4-4-4"/><path d="m8 20 4-4 4 4"/></svg>',
    zap: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>',
    accessibility: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="16" cy="4" r="1"/><path d="m18 19 1-7-6 1"/><path d="m5 8 3-3 5.5 3-2.36 3.5"/><path d="M4.24 14.5a5 5 0 0 0 6.88 6"/><path d="M13.76 17.5a5 5 0 0 0-6.88-6"/></svg>',
    pawPrint: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="4" r="2"/><circle cx="18" cy="8" r="2"/><circle cx="20" cy="16" r="2"/><path d="M9 10a5 5 0 0 1 5 5v3.5a3.5 3.5 0 0 1-6.84 1.045Q6.52 17.48 4.46 16.84A3.5 3.5 0 0 1 5.5 10Z"/></svg>',
    shieldCheck: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>',
    doorClosed: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 20V6a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v14"/><path d="M2 20h20"/><circle cx="14" cy="12" r="1"/></svg>',
    sun: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>',
    music: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>',
    wine: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 22h8"/><path d="M7 10h10"/><path d="M12 15v7"/><path d="M12 15a5 5 0 0 0 5-5c0-2-.5-4-2-8H9c-1.5 4-2 6-2 8a5 5 0 0 0 5 5Z"/></svg>',
    flame: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/></svg>',
    fish: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 12c.94-3.46 4.94-6 8.5-6 3.56 0 6.06 2.54 7 6-.94 3.47-3.44 6-7 6s-7.56-2.53-8.5-6Z"/><path d="M18 12v.5"/><path d="M16 17.93a12.6 12.6 0 0 1-5.5-2.93"/><path d="M7 10.5 2 7l1.5 5L2 17l5-3.5"/></svg>',
    leaf: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg>',
    soup: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21a9 9 0 0 0 9-9H3a9 9 0 0 0 9 9Z"/><path d="M7 21h10"/><path d="M19.5 12 22 6"/><path d="M6 8a2 2 0 0 1 2-2h1"/><path d="M11 8a2 2 0 0 1 2-2h1"/><path d="M16 8a2 2 0 0 1 2-2h1"/></svg>',
    copy: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
    circle: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/></svg>',
    layoutGrid: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>',
    checkCircle2: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>',
    checkSquare: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>',
    edit2: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"/></svg>',
    userMinus: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="8.5" cy="7" r="4"/><line x1="23" y1="11" x2="17" y2="11"/></svg>',
    alertOctagon: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="7.86 2 16.14 2 22 7.86 22 16.14 16.14 22 7.86 22 2 16.14 2 7.86 7.86 2"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>',
    history: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l4 2"/></svg>',
    activity: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>',
    chevronUp: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="18 15 12 9 6 15"/></svg>',
    flower: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M12 16.5A4.5 4.5 0 1 1 7.5 12 4.5 4.5 0 1 1 12 7.5a4.5 4.5 0 1 1 4.5 4.5 4.5 4.5 0 1 1-4.5 4.5"/><path d="M12 7.5V9"/><path d="M7.5 12H9"/><path d="M16.5 12H15"/><path d="M12 16.5V15"/></svg>',
    link: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>',
    printer: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>',
  };

  function icon(name, size) {
    const svg = icons[name] || '';
    if (size) {
      return svg.replace(/width="\d+"/, `width="${size}"`).replace(/height="\d+"/, `height="${size}"`);
    }
    return svg;
  }

  // === Language Switcher (Segmented) ===
  function langSwitcher() {
    const lang = I18n.getLang();
    return `<div class="lang-switcher">
      <button class="lang-switcher__btn ${lang === 'en' ? 'active' : ''}" onclick="I18n.setLang('en'); App.render();">${I18n.t('lang_en')}</button>
      <button class="lang-switcher__btn ${lang === 'mm' ? 'active' : ''}" onclick="I18n.setLang('mm'); App.render();">${I18n.t('lang_mm')}</button>
      <button class="lang-switcher__btn ${lang === 'ja' ? 'active' : ''}" onclick="I18n.setLang('ja'); App.render();">${I18n.t('lang_ja')}</button>
    </div>`;
  }

  // === Language Dropdown (Pill Popover - BD §4.2.2 2-Choice EN/MM Standard) ===
  function langDropdown() {
    const lang = (I18n.getLang() || 'en').toLowerCase();
    const langUpper = lang.toUpperCase();

    // BD §4.2.2: Strictly 2 choices (EN / MM). Japanese (JA) is added only when preferred_lang='ja'
    let preferredLang = 'en';
    try {
      preferredLang = localStorage.getItem('ez_preferred_lang') || localStorage.getItem('preferred_lang') || localStorage.getItem('shop_user_preferred_lang') || '';
    } catch (e) {}
    const showJa = preferredLang === 'ja' || lang === 'ja';

    return `
      <div class="dropdown lang-dropdown">
        <button class="lang-dropdown__btn" onclick="this.parentElement.querySelector('.dropdown__menu').classList.toggle('open')" title="${I18n.t('cmp_lang_selection')}">
          <span class="lang-dropdown__icon">${icon('globe', 16)}</span>
          <span class="lang-dropdown__current">${langUpper}</span>
          <span class="lang-dropdown__chevron">${icon('chevronDown', 13)}</span>
        </button>
        <div class="dropdown__menu dropdown__menu--right dropdown__menu--lang">
          <div class="dropdown-lang-header">
            <span class="dropdown-lang-title">${I18n.t('cmp_lang_header')}</span>
          </div>
          <div class="dropdown-lang-list">
            <div class="dropdown-lang-item ${lang === 'en' ? 'active' : ''}" onclick="I18n.setLang('en'); App.render();">
              <div class="dropdown-lang-flag-badge"><span style="font-weight:700;font-size:11px;color:var(--color-primary);">EN</span></div>
              <div class="dropdown-lang-info">
                <div class="dropdown-lang-name">English</div>
              </div>
              ${lang === 'en' ? `<span style="color:var(--color-primary);margin-left:auto;display:inline-flex;align-items:center;">${icon('check', 14)}</span>` : ''}
            </div>
            <div class="dropdown-lang-item ${lang === 'mm' ? 'active' : ''}" onclick="I18n.setLang('mm'); App.render();">
              <div class="dropdown-lang-flag-badge"><span style="font-weight:700;font-size:11px;color:var(--color-primary);">MM</span></div>
              <div class="dropdown-lang-info">
                <div class="dropdown-lang-name">${I18n.t('cmp_lang_mm_native')}</div>
              </div>
              ${lang === 'mm' ? `<span style="color:var(--color-primary);margin-left:auto;display:inline-flex;align-items:center;">${icon('check', 14)}</span>` : ''}
            </div>
            ${showJa ? `
            <div class="dropdown-lang-item ${lang === 'ja' ? 'active' : ''}" onclick="I18n.setLang('ja'); App.render();">
              <div class="dropdown-lang-flag-badge"><span style="font-weight:700;font-size:11px;color:var(--color-primary);">JA</span></div>
              <div class="dropdown-lang-info">
                <div class="dropdown-lang-name">日本語</div>
              </div>
              ${lang === 'ja' ? `<span style="color:var(--color-primary);margin-left:auto;display:inline-flex;align-items:center;">${icon('check', 14)}</span>` : ''}
            </div>
            ` : ''}
          </div>
        </div>
      </div>
    `;
  }

  // === Persistent Global Store Offline Alert Banner (BD §4.6.2 L2632 & §4.8 L2679) ===
  function shopOfflineBanner() {
    let isOffline = false;
    try {
      isOffline = localStorage.getItem('s09_offline') === 'true' || (typeof navigator !== 'undefined' && !navigator.onLine);
    } catch (e) {}

    if (!isOffline) return '';

    const lang = I18n.getLang() || 'en';
    const isMm = lang === 'mm';

    return `
      <div class="shop-offline-banner" id="shop-offline-banner" role="alert" aria-live="assertive">
        <div class="shop-offline-banner__inner">
          <span class="shop-offline-banner__icon" aria-hidden="true">${icon('wifiOff', 16)}</span>
          <div class="shop-offline-banner__content">
            <span class="shop-offline-banner__title">${I18n.t('cmp_offline_title')}</span>
            <span class="shop-offline-banner__text">
              ${I18n.t('cmp_offline_text')}
            </span>
          </div>
          <div class="shop-offline-banner__actions">
            <button type="button" class="shop-offline-banner__btn" onclick="Router.navigate('/shop/manual-booking')">
              ${icon('phone', 14)} <span>${I18n.t('cmp_offline_manual_btn')}</span>
            </button>
            <button type="button" class="shop-offline-banner__reconnect" onclick="localStorage.setItem('s09_offline', 'false'); if(typeof App!=='undefined'&&App.render){App.render();}else{window.location.reload();}" title="${I18n.t('cmp_offline_reconnect')}">
              ${icon('refresh', 13)} <span>${I18n.t('cmp_offline_retry')}</span>
            </button>
          </div>
        </div>
      </div>
    `;
  }

  // === Global SEV1 Emergency Announcement Banner (Point 3 of Spec) ===
  function globalEmergencyBanner() {
    const activeSev1 = (typeof MockData !== 'undefined' && MockData.announcements) ?
      MockData.announcements.find(a => a.severity === 'SEV1_CRITICAL' && a.is_published) : null;

    if (!activeSev1) return '';

    const lang = I18n.getLang();
    const title = lang === 'mm' && activeSev1.title_mm ? activeSev1.title_mm : activeSev1.title;
    const body = lang === 'mm' && activeSev1.body_mm ? activeSev1.body_mm : activeSev1.body;

    return `
      <div style="background:linear-gradient(135deg, var(--color-error) 0%, var(--color-network-status-offline) 100%); color:var(--color-on-error); padding:10px 16px; font-size:12.5px; font-weight:700; font-family:var(--font-body); display:flex; align-items:center; justify-content:center; gap:10px; box-shadow:0 4px 14px color-mix(in srgb, var(--color-error) 25%, transparent); cursor:pointer; width:100%; text-align:center; position:sticky; top:0; z-index:9999;" onclick="Router.navigate('/user/announcements')">
        <span style="display:inline-flex; align-items:center;">${icon('alert-triangle', 16)}</span>
        <span><strong>[SEV1 CRITICAL SYSTEM NOTICE]</strong> ${title}: ${body}</span>
        <span style="text-decoration:underline; font-size:11.5px; opacity:0.95; margin-left:6px;">${I18n.t('cmp_sev1_view_details')}</span>
      </div>
    `;
  }

  // === User Header ===
  function userHeader() {
    const auth = Router.getAuth();
    const lang = I18n.getLang();
    const userNotifs = (typeof MockData !== 'undefined' && MockData.notifications) ? MockData.notifications : [];
    const unreadCount = userNotifs.filter(n => !n.readAt).length;

    return `
      ${globalEmergencyBanner()}
      <header class="user-header" id="user-header">
      <a class="user-header__logo" onclick="Router.navigate('/user/home')">${I18n.t('app_name')}</a>
      <div class="user-header__search hide-mobile">
        <span class="search-icon">${icon('search', 16)}</span>
        <input type="text" placeholder="${I18n.t('search_placeholder')}" onfocus="Router.navigate('/user/search')" id="header-search">
      </div>
      <div class="user-header__actions">
        ${langDropdown()}
        ${auth.isLoggedIn ? `
          <div class="dropdown">
            <button class="header-btn" onclick="this.parentElement.querySelector('.dropdown__menu').classList.toggle('open')" title="${I18n.t('menu_notifications')}">
              ${icon('bell')}
              ${unreadCount > 0 ? `<span class="notification-badge">${unreadCount}</span>` : ''}
            </button>
            <div class="dropdown__menu dropdown__menu--right dropdown__menu--notifications">
              <div class="dropdown-notif-header">
                <span class="dropdown-notif-title">${I18n.t('menu_notifications')}</span>
                ${unreadCount > 0 ? `<button class="btn btn-ghost btn-xs text-primary" style="font-size:11px;padding:2px 6px;" onclick="MockData.notifications.forEach(n=>n.readAt=new Date().toISOString()); App.render();">${I18n.t('cmp_notif_mark_all_read')}</button>` : ''}
              </div>
              <div class="dropdown-notif-list">
                ${userNotifs.length === 0 ? `
                  <div style="padding:20px;text-align:center;color:var(--color-outline);font-size:13px;">${I18n.t('cmp_notif_empty')}</div>
                ` : userNotifs.slice(0, 5).map(n => `
                  <div class="dropdown-notif-item ${!n.readAt ? 'unread' : ''}" onclick="if (typeof Components !== 'undefined' && Components.closeAllPopovers) Components.closeAllPopovers(); Router.navigate('/user/notifications');">
                    <div style="flex:1;">
                      <div class="dropdown-notif-item__title">${lang === 'mm' ? (n.title_mm || n.title) : n.title}</div>
                      <div class="dropdown-notif-item__body">${lang === 'mm' ? (n.body_mm || n.body) : n.body}</div>
                      <div class="dropdown-notif-item__time">${MockData.timeAgo ? MockData.timeAgo(n.createdAt) : n.createdAt}</div>
                    </div>
                  </div>
                `).join('')}
              </div>
              <div class="dropdown-notif-footer">
                <button type="button" onclick="if (typeof Components !== 'undefined' && Components.closeAllPopovers) Components.closeAllPopovers(); Router.navigate('/user/notifications');">${I18n.t('cmp_notif_view_all')}</button>
              </div>
            </div>
          </div>
          <div class="dropdown">
            <div class="user-header__avatar" onclick="this.parentElement.querySelector('.dropdown__menu').classList.toggle('open')">
              ${auth.name.charAt(0)}
            </div>
            <div class="dropdown__menu" id="user-dropdown">
              <div style="padding:8px 12px;font-weight:600;font-size:14px;">${auth.name}</div>
              <div style="padding:2px 12px 8px;font-size:12px;color:var(--color-outline);">${auth.email}</div>
              <div class="dropdown__divider"></div>
              <button class="dropdown__item" onclick="if (typeof Components !== 'undefined' && Components.closeAllPopovers) Components.closeAllPopovers(); Router.navigate('/user/mypage')">${icon('user')} ${I18n.t('my_page')}</button>
              <button class="dropdown__item" onclick="if (typeof Components !== 'undefined' && Components.closeAllPopovers) Components.closeAllPopovers(); Router.navigate('/user/account-settings')">${icon('settings')} ${I18n.t('settings')}</button>
              <div class="dropdown__divider"></div>
              <button class="dropdown__item" onclick="if (typeof Components !== 'undefined' && Components.closeAllPopovers) Components.closeAllPopovers(); Router.authState.user.isLoggedIn = false; Router.authState.user.isGuestBooking = false; sessionStorage.clear(); showToast('info', I18n.t('common_logged_out_title'), I18n.t('common_logged_out_desc')); App.render(); Router.navigate('/user/login');">${icon('logout')} ${I18n.t('logout')}</button>
            </div>
          </div>
        ` : `
          <button class="btn btn-ghost btn-sm hide-mobile" onclick="Router.navigate('/user/login')">${I18n.t('login')}</button>
          <button class="btn btn-primary btn-sm hide-mobile" onclick="Router.navigate('/user/register')" style="white-space:nowrap;padding:6px 10px;font-size:12px;">${I18n.t('register')}</button>
          <button class="header-btn hide-desktop" onclick="Router.navigate('/user/login')" title="${I18n.t('login')}">${icon('user')}</button>
        `}
      </div>
    </header>`;
  }

  // === User Mobile Nav ===
  function userMobileNav() {
    const route = window.location.hash.slice(1);
    const items = [
      { key: 'home', icon: 'home', label: I18n.t('home'), path: '/user/home' },
      { key: 'search', icon: 'search', label: I18n.t('search_nav'), path: '/user/search' },
      { key: 'bookings', icon: 'calendar', label: I18n.t('bookings'), path: '/user/mypage' },
      { key: 'alerts', icon: 'bell', label: I18n.t('alerts'), path: '/user/notifications', badge: true }
    ];
    return `<nav class="user-mobile-nav">
      <div class="user-mobile-nav__items">
        ${items.map(item => `
          <a class="user-mobile-nav__item ${route.includes(item.key) || (item.key === 'home' && route === '/user/home') ? 'active' : ''}" onclick="Router.navigate('${item.path}')">
            <span class="nav-icon">${icon(item.icon)}</span>
            <span>${item.label}</span>
            ${item.badge ? '<span class="nav-badge"></span>' : ''}
          </a>
        `).join('')}
      </div>
    </nav>`;
  }

  // === Shop Mobile Bottom Nav (< 768px) & More Popover ===
  function shopMorePopover() {
    const lang = I18n.getLang();
    const isMm = lang === 'mm';
    const items = [
      { icon: 'clock', label: I18n.t('sidebar_availability'), path: '/shop/availability' },
      { icon: 'store', label: I18n.t('sidebar_shop_info'), path: '/shop/shop-info' },
      { icon: 'users', label: I18n.t('sidebar_staff_accounts'), path: '/shop/staff-accounts' },
      { icon: 'barChart', label: I18n.t('sidebar_analytics'), path: '/shop/analytics' },
      { icon: 'building', label: I18n.t('sidebar_add_branch'), path: '/shop/add-branch' },
      { icon: 'settings', label: I18n.t('sidebar_appearance'), path: '/shop/appearance' }
    ];
    return `
      <div class="shop-more-popover" id="shop-more-popover" role="menu" aria-label="${I18n.t('cmp_more_menu')}">
        <div class="shop-more-popover__list">
          <div class="shop-more-popover__title">${I18n.t('cmp_shortcuts')}</div>
          ${items.map(it => `
            <button type="button" class="shop-more-popover__item" role="menuitem" onclick="Router.navigate('${it.path}'); Components.closeShopMoreMenu()">
              <span class="nav-icon" aria-hidden="true">${icon(it.icon)}</span>
              <span>${it.label}</span>
            </button>
          `).join('')}
        </div>
        <div class="shop-more-popover__footer">
          <button type="button" class="shop-more-popover__close" onclick="Components.closeShopMoreMenu()">${I18n.t('close')}</button>
        </div>
      </div>
    `;
  }

  function toggleShopMoreMenu() {
    const pop = document.getElementById('shop-more-popover');
    if (pop && pop.classList.contains('open')) {
      closeShopMoreMenu();
    } else {
      openShopMoreMenu();
    }
  }

  function handleNewReservationTap() {
    toggleShopSpeedDial();
  }

  function openShopMoreMenu() {
    const pop = document.getElementById('shop-more-popover');
    const trig = document.getElementById('shop-more-trigger');
    if (pop) pop.classList.add('open');
    if (trig) {
      trig.setAttribute('aria-expanded', 'true');
      trig.classList.add('active');
    }
  }

  function closeShopMoreMenu() {
    const pop = document.getElementById('shop-more-popover');
    const trig = document.getElementById('shop-more-trigger');
    if (pop) pop.classList.remove('open');
    if (trig) {
      trig.setAttribute('aria-expanded', 'false');
      trig.classList.remove('active');
    }
  }

  function toggleShopSpeedDial() {
    const menu = document.getElementById('shop-speed-dial-menu');
    const backdrop = document.getElementById('shop-speed-dial-backdrop');
    const fab = document.getElementById('shop-fab-trigger');
    const isOpen = menu && menu.classList.contains('open');
    if (isOpen) {
      closeShopSpeedDial();
    } else {
      openShopSpeedDial();
    }
  }

  function openShopSpeedDial() {
    const menu = document.getElementById('shop-speed-dial-menu');
    const backdrop = document.getElementById('shop-speed-dial-backdrop');
    const fab = document.getElementById('shop-fab-trigger');
    if (menu) menu.classList.add('open');
    if (backdrop) backdrop.classList.add('open');
    if (fab) {
      fab.classList.add('open');
      fab.setAttribute('aria-expanded', 'true');
    }
  }

  function closeShopSpeedDial() {
    const menu = document.getElementById('shop-speed-dial-menu');
    const backdrop = document.getElementById('shop-speed-dial-backdrop');
    const fab = document.getElementById('shop-fab-trigger');
    if (menu) menu.classList.remove('open');
    if (backdrop) backdrop.classList.remove('open');
    if (fab) {
      fab.classList.remove('open');
      fab.setAttribute('aria-expanded', 'false');
    }
  }

  function handleSpeedDialAction(action) {
    closeShopSpeedDial();
    let status = 'active';
    try { status = localStorage.getItem('s01_shop_status') || 'active'; } catch (e) {}
    const locked = status === 'pending' || status === 'rejected' || status === 'closed' || status === 'suspended';

    if (action === 'walkin') {
      if (locked) {
        if (typeof showToast === 'function') {
          showToast('warning', I18n.t('operation_not_allowed'), I18n.t('s01_settings_locked'));
        }
        return;
      }
      if (typeof ScreenS01 !== 'undefined' && typeof ScreenS01.showQuickWalkInModal === 'function') {
        ScreenS01.showQuickWalkInModal();
      } else {
        Router.navigate('/shop/manual-booking');
      }
    } else if (action === 'booking') {
      if (locked) {
        if (typeof showToast === 'function') {
          showToast('warning', I18n.t('operation_not_allowed'), I18n.t('s01_settings_locked'));
        }
        return;
      }
      const hash = (typeof window !== 'undefined' && window.location.hash) ? window.location.hash.slice(1) : '';
      if (hash.includes('ledger') && typeof ScreenS09 !== 'undefined' && typeof ScreenS09.openNewBookingModal === 'function') {
        ScreenS09.openNewBookingModal();
      } else {
        Router.navigate('/shop/manual-booking');
      }
    } else if (action === 'availability') {
      Router.navigate('/shop/availability');
    } else if (action === 'shop-info') {
      Router.navigate('/shop/shop-info');
    }
  }

  function shopMobileNav() {
    const route = window.location.hash.slice(1);
    const lang = I18n.getLang();
    const isMm = lang === 'mm';
    const routeKey = route.replace(/^\/shop\//, '');
    const shopNotifs = (typeof MockData !== 'undefined' && MockData.shopNotifications) ? MockData.shopNotifications : [];
    const unreadCount = shopNotifs.filter(n => !n.readAt).length;

    // RBAC Role Resolution: BD §4.3.2 Owner vs Staff
    let currentRole = 'shop_owner';
    if (typeof Router !== 'undefined' && typeof Router.getAuth === 'function' && Router.getAuth()?.role) {
      currentRole = Router.getAuth().role;
    }
    try {
      const savedRole = localStorage.getItem('shop_user_role');
      if (savedRole) currentRole = savedRole;
    } catch (e) {}
    const isStaff = currentRole === 'shop_staff';

    const items = [
      { icon: 'home', label: I18n.t('s01nav_dashboard'), path: '/shop/dashboard', key: 'dashboard' },
      { icon: 'calendar', label: I18n.t('s01nav_bookings'), path: '/shop/ledger', key: 'ledger' },
      { icon: 'plus', label: I18n.t('cmp_nav_quick'), isFab: true },
      isStaff
        ? { icon: 'clock', label: I18n.t('sidebar_availability'), path: '/shop/availability', key: 'availability' }
        : { icon: 'grid', label: I18n.t('s01nav_tables'), path: '/shop/tables', key: 'tables' },
      { icon: 'store', label: I18n.t('sidebar_shop_info'), path: '/shop/shop-info', key: 'shop-info' }
    ];

    const speedDialActions = [
      { id: 'walkin', icon: 'userCheck', color: 'var(--color-network-status-online)', bg: 'var(--color-success-container)', label: I18n.t('cmp_sd_walkin_label'), desc: I18n.t('cmp_sd_walkin_desc') },
      { id: 'booking', icon: 'calendar', color: 'var(--color-account-status-remanded)', bg: 'var(--color-warning-container)', label: I18n.t('cmp_sd_booking_label'), desc: I18n.t('cmp_sd_booking_desc') },
      { id: 'availability', icon: 'clock', color: 'var(--color-primary)', bg: 'var(--color-primary-container)', label: I18n.t('cmp_sd_avail_label'), desc: I18n.t('cmp_sd_avail_desc') },
      { id: 'shop-info', icon: 'store', color: 'var(--color-secondary)', bg: 'var(--color-secondary-container)', label: I18n.t('cmp_sd_shop_label'), desc: I18n.t('cmp_sd_shop_desc') }
    ];

    return `
      <!-- Speed Dial Backdrop -->
      <div class="shop-speed-dial-backdrop" id="shop-speed-dial-backdrop" onclick="Components.closeShopSpeedDial()"></div>

      <!-- Speed Dial Fan-Out Menu -->
      <div class="shop-speed-dial-menu" id="shop-speed-dial-menu" role="menu" aria-label="Quick Actions Speed Dial">
        ${speedDialActions.map(act => `
          <button type="button" class="shop-speed-dial-item" role="menuitem" onclick="Components.handleSpeedDialAction('${act.id}')">
            <span class="shop-speed-dial-item__icon" style="background:${act.bg}; color:${act.color};">${icon(act.icon, 18)}</span>
            <div class="shop-speed-dial-item__text">
              <span class="shop-speed-dial-item__label">${act.label}</span>
              <span class="shop-speed-dial-item__desc">${act.desc}</span>
            </div>
          </button>
        `).join('')}
      </div>

      <!-- Symmetrical Floating Bottom Nav Bar with Raised Center FAB -->
      <nav class="shop-mobile-nav" aria-label="${I18n.t('cmp_main_nav')}">
        <div class="shop-mobile-nav__items">
          ${items.map(item => {
            if (item.isFab) {
              return `
                <button type="button" class="shop-mobile-nav__item shop-mobile-nav__item--fab"
                        id="shop-fab-trigger" aria-haspopup="true" aria-expanded="false"
                        onclick="Components.toggleShopSpeedDial()"
                        title="${I18n.t('cmp_speed_dial_title')}">
                  <span class="nav-icon" aria-hidden="true">${icon('plus', 22)}</span>
                </button>
              `;
            }
            const isActive = routeKey === item.key || (item.key === 'ledger' && route.startsWith('/shop/booking/'));
            return `
              <button type="button" class="shop-mobile-nav__item ${isActive ? 'active' : ''}"
                      onclick="Router.navigate('${item.path}')">
                <span class="nav-icon" aria-hidden="true">${icon(item.icon, 20)}</span>
                <span>${item.label}</span>
                ${(item.badge && item.badge > 0) ? `<span class="nav-badge" style="position:absolute; top:4px; right:14px; font-size:9px; min-width:16px; height:16px; line-height:16px; text-align:center; background:var(--color-error); color:var(--color-surface); border-radius:9999px; font-weight:700; display:inline-flex; align-items:center; justify-content:center;">${item.badge}</span>` : ''}
              </button>
            `;
          }).join('')}
        </div>
      </nav>
    `;
  }

  // === User Footer ===
  function userFooter() {
    return `<footer class="user-footer">
      <div class="user-footer__grid">
        <div class="user-footer__col">
          <h4>${I18n.t('app_name')}</h4>
          <a href="#">${I18n.t('footer_about')}</a>
          <a href="#">${I18n.t('footer_contact')}</a>
          <a href="#">${I18n.t('footer_terms')}</a>
          <a href="#">${I18n.t('footer_privacy')}</a>
        </div>
        <div class="user-footer__col">
          <h4>${I18n.t('footer_for_restaurants')}</h4>
          <a onclick="Router.navigate('/shop/application')">${I18n.t('footer_partner')}</a>
          <a onclick="Router.navigate('/shop/login')">${I18n.t('shop_admin')}</a>
        </div>
        <div class="user-footer__col">
          <h4>${I18n.t('footer_support')}</h4>
          <a href="#">${I18n.t('footer_help')}</a>
          <a href="#">${I18n.t('footer_faq')}</a>
        </div>
        <div class="user-footer__col">
          <h4>${I18n.t('categories')}</h4>
          <a href="#">${I18n.t('fine_dining')}</a>
          <a href="#">${I18n.t('casual_dining')}</a>
        </div>
      </div>
      <div class="user-footer__bottom">${I18n.t('footer_copyright')}</div>
    </footer>`;
  }

  // === Shop Branch Store & Multi-Branch Management ===
  const DEFAULT_MAIN_BRANCH = {
    id: 'branch_main',
    name: 'The Glass Pavilion',
    township: 'Yangon Downtown',
    meta: 'Yangon Downtown · Main Branch',
    isMain: true,
    status: 'active'
  };
  const DEFAULT_BRANCH_2 = {
    id: 'branch_inya',
    name: 'The Glass Pavilion (Inya Lake)',
    township: 'Mayangone',
    meta: 'Inya Lake · Branch Store',
    isMain: false,
    status: 'active'
  };

  function getShopBranches() {
    try {
      const saved = localStorage.getItem('shop_branches');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch (e) {}
    return [DEFAULT_MAIN_BRANCH, DEFAULT_BRANCH_2];
  }

  function getActiveBranchId() {
    try {
      const activeId = localStorage.getItem('active_shop_branch_id');
      if (activeId) return activeId;
    } catch (e) {}
    return 'branch_main';
  }

  // BD §4.2.2 & §3.28.2: Get stores accessible to current authenticated user
  // - shop_owner: all stores owned under active subscription
  // - shop_staff: only stores assigned in shop_user_shops (dropdown shown only if >= 2 stores)
  function getAccessibleShopBranches() {
    const allBranches = getShopBranches();
    let currentRole = 'shop_owner';
    try {
      const storedRole = localStorage.getItem('shop_user_role');
      if (storedRole) currentRole = storedRole;
    } catch (e) {}
    if (typeof Router !== 'undefined' && Router.getAuth) {
      const auth = Router.getAuth();
      if (auth && auth.role) currentRole = auth.role;
    }

    if (currentRole !== 'shop_staff') {
      return allBranches;
    }

    // For staff: retrieve assigned shops from storage or demo profile
    try {
      const savedAssigned = localStorage.getItem('shop_user_assigned_shops');
      if (savedAssigned) {
        const parsed = JSON.parse(savedAssigned);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const filtered = allBranches.filter(b => parsed.includes(b.name) || parsed.includes(b.id));
          if (filtered.length > 0) return filtered;
        }
      }
    } catch (e) {}

    let email = '';
    try {
      email = localStorage.getItem('shop_user_email') || '';
    } catch (e) {}
    if (typeof Router !== 'undefined' && Router.getAuth) {
      const auth = Router.getAuth();
      if (auth && auth.email) email = auth.email;
    }

    // Sarah Jenkins belongs to 2 stores (multi-store staff)
    if (email === 's.jenkins@partner-acme.com') {
      return allBranches;
    }

    // Default single-store staff (e.g. staff@glasspavilion.com, David Miller)
    const main = allBranches.find(b => b.isMain) || allBranches[0];
    return main ? [main] : allBranches;
  }

  function getActiveBranch() {
    const accessible = getAccessibleShopBranches();
    const activeId = getActiveBranchId();
    let found = accessible.find(b => b.id === activeId);

    // BD §4.2.2: If restored store is no longer accessible, default to first available
    if (!found) {
      found = accessible[0] || DEFAULT_MAIN_BRANCH;
      try {
        localStorage.setItem('active_shop_branch_id', found.id);
      } catch (e) {}
    }

    if (typeof Router !== 'undefined' && Router.authState && Router.authState.shop) {
      Router.authState.shop.shopName = found.name;
    }
    return found;
  }

  function switchShopBranch(branchId) {
    const accessible = getAccessibleShopBranches();
    const target = accessible.find(b => b.id === branchId);
    if (!target) return;

    try {
      localStorage.setItem('active_shop_branch_id', branchId);
    } catch (e) {}

    if (typeof Router !== 'undefined' && Router.authState && Router.authState.shop) {
      Router.authState.shop.shopName = target.name;
    }

    if (typeof showToast === 'function') {
      const lang = I18n.getLang();
      showToast(
        'success',
        I18n.t('cmp_branch_switched'),
        I18n.t('cmp_branch_switched_desc', { name: target.name })
      );
    }

    document.querySelectorAll('.sidebar-store-menu.open').forEach(el => el.classList.remove('open'));

    const currentHash = (window.location.hash.slice(1) || '').split('?')[0];
    if (currentHash === '/shop/add-branch') {
      Router.navigate('/shop/dashboard');
    } else {
      Router.handleRoute();
    }
  }

  function toggleShopBranchDropdown(e) {
    if (e && typeof e.stopPropagation === 'function') {
      e.stopPropagation();
    }
    const dd = document.getElementById('shop-header-branch-dropdown');
    if (!dd) return;
    const wasOpen = dd.classList.contains('open');
    document.querySelectorAll('.dropdown__menu.open').forEach(m => m.classList.remove('open'));
    if (!wasOpen) {
      dd.classList.add('open');
    }
  }

  function addShopBranch(branchData) {
    const branches = getShopBranches();
    const newBranch = {
      id: branchData.id || `branch_${Date.now()}`,
      name: branchData.name,
      township: branchData.township || 'Bahan',
      meta: branchData.meta || (branchData.township ? `${branchData.township} · Branch` : 'Branch Store'),
      phone: branchData.phone || '',
      description: branchData.description || '',
      business_license_url: branchData.business_license_url || null,
      tax_certificate_url: branchData.tax_certificate_url || null,
      lease_agreement_url: branchData.lease_agreement_url || null,
      status: 'active',
      createdAt: new Date().toISOString()
    };

    branches.push(newBranch);
    try {
      localStorage.setItem('shop_branches', JSON.stringify(branches));
      localStorage.setItem('s23_used_shops', branches.length);
    } catch (e) {}

    return newBranch;
  }

  function resetShopBranches() {
    try {
      localStorage.setItem('shop_branches', JSON.stringify([DEFAULT_MAIN_BRANCH]));
      localStorage.setItem('active_shop_branch_id', 'branch_main');
      localStorage.setItem('s23_used_shops', '1');
    } catch (e) {}

    if (typeof Router !== 'undefined' && Router.authState && Router.authState.shop) {
      Router.authState.shop.shopName = DEFAULT_MAIN_BRANCH.name;
    }
  }

  // === Shop Notification Dropdown Renderer ===
  function renderNotifDropdownList(shopNotifs, lang) {
    const currentLang = lang || (typeof I18n !== 'undefined' ? I18n.getLang() : 'en');
    const isMm = currentLang === 'mm';
    const isJa = currentLang === 'ja';

    if (!shopNotifs || shopNotifs.length === 0) {
      return `<div style="padding:28px 20px;text-align:center;color:var(--color-outline);font-size:13px;display:flex;flex-direction:column;align-items:center;gap:8px;">
        <span style="opacity:0.4;">${icon('bell', 28)}</span>
        <span>${I18n.t('cmp_notif_empty_yet')}</span>
      </div>`;
    }

    return shopNotifs.slice(0, 5).map((n, idx) => {
      const isUnread = !n.readAt;
      const title = isMm ? (n.title_mm || n.title) : (isJa ? (n.title_ja || n.title) : n.title);
      const body = isMm ? (n.body_mm || n.body) : (isJa ? (n.body_ja || n.body) : n.body);
      const timeStr = (typeof MockData !== 'undefined' && MockData.formatNotifTime)
        ? MockData.formatNotifTime(n.createdAt, isMm ? 'mm' : 'en')
        : (MockData.timeAgo ? MockData.timeAgo(n.createdAt) : (n.createdAt || ''));

      // Icon mapping & Category Colors
      let notifIcon = 'bell';
      let iconColor = 'var(--color-primary)';
      let iconBg = 'var(--color-primary-container)';

      if (n.type === 'shop_new_booking' || n.type === 'booking_confirmed') {
        notifIcon = 'calendar';
        iconColor = 'var(--color-success)';
        iconBg = 'var(--color-success-container)';
      } else if (n.type === 'booking_cancelled') {
        notifIcon = 'alertTriangle';
        iconColor = 'var(--color-error)';
        iconBg = 'var(--color-error-container)';
      } else if (n.type === 'guest_arrived' || n.type === 'table_seated') {
        notifIcon = 'userCheck';
        iconColor = 'var(--color-primary)';
        iconBg = 'var(--color-primary-container)';
      } else if (n.type === 'review_new') {
        notifIcon = 'star';
        iconColor = 'var(--color-account-status-remanded)';
        iconBg = 'var(--color-warning-container)';
      } else if (n.type === 'invoice_issued' || n.type === 'monthly_report' || n.type === 'payout_completed') {
        notifIcon = 'fileText';
        iconColor = 'var(--color-on-surface-variant)';
        iconBg = 'var(--color-surface-dim)';
      } else if (n.type === 'announcement' || n.type === 'system_maintenance' || n.type === 'feature_update') {
        notifIcon = 'info';
        iconColor = 'var(--color-primary)';
        iconBg = 'var(--color-info-container)';
      }

      return `
        <div class="dropdown-notif-item ${isUnread ? 'unread' : ''} ${idx === 0 && isUnread ? 'dropdown-notif-item--just-arrived' : ''}"
             onclick="Components.handleNotifDropdownClick('${n.id}');"
             role="button" tabindex="0"
             onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();Components.handleNotifDropdownClick('${n.id}');}">
          <div class="dropdown-notif-item__icon-wrap" style="flex-shrink:0;width:34px;height:34px;border-radius:8px;background:${iconBg};display:flex;align-items:center;justify-content:center;color:${iconColor};">
            ${icon(notifIcon, 16)}
          </div>
          <div class="dropdown-notif-item__content" style="flex:1;min-width:0;">
            <div class="dropdown-notif-item__row-top" style="display:flex;align-items:center;justify-content:space-between;gap:6px;">
              <span class="dropdown-notif-item__title" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-weight:700;font-size:13px;color:var(--color-on-surface);">${title}</span>
              ${isUnread ? `<span class="dropdown-notif-item__unread-indicator" style="font-size:9.5px;padding:1px 6px;border-radius:9999px;background:var(--color-primary-container);color:var(--color-primary);font-weight:700;flex-shrink:0;">${I18n.t('cmp_notif_new_badge')}</span>` : ''}
            </div>
            <div class="dropdown-notif-item__body" style="display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;line-height:1.4;font-size:12px;color:var(--color-on-surface-variant);margin-top:2px;">${body}</div>
            <div class="dropdown-notif-item__row-bottom" style="display:flex;align-items:center;justify-content:space-between;margin-top:4px;">
              <span class="dropdown-notif-item__time" style="font-size:11px;color:var(--color-outline);">${timeStr}</span>
              ${n.meta && n.meta.table ? `<span class="badge badge--neutral badge--xs" style="font-size:10px;padding:1px 5px;font-weight:600;">${n.meta.table}</span>` : ''}
            </div>
          </div>
        </div>
      `;
    }).join('');
  }

  // === Shop Sidebar ===
  function shopSidebar() {
    const route = window.location.hash.slice(1);
    const auth = Router.getAuth();
    let currentRole = (auth && auth.role) ? auth.role : 'shop_owner';
    try {
      const savedRole = localStorage.getItem('shop_user_role');
      if (savedRole) currentRole = savedRole;
    } catch (e) {}
    const isStaff = currentRole === 'shop_staff';

    const lang = I18n.getLang();
    const shopNotifs = (typeof MockData !== 'undefined' && MockData.shopNotifications) ? MockData.shopNotifications : [];
    const unreadCount = shopNotifs.filter(n => !n.readAt).length;

    const branches = getShopBranches();
    const activeBranch = getActiveBranch();
    const activeBranchId = activeBranch.id;

    let shopLimit = 3;
    try {
      const savedLimit = localStorage.getItem('s23_shop_limit');
      if (savedLimit !== null) shopLimit = parseInt(savedLimit, 10);
    } catch (e) {}

    const usedCount = branches.length;
    const isQuotaFull = usedCount >= shopLimit;

    // RBAC: BD §4.3.2 S-06 (Tables) & S-04 (Staff Accounts) are Owner-only (hidden for shop_staff)
    const operationsItems = [
      { icon: 'home', label: I18n.t('sidebar_dashboard'), path: '/shop/dashboard' },
      { icon: 'calendar', label: I18n.t('sidebar_booking_ledger'), path: '/shop/ledger' },
      { icon: 'layout', label: I18n.t('s06_live_floor_btn'), path: '/shop/live-floor' },
      { icon: 'phone', label: I18n.t('sidebar_manual_booking'), path: '/shop/manual-booking' },
    ];

    const capacityItems = [
      { icon: 'clock', label: I18n.t('sidebar_availability'), path: '/shop/availability' },
      ...(!isStaff ? [{ icon: 'grid', label: I18n.t('sidebar_tables_floor'), path: '/shop/tables' }] : []),
      { icon: 'share', label: I18n.t('sidebar_booking_link'), path: '/shop/booking-link' },
    ];

    const storeSecurityItems = [
      { icon: 'store', label: I18n.t('sidebar_shop_info'), path: '/shop/shop-info' },
      ...(!isStaff ? [{ icon: 'shield', label: I18n.t('sidebar_staff_accounts'), path: '/shop/staff-accounts' }] : []),
      { icon: 'lock', label: I18n.t('sidebar_security'), path: '/shop/security' },
    ];

    const menuGroups = [
      { section: I18n.t('sidebar_operations'), items: operationsItems },
      { section: I18n.t('sidebar_capacity_channels'), items: capacityItems },
      { section: I18n.t('sidebar_store_security'), items: storeSecurityItems },
      { section: I18n.t('sidebar_system_settings'), items: [
        { icon: 'sliders', label: I18n.t('sidebar_design_system'), path: '/shop/design-system' },
        { icon: 'settings', label: I18n.t('sidebar_appearance'), path: '/shop/appearance' },
      ]}
    ];

    const quotaText = (I18n.t('sidebar_quota_format'))
      .replace('{used}', usedCount)
      .replace('{limit}', shopLimit) + (isQuotaFull ? ` ${I18n.t('sidebar_quota_full')}` : '');

    return `<aside class="admin-sidebar shop-sidebar" id="admin-sidebar">
      <div class="admin-sidebar__brand">
        <div>
          <div class="admin-sidebar__brand-logo">
            <span>${I18n.t('app_name')}</span>
          </div>
          <div class="admin-sidebar__brand-sub">${activeBranch.name || auth.shopName || I18n.t('shop_portal')}</div>
        </div>
      </div>

      <nav class="admin-sidebar__nav">
        ${menuGroups.map(group => `
          ${group.section ? `<div class="admin-sidebar__section-title">${group.section}</div>` : ''}
          ${group.items.map(item => `
            <a class="admin-sidebar__item ${(route === item.path || (item.path.startsWith('/shop/booking/') && route.startsWith('/shop/booking/'))) ? 'active' : ''}" onclick="Router.navigate('${item.path}'); Components.closeSidebar();">
              <span class="nav-icon">${icon(item.icon)}</span>
              <span>${item.label}</span>
              ${item.badge ? `<span class="nav-badge" ${item.path === '/shop/notifications' ? 'data-badge="notifications"' : ''}>${item.badge}</span>` : (item.path === '/shop/notifications' ? `<span class="nav-badge" data-badge="notifications" style="display:none;"></span>` : '')}
            </a>
          `).join('')}
        `).join('')}
      </nav>
    </aside>`;
  }

  // === Shop Header ===
  function shopHeader(title) {
    const activeBranch = getActiveBranch();
    const branches = getAccessibleShopBranches();
    const activeBranchId = getActiveBranchId();
    const auth = Router.getAuth() || { name: 'Chef Aung', shopName: activeBranch.name, role: 'shop_owner' };
    const lang = I18n.getLang() || 'en';

    // BD §4.2.2: Strictly 2 choices (EN / MM). Japanese (JA) is added only when preferred_lang='ja'
    let preferredLang = 'en';
    try {
      preferredLang = localStorage.getItem('ez_preferred_lang') || localStorage.getItem('preferred_lang') || localStorage.getItem('shop_user_preferred_lang') || '';
    } catch (e) {}
    const showJa = preferredLang === 'ja' || lang === 'ja';
    const shopNotifs = (typeof MockData !== 'undefined' && MockData.shopNotifications) ? MockData.shopNotifications : [];
    const unreadCount = shopNotifs.filter(n => !n.readAt).length;
    let soundAlertsActive = false;
    try {
      const rawSoundPrefs = localStorage.getItem('shop_notification_prefs');
      if (rawSoundPrefs) {
        soundAlertsActive = JSON.parse(rawSoundPrefs).soundAlerts === true;
      }
    } catch (e) {}
    const activeDate = (typeof MockData !== 'undefined' && MockData.activeBusinessDate) ? MockData.activeBusinessDate : '2026-07-20';

    // Dynamic Shop & Connection States
    let shopStatus = 'active';
    try { shopStatus = localStorage.getItem('s01_shop_status') || 'active'; } catch (e) {}
    let isOffline = false;
    try { isOffline = localStorage.getItem('s09_offline') === 'true'; } catch (e) {}
    let isLiveStreamActive = false;
    if (typeof LiveStreamEngine !== 'undefined' && typeof LiveStreamEngine.isAutoLive === 'function') {
      isLiveStreamActive = LiveStreamEngine.isAutoLive();
    } else {
      try {
        const savedAuto = sessionStorage.getItem('ez_sim_autolive');
        if (savedAuto !== null) isLiveStreamActive = (savedAuto === 'true');
      } catch (e) {}
    }
    if (typeof ScreenS01 !== 'undefined' && typeof ScreenS01.getRenderState === 'function') {
      const renderState = ScreenS01.getRenderState();
      if (renderState && renderState.shopStatus) {
        shopStatus = renderState.shopStatus;
      }
    }

    // Determine state configuration
    let stateConfig = {
      modifier: 'shop-header__op-capsule--active',
      indicatorHtml: '<span class="ez-kpi-live-pulse" aria-hidden="true"></span>',
      textFull: I18n.t('cmp_status_active_prefix'),
      textStatus: 'Live',
      badgeClass: 'badge--success',
      badgeText: I18n.t('cmp_status_active_badge'),
      connText: I18n.t('cmp_status_active_conn'),
      connColor: 'var(--color-on-success-container)',
      popoverTitle: I18n.t('cmp_status_op_title')
    };

    if (isOffline) {
      stateConfig = {
        modifier: 'shop-header__op-capsule--offline',
        indicatorHtml: `<span class="shop-header__op-icon" style="color:var(--color-network-status-offline);" aria-hidden="true">${icon('wifiOff', 13)}</span>`,
        textFull: I18n.t('cmp_status_offline_prefix'),
        textStatus: I18n.t('cmp_status_offline_short'),
        badgeClass: 'badge--danger',
        badgeText: I18n.t('cmp_status_offline_badge'),
        connText: I18n.t('cmp_status_offline_conn'),
        connColor: 'var(--color-network-status-offline)',
        popoverTitle: I18n.t('cmp_status_conn_title')
      };
    } else if (shopStatus === 'suspended') {
      stateConfig = {
        modifier: 'shop-header__op-capsule--suspended',
        indicatorHtml: `<span class="shop-header__op-icon" style="color:var(--color-account-status-suspended);" aria-hidden="true">${icon('alertTriangle', 13)}</span>`,
        textFull: I18n.t('cmp_status_suspended_prefix'),
        textStatus: I18n.t('cmp_status_suspended_short'),
        badgeClass: 'badge--danger',
        badgeText: I18n.t('cmp_status_suspended_badge'),
        connText: I18n.t('cmp_status_suspended_conn'),
        connColor: 'var(--color-account-status-suspended)',
        popoverTitle: I18n.t('cmp_status_compliance_title')
      };
    } else if (shopStatus === 'closed') {
      stateConfig = {
        modifier: 'shop-header__op-capsule--closed',
        indicatorHtml: `<span class="shop-header__op-icon" style="color:var(--color-account-status-closed);" aria-hidden="true">${icon('lock', 13)}</span>`,
        textFull: I18n.t('cmp_status_closed_prefix'),
        textStatus: I18n.t('cmp_status_closed_short'),
        badgeClass: 'badge--neutral',
        badgeText: I18n.t('cmp_status_closed_badge'),
        connText: I18n.t('cmp_status_closed_conn'),
        connColor: 'var(--color-on-surface-variant)',
        popoverTitle: I18n.t('cmp_status_shop_title')
      };
    } else if (shopStatus === 'approved') {
      stateConfig = {
        modifier: 'shop-header__op-capsule--setup',
        indicatorHtml: `<span class="shop-header__op-icon" style="color:var(--color-account-status-remanded);" aria-hidden="true">${icon('settings', 13)}</span>`,
        textFull: I18n.t('cmp_status_approved_prefix'),
        textStatus: I18n.t('cmp_status_approved_short'),
        badgeClass: 'badge--warning',
        badgeText: I18n.t('cmp_status_approved_badge'),
        connText: I18n.t('cmp_status_approved_conn'),
        connColor: 'var(--color-account-status-remanded)',
        popoverTitle: I18n.t('cmp_status_onboarding_title')
      };
    } else if (!isLiveStreamActive) {
      stateConfig = {
        modifier: 'shop-header__op-capsule--paused',
        indicatorHtml: `<span class="shop-header__op-icon" style="color:var(--color-account-status-remanded);" aria-hidden="true">${icon('pauseCircle', 13)}</span>`,
        textFull: I18n.t('cmp_status_active_prefix'),
        textStatus: I18n.t('cmp_status_paused_short'),
        badgeClass: 'badge--warning',
        badgeText: I18n.t('cmp_status_paused_badge'),
        connText: I18n.t('cmp_status_paused_conn'),
        connColor: 'var(--color-account-status-remanded)',
        popoverTitle: I18n.t('cmp_status_stream_title')
      };
    }

    // Brand initial & active service shift calculation
    const rawShopName = auth.shopName || 'The Glass Pavilion';
    let shopInitial = 'L';
    if (rawShopName) {
      const clean = rawShopName.replace(/^(The\s+)/i, '').trim();
      shopInitial = clean.charAt(0).toUpperCase() || 'L';
    }

    let nowDt = new Date();
    if (typeof MockData !== 'undefined' && MockData.Clock && typeof MockData.Clock.getSimulatedNow === 'function') {
      nowDt = MockData.Clock.getSimulatedNow();
    }
    const nowHour = nowDt.getHours();
    const nowMins = nowHour * 60 + nowDt.getMinutes();
    const todayIso = `${nowDt.getFullYear()}-${String(nowDt.getMonth() + 1).padStart(2, '0')}-${String(nowDt.getDate()).padStart(2, '0')}`;
    const toMmNum = (str) => String(str).replace(/[0-9]/g, d => '၀၁၂၃၄၅၆၇၈၉'[d]);
    const parseHm = (hm) => {
      if (!hm || typeof hm !== 'string') return null;
      const [hh, mm] = hm.split(':').map(Number);
      return (isNaN(hh) || isNaN(mm)) ? null : hh * 60 + mm;
    };
    const inRange = (m, openM, closeM) => {
      if (openM === null || closeM === null) return false;
      return closeM >= openM ? (m >= openM && m < closeM) : (m >= openM || m < closeM);
    };

    const s05Api = (typeof ScreenS05 !== 'undefined' && typeof ScreenS05.getOperatingHoursForDate === 'function')
      ? ScreenS05
      : ((typeof ScreenS04 !== 'undefined' && typeof ScreenS04.getOperatingHoursForDate === 'function') ? ScreenS04 : null);
    const daySchedule = s05Api ? s05Api.getOperatingHoursForDate(todayIso) : null;

    let serviceText = 'Dinner Service • 17:00 – 22:00';
    let serviceStatusClass = 'is-open';

    if (shopStatus === 'closed') {
      serviceText = I18n.t('cmp_svc_closed');
      serviceStatusClass = 'is-closed';
    } else if (shopStatus === 'suspended') {
      serviceText = I18n.t('cmp_svc_suspended');
      serviceStatusClass = 'is-closed';
    } else if (daySchedule && daySchedule.isClosed) {
      serviceText = I18n.t('cmp_svc_closed_today');
      serviceStatusClass = 'is-closed';
    } else if (daySchedule && Array.isArray(daySchedule.shifts) && daySchedule.shifts.length > 0) {
      const s1 = daySchedule.shifts[0];
      const s2 = daySchedule.shifts[1];
      const s1Open = parseHm(s1.open);
      const s1Close = parseHm(s1.close);
      const s2Open = s2 ? parseHm(s2.open) : null;
      const s2Close = s2 ? parseHm(s2.close) : null;
      const fmtRange = (a, b) => lang === 'mm' ? `${toMmNum(a)} – ${toMmNum(b)}` : `${a} – ${b}`;

      if (inRange(nowMins, s1Open, s1Close)) {
        const range = fmtRange(s1.open, s1.close);
        if (s2) {
          serviceText = I18n.t('cmp_svc_lunch', { range });
        } else {
          serviceText = I18n.t('cmp_svc_open', { range });
        }
        serviceStatusClass = 'is-open';
      } else if (s2 && s1Close !== null && s2Open !== null && nowMins >= s1Close && nowMins < s2Open) {
        const range = fmtRange(s1.close, s2.open);
        serviceText = I18n.t('cmp_svc_prep', { range });
        serviceStatusClass = 'is-prep';
      } else if (s2 && inRange(nowMins, s2Open, s2Close)) {
        const range = fmtRange(s2.open, s2.close);
        serviceText = I18n.t('cmp_svc_dinner', { range });
        serviceStatusClass = 'is-open';
      } else {
        const openDisp = lang === 'mm' ? toMmNum(s1.open) : s1.open;
        serviceText = I18n.t('cmp_svc_closed_opens', { time: openDisp });
        serviceStatusClass = 'is-closed';
      }
    } else if (nowHour >= 11 && nowHour < 15) {
      serviceText = I18n.t('cmp_svc_lunch', { range: lang === 'mm' ? toMmNum('11:00 – 15:00') : '11:00 – 15:00' });
      serviceStatusClass = 'is-open';
    } else if (nowHour >= 15 && nowHour < 17) {
      serviceText = I18n.t('cmp_svc_prep', { range: lang === 'mm' ? toMmNum('15:00 – 17:00') : '15:00 – 17:00' });
      serviceStatusClass = 'is-prep';
    } else if (nowHour >= 17 && nowHour < 22) {
      serviceText = I18n.t('cmp_svc_dinner', { range: lang === 'mm' ? toMmNum('17:00 – 22:00') : '17:00 – 22:00' });
      serviceStatusClass = 'is-open';
    } else {
      serviceText = I18n.t('cmp_svc_closed_opens', { time: lang === 'mm' ? toMmNum('11:00') : '11:00' });
      serviceStatusClass = 'is-closed';
    }

    return `
      ${globalEmergencyBanner()}
      ${shopOfflineBanner()}
      <header class="admin-header shop-header" id="shop-header">
      <!-- Full-Width Mobile Search Overlay (<768px) -->
      <div class="shop-header__search-overlay" id="shop-header-search-overlay" role="search" aria-label="Quick Search">
        <button type="button" class="shop-header__search-overlay-back" onclick="Components.closeShopMobileSearch()" title="${I18n.t('cmp_search_close')}" aria-label="Close search">
          ${icon('arrowLeft', 18)}
        </button>
        <div class="shop-header__search-overlay-input-wrap">
          <span class="shop-header__search-overlay-icon" aria-hidden="true">${icon('search', 15)}</span>
          <input type="text"
                 class="shop-header__search-overlay-input"
                 placeholder="${I18n.t('cmp_search_placeholder')}"
                 id="shop-mobile-search-input"
                 autocomplete="off"
                 oninput="Components.handleShopSearch(this.value, true)"
                 onfocus="Components.handleShopSearch(this.value, true)"
                 onkeydown="Components.handleShopSearchKey(event, this.value, true)" />
          <button type="button" class="shop-header__search-overlay-clear" id="shop-mobile-search-clear" onclick="Components.clearShopMobileSearch()" title="Clear search" style="display:none;" aria-label="Clear search input">
            ${icon('x', 14)}
          </button>
        </div>
        <div class="shop-search-dropdown shop-search-dropdown--mobile" id="shop-mobile-search-dropdown" style="display:none;"></div>
      </div>

      <div class="admin-header__left" style="display:flex;align-items:center;gap:12px;">
        <button class="admin-header__hamburger" onclick="Components.toggleSidebar()">${icon('menu')}</button>
        <div class="shop-header__brand-wrap dropdown" style="position:relative;">
          <div class="shop-header__brand-block"
               ${branches.length >= 2 ? `onclick="Components.toggleShopBranchDropdown(event)"` : `onclick="Router.navigate('/shop/shop-info')"`}
               role="button" tabindex="0"
               aria-label="${rawShopName} - ${branches.length >= 2 ? I18n.t('cmp_store_switch') : I18n.t('cmp_store_profile')}"
               title="${rawShopName}">
            <div class="shop-header__brand-badge" aria-hidden="true">${shopInitial}</div>
            <div class="shop-header__brand-meta">
              <div style="display:flex;align-items:center;gap:4px;">
                <span class="shop-header__brand-title">${rawShopName}</span>
                ${branches.length >= 2 ? `<span style="display:inline-flex;color:var(--color-on-surface-variant);opacity:0.7;">${icon('chevronDown', 12)}</span>` : ''}
              </div>
              <div class="shop-header__brand-sub">
                <span class="shop-header__brand-dot ${serviceStatusClass}" aria-hidden="true"></span>
                <span class="shop-header__brand-service">${serviceText}</span>
              </div>
            </div>
          </div>
          ${branches.length >= 2 ? `
            <div class="dropdown__menu dropdown__menu--left shop-header-branch-dropdown" id="shop-header-branch-dropdown" style="top:calc(100% + 8px);">
              <div style="padding:8px 12px;font-size:11px;font-weight:700;color:var(--color-outline);letter-spacing:0.04em;border-bottom:1px solid var(--color-outline-variant);">
                ${I18n.t('cmp_store_switch_header')}
              </div>
              ${branches.map(b => `
                <button type="button" class="dropdown__item ${b.id === activeBranchId ? 'active' : ''}"
                        onclick="document.getElementById('shop-header-branch-dropdown')?.classList.remove('open'); Components.switchShopBranch('${b.id}');"
                        style="display:flex;align-items:center;gap:8px;padding:8px 12px;width:100%;text-align:left;background:none;border:none;cursor:pointer;">
                  ${icon('store', 14)}
                  <span style="flex:1;font-weight:${b.id === activeBranchId ? '700' : '500'};color:var(--color-on-surface);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${b.name}</span>
                  ${b.id === activeBranchId ? `<span style="color:var(--color-success);flex-shrink:0;">${icon('check', 14)}</span>` : ''}
                </button>
              `).join('')}
            </div>
          ` : ''}
        </div>
        <div class="shop-header__op-capsule ${stateConfig.modifier}" tabindex="0" role="button"
             onclick="if(typeof LiveStreamEngine!=='undefined'&&typeof LiveStreamEngine.toggleAutoLive==='function'){LiveStreamEngine.toggleAutoLive();}"
             style="cursor:pointer;"
             title="${I18n.t('cmp_live_toggle_title')}">
          <div class="shop-header__op-segment shop-header__op-segment--status">
            ${stateConfig.indicatorHtml}
            <span class="shop-header__op-text-full">${stateConfig.textFull}</span>
            <span class="shop-header__op-text-live">${stateConfig.textStatus}</span>
          </div>
          <span class="shop-header__op-divider" aria-hidden="true"></span>
          <div class="shop-header__op-segment shop-header__op-segment--date">
            <span class="shop-header__op-icon" aria-hidden="true">${icon('calendar', 13)}</span>
            <span class="shop-header__op-date-full">${activeDate}</span>
            <span class="shop-header__op-date-short">${activeDate.slice(5)}</span>
          </div>
          <div class="shop-header__op-popover" role="tooltip">
            <div class="shop-header__op-popover-header">
              <span class="shop-header__op-popover-title">${stateConfig.popoverTitle}</span>
              <span class="badge ${stateConfig.badgeClass}">${stateConfig.badgeText}</span>
            </div>
            <div class="shop-header__op-popover-item">
              <span class="shop-header__op-popover-label">${icon('calendar', 14)} ${I18n.t('cmp_business_date')}:</span>
              <strong>${activeDate}</strong>
            </div>
            <div class="shop-header__op-popover-item">
              <span class="shop-header__op-popover-label">${icon('trending', 14)} ${I18n.t('cmp_connection')}:</span>
              <span style="color:${stateConfig.connColor};font-weight:600;">${stateConfig.connText}</span>
            </div>
            <div class="shop-header__op-popover-hint" style="font-size:11px;color:var(--color-on-surface-variant);margin-top:4px;border-top:1px dashed var(--color-outline-variant);padding-top:4px;display:flex;align-items:center;gap:4px;">
              ${icon('refresh', 11)} <span>${I18n.t('cmp_capsule_hint')}</span>
            </div>
          </div>
        </div>
        <div class="admin-header__search-container">
          <span class="admin-header__search-icon">${icon('search', 14)}</span>
          <input type="text"
                 class="admin-header__search-input"
                 placeholder="${I18n.t('shop_search_placeholder')}"
                 id="shop-header-search"
                 autocomplete="off"
                 oninput="Components.handleShopSearch(this.value, false)"
                 onfocus="Components.handleShopSearch(this.value, false)"
                 onkeydown="Components.handleShopSearchKey(event, this.value, false)" />
          <div class="shop-search-dropdown" id="shop-search-dropdown" style="display:none;"></div>
        </div>
      </div>
      <div class="admin-header__right" style="display:flex;align-items:center;gap:12px;">
        <!-- Mobile Search Trigger Button (<768px) -->
        <button type="button" class="header-btn shop-header__search-trigger" onclick="Components.openShopMobileSearch()" title="${I18n.t('search')}" aria-label="Open Search">
          ${icon('search', 18)}
        </button>
        ${langDropdown()}
        <div class="dropdown">
          <div class="user-header__avatar" onclick="this.parentElement.querySelector('.dropdown__menu').classList.toggle('open')" title="${auth.name || 'Chef Aung'}">
            ${(auth.name || 'Chef Aung').charAt(0)}
          </div>
          <div class="dropdown__menu dropdown__menu--right">
            <div style="padding:8px 12px;font-weight:600;font-size:14px;">${auth.name || 'Chef Aung'}</div>
            <div style="padding:2px 12px 8px;font-size:12px;color:var(--color-outline);">${auth.role === 'shop_staff' ? (I18n.t('role_shop_staff')) : ((auth.role === 'shop_owner' || !auth.role) ? (I18n.t('role_shop_owner')) : auth.role)}</div>
            <div class="dropdown__divider"></div>
            <button class="dropdown__item" onclick="if (typeof Components !== 'undefined' && Components.closeAllPopovers) Components.closeAllPopovers(); Router.navigate('/shop/shop-info')">${icon('store')} ${I18n.t('sidebar_shop_info')}</button>
            <button class="dropdown__item" onclick="if (typeof Components !== 'undefined' && Components.closeAllPopovers) Components.closeAllPopovers(); Router.navigate('/shop/appearance')">${icon('settings')} ${I18n.t('cmp_appearance_theme')}</button>
            <button class="dropdown__item" onclick="if (typeof Components !== 'undefined' && Components.closeAllPopovers) Components.closeAllPopovers(); Router.navigate('/shop/security')">${icon('lock')} ${I18n.t('security_settings')}</button>
            <div class="dropdown__divider dropdown-lang-row--mobile-only"></div>
            <div class="dropdown-lang-row dropdown-lang-row--mobile-only">
              <div class="dropdown-lang-row__label">
                <span class="dropdown-lang-row__icon">${icon('globe', 15)}</span>
                <span>${I18n.t('cmp_language')}</span>
              </div>
              <div class="dropdown-lang-row__pills" role="group" aria-label="Language selection">
                <button type="button" class="dropdown-lang-pill ${(lang || 'en') === 'en' ? 'active' : ''}" onclick="I18n.setLang('en'); App.render();">EN</button>
                <button type="button" class="dropdown-lang-pill ${lang === 'mm' ? 'active' : ''}" onclick="I18n.setLang('mm'); App.render();">MM</button>
                ${showJa ? `<button type="button" class="dropdown-lang-pill ${lang === 'ja' ? 'active' : ''}" onclick="I18n.setLang('ja'); App.render();">JA</button>` : ''}
              </div>
            </div>
            <div class="dropdown__divider"></div>
            <button class="dropdown__item" onclick="Router.logoutShop()">${icon('logout')} ${I18n.t('logout')}</button>
          </div>
        </div>
      </div>
    </header>`;
  }

  // === Shop Footer ===
  function shopFooter() {
    const lang = I18n.getLang();
    return `<footer class="shop-footer" style="padding:14px 24px; border-top:1px solid var(--color-outline-variant); display:flex; justify-content:space-between; align-items:center; font-size:12px; color:var(--color-outline); background:var(--color-surface); margin-top:auto; flex-wrap:wrap; gap:8px;">
      <div style="display:flex;align-items:center;gap:8px;">
        <strong>EzBookNow Shop Manager</strong>
        <span>·</span>
        <span>v1.5.9</span>
        <span>·</span>
        <span style="color:var(--color-success);display:inline-flex;align-items:center;gap:4px;">● ${I18n.t('cmp_system_operational')}</span>
      </div>
      <div>© 2026 EzBookNow Merchant Network. All rights reserved.</div>
    </footer>`;
  }

  // === Shop Layout ===
  function shopLayout(title, content) {
    return `
      <div class="admin-layout shop-layout">
        ${shopSidebar()}
        <div class="sidebar-overlay" id="sidebar-overlay" onclick="Components.closeSidebar()"></div>
        <div style="flex:1;display:flex;flex-direction:column;min-width:0;min-height:100vh;">
          ${shopHeader(title)}
          <main class="admin-content shop-content animate-fade-in" style="flex:1;">
            <div class="admin-content__inner">${content}</div>
          </main>
          ${shopFooter()}
        </div>
        ${shopMobileNav()}
      </div>
    `;
  }

  // === Admin Sidebar (Compatibility delegation) ===
  function adminSidebar(portal) {
    if (portal === 'shop') return shopSidebar();
    const route = window.location.hash.slice(1);
    const auth = Router.getAuth();
    const brandName = I18n.t('app_name');
    const brandSub = I18n.t('system_operator');
    const pendingCount = MockData.shopApplications ? MockData.shopApplications.filter(a => a.status === 'pending').length : 0;
    const menuItems = [
      { section: I18n.t('sidebar_core_pkg1'), items: [
        { icon: 'home', label: I18n.t('sidebar_dashboard'), path: '/admin/dashboard' },
        { icon: 'store', label: I18n.t('sidebar_shop_approvals'), path: '/admin/shop-review', badge: pendingCount },
        { icon: 'store', label: I18n.t('sidebar_shop_management'), path: '/admin/shop-management' },
        { icon: 'users', label: I18n.t('sidebar_users'), path: '/admin/users' },
        { icon: 'barChart', label: I18n.t('sidebar_reports'), path: '/admin/reports' },
        { icon: 'fileText', label: I18n.t('sidebar_audit_log'), path: '/admin/audit-log' },
        { icon: 'shield', label: I18n.t('sidebar_operators'), path: '/admin/operators' },
        { icon: 'grid', label: I18n.t('sidebar_master'), path: '/admin/master' },
      ]},
      { section: I18n.t('sidebar_growth_pkg2'), items: [
        { icon: 'tag', label: I18n.t('sidebar_coupons'), path: '/admin/coupons' },
        { icon: 'send', label: I18n.t('sidebar_announcements'), path: '/admin/announcements' },
        { icon: 'target', label: I18n.t('sidebar_ranking'), path: '/admin/ranking' },
        { icon: 'trending', label: I18n.t('sidebar_access_analytics'), path: '/admin/analytics' },
      ]},
      { section: I18n.t('sidebar_enterprise_pkg3'), items: [
        { icon: 'creditCard', label: I18n.t('sidebar_billing_plans'), path: '/admin/billing' },
        { icon: 'fileText', label: I18n.t('sidebar_invoices'), path: '/admin/invoices' },
        { icon: 'award', label: I18n.t('sidebar_points'), path: '/admin/points' },
        { icon: 'dollarSign', label: I18n.t('sidebar_refunds'), path: '/admin/refunds' },
      ]},
      { section: I18n.t('sidebar_system_settings'), items: [
        { icon: 'settings', label: I18n.t('sidebar_appearance'), path: '/admin/appearance' },
        { icon: 'lock', label: I18n.t('sidebar_security'), path: '/admin/security' },
      ]}
    ];

    return `<aside class="admin-sidebar" id="admin-sidebar">
      <div class="admin-sidebar__brand">
        <div>
          <div class="admin-sidebar__brand-logo">${brandName}</div>
          <div class="admin-sidebar__brand-sub">${brandSub}</div>
        </div>
      </div>
      <nav class="admin-sidebar__nav">
        ${menuItems.map(group => `
          ${group.section ? `<div class="admin-sidebar__section-title">${group.section}</div>` : ''}
          ${group.items.map(item => `
            <a class="admin-sidebar__item ${route === item.path ? 'active' : ''}" onclick="Router.navigate('${item.path}'); Components.closeSidebar();">
              <span class="nav-icon">${icon(item.icon)}</span>
              <span>${item.label}</span>
              ${item.badge ? `<span class="nav-badge">${item.badge}</span>` : ''}
            </a>
          `).join('')}
        `).join('')}
      </nav>
      <div class="admin-sidebar__footer">
        <a class="admin-sidebar__item" onclick="Router.navigate('/admin/login'); Components.closeSidebar();">
          <span class="nav-icon">${icon('logout')}</span>
          <span>${I18n.t('logout')}</span>
        </a>
      </div>
    </aside>`;
  }

  // === Admin Header (Compatibility delegation) ===
  function adminHeader(title, portal) {
    if (portal === 'shop') return shopHeader(title);
    const auth = Router.getAuth();
    return `
      ${globalEmergencyBanner()}
      <header class="admin-header">
      <div class="admin-header__left">
        <button class="admin-header__hamburger" onclick="Components.toggleSidebar()">${icon('menu')}</button>
      </div>
      <div class="admin-header__right">
        <span class="badge badge--info" style="font-size:11px;">● ${I18n.t('ip_address')}: ${auth.ip}</span>
        <span class="badge badge--success" style="font-size:11px;">● ${I18n.t('twofa_enabled')}</span>
        ${langSwitcher()}
        <div class="dropdown">
          <div class="user-header__avatar" onclick="this.parentElement.querySelector('.dropdown__menu').classList.toggle('open')">
            ${auth.name.charAt(0)}
          </div>
          <div class="dropdown__menu">
            <div style="padding:8px 12px;font-weight:600;font-size:14px;">${auth.name}</div>
            <div style="padding:2px 12px 8px;font-size:12px;color:var(--color-outline);">${auth.role}</div>
            <div class="dropdown__divider"></div>
            <button class="dropdown__item" onclick="Router.navigate('/admin/security')">${icon('lock')} ${I18n.t('security_settings')}</button>
            <button class="dropdown__item" onclick="Router.navigate('/admin/login')">${icon('logout')} ${I18n.t('logout')}</button>
          </div>
        </div>
      </div>
    </header>`;
  }

  // === Sidebar Toggle ===
  function toggleSidebar() {
    const sidebar = document.getElementById('admin-sidebar');
    const overlay = document.getElementById('sidebar-overlay');
    if (sidebar) sidebar.classList.toggle('open');
    if (overlay) overlay.classList.toggle('active');
  }

  function closeSidebar() {
    const sidebar = document.getElementById('admin-sidebar');
    const overlay = document.getElementById('sidebar-overlay');
    if (sidebar) sidebar.classList.remove('open');
    if (overlay) overlay.classList.remove('active');
  }

  // === Status Badge ===
  function statusBadge(status) {
    // If it's a known reservation status, use the unified token-compliant reservation badge
    const resStatuses = ['confirmed', 'pending', 'checked_in', 'completed', 'cancelled', 'no_show', 'noshow', 'sync_conflict'];
    if (resStatuses.includes(status)) {
      return reservationStatusBadge(status === 'noshow' ? 'no_show' : status);
    }
    const statusMap = {
      confirmed: 'confirmed', active: 'active', completed: 'completed', success: 'success',
      pending: 'pending', waiting: 'waiting',
      cancelled: 'cancelled', rejected: 'rejected', error: 'error',
      no_show: 'no-show', 'no-show': 'no-show',
      checked_in: 'checked-in', 'checked-in': 'checked-in',
      expired: 'expired',
      notified: 'notified',
      reviewing: 'reviewing',
      paid: 'success', unpaid: 'pending', overdue: 'error',
      requested: 'pending', approved: 'confirmed', processing: 'info',
      suspended: 'cancelled',
      pending_sync: 'pending',
      sync_conflict: 'error'
    };
    const key = `status_${status}`;
    const label = I18n.t(key) !== key ? I18n.t(key) : status.charAt(0).toUpperCase() + status.slice(1).replace(/_/g, ' ');
    return `<span class="badge badge--${statusMap[status] || 'info'}"><span class="badge-dot"></span> ${label}</span>`;
  }

  // === Unified Reservation Status Badge & Indicators (Basic Design Aligned) ===
  function getReservationStatusConfig(status) {
    const configs = {
      confirmed: {
        bg: 'var(--color-reservation-status-confirmed-bg)',
        text: 'var(--color-reservation-status-confirmed)',
        border: 'var(--color-reservation-status-confirmed-border)',
        dot: 'var(--color-success)',
        key: 'status_confirmed'
      },
      pending: {
        bg: 'var(--color-reservation-status-pending-bg)',
        text: 'var(--color-reservation-status-pending)',
        border: 'var(--color-reservation-status-pending-border)',
        dot: 'var(--color-warning)',
        key: 'status_pending'
      },
      checked_in: {
        bg: 'var(--color-reservation-status-checked-in-bg)',
        text: 'var(--color-reservation-status-checked-in)',
        border: 'var(--color-reservation-status-checked-in-border)',
        dot: 'var(--color-on-surface)',
        key: 'status_checked_in'
      },
      completed: {
        bg: 'var(--color-reservation-status-completed-bg)',
        text: 'var(--color-reservation-status-completed)',
        border: 'var(--color-reservation-status-completed-border)',
        dot: 'var(--color-on-surface-variant)',
        key: 'status_completed'
      },
      cancelled: {
        bg: 'var(--color-reservation-status-cancelled-bg)',
        text: 'var(--color-reservation-status-cancelled)',
        border: 'var(--color-reservation-status-cancelled-border)',
        dot: 'var(--color-error)',
        key: 'status_cancelled'
      },
      no_show: {
        bg: 'var(--color-reservation-status-no-show-bg)',
        text: 'var(--color-reservation-status-no-show)',
        border: 'var(--color-reservation-status-no-show-border)',
        dot: 'var(--color-error)',
        key: 'status_no_show'
      },
      sync_trial_ended: {
        bg: 'var(--color-error-container)',
        text: 'var(--color-error)',
        border: 'var(--color-error-container)',
        dot: 'var(--color-error)',
        key: 'trial_ended_sync_badge'
      }
    };
    return configs[status] || configs.confirmed;
  }

  function reservationStatusBadge(status) {
    const cfg = getReservationStatusConfig(status);
    const label = I18n.t(cfg.key) !== cfg.key ? I18n.t(cfg.key) : (status.charAt(0).toUpperCase() + status.slice(1).replace(/_/g, ' '));
    return `<span class="s09-booking-cell__status" style="background:${cfg.bg}; color:${cfg.text}; border:1px solid ${cfg.border}; font-size:11.5px; font-weight:600; display:inline-flex; align-items:center; gap:4px; padding:2px 8px; border-radius:var(--radius-full, 9999px);"><span class="s09-booking-cell__dot" style="width:6px; height:6px; border-radius:50%; flex-shrink:0; background:${cfg.dot};"></span><span>${label}</span></span>`;
  }

  function reservationStatusBadges(b, options = {}) {
    if (!b) return '';
    const badges = [];
    const isMm = (typeof I18n !== 'undefined' && I18n.getLang) ? I18n.getLang() === 'mm' : false;

    // 1. Primary Status, Sync Conflict, or Subscription Trial Ended Sync Block
    if (b.is_conflict || b.status === 'sync_conflict') {
      badges.push(`
        <span class="s09-booking-cell__status" style="background:var(--color-error-container); color:var(--color-error); border:1px solid var(--color-error-container); font-size:11.5px; font-weight:600; display:inline-flex; align-items:center; gap:4px; padding:2px 8px; border-radius:var(--radius-full, 9999px);">
          ${icon('alertTriangle', 12)}
          <span>${I18n.t('cmp_badge_sync_conflict')}</span>
        </span>
      `);
    } else if (b.sync_error === 'trial_ended' || b.status === 'sync_trial_ended') {
      badges.push(`
        <span class="s09-booking-cell__status s09-booking-cell__status--trial-ended" style="background:var(--color-error-container); color:var(--color-error); border:1px solid var(--color-error); font-size:11.5px; font-weight:600; display:inline-flex; align-items:center; gap:4px; padding:2px 8px; border-radius:var(--radius-full, 9999px);" title="${I18n.t('trial_ended_sync_tooltip')}">
          ${icon('alertCircle', 12)}
          <span>${I18n.t('trial_ended_sync_badge')}</span>
        </span>
      `);
    } else {
      badges.push(reservationStatusBadge(b.status));
    }

    // 2. Offline Sync Lifecycle Badges (pending_sync / retrying / synced / arrived_late_sync)
    if (b.sync_status === 'retrying') {
      badges.push(`
        <span class="s09-booking-cell__status" style="background:var(--color-warning-container); color:var(--color-on-warning-container); border:1px solid var(--color-warning); font-size:11.5px; font-weight:600; display:inline-flex; align-items:center; gap:4px; padding:2px 8px; border-radius:var(--radius-full, 9999px);" title="${I18n.t('cmp_badge_retrying_sync')}">
          ${icon('refresh', 12)}
          <span>${I18n.t('cmp_badge_retrying_sync')}</span>
        </span>
      `);
    } else if (b.sync_status === 'arrived_late_sync') {
      badges.push(`
        <span class="s09-booking-cell__status" style="background:var(--color-warning-container); color:var(--color-on-warning-container); border:1px solid var(--color-warning); font-size:11.5px; font-weight:600; display:inline-flex; align-items:center; gap:4px; padding:2px 8px; border-radius:var(--radius-full, 9999px);" title="${I18n.t('cmp_badge_late_sync_review')}">
          ${icon('clock', 12)}
          <span>${I18n.t('cmp_badge_late_sync_review')}</span>
        </span>
      `);
    } else if (b.sync_status === 'synced') {
      badges.push(`
        <span class="s09-booking-cell__status" style="background:var(--color-success-container); color:var(--color-on-success-container); border:1px solid var(--color-success); font-size:11.5px; font-weight:600; display:inline-flex; align-items:center; gap:4px; padding:2px 8px; border-radius:var(--radius-full, 9999px);" title="${I18n.t('cmp_badge_synced')}">
          ${icon('checkCircle', 12)}
          <span>${I18n.t('cmp_badge_synced')}</span>
        </span>
      `);
    } else if (b.pending_sync || b.source === 'offline_queue') {
      badges.push(`
        <span class="s09-booking-cell__status" style="background:var(--color-info-container); color:var(--color-primary); border:1px solid var(--color-outline-variant); font-size:11.5px; font-weight:600; display:inline-flex; align-items:center; gap:4px; padding:2px 8px; border-radius:var(--radius-full, 9999px);" title="${I18n.t('pending_sync')}">
          ${icon('refresh', 12)}
          <span>${I18n.t('cmp_badge_pending_sync')}</span>
        </span>
      `);
    }

    // 3. Unchecked-in warning badge (BAT-06)
    const isUnchk = b.is_unchecked_in || (typeof options.isUncheckedIn === 'function' ? options.isUncheckedIn(b) : false);
    if (isUnchk) {
      const unchkLabel = I18n.t('cmp_badge_not_checked_in');
      badges.push(`
        <span class="s09-booking-cell__status" style="background:var(--color-warning-container); color:var(--color-on-warning-container); border:1px solid var(--color-warning); font-size:11.5px; font-weight:600; display:inline-flex; align-items:center; gap:4px; padding:2px 8px; border-radius:var(--radius-full, 9999px);" title="${I18n.t('not_checked_in_tooltip')}">
          ${icon('clock', 12)}
          <span>${unchkLabel}</span>
        </span>
      `);
    }

    // 4. Out-of-hours warning badge (BAT-04)
    const isWalkIn = b.source === 'walk_in'
      || b.is_walk_in === true
      || (b.name && b.name.toLowerCase().includes('walk-in'));
    const isActivePreArrival = b.status === 'pending' || b.status === 'confirmed';
    const isOoh = isActivePreArrival && !isWalkIn && (b.is_out_of_hours || (typeof options.isOutOfHours === 'function' ? options.isOutOfHours(b) : false));
    if (isOoh) {
      const oohLabel = I18n.t('cmp_badge_out_of_hours');
      badges.push(`
        <span class="s09-booking-cell__status" style="background:var(--color-warning-container); color:var(--color-on-warning-container); border:1px solid var(--color-warning); font-size:11.5px; font-weight:600; display:inline-flex; align-items:center; gap:4px; padding:2px 8px; border-radius:var(--radius-full, 9999px);" title="${I18n.t('out_of_hours_tooltip')}">
          ${icon('alertTriangle', 12)}
          <span>${oohLabel}</span>
        </span>
      `);
    }

    // 5. Guest Callback Required (BD §3.16 / §3.27 — online guest pending only)
    const isGuest = !b.user_id || b.user_id === 'null' || b.user_id === null;
    const isOnlineSource = (b.source === 'online' || !b.source);
    if (isGuest && isOnlineSource && b.status === 'pending' && !b.guest_phone_verified_at) {
      badges.push(`
        <span class="s09-booking-cell__status" style="background:var(--color-info-container); color:var(--color-primary); border:1px solid var(--color-outline-variant); font-size:11.5px; font-weight:600; display:inline-flex; align-items:center; gap:4px; padding:2px 8px; border-radius:var(--radius-full, 9999px);" title="${I18n.t('callback_required_tooltip')}">
          ${icon('phone', 12)}
          <span>${I18n.t('cmp_badge_callback')}</span>
        </span>
      `);
    }

    return badges.join('');
  }

  // === Booking Card (S-01 mobile-first list item, < 768px) ===
  function bookingCard(b) {
    const lang = I18n.getLang();
    const isMm = lang === 'mm';
    const notes = isMm && b.notes_mm ? b.notes_mm : (b.notes || '');
    const seatTags = (b.preferred_seat_tags || []).join(', ');
    const guestsLabel = I18n.t('s03b_guests_unit');
    const autoAssign = I18n.t('s01_auto_assign');
    return `
      <li class="booking-card" data-id="${b.id}">
        <button type="button" class="booking-card__main" onclick="Router.navigate('/shop/booking/${b.id}')">
          <span class="booking-card__time" aria-hidden="true">${b.time}</span>
          <span class="booking-card__text">
            <span class="booking-card__guest">${b.name}</span>
            <span class="booking-card__meta">${b.guests} ${guestsLabel} · ${b.table || autoAssign}</span>
          </span>
          ${statusBadge(b.status)}
        </button>
        <button type="button" class="booking-card__toggle" data-toggle="${b.id}" aria-expanded="false" aria-label="${I18n.t('cmp_booking_details_aria', { name: b.name })}" onclick="ScreenS01.toggleDetails('${b.id}')">
          <span aria-hidden="true">${icon('chevronDown', 20)}</span>
        </button>
        <div class="booking-card__details" data-detail="${b.id}">
          ${b.phone ? `<div class="booking-card__detail-row"><span class="booking-card__detail-ic" aria-hidden="true">${icon('phone', 16)}</span><span>${b.phone}</span></div>` : ''}
          ${seatTags ? `<div class="booking-card__detail-row"><span class="booking-card__detail-ic" aria-hidden="true">${icon('mapPin', 16)}</span><span>${I18n.t('s01_seat_tags')}: ${seatTags}</span></div>` : ''}
          ${notes ? `<div class="booking-card__detail-row"><span class="booking-card__detail-ic" aria-hidden="true">${icon('info', 16)}</span><span>${notes}</span></div>` : ''}
        </div>
      </li>
    `;
  }

  // === Star Rating Display ===
  function starRating(rating, interactive = false) {
    let html = '<div class="star-rating' + (interactive ? '' : ' star-rating--readonly') + '">';
    for (let i = 1; i <= 5; i++) {
      const starSvg = i <= rating ? icon('star', 16) : icon('starEmpty', 16);
      html += `<span class="star-rating__star ${i <= rating ? 'filled' : ''}" style="display:inline-flex; align-items:center;" ${interactive ? `onclick="setRating(${i})"` : ''}>${starSvg}</span>`;
    }
    html += '</div>';
    return html;
  }

  // === Empty State ===
  function emptyState(iconName, title, desc, action) {
    return `<div class="empty-state animate-fade-in">
      <div class="empty-state__icon">${icon(iconName, 48) || icon('inbox', 48)}</div>
      <h3 class="empty-state__title">${title}</h3>
      <p class="empty-state__desc">${desc}</p>
      ${action ? `<button class="btn btn-primary" onclick="${action.onclick}">${action.label}</button>` : ''}
    </div>`;
  }

  // === Loading Skeleton ===
  function skeleton(type = 'card', count = 3) {
    if (type === 'card') {
      return Array(count).fill('').map(() =>
        `<div class="card" style="padding:0;overflow:hidden;">
          <div class="skeleton" style="height:180px;border-radius:0;"></div>
          <div style="padding:16px;">
            <div class="skeleton skeleton--title"></div>
            <div class="skeleton skeleton--text" style="width:80%;"></div>
            <div class="skeleton skeleton--text" style="width:60%;"></div>
          </div>
        </div>`
      ).join('');
    }
    if (type === 'table') {
      return Array(count).fill('').map(() =>
        `<tr><td colspan="10"><div class="skeleton skeleton--text" style="margin:8px 0;"></div></td></tr>`
      ).join('');
    }
    return '';
  }

  // === Toast Notification ===
  // (Will be managed by global functions in app.js)

  // === Confirmation Modal ===
  function confirmModal(title, message, onConfirm, confirmLabel, isDanger = false) {
    return `<div class="modal-backdrop" id="confirm-modal" onclick="if(event.target===this)this.remove()">
      <div class="modal modal--sm animate-scale-in">
        <div class="modal__header">
          <h3 class="modal__title">${title}</h3>
          <button class="modal__close" onclick="document.getElementById('confirm-modal').remove()">${icon('x')}</button>
        </div>
        <div class="modal__body">
          <p class="text-body-sm">${message}</p>
        </div>
        <div class="modal__footer">
          <button class="btn btn-ghost" onclick="document.getElementById('confirm-modal').remove()">${I18n.t('cancel')}</button>
          <button class="btn ${isDanger ? 'btn-danger' : 'btn-primary'}" onclick="${onConfirm}; document.getElementById('confirm-modal').remove()">${confirmLabel || I18n.t('confirm')}</button>
        </div>
      </div>
    </div>`;
  }

  // === Restaurant Card ===
  function restaurantCard(restaurant) {
    const lang = I18n.getLang();
    const name = lang === 'mm' ? (restaurant.name_mm || restaurant.name) : restaurant.name;
    const cuisine = lang === 'mm' ? (restaurant.cuisine_mm || restaurant.cuisine) : restaurant.cuisine;
    const area = lang === 'mm' ? (restaurant.area_mm || restaurant.area) : restaurant.area;

    // Calculate Rank dynamically based on rating
    const sorted = [...MockData.restaurants].sort((a, b) => b.rating - a.rating);
    const rankIndex = sorted.findIndex(r => r.id === restaurant.id);
    const rankBadgeHtml = rankIndex !== -1 ? `<span style="font-size:10px; font-weight:700; color:var(--color-primary); background:color-mix(in srgb, var(--color-primary) 8%, transparent); padding:1px 6px; border-radius:4px; margin-left:4px;">Rank #${rankIndex + 1}</span>` : '';

    // Calculate USD price reference (3,000 MMK = 1 USD mock rate)
    const usdPriceRange = restaurant.priceRange.split('-').map(p => {
      const num = parseInt(p.replace(/,/g, '').trim());
      return isNaN(num) ? '' : `$${Math.round(num / 3000)}`;
    }).join(' - ');

    return `<div class="restaurant-card" onclick="Router.navigate('/user/shop/${restaurant.id}')">
      <div class="restaurant-card__image">
        <img src="${restaurant.image}" alt="${name}" loading="lazy" onerror="this.style.display='none'">
        ${restaurant.rating >= 4.5 ? `<span class="restaurant-card__badge">${I18n.t('trending')}</span>` : ''}
        <span class="restaurant-card__fav" onclick="event.stopPropagation();">${icon('heart', 16)}</span>
      </div>
      <div class="restaurant-card__body">
        <div class="restaurant-card__name">${name}</div>
        <div class="restaurant-card__meta">
          <span class="restaurant-card__rating">${icon('star', 14)} ${restaurant.rating}</span>
          <span>(${restaurant.reviewCount})</span>
          <span>·</span>
          <span>${cuisine}</span>
          ${rankBadgeHtml}
        </div>
        <div class="restaurant-card__meta">
          <span>${icon('mapPin', 14)} ${area}</span>
          <span>·</span>
          <span class="restaurant-card__price">${restaurant.priceRange} ${I18n.t('currency')} <span style="font-size:11px;color:var(--color-outline);font-weight:normal;">(${usdPriceRange} USD)</span></span>
        </div>
      </div>
    </div>`;
  }

  // === Page Header ===
  function pageHeader(title, subtitle, actions) {
    return `<div class="page-header ${actions ? 'page-header--row' : ''}">
      <div>
        <h1 class="page-header__title">${title}</h1>
        ${subtitle ? `<p class="page-header__subtitle">${subtitle}</p>` : ''}
      </div>
      ${actions ? `<div class="page-header__actions">${actions}</div>` : ''}
    </div>`;
  }

  // === Data Table ===
  function dataTable(config) {
    const { columns, rows, searchPlaceholder, actions, pagination } = config;
    const rowCount = (rows.match(/<tr/gi) || []).length;
    const showingCount = Math.min(rowCount, 10);
    const showingText = rowCount > 0 ? `1-${showingCount}` : '0';
    const totalPages = Math.ceil(rowCount / 10) || 1;
    let pageButtons = '';
    for (let p = 1; p <= Math.min(totalPages, 5); p++) {
      pageButtons += `<button class="${p === 1 ? 'active' : ''}">${p}</button>`;
    }

    return `<div class="data-table-wrapper">
      <div class="data-table-toolbar">
        <div class="data-table-toolbar__search">
          <span class="search-icon">${icon('search', 14)}</span>
          <input type="text" placeholder="${searchPlaceholder || I18n.t('search') + '...'}">
        </div>
        ${actions || ''}
      </div>
      <div class="data-table-responsive">
        <table class="data-table">
          <thead><tr>${columns.map(col => `<th>${col}</th>`).join('')}</tr></thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
      ${pagination !== false ? `
      <div class="data-table__pagination">
        <span>${I18n.t('showing')} ${showingText} ${I18n.t('of')} ${rowCount} ${I18n.t('results')}</span>
        <div class="data-table__pagination-btns">
          <button ${totalPages === 1 ? 'disabled' : ''}>${I18n.t('prev')}</button>
          ${pageButtons}
          <button ${totalPages === 1 ? 'disabled' : ''}>${I18n.t('next')}</button>
        </div>
      </div>` : ''}
    </div>`;
  }

  // === KPI Card ===
  function kpiCard(iconName, label, value, trend, trendDirection = 'up', colorClass = 'primary') {
    const isZero = Number(value) === 0 && String(value).trim() !== '';
    return `<div class="kpi-card kpi-card--${colorClass}">
      ${iconName ? `<div class="kpi-card__icon kpi-card__icon--${colorClass}">${icon(iconName)}</div>` : ''}
      <div class="kpi-card__label">${label}</div>
      <div class="kpi-card__value${isZero ? ' kpi-card__value--zero' : ''}">${value}</div>
      ${trend ? `<div class="kpi-card__trend kpi-card__trend--${trendDirection}">${trendDirection === 'up' ? '↑' : trendDirection === 'down' ? '↓' : '→'} ${trend}</div>` : ''}
    </div>`;
  }

  // === Myanmar Phone Input Component ===
  function phoneInput(config) {
    const { id, value, placeholder, required, disabled, hideHint } = config;
    const val = value || '';
    const reqAttr = required ? 'required' : '';
    const disAttr = disabled ? 'disabled' : '';
    const lang = I18n.getLang();

    // Help hint text
    const hint = I18n.t('cmp_phone_hint');

    // Normalize display value to standard local format (09xxxxxxxxx) on load
    let displayVal = val.trim().replace(/[\s\-\(\)]/g, '');
    if (displayVal) {
      if (displayVal.startsWith('+959')) {
        displayVal = '09' + displayVal.substring(4);
      } else if (displayVal.startsWith('+95')) {
        displayVal = '0' + displayVal.substring(3);
      } else if (displayVal.startsWith('959')) {
        displayVal = '09' + displayVal.substring(3);
      } else if (displayVal.startsWith('9') && displayVal.length >= 8 && displayVal.length <= 10) {
        displayVal = '0' + displayVal;
      }
    }

    return `
      <div class="phone-input-wrapper" style="position:relative; width:100%;">
        <div style="position:relative; display:flex; align-items:center;">
          <span style="position:absolute; left:12px; font-size:12px; font-weight:600; color:var(--color-on-surface-variant); display:inline-flex; align-items:center; gap:4px; pointer-events:none; z-index:2; font-variant-numeric:tabular-nums; letter-spacing:0.02em;">
            MM +95
          </span>
          <input type="tel" class="form-input" id="${id}" value="${displayVal}" placeholder="${placeholder || '09450000000'}" ${reqAttr} ${disAttr}
                 style="width:100%; height:44px; padding-left:72px; padding-right:14px; font-size:14px; border:1px solid var(--color-outline-variant); border-radius:var(--radius-md); background:var(--color-surface); color:var(--color-on-surface); outline:none; line-height:1.55;"
                 oninput="Components.handlePhoneInput(this)">
        </div>
        ${hideHint ? '' : `
        <div id="${id}-hint" style="font-size:11px; color:var(--color-on-surface-variant); margin-top:4px; line-height:1.55;">
          ${hint}
        </div>
        `}
      </div>
    `;
  }

  function handlePhoneInput(el) {
    // Only allow digits, plus sign, hyphens, and spaces
    el.value = el.value.replace(/[^\d\+\-\s]/g, '');
  }

  function getRawPhoneNumber(id) {
    const el = document.getElementById(id);
    if (!el) return '';
    let val = el.value.trim().replace(/[\s\-\(\)]/g, '');
    if (!val) return '';

    // Standardize to database format (+95 9 xxxxxxx)
    if (val.startsWith('+959')) {
      return '+95 9 ' + val.substring(4);
    }
    if (val.startsWith('959')) {
      return '+95 9 ' + val.substring(3);
    }
    if (val.startsWith('09')) {
      return '+95 9 ' + val.substring(2);
    }
    if (val.startsWith('9')) {
      return '+95 9 ' + val.substring(1);
    }
    return val;
  }

  function validatePhoneNumber(id) {
    const el = document.getElementById(id);
    if (!el) return false;
    let val = el.value.trim().replace(/[\s\-\(\)]/g, '');
    // Validate if it is a valid Myanmar mobile number (starts with 09, 9, 959, or +959 followed by 7 to 9 digits)
    return /^(\+959|959|09|9)\d{7,9}$/.test(val);
  }

  // === Header Quick Search Handlers (Desktop & Mobile Overlay) ===
  function openShopMobileSearch() {
    const header = document.getElementById('shop-header') || document.querySelector('.shop-header');
    if (header) header.classList.add('shop-header--search-active');
    const input = document.getElementById('shop-mobile-search-input');
    if (input) {
      input.value = '';
      setTimeout(() => input.focus(), 60);
    }
  }

  function closeShopMobileSearch() {
    const header = document.getElementById('shop-header') || document.querySelector('.shop-header');
    if (header) header.classList.remove('shop-header--search-active');
    closeShopSearch();
  }

  function clearShopMobileSearch() {
    const input = document.getElementById('shop-mobile-search-input');
    const clearBtn = document.getElementById('shop-mobile-search-clear');
    if (input) {
      input.value = '';
      input.focus();
    }
    if (clearBtn) clearBtn.style.display = 'none';
    closeShopSearch();
  }

  const DEFAULT_RECENT_SEARCHES = ['သီတာ', 'VIP-01', 'Menu'];

  function getRecentSearches() {
    try {
      const stored = localStorage.getItem('shop_recent_searches');
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {}
    return [...DEFAULT_RECENT_SEARCHES];
  }

  function saveRecentSearch(query) {
    const q = (query || '').trim();
    if (!q || q.length < 2) return;
    try {
      let list = getRecentSearches();
      list = [q, ...list.filter(item => item.toLowerCase() !== q.toLowerCase())].slice(0, 6);
      localStorage.setItem('shop_recent_searches', JSON.stringify(list));
    } catch (e) {}
  }

  function removeRecentSearch(query, event, isMobile = false) {
    if (event) {
      event.stopPropagation();
      event.preventDefault();
    }
    try {
      let list = getRecentSearches();
      list = list.filter(item => item !== query);
      localStorage.setItem('shop_recent_searches', JSON.stringify(list));
    } catch (e) {}
    renderRecentSearches(isMobile);
  }

  function clearAllRecentSearches(event, isMobile = false) {
    if (event) {
      event.stopPropagation();
      event.preventDefault();
    }
    try {
      localStorage.setItem('shop_recent_searches', JSON.stringify([]));
    } catch (e) {}
    renderRecentSearches(isMobile);
  }

  function applyRecentSearch(query, isMobile = false) {
    const inputId = isMobile ? 'shop-mobile-search-input' : 'shop-header-search';
    const input = document.getElementById(inputId);
    if (input) {
      input.value = query;
      input.focus();
    }
    const clearBtn = isMobile ? document.getElementById('shop-mobile-search-clear') : null;
    if (clearBtn) clearBtn.style.display = query ? 'inline-flex' : 'none';
    handleShopSearch(query, isMobile);
  }

  function renderRecentSearches(isMobile = false) {
    const dropdownId = isMobile ? 'shop-mobile-search-dropdown' : 'shop-search-dropdown';
    const dropdown = document.getElementById(dropdownId);
    if (!dropdown) return;

    const lang = I18n.getLang() || 'en';
    const recents = getRecentSearches();

    const quickSuggestions = [
      { label: I18n.t('cmp_search_chip_today'), query: '2026-07-20', icon: 'calendar' },
      { label: I18n.t('cmp_search_chip_vip'), query: 'VIP', icon: 'armchair' },
      { label: I18n.t('cmp_search_chip_pending'), query: 'pending', icon: 'clock' },
      { label: I18n.t('cmp_search_chip_checked_in'), query: 'checked_in', icon: 'utensils' }
    ];

    let html = '';

    // Recent Searches Category Header
    html += `
      <div class="shop-search-category shop-search-category--recent">
        <span class="shop-search-category__title">
          ${icon('clock', 12)}
          <span>${I18n.t('cmp_recent_searches')}</span>
        </span>
        ${recents.length > 0 ? `
          <button type="button" class="shop-search-clear-btn" onclick="Components.clearAllRecentSearches(event, ${isMobile})" title="${I18n.t('cmp_clear_all_title')}">
            ${I18n.t('cmp_clear_all')}
          </button>
        ` : ''}
      </div>
    `;

    if (recents.length > 0) {
      html += recents.map(item => `
        <div class="shop-search-item shop-search-recent-item" onclick="Components.applyRecentSearch('${escapeSearchText(item)}', ${isMobile})">
          <div class="shop-search-item-icon" style="background:var(--color-bg); color:var(--color-on-surface-variant);">${icon('clock', 14)}</div>
          <div class="shop-search-item-info">
            <div class="shop-search-item-title" style="font-weight:500; color:var(--color-secondary);">${escapeSearchText(item)}</div>
          </div>
          <button type="button" class="shop-search-recent-remove" onclick="Components.removeRecentSearch('${escapeSearchText(item)}', event, ${isMobile})" title="${I18n.t('cmp_remove')}" aria-label="Remove search item">
            ${icon('x', 12)}
          </button>
        </div>
      `).join('');
    } else {
      html += `
        <div style="padding:10px 12px; font-size:11.5px; color:var(--color-outline); text-align:center;">
          ${I18n.t('cmp_no_recent_searches')}
        </div>
      `;
    }

    // Quick Suggestions Category Header & Pills
    html += `
      <div class="shop-search-category" style="margin-top:8px; border-top:1px solid var(--color-surface-dim); padding-top:8px;">
        <span class="shop-search-category__title">
          ${icon('sparkles', 12)}
          <span>${I18n.t('cmp_quick_suggestions')}</span>
        </span>
      </div>
      <div class="shop-search-pills">
        ${quickSuggestions.map(s => `
          <button type="button" class="shop-search-pill-btn" onclick="Components.applyRecentSearch('${s.query}', ${isMobile})" title="${s.label}">
            <span class="shop-search-pill-icon">${icon(s.icon, 12)}</span>
            <span>${s.label}</span>
          </button>
        `).join('')}
      </div>
    `;

    dropdown.innerHTML = html;
    dropdown.style.display = 'block';
  }

  function handleShopSearchKey(event, value, isMobile) {
    if (event.key === 'Enter') {
      const q = (value || '').trim();
      if (q) saveRecentSearch(q);
      closeShopSearch();
      if (isMobile) closeShopMobileSearch();
      Router.navigate('/shop/ledger?search=' + encodeURIComponent(q));
    } else if (event.key === 'Escape') {
      closeShopSearch();
      if (isMobile) closeShopMobileSearch();
    }
  }

  function closeShopSearch() {
    const dropdown = document.getElementById('shop-search-dropdown');
    if (dropdown) dropdown.style.display = 'none';
    const mobDropdown = document.getElementById('shop-mobile-search-dropdown');
    if (mobDropdown) mobDropdown.style.display = 'none';
  }

  function escapeSearchText(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function handleShopSearch(value, isMobile = false) {
    const dropdownId = isMobile ? 'shop-mobile-search-dropdown' : 'shop-search-dropdown';
    const dropdown = document.getElementById(dropdownId);
    const clearBtn = isMobile ? document.getElementById('shop-mobile-search-clear') : null;
    if (clearBtn) clearBtn.style.display = value ? 'inline-flex' : 'none';

    if (!dropdown) return;
    const q = (value || '').trim().toLowerCase();
    if (!q) {
      renderRecentSearches(isMobile);
      return;
    }

    const lang = I18n.getLang() || 'en';
    const cleanQuery = q.replace(/[\s\-\(\)\+]/g, '');

    // 1. Bookings search (Name, Reservation ID, Phone Number)
    const reservations = (typeof MockData !== 'undefined' && MockData.shopReservations) ? MockData.shopReservations : [];
    const matchedRes = reservations.filter(r => {
      const nameMatch = r.name && r.name.toLowerCase().includes(q);
      const idMatch = r.id && r.id.toLowerCase().includes(q);
      const phoneClean = (r.phone || '').replace(/[\s\-\(\)\+]/g, '');
      const phoneMatch = cleanQuery.length >= 2 && phoneClean.includes(cleanQuery);
      return nameMatch || idMatch || phoneMatch;
    }).slice(0, 4);

    // 2. Customers CRM search (Name, Phone Number, Email)
    const customers = (typeof MockData !== 'undefined' && MockData.customers) ? MockData.customers : [];
    const matchedCust = customers.filter(c => {
      const nameMatch = c.name && c.name.toLowerCase().includes(q);
      const phoneClean = (c.phone || '').replace(/[\s\-\(\)\+]/g, '');
      const phoneMatch = cleanQuery.length >= 2 && phoneClean.includes(cleanQuery);
      const emailMatch = c.email && c.email.toLowerCase().includes(q);
      return nameMatch || phoneMatch || emailMatch;
    }).slice(0, 3);

    // 3. Tables search (Table Name, Area Type, Seat Tags)
    const allTables = (typeof MockData !== 'undefined' && MockData.tables) ? MockData.tables : [];
    const matchedTables = allTables.filter(t => {
      const nameMatch = t.name && t.name.toLowerCase().includes(q);
      const typeMatch = t.type && t.type.toLowerCase().includes(q);
      const tagMatch = t.seat_tags && t.seat_tags.some(tag => tag.toLowerCase().includes(q));
      return nameMatch || typeMatch || tagMatch;
    }).slice(0, 3);

    // 4. Quick Action Shortcuts (Menu, Hours, Staff, Tables, Marketing)
    const quickActions = [
      { keywords: ['menu', 'dish', 'food', 'cuisine', 'dishes', 'မီနူး', 'ဟင်း'], title: 'Menu Management', desc: 'Dishes, prices & categories', icon: 'utensils', path: '/shop/shop-info' },
      { keywords: ['hour', 'hours', 'time', 'business hours', 'opening', 'schedule', 'အချိန်'], title: 'Business Hours & Schedule', desc: 'Opening times, holidays & capacity', icon: 'clock', path: '/shop/availability' },
      { keywords: ['staff', 'member', 'shift', 'employee', 'team', 'ဝန်ထမ်း'], title: 'Staff Management', desc: 'Permissions, shifts & accounts', icon: 'users', path: '/shop/staff' },
      { keywords: ['table', 'tables', 'floor', 'seat', 'layout', 'zone', 'စားပွဲ'], title: 'Table Layout & Capacity', desc: 'Floor zones & seat allocations', icon: 'armchair', path: '/shop/tables' },
      { keywords: ['viber', 'broadcast', 'sms', 'marketing', 'promo', 'message', 'မက်ဆေ့ခ်ျ'], title: 'Viber Broadcast & Marketing', desc: 'Direct promo & retention messages', icon: 'messageSquare', path: '/shop/viber-broadcast' }
    ];
    const matchedActions = quickActions.filter(a =>
      a.keywords.some(k => k.toLowerCase().includes(q)) ||
      a.title.toLowerCase().includes(q) ||
      a.desc.toLowerCase().includes(q)
    ).slice(0, 2);

    // Zero results handling
    if (matchedRes.length === 0 && matchedCust.length === 0 && matchedTables.length === 0 && matchedActions.length === 0) {
      dropdown.innerHTML = `
        <div style="padding:16px 14px; text-align:center; color:var(--color-on-surface-variant); font-size:12.5px;">
          <div style="margin-bottom:4px; font-weight:500; color:var(--color-secondary-dim);">${I18n.t('cmp_search_no_results')} "<strong>${escapeSearchText(value)}</strong>"</div>
          <div style="font-size:11.5px; color:var(--color-outline); margin-bottom:10px;">${I18n.t('cmp_search_no_results_hint')}</div>
          <button type="button" class="btn btn-sm btn-ghost" onclick="Components.saveRecentSearch('${escapeSearchText(value)}'); Components.closeShopSearch(); if (${isMobile}) Components.closeShopMobileSearch(); Router.navigate('/shop/ledger?search=${encodeURIComponent(q)}');" style="font-size:12px; color:var(--color-primary); font-weight:600; text-decoration:none;">
            ${I18n.t('cmp_search_in_ledger')} →
          </button>
        </div>
      `;
      dropdown.style.display = 'block';
      return;
    }

    let html = '';

    // Category 1: Bookings
    if (matchedRes.length > 0) {
      html += `
        <div class="shop-search-category">
          <span class="shop-search-category__title">${I18n.t('cmp_search_cat_bookings')}</span>
          <span class="shop-search-category__count">${matchedRes.length}</span>
        </div>
      `;
      html += matchedRes.map(r => `
        <div class="shop-search-item" onclick="Components.saveRecentSearch('${escapeSearchText(value)}'); Components.closeShopSearch(); if (${isMobile}) Components.closeShopMobileSearch(); Router.navigate('/shop/booking/' + encodeURIComponent('${r.id}'));" title="${I18n.t('cmp_search_open_booking')}">
          <div class="shop-search-item-icon">${icon('calendar', 16)}</div>
          <div class="shop-search-item-info">
            <div class="shop-search-item-title">
              <span>${escapeSearchText(r.name)}</span>
              <span class="badge badge--neutral" style="font-size:9.5px; margin-left:6px; font-family:monospace; letter-spacing:0.02em;">${r.id}</span>
            </div>
            <div class="shop-search-item-meta">
              <span>${r.date} · ${r.time}</span>
              <span>·</span>
              <span>${r.guests} guests</span>
              ${r.table ? `<span>· Table ${r.table}</span>` : ''}
              <span class="badge badge--sm badge--${r.status === 'confirmed' ? 'success' : r.status === 'cancelled' ? 'danger' : r.status === 'checked_in' ? 'info' : 'warning'}" style="font-size:9px; padding:1px 6px; text-transform:capitalize;">${r.status.replace('_', ' ')}</span>
            </div>
          </div>
          <div class="shop-search-item-action">
            <span class="shop-search-item-view-hint">${I18n.t('details')}</span>
          </div>
        </div>
      `).join('');
    }

    // Category 2: Customers CRM
    if (matchedCust.length > 0) {
      html += `
        <div class="shop-search-category">
          <span class="shop-search-category__title">${I18n.t('cmp_search_cat_customers')}</span>
          <span class="shop-search-category__count">${matchedCust.length}</span>
        </div>
      `;
      html += matchedCust.map(c => `
        <div class="shop-search-item" onclick="Components.saveRecentSearch('${escapeSearchText(value)}'); Components.closeShopSearch(); if (${isMobile}) Components.closeShopMobileSearch(); Router.navigate('/shop/customers');" title="${I18n.t('cmp_search_view_customer')}">
          <div class="shop-search-item-icon" style="background:var(--color-primary-container); color:var(--color-primary);">${icon('user', 16)}</div>
          <div class="shop-search-item-info">
            <div class="shop-search-item-title">
              <span>${escapeSearchText(c.name)}</span>
              <span class="shop-search-vip-badge shop-search-vip-badge--${(c.vipTier || 'standard').toLowerCase()}">${c.vipTier || 'Standard'}</span>
            </div>
            <div class="shop-search-item-meta">
              <span>${escapeSearchText(c.phone)}</span>
              <span>·</span>
              <span>${c.visits || c.totalVisits || 1} ${I18n.t('cmp_search_visits_suffix')}</span>
              ${c.rfmSegment ? `<span>· ${c.rfmSegment}</span>` : ''}
            </div>
          </div>
          <div class="shop-search-item-action">
            <span class="shop-search-item-view-hint">CRM →</span>
          </div>
        </div>
      `).join('');
    }

    // Category 3: Tables & Quick Shortcuts
    if (matchedTables.length > 0 || matchedActions.length > 0) {
      html += `
        <div class="shop-search-category">
          <span class="shop-search-category__title">${I18n.t('cmp_search_cat_tables')}</span>
          <span class="shop-search-category__count">${matchedTables.length + matchedActions.length}</span>
        </div>
      `;
      if (matchedTables.length > 0) {
        html += matchedTables.map(t => `
          <div class="shop-search-item" onclick="Components.saveRecentSearch('${escapeSearchText(value)}'); Components.closeShopSearch(); if (${isMobile}) Components.closeShopMobileSearch(); Router.navigate('/shop/tables');" title="${I18n.t('cmp_search_view_table')}">
            <div class="shop-search-item-icon" style="background:var(--color-warning-container); color:var(--color-account-status-remanded);">${icon('armchair', 16)}</div>
            <div class="shop-search-item-info">
              <div class="shop-search-item-title">
                <span>${escapeSearchText(t.name)}</span>
                <span class="shop-search-table-pill">${t.seats} seats</span>
              </div>
              <div class="shop-search-item-meta">
                <span>${t.type || 'Dining Area'}</span>
                ${t.seat_tags && t.seat_tags.length ? `<span>· ${t.seat_tags.join(', ')}</span>` : ''}
              </div>
            </div>
            <div class="shop-search-item-action">
              <span class="shop-search-item-view-hint">${I18n.t('cmp_search_table_hint')} →</span>
            </div>
          </div>
        `).join('');
      }

      if (matchedActions.length > 0) {
        html += matchedActions.map(a => `
          <div class="shop-search-item" onclick="Components.saveRecentSearch('${escapeSearchText(value)}'); Components.closeShopSearch(); if (${isMobile}) Components.closeShopMobileSearch(); Router.navigate('${a.path}');" title="${a.title}">
            <div class="shop-search-item-icon" style="background:var(--color-surface-dim); color:var(--color-primary);">${icon(a.icon, 16)}</div>
            <div class="shop-search-item-info">
              <div class="shop-search-item-title">${a.title}</div>
              <div class="shop-search-item-meta">${a.desc}</div>
            </div>
            <div class="shop-search-item-action">
              <span class="shop-search-item-view-hint">${icon('arrowRight', 14)}</span>
            </div>
          </div>
        `).join('');
      }
    }

    // Bottom Action / Keyboard Hint
    html += `
      <div class="shop-search-footer">
        <button type="button" class="btn btn-ghost btn-sm shop-search-footer-btn" onclick="Components.saveRecentSearch('${escapeSearchText(q)}'); Components.closeShopSearch(); if (${isMobile}) Components.closeShopMobileSearch(); Router.navigate('/shop/ledger?search=${encodeURIComponent(q)}');">
          <span>${I18n.t('cmp_search_view_all_ledger')}</span>
          <kbd class="shop-search-kbd">Enter ↵</kbd>
        </button>
      </div>
    `;

    dropdown.innerHTML = html;
    dropdown.style.display = 'block';
  }

  // === Milestone 1 Helper Methods ===

  /**
   * Render a standardized tier badge (Pkg 1, Pkg 2, Pkg 3, VIP)
   * @param {string|number} tier - 'pkg1'|1, 'pkg2'|2, 'pkg3'|3, 'vip'
   * @param {string} [customLabel] - Optional custom display label
   * @returns {string} HTML string
   */
  function tierBadge(tier, customLabel) {
    const tierNorm = String(tier || 'pkg1').toLowerCase();
    let cls = 'ez-tier-badge--pkg1';
    let defaultLabel = 'Pkg 1 Entry';
    let iconName = 'tag';

    if (tierNorm === 'pkg2' || tierNorm === '2' || tierNorm === 'pro' || tierNorm === 'standard') {
      cls = 'ez-tier-badge--pkg2';
      defaultLabel = 'Pkg 2 Standard';
      iconName = 'sparkles';
    } else if (tierNorm === 'pkg3' || tierNorm === '3' || tierNorm === 'enterprise' || tierNorm === 'premium') {
      cls = 'ez-tier-badge--pkg3';
      defaultLabel = 'Pkg 3 Premium';
      iconName = 'award';
    } else if (tierNorm === 'vip') {
      cls = 'ez-tier-badge--vip';
      defaultLabel = 'VIP';
      iconName = 'star';
    }

    const label = customLabel || defaultLabel;
    return `<span class="ez-tier-badge ${cls}">` +
      `<span class="ez-tier-badge__icon">${icon(iconName, 12)}</span>` +
      `<span class="ez-tier-badge__label">${label}</span>` +
    `</span>`;
  }

  /**
   * Render a Kinetic Glass tier teaser overlay with frosted blur backdrop
   * @param {Object} options
   * @param {number|string} [options.pkg=2] - Target package (2 or 3)
   * @param {string} [options.title] - Teaser headline
   * @param {string} [options.desc] - Teaser description
   * @param {string[]} [options.features] - Highlight feature bullets
   * @param {string} [options.onUpgrade] - Action onclick handler
   * @returns {string} HTML string
   */
  function tierTeaser(options = {}) {
    const pkg = options.pkg || 2;
    const pkgNum = String(pkg).replace(/\D/g, '') || '2';
    const isPkg3 = pkgNum === '3';

    let defaultTitle = isPkg3 ? 'Package 3 (Enterprise) Exclusive' : 'Package 2 (Standard) Exclusive';
    let defaultDesc = isPkg3
      ? 'Upgrade your subscription to Package 3 to unlock advanced CRM, Viber broadcasting, and automated loyalty workflows.'
      : 'Upgrade to Package 2 to unlock promotional coupons, detailed revenue analytics, and extended announcements.';

    if (typeof I18n !== 'undefined') {
      const keyTitle = isPkg3 ? 's12_pkg3_teaser_title' : 's06_pkg2_teaser_title';
      const keyDesc = isPkg3 ? 's12_pkg3_teaser_desc' : 's06_pkg2_teaser_desc';
      const tTitle = I18n.t(keyTitle);
      const tDesc = I18n.t(keyDesc);
      if (tTitle && tTitle !== keyTitle) defaultTitle = tTitle;
      if (tDesc && tDesc !== keyDesc) defaultDesc = tDesc;
    }

    const title = options.title || defaultTitle;
    const desc = options.desc || defaultDesc;
    const features = Array.isArray(options.features) ? options.features : [];
    const upgradeAction = options.onUpgrade || "Router.navigate('/shop/billing')";

    let upgradeLabel = `Upgrade to Package ${pkgNum}`;
    if (typeof I18n !== 'undefined') {
      const tUpgrade = I18n.t('s18_upgrade_btn');
      if (tUpgrade && tUpgrade !== 's18_upgrade_btn') upgradeLabel = tUpgrade;
    }

    const featuresHtml = features.length > 0 ? `
      <div class="ez-tier-teaser__features">
        ${features.map(f => `<span class="ez-tier-teaser__feature-chip">${icon('check', 12)} <span>${f}</span></span>`).join('')}
      </div>
    ` : '';

    return `
      <div class="ez-tier-teaser__overlay">
        <div class="ez-tier-teaser__lock-icon">
          ${icon('lock', 22)}
        </div>
        <div class="ez-tier-teaser__badge-wrapper">
          ${tierBadge(`pkg${pkgNum}`, `Package ${pkgNum}`)}
        </div>
        <h4 class="ez-tier-teaser__title">${title}</h4>
        <p class="ez-tier-teaser__desc">${desc}</p>
        ${featuresHtml}
        <button type="button" class="ez-tier-teaser__btn" onclick="${upgradeAction}">
          ${icon('sparkles', 16)}
          <span>${upgradeLabel}</span>
          ${icon('arrowRight', 14)}
        </button>
      </div>
    `;
  }

  /**
   * Render an offline / stale cache warning banner with force re-sync trigger
   * @param {Object} options
   * @param {number|string} [options.hoursAgo=2] - Elapsed hours since last sync
   * @param {string} [options.onResync] - Action onclick handler
   * @returns {string} HTML string
   */
  function stalenessBanner(options = {}) {
    const hours = options.hoursAgo || 2;
    const resyncAction = options.onResync || "if (typeof App !== 'undefined' && App.render) { App.render(); }";

    let title = `Offline Cache Warning: Data was last synced ${hours} hours ago. Recent online updates may not be reflected.`;
    let btnText = 'Force Re-sync';

    if (typeof I18n !== 'undefined') {
      const tWarning = I18n.t('s02_stale_cache_warning', { hours });
      const tResync = I18n.t('s02_force_resync');
      if (tWarning && tWarning !== 's02_stale_cache_warning') title = tWarning;
      if (tResync && tResync !== 's02_force_resync') btnText = tResync;
    }

    return `
      <div class="ez-staleness-banner" role="alert">
        <div class="ez-staleness-banner__content">
          <span class="ez-staleness-banner__icon">${icon('alertTriangle', 18)}</span>
          <span class="ez-staleness-banner__text">${title}</span>
        </div>
        <button type="button" class="ez-staleness-banner__btn" onclick="${resyncAction}">
          ${icon('refresh', 14)}
          <span>${btnText}</span>
        </button>
      </div>
    `;
  }

  // ============================================================
  // CORE DESIGN SYSTEM SUITE: CUSTOM SELECT / DROPDOWN
  // ============================================================
  function customSelect({
    id = '',
    name = '',
    value = '',
    options = [],
    onChange = '',
    size = 'default', // 'default' (44px) | 'sm' (38px) | 'xs' (32px)
    placeholder = 'Select...',
    className = '',
    style = '',
    triggerStyle = '',
    fullWidth = false,
    disabled = false,
    dropup = false,
    direction = 'auto' // 'auto' | 'down' | 'up'
  }) {
    const safeId = id || ('csel_' + Math.random().toString(36).substring(2, 9));
    const inputName = name || safeId;
    const selectedOpt = options.find(o => String(o.value) === String(value)) || (value !== '' ? { value, label: value } : (options[0] || { value: '', label: placeholder }));
    const currentVal = selectedOpt ? selectedOpt.value : value;
    const currentLabel = selectedOpt ? (selectedOpt.htmlLabel || selectedOpt.label) : placeholder;

    const sizeClass = size === 'xs' ? 'custom-select-xs' : (size === 'sm' ? 'custom-select-sm' : '');
    const widthClass = fullWidth ? 'w-full' : '';
    const disabledClass = disabled ? 'disabled' : '';
    const dropupClass = (dropup === true || dropup === 'true' || direction === 'up') ? 'custom-select-dropup is-dropup' : '';
    const forceDownClass = (direction === 'down') ? 'force-down' : '';

    const optionsHtml = options.map(opt => {
      const isSelected = String(opt.value) === String(currentVal);
      const displayLabel = opt.htmlLabel || opt.label;
      const optValSafe = String(opt.value).replace(/'/g, "\\'");
      const callbackParam = typeof onChange === 'string' ? `'${onChange.replace(/'/g, "\\'")}'` : 'null';
      const labelSafe = String(opt.label || '').replace(/"/g, '&quot;');

      let contentInner = '';
      if (opt.description) {
        contentInner = `
          <div style="display:flex; flex-direction:column; gap:2px; text-align:left; flex:1; min-width:0;">
            <div class="option-title" style="font-weight:600; font-size:13px; color:var(--color-on-surface); line-height:1.3;">${displayLabel}</div>
            <div class="option-desc" style="font-size:11.5px; color:var(--color-on-surface-variant); line-height:1.35; white-space:normal;">${opt.description}</div>
          </div>
        `;
      } else {
        contentInner = `<span class="option-text">${displayLabel}</span>`;
      }

      return `
        <div
          class="custom-select-option ${isSelected ? 'selected' : ''}"
          data-value="${opt.value}"
          data-label="${labelSafe}"
          role="option"
          aria-selected="${isSelected ? 'true' : 'false'}"
          onclick="Components.selectCustomOption('${safeId}', '${optValSafe}', ${callbackParam}, event)"
          style="${opt.description ? 'align-items:flex-start; padding-top:10px; padding-bottom:10px;' : ''}"
        >
          <div class="option-content" style="${opt.description ? 'align-items:flex-start; gap:10px; flex:1; min-width:0;' : ''}">
            ${opt.icon ? `<span class="option-icon" style="${opt.description ? 'margin-top:2px; flex-shrink:0;' : ''}">${icon(opt.icon, 16)}</span>` : ''}
            ${contentInner}
            ${opt.badge ? `<span class="badge ${opt.badgeClass || 'badge--pending'} option-badge">${opt.badge}</span>` : ''}
          </div>
          <span class="option-check" style="${opt.description ? 'margin-top:3px; flex-shrink:0;' : ''}">${icon('check', 14)}</span>
        </div>
      `;
    }).join('');

    return `
      <div
        id="${safeId}_wrapper"
        class="custom-select-wrapper ${sizeClass} ${widthClass} ${disabledClass} ${dropupClass} ${forceDownClass} ${className}"
        style="${style}"
        data-select-id="${safeId}"
        data-value="${currentVal}"
        data-name="${inputName}"
        data-direction="${direction}"
        role="combobox"
        aria-expanded="false"
        aria-haspopup="listbox"
      >
        <input type="hidden" id="${safeId}" name="${inputName}" value="${currentVal}">
        <div
          class="custom-select-trigger"
          style="${triggerStyle}"
          onclick="Components.toggleCustomSelect('${safeId}', event)"
          tabindex="${disabled ? -1 : 0}"
          aria-disabled="${disabled ? 'true' : 'false'}"
        >
          <div class="custom-select-label">
            ${selectedOpt && selectedOpt.icon ? `<span class="trigger-icon">${icon(selectedOpt.icon, 16)}</span>` : ''}
            <span class="custom-select-text">${selectedOpt ? (selectedOpt.label || currentLabel) : currentLabel}</span>
          </div>
          <span class="custom-select-arrow">${icon('chevronDown', 14)}</span>
        </div>
        <div class="custom-select-menu" role="listbox">
          ${optionsHtml}
        </div>
      </div>
    `;
  }

  function toggleCustomSelect(id, e) {
    if (e) e.stopPropagation();
    const el = document.getElementById(id + '_wrapper') || document.getElementById(id);
    if (!el || el.classList.contains('disabled')) return;
    const wasOpen = el.classList.contains('open');
    closeAllPopovers();
    if (!wasOpen) {
      el.classList.add('open');
      el.setAttribute('aria-expanded', 'true');

      const parentPanel = el.closest('.glass-panel, .dashboard-header, .panel, .kpi-card, .data-table-container, form, .modal, .modal-backdrop');
      if (parentPanel) {
        parentPanel.classList.add('has-open-dropdown');
      }
      const parentModal = el.closest('.modal');
      if (parentModal) {
        // Modal body scrolling is preserved; datepickers in modals are portalled to body
      }

      const menu = el.querySelector('.custom-select-menu');
      if (menu) {
        menu.style.maxHeight = '';
        const triggerRect = el.getBoundingClientRect();
        const optionCount = menu.querySelectorAll('.custom-select-option').length;
        const estimatedHeight = Math.max(optionCount * 44 + 16, 90);
        const menuHeight = menu.offsetHeight || estimatedHeight;

        let spaceBelow = window.innerHeight - triggerRect.bottom;
        let spaceAbove = triggerRect.top;

        // Container-aware detection: if inside a scrollable modal body or panel, check container bounds!
        const scrollContainer = el.closest('.modal__body, .modal, .s09b-modal-body, [class*="-modal-body"], .glass-panel, [style*="overflow"]');
        if (scrollContainer) {
          const containerRect = scrollContainer.getBoundingClientRect();
          const containerSpaceBelow = containerRect.bottom - triggerRect.bottom;
          const containerSpaceAbove = triggerRect.top - containerRect.top;
          if (containerSpaceBelow < spaceBelow) spaceBelow = containerSpaceBelow;
          if (containerSpaceAbove < spaceAbove) spaceAbove = containerSpaceAbove;
        }

        const forceDown = el.classList.contains('force-down') || el.getAttribute('data-direction') === 'down';
        const forceUp = el.classList.contains('custom-select-dropup') || el.getAttribute('data-direction') === 'up';

        let isDropup = false;
        if (forceDown) {
          isDropup = false;
        } else if (forceUp) {
          isDropup = true;
        } else {
          isDropup = (spaceBelow < menuHeight && spaceAbove > spaceBelow);
        }

        if (isDropup) {
          menu.style.top = 'auto';
          menu.style.bottom = 'calc(100% + 4px)';
          menu.style.maxHeight = Math.min(280, Math.max(80, Math.floor(spaceAbove - 12))) + 'px';
          el.classList.add('is-dropup');
        } else {
          menu.style.top = 'calc(100% + 4px)';
          menu.style.bottom = 'auto';
          if (!forceDown) {
            menu.style.maxHeight = Math.min(280, Math.max(80, Math.floor(spaceBelow - 12))) + 'px';
          }
          el.classList.remove('is-dropup');
          if (forceDown) {
            setTimeout(() => {
              if (menu.getBoundingClientRect().bottom > window.innerHeight - 20) {
                menu.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
              }
            }, 60);
          }
        }

        const menuWidth = menu.offsetWidth || 200;
        if (triggerRect.left + menuWidth > window.innerWidth - 16) {
          menu.style.left = 'auto';
          menu.style.right = '0';
        } else {
          menu.style.left = '0';
          menu.style.right = 'auto';
        }
      }
    }
  }

  function selectCustomOption(id, val, onChangeCode, e) {
    if (e) e.stopPropagation();
    const el = document.getElementById(id + '_wrapper') || document.getElementById(id);
    if (!el) return;

    el.setAttribute('data-value', val);
    const hiddenInput = document.getElementById(id) || document.getElementById(id + '_input') || el.querySelector('input[type="hidden"]');
    const prevVal = hiddenInput ? hiddenInput.value : '';
    if (hiddenInput) {
      hiddenInput.value = val;
    }

    const options = el.querySelectorAll('.custom-select-option');
    let chosenLabel = '';
    let chosenIcon = null;

    options.forEach(opt => {
      const optVal = opt.getAttribute('data-value');
      if (String(optVal) === String(val)) {
        opt.classList.add('selected');
        opt.setAttribute('aria-selected', 'true');
        const optTitle = opt.querySelector('.option-title');
        const textSpan = opt.querySelector('.option-text');
        const dataLabel = opt.getAttribute('data-label');
        chosenLabel = dataLabel || (optTitle ? optTitle.textContent.trim() : (textSpan ? textSpan.textContent.trim() : opt.textContent.trim()));
        const iconSpan = opt.querySelector('.option-icon');
        if (iconSpan) chosenIcon = iconSpan.innerHTML;
      } else {
        opt.classList.remove('selected');
        opt.setAttribute('aria-selected', 'false');
      }
    });

    const triggerText = el.querySelector('.custom-select-text');
    if (triggerText && chosenLabel) {
      triggerText.textContent = chosenLabel;
    }
    const triggerIcon = el.querySelector('.trigger-icon');
    if (triggerIcon && chosenIcon) {
      triggerIcon.innerHTML = chosenIcon;
    }

    closeAllPopovers();

    if (hiddenInput && prevVal !== val) {
      hiddenInput.dispatchEvent(new Event('change', { bubbles: true }));
    }

    if (onChangeCode) {
      try {
        if (typeof onChangeCode === 'function') {
          onChangeCode(val, e);
        } else if (typeof onChangeCode === 'string') {
          const trimmed = onChangeCode.trim();
          if (/^[a-zA-Z0-9_$.]+$/.test(trimmed)) {
            const fn = new Function('value', 'event', `${trimmed}(value, event);`);
            fn.call(el, val, e);
          } else {
            const fn = new Function('value', 'event', trimmed);
            fn.call(el, val, e);
          }
        }
      } catch (err) {
        console.warn('Error executing customSelect onChange:', err);
      }
    }
  }

  // ============================================================
  // CORE DESIGN SYSTEM SUITE: DATE PICKER & CALENDAR POPOVER
  // ============================================================
  function buildCalendarGridHtml(safeId, year, month, selectedDateStr, min, max, onChangeCode) {
    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    const daysOfWeek = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

    const firstDayIndex = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const prevDaysInMonth = new Date(year, month, 0).getDate();

    const today = new Date();
    const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

    let cellsHtml = '';

    // Leading days from previous month
    for (let i = firstDayIndex - 1; i >= 0; i--) {
      const d = prevDaysInMonth - i;
      cellsHtml += `<div class="ez-cal-cell is-other-month">${d}</div>`;
    }

    // Days in current month
    for (let d = 1; d <= daysInMonth; d++) {
      const curDateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const isSelected = curDateStr === selectedDateStr;
      const isToday = curDateStr === todayStr;
      const isDisabled = (min && curDateStr < min) || (max && curDateStr > max);

      const callbackParam = typeof onChangeCode === 'string' ? `'${onChangeCode.replace(/'/g, "\\'")}'` : 'null';
      const clickHandler = isDisabled ? '' : `onclick="Components.selectDatePickerDate('${safeId}', '${curDateStr}', ${callbackParam}, event)"`;

      cellsHtml += `
        <button
          type="button"
          class="ez-cal-cell is-current-month ${isSelected ? 'is-selected' : ''} ${isToday ? 'is-today' : ''} ${isDisabled ? 'is-disabled' : ''}"
          data-date="${curDateStr}"
          ${clickHandler}
          ${isDisabled ? 'disabled' : ''}
        >
          ${d}
        </button>
      `;
    }

    // Trailing days for grid completion
    const totalRendered = firstDayIndex + daysInMonth;
    const trailingCount = (7 - (totalRendered % 7)) % 7;
    for (let i = 1; i <= trailingCount; i++) {
      cellsHtml += `<div class="ez-cal-cell is-other-month">${i}</div>`;
    }

    const callbackParam = typeof onChangeCode === 'string' ? `'${onChangeCode.replace(/'/g, "\\'")}'` : 'null';

    return `
      <div class="ez-cal-header">
        <button type="button" class="ez-cal-nav-btn" onclick="Components.navDatePickerMonth('${safeId}', -1, ${callbackParam}, event)" aria-label="Previous month">
          ${icon('chevronLeft', 16)}
        </button>
        <span class="ez-cal-month-title">${monthNames[month]} ${year}</span>
        <button type="button" class="ez-cal-nav-btn" onclick="Components.navDatePickerMonth('${safeId}', 1, ${callbackParam}, event)" aria-label="Next month">
          ${icon('chevronRight', 16)}
        </button>
      </div>
      <div class="ez-cal-presets">
        <button type="button" class="ez-cal-preset-chip" onclick="Components.setDatePickerPreset('${safeId}', 0, ${callbackParam}, event)">Today</button>
        <button type="button" class="ez-cal-preset-chip" onclick="Components.setDatePickerPreset('${safeId}', 1, ${callbackParam}, event)">Tomorrow</button>
        <button type="button" class="ez-cal-preset-chip" onclick="Components.setDatePickerPreset('${safeId}', 7, ${callbackParam}, event)">+7 Days</button>
      </div>
      <div class="ez-cal-weekdays">
        ${daysOfWeek.map(w => `<span class="ez-cal-weekday">${w}</span>`).join('')}
      </div>
      <div class="ez-cal-grid">
        ${cellsHtml}
      </div>
    `;
  }

  function datePicker({
    id = '',
    name = '',
    value = '',
    displayValue = '',
    min = '',
    max = '',
    placeholder = 'Select Date',
    onChange = '',
    fullWidth = false,
    className = '',
    style = ''
  }) {
    const safeId = id || ('dp_' + Math.random().toString(36).substring(2, 9));
    const inputName = name || safeId;
    const initialDate = value || new Date().toISOString().split('T')[0];
    const widthClass = fullWidth ? 'w-full' : '';

    const dateParts = initialDate.split('-');
    const initYear = dateParts.length === 3 ? parseInt(dateParts[0], 10) : new Date().getFullYear();
    const initMonth = dateParts.length === 3 ? parseInt(dateParts[1], 10) - 1 : new Date().getMonth();

    const calendarHtml = buildCalendarGridHtml(safeId, initYear, initMonth, initialDate, min, max, onChange);

    return `
      <div
        id="${safeId}_wrapper"
        class="ez-datepicker-wrapper ${widthClass} ${className}"
        style="${style}"
        data-select-id="${safeId}"
        data-value="${initialDate}"
        data-view-year="${initYear}"
        data-view-month="${initMonth}"
        data-min="${min}"
        data-max="${max}"
        data-name="${inputName}"
      >
        <input type="hidden" id="${safeId}" name="${inputName}" value="${initialDate}">
        <div
          class="ez-datepicker-trigger"
          onclick="Components.toggleDatePicker('${safeId}', event)"
          tabindex="0"
        >
          <span class="ez-datepicker-icon">${icon('calendar', 16)}</span>
          <span class="ez-datepicker-text">${displayValue || initialDate}</span>
          <span class="ez-datepicker-arrow">${icon('chevronDown', 14)}</span>
        </div>
        <div id="${safeId}_popover" class="ez-datepicker-popover" style="display:none;" onclick="event.stopPropagation()">
          ${calendarHtml}
        </div>
      </div>
    `;
  }

  function toggleDatePicker(id, e) {
    if (e) e.stopPropagation();
    const el = document.getElementById(id + '_wrapper') || document.getElementById(id);
    if (!el) return;
    const wasOpen = el.classList.contains('open');
    closeAllPopovers();
    if (!wasOpen) {
      el.classList.add('open');

      const parentPanel = el.closest('.glass-panel, .dashboard-header, .panel, .kpi-card, .data-table-container, form, .s09-topbar, .topbar, .toolbar');
      if (parentPanel) {
        parentPanel.classList.add('has-open-dropdown');
      }

      const popover = document.getElementById(id + '_popover') || el.querySelector('.ez-datepicker-popover');
      if (popover) {
        const curVal = el.getAttribute('data-value') || '';
        if (curVal && /^\d{4}-\d{2}-\d{2}$/.test(curVal)) {
          const [y, m, d] = curVal.split('-').map(Number);
          const currentViewY = parseInt(el.getAttribute('data-view-year'), 10);
          const currentViewM = parseInt(el.getAttribute('data-view-month'), 10);
          if (currentViewY !== y || currentViewM !== (m - 1)) {
            el.setAttribute('data-view-year', y);
            el.setAttribute('data-view-month', m - 1);
            popover.innerHTML = buildCalendarGridHtml(id, y, m - 1, curVal, el.getAttribute('data-min'), el.getAttribute('data-max'), el.getAttribute('data-onchange'));
          }
        }
      }
      if (popover) {
        popover.style.display = 'block';
        popover.classList.add('open');
        if (window.innerWidth < 768) {
          // Mobile (<768px): clear inline styling to let responsive bottom-sheet CSS take charge
          popover.style.removeProperty('top');
          popover.style.removeProperty('bottom');
          popover.style.removeProperty('left');
          popover.style.removeProperty('right');
          popover.style.removeProperty('transform');

          // Portal the popover to document.body so it sits cleanly in front of backdrop (z-index: 3000)
          // and is NEVER trapped by ancestor stacking contexts!
          if (popover.parentElement !== document.body) {
            popover.dataset.originalParentId = el.id;
            document.body.appendChild(popover);
          }
          popover.classList.add('open');

          // Ensure mobile backdrop is mounted & activated
          let backdrop = document.getElementById('ez-datepicker-backdrop');
          if (!backdrop) {
            backdrop = document.createElement('div');
            backdrop.id = 'ez-datepicker-backdrop';
            backdrop.className = 'ez-datepicker-backdrop';
            backdrop.onclick = () => Components.closeAllPopovers();
            document.body.appendChild(backdrop);
          }
          requestAnimationFrame(() => {
            backdrop.classList.add('active');
          });
        } else {
          // Desktop / Tablet (>=768px): clean floating menu, NEVER activate backdrop
          const backdrop = document.getElementById('ez-datepicker-backdrop');
          if (backdrop) {
            backdrop.classList.remove('active');
          }

          const triggerRect = el.getBoundingClientRect();
          const modalEl = el.closest('.modal, .modal-backdrop, [class*="modal"]');

          if (modalEl) {
            // Floating Hover Popover inside Modal
            popover.classList.add('open');
            popover.style.display = 'block';
            popover.style.position = 'absolute';
            popover.style.top = 'calc(100% + 6px)';
            popover.style.bottom = 'auto';
            popover.style.zIndex = '2500';
            popover.style.removeProperty('transform');
            popover.style.removeProperty('max-height');
            popover.style.removeProperty('opacity');
            popover.style.removeProperty('pointer-events');

            const popWidth = Math.max(popover.offsetWidth || 0, 280);
            const modalBody = el.closest('.modal__body, .s09b-modal-body, [class*="-modal-body"]') || modalEl;
            const bodyRect = modalBody.getBoundingClientRect();

            // Right alignment detection if overflowing modal boundary
            if (triggerRect.left + popWidth > bodyRect.right - 12 || el.closest('.s04-modal-range-grid > div:last-child')) {
              popover.style.left = 'auto';
              popover.style.right = '0';
            } else {
              popover.style.left = '0';
              popover.style.right = 'auto';
            }

            // Always dropdown with auto-scroll downwards if near modal bottom
            const popHeight = Math.max(popover.offsetHeight || 0, 280);
            const overflowBottom = (triggerRect.bottom + popHeight) - bodyRect.bottom;
            if (overflowBottom > 0) {
              modalBody.scrollBy({ top: overflowBottom + 24, behavior: 'smooth' });
            }
          } else {
            // Standard in-page popover (not in modal)
            const popHeight = Math.max(popover.scrollHeight || 0, popover.offsetHeight || 0, 320);
            const spaceBelow = window.innerHeight - triggerRect.bottom;
            const spaceAbove = triggerRect.top;

            if (spaceAbove > spaceBelow && spaceBelow < popHeight) {
              el.classList.add('is-flipped');
              popover.style.top = 'auto';
              popover.style.bottom = 'calc(100% + 6px)';
            } else {
              el.classList.remove('is-flipped');
              popover.style.top = 'calc(100% + 6px)';
              popover.style.bottom = 'auto';
            }

            const popWidth = Math.max(popover.scrollWidth || 0, popover.offsetWidth || 0, 300);
            if (triggerRect.left + popWidth > window.innerWidth - 16) {
              popover.style.left = 'auto';
              popover.style.right = '0';
            } else {
              popover.style.left = '0';
              popover.style.right = 'auto';
            }
          }
        }
      }
    }
  }

  function selectDatePickerDate(id, dateStr, onChangeCode, e) {
    if (e) e.stopPropagation();
    const el = document.getElementById(id + '_wrapper') || document.getElementById(id);
    if (!el) return;

    el.setAttribute('data-value', dateStr);
    const hiddenInput = document.getElementById(id) || document.getElementById(id + '_input') || el.querySelector('input[type="hidden"]');
    const prevVal = hiddenInput ? hiddenInput.value : '';
    if (hiddenInput) {
      hiddenInput.value = dateStr;
    }

    const triggerText = el.querySelector('.ez-datepicker-text');
    if (triggerText) {
      triggerText.textContent = dateStr;
    }

    const popoverEl = document.getElementById(id + '_popover') || el;
    popoverEl.querySelectorAll('.ez-cal-cell').forEach(cell => {
      cell.classList.remove('is-selected');
      if (cell.getAttribute('data-date') === dateStr) {
        cell.classList.add('is-selected');
      }
    });

    closeAllPopovers();

    if (hiddenInput && prevVal !== dateStr) {
      hiddenInput.dispatchEvent(new Event('change', { bubbles: true }));
    }

    if (onChangeCode) {
      try {
        if (typeof onChangeCode === 'function') {
          onChangeCode(dateStr);
        } else if (typeof onChangeCode === 'string') {
          const fn = new Function('value', 'event', onChangeCode);
          fn.call(el, dateStr, e);
        }
      } catch (err) {
        console.warn('Error executing datePicker onChange:', err);
      }
    }
  }

  function navDatePickerMonth(id, delta, onChangeCode, e) {
    if (e) e.stopPropagation();
    const el = document.getElementById(id + '_wrapper') || document.getElementById(id);
    if (!el) return;

    let y = parseInt(el.getAttribute('data-view-year'), 10);
    let m = parseInt(el.getAttribute('data-view-month'), 10) + delta;
    if (m < 0) {
      m = 11;
      y -= 1;
    } else if (m > 11) {
      m = 0;
      y += 1;
    }

    el.setAttribute('data-view-year', y);
    el.setAttribute('data-view-month', m);

    const sel = el.getAttribute('data-value');
    const min = el.getAttribute('data-min');
    const max = el.getAttribute('data-max');

    const popover = document.getElementById(id + '_popover') || el.querySelector('.ez-datepicker-popover') || document.querySelector(`.ez-datepicker-popover[data-original-parent-id="${id}_wrapper"]`) || document.querySelector('.ez-datepicker-popover.open');
    if (!popover) return;

    // Immediate full render with soft CSS fade-in to prevent any layout snaps or truncated frames
    popover.innerHTML = buildCalendarGridHtml(id, y, m, sel, min, max, onChangeCode);
    const newGrid = popover.querySelector('.ez-cal-grid');
    if (newGrid) {
      newGrid.style.opacity = '0';
      newGrid.style.transition = 'opacity 150ms ease';
      requestAnimationFrame(() => {
        newGrid.style.opacity = '1';
      });
    }

    // Re-check positioning so month date row expansion does not overflow viewport (desktop only)
    if (window.innerWidth >= 768 && popover.style.position === 'fixed') {
      const origParent = document.getElementById(popover.dataset.originalParentId);
      const triggerEl = origParent || el;
      const triggerRect = triggerEl.getBoundingClientRect();
      const popHeight = Math.max(popover.scrollHeight || 0, popover.offsetHeight || 0, 360);
      const isFlipped = triggerEl.classList.contains('is-flipped');

      if (isFlipped) {
        popover.style.top = Math.max(12, triggerRect.top - popHeight - 6) + 'px';
      } else {
        let topPos = triggerRect.bottom + 6;
        if (topPos + popHeight > window.innerHeight - 12) {
          topPos = Math.max(12, window.innerHeight - popHeight - 12);
        }
        popover.style.top = topPos + 'px';
      }
      popover.style.maxHeight = (window.innerHeight - 24) + 'px';
      popover.style.overflowY = 'auto';
    }
  }

  function setDatePickerPreset(id, daysOffset, onChangeCode, e) {
    if (e) e.stopPropagation();
    const target = new Date();
    target.setDate(target.getDate() + daysOffset);
    const dateStr = `${target.getFullYear()}-${String(target.getMonth() + 1).padStart(2, '0')}-${String(target.getDate()).padStart(2, '0')}`;
    selectDatePickerDate(id, dateStr, onChangeCode, e);
  }

  // ============================================================
  // CORE DESIGN SYSTEM SUITE: TIME PICKER
  // ============================================================
  function timePicker({
    id = '',
    name = '',
    value = '12:00',
    interval = 30,
    minTime = '08:00',
    maxTime = '23:00',
    onChange = '',
    fullWidth = false,
    className = '',
    style = ''
  }) {
    const safeId = id || ('tp_' + Math.random().toString(36).substring(2, 9));
    const inputName = name || safeId;
    const widthClass = fullWidth ? 'w-full' : '';

    const slots = [];
    const [minH, minM] = minTime.split(':').map(Number);
    const [maxH, maxM] = maxTime.split(':').map(Number);
    let cur = minH * 60 + minM;
    const end = maxH * 60 + maxM;
    while (cur <= end) {
      const h = String(Math.floor(cur / 60)).padStart(2, '0');
      const m = String(cur % 60).padStart(2, '0');
      slots.push(`${h}:${m}`);
      cur += interval;
    }

    const slotsHtml = slots.map(t => {
      const isSelected = t === value;
      const callbackParam = typeof onChange === 'string' ? `'${onChange.replace(/'/g, "\\'")}'` : 'null';
      return `
        <button
          type="button"
          class="ez-time-slot ${isSelected ? 'selected' : ''}"
          data-time="${t}"
          onclick="Components.selectTimePickerSlot('${safeId}', '${t}', ${callbackParam}, event)"
        >
          ${t}
        </button>
      `;
    }).join('');

    return `
      <div
        id="${safeId}_wrapper"
        class="ez-timepicker-wrapper ${widthClass} ${className}"
        style="${style}"
        data-select-id="${safeId}"
        data-value="${value}"
        data-name="${inputName}"
      >
        <input type="hidden" id="${safeId}" name="${inputName}" value="${value}">
        <div
          class="ez-timepicker-trigger"
          onclick="Components.toggleTimePicker('${safeId}', event)"
          tabindex="0"
        >
          <span class="ez-timepicker-icon">${icon('clock', 16)}</span>
          <span class="ez-timepicker-text">${value}</span>
          <span class="ez-timepicker-arrow">${icon('chevronDown', 14)}</span>
        </div>
        <div id="${safeId}_popover" class="ez-timepicker-popover" style="display:none;" onclick="event.stopPropagation()">
          <div class="ez-time-slots-grid">
            ${slotsHtml}
          </div>
        </div>
      </div>
    `;
  }

  function toggleTimePicker(id, e) {
    if (e) e.stopPropagation();
    const el = document.getElementById(id + '_wrapper') || document.getElementById(id);
    if (!el) return;
    const wasOpen = el.classList.contains('open');
    closeAllPopovers();
    if (!wasOpen) {
      el.classList.add('open');

      const parentPanel = el.closest('.glass-panel, .dashboard-header, .panel, .kpi-card, .data-table-container, form, .modal, .modal-backdrop, .s04-batch-card');
      if (parentPanel) {
        parentPanel.classList.add('has-open-dropdown');
      }

      const popover = document.getElementById(id + '_popover') || el.querySelector('.ez-timepicker-popover');
      if (popover) {
        const modalEl = el.closest('.modal, .modal-backdrop, [class*="modal"]');

        if (modalEl) {
          // Floating Hover Popover inside Modal
          popover.classList.add('open');
          popover.style.display = 'block';
          popover.style.position = 'absolute';
          popover.style.top = 'calc(100% + 4px)';
          popover.style.bottom = 'auto';
          popover.style.zIndex = '2500';
          popover.style.removeProperty('transform');
          popover.style.removeProperty('opacity');
          popover.style.removeProperty('pointer-events');

          const popWidth = 200;
          popover.style.width = popWidth + 'px';
          popover.style.maxHeight = '200px';
          popover.style.overflowY = 'auto';

          const modalBody = el.closest('.modal__body') || modalEl;
          const bodyRect = modalBody.getBoundingClientRect();
          const triggerRect = el.getBoundingClientRect();

          let shouldAlignRight = false;
          if (el.closest('.s04-time-field:last-child') || el.closest('.s05-modal-time-grid > div:last-child')) {
            shouldAlignRight = true;
          } else if (triggerRect.left + popWidth > bodyRect.right - 10) {
            shouldAlignRight = true;
          }

          if (shouldAlignRight) {
            popover.style.left = 'auto';
            popover.style.right = '0';
          } else {
            popover.style.left = '0';
            popover.style.right = 'auto';
          }

          // Always dropdown with auto-scroll downwards if near modal bottom
          const popHeight = 200;
          const overflowBottom = (triggerRect.bottom + popHeight) - bodyRect.bottom;
          if (overflowBottom > 0) {
            modalBody.scrollBy({ top: overflowBottom + 20, behavior: 'smooth' });
          }

          const sel = popover.querySelector('.ez-time-slot.selected');
          if (sel) sel.scrollIntoView({ block: 'nearest' });
        } else {
          // Standard in-page popover (e.g. Weekly hours table)
          popover.style.display = 'block';
          popover.classList.add('open');
          const triggerRect = el.getBoundingClientRect();
          const popWidth = 215;
          popover.style.width = popWidth + 'px';
          popover.style.maxHeight = '200px';
          popover.style.overflowY = 'auto';
          popover.style.top = 'calc(100% + 4px)';
          popover.style.bottom = 'auto';

          const spaceBelow = window.innerHeight - triggerRect.bottom;
          const spaceAbove = triggerRect.top;
          if (spaceBelow < 200 && spaceAbove > spaceBelow) {
            popover.style.top = 'auto';
            popover.style.bottom = 'calc(100% + 4px)';
          }

          let shouldAlignRight = false;
          if (el.closest('.s04-time-field:last-child') || el.closest('.s05-lo-box-wrap') || el.classList.contains('s05-lo-pill')) {
            shouldAlignRight = true;
          } else if (parentPanel) {
            const panelRect = parentPanel.getBoundingClientRect();
            if (triggerRect.left + popWidth > panelRect.right - 10) {
              shouldAlignRight = true;
            }
          }

          if (shouldAlignRight) {
            popover.style.left = 'auto';
            popover.style.right = '0';
          } else {
            popover.style.left = '0';
            popover.style.right = 'auto';
          }

          requestAnimationFrame(() => {
            const sel = popover.querySelector('.ez-time-slot.selected');
            if (sel) sel.scrollIntoView({ block: 'nearest' });
          });
        }
      }
    }
  }

  function selectTimePickerSlot(id, timeStr, onChangeCode, e) {
    if (e) e.stopPropagation();
    const el = document.getElementById(id + '_wrapper') || document.getElementById(id);
    if (!el) return;

    el.setAttribute('data-value', timeStr);
    const hiddenInput = document.getElementById(id) || document.getElementById(id + '_input') || el.querySelector('input[type="hidden"]');
    const prevVal = hiddenInput ? hiddenInput.value : '';
    if (hiddenInput) {
      hiddenInput.value = timeStr;
    }

    const triggerText = el.querySelector('.ez-timepicker-text');
    if (triggerText) {
      triggerText.textContent = timeStr;
    }

    const popEl = document.getElementById(id + '_popover') || el;
    popEl.querySelectorAll('.ez-time-slot').forEach(s => {
      const match = s.getAttribute('data-time') === timeStr;
      s.classList.toggle('selected', match);
    });

    closeAllPopovers();

    if (hiddenInput && prevVal !== timeStr) {
      hiddenInput.dispatchEvent(new Event('change', { bubbles: true }));
    }

    if (onChangeCode) {
      try {
        if (typeof onChangeCode === 'function') {
          onChangeCode(timeStr);
        } else if (typeof onChangeCode === 'string') {
          const fn = new Function('value', 'event', onChangeCode);
          fn.call(el, timeStr, e);
        }
      } catch (err) {
        console.warn('Error executing timePicker onChange:', err);
      }
    }
  }

  function setTimePickerValue(id, timeStr) {
    const el = document.getElementById(id + '_wrapper') || document.getElementById(id);
    if (!el) return;

    el.setAttribute('data-value', timeStr);
    const hiddenInput = document.getElementById(id) || document.getElementById(id + '_input') || el.querySelector('input[type="hidden"]');
    if (hiddenInput) {
      hiddenInput.value = timeStr;
    }

    const triggerText = el.querySelector('.ez-timepicker-text');
    if (triggerText) {
      triggerText.textContent = timeStr;
    }

    const popEl = document.getElementById(id + '_popover') || el;
    popEl.querySelectorAll('.ez-time-slot').forEach(s => {
      const match = s.getAttribute('data-time') === timeStr;
      s.classList.toggle('selected', match);
    });
  }

  // ============================================================
  // CORE DESIGN SYSTEM SUITE: PROGRAMMATIC CONFIRM & ALERT MODALS
  // ============================================================
  function confirm({
    title = 'Confirm Action',
    message = 'Are you sure you want to proceed?',
    bodyHtml = '',
    confirmLabel = 'Confirm',
    cancelLabel = 'Cancel',
    isDanger = false,
    variant = isDanger ? 'danger' : 'primary',
    iconName = (variant === 'danger' || variant === 'warning') ? 'alertTriangle' : 'checkCircle',
    onConfirm = null,
    onCancel = null
  }) {
    return new Promise((resolve) => {
      const existing = document.getElementById('ez-imperative-confirm-modal');
      if (existing) existing.remove();

      const resolvedVariant = isDanger ? 'danger' : (variant || 'primary');
      const modalEl = document.createElement('div');
      modalEl.id = 'ez-imperative-confirm-modal';
      modalEl.className = 'modal-backdrop ez-confirm-backdrop animate-fade-in';
      modalEl.setAttribute('role', 'dialog');
      modalEl.setAttribute('aria-modal', 'true');

      const bodyContent = bodyHtml || `<p class="text-body-sm ez-confirm-message">${message}</p>`;

      modalEl.innerHTML = `
        <div class="modal modal--sm ez-confirm-card animate-scale-in" onclick="event.stopPropagation()">
          <div class="modal__header">
            <div class="ez-confirm-title-row">
              <span class="ez-confirm-icon ez-confirm-icon--${resolvedVariant}">
                ${icon(iconName, 20)}
              </span>
              <h3 class="modal__title">${title}</h3>
            </div>
            <button type="button" class="modal__close" aria-label="Close" id="ez-confirm-btn-close">${icon('x', 18)}</button>
          </div>
          <div class="modal__body">
            ${bodyContent}
          </div>
          <div class="modal__footer">
            <button type="button" class="btn btn-outline" id="ez-confirm-btn-cancel">${cancelLabel}</button>
            <button type="button" class="btn ${isDanger ? 'btn-danger' : 'btn-primary'}" id="ez-confirm-btn-ok">${confirmLabel}</button>
          </div>
        </div>
      `;

      document.body.appendChild(modalEl);

      let settled = false;
      const cleanup = (res) => {
        if (settled) return;
        settled = true;
        modalEl.classList.add('removing');
        setTimeout(() => modalEl.remove(), 150);
        document.removeEventListener('keydown', keyHandler);
        if (res) {
          if (typeof onConfirm === 'function') onConfirm();
        } else {
          if (typeof onCancel === 'function') onCancel();
        }
        resolve(res);
      };

      const keyHandler = (e) => {
        if (e.key === 'Escape') cleanup(false);
      };

      document.addEventListener('keydown', keyHandler);
      modalEl.addEventListener('click', () => cleanup(false));
      document.getElementById('ez-confirm-btn-close').onclick = () => cleanup(false);
      document.getElementById('ez-confirm-btn-cancel').onclick = () => cleanup(false);
      document.getElementById('ez-confirm-btn-ok').onclick = () => cleanup(true);

      const okBtn = document.getElementById('ez-confirm-btn-ok');
      if (okBtn) okBtn.focus();
    });
  }

  function alert({
    title = 'Notice',
    message = '',
    buttonLabel = 'OK',
    type = 'info' // 'info' | 'warning' | 'error' | 'success'
  }) {
    return new Promise((resolve) => {
      const existing = document.getElementById('ez-imperative-alert-modal');
      if (existing) existing.remove();

      const iconMap = {
        info: 'info',
        warning: 'alertTriangle',
        error: 'alertCircle',
        success: 'checkCircle'
      };

      const modalEl = document.createElement('div');
      modalEl.id = 'ez-imperative-alert-modal';
      modalEl.className = 'modal-backdrop ez-alert-backdrop animate-fade-in';
      modalEl.setAttribute('role', 'alertdialog');
      modalEl.setAttribute('aria-modal', 'true');

      modalEl.innerHTML = `
        <div class="modal modal--sm ez-alert-card animate-scale-in" onclick="event.stopPropagation()">
          <div class="modal__header">
            <div class="ez-alert-title-row">
              <span class="ez-alert-icon ez-alert-icon--${type}">
                ${icon(iconMap[type] || 'info', 20)}
              </span>
              <h3 class="modal__title">${title}</h3>
            </div>
            <button type="button" class="modal__close" aria-label="Close" id="ez-alert-btn-close">${icon('x', 18)}</button>
          </div>
          <div class="modal__body">
            <p class="text-body-sm" style="line-height: 1.6; color: var(--color-on-surface-variant); margin: 0;">${message}</p>
          </div>
          <div class="modal__footer" style="display: flex; justify-content: flex-end;">
            <button type="button" class="btn btn-primary" id="ez-alert-btn-ok">${buttonLabel}</button>
          </div>
        </div>
      `;

      document.body.appendChild(modalEl);

      const cleanup = () => {
        modalEl.classList.add('removing');
        setTimeout(() => modalEl.remove(), 150);
        document.removeEventListener('keydown', keyHandler);
        resolve();
      };

      const keyHandler = (e) => {
        if (e.key === 'Escape' || e.key === 'Enter') cleanup();
      };

      document.addEventListener('keydown', keyHandler);
      modalEl.addEventListener('click', cleanup);
      document.getElementById('ez-alert-btn-close').onclick = cleanup;
      document.getElementById('ez-alert-btn-ok').onclick = cleanup;

      const okBtn = document.getElementById('ez-alert-btn-ok');
      if (okBtn) okBtn.focus();
    });
  }

  // ============================================================
  // CORE DESIGN SYSTEM SUITE: CANONICAL MODAL & DIALOG WRAPPER
  // ============================================================
  function modal({
    id = 'ez-app-modal',
    title = 'Modal Dialog',
    content = '',
    bodyHtml = '',
    confirmText = 'OK',
    cancelText = 'Cancel',
    isDanger = false,
    size = 'md', // 'sm' | 'md' | 'lg'
    showFooter = true,
    footerButtonsHtml = '',
    onConfirm = null,
    onCancel = null,
    onClose = null
  }) {
    const existing = document.getElementById(id);
    if (existing) existing.remove();

    const bodyContent = content || bodyHtml || '';
    const sizeClass = size === 'lg' ? 'modal--lg' : size === 'sm' ? 'modal--sm' : '';

    const modalEl = document.createElement('div');
    modalEl.id = id;
    modalEl.className = 'modal-backdrop animate-fade-in';
    modalEl.setAttribute('role', 'dialog');
    modalEl.setAttribute('aria-modal', 'true');

    const defaultFooter = `
      <button type="button" class="btn btn-ghost" id="${id}-btn-cancel">${cancelText}</button>
      <button type="button" class="btn ${isDanger ? 'btn-danger' : 'btn-primary'}" id="${id}-btn-confirm">${confirmText}</button>
    `;

    modalEl.innerHTML = `
      <div class="modal ${sizeClass} animate-scale-in" onclick="event.stopPropagation()">
        <div class="modal__header">
          <h3 class="modal__title">${title}</h3>
          <button type="button" class="modal__close" aria-label="Close" id="${id}-btn-close">${icon('x', 18)}</button>
        </div>
        <div class="modal__body">
          ${bodyContent}
        </div>
        ${showFooter ? `
          <div class="modal__footer">
            ${footerButtonsHtml || defaultFooter}
          </div>
        ` : ''}
      </div>
    `;

    document.body.appendChild(modalEl);

    let isClosed = false;
    const closeModalFn = (confirmed = false) => {
      if (isClosed) return;
      isClosed = true;

      // Trigger callback first while elements are still in DOM
      try {
        if (confirmed) {
          if (typeof onConfirm === 'function') onConfirm();
        } else {
          if (typeof onCancel === 'function') onCancel();
          if (typeof onClose === 'function') onClose();
        }
      } catch (err) {
        console.error('Error in modal callback:', err);
      }

      modalEl.classList.add('removing');
      setTimeout(() => {
        if (modalEl.parentElement) modalEl.remove();
      }, 150);
      document.removeEventListener('keydown', keyHandler);
    };

    const keyHandler = (e) => {
      if (e.key === 'Escape') closeModalFn(false);
    };

    document.addEventListener('keydown', keyHandler);
    modalEl.addEventListener('click', (e) => {
      if (e.target === modalEl) closeModalFn(false);
    });

    const closeBtn = document.getElementById(`${id}-btn-close`);
    if (closeBtn) closeBtn.onclick = () => closeModalFn(false);

    const cancelBtn = document.getElementById(`${id}-btn-cancel`);
    if (cancelBtn) cancelBtn.onclick = () => closeModalFn(false);

    const confirmBtn = document.getElementById(`${id}-btn-confirm`);
    if (confirmBtn) confirmBtn.onclick = () => closeModalFn(true);

    return {
      close: () => closeModalFn(false),
      element: modalEl
    };
  }

  function closeModal(id) {
    const el = id ? document.getElementById(id) : document.querySelector('.modal-backdrop:not(.s09a-modal-backdrop)');
    if (el) {
      el.classList.add('removing');
      setTimeout(() => { if (el.parentElement) el.remove(); }, 150);
    }
  }

  // ============================================================
  // CORE DESIGN SYSTEM SUITE: TABS & SEGMENTED CONTROLS
  // ============================================================
  function tabs({
    id = '',
    tabs = [],
    activeTab = '',
    onChange = '',
    variant = 'pill', // 'pill' | 'segmented' | 'underline'
    className = '',
    style = ''
  }) {
    const safeId = id || ('tabs_' + Math.random().toString(36).substring(2, 9));
    const currentActive = activeTab || (tabs[0] ? tabs[0].id : '');

    const tabButtons = tabs.map(tab => {
      const isActive = String(tab.id) === String(currentActive);
      const callbackParam = typeof onChange === 'string' ? `'${onChange.replace(/'/g, "\\'")}'` : 'null';

      return `
        <button
          type="button"
          class="ez-tab-item ${isActive ? 'active' : ''}"
          data-tab="${tab.id}"
          role="tab"
          aria-selected="${isActive ? 'true' : 'false'}"
          onclick="Components.switchTab('${safeId}', '${tab.id}', ${callbackParam}, event)"
        >
          ${tab.icon ? `<span class="ez-tab-icon">${icon(tab.icon, 16)}</span>` : ''}
          <span class="ez-tab-label">${tab.label}</span>
          ${tab.count !== undefined ? `<span class="ez-tab-badge">${tab.count}</span>` : ''}
        </button>
      `;
    }).join('');

    return `
      <div
        id="${safeId}"
        class="ez-tabs ez-tabs--${variant} ${className}"
        style="${style}"
        role="tablist"
        data-active-tab="${currentActive}"
      >
        <div class="ez-tabs-track">
          ${tabButtons}
        </div>
      </div>
    `;
  }

  function segmentedControl(config) {
    return tabs({ ...config, variant: 'segmented' });
  }

  function switchTab(groupId, tabId, onChangeCode, e) {
    if (e) e.preventDefault();
    const group = document.getElementById(groupId);
    if (!group) return;

    group.setAttribute('data-active-tab', tabId);
    group.querySelectorAll('.ez-tab-item').forEach(btn => {
      const match = String(btn.getAttribute('data-tab')) === String(tabId);
      btn.classList.toggle('active', match);
      btn.setAttribute('aria-selected', match ? 'true' : 'false');
    });

    if (onChangeCode) {
      if (typeof onChangeCode === 'function') {
        onChangeCode(tabId);
      } else if (typeof onChangeCode === 'string') {
        try {
          const fn = new Function('tabId', 'event', onChangeCode);
          fn.call(group, tabId, e);
        } catch (err) {
          console.warn('Error executing switchTab onChange:', err);
        }
      }
    }
  }

  // ============================================================
  // CORE DESIGN SYSTEM SUITE: FORM TOGGLE SWITCH
  // ============================================================
  function toggle({    onChange = '',
    className = ''
  }) {
    const safeId = id || ('tgl_' + Math.random().toString(36).substring(2, 9));
    const inputName = name || safeId;
    const isChecked = Boolean(checked);
    const callbackAttr = onChange ? `onchange="${onChange}"` : '';

    return `
      <label class="ez-toggle-wrapper ${disabled ? 'disabled' : ''} ${className}" for="${safeId}">
        <input
          type="checkbox"
          id="${safeId}"
          name="${inputName}"
          class="ez-toggle-input"
          ${isChecked ? 'checked' : ''}
          ${disabled ? 'disabled' : ''}
          ${callbackAttr}
        >
        <span class="ez-toggle-track">
          <span class="ez-toggle-thumb"></span>
        </span>
        ${label ? `<span class="ez-toggle-label">${label}</span>` : ''}
      </label>
    `;
  }

  // ============================================================
  // CORE DESIGN SYSTEM SUITE: PAGINATION
  // ============================================================
  function pagination({
    totalPages = 1,
    currentPage = 1,
    totalItems = 0,
    pageSize = 10,
    onPageChange = '',
    className = ''
  }) {
    if (totalPages <= 1 && !totalItems) return '';

    const prevDisabled = currentPage <= 1;
    const nextDisabled = currentPage >= totalPages;

    let pages = [];
    for (let p = 1; p <= totalPages; p++) {
      if (p === 1 || p === totalPages || (p >= currentPage - 1 && p <= currentPage + 1)) {
        pages.push(p);
      } else if (pages[pages.length - 1] !== '...') {
        pages.push('...');
      }
    }

    const pageButtons = pages.map(p => {
      if (p === '...') {
        return `<span class="ez-page-ellipsis">...</span>`;
      }
      const isActive = p === currentPage;
      const callbackStr = typeof onPageChange === 'string' ? onPageChange.replace(/PAGE/g, p) : `Components.handlePageClick(${p})`;
      return `
        <button
          type="button"
          class="ez-page-btn ${isActive ? 'active' : ''}"
          onclick="${callbackStr}"
          ${isActive ? 'aria-current="page"' : ''}
        >
          ${p}
        </button>
      `;
    }).join('');

    const prevCall = typeof onPageChange === 'string' ? onPageChange.replace(/PAGE/g, currentPage - 1) : `Components.handlePageClick(${currentPage - 1})`;
    const nextCall = typeof onPageChange === 'string' ? onPageChange.replace(/PAGE/g, currentPage + 1) : `Components.handlePageClick(${currentPage + 1})`;

    return `
      <div class="ez-pagination ${className}" role="navigation" aria-label="Pagination">
        ${totalItems ? `<div class="ez-pagination-info">${I18n.t('total')}: <strong>${totalItems}</strong></div>` : ''}
        <div class="ez-pagination-controls">
          <button
            type="button"
            class="ez-page-nav-btn prev"
            ${prevDisabled ? 'disabled' : `onclick="${prevCall}"`}
            aria-label="Previous page"
          >
            ${icon('chevronLeft', 16)}
          </button>
          <div class="ez-page-numbers">
            ${pageButtons}
          </div>
          <button
            type="button"
            class="ez-page-nav-btn next"
            ${nextDisabled ? 'disabled' : `onclick="${nextCall}"`}
            aria-label="Next page"
          >
            ${icon('chevronRight', 16)}
          </button>
        </div>
      </div>
    `;
  }

  // ============================================================
  // POPOVER & FLYOUT GLOBAL DISMISSAL HELPER
  // ============================================================
  function closeAllPopovers() {
    document.querySelectorAll('.dropdown__menu.open').forEach(el => {
      el.classList.remove('open');
    });
    document.querySelectorAll('.custom-select-wrapper.open').forEach(el => {
      el.classList.remove('open');
      el.setAttribute('aria-expanded', 'false');
    });
    document.querySelectorAll('.ez-datepicker-wrapper.open').forEach(el => {
      el.classList.remove('open');
      el.classList.remove('is-flipped');
    });
    document.querySelectorAll('.ez-timepicker-wrapper.open').forEach(el => {
      el.classList.remove('open');
    });
    document.querySelectorAll('.has-open-dropdown').forEach(p => {
      p.classList.remove('has-open-dropdown');
    });
    document.querySelectorAll('.sidebar-store-menu.open').forEach(el => {
      el.classList.remove('open');
    });
    document.querySelectorAll('.ez-datepicker-popover').forEach(pop => {
      pop.classList.remove('open');
      pop.style.display = 'none';
      pop.style.removeProperty('position');
      pop.style.removeProperty('z-index');
      pop.style.removeProperty('top');
      pop.style.removeProperty('bottom');
      pop.style.removeProperty('left');
      pop.style.removeProperty('right');
      pop.style.removeProperty('transform');
      pop.style.removeProperty('opacity');
      pop.style.removeProperty('pointer-events');
      if (pop.dataset.originalParentId) {
        const orig = document.getElementById(pop.dataset.originalParentId);
        if (orig && pop.parentElement === document.body) {
          orig.appendChild(pop);
        } else if (!orig && pop.parentElement === document.body) {
          pop.remove();
        }
      }
    });
    document.querySelectorAll('.ez-timepicker-popover').forEach(pop => {
      pop.classList.remove('open');
      pop.style.display = 'none';
      pop.style.removeProperty('position');
      pop.style.removeProperty('z-index');
      pop.style.removeProperty('top');
      pop.style.removeProperty('bottom');
      pop.style.removeProperty('left');
      pop.style.removeProperty('right');
      pop.style.removeProperty('transform');
      pop.style.removeProperty('opacity');
      pop.style.removeProperty('pointer-events');
      if (pop.dataset.originalParentId) {
        const orig = document.getElementById(pop.dataset.originalParentId);
        if (orig && pop.parentElement === document.body) {
          orig.appendChild(pop);
        } else if (!orig && pop.parentElement === document.body) {
          pop.remove();
        }
      }
    });
    const backdrop = document.getElementById('ez-datepicker-backdrop');
    if (backdrop) {
      backdrop.classList.remove('active');
    }
  }

  function handleNotifDropdownClick(id) {
    closeAllPopovers();
    if (typeof MockData !== 'undefined' && Array.isArray(MockData.shopNotifications)) {
      const notif = MockData.shopNotifications.find(n => n.id === id);
      if (notif && !notif.readAt) {
        notif.readAt = new Date().toISOString();
      }
      updateShopNotificationBell();

      if (notif) {
        // Context Deep-linking
        const reservationId = (notif.meta && notif.meta.reservationId) ? notif.meta.reservationId : null;
        if (reservationId && (notif.type === 'shop_new_booking' || notif.type === 'booking_confirmed' || notif.type === 'booking_cancelled' || notif.type === 'guest_arrived' || notif.type === 'table_seated')) {
          const currentHash = window.location.hash.slice(1);
          if (currentHash === '/shop/ledger') {
            if (typeof ScreenS09A !== 'undefined' && typeof ScreenS09A.open === 'function') {
              ScreenS09A.open(reservationId);
            } else if (typeof ScreenS09 !== 'undefined' && typeof ScreenS09.openBookingDetail === 'function') {
              ScreenS09.openBookingDetail(reservationId);
            }
          } else {
            Router.navigate('/shop/ledger');
            setTimeout(() => {
              if (typeof ScreenS09A !== 'undefined' && typeof ScreenS09A.open === 'function') {
                ScreenS09A.open(reservationId);
              } else if (typeof ScreenS09 !== 'undefined' && typeof ScreenS09.openBookingDetail === 'function') {
                ScreenS09.openBookingDetail(reservationId);
              }
            }, 180);
          }
          return;
        } else if (notif.type === 'review_new') {
          Router.navigate('/shop/reviews');
          return;
        } else if (notif.type === 'invoice_issued' || notif.type === 'monthly_report' || notif.type === 'payout_completed') {
          Router.navigate('/shop/billing');
          return;
        }
      }
    }

    // Default fallback to S-53 notifications hub
    Router.navigate('/shop/notifications');
    if (typeof ScreenS20 !== 'undefined' && typeof ScreenS20.openDrawer === 'function') {
      setTimeout(() => ScreenS20.openDrawer(id), 60);
    }
  }

  function toggleShopAudioChime() {
    try {
      const raw = localStorage.getItem('shop_notification_prefs');
      const prefs = raw ? JSON.parse(raw) : {};
      const current = prefs.soundAlerts === true;
      prefs.soundAlerts = !current;
      localStorage.setItem('shop_notification_prefs', JSON.stringify(prefs));

      const tSoundTitle = (typeof I18n !== 'undefined' ? I18n.t('sound_alerts_title') : 'Sound Alerts');
      if (prefs.soundAlerts) {
        if (typeof LiveStreamEngine !== 'undefined' && typeof LiveStreamEngine.playChime === 'function') {
          LiveStreamEngine.playChime('new_booking', true);
        }
        if (typeof showToast === 'function') {
          const msg = (typeof I18n !== 'undefined' ? I18n.t('sound_alerts_enabled') : 'Audio chime enabled');
          showToast('info', tSoundTitle, msg);
        }
      } else {
        if (typeof showToast === 'function') {
          const msg = (typeof I18n !== 'undefined' ? I18n.t('sound_alerts_muted') : 'Audio chime muted');
          showToast('info', tSoundTitle, msg);
        }
      }
      updateShopNotificationBell();
    } catch (e) {
      console.error(e);
    }
  }

  function markAllShopNotificationsRead() {
    if (typeof MockData !== 'undefined' && Array.isArray(MockData.shopNotifications)) {
      const nowIso = new Date().toISOString();
      MockData.shopNotifications.forEach(n => {
        if (!n.readAt) n.readAt = nowIso;
      });
    }
    updateShopNotificationBell();
    if (typeof showToast === 'function') {
      const tTitle = (typeof I18n !== 'undefined' ? I18n.t('notifications_title') : 'Notifications');
      const toastMsg = (typeof I18n !== 'undefined' ? I18n.t('notifications_all_marked_read') : 'All notifications marked as read');
      showToast('success', tTitle, toastMsg);
    }
  }

  function updateShopNotificationBell() {
    try {
      const bellDropdown = document.querySelector('.shop-header__notif-dropdown');
      const shopNotifs = (typeof MockData !== 'undefined' && MockData.shopNotifications) ? MockData.shopNotifications : [];
      const unreadCount = shopNotifs.filter(n => !n.readAt).length;
      const lang = (typeof I18n !== 'undefined' ? I18n.getLang() : 'en');

      // Update all badges
      const badges = document.querySelectorAll('.notification-badge, [data-badge="notifications"], #nav-notif-badge');
      badges.forEach(badge => {
        if (unreadCount > 0) {
          badge.textContent = unreadCount > 99 ? '99+' : unreadCount;
          badge.style.display = 'inline-flex';
        } else {
          badge.textContent = '0';
          badge.style.display = 'none';
          badge.classList.remove('pulse-badge');
        }
      });

      if (!bellDropdown) return;

      // Update sound toggle icon and title
      let soundAlertsActive = false;
      try {
        const rawSoundPrefs = localStorage.getItem('shop_notification_prefs');
        if (rawSoundPrefs) soundAlertsActive = JSON.parse(rawSoundPrefs).soundAlerts === true;
      } catch (e) {}

      const soundBtn = bellDropdown.querySelector('.shop-header__sound-toggle-btn');
      if (soundBtn) {
        soundBtn.innerHTML = soundAlertsActive ? icon('volume2', 15) : icon('volumeOff', 15);
        soundBtn.title = soundAlertsActive ? I18n.t('cmp_sound_mute') : I18n.t('cmp_sound_enable');
        soundBtn.style.color = soundAlertsActive ? 'var(--color-primary)' : 'var(--color-outline)';
      }

      // Update mark all read button and unread pill
      const markReadBtn = bellDropdown.querySelector('.shop-header__mark-all-btn');
      if (markReadBtn) {
        markReadBtn.style.display = unreadCount > 0 ? 'inline-flex' : 'none';
      }
      const unreadPill = bellDropdown.querySelector('.shop-header__unread-pill');
      if (unreadPill) {
        unreadPill.textContent = unreadCount;
        unreadPill.style.display = unreadCount > 0 ? 'inline-flex' : 'none';
      }

      // Update dropdown list
      const listEl = bellDropdown.querySelector('#shop-header-notif-list');
      if (listEl) {
        listEl.innerHTML = renderNotifDropdownList(shopNotifs, lang);
      }
    } catch (err) {
      console.warn('Error updating shop notification bell:', err);
    }
  }

  return {
    icon, icons, langSwitcher, langDropdown, userHeader, userMobileNav, userFooter,
    shopMobileNav, shopMorePopover, toggleShopMoreMenu, openShopMoreMenu, closeShopMoreMenu, handleNewReservationTap,
    toggleShopSpeedDial, openShopSpeedDial, closeShopSpeedDial, handleSpeedDialAction,
    adminSidebar, adminHeader, shopHeader, shopSidebar, shopFooter, shopLayout,
    toggleSidebar, closeSidebar,
    statusBadge, reservationStatusBadge, reservationStatusBadges, getReservationStatusConfig, starRating, emptyState, skeleton, confirmModal,
    restaurantCard, pageHeader, dataTable, kpiCard, phoneInput, bookingCard,
    handlePhoneInput, getRawPhoneNumber, validatePhoneNumber,
    handleShopSearch, handleShopSearchKey, closeShopSearch,
    openShopMobileSearch, closeShopMobileSearch, clearShopMobileSearch,
    applyRecentSearch, removeRecentSearch, clearAllRecentSearches, renderRecentSearches, saveRecentSearch,
    tierBadge, tierTeaser, stalenessBanner,

    // Shop notification dropdown & audio chime
    renderNotifDropdownList,
    handleNotifDropdownClick,
    toggleShopAudioChime,
    markAllShopNotificationsRead,
    updateShopNotificationBell,

    // Shop branch management
    getShopBranches, getAccessibleShopBranches, getActiveBranchId, getActiveBranch, switchShopBranch, toggleShopBranchDropdown, addShopBranch, resetShopBranches,

    // Core Design System Suite exports
    customSelect, toggleCustomSelect, selectCustomOption, closeAllCustomSelects: closeAllPopovers,
    datePicker, toggleDatePicker, selectDatePickerDate, navDatePickerMonth, setDatePickerPreset,
    timePicker, toggleTimePicker, selectTimePickerSlot, setTimePickerValue,
    confirm, alert, modal, closeModal,
    tabs, segmentedControl, switchTab,
    toggle,
    pagination,
    closeAllPopovers,
    closeAllDropdowns: closeAllPopovers
  };
})();

// Expose canonical components to global scope safely for legacy & utility access
if (typeof window !== 'undefined') {
  window.icon = Components.icon;
  window.modal = Components.modal;
  window.closeModal = Components.closeModal;
}

// === Global Toast System (Singleton Queue Engine) ===
const ToastQueueManager = (() => {
  const queue = [];
  let isDisplaying = false;
  let currentTimer = null;
  let currentToastEl = null;

  function processQueue() {
    if (isDisplaying || queue.length === 0) return;
    isDisplaying = true;
    const item = queue.shift();

    let container = document.getElementById('toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toast-container';
      container.className = 'toast-container';
      container.setAttribute('role', 'region');
      container.setAttribute('aria-live', 'polite');
      container.setAttribute('aria-label', 'Notifications');
      document.body.appendChild(container);
    }

    const getIcon = (name, size) => {
      if (typeof Components !== 'undefined' && Components.icon) {
        return Components.icon(name, size);
      }
      return '';
    };

    const iconMap = {
      success: getIcon('checkCircle', 20),
      error: getIcon('alertCircle', 20),
      warning: getIcon('alertTriangle', 20),
      info: getIcon('info', 20)
    };

    const toast = document.createElement('div');
    toast.className = `toast toast--${item.type}`;
    toast.setAttribute('role', (item.type === 'error' || item.type === 'warning') ? 'alert' : 'status');

    const queuedCount = queue.length;
    const queuedBadgeHtml = queuedCount > 0
      ? `<span class="toast__queued-badge" title="${queuedCount} more notification(s) waiting">+${queuedCount} queued</span>`
      : '';

    const titleHtml = item.title ? `<div class="toast__title-row"><span class="toast__title">${item.title}</span>${queuedBadgeHtml}</div>` : '';

    toast.innerHTML = `
      <span class="toast__icon" style="display:inline-flex; align-items:center;">${iconMap[item.type] || getIcon('info', 20)}</span>
      <div class="toast__content">
        ${titleHtml}
        <div class="toast__message">${item.message}</div>
      </div>
      <button class="toast__close" aria-label="Close notification" style="display:inline-flex; align-items:center;">${getIcon('x', 16)}</button>
    `;

    container.innerHTML = '';
    container.appendChild(toast);
    currentToastEl = toast;

    const isPersistent = item.duration === null || item.duration === 0 || item.duration === Infinity;
    let remaining = isPersistent ? null : item.duration;
    let timerStart = Date.now();

    const dismissToast = () => {
      if (currentTimer) {
        clearTimeout(currentTimer);
        currentTimer = null;
      }
      toast.classList.add('removing');
      setTimeout(() => {
        if (toast.parentElement) toast.remove();
        isDisplaying = false;
        currentToastEl = null;
        processQueue();
      }, 250);
    };

    const closeBtn = toast.querySelector('.toast__close');
    if (closeBtn) closeBtn.addEventListener('click', dismissToast);

    const startTimer = () => {
      if (isPersistent || remaining === null || remaining <= 0) return;
      timerStart = Date.now();
      currentTimer = setTimeout(dismissToast, remaining);
    };

    const pauseTimer = () => {
      if (isPersistent) return;
      if (currentTimer) {
        clearTimeout(currentTimer);
        currentTimer = null;
        remaining = Math.max(1000, remaining - (Date.now() - timerStart));
      }
    };

    if (!isPersistent) {
      toast.addEventListener('mouseenter', pauseTimer);
      toast.addEventListener('mouseleave', startTimer);
      toast.addEventListener('focusin', pauseTimer);
      toast.addEventListener('focusout', startTimer);
      startTimer();
    }
  }

  function enqueue(opts) {
    queue.push(opts);
    if (currentToastEl && queue.length > 0) {
      let badge = currentToastEl.querySelector('.toast__queued-badge');
      if (!badge) {
        const titleRow = currentToastEl.querySelector('.toast__title-row') || currentToastEl.querySelector('.toast__content');
        if (titleRow) {
          badge = document.createElement('span');
          badge.className = 'toast__queued-badge';
          titleRow.appendChild(badge);
        }
      }
      if (badge) {
        badge.textContent = `+${queue.length} queued`;
        badge.title = `${queue.length} more notification(s) waiting`;
      }
    }
    processQueue();
  }

  return { enqueue };
})();

function showToast(typeOrOpts, title, message, duration) {
  let type = 'info';
  let toastTitle = '';
  let toastMsg = '';
  let customDuration;

  if (typeof typeOrOpts === 'object' && typeOrOpts !== null) {
    type = typeOrOpts.type || 'info';
    toastTitle = typeOrOpts.title || '';
    toastMsg = typeOrOpts.message || typeOrOpts.text || '';
    customDuration = typeOrOpts.duration;
  } else {
    type = typeOrOpts || 'info';
    toastTitle = title || '';
    toastMsg = message || '';
    customDuration = duration;
  }

  // DESIGN.md §6.5: success/info 4000ms, warning 6000-8000ms (7000ms), error persistent (null)
  const durationMap = {
    success: 4000,
    info: 4000,
    warning: 7000,
    error: null
  };

  const hasDefaultDuration = Object.prototype.hasOwnProperty.call(durationMap, type);
  const finalDuration = customDuration !== undefined
    ? customDuration
    : (hasDefaultDuration ? durationMap[type] : 4000);

  ToastQueueManager.enqueue({
    type,
    title: toastTitle,
    message: toastMsg,
    duration: finalDuration
  });
}

if (typeof Components !== 'undefined') {
  Components.toast = showToast;
}
if (typeof window !== 'undefined') {
  window.Components = Components;
  window.showToast = showToast;
  window.toast = showToast;
}

// === Global Click Handler (close dropdowns & popovers) ===
document.addEventListener('click', (e) => {
  if (!e.target.closest('.dropdown, .shop-header__brand-wrap, .s04-active-shop-pill')) {
    document.querySelectorAll('.dropdown__menu.open').forEach(m => m.classList.remove('open'));
  } else if (e.target.closest('.dropdown-notif-footer button, .dropdown-notif-item, .dropdown__item, .dropdown__menu a')) {
    document.querySelectorAll('.dropdown__menu.open').forEach(m => m.classList.remove('open'));
  }
  if (!e.target.closest('.admin-header__search-container')) {
    const searchDd = document.getElementById('shop-search-dropdown');
    if (searchDd) searchDd.style.display = 'none';
  }
  if (!e.target.closest('.custom-select-wrapper') && !e.target.closest('.ez-datepicker-wrapper') && !e.target.closest('.ez-datepicker-popover') && !e.target.closest('.ez-timepicker-wrapper') && !e.target.closest('.ez-timepicker-popover') && !e.target.closest('.sidebar-store-dropdown') && !e.target.closest('.dropdown')) {
    if (typeof Components !== 'undefined' && Components.closeAllPopovers) {
      Components.closeAllPopovers();
    }
  }
});

// === Global Scroll Handler (close popovers on page scroll; keep open inside modal scroll) ===
window.addEventListener('scroll', (e) => {
  if (document.querySelector('.ez-datepicker-wrapper.open, .ez-timepicker-wrapper.open, .custom-select-wrapper.open, .ez-datepicker-popover.open, .ez-timepicker-popover.open')) {
    if (e.target && e.target.closest && (
      e.target.closest('.ez-datepicker-popover') ||
      e.target.closest('.ez-timepicker-popover') ||
      e.target.closest('.custom-select-menu') ||
      e.target.closest('.modal__body') ||
      e.target.closest('.modal') ||
      e.target.closest('.s09b-modal-body') ||
      e.target.closest('.s09b-modal-sheet-modern') ||
      e.target.closest('[class*="-modal-body"]') ||
      e.target.closest('[class*="modal-sheet"]')
    )) {
      return;
    }
    if (typeof Components !== 'undefined' && Components.closeAllPopovers) {
      Components.closeAllPopovers();
    }
  }
}, true);

// === Global Resize Handler ===
window.addEventListener('resize', () => {
  if (typeof Components !== 'undefined' && Components.closeAllPopovers) {
    Components.closeAllPopovers();
  }
});

// === Global Keydown Handler (Esc closes popovers) ===
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (typeof Components !== 'undefined' && Components.closeAllPopovers) {
      Components.closeAllPopovers();
    }
  }
});

// === Global Real-Time Notification Receiver ===
if (typeof window !== 'undefined') {
  window.addEventListener('ez-notification-received', () => {
    try {
      const shopNotifs = (typeof MockData !== 'undefined' && MockData.shopNotifications) ? MockData.shopNotifications : [];
      const unreadCount = shopNotifs.filter(n => !n.readAt).length;
      const lang = (typeof I18n !== 'undefined') ? I18n.getLang() : 'en';

      // Update all notification badge elements
      const badges = document.querySelectorAll('.notification-badge, [data-badge="notifications"], #nav-notif-badge');
      badges.forEach(badge => {
        if (unreadCount > 0) {
          badge.textContent = unreadCount > 99 ? '99+' : unreadCount;
          badge.style.display = 'inline-flex';
          badge.classList.remove('pulse-badge');
          void badge.offsetWidth;
          badge.classList.add('pulse-badge');
        } else {
          badge.style.display = 'none';
        }
      });

      // Dynamically sync shop notification bell
      if (typeof Components !== 'undefined' && typeof Components.updateShopNotificationBell === 'function') {
        Components.updateShopNotificationBell();
      } else {
        const dropdownLists = document.querySelectorAll('.dropdown__menu--notifications .dropdown-notif-list');
        dropdownLists.forEach(list => {
          if (typeof Components !== 'undefined' && Components.renderNotifDropdownList) {
            list.innerHTML = Components.renderNotifDropdownList(shopNotifs, lang);
          }
        });
      }
    } catch (err) {
      console.warn('Error handling ez-notification-received in Components:', err);
    }
  });

  // === Global Live Stream Status Change Listener (Updates Shop Header Capsule) ===
  window.addEventListener('ez-autolive-changed', () => {
    try {
      const header = document.getElementById('shop-header');
      if (header && typeof Components !== 'undefined' && typeof Components.shopHeader === 'function') {
        const temp = document.createElement('div');
        temp.innerHTML = Components.shopHeader();
        const newCapsule = temp.querySelector('.shop-header__op-capsule');
        const oldCapsule = header.querySelector('.shop-header__op-capsule');
        if (newCapsule && oldCapsule) {
          oldCapsule.replaceWith(newCapsule);
        }
      }
    } catch (err) {
      console.warn('Error handling ez-autolive-changed in Components:', err);
    }
  });
}

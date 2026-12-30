/* Live service workspace. Table inventory and reservations are shared with the Shop mockup. */
window.ScreenLiveFloor = (() => {
  const statuses = ['all', 'vacant', 'seated', 'reserved', 'maintenance'];
  const filters = { search: '', room: '', seats: 0, status: 'all', alert: '' };
  let floor = 'first';
  let mode = 'plan';
  let selectedId = '';
  let queueTab = '';
  let drawerPanel = '';
  let drawerTrigger = null;
  let renderedBranch = '';
  let sort = { key: 'name', direction: 1 };
  let zoom = 100;
  let assign = null;
  let combine = null;
  let noteOpen = false;
  let partnerOpen = false;
  let waitlistView = false;
  let lastClockMinute = '';

  const t = (key, params) => I18n.t(key, params);
  const i = (key, params) => t('lf_' + key, params);
  const esc = value => String(value ?? '').replace(/[&<>"']/g,
    char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
  const data = () => ScreenS06Tables.floorData;
  const roomOf = table => table.type || 'Main Hall';
  const floorOf = table => data().getFloorForRoom(roomOf(table));
  const capacity = table => Number(table.capacity || table.seats || 2);
  const shortTime = time => String(time || '').slice(0, 5);
  const zoneLabel = room => data().getZoneLabel(room);
  const routeActive = () => Router.getCurrentRoute() === '/shop/live-floor';
  const readOnly = () => ['suspended', 'closed'].includes(localStorage.getItem('s01_shop_status'));
  const scope = () => Components.getActiveBranchId() || Router.getAuth().shop_id || 'r1';
  const storeKey = () => 'ezs_live_floor:' + scope();
  const tableList = () => { data().getFloors(); return (MockData.tables || []).filter(table => !table.deleted_at); };
  const reservationList = () => MockData.shopReservations || [];
  const minutes = time => data().timeToMinutes(shortTime(time));
  const now = () => minutes(MockData.getSimulatedTimeStr());
  const today = () => data().getDefaultLiveDate();
  const at = () => MockData.getSimulatedTimeStr();
  const floorLabel = id => { if (id === 'all') return i('all_floors'); const item = data().getFloors().find(f => f.id === id); return item ? `${item.short} · ${I18n.getLang() === 'mm' ? (item.mm || item.en) : item.en}` : id; };
  const partySize = booking => Number(booking?.guests || 0);
  const duration = booking => Number(booking?.duration_minutes || booking?.duration) || 90;

  function settings() {
    try {
      const value = JSON.parse(localStorage.getItem(storeKey()));
      if (value) return value;
    } catch {}
    return { waitlist: [], groups: [], notes: {}, maintenance: {}, cleaning: {} };
  }

  function saveSettings(value) {
    localStorage.setItem(storeKey(), JSON.stringify(value));
  }

  function button(action, label, { id = '', icon = '', pressed, primary = false, disabled = false, compact = false } = {}) {
    return `<button type="button" data-lf-action="${action}" data-lf-id="${esc(id)}"
      class="btn ${primary ? 'btn-primary' : 'btn-secondary'} ${compact ? 'lf-compact' : ''}"
      ${pressed === undefined ? '' : `aria-pressed="${pressed}"`} ${disabled ? 'disabled' : ''}>
      ${icon ? Components.icon(icon, 15) : ''}<span>${esc(label)}</span></button>`;
  }

  function statusLabel(status) {
    return status === 'all' || status === 'maintenance' ? i(status) : t('s06_filter_' + status);
  }

  function statusBadge(status) {
    return `<span class="lf-status lf-status--${status}">${esc(statusLabel(status))}</span>`;
  }

  function snapshot() {
    const config = settings();
    const tables = tableList();
    const reservations = reservationList().filter(booking => booking.date === today());
    const visits = reservations.filter(booking => booking.status === 'checked_in');
    const byName = (name, table) => data().normalizeTableMatch(name, table.name);
    const includesTable = (booking, table) => byName(booking.table, table) ||
      booking.combined_tables?.some(name => byName(name, table));
    const date = today();
    const time = at();
    const rows = tables.map(table => {
      const base = data().computeTableLiveState(table, date, time);
      const occupied = visits.find(booking => includesTable(booking, table));
      // An occupied table stays occupied until service clears it, even after the planned turn.
      const booking = occupied || base.currentBooking;
      const elapsed = occupied ? Math.max(0, now() - minutes(occupied.floor_seated_time || occupied.time)) : 0;
      const overdue = Boolean(occupied && elapsed >= duration(occupied));
      const dueSoon = Boolean(occupied && !overdue && elapsed >= Math.round(duration(occupied) * 0.78));
      const status = table.is_active === false || config.maintenance[table.id] ? 'maintenance'
        : occupied ? 'seated' : base.status === 'reserved' ? 'reserved'
          : config.cleaning[table.id] === true || (config.cleaning[table.id] !== 'ready' && base.status === 'bussing') ? 'bussing' : 'vacant';
      const memberIds = config.groups.find(group => group.includes(table.id)) ||
        occupied?.combined_tables?.map(name => tables.find(candidate => byName(name, candidate))?.id).filter(Boolean) || [table.id];
      const members = memberIds.map(id => tables.find(candidate => candidate.id === id)).filter(Boolean);
      return { table, status, booking, next: base.nextBooking, conflict: base.hasConflict, overdue, dueSoon, elapsed, members,
        room: roomOf(table), floor: floorOf(table), seats: members.reduce((sum, member) => sum + capacity(member), 0),
        special: Boolean(booking?.vip || booking?.dietary?.length || booking?.dietaryNotes || booking?.allergies || booking?.occasion) };
    });
    const activeWaitlist = config.waitlist.filter(entry => entry.date === date && ['waiting', 'notified'].includes(entry.status))
      .sort((a, b) => (a.status === b.status ? a.joinedAt - b.joinedAt : a.status === 'notified' ? -1 : 1));
    const arrivals = reservations.filter(booking => ['confirmed', 'pending'].includes(booking.status))
      .sort((a, b) => minutes(a.time) - minutes(b.time));
    const floors = data().getFloors().map(item => item.id);
    if (floor !== 'all' && !floors.includes(floor)) floor = floors[0] || 'all';
    const queueCount = activeWaitlist.length + arrivals.length;
    return { config, rows, floors, activeWaitlist, arrivals, queueCount, date, time };
  }

  function selectable(row) {
    return row.status === 'vacant' && row.members.every(member => member.is_active !== false);
  }

  function hasAvailability(row, state, booking) {
    if (row.members.some(member => member.is_active === false || state.config.maintenance[member.id])) return false;
    if (!selectable(row) && row.booking?.id !== booking?.id) return false;
    if (row.seats < partySize(booking)) return false;
    const start = booking.status === 'waiting' || booking.status === 'notified' || booking.seatNow
      ? now() : minutes(booking.time);
    const end = start + duration(booking);
    return !reservationList().some(other => {
      if (other.id === booking.id || other.date !== state.date || !['confirmed', 'pending', 'checked_in'].includes(other.status)) return false;
      const names = [other.table, ...(other.combined_tables || [])];
      const sameTable = row.members.some(member => names.some(name => data().normalizeTableMatch(name, member.name)));
      const otherStart = minutes(other.floor_seated_time || other.time);
      return sameTable && (other.status === 'checked_in' || (start < otherStart + duration(other) && otherStart < end));
    });
  }

  function targetEntry(state) {
    return assign?.kind === 'waitlist'
      ? state.activeWaitlist.find(entry => entry.id === assign.id)
      : state.arrivals.find(entry => entry.id === assign?.id);
  }

  function matches(row, state, ignoreStatus = false) {
    const search = filters.search.trim().toLowerCase();
    const haystack = [row.table.name, row.room, zoneLabel(row.room), row.booking?.name, row.next?.name, state.config.notes[row.table.id]].join(' ').toLowerCase();
    return (!search || haystack.includes(search))
      && (!filters.room || row.room === filters.room)
      && row.seats >= filters.seats
      && (ignoreStatus || filters.status === 'all' || row.status === filters.status ||
        (filters.status === 'maintenance' && row.status === 'bussing'))
      && (!filters.alert || (filters.alert === 'alerts' ? row.overdue || row.dueSoon || row.conflict : row.special));
  }

  function visibleRows(state) {
    return state.rows.filter(row => (floor === 'all' || row.floor === floor) && matches(row, state));
  }

  function header(state) {
    const active = state.rows.filter(row => row.table.is_active !== false);
    const occupied = active.filter(row => row.status === 'seated').length;
    const open = active.filter(selectable).length;
    const alerts = active.filter(row => row.overdue || row.conflict).length;
    const summary = `<span class="lf-summary">
      <strong>${i('occupancy', { count: active.length ? Math.round(100 * occupied / active.length) : 0 })}</strong>
      ${button('status', i('open_count', { count: open }), { id: 'vacant', compact: true, pressed: filters.status === 'vacant' })}
      ${button('queue', i('waiting_count', { count: state.activeWaitlist.length }), { compact: true, id: 'waitlist' })}
      ${alerts ? button('alert', i('alerts_count', { count: alerts }), { id: 'alerts', compact: true, icon: 'alertTriangle', pressed: filters.alert === 'alerts' }) : ''}
    </span>`;
    const actions = `<div class="lf-header-actions">
      <div class="lf-switch" role="group" aria-label="${t('s06_aria_view_mode')}">
        ${['plan', 'matrix', 'list'].map(value => button('mode', i(value), { id: value, pressed: mode === value, icon: {plan:'layout', matrix:'grid', list:'list'}[value] })).join('')}
      </div>
      ${button('add-waitlist', i('add_waitlist'), { primary: true, icon: 'plus', disabled: readOnly() })}
    </div>`;
    return Components.pageHeader(t('s06_live_floor_btn'), summary, actions);
  }

  function controls(state) {
    const ids = ['all', ...state.floors];
    const rooms = [...new Set([...data().getRooms().map(room => room.name), ...state.rows.map(row => row.room)])]
      .filter(room => floor === 'all' || data().getFloorForRoom(room) === floor);
    const filterCount = Number(Boolean(filters.room)) + Number(filters.seats > 0) + Number(Boolean(filters.alert));
    return `<div class="lf-controls">
      <div class="lf-switch lf-floor-tabs" role="group" aria-label="${i('all_floors')}">
        ${ids.map(id => button('floor', floorLabel(id), { id, pressed: floor === id })).join('')}
      </div>
      <div class="lf-controls-actions">
        <div class="lf-search">${Components.icon('search', 16)}<input class="form-input" type="search"
          id="s06-lf-search" placeholder="${i('find_table')}" aria-label="${i('find_table')}" value="${esc(filters.search)}"></div>
        <details class="lf-filter">
          <summary class="btn btn-secondary">${Components.icon('filter', 15)} ${i('filters')}${filterCount ? ` (${filterCount})` : ''}</summary>
          <div class="lf-filter-popover">
            <label for="s06-lf-room">${i('room')}</label>
            ${Components.customSelect({ id: 's06-lf-room', value: filters.room || 'all', fullWidth: true,
              options: [{ value: 'all', label: i('all_rooms') }, ...rooms.map(room => ({ value: room, label: zoneLabel(room), htmlLabel: esc(zoneLabel(room)) }))],
              onChange: 'ScreenLiveFloor.setRoom' })}
            <label for="s06-lf-seats">${t('s06_col_capacity')}</label>
            ${Components.customSelect({ id: 's06-lf-seats', value: String(filters.seats), fullWidth: true,
              options: [0, 2, 4, 6, 8].map(value => ({ value: String(value), label: value ? `${value}+` : i('any_size') })),
              onChange: 'ScreenLiveFloor.setSeats' })}
            <div class="lf-action-row">
              ${button('alert', i('alerts'), { id: 'alerts', pressed: filters.alert === 'alerts' })}
              ${button('alert', i('special'), { id: 'special', pressed: filters.alert === 'special' })}
            </div>
            ${button('reset', t('reset'))}
          </div>
        </details>
        ${button('combine', i('combine'), { pressed: Boolean(combine), icon: 'link', disabled: readOnly() })}
        ${Router.getAuth().role === 'shop_owner' ? `<a class="btn btn-secondary lf-icon-link" href="#/shop/tables"
          title="${t('sidebar_tables_floor')}" aria-label="${t('sidebar_tables_floor')}">${Components.icon('settings', 16)}</a>` : ''}
        ${button('queue', `${t('s06_inspector_queue')} (${state.queueCount})`, { icon: 'clock', compact: true })}
      </div>
    </div>`;
  }

  function contextBar(state) {
    const entry = targetEntry(state);
    if (entry) {
      const count = state.rows.filter(row => hasAvailability(row, state, entry)).length;
      return `<div class="lf-context"><span>${i('pick_context', { name: esc(entry.name), count })}</span>${button('cancel-context', t('cancel'))}</div>`;
    }
    if (combine) {
      return `<div class="lf-context"><span>${i('combine_context', { count: combine.length })}</span>
        <div class="lf-action-row">${button('cancel-context', t('cancel'))}
          ${button('confirm-combine', i('merge_selected'), { primary: true, disabled: combine.length < 2 })}</div></div>`;
    }
    return '';
  }

  function statusBar(state, rows) {
    const counted = state.rows.filter(row => (floor === 'all' || row.floor === floor) && matches(row, state, true));
    const planVisible = mode === 'plan' && floor !== 'all';
    return `<div class="lf-canvas-toolbar">
      <div class="lf-switch lf-status-tabs" role="group" aria-label="${t('status')}">
        ${statuses.map(value => button('status', `${statusLabel(value)} ${value === 'all' ? counted.length :
          counted.filter(row => row.status === value || (value === 'maintenance' && row.status === 'bussing')).length}`,
          { id: value, pressed: filters.status === value, compact: true })).join('')}
      </div>
      ${planVisible ? `<div class="lf-switch lf-zoom" role="group" aria-label="${t('s06_floor_zoom')}">
        <button class="btn btn-secondary lf-compact" data-lf-action="zoom" data-lf-id="-25" type="button" aria-label="${t('s06_zoom_out')}">−</button>
        ${button('zoom-reset', zoom + '%', { compact: true })}
        <button class="btn btn-secondary lf-compact" data-lf-action="zoom" data-lf-id="25" type="button" aria-label="${t('s06_zoom_in')}">+</button>
      </div>` : `<small>${i('table_count', { count: rows.length })}</small>`}
    </div>`;
  }

  function tableShape(row) {
    const radius = row.table.shape === 'round' || row.table.shape === 'stool' ? 27 : 7;
    const width = row.table.shape === 'banquet' ? 92 : radius === 27 ? 57 : 76;
    const height = radius === 27 ? 57 : 48;
    const count = Math.min(capacity(row.table), 10);
    const chairs = Array.from({length: count}, (_, index) => {
      if (radius === 27) {
        const angle = (index / count) * Math.PI * 2;
        return `<circle cx="${Math.round(Math.cos(angle) * 33)}" cy="${Math.round(Math.sin(angle) * 33)}" r="4.5"/>`;
      }
      const perSide = Math.ceil(count / 2);
      const x = Math.round((((index % perSide) + 1) / (perSide + 1) - 0.5) * width);
      return `<rect x="${x - 5}" y="${index < perSide ? -30 : 24}" width="10" height="6" rx="2"/>`;
    }).join('');
    return `<g class="lf-chairs">${chairs}</g><rect class="lf-table-surface" x="${-width / 2}" y="${-height / 2}"
      width="${width}" height="${height}" rx="${radius}"/>`;
  }

  function plan(state, rows) {
    const assigned = targetEntry(state);
    const onFloor = state.rows.filter(row => row.floor === floor);
    const published = ShopFloorDesigner.getLiveFloor(data().getShopId(), floor, onFloor.map(row => row.table),
      { rooms:data().getRooms(), floorForRoom:data().getFloorForRoom, roomLabel:zoneLabel, shopId:data().getShopId(),
        legacyLayout:room=>Object.fromEntries(data().getLayout(onFloor.map(row=>row.table),room)) });
    if (published) {
      const coords = new Map();
      onFloor.forEach((row, index) => {
        const saved = published.positions[row.table.id];
        coords.set(row.table.id, saved && Number.isFinite(Number(saved.x)) && Number.isFinite(Number(saved.y))
          ? { x:Number(saved.x), y:Number(saved.y), width:Number(saved.width)||62, height:Number(saved.height)||62, rotation:Number(saved.rotation)||0 }
          : { x:70+(index%10)*100, y:100+Math.floor(index/10)*90, width:62, height:62, rotation:0 });
      });
      const fixtures = published.fixtures.map(f => {
        const x=Number(f.x)||0, y=Number(f.y)||0, width=Math.max(20,Number(f.width)||100), height=Math.max(20,Number(f.height)||50), rotation=Number(f.rotation)||0;
        const label=f.autoLabel&&f.roomId ? zoneLabel(f.roomId) : f.label;
        return `<g class="lf-room" transform="rotate(${rotation} ${x+width/2} ${y+height/2})"><rect x="${x}" y="${y}" width="${width}" height="${height}" rx="${f.type==='room'?10:4}"/><text x="${x+12}" y="${y+20}">${esc(label)}</text></g>`;
      }).join('');
      const groups = [...new Map(onFloor.filter(row => row.members.length > 1).map(row => [row.members[0].id,row.members.map(member => member.id)])).values()];
      const links = groups.flatMap(group => group.slice(1).map(id => [coords.get(group[0]),coords.get(id)])).filter(([a,b]) => a&&b).map(([a,b])=>`<line class="lf-link" x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}"/>`).join('');
      const nodes = rows.filter(row => coords.has(row.table.id)).map(row => {
        const p=coords.get(row.table.id), selected=selectedId===row.table.id||combine?.includes(row.table.id), eligible=assigned&&hasAvailability(row,state,assigned);
        const round=row.table.shape==='round'||row.table.shape==='stool', radius=round?Math.min(p.width,p.height)/2:7;
        return `<g class="lf-plan-table lf-status--${row.status} ${selected?'lf-selected':''} ${eligible?'lf-eligible':''} ${assigned&&!eligible?'lf-muted':''}" transform="translate(${p.x} ${p.y})" data-lf-action="pick" data-lf-id="${esc(row.table.id)}" role="button" tabindex="0" aria-pressed="${Boolean(selected)}" aria-label="${esc(row.table.name)}, ${esc(statusLabel(row.status))}, ${row.seats}"><title>${esc(row.table.name)} · ${esc(statusLabel(row.status))}</title><rect class="lf-table-surface" x="${-p.width/2}" y="${-p.height/2}" width="${p.width}" height="${p.height}" rx="${radius}" transform="rotate(${p.rotation})"/><text y="-2" text-anchor="middle" class="lf-table-code">${esc(row.table.name)}</text><text y="13" text-anchor="middle" class="lf-table-cap">${row.seats} ${t('pax')}</text>${row.overdue||row.conflict||row.dueSoon||row.special?`<circle class="lf-alert-dot${row.dueSoon||row.special?' lf-alert-dot--warning':''}" cx="30" cy="-20" r="5"/>`:''}</g>`;
      }).join('');
      return `<div class="lf-plan-scroll" tabindex="0" aria-label="${i('plan')}"><svg class="lf-blueprint" style="--lf-zoom:${zoom}%" viewBox="0 0 1040 580" role="group" aria-label="${esc(floorLabel(floor))}"><defs><pattern id="s06-lf-grid" width="25" height="25" patternUnits="userSpaceOnUse"><path d="M25 0H0V25" fill="none"/></pattern></defs><rect width="1040" height="580" fill="url(#s06-lf-grid)"/>${fixtures}${links}${nodes}</svg>${rows.length===0?`<p class="lf-empty">${i('no_matching')}</p>`:''}</div>`;
    }
    const mainRoom = onFloor[0]?.room || data().getFloors().find(item => item.id === floor)?.rooms[0] || '';
    const rooms = [...new Set([mainRoom, ...onFloor.map(row => row.room)])];
    const nonMain = rooms.filter(room => room !== mainRoom);
    const coords = new Map();
    const layout = room => data().getLayout(onFloor.map(row => row.table), room);
    const mainRows = Math.max(3, ...[...layout(mainRoom).values()].map(position => position.y + 1));
    const rightHeight = nonMain.reduce((sum, room) => sum + roomHeight(room), 0);
    const height = Math.max(584, 112 + mainRows * 100, rightHeight + 60);
    function roomHeight(room) {
      const cells = [...layout(room).values()];
      return Math.max(148, 48 + (Math.max(0, ...cells.map(cell => cell.y * 2 + Math.floor(cell.x / 3))) + 1) * 88);
    }
    const boxes = rooms.map(room => {
      const main = room === mainRoom;
      const box = main ? { x: 32, y: 34, w: nonMain.length ? 570 : 936, h: height - 68 } :
        { x: 624, y: 34 + nonMain.slice(0, nonMain.indexOf(room)).reduce((sum, item) => sum + roomHeight(item), 0),
          w: 344, h: roomHeight(room) - 12 };
      for (const [id, cell] of layout(room)) {
        const col = main ? cell.x : cell.x % 3;
        const row = main ? cell.y : cell.y * 2 + Math.floor(cell.x / 3);
        coords.set(id, { x: box.x + (col + 0.5) * box.w / (main ? 5 : 3), y: box.y + 79 + row * (main ? 100 : 88) });
      }
      return `<g class="lf-room ${filters.room && filters.room !== room ? 'lf-muted' : ''}">
        <rect x="${box.x}" y="${box.y}" width="${box.w}" height="${box.h}" rx="12"/>
        <text x="${box.x + 17}" y="${box.y + 23}">${esc(zoneLabel(room))}</text>
        ${main ? `<path class="lf-wall" d="M${box.x + 90} ${box.y + 5} h${box.w - 180}"/>
          <path class="lf-door" d="M${box.x + box.w - 74} ${box.y + box.h} h40 m-40 0 v-28 q26 0 40 28"/>` : ''}
      </g>`;
    }).join('');
    const groups = [...new Map(onFloor.filter(row => row.members.length > 1)
      .map(row => [row.members[0].id, row.members.map(member => member.id)])).values()];
    const lines = groups.flatMap(group => group.slice(1).map(id => [coords.get(group[0]), coords.get(id)]))
      .filter(([first, second]) => first && second)
      .map(([first, second]) => `<line class="lf-link" x1="${first.x}" y1="${first.y}" x2="${second.x}" y2="${second.y}"/>`).join('');
    const nodes = rows.filter(row => coords.has(row.table.id)).map(row => {
      const { x, y } = coords.get(row.table.id);
      const selected = selectedId === row.table.id || combine?.includes(row.table.id);
      const eligible = assigned && hasAvailability(row, state, assigned);
      return `<g class="lf-plan-table lf-status--${row.status} ${selected ? 'lf-selected' : ''} ${eligible ? 'lf-eligible' : ''} ${assigned && !eligible ? 'lf-muted' : ''}"
        transform="translate(${x} ${y})" data-lf-action="pick" data-lf-id="${esc(row.table.id)}"
        role="button" tabindex="0" aria-pressed="${Boolean(selected)}" aria-label="${esc(row.table.name)}, ${esc(statusLabel(row.status))}, ${row.seats}">
        <title>${esc(row.table.name)} · ${esc(statusLabel(row.status))}${row.booking ? ' · ' + esc(row.booking.name) : ''}</title>
        ${tableShape(row)}
        <text y="-2" text-anchor="middle" class="lf-table-code">${esc(row.table.name)}</text>
        <text y="13" text-anchor="middle" class="lf-table-cap">${row.seats} ${t('pax')}</text>
        ${row.overdue || row.conflict || row.dueSoon || row.special
          ? `<circle class="lf-alert-dot${row.dueSoon || row.special ? ' lf-alert-dot--warning' : ''}" cx="30" cy="-20" r="5"/>` : ''}
      </g>`;
    }).join('');
    return `<div class="lf-plan-scroll" tabindex="0" aria-label="${i('plan')}">
      <svg class="lf-blueprint" style="--lf-zoom:${zoom}%" viewBox="0 0 1000 ${height}" role="group" aria-label="${esc(floorLabel(floor))}">
        <defs><pattern id="s06-lf-grid" width="25" height="25" patternUnits="userSpaceOnUse">
          <path d="M25 0H0V25" fill="none"/></pattern></defs>
        <rect width="1000" height="${height}" fill="url(#s06-lf-grid)"/>
        ${boxes}${lines}${nodes}
      </svg>
      ${rows.length === 0 ? `<p class="lf-empty">${i('no_matching')}</p>` : ''}
    </div>
    ${(lines || rows.some(row => row.overdue || row.conflict || row.dueSoon || row.special)) ? `<div class="lf-plan-legend">
      ${lines ? `<span>${Components.icon('link', 14)} ${i('linked')}</span>` : ''}
      ${rows.some(row => row.overdue || row.conflict || row.dueSoon || row.special) ? `<span>${Components.icon('alertTriangle', 14)} ${i('alerts')}</span>` : ''}
    </div>` : ''}`;
  }

  function matrix(state, rows) {
    const floors = floor === 'all' ? state.floors : [floor];
    return `<div class="lf-matrix">${floors.map(id => {
      const floorRows = rows.filter(row => row.floor === id);
      const rooms = [...new Set(floorRows.map(row => row.room))];
      return `<section><header class="lf-matrix-header"><div><h3>${esc(floorLabel(id))}</h3>
          <small>${i('open_count', { count: floorRows.filter(selectable).length })} · ${i('seated_count', { count: floorRows.filter(row => row.status === 'seated').length })}</small></div>
        ${button('open-plan', i('open_plan'), { id, compact: true, icon: 'layout' })}</header>
        ${rooms.length ? rooms.map(room => `<div class="lf-matrix-room">
          <h4>${esc(zoneLabel(room))}</h4><div class="lf-matrix-grid">
          ${floorRows.filter(row => row.room === room).map(row => `<button type="button"
            class="lf-tile lf-status--${row.status} ${targetEntry(state) && hasAvailability(row, state, targetEntry(state)) ? 'lf-eligible' : ''}"
            aria-pressed="${selectedId === row.table.id || Boolean(combine?.includes(row.table.id))}"
            data-lf-action="pick" data-lf-id="${esc(row.table.id)}">
            <strong>${esc(row.table.name)}</strong><small>${row.seats} ${t('pax')} · ${esc(statusLabel(row.status))}</small>
          </button>`).join('')}</div></div>`).join('') : `<p class="lf-empty">${i('no_matching')}</p>`}
        </section>`;
    }).join('')}</div>`;
  }

  function list(state, rows) {
    const descriptors = [['name', 's06_col_table'], ['room', 's06_aria_dining_zones'], ['seats', 's06_col_capacity'],
      ['status', 'status'], ['guest', 'guest'], ['turn', 'lf_turn'], ['alerts', 'lf_alerts']];
    const value = (row, key) => ({ name: row.table.name, room: row.room, seats: row.seats, status: row.status,
      guest: row.booking?.name || '', turn: row.elapsed, alerts: Number(row.overdue || row.conflict || row.dueSoon || row.special) })[key];
    const sorted = [...rows].sort((a, b) => {
      const left = value(a, sort.key);
      const right = value(b, sort.key);
      return sort.direction * (typeof left === 'number' ? left - right : left.localeCompare(right, undefined, { numeric: true }));
    });
    if (!sorted.length) return `<p class="lf-empty">${i('no_matching')}</p>`;
    const target = targetEntry(state);
    return `<div class="lf-list-scroll"><table class="lf-list">
      <thead><tr>${descriptors.map(([key, label]) => `<th scope="col"${sort.key === key ? ` aria-sort="${sort.direction === 1 ? 'ascending' : 'descending'}"` : ''}>
        ${button('sort', t(label), { id: key, compact: true })}</th>`).join('')}<th scope="col">${t('s06_col_actions')}</th></tr></thead>
      <tbody>${sorted.map(row => `<tr class="${selectedId === row.table.id || combine?.includes(row.table.id) || (target && hasAvailability(row, state, target)) ? 'lf-selected-row' : ''}">
        <th scope="row">${button('pick', row.table.name, { id: row.table.id, compact: true })}</th>
        <td>${esc(zoneLabel(row.room))}</td><td>${row.seats}</td><td>${statusBadge(row.status)}</td>
        <td>${esc(row.booking?.name || row.next?.name || '—')}</td>
        <td>${row.status === 'seated' ? i('minutes', { count: row.elapsed }) : '—'}</td>
        <td>${row.overdue || row.conflict || row.dueSoon ? Components.icon('alertTriangle', 15) : row.special ? Components.icon('star', 15) : '—'}</td>
        <td>${row.status === 'seated' && !assign && !combine ? button('clear', i('clear_short'), { id: row.table.id, compact: true, disabled: readOnly() })
          : row.status === 'reserved' && row.booking && !assign && !combine ? button('check-in', i('check_in'), { id: row.booking.id, compact: true, disabled: readOnly() })
            : button('pick', i('view_table'), { id: row.table.id, compact: true })}</td></tr>`).join('')}</tbody>
    </table></div>`;
  }

  function queue(state) {
    const waitlist = queueTab === 'waitlist';
    const entries = waitlist ? state.activeWaitlist : state.arrivals;
    return `<div class="lf-queue">
      <div class="lf-queue-bar"><div class="lf-switch" role="group" aria-label="${t('s06_inspector_queue')}">
        ${button('queue-tab', `${t('waitlist')} (${state.activeWaitlist.length})`, { id: 'waitlist', pressed: waitlist, compact: true })}
        ${button('queue-tab', `${i('arrivals')} (${state.arrivals.length})`, { id: 'arrivals', pressed: !waitlist, compact: true })}
      </div>${waitlist ? button('add-waitlist', i('add'), { icon: 'plus', compact: true, disabled: readOnly() }) : ''}</div>
      ${!waitlist && entries.some(entry => !state.rows.some(row => data().normalizeTableMatch(entry.table, row.table.name)))
        ? `<p class="lf-unassigned-count">${i('unassigned_count', { count: entries.filter(entry =>
          !state.rows.some(row => data().normalizeTableMatch(entry.table, row.table.name))).length })}</p>` : ''}
      ${entries.length ? `<ul class="lf-queue-list">${entries.map(entry => {
        const row = state.rows.find(item => data().normalizeTableMatch(entry.table, item.table.name));
        const assigned = assign?.id === entry.id;
        const candidates = state.rows.filter(item => (!entry.room || entry.room === item.room) && hasAvailability(item, state, entry))
          .sort((a, b) => a.seats - b.seats || a.table.name.localeCompare(b.table.name, undefined, {numeric:true}));
        const best = candidates[0];
        const waited = Math.max(0, Math.floor((Date.now() - (entry.joinedAt || Date.now())) / 60000));
        const time = waitlist ? i('minutes', { count: waited }) : shortTime(entry.time);
        return `<li>
          <div class="lf-queue-entry"><div><strong>${esc(entry.name || t('guest'))}</strong>
            <small>${partySize(entry)} ${t('pax')} · ${esc(time)}${entry.room ? ' · ' + esc(zoneLabel(entry.room)) : ''}</small>
            ${waitlist && entry.quoted ? `<small>${i('quoted_wait')}: ${i('minutes', { count: entry.quoted })}</small>` : ''}</div>
            ${row ? button('reveal', row.table.name, { id: row.table.id, compact: true })
              : `<span class="lf-status lf-status--reserved">${waitlist ? i(entry.status) : i('unassigned')}</span>`}</div>
          ${entry.notes && waitlist ? `<p>${esc(entry.notes)}</p>` : ''}
          <div class="lf-action-row">
            ${waitlist && entry.status === 'waiting' ? button('notify', i('notify'), { id: entry.id, compact: true, disabled: readOnly() }) : ''}
            ${row && !waitlist ? button('check-in', i('check_in'), { id: entry.id, primary: true, compact: true, disabled: readOnly() }) : ''}
            ${best && !row ? button('best-fit', i('best_fit', { table: best.table.name }), { id: entry.id, compact: true, primary: true, disabled: readOnly() }) : ''}
            ${button('assign', assigned ? t('cancel') : i('pick_on_floor'), { id: entry.id, compact: true, pressed: assigned, disabled: readOnly() })}
            ${!waitlist ? button('booking', i('booking'), { id: entry.id, compact: true }) : ''}
            ${waitlist && waitlistView ? button('remove-waitlist', t('cancel'), { id: entry.id, compact: true, disabled: readOnly() }) : ''}
          </div></li>`;
      }).join('')}</ul>` : `<p class="lf-empty">${waitlist ? t('no_waitlist') : t('s06_queue_empty')}</p>`}
      <div class="lf-panel-footer">${waitlist ? button('manage-waitlist', waitlistView ? i('back_queue') : i('manage_waitlist'), { compact: true })
        : `<a class="btn btn-secondary lf-compact" href="#/shop/ledger">${t('sidebar_booking_ledger')}</a>`}</div>
    </div>`;
  }

  function tablePanel(state) {
    const row = state.rows.find(item => item.table.id === selectedId);
    if (!row) return `<p class="lf-empty">${t('s06_inspector_prompt')}</p>`;
    const table = row.table;
    const booking = row.booking;
    const guest = booking || row.next;
    const disabled = readOnly();
    const note = state.config.notes[table.id] || '';
    const linked = row.members.length > 1;
    const checkedIn = row.status === 'seated';
    const partners = partnerOpen ? state.rows.filter(item => item.table.id !== table.id && item.floor === row.floor &&
      item.members.length === 1 && selectable(item)) : [];
    const waiting = state.activeWaitlist.filter(entry => hasAvailability(row, state, entry) && (!entry.room || entry.room === row.room));
    let primary = '';
    if (checkedIn) primary = button('clear', i('clear'), { id: table.id, primary: true, disabled });
    else if (row.status === 'reserved' && booking) primary = button('check-in', i('check_in'), { id: booking.id, primary: true, disabled });
    else if (row.status === 'bussing' || (row.status === 'maintenance' && table.is_active !== false)) {
      primary = button('ready', i('mark_ready'), { id: table.id, primary: true, disabled });
    } else if (row.status === 'vacant') {
      primary = `<form class="lf-quick-seat" id="s06-lf-walkin" data-table-id="${esc(table.id)}">
        <label for="s06-lf-party">${i('party_size')}</label>
        <div class="lf-action-row"><input id="s06-lf-party" class="form-input" name="party" type="number" min="1"
          max="${row.seats}" value="${Math.min(2, row.seats)}" required ${disabled ? 'disabled' : ''}>
          <button class="btn btn-primary" type="submit" ${disabled ? 'disabled' : ''}>${t('s06_seat_walkin')}</button></div>
      </form>`;
    }
    return `<div class="lf-table-panel">
      <div class="lf-table-status"><span>${t('status')}</span>${statusBadge(row.status)}</div>
      ${checkedIn ? `<section class="lf-turn ${row.overdue ? 'lf-turn--overdue' : row.dueSoon ? 'lf-turn--due' : ''}">
        <div><strong>${i('dining_timer')}</strong><span>${i('minutes', { count: row.elapsed })}${row.overdue ? ' · ' + i('overdue') : row.dueSoon ? ' · ' + i('due_soon') : ''}</span></div>
        <progress max="${duration(booking)}" value="${row.elapsed}"></progress></section>` : ''}
      ${row.conflict || row.special ? `<p class="lf-context">${Components.icon('alertTriangle', 16)}
        ${row.conflict ? i('conflict') : esc([booking.vip ? 'VIP' : '', booking.allergies, booking.dietaryNotes, booking.occasion, ...(Array.isArray(booking.dietary) ? booking.dietary : [])].filter(Boolean).join(' · '))}</p>` : ''}
      ${guest ? `<div class="lf-guest">
        <div><small>${booking ? t('guest') : i('next_booking')}</small><strong>${esc(guest.name)}</strong>
          <small>${esc(shortTime(guest.time))} · ${partySize(guest)} ${t('pax')}</small></div>
        ${button('booking', i('booking'), { id: guest.id, compact: true })}</div>
        ${guest.notes ? `<p class="lf-note-text">${esc(guest.notes)}</p>` : ''}` : ''}
      ${note && !noteOpen ? `<p class="lf-note-text">${esc(note)}</p>` : ''}
      ${mode !== 'plan' || floor !== row.floor ? button('reveal', i('open_plan'), { id: table.id, compact: true, icon: 'layout' }) : ''}
      ${primary}
      ${waiting.length ? `<section class="lf-matching"><h4>${i('matching_waitlist')}</h4>
        ${waiting.map(entry => `<div><span>${esc(entry.name)} · ${partySize(entry)} ${t('pax')}</span>
          ${button('seat-waiting', i('seat'), { id: entry.id, compact: true, disabled })}</div>`).join('')}</section>` : ''}
      <div class="lf-action-row lf-secondary-actions">
        ${row.status === 'vacant' ? button('full-booking', t('s06_new_booking'), { id: table.id, compact: true, disabled }) : ''}
        ${button('note', i('table_note'), { compact: true, icon: 'edit', pressed: noteOpen, disabled })}
        ${row.status === 'vacant' || row.status === 'bussing' ? button('maintenance', i('maintenance'), { id: table.id, compact: true, disabled }) : ''}
        ${linked ? button('split', i('split'), { id: table.id, compact: true, disabled })
          : (row.status === 'vacant' || checkedIn) ? button('combine-from', i('combine'), { id: table.id, compact: true, pressed: partnerOpen, disabled }) : ''}
      </div>
      ${partnerOpen ? `<section class="lf-matching"><h4>${i('select_partner')}</h4>
        ${partners.length ? `<div class="lf-action-row">${partners.map(partner =>
          button('merge-with', partner.table.name, { id: partner.table.id, compact: true, disabled })).join('')}</div>`
          : `<p>${i('no_matching')}</p>`}</section>` : ''}
      ${noteOpen ? `<form class="lf-note-form" id="s06-lf-note">
        <label for="s06-lf-note-text">${i('table_note')}</label>
        <textarea id="s06-lf-note-text" class="form-input" name="note" rows="3" maxlength="500">${esc(note)}</textarea>
        <button class="btn btn-primary" type="submit">${t('save')}</button></form>` : ''}
    </div>`;
  }

  function body(state) {
    const rows = visibleRows(state);
    const crossFloor = floor !== 'all' && (filters.search || filters.room || filters.seats || filters.alert || filters.status !== 'all')
      ? state.floors.filter(id => id !== floor && state.rows.some(row => row.floor === id && matches(row, state))) : [];
    return `
      <div class="lf-heading">${header(state)}</div>
      ${controls(state)}
      ${readOnly() ? `<p class="lf-context" role="alert">${Components.icon('lock', 16)} ${t('s06_toast_ops_locked_desc')}</p>` : ''}
      ${contextBar(state)}
      <section class="lf-canvas card">
        ${statusBar(state, rows)}
        ${crossFloor.length ? `<div class="lf-cross-floor">${i('other_floors')}${crossFloor.map(id => button('floor', floorLabel(id), { id, compact: true })).join('')}</div>` : ''}
        ${mode === 'list' ? list(state, rows) : mode === 'matrix' || floor === 'all' ? matrix(state, rows) : plan(state, rows)}
      </section>`;
  }

  function renderDrawer(state) {
    const selected = drawerPanel === 'table' ? state.rows.find(row => row.table.id === selectedId) : null;
    const title = selected
      ? `${t('s06_inspector_table')} ${selected.members.map(table => table.name).join(' + ')}`
      : `${t('s06_inspector_queue')} (${state.queueCount})`;
    const subtitle = selected
      ? `${floorLabel(selected.floor)} · ${zoneLabel(selected.room)} · ${selected.seats} ${t('seats')}`
      : '';
    return `<header class="lf-drawer-header">
        <div><h2 id="s06-lf-drawer-title">${esc(title)}</h2>${subtitle ? `<small>${esc(subtitle)}</small>` : ''}</div>
        <button type="button" class="btn btn-ghost lf-drawer-close" data-lf-action="close-drawer" aria-label="${t('close')}">
          ${Components.icon('x', 20)}</button>
      </header>
      <div class="lf-drawer-body">${selected ? tablePanel(state) : queue(state)}</div>`;
  }

  function closeDrawer() {
    const trigger = drawerTrigger;
    drawerPanel = '';
    drawerTrigger = null;
    update();
    if (!trigger) return;
    const root = document.getElementById('s06-live-floor');
    [...(root?.querySelectorAll('[data-lf-action]') || [])]
      .find(element => element.dataset.lfAction === trigger.action && (element.dataset.lfId || '') === trigger.id)
      ?.focus({ preventScroll: true });
  }

  function resetDrawerState() {
    drawerPanel = '';
    drawerTrigger = null;
    assign = null;
    combine = null;
    noteOpen = false;
    partnerOpen = false;
  }

  function render() {
    const branch = scope();
    if (branch !== renderedBranch) {
      resetDrawerState();
      renderedBranch = branch;
    }
    if (typeof StateDock !== 'undefined') StateDock.clearStates();
    App.renderAdminPage('shop', t('s06_live_floor_btn'), `<div id="s06-live-floor">
      <div class="lf-workspace"></div>
      <dialog class="lf-drawer" aria-labelledby="s06-lf-drawer-title"></dialog>
    </div>`);
    const root = document.getElementById('s06-live-floor');
    root.addEventListener('click', event => {
      const trigger = event.target.closest('[data-lf-action]');
      if (trigger && root.contains(trigger)) act(trigger.dataset.lfAction, trigger.dataset.lfId);
    });
    root.addEventListener('keydown', event => {
      const table = event.target.closest('g[data-lf-action="pick"]');
      if (table && (event.key === 'Enter' || event.key === ' ')) {
        event.preventDefault();
        act('pick', table.dataset.lfId);
      }
    });
    root.addEventListener('input', event => {
      if (event.target.id === 's06-lf-search') {
        filters.search = event.target.value;
        update();
      }
    });
    root.addEventListener('submit', onSubmit);
    const dialog = root.querySelector('.lf-drawer');
    dialog.addEventListener('cancel', event => { event.preventDefault(); closeDrawer(); });
    dialog.addEventListener('click', event => {
      // The second click on a table can land on the newly opened backdrop.
      if (event.target === dialog && event.detail === 1) closeDrawer();
    });
    update();
  }

  function update() {
    const root = document.getElementById('s06-live-floor');
    if (!root) return;
    const focused = document.activeElement;
    const searchSelection = focused?.id === 's06-lf-search' ? [focused.selectionStart, focused.selectionEnd] : null;
    const child = root.contains(focused);
    const scroll = [...root.querySelectorAll('.lf-plan-scroll, .lf-drawer-body')]
      .map(element => ({ className: element.className, top: element.scrollTop, left: element.scrollLeft }));
    const reopenFilters = root.querySelector('.lf-filter')?.open;
    const noteDraft = root.querySelector('#s06-lf-note-text')?.value;
    const currentParty = root.querySelector('#s06-lf-party');
    const partyDraft = currentParty?.form?.dataset.tableId === selectedId ? currentParty.value : undefined;
    const state = snapshot();
    lastClockMinute = state.date + state.time;
    if (!queueTab) queueTab = state.activeWaitlist.length || !state.arrivals.length ? 'waitlist' : 'arrivals';
    if (!selectedId) selectedId = state.rows[0]?.table.id || '';
    root.querySelector('.lf-workspace').innerHTML = body(state);
    const dialog = root.querySelector('.lf-drawer');
    if (drawerPanel) {
      dialog.innerHTML = renderDrawer(state);
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
      dialog.replaceChildren();
    }
    const noteField = root.querySelector('#s06-lf-note-text');
    const partyField = root.querySelector('#s06-lf-party');
    if (noteField && noteDraft !== undefined) noteField.value = noteDraft;
    if (partyField && partyDraft !== undefined) partyField.value = partyDraft;
    if (reopenFilters && root.querySelector('.lf-filter')) root.querySelector('.lf-filter').open = true;
    for (const saved of scroll) {
      root.getElementsByClassName(saved.className)[0]?.scrollTo(saved.left, saved.top);
    }
    if (child && focused.id === 's06-lf-search') {
      const search = root.querySelector('#s06-lf-search');
      search.focus({ preventScroll: true });
      if (searchSelection) search.setSelectionRange(...searchSelection);
    } else if (child && focused.id) {
      document.getElementById(focused.id)?.focus({ preventScroll: true });
    } else if (child && focused.dataset.lfAction) {
      const buttons = [...(dialog?.open ? dialog : root).querySelectorAll('[data-lf-action]')];
      buttons.find(button => button.dataset.lfAction === focused.dataset.lfAction && button.dataset.lfId === focused.dataset.lfId)
        ?.focus({ preventScroll: true });
    }
  }

  function say(message) {
    window.showToast('info', t('s06_live_floor_btn'), message);
  }

  function sync(booking, newBooking = false) {
    MockData.saveReservations();
    window.dispatchEvent(new CustomEvent(newBooking ? 'ez-booking-received' : 'ez-booking-updated', { detail: { booking } }));
  }

  function identifyBooking(state, id) {
    return state.arrivals.find(booking => booking.id === id);
  }

  function place(state, row, entry, kind, seatNow = false) {
    if (readOnly() || !row || !entry || !hasAvailability(row, state, seatNow ? { ...entry, seatNow } : entry)) {
      say(i('unavailable'));
      return;
    }
    const memberNames = row.members.map(member => member.name);
    if (kind === 'waitlist') {
      const visit = {
        id: 'WLK-' + Date.now().toString(36).toUpperCase(),
        shopId: row.table.shop_id || scope(), name: entry.name, phone: entry.phone || '',
        date: state.date, time: state.time, guests: partySize(entry), table: row.table.name,
        status: 'checked_in', source: 'walk_in', notes: entry.notes || '',
        floor_seated_time: state.time, seated_at: new Date().toISOString()
      };
      if (memberNames.length > 1) visit.combined_tables = memberNames;
      if (state.config.waitlist.some(item => item.id === entry.id)) {
        state.config.waitlist = state.config.waitlist.map(item => item.id === entry.id ? { ...item, status: 'seated' } : item);
        saveSettings(state.config);
      }
      reservationList().unshift(visit);
      assign = null;
      sync(visit, true);
      return;
    }
    entry.table = row.table.name;
    if (memberNames.length > 1) entry.combined_tables = memberNames;
    else delete entry.combined_tables;
    if (seatNow) {
      entry.status = 'checked_in';
      entry.floor_seated_time = state.time;
      entry.seated_at = new Date().toISOString();
    }
    assign = null;
    sync(entry);
  }

  function merge(state) {
    const rows = combine.map(id => state.rows.find(row => row.table.id === id)).filter(Boolean);
    const first = rows[0];
    const occupied = rows.filter(row => row.status === 'seated');
    if (rows.length < 2 || occupied.length > 1 ||
        rows.some(row => row.floor !== first.floor || row.members.length > 1 || !['vacant', 'seated'].includes(row.status))) {
      say(i('merge_invalid'));
      return;
    }
    const seating = occupied[0]?.booking;
    if (seating && rows.some(row => row.status === 'vacant' && !hasAvailability(row, state, { ...seating, guests: 0, seatNow: true }))) {
      say(i('unavailable'));
      return;
    }
    const ids = [occupied[0] || first, ...rows.filter(row => row !== (occupied[0] || first))].map(row => row.table.id);
    state.config.groups.push(ids);
    saveSettings(state.config);
    combine = null;
    if (seating) {
      seating.combined_tables = rows.map(row => row.table.name);
      sync(seating);
    } else update();
  }

  function openAddWaitlist(state) {
    if (readOnly()) return;
    const returnToQueue = drawerPanel === 'queue';
    drawerPanel = '';
    update();
    const id = 's06-lf-add-waitlist';
    const rooms = [...new Set(state.rows.map(row => row.room))];
    Components.modal({
      id, title: i('add_waitlist'), size: 'sm', showFooter: false,
      bodyHtml: `<form class="lf-waitlist-form">
        <label>${t('guest')}<input class="form-input" name="name" required maxlength="100" autocomplete="off"></label>
        <label>${i('party_size')}<input class="form-input" name="guests" type="number" min="1" max="99" value="2" required></label>
        <label>${t('phone')}<input class="form-input" name="phone" type="tel" maxlength="35"></label>
        <label for="s06-lf-wait-room">${i('room')}</label>
        ${Components.customSelect({ id: 's06-lf-wait-room', name: 'room', value: 'all', fullWidth: true,
          options: [{ value: 'all', label: i('all_rooms') }, ...rooms.map(room => ({ value: room, label: zoneLabel(room), htmlLabel: esc(zoneLabel(room)) }))] })}
        <label for="s06-lf-quoted-wait">${i('quoted_wait')}</label>
        ${Components.customSelect({ id: 's06-lf-quoted-wait', name: 'quoted', value: '20', fullWidth: true,
          options: [5, 10, 15, 20, 30, 45, 60].map(value => ({ value: String(value), label: i('minutes', { count: value }) })) })}
        <label>${t('notes')}<textarea class="form-input" name="notes" rows="2" maxlength="500"></textarea></label>
        <div class="lf-action-row"><button class="btn btn-primary" type="submit">${i('add_waitlist')}</button></div></form>`
    });
    const modal = document.getElementById(id);
    const form = modal.querySelector('form');
    modal.setAttribute('aria-label', i('add_waitlist'));
    form.elements.name.focus();
    form.addEventListener('submit', event => {
      event.preventDefault();
      if (readOnly()) return;
      const values = Object.fromEntries(new FormData(form));
      if (!values.name.trim()) {
        form.elements.name.value = '';
        form.elements.name.reportValidity();
        return;
      }
      const config = settings();
      config.waitlist.push({ ...values, id: 'wait-' + Date.now(), name: values.name.trim(), guests: Number(values.guests),
        room: values.room === 'all' ? '' : values.room, date: today(), joinedAt: Date.now(), status: 'waiting' });
      saveSettings(config);
      modal.querySelector('.modal__close').click();
      queueTab = 'waitlist';
      if (returnToQueue) drawerPanel = 'queue';
      update();
    });
  }

  function onSubmit(event) {
    const form = event.target;
    if (!['s06-lf-note', 's06-lf-walkin'].includes(form.id)) return;
    event.preventDefault();
    if (readOnly()) return;
    const state = snapshot();
    const row = state.rows.find(item => item.table.id === selectedId);
    if (!row) return;
    if (form.id === 's06-lf-note') {
      state.config.notes[row.table.id] = form.elements.note.value.trim();
      saveSettings(state.config);
      noteOpen = false;
      update();
    } else {
      place(state, row, { id: '', status: 'waiting', guests: Number(form.elements.party.value),
        name: i('walk_in_guest'), time: state.time }, 'waitlist', true);
    }
  }

  function switchFloor(id) {
    if (floor !== id) filters.room = '';
    floor = id;
  }

  function selectTable(row, reveal = false) {
    if (!row) return;
    if (reveal) {
      switchFloor(row.floor);
      clearFilters();
      mode = 'plan';
    }
    if (selectedId !== row.table.id) { noteOpen = false; partnerOpen = false; }
    selectedId = row.table.id;
    drawerPanel = reveal ? '' : 'table';
  }

  function clearFilters() {
    Object.assign(filters, { search: '', room: '', seats: 0, alert: '', status: 'all' });
  }

  function act(action, id) {
    const state = snapshot();
    const row = state.rows.find(item => item.table.id === id);
    const selected = state.rows.find(item => item.table.id === selectedId);
    const fromQueue = queueTab === 'waitlist' ? 'waitlist' : 'arrival';
    const queueEntry = fromQueue === 'waitlist' ? state.activeWaitlist.find(entry => entry.id === id) : identifyBooking(state, id);
    const locked = readOnly();
    switch (action) {
      case 'mode': mode = id; break;
      case 'floor': switchFloor(id); break;
      case 'open-plan': switchFloor(id); mode = 'plan'; break;
      case 'status':
        filters.status = id === filters.status ? 'all' : id;
        filters.alert = '';
        break;
      case 'alert':
        filters.alert = id === filters.alert ? '' : id;
        filters.status = 'all';
        break;
      case 'reset': clearFilters(); break;
      case 'zoom': zoom = Math.max(75, Math.min(200, zoom + Number(id))); break;
      case 'zoom-reset': zoom = 100; break;
      case 'sort': sort = { key: id, direction: sort.key === id ? -sort.direction : 1 }; break;
      case 'queue':
        drawerTrigger = { action, id };
        drawerPanel = 'queue';
        if (id) queueTab = id;
        break;
      case 'queue-tab': queueTab = id; waitlistView = false; break;
      case 'manage-waitlist': waitlistView = !waitlistView; break;
      case 'close-drawer': closeDrawer(); return;
      case 'reveal': selectTable(row, true); break;
      case 'pick': {
        if (!row) return;
        if (assign) {
          if (locked) return;
          const entry = targetEntry(state);
          if (!entry) { assign = null; break; }
          if (!hasAvailability(row, state, entry)) { say(i('unavailable')); return; }
          const kind = assign.kind;
          selectTable(row);
          place(state, row, entry, kind);
          return;
        }
        if (combine) {
          if (locked) return;
          if (combine.includes(id)) combine = combine.filter(member => member !== id);
          else {
            const first = state.rows.find(item => item.table.id === combine[0]);
            if (row.members.length > 1 || (first && first.floor !== row.floor) ||
                (row.status !== 'vacant' && (first || row.status !== 'seated'))) {
              say(i('merge_invalid'));
              return;
            }
            combine.push(id);
          }
        } else {
          drawerTrigger = { action, id };
          selectTable(row);
        }
        break;
      }
      case 'combine-from':
        if (locked) return;
        partnerOpen = !partnerOpen;
        noteOpen = false;
        break;
      case 'merge-with':
        if (locked || !selected || !row) return;
        combine = [selected.table.id, row.table.id];
        partnerOpen = false;
        merge(state);
        return;
      case 'combine':
        if (locked) return;
        assign = null;
        combine = combine ? null : [];
        drawerPanel = '';
        clearFilters();
        break;
      case 'cancel-context': assign = null; combine = null; break;
      case 'confirm-combine':
        if (!locked && combine) merge(state);
        return;
      case 'assign':
        if (locked || !queueEntry) return;
        assign = assign?.id === id ? null : { kind: fromQueue, id };
        combine = null;
        drawerPanel = '';
        clearFilters();
        if (assign) {
          const best = state.rows.find(item => item.floor === floor && hasAvailability(item, state, queueEntry))
            || state.rows.find(item => hasAvailability(item, state, queueEntry));
          if (best) switchFloor(best.floor);
        }
        break;
      case 'best-fit': {
        if (locked || !queueEntry) return;
        const best = state.rows.filter(item => (!queueEntry.room || queueEntry.room === item.room) && hasAvailability(item, state, queueEntry))
          .sort((a, b) => a.seats - b.seats || a.table.name.localeCompare(b.table.name, undefined, { numeric: true }))[0];
        if (!best) return;
        selectTable(best, true);
        place(state, best, queueEntry, fromQueue);
        return;
      }
      case 'seat-waiting':
        place(state, selected, state.activeWaitlist.find(entry => entry.id === id), 'waitlist', true);
        return;
      case 'check-in': {
        const booking = identifyBooking(state, id);
        const assigned = state.rows.find(item => data().normalizeTableMatch(booking?.table, item.table.name));
        if (!booking || !assigned || locked) return;
        selectTable(assigned);
        place(state, assigned, booking, 'arrival', true);
        return;
      }
      case 'clear':
        if (locked || row?.status !== 'seated') return;
        row.booking.status = 'completed';
        row.members.forEach(member => { state.config.cleaning[member.id] = true; });
        saveSettings(state.config);
        sync(row.booking);
        return;
      case 'ready':
      case 'maintenance':
        if (locked || !row || row.table.is_active === false || row.status === 'seated' || row.status === 'reserved') return;
        row.members.forEach(member => {
          if (action === 'maintenance') state.config.maintenance[member.id] = true;
          else delete state.config.maintenance[member.id];
          state.config.cleaning[member.id] = action === 'ready' ? 'ready' : false;
        });
        saveSettings(state.config);
        break;
      case 'split':
        if (locked || !row || row.members.length < 2) return;
        state.config.groups = state.config.groups.filter(group => !group.includes(id));
        saveSettings(state.config);
        if (row.booking?.combined_tables) {
          delete row.booking.combined_tables;
          sync(row.booking);
          return;
        }
        break;
      case 'notify':
      case 'remove-waitlist': {
        if (locked) return;
        const entry = state.config.waitlist.find(item => item.id === id);
        if (!entry) return;
        entry.status = action === 'notify' ? 'notified' : 'cancelled';
        saveSettings(state.config);
        if (assign?.id === id && action !== 'notify') assign = null;
        break;
      }
      case 'note': if (!locked) { noteOpen = !noteOpen; partnerOpen = false; } break;
      case 'full-booking':
        if (locked || !row || row.status !== 'vacant') return;
        drawerPanel = '';
        update();
        ScreenS09B.open(update, { preserveSimulation: true, floorTable: row.table.name, floorDate: state.date });
        return;
      case 'booking': {
        const booking = reservationList().find(entry => entry.id === id);
        if (!booking) return;
        drawerPanel = '';
        update();
        ScreenS09A.open(booking.id, update);
        return;
      }
      case 'add-waitlist': openAddWaitlist(state); return;
      default: return;
    }
    update();
  }

  window.addEventListener('hashchange', () => {
    if (window.location.hash.split('?')[0] !== '#/shop/live-floor') resetDrawerState();
  });

  document.addEventListener('keydown', event => {
    if (!routeActive() || event.defaultPrevented || document.querySelector('dialog[open], .modal-backdrop')) return;
    const filter = document.querySelector('#s06-live-floor .lf-filter[open]');
    if (event.key === 'Escape' && (assign || combine || filter)) {
      if (filter) filter.open = false;
      else { assign = null; combine = null; update(); }
    } else if (event.key === '/' && !event.target.closest?.('input, textarea, [contenteditable="true"]')) {
      event.preventDefault();
      document.getElementById('s06-lf-search')?.focus();
    }
  });

  document.addEventListener('click', event => {
    const filter = document.querySelector('#s06-live-floor .lf-filter[open]');
    if (filter && event.target.isConnected && !filter.contains(event.target)) filter.open = false;
  });

  window.addEventListener('ez-time-tick', () => {
    const root = document.getElementById('s06-live-floor');
    if (!root || lastClockMinute === today() + at() || document.querySelector('.modal-backdrop')) return;
    const active = document.activeElement;
    if (root.contains(active) && active.matches('input, textarea, .custom-select-trigger')) return;
    update();
  });
  for (const event of ['ez-booking-received', 'ez-booking-updated', 'ez-clock-changed']) {
    window.addEventListener(event, () => { if (routeActive()) update(); });
  }

  return {
    render,
    setRoom(value) { filters.room = value === 'all' ? '' : value; update(); },
    setSeats(value) { filters.seats = Number(value) || 0; update(); }
  };
})();

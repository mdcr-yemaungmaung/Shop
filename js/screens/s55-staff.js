/* ============================================================
   EzBookNow Screen S-55 — Staff Profile Management Master Data
   Basic Design: docs/01_bd/EzBookNow_画面設計書.md §3.28 【Pkg1の後・凍結】
   Function: C-61 (Staff Directory / Profiles)
   Notes:
     - Renumbered from legacy S-08 to S-55 in Basic Design v2.0.
     - General restaurant bookings do not feature individual staff nomination.
     - Per Basic Design v1.8, the salon-style 'accepts_booking' toggle is removed.
     - Login credentials & access permissions are delegated to S-04 (Staff Accounts).
     - Table and seating layout are delegated to S-06 / S-21 (Table Management).
   Role: shop_owner
   Language: English & Myanmar (No Japanese in UI)
   ============================================================ */

const ScreenS55 = (() => {
  let staffSortMode = 'default';

  function setStaffSort(mode) {
    staffSortMode = mode;
    render();
  }

  function render() {
    const auth = (typeof Router !== 'undefined' && typeof Router.getAuth === 'function') ? Router.getAuth() : { role: 'shop_owner' };
    const isOwner = auth.role === 'shop_owner';
    const staffList = (typeof MockData !== 'undefined' && MockData.staffMembers) ? MockData.staffMembers : [];

    const sortedStaffList = [...staffList].sort((a, b) => {
      if (staffSortMode === 'name_asc') return (a.name || '').localeCompare(b.name || '');
      if (staffSortMode === 'role') return (a.job_title || a.role || '').localeCompare(b.job_title || b.role || '');
      return 0;
    });

    // Informational notice banner
    const frozenNoticeBanner = `
      <div class="card mb-4" style="background:var(--surface-container); border:1px solid var(--surface-container-highest); border-radius:var(--radius-md); padding:10px 14px; display:flex; align-items:center; gap:10px;">
        <span style="color:var(--color-primary); display:inline-flex; align-items:center; flex-shrink:0;">
          ${Components.icon('info', 16)}
        </span>
        <span style="font-size:12.5px; color:var(--color-on-surface-variant); flex:1; line-height:1.4;">
          Table reservations do not require staff assignment. Login credentials are managed in <a href="#/shop/staff-accounts" style="color:var(--color-primary); font-weight:600; text-decoration:underline;">Staff Accounts →</a>
        </span>
      </div>
    `;

    // Role Warning Banner if staff
    const warningBanner = !isOwner ? `
      <div class="p-3 mb-4 bg-error-container text-on-error-container flex items-center gap-2" style="border-radius:var(--radius-md); font-weight:600; font-size:13px; border: 1px solid var(--color-error);">
        ${Components.icon('slash', 16)} Staff profile edits are restricted to the store owner.
      </div>
    ` : '';

    const html = `
      <div class="p-4 sm:p-6" style="max-width:1120px; margin:0 auto;">
        <!-- Header -->
        <div class="mb-4 flex justify-between items-start flex-wrap gap-3">
          <div>
            <div class="flex items-center gap-3">
              <h1 style="font-size:22px; font-weight:800; color:var(--color-primary); margin:0;">
                Staff Profiles & Directory
              </h1>
            </div>
            <p style="font-size:13px; color:var(--color-outline); margin:4px 0 0 0;">
              Maintain your service crew directory, kitchen team, and shifts
            </p>
          </div>

          <div class="flex items-center gap-2">
            <button class="btn btn-secondary btn-sm" onclick="Router.navigate('/shop/staff-accounts')" style="display:inline-flex; align-items:center; gap:6px;">
              ${Components.icon('lock', 14)}
              <span>Manage Staff Logins</span>
            </button>
            ${isOwner ? `
              <button class="btn btn-primary btn-sm" onclick="ScreenS55.openStaffModal()" style="display:inline-flex; align-items:center; gap:6px;">
                ${Components.icon('plus', 16)}
                <span>Add Staff Member</span>
              </button>
            ` : ''}
          </div>
        </div>

        ${frozenNoticeBanner}
        ${warningBanner}

        <!-- Staff Cards Grid -->
        <div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(310px, 1fr)); gap:14px;">
          ${sortedStaffList.map((st, idx) => {
            const initials = st.avatar || (st.name ? st.name.split(' ').map(n=>n[0]).join('').slice(0,2).toUpperCase() : 'S');
            const avatarBgs = [
              'var(--color-primary)',
              'var(--color-primary-dim)',
              'var(--color-secondary)',
              'var(--color-primary-hover)',
              'var(--color-secondary-hover)',
              'var(--color-inverse-surface)'
            ];
            const avatarBg = avatarBgs[idx % avatarBgs.length];
            const isPrimaryOwner = st.is_primary_owner || st.role === 'shop_owner' || idx === 0;

            return `
              <div class="card p-4 flex flex-col justify-between" style="background:var(--surface); border:1px solid var(--surface-container-high); border-radius:var(--radius-lg, 14px); box-shadow:0 1px 3px rgba(0,0,0,0.04);">
                <div>
                  <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:10px;">
                    <div style="display:flex; align-items:center; gap:12px;">
                      <div style="width:44px; height:44px; border-radius:50%; background:${avatarBg}; color:var(--color-on-primary, #fff); font-weight:700; font-size:15px; display:flex; align-items:center; justify-content:center; flex-shrink:0;">
                        ${initials}
                      </div>
                      <div>
                        <div style="font-weight:700; font-size:14.5px; color:var(--color-on-surface);">${st.name}</div>
                        <div style="font-size:11.5px; color:var(--color-primary); font-weight:600;">
                          ${st.job_title || st.role || 'Floor Staff'}
                        </div>
                      </div>
                    </div>

                    ${isPrimaryOwner ? `
                      <span class="badge badge--neutral" style="font-size:10px; display:inline-flex; align-items:center; gap:4px;" title="Protected Primary Account">
                        ${Components.icon('lock', 10)} Owner
                      </span>
                    ` : ''}
                  </div>

                  <div style="display:flex; flex-direction:column; gap:4px; font-size:12px; color:var(--color-on-surface-variant); margin-bottom:10px;">
                    <div style="display:flex; align-items:center; gap:6px;">
                      <span style="color:var(--color-outline);">${Components.icon('phone', 13)}</span>
                      <span>${st.phone || '+95 9 ...'}</span>
                    </div>
                    <div style="display:flex; align-items:center; gap:6px;">
                      <span style="color:var(--color-outline);">${Components.icon('clock', 13)}</span>
                      <span>${st.shift || 'Full Day'}</span>
                    </div>
                  </div>

                  ${st.bio ? `
                    <p style="font-size:11.5px; color:var(--color-on-surface-variant); font-style:italic; margin:0 0 10px 0; padding:6px 8px; background:var(--surface-container-low); border:1px solid var(--surface-container-high); border-radius:var(--radius-sm, 6px);">
                      "${st.bio}"
                    </p>
                  ` : ''}
                </div>

                <div style="display:flex; justify-content:space-between; align-items:center; border-top:1px solid var(--surface-container-high); padding-top:8px; margin-top:6px;">
                  <div style="font-size:11px; color:var(--color-on-surface-variant);">
                    Account: <strong style="color:${st.account_username ? 'var(--color-success, #007A53)' : 'var(--color-outline)'};">${st.account_username ? '@' + st.account_username : 'No login'}</strong>
                  </div>

                  ${isOwner ? `
                    <div style="display:flex; gap:6px;">
                      <button class="btn btn-ghost btn-sm" onclick="ScreenS55.openStaffModal(${idx})" style="padding:3px 8px; font-size:11.5px; display:inline-flex; align-items:center; gap:4px;">
                        ${Components.icon('edit', 12)} Edit
                      </button>
                      ${!isPrimaryOwner ? `
                        <button class="btn btn-ghost btn-sm" onclick="ScreenS55.deleteStaff(${idx})" style="padding:3px 8px; font-size:11.5px; color:var(--color-error); display:inline-flex; align-items:center; gap:4px;">
                          ${Components.icon('trash', 12)}
                        </button>
                      ` : ''}
                    </div>
                  ` : ''}
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;

    if (typeof App !== 'undefined' && typeof App.renderAdminPage === 'function') {
      App.renderAdminPage('shop', 'Staff Directory', html);
    } else if (typeof App !== 'undefined' && typeof App.renderShopPage === 'function') {
      App.renderShopPage('Staff Directory', html);
    } else {
      const appEl = document.getElementById('app');
      if (appEl) {
        appEl.innerHTML = html;
      }
    }
  }

  function openStaffModal(editIdx = null) {
    const staffList = (typeof MockData !== 'undefined' && MockData.staffMembers) ? MockData.staffMembers : [];
    const editStaff = editIdx !== null ? staffList[editIdx] : null;

    const modalHtml = `
      <div class="modal-backdrop" id="s55-staff-modal" onclick="if(event.target===this)this.remove()">
        <div class="modal modal--md animate-scale-in" onclick="event.stopPropagation()">
          <div class="modal__header">
            <h3 class="modal__title">
              ${editStaff ? 'Edit Staff Member' : 'Add Staff Member'}
            </h3>
            <button class="modal__close" onclick="document.getElementById('s55-staff-modal').remove()" style="background:transparent; border:none; cursor:pointer;">
              ${Components.icon('x', 18)}
            </button>
          </div>

          <div class="modal__body" style="padding:20px; display:flex; flex-direction:column; gap:12px;">
            <div>
              <label style="display:block; font-size:12px; font-weight:700; color:var(--color-on-surface); margin-bottom:4px;">Staff Name *</label>
              <input type="text" id="s55-st-name" value="${editStaff ? (editStaff.name || '') : ''}" class="form-input" style="width:100%;" placeholder="e.g. Aung Ko" />
            </div>

            <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px;">
              <div>
                <label style="display:block; font-size:12px; font-weight:700; color:var(--color-on-surface); margin-bottom:4px;">Job Title / Role</label>
                <input type="text" id="s55-st-jobtitle" value="${editStaff ? (editStaff.job_title || editStaff.role || '') : ''}" class="form-input" style="width:100%;" placeholder="e.g. Head Bartender" />
              </div>
              <div>
                <label style="display:block; font-size:12px; font-weight:700; color:var(--color-on-surface); margin-bottom:4px;">Phone Number</label>
                <input type="text" id="s55-st-phone" value="${editStaff ? (editStaff.phone || '') : ''}" class="form-input" style="width:100%;" placeholder="+95 9 123 456 789" />
              </div>
            </div>

            <div>
              <label style="display:block; font-size:12px; font-weight:700; color:var(--color-on-surface); margin-bottom:4px;">Shift Assignment</label>
              <select id="s55-st-shift" class="form-input" style="width:100%;">
                <option value="Morning Shift" ${editStaff && editStaff.shift === 'Morning Shift' ? 'selected' : ''}>Morning Shift (10:00 - 16:00)</option>
                <option value="Evening Shift" ${editStaff && editStaff.shift === 'Evening Shift' ? 'selected' : ''}>Evening Shift (16:00 - 23:00)</option>
                <option value="Full Day" ${!editStaff || editStaff.shift === 'Full Day' ? 'selected' : ''}>Full Day</option>
              </select>
            </div>

            <div>
              <label style="display:block; font-size:12px; font-weight:700; color:var(--color-on-surface); margin-bottom:4px;">Short Bio / Specialty</label>
              <textarea id="s55-st-bio" class="form-input" rows="2" style="width:100%; height:auto;" placeholder="Specializes in signature mocktails and guest hospitality.">${editStaff ? (editStaff.bio || '') : ''}</textarea>
            </div>
          </div>

          <div class="modal__footer" style="padding:14px 20px; border-top:1px solid var(--surface-container-high); display:flex; justify-content:flex-end; gap:8px;">
            <button class="btn btn-outline" onclick="document.getElementById('s55-staff-modal').remove()">Cancel</button>
            <button class="btn btn-primary" onclick="ScreenS55.saveStaff(${editIdx})">${editStaff ? 'Save Changes' : 'Create Staff'}</button>
          </div>
        </div>
      </div>
    `;
    const div = document.createElement('div');
    div.innerHTML = modalHtml;
    document.body.appendChild(div.firstElementChild);
  }

  function saveStaff(editIdx = null) {
    const name = document.getElementById('s55-st-name').value.trim();
    const jobTitle = document.getElementById('s55-st-jobtitle').value.trim();
    const phone = document.getElementById('s55-st-phone').value.trim();
    const shift = document.getElementById('s55-st-shift').value;
    const bio = document.getElementById('s55-st-bio').value.trim();

    if (!name) {
      if (typeof showToast === 'function') {
        showToast('error', 'Required Field', 'Please enter a staff member name.');
      }
      return;
    }

    if (editIdx !== null && MockData.staffMembers[editIdx]) {
      const target = MockData.staffMembers[editIdx];
      target.name = name;
      target.job_title = jobTitle || target.role;
      target.phone = phone;
      target.shift = shift;
      target.bio = bio;
      if (typeof showToast === 'function') {
        showToast('success', 'Updated', `Staff profile for ${name} updated.`);
      }
    } else {
      MockData.staffMembers.push({
        id: `stf-${Date.now()}`,
        name,
        job_title: jobTitle || 'Floor Staff',
        phone,
        shift,
        bio,
        avatar: name.split(' ').map(n=>n[0]).join('').slice(0,2).toUpperCase() || 'S'
      });
      if (typeof showToast === 'function') {
        showToast('success', 'Created', `Added ${name} to staff directory.`);
      }
    }

    const modal = document.getElementById('s55-staff-modal');
    if (modal) modal.remove();
    render();
  }

  async function deleteStaff(idx) {
    const st = MockData.staffMembers[idx];
    if (!st) return;

    if (typeof Components !== 'undefined' && typeof Components.confirm === 'function') {
      const ok = await Components.confirm({
        title: 'Delete Staff Profile',
        message: `Are you sure you want to remove ${st.name} from the staff directory?`,
        isDanger: true,
        confirmLabel: 'Delete'
      });
      if (ok) {
        MockData.staffMembers.splice(idx, 1);
        if (typeof showToast === 'function') {
          showToast('success', 'Deleted', `Removed ${st.name}.`);
        }
        render();
      }
    } else {
      MockData.staffMembers.splice(idx, 1);
      render();
    }
  }

  return {
    render,
    openStaffModal,
    saveStaff,
    deleteStaff,
    setStaffSort
  };
})();

if (typeof window !== 'undefined') {
  window.ScreenS55 = ScreenS55;
}


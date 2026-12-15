import { esc, icon, formatCurrency, showToast, openDrawer, openModal, closeOverlays } from '../../ui-helpers.js';
import { getState, saveState, resetDemoState } from '../../store.js';

export function renderMasterMaintenance(root) {
  let query = '';
  let statusFilter = 'all';
  let clsFilter = 'all';
  let sortCol = 'code';
  let sortDir = 1;
  const selected = new Set();

  const state = getState();

  const filteredVendors = () => {
    return state.vendors
      .filter((v) => {
        if (statusFilter !== 'all' && v.status !== statusFilter) return false;
        if (clsFilter !== 'all' && v.classification !== clsFilter) return false;
        if (query.trim()) {
          const q = query.toLowerCase();
          return v.code.toLowerCase().includes(q) || v.name.toLowerCase().includes(q) || v.category.toLowerCase().includes(q);
        }
        return true;
      })
      .sort((a, b) => {
        const va = a[sortCol];
        const vb = b[sortCol];
        if (typeof va === 'number') return (va - vb) * sortDir;
        return String(va).localeCompare(String(vb)) * sortDir;
      });
  };

  const openDeleteConfirm = (vendor) => {
    const impact = [];
    if (vendor.linkedPOs > 0) impact.push(`${vendor.linkedPOs} active Purchase Orders reference ${vendor.code}`);
    if (vendor.linkedRoutes > 0) impact.push(`${vendor.linkedRoutes} AI Model Gateway routes depend on this vendor`);
    if (impact.length === 0) impact.push('No linked transactions found, but audit history will be disconnected permanently.');

    openModal({
      title: `Delete ${vendor.code} (${vendor.name})?`,
      bodyHtml: `<p>Permanent deletion cannot be undone. Consider archiving if historical PO records need this partner reference.</p>`,
      dangerImpact: impact,
      requireCode: vendor.code,
      secondaryLabel: vendor.status !== 'archived' ? 'Safe Archive Instead' : '',
      onSecondary: () => {
        const prevStatus = vendor.status;
        vendor.status = 'archived';
        saveState();
        drawTable();
        showToast(`Archived ${vendor.code}`, {
          variant: 'ok',
          actionLabel: 'Undo',
          onAction: () => {
            vendor.status = prevStatus;
            saveState();
            drawTable();
          },
        });
      },
      confirmLabel: 'Delete Permanently',
      confirmVariant: 'is-danger',
      onConfirm: () => {
        state.vendors = state.vendors.filter((x) => x.id !== vendor.id);
        selected.delete(vendor.id);
        saveState();
        drawTable();
        showToast(`Permanently deleted ${vendor.code}`, { variant: 'warn' });
      },
    });
  };

  const openVendorDetail = (vendor) => {
    openDrawer({
      title: `${vendor.code} · ${vendor.name}`,
      subtitle: `${vendor.category} · ${vendor.contact}`,
      bodyHtml: `
        <div class="app-theme-1-row" style="margin-bottom:16px">
          <span class="app-theme-1-stp ${vendor.status === 'active' ? 'is-ok' : vendor.status === 'review' ? 'is-warn' : 'is-off'}"><i></i>${esc(vendor.status)}</span>
          <span class="app-theme-1-dc is-${esc(vendor.classification)}">${esc(vendor.classification)}</span>
          <span class="app-theme-1-stp ${vendor.risk === 'high' ? 'is-bad' : vendor.risk === 'medium' ? 'is-warn' : 'is-ok'}">Risk: ${esc(vendor.risk)}</span>
        </div>
        <div class="app-theme-1-kpis" style="margin-bottom:16px">
          <div class="app-theme-1-kpi"><div class="app-theme-1-kpi-lbl">Credit Limit</div><div class="app-theme-1-kpi-val" style="font-size:18px">${esc(formatCurrency(vendor.creditLimit))}</div></div>
          <div class="app-theme-1-kpi"><div class="app-theme-1-kpi-lbl">Linked POs / Routes</div><div class="app-theme-1-kpi-val" style="font-size:18px">${vendor.linkedPOs} PO · ${vendor.linkedRoutes} AI</div></div>
        </div>
        <dl class="app-theme-1-kv">
          <dt>Primary Contact</dt><dd>${esc(vendor.contact)}</dd>
          <dt>Category</dt><dd>${esc(vendor.category)}</dd>
          <dt>Notes</dt><dd>${esc(vendor.notes || '—')}</dd>
        </dl>
      `,
      footHtml: `
        <button class="app-theme-1-btn is-danger-soft" id="app-theme-1-mm-det-del">${icon('app-theme-1-i-trash', 'is-sm')} Delete</button>
        <button class="app-theme-1-btn is-primary" id="app-theme-1-mm-det-edit">${icon('app-theme-1-i-edit', 'is-sm')} Edit Record</button>
      `,
      onMount: (drawer, closeFn) => {
        drawer.querySelector('#app-theme-1-mm-det-edit')?.addEventListener('click', () => {
          closeFn();
          openVendorForm(vendor);
        });
        drawer.querySelector('#app-theme-1-mm-det-del')?.addEventListener('click', () => {
          closeFn();
          openDeleteConfirm(vendor);
        });
      },
    });
  };

  const openVendorForm = (existing = null) => {
    const isNew = !existing;
    const initial = existing ? { ...existing } : {
      code: `VND-${100 + state.vendors.length + 1}`,
      name: '',
      category: 'GPU Hardware',
      classification: 'internal',
      risk: 'low',
      creditLimit: 100000,
      status: 'active',
      contact: '',
      notes: '',
      linkedPOs: 0,
      linkedRoutes: 0,
    };

    let dirty = false;

    openDrawer({
      title: isNew ? 'Add Vendor / AI Partner' : `Edit ${initial.code}`,
      subtitle: 'Form includes inline validation, risk impact warning, and unsaved-changes guard.',
      bodyHtml: `
        <form id="app-theme-1-mm-form" novalidate>
          <div class="app-theme-1-grid" style="gap:10px">
            <div class="app-theme-1-span-5 app-theme-1-fld">
              <label class="app-theme-1-label">Partner Code <span class="app-theme-1-req">*</span></label>
              <input class="app-theme-1-input" name="code" value="${esc(initial.code)}" ${isNew ? '' : 'disabled'}>
              <span class="app-theme-1-fld-err" data-err="code"></span>
            </div>
            <div class="app-theme-1-span-7 app-theme-1-fld">
              <label class="app-theme-1-label">Legal Name <span class="app-theme-1-req">*</span></label>
              <input class="app-theme-1-input" name="name" value="${esc(initial.name)}" placeholder="e.g. Nexus Compute HK Ltd">
              <span class="app-theme-1-fld-err" data-err="name"></span>
            </div>
          </div>
          <div class="app-theme-1-grid" style="gap:10px">
            <div class="app-theme-1-span-6 app-theme-1-fld">
              <label class="app-theme-1-label">Category</label>
              <select class="app-theme-1-select" name="category">
                ${['GPU Hardware', 'Network', 'Cloud API', 'Compliance', 'Facilities'].map((c) => `<option ${initial.category === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}
              </select>
            </div>
            <div class="app-theme-1-span-6 app-theme-1-fld">
              <label class="app-theme-1-label">Data Classification</label>
              <select class="app-theme-1-select" name="classification">
                ${['public', 'internal', 'confidential'].map((c) => `<option value="${c}" ${initial.classification === c ? 'selected' : ''}>${c.toUpperCase()}</option>`).join('')}
              </select>
            </div>
          </div>
          <div class="app-theme-1-grid" style="gap:10px">
            <div class="app-theme-1-span-6 app-theme-1-fld">
              <label class="app-theme-1-label">Risk Tier</label>
              <select class="app-theme-1-select" name="risk" id="app-theme-1-mm-risk">
                ${['low', 'medium', 'high'].map((r) => `<option value="${r}" ${initial.risk === r ? 'selected' : ''}>${r.toUpperCase()}</option>`).join('')}
              </select>
              <span class="app-theme-1-fld-warn" id="app-theme-1-mm-risk-warn"></span>
            </div>
            <div class="app-theme-1-span-6 app-theme-1-fld">
              <label class="app-theme-1-label">Credit Limit (HKD) <span class="app-theme-1-req">*</span></label>
              <input class="app-theme-1-input" name="creditLimit" type="number" min="0" step="1000" value="${esc(initial.creditLimit)}">
              <span class="app-theme-1-fld-err" data-err="creditLimit"></span>
            </div>
          </div>
          <div class="app-theme-1-fld">
            <label class="app-theme-1-label">Contact Email <span class="app-theme-1-req">*</span></label>
            <input class="app-theme-1-input" name="contact" type="email" value="${esc(initial.contact)}" placeholder="ops@partner.hk">
            <span class="app-theme-1-fld-err" data-err="contact"></span>
          </div>
          <div class="app-theme-1-fld">
            <label class="app-theme-1-label">Operational Notes</label>
            <textarea class="app-theme-1-textarea" name="notes">${esc(initial.notes)}</textarea>
          </div>
        </form>
      `,
      footHtml: `
        <button class="app-theme-1-btn is-ghost" type="button" id="app-theme-1-mm-cancel">Cancel</button>
        <button class="app-theme-1-btn is-primary" type="submit" form="app-theme-1-mm-form">${isNew ? 'Create Partner' : 'Save Changes'}</button>
      `,
      onMount: (drawer) => {
        const form = drawer.querySelector('#app-theme-1-mm-form');
        const riskSel = drawer.querySelector('#app-theme-1-mm-risk');
        const riskWarn = drawer.querySelector('#app-theme-1-mm-risk-warn');

        const updateRiskWarn = () => {
          riskWarn.textContent = riskSel.value === 'high'
            ? 'High-risk partners automatically require two-person approval on POs.'
            : '';
        };
        updateRiskWarn();
        riskSel.addEventListener('change', updateRiskWarn);

        form.addEventListener('input', () => { dirty = true; });
        form.addEventListener('change', () => { dirty = true; });

        const guardedClose = () => {
          if (!dirty) return closeOverlays();
          openModal({
            title: 'Discard Unsaved Changes?',
            bodyHtml: '<p>You edited fields in this partner record. Leaving now will lose your unsaved edits.</p>',
            confirmLabel: 'Discard Changes',
            confirmVariant: 'is-danger',
            cancelLabel: 'Keep Editing',
            onConfirm: () => closeOverlays(),
          });
        };

        drawer.querySelector('#app-theme-1-mm-cancel')?.addEventListener('click', guardedClose);
        drawer.querySelector('#app-theme-1-drawer-close')?.replaceWith(drawer.querySelector('#app-theme-1-drawer-close').cloneNode(true));
        drawer.querySelector('#app-theme-1-drawer-close')?.addEventListener('click', guardedClose);

        form.addEventListener('submit', (e) => {
          e.preventDefault();
          const fd = new FormData(form);
          const payload = {
            code: isNew ? String(fd.get('code') || '').trim().toUpperCase() : initial.code,
            name: String(fd.get('name') || '').trim(),
            category: String(fd.get('category') || 'GPU Hardware'),
            classification: String(fd.get('classification') || 'internal'),
            risk: String(fd.get('risk') || 'low'),
            creditLimit: Number(fd.get('creditLimit')),
            contact: String(fd.get('contact') || '').trim(),
            notes: String(fd.get('notes') || '').trim(),
          };

          form.querySelectorAll('.app-theme-1-fld').forEach((f) => f.classList.remove('is-invalid'));
          form.querySelectorAll('[data-err]').forEach((el) => { el.textContent = ''; });

          let valid = true;
          const setErr = (field, msg) => {
            valid = false;
            const inp = form.querySelector(`[name="${field}"]`);
            inp?.closest('.app-theme-1-fld')?.classList.add('is-invalid');
            const errEl = form.querySelector(`[data-err="${field}"]`);
            if (errEl) errEl.textContent = msg;
          };

          if (isNew && !/^VND-\d{3,}$/.test(payload.code)) setErr('code', 'Use format VND-106');
          if (!payload.name) setErr('name', 'Partner name is required.');
          if (Number.isNaN(payload.creditLimit) || payload.creditLimit < 0) setErr('creditLimit', 'Credit limit must be >= 0.');
          if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(payload.contact)) setErr('contact', 'Valid contact email required.');
          if (!valid) return;

          if (isNew) {
            state.vendors.unshift({
              id: `v-${Date.now().toString(36)}`,
              ...payload,
              status: 'active',
              linkedPOs: 0,
              linkedRoutes: 0,
            });
            showToast(`Added ${payload.code} · ${payload.name}`, { variant: 'ok' });
          } else {
            Object.assign(existing, payload);
            showToast(`Updated ${existing.code}`, { variant: 'ok' });
          }
          saveState();
          closeOverlays();
          drawTable();
        });
      },
    });
  };

  const drawTable = () => {
    const rows = filteredVendors();
    const bulkHtml = selected.size > 0
      ? `<div class="app-theme-1-bulkbar">
           <span>${selected.size} selected</span>
           <button class="app-theme-1-btn is-sm" id="app-theme-1-mm-bulk-arch">Archive Selected</button>
           <button class="app-theme-1-btn is-sm is-ghost" id="app-theme-1-mm-bulk-clear">Clear</button>
         </div>`
      : '';

    const container = root.querySelector('#app-theme-1-mm-stage');
    container.innerHTML = `
      ${bulkHtml}
      ${rows.length === 0 ? `
        <div class="app-theme-1-empty">
          <strong>No matching vendors found</strong>
          <span class="app-theme-1-faint">Clear your search filters or add a new vendor.</span>
          <button class="app-theme-1-btn is-sm" id="app-theme-1-mm-clear-f">Reset Filters</button>
        </div>
      ` : `
        <div class="app-theme-1-table-wrap is-mobile-cards">
          <table class="app-theme-1-table">
            <thead>
              <tr>
                <th style="width:36px"><input type="checkbox" id="app-theme-1-mm-all" aria-label="Select all"></th>
                <th><button type="button" data-sort="code">Code ${sortCol === 'code' ? (sortDir > 0 ? '↑' : '↓') : ''}</button></th>
                <th><button type="button" data-sort="name">Partner ${sortCol === 'name' ? (sortDir > 0 ? '↑' : '↓') : ''}</button></th>
                <th>Classification</th>
                <th>Status</th>
                <th class="app-theme-1-num"><button type="button" data-sort="creditLimit">Credit Limit ${sortCol === 'creditLimit' ? (sortDir > 0 ? '↑' : '↓') : ''}</button></th>
                <th class="app-theme-1-num">Actions</th>
              </tr>
            </thead>
            <tbody>
              ${rows.map((v) => `
                <tr class="${selected.has(v.id) ? 'is-selected' : ''}">
                  <td data-label="Select"><input type="checkbox" class="app-theme-1-mm-chk" data-id="${esc(v.id)}" ${selected.has(v.id) ? 'checked' : ''} aria-label="Select ${esc(v.code)}"></td>
                  <td data-label="Code" class="app-theme-1-mono"><button class="app-theme-1-btn is-sm is-ghost" data-view="${esc(v.id)}">${esc(v.code)}</button></td>
                  <td data-label="Partner"><strong>${esc(v.name)}</strong><div class="app-theme-1-faint" style="font-size:11.5px">${esc(v.category)} · ${esc(v.contact)}</div></td>
                  <td data-label="Classification"><span class="app-theme-1-dc is-${esc(v.classification)}">${esc(v.classification)}</span></td>
                  <td data-label="Status"><span class="app-theme-1-stp ${v.status === 'active' ? 'is-ok' : v.status === 'review' ? 'is-warn' : 'is-off'}"><i></i>${esc(v.status)}</span></td>
                  <td data-label="Credit Limit" class="app-theme-1-num">${esc(formatCurrency(v.creditLimit))}</td>
                  <td data-label="Actions" class="app-theme-1-num">
                    <div class="app-theme-1-row" style="justify-content:flex-end;gap:4px">
                      <button class="app-theme-1-btn is-sm" data-view="${esc(v.id)}">View</button>
                      <button class="app-theme-1-btn is-sm" data-edit="${esc(v.id)}">Edit</button>
                      <button class="app-theme-1-btn is-sm is-danger-soft" data-del="${esc(v.id)}">Delete</button>
                    </div>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `}
    `;

    container.querySelector('#app-theme-1-mm-clear-f')?.addEventListener('click', () => {
      query = ''; statusFilter = 'all'; clsFilter = 'all';
      renderMasterMaintenance(root);
    });

    container.querySelectorAll('[data-sort]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const col = btn.getAttribute('data-sort');
        if (sortCol === col) sortDir *= -1;
        else { sortCol = col; sortDir = 1; }
        drawTable();
      });
    });

    container.querySelector('#app-theme-1-mm-all')?.addEventListener('change', (e) => {
      if (e.target.checked) rows.forEach((r) => selected.add(r.id));
      else selected.clear();
      drawTable();
    });

    container.querySelectorAll('.app-theme-1-mm-chk').forEach((chk) => {
      chk.addEventListener('change', () => {
        const id = chk.getAttribute('data-id');
        if (chk.checked) selected.add(id);
        else selected.delete(id);
        drawTable();
      });
    });

    container.querySelector('#app-theme-1-mm-bulk-clear')?.addEventListener('click', () => {
      selected.clear(); drawTable();
    });

    container.querySelector('#app-theme-1-mm-bulk-arch')?.addEventListener('click', () => {
      let count = 0;
      for (const v of state.vendors) {
        if (selected.has(v.id) && v.status !== 'archived') {
          v.status = 'archived'; count++;
        }
      }
      selected.clear(); saveState(); drawTable();
      showToast(`Archived ${count} vendor(s)`, { variant: 'ok' });
    });

    container.querySelectorAll('[data-view]').forEach((b) => {
      b.addEventListener('click', () => {
        const v = state.vendors.find((x) => x.id === b.getAttribute('data-view'));
        if (v) openVendorDetail(v);
      });
    });
    container.querySelectorAll('[data-edit]').forEach((b) => {
      b.addEventListener('click', () => {
        const v = state.vendors.find((x) => x.id === b.getAttribute('data-edit'));
        if (v) openVendorForm(v);
      });
    });
    container.querySelectorAll('[data-del]').forEach((b) => {
      b.addEventListener('click', () => {
        const v = state.vendors.find((x) => x.id === b.getAttribute('data-del'));
        if (v) openDeleteConfirm(v);
      });
    });
  };

  root.innerHTML = `
    <div class="app-theme-1-enter app-theme-1-stack" data-review-target="app-theme-1-sample-master-maintenance" data-review-label="Sample: Master Maintenance">
      <div class="app-theme-1-panel-head">
        <div>
          <div class="app-theme-1-eyebrow">Sample 01 · Master Maintenance (CRUD)</div>
          <h1 class="app-theme-1-h1" style="margin-top:4px">Vendor &amp; AI Partner Master</h1>
          <p class="app-theme-1-panel-sub">Listing, Detail Drawer, Add/Edit with Unsaved Guard, and Impact-Aware Delete Confirmation.</p>
        </div>
        <div class="app-theme-1-row">
          <button class="app-theme-1-btn is-sm is-ghost" id="app-theme-1-mm-reset">${icon('app-theme-1-i-refresh', 'is-sm')} Reset Demo</button>
          <button class="app-theme-1-btn is-primary" id="app-theme-1-mm-add">${icon('app-theme-1-i-plus', 'is-sm')} Add Partner</button>
        </div>
      </div>

      <div class="app-theme-1-sc-subnav">
        <input class="app-theme-1-input" id="app-theme-1-mm-q" type="search" placeholder="Filter by code, name, or category..." style="max-width:280px" value="${esc(query)}">
        <select class="app-theme-1-select" id="app-theme-1-mm-st" style="width:auto">
          <option value="all">Status: All</option>
          <option value="active">Active</option>
          <option value="review">Under Review</option>
          <option value="archived">Archived</option>
        </select>
        <select class="app-theme-1-select" id="app-theme-1-mm-cls" style="width:auto">
          <option value="all">Classification: All</option>
          <option value="public">Public</option>
          <option value="internal">Internal</option>
          <option value="confidential">Confidential</option>
        </select>
      </div>

      <div id="app-theme-1-mm-stage"></div>
    </div>
  `;

  root.querySelector('#app-theme-1-mm-add')?.addEventListener('click', () => openVendorForm(null));
  root.querySelector('#app-theme-1-mm-reset')?.addEventListener('click', () => {
    resetDemoState(); renderMasterMaintenance(root);
    showToast('Demo vendor master reset', { variant: 'live' });
  });
  root.querySelector('#app-theme-1-mm-q')?.addEventListener('input', (e) => { query = e.target.value; drawTable(); });
  root.querySelector('#app-theme-1-mm-st')?.addEventListener('change', (e) => { statusFilter = e.target.value; drawTable(); });
  root.querySelector('#app-theme-1-mm-cls')?.addEventListener('change', (e) => { clsFilter = e.target.value; drawTable(); });

  drawTable();
}

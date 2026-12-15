import { esc, icon, formatCurrency, showToast, openModal } from '../../ui-helpers.js';
import { getState, saveState } from '../../store.js';

export function renderHeaderDetails(root) {
  const state = getState();
  const doc = state.poDoc;
  let activeTab = 'edit'; // edit | paper | audit

  const STEPS = ['draft', 'pending', 'approved', 'posted'];
  const STEP_LABELS = { draft: 'Draft', pending: 'Pending Approval', approved: 'Approved', posted: 'Posted' };

  const computeTotals = () => {
    let gross = 0;
    let discount = 0;
    let tax = 0;
    for (const item of doc.items) {
      const lineGross = Number(item.qty || 0) * Number(item.price || 0);
      const lineDisc = lineGross * (Number(item.discountPct || 0) / 100);
      const taxable = lineGross - lineDisc;
      const lineTax = taxable * (Number(item.taxPct || 0) / 100);
      gross += lineGross;
      discount += lineDisc;
      tax += lineTax;
    }
    return { gross, discount, tax, net: gross - discount + tax };
  };

  const locked = doc.status === 'approved' || doc.status === 'posted';

  const draw = () => {
    const totals = computeTotals();
    const curIdx = STEPS.indexOf(doc.status);

    root.innerHTML = `
      <div class="app-theme-1-enter app-theme-1-stack" data-review-target="app-theme-1-sample-header-details" data-review-label="Sample: Header & Details">
        <div class="app-theme-1-panel-head">
          <div>
            <div class="app-theme-1-eyebrow">Sample 02 · Transactional Header &amp; Line Items</div>
            <h1 class="app-theme-1-h1" style="margin-top:4px">${esc(doc.poNumber)} — Hardware Requisition</h1>
          </div>
          <div class="app-theme-1-row">
            <span class="app-theme-1-dc is-${esc(doc.classification)}">${esc(doc.classification)}</span>
            <span class="app-theme-1-stp ${doc.status === 'posted' || doc.status === 'approved' ? 'is-ok' : doc.status === 'pending' ? 'is-warn' : 'is-live'}"><i></i>${esc(STEP_LABELS[doc.status])}</span>
            ${doc.status === 'draft' ? `<button class="app-theme-1-btn is-primary" id="app-theme-1-hd-submit">Submit for Approval</button>` : ''}
            ${doc.status === 'pending' ? `<button class="app-theme-1-btn is-yes" id="app-theme-1-hd-approve">Approve PO</button>` : ''}
            ${doc.status === 'approved' ? `<button class="app-theme-1-btn is-primary" id="app-theme-1-hd-post">Post to Ledger</button>` : ''}
            ${locked ? `<button class="app-theme-1-btn is-sm" id="app-theme-1-hd-reopen">Reopen Draft</button>` : ''}
          </div>
        </div>

        <div class="app-theme-1-journey">
          ${STEPS.map((st, idx) => `
            <div class="app-theme-1-stn ${idx < curIdx ? 'is-done' : idx === curIdx ? (st === 'pending' ? 'is-wait' : 'is-active') : ''}">
              <span class="app-theme-1-stn-dot">${idx + 1}</span>
              <b style="font-size:12.5px">${esc(STEP_LABELS[st])}</b>
            </div>
          `).join('')}
        </div>

        ${locked ? `<div class="app-theme-1-alert is-live"><div><strong>Document Locked (${esc(STEP_LABELS[doc.status])}):</strong> Header and line items are read-only while approved/posted. Click "Reopen Draft" to revise.</div></div>` : ''}

        <div class="app-theme-1-tabs">
          <button class="app-theme-1-tab" data-hd-tab="edit" aria-selected="${activeTab === 'edit'}">Header &amp; Line Items (${doc.items.length})</button>
          <button class="app-theme-1-tab" data-hd-tab="paper" aria-selected="${activeTab === 'paper'}">Editorial Paper Print View</button>
          <button class="app-theme-1-tab" data-hd-tab="audit" aria-selected="${activeTab === 'audit'}">Audit Log (${doc.audit.length})</button>
        </div>

        ${activeTab === 'edit' ? `
          <section class="app-theme-1-panel">
            <h2 class="app-theme-1-h3" style="margin-bottom:12px">Document Header</h2>
            <div class="app-theme-1-grid" style="gap:12px">
              <div class="app-theme-1-span-3 app-theme-1-fld">
                <label class="app-theme-1-label">Vendor</label>
                <select class="app-theme-1-select" id="app-theme-1-hd-vendor" ${locked ? 'disabled' : ''}>
                  ${state.vendors.map((v) => `<option value="${esc(v.code)}" ${doc.vendorCode === v.code ? 'selected' : ''}>${esc(v.code)} · ${esc(v.name)}</option>`).join('')}
                </select>
              </div>
              <div class="app-theme-1-span-3 app-theme-1-fld">
                <label class="app-theme-1-label">Cost Center</label>
                <input class="app-theme-1-input" id="app-theme-1-hd-cc" value="${esc(doc.costCenter)}" ${locked ? 'disabled' : ''}>
              </div>
              <div class="app-theme-1-span-3 app-theme-1-fld">
                <label class="app-theme-1-label">Delivery Date</label>
                <input class="app-theme-1-input" id="app-theme-1-hd-date" type="date" value="${esc(doc.deliveryDate)}" ${locked ? 'disabled' : ''}>
              </div>
              <div class="app-theme-1-span-3 app-theme-1-fld">
                <label class="app-theme-1-label">Classification</label>
                <select class="app-theme-1-select" id="app-theme-1-hd-cls" ${locked ? 'disabled' : ''}>
                  ${['public', 'internal', 'confidential'].map((c) => `<option value="${c}" ${doc.classification === c ? 'selected' : ''}>${c.toUpperCase()}</option>`).join('')}
                </select>
              </div>
              <div class="app-theme-1-span-12 app-theme-1-fld" style="margin-bottom:0">
                <label class="app-theme-1-label">Header Notes</label>
                <input class="app-theme-1-input" id="app-theme-1-hd-notes" value="${esc(doc.notes)}" ${locked ? 'disabled' : ''}>
              </div>
            </div>
          </section>

          <section class="app-theme-1-panel">
            <div class="app-theme-1-panel-head">
              <div>
                <h2 class="app-theme-1-h3">Line Items Details</h2>
                <p class="app-theme-1-panel-sub">Inline calculations update subtotal, discounts, tax, and grand total live.</p>
              </div>
              ${!locked ? `<button class="app-theme-1-btn is-sm is-primary" id="app-theme-1-hd-add-line">${icon('app-theme-1-i-plus', 'is-sm')} Add Line</button>` : ''}
            </div>
            <div class="app-theme-1-table-wrap is-mobile-cards">
              <table class="app-theme-1-table">
                <thead>
                  <tr>
                    <th>SKU</th>
                    <th>Description</th>
                    <th class="app-theme-1-num">Qty</th>
                    <th class="app-theme-1-num">Unit Price</th>
                    <th class="app-theme-1-num">Disc %</th>
                    <th class="app-theme-1-num">Line Total</th>
                    ${!locked ? '<th class="app-theme-1-num">Row</th>' : ''}
                  </tr>
                </thead>
                <tbody>
                  ${doc.items.map((item, idx) => {
                    const lineNet = Number(item.qty) * Number(item.price) * (1 - Number(item.discountPct) / 100);
                    return `
                      <tr>
                        <td data-label="SKU"><input class="app-theme-1-input" data-li-idx="${idx}" data-li-k="sku" value="${esc(item.sku)}" style="min-width:110px;height:32px" ${locked ? 'disabled' : ''}></td>
                        <td data-label="Description"><input class="app-theme-1-input" data-li-idx="${idx}" data-li-k="desc" value="${esc(item.desc)}" style="min-width:190px;height:32px" ${locked ? 'disabled' : ''}></td>
                        <td data-label="Qty" class="app-theme-1-num"><input class="app-theme-1-input" type="number" min="1" data-li-idx="${idx}" data-li-k="qty" value="${esc(item.qty)}" style="width:74px;height:32px;text-align:right" ${locked ? 'disabled' : ''}></td>
                        <td data-label="Unit Price" class="app-theme-1-num"><input class="app-theme-1-input" type="number" min="0" step="10" data-li-idx="${idx}" data-li-k="price" value="${esc(item.price)}" style="width:105px;height:32px;text-align:right" ${locked ? 'disabled' : ''}></td>
                        <td data-label="Disc %" class="app-theme-1-num"><input class="app-theme-1-input" type="number" min="0" max="100" data-li-idx="${idx}" data-li-k="discountPct" value="${esc(item.discountPct)}" style="width:72px;height:32px;text-align:right" ${locked ? 'disabled' : ''}></td>
                        <td data-label="Line Total" class="app-theme-1-num"><strong>${esc(formatCurrency(lineNet, doc.currency))}</strong></td>
                        ${!locked ? `<td data-label="Row" class="app-theme-1-num">
                          <div class="app-theme-1-row" style="justify-content:flex-end;gap:4px">
                            <button class="app-theme-1-btn is-sm" data-li-dup="${idx}" title="Duplicate line">Dup</button>
                            <button class="app-theme-1-btn is-sm is-danger-soft" data-li-del="${idx}" title="Remove line">${icon('app-theme-1-i-trash', 'is-sm')}</button>
                          </div>
                        </td>` : ''}
                      </tr>
                    `;
                  }).join('')}
                </tbody>
              </table>
            </div>

            <div class="app-theme-1-row" style="justify-content:flex-end;margin-top:16px">
              <div class="app-theme-1-panel is-recessed" style="min-width:290px">
                <dl class="app-theme-1-kv">
                  <dt>Gross Subtotal</dt><dd class="app-theme-1-mono" style="text-align:right">${esc(formatCurrency(totals.gross, doc.currency))}</dd>
                  <dt>Discounts</dt><dd class="app-theme-1-mono app-theme-1-yes" style="text-align:right">- ${esc(formatCurrency(totals.discount, doc.currency))}</dd>
                  <dt>Tax</dt><dd class="app-theme-1-mono" style="text-align:right">${esc(formatCurrency(totals.tax, doc.currency))}</dd>
                  <dt style="color:var(--ink);font-size:15px">Grand Total</dt><dd class="app-theme-1-mono" style="text-align:right;font-size:16px">${esc(formatCurrency(totals.net, doc.currency))}</dd>
                </dl>
              </div>
            </div>
          </section>
        ` : activeTab === 'paper' ? `
          <article class="app-theme-1-paper">
            <div class="app-theme-1-paper-kicker">Procurement Print Sheet · ${esc(doc.poNumber)}</div>
            <h2>Purchase Requisition Summary</h2>
            <p><strong>Vendor:</strong> ${esc(doc.vendorCode)} · <strong>Cost Center:</strong> ${esc(doc.costCenter)} · <strong>Target Delivery:</strong> ${esc(doc.deliveryDate)}</p>
            <p>${esc(doc.notes)}</p>
            <table style="width:100%;border-collapse:collapse;margin:16px 0;font:500 14px var(--text)">
              <thead><tr style="border-bottom:1.5px solid var(--pink)"><th style="text-align:left;padding:6px">SKU</th><th style="text-align:left;padding:6px">Description</th><th style="text-align:right;padding:6px">Qty</th><th style="text-align:right;padding:6px">Net</th></tr></thead>
              <tbody>
                ${doc.items.map((i) => `<tr style="border-bottom:1px solid var(--pline)"><td style="padding:6px">${esc(i.sku)}</td><td style="padding:6px">${esc(i.desc)}</td><td style="text-align:right;padding:6px">${i.qty}</td><td style="text-align:right;padding:6px">${esc(formatCurrency(i.qty * i.price * (1 - i.discountPct / 100), doc.currency))}</td></tr>`).join('')}
              </tbody>
            </table>
            <div class="app-theme-1-paper-foot">
              <span>Grand Total: <strong>${esc(formatCurrency(totals.net, doc.currency))}</strong></span>
              <span style="margin-left:auto">Status: ${esc(STEP_LABELS[doc.status])}</span>
            </div>
          </article>
        ` : `
          <section class="app-theme-1-panel">
            <h2 class="app-theme-1-h3" style="margin-bottom:12px">Document Activity Trail</h2>
            <div class="app-theme-1-stack" style="gap:8px">
              ${doc.audit.map((a) => `
                <div class="app-theme-1-panel is-recessed" style="padding:10px 14px">
                  <div class="app-theme-1-row" style="justify-content:space-between">
                    <strong>${esc(a.action)}</strong>
                    <span class="app-theme-1-mono app-theme-1-faint">${esc(a.at)}</span>
                  </div>
                  <div class="app-theme-1-faint" style="font-size:12px;margin-top:2px">Actor: ${esc(a.actor)}</div>
                </div>
              `).join('')}
            </div>
          </section>
        `}
      </div>
    `;

    const transition = (nextStatus, logMsg) => {
      doc.status = nextStatus;
      doc.audit.unshift({ at: new Date().toISOString().slice(0, 16).replace('T', ' '), actor: 'Tony NG', action: logMsg });
      saveState();
      draw();
      showToast(logMsg, { variant: 'ok' });
    };

    root.querySelectorAll('[data-hd-tab]').forEach((b) => {
      b.addEventListener('click', () => { activeTab = b.getAttribute('data-hd-tab'); draw(); });
    });
    root.querySelector('#app-theme-1-hd-submit')?.addEventListener('click', () => transition('pending', `Submitted ${doc.poNumber} for approval`));
    root.querySelector('#app-theme-1-hd-approve')?.addEventListener('click', () => transition('approved', `Approved ${doc.poNumber}`));
    root.querySelector('#app-theme-1-hd-post')?.addEventListener('click', () => transition('posted', `Posted ${doc.poNumber} to ERP ledger`));
    root.querySelector('#app-theme-1-hd-reopen')?.addEventListener('click', () => transition('draft', `Reopened ${doc.poNumber} to Draft`));

    const bindHeader = (id, key) => {
      root.querySelector(`#${id}`)?.addEventListener('change', (e) => {
        doc[key] = e.target.value; saveState();
        if (key === 'classification') draw();
      });
    };
    bindHeader('app-theme-1-hd-vendor', 'vendorCode');
    bindHeader('app-theme-1-hd-cc', 'costCenter');
    bindHeader('app-theme-1-hd-date', 'deliveryDate');
    bindHeader('app-theme-1-hd-cls', 'classification');
    bindHeader('app-theme-1-hd-notes', 'notes');

    root.querySelector('#app-theme-1-hd-add-line')?.addEventListener('click', () => {
      doc.items.push({ id: `li-${Date.now()}`, sku: 'NEW-ITEM', desc: 'Additional Hardware Accessory', qty: 1, price: 2500, discountPct: 0, taxPct: 0 });
      saveState(); draw();
    });

    root.querySelectorAll('[data-li-idx]').forEach((inp) => {
      inp.addEventListener('change', () => {
        const idx = Number(inp.getAttribute('data-li-idx'));
        const k = inp.getAttribute('data-li-k');
        doc.items[idx][k] = inp.type === 'number' ? Math.max(0, Number(inp.value)) : inp.value;
        saveState();
        draw();
      });
    });

    root.querySelectorAll('[data-li-dup]').forEach((b) => {
      b.addEventListener('click', () => {
        const idx = Number(b.getAttribute('data-li-dup'));
        doc.items.splice(idx + 1, 0, { ...doc.items[idx], id: `li-${Date.now()}` });
        saveState(); draw();
      });
    });

    root.querySelectorAll('[data-li-del]').forEach((b) => {
      b.addEventListener('click', () => {
        const idx = Number(b.getAttribute('data-li-del'));
        if (doc.items.length <= 1) {
          return openModal({
            title: 'Cannot Remove Last Line Item',
            bodyHtml: '<p>A transactional document must retain at least one line item before posting.</p>',
            confirmLabel: 'OK',
          });
        }
        doc.items.splice(idx, 1);
        saveState(); draw();
      });
    });
  };

  draw();
}

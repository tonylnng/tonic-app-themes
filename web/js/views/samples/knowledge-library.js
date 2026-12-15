import { esc, showToast, openModal } from '../../ui-helpers.js';

const DOCS = [
  { id: 'd1', folder: 'Architecture', title: 'DGX Spark Dual-Node Deployment Runbook', cls: 'internal', locked: false, body: 'All internal inference routes bind on 192.168.100.11 with mutual TLS certificates renewed daily at 03:27 via step-ca.', highlight: 'mutual TLS certificates renewed daily at 03:27' },
  { id: 'd2', folder: 'Finance & Bids', title: '2027 Enterprise Pricing Floor & Margin Model', cls: 'confidential', locked: true, body: '', highlight: '' },
  { id: 'd3', folder: 'Public Standards', title: 'Signal Design Language Guidelines v1.0', cls: 'public', locked: false, body: 'Colour carries meaning, never decoration. Long-form knowledge artifacts always render on warm editorial paper (#f7f4ec) with serif typography.', highlight: 'warm editorial paper (#f7f4ec)' },
  { id: 'd4', folder: 'Architecture', title: 'KBMesh PII Redaction Ruleset', cls: 'internal', locked: false, body: 'Regex and NER detectors scrub HKID, passport numbers, and Bearer tokens at the egress boundary before any cloud provider dispatch.', highlight: 'scrub HKID, passport numbers, and Bearer tokens' },
];

export function renderKnowledgeLibrary(root) {
  let clsFilter = 'all';
  let activeDocId = 'd1';

  const draw = () => {
    const visible = DOCS.filter((d) => clsFilter === 'all' || d.cls === clsFilter);
    const activeDoc = DOCS.find((d) => d.id === activeDocId) || visible[0];

    root.innerHTML = `
      <div class="app-theme-1-enter app-theme-1-stack" data-review-target="app-theme-1-sample-knowledge-library" data-review-label="Sample: Knowledge Library">
        <div class="app-theme-1-panel-head">
          <div>
            <div class="app-theme-1-eyebrow">Sample 11 · Knowledge &amp; Access Governance</div>
            <h1 class="app-theme-1-h1" style="margin-top:4px">Knowledge &amp; File Library</h1>
            <p class="app-theme-1-panel-sub">Classification filtering, locked confidential access requests, and split-pane Warm Paper evidence reader.</p>
          </div>
          <div class="app-theme-1-row">
            ${['all', 'public', 'internal', 'confidential'].map((c) => `
              <button class="app-theme-1-chip" data-kl-cls="${c}" aria-pressed="${clsFilter === c}">${c.toUpperCase()}</button>
            `).join('')}
          </div>
        </div>

        <div class="app-theme-1-grid">
          <div class="app-theme-1-span-5 app-theme-1-stack" style="gap:10px">
            ${visible.map((d) => `
              <button type="button" class="app-theme-1-panel ${d.id === activeDoc?.id ? '' : 'is-recessed'}" data-kl-doc="${esc(d.id)}" style="text-align:left;width:100%;border-color:${d.id === activeDoc?.id ? 'var(--live)' : 'var(--line)'}">
                <div class="app-theme-1-row" style="justify-content:space-between;margin-bottom:6px">
                  <span class="app-theme-1-faint" style="font-size:11.5px">${esc(d.folder)}</span>
                  <span class="app-theme-1-dc is-${esc(d.cls)}">${esc(d.cls)}</span>
                </div>
                <strong style="display:block;font-size:14px">${d.locked ? '🔒 ' : ''}${esc(d.title)}</strong>
              </button>
            `).join('')}
          </div>

          <div class="app-theme-1-span-7">
            ${activeDoc?.locked ? `
              <div class="app-theme-1-panel">
                <span class="app-theme-1-dc is-confidential">Confidential · Locked Above Clearance</span>
                <h2 class="app-theme-1-h2" style="margin:12px 0 8px">${esc(activeDoc.title)}</h2>
                <p class="app-theme-1-muted" style="margin-bottom:16px">Content is redacted until temporary clearance is approved by the folder owner.</p>
                <button class="app-theme-1-btn is-warn" id="app-theme-1-kl-req">Request Read Access</button>
              </div>
            ` : activeDoc ? `
              <article class="app-theme-1-paper">
                <div class="app-theme-1-paper-kicker">${esc(activeDoc.folder)} · ${esc(activeDoc.cls)}</div>
                <h2>${esc(activeDoc.title)}</h2>
                <p>${esc(activeDoc.body).replace(esc(activeDoc.highlight), `<mark style="background:var(--p-hl);padding:0 3px;border-radius:3px">${esc(activeDoc.highlight)}</mark>`)}</p>
              </article>
            ` : ''}
          </div>
        </div>
      </div>
    `;

    root.querySelectorAll('[data-kl-cls]').forEach((b) => {
      b.addEventListener('click', () => { clsFilter = b.getAttribute('data-kl-cls'); draw(); });
    });
    root.querySelectorAll('[data-kl-doc]').forEach((b) => {
      b.addEventListener('click', () => { activeDocId = b.getAttribute('data-kl-doc'); draw(); });
    });
    root.querySelector('#app-theme-1-kl-req')?.addEventListener('click', () => {
      openModal({
        title: `Request Access to "${activeDoc.title}"`,
        bodyHtml: `<div class="app-theme-1-fld"><label class="app-theme-1-label">Business Justification</label><textarea class="app-theme-1-textarea" placeholder="Needed for Q1 tender preparation..."></textarea></div>`,
        confirmLabel: 'Send Request to Owner',
        confirmVariant: 'is-primary',
        onConfirm: () => {
          showToast('Access request dispatched to Action Inbox (Notifications)', { variant: 'ok' });
        },
      });
    });
  };

  draw();
}

import { esc, showToast, openModal } from '../../ui-helpers.js';
import { getState, saveState } from '../../store.js';

export function renderParameterSettings(root) {
  const state = getState();
  let draft = { ...state.settings };
  let activeCat = 'general'; // general | gateway | security | json | audit
  let revealSecret = false;
  let pingResult = null;

  const isDirty = () => JSON.stringify(draft) !== JSON.stringify(state.settings);

  const draw = () => {
    const dirty = isDirty();
    let jsonValid = true;
    try { JSON.parse(draft.jsonOverride); } catch { jsonValid = false; }

    root.innerHTML = `
      <div class="app-theme-1-enter app-theme-1-stack" data-review-target="app-theme-1-sample-parameter-settings" data-review-label="Sample: Parameter Settings">
        <div class="app-theme-1-panel-head">
          <div>
            <div class="app-theme-1-eyebrow">Sample 08 · Administration</div>
            <h1 class="app-theme-1-h1" style="margin-top:4px">Parameter Settings</h1>
            <p class="app-theme-1-panel-sub">Categorized settings, masked secrets with test ping, JSON validator, sticky dirty bar, and critical impact gate.</p>
          </div>
        </div>

        <div class="app-theme-1-grid">
          <div class="app-theme-1-span-3 app-theme-1-panel" style="padding:10px">
            <div class="app-theme-1-stack" style="gap:4px">
              ${[
                ['general', 'General & Shell'],
                ['gateway', 'AI Model Gateway'],
                ['security', 'Security & Egress'],
                ['json', 'JSON Override'],
                ['audit', `Change Audit (${draft.audit.length})`],
              ].map(([id, lbl]) => `
                <button class="app-theme-1-side-link" data-ps-cat="${id}" aria-current="${activeCat === id ? 'page' : 'false'}">${esc(lbl)}</button>
              `).join('')}
            </div>
          </div>

          <div class="app-theme-1-span-9 app-theme-1-panel">
            ${activeCat === 'general' ? `
              <h2 class="app-theme-1-h3" style="margin-bottom:14px">General &amp; Shell Defaults</h2>
              <div class="app-theme-1-fld">
                <label class="app-theme-1-label">Application Name</label>
                <input class="app-theme-1-input" id="app-theme-1-ps-name" value="${esc(draft.appName)}">
              </div>
              <div class="app-theme-1-fld">
                <label class="app-theme-1-label">Session Idle Timeout (${draft.sessionTimeoutMin} min)</label>
                <input class="app-theme-1-range" id="app-theme-1-ps-timeout" type="range" min="15" max="240" step="15" value="${draft.sessionTimeoutMin}">
              </div>
            ` : activeCat === 'gateway' ? `
              <h2 class="app-theme-1-h3" style="margin-bottom:14px">AI Model Gateway &amp; Secret Key</h2>
              <div class="app-theme-1-fld">
                <label class="app-theme-1-label">LiteLLM Base Endpoint</label>
                <input class="app-theme-1-input" id="app-theme-1-ps-gw" value="${esc(draft.gatewayUrl)}">
              </div>
              <div class="app-theme-1-fld">
                <label class="app-theme-1-label">Gateway API Token</label>
                <div class="app-theme-1-row">
                  <input class="app-theme-1-input app-theme-1-mono" id="app-theme-1-ps-key" type="${revealSecret ? 'text' : 'password'}" value="${esc(draft.apiKey)}" style="flex:1">
                  <button class="app-theme-1-btn is-sm" id="app-theme-1-ps-reveal">${revealSecret ? 'Hide' : 'Reveal'}</button>
                  <button class="app-theme-1-btn is-sm is-primary" id="app-theme-1-ps-ping">Test Connection</button>
                </div>
                ${pingResult ? `<div class="app-theme-1-stp is-ok" style="margin-top:8px"><i></i>${esc(pingResult)}</div>` : ''}
              </div>
            ` : activeCat === 'security' ? `
              <h2 class="app-theme-1-h3" style="margin-bottom:14px">Security &amp; Data Classification</h2>
              <div class="app-theme-1-fld">
                <label class="app-theme-1-switch">
                  <input type="checkbox" id="app-theme-1-ps-local" ${draft.enforceConfidentialLocalOnly ? 'checked' : ''}>
                  <span class="app-theme-1-switch-track"></span>
                  <span>Enforce Confidential workloads on local network only</span>
                </label>
                ${!draft.enforceConfidentialLocalOnly ? `<span class="app-theme-1-fld-err">Warning: Disabling local-only enforcement triggers security confirmation on Save.</span>` : ''}
              </div>
              <div class="app-theme-1-fld">
                <label class="app-theme-1-label">PII Redaction Policy</label>
                <select class="app-theme-1-select" id="app-theme-1-ps-pii">
                  <option value="strict" ${draft.piiRedactionMode === 'strict' ? 'selected' : ''}>Strict (HKID, Passport, Keys, Emails)</option>
                  <option value="standard" ${draft.piiRedactionMode === 'standard' ? 'selected' : ''}>Standard (Keys &amp; Tokens Only)</option>
                </select>
              </div>
            ` : activeCat === 'json' ? `
              <h2 class="app-theme-1-h3" style="margin-bottom:14px">Advanced JSON Policy Override</h2>
              <div class="app-theme-1-fld ${jsonValid ? '' : 'is-invalid'}">
                <label class="app-theme-1-label">Override Config</label>
                <textarea class="app-theme-1-textarea app-theme-1-mono" id="app-theme-1-ps-json" rows="7">${esc(draft.jsonOverride)}</textarea>
                ${!jsonValid ? `<span class="app-theme-1-fld-err">Invalid JSON syntax — fix before saving.</span>` : `<span class="app-theme-1-hint">Validated live against JSON parser.</span>`}
              </div>
            ` : `
              <h2 class="app-theme-1-h3" style="margin-bottom:14px">Settings Audit History</h2>
              <div class="app-theme-1-stack" style="gap:8px">
                ${draft.audit.map((a) => `<div class="app-theme-1-panel is-recessed" style="padding:10px 14px"><strong>${esc(a.change)}</strong><div class="app-theme-1-faint app-theme-1-mono" style="font-size:11.5px;margin-top:2px">${esc(a.at)} · ${esc(a.actor)}</div></div>`).join('')}
              </div>
            `}
          </div>
        </div>

        ${dirty ? `
          <div class="app-theme-1-dirty-bar">
            <span class="app-theme-1-stp is-warn"><i></i>Unsaved parameter changes</span>
            <div class="app-theme-1-spacer"></div>
            <button class="app-theme-1-btn is-sm is-ghost" id="app-theme-1-ps-discard">Discard</button>
            <button class="app-theme-1-btn is-sm is-primary" id="app-theme-1-ps-save" ${!jsonValid ? 'disabled' : ''}>Save Parameters</button>
          </div>
        ` : ''}
      </div>
    `;

    root.querySelectorAll('[data-ps-cat]').forEach((b) => {
      b.addEventListener('click', () => { activeCat = b.getAttribute('data-ps-cat'); draw(); });
    });

    root.querySelector('#app-theme-1-ps-name')?.addEventListener('input', (e) => { draft.appName = e.target.value; });
    root.querySelector('#app-theme-1-ps-name')?.addEventListener('change', draw);
    root.querySelector('#app-theme-1-ps-timeout')?.addEventListener('input', (e) => { draft.sessionTimeoutMin = Number(e.target.value); draw(); });
    root.querySelector('#app-theme-1-ps-gw')?.addEventListener('change', (e) => { draft.gatewayUrl = e.target.value; draw(); });
    root.querySelector('#app-theme-1-ps-key')?.addEventListener('change', (e) => { draft.apiKey = e.target.value; draw(); });
    root.querySelector('#app-theme-1-ps-reveal')?.addEventListener('click', () => { revealSecret = !revealSecret; draw(); });
    root.querySelector('#app-theme-1-ps-ping')?.addEventListener('click', () => {
      pingResult = `Connected to ${draft.gatewayUrl} · HTTP 200 · 34 ms`;
      draw();
      showToast('Model Gateway ping succeeded (34 ms)', { variant: 'ok' });
    });
    root.querySelector('#app-theme-1-ps-local')?.addEventListener('change', (e) => {
      draft.enforceConfidentialLocalOnly = e.target.checked; draw();
    });
    root.querySelector('#app-theme-1-ps-pii')?.addEventListener('change', (e) => {
      draft.piiRedactionMode = e.target.value; draw();
    });
    root.querySelector('#app-theme-1-ps-json')?.addEventListener('input', (e) => {
      draft.jsonOverride = e.target.value;
    });
    root.querySelector('#app-theme-1-ps-json')?.addEventListener('change', draw);

    root.querySelector('#app-theme-1-ps-discard')?.addEventListener('click', () => {
      draft = { ...state.settings };
      draw();
      showToast('Reverted unsaved settings', { variant: 'live' });
    });

    root.querySelector('#app-theme-1-ps-save')?.addEventListener('click', () => {
      const commitSave = () => {
        draft.audit.unshift({ at: new Date().toISOString().slice(0, 16).replace('T', ' '), actor: 'Tony NG', change: `Saved parameters (${activeCat})` });
        state.settings = { ...draft };
        saveState();
        draw();
        showToast('Parameters saved cleanly', { variant: 'ok' });
      };

      if (state.settings.enforceConfidentialLocalOnly && !draft.enforceConfidentialLocalOnly) {
        return openModal({
          title: 'Disable Confidential Local-Only Guard?',
          bodyHtml: '<p>Allowing Confidential data onto external cloud routes reduces privacy guarantees across all workspace agents.</p>',
          dangerImpact: ['All Confidential RAG pipelines may route to cloud fallback providers', 'Change is logged permanently in security audit trail'],
          confirmLabel: 'Confirm Risk & Save',
          confirmVariant: 'is-danger',
          onConfirm: commitSave,
        });
      }
      commitSave();
    });
  };

  draw();
}

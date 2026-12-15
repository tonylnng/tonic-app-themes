import { esc, icon, copyText, openDrawer } from '../ui-helpers.js';
import { SCENARIO_RENDERERS } from '../ai-demos/scenario-renderers.js';

export function renderAiScenarios(root, { scenariosData, focusedId = '' }) {
  let categoryFilter = 'all';
  let query = '';

  const openSpecDrawer = (s) => {
    openDrawer({
      title: `${s.code} · ${s.title}`,
      subtitle: `${s.category} · Target: ${s.reviewTargetId}`,
      bodyHtml: `
        <div class="app-theme-1-stack" style="gap:14px">
          <div class="app-theme-1-panel is-recessed">
            <div class="app-theme-1-eyebrow">Problem Solved</div>
            <p style="margin-top:6px;font-size:13.5px">${esc(s.problem)}</p>
          </div>
          <div>
            <strong style="display:block;margin-bottom:6px">UX Anatomy</strong>
            <ul style="margin-left:18px;font-size:13px;color:var(--ink2)">${s.anatomy.map((a) => `<li>${esc(a)}</li>`).join('')}</ul>
          </div>
          <div>
            <strong style="display:block;margin-bottom:6px">Signal Color Rules</strong>
            <dl class="app-theme-1-kv">${Object.entries(s.signalSemantics).map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>
          </div>
          <div class="app-theme-1-alert is-warn">
            <div>
              <strong>HITL &amp; Trust Guardrails:</strong>
              <ul style="margin:6px 0 0 18px;font-size:12.5px">${s.hitlGuardrails.map((g) => `<li>${esc(g)}</li>`).join('')}</ul>
            </div>
          </div>
          <div>
            <strong style="display:block;margin-bottom:4px">Responsive Guidance</strong>
            <p class="app-theme-1-muted" style="font-size:13px">${esc(s.responsiveNotes)}</p>
          </div>
          <div class="app-theme-1-sc-code" style="margin-top:0">
            <div class="app-theme-1-sc-code-head">
              <span>HTML PATTERN</span>
              <button class="app-theme-1-btn is-sm is-ghost" id="app-theme-1-ai-copy-html">${icon('app-theme-1-i-copy', 'is-sm')} Copy</button>
            </div>
            <pre>${esc(s.htmlPattern)}</pre>
          </div>
          <div class="app-theme-1-sc-code" style="margin-top:0">
            <div class="app-theme-1-sc-code-head">
              <span>JSON CONTRACT</span>
              <button class="app-theme-1-btn is-sm is-ghost" id="app-theme-1-ai-copy-json">${icon('app-theme-1-i-copy', 'is-sm')} Copy</button>
            </div>
            <pre>${esc(JSON.stringify(s.jsonContract, null, 2))}</pre>
          </div>
        </div>
      `,
      onMount: (drawer) => {
        drawer.querySelector('#app-theme-1-ai-copy-html')?.addEventListener('click', () => copyText(s.htmlPattern, `Copied ${s.code} HTML pattern`));
        drawer.querySelector('#app-theme-1-ai-copy-json')?.addEventListener('click', () => copyText(JSON.stringify(s.jsonContract, null, 2), `Copied ${s.code} JSON contract`));
      },
    });
  };

  const paintGrid = () => {
    const filtered = scenariosData.scenarios.filter((s) => {
      if (focusedId && s.id !== focusedId) return false;
      if (!focusedId && categoryFilter !== 'all' && s.category !== categoryFilter) return false;
      if (query.trim()) {
        const q = query.toLowerCase();
        return s.code.toLowerCase().includes(q) || s.title.toLowerCase().includes(q) || s.summary.toLowerCase().includes(q) || s.category.toLowerCase().includes(q);
      }
      return true;
    });

    const host = root.querySelector('#app-theme-1-ai-grid');
    if (filtered.length === 0) {
      host.innerHTML = `<div class="app-theme-1-empty"><strong>No matching AI scenarios</strong><button class="app-theme-1-btn is-sm" id="app-theme-1-ai-clear">Show All 20</button></div>`;
      host.querySelector('#app-theme-1-ai-clear')?.addEventListener('click', () => { categoryFilter = 'all'; query = ''; location.hash = '#/ai-scenarios'; });
      return;
    }

    host.innerHTML = `
      <div class="app-theme-1-grid">
        ${filtered.map((s) => `
          <article class="${focusedId ? 'app-theme-1-span-12' : 'app-theme-1-span-6'} app-theme-1-panel" data-review-target="${esc(s.reviewTargetId)}" data-review-label="${esc(s.code + ' ' + s.title)}">
            <div class="app-theme-1-panel-head" style="margin-bottom:10px">
              <div>
                <div class="app-theme-1-row" style="gap:6px;margin-bottom:4px">
                  <span class="app-theme-1-stp is-live"><i></i>${esc(s.code)}</span>
                  <span class="app-theme-1-faint" style="font-size:11.5px;font-weight:700">${esc(s.category)}</span>
                </div>
                <h2 class="app-theme-1-h3">${esc(s.title)}</h2>
                <p class="app-theme-1-panel-sub">${esc(s.summary)}</p>
              </div>
            </div>

            <div class="app-theme-1-panel is-recessed" style="padding:12px;margin-bottom:12px" id="app-theme-1-demo-mount-${esc(s.id)}"></div>

            <div class="app-theme-1-row" style="justify-content:space-between">
              <div class="app-theme-1-row" style="gap:4px">
                ${s.requiredComponents.slice(0, 3).map((c) => `<span class="app-theme-1-mono app-theme-1-faint" style="font-size:11px">.${esc(c)}</span>`).join('')}
              </div>
              <div class="app-theme-1-row" style="gap:6px">
                ${focusedId ? `<a class="app-theme-1-btn is-sm" href="#/ai-scenarios">← All 20 Scenarios</a>` : `<a class="app-theme-1-btn is-sm is-ghost" href="#/ai-scenarios/${esc(s.id)}">Focus</a>`}
                <button class="app-theme-1-btn is-sm is-primary" data-ai-spec="${esc(s.id)}">UX Spec &amp; JSON</button>
              </div>
            </div>
          </article>
        `).join('')}
      </div>
    `;

    for (const s of filtered) {
      const mount = host.querySelector(`#app-theme-1-demo-mount-${s.id}`);
      const fn = SCENARIO_RENDERERS[s.id];
      if (mount && fn) fn(mount);
    }

    host.querySelectorAll('[data-ai-spec]').forEach((b) => {
      b.addEventListener('click', () => {
        const sc = scenariosData.scenarios.find((x) => x.id === b.getAttribute('data-ai-spec'));
        if (sc) openSpecDrawer(sc);
      });
    });
  };

  root.innerHTML = `
    <div class="app-theme-1-enter app-theme-1-stack">
      <div class="app-theme-1-panel-head" data-review-target="app-theme-1-ai-hub-header" data-review-label="20 AI Scenarios Hub">
        <div>
          <div class="app-theme-1-eyebrow">Reference Section · 20 AI UX Scenarios</div>
          <h1 class="app-theme-1-h1" style="margin-top:4px">All-Around AI UX Pattern Catalog (AI-01 – AI-20)</h1>
          <p class="app-theme-1-lede" style="margin-top:4px">Interactive Signal mini-UIs, HITL guardrails, and agent-readable blueprints synced to <code class="app-theme-1-mono">data/ai-scenarios.json</code> &amp; <code class="app-theme-1-mono">docs/ai-scenarios/</code>.</p>
        </div>
        <a class="app-theme-1-btn is-sm" href="/docs/ai-scenarios/INDEX.md" target="_blank" rel="noopener">Open INDEX.md</a>
      </div>

      ${!focusedId ? `
        <div class="app-theme-1-sc-subnav">
          <input class="app-theme-1-input" id="app-theme-1-ai-q" type="search" placeholder="Search 20 AI scenarios..." style="max-width:260px" value="${esc(query)}">
          <div class="app-theme-1-row" style="gap:6px">
            <button class="app-theme-1-chip" data-ai-cat="all" aria-pressed="true">All (20)</button>
            ${scenariosData.categories.map((c) => `<button class="app-theme-1-chip" data-ai-cat="${esc(c)}" aria-pressed="false">${esc(c)}</button>`).join('')}
          </div>
        </div>
      ` : ''}

      <div id="app-theme-1-ai-grid"></div>
    </div>
  `;

  root.querySelector('#app-theme-1-ai-q')?.addEventListener('input', (e) => { query = e.target.value; paintGrid(); });
  root.querySelectorAll('[data-ai-cat]').forEach((b) => {
    b.addEventListener('click', () => {
      categoryFilter = b.getAttribute('data-ai-cat');
      root.querySelectorAll('[data-ai-cat]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      paintGrid();
    });
  });

  paintGrid();
}

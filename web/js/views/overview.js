import { esc, icon, copyText } from '../ui-helpers.js';

export function renderOverview(root, { pages, scenarios }) {
  const adoptSnippet = `<link rel="stylesheet" href="https://app-theme.toniclab.ai/themes/app-theme-1/css/app-theme-1-all.css">
<html lang="en" data-theme="dark" data-shell="dock" data-density="comfortable">
<body class="app-theme-1-body">
  <button class="app-theme-1-btn is-primary">Save</button>
</body>`;

  root.innerHTML = `
    <div class="app-theme-1-enter app-theme-1-stack">
      <section class="app-theme-1-sc-hero" data-review-target="app-theme-1-overview-hero" data-review-label="Overview Hero">
        <div class="app-theme-1-eyebrow">app-theme-1 · Opus 5.5 Signal Design System</div>
        <h1 class="app-theme-1-h1" style="margin:10px 0">Colour carries meaning, never decoration.</h1>
        <p class="app-theme-1-lede">Standardized framework-agnostic UI kit for TonicLab enterprise web, responsive tools, and AI-native workflows. Built in 100% Vanilla HTML, CSS, and ES Modules with dual Dock/Sidebar shells, dark/light surfaces, invariant warm editorial paper, and 20 interactive AI UX scenarios.</p>
        <div class="app-theme-1-row" style="margin-top:18px">
          <a class="app-theme-1-btn is-primary" href="#/samples/master-maintenance">${icon('app-theme-1-i-layers', 'is-sm')} Explore 11 Sample Pages</a>
          <a class="app-theme-1-btn" href="#/ai-scenarios">${icon('app-theme-1-i-sparkles', 'is-sm')} Browse 20 AI Scenarios</a>
          <a class="app-theme-1-btn" href="#/elements">${icon('app-theme-1-i-grid', 'is-sm')} UI Element Catalog</a>
          <a class="app-theme-1-btn is-ghost" href="/AGENTS.md" target="_blank" rel="noopener">AGENTS.md</a>
          <a class="app-theme-1-btn is-ghost" href="/llms.txt" target="_blank" rel="noopener">llms.txt</a>
        </div>
      </section>

      <section class="app-theme-1-kpis" data-review-target="app-theme-1-overview-metrics" data-review-label="System Metrics">
        <div class="app-theme-1-kpi">
          <div class="app-theme-1-kpi-lbl">UI Components</div>
          <div class="app-theme-1-kpi-val">6 Families</div>
          <div class="app-theme-1-kpi-delta app-theme-1-yes">100% .app-theme-1-* prefixed</div>
        </div>
        <div class="app-theme-1-kpi">
          <div class="app-theme-1-kpi-lbl">Sample Pages</div>
          <div class="app-theme-1-kpi-val">${pages.length} Live Apps</div>
          <div class="app-theme-1-kpi-delta">CRUD, Header+Details, Kanban, Scheduler, Editor</div>
        </div>
        <div class="app-theme-1-kpi">
          <div class="app-theme-1-kpi-lbl">AI UX Scenarios</div>
          <div class="app-theme-1-kpi-val">${scenarios.length} Interactive</div>
          <div class="app-theme-1-kpi-delta app-theme-1-live">5 Categories · JSON + MD specs</div>
        </div>
        <div class="app-theme-1-kpi">
          <div class="app-theme-1-kpi-lbl">Runtime Deps</div>
          <div class="app-theme-1-kpi-val">0 Packages</div>
          <div class="app-theme-1-kpi-delta">Pure Vanilla HTML + CSS + Node 22</div>
        </div>
      </section>

      <section class="app-theme-1-panel" data-review-target="app-theme-1-overview-principles" data-review-label="Signal Do vs Don't">
        <div class="app-theme-1-panel-head">
          <div>
            <h2 class="app-theme-1-h2">Signal Laws — Visual Do vs. Don't</h2>
            <p class="app-theme-1-panel-sub">Standard rules enforced by AGENTS.md and automated prefix/token checks.</p>
          </div>
        </div>
        <div class="app-theme-1-sc-do-dont">
          <div class="app-theme-1-alert is-ok">
            <div>
              <strong>DO: Semantic Restraint &amp; Warm Paper</strong>
              <p class="app-theme-1-muted" style="margin-top:4px;font-size:13px">Keep primary buttons monochrome (<code>--brand</code>). Reserve Mint/Saffron/Coral strictly for verified, warning, and destructive/blocked states. Place long-form AI prose on Warm Paper (<code>#f7f4ec</code>).</p>
            </div>
          </div>
          <div class="app-theme-1-alert is-bad">
            <div>
              <strong>DON'T: Decorative Neon or Blind Deletes</strong>
              <p class="app-theme-1-muted" style="margin-top:4px;font-size:13px">Never put purple glows on dark cards, never draw background grid meshes behind reading prose, and never ask bare "Are you sure?" without blast-radius impact details.</p>
            </div>
          </div>
        </div>
      </section>

      <section class="app-theme-1-grid">
        <div class="app-theme-1-span-7 app-theme-1-panel" data-review-target="app-theme-1-overview-samples" data-review-label="Sample Pages Directory">
          <div class="app-theme-1-panel-head">
            <div>
              <h2 class="app-theme-1-h2">11 Functional Sample Pages</h2>
              <p class="app-theme-1-panel-sub">Click any workspace pattern to test live interactions across Desktop, Tablet &amp; Mobile.</p>
            </div>
          </div>
          <div class="app-theme-1-grid" style="gap:10px">
            ${pages.map((p) => `
              <a class="app-theme-1-span-6 app-theme-1-panel is-recessed" href="${esc(p.route)}" style="padding:12px;display:flex;gap:10px;align-items:flex-start;color:var(--ink)">
                <span class="app-theme-1-glyph is-sm" style="--agent-c:var(--live)">${icon(p.icon, 'is-sm')}</span>
                <div style="min-width:0">
                  <strong style="display:block;font-size:13.5px">${esc(p.title)}</strong>
                  <span class="app-theme-1-faint" style="font-size:11.5px;display:block;margin-top:2px">${esc(p.category)}</span>
                </div>
              </a>
            `).join('')}
          </div>
        </div>

        <div class="app-theme-1-span-5 app-theme-1-panel" data-review-target="app-theme-1-overview-adopt" data-review-label="Agent & App Adoption">
          <div class="app-theme-1-panel-head">
            <div>
              <h2 class="app-theme-1-h2">Adopt in Any App</h2>
              <p class="app-theme-1-panel-sub">Drop-in CSS + machine-readable specs for any coding agent.</p>
            </div>
          </div>
          <div class="app-theme-1-sc-code" style="margin-top:0">
            <div class="app-theme-1-sc-code-head">
              <span>HTML DROP-IN</span>
              <button class="app-theme-1-btn is-sm is-ghost" id="app-theme-1-copy-adopt">${icon('app-theme-1-i-copy', 'is-sm')} Copy</button>
            </div>
            <pre>${esc(adoptSnippet)}</pre>
          </div>
          <div class="app-theme-1-row" style="margin-top:12px">
            <a class="app-theme-1-btn is-sm" href="/manifest.json" target="_blank" rel="noopener">manifest.json</a>
            <a class="app-theme-1-btn is-sm" href="/tokens/signal.tokens.json" target="_blank" rel="noopener">signal.tokens.json</a>
            <a class="app-theme-1-btn is-sm" href="/themes/app-theme-1/css/app-theme-1-all.css" target="_blank" rel="noopener">app-theme-1-all.css</a>
          </div>
        </div>
      </section>
    </div>
  `;

  root.querySelector('#app-theme-1-copy-adopt')?.addEventListener('click', () => {
    copyText(adoptSnippet, 'HTML drop-in snippet copied');
  });
}

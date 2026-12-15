import { esc, copyText } from '../ui-helpers.js';

export function renderFoundations(root, { tokens }) {
  const darkEntries = Object.entries(tokens.color.dark);
  const paperEntries = Object.entries(tokens.color.paper);
  const agentEntries = Object.entries(tokens.color.agentsDark);

  const iconIds = [
    'app-theme-1-i-home', 'app-theme-1-i-palette', 'app-theme-1-i-grid', 'app-theme-1-i-layers',
    'app-theme-1-i-sparkles', 'app-theme-1-i-sun', 'app-theme-1-i-moon', 'app-theme-1-i-shield',
    'app-theme-1-i-search', 'app-theme-1-i-plus', 'app-theme-1-i-edit', 'app-theme-1-i-trash',
    'app-theme-1-i-warn', 'app-theme-1-i-check', 'app-theme-1-i-lock', 'app-theme-1-i-calendar',
    'app-theme-1-i-kanban', 'app-theme-1-i-doc', 'app-theme-1-i-bell', 'app-theme-1-i-flow',
    'app-theme-1-i-sliders', 'app-theme-1-i-folder', 'app-theme-1-i-server', 'app-theme-1-i-pin',
  ];

  const swatchCard = (name, def) => `
    <button type="button" class="app-theme-1-sc-swatch" data-copy-var="var(${esc(def.$cssVar)})">
      <div class="app-theme-1-sc-swatch-chip" style="background:var(${esc(def.$cssVar)})"></div>
      <div class="app-theme-1-sc-swatch-meta">
        <b>${esc(def.$cssVar)}</b>
        <span>${esc(def.$value)}</span>
        ${def.$description ? `<span>${esc(def.$description)}</span>` : ''}
      </div>
    </button>
  `;

  root.innerHTML = `
    <div class="app-theme-1-enter app-theme-1-stack">
      <div data-review-target="app-theme-1-foundations-header" data-review-label="Foundations Header">
        <div class="app-theme-1-eyebrow">Foundations · Click Any Swatch to Copy CSS Token</div>
        <h1 class="app-theme-1-h1" style="margin-top:6px">Tokens, Typography (Latin + 繁體中文) &amp; Icons</h1>
        <p class="app-theme-1-lede" style="margin-top:6px">Every surface, signal hue, agent glyph, radius, and CJK-ready font token synchronized directly with <code class="app-theme-1-mono">tokens/signal.tokens.json</code>.</p>
      </div>

      <section class="app-theme-1-panel" data-review-target="app-theme-1-foundations-colors" data-review-label="Color Tokens">
        <h2 class="app-theme-1-h2" style="margin-bottom:12px">Core Surface, Signal &amp; Classification Tokens (Live Theme Active)</h2>
        <div class="app-theme-1-sc-swatch-grid">
          ${darkEntries.map(([k, def]) => swatchCard(k, def)).join('')}
        </div>

        <h3 class="app-theme-1-h3" style="margin:22px 0 10px">Invariant Warm Editorial Paper Tokens</h3>
        <div class="app-theme-1-sc-swatch-grid">
          ${paperEntries.map(([k, def]) => swatchCard(k, def)).join('')}
        </div>

        <h3 class="app-theme-1-h3" style="margin:22px 0 10px">Agent Identity Palette</h3>
        <div class="app-theme-1-row">
          ${agentEntries.map(([k, def]) => `
            <button type="button" class="app-theme-1-chip" data-copy-var="var(${esc(def.$cssVar)})">
              <span class="app-theme-1-glyph is-sm" style="--agent-c:var(${esc(def.$cssVar)})">${esc(k.slice(0, 2).toUpperCase())}</span>
              <span class="app-theme-1-mono">${esc(def.$cssVar)}</span>
            </button>
          `).join('')}
        </div>
      </section>

      <section class="app-theme-1-panel" data-review-target="app-theme-1-foundations-type" data-review-label="Typography & CJK">
        <h2 class="app-theme-1-h2" style="margin-bottom:12px">Typography Scale &amp; Bilingual EN / 繁體中文 Specimen</h2>
        <div class="app-theme-1-grid">
          <div class="app-theme-1-span-6 app-theme-1-stack" style="gap:12px">
            <div class="app-theme-1-panel is-recessed">
              <div class="app-theme-1-eyebrow">--display · Headings</div>
              <div class="app-theme-1-h1" style="margin-top:6px">Precision Workspace 精密工作區</div>
            </div>
            <div class="app-theme-1-panel is-recessed">
              <div class="app-theme-1-eyebrow">--text · Operational UI</div>
              <p style="margin-top:6px">Standardized operational clarity across desktop and mobile. 支援繁體中文介面排版與高可讀性對比。</p>
            </div>
            <div class="app-theme-1-panel is-recessed">
              <div class="app-theme-1-eyebrow">--mono · Tabular Telemetry</div>
              <div class="app-theme-1-mono" style="margin-top:6px">PO-2026-0418 · HKD 84,960.00 · 38.4 ms · 98.4% SLA</div>
            </div>
          </div>
          <div class="app-theme-1-span-6">
            <article class="app-theme-1-paper" style="height:100%">
              <div class="app-theme-1-paper-kicker">--serif · Editorial Warm Paper</div>
              <h3>Bilingual Briefing Specimen 雙語簡報範例</h3>
              <p>All AI-synthesized briefings, contracts, and rich HTML drafts sit on invariant warm paper (<code class="app-theme-1-mono">#f7f4ec</code>) so operators read complex material without dark-mode eye strain.</p>
              <p style="margin-bottom:0">系統會自動保留來源引用標記與修訂紀錄，確保人機協作過程完全透明且可追溯。</p>
            </article>
          </div>
        </div>
      </section>

      <section class="app-theme-1-panel" data-review-target="app-theme-1-foundations-icons" data-review-label="Unified SVG Icon Sprite">
        <h2 class="app-theme-1-h2" style="margin-bottom:12px">SVG Icon Sprite (<code class="app-theme-1-mono">#app-theme-1-i-*</code>)</h2>
        <div class="app-theme-1-row">
          ${iconIds.map((id) => `
            <button type="button" class="app-theme-1-btn is-sm" data-copy-var="#${esc(id)}">
              <svg class="app-theme-1-ico is-sm"><use href="#${esc(id)}"/></svg>
              <span class="app-theme-1-mono">${esc(id.replace('app-theme-1-i-', ''))}</span>
            </button>
          `).join('')}
        </div>
      </section>
    </div>
  `;

  root.querySelectorAll('[data-copy-var]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const val = btn.getAttribute('data-copy-var');
      copyText(val, `Copied ${val}`);
    });
  });
}

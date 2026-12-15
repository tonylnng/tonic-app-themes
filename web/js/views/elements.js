import { esc, icon, copyText, showToast, openModal } from '../ui-helpers.js';

export function renderElements(root, { components }) {
  let activeGroupId = 'all';
  let search = '';
  let stateMode = 'live'; // live | skeleton | empty

  const renderBody = () => {
    const groups = components.groups.filter((g) => activeGroupId === 'all' || g.id === activeGroupId);
    const listHtml = groups.map((g) => {
      const items = g.items.filter((item) => {
        if (!search.trim()) return true;
        const q = search.toLowerCase();
        return item.name.toLowerCase().includes(q) || item.summary.toLowerCase().includes(q) || g.title.toLowerCase().includes(q);
      });
      if (!items.length) return '';

      return `
        <section class="app-theme-1-panel" data-review-target="${esc(g.reviewTargetId)}" data-review-label="${esc(g.title)}">
          <div class="app-theme-1-panel-head">
            <div>
              <h2 class="app-theme-1-h2">${esc(g.title)}</h2>
              <p class="app-theme-1-panel-sub">${esc(g.description)}</p>
            </div>
            <a class="app-theme-1-btn is-sm is-ghost" href="/${esc(g.docPath)}" target="_blank" rel="noopener">Spec MD</a>
          </div>
          <div class="app-theme-1-stack">
            ${items.map((item) => `
              <div class="app-theme-1-panel is-recessed">
                <div class="app-theme-1-panel-head" style="margin-bottom:10px">
                  <div>
                    <strong style="font-size:15px">${esc(item.name)}</strong>
                    <p class="app-theme-1-panel-sub">${esc(item.summary)}</p>
                  </div>
                  <div class="app-theme-1-row">
                    ${item.states.map((st) => `<span class="app-theme-1-stp is-off">${esc(st)}</span>`).join('')}
                  </div>
                </div>

                <div class="app-theme-1-panel" style="margin-bottom:10px" data-el-preview="${esc(item.id)}">
                  ${stateMode === 'skeleton' ? `
                    <div class="app-theme-1-stack" style="gap:8px">
                      <div class="app-theme-1-skel" style="width:42%"></div>
                      <div class="app-theme-1-skel" style="width:88%"></div>
                      <div class="app-theme-1-skel" style="width:65%"></div>
                    </div>
                  ` : stateMode === 'empty' ? `
                    <div class="app-theme-1-empty">
                      <strong>No matching items in this state</strong>
                      <span class="app-theme-1-faint">Reset filters or create a new record to populate this component.</span>
                    </div>
                  ` : item.html}
                </div>

                <div class="app-theme-1-alert is-live" style="padding:8px 12px;font-size:12.5px">
                  <div><strong>Signal Rule:</strong> ${esc(item.signalRules)}</div>
                </div>

                <details class="app-theme-1-sc-code">
                  <summary class="app-theme-1-sc-code-head" style="cursor:pointer;list-style:none">
                    <span>HTML SNIPPET · ${esc(item.id)}</span>
                    <button type="button" class="app-theme-1-btn is-sm is-ghost" data-copy-snippet="${esc(item.id)}">${icon('app-theme-1-i-copy', 'is-sm')} Copy HTML</button>
                  </summary>
                  <pre>${esc(item.html)}</pre>
                </details>
              </div>
            `).join('')}
          </div>
        </section>
      `;
    }).join('');

    const stage = root.querySelector('#app-theme-1-el-list');
    stage.innerHTML = listHtml || `<div class="app-theme-1-empty"><strong>No matching UI elements</strong><button class="app-theme-1-btn is-sm" id="app-theme-1-el-reset">Clear Search</button></div>`;

    stage.querySelector('#app-theme-1-el-reset')?.addEventListener('click', () => {
      search = '';
      activeGroupId = 'all';
      renderElements(root, { components });
    });

    stage.querySelectorAll('[data-copy-snippet]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const id = btn.getAttribute('data-copy-snippet');
        for (const g of components.groups) {
          const found = g.items.find((i) => i.id === id);
          if (found) copyText(found.html, `Copied ${found.name} HTML`);
        }
      });
    });

    // Interactive wiring inside live preview widgets
    stage.querySelectorAll('.app-theme-1-seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const grp = btn.closest('.app-theme-1-seg');
        grp?.querySelectorAll('.app-theme-1-seg-btn').forEach((b) => b.setAttribute('aria-pressed', 'false'));
        btn.setAttribute('aria-pressed', 'true');
      });
    });

    stage.querySelectorAll('.app-theme-1-chip').forEach((btn) => {
      btn.addEventListener('click', () => {
        const cur = btn.getAttribute('aria-pressed') === 'true';
        btn.setAttribute('aria-pressed', cur ? 'false' : 'true');
      });
    });

    stage.querySelectorAll('.app-theme-1-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        const bar = btn.closest('.app-theme-1-tabs');
        bar?.querySelectorAll('.app-theme-1-tab').forEach((b) => b.setAttribute('aria-selected', 'false'));
        btn.setAttribute('aria-selected', 'true');
      });
    });

    stage.querySelectorAll('.app-theme-1-claim').forEach((c) => {
      c.addEventListener('click', () => {
        c.classList.toggle('is-active');
        showToast('Claim highlight toggled — matches AI-01 grounded citation pattern', { variant: 'live' });
      });
    });
  };

  root.innerHTML = `
    <div class="app-theme-1-enter app-theme-1-stack">
      <div class="app-theme-1-panel-head" data-review-target="app-theme-1-elements-header" data-review-label="Elements Header">
        <div>
          <div class="app-theme-1-eyebrow">Interactive UI Element Catalog</div>
          <h1 class="app-theme-1-h1" style="margin-top:6px">Standardized Webapp &amp; Responsive Elements</h1>
          <p class="app-theme-1-lede" style="margin-top:6px">Every component rendered live using <code class="app-theme-1-mono">app-theme-1-all.css</code> with interactive state previews and copy-ready HTML.</p>
        </div>
        <div class="app-theme-1-row">
          <button class="app-theme-1-btn is-sm is-danger-soft" id="app-theme-1-el-demo-delete">Test Impact Delete Dialog</button>
          <button class="app-theme-1-btn is-sm" id="app-theme-1-el-demo-toast">Test Undo Toast</button>
        </div>
      </div>

      <div class="app-theme-1-sc-subnav">
        <input class="app-theme-1-input" id="app-theme-1-el-search" type="search" placeholder="Search elements (button, table, modal, paper...)" style="max-width:290px" value="${esc(search)}">
        <div class="app-theme-1-seg" role="group" aria-label="Preview State">
          <button class="app-theme-1-seg-btn" data-st="live" aria-pressed="true">Live</button>
          <button class="app-theme-1-seg-btn" data-st="skeleton" aria-pressed="false">Skeleton</button>
          <button class="app-theme-1-seg-btn" data-st="empty" aria-pressed="false">Empty</button>
        </div>
        <div class="app-theme-1-row" style="gap:6px">
          <button class="app-theme-1-chip" data-grp="all" aria-pressed="true">All (6)</button>
          ${components.groups.map((g) => `<button class="app-theme-1-chip" data-grp="${esc(g.id)}" aria-pressed="false">${esc(g.title)}</button>`).join('')}
        </div>
      </div>

      <div id="app-theme-1-el-list" class="app-theme-1-stack"></div>
    </div>
  `;

  root.querySelector('#app-theme-1-el-search')?.addEventListener('input', (e) => {
    search = e.target.value;
    renderBody();
  });

  root.querySelectorAll('[data-st]').forEach((btn) => {
    btn.addEventListener('click', () => {
      stateMode = btn.getAttribute('data-st');
      root.querySelectorAll('[data-st]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      renderBody();
    });
  });

  root.querySelectorAll('[data-grp]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeGroupId = btn.getAttribute('data-grp');
      root.querySelectorAll('[data-grp]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      renderBody();
    });
  });

  root.querySelector('#app-theme-1-el-demo-toast')?.addEventListener('click', () => {
    showToast('Record archived cleanly.', { variant: 'ok', actionLabel: 'Undo', onAction: () => showToast('Archive reverted.', { variant: 'live' }) });
  });

  root.querySelector('#app-theme-1-el-demo-delete')?.addEventListener('click', () => {
    openModal({
      title: 'Delete Vendor VND-101?',
      bodyHtml: '<p>Removing <strong>Tonic Compute HK Ltd</strong> affects active procurement pipelines.</p>',
      dangerImpact: ['4 linked Purchase Orders reference VND-101', '2 AI Gateway procurement routes will fallback to manual review'],
      requireCode: 'VND-101',
      secondaryLabel: 'Safe Archive Instead',
      onSecondary: () => showToast('Archived safely (recoverable)', { variant: 'ok', actionLabel: 'Undo', onAction: () => showToast('Restored VND-101', { variant: 'live' }) }),
      confirmLabel: 'Delete Permanently',
      confirmVariant: 'is-danger',
      onConfirm: () => showToast('Permanent delete confirmed (demo only)', { variant: 'warn' }),
    });
  });

  renderBody();
}

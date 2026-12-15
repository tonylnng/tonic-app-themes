import { esc, icon, closeOverlays, showToast } from './ui-helpers.js';
import { getState, saveState } from './store.js';
import { refreshComments, renderBadges, toggleReviewMode, initReviewDelegation, openReviewDrawer } from './review-overlay.js';
import { renderOverview } from './views/overview.js';
import { renderFoundations } from './views/foundations.js';
import { renderElements } from './views/elements.js';
import { renderAiScenarios } from './views/ai-scenarios.js';

import { renderMasterMaintenance } from './views/samples/master-maintenance.js';
import { renderHeaderDetails } from './views/samples/header-details.js';
import { renderKanban } from './views/samples/kanban.js';
import { renderScheduler } from './views/samples/scheduler.js';
import { renderHtmlEditor } from './views/samples/html-editor.js';
import { renderNotifications, syncOrbCount, openActionInboxDrawer } from './views/samples/notifications.js';
import { renderAiAgentDesigner } from './views/samples/ai-agent-designer.js';
import { renderParameterSettings } from './views/samples/parameter-settings.js';
import { renderAuthRbac } from './views/samples/auth-rbac.js';
import { renderDashboardReport } from './views/samples/dashboard-report.js';
import { renderKnowledgeLibrary } from './views/samples/knowledge-library.js';

const SAMPLE_RENDERERS = {
  'master-maintenance': renderMasterMaintenance,
  'header-details': renderHeaderDetails,
  'kanban': renderKanban,
  'scheduler': renderScheduler,
  'html-editor': renderHtmlEditor,
  'notifications': renderNotifications,
  'ai-agent-designer': renderAiAgentDesigner,
  'parameter-settings': renderParameterSettings,
  'auth-rbac': renderAuthRbac,
  'dashboard-report': renderDashboardReport,
  'knowledge-library': renderKnowledgeLibrary,
};

let datasets = null;

async function loadDatasets() {
  const [tokens, components, pages, aiScenarios] = await Promise.all([
    fetch('/tokens/signal.tokens.json').then((r) => r.json()),
    fetch('/data/components.json').then((r) => r.json()),
    fetch('/data/pages.json').then((r) => r.json()),
    fetch('/data/ai-scenarios.json').then((r) => r.json()),
  ]);
  datasets = { tokens, components, pages, aiScenarios };
}

async function injectSprite() {
  try {
    const svgText = await fetch('/themes/app-theme-1/icons/app-theme-1-icons.svg').then((r) => r.text());
    const host = document.getElementById('app-theme-1-sprite-host');
    if (host) host.innerHTML = svgText;
  } catch {
    // non-fatal
  }
}

function applyPrefs() {
  const { prefs } = getState();
  const root = document.documentElement;
  root.setAttribute('data-theme', prefs.theme);
  root.setAttribute('data-shell', prefs.shell);
  root.setAttribute('data-density', prefs.density);
  root.setAttribute('data-sidebar-collapsed', String(Boolean(prefs.sidebarCollapsed)));
  if (prefs.brand === 'mono') root.removeAttribute('data-brand');
  else root.setAttribute('data-brand', prefs.brand);

  const frame = document.getElementById('app-theme-1-viewport-frame');
  if (frame) frame.setAttribute('data-preview-viewport', prefs.viewport);

  // Sync control widgets
  document.querySelectorAll('.app-theme-1-thsw-opt').forEach((opt) => {
    opt.classList.toggle('is-active', opt.getAttribute('data-th') === prefs.theme);
  });
  document.getElementById('app-theme-1-theme-btn')?.setAttribute('aria-checked', String(prefs.theme === 'dark'));
  document.querySelectorAll('[data-shell-set]').forEach((btn) => {
    btn.setAttribute('aria-pressed', String(btn.getAttribute('data-shell-set') === prefs.shell));
  });
  const dSel = document.getElementById('app-theme-1-density-sel');
  if (dSel) dSel.value = prefs.density;
  const bSel = document.getElementById('app-theme-1-brand-sel');
  if (bSel) bSel.value = prefs.brand;
  const vSel = document.getElementById('app-theme-1-viewport-sel');
  if (vSel) vSel.value = prefs.viewport;
}

function buildSidebarNav() {
  const host = document.getElementById('app-theme-1-sidebar-nav');
  if (!host || !datasets) return;
  const cur = location.hash || '#/overview';

  host.innerHTML = `
    <div class="app-theme-1-side-group">
      <div class="app-theme-1-side-label">System</div>
      <a class="app-theme-1-side-link" href="#/overview" aria-current="${cur === '#/overview' ? 'page' : 'false'}">${icon('app-theme-1-i-home', 'is-sm')}<span>Overview</span></a>
      <a class="app-theme-1-side-link" href="#/foundations" aria-current="${cur === '#/foundations' ? 'page' : 'false'}">${icon('app-theme-1-i-palette', 'is-sm')}<span>Foundations</span></a>
      <a class="app-theme-1-side-link" href="#/elements" aria-current="${cur === '#/elements' ? 'page' : 'false'}">${icon('app-theme-1-i-grid', 'is-sm')}<span>Element Catalog</span><span class="app-theme-1-side-badge">6</span></a>
      <a class="app-theme-1-side-link" href="#/ai-scenarios" aria-current="${cur.startsWith('#/ai-scenarios') ? 'page' : 'false'}">${icon('app-theme-1-i-sparkles', 'is-sm')}<span>AI Scenarios</span><span class="app-theme-1-side-badge">20</span></a>
    </div>
    <div class="app-theme-1-side-group">
      <div class="app-theme-1-side-label">11 Sample Pages</div>
      ${datasets.pages.pages.map((p) => `
        <a class="app-theme-1-side-link" href="${esc(p.route)}" aria-current="${cur === p.route ? 'page' : 'false'}">${icon(p.icon, 'is-sm')}<span>${esc(p.title)}</span></a>
      `).join('')}
    </div>
  `;

  host.querySelectorAll('a').forEach((a) => {
    a.addEventListener('click', () => document.documentElement.removeAttribute('data-sidebar-open'));
  });
}

function renderSampleSubnav(activeSlug) {
  const wrap = document.getElementById('app-theme-1-view-root');
  if (!wrap || !datasets) return;
  const bar = document.createElement('div');
  bar.className = 'app-theme-1-sc-subnav';
  bar.innerHTML = `<span class="app-theme-1-eyebrow" style="margin-right:4px">Samples</span>` + datasets.pages.pages.map((p) => `
    <a class="app-theme-1-chip ${p.slug === activeSlug ? 'is-active' : ''}" href="${esc(p.route)}">${esc(p.title)}</a>
  `).join('');
  wrap.prepend(bar);
}

function updateChrome(routeGroup, crumbs) {
  document.querySelectorAll('#app-theme-1-dock [data-route]').forEach((btn) => {
    btn.setAttribute('aria-current', btn.getAttribute('data-route') === routeGroup ? 'page' : 'false');
  });
  const crumbsEl = document.getElementById('app-theme-1-crumbs');
  if (crumbsEl) {
    crumbsEl.innerHTML = crumbs.map((c, idx) => idx === crumbs.length - 1
      ? `<span>/</span><span class="app-theme-1-current">${esc(c.label)}</span>`
      : `<a href="${esc(c.href)}">${esc(c.label)}</a>`
    ).join('');
  }
  buildSidebarNav();
}

function route() {
  if (!datasets) return;
  const hash = location.hash || '#/overview';
  const root = document.getElementById('app-theme-1-view-root');
  closeOverlays();

  if (hash === '#/foundations') {
    updateChrome('foundations', [{ label: 'Overview', href: '#/overview' }, { label: 'Foundations' }]);
    renderFoundations(root, { tokens: datasets.tokens });
  } else if (hash === '#/elements') {
    updateChrome('elements', [{ label: 'Overview', href: '#/overview' }, { label: 'Element Catalog' }]);
    renderElements(root, { components: datasets.components });
  } else if (hash.startsWith('#/ai-scenarios')) {
    const id = hash.split('/')[2] || '';
    const found = datasets.aiScenarios.scenarios.find((s) => s.id === id);
    updateChrome('ai-scenarios', [{ label: 'Overview', href: '#/overview' }, { label: 'AI Scenarios (20)', href: '#/ai-scenarios' }, ...(found ? [{ label: found.code }] : [])]);
    renderAiScenarios(root, { scenariosData: datasets.aiScenarios, focusedId: id });
  } else if (hash.startsWith('#/samples/')) {
    const slug = hash.replace('#/samples/', '');
    const pageMeta = datasets.pages.pages.find((p) => p.slug === slug) || datasets.pages.pages[0];
    updateChrome('samples', [{ label: 'Overview', href: '#/overview' }, { label: 'Samples', href: '#/samples/master-maintenance' }, { label: pageMeta.title }]);
    const fn = SAMPLE_RENDERERS[pageMeta.slug];
    if (fn) fn(root);
    renderSampleSubnav(pageMeta.slug);
  } else {
    updateChrome('overview', [{ label: 'app-theme-1 · Overview' }]);
    renderOverview(root, { pages: datasets.pages.pages, scenarios: datasets.aiScenarios.scenarios });
  }

  renderBadges();
  window.scrollTo({ top: 0, behavior: 'auto' });
}

function openCommandPalette() {
  if (!datasets) return;
  const cmd = document.getElementById('app-theme-1-cmd');
  const items = [
    { group: 'Core', label: 'Overview & Design Principles', keywords: 'home philosophy signal', href: '#/overview' },
    { group: 'Core', label: 'Foundations: Tokens, CJK Type & Icons', keywords: 'colors swatches typography', href: '#/foundations' },
    { group: 'Core', label: 'Interactive UI Element Catalog', keywords: 'elements components buttons forms tables', href: '#/elements' },
    { group: 'Core', label: 'All 20 AI UX Scenarios', keywords: 'ai scenarios catalog', href: '#/ai-scenarios' },
    ...datasets.pages.pages.map((p) => ({ group: 'Sample Page', label: `${p.title} (${p.category})`, keywords: p.slug, href: p.route })),
    ...datasets.aiScenarios.scenarios.map((s) => ({ group: 'AI Scenario', label: `${s.code} · ${s.title}`, keywords: `${s.category} ${s.slug}`, href: `#/ai-scenarios/${s.id}` })),
  ];

  const paintList = (q) => {
    const query = q.trim().toLowerCase();
    const matched = items.filter((it) => !query || `${it.label} ${it.group} ${it.keywords || ''}`.toLowerCase().includes(query)).slice(0, 18);
    cmd.querySelector('.app-theme-1-cmdlist').innerHTML = matched.map((m, i) => `
      <a class="app-theme-1-cmditem ${i === 0 ? 'is-active' : ''}" href="${esc(m.href)}">
        <span class="app-theme-1-stp is-off">${esc(m.group)}</span>
        <span>${esc(m.label)}</span>
      </a>
    `).join('') || `<div class="app-theme-1-empty" style="padding:18px">No matching commands</div>`;
    cmd.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => closeOverlays()));
  };

  cmd.innerHTML = `
    <div class="app-theme-1-cmdbox">
      <input type="search" id="app-theme-1-cmd-input" placeholder="Jump to any page, sample, or AI scenario (AI-01..AI-20)...">
      <div class="app-theme-1-cmdlist"></div>
    </div>
  `;
  cmd.classList.add('is-open');
  const inp = cmd.querySelector('#app-theme-1-cmd-input');
  paintList('');
  inp.focus();
  inp.addEventListener('input', () => paintList(inp.value));
}

function bindGlobalEvents() {
  const { prefs } = getState();

  document.getElementById('app-theme-1-theme-btn')?.addEventListener('click', () => {
    prefs.theme = prefs.theme === 'dark' ? 'light' : 'dark';
    saveState(); applyPrefs();
  });

  document.querySelectorAll('[data-shell-set]').forEach((b) => {
    b.addEventListener('click', () => {
      prefs.shell = b.getAttribute('data-shell-set');
      saveState(); applyPrefs();
    });
  });

  document.getElementById('app-theme-1-density-sel')?.addEventListener('change', (e) => {
    prefs.density = e.target.value; saveState(); applyPrefs();
  });

  document.getElementById('app-theme-1-brand-sel')?.addEventListener('change', (e) => {
    prefs.brand = e.target.value; saveState(); applyPrefs();
  });

  document.getElementById('app-theme-1-viewport-sel')?.addEventListener('change', (e) => {
    prefs.viewport = e.target.value; saveState(); applyPrefs();
  });

  document.getElementById('app-theme-1-side-collapse')?.addEventListener('click', () => {
    prefs.sidebarCollapsed = !prefs.sidebarCollapsed; saveState(); applyPrefs();
  });

  document.getElementById('app-theme-1-side-burger')?.addEventListener('click', () => {
    document.documentElement.setAttribute('data-sidebar-open', 'true');
  });

  document.getElementById('app-theme-1-side-scrim')?.addEventListener('click', () => {
    document.documentElement.removeAttribute('data-sidebar-open');
  });

  document.getElementById('app-theme-1-orb-btn')?.addEventListener('click', () => {
    openActionInboxDrawer(() => {
      if (location.hash === '#/samples/notifications') route();
    });
  });

  document.getElementById('app-theme-1-shield-btn')?.addEventListener('click', () => {
    showToast('Privacy Shield: All interactive demos stay local in your browser; Review comments sync to app-theme-1-api.', { variant: 'ok' });
  });

  document.getElementById('app-theme-1-cmd-btn')?.addEventListener('click', openCommandPalette);
  document.getElementById('app-theme-1-dock-cmd')?.addEventListener('click', openCommandPalette);
  document.getElementById('app-theme-1-scrim')?.addEventListener('click', closeOverlays);
  document.getElementById('app-theme-1-cmd')?.addEventListener('click', (e) => {
    if (e.target.id === 'app-theme-1-cmd') closeOverlays();
  });

  document.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      openCommandPalette();
    } else if (e.key === 'Escape') {
      closeOverlays();
    } else if (e.key.toLowerCase() === 'r' && !e.metaKey && !e.ctrlKey && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName) && !document.activeElement?.isContentEditable) {
      toggleReviewMode();
    }
  });

  document.getElementById('app-theme-1-review-toggle')?.addEventListener('dblclick', () => openReviewDrawer());
  window.addEventListener('hashchange', route);
}

async function boot() {
  applyPrefs();
  syncOrbCount();
  await Promise.all([injectSprite(), loadDatasets(), refreshComments()]);
  bindGlobalEvents();
  initReviewDelegation();
  route();
}

boot();

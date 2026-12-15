import { esc, icon, showToast, copyText, openDrawer } from './ui-helpers.js';
import { getState } from './store.js';

const PIN_KEY = 'app-theme-1-review-pin';
const AUTHOR_KEY = 'app-theme-1-review-author';

let reviewEnabled = false;
let comments = [];

export function isReviewMode() {
  return reviewEnabled;
}

export function getComments() {
  return comments;
}

export async function refreshComments() {
  try {
    const res = await fetch('/api/comments', { cache: 'no-store' });
    if (!res.ok) return;
    const data = await res.json();
    comments = Array.isArray(data.comments) ? data.comments : [];
    renderBadges();
  } catch {
    // Allow static/offline showcase usage without errors
  }
}

export function toggleReviewMode(force) {
  reviewEnabled = typeof force === 'boolean' ? force : !reviewEnabled;
  document.body.classList.toggle('app-theme-1-review-on', reviewEnabled);
  const btn = document.getElementById('app-theme-1-review-toggle');
  if (btn) btn.classList.toggle('app-theme-1-sc-review-btn-active', reviewEnabled);
  renderBadges();
  if (reviewEnabled) {
    showToast('Review Mode ON — click any highlighted section to pin feedback, or press R to exit.', { variant: 'live' });
  }
}

export function renderBadges() {
  const badgeEl = document.getElementById('app-theme-1-review-badge');
  const openCount = comments.filter((c) => c.status === 'open').length;
  if (badgeEl) badgeEl.textContent = String(openCount);

  document.querySelectorAll('.app-theme-1-sc-pin-badge').forEach((n) => n.remove());
  if (!reviewEnabled) return;

  const byTarget = new Map();
  for (const c of comments) {
    if (!byTarget.has(c.targetId)) byTarget.set(c.targetId, []);
    byTarget.get(c.targetId).push(c);
  }

  document.querySelectorAll('[data-review-target]').forEach((el) => {
    const id = el.getAttribute('data-review-target');
    const list = byTarget.get(id) || [];
    if (!list.length) return;
    const open = list.filter((c) => c.status === 'open');
    const hasBlocker = open.some((c) => c.severity === 'blocker');
    const pill = document.createElement('button');
    pill.type = 'button';
    pill.className = `app-theme-1-sc-pin-badge ${open.length === 0 ? 'is-resolved' : hasBlocker ? 'is-blocker' : ''}`;
    pill.innerHTML = `${icon('app-theme-1-i-pin', 'is-sm')} ${open.length || list.length} ${open.length ? 'open' : 'resolved'}`;
    pill.addEventListener('click', (e) => {
      e.stopPropagation();
      openReviewDrawer({ targetId: id, targetLabel: el.getAttribute('data-review-label') || id });
    });
    el.appendChild(pill);
  });
}

async function apiRequest(url, options = {}) {
  const pin = sessionStorage.getItem(PIN_KEY) || '';
  const res = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(pin ? { 'X-Review-Pin': pin } : {}),
      ...(options.headers || {}),
    },
  });
  const payload = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(payload.error || `HTTP ${res.status}`);
    err.status = res.status;
    throw err;
  }
  return payload;
}

export function openReviewDrawer({ targetId = '', targetLabel = '' } = {}) {
  const route = location.hash || '#/overview';
  const prefs = getState().prefs;
  const savedPin = sessionStorage.getItem(PIN_KEY) || '';
  const savedAuthor = sessionStorage.getItem(AUTHOR_KEY) || 'Tony';
  let activeTab = targetId ? 'pin' : 'inbox';

  const draw = (drawer) => {
    const targetComments = targetId ? comments.filter((c) => c.targetId === targetId) : comments;
    drawer.querySelector('.app-theme-1-drawer-body').innerHTML = `
      <div class="app-theme-1-tabs">
        <button class="app-theme-1-tab" data-rv-tab="inbox" aria-selected="${activeTab === 'inbox'}">All Feedback (${comments.length})</button>
        ${targetId ? `<button class="app-theme-1-tab" data-rv-tab="pin" aria-selected="${activeTab === 'pin'}">Pin on Target</button>` : ''}
        <button class="app-theme-1-tab" data-rv-tab="export" aria-selected="${activeTab === 'export'}">Agent Export</button>
      </div>

      ${activeTab === 'pin' ? `
        <div class="app-theme-1-panel is-recessed" style="margin-bottom:14px">
          <div class="app-theme-1-eyebrow">Captured Context</div>
          <div class="app-theme-1-mono" style="margin-top:6px;word-break:break-all"><strong>${esc(targetId)}</strong></div>
          <div class="app-theme-1-faint" style="font-size:12px;margin-top:4px">${esc(route)} · ${esc(prefs.theme)} · ${esc(prefs.shell)} · ${esc(prefs.density)} · ${esc(prefs.viewport)}</div>
        </div>
        <form id="app-theme-1-rv-form">
          <div class="app-theme-1-grid" style="gap:10px">
            <div class="app-theme-1-span-6 app-theme-1-fld">
              <label class="app-theme-1-label">Reviewer</label>
              <input class="app-theme-1-input" name="author" value="${esc(savedAuthor)}" required>
            </div>
            <div class="app-theme-1-span-6 app-theme-1-fld">
              <label class="app-theme-1-label">Severity</label>
              <select class="app-theme-1-select" name="severity">
                <option value="tweak">Tweak (Minor polish)</option>
                <option value="change" selected>Change (Behavior/Layout)</option>
                <option value="blocker">Blocker (Must fix)</option>
              </select>
            </div>
          </div>
          <div class="app-theme-1-fld">
            <label class="app-theme-1-label">Modification Note <span class="app-theme-1-req">*</span></label>
            <textarea class="app-theme-1-textarea" name="body" rows="3" placeholder="Describe the visual, spacing, or interaction change needed..." required></textarea>
          </div>
          <div class="app-theme-1-fld">
            <label class="app-theme-1-label">Reviewer PIN ${savedPin ? '<span class="app-theme-1-stp is-ok"><i></i>Unlocked</span>' : '<span class="app-theme-1-req">*</span>'}</label>
            <input class="app-theme-1-input" name="pin" type="password" value="${esc(savedPin)}" placeholder="Enter server REVIEW_PIN" required>
          </div>
          <button class="app-theme-1-btn is-primary" type="submit">Save Comment Pin</button>
        </form>
        <hr style="border:0;border-top:1px solid var(--line);margin:18px 0">
      ` : ''}

      ${activeTab === 'export' ? `
        <div class="app-theme-1-alert is-live" style="margin-bottom:14px">
          <div><strong>Closed-Loop Agent Workflow:</strong> Copy the live Markdown feedback brief below or point any coding agent to <code class="app-theme-1-mono">https://app-theme.toniclab.ai/api/comments/export.md</code>.</div>
        </div>
        <div class="app-theme-1-row" style="margin-bottom:12px">
          <button class="app-theme-1-btn is-primary" id="app-theme-1-rv-copy-prompt">${icon('app-theme-1-i-copy', 'is-sm')} Copy Agent Fix Prompt</button>
          <a class="app-theme-1-btn" href="/api/comments/export.md?status=open" target="_blank" rel="noopener">Open export.md</a>
        </div>
        <pre id="app-theme-1-rv-md-preview" style="padding:12px;border-radius:12px;background:var(--bg2);border:1px solid var(--line);font:500 12px/1.5 var(--mono);white-space:pre-wrap;overflow:auto;max-height:380px">Loading Markdown brief...</pre>
      ` : `
        ${!savedPin ? `
          <div class="app-theme-1-fld">
            <label class="app-theme-1-label">Unlock Reviewer Actions (resolve / delete)</label>
            <div class="app-theme-1-row">
              <input class="app-theme-1-input" id="app-theme-1-rv-unlock-pin" type="password" placeholder="Enter REVIEW_PIN" style="flex:1">
              <button class="app-theme-1-btn is-sm" id="app-theme-1-rv-unlock-btn" type="button">Unlock</button>
            </div>
          </div>
        ` : ''}
        <div class="app-theme-1-stack" style="gap:10px">
          ${targetComments.length === 0 ? `<div class="app-theme-1-empty"><strong>No comments yet</strong><span>Toggle Review Mode (R) and click any section to pin feedback.</span></div>` : targetComments.map((c) => `
            <div class="app-theme-1-panel" style="padding:12px">
              <div class="app-theme-1-row" style="justify-content:space-between;margin-bottom:6px">
                <span class="app-theme-1-stp ${c.status === 'resolved' ? 'is-ok' : c.severity === 'blocker' ? 'is-bad' : 'is-warn'}"><i></i>${esc(c.severity)} · ${esc(c.status)}</span>
                <span class="app-theme-1-mono app-theme-1-faint">${esc(c.id)}</span>
              </div>
              <div class="app-theme-1-mono" style="font-size:11.5px;color:var(--live);margin-bottom:4px">${esc(c.targetId)} · ${esc(c.route)}</div>
              <p style="font-size:13.5px;margin-bottom:8px">${esc(c.body)}</p>
              <div class="app-theme-1-row" style="justify-content:space-between;font-size:11.5px;color:var(--ink3)">
                <span>${esc(c.author)} · ${esc(c.theme)}/${esc(c.shell)}/${esc(c.viewport)}</span>
                <div class="app-theme-1-row" style="gap:6px">
                  <button class="app-theme-1-btn is-sm" data-rv-toggle="${esc(c.id)}" data-next="${c.status === 'open' ? 'resolved' : 'open'}">${c.status === 'open' ? 'Resolve' : 'Reopen'}</button>
                  <button class="app-theme-1-btn is-sm is-danger-soft" data-rv-del="${esc(c.id)}">Delete</button>
                </div>
              </div>
            </div>
          `).join('')}
        </div>
      `}
    `;

    drawer.querySelectorAll('[data-rv-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeTab = btn.getAttribute('data-rv-tab');
        draw(drawer);
      });
    });

    if (activeTab === 'export') {
      fetch('/api/comments/export.md?status=open')
        .then((r) => r.text())
        .then((md) => {
          const pre = drawer.querySelector('#app-theme-1-rv-md-preview');
          if (pre) pre.textContent = md;
        })
        .catch(() => {
          const pre = drawer.querySelector('#app-theme-1-rv-md-preview');
          if (pre) pre.textContent = 'Review API unavailable locally. Start `npm run start:api` to fetch live export.md.';
        });
      drawer.querySelector('#app-theme-1-rv-copy-prompt')?.addEventListener('click', async () => {
        const md = drawer.querySelector('#app-theme-1-rv-md-preview')?.textContent || '';
        const prompt = `Read AGENTS.md and manifest.json in tonylnng/tonic-app-themes, apply the following human review changes, run npm run build && npm test, and commit:\n\n${md}`;
        copyText(prompt, 'Agent Fix Prompt copied to clipboard');
      });
    }

    drawer.querySelector('#app-theme-1-rv-unlock-btn')?.addEventListener('click', async () => {
      const val = drawer.querySelector('#app-theme-1-rv-unlock-pin')?.value || '';
      try {
        await apiRequest('/api/comments/auth/verify', { method: 'POST', headers: { 'X-Review-Pin': val } });
        sessionStorage.setItem(PIN_KEY, val);
        showToast('Reviewer PIN verified for this session', { variant: 'ok' });
        draw(drawer);
      } catch (err) {
        showToast(err.message, { variant: 'bad' });
      }
    });

    drawer.querySelector('#app-theme-1-rv-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const pin = String(fd.get('pin') || '');
      const author = String(fd.get('author') || 'Tony');
      sessionStorage.setItem(PIN_KEY, pin);
      sessionStorage.setItem(AUTHOR_KEY, author);
      try {
        await apiRequest('/api/comments', {
          method: 'POST',
          headers: { 'X-Review-Pin': pin },
          body: JSON.stringify({
            targetId,
            targetLabel: targetLabel || targetId,
            route,
            theme: prefs.theme,
            shell: prefs.shell,
            density: prefs.density,
            viewport: prefs.viewport,
            author,
            severity: fd.get('severity'),
            body: fd.get('body'),
          }),
        });
        await refreshComments();
        activeTab = 'inbox';
        showToast('Review comment pinned', { variant: 'ok' });
        draw(drawer);
      } catch (err) {
        showToast(err.message, { variant: 'bad' });
      }
    });

    drawer.querySelectorAll('[data-rv-toggle]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        try {
          await apiRequest(`/api/comments/${btn.getAttribute('data-rv-toggle')}`, {
            method: 'PATCH',
            body: JSON.stringify({ status: btn.getAttribute('data-next') }),
          });
          await refreshComments();
          draw(drawer);
        } catch (err) {
          showToast(err.message, { variant: 'bad' });
        }
      });
    });

    drawer.querySelectorAll('[data-rv-del]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        try {
          await apiRequest(`/api/comments/${btn.getAttribute('data-rv-del')}`, { method: 'DELETE' });
          await refreshComments();
          showToast('Comment removed', { variant: 'warn' });
          draw(drawer);
        } catch (err) {
          showToast(err.message, { variant: 'bad' });
        }
      });
    });
  };

  openDrawer({
    title: 'Design Review & Feedback',
    subtitle: 'Pin modification notes directly onto app-theme-1-* components',
    bodyHtml: '<div>Loading...</div>',
    onMount: (drawer) => draw(drawer),
  });
}

export function initReviewDelegation() {
  document.getElementById('app-theme-1-review-toggle')?.addEventListener('click', () => toggleReviewMode());
  document.getElementById('app-theme-1-review-badge')?.closest('button')?.addEventListener('contextmenu', (e) => {
    e.preventDefault();
    openReviewDrawer();
  });

  document.addEventListener('click', (e) => {
    if (!reviewEnabled) return;
    if (e.target.closest('#app-theme-1-top, #app-theme-1-dock, #app-theme-1-sidebar, #app-theme-1-drawer, #app-theme-1-modal, .app-theme-1-sc-pin-badge')) return;
    const target = e.target.closest('[data-review-target]');
    if (!target) return;
    e.preventDefault();
    e.stopPropagation();
    openReviewDrawer({
      targetId: target.getAttribute('data-review-target'),
      targetLabel: target.getAttribute('data-review-label') || target.getAttribute('data-review-target'),
    });
  }, true);
}

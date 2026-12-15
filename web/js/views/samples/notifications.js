import { esc, showToast, openDrawer } from '../../ui-helpers.js';
import { getState, saveState } from '../../store.js';

export function syncOrbCount() {
  const state = getState();
  const unread = state.notifications.filter((n) => n.unread).length;
  const orb = document.getElementById('app-theme-1-orb-btn');
  const countEl = document.getElementById('app-theme-1-orb-count');
  if (countEl) countEl.textContent = String(unread);
  if (orb) orb.classList.toggle('is-zero', unread === 0);
}

export function openActionInboxDrawer(onChange = null) {
  const state = getState();
  let filter = 'all';

  const paint = (drawer) => {
    const items = state.notifications.filter((n) => filter === 'all' || (filter === 'unread' && n.unread) || n.kind === filter);
    drawer.querySelector('.app-theme-1-drawer-body').innerHTML = `
      <div class="app-theme-1-tabs" style="margin-bottom:12px">
        <button class="app-theme-1-tab" data-nt-tab="all" aria-selected="${filter === 'all'}">All (${state.notifications.length})</button>
        <button class="app-theme-1-tab" data-nt-tab="unread" aria-selected="${filter === 'unread'}">Needs Action (${state.notifications.filter((n) => n.unread).length})</button>
        <button class="app-theme-1-tab" data-nt-tab="approval" aria-selected="${filter === 'approval'}">Approvals</button>
      </div>
      <div class="app-theme-1-stack" style="gap:10px">
        ${items.length === 0 ? `<div class="app-theme-1-empty"><strong>Inbox zero</strong><span>All notifications processed.</span></div>` : items.map((n) => `
          <div class="app-theme-1-panel ${n.unread ? '' : 'is-recessed'}" style="padding:12px">
            <div class="app-theme-1-row" style="justify-content:space-between;margin-bottom:6px">
              <span class="app-theme-1-stp is-${esc(n.severity)}"><i></i>${esc(n.source)}</span>
              <span class="app-theme-1-faint" style="font-size:11.5px">${esc(n.time)}</span>
            </div>
            <strong style="display:block;font-size:13.5px;margin-bottom:4px">${esc(n.title)}</strong>
            <p class="app-theme-1-muted" style="font-size:12.5px;margin-bottom:10px">${esc(n.detail)}</p>
            <div class="app-theme-1-row" style="gap:6px">
              ${n.unread ? `
                <button class="app-theme-1-btn is-sm is-yes" data-nt-act="approve" data-id="${esc(n.id)}">Approve / Resolve</button>
                <button class="app-theme-1-btn is-sm" data-nt-act="read" data-id="${esc(n.id)}">Mark Read</button>
              ` : `<span class="app-theme-1-faint" style="font-size:12px">Processed</span>`}
            </div>
          </div>
        `).join('')}
      </div>
    `;

    drawer.querySelectorAll('[data-nt-tab]').forEach((b) => {
      b.addEventListener('click', () => { filter = b.getAttribute('data-nt-tab'); paint(drawer); });
    });
    drawer.querySelectorAll('[data-nt-act]').forEach((b) => {
      b.addEventListener('click', () => {
        const item = state.notifications.find((x) => x.id === b.getAttribute('data-id'));
        if (!item) return;
        item.unread = false;
        saveState();
        syncOrbCount();
        paint(drawer);
        if (onChange) onChange();
        showToast(b.getAttribute('data-nt-act') === 'approve' ? `Approved: ${item.title}` : 'Marked notification read', { variant: 'ok' });
      });
    });
  };

  openDrawer({
    title: 'Action Inbox ("Needs You")',
    subtitle: 'Connected live to the top-bar pulsing Orb counter',
    bodyHtml: '<div>Loading...</div>',
    footHtml: `<button class="app-theme-1-btn is-sm" id="app-theme-1-nt-all-read">Mark All Read</button>`,
    onMount: (drawer) => {
      paint(drawer);
      drawer.querySelector('#app-theme-1-nt-all-read')?.addEventListener('click', () => {
        state.notifications.forEach((n) => { n.unread = false; });
        saveState(); syncOrbCount(); paint(drawer);
        if (onChange) onChange();
        showToast('All items cleared', { variant: 'ok' });
      });
    },
  });
}

export function renderNotifications(root) {
  const state = getState();
  syncOrbCount();

  const draw = () => {
    const unread = state.notifications.filter((n) => n.unread).length;
    root.innerHTML = `
      <div class="app-theme-1-enter app-theme-1-stack" data-review-target="app-theme-1-sample-notifications" data-review-label="Sample: Notification Center">
        <div class="app-theme-1-panel-head">
          <div>
            <div class="app-theme-1-eyebrow">Sample 06 · Governance &amp; Alerts</div>
            <h1 class="app-theme-1-h1" style="margin-top:4px">Notification Center &amp; Signal Alerts</h1>
            <p class="app-theme-1-panel-sub">Top-bar Orb (${unread} active), Action Inbox drawer, Undo toasts, inline banners, and preference matrix.</p>
          </div>
          <div class="app-theme-1-row">
            <button class="app-theme-1-btn is-primary" id="app-theme-1-nt-open-inbox">Open Action Inbox (${unread})</button>
            <button class="app-theme-1-btn" id="app-theme-1-nt-push-new">+ Simulate Alert</button>
          </div>
        </div>

        <section class="app-theme-1-panel">
          <h2 class="app-theme-1-h3" style="margin-bottom:12px">Toast Launcher &amp; Inline Signal Banners</h2>
          <div class="app-theme-1-row" style="margin-bottom:14px">
            <button class="app-theme-1-btn is-sm is-yes" data-toast-demo="ok">Trigger Mint Success</button>
            <button class="app-theme-1-btn is-sm is-warn" data-toast-demo="warn">Trigger Saffron Warning</button>
            <button class="app-theme-1-btn is-sm is-danger-soft" data-toast-demo="bad">Trigger Coral Error</button>
            <button class="app-theme-1-btn is-sm" data-toast-demo="undo">Trigger Undo Toast</button>
          </div>
          <div class="app-theme-1-stack" style="gap:10px">
            <div class="app-theme-1-alert is-ok"><div><strong>On-Premise Verified:</strong> All confidential inference workloads executed inside pgx-01/pgx-02 tailnet.</div></div>
            <div class="app-theme-1-alert is-warn"><div><strong>Approval Needed:</strong> 2 outbound drafts are waiting in the Action Inbox drawer.</div></div>
            <div class="app-theme-1-alert is-bad"><div><strong>Blocked Egress:</strong> Direct external webhook call rejected because payload contains HKID fields.</div></div>
          </div>
        </section>

        <section class="app-theme-1-panel">
          <h2 class="app-theme-1-h3" style="margin-bottom:12px">Notification Routing &amp; Quiet-Hours Matrix</h2>
          <div class="app-theme-1-table-wrap is-mobile-cards">
            <table class="app-theme-1-table">
              <thead><tr><th>Event Class</th><th>In-App Orb</th><th>Email Digest</th><th>Mobile ntfy Push</th><th>Quiet Hours Override</th></tr></thead>
              <tbody>
                <tr><td data-label="Event Class"><strong>Security / Confidential Block</strong></td><td data-label="Orb"><input type="checkbox" checked></td><td data-label="Email"><input type="checkbox" checked></td><td data-label="ntfy"><input type="checkbox" checked></td><td data-label="Override"><span class="app-theme-1-stp is-bad">Always Alert</span></td></tr>
                <tr><td data-label="Event Class"><strong>AI Action Needs Approval</strong></td><td data-label="Orb"><input type="checkbox" checked></td><td data-label="Email"><input type="checkbox"></td><td data-label="ntfy"><input type="checkbox" checked></td><td data-label="Override"><span class="app-theme-1-stp is-warn">Respect 22:00-08:00</span></td></tr>
                <tr><td data-label="Event Class"><strong>Routine Batch &amp; Nightly Sync</strong></td><td data-label="Orb"><input type="checkbox"></td><td data-label="Email"><input type="checkbox" checked></td><td data-label="ntfy"><input type="checkbox"></td><td data-label="Override"><span class="app-theme-1-stp is-off">Muted</span></td></tr>
              </tbody>
            </table>
          </div>
        </section>
      </div>
    `;

    root.querySelector('#app-theme-1-nt-open-inbox')?.addEventListener('click', () => openActionInboxDrawer(draw));
    root.querySelector('#app-theme-1-nt-push-new')?.addEventListener('click', () => {
      state.notifications.unshift({
        id: `nt-${Date.now()}`,
        kind: 'approval',
        title: 'Review AI Agent Policy Update',
        source: 'Agent Studio',
        severity: 'warn',
        time: 'Just now',
        unread: true,
        detail: 'Simulated live alert injected into the pulsing top-bar Orb.',
      });
      saveState(); syncOrbCount(); draw();
      showToast('New alert added to Orb', { variant: 'warn' });
    });

    root.querySelectorAll('[data-toast-demo]').forEach((b) => {
      b.addEventListener('click', () => {
        const k = b.getAttribute('data-toast-demo');
        if (k === 'ok') showToast('Saved cleanly to Postgres cluster.', { variant: 'ok' });
        if (k === 'warn') showToast('Fallback cloud model latency elevated (620 ms).', { variant: 'warn' });
        if (k === 'bad') showToast('Validation failed: Missing required approval signature.', { variant: 'bad' });
        if (k === 'undo') showToast('Moved item to Archive.', { variant: 'ok', actionLabel: 'Undo', onAction: () => showToast('Restored item!', { variant: 'live' }) });
      });
    });
  };

  draw();
}

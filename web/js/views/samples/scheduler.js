import { esc, icon, showToast, openModal } from '../../ui-helpers.js';
import { getState, saveState } from '../../store.js';

const HOLIDAYS = new Set([6, 7, 12]); // Simulated HK public holiday / weekend bands in 14-day window

export function renderScheduler(root) {
  const state = getState();
  let mode = 'gantt'; // gantt | calendar

  const openBookModal = (defaultDay = 4) => {
    openModal({
      title: 'Schedule Milestone / Resource Block',
      bodyHtml: `
        <form id="app-theme-1-sc-book-form">
          <div class="app-theme-1-fld">
            <label class="app-theme-1-label">Event Title</label>
            <input class="app-theme-1-input" name="title" value="Security Penetration Re-test" required>
          </div>
          <div class="app-theme-1-grid" style="gap:10px">
            <div class="app-theme-1-span-6 app-theme-1-fld">
              <label class="app-theme-1-label">Start Day (Dec 14 + N)</label>
              <input class="app-theme-1-input" name="dayOffset" type="number" min="0" max="12" value="${defaultDay}">
            </div>
            <div class="app-theme-1-span-6 app-theme-1-fld">
              <label class="app-theme-1-label">Duration (Days)</label>
              <input class="app-theme-1-input" name="span" type="number" min="1" max="5" value="2">
            </div>
          </div>
          <div id="app-theme-1-sc-conflict-box"></div>
        </form>
      `,
      confirmLabel: 'Confirm Booking',
      onConfirm: () => {
        const form = document.getElementById('app-theme-1-sc-book-form');
        const fd = new FormData(form);
        const dayOffset = Number(fd.get('dayOffset') || 0);
        const span = Number(fd.get('span') || 1);
        const hasHoliday = Array.from({ length: span }, (_, i) => dayOffset + i).some((d) => HOLIDAYS.has(d));
        state.schedulerEvents.push({
          id: `ev-${Date.now()}`,
          title: String(fd.get('title') || 'Scheduled Block'),
          owner: 'Platform',
          dayOffset,
          span,
          status: hasHoliday ? 'warn' : 'live',
        });
        saveState();
        draw();
        showToast(hasHoliday ? 'Booked with holiday overlap warning' : 'Milestone scheduled', { variant: hasHoliday ? 'warn' : 'ok' });
      },
    });

    const form = document.getElementById('app-theme-1-sc-book-form');
    const checkConflict = () => {
      const day = Number(form.querySelector('[name="dayOffset"]').value);
      const span = Number(form.querySelector('[name="span"]').value);
      const hitsHol = Array.from({ length: span }, (_, i) => day + i).some((d) => HOLIDAYS.has(d));
      const box = document.getElementById('app-theme-1-sc-conflict-box');
      box.innerHTML = hitsHol
        ? `<div class="app-theme-1-alert is-warn"><div><strong>Holiday / Weekend Overlap:</strong> Selected span touches shaded non-working day(s).</div></div>`
        : `<div class="app-theme-1-alert is-ok"><div><strong>Clear Slot:</strong> No holiday collisions detected.</div></div>`;
    };
    form.addEventListener('input', checkConflict);
    checkConflict();
  };

  const draw = () => {
    const days = Array.from({ length: 14 }, (_, i) => ({ idx: i, label: `D${14 + i}`, holiday: HOLIDAYS.has(i) }));
    root.innerHTML = `
      <div class="app-theme-1-enter app-theme-1-stack" data-review-target="app-theme-1-sample-scheduler" data-review-label="Sample: Scheduler">
        <div class="app-theme-1-panel-head">
          <div>
            <div class="app-theme-1-eyebrow">Sample 04 · Planning &amp; Resource Timeline</div>
            <h1 class="app-theme-1-h1" style="margin-top:4px">Scheduler &amp; Gantt Timeline</h1>
            <p class="app-theme-1-panel-sub">Sticky task labels, holiday diagonal hatching, live conflict alerts, and calendar matrix.</p>
          </div>
          <div class="app-theme-1-row">
            <div class="app-theme-1-seg" role="group" aria-label="Scheduler Mode">
              <button class="app-theme-1-seg-btn" data-sc-mode="gantt" aria-pressed="${mode === 'gantt'}">Gantt Timeline</button>
              <button class="app-theme-1-seg-btn" data-sc-mode="calendar" aria-pressed="${mode === 'calendar'}">Calendar Grid</button>
            </div>
            <button class="app-theme-1-btn is-primary" id="app-theme-1-sc-add">${icon('app-theme-1-i-plus', 'is-sm')} Schedule Event</button>
          </div>
        </div>

        ${mode === 'gantt' ? `
          <div class="app-theme-1-gantt">
            <div class="app-theme-1-gantt-row" style="background:var(--bg2);font-weight:750;font-size:11px;color:var(--ink3)">
              <div class="app-theme-1-gantt-lbl">WORKSTREAM</div>
              <div class="app-theme-1-gantt-track">
                ${days.map((d) => `<div class="app-theme-1-gantt-cell ${d.holiday ? 'is-holiday' : ''}" style="display:grid;place-items:center">${esc(d.label)}</div>`).join('')}
              </div>
            </div>
            ${state.schedulerEvents.map((ev) => `
              <div class="app-theme-1-gantt-row">
                <div class="app-theme-1-gantt-lbl">
                  <span style="flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(ev.title)}</span>
                  <span class="app-theme-1-faint" style="font-size:11px">${esc(ev.owner)}</span>
                </div>
                <div class="app-theme-1-gantt-track">
                  ${days.map((d) => `<div class="app-theme-1-gantt-cell ${d.holiday ? 'is-holiday' : ''}" data-sc-day="${d.idx}" style="cursor:pointer" title="Click to schedule on Dec ${14 + d.idx}"></div>`).join('')}
                  <div class="app-theme-1-gbar is-${esc(ev.status)}" style="left:${(ev.dayOffset / 14) * 100}%;width:${(ev.span / 14) * 100}%">${esc(ev.title)}</div>
                </div>
              </div>
            `).join('')}
          </div>
          <div class="app-theme-1-row" style="font-size:12px;color:var(--ink3)">
            <span class="app-theme-1-stp is-live"><i></i>Active</span>
            <span class="app-theme-1-stp is-ok"><i></i>Confirmed</span>
            <span class="app-theme-1-stp is-warn"><i></i>Holiday / Resource Overlap</span>
          </div>
        ` : `
          <div class="app-theme-1-grid" style="gap:8px">
            ${days.map((d) => {
              const evs = state.schedulerEvents.filter((ev) => d.idx >= ev.dayOffset && d.idx < ev.dayOffset + ev.span);
              return `
                <div class="app-theme-1-span-3 app-theme-1-panel ${d.holiday ? 'is-recessed' : ''}" style="padding:12px;min-height:110px">
                  <div class="app-theme-1-row" style="justify-content:space-between;margin-bottom:8px">
                    <strong class="app-theme-1-mono">Dec ${14 + d.idx}</strong>
                    ${d.holiday ? `<span class="app-theme-1-stp is-warn">Holiday</span>` : `<button class="app-theme-1-btn is-sm is-ghost" data-sc-day="${d.idx}">+</button>`}
                  </div>
                  <div class="app-theme-1-stack" style="gap:4px">
                    ${evs.map((ev) => `<span class="app-theme-1-stp is-${esc(ev.status)}" style="justify-content:flex-start;overflow:hidden">${esc(ev.title)}</span>`).join('')}
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        `}
      </div>
    `;

    root.querySelectorAll('[data-sc-mode]').forEach((b) => {
      b.addEventListener('click', () => { mode = b.getAttribute('data-sc-mode'); draw(); });
    });
    root.querySelector('#app-theme-1-sc-add')?.addEventListener('click', () => openBookModal(4));
    root.querySelectorAll('[data-sc-day]').forEach((c) => {
      c.addEventListener('click', () => openBookModal(Number(c.getAttribute('data-sc-day'))));
    });
  };

  draw();
}

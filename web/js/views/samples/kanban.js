import { esc, icon, showToast, openDrawer } from '../../ui-helpers.js';
import { getState, saveState } from '../../store.js';

const COLS = [
  { id: 'backlog', title: 'Backlog', color: 'var(--ink3)', wip: 5 },
  { id: 'ready', title: 'Ready', color: 'var(--pub)', wip: 4 },
  { id: 'doing', title: 'In Progress', color: 'var(--live)', wip: 2 },
  { id: 'review', title: 'Needs Review', color: 'var(--unsure)', wip: 2 },
  { id: 'done', title: 'Done', color: 'var(--yes)', wip: 99 },
];

export function renderKanban(root) {
  const state = getState();
  let filterCls = 'all';
  let draggedId = null;

  const moveCard = (cardId, targetCol) => {
    const card = state.kanbanCards.find((c) => c.id === cardId);
    if (!card || card.col === targetCol) return;
    const prevCol = card.col;
    card.col = targetCol;
    saveState();
    draw();
    showToast(`Moved ${card.id} -> ${COLS.find((c) => c.id === targetCol)?.title}`, {
      variant: 'ok',
      actionLabel: 'Undo',
      onAction: () => { card.col = prevCol; saveState(); draw(); },
    });
  };

  const openCardDrawer = (card) => {
    openDrawer({
      title: `${card.id} · ${card.title}`,
      subtitle: `Assigned Agent: ${card.agent} · Due ${card.due}`,
      bodyHtml: `
        <div class="app-theme-1-row" style="margin-bottom:14px">
          <span class="app-theme-1-dc is-${esc(card.cls)}">${esc(card.cls)}</span>
          <span class="app-theme-1-stp ${card.priority === 'urgent' ? 'is-bad' : card.priority === 'high' ? 'is-warn' : 'is-off'}">Priority: ${esc(card.priority)}</span>
        </div>
        <div class="app-theme-1-fld">
          <label class="app-theme-1-label">Move Column (Accessible Touch/Keyboard Control)</label>
          <select class="app-theme-1-select" id="app-theme-1-kb-move-sel">
            ${COLS.map((col) => `<option value="${col.id}" ${card.col === col.id ? 'selected' : ''}>${esc(col.title)}</option>`).join('')}
          </select>
        </div>
      `,
      onMount: (drawer, closeFn) => {
        drawer.querySelector('#app-theme-1-kb-move-sel')?.addEventListener('change', (e) => {
          closeFn();
          moveCard(card.id, e.target.value);
        });
      },
    });
  };

  const draw = () => {
    const cards = state.kanbanCards.filter((c) => filterCls === 'all' || c.cls === filterCls);
    root.innerHTML = `
      <div class="app-theme-1-enter app-theme-1-stack" data-review-target="app-theme-1-sample-kanban" data-review-label="Sample: Kanban Board">
        <div class="app-theme-1-panel-head">
          <div>
            <div class="app-theme-1-eyebrow">Sample 03 · Workflow Board</div>
            <h1 class="app-theme-1-h1" style="margin-top:4px">Kanban Board with WIP Limits</h1>
            <p class="app-theme-1-panel-sub">Drag cards between columns on desktop or tap any card for touch/keyboard Move controls.</p>
          </div>
          <div class="app-theme-1-row">
            <select class="app-theme-1-select" id="app-theme-1-kb-cls" style="width:auto">
              <option value="all" ${filterCls === 'all' ? 'selected' : ''}>All Classifications</option>
              <option value="public" ${filterCls === 'public' ? 'selected' : ''}>Public</option>
              <option value="internal" ${filterCls === 'internal' ? 'selected' : ''}>Internal</option>
              <option value="confidential" ${filterCls === 'confidential' ? 'selected' : ''}>Confidential</option>
            </select>
            <button class="app-theme-1-btn is-primary" id="app-theme-1-kb-add">${icon('app-theme-1-i-plus', 'is-sm')} Quick Card</button>
          </div>
        </div>

        <div class="app-theme-1-board">
          ${COLS.map((col) => {
            const colCards = cards.filter((c) => c.col === col.id);
            const overWip = colCards.length > col.wip;
            return `
              <div class="app-theme-1-kcol ${overWip ? 'is-over-wip' : ''}" data-kcol="${esc(col.id)}">
                <div class="app-theme-1-kcol-head">
                  <span style="width:9px;height:9px;border-radius:50%;background:${col.color}"></span>
                  <span>${esc(col.title)}</span>
                  <span class="app-theme-1-mono ${overWip ? 'app-theme-1-unsure' : 'app-theme-1-faint'}" style="margin-left:auto">${colCards.length}${col.wip < 90 ? `/${col.wip}` : ''}</span>
                </div>
                ${overWip ? `<div class="app-theme-1-alert is-warn" style="padding:6px 9px;font-size:11.5px;margin-bottom:8px">WIP limit (${col.wip}) exceeded</div>` : ''}
                ${colCards.map((c) => `
                  <div class="app-theme-1-kcard" draggable="true" data-kcard="${esc(c.id)}">
                    <div class="app-theme-1-row" style="justify-content:space-between;font-size:11px;color:var(--ink3);margin-bottom:6px">
                      <span class="app-theme-1-mono">${esc(c.id)}</span>
                      <span class="${c.priority === 'urgent' ? 'app-theme-1-no' : c.priority === 'high' ? 'app-theme-1-unsure' : ''}" style="font-weight:750;text-transform:uppercase">${esc(c.priority)}</span>
                    </div>
                    <div style="font-weight:700;font-size:13.5px;line-height:1.35;margin-bottom:10px">${esc(c.title)}</div>
                    <div class="app-theme-1-row" style="justify-content:space-between;font-size:11.5px">
                      <span class="app-theme-1-dc is-${esc(c.cls)}">${esc(c.cls)}</span>
                      <span class="app-theme-1-faint">${esc(c.agent)} · ${esc(c.due)}</span>
                    </div>
                  </div>
                `).join('')}
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;

    root.querySelector('#app-theme-1-kb-cls')?.addEventListener('change', (e) => {
      filterCls = e.target.value; draw();
    });

    root.querySelector('#app-theme-1-kb-add')?.addEventListener('click', () => {
      const nextNum = 11 + state.kanbanCards.length;
      state.kanbanCards.unshift({
        id: `TSK-${nextNum}`,
        title: `New Signal Task #${nextNum}`,
        col: 'doing',
        priority: 'medium',
        cls: 'internal',
        agent: 'You',
        due: 'Dec 20',
      });
      saveState(); draw();
      showToast(`Added TSK-${nextNum} to In Progress (triggers WIP watch)`, { variant: 'live' });
    });

    root.querySelectorAll('[data-kcard]').forEach((el) => {
      const id = el.getAttribute('data-kcard');
      el.addEventListener('dragstart', () => {
        draggedId = id;
        el.classList.add('is-dragging');
      });
      el.addEventListener('dragend', () => {
        draggedId = null;
        el.classList.remove('is-dragging');
        root.querySelectorAll('.app-theme-1-kcol').forEach((col) => col.classList.remove('is-drop'));
      });
      el.addEventListener('click', () => {
        const card = state.kanbanCards.find((c) => c.id === id);
        if (card) openCardDrawer(card);
      });
    });

    root.querySelectorAll('[data-kcol]').forEach((colEl) => {
      colEl.addEventListener('dragover', (e) => {
        e.preventDefault();
        colEl.classList.add('is-drop');
      });
      colEl.addEventListener('dragleave', () => colEl.classList.remove('is-drop'));
      colEl.addEventListener('drop', (e) => {
        e.preventDefault();
        colEl.classList.remove('is-drop');
        if (draggedId) moveCard(draggedId, colEl.getAttribute('data-kcol'));
      });
    });
  };

  draw();
}

export function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function icon(id, cls = '') {
  return `<svg class="app-theme-1-ico ${cls}" aria-hidden="true"><use href="#${esc(id)}"/></svg>`;
}

export function formatCurrency(amount, currency = 'HKD') {
  const n = Number(amount || 0);
  return `${currency} ${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function showToast(message, { variant = 'ok', actionLabel = '', onAction = null, duration = 4500 } = {}) {
  const host = document.getElementById('app-theme-1-toasts');
  if (!host) return;
  const el = document.createElement('div');
  el.className = `app-theme-1-toast is-${variant}`;
  el.innerHTML = `
    <span class="app-theme-1-${variant === 'bad' ? 'no' : variant === 'warn' ? 'unsure' : variant === 'live' ? 'live' : 'yes'}">${icon(variant === 'bad' ? 'app-theme-1-i-warn' : variant === 'warn' ? 'app-theme-1-i-warn' : 'app-theme-1-i-check', 'is-sm')}</span>
    <span style="flex:1">${esc(message)}</span>
  `;
  if (actionLabel && typeof onAction === 'function') {
    const btn = document.createElement('button');
    btn.className = 'app-theme-1-btn is-sm';
    btn.textContent = actionLabel;
    btn.addEventListener('click', () => {
      onAction();
      el.remove();
    });
    el.appendChild(btn);
  }
  const close = document.createElement('button');
  close.className = 'app-theme-1-ibtn is-sm';
  close.setAttribute('aria-label', 'Dismiss');
  close.innerHTML = icon('app-theme-1-i-close', 'is-sm');
  close.addEventListener('click', () => el.remove());
  el.appendChild(close);
  host.appendChild(el);
  setTimeout(() => {
    if (el.isConnected) el.remove();
  }, duration);
}

export function copyText(text, label = 'Copied to clipboard') {
  if (navigator.clipboard?.writeText) {
    navigator.clipboard.writeText(text).then(() => showToast(label, { variant: 'ok' })).catch(() => fallbackCopy(text, label));
  } else {
    fallbackCopy(text, label);
  }
}

function fallbackCopy(text, label) {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  try {
    document.execCommand('copy');
    showToast(label, { variant: 'ok' });
  } catch {
    showToast('Copy failed — copy manually from code panel', { variant: 'warn' });
  }
  ta.remove();
}

export function openDrawer({ title, subtitle = '', bodyHtml, footHtml = '', onMount = null }) {
  const scrim = document.getElementById('app-theme-1-scrim');
  const drawer = document.getElementById('app-theme-1-drawer');
  drawer.innerHTML = `
    <div class="app-theme-1-drawer-head">
      <div style="flex:1;min-width:0">
        <h2 class="app-theme-1-h3">${esc(title)}</h2>
        ${subtitle ? `<p class="app-theme-1-panel-sub">${esc(subtitle)}</p>` : ''}
      </div>
      <button class="app-theme-1-ibtn is-sm" id="app-theme-1-drawer-close" aria-label="Close drawer">${icon('app-theme-1-i-close')}</button>
    </div>
    <div class="app-theme-1-drawer-body">${bodyHtml}</div>
    ${footHtml ? `<div class="app-theme-1-drawer-foot">${footHtml}</div>` : ''}
  `;
  scrim.classList.add('is-open');
  drawer.classList.add('is-open');
  drawer.setAttribute('aria-hidden', 'false');
  const closeFn = () => closeOverlays();
  drawer.querySelector('#app-theme-1-drawer-close')?.addEventListener('click', closeFn);
  if (onMount) onMount(drawer, closeFn);
}

export function openModal({ title, bodyHtml, dangerImpact = null, requireCode = '', confirmLabel = 'Confirm', cancelLabel = 'Cancel', confirmVariant = 'is-primary', secondaryLabel = '', onSecondary = null, onConfirm }) {
  const scrim = document.getElementById('app-theme-1-scrim');
  const modal = document.getElementById('app-theme-1-modal');

  const impactHtml = dangerImpact && dangerImpact.length
    ? `<div class="app-theme-1-modal-impact">
         <strong class="app-theme-1-no">${icon('app-theme-1-i-warn', 'is-sm')} Impact Warning</strong>
         <ul>${dangerImpact.map((line) => `<li>${esc(line)}</li>`).join('')}</ul>
       </div>`
    : '';

  const confirmGateHtml = requireCode
    ? `<div class="app-theme-1-fld" style="margin-top:12px">
         <label class="app-theme-1-label">Type <code class="app-theme-1-mono">${esc(requireCode)}</code> to unlock permanent delete</label>
         <input class="app-theme-1-input" id="app-theme-1-modal-code-input" placeholder="${esc(requireCode)}" autocomplete="off">
       </div>`
    : '';

  modal.innerHTML = `
    <div class="app-theme-1-row" style="justify-content:space-between;margin-bottom:10px">
      <h2 class="app-theme-1-h2">${esc(title)}</h2>
      <button class="app-theme-1-ibtn is-sm" id="app-theme-1-modal-x" aria-label="Close modal">${icon('app-theme-1-i-close')}</button>
    </div>
    <div style="font-size:13.5px;color:var(--ink2);line-height:1.55">${bodyHtml}</div>
    ${impactHtml}
    ${confirmGateHtml}
    <div class="app-theme-1-row" style="justify-content:flex-end;margin-top:18px">
      <button class="app-theme-1-btn is-ghost" id="app-theme-1-modal-cancel">${esc(cancelLabel)}</button>
      ${secondaryLabel ? `<button class="app-theme-1-btn" id="app-theme-1-modal-sec">${esc(secondaryLabel)}</button>` : ''}
      <button class="app-theme-1-btn ${esc(confirmVariant)}" id="app-theme-1-modal-ok" ${requireCode ? 'disabled' : ''}>${esc(confirmLabel)}</button>
    </div>
  `;

  scrim.classList.add('is-open');
  modal.classList.add('is-open');
  modal.setAttribute('aria-hidden', 'false');

  const okBtn = modal.querySelector('#app-theme-1-modal-ok');
  const codeInp = modal.querySelector('#app-theme-1-modal-code-input');
  if (codeInp) {
    codeInp.addEventListener('input', () => {
      okBtn.disabled = codeInp.value.trim() !== requireCode;
    });
    setTimeout(() => codeInp.focus(), 40);
  }

  modal.querySelector('#app-theme-1-modal-x')?.addEventListener('click', closeOverlays);
  modal.querySelector('#app-theme-1-modal-cancel')?.addEventListener('click', closeOverlays);
  if (secondaryLabel && onSecondary) {
    modal.querySelector('#app-theme-1-modal-sec')?.addEventListener('click', () => {
      closeOverlays();
      onSecondary();
    });
  }
  okBtn?.addEventListener('click', () => {
    closeOverlays();
    if (onConfirm) onConfirm();
  });
}

export function closeOverlays() {
  document.getElementById('app-theme-1-scrim')?.classList.remove('is-open');
  const modal = document.getElementById('app-theme-1-modal');
  if (modal) {
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
  }
  const drawer = document.getElementById('app-theme-1-drawer');
  if (drawer) {
    drawer.classList.remove('is-open');
    drawer.setAttribute('aria-hidden', 'true');
  }
  const cmd = document.getElementById('app-theme-1-cmd');
  if (cmd) cmd.classList.remove('is-open');
}

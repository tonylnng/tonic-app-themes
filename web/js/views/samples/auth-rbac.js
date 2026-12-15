import { esc, showToast, openModal } from '../../ui-helpers.js';

export function renderAuthRbac(root) {
  let authCardMode = 'signin'; // signin | otp | password
  let roles = [
    { role: 'Admin', desc: 'Workspace topology, gateway, users', public: true, internal: true, confidential: false, note: 'Admins manage infra without seeing private project files.' },
    { role: 'Member', desc: 'Standard engineering & AI contributors', public: true, internal: true, confidential: true, note: 'Scoped to assigned project clearances.' },
    { role: 'Guest', desc: 'External vendor / auditor invitee', public: true, internal: true, confidential: false, note: 'Hard-capped at Internal clearance.' },
  ];

  const draw = () => {
    root.innerHTML = `
      <div class="app-theme-1-enter app-theme-1-stack" data-review-target="app-theme-1-sample-auth-rbac" data-review-label="Sample: Auth & RBAC Matrix">
        <div class="app-theme-1-panel-head">
          <div>
            <div class="app-theme-1-eyebrow">Sample 09 · Security &amp; Access</div>
            <h1 class="app-theme-1-h1" style="margin-top:4px">Auth Cards &amp; RBAC Clearance Matrix</h1>
            <p class="app-theme-1-panel-sub">Standardized sign-in / two-step OTP cards alongside Role x Data Classification enforcement.</p>
          </div>
          <button class="app-theme-1-btn is-primary" id="app-theme-1-rb-review">Run Quarterly Access Review</button>
        </div>

        <div class="app-theme-1-grid">
          <div class="app-theme-1-span-5 app-theme-1-panel">
            <div class="app-theme-1-seg" style="margin-bottom:16px">
              <button class="app-theme-1-seg-btn" data-au="signin" aria-pressed="${authCardMode === 'signin'}">Sign In</button>
              <button class="app-theme-1-seg-btn" data-au="otp" aria-pressed="${authCardMode === 'otp'}">2FA Code</button>
              <button class="app-theme-1-seg-btn" data-au="password" aria-pressed="${authCardMode === 'password'}">First Password</button>
            </div>

            ${authCardMode === 'signin' ? `
              <h2 class="app-theme-1-h2" style="margin-bottom:6px">Sign in to Tonic Workspace</h2>
              <p class="app-theme-1-panel-sub" style="margin-bottom:14px">Authenticated via Keycloak OIDC · On-Premise Realm</p>
              <div class="app-theme-1-fld"><label class="app-theme-1-label">Work Email</label><input class="app-theme-1-input" value="tony@toniclab.ai"></div>
              <div class="app-theme-1-fld"><label class="app-theme-1-label">Password</label><input class="app-theme-1-input" type="password" value="••••••••••••"></div>
              <button class="app-theme-1-btn is-primary" id="app-theme-1-au-go" style="width:100%">Continue</button>
            ` : authCardMode === 'otp' ? `
              <h2 class="app-theme-1-h2" style="margin-bottom:6px">Two-Step Verification</h2>
              <p class="app-theme-1-panel-sub" style="margin-bottom:14px">Enter the 6-digit code from your authenticator app.</p>
              <div class="app-theme-1-fld"><label class="app-theme-1-label">6-Digit Code</label><input class="app-theme-1-input app-theme-1-mono" value="482 910" style="text-align:center;font-size:18px;letter-spacing:.18em"></div>
              <button class="app-theme-1-btn is-yes" id="app-theme-1-au-go" style="width:100%">Verify &amp; Enter</button>
            ` : `
              <h2 class="app-theme-1-h2" style="margin-bottom:6px">Set Your First Password</h2>
              <p class="app-theme-1-panel-sub" style="margin-bottom:14px">Minimum 12 characters with mixed symbol strength.</p>
              <div class="app-theme-1-fld"><label class="app-theme-1-label">New Password</label><input class="app-theme-1-input" type="password" value="correct-horse-battery"></div>
              <div class="app-theme-1-bar"><i style="width:88%"></i></div>
              <span class="app-theme-1-hint" style="display:block;margin:6px 0 12px">Strength: Strong (Mint verified)</span>
              <button class="app-theme-1-btn is-primary" id="app-theme-1-au-go" style="width:100%">Activate Account</button>
            `}
          </div>

          <div class="app-theme-1-span-7 app-theme-1-panel">
            <h2 class="app-theme-1-h3" style="margin-bottom:12px">Role x Classification Clearance Matrix</h2>
            <div class="app-theme-1-table-wrap is-mobile-cards">
              <table class="app-theme-1-table">
                <thead><tr><th>Role</th><th>Public</th><th>Internal</th><th>Confidential</th></tr></thead>
                <tbody>
                  ${roles.map((r, idx) => `
                    <tr>
                      <td data-label="Role"><strong>${esc(r.role)}</strong><div class="app-theme-1-faint" style="font-size:11.5px">${esc(r.note)}</div></td>
                      <td data-label="Public"><input type="checkbox" ${r.public ? 'checked' : ''} data-rb-idx="${idx}" data-rb-k="public"></td>
                      <td data-label="Internal"><input type="checkbox" ${r.internal ? 'checked' : ''} data-rb-idx="${idx}" data-rb-k="internal"></td>
                      <td data-label="Confidential"><input type="checkbox" ${r.confidential ? 'checked' : ''} ${r.role === 'Guest' ? 'disabled title="Guests cannot hold Confidential clearance"' : ''} data-rb-idx="${idx}" data-rb-k="confidential"></td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    `;

    root.querySelectorAll('[data-au]').forEach((b) => {
      b.addEventListener('click', () => { authCardMode = b.getAttribute('data-au'); draw(); });
    });
    root.querySelector('#app-theme-1-au-go')?.addEventListener('click', () => {
      showToast('Simulated OIDC auth step succeeded', { variant: 'ok' });
    });
    root.querySelectorAll('[data-rb-idx]').forEach((chk) => {
      chk.addEventListener('change', () => {
        roles[Number(chk.getAttribute('data-rb-idx'))][chk.getAttribute('data-rb-k')] = chk.checked;
        showToast('Updated RBAC clearance cell', { variant: 'live' });
      });
    });
    root.querySelector('#app-theme-1-rb-review')?.addEventListener('click', () => {
      openModal({
        title: 'Confirm Quarterly Access Review?',
        bodyHtml: '<p>2 stale guest tokens older than 90 days will be revoked immediately across all workspaces.</p>',
        dangerImpact: ['Revokes guest token for external auditor (last active 94 days ago)', 'Notifies workspace admins via Audit Trail'],
        confirmLabel: 'Approve & Revoke Stale',
        confirmVariant: 'is-primary',
        onConfirm: () => showToast('Access review certified & stale token revoked', { variant: 'ok' }),
      });
    });
  };

  draw();
}

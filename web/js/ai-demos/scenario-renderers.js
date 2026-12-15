import { esc, showToast } from '../ui-helpers.js';

const DEMO_STATES = {
  'ai-01': { activeClaim: 1 },
  'ai-02': { showResolved: false },
  'ai-03': { unlocked: false, q: 'rack power' },
  'ai-04': { view: 'v2', flipped: false },
  'ai-05': { idx: 0, decided: 0 },
  'ai-06': { route: 'local', redact: true },
  'ai-07': { confidence: 64 },
  'ai-08': { expanded: 2 },
  'ai-09': { step: 2, loops: 1 },
  'ai-10': { workers: [
    { name: 'Research-1', color: 'var(--a-res)', st: 'done', pct: 100 },
    { name: 'Build-2', color: 'var(--a-build)', st: 'live', pct: 68 },
    { name: 'Critic-1', color: 'var(--a-critic)', st: 'warn', pct: 40 },
  ] },
  'ai-11': { hasApproval: true, validated: null },
  'ai-12': { scope: 'once', executed: false },
  'ai-13': { mode: 'zh', accepted: false },
  'ai-14': { extracted: false },
  'ai-15': { chips: ['risk = high', 'spend > HK$50k'] },
  'ai-16': { chosen: null },
  'ai-17': { checked: [true, false] },
  'ai-18': { selectedPoint: 2 },
  'ai-19': { failover: false },
  'ai-20': { scope: 'project', promoted: false },
};

export const SCENARIO_RENDERERS = {
  'ai-01': (host) => {
    const st = DEMO_STATES['ai-01'];
    const evidence = {
      1: 'DGX Cluster Telemetry Log #482: On-premise inference SLA sustained 98.4% over trailing 30d.',
      2: 'Cloud Burst Ledger: Q2 spend tracked at HK$13,420 against HK$14,000 policy ceiling.',
    };
    host.innerHTML = `
      <article class="app-theme-1-paper" style="padding:16px 18px">
        <p style="font-size:14px;margin-bottom:10px">Local cluster hits <span class="app-theme-1-claim ${st.activeClaim === 1 ? 'is-active' : ''}" data-c="1">98.4% SLA<sup>1</sup></span>; <span class="app-theme-1-claim is-rephrased ${st.activeClaim === 2 ? 'is-active' : ''}" data-c="2">Q2 burst stayed under HK$14k<sup>2</sup></span>.</p>
        <div style="padding:8px 10px;border-radius:10px;background:var(--paper2);border:1px solid var(--pline);font:550 12px var(--text)">
          <strong>Evidence #${st.activeClaim}:</strong> ${esc(evidence[st.activeClaim])}
        </div>
      </article>
    `;
    host.querySelectorAll('[data-c]').forEach((el) => {
      el.addEventListener('click', () => { st.activeClaim = Number(el.getAttribute('data-c')); SCENARIO_RENDERERS['ai-01'](host); });
    });
  },

  'ai-02': (host) => {
    const st = DEMO_STATES['ai-02'];
    host.innerHTML = `
      <div class="app-theme-1-stack" style="gap:8px">
        <div class="app-theme-1-row" style="justify-content:space-between">
          <span class="app-theme-1-stp is-bad"><i></i>1 Contradiction Found</span>
          <button class="app-theme-1-btn is-sm" id="d02-tog">${st.showResolved ? 'Show Conflict' : 'Preview Reconciliation'}</button>
        </div>
        <div class="app-theme-1-paper app-theme-1-diff" style="padding:12px">
          <div style="font:650 12px var(--text);color:var(--pink2);margin-bottom:4px">Clause 4.2 · Payment Terms (MSA vs SOW-09)</div>
          <p style="font-size:13.5px;margin:0">${st.showResolved ? '<ins>Unified Net 30 days across MSA &amp; SOW-09</ins>' : '<del>MSA: Net 30 days</del> vs <ins>SOW-09: Net 45 days</ins>'}</p>
        </div>
      </div>
    `;
    host.querySelector('#d02-tog').addEventListener('click', () => { st.showResolved = !st.showResolved; SCENARIO_RENDERERS['ai-02'](host); });
  },

  'ai-03': (host) => {
    const st = DEMO_STATES['ai-03'];
    host.innerHTML = `
      <div class="app-theme-1-stack" style="gap:8px">
        <input class="app-theme-1-input" id="d03-q" value="${esc(st.q)}" style="height:32px" placeholder="Search corpus...">
        <div class="app-theme-1-panel is-recessed" style="padding:10px">
          <div class="app-theme-1-row" style="justify-content:space-between">
            <strong>Rack Power Budget 2027.xlsx</strong>
            <span class="app-theme-1-dc is-confidential">Confidential</span>
          </div>
          <div style="margin-top:6px;font-size:12px">
            ${st.unlocked ? '<span class="app-theme-1-yes">Temporary read granted: 18.4 kW peak allocation verified.</span>' : `<span class="app-theme-1-faint">Locked above viewer clearance.</span> <button class="app-theme-1-btn is-sm is-warn" id="d03-req">Request Access</button>`}
          </div>
        </div>
      </div>
    `;
    host.querySelector('#d03-q').addEventListener('input', (e) => { st.q = e.target.value; });
    host.querySelector('#d03-req')?.addEventListener('click', () => { st.unlocked = true; showToast('Simulated clearance granted', { variant: 'ok' }); SCENARIO_RENDERERS['ai-03'](host); });
  },

  'ai-04': (host) => {
    const st = DEMO_STATES['ai-04'];
    host.innerHTML = `
      <div class="app-theme-1-stack" style="gap:8px">
        <div class="app-theme-1-row" style="justify-content:space-between">
          <div class="app-theme-1-seg">
            <button class="app-theme-1-seg-btn" data-v="v1" aria-pressed="${st.view === 'v1'}">v1</button>
            <button class="app-theme-1-seg-btn" data-v="v2" aria-pressed="${st.view === 'v2'}">v2</button>
            <button class="app-theme-1-seg-btn" data-v="diff" aria-pressed="${st.view === 'diff'}">Diff</button>
          </div>
          <button class="app-theme-1-btn is-sm" id="d04-flip">${st.flipped ? 'Front' : 'Provenance'}</button>
        </div>
        ${st.flipped ? `<div class="app-theme-1-panel is-recessed" style="padding:12px;font-size:12px"><strong>Model:</strong> Qwen3.5-122B-FP8 · <strong>Sources:</strong> Telemetry + Finance · <strong>Egress:</strong> 0 bytes</div>` : `
          <div class="app-theme-1-paper app-theme-1-diff" style="padding:12px">
            <p style="font-size:13.5px;margin:0">${st.view === 'v1' ? 'Cluster utilization averaged 61% this week.' : st.view === 'v2' ? 'Cluster utilization averaged 68% with zero thermal throttles.' : 'Cluster utilization averaged <del>61%</del> <ins>68% with zero thermal throttles</ins>.'}</p>
          </div>
        `}
      </div>
    `;
    host.querySelectorAll('[data-v]').forEach((b) => b.addEventListener('click', () => { st.view = b.getAttribute('data-v'); SCENARIO_RENDERERS['ai-04'](host); }));
    host.querySelector('#d04-flip').addEventListener('click', () => { st.flipped = !st.flipped; SCENARIO_RENDERERS['ai-04'](host); });
  },

  'ai-05': (host) => {
    const st = DEMO_STATES['ai-05'];
    const queue = ['Send Vendor NDA Draft (External)', 'Raise Cloud Cap to HK$18k', 'Archive Legacy Route #04'];
    const cur = queue[st.idx % queue.length];
    host.innerHTML = `
      <div class="app-theme-1-panel is-recessed" style="padding:12px">
        <div class="app-theme-1-row" style="justify-content:space-between;margin-bottom:8px">
          <span class="app-theme-1-stp is-warn"><i></i>Needs You (${st.decided} decided)</span>
          <span class="app-theme-1-mono app-theme-1-faint">87% certainty</span>
        </div>
        <strong style="display:block;margin-bottom:10px">${esc(cur)}</strong>
        <div class="app-theme-1-row" style="gap:6px">
          <button class="app-theme-1-btn is-sm is-yes" id="d05-ok">Approve</button>
          <button class="app-theme-1-btn is-sm" id="d05-skip">Skip</button>
        </div>
      </div>
    `;
    host.querySelector('#d05-ok').addEventListener('click', () => { st.decided++; st.idx++; showToast('Approved action', { variant: 'ok' }); SCENARIO_RENDERERS['ai-05'](host); });
    host.querySelector('#d05-skip').addEventListener('click', () => { st.idx++; SCENARIO_RENDERERS['ai-05'](host); });
  },

  'ai-06': (host) => {
    const st = DEMO_STATES['ai-06'];
    host.innerHTML = `
      <div class="app-theme-1-stack" style="gap:8px">
        <div class="app-theme-1-row" style="justify-content:space-between">
          <span class="app-theme-1-shield ${st.route === 'cloud' ? 'is-cloud' : ''}"><span>${st.route === 'local' ? 'On your network (pgx-01)' : 'Cloud Egress (Redacted)'}</span></span>
          <button class="app-theme-1-btn is-sm" id="d06-sw">Switch to ${st.route === 'local' ? 'Cloud' : 'Local'}</button>
        </div>
        <div class="app-theme-1-mono" style="padding:9px;border-radius:10px;background:var(--bg2);font-size:12px">
          Payload: Contact ${st.route === 'cloud' ? '<span class="app-theme-1-unsure">[EMAIL_REDACTED]</span>' : 'ops@toniccompute.hk'} · HKID ${st.route === 'cloud' ? '<span class="app-theme-1-unsure">[HKID_REDACTED]</span>' : 'Y482910(4)'}
        </div>
      </div>
    `;
    host.querySelector('#d06-sw').addEventListener('click', () => { st.route = st.route === 'local' ? 'cloud' : 'local'; SCENARIO_RENDERERS['ai-06'](host); });
  },

  'ai-07': (host) => {
    const st = DEMO_STATES['ai-07'];
    const low = st.confidence < 80;
    host.innerHTML = `
      <div class="app-theme-1-stack" style="gap:8px">
        <div class="app-theme-1-row" style="justify-content:space-between">
          <span style="font-size:12.5px">Confidence: <strong class="app-theme-1-mono">${st.confidence}%</strong> (Policy >= 80%)</span>
          <span class="app-theme-1-stp ${low ? 'is-warn' : 'is-ok'}"><i></i>${low ? 'Escalate to L2 Human' : 'Auto-Proceed Safe'}</span>
        </div>
        <input class="app-theme-1-range" type="range" min="35" max="98" value="${st.confidence}" id="d07-rng">
        <div class="app-theme-1-alert ${low ? 'is-warn' : 'is-ok'}" style="padding:8px 10px;font-size:12px">${low ? 'Paused automatically — bundled partial context for Finance Reviewer.' : 'Confidence clears policy gate.'}</div>
      </div>
    `;
    host.querySelector('#d07-rng').addEventListener('input', (e) => { st.confidence = Number(e.target.value); SCENARIO_RENDERERS['ai-07'](host); });
  },

  'ai-08': (host) => {
    const st = DEMO_STATES['ai-08'];
    const steps = [
      { id: 1, name: 'retrieve_kb', ms: '84ms', tok: '320 tok', json: '{ "hits": 4, "ceiling": "internal" }' },
      { id: 2, name: 'verify_claims', ms: '142ms', tok: '610 tok', json: '{ "verified": 3, "rephrased": 1 }' },
    ];
    host.innerHTML = `
      <div class="app-theme-1-stack" style="gap:6px">
        ${steps.map((s) => `
          <button type="button" class="app-theme-1-panel is-recessed" data-s="${s.id}" style="padding:9px;text-align:left;width:100%">
            <div class="app-theme-1-row" style="justify-content:space-between;font-size:12px">
              <strong class="app-theme-1-mono">step_${s.id} · ${s.name}</strong>
              <span class="app-theme-1-faint app-theme-1-mono">${s.ms} · ${s.tok}</span>
            </div>
            ${st.expanded === s.id ? `<pre class="app-theme-1-mono" style="font-size:11px;margin-top:6px;color:var(--live)">${esc(s.json)}</pre>` : ''}
          </button>
        `).join('')}
      </div>
    `;
    host.querySelectorAll('[data-s]').forEach((b) => b.addEventListener('click', () => { st.expanded = Number(b.getAttribute('data-s')); SCENARIO_RENDERERS['ai-08'](host); }));
  },

  'ai-09': (host) => {
    const st = DEMO_STATES['ai-09'];
    const names = ['Research', 'Build', 'Critic', 'Verify'];
    host.innerHTML = `
      <div class="app-theme-1-stack" style="gap:8px">
        <div class="app-theme-1-journey" style="padding:8px">
          ${names.map((nm, i) => `<div class="app-theme-1-stn ${i < st.step ? 'is-done' : i === st.step ? 'is-active' : ''}" style="min-width:65px"><span class="app-theme-1-stn-dot">${i + 1}</span><small>${nm}</small></div>`).join('')}
        </div>
        <div class="app-theme-1-row" style="justify-content:space-between">
          <span class="app-theme-1-stp is-warn">Critic Rev ${st.loops}</span>
          <button class="app-theme-1-btn is-sm" id="d09-next">Advance Station</button>
        </div>
      </div>
    `;
    host.querySelector('#d09-next').addEventListener('click', () => { st.step = (st.step + 1) % 4; SCENARIO_RENDERERS['ai-09'](host); });
  },

  'ai-10': (host) => {
    const st = DEMO_STATES['ai-10'];
    host.innerHTML = `
      <div class="app-theme-1-stack" style="gap:6px">
        ${st.workers.map((w, idx) => `
          <div class="app-theme-1-panel is-recessed" style="padding:8px 10px">
            <div class="app-theme-1-row" style="justify-content:space-between;margin-bottom:5px;font-size:12px">
              <div class="app-theme-1-row" style="gap:6px"><span class="app-theme-1-glyph is-sm" style="--agent-c:${w.color}">${w.name[0]}</span><strong>${w.name}</strong></div>
              <button class="app-theme-1-btn is-sm is-ghost" data-w="${idx}">${w.st === 'done' ? 'Done' : 'Boost +20%'}</button>
            </div>
            <div class="app-theme-1-bar ${w.st === 'warn' ? 'is-warn' : w.st === 'live' ? 'is-live' : ''}"><i style="width:${w.pct}%"></i></div>
          </div>
        `).join('')}
      </div>
    `;
    host.querySelectorAll('[data-w]').forEach((b) => b.addEventListener('click', () => {
      const w = st.workers[Number(b.getAttribute('data-w'))];
      w.pct = Math.min(100, w.pct + 20);
      if (w.pct === 100) w.st = 'done';
      SCENARIO_RENDERERS['ai-10'](host);
    }));
  },

  'ai-11': (host) => {
    const st = DEMO_STATES['ai-11'];
    host.innerHTML = `
      <div class="app-theme-1-stack" style="gap:8px">
        <div class="app-theme-1-row" style="font-size:12px">
          <span class="app-theme-1-stp is-live">Trigger</span> →
          <span class="app-theme-1-stp is-ok">Draft</span> →
          ${st.hasApproval ? '<span class="app-theme-1-stp is-warn">Approval Gate</span> →' : ''}
          <span class="app-theme-1-stp ${st.hasApproval ? 'is-ok' : 'is-bad'}">Publish</span>
        </div>
        <div class="app-theme-1-row">
          <button class="app-theme-1-btn is-sm" id="d11-tog">${st.hasApproval ? 'Remove Approval Gate' : '+ Insert Approval Gate'}</button>
        </div>
        <div class="app-theme-1-alert ${st.hasApproval ? 'is-ok' : 'is-bad'}" style="padding:8px 10px;font-size:12px">${st.hasApproval ? 'Policy Valid: External publish gated by human review.' : 'Blocked: External write requires an Approval Gate.'}</div>
      </div>
    `;
    host.querySelector('#d11-tog').addEventListener('click', () => { st.hasApproval = !st.hasApproval; SCENARIO_RENDERERS['ai-11'](host); });
  },

  'ai-12': (host) => {
    const st = DEMO_STATES['ai-12'];
    host.innerHTML = `
      <div class="app-theme-1-panel is-recessed" style="padding:10px">
        <div class="app-theme-1-row" style="justify-content:space-between;margin-bottom:6px">
          <strong class="app-theme-1-mono" style="font-size:12px">github.create_pr</strong>
          <span class="app-theme-1-stp is-warn">Write + Egress</span>
        </div>
        <div class="app-theme-1-row" style="gap:6px;margin-bottom:8px">
          <button class="app-theme-1-chip" aria-pressed="${st.scope === 'once'}" data-sc="once">Allow Once</button>
          <button class="app-theme-1-chip" aria-pressed="${st.scope === 'deny'}" data-sc="deny">Deny</button>
        </div>
        <button class="app-theme-1-btn is-sm ${st.scope === 'deny' ? 'is-danger-soft' : 'is-yes'}" id="d12-go">${st.executed ? 'Executed (Logged)' : st.scope === 'deny' ? 'Block Tool Call' : 'Authorize & Run'}</button>
      </div>
    `;
    host.querySelectorAll('[data-sc]').forEach((b) => b.addEventListener('click', () => { st.scope = b.getAttribute('data-sc'); st.executed = false; SCENARIO_RENDERERS['ai-12'](host); }));
    host.querySelector('#d12-go').addEventListener('click', () => { st.executed = true; showToast(st.scope === 'deny' ? 'MCP call denied' : 'MCP action authorized once', { variant: st.scope === 'deny' ? 'warn' : 'ok' }); SCENARIO_RENDERERS['ai-12'](host); });
  },

  'ai-13': (host) => {
    const st = DEMO_STATES['ai-13'];
    host.innerHTML = `
      <div class="app-theme-1-stack" style="gap:8px">
        <div class="app-theme-1-row">
          <button class="app-theme-1-chip" data-m="zh" aria-pressed="${st.mode === 'zh'}">EN → 繁體中文</button>
          <button class="app-theme-1-chip" data-m="concise" aria-pressed="${st.mode === 'concise'}">Executive Polish</button>
        </div>
        <div class="app-theme-1-paper app-theme-1-diff" style="padding:11px">
          ${st.accepted ? '<ins>所有機密推論均於本地安全節點執行。</ins>' : st.mode === 'zh' ? '<del>Confidential inference stays local.</del> <ins>所有機密推論均於本地安全節點執行。</ins>' : '<del>We try to keep confidential inference local when possible.</del> <ins>Confidential inference executes strictly on-premise.</ins>'}
        </div>
        <button class="app-theme-1-btn is-sm is-yes" id="d13-acc">${st.accepted ? 'Accepted (Reset)' : 'Accept Diff'}</button>
      </div>
    `;
    host.querySelectorAll('[data-m]').forEach((b) => b.addEventListener('click', () => { st.mode = b.getAttribute('data-m'); st.accepted = false; SCENARIO_RENDERERS['ai-13'](host); }));
    host.querySelector('#d13-acc').addEventListener('click', () => { st.accepted = !st.accepted; SCENARIO_RENDERERS['ai-13'](host); });
  },

  'ai-14': (host) => {
    const st = DEMO_STATES['ai-14'];
    host.innerHTML = `
      <div class="app-theme-1-stack" style="gap:8px">
        <button class="app-theme-1-btn is-sm is-primary" id="d14-drop">${st.extracted ? 'Reset Simulated Invoice' : 'Simulate Invoice PDF Drop'}</button>
        <div class="app-theme-1-grid" style="gap:8px">
          <div class="app-theme-1-span-6 app-theme-1-fld" style="margin:0"><label class="app-theme-1-label" style="font-size:11.5px">Vendor <span class="app-theme-1-stp is-ok">99%</span></label><input class="app-theme-1-input" style="height:30px" value="${st.extracted ? 'VND-101 Tonic Compute' : ''}"></div>
          <div class="app-theme-1-span-6 app-theme-1-fld ${st.extracted ? 'is-warn' : ''}" style="margin:0"><label class="app-theme-1-label" style="font-size:11.5px">Total <span class="app-theme-1-stp is-warn">74% Verify</span></label><input class="app-theme-1-input" style="height:30px" value="${st.extracted ? 'HKD 48,250.00' : ''}"></div>
        </div>
      </div>
    `;
    host.querySelector('#d14-drop').addEventListener('click', () => { st.extracted = !st.extracted; SCENARIO_RENDERERS['ai-14'](host); });
  },

  'ai-15': (host) => {
    const st = DEMO_STATES['ai-15'];
    host.innerHTML = `
      <div class="app-theme-1-stack" style="gap:8px">
        <div class="app-theme-1-mono" style="font-size:12px;color:var(--ink2)">Query: "Show high-risk vendors over HK$50k"</div>
        <div class="app-theme-1-row" style="gap:6px">
          ${st.chips.map((c, i) => `<button class="app-theme-1-chip is-active" data-rm="${i}">${esc(c)} ×</button>`).join('')}
          ${st.chips.length === 0 ? `<button class="app-theme-1-btn is-sm" id="d15-rst">Restore NL Filters</button>` : ''}
        </div>
        <div class="app-theme-1-panel is-recessed" style="padding:8px 10px;font-size:12px">Matching rows: <strong>${st.chips.length === 0 ? 5 : st.chips.length === 1 ? 2 : 1}</strong> · VND-104 Harbour Security (HK$400k)</div>
      </div>
    `;
    host.querySelectorAll('[data-rm]').forEach((b) => b.addEventListener('click', () => { st.chips.splice(Number(b.getAttribute('data-rm')), 1); SCENARIO_RENDERERS['ai-15'](host); }));
    host.querySelector('#d15-rst')?.addEventListener('click', () => { st.chips = ['risk = high', 'spend > HK$50k']; SCENARIO_RENDERERS['ai-15'](host); });
  },

  'ai-16': (host) => {
    const st = DEMO_STATES['ai-16'];
    host.innerHTML = `
      <div class="app-theme-1-stack" style="gap:8px">
        <div class="app-theme-1-alert is-bad" style="padding:7px 10px;font-size:12px"><strong>Clash:</strong> Dec 20 overlaps HK Holiday + DGX Swap.</div>
        <div class="app-theme-1-row">
          <button class="app-theme-1-btn is-sm ${st.chosen === 'A' ? 'is-yes' : ''}" data-slot="A">Slot A: Dec 22 10:00 (0 clashes)</button>
          <button class="app-theme-1-btn is-sm ${st.chosen === 'B' ? 'is-yes' : ''}" data-slot="B">Slot B: Dec 23 15:00 (80% load)</button>
        </div>
      </div>
    `;
    host.querySelectorAll('[data-slot]').forEach((b) => b.addEventListener('click', () => { st.chosen = b.getAttribute('data-slot'); showToast(`Applied Proposal ${st.chosen}`, { variant: 'ok' }); SCENARIO_RENDERERS['ai-16'](host); }));
  },

  'ai-17': (host) => {
    const st = DEMO_STATES['ai-17'];
    host.innerHTML = `
      <div class="app-theme-1-stack" style="gap:8px">
        <div class="app-theme-1-row" style="justify-content:space-between"><span class="app-theme-1-stp is-bad"><i></i>502 API Gateway</span><span class="app-theme-1-mono app-theme-1-live">91% TLS Expiry Match</span></div>
        <code class="app-theme-1-mono" style="padding:7px;border-radius:8px;background:var(--bg2);font-size:11.5px">docker exec app-theme-1-api openssl x509 -dates</code>
        <label class="app-theme-1-check" style="font-size:12px"><input type="checkbox" id="d17-c1" ${st.checked[1] ? 'checked' : ''}> Renew internal cert &amp; verify /healthz</label>
      </div>
    `;
    host.querySelector('#d17-c1').addEventListener('change', (e) => { st.checked[1] = e.target.checked; SCENARIO_RENDERERS['ai-17'](host); });
  },

  'ai-18': (host) => {
    const st = DEMO_STATES['ai-18'];
    const pts = [{ x: 20, y: 60, lbl: 'Mon: 112k tok (Normal)' }, { x: 110, y: 55, lbl: 'Wed: 124k tok (Normal)' }, { x: 200, y: 14, lbl: 'Fri: 490k tok (+3.8σ · Batch OCR Retry Loop)' }];
    host.innerHTML = `
      <div class="app-theme-1-stack" style="gap:6px">
        <svg viewBox="0 0 260 76" style="width:100%;height:72px;background:var(--bg2);border-radius:10px">
          <polyline fill="none" stroke="var(--live)" stroke-width="2" points="20,60 65,58 110,55 155,48 200,14 240,52" />
          ${pts.map((p, i) => `<circle cx="${p.x}" cy="${p.y}" r="6" fill="${i === 2 ? 'var(--no)' : 'var(--yes)'}" style="cursor:pointer" data-pt="${i}" />`).join('')}
        </svg>
        <div class="app-theme-1-mono" style="font-size:11.5px">${esc(pts[st.selectedPoint].lbl)}</div>
      </div>
    `;
    host.querySelectorAll('[data-pt]').forEach((c) => c.addEventListener('click', () => { st.selectedPoint = Number(c.getAttribute('data-pt')); SCENARIO_RENDERERS['ai-18'](host); }));
  },

  'ai-19': (host) => {
    const st = DEMO_STATES['ai-19'];
    host.innerHTML = `
      <div class="app-theme-1-row" style="justify-content:space-between;align-items:center">
        <div>
          <span class="app-theme-1-stp ${st.failover ? 'is-warn' : 'is-ok'}"><i></i>${st.failover ? 'Failover -> Node B (Public Only)' : 'Primary -> Node A vLLM (68% VRAM)'}</span>
          <div class="app-theme-1-faint" style="font-size:11.5px;margin-top:4px">${st.failover ? 'Confidential traffic stays paused locally.' : 'All 3 tiers healthy.'}</div>
        </div>
        <button class="app-theme-1-btn is-sm" id="d19-tog">${st.failover ? 'Restore Node A' : 'Simulate Failover'}</button>
      </div>
    `;
    host.querySelector('#d19-tog').addEventListener('click', () => { st.failover = !st.failover; SCENARIO_RENDERERS['ai-19'](host); });
  },

  'ai-20': (host) => {
    const st = DEMO_STATES['ai-20'];
    host.innerHTML = `
      <div class="app-theme-1-stack" style="gap:8px">
        <div class="app-theme-1-row" style="justify-content:space-between">
          <span class="app-theme-1-stp is-ok"><i></i>Eval Pass: 96% (+4%)</span>
          <span class="app-theme-1-mono app-theme-1-faint">Scope: ${esc(st.scope)}</span>
        </div>
        <div class="app-theme-1-row" style="gap:6px">
          ${['session', 'project', 'workspace'].map((sc) => `<button class="app-theme-1-chip" data-ms="${sc}" aria-pressed="${st.scope === sc}">${sc}</button>`).join('')}
          <button class="app-theme-1-btn is-sm is-primary" id="d20-prom">${st.promoted ? 'Promoted ✓' : 'Promote Rule'}</button>
        </div>
      </div>
    `;
    host.querySelectorAll('[data-ms]').forEach((b) => b.addEventListener('click', () => { st.scope = b.getAttribute('data-ms'); SCENARIO_RENDERERS['ai-20'](host); }));
    host.querySelector('#d20-prom').addEventListener('click', () => { st.promoted = true; showToast(`Promoted rule to ${st.scope} memory`, { variant: 'ok' }); SCENARIO_RENDERERS['ai-20'](host); });
  },
};

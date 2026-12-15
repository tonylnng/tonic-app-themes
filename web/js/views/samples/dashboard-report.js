import { esc } from '../../ui-helpers.js';

export function renderDashboardReport(root) {
  let flipped = false;

  const draw = () => {
    root.innerHTML = `
      <div class="app-theme-1-enter app-theme-1-stack" data-review-target="app-theme-1-sample-dashboard-report" data-review-label="Sample: Dashboard & Paper Report">
        <div class="app-theme-1-panel-head">
          <div>
            <div class="app-theme-1-eyebrow">Sample 10 · Telemetry &amp; Executive Briefings</div>
            <h1 class="app-theme-1-h1" style="margin-top:4px">Executive Dashboard &amp; 3D Paper Report</h1>
            <p class="app-theme-1-panel-sub">KPI tiles, pure-SVG trend chart, VRAM Capacity Tanks, Privacy Egress Ledger, and flippable Warm Paper report.</p>
          </div>
          <button class="app-theme-1-btn is-primary" id="app-theme-1-dr-flip">${flipped ? 'Show Report Front' : 'Flip Sheet (Provenance)'}</button>
        </div>

        <section class="app-theme-1-kpis">
          <div class="app-theme-1-kpi"><div class="app-theme-1-kpi-lbl">Local Inference Share</div><div class="app-theme-1-kpi-val app-theme-1-yes">94.2%</div><div class="app-theme-1-kpi-delta">+3.1% vs last week</div></div>
          <div class="app-theme-1-kpi"><div class="app-theme-1-kpi-lbl">P95 Gateway Latency</div><div class="app-theme-1-kpi-val">142 ms</div><div class="app-theme-1-kpi-delta app-theme-1-live">Node A + B balanced</div></div>
          <div class="app-theme-1-kpi"><div class="app-theme-1-kpi-lbl">Blocked Egress Attempts</div><div class="app-theme-1-kpi-val app-theme-1-no">4</div><div class="app-theme-1-kpi-delta">100% caught pre-send</div></div>
          <div class="app-theme-1-kpi"><div class="app-theme-1-kpi-lbl">Monthly Cloud Spend</div><div class="app-theme-1-kpi-val">HK$ 4,210</div><div class="app-theme-1-kpi-delta app-theme-1-unsure">42% of HK$ 10k cap</div></div>
        </section>

        <div class="app-theme-1-grid">
          <div class="app-theme-1-span-5 app-theme-1-panel">
            <h2 class="app-theme-1-h3" style="margin-bottom:12px">DGX Cluster VRAM &amp; Budget Tanks</h2>
            <div class="app-theme-1-tanks">
              <div class="app-theme-1-tank">
                <div class="app-theme-1-tank-box"><i style="height:68%;background:var(--yes)"></i><div class="app-theme-1-tank-lim" style="bottom:85%"></div></div>
                <strong style="font-size:12.5px">Node A VRAM</strong>
                <span class="app-theme-1-mono app-theme-1-faint">87 / 128 GB</span>
              </div>
              <div class="app-theme-1-tank">
                <div class="app-theme-1-tank-box"><i style="height:49%;background:var(--live)"></i><div class="app-theme-1-tank-lim" style="bottom:85%"></div></div>
                <strong style="font-size:12.5px">Node B VRAM</strong>
                <span class="app-theme-1-mono app-theme-1-faint">63 / 128 GB</span>
              </div>
              <div class="app-theme-1-tank">
                <div class="app-theme-1-tank-box"><i style="height:82%;background:var(--unsure)"></i><div class="app-theme-1-tank-lim" style="bottom:90%"></div></div>
                <strong style="font-size:12.5px">API Budget</strong>
                <span class="app-theme-1-mono app-theme-1-faint">82% Cap</span>
              </div>
            </div>

            <h3 class="app-theme-1-h3" style="margin:20px 0 8px">7-Day Local vs Cloud Volume</h3>
            <svg viewBox="0 0 360 90" style="width:100%;height:90px">
              <polyline fill="none" stroke="var(--yes)" stroke-width="2.5" points="10,65 65,58 120,42 175,46 230,28 285,22 345,16" />
              <polyline fill="none" stroke="var(--unsure)" stroke-width="2" stroke-dasharray="4 4" points="10,75 65,78 120,70 175,68 230,74 285,79 345,76" />
            </svg>
          </div>

          <div class="app-theme-1-span-7">
            <div class="app-theme-1-sheet-wrap ${flipped ? 'is-flipped' : ''}">
              <div class="app-theme-1-sheet-inner">
                <article class="app-theme-1-sheet-face app-theme-1-paper">
                  <div class="app-theme-1-paper-kicker">Executive Summary · Verified Sheet</div>
                  <h2>Q4 AI Infrastructure &amp; Privacy Digest</h2>
                  <p>On-premise cluster capacity sustained <span class="app-theme-1-claim">94.2% of all inference requests<sup>1</sup></span> during peak December workloads without exceeding thermal limits.</p>
                  <p>Four Confidential document queries attempting external routing were <span class="app-theme-1-claim">intercepted automatically by the Gateway Shield<sup>2</sup></span>, while <span class="app-theme-1-claim is-rephrased">cloud burst spend remains 58% below quarterly allocation<sup>3</sup></span>.</p>
                  <div class="app-theme-1-paper-foot">
                    <span>Click "Flip Sheet" for full run provenance</span>
                    <button class="app-theme-1-paper-btn" id="app-theme-1-dr-flip-in" style="margin-left:auto">Flip Sheet →</button>
                  </div>
                </article>
                <div class="app-theme-1-sheet-face app-theme-1-paper-back">
                  <h2 class="app-theme-1-h2" style="margin-bottom:6px">Back of Sheet · Provenance &amp; Egress Ledger</h2>
                  <p class="app-theme-1-panel-sub" style="margin-bottom:14px">Every generated executive briefing records exact model, corpus citations, and egress verdict.</p>
                  <dl class="app-theme-1-kv" style="margin-bottom:16px">
                    <dt>Model Route</dt><dd class="app-theme-1-mono">local-vllm · Qwen3.5-122B-FP8 (On-Premise)</dd>
                    <dt>Sources Verified</dt><dd>Prometheus pgx-02, Gateway Egress Log, Finance Ledger</dd>
                    <dt>Egress Bytes</dt><dd class="app-theme-1-yes">0 bytes sent outside local tailnet</dd>
                  </dl>
                  <button class="app-theme-1-btn is-sm" id="app-theme-1-dr-flip-back">← Back to Front Sheet</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    const doFlip = () => { flipped = !flipped; draw(); };
    root.querySelector('#app-theme-1-dr-flip')?.addEventListener('click', doFlip);
    root.querySelector('#app-theme-1-dr-flip-in')?.addEventListener('click', doFlip);
    root.querySelector('#app-theme-1-dr-flip-back')?.addEventListener('click', doFlip);
  };

  draw();
}

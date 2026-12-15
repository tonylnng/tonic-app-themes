import { esc, icon, showToast } from '../../ui-helpers.js';

export function renderAiAgentDesigner(root) {
  let nodes = [
    { id: 'n1', kind: 'trigger', label: 'Inbound Email / Webhook', x: 30, y: 120, cls: 'confidential', model: 'none', color: 'var(--a-orch)', xNote: 'Starts on invoice attachment' },
    { id: 'n2', kind: 'rag', label: 'KBMesh Policy Search', x: 270, y: 50, cls: 'confidential', model: 'bge-m3 (local)', color: 'var(--a-res)', xNote: 'Fetches vendor SLA & clearance' },
    { id: 'n3', kind: 'agent', label: 'Extractor LLM Agent', x: 270, y: 210, cls: 'confidential', model: 'cloud-gpt4o', color: 'var(--a-build)', xNote: 'Parses structured PO fields' },
    { id: 'n4', kind: 'approval', label: 'Human Approval Gate', x: 520, y: 120, cls: 'internal', model: 'human', color: 'var(--unsure)', xNote: 'Required before ERP write' },
    { id: 'n5', kind: 'output', label: 'Post Draft PO + Audit', x: 760, y: 120, cls: 'internal', model: 'erp-mcp', color: 'var(--yes)', xNote: 'Creates PO draft in ERP' },
  ];
  let edges = [
    ['n1', 'n2'],
    ['n1', 'n3'],
    ['n2', 'n4'],
    ['n3', 'n4'],
    ['n4', 'n5'],
  ];
  let selectedId = 'n3';
  let traceLog = [];
  let runningStep = '';

  const validateGraph = () => {
    const issues = [];
    for (const n of nodes) {
      if (n.cls === 'confidential' && n.model.startsWith('cloud')) {
        issues.push({ nodeId: n.id, msg: `Policy Violation on "${n.label}": Confidential classification cannot dispatch to ${n.model}. Switch to local vLLM or lower classification.` });
      }
      const connected = edges.some(([a, b]) => a === n.id || b === n.id);
      if (!connected) issues.push({ nodeId: n.id, msg: `Orphan node "${n.label}" has no edges.` });
    }
    if (!nodes.some((n) => n.kind === 'approval')) {
      issues.push({ nodeId: null, msg: 'Governance warning: Workflow lacks a Human Approval Gate before external Output.' });
    }
    return issues;
  };

  const draw = () => {
    const issues = validateGraph();
    const issueIds = new Set(issues.map((i) => i.nodeId).filter(Boolean));
    const sel = nodes.find((n) => n.id === selectedId) || nodes[0];

    const edgePaths = edges.map(([fromId, toId]) => {
      const a = nodes.find((n) => n.id === fromId);
      const b = nodes.find((n) => n.id === toId);
      if (!a || !b) return '';
      const x1 = a.x + 206;
      const y1 = a.y + 38;
      const x2 = b.x;
      const y2 = b.y + 38;
      const cx = (x1 + x2) / 2;
      return `<path d="M ${x1} ${y1} C ${cx} ${y1}, ${cx} ${y2}, ${x2} ${y2}" fill="none" stroke="var(--line3)" stroke-width="2" />`;
    }).join('');

    root.innerHTML = `
      <div class="app-theme-1-enter app-theme-1-stack" data-review-target="app-theme-1-sample-ai-agent-designer" data-review-label="Sample: AI Agent App Designer">
        <div class="app-theme-1-panel-head">
          <div>
            <div class="app-theme-1-eyebrow">Sample 07 · Agentic Studio</div>
            <h1 class="app-theme-1-h1" style="margin-top:4px">AI Agent App Designer</h1>
            <p class="app-theme-1-panel-sub">Node-graph routine builder with live policy validator (currently detects Confidential -&gt; Cloud violation) and simulated trace.</p>
          </div>
          <div class="app-theme-1-row">
            <button class="app-theme-1-btn is-sm" id="app-theme-1-ad-add">+ Add Tool Node</button>
            <button class="app-theme-1-btn is-sm is-primary" id="app-theme-1-ad-run">${icon('app-theme-1-i-sparkles', 'is-sm')} Run Dry-Test Trace</button>
          </div>
        </div>

        ${issues.length ? `
          <div class="app-theme-1-alert is-bad">
            <div>
              <strong>${issues.length} Graph Policy Issue(s) Detected:</strong>
              <ul style="margin:6px 0 0 18px;font-size:12.5px">${issues.map((i) => `<li>${esc(i.msg)}</li>`).join('')}</ul>
            </div>
          </div>
        ` : `<div class="app-theme-1-alert is-ok"><div><strong>Graph Policy Valid:</strong> All Confidential steps run on local nodes and pass through a Human Approval Gate.</div></div>`}

        <div class="app-theme-1-grid">
          <div class="app-theme-1-span-8">
            <div class="app-theme-1-canvas" style="min-height:390px">
              <svg width="1020" height="360" style="position:absolute;inset:0;pointer-events:none">${edgePaths}</svg>
              ${nodes.map((n) => `
                <div class="app-theme-1-node ${n.id === selectedId ? 'is-selected' : ''} ${issueIds.has(n.id) ? 'is-error' : ''} ${runningStep === n.id ? 'is-running' : ''}" data-ad-node="${esc(n.id)}" style="left:${n.x}px;top:${n.y}px">
                  <div class="app-theme-1-row" style="justify-content:space-between;margin-bottom:6px">
                    <span class="app-theme-1-glyph is-sm" style="--agent-c:${n.color}">${esc(n.kind.slice(0, 2).toUpperCase())}</span>
                    <span class="app-theme-1-dc is-${esc(n.cls)}">${esc(n.cls)}</span>
                  </div>
                  <strong style="display:block;font-size:13px;line-height:1.25">${esc(n.label)}</strong>
                  <div class="app-theme-1-mono app-theme-1-faint" style="font-size:11px;margin-top:4px">${esc(n.model)}</div>
                </div>
              `).join('')}
            </div>

            ${traceLog.length ? `
              <div class="app-theme-1-panel" style="margin-top:14px">
                <h2 class="app-theme-1-h3" style="margin-bottom:8px">Simulated Dry-Run Execution Trace</h2>
                <div class="app-theme-1-stack" style="gap:6px">
                  ${traceLog.map((t) => `<div class="app-theme-1-mono" style="font-size:12px"><span class="app-theme-1-stp is-${t.ok ? 'ok' : 'bad'}"><i></i>${t.ok ? 'PASS' : 'BLOCK'}</span> ${esc(t.text)}</div>`).join('')}
                </div>
              </div>
            ` : ''}
          </div>

          <div class="app-theme-1-span-4 app-theme-1-panel">
            <h2 class="app-theme-1-h3" style="margin-bottom:12px">Node Inspector</h2>
            ${sel ? `
              <div class="app-theme-1-fld">
                <label class="app-theme-1-label">Node Label</label>
                <input class="app-theme-1-input" id="app-theme-1-ad-lbl" value="${esc(sel.label)}">
              </div>
              <div class="app-theme-1-fld">
                <label class="app-theme-1-label">Model Route</label>
                <select class="app-theme-1-select" id="app-theme-1-ad-model">
                  <option value="local-vllm-qwen3.5" ${sel.model === 'local-vllm-qwen3.5' ? 'selected' : ''}>local-vllm-qwen3.5 (On-Premise)</option>
                  <option value="bge-m3 (local)" ${sel.model === 'bge-m3 (local)' ? 'selected' : ''}>bge-m3 (Local CPU)</option>
                  <option value="cloud-gpt4o" ${sel.model === 'cloud-gpt4o' ? 'selected' : ''}>cloud-gpt4o (External Cloud)</option>
                  <option value="human" ${sel.model === 'human' ? 'selected' : ''}>Human Operator Gate</option>
                  <option value="erp-mcp" ${sel.model === 'erp-mcp' ? 'selected' : ''}>ERP MCP Connector</option>
                  <option value="none" ${sel.model === 'none' ? 'selected' : ''}>Trigger (No LLM)</option>
                </select>
                <span class="app-theme-1-hint">Tip: Switch Node 3 from cloud-gpt4o to local-vllm-qwen3.5 to clear the Coral policy violation.</span>
              </div>
              <div class="app-theme-1-fld">
                <label class="app-theme-1-label">Data Classification Ceiling</label>
                <select class="app-theme-1-select" id="app-theme-1-ad-cls">
                  <option value="public" ${sel.cls === 'public' ? 'selected' : ''}>Public</option>
                  <option value="internal" ${sel.cls === 'internal' ? 'selected' : ''}>Internal</option>
                  <option value="confidential" ${sel.cls === 'confidential' ? 'selected' : ''}>Confidential</option>
                </select>
              </div>
              <div class="app-theme-1-fld" style="margin-bottom:0">
                <label class="app-theme-1-label">Guardrail / Prompt Note</label>
                <textarea class="app-theme-1-textarea" id="app-theme-1-ad-note">${esc(sel.xNote)}</textarea>
              </div>
            ` : ''}
          </div>
        </div>
      </div>
    `;

    root.querySelectorAll('[data-ad-node]').forEach((el) => {
      el.addEventListener('click', () => {
        selectedId = el.getAttribute('data-ad-node');
        draw();
      });
    });

    root.querySelector('#app-theme-1-ad-lbl')?.addEventListener('change', (e) => { sel.label = e.target.value; draw(); });
    root.querySelector('#app-theme-1-ad-model')?.addEventListener('change', (e) => { sel.model = e.target.value; draw(); });
    root.querySelector('#app-theme-1-ad-cls')?.addEventListener('change', (e) => { sel.cls = e.target.value; draw(); });
    root.querySelector('#app-theme-1-ad-note')?.addEventListener('change', (e) => { sel.xNote = e.target.value; });

    root.querySelector('#app-theme-1-ad-add')?.addEventListener('click', () => {
      const id = `n${nodes.length + 1}`;
      nodes.push({ id, kind: 'tool', label: 'PII Redaction Scrub', x: 520, y: 260, cls: 'internal', model: 'local-regex', color: 'var(--a-fc)', xNote: 'Redacts HKID & emails' });
      edges.push(['n3', id], [id, 'n4']);
      selectedId = id;
      draw();
      showToast('Added PII Redaction Scrub node', { variant: 'live' });
    });

    root.querySelector('#app-theme-1-ad-run')?.addEventListener('click', () => {
      const currentIssues = validateGraph();
      if (currentIssues.length) {
        traceLog = [{ ok: false, text: `Aborted dry-run: ${currentIssues[0].msg}` }];
        draw();
        return showToast('Fix policy violation before running', { variant: 'bad' });
      }
      traceLog = nodes.map((n, idx) => ({
        ok: true,
        text: `Step ${idx + 1}: ${n.label} [${n.model}] -> 96% certainty · ${45 + idx * 38}ms`,
      }));
      runningStep = nodes[nodes.length - 1].id;
      draw();
      showToast('Dry-run simulation completed cleanly', { variant: 'ok' });
    });
  };

  draw();
}

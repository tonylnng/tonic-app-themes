const STORAGE_KEY = 'app-theme-1-demo-state-v1';

const DEFAULT_STATE = {
  prefs: {
    theme: 'dark',
    shell: 'dock',
    density: 'comfortable',
    brand: 'mono',
    viewport: 'full',
    sidebarCollapsed: false,
  },
  vendors: [
    { id: 'v1', code: 'VND-101', name: 'Tonic Compute HK Ltd', category: 'GPU Hardware', classification: 'confidential', risk: 'low', creditLimit: 850000, status: 'active', linkedPOs: 4, linkedRoutes: 2, contact: 'ops@toniccompute.hk', notes: 'Primary DGX Spark rack vendor.' },
    { id: 'v2', code: 'VND-102', name: 'Pacific Fiber Transit', category: 'Network', classification: 'internal', risk: 'low', creditLimit: 240000, status: 'active', linkedPOs: 2, linkedRoutes: 1, contact: 'noc@pacificfiber.net', notes: 'Dedicated 10G node-to-node link.' },
    { id: 'v3', code: 'VND-103', name: 'Aether Cloud Inference', category: 'Cloud API', classification: 'public', risk: 'medium', creditLimit: 120000, status: 'active', linkedPOs: 1, linkedRoutes: 3, contact: 'enterprise@aether.ai', notes: 'Fallback cloud LLM gateway (PII redacted).' },
    { id: 'v4', code: 'VND-104', name: 'Harbour Security Audit', category: 'Compliance', classification: 'confidential', risk: 'high', creditLimit: 400000, status: 'review', linkedPOs: 3, linkedRoutes: 0, contact: 'audit@harboursecurity.hk', notes: 'Annual ISO27001 / penetration test partner.' },
    { id: 'v5', code: 'VND-105', name: 'Kowloon Cooling Systems', category: 'Facilities', classification: 'internal', risk: 'low', creditLimit: 95000, status: 'archived', linkedPOs: 0, linkedRoutes: 0, contact: 'service@kcs.hk', notes: 'Legacy UPS vendor.' },
  ],
  poDoc: {
    poNumber: 'PO-2026-0418',
    vendorCode: 'VND-101',
    costCenter: 'CC-AI-INFRA',
    currency: 'HKD',
    deliveryDate: '2026-12-28',
    classification: 'internal',
    status: 'draft', // draft | pending | approved | posted
    notes: 'Q4 cluster expansion — Node C memory upgrade & redundant PDU.',
    items: [
      { id: 'li-1', sku: 'DGX-NV-128G', desc: 'Blackwell GB10 Node Allocation Unit', qty: 2, price: 32500, discountPct: 5, taxPct: 0 },
      { id: 'li-2', sku: 'QSFP-100G-AOC', desc: '100GbE Optical Transceiver Cable (5m)', qty: 6, price: 1450, discountPct: 0, taxPct: 0 },
      { id: 'li-3', sku: 'PDU-RACK-2U', desc: 'Metered Redundant Rack PDU', qty: 2, price: 4800, discountPct: 10, taxPct: 0 },
    ],
    audit: [
      { at: '2026-12-14 09:15', actor: 'Tony NG', action: 'Created draft requisition PO-2026-0418' },
    ],
  },
  kanbanCards: [
    { id: 'TSK-11', title: 'Standardize app-theme-1 CSS tokens', col: 'done', priority: 'high', cls: 'public', agent: 'Build', due: 'Dec 12' },
    { id: 'TSK-12', title: 'Audit Confidential route egress rules', col: 'review', priority: 'urgent', cls: 'confidential', agent: 'Critic', due: 'Dec 15' },
    { id: 'TSK-13', title: 'Wire Review Comment PIN guard', col: 'doing', priority: 'high', cls: 'internal', agent: 'Build', due: 'Dec 15' },
    { id: 'TSK-14', title: 'Add CJK serif specimen to Typography', col: 'ready', priority: 'medium', cls: 'public', agent: 'Research', due: 'Dec 16' },
    { id: 'TSK-15', title: 'Configure pgx-02 Prometheus blackbox probe', col: 'backlog', priority: 'low', cls: 'internal', agent: 'Arch', due: 'Dec 19' },
    { id: 'TSK-16', title: 'Benchmark BAAI/bge-m3 latency under 8 cores', col: 'doing', priority: 'medium', cls: 'internal', agent: 'Research', due: 'Dec 16' },
    { id: 'TSK-17', title: 'Prepare Q1 AI Hardware PO line items', col: 'ready', priority: 'high', cls: 'confidential', agent: 'You', due: 'Dec 17' },
  ],
  notifications: [
    { id: 'nt-1', kind: 'approval', title: 'Approve Cloud Burst Budget Cap ($1,800/mo)', source: 'AI Gateway', severity: 'warn', time: '4m ago', unread: true, detail: 'Node A vLLM reached 88% queue depth; routing public summarization jobs to fallback tier.' },
    { id: 'nt-2', kind: 'approval', title: 'Grant Access: "Q4 Pricing Floor" (Confidential)', source: 'Knowledge Library', severity: 'warn', time: '18m ago', unread: true, detail: 'Grace Chan requested temporary read access for Sales Bid #2026-09.' },
    { id: 'nt-3', kind: 'mention', title: '@Tony Critic flagged conflicting Net-30/45 terms', source: 'PO-2026-0418', severity: 'bad', time: '1h ago', unread: true, detail: 'Clause 4.2 in SOW differs from master vendor agreement VND-101.' },
    { id: 'nt-4', kind: 'system', title: 'Nightly backup & step-ca cert renewal passed', source: 'pgx-02', severity: 'ok', time: '6h ago', unread: false, detail: 'All 8 Prometheus targets healthy.' },
  ],
  settings: {
    appName: 'TonicLab Standardized Workspace',
    defaultShell: 'dock',
    sessionTimeoutMin: 60,
    gatewayUrl: 'https://litellm.internal.toniclab.ai/v1',
    apiKey: 'sk-tonic-live-9f8a7c6b5d4e3f2a1b',
    enforceConfidentialLocalOnly: true,
    piiRedactionMode: 'strict',
    maxDailyTokensK: 2500,
    jsonOverride: '{\n  "retryPolicy": "exponential",\n  "auditRetentionDays": 90\n}',
    audit: [
      { at: '2026-12-13 18:40', actor: 'Tony NG', change: 'Set piiRedactionMode = strict' },
    ],
  },
  schedulerEvents: [
    { id: 'ev-1', title: 'Theme Design Sign-Off', owner: 'Tony NG', dayOffset: 1, span: 2, status: 'live' },
    { id: 'ev-2', title: 'vLLM Model Swap (Qwen3.5)', owner: 'Node A Ops', dayOffset: 3, span: 3, status: 'ok' },
    { id: 'ev-3', title: 'ISO27001 Egress Audit', owner: 'Security', dayOffset: 5, span: 2, status: 'warn' },
    { id: 'ev-4', title: 'Release app-theme-1 v1.0', owner: 'Platform', dayOffset: 9, span: 2, status: 'ok' },
  ],
};

function deepClone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

let state = loadState();

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return deepClone(DEFAULT_STATE);
    const parsed = JSON.parse(raw);
    return {
      ...deepClone(DEFAULT_STATE),
      ...parsed,
      prefs: { ...DEFAULT_STATE.prefs, ...(parsed.prefs || {}) },
      poDoc: { ...DEFAULT_STATE.poDoc, ...(parsed.poDoc || {}) },
      settings: { ...DEFAULT_STATE.settings, ...(parsed.settings || {}) },
    };
  } catch {
    return deepClone(DEFAULT_STATE);
  }
}

export function getState() {
  return state;
}

export function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore quota errors
  }
}

export function resetDemoState() {
  const currentPrefs = { ...state.prefs };
  state = deepClone(DEFAULT_STATE);
  state.prefs = currentPrefs;
  saveState();
  return state;
}

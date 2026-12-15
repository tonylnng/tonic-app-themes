import { esc, icon, showToast, copyText } from '../../ui-helpers.js';

const INITIAL_HTML = `<h2>Q4 AI Governance Policy Memorandum</h2>
<p>All <strong>Confidential</strong> payloads must route exclusively to on-premise DGX Spark nodes (<code>Node A</code> / <code>Node B</code>). Cloud burst fallback is permitted only after automated PII redaction.</p>
<blockquote>Signal Design Rule: Long-form editing and executive briefs default to Warm Editorial Paper (#f7f4ec) for maximum readability.</blockquote>
<ul>
  <li>Review open vendor procurement items in <strong>Master Maintenance</strong>.</li>
  <li>支援繁體中文與英文雙語混排編輯，保持清晰行距與字體層次。</li>
</ul>`;

export function renderHtmlEditor(root) {
  let paperMode = true;
  let inspectorTab = 'preview'; // preview | html | markdown | ai
  let htmlContent = INITIAL_HTML;
  let pendingAiDiff = false;

  const sanitizeHtml = (raw) => {
    const doc = new DOMParser().parseFromString(raw, 'text/html');
    doc.querySelectorAll('script,iframe,object,embed,style').forEach((n) => n.remove());
    doc.querySelectorAll('*').forEach((el) => {
      for (const attr of Array.from(el.attributes)) {
        if (attr.name.startsWith('on') || (attr.name === 'href' && attr.value.trim().toLowerCase().startsWith('javascript:'))) {
          el.removeAttribute(attr.name);
        }
      }
    });
    return doc.body.innerHTML;
  };

  const toMarkdown = (html) => {
    const doc = new DOMParser().parseFromString(html, 'text/html');
    const lines = [];
    doc.body.childNodes.forEach((n) => {
      if (n.nodeName === 'H2') lines.push(`## ${n.textContent.trim()}\n`);
      else if (n.nodeName === 'H3') lines.push(`### ${n.textContent.trim()}\n`);
      else if (n.nodeName === 'BLOCKQUOTE') lines.push(`> ${n.textContent.trim()}\n`);
      else if (n.nodeName === 'UL') {
        n.querySelectorAll('li').forEach((li) => lines.push(`- ${li.textContent.trim()}`));
        lines.push('');
      } else if (n.textContent?.trim()) {
        lines.push(`${n.textContent.trim()}\n`);
      }
    });
    return lines.join('\n').trim();
  };

  const draw = () => {
    const clean = sanitizeHtml(htmlContent);
    const wordCount = clean.replace(/<[^>]+>/g, ' ').trim().split(/\s+/).filter(Boolean).length;

    root.innerHTML = `
      <div class="app-theme-1-enter app-theme-1-stack" data-review-target="app-theme-1-sample-html-editor" data-review-label="Sample: HTML Editor">
        <div class="app-theme-1-panel-head">
          <div>
            <div class="app-theme-1-eyebrow">Sample 05 · Rich Authoring</div>
            <h1 class="app-theme-1-h1" style="margin-top:4px">User-Friendly HTML Editor</h1>
            <p class="app-theme-1-panel-sub">WYSIWYG toolbar, <code class="app-theme-1-mono">/</code> slash blocks, Warm Paper toggle, sanitized HTML/MD export, and inline AI diff rewrite.</p>
          </div>
          <div class="app-theme-1-row">
            <span class="app-theme-1-mono app-theme-1-faint">${wordCount} words</span>
            <button class="app-theme-1-btn is-sm" id="app-theme-1-ed-surface">${paperMode ? 'Surface: Warm Paper' : 'Surface: App Card'}</button>
            <button class="app-theme-1-btn is-sm is-primary" id="app-theme-1-ed-ai">${icon('app-theme-1-i-sparkles', 'is-sm')} AI Polish &amp; Translate</button>
          </div>
        </div>

        <div class="app-theme-1-grid">
          <div class="app-theme-1-span-7">
            <div class="app-theme-1-editor-shell">
              <div class="app-theme-1-editor-toolbar">
                <button class="app-theme-1-btn is-sm is-ghost" data-cmd="formatBlock" data-val="H2">H2</button>
                <button class="app-theme-1-btn is-sm is-ghost" data-cmd="formatBlock" data-val="H3">H3</button>
                <button class="app-theme-1-btn is-sm is-ghost" data-cmd="bold"><b>B</b></button>
                <button class="app-theme-1-btn is-sm is-ghost" data-cmd="italic"><i>I</i></button>
                <button class="app-theme-1-btn is-sm is-ghost" data-cmd="insertUnorderedList">• List</button>
                <button class="app-theme-1-btn is-sm is-ghost" data-cmd="formatBlock" data-val="BLOCKQUOTE">Quote</button>
                <button class="app-theme-1-btn is-sm is-ghost" id="app-theme-1-ed-table">+ Table</button>
                <button class="app-theme-1-btn is-sm is-ghost" id="app-theme-1-ed-slash">/ Blocks</button>
              </div>
              <div id="app-theme-1-ed-slash-pop" class="app-theme-1-slash-menu" hidden style="top:48px;left:12px">
                <div class="app-theme-1-eyebrow" style="padding:4px 8px">Insert Signal Block</div>
                <button class="app-theme-1-cmditem" data-insert="callout">Signal Warning Callout</button>
                <button class="app-theme-1-cmditem" data-insert="table">2-Column Spec Table</button>
                <button class="app-theme-1-cmditem" data-insert="bilingual">EN / 繁體中文 Section</button>
              </div>
              <div class="app-theme-1-editor-surface ${paperMode ? 'is-paper' : ''}" id="app-theme-1-ed-surface-box" contenteditable="true">${clean}</div>
            </div>
          </div>

          <div class="app-theme-1-span-5 app-theme-1-panel">
            <div class="app-theme-1-tabs" style="margin-bottom:12px">
              <button class="app-theme-1-tab" data-ed-tab="preview" aria-selected="${inspectorTab === 'preview'}">Clean Output</button>
              <button class="app-theme-1-tab" data-ed-tab="html" aria-selected="${inspectorTab === 'html'}">HTML</button>
              <button class="app-theme-1-tab" data-ed-tab="markdown" aria-selected="${inspectorTab === 'markdown'}">Markdown</button>
              <button class="app-theme-1-tab" data-ed-tab="ai" aria-selected="${inspectorTab === 'ai'}">AI Diff</button>
            </div>
            ${inspectorTab === 'preview' ? `
              <div class="app-theme-1-panel is-recessed" style="max-height:310px;overflow:auto">${clean}</div>
            ` : inspectorTab === 'html' ? `
              <div class="app-theme-1-sc-code" style="margin-top:0">
                <div class="app-theme-1-sc-code-head"><span>SANITIZED HTML</span><button class="app-theme-1-btn is-sm is-ghost" id="app-theme-1-ed-copy-html">Copy</button></div>
                <pre style="max-height:280px">${esc(clean)}</pre>
              </div>
            ` : inspectorTab === 'markdown' ? `
              <div class="app-theme-1-sc-code" style="margin-top:0">
                <div class="app-theme-1-sc-code-head"><span>MARKDOWN</span><button class="app-theme-1-btn is-sm is-ghost" id="app-theme-1-ed-copy-md">Copy</button></div>
                <pre style="max-height:280px">${esc(toMarkdown(clean))}</pre>
              </div>
            ` : `
              <div class="app-theme-1-paper app-theme-1-diff" style="padding:16px">
                <div class="app-theme-1-paper-kicker">AI Executive Polish + 繁體中文</div>
                <p style="font-size:14.5px;margin-top:8px"><del>Cloud burst fallback is permitted only after automated PII redaction.</del> <ins>Cloud burst fallback runs strictly after deterministic PII redaction and logs every egress event. 所有機密資料優先留存本地節點執行。</ins></p>
                <div class="app-theme-1-row" style="margin-top:12px">
                  <button class="app-theme-1-btn is-sm is-yes" id="app-theme-1-ed-accept">Accept Proposal</button>
                  <button class="app-theme-1-btn is-sm is-ghost" id="app-theme-1-ed-reject">Reject</button>
                </div>
              </div>
            `}
          </div>
        </div>
      </div>
    `;

    const surface = root.querySelector('#app-theme-1-ed-surface-box');
    const slashPop = root.querySelector('#app-theme-1-ed-slash-pop');

    const syncFromDom = () => {
      htmlContent = surface.innerHTML;
    };

    surface.addEventListener('input', (e) => {
      syncFromDom();
      if (e.data === '/') slashPop.hidden = false;
    });

    root.querySelectorAll('[data-cmd]').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.execCommand(btn.getAttribute('data-cmd'), false, btn.getAttribute('data-val') || null);
        syncFromDom();
        surface.focus();
      });
    });

    root.querySelector('#app-theme-1-ed-slash')?.addEventListener('click', () => {
      slashPop.hidden = !slashPop.hidden;
    });

    root.querySelector('#app-theme-1-ed-table')?.addEventListener('click', () => {
      htmlContent += `<table><thead><tr><th>Control</th><th>Status</th></tr></thead><tbody><tr><td>PII Redaction</td><td>Enabled</td></tr></tbody></table>`;
      draw();
    });

    slashPop.querySelectorAll('[data-insert]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const k = btn.getAttribute('data-insert');
        if (k === 'callout') htmlContent += `<blockquote><strong>Policy Alert:</strong> Require approval before external webhook calls.</blockquote>`;
        if (k === 'table') htmlContent += `<table><thead><tr><th>Parameter</th><th>Value</th></tr></thead><tbody><tr><td>Max Latency</td><td>120 ms</td></tr></tbody></table>`;
        if (k === 'bilingual') htmlContent += `<h3>Bilingual Summary · 雙語摘要</h3><p>Verified under Signal governance standards.</p>`;
        slashPop.hidden = true;
        draw();
      });
    });

    root.querySelector('#app-theme-1-ed-surface')?.addEventListener('click', () => {
      paperMode = !paperMode; draw();
    });

    root.querySelector('#app-theme-1-ed-ai')?.addEventListener('click', () => {
      pendingAiDiff = true; inspectorTab = 'ai'; draw();
    });

    root.querySelectorAll('[data-ed-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        syncFromDom();
        inspectorTab = btn.getAttribute('data-ed-tab');
        draw();
      });
    });

    root.querySelector('#app-theme-1-ed-copy-html')?.addEventListener('click', () => copyText(clean, 'Sanitized HTML copied'));
    root.querySelector('#app-theme-1-ed-copy-md')?.addEventListener('click', () => copyText(toMarkdown(clean), 'Markdown copied'));
    root.querySelector('#app-theme-1-ed-accept')?.addEventListener('click', () => {
      htmlContent += `<p><strong>Approved AI Update:</strong> Cloud burst fallback runs strictly after deterministic PII redaction and logs every egress event. 所有機密資料優先留存本地節點執行。</p>`;
      pendingAiDiff = false; inspectorTab = 'preview'; draw();
      showToast('AI diff merged into document', { variant: 'ok' });
    });
    root.querySelector('#app-theme-1-ed-reject')?.addEventListener('click', () => {
      pendingAiDiff = false; inspectorTab = 'preview'; draw();
      showToast('AI proposal dismissed', { variant: 'warn' });
    });
  };

  draw();
}

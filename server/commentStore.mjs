import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';

const VALID_SEVERITIES = new Set(['tweak', 'change', 'blocker']);
const VALID_STATUSES = new Set(['open', 'resolved']);

function cleanStr(val, maxLen) {
  if (typeof val !== 'string') return '';
  return val.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim().slice(0, maxLen);
}

export class CommentStore {
  constructor(dataDir) {
    this.dataDir = dataDir;
    this.filePath = path.join(dataDir, 'comments.json');
    this.writeQueue = Promise.resolve();
  }

  async init() {
    await fs.mkdir(this.dataDir, { recursive: true });
    try {
      await fs.access(this.filePath);
    } catch {
      await this.#atomicWrite([]);
    }
  }

  async #readAll() {
    try {
      const raw = await fs.readFile(this.filePath, 'utf8');
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  async #atomicWrite(items) {
    const tmp = `${this.filePath}.tmp-${process.pid}-${crypto.randomUUID()}`;
    await fs.writeFile(tmp, JSON.stringify(items, null, 2) + '\n', 'utf8');
    await fs.rename(tmp, this.filePath);
  }

  #enqueue(fn) {
    const next = this.writeQueue.then(fn, fn);
    this.writeQueue = next.catch(() => {});
    return next;
  }

  async list({ status, route, target } = {}) {
    const items = await this.#readAll();
    return items.filter((c) => {
      if (status && VALID_STATUSES.has(status) && c.status !== status) return false;
      if (route && c.route !== route) return false;
      if (target && c.targetId !== target) return false;
      return true;
    });
  }

  async create(payload) {
    const targetId = cleanStr(payload?.targetId, 120);
    const targetLabel = cleanStr(payload?.targetLabel, 140) || targetId;
    const route = cleanStr(payload?.route, 160) || '#/overview';
    const body = cleanStr(payload?.body, 4000);
    const author = cleanStr(payload?.author, 80) || 'Tony';
    const severity = VALID_SEVERITIES.has(payload?.severity) ? payload.severity : 'change';
    const theme = payload?.theme === 'light' ? 'light' : 'dark';
    const shell = payload?.shell === 'sidebar' ? 'sidebar' : 'dock';
    const density = payload?.density === 'compact' ? 'compact' : 'comfortable';
    const viewport = cleanStr(payload?.viewport, 40) || 'desktop';

    if (!targetId || !targetId.startsWith('app-theme-1-')) {
      const err = new Error('targetId must start with app-theme-1-');
      err.status = 400;
      throw err;
    }
    if (!body) {
      const err = new Error('Comment body is required');
      err.status = 400;
      throw err;
    }

    const now = new Date().toISOString();
    const record = {
      id: `cmt-${crypto.randomUUID().slice(0, 8)}`,
      targetId,
      targetLabel,
      route,
      theme,
      shell,
      density,
      viewport,
      author,
      severity,
      body,
      status: 'open',
      createdAt: now,
      updatedAt: now,
      replies: [],
    };

    return this.#enqueue(async () => {
      const items = await this.#readAll();
      items.unshift(record);
      await this.#atomicWrite(items);
      return record;
    });
  }

  async update(id, patch) {
    return this.#enqueue(async () => {
      const items = await this.#readAll();
      const idx = items.findIndex((c) => c.id === id);
      if (idx === -1) return null;
      const item = items[idx];

      if (typeof patch?.body === 'string') {
        const cleaned = cleanStr(patch.body, 4000);
        if (!cleaned) {
          const err = new Error('Comment body cannot be empty');
          err.status = 400;
          throw err;
        }
        item.body = cleaned;
      }
      if (patch?.status && VALID_STATUSES.has(patch.status)) {
        item.status = patch.status;
      }
      if (patch?.severity && VALID_SEVERITIES.has(patch.severity)) {
        item.severity = patch.severity;
      }
      if (patch?.reply && typeof patch.reply?.body === 'string') {
        const replyBody = cleanStr(patch.reply.body, 2000);
        if (replyBody) {
          item.replies.push({
            id: `rep-${crypto.randomUUID().slice(0, 8)}`,
            author: cleanStr(patch.reply.author, 80) || 'Tony',
            body: replyBody,
            createdAt: new Date().toISOString(),
          });
        }
      }
      item.updatedAt = new Date().toISOString();
      items[idx] = item;
      await this.#atomicWrite(items);
      return item;
    });
  }

  async remove(id) {
    return this.#enqueue(async () => {
      const items = await this.#readAll();
      const next = items.filter((c) => c.id !== id);
      if (next.length === items.length) return false;
      await this.#atomicWrite(next);
      return true;
    });
  }

  async exportMarkdown({ status = 'open' } = {}) {
    const items = await this.list(status === 'all' ? {} : { status });
    const lines = [
      '# Tonic App Themes (`app-theme-1`) — Human Review Feedback Brief',
      '',
      `- **Generated**: ${new Date().toISOString()}`,
      `- **Filter**: \`status=${status}\` (${items.length} item${items.length === 1 ? '' : 's'})`,
      '- **Reference Handbook**: Read `AGENTS.md` and `manifest.json` before applying changes, then run `npm run build && npm test`.',
      '',
    ];

    if (items.length === 0) {
      lines.push('_No matching comments found._', '');
      return lines.join('\n');
    }

    const byRoute = new Map();
    for (const c of items) {
      if (!byRoute.has(c.route)) byRoute.set(c.route, []);
      byRoute.get(c.route).push(c);
    }

    for (const [route, list] of byRoute.entries()) {
      lines.push(`## Route \`${route}\``, '');
      for (const c of list) {
        lines.push(`### [${c.severity.toUpperCase()}] \`${c.targetId}\` — ${c.targetLabel} (${c.id})`);
        lines.push(`- **Status**: \`${c.status}\` · **Author**: ${c.author} · **Context**: \`${c.theme}\` / \`${c.shell}\` / \`${c.density}\` / \`${c.viewport}\``);
        lines.push(`- **Comment**: ${c.body}`);
        if (c.replies?.length) {
          for (const r of c.replies) {
            lines.push(`  - **Reply (${r.author})**: ${r.body}`);
          }
        }
        lines.push('');
      }
    }

    return lines.join('\n');
  }
}

import http from 'node:http';
import https from 'node:https';
import fs from 'node:fs/promises';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { CommentStore } from './commentStore.mjs';
import { verifyReviewPin, SlidingRateLimiter } from './authGuard.mjs';

const MAX_BODY_BYTES = 32 * 1024;

function sendJson(res, status, data, extraHeaders = {}) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    ...extraHeaders,
  });
  res.end(JSON.stringify(data));
}

function sendText(res, status, body, contentType = 'text/plain; charset=utf-8') {
  res.writeHead(status, {
    'Content-Type': contentType,
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
  });
  res.end(body);
}

async function readJsonBody(req) {
  const chunks = [];
  let total = 0;
  for await (const chunk of req) {
    total += chunk.length;
    if (total > MAX_BODY_BYTES) {
      const err = new Error('Payload exceeds 32KB limit');
      err.status = 413;
      throw err;
    }
    chunks.push(chunk);
  }
  const raw = Buffer.concat(chunks).toString('utf8').trim();
  if (!raw) return {};
  try {
    return JSON.parse(raw);
  } catch {
    const err = new Error('Malformed JSON payload');
    err.status = 400;
    throw err;
  }
}

function clientIp(req) {
  const fwd = req.headers['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.trim()) return fwd.split(',')[0].trim();
  return req.socket?.remoteAddress || 'unknown';
}

export async function createAppServer({
  dataDir = process.env.DATA_DIR || '/data',
  reviewPin = process.env.REVIEW_PIN || '',
  maxWritesPerMin = 30,
  maxAuthFailsPerMin = 15,
} = {}) {
  const store = new CommentStore(dataDir);
  await store.init();
  const writeLimiter = new SlidingRateLimiter({ windowMs: 60_000, maxHits: maxWritesPerMin });
  const authLimiter = new SlidingRateLimiter({ windowMs: 60_000, maxHits: maxAuthFailsPerMin });

  async function handler(req, res) {
    try {
      const url = new URL(req.url || '/', 'http://localhost');
      const pathname = url.pathname;
      const method = req.method || 'GET';

      if (method === 'GET' && pathname === '/healthz') {
        return sendText(res, 200, 'OK');
      }

      if (method === 'GET' && pathname === '/api/comments') {
        const comments = await store.list({
          status: url.searchParams.get('status') || undefined,
          route: url.searchParams.get('route') || undefined,
          target: url.searchParams.get('target') || undefined,
        });
        return sendJson(res, 200, {
          comments,
          counts: {
            total: comments.length,
            open: comments.filter((c) => c.status === 'open').length,
            resolved: comments.filter((c) => c.status === 'resolved').length,
          },
        });
      }

      if (method === 'GET' && pathname === '/api/comments/export.md') {
        const status = url.searchParams.get('status') || 'open';
        const md = await store.exportMarkdown({ status });
        return sendText(res, 200, md, 'text/markdown; charset=utf-8');
      }

      // Auth & Write routes below require PIN
      const ip = clientIp(req);

      if (method === 'POST' && pathname === '/api/comments/auth/verify') {
        const pin = req.headers['x-review-pin'];
        const ok = verifyReviewPin(typeof pin === 'string' ? pin : '', reviewPin);
        if (!ok) {
          const check = authLimiter.check(`auth:${ip}`);
          if (!check.allowed) return sendJson(res, 429, { error: 'Too many authentication attempts' });
          return sendJson(res, 401, { error: 'Invalid Reviewer PIN' });
        }
        return sendJson(res, 200, { verified: true });
      }

      if (['POST', 'PATCH', 'DELETE'].includes(method) && pathname.startsWith('/api/comments')) {
        const rate = writeLimiter.check(`write:${ip}`);
        if (!rate.allowed) {
          return sendJson(res, 429, { error: 'Rate limit exceeded. Try again shortly.' });
        }
        const pin = req.headers['x-review-pin'];
        if (!verifyReviewPin(typeof pin === 'string' ? pin : '', reviewPin)) {
          const authCheck = authLimiter.check(`auth:${ip}`);
          if (!authCheck.allowed) return sendJson(res, 429, { error: 'Too many authentication attempts' });
          return sendJson(res, 401, { error: 'Valid X-Review-Pin header required' });
        }

        if (method === 'POST' && pathname === '/api/comments') {
          const body = await readJsonBody(req);
          const created = await store.create(body);
          return sendJson(res, 201, { comment: created });
        }

        const idMatch = pathname.match(/^\/api\/comments\/([^/]+)$/);
        if (idMatch) {
          const id = decodeURIComponent(idMatch[1]);
          if (method === 'PATCH') {
            const body = await readJsonBody(req);
            const updated = await store.update(id, body);
            if (!updated) return sendJson(res, 404, { error: 'Comment not found' });
            return sendJson(res, 200, { comment: updated });
          }
          if (method === 'DELETE') {
            const removed = await store.remove(id);
            if (!removed) return sendJson(res, 404, { error: 'Comment not found' });
            return sendJson(res, 200, { deleted: id });
          }
        }
      }

      return sendJson(res, 404, { error: 'Not found' });
    } catch (err) {
      const status = err.status || 500;
      return sendJson(res, status, { error: err.message || 'Internal Server Error' });
    }
  }

  return { handler, store };
}

async function ensureSelfSignedCert(tlsDir) {
  await fs.mkdir(tlsDir, { recursive: true });
  const keyPath = path.join(tlsDir, 'key.pem');
  const certPath = path.join(tlsDir, 'cert.pem');
  try {
    const [key, cert] = await Promise.all([fs.readFile(keyPath), fs.readFile(certPath)]);
    return { key, cert };
  } catch {
    execFileSync('openssl', [
      'req', '-x509', '-newkey', 'rsa:2048', '-nodes',
      '-keyout', keyPath,
      '-out', certPath,
      '-days', '365',
      '-subj', '/CN=app-theme-1-api',
    ]);
    const [key, cert] = await Promise.all([fs.readFile(keyPath), fs.readFile(certPath)]);
    return { key, cert };
  }
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const httpPort = Number(process.env.API_HTTP_PORT || 8081);
  const tlsPort = Number(process.env.API_TLS_PORT || 8444);
  const enableTls = process.env.API_TLS !== 'false';
  const dataDir = process.env.DATA_DIR || '/tmp/app-theme-1-api-data';
  const tlsDir = process.env.TLS_DIR || '/tmp/app-theme-1-tls';
  const reviewPin = process.env.REVIEW_PIN || '';

  if (!reviewPin) {
    console.warn('[app-theme-1-api] WARNING: REVIEW_PIN is unset — write endpoints will reject all requests.');
  }

  const { handler } = await createAppServer({ dataDir, reviewPin });

  const httpServer = http.createServer(handler);
  httpServer.listen(httpPort, '0.0.0.0', () => {
    console.log(`[app-theme-1-api] HTTP listening on :${httpPort} (/healthz + /api/*)`);
  });

  if (enableTls) {
    const creds = await ensureSelfSignedCert(tlsDir);
    const tlsServer = https.createServer(creds, handler);
    tlsServer.listen(tlsPort, '0.0.0.0', () => {
      console.log(`[app-theme-1-api] Internal HTTPS listening on :${tlsPort}`);
    });
  }
}

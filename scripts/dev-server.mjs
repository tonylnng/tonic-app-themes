import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PORT = Number(process.env.DEV_PORT || 4173);
const API_TARGET = new URL(process.env.API_PROXY_TARGET || 'http://127.0.0.1:8081');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.md': 'text/markdown; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.png': 'image/png',
};

function proxyToApi(req, res) {
  const options = {
    hostname: API_TARGET.hostname,
    port: API_TARGET.port,
    path: req.url,
    method: req.method,
    headers: { ...req.headers, host: API_TARGET.host },
  };
  const upstream = http.request(options, (upRes) => {
    res.writeHead(upRes.statusCode || 502, upRes.headers);
    upRes.pipe(res);
  });
  upstream.on('error', () => {
    res.writeHead(502, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ error: 'Review API unavailable locally' }));
  });
  req.pipe(upstream);
}

async function resolveAsset(urlPath) {
  const clean = decodeURIComponent(urlPath.split('?')[0]).replace(/^\/+/, '');
  const candidates = clean === ''
    ? [path.join(ROOT, 'web/index.html')]
    : [path.join(ROOT, 'web', clean), path.join(ROOT, clean)];

  for (const candidate of candidates) {
    const resolved = path.resolve(candidate);
    if (!resolved.startsWith(ROOT)) continue;
    try {
      const stat = await fs.stat(resolved);
      if (stat.isFile()) return resolved;
    } catch {
      // try next candidate
    }
  }
  return null;
}

const server = http.createServer(async (req, res) => {
  if ((req.url || '').startsWith('/api/') || req.url === '/healthz') {
    return proxyToApi(req, res);
  }
  const filePath = await resolveAsset(req.url || '/');
  if (!filePath) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    return res.end('Not found');
  }
  const ext = path.extname(filePath).toLowerCase();
  const data = await fs.readFile(filePath);
  res.writeHead(200, {
    'Content-Type': MIME[ext] || 'application/octet-stream',
    'Cache-Control': 'no-store',
  });
  res.end(data);
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`[dev-server] Serving tonic-app-themes at http://127.0.0.1:${PORT} (proxying /api/* -> ${API_TARGET.origin})`);
});

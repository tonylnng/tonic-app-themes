import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { createAppServer } from '../apiServer.mjs';

async function startTestServer(opts = {}) {
  const dataDir = opts.dataDir || await fs.mkdtemp(path.join(os.tmpdir(), 'app-theme-1-test-'));
  const { handler } = await createAppServer({
    dataDir,
    reviewPin: opts.reviewPin || 'secret-pin-42',
    maxWritesPerMin: opts.maxWritesPerMin || 30,
    maxAuthFailsPerMin: opts.maxAuthFailsPerMin || 15,
  });
  const server = http.createServer(handler);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  return {
    baseUrl: `http://127.0.0.1:${port}`,
    dataDir,
    close: () => new Promise((resolve) => server.close(resolve)),
  };
}

test('healthz returns 200 OK', async () => {
  const srv = await startTestServer();
  try {
    const res = await fetch(`${srv.baseUrl}/healthz`);
    assert.equal(res.status, 200);
    assert.equal(await res.text(), 'OK');
  } finally {
    await srv.close();
  }
});

test('public GET works and unauthenticated write returns 401', async () => {
  const srv = await startTestServer();
  try {
    const listRes = await fetch(`${srv.baseUrl}/api/comments`);
    assert.equal(listRes.status, 200);
    const data = await listRes.json();
    assert.equal(data.comments.length, 0);

    const denyRes = await fetch(`${srv.baseUrl}/api/comments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ targetId: 'app-theme-1-btn', body: 'Should fail' }),
    });
    assert.equal(denyRes.status, 401);

    const badPinRes = await fetch(`${srv.baseUrl}/api/comments/auth/verify`, {
      method: 'POST',
      headers: { 'X-Review-Pin': 'wrong-pin' },
    });
    assert.equal(badPinRes.status, 401);
  } finally {
    await srv.close();
  }
});

test('full CRUD lifecycle, persistence reload, and export.md formatting', async () => {
  const srv = await startTestServer();
  try {
    // Reject non-prefixed targetId
    const badTarget = await fetch(`${srv.baseUrl}/api/comments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Review-Pin': 'secret-pin-42' },
      body: JSON.stringify({ targetId: 'btn-bad', body: 'Missing prefix' }),
    });
    assert.equal(badTarget.status, 400);

    // Create valid comment
    const createRes = await fetch(`${srv.baseUrl}/api/comments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Review-Pin': 'secret-pin-42' },
      body: JSON.stringify({
        targetId: 'app-theme-1-sample-kanban',
        targetLabel: 'Kanban Board',
        route: '#/samples/kanban',
        theme: 'dark',
        shell: 'dock',
        density: 'comfortable',
        viewport: 'desktop',
        author: 'Tony',
        severity: 'change',
        body: 'Make WIP warning badge slightly higher contrast <script>alert(1)</script>',
      }),
    });
    assert.equal(createRes.status, 201);
    const { comment } = await createRes.json();
    assert.ok(comment.id.startsWith('cmt-'));

    // Export markdown
    const mdRes = await fetch(`${srv.baseUrl}/api/comments/export.md?status=open`);
    assert.equal(mdRes.status, 200);
    const md = await mdRes.text();
    assert.match(md, /app-theme-1-sample-kanban/);
    assert.match(md, /#\/samples\/kanban/);

    // Patch reply + resolve
    const patchRes = await fetch(`${srv.baseUrl}/api/comments/${comment.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', 'X-Review-Pin': 'secret-pin-42' },
      body: JSON.stringify({
        status: 'resolved',
        reply: { author: 'Agent', body: 'Updated contrast.' },
      }),
    });
    assert.equal(patchRes.status, 200);
    const updated = await patchRes.json();
    assert.equal(updated.comment.status, 'resolved');
    assert.equal(updated.comment.replies.length, 1);

    // Restart against same dataDir to verify persistence
    await srv.close();
    const srv2 = await startTestServer({ dataDir: srv.dataDir });
    try {
      const reloadRes = await fetch(`${srv2.baseUrl}/api/comments`);
      const reloaded = await reloadRes.json();
      assert.equal(reloaded.comments.length, 1);
      assert.equal(reloaded.comments[0].status, 'resolved');

      // Delete comment
      const delRes = await fetch(`${srv2.baseUrl}/api/comments/${comment.id}`, {
        method: 'DELETE',
        headers: { 'X-Review-Pin': 'secret-pin-42' },
      });
      assert.equal(delRes.status, 200);
    } finally {
      await srv2.close();
    }
  } finally {
    await fs.rm(srv.dataDir, { recursive: true, force: true });
  }
});

test('write rate limiter returns 429 when exceeded', async () => {
  const srv = await startTestServer({ maxWritesPerMin: 2 });
  try {
    for (let i = 0; i < 2; i++) {
      const r = await fetch(`${srv.baseUrl}/api/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Review-Pin': 'secret-pin-42' },
        body: JSON.stringify({ targetId: 'app-theme-1-btn', body: `Note ${i}` }),
      });
      assert.equal(r.status, 201);
    }
    const over = await fetch(`${srv.baseUrl}/api/comments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Review-Pin': 'secret-pin-42' },
      body: JSON.stringify({ targetId: 'app-theme-1-btn', body: 'Note over' }),
    });
    assert.equal(over.status, 429);
  } finally {
    await srv.close();
  }
});

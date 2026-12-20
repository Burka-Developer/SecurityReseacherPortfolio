import assert from 'node:assert/strict';
import test from 'node:test';
import { createApp } from '../dist-server/index.js';

const TEST_KEY = 'test-secret-key-for-ci-12345';

async function startTestServer(rateLimitMax = 8) {
  const { app, db } = createApp({
    dbPath: ':memory:',
    adminKey: TEST_KEY,
    rateLimitMax,
  });
  const server = await new Promise((resolve) => {
    const s = app.listen(0, '127.0.0.1', () => resolve(s));
  });
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;
  return {
    baseUrl,
    async close() {
      await new Promise((resolve) => server.close(resolve));
      db.close();
    },
  };
}

test('health, security headers, and portfolio payload from SQLite', async () => {
  const srv = await startTestServer();
  try {
    const healthRes = await fetch(`${srv.baseUrl}/api/health`);
    assert.equal(healthRes.status, 200);
    assert.equal(healthRes.headers.get('x-content-type-options'), 'nosniff');
    assert.equal(healthRes.headers.get('x-frame-options'), 'DENY');
    assert.equal(healthRes.headers.get('x-powered-by'), null);
    const health = await healthRes.json();
    assert.equal(health.status, 'ok');
    assert.equal(health.database, 'sqlite');

    const portRes = await fetch(`${srv.baseUrl}/api/portfolio`);
    assert.equal(portRes.status, 200);
    const portfolio = await portRes.json();
    assert.equal(portfolio.profile.fullName, 'Munib Ahmad');
    assert.equal(portfolio.disciplines.length, 3);
    assert.ok(portfolio.disciplines.some((d) => d.id === 'ai-automation'));
    assert.ok(portfolio.disciplines.some((d) => d.id === 'security-research'));
    assert.equal(portfolio.metrics.pageViews, 0);

    const viewRes = await fetch(`${srv.baseUrl}/api/metrics/view`, { method: 'POST' });
    assert.equal(viewRes.status, 200);
    assert.equal((await viewRes.json()).pageViews, 1);
  } finally {
    await srv.close();
  }
});

test('inquiry validation, persistence, admin auth, status update, and delete', async () => {
  const srv = await startTestServer();
  try {
    // Reject bad email / short message
    const badRes = await fetch(`${srv.baseUrl}/api/inquiries`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ name: 'A', email: 'not-email', subject: 'Hi', message: 'short' }),
    });
    assert.equal(badRes.status, 400);

    // Valid submission
    const createRes = await fetch(`${srv.baseUrl}/api/inquiries`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        name: 'Ayesha Khan',
        email: 'ayesha@example.com',
        subject: 'RAG & n8n Automation',
        message: 'Looking to automate our internal support knowledge base with RAG and n8n.',
      }),
    });
    assert.equal(createRes.status, 201);
    const created = await createRes.json();
    assert.equal(created.status, 'new');
    assert.ok(created.id > 0);

    // Unauthorized listing must fail
    const unauth = await fetch(`${srv.baseUrl}/api/inquiries`);
    assert.equal(unauth.status, 401);

    const wrongKey = await fetch(`${srv.baseUrl}/api/inquiries`, {
      headers: { 'x-admin-key': 'wrong-key' },
    });
    assert.equal(wrongKey.status, 401);

    // Authorized listing succeeds
    const listRes = await fetch(`${srv.baseUrl}/api/inquiries`, {
      headers: { 'x-admin-key': TEST_KEY },
    });
    assert.equal(listRes.status, 200);
    const list = await listRes.json();
    assert.equal(list.count, 1);
    assert.equal(list.items[0].subject, 'RAG & n8n Automation');

    // Update status -> read
    const patchRes = await fetch(`${srv.baseUrl}/api/inquiries/${created.id}`, {
      method: 'PATCH',
      headers: { 'content-type': 'application/json', 'x-admin-key': TEST_KEY },
      body: JSON.stringify({ status: 'read' }),
    });
    assert.equal(patchRes.status, 200);
    assert.equal((await patchRes.json()).status, 'read');

    // Delete inquiry
    const delRes = await fetch(`${srv.baseUrl}/api/inquiries/${created.id}`, {
      method: 'DELETE',
      headers: { 'x-admin-key': TEST_KEY },
    });
    assert.equal(delRes.status, 204);
  } finally {
    await srv.close();
  }
});

test('inquiry rate limiting returns 429 after threshold', async () => {
  const srv = await startTestServer(2);
  try {
    const payload = {
      name: 'Rate Test',
      email: 'rate@example.com',
      subject: 'Check',
      message: 'Testing rate limiter boundary behavior cleanly.',
    };
    const r1 = await fetch(`${srv.baseUrl}/api/inquiries`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const r2 = await fetch(`${srv.baseUrl}/api/inquiries`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const r3 = await fetch(`${srv.baseUrl}/api/inquiries`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(payload),
    });
    assert.equal(r1.status, 201);
    assert.equal(r2.status, 201);
    assert.equal(r3.status, 429);
    assert.ok(Number(r3.headers.get('retry-after')) >= 1);
  } finally {
    await srv.close();
  }
});

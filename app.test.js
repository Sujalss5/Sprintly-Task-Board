import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { createApp } from './app.js';

const id = '507f1f77bcf86cd799439011';
function memoryRepository() {
  const rows = [];
  return {
    rows,
    async list(filters = {}) {
      return rows.filter((task) => (!filters.status || task.status === filters.status)
        && (!filters.priority || task.priority === filters.priority)
        && (!filters.q || `${task.title} ${task.description}`.toLowerCase().includes(filters.q.toLowerCase())));
    },
    async create(data) {
      const task = { ...data, id: rows.length ? '507f1f77bcf86cd799439012' : id, createdAt: new Date().toISOString() };
      rows.push(task); return task;
    },
    async update(taskId, data) {
      const row = rows.find((task) => task.id === taskId);
      if (row) Object.assign(row, data);
      return row ?? null;
    },
    async remove(taskId) {
      const index = rows.findIndex((task) => task.id === taskId);
      if (index < 0) return false;
      rows.splice(index, 1); return true;
    },
  };
}
async function withServer(app, run) {
  const server = createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const base = `http://127.0.0.1:${server.address().port}`;
  try { await run(base); } finally { await new Promise((resolve) => server.close(resolve)); }
}

test('creates, searches, updates and deletes a task through the HTTP API', async () => {
  const repo = memoryRepository();
  await withServer(createApp({ repository: repo, getDbState: () => 'connected' }), async (base) => {
    let response = await fetch(`${base}/api/tasks`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ title: '  Ship board  ', description: 'Initial release', priority: 'high' }) });
    assert.equal(response.status, 201);
    const created = (await response.json()).task;
    assert.equal(created.title, 'Ship board');
    assert.equal(created.status, 'backlog');
    response = await fetch(`${base}/api/tasks?q=initial&priority=high`);
    assert.equal((await response.json()).tasks.length, 1);
    response = await fetch(`${base}/api/tasks/${created.id}`, { method: 'PATCH', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ status: 'doing' }) });
    assert.equal((await response.json()).task.status, 'doing');
    response = await fetch(`${base}/api/tasks/${created.id}`, { method: 'DELETE' });
    assert.equal(response.status, 204);
    assert.equal(repo.rows.length, 0);
  });
});

test('rejects invalid input and malformed task IDs with useful client errors', async () => {
  await withServer(createApp({ repository: memoryRepository() }), async (base) => {
    const response = await fetch(`${base}/api/tasks`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ title: ' ', priority: 'urgent' }) });
    assert.equal(response.status, 400);
    const body = await response.json();
    assert.ok(body.fields.title);
    assert.ok(body.fields.priority);
    assert.equal((await fetch(`${base}/api/tasks/not-an-id`, { method: 'PATCH', headers: { 'content-type': 'application/json' }, body: '{}' })).status, 400);
  });
});

test('reports unavailable persistence instead of accepting writes without MongoDB', async () => {
  await withServer(createApp(), async (base) => {
    const response = await fetch(`${base}/api/tasks`);
    assert.equal(response.status, 503);
    assert.match((await response.json()).error, /MONGO_URI/);
  });
});

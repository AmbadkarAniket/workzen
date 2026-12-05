import { once } from 'node:events';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createApp } from '../src/app.js';

test('liveness, database readiness, and unknown routes return their expected HTTP statuses', async (t) => {
  let databaseReady = false;
  const server = createApp(() => databaseReady).listen(0, '127.0.0.1');
  t.after(() => new Promise((resolve, reject) => {
    server.close((error) => error ? reject(error) : resolve());
  }));
  await once(server, 'listening');

  const base = 'http://127.0.0.1:' + server.address().port;
  for (const [path, code, body] of [
    ['/api/v1/health', 200, { status: 'ok', service: 'api' }],
    ['/api/v1/ready', 503, { status: 'unavailable' }],
    ['/missing', 404, { error: { code: 'NOT_FOUND', message: 'Route unavailable' } }],
  ]) {
    const response = await fetch(base + path);
    assert.equal(response.status, code);
    assert.deepEqual(await response.json(), body);
  }

  databaseReady = true;
  const ready = await fetch(base + '/api/v1/ready');
  assert.equal(ready.status, 200);
  assert.deepEqual(await ready.json(), { status: 'ready' });
});

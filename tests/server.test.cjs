'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { startServer } = require('../server/server.cjs');

async function withServer(run) {
  const server = await startServer({ port: 0 });
  const address = server.address();
  try {
    await run('http://127.0.0.1:' + address.port);
  } finally {
    await new Promise((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
  }
}

test('health endpoint reports the app is ready', async () => {
  await withServer(async base => {
    const response = await fetch(base + '/api/health');
    assert.equal(response.status, 200);
    const body = await response.json();
    assert.equal(body.ok, true);
    assert.equal(body.app, "Abhi's PW");
  });
});

test('root route serves the desktop interface', async () => {
  await withServer(async base => {
    const response = await fetch(base + '/');
    assert.equal(response.status, 200);
    assert.match(response.headers.get('content-type') || '', /text\/html/);
    const html = await response.text();
    assert.match(html, /Abhi|PW|Study/i);
  });
});

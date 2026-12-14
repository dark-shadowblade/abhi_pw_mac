'use strict';
const http = require('node:http');
const { URL } = require('node:url');

const API = 'https://v1.sgmvv1.xyz/api/v1';
const CDN_HOST = /^a\d+\.stmvv1\.xyz$/i;
const CHUNK = 2 * 1024 * 1024;
const allowedOrigins = new Set((process.env.ALLOWED_ORIGINS || 'https://dark-shadowblade.github.io').split(',').map(x => x.trim()).filter(Boolean));

function cors(req, res) {
  const origin = req.headers.origin || '';
  if (origin && allowedOrigins.has(origin)) {
    res.setHeader('access-control-allow-origin', origin);
    res.setHeader('vary', 'Origin');
    res.setHeader('access-control-allow-methods', 'GET, OPTIONS');
    res.setHeader('access-control-allow-headers', 'content-type, x-api-key, range');
    res.setHeader('access-control-expose-headers', 'content-length, content-range, accept-ranges, content-type');
  }
}
function checkedUrl(raw) {
  const u = new URL(raw);
  if (u.protocol !== 'https:' || !CDN_HOST.test(u.hostname) || u.port) throw new Error('Invalid video CDN host');
  return u;
}
async function fetchChunk(base, start, end) {
  const u = new URL(base);
  u.searchParams.set('s', String(start));
  u.searchParams.set('e', String(end));
  return fetch(u, { headers: { accept: '*/*', 'accept-encoding': 'identity', 'user-agent': 'ExoPlayer' }, signal: AbortSignal.timeout(40000) });
}
const server = http.createServer(async (req, res) => {
  cors(req, res);
  const u = new URL(req.url, 'http://localhost');
  if (req.method === 'OPTIONS') { res.writeHead(204); return res.end(); }
  if (u.pathname === '/health' && req.method === 'GET') {
    res.writeHead(200, { 'content-type': 'application/json' }); return res.end(JSON.stringify({ ok: true, service: 'mine-study-video-api' }));
  }
  if (!req.headers.origin || !allowedOrigins.has(req.headers.origin)) { res.writeHead(403, { 'content-type': 'text/plain' }); return res.end('Origin not allowed'); }
  if (u.pathname.startsWith('/api/v1/')) {
    try {
      const upstreamUrl = new URL(API + u.pathname.slice('/api/v1'.length) + u.search);
      const headers = { accept: req.headers.accept || 'application/json' };
      if (req.headers['x-api-key']) headers['x-api-key'] = req.headers['x-api-key'];
      const upstream = await fetch(upstreamUrl, { headers, signal: AbortSignal.timeout(30000) });
      const body = Buffer.from(await upstream.arrayBuffer());
      res.writeHead(upstream.status, { 'content-type': upstream.headers.get('content-type') || 'application/json', 'cache-control': 'no-store' });
      return res.end(body);
    } catch (e) {
      res.writeHead(502, { 'content-type': 'application/json' }); return res.end(JSON.stringify({ error: 'Study API proxy failed', details: e.message }));
    }
  }
  if (u.pathname === '/video' && req.method === 'GET') {
    try {
      const raw = u.searchParams.get('url');
      if (!raw) throw new Error('Missing stream URL');
      const target = checkedUrl(raw);
      const range = req.headers.range || 'bytes=0-';
      const m = /^bytes=(\d+)-(\d*)$/.exec(range);
      if (!m) { res.writeHead(416); return res.end('Invalid range'); }
      const start = Number(m[1]);
      const requestedEnd = m[2] ? Number(m[2]) : start + CHUNK - 1;
      if (!Number.isSafeInteger(start) || !Number.isSafeInteger(requestedEnd) || requestedEnd < start) throw new Error('Invalid byte range');
      const end = Math.min(requestedEnd, start + CHUNK - 1);
      const upstream = await fetchChunk(target, start, end);
      if (upstream.status !== 206) {
        const message = (await upstream.text()).slice(0, 400);
        res.writeHead(upstream.status, { 'content-type': 'text/plain', 'cache-control': 'no-store' });
        return res.end(message || 'CDN range request failed');
      }
      const info = /^bytes\s+(\d+)-(\d+)\/(\d+)$/i.exec(upstream.headers.get('content-range') || '');
      if (!info) throw new Error('CDN returned an invalid Content-Range');
      const a = Number(info[1]), b = Number(info[2]), total = Number(info[3]);
      if (a !== start || b < a || b > end || !Number.isSafeInteger(total) || total <= b) throw new Error('CDN returned an invalid byte range');
      const headers = { 'content-type': upstream.headers.get('content-type') || 'video/mp4', 'content-length': b - a + 1, 'content-range': 'bytes ' + a + '-' + b + '/' + total, 'accept-ranges': 'bytes', 'cache-control': 'no-store' };
      res.writeHead(206, headers);
      const reader = upstream.body.getReader();
      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          if (!res.write(Buffer.from(value))) await new Promise(resolve => res.once('drain', resolve));
        }
        res.end();
      } catch (e) { res.destroy(e); }
    } catch (e) {
      if (!res.headersSent) { res.writeHead(502, { 'content-type': 'text/plain', 'cache-control': 'no-store' }); res.end(e.message); }
      else res.destroy(e);
    }
    return;
  }
  res.writeHead(404, { 'content-type': 'text/plain' }); res.end('Not found');
});
const port = Number(process.env.PORT || 10000);
server.listen(port, '0.0.0.0', () => process.stdout.write('Mine Study backend listening on ' + port + '\n'));

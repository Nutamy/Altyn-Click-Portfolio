// Local preview: serves the repository root with the real _headers and runs the real form functions against a fake Telegram.
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { readFileSync } from 'node:fs';
import { join, extname, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as lead from '../functions/api/lead.js';
import * as promo from '../functions/api/promo.js';
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..'), PORT = +process.argv[2] || 5240, FAIL = process.argv.includes('--fail');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.woff2': 'font/woff2', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.ico': 'image/x-icon', '.glb': 'model/gltf-binary', '.webmanifest': 'application/manifest+json' };
const real = globalThis.fetch; globalThis.fetch = (u, o) => String(u).startsWith('https://api.telegram.org/') ? (console.log('LEAD', JSON.parse(o.body).text.replace(/\n/g, ' | ')), Promise.resolve(new Response('{}', { status: FAIL ? 500 : 200 }))) : real(u, o);
const rules = () => { const out = []; let cur; for (const l of readFileSync(join(ROOT, '_headers'), 'utf8').split(/\r?\n/)) { if (/^\S/.test(l) && !l.startsWith('#')) out.push(cur = { re: new RegExp('^' + l.trim().replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*') + '$'), h: [] }); else if (cur && l.trim()) { const t = l.trim(); if (t.startsWith('! ')) cur.h.push([t.slice(2), null]); else { const i = t.indexOf(':'); cur.h.push([t.slice(0, i), t.slice(i + 1).trim()]); } } } return out; };
createServer(async (q, r) => {
  const url = new URL(q.url, `http://localhost:${PORT}`); let p = decodeURIComponent(url.pathname);
  if (q.method === 'POST' && p.startsWith('/api/')) { const chunks = []; for await (const c of q) chunks.push(c); const fn = p === '/api/lead' ? lead : promo, res = await fn.onRequestPost({ request: new Request(url, { method: 'POST', headers: q.headers, body: Buffer.concat(chunks) }), env: { TELEGRAM_BOT_TOKEN: 'local', CHAT_ID: 'local', PROMO_CODES: 'TEST20:20' } }); r.writeHead(res.status, { 'content-type': 'application/json' }); return r.end(await res.text()); }
  if (p.endsWith('/')) p += 'index.html'; const f = join(ROOT, p); if (!f.startsWith(ROOT)) { r.writeHead(403); return r.end(); }
  const h = {}; for (const x of rules()) if (x.re.test(url.pathname)) for (const [k, v] of x.h) { if (v === null) delete h[k.toLowerCase()]; else h[k.toLowerCase()] = v; } if (!String(h['strict-transport-security'] || '').length) delete h['strict-transport-security'];
  try { await stat(f); const b = await readFile(f); r.writeHead(200, { ...h, 'content-type': MIME[extname(f)] || 'application/octet-stream' }); r.end(b); } catch { r.writeHead(404); r.end('404'); }
}).listen(PORT, '127.0.0.1', () => console.log('http://localhost:' + PORT));

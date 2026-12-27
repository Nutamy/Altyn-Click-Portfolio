import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { PRICES } from '../../functions/api/promo.js';
const files = ['index.html', 'kz/index.html', 'en/index.html', 'privacy.html', 'kz/privacy.html', 'en/privacy.html'];
for (const f of files) {
  const h = readFileSync(f, 'utf8');
  test(f + ': local links and assets exist', () => { const miss = new Set(); for (const [, u] of h.matchAll(/(?:src|href|srcset|content)="(\/[^"\s]*|(?:\.\.\/)*[\w-]+\.(?:html|ico|svg|png|webmanifest|css)[^"]*)"/g)) { const p = u.split(/[?#]/)[0]; if (!p || p === '/') continue; const base = p.startsWith('/') ? '.' + p : f.includes('/') ? f.split('/')[0] + '/' + p : p; if (!existsSync(base.endsWith('/') ? base + 'index.html' : base)) miss.add(u); } assert.deepEqual([...miss], []); });
  test(f + ': ids are unique, no third-party styles or fonts', () => { const ids = [...h.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]); assert.equal(new Set(ids).size, ids.length); assert.doesNotMatch(h, /fonts\.g|altyn-click\.pages\.dev/); });
  if (/index/.test(f)) test(f + ': inner anchors, one h1, prices match the server', () => { const ids = new Set([...h.matchAll(/\sid="([^"]+)"/g)].map(m => m[1])); for (const [, a] of h.matchAll(/href="#([^"]+)"/g)) assert.ok(ids.has(a), '#' + a); assert.equal(h.match(/<h1/g).length, 1); for (const [k, o] of Object.entries(PRICES.options)) assert.match(h, new RegExp(`value="${k}"[^>]*data-price="${o.price}"|data-price="${o.price}"[^>]*value="${k}"`)); for (const [k, o] of Object.entries(PRICES.formats)) assert.match(h, new RegExp(`value="${k}" data-service="${o.service}" data-price="${o.price}"`)); for (const [k, o] of Object.entries(PRICES.plans)) assert.match(h, new RegExp(`data-plan="${k}"[^>]*data-price="${o.price}"`)); assert.doesNotMatch(h, /асык|асық|asyk|орнамент/i); });
}
for (const f of ['kz/index.html', 'en/index.html']) test(f + ': no Russian left in translation', () => { const t = readFileSync(f, 'utf8').replace(/<script[\s\S]*?<\/script>|<[^>]+>/g, ' '); assert.doesNotMatch(t, /\b(?:Обсудить|Сайты, игры|Хочу|Отправить)\b/); if (f.startsWith('en')) { const cyr = t.match(/[А-Яа-яЁё]{3,}/g) || []; assert.ok(cyr.length < 12, cyr.join(' ')); } });

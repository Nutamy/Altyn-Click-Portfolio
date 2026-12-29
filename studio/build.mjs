// Renders ru/kz/en pages and bundles JS/CSS into /build. Output is committed: Cloudflare Pages serves the repository root as is.
import { build } from 'vite';
import { readFileSync, writeFileSync, mkdirSync, rmSync, cpSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import triples from './content/triples.mjs';
import * as legacy from './content/legacy.mjs';
import { render, LANGS } from './content/page.mjs';
const S = dirname(fileURLToPath(import.meta.url)), ROOT = join(S, '..');
const plain = s => s.replace(/<[^>]*>/g, ' ').replace(/^[^<>]*>/, '').replace(/<[^<>]*$/, '').replace(/\s+/g, ' ').trim();
const dict = new Map();
for (const e of legacy.index) dict.set(plain(e[0]), e.map(plain));
for (const e of triples) { if (e.length !== 3) throw new Error('Bad triple: ' + e[0]); dict.set(e[0], e); }
const cases = JSON.parse(readFileSync(join(S, 'content/cases.json'), 'utf8'));
for (const k in cases) for (const l in LANGS) cases[k][l] = { ...cases[k].ru, ...cases[k][l] };

export function pages(assets) {
  const missing = new Set(), out = {};
  for (const lang of Object.keys(LANGS)) {
    const col = { ru: 0, kk: 1, en: 2 }[lang];
    const t = s => { if (col === 0) return s; const e = dict.get(s); if (!e) { missing.add(s); return s; } return e[col]; };
    out[LANGS[lang].path] = render({ lang, t, cases, version: { year: 2026 }, ...assets });
  }
  if (missing.size) throw new Error('No translation for:\n - ' + [...missing].join('\n - '));
  return out;
}
export const casesFor = lang => Object.fromEntries(Object.entries(cases).map(([k, v]) => [k, { url: v.url, ...v[lang] }]));

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const dest = join(ROOT, 'build');
  rmSync(dest, { recursive: true, force: true });
  const r = await build({ configFile: join(S, 'vite.config.js'), logLevel: 'warn' });
  const files = r.output.map(o => o.fileName);
  const assets = { js: r.output.find(o => o.isEntry).fileName, css: files.find(f => f.endsWith('.css')) };
  for (const [path, html] of Object.entries(pages(assets))) { mkdirSync(join(ROOT, path), { recursive: true }); writeFileSync(join(ROOT, path, 'index.html'), html); }
  mkdirSync(join(dest, 'data'), { recursive: true });
  for (const l of Object.keys(LANGS)) writeFileSync(join(dest, 'data', `cases-${l}.json`), JSON.stringify(casesFor(l)));
  console.log(r.output.map(o => `${o.fileName} ${((o.code || o.source).length / 1024).toFixed(0)} KB`).join('\n'));
}

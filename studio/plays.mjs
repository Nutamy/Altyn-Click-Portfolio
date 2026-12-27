// Publishes the playable ads under /play/. They stay self-contained; only the CTA link and the engine address change.
// Usage: node studio/plays.mjs <folder with playable-sort and playable-pin> <phaser.min.js>
import { mkdirSync, readFileSync, writeFileSync, copyFileSync } from 'node:fs';
import { join } from 'node:path';
const [src, phaser] = process.argv.slice(2), CTA = 'https://altyn-click.com/?service=ads#contact';
const swap = (s, a, b) => { if (!s.includes(a)) throw new Error('not found: ' + a); return s.replaceAll(a, b); };
for (const id of ['sort', 'pin']) {
  let h = readFileSync(join(src, 'playable-' + id, 'dist', 'index.html'), 'utf8');
  if (id === 'sort') h = swap(h, 'https://play.google.com/store/games', CTA);
  else { h = swap(h, 'https://wa.me/', CTA); h = swap(h, 'https://cdn.jsdelivr.net/npm/phaser@3.90.0/dist/phaser.min.js', 'phaser-3.90.0.min.js'); }
  mkdirSync(join('play', id), { recursive: true }); writeFileSync(join('play', id, 'index.html'), h);
}
copyFileSync(phaser, 'play/pin/phaser-3.90.0.min.js');

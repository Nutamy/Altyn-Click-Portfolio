// Turns game art and captures into what the browser loads: studio/public/{tex,img}. Usage: node studio/assets.mjs [folder with game captures]
import sharp from 'sharp';
import { mkdirSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const S = dirname(fileURLToPath(import.meta.url)), P = join(S, 'public');
for (const d of ['tex', 'img']) mkdirSync(join(P, d), { recursive: true });
const CAPS = process.argv[2], TILES = 'D:/Projects/Match Stepik/Assets/Sprites/SetKZ01', HIM = 'D:/Projects/HimLabVR-Claude/HimLabVR/Builds/Screens';
async function tiles() {
  const files = readdirSync(TILES).filter(f => f.endsWith('.png')).sort(), pick = [2, 0, 1, 3, 5];          // eagle, tulip, ram, horse, yurt
  const cells = await Promise.all(pick.map(i => sharp(join(TILES, files[i])).trim().resize(340, 340, { fit: 'fill' }).toBuffer()));
  await sharp({ create: { width: 1020, height: 680, channels: 4, background: '#0000' } }).composite(cells.map((input, i) => ({ input, left: (i % 3) * 340, top: Math.floor(i / 3) * 340 }))).webp({ quality: 86, alphaQuality: 90 }).toFile(join(P, 'tex/tiles.webp'));
}
const img = (src, out, w, h) => existsSync(src) ? sharp(src).resize(w, h, { fit: 'cover' }).webp({ quality: 80, effort: 5 }).toFile(join(P, 'img', out)) : console.warn('skip', src);
const jobs = [tiles(), img(join(HIM, '32-Val-CH4.png'), 'himlab.webp', 1440, 900)];
if (CAPS) jobs.push(img(CAPS + '/snow-1.png', 'snow.webp', 1440, 900), img(CAPS + '/winter-1.png', 'winter.webp', 1440, 900), img(CAPS + '/sort-1.png', 'sort.webp', 540, 960), img(CAPS + '/pin-1.png', 'pin.webp', 540, 960));
await Promise.all(jobs);
for (const d of ['tex', 'img']) for (const f of readdirSync(join(P, d))) console.log(d, f, statSync(join(P, d, f)).size >> 10, 'KB');

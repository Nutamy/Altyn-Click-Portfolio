// Turns raw bakes and game art into what the browser loads: studio/public/{tex,models,img}
import sharp from 'sharp';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { quantize, weld } from '@gltf-transform/functions';
import { mkdirSync, copyFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const S = dirname(fileURLToPath(import.meta.url)), O = join(S, 'out'), P = join(S, 'public');
for (const d of ['tex', 'models', 'img']) mkdirSync(join(P, d), { recursive: true });
const CAPS = process.argv[2], STEPIK = 'D:/Projects/Match Stepik/Assets/Sprites', HIM = 'D:/Projects/HimLabVR-Claude/HimLabVR/Builds/Screens';
const tex = (f, size, q) => sharp(join(O, f + '.png')).resize(size, size, { kernel: 'lanczos3' }).webp({ quality: q, effort: 5, smartSubsample: true }).toFile(join(P, 'tex', f + '.webp'));
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
// Quantized only: a meshopt decoder needs WebAssembly, and the site CSP does not allow it
async function model(f) { const d = await io.read(join(O, f + '.glb')); await d.transform(weld(), quantize({ quantizePosition: 14, quantizeNormal: 10 })); await io.write(join(P, 'models', f + '.glb'), d); }
async function tiles() {
  const files = readdirSync(join(STEPIK, 'SetKZ01')).filter(f => f.endsWith('.png')).sort(), pick = [2, 0, 1, 3, 5];          // eagle, tulip, ram, horse, yurt
  const cells = await Promise.all(pick.map(i => sharp(join(STEPIK, 'SetKZ01', files[i])).trim().resize(340, 340, { fit: 'fill' }).toBuffer()));
  const wood = await sharp(join(STEPIK, 'WoodenBGGame.png')).metadata();
  console.log('wood', wood.width, wood.height);
  await sharp({ create: { width: 1020, height: 680, channels: 4, background: '#0000' } }).composite(cells.map((input, i) => ({ input, left: (i % 3) * 340, top: Math.floor(i / 3) * 340 }))).webp({ quality: 86, alphaQuality: 90 }).toFile(join(P, 'tex/tiles.webp'));
  const w = Math.min(wood.width, wood.height) * .5 | 0;
  await sharp(join(STEPIK, 'WoodenBGGame.png')).extract({ left: (wood.width - w) >> 1, top: (wood.height - w) >> 1, width: w, height: w }).resize(768, 768).webp({ quality: 78 }).toFile(join(P, 'tex/wood.webp'));
}
const img = (src, out, w, h, pos) => existsSync(src) ? sharp(src).resize(w, h, { fit: 'cover', position: pos || 'centre' }).webp({ quality: 80, effort: 5 }).toFile(join(P, 'img', out)) : console.warn('skip', src);
const jobs = [tex('felt', 1024, 88), tex('orn_n', 1536, 86), tex('orn_m', 1024, 84), tex('asyk_n', 1024, 88), tex('asyk_m', 1024, 82), model('asyk'), model('asyk_s'), model('headset'), tiles(), img(join(HIM, '32-Val-CH4.png'), 'himlab.webp', 1440, 900)];
if (CAPS) jobs.push(img(CAPS + '/snow-1.png', 'snow.webp', 1440, 900), img(CAPS + '/winter-1.png', 'winter.webp', 1440, 900), img(CAPS + '/sort-1.png', 'sort.webp', 540, 960), img(CAPS + '/pin-1.png', 'pin.webp', 540, 960));
await Promise.all(jobs);
// Phones get lighter copies: same names under tex/s/
mkdirSync(join(P, 'tex/s'), { recursive: true });
await Promise.all([['felt', 640, 74], ['orn_n', 1024, 78], ['orn_m', 768, 74], ['asyk_n', 512, 82], ['asyk_m', 512, 78]].map(([f, n, q]) => sharp(join(O, f + '.png')).resize(n, n, { kernel: 'lanczos3' }).webp({ quality: q, effort: 6, smartSubsample: true }).toFile(join(P, 'tex/s', f + '.webp'))));
copyFileSync(join(O, 'asyk_poses.json'), join(S, 'src/world/poses.json'));
for (const d of ['tex', 'tex/s', 'models', 'img']) for (const f of readdirSync(join(P, d))) console.log(d, f, statSync(join(P, d, f)).size >> 10, 'KB');

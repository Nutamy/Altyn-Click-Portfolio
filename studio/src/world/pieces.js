// One set of glass and solid pieces that rebuilds itself into every product: site, game, playable, VR headset, chat.
// Every piece is the same "pebble" mesh; its half size, corner radius and edge bevel are per-instance attributes, so nothing is ever stretched.
import * as THREE from 'three';
export const NG = 15, NS = 40;
const INK = '#17202b', SLATE = '#2f4456', V = '#6a5cf0', B = '#5b78f5', C = '#4fd8d1', L = '#b6a2fb', PK = '#ee9fe6', AM = '#ffb23e', W = '#ffffff', MUT = '#b9c4d3';
const clear = '#ffffff', tv = '#c9c2ff', tc = '#bdf4f0', tp = '#fbd7f6', ta = '#ffe6bf';
// [x, y, z, width, height, depth, radius, bevel, colour, rx, ry, rz]
const g = (...a) => ['g', ...a], s = (...a) => ['s', ...a], ball = (x, y, z, r, c) => s(x, y, z, r * 2, r * 2, r * 2, r, r, c), bar = (x, y, z, w, h, c, d = .09) => s(x, y, z, w, h, d, h / 2, d / 2, c), disc = (x, y, z, r, d, c, ...q) => s(x, y, z, r * 2, r * 2, d, r, d / 2, c, ...q);
export const SHAPES = {
  site: { yaw: -.36, pitch: .13, list: [
    g(0, 0, 0, 5, 3.5, .2, .36, .09, clear), g(.55, .5, -.95, 4.6, 3.2, .16, .36, .07, tv), g(1.28, .42, .36, 1.95, 1.3, .16, .24, .07, tc),
    g(-1.52, -1.02, .46, 1.36, 1, .16, .24, .07, clear), g(0, -1.02, .46, 1.36, 1, .16, .24, .07, clear), g(1.52, -1.02, .46, 1.36, 1, .16, .24, .07, clear),
    g(2.12, 1.78, .95, 1.95, .62, .2, .3, .09, clear), g(-2.72, .05, .95, .84, .84, .24, .26, .1, tc), g(2.72, -.62, 1.05, .8, .8, .24, .26, .1, tp),
    ball(-2.18, 1.42, .16, .075, '#ff8d7a'), ball(-1.96, 1.42, .16, .075, AM), ball(-1.74, 1.42, .16, .075, C), bar(-.2, 1.42, .16, .46, .08, MUT), bar(.42, 1.42, .16, .46, .08, MUT), bar(1.04, 1.42, .16, .46, .08, MUT),
    bar(-1.28, .86, .2, 1.95, .24, INK, .12), bar(-1.5, .5, .2, 1.5, .24, V, .12), bar(-1.35, .2, .16, 1.8, .07, MUT), bar(-1.48, .05, .16, 1.54, .07, MUT), s(-1.72, -.24, .28, 1.06, .32, .2, .16, .09, V),
    s(-1.86, -.8, .64, .34, .34, .16, .1, .07, C), bar(-1.62, -1.14, .6, .84, .06, MUT), bar(-1.74, -1.28, .6, .6, .06, MUT), s(-.34, -.8, .64, .34, .34, .16, .1, .07, L), bar(-.1, -1.14, .6, .84, .06, MUT), bar(-.22, -1.28, .6, .6, .06, MUT), s(1.18, -.8, .64, .34, .34, .16, .1, .07, PK), bar(1.42, -1.14, .6, .84, .06, MUT), bar(1.3, -1.28, .6, .6, .06, MUT),
    disc(1.42, 1.78, 1.14, .2, .1, '#38aee6'), bar(2.2, 1.86, 1.1, .86, .08, INK), bar(2.1, 1.68, 1.1, .66, .06, MUT), ball(.98, .38, .62, .3, V), ball(1.62, .62, .66, .19, PK), ball(1.76, .1, .6, .14, C), bar(-2.72, .05, 1.14, .34, .1, V), s(-2.72, .05, 1.12, .1, .34, .08, .05, .04, V), ball(2.72, -.62, 1.14, .17, L), ball(3.0, -1.5, 1.3, .13, AM), ball(-2.95, 1.0, .7, .1, L)] },
  game: { yaw: .34, pitch: .30, list: [
    g(0, .18, 0, 3.7, 1.85, .84, .72, .38, tv), g(-1.62, -.5, .02, 1.36, 2.55, .92, .66, .42, clear, 0, 0, -.36), g(1.62, -.5, .02, 1.36, 2.55, .92, .66, .42, clear, 0, 0, .36),
    g(-1.4, 1.14, -.12, 1.2, .4, .56, .2, .18, tc), g(1.4, 1.14, -.12, 1.2, .4, .56, .2, .18, tc), g(0, .52, .46, 1.3, .78, .16, .2, .07, clear), g(-.74, -.42, .52, .86, .86, .3, .43, .14, tc), g(.74, -.42, .52, .86, .86, .3, .43, .14, tc),
    g(2.55, 1.75, .5, .7, .7, .7, .2, .16, tp, .5, .6, .2), g(-2.65, 1.62, .3, .6, .6, .6, .18, .14, tc, .3, -.5, .3),
    bar(-1.62, .36, .56, .84, .28, INK, .2), s(-1.62, .36, .56, .28, .84, .2, .13, .09, INK), ball(1.62, .72, .52, .19, AM), ball(1.62, 0, .52, .19, C), ball(1.26, .36, .52, .19, PK), ball(1.98, .36, .52, .19, V),
    disc(-.74, -.42, .72, .27, .2, INK), disc(.74, -.42, .72, .27, .2, INK), bar(0, .62, .58, .84, .09, V), bar(0, .42, .58, .5, .07, L), disc(0, -.1, .5, .12, .1, W), bar(-.5, .98, .42, .3, .07, MUT), bar(.5, .98, .42, .3, .07, MUT),
    s(-2.05, -1.0, .3, .3, .62, .2, .14, .08, V, 0, 0, -.36), s(2.05, -1.0, .3, .3, .62, .2, .14, .08, V, 0, 0, .36),
    disc(-1.1, 2.2, .2, .26, .13, AM, .2, .7, 0), disc(-.2, 2.42, .1, .26, .13, AM, .2, .3, 0), disc(.72, 2.24, .2, .26, .13, AM, .2, -.4, 0), s(2.55, 1.75, .5, .3, .3, .3, .08, .06, PK, .5, .6, .2), s(-2.65, 1.62, .3, .26, .26, .26, .07, .06, C, .3, -.5, .3), ball(2.95, .55, .3, .11, C), ball(-2.98, .4, .4, .12, L)] },
  ad: { yaw: -.42, pitch: .10, list: [
    g(0, 0, 0, 2.55, 4.7, .34, .46, .15, clear), g(1.55, 1.42, .95, 1.9, .76, .2, .3, .09, clear), g(-1.62, -.78, .85, 1.06, 1.06, .3, .3, .13, tp), g(.6, .35, -1.0, 2.7, 3.7, .2, .4, .09, tv), g(1.68, -1.3, .8, .86, .86, .26, .28, .11, tc),
    s(0, 0, .13, 2.24, 4.38, .06, .36, .03, SLATE), bar(0, 1.94, .2, .62, .13, INK), bar(-.32, 1.6, .22, 1.1, .1, W), bar(.78, 1.6, .22, .3, .16, AM),
    ...[[C, V, PK], [AM, C, V], [V, AM, C]].flatMap((r, j) => r.map((c, i) => s(-.62 + i * .62, .82 - j * .62, .32, .5, .5, .24, .15, .1, c))), s(0, -1.52, .36, 1.6, .46, .26, .23, .11, V), bar(0, -1.52, .52, .72, .08, W, .05), bar(0, -.98, .22, 1.2, .08, MUT),
    s(.9, 1.42, 1.1, .42, .42, .14, .12, .06, V), bar(1.72, 1.52, 1.1, .82, .09, INK), bar(1.62, 1.32, 1.1, .62, .07, MUT), ...[0, 1, 2].map(i => ball(-1.84 + i * .22, -.62, 1.06, .075, AM)), bar(-1.62, -.92, 1.02, .6, .09, V), disc(1.68, -1.3, .98, .22, .12, C), ball(1.68, -1.3, 1.08, .1, W), ball(-1.55, 1.7, .6, .14, L), ball(2.3, .1, .7, .12, AM), ball(-2.05, .5, .5, .1, C)] },
  vr: { yaw: -.52, pitch: .20, list: [
    g(0, 0, .45, 3.8, 2.05, 1.3, .78, .46, clear), g(-1.98, .1, -.62, .3, .74, 1.5, .14, .13, tv, 0, .10, 0), g(1.98, .1, -.62, .3, .74, 1.5, .14, .13, tv, 0, -.10, 0), g(0, 1.32, -.5, .8, .26, 2.0, .13, .12, tc, -.12, 0, 0), g(0, .16, -2.0, 3.5, 1.0, .4, .48, .18, tv),
    g(2.5, -1.35, 1.2, .62, 1.3, .62, .3, .28, tc, .4, 0, -.3), g(-2.5, -1.35, 1.2, .62, 1.3, .62, .3, .28, tc, .4, 0, .3),
    s(0, 0, .72, 3.2, 1.42, .3, .62, .14, INK), s(0, -.05, -.32, 3.1, 1.6, .5, .6, .2, SLATE), disc(-.8, 0, .92, .44, .12, V), disc(.8, 0, .92, .44, .12, V), disc(-.8, 0, .99, .26, .1, C), disc(.8, 0, .99, .26, .1, C), ball(-1.36, .5, .96, .08, W), ball(1.36, .5, .96, .08, W), ball(0, -.48, .96, .06, AM),
    disc(2.44, -.94, 1.62, .15, .1, INK), disc(-2.44, -.94, 1.62, .15, .1, INK), ball(2.62, -1.3, 1.56, .07, PK), ball(-2.62, -1.3, 1.56, .07, PK),
    ball(2.35, 1.72, .7, .34, V), ball(2.86, 1.98, .9, .19, W), ball(1.98, 2.12, .9, .19, W), ball(2.72, 1.28, 1.0, .19, W), bar(-2.2, 1.7, .6, .5, .12, C), ball(-2.6, 1.72, .6, .14, L), ball(-1.85, 1.95, .5, .1, AM)] },
  talk: { yaw: -.30, pitch: .08, list: [
    g(-.55, .98, 0, 4.0, 1.6, .34, .56, .15, clear), g(-2.2, .06, .02, .52, .52, .3, .24, .13, clear), g(.75, -1.0, .75, 3.2, 1.3, .34, .56, .15, tv), g(2.05, -1.72, .78, .46, .46, .3, .22, .13, tv), g(2.35, 1.5, .7, .96, .96, .3, .3, .13, tc), g(-1.95, -1.35, .4, .84, .84, .28, .42, .13, tp),
    disc(-2.0, 1.0, .24, .34, .16, V), bar(-.2, 1.36, .24, 2.2, .15, INK), bar(-.35, 1.06, .22, 1.9, .1, MUT), bar(-.6, .82, .22, 1.4, .1, MUT), bar(-.15, .54, .24, .9, .16, C),
    ball(.1, -1.0, 1.0, .19, W), ball(.75, -1.0, 1.0, .19, W), ball(1.4, -1.0, 1.0, .19, W), disc(2.35, 1.5, .9, .24, .12, '#38aee6'), ball(-1.95, -1.35, .62, .2, PK), ball(2.95, .3, .5, .15, AM), ball(-2.9, 1.9, .3, .13, L), ball(-.7, -2.05, .5, .12, C)] },
};
const E = new THREE.Euler();
function pack(shape) {
  const G = [], S = []; for (const [k, x, y, z, w, h, d, R, b, c, rx = 0, ry = 0, rz = 0] of shape.list) (k === 'g' ? G : S).push({ p: new THREE.Vector3(x, y, z), h: new THREE.Vector3(w / 2, h / 2, d / 2), r: new THREE.Vector2(Math.min(R, w / 2, h / 2), Math.min(b, R, d / 2)), c: new THREE.Color(c), q: new THREE.Quaternion().setFromEuler(E.set(rx, ry, rz)) });
  if (G.length > NG || S.length > NS) throw new Error(`Too many pieces: ${G.length}/${S.length}`);
  // spare pieces wait as dust inside the figure
  for (const [a, n] of [[G, NG], [S, NS]]) for (let i = a.length; i < n; i++) { const o = a[i % Math.max(1, a.length)]; a.push({ p: o.p.clone().multiplyScalar(.6), h: new THREE.Vector3(.0001, .0001, .0001), r: new THREE.Vector2(.0001, .0001), c: o.c.clone(), q: o.q.clone() }); }
  return { yaw: shape.yaw, pitch: shape.pitch, all: [...G, ...S] };
}
export const PACKED = Object.fromEntries(Object.entries(SHAPES).map(([k, v]) => [k, pack(v)]));

// position = corner sign (xy) and face sign (z), normal = outline direction, uv = cos/sin around the bevel
export function pebble(K = 7, J = 6) {
  const pos = [], nor = [], uv = [], idx = [], out = [], prof = [];
  for (const [cx, cy, a0] of [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]]) for (let i = 0; i <= K; i++) { const a = (a0 + i / K) * Math.PI / 2; out.push([cx, cy, Math.cos(a), Math.sin(a)]); }
  for (const z of [-1, 1]) for (let j = 0; j <= J; j++) { const f = z < 0 ? -Math.PI / 2 + j / J * Math.PI / 2 : j / J * Math.PI / 2; prof.push([z, Math.cos(f), Math.sin(f)]); }
  const n = out.length, m = prof.length; for (const [z, c, sn] of prof) for (const [cx, cy, dx, dy] of out) { pos.push(cx, cy, z); nor.push(dx, dy, 0); uv.push(c, sn); }
  for (let j = 0; j < m - 1; j++) for (let i = 0; i < n; i++) { const a = j * n + i, b = j * n + (i + 1) % n; idx.push(a, b, b + n, a, b + n, a + n); }
  for (const [z, row] of [[-1, 0], [1, m - 1]]) { const c = pos.length / 3; pos.push(0, 0, z); nor.push(0, 0, 0); uv.push(0, z); for (let i = 0; i < n; i++) { const a = row * n + i, b = row * n + (i + 1) % n; z > 0 ? idx.push(c, a, b) : idx.push(c, b, a); } }
  const geo = new THREE.InstancedBufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); return geo;
}
export const shaped = m => { m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aH; attribute vec2 aR;').replace('#include <beginnormal_vertex>', 'vec3 objectNormal=normalize(vec3(normal.xy*uv.x,uv.y));').replace('#include <begin_vertex>', 'vec3 transformed=vec3(position.xy*(aH.xy-aR.x)+normal.xy*(aR.x-aR.y+aR.y*uv.x),position.z*(aH.z-aR.y)+aR.y*uv.y);'); }; m.customProgramCacheKey = () => 'pebble'; return m; };

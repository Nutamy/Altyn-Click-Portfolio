// A real match-three on the felt with the tiles from Match Stepik.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
const N = 6, K = 5, COL = ['#0f7fc4', '#a80f12', '#d89410', '#5c2a10', '#cf6510'], M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), P = new THREE.Vector3(), E = new THREE.Euler(), C = new THREE.Color();
export class Match {
  constructor(tex, onScore) {
    this.group = new THREE.Group(); this.onScore = onScore; this.score = 0; this.busy = false; this.sel = -1; this.cur = 14; this.kb = false; this.moving = true;
    const wood = new THREE.MeshPhysicalMaterial({ map: tex.wood, roughness: .55, clearcoat: .25, clearcoatRoughness: .5, envMapIntensity: .6 });
    this.tray = new THREE.Mesh(new RoundedBoxGeometry(.95, .95, .03, 4, .014), wood); this.tray.receiveShadow = this.tray.castShadow = true; this.tray.position.z = .012;
    const rim = new THREE.Shape(), h = (sh, a, r) => { sh.moveTo(-a + r, -a); sh.lineTo(a - r, -a); sh.quadraticCurveTo(a, -a, a, -a + r); sh.lineTo(a, a - r); sh.quadraticCurveTo(a, a, a - r, a); sh.lineTo(-a + r, a); sh.quadraticCurveTo(-a, a, -a, a - r); sh.lineTo(-a, -a + r); sh.quadraticCurveTo(-a, -a, -a + r, -a); };
    h(rim, .5, .07); const hole = new THREE.Path(); h(hole, .452, .045); rim.holes.push(hole);
    const rg = new THREE.ExtrudeGeometry(rim, { depth: .035, bevelEnabled: true, bevelSize: .010, bevelThickness: .012, bevelSegments: 4, curveSegments: 10 });
    const ruv = rg.attributes.position; for (let i = 0; i < ruv.count; i++) rg.attributes.uv.setXY(i, ruv.getX(i) + .5, ruv.getY(i) + .5);
    const rm = wood.clone(); rm.color.set('#b98a62'); this.rim = new THREE.Mesh(rg, rm); this.rim.castShadow = this.rim.receiveShadow = true; this.rim.position.z = .012;
    this.body = new THREE.InstancedMesh(new RoundedBoxGeometry(1, 1, .34, 3, .11), new THREE.MeshPhysicalMaterial({ roughness: .42, clearcoat: .5, clearcoatRoughness: .3, envMapIntensity: .7 }), N * N);
    const pg = new THREE.PlaneGeometry(1.0, 1.0); pg.translate(0, 0, .172); this.cell = new THREE.InstancedBufferAttribute(new Float32Array(N * N), 1); pg.setAttribute('aCell', this.cell);
    const fm = new THREE.MeshPhysicalMaterial({ map: tex.tiles, transparent: true, roughness: .4, clearcoat: .6, clearcoatRoughness: .28, envMapIntensity: .7, polygonOffset: true, polygonOffsetFactor: -2 });
    fm.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aCell;').replace('#include <uv_vertex>', '#include <uv_vertex>\nvMapUv=(uv*.985+.0075+vec2(mod(aCell,3.),1.-floor(aCell/3.)))*vec2(1./3.,.5);'); };
    this.face = new THREE.InstancedMesh(pg, fm, N * N); this.body.castShadow = true; this.body.receiveShadow = this.face.receiveShadow = true; this.body.frustumCulled = this.face.frustumCulled = false;
    this.group.add(this.tray, this.rim, this.body, this.face);
    do { this.g = Array.from({ length: N * N }, () => this.tile(Math.random() * K | 0)); } while (this.runs().size || !this.hasMove());
    this.g.forEach((t, i) => { this.home(t, i); t.x = t.tx; t.y = t.ty; t.z = 0; });
  }
  tile(k) { return { k, x: 0, y: 0, z: 0, tx: 0, ty: 0, vz: 0, s: 1, ts: 1, dead: false }; }
  home(t, i) { t.tx = (i % N) - (N - 1) / 2; t.ty = (N - 1) / 2 - (i / N | 0); }
  runs() {
    const out = new Set(), g = this.g, scan = (a, step) => { let run = [a]; for (let j = 1; j < N; j++) { const i = a + j * step; if (g[i].k === g[run[0]].k) run.push(i); else { if (run.length > 2) run.forEach(r => out.add(r)); run = [i]; } } if (run.length > 2) run.forEach(r => out.add(r)); };
    for (let i = 0; i < N; i++) { scan(i * N, 1); scan(i, N); } return out;
  }
  swap(a, b) { [this.g[a], this.g[b]] = [this.g[b], this.g[a]]; }
  hasMove() { for (let i = 0; i < N * N; i++) for (const s of [1, N]) { if (s === 1 && i % N === N - 1 || i + s >= N * N) continue; this.swap(i, i + s); const ok = this.runs().size; this.swap(i, i + s); if (ok) return true; } return false; }
  place(x, y, size) { this.group.position.set(x, y, 0); this.size = size; this.cw = size * .885 / N; this.tray.scale.set(size, size, size); this.rim.scale.set(size, size, size); this.moving = true; }
  pick(x, y) { const c = Math.round((x - this.group.position.x) / this.cw + (N - 1) / 2), r = Math.round((N - 1) / 2 - (y - this.group.position.y) / this.cw); return c < 0 || r < 0 || c >= N || r >= N ? -1 : r * N + c; }
  near(a, b) { return a >= 0 && b >= 0 && (Math.abs(a - b) === N || Math.abs(a - b) === 1 && (a / N | 0) === (b / N | 0)); }
  down(i) { if (this.busy || i < 0) return; if (this.sel >= 0 && this.near(this.sel, i)) return this.try(this.sel, i); this.sel = i; this.drag = i; this.moving = true; }
  move(i) { if (this.busy || this.drag == null || i < 0 || i === this.drag) return; if (this.near(this.drag, i)) { const a = this.drag; this.drag = null; this.try(a, i); } }
  up() { this.drag = null; }
  key(k) {
    const m = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -N, ArrowDown: N }[k]; this.kb = true; this.moving = true;
    if (k === 'Enter' || k === ' ') { this.sel = this.sel === this.cur ? -1 : this.cur; return true; }
    if (!m) return false; const n = this.cur + m; if (n < 0 || n >= N * N || Math.abs(m) === 1 && (n / N | 0) !== (this.cur / N | 0)) return true;
    if (this.sel === this.cur) { if (!this.busy) this.try(this.cur, n); } this.cur = n; return true;
  }
  wait(ms) { return new Promise(r => setTimeout(r, ms)); }
  async try(a, b) {
    this.busy = true; this.sel = -1; this.drag = null; this.swap(a, b); this.settle(); await this.wait(200);
    let hit = this.runs(); if (!hit.size) { this.swap(a, b); this.settle(); await this.wait(180); this.busy = false; return; }
    while (hit.size) {
      hit.forEach(i => { this.g[i].ts = 0; this.g[i].vz = 7; }); this.score += hit.size; this.onScore(this.score); this.moving = true; await this.wait(230);
      for (let c = 0; c < N; c++) { const keep = []; for (let r = N - 1; r >= 0; r--) if (!hit.has(r * N + c)) keep.push(this.g[r * N + c]); let n = 0;
        for (let r = N - 1; r >= 0; r--) { let t = keep[N - 1 - r]; if (!t) { t = this.tile(Math.random() * K | 0); t.fresh = ++n; } this.g[r * N + c] = t; this.home(t, r * N + c); if (t.fresh) { t.x = t.tx; t.y = t.ty; t.z = 4 + t.fresh * 1.3 + c * .25; t.fresh = 0; } } }
      this.moving = true; await this.wait(520); hit = this.runs();
    }
    if (!this.hasMove()) { do { this.g.sort(() => Math.random() - .5); } while (this.runs().size || !this.hasMove()); this.settle(); await this.wait(350); }
    this.busy = false;
  }
  settle() { this.g.forEach((t, i) => this.home(t, i)); this.moving = true; }
  update(dt) {
    let live = false; const e = 1 - Math.exp(-dt * 17), cw = this.cw, base = this.size * .030 + cw * .165;
    this.g.forEach((t, i) => {
      t.x += (t.tx - t.x) * e; t.y += (t.ty - t.y) * e; t.s += (t.ts - t.s) * e;
      const want = i === this.sel ? .34 : 0;
      if (t.z > want + .001 || t.vz) { t.vz -= 46 * dt; t.z += t.vz * dt; if (t.z <= want) { t.z = want; t.vz = t.vz < -4 && t.ts ? -t.vz * .24 : 0; } } else t.z += (want - t.z) * e;
      if (Math.abs(t.tx - t.x) + Math.abs(t.ty - t.y) + Math.abs(t.ts - t.s) + Math.abs(t.z - want) + Math.abs(t.vz) > .004) live = true;
      const tilt = (t.tx - t.x) * .16; Q.setFromEuler(E.set((t.y - t.ty) * .16, tilt, 0)); const k = cw * .93 * Math.max(.001, t.s) * (this.kb && i === this.cur ? 1.07 : 1);
      M.compose(P.set(t.x * cw, t.y * cw, base + t.z * cw), Q, S.set(k, k, k)); this.body.setMatrixAt(i, M); this.face.setMatrixAt(i, M); this.body.setColorAt(i, C.set(COL[t.k])); this.cell.array[i] = t.k;
    });
    this.body.instanceMatrix.needsUpdate = this.face.instanceMatrix.needsUpdate = this.body.instanceColor.needsUpdate = this.cell.needsUpdate = true; this.moving = live; return live;
  }
}

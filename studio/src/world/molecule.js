// Methane: drag four hydrogens to the carbon, then it rises off the felt in its true tetrahedral shape.
import * as THREE from 'three';
const T = 1 / Math.sqrt(3), DIR = [[T, T, T], [-T, -T, T], [-T, T, -T], [T, -T, -T]].map(a => new THREE.Vector3(...a)), UP = new THREE.Vector3(0, 1, 0), v = new THREE.Vector3(), w = new THREE.Vector3();
const label = (s, col) => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.font = '800 92px Rubik, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = col; x.fillText(s, 64, 70); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false }); };
export class Molecule {
  constructor(onChange) {
    this.group = new THREE.Group(); this.onChange = onChange; this.n = 0; this.k = 0; this.a = 0; this.moving = true; this.drag = -1; this.spin = new THREE.Group(); this.group.add(this.spin);
    const ph = (color, r) => new THREE.MeshPhysicalMaterial({ color, roughness: r, clearcoat: 1, clearcoatRoughness: .12, envMapIntensity: 1 }), g = new THREE.SphereGeometry(1, 48, 32);
    const mk = (m, r, s, col) => { const o = new THREE.Mesh(g, m); o.scale.setScalar(r); o.castShadow = o.receiveShadow = true; const l = new THREE.Sprite(label(s, col)); l.scale.setScalar(1.25); l.position.z = 1.03; o.add(l); return o; };
    this.c = mk(ph('#23232e', .3), .60, 'C', '#ffffff'); this.spin.add(this.c); const hm = ph('#f3f1ff', .25), bm = ph('#e9c063', .3), bg = new THREE.CylinderGeometry(.105, .105, 1, 20);
    this.h = DIR.map((_, i) => { const o = mk(hm, .40, 'H', '#3a2180'); this.spin.add(o); const b = new THREE.Mesh(bg, bm); b.castShadow = true; b.visible = false; this.spin.add(b); return { o, b, on: 0, joined: false, p: new THREE.Vector3(), i }; });
    const ring = new THREE.TorusGeometry(.43, .022, 10, 48), rm = new THREE.MeshStandardMaterial({ color: '#ffd977', roughness: .6 }); this.slots = DIR.map(() => { const r = new THREE.Mesh(ring, rm); this.group.add(r); return r; });
  }
  place(x, y, wd, ht) {
    this.group.position.set(x, y, 0); this.s = Math.min(wd / 6.4, ht / 5.2); this.group.scale.setScalar(this.s); const hw = wd / this.s / 2, hh = ht / this.s / 2;
    this.start = [[-hw + .75, hh - .75], [hw - .75, hh - .75], [-hw + .75, -hh + .75], [hw - .75, -hh + .75]]; this.slotP = [[1, 1], [-1, -1], [-1, 1], [1, -1]].map(([a, b]) => [a * 1.02, b * 1.02]);
    this.slots.forEach((r, i) => r.position.set(this.slotP[i][0], this.slotP[i][1], .03)); this.h.forEach((h, i) => { if (!h.joined) h.p.set(...this.start[i], .40); }); this.moving = true;
  }
  local(x, y) { return [(x - this.group.position.x) / this.s, (y - this.group.position.y) / this.s]; }
  down(x, y) { [x, y] = this.local(x, y); this.drag = this.h.findIndex(h => !h.joined && Math.hypot(h.p.x - x, h.p.y - y) < .75); this.moving = true; return this.drag >= 0; }
  move(x, y) { if (this.drag < 0) return; [x, y] = this.local(x, y); const h = this.h[this.drag]; h.p.set(x, y, 1.0); this.moving = true; if (Math.hypot(x, y) < 1.55) { this.join(h); this.drag = -1; } }
  up() { if (this.drag >= 0) { const h = this.h[this.drag]; h.back = true; this.drag = -1; this.moving = true; } }
  join(h) { if (!h) return; h.joined = true; const free = this.slots.map((s, i) => i).filter(i => !this.h.some(q => q !== h && q.joined && q.slot === i)); free.sort((a, b) => Math.hypot(this.slotP[a][0] - h.p.x, this.slotP[a][1] - h.p.y) - Math.hypot(this.slotP[b][0] - h.p.x, this.slotP[b][1] - h.p.y)); h.slot = free[0]; this.slots[h.slot].visible = false; this.n++; this.moving = true; this.onChange(this.n); }
  add() { this.join(this.h.find(h => !h.joined)); }
  update(dt, visible) {
    const e = 1 - Math.exp(-dt * 9), done = this.n === 4; let live = false; this.k += ((done ? 1 : 0) - this.k) * (1 - Math.exp(-dt * 2.2)); if (done && visible) { this.a += dt * .55; live = true; }
    const lift = this.k * 1.35; this.c.position.set(0, 0, .60 + lift); this.spin.rotation.set(0, 0, 0);
    v.set(0, 0, 0); const cy = Math.cos(this.a), sy = Math.sin(this.a), tilt = .45, ct = Math.cos(tilt), st = Math.sin(tilt);
    for (const h of this.h) {
      if (h.joined) { const [fx, fy] = this.slotP[h.slot]; w.set(fx, fy, .40); const d = DIR[h.slot], x = d.x * cy + d.z * sy, z = -d.x * sy + d.z * cy, y = d.y; v.set(x, y * ct - z * st, y * st + z * ct).multiplyScalar(1.44); v.z += .60 + lift; w.lerp(v, this.k); if (h.p.distanceTo(w) > .003) live = true; h.p.lerp(w, this.k > .98 ? 1 : e); h.on += (1 - h.on) * e; }
      else if (h.back) { w.set(...this.start[h.i], .40); h.p.lerp(w, e); if (h.p.distanceTo(w) < .01) h.back = false; else live = true; }
      h.o.position.copy(h.p); h.b.visible = h.joined; if (h.joined) { w.subVectors(h.p, this.c.position); const L = w.length(); h.b.position.copy(this.c.position).addScaledVector(w, .5); h.b.scale.set(1, L, 1); h.b.quaternion.setFromUnitVectors(UP, w.divideScalar(L)); }
    }
    this.moving = live || this.drag >= 0; return this.moving;
  }
}

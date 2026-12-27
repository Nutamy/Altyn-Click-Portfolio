import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { makeGround } from './ground.js';
import { Bone, SIDES, materials, pose } from './asyk.js';
import { Match } from './match.js';
import { Molecule } from './molecule.js';

const U = .01, FOV = 26, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ss = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
// ca/cb: the two felts, cc: cord. con: contrast between felts, cord, rel: relief, sc: ornament size
const P = (ca, cb, cc, con, cord, rel, sc) => ({ ca, cb, cc, con, cord, rel, sc });
const PANELS = {
  hero: P('#0a8197', '#08506c', '#f2e4c4', 1, .95, 1, 6.2),
  'sites-open': P('#1b41b4', '#10237c', '#f4c65a', 1, .95, 1, 6.6), sites: P('#122d86', '#16359a', '#2246b4', .5, .42, .42, 9.5),
  'games-open': P('#b01d2a', '#6c0b1c', '#f6e3bd', 1, .95, 1, 6.6), games: P('#7c1220', '#8b1827', '#a32536', .5, .42, .42, 9.5),
  'ads-open': P('#117c4d', '#094232', '#f4c65a', 1, .95, 1, 6.6), ads: P('#0a4e33', '#0d5a3b', '#166c49', .5, .42, .42, 9.5),
  'vr-open': P('#5f39bb', '#311b74', '#f3d6e6', 1, .95, 1, 6.6), vr: P('#3a2184', '#442893', '#5738aa', .5, .42, .42, 9.5),
  about: P('#bcc6d3', '#acb7c6', '#d3dbe4', .6, .5, .5, 9.5), process: P('#c3ccd8', '#bac4d1', '#d3dae3', .5, .35, .35, 9.5), price: P('#bcc6d3', '#b4becc', '#ced6e0', .5, .35, .35, 9.5), faq: P('#c3ccd8', '#bac4d1', '#d3dae3', .5, .35, .35, 9.5),
  'form-open': P('#e99c16', '#c05f12', '#8a1626', 1, .95, 1, 6.6), form: P('#dc9010', '#e09a1e', '#e9ae44', .5, .42, .42, 9.5),
};
const KIT = { alshy: ['#f4b32c', '#c0222f', '#f2ead8', '#138a56', '#e9742a'], tayke: ['#f4b32c', '#1f8fd6', '#f2ead8', '#17794c', '#7a3f1c'], buk: ['#f4b32c', '#c0222f', '#f2ead8', '#1f49c4', '#e9742a'], shik: ['#f4b32c', '#21b3c0', '#f2ead8', '#d8317d', '#138a56'], ompy: ['#c0222f', '#1f49c4', '#138a56', '#6a40cc', '#0c93a8'] };

export async function createWorld({ canvas, mat, still, onLost, hooks }) {
  const small = Math.min(innerWidth, innerHeight) < 600, r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: false });
  r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = 1; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap;
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); onLost(); });
  const B = '/build/', tl = new THREE.TextureLoader(), gl = new GLTFLoader(), an = Math.min(8, r.capabilities.getMaxAnisotropy());
  const T = (f, srgb, rep = true) => tl.loadAsync(`${B}tex/${f}.webp`).then(t => { if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = an; return t; });
  const geo = f => gl.loadAsync(`${B}models/${f}.glb`).then(g => { const out = []; g.scene.updateMatrixWorld(true); g.scene.traverse(o => { if (o.isMesh) { const q = o.geometry, n = new THREE.BufferGeometry(); for (const k in q.attributes) { const a = q.attributes[k], arr = new Float32Array(a.count * a.itemSize); for (let i = 0; i < a.count; i++) for (let j = 0; j < a.itemSize; j++) arr[i * a.itemSize + j] = a.getComponent(i, j); n.setAttribute(k, new THREE.BufferAttribute(arr, a.itemSize)); } n.setIndex(q.index); n.applyMatrix4(o.matrixWorld); out.push([o.material.name || o.name, n]); } }); return out; });
  const names = ['felt', 'orn_n', 'orn_m', 'asyk_n', 'asyk_m'], [loaded, big, lil] = await Promise.all([Promise.all(names.map(n => T((small ? 's/' : '') + n))), geo('asyk'), geo('asyk_s')]);
  const tex = Object.fromEntries(names.map((n, i) => [n, loaded[i]])); tex.asyk_n.flipY = tex.asyk_m.flipY = false; tex.asyk_n.needsUpdate = tex.asyk_m.needsUpdate = true;

  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(FOV, 1, .5, 400); scene.background = new THREE.Color(); scene.fog = new THREE.Fog('#fff', 60, 90);
  // studio light painted as softboxes: gives the gold something to reflect
  { const es = new THREE.Scene(), box = (w, h, x, y, z, c, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); es.add(m); };
    es.background = new THREE.Color('#2a2522'); box(9, 5, -5, 6, 8, '#fff1da', 9); box(3, 12, 10, 2, 5, '#dfe9ff', 4.2); box(14, 1.6, 0, 11, 2.5, '#ffffff', 7); box(8, 6, 4, -9, 5, '#ffd9a0', 2.6); box(2, 7, -11, -1, 3, '#ffe9c8', 3); box(30, 30, 0, 0, 14, '#8a93a6', .55); box(30, 30, 0, 0, -9, '#120b08', .4);
    const pm = new THREE.PMREMGenerator(r); scene.environment = pm.fromScene(es, .025).texture; pm.dispose(); }
  const sun = new THREE.DirectionalLight('#fff3e0', 2.7); sun.castShadow = true; sun.shadow.mapSize.setScalar(small ? 1024 : 2048); sun.shadow.radius = 3.2; sun.shadow.bias = -.0004; sun.shadow.normalBias = .02; scene.add(sun, sun.target);
  const hemi = new THREE.HemisphereLight('#eaf1ff', '#7a6450', .5); hemi.position.set(0, 0, 1); scene.add(hemi);
  const ground = makeGround(tex); scene.add(ground.mesh);
  const floor = { value: new THREE.Color() }, mirror = { uFa: { value: new THREE.Color() }, uFb: { value: new THREE.Color() }, uFc: { value: new THREE.Color() }, uFo: { value: new THREE.Vector2(0, 6) } }, mt = materials(tex, floor, mirror);
  const support = []; { const a = big[0][1].attributes.position, step = Math.max(1, a.count / 420 | 0); for (let i = 0; i < a.count; i += step) support.push(new THREE.Vector3().fromBufferAttribute(a, i)); }
  const sakaM = new THREE.Mesh(big[0][1], mt.gold); sakaM.castShadow = true; scene.add(sakaM); let sk = 1; const saka = new Bone(support, 1);
  const MAXB = 48, small_ = new THREE.InstancedMesh(small ? lil[0][1] : big[0][1], mt.dyed, MAXB); small_.castShadow = small_.receiveShadow = true; small_.frustumCulled = false; small_.setColorAt(0, new THREE.Color()); scene.add(small_);
  // soft contact darkening under everything that lies on the felt
  const bt = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(0,0,0,.85)'); g.addColorStop(.45, 'rgba(0,0,0,.42)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
  const blobs = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: bt, color: '#000', transparent: true, depthWrite: false, opacity: .62, fog: false, toneMapped: false }), MAXB + 4); blobs.renderOrder = 1; blobs.frustumCulled = false; scene.add(blobs);

  let W, H, PAD, DIST, layout = null, bones = [], extras = {}, dead = false, k = 0, need = 4, tSaka = 0, toss = null, heroSide = 'shik', heroQ = new THREE.Quaternion(), ptr = { x: .3, y: .2, tx: .3, ty: .2 }, dpr = Math.min(devicePixelRatio || 1, small ? 2 : 1.75), slow = 0, heroYaw = .62;
  const wx = px => (px - W / 2) * U, wy = py => -py * U, rnd = s => { const x = Math.sin(s * 127.1) * 43758.5453; return x - Math.floor(x); };
  const box = el => { const b = el.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + scrollY + b.height / 2, w: b.width, h: b.height, top: b.top + scrollY }; };
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), A = new THREE.Vector3(), Bv = new THREE.Vector3(), S = new THREE.Vector3(), col = new THREE.Color(), c2 = new THREE.Color();

  const low = el => { const b = el.getBoundingClientRect(), p = el.closest('.throw-in,.hero').getBoundingClientRect(); return (b.bottom - p.top) / H; }; // bottom edge of a text block inside its screen, 0..1
  function measure() {
    W = document.documentElement.clientWidth; H = mat.clientHeight || innerHeight; PAD = still ? 0 : Math.round(H * .10); const full = H + PAD * 2; DIST = full * U / 2 / Math.tan(FOV * Math.PI / 360);
    canvas.style.width = W + 'px'; canvas.style.height = full + 'px'; canvas.style.top = -PAD + 'px'; r.setPixelRatio(dpr); r.setSize(W, full, false); cam.aspect = W / full; cam.updateProjectionMatrix();
    const u = ground.u, ps = [...document.querySelectorAll('[data-panel]')]; u.uN.value = ps.length;
    const panels = ps.map((el, i) => { const b = box(el), p = PANELS[el.dataset.panel], y0 = i ? wy(b.top) : 400, y1 = i === ps.length - 1 ? -9999 : wy(b.top + b.h); u.uP.value[i].set(y0 === 400 ? 0 : y0, y1, p.con, p.sc * clamp(W / 1200, .62, 1)); if (!i) u.uP.value[i].x = 0; u.uQ.value[i].set(p.cord, p.rel, 0, 0); u.uCa.value[i].set(p.ca); u.uCb.value[i].set(p.cb); u.uCc.value[i].set(p.cc); return { top: b.top, end: b.top + b.h, c: new THREE.Color(p.ca) }; });
    sk = clamp(W / 1080, .62, 1.3); saka.s = sk; const wide = W > 820;
    const hero = box(document.getElementById('top')); layout = { wide, throws: [] }; const tb = Math.min(.74, low(document.querySelector('.hero-in'))); const px = v => ({ x: v.x / U + W / 2, y: -v.y / U }), hp = px(spot(wide ? .44 : .06, wide ? -.20 : 1 - 2 * (tb + (1 - tb) * .56), 0));
    const land = wide ? .66 : .90, throws = [...document.querySelectorAll('[data-throw]')].map((el, i) => { const b = box(el); return { side: el.dataset.throw, land, top: b.top, h: b.h, ...px(spot(wide ? .42 : .04, wide ? -.16 : -.44, b.top + (b.h - H) * land)), i, yaw: [.45, -.5, .7, -.35, .3][i], el }; });
    bones = [];
    const add = (color, scale, fn) => { if (bones.length < MAXB) bones.push(Object.assign(new Bone(support, scale), { color: new THREE.Color(color), fn, y: 0 })); };
    // a line of dyed asyks beyond the hero: the row players aim at
    const row = wide ? 6 : 5; for (let i = 0; i < row; i++) { const g = px(spot(wide ? .15 + i * .155 : -.72 + i * .36, wide ? .50 : 1 - 2 * (tb + .065), 0)), x = g.x, y = g.y - rnd(i) * 22, q = pose(SIDES[i * 3 % 4], rnd(i + 9) * .5 + (i % 2 ? 1.4 : .1)); add(['#c0222f', '#f4b32c', '#f2ead8', '#138a56', '#1f49c4', '#e9742a', '#6a40cc'][i], .36 * sk, b => { b.rest(wx(x), wy(y), q); b.py = y; }); }
    throws.forEach(t => KIT[t.side].forEach((c, i) => {
      const a0 = (i - 2) * .9, sx = t.x + (i - 2) * 82 * sk, sy = t.y - 250 * sk - rnd(i + t.i * 7) * 26, ang = (wide ? [2.25, 1.7, 1.05, .3, -.45] : [2.7, 2.05, 1.2, .45, -.25])[i] + (rnd(i * 3 + t.i) - .5) * .3, R = (wide ? 270 : 178) + rnd(i + t.i) * (wide ? 110 : 26);
      const ex = clamp(t.x + Math.cos(ang) * R * (wide ? 1 : .86), wide ? W * .5 : 44, W - 44), ey = t.y - Math.sin(ang) * R * .82 - (wide ? 10 : 0), q = pose(SIDES[(i + t.i) % 4], a0 + t.i), a = new THREE.Vector3(wx(sx), wy(sy), 0), z = new THREE.Vector3(wx(ex), wy(ey), 0);
      add(c, (.36 + rnd(i * 5 + t.i) * .06) * sk, b => { const l = still ? 1 : clamp((t.q - .30 - i * .012) / .62); b.fly(a, z, q, l, 1.15 * sk, 1 + (i % 2)); b.py = ey; });
    }));
    document.querySelectorAll('[data-asyk]').forEach((el, i) => { const b = box(el), q = pose(SIDES[i % 4], rnd(i) * 1.2 - .2); if (b.w) add(el.dataset.asyk, b.w * U * .40, o => { o.rest(wx(b.x), wy(b.y), q); o.py = b.y; }); });
    const knots = [...document.querySelectorAll('[data-knot]')].map(box);
    layout = { texts: document.querySelectorAll('.hero-in,.throw-txt'), panels, throws, hp, knots, wide }; if (!toss) pose(heroSide, heroYaw, heroQ); buildCord(knots); placeExtras(); need = 4;
  }

  let cord;
  function buildCord(kn) {
    if (cord) { scene.remove(cord); cord.geometry.dispose(); } if (kn.length < 2) return; const pts = [], amp = W > 820 ? 34 : 9;
    kn.forEach((n, i) => { pts.push(new THREE.Vector3(wx(n.x), wy(n.y), .06)); const m = kn[i + 1]; if (m) for (const f of [.25, .5, .75]) pts.push(new THREE.Vector3(wx(n.x + Math.sin(f * 6.283) * amp), wy(n.y + (m.y - n.y) * f), .06)); });
    const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal'), L = curve.getLength(), g = new THREE.TubeGeometry(curve, Math.round(L * 14), .062, 8, false), m = new THREE.MeshStandardMaterial({ color: '#c0222f', roughness: .85, envMapIntensity: .4 });
    m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vTu;').replace('#include <uv_vertex>', '#include <uv_vertex>\nvTu=uv;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vTu;').replace('#include <color_fragment>', `#include <color_fragment>\nfloat tw=sin(vTu.x*${(L * 34).toFixed(1)}+vTu.y*12.566); diffuseColor.rgb*=.55+.6*smoothstep(-1.,.5,tw);`); };
    cord = new THREE.Mesh(g, m); cord.castShadow = cord.receiveShadow = true; cord.total = g.index.count; cord.y0 = kn[0].y; cord.y1 = kn.at(-1).y; scene.add(cord);
  }

  const phones = [], pbody = new RoundedBoxGeometry(1, 1, 1, 6, .5), pmat = new THREE.MeshPhysicalMaterial({ color: '#15171c', metalness: .85, roughness: .28, clearcoat: 1, clearcoatRoughness: .1, envMapIntensity: 1.2 });
  function placeExtras() {
    const m = document.getElementById('matchStage'), mo = document.getElementById('molStage'); if (extras.match && m) { const b = box(m); extras.match.place(wx(b.x), wy(b.y), Math.min(b.w, b.h) * U); extras.match.py = b.y; }
    if (extras.mol && mo) { const b = box(mo); extras.mol.place(wx(b.x), wy(b.y), b.w * U, b.h * U); extras.mol.py = b.y; }
    document.querySelectorAll('.phone').forEach((el, i) => { const b = box(el); let p = phones[i]; if (p) { scene.remove(p); p.geometry.dispose(); } const w = (b.w + 20) * U, h = (b.h + 20) * U; p = phones[i] = new THREE.Mesh(new RoundedBoxGeometry(w, h, .16, 5, .075), pmat); const s2 = new THREE.Shape(), rr = .40 * clamp(b.w / 300, .7, 1); s2.moveTo(-w / 2 + rr, -h / 2); s2.lineTo(w / 2 - rr, -h / 2); s2.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + rr); s2.lineTo(w / 2, h / 2 - rr); s2.quadraticCurveTo(w / 2, h / 2, w / 2 - rr, h / 2); s2.lineTo(-w / 2 + rr, h / 2); s2.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - rr); s2.lineTo(-w / 2, -h / 2 + rr); s2.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + rr, -h / 2); p.geometry.dispose(); p.geometry = new THREE.ExtrudeGeometry(s2, { depth: .10, bevelEnabled: true, bevelSize: .03, bevelThickness: .03, bevelSegments: 4, curveSegments: 14 }); p.position.set(wx(b.x), wy(b.y), -.06); p.castShadow = true; scene.add(p); });
    const vt = layout.throws.find(t => t.side === 'shik'); if (extras.headset && vt) { const g = extras.headset, wd = layout.wide; const h = spot(wd ? .12 : -.3, wd ? .42 : 1 - 2 * (low(vt.el.querySelector('.throw-txt')) + .22), vt.top + (vt.h - H) * vt.land); g.position.set(h.x, h.y, 1.02 * sk * .92); g.rotation.set(0, 0, .28); g.scale.setScalar(sk * (wd ? 1.02 : .86)); g.py = vt.y; }
  }
  // upload textures and build shaders before the object is shown, so scrolling does not hitch
  const warm = async o => { o.traverse(q => { const m = q.material; if (m) for (const k of ['map', 'normalMap']) if (m[k]) r.initTexture(m[k]); }); try { await r.compileAsync(o, cam, scene); } catch { /* compiled on first draw */ } scene.add(o); };
  // section toys load only when their section is near
  async function toy(name) {
    if (extras[name] !== undefined) return; extras[name] = null;
    if (name === 'match') { const [tiles, wood] = await Promise.all([T('tiles', true, false), T('wood', true, false)]); tex.tiles = tiles; tex.wood = wood; extras.match = new Match(tex, hooks.score); await warm(extras.match.group); }
    if (name === 'mol') { await document.fonts.load('800 92px Rubik'); extras.mol = new Molecule(hooks.atoms); await warm(extras.mol.group); }
    if (name === 'headset') { const parts = await geo('headset'), g = new THREE.Group(), mm = { shell: { color: '#eceaf2', roughness: .32, clearcoat: .6, clearcoatRoughness: .2 }, gasket: { color: '#15131d', roughness: .55 }, strap: { color: '#2b2145', roughness: .8 } }; parts.forEach(([n, q]) => { const key = Object.keys(mm).find(x => n.startsWith(x)) || 'shell', o = new THREE.Mesh(q, new THREE.MeshPhysicalMaterial(mm[key])); o.castShadow = o.receiveShadow = true; g.add(o); }); await warm(g); extras.headset = g; }
    placeExtras(); hooks.ready(name); need = 4; kick();
  }

  const camAt = (s, kk) => { // flat reading view <-> low view across the felt
    const base = wy(s + H / 2), t = layout.throws, ph = kk * (layout.wide ? 1.13 : .98), hero = clamp(1 - s / (H * .9)); const d = DIST * THREE.MathUtils.lerp(1, layout.wide ? THREE.MathUtils.lerp(.72, .68, hero) : .84, kk);
    const tx = kk * (ptr.x - .5) * .35, ty = base + kk * (layout.wide ? THREE.MathUtils.lerp(.35, .75, hero) : 1.0) + kk * (ptr.y - .5) * -.15, tz = kk * .35, a = kk * (ptr.x - .5) * .10;
    cam.position.set(tx + Math.sin(a) * d * Math.sin(ph), ty - Math.sin(ph) * Math.cos(a) * d, tz + Math.cos(ph) * d); cam.up.set(Math.sin(a) * -.2 * kk, Math.cos(ph) + .0001, Math.sin(ph)); cam.lookAt(tx, ty, tz); cam.updateMatrixWorld();
    scene.fog.near = THREE.MathUtils.lerp(200, d + 5, ss(0, .7, kk)); scene.fog.far = THREE.MathUtils.lerp(400, d + 34, ss(0, .7, kk));
  };
  // where on the felt a point of the tilted view lands; nx, ny are -1..1 inside the visible viewport
  function spot(nx, ny, s) { const p0 = { ...ptr }; ptr.x = ptr.y = .5; camAt(s, still ? 0 : 1); Object.assign(ptr, p0); const v = new THREE.Vector3(nx, ny * H / (H + PAD * 2), .5).unproject(cam).sub(cam.position); return v.multiplyScalar(-cam.position.z / v.z).add(cam.position); }
  let last = 0, raf = 0, lastS = -1;
  function frame(now) {
    raf = 0; if (dead || !layout) return; const dt = Math.min(.05, (now - last) / 1000 || .016); last = now; const s = scrollY; if (s !== lastS) { need = Math.max(need, 2); lastS = s; }
    // tilt: 1 in hero and inside the throws, 0 wherever there is something to read
    let kk = 0; const T_ = layout.throws; if (!still) T_.forEach((t, i) => { const a = s - t.top, end = t.h - H; const inn = i ? ss(0, H * .32, a) : 1; const out = 1 - ss(end - H * .34, end, a); if (i || a > -H * 2) kk = Math.max(kk, Math.min(inn, out)); });
    k = kk; let live = false;
    ptr.x += (ptr.tx - ptr.x) * .07; ptr.y += (ptr.ty - ptr.y) * .07; if (Math.abs(ptr.tx - ptr.x) + Math.abs(ptr.ty - ptr.y) > .003 && !still) live = true;
    mat.style.transform = `translate3d(0,${s}px,0)`; camAt(s, k); const pr = r.getPixelRatio(); ground.u.uView.value.set(W * pr, H * pr, 0, PAD * pr);
    ground.u.uK.value = k; let bi = 0; for (const e of layout.texts) { const b = e.getBoundingClientRect(); if (b.bottom > -40 && b.top < H + 40 && bi < 2) ground.u.uBox.value[bi++].set((b.left + b.width / 2) / W, 1 - (b.top + b.height / 2) / H, b.width / 2 / W, b.height / 2 / H); } while (bi < 2) ground.u.uBox.value[bi++].set(-9, -9, 0, 0);
    const cur = layout.panels.findLast(p => p.top <= s + H * .55) || layout.panels[0], nxt = layout.panels.find(p => p.top > s + H * .3 && p.top <= s + H * .9); col.copy(cur.c); floor.value.lerp(col, need > 2 ? 1 : .12);
    c2.copy(col).lerp(new THREE.Color('#ffffff'), .22).multiplyScalar(1.02); scene.background.lerp(c2, need > 2 ? 1 : .10); scene.fog.color.copy(scene.background); if (Math.abs(scene.background.r - c2.r) + Math.abs(scene.background.g - c2.g) + Math.abs(scene.background.b - c2.b) > .004) live = true;
    const cy = wy(s + H / 2) + k * 1.6; ground.mesh.position.set(0, Math.round(cy), 0);
    sun.position.set(-5.2 + (ptr.x - .5) * 3.4 * (k + .15), cy + 6.4, 9.5); sun.target.position.set(0, cy, 0); const ex = Math.max(W, 700) * U * .56 + 2, ey = H * U * .62 + 2 + k * 3; Object.assign(sun.shadow.camera, { left: -ex, right: ex, top: ey, bottom: -ey, near: 1, far: 26 }); sun.shadow.camera.updateProjectionMatrix();
    // the golden saka: which throw are we in?
    let ti = T_.findIndex(t => s < t.top + t.h); if (ti < 0) ti = T_.length - 1; const t = T_[ti];
    T_.forEach((q, i) => { const from = i ? q.top - H * .02 : H * .10, to = q.top + (q.h - H) * q.land; q.q = still ? 1 : clamp((s - from) / (to - from)); });
    const inHero = ti === 0 && t.q <= 0 && !still || still && s < H * .6; A.set(wx(layout.hp.x), wy(layout.hp.y), 0);
    if (toss) { toss.t += dt / toss.dur; const l = clamp(toss.t); Bv.copy(A); saka.fly(Bv.clone().add(new THREE.Vector3(-.5, -.9, 0)), Bv, toss.q, l, 3.0 * sk, 2, .3); if (l < .1) saka.q.copy(Q.copy(toss.from).slerp(saka.q, l * 10)); live = true; if (l >= 1) { heroQ.copy(toss.q); const f = toss.done; toss = null; f && f(); } }
    else if (inHero) saka.rest(A.x, A.y, heroQ);
    // on phones it rolls in from the side, clear of the text
    else { Bv.set(wx(t.x), wy(t.y), 0); const from = ti ? layout.wide ? new THREE.Vector3(Bv.x - 1.2, wy(t.top - H * .5), 0) : new THREE.Vector3(Bv.x + (ti % 2 ? 1 : -1) * W * U * 1.3, Bv.y - H * U * .22, 0) : A; if (still) saka.rest(Bv.x, Bv.y, pose(t.side, t.yaw, Q)); else { saka.fly(from, Bv, pose(t.side, t.yaw, Q), t.q, (ti ? 3.2 : 2.6) * sk, 2, .22); if (!ti && t.q < .12) saka.q.copy(heroQ).slerp(new THREE.Quaternion().copy(saka.q), t.q / .12); } }
    { const g = ground.u, i = Math.max(0, layout.panels.findIndex(p => -saka.p.y / U >= p.top && -saka.p.y / U < p.end)); mirror.uFa.value.copy(g.uCa.value[i]); mirror.uFb.value.copy(g.uCb.value[i]); mirror.uFc.value.copy(g.uCc.value[i]); mirror.uFo.value.set(g.uP.value[i].x, g.uP.value[i].w); }
    sakaM.visible = !ti || t.q > 0; sakaM.position.copy(saka.p); sakaM.quaternion.copy(saka.q); sakaM.scale.setScalar(sk); let nb = 0; const blob = (p, w) => { const h = clamp(1 - (p.z / w) * .55); M.compose(A.set(p.x + p.z * .06, p.y - p.z * .06, .004 + nb * .00005), Q.identity(), S.setScalar(Math.max(.001, w * 2.5 * h))); blobs.setMatrixAt(nb++, M); };
    if (sakaM.visible) blob(saka.p, sk); let ni = 0;
    bones.forEach(b => { if (Math.abs(b.py - s - H / 2) > H * (1.1 + k * 1.2)) return; b.fn(b); if (b.hop) { b.hop = Math.max(0, b.hop - dt * 2.4); const u = 1 - b.hop; b.p.z += Math.sin(u * Math.PI) * b.s * 1.6; Q.setFromAxisAngle(S.set(.4, 1, 0).normalize(), (1 - Math.cos(u * Math.PI)) * Math.PI); b.q.premultiply(Q); live = true; } M.compose(b.p, b.q, S.setScalar(b.s)); small_.setColorAt(ni, b.color); small_.setMatrixAt(ni++, M); blob(b.p, b.s); });
    small_.count = ni; small_.instanceColor.needsUpdate = small_.instanceMatrix.needsUpdate = blobs.instanceMatrix.needsUpdate = true; blobs.count = nb;
    const on = (o, m) => o && Math.abs(o.py - (s + H / 2)) < H * m; if (extras.match) { const v = on(extras.match, 1.3); extras.match.group.visible = v; if (v && (extras.match.moving || need)) live = extras.match.update(dt) || live; }
    if (extras.mol) { const v = on(extras.mol, 1.3); extras.mol.group.visible = v; if (v) live = extras.mol.update(dt, on(extras.mol, .8) && !still) || live; } if (extras.headset) extras.headset.visible = on(extras.headset, 2.2);
    if (cord) { const f = still ? 1 : clamp((s + H * .62 - cord.y0) / (cord.y1 - cord.y0)); cord.geometry.setDrawRange(0, Math.floor(cord.total * f / 48) * 48); cord.visible = f > 0; }
    r.render(scene, cam); if (need > 0) need--;
    if (live || need) { if (dt > .030 && ++slow > 40 && dpr > 1) { dpr = Math.max(1, dpr - .35); slow = 0; r.setPixelRatio(dpr); r.setSize(W, H + PAD * 2, false); } kick(); }
    const near = (...ids) => ids.some(id => { const el = document.getElementById(id); if (!el) return false; const b = el.getBoundingClientRect(); return b.top < H * 2.2 && b.bottom > -H; }); if (extras.match === undefined && near('games', 'matchStage')) toy('match'); if (extras.headset === undefined && near('ads', 'vr')) toy('headset'); if (extras.mol === undefined && near('vr', 'molStage')) toy('mol');
  }
  function kick() { if (!raf && !dead && !document.hidden) raf = requestAnimationFrame(frame); }

  measure(); const ro = new ResizeObserver(() => { clearTimeout(ro.t); ro.t = setTimeout(() => { measure(); kick(); }, 60); }); ro.observe(document.getElementById('main'));
  addEventListener('scroll', kick, { passive: true }); addEventListener('resize', () => { need = 3; kick(); }); document.addEventListener('visibilitychange', kick);
  addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; ptr.tx = e.clientX / W; ptr.ty = e.clientY / H; if (k > .02) kick(); }, { passive: true });
  const ray = new THREE.Raycaster(), pl = new THREE.Plane(new THREE.Vector3(0, 0, 1), -.12), hit = new THREE.Vector3(), nd = new THREE.Vector2();
  const at = e => { const full = H + PAD * 2; nd.set(e.clientX / W * 2 - 1, 1 - (e.clientY + PAD) / full * 2); ray.setFromCamera(nd, cam); ray.ray.intersectPlane(pl, hit); return hit; };
  const stage = (id, down, move, up) => { const el = document.getElementById(id); if (!el) return; el.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; const h = at(e); if (down(h) !== false) { el.setPointerCapture(e.pointerId); e.preventDefault(); } kick(); }); el.addEventListener('pointermove', e => { if (el.hasPointerCapture?.(e.pointerId)) { move(at(e)); kick(); } }); for (const n of ['pointerup', 'pointercancel']) el.addEventListener(n, () => { up(); kick(); }); };
  stage('matchStage', h => { const m = extras.match; if (!m) return false; m.kb = false; m.down(m.pick(h.x, h.y)); }, h => extras.match.move(extras.match.pick(h.x, h.y)), () => extras.match?.up());
  stage('molStage', h => extras.mol ? extras.mol.down(h.x, h.y) : false, h => extras.mol.move(h.x, h.y), () => extras.mol?.up());
  document.getElementById('matchStage')?.addEventListener('keydown', e => { if (extras.match?.key(e.key)) { e.preventDefault(); kick(); } });
  document.querySelectorAll('.rows button, .work h3').forEach(el => el.addEventListener('pointerenter', () => { const a = el.querySelector('[data-asyk]'); if (!a || still) return; const b = box(a), o = bones.find(q => Math.abs(q.py - b.y) < 6 && Math.abs(q.p.x - wx(b.x)) < .1); if (o && !o.hop) { o.hop = 1; kick(); } }));
  try { await r.compileAsync(scene, cam); } catch { /* compile on first frame instead */ }
  need = 6; kick(); if (!small && !navigator.connection?.saveData) setTimeout(async () => { for (const n of ['match', 'headset', 'mol']) await toy(n); }, 2500);
  return {
    toss(done) { if (toss || still) return null; const i = SIDES.indexOf(heroSide), side = SIDES[(i + 1 + Math.floor(Math.random() * 3)) % 4]; heroSide = side; heroYaw = .3 + Math.random() * .7; toss = { t: 0, dur: 1.5, from: saka.q.clone(), q: pose(side, heroYaw), done: () => done(side) }; kick(); return side; },
    addAtom() { extras.mol?.add(); kick(); }, refresh() { measure(); kick(); }, get tilt() { return k; }, stop() { dead = true; }, info: () => ({ dpr, calls: r.info.render.calls, tris: r.info.render.triangles, k }),
  };
}

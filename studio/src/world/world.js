import * as THREE from 'three';
import { makeGround, MAXS, MAXR } from './ground.js';
import { PACKED, NG, NS, pebble, shaped } from './pieces.js';
import { Match } from './match.js';
import { Molecule } from './molecule.js';

const U = .01, FOV = 24, N = NG + NS, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ss = x => { x = clamp(x); return x * x * (3 - 2 * x); }, rnd = s => { const x = Math.sin(s * 127.1) * 43758.5453; return x - Math.floor(x); };
const ORDER = ['site', 'game', 'ad', 'vr'];
// How each piece behaves on its way between two figures: when it starts, where it swings, what it spins around
const WAY = Array.from({ length: N }, (_, i) => ({ d: rnd(i + 1) * .42, a: new THREE.Vector3(rnd(i + 3) - .5, rnd(i + 5) - .5, rnd(i + 7) * .9 + .1).normalize(), ax: new THREE.Vector3(rnd(i + 11) - .5, rnd(i + 13) - .5, rnd(i + 17) - .5).normalize(), turn: rnd(i + 19) > .5 ? 1 : -1, ph: rnd(i + 23) * 6.28 }));

export async function createWorld({ canvas, mat, still, onLost, hooks }) {
  const small = Math.min(innerWidth, innerHeight) < 600, r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = 1.02; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.transmissionResolutionScale = small ? .5 : .75;
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); onLost(); });
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(FOV, 1, 1, 80), ground = makeGround(), u = ground.u; scene.add(ground.mesh);
  // softboxes for reflections, in the colours of the page
  { const es = new THREE.Scene(), box = (w, h, x, y, z, c, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); es.add(m); };
    es.background = new THREE.Color('#8f9bb4'); box(9, 4, -5, 7, 7, '#ffffff', 7); box(2.4, 12, 10, 1, 5, '#dfe6ff', 4.5); box(12, 1.2, 1, 11, 1, '#ffffff', 6); box(3, 9, -11, -1, 2, '#8df0ea', 2.6); box(9, 4, 5, -9, 4, '#a99cff', 2.4); box(6, 3, -4, -8, 6, '#ffc9f2', 1.8); box(30, 30, 0, 0, -10, '#e9edf6', .9);
    const pm = new THREE.PMREMGenerator(r); scene.environment = pm.fromScene(es, .02).texture; pm.dispose(); }
  const sun = new THREE.DirectionalLight('#ffffff', 1.9); sun.castShadow = true; sun.shadow.mapSize.setScalar(small ? 1024 : 2048); sun.shadow.radius = 4; sun.shadow.bias = -.0004; sun.shadow.normalBias = .02; scene.add(sun, sun.target); scene.add(new THREE.HemisphereLight('#ffffff', '#b9b4e6', .9));

  /* ---------- the figure ---------- */
  const fig = still ? null : (() => {
    const mk = (n, m) => { const geo = pebble(small ? 5 : 8, small ? 4 : 7), aH = new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3), aR = new THREE.InstancedBufferAttribute(new Float32Array(n * 2), 2); aH.setUsage(THREE.DynamicDrawUsage); aR.setUsage(THREE.DynamicDrawUsage); geo.setAttribute('aH', aH); geo.setAttribute('aR', aR); const o = new THREE.InstancedMesh(geo, shaped(m), n); o.frustumCulled = false; o.instanceMatrix.setUsage(THREE.DynamicDrawUsage); o.setColorAt(0, new THREE.Color()); scene.add(o); return { o, aH, aR }; };
    const glass = new THREE.MeshPhysicalMaterial({ roughness: .1, metalness: 0, transmission: 1, thickness: 1.1, ior: 1.34, dispersion: small ? 0 : 3.5, iridescence: .75, iridescenceIOR: 1.32, iridescenceThicknessMinimum: 180, iridescenceThicknessMaximum: 420, clearcoat: 1, clearcoatRoughness: .04, envMapIntensity: 1.05, specularIntensity: 1 });
    const solid = new THREE.MeshPhysicalMaterial({ roughness: .34, clearcoat: .7, clearcoatRoughness: .18, envMapIntensity: .8 });
    // soft tinted shadow of every glass piece on the page behind it
    const sg = new THREE.InstancedBufferGeometry().copy(new THREE.PlaneGeometry(2, 2)), sH = new THREE.InstancedBufferAttribute(new Float32Array(NG * 3), 3); sg.setAttribute('aS', sH);
    const sm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, toneMapped: false, uniforms: { uA: { value: .2 }, uC: { value: new THREE.Color('#3a3f7c') } }, vertexShader: 'attribute vec3 aS; varying vec2 vP; varying vec3 vS; void main(){ vS=aS; vP=position.xy*(aS.xy+aS.z*2.); gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(vP,0.,1.); }', fragmentShader: 'varying vec2 vP; varying vec3 vS; uniform float uA; uniform vec3 uC; void main(){ float r=min(vS.x,vS.y)*.6; vec2 q=abs(vP)-vS.xy+r; float d=length(max(q,0.))+min(max(q.x,q.y),0.)-r; float a=smoothstep(vS.z*1.9,-vS.z*1.3,d); gl_FragColor=vec4(uC,a*a*uA); \n#include <colorspace_fragment>\n}' });
    const shade = new THREE.InstancedMesh(sg, sm, NG); shade.frustumCulled = false; shade.renderOrder = -5; scene.add(shade);
    return { g: mk(NG, glass), s: mk(NS, solid), shade, sH, sm, glass, push: new Float32Array(N) };
  })();

  const tl = new THREE.TextureLoader();
  let W, H, PAD, DIST, L = null, extras = {}, dead = false, need = 4, live = false, dpr = Math.min(devicePixelRatio || 1, small ? 2 : 1.75), slow = 0, lastIn = 0, time = 0, intro = still ? 1 : 0;
  const ptr = { x: .5, y: .5, tx: .5, ty: .5, on: 0 }, rips = Array.from({ length: MAXR }, () => ({ x: 0, y: 0, t: 9 })); let ripI = 0;
  const hero = { from: 'site', to: 'site', t: 1, queue: null, auto: 0 };
  const wx = px => (px - W / 2) * U, wy = py => -py * U, box = el => { const b = el.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + scrollY + b.height / 2, w: b.width, h: b.height, left: b.left, top: b.top + scrollY }; };
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), QG = new THREE.Quaternion(), E = new THREE.Euler(), A = new THREE.Vector3(), P = new THREE.Vector3(), S1 = new THREE.Vector3(1, 1, 1), C = new THREE.Color(), CG = new THREE.Vector3(), HB = new THREE.Vector3();

  function measure() {
    W = document.documentElement.clientWidth; H = mat.clientHeight || innerHeight; PAD = still ? 0 : Math.round(H * .10); const full = H + PAD * 2; DIST = full * U / 2 / Math.tan(FOV * Math.PI / 360);
    canvas.style.width = W + 'px'; canvas.style.height = full + 'px'; canvas.style.top = -PAD + 'px'; r.setPixelRatio(dpr); r.setSize(W, full, false); cam.aspect = W / full; cam.updateProjectionMatrix(); u.uSize.value.set(W, full); u.uPad.value = PAD;
    const slabs = [...document.querySelectorAll('.slab')].map(el => { const b = el.getBoundingClientRect(), y = b.top + scrollY; return [b.left, y, b.right, y + b.height]; }); u.uRad.value = W > 820 ? 40 : 28;
    const spots = [...document.querySelectorAll('[data-form]')].filter(el => el.offsetWidth).map((el, i) => { const b = box(el); return { shape: el.dataset.form, b, x: wx(b.x), y: wy(b.y), s: Math.min(b.w / 6.5, b.h / 5.5) * U, dark: !!el.closest('.slab') }; });
    L = { slabs, spots }; placeToys(); need = 4;
  }
  function placeToys() { for (const [k, id] of [['match', 'matchStage'], ['mol', 'molStage']]) { const el = document.getElementById(id), t = extras[k]; if (!t || !el) continue; const b = box(el); k === 'match' ? t.place(wx(b.x), wy(b.y), Math.min(b.w, b.h) * U) : t.place(wx(b.x), wy(b.y), b.w * U, b.h * U); t.py = b.y; } }
  // Refraction draws the scene twice, and the inner pass (linear, no tone mapping) needs its own shader programs.
  // Building both in the background avoids a freeze when an object first scrolls into view.
  const inner = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType });
  const compile = (o, into) => { const a = r.compileAsync(o, cam, into), tm = r.toneMapping; r.setRenderTarget(inner); r.toneMapping = THREE.NoToneMapping; const b = r.compileAsync(o, cam, into); r.toneMapping = tm; r.setRenderTarget(null); return Promise.all([a, b]); };
  const warm = async o => { o.traverse(q => { if (q.material?.map) r.initTexture(q.material.map); }); try { await compile(o, scene); } catch { /* compiled on first draw */ } scene.add(o); };
  // section toys load only when their section is near
  async function toy(name) {
    if (extras[name] !== undefined) return; extras[name] = null;
    if (name === 'match') { const t = await tl.loadAsync('/build/tex/tiles.webp'); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; extras.match = new Match(t, hooks.score); await warm(extras.match.group); }
    if (name === 'mol') { await document.fonts.load('800 92px Manrope'); extras.mol = new Molecule(hooks.atoms); await warm(extras.mol.group); }
    placeToys(); hooks.ready(name); need = 4; kick();
  }

  // One frame of the figure: every piece somewhere between figure `a` (at spot `pa`) and figure `b` (at spot `pb`), q = 0..1
  function drawFigure(a, pa, b, pb, q, spread, dt) {
    const fa = PACKED[a], fb = PACKED[b], e = ss(q), s = THREE.MathUtils.lerp(pa.s, pb.s, e), fl = Math.sin(time * .9) * .05;
    CG.set(THREE.MathUtils.lerp(pa.x, pb.x, e), THREE.MathUtils.lerp(pa.y, pb.y, e) + fl * s, .6 * s);
    const yaw = THREE.MathUtils.lerp(fa.yaw, fb.yaw, e) + (ptr.x - .5) * .5 + Math.sin(time * .45) * .05, pit = THREE.MathUtils.lerp(fa.pitch, fb.pitch, e) + (ptr.y - .5) * .32; QG.setFromEuler(E.set(pit, yaw, 0));
    const px = wx(ptr.x * W), py = wy(ptr.y * H + scrollY);
    for (let i = 0; i < N; i++) {
      const w = WAY[i], A1 = fa.all[i], B1 = fb.all[i], l = clamp((q * 1.42 - w.d) / 1), k = l * l * (3 - 2 * l), arc = Math.sin(k * Math.PI);
      P.copy(A1.p).lerp(B1.p, k); if (spread && k < 1) P.addScaledVector(w.a, (1 - k) * spread); P.addScaledVector(w.a, arc * 1.5);
      Q.copy(A1.q).slerp(B1.q, k); if (arc > 0) Q.premultiply(Q2.setFromAxisAngle(w.ax, w.turn * (k * Math.PI * 2 + (spread ? 1 - k : 0)))); 
      P.z += Math.sin(time * 1.1 + w.ph) * .035; HB.copy(A1.h).lerp(B1.h, k); const R = THREE.MathUtils.lerp(A1.r.x, B1.r.x, k), be = THREE.MathUtils.lerp(A1.r.y, B1.r.y, k); C.copy(A1.c).lerp(B1.c, k);
      P.multiplyScalar(s).applyQuaternion(QG).add(CG);
      // pieces lean away from the pointer like something afloat
      const dx = P.x - px, dy = P.y - py, d2 = (dx * dx + dy * dy) / (s * s), want = ptr.on * Math.exp(-d2 / 1.1); fig.push[i] += (want - fig.push[i]) * Math.min(1, dt * 7); const pu = fig.push[i]; if (pu > .002) { const n = Math.sqrt(d2) + .25; P.x += dx / n * pu * .22; P.y += dy / n * pu * .22; P.z += pu * .5 * s; }
      Q.premultiply(QG); M.compose(P, Q, S1); const gl = i < NG, t = gl ? fig.g : fig.s, j = gl ? i : i - NG;
      t.o.setMatrixAt(j, M); t.o.setColorAt(j, C); t.aH.setXYZ(j, HB.x * s, HB.y * s, HB.z * s); t.aR.setXY(j, Math.max(1e-5, R * s), Math.max(1e-5, be * s));
      if (gl) { const lift = (P.z + 1.4 * s), cx = Math.abs(A.set(1, 0, 0).applyQuaternion(Q).x) || .6, cyy = Math.abs(A.set(0, 1, 0).applyQuaternion(Q).y) || .6; M.compose(A.set(P.x + lift * .10, P.y - lift * .30 - .1 * s, 0), Q2.setFromAxisAngle(new THREE.Vector3(0, 0, 1), Math.atan2(2 * (Q.w * Q.z + Q.x * Q.y), 1 - 2 * (Q.y * Q.y + Q.z * Q.z))), S1); fig.shade.setMatrixAt(j, M); fig.sH.setXYZ(j, Math.max(.0001, HB.x * s * cx), Math.max(.0001, HB.y * s * cyy), HB.x > .01 ? (.14 + .12 * lift / s) * s : .0001); }
    }
    for (const t of [fig.g, fig.s]) { t.o.instanceMatrix.needsUpdate = t.o.instanceColor.needsUpdate = t.aH.needsUpdate = t.aR.needsUpdate = true; } fig.shade.instanceMatrix.needsUpdate = fig.sH.needsUpdate = true;
  }

  let last = 0, raf = 0, lastS = -1;
  function frame(now) {
    raf = 0; if (dead || !L) return; const dt = Math.min(.05, (now - last) / 1000 || .016), s = scrollY; last = now; live = false; if (s !== lastS) { need = Math.max(need, 2); lastS = s; lastIn = now; }
    ptr.x += (ptr.tx - ptr.x) * .08; ptr.y += (ptr.ty - ptr.y) * .08; if (Math.abs(ptr.tx - ptr.x) + Math.abs(ptr.ty - ptr.y) > .002 && !still) live = true;
    mat.style.transform = `translate3d(0,${s}px,0)`; const cy = wy(s + H / 2); cam.position.set(0, cy, DIST); cam.lookAt(0, cy, 0); cam.updateMatrixWorld();
    u.uY.value = s; u.uPtr.value.set(ptr.x, ptr.y); let n = 0; for (const b of L.slabs) if (b[3] > s - PAD - 60 && b[1] < s + H + PAD + 60 && n < MAXS) u.uSlab.value[n++].set(b[0], b[1] - s, b[2], b[3] - s); while (n < MAXS) u.uSlab.value[n++].set(0, 0, 0, 0);
    rips.forEach((p, i) => { p.t += dt; const a = clamp(1 - p.t / 1.7); if (a > 0) live = true; u.uRip.value[i].set(p.x, p.y, p.t, a * a); });
    sun.position.set(-4.5, cy + 7, 11); sun.target.position.set(0, cy, 0); const ex = Math.max(W, 700) * U * .56 + 2, ey = H * U * .62 + 2; Object.assign(sun.shadow.camera, { left: -ex, right: ex, top: ey, bottom: -ey, near: 1, far: 30 }); sun.shadow.camera.updateProjectionMatrix();
    if (fig) {
      const sp = L.spots; let i = 0, q = 1; for (let j = 1; j < sp.length; j++) { const v = clamp((s + H * .96 - sp[j].b.top) / (Math.min(sp[j].b.h, H * .8) * .55 + H * .22)); if (v > 0) { i = j; q = v; } }
      const c = sp[i], fly = i === 1 && c.b.top - sp[0].b.top < H * 1.9, seen = c.b.top < s + H + PAD && c.b.top + c.b.h > s - PAD || fly && q < 1; for (const o of [fig.g.o, fig.s.o, fig.shade]) o.visible = seen;
      if (seen) {
        if (intro < 1 && i === 0) { intro = Math.min(1, intro + dt / 1.9); live = true; }
        if (hero.t < 1) { hero.t = Math.min(1, hero.t + dt / 1.5); live = true; if (hero.t === 1) { hero.from = hero.to; if (hero.queue) { const k = hero.queue; hero.queue = null; go(k); } } }
        if (i === 0) { if (intro < 1) drawFigure('talk', c, 'site', c, 1 - (1 - intro) ** 2, 4.5, dt); else drawFigure(hero.from, c, hero.to, c, hero.t, 0, dt); if (hero.auto && hero.t === 1 && !document.hidden && s < H * .3) { hero.auto -= dt; live = true; if (hero.auto <= 0) { const k = ORDER[(ORDER.indexOf(hero.to) + 1) % 4]; go(k); hooks.shape(k); hero.auto = k === 'site' ? 0 : 3.4; } } }
        // the hero figure flies straight into the first section; further on it gathers from loose pieces
        else if (fly) drawFigure(hero.to, sp[0], c.shape, c, q, 0, dt); else drawFigure(sp[i - 1].shape, c, c.shape, c, q, 2.6, dt);
        u.uObj.value.set(CG.x / U + W / 2, -CG.y / U - s, Math.min(c.b.w, 620) * .74, 1); fig.sm.uniforms.uA.value = c.dark ? .34 : .17; fig.sm.uniforms.uC.value.set(c.dark ? '#050a14' : '#3a3f7c');
        for (let k = 0; k < N; k++) if (fig.push[k] > .004 && fig.push[k] < .97) { live = true; break; }
        if (now - lastIn < 14000) { time += dt; live = true; }
      } else u.uObj.value.w = 0;
    }
    const on = (o, m) => o && Math.abs(o.py - (s + H / 2)) < H * m;
    if (extras.match) { const v = on(extras.match, 1.1); extras.match.group.visible = v; if (v && (extras.match.moving || need)) live = extras.match.update(dt) || live; }
    if (extras.mol) { const v = on(extras.mol, 1.1); extras.mol.group.visible = v; if (v) live = extras.mol.update(dt, on(extras.mol, .8) && !still) || live; }
    r.render(scene, cam); if (need > 0) need--;
    // weak GPU: first drop the resolution, then swap refraction for plain tinted glass
    if (live && dt > .030 && ++slow > 40) { slow = 0; if (dpr > 1) dpr = Math.max(1, dpr - .35); else if (fig && fig.glass.transmission) { Object.assign(fig.glass, { transmission: 0, transparent: true, opacity: .42, depthWrite: false }); fig.glass.needsUpdate = true; } r.setPixelRatio(dpr); r.setSize(W, H + PAD * 2, false); }
    if (live || need) kick();
    const near = id => { const el = document.getElementById(id); if (!el) return false; const b = el.getBoundingClientRect(); return b.top < H * 2.2 && b.bottom > -H; }; if (extras.match === undefined && near('matchStage')) toy('match'); if (extras.mol === undefined && near('molStage')) toy('mol');
  }
  function kick() { if (!raf && !dead && !document.hidden) raf = requestAnimationFrame(frame); }
  function go(k) { if (hero.t < 1) { hero.queue = k === hero.to ? null : k; return; } if (k === hero.to) return; hero.from = hero.to; hero.to = k; hero.t = 0; lastIn = performance.now(); kick(); }

  measure(); const ro = new ResizeObserver(() => { clearTimeout(ro.t); ro.t = setTimeout(() => { measure(); kick(); }, 60); }); ro.observe(document.getElementById('main'));
  addEventListener('scroll', kick, { passive: true }); addEventListener('resize', () => { need = 3; kick(); }); document.addEventListener('visibilitychange', kick);
  addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; ptr.tx = e.clientX / W; ptr.ty = e.clientY / H; ptr.on = 1; lastIn = performance.now(); if (fig?.g.o.visible) kick(); }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { ptr.on = 0; });
  if (!still) addEventListener('pointerdown', e => { rips[ripI] = { x: e.clientX, y: e.clientY + scrollY, t: 0 }; ripI = (ripI + 1) % MAXR; lastIn = performance.now(); kick(); }, { passive: true });
  const ray = new THREE.Raycaster(), pl = new THREE.Plane(new THREE.Vector3(0, 0, 1), -.12), hit = new THREE.Vector3(), nd = new THREE.Vector2();
  const at = e => { const full = H + PAD * 2; nd.set(e.clientX / W * 2 - 1, 1 - (e.clientY + PAD) / full * 2); ray.setFromCamera(nd, cam); ray.ray.intersectPlane(pl, hit); return hit; };
  const stage = (id, down, move, up) => { const el = document.getElementById(id); if (!el) return; el.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; const h = at(e); if (down(h) !== false) { el.setPointerCapture(e.pointerId); e.preventDefault(); } kick(); }); el.addEventListener('pointermove', e => { if (el.hasPointerCapture?.(e.pointerId)) { move(at(e)); kick(); } }); for (const n of ['pointerup', 'pointercancel']) el.addEventListener(n, () => { up(); kick(); }); };
  stage('matchStage', h => { const m = extras.match; if (!m) return false; m.kb = false; m.down(m.pick(h.x, h.y)); }, h => extras.match.move(extras.match.pick(h.x, h.y)), () => extras.match?.up());
  stage('molStage', h => extras.mol ? extras.mol.down(h.x, h.y) : false, h => extras.mol.move(h.x, h.y), () => extras.mol?.up());
  document.getElementById('matchStage')?.addEventListener('keydown', e => { if (extras.match?.key(e.key)) { e.preventDefault(); kick(); } });
  if (fig) drawFigure('talk', L.spots[0], 'site', L.spots[0], 0, 4.5, .016);
  try { await compile(scene); } catch { /* compile on first frame instead */ }
  need = 6; lastIn = performance.now(); if (fig) hero.auto = 4.2; kick(); if (!small && !navigator.connection?.saveData) setTimeout(async () => { for (const n of ['match', 'mol']) await toy(n); }, 2500);
  return {
    shape(k) { hero.auto = 0; if (!fig) return null; const next = ORDER.includes(k) ? k : ORDER[(ORDER.indexOf(hero.queue || hero.to) + 1) % 4]; go(next); return next; },
    addAtom() { extras.mol?.add(); kick(); }, stop() { dead = true; }, info: () => ({ dpr, calls: r.info.render.calls, tris: r.info.render.triangles, glass: fig?.glass.transmission }),
  };
}

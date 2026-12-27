import * as THREE from 'three';
import poses from './poses.json';
const V = new THREE.Vector3(), Z = new THREE.Vector3(0, 0, 1), DOWN = new THREE.Vector3(0, 0, -1), qa = new THREE.Quaternion(), qb = new THREE.Quaternion();
export const SIDES = ['alshy', 'tayke', 'buk', 'shik'];
export const pose = (side, yaw, out = new THREE.Quaternion()) => out.setFromUnitVectors(V.fromArray(poses[side].down).normalize(), DOWN).premultiply(qa.setFromAxisAngle(Z, yaw));

function patch(m, tex, body, floor, mirror) {
  m.onBeforeCompile = s => {
    s.uniforms.tMask = { value: tex.asyk_m }; s.uniforms.uFloor = floor; if (mirror) Object.assign(s.uniforms, mirror, { tOrnN: { value: tex.orn_n }, tOrnM: { value: tex.orn_m } });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWpos;').replace('#include <project_vertex>', '#include <project_vertex>\nvec4 wq=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nwq=instanceMatrix*wq;\n#endif\nvWpos=(modelMatrix*wq).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D tMask; uniform vec3 uFloor; vec3 mk; varying vec3 vWpos;' + (mirror ? 'uniform sampler2D tOrnN,tOrnM; uniform vec3 uFa,uFb,uFc; uniform vec2 uFo;' : ''))
      .replace('#include <color_fragment>', '#include <color_fragment>\nmk=texture2D(tMask,vNormalMapUv).rgb;' + body)
      .replace('#include <aomap_fragment>', 'float ao=smoothstep(.15,.95,mk.r); reflectedLight.indirectDiffuse*=ao; reflectedLight.indirectSpecular*=mix(.45,1.,ao);')
      .replace('#include <opaque_fragment>', `vec3 Rw=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix); vec3 Nw=inverseTransformDirection(normal,viewMatrix);
  float dn=smoothstep(.12,-.75,Rw.z), dd=smoothstep(.5,-1.,Nw.z); vec3 fl=uFloor;
  ${mirror ? `float hz=max(vWpos.z,0.), tt=hz/max(-Rw.z,.14); vec2 uvF=(vWpos.xy+Rw.xy*tt-vec2(0.,uFo.x))/uFo.y+vec2(.5,0.); float lod=2.6+min(tt,4.)*.7; // the felt pattern seen in the gold
  fl=mix(uFa,uFb,smoothstep(.35,.65,texture2D(tOrnN,uvF,lod).b)); fl=mix(fl,uFc,texture2D(tOrnM,uvF,lod).r*.9)*mix(.30,1.15,smoothstep(0.,.8,tt));` : ''}
  outgoingLight+=diffuseColor.rgb*mix(dd*.45,dn*1.15,metalnessFactor)*mix(fl,vec3(dot(fl,vec3(.42,.5,.3)))+.05,metalnessFactor*.5)*ao;
  #include <opaque_fragment>`);
  };
  return m;
}
export function materials(tex, floor, mirror) {
  const ns = v => new THREE.Vector2(v, v);
  const gold = patch(new THREE.MeshPhysicalMaterial({ color: '#f2a93a', metalness: 1, roughness: .24, normalMap: tex.asyk_n, normalScale: ns(.5), envMapIntensity: 1.3 }), tex,
    'diffuseColor.rgb*=mix(vec3(.62,.36,.16),vec3(1.),smoothstep(.2,.8,mk.r)); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.82,.50),mk.g*.6); diffuseColor.rgb*=1.-mk.b*.12;', floor, mirror);
  gold.roughnessMap = null;
  const g0 = gold.onBeforeCompile; gold.onBeforeCompile = s => { g0(s); s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal=normalize(mix(normal,nonPerturbedNormal,smoothstep(.02,.3,mk.b)));').replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor+.16*(1.-mk.g)*(1.-mk.r)+mk.b*.08-mk.g*.10,.08,1.);'); };
  const dyed = patch(new THREE.MeshPhysicalMaterial({ roughness: .5, normalMap: tex.asyk_n, normalScale: ns(.9), clearcoat: .45, clearcoatRoughness: .32, envMapIntensity: .8 }), tex,
    'diffuseColor.rgb*=mix(.45,1.,smoothstep(.2,.95,mk.r)); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.80,.62,.40),mk.g*.62); diffuseColor.rgb*=1.-mk.b*.6;', floor);
  return { gold, dyed };
}

// A thrown bone: bounces with fading height, spin that dies exactly on the wanted side, never sinks into the felt.
const ARC = [0, .40, .66, .83, .94, 1], HGT = [1, .36, .12, .035, .008];
const ax = new THREE.Vector3(), d = new THREE.Vector3();
export class Bone {
  constructor(support, scale) { this.v = support; this.s = scale; this.p = new THREE.Vector3(); this.q = new THREE.Quaternion(); }
  lift(q) { let m = 0; const { x, y, z, w } = q, a = 2 * (x * z - w * y), b = 2 * (y * z + w * x), c = 1 - 2 * (x * x + y * y); for (const v of this.v) { const h = a * v.x + b * v.y + c * v.z; if (h < m) m = h; } return -m * this.s; }
  rest(x, y, q) { this.q.copy(q); this.p.set(x, y, this.lift(q)); return this; }
  fly(A, B, qT, t, H, turns, skew = .25) {
    t = Math.min(1, Math.max(0, t)); d.subVectors(B, A); d.z = 0; const e = 1 - Math.pow(1 - t, 2.1);
    ax.set(-d.y, d.x, 0); if (ax.lengthSq() < 1e-5) ax.set(1, .3, 0); ax.normalize(); ax.z = skew; ax.normalize();
    const r = Math.pow(1 - t, 1.75); this.q.copy(qT).premultiply(qb.setFromAxisAngle(ax, -turns * Math.PI * 2 * r));
    let i = 0; while (i < 4 && t > ARC[i + 1]) i++; const u = (t - ARC[i]) / (ARC[i + 1] - ARC[i]);
    this.p.lerpVectors(A, B, e); this.p.z = this.lift(this.q) + 4 * HGT[i] * H * u * (1 - u); return this;
  }
}

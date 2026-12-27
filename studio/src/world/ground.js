// The whole page is one syrmak: a felt mat sewn from dyed panels. One plane, one draw call.
import * as THREE from 'three';
export const MAXP = 16;
export function makeGround(tex) {
  const u = {
    tFelt: { value: tex.felt }, tOrnN: { value: tex.orn_n }, tOrnM: { value: tex.orn_m }, uN: { value: 0 }, uBox: { value: [new THREE.Vector4(-9, -9, 0, 0), new THREE.Vector4(-9, -9, 0, 0)] }, uK: { value: 0 }, uView: { value: new THREE.Vector4(1, 1, 0, 0) },
    uP: { value: Array.from({ length: MAXP }, () => new THREE.Vector4()) }, uQ: { value: Array.from({ length: MAXP }, () => new THREE.Vector4()) },
    uCa: { value: Array.from({ length: MAXP }, () => new THREE.Color()) }, uCb: { value: Array.from({ length: MAXP }, () => new THREE.Color()) }, uCc: { value: Array.from({ length: MAXP }, () => new THREE.Color()) },
  };
  const m = new THREE.MeshStandardMaterial({ roughness: 1, metalness: 0, envMapIntensity: .35 });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;').replace('#include <project_vertex>', '#include <project_vertex>\nvWp=(modelMatrix*vec4(transformed,1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vWp; uniform sampler2D tFelt,tOrnN,tOrnM; uniform int uN; uniform vec4 uP[${MAXP}],uQ[${MAXP}]; uniform vec3 uCa[${MAXP}],uCb[${MAXP}],uCc[${MAXP}];
uniform vec4 uBox[2],uView; uniform float uK; vec3 gN; float gAO;`)
      .replace('#include <map_fragment>', `
  vec2 wp=vWp.xy; int k=0; float seam=1e3, sy=0.;
  for(int i=0;i<${MAXP};i++){ if(i>=uN) break; if(wp.y<=uP[i].x&&wp.y>uP[i].y) k=i; if(i>0){float d=wp.y-uP[i].x; if(abs(d)<abs(seam)) seam=d;} }
  vec4 P=uP[k],Q=uQ[k]; vec3 ca=uCa[k],cb=uCb[k],cc=uCc[k];
  vec4 f1=texture2D(tFelt,wp*.36); vec4 f2=texture2D(tFelt,mat2(.8,-.6,.6,.8)*wp*.113+.37);
  vec2 ouv=(wp-vec2(0.,P.x))/P.w+vec2(.5,.0); vec4 on=texture2D(tOrnN,ouv),om=texture2D(tOrnM,ouv);
  float fw=max(fwidth(on.b),.004); float far=smoothstep(.05,.35,fwidth(ouv.x)*24.);
  float ap=smoothstep(.5-fw,.5+fw,on.b); float cord=om.r*(1.-far*.5);
  // Behind the headline the same pattern is sewn tone on tone, so the text stays readable. uBox: centre and half size of a text block on screen
  vec2 sc=(gl_FragCoord.xy-uView.zw)/uView.xy; float calm=0.; for(int i=0;i<2;i++){ vec2 q=max(abs(sc-uBox[i].xy)-uBox[i].zw,0.)*vec2(uView.x/uView.y,1.); calm=max(calm,1.-smoothstep(.0,.30,length(q))); } calm*=step(.9,P.z);
  vec3 base=mix(ca,cb,ap*P.z*(1.-calm*.62)); vec3 quiet=mix(ca,cb,.45)*1.12; base=mix(base,mix(cc,quiet,calm*.94),clamp(cord*Q.x,0.,1.));
  vec2 vg=(sc-vec2(.62,.46))*vec2(1.,.8); base*=mix(1.,mix(1.16,.52,smoothstep(.12,.78,length(vg))),uK)*(1.-calm*.53);
  float tone=(f1.b-.5)*.62+(f2.b-.5)*.50; base*=1.+tone*(1.-cord*.7);
  base=mix(base,vec3(dot(base,vec3(.3,.6,.1)))*1.25+.02,clamp((f1.b-.62)*.9,0.,.16));
  gAO=mix(1.,om.g,Q.y*.62);
  vec2 n=(f1.rg*2.-1.)*.62+(f2.rg*2.-1.)*.26; n*=(1.-cord*.8*step(.05,Q.y)); n+=(on.rg*2.-1.)*Q.y*(.95-.4*far);
  float r=.105, as=abs(seam);                                   // rope that sews two panels together
  float in_=smoothstep(r+.008,r-.008,as);
  float edge=exp(-max(as-r,0.)*9.); gAO*=1.-edge*.5; n.y+=sign(seam)*edge*-.35*(1.-in_);
  if(as<r+.02){ float c=as/r, ph=wp.x*30.+seam*24.; float st=sin(ph); vec2 rn=vec2(-cos(ph)*.55,seam/r*1.1); n=mix(n,rn+(f1.rg*2.-1.)*.35,in_);
    base=mix(base,mix(cc,vec3(.93,.90,.82),.65)*(.62+.38*smoothstep(-1.,.3,st))*(1.+tone)*(1.-calm*.72),in_); gAO=mix(gAO,1.-c*c*.45,in_); }
  gN=normalize(vec3(n,1.)); diffuseColor.rgb*=base;`)
      .replace('#include <normal_fragment_maps>', 'normal=normalize((viewMatrix*vec4(gN,0.)).xyz);')
      .replace('#include <aomap_fragment>', 'reflectedLight.indirectDiffuse*=gAO; reflectedLight.directDiffuse*=mix(1.,gAO,.55); reflectedLight.indirectSpecular*=.3;')
      .replace('#include <opaque_fragment>', `float fz=pow(1.-clamp(dot(normalize(vViewPosition),normalize((viewMatrix*vec4(0.,0.,1.,0.)).xyz)),0.,1.),2.4);
  outgoingLight+=diffuseColor.rgb*fz*.38*(.6+.8*f1.b)*gAO;
  #include <opaque_fragment>`);
  };
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), m); mesh.receiveShadow = true; mesh.scale.set(170, 190, 1); mesh.frustumCulled = false;
  return { mesh, u };
}

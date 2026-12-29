// The page itself: soft pools of light, dark glass slabs behind sections, and a grid of dots that answers every click.
import * as THREE from 'three';
export const MAXS = 4, MAXR = 4;
export function makeGround() {
  const v4 = n => Array.from({ length: n }, () => new THREE.Vector4(0, 0, 0, 0));
  const u = { uSize: { value: new THREE.Vector2() }, uPad: { value: 0 }, uY: { value: 0 }, uT: { value: 0 }, uPtr: { value: new THREE.Vector2(.5, .5) }, uSlab: { value: v4(MAXS) }, uRad: { value: 40 }, uObj: { value: new THREE.Vector4() }, uRip: { value: v4(MAXR) } };
  const mat = new THREE.ShaderMaterial({ uniforms: u, toneMapped: false, depthTest: false, depthWrite: false, fog: false,
    vertexShader: 'varying vec2 vP; uniform vec2 uSize; void main(){ vP=vec2(position.x*.5+.5,.5-position.y*.5)*uSize; gl_Position=vec4(position.xy,1.,1.); }',
    fragmentShader: `varying vec2 vP; uniform vec2 uSize,uPtr; uniform float uPad,uY,uT,uRad; uniform vec4 uSlab[${MAXS}],uObj,uRip[${MAXR}];
float pool(vec2 p,vec2 c,vec2 r){ float d=length((p-c)/r); return smoothstep(1.,0.,d); }
float box(vec2 p,vec4 b,float r){ vec2 c=(b.xy+b.zw)*.5,h=(b.zw-b.xy)*.5,q=abs(p-c)-h+r; return length(max(q,0.))+min(max(q.x,q.y),0.)-r; }
void main(){
  vec2 px=vP-vec2(0.,uPad), S=vec2(uSize.x,uSize.y-2.*uPad), q=px/S; float M=max(S.x,S.y), dr=sin(uY/M*1.7)*.10;
  vec2 m=(uPtr-.5)*.05;
  vec3 c=mix(vec3(.953,.937,.918),vec3(.914,.929,.953),smoothstep(0.,.55,q.y)); c=mix(c,vec3(.925,.910,.953),smoothstep(.55,1.,q.y));
  c=mix(c,vec3(1.,.871,.80),.85*pool(px,(vec2(.12,.08+dr)+m)*S,vec2(.42,.38)*M));
  c=mix(c,vec3(.51,.824,.922),.55*pool(px,(vec2(.88,.14-dr)-m)*S,vec2(.40,.36)*M));
  c=mix(c,vec3(.737,.659,.973),.50*pool(px,(vec2(.72+dr,.78)+m)*S,vec2(.46,.40)*M));
  c=mix(c,vec3(.914,.651,.906),.32*pool(px,(vec2(.10-dr,.88)-m)*S,vec2(.36,.34)*M));
  float dark=0.;
  for(int i=0;i<${MAXS};i++){ vec4 b=uSlab[i]; if(b.w<=b.y) continue; float d=box(px,b,uRad); float sh=box(px-vec2(0.,34.),b+vec4(26.,20.,-26.,0.),uRad); c=mix(c,vec3(.33,.38,.50),.34*smoothstep(60.,-60.,sh)*step(0.,d));
    vec2 sz=b.zw-b.xy,s=px-b.xy; float k=clamp(s.y/max(S.y,1.),0.,99.);
    vec3 n=mix(vec3(.180,.255,.322),vec3(.133,.188,.247),smoothstep(0.,1.,s.x/sz.x*.5+.5*s.y/sz.y));
    n=mix(n,vec3(.408,.867,.843),.17*pool(px,vec2(b.x+sz.x*.10,b.y+S.y*.18),vec2(.62*S.x,.75*S.y)));
    n=mix(n,vec3(.443,.392,.961),.30*pool(px,vec2(b.x+sz.x*.94,S.y*.42),vec2(.60*S.x,.80*S.y)));
    n=mix(n,vec3(.408,.867,.843),.12*pool(px,vec2(b.x+sz.x*.04,S.y*.86),vec2(.50*S.x,.62*S.y)));
    n=mix(n,vec3(.914,.651,.906),.13*pool(px,vec2(b.x+sz.x*.6,b.w+S.y*.08),vec2(.6*S.x,.6*S.y)));
    n=mix(n,vec3(.55,.62,1.),.10*pool(px,uPtr*S,vec2(420.)));
    n+=.16*smoothstep(1.6,.2,abs(d+.8))*smoothstep(b.y+90.,b.y,px.y);
    float a=smoothstep(.7,-.7,d); c=mix(c,n,a); dark=max(dark,a); }
  vec2 pg=px+vec2(0.,uY), id=floor(pg/27.), ce=(id+.5)*27.; float w=0.; for(int i=0;i<${MAXR};i++){ vec4 r=uRip[i]; if(r.w<=0.) continue; float d=length(ce-r.xy)-r.z*760.; w+=exp(-d*d/3600.)*r.w; }
  w=min(w,1.); float near=pool(ce-vec2(0.,uY),uObj.xy,vec2(uObj.z))*uObj.w, rr=.95+near*.5+w*2.3, dt=smoothstep(rr+.7,rr-.5,length(pg-ce));
  vec3 dc=mix(mix(vec3(.30,.34,.56),vec3(.75,.84,1.),dark),mix(vec3(.416,.361,.941),vec3(.31,.85,.82),smoothstep(.2,1.,w)),smoothstep(.05,.5,w));
  c=mix(c,dc,dt*clamp(near*.42+w*.8,0.,.85));
  c+=(fract(sin(dot(vP,vec2(12.9898,78.233)))*43758.5453)-.5)/255.;
  gl_FragColor=vec4(mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(.04045,c)),1.);
  #include <colorspace_fragment>
}` });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat); mesh.frustumCulled = false; mesh.renderOrder = -10; return { mesh, u };
}

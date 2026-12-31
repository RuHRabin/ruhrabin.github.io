// WebGL scene: you fly from Earth orbit, past the Moon, to a black hole as you scroll.
// the Earth, Moon and Milky Way are real maps (public/sky, loaded by maps.js); the light, air, stars, asteroid and black hole are computed here.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { root, SC, state } from './lib.js';
import { Sfx } from './sfx.js';
import { loadMaps } from './maps.js';

const V = THREE.Vector3, TAU = Math.PI * 2;
const R = (a, b) => a + Math.random() * (b - a);
const frame = () => new Promise((r) => requestAnimationFrame(() => r()));
const rest = () => (window.scheduler?.yield ? scheduler.yield() : new Promise((r) => setTimeout(r, 0))); // lets a tap or a frame in between two pieces of work
const DEG = Math.PI / 180;
const eq = (raH, decD) => { const a = raH * 15 * DEG, d = decD * DEG; return new V(Math.cos(d) * Math.cos(a), Math.sin(d), -Math.cos(d) * Math.sin(a)); }; // real sky coordinates (right ascension in hours, declination in degrees)
const SUN = new V(0.77, 0.1, -0.63).normalize(); // low sun on the right for an orbital sunrise; the camera pans toward it while you scroll
const HOLE = new V(-60, 12, -170);
let sunGlow, constLines, renderer, scene, camera, composer, bloom, gem, earth, hole, sky, disks = [], halo, stars, streaks, meteor, cvs;
let ready = false, failed = false, running = false, last = 0, cp = 0, introT = 2, slow = 0, quality = 2, px = 0, py = 0, tx = 0, ty = 0, tMet = 6, travel = 0;
const U = { cam: { value: new V() }, hole: { value: HOLE }, time: { value: 0 }, sun: { value: SUN }, tint: { value: new THREE.Color('#4cb8ff') }, warp: { value: 0 }, px: { value: 1 } };

const NOISE = `
float hash(vec3 p){p=fract(p*0.3183099+.1);p*=17.0;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float noise(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.0-2.0*f);
 return mix(mix(mix(hash(i),hash(i+vec3(1.,0.,0.)),f.x),mix(hash(i+vec3(0.,1.,0.)),hash(i+vec3(1.,1.,0.)),f.x),f.y),
            mix(mix(hash(i+vec3(0.,0.,1.)),hash(i+vec3(1.,0.,1.)),f.x),mix(hash(i+vec3(0.,1.,1.)),hash(i+vec3(1.,1.,1.)),f.x),f.y),f.z);}
float fbm(vec3 p){float a=.5,t=0.;for(int i=0;i<5;i++){t+=a*noise(p);p=p*2.03+vec3(17.,9.,3.);a*=.5;}return t;}`;
// light from far behind the black hole bends around it: a direction b radians from the hole is seen at another angle. E is the Einstein radius.
const LENS = `
uniform vec3 hole,cam;
vec3 bend(vec3 d,bool toSky){vec3 h=hole-cam;float D=length(h);h/=D;float c=clamp(dot(d,h),-1.,1.);if(c<.2)return d;float E2=2.3/D,a=acos(c);
 float b=toSky?a-E2/max(a,.002):.5*(a+sqrt(a*a+4.*E2));b=mix(b,a,smoothstep(.75,1.35,a));vec3 e=d-h*c;float l=length(e);return l<1e-5?d:h*cos(b)+e/l*sin(b);}`;
const DITHER = `float dith(){return (fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5);}`; // breaks up banding in dark gradients
const BODY_V = `varying vec2 vU; varying vec3 vN,vE,vPos;
void main(){vU=uv;mat3 m=mat3(modelMatrix);vN=normalize(m*normal);vE=m*cross(vec3(0.,1.,0.),normal);vec4 w=modelMatrix*vec4(position,1.);vPos=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;

const fresh = []; // maps still to be sent to the graphics card, one per frame so none of them is felt
function tex(m, { color = true, wrap = true } = {}) {
  const t = new THREE.Texture(m.img); t.flipY = !m.flipped; if (color) t.colorSpace = THREE.SRGBColorSpace; if (wrap) t.wrapS = THREE.RepeatWrapping;
  t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); t.needsUpdate = true; fresh.push(t); return t;
}
function earthMat(maps) {
  return new THREE.ShaderMaterial({ uniforms: { sun: U.sun, time: U.time, tint: U.tint, day: { value: tex(maps['earth-day']) }, night: { value: tex(maps['earth-night']) }, cloud: { value: tex(maps['earth-clouds'], { color: false }) } }, vertexShader: BODY_V, fragmentShader: `
  uniform vec3 sun,tint; uniform float time; uniform sampler2D day,night,cloud; varying vec2 vU; varying vec3 vN,vE,vPos;
  void main(){
    vec3 N=normalize(vN),E=normalize(vE),B=cross(N,E),V=normalize(cameraPosition-vPos);
    float mu=max(dot(N,V),0.),d=dot(N,sun),dl=max(d,0.),k=1./max(.12,length(vE)); vec2 toUv=vec2(k*.159,.318);
    vec2 drift=vec2(time*.00012,0.),cu=vU+drift+vec2(dot(V,E),dot(V,B))*toUv*.005/max(mu,.25);  // clouds float a little above the ground
    float cl=texture2D(cloud,cu).r; cl=smoothstep(.12,.95,cl);
    float sh=smoothstep(.15,.95,texture2D(cloud,vU+drift+vec2(dot(sun,E),dot(sun,B))*toUv*.012).r); // and throw their shadow away from the Sun
    vec3 g=texture2D(day,vU).rgb; float sea=smoothstep(.0,.035,g.b-g.r)*(1.-smoothstep(.12,.3,g.r));
    vec3 warm=mix(vec3(1.,.42,.16),vec3(1.),smoothstep(.0,.28,d));             // sunlight that crossed more air is redder
    float lit=smoothstep(-.1,.12,d); vec3 H=normalize(sun+V);
    vec3 ground=g*1.25*(1.-.55*sh)*dl*warm+vec3(1.,.86,.66)*warm*pow(max(dot(N,H),0.),70.)*sea*.7*smoothstep(-.02,.1,d);
    vec3 c=mix(ground,vec3(.95)*(dl*.95+.05*lit)*warm,cl*.92);
    vec3 li=texture2D(night,vU).rgb; float city=smoothstep(.06,.95,li.r); float dark=smoothstep(.06,-.1,d);
    c+=(vec3(1.,.63,.28)*city*1.7+li*vec3(.14,.17,.3)*.7)*dark*(1.-cl*.72)+vec3(.012,.016,.028)*cl*dark*.5;            // city lights, seen dimly through cloud
    float air=pow(1.-mu,3.2); vec3 sky=mix(vec3(1.,.38,.12),mix(tint,vec3(.32,.58,1.),.6),smoothstep(-.06,.22,d));
    c=mix(c,sky*(.8*smoothstep(-.12,.4,d)),air*.7*smoothstep(-.16,.14,d));
    gl_FragColor=vec4(c,1.);
  }` });
}
// the glowing edge of the air. each pixel finds how low its line of sight passes over the ground; air thins out exponentially with height
function atmoMat(R0, R1) {
  return new THREE.ShaderMaterial({ uniforms: { sun: U.sun, tint: U.tint, uR: { value: new THREE.Vector2(R0, R1) } }, side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `varying vec3 vP,vC; void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vC=modelMatrix[3].xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader: `uniform vec3 sun,tint; uniform vec2 uR; varying vec3 vP,vC; ${DITHER}
    void main(){vec3 o=cameraPosition-vC,d=normalize(vP-cameraPosition);vec3 p=o-d*dot(o,d);float r=length(p),h=clamp((r-uR.x)/(uR.y-uR.x),0.,1.),s=dot(p/r,sun);
      float low=exp(-h*9.),high=exp(-h*4.2)*.32,end=1.-smoothstep(.7,1.,h);
      vec3 blue=mix(vec3(.2,.48,1.),tint,.35),c=mix(vec3(1.,.36,.1),blue,smoothstep(-.02,.3,s+h*.35))*low*1.5+blue*high;
      c*=end*smoothstep(-.3,.22,s)*(.4+1.1*smoothstep(-.1,.6,s)); c+=vec3(.05,.12,.06)*exp(-pow((h-.42)*9.,2.))*.16;  // a trace of green airglow on the night side
      gl_FragColor=vec4(max(c+dith()*.004,0.),1.);}` });
}
// the Milky Way in galactic coordinates, so it lies where it really does among the constellations, bent around the black hole
function skyMat(map) {
  const n = eq(12.857, 27.13), u = eq(17.761, -28.94); u.addScaledVector(n, -u.dot(n)).normalize(); const v = new V().crossVectors(n, u);
  return new THREE.ShaderMaterial({ uniforms: { map: { value: map }, hole: U.hole, cam: U.cam, gal: { value: new THREE.Matrix3().set(u.x, u.y, u.z, v.x, v.y, v.z, n.x, n.y, n.z) } }, side: THREE.BackSide, depthWrite: false, depthTest: false,
    vertexShader: `varying vec3 vD; void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `uniform sampler2D map; uniform mat3 gal; varying vec3 vD; ${LENS} ${DITHER}
    void main(){vec3 g=gal*bend(normalize(vD),true);vec2 q=vec2(.5-atan(g.y,g.x)*.1591549,.5+asin(clamp(g.z,-1.,1.))*.3183099);
      vec3 c=textureLod(map,q,0.).rgb;gl_FragColor=vec4(max(c*1.15+vec3(.0008,.001,.0024)+dith()*.0025,0.),1.);}` });
}
// a light with a soft falloff and no visible edge: a small hot core plus a wide faint glow
function glowMat(core, coreR, wide, wideR) {
  return new THREE.ShaderMaterial({ uniforms: { uA: { value: new THREE.Color(...core) }, uB: { value: new THREE.Color(...wide) }, uK: { value: new THREE.Vector2(coreR, wideR) } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `varying vec2 vQ; void main(){vQ=position.xy*2.;vec4 c=modelViewMatrix*vec4(0.,0.,0.,1.);c.xy+=position.xy*vec2(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz));gl_Position=projectionMatrix*c;}`,
    fragmentShader: `uniform vec3 uA,uB; uniform vec2 uK; varying vec2 vQ; ${DITHER}
    void main(){float r=length(vQ),e=1.-smoothstep(.35,1.,r);vec3 c=uA*smoothstep(uK.x*1.15,uK.x*.8,r)+uB*(1./(1.+pow(r/uK.y,2.))-.02)*e*e;gl_FragColor=vec4(max(c+dith()*.003*e,0.),1.);}` });
}
function moonMat(maps) {
  return new THREE.ShaderMaterial({ uniforms: { sun: U.sun, map: { value: tex(maps.moon) } }, vertexShader: BODY_V, fragmentShader: `
    uniform vec3 sun; uniform sampler2D map; varying vec2 vU; varying vec3 vN,vE,vPos;
    float l(vec2 u){return texture2D(map,u).g;}
    void main(){
      vec3 N=normalize(vN),V=normalize(cameraPosition-vPos),T=normalize(vE),B=cross(N,T); vec2 e=vec2(1./768.,1./384.);
      vec3 W=normalize(N-1.1*((l(vU+vec2(e.x,0.))-l(vU-vec2(e.x,0.)))*T+(l(vU+vec2(0.,e.y))-l(vU-vec2(0.,e.y)))*B));  // the map's own relief, enough to roughen the edge of the shadow
      float m0=max(dot(W,sun),0.),m=max(dot(N,V),.1),sh=mix(m0,m0/(m0+m)*1.4,.6)*smoothstep(-.02,.06,dot(N,sun));      // the Moon scatters light back evenly, so its disc looks flat, not like a ball
      vec3 a=texture2D(map,vU).rgb; vec3 ed=normalize(vec3(-34.,-27.5,34.));
      gl_FragColor=vec4(min(a*vec3(1.03,1.,.95)*1.9*sh,vec3(1.2))+a*vec3(.6,.75,1.)*.11*max(dot(N,ed),0.),1.);}` });
}
function diskMat(inner, outer, fade) {
  return new THREE.ShaderMaterial({ uniforms: { time: U.time, uIn: { value: inner }, uOut: { value: outer }, uFade: { value: fade } }, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
    vertexShader: `varying vec2 vP; void main(){vP=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: NOISE + `uniform float time,uIn,uOut,uFade; varying vec2 vP;
    void main(){float r=length(vP),a=atan(vP.y,vP.x),t=time*.35*(8./pow(r,1.5));
      float n=fbm(vec3(cos(a+t)*r*.42,sin(a+t)*r*.42,r*.7));
      float ring=smoothstep(uIn,uIn+.9,r)*(1.-smoothstep(uOut*.7,uOut,r));
      float dop=pow(.62+.5*sin(a+1.1),2.)*1.25+.12;
      vec3 hot=mix(vec3(1.,.93,.78),vec3(1.,.32,.08),smoothstep(uIn,uOut*.85,r));
      float v=(n*1.7+.25)*dop*ring*uFade; gl_FragColor=vec4(hot*v*1.5,v);}` });
}
// ---- Asteroid: a lumpy, stretched rock with overlapping craters, built once on the CPU.
// one cheap standard-material draw call, no textures. the displaced mesh and vertex colors carry all the detail.
const hs = (x, y, z) => { const h = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return h - Math.floor(h); };
const vn = (x, y, z) => { const ix = Math.floor(x), iy = Math.floor(y), iz = Math.floor(z), fx = x - ix, fy = y - iy, fz = z - iz, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy), w = fz * fz * (3 - 2 * fz), L = (a, b, t) => a + (b - a) * t;
  return L(L(L(hs(ix, iy, iz), hs(ix + 1, iy, iz), u), L(hs(ix, iy + 1, iz), hs(ix + 1, iy + 1, iz), u), v), L(L(hs(ix, iy, iz + 1), hs(ix + 1, iy, iz + 1), u), L(hs(ix, iy + 1, iz + 1), hs(ix + 1, iy + 1, iz + 1), u), v), w); };
const fb = (x, y, z, o) => { let a = 0.5, t = 0; for (let i = 0; i < o; i++) { t += a * vn(x, y, z); x = x * 2.03 + 17; y = y * 2.03 + 9; z = z * 2.03 + 3; a *= 0.5; } return t; };
function makeRock() {
  let g = new THREE.IcosahedronGeometry(1, 28); g.deleteAttribute('normal'); g.deleteAttribute('uv'); g = mergeVertices(g, 1e-4);
  let sd = 5; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647, C = [];
  for (let i = 0; i < 52; i++) { const z = rnd() * 2 - 1, a = rnd() * TAU, s = Math.sqrt(1 - z * z); C.push([s * Math.cos(a), z, s * Math.sin(a), i < 5 ? 0.3 + rnd() * 0.14 : 0.05 + Math.pow(rnd(), 2) * 0.2]); }
  for (const c of C) c.push(Math.cos(c[3] * 1.35)); // most craters are nowhere near a given point; this skips them without an acos
  const P = g.attributes.position, col = new Float32Array(P.count * 3), v = new V();
  for (let i = 0; i < P.count; i++) {
    v.fromBufferAttribute(P, i).normalize();
    let r = 1 + (fb(v.x * 1.3 + 4, v.y * 1.3, v.z * 1.3, 4) - 0.5) * 0.5, cav = 0;
    for (const c of C) { const dt = v.x * c[0] + v.y * c[1] + v.z * c[2]; if (dt < c[4]) continue; const q = Math.acos(Math.min(1, dt)) / c[3]; if (q < 1.35) { r += c[3] * (0.38 * (q < 1 ? -(1 - q * q) * (1 - 0.3 * q * q) : 0) + 0.14 * Math.exp(-Math.pow((q - 1.05) * 3.4, 2))); if (q < 1) cav += 1 - q * q; } }
    r += (fb(v.x * 9, v.y * 9, v.z * 9, 3) - 0.5) * 0.08 + (fb(v.x * 26, v.y * 26, v.z * 26, 2) - 0.5) * 0.04 + (vn(v.x * 62, v.y * 62, v.z * 62) - 0.5) * 0.014;
    P.setXYZ(i, v.x * r, v.y * r * 0.76, v.z * r * 0.88);
    const k = Math.max(0.05, (0.8 + 0.5 * fb(v.x * 5 + 9, v.y * 5, v.z * 5, 3) + (fb(v.x * 40, v.y * 40, v.z * 40, 1) - 0.5) * 0.4) * (1 - 0.35 * Math.min(1, cav)));
    col[i * 3] = 0.42 * k; col[i * 3 + 1] = 0.38 * k; col[i * 3 + 2] = 0.33 * k;
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.computeVertexNormals(); return g;
}
function makeStars() {
  const N = 9000, pos = new Float32Array(N * 3), size = new Float32Array(N), col = new Float32Array(N * 3), ph = new Float32Array(N);
  const T = [[0.66, 0.78, 1], [0.82, 0.88, 1], [1, 1, 1], [1, 0.96, 0.84], [1, 0.82, 0.62], [1, 0.7, 0.58]];
  const gn = eq(12.857, 27.13), gu = eq(17.761, -28.94); gu.addScaledVector(gn, -gu.dot(gn)).normalize(); const gv = new V().crossVectors(gn, gu);
  for (let i = 0; i < N; i++) {
    const r = R(500, 850), band = i < N * 0.55; let q; // over half of them crowd towards the plane of the Milky Way
    if (band) { const l = R(0, TAU), b = (R(-1, 1) + R(-1, 1) + R(-1, 1)) * 0.16; q = gu.clone().multiplyScalar(Math.cos(l)).addScaledVector(gv, Math.sin(l)).multiplyScalar(Math.cos(b)).addScaledVector(gn, Math.sin(b)); }
    else { const a = R(0, TAU), z = R(-1, 1), k = Math.sqrt(1 - z * z); q = new V(k * Math.cos(a), z, k * Math.sin(a)); }
    pos.set([q.x * r, q.y * r, q.z * r], i * 3);
    size[i] = 1.25 + Math.min(3.4, 0.2 * Math.pow(1 - Math.random(), -0.62)); ph[i] = Math.random(); col.set(T[(Math.random() * 6) | 0], i * 3); // many faint, few bright
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('aSize', new THREE.BufferAttribute(size, 1)); g.setAttribute('aColor', new THREE.BufferAttribute(col, 3)); g.setAttribute('aPh', new THREE.BufferAttribute(ph, 1));
  const m = new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `attribute float aSize; attribute vec3 aColor; attribute float aPh; uniform float time,px; varying vec3 vC; varying float vA; ${LENS}
    void main(){vec3 w=(modelMatrix*vec4(position,1.)).xyz-cam;float L=length(w);w=bend(w/L,false)*L;gl_Position=projectionMatrix*viewMatrix*vec4(cam+w,1.);gl_PointSize=max(aSize*px*1.35,2.3);float tw=.9+.1*sin(time*(.8+aPh*2.)+aPh*40.);vC=aColor;vA=tw*clamp((aSize-1.)*.9,.3,1.);}`,
    fragmentShader: `varying vec3 vC; varying float vA; void main(){float d=length(gl_PointCoord-.5);float a=pow(smoothstep(.5,.0,d),2.2)*vA;gl_FragColor=vec4(vC*a*1.2,1.);}` });
  const grp = new THREE.Group(); grp.add(new THREE.Points(g, m));
  // brightest real stars at their real positions (RA hours, Dec degrees, magnitude, color index)
  const BS = { Sirius: [6.752, -16.716, -1.46, 1], Canopus: [6.399, -52.696, -0.74, 3], Arcturus: [14.261, 19.182, -0.05, 4], 'Alpha Cen': [14.66, -60.834, -0.27, 3], Vega: [18.616, 38.784, 0.03, 1], Capella: [5.278, 45.998, 0.08, 3], Rigel: [5.242, -8.202, 0.13, 0], Procyon: [7.655, 5.225, 0.34, 3], Betelgeuse: [5.919, 7.407, 0.5, 5], Altair: [19.846, 8.868, 0.76, 2], Aldebaran: [4.599, 16.509, 0.85, 4], Antares: [16.49, -26.432, 1.06, 5], Spica: [13.42, -11.161, 0.97, 0], Pollux: [7.755, 28.026, 1.14, 4], Fomalhaut: [22.961, -29.622, 1.16, 2], Deneb: [20.69, 45.28, 1.25, 2], Regulus: [10.14, 11.967, 1.35, 0], Polaris: [2.53, 89.264, 1.98, 3], Bellatrix: [5.419, 6.35, 1.64, 0], Alnilam: [5.604, -1.202, 1.7, 0], Alnitak: [5.679, -1.943, 1.77, 0], Mintaka: [5.533, -0.299, 2.23, 0], Saiph: [5.796, -9.67, 2.07, 0], Dubhe: [11.062, 61.751, 1.79, 4], Merak: [11.031, 56.382, 2.37, 2], Phecda: [11.897, 53.695, 2.44, 2], Megrez: [12.257, 57.033, 3.31, 2], Alioth: [12.9, 55.96, 1.77, 2], Mizar: [13.399, 54.925, 2.04, 2], Alkaid: [13.792, 49.313, 1.86, 0], Schedar: [0.675, 56.537, 2.24, 4], Caph: [0.153, 59.15, 2.27, 3], 'Gamma Cas': [0.945, 60.717, 2.47, 0], Ruchbah: [1.43, 60.235, 2.68, 2], Segin: [1.907, 63.67, 3.38, 0], Acrux: [12.443, -63.099, 0.77, 0], Mimosa: [12.795, -59.689, 1.25, 0], Gacrux: [12.519, -57.113, 1.64, 5], 'Delta Cru': [12.252, -58.749, 2.8, 0] };
  const names = Object.keys(BS), bp = new Float32Array(names.length * 3), bs = new Float32Array(names.length), bc = new Float32Array(names.length * 3), bph = new Float32Array(names.length), P = {};
  names.forEach((nm, i) => { const [ra, dec, mag, ci] = BS[nm], v = eq(ra, dec).multiplyScalar(700); P[nm] = v; bp.set([v.x, v.y, v.z], i * 3); bs[i] = Math.max(3.4, Math.min(9.5, 4.2 + (2.2 - mag) * 1.25)); bc.set(T[ci], i * 3); bph[i] = Math.random(); });
  const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.BufferAttribute(bp, 3)); bg.setAttribute('aSize', new THREE.BufferAttribute(bs, 1)); bg.setAttribute('aColor', new THREE.BufferAttribute(bc, 3)); bg.setAttribute('aPh', new THREE.BufferAttribute(bph, 1));
  grp.add(new THREE.Points(bg, m));
  const E = [['Betelgeuse', 'Bellatrix'], ['Bellatrix', 'Mintaka'], ['Mintaka', 'Alnilam'], ['Alnilam', 'Alnitak'], ['Alnitak', 'Betelgeuse'], ['Alnitak', 'Saiph'], ['Mintaka', 'Rigel'], ['Rigel', 'Saiph'], ['Dubhe', 'Merak'], ['Merak', 'Phecda'], ['Phecda', 'Megrez'], ['Megrez', 'Dubhe'], ['Megrez', 'Alioth'], ['Alioth', 'Mizar'], ['Mizar', 'Alkaid'], ['Caph', 'Schedar'], ['Schedar', 'Gamma Cas'], ['Gamma Cas', 'Ruchbah'], ['Ruchbah', 'Segin'], ['Acrux', 'Gacrux'], ['Mimosa', 'Delta Cru']];
  constLines = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(E.flatMap(([a, b]) => [P[a], P[b]])), new THREE.LineBasicMaterial({ color: 0x78aaff, transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false }));
  constLines.visible = false; grp.add(constLines); return grp;
}
function makeStreaks() {
  const N = 1400, p = new Float32Array(N * 6), e = new Float32Array(N * 2);
  for (let i = 0; i < N; i++) { const a = R(0, TAU), r = 1.5 + Math.pow(Math.random(), 0.7) * 38, z = R(-220, 0), o = i * 6; p.set([Math.cos(a) * r, Math.sin(a) * r, z, Math.cos(a) * r, Math.sin(a) * r, z], o); e[i * 2] = 0; e[i * 2 + 1] = 1; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('aEnd', new THREE.BufferAttribute(e, 1));
  const m = new THREE.ShaderMaterial({ uniforms: { len: { value: 0 }, trav: { value: 0 }, amt: { value: 0 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `attribute float aEnd; uniform float len,trav; varying float vE; void main(){vec3 p=position;p.z=mod(p.z+trav,220.)-220.;p.z-=aEnd*len;vE=1.-aEnd*.85;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
    fragmentShader: `uniform float amt; varying float vE; void main(){gl_FragColor=vec4(vec3(.62,.8,1.)*vE*amt,vE*amt);}` });
  const l = new THREE.LineSegments(g, m); l.frustumCulled = false; l.visible = false; return l;
}

export async function init(onP, coming) {
  try {
    cvs = document.createElement('canvas'); cvs.id = 'gl'; cvs.setAttribute('aria-hidden', 'true'); document.body.prepend(cvs);
    renderer = new THREE.WebGLRenderer({ canvas: cvs, antialias: false, powerPreference: 'high-performance', alpha: false });
    renderer.debug.onShaderError = () => { failed = true; }; window.__const = () => toggleConstellations();
    renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.92; renderer.setClearColor(0x01020a, 1);
    scene = new THREE.Scene(); camera = new THREE.PerspectiveCamera(55, innerWidth / innerHeight, 0.1, 2200);
    const maps = await (coming || loadMaps()); onP(0.6);
    sky = new THREE.Mesh(new THREE.SphereGeometry(1000, 48, 32), skyMat(tex(maps['milky-way']))); sky.renderOrder = -1; scene.add(sky);
    await rest(); stars = makeStars(); scene.add(stars);
    earth = new THREE.Group(); earth.position.set(0, -21.5, -10);
    const planet = new THREE.Mesh(new THREE.SphereGeometry(20, 160, 96), earthMat(maps)), atmo = new THREE.Mesh(new THREE.SphereGeometry(21.2, 128, 80), atmoMat(20, 21.2)), tilt = new THREE.Group();
    { // turn the globe so the page opens just before sunrise over the Bay of Bengal, with north up the screen
      const la = 25 * DEG, lo = 87 * DEG, up = new V(0, 0.965, 0.262), east = new V(1, 0, 0), M = (a, b, c) => new THREE.Matrix4().makeBasis(a, b, c);
      const p = new V(Math.cos(la) * Math.cos(lo), Math.sin(la), -Math.cos(la) * Math.sin(lo)), e = new V(-Math.sin(lo), 0, -Math.cos(lo));
      tilt.quaternion.setFromRotationMatrix(M(east, new V().crossVectors(up, east), up).multiply(M(e, new V().crossVectors(p, e), p).transpose())); }
    tilt.add(planet); earth.add(tilt, atmo); earth.userData.planet = planet; scene.add(earth); await rest();
    sunGlow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), glowMat([60, 54, 44], 0.016, [2.2, 1.75, 1.2], 0.03)); sunGlow.position.copy(SUN).multiplyScalar(850); sunGlow.scale.set(760, 760, 1); sunGlow.frustumCulled = false; scene.add(sunGlow);
    await rest(); const moon = new THREE.Mesh(new THREE.SphereGeometry(3, 96, 64), moonMat(maps)); moon.position.set(34, 6, -44); moon.rotation.y = -2.16; /* the near side faces us */ scene.add(moon);
    await rest(); gem = new THREE.Mesh(makeRock(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0 })); gem.rotation.set(0.5, 0.4, 0.2);
    scene.add(gem); const dl = new THREE.DirectionalLight(0xfff1dc, 2.6); dl.position.copy(SUN).multiplyScalar(30); const ef = new THREE.DirectionalLight(0x5b8ee0, 0.5), fl = new THREE.DirectionalLight(0xfff0dc, 1.1); ef.position.set(-6, -14, 9); fl.position.set(-7, 8, 9); scene.add(dl, ef, fl, new THREE.AmbientLight(0x8890a0, 0.16)); // sun as the main light, blue earthshine from below
    await rest(); hole = new THREE.Group(); hole.position.copy(HOLE);
    hole.add(new THREE.Mesh(new THREE.SphereGeometry(3, 64, 48), new THREE.MeshBasicMaterial({ color: 0x000000 })));
    const disk = new THREE.Mesh(new THREE.RingGeometry(3.6, 16, 160, 1), diskMat(3.6, 16, 1)); disk.rotation.x = -Math.PI / 2 + 0.22; hole.add(disk);
    const lens = new THREE.Mesh(new THREE.RingGeometry(3.05, 7.4, 128, 1), diskMat(3.05, 7.4, 0.9)); lens.userData.billboard = true; hole.add(lens);
    const pr = new THREE.Mesh(new THREE.RingGeometry(3.08, 3.32, 128, 1), new THREE.MeshBasicMaterial({ color: 0xffe9c8, side: THREE.DoubleSide, transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending, depthWrite: false })); pr.userData.billboard = true; hole.add(pr);
    halo = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), glowMat([0, 0, 0], 0.001, [0.2, 0.085, 0.03], 0.13)); halo.scale.set(70, 70, 1); halo.frustumCulled = false; hole.add(halo);
    disks = [disk, lens, pr]; scene.add(hole);
    streaks = makeStreaks(); camera.add(streaks); scene.add(camera);
    meteor = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new V(0, 0, 0), new V(-9, 3.6, 0)]).setAttribute('color', new THREE.Float32BufferAttribute([1, 1, 1, 0, 0, 0], 3)), new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0, blending: THREE.AdditiveBlending })); meteor.visible = false; camera.add(meteor);
    composer = new EffectComposer(renderer); composer.addPass(new RenderPass(scene, camera));
    bloom = new UnrealBloomPass(new THREE.Vector2(512, 512), 0.6, 0.65, 0.82); composer.addPass(bloom); composer.addPass(new OutputPass());
    resize(); addEventListener('resize', resize);
    addEventListener('pointermove', (e) => { tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; }, { passive: true });
    new MutationObserver(skinTint).observe(root, { attributes: true, attributeFilter: ['data-skin'] }); skinTint();
    document.addEventListener('visibilitychange', () => { if (!document.hidden && ready) loop(performance.now()); });
    onP(1); return true;
  } catch (e) { failed = true; throw e; }
}
function skinTint() { const mac = root.dataset.skin === 'mac'; U.tint.value.set(mac ? '#ffb067' : '#4cb8ff'); }
function resize() {
  if (!renderer) return; const dpr = Math.min(devicePixelRatio || 1, quality > 1 ? 1.5 : 1.1), w = innerWidth, h = innerHeight;
  renderer.setPixelRatio(dpr); renderer.setSize(w, h, false); composer.setPixelRatio(dpr); composer.setSize(w, h); bloom.setSize(w * dpr / 2, h * dpr / 2);
  camera.aspect = w / h; camera.updateProjectionMatrix(); lastFov = camera.fov; U.px.value = dpr * Math.max(0.8, h / 900);
  bloom.enabled = quality > 1 && !matchMedia('(pointer:coarse)').matches;
}
export async function warmup() {
  for (const t of fresh.splice(0)) { renderer.initTexture(t); await rest(); }
  try { await renderer.compileAsync(scene, camera); } catch (e) { renderer.compile(scene, camera); }
  camera.position.copy(HOLE).add(new V(8, 3, 22)); camera.lookAt(HOLE);
  composer.render(); await frame();
  const gl = renderer.getContext(); if (gl.isContextLost()) failed = true;
  ready = !failed; if (ready) { cvs.classList.add('on'); const old = document.getElementById('space'); if (old) old.style.display = 'none'; running = true; last = 0; requestAnimationFrame(loop); }
}
export const ok = () => ready && !failed;
export function toggleConstellations() { if (!constLines) return false; constLines.visible = !constLines.visible; const m = constLines.material; m.opacity = constLines.visible ? 0.75 : 0; return constLines.visible; }
export function jump() { if (/[?&]nojump/.test(location.search)) { introT = 1; return; } introT = 0; state.warp = Math.max(state.warp, 1); }

const posC = new THREE.CatmullRomCurve3([[0, 0.3, 7], [1.5, 3, 2], [9, 8, -14], [24, 9, -34], [14, 12, -88], [-18, 12, -118], [-30, 13.5, -130], [-37, 13.5, -140]].map((a) => new V(...a)));
const lookC = new THREE.CatmullRomCurve3([[0, -2.4, -30], [6, 1, -22], [30, 7, -42], [-6, 12, -100], [-66, 12, -160], [-84, 11, -170], [-84, 11, -170], [-84, 11, -170]].map((a) => new V(...a)));
const INTRO_OFF = new V(10, 3, 26);
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const A = new V(), B = new V(), FROM = new V(), A0 = new V(), B0 = new V();
let lastFov = -1;

function loop(now) {
  if (!ready || document.hidden) { running = false; return; }
  running = true; if (SC.calm && introT >= 1 && now - last < 30) { requestAnimationFrame(loop); return; } // dimmed behind the works: 30 frames a second is plenty
  const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now;
  U.time.value += dt; px += (tx - px) * 0.05; py += (ty - py) * 0.05;
  if (SC.vel > 1.8) state.warp = Math.max(state.warp, Math.min(0.55, (SC.vel - 1.8) * 0.25));
  const w = state.warp; state.warp = Math.max(0, w - dt * 0.5); U.warp.value = w;
  cp += (SC.p - cp) * Math.min(1, dt * 3.2); const t = Math.min(0.999, Math.max(0, cp));
  posC.getPoint(t, A); lookC.getPoint(t, B);
  let fov = 55 + Math.min(10, SC.vel * 3) + w * 38;
  if (introT < 1) { // hyperspace jump from the black hole to Earth orbit
    introT += dt / 3.6; const k = ease(Math.min(1, introT)); FROM.copy(HOLE).add(INTRO_OFF);
    posC.getPoint(0, A0); lookC.getPoint(0, B0); A.lerpVectors(FROM, A0, k); B.lerpVectors(HOLE, B0, Math.min(1, k * 1.6));
    state.warp = Math.max(state.warp, Math.sin(Math.min(1, introT) * Math.PI) * 0.95);
    fov = 55 + Math.sin(Math.min(1, introT) * Math.PI) * 55;
  }
  camera.position.set(A.x + px * 0.7, A.y - py * 0.45, A.z); camera.lookAt(B); camera.rotation.z += px * -0.015; if (Math.abs(fov - lastFov) > 0.01) { lastFov = fov; camera.fov = fov; camera.updateProjectionMatrix(); }
  earth.userData.planet.rotation.y -= dt * 0.0035; U.cam.value.copy(camera.position); sky.position.copy(camera.position); earth.position.y = -21.5 - t * 14;
  // slow tumble, like a real asteroid
  gem.rotation.y += dt * 0.09 + px * 0.006; gem.rotation.x += dt * 0.035 - py * 0.003; const gp = 1 - Math.min(1, t * 5);
  gem.position.set(4.7 + px * 0.5, 2.15 - py * 0.3, -3.2 - (1 - gp) * 30); gem.scale.setScalar((0.35 + gp * 0.65) * 1.2);
  disks.forEach((d) => { if (d.userData.billboard) d.quaternion.copy(camera.quaternion); }); hole.children[1].rotation.z += dt * 0.02;
  const sm = streaks.material.uniforms; streaks.visible = w > 0.03; if (streaks.visible) { sm.len.value = w * 70; sm.amt.value = Math.min(0.6, w * 0.7); travel += dt * (60 + w * 520); sm.trav.value = travel; }
  bloom.strength = 0.55 + w * 0.5 + Math.max(0, (t - 0.55) / 0.45) * 0.25;
  tMet -= dt * (1 + SC.vel); if (tMet < 0 && !meteor.visible) { tMet = R(8, 16); meteor.position.set(R(-22, 8), R(8, 16), -40); meteor.visible = true; meteor.userData.t = 0; Sfx.meteor(); }
  if (meteor.visible) { const m = meteor.userData; m.t += dt; meteor.position.x += 60 * dt; meteor.position.y -= 24 * dt; meteor.material.opacity = Math.max(0, Math.sin(Math.min(1, m.t / 0.7) * Math.PI)); if (m.t > 0.7) meteor.visible = false; }
  composer.render();
  if (quality > 0) { slow = dt > (SC.calm ? 0.05 : 0.026) ? slow + 1 : Math.max(0, slow - 1); if (slow > 45) { quality--; slow = 0; resize(); } }
  requestAnimationFrame(loop);
}

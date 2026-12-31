// the star field that turns into each project. one small WebGL2 canvas and one draw call, no library.
// every section with [data-form] has an empty .slot; the stars form its picture there and fly on when the next section arrives.
import { FORMS, pack, STRIDE } from './forms.js';

const VS = `#version 300 es
precision highp float;
in vec4 a0,a1,a2,b0,b1,b2;
uniform vec4 uRA,uRB; uniform vec2 uTA,uTB,uRes,uM; uniform float uT,uP,uN,uD; uniform vec3 uPtr;
out float vC,vB,vS;
float h(float n){return fract(sin(n*91.345)*47453.5453);}
void put(vec4 a,vec4 b,vec4 c,vec4 R,vec2 T,float id,out vec2 p,out float s,out float br){
  vec3 u=a.xyz+c.xyz*(fract(uT*c.w)-.5); float w=uT*b.z,q=h(id); br=b.y;
  if(b.w>0.)u+=b.w*vec3(sin(uT*.8+q*40.),cos(uT*.6+q*70.),sin(uT*.5+q*90.));
  if(b.w<0.)br*=.12+pow(1.-abs(fract(-b.w-uT*.42)*2.-1.),3.)*1.1;
  u.xz=mat2(cos(w),-sin(w),sin(w),cos(w))*u.xz;
  float tx=T.x+uM.y*.16,ty=uM.x*.2; u.xz=mat2(cos(ty),-sin(ty),sin(ty),cos(ty))*u.xz; u.yz=mat2(cos(tx),sin(tx),-sin(tx),cos(tx))*u.yz;
  float k=1./(1.-u.z*.22); p=R.xy+vec2(u.x,-u.y)*k*R.z; s=a.w*k*clamp(R.z/uD/300.,.72,1.35);
  br*=mix(1.,smoothstep(-.75,.5,u.z),T.y);
}
void main(){
  float id=float(gl_VertexID),q=h(id+3.),r=h(id+9.); vec2 pa,pb; float sa,sb,ba,bb;
  put(a0,a1,a2,uRA,uTA,id,pa,sa,ba); put(b0,b1,b2,uRB,uTB,id,pb,sb,bb);
  float o=q*.3+id/uN*.16,k=clamp((uP-o)/.54,0.,1.); k=k*k*(3.-2.*k); float arc=sin(3.14159*k);
  vec2 D=pb-pa; vec2 p=mix(pa,pb,k)+vec2(-D.y,D.x)*arc*(.18+.22*r)+arc*(vec2(q,r)-.5)*90.*uD;
  vec2 e=p-uPtr.xy; float f=uPtr.z*exp(-dot(e,e)/(uD*uD*14000.)); p+=(e/(length(e)+1.)*34.+vec2(-e.y,e.x)/(length(e)+1.)*22.)*f*uD;
  float s=mix(sa,sb,k); vC=mix(a1.x,b1.x,k); vS=s;
  vB=mix(ba,bb,k)*(.82+.18*sin(uT*(1.+q*2.5)+r*40.))*(1.+arc*.25)+f*.35;
  gl_Position=vec4(p.x/uRes.x*2.-1.,1.-p.y/uRes.y*2.,0.,1.); gl_PointSize=(s*2.3+4.6)*1.55*uD;
}`;
const FS = `#version 300 es
precision highp float;
in float vC,vB,vS; uniform vec3 uA[3],uB[3]; uniform float uP,uD; out vec4 o;
vec3 pick(vec3 a,vec3 b,vec3 c){float k=clamp(vC,0.,2.);return k<1.?mix(a,b,k):mix(b,c,k-1.);}
void main(){
  vec2 q=(gl_PointCoord-.5)*2.; float px=(vS*2.3+4.6)*.775,d=length(q)*px,core=exp(-d*d/(vS*vS*.75+.12)),halo=exp(-d*.95)*.34;
  if(vS>2.)halo+=(exp(-abs(q.x)*px*1.8)*exp(-abs(q.y)*px*.42)+exp(-abs(q.y)*px*1.8)*exp(-abs(q.x)*px*.42))*.45;
  float edge=smoothstep(1.,.7,length(q)),a=clamp((core+halo)*vB,0.,1.)*edge;
  vec3 c=mix(pick(uA[0],uA[1],uA[2]),pick(uB[0],uB[1],uB[2]),uP); c=mix(c,vec3(1.),core*.45*min(1.,vB));
  o=vec4(c*a,a);
}`;
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255), clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export function stage(canvas, { reduce = false, lite = false } = {}) {
  const rooms = [...document.querySelectorAll('[data-form]')].map((el) => ({ el, slot: el.querySelector('.slot'), form: el.dataset.form, colors: JSON.parse(el.dataset.colors), vbo: null, key: '' }));
  const gl = rooms.length && canvas.getContext('webgl2', { alpha: true, antialias: false, premultipliedAlpha: true });
  if (!gl) { canvas.remove(); return false; }
  const N = lite ? 4200 : 9000, cap = 1.5;
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; };
  let bound = ''; const later = gl.getExtension('KHR_parallel_shader_compile'); let P, U, live = false;
  function setup() { live = false; bound = '';
    P = gl.createProgram(); gl.attachShader(P, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(P, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(P); rooms.forEach((r) => { r.vbo = null; r.key = ''; });
    if (!later) return ready();
    const wait = () => { if (gl.isContextLost()) return; if (gl.getProgramParameter(P, later.COMPLETION_STATUS_KHR)) ready(); else setTimeout(wait, 30); }; wait(); // the driver compiles in the background
  }
  function ready() {
    if (!gl.getProgramParameter(P, gl.LINK_STATUS)) { console.warn('star forms are off:', gl.getProgramInfoLog(P)); canvas.remove(); return; }
    gl.useProgram(P); const at = {}; U = (k) => (k in at ? at[k] : (at[k] = gl.getUniformLocation(P, k)));
    gl.bindVertexArray(gl.createVertexArray()); gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.ONE, gl.ONE, gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.uniform1f(U('uN'), N); live = true; kick();
  }
  let W = 0, H = 0, D = 1;
  function size() { D = Math.min(devicePixelRatio || 1, cap); W = Math.round(canvas.clientWidth * D); H = Math.round(canvas.clientHeight * D); canvas.width = W; canvas.height = H; gl.viewport(0, 0, W, H); }
  function rect(r) { const b = r.slot.getBoundingClientRect(), s = Math.max(1, Math.min(b.width, b.height) / 2); return { x: (b.left + b.width / 2) * D, y: (b.top + b.height / 2) * D, s: s * D, X: b.width / 2 / s, Y: b.height / 2 / s, t: b.top, b: b.bottom }; }
  function build(r, q) {
    const key = keyOf(q); if (r.vbo && r.key === key) return; store(r, key, pack(r.form, N, { X: q.X, Y: q.Y }));
  }
  const keyOf = (q) => q.X.toFixed(1) + '|' + q.Y.toFixed(1);
  function store(r, key, data) { r.key = key; bound = ''; r.vbo = r.vbo || gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, r.vbo); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW); }
  function bind(r, pre) { gl.bindBuffer(gl.ARRAY_BUFFER, r.vbo); for (let i = 0; i < 3; i++) { const l = gl.getAttribLocation(P, pre + i); if (l < 0) continue; gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 4, gl.FLOAT, false, STRIDE * 4, i * 16); } }

  let G = -1, t = 40, last = 0, raf = 0, near = false, mx = 0, my = 0; const ptr = { x: 0, y: 0, on: 0, s: 0 };
  // the section the stars belong to: the last one whose top edge has come up past 62% of the screen
  const where = () => { const y = innerHeight * 0.62; let i = 0; for (let k = 1; k < rooms.length; k++) if (rooms[k].el.getBoundingClientRect().top < y) i = k; return i; };
  let atY = -1, odd = false; // phones: full speed while you scroll, half speed while you read
  function frame(now) {
    if (lite && scrollY === atY && (odd = !odd)) { raf = requestAnimationFrame(frame); return; } atY = scrollY;
    raf = 0; const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now; if (!reduce) t += dt;
    const to = where(); if (G < 0) G = to; if (Math.abs(to - G) > 1.3) G = to - Math.sign(to - G); // a long jump goes straight to the last change
    G = reduce ? to : G + clamp(to - G, -dt / 2, dt / 2); // one change takes two seconds, however fast you scroll
    const i = Math.min(rooms.length - 1, Math.floor(G)), p = G - i, A = rooms[i], B = p ? rooms[i + 1] : A, ra = rect(A), rb = B === A ? ra : rect(B);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    const out = (q) => q.b < -80 || q.t > innerHeight + 80;
    if (!(out(ra) && out(rb))) {
      build(A, ra); build(B, rb); const k = i + '>' + (B === A ? i : i + 1); if (k !== bound) { bind(A, 'a'); bind(B, 'b'); bound = k; }
      ptr.s += (ptr.on - ptr.s) * Math.min(1, dt * 5); mx += ((ptr.x / innerWidth) * 2 - 1 - mx) * Math.min(1, dt * 2.5) * ptr.on; my += ((ptr.y / innerHeight) * 2 - 1 - my) * Math.min(1, dt * 2.5) * ptr.on;
      gl.uniform4f(U('uRA'), ra.x, ra.y, ra.s, 0); gl.uniform4f(U('uRB'), rb.x, rb.y, rb.s, 0); gl.uniform2f(U('uTA'), FORMS[A.form][1], FORMS[A.form][2]); gl.uniform2f(U('uTB'), FORMS[B.form][1], FORMS[B.form][2]);
      gl.uniform2f(U('uRes'), W, H); gl.uniform2f(U('uM'), reduce ? 0 : mx, reduce ? 0 : my); gl.uniform1f(U('uT'), t); gl.uniform1f(U('uP'), p); gl.uniform1f(U('uD'), D); gl.uniform3f(U('uPtr'), ptr.x * D, ptr.y * D, reduce ? 0 : ptr.s);
      gl.uniform3fv(U('uA[0]'), A.colors.flatMap(rgb)); gl.uniform3fv(U('uB[0]'), B.colors.flatMap(rgb)); gl.drawArrays(gl.POINTS, 0, N);
    }
    if (!reduce && near && !document.hidden) raf = requestAnimationFrame(frame);
  }
  const kick = () => { if (!raf && live && !gl.isContextLost()) { last = 0; raf = requestAnimationFrame(frame); } };
  size(); setup();
  new ResizeObserver(() => { size(); kick(); }).observe(canvas);
  // only runs while one of its sections is near the screen
  const seen = new Set(), io = new IntersectionObserver((en) => { en.forEach((x) => (x.isIntersecting ? seen.add(x.target) : seen.delete(x.target))); near = seen.size > 0; kick(); }, { rootMargin: '20% 0px' });
  rooms.forEach((r) => io.observe(r.el));
  if (reduce) addEventListener('scroll', kick, { passive: true });
  document.addEventListener('visibilitychange', kick);
  if (matchMedia('(hover:hover)').matches) { addEventListener('pointermove', (e) => { ptr.x = e.clientX; ptr.y = e.clientY; ptr.on = 1; }, { passive: true }); document.documentElement.addEventListener('pointerleave', () => { ptr.on = 0; }); }
  canvas.addEventListener('webglcontextlost', (e) => e.preventDefault()); canvas.addEventListener('webglcontextrestored', () => { size(); setup(); });
  // work the pictures out ahead of time: in a worker, or where that fails while the browser is idle, one at a time
  const queue = [...rooms], idle = window.requestIdleCallback || ((f) => setTimeout(f, 80)), prep = () => { const r = queue.shift(); if (!r) return; if (!gl.isContextLost()) build(r, rect(r)); idle(prep); };
  try {
    const w = new Worker(new URL('./forms.worker.js', import.meta.url), { type: 'module' }); let left = rooms.length;
    w.onmessage = ({ data: m }) => { const r = rooms[m.id]; if (!gl.isContextLost() && !(r.vbo && r.key === m.key)) store(r, m.key, m.a); if (!--left) w.terminate(); };
    w.onerror = () => { w.terminate(); idle(prep); }; rooms.forEach((r, id) => { const q = rect(r); w.postMessage({ id, form: r.form, n: N, box: { X: q.X, Y: q.Y }, key: keyOf(q) }); });
  } catch { idle(prep); }
  return true;
}

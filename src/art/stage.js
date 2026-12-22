// the stage: one WebGL2 canvas and one draw call. a fixed number of stitches is sewn into the artwork of whichever
// section ([data-form]) is on screen, and re-sewn into the next one as you scroll.
// it draws over the section backgrounds and under the text. each artwork fills its section's .slot, so CSS decides the layout.
import { FORMS, sew, svgArt, STRIDE } from './forms.js';

const VS = `#version 300 es
precision highp float;
in vec2 q; in vec4 a0,a1,b0,b1; in float a2,b2;
uniform vec4 uRA,uRB; uniform vec2 uWid,uRes; uniform float uT,uP,uN,uD; uniform vec3 uPtr;
out vec2 vL,vH,vS; out float vC; out float vY;
float h(float n){return fract(sin(n*91.345)*47453.5453);}
void put(vec4 a,vec4 b,float id,vec4 R,out vec2 p,out float an,out float ln){
  vec2 u=a.xy; an=a.z; float s=h(id);
  u+=vec2(cos(an),sin(an))*(a.w/.62)*fract(uT*b.y+.0001);
  if(b.w>0.)u+=b.w*vec2(sin(uT*.7+floor(u.x*9.+u.y*7.)*2.1),cos(uT*.9+floor(u.x*8.-u.y*9.)*1.7))*.8;
  if(b.w<0.){float f=mod(uT*.55,5.)-2.5,x=u.x-f+u.y*.25,e=exp(-x*x*16.),k=70.;float y=-b.w*e;u.y+=y*sin(x*k);an+=atan(y*k*cos(x*k))*.8;}
  float w=uT*b.z,c=cos(w),d=sin(w); u=mat2(c,d,-d,c)*u; an+=w;
  p=R.xy+u*R.z; ln=a.w*R.z;
}
void main(){
  float id=float(gl_InstanceID),s=h(id+3.); vec2 pa,pb; float aa,ab,la,lb;
  put(a0,a1,id,uRA,pa,aa,la); put(b0,b1,id,uRB,pb,ab,lb);
  float o=id/uN*.5+s*.015,k=clamp((uP-o)/.485,0.,1.); k=k*k*(3.-2.*k);
  float da=mod(ab-aa+1.5708,3.14159)-1.5708; vec2 D=pb-pa; float arc=sin(3.14159*k);
  vec2 p=mix(pa,pb,k)+vec2(-D.y,D.x)*arc*(.12+.1*sin(id/uN*19.))+arc*(vec2(s,h(id+9.))-.5)*7.*uD;
  float an=aa+da*k+arc*.5*(s-.5),ln=mix(la,lb,k),wd=mix(a2*uWid.x,b2*uWid.y,k);
  vec2 e=p-uPtr.xy; float f=uPtr.z*exp(-dot(e,e)/(uD*uD*15000.)); p+=(e/(length(e)+1.)*46.+vec2(-e.y,e.x)/(length(e)+1.)*30.)*f*uD; an+=f*1.4;
  vec2 hs=vec2(max(ln*.5,wd*.5),wd*.5),pd=hs+2.5*uD; float c=cos(an),d=sin(an); vL=q*pd; vH=hs;
  vec2 so=vec2(.5,1.5)*uD; vS=vec2(c*so.x+d*so.y,-d*so.x+c*so.y);
  vec2 x=p+vec2(c*vL.x-d*vL.y,d*vL.x+c*vL.y); vC=mix(a1.x,b1.x,k); vY=x.y;
  gl_Position=vec4(x.x/uRes.x*2.-1.,1.-x.y/uRes.y*2.,0.,1.);
}`;
const FS = `#version 300 es
precision highp float;
in vec2 vL,vH,vS; in float vC,vY; uniform vec3 uA[3],uB[3]; uniform float uEdge,uD; out vec4 o;
float cap(vec2 p){return length(vec2(max(abs(p.x)-vH.x+vH.y,0.),p.y))-vH.y;}
vec3 pick(vec3 a,vec3 b,vec3 c){float k=clamp(vC,0.,2.);return k<1.?mix(a,b,k):mix(b,c,k-1.);}
void main(){
  float a=clamp(.5-cap(vL),0.,1.),sh=clamp(.5-cap(vL-vS)/uD,0.,1.)*.24;
  vec3 c=vY<uEdge?pick(uA[0],uA[1],uA[2]):pick(uB[0],uB[1],uB[2]);
  float v=vL.y/max(vH.y,.5); c*=1.-.16*smoothstep(.1,1.,v)-.07*sin((vL.x+vL.y*1.4)/uD*1.9);
  o=vec4(c*a,a+sh*(1.-a)); if(o.a<.004)discard;
}`;
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255), clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export function stage(canvas, { reduce = false, intro = false } = {}) {
  const rooms = [...document.querySelectorAll('[data-form]')].map((el) => ({ el, slot: el.querySelector('.slot'), form: el.dataset.form, threads: JSON.parse(el.dataset.threads), opts: {}, vbo: null, key: '' }));
  if (!rooms.length) return null;
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: false, premultipliedAlpha: true, powerPreference: 'high-performance' });
  const still = () => { canvas.remove(); rooms.forEach((r) => { const b = r.slot.getBoundingClientRect(); r.slot.innerHTML = svgArt(r.form, r.threads, { w: Math.round(b.width), h: Math.round(b.height), opts: r.opts, stitch: 8, width: 2.2 }); }); };
  if (!gl) { still(); return { set(form, opts) { rooms.filter((r) => r.form === form).forEach((r) => { r.opts = opts; }); still(); } }; }
  const small = Math.min(innerWidth, innerHeight) < 600, N = small ? 3200 : 5600;

  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; };
  let P, U, quad, vao;
  function setup() {
    P = gl.createProgram(); gl.attachShader(P, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(P, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(P); gl.useProgram(P);
    if (!gl.getProgramParameter(P, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(P) || 'link');
    U = new Proxy({}, { get: (t, k) => (k in t ? t[k] : (t[k] = gl.getUniformLocation(P, k))) });
    vao = gl.createVertexArray(); gl.bindVertexArray(vao);
    quad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const l = gl.getAttribLocation(P, 'q'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.uniform1f(U.uN, N);
    rooms.forEach((r) => { r.vbo = null; r.key = ''; }); spool.vbo = null; spool.key = '';
  }
  // the hero starts as one straight thread across the screen
  const spool = { form: 'spool', threads: rooms[0].threads, opts: {}, vbo: null, key: '' };
  let W = 0, H = 0, D = 1;
  function rect(r) { // where a room's artwork is right now, in device pixels
    if (r === spool) return { x: W / 2, y: H * 0.5, s: Math.min(W, H) / 2, X: W / Math.min(W, H), Y: H / Math.min(W, H) };
    const b = r.slot.getBoundingClientRect(), s = (Math.min(b.width, b.height) / 2) * 0.95;
    return { x: (b.left + b.width / 2) * D, y: (b.top + b.height / 2) * D, s: s * D, X: b.width / 2 / s * 0.95, Y: b.height / 2 / s * 0.95, t: b.top, b: b.bottom };
  }
  function build(r, q) {
    const key = q.X.toFixed(1) + '|' + q.Y.toFixed(1) + '|' + Math.round(q.s / D / 25) + (r.stamp || ''); if (r.vbo && r.key === key) return; r.key = key;
    const cv = r === spool ? [{ p: [[-q.X * 1.02, 0], [q.X * 1.02, 0]], c: 0 }] : FORMS[r.form]({ X: q.X, Y: q.Y, ...r.opts });
    r.vbo = r.vbo || gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, r.vbo); gl.bufferData(gl.ARRAY_BUFFER, sew(cv, N, r === spool ? 0 : q.s / D), gl.STATIC_DRAW);
  }
  let bound = '';
  function bind(r, pre) {
    gl.bindBuffer(gl.ARRAY_BUFFER, r.vbo);
    [['0', 4, 0], ['1', 4, 16], ['2', 1, 32]].forEach(([n, c, off]) => { const l = gl.getAttribLocation(P, pre + n); if (l < 0) return; gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, c, gl.FLOAT, false, STRIDE * 4, off); gl.vertexAttribDivisor(l, 1); });
  }
  function size() { D = Math.min(devicePixelRatio || 1, 2); W = Math.round(canvas.clientWidth * D); H = Math.round(canvas.clientHeight * D); canvas.width = W; canvas.height = H; gl.viewport(0, 0, W, H); }

  let G = -1, t = 0, last = 0, raf = 0, born = 0, ptr = { x: -9e3, y: -9e3, on: 0, s: 0 };
  let opening = intro && !reduce;
  // which room the thread belongs to: the last one whose top edge has come up past 62% of the screen
  function where() { const y = innerHeight * 0.62; let i = 0; for (let k = 1; k < rooms.length; k++) if (rooms[k].el.getBoundingClientRect().top < y) i = k; return i; }
  const wide = (q) => clamp(q.s / D / 140, 1.6, 3) * D;
  function frame(now) {
    raf = 0; const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now; if (!reduce) t += dt;
    const target = where();
    if (G < 0) G = target; if (Math.abs(target - G) > 1.3) G = target - Math.sign(target - G); // a long jump goes straight to the last change
    G = reduce ? target : G + clamp(target - G, -dt / 1.9, dt / 1.9); // one change takes 1.9 seconds, however fast you scroll
    let i = Math.min(rooms.length - 1, Math.floor(G)), p = G - i, A = rooms[i], B = rooms[Math.min(i + 1, rooms.length - 1)];
    if (opening) { born = born || now; const e = (now - born - 250) / 2900; if (target > 0.02 || e >= 1) opening = false; else { A = spool; B = rooms[0]; p = clamp(e, 0, 1); } }
    if (p === 0 && !opening) B = A;
    const ra = rect(A), rb = B === A ? ra : rect(B), vh = innerHeight;
    const off = !opening && ((ra.b < -20 || ra.t > vh + 20) && (rb.b < -20 || rb.t > vh + 20)) && (p === 0 || p > 0.999);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    if (!off) {
      build(A, ra); build(B, rb); const k = A.form + A.key + '>' + B.form + B.key; if (k !== bound) { bind(A, 'a'); bind(B, 'b'); bound = k; }
      ptr.s += (ptr.on - ptr.s) * Math.min(1, dt * 5);
      gl.uniform4f(U.uRA, ra.x, ra.y, ra.s, 0); gl.uniform4f(U.uRB, rb.x, rb.y, rb.s, 0); gl.uniform2f(U.uWid, wide(ra), wide(rb)); gl.uniform2f(U.uRes, W, H);
      gl.uniform1f(U.uT, t); gl.uniform1f(U.uP, p); gl.uniform1f(U.uD, D); gl.uniform3f(U.uPtr, ptr.x * D, ptr.y * D, reduce ? 0 : ptr.s);
      gl.uniform3fv(U['uA[0]'], A.threads.flatMap(rgb)); gl.uniform3fv(U['uB[0]'], B.threads.flatMap(rgb));
      gl.uniform1f(U.uEdge, B === A || A === spool ? 1e6 : B.el.getBoundingClientRect().top * D);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, N);
    }
    if (!reduce && !document.hidden) raf = requestAnimationFrame(frame);
  }
  const kick = () => { if (!raf) { last = 0; raf = requestAnimationFrame(frame); } };
  try { setup(); } catch (e) { console.warn('stitches: using still images', e); still(); return null; }
  size(); kick();
  new ResizeObserver(() => { size(); kick(); }).observe(canvas);
  addEventListener('scroll', kick, { passive: true });
  document.addEventListener('visibilitychange', kick);
  if (matchMedia('(hover:hover)').matches) { addEventListener('pointermove', (e) => { ptr.x = e.clientX; ptr.y = e.clientY; ptr.on = 1; }, { passive: true }); document.documentElement.addEventListener('pointerleave', () => { ptr.on = 0; }); }
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); cancelAnimationFrame(raf); raf = 1; });
  canvas.addEventListener('webglcontextrestored', () => { raf = 0; bound = ''; setup(); size(); kick(); });
  // prepare the other artworks while the browser is idle, so scrolling never waits for one
  const queue = [...rooms], idle = window.requestIdleCallback || ((f) => setTimeout(f, 60));
  const prep = () => { const r = queue.shift(); if (!r) return; if (!gl.isContextLost()) { build(r, rect(r)); bound = ''; } idle(prep); }; setTimeout(() => idle(prep), 600);
  return { set(form, opts) { rooms.filter((r) => r.form === form).forEach((r) => { r.opts = opts; r.stamp = Date.now(); }); bound = ''; kick(); } };
}

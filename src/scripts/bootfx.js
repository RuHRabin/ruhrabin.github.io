// the loader's picture. a galaxy bursts open; a comet runs along the name and pulls stars out of the spiral arms, and they settle into the
// letters behind it, so RUHRABIN itself is the progress bar. at 100% the name ignites, a shockwave clears the dark away from the page,
// the remaining stars rush past you, and the star letters fly to the exact place of the page's own title and turn into it.
// loaderEngine uses no outside variables on purpose: boot.js runs it in a web worker on an OffscreenCanvas, so it never stutters.
export function loaderEngine(cv, post) {
  const HEAD = '#version 300 es\nprecision highp float;\n';
  const VS = HEAD + `in vec4 a,b; uniform vec2 R; uniform float T,P,I,X,D,O,Q; uniform vec4 B; out vec3 vC; out float vB,vS;
float h(float n){return fract(sin(n*91.345)*47453.5453);} float e3(float k){k=clamp(k,0.,1.);return k*k*(3.-2.*k);}
void main(){
  float id=float(gl_VertexID),s=a.w,q=h(id+3.),t=T-O; vec2 c=B.xy; float S=length(R)*.40,open=1.-pow(1.-clamp(t/1.5*Q,0.,1.),4.);
  // the galaxy: inner stars turn faster, the whole disk leans towards us
  float an=b.y+t*.16/(b.x+.22)+(1.-open)*3.2; vec3 g=vec3(b.x*cos(an),b.z,b.x*sin(an))*open; float ti=1.08; g=vec3(g.x,g.y*cos(ti)-g.z*sin(ti),g.y*sin(ti)+g.z*cos(ti));
  float ro=-.3; g.xy=mat2(cos(ro),sin(ro),-sin(ro),cos(ro))*g.xy; float pk=1./(1.-g.z*.34); vec2 G=c+vec2(g.x,-g.y)*S*pk;
  vec3 warm=vec3(1.,.86,.66),blue=vec3(.55,.74,1.),vio=vec3(.80,.70,1.); vec3 col=mix(mix(warm,vio,smoothstep(.04,.38,b.x)),blue,smoothstep(.3,.85,b.x));
  float br=(.35+.65*q)*(.75+.25*sin(t*(1.+q*3.)+s*40.)),sz=b.w; vec2 p=G;
  if(a.z>.5){ // a star that belongs to a letter
    float x=a.x+.5,k=e3((P*1.16-.02-x-s*.035)/.10-O*.9); vec2 L=B.xy+vec2(a.x,a.y)*B.z,H=B.xy+vec2((P*1.16-.09)-.5,-.02+.05*sin(P*21.))*B.z;
    vec2 C=mix(G,H,.72)+vec2(h(id+5.)-.5,h(id+7.)-.5)*B.z*.13; p=mix(mix(G,C,k),mix(C,L,k),k); float mv=sin(3.1416*k);
    col=mix(col,mix(vec3(1.,.72,.36),vec3(.90,.95,1.),smoothstep(.55,1.,k)),smoothstep(.05,.4,k)); br=mix(br,.62+.38*q,k)+mv*.75;
    br+=1.7*exp(-pow((x-I*1.5+.25)*6.5,2.))*step(.001,I)*k; float hot=smoothstep(0.,.22,X); sz=mix(sz,1.05+.3*q+hot*.55,k)+mv*.9; br=mix(br,1.12,hot*k)*(1.-smoothstep(.86,1.,X)); if(O>0.)br*=mv*.55;
    p+=vec2(sin(t*2.+s*50.),cos(t*1.7+s*80.))*.7*D*k*(1.-X);
  }else{ // the rest of the galaxy is blown past the camera
    float w=max(0.,X-O*1.6); vec2 d=G-c; p=c+d*(1.+w*w*7.*(.5+q)); br*=1.+w*2.2; br*=1.-smoothstep(.42,.78,X); sz*=1.+w*2.2; if(O>0.)br*=step(.02,X)*.6;
  }
  vC=col; vS=sz*max(1.,D*.95)*mix(1.,pk,step(a.z,.5)); vB=br*clamp(t*2.2,0.,1.)*min(1.,.35+D*.65); gl_Position=vec4(p.x/R.x*2.-1.,1.-p.y/R.y*2.,0.,1.); gl_PointSize=vS*2.3+5.*D; }`;
  const FS = HEAD + `in vec3 vC; in float vB,vS; uniform float D; out vec4 o; void main(){vec2 q=(gl_PointCoord-.5)*(vS*2.3+5.*D); float r=length(q),a=(exp(-r*r/(vS*vS*.62))+exp(-r*1.25/D)*.26)*vB; a*=smoothstep(.5,.36,length(gl_PointCoord-.5)); a=min(a,1.6); o=vec4(mix(vC,vec3(1.),min(.6,a*.35))*a,min(a,1.));}`;
  const BV = HEAD + 'void main(){vec2 p=vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.;gl_Position=vec4(p,0.,1.);}';
  const BF = HEAD + `uniform vec2 R; uniform float T,P,I,X,D,Q; uniform vec4 B; out vec4 o; float n(float x){return fract(sin(x)*4375.5);} float ns(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(n(i),n(i+1.),f);}
void main(){vec2 p=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y),c=B.xy,d=p-c; float L=length(R),op=1.-pow(1.-clamp(T/1.5*Q,0.,1.),4.);
  float ro=.3; vec2 g=mat2(cos(ro),sin(ro),-sin(ro),cos(ro))*d; g.y*=1.9; float gr=length(g)/L; vec3 col=vec3(.010,.016,.034);
  col+=(vec3(1.,.74,.46)*exp(-gr*26.)*.55+vec3(.42,.34,.80)*exp(-gr*9.)*.20+vec3(.14,.26,.52)*exp(-gr*4.2)*.17)*op*(1.-smoothstep(.0,.6,X));
  float hx=P*1.16-.09; vec2 H=c+vec2(hx-.5,-.02+.05*sin(P*21.))*B.z,hd=(p-H)/B.z; float on=smoothstep(-.02,.03,P)*(1.-smoothstep(1.,1.065,hx)); // the comet
  float tail=exp(-abs(hd.y)*(26.+max(0.,-hd.x)*30.))*exp(hd.x*7.)*step(hd.x,0.); col+=on*(vec3(1.,.82,.52)*exp(-length(hd)*34.)*1.5+vec3(1.,.62,.3)*exp(-length(hd)*11.)*.30+vec3(1.,.72,.42)*tail*.24+vec3(1.,.85,.6)*exp(-abs(hd.y)*220.)*exp(-abs(hd.x)*9.)*.5);
  col+=vec3(.5,.68,1.)*exp(-abs(d.y)/L*46.)*exp(-abs(d.x)/B.z*3.2)*.55*exp(-pow((I-.62)*4.2,2.))*step(.001,I); // ignition
  float an=atan(d.y,d.x),rr=length(d*vec2(1.,1.12)),w=ns(an*3.+T)*.5+ns(an*9.-T*2.)*.3,Rr=pow(X,1.55)*L*.86*(1.+.05*(w-.4)),a=X<=0.?1.:smoothstep(Rr-3.*D,Rr+L*.05*(.3+X),rr);
  float rim=exp(-abs(rr-Rr)/(L*.010))+exp(-abs(rr-Rr)/(L*.05))*.35; vec3 rc=mix(vec3(1.,.80,.50),vec3(.52,.76,1.),smoothstep(0.,.5,X)); float rk=step(.0001,X)*(1.-smoothstep(.62,.98,X))*(.75+w*.6);
  col=pow(col,vec3(.92)); float A=a*(1.-smoothstep(.9,1.,X)); o=vec4(col*A+rc*rim*rk,min(1.,A+rim*rk*.8)); }`;
  const raf = self.requestAnimationFrame ? (f) => self.requestAnimationFrame(f) : (f) => setTimeout(() => f(performance.now()), 16), ease = (x) => { x = Math.max(0, Math.min(1, x)); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
  let W = 2, H = 2, D = 1, target = 0, shown = 0, t = 0, last = 0, ig = -1, fast = false, closed = false, sent = 0, slow = 0, lag = 0, mini = false, said = 0, N = 0, box = null, pts = null, live = false, running = false; const u = {};
  const gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'high-performance' }), g2 = gl ? null : cv.getContext('2d'); let pg, bgp, va, vo;
  const prog = (v, f) => { const m = (y, s) => { const x = gl.createShader(y); gl.shaderSource(x, s); gl.compileShader(x); return x; }, p = gl.createProgram(); gl.attachShader(p, m(gl.VERTEX_SHADER, v)); gl.attachShader(p, m(gl.FRAGMENT_SHADER, f)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) post({ t: 'err', v: gl.getProgramInfoLog(p) || 'link' }); const l = {}; for (const k of 'RTPIXDOBQ') l[k] = gl.getUniformLocation(p, k); u[v === BV ? 'b' : 's'] = l; return p; };
  if (gl) { bgp = prog(BV, BF); pg = prog(VS, FS); vo = gl.createVertexArray(); va = gl.createVertexArray(); }
  function build() { // letter stars take a place in a letter; the others only live in the galaxy
    let sd = 7; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647, G = () => r() + r() + r() + r() - 2, nl = pts.length / 2, ng = Math.round(nl * 0.55) + (mini ? 700 : 1500); N = nl + ng; const A = new Float32Array(N * 8);
    for (let i = 0; i < N; i++) {
      const l = i < nl, big = r(), o = i * 8, bulge = r() < 0.17, rad = bulge ? 0.16 * Math.pow(r(), 0.6) : 0.07 + 0.95 * Math.pow(r(), 0.75), arm = Math.floor(r() * 2) * Math.PI;
      A.set([l ? pts[i * 2] : 0, l ? pts[i * 2 + 1] : 0, l ? 1 : 0, r(), rad, bulge ? r() * 6.283 : arm + 2.9 * Math.log(rad + 0.12) + G() * (0.36 - 0.14 * rad) + (r() < 0.16 ? (r() - 0.5) * 2.6 : 0), G() * (bulge ? 0.09 : 0.03), big > 0.985 ? 2.5 : 0.75 + r() * 0.65], o);
    }
    if (gl) { gl.bindVertexArray(va); const q = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, q); gl.bufferData(gl.ARRAY_BUFFER, A, gl.STATIC_DRAW); ['a', 'b'].forEach((k, i) => { const l = gl.getAttribLocation(pg, k); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 4, gl.FLOAT, false, 32, i * 16); }); }
    live = true;
  }
  let full = 1; const size = () => { cv.width = Math.max(2, Math.round(W * D * full)); cv.height = Math.max(2, Math.round(H * D * full)); if (gl) gl.viewport(0, 0, cv.width, cv.height); };
  const word = (x) => { const w = Math.min(W * (mini ? 0.88 : 0.8), 1300), a = [W / 2, H * 0.455, w]; if (!box) return a; const k = ease((x - 0.12) / 0.74); return a.map((v, i) => v + (box[i] - v) * k); };
  function draw(now) {
    if (closed) return; const raw = Math.min(0.4, (now - (last || now)) / 1000), dt = Math.min(0.3, raw); last = now; if (live) t += dt;
    lag = raw > 0.11 && t > 0 ? lag + 1 : 0; if (lag > 1 && full > 0.36) { full = 0.36; fast = true; size(); } // no real graphics card: fewer pixels, no trails and the short version
    else if (raw > 0.04 && t > 0.3) { if ((slow += raw > 0.12 ? 3 : 1) > 5 && full > 0.4) { full *= 0.72; slow = 0; size(); } } else slow = Math.max(0, slow - 0.4); // weaker graphics cards draw fewer pixels
    if (live && t > (mini ? 0.22 : fast ? 0.15 : 0.55)) shown = Math.min(shown + Math.min((target - shown) * Math.min(1, dt * 9), dt / (mini ? 0.62 : fast ? 0.7 : 1.5)) + (target > 0.999 ? dt * 0.06 : 0), target > 0.999 ? 1 : target); // the name is always written at a pace you can follow
    if (ig >= 0) ig += dt; const I = Math.max(0, ig) / (fast ? 0.34 : 0.62), X = ig < 0 ? 0 : Math.max(0, Math.min(1, (ig - (fast ? 0.16 : 0.42)) / (mini ? 0.85 : fast ? 0.95 : 1.45)));
    if (X > 0.05 && said < 1) { said = 1; post({ t: 'reveal' }); } if (X > 0.78 && said < 2) { said = 2; post({ t: 'land' }); } if (X >= 1 && said < 3) { said = 3; post({ t: 'end' }); }
    const s = D * full, b = word(X), set = (l) => { gl.uniform2f(l.R, cv.width, cv.height); gl.uniform1f(l.T, t); gl.uniform1f(l.P, shown); gl.uniform1f(l.I, I); gl.uniform1f(l.X, X); gl.uniform1f(l.D, s); gl.uniform1f(l.Q, mini ? 2.6 : 1); gl.uniform4f(l.B, b[0] * s, b[1] * s, b[2] * s, 0); };
    if (gl) {
      gl.disable(gl.BLEND); gl.bindVertexArray(vo); gl.useProgram(bgp); set(u.b); gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (live) { gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.ONE, gl.ONE, gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.bindVertexArray(va); gl.useProgram(pg); set(u.s); for (const o of full < 0.7 ? [0] : [0.075, 0.038, 0]) { gl.uniform1f(u.s.O, o); gl.drawArrays(gl.POINTS, 0, N); } } // two fainter copies a moment earlier make the trails
    } else if (g2) { g2.clearRect(0, 0, cv.width, cv.height); g2.globalAlpha = 1 - X; g2.fillStyle = '#03050a'; g2.fillRect(0, 0, cv.width, cv.height); g2.fillStyle = '#e9f0ff'; if (pts) for (let i = 0; i < pts.length; i += 2) if (pts[i] + 0.5 < shown * 1.02) g2.fillRect((b[0] + pts[i] * b[2]) * s, (b[1] + pts[i + 1] * b[2]) * s, 1.6 * s, 1.6 * s); g2.globalAlpha = 1; }
    if (now - sent > 50 || shown === 1) { sent = now; post({ t: 'st', shown, formed: shown === 1 }); } raf(draw);
  }
  return { msg(m) { if (m.t === 'size') { W = m.w; H = m.h; mini = !!m.mini; D = Math.min(mini ? 2 : 1.75, m.d || 1); size(); if (!running) { running = true; raf(draw); } } else if (m.t === 'pts') { pts = m.pts; build(); } else if (m.t === 'box') box = m.v; else if (m.t === 'p') target = Math.max(target, m.v); else if (m.t === 'skip') fast = true; else if (m.t === 'ignite') { if (m.skip) fast = true; if (ig < 0) ig = 0; } else if (m.t === 'close') closed = true; } };
}

// read the page's own title: where its letters are, and points spread evenly over their ink (x and y in title widths from its centre)
export function readTitle(el, n) {
  const L = [...el.querySelectorAll('.gw')].map((w) => [w.textContent, w.getBoundingClientRect()]), cs = getComputedStyle(el), fs = parseFloat(cs.fontSize); if (!L.length || !L[0][1].width) return null;
  const x0 = L[0][1].left, x1 = L.at(-1)[1].right, w = x1 - x0, y0 = L[0][1].top, h = L[0][1].height, k = Math.min(2, 1400 / w), c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true }); c.width = Math.ceil(w * k); c.height = Math.ceil((h + fs * 0.4) * k); g.scale(k, k);
  g.font = `${cs.fontWeight} ${fs}px ${cs.fontFamily}`; if ('letterSpacing' in g) g.letterSpacing = cs.letterSpacing; g.fillStyle = '#fff'; const m = g.measureText('R'), up = m.fontBoundingBoxAscent, dn = m.fontBoundingBoxDescent, lh = parseFloat(cs.lineHeight) || fs * 0.9, base = (lh - (up + dn)) / 2 + up;
  for (const [ch, r] of L) g.fillText(ch, r.left - x0 + fs * 0.01, base); const d = g.getImageData(0, 0, c.width, c.height).data; let ink = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 128) ink++; if (!ink) return null;
  const st = Math.max(1, Math.sqrt(ink / n)), P = []; for (let y = 0, j = 0; y < c.height; y += st * 0.866, j++) for (let x = j % 2 ? st / 2 : 0; x < c.width; x += st) if (d[(Math.floor(y) * c.width + Math.floor(x)) * 4 + 3] > 128) P.push((x / k - w / 2) / w, (y / k - h / 2) / w);
  return { pts: new Float32Array(P), box: [x0 + w / 2, y0 + h / 2, w] };
}

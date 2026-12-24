// a black hole, ray-traced per pixel: you fall in, and the event horizon opens onto the page. the reward for solving the terminal's mission.
function holeEngine(cv, post) {
  const FS = `#version 300 es
precision highp float; uniform vec2 R; uniform float T,P,D,A,K; out vec4 o;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
vec3 sky(vec3 d){vec3 c=vec3(0.);vec2 u=vec2(atan(d.z,d.x)*3.2,d.y*5.);for(float k=1.;k<3.;k++){vec2 g=u*(14.*k),i=floor(g),f=fract(g)-.5;float r=h(i+k*17.);if(r>.93)c+=vec3(.75,.86,1.)*smoothstep(.16,0.,length(f-vec2(h(i+3.)-.5,h(i+7.)-.5)*.6))*(r-.93)*13.;}
 float b=exp(-pow(dot(d,normalize(vec3(.25,.95,.3)))*3.4,2.));c+=mix(vec3(.10,.13,.24),vec3(.34,.24,.2),n(u*1.7))*b*(.35+.65*n(u*4.))*.32;return c;}
vec4 disk(vec3 p,vec3 v,float r){float R1=mix(3.1,11.5,P),e=smoothstep(R1,R1-1.8,r)*smoothstep(2.75,3.3,r);if(e<=0.)return vec4(0.);
 float a=atan(p.z,p.x),w=7.*pow(r,-1.5),t0=fract(T*.12),t1=fract(T*.12+.5);
 #define SW(t) n(vec2(r*2.6-T*.05,0.)+vec2(cos(a+w*t*8.),sin(a+w*t*8.))*3.+r*vec2(.7,.3))*.55+n(vec2(r*6.,0.)+vec2(cos(a+w*t*8.),sin(a+w*t*8.))*8.)*.45
 float s=mix(SW(t0),SW(t1),abs(t0*2.-1.)); s=smoothstep(.18,.92,s);
 vec3 dir=normalize(vec3(-p.z,0.,p.x)); float be=dot(dir,-normalize(v))*sqrt(.5/max(r-1.,.6)),g=pow(1./(1.-be*.92),3.);
 float q=clamp((r-3.)/8.,0.,1.); vec3 c=mix(vec3(1.,.93,.80),mix(vec3(1.,.62,.24),vec3(.72,.2,.06),smoothstep(.3,1.,q)),smoothstep(0.,.35,q));
 c=mix(c,vec3(.78,.88,1.),clamp((g-1.3)*.35,0.,.6)); float I=(.35+1.5*s)*g*pow(3./r,1.35)*2.1; return vec4(c*I,clamp(e*(.35+.8*s),0.,1.)*e);}
void main(){
 vec2 u=(gl_FragCoord.xy-.5*R)/min(R.x,R.y*1.1); u.y-=.075*(1.-D);
 float inc=mix(.16,.05,D),cd=mix(27.-3.*P,1.55,1.-pow(1.-D,2.4)),ro=.16*sin(T*.1)*(1.-D)-.2; u=mat2(cos(ro),-sin(ro),sin(ro),cos(ro))*u;
 vec3 pos=vec3(0.,sin(inc),-cos(inc))*cd,f=normalize(-pos),r=normalize(cross(vec3(0,1,0),f)),up=cross(f,r),v=normalize(f*mix(1.28,.72,D)+u.x*r+u.y*up);
 pos+=v*h(gl_FragCoord.xy)*1.1; vec3 L=cross(pos,v);float L2=dot(L,L);vec3 col=vec3(0.);float tr=1.,cap=0.,mr=1e3;
 for(int i=0;i<130;i++){float r2=dot(pos,pos),rr=sqrt(r2);mr=min(mr,rr);if(rr<1.02){cap=1.;break;}if(rr>34.&&dot(pos,v)>0.)break;
  float dt=clamp(rr*.11,.05,1.6);if(abs(pos.y)<dt*1.2&&rr<13.)dt=max(.045,dt*.6);vec3 q=pos;v+=-1.5*L2*pos/(r2*r2*rr)*dt;pos+=v*dt;
  if(q.y*pos.y<0.){float k=q.y/(q.y-pos.y);vec3 c=mix(q,pos,k);vec4 d=disk(c,v,length(c));col+=d.rgb*d.a*tr;tr*=1.-d.a*.82;if(tr<.03)break;}}
 if(cap<.5)col+=sky(normalize(v))*tr*(1.+D*1.5);
 col+=vec3(1.,.86,.66)*exp(-pow((mr-1.5)*7.,2.))*(.12+.5*P)*tr*(1.-cap); // the photon ring
 col*=K; col=1.-exp(-col*1.25); col=pow(col,vec3(.92)); float vg=dot(u,u); col*=1.-.35*vg*(1.-D);
 float a=1.-cap*A; a*=1.-smoothstep(.72,1.,A*1.0)*smoothstep(.0,1.,D); o=vec4(col*a,a);
}`;
  const VS = '#version 300 es\nvoid main(){vec2 p=vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.;gl_Position=vec4(p,0.,1.);}', raf = self.requestAnimationFrame ? (f) => self.requestAnimationFrame(f) : (f) => setTimeout(() => f(performance.now()), 16);
  let W = 0, H = 0, sc = 0.62, target = 0, shown = 0, t = 0, last = 0, dive = -1, fast = false, told = false, closed = false, sent = 0, slow = 0, u = {}, first = 0;
  const gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'high-performance' }), g = gl ? null : cv.getContext('2d');
  if (gl) {
    const mk = (y, s) => { const x = gl.createShader(y); gl.shaderSource(x, s); gl.compileShader(x); return x; }, p = gl.createProgram(); gl.attachShader(p, mk(gl.VERTEX_SHADER, VS)); gl.attachShader(p, mk(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) post({ t: 'err', v: gl.getProgramInfoLog(p) }); gl.useProgram(p); for (const k of 'RTPDAK') u[k] = gl.getUniformLocation(p, k); gl.bindVertexArray(gl.createVertexArray());
  }
  const size = () => { cv.width = Math.max(2, Math.round(W * sc)); cv.height = Math.max(2, Math.round(H * sc)); if (gl) gl.viewport(0, 0, cv.width, cv.height); }, ease = (x) => x * x * (3 - 2 * x);
  function draw(now) {
    if (closed) return; const raw = (now - (last || now)) / 1000, dt = Math.min(0.1, raw); last = now; first = first || now; t += dt;
    if (raw > 0.11 && sc > 0.13) { sc = Math.max(0.13, sc * 0.45); size(); } // no graphics card: trace far fewer rays at once
    else if (dt > 0.03 && dive < 0) { if (++slow > 4 && sc > 0.26) { sc *= 0.78; slow = 0; size(); } } else slow = Math.max(0, slow - 0.5); // weaker graphics cards trace fewer rays
    shown += (target - shown) * Math.min(1, dt * (fast ? 14 : 5)); if (target > 0.999 && shown > 0.985) shown = 1;
    if (dive >= 0) { dive += Math.min(0.3, raw) / (fast ? 0.85 : 1.35); if (dive > 0.3 && !told) { told = true; post({ t: 'reveal' }); } }
    const d = Math.max(0, Math.min(1, dive)), k = Math.min(1, (now - first) / 500);
    if (gl) { gl.uniform2f(u.R, cv.width, cv.height); gl.uniform1f(u.T, t + d * 2); gl.uniform1f(u.P, 0.12 + 0.88 * ease(shown)); gl.uniform1f(u.D, d * d * (1.6 - 0.6 * d)); gl.uniform1f(u.A, Math.max(0, Math.min(1, (d - 0.28) / 0.6))); gl.uniform1f(u.K, k * (0.55 + 0.6 * shown + d * 1.2)); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, 3); }
    else if (g) { const w = cv.width, h = cv.height, r = Math.min(w, h) * (0.16 + d * 1.6); g.clearRect(0, 0, w, h); g.globalAlpha = 1 - d; g.fillStyle = '#03050a'; g.fillRect(0, 0, w, h); g.lineWidth = r * 0.05; g.strokeStyle = '#ffd9a0'; g.beginPath(); g.arc(w / 2, h / 2, r, -1.57, -1.57 + 6.283 * shown); g.stroke(); g.globalAlpha = 1; }
    if (now - sent > 60 || shown === 1) { sent = now; post({ t: 'st', shown, formed: shown === 1 }); }
    raf(draw);
  }
  return { msg(m) { if (m.t === 'size') { W = m.w; H = m.h; size(); if (!last) { raf(draw); } } else if (m.t === 'p') target = Math.max(target, m.v); else if (m.t === 'skip') fast = true; else if (m.t === 'ignite') { if (m.skip) fast = true; if (dive < 0) dive = 0; } else if (m.t === 'close') closed = true; } };
}

export async function fall() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return; const c = document.createElement('canvas'); c.className = 'fallfx'; document.body.append(c); let done; const p = new Promise((r) => { done = r; }), e = holeEngine(c, (m) => { if (m.t === 'st' && m.formed) e.msg({ t: 'ignite' }); if (m.t === 'reveal') done(); });
  e.msg({ t: 'p', v: 1 }); e.msg({ t: 'size', w: innerWidth, h: innerHeight }); setTimeout(done, 9000); await p; setTimeout(() => { e.msg({ t: 'close' }); c.remove(); }, 1500);
}

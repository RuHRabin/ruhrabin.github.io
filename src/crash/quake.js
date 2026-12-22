// what `sudo rm -rf /` does to the page. everything visible is cut into shards (Voronoi cells of the real elements), cracks run up from the
// terminal, slabs of the hull come down, and a physics engine (matter-js, loaded only now) lets it all collapse onto a floor that shakes.
// then the power fails. nothing is really deleted: the page underneath is hidden, never changed.
import Matter from 'matter-js';
import { $, $$, h, reduce, root, lockScroll, state } from '../scripts/lib.js';
import { Sfx } from '../scripts/sfx.js';
import { panic } from './panic.js';

const { Engine, Bodies, Body, Composite, Events } = Matter, R = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// convex cells of a w x h box around random seeds, by clipping the box with the bisector of every pair
function voronoi(w, h, n) {
  const c = Math.max(1, Math.round(Math.sqrt((n * w) / h))), r = Math.max(1, Math.round(n / c)), S = [];
  for (let y = 0; y < r; y++) for (let x = 0; x < c; x++) S.push([((x + R(0.15, 0.85)) * w) / c, ((y + R(0.15, 0.85)) * h) / r]);
  return S.map((p) => { let P = [[0, 0], [w, 0], [w, h], [0, h]]; for (const q of S) { if (q === p) continue; const mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2, nx = q[0] - p[0], ny = q[1] - p[1], side = (v) => (v[0] - mx) * nx + (v[1] - my) * ny, O = []; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], sa = side(a), sb = side(b); if (sa <= 0) O.push(a); if (sa * sb < 0) { const t = sa / (sa - sb); O.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } } P = O; if (P.length < 3) break; } return P; }).filter((P) => P.length > 2);
}
const area = (P) => Math.abs(P.reduce((s, p, i) => { const q = P[(i + 1) % P.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
const centre = (P) => { let x = 0, y = 0, a = 0; P.forEach((p, i) => { const q = P[(i + 1) % P.length], k = p[0] * q[1] - q[0] * p[1]; a += k; x += (p[0] + q[0]) * k; y += (p[1] + q[1]) * k; }); return [x / (3 * a), y / (3 * a)]; };

const PIECE = '.win,.bar-in,.btn,.panel,.mrow,.qk a,.qk button,h1 .gw,h2 .w,h2,h3,p,li,dt,dd,summary,img,.wn,figure,svg,#rail';
function pieces() { // the visible building blocks of the page, outermost first
  const out = [], H = innerHeight, W = innerWidth, walk = (n) => { for (const c of n.children) { const r = c.getBoundingClientRect(); if (r.bottom < 0 || r.top > H || !r.width || !r.height) { if (r.width || c.children.length) if (r.bottom >= 0 && r.top <= H) walk(c); continue; } const cs = getComputedStyle(c); if (cs.visibility === 'hidden' || +cs.opacity < 0.05 || cs.display === 'none') continue; if (c.matches(PIECE) && !(c.matches('h2') && $('.w', c)) && r.height < H * 1.6) out.push([c, r]); else walk(c); } };
  $$('#bar,main,footer,#rail,#sig.open,.wm-ov').forEach((n) => { if (n.matches('#rail')) { const r = n.getBoundingClientRect(); if (r.width) out.push([n, r]); } else walk(n); }); return out.filter(([, r]) => r.width > 6 && r.height > 6 && r.right > 0 && r.left < W);
}
function copy(el, r) { // a frozen picture of an element that keeps its styles, trimmed so long logs stay cheap to clone
  const c = el.cloneNode(true); $$('script,audio,video,iframe', c).forEach((x) => x.remove()); $$('[id]', c).forEach((x) => { x.dataset.was = x.id; }); const L = $('#log', c); if (L) while (L.children.length > 34) L.firstChild.remove(); $$('.rv', c).forEach((x) => x.classList.add('in')); if (el.matches('.w,.gw')) $$('span', c).forEach((x) => { x.style.transform = 'none'; x.style.opacity = 1; x.style.animation = 'none'; }); c.classList.add('in'); $$('canvas', c).forEach((x, i) => { const s = $$('canvas', el)[i]; try { x.getContext('2d').drawImage(s, 0, 0); } catch { /* a WebGL canvas */ } });
  const s = getComputedStyle(el); c.style.cssText += `;position:absolute;left:0;top:0;margin:0;width:${r.width}px;height:${r.height}px;transform:none;transition:none;animation:none;opacity:1;font:${s.font};letter-spacing:${s.letterSpacing};color:${s.color};box-sizing:border-box;translate:none`; return c;
}

export async function quake({ mac, kind, from }) {
  lockScroll(true); document.activeElement?.blur?.(); const stop = { v: false }, W = innerWidth, H = innerHeight, small = W < 760, o = h('div', 'ruin'); o.setAttribute('role', 'alert'); o.append(h('p', 'sr', 'The system is collapsing. Press Escape to skip.')); const esc = (e) => { if (e.key === 'Escape') stop.v = true; }; addEventListener('keydown', esc);
  try {
    if (reduce) { o.classList.add('dark'); document.body.append(o); await new Promise((r) => setTimeout(r, 900)); } else await collapse(o, stop, { W, H, small, from });
    await panic({ mac, kind, over: o });
  } finally { removeEventListener('keydown', esc); o.remove(); root.classList.remove('ruined', 'shaking'); root.style.removeProperty('--sx'); root.style.removeProperty('--sy'); lockScroll(false); }
  root.classList.add('reborn'); setTimeout(() => root.classList.remove('reborn'), 1800); state.warp = 0.9; Sfx.chime();
}

function collapse(o, stop, { W, H, small, from }) {
  return new Promise((done) => {
    const fr = from.getBoundingClientRect(), ex = clamp(fr.left + fr.width / 2, 0, W), ey = clamp(fr.top + fr.height * 0.7, H * 0.3, H), back = h('canvas'), front = h('canvas'), layer = h('div', 'shards'), D = Math.min(1.5, devicePixelRatio || 1); for (const c of [back, front]) { c.width = W * D; c.height = H * D; }
    const bg = back.getContext('2d'), g = front.getContext('2d'); bg.scale(D, D); g.scale(D, D);
    const eng = Engine.create({ enableSleeping: false }); eng.gravity.y = 1.7; const world = eng.world, wall = { isStatic: true, friction: 0.9, restitution: 0.05 }, floor = Bodies.rectangle(W / 2, H + 58, W * 3, 120, wall), sides = [Bodies.rectangle(-70, H / 2, 120, H * 6, wall), Bodies.rectangle(W + 70, H / 2, 120, H * 6, wall)]; Composite.add(world, [floor, ...sides]);

    /* cut the page into shards */
    const list = pieces(), tot = list.reduce((s, [, r]) => s + r.width * Math.min(r.height, H), 0), cap = small ? 46 : 96, shards = []; const add = (P, x, y, node, at) => {
      const [cx, cy] = centre(P), b = Bodies.fromVertices(x + cx, y + cy, [P.map(([a, c]) => ({ x: (a - cx) * (node ? 0.66 : 0.9), y: (c - cy) * (node ? 0.66 : 0.9) }))], { friction: 0.42, frictionAir: 0.004, restitution: 0.12, density: 0.0014 }); if (!b) return null; Body.setPosition(b, { x: x + cx, y: y + cy }); const s = { b, node, ox: cx, oy: cy, x: x + cx, y: y + cy, at, on: false, P, r: Math.sqrt(area(P)) }; shards.push(s); return s; };
    for (const [el, r] of list) {
      const w = r.width, hh = r.height, a = w * Math.min(hh, H), n = clamp(Math.round((a / tot) * cap), 1, el.matches('.win,.bar-in') ? 26 : 5), cells = w * hh < 2600 ? [[[0, 0], [w, 0], [w, hh], [0, hh]]] : voronoi(w, hh, n), first = copy(el, r);
      cells.forEach((P, i) => { const [cx, cy] = centre(P), y = r.top + cy; if (y < -60 || y > H + 60) return; const d = h('div', 'shard'), c = i ? first.cloneNode(true) : first; d.style.cssText = `width:${w}px;height:${hh}px;left:0;top:0;transform-origin:${cx}px ${cy}px;clip-path:polygon(${P.map(([a, b]) => `${a.toFixed(1)}px ${b.toFixed(1)}px`).join(',')})`; d.append(c); layer.append(d); const dist = Math.hypot(r.left + cx - ex, y - ey) / Math.hypot(W, H), sh = add(P, r.left, r.top, d, 2.15 + dist * 1.1 + R(0, 0.75) + (1 - y / H) * 0.35); if (sh) sh.plate = el.matches('.win,.bar-in'); });
    }
    /* the hull above the page: concrete slabs with bent steel in them */
    const slabs = []; for (let i = 0; i < (small ? 9 : 20); i++) { const w = R(70, small ? 170 : 300), hh = R(36, 110), P = voronoi(w, hh, 1)[0].map(([x, y]) => [x + R(-14, 14), y + R(-10, 10)]), s = add(P, R(-30, W - w + 30), -hh - R(40, 220), null, 2.7 + i * 0.1 + R(0, 0.25)); if (!s) continue; s.slab = 1; s.tone = R(20, 38); s.bars = Array.from({ length: Math.round(R(0, 3)) }, () => [R(-w / 2, w / 2), R(8, 26), R(-0.8, 0.8)]); s.specks = Array.from({ length: 14 }, () => [R(-w / 2, w / 2), R(-hh / 2, hh / 2), R(1, 4)]); Body.setAngularVelocity(s.b, R(-0.04, 0.04)); Body.setDensity(s.b, 0.006); Body.setVelocity(s.b, { x: R(-2, 2), y: R(9, 17) }); slabs.push(s); }

    /* cracks: branching lines that grow */
    const cracks = [], grow = (x, y, a, len, w, t0, dep) => { const P = [[x, y]]; let l = 0; while (l < len) { const s = R(9, 26); a += R(-0.5, 0.5); x += Math.cos(a) * s; y += Math.sin(a) * s; l += s; P.push([x, y]); if (dep < 3 && Math.random() < 0.16) grow(x, y, a + (Math.random() < 0.5 ? -1 : 1) * R(0.5, 1.2), (len - l) * R(0.3, 0.7), w * 0.6, t0 + (l / len) * 0.9, dep + 1); } if (P.length > 1) cracks.push({ P, w, t0, d: 0.25 + len / 900 }); };
    for (let i = 0; i < (small ? 6 : 10); i++) grow(ex, ey, -Math.PI / 2 + ((i - (small ? 2.5 : 4.5)) / (small ? 3 : 4.5)) * 1.9 + R(-0.2, 0.2), Math.hypot(W, H) * R(0.35, 0.8), R(3, 6), 1.55 + R(0, 0.9), 0);

    /* dust and sparks */
    const puff = document.createElement('canvas'); puff.width = puff.height = 128; { const x = puff.getContext('2d'), q = x.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, 'rgba(112,112,122,.34)'); q.addColorStop(0.5, 'rgba(92,92,104,.13)'); q.addColorStop(1, 'rgba(110,114,128,0)'); x.fillStyle = q; x.fillRect(0, 0, 128, 128); }
    let dust = [], sparks = []; const smoke = (x, y, n, v, s) => { for (let i = 0; i < n && dust.length < (small ? 90 : 190); i++) dust.push({ x: x + R(-20, 20), y: y + R(-8, 8), vx: R(-v, v), vy: R(-v * 0.6, v * 0.1), s: s * R(0.6, 1.5), l: 0, d: R(1.6, 3.8), a: R(0.35, 0.9) }); }, spark = (x, y, n) => { for (let i = 0; i < n; i++) sparks.push({ x, y, vx: R(-260, 260), vy: R(-340, 60), l: 0, d: R(0.3, 0.9) }); };
    let hits = 0; Events.on(eng, 'collisionStart', (e) => { for (const p of e.pairs) { const v = Math.hypot(p.bodyA.velocity.x - p.bodyB.velocity.x, p.bodyA.velocity.y - p.bodyB.velocity.y); if (v < 5) continue; const c = p.collision.supports[0] || p.bodyA.position; smoke(c.x, c.y, v > 10 ? 2 : 1, 60 + v * 6, 26 + v * 3); if (v > 12 && Math.random() < 0.25) spark(c.x, c.y, 6); if (++hits % 3 === 0) Sfx.thud(Math.min(1, v / 18), (c.x / W) * 2 - 1); } });

    document.body.append(o); o.append(back, layer, front); root.classList.add('ruined', 'shaking'); Sfx.rumble(7.2);
    const wires = [[R(0.1, 0.4) * W, 0], [R(0.6, 0.9) * W, 0]]; let t = 0, last = 0, px = 0, open = false, landed = false;
    const amp = (x) => { const p = (a, b, m) => (x > a && x < b ? m * Math.sin((Math.PI * (x - a)) / (b - a)) : 0); return p(0, 0.95, 3) + p(1.45, 2.5, 7) + (x > 2.2 && x < 6.4 ? (small ? 11 : 17) * Math.min(1, (x - 2.2) / 0.7) * Math.min(1, (6.4 - x) / 1.6) : 0) + p(5.9, 6.8, 15); }; // a small shock, a silence, then the main one
    const finish = () => { o.classList.add('dark'); Sfx.powerDown(); Engine.clear(eng); Composite.clear(world, false); setTimeout(() => { root.classList.remove('shaking'); layer.remove(); back.remove(); front.remove(); done(); }, 700); };
    function frame(now) { try { step(now); } catch (e) { console.warn('collapse stopped early:', e); finish(); } } // whatever happens, the page comes back
    function step(now) {
      const dt = Math.min(0.034, (now - (last || now)) / 1000); last = now; t += dt; const A = amp(t), sx = A * (Math.sin(t * 47) * 0.6 + Math.sin(t * 71 + 1) * 0.4), sy = A * 0.7 * (Math.sin(t * 59 + 2) * 0.6 + Math.sin(t * 83) * 0.4); root.style.setProperty('--sx', sx.toFixed(1) + 'px'); root.style.setProperty('--sy', sy.toFixed(1) + 'px');
      // the ground itself moves, so the rubble keeps sliding and settling
      const fx = A * 2.1 * Math.sin(t * 19); if (!open) { Body.setVelocity(floor, { x: fx - px, y: 0 }); Body.setPosition(floor, { x: W / 2 + fx, y: H + 58 + sy * 0.5 }); } px = fx;
      if (!open && t > 4.75) { open = true; Composite.remove(world, floor); eng.gravity.y = 2.5; Sfx.boom(); for (const s of shards) { if (!s.on) { s.on = true; Composite.add(world, s.b); } Body.setVelocity(s.b, { x: s.b.velocity.x + ((s.b.position.x - W / 2) / W) * -5 + R(-2, 2), y: s.b.velocity.y - R(0, 5) }); Body.setAngularVelocity(s.b, R(-0.14, 0.14)); } for (let x = 0; x < W; x += 60) smoke(x, H - 10, 2, 130, 60); } // the floor gives way
      if (open && !landed && t > 5.95) { landed = true; Sfx.thud(1, 0); for (let x = -40; x < W + 40; x += small ? 46 : 38) { dust.push({ x, y: H + 60, vx: R(-30, 30), vy: R(-520, -260), s: R(70, 130), l: 0, d: R(1.4, 2.2), a: R(0.35, 0.6) }); } } // far below, it hits the ground
      for (const s of shards) if (!s.on && t > s.at) { s.on = true; Composite.add(world, s.b); if (!s.slab) { Body.setVelocity(s.b, { x: R(-1.6, 1.6) + sx * 0.12, y: R(-1.5, 0.5) }); Body.setAngularVelocity(s.b, R(-0.05, 0.05)); if (Math.random() < 0.5) smoke(s.x, s.y, 1, 40, 46); } }
      Engine.update(eng, 1000 / 60);
      for (const s of shards) { if (!s.node) continue; let x = s.x, y = s.y, a = 0; if (s.on) { x = s.b.position.x; y = s.b.position.y; a = s.b.angle; } else { const k = clamp((t - 1.6) / 1.4, 0, 1); x += sx * (1 + 0.4 * Math.sin(s.x)) + k * Math.sin(s.y * 3 + s.x) * 3; y += sy + k * 2.4 * Math.sin(s.x * 5); a = k * 0.012 * Math.sin(s.x + t * 30) * (A / 10); } s.node.style.transform = `translate3d(${(x - s.ox).toFixed(1)}px,${(y - s.oy).toFixed(1)}px,0) rotate(${a.toFixed(4)}rad)`; }
      // behind the shards: slabs. in front: cracks, dust, sparks
      bg.clearRect(0, 0, W, H); if (t > 1.9) { const k = Math.min(1, (t - 1.9) / 0.5); bg.lineJoin = 'round'; for (const s of shards) { if (!s.node || s.r < 26 || (!s.on && !s.plate)) continue; const p = s.on ? s.b.position : { x: s.x + sx, y: s.y + sy }; bg.save(); bg.translate(p.x, p.y); bg.rotate(s.on ? s.b.angle : 0); bg.beginPath(); s.P.forEach(([x, y], i) => (i ? bg.lineTo(x - s.ox, y - s.oy) : bg.moveTo(x - s.ox, y - s.oy))); bg.closePath(); bg.fillStyle = `rgba(16,23,38,${0.92 * k})`; bg.fill(); bg.lineWidth = 3; bg.strokeStyle = `rgba(150,182,226,${0.5 * k})`; bg.stroke(); bg.restore(); } }
      for (const s of slabs) { if (!s.on) continue; const p = s.b.position; bg.save(); bg.translate(p.x, p.y); bg.rotate(s.b.angle); const V = s.P.map(([x, y]) => [x - s.ox, y - s.oy]); for (const [x, l, k] of s.bars) { bg.strokeStyle = '#6b4a36'; bg.lineWidth = 3; bg.beginPath(); bg.moveTo(x, 0); bg.quadraticCurveTo(x + k * 12, -s.r * 0.5, x + k * 30, -s.r * 0.5 - l); bg.stroke(); } bg.beginPath(); V.forEach(([x, y], i) => (i ? bg.lineTo(x, y) : bg.moveTo(x, y))); bg.closePath(); const q = bg.createLinearGradient(0, -40, 0, 50); q.addColorStop(0, `hsl(220 9% ${s.tone + 9}%)`); q.addColorStop(1, `hsl(222 12% ${s.tone * 0.55}%)`); bg.fillStyle = q; bg.fill(); bg.lineWidth = 1.5; bg.strokeStyle = `hsl(215 14% ${s.tone + 22}%)`; bg.stroke(); bg.fillStyle = 'rgba(0,0,0,.28)'; for (const [x, y, r] of s.specks) bg.fillRect(x * 0.8, y * 0.7, r, r); bg.restore(); }
      g.clearRect(0, 0, W, H); const fade = clamp((5.2 - t) / 1.2, 0, 1); if (fade > 0) for (const c of cracks) { const k = clamp((t - c.t0) / c.d, 0, 1); if (!k) continue; const n = Math.max(2, Math.ceil(c.P.length * k)); for (const [col, w, dx] of [['rgba(190,215,255,' + 0.5 * fade + ')', c.w + 1.4, 0.9], ['rgba(1,2,5,' + 0.95 * fade + ')', c.w, 0]]) { g.strokeStyle = col; g.lineCap = 'round'; for (let i = 1; i < n; i++) { g.lineWidth = Math.max(0.5, w * (1 - i / c.P.length)); g.beginPath(); g.moveTo(c.P[i - 1][0] + dx + sx, c.P[i - 1][1] + dx + sy); g.lineTo(c.P[i][0] + dx + sx, c.P[i][1] + dx + sy); g.stroke(); } } }
      if (A > 2 && Math.random() < A / 22) smoke(R(0, W), -10, 1, 20, 50); if (A > 6 && Math.random() < 0.05) { const w = wires[Math.floor(R(0, 2))]; spark(w[0] + sx, 60, 12); }
      dust = dust.filter((p) => (p.l += dt) < p.d); for (const p of dust) { p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.985; p.vy = p.vy * 0.98 - 3 * dt; const k = p.l / p.d, s = p.s * (1 + k * 3.4); g.globalAlpha = p.a * Math.min(1, k * 8) * (1 - k); g.drawImage(puff, p.x - s, p.y - s, s * 2, s * 2); } g.globalAlpha = 1;
      sparks = sparks.filter((p) => (p.l += dt) < p.d); g.lineWidth = 2; for (const p of sparks) { p.vy += 900 * dt; p.x += p.vx * dt; p.y += p.vy * dt; g.strokeStyle = `rgba(255,${Math.round(210 - 120 * (p.l / p.d))},120,${1 - p.l / p.d})`; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x - p.vx * 0.025, p.y - p.vy * 0.025); g.stroke(); }
      // the lights: two slow dips, then gone (never faster than about twice a second)
      const L = t < 2.4 ? 0 : t < 2.75 ? 0.35 : t < 3.6 ? 0.04 : t < 3.95 ? 0.42 : t < 5.6 ? 0.08 : 0.08 + clamp((t - 5.6) / 1.7, 0, 1) * 0.6; o.style.setProperty('--dark', L.toFixed(2));
      if (t > 7 || stop.v) return finish();
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  });
}

// The Long Way Home: the game on the 404 page. pull back, let go, and gravity does the steering.
// physics.js moves things, levels.js has the stops and the science, art.js paints. this file is the loop, the controls and the pages.
import { reduce, lite } from '../scripts/lib.js';
import { Sfx } from '../scripts/sfx.js';
import { W, H, VMAX, STEP, at, launch, step } from './physics.js';
import { LEVELS, LOST } from './levels.js';
import { body, rock, pip } from './art.js';

const $ = (id) => document.getElementById(id), cv = $('g-cv'), g = cv.getContext('2d'), face = $('g-face').getContext('2d'), TAU = Math.PI * 2, KEY = 'rr-home', clamp = (v, a, b) => Math.max(a, Math.min(b, v)), show = (id, v) => { $(id).hidden = !v; };
let save = { i: 0, far: 0, bits: {}, paths: {}, tries: 0 }; try { save = { ...save, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { /* private mode */ }
save.i = clamp(save.i | 0, 0, LEVELS.length - 1); const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* private mode */ } };
const count = (m) => [1, 2, 4].filter((b) => (m || 0) & b).length, pieces = () => LEVELS.reduce((n, l) => n + count(save.bits[l.id]), 0);

let vw = 0, vh = 0, D = 1, k = 1, ox = 0, oy = 0, tall = false, state = 'intro', L = LEVELS[save.i], s = null, t = 0, sim = 0, last = 0, fails = 0, hint = false, sky = null, aim = null, pull = null, trail = [], ghosts = [], dust = [], shake = 0, mood = 'calm', wait = 0, lit = 0, from = null;
const S = (x, y) => (tall ? [ox + y * k, oy + (W - x) * k] : [ox + x * k, oy + y * k]), turn = (a) => (tall ? a - Math.PI / 2 : a); // the world stands upright on phones: physics doesn't mind
function layout() {
  vw = innerWidth; vh = innerHeight; D = Math.min(devicePixelRatio || 1, 2); cv.width = Math.round(vw * D); cv.height = Math.round(vh * D); tall = vh > vw * 1.02; const top = vh < 480 ? 50 : 84, foot = vh < 480 ? 58 : 118, w = vw - 24, h = vh - top - foot, a = tall ? H : W, b = tall ? W : H;
  k = Math.min(w / a, h / b); ox = (vw - a * k) / 2; oy = top + (h - b * k) / 2;
}
const stars = Array.from({ length: lite ? 160 : 320 }, () => [Math.random(), Math.random(), 0.4 + Math.random() ** 4 * 1.7, Math.random() * 9]);

/* ---------- drawing ---------- */
const line = (pts) => { g.beginPath(); pts.forEach((p, i) => { const q = S(p[0], p[1]); g[i ? 'lineTo' : 'moveTo'](q[0], q[1]); }); g.stroke(); };
function mesh(T) { // a net stretched over space: it sinks towards anything heavy
  const B = L.bodies.map((b) => [...at(b, T), b.mu, b.R]), bend = (x, y) => { let X = x, Y = y; for (const [bx, by, mu, R] of B) { const dx = bx - x, dy = by - y, r = Math.hypot(dx, dy) + 1, d = Math.min(r * 0.6, (26 * Math.sqrt(mu / 3.4e6) * R * 2) / (r + R * 0.4)); X += (dx / r) * d; Y += (dy / r) * d; } return [X, Y]; };
  g.strokeStyle = '#7FB8FF'; g.lineWidth = 1; g.globalAlpha = 0.17; const q = lite ? 25 : 16.67, X0 = tall ? W - (vh - oy) / k : -ox / k, X1 = tall ? W + oy / k : (vw - ox) / k, Y0 = tall ? -ox / k : -oy / k, Y1 = tall ? (vw - ox) / k : (vh - oy) / k, lo = (v) => Math.floor(v / 50) * 50;
  for (let x = lo(X0); x <= X1 + 50; x += 50) { const p = []; for (let y = lo(Y0); y <= Y1 + 50; y += q) p.push(bend(x, y)); line(p); } for (let y = lo(Y0); y <= Y1 + 50; y += 50) { const p = []; for (let x = lo(X0); x <= X1 + 50; x += q) p.push(bend(x, y)); line(p); } g.globalAlpha = 1;
}
const heat = (v) => { const u = clamp((v / VMAX - 0.3) / 1.2, 0, 1); return `hsl(${205 - 175 * u} 100% ${70 - 6 * u}%)`; }; // slow is blue, fast is amber
function gate(T) {
  const [x, y] = S(...at(L.gate, T)), r = L.gate.r * k, on = !L.beacon || s?.armed, c = on ? '#7be6a0' : '#5f7a8c', p = reduce ? 0.5 : (t * 0.6) % 1;
  if (on) { const l = g.createRadialGradient(x, y, 0, x, y, r * 1.7); l.addColorStop(0, 'rgba(123,230,160,.22)'); l.addColorStop(1, 'rgba(123,230,160,0)'); g.fillStyle = l; g.beginPath(); g.arc(x, y, r * 1.7, 0, TAU); g.fill(); }
  g.strokeStyle = c; g.lineWidth = 3; g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke(); g.lineWidth = 1.2; g.globalAlpha = on ? 1 - p : 0.3; g.beginPath(); g.arc(x, y, r * (on ? 1 - p * 0.75 : 0.7), 0, TAU); g.stroke(); g.globalAlpha = 1;
  tag(x, y + r + 18, L.gate.min ? `Gate · needs ${L.gate.min}× speed` : L.beacon && !on ? 'Gate · second' : L.id === 'earth' ? 'Home' : 'Gate', c);
  if (L.beacon) { const [bx, by] = S(L.beacon[0], L.beacon[1]), q = L.beacon[2] * k; g.strokeStyle = s?.armed ? '#7be6a0' : '#ffd27a'; g.lineWidth = 2; g.setLineDash([7, 7]); g.lineDashOffset = reduce ? 0 : -t * 14; g.beginPath(); g.arc(bx, by, q, 0, TAU); g.stroke(); g.setLineDash([]); tag(bx, tall ? by - q - 10 : by + q + 18, s?.armed ? 'Passed' : 'Pass here first', g.strokeStyle); }
}
function tag(x, y, txt, c) { g.font = '600 13px "Geist Variable",system-ui,sans-serif'; g.textAlign = 'center'; const w = g.measureText(txt).width / 2 + 8; x = clamp(x, w + 4, vw - w - 4); g.fillStyle = 'rgba(4,6,12,.72)'; g.beginPath(); g.roundRect(x - w, y - 13, w * 2, 19, 9); g.fill(); g.fillStyle = c; g.fillText(txt, x, y + 1); }
function bits(mask) { const got = save.bits[L.id] || 0; L.bits.forEach(([x, y], i) => { const [X, Y] = S(x, y), b = 1 << i; if (mask & b) return; const q = (7 + (reduce ? 0 : Math.sin(t * 3 + i * 2))) * Math.max(0.8, k); g.save(); g.translate(X, Y); g.rotate(Math.PI / 4); g.fillStyle = got & b ? 'rgba(255,210,122,.28)' : '#ffd27a'; g.shadowColor = '#ffb347'; g.shadowBlur = got & b ? 0 : 16; g.fillRect(-q, -q, q * 2, q * 2); g.shadowBlur = 0; g.fillStyle = '#04060a'; g.globalAlpha = 0.55; g.fillRect(-q * 0.38, -q * 0.38, q * 0.76, q * 0.76); g.restore(); }); }
function guide() { // where the ship would go
  if (!aim) return; const q = launch(L, aim.a, aim.p), max = hint ? 14 : L.see; let n = 0; g.fillStyle = '#fff';
  while (!q.end && q.t < max) { step(L, q); if (n++ % 11 === 0) { const [x, y] = S(q.x, q.y); g.globalAlpha = hint ? 0.75 : 0.85 * (1 - q.t / max) + 0.08; g.beginPath(); g.arc(x, y, 1.9, 0, TAU); g.fill(); } } g.globalAlpha = 1;
  if (hint && q.end === 'home') { const [x, y] = S(q.x, q.y); tag(x, y - 26, 'That works. Let go!', '#7be6a0'); }
}
function draw(dt) {
  g.setTransform(D, 0, 0, D, 0, 0); g.globalAlpha = 1; g.fillStyle = '#02030a'; g.fillRect(0, 0, vw, vh); if (shake > 0 && !reduce) g.translate((Math.random() - 0.5) * shake * 16, (Math.random() - 0.5) * shake * 16);
  if (sky) { const h = Math.max(vh, vw / 2) * 1.15, w = h * 2, o = (LEVELS.indexOf(L) / LEVELS.length) * (w - vw); g.globalAlpha = 0.5; g.drawImage(sky, -o, -h * 0.07, w, h); }
  g.fillStyle = '#dbe7ff'; for (const [x, y, r, p] of stars) { g.globalAlpha = reduce ? 0.6 : 0.4 + 0.35 * Math.sin(t * (0.5 + r) + p); g.fillRect(x * vw, y * vh, r, r); } g.globalAlpha = 1;
  const T = s ? s.t : 0; mesh(T);
  g.strokeStyle = '#9fb4d0'; g.lineWidth = 1; g.setLineDash([3, 8]); g.globalAlpha = 0.35; // the tracks of things that move
  for (const o of [L.gate, ...L.bodies]) { if (o.orbit) { const [x, y] = S(o.orbit[0], o.orbit[1]); g.beginPath(); g.arc(x, y, o.orbit[2] * k, 0, TAU); g.stroke(); } if (o.vel) line([[o.x, o.y], [o.x + o.vel[0] * 5, o.y + o.vel[1] * 5]]); } g.setLineDash([]); g.globalAlpha = 1;
  gate(T); for (const b of L.bodies) { const [x, y] = S(...at(b, T)); body(g, b, x, y, b.R * k, D, reduce ? 2 : t); }
  (L.rocks || []).forEach((r, i) => { const [x, y] = S(...at(r, T)); rock(g, r, x, y, r.r * k * 1.12, i, reduce ? 1 : t); }); bits(s ? s.bits : 0);
  g.lineWidth = 1.2; g.strokeStyle = '#fff'; ghosts.forEach((p, i) => { g.globalAlpha = 0.07 + 0.06 * i; line(p); }); g.globalAlpha = 1;
  if (trail.length > 1) { g.lineCap = 'round'; g.lineWidth = 3; for (let i = 1; i < trail.length; i++) { const a = trail[i - 1], b = trail[i], p = S(a[0], a[1]), q = S(b[0], b[1]); g.globalAlpha = 0.25 + 0.7 * (i / trail.length); g.strokeStyle = heat(b[2]); g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); g.stroke(); } g.globalAlpha = 1; }
  guide();
  let X = L.start[0], Y = L.start[1], dir = aim ? aim.a : 0, look = [0, 0], m = mood, fire = 0; if (s) { X = s.x; Y = s.y; dir = Math.atan2(s.vy, s.vx); if (!s.end && s.near < 1e9) { const d = Math.min(...L.bodies.map((b) => { const [bx, by] = at(b, s.t); return Math.hypot(bx - X, by - Y) - b.R; })); if (d < 60) m = 'wow'; } fire = s.t < 0.45 ? 1 - s.t : 0; }
  const [px, py] = S(X, Y), a = turn(dir), R = clamp(15 * k, 9, 17); look = [Math.cos(a), Math.sin(a)]; const bob = !s && !reduce ? Math.sin(t * 2) * 3 : 0;
  if (pull) { g.strokeStyle = 'rgba(127,224,255,.55)'; g.lineWidth = 2.5; const q = [px + pull[0], py + pull[1]]; for (const e of [-1, 1]) { g.beginPath(); g.moveTo(px - look[1] * R * 1.5 * e, py + look[0] * R * 1.5 * e); g.lineTo(...q); g.stroke(); } g.fillStyle = '#7fe0ff'; g.beginPath(); g.arc(...q, 6, 0, TAU); g.fill(); }
  if (state === 'aim' && !aim && !reduce) { const p = (t * 0.8) % 1; g.strokeStyle = '#7fe0ff'; g.globalAlpha = 1 - p; g.lineWidth = 2; g.beginPath(); g.arc(px, py, R * 1.9 + p * 22, 0, TAU); g.stroke(); g.globalAlpha = 1; }
  if (aim) tag(px, py + R * 2.5 + 16, `${Math.round(aim.p * 100)}% power`, '#7fe0ff');
  if (!s || !['hole', 'crash', 'rock'].includes(s.end) || state !== 'fail') { const off = px < 0 || py < 0 || px > vw || py > vh; pip(g, off ? clamp(px, 18, vw - 18) : px, off ? clamp(py, 18, vh - 18) : py + bob, off ? 8 : R, { dir: a, mood: m, t, look, fire }); }
  dust = dust.filter((p) => (p.t += dt) < p.l); for (const p of dust) { p.x += p.vx * dt; p.y += p.vy * dt; g.globalAlpha = 1 - p.t / p.l; g.fillStyle = p.c; g.fillRect(p.x - p.r / 2, p.y - p.r / 2, p.r, p.r); } g.globalAlpha = 1;
  const f = face.canvas, z = f.width; face.clearRect(0, 0, z, z); pip(face, z / 2, z * 0.56, z * 0.31, { mood: m, t, look: aim ? look : [Math.sin(t * 0.7) * 0.6, 0], dir: 0 });
}
function burst(x, y, n, c, v = 160) { if (reduce) return; for (let i = 0; i < n; i++) { const a = Math.random() * TAU, q = v * (0.2 + Math.random()); dust.push({ x, y, vx: Math.cos(a) * q, vy: Math.sin(a) * q, t: 0, l: 0.4 + Math.random() * 0.9, r: 1 + Math.random() * 3.5, c: c[i % c.length] }); } }

/* ---------- the flight ---------- */
const say = (x) => { $('g-say').textContent = x; };
const any = (a) => a[Math.floor(Math.random() * a.length)];
const WHY = {
  crash: (b) => any([`I have landed on ${b}. A bit hard.`, `That was ${b}. I’d know it anywhere now.`, `Too close! Give ${b} a little more room.`]), rock: () => any(['Ow. Rock.', 'That one had my name on it. Again?', 'Clonk. Let’s wait for a gap next time.']),
  hole: () => any(['Not even light gets out of there. Good thing there’s another me.', 'I went in. Nobody comes out. Next Pip, please!']), lost: () => any(['It’s very quiet out here. Bring me back?', 'I missed everything. Impressive, really.', 'Too far! Gravity gets weak out here.']), late: () => 'I think I live here now. Let’s try something quicker.', slow: () => 'I reached the gate, but too slowly. Pass closer behind Jupiter to steal more speed.',
};
const NAME = { neptune: 'Neptune', uranus: 'Uranus', saturn: 'Saturn', jupiter: 'Jupiter', ceres: 'Ceres', mars: 'Mars', earth: 'Earth', moon: 'the Moon', hole: 'the black hole' };
function hud() { const i = LEVELS.indexOf(L); $('g-n').textContent = `${i + 1} of ${LEVELS.length}`; $('g-name').textContent = (vw < 760 && L.short) || L.name; const m = (s ? s.bits : 0) | (save.bits[L.id] || 0); $('g-bits').innerHTML = L.bits.map((_, j) => `<i class="${m & (1 << j) ? 'on' : ''}"></i>`).join(''); $('g-bits').setAttribute('aria-label', `${count(m)} of 3 signal pieces`); }
function read() { $('g-read').textContent = !s ? '' : L.id === 'hole' ? `Far away ${s.t.toFixed(1)} s · Pip ${s.clock.toFixed(1)} s` : `Speed ${((s.v || 0) / VMAX).toFixed(2)}×`; }
function load(i, first) { L = LEVELS[i]; save.i = i; save.far = Math.max(save.far, i); keep(); s = aim = pull = null; trail = []; ghosts = []; fails = 0; hint = false; mood = 'calm'; state = 'aim'; lit = 0; ['g-intro', 'g-note', 'g-end'].forEach((x) => show(x, false)); document.documentElement.classList.add('playing'); show('g-help', false); show('g-skip', false); show('g-again', false); say(L.say); hud(); read(); if (!first) Sfx.whoosh(); cv.focus({ preventScroll: true }); }
function go() { if (!aim || aim.p < 0.15) { aim = pull = null; return; } s = launch(L, aim.a, aim.p); trail = [[s.x, s.y, aim.p * VMAX]]; aim = pull = null; state = 'fly'; sim = 0; lit = 0; save.tries++; Sfx.whoosh(); navigator.vibrate?.(14); show('g-again', true); const [x, y] = S(s.x, s.y); burst(x, y, 16, ['#7fe0ff', '#fff'], 90); }
function reset() { if (trail.length > 2) { ghosts.push(trail.filter((_, i) => i % 3 === 0)); if (ghosts.length > 3) ghosts.shift(); } s = aim = pull = null; trail = []; mood = 'calm'; state = 'aim'; show('g-again', false); hud(); read(); }
function ended() {
  const [x, y] = S(s.x, s.y); hud(); read(); show('g-again', false);
  if (s.end === 'home') { state = 'won'; mood = 'happy'; wait = reduce ? 0.3 : 1.1; burst(x, y, 70, ['#7be6a0', '#ffd27a', '#7fe0ff', '#fff'], 230); Sfx.chime(); navigator.vibrate?.([12, 40, 12]); save.bits[L.id] = (save.bits[L.id] || 0) | s.bits; const n = Math.max(1, Math.floor(trail.length / 46)); save.paths[L.id] = trail.filter((_, i) => i % n === 0).map((p) => [Math.round(p[0]), Math.round(p[1])]); save.far = Math.max(save.far, Math.min(LEVELS.length - 1, LEVELS.indexOf(L) + 1)); keep(); say('We did it!'); return; }
  state = 'fail'; mood = 'ouch'; wait = s.end === 'lost' || s.end === 'late' ? 0.7 : 1.05; fails++; if (s.end === 'hole') { Sfx.powerDown(); } else if (s.end === 'crash' || s.end === 'rock') { shake = 0.5; Sfx.thud(0.95, 0); navigator.vibrate?.(40); burst(x, y, 34, ['#ff7a63', '#ffd27a', '#cdd7e6']); }
  say(WHY[s.end](s.hit ? NAME[s.hit.kind] : '')); if (fails >= 3 && !hint) show('g-help', true); if (fails >= 7) show('g-skip', true);
}
let odd = false; // phones draw at half rate while nothing is flying
function frame(n) {
  const dt = Math.min(0.05, (n - (last || n)) / 1000); last = n; t += dt; shake = Math.max(0, shake - dt);
  if (state === 'fly') { sim += dt * 1.3; while (sim > STEP && !s.end) { sim -= STEP; const b = s.bits; step(L, s); if (s.bits !== b) { const [x, y] = S(s.x, s.y); Sfx.note(3 + lit++ * 2); burst(x, y, 18, ['#ffd27a', '#fff'], 120); hud(); } } const q = trail[trail.length - 1]; if (Math.hypot(q[0] - s.x, q[1] - s.y) > 5) trail.push([s.x, s.y, s.v]); read(); if (s.end) ended(); }
  else if (state === 'fail' || state === 'won') { wait -= dt; if (wait <= 0) { if (state === 'fail') reset(); else note(); } }
  if (!(lite && state !== 'fly' && !from && dust.length === 0 && (odd = !odd))) draw(dt * (lite && state !== 'fly' && !from ? 2 : 1)); if (!document.hidden) requestAnimationFrame(frame); else last = 0;
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) { last = 0; requestAnimationFrame(frame); } });

/* ---------- controls: pull back anywhere, or use the arrow keys ---------- */
let pw = 0; const reach = () => clamp(Math.min(vw, vh) * 0.36, 110, 190);
function set(a, p) { aim = { a, p: clamp(p, 0, 1) }; const q = Math.round(aim.p * 12); if (q !== pw) { pw = q; Sfx.tick(); } }
cv.addEventListener('pointerdown', (e) => { if (state !== 'aim' || from) return; from = [e.clientX, e.clientY, e.pointerId]; try { cv.setPointerCapture(e.pointerId); } catch { /* pointer already gone */ } });
cv.addEventListener('pointermove', (e) => { if (!from || e.pointerId !== from[2] || state !== 'aim') return; const dx = e.clientX - from[0], dy = e.clientY - from[1], d = Math.hypot(dx, dy); if (d < 8) { aim = pull = null; return; } const m = Math.min(1, reach() / d); pull = [dx * m, dy * m]; set(tall ? Math.atan2(-dx, dy) : Math.atan2(-dy, -dx), d / reach()); });
const let_go = (e) => { if (!from || e.pointerId !== from[2]) return; from = null; if (e.type === 'pointercancel') { aim = pull = null; return; } if (state === 'aim') go(); };
cv.addEventListener('pointerup', let_go); cv.addEventListener('pointercancel', let_go);
addEventListener('keydown', (e) => {
  if (/^(input|textarea)$/i.test(e.target.tagName) || $('g-log').open || e.ctrlKey || e.metaKey || e.altKey) return; const key = e.key, on = e.target.closest?.('button,a');
  if (state === 'aim' && /^Arrow/.test(key)) { e.preventDefault(); const a = aim || { a: 0, p: 0.5 }, f = e.shiftKey ? 5 : 1.5; pull = null; const spin = key === 'ArrowLeft' ? -1 : key === 'ArrowRight' ? 1 : 0; set(a.a + (spin * f * Math.PI) / 180, a.p + (key === 'ArrowUp' ? 0.02 : key === 'ArrowDown' ? -0.02 : 0)); }
  else if (state === 'aim' && (key === ' ' || key === 'Enter') && !on) { e.preventDefault(); go(); } else if (key.toLowerCase() === 'r' && state === 'fly') reset();
});

/* ---------- pages ---------- */
function note() {
  state = 'note'; const i = LEVELS.indexOf(L), m = count(save.bits[L.id]); $('n-place').textContent = L.name; $('n-idea').textContent = L.idea; $('n-note').textContent = L.id === 'hole' ? `Far away, ${s.t.toFixed(1)} seconds went by. For Pip it was only ${s.clock.toFixed(1)}. The closer you fly, the slower your time runs.` : L.id === 'jupiter' ? `${L.note} You arrived at ${(s.v / VMAX).toFixed(2)} times top speed.` : L.note; $('n-fact').textContent = L.fact;
  $('n-link').hidden = !L.link; if (L.link) { $('n-link').textContent = L.link[0]; $('n-link').href = L.link[1]; } $('n-next').textContent = i === LEVELS.length - 1 ? 'Land' : `Next stop: ${LEVELS[i + 1].name}`; $('n-more').textContent = m < 3 ? `Go back for ${3 - m === 1 ? 'the last piece' : `${3 - m} more pieces`}` : 'Fly it again'; $('n-got').textContent = `${m} of 3 signal pieces`; show('g-note', true); $('n-next').focus({ preventScroll: true });
}
const order = [...LOST].map((c, i) => [c === ' ' ? -1 : (i * 17 + 5) % 41, i]).sort((a, b) => a[0] - b[0]).map((x) => x[1]), message = () => { const n = pieces(), seen = new Set(order.slice(0, Math.round((order.length * n) / 24))); return [...LOST].map((c, i) => (c === ' ' ? ' ' : n === 24 || seen.has(i) ? c : '·')).join(''); };
function home() { state = 'end'; show('g-note', false); const n = pieces(); $('e-stat').textContent = `Eight worlds, ${save.tries} ${save.tries === 1 ? 'launch' : 'launches'}, and nothing but gravity.`; $('e-msg').textContent = message(); $('e-help').textContent = n === 24 ? 'The lost signal, complete.' : `The lost signal, ${n} of 24 pieces. The logbook shows where the others are.`; save.home = true; keep(); show('g-end', true); $('g-end').querySelector('a').focus({ preventScroll: true }); Sfx.power(); say('Home. That was the long way.'); }
$('n-next').addEventListener('click', () => { const i = LEVELS.indexOf(L); if (i === LEVELS.length - 1) home(); else load(i + 1); }); $('n-more').addEventListener('click', () => load(LEVELS.indexOf(L)));
$('g-again').addEventListener('click', () => { if (state === 'fly') { say('Back at the start. Ready when you are.'); reset(); } }); $('g-help').addEventListener('click', () => { hint = true; show('g-help', false); say('Now you can see my whole path. Turn it until it reaches the gate.'); });
$('g-skip').addEventListener('click', () => { const i = LEVELS.indexOf(L); if (i === LEVELS.length - 1) home(); else load(i + 1); });
$('g-start').addEventListener('click', () => load(save.i, true)); $('g-over').addEventListener('click', () => load(0)); if (save.i > 0 || save.home) { $('g-start').textContent = save.home ? 'Fly again' : `Continue: ${LEVELS[save.i].name}`; }
const log = $('g-log'); function logbook() {
  $('l-n').textContent = `${pieces()} of 24 pieces`; $('l-msg').textContent = message(); $('l-list').replaceChildren(...LEVELS.map((l, i) => {
    const li = document.createElement('li'), open = i <= save.far, path = save.paths[l.id], c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 220; c.height = 132; c.setAttribute('aria-hidden', 'true'); li.append(c); x.scale(0.22, 0.22);
    if (open) { for (const b of l.bodies) { x.fillStyle = { neptune: '#4f83e0', uranus: '#a9e0e2', saturn: '#e2c48e', jupiter: '#d9a77c', ceres: '#9a958c', mars: '#d2714a', hole: '#000', earth: '#3f7fc4', moon: '#b9b7b0' }[b.kind]; x.beginPath(); x.arc(b.x, b.y, b.R, 0, TAU); x.fill(); if (b.kind === 'hole') { x.strokeStyle = '#ffb347'; x.lineWidth = 14; x.stroke(); } } x.strokeStyle = '#7be6a0'; x.lineWidth = 7; const [a, b] = at(l.gate, 0); x.beginPath(); x.arc(a, b, l.gate.r, 0, TAU); x.stroke(); if (path) { x.strokeStyle = '#ffd27a'; x.lineWidth = 9; x.lineJoin = 'round'; x.beginPath(); path.forEach((p, j) => x[j ? 'lineTo' : 'moveTo'](p[0], p[1])); x.stroke(); } }
    const d = document.createElement('div'), h = document.createElement('h3'), p = document.createElement('p'), b = document.createElement('button'); h.textContent = path ? l.idea : open ? l.name : 'Not reached yet'; p.textContent = path ? l.fact : open ? 'Fly it to fill this page.' : 'Keep going.'; d.append(h, p); if (open) { b.type = 'button'; b.className = 'btn'; b.textContent = `${l.name} · ${count(save.bits[l.id])} of 3`; b.addEventListener('click', () => { log.close(); load(i); }); d.append(b); } li.append(d); return li; })); log.showModal();
}
document.querySelectorAll('[data-log]').forEach((b) => b.addEventListener('click', logbook)); $('l-x').addEventListener('click', () => log.close()); log.addEventListener('click', (e) => { if (e.target === log) log.close(); });
const want = decodeURI(location.pathname).replace(/\.html$/, ''); if (want !== '/404') { $('g-path').textContent = want.length > 42 ? `${want.slice(0, 40)}…` : want; show('g-where', true); }
if (Sfx.on) import('../scripts/music-bind.js'); addEventListener('sfx:toggle', (e) => { if (e.detail) import('../scripts/music-bind.js'); });
addEventListener('resize', layout); layout(); hud(); $('g-face').width = $('g-face').height = Math.round(56 * D);
try { const w = new Worker(new URL('../scripts/sky.worker.js', import.meta.url), { type: 'module' }); w.onmessage = (e) => { sky = e.data; w.terminate(); }; } catch { /* plain stars */ }
requestAnimationFrame(frame);

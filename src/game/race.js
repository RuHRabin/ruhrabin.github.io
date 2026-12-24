// the race itself, without any drawing: the road, the ships, the rivals and the answer gates. scripts/check-game.mjs runs it in node.
// a ship lives on the road: s is how far along it is, x how far to the right of the middle. units are roughly metres, times seconds.
export const HALF = 13, BASE = 88, DS = 4, WARN = 620; // half the road's width, cruising speed, spacing of the road samples, how early a question appears
const { sin, cos, sqrt, abs, min, max, PI, sign, hypot, exp } = Math, RAD = PI / 180, clamp = (v, a, b) => max(a, min(b, v)), smooth = (t) => t * t * (3 - 2 * t);
export const rng = (seed) => () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const mix = (a, b, k) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], norm = (a) => { const l = hypot(...a); return a.map((v) => v / l); }, dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

export function build(w) {
  let P = [0, 0, 0], T = [0, 0, -1], U = [0, 1, 0], R = [1, 0, 0], s = 0; const pts = [], marks = []; let arc = null;
  w.road.forEach(([len, turn, climb, roll, kind]) => {
    const n = Math.round(len / DS), ramp = min(0.5, 90 / len), area = 1 - ramp, s0 = s; // curves begin and end gently
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5) / n, e = smooth(clamp(min(u, 1 - u) / ramp, 0, 1)) / area, k = (turn * RAD * e) / len, c = (climb * RAD * sin(u * 2 * PI) * 6) / len, r = (roll * RAD * e) / len;
      pts.push({ s, P, T, U, R, k }); if (kind && i === n >> 1) arc = { s: s0, len, k: (turn * RAD) / len / area, P, R, U, side: sign(turn) };
      T = norm(mix(mix(T, R, k * DS), U, c * DS)); U = norm(mix(mix(U, T, -dot(U, T)), R, -r * DS)); R = cross(T, U); P = mix(P, T, DS); s += DS;
    }
    marks.push([s0, s]);
  });
  // lean into the curves
  const lean = pts.map((_, i) => { let a = 0, n = 0; for (let j = max(0, i - 12); j <= min(pts.length - 1, i + 12); j += 3) { a += pts[j].k; n++; } return clamp((a / n) * 190, -0.55, 0.55); });
  pts.forEach((p, i) => { const b = lean[i], c = cos(b), d = sin(b), u = p.U, r = p.R; p.U = [0, 1, 2].map((q) => u[q] * c + r[q] * d); p.R = [0, 1, 2].map((q) => r[q] * c - u[q] * d); });
  const L = s, turnR = 1 / abs(arc.k), big = w.body === 'ceres' ? 0.42 : w.body === 'hole' ? 0.5 : 0.76, world = { P: mix(mix(arc.P, arc.R, arc.side * turnR), arc.U, w.body === 'saturn' ? -14 : -turnR * 0.16), R: turnR * big, U: arc.U, turnR }; // the planet sits in the middle of the long bend
  pts.forEach((p) => { const d = mix(world.P, p.P, -1), l = hypot(...d); p.g = clamp((w.g * dot(d, p.T)) / l * min(1.6, (turnR * 1.25 / l) ** 2), -w.g, w.g); p.d = l; }); // gravity along the road: forwards on the way in, backwards on the way out
  // what lies on the road
  const q = rng(w.id.length * 977 + w.road.length * 31 + w.id.charCodeAt(0)), end = L - 260, gates = [0.27, 0.55, 0.83].map((f) => Math.round((f * L) / DS) * DS), clear = (z, a, b) => gates.every((g) => z < g - a || z > g + b), orbs = [], pads = [], rocks = [];
  for (let z = 260, a = 0; z < end; z += 150 + q() * 90) { if (!clear(z, 90, 40)) continue; a = clamp(a + (q() - 0.5) * 16, -9, 9); const to = clamp(a + (q() - 0.5) * 12, -9.5, 9.5); for (let i = 0; i < 6; i++) orbs.push({ s: z + i * 13, x: a + (to - a) * smooth(i / 5) }); }
  for (let z = 480; z < end; z += 620 + q() * 260) if (clear(z, 140, 60)) pads.push({ s: z, x: (q() - 0.5) * 16 });
  const m = w.rocks || 0; for (let i = 0; i < m; i++) { const z = 380 + ((end - 380) * (i + 0.2 + q() * 0.6)) / m; if (!clear(z, 190, 50)) continue; const r = 1.5 + q() * 1.5, amp = q() < 0.4 ? 2 + q() * 5 : 0; rocks.push({ s: z, x: clamp((q() * 2 - 1) * 10.5, -10.5 + amp, 10.5 - amp), r, amp, f: 0.5 + q() * 0.8, p: q() * 6 }); }
  return { w, pts, L, world, arc, gates, orbs, pads, rocks, marks };
}
export function at(tr, s) { // the road at s: position, direction, up, right, curve, pull
  const f = clamp(s / DS, 0, tr.pts.length - 1.001), i = Math.floor(f), t = f - i, a = tr.pts[i], b = tr.pts[i + 1], l = (k) => [a[k][0] + (b[k][0] - a[k][0]) * t, a[k][1] + (b[k][1] - a[k][1]) * t, a[k][2] + (b[k][2] - a[k][2]) * t], over = s < 0 ? s : s > tr.L - DS * 1.001 ? s - (tr.L - DS * 1.001) : 0, P = l('P'), T = l('T');
  return { P: over ? mix(P, T, over) : P, T, U: l('U'), R: l('R'), k: a.k + (b.k - a.k) * t, g: a.g + (b.g - a.g) * t, d: a.d + (b.d - a.d) * t };
}
export const rockX = (r, t) => r.x + (r.amp ? r.amp * sin(t * r.f + r.p) : 0);
export const gust = (w, t) => { if (!w.wind) return 0; const c = t % 7, k = Math.floor(t / 7); return c > 2.4 && c < 5.2 ? w.wind * sin(((c - 2.4) / 2.8) * PI) * (k % 2 ? -1 : 1) : 0; };

export function create(w, { questions, seed = 1 } = {}) {
  const tr = build(w), q = rng(seed), ship = (i, s, x) => ({ i, s, x, v: 0, vx: 0, energy: 25, turbo: 0, slow: 0, hit: 0, boost: false, finish: 0, gate: 0, q: 0.93 + q() * 0.1 }), qs = (questions || w.q).map((a) => ({ ask: a[0], right: a[1], wrong: a[2], why: a[3], id: a[4], side: q() < 0.5 ? -1 : 1, given: null }));
  return { w, tr, t: 0, me: ship(0, 0, 5), bots: [ship(1, 14, -5), ship(2, 7, 5), ship(3, 21, 0)], qs, orbs: new Uint8Array(tr.orbs.length), clock: 0, ev: [], q, next: -1, place: 4, gust: 0 };
}
function push(R, c, dt, steer, brake) { // moves one ship
  const p = at(R.tr, c.s), w = R.w, on = c.turbo > 0 || c.boost; c.turbo = max(0, c.turbo - dt); c.slow = max(0, c.slow - dt); c.hit = max(0, c.hit - dt);
  const want = (c.top || BASE) * (c.slow > 0 ? 0.62 : 1) * (brake ? 0.55 : 1) + (on ? 48 : 0); c.v += (want - c.v) * (on ? 2.2 : 1.15) * dt + p.g * dt; c.v = max(12, c.v);
  let ax = steer * 150 - p.k * c.v * c.v * 1.05 + gust(w, R.t) * (c.i ? 0.25 : 1); if (w.pull && p.d < R.tr.world.turnR * 1.35) ax += R.tr.arc.side * w.pull * (c.i ? 0.2 : 1); c.vx += ax * dt; c.vx *= exp(-3.4 * dt); c.x += c.vx * dt; c.s += c.v * dt; c.a = p.g;
  c.scrape = false; const e = HALF - 1.9; if (abs(c.x) > e) { c.x = sign(c.x) * e; c.vx *= -0.25; c.v -= 60 * dt; c.scrape = true; }
}
export function step(R, inp, dt) {
  R.t += dt; const me = R.me, tr = R.tr, ev = R.ev; ev.length = 0;
  // you
  me.boost = !!inp.boost && me.energy > 0 && me.s < tr.L; if (me.boost) me.energy = max(0, me.energy - 27 * dt); const s0 = me.s; push(R, me, dt, clamp(inp.steer, -1, 1), inp.brake); const near = (z, a = 2.6) => z > s0 - a && z <= me.s + a;
  tr.orbs.forEach((o, i) => { if (!R.orbs[i] && near(o.s) && abs(o.x - me.x) < 2.9) { R.orbs[i] = 1; me.energy = min(100, me.energy + 4.5); ev.push(['orb', i]); } });
  tr.pads.forEach((o) => { if (near(o.s, 3) && abs(o.x - me.x) < 3.6 && me.pad !== o) { me.pad = o; me.turbo = max(me.turbo, 1); ev.push(['pad']); } });
  tr.rocks.forEach((o) => { if (me.hit <= 0 && near(o.s, o.r + 1.2) && abs(rockX(o, R.t) - me.x) < o.r + 1.5) { me.v *= 0.5; me.hit = 1.1; me.slow = 0.35; me.vx += sign(me.x - rockX(o, R.t) || 1) * 16; ev.push(['rock']); } });
  const G = tr.gates[me.gate]; if (G && me.s >= G) { const z = R.qs[me.gate], side = me.x < 0 ? -1 : 1, ok = side === z.side; z.given = ok; if (ok) { me.energy = min(100, me.energy + 32); me.turbo = max(me.turbo, 2.1); } else me.slow = 1.15; ev.push([ok ? 'right' : 'wrong', me.gate]); me.gate++; }
  // the rivals: they steer around rocks, answer most questions, and stay close enough to race with
  for (const b of R.bots) {
    if (b.s > tr.L + 400) continue; const gap = me.s - b.s; b.top = BASE * R.w.skill * (0.985 + 0.012 * b.i) * (1 + clamp(gap * 0.0012, -0.1, 0.135)); let lane = sin(b.s * 0.0047 + b.i * 2.1) * 7.5; const z = tr.rocks.find((o) => o.s > b.s && o.s < b.s + 95 && abs(rockX(o, R.t) - b.x) < o.r + 3); if (z) lane = rockX(z, R.t) + (rockX(z, R.t) > 0 ? -1 : 1) * (z.r + 5);
    for (const o of [me, ...R.bots]) if (o !== b && abs(o.s - b.s) < 9 && abs(o.x - b.x) < 4) lane = b.x + sign(b.x - o.x || 1) * 5; push(R, b, dt, clamp((lane - b.x) * 0.22 - b.vx * 0.03 + at(tr, b.s).k * b.v * b.v * 0.007, -1, 1));
    const g = tr.gates[b.gate]; if (g && b.s >= g) { b.gate++; if (R.q() < 0.55 + 0.05 * b.i) b.turbo = 1.2; else b.slow = 0.5; } if (b.s >= tr.L && !b.finish) b.finish = R.t;
    if (me.hit <= 0 && abs(b.s - me.s) < 4.2 && abs(b.x - me.x) < 3) { const d = sign(me.x - b.x || 1); me.vx += d * 14; b.vx -= d * 14; if (!me.bump || R.t - me.bump > 0.6) ev.push(['bump']); me.bump = R.t; }
  }
  if (me.s >= tr.L && !me.finish) { me.finish = R.t; ev.push(['finish']); }
  const p = at(tr, me.s); if (!me.finish) R.clock += dt * (R.w.body === 'hole' ? sqrt(max(0.05, 1 - (tr.world.R * 1.7) / p.d)) : 1);
  R.place = 1 + R.bots.filter((b) => (b.finish && (!me.finish || b.finish < me.finish)) || (!me.finish && b.s > me.s)).length;
  R.next = tr.gates[me.gate] !== undefined && tr.gates[me.gate] - me.s < WARN ? me.gate : -1; R.gust = gust(R.w, R.t); return R;
}
export function table(R) { const L = R.tr.L; return [R.me, ...R.bots].map((c) => ({ i: c.i, t: c.finish || R.t + max(0, L - c.s) / max(60, c.v) })).sort((a, b) => a.t - b.t); }

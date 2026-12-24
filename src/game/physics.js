// the physics of The Long Way Home (the game on the 404 page). no drawing here, so the levels can be checked in node.
// the world is 1000 x 600 units. bodies pull with a = mu / r^2, exactly like real gravity; everything moves from the moment of launch.
export const W = 1000, H = 600, VMAX = 300, STEP = 1 / 120, LIMIT = 24, OUT = 130;
const TAU = Math.PI * 2;
// where a body, rock or gate is, t seconds after launch
export function at(o, t) {
  if (o.orbit) { const [cx, cy, r, period, phase] = o.orbit, a = phase + (t / period) * TAU; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; }
  if (o.vel) { const x = o.x + o.vel[0] * t, y = o.y + o.vel[1] * t; return o.wrap ? [x, (((y + 60) % (H + 120)) + H + 120) % (H + 120) - 60] : [x, y]; }
  return [o.x, o.y];
}
export function launch(L, angle, power) { return { x: L.start[0], y: L.start[1], vx: Math.cos(angle) * power * VMAX, vy: Math.sin(angle) * power * VMAX, t: 0, bits: 0, armed: !L.beacon, top: power * VMAX, near: 1e9, clock: 0, end: null }; }
function pull(L, x, y, t) { let ax = 0, ay = 0; for (const b of L.bodies) { const [bx, by] = at(b, t), dx = bx - x, dy = by - y, r2 = dx * dx + dy * dy, k = b.mu / (r2 * Math.sqrt(r2)); ax += dx * k; ay += dy * k; } return [ax, ay]; }
// one step. s.end becomes 'home', 'crash', 'rock', 'hole', 'lost', 'late' or 'slow' (reached the gate below the speed it asks for)
export function step(L, s) {
  if (s.end) return s; const h = STEP; let [ax, ay] = pull(L, s.x, s.y, s.t); s.vx += (ax * h) / 2; s.vy += (ay * h) / 2; s.x += s.vx * h; s.y += s.vy * h; s.t += h; [ax, ay] = pull(L, s.x, s.y, s.t); s.vx += (ax * h) / 2; s.vy += (ay * h) / 2;
  const v = Math.hypot(s.vx, s.vy); s.v = v; if (v > s.top) s.top = v; let slow = 1;
  for (const b of L.bodies) { const [bx, by] = at(b, s.t), d = Math.hypot(bx - s.x, by - s.y); if (d < s.near) s.near = d; if (b.kind === 'hole') slow = Math.sqrt(Math.max(0, 1 - b.R / d)); if (d < b.R + (b.kind === 'hole' ? 0 : 7)) { s.end = b.kind === 'hole' ? 'hole' : 'crash'; s.hit = b; return s; } }
  s.clock += h * slow; // the ship's own clock: it runs slower near a black hole
  for (const r of L.rocks || []) { const [x, y] = at(r, s.t); if (Math.hypot(x - s.x, y - s.y) < r.r + 7) { s.end = 'rock'; return s; } }
  L.bits.forEach(([x, y], i) => { if (!(s.bits & (1 << i)) && Math.hypot(x - s.x, y - s.y) < 24) s.bits |= 1 << i; });
  if (!s.armed && Math.hypot(L.beacon[0] - s.x, L.beacon[1] - s.y) < L.beacon[2]) s.armed = true;
  const [gx, gy] = at(L.gate, s.t); if (s.armed && Math.hypot(gx - s.x, gy - s.y) < L.gate.r) { s.end = L.gate.min && v < L.gate.min * VMAX ? 'slow' : 'home'; return s; }
  if (s.x < -OUT || s.y < -OUT || s.x > W + OUT || s.y > H + OUT) s.end = 'lost'; else if (s.t > LIMIT) s.end = 'late'; return s;
}

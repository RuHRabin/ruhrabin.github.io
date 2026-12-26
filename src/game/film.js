// the camera work: the opening film before a race, the slow finish and the replay behind the results.
// every shot is a function that places the camera: put(position, target, up, field of view).
import { at, HALF } from './race.js';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ease = (t) => t * t * (3 - 2 * t), add = (p, ...m) => { const o = [...p]; for (const [v, k] of m) for (let i = 0; i < 3; i++) o[i] += v[i] * k; return o; }, dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

// the opening: [seconds, shot(u from 0 to 1, tall)]
export function opening(tr, put, star) {
  const a = tr.arc, W = tr.world, big = tr.w.body === 'hole' ? 1.5 : 1;
  return [
    [3.3, (u, tall) => { const p = at(tr, a.s + a.len * (0.3 + 0.16 * u)), d = W.turnR * (tall ? 1.15 : 0.82) * big * (1.12 - 0.12 * ease(u)); put(add(p.P, [p.R, -a.side * d], [p.U, d * (0.3 - 0.2 * u)]), add(W.P, [p.U, W.R * 0.12]), add(p.U, [p.R, 0.1 * (0.5 - u)]), tall ? 72 : 46); }], // the world, wide
    [2.5, (u) => { const s = a.s - 330 + 560 * u * (0.7 + 0.3 * u), p = at(tr, s), q = at(tr, s + 80); put(add(p.P, [p.R, -a.side * 8 * (1 - u)], [p.U, 3.1 + 9 * (1 - ease(u))]), add(q.P, [q.U, 5], [q.R, a.side * 14 * u]), p.U, 72); }], // low and fast along the road
    [2.9, (u, tall) => { const b = star, p = at(tr, b.s + 5.2 - 3.4 * u); const z = tall ? 1.75 : 1.12, o = b.x < 0 ? -1 : 1; put(add(p.P, [p.R, b.x + o * (4.9 - 1.5 * u) * z], [p.U, 1.5 + 0.75 * u], [p.T, (z - 1) * 3]), add(at(tr, b.s).P, [p.R, b.x - 0.2 * o], [p.U, tall ? 0.7 : 0.75]), p.U, tall ? 50 : 42); }], // one rival, close
  ];
}
// the replay: television cameras. c is the ship to follow, n counts the shots, u goes from 0 to 1 within one
export const SHOT = 3.9;
export function television(tr, put, c, n, u, from, tall) {
  const p = at(tr, c.s), me = add(p.P, [p.R, c.x], [p.U, 1.2]), kind = [0, 1, 2, 0, 3, 4][n % 6], side = n % 2 ? 1 : -1;
  if (kind === 0) { const q = at(tr, Math.min(tr.L + 60, from + SHOT * 0.52 * Math.max(70, c.v))), e = add(q.P, [q.R, side * (HALF + 7)], [q.U, 2.6 + (n % 3) * 2.4]), d = dist(e, me); put(e, me, q.U, clamp((2 * Math.atan((tall ? 13 : 8) / d) * 180) / Math.PI, 12, 74)); } // beside the road, zooming as it comes and goes
  else if (kind === 1) { const q = at(tr, c.s + 10.5 - 2 * u); put(add(q.P, [q.R, c.x * 0.8 + side * 2.6], [q.U, 2.1]), add(me, [p.T, -4]), q.U, tall ? 66 : 54); } // ahead, looking back
  else if (kind === 2) { const q = at(tr, c.s - 10 + 12 * u); put(add(q.P, [q.R, side * (30 - 8 * u)], [q.U, 17 - 5 * u]), add(me, [p.T, tall ? 3 : 5]), q.U, tall ? 64 : 48); } // from a helicopter
  else if (kind === 3) { const q = at(tr, c.s - 1.4 + 2.6 * u); put(add(q.P, [q.R, c.x - tr.arc.side * 6.2], [q.U, 1.5]), add(me, [p.R, tr.arc.side * 2], [p.T, 1.5]), q.U, tall ? 70 : 52); } // wing to wing, the world behind
  else { const q = at(tr, c.s - 9 - 2 * u); put(add(q.P, [q.R, c.x * 0.9 + side * 1.6], [q.U, 1.9]), add(me, [p.T, 26], [p.U, 1.4]), q.U, tall ? 80 : 68); } // low behind
}

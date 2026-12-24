// checks the races of the 404 game: every road is drivable, a good driver wins, a careless one doesn't, and the rocks always leave a way through.
import { WORLDS } from '../src/game/worlds.js';
import { create, step, table, at, rockX, HALF, build } from '../src/game/race.js';
let bad = 0;
function drive(w, { answers, boost, wobble, seed }) { // a simple driver
  const R = create(w, { seed }); const dt = 1 / 60; let k = 0, scrape = 0, hits = 0; while (!R.me.finish && R.t < 200) {
    const m = R.me, tr = R.tr; let to = 0; const o = tr.orbs.find((a, i) => !R.orbs[i] && a.s > m.s + 6 && a.s < m.s + 110); if (o) to = o.x; if (R.next >= 0 && tr.gates[m.gate] - m.s < 330) to = R.qs[m.gate].side * (answers > ((seed * 7 + m.gate * 13) % 10) / 10 ? 1 : -1) * 6.5;
    const z = tr.rocks.find((a) => a.s > m.s && a.s < m.s + 100 && Math.abs(rockX(a, R.t + (a.s - m.s) / m.v) - m.x) < a.r + 3.4); if (z) { const c = rockX(z, R.t + (z.s - m.s) / m.v); to = c + (c > 0 ? -1 : 1) * (z.r + 5); } to += Math.sin(R.t * 1.3 + seed) * wobble;
    step(R, { steer: (to - m.x) * 0.3 - m.vx * 0.05 + at(tr, m.s).k * m.v * m.v * 0.007, boost: boost && m.energy > 25 && R.t > 3 && Math.abs(at(tr, m.s).k) < 0.004 }, dt); if (m.scrape) scrape++; hits += R.ev.filter((e) => e[0] === 'rock').length; k++;
  } return { t: R.me.finish, place: table(R).findIndex((c) => c.i === 0) + 1, hits, scrape: Math.round((100 * scrape) / k), clock: R.clock, L: R.tr.L };
}
for (const w of WORLDS) {
  const S = [1, 2, 3, 4, 5, 6, 7, 8], good = S.map((seed) => drive(w, { answers: 1, boost: true, wobble: 0.5, seed })), mid = S.map((seed) => drive(w, { answers: 0.6, boost: true, wobble: 3, seed })), poor = S.map((seed) => drive(w, { answers: 0.3, boost: false, wobble: 5, seed })), avg = (a, k) => a.reduce((s, r) => s + r[k], 0) / a.length;
  const tr = build(w), low = Math.min(...tr.pts.map((p) => p.d)), clear = low - tr.world.R, ok = avg(good, 'place') < 1.7 && avg(mid, 'place') < 3 && avg(poor, 'place') > 2.4 && clear > 22 && avg(good, 't') > 30 && avg(good, 't') < 75 && good.every((r) => r.t); if (!ok) bad++;
  console.log(ok ? 'ok ' : 'BAD', w.id.padEnd(8), `${Math.round(tr.L)} m, good ${avg(good, 't').toFixed(1)} s place ${avg(good, 'place').toFixed(1)}, middling ${avg(mid, 't').toFixed(1)} s place ${avg(mid, 'place').toFixed(1)}, careless ${avg(poor, 't').toFixed(1)} s place ${avg(poor, 'place').toFixed(1)}, hits ${avg(good, 'hits').toFixed(1)}/${avg(poor, 'hits').toFixed(1)}, off the edge ${avg(good, 'scrape')}/${avg(poor, 'scrape')}%, ${Math.round(clear)} m above the surface, R ${Math.round(tr.world.R)}`);
}
process.exit(bad ? 1 : 0);

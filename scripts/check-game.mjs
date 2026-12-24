// checks that every stop of the 404 game can be won, and won with all three pieces. run: node scripts/check-game.mjs
import { LEVELS } from '../src/game/levels.js';
import { launch, step } from '../src/game/physics.js';
let bad = 0;
for (const L of LEVELS) {
  let n = 0, win = 0, all = 0, best = null;
  for (let d = 0; d < 360; d += 1.5) for (let p = 0.2; p <= 1.001; p += 0.025) { const s = launch(L, (d * Math.PI) / 180, p); while (!s.end) step(L, s); n++; if (s.end === 'home') { win++; if (s.bits === 7) { all++; best = best || [d, +p.toFixed(3)]; } } }
  const ok = win / n > 0.004 && all > 1; if (!ok) bad++; console.log(ok ? 'ok ' : 'BAD', L.id.padEnd(8), `${((100 * win) / n).toFixed(1)}% of launches arrive, ${all} with all pieces, e.g. ${JSON.stringify(best)}`);
}
process.exit(bad ? 1 : 0);

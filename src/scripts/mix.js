// the last stage before the speakers. on its own so it can also be rendered offline and measured.
// phones: roll off the bass a small speaker can only rattle at, glue the level gently, then a limiter that catches peaks.
// everything after the limiter is unity gain or less, so nothing can clip.
const curve = () => { const n = 2049, c = new Float32Array(n); for (let i = 0; i < n; i++) { const x = (i / (n - 1)) * 2 - 1, a = Math.abs(x); c[i] = Math.sign(x) * (a < 0.7 ? a : 0.7 + 0.25 * Math.tanh((a - 0.7) / 0.25)); } return c; }; // straight up to 0.7, then a soft knee that never passes 0.95
const dyn = (ac, th, ra, kn, at, re) => { const c = ac.createDynamicsCompressor(); c.threshold.value = th; c.ratio.value = ra; c.knee.value = kn; c.attack.value = at; c.release.value = re; return c; };
export function createMix(ac, phone) {
  const input = ac.createGain(), limit = dyn(ac, -5, 20, 2, 0.002, 0.25), safe = ac.createWaveShaper(); safe.curve = curve();
  let n = input; const add = (x) => { n.connect(x); n = x; };
  if (phone) {
    const filter = (type, f, q, g = 0) => { const b = ac.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; b.gain.value = g; return b; };
    input.gain.value = 0.95; add(filter('highpass', 260, 0.54)); add(filter('highpass', 260, 1.31)); add(filter('highshelf', 5200, 0.7, -3)); // two gentle high-passes make one clean 24 dB slope
    add(dyn(ac, -26, 6, 24, 0.008, 0.45)); const trim = ac.createGain(); trim.gain.value = 0.72; add(trim); // slow release, so the level doesn't wobble with the waveform; the trim leaves the limiter idle except for real peaks
  } else { input.gain.value = 0.9; add(dyn(ac, -20, 4, 30, 0.003, 0.2)); }
  add(limit); add(safe); safe.connect(ac.destination); return input;
}

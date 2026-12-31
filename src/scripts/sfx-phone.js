// the phone sound set. phone speakers are silent below about 300 Hz and harsh around 3 kHz, so nothing here is a scaled-down desktop sound:
// everything is glass, wood and air between 400 Hz and 2.5 kHz, short, and in one key. each tap plays the next note of a small melody.
// Android phones vibrate on the big moments only: a motor running under every tap made the notes sound rattly.
const NOTES = [659.25, 783.99, 880, 1046.5, 1174.66, 1046.5, 880, 783.99]; // A minor pentatonic, up and back down
export function phoneSounds({ noise, tone, R, on }) {
  let step = 0, lastTick = 0; const buzz = (p) => { if (on()) try { navigator.vibrate?.(p); } catch { /* not allowed */ } };
  const glass = (f, g = 0.12, at = 0, d = 0.5) => { tone({ f, d, g, at, atk: 0.003, verb: 0.35 }); tone({ f: f * 2.76, d: d * 0.35, g: g * 0.28, at, atk: 0.002 }); tone({ f: f * 5.4, d: 0.05, g: g * 0.12, at }); }; // the overtones of a struck bar
  const wood = (f, g = 0.16, at = 0) => { tone({ f, to: f * 0.82, d: 0.07, g, at, type: 'triangle' }); noise({ d: 0.014, f: f * 3, q: 1.6, g: g * 0.4, at }); };
  const air = (from, to, d, g = 0.09) => noise({ d, f: from, to, q: 1.1, g, atk: d * 0.35, verb: 0.25 });
  // low sounds are built from harmonics: the ear fills in the missing bass on its own
  const deep = (f, d, g) => [3, 4, 5, 6].forEach((k, i) => tone({ f: f * k, to: f * k * 0.7, d: d * (1 - i * 0.12), g: g / (i + 1), type: 'triangle' }));
  const tick = () => { const n = performance.now(); if (n - lastTick < 28) return; lastTick = n; wood(R(900, 1150), 0.09); };
  return {
    keyDown(k) { if (!on() || !k) return; if (k === 'Enter') { wood(620, 0.16); return; } if (k === 'Backspace') { wood(720, 0.08); return; } if (k.length === 1 || k === 'Unidentified' || k === 'Process') tick(); }, // phone keyboards don't say which key it was
    keyUp() {}, key() { tick(); }, enter() { wood(620, 0.14); glass(1318.5, 0.05, 0.05, 0.3); },
    click() { glass(NOTES[step++ % NOTES.length], 0.13, 0, 0.42); }, hover() {}, hdd() { wood(R(700, 1300), 0.07); },
    power() { [440, 659.25, 880, 1318.5].forEach((f, i) => glass(f, 0.1, i * 0.07, 0.8)); buzz([10, 40, 10]); }, chime() { [880, 1318.5, 1760].forEach((f, i) => glass(f, 0.12 / (i + 1), i * 0.1, 1.1)); }, reply() { glass(987.77, 0.07, 0, 0.3); glass(1318.5, 0.08, 0.08, 0.45); },
    whoosh() { air(500, 2600, 0.55, 0.13); air(2600, 800, 0.4, 0.05); buzz(14); }, meteor() { air(2600, 900, 0.5, 0.025); }, winClose() { wood(560, 0.15); air(1600, 600, 0.16, 0.05); buzz(10); }, winMin() { glass(880, 0.08); glass(659.25, 0.08, 0.07); }, winMax() { glass(659.25, 0.08); glass(880, 0.08, 0.07); },
    tick() { glass(R(1500, 1700), 0.035, 0, 0.12); }, chapter() { const a = NOTES[step % 5]; glass(a, 0.055, 0, 0.7); glass(a * 1.5, 0.035, 0.09, 0.7); },
    boom() { deep(110, 0.9, 0.2); air(1800, 420, 0.7, 0.16); glass(1760, 0.06, 0.05, 1.2); buzz([30, 30, 60]); }, wind() {},
    rumble(d) { for (let t = 0; t < d; t += 0.16) { const k = Math.sin((Math.PI * t) / d); noise({ d: 0.3, f: R(380, 620), q: 0.8, g: 0.05 + 0.2 * k, at: t }); if (Math.random() < 0.4 * k) wood(R(420, 800), 0.18 * k, t); } buzz([40, 500, 90, 60, 160, 50, 220, 50, 260, 60, 180]); },
    thud(v, pan) { noise({ d: 0.18, f: 420 + v * 380, to: 300, q: 0.9, g: 0.08 + v * 0.16, pan }); if (v > 0.5) wood(R(420, 700), 0.16 * v); if (v > 0.8) buzz(18); }, powerDown() { deep(150, 0.7, 0.14); air(1600, 420, 0.6, 0.07); buzz(60); },
  };
}
// quiet air and far-away glass instead of the desktop's deep drone. only open intervals: two notes a step apart beat against each other and buzz on a small speaker
export function phoneAmbience(ac, out, { glassNote }) {
  const nodes = []; [[329.63, 0.01], [440, 0.008], [659.25, 0.004]].forEach(([f, v], i) => { const o = ac.createOscillator(), g = ac.createGain(), l = ac.createOscillator(), a = ac.createGain(); o.frequency.value = f; g.gain.value = v; l.frequency.value = 0.05 + i * 0.023; a.gain.value = v * 0.7; l.connect(a); a.connect(g.gain); o.connect(g); g.connect(out); o.start(); l.start(); nodes.push(o, l); });
  return { nodes, every: () => glassNote([1318.5, 1567.98, 1760, 2093][Math.floor(Math.random() * 4)]) };
}

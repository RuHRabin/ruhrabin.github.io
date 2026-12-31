// connects the music engine to the page: sound toggle, loader reveal, volume and the terminal / palette commands.
import { SC, state, root } from './lib.js';
import { audioHandle, Sfx } from './sfx.js';
import { createMusic } from './music.js';

let m = null, wanted = true, vol = 0.8, soundOn = false;
function ensure() {
  const h = audioHandle(); if (!h || !h.live) return null; // starts on sfx:live, once the audio clock runs
  if (!m || m.ac !== h.ac) { m = createMusic(h.ac, h.out, h.rv, () => ({ p: SC.p, vel: Math.min(SC.vel, 4), warp: state.warp }), h.phone); m.volume(vol); }
  if (h.samples.music && h.samples.music[0]) m.useSample(h.samples.music[0]);
  return m;
}
function sync() { if (!soundOn) { m?.stop(); return; } const mm = ensure(); if (!mm) return; if (soundOn && wanted) mm.start(!root.classList.contains('boot')); else mm.stop(); }
addEventListener('sfx:toggle', (e) => { soundOn = !!e.detail; sync(); });
if (Sfx.on) { soundOn = true; sync(); } // sound was restored from the previous page before this module loaded
addEventListener('sfx:live', sync);
addEventListener('boot:done', () => { if (m) m.open(); });
export function set(d) {
  if (typeof d.on === 'boolean') wanted = d.on;
  if (typeof d.volume === 'number') { vol = Math.max(0, Math.min(1, d.volume)); if (m) m.volume(vol); }
  sync();
}
window.__musicRunning = () => !!(m && m.running); // tiny hook so tests can check if music is playing

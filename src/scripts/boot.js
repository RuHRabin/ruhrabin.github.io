// loader controller. the picture is in bootfx.js and runs in a web worker; this file handles progress, sound, skipping and the fall
// through the horizon: the page (and the 3D scene's own jump) starts underneath while the hole opens.
import { $, root, reduce } from './lib.js';
import { Sfx, syncSnd } from './sfx.js';
import { loaderEngine } from './bootfx.js';

const el = $('#boot'), off = !el || !root.classList.contains('boot') || reduce;
const WEIGHT = { fonts: 0.08, engine: 0.3, galaxy: 0.22, shaders: 0.3, sys: 0.1 }, prog = {}, t0 = performance.now(), sr = $('#bsr'), num = $('#bnum'), lab = $('#blab');
let target = 0, shown = 0, formed = false, skipped = false, mark = 0, onReveal = null, fx = null, cv = !off && $('#bootfx');

const onMsg = (m) => {
  if (m.t === 'st') { shown = m.shown; formed = m.formed; const v = Math.round(shown * 100); if (num && num.textContent !== String(v)) num.textContent = v; if (v >= mark + 10) { mark = v - (v % 10); if (sr) sr.textContent = 'Loading ' + mark + '%'; Sfx.tick(); } }
  else if (m.t === 'reveal' && onReveal) onReveal(); else if (m.t === 'err') console.warn('loader shader:', m.v);
};
const size = () => ({ t: 'size', w: innerWidth, h: innerHeight });
function onMain(c) { const e = loaderEngine(c, onMsg); fx = { send: (m) => e.msg(m), close: () => e.msg({ t: 'close' }) }; } // plan B: the same engine on the main thread
function startFx() {
  if (typeof Worker !== 'undefined' && 'transferControlToOffscreen' in cv) {
    try {
      const url = URL.createObjectURL(new Blob(['const E=' + loaderEngine.toString() + ';let e=null;onmessage=function(v){var m=v.data;if(m.t==="init")e=E(m.cv,function(r){postMessage(r)});else if(e)e.msg(m)};'], { type: 'text/javascript' })), w = new Worker(url), oc = cv.transferControlToOffscreen();
      w.onmessage = (e) => onMsg(e.data); w.onerror = () => { w.terminate(); const n = cv.cloneNode(false); cv.replaceWith(n); cv = n; onMain(n); fx.send(size()); fx.send({ t: 'p', v: target }); };
      w.postMessage({ t: 'init', cv: oc }, [oc]); fx = { send: (m) => w.postMessage(m), close: () => { w.terminate(); URL.revokeObjectURL(url); } }; return;
    } catch { /* the main thread takes over below */ }
  }
  onMain(cv);
}
const skip = () => { skipped = true; fx?.send({ t: 'skip' }); };
if (!off) {
  el.classList.add('on'); startFx(); fx.send(size()); addEventListener('resize', () => fx?.send(size()));
  const cb = $('#bsnd'); if (cb) { cb.checked = Sfx.on; cb.addEventListener('change', () => { Sfx.set(cb.checked); syncSnd(); if (cb.checked) Sfx.power(); }); }
  let seen = false; try { seen = localStorage.getItem('rr-seen') === '1'; } catch { /* private mode */ } if (seen) skip(); // returning visitors get the short version
  $('#bskip')?.addEventListener('click', skip); document.addEventListener('keydown', (e) => { if (root.classList.contains('boot') && (e.key === 'Escape' || e.key === 'Enter')) skip(); });
  setTimeout(() => root.classList.remove('boot'), 20000); // never leave the loader up forever
}
const until = (fn) => new Promise((res) => { (function w() { if (fn()) res(); else setTimeout(w, 30); })(); });
const sum = () => { let t = 0; for (const k in WEIGHT) t += WEIGHT[k] * (prog[k] || 0); target = Math.max(target, t); fx?.send({ t: 'p', v: target }); };
export const Loader = {
  begin(id, text) { prog[id] = prog[id] || 0; if (!off && lab) lab.textContent = text; },
  progress(id, f) { prog[id] = Math.max(prog[id] || 0, Math.min(1, f)); sum(); },
  done(id) { prog[id] = 1; sum(); },
  async finish() {
    if (off) { root.classList.remove('boot'); el?.remove(); return; }
    for (const k in WEIGHT) prog[k] = 1; sum(); if (lab) lab.textContent = 'Crossing the horizon';
    await until(() => shown >= 0.995 && formed && (skipped || performance.now() - t0 > 1500));
    Sfx.boom(); const open = new Promise((r) => { onReveal = r; setTimeout(r, 2500); }); el.classList.add('dive'); fx.send({ t: 'ignite', skip: skipped }); await open;
    try { localStorage.setItem('rr-seen', '1'); } catch { /* private mode */ }
    Sfx.chime(); root.classList.remove('boot'); setTimeout(() => { el.classList.add('out'); }, skipped ? 500 : 850); setTimeout(() => { fx.close(); fx = null; el.remove(); }, skipped ? 900 : 1500);
  },
};
// the way back in: plays the fall again, for whoever solves the mission in the terminal
export async function fall() {
  if (reduce) return; const c = document.createElement('canvas'); c.className = 'fallfx'; document.body.append(c); let done; const p = new Promise((r) => { done = r; }), e = loaderEngine(c, (m) => { if (m.t === 'st' && m.formed) e.msg({ t: 'ignite' }); if (m.t === 'reveal') done(); });
  e.msg({ t: 'p', v: 1 }); e.msg(size()); setTimeout(done, 9000); await p; setTimeout(() => { e.msg({ t: 'close' }); c.remove(); }, 1500);
}

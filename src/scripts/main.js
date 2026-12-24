// home page. only what the first screen needs loads now; the terminal, SIG, the command palette, music and the collapse
// arrive when someone goes near them.
import { $, reduce, lite, state } from './lib.js';
import { Sfx } from './sfx.js';
import './ui.js';
import './windows.js';
import './smooth.js';
import './scroll.js';
import { Loader } from './boot.js';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
function webgl2() { try { const g = document.createElement('canvas').getContext('webgl2'); g?.getExtension('WEBGL_lose_context')?.loseContext(); return !!g; } catch { return false; } }
const conn = navigator.connection || {}, want3d = !lite && !reduce && !conn.saveData && (navigator.deviceMemory || 8) >= 2 && webgl2();
let scene = null;

/* ---------- parts that load on demand ---------- */
const near = (sel, load, margin = '120% 0px') => { const e = $(sel); if (!e) return; const io = new IntersectionObserver((en) => { if (en[0].isIntersecting) { io.disconnect(); load(); } }, { rootMargin: margin }); io.observe(e); };
near('#terminal', () => import('../terminal/ui.js')); near('#archive', () => import('./ascii.js'));
const once = (load) => { let p; return () => (p = p || load()); };
const palette = once(() => import('./palette.js')), sig = once(() => import('./sig.js')), music = once(() => import('./music-bind.js'));
const typing = (t) => /^(input|textarea|select)$/i.test(t.tagName || '') || t.isContentEditable; let pal = false;
document.addEventListener('keydown', (e) => { if (pal) return; if (((e.key === 'k' || e.key === 'K') && (e.ctrlKey || e.metaKey)) || (e.key === '/' && !typing(e.target))) { e.preventDefault(); pal = true; palette().then((m) => m.open()); } });
$('#kbd')?.addEventListener('click', () => { if (!pal) { pal = true; palette().then((m) => m.open()); } });
let helper = false; document.addEventListener('click', (e) => { if (!helper && e.target.closest?.('[data-sig]')) { helper = true; sig().then((m) => m.open(true)); } });
if (Sfx.on) music(); addEventListener('sfx:toggle', (e) => { if (e.detail) music(); }); addEventListener('music:set', (e) => { if (!e.again) music().then((m) => m.set(e.detail || {})); });

/* ---------- start ---------- */
(async function start() {
  const engine = want3d ? import('./scene3d.js') : null; engine?.catch(() => {});
  let sky = null; if (want3d) { try { sky = new Promise((ok, no) => { const w = new Worker(new URL('./sky.worker.js', import.meta.url), { type: 'module' }); w.onmessage = (e) => { ok(e.data); w.terminate(); }; w.onerror = no; }); sky.catch(() => {}); } catch { sky = null; } } // the Milky Way is painted in a worker while the engine downloads
  Loader.begin('fonts', 'Setting the type'); await Promise.race([document.fonts ? document.fonts.ready : 0, sleep(1200)]); Loader.done('fonts');
  if (want3d) {
    try {
      Loader.begin('engine', 'Folding space'); const m = await engine; Loader.done('engine');
      Loader.begin('galaxy', 'Lighting 9,000 stars'); await m.init((p) => Loader.progress('galaxy', p), sky); Loader.done('galaxy');
      Loader.begin('shaders', 'Building the Earth'); await m.warmup(); Loader.done('shaders'); if (m.ok()) scene = m; else throw new Error('shader compile failed');
    } catch (e) { console.warn('3D disabled, using 2D space:', e); $('#gl')?.remove(); }
  }
  Loader.begin('sys', 'Almost there');
  if (!scene && lite) { const go = () => import('./space.js').then(() => { state.warp = 1; }); addEventListener('load', () => ('requestIdleCallback' in window ? requestIdleCallback(go, { timeout: 2500 }) : setTimeout(go, 1200)), { once: true }); } // phones draw the sky once the page is idle
  else if (!scene) await import('./space.js');
  Loader.done('sys'); await Loader.finish(); if (scene) scene.jump(); else state.warp = 1; window.dispatchEvent(new Event('boot:done'));
})();
// the stars that turn into each project
near('#selected', () => { const go = () => import('../art/stage.js').then((m) => m.stage($('#stars'), { reduce, lite })); if (document.documentElement.classList.contains('boot')) addEventListener('boot:done', () => setTimeout(go, 1200), { once: true }); else ('requestIdleCallback' in window ? requestIdleCallback(go, { timeout: 1500 }) : setTimeout(go, 300)); }, '90% 0px');
// the reward for restoring the lost signal
addEventListener('wormhole', async () => { Sfx.boom(); await (await import('./hole.js')).fall(); if (window.__lenis) window.__lenis.scrollTo(0, { immediate: true, force: true }); else scrollTo({ top: 0, behavior: 'instant' }); if (scene) scene.jump(); else state.warp = 1; Sfx.chime(); });

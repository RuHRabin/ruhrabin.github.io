import { reduce, lite, state } from './lib.js';
import './sfx.js';
import './music-bind.js';
import './ui.js';
import './windows.js';
import './ascii.js';
import './terminal.js';
import './sig.js';
import './palette.js';
import './smooth.js';
import './scroll.js';
import { Loader } from './boot.js';
import { stage } from '../art/stage.js';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
function webgl2() { try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; } }
const conn = navigator.connection || {};
const want3d = !lite && !reduce && !conn.saveData && (navigator.deviceMemory || 8) >= 2 && webgl2();

(async function start() {
  let scene = null;
  const enginePromise = want3d ? import('./scene3d.js') : null; // start downloading the ~150 kB (gzipped) 3D engine now, while we wait for the font
  if (enginePromise) enginePromise.catch(() => {});
  Loader.begin('fonts', 'Loading typefaces');
  await Promise.race([document.fonts ? document.fonts.ready : 0, sleep(1800)]);
  Loader.done('fonts');
  if (want3d) {
    try {
      Loader.begin('engine', 'Loading 3D engine');
      const m = await enginePromise; Loader.done('engine');
      Loader.begin('galaxy', 'Baking the Milky Way');
      await m.init((p) => Loader.progress('galaxy', p)); Loader.done('galaxy');
      Loader.begin('shaders', 'Compiling shaders');
      await m.warmup(); Loader.done('shaders');
      if (m.ok()) scene = m; else throw new Error('shader compile failed');
    } catch (e) { console.warn('3D disabled, using 2D space:', e); const gl = document.getElementById('gl'); if (gl) gl.remove(); }
  }
  Loader.begin('sys', 'Starting systems');
  if (!scene && lite) { // phones: draw the 2D sky once the page is idle, so it never competes with the first paint
    const go = () => import('./space.js').then(() => { state.warp = 1; });
    addEventListener('load', () => ('requestIdleCallback' in window ? requestIdleCallback(go, { timeout: 2500 }) : setTimeout(go, 1200)), { once: true });
  } else if (!scene) await import('./space.js');
  Loader.done('sys');
  await Loader.finish();
  if (scene) scene.jump(); else state.warp = 1;
  window.dispatchEvent(new Event('boot:done'));
})();

// the stars that turn into each project start once the page is up, so they never compete with the loader
const starMap = () => stage(document.getElementById('stars'), { reduce, lite });
if (document.documentElement.classList.contains('boot')) addEventListener('boot:done', () => setTimeout(starMap, 1500), { once: true }); else addEventListener('load', () => setTimeout(starMap, 200), { once: true });
if (document.readyState === 'complete' && !document.documentElement.classList.contains('boot')) starMap();

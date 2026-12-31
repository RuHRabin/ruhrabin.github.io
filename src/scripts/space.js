// starts the 2D space background and keeps it in step with the page. the drawing itself is in space-core.js.
import { $, reduce, SC, state, lite } from './lib.js';
import { Sfx } from './sfx.js';

const cv = $('#space'), inner = document.documentElement.dataset.page !== 'home', env = { W: innerWidth, H: innerHeight, dpr: devicePixelRatio || 1, inner, reduce, phone: lite, base: new URL(import.meta.env.BASE_URL || '/', location.href).href, pics: !(navigator.connection || {}).saveData };
let worker = null, local = null;
if (cv.transferControlToOffscreen && 'OffscreenCanvas' in window) try { worker = new Worker(new URL('./space.worker.js', import.meta.url), { type: 'module' }); const off = cv.transferControlToOffscreen(); worker.postMessage({ cv: off, env, SC: { y: SC.y, p: SC.p, vel: 0 } }, [off]); worker.onmessage = (e) => { if (e.data === 'meteor') Sfx.meteor(); }; } catch { worker = null; }

if (worker) {
  let warp = state.warp, sent = '', still = 0, raf = 0, last = 0, at = null;
  // tells the worker where the page is, only while something is changing
  function tell(n) {
    const dt = Math.min(0.05, (n - (last || n)) / 1000); last = n; warp = Math.max(0, warp - dt * 0.5);
    const m = {}, k = SC.y.toFixed(1) + '|' + SC.p.toFixed(4) + '|' + SC.vel.toFixed(2); if (k !== sent) { sent = k; m.sc = [SC.y, SC.p, SC.vel]; } if (at) { m.at = at; at = null; }
    if (m.sc || m.at) { worker.postMessage(m); still = 0; } else still++;
    raf = still < 40 || warp > 0 ? requestAnimationFrame(tell) : 0; if (!raf) last = 0;
  }
  const wake = () => { still = 0; if (!raf) raf = requestAnimationFrame(tell); };
  Object.defineProperty(state, 'warp', { get: () => warp, set: (v) => { if (v > warp) worker.postMessage({ warp: v }); warp = v; wake(); } }); if (warp) worker.postMessage({ warp });
  addEventListener('scroll', wake, { passive: true }); wake();
  if (!reduce) addEventListener('pointermove', (e) => { at = [(e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1]; wake(); }, { passive: true });
  addEventListener('resize', () => worker.postMessage({ size: [innerWidth, innerHeight, devicePixelRatio || 1] }));
  document.addEventListener('visibilitychange', () => worker.postMessage({ hidden: document.hidden }));
} else {
  import('./space-core.js').then(({ space }) => {
    local = space(cv, { ...env, SC, state, canvas: (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h }), meteor: () => Sfx.meteor() });
    addEventListener('scroll', () => local.wake(), { passive: true }); addEventListener('resize', () => local.size(innerWidth, innerHeight, devicePixelRatio || 1));
    if (!reduce) addEventListener('pointermove', (e) => local.point((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1), { passive: true });
    document.addEventListener('visibilitychange', () => local.hide(document.hidden));
  });
}

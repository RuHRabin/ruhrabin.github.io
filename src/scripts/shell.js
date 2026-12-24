// the shell shared by the inner pages (/work and the /projects case studies): space background, skin switch, clock,
// nav highlight, mobile menu and scroll progress. the home page has its own, richer version in main.js and ui.js.
import { $, $$, reduce, lite, root, SC, state, lockScroll } from './lib.js';
import { Sfx } from './sfx.js';
import { stage } from '../art/stage.js';

// the 2D space background: right away on desktop, after the page is idle on phones so the cards paint first
if (!$('#space')) { /* the atlas paints its own sky */ } else if (!lite) import('./space.js');
else addEventListener('load', () => { const go = () => import('./space.js'); 'requestIdleCallback' in window ? requestIdleCallback(go, { timeout: 2500 }) : setTimeout(go, 1200); }, { once: true });
// same-page view transition; if the page-to-page transition is still playing, the browser skips this one and just runs fn
export const vt = (fn) => {
  if (!document.startViewTransition || reduce) return fn();
  const t = document.startViewTransition(fn); [t.ready, t.finished, t.updateCallbackDone].forEach((p) => p && p.catch(() => {}));
};

/* ---------- shell: skin, clock, menu, nav highlight, scroll state ---------- */
function skin(s) {
  const ap = () => { root.dataset.skin = s; };
  if (root.dataset.skin !== s) vt(ap); else ap();
  $$('.skin button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.skin === s)));
  try { localStorage.setItem('skin', s); } catch {}
  setTimeout(placeNav, 650);
}
$$('.skin button').forEach((b) => b.addEventListener('click', () => skin(b.dataset.skin)));
skin(root.dataset.skin);

const clk = $('#clock'); const tick = () => { if (document.hidden || !clk) return; const t = new Date(); clk.textContent = [t.getHours(), t.getMinutes(), t.getSeconds()].map((n) => String(n).padStart(2, '0')).join(':'); };
tick(); setInterval(tick, 1000);

function placeNav() { const a = $('.nl[aria-current="page"], .nl[aria-current="true"]'), hl = $('#navhl'); if (!a || !hl) return; hl.style.transform = 'translateX(' + a.offsetLeft + 'px) scaleX(' + a.offsetWidth / 100 + ')'; hl.style.opacity = 1; }
addEventListener('resize', placeNav); if (document.fonts) document.fonts.ready.then(placeNav); placeNav();

const menu = $('#menu'), mb = $('#mbtn');
const openMenu = (v) => { menu.classList.toggle('open', v); mb.setAttribute('aria-expanded', String(v)); mb.setAttribute('aria-label', v ? 'Close menu' : 'Open menu'); lockScroll(v); };
mb.addEventListener('click', () => openMenu(!menu.classList.contains('open')));
$$('#menu a').forEach((a) => a.addEventListener('click', () => openMenu(false)));

const prog = $('#prog'); let lastY = scrollY, lastT = performance.now();
function onScroll() {
  const t = performance.now(), y = scrollY, max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
  SC.vel = Math.min(4, Math.abs(y - lastY) / Math.max(16, t - lastT) * 0.6); SC.y = SC.ty = y; SC.p = 0.08 + (y / max) * 0.2; lastY = y; lastT = t;
  if (prog) prog.style.setProperty('--p', (y / max).toFixed(4));
}
addEventListener('scroll', onScroll, { passive: true }); onScroll();
setInterval(() => { SC.vel *= 0.85; }, 100);
$('#warp')?.addEventListener('click', () => { state.warp = 1; Sfx.whoosh(); });

// the star picture beside the page title
addEventListener('load', () => { const go = () => { const c = $('#stars'); if (c) stage(c, { reduce, lite }); }; if (lite && 'requestIdleCallback' in window) requestIdleCallback(go, { timeout: 1500 }); else setTimeout(go, 150); }, { once: true });

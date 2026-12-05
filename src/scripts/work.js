// the /work page: live GitHub sync, search / filter / sort, hover tilt + peek, and a README window that zooms out of its card
// (a springy genie-style open on the macOS skin, a quick compositor-style map on the Linux skin).
import { $, $$, reduce, coarse, lite, root, SC, state, lockScroll } from './lib.js';
import GH from '../data/github.json';
import { Sfx } from './sfx.js';
import './music-bind.js';
import { wmScan } from './windows.js';
import './smooth.js';
import { fetchRepos } from './live.js';
import { mergeWork, cardHTML, esc, ago, fmtDate } from '../data/work.js';
import { site } from '../data/site.js';

const USER = 'RuHRabin';

// the 2D space background: right away on desktop, after the page is idle on phones so the cards paint first
if (!lite) import('./space.js');
else addEventListener('load', () => { const go = () => import('./space.js'); 'requestIdleCallback' in window ? requestIdleCallback(go, { timeout: 2500 }) : setTimeout(go, 1200); }, { once: true });
const feat = $('#wk-feat'), all = $('#wk-all'), q = $('#wk-q'), sortSel = $('#wk-sort'), chipsBox = $('#wk-chips'), empty = $('#wk-empty');
let lang = '', items = [];
// same-page view transition; if the page-to-page transition is still playing, the browser skips this one and just runs fn
const vt = (fn) => {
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

function placeNav() { const a = $('.nl[aria-current="page"]'), hl = $('#navhl'); if (!a || !hl) return; hl.style.transform = 'translateX(' + a.offsetLeft + 'px) scaleX(' + a.offsetWidth / 100 + ')'; hl.style.opacity = 1; }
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

/* ---------- typed terminal line in the header ---------- */
(function () {
  const p = $('#wkterm .wb p'); if (!p || reduce) return;
  const full = p.lastChild.textContent; p.lastChild.textContent = ''; let i = 0;
  (function ty() { p.lastChild.textContent = full.slice(0, ++i); Sfx.key(); if (i < full.length) setTimeout(ty, 28 + Math.random() * 30); else Sfx.enter(); })();
})();

/* ---------- reveal: windows "map" onto the screen as they scroll in ---------- */
let io = null;
function reveal(scope) {
  const els = $$('.wc:not(.in), .wk-term:not(.in), .wk-cta .win:not(.in)', scope);
  if (reduce || !('IntersectionObserver' in window)) { els.forEach((e) => e.classList.add('in')); return; }
  io = io || new IntersectionObserver((en) => {
    let k = 0; en.filter((x) => x.isIntersecting).forEach((x) => { x.target.style.setProperty('--d', (k++ * 70) + 'ms'); x.target.classList.add('in'); io.unobserve(x.target); if (Sfx.on && k <= 4 && x.target.classList.contains('wc')) setTimeout(() => Sfx.hdd(), k * 70); });
  }, { rootMargin: '0px 0px -6% 0px' });
  els.forEach((e) => io.observe(e));
}

/* ---------- hover: spotlight, 3D tilt, parallax cover, peek sound ---------- */
document.addEventListener('pointermove', (e) => {
  const g = e.target.closest && e.target.closest('.glow'); if (!g) return;
  const r = g.getBoundingClientRect(); g.style.setProperty('--mx', e.clientX - r.left + 'px'); g.style.setProperty('--my', e.clientY - r.top + 'px');
  if (coarse || reduce || !g.classList.contains('wc') || g.classList.contains('wm-max')) return;
  const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
  g.style.setProperty('--rx', (-y * 7).toFixed(2) + 'deg'); g.style.setProperty('--ry', (x * 9).toFixed(2) + 'deg');
  g.style.setProperty('--px', (x * -14).toFixed(1) + 'px'); g.style.setProperty('--py', (y * -10).toFixed(1) + 'px');
}, { passive: true });
document.addEventListener('pointerover', (e) => {
  if (e.pointerType !== 'mouse') return; const c = e.target.closest && e.target.closest('.wc'); if (!c || c.contains(e.relatedTarget)) return;
  if (Sfx.on) Sfx.tick();
});
document.addEventListener('pointerout', (e) => {
  const c = e.target.closest && e.target.closest('.wc'); if (!c || c.contains(e.relatedTarget)) return;
  ['--rx', '--ry', '--px', '--py'].forEach((v) => c.style.removeProperty(v));
});

/* ---------- search, language chips, sort ---------- */
function apply(animate) {
  const s = (q.value || '').trim().toLowerCase(), by = sortSel.value; let shown = 0;
  const run = () => {
    [feat, all].forEach((grid) => {
      const cards = $$('.wc', grid);
      cards.sort((a, b) => by === 'stars' ? (+b.dataset.stars - +a.dataset.stars) || b.dataset.updated.localeCompare(a.dataset.updated)
        : by === 'name' ? a.dataset.name.localeCompare(b.dataset.name) : b.dataset.updated.localeCompare(a.dataset.updated));
      cards.forEach((c) => {
        const hit = (!lang || c.dataset.lang === lang) && (!s || c.textContent.toLowerCase().includes(s));
        c.hidden = !hit; if (hit) { shown++; c.classList.add('in'); } grid.appendChild(c);
      });
      if (grid === feat) grid.closest('.wk-sec').hidden = !cards.some((c) => !c.hidden);
    });
    empty.hidden = shown > 0;
  };
  animate ? vt(run) : run();
}
let qt = 0;
q.addEventListener('input', () => { clearTimeout(qt); qt = setTimeout(() => apply(true), 140); });
q.addEventListener('keydown', (e) => { Sfx.keyDown(e.key); }); q.addEventListener('keyup', (e) => Sfx.keyUp(e.key));
sortSel.addEventListener('change', () => { Sfx.click(); apply(true); });
chipsBox.addEventListener('click', (e) => {
  const b = e.target.closest('.chipf'); if (!b) return; lang = b.dataset.lang;
  $$('.chipf', chipsBox).forEach((x) => x.setAttribute('aria-pressed', String(x === b))); apply(true);
});
$('#wk-reset').addEventListener('click', () => { q.value = ''; lang = ''; $$('.chipf', chipsBox).forEach((x, i) => x.setAttribute('aria-pressed', String(i === 0))); apply(true); });
document.addEventListener('keydown', (e) => { if (e.key === '/' && !/^(input|textarea|select)$/i.test(e.target.tagName)) { e.preventDefault(); q.focus(); } });

/* ---------- live sync from GitHub ---------- */
function sig(list) { return list.map((p) => [p.repo, p.updated, p.stars, p.blurb, p.live].join('|')).join('\n'); }
function render(list) {
  items = list;
  feat.innerHTML = list.filter((p) => p.featured).map(cardHTML).join('');
  all.innerHTML = list.filter((p) => !p.featured).map(cardHTML).join('');
  const langs = [...new Set(list.map((p) => p.lang).filter(Boolean))].sort();
  if (lang && !langs.includes(lang)) lang = '';
  chipsBox.innerHTML = '<button type="button" class="chipf" aria-pressed="' + (!lang) + '" data-lang="">All</button>' + langs.map((l) => '<button type="button" class="chipf" aria-pressed="' + (l === lang) + '" data-lang="' + esc(l) + '">' + esc(l) + '</button>').join('');
  wmScan(feat); wmScan(all); $$('.wc', root).forEach((c) => c.classList.add('in')); apply(false);
  return langs.length;
}
(async function sync() {
  const st = $('#wk-state'), up = $('#wk-upd'), live = $('#wk-live');
  items = mergeWork(GH_LIST());
  try {
    const repos = await fetchRepos(); if (!repos || !repos.length) throw new Error('empty');
    const next = mergeWork(repos);
    if (sig(next) !== sig(items)) vt(() => render(next));
    const langs = new Set(next.map((p) => p.lang).filter(Boolean)).size;
    $('#wk-sum').innerHTML = '<b>' + next.length + '</b> projects · last push <b>' + esc(ago(next[0]?.updated) || 'n/a') + '</b> · <b>' + langs + '</b> languages';
    st.textContent = 'Live'; live.dataset.live = '1'; up.textContent = 'synced with GitHub just now';
  } catch (e) {
    st.textContent = 'Snapshot'; up.textContent = 'GitHub unreachable, showing the build from ' + fmtDate(GH_UPDATED());
  }
})();
function GH_LIST() { return GH.list || []; }
function GH_UPDATED() { return GH.updated; }

/* ---------- README window ---------- */
const rd = $('#rd'), win = $('.rd-win', rd), body = $('#rd-body'), meta = $('#rd-meta'), links = $('#rd-links'), ttl = $('#rd-t');
let from = null, lastFocus = null, openRepo = null;
function clean(html, repo) {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  doc.querySelectorAll('script,style,iframe,object,embed,form,input,button,link,meta,base').forEach((n) => n.remove());
  const raw = `https://raw.githubusercontent.com/${USER}/${repo}/HEAD/`, blob = `https://github.com/${USER}/${repo}/blob/HEAD/`;
  doc.querySelectorAll('*').forEach((el) => {
    [...el.attributes].forEach((a) => { if (/^on/i.test(a.name) || /^\s*javascript:/i.test(a.value)) el.removeAttribute(a.name); });
    if (el.tagName === 'IMG') { const s = el.getAttribute('src') || ''; if (s && !/^(https?:|data:)/i.test(s)) el.src = raw + s.replace(/^\.?\//, ''); el.loading = 'lazy'; el.decoding = 'async'; el.removeAttribute('width'); el.removeAttribute('height'); }
    if (el.tagName === 'A') { const hr = el.getAttribute('href') || ''; if (hr.startsWith('#')) { el.removeAttribute('href'); return; } if (!/^(https?:|mailto:)/i.test(hr)) el.href = blob + hr.replace(/^\.?\//, ''); el.target = '_blank'; el.rel = 'noopener'; }
  });
  return doc.body.innerHTML;
}
async function readme(repo) {
  const key = 'rd:' + repo; try { const c = sessionStorage.getItem(key); if (c) return c; } catch {}
  const r = await fetch(`https://api.github.com/repos/${USER}/${repo}/readme`, { headers: { Accept: 'application/vnd.github.html+json' } });
  if (!r.ok) throw new Error(String(r.status));
  const out = clean(await r.text(), repo); try { sessionStorage.setItem(key, out); } catch {} return out;
}
function animateOpen(rect) {
  if (reduce) return;
  const end = win.getBoundingClientRect(), mac = root.dataset.skin === 'mac';
  rd.animate([{ backgroundColor: 'rgba(2,4,8,0)', backdropFilter: 'blur(0px)' }, { backgroundColor: 'rgba(2,4,8,.62)', backdropFilter: 'blur(8px)' }], { duration: mac ? 420 : 220, easing: 'ease-out', fill: 'backwards' });
  if (rect && mac) { // genie-ish: the window grows out of the card it came from, with a little spring
    const sx = rect.width / end.width, sy = rect.height / end.height, dx = rect.left + rect.width / 2 - (end.left + end.width / 2), dy = rect.top + rect.height / 2 - (end.top + end.height / 2);
    win.animate([{ transform: `translate(${dx}px,${dy}px) scale(${sx},${sy})`, opacity: 0.4, filter: 'blur(6px)', borderRadius: '24px' }, { transform: 'none', opacity: 1, filter: 'blur(0)', borderRadius: '22px' }], { duration: 560, easing: 'cubic-bezier(.2,1.12,.3,1)' });
  } else { // linux: a fast map with a compositor flicker
    win.animate([{ opacity: 0, transform: 'scale(.94) translateY(14px)' }, { opacity: 0.85, offset: 0.4 }, { opacity: 0.55, offset: 0.55 }, { opacity: 1, transform: 'none' }], { duration: 300, easing: 'cubic-bezier(.2,.9,.2,1)' });
  }
}
async function open(repo, card) {
  const p = items.find((x) => x.repo === repo) || { repo, name: repo, stars: 0, updated: '' };
  openRepo = repo; lastFocus = document.activeElement; from = card ? card.getBoundingClientRect() : null;
  ttl.textContent = repo + ' / README.md';
  meta.textContent = [p.lang, p.stars ? '★ ' + p.stars : '', p.updated ? 'updated ' + ago(p.updated) : ''].filter(Boolean).join(' · ');
  links.innerHTML = (p.live ? `<a class="btn main" href="${esc(p.live)}" target="_blank" rel="noopener">Try it live</a>` : '') + `<a class="btn" href="${site.github}/${esc(repo)}" target="_blank" rel="noopener">Open on GitHub</a>`;
  body.innerHTML = '<p class="rd-load"><span class="p">$</span> curl api.github.com/repos/' + esc(USER) + '/' + esc(repo) + '/readme<span class="cur"></span></p>';
  rd.hidden = false; lockScroll(true); animateOpen(from); Sfx.winMax(); $('#rd-x').focus();
  if (history.state?.rd !== repo) history.pushState({ rd: repo }, '', '#' + encodeURIComponent(repo));
  try {
    const html = await readme(repo); if (openRepo !== repo) return;
    body.innerHTML = '<div class="md">' + html + '</div>'; body.scrollTop = 0;
  } catch (e) {
    if (openRepo !== repo) return;
    body.innerHTML = '<div class="rd-err"><p>Couldn’t load the README' + (e.message === '403' ? ' (GitHub’s hourly limit for this network was reached)' : e.message === '404' ? ' (this repository has no README yet)' : '') + '.</p><p>' + esc(p.blurb || '') + '</p></div>';
  }
}
function close(fromHistory) {
  if (rd.hidden) return; openRepo = null; Sfx.winClose();
  const done = () => { rd.hidden = true; lockScroll(false); body.innerHTML = ''; if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true }); };
  if (!fromHistory && history.state?.rd) history.back();
  if (reduce) return done();
  const mac = root.dataset.skin === 'mac', end = win.getBoundingClientRect(), r = from;
  const kf = mac && r ? [{ transform: 'none', opacity: 1 }, { transform: `translate(${r.left + r.width / 2 - (end.left + end.width / 2)}px,${r.top + r.height / 2 - (end.top + end.height / 2)}px) scale(${r.width / end.width},${r.height / end.height})`, opacity: 0, filter: 'blur(4px)' }]
    : [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(.96) translateY(10px)' }];
  win.animate(kf, { duration: mac ? 380 : 200, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards' }).finished.then(() => { win.getAnimations().forEach((a) => a.cancel()); done(); });
  rd.animate([{ opacity: 1 }, { opacity: 0 }], { duration: mac ? 380 : 200, fill: 'forwards' }).finished.then(() => rd.getAnimations().forEach((a) => a.cancel()));
}
addEventListener('popstate', () => { const m = decodeURIComponent(location.hash.slice(1)); if (!rd.hidden && history.state?.rd !== openRepo) close(true); else if (m && items.some((p) => p.repo === m) && rd.hidden) open(m, $(`.wc[data-repo="${CSS.escape(m)}"]`)); });
$('#rd-x').addEventListener('click', () => close());
rd.addEventListener('pointerdown', (e) => { if (e.target === rd) close(); });
document.addEventListener('keydown', (e) => {
  if (rd.hidden) return;
  if (e.key === 'Escape') { e.preventDefault(); close(); }
  if (e.key === 'Tab') { const f = $$('a[href],button,[tabindex="0"]', win).filter((x) => x.offsetParent); if (!f.length) return; const a = f[0], z = f[f.length - 1]; if (e.shiftKey && document.activeElement === a) { z.focus(); e.preventDefault(); } else if (!e.shiftKey && document.activeElement === z) { a.focus(); e.preventDefault(); } }
});
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-readme]'); if (b) { e.preventDefault(); open(b.dataset.readme, b.closest('.wc')); return; }
  const c = e.target.closest('.wc'); if (!c || e.target.closest('a,button,.wt') || c.classList.contains('wm-max')) return;
  open(c.dataset.repo, c);
});

/* ---------- start ---------- */
items = mergeWork(GH_LIST());
reveal(document);
apply(false);
const deep = decodeURIComponent(location.hash.slice(1));
if (deep && items.some((p) => p.repo === deep)) { history.replaceState({ rd: deep }, '', location.href); setTimeout(() => open(deep, $(`.wc[data-repo="${CSS.escape(deep)}"]`)), 400); }

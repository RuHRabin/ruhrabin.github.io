// shared by every page: the stitched stage, titles that open up as they arrive, and a header that takes the colour of the cloth below it
import { stage } from '../art/stage.js';
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

export function start(opts = {}) {
  $$('[data-split]').forEach((t) => {
    const text = t.textContent.trim(); t.setAttribute('aria-label', text); t.textContent = ''; let i = 0;
    text.split(' ').forEach((w, k) => { if (k) t.append(' '); const o = document.createElement('span'); o.className = 'wd'; o.setAttribute('aria-hidden', 'true'); for (const c of w) { const s = document.createElement('span'), n = document.createElement('i'); n.textContent = c; s.style.setProperty('--i', i++); s.append(n); o.append(s); } t.append(o); });
  });
  if (reduce || !('IntersectionObserver' in window)) $$('.title,.rise,.patch').forEach((e) => e.classList.add('in'));
  else { const io = new IntersectionObserver((en) => en.forEach((x) => { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } }), { rootMargin: '0px 0px -12% 0px' }); $$('.title,.rise').forEach((e) => io.observe(e)); }
  // frames start fully clipped, which an observer sees as empty, so they are checked while scrolling instead
  let frames = $$('.patch:not(.in)');

  const bar = $('#bar'), rooms = $$('.room'), needle = $('#needle'); let lastY = scrollY, tick = 0, cur = null;
  const onScroll = () => {
    tick = 0; if (frames.length) frames = frames.filter((e) => { const on = e.getBoundingClientRect().top < innerHeight * 0.88; if (on) e.classList.add('in'); return !on; });
    const y = scrollY, under = rooms.findLast((r) => r.getBoundingClientRect().top <= 34) || rooms[0];
    if (under && under !== cur) { cur = under; const s = getComputedStyle(under); bar.style.setProperty('--ground', s.getPropertyValue('--ground')); bar.style.setProperty('--ink', s.getPropertyValue('--ink')); }
    bar.classList.toggle('solid', y > 60); if (Math.abs(y - lastY) > 6) { bar.classList.toggle('away', y > lastY && y > 300); lastY = y; }
    if (needle) { const mid = innerHeight * 0.5, m = rooms.findLast((r) => r.getBoundingClientRect().top <= mid) || rooms[0]; needle.style.color = getComputedStyle(m).getPropertyValue('--ink'); needle.style.setProperty('--p', (y / Math.max(1, document.documentElement.scrollHeight - innerHeight)).toFixed(4)); }
  };
  const ask = () => { if (!tick) tick = requestAnimationFrame(onScroll); };
  addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); bar.addEventListener('focusin', () => bar.classList.remove('away')); onScroll();
  const c = $('#cloth'); return c ? stage(c, { reduce, ...opts }) : null;
}

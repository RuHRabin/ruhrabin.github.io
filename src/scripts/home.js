import { $, $$, reduce, start } from './page.js';
import { fetchLive } from './live.js';
import GH from '../data/github.json';

const cloth = start({ intro: scrollY < 80 && !location.hash });
cloth?.set('calendar', { weeks: GH.w });

// the five big letters widen under the pointer, and breathe a little on their own until it arrives
const name = $('#rabin'), letters = $$(':scope > span', name), hero = $('#top');
if (!reduce) {
  let x = 0, on = false, live = true, w = letters.map(() => 88);
  hero.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { x = e.clientX; on = true; } }, { passive: true });
  hero.addEventListener('pointerleave', () => { on = false; });
  new IntersectionObserver(([e]) => { const was = live; live = e.isIntersecting; if (live && !was) requestAnimationFrame(f); }).observe(name);
  const f = (t) => {
    if (!live) return; const box = name.getBoundingClientRect(), n = letters.length;
    letters.forEach((l, i) => { const c = box.left + (box.width * (i + 0.5)) / n, d = (x - c) / (box.width / n), to = on ? 76 + 49 * Math.exp(-d * d * 0.55) : 90 + 15 * Math.sin(t / 1500 - i * 0.95); w[i] += (to - w[i]) * 0.07; l.style.setProperty('--w', w[i].toFixed(1)); });
    requestAnimationFrame(f);
  };
  requestAnimationFrame(f);
}

const copy = $('#copy');
copy.addEventListener('click', async () => { const v = copy.dataset.copy, t = copy.textContent; try { await navigator.clipboard.writeText(v); copy.textContent = 'Copied'; } catch { copy.textContent = v; } setTimeout(() => { copy.textContent = t; }, 2200); });

// fresh numbers and a fresh calendar once the visitor gets near them; the build snapshot stays if GitHub can't be reached
const year = $('#year');
new IntersectionObserver(async ([e], io) => {
  if (!e.isIntersecting) return; io.disconnect(); const d = await fetchLive().catch(() => null), cal = d && d.cal; if (!cal) return;
  let total = 0, days = 0, run = 0, long = 0; for (const wk of cal.w) for (const c of wk) { if (!c) continue; total += c[1]; if (c[1] > 0) { days++; run++; long = Math.max(long, run); } else run = 0; }
  $('#y-total').textContent = total; $('#y-days').textContent = days; $('#y-long').textContent = long; $('#y-stamp').textContent = 'Calendar live from GitHub'; cloth?.set('calendar', { weeks: cal.w });
}, { rootMargin: '100% 0px' }).observe(year);

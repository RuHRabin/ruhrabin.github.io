// the Atlas: a sky you can drag, where every project is a constellation you draw star by star. when a figure is finished its stars
// turn into the same picture the home page uses (src/art/forms.js). plain canvas 2D; the Milky Way is painted in a worker.
import { $, $$, reduce, lite, root } from './lib.js';
import { Sfx } from './sfx.js';
import './music-bind.js';
import './smooth.js';
import './shell.js';

const C = JSON.parse($('#at-data').textContent), cv = $('#atlas'), g = cv.getContext('2d'), TAU = Math.PI * 2, KEY = 'rr-atlas';
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mod = (a, n) => ((a % n) + n) % n, ease = (t) => 1 - Math.pow(1 - t, 3);
let done = new Set(); try { done = new Set(JSON.parse(localStorage.getItem(KEY) || '[]').filter((r) => C.some((c) => c.repo === r))); } catch { /* private mode */ }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify([...done])); } catch { /* private mode */ } };

let W = 0, H = 0, D = 1, U = 120, CW = 1, CH = 1, WW = 1, top = 0, sky = null, forms = null, raf = 0, last = 0, t = 0, onscreen = true;
const cam = { x: 0, y: 0, vx: 0, vy: 0, to: null }, COLS = 6;
C.forEach((c, i) => { c.i = i; c.at = 0; c.full = done.has(c.repo) ? 9 : -1; c.pal = c.colors.map(rgb); c.cloud = null; }); // at: how many steps of the route are lit. full: seconds since it was finished
const dust = Array.from({ length: lite ? 130 : 240 }, () => [Math.random(), Math.random(), 0.5 + Math.random() ** 3 * 1.5, Math.random() * 9]);

function glow(c) { const s = document.createElement('canvas'); s.width = s.height = 64; const x = s.getContext('2d'), r = x.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, '#fff'); r.addColorStop(0.12, `rgba(${c},.95)`); r.addColorStop(0.35, `rgba(${c},.22)`); r.addColorStop(1, `rgba(${c},0)`); x.fillStyle = r; x.fillRect(0, 0, 64, 64); return s; }
C.forEach((c) => { c.dot = glow(c.pal[0]); c.dot2 = glow(c.pal[1]); }); const white = glow([210, 226, 255]);

function size() {
  const r = cv.getBoundingClientRect(); if (r.width === W && r.height === H) return; const keep = WW > 1 ? cam.x / WW : 0; W = r.width; H = r.height; D = Math.min(devicePixelRatio || 1, 2); cv.width = Math.round(W * D); cv.height = Math.round(H * D);
  top = W < 760 ? 186 : 150; U = clamp((H - top - 128) / 4.72, 84, 150); CW = U * (W < 760 ? 2.75 : 3); CH = U * 2.5; WW = CW * COLS; cam.x = keep * WW;
  C.forEach((c, i) => { const col = i % COLS, row = Math.floor(i / COLS); c.x = (col + 0.5) * CW + (row ? CW * 0.42 : 0); c.y = top + U + row * CH + (col % 2 ? U * 0.22 : 0); c.r = U * 0.94; c.cloud = null; });
  hills = ground(); draw();
}
// the horizon: hills that meet themselves again after a full turn, and a small observatory
let hills = null; const land = (x) => { const a = (x / WW) * TAU; return 26 + 9 * Math.sin(a * 3 + 1) + 6 * Math.sin(a * 7) + 3 * Math.sin(a * 17 + 2); };
function ground() { const p = new Path2D(); p.moveTo(0, 90); for (let x = 0; x <= WW + 8; x += 8) p.lineTo(x, 90 - land(x) - 26); p.lineTo(WW + 2, 90); p.closePath(); return p; }

const sx = (x) => mod(x - cam.x + WW / 2, WW) - WW / 2 + W / 2, sy = (y) => y - cam.y; // where a point of the sky is on the screen
const star = (c, k) => { const [x, y] = c.stars[k]; return [sx(c.x) + x * c.r, sy(c.y) - y * c.r]; };
const next = (c) => (c.full < 0 && c.at < c.route.length ? c.route[c.at][0] : -1);

function cloud(c) { // the finished picture, as points
  if (c.cloud || !forms) return; const n = lite ? 520 : 1100, d = forms.pack(c.form, n, { X: 1.25, Y: 1 }), o = []; const segs = c.route.map(([k, on], i) => (on ? [c.stars[c.route[i - 1][0]], c.stars[k]] : null)).filter(Boolean);
  for (let i = 0; i < n; i++) { const q = i * 12, s = segs[i % segs.length], u = Math.random(), k = Math.min(1.999, d[q + 4]), a = c.pal[Math.floor(k)], b = c.pal[Math.floor(k) + 1], f = k % 1; o.push({ q, c: `rgb(${a.map((v, j) => Math.round(v + (b[j] - v) * f))})`, k, x: s[0][0] + (s[1][0] - s[0][0]) * u, y: s[0][1] + (s[1][1] - s[0][1]) * u }); }
  o.sort((a, b) => a.k - b.k); c.cloud = { d, o };
}
function bloom(c, cx, cy) {
  cloud(c); if (!c.cloud) return; const k = reduce ? 1 : ease(clamp((c.full - 0.35) / 1.7, 0, 1)); if (k <= 0) return;
  const { d, o } = c.cloud, tilt = forms.FORMS[c.form][1], ct = Math.cos(tilt), st = Math.sin(tilt), R = c.r * 1.12, T = reduce ? 3 : t; let ink = '';
  for (const p of o) {
    const q = p.q, m = d[q + 11] ? ((T * d[q + 11]) % 1) - 0.5 : 0, w = T * d[q + 6], cw = Math.cos(w), sw = Math.sin(w); let x = d[q] + d[q + 8] * m, y = d[q + 1] + d[q + 9] * m, z = d[q + 2] + d[q + 10] * m, b = d[q + 5];
    if (d[q + 7] < 0) b *= 0.15 + Math.pow(1 - Math.abs(mod(-d[q + 7] - T * 0.42, 1) * 2 - 1), 3); const x1 = cw * x + sw * z, z1 = cw * z - sw * x, y1 = ct * y - st * z1, z2 = st * y + ct * z1, pr = 1 / (1 - z2 * 0.22); // turn, tilt, and a little perspective
    x = p.x * c.r + (x1 * pr * R - p.x * c.r) * k; y = p.y * c.r + (y1 * pr * R - p.y * c.r) * k; if (p.c !== ink) g.fillStyle = ink = p.c; g.globalAlpha = Math.min(1, b * (0.45 + 0.55 * k)); const s = 0.7 + d[q + 3] * 0.62; g.fillRect(cx + x - s / 2, cy - y - s / 2, s, s);
  }
  g.globalAlpha = 1;
}
function spark(img, x, y, s, a = 1) { g.globalAlpha = a; g.drawImage(img, x - s, y - s, s * 2, s * 2); }
let hold = null, cur = null, meteor = null, nextMeteor = 5; // hold: the pointer, cur: the constellation being drawn

function draw() {
  g.setTransform(D, 0, 0, D, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.fillStyle = '#02030a'; g.fillRect(0, 0, W, H);
  if (sky) { const h = H * 1.2, w = Math.max(W, h * 2), o = mod((cam.x / WW) * w, w); g.globalAlpha = 0.85; for (let x = -o; x < W; x += w) g.drawImage(sky, x, -cam.y * 0.3 - H * 0.08, w + 1, h); }
  g.globalCompositeOperation = 'lighter'; g.fillStyle = '#cfe0ff';
  for (const s of dust) { const x = mod(s[0] * WW * 2 - cam.x * 0.8, WW * 2), y = s[1] * H - cam.y * 0.6; if (x > W) continue; g.globalAlpha = reduce ? 0.5 : 0.35 + 0.35 * Math.sin(t * (0.6 + s[2]) + s[3]); g.fillRect(x, y, s[2], s[2]); }
  if (meteor) { const m = meteor, a = 1 - m.t / 0.9, x = m.x - m.t * 720, y = m.y + m.t * 330, l = g.createLinearGradient(x, y, x + 130, y - 60); l.addColorStop(0, `rgba(255,255,255,${a})`); l.addColorStop(1, 'rgba(255,255,255,0)'); g.globalAlpha = 1; g.strokeStyle = l; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 130, y - 60); g.stroke(); }
  for (const c of C) {
    const cx = sx(c.x), cy = sy(c.y); if (cx < -U * 1.6 || cx > W + U * 1.6) continue; const full = c.full >= 0, lit = full ? c.route.length : c.at;
    if (full) bloom(c, cx, cy);
    if (lit > 1) { g.globalAlpha = full ? (reduce ? 0.3 : 0.28 + 0.6 * clamp(1.4 - c.full, 0, 1)) : 0.85; g.strokeStyle = c.colors[1]; g.lineWidth = 1.5; g.beginPath(); for (let i = 0; i < lit; i++) { const [k, on] = c.route[i], [x, y] = star(c, k); if (on) g.lineTo(x, y); else g.moveTo(x, y); } g.stroke(); }
    const on = new Set(c.route.slice(0, lit).map((r) => r[0])), nx = next(c);
    c.stars.forEach((_, k) => { const [x, y] = star(c, k), l = on.has(k); spark(l ? c.dot2 : white, x, y, l ? 15 : 9 + (k % 3) * 2, full ? 0.8 : l ? 1 : 0.8); });
    if (nx >= 0 && (!cur || cur === c)) { const [x, y] = star(c, nx), p = reduce ? 0.5 : mod(t * 0.75, 1), me = cur === c; spark(c.dot, x, y, me ? 24 : 17); g.globalAlpha = (1 - p) * (me ? 0.9 : 0.5); g.strokeStyle = c.colors[0]; g.lineWidth = 1.5; g.beginPath(); g.arc(x, y, 9 + p * (me ? 22 : 14), 0, TAU); g.stroke(); }
    if (cur === c && hold?.trace && c.at && c.route[c.at]?.[1]) { const [x, y] = star(c, c.route[c.at - 1][0]); g.globalAlpha = 0.7; g.strokeStyle = c.colors[0]; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x, y); g.lineTo(hold.x, hold.y); g.stroke(); }
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = full || cur === c ? 0.95 : 0.6; g.fillStyle = '#e9eef6'; g.textAlign = 'center'; g.font = `500 ${W < 760 ? 16 : 17}px "STIX Two Text Variable",Georgia,serif`; g.fillText(c.name, cx, cy + c.r + 24); g.globalCompositeOperation = 'lighter';
  }
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; const gy = H - 90 + (vmax() - cam.y) * 0.5; // the ground
  const haze = g.createLinearGradient(0, H - 190, 0, H); haze.addColorStop(0, 'rgba(38,66,110,0)'); haze.addColorStop(1, 'rgba(38,66,110,.42)'); g.fillStyle = haze; g.fillRect(0, H - 190, W, 190);
  for (let x = -mod(cam.x - W / 2, WW); x < W; x += WW) { g.save(); g.translate(x, gy); g.fillStyle = '#020308'; g.fill(hills); g.fillRect(0, 88, WW + 1, 80); const ox = CW * 1.02, oy = 90 - land(ox) - 26; g.beginPath(); g.arc(ox, oy + 1, 15, Math.PI, 0); g.rect(ox - 15, oy, 30, 14); g.fill(); g.fillStyle = '#ffd59a'; g.fillRect(ox + 2, oy - 14, 3, 12); g.fillRect(ox - 9, oy + 5, 3, 4); g.restore(); }
  g.fillStyle = '#9aa7bb'; g.font = '500 12px "Geist Variable",sans-serif'; ['N', 'E', 'S', 'W'].forEach((n, i) => { const x = sx(((i + 0.5) * WW) / 4); if (x > -20 && x < W + 20) g.fillText(n, x, gy + 82 - land(((i + 0.5) * WW) / 4) * 0.4); });
}
const vmax = () => Math.max(0, top + U * 2 + CH + U * 0.3 + 90 - H); // how far down the sky can be pulled

function frame(n) {
  raf = 0; const dt = Math.min(0.05, (n - (last || n)) / 1000); last = n; t += dt;
  if (cam.to) { const dx = mod(cam.to.x - cam.x + WW / 2, WW) - WW / 2, dy = cam.to.y - cam.y, k = reduce ? 1 : 1 - Math.exp(-dt * 4.5); cam.x += dx * k; cam.y += dy * k; if (Math.abs(dx) + Math.abs(dy) < 0.6) { cam.to = null; } }
  else if (!hold) { cam.x += cam.vx * dt; cam.y += cam.vy * dt; const f = Math.exp(-dt * 2.6); cam.vx *= f; cam.vy *= f; if (!reduce && !cur && Math.abs(cam.vx) < 4) cam.x += dt * 3; } // the sky turns slowly by itself
  cam.y = clamp(cam.y, 0, vmax()); C.forEach((c) => { if (c.full >= 0) c.full += dt; });
  if (!reduce) { nextMeteor -= dt; if (nextMeteor < 0) { meteor = { x: W * (0.3 + Math.random() * 0.8), y: H * 0.1 + Math.random() * H * 0.3, t: 0 }; nextMeteor = 6 + Math.random() * 9; Sfx.meteor(); } if (meteor && (meteor.t += dt) > 0.9) meteor = null; }
  draw(); if (onscreen && !document.hidden && (!reduce || cam.to || hold)) raf = requestAnimationFrame(frame); else last = 0;
}
const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };

/* ---------- drawing a constellation ---------- */
const card = $('#at-card'), hint = $('#at-hint'), needForms = () => forms || import('../art/forms.js').then((m) => { forms = m; kick(); });
function count() { $('#at-c').textContent = done.size; const all = done.size === C.length; $('#at-post').hidden = !all; $('#at-reset').hidden = !done.size; $$('.at-list li').forEach((li) => li.classList.toggle('done', done.has(li.dataset.repo))); }
function show(c) {
  const full = c.full >= 0; $('#at-k').textContent = full ? c.kind : c.figure; $('#at-t').textContent = c.name; $('#at-note').textContent = full ? c.note : 'Touch the bright star and follow the light from star to star.';
  const go = $('#at-go'), li = $('#at-live'); go.href = `/projects/${c.slug}`; go.hidden = !full; li.hidden = !full || !c.live; if (c.live) li.href = c.live; $('#at-auto').hidden = full; card.hidden = true; void card.offsetWidth; card.hidden = false; card.dataset.i = c.i;
}
function focus(c, open = true) { cam.vx = cam.vy = 0; const side = W >= 760 && open ? 110 : 0; cam.to = { x: c.x + side, y: clamp(c.y - (top + U), 0, vmax()) }; if (c.full < 0) cur = c; if (open) show(c); kick(); }
function step(c) { // light the next star
  cur = c; const [, on] = c.route[c.at]; c.at++; Sfx.note(c.at + c.i); if (on || c.at === 1) navigator.vibrate?.(6);
  if (c.at === 1) hint.textContent = `${c.figure}. Keep following the bright star.`;
  if (c.at >= c.route.length) { c.full = 0; done.add(c.repo); save(); cur = null; needForms(); Sfx.chime(); hint.textContent = done.size === C.length ? 'Every constellation is drawn.' : `${c.name}. ${C.length - done.size} left to draw.`; count(); setTimeout(() => show(c), reduce ? 0 : 1500); if (done.size === C.length) setTimeout(postcard, reduce ? 600 : 4200); }
  kick();
}
let auto = 0; function drawFor(c) { clearInterval(auto); if (c.full >= 0) return; card.hidden = true; auto = setInterval(() => { if (c.full >= 0) clearInterval(auto); else step(c); }, reduce ? 30 : 210); }

/* ---------- pointer, touch and keys ---------- */
const at = (e) => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
const reach = (x, y, r) => { let best = null, bd = r; for (const c of cur ? [cur, ...C.filter((q) => q !== cur && !cur.at)] : C) { const k = next(c); if (k < 0) continue; const [a, b] = star(c, k), d = Math.hypot(a - x, b - y); if (d < bd) { bd = d; best = c; } } return best; };
cv.addEventListener('pointerdown', (e) => {
  const [x, y] = at(e); clearInterval(auto); cv.setPointerCapture(e.pointerId); cam.to = null; cam.vx = cam.vy = 0; hold = { x, y, x0: x, y0: y, t: e.timeStamp, trace: false, moved: 0 };
  let c = reach(x, y, 34); if (c) { hold.trace = true; step(c); } else if (cur && cur.at) { const [a, b] = star(cur, cur.route[cur.at - 1][0]); if (Math.hypot(a - x, b - y) < 34) hold.trace = true; } // pick the line up again where you left it
  cv.classList.toggle('drag', !hold.trace); kick();
});
cv.addEventListener('pointermove', (e) => {
  const [x, y] = at(e); if (!hold) { if (e.pointerType === 'mouse') cv.classList.toggle('near', !!reach(x, y, 30)); return; }
  const dx = x - hold.x, dy = y - hold.y, dt = Math.max(8, e.timeStamp - hold.t) / 1000; hold.moved += Math.hypot(dx, dy);
  if (hold.trace) { // fast strokes still catch every star they pass
    const n = Math.max(1, Math.ceil(Math.hypot(dx, dy) / 12)); for (let i = 1; i <= n && cur; i++) { const k = next(cur); if (k < 0) break; const [a, b] = star(cur, k); if (Math.hypot(a - hold.x - (dx * i) / n, b - hold.y - (dy * i) / n) < 24 && cur.route[cur.at][1]) step(cur); }
  } else { cam.x -= dx; cam.y -= dy; cam.vx = cam.vx * 0.5 - (dx / dt) * 0.5; cam.vy = cam.vy * 0.5 - (dy / dt) * 0.5; }
  hold.x = x; hold.y = y; hold.t = e.timeStamp; kick();
});
const up = (e) => {
  if (!hold) return; const h = hold; hold = null; cv.classList.remove('drag'); if (e.timeStamp - h.t > 90) cam.vx = cam.vy = 0; kick();
  if (h.trace || h.moved > 8 || e.type === 'pointercancel') return; const c = C.find((q) => Math.hypot(sx(q.x) - h.x0, sy(q.y) - h.y0) < q.r * 1.1 || (Math.abs(sx(q.x) - h.x0) < 80 && Math.abs(sy(q.y) + q.r + 20 - h.y0) < 18)); if (c) focus(c); else card.hidden = true;
};
cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
let key = -1; cv.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { key = mod(key + (e.key === 'ArrowRight' ? 1 : -1), C.length); cur = null; focus(C[key]); e.preventDefault(); }
  else if (e.key === 'Enter' || e.key === ' ') { const c = C[Math.max(0, key)]; key = c.i; if (c.full < 0) step(c); else $('#at-go').focus(); e.preventDefault(); } else if (e.key === 'Escape') card.hidden = true;
});
$('#at-x').addEventListener('click', () => { card.hidden = true; cv.focus({ preventScroll: true }); }); $('#at-auto').addEventListener('click', () => drawFor(C[card.dataset.i]));
let sure = 0; $('#at-reset').addEventListener('click', (e) => { const b = e.currentTarget; if (!sure) { b.textContent = 'Erase it all?'; sure = setTimeout(() => { sure = 0; b.textContent = 'Start over'; }, 3000); return; } clearTimeout(sure); sure = 0; b.textContent = 'Start over'; done.clear(); save(); cur = null; card.hidden = true; C.forEach((c) => { c.full = -1; c.at = 0; }); hint.textContent = 'A clean sky. Follow the bright star to draw a constellation.'; count(); kick(); });
const find = (slug) => { const c = C.find((x) => x.slug === slug); if (!c) return; const l = window.__lenis; if (l) l.scrollTo(0, { duration: 1 }); else scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); focus(c); };
$$('[data-find]').forEach((b) => b.addEventListener('click', () => find(b.dataset.find)));

/* ---------- the postcard ---------- */
const dlg = $('#at-dlg'), pc = $('#at-pc'), who = $('#at-name');
function paint() {
  const x = pc.getContext('2d'), w = pc.width, h = pc.height; x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.fillStyle = '#02030a'; x.fillRect(0, 0, w, h); if (sky) { x.globalAlpha = 0.8; x.drawImage(sky, 0, 0, w, h); x.globalAlpha = 1; }
  x.textAlign = 'center'; x.textBaseline = 'alphabetic';
  C.forEach((c, i) => { const cx = 200 + (i % 6) * 240, cy = 215 + Math.floor(i / 6) * 325, r = 94; x.globalAlpha = 0.8; x.strokeStyle = c.colors[1]; x.lineWidth = 2; x.beginPath(); c.route.forEach(([k, on]) => { const px = cx + c.stars[k][0] * r, py = cy - c.stars[k][1] * r; if (on) x.lineTo(px, py); else x.moveTo(px, py); }); x.stroke(); x.globalAlpha = 1; x.globalCompositeOperation = 'lighter'; c.stars.forEach(([a, b]) => x.drawImage(c.dot2, cx + a * r - 18, cy - b * r - 18, 36, 36)); x.globalCompositeOperation = 'source-over'; x.fillStyle = '#dfe7f4'; x.font = '500 22px "STIX Two Text Variable",Georgia,serif'; x.fillText(c.name, cx, cy + r + 40); });
  x.textAlign = 'left'; x.fillStyle = '#fff'; x.font = '500 64px "STIX Two Text Variable",Georgia,serif'; x.fillText('The Atlas', 80, 865); x.fillStyle = '#aab6c9'; x.font = '400 27px "Geist Variable",sans-serif';
  const n = who.value.trim(); x.fillText(`${n ? `Drawn by ${n}` : 'Drawn by hand'}, ${new Date().toLocaleDateString('en', { day: 'numeric', month: 'long', year: 'numeric' })}`, 80, 916); x.textAlign = 'right'; x.fillText('ruhrbin.site/atlas', w - 80, 916);
}
const file = () => new Promise((ok) => pc.toBlob((b) => ok(new File([b], 'my-sky.png', { type: 'image/png' })), 'image/png'));
function postcard() { paint(); if (!dlg.open) dlg.showModal(); try { $('#at-share').hidden = !navigator.canShare?.({ files: [new File([''], 'a.png', { type: 'image/png' })] }); } catch { /* no sharing here */ } }
who.addEventListener('input', paint); $('#at-post').addEventListener('click', postcard); $('#at-close').addEventListener('click', () => dlg.close()); dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
$('#at-save').addEventListener('click', async () => { const u = URL.createObjectURL(await file()), a = document.createElement('a'); a.href = u; a.download = 'my-sky.png'; a.click(); setTimeout(() => URL.revokeObjectURL(u), 4000); });
$('#at-share').addEventListener('click', async () => { try { await navigator.share({ files: [await file()], title: 'The Atlas' }); } catch { /* closed */ } });

/* ---------- start ---------- */
new ResizeObserver(() => { size(); kick(); }).observe(cv); size(); count(); if (done.size) needForms();
new IntersectionObserver((en) => { onscreen = en[0].isIntersecting; if (onscreen) kick(); }).observe(cv); document.addEventListener('visibilitychange', kick); document.fonts?.ready.then(kick);
try { const w = new Worker(new URL('./sky.worker.js', import.meta.url), { type: 'module' }); w.onmessage = (e) => { sky = e.data; w.terminate(); kick(); }; } catch { /* a plain dark sky */ }
cam.x = CW * 0.5 + (W < 760 ? 0 : CW * 0.9); if (location.hash.length > 1 && location.hash !== '#index') find(location.hash.slice(1)); root.classList.add('ready'); kick();

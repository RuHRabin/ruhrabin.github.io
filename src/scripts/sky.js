// paints the Milky Way panorama for the Atlas and the 404 race (real galactic plane and centre). no imports, so it can run in a worker.
const TAU = Math.PI * 2, DEG = Math.PI / 180;
export function paintSky(W, H, mk) {
  const eq = (ra, d) => { const a = ra * 15 * DEG, e = d * DEG; return [Math.cos(e) * Math.cos(a), Math.sin(e), -Math.cos(e) * Math.sin(a)]; }, dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], unit = (a) => { const l = Math.hypot(...a); return a.map((v) => v / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const blob = (rgb) => { const c = mk(128, 128), x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, `rgba(${rgb},1)`); g.addColorStop(1, `rgba(${rgb},0)`); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return c; };
  const c = mk(W, H), x = c.getContext('2d'), n = unit(eq(12.857, 27.13)), gc = eq(17.761, -28.94), k0 = dot(gc, n), u = unit(gc.map((v, i) => v - n[i] * k0)), v = unit(cross(n, u)), rnd = Math.random, G = () => (rnd() + rnd() + rnd() + rnd() - 2) / 2;
  const core = (t) => { const d = Math.min(t, TAU - t); return 0.2 + 0.8 * Math.exp(-Math.pow(d / 0.9, 2)); }, at = (t, off) => { const p = unit([0, 1, 2].map((i) => u[i] * Math.cos(t) + v[i] * Math.sin(t) + n[i] * off)); return { x: (0.5 - Math.atan2(p[2], p[0]) / TAU) * W, y: (0.5 - Math.asin(p[1]) / Math.PI) * H, lat: Math.asin(p[1]) }; };
  const put = (sp, q, r, al, sy = 1) => { const sx = 1 / Math.max(0.2, Math.cos(q.lat)); x.globalAlpha = al; for (const o of [0, -W, W]) { const X = q.x + o; if (X < -r * sx - 2 || X > W + r * sx + 2) continue; x.drawImage(sp, X - r * sx, q.y - r * sy, r * 2 * sx, r * 2 * sy); } };
  x.fillStyle = '#01020a'; x.fillRect(0, 0, W, H); const B = { w: blob('255,226,190'), b: blob('200,216,255'), r: blob('255,170,140'), d: blob('1,2,8') };
  for (let i = 0; i < 3800; i++) { const t = rnd() * TAU, q = at(t, G() * 0.16 * (1 + 0.6 * rnd())), b = core(t); put(rnd() < 0.5 ? B.w : rnd() < 0.8 ? B.b : B.r, q, (14 + rnd() * 60) * (0.6 + b * 0.8), (0.018 + rnd() * 0.03) * b * 1.3); }
  for (let i = 0; i < 700; i++) { const t = rnd() * TAU, q = at(t, G() * 0.06 + (rnd() < 0.5 ? -1 : 1) * 0.02), b = core(t); put(B.d, q, 8 + rnd() * 34, (0.06 + rnd() * 0.09) * b, 0.5); }
  for (const [rgb, t, off, r, a] of [['255,80,130', 0.9, 0.2, 90, 0.1], ['90,200,210', 3.8, -0.1, 120, 0.07], ['180,120,255', 5.2, 0.3, 80, 0.05]]) put(blob(rgb), at(t, off), r, a);
  for (let i = 0; i < 7000; i++) { const t = rnd() * TAU, q = at(t, G() * 0.2), b = core(t); if (rnd() > b + 0.1) continue; x.globalAlpha = 0.12 + rnd() * 0.5; x.fillStyle = rnd() < 0.5 ? '#fff' : '#ffe9cf'; x.fillRect(q.x, q.y, 1, 1); }
  x.fillStyle = '#dfe8ff'; for (let i = 0; i < 3500; i++) { x.globalAlpha = 0.1 + rnd() * 0.45; x.fillRect(rnd() * W, rnd() * H, 1, 1); }
  x.globalAlpha = 1; return c;
}

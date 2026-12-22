// the artworks. each one is a set of curves; the stage (stage.js) sews them with a fixed number of running stitches,
// and svgArt() below draws the same curves as dashed SVG paths for covers. no images, no libraries.
//
// a curve: { p: [[x, y], ...], c: thread colour 0..2 (fractions blend), r: how fast its stitches march along it,
//            s: spin around the centre (rad/s), w: wobble (> 0 drifts, < 0 shakes like a seismogram), t: thickness, d: density }
// units: the shorter half of the slot is 1. X and Y are the half-width and half-height, y points down.
import BHASHA from './bhasha.json';

const TAU = Math.PI * 2, { sin, cos, sqrt, abs, min, max, PI, pow, hypot, atan2, floor } = Math;
const rng = (seed) => () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const line = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n));
const circle = (r, o = {}, x = 0, y = 0, n = 0) => ({ p: line(n || max(16, floor(r * 90)), (u) => [x + r * cos(u * TAU), y + r * sin(u * TAU)]), ...o });
const seg = (x0, y0, x1, y1, o = {}) => ({ p: [[x0, y0], [x1, y1]], ...o });
const at = (pts, x, y, a, k = 1) => pts.map(([u, v]) => [x + k * (u * cos(a) - v * sin(a)), y + k * (u * sin(a) + v * cos(a))]);

/* ---------- motifs of alpana and kantha ---------- */
// a pointed petal along +x, from r0 to r1, half-width w
const petal = (r0, r1, w) => line(36, (u) => { const s = u < 0.5 ? u * 2 : 2 - u * 2; return [r0 + (r1 - r0) * s, (u < 0.5 ? 1 : -1) * w * pow(sin(PI * pow(s, 0.8)), 0.85)]; });
// a kalka (paisley): a teardrop wrapped around a curling spine
function kalka(len, w) {
  const L = [], R = []; let x = 0, y = 0;
  for (let i = 0; i <= 40; i++) {
    const u = i / 40, h = -0.35 + 3.3 * u * u, k = w * pow(sin(PI * pow(u, 0.5)), 0.9);
    L.push([x - sin(h) * k, y + cos(h) * k]); R.push([x + sin(h) * k, y - cos(h) * k]); x += (cos(h) * len) / 40; y += (sin(h) * len) / 40;
  }
  return [...L, ...R.reverse()];
}
const ringOf = (m, fn) => Array.from({ length: m }, (_, i) => fn((i / m) * TAU, i)).flat();
const scallop = (r, h, m, o) => ({ p: line(m * 14, (u) => { const a = u * TAU, k = r + h * abs(sin((a * m) / 2)); return [k * cos(a), k * sin(a)]; }), ...o });

export function alpana({ seed = 0 } = {}) {
  const q = rng(seed + 7), v = seed ? [6 + 2 * floor(q() * 4), 10 + 2 * floor(q() * 5), 8 + floor(q() * 7)] : [8, 16, 12], a = 0.035, b = -0.022, c = 0.014;
  const pt = (m, r0, r1, w, o, off = 0) => ringOf(m, (t) => ({ p: at(petal(r0, r1, w), 0, 0, t + off), ...o }));
  return [
    circle(0.035, { s: a, t: 1.2 }), circle(0.07, { s: a }),
    ...pt(v[0], 0.09, 0.27, 0.05, { s: a, t: 1.15 }), ...pt(v[0], 0.12, 0.22, 0.022, { s: a, c: 1 }), ...pt(v[0], 0.17, 0.33, 0.04, { s: a, c: 0.4 }, PI / v[0]),
    circle(0.36, { r: 0.35, t: 1.2 }), circle(0.385, { r: -0.35, c: 1 }),
    ...pt(v[1], 0.4, 0.57, 0.042, { s: b, t: 1.1 }), ...pt(v[1], 0.43, 0.53, 0.018, { s: b, c: 1 }),
    scallop(0.575, 0.035, v[1] * 2, { s: b, c: 0.5 }), circle(0.635, { r: 0.3, t: 1.25 }),
    ...ringOf(v[2], (t) => [
      { p: at(kalka(0.31, 0.068), 0.665 * cos(t), 0.665 * sin(t), t), s: c, t: 1.15 },
      { p: at(kalka(0.215, 0.038), 0.69 * cos(t + 0.012), 0.69 * sin(t + 0.012), t), s: c, c: 1 },
      circle(0.012, { s: c, c: 1 }, 0.9 * cos(t + TAU / v[2] / 2.1), 0.9 * sin(t + TAU / v[2] / 2.1), 8),
      ...[0.76, 0.82].map((r) => circle(0.009, { s: c }, r * cos(t + TAU / v[2] / 1.7), r * sin(t + TAU / v[2] / 1.7), 8)),
    ]),
    scallop(0.945, 0.04, v[2] * 4, { s: c, t: 1.1 }), circle(0.94, { r: -0.25, c: 0.6 }),
  ];
}

/* ---------- Gargantua: the rings of an accretion disk, placed where their light reaches a distant observer (Luminet 1979) ---------- */
function sweep(b, g) { // follow one ray inward from far away through the angle g; returns u = 1/r there (rs = 1)
  let u = 0, v = 1 / b; const n = 90, h = g / n, f = (x) => -x + 1.5 * x * x;
  for (let i = 0; i < n; i++) {
    const l1 = f(u), k2 = v + (h * l1) / 2, l2 = f(u + (h * v) / 2), k3 = v + (h * l2) / 2, l3 = f(u + (h * k2) / 2), k4 = v + h * l3, l4 = f(u + h * k3);
    u += (h * (v + 2 * k2 + 2 * k3 + k4)) / 6; v += (h * (l1 + 2 * l2 + 2 * l3 + l4)) / 6; if (u > 1.2) return 9;
  }
  return u;
}
function isoradial(r, inc, ghost) {
  const half = line(64, (q) => { // the right half; more points near the tips, where the curve turns sharply
    const th = q * PI, a = th + 0.4 * sin(2 * th), ct = 1 / Math.tan(inc); let g = Math.acos(cos(a) / hypot(cos(a), ct)); if (ghost) g = TAU - g;
    let lo = ghost ? 2.4 : 0.05, hi = 30; for (let i = 0; i < 22; i++) { const m = (lo + hi) / 2; if (sweep(m, g) > 1 / r) lo = m; else hi = m; }
    return [lo * sin(a), lo * cos(a) * (ghost ? -1 : 1)];
  });
  return [...half, ...half.slice(0, -1).reverse().map(([x, y]) => [-x, y])];
}
export function gargantua({ X }) {
  const out = [], inc = 1.42, R = 10.5, k = min(0.98 * X, 1.55) / R, sc = (p) => p.map(([x, y]) => [x * k, y * k]);
  for (let i = 0; i < 19; i++) { const r = 3 + ((R - 3) * i) / 18, p = sc(isoradial(r, inc)); out.push({ p, c: min(2, i / 9), r: 5 * pow(r, -1.5) + 0.25, t: 1.5 - i * 0.035, d: 1.35 - i * 0.03 }); }
  for (const r of [3, 4.5, 8]) out.push({ p: sc(isoradial(r, inc, true)), c: 0, r: 0.9, t: 1.1 });
  return out;
}

/* ---------- EarthPulse: a seismograph drum. one row per stretch of time, one earthquake dying away ---------- */
export function earthpulse({ X, Y }) {
  const q = rng(4), rows = 21, out = [], ev = 7;
  for (let j = 0; j < rows; j++) {
    const y = -Y * 0.94 + (1.88 * Y * j) / (rows - 1), ph = q() * 9, pts = [];
    const N = floor(150 * X);
    for (let i = 0; i <= N; i++) {
      const u = i / N, time = j + u - (ev + 0.24); // in rows since the quake
      const big = time > 0 ? 0.34 * Y * Math.exp(-time * 1.5) * min(1, time * 40) + 0.0 : 0, s = time > 0.13 ? 1 : 0.4;
      const n = 0.006 * sin(u * 61 + ph) + 0.004 * sin(u * 143 + ph * 2), am = big * s;
      pts.push([-X + 2 * X * u, y + n + am * (sin(u * 210 * X + ph) * 0.6 + sin(u * 133 * X + ph) * 0.4)]);
    }
    out.push({ p: pts, c: j < ev ? 1.4 : j === ev ? 0 : min(1.4, (j - ev) * 0.35), w: -0.03, t: j === ev ? 1.5 : 1, r: 0.5, d: j >= ev && j < ev + 3 ? 0.8 : 1 });
  }
  return out;
}

/* ---------- Science: Vogel's sunflower, one seed every 137.508 degrees ---------- */
export function science() {
  const out = [], N = 620;
  for (let i = 3; i < N; i++) {
    const r = 0.98 * sqrt(i / N), a = (i * 137.508 * PI) / 180, k = 0.011 + 0.014 * r, x = r * cos(a), y = r * sin(a);
    out.push({ p: at([[-k * 1.25, 0], [0, -k * 0.75], [k * 1.25, 0], [0, k * 0.75], [-k * 1.25, 0]], x, y, a), c: i % 13 < 4 ? 0 : i % 13 < 8 ? 1 : 2, s: 0.03, t: 1.1 });
  }
  return out;
}

/* ---------- Schemify: loose threads come in, sorted columns go out ---------- */
export function schemify({ X, Y }) {
  const q = rng(21), T = 40, G = 5, out = [], order = Array.from({ length: T }, (_, i) => i).sort(() => q() - 0.5);
  for (let i = 0; i < T; i++) {
    const g = floor((i / T) * G), y1 = -Y * 0.86 + (1.72 * Y * i) / T + (g - 2) * Y * 0.045, y0 = -Y * 0.95 + (1.9 * Y * order[i]) / T;
    const f1 = 2 + q() * 5, f2 = 5 + q() * 7, p1 = q() * 9, p2 = q() * 9, am = (0.16 + q() * 0.22) * Y;
    out.push({ p: line(120, (u) => { const s = min(1, max(0, (u - 0.1) / 0.5)), e = s * s * (3 - 2 * s); return [-X + 2 * X * u + (1 - e) * 0.09 * sin(u * f2 * 4 + p2), y0 + (y1 - y0) * e + (1 - e) * am * (sin(u * f1 * 3 + p1) + 0.5 * sin(u * f2 * 5 + p2)) * 0.8]; }), c: [0, 1, 2, 0.5, 1.5][g], r: 0.7, t: 1.1 });
  }
  return out;
}

/* ---------- Bangla Sentiment: the word bhasha (language), filled with rows of running stitch ---------- */
export function bangla({ X }) {
  const k = min(X, 1.5) * 0.98, out = [];
  BHASHA.rows.forEach(([y, ...runs], j) => { for (let i = 0; i < runs.length; i += 2) if (runs[i + 1] - runs[i] > 0.008) out.push({ p: [[runs[i] * k, y * k], [runs[i + 1] * k, y * k]], c: (j / BHASHA.rows.length) * 1.6, r: j % 2 ? 0.3 : -0.3, t: 1.25 }); });
  return out;
}

/* ---------- Sol-Mesh: peers linked to their nearest neighbours, nothing in the middle ---------- */
export function solmesh({ X, Y }) {
  const q = rng(12), N = [], out = [];
  for (let k = 0; k < 4000 && N.length < 24; k++) { const x = (q() * 2 - 1) * (X - 0.12), y = (q() * 2 - 1) * (Y - 0.12); if (N.every((o) => hypot(o[0] - x, o[1] - y) > 0.34 * sqrt(X * Y))) N.push([x, y]); }
  N.forEach((a, i) => N.forEach((b, j) => {
    if (j <= i) return; const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, d = hypot(a[0] - b[0], a[1] - b[1]);
    if (N.some((c, k) => k !== i && k !== j && hypot(c[0] - mx, c[1] - my) < d / 2)) return; // Gabriel graph
    const nx = ((a[1] - b[1]) / d) * 0.012, ny = ((b[0] - a[0]) / d) * 0.012, m = 0.07, dx = ((b[0] - a[0]) / d) * m, dy = ((b[1] - a[1]) / d) * m;
    out.push(seg(a[0] + dx + nx, a[1] + dy + ny, b[0] - dx + nx, b[1] - dy + ny, { r: 1.1, c: 1, d: 0.8 }), seg(b[0] - dx - nx, b[1] - dy - ny, a[0] + dx - nx, a[1] + dy - ny, { r: 1.1, c: 2, d: 0.8 }));
  }));
  N.forEach(([x, y], i) => { for (const r of i % 3 ? [0.018, 0.04, 0.06] : [0.018, 0.04, 0.062, 0.085]) out.push(circle(r, { c: r < 0.03 ? 0 : 0.3, t: 1.3, r: 0.4 }, x, y, 24)); });
  return out;
}

/* ---------- Lantern Keeper: a moon over dark water, and fireflies ---------- */
export function lantern({ X, Y }) {
  const q = rng(9), out = [], mx = X * 0.18, my = -Y * 0.28, R = 0.56, hz = Y * 0.36;
  for (let i = 0; i < 30; i++) { const y = -R + ((i + 0.5) * 2 * R) / 30, h = sqrt(R * R - y * y); out.push(seg(mx - h, my + y, mx + h, my + y, { c: 0, t: 1.2, r: i % 2 ? 0.12 : -0.12 })); }
  for (let j = 0; j < 15; j++) {
    const y = hz + pow(j / 14, 1.35) * (Y * 0.96 - hz), half = R * (0.35 + 0.5 * (j / 14));
    out.push({ p: line(90, (u) => [-X + 2 * X * u, y + 0.007 * sin(u * 30 * X + j)]), c: 2, r: 0.25 + 0.05 * j, d: 0.7 });
    if (j % 2 === 0) out.push(seg(mx - half, y - 0.014, mx + half * (0.7 + 0.5 * q()), y - 0.014, { c: 0, t: 1.3, r: 0.3 }));
  }
  for (let i = 0; i < 90; i++) { const x = (q() * 2 - 1) * X * 0.97, y = -Y * 0.9 + q() * Y * 1.7, k = 0.008 + q() * 0.016, a = q() * 3; for (let j = 0; j < 3; j++) { const t = a + (j * PI) / 3; out.push(seg(x - k * cos(t), y - k * sin(t), x + k * cos(t), y + k * sin(t), { c: 1, w: 0.05, t: 1.3 })); } }
  return out;
}

/* ---------- Anime Assault: manga focus lines over a city ---------- */
export function anime({ X, Y }) {
  const q = rng(31), out = [], cy = -Y * 0.12, base = Y * 0.97;
  for (let i = 0; i < 150; i++) { const a = (i / 150) * TAU + q() * 0.03, r0 = 0.3 + q() * 0.34, r1 = hypot(X, Y) * (0.75 + q() * 0.3); let k = r1; k = min(k, abs(cos(a)) > 1e-3 ? X / abs(cos(a)) : 9, sin(a) > 0 ? (Y * 0.42 - cy) / sin(a) : sin(a) < -1e-3 ? (Y + cy) / -sin(a) : 9); if (k > r0) out.push(seg(r0 * cos(a), cy + r0 * sin(a), k * cos(a), cy + k * sin(a), { c: i % 3 ? 0 : 1, r: 1.6, t: 0.8 + q() * 0.8, d: 0.7 })); }
  for (let x = -X; x < X - 0.02;) {
    const w = min(0.1 + q() * 0.13, X - x), mid = Math.exp(-pow(x / (X * 0.5), 2)), h = (0.28 + q() * 0.34 + mid * 0.26) * Y, y = base - h;
    out.push({ p: [[x, base], [x, y], [x + w * 0.9, y], [x + w * 0.9, base]], c: 2, t: 1.3, r: 0.3 });
    if (q() > 0.6) out.push(seg(x + w * 0.45, y, x + w * 0.45, y - 0.14, { c: 2 }));
    for (let yy = y + 0.05; yy < base - 0.02; yy += 0.05) for (let xx = x + 0.03; xx < x + w * 0.9 - 0.02; xx += 0.036) if (q() > 0.42) out.push(seg(xx, yy, xx + 0.014, yy, { c: q() > 0.75 ? 1 : 0, d: 1.6, t: 1.2 }));
    x += w;
  }
  return out;
}

/* ---------- WebVid: the sun going down behind the hills, one frame of film ---------- */
export function webvid({ X, Y }) {
  const out = [], q = rng(3), H = min(Y * 0.82, X / 1.5), sx = X * 0.12, sy = -H * 0.05, R = H * 0.42;
  for (let i = 0; i < 24; i++) { const y = -R + ((i + 0.5) * 2 * R) / 24; if (sy + y > H * 0.16) break; const h = sqrt(R * R - y * y); out.push(seg(sx - h, sy + y, sx + h, sy + y, { c: 0, t: 1.4, r: 0.15 })); }
  for (let j = 0; j < 5; j++) {
    const b = H * (0.14 + j * 0.155), p = q() * 9, am = H * (0.05 + 0.02 * j);
    for (let k = 0; k < 5; k++) out.push({ p: line(110, (u) => { const x = -X * 0.96 + 1.92 * X * u; return [x, min(H * 0.97, b + k * H * 0.032 - am * (sin(x * (2.1 + j * 0.5) + p) + 0.4 * sin(x * 5.3 + p * 2)) * (1 - k * 0.12))]; }), c: 1 + (j / 4) * 1, r: 0.18 + j * 0.12, t: 0.95 + j * 0.08 });
  }
  for (const s of [-1, 1]) { out.push(seg(-X, s * H, X, s * H, { c: 2, t: 1.3 })); const m = floor(X * 9); for (let i = 0; i < m; i++) { const x = -X + ((i + 0.5) * 2 * X) / m, y = s * (H + 0.07); if (abs(y) + 0.03 < Y) out.push({ p: [[x - 0.03, y - 0.022], [x + 0.03, y - 0.022], [x + 0.03, y + 0.022], [x - 0.03, y + 0.022], [x - 0.03, y - 0.022]], c: 2 }); } }
  return out;
}

/* ---------- a year on GitHub in cross-stitch: weeks across, days down. busier days get more thread ---------- */
export function calendar({ X, Y, weeks = [] }) {
  const out = [], W = weeks.length || 53, bands = X / Y > 2.2 ? 1 : X / Y > 1 ? 2 : 4, per = Math.ceil(W / bands), g = min((2 * X) / per, (2 * Y) / (bands * 8.4 - 1.4)), ox = (-per * g) / 2, oy = (-(bands * 8.4 - 1.4) * g) / 2;
  weeks.forEach((wk, i) => wk.forEach((d, j) => {
    if (!d) return; const x = ox + ((i % per) + 0.5) * g, y = oy + (floor(i / per) * 8.4 + j + 0.5) * g, l = d[0], k = g * 0.36;
    if (!l) { out.push(seg(x - g * 0.07, y, x + g * 0.07, y, { c: 2, d: 2 })); return; }
    for (let m = 0; m < l; m++) { const o = (m - (l - 1) / 2) * g * 0.17; out.push(seg(x - k + o, y - k, x + k + o, y + k, { c: l > 2 ? 0 : 1, d: 1.2, t: 1.2 }), seg(x - k + o, y + k, x + k + o, y - k, { c: l > 2 ? 0 : 1, d: 1.2, t: 1.2 })); }
  }));
  return out;
}

/* ---------- one loose thread ---------- */
export function thread({ X, Y }) {
  return [0, 1, 2].map((j) => ({ p: line(420, (u) => { const a = u * TAU * 3.5 + j * 0.16; return [-X * 1.15 + 2.3 * X * u + max(0.34, X * 0.17) * sin(a) + 0.05 * j, Y * 0.42 * sin(u * 5.2 + 0.6) + 0.4 * cos(a) + 0.035 * j]; }), c: j === 1 ? 1 : 0, r: 0.4 + j * 0.1, t: 1.1 }));
}

/* ---------- the border of a sari ---------- */
export function border({ X, Y }) {
  const out = [], hl = (y, o) => out.push({ p: line(60, (u) => [-X + 2 * X * u, y * Y]), ...o }), m = max(3, Math.round(X / Y / 1.02)), g = (2 * X) / m;
  hl(-0.95, { r: 0.5, t: 1.4 }); hl(-0.87, { r: -0.5, c: 1 }); hl(0.62, { r: 0.5, t: 1.4 }); hl(0.7, { r: -0.5, c: 1 }); hl(0.96, { r: 0.4, t: 1.4 });
  out.push({ p: line(m * 40, (u) => [-X + 2 * X * u, Y * (0.9 - 0.13 * abs(sin(u * m * 3 * PI)))]), r: 0.3 });
  out.push({ p: line(m * 40, (u) => [-X + 2 * X * u, Y * (-0.82 + 0.12 * abs(sin(u * m * 4 * PI)))]), r: -0.3, c: 0.6 });
  for (let i = 0; i < m; i++) {
    const x = -X + (i + 0.5) * g, k = Y;
    for (const [L, w, c, dx, dy] of [[1.12, 0.25, 0, 0, 0.5], [0.86, 0.165, 1, -0.02, 0.39], [0.58, 0.075, 0.4, -0.035, 0.26]]) out.push({ p: at(kalka(L, w), x + (dx - 0.2) * k, dy * k, -PI / 2 + 0.12, k), c, r: 0.35, t: 1.15 });
    if (i === m - 1) break;
    for (let n = 0; n < 8; n++) out.push({ p: at(petal(0.03, 0.15, 0.032), x + g / 2, 0.02 * k, (n / 8) * TAU, k), c: n % 2 });
    out.push(circle(0.2 * k, { c: 1, r: 0.4 }, x + g / 2, 0.02 * k), circle(0.24 * k, { r: -0.4 }, x + g / 2, 0.02 * k));
  }
  return out;
}

export const FORMS = { alpana, gargantua, earthpulse, science, schemify, bangla, solmesh, lantern, anime, webvid, calendar, thread, border };

/* ---------- sewing: turn curves into n stitches of [x, y, angle, length, colour, rate, spin, wobble, thickness] ---------- */
export const STRIDE = 9;
// `scale` is px per unit: when n would make the stitches shorter than about 8 px, fewer are sewn and the spare ones lie double,
// so the thread always reads as running stitch and every artwork still has exactly n stitches to pass on
export function sew(curves, total, scale = 0) {
  const len = curves.map((c) => { let l = 0; for (let i = 1; i < c.p.length; i++) l += hypot(c.p[i][0] - c.p[i - 1][0], c.p[i][1] - c.p[i - 1][1]); return l; });
  const all = len.reduce((a, l, i) => a + l * (curves[i].d || 1), 0), n = scale ? min(total, floor((all * scale) / 8.5)) : total, out = new Float32Array(n * STRIDE);
  let k = 0, carry = 0;
  curves.forEach((c, ci) => {
    const want = (len[ci] * (c.d || 1) * n) / all + carry, m = floor(want); carry = want - m; if (m < 1) return;
    const step = len[ci] / m, P = c.p; let j = 1, acc = 0, sl = hypot(P[1][0] - P[0][0], P[1][1] - P[0][1]);
    for (let i = 0; i < m && k < n; i++, k++) {
      const s = (i + 0.5) * step; while (acc + sl < s && j < P.length - 1) { acc += sl; j++; sl = hypot(P[j][0] - P[j - 1][0], P[j][1] - P[j - 1][1]); }
      const u = sl ? (s - acc) / sl : 0, a = P[j - 1], b = P[j];
      out.set([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, atan2(b[1] - a[1], b[0] - a[0]), step * 0.62, c.c || 0, c.r || 0, c.s || 0, c.w || 0, c.t || 1], k * STRIDE);
    }
  });
  for (; k < n; k++) out.set(out.subarray(max(0, k - 40) * STRIDE, max(0, k - 40) * STRIDE + STRIDE), k * STRIDE);
  if (n === total) return out;
  const dbl = new Float32Array(total * STRIDE); for (let i = 0; i < total; i++) { const o = floor((i * n) / total) * STRIDE; dbl.set(out.subarray(o, o + STRIDE), i * STRIDE); }
  return dbl;
}

/* ---------- the same art as an SVG string, for covers and for browsers without WebGL2 ---------- */
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const mixThread = (T, c) => { const i = min(1, floor(c)), f = c - i, a = hex(T[i]), b = hex(T[i + 1]); return '#' + a.map((v, k) => Math.round(v + (b[k] - v) * f).toString(16).padStart(2, '0')).join(''); };
export function svgArt(name, threads, { w = 960, h = 600, pad = 0.9, opts = {}, stitch = 9, width = 2.4 } = {}) {
  const u = (min(w, h) / 2) * pad, X = (w / 2 / u) * pad, Y = (h / 2 / u) * pad, groups = new Map();
  for (const c of (FORMS[name] || alpana)({ X, Y, ...opts })) {
    const key = mixThread(threads, min(2, c.c || 0)) + '|' + ((c.t || 1) * width).toFixed(1); let last = null, d = '';
    c.p.forEach(([x, y], i) => { const px = w / 2 + x * u, py = h / 2 + y * u; if (last && i < c.p.length - 1 && hypot(px - last[0], py - last[1]) < stitch * 0.45) return; d += (last ? 'L' : 'M') + px.toFixed(0) + ' ' + py.toFixed(0); last = [px, py]; });
    groups.set(key, (groups.get(key) || '') + d);
  }
  return `<svg viewBox="0 0 ${w} ${h}" fill="none" stroke-linecap="round" stroke-dasharray="${stitch * 0.6} ${stitch * 0.7}" aria-hidden="true">${[...groups].map(([k, d]) => { const [c, t] = k.split('|'); return `<path d="${d}" stroke="${c}" stroke-width="${t}"/>`; }).join('')}</svg>`;
}

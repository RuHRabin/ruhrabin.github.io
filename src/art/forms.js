// the star forms: each one arranges the same stars into a picture of one project. all of it is computed, no images or models.
//
// a star is 12 numbers: x, y, z, size | colour 0..2, brightness, spin (rad/s around the vertical axis), wobble (> 0 drifts, < 0 pulses)
//                     | dx, dy, dz, rate: it glides along (dx, dy, dz) and starts again, so a line of stars reads as a stream
// units: the shorter half of the slot is 1. X and Y are the half-width and half-height. y points up, z towards you.
import BHASHA from './bhasha.json';
import LAND from './land.json';

const { PI, sin, cos, sqrt, abs, min, max, pow, hypot, floor, exp } = Math, TAU = PI * 2, GOLD = PI * (3 - sqrt(5));
export const STRIDE = 12;
const rng = (seed) => () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const gauss = (q) => (q() + q() + q() + q() - 2) / 1.0;
const S = (x, y, z, o = {}) => [x, y, z, o.s ?? 1, o.c ?? 0, o.b ?? 0.8, o.spin ?? 0, o.w ?? 0, ...(o.d || [0, 0, 0]), o.r ?? 0];

// n stars spread evenly along a list of points, gliding along it
function flow(out, pts, n, o = {}) {
  const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], (pts[i][2] || 0) - (pts[i - 1][2] || 0)));
  const total = L[L.length - 1], step = total / n; let j = 1;
  for (let i = 0; i < n; i++) {
    const s = (i + 0.5) * step; while (L[j] < s && j < pts.length - 1) j++;
    const u = (s - L[j - 1]) / (L[j] - L[j - 1] || 1), a = pts[j - 1], b = pts[j], l = L[j] - L[j - 1] || 1, k = step / l;
    out.push(S(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, (a[2] || 0) + ((b[2] || 0) - (a[2] || 0)) * u, { ...o, d: [(b[0] - a[0]) * k, (b[1] - a[1]) * k, ((b[2] || 0) - (a[2] || 0)) * k], c: typeof o.c === 'function' ? o.c(u, i / n) : o.c, b: typeof o.b === 'function' ? o.b(i / n) : o.b }));
  }
}
const line = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n));

/* a spiral galaxy: where every journey starts */
export function galaxy(n) {
  const q = rng(5), out = [];
  for (let i = 0; i < n; i++) {
    const k = i / n;
    if (k < 0.16) { const r = 0.2 * pow(q(), 0.7), a = q() * TAU, p = Math.acos(2 * q() - 1); out.push(S(r * sin(p) * cos(a), r * cos(p) * 0.6, r * sin(p) * sin(a), { c: 1.6 + q() * 0.4, b: 0.75, s: 0.9, spin: 0.09 })); continue; }
    const r = 0.1 + 0.98 * pow(q(), 0.72), arm = floor(q() * 2) * PI, off = gauss(q) * (0.34 - 0.12 * r) + (q() < 0.2 ? (q() - 0.5) * 2.4 : 0), a = arm + 3.1 * Math.log(r + 0.12) + off, big = q();
    out.push(S(r * cos(a), gauss(q) * 0.028 * (1.4 - r), r * sin(a), { c: min(2, max(0, 1.5 - r * 1.5 + gauss(q) * 0.35)), b: 0.35 + 0.6 * q(), s: big > 0.985 ? 2.6 : 0.6 + q() * 0.8, spin: 0.09 }));
  }
  return out;
}

/* Gargantua: rings of an accretion disk, placed where their bent light reaches a distant observer (after Luminet, 1979) */
function sweep(b, g) { // follow one ray inward from far away through the angle g; returns 1/r there (Schwarzschild radius = 1)
  let u = 0, v = 1 / b; const n = 80, h = g / n, f = (x) => -x + 1.5 * x * x;
  for (let i = 0; i < n; i++) {
    const l1 = f(u), k2 = v + (h * l1) / 2, l2 = f(u + (h * v) / 2), k3 = v + (h * l2) / 2, l3 = f(u + (h * k2) / 2), k4 = v + h * l3, l4 = f(u + h * k3);
    u += (h * (v + 2 * k2 + 2 * k3 + k4)) / 6; v += (h * (l1 + 2 * l2 + 2 * l3 + l4)) / 6; if (u > 1.2) return 9;
  }
  return u;
}
function isoradial(r, inc, ghost) {
  const half = line(56, (q) => { // more points near the tips, where the curve turns sharply
    const th = q * PI, a = th + 0.4 * sin(2 * th), ct = 1 / Math.tan(inc); let g = Math.acos(cos(a) / hypot(cos(a), ct)); if (ghost) g = TAU - g;
    let lo = ghost ? 2.4 : 0.05, hi = 30; for (let i = 0; i < 20; i++) { const m = (lo + hi) / 2; if (sweep(m, g) > 1 / r) lo = m; else hi = m; }
    return [lo * sin(a), -lo * cos(a) * (ghost ? -1 : 1), 0];
  });
  return [...half, ...half.slice(0, -1).reverse().map(([x, y]) => [-x, y, 0])];
}
export function gargantua(n, { X }) {
  const out = [], R = 11, k = min(X, 1.6) / R, RINGS = 26, sc = (p) => p.map(([x, y]) => [x * k, y * k, 0]), w = []; let sum = 0;
  for (let i = 0; i < RINGS; i++) { const r = 3 + ((R - 3) * i) / (RINGS - 1); w.push(r * (1.5 - i / RINGS)); sum += w[i]; }
  for (let i = 0; i < RINGS; i++) {
    const r = 3 + ((R - 3) * i) / (RINGS - 1), u = i / (RINGS - 1), p = sc(isoradial(r, 1.42));
    // the side of the disk turning towards us is brighter (relativistic beaming)
    flow(out, p, floor((0.9 * n * w[i]) / sum), { c: min(2, u * 2.1), b: (t) => (0.95 - 0.5 * u) * (0.62 + 0.42 * (t < 0.5 ? -1 : 1) * sin(PI * (t < 0.5 ? t * 2 : (t - 0.5) * 2))) + 0.08, s: 1.25 - 0.45 * u, r: 5 * pow(r, -1.5) + 0.2 });
  }
  flow(out, sc(isoradial(3, 1.42, true)), floor(n * 0.055), { c: 0, b: 0.7, s: 0.8, r: 0.9 }); flow(out, sc(isoradial(6, 1.42, true)), floor(n * 0.04), { c: 0.4, b: 0.35, s: 0.7, r: 0.6 });
  return out;
}

/* EarthPulse: the Earth in points, with rings at the five largest earthquakes ever recorded */
const QUAKES = [[-38.14, -73.41], [60.91, -147.34], [3.3, 95.98], [38.3, 142.37], [52.62, 159.78]]; // Valdivia 1960, Alaska 1964, Sumatra 2004, Tohoku 2011, Kamchatka 1952
const onSphere = (lat, lon, r) => { const a = (lat * PI) / 180, b = (lon * PI) / 180; return [r * cos(a) * sin(b), r * sin(a), r * cos(a) * cos(b)]; };
export function globe(n) {
  const out = [], R = 0.93, sp = 0.13, bits = Uint8Array.from(atob(LAND.land), (c) => c.charCodeAt(0)), ids = [];
  for (let i = 0; i < LAND.n; i++) if (bits[i >> 3] & (1 << (i & 7))) ids.push(i);
  const m = min(ids.length, floor(n * 0.5));
  for (let j = 0; j < m; j++) { const i = ids[floor((j * ids.length) / m)], y = 1 - (2 * (i + 0.5)) / LAND.n, lon = i * GOLD, r = sqrt(1 - y * y); out.push(S(R * r * sin(lon), R * y, R * r * cos(lon), { c: 0.15 + 0.6 * abs(y), b: 1.05, s: 1.15, spin: sp })); }
  const rings = 4, per = floor((n * 0.3) / (QUAKES.length * rings));
  QUAKES.forEach(([lat, lon], k) => {
    const c = onSphere(lat, lon, 1), e = [c[2], 0, -c[0]], l = hypot(...e), E = e.map((v) => v / l), N = [c[1] * E[2] - c[2] * E[1], c[2] * E[0] - c[0] * E[2], c[0] * E[1] - c[1] * E[0]];
    for (let g = 0; g < rings; g++) for (let i = 0; i < per; i++) { const a = (i / per) * TAU, h = 0.05 + g * 0.075; out.push(S(...[0, 1, 2].map((d) => (R + 0.012) * (cos(h) * c[d] + sin(h) * (cos(a) * E[d] + sin(a) * N[d]))), { c: 2, b: 1, s: 1.15, spin: sp, w: -(0.001 + ((g / rings + k * 0.21) % 1)) })); }
  });
  const rest = n - out.length; for (let i = 0; i < rest; i++) { const y = 1 - (2 * (i + 0.5)) / rest, a = i * GOLD, r = sqrt(1 - y * y); out.push(S(R * r * sin(a), R * y, R * r * cos(a), { c: 1, b: 0.2, s: 0.6, spin: sp })); }
  return out;
}

/* Science: the Solar System. true relative speeds, distances compressed (square root) so all eight orbits fit */
const PLANETS = [[0.387, 0.013, 1.2], [0.723, 0.022, 1.7], [1, 0.024, 0], [1.524, 0.018, 2], [5.203, 0.062, 1.6], [9.537, 0.05, 1.4], [19.19, 0.034, 0.4], [30.07, 0.033, 0.1]];
export function solar(n, { X }) {
  const q = rng(8), out = [], k = min(1.35, X) / sqrt(30.07), at = [2.1, 4.4, 0.7, 5.4, 1.2, 3.6, 5.9, 2.7];
  for (let i = 0; i < n * 0.09; i++) { const y = 1 - (2 * (i + 0.5)) / (n * 0.09), a = i * GOLD, r = sqrt(1 - y * y), R = 0.075; out.push(S(R * r * cos(a), R * y, R * r * sin(a), { c: 1.7 + 0.3 * q(), b: 0.95, s: 1.1, spin: 0.3 })); }
  PLANETS.forEach(([a, R, c], i) => {
    const r = sqrt(a) * k + 0.05, sp = 0.42 * pow(a, -1.5), m = floor(n * (0.03 + 0.007 * i)), body = floor(n * (0.012 + R * 0.75));
    for (let j = 0; j < m; j++) { const t = (j / m) * TAU, tail = 1 - ((at[i] - t + TAU * 2) % TAU) / TAU; out.push(S(r * cos(t), 0, -r * sin(t), { c: 0.2, b: 0.16 + 0.6 * pow(tail, 4), s: 0.7, spin: sp })); }
    for (let j = 0; j < body; j++) { const y = 1 - (2 * (j + 0.5)) / body, t = j * GOLD, h = sqrt(1 - y * y); out.push(S(r * cos(at[i]) + R * h * cos(t), R * y, -r * sin(at[i]) + R * h * sin(t), { c, b: 0.34, s: 0.9, spin: sp })); }
    if (i === 5) for (let j = 0; j < n * 0.03; j++) { const t = q() * TAU, h = R * (1.5 + 0.8 * q()); out.push(S(r * cos(at[i]) + h * cos(t), h * sin(t) * 0.35, -r * sin(at[i]) + h * sin(t) * 0.9, { c: 1.3, b: 0.6, s: 0.6, spin: sp })); }
  });
  while (out.length < n) { const a = 2.2 + q() * 1.1, t = q() * TAU, r = sqrt(a) * k + 0.05; out.push(S(r * cos(t), gauss(q) * 0.012, -r * sin(t), { c: 0.9, b: 0.3, s: 0.5, spin: 0.42 * pow(a, -1.5) })); }
  return out;
}

/* Schemify: a cloud of loose records streams in and leaves as ordered columns */
export function streams(n, { X, Y }) {
  const q = rng(21), T = 40, G = 5, out = [], order = line(T - 1, (u) => Math.round(u * (T - 1))).sort(() => q() - 0.5);
  for (let i = 0; i < T; i++) {
    const g = floor((i / T) * G), y1 = -Y * 0.8 + (1.6 * Y * i) / T + (g - 2) * Y * 0.05, y0 = -Y * 0.9 + (1.8 * Y * order[i]) / T, f1 = 2 + q() * 5, f2 = 5 + q() * 7, p1 = q() * 9, p2 = q() * 9, am = (0.16 + q() * 0.24) * Y;
    flow(out, line(110, (u) => { const s = min(1, max(0, (u - 0.1) / 0.5)), e = s * s * (3 - 2 * s), m = 1 - e; return [-X + 2 * X * u + m * 0.09 * sin(u * f2 * 4 + p2), y0 + (y1 - y0) * e + m * am * (sin(u * f1 * 3 + p1) + 0.5 * sin(u * f2 * 5 + p2)) * 0.8, m * 0.6 * sin(u * f1 * 4 + p2)]; }), floor(n / T), { c: (u, t) => [0, 1, 2, 0.5, 1.5][g] * min(1, t * 2.2), b: (t) => 0.35 + 0.5 * t, s: 0.95, r: 0.9 });
  }
  return out;
}

/* Bangla Sentiment: the word bhasha, "language", as a constellation */
export function bhasha(n, { X }) {
  const q = rng(2), k = min(X, 1.5) * 0.96, out = [], runs = []; let total = 0;
  for (const [y, ...r] of BHASHA.rows) for (let i = 0; i < r.length; i += 2) { const l = r[i + 1] - r[i]; if (l > 0.004) { runs.push([y, r[i], l]); total += l; } }
  for (const [y, x, l] of runs) { const m = Math.round((l / total) * n * 0.9); for (let i = 0; i < m; i++) { const u = q(), big = q(); out.push(S((x + l * u) * k, -(y + (q() - 0.5) * 0.014) * k, gauss(q) * 0.05, { c: min(2, (y + 0.36) * 2.6), b: 0.45 + 0.5 * q(), s: big > 0.985 ? 2.4 : 0.6 + 0.6 * q(), w: 0.006 })); } }
  while (out.length < n) out.push(S((q() * 2 - 1) * X, (q() * 2 - 1) * 0.95, (q() - 0.5) * 1.4, { b: 0.2 + 0.3 * q(), s: 0.6, w: 0.03 }));
  return out;
}

/* Sol-Mesh: peers linked to their nearest neighbours, traffic both ways, nothing in the middle */
export function mesh(n) {
  const q = rng(12), P = [], out = [], sp = 0.1, links = [];
  for (let i = 0; i < 26; i++) { const y = 1 - (2 * (i + 0.5)) / 26, a = i * GOLD + q() * 0.6, r = sqrt(1 - y * y), R = 0.74 + 0.22 * q(); P.push([R * r * cos(a), R * y, R * r * sin(a)]); }
  P.forEach((a, i) => P.forEach((b, j) => { if (j <= i) return; const m = [0, 1, 2].map((d) => (a[d] + b[d]) / 2), l = hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); if (l < 0.95 && !P.some((c, k) => k !== i && k !== j && hypot(c[0] - m[0], c[1] - m[1], c[2] - m[2]) < l * 0.5)) links.push([a, b, l]); }));
  const tot = links.reduce((s, l) => s + l[2], 0);
  for (const [a, b, l] of links) { const m = floor((n * 0.27 * l) / tot); flow(out, [a, b], m, { c: 0.6, b: 0.55, s: 0.75, r: 0.8, spin: sp }); flow(out, [b, a].map((p) => [p[0], p[1] + 0.012, p[2]]), m, { c: 1.4, b: 0.55, s: 0.75, r: 0.8, spin: sp }); }
  const per = floor((n - out.length) / P.length);
  P.forEach((p, k) => { for (let i = 0; i < per; i++) { const y = 1 - (2 * (i + 0.5)) / per, a = i * GOLD, r = sqrt(1 - y * y), R = i % 5 === 0 ? 0.075 : 0.034; out.push(S(p[0] + R * r * cos(a), p[1] + R * y, p[2] + R * r * sin(a), { c: i % 5 === 0 ? 1.6 : 0, b: i % 5 === 0 ? 0.42 : 0.32, s: 0.8, spin: sp, w: k % 4 === 0 ? -(0.001 + (k * 0.13) % 1) : 0 })); } });
  return out;
}

/* Lantern Keeper: a moon over dark water, and fireflies */
export function moon(n, { X, Y }) {
  const q = rng(9), out = [], cx = X * 0.12, cy = Y * 0.3, R = 0.52, m = floor(n * 0.5), hz = -Y * 0.36;
  const mare = (x, y, z) => 0.5 + 0.5 * sin(x * 7 + 1.3 * sin(y * 6)) * cos(y * 5 + z * 4);
  for (let i = 0; i < m; i++) { const z = 1 - (i + 0.5) / m, a = i * GOLD, r = sqrt(1 - z * z), x = r * cos(a), y = r * sin(a), lit = max(0, x * -0.55 + y * 0.35 + z * 0.76); out.push(S(cx + R * x, cy + R * y, R * z * 0.5, { c: 0.3, b: 0.05 + 0.85 * lit * (0.35 + 0.65 * mare(x, y, z)), s: 0.95 })); }
  for (let j = 0; j < 30; j++) { const d = pow(j / 29, 1.5), y = hz - d * (Y * 0.6), w = floor(n * 0.0158); for (let i = 0; i < w; i++) { const x = -X + (2 * X * (i + q())) / w, g = exp(-pow((x - cx) / (0.16 + d * 0.4), 2)); out.push(S(x, y + 0.012 * sin(x * 14 + j), d * 0.5, { c: g > 0.25 ? 0.4 : 2, b: 0.14 + 0.85 * g * q(), s: 0.7 + d * 0.5, d: [0.05, 0, 0], r: 0.25, w: 0.004 })); } }
  while (out.length < n) out.push(S((q() * 2 - 1) * X, -Y * 0.8 + q() * Y * 1.5, (q() - 0.3) * 0.9, { c: 1, b: 0.9, s: q() > 0.7 ? 2.7 : 1.4, w: 0.09 }));
  return out.slice(0, n);
}

/* Anime Assault: hyperspace over a city */
export function city(n, { X, Y }) {
  const q = rng(31), out = [], cy = Y * 0.14, base = -Y * 0.95;
  for (let i = 0; i < 170; i++) { const a = (i / 170) * TAU + q() * 0.03, r0 = 0.24 + q() * 0.4, c = cos(a), s = sin(a), k = min(X / max(1e-3, abs(c)), s > 0 ? (Y - cy) / s : (Y * 0.5 + cy) / max(1e-3, -s), 1.9); if (k > r0 + 0.05) flow(out, [[r0 * c, cy + r0 * s, -0.5], [k * c, cy + k * s, 0.35]], max(3, floor((k - r0) * n * 0.0042)), { c: i % 4 === 0 ? 1 : 0, b: (t) => 0.3 + 0.8 * t, s: 1.25, r: 1.5 }); }
  const B = []; for (let x = -X; x < X - 0.03;) { const w = min(0.1 + q() * 0.14, X - x), h = (0.3 + q() * 0.34 + 0.3 * exp(-pow(x / (X * 0.5), 2))) * Y; B.push([x, w * 0.9, h]); x += w; }
  const left = max(0, n - out.length), area = B.reduce((s, b) => s + b[1] * b[2], 0), per = B.reduce((s, b) => s + b[1] + 2 * b[2], 0);
  for (const [x, w, h] of B) {
    flow(out, [[x, base, 0.1], [x, base + h, 0.1], [x + w, base + h, 0.1], [x + w, base, 0.1]], floor((left * 0.52 * (w + 2 * h)) / per), { c: 2, b: 0.75, s: 0.75, r: 0.15 });
    for (let i = 0, m = floor((left * 0.46 * w * h) / area); i < m; i++) out.push(S(x + 0.02 + floor((q() * (w - 0.03)) / 0.024) * 0.024, base + 0.03 + floor((q() * (h - 0.05)) / 0.038) * 0.038, 0.1, { c: q() > 0.7 ? 1 : 0, b: 0.5 + 0.4 * q(), s: 0.8, w: q() > 0.9 ? -(0.001 + q() * 0.99) : 0 }));
  }
  return out.slice(0, n);
}

/* WebVid: the sunset from SIGNAL, over a sea of hills */
export function dusk(n, { X, Y }) {
  const q = rng(3), out = [], sx = X * 0.1, sy = Y * 0.18, R = 0.4, m = floor(n * 0.2), rows = 30;
  for (let i = 0; i < m; i++) { const r = R * sqrt((i + 0.5) / m), a = i * GOLD, y = r * sin(a); out.push(S(sx + r * cos(a), sy + y, -0.6, { c: 0.2 + 0.7 * (0.5 - y / R / 2), b: 0.9, s: 0.95 })); }
  const per = floor((n * 0.74) / rows);
  for (let j = 0; j < rows; j++) {
    const d = j / (rows - 1), z = -0.6 + d * 1.1, y0 = Y * 0.02 - pow(d, 1.15) * Y * 0.86, p = j * 0.55;
    flow(out, line(80, (u) => { const x = -X * 1.05 + 2.1 * X * u; return [x, y0 + (0.05 + 0.1 * d) * (sin(x * 2.4 + p) + 0.45 * sin(x * 5.1 - p * 1.7)), z]; }), per, { c: 1 + d, b: (t) => (0.3 + 0.35 * d) + 0.4 * exp(-pow((t * 2.1 * X - 1.05 * X - sx) / 0.35, 2)), s: 0.7 + 0.4 * d, r: 0.12 + 0.1 * d });
  }
  while (out.length < n) out.push(S((q() * 2 - 1) * X, Y * (0.1 + 0.85 * q()), -0.8, { c: 2, b: 0.15 + 0.4 * q(), s: 0.7, w: 0.01 }));
  return out;
}

// name: [stars, tilt towards the viewer, how much the far side fades]
/* Neon Protocol: the aisle of the data center, server lights blinking, and a prompt waiting at the end */
export function racks(n, { X, Y }) {
  const q = rng(17), out = [], pr = (x, y, d) => [(x / d) * min(X, 1.5) * 0.88, (y / d) * Y * 0.95, 0.5 - d * 0.16], N = 8;
  const g = (p) => p.map(([x, y]) => [x * 0.15 - 0.02, y * 0.15 + 0.01, -0.5]); // the prompt
  flow(out, g([[-0.75, 0.6], [0, 0], [-0.75, -0.6]]), floor(n * 0.035), { c: 0, b: 1, s: 1.5, r: 0.2 }); flow(out, g([[0.2, -0.62], [0.95, -0.62]]), floor(n * 0.018), { c: 0, b: 1, s: 1.5, r: 0.2 });
  for (const x of [-0.7, -0.35, 0, 0.35, 0.7]) flow(out, [pr(x, -1, 6), pr(x, -1, 1)], floor(n * 0.012), { c: 1, b: (t) => 0.12 + 0.6 * t, s: 0.8, r: 0.35 });
  for (let i = 0; i < N; i++) { const d = 1 + i * 0.62; flow(out, [pr(-1, -1, d), pr(1, -1, d)], floor((n * 0.014) / d), { c: 1, b: 0.4, s: 0.7 }); }
  const w = Array.from({ length: N }, (_, i) => 1 / (0.6 + i * 0.32)), sum = 2 * w.reduce((a, b) => a + b, 0), left = n - out.length;
  for (const s of [-1, 1]) for (let i = 0; i < N; i++) {
    const a = 1 + i * 0.62, b = a + 0.54, m = floor((left * w[i]) / sum), e = floor(m * 0.3); // one cabinet: its outline, then its lights in rows
    flow(out, [pr(s, -1, a), pr(s, 0.86, a), pr(s, 0.86, b), pr(s, -1, b), pr(s, -1, a)], e, { c: 1, b: 0.75 - i * 0.05, s: 0.8, r: 0.1 });
    for (let j = e; j < m; j++) { const d = a + 0.06 + (floor(q() * 7) / 7) * 0.44, y = -0.9 + (floor(q() * 26) / 26) * 1.7, hot = q(); out.push(S(...pr(s, y, d), { c: hot > 0.9 ? 2 : 0.1 + 0.6 * q(), b: (0.35 + 0.4 * q()) * (i > 4 ? 0.5 : 1), s: hot > 0.9 ? 1.5 : 0.8, w: q() > 0.5 ? -(0.001 + q() * 0.99) : 0 })); }
  }
  return out.slice(0, n);
}

/* Stillwater: mountains, the same mountains in the water, and northern lights */
export function lake(n, { X, Y }) {
  const q = rng(41), out = [], hz = -Y * 0.14, tri = (x) => 1 - abs(((x % 1) + 1) % 1 * 2 - 1), K = 3;
  const ridge = (x, k) => Y * (0.1 + 0.2 * k + (0.2 + 0.09 * k) * (tri(x * (0.62 + k * 0.1) + k * 0.37 + 0.3) - 0.35) + 0.07 * tri(x * 2.3 + k * 0.6) + 0.03 * tri(x * 6.1 + k) + 0.012 * tri(x * 15)); // nearer ranges are lower
  const cover = (x, k) => { let m = 0; for (let j = 0; j < k; j++) m = max(m, ridge(x, j)); return m; }, m = floor(n * 0.155);
  for (let k = 0; k < K; k++) {
    flow(out, line(220, (u) => { const x = -X + 2 * X * u; return [x, hz + max(cover(x, k), ridge(x, k)), 0]; }), floor(m * 0.32), { c: 0.2 + k * 0.5, b: 0.9 - k * 0.12, s: 1 });
    for (let i = 0; i < m; i++) { // light falls on the slopes from the crest down, and the water returns a dimmer, wider copy
      const x = -X + 2 * X * q(), t = ridge(x, k), lo = cover(x, k); if (t <= lo) { i -= q() < 0.7 ? 1 : 0; continue; } const f = pow(q(), 2.4), y = t - (t - lo) * f, lit = tri(x * (0.62 + k * 0.1) + k * 0.37 + 0.3) > tri((x - 0.02) * (0.62 + k * 0.1) + k * 0.37 + 0.3) ? 1 : 0.45;
      if (i % 3) out.push(S(x, hz + y, 0, { c: 0.3 + k * 0.5, b: (0.75 - k * 0.12) * lit * (1 - 0.7 * f), s: 0.8 })); else out.push(S(x + 0.01 * sin(y * 120), hz - 0.03 - y * 0.85, 0, { c: 0.7 + k * 0.5, b: 0.42 * (1 - 0.6 * f), s: 0.8, d: [0.02, 0, 0], r: 0.3, w: 0.005 }));
    }
  }
  flow(out, [[-X, hz - 0.012, 0], [X, hz - 0.012, 0]], floor(n * 0.03), { c: 0, b: 0.5, s: 0.7, r: 0.1 });
  for (let j = 0; j < 9; j++) { const y = hz - 0.08 - j * j * 0.0085 * Y - j * 0.03, w = X * (0.25 + 0.07 * j), cx = X * 0.3 * sin(j * 2.3); flow(out, [[cx - w, y, 0], [cx + w, y, 0]], floor(n * 0.006), { c: 0.4, b: 0.35, s: 0.7, r: 0.15 }); }
  const a = floor((n - out.length) * 0.8); for (let i = 0; i < a; i++) { const c = i % 2, x = -X + 2 * X * q(), y0 = Y * (0.56 + 0.12 * c) + 0.09 * sin(x * 2.2 + c * 2.4) + 0.03 * sin(x * 7 + c), h = pow(q(), 2) * 0.3 * Y; out.push(S(x, y0 + h, -0.4, { c: min(2, h * 9), b: (0.3 + 0.6 * pow(0.5 + 0.5 * sin(x * 31 + c), 2)) * exp(-h * 5), s: 0.95, w: 0.012 })); }
  while (out.length < n) out.push(S((q() * 2 - 1) * X, hz + (0.5 + 0.6 * q()) * Y, -0.8, { c: 0, b: 0.2 + 0.5 * q(), s: q() > 0.95 ? 2.1 : 0.6, w: 0.004 }));
  return out.slice(0, n);
}

/* Bits to Sound: bits switch on and off, line up as samples, and leave as a wave */
export function bits(n, { X, Y }) {
  const q = rng(64), out = [], f = (x) => 0.55 * Y * (0.72 * sin(x * 3.4) + 0.38 * sin(x * 6.8 + 0.6)) , x0 = -X * 0.96, x1 = -X * 0.42, x2 = X * 0.2, cols = 9, rows = 16;
  const per = max(4, floor((n * 0.36) / (cols * rows * 0.55)));
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) if (q() < 0.55) { const cx = x0 + ((x1 - x0) * (i + 0.5)) / cols, cy = -Y * 0.72 + (1.44 * Y * (j + 0.5)) / rows, w = -(0.001 + q() * 0.99), on = q() > 0.45; for (let k = 0; k < per; k++) out.push(S(cx + (q() - 0.5) * 0.045, cy + (q() - 0.5) * 0.06, 0, { c: j < 5 ? 1 : 0, b: 0.6, s: 0.8, w: on ? w : 0 })); }
  const T = 17; for (let i = 0; i < T; i++) { const x = x1 + ((x2 - x1) * (i + 0.7)) / T, y = f(x); flow(out, [[x, 0, 0], [x, y, 0]], floor(n * 0.008), { c: 1, b: 0.4, s: 0.7, r: 0.4 }); for (let k = 0; k < n * 0.005; k++) { const a = q() * TAU, r = 0.018 * sqrt(q()); out.push(S(x + r * cos(a), y + r * sin(a), 0, { c: 0, b: 0.8, s: 1.1 })); } }
  const left = max(0, n - out.length); for (let k = 0; k < 5; k++) flow(out, line(100, (u) => { const x = x1 + (X * 1.02 - x1) * u; return [x, f(x) * (1 - k * 0.17), -k * 0.12]; }), floor(left / 5), { c: 1 + k * 0.25, b: (t) => (0.85 - k * 0.14) * min(1, 0.15 + t * 2), s: 1.05 - k * 0.08, r: 0.5 });
  return out.slice(0, n);
}

export const FORMS = { galaxy: [galaxy, 0.95, 0.2], gargantua: [gargantua, 0, 0], globe: [globe, 0.32, 0.85], solar: [solar, 0.62, 0.15], streams: [streams, 0, 0.2], bhasha: [bhasha, 0, 0], mesh: [mesh, 0.2, 0.55], moon: [moon, 0, 0], city: [city, 0, 0], dusk: [dusk, 0, 0], racks: [racks, 0, 0], lake: [lake, 0, 0], bits: [bits, 0, 0] };

// exactly n stars; if a form has fewer, the spare ones share a place with others so that none is lost on the way to the next form
export function pack(name, n, box) {
  const list = FORMS[name][0](n, box), out = new Float32Array(n * STRIDE);
  for (let i = 0; i < n; i++) out.set(list[list.length >= n ? i : floor((i * list.length) / n)], i * STRIDE);
  return out;
}

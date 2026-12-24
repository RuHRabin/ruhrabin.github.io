// everything the game draws that isn't a line: planets, the black hole and Pip. all painted in code.
import { STRIDE, pack } from '../art/forms.js';
const { sin, cos, sqrt, abs, max, min, atan2, asin, floor, exp, hypot, PI } = Math, TAU = PI * 2, mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k), clamp = (v, a = 0, b = 1) => max(a, min(b, v));
const h3 = (x, y, z) => { const n = sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return n - floor(n); };
function vn(x, y, z) { const X = floor(x), Y = floor(y), Z = floor(z), f = (t) => t * t * (3 - 2 * t), u = f(x - X), v = f(y - Y), w = f(z - Z), l = (a, b, k) => a + (b - a) * k, g = (i, j, k) => h3(X + i, Y + j, Z + k); return l(l(l(g(0, 0, 0), g(1, 0, 0), u), l(g(0, 1, 0), g(1, 1, 0), u), v), l(l(g(0, 0, 1), g(1, 0, 1), u), l(g(0, 1, 1), g(1, 1, 1), u), v), w); }
const fbm = (x, y, z, o = 4) => { let a = 0.5, s = 0; for (let i = 0; i < o; i++) { s += a * vn(x, y, z); x = x * 2.1 + 9; y = y * 2.1 + 5; z = z * 2.1 + 3; a *= 0.5; } return s; };
// the colour of a point (x, y, z) on each world; y is towards its north pole
const SKIN = {
  neptune: (x, y, z) => { let c = mix([38, 78, 190], [92, 150, 240], fbm(x * 1.5, y * 7, z * 1.5)); const s = hypot((x + 0.3) * 2.4, (y - 0.32) * 5); if (s < 0.5) c = mix([22, 44, 130], c, s * 2); if (vn(x * 5, y * 26, z * 5) > 0.8) c = mix(c, [235, 244, 255], 0.55); return c; },
  uranus: (x, y, z) => mix([140, 208, 214], [188, 236, 234], clamp(0.5 + y * 0.45 + 0.2 * (fbm(x, y * 6, z) - 0.5))),
  saturn: (x, y, z) => mix([176, 140, 92], [244, 220, 168], clamp(0.5 + 0.42 * sin(y * 17 + fbm(x * 2, y * 4, z * 2) * 1.5))),
  jupiter: (x, y, z) => { const t = fbm(x * 3, y * 9, z * 3) * 1.6, b = 0.5 + 0.5 * sin(y * 15 + t); let c = mix([168, 104, 66], [246, 224, 190], b); c = mix(c, [120, 74, 52], clamp(fbm(x * 6, y * 22, z * 6) - 0.52) * 1.6); const s = hypot((x - 0.25) * 1.5, (y + 0.36) * 3.1); if (s < 0.42) c = mix([206, 84, 50], c, clamp(s * 2.6 - 0.2)); return c; },
  ceres: (x, y, z) => { const c = fbm(x * 4, y * 4, z * 4) * 90 + 78; return vn(x * 5, y * 5, z * 5) > 0.88 ? [235, 235, 230] : [c, c * 0.97, c * 0.93]; },
  mars: (x, y, z) => { let c = mix([112, 50, 34], [226, 128, 78], clamp(fbm(x * 2.2 + 3, y * 2.2, z * 2.2, 5) * 1.5 - 0.25)); if (abs(y) > 0.88 + 0.05 * vn(x * 8, 1, z * 8)) c = [244, 240, 236]; return c; },
  moon: (x, y, z) => { const m = fbm(x * 1.7 + 4, y * 1.7, z * 1.7), c = (m < 0.44 ? 112 : 186) + (vn(x * 9, y * 9, z * 9) - 0.5) * 46; return [c, c * 0.985, c * 0.95]; },
  earth: (x, y, z) => { const l = fbm(x * 1.5 + 7.3, y * 1.6 + 2, z * 1.5 + 1, 5), k = fbm(x * 2.4 + 20, y * 4.5, z * 2.4, 5); let c = l > 0.5 ? mix([60, 118, 58], [186, 156, 96], clamp((l - 0.5) * 6 + (0.3 - abs(y)) * 0.8)) : mix([12, 46, 118], [28, 98, 168], clamp(l * 2 - 0.2)); if (abs(y) > 0.86) c = [240, 246, 250]; return mix(c, [250, 252, 255], clamp((k - 0.5) * 5)); },
};
const AIR = { neptune: [90, 150, 255], uranus: [170, 240, 240], saturn: [250, 224, 170], jupiter: [250, 210, 170], mars: [255, 150, 100], earth: [110, 180, 255] }, TILT = { saturn: -0.42, uranus: 1.45, neptune: 0.45, earth: -0.41, mars: -0.44 };
const cache = new Map();
export function sphere(kind, R) { // a lit ball, R pixels in radius; light comes from the upper right, where the Sun is
  const key = kind + Math.round(R); if (cache.has(key)) return cache.get(key); const pad = Math.ceil(R * 0.22) + 2, n = Math.ceil(R + pad) * 2, c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'), im = g.createImageData(n, n), d = im.data, t = TILT[kind] || 0, ct = cos(t), st = sin(t), air = AIR[kind], skin = SKIN[kind];
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const x = (i + 0.5 - n / 2) / R, y = -(j + 0.5 - n / 2) / R, r = hypot(x, y), k = (j * n + i) * 4; if (r > 1.2) continue;
    if (r >= 1) { const a = clamp(1 - (r - 1) * R); let hue = air || [0, 0, 0], al = air ? exp(-(r - 1) * 26) * 0.55 * clamp(0.45 + (x * 0.55 + y * 0.6)) : 0; if (a > 0 && !air) al = 0; d[k] = hue[0]; d[k + 1] = hue[1]; d[k + 2] = hue[2]; d[k + 3] = al * 255; continue; }
    const z = sqrt(1 - r * r), l = x * 0.56 + y * 0.58 + z * 0.59, X = x * ct - y * st, Y = x * st + y * ct, s = skin(X, Y, z), day = clamp(l * 1.5 + 0.12) * 0.98 + 0.035, rim = air ? Math.pow(1 - z, 3) * clamp(l + 0.35) * 0.9 : 0, e = clamp((1 - r) * R); for (let q = 0; q < 3; q++) d[k + q] = min(255, s[q] * day + (air ? air[q] * rim : 0)); d[k + 3] = 255 * (air ? 1 : e);
  }
  g.putImageData(im, 0, 0); cache.set(key, c); return c;
}
function rings(g, R, front, list, tilt, squash) { g.save(); g.rotate(tilt); g.scale(1, squash); for (const [a, b, col] of list) { g.beginPath(); g.arc(0, 0, R * (a + b) / 2, front ? 0 : PI, front ? PI : TAU); g.lineWidth = R * (b - a); g.strokeStyle = col; g.stroke(); } g.restore(); }
const SAT = [[1.3, 1.52, 'rgba(150,124,86,.45)'], [1.55, 1.95, 'rgba(238,214,164,.85)'], [2.02, 2.24, 'rgba(206,178,130,.7)']], URA = [[1.62, 1.66, 'rgba(190,230,232,.5)'], [1.8, 1.83, 'rgba(190,230,232,.35)']];
let disk = null;
export function body(g, b, x, y, R, D, t) {
  g.save(); g.translate(x, y);
  if (b.kind === 'hole') { // the same accretion disk as on the home page, as points
    if (!disk) { const d = pack('gargantua', 2600, { X: 1.25, Y: 1 }); disk = Array.from({ length: 2600 }, (_, i) => i * STRIDE).map((q) => ({ q, c: d[q + 4] })).sort((a, z) => a.c - z.c); disk.d = d; }
    const d = disk.d, S = R * 3.1, C = ['#fff3d6', '#ffd48a', '#ffb347', '#f0843a', '#e0571e'], glow = g.createRadialGradient(0, 0, R * 0.8, 0, 0, R * 4.2); glow.addColorStop(0, 'rgba(255,150,60,.3)'); glow.addColorStop(1, 'rgba(255,120,40,0)'); g.fillStyle = glow; g.beginPath(); g.arc(0, 0, R * 4.2, 0, TAU); g.fill(); g.fillStyle = '#000'; g.beginPath(); g.arc(0, 0, R * 0.98, 0, TAU); g.fill();
    let last = -1; for (const p of disk) { const q = p.q, m = ((t * d[q + 11]) % 1) - 0.5, c = min(4, floor(p.c * 2.2)); if (c !== last) { g.fillStyle = C[c]; last = c; } g.globalAlpha = min(1, d[q + 5]); const s = R * 0.024 * (1 + d[q + 3] * 0.5); g.fillRect((d[q] + d[q + 8] * m) * S, -(d[q + 1] + d[q + 9] * m) * S, s, s); }
    g.restore(); return;
  }
  const im = sphere(b.kind, R * D), n = im.width / D; if (b.kind === 'saturn') rings(g, R, false, SAT, -0.42, 0.34); if (b.kind === 'uranus') rings(g, R, false, URA, 1.2, 0.3);
  g.drawImage(im, -n / 2, -n / 2, n, n); if (b.kind === 'saturn') rings(g, R, true, SAT, -0.42, 0.34); if (b.kind === 'uranus') rings(g, R, true, URA, 1.2, 0.3); g.restore();
}
export function rock(g, r, x, y, R, i, t) { g.save(); g.translate(x, y); g.rotate(t * (0.5 + (i % 3) * 0.3) * (i % 2 ? 1 : -1) + i); const l = g.createLinearGradient(R, -R, -R, R); if (r.ice) { l.addColorStop(0, '#f4fbff'); l.addColorStop(1, '#5f7f9c'); } else { l.addColorStop(0, '#b7a894'); l.addColorStop(1, '#3a332c'); } g.fillStyle = l; g.beginPath(); for (let k = 0; k < 11; k++) { const a = (k / 11) * TAU, q = R * (0.84 + 0.28 * h3(k, i, 3)); g[k ? 'lineTo' : 'moveTo'](q * cos(a), q * sin(a)); } g.closePath(); g.fill(); g.fillStyle = 'rgba(0,0,0,.22)'; for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(R * (h3(k, i, 1) - 0.5), R * (h3(k, i, 2) - 0.5), R * (0.12 + 0.12 * h3(k, i, 4)), 0, TAU); g.fill(); } g.restore(); }

// Pip: a small round probe with a face. mood: 'calm', 'wow', 'happy', 'ouch', 'sleep'. dir: where it is heading, look: where it looks (-1..1)
export function pip(g, x, y, R, { dir = 0, mood = 'calm', t = 0, look = [0, 0], fire = 0 } = {}) {
  g.save(); g.translate(x, y);
  g.save(); g.rotate(dir); if (fire > 0) { const f = g.createLinearGradient(-R * 1.1, 0, -R * (2.2 + fire * 1.6), 0); f.addColorStop(0, 'rgba(255,240,200,.95)'); f.addColorStop(0.4, 'rgba(110,200,255,.7)'); f.addColorStop(1, 'rgba(110,200,255,0)'); g.fillStyle = f; g.beginPath(); g.moveTo(-R, -R * 0.42); g.lineTo(-R * (2.2 + fire * (1.3 + 0.4 * sin(t * 40))), 0); g.lineTo(-R, R * 0.42); g.fill(); }
  g.fillStyle = '#8a97ad'; g.fillRect(-R * 1.22, -R * 0.36, R * 0.5, R * 0.72); // engine
  for (const s of [-1, 1]) { g.fillStyle = '#2c5fb8'; g.fillRect(-R * 0.42, s > 0 ? R * 0.95 : -R * 1.85, R * 0.84, R * 0.9); g.strokeStyle = '#9cc4ff'; g.lineWidth = R * 0.06; g.strokeRect(-R * 0.42, s > 0 ? R * 0.95 : -R * 1.85, R * 0.84, R * 0.9); } g.restore(); // solar panels
  g.strokeStyle = '#cdd7e6'; g.lineWidth = R * 0.12; g.beginPath(); g.moveTo(0, -R * 0.9); g.lineTo(R * 0.12, -R * 1.45); g.stroke(); g.fillStyle = mood === 'ouch' ? '#ff7a63' : sin(t * 4) > 0 ? '#ffd27a' : '#a86f1e'; g.beginPath(); g.arc(R * 0.13, -R * 1.52, R * 0.17, 0, TAU); g.fill();
  const b = g.createRadialGradient(R * 0.4, -R * 0.45, R * 0.1, 0, 0, R * 1.15); b.addColorStop(0, '#fff'); b.addColorStop(0.6, '#d5deec'); b.addColorStop(1, '#7f8ca4'); g.fillStyle = b; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.fill();
  g.fillStyle = '#0c1526'; g.beginPath(); g.ellipse(R * 0.04, R * 0.02, R * 0.74, R * 0.52, 0, 0, TAU); g.fill();
  const ex = look[0] * R * 0.14, ey = look[1] * R * 0.1, blink = mood === 'calm' && (t % 3.7) < 0.13; g.strokeStyle = g.fillStyle = mood === 'ouch' ? '#ffb3a4' : '#7fe0ff'; g.lineWidth = R * 0.12; g.lineCap = 'round';
  for (const s of [-1, 1]) { const px = s * R * 0.3 + ex + R * 0.04, py = ey; g.beginPath(); if (mood === 'happy') { g.arc(px, py + R * 0.1, R * 0.16, PI, TAU); g.stroke(); } else if (mood === 'ouch') { const q = R * 0.12; g.moveTo(px - q, py - q); g.lineTo(px + q, py + q); g.moveTo(px + q, py - q); g.lineTo(px - q, py + q); g.stroke(); } else if (blink || mood === 'sleep') { g.moveTo(px - R * 0.13, py); g.lineTo(px + R * 0.13, py); g.stroke(); } else { g.ellipse(px, py, R * 0.13, R * (mood === 'wow' ? 0.25 : 0.18), 0, 0, TAU); g.fill(); } }
  g.restore();
}

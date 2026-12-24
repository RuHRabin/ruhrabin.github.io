// the look of the worlds (used for the small pictures here and, wrapped around a ball, in the race) and of Pip. all painted in code.
const { sin, cos, sqrt, abs, max, min, floor, exp, hypot, atan2, PI } = Math, TAU = PI * 2, mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k), clamp = (v, a = 0, b = 1) => max(a, min(b, v));
const h3 = (x, y, z) => { const n = sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return n - floor(n); };
function vn(x, y, z) { const X = floor(x), Y = floor(y), Z = floor(z), f = (t) => t * t * (3 - 2 * t), u = f(x - X), v = f(y - Y), w = f(z - Z), l = (a, b, k) => a + (b - a) * k, g = (i, j, k) => h3(X + i, Y + j, Z + k); return l(l(l(g(0, 0, 0), g(1, 0, 0), u), l(g(0, 1, 0), g(1, 1, 0), u), v), l(l(g(0, 0, 1), g(1, 0, 1), u), l(g(0, 1, 1), g(1, 1, 1), u), v), w); }
const fbm = (x, y, z, o = 4) => { let a = 0.5, s = 0; for (let i = 0; i < o; i++) { s += a * vn(x, y, z); x = x * 2.1 + 9; y = y * 2.1 + 5; z = z * 2.1 + 3; a *= 0.5; } return s; };
// the colour of a point (x, y, z) on each world; y is towards its north pole
const CRATERS = Array.from({ length: 46 }, (_, i) => { const y = 1 - (2 * (i + 0.5)) / 46 + (h3(i, 1, 2) - 0.5) * 0.1, a = i * 2.39996 + h3(i, 3, 1), r = sqrt(max(0, 1 - y * y)); return [r * cos(a), y, r * sin(a), 0.035 + 0.11 * Math.pow(h3(i, 5, 7), 3), i % 15 === 4 ? 2 : 1]; });
const SKIN = {
  neptune: (x, y, z) => { let c = mix([38, 78, 190], [92, 150, 240], fbm(x * 1.5, y * 7, z * 1.5)); const s = hypot((x + 0.3) * 2.4, (y - 0.32) * 5); if (s < 0.5) c = mix([22, 44, 130], c, s * 2); const w = fbm(x * 3.2 + 4, y * 21, z * 3.2, 4); return mix(c, [232, 243, 255], clamp((w - 0.6) * 5) * 0.6); },
  uranus: (x, y, z) => mix([140, 208, 214], [188, 236, 234], clamp(0.5 + y * 0.45 + 0.2 * (fbm(x, y * 6, z) - 0.5))),
  saturn: (x, y, z) => mix([176, 140, 92], [244, 220, 168], clamp(0.5 + 0.42 * sin(y * 17 + fbm(x * 2, y * 4, z * 2) * 1.5))),
  jupiter: (x, y, z) => { const t = fbm(x * 3, y * 9, z * 3) * 1.6, b = 0.5 + 0.5 * sin(y * 15 + t); let c = mix([168, 104, 66], [246, 224, 190], b); c = mix(c, [120, 74, 52], clamp(fbm(x * 6, y * 22, z * 6) - 0.52) * 1.6); const s = hypot((x - 0.25) * 1.5, (y + 0.36) * 3.1); if (s < 0.42) c = mix([206, 84, 50], c, clamp(s * 2.6 - 0.2)); return c; },
  ceres: (x, y, z) => { const c = fbm(x * 4, y * 4, z * 4) * 90 + 78; return vn(x * 5, y * 5, z * 5) > 0.88 ? [235, 235, 230] : [c, c * 0.97, c * 0.93]; },
  mars: (x, y, z) => { let c = mix([112, 50, 34], [226, 128, 78], clamp(fbm(x * 2.2 + 3, y * 2.2, z * 2.2, 5) * 1.5 - 0.25)); if (abs(y) > 0.88 + 0.05 * vn(x * 8, 1, z * 8)) c = [244, 240, 236]; return c; },
  moon: (x, y, z) => { const m = fbm(x * 1.7 + 4, y * 1.7, z * 1.7, 5), s = clamp((m - 0.4) * 11); let c = 98 + 78 * s * s * (3 - 2 * s) + (fbm(x * 9, y * 9, z * 9, 3) - 0.45) * 62; for (const [a, b, d, r, k] of CRATERS) { const q = hypot(x - a, y - b, z - d) / r; if (q < 1) c *= 0.8 + 0.12 * q; else if (q < 1.22) c += 34 * (1 - abs(q - 1.1) / 0.12) * k; else if (k > 1 && q < 6) c += (12 * max(0, sin(atan2(y - b, hypot(x - a, z - d) + (x - a) * 3) * 17)) * (6 - q)) / 6; } return [c, c * 0.985, c * 0.95]; },
  earth: (x, y, z) => { const l = fbm(x * 1.5 + 7.3, y * 1.6 + 2, z * 1.5 + 1, 5), k = fbm(x * 2.4 + 20, y * 4.5, z * 2.4, 5); let c = l > 0.5 ? mix([60, 118, 58], [186, 156, 96], clamp((l - 0.5) * 6 + (0.3 - abs(y)) * 0.8)) : mix([12, 46, 118], [28, 98, 168], clamp(l * 2 - 0.2)); if (abs(y) > 0.86) c = [240, 246, 250]; return mix(c, [250, 252, 255], clamp((k - 0.5) * 5)); },
};
const AIR = { neptune: [90, 150, 255], uranus: [170, 240, 240], saturn: [250, 224, 170], jupiter: [250, 210, 170], mars: [255, 150, 100], earth: [110, 180, 255] }, TILT = { saturn: -0.42, uranus: 1.45, neptune: 0.45, earth: -0.41, mars: -0.44 };
// the same skin unrolled onto a w x w/2 map, for the 3D worlds
export function unroll(kind, w) { const h = w >> 1, d = new Uint8Array(w * h * 4), f = SKIN[kind]; for (let j = 0; j < h; j++) { const lat = ((j + 0.5) / h - 0.5) * PI, y = sin(lat), r = cos(lat); for (let i = 0; i < w; i++) { const lon = ((i + 0.5) / w) * TAU, c = f(-r * cos(lon), y, r * sin(lon)), k = (j * w + i) * 4; d[k] = min(255, c[0]); d[k + 1] = min(255, c[1]); d[k + 2] = min(255, c[2]); d[k + 3] = 255; } } return d; }
export { AIR, TILT };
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

// the constellations of /atlas. each figure is one or more strokes of [x, y] stars (-1..1, y points up), traced in this order.
// a star that appears twice (a closed figure) is one star that you come back to.
const F = {
  Gargantua: ['The black hole', [[-1, 0], [-0.55, 0.22], [-0.42, 0.56], [0, 0.74], [0.42, 0.56], [0.55, 0.22], [1, 0], [0.5, -0.2], [0, -0.28], [-0.5, -0.2], [-1, 0]]],
  'neon-protocol': ['The prompt', [[-0.85, 0.6], [-0.48, 0.3], [-0.1, 0], [-0.48, -0.3], [-0.85, -0.6]], [[0.12, -0.6], [0.5, -0.6], [0.88, -0.6]]],
  earthpulse: ['The pulse', [[-1, 0], [-0.5, 0], [-0.32, 0.24], [-0.14, -0.18], [0.04, 0.85], [0.26, -0.72], [0.42, 0.16], [0.6, 0], [1, 0]]],
  Science: ['The flask', [[-0.24, 0.85], [-0.24, 0.25], [-0.76, -0.72], [0.76, -0.72], [0.24, 0.25], [0.24, 0.85]], [[-0.5, -0.24], [0, -0.17], [0.5, -0.24]]],
  stillwater: ['The still lake', [[-1, 0], [-0.52, 0.62], [-0.2, 0.26], [0.26, 0.86], [1, 0], [0.26, -0.54], [-0.2, -0.17], [-0.52, -0.4], [-1, 0]]],
  'bits-to-sound': ['The two notes', [[-0.68, -0.66], [-0.3, -0.54], [-0.3, 0.56], [0.62, 0.82], [0.62, -0.28], [0.24, -0.4]], [[-0.3, 0.26], [0.62, 0.52]]],
  Schemify: ['The brackets', [[-0.32, 0.8], [-0.56, 0.62], [-0.56, 0.2], [-0.84, 0], [-0.56, -0.2], [-0.56, -0.62], [-0.32, -0.8]], [[0.32, 0.8], [0.56, 0.62], [0.56, 0.2], [0.84, 0], [0.56, -0.2], [0.56, -0.62], [0.32, -0.8]]],
  'Bangla-Sentiment': ['The voice', [[-0.82, 0.62], [0, 0.7], [0.82, 0.62], [0.82, -0.24], [-0.08, -0.26], [-0.52, -0.78], [-0.46, -0.25], [-0.82, -0.24], [-0.82, 0.62]]],
  'Sol-Mesh': ['The five peers', [[0, 0.85], [0.52, -0.72], [-0.84, 0.26], [0.84, 0.26], [-0.52, -0.72], [0, 0.85]]],
  'Pixel-Perfect-Web': ['The lantern', [[0, 0.95], [-0.32, 0.58], [-0.52, -0.1], [-0.32, -0.76], [0.32, -0.76], [0.52, -0.1], [0.32, 0.58], [0, 0.95]], [[-0.32, 0.58], [0.32, 0.58]]],
  'Anime-Assault-Game': ['The lightning', [[0.24, 0.95], [-0.52, -0.06], [-0.02, -0.06], [-0.24, -0.95], [0.52, 0.12], [0.02, 0.12], [0.24, 0.95]]],
  WebVid: ['The film', [[-0.95, 0.62], [0.95, 0.62], [0.95, -0.62], [-0.95, -0.62], [-0.95, 0.62]], [[-0.2, 0.32], [0.36, 0], [-0.2, -0.32], [-0.2, 0.32]]],
};
// stars: the places. route: [star, joined to the one before it] in tracing order.
export const figures = Object.entries(F).map(([repo, [figure, ...strokes]]) => {
  const stars = [], route = [];
  for (const st of strokes) st.forEach((p, i) => { let k = stars.findIndex((s) => s[0] === p[0] && s[1] === p[1]); if (k < 0) k = stars.push(p) - 1; route.push([k, i > 0]); });
  return { repo, figure, stars, route };
});
// the figure as a small drawing, for the lists and the project pages (used at build time)
export function figureSVG(repo, colors = ['#fff', '#7FB8FF']) {
  const f = figures.find((x) => x.repo === repo); if (!f) return '';
  const X = (x) => (x * 44 + 50).toFixed(1), Y = (y) => (50 - y * 44).toFixed(1); let d = '';
  f.route.forEach(([k, on]) => { d += `${on ? 'L' : 'M'}${X(f.stars[k][0])} ${Y(f.stars[k][1])}`; });
  return `<svg class="fig" viewBox="0 0 100 100" aria-hidden="true"><path d="${d}" fill="none" stroke="${colors[1]}" stroke-width=".9" stroke-opacity=".6" pathLength="1"/>${f.stars.map(([x, y], i) => `<circle cx="${X(x)}" cy="${Y(y)}" r="${i % 3 ? 1.7 : 2.5}" fill="${colors[0]}"/>`).join('')}</svg>`;
}

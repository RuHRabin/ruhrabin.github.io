// shared by the /work page (build time, in Astro) and the browser (live refresh in src/scripts/work.js),
// so the HTML that search engines read and the HTML the live sync draws come from the same template.
import { projects, hide, site } from './site.js';

export const LANG = {
  Python: '#3572A5', TypeScript: '#3178c6', JavaScript: '#f1e05a', Kotlin: '#A97BFF', HTML: '#e34c26', CSS: '#663399',
  C: '#8a8a8a', 'C++': '#f34b7d', Shell: '#89e051', Rust: '#dea584', Go: '#00ADD8', Java: '#b07219', Dart: '#00B4AB',
  'Jupyter Notebook': '#DA5B0B', PHP: '#4F5D95', Vue: '#41b883', Svelte: '#ff3e00', Astro: '#ff5a03',
};
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const hash = (s) => { let x = 2166136261; for (const c of String(s)) { x ^= c.charCodeAt(0); x = Math.imul(x, 16777619); } return x >>> 0; };
const http = (u) => (/^https?:\/\//i.test(u || '') ? u : '');
const pretty = (n) => n.replace(/[-_]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

export function fmtDate(d) {
  if (!d) return '';
  return new Date(d + 'T00:00:00Z').toLocaleDateString('en', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
}
export function ago(d) {
  if (!d) return '';
  const n = Math.max(0, Math.floor((Date.now() - new Date(d + 'T00:00:00Z')) / 864e5));
  const many = (x, unit) => x + ' ' + unit + (x === 1 ? '' : 's') + ' ago';
  return n < 1 ? 'today' : n === 1 ? 'yesterday' : n < 31 ? n + ' days ago' : n < 365 ? many(Math.round(n / 30), 'month') : many(Math.round(n / 365), 'year');
}

// repos: normalised GitHub list ({n,d,l,u,s,f,h,t}); returns the merged, sorted list of projects shown on /work
export function mergeWork(repos) {
  const cur = new Map(projects.map((p) => [p.repo.toLowerCase(), p]));
  const skip = new Set(hide.map((x) => x.toLowerCase()));
  const seen = new Set(), out = [];
  for (const r of repos || []) {
    const key = r.n.toLowerCase(); if (skip.has(key) || seen.has(key)) continue; seen.add(key);
    const c = cur.get(key) || {};
    out.push({
      repo: r.n, name: c.name || pretty(r.n), kind: c.kind || (r.l ? r.l + ' project' : 'Repository'),
      blurb: c.blurb || r.d || 'No description yet. Open the README to see what is inside.',
      tags: c.tags || (r.t && r.t.length ? r.t.slice(0, 5) : r.l ? [r.l] : []),
      lang: r.l || '', live: c.live || http(r.h), shot: c.shot || '', case: c.case || '', stars: r.s || 0, forks: r.f || 0, updated: r.u || '', featured: !!c.featured, curated: !!c.repo,
    });
  }
  for (const c of projects) { // curated projects still show if GitHub could not be reached
    if (seen.has(c.repo.toLowerCase())) continue;
    out.push({ repo: c.repo, name: c.name, kind: c.kind, blurb: c.blurb, tags: c.tags, lang: c.tags[0] || '', live: c.live || '', shot: c.shot || '', case: c.case || '', stars: 0, forks: 0, updated: '', featured: !!c.featured, curated: true });
  }
  return out.sort((a, b) => (b.updated || '').localeCompare(a.updated || ''));
}

// real screenshot of a project (public/projects/<repo>-{480,960}.webp), sized so the card never shifts while it loads
export const shotSrc = (repo, w = 960) => `/projects/${repo.toLowerCase()}-${w}.webp`;
export function shotHTML(p, { eager = false, sizes = '(max-width: 720px) 92vw, (max-width: 1060px) 46vw, 31vw' } = {}) {
  if (!p.shot) return '';
  return `<img class="shot" src="${shotSrc(p.repo)}" srcset="${shotSrc(p.repo, 480)} 480w, ${shotSrc(p.repo)} 960w" sizes="${sizes}" width="960" height="600" alt="${esc(p.shot)}" ${eager ? '' : 'loading="lazy"'} decoding="async">`;
}

export function cardHTML(p, i = 0) {
  const src = `${site.github}/${encodeURIComponent(p.repo)}`, hu = hash(p.repo) % 360, col = LANG[p.lang] || '#9aa7bb';
  const vt = 'wc-' + p.repo.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const mono = esc(p.repo.replace(/[^A-Za-z0-9]/g, '').slice(0, 2).toUpperCase() || '//');
  return `<article class="win glow wc${p.featured ? ' big' : ''}" data-repo="${esc(p.repo)}" data-lang="${esc(p.lang)}" data-stars="${p.stars}" data-updated="${esc(p.updated)}" data-name="${esc(p.name.toLowerCase())}" style="--i:${i % 3};--hu:${hu};--lc:${col};view-transition-name:${vt}">
<div class="wt"><i class="tl"></i><i class="tl"></i><i class="tl"></i><span class="wtt">~/code/${esc(p.repo)}</span>${p.lang ? `<span class="wlang"><i></i>${esc(p.lang)}</span>` : ''}</div>
<div class="wc-cv${p.shot ? ' has-shot' : ''}">${p.shot ? shotHTML(p, { sizes: p.featured ? '(max-width: 720px) 92vw, 46vw' : undefined }) : `<b aria-hidden="true">${mono}</b>`}<span class="wc-scan" aria-hidden="true"></span>
<div class="wc-peek" aria-hidden="true"><p><span class="p">›</span> git log -1 --format=%cr</p><p class="o">${esc(p.updated ? ago(p.updated) : 'unknown')}</p><p><span class="p">›</span> gh repo view --stats</p><p class="o">★ ${p.stars}  ⑂ ${p.forks}  ${esc(p.lang || 'mixed')}</p><p class="cta">${p.live ? '● live demo ready' : '↵ click to read the README'}</p></div></div>
<div class="wb">
<p class="pk">${esc(p.kind)}${p.live ? '<span class="pl">● live</span>' : ''}</p>
<h3><button type="button" class="wc-open" data-readme="${esc(p.repo)}">${esc(p.name)}</button></h3>
<p class="pd">${esc(p.blurb)}</p>
${p.tags.length ? `<ul class="pt" aria-label="Built with">${p.tags.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}
<div class="pf"><div class="pa">${p.live ? `<a class="btn main" href="${esc(p.live)}" target="_blank" rel="noopener">Try it live<span class="sr"> – ${esc(p.name)}</span></a>` : ''}${p.case ? `<a class="btn" href="/projects/${esc(p.case)}">Case study<span class="sr"> of ${esc(p.name)}</span></a>` : ''}<a class="btn" href="${src}" target="_blank" rel="noopener">Source<span class="sr"> code of ${esc(p.name)}</span></a><button type="button" class="btn ghost" data-readme="${esc(p.repo)}">README</button></div>
<p class="pm">${p.stars > 0 ? `<span title="GitHub stars">★ ${p.stars}</span>` : ''}${p.updated ? `<time datetime="${esc(p.updated)}">${esc(fmtDate(p.updated))}</time>` : ''}</p></div>
</div></article>`;
}

// shared by the /work page (build time, in Astro) and the browser (live refresh in src/scripts/work.js),
// so the HTML that search engines read and the HTML the live sync draws come from the same template.
import { projects, hide, site } from './site.js';
import { roomOf, vars } from './rooms.js';

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const http = (u) => (/^https?:\/\//i.test(u || '') ? u : '');
const pretty = (n) => n.replace(/[-_]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

export function fmtDate(d) {
  if (!d) return '';
  return new Date(d + 'T00:00:00Z').toLocaleDateString('en', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
}
export function ago(d) {
  if (!d) return '';
  const n = Math.max(0, Math.floor((Date.now() - new Date(d + 'T00:00:00Z')) / 864e5));
  return n < 1 ? 'today' : n === 1 ? 'yesterday' : n < 31 ? n + ' days ago' : n < 365 ? Math.round(n / 30) + ' months ago' : Math.round(n / 365) + ' years ago';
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

// real screenshot of a project (public/projects/<repo>-{480,960}.webp)
export const shotSrc = (repo, w = 960) => `/projects/${repo.toLowerCase()}-${w}.webp`;

// a card on /work: the stitched artwork as its cover, the real screenshot under it on hover
export function cardHTML(p) {
  const r = roomOf(p.repo), src = `${site.github}/${encodeURIComponent(p.repo)}`, main = p.case ? `/projects/${p.case}` : p.live || src, out = p.case ? '' : ' target="_blank" rel="noopener"';
  return `<article class="card" data-repo="${esc(p.repo)}" data-lang="${esc(p.lang)}" data-stars="${p.stars}" data-updated="${esc(p.updated)}" data-name="${esc(p.name.toLowerCase())}" style="${vars(r)};view-transition-name:c-${p.repo.toLowerCase().replace(/[^a-z0-9]+/g, '-')}">
<a class="cover" href="${esc(main)}"${out} tabindex="-1" aria-hidden="true"><img class="art" src="${r.art}" width="960" height="600" alt="" loading="lazy" decoding="async">${p.shot ? `<img class="real" src="${shotSrc(p.repo)}" srcset="${shotSrc(p.repo, 480)} 480w, ${shotSrc(p.repo)} 960w" sizes="(max-width: 760px) 92vw, 46vw" width="960" height="600" alt="" loading="lazy" decoding="async">` : ''}</a>
<h2><a href="${esc(main)}"${out}>${esc(p.name)}</a></h2>
<p class="kind">${esc(p.kind)}${p.updated ? `, updated <time datetime="${esc(p.updated)}">${esc(fmtDate(p.updated))}</time>` : ''}${p.stars > 0 ? `, ${p.stars} star${p.stars > 1 ? 's' : ''}` : ''}</p>
<p class="blurb">${esc(p.blurb)}</p>
<p class="acts">${p.live ? `<a class="lnk" href="${esc(p.live)}" target="_blank" rel="noopener">Open it<span class="sr">: ${esc(p.name)}</span></a>` : ''}${p.case ? `<a class="lnk" href="/projects/${esc(p.case)}">Case study<span class="sr"> of ${esc(p.name)}</span></a>` : ''}<a class="lnk" href="${src}" target="_blank" rel="noopener">Source<span class="sr"> code of ${esc(p.name)}</span></a><button type="button" class="lnk" data-readme="${esc(p.repo)}">README<span class="sr"> of ${esc(p.name)}</span></button></p>
</article>`;
}

// /work: live GitHub sync, search, language filter, sorting, and a README reader
import { $, $$, reduce, start } from './page.js';
import GH from '../data/github.json';
import { fetchRepos } from './live.js';
import { mergeWork, cardHTML, esc } from '../data/work.js';
import { site } from '../data/site.js';

start();
const USER = 'RuHRabin', cards = $('#cards'), q = $('#q'), chips = $('#chips'), sort = $('#sort'), none = $('#none');
let lang = '', items = mergeWork(GH.list || []);
const vt = (fn) => { if (!document.startViewTransition || reduce) return fn(); const t = document.startViewTransition(fn); [t.ready, t.finished, t.updateCallbackDone].forEach((p) => p.catch(() => {})); };

const feat = (repo) => +!!items.find((p) => p.repo === repo)?.featured;
function apply() {
  const s = q.value.trim().toLowerCase(), by = sort.value, D = (c) => c.dataset, recent = (a, b) => D(b).updated.localeCompare(D(a).updated); let n = 0;
  $$('.card', cards).sort((a, b) => (by === 'name' ? D(a).name.localeCompare(D(b).name) : by === 'stars' ? D(b).stars - D(a).stars || recent(a, b) : by === 'updated' ? recent(a, b) : feat(D(b).repo) - feat(D(a).repo) || recent(a, b)))
    .forEach((c) => { const hit = (!lang || D(c).lang === lang) && (!s || c.textContent.toLowerCase().includes(s)); c.hidden = !hit; n += hit; cards.append(c); });
  none.hidden = n > 0;
}
const press = () => $$('button', chips).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
let wait = 0;
q.addEventListener('input', () => { clearTimeout(wait); wait = setTimeout(() => vt(apply), 140); });
sort.addEventListener('change', () => vt(apply));
chips.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; lang = b.dataset.lang; press(); vt(apply); });
$('#reset').addEventListener('click', () => { q.value = ''; lang = ''; press(); vt(apply); });

const sig = (l) => l.map((p) => [p.repo, p.updated, p.stars, p.blurb, p.live].join('|')).join('\n');
fetchRepos().then((repos) => {
  if (!repos || !repos.length) return; const next = mergeWork(repos);
  if (sig(next) !== sig(items)) vt(() => {
    items = next; cards.innerHTML = next.map(cardHTML).join(''); const langs = [...new Set(next.map((p) => p.lang).filter(Boolean))].sort(); if (!langs.includes(lang)) lang = '';
    chips.innerHTML = ['', ...langs].map((l) => `<button type="button" data-lang="${esc(l)}">${esc(l) || 'All'}</button>`).join(''); press(); apply();
  });
  $('#sync').textContent = 'The list is live from GitHub.';
}).catch(() => {});

/* README reader */
const rd = $('#rd'), body = $('#rd-body'); let open = null;
function clean(html, repo) {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  doc.querySelectorAll('script,style,iframe,object,embed,form,input,button,link,meta,base').forEach((n) => n.remove());
  const raw = `https://raw.githubusercontent.com/${USER}/${repo}/HEAD/`, blob = `https://github.com/${USER}/${repo}/blob/HEAD/`;
  doc.querySelectorAll('*').forEach((el) => {
    [...el.attributes].forEach((a) => { if (/^on/i.test(a.name) || /^\s*javascript:/i.test(a.value)) el.removeAttribute(a.name); });
    if (el.tagName === 'IMG') { const s = el.getAttribute('src') || ''; if (s && !/^(https?:|data:)/i.test(s)) el.src = raw + s.replace(/^\.?\//, ''); el.loading = 'lazy'; el.decoding = 'async'; el.removeAttribute('width'); el.removeAttribute('height'); }
    if (el.tagName === 'A') { const hr = el.getAttribute('href') || ''; if (hr.startsWith('#')) { el.removeAttribute('href'); return; } if (!/^(https?:|mailto:)/i.test(hr)) el.href = blob + hr.replace(/^\.?\//, ''); el.target = '_blank'; el.rel = 'noopener'; }
  });
  return doc.body.innerHTML;
}
async function readme(repo) {
  const key = 'rd:' + repo; try { const c = sessionStorage.getItem(key); if (c) return c; } catch {}
  const r = await fetch(`https://api.github.com/repos/${USER}/${repo}/readme`, { headers: { Accept: 'application/vnd.github.html+json' } }); if (!r.ok) throw new Error(String(r.status));
  const out = clean(await r.text(), repo); try { sessionStorage.setItem(key, out); } catch {} return out;
}
async function show(repo) {
  const p = items.find((x) => x.repo === repo); if (!p) return; open = repo; $('#rd-t').textContent = p.name;
  $('#rd-links').innerHTML = (p.live ? `<a class="lnk" href="${esc(p.live)}" target="_blank" rel="noopener">Open it</a>` : '') + `<a class="lnk" href="${site.github}/${esc(repo)}" target="_blank" rel="noopener">GitHub</a>`;
  body.innerHTML = '<p>Loading the README…</p>'; if (!rd.open) rd.showModal(); document.documentElement.style.overflow = 'hidden'; history.replaceState(null, '', '#' + encodeURIComponent(repo));
  try { const html = await readme(repo); if (open === repo) { body.innerHTML = `<div class="md">${html}</div>`; body.scrollTop = 0; } }
  catch (e) { if (open === repo) body.innerHTML = `<p>The README couldn’t be loaded${e.message === '403' ? ', because this network has used up GitHub’s hourly limit' : e.message === '404' ? ', because this repository doesn’t have one yet' : ''}. You can still read it on GitHub.</p><p>${esc(p.blurb)}</p>`; }
}
$('#rd-x').addEventListener('click', () => rd.close());
rd.addEventListener('click', (e) => { if (e.target === rd) rd.close(); });
rd.addEventListener('close', () => { open = null; document.documentElement.style.overflow = ''; history.replaceState(null, '', location.pathname); });
document.addEventListener('click', (e) => { const b = e.target.closest('[data-readme]'); if (b) show(b.dataset.readme); });
const deep = decodeURIComponent(location.hash.slice(1)); if (deep) show(deep);

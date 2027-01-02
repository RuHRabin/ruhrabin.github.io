// live github data in the browser. every source is optional: if one fails we keep the snapshot from build time.
//  - profile, repos, events: public GitHub REST API (CORS works, 60 requests/hour per visitor, cached for 10 min)
//  - contribution calendar: my own worker (PUBLIC_GH_ENDPOINT, see worker/github-worker.js) or a public community API
const USER = 'RuHRabin';
const EP = (import.meta.env.PUBLIC_GH_ENDPOINT || '').replace(/\/$/, '');
const TTL = 10 * 60e3;

const going = {}; // one request at a time per kind, however many parts of the page ask
function cached(key, fn) {
  try { const c = JSON.parse(localStorage.getItem(key)); if (c && Date.now() - c.t < TTL) return Promise.resolve(c.v); } catch {}
  return going[key] ||= fn().then((v) => { try { localStorage.setItem(key, JSON.stringify({ t: Date.now(), v })); } catch {} return v; }).finally(() => { delete going[key]; });
}
async function j(url, ms = 8000) {
  const ac = new AbortController(), t = setTimeout(() => ac.abort(), ms);
  try { const r = await fetch(url, { signal: ac.signal, headers: { Accept: 'application/vnd.github+json' } }); if (!r.ok) throw new Error(String(r.status)); return await r.json(); }
  finally { clearTimeout(t); }
}
// these values end up in the page's HTML, and not all of them come from a server I control, so only plain numbers and dates get through
const num = (v, max = 1e6) => Math.min(max, Math.max(0, Math.floor(+v) || 0)), isDay = (d) => typeof d === 'string' && /^\d{4}-\d\d-\d\d$/.test(d) && !isNaN(new Date(d + 'T00:00:00Z'));
const safeCal = (c) => { if (!c || !isDay(c.s) || !Array.isArray(c.w)) return null; const w = c.w.slice(0, 54).map((k) => Array.from({ length: 7 }, (_, i) => (Array.isArray(k?.[i]) ? [num(k[i][0], 4), num(k[i][1])] : null))); return { s: c.s, w, total: num(c.total) }; };
// takes {s,w,total} (my worker) or {contributions:[{date,count,level}]} (community API) and returns weeks that start on Sunday
function calendar(raw) {
  if (raw && raw.w && raw.s) { const c = safeCal(raw); if (!c) throw new Error('bad calendar'); return c; }
  const list = (Array.isArray(raw?.contributions) ? raw.contributions : []).filter((d) => isDay(d?.date));
  if (list.length < 300) throw new Error('calendar too small');
  list.sort((a, b) => a.date.localeCompare(b.date));
  const first = new Date(list[0].date + 'T00:00:00Z'), start = new Date(first.getTime() - first.getUTCDay() * 864e5), w = []; let total = 0;
  for (const d of list) { const i = Math.round((new Date(d.date + 'T00:00:00Z') - start) / 864e5); (w[Math.floor(i / 7)] ??= Array(7).fill(null))[i % 7] = [num(d.level, 4), num(d.count)]; total += num(d.count); }
  return safeCal({ s: start.toISOString().slice(0, 10), w: Array.from(w), total });
}
async function loadCalendar() {
  if (EP) { try { return calendar(await j(EP + '/contributions?user=' + USER)); } catch {} }
  return calendar(await j('https://github-contributions-api.jogruber.de/v4/' + USER + '?y=last'));
}
export const normRepos = (r) => r.filter((x) => !x.fork && !x.archived).map((x) => ({ n: x.name, d: x.description || '', l: x.language || '', u: (x.pushed_at || '').slice(0, 10), s: num(x.stargazers_count), f: num(x.forks_count), h: x.homepage || '', t: x.topics || [] }));
// used by the /work page: same request and cache as the home page, so a visitor who saw one page gets the other for free
export async function fetchRepos() { const r = await cached('gh:repos', () => j('https://api.github.com/users/' + USER + '/repos?per_page=100&sort=pushed')); return Array.isArray(r) ? normRepos(r) : null; }
export async function fetchLive() {
  const [user, repos, events, cal] = await Promise.allSettled([
    cached('gh:user', () => j('https://api.github.com/users/' + USER)),
    cached('gh:repos', () => j('https://api.github.com/users/' + USER + '/repos?per_page=100&sort=pushed')),
    cached('gh:events', () => j('https://api.github.com/users/' + USER + '/events/public?per_page=15')),
    cached('gh:cal', loadCalendar),
  ]);
  const ok = (r) => r.status === 'fulfilled' ? r.value : null, out = {};
  const u = ok(user); if (u && typeof u.followers === 'number') out.user = { followers: u.followers, following: u.following, repos: u.public_repos };
  const r = ok(repos); if (Array.isArray(r)) out.repos = normRepos(r);
  const e = ok(events); if (Array.isArray(e)) out.events = e;
  const c = safeCal(ok(cal)); if (c) out.cal = c; // checked again: it may come from localStorage, which other pages on this domain can write
  return Object.keys(out).length ? out : null;
}

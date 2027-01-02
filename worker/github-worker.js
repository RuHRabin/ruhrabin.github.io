// optional worker that serves my GitHub contribution calendar as JSON with CORS (github.com doesn't let browsers read it directly).
// deploy:  cd worker && npx wrangler deploy --name gh-live --config wrangler.gh.toml   (or paste it into the Cloudflare dashboard)
// then set the repo variable PUBLIC_GH_ENDPOINT to the worker URL and redeploy the site.
const ALLOW = ['https://ruhrbin.site'];
export default {
  async fetch(req, env, ctx) {
    const origin = req.headers.get('Origin') || '', ok = ALLOW.includes(origin);
    const cors = { 'Access-Control-Allow-Origin': ok ? origin : ALLOW[0], 'Access-Control-Allow-Methods': 'GET, OPTIONS', Vary: 'Origin' };
    const url = new URL(req.url);
    if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
    if (req.method !== 'GET') return new Response('Method not allowed', { status: 405, headers: { ...cors, Allow: 'GET, OPTIONS' } });
    const user = 'RuHRabin'; // fixed, so nobody can use this worker to read GitHub for other accounts
    if (url.pathname !== '/contributions') return new Response('Not found', { status: 404, headers: cors });
    const cache = caches.default, key = new Request(url.origin + '/contributions?user=' + user);
    let res = await cache.match(key);
    if (!res) {
      const r = await fetch(`https://github.com/users/${user}/contributions`, { headers: { 'user-agent': 'ruhrbin-gh-live' } });
      if (!r.ok) return new Response('Upstream error', { status: 502, headers: cors });
      const html = await r.text();
      const tips = new Map([...html.matchAll(/<tool-tip[^>]*for="([^"]+)"[^>]*>([^<]+)<\/tool-tip>/g)].map((m) => [m[1], m[2]]));
      const days = [];
      for (const m of html.matchAll(/<td[^>]*data-date="[^"]+"[^>]*>/g)) {
        const tag = m[0], date = /data-date="([\d-]+)"/.exec(tag)?.[1], level = +(/data-level="(\d)"/.exec(tag)?.[1] ?? 0), id = /id="([^"]+)"/.exec(tag)?.[1];
        const count = +(/^(\d+) contribution/.exec(tips.get(id) ?? '')?.[1] ?? 0);
        if (date) days.push({ date, level, count });
      }
      if (days.length < 300) return new Response('Unexpected calendar', { status: 502, headers: cors }); // GitHub changed its page; the site keeps its snapshot
      days.sort((a, b) => a.date.localeCompare(b.date));
      const start = new Date(days[0].date + 'T00:00:00Z'), w = [];
      for (const d of days) { const i = Math.round((new Date(d.date + 'T00:00:00Z') - start) / 864e5); (w[Math.floor(i / 7)] ??= Array(7).fill(null))[i % 7] = [d.level, d.count]; }
      res = new Response(JSON.stringify({ s: days[0].date, w, total: days.reduce((a, d) => a + d.count, 0) }), { headers: { 'Content-Type': 'application/json', 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'public, max-age=3600' } });
      ctx.waitUntil(cache.put(key, res.clone()));
    }
    const out = new Response(res.body, res); Object.entries(cors).forEach(([k, v]) => out.headers.set(k, v)); return out;
  },
};

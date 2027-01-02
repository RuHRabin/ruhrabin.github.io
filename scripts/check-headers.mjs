// checks the security headers of the live site: npm run check:headers [url]
const base = (process.argv[2] || 'https://ruhrbin.site').replace(/\/$/, ''), pages = ['/', '/work', '/projects/gargantua'], bad = [];
const WANT = {
  'strict-transport-security': /max-age=(\d{8,})/, 'content-security-policy': /script-src 'self' 'sha256-.*frame-ancestors 'none'/, 'x-frame-options': /^DENY$/,
  'x-content-type-options': /^nosniff$/, 'referrer-policy': /^strict-origin-when-cross-origin$/, 'permissions-policy': /camera=\(\)/,
};
for (const p of pages) {
  const r = await fetch(base + p), miss = Object.entries(WANT).filter(([k, re]) => !re.test(r.headers.get(k) || '')).map(([k]) => k);
  console.log(`${miss.length ? 'FAIL' : 'ok  '} ${p} ${r.status}${miss.length ? '  missing or weak: ' + miss.join(', ') : ''}`); if (miss.length || !r.ok) bad.push(p);
}
if (base.startsWith('https://')) { const r = await fetch(base.replace('https:', 'http:') + '/', { redirect: 'manual' }), to = r.headers.get('location') || ''; const ok = r.status >= 300 && r.status < 400 && to.startsWith('https://'); console.log(`${ok ? 'ok  ' : 'FAIL'} http redirects to https`); if (!ok) bad.push('http'); }
process.exit(bad.length ? 1 : 0);

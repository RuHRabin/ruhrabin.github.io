// Cloudflare Worker in front of ruhrbin.site. GitHub Pages can't send security headers, so this adds them on the way out.
// it changes headers only, never the page. setup: "Security" in the README.
const HSTS = 'max-age=31536000'; // one year. add "; includeSubDomains" once every subdomain is known to work over https
const ALL = { 'Strict-Transport-Security': HSTS, 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'strict-origin-when-cross-origin' };
const OFF = ['accelerometer', 'camera', 'display-capture', 'geolocation', 'gyroscope', 'hid', 'magnetometer', 'microphone', 'midi', 'payment', 'serial', 'usb'];
// pages of this site carry their own policy (scripts/csp.mjs)
const OWN = (csp) => ({ 'Content-Security-Policy': `${csp}; frame-ancestors 'none'; upgrade-insecure-requests`, 'X-Frame-Options': 'DENY', 'Cross-Origin-Opener-Policy': 'same-origin', 'Permissions-Policy': OFF.map((f) => f + '=()').join(', ') });
// other repos published under this domain (/WebVid/, /Science/ ...) get a policy that can't break them
const OTHER = { 'Content-Security-Policy': "base-uri 'self'; frame-ancestors 'self'; upgrade-insecure-requests", 'X-Frame-Options': 'SAMEORIGIN' };

// reads the first few kB, where the policy is, and returns them with a stream that still holds the whole page
async function peek(body) {
  const r = body.getReader(), dec = new TextDecoder(), got = []; let text = '';
  while (text.length < 4096) { const { done, value } = await r.read(); if (done) break; got.push(value); text += dec.decode(value, { stream: true }); }
  return [text, new ReadableStream({
    start(c) { got.forEach((x) => c.enqueue(x)); },
    async pull(c) { const { done, value } = await r.read(); if (done) c.close(); else c.enqueue(value); },
    cancel: (why) => r.cancel(why),
  })];
}

export default {
  async fetch(req) {
    const url = new URL(req.url), head = req.method === 'HEAD';
    if (url.pathname.startsWith('/.well-known/acme-challenge/')) return fetch(req); // GitHub renews its certificate here, over plain http
    if (url.protocol === 'http:') { url.protocol = 'https:'; return Response.redirect(url.href, 301); }
    const res = await fetch(head ? new Request(req, { method: 'GET' }) : req); // the policy is in the page, so HEAD has to look inside as well
    const html = res.body && /^text\/html/i.test(res.headers.get('content-type') || '');
    let body = res.body, extra = {};
    if (html) {
      const [start, whole] = await peek(body), csp = /^<!doctype html>[\s\S]{0,400}?<meta http-equiv="Content-Security-Policy" content="([^"]+)">/i.exec(start)?.[1];
      body = whole; extra = csp ? OWN(csp) : OTHER;
    }
    if (head && body) { await body.cancel(); body = null; }
    const out = new Response(body, res);
    for (const [k, v] of Object.entries({ ...ALL, ...extra })) out.headers.set(k, v);
    return out;
  },
};

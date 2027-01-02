// README HTML from the GitHub API, rebuilt from scratch with only the tags and attributes listed here. nothing from the original
// markup is reused, and the result is real elements, never a string that gets parsed a second time.
const KEEP = new Set('a abbr article b blockquote br caption code dd del details div dl dt em figcaption figure h1 h2 h3 h4 h5 h6 hr i img ins kbd li mark ol p picture pre q s samp section small source span strong sub summary sup table tbody td tfoot th thead time tr tt u ul var video'.split(' '));
const DROP = new Set('script style iframe object embed form input button select textarea link meta base svg math template noscript title head frame frameset applet audio canvas dialog'.split(' ')); // gone, with everything inside
const ATTR = { '*': ['title', 'align', 'lang', 'dir'], img: ['alt'], td: ['colspan', 'rowspan'], th: ['colspan', 'rowspan', 'scope'], ol: ['start', 'reversed'], li: ['value'], details: ['open'], source: ['media', 'type'], time: ['datetime'], video: ['muted', 'loop'] };

const safe = (u, base, ok) => { try { const x = new URL(u, base); return ok.test(x.protocol) ? x.href : ''; } catch { return ''; } };
export function clean(html, user, repo) {
  const raw = `https://raw.githubusercontent.com/${user}/${repo}/HEAD/`, blob = `https://github.com/${user}/${repo}/blob/HEAD/`;
  const media = (u) => safe(u.replace(/^\/(?!\/)/, ''), raw, /^https?:$/);
  function walk(from, to) {
    for (const n of from.childNodes) {
      if (n.nodeType === 3) { to.append(n.data); continue; }
      if (n.nodeType !== 1) continue;
      const t = n.localName; if (DROP.has(t) || n.classList.contains('anchor')) continue;
      if (!KEEP.has(t)) { walk(n, to); continue; } // an unknown tag goes, its text stays
      const e = document.createElement(t);
      for (const a of [...ATTR['*'], ...(ATTR[t] || [])]) if (n.hasAttribute(a)) e.setAttribute(a, n.getAttribute(a));
      const src = n.getAttribute('src'), set = n.getAttribute('srcset'), href = n.getAttribute('href') || '';
      if (t === 'img') { const u = src && media(src); if (!u) continue; e.loading = 'lazy'; e.decoding = 'async'; e.src = u; }
      if (t === 'source') { if (set) e.srcset = set.split(',').map((p) => { const [u, size = ''] = p.trim().split(/\s+/), x = media(u); return x && `${x} ${size}`.trim(); }).filter(Boolean).join(', '); else if (src) e.src = media(src); }
      if (t === 'video') { e.controls = true; e.preload = 'metadata'; e.playsInline = true; if (src) e.src = media(src); }
      if (t === 'a' && href && href[0] !== '#') { const u = safe(href.replace(/^\/(?!\/)/, ''), blob, /^(https?|mailto):$/); if (u) { e.href = u; e.target = '_blank'; e.rel = 'noopener noreferrer'; } }
      walk(n, e); to.append(e);
    }
    return to;
  }
  return walk(new DOMParser().parseFromString(html, 'text/html').body, document.createDocumentFragment());
}

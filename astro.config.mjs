import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { readFileSync } from 'node:fs';
import { projects } from './src/data/site.js';
import { cases } from './src/data/cases.js';
import csp from './scripts/csp.mjs';

// GitHub snapshot (src/data/github.json): its date and each repo's last push give the sitemap real "last modified" dates
let gh = {};
try { gh = JSON.parse(readFileSync(new URL('./src/data/github.json', import.meta.url), 'utf8')); } catch {}
const pushed = new Map((gh.list || []).map((r) => [r.n.toLowerCase(), r.u]));
const SITE = process.env.SITE || 'https://ruhrbin.site';
// other repos published by GitHub Pages under this domain (ruhrbin.site/<repo>/). Science is left out here because it has its own sitemap.
const projectSites = projects.map((p) => p.live || '').filter((u) => u.startsWith('https://ruhrbin.site/') && !/\.site\/(Science\/)?$/.test(u)).map((u) => u.split('/')[3]);
// single pages inside those project sites that are worth indexing on their own
const extraPages = ['WebVid/0.html', 'WebVid/nostalgia.html'];
// case-study slug -> repo, for each page's last-modified date
const caseRepo = Object.fromEntries(cases.map((c) => [c.slug, c.repo]));
const day = (d) => (d ? new Date(d + 'T00:00:00Z').toISOString() : undefined);
function lastmod(url) {
  const path = new URL(url).pathname;
  const cs = /^\/projects\/([^/]+)$/.exec(path); if (cs) return day(pushed.get((caseRepo[cs[1]] || '').toLowerCase()) || gh.updated);
  const ps = /^\/([^/]+)\/(?:[^/]+\.html)?$/.exec(path); if (ps) return day(pushed.get(ps[1].toLowerCase()));
  return day(gh.updated); // home and /work show live GitHub data, rebuilt every day
}

// we use a custom domain (see public/CNAME), so everything is served from the root.
// if you ever host at user.github.io/repo/ instead, build with BASE=/repo/ and SITE=https://user.github.io
export default defineConfig({
  site: process.env.SITE || 'https://ruhrbin.site',
  base: process.env.BASE || '/',
  trailingSlash: 'never',
  build: { inlineStylesheets: 'auto', format: 'file' },
  integrations: [sitemap({
    filter: (page) => !/\/404\/?$/.test(page),
    customPages: [...projectSites.map((r) => `${SITE}/${r}/`), ...extraPages.map((p) => `${SITE}/${p}`)],
    customSitemaps: [`${SITE}/Science/sitemap.xml`],
    serialize(item) {
      item.lastmod = lastmod(item.url);
      return item;
    },
  }), csp()],
  compressHTML: true,
  vite: { build: { sourcemap: false, target: ['edge88', 'firefox78', 'chrome87', 'safari14'] } },
  devToolbar: { enabled: false },
});

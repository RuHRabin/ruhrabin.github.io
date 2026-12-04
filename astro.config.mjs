import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { readFileSync } from 'node:fs';

// the GitHub snapshot date doubles as "last modified" in the sitemap, since the site is rebuilt from it every day
let updated;
try { updated = JSON.parse(readFileSync(new URL('./src/data/github.json', import.meta.url), 'utf8')).updated; } catch {}

// we use a custom domain (see public/CNAME), so everything is served from the root.
// if you ever host at user.github.io/repo/ instead, build with BASE=/repo/ and SITE=https://user.github.io
export default defineConfig({
  site: process.env.SITE || 'https://ruhrbin.site',
  base: process.env.BASE || '/',
  trailingSlash: 'never',
  build: { inlineStylesheets: 'auto', format: 'file' },
  integrations: [sitemap({
    filter: (page) => !/\/404\/?$/.test(page),
    serialize(item) {
      item.lastmod = updated ? new Date(updated + 'T00:00:00Z').toISOString() : undefined;
      item.changefreq = 'daily';
      item.priority = new URL(item.url).pathname === '/' ? 1.0 : 0.8;
      return item;
    },
  })],
  compressHTML: true,
  vite: { build: { sourcemap: false, target: ['edge88', 'firefox78', 'chrome87', 'safari14'] } },
  devToolbar: { enabled: false },
});

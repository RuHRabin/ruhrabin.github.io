// writes a Content-Security-Policy into every built page. inline scripts are allowed by their SHA-256 hash, so a script that
// someone manages to inject does not run. the hashes are made from the final HTML, so editing a script never breaks the policy.
// worker/security-headers.js reads the policy from the page and sends it as a real header too.
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadEnv } from 'vite';

const sha = (s) => `'sha256-${createHash('sha256').update(s).digest('base64')}'`;
const uniq = (a) => [...new Set(a)];
const origin = (u) => { try { return new URL(u).origin; } catch { return ''; } };
const RUNS = /^(|module|text\/javascript|application\/javascript|importmap|speculationrules)$/i; // JSON-LD and other data blocks are not scripts

export function policy(html, endpoints = []) {
  const scripts = [], styles = [];
  for (const [, attrs, code] of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) if (!/\ssrc\s*=/i.test(attrs) && RUNS.test(/\stype\s*=\s*["']?([^"'\s>]*)/i.exec(attrs)?.[1] ?? '')) scripts.push(sha(code));
  for (const [, code] of html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)) styles.push(sha(code));
  const github = ['https://github.com', 'https://*.githubusercontent.com']; // pictures and videos inside READMEs on /work
  return [
    ['default-src', "'none'"],
    ['script-src', "'self'", ...uniq(scripts)],
    ['style-src', "'self'", "'unsafe-inline'"], // only for browsers that don't know the two below
    ['style-src-elem', "'self'", ...uniq(styles)],
    ['style-src-attr', "'unsafe-inline'"], // style="--i:1": colours and delays, can't run code
    ['img-src', "'self'", 'blob:', ...github],
    ['media-src', "'self'", ...github],
    ['font-src', "'self'", 'data:'],
    ['connect-src', "'self'", 'https://api.github.com', 'https://github-contributions-api.jogruber.de', ...uniq(endpoints.map(origin).filter(Boolean))],
    ['worker-src', "'self'", 'blob:'], // the loader starts its worker from a blob
    ['manifest-src', "'self'"],
    ['base-uri', "'self'"],
    ['form-action', "'self'"],
  ].map((d) => d.join(' ')).join('; ');
}

export default function csp() {
  let env = {};
  return {
    name: 'csp',
    hooks: {
      'astro:config:done': ({ config }) => { env = { ...loadEnv('production', fileURLToPath(config.root), 'PUBLIC_') }; },
      'astro:build:done': ({ dir, logger }) => {
        const out = fileURLToPath(dir), pages = readdirSync(out, { recursive: true }).filter((f) => f.endsWith('.html'));
        for (const f of pages) {
          const file = join(out, f), html = readFileSync(file, 'utf8'), tag = `<meta http-equiv="Content-Security-Policy" content="${policy(html, [env.PUBLIC_SIG_ENDPOINT, env.PUBLIC_GH_ENDPOINT])}">`;
          const next = html.replace(/<meta charset="?utf-8"?\s*\/?>/i, (m) => m + tag); // right after the charset, so it covers every script below it
          if (next === html) throw new Error(`csp: ${f} has no <meta charset>, so there is no safe place for the policy`);
          writeFileSync(file, next);
        }
        logger.info(`policy written into ${pages.length} pages`);
      },
    },
  };
}

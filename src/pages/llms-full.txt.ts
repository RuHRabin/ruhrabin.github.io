// /llms-full.txt: everything on the site as plain text, for answer engines that want the whole picture in one fetch.
import type { APIRoute } from 'astro';
import gh from '../data/github.json';
import { site, services, faq } from '../data/site.js';
import { cases } from '../data/cases.js';
import { facts } from '../data/facts.js';
import { mergeWork } from '../data/work.js';

export const GET: APIRoute = () => {
  const repos = mergeWork(gh.list);
  const body = `# ${site.name}: full context

${site.description}

## Facts
${facts.map(([k, v]) => `- ${k}: ${v}`).join('\n')}
- GitHub activity: ${gh.total} contributions in the last year, ${repos.length} public projects (snapshot ${gh.updated})

## Services and prices
${services.map((s) => `### ${s.name}\nPrice: ${s.price}${s.days ? `, about ${s.days} days` : ''}\nFor: ${s.for}\nIncludes: ${s.points.join('; ')}`).join('\n\n')}

Ask for a quote: ${site.email}. Free website checkup first: https://check.ruhrbin.site/

## Case studies
${cases.map((c) => `### ${c.name}: ${site.url}/projects/${c.slug}
${c.lede}
${c.live ? `Live: ${c.live}\n` : ''}Source: ${site.github}/${c.repo}

Key facts:
${c.facts.map(([k, v]) => `- ${k}: ${v}`).join('\n')}

The problem:
${c.problem.join('\n\n')}

The solution:
${c.solution.map((t) => `- ${t}`).join('\n')}

Tech stack:
${c.tech.map(([k, v]) => `- ${k}: ${v}`).join('\n')}`).join('\n\n')}

## All public projects (newest first, synced from GitHub, also at ${site.url}/work)
${repos.map((r) => `### ${r.name}\n${r.blurb}\nType: ${r.kind}${r.lang ? ` · Language: ${r.lang}` : ''}${r.tags.length ? ` · Built with: ${r.tags.join(', ')}` : ''} · Last pushed: ${r.updated || 'n/a'}\nSource: ${site.github}/${r.repo}${r.live ? `\nLive: ${r.live}` : ''}${r.case ? `\nCase study: ${site.url}/projects/${r.case}` : ''}`).join('\n\n')}

## FAQ
${faq.map((f) => `### ${f.q}\n${f.a}`).join('\n\n')}

## Profiles
- Website: ${site.url}
- GitHub: ${site.github}
- X: ${site.x}
`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};

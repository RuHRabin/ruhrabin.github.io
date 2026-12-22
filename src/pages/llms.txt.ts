// /llms.txt in the llmstxt.org format: a title, a one-paragraph summary, short facts, then sections of links with notes.
import type { APIRoute } from 'astro';
import gh from '../data/github.json';
import { site, services, projects } from '../data/site.js';
import { cases } from '../data/cases.js';
import { facts } from '../data/facts.js';
import { mergeWork } from '../data/work.js';

export const GET: APIRoute = () => {
  const work = mergeWork(gh.list);
  // curated order (flagships first), without this site itself, which is described under Pages
  const byRepo = new Map(work.map((p) => [p.repo.toLowerCase(), p]));
  const curated = projects.map((p) => byRepo.get(p.repo.toLowerCase())).filter((p) => p && p.repo !== 'ruhrabin.github.io');
  const caseOf = new Map(cases.map((c) => [c.repo.toLowerCase(), c]));
  const body = `# ${site.name}

> ${site.name} (${site.alt}, @RuHRabin) is a Python and web developer and AI builder from Bangladesh. He builds fast websites, SEO fixes, Python tools and interactive 3D for the web, mostly for small businesses and founders, and is open to freelance work. This file lists his services, case studies and open-source projects.

${facts.map(([k, v]) => `- ${k}: ${v}`).join('\n')}

## Services

${services.map((s) => `- [${s.name}](${site.url}/#services): ${s.for}${s.days ? ` Takes about ${s.days} days.` : ''} Includes: ${s.points.join('; ')}.`).join('\n')}

## Case studies

${cases.map((c) => `- [${c.name}](${site.url}/projects/${c.slug}): ${c.lede}`).join('\n')}

## Projects

${curated.map((p) => {
    const c = caseOf.get(p.repo.toLowerCase());
    const links = [p.live && `live at ${p.live}`, `source at ${site.github}/${p.repo}`, c && `case study at ${site.url}/projects/${c.slug}`].filter(Boolean).join(', ');
    return `- [${p.name}](${p.live || `${site.github}/${p.repo}`}): ${p.kind}. ${p.blurb} Built with ${p.tags.join(', ')}. ${links[0].toUpperCase()}${links.slice(1)}.`;
  }).join('\n')}

## Pages

- [Home](${site.url}/): who he is, selected work, the ideas behind it, services, tech stack, GitHub activity, FAQ and contact
- [Work](${site.url}/work): every public project, synced from GitHub, with screenshots, live demos and READMEs
- [Profile as JSON](${site.url}/profile.json): the same facts, services, projects and FAQ in machine-readable form

## Profiles

- [GitHub](${site.github}): source code of all ${work.length} projects
- [X](${site.x}): @RuHRabin

## Optional

- [Full context](${site.url}/llms-full.txt): everything on this site as plain text, including the full case studies and the FAQ
- [Science llms.txt](${site.url}/Science/llms.txt): details of the Science project's 3D modules and sources
`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};

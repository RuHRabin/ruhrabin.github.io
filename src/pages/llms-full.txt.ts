import type { APIRoute } from 'astro';
import gh from '../data/github.json';
import { site, faq, projects } from '../data/site.js';
import { mergeWork } from '../data/work.js';

export const GET: APIRoute = () => {
  const repos = mergeWork(gh.list);
  const body = `# ${site.name} (${site.alt}): full context

${site.description}

## Facts
- Role: Python Developer & AI Builder
- Location: Bangladesh
- Operating system: Arch Linux, shell: Bash
- Languages: Python, C, TypeScript, Bash
- Machine learning: PyTorch, TensorFlow, scikit-learn, Hugging Face
- Backend and data: FastAPI, Supabase, Firebase, Docker
- Web: Next.js, TypeScript, Three.js
- Availability: open to freelance work, collaborations and curious conversations
- Email: ${site.email} and ${site.email2}
- GitHub: ${site.github} (${gh.total} contributions in the last year, ${gh.repos} public repositories, ${gh.followers} followers, snapshot ${gh.updated})
- X: ${site.x}

## Selected work
${projects.map((p) => `### ${p.name} (${p.kind})\n${p.blurb}\nBuilt with: ${p.tags.join(', ')}\nSource: ${site.github}/${p.repo}${p.live ? `\nLive: ${p.live}` : ''}`).join('\n\n')}

## All public projects (newest first, synced from GitHub, also at ${site.url}/work)
${repos.map((r) => `### ${r.name}\n${r.blurb}\nType: ${r.kind}${r.lang ? ` · Language: ${r.lang}` : ''} · Last pushed: ${r.updated || 'n/a'} · Stars: ${r.stars}\nSource: ${site.github}/${r.repo}${r.live ? `\nLive: ${r.live}` : ''}`).join('\n\n')}

## FAQ
${faq.map((f) => `### ${f.q}\n${f.a}`).join('\n\n')}
`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};

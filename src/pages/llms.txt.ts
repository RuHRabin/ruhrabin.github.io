import type { APIRoute } from 'astro';
import gh from '../data/github.json';
import { site } from '../data/site.js';
import { mergeWork } from '../data/work.js';

export const GET: APIRoute = () => {
  const work = mergeWork(gh.list);
  const feat = work.filter((p) => p.curated);
  const body = `# ${site.name} (${site.alt})

> ${site.name}, also known as ${site.alt} or RuHRabin, is a Python and web developer and AI builder from Bangladesh who builds fast websites, Python tools and interactive 3D for the web. He is obsessed with how computers work at the lowest level. He works with Python, C, TypeScript, machine learning and Linux (Arch), and is open to freelance work and collaborations. Contact: ${site.email}.

Key facts:
- Role: ${site.role}
- Based in: Bangladesh
- Daily setup: Arch Linux, Bash
- Languages: Python, C, TypeScript, Bash
- Machine learning: PyTorch, TensorFlow, scikit-learn, Hugging Face
- Backend: FastAPI, Supabase, Firebase, Docker
- Availability: open to freelance work (${site.email}, project inquiries ${site.email2})

## Pages
- [Home](${site.url}/): who he is, focus areas, tech stack, live GitHub activity, an interactive terminal, FAQ and contact
- [Work](${site.url}/work): every public project, synced from GitHub, with live demos and READMEs
- [Profile (JSON)](${site.url}/profile.json): machine-readable facts, projects and FAQ
- [Full context](${site.url}/llms-full.txt): everything on this site as plain text

## Selected projects
${feat.map((p) => `- [${p.name}](${p.live || `${site.github}/${p.repo}`}): ${p.blurb} (${p.tags.join(', ')})`).join('\n')}

## GitHub
${gh.total} contributions in the last year, ${work.length} public projects, updated ${gh.updated}: ${site.github}

## Profiles
- [GitHub](${site.github})
- [X](${site.x})
`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};

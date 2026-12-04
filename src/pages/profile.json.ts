import type { APIRoute } from 'astro';
import gh from '../data/github.json';
import { site, faq } from '../data/site.js';
import { mergeWork } from '../data/work.js';

export const GET: APIRoute = () => {
  const body = {
    name: site.name, alternateName: site.alt, url: site.url, role: 'Python Developer & AI Builder', location: 'Bangladesh', available: true,
    contact: { email: site.email, alternate: site.email2, github: site.github, x: site.x },
    skills: { languages: ['Python', 'Bash', 'C', 'TypeScript'], ml: ['PyTorch', 'TensorFlow', 'scikit-learn', 'Hugging Face'], backend: ['FastAPI', 'Supabase', 'Firebase', 'Docker'], web: ['Next.js', 'Three.js'], os: 'Arch Linux' },
    pages: { home: site.url + '/', work: site.url + '/work', llms: site.url + '/llms.txt' },
    projects: mergeWork(gh.list).map((p) => ({ name: p.name, type: p.kind, description: p.blurb, tags: p.tags, language: p.lang || null, live: p.live || null, source: `${site.github}/${p.repo}`, stars: p.stars, updated: p.updated || null, featured: p.featured })),
    github: { contributionsLastYear: gh.total, publicRepositories: gh.repos, followers: gh.followers, snapshot: gh.updated },
    faq,
  };
  return new Response(JSON.stringify(body, null, 2), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
};

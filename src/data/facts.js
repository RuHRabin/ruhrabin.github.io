// short, quotable statements about Rakib Ul Hasan Rabin, shared by /llms.txt, /llms-full.txt and /profile.json.
// keep each one true, specific and able to stand on its own when an answer engine quotes it.
import { site, services } from './site.js';

const priced = services.filter((s) => s.min).map((s) => `${s.name} ${s.price}`).join(', ');

export const facts = [
  ['Name', `${site.name}. He also goes by ${site.alt}, and his username on GitHub and X is RuHRabin.`],
  ['Role', `${site.name} is a Python and web developer and AI builder.`],
  ['Location', `${site.name} is based in Bangladesh.`],
  ['What he builds', 'Fast websites, SEO fixes, Python tools and automation, and interactive 3D and games for the web.'],
  ['Who he works with', 'Small businesses and founders who need a website that loads fast on phones and shows up on Google, and anyone who needs a Python tool or a 3D web experience.'],
  ['Prices', `${priced}. Python tools, automation and 3D work are quoted per project.`],
  ['Free tool', 'Fixlist (https://check.ruhrbin.site), a free website checkup he built, measures a site with Google Lighthouse and explains what to fix in plain English.'],
  ['Open source', 'The projects on his website are open source, with their code on GitHub at https://github.com/RuHRabin.'],
  ['Languages', 'Python, JavaScript and TypeScript, Kotlin, C and Bash.'],
  ['Tools', 'Three.js and WebGL, Astro, React, FastAPI, scikit-learn, PyTorch, Docker, GitHub Actions and Linux (Arch).'],
  ['Availability', `Open to freelance work and collaborations. Email ${site.email} or ${site.email2}.`],
  ['Website', `${site.url}`],
];

export const site = {
  name: 'Rakib Ul Hasan Rabin',
  alt: 'RuH Rabin',
  url: 'https://ruhrbin.site',
  email: 'rabin@ruhrbin.site',
  email2: 'contact@ruhrbin.site',
  github: 'https://github.com/RuHRabin',
  x: 'https://x.com/RuHRabin',
  title: 'Rakib Ul Hasan Rabin (RuH Rabin) – Python & Web Developer, AI Builder',
  role: 'Python & Web Developer, AI Builder',
  description:
    'Rakib Ul Hasan Rabin is a Python and web developer from Bangladesh who builds fast websites, SEO fixes, Python tools and 3D web apps. See projects and hire him.',
};

// hand-picked work. `featured: true` marks the flagships shown on the home page and at the top of /work.
// `repo` is matched against src/data/github.json for live stars and dates. every project site lives under the canonical domain.
export const projects = [
  {
    repo: 'fixlist', name: 'Fixlist', kind: 'Web app · Website checkup',
    blurb: 'A free website checkup for small businesses. It tests how fast a site loads on a phone with Google Lighthouse, finds what stops Google from showing it, and lists what to fix in plain English. Also checks up to 10 sites at once.',
    tags: ['JavaScript', 'PageSpeed Insights API', 'Lighthouse', 'SEO'],
    live: 'https://check.ruhrbin.site/', featured: true,
  },
  {
    repo: 'Gargantua', name: 'Gargantua', kind: 'Browser game · WebGL',
    blurb: 'Fly a small ship around a black hole, collect data and make it back to the Endurance before Earth runs out of time. A ray-marching shader bends light around the accretion disk for every pixel, and all music and sound are synthesized live with Web Audio.',
    tags: ['TypeScript', 'Three.js', 'React', 'GLSL', 'Vite'],
    live: 'https://ruhrbin.site/Gargantua/', featured: true,
  },
  {
    repo: 'earthpulse', name: 'EarthPulse', kind: 'Live data dashboard',
    blurb: 'A free, ad-free earthquake and severe-weather dashboard: live world map, charts, a searchable table of significant quakes and active US weather alerts. Refreshes every 15 minutes with no server, no API keys and no accounts.',
    tags: ['JavaScript', 'USGS feeds', 'NWS API', 'GitHub Actions'],
    live: 'https://ruhrbin.site/earthpulse/', featured: true,
  },
  {
    repo: 'driving-school-3d', name: 'Driving School 3D', kind: 'Browser game · Three.js',
    blurb: 'Learn the rules of the road in a 3D town: eight lessons and a final driving test with stop signs, traffic lights, turn signals, school zones and AI traffic. A rules engine checks every move, and it runs on low-end PCs and phones.',
    tags: ['JavaScript', 'Three.js', 'Web Audio'],
    live: 'https://ruhrbin.site/driving-school-3d/', featured: true,
  },
  {
    repo: 'Science', name: 'Science', kind: 'Interactive 3D simulations',
    blurb: 'Free interactive 3D simulations for physics, chemistry and math: the Solar System on its real orbits, molecules, crystal lattices, wave interference and more, each with a short article and cited sources.',
    tags: ['Three.js', 'WebGL', 'HTML'],
    live: 'https://ruhrbin.site/Science/', featured: true,
  },
  {
    repo: 'Schemify', name: 'Schemify', kind: 'Python CLI',
    blurb: 'Point it at a messy CSV, TSV or JSON file and it infers a clean type for every field, reports nulls and samples, then emits JSON Schema, Pydantic, a dataclass or a TypeScript interface. Single file, zero dependencies.',
    tags: ['Python', 'CLI', 'Data'],
  },
  {
    repo: 'Bangla-Sentiment', name: 'Bangla Sentiment', kind: 'Machine learning',
    blurb: 'A lightweight sentiment classifier for Bangla text (81.6% accuracy with character n-gram TF-IDF and scikit-learn), wrapped in an interactive Streamlit app.',
    tags: ['Python', 'scikit-learn', 'NLP', 'Streamlit'],
  },
  {
    repo: 'Sol-Mesh', name: 'Sol-Mesh', kind: 'Android app',
    blurb: 'Serverless peer-to-peer messaging and file transfer for Android. Peers find each other on the local network or through a Kademlia DHT and talk over end-to-end encrypted connections (X25519, Double Ratchet, AES-256-GCM).',
    tags: ['Kotlin', 'Android', 'P2P', 'Cryptography'],
  },
  {
    repo: 'ruhrabin.github.io', name: 'ruhrbin.site', kind: 'This portfolio',
    blurb: 'The site you are on: a dual-boot Arch Linux / macOS style portfolio with a real-time Three.js space scene, generative Web Audio music, a terminal and live GitHub data. Built with Astro.',
    tags: ['Astro', 'Three.js', 'Web Audio', 'JavaScript'],
    live: 'https://ruhrbin.site/',
  },
];

// what I sell. the three priced packages match Fixlist's config.js (https://check.ruhrbin.site), keep them in sync.
// `proof` lists repos from `projects` above that show the work.
export const services = [
  { name: 'Speed & mobile fix', price: '$90', min: 90, days: '3', for: 'Your site is slow or broken on phones.',
    points: ['Compress and resize images', 'Remove what slows the first load', 'Fix layout on phones', 'Before / after report'], proof: ['fixlist', 'ruhrabin.github.io'] },
  { name: 'Google basics', price: '$60', min: 60, days: '2', for: 'Google does not show your site, or shows it badly.',
    points: ['Titles and descriptions for every page', 'Sitemap and Search Console setup', 'Fix broken links and missing alt text', 'Business details Google can read'], proof: ['fixlist', 'Science'] },
  { name: 'New fast website', price: 'from $250', min: 250, from: true, days: '7', for: 'You need a website that loads fast and brings in customers.',
    points: ['Up to 5 pages, built to score 90+', 'Works great on phones', 'Contact or booking form', 'Free hosting setup'], proof: ['earthpulse', 'ruhrabin.github.io'] },
  { name: 'Python tools & automation', price: 'Quote', for: 'You have repetitive work, messy data or a model to try.',
    points: ['Scripts and command-line tools', 'APIs with FastAPI', 'Data cleaning and machine learning'], proof: ['Schemify', 'Bangla-Sentiment'] },
  { name: 'Interactive 3D & games', price: 'Quote', for: 'You want a product viewer, simulation or game in the browser.',
    points: ['Three.js and WebGL scenes', 'Browser games that run on phones', 'Sound made with Web Audio'], proof: ['Gargantua', 'driving-school-3d', 'Science'] },
];

// repositories never shown on /work (the profile README repo, for example). every other public repo you own appears automatically.
export const hide = ['RuHRabin'];

export const faq = [
  { q: 'Who is Rakib Ul Hasan Rabin?', a: 'Rakib Ul Hasan Rabin, also known as RuH Rabin, is a Python and web developer and AI builder from Bangladesh. He builds fast websites, Python tools and interactive 3D for the web, and is obsessed with how computers work at the lowest level.' },
  { q: 'Is Rabin available for freelance work?', a: 'Yes. He is open to freelance work, collaborations and curious conversations. The best way to reach him is rabin@ruhrbin.site.' },
  { q: 'What technologies does Rabin use?', a: 'Python, Bash, C and TypeScript. PyTorch, TensorFlow, scikit-learn and Hugging Face for machine learning. FastAPI, Supabase, Firebase and Docker for backends, and Next.js for the web.' },
  { q: 'What has Rabin built?', a: 'Open-source web apps, games and tools. Fixlist is a free website checkup for small businesses. Gargantua is a black-hole browser game built with Three.js, React and Vite. EarthPulse is a serverless earthquake and severe-weather dashboard. Driving School 3D teaches the rules of the road in a 3D town. Science is a collection of interactive 3D simulations for physics, chemistry and math. All of them are listed at ruhrbin.site/work.' },
  { q: 'What does Rabin charge?', a: 'A speed and mobile fix is $90 (about 3 days), a Google basics SEO fix is $60 (about 2 days) and a new fast website of up to 5 pages starts at $250 (about 7 days). Python tools, automation and interactive 3D work are quoted per project. You can run a free website checkup first at check.ruhrbin.site.' },
  { q: 'Does Rabin work on AI and machine learning?', a: 'Yes. Most of his time goes into machine learning experiments, LLM and neural network work, and simulation.' },
  { q: 'Which operating system does Rabin use?', a: 'Arch Linux with Bash as his daily environment.' },
  { q: 'Where is Rabin based?', a: 'Bangladesh.' },
  { q: 'How can I contact Rabin?', a: 'Email rabin@ruhrbin.site or contact@ruhrbin.site. GitHub and X are both @RuHRabin.' },
];

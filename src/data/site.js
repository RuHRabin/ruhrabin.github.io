export const site = {
  name: 'Rakib Ul Hasan Rabin',
  alt: 'RuH Rabin',
  url: 'https://ruhrbin.site',
  email: 'rabin@ruhrbin.site',
  email2: 'contact@ruhrbin.site',
  github: 'https://github.com/RuHRabin',
  x: 'https://x.com/RuHRabin',
  title: 'Rakib Ul Hasan Rabin (RuH Rabin) – Python Developer & AI Builder',
  description:
    'RuH Rabin is a Python developer, AI builder and Linux tinkerer from Bangladesh. Explore a dual-boot Arch Linux and macOS style portfolio with a realistic space scene and real GitHub activity drawn in ASCII.',
};

// hand-picked work shown in the "Selected work" section. `repo` is matched against src/data/github.json for live stars and dates.
export const projects = [
  {
    repo: 'Gargantua', name: 'Gargantua', kind: 'Browser game · WebGL',
    blurb: 'Fly a small ship around a black hole, collect data and make it back to the Endurance before Earth runs out of time. A ray-marching shader bends light around the accretion disk for every pixel, and all music and sound are synthesized live with Web Audio.',
    tags: ['TypeScript', 'Three.js', 'React', 'GLSL', 'Vite'],
    live: 'https://ruhrabin.github.io/Gargantua/', featured: true,
  },
  {
    repo: 'earthpulse', name: 'EarthPulse', kind: 'Live data dashboard',
    blurb: 'A free, ad-free earthquake and severe-weather dashboard: live world map, charts, a searchable table of significant quakes and active US weather alerts. Refreshes every 15 minutes with no server, no API keys and no accounts.',
    tags: ['JavaScript', 'USGS feeds', 'NWS API', 'OpenFreeMap'],
    live: 'https://ruhrabin.github.io/earthpulse/', featured: true,
  },
  {
    repo: 'Schemify', name: 'Schemify', kind: 'Python CLI',
    blurb: 'Point it at a messy CSV, TSV or JSON file and it infers a clean type for every field, reports nulls and samples, then emits JSON Schema, Pydantic, a dataclass or a TypeScript interface. Single file, zero dependencies.',
    tags: ['Python', 'CLI', 'Data'],
  },
  {
    repo: 'Bangla-Sentiment', name: 'Bangla Sentiment', kind: 'Machine learning',
    blurb: 'A lightweight sentiment classifier for Bangla text, wrapped in an interactive Streamlit app so anyone can try it in the browser.',
    tags: ['Python', 'NLP', 'Streamlit'],
  },
  {
    repo: 'Sol-Mesh', name: 'Sol-Mesh', kind: 'Android app',
    blurb: 'Peer-to-peer messaging and file transfer between nearby devices, with no central server in the middle.',
    tags: ['Kotlin', 'Android', 'P2P'],
  },
  {
    repo: 'Science', name: 'Science', kind: '3D on the web',
    blurb: 'Scientific objects and materials rendered as interactive 3D models in the browser.',
    tags: ['Three.js', 'HTML', 'WebGL'],
  },
  {
    repo: 'ruhrabin.github.io', name: 'ruhrbin.site', kind: 'This portfolio',
    blurb: 'The site you are on: a dual-boot Arch Linux / macOS style portfolio with a real-time Three.js space scene, generative Web Audio music, a terminal and live GitHub data. Built with Astro.',
    tags: ['Astro', 'Three.js', 'Web Audio', 'JavaScript'],
    live: 'https://ruhrbin.site/',
  },
];

// repositories never shown on /work (the profile README repo, for example). every other public repo you own appears automatically.
export const hide = ['RuHRabin'];

export const faq = [
  { q: 'Who is Rakib Ul Hasan Rabin?', a: 'Rakib Ul Hasan Rabin, also known as RuH Rabin, is a Python developer and AI builder from Bangladesh who is obsessed with how computers work at the lowest level.' },
  { q: 'Is Rabin available for freelance work?', a: 'Yes. He is open to freelance work, collaborations and curious conversations. The best way to reach him is rabin@ruhrbin.site.' },
  { q: 'What technologies does Rabin use?', a: 'Python, Bash, C and TypeScript. PyTorch, TensorFlow, scikit-learn and Hugging Face for machine learning. FastAPI, Supabase, Firebase and Docker for backends, and Next.js for the web.' },
  { q: 'What has Rabin built?', a: 'Open-source tools and experiments, for example Gargantua, a browser game inspired by Interstellar built with Three.js, React and Vite; EarthPulse, a serverless earthquake and severe-weather dashboard; Schemify, a zero-dependency Python CLI that infers typed schemas from messy data; and xkb-avro, a native XKB keyboard layout for Bengali Avro Phonetic on Linux. More projects are on GitHub.' },
  { q: 'Does Rabin work on AI and machine learning?', a: 'Yes. Most of his time goes into machine learning experiments, LLM and neural network work, and simulation.' },
  { q: 'Which operating system does Rabin use?', a: 'Arch Linux with Bash as his daily environment.' },
  { q: 'Where is Rabin based?', a: 'Bangladesh.' },
  { q: 'How can I contact Rabin?', a: 'Email rabin@ruhrbin.site or contact@ruhrbin.site. GitHub and X are both @RuHRabin.' },
];

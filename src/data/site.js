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

// hand-picked work. `case` is the slug of its case study at /projects/<case> (src/data/cases.js). `shot` is the alt text of public/projects/<repo in lower case>-{480,960}.webp (real screenshots).
// `featured: true` marks the flagships shown on the home page and at the top of /work.
// `repo` is matched against src/data/github.json for live stars and dates. every project site lives under the canonical domain.
export const projects = [
  {
    repo: 'fixlist', case: 'fixlist',
    shot: 'Fixlist home page: a website checkup form next to a sample report grading a site C, 5.4 seconds to load on a phone, with a ranked fix list', name: 'Fixlist', kind: 'Web app · Website checkup',
    blurb: 'A free website checkup for small businesses. It tests how fast a site loads on a phone with Google Lighthouse, finds what stops Google from showing it, and lists what to fix in plain English. Also checks up to 10 sites at once.',
    tags: ['JavaScript', 'PageSpeed Insights API', 'Lighthouse', 'SEO'],
    live: 'https://check.ruhrbin.site/', featured: true,
  },
  {
    repo: 'Gargantua', case: 'gargantua',
    shot: 'Gargantua title screen: the black hole Gargantua with a glowing, lensed accretion disk under the game’s title', name: 'Gargantua', kind: 'Browser game · WebGL',
    blurb: 'Fly a small ship around a black hole, collect data and make it back to the Endurance before Earth runs out of time. A ray-marching shader bends light around the accretion disk for every pixel, and all music and sound are synthesized live with Web Audio.',
    tags: ['TypeScript', 'Three.js', 'React', 'GLSL', 'Vite'],
    live: 'https://ruhrbin.site/Gargantua/', featured: true,
  },
  {
    repo: 'earthpulse', case: 'earthpulse',
    shot: 'EarthPulse dashboard: a dark world map of the last day’s earthquakes coloured by magnitude, above magnitude and daily trend charts', name: 'EarthPulse', kind: 'Live data dashboard',
    blurb: 'A free, ad-free earthquake and severe-weather dashboard: live world map, charts, a searchable table of significant quakes and active US weather alerts. Refreshes every 15 minutes with no server, no API keys and no accounts.',
    tags: ['JavaScript', 'USGS feeds', 'NWS API', 'GitHub Actions'],
    live: 'https://ruhrbin.site/earthpulse/', featured: true,
  },
  {
    repo: 'driving-school-3d', case: 'driving-school-3d',
    shot: 'Driving School 3D free drive: an orange learner car on a 3D town street with a speedometer, speed-limit sign, score and mini-map', name: 'Driving School 3D', kind: 'Browser game · Three.js',
    blurb: 'Learn the rules of the road in a 3D town: eight lessons and a final driving test with stop signs, traffic lights, turn signals, school zones and AI traffic. A rules engine checks every move, and it runs on low-end PCs and phones.',
    tags: ['JavaScript', 'Three.js', 'Web Audio'],
    live: 'https://ruhrbin.site/driving-school-3d/', featured: true,
  },
  {
    repo: 'Science', case: 'science',
    shot: 'Science home page: the title Science above a golden-angle sunflower of coloured dots drawn from the number phi', name: 'Science', kind: 'Interactive 3D simulations',
    blurb: 'Free interactive 3D simulations for physics, chemistry and math: the Solar System on its real orbits, molecules, crystal lattices, wave interference and more, each with a short article and cited sources.',
    tags: ['Three.js', 'WebGL', 'HTML'],
    live: 'https://ruhrbin.site/Science/', featured: true,
  },
  {
    repo: 'Schemify',
    shot: 'Schemify in a terminal: a field-by-field type report for a messy customers.csv and the Pydantic model it generated', name: 'Schemify', kind: 'Python CLI',
    blurb: 'Point it at a messy CSV, TSV or JSON file and it infers a clean type for every field, reports nulls and samples, then emits JSON Schema, Pydantic, a dataclass or a TypeScript interface. Single file, zero dependencies.',
    tags: ['Python', 'CLI', 'Data'],
  },
  {
    repo: 'Bangla-Sentiment',
    shot: 'Bangla Sentiment Analyzer: a Bangla sentence classified as positive with 0.92 confidence', name: 'Bangla Sentiment', kind: 'Machine learning',
    blurb: 'A lightweight sentiment classifier for Bangla text (81.6% accuracy with character n-gram TF-IDF and scikit-learn), wrapped in an interactive Streamlit app.',
    tags: ['Python', 'scikit-learn', 'NLP', 'Streamlit'],
  },
  {
    repo: 'Sol-Mesh', name: 'Sol-Mesh', kind: 'Android app',
    blurb: 'Serverless peer-to-peer messaging and file transfer for Android. Peers find each other on the local network or through a Kademlia DHT and talk over end-to-end encrypted connections (X25519, Double Ratchet, AES-256-GCM).',
    tags: ['Kotlin', 'Android', 'P2P', 'Cryptography'],
  },
  {
    repo: 'Pixel-Perfect-Web', name: 'Lantern Keeper', kind: 'Browser game · Canvas',
    blurb: 'A calm, atmospheric browser game: walk the moonlit shallows, catch falling fireflies, dodge shadow moths and keep your lantern burning. Three difficulty levels, combos and a soundtrack generated live with Web Audio.',
    tags: ['JavaScript', 'Canvas', 'Web Audio', 'Vite'],
    shot: 'Lantern Keeper title screen: a moonlit night scene with the game title and Calm, Nocturne and Tempest difficulty buttons',
    live: 'https://ruhrbin.site/Pixel-Perfect-Web/',
  },
  {
    repo: 'Anime-Assault-Game', name: 'Anime Assault: NYC', kind: 'Browser game · Single file',
    blurb: 'A neon twin-stick arena shooter in one HTML file with no dependencies. Fight waves of enemies with an AI companion, chain combos up to x8, and play with dual virtual joysticks on phones.',
    tags: ['JavaScript', 'Canvas', 'Web Audio'],
    shot: 'Anime Assault: NYC start screen: a neon title over a night city skyline with a Start Mission button',
    live: 'https://ruhrbin.site/Anime-Assault-Game/',
  },
  {
    repo: 'WebVid', name: 'WebVid', kind: 'Generative video in the browser',
    blurb: 'Films made entirely in code. SIGNAL is a 24-second film drawn on a canvas with a score synthesized by Web Audio, and exports itself as a real .webm file. Heartstring Studio turns short stories into videos with music, all on your own machine.',
    tags: ['JavaScript', 'Canvas', 'Web Audio', 'MediaRecorder'],
    shot: 'SIGNAL, a film synthesized in the browser: a widescreen frame of a sunset over hills with a play timeline and an Export .webm button',
    live: 'https://ruhrbin.site/WebVid/',
  },
  {
    repo: 'Dokan-Hisab', name: 'Dokan Hisab', kind: 'Android app',
    blurb: 'An offline-first shop accounting app for Android in Bangla and English: daily income and expenses with an inline calculator, an Excel-style ledger, monthly trends, PDF and CSV reports, and backup and restore.',
    tags: ['Kotlin', 'Android', 'Offline-first'],
  },
  {
    repo: 'ruhrabin.github.io',
    shot: 'ruhrbin.site home page: the RUHRABIN wordmark over a 3D space scene with Earth, and a terminal showing whoami', name: 'ruhrbin.site', kind: 'This portfolio',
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
  { q: 'Where can I see examples of Rabin’s work?', a: 'Five projects have full case studies with the problem, the solution, screenshots and the tech stack: Fixlist (ruhrbin.site/projects/fixlist), Gargantua (ruhrbin.site/projects/gargantua), EarthPulse (ruhrbin.site/projects/earthpulse), Driving School 3D (ruhrbin.site/projects/driving-school-3d) and Science (ruhrbin.site/projects/science). Every other project is on ruhrbin.site/work.' },
  { q: 'What does Rabin charge?', a: 'A speed and mobile fix is $90 (about 3 days), a Google basics SEO fix is $60 (about 2 days) and a new fast website of up to 5 pages starts at $250 (about 7 days). Python tools, automation and interactive 3D work are quoted per project. You can run a free website checkup first at check.ruhrbin.site.' },
  { q: 'Does Rabin work on AI and machine learning?', a: 'Yes. Most of his time goes into machine learning experiments, LLM and neural network work, and simulation.' },
  { q: 'Which operating system does Rabin use?', a: 'Arch Linux with Bash as his daily environment.' },
  { q: 'Where is Rabin based?', a: 'Bangladesh.' },
  { q: 'How can I contact Rabin?', a: 'Email rabin@ruhrbin.site or contact@ruhrbin.site. GitHub and X are both @RuHRabin.' },
];

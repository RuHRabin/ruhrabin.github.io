// schema.org dates: Google wants a full ISO 8601 date-time with a time zone (e.g. ProfilePage dateModified), not a bare YYYY-MM-DD
export const isoDate = (d) => (d ? (/^\d{4}-\d{2}-\d{2}$/.test(d) ? `${d}T00:00:00+00:00` : d) : undefined);

// JSON for a <script> block: a "</script>" inside some text (a repo description, say) must not end the block
export const json = (v) => JSON.stringify(v).replace(/</g, '\\u003c');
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
    'Works by Rakib Ul Hasan Rabin, a Python and web developer from Bangladesh: browser games, 3D simulations, generative art, live dashboards and Python tools.',
};

// hand-picked work. `case` is the slug of its case study at /projects/<case> (src/data/cases.js). `shot` is the alt text of public/projects/<repo in lower case>-{480,960}.webp (real screenshots).
// `featured: true` marks the flagships (large, and at the top of /work). `home: true` puts a project in the star sequence on the home page.
// `repo` is matched against src/data/github.json for live stars and dates. every project site lives under the canonical domain.
export const projects = [
  {
    repo: 'Gargantua', case: 'gargantua',
    shot: 'Gargantua title screen: the black hole Gargantua with a glowing, lensed accretion disk under the game’s title', name: 'Gargantua', kind: 'Browser game · WebGL',
    blurb: 'Fly a small ship around a black hole, collect data and make it back to the Endurance before Earth runs out of time. A ray-marching shader bends light around the accretion disk for every pixel, and all music and sound are synthesized live with Web Audio.',
    tags: ['TypeScript', 'Three.js', 'React', 'GLSL', 'Vite'],
    live: 'https://ruhrbin.site/Gargantua/', featured: true, home: true,
  },
  {
    repo: 'neon-protocol', case: 'neon-protocol',
    shot: 'Neon Protocol: a security checkpoint with white desks under red alarm lamps', name: 'Neon Protocol', kind: 'Browser game · Learn Linux',
    blurb: 'Learn Linux by playing. A free cyberpunk 3D game with a safe, simulated terminal: fifteen missions, from pwd to sudo, and every one you solve changes the world around you.',
    tags: ['TypeScript', 'Three.js', 'Blender', 'Vite'],
    live: 'https://neon.ruhrbin.site/', featured: true, home: true,
  },
  {
    repo: 'earthpulse', case: 'earthpulse',
    shot: 'EarthPulse dashboard: a dark world map of the last day’s earthquakes coloured by magnitude, above magnitude and daily trend charts', name: 'EarthPulse', kind: 'Live data dashboard',
    blurb: 'A free, ad-free earthquake and severe-weather dashboard: live world map, charts, a searchable table of significant quakes and active US weather alerts. Refreshes every 15 minutes with no server, no API keys and no accounts.',
    tags: ['JavaScript', 'USGS feeds', 'NWS API', 'GitHub Actions'],
    live: 'https://ruhrbin.site/earthpulse/', featured: true, home: true,
  },
  {
    repo: 'Science', case: 'science',
    shot: 'Science home page: the title Science above a golden-angle sunflower of coloured dots drawn from the number phi', name: 'Science', kind: 'Interactive 3D simulations',
    blurb: 'Free interactive 3D simulations for physics, chemistry and math: the Solar System on its real orbits, molecules, crystal lattices, wave interference and more, each with a short article and cited sources.',
    tags: ['Three.js', 'WebGL', 'HTML'],
    live: 'https://ruhrbin.site/Science/', featured: true, home: true,
  },
  {
    repo: 'stillwater', case: 'stillwater',
    shot: 'Stillwater: a misty alpine lake at dawn with the word lantern drawn in particles', name: 'Stillwater', kind: 'Generative art · WebGL',
    blurb: 'Scroll, and code paints a new landscape, each with its own light, weather and sound. It never ends, it never repeats, and there is not a single image or audio file in it.',
    tags: ['Three.js', 'GLSL', 'Web Audio'],
    live: 'https://ruhrbin.site/stillwater/', home: true,
  },
  {
    repo: 'bits-to-sound', case: 'bits-to-sound',
    shot: 'Bits to Sound home page: the title How a machine makes music out of 0s and 1s above a live tape of bits', name: 'Bits to Sound', kind: 'Interactive explainer · Sound',
    blurb: 'How a machine makes music out of 0s and 1s. Flip a bit and hear it, push a tone until it breaks, draw your own waveform, and end with a song composed live in your browser.',
    tags: ['JavaScript', 'Web Audio', 'Canvas'],
    live: 'https://ruhrbin.site/bits-to-sound/', home: true,
  },
  {
    repo: 'Schemify', case: 'schemify',
    shot: 'Schemify in a terminal: a field-by-field type report for a messy customers.csv and the Pydantic model it generated', name: 'Schemify', kind: 'Python CLI',
    blurb: 'Point it at a messy CSV, TSV or JSON file and it infers a clean type for every field, reports nulls and samples, then emits JSON Schema, Pydantic, a dataclass or a TypeScript interface. Single file, zero dependencies.',
    tags: ['Python', 'CLI', 'Data'],
  },
  {
    repo: 'Bangla-Sentiment', case: 'bangla-sentiment',
    shot: 'Bangla Sentiment Analyzer: a Bangla sentence classified as positive with 0.92 confidence', name: 'Bangla Sentiment', kind: 'Machine learning',
    blurb: 'A lightweight sentiment classifier for Bangla text (81.6% accuracy with character n-gram TF-IDF and scikit-learn), wrapped in an interactive Streamlit app.',
    tags: ['Python', 'scikit-learn', 'NLP', 'Streamlit'],
  },
  {
    repo: 'Sol-Mesh', case: 'sol-mesh', name: 'Sol-Mesh', kind: 'Android app',
    blurb: 'Serverless peer-to-peer messaging and file transfer for Android. Peers find each other on the local network or through a Kademlia DHT and talk over end-to-end encrypted connections (X25519, Double Ratchet, AES-256-GCM).',
    tags: ['Kotlin', 'Android', 'P2P', 'Cryptography'],
  },
  {
    repo: 'Pixel-Perfect-Web', case: 'lantern-keeper', name: 'Lantern Keeper', kind: 'Browser game · Canvas',
    blurb: 'A calm, atmospheric browser game: walk the moonlit shallows, catch falling fireflies, dodge shadow moths and keep your lantern burning. Three difficulty levels, combos and a soundtrack generated live with Web Audio.',
    tags: ['JavaScript', 'Canvas', 'Web Audio', 'Vite'],
    shot: 'Lantern Keeper title screen: a moonlit night scene with the game title and Calm, Nocturne and Tempest difficulty buttons',
    live: 'https://ruhrbin.site/Pixel-Perfect-Web/',
  },
  {
    repo: 'Anime-Assault-Game', case: 'anime-assault', name: 'Anime Assault: NYC', kind: 'Browser game · Single file',
    blurb: 'A neon twin-stick arena shooter in one HTML file with no dependencies. Fight waves of enemies with an AI companion, chain combos up to x8, and play with dual virtual joysticks on phones.',
    tags: ['JavaScript', 'Canvas', 'Web Audio'],
    shot: 'Anime Assault: NYC start screen: a neon title over a night city skyline with a Start Mission button',
    live: 'https://ruhrbin.site/Anime-Assault-Game/',
  },
  {
    repo: 'WebVid', case: 'webvid', name: 'WebVid', kind: 'Generative video in the browser',
    blurb: 'Films made entirely in code. SIGNAL is a 24-second film drawn on a canvas with a score synthesized by Web Audio, and exports itself as a real .webm file. Heartstring Studio turns short stories into videos with music, all on your own machine.',
    tags: ['JavaScript', 'Canvas', 'Web Audio', 'MediaRecorder'],
    shot: 'SIGNAL, a film synthesized in the browser: a widescreen frame of a sunset over hills with a play timeline and an Export .webm button',
    live: 'https://ruhrbin.site/WebVid/',
  },
  {
    repo: 'ruhrabin.github.io',
    shot: 'ruhrbin.site home page: the RUHRABIN wordmark over a 3D space scene with Earth, and a terminal showing whoami', name: 'ruhrbin.site', kind: 'This portfolio',
    blurb: 'The site you are on: a flight through a real-time 3D space scene, where thousands of stars rearrange themselves into a picture of every project. With generative Web Audio music, a terminal and live GitHub data. Built with Astro.',
    tags: ['Astro', 'Three.js', 'WebGL', 'Web Audio'],
    live: 'https://ruhrbin.site/',
  },
];

// repositories never shown on /work (the profile README repo, for example). every other public repo you own appears automatically.
export const hide = ['RuHRabin'];

export const faq = [
  { q: 'Who is Rakib Ul Hasan Rabin?', a: 'Rakib Ul Hasan Rabin, also known as RuH Rabin, is a Python and web developer and AI builder from Bangladesh. He builds browser games, 3D simulations, live dashboards and Python tools, and is obsessed with how computers work at the lowest level.' },
  { q: 'Is Rabin available for freelance work?', a: 'Yes. He is open to freelance work, collaborations and curious conversations. The best way to reach him is rabin@ruhrbin.site.' },
  { q: 'What technologies does Rabin use?', a: 'Python, TypeScript, JavaScript, Kotlin, C and Bash. Three.js, WebGL and Web Audio for graphics and sound in the browser, PyTorch, TensorFlow, scikit-learn and Hugging Face for machine learning, and FastAPI, Supabase, Firebase and Docker for backends.' },
  { q: 'What has Rabin built?', a: 'Open-source games, simulations, dashboards and tools. Gargantua is a black-hole browser game. Neon Protocol is a 3D game that teaches Linux. EarthPulse is an earthquake and severe-weather dashboard with no server. Science is a set of interactive 3D simulations. Stillwater paints endless landscapes in code. All of them are at ruhrbin.site/work.' },
  { q: 'Where can I see examples of Rabin’s work?', a: 'Every project has its own page with the problem, the solution, screenshots and the tech stack. They are listed at ruhrbin.site/work, and ruhrbin.site/atlas shows them as constellations you can trace.' },
  { q: 'Did Rabin make a game that teaches Linux?', a: 'Yes. Neon Protocol (neon.ruhrbin.site) is a free 3D browser game with fifteen missions that teach commands from pwd to sudo in a safe, simulated terminal.' },
  { q: 'Does Rabin work on AI and machine learning?', a: 'Yes. Most of his time goes into machine learning experiments, LLM and neural network work, and simulation.' },
  { q: 'Which operating system does Rabin use?', a: 'Arch Linux with Bash as his daily environment.' },
  { q: 'Where is Rabin based?', a: 'Bangladesh.' },
  { q: 'How can I contact Rabin?', a: 'Email rabin@ruhrbin.site or contact@ruhrbin.site. GitHub and X are both @RuHRabin.' },
];

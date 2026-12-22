// case studies for the flagship projects, served at /projects/<slug>.
// every fact here comes from the project's own README or source code; keep it that way.
// images live in public/projects/<img>-{480,960}.webp (real screenshots), share images in public/og/<slug>.jpg (1200x630).

export const cases = [
  {
    slug: 'gargantua', repo: 'Gargantua', name: 'Gargantua',
    title: 'Gargantua: black-hole browser game',
    description: 'Gargantua is a 15-chapter browser game around a black hole, with per-pixel gravitational lensing, time dilation and live NASA data. By Rakib Ul Hasan Rabin.',
    kicker: 'Browser game · WebGL',
    lede: 'A browser game inspired by Interstellar. Fly a small ship around the black hole Gargantua, collect research data and make it back to the Endurance before Earth runs out of time.',
    live: 'https://ruhrbin.site/Gargantua/', service: 'interactive-3d-games',
    facts: [
      ['What it is', 'An interactive science expedition: a space-flight game that teaches black-hole physics'],
      ['Campaign', '15 chapters, each with objectives and up to three stars'],
      ['Rendering', 'A fragment shader ray-marches light through Schwarzschild-style curvature for every pixel'],
      ['Real data', 'NASA’s Astronomy Picture of the Day and today’s near-Earth asteroids'],
      ['Built with', 'TypeScript, React, Three.js, GLSL and Vite'],
    ],
    problem: [
      'Black holes are hard to picture. Gravitational lensing and time dilation are usually shown as diagrams, so the strange part, light bending and clocks running at different speeds, stays abstract.',
      'The goal was a game you can open in any browser, with no install, where you fly close enough to feel those effects and learn why they happen.',
    ],
    solution: [
      'The black hole is drawn by a fragment shader that ray-marches light paths through Schwarzschild-style curvature, so the lensed accretion disk is computed per pixel, not painted on.',
      'A 15-chapter campaign moves from a gentle first flight to debris corridors, a chapter that tests Einstein’s idea of relative time, gravity assists and comet hunts. Each chapter awards up to three stars: one for finishing, one for taking no hits and one for beating par time.',
      'The flight HUD shows hull, propellant, charge and water, plus a gravitational clock ratio: how much faster time runs far from the black hole than on board.',
      'A Field Guide explains the physics in short lessons, and a NASA Live panel shows NASA’s Astronomy Picture of the Day and the asteroids passing Earth today.',
      'Music and sound effects are generated live with the Web Audio API, so there are no audio files to download. On touch devices an on-screen button handles thrust.',
      'Progress is saved in the browser, and every push to main builds and deploys the game to GitHub Pages with GitHub Actions.',
    ],
    tech: [
      ['TypeScript and React', 'Game state, menus, the HUD, the Field Guide and the NASA panel'],
      ['Three.js and GLSL', 'The 3D scene and the ray-marching black-hole shader'],
      ['Web Audio API', 'Music and sound effects synthesized in real time'],
      ['NASA APIs', 'Astronomy Picture of the Day and the near-Earth object feed'],
      ['Vite and GitHub Actions', 'Build and deploy to GitHub Pages'],
    ],
    gallery: [
      ['gargantua', 'The title screen and the lensed accretion disk', 'Gargantua title screen with the black hole and its glowing, lensed accretion disk'],
      ['gargantua-flight', 'In flight: ship systems, the gravitational clock ratio and navigation', 'Gargantua in flight on level 1 of 15, with ship systems on the left, a gravitational clock ratio of 1.02 and the black hole in the centre'],
    ],
  },
  {
    slug: 'earthpulse', repo: 'earthpulse', name: 'EarthPulse',
    title: 'EarthPulse: serverless quake dashboard',
    description: 'EarthPulse is a free earthquake and severe-weather dashboard that refreshes every 15 minutes with no server, database or API keys. By Rakib Ul Hasan Rabin.',
    kicker: 'Live data dashboard',
    lede: 'A free, ad-free earthquake and severe-weather dashboard that runs with no server, no API keys and no accounts. Fork it, flip two switches, and you have your own live copy in about two minutes.',
    live: 'https://ruhrbin.site/earthpulse/', service: 'new-fast-website',
    facts: [
      ['What it is', 'A world map, charts and tables of earthquakes, plus active US weather alerts'],
      ['Refresh rate', 'Every 15 minutes, by a scheduled GitHub Actions job'],
      ['Running cost', 'Nothing: no server, no database, no API keys, no paid hosting'],
      ['Data sources', 'USGS earthquake feeds and the US National Weather Service alerts API'],
      ['Built with', 'Plain HTML, CSS and JavaScript modules, MapLibre GL and a Python script'],
    ],
    problem: [
      'Most live dashboards need a database, a backend or a paid hosting plan, and often an API key that must be kept secret. That makes them expensive to run and hard for anyone else to copy.',
      'For earthquake data in particular, people also need help reading the numbers: what a magnitude means, why depth matters, and what the tsunami flag does and does not say.',
    ],
    solution: [
      'A GitHub Actions job runs every 15 minutes, fetches the USGS earthquake feeds and NWS alerts with a Python script that uses only the standard library, and commits the result as data/latest.json. A history file, data/history.csv, grows every day.',
      'GitHub Pages serves a static page that draws everything from those files: a world map of the last 24 hours (MapLibre GL with OpenFreeMap tiles), magnitude and 7-day trend charts, and a long-range history chart.',
      'A searchable table of significant quakes (M4.5+ over 30 days) can be sorted, filtered by country or region, downloaded as CSV, or shared, because the filters live in the URL.',
      '“Earthquakes near me” finds recent quakes around you; your location is used only in your browser and never sent anywhere.',
      'A “Reading the numbers” guide explains magnitude, depth and the tsunami flag in plain language, and the page clearly says it is not an official warning system.',
      'Light and dark themes follow the OS. The data warns when it goes stale and refreshes when you return to the tab.',
    ],
    tech: [
      ['GitHub Actions', 'Fetches the feeds every 15 minutes and commits the data'],
      ['Python (standard library only)', 'The fetch script, with no third-party dependencies'],
      ['Plain JavaScript modules', 'Map, charts, table, alerts, stats, regions and “near me”, each in its own small file'],
      ['MapLibre GL and OpenFreeMap', 'The interactive world map'],
      ['GitHub Pages', 'Free static hosting with no build step'],
    ],
    gallery: [
      ['earthpulse', 'The live map and charts', 'EarthPulse dashboard: a dark world map of the last day’s earthquakes above magnitude and daily trend charts'],
      ['earthpulse-guide', 'Reading the numbers: magnitude, depth and the tsunami flag in plain language', 'EarthPulse guide explaining magnitude bands from under 3 to 7 and above, why depth matters and what the tsunami flag means'],
    ],
  },
  {
    slug: 'science', repo: 'Science', name: 'Science',
    title: 'Science: interactive 3D simulations',
    description: 'Science is a free set of interactive 3D simulations for physics, chemistry and math, each with an article and cited sources. By Rakib Ul Hasan Rabin.',
    kicker: 'Interactive 3D simulations',
    lede: 'Rotate a molecule, watch the planets move on their real orbits, grow a crystal and let the digits of π paint a picture. Free and open source, nothing to install, and it runs in any browser.',
    live: 'https://ruhrbin.site/Science/', service: 'interactive-3d-games',
    facts: [
      ['What it is', 'Interactive 3D science simulations, each with an explanatory article'],
      ['Modules', '7 interactive 3D modules and 7 pieces of generative number art'],
      ['Subjects', 'Physics, chemistry and mathematics'],
      ['Accuracy', 'Every module cites its sources (NASA JPL, NIST, IUPAC, textbooks) and labels its simplifications'],
      ['Built with', 'HTML, CSS and plain JavaScript with three.js r128, no build step'],
    ],
    problem: [
      'Science is full of three-dimensional things, orbits, molecules, crystal lattices and surfaces, that textbooks show as flat pictures. Students have to imagine the part that matters most: how the shape looks from every side and how it moves.',
      'Most interactive alternatives need an install, an account or a paid licence, and few of them say where their numbers come from.',
    ],
    solution: [
      'Each module is one web page: a 3D scene you can rotate, zoom and control at the top, and a short illustrated article with cited sources underneath.',
      'Seven modules so far: the Solar System on its real orbits, wave interference, Elementum 3D (the periodic table), molecular shapes, crystal lattices, the Platonic solids and parametric surfaces.',
      'A Number Art gallery turns constants such as π and φ into generative pictures.',
      'Every article ends with a Simplifications section, so readers know exactly where the model differs from reality, and a Sources section.',
      'It works on desktop, tablets and phones, has five colour themes, respects reduced-motion settings, and needs no account, ads or tracking.',
    ],
    tech: [
      ['three.js r128 (WebGL)', 'Every 3D scene'],
      ['HTML, CSS and plain JavaScript', 'One self-contained page per module, with no build step'],
      ['GitHub Pages', 'Hosting at ruhrbin.site/Science/'],
    ],
    gallery: [
      ['science', 'The home page and a golden-angle sunflower drawn from φ', 'Science home page with the title Science above a sunflower of coloured dots drawn from the golden angle'],
      ['science-solar-system', 'Solar System: the planets on their orbits, with time speed and focus controls', 'Science Solar System module showing the Sun, planets and orbits with controls for time speed, labels and true distance scale'],
      ['science-molecules', 'Molecular Shapes: water with its lone pairs, bond length and bond angle', 'Science Molecular Shapes module showing a water molecule with two lone pairs and a panel listing a bent shape, O-H 0.958 angstrom and a 104.5 degree angle'],
    ],
  },
];

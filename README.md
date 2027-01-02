# Rakib Ul Hasan Rabin (RuHRabin) – Portfolio Website

This is the source code of my personal portfolio, **[ruhrbin.site](https://ruhrbin.site)**. I'm a Python developer and AI builder from Bangladesh, and I like understanding how computers work at the lowest level. The site is a dual-boot **Arch Linux / macOS style portfolio** with a real-time **3D space scene** (Three.js), a live **GitHub activity** section, a tiny AI assistant and even a small game on the 404 page.

I built it with [Astro](https://astro.build), so it ships as fast static HTML with a small amount of JavaScript, and it deploys to **GitHub Pages** with GitHub Actions.

Live site: https://ruhrbin.site · GitHub: [@RuHRabin](https://github.com/RuHRabin) · X: [@RuHRabin](https://x.com/RuHRabin)

## What's inside

- **Two desktop skins.** Switch between a Linux (Arch) look and a macOS look. The window buttons really close, minimize and maximize.
- **Works drawn in stars.** A galaxy of 9,000 stars rearranges itself into a picture of each project as you scroll: the lensed disk of a black hole, the Earth with its strongest earthquakes, the Solar System, a peer-to-peer mesh and more. Every picture is computed in `src/art/forms.js` and drawn with one WebGL2 draw call in `src/art/stage.js`. Colours and captions are in `src/data/skies.js`.
- **The Atlas.** At [/atlas](https://ruhrbin.site/atlas) every project is a constellation. You draw it star by star with a mouse, a finger or the keyboard, and its stars turn into a picture of the project. Finish the whole sky and you can save a postcard with your name on it. The figures are in `src/data/atlas.js`, the sky in `src/scripts/atlas.js`.
- **A page for every project.** The problem, the solution, screenshots, the tech stack and common questions, at `/projects/<name>`. The text is in `src/data/cases.js`.
- **The ideas underneath.** Three figures drawn from the equations behind the flagship projects: light paths around a black hole, the golden-angle sunflower (with a slider) and earthquake energy. They are computed at build time in `src/components/Ideas.astro`.
- **3D scroll scene.** You fly from Earth orbit, past the Moon, to a black hole while you scroll. The Earth, Moon and Milky Way are real maps, so you arrive just before sunrise over the Bay of Bengal, with the city lights still on. Starlight bends around the black hole.
- **A star-forged loader.** A galaxy opens, and a comet pulls stars out of its arms to write my name as the site loads. At 100% the name ignites, a shockwave clears the dark, and the star letters fly into place and become the page's real title.
- **A working terminal.** A shell with its own file system: pipes, redirects, globs, variables, Tab completion, history search, `sudo`, `vim`, `nano`, `htop`, `man` and about 140 more. It behaves like bash on the Linux skin and zsh on the macOS skin. There is a small mystery to solve, starting in `mission.txt`.
- **One command you should never run.** `sudo rm -rf /` brings the page down in an earthquake, with real physics, a kernel panic and a reboot. Nothing is actually deleted.
- **Live GitHub section.** Real repositories, activity and a contribution heatmap drawn in ASCII.
- **SIG, a visitor assistant.** It answers from live GitHub data and can open projects and pages.
- **Generative music and sound effects.** Made with WebAudio, no audio files needed. Phones get their own sounds, a longer audio buffer and a limiter (`mix.js`), so nothing crackles or clips on a small speaker.
- **Command palette.** Press `Ctrl/⌘ + K` or `/`.
- **/work page, synced from GitHub.** Every public repo you own shows up automatically (built daily, then refreshed live in the browser). Hover a card for a terminal peek and 3D tilt, click it to open the README in a window that zooms out of the card. Search, language filters and sorting included.
- **Cinematic page transitions.** Moving between pages uses native view transitions: a slide on the Linux skin, a soft zoom with blur on macOS. The loader only plays when someone arrives from outside, and on phones only the first time.
- **A race on the 404 page.** *The Long Way Home* is a 3D race in eight stages, from Neptune to the Earth, against Voyager, Cassini and Juno. Falling past a planet makes you faster and climbing away slows you down, as in real life. Questions appear on the road, and you answer by steering through a gate: the right one gives you a turbo. Answers you miss come back in later races. Every race opens with a short film, ends in slow motion, and is replayed behind the results by television cameras (`film.js`). `npm run check:game` drives every stage to make sure it can be finished, won and lost.

## Tech stack

Astro 7, JavaScript, Three.js, WebGL2, matter-js, Lenis (smooth scrolling), WebAudio, Cloudflare Workers (optional), GitHub Actions and GitHub Pages. Fonts (STIX Two Text for headings and equations, Geist and JetBrains Mono) are self-hosted through `@fontsource`.

## Run it locally

```bash
npm install
npm run dev        # http://localhost:4321
npm run build      # fetches my GitHub activity, then builds ./dist
npm run preview    # serves the production build
```

## SEO and discoverability

I tried to make the site easy for both search engines and AI answer engines to understand:

- Clean semantic HTML with one `h1`, a canonical URL, a meta description and Open Graph / Twitter cards.
- **JSON-LD** structured data (`Person`, `WebSite`, `ProfilePage`, and for each project `SoftwareApplication`, `BreadcrumbList` and `FAQPage`) built from `src/data/`.
- Auto-generated `sitemap-index.xml` (through `@astrojs/sitemap`) and a `robots.txt` that allows search and AI crawlers.
- **`/llms.txt`, `/llms-full.txt` and `/profile.json`** generated at build time, so AI assistants can read a plain summary of who I am and what I've built.
- Web app manifest, favicons and a 1200×630 social preview image.
- Fast by default: static HTML, self-hosted fonts with preload, and the heavy 3D code loads as a separate chunk.

**To add a project:** add it to `projects` in `src/data/site.js`, write its page in `src/data/cases.js`, give it a star picture in `src/data/skies.js` and a figure in `src/data/atlas.js`, and put screenshots in `public/projects/`. The page, sitemap, Atlas, `llms.txt` and SIG pick it up from there.

To change the site's text, title or description, edit `src/data/site.js`. It also feeds the FAQ, the JSON-LD, `llms.txt` and the assistant.

## Deploy to GitHub Pages

1. Put this project in the repo that serves your site (mine is `RuHRabin/ruhrabin.github.io`), on the `main` branch.
2. Go to Settings → Pages and set **Source: GitHub Actions**. `public/CNAME` already contains `ruhrbin.site`.
3. Push to `main`. `.github/workflows/deploy.yml` builds and deploys the site. It also rebuilds every day so the GitHub heatmap stays current.

If you host at `https://<user>.github.io/<repo>/` instead of a custom domain, build with `BASE=/<repo>/ SITE=https://<user>.github.io`.

## Security

Two layers. The first works on GitHub Pages alone, the second needs Cloudflare.

**In the page.** `scripts/csp.mjs` runs at the end of every build and writes a Content-Security-Policy into each page. Scripts run only from this site or when their SHA-256 hash is in the policy, so an injected script does nothing. The hashes come from the built HTML, so they never need updating by hand. READMEs from GitHub are rebuilt from a short list of allowed tags (`src/scripts/clean.js`), and data from other servers is reduced to plain numbers and dates before it reaches the page (`src/scripts/live.js`).

**In the response.** GitHub Pages can't send its own headers. `worker/security-headers.js` is a small Cloudflare Worker in front of the site that adds HSTS, CSP (read from the page, plus `frame-ancestors`), X-Frame-Options, X-Content-Type-Options, Referrer-Policy and Permissions-Policy, and sends http to https. Other repos published under the domain, like `/WebVid/`, get a lighter policy that can't break them.

To turn it on, once:

1. The domain already uses Cloudflare's nameservers. In **DNS**, switch the records for `ruhrbin.site` (four A records) and `www` from "DNS only" to **Proxied** (orange cloud). Leave `neon` and the mail records as they are. Do step 2 first if the SSL mode is "Flexible".
2. In **SSL/TLS**, set the mode to **Full (strict)**. "Flexible" causes a redirect loop. GitHub renews its own certificate through the proxy; if a renewal ever fails and visitors see error 526, set the mode to **Full** until GitHub has a new one (Settings → Pages).
3. Create an API token from the **Edit Cloudflare Workers** template, limited to this zone. Save it as the repository secret `CLOUDFLARE_API_TOKEN`, and the account ID as `CLOUDFLARE_ACCOUNT_ID` (Settings → Secrets and variables → Actions).
4. Run **Deploy security headers** in the Actions tab. It publishes the Worker and then checks the live site. `npm run check:headers` does the same check.

Keep **Rocket Loader** off, because it rewrites the scripts and their hashes stop matching. The free plan covers 100,000 requests a day; set the Worker's route to **Fail open**, so that past the limit the site still loads, just without the extra headers.

If a new feature talks to another server or loads a picture from one, add that address to `scripts/csp.mjs`, or the browser will block it.

## The 3D scene and loader

- `src/scripts/scene3d.js` is the Three.js scene: the Earth, the Moon and the Milky Way from real maps, 9,000 stars, a cratered asteroid and a black hole that bends the starlight behind it. `maps.js` downloads the maps (`public/sky`, about 340 kB) next to the engine. Your scroll position flies the camera. It's a separate chunk (about 146 kB gzipped) that downloads while the loader runs.
- `src/scripts/bootfx.js` is the loader: about 20,000 stars drawn with WebGL2 in a Web Worker on an OffscreenCanvas, so it stays smooth while the main thread is busy. It reads the position and shape of the page's own title, so the stars land exactly on the real letters in any window size. `boot.js` handles progress, sound, skipping (`Esc` / `Enter`) and the hand-over.
- `src/scripts/hole.js` is a ray-traced black hole. It plays only for people who solve the mission in the terminal.
- While the scene is dimmed behind the works it draws at 30 frames a second.
- Visitors with reduced motion, Save-Data or no WebGL2 automatically get a lighter 2D space background. It draws the same Earth, Moon and Milky Way as still pictures, in a worker (`space-core.js`, started by `space.js`), so it never blocks the page. The project pages use it too. The same happens if a shader fails to compile.
- Smooth scrolling comes from Lenis (`smooth.js`). Add `?nojump` to the URL to skip the intro jump while developing.
- The asteroid (`makeRock`) is generated once at load. If frames run slow, the pixel ratio and bloom drop automatically.

## The terminal

- `src/terminal/vfs.js` builds the machine: folders, owners and permissions, one tree for Linux and one for macOS.
- `src/terminal/shell.js` is the shell: quoting, `$VAR`, `$(...)`, globs, pipes, redirects, `&&`, `||` and history expansion. `commands.js` has the programs and `screens.js` the full-window ones.
- To add a command, add an entry to `COMMANDS`. It gets a file in `/usr/bin`, a manual page and Tab completion by itself.
- Nothing typed is ever run as code or sent anywhere. `sudo` accepts any password and throws it away. Everything lives in the tab and is gone on reload.
- `src/crash/` holds the earthquake (`quake.js`, with matter-js) and the panic and reboot screens (`panic.js`). They load only when needed. With reduced motion the shaking is skipped, and `Esc` always skips it.

## Live GitHub section

- At build time, `scripts/fetch-github.mjs` saves my real contribution calendar, repositories and counts to `src/data/github.json`.
- In the browser, `src/scripts/live.js` refreshes profile, repositories and latest activity from the public GitHub API (cached for 10 minutes). The contribution calendar comes from my own worker (`PUBLIC_GH_ENDPOINT`, see `worker/github-worker.js`) or a public community API. If anything fails, the page keeps the build snapshot and the badge says SNAPSHOT instead of LIVE.

## The /work page

- `src/pages/work.astro` renders every project at build time (good for search engines), and `src/scripts/work.js` refreshes it from the GitHub API in the browser.
- Add your own wording, tags and live-demo links for any repo in `projects` in `src/data/site.js`. Mark the best ones `featured: true`. Repos without an entry still appear, using their GitHub description, topics and homepage, so filling in the **About** box and **Website** field on GitHub is enough for new projects.
- Hide a repo from the page by adding its name to `hide` in the same file. Forks and archived repos are skipped automatically.
- `src/data/work.js` holds the card template that the build and the browser share.

## SIG, the assistant

SIG answers from what is true right now. `src/scripts/sig-brain.js` reads the projects in `src/data/site.js` and live GitHub data (repositories, last updates, stars, contributions, recent activity), so nothing in it needs updating by hand. It understands follow-up questions and small typos, and it can do things: open a project, scroll to a section, switch the style or the sound. If GitHub can't be reached it says that it is using the last snapshot. If it doesn't know, it says so.

An AI model is optional. Set the repository variable `PUBLIC_SIG_ENDPOINT` (Settings → Secrets and variables → Actions → Variables) to an endpoint that accepts `POST {"messages": [{"role", "content"}]}` and returns JSON (`reply`) or a server-sent event stream. It is asked only when SIG has no answer of its own, always gets the current facts first, and its answers are labelled.

## Music and sound

Turning sound on starts a generative score (`src/scripts/music.js`) that follows your scroll: a slow A-minor opening above the Earth, a brighter D-lydian mood near the Moon, and a darker D-minor mood with a low pulse near the black hole. The arpeggio gets busier when you scroll faster. Use `music on|off` and `volume 0-100` in the terminal or the command palette.

Phones have their own sound set (`src/scripts/sfx-phone.js`): short glass and wood notes between 400 Hz and 2.5 kHz, where small speakers work, with every tap playing the next note of a melody, plus light vibration on Android. The music moves its bass up two octaves and uses fewer voices.

To use a fixed track instead, put an MP3 in `public/audio/` and list it under `"music"` in `manifest.json`. You can also swap the synthesized sound effects for real recordings. See `public/audio/README.md`.

## Editing the site

- Text and links: `src/data/site.js`
- Sections: `src/components/*.astro`
- Behavior: `src/scripts/*.js`
- Colors and sizes: the top of `src/styles/global.css`
- 404 page: `src/pages/404.astro`, the race: `src/game/` (`worlds.js` has the stages, questions and science, `race.js` the rules, `view.js` the 3D picture, `film.js` the camera work, `game.js` the screens and controls)

## Checking performance

Run Lighthouse against the production build, not `npm run dev`. The dev server sends every module unminified (about 3 MB, 1.7 MB of it Three.js) and without compression, which gives a misleading slow result.

```bash
npm run build
npm run preview   # then run Lighthouse on http://localhost:4321
```

On a machine without a GPU (CI or headless Chrome) the WebGL scene is drawn on the CPU, so Total Blocking Time looks much worse than it is for real visitors. Judge it on a real device.

## License

See the [LICENSE](LICENSE) file.

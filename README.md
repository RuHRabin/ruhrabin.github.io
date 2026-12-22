# Rakib Ul Hasan Rabin (RuHRabin): portfolio

The source of **[ruhrbin.site](https://ruhrbin.site)**. The site is one piece of cloth: a few thousand running stitches sew an alpana, the floor art of Bengal, behind my name, and as you scroll they are unpicked and sewn into a different artwork for every project. The stitch is borrowed from kantha, the quilted embroidery of Bengal.

GitHub: [@RuHRabin](https://github.com/RuHRabin) · X: [@RuHRabin](https://x.com/RuHRabin)

## The artworks

Every artwork is computed. There are no images or art libraries behind them.

| Work | What is drawn |
| --- | --- |
| Gargantua | Rings of an accretion disk, placed where their bent light reaches a distant observer (null geodesics around a Schwarzschild black hole, after Luminet 1979) |
| EarthPulse | A seismograph drum with one earthquake dying away |
| Science | Vogel's sunflower: each seed turned 137.508° from the last |
| Schemify | Loose threads that leave sorted into columns |
| Bangla Sentiment | The word ভাষা (language), filled with rows of stitches |
| Sol-Mesh | A Gabriel graph of peers, with traffic running both ways on every link |
| Lantern Keeper | A moon, its reflection and fireflies |
| Anime Assault | Manga focus lines over a city |
| WebVid | A sunset over hills, framed as film |
| A year in cross-stitch | My real GitHub contribution calendar, one cross per active day |

## How it works

- `src/art/forms.js` describes each artwork as a set of curves and sews them into stitches. The same curves are written out as `/art/*.svg` at build time for the covers on `/work`.
- `src/art/stage.js` draws the stitches with one WebGL2 canvas and one draw call. It shows the artwork of the section on screen and moves every stitch to its place in the next one when that section arrives. The canvas lies above the section backgrounds and below the text.
- `src/data/rooms.js` holds the look of each work: cloth, ink, three thread colours, artwork and caption.
- With reduced motion the artworks are still and change without animation. Without WebGL2 they are shown as SVG.
- Everything except the 404 game is plain JavaScript and CSS. The 404 game is the only page that loads Three.js.

## Run it locally

```bash
npm install
npm run dev        # http://localhost:4321
npm run build      # fetches my GitHub activity, then builds ./dist
npm run preview    # serves the production build
```

## Editing

- Text, links and projects: `src/data/site.js`
- Case studies: `src/data/cases.js`
- Colours, captions and which artwork a project uses: `src/data/rooms.js`
- Layout and type: `src/styles/global.css`, and `src/styles/inner.css` for `/work` and the case studies

**Adding a project.** Every public repository appears on `/work` by itself, with its GitHub description, topics and homepage, and a small alpana as its cover. To give one a section on the home page, add it to `projects` in `site.js` and give it a room in `rooms.js`. To hide one, add its name to `hide`.

## GitHub data

`scripts/fetch-github.mjs` saves my contribution calendar and repositories to `src/data/github.json` at build time, and `src/scripts/live.js` refreshes them in the browser. If GitHub can't be reached, the snapshot stays. The calendar can come from my own worker (`PUBLIC_GH_ENDPOINT`, see `worker/github-worker.js`) or a public community API.

## Search engines and AI assistants

Each page has a canonical URL, Open Graph image and JSON-LD built from `src/data`. `/llms.txt`, `/llms-full.txt` and `/profile.json` are generated at build time, along with the sitemap.

## Deploy

Pushing to `main` runs `.github/workflows/deploy.yml`, which builds the site and publishes it to GitHub Pages. It also rebuilds every day so the calendar stays current.

## License

The code is under the license in [LICENSE](LICENSE). The typeface is [Anek Latin](https://github.com/EkType/Anek) by Ek Type, under the SIL Open Font License (`src/fonts/OFL.txt`).

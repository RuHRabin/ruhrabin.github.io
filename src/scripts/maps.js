// downloads and decodes the maps of the 3D scene (public/sky) while the engine itself is still on its way. decoding happens off the main thread.
const BASE = import.meta.env.BASE_URL || '/', NAMES = ['milky-way', 'earth-day', 'earth-night', 'earth-clouds', 'moon'];
const viaImg = (url) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok({ img: i, flipped: false }); i.onerror = no; i.src = url; });
async function one(name) {
  const url = `${BASE}sky/${name}.webp`;
  try { const r = await fetch(url); if (!r.ok) throw new Error(r.status); return { img: await createImageBitmap(await r.blob(), { imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none' }), flipped: true }; }
  catch { return viaImg(url); } // browsers without those options
}
export const loadMaps = async () => Object.fromEntries(await Promise.all(NAMES.map(async (n) => [n, await one(n)])));

import { paintSky } from './sky.js';
const c = paintSky(2048, 1024, (w, h) => new OffscreenCanvas(w, h));
createImageBitmap(c, { imageOrientation: 'flipY' }).then((b) => postMessage(b, [b]));

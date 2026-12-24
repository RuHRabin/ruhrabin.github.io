// paints a world's surface away from the page, so the race never stutters while a planet is being made
import { unroll } from './art.js';
onmessage = ({ data: [kind, w] }) => { const d = unroll(kind, w); postMessage([kind, w, d], [d.buffer]); };

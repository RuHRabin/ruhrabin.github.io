// paints the space background away from the page, so building the sky never blocks a tap or a scroll
import { space } from './space-core.js';
const SC = { y: 0, p: 0, vel: 0 }, state = { warp: 0 }; let s = null;
onmessage = ({ data: m }) => {
  if (m.cv) { Object.assign(SC, m.SC); s = space(m.cv, { ...m.env, SC, state, canvas: (w, h) => new OffscreenCanvas(w, h), meteor: () => postMessage('meteor') }); postMessage('ready'); return; }
  if (!s) return;
  if (m.size) s.size(...m.size); if (m.at) s.point(...m.at); if ('hidden' in m) s.hide(m.hidden);
  if (m.sc) { [SC.y, SC.p, SC.vel] = m.sc; s.wake(); } if (m.warp) { state.warp = m.warp; s.wake(); }
};

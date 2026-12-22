// /art/<form>.svg: the artworks as still images, used as covers on /work
import type { APIRoute } from 'astro';
import { svgArt } from '../../art/forms.js';
import { ROOMS, SEEDS, seedRoom } from '../../data/rooms.js';

export function getStaticPaths() {
  const own = Object.values(ROOMS).map((r: any) => ({ params: { name: r.form }, props: { r, opts: {} } }));
  const seeds = Array.from({ length: SEEDS }, (_, i) => ({ params: { name: `seed-${i}` }, props: { r: { ...seedRoom(i), form: 'alpana' }, opts: { seed: i + 1 } } }));
  return [...own, ...seeds];
}
export const GET: APIRoute = ({ props }) => {
  const { r, opts } = props as any;
  const svg = svgArt(r.form, r.threads, { opts, stitch: 8, width: 2.6 }).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ');
  return new Response(svg, { headers: { 'Content-Type': 'image/svg+xml' } });
};

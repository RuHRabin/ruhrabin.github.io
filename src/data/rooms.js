// how each work looks: the cloth (ground), the text on it (ink), three thread colours, the artwork (src/art/forms.js)
// and one line saying what the artwork is. keep the notes true to what the code draws.
export const HOME = { ground: '#A3121F', ink: '#FFF6EC', threads: ['#FFF6EC', '#FFC45E', '#FFFFFF'], form: 'alpana' };
export const YEAR = { ground: '#1C1E27', ink: '#F0EEF5', threads: ['#FFC45E', '#F0795A', '#5D6275'], form: 'calendar' };
export const COTTON = { ground: '#F2F3F0', ink: '#22191B', threads: ['#A3121F', '#E0A100', '#23327A'], form: 'thread' };
export const HEM = { ...HOME, form: 'border' };

export const ROOMS = {
  Gargantua: { ground: '#130F16', ink: '#FFF3DC', threads: ['#FFF1D0', '#FFB02E', '#D4531A'], form: 'gargantua',
    note: 'Each thread is one ring of the accretion disk, sewn where its bent light would reach your eye. Inner rings run faster, as they would in orbit.' },
  earthpulse: { ground: '#0C3F37', ink: '#EAF6EF', threads: ['#FF8A66', '#FFE2B8', '#9FD8C4'], form: 'earthpulse',
    note: 'A seismograph drum: every row is a stretch of quiet time, until one earthquake arrives and dies away.' },
  Science: { ground: '#F2F3F0', ink: '#1C2030', threads: ['#C4161F', '#23327A', '#D99A00'], form: 'science',
    note: 'A sunflower with one rule: each seed is turned 137.508° from the last, so no two ever line up.' },
  Schemify: { ground: '#1F2C6D', ink: '#F1F4FF', threads: ['#FFFFFF', '#8FB4FF', '#FFB9A3'], form: 'schemify',
    note: 'Loose threads come in from the left and leave sorted into columns.' },
  'Bangla-Sentiment': { ground: '#E2A21B', ink: '#3A0610', threads: ['#4A0812', '#8E1420', '#4A0812'], form: 'bangla',
    note: 'The word is bhasha, Bangla for “language”, filled with rows of running stitch.' },
  'Sol-Mesh': { ground: '#4B1638', ink: '#FFF0F5', threads: ['#FFFFFF', '#FF9DB5', '#FFC98A'], form: 'solmesh',
    note: 'Peers tied to their nearest neighbours. Every link carries traffic both ways and nothing sits in the middle.' },
  'Pixel-Perfect-Web': { ground: '#0B2530', ink: '#F3F1DF', threads: ['#FFE9A8', '#FFC23D', '#5FA3AE'], form: 'lantern',
    note: 'The moon over the shallows, its reflection, and the fireflies you are there to catch.' },
  'Anime-Assault-Game': { ground: '#C2174E', ink: '#FFFFFF', threads: ['#FFFFFF', '#FFD84A', '#3A0520'], form: 'anime',
    note: 'Manga focus lines bursting over a city at night.' },
  WebVid: { ground: '#D9D6E8', ink: '#22163D', threads: ['#D8481F', '#7A4FA3', '#2B1B4D'], form: 'webvid',
    note: 'One frame of SIGNAL: the sun going down behind the hills.' },
  'ruhrabin.github.io': { ...HOME, note: 'An alpana, the floor art of Bengal.' },
};
// repositories without their own room get a small alpana whose petals depend on the name
const CLOTH = [HOME, ROOMS.earthpulse, ROOMS.Schemify, ROOMS['Sol-Mesh'], ROOMS['Pixel-Perfect-Web'], ROOMS.WebVid];
export const SEEDS = CLOTH.length;
export function roomOf(repo) {
  const key = Object.keys(ROOMS).find((k) => k.toLowerCase() === repo.toLowerCase()); if (key) return { ...ROOMS[key], art: `/art/${ROOMS[key].form}.svg` };
  let h = 7; for (const c of repo) h = (h * 31 + c.charCodeAt(0)) >>> 0; const i = h % SEEDS;
  return { ...CLOTH[i], form: 'alpana', note: '', art: `/art/seed-${i}.svg` };
}
export const seedRoom = (i) => CLOTH[i];
export const vars = (r) => `--ground:${r.ground};--ink:${r.ink};--t1:${r.threads[0]};--t2:${r.threads[1]};--t3:${r.threads[2]}`;

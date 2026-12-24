// the picture the stars make for each project (src/art/forms.js), their three colours, and one line saying what it is.
// keep the notes true to what the code draws.
export const START = { form: 'galaxy', colors: ['#7FB8FF', '#C9B3FF', '#FFE3B8'] };
export const SKIES = {
  Gargantua: { form: 'gargantua', colors: ['#FFF3D6', '#FFB347', '#E0571E'],
    note: 'Rings of an accretion disk, drawn where their bent light would reach your eye. The side turning towards you is brighter, and inner rings run faster.' },
  earthpulse: { form: 'globe', colors: ['#7FE3C4', '#5AA9E6', '#FF8A5C'],
    note: 'The pulses mark the five strongest earthquakes ever recorded: Valdivia 1960, Alaska 1964, Sumatra 2004, Tōhoku 2011 and Kamchatka 1952.' },
  'neon-protocol': { form: 'racks', colors: ['#7DF9FF', '#4D8DFF', '#FF6B8B'],
    note: 'The long aisle of the data center from act two. Its lights blink, and a prompt is waiting at the far end.' },
  stillwater: { form: 'lake', colors: ['#BFE9DF', '#8FB4FF', '#D7A6FF'],
    note: 'A mountain range, the same mountains upside down in still water, and northern lights above them.' },
  'bits-to-sound': { form: 'bits', colors: ['#FFF1E0', '#FF9A3D', '#FF4D6D'],
    note: 'Bits switch on and off, line up as samples, and leave as a wave.' },
  Science: { form: 'solar', colors: ['#6CC0FF', '#FFD9A0', '#FF9A62'],
    note: 'The eight planets at their true relative speeds. Distances are compressed so that Neptune fits on the page.' },
  Schemify: { form: 'streams', colors: ['#D5E4FF', '#6CA8FF', '#FFB9A3'],
    note: 'Loose records drift in from the left and leave sorted into columns.' },
  'Bangla-Sentiment': { form: 'bhasha', colors: ['#FFE7B0', '#FFA9C6', '#A9A2FF'],
    note: 'A constellation in the shape of bhasha, the Bangla word for “language”.' },
  'Sol-Mesh': { form: 'mesh', colors: ['#EAF2FF', '#C7A2FF', '#6CE0FF'],
    note: 'Peers linked to their nearest neighbours. Traffic runs both ways on every link and nothing sits in the middle.' },
  'Pixel-Perfect-Web': { form: 'moon', colors: ['#FFF0C2', '#FFC23D', '#4FA7C4'],
    note: 'The moon over the shallows, its reflection, and the fireflies you are there to catch.' },
  'Anime-Assault-Game': { form: 'city', colors: ['#7DF3FF', '#FF7AC8', '#8F7BFF'],
    note: 'Hyperspace opening over a city at night.' },
  WebVid: { form: 'dusk', colors: ['#FFD08A', '#FF8E72', '#8C7BE8'],
    note: 'The sunset from SIGNAL, over a sea of hills.' },
};
export const skyOf = (repo) => SKIES[repo] || { ...START, note: '' };

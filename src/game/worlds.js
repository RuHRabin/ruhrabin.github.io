// the eight races of The Long Way Home: from Neptune to the Earth. everything said here is real science; keep it true.
// road: [length, turn in degrees (+ is right), climb in degrees, roll in degrees]. the one marked 'arc' bends around the world itself.
// g: how hard the world pulls along the road. q: [question, right answer, wrong answer, why].
export const RIVALS = [
  { name: 'Voyager', c: '#ffb347', about: 'Named after the only spacecraft to visit Uranus and Neptune' },
  { name: 'Cassini', c: '#ff6f91', about: 'Named after the probe that circled Saturn for 13 years' },
  { name: 'Juno', c: '#a78bfa', about: 'Named after the probe that flies over Jupiter’s poles' },
];
export const ME = { name: 'Pip', c: '#6cc0ff' };
export const WORLDS = [
  { id: 'neptune', name: 'Neptune', body: 'neptune', hue: '#5b8cff', hot: '#8fd0ff', g: 34, skill: 1.02, twist: 'Strong side winds', wind: 46,
    road: [[420, 0, 0, 0], [420, 40, 4, 0], [380, -46, -6, 0], [1500, 190, 0, 0, 'arc'], [420, -52, 5, 0], [420, 44, -3, 0], [620, 0, 0, 0]],
    facts: ['The farthest planet. Sunlight needs about four hours to get here.', 'It has the fastest winds of any planet we know well: over 2,000 km/h. You will feel them.'],
    q: [['Sunlight reaches Neptune in about…', '4 hours', '8 minutes', 'Eight minutes is how long light takes to reach the Earth. Neptune is 30 times farther out.'], ['The fastest winds in the Solar System blow on…', 'Neptune', 'Jupiter', 'Neptune’s winds pass 2,000 km/h, faster than Jupiter’s.'], ['Falling towards a planet, you…', 'speed up', 'slow down', 'Gravity pulls you in and you gain speed. Climbing away, you give it back.']] },
  { id: 'uranus', name: 'Uranus', body: 'uranus', hue: '#5fd9d2', hot: '#c8fff4', g: 30, skill: 1.03, twist: 'The road rolls onto its side',
    road: [[360, 0, 0, 0], [520, -60, 6, 98], [420, 52, -4, 0], [1500, -200, 0, 0, 'arc'], [520, 48, 6, -98], [380, -40, -6, 0], [620, 0, 0, 0]],
    facts: ['This planet lies on its side, tilted by about 98 degrees. So does this race.', 'It holds the record for the coldest air of any planet: minus 224 °C.'],
    q: [['Uranus spins…', 'on its side', 'upright', 'Its axis is tilted by about 98 degrees, so it seems to roll around the Sun.'], ['The coldest planet air ever measured was on…', 'Uranus', 'Neptune', 'Minus 224 °C, although Neptune is farther from the Sun.'], ['One season on Uranus lasts about…', '21 years', '3 months', 'It needs 84 years to go around the Sun, so each season takes 21.']] },
  { id: 'saturn', name: 'Saturn', body: 'saturn', hue: '#ffc777', hot: '#ffe9c4', g: 38, skill: 1.035, twist: 'Ice from the rings on the road', rocks: 15, ice: true,
    road: [[420, 0, 0, 0], [400, 50, 0, 0], [380, -40, 0, 0], [1700, 215, 0, 0, 'arc'], [380, -60, 4, 0], [380, 46, -4, 0], [620, 0, 0, 0]],
    facts: ['The rings are mostly water ice, from dust grains to blocks as big as houses.', 'Saturn is so light for its size that it would float in water.'],
    q: [['Saturn’s rings are mostly…', 'ice', 'gas', 'Water ice, with a little rock. Some pieces are as big as houses.'], ['Which would float in water?', 'Saturn', 'the Earth', 'Saturn is mostly hydrogen and helium, so it is less dense than water.'], ['The lakes on Saturn’s moon Titan are…', 'liquid methane', 'warm water', 'Titan is about minus 179 °C. Water is hard as rock there, and methane rains.']] },
  { id: 'jupiter', name: 'Jupiter', body: 'jupiter', hue: '#ff9a5c', hot: '#ffe0b8', g: 66, skill: 1.05, twist: 'The strongest pull of all planets', rocks: 5,
    road: [[380, 0, 0, 0], [380, -44, -5, 0], [420, 54, 5, 0], [1800, -215, 0, 0, 'arc'], [420, 56, 6, 0], [420, -50, -6, 0], [640, 0, 0, 0]],
    facts: ['Jupiter weighs more than twice as much as all other planets together. It will throw you forward.', 'The Great Red Spot is a storm that is wider than the Earth.'],
    q: [['The Great Red Spot is a…', 'storm', 'volcano', 'It has been raging for at least 190 years and is wider than the Earth.'], ['A day on Jupiter lasts about…', '10 hours', '10 days', 'The biggest planet also spins the fastest.'], ['Swinging past Jupiter, Voyager 2…', 'gained speed', 'lost speed', 'It was pulled along by the moving planet. Without that it could not have reached Neptune in 12 years.']] },
  { id: 'belt', name: 'The asteroid belt', short: 'Asteroids', body: 'ceres', hue: '#b8a68c', hot: '#ffe2b0', g: 6, skill: 1.02, twist: 'Rocks everywhere', rocks: 34,
    road: [[380, 0, 0, 0], [440, 60, 8, 0], [440, -66, -8, 0], [900, 110, 0, 0, 'arc'], [420, -70, 8, 0], [420, 64, -10, 0], [440, -50, 4, 0], [620, 0, 0, 0]],
    facts: ['We squeezed the belt together for the race. Real asteroids are about a million kilometres apart.', 'The biggest one is Ceres, a dwarf planet you will pass on the way.'],
    q: [['Real asteroids are mostly…', 'far apart', 'crowded', 'About a million kilometres apart on average. Every probe sent across has made it through.'], ['The largest body in the belt is…', 'Ceres', 'the Moon', 'Ceres is about 940 km wide. The Moon is not in the belt, and is far bigger.'], ['Engines off in empty space, you…', 'keep going', 'slowly stop', 'There is no air to slow you down. Things keep moving until something pushes them.']] },
  { id: 'mars', name: 'Mars', body: 'mars', hue: '#ff7a4d', hot: '#ffc39a', g: 26, skill: 1.055, twist: 'A dust storm hides the road', fog: '#8a4526', rocks: 10,
    road: [[360, 0, 0, 0], [420, -58, 5, 0], [420, 70, -7, 0], [1400, -190, 0, 0, 'arc'], [420, 66, 7, 0], [420, -56, -5, 0], [620, 0, 0, 0]],
    facts: ['Mars is red because its dust is full of rusty iron.', 'Its storms can cover the whole planet. This is your view inside one.'],
    q: [['Mars is red because of…', 'rust', 'heat', 'Iron in the dust has rusted. Mars is cold: about minus 60 °C on average.'], ['The tallest volcano we know is on…', 'Mars', 'the Earth', 'Olympus Mons is about 22 km high, more than twice the height of Everest.'], ['A radio message from Mars takes…', '3 to 22 minutes', 'no time at all', 'Radio travels at the speed of light, and the distance to Mars keeps changing.']] },
  { id: 'hole', name: 'Somewhere else', short: 'Elsewhere', body: 'hole', hue: '#ffb347', hot: '#fff3d6', g: 78, skill: 1.045, twist: 'A black hole pulls you inwards', pull: 34,
    road: [[420, 0, 0, 0], [420, 46, 6, 40], [420, -50, -6, -40], [1900, 260, 0, 0, 'arc'], [420, -58, 6, 0], [420, 48, -6, 0], [660, 0, 0, 0]],
    facts: ['That wormhole was not on the map. There is no black hole in our Solar System; this one is borrowed from Gargantua.', 'Gravity slows time. Watch your clock fall behind the one far away.'],
    q: [['Close to a black hole, your clock runs…', 'slower', 'faster', 'Strong gravity slows time. GPS satellites have to correct for a tiny version of this.'], ['What can escape from inside a black hole?', 'nothing', 'only light', 'Inside the horizon every path leads inwards, even for light.'], ['Squeezed into a black hole, the Sun would be about…', '6 km wide', '6,000 km wide', 'Any mass becomes a black hole if it is packed tightly enough. For the Sun that is about 6 km.']] },
  { id: 'earth', name: 'The Moon and home', short: 'Home', body: 'moon', hue: '#6cc0ff', hot: '#d8f0ff', g: 18, skill: 1.075, twist: 'Everything you have learned', rocks: 12, wind: 0, home: true,
    road: [[380, 0, 0, 0], [420, 62, 6, 0], [420, -70, -6, 0], [1300, 180, 0, 0, 'arc'], [420, -60, 5, 0], [420, 66, -5, 0], [420, -46, 0, 0], [760, 0, 0, 0]],
    facts: ['On the Moon you would weigh one sixth of what you weigh at home.', 'It is slowly leaving us, by 3.8 cm a year. That is how fast your fingernails grow.'],
    q: [['The Moon’s gravity is…', 'one sixth of ours', 'half of ours', 'You could jump about six times as high.'], ['Each year the Moon moves away by…', '3.8 cm', '3.8 km', 'We know this from lasers bounced off mirrors that astronauts left there.'], ['The first person on the Moon was…', 'Neil Armstrong', 'Yuri Gagarin', 'Armstrong, on 20 July 1969. Gagarin was the first person in space, in 1961.']] },
];

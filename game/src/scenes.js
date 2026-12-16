// scenes.js: the fourteen painted places of the Night Bazaar of Almosts.
// Each scene names its palette, backdrop style and the object kinds that live there.
export const SCENE_WIDTH = 600;
export const SCENE_HEIGHT = 450;
export const DIFFERENCES_PER_SCENE = 15;

export const SCENES = [
  { id: 'night-market', name: 'Lantern Night Market', place: 'Stop 1 · the market that never quite closes', backdrop: 'market',
    sky: ['#1b1040', '#4a1d5e', '#8a2b4f'], ground: '#2a1638', far: '#241040', accent: '#ffb347',
    kinds: ['lantern', 'stall', 'sign', 'jar', 'cat', 'lamp', 'flower', 'cup', 'hat', 'star'], blurb: 'Paper lanterns, spice jars and one cat who is not where you left him.' },
  { id: 'harbour', name: 'Moonlit Harbour', place: 'Stop 2 · boats bobbing in silver water', backdrop: 'harbour',
    sky: ['#0a1e3f', '#14406e', '#2b6a8a'], ground: '#0d2f4a', far: '#0a2742', accent: '#ffd97a',
    kinds: ['boat', 'lamp', 'star', 'bird', 'window', 'sign', 'jar', 'cat', 'moon', 'flower'], blurb: 'Sails, gulls and harbour lamps reflected twice, almost.' },
  { id: 'clocktower', name: 'Clocktower Square', place: 'Stop 3 · every clock disagrees politely', backdrop: 'square',
    sky: ['#2b1a4d', '#5e2b6e', '#b0526b'], ground: '#33204a', far: '#2a1850', accent: '#ffcf6e',
    kinds: ['clock', 'window', 'lamp', 'sign', 'bird', 'tree', 'cat', 'flower', 'hat', 'star'], blurb: 'Twelve clocks, none of them telling quite the same story.' },
  { id: 'bakery', name: 'Bakery Row at Dawn', place: 'Stop 4 · warm windows, warmer bread', backdrop: 'street',
    sky: ['#3d2050', '#8a4460', '#e08a5a'], ground: '#3a2440', far: '#331d42', accent: '#ffdf9e',
    kinds: ['window', 'sign', 'cup', 'jar', 'flower', 'cat', 'lamp', 'hat', 'lantern', 'bird'], blurb: 'Croissants in the window and steam that changes its mind.' },
  { id: 'greenhouse', name: 'The Glass Greenhouse', place: 'Stop 5 · leaves against the stars', backdrop: 'greenhouse',
    sky: ['#0c2b2e', '#14524a', '#2b7a5e'], ground: '#123a30', far: '#0e332e', accent: '#b8f0a0',
    kinds: ['tree', 'flower', 'jar', 'lantern', 'bird', 'cat', 'window', 'star', 'cup', 'lamp'], blurb: 'Ferns, orchids and fireflies that blink in the wrong order.' },
  { id: 'platform', name: 'Last Train Platform', place: 'Stop 6 · the 23:59 to Almost', backdrop: 'platform',
    sky: ['#141433', '#2e2a5e', '#5e4470'], ground: '#1e1c3a', far: '#191736', accent: '#ffd97a',
    kinds: ['sign', 'lamp', 'clock', 'window', 'hat', 'cat', 'jar', 'bird', 'star', 'cup'], blurb: 'Suitcases, timetables and a cat asleep on the departures board.' },
  { id: 'rooftops', name: 'Rooftop Cats', place: 'Stop 7 · chimneys, tiles and whiskers', backdrop: 'rooftops',
    sky: ['#1a1440', '#3d2a6e', '#7a446e'], ground: '#241a44', far: '#1d1542', accent: '#ffb0c8',
    kinds: ['cat', 'window', 'moon', 'star', 'chimney', 'bird', 'flower', 'lantern', 'hat', 'lamp'], blurb: 'Nine lives per roof, and every tail points a different way.' },
  { id: 'library', name: 'The Candlelit Library', place: 'Stop 8 · books that rearrange themselves', backdrop: 'library',
    sky: ['#2b1608', '#4a2a12', '#6e421c'], ground: '#331c0e', far: '#2a170b', accent: '#ffcf8a',
    kinds: ['book', 'lamp', 'window', 'cat', 'clock', 'cup', 'jar', 'sign', 'star', 'flower'], blurb: 'Tall shelves, low candles and titles that swap letters overnight.' },
  { id: 'festival', name: 'Festival Street', place: 'Stop 9 · bunting from wall to wall', backdrop: 'street',
    sky: ['#24104d', '#5e1d6e', '#a03a6e'], ground: '#2e1a44', far: '#261242', accent: '#7ae0ff',
    kinds: ['lantern', 'sign', 'flower', 'hat', 'cup', 'cat', 'star', 'lamp', 'jar', 'bird'], blurb: 'Paper flags, sweet stalls and music you can almost see.' },
  { id: 'lighthouse', name: 'Lighthouse Cove', place: 'Stop 10 · one beam, two opinions', backdrop: 'cove',
    sky: ['#081c38', '#123a5e', '#2b5e7a'], ground: '#0e2a3a', far: '#0a2233', accent: '#fff3b0',
    kinds: ['boat', 'star', 'bird', 'lamp', 'window', 'moon', 'cat', 'flower', 'sign', 'jar'], blurb: 'The beam sweeps the cove and leaves small changes behind.' },
  { id: 'workshop', name: 'The Toy Workshop', place: 'Stop 11 · everything is nearly finished', backdrop: 'library',
    sky: ['#33183d', '#5e2b4a', '#8a4a3a'], ground: '#3a2030', far: '#2e1830', accent: '#ffd97a',
    kinds: ['hat', 'jar', 'book', 'lamp', 'cat', 'cup', 'sign', 'star', 'flower', 'clock'], blurb: 'Wooden horses, painted tops and jars of spare buttons.' },
  { id: 'canal', name: 'Canal Bridge', place: 'Stop 12 · reflections with ideas', backdrop: 'harbour',
    sky: ['#10203d', '#274a6e', '#4a7a8a'], ground: '#16303f', far: '#12283a', accent: '#ffb347',
    kinds: ['boat', 'lamp', 'window', 'flower', 'bird', 'cat', 'sign', 'lantern', 'star', 'tree'], blurb: 'Bridge lamps doubled in the water, except when they are not.' },
  { id: 'observatory', name: 'Observatory Hill', place: 'Stop 13 · counting stars, losing count', backdrop: 'hill',
    sky: ['#070d2e', '#141f52', '#2b3a7a'], ground: '#101638', far: '#0c1230', accent: '#a8d8ff',
    kinds: ['star', 'moon', 'lamp', 'tree', 'cat', 'sign', 'window', 'bird', 'jar', 'clock'], blurb: 'A brass telescope, a patient owl and a sky full of small print.' },
  { id: 'grand-bazaar', name: 'The Grand Bazaar Finale', place: 'Stop 14 · every stall at once', backdrop: 'market',
    sky: ['#2b0d33', '#5e1445', '#9e2b4f'], ground: '#33102e', far: '#280d33', accent: '#ffd700',
    kinds: ['lantern', 'stall', 'sign', 'jar', 'cat', 'lamp', 'flower', 'cup', 'hat', 'book'], blurb: 'The whole bazaar in one view. Fifteen almosts hide in the glitter.' },
];

export const OBJECT_LABELS = {
  lantern: 'paper lantern', stall: 'market stall', sign: 'painted sign', jar: 'spice jar', cat: 'cat',
  lamp: 'street lamp', flower: 'flower pot', cup: 'teacup', hat: 'hat', star: 'star', boat: 'little boat',
  bird: 'bird', window: 'lit window', moon: 'crescent moon', clock: 'clock', tree: 'tree',
  chimney: 'chimney', book: 'book',
};

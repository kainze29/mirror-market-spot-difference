// differences.js: builds one scene's object layout and its fifteen hidden mutations.
// Both panels are painted from the same objects; the right panel applies the mutations.
import { makeRng, rngInt, rngPick, rngRange, rngShuffle, hashString } from './rng.js';
import { SCENE_WIDTH, SCENE_HEIGHT, DIFFERENCES_PER_SCENE, OBJECT_LABELS } from './scenes.js';

export const PALETTE = ['#ff5a6e', '#ffb347', '#ffd93d', '#6ee07a', '#3ec6c6', '#4a90e2', '#9b6ee0', '#ff8ac2', '#f2e8cf', '#ff7a45'];
const LETTERS = 'ABCDEFGHKMNPRSTW';
export const MUTATION_KINDS = ['colour', 'missing', 'extra', 'size', 'flip', 'stripes', 'light', 'letter', 'shift'];

function makeObject(rng, scene, id, x, y, scale) {
  const kind = rngPick(rng, scene.kinds);
  return {
    id, kind, x, y, s: scale * rngRange(rng, 0.82, 1.18),
    color: rngPick(rng, PALETTE), accent: rngPick(rng, PALETTE),
    letter: LETTERS[rngInt(rng, 0, LETTERS.length - 1)],
    stripes: rng() < 0.45, lit: rng() < 0.72,
    flip: ['cat', 'bird', 'boat', 'hat', 'cup'].includes(kind) && rng() < 0.5,
    tilt: rngRange(rng, -0.07, 0.07), variant: rngInt(rng, 0, 3),
  };
}

// Lay out a dense, readable scene: loose rows from sky to foreground, bigger as they near.
export function buildSceneObjects(scene, sceneIndex) {
  const rng = makeRng(hashString(scene.id) ^ (sceneIndex * 2654435761));
  const objects = [];
  let id = 0;
  const rows = [
    { y: 52, count: 11, s: 16 }, { y: 112, count: 12, s: 20 }, { y: 176, count: 12, s: 24 },
    { y: 246, count: 11, s: 27 }, { y: 318, count: 10, s: 32 }, { y: 392, count: 8, s: 37 },
  ];
  for (const row of rows) {
    const slot = SCENE_WIDTH / row.count;
    for (let i = 0; i < row.count; i++) {
      const x = slot * (i + 0.5) + rngRange(rng, -slot * 0.22, slot * 0.22);
      const y = row.y + rngRange(rng, -16, 16);
      objects.push(makeObject(rng, scene, id++, x, y, row.s));
    }
  }
  // A few hero pieces anchor each scene so the eye has landmarks to compare against.
  for (let i = 0; i < 5; i++) {
    objects.push(makeObject(rng, scene, id++, rngRange(rng, 70, SCENE_WIDTH - 70), rngRange(rng, 90, 335), rngRange(rng, 30, 40)));
  }
  return objects;
}

function mutationLabel(kind, mutation) {
  const thing = OBJECT_LABELS[kind] || kind;
  const words = {
    colour: `a ${thing} changed colour`, missing: `a ${thing} vanished`, extra: `an extra ${thing} appeared`,
    size: `a ${thing} changed size`, flip: `a ${thing} turned around`, stripes: `a ${thing} gained or lost stripes`,
    light: `a ${thing} lit up or went dark`, letter: `a ${thing} shows a different letter`,
    shift: `a ${thing} moved a little`,
  };
  return words[mutation];
}

// Pick fifteen spread-out objects and give each one a different flavour of almost.
export function chooseDifferences(scene, sceneIndex, objects) {
  const rng = makeRng(hashString(scene.id + ':diffs') ^ (sceneIndex * 40503));
  // Later scenes hide subtler changes: smaller shifts, gentler size steps.
  const subtle = Math.min(1, sceneIndex / 13);
  const candidates = rngShuffle(rng, objects.filter((o) => o.x > 34 && o.x < SCENE_WIDTH - 34 && o.y > 34 && o.y < SCENE_HEIGHT - 30));
  const chosen = [];
  for (const obj of candidates) {
    if (chosen.length >= DIFFERENCES_PER_SCENE) break;
    if (chosen.some((c) => Math.hypot(c.x - obj.x, c.y - obj.y) < 74)) continue;
    chosen.push(obj);
  }
  for (const obj of candidates) { // top up if the spacing rule was too strict
    if (chosen.length >= DIFFERENCES_PER_SCENE) break;
    if (!chosen.includes(obj)) chosen.push(obj);
  }
  const mutations = rngShuffle(rng, [...MUTATION_KINDS, ...MUTATION_KINDS]).slice(0, DIFFERENCES_PER_SCENE);
  return chosen.map((obj, i) => {
    let mutation = mutations[i];
    // Give letter and light mutations an object that can actually show them.
    if (mutation === 'letter' && obj.kind !== 'sign' && obj.kind !== 'book') obj.kind = 'sign';
    if (mutation === 'light' && !['lamp', 'lantern', 'window', 'star'].includes(obj.kind)) obj.kind = 'lantern';
    const otherColours = PALETTE.filter((c) => c !== obj.color);
    return {
      index: i, objectId: obj.id, kind: obj.kind, mutation,
      x: obj.x, y: obj.y, radius: Math.max(30, obj.s * 1.05),
      newColor: rngPick(rng, otherColours),
      sizeFactor: rng() < 0.5 ? 1.45 - subtle * 0.18 : 0.62 + subtle * 0.1,
      shiftX: (rng() < 0.5 ? -1 : 1) * (26 - subtle * 10),
      shiftY: rngRange(rng, -8, 8),
      newLetter: LETTERS[(LETTERS.indexOf(obj.letter) + rngInt(rng, 2, 6)) % LETTERS.length],
      label: mutationLabel(obj.kind, mutation), found: false,
    };
  });
}

// The right-hand panel's object list: same scene, mutations applied.
export function applyMutations(objects, differences) {
  const byId = new Map(differences.map((d) => [d.objectId, d]));
  const out = [];
  for (const obj of objects) {
    const diff = byId.get(obj.id);
    if (!diff) { out.push(obj); continue; }
    if (diff.mutation === 'missing') continue; // gone from the right panel
    const copy = { ...obj };
    if (diff.mutation === 'colour') copy.color = diff.newColor;
    if (diff.mutation === 'size') copy.s = obj.s * diff.sizeFactor;
    if (diff.mutation === 'flip') { copy.flip = !obj.flip; copy.tilt = -obj.tilt - 0.16; }
    if (diff.mutation === 'stripes') copy.stripes = !obj.stripes;
    if (diff.mutation === 'light') copy.lit = !obj.lit;
    if (diff.mutation === 'letter') copy.letter = diff.newLetter;
    if (diff.mutation === 'shift') { copy.x = obj.x + diff.shiftX; copy.y = obj.y + diff.shiftY; }
    out.push(copy);
  }
  return out;
}

// 'Extra' differences exist only on the right: hide them from the left panel instead.
export function leftPanelObjects(objects, differences) {
  const extraIds = new Set(differences.filter((d) => d.mutation === 'extra').map((d) => d.objectId));
  return objects.filter((o) => !extraIds.has(o.id));
}

// A click counts when it lands inside a difference's ring on either panel.
export function hitDifference(differences, x, y) {
  let best = null; let bestDist = Infinity;
  for (const diff of differences) {
    if (diff.found) continue;
    const dist = Math.hypot(diff.x - x, diff.y - y);
    if (dist <= diff.radius && dist < bestDist) { best = diff; bestDist = dist; }
  }
  return best;
}

export function quadrantName(x, y) {
  const col = x < SCENE_WIDTH / 3 ? 'left' : x > (SCENE_WIDTH * 2) / 3 ? 'right' : 'middle';
  const row = y < SCENE_HEIGHT / 3 ? 'top' : y > (SCENE_HEIGHT * 2) / 3 ? 'bottom' : 'middle';
  return row === 'middle' && col === 'middle' ? 'very centre' : `${row} ${col}`;
}

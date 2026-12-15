// The twin-picture generator. One seeded deal of props makes the left
// picture; Biscuit then plays a handful of his twelve tricks on the right
// picture. Because both panels render from the same prop list, every
// difference is fair, clickable and exactly where its marker lands.

import { PALETTE } from './props.js';

export const PANEL = 540; // each twin picture is 540 x 540 inside the frame

export const TRICKS = [
  'vanish', 'recolor', 'trim-swap', 'grow', 'shrink', 'flip',
  'nudge', 'pattern', 'swap-type', 'tilt', 'sprout', 'swap-places',
];

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffled(rng, list) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function pickColor(rng, avoid) {
  let color = PALETTE[Math.floor(rng() * PALETTE.length)];
  while (color === avoid) color = PALETTE[Math.floor(rng() * PALETTE.length)];
  return color;
}

// Deal 36 props onto a 6 x 6 shelf grid with seeded jitter. Back rows sit a
// little smaller, front rows bigger, so the picture has depth.
function dealProps(scene, rng) {
  const props = [];
  const types = [];
  while (types.length < 36) types.push(...shuffled(rng, scene.props));
  for (let row = 0; row < 6; row++) {
    for (let col = 0; col < 6; col++) {
      const i = row * 6 + col;
      const color = pickColor(rng, null);
      props.push({
        type: types[i],
        x: 52 + col * 87 + (rng() - 0.5) * 16,
        y: 84 + row * 79 + (rng() - 0.5) * 12,
        s: 56 + row * 3.4 + rng() * 9,
        color,
        accent: pickColor(rng, color),
        flip: rng() < 0.28,
        pattern: rng() < 0.42 ? 1 + Math.floor(rng() * 3) : 0,
        rot: 0,
      });
    }
  }
  return props;
}

function applyTrick(trick, right, index, scene, rng, diffs) {
  const p = right[index];
  const diff = { trick, x: p.x, y: p.y, x2: null, y2: null, found: false };
  switch (trick) {
    case 'vanish':
      right.splice(index, 1);
      break;
    case 'recolor':
      p.color = pickColor(rng, p.color);
      break;
    case 'trim-swap':
      p.accent = pickColor(rng, p.accent);
      break;
    case 'grow':
      p.s = Math.round(p.s * 1.38);
      break;
    case 'shrink':
      p.s = Math.round(p.s * 0.66);
      break;
    case 'flip':
      p.flip = !p.flip;
      break;
    case 'nudge':
      p.x += p.x > PANEL / 2 ? -30 : 30;
      diff.x = p.x;
      break;
    case 'pattern':
      p.pattern = (p.pattern + 1 + Math.floor(rng() * 3)) % 4;
      break;
    case 'swap-type': {
      const pool = scene.props.filter((t) => t !== p.type);
      p.type = pool[Math.floor(rng() * pool.length)];
      break;
    }
    case 'tilt':
      p.rot = (rng() < 0.5 ? -1 : 1) * (0.3 + rng() * 0.22);
      break;
    case 'sprout': {
      const color = pickColor(rng, null);
      const sprout = {
        type: scene.props[Math.floor(rng() * scene.props.length)],
        x: 70 + rng() * (PANEL - 140),
        y: 110 + rng() * (PANEL - 180),
        s: 44 + rng() * 10,
        color, accent: pickColor(rng, color),
        flip: rng() < 0.5, pattern: 0, rot: 0,
      };
      right.push(sprout);
      diff.x = sprout.x; diff.y = sprout.y;
      break;
    }
    case 'swap-places': {
      // exchange this prop with a far-away partner; either spot counts
      let partner = right[Math.floor(rng() * right.length)];
      let guard = 0;
      while ((partner === p || Math.hypot(partner.x - p.x, partner.y - p.y) < 190) && guard++ < 40)
        partner = right[Math.floor(rng() * right.length)];
      [p.x, partner.x] = [partner.x, p.x];
      [p.y, partner.y] = [partner.y, p.y];
      diff.x2 = partner.x; diff.y2 = partner.y;
      break;
    }
    default:
      break;
  }
  diffs.push(diff);
}

// A trick only counts when it is honestly visible on that prop: flipping a
// symmetric star or patterning a plain mushroom would be an unfair hunt.
const PATTERNABLE = new Set(['jar', 'teapot', 'cup', 'fish', 'hat', 'balloon', 'book', 'candle']);
const FLIPPABLE = new Set(['cat', 'fish', 'boat', 'bird', 'teapot', 'cup', 'key', 'flag', 'bee', 'shell']);
const TRIMLESS = new Set(['mushroom', 'bee', 'snowman', 'candle']);
function trickFits(trick, prop) {
  if (trick === 'pattern') return PATTERNABLE.has(prop.type);
  if (trick === 'flip') return FLIPPABLE.has(prop.type);
  if (trick === 'trim-swap') return !TRIMLESS.has(prop.type);
  return true;
}

export function generatePair(scene, seed, diffCount) {
  const rng = mulberry32(seed * 2654435761 + scene.id.length * 97 + diffCount);
  const left = dealProps(scene, rng);
  const right = left.map((p) => ({ ...p }));
  const tricks = shuffled(rng, TRICKS);
  // choose well-spread props to muddle so finds feel like a hunt, not a cluster
  const order = shuffled(rng, left.map((_, i) => i));
  const chosen = [];
  for (const i of order) {
    if (chosen.length >= diffCount) break;
    const p = left[i];
    if (chosen.every((j) => Math.hypot(left[j].x - p.x, left[j].y - p.y) > 118)) chosen.push(i);
  }
  for (const i of order) {
    if (chosen.length >= diffCount) break;
    if (!chosen.includes(i)) chosen.push(i);
  }
  const diffs = [];
  // apply removals last so earlier indices stay valid
  const usedTricks = new Set();
  const jobs = chosen.map((index) => {
    const prop = left[index];
    let trick = tricks.find((t) => !usedTricks.has(t) && trickFits(t, prop));
    if (!trick) trick = tricks.find((t) => trickFits(t, prop)) || 'recolor';
    usedTricks.add(trick);
    return { index, trick };
  });
  jobs.sort((a, b) => (a.trick === 'vanish') - (b.trick === 'vanish'));
  for (const job of jobs) {
    // indices shift after a vanish; find the prop again by its left twin
    const target = left[job.index];
    let at = right.findIndex((p) => Math.abs(p.x - target.x) < 1 && Math.abs(p.y - target.y) < 1 && p.type === target.type);
    if (at < 0) at = Math.min(job.index, right.length - 1);
    applyTrick(job.trick, right, at, scene, rng, diffs);
  }
  return { left, right, diffs };
}

export function diffCountForLevel(level, round) {
  return 5 + round * 2 + (level % 2); // round 1: 7-8, round 2: 9-10, round 3: 11-12
}
export function timeForLevel(round) {
  return 170 - round * 25; // 145s, 120s, 95s
}

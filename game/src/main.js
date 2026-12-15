// MUDDLEPAWS — Biscuit the cat muddled the twin picture.
// Click every difference between BEFORE and AFTER before the timer runs out.
// Combo streaks multiply points, a wrong click costs 5 seconds and splats a
// paw print, the hint lantern glows near a hidden difference, and the lens
// zooms either picture. 36 levels across 12 scenes, stamps for each scene.

import { SCENES, LEVELS, SEEDS_PER_SCENE, sceneForLevel, roundForLevel } from './scenes.js';
import { generatePair, diffCountForLevel, timeForLevel, PANEL } from './pair.js';
import { renderPicture, drawFrame, LEFT_PANEL, RIGHT_PANEL, SCALE, W, H } from './render.js';
import * as sfx from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');

const BUTTON_DEFS = [
  { id: 'hint', label: 'HINT LANTERN', color: '#fb8500' },
  { id: 'lens', label: 'MAGNIFIER LENS', color: '#3a86ff' },
  { id: 'shuffle', label: 'SHUFFLE PAIR', color: '#8338ec' },
  { id: 'restart', label: 'RESTART LEVEL', color: '#2a9d8f' },
  { id: 'sound', label: 'SOUND', color: '#a63d6e' },
  { id: 'next', label: 'NEXT LEVEL', color: '#e63946' },
];

const state = {
  level: 1, round: 1, scene: SCENES[0], seed: 0,
  diffs: [], leftPicture: null, rightPicture: null,
  score: 0, combo: 0, bestCombo: 0, misses: 0, hints: 3,
  timeLeft: 145, phase: 'play', clock: 0,
  floaters: [], splats: [], banner: null, hintGlow: null,
  shake: 0, shakePanel: null, lastBonus: 0,
  lensOn: true, message: '', stamps: new Set(),
  mouse: { x: 0, y: 0, inside: false, panel: 'left' },
  cursor: { active: false, panel: 'left', x: PANEL / 2, y: PANEL / 2 },
  buttons: BUTTON_DEFS.map((b, i) => ({ ...b, x: 20 + i * 208, y: 618, w: 198, h: 50, sub: '', disabled: false })),
};

function say(message) {
  state.message = message;
  status.textContent = message;
}
function banner(str) { state.banner = { str, age: 0 }; }
function floater(str, x, y, color = '#ffd166', size = 34) {
  state.floaters.push({ str, x, y, color, size, age: 0 });
}
function remaining() { return state.diffs.filter((d) => !d.found).length; }

function refreshButtons() {
  const byId = Object.fromEntries(state.buttons.map((b) => [b.id, b]));
  byId.hint.sub = state.hints > 0 ? `${state.hints} left · key H` : 'lantern empty';
  byId.hint.disabled = state.hints <= 0 || state.phase !== 'play';
  byId.lens.sub = state.lensOn ? 'ON · key L' : 'OFF · key L';
  byId.shuffle.sub = `pair ${state.seed + 1} of ${SEEDS_PER_SCENE} in this scene`;
  byId.restart.sub = 'same scene, fresh timer';
  byId.sound.sub = sfx.isMuted() ? 'OFF · key S' : 'ON · key S';
  byId.next.label = state.phase === 'lost' ? 'TRY AGAIN' : 'NEXT LEVEL';
  byId.next.sub = state.phase === 'play' ? 'find them all first' :
    state.level >= LEVELS ? 'back to level 1' : `level ${state.level + 1} · ${sceneForLevel(state.level + 1).name}`;
  byId.next.disabled = state.phase === 'play';
}

function startLevel(level, seed) {
  state.level = Math.min(Math.max(1, level), LEVELS);
  state.round = roundForLevel(state.level);
  state.scene = sceneForLevel(state.level);
  state.seed = ((seed % SEEDS_PER_SCENE) + SEEDS_PER_SCENE) % SEEDS_PER_SCENE;
  const pair = generatePair(state.scene, state.seed * 131 + state.level * 17,
    diffCountForLevel(state.level, state.round));
  state.diffs = pair.diffs;
  state.leftPicture = renderPicture(state.scene, pair.left);
  state.rightPicture = renderPicture(state.scene, pair.right);
  state.combo = 0; state.misses = 0; state.hints = 3;
  state.timeLeft = timeForLevel(state.round);
  state.phase = 'play';
  state.floaters = []; state.splats = []; state.banner = null; state.hintGlow = null;
  say(`Level ${state.level}: ${state.scene.name}. Biscuit changed ${state.diffs.length} things — click each difference in either picture!`);
  refreshButtons();
  saveProgress();
}

function saveProgress() {
  if (shot) return;
  try {
    localStorage.setItem('muddlepaws', JSON.stringify({
      level: state.level, score: state.score, stamps: [...state.stamps],
    }));
  } catch { /* private mode: progress simply does not persist */ }
}
function loadProgress() {
  try {
    const saved = JSON.parse(localStorage.getItem('muddlepaws') || 'null');
    if (!saved) return;
    state.score = saved.score || 0;
    state.stamps = new Set(saved.stamps || []);
    startLevel(saved.level || 1, (saved.level || 1) * 7);
  } catch { startLevel(1, 3); }
}

function panelAt(x, y) {
  for (const [name, rect] of [['left', LEFT_PANEL], ['right', RIGHT_PANEL]]) {
    if (x >= rect.x && x < rect.x + rect.w && y >= rect.y && y < rect.y + rect.h)
      return { name, rect, px: (x - rect.x) / SCALE, py: (y - rect.y) / SCALE };
  }
  return null;
}

function findDifference(diff, screenX, screenY) {
  diff.found = true;
  state.combo += 1;
  state.bestCombo = Math.max(state.bestCombo, state.combo);
  const points = 150 + (state.combo - 1) * 50;
  state.score += points;
  floater(`+${points}`, screenX, screenY - 30);
  sfx.playFind(state.combo);
  const left = remaining();
  if (left === 0) return winLevel();
  if (state.combo === 4) banner('COMBO x4 — BISCUIT SWEATS!');
  else if (left === 2) banner('ONLY 2 LEFT!');
  else if (left === Math.ceil(state.diffs.length / 2)) banner('HALFWAY THERE!');
  else if (state.diffs.length - left === 1) banner('FIRST PAW FOUND!');
  say(`Found one (${diff.trick.replace('-', ' ')})! ${left} still hidden. Combo x${state.combo}.`);
  refreshButtons();
}

function winLevel() {
  state.lastBonus = Math.ceil(state.timeLeft) * 10;
  state.score += state.lastBonus;
  state.stamps.add(state.scene.id);
  state.phase = 'won';
  banner('PAWSOME! ALL FOUND!');
  sfx.playWin();
  say(`Level ${state.level} cleared! Time bonus +${state.lastBonus}. ${state.scene.name} stamp earned.`);
  refreshButtons();
  saveProgress();
}

function loseLevel() {
  state.phase = 'lost';
  state.timeLeft = 0;
  banner("TIME'S UP!");
  sfx.playLose();
  say(`Time is up — ${remaining()} differences stayed hidden. Biscuit is very pleased with himself.`);
  refreshButtons();
}

function missClick(panel, px, py, screenX, screenY) {
  state.combo = 0;
  state.misses += 1;
  state.timeLeft = Math.max(0, state.timeLeft - 5);
  state.shake = 1;
  state.shakePanel = panel === 'left' ? LEFT_PANEL : RIGHT_PANEL;
  state.splats.push({ panel, x: px, y: py, rot: Math.random() - 0.5, age: 0 });
  floater('-5s', screenX, screenY - 24, '#ff8fa3', 30);
  sfx.playMiss();
  say('No difference there — Biscuit splats a paw print. Minus 5 seconds, combo reset.');
  if (state.timeLeft <= 0) loseLevel();
  refreshButtons();
}

function clickPicture(x, y) {
  if (state.phase !== 'play') return;
  const hit = panelAt(x, y);
  if (!hit) return;
  const radius = 46;
  const diff = state.diffs.find((d) => !d.found &&
    (Math.hypot(d.x - hit.px, d.y - hit.py) < radius ||
     (d.x2 !== null && Math.hypot(d.x2 - hit.px, d.y2 - hit.py) < radius)));
  if (diff) findDifference(diff, x, y);
  else missClick(hit.name, hit.px, hit.py, x, y);
}

function useHint() {
  if (state.phase !== 'play' || state.hints <= 0) return;
  const hidden = state.diffs.filter((d) => !d.found);
  if (!hidden.length) return;
  const diff = hidden[Math.floor(Math.random() * hidden.length)];
  state.hints -= 1;
  state.score = Math.max(0, state.score - 150);
  state.hintGlow = {
    x: Math.min(PANEL - 60, Math.max(60, diff.x + (Math.random() - 0.5) * 70)),
    y: Math.min(PANEL - 60, Math.max(60, diff.y + (Math.random() - 0.5) * 70)),
    age: 0,
  };
  sfx.playHint();
  say('The hint lantern glows near a hidden difference. Look inside the dashed ring!');
  refreshButtons();
}

function pressButton(id) {
  sfx.playClick();
  if (id === 'hint') useHint();
  else if (id === 'lens') { state.lensOn = !state.lensOn; say(`Magnifier lens ${state.lensOn ? 'on — hover a picture to zoom' : 'off'}.`); }
  else if (id === 'shuffle') { startLevel(state.level, state.seed + 1); banner('FRESH PAIR DEALT!'); }
  else if (id === 'restart') startLevel(state.level, state.seed);
  else if (id === 'sound') { sfx.setMuted(!sfx.isMuted()); say(`Sound ${sfx.isMuted() ? 'off' : 'on'}.`); }
  else if (id === 'next' && state.phase !== 'play') {
    if (state.phase === 'lost') startLevel(state.level, state.seed + 1);
    else startLevel(state.level >= LEVELS ? 1 : state.level + 1, state.seed + 5);
  }
  refreshButtons();
}

// ---- input ------------------------------------------------------------------

function toGameCoords(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (W / rect.width),
    y: (event.clientY - rect.top) * (H / rect.height),
  };
}

canvas.addEventListener('pointermove', (event) => {
  const { x, y } = toGameCoords(event);
  const hit = panelAt(x, y);
  state.mouse = { x, y, inside: Boolean(hit), panel: hit ? hit.name : state.mouse.panel };
});
canvas.addEventListener('pointerleave', () => { state.mouse.inside = false; });
canvas.addEventListener('pointerdown', (event) => {
  const { x, y } = toGameCoords(event);
  const button = state.buttons.find((b) => !b.disabled &&
    x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h);
  if (button) pressButton(button.id);
  else clickPicture(x, y);
});

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  const step = event.shiftKey ? 52 : 20;
  const cursor = state.cursor;
  if (key.startsWith('arrow')) {
    cursor.active = true;
    if (key === 'arrowleft') cursor.x = Math.max(20, cursor.x - step);
    if (key === 'arrowright') cursor.x = Math.min(PANEL - 20, cursor.x + step);
    if (key === 'arrowup') cursor.y = Math.max(20, cursor.y - step);
    if (key === 'arrowdown') cursor.y = Math.min(PANEL - 20, cursor.y + step);
    event.preventDefault();
  } else if (key === 'tab') {
    cursor.active = true;
    cursor.panel = cursor.panel === 'left' ? 'right' : 'left';
    event.preventDefault();
  } else if (key === 'enter' || key === ' ') {
    const rect = cursor.panel === 'left' ? LEFT_PANEL : RIGHT_PANEL;
    clickPicture(rect.x + cursor.x * SCALE, rect.y + cursor.y * SCALE);
    event.preventDefault();
  } else if (key === 'h') useHint();
  else if (key === 'l') pressButton('lens');
  else if (key === 's') pressButton('sound');
  else if (key === 'r') pressButton('restart');
  else if (key === 'n' && state.phase !== 'play') pressButton('next');
});

function fitCanvas() {
  const scale = Math.min(window.innerWidth / W, window.innerHeight / H);
  canvas.style.width = `${Math.floor(W * scale)}px`;
  canvas.style.height = `${Math.floor(H * scale)}px`;
  canvas.style.left = `${Math.floor((window.innerWidth - W * scale) / 2)}px`;
  canvas.style.top = `${Math.floor((window.innerHeight - H * scale) / 2)}px`;
  canvas.style.position = 'fixed';
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

// ---- deterministic demo states for the entry screenshots --------------------
// Each shot runs the real generator and the real find logic, then freezes a
// hot mid-hunt moment: markers down, several still hidden, counter showing.

function demoFind(count) {
  for (const diff of state.diffs.slice(0, count)) {
    diff.found = true;
    state.combo += 1;
  }
  state.bestCombo = Math.max(state.bestCombo, state.combo);
}

function setupShot(name) {
  sfx.setMuted(true);
  if (name === 'cover') {
    startLevel(25, 7); // round 3, Sunbeam Bakery, 12 differences
    demoFind(8);
    state.score = 12450; state.timeLeft = 83; state.hints = 2;
    state.stamps = new Set(SCENES.slice(0, 9).map((s) => s.id));
    banner('COMBO x8 — BISCUIT SWEATS!');
    state.banner.age = 0.35;
    floater('+450', 900, 240); state.floaters[0].age = 0.25;
    const hidden = state.diffs.filter((d) => !d.found)
      .sort((a, b) => Math.hypot(a.x - 430, a.y - 300) - Math.hypot(b.x - 430, b.y - 300))[0];
    state.mouse = {
      x: RIGHT_PANEL.x + hidden.x * SCALE, y: RIGHT_PANEL.y + hidden.y * SCALE,
      inside: true, panel: 'right',
    };
    say('Level 25: Sunbeam Bakery. 8 found, 4 still hidden — the lens is closing in on the next one!');
  } else if (name === 'market') {
    startLevel(17, 4); // round 2, Lantern Night Market, 10 differences
    demoFind(5);
    state.score = 6320; state.timeLeft = 64; state.hints = 3;
    state.stamps = new Set(SCENES.slice(0, 6).map((s) => s.id));
    banner('HALFWAY THERE!');
    state.banner.age = 0.4;
    floater('+300', 300, 340); state.floaters[0].age = 0.3;
    const hidden = state.diffs.filter((d) => !d.found)
      .sort((a, b) => Math.abs(a.y - 430) - Math.abs(b.y - 430))[0];
    state.hintGlow = { x: hidden.x, y: hidden.y, age: 0 };
    state.mouse.inside = false;
    say('Level 17: Lantern Night Market. The hint lantern glows near a hidden difference!');
  } else if (name === 'winter') {
    startLevel(12, 9); // Winter Fair
    demoFind(5);
    state.score = 4180; state.timeLeft = 97; state.hints = 1;
    state.stamps = new Set(SCENES.slice(0, 8).map((s) => s.id));
    floater('+250', 830, 260); state.floaters[0].age = 0.2;
    state.misses = 1;
    state.splats.push({ panel: 'left', x: 150, y: 420, rot: 0.3, age: 0.2 });
    state.mouse = { x: 300, y: 300, inside: true, panel: 'left' };
    say('Level 12: Winter Fair. A wrong click splatted a paw print and cost 5 seconds!');
  } else if (name === 'win') {
    startLevel(6, 2); // Owl Library, cleared
    demoFind(state.diffs.length);
    state.score = 9840; state.timeLeft = 41; state.hints = 2;
    state.stamps = new Set(SCENES.slice(0, 6).map((s) => s.id));
    state.lastBonus = 410;
    state.phase = 'won';
    state.mouse.inside = false;
    say('Level 6 cleared! Time bonus +410. Owl Library stamp earned.');
  }
  state.clock = 1.3;
  refreshButtons();
}

// ---- main loop ----------------------------------------------------------------

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!shot) {
    state.clock += dt;
    if (state.phase === 'play') {
      state.timeLeft -= dt;
      if (state.timeLeft <= 0) loseLevel();
    }
    if (state.banner) {
      state.banner.age += dt;
      if (state.banner.age > 2.2) state.banner = null;
    }
    for (const f of state.floaters) f.age += dt;
    state.floaters = state.floaters.filter((f) => f.age < 1.5);
    for (const s of state.splats) s.age += dt;
    state.splats = state.splats.filter((s) => s.age < 1.4);
    if (state.hintGlow) {
      state.hintGlow.age += dt;
      if (state.hintGlow.age > 4) state.hintGlow = null;
    }
    state.shake = Math.max(0, state.shake - dt * 3.2);
  }
  drawFrame(ctx, state);
  requestAnimationFrame(frame);
}

if (shot) setupShot(shot);
else if (params.get('level')) startLevel(Number(params.get('level')), Number(params.get('seed') || 3));
else loadProgress();
requestAnimationFrame(frame);

// exposed for headless play-tests: the same objects the player sees
window.MUDDLEPAWS = { state, startLevel, clickPicture, pressButton, remaining };

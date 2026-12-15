// All drawing: the dense sunlit frame, twin pictures, HUD panels, banner,
// markers and the magnifier lens. The two pictures render to offscreen
// canvases once per pair, so the lens can crop real pixels and the frame
// stays fast. Backdrops are seeded by scene alone, identical on both sides.

import { drawProp, drawCatMascot } from './props.js';
import { mulberry32, PANEL } from './pair.js';
import { SCENES, LEVELS, TOTAL_PAIRS } from './scenes.js';
import { TRICKS } from './pair.js';
import { PROP_TYPES } from './props.js';

export const W = 1280, H = 720;
export const LEFT_PANEL = { x: 14, y: 96, w: 500, h: 500 };
export const RIGHT_PANEL = { x: 526, y: 96, w: 500, h: 500 };
export const SIDE = { x: 1038, y: 96, w: 228, h: 500 };
export const SCALE = LEFT_PANEL.w / PANEL;

export function rr(c, x, y, w, h, r, fill) {
  c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = fill; c.fill();
}
export function text(c, str, x, y, size, color, align = 'left', weight = 900) {
  c.font = `${weight} ${size}px "Trebuchet MS", "Segoe UI", system-ui, sans-serif`;
  c.textAlign = align; c.textBaseline = 'middle';
  c.fillStyle = color; c.fillText(str, x, y);
}
function outlinedText(c, str, x, y, size, fill, align = 'center') {
  c.font = `900 ${size}px "Trebuchet MS", "Segoe UI", system-ui, sans-serif`;
  c.textAlign = align; c.textBaseline = 'middle';
  c.lineWidth = size / 6; c.strokeStyle = 'rgba(43,22,8,.9)'; c.lineJoin = 'round';
  c.strokeText(str, x, y); c.fillStyle = fill; c.fillText(str, x, y);
}

function hashCode(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

export function drawBackdrop(c, scene) {
  const rng = mulberry32(hashCode(scene.id));
  const grad = c.createLinearGradient(0, 0, 0, PANEL);
  grad.addColorStop(0, scene.sky[0]); grad.addColorStop(1, scene.sky[1]);
  c.fillStyle = grad; c.fillRect(0, 0, PANEL, PANEL);
  // sun or moon, top corner
  c.beginPath(); c.arc(478, 58, 34, 0, 7); c.fillStyle = '#fff3b0'; c.fill();
  c.beginPath(); c.arc(478, 58, 46, 0, 7); c.fillStyle = 'rgba(255,243,176,.35)'; c.fill();
  // clouds / puffs
  c.fillStyle = 'rgba(255,255,255,.75)';
  for (let i = 0; i < 5; i++) {
    const x = 40 + rng() * 420, y = 26 + rng() * 60, r = 16 + rng() * 18;
    c.beginPath();
    c.arc(x, y, r, 0, 7); c.arc(x + r, y + 4, r * 0.75, 0, 7); c.arc(x - r, y + 5, r * 0.7, 0, 7);
    c.fill();
  }
  // confetti dots and tiny stars sprinkled through the scene
  const confetti = ['#ffffff', '#ffd166', '#ff5d8f', '#3a86ff', '#7ac74f'];
  for (let i = 0; i < 70; i++) {
    c.beginPath();
    c.arc(rng() * PANEL, rng() * PANEL, 2 + rng() * 3.4, 0, 7);
    c.fillStyle = confetti[Math.floor(rng() * confetti.length)] + 'aa';
    c.fill();
  }
  if (scene.backdrop === 'shelves' || scene.backdrop === 'awnings' || scene.backdrop === 'arches') {
    // wall panels behind the props
    c.fillStyle = scene.wall + '55';
    for (let i = 0; i < 6; i++) c.fillRect(8 + i * 88, 40, 76, PANEL - 60);
    // a plank under every prop row
    for (let row = 0; row < 6; row++) {
      const y = 84 + row * 79 + 38;
      rr(c, 6, y, PANEL - 12, 13, 6, scene.trim);
      rr(c, 6, y, PANEL - 12, 5, 3, 'rgba(255,255,255,.35)');
    }
  }
  if (scene.backdrop === 'awnings') {
    for (let i = 0; i < 9; i++) {
      c.beginPath();
      c.moveTo(i * 62, 0); c.lineTo(i * 62 + 62, 0); c.lineTo(i * 62 + 46, 44); c.lineTo(i * 62 + 16, 44);
      c.closePath();
      c.fillStyle = i % 2 ? '#fff6e8' : scene.trim; c.fill();
    }
  }
  if (scene.backdrop === 'arches') {
    c.strokeStyle = scene.trim; c.lineWidth = 10;
    for (let i = 0; i < 3; i++) {
      c.beginPath(); c.arc(95 + i * 175, 150, 78, Math.PI, 0); c.stroke();
      c.beginPath();
      c.moveTo(17 + i * 175, 150); c.lineTo(17 + i * 175, PANEL);
      c.moveTo(173 + i * 175, 150); c.lineTo(173 + i * 175, PANEL);
      c.stroke();
    }
  }
  if (scene.backdrop === 'hills') {
    for (let i = 0; i < 4; i++) {
      c.beginPath();
      c.ellipse(60 + i * 150, PANEL + 30, 170, 120 + (i % 2) * 40, 0, Math.PI, 0);
      c.fillStyle = i % 2 ? scene.wall + '88' : scene.ground + '88';
      c.fill();
    }
    for (let row = 0; row < 6; row++) {
      const y = 84 + row * 79 + 40;
      c.beginPath(); c.ellipse(PANEL / 2, y + 26, PANEL / 2, 30, 0, Math.PI, 0);
      c.fillStyle = 'rgba(255,255,255,.16)'; c.fill();
    }
  }
  if (scene.backdrop === 'waves') {
    for (let row = 0; row < 7; row++) {
      const y = 70 + row * 72;
      c.beginPath();
      for (let x = 0; x <= PANEL; x += 18) {
        const yy = y + Math.sin((x + row * 40) / 46) * 9;
        x === 0 ? c.moveTo(x, yy) : c.lineTo(x, yy);
      }
      c.lineWidth = 7; c.strokeStyle = row % 2 ? 'rgba(255,255,255,.4)' : scene.wall + '99';
      c.stroke();
    }
    c.fillStyle = scene.ground + '66';
    c.fillRect(0, PANEL - 54, PANEL, 54);
  }
  // bunting across the top, same on both pictures
  const bunt = ['#e63946', '#ffd166', '#2a9d8f', '#3a86ff', '#ff5d8f'];
  c.beginPath(); c.moveTo(0, 6); c.quadraticCurveTo(PANEL / 2, 44, PANEL, 6);
  c.lineWidth = 3; c.strokeStyle = 'rgba(43,22,8,.55)'; c.stroke();
  for (let i = 0; i < 12; i++) {
    const t = (i + 0.5) / 12;
    const x = t * PANEL, y = 6 + Math.sin(t * Math.PI) * 20;
    c.beginPath();
    c.moveTo(x - 15, y); c.lineTo(x + 15, y); c.lineTo(x, y + 28); c.closePath();
    c.fillStyle = bunt[i % bunt.length]; c.fill();
  }
  // ground strip
  c.fillStyle = scene.ground;
  c.fillRect(0, PANEL - 26, PANEL, 26);
  c.fillStyle = 'rgba(255,255,255,.3)';
  c.fillRect(0, PANEL - 26, PANEL, 5);
}

export function renderPicture(scene, props) {
  const canvas = document.createElement('canvas');
  canvas.width = PANEL; canvas.height = PANEL;
  const c = canvas.getContext('2d');
  drawBackdrop(c, scene);
  for (const p of [...props].sort((a, b) => a.y - b.y)) drawProp(c, p);
  return canvas;
}

// ---- the frame around the twin pictures ------------------------------------

function panelFrame(c, rect, label, labelColor) {
  c.beginPath(); c.roundRect(rect.x - 5, rect.y - 5, rect.w + 10, rect.h + 10, 18);
  c.lineWidth = 10; c.strokeStyle = '#5b3413'; c.stroke();
  c.beginPath(); c.roundRect(rect.x, rect.y, rect.w, rect.h, 13);
  c.lineWidth = 3; c.strokeStyle = 'rgba(255,246,232,.85)'; c.stroke();
  const w = label.length * 11 + 34;
  rr(c, rect.x + 14, rect.y - 17, w, 34, 17, labelColor);
  c.lineWidth = 3; c.strokeStyle = '#fff6e8';
  c.beginPath(); c.roundRect(rect.x + 14, rect.y - 17, w, 34, 17); c.stroke();
  text(c, label, rect.x + 14 + w / 2, rect.y + 1, 19, '#ffffff', 'center');
}

export function drawMarker(c, rect, x, y, pulse) {
  const px = rect.x + x * SCALE, py = rect.y + y * SCALE;
  const r = 40 + Math.sin(pulse * 6) * 3;
  c.beginPath(); c.arc(px, py, r, 0, 7);
  c.lineWidth = 7; c.strokeStyle = '#e63946'; c.stroke();
  c.beginPath(); c.arc(px, py, r + 6, 0, 7);
  c.lineWidth = 3; c.strokeStyle = '#ffffff'; c.stroke();
  // paw print badge on the ring
  c.save(); c.translate(px + r * 0.72, py - r * 0.72); c.rotate(0.5);
  c.beginPath(); c.ellipse(0, 3, 8, 6.5, 0, 0, 7); c.fillStyle = '#e63946'; c.fill();
  for (const [dx, dy] of [[-9, -4], [-3, -8], [3, -8], [9, -4]]) {
    c.beginPath(); c.ellipse(dx, dy, 3.4, 4.4, 0, 0, 7); c.fill();
  }
  c.restore();
}

export function drawFrame(c, state) {
  // warm bakery-wall background, patterned, never empty
  const grad = c.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, '#8a4b16'); grad.addColorStop(0.55, '#6e3410'); grad.addColorStop(1, '#4a2208');
  c.fillStyle = grad; c.fillRect(0, 0, W, H);
  c.fillStyle = 'rgba(255,214,150,.13)';
  for (let y = 18; y < H; y += 46)
    for (let x = 18 + ((y / 46) % 2) * 23; x < W; x += 46) {
      c.beginPath(); c.arc(x, y, 4, 0, 7); c.fill();
    }

  // top bar: name, hook, scene, score, timer
  rr(c, 10, 8, W - 20, 72, 16, '#fff3d6');
  rr(c, 10, 8, W - 20, 10, 5, '#e63946');
  outlinedText(c, 'MUDDLEPAWS', 26, 40, 40, '#ffb703', 'left');
  text(c, 'Biscuit muddled the twin picture — spot what changed!', 28, 68, 15.5, '#7a4416', 'left', 700);
  text(c, state.scene.name.toUpperCase(), 700, 30, 27, '#5b3413', 'center');
  text(c, `LEVEL ${state.level} / ${LEVELS}   ·   ROUND ${state.round}   ·   PAIR #${state.seed + 1}`, 700, 60, 16, '#a63d6e', 'center');
  text(c, 'SCORE', 1036, 26, 14, '#a63d6e', 'center');
  text(c, state.score.toLocaleString('en-US'), 1036, 56, 34, '#5b3413', 'center');
  const urgent = state.timeLeft <= 20 && state.phase === 'play';
  rr(c, 1128, 16, 132, 56, 14, urgent ? '#e63946' : '#2a9d8f');
  text(c, 'TIME', 1194, 30, 13, '#d9f4ff', 'center');
  const mm = Math.floor(Math.max(0, state.timeLeft) / 60);
  const ss = String(Math.floor(Math.max(0, state.timeLeft) % 60)).padStart(2, '0');
  text(c, `${mm}:${ss}`, 1194, 56, 32, '#ffffff', 'center');

  // twin pictures
  for (const [rect, picture, label, color] of [
    [LEFT_PANEL, state.leftPicture, 'BEFORE BISCUIT', '#2a9d8f'],
    [RIGHT_PANEL, state.rightPicture, 'AFTER BISCUIT', '#e63946'],
  ]) {
    c.save();
    if (state.shake > 0 && rect === state.shakePanel)
      c.translate((Math.random() - 0.5) * state.shake * 14, (Math.random() - 0.5) * state.shake * 10);
    c.save();
    c.beginPath(); c.roundRect(rect.x, rect.y, rect.w, rect.h, 13); c.clip();
    c.drawImage(picture, rect.x, rect.y, rect.w, rect.h);
    c.restore();
    panelFrame(c, rect, label, color);
    c.restore();
  }

  // found markers on both pictures
  for (const d of state.diffs) {
    if (!d.found) continue;
    drawMarker(c, LEFT_PANEL, d.x, d.y, state.clock);
    drawMarker(c, RIGHT_PANEL, d.x, d.y, state.clock);
    if (d.x2 !== null) {
      drawMarker(c, LEFT_PANEL, d.x2, d.y2, state.clock);
      drawMarker(c, RIGHT_PANEL, d.x2, d.y2, state.clock);
    }
  }
  // hint lantern glow
  if (state.hintGlow) {
    for (const rect of [LEFT_PANEL, RIGHT_PANEL]) {
      const x = rect.x + state.hintGlow.x * SCALE, y = rect.y + state.hintGlow.y * SCALE;
      const g = c.createRadialGradient(x, y, 6, x, y, 96);
      g.addColorStop(0, 'rgba(255,209,102,.85)');
      g.addColorStop(1, 'rgba(255,209,102,0)');
      c.fillStyle = g;
      c.beginPath(); c.arc(x, y, 96, 0, 7); c.fill();
      c.beginPath(); c.arc(x, y, 52 + Math.sin(state.clock * 7) * 5, 0, 7);
      c.lineWidth = 4; c.setLineDash([10, 8]); c.strokeStyle = '#ffd166'; c.stroke();
      c.setLineDash([]);
    }
  }
  // wrong-click paw splats
  for (const s of state.splats) {
    const rect = s.panel === 'left' ? LEFT_PANEL : RIGHT_PANEL;
    const x = rect.x + s.x * SCALE, y = rect.y + s.y * SCALE;
    c.save(); c.translate(x, y); c.rotate(s.rot);
    c.globalAlpha = Math.max(0, 1 - s.age / 1.4);
    c.beginPath(); c.ellipse(0, 8, 17, 13, 0, 0, 7); c.fillStyle = '#5b3413'; c.fill();
    for (const [dx, dy] of [[-19, -8], [-7, -16], [7, -16], [19, -8]]) {
      c.beginPath(); c.ellipse(dx, dy, 7, 9, 0, 0, 7); c.fill();
    }
    c.restore(); c.globalAlpha = 1;
  }
  // keyboard cursor ring
  if (state.cursor.active) {
    const rect = state.cursor.panel === 'left' ? LEFT_PANEL : RIGHT_PANEL;
    const x = rect.x + state.cursor.x * SCALE, y = rect.y + state.cursor.y * SCALE;
    c.beginPath(); c.arc(x, y, 30, 0, 7);
    c.lineWidth = 4; c.setLineDash([8, 6]); c.strokeStyle = '#3a86ff'; c.stroke();
    c.setLineDash([]);
    c.beginPath(); c.arc(x, y, 4, 0, 7); c.fillStyle = '#3a86ff'; c.fill();
  }

  // big remaining counter on the seam between the pictures
  const left = state.diffs.filter((d) => !d.found).length;
  c.beginPath(); c.arc(520, 128, 47, 0, 7);
  c.fillStyle = '#ffd166'; c.fill();
  c.lineWidth = 6; c.strokeStyle = '#e63946'; c.stroke();
  c.beginPath(); c.arc(520, 128, 38, 0, 7);
  c.lineWidth = 2.5; c.strokeStyle = '#fff6e8'; c.stroke();
  text(c, String(left), 520, 118, 42, '#7a1f1f', 'center');
  text(c, left === 1 ? 'LEFT!' : 'LEFT', 520, 148, 16, '#7a1f1f', 'center');

  drawSidePanel(c, state);
  drawBottomBar(c, state);

  // floating score numbers
  for (const f of state.floaters) {
    c.globalAlpha = Math.max(0, 1 - f.age / 1.5);
    outlinedText(c, f.str, f.x, f.y - f.age * 56, f.size, f.color);
    c.globalAlpha = 1;
  }
  // event banner
  if (state.banner) {
    const a = Math.min(1, state.banner.age * 5, (2.2 - state.banner.age) * 2);
    c.globalAlpha = Math.max(0, a);
    const pop = 1 + Math.max(0, 0.25 - state.banner.age) * 1.2;
    c.save(); c.translate(520, 330); c.scale(pop, pop); c.rotate(-0.03);
    rr(c, -330, -42, 660, 84, 22, '#e63946');
    c.lineWidth = 5; c.strokeStyle = '#fff6e8';
    c.beginPath(); c.roundRect(-330, -42, 660, 84, 22); c.stroke();
    text(c, state.banner.str, 0, 2, 36, '#ffffff', 'center');
    c.restore(); c.globalAlpha = 1;
  }
  // magnifier lens over the hovered picture
  if (state.lensOn && state.mouse.inside && state.phase === 'play') drawLens(c, state);
  if (state.phase !== 'play') drawOverlay(c, state);
}

function drawLens(c, state) {
  const rect = state.mouse.panel === 'left' ? LEFT_PANEL : RIGHT_PANEL;
  const picture = state.mouse.panel === 'left' ? state.leftPicture : state.rightPicture;
  const mx = state.mouse.x, my = state.mouse.y;
  const zoom = 2.1, r = 92;
  c.save();
  c.beginPath(); c.arc(mx, my, r, 0, 7); c.clip();
  const sx = (mx - rect.x) / SCALE, sy = (my - rect.y) / SCALE;
  const destW = PANEL * SCALE * zoom;
  c.drawImage(picture, mx - sx * SCALE * zoom, my - sy * SCALE * zoom, destW, destW);
  c.restore();
  c.beginPath(); c.arc(mx, my, r, 0, 7);
  c.lineWidth = 9; c.strokeStyle = '#5b3413'; c.stroke();
  c.beginPath(); c.arc(mx, my, r - 6, 0, 7);
  c.lineWidth = 3; c.strokeStyle = '#ffd166'; c.stroke();
  c.beginPath();
  c.moveTo(mx + r * 0.7, my + r * 0.7); c.lineTo(mx + r * 1.18, my + r * 1.18);
  c.lineWidth = 17; c.lineCap = 'round'; c.strokeStyle = '#5b3413'; c.stroke();
  text(c, '2.1x', mx, my - r + 18, 17, '#7a1f1f', 'center');
}

function drawSidePanel(c, state) {
  rr(c, SIDE.x, SIDE.y, SIDE.w, SIDE.h, 16, '#fff3d6');
  rr(c, SIDE.x, SIDE.y, SIDE.w, 40, 16, '#a63d6e');
  text(c, "BISCUIT'S PLAN", SIDE.x + SIDE.w / 2, SIDE.y + 21, 19, '#ffffff', 'center');
  drawCatMascot(c, SIDE.x + 62, SIDE.y + 108, 104, state.combo >= 3 ? 'wink' : 'grin');
  text(c, 'BISCUIT', SIDE.x + 158, SIDE.y + 76, 21, '#5b3413', 'center');
  text(c, 'the muddler', SIDE.x + 158, SIDE.y + 99, 14, '#a63d6e', 'center', 700);
  const mood = state.phase === 'won' ? 'Caught me!' :
    state.combo >= 4 ? 'Too fast!' : state.combo >= 2 ? 'Hmm...' : 'Find them all!';
  rr(c, SIDE.x + 108, SIDE.y + 116, 106, 34, 12, '#ffffff');
  text(c, mood, SIDE.x + 161, SIDE.y + 134, 15, '#5b3413', 'center');

  // combo meter
  text(c, 'COMBO', SIDE.x + 18, SIDE.y + 178, 15, '#a63d6e', 'left');
  text(c, `x${Math.max(1, state.combo)}`, SIDE.x + SIDE.w - 18, SIDE.y + 178, 26, '#e63946', 'right');
  rr(c, SIDE.x + 18, SIDE.y + 192, SIDE.w - 36, 16, 8, '#e8d5ae');
  const fill = Math.min(1, state.combo / 8);
  if (fill > 0) rr(c, SIDE.x + 18, SIDE.y + 192, (SIDE.w - 36) * fill, 16, 8, '#fb8500');
  text(c, `BEST x${Math.max(1, state.bestCombo)} · MISSES ${state.misses}`, SIDE.x + SIDE.w / 2, SIDE.y + 226, 14, '#7a4416', 'center', 700);

  // found checklist as paw dots
  text(c, 'DIFFERENCES', SIDE.x + 18, SIDE.y + 254, 15, '#a63d6e', 'left');
  state.diffs.forEach((d, i) => {
    const x = SIDE.x + 30 + (i % 6) * 34, y = SIDE.y + 282 + Math.floor(i / 6) * 34;
    c.beginPath(); c.arc(x, y, 14, 0, 7);
    c.fillStyle = d.found ? '#2a9d8f' : '#e8d5ae'; c.fill();
    c.lineWidth = 2.5; c.strokeStyle = d.found ? '#14524c' : '#c9a86a'; c.stroke();
    text(c, d.found ? '✓' : '?', x, y + 1, 16, d.found ? '#ffffff' : '#a67c3d', 'center');
  });

  // scene stamp atlas: twelve stamps, earned ones in colour
  const stampY = SIDE.y + 282 + Math.ceil(state.diffs.length / 6) * 34 + 16;
  text(c, 'SCENE STAMPS', SIDE.x + 18, stampY, 15, '#a63d6e', 'left');
  SCENES.forEach((scene, i) => {
    const x = SIDE.x + 30 + (i % 6) * 34, y = stampY + 30 + Math.floor(i / 6) * 40;
    const earned = state.stamps.has(scene.id);
    const current = scene.id === state.scene.id;
    rr(c, x - 15, y - 17, 30, 34, 6, earned ? scene.wall : '#efe0c0');
    c.lineWidth = current ? 3.5 : 1.5;
    c.strokeStyle = current ? '#e63946' : '#c9a86a';
    c.beginPath(); c.roundRect(x - 15, y - 17, 30, 34, 6); c.stroke();
    text(c, earned ? '★' : String(i + 1), x, y + 1, 15, earned ? '#ffffff' : '#a67c3d', 'center');
  });
  text(c, `${state.stamps.size} / ${SCENES.length} STAMPS EARNED`, SIDE.x + SIDE.w / 2, SIDE.y + SIDE.h - 20, 14, '#7a4416', 'center', 700);
}

function drawBottomBar(c, state) {
  rr(c, 10, 608, W - 20, 102, 16, '#fff3d6');
  for (const b of state.buttons) {
    const off = b.disabled;
    rr(c, b.x, b.y, b.w, b.h, 14, off ? '#d8c49a' : b.color);
    rr(c, b.x, b.y, b.w, 8, 4, 'rgba(255,255,255,.45)');
    text(c, b.label, b.x + b.w / 2, b.y + b.h / 2 - 8, 19, off ? '#8a6d3d' : '#ffffff', 'center');
    text(c, b.sub, b.x + b.w / 2, b.y + b.h / 2 + 15, 13, off ? '#8a6d3d' : 'rgba(255,255,255,.9)', 'center', 700);
  }
  text(c, state.message, 26, 684, 15.5, '#5b3413', 'left', 700);
  text(c,
    `${LEVELS} LEVELS · ${SCENES.length} SCENES · ${TOTAL_PAIRS} TWIN PAIRS · ${TRICKS.length} CAT TRICKS · ${PROP_TYPES.length} PROP FRIENDS`,
    W - 26, 703, 13, '#a63d6e', 'right');
}

function drawOverlay(c, state) {
  c.fillStyle = 'rgba(43,22,8,.45)';
  c.fillRect(0, 86, 1030, 522);
  const won = state.phase === 'won';
  c.save(); c.translate(520, 336); c.rotate(-0.02);
  rr(c, -330, -118, 660, 236, 26, won ? '#2a9d8f' : '#e63946');
  c.lineWidth = 6; c.strokeStyle = '#fff6e8';
  c.beginPath(); c.roundRect(-330, -118, 660, 236, 26); c.stroke();
  drawCatMascot(c, -252, 6, 138, won ? 'grin' : 'wink');
  text(c, won ? 'PAWSOME! ALL FOUND!' : "TIME'S UP, BISCUIT WINS!", 78, -62, 38, '#ffffff', 'center');
  text(c, won
    ? `Level ${state.level} cleared with ${Math.ceil(state.timeLeft)}s to spare · +${state.lastBonus} bonus`
    : `${state.diffs.filter((d) => !d.found).length} differences stayed hidden in ${state.scene.name}`,
    78, -14, 19, '#fff6e8', 'center', 700);
  text(c, `SCORE ${state.score.toLocaleString('en-US')}   ·   BEST COMBO x${Math.max(1, state.bestCombo)}   ·   STAMPS ${state.stamps.size}/${SCENES.length}`,
    78, 26, 19, '#ffd166', 'center');
  text(c, won ? 'Press NEXT LEVEL below — Biscuit is already muddling it!' : 'Press TRY AGAIN below for a fresh pair.',
    78, 72, 17, '#ffffff', 'center', 700);
  c.restore();
}

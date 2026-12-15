// Every prop Biscuit can muddle, drawn with canvas shapes: big, round, faced
// and saturated so a twin picture reads at a glance and at thumbnail size.
// A prop is {type, x, y, s, color, accent, flip, pattern, rot}; pattern is
// 0 plain, 1 spots, 2 stripes, 3 star. The right picture re-draws the same
// list with a few props changed, which is exactly what the player hunts.

export const PALETTE = ['#e63946', '#f4842c', '#ffd166', '#7ac74f', '#2a9d8f', '#3a86ff',
  '#8338ec', '#ff5d8f', '#00b4d8', '#fb8500', '#90be6d', '#f372b5'];

function circle(c, x, y, r, fill) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = fill; c.fill(); }
function ellipse(c, x, y, rx, ry, fill) { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fillStyle = fill; c.fill(); }
function rect(c, x, y, w, h, r, fill) {
  c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = fill; c.fill();
}
function tri(c, x1, y1, x2, y2, x3, y3, fill) {
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.lineTo(x3, y3); c.closePath();
  c.fillStyle = fill; c.fill();
}
function line(c, x1, y1, x2, y2, w, stroke) {
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2);
  c.lineWidth = w; c.lineCap = 'round'; c.strokeStyle = stroke; c.stroke();
}
function face(c, x, y, s, happy = true) {
  circle(c, x - 0.16 * s, y - 0.05 * s, 0.055 * s, '#26221f');
  circle(c, x + 0.16 * s, y - 0.05 * s, 0.055 * s, '#26221f');
  circle(c, x - 0.14 * s, y - 0.08 * s, 0.02 * s, '#ffffff');
  circle(c, x + 0.18 * s, y - 0.08 * s, 0.02 * s, '#ffffff');
  c.beginPath();
  if (happy) c.arc(x, y + 0.08 * s, 0.16 * s, 0.15 * Math.PI, 0.85 * Math.PI);
  else c.arc(x, y + 0.3 * s, 0.14 * s, 1.15 * Math.PI, 1.85 * Math.PI);
  c.lineWidth = 0.045 * s; c.lineCap = 'round'; c.strokeStyle = '#26221f'; c.stroke();
  ellipse(c, x - 0.3 * s, y + 0.1 * s, 0.09 * s, 0.055 * s, 'rgba(255,110,140,.65)');
  ellipse(c, x + 0.3 * s, y + 0.1 * s, 0.09 * s, 0.055 * s, 'rgba(255,110,140,.65)');
}
function patternMarks(c, p, w, h) {
  if (!p.pattern) return;
  c.save();
  c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, 0.18 * p.s); c.clip();
  if (p.pattern === 1) {
    for (const [dx, dy] of [[-0.25, -0.2], [0.05, -0.32], [0.28, -0.05], [-0.12, 0.12], [0.2, 0.3], [-0.3, 0.32]])
      circle(c, dx * p.s, dy * p.s, 0.07 * p.s, p.accent);
  } else if (p.pattern === 2) {
    for (let i = -2; i <= 2; i++) rect(c, i * 0.22 * p.s - 0.05 * p.s, -h / 2, 0.1 * p.s, h, 0, p.accent);
  } else {
    starPath(c, 0, 0, 0.26 * p.s, 0.12 * p.s); c.fillStyle = p.accent; c.fill();
  }
  c.restore();
}
function starPath(c, x, y, outer, inner) {
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? inner : outer, a = -Math.PI / 2 + i * Math.PI / 5;
    const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r;
    i ? c.lineTo(px, py) : c.moveTo(px, py);
  }
  c.closePath();
}

const DRAW = {
  cake(c, p) {
    rect(c, -0.42 * p.s, 0.02 * p.s, 0.84 * p.s, 0.4 * p.s, 0.08 * p.s, p.color);
    rect(c, -0.34 * p.s, -0.3 * p.s, 0.68 * p.s, 0.34 * p.s, 0.08 * p.s, p.accent);
    for (let i = 0; i < 5; i++) circle(c, (-0.28 + i * 0.14) * p.s, -0.3 * p.s, 0.07 * p.s, '#fff6e8');
    circle(c, 0, -0.46 * p.s, 0.11 * p.s, '#e63946');
    line(c, 0, -0.52 * p.s, 0.08 * p.s, -0.66 * p.s, 0.035 * p.s, '#2e7d32');
    face(c, 0, 0.16 * p.s, p.s * 0.8);
  },
  cupcake(c, p) {
    tri(c, -0.34 * p.s, 0.42 * p.s, 0.34 * p.s, 0.42 * p.s, 0.24 * p.s, -0.05 * p.s, p.accent);
    tri(c, -0.34 * p.s, 0.42 * p.s, -0.24 * p.s, -0.05 * p.s, 0.24 * p.s, -0.05 * p.s, p.accent);
    circle(c, -0.2 * p.s, -0.14 * p.s, 0.2 * p.s, p.color);
    circle(c, 0.2 * p.s, -0.14 * p.s, 0.2 * p.s, p.color);
    circle(c, 0, -0.3 * p.s, 0.23 * p.s, p.color);
    circle(c, 0, -0.52 * p.s, 0.09 * p.s, '#e63946');
    face(c, 0, -0.16 * p.s, p.s * 0.72);
  },
  jar(c, p) {
    rect(c, -0.32 * p.s, -0.34 * p.s, 0.64 * p.s, 0.78 * p.s, 0.14 * p.s, 'rgba(255,255,255,.55)');
    rect(c, -0.27 * p.s, -0.05 * p.s, 0.54 * p.s, 0.44 * p.s, 0.1 * p.s, p.color);
    patternMarks(c, p, 0.54 * p.s, 0.44 * p.s);
    rect(c, -0.36 * p.s, -0.48 * p.s, 0.72 * p.s, 0.16 * p.s, 0.06 * p.s, p.accent);
    circle(c, -0.14 * p.s, 0.14 * p.s, 0.09 * p.s, '#ffffff');
    circle(c, 0.16 * p.s, 0.26 * p.s, 0.07 * p.s, '#ffffff');
    face(c, 0, -0.16 * p.s, p.s * 0.66);
  },
  bread(c, p) {
    ellipse(c, 0, 0.05 * p.s, 0.46 * p.s, 0.34 * p.s, p.color);
    ellipse(c, 0, -0.12 * p.s, 0.4 * p.s, 0.26 * p.s, p.accent);
    for (let i = -1; i <= 1; i++) line(c, i * 0.2 * p.s - 0.06 * p.s, -0.3 * p.s, i * 0.2 * p.s + 0.06 * p.s, -0.14 * p.s, 0.05 * p.s, '#fff3d6');
    face(c, 0, 0.12 * p.s, p.s * 0.8);
  },
  teapot(c, p) {
    ellipse(c, 0, 0.12 * p.s, 0.4 * p.s, 0.34 * p.s, p.color);
    patternMarks(c, p, 0.7 * p.s, 0.55 * p.s);
    tri(c, -0.36 * p.s, 0.05 * p.s, -0.62 * p.s, -0.22 * p.s, -0.3 * p.s, -0.18 * p.s, p.accent);
    c.beginPath(); c.arc(0.42 * p.s, 0.1 * p.s, 0.2 * p.s, -1.2, 1.2);
    c.lineWidth = 0.09 * p.s; c.strokeStyle = p.accent; c.stroke();
    circle(c, 0, -0.28 * p.s, 0.1 * p.s, p.accent);
    face(c, 0, 0.1 * p.s, p.s * 0.8);
  },
  cup(c, p) {
    rect(c, -0.3 * p.s, -0.22 * p.s, 0.6 * p.s, 0.58 * p.s, 0.09 * p.s, p.color);
    patternMarks(c, p, 0.6 * p.s, 0.58 * p.s);
    ellipse(c, 0, -0.22 * p.s, 0.3 * p.s, 0.09 * p.s, '#6f4518');
    c.beginPath(); c.arc(0.38 * p.s, 0.05 * p.s, 0.16 * p.s, -1.2, 1.2);
    c.lineWidth = 0.08 * p.s; c.strokeStyle = p.accent; c.stroke();
    line(c, -0.1 * p.s, -0.42 * p.s, -0.04 * p.s, -0.58 * p.s, 0.045 * p.s, 'rgba(255,255,255,.9)');
    line(c, 0.12 * p.s, -0.42 * p.s, 0.18 * p.s, -0.58 * p.s, 0.045 * p.s, 'rgba(255,255,255,.9)');
    face(c, 0, 0.05 * p.s, p.s * 0.72);
  },
  clock(c, p) {
    circle(c, 0, 0, 0.44 * p.s, p.accent);
    circle(c, 0, 0, 0.37 * p.s, '#fff8ea');
    for (let i = 0; i < 12; i++) {
      const a = i * Math.PI / 6;
      circle(c, Math.cos(a) * 0.3 * p.s, Math.sin(a) * 0.3 * p.s, 0.028 * p.s, p.color);
    }
    line(c, 0, 0, 0.14 * p.s, -0.2 * p.s, 0.06 * p.s, '#26221f');
    line(c, 0, 0, -0.24 * p.s, 0.08 * p.s, 0.045 * p.s, '#26221f');
    circle(c, 0, 0, 0.05 * p.s, p.color);
    circle(c, -0.3 * p.s, -0.42 * p.s, 0.11 * p.s, p.color);
    circle(c, 0.3 * p.s, -0.42 * p.s, 0.11 * p.s, p.color);
  },
  plant(c, p) {
    tri(c, -0.3 * p.s, 0.44 * p.s, 0.3 * p.s, 0.44 * p.s, 0.22 * p.s, 0.02 * p.s, p.accent);
    tri(c, -0.3 * p.s, 0.44 * p.s, -0.22 * p.s, 0.02 * p.s, 0.22 * p.s, 0.02 * p.s, p.accent);
    rect(c, -0.34 * p.s, -0.08 * p.s, 0.68 * p.s, 0.14 * p.s, 0.05 * p.s, p.color);
    for (const a of [-0.9, -0.45, 0, 0.45, 0.9]) {
      const x = Math.sin(a) * 0.34 * p.s, y = -0.12 * p.s - Math.cos(a) * 0.34 * p.s;
      ellipse(c, x, y, 0.13 * p.s, 0.2 * p.s, p.color);
    }
    face(c, 0, 0.22 * p.s, p.s * 0.66);
  },
  cat(c, p) {
    tri(c, -0.36 * p.s, -0.18 * p.s, -0.4 * p.s, -0.58 * p.s, -0.08 * p.s, -0.38 * p.s, p.color);
    tri(c, 0.36 * p.s, -0.18 * p.s, 0.4 * p.s, -0.58 * p.s, 0.08 * p.s, -0.38 * p.s, p.color);
    tri(c, -0.3 * p.s, -0.28 * p.s, -0.32 * p.s, -0.48 * p.s, -0.16 * p.s, -0.36 * p.s, '#ffb3c6');
    tri(c, 0.3 * p.s, -0.28 * p.s, 0.32 * p.s, -0.48 * p.s, 0.16 * p.s, -0.36 * p.s, '#ffb3c6');
    circle(c, 0, 0, 0.42 * p.s, p.color);
    ellipse(c, 0, 0.18 * p.s, 0.2 * p.s, 0.14 * p.s, '#fff6e8');
    for (let i = -1; i <= 1; i++) line(c, i * 0.13 * p.s, -0.42 * p.s, i * 0.13 * p.s, -0.3 * p.s, 0.045 * p.s, p.accent);
    face(c, 0, -0.02 * p.s, p.s);
    tri(c, -0.05 * p.s, 0.1 * p.s, 0.05 * p.s, 0.1 * p.s, 0, 0.17 * p.s, '#e63946');
    line(c, -0.24 * p.s, 0.12 * p.s, -0.52 * p.s, 0.06 * p.s, 0.03 * p.s, '#26221f');
    line(c, 0.24 * p.s, 0.12 * p.s, 0.52 * p.s, 0.06 * p.s, 0.03 * p.s, '#26221f');
  },
  lantern(c, p) {
    line(c, 0, -0.62 * p.s, 0, -0.42 * p.s, 0.04 * p.s, '#26221f');
    ellipse(c, 0, 0, 0.36 * p.s, 0.44 * p.s, p.color);
    for (const dx of [-0.2, 0, 0.2]) {
      c.beginPath(); c.ellipse(dx * p.s * 0.4, 0, Math.abs(dx) * p.s + 0.05 * p.s, 0.44 * p.s, 0, 0, 7);
      c.lineWidth = 0.035 * p.s; c.strokeStyle = p.accent; c.stroke();
    }
    rect(c, -0.2 * p.s, -0.5 * p.s, 0.4 * p.s, 0.1 * p.s, 0.04 * p.s, p.accent);
    rect(c, -0.2 * p.s, 0.4 * p.s, 0.4 * p.s, 0.1 * p.s, 0.04 * p.s, p.accent);
    line(c, 0, 0.5 * p.s, 0, 0.66 * p.s, 0.05 * p.s, p.accent);
    face(c, 0, 0, p.s * 0.8);
  },
  candy(c, p) {
    tri(c, -0.28 * p.s, 0, -0.6 * p.s, -0.26 * p.s, -0.6 * p.s, 0.26 * p.s, p.accent);
    tri(c, 0.28 * p.s, 0, 0.6 * p.s, -0.26 * p.s, 0.6 * p.s, 0.26 * p.s, p.accent);
    circle(c, 0, 0, 0.34 * p.s, p.color);
    c.beginPath(); c.arc(0, 0, 0.2 * p.s, 0.4, 2.6);
    c.lineWidth = 0.09 * p.s; c.strokeStyle = '#ffffff'; c.stroke();
    c.beginPath(); c.arc(0, 0, 0.2 * p.s, 3.5, 5.7);
    c.lineWidth = 0.09 * p.s; c.strokeStyle = '#ffffff'; c.stroke();
    face(c, 0, 0, p.s * 0.7);
  },
  star(c, p) {
    starPath(c, 0, 0, 0.52 * p.s, 0.26 * p.s);
    c.fillStyle = p.color; c.fill();
    c.lineWidth = 0.05 * p.s; c.strokeStyle = p.accent; c.stroke();
    face(c, 0, 0.02 * p.s, p.s * 0.8);
  },
};

Object.assign(DRAW, {
  boat(c, p) {
    line(c, 0, -0.55 * p.s, 0, 0.18 * p.s, 0.05 * p.s, '#6e4520');
    tri(c, 0.04 * p.s, -0.55 * p.s, 0.04 * p.s, 0.05 * p.s, 0.44 * p.s, 0.05 * p.s, p.color);
    tri(c, -0.04 * p.s, -0.42 * p.s, -0.04 * p.s, 0.05 * p.s, -0.36 * p.s, 0.05 * p.s, p.accent);
    tri(c, -0.52 * p.s, 0.16 * p.s, 0.52 * p.s, 0.16 * p.s, 0.34 * p.s, 0.46 * p.s, p.accent);
    tri(c, -0.52 * p.s, 0.16 * p.s, -0.34 * p.s, 0.46 * p.s, 0.34 * p.s, 0.46 * p.s, p.accent);
    face(c, 0, 0.28 * p.s, p.s * 0.62);
  },
  fish(c, p) {
    ellipse(c, -0.05 * p.s, 0, 0.42 * p.s, 0.28 * p.s, p.color);
    tri(c, 0.3 * p.s, 0, 0.62 * p.s, -0.3 * p.s, 0.62 * p.s, 0.3 * p.s, p.accent);
    patternMarks(c, p, 0.6 * p.s, 0.44 * p.s);
    ellipse(c, -0.02 * p.s, 0.16 * p.s, 0.16 * p.s, 0.1 * p.s, p.accent);
    circle(c, -0.28 * p.s, -0.08 * p.s, 0.07 * p.s, '#ffffff');
    circle(c, -0.28 * p.s, -0.08 * p.s, 0.04 * p.s, '#26221f');
    c.beginPath(); c.arc(-0.4 * p.s, 0.08 * p.s, 0.09 * p.s, -0.6, 1.4);
    c.lineWidth = 0.04 * p.s; c.strokeStyle = '#26221f'; c.stroke();
    circle(c, -0.52 * p.s, -0.34 * p.s, 0.06 * p.s, 'rgba(255,255,255,.85)');
    circle(c, -0.62 * p.s, -0.5 * p.s, 0.045 * p.s, 'rgba(255,255,255,.85)');
  },
  shell(c, p) {
    c.beginPath(); c.arc(0, 0.18 * p.s, 0.44 * p.s, Math.PI, 0); c.closePath();
    c.fillStyle = p.color; c.fill();
    for (let i = 0; i <= 4; i++) {
      const a = Math.PI + i * Math.PI / 4;
      line(c, 0, 0.18 * p.s, Math.cos(a) * 0.44 * p.s, 0.18 * p.s + Math.sin(a) * 0.44 * p.s, 0.04 * p.s, p.accent);
    }
    rect(c, -0.46 * p.s, 0.14 * p.s, 0.92 * p.s, 0.14 * p.s, 0.06 * p.s, p.accent);
    face(c, 0, -0.02 * p.s, p.s * 0.72);
  },
  hat(c, p) {
    ellipse(c, 0, 0.26 * p.s, 0.52 * p.s, 0.14 * p.s, p.accent);
    rect(c, -0.3 * p.s, -0.34 * p.s, 0.6 * p.s, 0.6 * p.s, 0.1 * p.s, p.color);
    patternMarks(c, p, 0.6 * p.s, 0.6 * p.s);
    rect(c, -0.3 * p.s, 0.08 * p.s, 0.6 * p.s, 0.16 * p.s, 0.04 * p.s, p.accent);
    starPath(c, 0, 0.16 * p.s, 0.09 * p.s, 0.045 * p.s); c.fillStyle = '#ffd166'; c.fill();
    face(c, 0, -0.14 * p.s, p.s * 0.66);
  },
  bird(c, p) {
    ellipse(c, 0, 0.05 * p.s, 0.38 * p.s, 0.34 * p.s, p.color);
    ellipse(c, 0, 0.2 * p.s, 0.24 * p.s, 0.18 * p.s, '#fff6e8');
    ellipse(c, -0.34 * p.s, 0.08 * p.s, 0.14 * p.s, 0.24 * p.s, p.accent);
    ellipse(c, 0.34 * p.s, 0.08 * p.s, 0.14 * p.s, 0.24 * p.s, p.accent);
    tri(c, -0.08 * p.s, -0.02 * p.s, 0.08 * p.s, -0.02 * p.s, 0, 0.12 * p.s, '#fb8500');
    line(c, 0, -0.3 * p.s, -0.1 * p.s, -0.52 * p.s, 0.05 * p.s, p.accent);
    line(c, 0.05 * p.s, -0.3 * p.s, 0.14 * p.s, -0.5 * p.s, 0.05 * p.s, p.accent);
    face(c, 0, -0.14 * p.s, p.s * 0.8);
    line(c, -0.12 * p.s, 0.4 * p.s, -0.12 * p.s, 0.52 * p.s, 0.04 * p.s, '#fb8500');
    line(c, 0.12 * p.s, 0.4 * p.s, 0.12 * p.s, 0.52 * p.s, 0.04 * p.s, '#fb8500');
  },
  flag(c, p) {
    line(c, -0.3 * p.s, -0.55 * p.s, -0.3 * p.s, 0.55 * p.s, 0.055 * p.s, '#6e4520');
    c.beginPath();
    c.moveTo(-0.3 * p.s, -0.55 * p.s);
    c.quadraticCurveTo(0.1 * p.s, -0.68 * p.s, 0.52 * p.s, -0.44 * p.s);
    c.quadraticCurveTo(0.1 * p.s, -0.24 * p.s, -0.3 * p.s, -0.12 * p.s);
    c.closePath(); c.fillStyle = p.color; c.fill();
    starPath(c, 0.08 * p.s, -0.4 * p.s, 0.13 * p.s, 0.06 * p.s); c.fillStyle = p.accent; c.fill();
    circle(c, -0.3 * p.s, -0.6 * p.s, 0.07 * p.s, '#ffd166');
  },
  flower(c, p) {
    line(c, 0, 0.1 * p.s, 0, 0.55 * p.s, 0.06 * p.s, '#2e7d32');
    ellipse(c, -0.16 * p.s, 0.34 * p.s, 0.16 * p.s, 0.08 * p.s, '#43aa4a');
    ellipse(c, 0.16 * p.s, 0.44 * p.s, 0.16 * p.s, 0.08 * p.s, '#43aa4a');
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3;
      ellipse(c, Math.cos(a) * 0.26 * p.s, -0.18 * p.s + Math.sin(a) * 0.26 * p.s, 0.17 * p.s, 0.17 * p.s, p.color);
    }
    circle(c, 0, -0.18 * p.s, 0.2 * p.s, p.accent);
    face(c, 0, -0.2 * p.s, p.s * 0.62);
  },
  mushroom(c, p) {
    rect(c, -0.18 * p.s, -0.02 * p.s, 0.36 * p.s, 0.46 * p.s, 0.12 * p.s, '#fff3d6');
    c.beginPath(); c.arc(0, 0.02 * p.s, 0.48 * p.s, Math.PI, 0); c.closePath();
    c.fillStyle = p.color; c.fill();
    for (const [dx, dy, r] of [[-0.26, -0.2, 0.09], [0.05, -0.34, 0.11], [0.3, -0.14, 0.08], [-0.05, -0.12, 0.06]])
      circle(c, dx * p.s, dy * p.s, r * p.s, '#ffffff');
    face(c, 0, 0.18 * p.s, p.s * 0.66);
  },
  bee(c, p) {
    ellipse(c, -0.2 * p.s, -0.3 * p.s, 0.24 * p.s, 0.13 * p.s, 'rgba(255,255,255,.85)');
    ellipse(c, 0.2 * p.s, -0.3 * p.s, 0.24 * p.s, 0.13 * p.s, 'rgba(255,255,255,.85)');
    ellipse(c, 0, 0.05 * p.s, 0.4 * p.s, 0.32 * p.s, p.color);
    rect(c, -0.16 * p.s, -0.24 * p.s, 0.13 * p.s, 0.58 * p.s, 0.05 * p.s, '#26221f');
    rect(c, 0.1 * p.s, -0.24 * p.s, 0.13 * p.s, 0.58 * p.s, 0.05 * p.s, '#26221f');
    tri(c, 0.38 * p.s, 0.05 * p.s, 0.58 * p.s, 0.12 * p.s, 0.38 * p.s, 0.2 * p.s, '#26221f');
    face(c, -0.2 * p.s, 0.02 * p.s, p.s * 0.66);
  },
  balloon(c, p) {
    ellipse(c, 0, -0.14 * p.s, 0.36 * p.s, 0.44 * p.s, p.color);
    patternMarks(c, p, 0.62 * p.s, 0.8 * p.s);
    ellipse(c, -0.14 * p.s, -0.34 * p.s, 0.09 * p.s, 0.16 * p.s, 'rgba(255,255,255,.55)');
    tri(c, -0.07 * p.s, 0.3 * p.s, 0.07 * p.s, 0.3 * p.s, 0, 0.42 * p.s, p.accent);
    c.beginPath(); c.moveTo(0, 0.42 * p.s);
    c.quadraticCurveTo(0.16 * p.s, 0.56 * p.s, 0, 0.72 * p.s);
    c.lineWidth = 0.035 * p.s; c.strokeStyle = '#26221f'; c.stroke();
    face(c, 0, -0.14 * p.s, p.s * 0.8);
  },
  rocket(c, p) {
    tri(c, -0.24 * p.s, 0.2 * p.s, -0.5 * p.s, 0.52 * p.s, -0.18 * p.s, 0.48 * p.s, p.accent);
    tri(c, 0.24 * p.s, 0.2 * p.s, 0.5 * p.s, 0.52 * p.s, 0.18 * p.s, 0.48 * p.s, p.accent);
    c.beginPath();
    c.moveTo(0, -0.62 * p.s);
    c.quadraticCurveTo(0.34 * p.s, -0.3 * p.s, 0.3 * p.s, 0.34 * p.s);
    c.lineTo(-0.3 * p.s, 0.34 * p.s);
    c.quadraticCurveTo(-0.34 * p.s, -0.3 * p.s, 0, -0.62 * p.s);
    c.fillStyle = p.color; c.fill();
    circle(c, 0, -0.12 * p.s, 0.17 * p.s, '#caf0f8');
    circle(c, 0, -0.12 * p.s, 0.17 * p.s, 'transparent');
    c.beginPath(); c.arc(0, -0.12 * p.s, 0.17 * p.s, 0, 7);
    c.lineWidth = 0.05 * p.s; c.strokeStyle = p.accent; c.stroke();
    face(c, 0, -0.14 * p.s, p.s * 0.5);
    tri(c, -0.14 * p.s, 0.36 * p.s, 0.14 * p.s, 0.36 * p.s, 0, 0.66 * p.s, '#fb8500');
    tri(c, -0.07 * p.s, 0.36 * p.s, 0.07 * p.s, 0.36 * p.s, 0, 0.56 * p.s, '#ffd166');
  },
  book(c, p) {
    rect(c, -0.34 * p.s, -0.44 * p.s, 0.68 * p.s, 0.88 * p.s, 0.07 * p.s, p.color);
    patternMarks(c, p, 0.68 * p.s, 0.88 * p.s);
    rect(c, -0.34 * p.s, -0.44 * p.s, 0.13 * p.s, 0.88 * p.s, 0.05 * p.s, p.accent);
    rect(c, -0.1 * p.s, -0.3 * p.s, 0.34 * p.s, 0.2 * p.s, 0.03 * p.s, '#fff8ea');
    starPath(c, 0.07 * p.s, -0.2 * p.s, 0.08 * p.s, 0.04 * p.s); c.fillStyle = p.accent; c.fill();
    face(c, 0.05 * p.s, 0.16 * p.s, p.s * 0.7);
  },
  key(c, p) {
    circle(c, -0.28 * p.s, -0.24 * p.s, 0.24 * p.s, p.color);
    circle(c, -0.28 * p.s, -0.24 * p.s, 0.12 * p.s, '#fff8ea');
    line(c, -0.12 * p.s, -0.08 * p.s, 0.44 * p.s, 0.48 * p.s, 0.13 * p.s, p.color);
    line(c, 0.24 * p.s, 0.28 * p.s, 0.44 * p.s, 0.14 * p.s, 0.1 * p.s, p.accent);
    line(c, 0.4 * p.s, 0.44 * p.s, 0.58 * p.s, 0.3 * p.s, 0.1 * p.s, p.accent);
    face(c, -0.28 * p.s, -0.26 * p.s, p.s * 0.44);
  },
  candle(c, p) {
    rect(c, -0.2 * p.s, -0.1 * p.s, 0.4 * p.s, 0.56 * p.s, 0.07 * p.s, p.color);
    patternMarks(c, p, 0.4 * p.s, 0.56 * p.s);
    ellipse(c, 0, -0.1 * p.s, 0.2 * p.s, 0.07 * p.s, '#fff8ea');
    ellipse(c, 0, -0.34 * p.s, 0.11 * p.s, 0.2 * p.s, '#ffd166');
    ellipse(c, 0, -0.3 * p.s, 0.055 * p.s, 0.11 * p.s, '#fb8500');
    face(c, 0, 0.16 * p.s, p.s * 0.66);
  },
  snowman(c, p) {
    circle(c, 0, 0.28 * p.s, 0.34 * p.s, '#ffffff');
    circle(c, 0, -0.22 * p.s, 0.26 * p.s, '#ffffff');
    rect(c, -0.26 * p.s, -0.02 * p.s, 0.52 * p.s, 0.13 * p.s, 0.05 * p.s, p.color);
    rect(c, 0.14 * p.s, 0.06 * p.s, 0.13 * p.s, 0.3 * p.s, 0.05 * p.s, p.color);
    tri(c, 0, -0.22 * p.s, 0.3 * p.s, -0.16 * p.s, 0, -0.12 * p.s, '#fb8500');
    circle(c, 0, 0.24 * p.s, 0.045 * p.s, '#26221f');
    circle(c, 0, 0.4 * p.s, 0.045 * p.s, '#26221f');
    line(c, -0.3 * p.s, 0.14 * p.s, -0.56 * p.s, -0.08 * p.s, 0.045 * p.s, '#6e4520');
    line(c, 0.3 * p.s, 0.14 * p.s, 0.56 * p.s, -0.08 * p.s, 0.045 * p.s, '#6e4520');
    face(c, -0.05 * p.s, -0.3 * p.s, p.s * 0.66);
  },
  tree(c, p) {
    rect(c, -0.09 * p.s, 0.3 * p.s, 0.18 * p.s, 0.24 * p.s, 0.04 * p.s, '#6e4520');
    tri(c, -0.44 * p.s, 0.36 * p.s, 0.44 * p.s, 0.36 * p.s, 0, -0.1 * p.s, p.color);
    tri(c, -0.36 * p.s, 0.08 * p.s, 0.36 * p.s, 0.08 * p.s, 0, -0.38 * p.s, p.color);
    tri(c, -0.27 * p.s, -0.18 * p.s, 0.27 * p.s, -0.18 * p.s, 0, -0.62 * p.s, p.color);
    for (const [dx, dy] of [[-0.2, 0.2], [0.16, 0.26], [0, -0.02], [-0.12, -0.24], [0.14, -0.14]])
      circle(c, dx * p.s, dy * p.s, 0.055 * p.s, p.accent);
    starPath(c, 0, -0.66 * p.s, 0.11 * p.s, 0.055 * p.s); c.fillStyle = '#ffd166'; c.fill();
    face(c, 0, 0.14 * p.s, p.s * 0.6);
  },
});

export const PROP_TYPES = Object.keys(DRAW);

export function drawProp(c, p) {
  const draw = DRAW[p.type] || DRAW.star;
  c.save();
  c.translate(p.x, p.y);
  if (p.rot) c.rotate(p.rot);
  if (p.flip) c.scale(-1, 1);
  // soft drop shadow so every prop sits in the scene instead of floating
  c.save();
  c.translate(0, 0.52 * p.s);
  c.beginPath(); c.ellipse(0, 0, 0.4 * p.s, 0.09 * p.s, 0, 0, 7);
  c.fillStyle = 'rgba(40,20,5,.22)'; c.fill();
  c.restore();
  draw(c, p);
  c.restore();
}

export function drawCatMascot(c, x, y, s, mood = 'grin') {
  drawProp(c, { type: 'cat', x, y, s, color: '#f4842c', accent: '#b3541e', flip: false, pattern: 0, rot: 0 });
  // a teal bow tie, Biscuit's signature
  c.save(); c.translate(x, y + 0.46 * s);
  tri(c, 0, 0, -0.3 * s, -0.16 * s, -0.3 * s, 0.16 * s, '#2a9d8f');
  tri(c, 0, 0, 0.3 * s, -0.16 * s, 0.3 * s, 0.16 * s, '#2a9d8f');
  circle(c, 0, 0, 0.09 * s, '#14524c');
  c.restore();
  if (mood === 'wink') {
    c.save(); c.translate(x, y);
    line(c, 0.08 * s, -0.05 * s, 0.24 * s, -0.05 * s, 0.05 * s, '#26221f');
    c.restore();
  }
}

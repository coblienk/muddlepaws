// Procedural WebAudio sounds: no audio files, everything is oscillators.
// A find pops and chirps up with the combo, a miss thuds, Biscuit meows.

let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.16, slideTo = null, delay = 0) {
  if (muted || !ensure()) return;
  const t = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  amp.gain.setValueAtTime(gain, t);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(amp).connect(ctx.destination);
  osc.start(t); osc.stop(t + dur + 0.02);
}

export function playFind(combo) {
  const base = 520 + Math.min(combo, 8) * 60;
  tone(base, 0.14, 'triangle', 0.2, base * 1.5);
  tone(base * 2, 0.2, 'sine', 0.12, null, 0.05);
}
export function playMiss() {
  tone(160, 0.22, 'square', 0.07, 90);
}
export function playHint() {
  tone(880, 0.3, 'sine', 0.1, 1320);
  tone(1320, 0.35, 'sine', 0.07, null, 0.12);
}
export function playMeow() {
  tone(620, 0.32, 'sawtooth', 0.045, 940);
  tone(940, 0.28, 'sawtooth', 0.04, 520, 0.3);
}
export function playWin() {
  [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.34, 'triangle', 0.16, null, i * 0.11));
  playMeow();
}
export function playLose() {
  [392, 330, 262, 196].forEach((f, i) => tone(f, 0.32, 'triangle', 0.13, null, i * 0.14));
}
export function playClick() {
  tone(700, 0.07, 'triangle', 0.08, 900);
}

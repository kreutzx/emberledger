// Synthesized WebAudio sound: no audio files, everything is oscillators + noise.
let ctx = null;
let muted = false;
export function setMuted(v) { muted = v; }
export function isMuted() { return muted; }
function ac() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type = 'sine', gain = 0.12, slide = 0, delay = 0) {
  if (muted) return;
  const c = ac(); if (!c) return;
  const t = c.currentTime + delay;
  const o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(c.destination);
  o.start(t); o.stop(t + dur + 0.02);
}
function noise(dur, gain = 0.08, delay = 0) {
  if (muted) return;
  const c = ac(); if (!c) return;
  const t = c.currentTime + delay;
  const len = Math.floor(c.sampleRate * dur);
  const buf = c.createBuffer(1, len, c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = c.createBufferSource(); src.buffer = buf;
  const g = c.createGain(); g.gain.value = gain;
  const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 900;
  src.connect(f).connect(g).connect(c.destination);
  src.start(t);
}
export const sfx = {
  click: () => tone(660, 0.06, 'triangle', 0.06),
  card: () => { noise(0.12, 0.05); tone(440, 0.08, 'triangle', 0.05, 220); },
  hit: () => { noise(0.16, 0.14); tone(140, 0.18, 'sawtooth', 0.1, -70); },
  block: () => tone(300, 0.12, 'square', 0.05, 120),
  hurt: () => tone(220, 0.25, 'sawtooth', 0.12, -120),
  gold: () => { tone(1180, 0.09, 'sine', 0.08); tone(1560, 0.14, 'sine', 0.08, 0, 0.07); },
  potion: () => tone(520, 0.3, 'sine', 0.09, 420),
  ember: () => { noise(0.35, 0.1); tone(180, 0.35, 'sawtooth', 0.06, 260); },
  win: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.35, 'triangle', 0.1, 0, i * 0.13)),
  lose: () => [392, 330, 262, 196].forEach((f, i) => tone(f, 0.4, 'triangle', 0.1, 0, i * 0.16)),
  turn: () => tone(392, 0.1, 'triangle', 0.06, 98),
};

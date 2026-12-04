// Sons gerados na hora (sem arquivos): rasgar o pack e revelar carta, mais forte quanto mais rara.
const KEY = 'montinho:som';
let ctx = null;

export function soundOn() { try { return localStorage.getItem(KEY) !== '0'; } catch { return true; } }
export function setSound(on) { try { localStorage.setItem(KEY, on ? '1' : '0'); } catch {} }

function ac() {
  if (!soundOn()) return null;
  try {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  } catch { return null; }
}

function tone(a, freq, at, dur, { type = 'sine', vol = 0.18, slide = 0 } = {}) {
  const o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, a.currentTime + at);
  if (slide) o.frequency.exponentialRampToValueAtTime(freq * slide, a.currentTime + at + dur);
  g.gain.setValueAtTime(0.0001, a.currentTime + at);
  g.gain.exponentialRampToValueAtTime(vol, a.currentTime + at + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + at + dur);
  o.connect(g).connect(a.destination); o.start(a.currentTime + at); o.stop(a.currentTime + at + dur + 0.05);
}

export function sfxTear() {
  const a = ac(); if (!a) return;
  const len = Math.floor(a.sampleRate * 0.35), buf = a.createBuffer(1, len, a.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2);
  const src = a.createBufferSource(); src.buffer = buf;
  const f = a.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 2600; f.Q.value = 0.8;
  const g = a.createGain(); g.gain.value = 0.35;
  src.connect(f).connect(g).connect(a.destination); src.start();
}

// rk: 0 comum, 1 rara, 2 épica, 3 lendária, 4 holo
const NOTES = [[523], [587, 784], [659, 880, 1047], [523, 659, 784, 1047], [523, 659, 784, 1047, 1319, 1568]];
export function sfxReveal(rk) {
  const a = ac(); if (!a) return;
  if (rk <= 0) return tone(a, 420, 0, 0.09, { type: 'triangle', vol: 0.12, slide: 1.4 });
  NOTES[Math.min(rk, 4)].forEach((f, i) => tone(a, f, i * 0.08, rk >= 3 ? 0.5 : 0.25, { type: rk >= 4 ? 'triangle' : 'sine', vol: rk >= 3 ? 0.2 : 0.15 }));
  if (rk >= 4) [1568, 2093, 2637].forEach((f, i) => tone(a, f, 0.5 + i * 0.06, 0.6, { vol: 0.08 }));
}

export function sfxQuiz(ok) {
  const a = ac(); if (!a) return;
  if (ok) { tone(a, 784, 0, 0.12); tone(a, 1047, 0.09, 0.2); }
  else tone(a, 220, 0, 0.25, { type: 'square', vol: 0.06, slide: 0.7 });
}

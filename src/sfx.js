// Synthesized sound effects (Web Audio, no files). Respects the mute toggle.
import { isMuted } from './audio.js';

let ctx = null;
let out = null;
let noiseBuffer = null;

function audio() {
  if (!ctx) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    ctx = new Ctx();
    out = ctx.createGain();
    out.gain.value = 0.5;
    out.connect(ctx.destination);
    // One second of white noise, reused for whooshes and impacts.
    noiseBuffer = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

// Gain envelope: quick attack, exponential decay.
function envelope(start, peak, attack, decay) {
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(peak, start + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + attack + decay);
  gain.connect(out);
  return gain;
}

function tone({ type = 'sine', from, to = from, at = 0, attack = 0.005, decay = 0.15, peak = 0.3 }) {
  const start = ctx.currentTime + at;
  const osc = ctx.createOscillator();
  osc.type = type;
  osc.frequency.setValueAtTime(from, start);
  if (to !== from) osc.frequency.exponentialRampToValueAtTime(to, start + attack + decay);
  osc.connect(envelope(start, peak, attack, decay));
  osc.start(start);
  osc.stop(start + attack + decay + 0.05);
}

function noise({ filter = 'bandpass', from, to = from, q = 1, at = 0, attack = 0.01, decay = 0.3, peak = 0.3 }) {
  const start = ctx.currentTime + at;
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer;
  src.loop = true;
  const biquad = ctx.createBiquadFilter();
  biquad.type = filter;
  biquad.Q.value = q;
  biquad.frequency.setValueAtTime(from, start);
  if (to !== from) biquad.frequency.exponentialRampToValueAtTime(to, start + attack + decay);
  src.connect(biquad);
  biquad.connect(envelope(start, peak, attack, decay));
  src.start(start);
  src.stop(start + attack + decay + 0.05);
}

function play(fn) {
  return (...args) => {
    if (isMuted() || !audio()) return;
    fn(...args);
  };
}

export const sfx = {
  // Title screen button.
  // A blade drawn and ringing: a fast swish, a bright scrape, then
  // inharmonic metal partials that ring out ("shink").
  start: play(() => {
    noise({ from: 1200, to: 7000, q: 1.4, attack: 0.05, decay: 0.12, peak: 0.22 });
    noise({ filter: 'highpass', from: 5000, to: 9000, at: 0.05, attack: 0.004, decay: 0.3, peak: 0.14 });
    [2350, 3290, 4610, 6020, 7480].forEach((f, i) =>
      tone({ type: 'sine', from: f * 0.96, to: f, at: 0.055, attack: 0.002, decay: 1.1 - i * 0.12, peak: 0.07 - i * 0.008 }),
    );
    tone({ type: 'triangle', from: 1175, to: 1245, at: 0.055, attack: 0.002, decay: 0.7, peak: 0.06 });
  }),

  // Team wheel turns one notch.
  scroll: play(() => {
    noise({ from: 2400, to: 900, q: 4, attack: 0.004, decay: 0.07, peak: 0.25 });
    tone({ type: 'triangle', from: 320, to: 220, decay: 0.06, peak: 0.12 });
  }),

  // Team opens (rising whoosh) or closes (falling whoosh).
  open: play(() => {
    noise({ from: 300, to: 3200, q: 1.5, attack: 0.25, decay: 0.45, peak: 0.3 });
    tone({ type: 'sine', from: 110, to: 220, attack: 0.2, decay: 0.5, peak: 0.18 });
  }),
  back: play(() => {
    noise({ from: 3200, to: 300, q: 1.5, attack: 0.15, decay: 0.45, peak: 0.25 });
    tone({ type: 'sine', from: 220, to: 110, attack: 0.1, decay: 0.45, peak: 0.15 });
  }),

  // Cursor moves to another tile.
  cursor: play(() => {
    tone({ type: 'square', from: 1320, decay: 0.045, peak: 0.06 });
    tone({ type: 'sine', from: 1980, decay: 0.06, peak: 0.08 });
  }),

  // A character is picked: impact and reveal, then the letter pops off,
  // lands in the name (timed to runLetterToName) and the name shimmers out.
  pick: play(() => {
    noise({ filter: 'lowpass', from: 1800, to: 200, attack: 0.003, decay: 0.35, peak: 0.4 });
    tone({ type: 'sawtooth', from: 180, to: 60, attack: 0.003, decay: 0.3, peak: 0.18 });
    tone({ type: 'triangle', from: 880, decay: 0.4, peak: 0.12 });
    // pop
    tone({ type: 'sine', from: 500, to: 1400, at: 0.02, attack: 0.005, decay: 0.12, peak: 0.25 });
    // land (0.42 of 1250ms)
    tone({ type: 'sine', from: 220, to: 90, at: 0.52, attack: 0.003, decay: 0.14, peak: 0.35 });
    noise({ from: 1600, q: 2, at: 0.52, attack: 0.002, decay: 0.06, peak: 0.2 });
    // name expands (0.66 of 1250ms)
    [1047, 1319, 1568, 2093].forEach((f, i) =>
      tone({ type: 'sine', from: f, at: 0.82 + i * 0.04, attack: 0.01, decay: 0.5, peak: 0.07 }),
    );
    noise({ filter: 'highpass', from: 6000, at: 0.82, attack: 0.08, decay: 0.4, peak: 0.06 });
  }),

  // A pick is locked in: a heavy, bright stab.
  lock: play(() => {
    noise({ filter: 'lowpass', from: 3000, to: 150, attack: 0.002, decay: 0.5, peak: 0.45 });
    tone({ type: 'sawtooth', from: 98, to: 49, attack: 0.002, decay: 0.45, peak: 0.2 });
    [523, 659, 784, 1047].forEach((f) =>
      tone({ type: 'triangle', from: f, attack: 0.004, decay: 0.7, peak: 0.08 }),
    );
    tone({ type: 'sine', from: 2093, at: 0.08, attack: 0.01, decay: 0.6, peak: 0.06 });
  }),

  // Refused: that character is taken.
  deny: play(() => {
    tone({ type: 'square', from: 140, decay: 0.08, peak: 0.08 });
    tone({ type: 'square', from: 110, at: 0.09, decay: 0.12, peak: 0.08 });
  }),

  // The team's color name lands: a soft shimmer and a bright bell.
  reveal: play(() => {
    noise({ filter: 'highpass', from: 3000, to: 9000, attack: 0.15, decay: 0.4, peak: 0.08 });
    [1319, 1568, 1976, 2637].forEach((f, i) =>
      tone({ type: 'sine', from: f, at: 0.05 + i * 0.06, attack: 0.004, decay: 0.9, peak: 0.06 }),
    );
    tone({ type: 'triangle', from: 659, at: 0.05, attack: 0.01, decay: 1.2, peak: 0.08 });
  }),

  // The whole team is in: a rising arpeggio into a held chord.
  fanfare: play(() => {
    noise({ from: 400, to: 4000, q: 1.2, attack: 0.3, decay: 0.5, peak: 0.2 });
    [392, 523, 659, 784].forEach((f, i) =>
      tone({ type: 'triangle', from: f, at: i * 0.11, attack: 0.01, decay: 0.35, peak: 0.12 }),
    );
    [523, 659, 784, 1047].forEach((f) =>
      tone({ type: 'sawtooth', from: f, at: 0.48, attack: 0.04, decay: 1.4, peak: 0.035 }),
    );
    tone({ type: 'sine', from: 131, at: 0.48, attack: 0.02, decay: 1.2, peak: 0.25 });
    noise({ filter: 'lowpass', from: 2000, to: 200, at: 0.48, attack: 0.003, decay: 0.5, peak: 0.3 });
  }),
};

// Synthesized garden sounds with WebAudio; no audio files needed.

let audioContext = null;

function ensureContext() {
  if (!audioContext) {
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return null;
    audioContext = new Ctor();
  }
  if (audioContext.state === 'suspended') audioContext.resume();
  return audioContext;
}

function tone(freq, duration, type, gainValue, delay = 0) {
  const ctx = ensureContext();
  if (!ctx) return;
  const start = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  gain.gain.setValueAtTime(gainValue, start);
  gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(start);
  osc.stop(start + duration);
}

export function soundPlant() {
  tone(220, 0.12, 'sine', 0.12);
  tone(330, 0.1, 'sine', 0.08, 0.05);
}

export function soundWater() {
  tone(620, 0.08, 'sine', 0.06);
  tone(520, 0.08, 'sine', 0.06, 0.06);
  tone(440, 0.1, 'sine', 0.05, 0.12);
}

export function soundHarvest() {
  tone(523, 0.12, 'triangle', 0.12);
  tone(659, 0.12, 'triangle', 0.12, 0.08);
  tone(784, 0.18, 'triangle', 0.12, 0.16);
}

export function soundCoins() {
  tone(988, 0.09, 'square', 0.05);
  tone(1319, 0.16, 'square', 0.05, 0.07);
}

export function soundNewDay() {
  tone(392, 0.16, 'sine', 0.09);
  tone(587, 0.22, 'sine', 0.09, 0.1);
}

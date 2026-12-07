// Every sound is synthesised with WebAudio: no audio files, no network.
// The context starts on the first click, as browsers require.

let ctx = null;
let master = null;
let muted = false;
let ambienceStarted = false;

export function ensureAudio() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume();
    return;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = muted ? 0 : 0.55;
  master.connect(ctx.destination);
  startSeaAmbience();
}

export function toggleMute() {
  muted = !muted;
  if (master) master.gain.value = muted ? 0 : 0.55;
  return muted;
}

export const isMuted = () => muted;

function tone(freqFrom, freqTo, seconds, type, volume, delay = 0) {
  if (!ctx) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freqFrom, t0);
  osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqTo), t0 + seconds);
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(volume, t0 + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + seconds);
  osc.connect(gain).connect(master);
  osc.start(t0);
  osc.stop(t0 + seconds + 0.05);
}

function noiseBurst(seconds, filterFreq, volume, delay = 0, type = 'bandpass') {
  if (!ctx) return;
  const t0 = ctx.currentTime + delay;
  const len = Math.max(1, Math.floor(ctx.sampleRate * seconds));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = type;
  filter.frequency.value = filterFreq;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(volume, t0);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + seconds);
  src.connect(filter).connect(gain).connect(master);
  src.start(t0);
}

// Slow filtered noise that swells like waves against the pier.
function startSeaAmbience() {
  if (!ctx || ambienceStarted) return;
  ambienceStarted = true;
  const len = ctx.sampleRate * 3;
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1;
    last = (last + 0.02 * white) / 1.02;
    data[i] = last * 3.2;
  }
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  src.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 420;
  const gain = ctx.createGain();
  gain.gain.value = 0.05;
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.09;
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = 0.028;
  lfo.connect(lfoGain).connect(gain.gain);
  src.connect(filter).connect(gain).connect(master);
  src.start();
  lfo.start();
}

export const sfx = {
  click: () => tone(660, 520, 0.07, 'triangle', 0.12),
  step: () => noiseBurst(0.05, 300, 0.05, 0, 'lowpass'),
  pickup: () => { tone(523, 523, 0.12, 'sine', 0.16); tone(784, 784, 0.18, 'sine', 0.16, 0.09); },
  denied: () => tone(196, 147, 0.22, 'square', 0.05),
  meow: () => { tone(740, 980, 0.16, 'sawtooth', 0.045); tone(980, 560, 0.28, 'sawtooth', 0.045, 0.15); },
  purr: () => { for (let i = 0; i < 7; i++) tone(58, 52, 0.09, 'sine', 0.2, i * 0.11); },
  gull: () => { tone(1250, 900, 0.18, 'sawtooth', 0.03); tone(1180, 840, 0.22, 'sawtooth', 0.03, 0.22); },
  creak: () => tone(140, 90, 0.5, 'sawtooth', 0.05),
  keyTurn: () => { noiseBurst(0.05, 2600, 0.12); tone(880, 660, 0.1, 'square', 0.05, 0.08); noiseBurst(0.06, 1800, 0.14, 0.16); },
  match: () => { noiseBurst(0.16, 3200, 0.16); tone(180, 90, 0.3, 'sine', 0.08, 0.1); },
  pour: () => { noiseBurst(0.7, 900, 0.1, 0, 'lowpass'); tone(300, 520, 0.7, 'sine', 0.04); },
  crank: () => { for (let i = 0; i < 4; i++) { noiseBurst(0.05, 1400, 0.1, i * 0.18); tone(220 + i * 40, 180 + i * 40, 0.12, 'triangle', 0.07, i * 0.18); } },
  lampIgnite: () => { noiseBurst(0.5, 600, 0.14, 0, 'lowpass'); tone(196, 392, 0.9, 'sine', 0.1); tone(392, 587, 0.9, 'sine', 0.07, 0.25); },
  horn: () => { tone(174, 174, 1.4, 'sawtooth', 0.09); tone(261, 261, 1.4, 'sawtooth', 0.06); tone(174, 174, 1.1, 'sawtooth', 0.08, 1.7); },
  drawer: () => { noiseBurst(0.35, 500, 0.1, 0, 'lowpass'); tone(120, 80, 0.35, 'triangle', 0.08); },
  page: () => noiseBurst(0.12, 2400, 0.07),
  win: () => { [523, 659, 784, 1046].forEach((f, i) => tone(f, f, 0.5, 'sine', 0.13, i * 0.16)); },
};

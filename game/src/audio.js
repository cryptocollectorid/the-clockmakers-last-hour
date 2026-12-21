// Tiny synthesized sound kit for The Clockmaker's Last Hour.
// Everything is generated with WebAudio oscillators and filtered noise:
// no audio files, no network, nothing to load. The context is created
// lazily on the first user gesture, as browsers require.

let ctx = null;
let master = null;
let muted = false;
let tickTimer = null;

export function setMuted(value) {
  muted = value;
  if (master) master.gain.value = muted ? 0 : 0.9;
  return muted;
}

export function isMuted() {
  return muted;
}

function ensureContext() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = muted ? 0 : 0.9;
  master.connect(ctx.destination);
  startRoomTone();
  return ctx;
}

// A soft clock tick once a second and a very low room hum. The tick is
// the stopped clock's ghost: quiet enough to notice only in silence.
function startRoomTone() {
  if (tickTimer !== null) return;
  tickTimer = window.setInterval(() => {
    if (!ctx || muted) return;
    blip(1900, 0.018, 0.012, 'square');
  }, 1000);
  const hum = ctx.createOscillator();
  const humGain = ctx.createGain();
  hum.type = 'sine';
  hum.frequency.value = 58;
  humGain.gain.value = 0.006;
  hum.connect(humGain).connect(master);
  hum.start();
}

function blip(freq, seconds, volume, type = 'sine', when = 0, slideTo = null) {
  const ac = ensureContext();
  if (!ac || muted) return;
  const t0 = ac.currentTime + when;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + seconds);
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(volume, t0 + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + seconds);
  osc.connect(gain).connect(master);
  osc.start(t0);
  osc.stop(t0 + seconds + 0.05);
}

function noiseBurst(seconds, volume, filterFreq, when = 0) {
  const ac = ensureContext();
  if (!ac || muted) return;
  const t0 = ac.currentTime + when;
  const length = Math.max(1, Math.floor(ac.sampleRate * seconds));
  const buffer = ac.createBuffer(1, length, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
  const source = ac.createBufferSource();
  source.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = filterFreq;
  filter.Q.value = 1.1;
  const gain = ac.createGain();
  gain.gain.value = volume;
  source.connect(filter).connect(gain).connect(master);
  source.start(t0);
}

export const sfx = {
  hover() { blip(660, 0.03, 0.008, 'sine'); },
  examine() { noiseBurst(0.09, 0.05, 900); blip(320, 0.07, 0.02, 'triangle'); },
  paper() { noiseBurst(0.22, 0.09, 2400); noiseBurst(0.16, 0.05, 3400, 0.07); },
  keypad(digit) { blip(520 + digit * 46, 0.09, 0.045, 'square'); },
  keypadClear() { blip(740, 0.08, 0.04, 'square', 0, 380); },
  denied() {
    blip(196, 0.16, 0.06, 'sawtooth');
    blip(185, 0.22, 0.06, 'sawtooth', 0.13);
  },
  drawer() {
    noiseBurst(0.35, 0.1, 420);
    blip(140, 0.3, 0.05, 'triangle', 0.05, 90);
    blip(1175, 0.18, 0.04, 'sine', 0.34);
    blip(1568, 0.26, 0.04, 'sine', 0.46);
  },
  padlock() {
    noiseBurst(0.06, 0.12, 2600);
    blip(880, 0.1, 0.05, 'square', 0.02, 1320);
    noiseBurst(0.28, 0.08, 500, 0.16);
    blip(1047, 0.2, 0.04, 'sine', 0.4);
  },
  doorKey() {
    blip(1568, 0.12, 0.045, 'triangle');
    noiseBurst(0.08, 0.1, 1800, 0.1);
    blip(2093, 0.3, 0.04, 'sine', 0.2);
  },
  creak() { blip(92, 0.9, 0.05, 'sawtooth', 0, 61); noiseBurst(0.7, 0.035, 300); },
  pickup() { blip(988, 0.1, 0.04, 'triangle'); blip(1319, 0.16, 0.04, 'triangle', 0.08); },
  select() { blip(784, 0.06, 0.03, 'triangle'); },
  hint() { blip(587, 0.14, 0.035, 'sine'); blip(880, 0.2, 0.035, 'sine', 0.12); },
  win() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((freq, i) => blip(freq, 0.55, 0.055, 'triangle', i * 0.14));
    blip(261.63, 1.4, 0.04, 'sine', 0.1);
    blip(392, 1.4, 0.03, 'sine', 0.24);
  },
};

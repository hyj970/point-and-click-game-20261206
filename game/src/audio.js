// audio.js — every sound in Gull Rock is synthesised live with WebAudio:
// wind, rain, footsteps, clicks, the crank's ratchet and the lamp's ignition.
// No audio files, no network — the AudioContext starts on the first click.

let ctx = null;
let muted = false;
let windNodes = null;

export function ensureAudio() {
  if (!ctx) {
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
    } catch {
      ctx = null;
    }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
  if (ctx && !windNodes) startWind();
  return ctx;
}

export function toggleMute() {
  muted = !muted;
  if (windNodes) windNodes.gain.gain.value = muted ? 0 : 0.05;
  return muted;
}

function startWind() {
  // Looping filtered noise = wind and rain against the glass.
  const len = ctx.sampleRate * 2;
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  src.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 420;
  const gain = ctx.createGain();
  gain.gain.value = muted ? 0 : 0.05;
  src.connect(filter).connect(gain).connect(ctx.destination);
  src.start();
  windNodes = { src, gain };
  // Slow swell: the wind breathes.
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.07;
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = 0.025;
  lfo.connect(lfoGain).connect(gain.gain);
  lfo.start();
}

function blip(freq, dur, type, vol, when = 0) {
  if (!ctx || muted) return;
  const t = ctx.currentTime + when;
  const osc = ctx.createOscillator();
  osc.type = type;
  osc.frequency.value = freq;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(vol, t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

export function playClick() { blip(660, 0.07, 'sine', 0.12); }
export function playPickup() { blip(520, 0.09, 'triangle', 0.16); blip(780, 0.12, 'triangle', 0.14, 0.07); }
export function playStep() { blip(140, 0.05, 'sine', 0.05); }
export function playUnlock() { blip(330, 0.1, 'square', 0.08); blip(495, 0.14, 'square', 0.08, 0.09); }
export function playCrank() {
  for (let i = 0; i < 6; i++) blip(220 + i * 30, 0.06, 'square', 0.07, i * 0.09);
}
export function playIgnite() {
  // A match strike, then a warm rising chord as the lens wakes.
  blip(1800, 0.05, 'sawtooth', 0.06);
  [261, 329, 392, 523].forEach((f, i) => blip(f, 0.9, 'triangle', 0.1, 0.15 + i * 0.12));
}
export function playTalk() { blip(440, 0.06, 'sine', 0.07); blip(554, 0.06, 'sine', 0.06, 0.08); }

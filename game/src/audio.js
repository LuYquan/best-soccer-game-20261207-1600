// Aurora Cup — synthesized sounds (Web Audio, no files).
let audioCtx = null;
function ensureAudio() {
  if (audioCtx) { if (audioCtx.state === 'suspended') audioCtx.resume(); return audioCtx; }
  try { audioCtx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { audioCtx = null; }
  return audioCtx;
}
function tone(freq, dur, type, vol, slideTo) {
  const ctx = ensureAudio(); if (!ctx) return;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type || 'sine'; o.frequency.setValueAtTime(freq, ctx.currentTime);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + dur);
  g.gain.setValueAtTime(vol || 0.15, ctx.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
  o.connect(g); g.connect(ctx.destination);
  o.start(); o.stop(ctx.currentTime + dur);
}
function noiseBurst(dur, vol, freq) {
  const ctx = ensureAudio(); if (!ctx) return;
  const len = Math.floor(ctx.sampleRate * dur);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource(); src.buffer = buf;
  const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq || 900;
  const g = ctx.createGain(); g.gain.value = vol || 0.2;
  src.connect(f); f.connect(g); g.connect(ctx.destination); src.start();
}
function playKick(power) { tone(150 + power * 60, 0.09, 'triangle', 0.25, 60); noiseBurst(0.05, 0.12, 500); }
function playBounce() { tone(220, 0.05, 'sine', 0.08, 120); }
function playClick() { tone(880, 0.05, 'sine', 0.08); }
function playWhistle(times) {
  const ctx = ensureAudio(); if (!ctx) return;
  for (let k = 0; k < times; k++) {
    setTimeout(() => tone(2350, 0.28, 'square', 0.07), k * 340);
  }
}
function playCheer() {
  noiseBurst(1.6, 0.28, 1100);
  tone(523, 0.5, 'sine', 0.06); tone(659, 0.5, 'sine', 0.06); tone(784, 0.6, 'sine', 0.07);
}

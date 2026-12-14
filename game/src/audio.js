// Tiny WebAudio synth: plips, splashes, reel clicks, a harbor bell. No files.
let ctx = null;
export function ensureAudio() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; } }
  if (ctx && ctx.state === 'suspended') ctx.resume();
}
function tone(freq, dur, type = 'sine', gain = 0.12, slide = 0) {
  if (!ctx) return;
  const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime;
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
  g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + dur);
}
function noise(dur, gain = 0.1, freq = 900) {
  if (!ctx) return;
  const n = Math.floor(ctx.sampleRate * dur), buf = ctx.createBuffer(1, n, ctx.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
  const src = ctx.createBufferSource(); src.buffer = buf;
  const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = freq;
  const g = ctx.createGain(); g.gain.value = gain;
  src.connect(f).connect(g).connect(ctx.destination); src.start();
}
export const sfx = {
  cast() { noise(0.25, 0.06, 1600); tone(700, 0.2, 'sine', 0.05, -400); },
  splash() { noise(0.3, 0.14, 700); },
  bite() { tone(1180, 0.12, 'square', 0.07); setTimeout(() => tone(1560, 0.16, 'square', 0.07), 90); },
  hook() { tone(420, 0.15, 'triangle', 0.14, 500); noise(0.2, 0.1, 900); },
  reel() { tone(1900 + Math.random() * 300, 0.03, 'square', 0.025); },
  snap() { noise(0.12, 0.18, 3000); tone(160, 0.3, 'sawtooth', 0.1, -90); },
  escape() { tone(500, 0.35, 'sine', 0.1, -320); },
  catch(big) { [523, 659, 784, big ? 1046 : 880].forEach((f, i) => setTimeout(() => tone(f, 0.22, 'triangle', 0.12), i * 95)); },
  coin() { tone(1320, 0.09, 'square', 0.06); setTimeout(() => tone(1760, 0.14, 'square', 0.06), 70); },
  bell() { tone(880, 0.9, 'sine', 0.12); tone(1318, 0.7, 'sine', 0.05); },
  deny() { tone(220, 0.18, 'square', 0.07); },
};

// Synthesized WebAudio blips — no audio files, no network.
let ctx = null;
let muted = false;

export function toggleMute() {
  muted = !muted;
  return muted;
}

function tone(freq, dur = 0.12, type = 'sine', gain = 0.06, when = 0) {
  if (muted) return;
  try {
    ctx ??= new (window.AudioContext || window.webkitAudioContext)();
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.value = freq;
    g.gain.setValueAtTime(gain, ctx.currentTime + when);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + when + dur);
    o.connect(g).connect(ctx.destination);
    o.start(ctx.currentTime + when);
    o.stop(ctx.currentTime + when + dur);
  } catch {
    /* audio is optional */
  }
}

export const sfx = {
  found: (streak = 1) => {
    tone(660 + streak * 40, 0.14);
    tone(990 + streak * 40, 0.18, 'sine', 0.05, 0.07);
  },
  miss: () => tone(160, 0.2, 'square', 0.04),
  hint: () => tone(880, 0.25, 'triangle', 0.05),
  clear: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.22, 'sine', 0.06, i * 0.11)),
  click: () => tone(440, 0.06, 'triangle', 0.03),
};

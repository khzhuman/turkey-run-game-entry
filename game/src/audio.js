// audio.js — one job: tiny WebAudio synth effects, no audio files.
// Everything is guarded: headless runs and muted browsers must never crash the game.
export function createAudio() {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (muted) return null;
    try {
      if (!ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        ctx = new AC();
      }
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      return ctx;
    } catch {
      return null;
    }
  }

  function tone(freq, dur, type, vol, slideTo) {
    const c = ensure();
    if (!c) return;
    try {
      const o = c.createOscillator();
      const g = c.createGain();
      o.type = type || 'square';
      o.frequency.setValueAtTime(freq, c.currentTime);
      if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, c.currentTime + dur);
      g.gain.setValueAtTime(vol || 0.08, c.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + dur);
      o.connect(g).connect(c.destination);
      o.start();
      o.stop(c.currentTime + dur);
    } catch { /* sound is garnish, never fatal */ }
  }

  return {
    toggleMute() { muted = !muted; return muted; },
    isMuted() { return muted; },
    unlock() { ensure(); },
    pickup() { tone(880, 0.09, 'sine', 0.09); setTimeout(() => tone(1320, 0.12, 'sine', 0.09), 70); },
    dash() { tone(300, 0.22, 'sawtooth', 0.07, 900); },
    spotted() { tone(220, 0.16, 'square', 0.1); setTimeout(() => tone(220, 0.16, 'square', 0.1), 180); },
    hit() { tone(160, 0.3, 'sawtooth', 0.12, 60); },
    hide() { tone(520, 0.18, 'sine', 0.07, 780); },
    caught() { tone(392, 0.25, 'square', 0.1, 196); setTimeout(() => tone(196, 0.5, 'square', 0.1, 98), 240); },
    escaped() { [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(f, 0.22, 'triangle', 0.1), i * 130)); },
    stageClear() { [659, 784].forEach((f, i) => setTimeout(() => tone(f, 0.18, 'triangle', 0.09), i * 120)); },
  };
}

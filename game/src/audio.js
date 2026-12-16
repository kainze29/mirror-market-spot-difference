// audio.js: little WebAudio chimes. No files, no network, mutable.
export class BazaarSounds {
  constructor() { this.ctx = null; this.muted = false; }
  ensureContext() {
    if (!this.ctx) { try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { this.ctx = null; } }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
    return this.ctx;
  }
  tone(freq, start, length, type = 'sine', gain = 0.14) {
    const ctx = this.ensureContext(); if (!ctx || this.muted) return;
    const osc = ctx.createOscillator(); const amp = ctx.createGain();
    osc.type = type; osc.frequency.value = freq;
    amp.gain.setValueAtTime(gain, ctx.currentTime + start);
    amp.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + start + length);
    osc.connect(amp).connect(ctx.destination);
    osc.start(ctx.currentTime + start); osc.stop(ctx.currentTime + start + length + 0.02);
  }
  found(combo = 1) { const base = 660 + Math.min(combo, 8) * 55; this.tone(base, 0, 0.16); this.tone(base * 1.5, 0.07, 0.22); }
  wrong() { this.tone(150, 0, 0.2, 'square', 0.06); this.tone(118, 0.05, 0.24, 'square', 0.05); }
  hint() { this.tone(880, 0, 0.14, 'triangle'); this.tone(1174, 0.1, 0.2, 'triangle'); }
  tick() { this.tone(1046, 0, 0.06, 'triangle', 0.05); }
  win() { [523, 659, 784, 1046, 1318].forEach((f, i) => this.tone(f, i * 0.11, 0.34, 'triangle', 0.15)); }
  lose() { [392, 330, 262].forEach((f, i) => this.tone(f, i * 0.16, 0.3, 'triangle', 0.12)); }
}

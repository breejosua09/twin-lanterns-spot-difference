"use strict";
/* Procedural WebAudio sound effects: no audio files, everything is a
   few oscillators shaped with gain envelopes. The find chime climbs
   in pitch with the combo streak, which makes streaks feel rewarding. */

const AudioSfx = {
  context: null,
  enabled: true,

  ensureContext() {
    if (!this.context) {
      const Factory = window.AudioContext || window.webkitAudioContext;
      if (Factory) this.context = new Factory();
    }
    if (this.context && this.context.state === "suspended") this.context.resume();
    return this.context;
  },

  tone(frequency, startOffset, duration, type, volume) {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    const start = ctx.currentTime + startOffset;
    oscillator.type = type || "sine";
    oscillator.frequency.setValueAtTime(frequency, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume || 0.16, start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    oscillator.connect(gain).connect(ctx.destination);
    oscillator.start(start);
    oscillator.stop(start + duration + 0.05);
  },

  playFind(comboStreak) {
    const base = 523.25 * Math.pow(2, Math.min(comboStreak, 8) / 12);
    this.tone(base, 0, 0.22, "sine", 0.18);
    this.tone(base * 1.5, 0.07, 0.3, "sine", 0.16);
    this.tone(base * 2, 0.14, 0.36, "triangle", 0.1);
  },

  playMiss() {
    this.tone(165, 0, 0.22, "sawtooth", 0.05);
    this.tone(130, 0.05, 0.26, "sawtooth", 0.045);
  },

  playHint() {
    this.tone(880, 0, 0.16, "triangle", 0.12);
    this.tone(1174.66, 0.1, 0.22, "triangle", 0.12);
  },

  playClick() { this.tone(660, 0, 0.07, "triangle", 0.08); },

  playVictory() {
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((note, i) =>
      this.tone(note, i * 0.11, 0.42, "triangle", 0.16));
  },

  playGameOver() {
    [392, 329.63, 261.63].forEach((note, i) =>
      this.tone(note, i * 0.18, 0.4, "sine", 0.14));
  },

  playTick() { this.tone(1046.5, 0, 0.06, "square", 0.04); },
};

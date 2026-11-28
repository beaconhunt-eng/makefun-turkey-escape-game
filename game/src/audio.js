// Gobble Dash — every sound is synthesized with WebAudio, no audio files.
// A tiny step sequencer plays a cheerful autumn tune while running, and
// short one-shot effects mark gobbles, pickups, alarms and endings.
// The context is created lazily on the first user gesture, so the game
// never tries to play sound before the browser allows it.
export class SoundBank {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.muted = false;
    this.musicTimer = null;
    this.musicStep = 0;
    // A bouncy little tune in C major, 16 steps a bar.
    this.melody = [
      523, 0, 659, 0, 784, 0, 659, 0,
      587, 0, 698, 0, 880, 0, 784, 659,
      523, 0, 659, 0, 784, 0, 880, 0,
      1047, 0, 880, 784, 659, 0, 587, 0,
    ];
    this.bass = [
      131, 0, 0, 131, 0, 0, 165, 0,
      175, 0, 0, 175, 0, 0, 196, 0,
      131, 0, 0, 131, 0, 0, 165, 0,
      196, 0, 0, 196, 0, 0, 175, 0,
    ];
  }

  ensure() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') void this.ctx.resume();
      return true;
    }
    try {
      const Ctor = window.AudioContext || window.webkitAudioContext;
      if (!Ctor) return false;
      this.ctx = new Ctor();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.5;
      this.master.connect(this.ctx.destination);
    } catch {
      return false;
    }
    return true;
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.master) this.master.gain.value = this.muted ? 0 : 0.5;
    return this.muted;
  }

  tone(freq, startAt, dur, type, volume, slideTo) {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime + startAt;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + dur);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(now);
    osc.stop(now + dur + 0.05);
  }

  // The turkey's signature: a rapid run of low "gob" blips.
  gobble() {
    if (!this.ensure()) return;
    const base = 300 + Math.random() * 60;
    for (let i = 0; i < 5; i++) {
      this.tone(base - i * 18, i * 0.07, 0.09, 'sawtooth', 0.16, base * 0.55);
    }
    this.tone(base * 1.6, 0.36, 0.12, 'triangle', 0.1, base * 0.9);
  }

  pickup() {
    if (!this.ensure()) return;
    this.tone(880, 0, 0.09, 'sine', 0.22);
    this.tone(1318, 0.07, 0.12, 'sine', 0.2);
  }

  jump() {
    if (!this.ensure()) return;
    this.tone(280, 0, 0.16, 'sine', 0.14, 620);
  }

  dash() {
    if (!this.ensure()) return;
    this.tone(180, 0, 0.22, 'sawtooth', 0.12, 900);
  }

  hurt() {
    if (!this.ensure()) return;
    this.tone(220, 0, 0.18, 'square', 0.18, 90);
    this.tone(160, 0.1, 0.2, 'square', 0.14, 70);
  }

  // Two-tone alarm when the farmer spots the turkey.
  alarm() {
    if (!this.ensure()) return;
    for (let i = 0; i < 3; i++) {
      this.tone(660, i * 0.24, 0.11, 'square', 0.16);
      this.tone(440, i * 0.24 + 0.12, 0.11, 'square', 0.16);
    }
  }

  // A sad slide down when the farmer finally grabs the turkey.
  caught() {
    if (!this.ensure()) return;
    this.tone(392, 0, 0.3, 'triangle', 0.22, 330);
    this.tone(330, 0.28, 0.3, 'triangle', 0.22, 262);
    this.tone(262, 0.56, 0.6, 'triangle', 0.22, 131);
    this.tone(180, 1.1, 0.3, 'sawtooth', 0.12, 90);
  }

  // A bright little fanfare for a clean escape.
  escapeFanfare() {
    if (!this.ensure()) return;
    const notes = [523, 659, 784, 1047, 784, 1047];
    notes.forEach((freq, i) => {
      this.tone(freq, i * 0.13, 0.22, 'triangle', 0.22);
    });
    this.tone(131, 0, 0.9, 'sine', 0.16);
    this.tone(262, 0.78, 0.5, 'sine', 0.14);
  }

  hideRustle() {
    if (!this.ensure()) return;
    this.tone(1200, 0, 0.08, 'sawtooth', 0.05, 500);
    this.tone(900, 0.08, 0.08, 'sawtooth', 0.05, 400);
  }

  startMusic() {
    if (!this.ensure() || this.musicTimer) return;
    this.musicStep = 0;
    this.musicTimer = window.setInterval(() => {
      if (this.muted || !this.ctx) return;
      const i = this.musicStep % 32;
      const mel = this.melody[i];
      const bas = this.bass[i];
      if (mel) this.tone(mel, 0, 0.16, 'triangle', 0.085);
      if (bas) this.tone(bas, 0, 0.2, 'sine', 0.12);
      this.musicStep++;
    }, 150);
  }

  stopMusic() {
    if (this.musicTimer) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }
}

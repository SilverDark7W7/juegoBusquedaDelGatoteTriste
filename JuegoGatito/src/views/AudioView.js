import { MUSIC_BOX_MELODY, MUSIC_TEMPO_MS } from '../data/audioData.js';

export class AudioView {
  constructor() {
    this.ctx = null;
    this.sfxOn = true;
    this.musicOn = true;
    this.musicTimer = null;
    this.stepIdx = 0;
    this.shouldPlayMusic = () => false;
  }

  setMusicCondition(predicate) {
    this.shouldPlayMusic = predicate;
  }

  init() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    if (!this.musicTimer) {
      this.startMusicLoop();
    }
  }

  toggleMusic() {
    this.musicOn = !this.musicOn;
    return this.musicOn;
  }

  toggleSfx() {
    this.sfxOn = !this.sfxOn;
    return this.sfxOn;
  }

  tone(f1, f2, dur, type = 'sine', vol = 0.08, delay = 0) {
    if (!this.ctx) return;
    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(f1, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, f2), now + dur);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.03);
  }

  startMusicLoop() {
    this.musicTimer = setInterval(() => {
      if (!this.musicOn || !this.ctx || !this.shouldPlayMusic()) return;
      const freq = MUSIC_BOX_MELODY[this.stepIdx % MUSIC_BOX_MELODY.length];
      if (freq > 0) {
        this.tone(freq, freq * 0.998, 0.56, 'sine', 0.024, 0);
        this.tone(freq * 2, freq * 1.99, 0.24, 'triangle', 0.007, 0.01);
      }
      this.stepIdx += 1;
    }, MUSIC_TEMPO_MS);
  }

  playSfx(name) {
    if (!this.sfxOn) return;
    this.init();

    switch (name) {
      case 'step':
        this.tone(115, 65, 0.06, 'triangle', 0.038);
        break;
      case 'meow':
        this.tone(590, 820, 0.15, 'triangle', 0.085, 0);
        this.tone(820, 540, 0.24, 'sine', 0.08, 0.14);
        break;
      case 'meowSad':
        this.tone(290, 330, 0.22, 'triangle', 0.095, 0);
        this.tone(330, 210, 0.42, 'sine', 0.095, 0.2);
        break;
      case 'crack':
        this.tone(420, 140, 0.07, 'square', 0.07, 0);
        this.tone(680, 260, 0.06, 'triangle', 0.06, 0.05);
        break;
      case 'chop':
        this.tone(300, 95, 0.06, 'triangle', 0.085);
        break;
      case 'sizzle':
        this.tone(880, 620, 0.09, 'sawtooth', 0.035);
        break;
      case 'pour':
        this.tone(360, 520, 0.11, 'sine', 0.055);
        break;
      case 'bubble':
        this.tone(280 + Math.random() * 140, 520 + Math.random() * 120, 0.08, 'sine', 0.05);
        break;
      case 'slice':
        this.tone(720, 220, 0.07, 'triangle', 0.085);
        break;
      case 'pop':
        this.tone(420, 740, 0.06, 'sine', 0.07);
        break;
      case 'grate':
        this.tone(540, 320, 0.055, 'sawtooth', 0.032);
        break;
      case 'ding':
        this.tone(1046, 1050, 0.45, 'sine', 0.11, 0);
        this.tone(1318, 1322, 0.55, 'triangle', 0.09, 0.12);
        break;
      case 'chest':
        [523, 659, 784, 1046].forEach((n, i) =>
          this.tone(n, n * 1.01, 0.24, 'triangle', 0.09, i * 0.09)
        );
        break;
      case 'letter':
        [659, 784, 987].forEach((n, i) =>
          this.tone(n, n * 1.01, 0.25, 'sine', 0.08, i * 0.1)
        );
        break;
      case 'heal':
        [440, 554, 659, 880].forEach((n, i) =>
          this.tone(n, n * 1.02, 0.28, 'sine', 0.08, i * 0.08)
        );
        break;
      case 'hit':
        this.tone(240, 70, 0.14, 'sawtooth', 0.1);
        break;
      case 'magic':
        this.tone(720, 320, 0.26, 'sine', 0.1);
        this.tone(1040, 520, 0.22, 'triangle', 0.07, 0.04);
        break;
      case 'fanfare':
        [523, 659, 784, 987, 1046, 1318, 1568].forEach((n, i) =>
          this.tone(n, n * 1.01, 0.44, 'triangle', 0.1, i * 0.14)
        );
        break;
      default:
        break;
    }
  }
}

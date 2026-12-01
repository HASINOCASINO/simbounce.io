// Web Audio API Studio Synthesizer for Retro Arcade Sounds, Multi-Channel Chiptune & Custom BGM Streams

import { StorageService } from './Storage.js';
import bassBgmUrl from '../../bass.flac';
import menuBgmUrl from '../../main menu 2.wav';
import bossBgmUrl from '../../musely-Simbounce OOO.mp3';

const WORLD_THEMES = {
  BASIC: {
    bpm: 150,
    leadType: 'square',
    bassType: 'sawtooth',
    harmonyRatio: 1.25,
    drums: true,
    bass: [110, 110, 130.81, 146.83, 110, 110, 164.81, 146.83],
    melody: [440, 0, 523.25, 587.33, 659.25, 587.33, 523.25, 392.00, 440, 0, 659.25, 587.33, 523.25, 493.88, 440, 392.00]
  },
  MINECRAFT: {
    bpm: 128,
    leadType: 'triangle',
    bassType: 'triangle',
    harmonyRatio: 1.5,
    drums: true,
    bass: [130.81, 130.81, 164.81, 196.00, 174.61, 174.61, 146.83, 196.00],
    melody: [523.25, 659.25, 783.99, 659.25, 587.33, 0, 523.25, 392.00, 440.00, 523.25, 659.25, 587.33, 523.25, 0, 392.00, 0]
  },
  PVZ: {
    bpm: 142,
    leadType: 'square',
    bassType: 'triangle',
    harmonyRatio: 1.2,
    drums: true,
    bass: [110, 164.81, 110, 164.81, 123.47, 174.61, 130.81, 164.81],
    melody: [440, 523.25, 440, 0, 659.25, 587.33, 523.25, 493.88, 440, 523.25, 659.25, 0, 698.46, 659.25, 523.25, 440]
  },
  UNDERTALE: {
    bpm: 162,
    leadType: 'square',
    bassType: 'sawtooth',
    harmonyRatio: 1.5,
    drums: true,
    bass: [146.83, 146.83, 130.81, 130.81, 123.47, 123.47, 116.54, 130.81],
    melody: [293.66, 293.66, 587.33, 440.00, 0, 415.30, 392.00, 349.23, 293.66, 349.23, 392.00, 261.63, 261.63, 587.33, 440.00, 392.00]
  },
  POKEMON: {
    bpm: 168,
    leadType: 'square',
    bassType: 'square',
    harmonyRatio: 1.25,
    drums: true,
    bass: [196.00, 196.00, 233.08, 261.63, 196.00, 196.00, 174.61, 185.00],
    melody: [392.00, 466.16, 587.33, 0, 587.33, 659.25, 698.46, 587.33, 523.25, 466.16, 392.00, 0, 466.16, 523.25, 587.33, 392.00]
  },
  MARIO: {
    bpm: 156,
    leadType: 'square',
    bassType: 'triangle',
    harmonyRatio: 1.25,
    drums: true,
    bass: [130.81, 196.00, 261.63, 196.00, 146.83, 220.00, 196.00, 164.81],
    melody: [659.25, 659.25, 0, 659.25, 0, 523.25, 659.25, 0, 783.99, 0, 392.00, 0, 523.25, 0, 392.00, 330.00]
  },
  DELTARUNE: {
    bpm: 144,
    leadType: 'square',
    bassType: 'sawtooth',
    harmonyRatio: 1.335,
    drums: true,
    bass: [110.00, 110.00, 146.83, 130.81, 123.47, 123.47, 164.81, 146.83],
    melody: [440.00, 523.25, 659.25, 587.33, 0, 440.00, 523.25, 698.46, 659.25, 587.33, 523.25, 0, 392.00, 440.00, 493.88, 523.25]
  },
  ENTITY: {
    bpm: 176,
    leadType: 'sawtooth',
    bassType: 'sawtooth',
    harmonyRatio: 1.414, // tritone cosmic tension
    drums: true,
    bass: [110.00, 110.00, 130.81, 146.83, 155.56, 146.83, 130.81, 123.47],
    melody: [440.00, 523.25, 659.25, 622.25, 587.33, 523.25, 440.00, 329.63, 440.00, 587.33, 698.46, 659.25, 622.25, 587.33, 523.25, 493.88]
  }
};

class SoundSynth {
  constructor() {
    this.ctx = null;
    this.masterCompressor = null;
    this.sfxBus = null;
    this.bgmBus = null;

    this.muted = false;
    this.bgmMuted = StorageService.isBgmMuted();
    this.sfxVolume = StorageService.getSfxVolume();
    this.bgmVolume = StorageService.getBgmVolume();

    this.bgmTimer = null;
    this.bgmStep = 0;
    this.currentWorldId = 'MENU';

    this.basicAudio = null;
    this.menuAudio = null;
    this.bossAudio = null;
    this._lastHoverTime = 0;

    if (typeof window !== 'undefined') {
      const unlockAudio = (e) => {
        if (e && e.target && e.target.closest && e.target.closest('#btn-toggle-bgm, #btn-hud-bgm')) {
          return;
        }
        this.init();
        if (!this.bgmMuted && !this.isBgmPlaying()) {
          this.startBGM(this.currentWorldId);
        }
      };
      window.addEventListener('click', unlockAudio);
      window.addEventListener('keydown', unlockAudio);
      window.addEventListener('touchstart', unlockAudio, { passive: true });
    }
  }

  getStreamVolume(baseMultiplier = 0.75) {
    return Math.max(0, Math.min(1, this.bgmVolume * baseMultiplier));
  }

  getBasicAudio() {
    if (!this.basicAudio && typeof Audio !== 'undefined') {
      this.basicAudio = new Audio(bassBgmUrl);
      this.basicAudio.loop = true;
      this.basicAudio.volume = this.getStreamVolume(0.75);
      this.basicAudio.addEventListener('ended', () => {
        if (!this.muted && !this.bgmMuted && this.currentWorldId === 'BASIC') {
          this.basicAudio.currentTime = 0;
          this.basicAudio.play().catch(() => {});
        }
      });
    }
    if (this.basicAudio) this.basicAudio.volume = this.getStreamVolume(0.75);
    return this.basicAudio;
  }

  getMenuAudio() {
    if (!this.menuAudio && typeof Audio !== 'undefined') {
      this.menuAudio = new Audio(menuBgmUrl);
      this.menuAudio.loop = true;
      this.menuAudio.volume = this.getStreamVolume(0.72);
      this.menuAudio.addEventListener('ended', () => {
        if (!this.muted && !this.bgmMuted && this.currentWorldId === 'MENU') {
          this.menuAudio.currentTime = 0;
          this.menuAudio.play().catch(() => {});
        }
      });
    }
    if (this.menuAudio) this.menuAudio.volume = this.getStreamVolume(0.72);
    return this.menuAudio;
  }

  getBossAudio() {
    if (!this.bossAudio && typeof Audio !== 'undefined') {
      this.bossAudio = new Audio(bossBgmUrl);
      this.bossAudio.loop = true;
      this.bossAudio.volume = this.getStreamVolume(0.8);
      this.bossAudio.addEventListener('ended', () => {
        if (!this.muted && !this.bgmMuted && this.currentWorldId === 'BOSS') {
          this.bossAudio.currentTime = 0;
          this.bossAudio.play().catch(() => {});
        }
      });
    }
    if (this.bossAudio) this.bossAudio.volume = this.getStreamVolume(0.8);
    return this.bossAudio;
  }

  isBgmPlaying() {
    if (this.currentWorldId === 'BASIC') {
      return !!(this.basicAudio && !this.basicAudio.paused);
    }
    if (this.currentWorldId === 'MENU') {
      return !!(this.menuAudio && !this.menuAudio.paused);
    }
    if (this.currentWorldId === 'BOSS') {
      return !!(this.bossAudio && !this.bossAudio.paused);
    }
    return !!this.bgmTimer;
  }

  init() {
    try {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
          // Studio Master Dynamics Compressor to prevent clipping during intense multi-hit exchanges
          this.masterCompressor = this.ctx.createDynamicsCompressor();
          this.masterCompressor.threshold.setValueAtTime(-14, this.ctx.currentTime);
          this.masterCompressor.knee.setValueAtTime(22, this.ctx.currentTime);
          this.masterCompressor.ratio.setValueAtTime(6, this.ctx.currentTime);
          this.masterCompressor.attack.setValueAtTime(0.003, this.ctx.currentTime);
          this.masterCompressor.release.setValueAtTime(0.18, this.ctx.currentTime);
          this.masterCompressor.connect(this.ctx.destination);

          this.sfxBus = this.ctx.createGain();
          this.sfxBus.gain.setValueAtTime(this.sfxVolume, this.ctx.currentTime);
          this.sfxBus.connect(this.masterCompressor);

          this.bgmBus = this.ctx.createGain();
          this.bgmBus.gain.setValueAtTime(this.bgmVolume, this.ctx.currentTime);
          this.bgmBus.connect(this.masterCompressor);
        }
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
    } catch (e) {
      console.warn('Audio init warning:', e);
    }
  }

  out() {
    return this.sfxBus || (this.ctx ? this.ctx.destination : null);
  }

  bgmOut() {
    return this.bgmBus || (this.ctx ? this.ctx.destination : null);
  }

  getSfxVolume() {
    return this.sfxVolume;
  }

  setSfxVolume(vol) {
    this.sfxVolume = StorageService.setSfxVolume(vol);
    if (this.sfxBus && this.ctx) {
      this.sfxBus.gain.setValueAtTime(this.sfxVolume, this.ctx.currentTime);
    }
    return this.sfxVolume;
  }

  getBgmVolume() {
    return this.bgmVolume;
  }

  setBgmVolume(vol) {
    this.bgmVolume = StorageService.setBgmVolume(vol);
    if (this.bgmBus && this.ctx) {
      this.bgmBus.gain.setValueAtTime(this.bgmVolume, this.ctx.currentTime);
    }
    if (this.basicAudio) this.basicAudio.volume = this.getStreamVolume(0.75);
    if (this.menuAudio) this.menuAudio.volume = this.getStreamVolume(0.72);
    if (this.bossAudio) this.bossAudio.volume = this.getStreamVolume(0.8);
    return this.bgmVolume;
  }

  // --- UI & Feedback SFX ---
  playUiHover() {
    if (this.muted || this.sfxVolume <= 0.01) return;
    const nowMs = performance.now();
    if (nowMs - this._lastHoverTime < 45) return;
    this._lastHoverTime = nowMs;

    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(1350, now);
    osc.frequency.exponentialRampToValueAtTime(1750, now + 0.022);

    gain.gain.setValueAtTime(0.055, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.022);

    osc.connect(gain);
    gain.connect(this.out());
    osc.start(now);
    osc.stop(now + 0.022);
  }

  playUiClick() {
    if (this.muted || this.sfxVolume <= 0.01) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(620, now);
    osc.frequency.setValueAtTime(930, now + 0.028);

    gain.gain.setValueAtTime(0.16, now);
    gain.gain.exponentialRampToValueAtTime(0.005, now + 0.068);

    osc.connect(gain);
    gain.connect(this.out());
    osc.start(now);
    osc.stop(now + 0.068);
  }

  playDodge() {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const dur = 0.14;
    const bufferSize = Math.floor(this.ctx.sampleRate * dur);
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.setValueAtTime(3.2, now);
    filter.frequency.setValueAtTime(900, now);
    filter.frequency.exponentialRampToValueAtTime(2800, now + dur);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.24, now);
    gain.gain.exponentialRampToValueAtTime(0.008, now + dur);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.out());
    noise.start(now);
    noise.stop(now + dur);
  }

  playShieldHit() {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    [1046.50, 1567.98, 2093.00].forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const t = now + idx * 0.018;
      osc.type = idx === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, t);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.12, t + 0.18);
      gain.gain.setValueAtTime(0.22, t);
      gain.gain.exponentialRampToValueAtTime(0.004, t + 0.18);
      osc.connect(gain);
      gain.connect(this.out());
      osc.start(t);
      osc.stop(t + 0.18);
    });
  }

  playPowerup() {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.50, 1318.51];
    notes.forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const t = now + idx * 0.042;
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.22, t);
      gain.gain.exponentialRampToValueAtTime(0.005, t + 0.22);
      osc.connect(gain);
      gain.connect(this.out());
      osc.start(t);
      osc.stop(t + 0.22);
    });
  }

  playAwakenedSurge() {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    // Celestial golden harmonic chord burst
    [587.33, 880.00, 1174.66, 1760.00].forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const t = now + idx * 0.025;
      osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.04, t + 0.28);
      gain.gain.setValueAtTime(0.18, t);
      gain.gain.exponentialRampToValueAtTime(0.004, t + 0.28);
      osc.connect(gain);
      gain.connect(this.out());
      osc.start(t);
      osc.stop(t + 0.28);
    });
  }

  playLightningTelegraph() {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(1650, now);
    osc.frequency.exponentialRampToValueAtTime(2450, now + 0.09);
    gain.gain.setValueAtTime(0.15, now);
    gain.gain.exponentialRampToValueAtTime(0.005, now + 0.09);
    osc.connect(gain);
    gain.connect(this.out());
    osc.start(now);
    osc.stop(now + 0.09);
  }

  playBounce() {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(175, now);
    osc.frequency.exponentialRampToValueAtTime(78, now + 0.085);

    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.008, now + 0.085);

    osc.connect(gain);
    gain.connect(this.out());

    osc.start(now);
    osc.stop(now + 0.085);
  }

  playHit() {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    // Layered punchy impact: square body + low sub-thump
    const osc = this.ctx.createOscillator();
    const sub = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'square';
    osc.frequency.setValueAtTime(240, now);
    osc.frequency.exponentialRampToValueAtTime(58, now + 0.12);

    sub.type = 'sine';
    sub.frequency.setValueAtTime(120, now);
    sub.frequency.exponentialRampToValueAtTime(38, now + 0.12);

    gain.gain.setValueAtTime(0.32, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.12);

    osc.connect(gain);
    sub.connect(gain);
    gain.connect(this.out());

    osc.start(now);
    sub.start(now);
    osc.stop(now + 0.12);
    sub.stop(now + 0.12);
  }

  playShoot() {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(640, now);
    osc.frequency.exponentialRampToValueAtTime(150, now + 0.1);

    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);

    osc.connect(gain);
    gain.connect(this.out());

    osc.start(now);
    osc.stop(now + 0.1);
  }

  playExplosion() {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const bufferSize = Math.floor(this.ctx.sampleRate * 0.32);
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const output = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1;
    }

    const whiteNoise = this.ctx.createBufferSource();
    whiteNoise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(900, now);
    filter.frequency.exponentialRampToValueAtTime(48, now + 0.32);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.42, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.32);

    whiteNoise.connect(filter);
    filter.connect(gain);
    gain.connect(this.out());

    whiteNoise.start(now);
    whiteNoise.stop(now + 0.32);
  }

  playCoin() {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(987.77, now); // B5
    osc.frequency.setValueAtTime(1318.51, now + 0.08); // E6

    gain.gain.setValueAtTime(0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.008, now + 0.3);

    osc.connect(gain);
    gain.connect(this.out());

    osc.start(now);
    osc.stop(now + 0.3);
  }

  playPackOpen() {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const notes = [261.63, 329.63, 392.00, 523.25, 659.25, 783.99, 1046.50];

    notes.forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + idx * 0.05);

      gain.gain.setValueAtTime(0.16, now + idx * 0.05);
      gain.gain.exponentialRampToValueAtTime(0.01, now + idx * 0.05 + 0.16);

      osc.connect(gain);
      gain.connect(this.out());

      osc.start(now + idx * 0.05);
      osc.stop(now + idx * 0.05 + 0.16);
    });
  }

  playStun() {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(300, now);
    osc.frequency.linearRampToValueAtTime(520, now + 0.15);

    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.15);

    osc.connect(gain);
    gain.connect(this.out());

    osc.start(now);
    osc.stop(now + 0.15);
  }

  playLaser() {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc1.type = 'sawtooth';
    osc1.frequency.setValueAtTime(1400, now);
    osc1.frequency.exponentialRampToValueAtTime(160, now + 0.2);

    osc2.type = 'square';
    osc2.frequency.setValueAtTime(850, now);
    osc2.frequency.exponentialRampToValueAtTime(90, now + 0.2);

    filter.type = 'bandpass';
    filter.Q.setValueAtTime(3, now);
    filter.frequency.setValueAtTime(2600, now);
    filter.frequency.exponentialRampToValueAtTime(300, now + 0.2);

    gain.gain.setValueAtTime(0.35, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.2);

    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(gain);
    gain.connect(this.out());

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + 0.2);
    osc2.stop(now + 0.2);
  }

  playBatHit() {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;

    // 1. Wood impact transient tone
    const osc = this.ctx.createOscillator();
    const oscGain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(580, now);
    osc.frequency.exponentialRampToValueAtTime(80, now + 0.05);

    oscGain.gain.setValueAtTime(0.4, now);
    oscGain.gain.exponentialRampToValueAtTime(0.01, now + 0.05);
    osc.connect(oscGain);
    oscGain.connect(this.out());
    osc.start(now);
    osc.stop(now + 0.05);

    // 2. Crisp acoustic crack noise
    const bufferSize = Math.floor(this.ctx.sampleRate * 0.04);
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(1400, now);

    const noiseGain = this.ctx.createGain();
    noiseGain.gain.setValueAtTime(0.35, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.01, now + 0.04);

    noise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(this.out());
    noise.start(now);
    noise.stop(now + 0.04);
  }

  playRoar() {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    // LFO growl modulation
    lfo.frequency.setValueAtTime(24, now);
    lfoGain.gain.setValueAtTime(28, now);
    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(95, now);
    osc.frequency.exponentialRampToValueAtTime(45, now + 0.45);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(550, now);
    filter.frequency.exponentialRampToValueAtTime(160, now + 0.45);

    gain.gain.setValueAtTime(0.4, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.45);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.out());

    lfo.start(now);
    osc.start(now);
    lfo.stop(now + 0.45);
    osc.stop(now + 0.45);
  }

  playWhistle() {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const dur = 0.4;
    const osc = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const trill = this.ctx.createOscillator();
    const trillGain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(2900, now);
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(2905, now);

    // Fast trill (the "pea" rattling) modulates both pitches
    trill.type = 'sine';
    trill.frequency.setValueAtTime(32, now);
    trillGain.gain.setValueAtTime(140, now);
    trill.connect(trillGain);
    trillGain.connect(osc.frequency);
    trillGain.connect(osc2.frequency);

    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(2900, now);
    filter.Q.setValueAtTime(1.2, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.5, now + 0.02);
    gain.gain.setValueAtTime(0.5, now + dur * 0.7);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    osc.connect(filter);
    osc2.connect(filter);
    filter.connect(gain);
    gain.connect(this.out());

    trill.start(now);
    osc.start(now);
    osc2.start(now);
    trill.stop(now + dur);
    osc.stop(now + dur);
    osc2.stop(now + dur);
  }

  playFreeze() {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    [1800, 2400, 3200].forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.03);
      gain.gain.setValueAtTime(0.2, now + idx * 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.03 + 0.25);
      osc.connect(gain);
      gain.connect(this.out());
      osc.start(now + idx * 0.03);
      osc.stop(now + idx * 0.03 + 0.25);
    });
  }

  playIgnite() {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const bufferSize = Math.floor(this.ctx.sampleRate * 0.25);
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(600, now);
    filter.frequency.linearRampToValueAtTime(200, now + 0.25);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.35, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.25);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.out());
    noise.start(now);
    noise.stop(now + 0.25);
  }

  playVictory() {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    // C5, E5, G5, C6 triumphant fanfare
    const notes = [523.25, 659.25, 783.99, 1046.50];
    notes.forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const isLast = idx === notes.length - 1;
      const start = now + idx * 0.12;
      const dur = isLast ? 0.45 : 0.1;

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.25, start);
      gain.gain.exponentialRampToValueAtTime(0.01, start + dur);

      osc.connect(gain);
      gain.connect(this.out());
      osc.start(start);
      osc.stop(start + dur);
    });
  }

  playDefeat() {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    // Descending melancholy minor notes
    const notes = [311.13, 293.66, 277.18, 261.63];
    notes.forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const start = now + idx * 0.14;
      const dur = 0.25;

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.2, start);
      gain.gain.exponentialRampToValueAtTime(0.01, start + dur);

      osc.connect(gain);
      gain.connect(this.out());
      osc.start(start);
      osc.stop(start + dur);
    });
  }

  playSlash() {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const dur = 0.14;

    // Filtered noise swoosh + subtle blade ring
    const bufferSize = Math.floor(this.ctx.sampleRate * dur);
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.setValueAtTime(2.5, now);
    filter.frequency.setValueAtTime(1950, now);
    filter.frequency.exponentialRampToValueAtTime(320, now + dur);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.28, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + dur);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.out());
    noise.start(now);
    noise.stop(now + dur);
  }

  playCharge() {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(260, now);
    osc.frequency.exponentialRampToValueAtTime(580, now + 0.22);

    gain.gain.setValueAtTime(0.16, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.22);

    osc.connect(gain);
    gain.connect(this.out());
    osc.start(now);
    osc.stop(now + 0.22);
  }

  playCrit() {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    // Heavy sub-bass crunch + high transient
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc1.type = 'sawtooth';
    osc1.frequency.setValueAtTime(150, now);
    osc1.frequency.exponentialRampToValueAtTime(38, now + 0.18);

    osc2.type = 'square';
    osc2.frequency.setValueAtTime(520, now);
    osc2.frequency.exponentialRampToValueAtTime(90, now + 0.12);

    gain.gain.setValueAtTime(0.38, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.18);

    osc1.connect(gain);
    osc2.connect(gain);
    gain.connect(this.out());

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + 0.18);
    osc2.stop(now + 0.12);
  }

  playHeartbeat() {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    // Lub-dub double pulse
    [
      { offset: 0, startF: 70, endF: 42, vol: 0.28 },
      { offset: 0.15, startF: 60, endF: 36, vol: 0.22 }
    ].forEach(pulse => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const t = now + pulse.offset;

      osc.type = 'sine';
      osc.frequency.setValueAtTime(pulse.startF, t);
      osc.frequency.exponentialRampToValueAtTime(pulse.endF, t + 0.11);

      gain.gain.setValueAtTime(pulse.vol, t);
      gain.gain.exponentialRampToValueAtTime(0.005, t + 0.11);

      osc.connect(gain);
      gain.connect(this.out());
      osc.start(t);
      osc.stop(t + 0.11);
    });
  }

  playFight() {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const notes = [392.00, 523.25, 659.25, 783.99];
    notes.forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const isFinal = idx === notes.length - 1;
      const t = now + idx * 0.08;
      const dur = isFinal ? 0.35 : 0.08;

      osc.type = isFinal ? 'square' : 'triangle';
      osc.frequency.setValueAtTime(freq, t);

      gain.gain.setValueAtTime(isFinal ? 0.26 : 0.18, t);
      gain.gain.exponentialRampToValueAtTime(0.01, t + dur);

      osc.connect(gain);
      gain.connect(this.out());
      osc.start(t);
      osc.stop(t + dur);
    });
  }

  playKnockout() {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    // Dramatic impact boom
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(180, now);
    osc.frequency.exponentialRampToValueAtTime(32, now + 0.55);

    gain.gain.setValueAtTime(0.45, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.55);

    osc.connect(gain);
    gain.connect(this.out());
    osc.start(now);
    osc.stop(now + 0.55);

    this.playExplosion();
  }

  playSlam() {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    // Heavy seismic sub-bass thud
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(135, now);
    osc.frequency.exponentialRampToValueAtTime(24, now + 0.45);
    gain.gain.setValueAtTime(0.55, now);
    gain.gain.exponentialRampToValueAtTime(0.008, now + 0.45);
    osc.connect(gain);
    gain.connect(this.out());
    osc.start(now);
    osc.stop(now + 0.45);

    // Low-pass earthquake rumble noise
    const dur = 0.38;
    const bufferSize = Math.floor(this.ctx.sampleRate * dur);
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(320, now);
    filter.frequency.exponentialRampToValueAtTime(45, now + dur);
    const nGain = this.ctx.createGain();
    nGain.gain.setValueAtTime(0.42, now);
    nGain.gain.exponentialRampToValueAtTime(0.01, now + dur);
    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(this.out());
    noise.start(now);
    noise.stop(now + dur);
  }

  playLullaby() {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    // Ethereal celesta music-box chime arpeggio
    const notes = [659.25, 783.99, 1046.50, 987.77, 783.99];
    notes.forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const t = now + idx * 0.085;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.22, t);
      gain.gain.exponentialRampToValueAtTime(0.005, t + 0.35);
      osc.connect(gain);
      gain.connect(this.out());
      osc.start(t);
      osc.stop(t + 0.35);
    });
  }

  playPsychic() {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();
    const gain = this.ctx.createGain();

    osc1.type = 'sine';
    osc2.type = 'triangle';
    osc1.frequency.setValueAtTime(620, now);
    osc1.frequency.exponentialRampToValueAtTime(1120, now + 0.28);
    osc2.frequency.setValueAtTime(628, now);
    osc2.frequency.exponentialRampToValueAtTime(1134, now + 0.28);

    lfo.frequency.setValueAtTime(28, now);
    lfoGain.gain.setValueAtTime(45, now);
    lfo.connect(lfoGain);
    lfoGain.connect(osc1.frequency);

    gain.gain.setValueAtTime(0.28, now);
    gain.gain.exponentialRampToValueAtTime(0.008, now + 0.28);

    osc1.connect(gain);
    osc2.connect(gain);
    gain.connect(this.out());

    lfo.start(now);
    osc1.start(now);
    osc2.start(now);
    lfo.stop(now + 0.28);
    osc1.stop(now + 0.28);
    osc2.stop(now + 0.28);
  }

  playBumper() {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(440, now);
    osc.frequency.exponentialRampToValueAtTime(1320, now + 0.09);
    gain.gain.setValueAtTime(0.24, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.12);
    osc.connect(gain);
    gain.connect(this.out());
    osc.start(now);
    osc.stop(now + 0.12);
  }

  playWaveClear() {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const notes = [440, 554.37, 659.25, 880];
    notes.forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const t = now + idx * 0.07;
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.24, t);
      gain.gain.exponentialRampToValueAtTime(0.008, t + 0.28);
      osc.connect(gain);
      gain.connect(this.out());
      osc.start(t);
      osc.stop(t + 0.28);
    });
  }

  playRarityReveal(rarity = 'Common') {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    let notes = [392.00, 523.25];
    let wave = 'triangle';
    if (rarity === 'Rare') {
      notes = [440.00, 554.37, 659.25, 880.00];
      wave = 'triangle';
    } else if (rarity === 'Epic') {
      notes = [440.00, 523.25, 659.25, 783.99, 1046.50];
      wave = 'sawtooth';
    } else if (rarity === 'Legendary') {
      notes = [523.25, 659.25, 783.99, 1046.50, 1318.51, 1567.98];
      wave = 'square';
    }

    notes.forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const t = now + idx * 0.06;
      const isLast = idx === notes.length - 1;
      const dur = isLast ? 0.55 : 0.16;
      osc.type = wave;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(rarity === 'Legendary' ? 0.28 : 0.2, t);
      gain.gain.exponentialRampToValueAtTime(0.006, t + dur);
      osc.connect(gain);
      gain.connect(this.out());
      osc.start(t);
      osc.stop(t + dur);
    });
  }

  playForge() {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    // Metallic anvil clang + ascending harmonic shimmer
    [880, 1320, 1760, 2640].forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const t = now + idx * 0.04;
      osc.type = idx === 0 ? 'square' : 'sine';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.24, t);
      gain.gain.exponentialRampToValueAtTime(0.004, t + 0.42);
      osc.connect(gain);
      gain.connect(this.out());
      osc.start(t);
      osc.stop(t + 0.42);
    });
  }

  // --- Dynamic Multi-Channel Chiptune & Custom Audio Stream BGM ---
  isBgmMuted() {
    return this.bgmMuted;
  }

  toggleBgm(worldId) {
    if (worldId) this.currentWorldId = worldId;
    this.bgmMuted = !this.bgmMuted;
    StorageService.setBgmMuted(this.bgmMuted);
    if (this.bgmMuted) {
      this.stopBGM();
    } else {
      this.startBGM(this.currentWorldId || 'MENU', true);
    }
    return this.bgmMuted;
  }

  startBGM(worldId = 'MENU', forceRestart = false) {
    const targetWorld = worldId || this.currentWorldId || 'MENU';
    if (!forceRestart && this.currentWorldId === targetWorld && !this.bgmMuted && this.isBgmPlaying()) {
      this.init();
      return;
    }

    const worldChanged = this.currentWorldId !== targetWorld;
    this.currentWorldId = targetWorld;
    this.stopBGM(worldChanged);
    if (this.muted || this.bgmMuted) return;

    // 1. Custom Main Menu Soundtrack ('main menu 2.wav')
    if (this.currentWorldId === 'MENU') {
      const audio = this.getMenuAudio();
      if (audio) {
        if (forceRestart && worldChanged) audio.currentTime = 0;
        audio.loop = true;
        audio.play().catch(() => {});
        return;
      }
    }

    // 2. Custom Boss Battle Soundtrack ('musely-Simbounce OOO.mp3')
    if (this.currentWorldId === 'BOSS') {
      const audio = this.getBossAudio();
      if (audio) {
        if (forceRestart || worldChanged) audio.currentTime = 0;
        audio.loop = true;
        audio.play().catch(() => {});
        return;
      }
    }

    // 3. Custom Basic World Soundtrack ('bass.flac')
    if (this.currentWorldId === 'BASIC') {
      const audio = this.getBasicAudio();
      if (audio) {
        if (forceRestart && worldChanged) audio.currentTime = 0;
        audio.loop = true;
        audio.play().catch(() => {});
        return;
      }
    }

    this.init();
    if (!this.ctx) return;

    const theme = WORLD_THEMES[this.currentWorldId] || WORLD_THEMES.BASIC;
    const stepMs = Math.round((60 / theme.bpm) * 500); // eighth-note steps
    const loopLen = Math.max(1, (theme.melody.length || 16) * (theme.bass.length || 8));
    this.bgmStep = 0;

    const playStep = () => {
      try {
        if (this.muted || this.bgmMuted || this.bgmVolume <= 0.01) return;
        if (!this.ctx) {
          this.init();
          if (!this.ctx) return;
        }
        if (this.ctx.state !== 'running') {
          this.ctx.resume().catch(() => {});
          return;
        }

        const now = this.ctx.currentTime;
        const stepDur = Math.max(0.05, (stepMs / 1000) * 0.88);
        const stepIdx = this.bgmStep;

        // CHANNEL 1: Warm Sub-Bassline
        const bassFreq = theme.bass[stepIdx % theme.bass.length];
        if (bassFreq > 0) {
          const bOsc = this.ctx.createOscillator();
          const bFilter = this.ctx.createBiquadFilter();
          const bGain = this.ctx.createGain();

          bOsc.type = theme.bassType || 'triangle';
          bOsc.frequency.setValueAtTime(bassFreq, now);

          bFilter.type = 'lowpass';
          bFilter.frequency.setValueAtTime(680, now);

          bGain.gain.setValueAtTime(0.115, now);
          bGain.gain.exponentialRampToValueAtTime(0.008, now + stepDur);

          bOsc.connect(bFilter);
          bFilter.connect(bGain);
          bGain.connect(this.bgmOut());
          bOsc.onended = () => {
            try { bOsc.disconnect(); bFilter.disconnect(); bGain.disconnect(); } catch (_) {}
          };
          bOsc.start(now);
          bOsc.stop(now + stepDur);
        }

        // CHANNEL 2: Lead Melody + subtle pitch vibrato
        const melFreq = theme.melody[stepIdx % theme.melody.length];
        if (melFreq > 0) {
          const mOsc = this.ctx.createOscillator();
          const mFilter = this.ctx.createBiquadFilter();
          const mGain = this.ctx.createGain();

          mOsc.type = theme.leadType || 'square';
          mOsc.frequency.setValueAtTime(melFreq, now);

          mFilter.type = 'lowpass';
          mFilter.frequency.setValueAtTime(2400, now);
          mFilter.frequency.exponentialRampToValueAtTime(900, now + stepDur);

          mGain.gain.setValueAtTime(0.095, now);
          mGain.gain.exponentialRampToValueAtTime(0.006, now + stepDur);

          mOsc.connect(mFilter);
          mFilter.connect(mGain);
          mGain.connect(this.bgmOut());
          mOsc.onended = () => {
            try { mOsc.disconnect(); mFilter.disconnect(); mGain.disconnect(); } catch (_) {}
          };
          mOsc.start(now);
          mOsc.stop(now + stepDur);

          // CHANNEL 3: Harmony / Counter-Arpeggio on alternating steps
          if (stepIdx % 2 === 0 && theme.harmonyRatio) {
            const hOsc = this.ctx.createOscillator();
            const hGain = this.ctx.createGain();
            hOsc.type = 'triangle';
            hOsc.frequency.setValueAtTime(melFreq * theme.harmonyRatio * 0.5, now);
            hGain.gain.setValueAtTime(0.045, now);
            hGain.gain.exponentialRampToValueAtTime(0.003, now + stepDur * 0.9);
            hOsc.connect(hGain);
            hGain.connect(this.bgmOut());
            hOsc.onended = () => {
              try { hOsc.disconnect(); hGain.disconnect(); } catch (_) {}
            };
            hOsc.start(now);
            hOsc.stop(now + stepDur * 0.9);
          }
        }

        // CHANNEL 4: Procedural Chiptune Percussion (Kick, Snare, Hi-Hat)
        if (theme.drums) {
          const beatStep = stepIdx % 8;
          // Punchy Kick on beats 0 and 4
          if (beatStep === 0 || beatStep === 4) {
            const kOsc = this.ctx.createOscillator();
            const kGain = this.ctx.createGain();
            kOsc.type = 'sine';
            kOsc.frequency.setValueAtTime(130, now);
            kOsc.frequency.exponentialRampToValueAtTime(34, now + 0.09);
            kGain.gain.setValueAtTime(0.13, now);
            kGain.gain.exponentialRampToValueAtTime(0.004, now + 0.09);
            kOsc.connect(kGain);
            kGain.connect(this.bgmOut());
            kOsc.start(now);
            kOsc.stop(now + 0.09);
          }
          // Snappy Noise Snare on beats 2 and 6
          if (beatStep === 2 || beatStep === 6) {
            const sDur = 0.065;
            const bufLen = Math.floor(this.ctx.sampleRate * sDur);
            const sBuf = this.ctx.createBuffer(1, bufLen, this.ctx.sampleRate);
            const sData = sBuf.getChannelData(0);
            for (let i = 0; i < bufLen; i++) sData[i] = Math.random() * 2 - 1;
            const sNoise = this.ctx.createBufferSource();
            sNoise.buffer = sBuf;
            const sFilter = this.ctx.createBiquadFilter();
            sFilter.type = 'highpass';
            sFilter.frequency.setValueAtTime(900, now);
            const sGain = this.ctx.createGain();
            sGain.gain.setValueAtTime(0.065, now);
            sGain.gain.exponentialRampToValueAtTime(0.003, now + sDur);
            sNoise.connect(sFilter);
            sFilter.connect(sGain);
            sGain.connect(this.bgmOut());
            sNoise.start(now);
            sNoise.stop(now + sDur);
          } else {
            // Crisp Hi-Hat tick on off-beats
            const hDur = 0.025;
            const bufLen = Math.floor(this.ctx.sampleRate * hDur);
            const hBuf = this.ctx.createBuffer(1, bufLen, this.ctx.sampleRate);
            const hData = hBuf.getChannelData(0);
            for (let i = 0; i < bufLen; i++) hData[i] = Math.random() * 2 - 1;
            const hNoise = this.ctx.createBufferSource();
            hNoise.buffer = hBuf;
            const hFilter = this.ctx.createBiquadFilter();
            hFilter.type = 'highpass';
            hFilter.frequency.setValueAtTime(5200, now);
            const hGain = this.ctx.createGain();
            hGain.gain.setValueAtTime(0.028, now);
            hGain.gain.exponentialRampToValueAtTime(0.002, now + hDur);
            hNoise.connect(hFilter);
            hFilter.connect(hGain);
            hGain.connect(this.bgmOut());
            hNoise.start(now);
            hNoise.stop(now + hDur);
          }
        }

        this.bgmStep = (this.bgmStep + 1) % loopLen;
      } catch (err) {
        console.warn('BGM step error:', err);
      }
    };

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().then(() => {
        if (!this.muted && !this.bgmMuted) playStep();
      }).catch(() => {});
    } else {
      playStep();
    }
    this.bgmTimer = setInterval(playStep, stepMs);
  }

  stopBGM(resetTime = false) {
    if (this.bgmTimer) {
      clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
    [this.basicAudio, this.menuAudio, this.bossAudio].forEach(aud => {
      if (aud) {
        try {
          aud.pause();
          if (resetTime) aud.currentTime = 0;
        } catch (_) {}
      }
    });
  }
}

export const AudioService = new SoundSynth();

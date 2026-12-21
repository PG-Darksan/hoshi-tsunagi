/**
 * Procedural Web Audio API sound engine for Astroweaver (星繋ぎの天球).
 * Zero external audio assets required — works 100% offline in browser and Android WebView.
 */

// Pentatonic D-major celestial scale frequencies (Hz)
const PENTATONIC = [
  293.66, // D4
  329.63, // E4
  369.99, // F#4
  440.0,  // A4
  493.88, // B4
  587.33, // D5
  659.25, // E5
  739.99, // F#5
  880.0,  // A5
  987.77, // B5
  1174.66 // D6
];

class CelestialAudio {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.bgmGain = null;
    this.sfxGain = null;
    this.bgmEnabled = true;
    this.sfxEnabled = true;
    this.bgmNodes = null;
    this.unlocked = false;
  }

  init() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    this.ctx = new AudioCtx();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = 0.85;
    this.masterGain.connect(this.ctx.destination);

    this.bgmGain = this.ctx.createGain();
    this.bgmGain.gain.value = this.bgmEnabled ? 0.14 : 0;
    this.bgmGain.connect(this.masterGain);

    this.sfxGain = this.ctx.createGain();
    this.sfxGain.gain.value = this.sfxEnabled ? 0.55 : 0;
    this.sfxGain.connect(this.masterGain);

    this.unlocked = true;
    if (this.bgmEnabled) {
      this._startAmbientPad();
    }
  }

  setSettings({ bgm, sfx }) {
    if (typeof bgm === 'boolean') this.bgmEnabled = bgm;
    if (typeof sfx === 'boolean') this.sfxEnabled = sfx;
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    if (this.bgmGain) {
      this.bgmGain.gain.cancelScheduledValues(now);
      this.bgmGain.gain.setTargetAtTime(this.bgmEnabled ? 0.14 : 0, now, 0.25);
    }
    if (this.sfxGain) {
      this.sfxGain.gain.cancelScheduledValues(now);
      this.sfxGain.gain.setTargetAtTime(this.sfxEnabled ? 0.55 : 0, now, 0.08);
    }
    if (this.bgmEnabled && !this.bgmNodes) {
      this._startAmbientPad();
    }
  }

  _startAmbientPad() {
    if (!this.ctx || this.bgmNodes) return;
    // Soft warm D-add9 cosmic pad using detuned sine/triangle oscillators + gentle LFO
    const freqs = [146.83, 220.0, 293.66, 369.99];
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 540;
    filter.Q.value = 0.8;
    filter.connect(this.bgmGain);

    const lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();
    lfo.type = 'sine';
    lfo.frequency.value = 0.09;
    lfoGain.gain.value = 180;
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);
    lfo.start();

    const oscs = freqs.map((f, idx) => {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.value = f;
      osc.detune.value = (idx - 1.5) * 4;
      g.gain.value = idx === 0 ? 0.34 : 0.18;
      osc.connect(g);
      g.connect(filter);
      osc.start();
      return osc;
    });

    this.bgmNodes = { oscs, lfo, filter };
  }

  playStarAnchor(step = 0) {
    if (!this.ctx || !this.sfxEnabled) return;
    const now = this.ctx.currentTime;
    const freq = PENTATONIC[Math.min(step, PENTATONIC.length - 1)];

    const osc = this.ctx.createOscillator();
    const overtone = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(freq * 2, now);

    const overGain = this.ctx.createGain();
    overGain.gain.setValueAtTime(0.14, now);
    overGain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.28, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);

    osc.connect(gain);
    overtone.connect(overGain);
    overGain.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(now);
    overtone.start(now);
    osc.stop(now + 0.45);
    overtone.stop(now + 0.45);
  }

  playBeamLock(combo = 1) {
    if (!this.ctx || !this.sfxEnabled) return;
    const now = this.ctx.currentTime;
    const baseIdx = Math.min(combo, PENTATONIC.length - 2);
    const notes = [PENTATONIC[baseIdx], PENTATONIC[Math.min(baseIdx + 2, PENTATONIC.length - 1)]];

    notes.forEach((freq, i) => {
      const t = now + i * 0.055;
      const osc = this.ctx.createOscillator();
      const harm = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const harmGain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      harm.type = 'sine';
      harm.frequency.setValueAtTime(freq * 3, t);

      harmGain.gain.setValueAtTime(0.08, t);
      harmGain.gain.exponentialRampToValueAtTime(0.001, t + 0.2);

      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.36, t + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.65);

      osc.connect(gain);
      harm.connect(harmGain);
      harmGain.connect(gain);
      gain.connect(this.sfxGain);

      osc.start(t);
      harm.start(t);
      osc.stop(t + 0.68);
      harm.stop(t + 0.68);
    });
  }

  playStarlightCut() {
    if (!this.ctx || !this.sfxEnabled) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1320, now);
    osc.frequency.exponentialRampToValueAtTime(520, now + 0.16);
    gain.gain.setValueAtTime(0.28, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.2);
  }

  playDash() {
    if (!this.ctx || !this.sfxEnabled) return;
    const now = this.ctx.currentTime;
    // Filtered noise burst + rising shimmer
    const bufferSize = Math.floor(this.ctx.sampleRate * 0.22);
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1900, now);
    filter.frequency.exponentialRampToValueAtTime(480, now + 0.22);
    filter.Q.value = 1.8;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.32, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    noise.start(now);

    const ping = this.ctx.createOscillator();
    const pingGain = this.ctx.createGain();
    ping.type = 'sine';
    ping.frequency.setValueAtTime(520, now);
    ping.frequency.exponentialRampToValueAtTime(980, now + 0.14);
    pingGain.gain.setValueAtTime(0.14, now);
    pingGain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    ping.connect(pingGain);
    pingGain.connect(this.sfxGain);
    ping.start(now);
    ping.stop(now + 0.18);
  }

  playPulse() {
    if (!this.ctx || !this.sfxEnabled) return;
    const now = this.ctx.currentTime;
    const freqs = [440, 659.25, 880];
    freqs.forEach((f, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now);
      osc.frequency.exponentialRampToValueAtTime(f * 0.94, now + 0.7);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(idx === 0 ? 0.24 : 0.12, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.75);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.78);
    });
  }

  playConstellationComplete() {
    if (!this.ctx || !this.sfxEnabled) return;
    const now = this.ctx.currentTime;
    // Majestic Dmaj9 arpeggio shimmer
    const chord = [293.66, 369.99, 440.0, 554.37, 659.25, 880.0, 1174.66];
    chord.forEach((freq, i) => {
      const t = now + i * 0.075;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = i < 3 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.24, t + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 1.45);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 1.5);
    });
  }

  playDamage() {
    if (!this.ctx || !this.sfxEnabled) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(165, now);
    osc.frequency.exponentialRampToValueAtTime(48, now + 0.28);

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 420;

    gain.gain.setValueAtTime(0.35, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.32);
  }

  playWrong() {
    if (!this.ctx || !this.sfxEnabled) return;
    const now = this.ctx.currentTime;
    [240, 195].forEach((f, idx) => {
      const t = now + idx * 0.09;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, t);
      gain.gain.setValueAtTime(0.22, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 0.24);
    });
  }

  playUiTap() {
    if (!this.ctx || !this.sfxEnabled) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(660, now);
    osc.frequency.exponentialRampToValueAtTime(880, now + 0.06);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.09);
  }
}

export const audio = new CelestialAudio();

export function haptic(ms = 16) {
  try {
    if (window.AndroidBridge && typeof window.AndroidBridge.vibrate === 'function') {
      window.AndroidBridge.vibrate(ms);
    } else if (navigator.vibrate) {
      navigator.vibrate(ms);
    }
  } catch {
    // Ignore unsupported platforms
  }
}

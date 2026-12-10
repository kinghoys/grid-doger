/**
 * Web Audio API arcade sound synthesizer + procedural synthwave background music loop.
 * 100% self-contained and CrazyGames mute/ad-mute compliant.
 */
(function (global) {
  "use strict";

  const BASS_NOTES = [110, 110, 130.81, 146.83, 110, 110, 164.81, 146.83]; // A2 C3 D3 E3 groove
  const ARP_NOTES = [440, 523.25, 659.25, 880, 659.25, 523.25, 587.33, 659.25];

  const AudioFX = {
    ctx: null,
    muted: false,
    adMuted: false,
    musicVolume: 0.7,
    sfxVolume: 0.85,
    musicPlaying: false,
    _musicTimer: null,
    _step: 0,

    _ensureCtx() {
      if (this.muted || this.adMuted) return null;
      if (!this.ctx) {
        const AC = global.AudioContext || global.webkitAudioContext;
        if (!AC) return null;
        this.ctx = new AC();
      }
      if (this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    },

    setMuted(m) {
      this.muted = !!m;
      if (this.muted) this.stopMusic();
      else this.startMusic();
    },

    setMusicVolume(v) {
      this.musicVolume = Math.max(0, Math.min(1, Number(v)));
    },

    setSfxVolume(v) {
      this.sfxVolume = Math.max(0, Math.min(1, Number(v)));
    },

    setAdMuted(m) {
      this.adMuted = !!m;
      if (this.adMuted) this.stopMusic();
      else if (!this.muted) this.startMusic();
    },

    startMusic() {
      if (this.muted || this.adMuted || this.musicPlaying) return;
      const ctx = this._ensureCtx();
      if (!ctx) return;
      this.musicPlaying = true;
      const tickMs = 210; // ~142 BPM eighth notes
      const stepLoop = () => {
        if (!this.musicPlaying || this.muted || this.adMuted) return;
        const c = this._ensureCtx();
        if (c) {
          const now = c.currentTime;
          const idx = this._step % BASS_NOTES.length;

          // Warm punchy bass pulse
          const mVol = this.musicVolume;
          if (mVol > 0.01) {
            const bOsc = c.createOscillator();
            const bGain = c.createGain();
            bOsc.type = "triangle";
            bOsc.frequency.setValueAtTime(BASS_NOTES[idx], now);
            bGain.gain.setValueAtTime(0.036 * mVol, now);
            bGain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
            bOsc.connect(bGain);
            bGain.connect(c.destination);
            bOsc.start(now);
            bOsc.stop(now + 0.19);

            // Light shimmering arpeggio on alternating steps
            if (this._step % 2 === 0) {
              const aOsc = c.createOscillator();
              const aGain = c.createGain();
              aOsc.type = "sine";
              aOsc.frequency.setValueAtTime(ARP_NOTES[(this._step / 2) % ARP_NOTES.length], now);
              aGain.gain.setValueAtTime(0.018 * mVol, now);
              aGain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
              aOsc.connect(aGain);
              aGain.connect(c.destination);
              aOsc.start(now);
              aOsc.stop(now + 0.25);
            }
          }
          this._step += 1;
        }
        this._musicTimer = setTimeout(stepLoop, tickMs);
      };
      stepLoop();
    },

    stopMusic() {
      this.musicPlaying = false;
      if (this._musicTimer) {
        clearTimeout(this._musicTimer);
        this._musicTimer = null;
      }
    },

    _tone(freq, endFreq, dur, type = "sine", gainVal = 0.12, delay = 0) {
      if (this.sfxVolume <= 0.01) return;
      const ctx = this._ensureCtx();
      if (!ctx) return;
      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq !== freq) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + dur);
      }
      gain.gain.setValueAtTime(Math.max(0.001, gainVal * this.sfxVolume), now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + dur);
    },

    hop() {
      this._tone(340, 560, 0.085, "sine", 0.08);
    },

    bump() {
      this._tone(190, 340, 0.10, "triangle", 0.14, 0);
      this._tone(130, 75, 0.12, "square", 0.10, 0.03);
    },

    shockwave() {
      this._tone(680, 120, 0.30, "sawtooth", 0.16, 0);
      this._tone(960, 260, 0.28, "triangle", 0.14, 0.04);
    },

    shieldPickup() {
      this._tone(520, 780, 0.12, "triangle", 0.12, 0);
      this._tone(780, 1080, 0.16, "triangle", 0.12, 0.08);
    },

    shieldBreak() {
      this._tone(480, 140, 0.24, "sawtooth", 0.15);
    },

    starCollect(combo = 1) {
      const pitchBoost = Math.pow(1.10, Math.min(6, Math.max(0, combo - 1)));
      this._tone(587 * pitchBoost, 880 * pitchBoost, 0.11, "triangle", 0.13, 0);
      this._tone(880 * pitchBoost, 1174 * pitchBoost, 0.18, "triangle", 0.13, 0.08);
    },

    levelWin() {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
        this._tone(f, f * 1.02, 0.18, "triangle", 0.14, idx * 0.09);
      });
    },

    cannonCharge() {
      this._tone(240, 460, 0.22, "sawtooth", 0.04);
    },

    cannonFire() {
      this._tone(190, 55, 0.18, "square", 0.10);
    },

    tileFall() {
      this._tone(260, 95, 0.16, "triangle", 0.07);
    },

    lightning() {
      this._tone(920, 140, 0.18, "sawtooth", 0.14, 0);
      this._tone(130, 42, 0.42, "triangle", 0.16, 0.04);
    },

    die(isFire) {
      if (isFire) {
        this._tone(320, 70, 0.35, "sawtooth", 0.18, 0);
        this._tone(210, 50, 0.38, "square", 0.14, 0.05);
      } else {
        this._tone(240, 60, 0.30, "sawtooth", 0.16);
      }
    },
  };

  global.AudioFX = AudioFX;
})(window);

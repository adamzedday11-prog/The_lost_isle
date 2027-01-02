// Rich procedural Web Audio sound engine with glitch protection (voice limits,
// per-effect cooldown throttling, clean stop scheduling) and layered SFX.

export type AmbienceMode = 'island' | 'cave' | 'dimension' | 'voyage' | 'off';

class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private ambienceMode: AmbienceMode = 'off';
  private ambienceStop: (() => void) | null = null;
  private ambienceTimer: number | null = null;
  private activeVoices = 0;
  private readonly maxVoices = 24;
  private lastPlayed = new Map<string, number>();
  public muted = false;

  private canPlay(key: string, minGapMs: number): boolean {
    if (this.muted) return false;
    const now = performance.now();
    const prev = this.lastPlayed.get(key) || 0;
    if (now - prev < minGapMs) return false;
    this.lastPlayed.set(key, now);
    return true;
  }

  private ensure(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    try {
      if (!this.ctx) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return null;
        const ctx = new AudioCtx();
        const comp = ctx.createDynamicsCompressor();
        comp.threshold.value = -14;
        comp.knee.value = 18;
        comp.ratio.value = 5;
        comp.attack.value = 0.006;
        comp.release.value = 0.14;

        const master = ctx.createGain();
        master.gain.value = 0.82;

        comp.connect(master);
        master.connect(ctx.destination);

        this.ctx = ctx;
        this.compressor = comp;
        this.masterGain = master;
        this.noiseBuffer = this.buildNoiseBuffer(ctx, 2.0);
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx.state === 'running' ? this.ctx : null;
    } catch {
      return null;
    }
  }

  private get out(): AudioNode | null {
    return this.compressor || this.masterGain || this.ctx?.destination || null;
  }

  private buildNoiseBuffer(ctx: AudioContext, seconds: number): AudioBuffer {
    const len = Math.floor(ctx.sampleRate * seconds);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.950 * b2 + white * 0.048;
      data[i] = Math.max(-1, Math.min(1, (b0 + b1 + b2 + white * 0.18) * 1.8));
    }
    return buf;
  }

  public unlock() {
    if (this.muted || typeof window === 'undefined') return;
    if (!this.ctx) {
      this.ensure();
    } else if (this.ctx.state === 'suspended') {
      this.ctx.resume().then(() => {
        if (this.ambienceMode !== 'off' && !this.ambienceStop && !this.muted) {
          this.startAmbience(this.ambienceMode);
        }
      }).catch(() => {});
      return;
    }
    if (this.ambienceMode !== 'off' && !this.ambienceStop && !this.muted) {
      this.startAmbience(this.ambienceMode);
    }
  }

  public setMuted(m: boolean) {
    this.muted = m;
    if (m) {
      this.stopAmbienceNodes();
      if (this.masterGain && this.ctx) {
        this.masterGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.04);
      }
    } else {
      const ctx = this.ensure();
      if (ctx && this.masterGain) {
        this.masterGain.gain.setTargetAtTime(0.82, ctx.currentTime, 0.06);
      }
      if (this.ambienceMode !== 'off') {
        this.startAmbience(this.ambienceMode);
      }
    }
  }

  public setAmbience(mode: AmbienceMode) {
    if (this.ambienceMode === mode && (mode === 'off' || this.ambienceStop)) return;
    this.ambienceMode = mode;
    this.stopAmbienceNodes();
    if (mode !== 'off' && !this.muted) {
      this.startAmbience(mode);
    }
  }

  private stopAmbienceNodes() {
    if (this.ambienceTimer !== null) {
      window.clearInterval(this.ambienceTimer);
      this.ambienceTimer = null;
    }
    if (this.ambienceStop) {
      this.ambienceStop();
      this.ambienceStop = null;
    }
  }

  private startAmbience(mode: Exclude<AmbienceMode, 'off'>) {
    const ctx = this.ctx;
    const dest = this.out;
    if (!ctx || !dest || !this.noiseBuffer || ctx.state !== 'running') return;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.connect(dest);

    const stoppers: Array<() => void> = [];

    if (mode === 'island' || mode === 'voyage') {
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      src.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = mode === 'voyage' ? 440 : 300;
      filter.Q.value = 0.7;

      const lfo = ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.value = mode === 'voyage' ? 0.22 : 0.13;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = mode === 'voyage' ? 160 : 110;
      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);

      const waveVol = ctx.createGain();
      waveVol.gain.value = mode === 'voyage' ? 0.065 : 0.045;
      src.connect(filter);
      filter.connect(waveVol);
      waveVol.connect(gain);

      src.start();
      lfo.start();
      stoppers.push(() => {
        try {
          src.stop();
          lfo.stop();
          src.disconnect();
          lfo.disconnect();
          filter.disconnect();
          waveVol.disconnect();
        } catch {
          // ignore
        }
      });

      gain.gain.setTargetAtTime(1, ctx.currentTime, 0.5);

      if (mode === 'island') {
        this.ambienceTimer = window.setInterval(() => {
          if (this.muted) return;
          const r = Math.random();
          if (r < 0.22) this.playSeagull();
          else if (r < 0.34) this.playSheep();
        }, 7000);
      }
    } else if (mode === 'cave' || mode === 'dimension') {
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      src.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = mode === 'dimension' ? 280 : 135;
      filter.Q.value = mode === 'dimension' ? 2.4 : 1.5;

      const humGain = ctx.createGain();
      humGain.gain.value = 0.04;

      src.connect(filter);
      filter.connect(humGain);
      humGain.connect(gain);
      src.start();

      stoppers.push(() => {
        try {
          src.stop();
          src.disconnect();
          filter.disconnect();
          humGain.disconnect();
        } catch {
          // ignore
        }
      });

      gain.gain.setTargetAtTime(1, ctx.currentTime, 0.6);

      this.ambienceTimer = window.setInterval(() => {
        if (this.muted || Math.random() > 0.5) return;
        if (mode === 'dimension') this.playCrystalShimmer();
        else this.playWaterDrip();
      }, 3200);
    }

    this.ambienceStop = () => {
      const t = ctx.currentTime;
      try {
        gain.gain.setTargetAtTime(0.0001, t, 0.12);
      } catch {
        // ignore
      }
      window.setTimeout(() => {
        for (const s of stoppers) s();
        try {
          gain.disconnect();
        } catch {
          // ignore
        }
      }, 280);
    };
  }

  private playTone(
    freq: number,
    endFreq: number,
    duration: number,
    volume: number,
    type: OscillatorType = 'sine',
    delay = 0
  ) {
    if (this.activeVoices >= this.maxVoices) return;
    const ctx = this.ensure();
    const dest = this.out;
    if (!ctx || !dest) return;
    const t = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(25, freq), t);
    if (endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(25, endFreq), t + duration);
    }
    const safeVol = Math.max(0.001, Math.min(0.28, volume));
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(safeVol, t + Math.min(0.012, duration * 0.25));
    gain.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(0.03, duration));
    osc.connect(gain);
    gain.connect(dest);
    this.activeVoices++;
    osc.onended = () => {
      this.activeVoices = Math.max(0, this.activeVoices - 1);
      try {
        osc.disconnect();
        gain.disconnect();
      } catch {
        // ignore
      }
    };
    osc.start(t);
    osc.stop(t + duration + 0.03);
  }

  private playNoiseBurst(
    duration: number,
    centerFreq: number,
    volume: number,
    q = 1.2,
    delay = 0,
    type: BiquadFilterType = 'bandpass'
  ) {
    if (this.activeVoices >= this.maxVoices) return;
    const ctx = this.ensure();
    const dest = this.out;
    if (!ctx || !dest || !this.noiseBuffer) return;
    const t = ctx.currentTime + delay;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const offset = Math.random() * Math.max(0.1, this.noiseBuffer.duration - duration - 0.15);

    const filter = ctx.createBiquadFilter();
    filter.type = type;
    filter.frequency.value = centerFreq;
    filter.Q.value = q;

    const gain = ctx.createGain();
    const safeVol = Math.max(0.001, Math.min(0.25, volume));
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(safeVol, t + Math.min(0.008, duration * 0.2));
    gain.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(0.03, duration));

    src.connect(filter);
    filter.connect(gain);
    gain.connect(dest);
    this.activeVoices++;
    src.onended = () => {
      this.activeVoices = Math.max(0, this.activeVoices - 1);
      try {
        src.disconnect();
        filter.disconnect();
        gain.disconnect();
      } catch {
        // ignore
      }
    };
    src.start(t, offset, duration + 0.03);
    src.stop(t + duration + 0.04);
  }

  private playSeagull() {
    if (!this.canPlay('seagull', 2500)) return;
    const base = 1350 + Math.random() * 240;
    this.playTone(base, base * 1.16, 0.12, 0.014, 'sine', 0);
    this.playTone(base * 1.16, base * 0.78, 0.24, 0.012, 'sine', 0.11);
  }

  public playSheep() {
    if (!this.canPlay('sheep', 1600)) return;
    const base = 290 + Math.random() * 45;
    this.playTone(base, base * 1.08, 0.1, 0.032, 'sawtooth', 0);
    this.playTone(base * 1.06, base * 0.94, 0.1, 0.028, 'sawtooth', 0.09);
    this.playTone(base * 0.98, base * 0.85, 0.13, 0.024, 'triangle', 0.18);
  }

  private playCrystalShimmer() {
    if (!this.canPlay('shimmer', 1200)) return;
    const notes = [880, 1174.66, 1567.98, 2093];
    const f = notes[Math.floor(Math.random() * notes.length)];
    this.playTone(f, f * 1.02, 0.38, 0.022, 'sine');
  }

  private playWaterDrip() {
    if (!this.canPlay('drip', 900)) return;
    const base = 900 + Math.random() * 480;
    this.playTone(base, base * 1.5, 0.08, 0.02, 'sine', 0);
    this.playTone(base * 0.95, base * 1.4, 0.07, 0.01, 'sine', 0.16);
  }

  public playHitStone(isRare = false) {
    if (!this.canPlay('hitStone', 65)) return;
    const jitter = 0.92 + Math.random() * 0.16;
    this.playTone(130 * jitter, 58 * jitter, 0.09, 0.11, 'sine');
    const clink = (isRare ? 1180 : 620) * jitter;
    this.playTone(clink, clink * 0.72, isRare ? 0.14 : 0.085, isRare ? 0.07 : 0.055, 'triangle');
    this.playNoiseBurst(0.06, isRare ? 2000 : 1050, 0.085, 1.3);
  }

  public playHitWood() {
    if (!this.canPlay('hitWood', 65)) return;
    const jitter = 0.9 + Math.random() * 0.2;
    this.playTone(175 * jitter, 68 * jitter, 0.1, 0.14, 'triangle');
    this.playNoiseBurst(0.075, 780 * jitter, 0.05, 0.9, 0.01);
  }

  public playBreak(isRare = false) {
    if (!this.canPlay('break', 70)) return;
    this.playNoiseBurst(0.2, 620, 0.14, 0.85, 0, 'lowpass');
    this.playTone(120, 42, 0.17, 0.13, 'sine');
    if (isRare) {
      [587.33, 880, 1174.66, 1567.98].forEach((freq, i) => {
        this.playTone(freq, freq, 0.3, 0.065, 'sine', i * 0.04);
      });
    } else {
      this.playTone(293.66, 280, 0.15, 0.06, 'triangle', 0);
      this.playTone(440, 425, 0.16, 0.06, 'triangle', 0.04);
    }
  }

  public playGemCollect(res: 'gold' | 'lapis' | 'diamond' | 'ruby' | 'emerald' | 'amethyst') {
    if (!this.canPlay('gem', 90)) return;
    const chords: Record<'gold' | 'lapis' | 'diamond' | 'ruby' | 'emerald' | 'amethyst', number[]> = {
      gold: [659.25, 880, 1174.66],
      lapis: [698.46, 932.33, 1396.91],
      diamond: [880, 1174.66, 1567.98, 2093],
      ruby: [783.99, 987.77, 1318.51, 1567.98],
      amethyst: [987.77, 1244.51, 1567.98, 1975.53],
      emerald: [1046.5, 1318.51, 1567.98, 2093, 2637.02],
    };
    chords[res].forEach((f, i) => {
      this.playTone(f, f, 0.28, 0.058, 'sine', i * 0.042);
    });
  }

  public playCoin() {
    if (!this.canPlay('coin', 70)) return;
    this.playTone(987.77, 987.77, 0.13, 0.085, 'sine', 0);
    this.playTone(1318.51, 1318.51, 0.24, 0.095, 'sine', 0.05);
  }

  public playStep(surface: 'grass' | 'sand' | 'stone' | 'wood') {
    if (!this.canPlay('step', 180)) return;
    const j = 0.88 + Math.random() * 0.24;
    if (surface === 'stone') {
      this.playNoiseBurst(0.036, 980 * j, 0.04, 2.2);
    } else if (surface === 'wood') {
      this.playTone(145 * j, 75 * j, 0.06, 0.055, 'triangle');
    } else if (surface === 'sand') {
      this.playNoiseBurst(0.058, 1350 * j, 0.038, 0.9);
    } else {
      this.playNoiseBurst(0.044, 680 * j, 0.03, 1.1);
    }
  }

  public playDig() {
    if (!this.canPlay('dig', 160)) return;
    this.playNoiseBurst(0.18, 420, 0.14, 0.9, 0, 'lowpass');
    this.playTone(110, 52, 0.16, 0.12, 'triangle');
  }

  public playPortal() {
    if (!this.canPlay('portal', 300)) return;
    this.playTone(220, 880, 0.65, 0.09, 'sine', 0);
    this.playTone(330, 1320, 0.65, 0.06, 'triangle', 0.05);
    this.playNoiseBurst(0.55, 1100, 0.09, 2.2, 0.02);
  }

  public playDragonRoar() {
    if (!this.canPlay('dragon', 900)) return;
    this.playTone(145, 52, 0.65, 0.18, 'sawtooth', 0);
    this.playTone(95, 38, 0.72, 0.16, 'square', 0.03);
    this.playNoiseBurst(0.65, 320, 0.15, 0.7, 0.02, 'lowpass');
  }

  public playTrade() {
    if (!this.canPlay('trade', 150)) return;
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      this.playTone(f, f, 0.25, 0.07, 'sine', i * 0.055);
    });
  }

  public playEquip() {
    if (!this.canPlay('equip', 100)) return;
    this.playTone(340, 560, 0.09, 0.075, 'triangle', 0);
    this.playTone(580, 820, 0.11, 0.06, 'sine', 0.05);
  }

  public playChat() {
    if (!this.canPlay('chat', 180)) return;
    this.playTone(720, 960, 0.09, 0.045, 'sine');
  }

  public playCaveTransition() {
    if (!this.canPlay('cave', 250)) return;
    this.playNoiseBurst(0.34, 360, 0.09, 0.7, 0, 'lowpass');
    this.playTone(185, 72, 0.38, 0.11, 'sine');
  }

  public playBoatLaunch() {
    if (!this.canPlay('boat', 300)) return;
    this.playNoiseBurst(0.42, 620, 0.14, 0.65, 0, 'lowpass');
    [146.83, 220, 293.66, 440].forEach((freq, i) => {
      this.playTone(freq * 0.99, freq, 0.68, i < 2 ? 0.068 : 0.045, 'triangle', i * 0.035);
    });
  }

  public playRockCrash() {
    if (!this.canPlay('crash', 300)) return;
    this.playTone(95, 32, 0.38, 0.2, 'sawtooth');
    this.playNoiseBurst(0.18, 280, 0.18, 0.8, 0, 'lowpass');
  }

  public playThunder() {
    if (!this.canPlay('thunder', 400)) return;
    this.playNoiseBurst(0.95, 140, 0.18, 0.55, 0, 'lowpass');
    this.playTone(62, 34, 0.78, 0.11, 'sine');
  }

  public playChestOpen(isGrand = false) {
    if (!this.canPlay('chest', 200)) return;
    this.playTone(190, 95, 0.08, 0.11, 'triangle');
    const notes = isGrand
      ? [392, 523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98]
      : [523.25, 659.25, 783.99, 1046.5, 1318.51];
    notes.forEach((f, i) => {
      this.playTone(f, f, isGrand ? 0.55 : 0.38, 0.075, 'triangle', 0.07 + i * 0.07);
    });
  }

  public playLevelUp() {
    if (!this.canPlay('levelup', 300)) return;
    [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((f, i) => {
      this.playTone(f, f, 0.35, 0.075, 'triangle', i * 0.06);
    });
  }

  public playQuestComplete() {
    if (!this.canPlay('quest', 220)) return;
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
      this.playTone(freq, freq, 0.4, 0.085, 'triangle', i * 0.08);
    });
  }

  public playUpgrade() {
    if (!this.canPlay('upgrade', 120)) return;
    this.playTone(1480, 1420, 0.11, 0.05, 'triangle', 0);
    [440, 554.37, 659.25, 880].forEach((freq, i) => {
      this.playTone(freq, freq, 0.25, 0.075, 'sine', 0.04 + i * 0.05);
    });
  }

  public playCaptainGreet() {
    if (!this.canPlay('captain', 250)) return;
    this.playTone(587.33, 783.99, 0.11, 0.06, 'sine', 0);
    this.playTone(783.99, 1046.5, 0.16, 0.07, 'sine', 0.1);
  }

  public playUiClick() {
    if (!this.canPlay('ui', 45)) return;
    this.playTone(520, 360, 0.042, 0.036, 'triangle');
  }

  public playError() {
    if (!this.canPlay('err', 120)) return;
    this.playTone(180, 130, 0.08, 0.08, 'sawtooth', 0);
    this.playTone(135, 95, 0.11, 0.07, 'sawtooth', 0.07);
  }

  public playSwordSwing() {
    if (!this.canPlay('sword', 65)) return;
    this.playNoiseBurst(0.1, 1450, 0.075, 1.8);
    this.playTone(420, 175, 0.085, 0.05, 'triangle');
  }

  public playMobHit(hostile: boolean) {
    if (!this.canPlay('mobHit', 65)) return;
    if (hostile) {
      this.playTone(165, 72, 0.095, 0.12, 'sawtooth');
      this.playNoiseBurst(0.055, 620, 0.08, 1.2);
    } else {
      this.playTone(290, 210, 0.085, 0.075, 'sine');
    }
  }

  public playMobDefeat(hostile: boolean) {
    if (!this.canPlay('mobDefeat', 100)) return;
    if (hostile) {
      this.playNoiseBurst(0.15, 480, 0.1, 0.9);
      [330, 440, 587.33].forEach((f, i) => {
        this.playTone(f, f * 1.05, 0.2, 0.065, 'triangle', i * 0.045);
      });
    } else {
      this.playTone(440, 620, 0.12, 0.06, 'sine');
    }
  }

  public playPlayerHurt() {
    if (!this.canPlay('hurt', 160)) return;
    this.playTone(150, 68, 0.16, 0.14, 'sawtooth');
    this.playNoiseBurst(0.11, 340, 0.11, 0.9);
  }

  public playTame() {
    if (!this.canPlay('tame', 200)) return;
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      this.playTone(f, f * 1.03, 0.22, 0.075, 'sine', i * 0.06);
    });
  }

  public playEat() {
    if (!this.canPlay('eat', 120)) return;
    this.playNoiseBurst(0.055, 850, 0.07, 1.1, 0);
    this.playNoiseBurst(0.055, 980, 0.07, 1.1, 0.08);
    this.playTone(540, 720, 0.11, 0.055, 'sine', 0.15);
  }
}

export const sound = new SoundEngine();

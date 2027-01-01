// Rich procedural Web Audio sound engine with master dynamics compressor,
// layered SFX, maritime voyage audio, and live ocean/cave ambience.

export type AmbienceMode = 'island' | 'cave' | 'voyage' | 'off';

class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private ambienceMode: AmbienceMode = 'off';
  private ambienceGain: GainNode | null = null;
  private ambienceStop: (() => void) | null = null;
  private ambienceTimer: number | null = null;
  public muted = false;

  private ensure(): AudioContext | null {
    if (this.muted) return null;
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      const ctx = new AudioCtx();
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -16;
      comp.knee.value = 18;
      comp.ratio.value = 4;
      comp.attack.value = 0.005;
      comp.release.value = 0.16;

      const master = ctx.createGain();
      master.gain.value = 0.85;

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
    return this.ctx;
  }

  private get out(): AudioNode | null {
    return this.compressor || this.masterGain || this.ctx?.destination || null;
  }

  private buildNoiseBuffer(ctx: AudioContext, seconds: number): AudioBuffer {
    const len = Math.floor(ctx.sampleRate * seconds);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    // Soft pink-ish noise feels much warmer and less harsh than raw white noise
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.950 * b2 + white * 0.048;
      data[i] = Math.max(-1, Math.min(1, (b0 + b1 + b2 + white * 0.18) * 1.9));
    }
    return buf;
  }

  public unlock() {
    this.ensure();
    if (this.ambienceMode !== 'off' && !this.muted) {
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
        this.masterGain.gain.setTargetAtTime(0.85, ctx.currentTime, 0.06);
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
    this.ambienceGain = null;
  }

  private startAmbience(mode: Exclude<AmbienceMode, 'off'>) {
    const ctx = this.ctx;
    const dest = this.out;
    if (!ctx || !dest || !this.noiseBuffer || ctx.state === 'suspended') return;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.connect(dest);
    this.ambienceGain = gain;

    const stoppers: Array<() => void> = [];

    if (mode === 'island' || mode === 'voyage') {
      // Gentle swelling ocean surf
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      src.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = mode === 'voyage' ? 460 : 320;
      filter.Q.value = 0.7;

      const lfo = ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.value = mode === 'voyage' ? 0.24 : 0.14;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = mode === 'voyage' ? 190 : 120;
      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);

      const waveVol = ctx.createGain();
      waveVol.gain.value = mode === 'voyage' ? 0.08 : 0.055;
      const volLfo = ctx.createGain();
      volLfo.gain.value = mode === 'voyage' ? 0.032 : 0.024;
      lfo.connect(volLfo);
      volLfo.connect(waveVol.gain);

      src.connect(filter);
      filter.connect(waveVol);
      waveVol.connect(gain);

      src.start();
      lfo.start();
      stoppers.push(() => {
        try {
          src.stop();
          lfo.stop();
        } catch {
          // ignore
        }
      });

      gain.gain.setTargetAtTime(1, ctx.currentTime, 0.5);

      // Occasional distant gentle seagull call on islands
      if (mode === 'island') {
        this.ambienceTimer = window.setInterval(() => {
          if (this.muted || Math.random() > 0.35) return;
          this.playSeagull();
        }, 6500);
      }
    } else if (mode === 'cave') {
      // Warm deep cavern air resonance + echoing water droplets
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      src.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 140;
      filter.Q.value = 1.6;

      const humGain = ctx.createGain();
      humGain.gain.value = 0.045;

      src.connect(filter);
      filter.connect(humGain);
      humGain.connect(gain);
      src.start();

      stoppers.push(() => {
        try {
          src.stop();
        } catch {
          // ignore
        }
      });

      gain.gain.setTargetAtTime(1, ctx.currentTime, 0.6);

      this.ambienceTimer = window.setInterval(() => {
        if (this.muted || Math.random() > 0.55) return;
        this.playWaterDrip();
      }, 2800);
    }

    this.ambienceStop = () => {
      const t = ctx.currentTime;
      gain.gain.setTargetAtTime(0.0001, t, 0.12);
      window.setTimeout(() => {
        for (const s of stoppers) s();
        try {
          gain.disconnect();
        } catch {
          // ignore
        }
      }, 260);
    };
  }

  private playSeagull() {
    const ctx = this.ensure();
    const dest = this.out;
    if (!ctx || !dest) return;
    const now = ctx.currentTime;
    const base = 1350 + Math.random() * 250;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(base, now);
    osc.frequency.exponentialRampToValueAtTime(base * 1.18, now + 0.1);
    osc.frequency.exponentialRampToValueAtTime(base * 0.78, now + 0.34);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.014, now + 0.06);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.36);
    osc.connect(g);
    g.connect(dest);
    osc.start(now);
    osc.stop(now + 0.38);
  }

  private playWaterDrip() {
    const ctx = this.ensure();
    const dest = this.out;
    if (!ctx || !dest) return;
    const now = ctx.currentTime;
    const base = 900 + Math.random() * 520;
    [0, 0.17].forEach((delay, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(base * (idx === 0 ? 1 : 0.96), now + delay);
      osc.frequency.exponentialRampToValueAtTime(base * 1.55, now + delay + 0.065);
      g.gain.setValueAtTime(idx === 0 ? 0.022 : 0.008, now + delay);
      g.gain.exponentialRampToValueAtTime(0.0001, now + delay + 0.09);
      osc.connect(g);
      g.connect(dest);
      osc.start(now + delay);
      osc.stop(now + delay + 0.1);
    });
  }

  private playTone(
    freq: number,
    endFreq: number,
    duration: number,
    volume: number,
    type: OscillatorType = 'sine',
    delay = 0
  ) {
    const ctx = this.ensure();
    const dest = this.out;
    if (!ctx || !dest) return;
    const t = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), t + duration);
    }
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(volume, t + Math.min(0.012, duration * 0.25));
    gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    osc.connect(gain);
    gain.connect(dest);
    osc.start(t);
    osc.stop(t + duration + 0.02);
  }

  private playNoiseBurst(
    duration: number,
    centerFreq: number,
    volume: number,
    q = 1.2,
    delay = 0,
    type: BiquadFilterType = 'bandpass'
  ) {
    const ctx = this.ensure();
    const dest = this.out;
    if (!ctx || !dest || !this.noiseBuffer) return;
    const t = ctx.currentTime + delay;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const offset = Math.random() * Math.max(0.1, this.noiseBuffer.duration - duration - 0.1);

    const filter = ctx.createBiquadFilter();
    filter.type = type;
    filter.frequency.value = centerFreq;
    filter.Q.value = q;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(volume, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(dest);
    src.start(t, offset, duration + 0.02);
  }

  public playHitStone(isRare = false) {
    const jitter = 0.92 + Math.random() * 0.18;
    // Deep rock thud
    this.playTone(130 * jitter, 58 * jitter, 0.09, 0.11, 'sine');
    // Metallic pickaxe clink
    const clink = (isRare ? 1180 : 620) * jitter;
    this.playTone(clink, clink * 0.72, isRare ? 0.16 : 0.09, isRare ? 0.075 : 0.06, 'triangle');
    // Harmonic steel ping
    this.playTone(clink * 2.1, clink * 1.9, isRare ? 0.2 : 0.08, isRare ? 0.045 : 0.025, 'sine', 0.004);
    // Gravel crunch
    this.playNoiseBurst(0.065, isRare ? 2100 : 1050, 0.095, 1.3);
  }

  public playHitWood() {
    const jitter = 0.9 + Math.random() * 0.22;
    // Warm hollow knock
    this.playTone(175 * jitter, 68 * jitter, 0.11, 0.16, 'triangle');
    this.playTone(340 * jitter, 150 * jitter, 0.065, 0.065, 'sine');
    // Subtle bark/leaf rustle
    this.playNoiseBurst(0.085, 780 * jitter, 0.055, 0.9, 0.01);
  }

  public playBreak(isRare = false) {
    // Rich crumbling shatter
    this.playNoiseBurst(0.22, 620, 0.15, 0.85, 0, 'lowpass');
    this.playNoiseBurst(0.14, 1800, 0.08, 1.4, 0.02);
    this.playTone(120, 42, 0.18, 0.14, 'sine');

    if (isRare) {
      [587.33, 880, 1174.66, 1567.98].forEach((freq, i) => {
        this.playTone(freq, freq, 0.34, 0.075, 'sine', i * 0.045);
        this.playTone(freq * 1.5, freq * 1.5, 0.22, 0.025, 'triangle', i * 0.045 + 0.01);
      });
    } else {
      [293.66, 440].forEach((freq, i) => {
        this.playTone(freq, freq * 0.96, 0.18, 0.07, 'triangle', i * 0.04);
      });
    }
  }

  public playGemCollect(res: 'gold' | 'diamond' | 'ruby' | 'emerald' | 'amethyst') {
    const chords: Record<'gold' | 'diamond' | 'ruby' | 'emerald' | 'amethyst', number[]> = {
      gold: [659.25, 880, 1174.66],
      diamond: [880, 1174.66, 1567.98, 2093],
      ruby: [783.99, 987.77, 1318.51, 1567.98],
      emerald: [987.77, 1318.51, 1567.98, 1975.53],
      amethyst: [1046.5, 1318.51, 1567.98, 2093, 2637.02],
    };
    const notes = chords[res];
    notes.forEach((f, i) => {
      this.playTone(f, f, 0.3, 0.062, 'sine', i * 0.042);
    });
  }

  public playCoin() {
    // Crisp dual metallic coin clink with high sparkle
    this.playTone(987.77, 987.77, 0.14, 0.09, 'sine', 0);
    this.playTone(1318.51, 1318.51, 0.26, 0.1, 'sine', 0.055);
    this.playTone(2637.02, 2637.02, 0.18, 0.03, 'triangle', 0.06);
  }

  public playStep(surface: 'grass' | 'sand' | 'stone' | 'wood') {
    const j = 0.88 + Math.random() * 0.24;
    if (surface === 'stone') {
      this.playNoiseBurst(0.036, 980 * j, 0.045, 2.2);
      this.playTone(210 * j, 120 * j, 0.035, 0.025, 'triangle');
    } else if (surface === 'wood') {
      this.playTone(145 * j, 75 * j, 0.065, 0.06, 'triangle');
      this.playNoiseBurst(0.03, 420 * j, 0.032, 1.4);
    } else if (surface === 'sand') {
      this.playNoiseBurst(0.065, 1350 * j, 0.042, 0.9);
    } else {
      this.playNoiseBurst(0.048, 680 * j, 0.032, 1.1);
    }
  }

  public playCaveTransition() {
    // Stone echo swoosh entering/leaving cavern
    this.playNoiseBurst(0.38, 360, 0.1, 0.7, 0, 'lowpass');
    this.playTone(185, 72, 0.42, 0.12, 'sine');
    this.playTone(277, 110, 0.36, 0.05, 'triangle', 0.04);
  }

  public playBoatLaunch() {
    // Rolling sea splash
    this.playNoiseBurst(0.48, 620, 0.16, 0.65, 0, 'lowpass');
    this.playNoiseBurst(0.28, 1650, 0.06, 1.1, 0.08);
    // Warm wooden ship horn fifth chord
    [146.83, 220, 293.66, 440].forEach((freq, i) => {
      this.playTone(freq * 0.99, freq, 0.75, i < 2 ? 0.075 : 0.05, 'triangle', i * 0.035);
    });
  }

  public playRockCrash() {
    // Heavy boulder collision boom + wood crack + huge ocean splash
    this.playTone(95, 32, 0.42, 0.24, 'sawtooth');
    this.playNoiseBurst(0.18, 280, 0.2, 0.8, 0, 'lowpass');
    this.playNoiseBurst(0.45, 920, 0.14, 0.7, 0.06);
    this.playTone(240, 88, 0.16, 0.12, 'square', 0.01);
  }

  public playThunder() {
    // Rolling distant storm thunder
    this.playNoiseBurst(1.1, 140, 0.2, 0.55, 0, 'lowpass');
    this.playNoiseBurst(0.8, 360, 0.1, 0.7, 0.05, 'lowpass');
    this.playTone(62, 34, 0.85, 0.12, 'sine');
  }

  public playChestOpen(isGrand = false) {
    // Wooden latch pop
    this.playTone(190, 95, 0.08, 0.12, 'triangle');
    this.playNoiseBurst(0.12, 850, 0.08, 1.1, 0.02);
    // Golden treasure shimmer fanfare
    const notes = isGrand
      ? [392, 523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98]
      : [523.25, 659.25, 783.99, 1046.5, 1318.51];
    notes.forEach((f, i) => {
      this.playTone(f, f, isGrand ? 0.65 : 0.42, isGrand ? 0.085 : 0.075, 'triangle', 0.07 + i * 0.075);
      this.playTone(f * 2, f * 2, 0.3, 0.028, 'sine', 0.09 + i * 0.075);
    });
    if (isGrand) {
      this.playTone(130.81, 130.81, 1.1, 0.11, 'sine', 0.08);
      this.playTone(196, 196, 1.0, 0.08, 'triangle', 0.12);
    }
  }

  public playLevelUp() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51];
    notes.forEach((f, i) => {
      this.playTone(f, f, 0.38, 0.08, 'triangle', i * 0.065);
    });
    this.playTone(261.63, 261.63, 0.55, 0.08, 'sine', 0);
  }

  public playQuestComplete() {
    const fanfare = [523.25, 659.25, 783.99, 1046.5];
    fanfare.forEach((freq, i) => {
      this.playTone(freq, freq, 0.46, 0.095, 'triangle', i * 0.09);
      this.playTone(freq * 1.5, freq * 1.5, 0.3, 0.03, 'sine', i * 0.09 + 0.015);
    });
    this.playTone(261.63, 261.63, 0.62, 0.08, 'sine', 0);
  }

  public playUpgrade() {
    // Forged anvil ring + bright ascending chord
    this.playTone(1480, 1420, 0.12, 0.055, 'triangle', 0);
    [440, 554.37, 659.25, 880].forEach((freq, i) => {
      this.playTone(freq, freq, 0.28, 0.085, 'sine', 0.04 + i * 0.055);
    });
  }

  public playCaptainGreet() {
    // Friendly nautical bosun whistle greeting
    this.playTone(587.33, 783.99, 0.11, 0.065, 'sine', 0);
    this.playTone(783.99, 1046.5, 0.18, 0.075, 'sine', 0.11);
  }

  public playUiClick() {
    this.playTone(520, 360, 0.045, 0.04, 'triangle');
  }

  public playError() {
    this.playTone(180, 130, 0.09, 0.09, 'sawtooth', 0);
    this.playTone(135, 95, 0.12, 0.08, 'sawtooth', 0.08);
  }

  public playSwordSwing() {
    this.playNoiseBurst(0.11, 1450, 0.085, 1.8);
    this.playTone(420, 175, 0.09, 0.055, 'triangle');
  }

  public playMobHit(hostile: boolean) {
    if (hostile) {
      this.playTone(165, 72, 0.1, 0.13, 'sawtooth');
      this.playNoiseBurst(0.06, 620, 0.09, 1.2);
    } else {
      this.playTone(290, 210, 0.09, 0.08, 'sine');
    }
  }

  public playMobDefeat(hostile: boolean) {
    if (hostile) {
      this.playNoiseBurst(0.16, 480, 0.11, 0.9);
      [330, 440, 587.33].forEach((f, i) => {
        this.playTone(f, f * 1.05, 0.22, 0.07, 'triangle', i * 0.045);
      });
    } else {
      this.playTone(440, 620, 0.12, 0.065, 'sine');
    }
  }

  public playPlayerHurt() {
    this.playTone(150, 68, 0.18, 0.16, 'sawtooth');
    this.playNoiseBurst(0.12, 340, 0.12, 0.9);
  }

  public playTame() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      this.playTone(f, f * 1.03, 0.24, 0.08, 'sine', i * 0.06);
    });
  }

  public playEat() {
    this.playNoiseBurst(0.06, 850, 0.08, 1.1, 0);
    this.playNoiseBurst(0.06, 980, 0.08, 1.1, 0.09);
    this.playTone(540, 720, 0.12, 0.06, 'sine', 0.16);
  }
}

export const sound = new SoundEngine();

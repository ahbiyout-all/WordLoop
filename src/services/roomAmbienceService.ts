import {
  DEFAULT_ROOM_AMBIENCE_VOLUME,
  RoomAmbienceId,
  ambienceVolumeToGain,
  normalizeAmbienceVolume,
} from '../utils/roomAtmosphereUtils';

const AMBIENCE_VOLUME_STORAGE_KEY = 'wordloop_room_ambience_volume';

/**
 * 100% offline Web Audio API ambient soundscape engine for Lumi's Study Room.
 * Synthesizes gentle rain, cozy fireplace crackle, autumn-night crickets,
 * and soft forest/library breeze with zero external audio files or network calls.
 */
class RoomAmbienceService {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private activeSource: AudioBufferSourceNode | null = null;
  private activeLfo: OscillatorNode | null = null;
  private activeAuxNodes: AudioNode[] = [];
  private schedulerId: number | null = null;
  private crackleBuffer: AudioBuffer | null = null;
  private currentPreset: RoomAmbienceId = 'off';
  private volume: number = this.loadSavedVolume();

  private loadSavedVolume(): number {
    if (typeof window === 'undefined') return DEFAULT_ROOM_AMBIENCE_VOLUME;
    try {
      const raw = window.localStorage.getItem(AMBIENCE_VOLUME_STORAGE_KEY);
      if (raw === null) return DEFAULT_ROOM_AMBIENCE_VOLUME;
      const parsed = Number(raw);
      return Number.isFinite(parsed)
        ? normalizeAmbienceVolume(parsed)
        : DEFAULT_ROOM_AMBIENCE_VOLUME;
    } catch {
      return DEFAULT_ROOM_AMBIENCE_VOLUME;
    }
  }

  private saveVolume(val: number): void {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(AMBIENCE_VOLUME_STORAGE_KEY, String(val));
    } catch {}
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      try {
        this.ctx = new AudioCtx();
      } catch {
        return null;
      }
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private createNoiseBuffer(ctx: AudioContext, kind: 'pink' | 'brown'): AudioBuffer {
    const durationSec = 3;
    const length = Math.max(1, Math.floor(ctx.sampleRate * durationSec));
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    if (kind === 'brown') {
      let lastOut = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        lastOut = (lastOut + 0.02 * white) / 1.02;
        data[i] = Math.max(-1, Math.min(1, lastOut * 2.8));
      }
      return buffer;
    }

    // Pink noise approximation (Paul Kellet's filter)
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    let b3 = 0;
    let b4 = 0;
    let b5 = 0;
    let b6 = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      const sample = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.07;
      b6 = white * 0.115926;
      data[i] = Math.max(-1, Math.min(1, sample));
    }
    return buffer;
  }

  private getCrackleBuffer(ctx: AudioContext): AudioBuffer {
    if (this.crackleBuffer && this.crackleBuffer.sampleRate === ctx.sampleRate) {
      return this.crackleBuffer;
    }
    const len = Math.max(1, Math.floor(ctx.sampleRate * 0.032));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const decay = Math.pow(1 - i / len, 2.2);
      ch[i] = (Math.random() * 2 - 1) * decay;
    }
    this.crackleBuffer = buf;
    return buf;
  }

  private scheduleCricketPhrase(
    ctx: AudioContext,
    target: AudioNode,
    baseFreq: number,
    peakGain: number,
    pulses: number,
    offsetSec: number
  ): void {
    const startBase = ctx.currentTime + offsetSec;
    const pulseDur = 0.022;
    const pulseGap = 0.044;

    for (let i = 0; i < pulses; i++) {
      const t0 = startBase + i * pulseGap;
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(baseFreq + (i % 2 === 0 ? 0 : 35), t0);

      env.gain.setValueAtTime(0.0001, t0);
      env.gain.linearRampToValueAtTime(peakGain, t0 + 0.005);
      env.gain.exponentialRampToValueAtTime(0.0001, t0 + pulseDur);

      osc.connect(env);
      env.connect(target);
      osc.onended = () => {
        try {
          osc.disconnect();
          env.disconnect();
        } catch {}
      };
      osc.start(t0);
      osc.stop(t0 + pulseDur + 0.004);
    }
  }

  private scheduleFireCrackle(ctx: AudioContext, target: AudioNode, offsetSec: number): void {
    const t0 = ctx.currentTime + offsetSec;
    const src = ctx.createBufferSource();
    src.buffer = this.getCrackleBuffer(ctx);

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1100 + Math.random() * 1300, t0);
    bp.Q.setValueAtTime(1.6, t0);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.07 + Math.random() * 0.09, t0);

    src.connect(bp);
    bp.connect(gain);
    gain.connect(target);
    src.onended = () => {
      try {
        src.disconnect();
        bp.disconnect();
        gain.disconnect();
      } catch {}
    };
    src.start(t0);
  }

  private teardownActiveNodes(): void {
    if (this.schedulerId !== null && typeof window !== 'undefined') {
      window.clearInterval(this.schedulerId);
      this.schedulerId = null;
    }
    try {
      this.activeSource?.stop();
      this.activeSource?.disconnect();
    } catch {}
    try {
      this.activeLfo?.stop();
      this.activeLfo?.disconnect();
    } catch {}
    for (const node of this.activeAuxNodes) {
      try {
        node.disconnect();
      } catch {}
    }
    this.activeSource = null;
    this.activeLfo = null;
    this.activeAuxNodes = [];
  }

  public getPreset(): RoomAmbienceId {
    return this.currentPreset;
  }

  public getVolume(): number {
    return this.volume;
  }

  public setVolume(nextVolume: number): void {
    this.volume = normalizeAmbienceVolume(nextVolume);
    this.saveVolume(this.volume);
    if (this.ctx && this.masterGain && this.currentPreset !== 'off') {
      try {
        const now = this.ctx.currentTime;
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setTargetAtTime(ambienceVolumeToGain(this.volume), now, 0.08);
      } catch {}
    }
  }

  public setPreset(preset: RoomAmbienceId): void {
    this.currentPreset = preset;
    this.teardownActiveNodes();

    if (preset === 'off') {
      if (this.ctx && this.masterGain) {
        try {
          const now = this.ctx.currentTime;
          this.masterGain.gain.cancelScheduledValues(now);
          this.masterGain.gain.setTargetAtTime(0, now, 0.08);
        } catch {}
      }
      return;
    }

    const ctx = this.ensureContext();
    if (!ctx) return;

    try {
      const master = this.masterGain || ctx.createGain();
      if (!this.masterGain) {
        master.gain.value = 0;
        master.connect(ctx.destination);
        this.masterGain = master;
      }

      const source = ctx.createBufferSource();
      source.loop = true;

      if (preset === 'rain') {
        source.buffer = this.createNoiseBuffer(ctx, 'pink');
        const hp = ctx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.value = 280;
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 1850;
        source.connect(hp);
        hp.connect(lp);
        lp.connect(master);
        this.activeAuxNodes.push(hp, lp);
      } else if (preset === 'fireplace') {
        source.buffer = this.createNoiseBuffer(ctx, 'brown');
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 420;
        const lfo = ctx.createOscillator();
        const lfoGain = ctx.createGain();
        lfo.frequency.value = 0.22;
        lfoGain.gain.value = 85;
        lfo.connect(lfoGain);
        lfoGain.connect(lp.frequency);
        lfo.start();
        this.activeLfo = lfo;
        source.connect(lp);
        lp.connect(master);

        const crackleBus = ctx.createGain();
        crackleBus.gain.value = 0.65;
        crackleBus.connect(master);
        this.activeAuxNodes.push(lp, lfoGain, crackleBus);

        if (typeof window !== 'undefined') {
          this.scheduleFireCrackle(ctx, crackleBus, 0.12);
          this.schedulerId = window.setInterval(() => {
            if (this.currentPreset !== 'fireplace' || !this.ctx) return;
            if (Math.random() < 0.72) {
              this.scheduleFireCrackle(this.ctx, crackleBus, Math.random() * 0.35);
            }
            if (Math.random() < 0.32) {
              this.scheduleFireCrackle(this.ctx, crackleBus, 0.4 + Math.random() * 0.4);
            }
          }, 900);
        }
      } else if (preset === 'crickets') {
        // Gentle night meadow air bed + organic dual-voice cricket chirps
        source.buffer = this.createNoiseBuffer(ctx, 'pink');
        const meadowBp = ctx.createBiquadFilter();
        meadowBp.type = 'bandpass';
        meadowBp.frequency.value = 460;
        meadowBp.Q.value = 0.6;
        const meadowGain = ctx.createGain();
        meadowGain.gain.value = 0.22;
        source.connect(meadowBp);
        meadowBp.connect(meadowGain);
        meadowGain.connect(master);

        const cricketLp = ctx.createBiquadFilter();
        cricketLp.type = 'lowpass';
        cricketLp.frequency.value = 5400;
        const cricketBus = ctx.createGain();
        cricketBus.gain.value = 0.55;
        cricketLp.connect(cricketBus);
        cricketBus.connect(master);
        this.activeAuxNodes.push(meadowBp, meadowGain, cricketLp, cricketBus);

        if (typeof window !== 'undefined') {
          // Immediate opening phrase so user gets instant feedback on click
          this.scheduleCricketPhrase(ctx, cricketLp, 4120, 0.13, 3, 0.06);
          this.scheduleCricketPhrase(ctx, cricketLp, 3760, 0.065, 4, 0.58);
          this.schedulerId = window.setInterval(() => {
            if (this.currentPreset !== 'crickets' || !this.ctx) return;
            const pulses = Math.random() < 0.65 ? 3 : 4;
            const freq = 4060 + Math.random() * 180;
            this.scheduleCricketPhrase(
              this.ctx,
              cricketLp,
              freq,
              0.11 + Math.random() * 0.04,
              pulses,
              0.08 + Math.random() * 0.18
            );
            if (Math.random() < 0.55) {
              this.scheduleCricketPhrase(
                this.ctx,
                cricketLp,
                3680 + Math.random() * 160,
                0.055 + Math.random() * 0.03,
                Math.random() < 0.5 ? 3 : 4,
                0.55 + Math.random() * 0.28
              );
            }
          }, 1250);
        }
      } else {
        // breeze
        source.buffer = this.createNoiseBuffer(ctx, 'pink');
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = 540;
        bp.Q.value = 0.7;
        const lfo = ctx.createOscillator();
        const lfoGain = ctx.createGain();
        lfo.frequency.value = 0.14;
        lfoGain.gain.value = 180;
        lfo.connect(lfoGain);
        lfoGain.connect(bp.frequency);
        lfo.start();
        this.activeLfo = lfo;
        source.connect(bp);
        bp.connect(master);
        this.activeAuxNodes.push(bp, lfoGain);
      }

      source.start();
      this.activeSource = source;

      const now = ctx.currentTime;
      master.gain.cancelScheduledValues(now);
      master.gain.setTargetAtTime(ambienceVolumeToGain(this.volume), now, 0.22);
    } catch {
      this.teardownActiveNodes();
    }
  }

  public stop(): void {
    this.setPreset('off');
  }
}

export const roomAmbienceService = new RoomAmbienceService();

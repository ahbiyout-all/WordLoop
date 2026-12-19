/**
 * WordLoop Unified Retro Arcade Sound Effects Engine (SFX)
 * Synthesizes crisp, upbeat 8-bit/16-bit arcade & game sound effects across all app actions
 * using the Web Audio API singleton. 100% offline, zero-asset, zero-latency.
 */

import { getSharedAudioContext } from './speechService';

export type SfxCategory = 'quiz' | 'card' | 'voice' | 'game' | 'ui';

export type SfxActionId =
  // 1. 학습 · 퀴즈 · 목표
  | 'quiz_correct'
  | 'quiz_wrong'
  | 'quiz_combo'
  | 'goal_complete'
  // 2. 단어 · 문장 카드
  | 'card_flip'
  | 'paper_flip'
  | 'bookmark_on'
  | 'bookmark_off'
  | 'mastery_step'
  | 'card_shuffle'
  // 3. 녹음 · 음성 인식
  | 'mic_start'
  | 'mic_stop'
  | 'score_high'
  | 'score_ok'
  // 4. 인지 · 미니게임 & 타이머
  | 'game_pop'
  | 'game_match'
  | 'game_spawn'
  | 'game_hint'
  | 'game_wrong'
  | 'game_stage_clear'
  | 'game_all_clear'
  | 'game_zpd_up'
  | 'timer_tick'
  | 'timer_end'
  // 5. UI & 네비게이션
  | 'ui_tab'
  | 'ui_modal_open'
  | 'ui_modal_close'
  | 'ui_toast'
  | 'ui_click';

export interface SfxSettings {
  enabled: boolean;
  volume: number; // 0.0 ~ 1.0
  categories: Record<SfxCategory, boolean>;
}

export interface SfxCategoryMeta {
  id: SfxCategory;
  label: string;
  description: string;
  sampleAction: SfxActionId;
}

export const SFX_CATEGORY_META: SfxCategoryMeta[] = [
  {
    id: 'quiz',
    label: '학습 · 퀴즈 · 목표',
    description: '정답, 오답, 콤보 상승, 일일 목표 달성 알림음',
    sampleAction: 'quiz_combo',
  },
  {
    id: 'card',
    label: '단어 · 문장 카드',
    description: '플립/뜻 보기, 북마크, 숙달 마킹, 셔플 사운드',
    sampleAction: 'bookmark_on',
  },
  {
    id: 'voice',
    label: '녹음 · 음성 인식',
    description: '마이크 시작/종료 신호 및 발음 점수 결과음',
    sampleAction: 'mic_start',
  },
  {
    id: 'game',
    label: '인지 · 미니게임 & 타이머',
    description: '버블/블록 매치, 힌트, 클리어 팡파레, 타이머 틱',
    sampleAction: 'game_stage_clear',
  },
  {
    id: 'ui',
    label: 'UI · 모달 · 토스트',
    description: '탭 전환, 창 열기/닫기, 알림 배너 사운드',
    sampleAction: 'ui_toast',
  },
];

export const SFX_UPDATED_EVENT = 'wordloop_sfx_settings_updated';
const STORAGE_KEY_SFX = 'wordloop_sfx_settings_v1';

const DEFAULT_SFX_SETTINGS: SfxSettings = {
  enabled: true,
  volume: 0.75,
  categories: {
    quiz: true,
    card: true,
    voice: true,
    game: true,
    ui: true,
  },
};

const ACTION_CATEGORY_MAP: Record<SfxActionId, SfxCategory> = {
  quiz_correct: 'quiz',
  quiz_wrong: 'quiz',
  quiz_combo: 'quiz',
  goal_complete: 'quiz',
  card_flip: 'card',
  paper_flip: 'card',
  bookmark_on: 'card',
  bookmark_off: 'card',
  mastery_step: 'card',
  card_shuffle: 'card',
  mic_start: 'voice',
  mic_stop: 'voice',
  score_high: 'voice',
  score_ok: 'voice',
  game_pop: 'game',
  game_match: 'game',
  game_spawn: 'game',
  game_hint: 'game',
  game_wrong: 'game',
  game_stage_clear: 'game',
  game_all_clear: 'game',
  game_zpd_up: 'game',
  timer_tick: 'game',
  timer_end: 'game',
  ui_tab: 'ui',
  ui_modal_open: 'ui',
  ui_modal_close: 'ui',
  ui_toast: 'ui',
  ui_click: 'ui',
};

const ACTION_COOLDOWN_MS: Partial<Record<SfxActionId, number>> = {
  ui_tab: 60,
  ui_modal_open: 110,
  ui_modal_close: 110,
  ui_toast: 260,
  ui_click: 45,
  timer_tick: 220,
  card_flip: 50,
  paper_flip: 90,
  game_pop: 35,
};

let cachedSettings: SfxSettings | null = null;
const listeners = new Set<(settings: SfxSettings) => void>();
const lastPlayedAt = new Map<SfxActionId, number>();
let sharedCompressor: DynamicsCompressorNode | null = null;
let compressorCtxRef: WeakRef<AudioContext> | null = null;
let cachedNoiseBuffer: AudioBuffer | null = null;
let noiseCtxRef: WeakRef<AudioContext> | null = null;

function sanitizeSettings(raw: unknown): SfxSettings {
  const obj = (raw && typeof raw === 'object' ? raw : {}) as Partial<SfxSettings>;
  const cats = (obj.categories && typeof obj.categories === 'object' ? obj.categories : {}) as Partial<
    Record<SfxCategory, boolean>
  >;

  return {
    enabled: typeof obj.enabled === 'boolean' ? obj.enabled : DEFAULT_SFX_SETTINGS.enabled,
    volume:
      typeof obj.volume === 'number' && Number.isFinite(obj.volume)
        ? Math.max(0, Math.min(1, Math.round(obj.volume * 100) / 100))
        : DEFAULT_SFX_SETTINGS.volume,
    categories: {
      quiz: typeof cats.quiz === 'boolean' ? cats.quiz : true,
      card: typeof cats.card === 'boolean' ? cats.card : true,
      voice: typeof cats.voice === 'boolean' ? cats.voice : true,
      game: typeof cats.game === 'boolean' ? cats.game : true,
      ui: typeof cats.ui === 'boolean' ? cats.ui : true,
    },
  };
}

export function getSfxSettings(): SfxSettings {
  if (cachedSettings) return cachedSettings;
  if (typeof window === 'undefined') return DEFAULT_SFX_SETTINGS;
  try {
    const raw = localStorage.getItem(STORAGE_KEY_SFX);
    if (raw) {
      cachedSettings = sanitizeSettings(JSON.parse(raw));
      return cachedSettings;
    }
  } catch {}
  cachedSettings = {
    ...DEFAULT_SFX_SETTINGS,
    categories: { ...DEFAULT_SFX_SETTINGS.categories },
  };
  return cachedSettings;
}

function persistAndNotify(next: SfxSettings): SfxSettings {
  cachedSettings = next;
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(STORAGE_KEY_SFX, JSON.stringify(next));
    } catch {}
    try {
      window.dispatchEvent(new CustomEvent(SFX_UPDATED_EVENT, { detail: next }));
    } catch {}
  }
  listeners.forEach((cb) => {
    try {
      cb(next);
    } catch {}
  });
  return next;
}

export function updateSfxSettings(partial: Partial<SfxSettings>): SfxSettings {
  const curr = getSfxSettings();
  const next = sanitizeSettings({
    ...curr,
    ...partial,
    categories: {
      ...curr.categories,
      ...(partial.categories || {}),
    },
  });
  return persistAndNotify(next);
}

export function setSfxMasterEnabled(enabled: boolean): SfxSettings {
  return updateSfxSettings({ enabled });
}

export function setSfxVolume(volume: number): SfxSettings {
  return updateSfxSettings({ volume });
}

export function setSfxCategoryEnabled(category: SfxCategory, enabled: boolean): SfxSettings {
  const curr = getSfxSettings();
  return updateSfxSettings({
    categories: {
      ...curr.categories,
      [category]: enabled,
    },
  });
}

export function resetSfxSettings(): SfxSettings {
  return persistAndNotify({
    ...DEFAULT_SFX_SETTINGS,
    categories: { ...DEFAULT_SFX_SETTINGS.categories },
  });
}

export function subscribeSfxSettings(cb: (settings: SfxSettings) => void): () => void {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

function getOutputBus(ctx: AudioContext, volumeScale: number): GainNode {
  const master = ctx.createGain();
  master.gain.setValueAtTime(Math.max(0, Math.min(1, volumeScale)), ctx.currentTime);

  const prevCtx = compressorCtxRef?.deref();
  if (!sharedCompressor || prevCtx !== ctx) {
    try {
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.setValueAtTime(-14, ctx.currentTime);
      comp.knee.setValueAtTime(12, ctx.currentTime);
      comp.ratio.setValueAtTime(4, ctx.currentTime);
      comp.attack.setValueAtTime(0.003, ctx.currentTime);
      comp.release.setValueAtTime(0.12, ctx.currentTime);
      comp.connect(ctx.destination);
      sharedCompressor = comp;
      compressorCtxRef = new WeakRef(ctx);
    } catch {
      sharedCompressor = null;
    }
  }

  if (sharedCompressor) {
    master.connect(sharedCompressor);
  } else {
    master.connect(ctx.destination);
  }
  return master;
}

function getShortNoiseBuffer(ctx: AudioContext): AudioBuffer | null {
  try {
    const prevCtx = noiseCtxRef?.deref();
    if (cachedNoiseBuffer && prevCtx === ctx) {
      return cachedNoiseBuffer;
    }
    const sampleCount = Math.max(1, Math.floor(ctx.sampleRate * 0.14));
    const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
    const channel = buffer.getChannelData(0);
    for (let i = 0; i < sampleCount; i++) {
      channel[i] = (Math.random() * 2 - 1) * (1 - i / sampleCount);
    }
    cachedNoiseBuffer = buffer;
    noiseCtxRef = new WeakRef(ctx);
    return buffer;
  } catch {
    return null;
  }
}

interface ToneSpec {
  freq: number;
  endFreq?: number;
  offset?: number;
  dur: number;
  type: OscillatorType;
  gain: number;
  attack?: number;
  filterHz?: number;
}

function scheduleTone(ctx: AudioContext, bus: GainNode, now: number, spec: ToneSpec): void {
  const start = now + (spec.offset ?? 0);
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = spec.type;
  osc.frequency.setValueAtTime(Math.max(30, spec.freq), start);
  if (spec.endFreq && spec.endFreq > 0) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(30, spec.endFreq), start + spec.dur);
  }

  const attack = Math.min(spec.attack ?? 0.008, spec.dur * 0.4);
  const peak = Math.max(0.002, spec.gain);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(peak, start + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + spec.dur);

  // Soften harsh square harmonics via gentle lowpass filter so 8-bit chiptunes stay warm
  const needsFilter = spec.type === 'square' || spec.type === 'sawtooth' || Boolean(spec.filterHz);
  if (needsFilter) {
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(spec.filterHz ?? (spec.type === 'square' ? 3200 : 2200), start);
    filter.Q.setValueAtTime(0.9, start);
    osc.connect(filter);
    filter.connect(gain);
  } else {
    osc.connect(gain);
  }

  gain.connect(bus);
  osc.start(start);
  osc.stop(start + spec.dur + 0.025);
}

function scheduleNoiseSnap(
  ctx: AudioContext,
  bus: GainNode,
  now: number,
  options: { offset?: number; dur: number; bandpassHz: number; gain: number }
): void {
  const buffer = getShortNoiseBuffer(ctx);
  if (!buffer) return;
  const start = now + (options.offset ?? 0);
  const src = ctx.createBufferSource();
  src.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(options.bandpassHz, start);
  filter.Q.setValueAtTime(1.4, start);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(Math.max(0.001, options.gain), start);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + options.dur);

  src.connect(filter);
  filter.connect(gain);
  gain.connect(bus);
  src.start(start);
  src.stop(start + options.dur + 0.015);
}

export interface PlaySfxOptions {
  /** Override category check (e.g. when testing in settings modal) */
  force?: boolean;
  /** Combo count for pitch escalation on quiz_combo */
  comboCount?: number;
  /** Step index (0, 1, 2) for mastery_step */
  step?: number;
  /** Relative gain multiplier (0.0 ~ 1.5) */
  gainScale?: number;
}

/**
 * Play an upbeat retro arcade synthesized sound effect.
 * Strictly reuses the shared AudioContext singleton and obeys master & per-category mute settings.
 */
export function playSfx(action: SfxActionId, options?: PlaySfxOptions): boolean {
  if (typeof window === 'undefined') return false;

  const settings = getSfxSettings();
  const category = ACTION_CATEGORY_MAP[action];

  if (!options?.force) {
    if (!settings.enabled || settings.volume <= 0.005) return false;
    if (!settings.categories[category]) return false;
  }

  const nowMs = Date.now();
  const cooldown = ACTION_COOLDOWN_MS[action] ?? 0;
  if (cooldown > 0 && !options?.force) {
    const prev = lastPlayedAt.get(action) ?? 0;
    if (nowMs - prev < cooldown) {
      return false;
    }
  }
  lastPlayedAt.set(action, nowMs);

  const ctx = getSharedAudioContext();
  if (!ctx) return false;

  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }

  const effectiveVol = (options?.force && settings.volume <= 0.05 ? 0.6 : settings.volume) * (options?.gainScale ?? 1);
  if (effectiveVol <= 0.005) return false;

  try {
    const bus = getOutputBus(ctx, effectiveVol);
    const now = ctx.currentTime;

    switch (action) {
      // =========================================================
      // 1. 학습 · 퀴즈 · 목표
      // =========================================================
      case 'quiz_correct': {
        // Classic bright retro coin double-chirp (B5 -> E6)
        scheduleTone(ctx, bus, now, { freq: 987.77, offset: 0, dur: 0.075, type: 'square', gain: 0.14 });
        scheduleTone(ctx, bus, now, { freq: 1318.51, offset: 0.065, dur: 0.19, type: 'square', gain: 0.16 });
        scheduleTone(ctx, bus, now, { freq: 659.25, offset: 0.065, dur: 0.17, type: 'triangle', gain: 0.12 });
        break;
      }

      case 'quiz_wrong': {
        // Playful retro "bonk-wah" downward step without harshness
        scheduleTone(ctx, bus, now, {
          freq: 293.66,
          endFreq: 233.08,
          offset: 0,
          dur: 0.11,
          type: 'triangle',
          gain: 0.18,
        });
        scheduleTone(ctx, bus, now, {
          freq: 220.0,
          endFreq: 146.83,
          offset: 0.095,
          dur: 0.18,
          type: 'sawtooth',
          gain: 0.11,
          filterHz: 1400,
        });
        break;
      }

      case 'quiz_combo': {
        // Ascending arcade streak arpeggio scaled smoothly by comboCount
        const combo = Math.max(1, Math.min(10, options?.comboCount ?? 3));
        const semitoneShift = Math.min(12, Math.floor((combo - 1) * 1.2));
        const mul = Math.pow(2, semitoneShift / 12);
        scheduleTone(ctx, bus, now, { freq: 523.25 * mul, offset: 0, dur: 0.065, type: 'square', gain: 0.13 });
        scheduleTone(ctx, bus, now, { freq: 659.25 * mul, offset: 0.055, dur: 0.07, type: 'square', gain: 0.14 });
        scheduleTone(ctx, bus, now, { freq: 783.99 * mul, offset: 0.11, dur: 0.08, type: 'square', gain: 0.15 });
        scheduleTone(ctx, bus, now, { freq: 1046.5 * mul, offset: 0.165, dur: 0.22, type: 'triangle', gain: 0.18 });
        break;
      }

      case 'goal_complete': {
        // Upbeat 8-bit quest-clear jingle (C5-E5-G5-C6!)
        scheduleTone(ctx, bus, now, { freq: 523.25, offset: 0, dur: 0.09, type: 'square', gain: 0.14 });
        scheduleTone(ctx, bus, now, { freq: 659.25, offset: 0.085, dur: 0.09, type: 'square', gain: 0.15 });
        scheduleTone(ctx, bus, now, { freq: 783.99, offset: 0.17, dur: 0.09, type: 'square', gain: 0.16 });
        scheduleTone(ctx, bus, now, { freq: 1046.5, offset: 0.26, dur: 0.34, type: 'square', gain: 0.17 });
        scheduleTone(ctx, bus, now, { freq: 523.25, offset: 0.26, dur: 0.34, type: 'triangle', gain: 0.16 });
        break;
      }

      // =========================================================
      // 2. 단어 · 문장 카드
      // =========================================================
      case 'card_flip': {
        // Crisp paper-arcade snap + quick upward blip
        scheduleNoiseSnap(ctx, bus, now, { dur: 0.045, bandpassHz: 2400, gain: 0.11 });
        scheduleTone(ctx, bus, now, {
          freq: 420,
          endFreq: 760,
          offset: 0.008,
          dur: 0.065,
          type: 'triangle',
          gain: 0.15,
        });
        break;
      }

      case 'bookmark_on': {
        // Sparkly 2-note starlight pickup
        scheduleTone(ctx, bus, now, { freq: 880, offset: 0, dur: 0.075, type: 'triangle', gain: 0.16 });
        scheduleTone(ctx, bus, now, { freq: 1318.51, offset: 0.06, dur: 0.16, type: 'sine', gain: 0.18 });
        break;
      }

      case 'bookmark_off': {
        // Gentle downward unmark click
        scheduleTone(ctx, bus, now, {
          freq: 660,
          endFreq: 410,
          offset: 0,
          dur: 0.09,
          type: 'triangle',
          gain: 0.12,
        });
        break;
      }

      case 'mastery_step': {
        const step = options?.step ?? 2;
        if (step === 0) {
          scheduleTone(ctx, bus, now, { freq: 349.23, endFreq: 293.66, dur: 0.08, type: 'triangle', gain: 0.13 });
        } else if (step === 1) {
          scheduleTone(ctx, bus, now, { freq: 523.25, offset: 0, dur: 0.06, type: 'triangle', gain: 0.14 });
          scheduleTone(ctx, bus, now, { freq: 659.25, offset: 0.05, dur: 0.1, type: 'triangle', gain: 0.15 });
        } else {
          scheduleTone(ctx, bus, now, { freq: 587.33, offset: 0, dur: 0.06, type: 'square', gain: 0.12 });
          scheduleTone(ctx, bus, now, { freq: 880.0, offset: 0.055, dur: 0.07, type: 'square', gain: 0.13 });
          scheduleTone(ctx, bus, now, { freq: 1174.66, offset: 0.11, dur: 0.16, type: 'triangle', gain: 0.16 });
        }
        break;
      }

      case 'card_shuffle': {
        scheduleNoiseSnap(ctx, bus, now, { offset: 0, dur: 0.04, bandpassHz: 1800, gain: 0.11 });
        scheduleNoiseSnap(ctx, bus, now, { offset: 0.045, dur: 0.04, bandpassHz: 2600, gain: 0.12 });
        scheduleTone(ctx, bus, now, {
          freq: 540,
          endFreq: 320,
          offset: 0.02,
          dur: 0.11,
          type: 'triangle',
          gain: 0.13,
        });
        break;
      }

      // =========================================================
      // 3. 녹음 · 음성 인식 (STT)
      // =========================================================
      case 'mic_start': {
        // Clear, ultra-short ascending readiness beep (finishes in ~110ms)
        scheduleTone(ctx, bus, now, { freq: 659.25, offset: 0, dur: 0.045, type: 'sine', gain: 0.16 });
        scheduleTone(ctx, bus, now, { freq: 987.77, offset: 0.048, dur: 0.075, type: 'triangle', gain: 0.17 });
        break;
      }

      case 'mic_stop': {
        // Clean descending confirmation chime
        scheduleTone(ctx, bus, now, { freq: 783.99, offset: 0, dur: 0.055, type: 'triangle', gain: 0.15 });
        scheduleTone(ctx, bus, now, { freq: 523.25, offset: 0.055, dur: 0.1, type: 'sine', gain: 0.15 });
        break;
      }

      case 'score_high': {
        // Arcade 3-star victory triad (C5-E5-G5-C6)
        [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
          scheduleTone(ctx, bus, now, {
            freq,
            offset: idx * 0.075,
            dur: idx === 3 ? 0.28 : 0.11,
            type: idx % 2 === 0 ? 'square' : 'triangle',
            gain: idx === 3 ? 0.16 : 0.13,
          });
        });
        break;
      }

      case 'score_ok': {
        // Friendly 2-note pass chime
        scheduleTone(ctx, bus, now, { freq: 587.33, offset: 0, dur: 0.09, type: 'triangle', gain: 0.15 });
        scheduleTone(ctx, bus, now, { freq: 783.99, offset: 0.08, dur: 0.17, type: 'sine', gain: 0.16 });
        break;
      }

      // =========================================================
      // 4. 인지 · 미니게임 & 타이머
      // =========================================================
      case 'game_pop': {
        // Punchy bubble-pop pitch bend + tiny air burst
        scheduleNoiseSnap(ctx, bus, now, { dur: 0.035, bandpassHz: 3000, gain: 0.1 });
        scheduleTone(ctx, bus, now, {
          freq: 380,
          endFreq: 960,
          offset: 0,
          dur: 0.095,
          type: 'sine',
          gain: 0.2,
        });
        break;
      }

      case 'game_match': {
        // Crisp 4-note arcade power-up match
        [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
          scheduleTone(ctx, bus, now, {
            freq,
            offset: idx * 0.05,
            dur: idx === 3 ? 0.22 : 0.1,
            type: 'triangle',
            gain: 0.17,
          });
        });
        break;
      }

      case 'game_spawn': {
        scheduleTone(ctx, bus, now, {
          freq: 240,
          endFreq: 560,
          offset: 0,
          dur: 0.11,
          type: 'triangle',
          gain: 0.13,
        });
        break;
      }

      case 'game_hint': {
        // Bright retro magic-clue ping
        scheduleTone(ctx, bus, now, { freq: 740.0, offset: 0, dur: 0.06, type: 'sine', gain: 0.14 });
        scheduleTone(ctx, bus, now, { freq: 1108.73, offset: 0.055, dur: 0.13, type: 'triangle', gain: 0.15 });
        break;
      }

      case 'game_wrong': {
        scheduleTone(ctx, bus, now, {
          freq: 210,
          endFreq: 120,
          offset: 0,
          dur: 0.16,
          type: 'sawtooth',
          gain: 0.12,
          filterHz: 1300,
        });
        break;
      }

      case 'game_zpd_up': {
        // Level-tier boost chirp
        [587.33, 739.99, 880.0, 1174.66].forEach((freq, idx) => {
          scheduleTone(ctx, bus, now, {
            freq,
            offset: idx * 0.055,
            dur: 0.14,
            type: idx === 3 ? 'square' : 'triangle',
            gain: 0.14,
          });
        });
        break;
      }

      case 'game_stage_clear': {
        // Classic arcade stage clear melody
        const notes = [
          { f: 523.25, t: 0, d: 0.09 },
          { f: 659.25, t: 0.08, d: 0.09 },
          { f: 783.99, t: 0.16, d: 0.09 },
          { f: 1046.5, t: 0.25, d: 0.18 },
          { f: 783.99, t: 0.37, d: 0.09 },
          { f: 1046.5, t: 0.47, d: 0.32 },
        ];
        notes.forEach(({ f, t, d }) => {
          scheduleTone(ctx, bus, now, { freq: f, offset: t, dur: d, type: 'square', gain: 0.13 });
          scheduleTone(ctx, bus, now, { freq: f * 0.5, offset: t, dur: d, type: 'triangle', gain: 0.11 });
        });
        break;
      }

      case 'game_all_clear': {
        // Grand all-clear retro fanfare
        const fanfare = [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98, 2093.0];
        fanfare.forEach((freq, idx) => {
          scheduleTone(ctx, bus, now, {
            freq,
            offset: idx * 0.075,
            dur: idx === fanfare.length - 1 ? 0.42 : 0.16,
            type: idx % 2 === 0 ? 'square' : 'triangle',
            gain: idx === fanfare.length - 1 ? 0.17 : 0.13,
          });
        });
        break;
      }

      case 'timer_tick': {
        // Crisp arcade clock tick for final 5 seconds
        scheduleTone(ctx, bus, now, { freq: 1180, offset: 0, dur: 0.038, type: 'square', gain: 0.09 });
        break;
      }

      case 'timer_end': {
        // Double whistle / time-up buzzer
        scheduleTone(ctx, bus, now, { freq: 440, endFreq: 330, offset: 0, dur: 0.14, type: 'square', gain: 0.14 });
        scheduleTone(ctx, bus, now, {
          freq: 330,
          endFreq: 196,
          offset: 0.14,
          dur: 0.26,
          type: 'square',
          gain: 0.14,
        });
        break;
      }

      // =========================================================
      // 5. UI · 모달 · 토스트
      // =========================================================
      case 'ui_tab': {
        // Ultra-subtle 45ms retro menu blip
        scheduleTone(ctx, bus, now, {
          freq: 620,
          endFreq: 780,
          offset: 0,
          dur: 0.042,
          type: 'triangle',
          gain: 0.1,
        });
        break;
      }

      case 'ui_modal_open': {
        // Light ascending pop-in
        scheduleTone(ctx, bus, now, {
          freq: 440,
          endFreq: 680,
          offset: 0,
          dur: 0.075,
          type: 'sine',
          gain: 0.11,
        });
        break;
      }

      case 'ui_modal_close': {
        // Light descending pop-out
        scheduleTone(ctx, bus, now, {
          freq: 560,
          endFreq: 360,
          offset: 0,
          dur: 0.07,
          type: 'sine',
          gain: 0.095,
        });
        break;
      }

      case 'ui_toast': {
        // Gentle dual notification ping
        scheduleTone(ctx, bus, now, { freq: 880, offset: 0, dur: 0.055, type: 'sine', gain: 0.1 });
        scheduleTone(ctx, bus, now, { freq: 1174.66, offset: 0.055, dur: 0.12, type: 'triangle', gain: 0.1 });
        break;
      }

      case 'paper_flip': {
        // Tactile layered bandpass-filtered paper brush rustle
        scheduleNoiseSnap(ctx, bus, now, { offset: 0, dur: 0.095, bandpassHz: 1450, gain: 0.14 });
        scheduleNoiseSnap(ctx, bus, now, { offset: 0.045, dur: 0.11, bandpassHz: 2350, gain: 0.09 });
        scheduleNoiseSnap(ctx, bus, now, { offset: 0.09, dur: 0.06, bandpassHz: 980, gain: 0.06 });
        break;
      }

      case 'ui_click': {
        scheduleTone(ctx, bus, now, { freq: 520, endFreq: 610, offset: 0, dur: 0.032, type: 'triangle', gain: 0.085 });
        break;
      }
    }

    return true;
  } catch {
    return false;
  }
}

/**
 * Play a representative sample sound for a given SFX category (used in Settings preview buttons).
 */
export function playCategorySample(category: SfxCategory): boolean {
  const meta = SFX_CATEGORY_META.find((m) => m.id === category);
  return playSfx(meta?.sampleAction || 'quiz_correct', { force: true });
}

import { AudioSettings, PronunciationResult, WordMatch } from '../types';
import {
  BatonTimingToken,
  computeCalibratedWordDurationMs,
  computePredictedUtteranceDurationMs,
  computeUtteranceLeadInMs,
  extractTimingTokens,
  findTokenAtAcousticRatio,
  findWordIndexAtChar,
  tokenizeTextForBaton,
} from '../utils/speechBatonUtils';
import {
  DEFAULT_ENGLISH_NEURAL_VOICE_URI,
  ENGLISH_NEURAL_VOICES,
  KOREAN_NEURAL_VOICES,
  NeuralVoiceOption,
  VoiceGender,
  findNeuralVoiceOption,
  inferOsVoiceGender,
  isNeuralVoiceURI,
  scoreOsEnglishVoiceNaturalness,
} from '../constants/neuralVoices';
import {
  cleanEnglishForSpeech,
  clampNaturalNeuralPitch,
  findMappedBoundaryAtTimeMs,
  isSingleEnglishWord,
  mapNeuralBoundariesToTokens,
  splitEnglishTextForNeuralTts,
  type NeuralWordBoundary,
} from '../utils/englishSpeechUtils';

export interface RankedOsVoice {
  voice: SpeechSynthesisVoice;
  gender: VoiceGender | 'unknown';
  score: number;
}

export interface VoiceTempoCalibrationEntry {
  tempoFactor: number;
  samples: number;
  lastUpdatedAt: number;
}

export interface SpeechBatonState {
  sourceId: string | null;
  text: string | null;
  charIndex: number | null;
  wordIndex: number | null;
  rate: number;
  batonPace: number;
  isSpeaking: boolean;
  mode: 'loop' | 'once' | 'callbacks' | null;
}

export type SpeechStateListener = (state: {
  activeItemId: string | null;
  activeText: string | null;
  isPlaying: boolean;
  repeatCount: number;
  settings: AudioSettings;
  baton: SpeechBatonState;
}) => void;

const AUDIO_SETTINGS_STORAGE_KEY = 'wordloop_audio_settings';
const LEGACY_BATON_PACE_KEY = 'wordloop_roleplay_baton_pace';
const VOICE_CALIBRATION_STORAGE_KEY = 'wordloop_baton_voice_calibration_v1';
const NEURAL_VOICE_MIGRATED_KEY = 'wordloop_neural_voice_migrated_v1';

const DEFAULT_AUDIO_SETTINGS: AudioSettings = {
  speed: 0.9,       // Default comfortable speed for learners (0.9x)
  batonPace: 1.0,   // Fine-tuning multiplier for reading baton movement speed (0.7x - 1.3x)
  pitch: 1.0,
  voiceURI: DEFAULT_ENGLISH_NEURAL_VOICE_URI,
  repeatDelay: 1.5, // 1.5s delay between repetitions
  loopMode: true,   // Continuous repeat enabled
  maxRepeatCount: 0, // Default 0 = Infinite repetition (무한 반복)
  readKorean: true,  // Default enabled for Korean meaning reading
  breakChimeVolume: 0.7, // Default 70% 5-minute break notification chime volume
};

const IDLE_BATON_STATE: SpeechBatonState = {
  sourceId: null,
  text: null,
  charIndex: null,
  wordIndex: null,
  rate: 0.9,
  batonPace: 1.0,
  isSpeaking: false,
  mode: null,
};

function loadStoredAudioSettings(): AudioSettings {
  if (typeof window === 'undefined') return { ...DEFAULT_AUDIO_SETTINGS };
  try {
    let legacyBatonPace: number | undefined;
    try {
      const legacyRaw = localStorage.getItem(LEGACY_BATON_PACE_KEY);
      const legacyParsed = legacyRaw ? parseFloat(legacyRaw) : NaN;
      if (Number.isFinite(legacyParsed) && legacyParsed >= 0.7 && legacyParsed <= 1.3) {
        legacyBatonPace = legacyParsed;
      }
    } catch {}

    const saved = localStorage.getItem(AUDIO_SETTINGS_STORAGE_KEY);
    if (!saved) {
      return {
        ...DEFAULT_AUDIO_SETTINGS,
        batonPace: legacyBatonPace ?? DEFAULT_AUDIO_SETTINGS.batonPace,
      };
    }
    const parsed = JSON.parse(saved);
    return {
      speed: typeof parsed.speed === 'number' && parsed.speed >= 0.4 && parsed.speed <= 2.0 ? parsed.speed : DEFAULT_AUDIO_SETTINGS.speed,
      batonPace:
        typeof parsed.batonPace === 'number' && parsed.batonPace >= 0.7 && parsed.batonPace <= 1.3
          ? parsed.batonPace
          : legacyBatonPace ?? DEFAULT_AUDIO_SETTINGS.batonPace,
      pitch: typeof parsed.pitch === 'number' && parsed.pitch >= 0.5 && parsed.pitch <= 1.5 ? parsed.pitch : DEFAULT_AUDIO_SETTINGS.pitch,
      voiceURI: typeof parsed.voiceURI === 'string' ? parsed.voiceURI : null,
      repeatDelay: typeof parsed.repeatDelay === 'number' && parsed.repeatDelay >= 0.2 ? parsed.repeatDelay : DEFAULT_AUDIO_SETTINGS.repeatDelay,
      loopMode: typeof parsed.loopMode === 'boolean' ? parsed.loopMode : DEFAULT_AUDIO_SETTINGS.loopMode,
      maxRepeatCount: typeof parsed.maxRepeatCount === 'number' && parsed.maxRepeatCount >= 0 ? parsed.maxRepeatCount : DEFAULT_AUDIO_SETTINGS.maxRepeatCount,
      readKorean: typeof parsed.readKorean === 'boolean' ? parsed.readKorean : DEFAULT_AUDIO_SETTINGS.readKorean,
      breakChimeVolume: typeof parsed.breakChimeVolume === 'number' && parsed.breakChimeVolume >= 0 && parsed.breakChimeVolume <= 1.0 ? parsed.breakChimeVolume : DEFAULT_AUDIO_SETTINGS.breakChimeVolume,
    };
  } catch {
    return { ...DEFAULT_AUDIO_SETTINGS };
  }
}

function saveStoredAudioSettings(settings: AudioSettings) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(AUDIO_SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  } catch (e) {
    console.warn('Failed to save audio settings to localStorage:', e);
  }
}

/**
 * Shared singleton AudioContext to prevent exceeding mobile hardware context limit (max 6 on Android/Samsung).
 */
let sharedAudioContext: AudioContext | null = null;

export function getSharedAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedAudioContext || sharedAudioContext.state === 'closed') {
    try {
      sharedAudioContext = new AudioCtx();
    } catch {
      return null;
    }
  }
  if (sharedAudioContext.state === 'suspended') {
    sharedAudioContext.resume().catch(() => {});
  }
  return sharedAudioContext;
}

/**
 * Unlocks mobile browser audio restrictions (Samsung Internet, Android Chrome, Safari iOS)
 * upon the user's very first interaction on screen.
 */
let hasUnlockedMobileAudio = false;

export function initMobileAudioUnlock(): void {
  if (typeof window === 'undefined' || hasUnlockedMobileAudio) return;

  const unlock = () => {
    if (hasUnlockedMobileAudio) return;
    hasUnlockedMobileAudio = true;

    // 1. Unlock shared Web Audio context
    try {
      const ctx = getSharedAudioContext();
      if (ctx && ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
    } catch {}

    // 2. Unlock SpeechSynthesis on Samsung/Android
    if ('speechSynthesis' in window && window.speechSynthesis) {
      try {
        if (window.speechSynthesis.paused) {
          window.speechSynthesis.resume();
        }
        // Emit a virtually silent 1ms dummy utterance to prime the mobile audio daemon
        const dummy = new SpeechSynthesisUtterance(' ');
        dummy.volume = 0.01;
        dummy.rate = 10;
        window.speechSynthesis.speak(dummy);
      } catch {}
    }

    // Remove event listeners after first user gesture
    ['pointerdown', 'touchstart', 'touchend', 'click'].forEach(evt => {
      window.removeEventListener(evt, unlock, { capture: true });
    });
  };

  ['pointerdown', 'touchstart', 'touchend', 'click'].forEach(evt => {
    window.addEventListener(evt, unlock, { capture: true, passive: true });
  });
}

/**
 * Triggers a silent audio context initialization and resumes speech synthesis
 * as soon as the user hovers over or touches a Pronunciation button.
 */
export function prepareAudioContext(): void {
  if (typeof window === 'undefined') return;
  try {
    const ctx = getSharedAudioContext();
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    if ('speechSynthesis' in window && window.speechSynthesis) {
      if (window.speechSynthesis.paused) {
        window.speechSynthesis.resume();
      }
    }
  } catch {}
}

if (typeof window !== 'undefined') {
  window.addEventListener('audio-prepare', () => {
    prepareAudioContext();
  }, { capture: true, passive: true });
}

/**
 * Cleans dictionary annotations, grammatical tags, parenthetical notes, and symbols
 * from Korean text to ensure accurate, clear, and natural Korean TTS pronunciation.
 */
export function cleanKoreanForSpeech(text: string): string {
  if (!text) return '';
  let cleaned = text;

  // Remove dictionary part-of-speech annotations e.g. (명사), (동사), (형용사), [명사], [동사], etc.
  cleaned = cleaned.replace(/\s*[\(\[\{](?:명사|동사|형용사|부사|전치사|접속사|감탄사|숙어|약어|명|동|형|부|전|접|int|n|v|adj|adv|prep|conj)[\)\]\}]\s*/gi, ' ');
  // Remove parenthetical notes e.g. (보통 단수로), (격식), (구어)
  cleaned = cleaned.replace(/\s*\([^)]*\)/g, ' ');
  // Remove bracketed notes e.g. [무표정]
  cleaned = cleaned.replace(/\s*\[[^\]]*\]/g, ' ');
  // Remove tildes e.g. "~하다" -> "하다"
  cleaned = cleaned.replace(/~/g, '');
  // Replace slashes or semicolons with comma pauses for natural cadence
  cleaned = cleaned.replace(/[\/;\\]/g, ', ');
  // Clean up extra spaces and normalize spaces around commas
  cleaned = cleaned.replace(/\s*,\s*/g, ', ').replace(/\s+/g, ' ').trim();

  return cleaned;
}

class SpeechService {
  private activeItemId: string | null = null;
  private activeText: string | null = null;
  private activeKoreanText: string | null = null;
  private isPlaying: boolean = false;
  private repeatCount: number = 0;
  private activeCustomMaxRepeat: number | null = null;
  private loopTimer: NodeJS.Timeout | null = null;
  private listeners: Set<SpeechStateListener> = new Set();
  private availableVoices: SpeechSynthesisVoice[] = [];

  private settings: AudioSettings = loadStoredAudioSettings();

  private onItemRepeatCallback: ((itemId: string, text: string, count: number) => void) | null = null;
  private fallbackAudio: HTMLAudioElement | null = null;
  private activeNeuralAudio: HTMLAudioElement | null = null;
  private activeNeuralCleanup: (() => void) | null = null;
  private activeNeuralBaseRate: number = 1.0;
  private neuralFetchAbort: AbortController | null = null;
  private neuralBlobUrlCache: Map<string, { objectUrl: string; boundaries: NeuralWordBoundary[] }> = new Map();
  private neuralPrefetchInFlight: Set<string> = new Set();
  private static readonly NEURAL_CACHE_MAX = 60;
  private activeWordTrackerCleanup: (() => void) | null = null;
  private activeTrackerPaceResync: ((nextPace: number) => void) | null = null;
  private activeRateChangedDuringUtterance: boolean = false;
  private voiceCalibrations: Record<string, VoiceTempoCalibrationEntry> = {};
  private speakCallbacksSeq: number = 0;
  private activeSpeakCancelCallback: (() => void) | null = null;
  private activeBaton: SpeechBatonState = {
    ...IDLE_BATON_STATE,
    rate: this.settings.speed,
    batonPace: this.settings.batonPace ?? 1.0,
  };
  private activeOnceRestartContext: {
    sourceId: string | null;
    text: string;
    lang: string;
    pitch?: number;
    useCustomRate: boolean;
    rate: number;
    batonSpeedMultiplier?: number;
    onStart?: () => void;
    onEnd?: () => void;
    onError?: () => void;
    onCancel?: () => void;
    onWordBoundary?: (charIndex: number, charLength?: number) => void;
  } | null = null;

  constructor() {
    this.loadVoiceCalibrations();
    this.migrateRoboticDefaultVoice();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      this.loadVoices(false);
      if (window.speechSynthesis.onvoiceschanged !== undefined) {
        window.speechSynthesis.onvoiceschanged = () => this.loadVoices(true);
      }
    }
  }

  private flushCancelledSpeakCallback() {
    const cancelCb = this.activeSpeakCancelCallback;
    this.activeSpeakCancelCallback = null;
    if (cancelCb) {
      try {
        cancelCb();
      } catch {}
    }
  }

  private migrateRoboticDefaultVoice() {
    if (typeof window === 'undefined') return;
    try {
      const migrated = localStorage.getItem(NEURAL_VOICE_MIGRATED_KEY);
      if (migrated) {
        if (!this.settings.voiceURI) {
          this.settings.voiceURI = DEFAULT_ENGLISH_NEURAL_VOICE_URI;
          saveStoredAudioSettings(this.settings);
        }
        return;
      }
      const curUri = (this.settings.voiceURI || '').toLowerCase();
      const isAlreadyNeural = isNeuralVoiceURI(this.settings.voiceURI);
      const looksRoboticOrDefault =
        !curUri ||
        curUri.includes('david') ||
        curUri.includes('zira') ||
        curUri.includes('mark') ||
        curUri.includes('espeak') ||
        curUri.includes('festival') ||
        curUri.includes('pico') ||
        curUri.includes('android') ||
        !curUri.includes('natural');
      if (!isAlreadyNeural && looksRoboticOrDefault) {
        this.settings.voiceURI = DEFAULT_ENGLISH_NEURAL_VOICE_URI;
        saveStoredAudioSettings(this.settings);
      }
      localStorage.setItem(NEURAL_VOICE_MIGRATED_KEY, '1');
    } catch {}
  }

  private loadVoiceCalibrations() {
    if (typeof window === 'undefined') return;
    try {
      const raw = localStorage.getItem(VOICE_CALIBRATION_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        const clean: Record<string, VoiceTempoCalibrationEntry> = {};
        for (const [k, v] of Object.entries(parsed)) {
          if (
            v &&
            typeof v === 'object' &&
            typeof (v as VoiceTempoCalibrationEntry).tempoFactor === 'number' &&
            typeof (v as VoiceTempoCalibrationEntry).samples === 'number'
          ) {
            const entry = v as VoiceTempoCalibrationEntry;
            clean[k] = {
              tempoFactor: Math.max(0.65, Math.min(1.55, entry.tempoFactor)),
              samples: Math.max(0, Math.round(entry.samples)),
              lastUpdatedAt: entry.lastUpdatedAt || Date.now(),
            };
          }
        }
        this.voiceCalibrations = clean;
      }
    } catch {}
  }

  private saveVoiceCalibrations() {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(VOICE_CALIBRATION_STORAGE_KEY, JSON.stringify(this.voiceCalibrations));
    } catch {}
  }

  public getVoiceTempoFactor(voiceKey: string): number {
    return this.voiceCalibrations[voiceKey]?.tempoFactor ?? 1.0;
  }

  public getVoiceCalibrationSummary(lang: string = 'en-US'): {
    voiceKey: string;
    tempoFactor: number;
    samples: number;
  } {
    const neuralOpt = findNeuralVoiceOption(this.settings.voiceURI);
    const voiceKey = neuralOpt?.voiceURI || this.resolveVoice(lang)?.voiceURI || 'default';
    const entry = this.voiceCalibrations[voiceKey];
    return {
      voiceKey,
      tempoFactor: entry?.tempoFactor ?? 1.0,
      samples: entry?.samples ?? 0,
    };
  }

  public resetVoiceCalibration() {
    this.voiceCalibrations = {};
    if (typeof window !== 'undefined') {
      try {
        localStorage.removeItem(VOICE_CALIBRATION_STORAGE_KEY);
      } catch {}
    }
    this.notify();
  }

  private recordVoiceCalibration(
    voiceKey: string,
    timingTokens: BatonTimingToken[],
    rate: number,
    elapsedMs: number
  ) {
    if (!voiceKey || timingTokens.length < 2 || elapsedMs < 420 || this.activeRateChangedDuringUtterance) {
      return;
    }
    const neutralPredictedMs = computePredictedUtteranceDurationMs(timingTokens, rate, 1.0, 1.0);
    if (neutralPredictedMs <= 200) return;

    const overheadMs = computeUtteranceLeadInMs(rate) + 45;
    const effectiveElapsed = Math.max(240, elapsedMs - overheadMs);
    const observedFactor = Math.max(0.65, Math.min(1.55, effectiveElapsed / neutralPredictedMs));

    const prev = this.voiceCalibrations[voiceKey];
    const samples = (prev?.samples ?? 0) + 1;
    const alpha = !prev || prev.samples < 3 ? 0.42 : 0.25;
    const nextFactor = prev
      ? prev.tempoFactor * (1 - alpha) + observedFactor * alpha
      : 1.0 * (1 - alpha) + observedFactor * alpha;

    this.voiceCalibrations[voiceKey] = {
      tempoFactor: Math.round(Math.max(0.65, Math.min(1.55, nextFactor)) * 1000) / 1000,
      samples,
      lastUpdatedAt: Date.now(),
    };
    this.saveVoiceCalibrations();
    this.notify();
  }

  public setOnItemRepeatCallback(cb: (itemId: string, text: string, count: number) => void) {
    this.onItemRepeatCallback = cb;
  }

  public loadVoices(emitNotify: boolean = false): SpeechSynthesisVoice[] {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
    const voices = window.speechSynthesis.getVoices();
    const enVoices = voices.filter(v => v.lang.toLowerCase().replace('_', '-').startsWith('en'));
    const baseList = enVoices.length > 0 ? enVoices : voices;
    // Rank OS voices so Natural / Neural / Online / Enhanced / Google voices appear first
    this.availableVoices = [...baseList].sort(
      (a, b) => scoreOsEnglishVoiceNaturalness(b) - scoreOsEnglishVoiceNaturalness(a)
    );

    // Ensure a valid default voiceURI (preferring Studio Neural voice)
    if (!this.settings.voiceURI) {
      this.settings.voiceURI = DEFAULT_ENGLISH_NEURAL_VOICE_URI;
      saveStoredAudioSettings(this.settings);
    }

    if (emitNotify) {
      this.notify();
    }

    return this.availableVoices;
  }

  public getVoices(): SpeechSynthesisVoice[] {
    if (this.availableVoices.length === 0) {
      this.loadVoices(false);
    }
    return this.availableVoices;
  }

  public getNeuralVoices(): readonly NeuralVoiceOption[] {
    return ENGLISH_NEURAL_VOICES;
  }

  public getRankedOsVoices(): RankedOsVoice[] {
    const osVoices = this.getVoices();
    return osVoices.map((voice) => ({
      voice,
      gender: inferOsVoiceGender(voice.name),
      score: scoreOsEnglishVoiceNaturalness(voice),
    }));
  }

  private getActiveKoreanNeuralShortName(voiceURIOverride?: string): string {
    const targetURI = voiceURIOverride ?? this.settings.voiceURI;
    const neuralOpt = findNeuralVoiceOption(targetURI);
    if (neuralOpt) {
      return neuralOpt.gender === 'male' ? KOREAN_NEURAL_VOICES.male : KOREAN_NEURAL_VOICES.female;
    }
    const osVoice = this.availableVoices.find((v) => v.voiceURI === targetURI);
    if (osVoice && inferOsVoiceGender(osVoice.name) === 'male') {
      return KOREAN_NEURAL_VOICES.male;
    }
    return KOREAN_NEURAL_VOICES.female;
  }

  /**
   * Resilient voice resolution: matches user's preferred voiceURI, handles `neural:*`
   * selections by matching gender/accent on OS fallback, and ranks high-fidelity OS voices first.
   */
  public resolveVoice(lang: string, voiceURIOverride?: string): SpeechSynthesisVoice | null {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
    const voices = window.speechSynthesis.getVoices();
    if (voices.length === 0) return null;

    const normalizedLang = lang.toLowerCase().replace('_', '-');
    const targetPrefix = normalizedLang.split('-')[0]; // 'en' or 'ko'
    const activeURI = voiceURIOverride ?? this.settings.voiceURI;
    const neuralOpt = findNeuralVoiceOption(activeURI);

    // 1. If user chose a concrete OS voiceURI, return it only if its language matches targetPrefix
    if (activeURI && !neuralOpt) {
      const matched = voices.find(v => v.voiceURI === activeURI);
      if (matched) {
        const matchedPrefix = matched.lang.toLowerCase().replace('_', '-').split('-')[0];
        if (matchedPrefix === targetPrefix) {
          return matched;
        }
      }
    }

    // 2. Language-specific matching with naturalness + gender-aware voice ranking
    if (targetPrefix === 'en') {
      const enVoices = voices.filter(v => v.lang.toLowerCase().replace('_', '-').startsWith('en'));
      if (enVoices.length > 0) {
        const sorted = [...enVoices].sort((a, b) => {
          let scoreA = scoreOsEnglishVoiceNaturalness(a);
          let scoreB = scoreOsEnglishVoiceNaturalness(b);
          if (neuralOpt) {
            if (inferOsVoiceGender(a.name) === neuralOpt.gender) scoreA += 25;
            if (inferOsVoiceGender(b.name) === neuralOpt.gender) scoreB += 25;
            if (a.lang.toLowerCase().replace('_', '-') === neuralOpt.lang.toLowerCase()) scoreA += 10;
            if (b.lang.toLowerCase().replace('_', '-') === neuralOpt.lang.toLowerCase()) scoreB += 10;
          }
          return scoreB - scoreA;
        });
        return sorted[0] || enVoices[0];
      }
    } else if (targetPrefix === 'ko') {
      const koVoices = voices.filter(v => v.lang.toLowerCase().replace('_', '-').startsWith('ko'));
      if (koVoices.length > 0) {
        const scoreKo = (v: SpeechSynthesisVoice) => {
          const n = v.name.toLowerCase();
          let s = 0;
          if (n.includes('natural') || n.includes('neural')) s += 60;
          if (n.includes('online')) s += 35;
          if (n.includes('google')) s += 28;
          if (n.includes('samsung')) s += 24;
          if (n.includes('sun-hi') || n.includes('injoon') || n.includes('yuna') || n.includes('heami') || n.includes('sora')) s += 16;
          if (neuralOpt?.gender === 'male' && (n.includes('injoon') || n.includes('hyunsu') || n.includes('male'))) s += 20;
          if (neuralOpt?.gender === 'female' && (n.includes('sun-hi') || n.includes('yuna') || n.includes('female'))) s += 20;
          return s;
        };
        const sortedKo = [...koVoices].sort((a, b) => scoreKo(b) - scoreKo(a));
        return sortedKo[0] || koVoices[0];
      }
    }

    // 3. Fallback: match any voice with targetPrefix
    const fallbackVoice = voices.find(v => v.lang.toLowerCase().replace('_', '-').startsWith(targetPrefix));
    return fallbackVoice || null;
  }

  public subscribe(listener: SpeechStateListener) {
    this.listeners.add(listener);
    this.notify();
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notify() {
    const currentState = {
      activeItemId: this.activeItemId,
      activeText: this.activeText,
      isPlaying: this.isPlaying,
      repeatCount: this.repeatCount,
      settings: { ...this.settings },
      baton: { ...this.activeBaton },
    };
    this.listeners.forEach(fn => fn(currentState));
  }

  private setBatonState(next: Partial<SpeechBatonState>) {
    this.activeBaton = {
      ...this.activeBaton,
      ...next,
    };
    this.notify();
  }

  private clearBatonState(silent = false) {
    this.activeBaton = {
      ...IDLE_BATON_STATE,
      rate: this.settings.speed,
      batonPace: this.settings.batonPace ?? 1.0,
    };
    if (!silent) {
      this.notify();
    }
  }

  public getBatonState(): SpeechBatonState {
    return { ...this.activeBaton };
  }

  public updateSettings(newSettings: Partial<AudioSettings>) {
    this.settings = { ...this.settings, ...newSettings };
    if (typeof newSettings.batonPace === 'number') {
      try {
        localStorage.setItem(LEGACY_BATON_PACE_KEY, String(newSettings.batonPace));
      } catch {}
    }
    saveStoredAudioSettings(this.settings);
    this.notify();
  }

  private maybeResyncActiveBatonSpeed(nextRate: number, nextBatonPace: number) {
    if (!this.activeBaton.isSpeaking || !this.activeBaton.text) return;
    const pointerTokens = tokenizeTextForBaton(this.activeBaton.text);
    const wordTokens = pointerTokens.filter((t) => t.wordIdx !== null);
    if (wordTokens.length <= 1) return;

    const currentWordIdx = this.activeBaton.wordIndex ?? 0;
    const resumeTok = wordTokens[Math.min(currentWordIdx, wordTokens.length - 1)];
    const startChar = resumeTok ? resumeTok.start : 0;

    if (this.activeBaton.mode === 'loop' && this.isPlaying && this.activeItemId && this.activeText) {
      this.speakCurrent(startChar);
      return;
    }

    if (
      this.activeBaton.mode === 'once' &&
      this.activeOnceRestartContext &&
      !this.activeOnceRestartContext.useCustomRate
    ) {
      const ctx = this.activeOnceRestartContext;
      this.speakOnce(ctx.text, ctx.lang, undefined, {
        sourceId: ctx.sourceId ?? undefined,
        startFromChar: startChar,
        batonSpeedMultiplier: nextBatonPace,
        onStart: ctx.onStart,
        onEnd: ctx.onEnd,
        onError: ctx.onError,
        onWordBoundary: ctx.onWordBoundary,
      });
    }
  }

  public setSpeed(speed: number) {
    const clampedSpeed = Math.max(0.4, Math.min(2.0, Math.round(speed * 100) / 100));
    const prevSpeed = this.settings.speed;
    if (this.fallbackAudio) {
      try {
        this.fallbackAudio.playbackRate = Math.min(2.0, Math.max(0.5, clampedSpeed));
      } catch {}
    }
    if (this.activeNeuralAudio) {
      try {
        const rel = clampedSpeed / Math.max(0.5, this.activeNeuralBaseRate || 1.0);
        this.activeNeuralAudio.playbackRate = Math.min(1.8, Math.max(0.6, rel));
      } catch {}
    }
    this.updateSettings({ speed: clampedSpeed });
    if (Math.abs(clampedSpeed - prevSpeed) >= 0.02) {
      this.activeRateChangedDuringUtterance = true;
      this.maybeResyncActiveBatonSpeed(clampedSpeed, this.settings.batonPace ?? 1.0);
    }
  }

  public setBatonPace(pace: number) {
    const clamped = Math.max(0.7, Math.min(1.3, Math.round(pace * 100) / 100));
    const prev = this.settings.batonPace ?? 1.0;
    this.updateSettings({ batonPace: clamped });
    if (Math.abs(clamped - prev) >= 0.01) {
      if (this.activeBaton.isSpeaking) {
        this.activeBaton = {
          ...this.activeBaton,
          batonPace: clamped,
        };
        if (this.activeTrackerPaceResync) {
          // Resync remaining synthetic word timeline seamlessly without interrupting speech!
          this.activeTrackerPaceResync(clamped);
        }
        this.notify();
      }
    }
  }

  public cycleSpeed() {
    const SPEED_CYCLE = [0.5, 0.7, 0.8, 0.9, 1.0, 1.25, 1.5];
    const currentSpeed = this.settings.speed || 0.9;
    const currentIndex = SPEED_CYCLE.findIndex(s => Math.abs(s - currentSpeed) < 0.05);
    const nextIndex = currentIndex === -1 ? 3 : (currentIndex + 1) % SPEED_CYCLE.length;
    this.setSpeed(SPEED_CYCLE[nextIndex]);
    return SPEED_CYCLE[nextIndex];
  }

  /**
   * Audible tone indicator when network TTS is blocked on restricted mobile networks
   */
  public playFallbackBeep(freq = 580, duration = 0.12) {
    try {
      const ctx = getSharedAudioContext();
      if (!ctx) return;
      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(0.2, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch {}
  }

  /**
   * HTML5 Audio fallback for mobile browsers (Samsung Internet, Chrome Android, KakaoTalk)
   * configured without referrer to bypass carrier 403 blocks.
   */
  public playFallbackAudio(
    text: string,
    lang: 'en' | 'ko' = 'en',
    onComplete?: () => void,
    options?: {
      rate?: number;
      onTimeProgress?: (ratio: number, currentTime: number, duration: number) => void;
    }
  ) {
    try {
      if (this.fallbackAudio) {
        this.fallbackAudio.pause();
        this.fallbackAudio = null;
      }

      const textToUse = lang === 'ko' ? cleanKoreanForSpeech(text) : cleanEnglishForSpeech(text);
      const cleanText = textToUse.slice(0, 200).replace(/["'\r\n]/g, ' ').trim();
      if (!cleanText) {
        onComplete?.();
        return;
      }

      const encoded = encodeURIComponent(cleanText);
      const url = `https://translate.google.com/translate_tts?ie=UTF-8&tl=${lang}&client=tw-ob&q=${encoded}`;
      const audio = new Audio();
      audio.setAttribute('referrerpolicy', 'no-referrer');
      audio.crossOrigin = 'anonymous';
      audio.preload = 'auto';
      audio.volume = 1.0;
      const targetRate = options?.rate ?? this.settings.speed ?? 1.0;
      audio.playbackRate = Math.min(2.0, Math.max(0.5, targetRate));
      audio.src = url;
      this.fallbackAudio = audio;

      let finished = false;
      let progressPollTimer: ReturnType<typeof setInterval> | null = null;

      const emitCurrentProgress = () => {
        if (finished || !options?.onTimeProgress) return;
        if (Number.isFinite(audio.duration) && audio.duration > 0) {
          const ratio = Math.min(1, Math.max(0, audio.currentTime / audio.duration));
          options.onTimeProgress(ratio, audio.currentTime, audio.duration);
        }
      };

      const done = () => {
        if (finished) return;
        finished = true;
        if (progressPollTimer) {
          clearInterval(progressPollTimer);
          progressPollTimer = null;
        }
        audio.ontimeupdate = null;
        this.fallbackAudio = null;
        onComplete?.();
      };

      if (options?.onTimeProgress) {
        audio.ontimeupdate = emitCurrentProgress;
        // High-frequency 40ms polling so short words aren't skipped by browser 250ms ontimeupdate throttling
        progressPollTimer = setInterval(() => {
          if (!finished && !audio.paused && !audio.ended) {
            emitCurrentProgress();
          }
        }, 40);
      }

      audio.onended = done;
      audio.onerror = () => {
        console.warn('Fallback audio playback error; triggering fallback audio tone');
        this.playFallbackBeep(lang === 'ko' ? 440 : 660);
        done();
      };

      const playPromise = audio.play();
      if (playPromise !== undefined) {
        playPromise.catch((err) => {
          console.warn('Fallback audio play catch:', err);
          this.playFallbackBeep(lang === 'ko' ? 440 : 660);
          done();
        });
      }
    } catch (e) {
      console.warn('Fallback audio exception:', e);
      onComplete?.();
    }
  }

  private storeNeuralCacheEntry(
    cacheKey: string,
    objectUrl: string,
    boundaries: NeuralWordBoundary[]
  ) {
    const existing = this.neuralBlobUrlCache.get(cacheKey);
    if (existing) {
      if (existing.objectUrl !== objectUrl) {
        try {
          URL.revokeObjectURL(existing.objectUrl);
        } catch {}
      }
      this.neuralBlobUrlCache.delete(cacheKey);
    }
    while (this.neuralBlobUrlCache.size >= SpeechService.NEURAL_CACHE_MAX) {
      const oldestKey = this.neuralBlobUrlCache.keys().next().value;
      if (!oldestKey) break;
      const oldEntry = this.neuralBlobUrlCache.get(oldestKey);
      this.neuralBlobUrlCache.delete(oldestKey);
      if (oldEntry?.objectUrl) {
        try {
          URL.revokeObjectURL(oldEntry.objectUrl);
        } catch {}
      }
    }
    this.neuralBlobUrlCache.set(cacheKey, { objectUrl, boundaries });
  }

  private decodeBase64AudioToObjectUrl(base64: string, mimeType: string = 'audio/mpeg'): string | null {
    try {
      const binaryStr = atob(base64);
      const len = binaryStr.length;
      const bytes = new Uint8Array(len);
      for (let i = 0; i < len; i++) {
        bytes[i] = binaryStr.charCodeAt(i);
      }
      const blob = new Blob([bytes], { type: mimeType });
      return blob.size > 0 ? URL.createObjectURL(blob) : null;
    } catch {
      return null;
    }
  }

  private async fetchNeuralAsset(
    cleanText: string,
    voiceShortName: string,
    normRate: number,
    normPitch: number,
    signal?: AbortSignal
  ): Promise<{ objectUrl: string; boundaries: NeuralWordBoundary[] } | null> {
    const cacheKey = `${voiceShortName}|${normRate}|${normPitch}|${cleanText}`;
    const cached = this.neuralBlobUrlCache.get(cacheKey);
    if (cached) {
      this.neuralBlobUrlCache.delete(cacheKey);
      this.neuralBlobUrlCache.set(cacheKey, cached);
      return cached;
    }

    const params = new URLSearchParams({
      text: cleanText,
      voice: voiceShortName,
      rate: String(normRate),
      pitch: String(normPitch),
      format: 'json',
    });
    const res = await fetch(`/api/tts/neural?${params.toString()}`, { signal });
    if (!res.ok) return null;
    const contentType = res.headers.get('content-type') || '';

    if (contentType.includes('application/json')) {
      const data = (await res.json()) as {
        audioBase64?: string;
        mimeType?: string;
        boundaries?: NeuralWordBoundary[];
      };
      if (!data?.audioBase64) return null;
      const objectUrl = this.decodeBase64AudioToObjectUrl(data.audioBase64, data.mimeType || 'audio/mpeg');
      if (!objectUrl) return null;
      const boundaries = Array.isArray(data.boundaries) ? data.boundaries : [];
      this.storeNeuralCacheEntry(cacheKey, objectUrl, boundaries);
      return { objectUrl, boundaries };
    }

    if (contentType.includes('audio/')) {
      const blob = await res.blob();
      if (!blob || blob.size === 0) return null;
      const objectUrl = URL.createObjectURL(blob);
      this.storeNeuralCacheEntry(cacheKey, objectUrl, []);
      return { objectUrl, boundaries: [] };
    }

    return null;
  }

  /**
   * Silently pre-warms Studio Neural TTS audio + WordBoundary metadata in the client LRU cache
   * (e.g. next notebook flashcard page) so playback starts instantaneously without robotic fallback.
   */
  public prefetchNeuralAudio(text: string, lang: string = 'en-US'): void {
    if (typeof window === 'undefined' || !text) return;
    const isKorean = lang.toLowerCase().startsWith('ko');
    const neuralOpt = findNeuralVoiceOption(this.settings.voiceURI);
    if (!neuralOpt) return;

    const voiceShortName = isKorean
      ? this.getActiveKoreanNeuralShortName()
      : neuralOpt.shortName;
    const firstChunk = isKorean
      ? cleanKoreanForSpeech(text).slice(0, 340)
      : splitEnglishTextForNeuralTts(text, 340)[0] || '';
    if (!firstChunk) return;

    const normRate = Math.round(Math.max(0.5, Math.min(2.0, this.settings.speed || 0.9)) * 20) / 20;
    const rawPitch = this.settings.pitch || 1.0;
    const normPitch = !isKorean && isSingleEnglishWord(firstChunk) ? 1.0 : clampNaturalNeuralPitch(rawPitch);
    const cacheKey = `${voiceShortName}|${normRate}|${normPitch}|${firstChunk}`;
    if (this.neuralBlobUrlCache.has(cacheKey) || this.neuralPrefetchInFlight.has(cacheKey)) {
      return;
    }

    this.neuralPrefetchInFlight.add(cacheKey);
    const controller = new AbortController();
    const timer = setTimeout(() => {
      try {
        controller.abort();
      } catch {}
    }, 8000);
    this.fetchNeuralAsset(firstChunk, voiceShortName, normRate, normPitch, controller.signal)
      .catch(() => {})
      .finally(() => {
        clearTimeout(timer);
        this.neuralPrefetchInFlight.delete(cacheKey);
      });
  }

  /**
   * Studio Neural TTS player via server-proxied Microsoft Edge Neural 96kbps voices (/api/tts/neural).
   * Supports seamless multi-chunk playback for long passages (>340 chars), exact WordBoundary sync
   * for Reading Baton highlighting, bounded LRU caching, background prefetching of the next chunk,
   * and graceful fallback on offline/error.
   */
  private async playNeuralAudio(
    text: string,
    voiceShortName: string,
    rate: number,
    pitch: number,
    seq: number,
    options: {
      isKorean?: boolean;
      displayText?: string;
      baseCharOffset?: number;
      onStart?: () => void;
      onBoundaryChar?: (absCharIndex: number, explicitLen?: number) => void;
      onTimeProgress?: (ratio: number, currentTime: number, duration: number) => void;
      onComplete: () => void;
      onFallback: () => void;
    }
  ): Promise<void> {
    let settled = false;
    const finishComplete = () => {
      if (settled) return;
      settled = true;
      options.onComplete();
    };
    const triggerFallback = () => {
      if (settled) return;
      settled = true;
      if (seq === this.speakCallbacksSeq) {
        options.onFallback();
      }
    };

    const isKorean = Boolean(options.isKorean || voiceShortName.toLowerCase().startsWith('ko-'));
    const chunks = isKorean
      ? [cleanKoreanForSpeech(text).replace(/[\r\n]+/g, ' ').trim().slice(0, 360)].filter(Boolean)
      : splitEnglishTextForNeuralTts(text, 340);

    if (chunks.length === 0) {
      finishComplete();
      return;
    }

    const normRate = Math.round(Math.max(0.5, Math.min(2.0, rate || 0.9)) * 20) / 20;
    const normPitch =
      !isKorean && chunks.length === 1 && isSingleEnglishWord(chunks[0])
        ? 1.0
        : clampNaturalNeuralPitch(pitch || 1.0);
    const totalChunkChars = chunks.reduce((sum, c) => sum + Math.max(1, c.length), 0);
    const displayFullText = options.displayText ?? text;
    const baseOffset = options.baseCharOffset ?? 0;

    // Precompute rough starting character offsets inside displayFullText for multi-chunk baton tracking
    const chunkOffsets: number[] = [];
    let scanCursor = 0;
    for (let i = 0; i < chunks.length; i++) {
      if (chunks.length === 1) {
        chunkOffsets.push(0);
        break;
      }
      const probe = chunks[i].slice(0, 18).trim();
      const found = probe
        ? displayFullText.toLowerCase().indexOf(probe.toLowerCase(), scanCursor)
        : -1;
      if (found >= 0) {
        chunkOffsets.push(found);
        scanCursor = Math.max(scanCursor, found + Math.min(chunks[i].length, 16));
      } else {
        const approx = Math.round((scanCursor / Math.max(1, totalChunkChars)) * displayFullText.length);
        chunkOffsets.push(Math.min(displayFullText.length, approx));
        scanCursor += chunks[i].length;
      }
    }

    let firedAnyStart = false;
    let cumulativePlayedChars = 0;

    const prefetchNextChunk = (nextIdx: number) => {
      if (nextIdx >= chunks.length) return;
      const nextText = chunks[nextIdx];
      const nextKey = `${voiceShortName}|${normRate}|${normPitch}|${nextText}`;
      if (this.neuralBlobUrlCache.has(nextKey) || this.neuralPrefetchInFlight.has(nextKey)) return;
      this.neuralPrefetchInFlight.add(nextKey);
      this.fetchNeuralAsset(nextText, voiceShortName, normRate, normPitch)
        .catch(() => {})
        .finally(() => {
          this.neuralPrefetchInFlight.delete(nextKey);
        });
    };

    try {
      for (let chunkIdx = 0; chunkIdx < chunks.length; chunkIdx++) {
        if (seq !== this.speakCallbacksSeq) return;
        const chunkText = chunks[chunkIdx];
        const chunkKey = `${voiceShortName}|${normRate}|${normPitch}|${chunkText}`;

        let asset = this.neuralBlobUrlCache.get(chunkKey) || null;
        if (asset) {
          this.neuralBlobUrlCache.delete(chunkKey);
          this.neuralBlobUrlCache.set(chunkKey, asset);
        } else {
          if (this.neuralFetchAbort) {
            try {
              this.neuralFetchAbort.abort();
            } catch {}
            this.neuralFetchAbort = null;
          }
          const controller = new AbortController();
          this.neuralFetchAbort = controller;
          const fetchTimeout = setTimeout(() => {
            try {
              controller.abort();
            } catch {}
          }, 8500);
          try {
            asset = await this.fetchNeuralAsset(
              chunkText,
              voiceShortName,
              normRate,
              normPitch,
              controller.signal
            );
          } catch {
            asset = null;
          } finally {
            clearTimeout(fetchTimeout);
            if (this.neuralFetchAbort === controller) {
              this.neuralFetchAbort = null;
            }
          }
        }

        if (seq !== this.speakCallbacksSeq) return;
        if (!asset?.objectUrl) {
          if (chunkIdx === 0) {
            triggerFallback();
          } else {
            finishComplete();
          }
          return;
        }

        // Start prefetching the following chunk while this one plays
        prefetchNextChunk(chunkIdx + 1);

        if (this.activeNeuralCleanup) {
          this.activeNeuralCleanup();
        }
        if (this.activeNeuralAudio) {
          try {
            this.activeNeuralAudio.pause();
            this.activeNeuralAudio.currentTime = 0;
          } catch {}
          this.activeNeuralAudio = null;
        }

        const chunkDisplaySlice =
          chunks.length === 1
            ? displayFullText
            : displayFullText.slice(
                chunkOffsets[chunkIdx],
                chunkIdx + 1 < chunks.length ? chunkOffsets[chunkIdx + 1] : undefined
              );
        const mappedBoundaries =
          !isKorean && options.onBoundaryChar && asset.boundaries.length > 0
            ? mapNeuralBoundariesToTokens(
                chunkDisplaySlice || chunkText,
                asset.boundaries,
                baseOffset + (chunkOffsets[chunkIdx] || 0)
              )
            : [];

        const playedOk = await new Promise<boolean>((resolve) => {
          const audio = new Audio(asset!.objectUrl);
          audio.preload = 'auto';
          audio.volume = 1.0;
          audio.playbackRate = 1.0;
          this.activeNeuralBaseRate = normRate;
          this.activeNeuralAudio = audio;

          let audioFinished = false;
          let lastBoundaryChar = -1;
          let progressTimer: ReturnType<typeof setInterval> | null = null;

          const emitProgress = () => {
            if (audioFinished || seq !== this.speakCallbacksSeq) return;
            if (mappedBoundaries.length > 0 && options.onBoundaryChar) {
              const hit = findMappedBoundaryAtTimeMs(mappedBoundaries, audio.currentTime * 1000);
              if (hit && hit.charStart !== lastBoundaryChar) {
                lastBoundaryChar = hit.charStart;
                options.onBoundaryChar(hit.charStart, Math.max(1, hit.charEnd - hit.charStart));
              }
              return;
            }
            if (options.onTimeProgress && Number.isFinite(audio.duration) && audio.duration > 0) {
              const localRatio = Math.min(1, Math.max(0, audio.currentTime / audio.duration));
              const globalRatio =
                chunks.length === 1
                  ? localRatio
                  : Math.min(
                      1,
                      (cumulativePlayedChars + localRatio * Math.max(1, chunkText.length)) /
                        Math.max(1, totalChunkChars)
                    );
              options.onTimeProgress(globalRatio, audio.currentTime, audio.duration);
            }
          };

          const cleanupAudio = () => {
            if (audioFinished) return;
            audioFinished = true;
            if (progressTimer) {
              clearInterval(progressTimer);
              progressTimer = null;
            }
            audio.ontimeupdate = null;
            audio.onplaying = null;
            audio.onended = null;
            audio.onerror = null;
            if (this.activeNeuralAudio === audio) {
              this.activeNeuralAudio = null;
            }
            if (this.activeNeuralCleanup === abortActiveChunk) {
              this.activeNeuralCleanup = null;
            }
          };

          const abortActiveChunk = () => {
            cleanupAudio();
            try {
              audio.pause();
            } catch {}
            resolve(false);
          };
          this.activeNeuralCleanup = abortActiveChunk;

          audio.onplaying = () => {
            if (audioFinished || seq !== this.speakCallbacksSeq) return;
            if (!firedAnyStart) {
              firedAnyStart = true;
              options.onStart?.();
            }
          };

          if (mappedBoundaries.length > 0 || options.onTimeProgress) {
            audio.ontimeupdate = emitProgress;
            progressTimer = setInterval(() => {
              if (!audioFinished && !audio.paused && !audio.ended) {
                emitProgress();
              }
            }, 30);
          }

          audio.onended = () => {
            if (audioFinished) return;
            cleanupAudio();
            resolve(true);
          };

          audio.onerror = () => {
            if (audioFinished) return;
            cleanupAudio();
            resolve(false);
          };

          const playPromise = audio.play();
          if (playPromise !== undefined) {
            playPromise.catch(() => {
              if (!audioFinished) {
                cleanupAudio();
                resolve(false);
              }
            });
          }
        });

        if (!playedOk) {
          if (seq === this.speakCallbacksSeq) {
            if (chunkIdx === 0) triggerFallback();
            else finishComplete();
          }
          return;
        }
        cumulativePlayedChars += Math.max(1, chunkText.length);
      }

      if (seq === this.speakCallbacksSeq) {
        finishComplete();
      }
    } catch {
      if (seq === this.speakCallbacksSeq) {
        triggerFallback();
      }
    }
  }

  /**
   * Primary action when user taps a word or sentence card.
   */
  public playItem(itemId: string, text: string, koreanText?: string, maxRepeatCount?: number) {
    // If same item tapped
    if (this.activeItemId === itemId) {
      if (this.isPlaying) {
        this.pause();
      } else {
        this.resume();
      }
      return;
    }

    // New item tapped -> Stop previous playback completely & clear timers
    this.stopInternal();

    // Set new active item
    this.activeItemId = itemId;
    this.activeText = text;
    this.activeKoreanText = koreanText || null;
    this.activeCustomMaxRepeat = maxRepeatCount !== undefined ? maxRepeatCount : null;
    this.isPlaying = true;
    this.repeatCount = 0;

    this.notify();
    this.speakCurrent();
  }

  /**
   * Play a looping item starting from a specific character offset (e.g. when tapping a word on a card).
   */
  public playItemFromChar(
    itemId: string,
    text: string,
    startFromChar: number,
    koreanText?: string,
    maxRepeatCount?: number
  ) {
    this.stopInternal();
    this.activeItemId = itemId;
    this.activeText = text;
    this.activeKoreanText = koreanText || null;
    this.activeCustomMaxRepeat = maxRepeatCount !== undefined ? maxRepeatCount : null;
    this.isPlaying = true;
    this.repeatCount = 0;

    this.notify();
    this.speakCurrent(startFromChar);
  }

  private speakCurrent(startFromChar: number = 0) {
    if (!this.activeText || !this.activeItemId || !this.isPlaying) return;

    const fullText = this.activeText;
    const itemId = this.activeItemId;
    const safeOffset =
      startFromChar > 0 && startFromChar < fullText.length ? startFromChar : 0;
    const spokenText = safeOffset > 0 ? fullText.slice(safeOffset) : fullText;
    if (!spokenText.trim()) {
      this.handleAfterEnglishSpoken();
      return;
    }

    // Cancel any stale loop trackers before starting this English pass
    this.speakCallbacksSeq += 1;
    this.flushCancelledSpeakCallback();
    const mySeq = this.speakCallbacksSeq;
    if (this.activeWordTrackerCleanup) {
      try {
        this.activeWordTrackerCleanup();
      } catch {}
      this.activeWordTrackerCleanup = null;
    }
    this.activeTrackerPaceResync = null;
    this.activeRateChangedDuringUtterance = false;

    const pointerTokens = tokenizeTextForBaton(fullText);
    const timingTokens = extractTimingTokens(spokenText, safeOffset);
    const activeRate = this.settings.speed || 0.9;
    let liveBatonPace = this.settings.batonPace ?? 1.0;

    const resolvedVoice =
      typeof window !== 'undefined' && 'speechSynthesis' in window
        ? this.resolveVoice('en-US')
        : null;
    const neuralOpt = findNeuralVoiceOption(this.settings.voiceURI);
    let activeVoiceKey = neuralOpt?.voiceURI || resolvedVoice?.voiceURI || 'default';

    let fallbackTimer: ReturnType<typeof setTimeout> | null = null;
    let boundaryStallTimer: ReturnType<typeof setTimeout> | null = null;
    let nativeBoundarySeen = false;
    let audioProgressSeen = false;
    let trackerStopped = false;
    let currentTokenIdx = 0;
    let lastNativeChar = -1;
    let speechStartedAtMs = 0;
    let currentWordStartedAtMs = 0;

    const emitCharBoundary = (absCharIndex: number) => {
      if (trackerStopped || mySeq !== this.speakCallbacksSeq || !this.isPlaying) return;
      const wordIdx = findWordIndexAtChar(pointerTokens, absCharIndex);
      let nextTokenIdx = currentTokenIdx;
      for (let i = 0; i < timingTokens.length; i++) {
        if (timingTokens[i].start <= absCharIndex) {
          nextTokenIdx = i;
        } else {
          break;
        }
      }
      if (nextTokenIdx !== currentTokenIdx || currentWordStartedAtMs === 0) {
        currentWordStartedAtMs = performance.now();
      }
      currentTokenIdx = nextTokenIdx;
      this.setBatonState({
        sourceId: itemId,
        text: fullText,
        charIndex: absCharIndex,
        wordIndex: wordIdx,
        rate: this.settings.speed || activeRate,
        batonPace: liveBatonPace,
        isSpeaking: true,
        mode: 'loop',
      });
    };

    const cleanupTracker = () => {
      trackerStopped = true;
      if (fallbackTimer) {
        clearTimeout(fallbackTimer);
        fallbackTimer = null;
      }
      if (boundaryStallTimer) {
        clearTimeout(boundaryStallTimer);
        boundaryStallTimer = null;
      }
      if (this.activeWordTrackerCleanup === cleanupTracker) {
        this.activeWordTrackerCleanup = null;
      }
      if (this.activeTrackerPaceResync === handleLivePaceResync) {
        this.activeTrackerPaceResync = null;
      }
    };

    const getTokenDurationMs = (tok: BatonTimingToken) => {
      const rate = this.settings.speed || activeRate;
      const voiceTempo = this.getVoiceTempoFactor(activeVoiceKey);
      return computeCalibratedWordDurationMs(
        tok.coreLen,
        tok.pauseMs,
        rate,
        liveBatonPace,
        tok.syllables,
        voiceTempo
      );
    };

    // Drift-free absolute deadline scheduler using performance.now()
    const scheduleDeadlineFromIndex = (startIdx: number, anchorTimeMs: number, emitFirstImmediately: boolean) => {
      if (
        timingTokens.length === 0 ||
        trackerStopped ||
        nativeBoundarySeen ||
        audioProgressSeen ||
        mySeq !== this.speakCallbacksSeq ||
        !this.isPlaying
      ) {
        return;
      }
      if (fallbackTimer) {
        clearTimeout(fallbackTimer);
        fallbackTimer = null;
      }

      let idx = Math.max(0, Math.min(startIdx, timingTokens.length - 1));
      let nextDeadlineMs = anchorTimeMs;

      if (emitFirstImmediately) {
        emitCharBoundary(timingTokens[idx].start);
        nextDeadlineMs += getTokenDurationMs(timingTokens[idx]);
        idx += 1;
      } else {
        nextDeadlineMs += getTokenDurationMs(timingTokens[idx]);
        idx += 1;
      }

      const scheduleNextStep = () => {
        if (
          trackerStopped ||
          nativeBoundarySeen ||
          audioProgressSeen ||
          mySeq !== this.speakCallbacksSeq ||
          !this.isPlaying ||
          idx >= timingTokens.length
        ) {
          return;
        }
        const delayMs = Math.max(12, nextDeadlineMs - performance.now());
        fallbackTimer = setTimeout(() => {
          if (
            trackerStopped ||
            nativeBoundarySeen ||
            audioProgressSeen ||
            mySeq !== this.speakCallbacksSeq ||
            !this.isPlaying ||
            idx >= timingTokens.length
          ) {
            return;
          }
          const tok = timingTokens[idx];
          emitCharBoundary(tok.start);
          nextDeadlineMs += getTokenDurationMs(tok);
          idx += 1;
          scheduleNextStep();
        }, delayMs);
      };

      scheduleNextStep();
    };

    const armBoundaryStallWatchdog = () => {
      if (boundaryStallTimer) {
        clearTimeout(boundaryStallTimer);
        boundaryStallTimer = null;
      }
      if (trackerStopped || currentTokenIdx >= timingTokens.length - 1) return;
      const curTok = timingTokens[currentTokenIdx];
      const stallMs = Math.max(1100, getTokenDurationMs(curTok) * 2.4);
      boundaryStallTimer = setTimeout(() => {
        if (trackerStopped || audioProgressSeen || mySeq !== this.speakCallbacksSeq || !this.isPlaying) {
          return;
        }
        // Native onboundary stalled mid-sentence -> smoothly resume synthetic deadline pacing
        nativeBoundarySeen = false;
        const nextIdx = Math.min(timingTokens.length - 1, currentTokenIdx + 1);
        scheduleDeadlineFromIndex(nextIdx, performance.now(), true);
      }, stallMs);
    };

    const handleLivePaceResync = (nextPace: number) => {
      liveBatonPace = nextPace;
      if (!trackerStopped && !nativeBoundarySeen && !audioProgressSeen && timingTokens.length > 1) {
        const elapsedInWord =
          currentWordStartedAtMs > 0 ? Math.max(0, performance.now() - currentWordStartedAtMs) : 0;
        scheduleDeadlineFromIndex(currentTokenIdx, performance.now() - elapsedInWord, false);
      }
    };

    this.activeWordTrackerCleanup = cleanupTracker;
    this.activeTrackerPaceResync = handleLivePaceResync;

    const runFallbackLoopAudio = () => {
      if (mySeq !== this.speakCallbacksSeq || !this.isPlaying) return;
      activeVoiceKey = 'fallback-audio';
      speechStartedAtMs = performance.now();
      scheduleDeadlineFromIndex(
        0,
        speechStartedAtMs + computeUtteranceLeadInMs(this.settings.speed || activeRate),
        true
      );
      this.playFallbackAudio(
        spokenText,
        'en',
        () => {
          const elapsed = speechStartedAtMs > 0 ? performance.now() - speechStartedAtMs : 0;
          this.recordVoiceCalibration(
            'fallback-audio',
            timingTokens,
            this.settings.speed || activeRate,
            elapsed
          );
          cleanupTracker();
          this.clearBatonState(true);
          this.handleAfterEnglishSpoken();
        },
        {
          rate: this.settings.speed || activeRate,
          onTimeProgress: (ratio) => {
            if (trackerStopped || mySeq !== this.speakCallbacksSeq || !this.isPlaying) return;
            if (timingTokens.length === 0) return;
            if (ratio > 0.01 && !audioProgressSeen) {
              audioProgressSeen = true;
              if (fallbackTimer) {
                clearTimeout(fallbackTimer);
                fallbackTimer = null;
              }
            }
            const matchedTok = findTokenAtAcousticRatio(timingTokens, ratio);
            if (matchedTok) {
              emitCharBoundary(matchedTok.start);
            }
          },
        }
      );
    };

    const runOsLoopSpeech = () => {
      if (mySeq !== this.speakCallbacksSeq || !this.isPlaying || trackerStopped) return;
      activeVoiceKey = resolvedVoice?.voiceURI || 'default';
      const hasSpeechSynthesis =
        typeof window !== 'undefined' && 'speechSynthesis' in window && window.speechSynthesis;

      if (!hasSpeechSynthesis) {
        runFallbackLoopAudio();
        return;
      }

      if (window.speechSynthesis.speaking) {
        try {
          window.speechSynthesis.cancel();
        } catch {}
        setTimeout(executeSpeak, 35);
      } else {
        executeSpeak();
      }
    };

    const executeSpeak = () => {
      if (!this.isPlaying || !this.activeText || mySeq !== this.speakCallbacksSeq || trackerStopped) return;

      // 1. Samsung Galaxy Unfreeze: if paused, forcefully resume
      try {
        if (window.speechSynthesis.paused) {
          window.speechSynthesis.resume();
        }
      } catch {}

      const osSpokenText = cleanEnglishForSpeech(spokenText) || spokenText;
      const utterance = new SpeechSynthesisUtterance(osSpokenText);
      utterance.rate = this.settings.speed;
      utterance.pitch = this.settings.pitch;
      utterance.lang = 'en-US';

      // 2. Samsung Voice Resolution: ensure we do not set an invalid voiceURI
      if (resolvedVoice) {
        utterance.voice = resolvedVoice;
      }

      // 3. Samsung TTS Watchdog Timer (850ms)
      let hasStarted = false;
      let watchdog: NodeJS.Timeout | null = setTimeout(() => {
        if (!hasStarted && this.isPlaying && mySeq === this.speakCallbacksSeq && !trackerStopped) {
          console.warn('Samsung Galaxy TTS silent stall detected on English utterance. Switching to fallback audio stream...');
          try { window.speechSynthesis.cancel(); } catch {}
          runFallbackLoopAudio();
        }
      }, 850);

      utterance.onboundary = (event: SpeechSynthesisEvent) => {
        if (trackerStopped || mySeq !== this.speakCallbacksSeq || !this.isPlaying) return;
        const evtName = (event as unknown as { name?: string }).name;
        if (evtName && evtName !== 'word') return;
        if (typeof event.charIndex === 'number') {
          const absChar = event.charIndex + safeOffset;
          if (absChar < lastNativeChar && lastNativeChar > 0) return;
          lastNativeChar = absChar;
          if (!nativeBoundarySeen) {
            nativeBoundarySeen = true;
            if (fallbackTimer) {
              clearTimeout(fallbackTimer);
              fallbackTimer = null;
            }
          }
          emitCharBoundary(absChar);
          armBoundaryStallWatchdog();
        }
      };

      utterance.onstart = () => {
        if (mySeq !== this.speakCallbacksSeq || trackerStopped || !this.isPlaying) return;
        hasStarted = true;
        speechStartedAtMs = performance.now();
        if (watchdog) {
          clearTimeout(watchdog);
          watchdog = null;
        }
        if (timingTokens.length > 0) {
          scheduleDeadlineFromIndex(
            0,
            speechStartedAtMs + computeUtteranceLeadInMs(this.settings.speed || activeRate),
            true
          );
        }
      };

      utterance.onend = () => {
        if (watchdog) {
          clearTimeout(watchdog);
          watchdog = null;
        }
        if (mySeq !== this.speakCallbacksSeq) return;
        if (hasStarted && speechStartedAtMs > 0) {
          this.recordVoiceCalibration(
            activeVoiceKey,
            timingTokens,
            this.settings.speed || activeRate,
            performance.now() - speechStartedAtMs
          );
        }
        cleanupTracker();
        this.clearBatonState(true);
        this.handleAfterEnglishSpoken();
      };

      utterance.onerror = (e) => {
        if (watchdog) {
          clearTimeout(watchdog);
          watchdog = null;
        }
        if (mySeq !== this.speakCallbacksSeq) return;
        console.warn('SpeechSynthesis error, attempting audio fallback:', e);
        if (e.error !== 'interrupted' && e.error !== 'canceled') {
          nativeBoundarySeen = false;
          audioProgressSeen = false;
          runFallbackLoopAudio();
        } else {
          cleanupTracker();
          this.clearBatonState(true);
        }
      };

      try {
        window.speechSynthesis.speak(utterance);
      } catch {
        if (watchdog) clearTimeout(watchdog);
        runFallbackLoopAudio();
      }
    };

    // Prefer 96kbps Studio Neural TTS for any length (auto-chunked at sentence boundaries)
    if (neuralOpt) {
      this.playNeuralAudio(
        spokenText,
        neuralOpt.shortName,
        activeRate,
        this.settings.pitch || 1.0,
        mySeq,
        {
          isKorean: false,
          displayText: spokenText,
          baseCharOffset: safeOffset,
          onStart: () => {
            if (trackerStopped || mySeq !== this.speakCallbacksSeq || !this.isPlaying) return;
            speechStartedAtMs = performance.now();
            if (timingTokens.length > 0) {
              scheduleDeadlineFromIndex(0, speechStartedAtMs + 45, true);
            }
          },
          onBoundaryChar: (absCharIndex) => {
            if (trackerStopped || mySeq !== this.speakCallbacksSeq || !this.isPlaying) return;
            if (!audioProgressSeen) {
              audioProgressSeen = true;
              if (fallbackTimer) {
                clearTimeout(fallbackTimer);
                fallbackTimer = null;
              }
            }
            emitCharBoundary(absCharIndex);
          },
          onTimeProgress: (ratio) => {
            if (trackerStopped || mySeq !== this.speakCallbacksSeq || !this.isPlaying) return;
            if (timingTokens.length === 0) return;
            if (ratio > 0.01 && !audioProgressSeen) {
              audioProgressSeen = true;
              if (fallbackTimer) {
                clearTimeout(fallbackTimer);
                fallbackTimer = null;
              }
            }
            const matchedTok = findTokenAtAcousticRatio(timingTokens, ratio);
            if (matchedTok) {
              emitCharBoundary(matchedTok.start);
            }
          },
          onComplete: () => {
            if (mySeq !== this.speakCallbacksSeq) return;
            if (speechStartedAtMs > 0) {
              this.recordVoiceCalibration(
                activeVoiceKey,
                timingTokens,
                this.settings.speed || activeRate,
                performance.now() - speechStartedAtMs
              );
            }
            cleanupTracker();
            this.clearBatonState(true);
            this.handleAfterEnglishSpoken();
          },
          onFallback: () => {
            nativeBoundarySeen = false;
            audioProgressSeen = false;
            runOsLoopSpeech();
          },
        }
      );
      return;
    }

    runOsLoopSpeech();
  }

  private handleAfterEnglishSpoken() {
    if (!this.isPlaying) return;

    this.clearBatonState(false);

    if (this.settings.readKorean && this.activeKoreanText && this.activeKoreanText.trim().length > 0) {
      setTimeout(() => {
        if (this.isPlaying) {
          this.speakKorean(() => this.finishRepetitionCycle());
        }
      }, 200);
    } else {
      this.finishRepetitionCycle();
    }
  }

  private speakKorean(onComplete: () => void) {
    if (!this.activeKoreanText || !this.isPlaying) {
      onComplete();
      return;
    }

    const cleanText = cleanKoreanForSpeech(this.activeKoreanText);
    if (!cleanText) {
      onComplete();
      return;
    }

    const mySeq = this.speakCallbacksSeq;
    const runKoreanOsSpeech = () => {
      if (mySeq !== this.speakCallbacksSeq || !this.isPlaying) return;
      const hasSpeechSynthesis =
        typeof window !== 'undefined' && 'speechSynthesis' in window && window.speechSynthesis;

      if (!hasSpeechSynthesis) {
        this.playFallbackAudio(cleanText, 'ko', onComplete);
        return;
      }

      try {
        if (window.speechSynthesis.paused) {
          window.speechSynthesis.resume();
        }
      } catch {}

      const korUtterance = new SpeechSynthesisUtterance(cleanText);
      korUtterance.rate = this.settings.speed;
      korUtterance.pitch = this.settings.pitch;
      korUtterance.lang = 'ko-KR';

      const korVoice = this.resolveVoice('ko-KR');
      if (korVoice) {
        korUtterance.voice = korVoice;
      }

      let hasStarted = false;
      let korWatchdog: NodeJS.Timeout | null = setTimeout(() => {
        if (!hasStarted && this.isPlaying && mySeq === this.speakCallbacksSeq) {
          console.warn('Samsung Galaxy TTS silent stall detected on Korean utterance. Switching to fallback audio stream...');
          try { window.speechSynthesis.cancel(); } catch {}
          this.playFallbackAudio(cleanText, 'ko', onComplete);
        }
      }, 850);

      korUtterance.onstart = () => {
        hasStarted = true;
        if (korWatchdog) {
          clearTimeout(korWatchdog);
          korWatchdog = null;
        }
      };

      korUtterance.onend = () => {
        if (korWatchdog) {
          clearTimeout(korWatchdog);
          korWatchdog = null;
        }
        if (mySeq === this.speakCallbacksSeq) {
          onComplete();
        }
      };

      korUtterance.onerror = (e) => {
        if (korWatchdog) {
          clearTimeout(korWatchdog);
          korWatchdog = null;
        }
        console.warn('Korean SpeechSynthesis error, falling back to audio:', e);
        if (mySeq !== this.speakCallbacksSeq) return;
        if (e.error !== 'interrupted' && e.error !== 'canceled') {
          this.playFallbackAudio(cleanText, 'ko', onComplete);
        } else {
          onComplete();
        }
      };

      try {
        window.speechSynthesis.speak(korUtterance);
      } catch {
        if (korWatchdog) clearTimeout(korWatchdog);
        this.playFallbackAudio(cleanText, 'ko', onComplete);
      }
    };

    if (isNeuralVoiceURI(this.settings.voiceURI) && cleanText.length <= 360) {
      const korShortName = this.getActiveKoreanNeuralShortName();
      this.playNeuralAudio(
        cleanText,
        korShortName,
        this.settings.speed || 0.9,
        this.settings.pitch || 1.0,
        mySeq,
        {
          onComplete: () => {
            if (mySeq === this.speakCallbacksSeq) {
              onComplete();
            }
          },
          onFallback: runKoreanOsSpeech,
        }
      );
      return;
    }

    runKoreanOsSpeech();
  }

  private finishRepetitionCycle() {
    if (!this.isPlaying) return;

    this.repeatCount += 1;
    this.notify();

    if (this.onItemRepeatCallback && this.activeItemId && this.activeText) {
      this.onItemRepeatCallback(this.activeItemId, this.activeText, this.repeatCount);
    }

    // Check if max repeat count has been reached
    const effectiveMaxRepeat = this.activeCustomMaxRepeat !== null ? this.activeCustomMaxRepeat : this.settings.maxRepeatCount;
    const isMaxReached = effectiveMaxRepeat > 0 && this.repeatCount >= effectiveMaxRepeat;

    // If continuous loop mode is active and max count not reached, schedule repeat
    if (this.settings.loopMode && !isMaxReached && this.isPlaying && this.activeItemId) {
      const delayMs = Math.max(200, this.settings.repeatDelay * 1000);
      this.loopTimer = setTimeout(() => {
        if (this.isPlaying && this.activeItemId) {
          this.speakCurrent();
        }
      }, delayMs);
    } else {
      this.isPlaying = false;
      this.notify();
    }
  }

  public pause() {
    this.isPlaying = false;
    this.speakCallbacksSeq += 1;
    this.flushCancelledSpeakCallback();
    this.activeTrackerPaceResync = null;
    if (this.activeWordTrackerCleanup) {
      try {
        this.activeWordTrackerCleanup();
      } catch {}
      this.activeWordTrackerCleanup = null;
    }
    if (this.neuralFetchAbort) {
      try {
        this.neuralFetchAbort.abort();
      } catch {}
      this.neuralFetchAbort = null;
    }
    if (this.activeNeuralCleanup) {
      this.activeNeuralCleanup();
    }
    if (this.activeNeuralAudio) {
      try {
        this.activeNeuralAudio.pause();
      } catch {}
      this.activeNeuralAudio = null;
    }
    this.clearBatonState(true);
    this.clearLoopTimer();
    if (this.fallbackAudio) {
      try {
        this.fallbackAudio.pause();
      } catch {}
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window && window.speechSynthesis) {
      try {
        window.speechSynthesis.cancel();
      } catch {}
    }
    this.notify();
  }

  public resume() {
    if (this.activeItemId && this.activeText) {
      this.isPlaying = true;
      this.notify();
      this.speakCurrent();
    }
  }

  public stop() {
    this.stopInternal();
    this.activeItemId = null;
    this.activeText = null;
    this.repeatCount = 0;
    this.notify();
  }

  private stopInternal() {
    this.isPlaying = false;
    this.activeCustomMaxRepeat = null;
    this.activeOnceRestartContext = null;
    this.activeTrackerPaceResync = null;
    this.speakCallbacksSeq += 1;
    this.flushCancelledSpeakCallback();
    if (this.activeWordTrackerCleanup) {
      try {
        this.activeWordTrackerCleanup();
      } catch {}
      this.activeWordTrackerCleanup = null;
    }
    if (this.neuralFetchAbort) {
      try {
        this.neuralFetchAbort.abort();
      } catch {}
      this.neuralFetchAbort = null;
    }
    if (this.activeNeuralCleanup) {
      this.activeNeuralCleanup();
    }
    if (this.activeNeuralAudio) {
      try {
        this.activeNeuralAudio.pause();
        this.activeNeuralAudio.currentTime = 0;
      } catch {}
      this.activeNeuralAudio = null;
    }
    this.clearBatonState(true);
    this.clearLoopTimer();
    if (this.fallbackAudio) {
      try {
        this.fallbackAudio.pause();
        this.fallbackAudio.currentTime = 0;
      } catch {}
      this.fallbackAudio = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window && window.speechSynthesis) {
      try {
        window.speechSynthesis.cancel();
      } catch {}
    }
  }

  private clearLoopTimer() {
    if (this.loopTimer) {
      clearTimeout(this.loopTimer);
      this.loopTimer = null;
    }
  }

  public getActiveItemId() {
    return this.activeItemId;
  }

  public getIsPlaying() {
    return this.isPlaying;
  }

  public getRepeatCount() {
    return this.repeatCount;
  }

  public getSettings() {
    return this.settings;
  }

  /**
   * Speak a short snippet or full sentence once without continuous looping.
   * Broadcasts speed-synchronized reading baton progress for English utterances so any view can follow along.
   */
  public speakOnce(
    text: string,
    lang: string = 'en-US',
    customRate?: number,
    options?: {
      sourceId?: string;
      startFromChar?: number;
      batonSpeedMultiplier?: number;
      onStart?: () => void;
      onEnd?: () => void;
      onError?: () => void;
      onCancel?: () => void;
      onWordBoundary?: (charIndex: number, charLength?: number) => void;
    }
  ) {
    if (typeof window === 'undefined' || !text) return;
    const isKorean = lang.toLowerCase().startsWith('ko');
    const resolvedRate = customRate ?? this.settings.speed ?? 0.9;
    const resolvedSourceId = options?.sourceId ?? (isKorean ? undefined : text);

    this.speakWithCallbacks(text, {
      lang,
      rate: resolvedRate,
      batonSpeedMultiplier: options?.batonSpeedMultiplier ?? this.settings.batonPace ?? 1.0,
      startFromChar: options?.startFromChar,
      sourceId: resolvedSourceId,
      mode: 'once',
      _restartContext: !isKorean
        ? {
            sourceId: resolvedSourceId ?? null,
            text,
            lang,
            useCustomRate: customRate !== undefined,
            rate: resolvedRate,
            batonSpeedMultiplier: options?.batonSpeedMultiplier,
            onStart: options?.onStart,
            onEnd: options?.onEnd,
            onError: options?.onError,
            onCancel: options?.onCancel,
            onWordBoundary: options?.onWordBoundary,
          }
        : undefined,
      onStart: options?.onStart,
      onEnd: options?.onEnd,
      onError: options?.onError,
      onCancel: options?.onCancel,
      onWordBoundary: options?.onWordBoundary,
    });
  }

  /**
   * Speak once with detailed lifecycle callbacks (onStart, onEnd, onWordBoundary)
   * and global speed-synchronized baton tracking across any subscribed UI view.
   */
  public speakWithCallbacks(
    text: string,
    options?: {
      sourceId?: string;
      mode?: 'callbacks' | 'once';
      rate?: number;
      pitch?: number;
      lang?: string;
      voiceURIOverride?: string;
      batonSpeedMultiplier?: number;
      startFromChar?: number;
      onStart?: () => void;
      onEnd?: () => void;
      onError?: () => void;
      onCancel?: () => void;
      onWordBoundary?: (charIndex: number, charLength?: number) => void;
      _restartContext?: {
        sourceId: string | null;
        text: string;
        lang: string;
        pitch?: number;
        useCustomRate: boolean;
        rate: number;
        batonSpeedMultiplier?: number;
        onStart?: () => void;
        onEnd?: () => void;
        onError?: () => void;
        onCancel?: () => void;
        onWordBoundary?: (charIndex: number, charLength?: number) => void;
      };
    }
  ) {
    if (typeof window === 'undefined' || !text) {
      options?.onEnd?.();
      return;
    }

    const lang = options?.lang || 'en-US';
    const isKorean = lang.toLowerCase().startsWith('ko');
    const fullText = isKorean ? cleanKoreanForSpeech(text) : text;
    if (!fullText) {
      options?.onEnd?.();
      return;
    }

    const safeOffset =
      !isKorean &&
      typeof options?.startFromChar === 'number' &&
      options.startFromChar > 0 &&
      options.startFromChar < fullText.length
        ? options.startFromChar
        : 0;
    const processedText = safeOffset > 0 ? fullText.slice(safeOffset) : fullText;
    if (!processedText.trim()) {
      options?.onEnd?.();
      return;
    }

    this.stopInternal();
    this.activeRateChangedDuringUtterance = false;
    const mySeq = ++this.speakCallbacksSeq;
    if (options?.onCancel) {
      const cancelCb = options.onCancel;
      this.activeSpeakCancelCallback = () => {
        if (mySeq !== this.speakCallbacksSeq) {
          cancelCb();
        }
      };
    }
    const initialRate = options?.rate ?? this.settings.speed ?? 0.9;
    let liveBatonPace = options?.batonSpeedMultiplier ?? this.settings.batonPace ?? 1.0;
    const trackingSourceId = !isKorean ? (options?.sourceId ?? fullText) : null;
    const trackingMode = options?.mode ?? 'callbacks';
    if (options?._restartContext) {
      this.activeOnceRestartContext = options._restartContext;
    }

    // Precompute word tokens & acoustic structure for speed-calibrated baton pacing
    const pointerTokens = !isKorean ? tokenizeTextForBaton(fullText) : [];
    const tokens = extractTimingTokens(processedText, safeOffset);

    const activeVoiceURI = options?.voiceURIOverride ?? this.settings.voiceURI;
    const neuralOpt = !isKorean ? findNeuralVoiceOption(activeVoiceURI) : null;
    const resolvedVoice =
      typeof window !== 'undefined' && 'speechSynthesis' in window
        ? this.resolveVoice(lang, activeVoiceURI ?? undefined)
        : null;
    let activeVoiceKey = !isKorean
      ? (neuralOpt?.voiceURI || resolvedVoice?.voiceURI || 'default')
      : '';

    const getTokenDurationMs = (tok: BatonTimingToken) => {
      const liveRate = options?.rate !== undefined ? options.rate : (this.settings.speed || initialRate);
      const voiceTempo = activeVoiceKey ? this.getVoiceTempoFactor(activeVoiceKey) : 1.0;
      return computeCalibratedWordDurationMs(
        tok.coreLen,
        tok.pauseMs,
        liveRate,
        liveBatonPace,
        tok.syllables,
        voiceTempo
      );
    };

    let fallbackTimer: ReturnType<typeof setTimeout> | null = null;
    let boundaryStallTimer: ReturnType<typeof setTimeout> | null = null;
    let nativeBoundarySeen = false;
    let audioProgressSeen = false;
    let trackerStopped = false;
    let currentTokenIdx = 0;
    let lastNativeChar = -1;
    let speechStartedAtMs = 0;
    let currentWordStartedAtMs = 0;

    const emitBoundary = (absCharIndex: number, explicitLen?: number) => {
      if (trackerStopped || mySeq !== this.speakCallbacksSeq) return;
      let nextTokenIdx = currentTokenIdx;
      for (let i = 0; i < tokens.length; i++) {
        if (tokens[i].start <= absCharIndex) {
          nextTokenIdx = i;
        } else {
          break;
        }
      }
      if (nextTokenIdx !== currentTokenIdx || currentWordStartedAtMs === 0) {
        currentWordStartedAtMs = performance.now();
      }
      currentTokenIdx = nextTokenIdx;
      if (trackingSourceId) {
        const wordIdx = findWordIndexAtChar(pointerTokens, absCharIndex);
        const liveRate = options?.rate !== undefined ? options.rate : (this.settings.speed || initialRate);
        this.setBatonState({
          sourceId: trackingSourceId,
          text: fullText,
          charIndex: absCharIndex,
          wordIndex: wordIdx,
          rate: liveRate,
          batonPace: liveBatonPace,
          isSpeaking: true,
          mode: trackingMode,
        });
      }
      options?.onWordBoundary?.(absCharIndex, explicitLen);
    };

    const cleanupTracker = () => {
      trackerStopped = true;
      if (fallbackTimer) {
        clearTimeout(fallbackTimer);
        fallbackTimer = null;
      }
      if (boundaryStallTimer) {
        clearTimeout(boundaryStallTimer);
        boundaryStallTimer = null;
      }
      if (this.activeWordTrackerCleanup === cleanupTracker) {
        this.activeWordTrackerCleanup = null;
      }
      if (this.activeTrackerPaceResync === handleLivePaceResync) {
        this.activeTrackerPaceResync = null;
      }
      if (mySeq === this.speakCallbacksSeq) {
        this.activeSpeakCancelCallback = null;
        this.activeOnceRestartContext = null;
        if (this.activeBaton.isSpeaking) {
          this.clearBatonState(false);
        }
      }
    };

    const shouldTrackWords = Boolean(options?.onWordBoundary || trackingSourceId);

    const scheduleDeadlineFromIndex = (
      startIdx: number,
      anchorTimeMs: number,
      emitFirstImmediately: boolean
    ) => {
      if (
        !shouldTrackWords ||
        tokens.length === 0 ||
        trackerStopped ||
        nativeBoundarySeen ||
        audioProgressSeen ||
        mySeq !== this.speakCallbacksSeq
      ) {
        return;
      }
      if (fallbackTimer) {
        clearTimeout(fallbackTimer);
        fallbackTimer = null;
      }

      let idx = Math.max(0, Math.min(startIdx, tokens.length - 1));
      let nextDeadlineMs = anchorTimeMs;

      if (emitFirstImmediately) {
        const firstTok = tokens[idx];
        emitBoundary(firstTok.start, firstTok.end - firstTok.start);
        nextDeadlineMs += getTokenDurationMs(firstTok);
        idx += 1;
      } else {
        nextDeadlineMs += getTokenDurationMs(tokens[idx]);
        idx += 1;
      }

      const scheduleNextStep = () => {
        if (
          trackerStopped ||
          nativeBoundarySeen ||
          audioProgressSeen ||
          mySeq !== this.speakCallbacksSeq ||
          idx >= tokens.length
        ) {
          return;
        }
        const delayMs = Math.max(12, nextDeadlineMs - performance.now());
        fallbackTimer = setTimeout(() => {
          if (
            trackerStopped ||
            nativeBoundarySeen ||
            audioProgressSeen ||
            mySeq !== this.speakCallbacksSeq ||
            idx >= tokens.length
          ) {
            return;
          }
          const tok = tokens[idx];
          emitBoundary(tok.start, tok.end - tok.start);
          nextDeadlineMs += getTokenDurationMs(tok);
          idx += 1;
          scheduleNextStep();
        }, delayMs);
      };

      scheduleNextStep();
    };

    const armBoundaryStallWatchdog = () => {
      if (boundaryStallTimer) {
        clearTimeout(boundaryStallTimer);
        boundaryStallTimer = null;
      }
      if (trackerStopped || !shouldTrackWords || currentTokenIdx >= tokens.length - 1) return;
      const curTok = tokens[currentTokenIdx];
      const stallMs = Math.max(1100, getTokenDurationMs(curTok) * 2.4);
      boundaryStallTimer = setTimeout(() => {
        if (trackerStopped || audioProgressSeen || mySeq !== this.speakCallbacksSeq) return;
        nativeBoundarySeen = false;
        const nextIdx = Math.min(tokens.length - 1, currentTokenIdx + 1);
        scheduleDeadlineFromIndex(nextIdx, performance.now(), true);
      }, stallMs);
    };

    const handleLivePaceResync = (nextPace: number) => {
      liveBatonPace = nextPace;
      if (
        shouldTrackWords &&
        !trackerStopped &&
        !nativeBoundarySeen &&
        !audioProgressSeen &&
        tokens.length > 1
      ) {
        const elapsedInWord =
          currentWordStartedAtMs > 0 ? Math.max(0, performance.now() - currentWordStartedAtMs) : 0;
        scheduleDeadlineFromIndex(currentTokenIdx, performance.now() - elapsedInWord, false);
      }
    };

    this.activeWordTrackerCleanup = cleanupTracker;
    this.activeTrackerPaceResync = handleLivePaceResync;

    const runFallbackWithTracking = () => {
      if (mySeq !== this.speakCallbacksSeq) return;
      if (!isKorean) activeVoiceKey = 'fallback-audio';
      speechStartedAtMs = performance.now();
      scheduleDeadlineFromIndex(
        0,
        speechStartedAtMs + computeUtteranceLeadInMs(initialRate),
        true
      );
      this.playFallbackAudio(
        processedText,
        isKorean ? 'ko' : 'en',
        () => {
          if (!isKorean && speechStartedAtMs > 0) {
            this.recordVoiceCalibration(
              'fallback-audio',
              tokens,
              initialRate,
              performance.now() - speechStartedAtMs
            );
          }
          cleanupTracker();
          options?.onEnd?.();
        },
        {
          rate: initialRate,
          onTimeProgress: (ratio) => {
            if (trackerStopped || mySeq !== this.speakCallbacksSeq || !shouldTrackWords) return;
            if (tokens.length === 0) return;
            if (ratio > 0.01 && !audioProgressSeen) {
              audioProgressSeen = true;
              if (fallbackTimer) {
                clearTimeout(fallbackTimer);
                fallbackTimer = null;
              }
            }
            const matchedTok = findTokenAtAcousticRatio(tokens, ratio);
            if (matchedTok) {
              emitBoundary(matchedTok.start, matchedTok.end - matchedTok.start);
            }
          },
        }
      );
    };

    const runOsWithCallbacks = () => {
      if (mySeq !== this.speakCallbacksSeq || trackerStopped) return;
      if (!isKorean) activeVoiceKey = resolvedVoice?.voiceURI || 'default';
      const hasSpeechSynthesis = 'speechSynthesis' in window && window.speechSynthesis;
      if (!hasSpeechSynthesis) {
        options?.onStart?.();
        runFallbackWithTracking();
        return;
      }

      setTimeout(() => {
      if (mySeq !== this.speakCallbacksSeq || trackerStopped) return;
      try {
        if (!window.speechSynthesis) {
          cleanupTracker();
          options?.onEnd?.();
          return;
        }
        if (window.speechSynthesis.paused) {
          window.speechSynthesis.resume();
        }

        const osText = isKorean ? processedText : (cleanEnglishForSpeech(processedText) || processedText);
        const utterance = new SpeechSynthesisUtterance(osText);
        utterance.rate = initialRate;
        utterance.pitch = options?.pitch || this.settings.pitch || 1.0;
        utterance.lang = lang;

        if (resolvedVoice) {
          utterance.voice = resolvedVoice;
        }

        let hasStarted = false;
        let watchdog: NodeJS.Timeout | null = setTimeout(() => {
          if (!hasStarted && mySeq === this.speakCallbacksSeq && !trackerStopped) {
            console.warn('Samsung TTS silent stall in speakWithCallbacks. Switching to audio fallback.');
            try { window.speechSynthesis.cancel(); } catch {}
            options?.onStart?.();
            runFallbackWithTracking();
          }
        }, 850);

        utterance.onboundary = (event: SpeechSynthesisEvent) => {
          if (trackerStopped || mySeq !== this.speakCallbacksSeq) return;
          const evtName = (event as unknown as { name?: string }).name;
          if (evtName && evtName !== 'word') return;
          if (typeof event.charIndex === 'number') {
            const absChar = event.charIndex + safeOffset;
            if (absChar < lastNativeChar && lastNativeChar > 0) return;
            lastNativeChar = absChar;
            if (!nativeBoundarySeen) {
              nativeBoundarySeen = true;
              if (fallbackTimer) {
                clearTimeout(fallbackTimer);
                fallbackTimer = null;
              }
            }
            const charLen = (event as unknown as { charLength?: number }).charLength;
            emitBoundary(absChar, charLen);
            armBoundaryStallWatchdog();
          }
        };

        utterance.onstart = () => {
          if (mySeq !== this.speakCallbacksSeq || trackerStopped) return;
          hasStarted = true;
          speechStartedAtMs = performance.now();
          if (watchdog) {
            clearTimeout(watchdog);
            watchdog = null;
          }
          options?.onStart?.();
          if (shouldTrackWords && tokens.length > 0) {
            scheduleDeadlineFromIndex(
              0,
              speechStartedAtMs + computeUtteranceLeadInMs(initialRate),
              true
            );
          }
        };

        utterance.onend = () => {
          if (watchdog) {
            clearTimeout(watchdog);
            watchdog = null;
          }
          if (mySeq !== this.speakCallbacksSeq) return;
          if (!isKorean && hasStarted && speechStartedAtMs > 0) {
            this.recordVoiceCalibration(
              activeVoiceKey,
              tokens,
              initialRate,
              performance.now() - speechStartedAtMs
            );
          }
          cleanupTracker();
          options?.onEnd?.();
        };

        utterance.onerror = (e) => {
          if (watchdog) {
            clearTimeout(watchdog);
            watchdog = null;
          }
          if (mySeq !== this.speakCallbacksSeq) return;
          console.warn('Speech synthesis with callbacks error:', e);
          if (e.error !== 'interrupted' && e.error !== 'canceled') {
            if (fallbackTimer) {
              clearTimeout(fallbackTimer);
              fallbackTimer = null;
            }
            nativeBoundarySeen = false;
            audioProgressSeen = false;
            runFallbackWithTracking();
          } else {
            cleanupTracker();
            options?.onError ? options.onError() : options?.onEnd?.();
          }
        };

        window.speechSynthesis.speak(utterance);
      } catch (err) {
        console.warn('speakWithCallbacks error:', err);
        cleanupTracker();
        options?.onEnd?.();
      }
      }, 30);
    };

    const neuralShortName = neuralOpt
      ? neuralOpt.shortName
      : isKorean && isNeuralVoiceURI(activeVoiceURI)
      ? this.getActiveKoreanNeuralShortName(activeVoiceURI ?? undefined)
      : null;

    if (neuralShortName && (isKorean ? processedText.length <= 360 : true)) {
      this.playNeuralAudio(
        processedText,
        neuralShortName,
        initialRate,
        options?.pitch || this.settings.pitch || 1.0,
        mySeq,
        {
          isKorean,
          displayText: processedText,
          baseCharOffset: safeOffset,
          onStart: () => {
            if (mySeq !== this.speakCallbacksSeq || trackerStopped) return;
            speechStartedAtMs = performance.now();
            options?.onStart?.();
            if (shouldTrackWords && tokens.length > 0) {
              scheduleDeadlineFromIndex(0, speechStartedAtMs + 45, true);
            }
          },
          onBoundaryChar: (absCharIndex, explicitLen) => {
            if (trackerStopped || mySeq !== this.speakCallbacksSeq || !shouldTrackWords) return;
            if (!audioProgressSeen) {
              audioProgressSeen = true;
              if (fallbackTimer) {
                clearTimeout(fallbackTimer);
                fallbackTimer = null;
              }
            }
            emitBoundary(absCharIndex, explicitLen);
          },
          onTimeProgress: (ratio) => {
            if (trackerStopped || mySeq !== this.speakCallbacksSeq || !shouldTrackWords) return;
            if (tokens.length === 0) return;
            if (ratio > 0.01 && !audioProgressSeen) {
              audioProgressSeen = true;
              if (fallbackTimer) {
                clearTimeout(fallbackTimer);
                fallbackTimer = null;
              }
            }
            const matchedTok = findTokenAtAcousticRatio(tokens, ratio);
            if (matchedTok) {
              emitBoundary(matchedTok.start, matchedTok.end - matchedTok.start);
            }
          },
          onComplete: () => {
            if (mySeq !== this.speakCallbacksSeq) return;
            if (!isKorean && speechStartedAtMs > 0) {
              this.recordVoiceCalibration(
                activeVoiceKey,
                tokens,
                initialRate,
                performance.now() - speechStartedAtMs
              );
            }
            cleanupTracker();
            options?.onEnd?.();
          },
          onFallback: () => {
            nativeBoundarySeen = false;
            audioProgressSeen = false;
            runOsWithCallbacks();
          },
        }
      );
      return;
    }

    runOsWithCallbacks();
  }

  public previewVoice(
    voiceURI: string,
    sampleText: string = 'Hello! This is how your English lessons sound with WordLoop.'
  ) {
    this.speakWithCallbacks(sampleText, {
      sourceId: `voice-preview-${voiceURI}`,
      voiceURIOverride: voiceURI,
      rate: this.settings.speed ?? 0.9,
      pitch: this.settings.pitch ?? 1.0,
      batonSpeedMultiplier: this.settings.batonPace ?? 1.0,
    });
  }

  /**
   * Diagnostic test suite for Samsung Galaxy and mobile audio verification
   */
  public async testMobileAudio(): Promise<{ webAudio: boolean; tts: boolean; message: string }> {
    let webAudioOk = false;
    let ttsOk = false;

    // 1. Web Audio Test
    try {
      const ctx = getSharedAudioContext();
      if (ctx) {
        if (ctx.state === 'suspended') {
          await ctx.resume();
        }
        this.playFallbackBeep(660, 0.15);
        webAudioOk = true;
      }
    } catch {}

    // 2. TTS Test
    return new Promise((resolve) => {
      this.speakWithCallbacks('WordLoop audio test. Pronunciation is working properly.', {
        rate: 1.0,
        onStart: () => {
          ttsOk = true;
        },
        onEnd: () => {
          resolve({
            webAudio: webAudioOk,
            tts: ttsOk,
            message: webAudioOk || ttsOk ? '사운드가 정상 작동합니다!' : '미디어 볼륨을 확인해 주세요.',
          });
        },
        onError: () => {
          resolve({
            webAudio: webAudioOk,
            tts: false,
            message: 'TTS 오류 발생. 미디어 볼륨을 확인해 주세요.',
          });
        },
      });

      setTimeout(() => {
        resolve({
          webAudio: webAudioOk,
          tts: ttsOk,
          message: '테스트 완료',
        });
      }, 2500);
    });
  }

  // --- Pronunciation Speech Recognition Evaluation ---
  public evaluatePronunciation(targetText: string, recognizedText: string): PronunciationResult {
    const cleanTarget = targetText.toLowerCase().replace(/[^a-z0-9\s]/g, '');
    const cleanRecognized = recognizedText.toLowerCase().replace(/[^a-z0-9\s]/g, '');

    const targetWords = cleanTarget.split(/\s+/).filter(Boolean);
    const recognizedList = cleanRecognized.split(/\s+/).filter(Boolean);
    const recognizedWords = new Set(recognizedList);

    const charSimilarity = (a: string, b: string): number => {
      if (a === b) return 1;
      if (!a || !b) return 0;
      const dp: number[][] = Array.from({ length: a.length + 1 }, () =>
        new Array(b.length + 1).fill(0)
      );
      for (let i = 0; i <= a.length; i++) dp[i][0] = i;
      for (let j = 0; j <= b.length; j++) dp[0][j] = j;
      for (let i = 1; i <= a.length; i++) {
        for (let j = 1; j <= b.length; j++) {
          const cost = a[i - 1] === b[j - 1] ? 0 : 1;
          dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
        }
      }
      return 1 - dp[a.length][b.length] / Math.max(a.length, b.length);
    };

    let weightedMatchSum = 0;
    const wordMatches: WordMatch[] = targetWords.map((w) => {
      const matched = recognizedWords.has(w);
      if (matched) {
        weightedMatchSum += 1;
      } else if (recognizedList.length > 0) {
        let bestSim = 0;
        for (const rw of recognizedList) {
          const sim = charSimilarity(w, rw);
          if (sim > bestSim) bestSim = sim;
        }
        // Grant bounded phonetic partial credit (max 0.72) when almost matched (e.g. right vs light)
        if (bestSim >= 0.5) {
          weightedMatchSum += Math.min(0.72, bestSim * 0.85);
        }
      }
      return { word: w, matched };
    });

    const score =
      targetWords.length > 0
        ? Math.min(100, Math.round((weightedMatchSum / targetWords.length) * 100))
        : 0;

    let feedback = '';
    if (score >= 90) {
      feedback = '훌륭합니다! 원어민에 가까운 매우 정확한 발음입니다.';
    } else if (score >= 70) {
      feedback = '잘하셨습니다! 아래 발음 교정 리포트에서 세부 음소를 다듬어 보세요.';
    } else if (score >= 50) {
      feedback = '핵심 음소는 전달되었으나 일부 자음·모음 치환이 감지되었습니다. 아래 교정 리포트를 확인하세요.';
    } else {
      feedback = '원어민 소리를 다시 듣고 아래 붉은색 음소 구간 위주로 천천히 따라해 보세요.';
    }

    return {
      targetText,
      recognizedText,
      score,
      wordMatches,
      feedback,
    };
  }

  public playBreakStartChime(customVolume?: number): void {
    playBreakStartChime(customVolume);
  }

  public playBreakEndChime(customVolume?: number): void {
    playBreakEndChime(customVolume);
  }
}

/**
 * Synthesizes a gentle ascending celesta/bell chime using AudioContext for the start of a 5-minute break.
 * @param customVolume Optional volume override (0.0 to 1.0). If omitted, reads from speechService settings.
 */
export function playBreakStartChime(customVolume?: number): void {
  if (typeof window === 'undefined') return;
  try {
    const ctx = getSharedAudioContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }

    const currentSettings = speechService.getSettings();
    const volume = customVolume ?? currentSettings.breakChimeVolume ?? 0.7;
    if (volume <= 0) return;

    // Ascending soothing notes: C5 (523.25Hz), E5 (659.25Hz), G5 (783.99Hz), C6 (1046.50Hz)
    const notes = [
      { freq: 523.25, start: 0, duration: 0.35 },
      { freq: 659.25, start: 0.12, duration: 0.35 },
      { freq: 783.99, start: 0.24, duration: 0.45 },
      { freq: 1046.50, start: 0.36, duration: 0.60 },
    ];

    const now = ctx.currentTime;

    notes.forEach(({ freq, start, duration }) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + start);

      const noteVol = 0.22 * volume;
      const startTime = now + start;
      gain.gain.setValueAtTime(0.001, startTime);
      gain.gain.linearRampToValueAtTime(noteVol, startTime + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(startTime);
      osc.stop(startTime + duration + 0.05);
    });
  } catch (e) {
    console.warn('Failed to play break start chime:', e);
  }
}

/**
 * Synthesizes a bright, energetic 4-note chime using AudioContext for the end of a 5-minute break.
 * @param customVolume Optional volume override (0.0 to 1.0). If omitted, reads from speechService settings.
 */
export function playBreakEndChime(customVolume?: number): void {
  if (typeof window === 'undefined') return;
  try {
    const ctx = getSharedAudioContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }

    const currentSettings = speechService.getSettings();
    const volume = customVolume ?? currentSettings.breakChimeVolume ?? 0.7;
    if (volume <= 0) return;

    // Refreshing energetic chime notes: G5 (783.99Hz), C6 (1046.50Hz), E6 (1318.51Hz), C6 (1046.50Hz)
    const notes = [
      { freq: 783.99, start: 0, duration: 0.25, type: 'sine' as OscillatorType },
      { freq: 1046.50, start: 0.10, duration: 0.25, type: 'sine' as OscillatorType },
      { freq: 1318.51, start: 0.20, duration: 0.35, type: 'triangle' as OscillatorType },
      { freq: 1046.50, start: 0.32, duration: 0.50, type: 'sine' as OscillatorType },
    ];

    const now = ctx.currentTime;

    notes.forEach(({ freq, start, duration, type }) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, now + start);

      const noteVol = 0.25 * volume;
      const startTime = now + start;
      gain.gain.setValueAtTime(0.001, startTime);
      gain.gain.linearRampToValueAtTime(noteVol, startTime + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(startTime);
      osc.stop(startTime + duration + 0.05);
    });
  } catch (e) {
    console.warn('Failed to play break end chime:', e);
  }
}

export const speechService = new SpeechService();

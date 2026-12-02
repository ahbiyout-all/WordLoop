export interface WordPointerToken {
  text: string;
  start: number;
  end: number;
  wordIdx: number | null;
}

export interface BatonTimingToken {
  start: number;
  end: number;
  coreLen: number;
  syllables: number;
  pauseMs: number;
  baseWeightMs: number;
  cumStartWeightMs: number;
  cumEndWeightMs: number;
}

/**
 * Splits a sentence into whitespace and word tokens while preserving exact character offsets.
 */
export function tokenizeTextForBaton(text: string): WordPointerToken[] {
  if (!text) return [];
  const tokens: WordPointerToken[] = [];
  const regex = /(\S+|\s+)/g;
  let match: RegExpExecArray | null;
  let wordCounter = 0;
  while ((match = regex.exec(text)) !== null) {
    const chunk = match[0];
    const isWord = /\S/.test(chunk);
    tokens.push({
      text: chunk,
      start: match.index,
      end: match.index + chunk.length,
      wordIdx: isWord ? wordCounter++ : null,
    });
  }
  return tokens;
}

/**
 * Estimates spoken syllable count for English words, acronyms, numbers, and Korean blocks
 * so short/long vowel clusters (e.g., "queue" vs "idea" vs "API") pace realistically.
 */
export function estimateWordSyllables(rawWord: string): number {
  const cleaned = rawWord.replace(/^[^a-zA-Z0-9가-힣]+|[^a-zA-Z0-9가-힣]+$/g, '');
  if (!cleaned) return 1;

  // Korean Hangul: each syllable block is 1 spoken syllable
  const hangulCount = (cleaned.match(/[가-힣]/g) || []).length;
  if (hangulCount > 0) {
    const nonHangul = cleaned.replace(/[가-힣]/g, '');
    return Math.max(1, hangulCount + (nonHangul ? estimateWordSyllables(nonHangul) : 0));
  }

  // Hyphenated or slash compounds -> sum parts + slight boundary
  if (/[-/]/.test(cleaned)) {
    const parts = cleaned.split(/[-/]+/).filter(Boolean);
    if (parts.length > 1) {
      return parts.reduce((acc, part) => acc + estimateWordSyllables(part), 0);
    }
  }

  // Pure numeric / ordinal tokens (e.g. "2026", "3.5", "1st")
  if (/^\d+([.,]\d+)?(st|nd|rd|th)?$/i.test(cleaned)) {
    const digits = cleaned.replace(/[^0-9]/g, '').length;
    return Math.max(1, Math.min(6, Math.ceil(digits * 1.15)));
  }

  // Short uppercase acronyms like "USA", "API", "AI", "CEO" are spelled letter-by-letter
  const alphaOnly = cleaned.replace(/[^a-zA-Z]/g, '');
  if (
    alphaOnly.length >= 2 &&
    alphaOnly.length <= 5 &&
    alphaOnly === alphaOnly.toUpperCase() &&
    !/^(AM|PM|OK|TV|VS|MR|MS|DR)$/i.test(alphaOnly)
  ) {
    // Check if mostly unpronounceable acronym or known letter-spelled pattern
    const hasCommonAcronymShape = !/[aeiouy]{2}/i.test(alphaOnly) || alphaOnly.length <= 3;
    if (hasCommonAcronymShape) {
      return alphaOnly.length;
    }
  }

  const lower = alphaOnly.toLowerCase();
  if (!lower) return 1;
  if (lower.length <= 3) {
    // Words like "I", "a", "an", "to", "the", "you" -> 1 syllable
    return 1;
  }

  // Handle common English suffixes & silent 'e'
  let stem = lower.replace(/'s$|'re$|'ve$|'ll$|'d$|'m$/g, '');
  let extraSyllables = 0;

  // Syllabic -ed only after 't' or 'd' (e.g., "wanted", "needed")
  if (stem.endsWith('ed') && stem.length > 4) {
    if (/[td]ed$/.test(stem)) {
      extraSyllables += 1;
    }
    stem = stem.slice(0, -2);
  }

  // Syllabic -es after sibilants (e.g., "boxes", "watches", "kisses")
  if (stem.endsWith('es') && stem.length > 4) {
    if (/(s|x|z|ch|sh|ge|ce)es$/.test(stem)) {
      extraSyllables += 1;
    }
    stem = stem.slice(0, -2);
  }

  // Trailing silent -e unless -le after consonant (e.g., "ap-ple", "ta-ble")
  if (stem.endsWith('e') && stem.length > 3) {
    if (/[^aeiouy]le$/.test(stem)) {
      // keep -le as a syllable
    } else {
      stem = stem.slice(0, -1);
    }
  }

  // Count vowel groups (treat common hiatus pairs like 'ia', 'io', 'eo', 'ua' carefully)
  const vowelGroups = stem.match(/[aeiouy]+/g) || [];
  let count = vowelGroups.length + extraSyllables;

  // Split common English hiatus vowel pairs ("idea", "create", "video", "biology", "quiet")
  const hiatusMatches = stem.match(/(ia|io|eo|ua|uo|ii)/g);
  if (hiatusMatches && !/tion|sion|cious|tious|eous/.test(lower)) {
    count += hiatusMatches.length;
  }

  return Math.max(1, Math.min(8, count));
}

/**
 * Computes base prosody weight (ms at 1.0x neutral voice) for a single word + pause.
 */
function computeBaseAcousticWeight(coreLen: number, syllables: number, pauseMs: number): number {
  const speechBodyMs = 68 + syllables * 124 + coreLen * 16;
  return speechBodyMs + pauseMs;
}

/**
 * Extracts word-only acoustic timing metadata (syllables, length, punctuation pause, cumulative weights).
 */
export function extractTimingTokens(text: string, safeOffset = 0): BatonTimingToken[] {
  if (!text) return [];
  const tokens: BatonTimingToken[] = [];
  const wordRegex = /\S+/g;
  let match: RegExpExecArray | null;
  let cumWeight = 0;

  while ((match = wordRegex.exec(text)) !== null) {
    const word = match[0];
    const coreLen = Math.max(1, word.replace(/[^a-zA-Z0-9가-힣]/g, '').length);
    const syllables = estimateWordSyllables(word);

    let pauseMs = 0;
    if (/(\.\.\.|…)[)"'\]]*$/.test(word)) {
      pauseMs = 380;
    } else if (/[.!?]["')\]]*$/.test(word)) {
      pauseMs = 310;
    } else if (/[;:—–]["')\]]*$/.test(word)) {
      pauseMs = 225;
    } else if (/[,)\]]$/.test(word)) {
      pauseMs = 165;
    } else if (/[-–—]$/.test(word)) {
      pauseMs = 135;
    }

    const baseWeightMs = computeBaseAcousticWeight(coreLen, syllables, pauseMs);
    const cumStartWeightMs = cumWeight;
    cumWeight += baseWeightMs;

    tokens.push({
      start: match.index + safeOffset,
      end: match.index + word.length + safeOffset,
      coreLen,
      syllables,
      pauseMs,
      baseWeightMs,
      cumStartWeightMs,
      cumEndWeightMs: cumWeight,
    });
  }
  return tokens;
}

/**
 * Maps a character index from SpeechSynthesis / fallback progress to a 0-based word index.
 */
export function findWordIndexAtChar(tokens: WordPointerToken[], charIndex: number): number | null {
  let lastWordIdx: number | null = null;
  for (const tok of tokens) {
    if (tok.wordIdx === null) continue;
    lastWordIdx = tok.wordIdx;
    if (charIndex < tok.end) {
      return tok.wordIdx;
    }
  }
  return lastWordIdx;
}

/**
 * Maps a playback progress ratio (0..1) onto the cumulative acoustic weight timeline
 * so fallback <audio> tracks syllables and punctuation pauses rather than linear characters.
 */
export function findTokenAtAcousticRatio(
  tokens: BatonTimingToken[],
  ratio: number
): BatonTimingToken | null {
  if (tokens.length === 0) return null;
  const clampedRatio = Math.max(0, Math.min(1, ratio));
  const totalWeight = tokens[tokens.length - 1].cumEndWeightMs;
  if (totalWeight <= 0) return tokens[0];

  const targetWeight = clampedRatio * totalWeight;
  let matched = tokens[0];
  for (const tok of tokens) {
    if (tok.cumStartWeightMs <= targetWeight) {
      matched = tok;
    } else {
      break;
    }
  }
  return matched;
}

/**
 * Computes non-linear speed-calibrated duration per word in milliseconds.
 * Combines syllable prosody + core letter length + punctuation pause,
 * scaled non-linearly by speech rate, adaptive voice tempo factor, and user baton multiplier.
 */
export function computeCalibratedWordDurationMs(
  coreLen: number,
  pauseMs: number,
  rate: number,
  batonMultiplier: number = 1.0,
  syllables?: number,
  voiceTempoFactor: number = 1.0
): number {
  const clampedRate = Math.max(0.4, Math.min(2.0, rate));
  // Web Speech engines compress speech body sub-linearly and pauses slightly less than body
  const speechScale = Math.pow(clampedRate, 0.90);
  const pauseScale = Math.pow(clampedRate, 0.75);

  const resolvedSyllables =
    typeof syllables === 'number' && syllables > 0
      ? syllables
      : Math.max(1, Math.round(coreLen / 3.1));

  const speechBodyMs = (68 + resolvedSyllables * 124 + coreLen * 16) / speechScale;
  const scaledPauseMs = pauseMs / pauseScale;
  const clampedVoiceTempo = Math.max(0.65, Math.min(1.55, voiceTempoFactor));
  const clampedMultiplier = Math.max(0.5, Math.min(1.8, batonMultiplier));

  return Math.max(
    65,
    Math.round(((speechBodyMs + scaledPauseMs) * clampedVoiceTempo) / clampedMultiplier)
  );
}

/**
 * Predicts total spoken duration (excluding external pauses) for voice calibration comparison.
 */
export function computePredictedUtteranceDurationMs(
  tokens: BatonTimingToken[],
  rate: number,
  batonMultiplier: number = 1.0,
  voiceTempoFactor: number = 1.0
): number {
  if (tokens.length === 0) return 0;
  let total = 0;
  for (const tok of tokens) {
    total += computeCalibratedWordDurationMs(
      tok.coreLen,
      tok.pauseMs,
      rate,
      batonMultiplier,
      tok.syllables,
      voiceTempoFactor
    );
  }
  return total;
}

/**
 * Returns initial utterance lead-in delay (ms) before the first word finishes so word 0->1 doesn't jump early.
 */
export function computeUtteranceLeadInMs(rate: number): number {
  const clampedRate = Math.max(0.4, Math.min(2.0, rate));
  return Math.round(52 / Math.pow(clampedRate, 0.5));
}

/**
 * Returns baton bounce animation duration in seconds scaled to combined speech & baton pace.
 */
export function computeBatonBounceDurationSec(rate: number, batonMultiplier: number = 1.0): number {
  const combined = Math.max(0.45, Math.min(2.2, rate * batonMultiplier));
  return Math.max(0.24, Math.min(0.95, 0.62 / combined));
}

/**
 * Returns CSS transition duration in milliseconds for active word highlight scaling with pace.
 */
export function computeBatonHighlightTransitionMs(rate: number, batonMultiplier: number = 1.0): number {
  const combined = Math.max(0.45, Math.min(2.2, rate * batonMultiplier));
  return Math.max(40, Math.min(175, Math.round(110 / combined)));
}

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
  pauseMs: number;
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
 * Extracts word-only acoustic timing metadata (syllable proxy length + punctuation pause).
 */
export function extractTimingTokens(text: string, safeOffset = 0): BatonTimingToken[] {
  if (!text) return [];
  const tokens: BatonTimingToken[] = [];
  const wordRegex = /\S+/g;
  let match: RegExpExecArray | null;
  while ((match = wordRegex.exec(text)) !== null) {
    const word = match[0];
    const coreLen = Math.max(1, word.replace(/[^a-zA-Z0-9가-힣]/g, '').length);
    let pauseMs = 0;
    if (/[.!?]["')\]]*$/.test(word)) pauseMs = 300;
    else if (/[,;:]["')\]]*$/.test(word)) pauseMs = 170;
    tokens.push({
      start: match.index + safeOffset,
      end: match.index + word.length + safeOffset,
      coreLen,
      pauseMs,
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
 * Computes non-linear speed-calibrated duration per word in milliseconds.
 * Web Speech voices compress speech slightly sub-linearly at high speeds and stretch pauses less than syllables.
 */
export function computeCalibratedWordDurationMs(
  coreLen: number,
  pauseMs: number,
  rate: number,
  batonMultiplier: number = 1.0
): number {
  const clampedRate = Math.max(0.4, Math.min(2.0, rate));
  const speechScale = Math.pow(clampedRate, 0.92);
  const pauseScale = Math.pow(clampedRate, 0.78);
  const speechBodyMs = (95 + coreLen * 54) / speechScale;
  const scaledPauseMs = pauseMs / pauseScale;
  const clampedMultiplier = Math.max(0.5, Math.min(1.8, batonMultiplier));
  return Math.max(70, Math.round((speechBodyMs + scaledPauseMs) / clampedMultiplier));
}

/**
 * Returns baton bounce animation duration in seconds scaled to combined speech & baton pace.
 */
export function computeBatonBounceDurationSec(rate: number, batonMultiplier: number = 1.0): number {
  const combined = Math.max(0.45, Math.min(2.2, rate * batonMultiplier));
  return Math.max(0.26, Math.min(0.95, 0.65 / combined));
}

/**
 * Returns CSS transition duration in milliseconds for active word highlight scaling with pace.
 */
export function computeBatonHighlightTransitionMs(rate: number, batonMultiplier: number = 1.0): number {
  const combined = Math.max(0.45, Math.min(2.2, rate * batonMultiplier));
  return Math.max(45, Math.min(180, Math.round(115 / combined)));
}

import { SentenceItem, VocabItem } from '../types';
import { cleanEnglishForSpeech } from './englishSpeechUtils';
import { getCleanKoreanMeaning } from './meaningUtils';
import {
  buildTodayRoutineQueue,
  buildWeakWordReviewDeck,
  getWeakWordReasonLabel,
  SrsRating,
} from '../services/srsEngineService';

export type DictationTrackMode = 'words' | 'sentences' | 'weak';

export interface DictationItem {
  id: string;
  itemType: 'vocab' | 'sentence';
  text: string;
  meaning: string;
  ipa?: string;
  partOfSpeech?: string;
  secondaryText?: string;
  secondaryMeaning?: string;
  reasonLabel?: string;
  srs?: VocabItem['srs'];
}

export interface DictationTokenDiff {
  targetWord: string;
  userWord?: string;
  status: 'correct' | 'typo' | 'missing' | 'extra';
}

export type DictationVerdict = 'exact' | 'close' | 'mismatch';

export interface DictationEvaluation {
  verdict: DictationVerdict;
  isPassed: boolean;
  accuracyPct: number;
  normalizedUser: string;
  normalizedTarget: string;
  diffs: DictationTokenDiff[];
  feedbackKo: string;
}

export interface DictationRoundResult {
  itemId: string;
  itemType: 'vocab' | 'sentence';
  text: string;
  verdict: DictationVerdict;
  attemptCount: number;
  hintLevel: 0 | 1 | 2;
  rating: SrsRating;
}

export interface DictationSessionSummary {
  totalCount: number;
  exactCount: number;
  closeCount: number;
  missedCount: number;
  firstTryCount: number;
  accuracyPct: number;
  bestStreak: number;
  expEarned: number;
  petCoinsEarned: number;
}

/**
 * Strips formatting noise while preserving natural spoken English and apostrophes.
 */
export function normalizeDictationText(raw: string): string {
  if (!raw) return '';
  return raw
    .replace(/[’‘`´]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[—–]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Normalizes a single word token for fair comparison (case-insensitive, outer punctuation removed).
 */
export function normalizeWordToken(token: string): string {
  const clean = normalizeDictationText(token)
    .toLowerCase()
    .replace(/^[^a-z0-9']+|[^a-z0-9']+$/g, '');
  return clean;
}

export function tokenizeDictationWords(text: string): string[] {
  const normalized = normalizeDictationText(text);
  if (!normalized) return [];
  return normalized
    .split(/\s+/)
    .map((part) => part.replace(/^[^A-Za-z0-9']+|[^A-Za-z0-9']+$/g, ''))
    .filter((part) => part.length > 0);
}

/**
 * Classic Levenshtein edit distance for spelling / listening typo proximity.
 */
export function computeLevenshteinDistance(a: string, b: string): number {
  if (a === b) return 0;
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;

  const dp: number[] = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    let prev = dp[0];
    dp[0] = i;
    for (let j = 1; j <= n; j++) {
      const temp = dp[j];
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[j] = Math.min(dp[j] + 1, dp[j - 1] + 1, prev + cost);
      prev = temp;
    }
  }
  return dp[n];
}

function isTypoMatch(userNorm: string, targetNorm: string): boolean {
  if (!userNorm || !targetNorm) return false;
  if (userNorm === targetNorm) return true;
  // Allow apostrophe-omitted contraction match e.g. "dont" vs "don't"
  if (userNorm.replace(/'/g, '') === targetNorm.replace(/'/g, '')) return true;
  const maxLen = Math.max(userNorm.length, targetNorm.length);
  const dist = computeLevenshteinDistance(userNorm, targetNorm);
  if (maxLen >= 4 && dist <= 1) return true;
  if (maxLen >= 8 && dist <= 2) return true;
  return false;
}

/**
 * Grades a learner's typed dictation response against the spoken target word or sentence,
 * returning token-level diffs so learners immediately spot missed sounds or minor typos.
 */
export function evaluateDictationAnswer(
  userInput: string,
  targetText: string
): DictationEvaluation {
  const targetTokens = tokenizeDictationWords(targetText);
  const userTokens = tokenizeDictationWords(userInput);

  const normalizedTarget = targetTokens.map(normalizeWordToken).join(' ');
  const normalizedUser = userTokens.map(normalizeWordToken).join(' ');

  if (!normalizedUser) {
    return {
      verdict: 'mismatch',
      isPassed: false,
      accuracyPct: 0,
      normalizedUser,
      normalizedTarget,
      diffs: targetTokens.map((w) => ({ targetWord: w, status: 'missing' })),
      feedbackKo: '들리는 영어 단어나 문장을 입력한 뒤 확인해 주세요.',
    };
  }

  // Exact full match (ignoring case, outer punctuation, and omitted apostrophes in contractions)
  if (
    normalizedUser === normalizedTarget ||
    normalizedUser.replace(/'/g, '') === normalizedTarget.replace(/'/g, '')
  ) {
    return {
      verdict: 'exact',
      isPassed: true,
      accuracyPct: 100,
      normalizedUser,
      normalizedTarget,
      diffs: targetTokens.map((w, idx) => ({
        targetWord: w,
        userWord: userTokens[idx],
        status: 'correct',
      })),
      feedbackKo: '정확하게 듣고 받아적었어요!',
    };
  }

  // Single-word mode
  if (targetTokens.length === 1 && userTokens.length === 1) {
    const tNorm = normalizeWordToken(targetTokens[0]);
    const uNorm = normalizeWordToken(userTokens[0]);
    const dist = computeLevenshteinDistance(uNorm, tNorm);
    const apostropheOnlyDiff = uNorm.replace(/'/g, '') === tNorm.replace(/'/g, '');
    const close = apostropheOnlyDiff || isTypoMatch(uNorm, tNorm);
    const maxLen = Math.max(tNorm.length, uNorm.length, 1);
    const charSim = Math.max(0, Math.round(((maxLen - dist) / maxLen) * 100));

    return {
      verdict: close ? 'close' : 'mismatch',
      isPassed: apostropheOnlyDiff,
      accuracyPct: charSim,
      normalizedUser,
      normalizedTarget,
      diffs: [
        {
          targetWord: targetTokens[0],
          userWord: userTokens[0],
          status: apostropheOnlyDiff ? 'correct' : close ? 'typo' : 'missing',
        },
      ],
      feedbackKo: apostropheOnlyDiff
        ? '정확하게 들었어요! (축약 기호만 생략됨)'
        : close
        ? '거의 맞았어요! 철자 1~2글자만 다시 확인해 보세요.'
        : '소리를 다시 한 번 들어보고 철자를 맞춰보세요.',
    };
  }

  // Multi-word sentence alignment (DP alignment over normalized word tokens)
  const m = targetTokens.length;
  const n = userTokens.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;

  for (let i = 1; i <= m; i++) {
    const tNorm = normalizeWordToken(targetTokens[i - 1]);
    for (let j = 1; j <= n; j++) {
      const uNorm = normalizeWordToken(userTokens[j - 1]);
      if (tNorm === uNorm || tNorm.replace(/'/g, '') === uNorm.replace(/'/g, '')) {
        dp[i][j] = dp[i - 1][j - 1];
      } else {
        const subCost = isTypoMatch(uNorm, tNorm) ? 0.5 : 1.0;
        dp[i][j] = Math.min(dp[i - 1][j - 1] + subCost, dp[i - 1][j] + 1, dp[i][j - 1] + 1);
      }
    }
  }

  const diffsRev: DictationTokenDiff[] = [];
  let i = m;
  let j = n;
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0) {
      const tNorm = normalizeWordToken(targetTokens[i - 1]);
      const uNorm = normalizeWordToken(userTokens[j - 1]);
      const exactTok = tNorm === uNorm || tNorm.replace(/'/g, '') === uNorm.replace(/'/g, '');
      const subCost = exactTok ? 0 : isTypoMatch(uNorm, tNorm) ? 0.5 : 1.0;
      if (Math.abs(dp[i][j] - (dp[i - 1][j - 1] + subCost)) < 1e-6) {
        diffsRev.push({
          targetWord: targetTokens[i - 1],
          userWord: userTokens[j - 1],
          status: exactTok ? 'correct' : isTypoMatch(uNorm, tNorm) ? 'typo' : 'missing',
        });
        i -= 1;
        j -= 1;
        continue;
      }
    }
    if (i > 0 && Math.abs(dp[i][j] - (dp[i - 1][j] + 1)) < 1e-6) {
      diffsRev.push({
        targetWord: targetTokens[i - 1],
        status: 'missing',
      });
      i -= 1;
    } else if (j > 0) {
      diffsRev.push({
        targetWord: '',
        userWord: userTokens[j - 1],
        status: 'extra',
      });
      j -= 1;
    }
  }

  const diffs = diffsRev.reverse();
  const targetDiffs = diffs.filter((d) => d.status !== 'extra');
  const exactHits = targetDiffs.filter((d) => d.status === 'correct').length;
  const typoHits = targetDiffs.filter((d) => d.status === 'typo').length;
  const extraCount = diffs.filter((d) => d.status === 'extra').length;

  const rawScore = ((exactHits + typoHits * 0.65) / Math.max(1, m)) * 100 - extraCount * 6;
  const accuracyPct = Math.max(0, Math.min(99, Math.round(rawScore)));
  const isClose = accuracyPct >= 72 || (exactHits + typoHits === m && typoHits > 0 && extraCount === 0);

  return {
    verdict: isClose ? 'close' : 'mismatch',
    isPassed: false,
    accuracyPct,
    normalizedUser,
    normalizedTarget,
    diffs,
    feedbackKo: isClose
      ? '핵심 단어를 거의 다 들었어요! 빨간/주황 표시 부분만 한 번 더 확인해 보세요.'
      : '놓친 어휘가 있어요. 느린 속도(0.75x)로 다시 들어보며 채워보세요.',
  };
}

/**
 * Generates progressive masked letter hints (level 0 = blank pattern, 1 = first letter, 2 = half letters).
 */
export function buildDictationLetterHint(target: string, level: 0 | 1 | 2): string {
  const words = tokenizeDictationWords(target);
  if (words.length === 0) return '';

  const maskWord = (word: string, idx: number): string => {
    const chars = Array.from(word);
    if (level === 0) {
      return chars.map((ch) => (/[A-Za-z0-9]/.test(ch) ? '_' : ch)).join(' ');
    }
    if (level === 1) {
      return chars
        .map((ch, cIdx) => {
          if (!/[A-Za-z0-9]/.test(ch)) return ch;
          return cIdx === 0 ? ch : '_';
        })
        .join(' ');
    }
    // level 2: reveal first + every even-indexed letter cleanly
    return chars
      .map((ch, cIdx) => {
        if (!/[A-Za-z0-9]/.test(ch)) return ch;
        if (cIdx === 0) return ch;
        if (chars.length <= 3) return cIdx === chars.length - 1 ? '_' : ch;
        return cIdx % 2 === 0 && cIdx !== chars.length - 1 ? ch : '_';
      })
      .join(' ');
  };

  if (words.length === 1) {
    const masked = maskWord(words[0], 0);
    return level === 0 ? masked : `${masked} (${words[0].length}글자)`;
  }

  return words.map((w, idx) => maskWord(w, idx)).join('  ·  ');
}

export function resolveDictationSrsRating(
  verdict: DictationVerdict,
  attemptCount: number,
  hintLevel: 0 | 1 | 2,
  gaveUp: boolean
): SrsRating {
  if (gaveUp || verdict === 'mismatch') return 'again';
  if (verdict === 'exact' && attemptCount <= 1 && hintLevel === 0) return 'good';
  return 'hard';
}

/**
 * Builds a clean, deduplicated active-listening dictation queue prioritizing SRS due / weak items.
 */
export function buildDictationQueue(options: {
  vocabList: VocabItem[];
  sentenceList: SentenceItem[];
  mode: DictationTrackMode;
  limit?: number;
  nowMs?: number;
}): DictationItem[] {
  const { vocabList, sentenceList, mode, limit = 8, nowMs = Date.now() } = options;
  const safeLimit = Math.max(1, Math.min(30, Math.floor(limit)));
  const seenText = new Set<string>();
  const result: DictationItem[] = [];

  if (mode === 'sentences') {
    const prioritizedSentences = [...sentenceList].sort((a, b) => {
      const ma = a.masteryLevel ?? (a.isLearned ? 2 : 0);
      const mb = b.masteryLevel ?? (b.isLearned ? 2 : 0);
      return ma - mb;
    });

    for (const s of prioritizedSentences) {
      if (result.length >= safeLimit) break;
      const clean = cleanEnglishForSpeech(s.text);
      const wordCount = tokenizeDictationWords(clean).length;
      if (!clean || wordCount < 3 || wordCount > 14) continue;
      const key = clean.toLowerCase();
      if (seenText.has(key)) continue;
      seenText.add(key);
      result.push({
        id: s.id,
        itemType: 'sentence',
        text: clean,
        meaning: s.meaning,
        reasonLabel: (s.masteryLevel ?? 0) === 1 ? '학습 중 예문' : (s.masteryLevel ?? 0) === 0 ? '새 예문' : '복습 예문',
      });
    }

    // Fallback to clean vocab example sentences if sentenceList has too few items
    if (result.length < safeLimit) {
      for (const v of vocabList) {
        if (result.length >= safeLimit) break;
        const clean = cleanEnglishForSpeech(v.sentence || '');
        const wordCount = tokenizeDictationWords(clean).length;
        if (!clean || wordCount < 3 || wordCount > 14) continue;
        const key = clean.toLowerCase();
        if (seenText.has(key)) continue;
        seenText.add(key);
        result.push({
          id: `sent-${v.id}`,
          itemType: 'sentence',
          text: clean,
          meaning: v.sentenceMeaning || getCleanKoreanMeaning(v),
          reasonLabel: `${v.word} 예문`,
        });
      }
    }
    return result;
  }

  // Word modes ('words' or 'weak')
  const pickedVocab: VocabItem[] = [];
  if (mode === 'weak') {
    const weakDeck = buildWeakWordReviewDeck(vocabList, safeLimit, nowMs, true);
    pickedVocab.push(...weakDeck);
  } else {
    const routineQueue = buildTodayRoutineQueue(vocabList, Math.ceil(safeLimit * 0.65), Math.ceil(safeLimit * 0.35), nowMs);
    pickedVocab.push(...routineQueue);
    if (pickedVocab.length < safeLimit) {
      for (const v of vocabList) {
        if (pickedVocab.length >= safeLimit) break;
        if (!pickedVocab.some((item) => item.id === v.id)) {
          pickedVocab.push(v);
        }
      }
    }
  }

  for (const v of pickedVocab) {
    if (result.length >= safeLimit) break;
    const cleanWord = cleanEnglishForSpeech(v.word);
    if (!cleanWord) continue;
    const key = cleanWord.toLowerCase();
    if (seenText.has(key)) continue;
    seenText.add(key);
    result.push({
      id: v.id,
      itemType: 'vocab',
      text: cleanWord,
      meaning: getCleanKoreanMeaning(v),
      ipa: v.ipa,
      partOfSpeech: v.partOfSpeech,
      secondaryText: v.sentence ? cleanEnglishForSpeech(v.sentence) : undefined,
      secondaryMeaning: v.sentenceMeaning,
      reasonLabel: getWeakWordReasonLabel(v, nowMs) || ((v.srs?.repetitionCount ?? 0) > 0 ? '복습 도래' : '새 단어'),
      srs: v.srs,
    });
  }

  return result;
}

export function summarizeDictationSession(
  results: DictationRoundResult[]
): DictationSessionSummary {
  const totalCount = results.length;
  if (totalCount === 0) {
    return {
      totalCount: 0,
      exactCount: 0,
      closeCount: 0,
      missedCount: 0,
      firstTryCount: 0,
      accuracyPct: 0,
      bestStreak: 0,
      expEarned: 0,
      petCoinsEarned: 0,
    };
  }

  let exactCount = 0;
  let closeCount = 0;
  let missedCount = 0;
  let firstTryCount = 0;
  let curStreak = 0;
  let bestStreak = 0;

  for (const r of results) {
    if (r.verdict === 'exact') {
      exactCount += 1;
      if (r.attemptCount <= 1 && r.hintLevel === 0) {
        firstTryCount += 1;
      }
      curStreak += 1;
      if (curStreak > bestStreak) bestStreak = curStreak;
    } else if (r.verdict === 'close') {
      closeCount += 1;
      curStreak = 0;
    } else {
      missedCount += 1;
      curStreak = 0;
    }
  }

  const accuracyPct = Math.round(((exactCount + closeCount * 0.5) / totalCount) * 100);
  const expEarned = exactCount * 15 + closeCount * 8 + firstTryCount * 5;
  const petCoinsEarned = Math.max(8, exactCount * 4 + closeCount * 2);

  return {
    totalCount,
    exactCount,
    closeCount,
    missedCount,
    firstTryCount,
    accuracyPct,
    bestStreak,
    expEarned,
    petCoinsEarned,
  };
}

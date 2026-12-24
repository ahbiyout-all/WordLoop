import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  buildDictationLetterHint,
  buildDictationQueue,
  computeLevenshteinDistance,
  evaluateDictationAnswer,
  normalizeDictationText,
  resolveDictationSrsRating,
  summarizeDictationSession,
} from '../src/utils/dictationUtils';
import type { SentenceItem, VocabItem } from '../src/types';

const SAMPLE_VOCAB: VocabItem[] = [
  {
    id: 'v-due',
    word: 'umbrella',
    ipa: '/ʌmˈbrɛlə/',
    meaning: '우산',
    partOfSpeech: 'n.',
    sentence: 'Take your umbrella today.',
    sentenceMeaning: '오늘 우산을 챙기세요.',
    categoryId: 'elementary',
    masteryLevel: 1,
    srs: {
      repetitionCount: 1,
      intervalDays: 1,
      easeFactor: 2.3,
      lapseCount: 0,
      nextReviewAt: '2025-01-01T00:00:00.000Z',
    },
  },
  {
    id: 'v-weak',
    word: 'resilient',
    ipa: '/rɪˈzɪliənt/',
    meaning: '회복력이 있는',
    partOfSpeech: 'adj.',
    sentence: 'She is resilient under pressure.',
    sentenceMeaning: '그녀는 압박 속에서도 회복력이 강하다.',
    categoryId: 'high',
    masteryLevel: 0,
    srs: {
      repetitionCount: 0,
      intervalDays: 0,
      easeFactor: 1.7,
      lapseCount: 3,
      lastRating: 'again',
      nextReviewAt: '2025-01-01T00:00:00.000Z',
    },
  },
  {
    id: 'v-mastered',
    word: 'apple',
    ipa: '/ˈæpəl/',
    meaning: '사과',
    partOfSpeech: 'n.',
    sentence: 'I eat an apple every morning.',
    sentenceMeaning: '나는 매일 아침 사과를 먹는다.',
    categoryId: 'elementary',
    masteryLevel: 2,
    isLearned: true,
    srs: {
      repetitionCount: 5,
      intervalDays: 30,
      easeFactor: 2.6,
      lapseCount: 0,
      nextReviewAt: '2099-01-01T00:00:00.000Z',
    },
  },
];

const SAMPLE_SENTENCES: SentenceItem[] = [
  {
    id: 's-1',
    text: "Don't forget your umbrella today!",
    meaning: '오늘 우산 챙기는 것 잊지 마!',
    context: '일상 회화',
    categoryId: 'elementary',
    masteryLevel: 0,
  },
  {
    id: 's-2',
    text: 'Consistent practice builds lasting confidence.',
    meaning: '꾸준한 연습은 오래가는 자신감을 만든다.',
    context: '학습 격려',
    categoryId: 'high',
    masteryLevel: 2,
    isLearned: true,
  },
];

describe('TS-19: Audio Dictation Normalization, Grading, Hints, Queue & Summary', () => {
  it('normalizes curly quotes, spacing, and evaluates exact word & sentence matches fairly', () => {
    assert.equal(normalizeDictationText('  Don’t   forget! '), "Don't forget!");

    const wordExact = evaluateDictationAnswer('  UMBRELLA ', 'umbrella');
    assert.equal(wordExact.verdict, 'exact');
    assert.equal(wordExact.isPassed, true);
    assert.equal(wordExact.accuracyPct, 100);

    const contractionNoApostrophe = evaluateDictationAnswer(
      'dont forget your umbrella today',
      "Don't forget your umbrella today!"
    );
    assert.equal(contractionNoApostrophe.verdict, 'exact');
    assert.equal(contractionNoApostrophe.isPassed, true);
  });

  it('detects single-letter typos as close and tracks token-level sentence diffs cleanly', () => {
    assert.equal(computeLevenshteinDistance('resilient', 'resiliant'), 1);

    const nearMissWord = evaluateDictationAnswer('resiliant', 'resilient');
    assert.equal(nearMissWord.verdict, 'close');
    assert.equal(nearMissWord.isPassed, false);
    assert.equal(nearMissWord.diffs[0].status, 'typo');

    const partialSentence = evaluateDictationAnswer(
      'dont forgit umbrella today',
      "Don't forget your umbrella today!"
    );
    assert.equal(partialSentence.verdict, 'close');
    assert.equal(partialSentence.diffs.some((d) => d.status === 'typo'), true);
    assert.equal(partialSentence.diffs.some((d) => d.status === 'missing'), true);

    const emptyAttempt = evaluateDictationAnswer('   ', 'umbrella');
    assert.equal(emptyAttempt.verdict, 'mismatch');
    assert.equal(emptyAttempt.accuracyPct, 0);
  });

  it('generates progressive 3-level masked letter hints and accurate SRS ratings', () => {
    assert.equal(buildDictationLetterHint('apple', 0), '_ _ _ _ _');
    assert.equal(buildDictationLetterHint('apple', 1), 'a _ _ _ _ (5글자)');
    assert.equal(buildDictationLetterHint('apple', 2), 'a _ p _ _ (5글자)');

    const sentHint = buildDictationLetterHint("Don't go!", 1);
    assert.ok(sentHint.includes("D _ _ ' _"));
    assert.ok(sentHint.includes('g _'));

    assert.equal(resolveDictationSrsRating('exact', 1, 0, false), 'good');
    assert.equal(resolveDictationSrsRating('exact', 2, 0, false), 'hard');
    assert.equal(resolveDictationSrsRating('exact', 1, 1, false), 'hard');
    assert.equal(resolveDictationSrsRating('close', 1, 0, false), 'hard');
    assert.equal(resolveDictationSrsRating('mismatch', 1, 0, true), 'again');
  });

  it('builds deduplicated word, weak-word, and sentence queues prioritizing unmastered/due items', () => {
    const nowMs = Date.parse('2026-06-01T12:00:00.000Z');
    const weakQueue = buildDictationQueue({
      vocabList: SAMPLE_VOCAB,
      sentenceList: SAMPLE_SENTENCES,
      mode: 'weak',
      limit: 5,
      nowMs,
    });
    assert.ok(weakQueue.length >= 1);
    assert.equal(weakQueue[0].text, 'resilient');

    const sentenceQueue = buildDictationQueue({
      vocabList: SAMPLE_VOCAB,
      sentenceList: SAMPLE_SENTENCES,
      mode: 'sentences',
      limit: 5,
      nowMs,
    });
    assert.ok(sentenceQueue.length >= 2);
    assert.equal(sentenceQueue[0].itemType, 'sentence');
    assert.equal(sentenceQueue[0].text, "Don't forget your umbrella today!");
  });

  it('computes accurate session summary metrics, streaks, EXP, and pet coins', () => {
    const summary = summarizeDictationSession([
      { itemId: '1', itemType: 'vocab', text: 'apple', verdict: 'exact', attemptCount: 1, hintLevel: 0, rating: 'good' },
      { itemId: '2', itemType: 'vocab', text: 'umbrella', verdict: 'exact', attemptCount: 1, hintLevel: 0, rating: 'good' },
      { itemId: '3', itemType: 'vocab', text: 'resilient', verdict: 'close', attemptCount: 2, hintLevel: 1, rating: 'hard' },
      { itemId: '4', itemType: 'sentence', text: 'Stay focused', verdict: 'exact', attemptCount: 1, hintLevel: 1, rating: 'hard' },
    ]);

    assert.equal(summary.totalCount, 4);
    assert.equal(summary.exactCount, 3);
    assert.equal(summary.closeCount, 1);
    assert.equal(summary.missedCount, 0);
    assert.equal(summary.firstTryCount, 2);
    assert.equal(summary.bestStreak, 2);
    assert.equal(summary.accuracyPct, 88);
    assert.ok(summary.expEarned > 0);
    assert.ok(summary.petCoinsEarned >= 8);
  });
});

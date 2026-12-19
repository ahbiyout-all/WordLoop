import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  isWeakVocabItem,
  computeWeakWordScore,
  getWeakWordReasonLabel,
  getWeakWordStats,
  buildWeakWordReviewDeck,
} from '../src/services/srsEngineService.ts';
import { groupIntoVirtualRows } from '../src/utils/virtualGridUtils.ts';
import type { VocabItem } from '../src/types.ts';

const DAY_MS = 24 * 60 * 60 * 1000;
const NOW_MS = Date.UTC(2026, 11, 18, 12, 0, 0);

function makeWord(id: string, overrides: Partial<VocabItem> = {}): VocabItem {
  return {
    id,
    word: `word-${id}`,
    ipa: `/wɜːrd/`,
    partOfSpeech: 'noun',
    meaning: `뜻-${id}`,
    sentence: `This is sentence ${id}.`,
    sentenceMeaning: `이것은 문장 ${id}입니다.`,
    categoryId: 'basic',
    isLearned: false,
    masteryLevel: 0,
    ...overrides,
  };
}

describe('TS-15: 취약 단어 집중 복습 덱 & 가상 스크롤 그리드 헬퍼', () => {
  it('isWeakVocabItem은 미학습(level 0, 이력 없음)과 완벽 암기(level 2, 정상)를 제외하고 취약 조건만 판별한다', () => {
    const untouched = makeWord('untouched', { masteryLevel: 0 });
    const mastered = makeWord('mastered', {
      masteryLevel: 2,
      isLearned: true,
      srs: {
        intervalDays: 10,
        easeFactor: 2.5,
        repetitionCount: 3,
        nextReviewAt: new Date(NOW_MS + 10 * DAY_MS).toISOString(),
        lastRating: 'good',
        lapseCount: 0,
      },
    });
    const lapsed = makeWord('lapsed', {
      masteryLevel: 0,
      srs: {
        intervalDays: 0,
        easeFactor: 2.3,
        repetitionCount: 0,
        nextReviewAt: new Date(NOW_MS).toISOString(),
        lastRating: 'good',
        lapseCount: 1,
      },
    });
    const ratedAgain = makeWord('again', {
      masteryLevel: 0,
      srs: {
        intervalDays: 0,
        easeFactor: 2.3,
        repetitionCount: 0,
        nextReviewAt: new Date(NOW_MS).toISOString(),
        lastRating: 'again',
        lapseCount: 0,
      },
    });
    const ratedHard = makeWord('hard', {
      masteryLevel: 1,
      srs: {
        intervalDays: 1,
        easeFactor: 2.36,
        repetitionCount: 1,
        nextReviewAt: new Date(NOW_MS + DAY_MS).toISOString(),
        lastRating: 'hard',
        lapseCount: 0,
      },
    });
    const lowEase = makeWord('low-ease', {
      masteryLevel: 2,
      srs: {
        intervalDays: 5,
        easeFactor: 1.95,
        repetitionCount: 2,
        nextReviewAt: new Date(NOW_MS + 5 * DAY_MS).toISOString(),
        lastRating: 'good',
        lapseCount: 0,
      },
    });
    const overdueLearning = makeWord('overdue', {
      masteryLevel: 1,
      srs: {
        intervalDays: 1,
        easeFactor: 2.5,
        repetitionCount: 1,
        nextReviewAt: new Date(NOW_MS - 2 * DAY_MS).toISOString(),
        lastRating: 'good',
        lapseCount: 0,
      },
    });
    const plainLearning = makeWord('level1', { masteryLevel: 1 });

    assert.equal(isWeakVocabItem(untouched, NOW_MS), false);
    assert.equal(isWeakVocabItem(mastered, NOW_MS), false);
    assert.equal(isWeakVocabItem(lapsed, NOW_MS), true);
    assert.equal(isWeakVocabItem(ratedAgain, NOW_MS), true);
    assert.equal(isWeakVocabItem(ratedHard, NOW_MS), true);
    assert.equal(isWeakVocabItem(lowEase, NOW_MS), true);
    assert.equal(isWeakVocabItem(overdueLearning, NOW_MS), true);
    assert.equal(isWeakVocabItem(plainLearning, NOW_MS), true);
  });

  it('computeWeakWordScore와 getWeakWordReasonLabel이 우선순위 점수 및 한글 사유 배지를 정확히 산출한다', () => {
    const multiLapseAgain = makeWord('multi', {
      masteryLevel: 0,
      srs: {
        intervalDays: 0,
        easeFactor: 1.8,
        repetitionCount: 0,
        nextReviewAt: new Date(NOW_MS - 3 * DAY_MS).toISOString(),
        lastRating: 'again',
        lapseCount: 3,
      },
    });
    const singleAgain = makeWord('single-again', {
      masteryLevel: 0,
      srs: {
        intervalDays: 0,
        easeFactor: 2.3,
        repetitionCount: 0,
        nextReviewAt: new Date(NOW_MS).toISOString(),
        lastRating: 'again',
        lapseCount: 1,
      },
    });
    const singleLapseOnly = makeWord('single-lapse', {
      masteryLevel: 1,
      srs: {
        intervalDays: 1,
        easeFactor: 2.3,
        repetitionCount: 1,
        nextReviewAt: new Date(NOW_MS + DAY_MS).toISOString(),
        lastRating: 'good',
        lapseCount: 1,
      },
    });
    const hardItem = makeWord('hard', {
      masteryLevel: 1,
      srs: {
        intervalDays: 1,
        easeFactor: 2.36,
        repetitionCount: 1,
        nextReviewAt: new Date(NOW_MS + DAY_MS).toISOString(),
        lastRating: 'hard',
        lapseCount: 0,
      },
    });
    const lowEaseItem = makeWord('ease', {
      masteryLevel: 2,
      srs: {
        intervalDays: 3,
        easeFactor: 1.9,
        repetitionCount: 2,
        nextReviewAt: new Date(NOW_MS + DAY_MS).toISOString(),
        lastRating: 'good',
        lapseCount: 0,
      },
    });
    const dueItem = makeWord('due', {
      masteryLevel: 1,
      srs: {
        intervalDays: 1,
        easeFactor: 2.5,
        repetitionCount: 1,
        nextReviewAt: new Date(NOW_MS - DAY_MS).toISOString(),
        lastRating: 'good',
        lapseCount: 0,
      },
    });
    const plainLevel1 = makeWord('l1', { masteryLevel: 1 });
    const brandNew = makeWord('new0', { masteryLevel: 0 });

    assert.ok(computeWeakWordScore(multiLapseAgain, NOW_MS) > computeWeakWordScore(hardItem, NOW_MS));
    assert.ok(computeWeakWordScore(hardItem, NOW_MS) > computeWeakWordScore(plainLevel1, NOW_MS));

    assert.equal(getWeakWordReasonLabel(multiLapseAgain, NOW_MS), '오답 3회');
    assert.equal(getWeakWordReasonLabel(singleAgain, NOW_MS), '재도전 필요');
    assert.equal(getWeakWordReasonLabel(singleLapseOnly, NOW_MS), '오답 1회');
    assert.equal(getWeakWordReasonLabel(hardItem, NOW_MS), '어려움 표시');
    assert.equal(getWeakWordReasonLabel(lowEaseItem, NOW_MS), '기억 흔들림');
    assert.equal(getWeakWordReasonLabel(dueItem, NOW_MS), '복습 도래');
    assert.equal(getWeakWordReasonLabel(plainLevel1, NOW_MS), '학습 중');
    assert.equal(getWeakWordReasonLabel(brandNew, NOW_MS), '미암기 보강');
  });

  it('getWeakWordStats와 buildWeakWordReviewDeck가 집계·정렬·상한·미학습 보강 패딩을 정확히 처리한다', () => {
    const vocab: VocabItem[] = [
      makeWord('new-1', { masteryLevel: 0 }),
      makeWord('new-2', { masteryLevel: 0 }),
      makeWord('new-3', { masteryLevel: 0 }),
      makeWord('mastered', { masteryLevel: 2, isLearned: true }),
      makeWord('l1', { masteryLevel: 1 }),
      makeWord('hard-due', {
        masteryLevel: 1,
        srs: {
          intervalDays: 1,
          easeFactor: 2.36,
          repetitionCount: 1,
          nextReviewAt: new Date(NOW_MS - DAY_MS).toISOString(),
          lastRating: 'hard',
          lapseCount: 0,
        },
      }),
      makeWord('urgent', {
        masteryLevel: 0,
        srs: {
          intervalDays: 0,
          easeFactor: 1.7,
          repetitionCount: 0,
          nextReviewAt: new Date(NOW_MS - 2 * DAY_MS).toISOString(),
          lastRating: 'again',
          lapseCount: 3,
        },
      }),
    ];

    const stats = getWeakWordStats(vocab, NOW_MS);
    assert.deepEqual(stats, {
      totalWeakCount: 3,
      lapsedCount: 1,
      dueWeakCount: 2,
      learningCount: 2,
    });

    const strictDeck = buildWeakWordReviewDeck(vocab, 5, NOW_MS, false);
    assert.deepEqual(
      strictDeck.map((w) => w.id),
      ['urgent', 'hard-due', 'l1']
    );

    const cappedDeck = buildWeakWordReviewDeck(vocab, 2, NOW_MS, false);
    assert.deepEqual(
      cappedDeck.map((w) => w.id),
      ['urgent', 'hard-due']
    );

    const paddedDeck = buildWeakWordReviewDeck(vocab, 5, NOW_MS, true);
    assert.equal(paddedDeck.length, 5);
    assert.equal(new Set(paddedDeck.map((w) => w.id)).size, 5);
    assert.deepEqual(
      paddedDeck.slice(0, 3).map((w) => w.id),
      ['urgent', 'hard-due', 'l1']
    );
    assert.equal(paddedDeck.some((w) => w.id === 'mastered'), false);
  });

  it('groupIntoVirtualRows가 1열/2열/홀수 꼬리행/빈 배열/비정상 열 수 및 3,210개 대량 행 분할을 정확히 수행한다', () => {
    assert.deepEqual(groupIntoVirtualRows([], 2), []);
    assert.deepEqual(groupIntoVirtualRows(['a', 'b', 'c'], 1), [['a'], ['b'], ['c']]);
    assert.deepEqual(groupIntoVirtualRows(['a', 'b', 'c'], 2), [['a', 'b'], ['c']]);
    assert.deepEqual(groupIntoVirtualRows(['a', 'b', 'c'], 0), [['a'], ['b'], ['c']]);
    assert.deepEqual(groupIntoVirtualRows(['a', 'b', 'c'], -3), [['a'], ['b'], ['c']]);
    assert.deepEqual(groupIntoVirtualRows(['a', 'b', 'c', 'd', 'e'], 2.9), [['a', 'b'], ['c', 'd'], ['e']]);

    const largeList = Array.from({ length: 3210 }, (_, idx) => idx);
    const twoColRows = groupIntoVirtualRows(largeList, 2);
    assert.equal(twoColRows.length, 1605);
    assert.equal(twoColRows[0][0], 0);
    assert.equal(twoColRows[1604][1], 3209);

    const oneColRows = groupIntoVirtualRows(largeList, 1);
    assert.equal(oneColRows.length, 3210);
  });
});

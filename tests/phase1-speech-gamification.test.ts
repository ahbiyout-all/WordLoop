import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { resetMockBrowser, dispatchedEvents } from './helpers/mockBrowser.ts';

resetMockBrowser();

import {
  tokenizeTextForBaton,
  estimateWordSyllables,
  extractTimingTokens,
  findWordIndexAtChar,
  findTokenAtAcousticRatio,
  computeCalibratedWordDurationMs,
  computePredictedUtteranceDurationMs,
  computeUtteranceLeadInMs,
  computeBatonBounceDurationSec,
  computeBatonHighlightTransitionMs,
} from '../src/utils/speechBatonUtils.ts';

import {
  analyzeSentencePhonemesAndWaveform,
  buildLocalPronunciationCorrectionReport,
} from '../src/utils/phonemeAnalysisUtils.ts';

import type { SyllableDiagnostic } from '../src/utils/audioWaveformUtils.ts';

import {
  PRONUNCIATION_COMBO_EXP_UPDATED_EVENT,
  getPronunciationBonusExp,
  setPronunciationBonusExp,
  awardPronunciationComboExp,
  resetPronunciationBonusExp,
  sanitizePronunciationComboState,
  loadPronunciationComboState,
  savePronunciationComboState,
  resetPronunciationComboState,
  getStudentTitleForLevel,
  getExpRequiredForLevel,
  calculateStudentLevel,
  calculateStudentExpBreakdown,
} from '../src/services/studentGamificationService.ts';

describe('TS-04: speechBatonUtils 음절 추정 · 속도 보정 · 지휘봉 포인터 매핑', () => {
  it('영단어, 약어, 한글, 복합어 음절 수를 정확히 추정한다', () => {
    assert.equal(estimateWordSyllables('cat'), 1);
    assert.equal(estimateWordSyllables('wanted'), 2);
    assert.equal(estimateWordSyllables('boxes'), 2);
    assert.equal(estimateWordSyllables('API'), 3);
    assert.equal(estimateWordSyllables('단어'), 2);
    assert.equal(estimateWordSyllables('high-speed'), 2);
    assert.equal(estimateWordSyllables('idea'), 2);
    assert.equal(estimateWordSyllables('video'), 3);
  });

  it('토큰화, 구두점 휴지 가중치, 문자/음향 오프셋 매핑이 정확하다', () => {
    const sentence = 'Hello, world! Ready now?';
    const tokens = tokenizeTextForBaton(sentence);
    assert.equal(tokens.filter((t) => t.wordIdx !== null).length, 4);
    assert.equal(findWordIndexAtChar(tokens, 0), 0);
    assert.equal(findWordIndexAtChar(tokens, 8), 1);
    assert.equal(findWordIndexAtChar(tokens, 999), 3);

    const timing = extractTimingTokens(sentence);
    assert.equal(timing.length, 4);
    assert.equal(timing[0].pauseMs, 165); // comma
    assert.equal(timing[1].pauseMs, 310); // !
    assert.equal(timing[3].pauseMs, 310); // ?

    const first = findTokenAtAcousticRatio(timing, 0.0);
    const last = findTokenAtAcousticRatio(timing, 1.0);
    assert.equal(first?.start, timing[0].start);
    assert.equal(last?.start, timing[3].start);
    assert.equal(findTokenAtAcousticRatio([], 0.5), null);
  });

  it('발화 속도가 빨라질수록 단어 및 문장 지속시간이 단조 감소한다', () => {
    const slow = computeCalibratedWordDurationMs(6, 165, 0.6, 1.0, 2, 1.0);
    const normal = computeCalibratedWordDurationMs(6, 165, 1.0, 1.0, 2, 1.0);
    const fast = computeCalibratedWordDurationMs(6, 165, 1.6, 1.0, 2, 1.0);
    assert.ok(slow > normal && normal > fast);

    const timing = extractTimingTokens('Practice makes perfect.');
    const slowTotal = computePredictedUtteranceDurationMs(timing, 0.7);
    const fastTotal = computePredictedUtteranceDurationMs(timing, 1.5);
    assert.ok(slowTotal > fastTotal);
    assert.equal(computePredictedUtteranceDurationMs([], 1.0), 0);

    assert.ok(computeUtteranceLeadInMs(0.6) > computeUtteranceLeadInMs(1.8));
    assert.ok(computeBatonBounceDurationSec(1.0) > computeBatonBounceDurationSec(1.8));
    assert.ok(computeBatonHighlightTransitionMs(1.0) > computeBatonHighlightTransitionMs(1.8));
  });
});

describe('TS-05: phonemeAnalysisUtils 음소 분석 및 L1 혼동 리포트', () => {
  const sampleSyllables: SyllableDiagnostic[] = [
    {
      id: 'syl-0',
      word: 'think',
      syllable: 'think',
      index: 0,
      totalSyllables: 2,
      isPrimaryStress: true,
      startSampleIdx: 0,
      endSampleIdx: 24,
      startPercent: 0,
      endPercent: 50,
      aiPeak: 0.8,
      userPeak: 0.7,
      avgDiff: 0.1,
      accuracyScore: 82,
      status: 'matched',
      statusLabel: '양호',
      feedback: '좋습니다',
    },
    {
      id: 'syl-1',
      word: 'right',
      syllable: 'right',
      index: 1,
      totalSyllables: 2,
      isPrimaryStress: true,
      startSampleIdx: 25,
      endSampleIdx: 49,
      startPercent: 50,
      endPercent: 100,
      aiPeak: 0.82,
      userPeak: 0.45,
      avgDiff: 0.35,
      accuracyScore: 55,
      status: 'low_stress',
      statusLabel: '약함',
      feedback: '강세 필요',
    },
  ];

  it('50개 파형 바 컬러 및 안정/경고/불안정 음소 카운트를 정확히 생성한다', () => {
    const aiWave = new Array(50).fill(0.75);
    const userWave = new Array(50).fill(0.12);
    const res = analyzeSentencePhonemesAndWaveform('think right', sampleSyllables, userWave, aiWave);

    assert.equal(res.waveformBarColors.length, 50);
    assert.ok(res.phonemes.length >= 6);
    assert.equal(
      res.unstableCount + res.warningCount + res.stableCount,
      res.phonemes.length
    );
    assert.ok(res.unstableCount > 0);
  });

  it('th->s 및 r->l L1 혼동 치환과 최소대립쌍 드릴을 검출한다', () => {
    const aiWave = new Array(50).fill(0.7);
    const userWave = new Array(50).fill(0.65);

    const report = buildLocalPronunciationCorrectionReport({
      targetText: 'think right',
      recognizedText: 'sink light',
      syllableDiagnostics: sampleSyllables,
      userWaveform: userWave,
      aiWaveform: aiWave,
    });

    assert.equal(report.source, 'local');
    const thItem = report.phonemeItems.find((i) => i.grapheme.toLowerCase() === 'th');
    const rItem = report.phonemeItems.find((i) => i.grapheme.toLowerCase() === 'r');

    assert.equal(thItem?.errorType, 'substitution');
    assert.equal(thItem?.spokenIpa, '/s/');
    assert.equal(rItem?.errorType, 'substitution');
    assert.equal(rItem?.spokenIpa, '/l/');
    assert.ok(report.practiceDrills.length >= 1);
    assert.ok(report.stats.criticalCount >= 2);
  });
});

describe('TS-06: studentGamificationService 콤보 EXP & 레벨/칭호', () => {
  beforeEach(() => {
    resetMockBrowser();
  });

  it('발음 콤보 누적 시 단계별 보너스 EXP가 증가하고 커스텀 이벤트를 발행한다', () => {
    const c1 = awardPronunciationComboExp(1);
    const c2 = awardPronunciationComboExp(2);
    const c3 = awardPronunciationComboExp(3);
    const c5 = awardPronunciationComboExp(5);

    assert.equal(c1.expDelta, 10);
    assert.equal(c2.expDelta, 25);
    assert.equal(c3.expDelta, 50);
    assert.equal(c5.expDelta, 65);
    assert.equal(getPronunciationBonusExp(), 150);

    const events = dispatchedEvents.filter((e) => e.type === PRONUNCIATION_COMBO_EXP_UPDATED_EVENT);
    assert.equal(events.length, 4);

    setPronunciationBonusExp(500);
    assert.equal(getPronunciationBonusExp(), 500);

    resetPronunciationBonusExp();
    assert.equal(getPronunciationBonusExp(), 0);
  });

  it('콤보 상태 직렬화/복원 시 비정상 값을 안전하게 클램핑한다', () => {
    setPronunciationBonusExp(120);
    const sanitized = sanitizePronunciationComboState({
      currentCombo: -5,
      bestCombo: 9999,
      totalStudentExpEarned: 50,
      totalPetExpEarned: -10,
      totalPetCoinsEarned: 40,
    });
    assert.equal(sanitized.currentCombo, 0);
    assert.equal(sanitized.bestCombo, 999);
    assert.equal(sanitized.totalStudentExpEarned, 120); // never lower than stored bonus
    assert.equal(sanitized.totalPetExpEarned, 0);
    assert.equal(sanitized.totalPetCoinsEarned, 40);

    savePronunciationComboState({
      currentCombo: 4,
      bestCombo: 7,
      totalStudentExpEarned: 150,
      totalPetExpEarned: 80,
      totalPetCoinsEarned: 25,
    });
    const loaded = loadPronunciationComboState();
    assert.equal(loaded.currentCombo, 4);
    assert.equal(loaded.bestCombo, 7);

    resetPronunciationComboState();
    assert.equal(loadPronunciationComboState().currentCombo, 0);
  });

  it('레벨(1~50), 칭호, EXP 내역이 학습 지표에 비례하여 계산된다', () => {
    assert.equal(getExpRequiredForLevel(1), 0);
    assert.ok(getExpRequiredForLevel(10) > getExpRequiredForLevel(2));
    assert.equal(getStudentTitleForLevel(0).level, 1);
    assert.equal(getStudentTitleForLevel(999).level, 50);

    const sampleVocab = [
      { id: '1', word: 'a', meaning: '가', partOfSpeech: 'n', sentence: '', sentenceMeaning: '', categoryId: 'test', masteryLevel: 2 as const, isLearned: true },
      { id: '2', word: 'b', meaning: '나', partOfSpeech: 'n', sentence: '', sentenceMeaning: '', categoryId: 'test', masteryLevel: 1 as const, isLearned: false },
    ];
    const sampleGoals = [
      { id: 'g1', title: '목표', category: 'english' as const, unit: '회', iconName: 'target', isCompleted: true, currentCount: 1, targetCount: 1, streak: 1 },
    ];

    const breakdown = calculateStudentExpBreakdown({
      totalRepeatsCount: 50,
      vocabList: sampleVocab,
      goals: sampleGoals,
      streakDays: 3,
      pronunciationBonusExp: 100,
    });

    assert.equal(breakdown.vocabExp, 50); // 35 + 15
    assert.equal(breakdown.repeatsExp, 100);
    assert.equal(breakdown.goalExp, 50);
    assert.equal(breakdown.streakExp, 240);
    assert.equal(breakdown.pronunciationExp, 100);
    assert.equal(breakdown.totalExp, 540);

    const info = calculateStudentLevel({
      totalRepeatsCount: 50,
      vocabList: sampleVocab,
      goals: sampleGoals,
      streakDays: 3,
      pronunciationBonusExp: 100,
    });
    assert.ok(info.level >= 3);
    assert.equal(info.currentExp, 540);
    assert.ok(info.boostMultiplier > 1);
  });
});

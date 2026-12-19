import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { resetMockBrowser } from './helpers/mockBrowser.ts';

resetMockBrowser();

import type { VocabItem, SentenceItem, UserProfile } from '../src/types.ts';
import {
  serializeCompactVocab,
  hydrateCompactVocab,
  serializeCompactSentences,
  hydrateCompactSentences,
  computePayloadChecksum,
  buildVersionedJsonBackup,
  parseAndPreviewBackupBytes,
  applyBackupImport,
} from '../src/services/deviceStorageService.ts';
import {
  ENGLISH_NEURAL_VOICES,
  KOREAN_NEURAL_VOICES,
  ALLOWED_NEURAL_VOICE_SHORT_NAMES,
  DEFAULT_ENGLISH_NEURAL_VOICE_URI,
  findNeuralVoiceOption,
  isNeuralVoiceURI,
  inferOsVoiceGender,
  scoreOsEnglishVoiceNaturalness,
} from '../src/constants/neuralVoices.ts';
import {
  createDefaultCognitiveStats,
  buildAdaptiveVocabQueue,
  buildAdaptiveSentenceQueue,
  selectZpdDistractors,
  maskTargetWordInSentence,
  buildFadedScaffoldingHints,
  recordCognitiveAttempt,
} from '../src/services/cognitiveGameEngine.ts';
import {
  createDefaultPetState,
  savePetState,
  loadPetState,
  getEvolutionStatus,
  evolvePet,
  rewardPronunciationComboBonus,
  evaluateStreakWithPetShield,
  calculateCalendarDaysDiff,
} from '../src/services/petCompanionService.ts';
import {
  getCleanKoreanMeaning,
  formatEduVocabMeaning,
  formatEduSentenceMeaning,
  getQAPair,
} from '../src/utils/meaningUtils.ts';
import {
  getLocalDateString,
  parseLocalDate,
  getLocalDateRange,
} from '../src/utils/dateUtils.ts';
import {
  splitEnglishWordIntoSyllables,
  generateReferenceWaveform,
  downsampleAudio,
  createWavBlob,
} from '../src/utils/audioWaveformUtils.ts';

const makeVocab = (id: string, word: string, meaning: string, masteryLevel: 0 | 1 | 2 = 0): VocabItem => ({
  id,
  word,
  ipa: `/${word}/`,
  meaning,
  partOfSpeech: 'n.',
  sentence: `We practice the word ${word} every day.`,
  sentenceMeaning: `우리는 매일 ${word} 단어를 연습합니다.`,
  categoryId: 'elementary',
  masteryLevel,
  isLearned: masteryLevel === 2,
  repeatCount: masteryLevel * 2,
});

const makeSentence = (id: string, text: string, meaning: string, masteryLevel: 0 | 1 | 2 = 0): SentenceItem => ({
  id,
  text,
  meaning,
  categoryId: 'daily',
  masteryLevel,
  isLearned: masteryLevel === 2,
});

describe('TS-07: deviceStorageService 콤팩트 직렬화 · 백업 체크섬 · 스마트 병합', () => {
  beforeEach(() => {
    resetMockBrowser();
  });

  it('단어와 문장 데이터를 콤팩트 V2 포맷으로 무손실 왕복 복원한다', () => {
    const defaults: VocabItem[] = [
      makeVocab('v1', 'apple', '사과', 0),
      makeVocab('v2', 'bridge', '다리', 0),
    ];
    const modified: VocabItem[] = [
      { ...defaults[0], masteryLevel: 2, isLearned: true, isBookmarked: true, repeatCount: 7 },
      defaults[1],
      { ...makeVocab('v-custom', 'serendipity', '뜻밖의 행운', 1), isCustom: true },
    ];

    const compactV = serializeCompactVocab(modified);
    assert.equal(compactV.v, 2);
    const hydratedV = hydrateCompactVocab(JSON.stringify(compactV), defaults);
    const apple = hydratedV.find((it) => it.word === 'apple');
    const custom = hydratedV.find((it) => it.word === 'serendipity');
    assert.equal(apple?.masteryLevel, 2);
    assert.equal(apple?.isBookmarked, true);
    assert.equal(apple?.repeatCount, 7);
    assert.equal(custom?.meaning, '뜻밖의 행운');

    const sentDefaults: SentenceItem[] = [
      makeSentence('s1', 'How are you doing?', '어떻게 지내세요?', 0),
    ];
    const sentModified: SentenceItem[] = [
      { ...sentDefaults[0], masteryLevel: 1, isBookmarked: true },
      { ...makeSentence('s-custom', 'Keep up the good work.', '계속 잘하고 있어요.', 2), isCustom: true },
    ];
    const compactS = serializeCompactSentences(sentModified);
    const hydratedS = hydrateCompactSentences(JSON.stringify(compactS), sentDefaults);
    assert.equal(hydratedS.find((s) => s.id === 's1')?.isBookmarked, true);
    assert.equal(hydratedS.find((s) => s.text.includes('Keep up'))?.masteryLevel, 2);
  });

  it('백업 매니페스트의 체크섬 무결성 검증 및 변조 탐지가 정확하다', async () => {
    const baseProfile: UserProfile = {
      id: 'user-test-1',
      name: '지민',
      avatar: '🎓',
      grade: 'middle',
      dailyWordGoal: 20,
      motto: '꾸준함이 답이다',
      createdAt: '2026-01-01T00:00:00.000Z',
      streakDays: 5,
      isLocked: false,
    };
    const vocabList = [makeVocab('v1', 'focus', '집중', 2)];
    const sentenceList = [makeSentence('s1', 'Stay focused.', '집중하세요.', 1)];

    const manifest = buildVersionedJsonBackup({
      userProfile: baseProfile,
      vocabList,
      sentenceList,
      goals: [],
      history: [{ date: '2026-12-17', completedGoalsCount: 1, totalGoalsCount: 2, vocabStudyCount: 5, isStreakMaintained: true }],
      totalRepeatsCount: 42,
    });
    assert.equal(manifest.checksum, computePayloadChecksum(manifest.payload));

    const validBytes = new TextEncoder().encode(JSON.stringify(manifest));
    const validPreview = await parseAndPreviewBackupBytes(validBytes, 'backup.json', {
      vocabList: [],
      sentenceList: [],
      goals: [],
      history: [],
      totalRepeatsCount: 0,
    });
    assert.equal(validPreview.checksumStatus, 'verified');
    assert.equal(validPreview.diff.addedVocabCount, 1);

    const tampered = {
      ...manifest,
      payload: { ...manifest.payload, totalRepeatsCount: 99999 },
    };
    const tamperedBytes = new TextEncoder().encode(JSON.stringify(tampered));
    const tamperedPreview = await parseAndPreviewBackupBytes(tamperedBytes, 'tampered.json', {
      vocabList: [],
      sentenceList: [],
      goals: [],
      history: [],
      totalRepeatsCount: 0,
    });
    assert.equal(tamperedPreview.checksumStatus, 'mismatch');
  });

  it('스마트 병합(merge) 시 더 높은 숙련도·북마크·반복 횟수를 보존한다', async () => {
    const currentVocab = [
      { ...makeVocab('v1', 'focus', '집중', 2), isBookmarked: false, repeatCount: 10 },
      { ...makeVocab('v2', 'calm', '차분한', 0), isBookmarked: false, repeatCount: 1 },
    ];
    const incomingManifest = buildVersionedJsonBackup({
      userProfile: null,
      vocabList: [
        { ...makeVocab('v1', 'focus', '집중', 0), isBookmarked: true, repeatCount: 2 },
        { ...makeVocab('v2', 'calm', '차분한', 2), isBookmarked: false, repeatCount: 8 },
        makeVocab('v3', 'brave', '용감한', 1),
      ],
      sentenceList: [],
      goals: [],
      history: [],
      totalRepeatsCount: 25,
    });

    const preview = await parseAndPreviewBackupBytes(
      new TextEncoder().encode(JSON.stringify(incomingManifest)),
      'merge.json',
      { vocabList: currentVocab, sentenceList: [], goals: [], history: [], totalRepeatsCount: 10 }
    );
    const merged = applyBackupImport(
      { userProfile: null, vocabList: currentVocab, sentenceList: [], goals: [], history: [], totalRepeatsCount: 10 },
      preview,
      'merge'
    );

    const focus = merged.vocabList.find((v) => v.word === 'focus');
    const calm = merged.vocabList.find((v) => v.word === 'calm');
    const brave = merged.vocabList.find((v) => v.word === 'brave');

    assert.equal(focus?.masteryLevel, 2); // kept higher current mastery
    assert.equal(focus?.isBookmarked, true); // merged bookmark
    assert.equal(focus?.repeatCount, 10); // max repeats
    assert.equal(calm?.masteryLevel, 2); // upgraded from backup
    assert.equal(calm?.repeatCount, 8);
    assert.equal(brave?.meaning, '용감한');
    assert.equal(merged.totalRepeatsCount, 25);
  });
});

describe('TS-08: neuralVoices 남/여 뉴럴 성우 카탈로그 및 OS 음성 랭킹', () => {
  it('여성 5명 + 남성 5명 총 10명 영어 뉴럴 음성 및 한국어 남/여 음성이 모두 허용 목록에 포함된다', () => {
    const females = ENGLISH_NEURAL_VOICES.filter((v) => v.gender === 'female');
    const males = ENGLISH_NEURAL_VOICES.filter((v) => v.gender === 'male');

    assert.equal(ENGLISH_NEURAL_VOICES.length, 10);
    assert.equal(females.length, 5);
    assert.equal(males.length, 5);
    assert.equal(new Set(ENGLISH_NEURAL_VOICES.map((v) => v.voiceURI)).size, 10);
    assert.equal(new Set(ENGLISH_NEURAL_VOICES.map((v) => v.shortName)).size, 10);

    for (const v of ENGLISH_NEURAL_VOICES) {
      assert.ok(ALLOWED_NEURAL_VOICE_SHORT_NAMES.has(v.shortName));
      assert.equal(isNeuralVoiceURI(v.voiceURI), true);
      assert.equal(findNeuralVoiceOption(v.voiceURI)?.shortName, v.shortName);
    }
    assert.ok(ALLOWED_NEURAL_VOICE_SHORT_NAMES.has(KOREAN_NEURAL_VOICES.female));
    assert.ok(ALLOWED_NEURAL_VOICE_SHORT_NAMES.has(KOREAN_NEURAL_VOICES.male));
    assert.equal(isNeuralVoiceURI(DEFAULT_ENGLISH_NEURAL_VOICE_URI), true);
    assert.equal(isNeuralVoiceURI('Microsoft David'), false);
  });

  it('OS 음성 성별 추론 및 Natural/Online 음성 우선 랭킹이 정확하다', () => {
    assert.equal(inferOsVoiceGender('Microsoft Andrew Online (Natural) - English (United States)'), 'male');
    assert.equal(inferOsVoiceGender('Microsoft Ava Online (Natural) - English (United States)'), 'female');
    assert.equal(inferOsVoiceGender('Woman English Voice'), 'female');
    assert.equal(inferOsVoiceGender('Custom Generic Synthesizer'), 'unknown');

    const naturalScore = scoreOsEnglishVoiceNaturalness({
      name: 'Microsoft Ava Online (Natural) - English',
      lang: 'en-US',
      localService: false,
    });
    const roboticScore = scoreOsEnglishVoiceNaturalness({
      name: 'Microsoft David Desktop eSpeak',
      lang: 'en-US',
      localService: true,
    });
    assert.ok(naturalScore > roboticScore);
  });
});

describe('TS-09: cognitiveGameEngine 적응형 덱 · ZPD 디스트랙터 · Faded Scaffolding', () => {
  beforeEach(() => {
    resetMockBrowser();
  });

  it('적응형 어휘/문장 큐 생성이 중복 없이 재학습·복습·신규 항목을 구성한다', () => {
    const words: VocabItem[] = [
      makeVocab('w1', 'vivid', '생생한', 0),
      { ...makeVocab('w2', 'fragile', '깨지기 쉬운', 1), srs: { intervalDays: 0, easeFactor: 2.3, repetitionCount: 1, nextReviewAt: '2026-01-01T00:00:00.000Z', lapseCount: 2 } },
      makeVocab('w3', 'steady', '꾸준한', 2),
      makeVocab('w4', 'calm', '차분한', 1),
    ];
    const stats = createDefaultCognitiveStats();
    stats.remediationWordIds = ['w1'];

    const queue = buildAdaptiveVocabQueue(words, stats, 4);
    assert.equal(queue.length, 4);
    assert.equal(new Set(queue.map((q) => q.id)).size, 4);
    assert.equal(buildAdaptiveVocabQueue([], stats).length, 0);

    const sQueue = buildAdaptiveSentenceQueue(
      [
        makeSentence('s1', 'First.', '첫째', 0),
        makeSentence('s2', 'Second.', '둘째', 1),
        makeSentence('s3', 'Third.', '셋째', 2),
      ],
      3
    );
    assert.equal(sQueue.length, 3);
    assert.equal(buildAdaptiveSentenceQueue([]).length, 0);
  });

  it('ZPD 오답 선택지와 3단계 Faded Scaffolding 힌트를 생성한다', () => {
    const target = makeVocab('t', 'predict', '예측하다', 0);
    target.partOfSpeech = 'v.';
    target.sentence = 'Experts predict sunny weather tomorrow.';
    target.sentenceMeaning = '전문가들은 내일 맑은 날씨를 예측합니다.';

    const pool: VocabItem[] = [
      target,
      { ...makeVocab('d1', 'prepare', '준비하다', 0), partOfSpeech: 'v.' },
      { ...makeVocab('d2', 'protect', '보호하다', 0), partOfSpeech: 'v.' },
      makeVocab('d3', 'apple', '사과', 0),
      makeVocab('d4', 'mountain', '산', 0),
    ];

    const distractors = selectZpdDistractors(target, pool, 4, 3, (i) => i.meaning);
    assert.equal(distractors.length, 3);
    assert.ok(distractors.every((d) => d.id !== target.id));

    const masked = maskTargetWordInSentence(target.sentence, 'predict');
    assert.ok(masked.includes('______'));
    assert.ok(!masked.toLowerCase().includes('predict'));

    const hints = buildFadedScaffoldingHints(target);
    assert.ok(hints.tier1Body.includes('______'));
    assert.ok(hints.tier2Sub?.includes('pre-'));
    assert.ok(hints.tier3Body.includes('예측하다'));
  });

  it('인지 시도 기록 시 자동화(easy)/착각(again) 판정 및 연속 성공 ZPD 승급이 작동한다', () => {
    const failEval = recordCognitiveAttempt({
      itemId: 'w-fail',
      isCorrect: false,
      latencyMs: 1800,
      confidence: 'sure',
    });
    assert.equal(failEval.quadrant, 'illusion');
    assert.equal(failEval.srsRating, 'again');
    assert.ok(failEval.updatedStats.remediationWordIds.includes('w-fail'));

    let lastEval = failEval;
    for (let i = 0; i < 6; i++) {
      lastEval = recordCognitiveAttempt({
        itemId: `w-ok-${i}`,
        isCorrect: true,
        latencyMs: 1100,
        hintTierUsed: 0,
        confidence: 'sure',
      });
    }
    assert.equal(lastEval.fluencyTag, 'automatic');
    assert.equal(lastEval.srsRating, 'easy');
    assert.equal(lastEval.zpdAfter, 3);
    assert.equal(lastEval.zpdChanged, 'up');
  });
});

describe('TS-10: petCompanionService 펫 진화 · 콤보 보상 · 스트릭 보호막', () => {
  beforeEach(() => {
    resetMockBrowser();
  });

  it('EXP 충족 시 Stage 2 진화가 가능해지고 evolvePet()으로 코인·간식을 획득한다', () => {
    const state = createDefaultPetState('2026-12-17');
    state.exp = 35;
    savePetState(state);

    const status = getEvolutionStatus(loadPetState());
    assert.equal(status.isReadyToEvolve, true);
    assert.equal(status.nextStage?.stage, 2);

    const evolved = evolvePet();
    assert.equal(evolved.evolved, true);
    assert.equal(evolved.newStage, 2);
    assert.equal(evolved.bonusCoins, 80);
    assert.equal(evolved.state.totalEvolutions, 1);
  });

  it('발음 콤보 보상 및 스트릭 보호막 자동 차감이 정확히 동작한다', () => {
    savePetState(createDefaultPetState('2026-12-15'));

    const comboReward = rewardPronunciationComboBonus({ combo: 3, score: 96 });
    assert.equal(comboReward.awarded, true);
    assert.ok(comboReward.expDelta > 0 && comboReward.coinsDelta > 0);

    // Reset baseline active date after combo test so we simulate 2-day gap deterministically
    const afterCombo = loadPetState();
    savePetState({ ...afterCombo, lastActiveStudyDate: '2026-12-15', streakShields: 1 });

    // 2 calendar days gap with 1 shield and streakDays=5 -> shield consumed
    assert.equal(calculateCalendarDaysDiff('2026-12-15', '2026-12-17'), 2);
    const shieldRes = evaluateStreakWithPetShield(
      {
        id: 'user-test-2',
        name: '지민',
        avatar: '🎓',
        grade: 'middle',
        dailyWordGoal: 20,
        motto: '',
        createdAt: '2026-12-01T00:00:00.000Z',
        streakDays: 5,
        isLocked: false,
      },
      '2026-12-17'
    );
    assert.equal(shieldRes.outcome, 'shield_used');
    assert.equal(shieldRes.nextStreakDays, 5);
    assert.equal(shieldRes.remainingShields, 0);

    // Another 2-day gap with 0 shields -> streak reset
    const resetRes = evaluateStreakWithPetShield(
      {
        id: 'user-test-2',
        name: '지민',
        avatar: '🎓',
        grade: 'middle',
        dailyWordGoal: 20,
        motto: '',
        createdAt: '2026-12-01T00:00:00.000Z',
        streakDays: 5,
        isLocked: false,
      },
      '2026-12-19'
    );
    assert.equal(resetRes.outcome, 'streak_reset');
    assert.equal(resetRes.nextStreakDays, 1);
  });
});

describe('TS-11: meaningUtils · dateUtils · audioWaveformUtils 유틸리티 정확성', () => {
  it('교육부 태그 제거 및 Q&A 쌍 추출이 깔끔하게 동작한다', () => {
    const cleanedVocabMeaning = formatEduVocabMeaning('achieve (교육부 필수 어휘)', false);
    assert.ok(!cleanedVocabMeaning.includes('교육부'));

    const cleanedSentenceMeaning = formatEduSentenceMeaning('열심히 노력하다 (교육부 파생 어휘)', false);
    assert.ok(!cleanedSentenceMeaning.includes('교육부'));

    const item = makeVocab('m1', 'apple', '사과', 0);
    const ko = getCleanKoreanMeaning(item);
    assert.ok(ko.includes('사과'));

    const qaKoEn = getQAPair(item, 'ko_to_en');
    assert.equal(qaKoEn.targetAnswer, 'apple');
    const qaEnKo = getQAPair(item, 'en_to_ko');
    assert.equal(qaEnKo.promptText, 'apple');
    assert.ok(qaEnKo.targetAnswer.includes('사과'));
  });

  it('로컬 달력 날짜 키 및 범위 계산이 정확하다', () => {
    const date = new Date(2026, 11, 17, 0, 30, 0); // Dec 17 2026 00:30 local
    assert.equal(getLocalDateString(date), '2026-12-17');
    const parsed = parseLocalDate('2026-12-17');
    assert.equal(getLocalDateString(parsed), '2026-12-17');

    const range = getLocalDateRange(new Date(2026, 11, 30), 3);
    assert.deepEqual(range, ['2026-12-30', '2026-12-31', '2027-01-01']);
  });

  it('음절 분해, 기준 파형, 50바 다운샘플링 및 WAV 헤더 생성이 정상 동작한다', () => {
    const syl = splitEnglishWordIntoSyllables('pronunciation');
    assert.ok(syl.length >= 3);

    const refWave = generateReferenceWaveform('hello world');
    assert.equal(refWave.samples.length, 50);
    assert.ok(refWave.samples.every((b) => b >= 0.12 && b <= 1.0));
    assert.ok(refWave.estimatedDurationSec >= 0.8);

    const pcm = new Float32Array(1000).map((_, i) => Math.sin(i * 0.2) * 0.6);
    const bars = downsampleAudio(pcm, 50);
    assert.equal(bars.length, 50);
    assert.ok(bars.every((v) => v >= 0.12 && v <= 1.0));

    const wav = createWavBlob(pcm, 16000);
    assert.equal(wav.type, 'audio/wav');
    assert.equal(wav.size, 44 + pcm.length * 2);
  });
});

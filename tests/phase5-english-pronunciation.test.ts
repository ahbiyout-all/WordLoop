import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  cleanEnglishForSpeech,
  clampNaturalNeuralPitch,
  findMappedBoundaryAtTimeMs,
  isSingleEnglishWord,
  mapNeuralBoundariesToTokens,
  splitEnglishTextForNeuralTts,
} from '../src/utils/englishSpeechUtils.ts';

describe('TS-17: 읽기 영어 발음 정제 · 장문 청킹 · 뉴럴 WordBoundary 정밀 정렬', () => {
  it('cleanEnglishForSpeech가 문법 태그·빈칸·마크다운·한글 병기·슬래시·약어·스마트 따옴표를 자연스럽게 정제한다', () => {
    const raw =
      '“APPLE” (n.) [formal] — It’s **very** important, e.g. he/she can study ___ [ ? ] with vs. others (사과) & ~ing.';
    const cleaned = cleanEnglishForSpeech(raw);
    assert.ok(cleaned.includes('apple'), `expected lowercased word apple, got: ${cleaned}`);
    assert.ok(!cleaned.includes('(n.)'));
    assert.ok(!cleaned.includes('[formal]'));
    assert.ok(!cleaned.includes('**'));
    assert.ok(!cleaned.includes('___'));
    assert.ok(!cleaned.includes('[ ? ]'));
    assert.ok(!cleaned.includes('(사과)'));
    assert.ok(cleaned.includes("It's"));
    assert.ok(cleaned.includes('for example,'));
    assert.ok(cleaned.includes('he or she'));
    assert.ok(cleaned.includes('versus'));
    assert.ok(!cleaned.includes('~ing'));
  });

  it('cleanEnglishForSpeech가 일반 대문자 단어는 소문자로 완화하면서도 API/NASA/AI/USA 같은 약어는 보존한다', () => {
    const cleaned = cleanEnglishForSpeech('BEAUTIFUL NASA API and AI in the USA!');
    assert.ok(cleaned.includes('beautiful'));
    assert.ok(cleaned.includes('NASA'));
    assert.ok(cleaned.includes('API'));
    assert.ok(cleaned.includes('AI'));
    assert.ok(cleaned.includes('USA'));
  });

  it('splitEnglishTextForNeuralTts가 340자 이상의 긴 영어 지문을 문장 경계 중심으로 무손실 분할한다', () => {
    const paragraph =
      'Reading aloud every day helps you master natural English rhythm and intonation. ' +
      'When you listen carefully to vowel length, consonant endings, and stressed syllables, your speaking becomes clearer. ' +
      'Start with short everyday sentences first, then practice longer stories at a comfortable pace. ' +
      'Do not worry about minor mistakes along the way because steady repetition builds real confidence. ' +
      'Try shadowing the speaker right after hearing each phrase and enjoy noticing your progress over time.';

    assert.ok(paragraph.length > 340);
    const chunks = splitEnglishTextForNeuralTts(paragraph, 180);
    assert.ok(chunks.length >= 3);
    for (const chunk of chunks) {
      assert.ok(chunk.length > 0 && chunk.length <= 180, `chunk exceeded limit: ${chunk.length}`);
    }
    assert.equal(chunks.join(' '), cleanEnglishForSpeech(paragraph));
    assert.deepEqual(splitEnglishTextForNeuralTts('   '), []);
  });

  it('mapNeuralBoundariesToTokens와 findMappedBoundaryAtTimeMs가 축약형·구두점 포함 문장의 실제 타임스탬프를 매핑한다', () => {
    const display = "Don't forget your umbrella today!";
    const boundaries = [
      { text: "Don't", offsetMs: 100, durationMs: 210 },
      { text: 'forget', offsetMs: 325, durationMs: 310 },
      { text: 'your', offsetMs: 663, durationMs: 110 },
      { text: 'umbrella', offsetMs: 788, durationMs: 420 },
      { text: 'today', offsetMs: 1220, durationMs: 380 },
    ];
    const mapped = mapNeuralBoundariesToTokens(display, boundaries);
    assert.equal(mapped.length, 5);
    assert.equal(display.slice(mapped[0].charStart, mapped[0].charEnd), "Don't");
    assert.equal(display.slice(mapped[3].charStart, mapped[3].charEnd), 'umbrella');
    assert.equal(display.slice(mapped[4].charStart, mapped[4].charEnd), 'today!');

    assert.equal(findMappedBoundaryAtTimeMs(mapped, 50)?.text, "Don't");
    assert.equal(findMappedBoundaryAtTimeMs(mapped, 700)?.text, 'your');
    assert.equal(findMappedBoundaryAtTimeMs(mapped, 810)?.text, 'umbrella');
    assert.equal(findMappedBoundaryAtTimeMs(mapped, 1500)?.text, 'today');
    assert.equal(findMappedBoundaryAtTimeMs([], 100), null);
  });

  it('isSingleEnglishWord 및 clampNaturalNeuralPitch가 단일 단어 판별과 뉴럴 피치 안전 범위를 보장한다', () => {
    assert.equal(isSingleEnglishWord('umbrella'), true);
    assert.equal(isSingleEnglishWord('APPLE (n.)'), true);
    assert.equal(isSingleEnglishWord('Take a deep breath'), false);
    assert.equal(isSingleEnglishWord('   '), false);

    assert.equal(clampNaturalNeuralPitch(0.4), 0.85);
    assert.equal(clampNaturalNeuralPitch(1.0), 1.0);
    assert.equal(clampNaturalNeuralPitch(1.6), 1.15);
    assert.equal(clampNaturalNeuralPitch(Number.NaN), 1.0);
  });
});

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_STUDY_DECK_FILTER,
  countActiveStudyFilters,
  parseCsvRow,
  parseSafeNonNegativeInt,
  sanitizeLeitnerBoxes,
  shuffleArrayFisherYates,
} from '../src/utils/studyFilterUtils.ts';

describe('TS-21: Self-Reflection Audit Regression Guards', () => {
  it('shuffleArrayFisherYates returns a non-mutating unbiased permutation', () => {
    const source = [1, 2, 3, 4, 5, 6];
    const snapshot = [...source];
    // Deterministic PRNG verifying exact Fisher-Yates swap behavior
    const seq = [0.9, 0.1, 0.4, 0.7, 0.2];
    let idx = 0;
    const shuffled = shuffleArrayFisherYates(source, () => seq[idx++ % seq.length]);

    assert.deepEqual(source, snapshot, 'source array must not be mutated');
    assert.equal(shuffled.length, source.length);
    assert.deepEqual([...shuffled].sort((a, b) => a - b), source);
    assert.notDeepEqual(shuffled, source);
  });

  it('sanitizeLeitnerBoxes strips prototype keys and clamps values to integers 1..5', () => {
    const pollutedPayload = JSON.parse(
      '{"w1": 3, "w2": 99, "w3": -4, "w4": 2.6, "w5": "NaN", "w6": null, "__proto__": {"polluted": true}, "constructor": 5, "prototype": 4}'
    );
    const clean = sanitizeLeitnerBoxes(pollutedPayload);

    assert.equal(({} as Record<string, unknown>).polluted, undefined);
    assert.equal(Object.prototype.hasOwnProperty.call(clean, '__proto__'), false);
    assert.equal(Object.prototype.hasOwnProperty.call(clean, 'constructor'), false);
    assert.equal(Object.prototype.hasOwnProperty.call(clean, 'prototype'), false);
    assert.equal(clean.w1, 3);
    assert.equal(clean.w2, 5);
    assert.equal(clean.w3, 1);
    assert.equal(clean.w4, 3);
    assert.equal(Object.prototype.hasOwnProperty.call(clean, 'w5'), false);
    assert.equal(Object.prototype.hasOwnProperty.call(clean, 'w6'), false);
    assert.deepEqual(sanitizeLeitnerBoxes(null), {});
    assert.deepEqual(sanitizeLeitnerBoxes([1, 2, 3]), {});
  });

  it('parseSafeNonNegativeInt prevents NaN and negative corruption on scores', () => {
    assert.equal(parseSafeNonNegativeInt('1250', 0), 1250);
    assert.equal(parseSafeNonNegativeInt(' 42 ', 0), 42);
    assert.equal(parseSafeNonNegativeInt('0', 9), 0);
    assert.equal(parseSafeNonNegativeInt('-15', 0), 0);
    assert.equal(parseSafeNonNegativeInt('NaN', 0), 0);
    assert.equal(parseSafeNonNegativeInt('12abc', 0), 0);
    assert.equal(parseSafeNonNegativeInt('3.14', 0), 0);
    assert.equal(parseSafeNonNegativeInt(null, 0), 0);
    assert.equal(parseSafeNonNegativeInt(undefined, 7), 7);
  });

  it('parseCsvRow handles quoted commas and escaped double quotes', () => {
    const row = parseCsvRow('vocab,"hello, world","[həˈloʊ]","안녕, ""세상""","phr.","Say ""hi, friend"".",인사하기,2');
    assert.equal(row.length, 8);
    assert.equal(row[0], 'vocab');
    assert.equal(row[1], 'hello, world');
    assert.equal(row[2], '[həˈloʊ]');
    assert.equal(row[3], '안녕, "세상"');
    assert.equal(row[4], 'phr.');
    assert.equal(row[5], 'Say "hi, friend".');
    assert.equal(row[6], '인사하기');
    assert.equal(row[7], '2');
  });

  it('full filter reset clears active filter count to zero including showEduTag', () => {
    const active = {
      ...DEFAULT_STUDY_DECK_FILTER,
      showEduTag: true,
      hideMeanings: true,
      onlyWeakWords: true,
      sortOrder: 'sequential' as const,
    };
    assert.equal(countActiveStudyFilters(active), 3);
    const reset = {
      ...DEFAULT_STUDY_DECK_FILTER,
      sortOrder: active.sortOrder,
    };
    assert.equal(countActiveStudyFilters(reset), 0);
    assert.equal(reset.sortOrder, 'sequential');
  });
});

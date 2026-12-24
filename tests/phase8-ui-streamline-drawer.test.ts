import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  countActiveStudyFilters,
  DEFAULT_STUDY_DECK_FILTER,
  filterVocabByStudyConfig,
  formatStudyFilterSummary,
  hasActiveNarrowingFilters,
  loadStudyDeckFilterState,
  normalizeAlphabetFilter,
  normalizeStudyDeckFilterState,
  QUIZ_CATALOG_GROUPS,
  saveStudyDeckFilterState,
  STUDY_FILTER_STORAGE_KEY,
  type StudyDeckFilterState,
} from '../src/utils/studyFilterUtils';
import type { VocabItem } from '../src/types';

const SAMPLE_VOCAB: VocabItem[] = [
  {
    id: 'w-apple',
    word: 'apple',
    ipa: '/ˈæpəl/',
    meaning: '사과',
    partOfSpeech: 'n.',
    sentence: 'An apple keeps the doctor away.',
    sentenceMeaning: '사과 한 알은 의사를 멀리한다.',
    categoryId: 'elementary',
    masteryLevel: 2,
    isLearned: true,
    isBookmarked: true,
  },
  {
    id: 'w-anchor',
    word: 'Anchor',
    ipa: '/ˈæŋkər/',
    meaning: '닻, 버팀목',
    partOfSpeech: 'n.',
    sentence: 'Hope was her anchor during the storm.',
    sentenceMeaning: '폭풍 속에서 희망이 그녀의 버팀목이었다.',
    categoryId: 'high',
    masteryLevel: 1,
    isBookmarked: true,
    srs: {
      repetitionCount: 1,
      intervalDays: 1,
      easeFactor: 2.0,
      lapseCount: 2,
      nextReviewAt: '2025-01-01T00:00:00.000Z',
    },
  },
  {
    id: 'w-brisk',
    word: 'brisk',
    ipa: '/brɪsk/',
    meaning: '상쾌한, 활발한',
    partOfSpeech: 'adj.',
    sentence: 'We took a brisk morning walk.',
    sentenceMeaning: '우리는 상쾌한 아침 산책을 했다.',
    categoryId: 'middle',
    masteryLevel: 0,
    isBookmarked: false,
    srs: {
      repetitionCount: 0,
      intervalDays: 0,
      easeFactor: 2.5,
      lapseCount: 0,
      lastRating: 'again',
      nextReviewAt: '2025-01-01T00:00:00.000Z',
    },
  },
  {
    id: 'w-calm',
    word: 'calm',
    ipa: '/kɑːm/',
    meaning: '차분한',
    partOfSpeech: 'adj.',
    sentence: 'Stay calm and breathe slowly.',
    sentenceMeaning: '차분함을 유지하고 천천히 숨을 쉬세요.',
    categoryId: 'elementary',
    masteryLevel: 0,
    isBookmarked: true,
  },
];

describe('TS-20: Streamlined Study Options Filter State, Summary & Quiz Catalog Grouping', () => {
  it('normalizes alphabet and study deck filter payloads safely', () => {
    assert.equal(normalizeAlphabetFilter(undefined), 'ALL');
    assert.equal(normalizeAlphabetFilter(' a '), 'A');
    assert.equal(normalizeAlphabetFilter('ab'), 'ALL');
    assert.equal(normalizeAlphabetFilter('9'), 'ALL');

    const normalized = normalizeStudyDeckFilterState({
      masteryFilter: 99 as unknown as StudyDeckFilterState['masteryFilter'],
      onlyWeakWords: true,
      onlyBookmarks: false,
      selectedAlphabet: 'b',
      sortOrder: 'sequential',
      hideMeanings: true,
      showEduTag: false,
    });
    assert.deepEqual(normalized, {
      masteryFilter: 'all',
      onlyWeakWords: true,
      onlyBookmarks: false,
      selectedAlphabet: 'B',
      sortOrder: 'sequential',
      hideMeanings: true,
      showEduTag: false,
    });
  });

  it('counts active filters and distinguishes narrowing deck filters accurately', () => {
    assert.equal(countActiveStudyFilters(DEFAULT_STUDY_DECK_FILTER), 0);
    assert.equal(hasActiveNarrowingFilters(DEFAULT_STUDY_DECK_FILTER), false);

    const displayOnly: StudyDeckFilterState = {
      ...DEFAULT_STUDY_DECK_FILTER,
      hideMeanings: true,
      showEduTag: true,
    };
    assert.equal(countActiveStudyFilters(displayOnly), 2);
    assert.equal(hasActiveNarrowingFilters(displayOnly), false);

    const fullFiltered: StudyDeckFilterState = {
      masteryFilter: 1,
      onlyWeakWords: true,
      onlyBookmarks: true,
      selectedAlphabet: 'A',
      sortOrder: 'sequential',
      hideMeanings: true,
      showEduTag: true,
    };
    assert.equal(countActiveStudyFilters(fullFiltered), 6);
    assert.equal(hasActiveNarrowingFilters(fullFiltered), true);
  });

  it('intersects bookmarks, weak words, mastery levels, and A-Z filters accurately', () => {
    const aBookmarks = filterVocabByStudyConfig(SAMPLE_VOCAB, {
      ...DEFAULT_STUDY_DECK_FILTER,
      onlyBookmarks: true,
      selectedAlphabet: 'a',
    });
    assert.deepEqual(
      aBookmarks.map((w) => w.id),
      ['w-apple', 'w-anchor']
    );

    const weakA = filterVocabByStudyConfig(SAMPLE_VOCAB, {
      ...DEFAULT_STUDY_DECK_FILTER,
      onlyWeakWords: true,
      onlyBookmarks: true,
      selectedAlphabet: 'A',
      masteryFilter: 1,
    });
    assert.deepEqual(
      weakA.map((w) => w.id),
      ['w-anchor']
    );

    const customWeak = filterVocabByStudyConfig(
      SAMPLE_VOCAB,
      { ...DEFAULT_STUDY_DECK_FILTER, onlyWeakWords: true },
      (item) => item.id === 'w-calm'
    );
    assert.deepEqual(
      customWeak.map((w) => w.id),
      ['w-calm']
    );
  });

  it('formats concise dot-separated filter summaries and persists legacy edu tag sync', () => {
    const summary = formatStudyFilterSummary(
      {
        masteryFilter: 0,
        onlyWeakWords: true,
        onlyBookmarks: true,
        selectedAlphabet: 'b',
        sortOrder: 'sequential',
        hideMeanings: true,
        showEduTag: false,
      },
      12,
      '단어'
    );
    assert.equal(
      summary,
      '12개 단어 · 미암기 0단계 · 취약 단어 · 북마크 · B 시작 · 뜻 가림 · 순차 정렬'
    );

    const store = new Map<string, string>();
    const prevWindow = (globalThis as { window?: unknown }).window;
    (globalThis as { window?: unknown }).window = {
      localStorage: {
        getItem: (k: string) => store.get(k) ?? null,
        setItem: (k: string, v: string) => {
          store.set(k, v);
        },
      },
      dispatchEvent: () => true,
    };

    try {
      store.set('wordloop_show_edu_tag', 'true');
      const initial = loadStudyDeckFilterState();
      assert.equal(initial.showEduTag, true);

      const saved = saveStudyDeckFilterState({
        ...DEFAULT_STUDY_DECK_FILTER,
        masteryFilter: 2,
        selectedAlphabet: 'c',
        showEduTag: true,
        sortOrder: 'sequential',
      });
      assert.equal(saved.masteryFilter, 2);
      assert.equal(saved.selectedAlphabet, 'C');
      assert.equal(store.get('wordloop_show_edu_tag'), 'true');
      assert.ok(store.get(STUDY_FILTER_STORAGE_KEY)?.includes('"C"'));

      const reloaded = loadStudyDeckFilterState();
      assert.deepEqual(reloaded, saved);
    } finally {
      if (prevWindow === undefined) {
        delete (globalThis as { window?: unknown }).window;
      } else {
        (globalThis as { window?: unknown }).window = prevWindow;
      }
    }
  });

  it('groups all 9 quiz modes into two non-overlapping catalog sections', () => {
    assert.equal(QUIZ_CATALOG_GROUPS.length, 2);
    const allIds = QUIZ_CATALOG_GROUPS.flatMap((g) => g.modeIds);
    assert.equal(allIds.length, 9);
    assert.equal(new Set(allIds).size, 9);
    assert.ok(allIds.includes('flashcard'));
    assert.ok(allIds.includes('speech_recall'));
    assert.ok(allIds.includes('wrong_notes'));
  });
});

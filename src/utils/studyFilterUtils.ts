import { VocabItem } from '../types';

export type StudySortOrder = 'random' | 'sequential';
export type StudyMasteryFilter = 'all' | 0 | 1 | 2;

export interface StudyDeckFilterState {
  masteryFilter: StudyMasteryFilter;
  onlyWeakWords: boolean;
  onlyBookmarks: boolean;
  selectedAlphabet: string;
  sortOrder: StudySortOrder;
  hideMeanings: boolean;
  showEduTag: boolean;
}

export const STUDY_FILTER_STORAGE_KEY = 'wordloop_study_filter_v1';
export const STUDY_FILTER_UPDATED_EVENT = 'wordloop_study_filter_updated';

export const DEFAULT_STUDY_DECK_FILTER: StudyDeckFilterState = {
  masteryFilter: 'all',
  onlyWeakWords: false,
  onlyBookmarks: false,
  selectedAlphabet: 'ALL',
  sortOrder: 'random',
  hideMeanings: false,
  showEduTag: false,
};

export function normalizeAlphabetFilter(value?: string): string {
  const clean = (value || 'ALL').trim().toUpperCase();
  if (clean === 'ALL' || clean === '') return 'ALL';
  if (/^[A-Z]$/.test(clean)) return clean;
  return 'ALL';
}

export function normalizeStudyDeckFilterState(
  raw?: Partial<StudyDeckFilterState> | null
): StudyDeckFilterState {
  const mastery = raw?.masteryFilter;
  const normalizedMastery: StudyMasteryFilter =
    mastery === 0 || mastery === 1 || mastery === 2 ? mastery : 'all';

  return {
    masteryFilter: normalizedMastery,
    onlyWeakWords: Boolean(raw?.onlyWeakWords),
    onlyBookmarks: Boolean(raw?.onlyBookmarks),
    selectedAlphabet: normalizeAlphabetFilter(raw?.selectedAlphabet),
    sortOrder: raw?.sortOrder === 'sequential' ? 'sequential' : 'random',
    hideMeanings: Boolean(raw?.hideMeanings),
    showEduTag: Boolean(raw?.showEduTag),
  };
}

export function loadStudyDeckFilterState(): StudyDeckFilterState {
  if (typeof window === 'undefined') {
    return { ...DEFAULT_STUDY_DECK_FILTER };
  }
  try {
    const eduTagLegacy = window.localStorage.getItem('wordloop_show_edu_tag') === 'true';
    const raw = window.localStorage.getItem(STUDY_FILTER_STORAGE_KEY);
    if (!raw) {
      return {
        ...DEFAULT_STUDY_DECK_FILTER,
        showEduTag: eduTagLegacy,
      };
    }
    const parsed = JSON.parse(raw) as Partial<StudyDeckFilterState>;
    const normalized = normalizeStudyDeckFilterState({
      ...parsed,
      showEduTag:
        typeof parsed.showEduTag === 'boolean' ? parsed.showEduTag : eduTagLegacy,
    });
    return normalized;
  } catch {
    return { ...DEFAULT_STUDY_DECK_FILTER };
  }
}

export function saveStudyDeckFilterState(
  state: StudyDeckFilterState
): StudyDeckFilterState {
  const normalized = normalizeStudyDeckFilterState(state);
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(STUDY_FILTER_STORAGE_KEY, JSON.stringify(normalized));
      window.localStorage.setItem('wordloop_show_edu_tag', String(normalized.showEduTag));
      window.dispatchEvent(
        new CustomEvent<StudyDeckFilterState>(STUDY_FILTER_UPDATED_EVENT, {
          detail: normalized,
        })
      );
    } catch {
      // Ignore storage quota errors
    }
  }
  return normalized;
}

export function countActiveStudyFilters(state: StudyDeckFilterState): number {
  let count = 0;
  if (state.masteryFilter !== 'all') count += 1;
  if (state.onlyWeakWords) count += 1;
  if (state.onlyBookmarks) count += 1;
  if (normalizeAlphabetFilter(state.selectedAlphabet) !== 'ALL') count += 1;
  if (state.hideMeanings) count += 1;
  if (state.showEduTag) count += 1;
  return count;
}

export function hasActiveNarrowingFilters(state: StudyDeckFilterState): boolean {
  return (
    state.masteryFilter !== 'all' ||
    state.onlyWeakWords ||
    state.onlyBookmarks ||
    normalizeAlphabetFilter(state.selectedAlphabet) !== 'ALL'
  );
}

export function defaultIsWeakVocabItem(item: VocabItem): boolean {
  const lvl = item.masteryLevel ?? (item.isLearned ? 2 : 0);
  const lapseCount = item.srs?.lapseCount ?? 0;
  const lastRating = item.srs?.lastRating;
  return (
    lapseCount > 0 ||
    lastRating === 'again' ||
    lastRating === 'hard' ||
    lvl === 1
  );
}

export function filterVocabByStudyConfig(
  vocabList: VocabItem[],
  state: StudyDeckFilterState,
  isWeakFn: (item: VocabItem) => boolean = defaultIsWeakVocabItem
): VocabItem[] {
  const alpha = normalizeAlphabetFilter(state.selectedAlphabet);
  return vocabList.filter((item) => {
    if (state.onlyBookmarks && !item.isBookmarked) return false;
    if (state.onlyWeakWords && !isWeakFn(item)) return false;
    if (state.masteryFilter !== 'all') {
      const lvl = item.masteryLevel ?? (item.isLearned ? 2 : 0);
      if (lvl !== state.masteryFilter) return false;
    }
    if (alpha !== 'ALL') {
      const firstChar = (item.word || '').trim().charAt(0).toUpperCase();
      if (firstChar !== alpha) return false;
    }
    return true;
  });
}

export function formatStudyFilterSummary(
  state: StudyDeckFilterState,
  matchedCount: number,
  unitLabel: string = '단어'
): string {
  const parts: string[] = [`${matchedCount.toLocaleString()}개 ${unitLabel}`];

  if (state.masteryFilter === 0) parts.push('미암기 0단계');
  else if (state.masteryFilter === 1) parts.push('학습중 1단계');
  else if (state.masteryFilter === 2) parts.push('완벽암기 2단계');

  if (state.onlyWeakWords) parts.push('취약 단어');
  if (state.onlyBookmarks) parts.push('북마크');

  const alpha = normalizeAlphabetFilter(state.selectedAlphabet);
  if (alpha !== 'ALL') parts.push(`${alpha} 시작`);

  if (state.hideMeanings) parts.push('뜻 가림');
  parts.push(state.sortOrder === 'sequential' ? '순차 정렬' : '랜덤 정렬');

  return parts.join(' · ');
}

export interface QuizCatalogGroup {
  id: 'core_practice' | 'spaced_recall';
  title: string;
  subtitle: string;
  modeIds: readonly string[];
}

export const QUIZ_CATALOG_GROUPS: readonly QuizCatalogGroup[] = [
  {
    id: 'core_practice',
    title: '핵심 실전 훈련',
    subtitle: '플래시카드, 객관식, 빈칸 추론, 타임어택까지 바로 집중합니다.',
    modeIds: ['flashcard', 'quiz', 'review_quiz', 'cloze', 'speed'],
  },
  {
    id: 'spaced_recall',
    title: '음성 회상 · 망각 관리',
    subtitle: '발음 인출 훈련과 망각곡선·오답노트로 약점을 보완합니다.',
    modeIds: ['speech_recall', 'leitner', 'forgetting_curve', 'wrong_notes'],
  },
];

/**
 * Unbiased Fisher-Yates shuffle returning a new array without mutating the source.
 */
export function shuffleArrayFisherYates<T>(
  items: readonly T[],
  rng: () => number = Math.random
): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}

/**
 * Parses and sanitizes persisted Leitner box mappings.
 * Guards against prototype-pollution keys and clamps box numbers to integers 1..5.
 */
export function sanitizeLeitnerBoxes(raw: unknown): Record<string, number> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return {};
  }
  const clean: Record<string, number> = {};
  for (const [key, val] of Object.entries(raw as Record<string, unknown>)) {
    if (!key || key === '__proto__' || key === 'constructor' || key === 'prototype') {
      continue;
    }
    if (
      val === null ||
      val === undefined ||
      typeof val === 'boolean' ||
      (typeof val === 'string' && val.trim() === '')
    ) {
      continue;
    }
    const num = typeof val === 'number' ? val : Number(val);
    if (!Number.isFinite(num)) continue;
    clean[key] = Math.min(5, Math.max(1, Math.round(num)));
  }
  return clean;
}

/**
 * Parses a non-negative integer safely from persisted string storage (avoids NaN/negative drift).
 */
export function parseSafeNonNegativeInt(
  raw: string | null | undefined,
  fallback: number = 0
): number {
  if (typeof raw !== 'string') return fallback;
  const trimmed = raw.trim();
  if (!/^-?\d+$/.test(trimmed)) return fallback;
  const parsed = Number.parseInt(trimmed, 10);
  if (!Number.isFinite(parsed) || parsed < 0) return fallback;
  return parsed;
}

/**
 * Parses a single RFC-4180 CSV row supporting quoted fields containing commas and escaped quotes ("").
 */
export function parseCsvRow(line: string): string[] {
  const cells: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (inQuotes) {
      if (ch === '"') {
        if (line[i + 1] === '"') {
          current += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        current += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      cells.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  cells.push(current.trim());
  return cells;
}


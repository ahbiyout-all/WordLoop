import React, { useState, useRef, useMemo, useEffect, useLayoutEffect, useCallback } from 'react';
import { useWindowVirtualizer } from '@tanstack/react-virtual';
import {
  Search,
  Plus,
  RotateCcw,
  X,
  Sparkles,
  SlidersHorizontal,
  BookOpen,
  GraduationCap,
  Shuffle,
  Volume2,
  Mic,
  Lightbulb,
  AlertCircle,
  ArrowUp,
} from 'lucide-react';
import { VocabItem, SentenceItem, UserProfile } from '../types';
import { DEFAULT_CATEGORIES } from '../data/defaultVocab';
import { VocabCard } from './VocabCard';
import { SentenceCard } from './SentenceCard';
import { BatonTrackedText } from './BatonTrackedText';
import { CurriculumExplorerModal } from './CurriculumExplorerModal';
import { NotebookFlashcardModal } from './NotebookFlashcardModal';
import { StudyOptionsDrawerModal } from './StudyOptionsDrawerModal';
import { playSfx } from '../services/sfxEngine';
import { speechService } from '../services/speechService';
import { formatEduSentenceMeaning } from '../utils/meaningUtils';
import { matchesVocabSearchQuery } from '../utils/vocabSearchUtils';
import { groupIntoVirtualRows } from '../utils/virtualGridUtils';
import { isWeakVocabItem, getWeakWordStats } from '../services/srsEngineService';
import { RandomScope } from '../services/randomLaunchService';
import {
  DEFAULT_STUDY_DECK_FILTER,
  STUDY_FILTER_UPDATED_EVENT,
  StudyDeckFilterState,
  countActiveStudyFilters,
  formatStudyFilterSummary,
  hasActiveNarrowingFilters,
  loadStudyDeckFilterState,
  saveStudyDeckFilterState,
} from '../utils/studyFilterUtils';

interface VocabListProps {
  vocabList: VocabItem[];
  sentenceList: SentenceItem[];
  activeLoopItemId: string | null;
  isPlaying: boolean;
  repeatCount: number;
  userProfile?: UserProfile | null;
  onToggleBookmarkVocab: (id: string) => void;
  onToggleBookmarkSentence: (id: string) => void;
  onChangeMasteryVocab?: (id: string, level: 0 | 1 | 2) => void;
  onChangeMasterySentence?: (id: string, level: 0 | 1 | 2) => void;
  onExportData?: (format: 'json' | 'csv') => void;
  onImportData?: (file: File) => void;
  onAddCustomVocab: (item: Omit<VocabItem, 'id'>) => void;
  onAddBatchVocab?: (items: VocabItem[]) => void;
  onAddCustomSentence: (item: Omit<SentenceItem, 'id'>) => void;
  onOpenPronunciationModal: (text: string) => void;
  onOpenAIExplain?: (text: string) => void;
  onStartWeakWordDeck?: () => void;
  initialSubTab?: 'words' | 'sentences';
  initialOpenCurriculum?: boolean;
  initialOpenNotebookToken?: number;
  onOpenJsonBackup?: () => void;
  onTriggerRandomLaunch?: (scope?: RandomScope) => void;
  onSwitchToLauncherMode?: () => void;
}

const createRandomSeed = (): number => Math.floor(Math.random() * 0x7ffffffe) + 1;

function hashIdWithSeed(id: string, seed: number): number {
  let h = (seed ^ 0x811c9dc5) >>> 0;
  for (let i = 0; i < id.length; i++) {
    h ^= id.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  h ^= h >>> 16;
  h = Math.imul(h, 0x85ebca6b);
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35);
  h ^= h >>> 16;
  return h >>> 0;
}

// 앱 처음 시작 시 단어장은 '랜덤 방식'을 기본 선택으로 유지하되, 현재 앱 실행 세션 내 탭 이동 시 선택은 유지
let sessionWordSortMode: 'sequential' | 'random' = 'random';
let sessionWordRandomSeed: number = createRandomSeed();
let sessionSentenceSortMode: 'sequential' | 'random' = 'random';
let sessionSentenceRandomSeed: number = createRandomSeed();

export const VocabList: React.FC<VocabListProps> = React.memo(({
  vocabList,
  sentenceList,
  activeLoopItemId,
  isPlaying,
  repeatCount,
  onToggleBookmarkVocab,
  onToggleBookmarkSentence,
  onChangeMasteryVocab,
  onChangeMasterySentence,
  onExportData,
  onImportData,
  onAddCustomVocab,
  onAddBatchVocab,
  onAddCustomSentence,
  onOpenPronunciationModal,
  onOpenAIExplain,
  onStartWeakWordDeck,
  initialSubTab,
  initialOpenCurriculum,
  initialOpenNotebookToken,
  onOpenJsonBackup,
  onTriggerRandomLaunch,
}) => {
  const [subTab, setSubTab] = useState<'words' | 'sentences'>(initialSubTab || 'words');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [filterState, setFilterState] = useState<StudyDeckFilterState>(() =>
    loadStudyDeckFilterState()
  );

  const [showAddModal, setShowAddModal] = useState<boolean>(false);
  const [showOptionModal, setShowOptionModal] = useState<boolean>(false);
  const [showCurriculumModal, setShowCurriculumModal] = useState<boolean>(
    Boolean(initialOpenCurriculum)
  );
  const [expandedWaveformCardId, setExpandedWaveformCardId] = useState<string | null>(null);
  const [notebookOpen, setNotebookOpen] = useState<boolean>(false);
  const [notebookStartIndex, setNotebookStartIndex] = useState<number>(0);

  const updateFilterState = useCallback((patch: Partial<StudyDeckFilterState>) => {
    setFilterState((prev) => {
      const next = saveStudyDeckFilterState({ ...prev, ...patch });
      if (patch.sortOrder) {
        sessionWordSortMode = next.sortOrder;
        sessionSentenceSortMode = next.sortOrder;
        if (next.sortOrder === 'random') {
          const wSeed = createRandomSeed();
          const sSeed = createRandomSeed();
          sessionWordRandomSeed = wSeed;
          sessionSentenceRandomSeed = sSeed;
          setWordRandomSeed(wSeed);
          setSentenceRandomSeed(sSeed);
        }
      }
      return next;
    });
  }, []);

  const handleResetAllFilters = useCallback(() => {
    setSelectedCategory('all');
    setSearchQuery('');
    const reset = saveStudyDeckFilterState({
      ...DEFAULT_STUDY_DECK_FILTER,
      sortOrder: filterState.sortOrder,
    });
    setFilterState(reset);
  }, [filterState.sortOrder]);

  useEffect(() => {
    const onExternalFilterUpdate = (e: Event) => {
      const detail = (e as CustomEvent<StudyDeckFilterState>).detail;
      if (detail) {
        const prevSort = sessionWordSortMode;
        setFilterState(detail);
        sessionWordSortMode = detail.sortOrder;
        sessionSentenceSortMode = detail.sortOrder;
        if (detail.sortOrder === 'random' && prevSort !== 'random') {
          const wSeed = createRandomSeed();
          const sSeed = createRandomSeed();
          sessionWordRandomSeed = wSeed;
          sessionSentenceRandomSeed = sSeed;
          setWordRandomSeed(wSeed);
          setSentenceRandomSeed(sSeed);
        }
      }
    };
    window.addEventListener(STUDY_FILTER_UPDATED_EVENT, onExternalFilterUpdate);
    return () => window.removeEventListener(STUDY_FILTER_UPDATED_EVENT, onExternalFilterUpdate);
  }, []);

  useEffect(() => {
    if (initialSubTab) {
      setSubTab(initialSubTab);
    }
  }, [initialSubTab]);

  useEffect(() => {
    if (initialOpenCurriculum) {
      setShowCurriculumModal(true);
    }
  }, [initialOpenCurriculum]);

  useEffect(() => {
    if (initialOpenNotebookToken && initialOpenNotebookToken > 0) {
      setSubTab('words');
      setNotebookStartIndex(0);
      setNotebookOpen(true);
    }
  }, [initialOpenNotebookToken]);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // New Custom Word Form State
  const [newWord, setNewWord] = useState('');
  const [newIpa, setNewIpa] = useState('');
  const [newMeaning, setNewMeaning] = useState('');
  const [newPos, setNewPos] = useState('n.');
  const [newSentence, setNewSentence] = useState('');
  const [newSentenceMeaning, setNewSentenceMeaning] = useState('');
  const [newCategory, setNewCategory] = useState('elementary');

  // Responsive column count for virtualized grid (1 col mobile, 2 cols md+)
  const [wordColumns, setWordColumns] = useState<number>(() =>
    typeof window !== 'undefined' && window.matchMedia('(min-width: 768px)').matches ? 2 : 1
  );
  const [showScrollTop, setShowScrollTop] = useState<boolean>(false);
  const virtualListRef = useRef<HTMLDivElement | null>(null);
  const [virtualScrollMargin, setVirtualScrollMargin] = useState<number>(0);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(min-width: 768px)');
    const apply = () => setWordColumns(mq.matches ? 2 : 1);
    apply();
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, []);

  useEffect(() => {
    const onScroll = () => setShowScrollTop(window.scrollY > 900);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const [wordRandomSeed, setWordRandomSeed] = useState<number>(() => sessionWordRandomSeed);
  const [sentenceRandomSeed, setSentenceRandomSeed] = useState<number>(() => sessionSentenceRandomSeed);
  const [featuredRandomSentence, setFeaturedRandomSentence] = useState<SentenceItem | null>(null);

  const {
    masteryFilter,
    onlyWeakWords,
    onlyBookmarks,
    selectedAlphabet,
    sortOrder,
    hideMeanings,
    showEduTag,
  } = filterState;
  const wordSortMode = sortOrder;
  const sentenceSortMode = sortOrder;
  const activeFilterCount = useMemo(() => countActiveStudyFilters(filterState), [filterState]);
  const hasNarrowingFilters = useMemo(() => hasActiveNarrowingFilters(filterState), [filterState]);

  const weakStats = useMemo(() => getWeakWordStats(vocabList), [vocabList]);

  // Filter logic for words memoized for high performance with alphabet, weak-word, and sort mode support
  const filteredVocab = useMemo(() => {
    const q = (searchQuery || '').toLowerCase().trim();
    const list = vocabList.filter((item) => {
      const matchesCategory = selectedCategory === 'all' || item.categoryId === selectedCategory;
      const matchesBookmark = !onlyBookmarks || item.isBookmarked;
      const matchesWeak = !onlyWeakWords || isWeakVocabItem(item);
      const itemLevel = item.masteryLevel ?? (item.isLearned ? 2 : 0);
      const matchesMastery = masteryFilter === 'all' || itemLevel === masteryFilter;
      
      const firstChar = (item.word || '').trim().charAt(0).toUpperCase();
      const matchesAlphabet = selectedAlphabet === 'ALL' || firstChar === selectedAlphabet;

      const matchesSearch = matchesVocabSearchQuery(q, [item.word, item.meaning, item.sentence]);
      return matchesCategory && matchesBookmark && matchesWeak && matchesMastery && matchesAlphabet && matchesSearch;
    });

    if (wordSortMode === 'sequential') {
      return [...list].sort((a, b) => (a.word || '').localeCompare(b.word || '', 'en', { sensitivity: 'base' }));
    }
    return [...list].sort((a, b) => {
      const diff = hashIdWithSeed(a.id, wordRandomSeed) - hashIdWithSeed(b.id, wordRandomSeed);
      return diff !== 0 ? diff : a.id.localeCompare(b.id);
    });
  }, [vocabList, selectedCategory, onlyBookmarks, onlyWeakWords, masteryFilter, selectedAlphabet, searchQuery, wordSortMode, wordRandomSeed]);

  // Filter logic for sentences memoized for high performance with alphabet and sort mode support
  const filteredSentences = useMemo(() => {
    const q = (searchQuery || '').toLowerCase().trim();
    const list = sentenceList.filter((item) => {
      const matchesCategory = selectedCategory === 'all' || item.categoryId === selectedCategory;
      const matchesBookmark = !onlyBookmarks || item.isBookmarked;
      const itemLevel = item.masteryLevel ?? (item.isLearned ? 2 : 0);
      const matchesMastery = masteryFilter === 'all' || itemLevel === masteryFilter;

      const firstChar = (item.text || '').trim().charAt(0).toUpperCase();
      const matchesAlphabet = selectedAlphabet === 'ALL' || firstChar === selectedAlphabet;

      const matchesSearch = matchesVocabSearchQuery(q, [item.text, item.meaning]);
      return matchesCategory && matchesBookmark && matchesMastery && matchesAlphabet && matchesSearch;
    });

    if (sentenceSortMode === 'sequential') {
      return [...list].sort((a, b) => (a.text || '').localeCompare(b.text || '', 'en', { sensitivity: 'base' }));
    }
    return [...list].sort((a, b) => {
      const diff = hashIdWithSeed(a.id, sentenceRandomSeed) - hashIdWithSeed(b.id, sentenceRandomSeed);
      return diff !== 0 ? diff : a.id.localeCompare(b.id);
    });
  }, [sentenceList, selectedCategory, onlyBookmarks, masteryFilter, selectedAlphabet, searchQuery, sentenceSortMode, sentenceRandomSeed]);

  // Initialize and keep featured random sentence aligned with current filtered pool
  useEffect(() => {
    if (sentenceList.length === 0) return;
    const pool = filteredSentences.length > 0 ? filteredSentences : sentenceList;
    const stillInPool =
      featuredRandomSentence && pool.some((s) => s.id === featuredRandomSentence.id);
    if (!stillInPool) {
      const idx = Math.floor(Math.random() * pool.length);
      setFeaturedRandomSentence(pool[idx] || sentenceList[0]);
    }
  }, [sentenceList, filteredSentences, featuredRandomSentence]);

  const handlePickNewRandomSentence = () => {
    const pool = filteredSentences.length > 0 ? filteredSentences : sentenceList;
    if (pool.length === 0) return;
    const currentId = featuredRandomSentence?.id;
    const candidates = pool.filter((s) => s.id !== currentId);
    const chosen = candidates.length > 0
      ? candidates[Math.floor(Math.random() * candidates.length)]
      : pool[0];
    setFeaturedRandomSentence(chosen);
  };

  const handleReshuffleCurrentTab = () => {
    if (subTab === 'words') {
      const nextSeed = createRandomSeed();
      sessionWordRandomSeed = nextSeed;
      setWordRandomSeed(nextSeed);
    } else {
      const nextSeed = createRandomSeed();
      sessionSentenceRandomSeed = nextSeed;
      setSentenceRandomSeed(nextSeed);
    }
  };

  // Virtualized rows for ultra-fast rendering across 3,210+ words and 500+ sentences
  const wordRows = useMemo(
    () => groupIntoVirtualRows(filteredVocab, wordColumns),
    [filteredVocab, wordColumns]
  );
  const sentenceRows = useMemo(
    () => groupIntoVirtualRows(filteredSentences, 1),
    [filteredSentences]
  );

  const activeRowsCount = subTab === 'words' ? wordRows.length : sentenceRows.length;

  useLayoutEffect(() => {
    const measureOffset = () => {
      const el = virtualListRef.current;
      if (!el) return;
      const top = el.getBoundingClientRect().top + window.scrollY;
      setVirtualScrollMargin(Math.max(0, Math.round(top)));
    };
    measureOffset();
    const rafId = window.requestAnimationFrame(measureOffset);
    window.addEventListener('resize', measureOffset);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', measureOffset);
    };
  }, [subTab, selectedAlphabet, featuredRandomSentence?.id, activeRowsCount]);

  const rowVirtualizer = useWindowVirtualizer({
    count: activeRowsCount,
    estimateSize: () => (subTab === 'words' ? 245 : 220),
    overscan: 5,
    scrollMargin: virtualScrollMargin,
    getItemKey: (index) => {
      const row = subTab === 'words' ? wordRows[index] : sentenceRows[index];
      if (!row || row.length === 0) return `${subTab}-empty-${index}`;
      return `${subTab}-${row.map((item) => item.id).join('|')}`;
    },
  });

  // Reset scroll offset gently when switching tabs or resetting filters while far down the list
  useEffect(() => {
    rowVirtualizer.measure();
  }, [wordColumns, expandedWaveformCardId, subTab, rowVirtualizer]);

  const virtualRows = rowVirtualizer.getVirtualItems();
  const renderedCardCount = useMemo(() => {
    let total = 0;
    const rows = subTab === 'words' ? wordRows : sentenceRows;
    for (const vr of virtualRows) {
      total += rows[vr.index]?.length || 0;
    }
    return total;
  }, [virtualRows, subTab, wordRows, sentenceRows]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && onImportData) {
      onImportData(file);
      e.target.value = '';
    }
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWord || !newMeaning) return;

    if (subTab === 'words') {
      onAddCustomVocab({
        word: newWord,
        ipa: newIpa || undefined,
        meaning: newMeaning,
        partOfSpeech: newPos,
        sentence: newSentence || `${newWord} is very useful in everyday life.`,
        sentenceMeaning: newSentenceMeaning || `${newMeaning}은(는) 일상생활에서 매우 유용합니다.`,
        categoryId: newCategory,
        isCustom: true,
      });
    } else {
      onAddCustomSentence({
        text: newWord,
        meaning: newMeaning,
        context: '사용자 직접 추가',
        categoryId: newCategory,
        isCustom: true,
      });
    }

    // Reset
    setNewWord('');
    setNewIpa('');
    setNewMeaning('');
    setNewSentence('');
    setNewSentenceMeaning('');
    setShowAddModal(false);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-4">
      {/* Compact Header Toolbar: Sub Tabs + Primary Actions */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
        <div className="flex bg-slate-100 dark:bg-slate-800/80 p-1 rounded-xl border border-slate-200 dark:border-slate-700/80">
          <button
            type="button"
            onClick={() => setSubTab('words')}
            className={`flex-1 sm:flex-none min-h-[40px] px-4 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
              subTab === 'words'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            단어 암기장 · {vocabList.length.toLocaleString()}
          </button>
          <button
            type="button"
            onClick={() => setSubTab('sentences')}
            className={`flex-1 sm:flex-none min-h-[40px] px-4 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
              subTab === 'sentences'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            문장 쉐도잉장 · {sentenceList.length.toLocaleString()}
          </button>
        </div>

        <div className="grid grid-cols-3 sm:flex sm:items-center gap-2">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept=".json,.json.gz,.gz,.csv"
            className="hidden"
          />

          <button
            type="button"
            onClick={() => setShowCurriculumModal(true)}
            className="min-h-[44px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-indigo-400 text-slate-800 dark:text-slate-100 font-semibold text-xs flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
            title="교육부 공식 3,000 어휘 DB 검색 & 교과서 단어 탐색"
          >
            <BookOpen className="w-4 h-4 text-indigo-500 shrink-0" />
            <span className="hidden sm:inline">3,000 어휘 DB</span>
            <span className="sm:hidden">어휘 DB</span>
          </button>

          <button
            type="button"
            onClick={() => setShowOptionModal(true)}
            className={`min-h-[44px] px-3 rounded-xl border font-semibold text-xs flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer ${
              activeFilterCount > 0
                ? 'border-indigo-500 bg-indigo-50/70 dark:bg-indigo-950/35 text-indigo-700 dark:text-indigo-300'
                : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-indigo-400 text-slate-800 dark:text-slate-100'
            }`}
            title="필터, 정렬, 발음 속도, 자동 실행 및 백업 설정"
          >
            <SlidersHorizontal className="w-4 h-4 shrink-0" />
            <span>필터 · 옵션</span>
            {activeFilterCount > 0 && (
              <span className="font-mono-tabular">({activeFilterCount})</span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="min-h-[44px] px-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <Plus className="w-4 h-4 shrink-0" />
            <span className="hidden sm:inline">직접 추가</span>
            <span className="sm:hidden">추가</span>
          </button>
        </div>
      </div>

      {/* Single Clean Search + Category Strip */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-2.5">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder={subTab === 'words' ? '단어, 뜻, 문장 검색...' : '문장 또는 뜻 검색...'}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full min-h-[44px] pl-10 pr-9 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:border-indigo-500 transition-colors"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="검색어 지우기"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 max-w-full no-scrollbar">
          {subTab === 'words' && (
            <>
              <button
                type="button"
                onClick={() => updateFilterState({ onlyWeakWords: !onlyWeakWords })}
                className={`min-h-[38px] px-3 rounded-xl text-xs font-semibold whitespace-nowrap border inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                  onlyWeakWords
                    ? 'bg-amber-500 text-slate-950 border-amber-500'
                    : 'bg-white dark:bg-slate-900 text-amber-700 dark:text-amber-300 border-amber-300/70 dark:border-amber-700/70 hover:bg-amber-50/70'
                }`}
              >
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>취약 단어 ({weakStats.totalWeakCount})</span>
              </button>
              {onStartWeakWordDeck && (
                <button
                  type="button"
                  onClick={onStartWeakWordDeck}
                  className="min-h-[38px] px-3 rounded-xl text-xs font-semibold whitespace-nowrap border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-amber-400 text-slate-700 dark:text-slate-200 cursor-pointer"
                >
                  집중 복습 덱
                </button>
              )}
            </>
          )}
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={`min-h-[38px] px-3 rounded-xl text-xs font-semibold whitespace-nowrap border transition-colors cursor-pointer ${
              selectedCategory === 'all'
                ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-950 border-transparent'
                : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-800 hover:border-slate-300'
            }`}
          >
            전체 주제
          </button>

          {DEFAULT_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              className={`min-h-[38px] px-3 rounded-xl text-xs font-semibold whitespace-nowrap border transition-colors cursor-pointer ${
                selectedCategory === cat.id
                  ? 'bg-indigo-600 text-white border-indigo-600'
                  : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-800 hover:border-slate-300'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* Grid List of Cards */}
      {subTab === 'words' ? (
        filteredVocab.length === 0 ? (
          <div className="p-10 text-center rounded-2xl bg-white dark:bg-slate-900 border border-dashed border-slate-200 dark:border-slate-800 space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 text-indigo-500 mx-auto flex items-center justify-center">
              <BookOpen className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">
                '{selectedCategory === 'all' ? '전체 주제' : DEFAULT_CATEGORIES.find((c) => c.id === selectedCategory)?.name}' 카테고리에 조건에 맞는 단어가 없습니다.
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-md mx-auto">
                {searchQuery || hasNarrowingFilters
                  ? '적용 중인 검색어·필터를 초기화하거나 3,000 어휘 DB에서 단어를 추가해보세요.'
                  : '3,000 어휘 DB에서 초·중·고 필수 단어를 단어장에 바로 추가해보세요.'}
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowCurriculumModal(true)}
                className="min-h-[40px] px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs flex items-center gap-1.5 cursor-pointer"
              >
                <BookOpen className="w-4 h-4 shrink-0" />
                <span>3,000 어휘 DB 열기</span>
              </button>
              {(selectedCategory !== 'all' || searchQuery || hasNarrowingFilters) && (
                <button
                  type="button"
                  onClick={handleResetAllFilters}
                  className="min-h-[40px] px-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-semibold text-xs cursor-pointer"
                >
                  모든 필터 초기화
                </button>
              )}
              <button
                type="button"
                onClick={() => setShowAddModal(true)}
                className="min-h-[40px] px-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 font-semibold text-xs flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4 shrink-0" />
                <span>직접 단어 추가</span>
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Unboxed Status Strip + Quick Notebook / Sort Switch */}
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400 px-0.5">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono-tabular">
                <span className="text-slate-700 dark:text-slate-200 font-medium">
                  {formatStudyFilterSummary(filterState, filteredVocab.length, '단어')}
                </span>
                {(hasNarrowingFilters || selectedCategory !== 'all' || searchQuery) && (
                  <>
                    <span>·</span>
                    <button
                      type="button"
                      onClick={handleResetAllFilters}
                      className="text-indigo-600 dark:text-indigo-400 hover:underline font-semibold cursor-pointer"
                    >
                      초기화
                    </button>
                  </>
                )}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    updateFilterState({
                      sortOrder: wordSortMode === 'random' ? 'sequential' : 'random',
                    })
                  }
                  className="min-h-[38px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 font-semibold text-xs inline-flex items-center gap-1.5 hover:border-indigo-400 whitespace-nowrap cursor-pointer"
                >
                  <Shuffle className="w-3.5 h-3.5" />
                  <span>{wordSortMode === 'random' ? '랜덤 순서' : 'A-Z 순차'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const loopIdx = activeLoopItemId
                      ? filteredVocab.findIndex((w) => w.id === activeLoopItemId)
                      : -1;
                    playSfx('paper_flip');
                    setNotebookStartIndex(loopIdx >= 0 ? loopIdx : 0);
                    setNotebookOpen(true);
                  }}
                  className="min-h-[38px] inline-flex items-center gap-1.5 px-3.5 rounded-xl bg-amber-900 hover:bg-amber-800 text-amber-50 dark:bg-amber-300 dark:hover:bg-amber-200 dark:text-stone-950 font-semibold text-xs whitespace-nowrap transition-colors cursor-pointer"
                  title="화면 가득 실제 수첩처럼 한 장씩 넘기며 학습하기"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>수첩 넘기기</span>
                </button>
              </div>
            </div>

            <div
              ref={virtualListRef}
              style={{
                height: `${rowVirtualizer.getTotalSize()}px`,
                width: '100%',
                position: 'relative',
              }}
            >
              {virtualRows.map((vRow) => {
                const rowItems = wordRows[vRow.index] || [];
                return (
                  <div
                    key={vRow.key}
                    data-index={vRow.index}
                    ref={rowVirtualizer.measureElement}
                    style={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      width: '100%',
                      transform: `translateY(${vRow.start - virtualScrollMargin}px)`,
                    }}
                    className="pb-4"
                  >
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {rowItems.map((item) => (
                        <VocabCard
                          key={item.id}
                          item={item}
                          isCurrentlyLooping={activeLoopItemId === item.id}
                          isPlaying={isPlaying}
                          repeatCount={repeatCount}
                          hideMeaning={hideMeanings}
                          showEduTag={showEduTag}
                          onToggleBookmark={onToggleBookmarkVocab}
                          onChangeMastery={onChangeMasteryVocab}
                          onOpenPronunciationModal={onOpenPronunciationModal}
                          onOpenAIExplain={onOpenAIExplain}
                          isWaveformExpanded={expandedWaveformCardId === item.id}
                          onToggleWaveform={() =>
                            setExpandedWaveformCardId((prev) => (prev === item.id ? null : item.id))
                          }
                          onOpenNotebook={(id) => {
                            const idx = filteredVocab.findIndex((w) => w.id === id);
                            setNotebookStartIndex(idx >= 0 ? idx : 0);
                            setNotebookOpen(true);
                          }}
                        />
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )
      ) : (
        filteredSentences.length === 0 ? (
          <div className="p-10 text-center rounded-3xl bg-slate-50 dark:bg-slate-900/50 border border-dashed border-slate-200 dark:border-slate-800 space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 text-indigo-500 mx-auto flex items-center justify-center">
              <GraduationCap className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">
                '{selectedCategory === 'all' ? '전체 주제' : DEFAULT_CATEGORIES.find((c) => c.id === selectedCategory)?.name}' 카테고리에 조건에 맞는 문장이 없습니다.
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-md mx-auto">
                필터를 초기화하거나 아래 버튼을 클릭하여 회화 및 쉐도잉용 문장을 새로 등록해보세요.
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
              {(selectedCategory !== 'all' || searchQuery || onlyBookmarks || masteryFilter !== 'all' || selectedAlphabet !== 'ALL') && (
                <button
                  type="button"
                  onClick={handleResetAllFilters}
                  className="min-h-[40px] px-4 rounded-xl bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold text-xs cursor-pointer"
                >
                  모든 필터 초기화
                </button>
              )}
              <button
                type="button"
                onClick={() => setShowAddModal(true)}
                className="min-h-[40px] px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                직접 문장 추가
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Calm Single-Elevation Featured Random Sentence Card */}
            {featuredRandomSentence && (
              <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-semibold text-indigo-600 dark:text-indigo-400">
                      오늘의 추천 예문
                    </span>
                    {featuredRandomSentence.context && (
                      <>
                        <span>·</span>
                        <span>{featuredRandomSentence.context}</span>
                      </>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={handlePickNewRandomSentence}
                    className="min-h-[38px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-indigo-400 text-xs font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                    title="예문 풀에서 다른 추천 예문을 뽑습니다"
                  >
                    <Shuffle className="w-3.5 h-3.5" />
                    <span>다른 예문</span>
                  </button>
                </div>

                <div>
                  <h3 className="font-display text-lg sm:text-xl font-bold text-slate-900 dark:text-white leading-relaxed">
                    <BatonTrackedText
                      text={featuredRandomSentence.text}
                      sourceIds={[
                        featuredRandomSentence.id,
                        `featured-sentence-once-${featuredRandomSentence.id}`,
                      ]}
                      quoteWrap
                      onWordClick={(charIdx) =>
                        speechService.playItemFromChar(
                          featuredRandomSentence.id,
                          featuredRandomSentence.text,
                          charIdx,
                          featuredRandomSentence.meaning
                        )
                      }
                    />
                  </h3>
                  <p className="text-sm font-medium text-slate-600 dark:text-slate-300 mt-1">
                    {formatEduSentenceMeaning(featuredRandomSentence.meaning, showEduTag)}
                  </p>
                </div>

                {featuredRandomSentence.wordBreakdown && featuredRandomSentence.wordBreakdown.length > 0 && (
                  <div className="flex items-center gap-x-2.5 gap-y-1 flex-wrap pt-2 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300">
                    <span className="font-semibold text-slate-500 dark:text-slate-400 inline-flex items-center gap-1">
                      <Lightbulb className="w-3.5 h-3.5 text-amber-500" />
                      핵심 어휘:
                    </span>
                    {featuredRandomSentence.wordBreakdown.map((wb, idx) => (
                      <span key={idx}>
                        <strong className="text-slate-900 dark:text-white">{wb.word}</strong> {wb.meaning}
                      </span>
                    ))}
                  </div>
                )}

                <div className="flex items-center gap-2 flex-wrap pt-1">
                  <button
                    type="button"
                    onClick={() =>
                      speechService.speakOnce(featuredRandomSentence.text, 'en-US', undefined, {
                        sourceId: `featured-sentence-once-${featuredRandomSentence.id}`,
                      })
                    }
                    className="min-h-[40px] px-3.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-950 font-semibold text-xs flex items-center gap-1.5 cursor-pointer"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>원어민 듣기</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => speechService.playItem(featuredRandomSentence.id, featuredRandomSentence.text, featuredRandomSentence.meaning)}
                    className={`min-h-[40px] px-3.5 rounded-xl font-semibold text-xs flex items-center gap-1.5 border cursor-pointer ${
                      activeLoopItemId === featuredRandomSentence.id
                        ? 'bg-emerald-500 text-slate-950 border-emerald-500'
                        : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-indigo-400'
                    }`}
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>무한 반복</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onOpenPronunciationModal(featuredRandomSentence.text)}
                    className="min-h-[40px] px-3.5 rounded-xl border border-indigo-200 dark:border-indigo-800 bg-indigo-50/70 dark:bg-indigo-950/35 text-indigo-700 dark:text-indigo-300 font-semibold text-xs flex items-center gap-1.5 cursor-pointer"
                  >
                    <Mic className="w-3.5 h-3.5" />
                    <span>발음 쉐도잉</span>
                  </button>

                  {onOpenAIExplain && (
                    <button
                      type="button"
                      onClick={() => onOpenAIExplain(featuredRandomSentence.text)}
                      className="min-h-[40px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 font-semibold text-xs flex items-center gap-1.5 cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
                      <span>문맥 해설</span>
                    </button>
                  )}
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400 px-0.5 font-mono-tabular">
              <span>
                {formatStudyFilterSummary(filterState, filteredSentences.length, '문장')} · DOM {renderedCardCount}개
              </span>
              <button
                type="button"
                onClick={() =>
                  updateFilterState({
                    sortOrder: sentenceSortMode === 'random' ? 'sequential' : 'random',
                  })
                }
                className="min-h-[36px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 font-semibold text-xs inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Shuffle className="w-3.5 h-3.5" />
                <span>{sentenceSortMode === 'random' ? '랜덤 순서' : 'A-Z 순차'}</span>
              </button>
            </div>

            <div
              ref={virtualListRef}
              style={{
                height: `${rowVirtualizer.getTotalSize()}px`,
                width: '100%',
                position: 'relative',
              }}
            >
              {virtualRows.map((vRow) => {
                const rowItems = sentenceRows[vRow.index] || [];
                const item = rowItems[0];
                if (!item) return null;
                return (
                  <div
                    key={vRow.key}
                    data-index={vRow.index}
                    ref={rowVirtualizer.measureElement}
                    style={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      width: '100%',
                      transform: `translateY(${vRow.start - virtualScrollMargin}px)`,
                    }}
                    className="pb-4"
                  >
                    <SentenceCard
                      item={item}
                      isCurrentlyLooping={activeLoopItemId === item.id}
                      isPlaying={isPlaying}
                      repeatCount={repeatCount}
                      hideMeaning={hideMeanings}
                      showEduTag={showEduTag}
                      onToggleBookmark={onToggleBookmarkSentence}
                      onChangeMastery={onChangeMasterySentence}
                      onOpenPronunciationModal={onOpenPronunciationModal}
                      onOpenAIExplain={onOpenAIExplain}
                      isWaveformExpanded={expandedWaveformCardId === item.id}
                      onToggleWaveform={() =>
                        setExpandedWaveformCardId((prev) => (prev === item.id ? null : item.id))
                      }
                    />
                  </div>
                );
              })}
            </div>
          </>
        )
      )}

      {/* Quick Jump to Top button for virtualized long lists */}
      {showScrollTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="목록 맨 위로 이동"
          style={{ bottom: 'calc(var(--wl-bottom-clearance, 88px) + var(--wl-audio-bar-h, 0px) + 12px)' }}
          className="fixed right-4 z-30 min-h-[42px] px-3 rounded-xl bg-slate-900/90 dark:bg-white/95 text-white dark:text-slate-950 shadow-lg border border-slate-700/50 dark:border-slate-200 text-xs font-bold inline-flex items-center gap-1.5 hover:scale-105 active:scale-95 transition-transform cursor-pointer"
        >
          <ArrowUp className="w-3.5 h-3.5" />
          <span>맨 위로</span>
        </button>
      )}

      {/* Full-Screen Real Paper Notebook Flashcard Mode */}
      <NotebookFlashcardModal
        isOpen={notebookOpen}
        items={filteredVocab}
        initialIndex={notebookStartIndex}
        initialHideMeanings={hideMeanings}
        showEduTag={showEduTag}
        activeLoopItemId={activeLoopItemId}
        onClose={() => setNotebookOpen(false)}
        onToggleBookmark={onToggleBookmarkVocab}
        onChangeMastery={onChangeMasteryVocab}
        onOpenPronunciationModal={onOpenPronunciationModal}
        onOpenAIExplain={onOpenAIExplain}
      />

      {/* Add Custom Word/Sentence Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center wl-modal-backdrop">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-md w-full p-5 sm:p-6 shadow-2xl relative wl-modal-panel overflow-y-auto custom-scrollbar">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                나만의 {subTab === 'words' ? '영어 단어' : '영어 문장'} 직접 추가
              </h3>
              <button onClick={() => setShowAddModal(false)} className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddSubmit} className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  {subTab === 'words' ? '영어 단어 / 표현' : '영어 문장'} *
                </label>
                <input
                  type="text"
                  required
                  placeholder={subTab === 'words' ? '예: Perseverance' : '예: Make each day your masterpiece.'}
                  value={newWord}
                  onChange={(e) => setNewWord(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              {subTab === 'words' && (
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                      IPA 발음기호
                    </label>
                    <input
                      type="text"
                      placeholder="/pɜːrsəˈvɪrəns/"
                      value={newIpa}
                      onChange={(e) => setNewIpa(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                      품사
                    </label>
                    <select
                      value={newPos}
                      onChange={(e) => setNewPos(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
                    >
                      <option value="n.">n. (명사)</option>
                      <option value="v.">v. (동사)</option>
                      <option value="adj.">adj. (형용사)</option>
                      <option value="adv.">adv. (부사)</option>
                      <option value="phr.">phr. (구/관용구)</option>
                    </select>
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  한국어 뜻 / 번역 *
                </label>
                <input
                  type="text"
                  required
                  placeholder="예: 인내, 끈기"
                  value={newMeaning}
                  onChange={(e) => setNewMeaning(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              {subTab === 'words' && (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                      영어 예문 (선택)
                    </label>
                    <input
                      type="text"
                      placeholder="예: Success requires hard work and perseverance."
                      value={newSentence}
                      onChange={(e) => setNewSentence(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                      예문 한국어 번역
                    </label>
                    <input
                      type="text"
                      placeholder="예: 성공에는 열심히 일함과 끈기가 필요합니다."
                      value={newSentenceMeaning}
                      onChange={(e) => setNewSentenceMeaning(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  카테고리
                </label>
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
                >
                  {DEFAULT_CATEGORIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="pt-3 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-semibold"
                >
                  취소
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs shadow-md"
                >
                  추가하기
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modular Study Filter, Audio, Startup & Backup Drawer */}
      <StudyOptionsDrawerModal
        isOpen={showOptionModal}
        onClose={() => setShowOptionModal(false)}
        vocabList={vocabList}
        sentenceListCount={sentenceList.length}
        filterState={filterState}
        onUpdateFilterState={updateFilterState}
        onResetFilters={handleResetAllFilters}
        onReshuffleOrder={handleReshuffleCurrentTab}
        onExportData={onExportData}
        onTriggerImport={() => fileInputRef.current?.click()}
        onOpenJsonBackup={onOpenJsonBackup}
        onTriggerRandomLaunch={onTriggerRandomLaunch}
        onOpenNotebookWithFilter={() => {
          setSubTab('words');
          setNotebookStartIndex(0);
          setNotebookOpen(true);
        }}
        onStartWeakWordDeck={onStartWeakWordDeck}
        showQuickLaunchActions={false}
      />

      {/* 2026 초중고 교과서 필수 어휘 탐색기 모달 */}
      <CurriculumExplorerModal
        isOpen={showCurriculumModal}
        onClose={() => setShowCurriculumModal(false)}
        onAddVocabItems={(newItems) => {
          if (onAddBatchVocab) {
            onAddBatchVocab(newItems);
          } else {
            newItems.forEach((item) => onAddCustomVocab(item));
          }
        }}
        existingVocabList={vocabList}
        showEduTag={showEduTag}
      />

    </div>
  );
});

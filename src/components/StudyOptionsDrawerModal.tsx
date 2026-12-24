import React, { useEffect, useMemo, useState } from 'react';
import {
  Bell,
  BookOpen,
  Check,
  Clock,
  Download,
  Ear,
  Eye,
  EyeOff,
  Gauge,
  GraduationCap,
  HardDrive,
  Music,
  RotateCcw,
  Shuffle,
  SlidersHorizontal,
  Sparkles,
  Upload,
  Volume2,
  X,
  Bookmark,
  AlertCircle,
} from 'lucide-react';
import { AudioSettings, VocabItem } from '../types';
import {
  RankedOsVoice,
  playBreakEndChime,
  playBreakStartChime,
  speechService,
} from '../services/speechService';
import { getWeakWordStats, isWeakVocabItem } from '../services/srsEngineService';
import {
  RandomScope,
  StartupRandomConfig,
  getStartupRandomConfig,
  saveStartupRandomConfig,
} from '../services/randomLaunchService';
import { VoiceSelectorPanel } from './VoiceSelectorPanel';
import {
  StudyDeckFilterState,
  countActiveStudyFilters,
  filterVocabByStudyConfig,
  formatStudyFilterSummary,
} from '../utils/studyFilterUtils';

export type StudyOptionsDrawerTab = 'filter' | 'audio' | 'startup' | 'backup';

interface StudyOptionsDrawerModalProps {
  isOpen: boolean;
  onClose: () => void;
  vocabList: VocabItem[];
  sentenceListCount?: number;
  filterState: StudyDeckFilterState;
  onUpdateFilterState: (patch: Partial<StudyDeckFilterState>) => void;
  onResetFilters: () => void;
  onReshuffleOrder?: () => void;
  onExportData?: (format: 'json' | 'csv') => void;
  onTriggerImport?: () => void;
  onOpenJsonBackup?: () => void;
  onTriggerRandomLaunch?: (scope?: RandomScope) => void;
  onOpenFilteredVocabList?: () => void;
  onOpenNotebookWithFilter?: () => void;
  onStartDictationWithFilter?: () => void;
  onStartWeakWordDeck?: () => void;
  initialTab?: StudyOptionsDrawerTab;
  showQuickLaunchActions?: boolean;
}

const ALPHABETS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

export const StudyOptionsDrawerModal: React.FC<StudyOptionsDrawerModalProps> = ({
  isOpen,
  onClose,
  vocabList,
  sentenceListCount = 0,
  filterState,
  onUpdateFilterState,
  onResetFilters,
  onReshuffleOrder,
  onExportData,
  onTriggerImport,
  onOpenJsonBackup,
  onTriggerRandomLaunch,
  onOpenFilteredVocabList,
  onOpenNotebookWithFilter,
  onStartDictationWithFilter,
  onStartWeakWordDeck,
  initialTab = 'filter',
  showQuickLaunchActions = true,
}) => {
  const [activeTab, setActiveTab] = useState<StudyOptionsDrawerTab>(initialTab);
  const [audioSettings, setAudioSettings] = useState<AudioSettings>(() =>
    speechService.getSettings()
  );
  const [rankedOsVoices, setRankedOsVoices] = useState<RankedOsVoice[]>(() =>
    speechService.getRankedOsVoices()
  );
  const [isTestingSpeech, setIsTestingSpeech] = useState<boolean>(false);
  const [startupRandomConfig, setStartupRandomConfig] = useState<StartupRandomConfig>(() =>
    getStartupRandomConfig()
  );

  useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab);
      setStartupRandomConfig(getStartupRandomConfig());
    }
  }, [isOpen, initialTab]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    const unsub = speechService.subscribe((state) => {
      setAudioSettings(state.settings);
      setRankedOsVoices(speechService.getRankedOsVoices());
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    if (!isOpen && isTestingSpeech) {
      speechService.stop();
      setIsTestingSpeech(false);
    }
  }, [isOpen, isTestingSpeech]);

  useEffect(() => {
    return () => {
      speechService.stop();
    };
  }, []);

  const weakStats = useMemo(() => getWeakWordStats(vocabList), [vocabList]);

  const matchedVocab = useMemo(
    () => filterVocabByStudyConfig(vocabList, filterState, isWeakVocabItem),
    [vocabList, filterState]
  );

  const activeFilterCount = useMemo(
    () => countActiveStudyFilters(filterState),
    [filterState]
  );

  const alphabetCounts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const letter of ALPHABETS) map[letter] = 0;
    for (const item of vocabList) {
      const ch = (item.word || '').trim().charAt(0).toUpperCase();
      if (Object.prototype.hasOwnProperty.call(map, ch)) {
        map[ch] += 1;
      }
    }
    return map;
  }, [vocabList]);

  const masteryCounts = useMemo(() => {
    let lvl0 = 0;
    let lvl1 = 0;
    let lvl2 = 0;
    for (const item of vocabList) {
      const lvl = item.masteryLevel ?? (item.isLearned ? 2 : 0);
      if (lvl === 0) lvl0 += 1;
      else if (lvl === 1) lvl1 += 1;
      else lvl2 += 1;
    }
    return { lvl0, lvl1, lvl2 };
  }, [vocabList]);

  if (!isOpen) return null;

  const handleUpdateStartupConfig = (updates: Partial<StartupRandomConfig>) => {
    const updated = { ...startupRandomConfig, ...updates };
    setStartupRandomConfig(updated);
    saveStartupRandomConfig(updated);
  };

  const handleTestPlay = () => {
    setIsTestingSpeech(true);
    speechService.speakWithCallbacks('WordLoop. Continuous learning makes mastery.', {
      rate: audioSettings.speed,
      onEnd: () => {
        if (audioSettings.readKorean) {
          speechService.speakWithCallbacks('단어 연속 학습으로 완전 정복!', {
            rate: audioSettings.speed,
            lang: 'ko-KR',
            onEnd: () => setIsTestingSpeech(false),
            onError: () => setIsTestingSpeech(false),
            onCancel: () => setIsTestingSpeech(false),
          });
        } else {
          setIsTestingSpeech(false);
        }
      },
      onError: () => setIsTestingSpeech(false),
      onCancel: () => setIsTestingSpeech(false),
    });
  };

  const handleSelectAlphabet = (letter: string) => {
    if (letter !== 'ALL') {
      speechService.speakOnce(letter);
    }
    onUpdateFilterState({ selectedAlphabet: letter });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="study-options-drawer-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-end sm:items-center sm:justify-end sm:p-4 wl-modal-backdrop"
    >
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-t-3xl sm:rounded-3xl w-full sm:max-w-lg h-[90dvh] sm:h-full max-h-[820px] flex flex-col overflow-hidden shadow-2xl animate-in fade-in slide-in-from-bottom-4 sm:slide-in-from-right-4 duration-150">
        {/* Drawer Header */}
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
              <SlidersHorizontal className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2
                id="study-options-drawer-title"
                className="font-display text-base font-bold text-slate-900 dark:text-white truncate"
              >
                학습 필터 · 덱 설정
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate font-mono-tabular">
                {formatStudyFilterSummary(filterState, matchedVocab.length)}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="학습 필터 서랍 닫기"
            className="min-w-[44px] min-h-[44px] rounded-xl text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center transition-colors shrink-0 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 4 Segmented Tabs (Single-Line nowrap, >=44px touch height) */}
        <div className="px-5 pt-3 pb-2 shrink-0">
          <div className="grid grid-cols-4 gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/80">
            <button
              type="button"
              onClick={() => setActiveTab('filter')}
              className={`min-h-[40px] px-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 flex items-center justify-center gap-1 transition-colors cursor-pointer ${
                activeTab === 'filter'
                  ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <span>필터·정렬</span>
              {activeFilterCount > 0 && (
                <span className="font-mono-tabular text-[11px] opacity-80">
                  ({activeFilterCount})
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('audio')}
              className={`min-h-[40px] px-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 flex items-center justify-center gap-1 transition-colors cursor-pointer ${
                activeTab === 'audio'
                  ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <span>발음·속도</span>
              <span className="hidden sm:inline font-mono-tabular text-[11px] opacity-75">
                {audioSettings.speed}x
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('startup')}
              className={`min-h-[40px] px-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 flex items-center justify-center gap-1 transition-colors cursor-pointer ${
                activeTab === 'startup'
                  ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <span>자동 실행</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('backup')}
              className={`min-h-[40px] px-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 flex items-center justify-center gap-1 transition-colors cursor-pointer ${
                activeTab === 'backup'
                  ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <span>백업·복원</span>
            </button>
          </div>
        </div>

        {/* Scrollable Drawer Content */}
        <div className="flex-1 min-h-0 overflow-y-auto px-5 py-3 space-y-5">
          {activeTab === 'filter' && (
            <>
              {/* Live Matched Deck Summary */}
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-3.5 flex items-center justify-between gap-2">
                <div className="space-y-0.5 min-w-0">
                  <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    적용 중인 조건
                  </div>
                  <div className="text-sm font-bold text-slate-900 dark:text-white font-mono-tabular truncate">
                    {matchedVocab.length.toLocaleString()} / {vocabList.length.toLocaleString()}개 단어
                    {sentenceListCount > 0 ? ` · 예문 ${sentenceListCount.toLocaleString()}개` : ''}
                  </div>
                </div>
                {activeFilterCount > 0 && (
                  <button
                    type="button"
                    onClick={onResetFilters}
                    className="min-h-[36px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-indigo-400 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    전체 초기화
                  </button>
                )}
              </div>

              {/* Display & Focus Toggles */}
              <section className="space-y-2">
                <h3 className="text-xs font-bold text-slate-500 dark:text-slate-400">
                  표시 및 집중 필터
                </h3>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => onUpdateFilterState({ hideMeanings: !filterState.hideMeanings })}
                    className={`min-h-[56px] p-3 rounded-xl border text-left transition-colors flex items-center justify-between gap-2 cursor-pointer ${
                      filterState.hideMeanings
                        ? 'border-indigo-500 bg-indigo-50/80 dark:bg-indigo-950/40 text-indigo-900 dark:text-indigo-200'
                        : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:border-slate-300'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-bold flex items-center gap-1.5">
                        {filterState.hideMeanings ? (
                          <EyeOff className="w-3.5 h-3.5 shrink-0" />
                        ) : (
                          <Eye className="w-3.5 h-3.5 shrink-0 text-slate-400" />
                        )}
                        <span className="truncate">뜻 가리기</span>
                      </div>
                      <div className="text-[11px] opacity-75 truncate">자가 암기 테스트</div>
                    </div>
                    <span className="text-[11px] font-mono-tabular font-bold shrink-0">
                      {filterState.hideMeanings ? 'ON' : 'OFF'}
                    </span>
                  </button>

                  <button
                    id="toggle-edu-tag-option-btn"
                    type="button"
                    onClick={() => onUpdateFilterState({ showEduTag: !filterState.showEduTag })}
                    className={`min-h-[56px] p-3 rounded-xl border text-left transition-colors flex items-center justify-between gap-2 cursor-pointer ${
                      filterState.showEduTag
                        ? 'border-indigo-500 bg-indigo-50/80 dark:bg-indigo-950/40 text-indigo-900 dark:text-indigo-200'
                        : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:border-slate-300'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-bold flex items-center gap-1.5">
                        <GraduationCap className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">교육부 태그</span>
                      </div>
                      <div className="text-[11px] opacity-75 truncate">필수 어휘 표시</div>
                    </div>
                    <span className="text-[11px] font-mono-tabular font-bold shrink-0">
                      {filterState.showEduTag ? 'ON' : 'OFF'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onUpdateFilterState({ onlyBookmarks: !filterState.onlyBookmarks })}
                    className={`min-h-[56px] p-3 rounded-xl border text-left transition-colors flex items-center justify-between gap-2 cursor-pointer ${
                      filterState.onlyBookmarks
                        ? 'border-amber-500 bg-amber-50/80 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200'
                        : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:border-slate-300'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-bold flex items-center gap-1.5">
                        <Bookmark className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">북마크 전용</span>
                      </div>
                      <div className="text-[11px] opacity-75 truncate">저장한 단어만</div>
                    </div>
                    <span className="text-[11px] font-mono-tabular font-bold shrink-0">
                      {filterState.onlyBookmarks ? 'ON' : 'OFF'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onUpdateFilterState({ onlyWeakWords: !filterState.onlyWeakWords })}
                    className={`min-h-[56px] p-3 rounded-xl border text-left transition-colors flex items-center justify-between gap-2 cursor-pointer ${
                      filterState.onlyWeakWords
                        ? 'border-amber-500 bg-amber-50/80 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200'
                        : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:border-slate-300'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-bold flex items-center gap-1.5">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">취약 단어만</span>
                      </div>
                      <div className="text-[11px] opacity-75 font-mono-tabular truncate">
                        {weakStats.totalWeakCount.toLocaleString()}개 대상
                      </div>
                    </div>
                    <span className="text-[11px] font-mono-tabular font-bold shrink-0">
                      {filterState.onlyWeakWords ? 'ON' : 'OFF'}
                    </span>
                  </button>
                </div>
              </section>

              {/* Mastery Filter */}
              <section className="space-y-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <h3 className="text-xs font-bold text-slate-500 dark:text-slate-400">
                  암기 단계 필터
                </h3>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: 'all' as const, label: '전체 보기', count: vocabList.length },
                    { id: 0 as const, label: '0단계 · 미암기', count: masteryCounts.lvl0 },
                    { id: 1 as const, label: '1단계 · 학습중', count: masteryCounts.lvl1 },
                    { id: 2 as const, label: '2단계 · 완벽암기', count: masteryCounts.lvl2 },
                  ].map((opt) => {
                    const active = filterState.masteryFilter === opt.id;
                    return (
                      <button
                        key={String(opt.id)}
                        type="button"
                        onClick={() => onUpdateFilterState({ masteryFilter: opt.id })}
                        className={`min-h-[44px] px-3 py-2 rounded-xl border text-xs font-semibold flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                          active
                            ? 'border-indigo-500 bg-indigo-600 text-white'
                            : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:border-slate-300'
                        }`}
                      >
                        <span className="truncate">{opt.label}</span>
                        <span className="text-[11px] font-mono-tabular opacity-85 shrink-0">
                          {opt.count.toLocaleString()}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* Sort Order */}
              <section className="space-y-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-slate-500 dark:text-slate-400">
                    카드 정렬 방식
                  </h3>
                  {filterState.sortOrder === 'random' && onReshuffleOrder && (
                    <button
                      type="button"
                      onClick={onReshuffleOrder}
                      className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline inline-flex items-center gap-1 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>다시 섞기</span>
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => onUpdateFilterState({ sortOrder: 'random' })}
                    className={`min-h-[44px] px-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer ${
                      filterState.sortOrder === 'random'
                        ? 'border-indigo-500 bg-indigo-600 text-white'
                        : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <Shuffle className="w-3.5 h-3.5 shrink-0" />
                    <span>랜덤 섞기</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onUpdateFilterState({ sortOrder: 'sequential' })}
                    className={`min-h-[44px] px-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer ${
                      filterState.sortOrder === 'sequential'
                        ? 'border-indigo-500 bg-indigo-600 text-white'
                        : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <BookOpen className="w-3.5 h-3.5 shrink-0" />
                    <span>A-Z 순차 정렬</span>
                  </button>
                </div>
              </section>

              {/* Starting Alphabet A-Z Grid */}
              <section className="space-y-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-slate-500 dark:text-slate-400">
                    시작 알파벳 (A–Z)
                  </h3>
                  {filterState.selectedAlphabet !== 'ALL' && (
                    <button
                      type="button"
                      onClick={() => handleSelectAlphabet('ALL')}
                      className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                    >
                      전체 보기
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-7 gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleSelectAlphabet('ALL')}
                    className={`min-h-[38px] col-span-2 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                      filterState.selectedAlphabet === 'ALL'
                        ? 'border-indigo-500 bg-indigo-600 text-white'
                        : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    전체
                  </button>
                  {ALPHABETS.map((letter) => {
                    const count = alphabetCounts[letter] || 0;
                    const active = filterState.selectedAlphabet === letter;
                    return (
                      <button
                        key={letter}
                        type="button"
                        disabled={count === 0}
                        onClick={() => handleSelectAlphabet(letter)}
                        title={`${letter}로 시작 (${count}개)`}
                        className={`min-h-[38px] rounded-lg text-xs font-bold border transition-colors ${
                          active
                            ? 'border-indigo-500 bg-indigo-600 text-white cursor-pointer'
                            : count > 0
                            ? 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-indigo-400 cursor-pointer'
                            : 'border-transparent bg-slate-100/50 dark:bg-slate-800/30 text-slate-300 dark:text-slate-700 cursor-not-allowed'
                        }`}
                      >
                        {letter}
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* Quick Launch Actions */}
              {showQuickLaunchActions &&
                (onOpenFilteredVocabList ||
                  onOpenNotebookWithFilter ||
                  onStartDictationWithFilter ||
                  onStartWeakWordDeck) && (
                  <section className="space-y-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                    <h3 className="text-xs font-bold text-slate-500 dark:text-slate-400">
                      선택한 덱으로 바로 학습
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {onOpenFilteredVocabList && (
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onOpenFilteredVocabList();
                          }}
                          className="min-h-[44px] px-3.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-950 text-xs font-semibold flex items-center justify-center gap-1.5 hover:opacity-90 cursor-pointer"
                        >
                          <BookOpen className="w-4 h-4 shrink-0" />
                          <span>단어장에서 보기</span>
                        </button>
                      )}
                      {onOpenNotebookWithFilter && (
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onOpenNotebookWithFilter();
                          }}
                          className="min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 text-xs font-semibold flex items-center justify-center gap-1.5 hover:border-indigo-400 cursor-pointer"
                        >
                          <BookOpen className="w-4 h-4 text-amber-600 shrink-0" />
                          <span>3D 수첩 넘기기</span>
                        </button>
                      )}
                      {onStartDictationWithFilter && (
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onStartDictationWithFilter();
                          }}
                          className="min-h-[44px] px-3.5 rounded-xl border border-indigo-200 dark:border-indigo-800 bg-indigo-50/70 dark:bg-indigo-950/35 text-indigo-800 dark:text-indigo-200 text-xs font-semibold flex items-center justify-center gap-1.5 hover:bg-indigo-100/70 cursor-pointer"
                        >
                          <Ear className="w-4 h-4 shrink-0" />
                          <span>96k 듣기 받아쓰기</span>
                        </button>
                      )}
                      {onStartWeakWordDeck && (
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onStartWeakWordDeck();
                          }}
                          className="min-h-[44px] px-3.5 rounded-xl border border-amber-300 dark:border-amber-700 bg-amber-50/70 dark:bg-amber-950/30 text-amber-900 dark:text-amber-200 text-xs font-semibold flex items-center justify-center gap-1.5 hover:bg-amber-100/60 cursor-pointer"
                        >
                          <AlertCircle className="w-4 h-4 shrink-0" />
                          <span>취약 단어 집중 복습</span>
                        </button>
                      )}
                    </div>
                  </section>
                )}
            </>
          )}

          {activeTab === 'audio' && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h3 className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                      <Gauge className="w-4 h-4 text-indigo-500" />
                      <span>기본 발음 속도</span>
                    </h3>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      단어·문장 학습 및 퀴즈 전반에 적용됩니다.
                    </p>
                  </div>
                  <span className="text-xs font-bold font-mono-tabular px-2.5 py-1 rounded-lg bg-indigo-600 text-white">
                    {audioSettings.speed.toFixed(2)}x
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      speechService.setSpeed(
                        Math.max(0.5, Math.round((audioSettings.speed - 0.05) * 100) / 100)
                      )
                    }
                    className="min-w-[36px] min-h-[36px] rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-bold text-xs cursor-pointer"
                  >
                    -
                  </button>
                  <input
                    type="range"
                    min="0.5"
                    max="1.5"
                    step="0.05"
                    value={audioSettings.speed}
                    onChange={(e) => speechService.setSpeed(parseFloat(e.target.value))}
                    className="flex-1 h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      speechService.setSpeed(
                        Math.min(1.5, Math.round((audioSettings.speed + 0.05) * 100) / 100)
                      )
                    }
                    className="min-w-[36px] min-h-[36px] rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-bold text-xs cursor-pointer"
                  >
                    +
                  </button>
                </div>

                <div className="grid grid-cols-4 sm:grid-cols-7 gap-1">
                  {[0.5, 0.7, 0.8, 0.9, 1.0, 1.25, 1.5].map((s) => {
                    const isSelected = Math.abs(audioSettings.speed - s) < 0.03;
                    return (
                      <button
                        key={s}
                        type="button"
                        onClick={() => speechService.setSpeed(s)}
                        className={`min-h-[36px] rounded-lg text-[11px] font-mono-tabular font-semibold border transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-indigo-600 text-white border-indigo-500'
                            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        {s}x
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="button"
                onClick={handleTestPlay}
                disabled={isTestingSpeech}
                className="w-full min-h-[44px] px-4 rounded-xl border border-indigo-200 dark:border-indigo-800 bg-indigo-50/70 dark:bg-indigo-950/30 text-indigo-700 dark:text-indigo-300 font-semibold text-xs flex items-center justify-center gap-2 hover:bg-indigo-100/70 cursor-pointer"
              >
                <Volume2 className="w-4 h-4 shrink-0" />
                <span>
                  {isTestingSpeech ? '현재 속도로 발음 재생 중...' : '현재 속도로 예시 발음 듣기'}
                </span>
              </button>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 space-y-2">
                  <div className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                    <Volume2 className="w-3.5 h-3.5 text-amber-500" />
                    <span>한글 뜻 자동 읽기</span>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={() => speechService.updateSettings({ readKorean: true })}
                      className={`min-h-[38px] rounded-lg text-xs font-semibold border cursor-pointer ${
                        audioSettings.readKorean
                          ? 'bg-indigo-600 text-white border-indigo-500'
                          : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      한글 함께
                    </button>
                    <button
                      type="button"
                      onClick={() => speechService.updateSettings({ readKorean: false })}
                      className={`min-h-[38px] rounded-lg text-xs font-semibold border cursor-pointer ${
                        !audioSettings.readKorean
                          ? 'bg-indigo-600 text-white border-indigo-500'
                          : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      영어만
                    </button>
                  </div>
                </div>

                <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 space-y-2">
                  <div className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center justify-between">
                    <span className="flex items-center gap-1.5">
                      <Music className="w-3.5 h-3.5 text-indigo-500" />
                      <span>음성 높낮이</span>
                    </span>
                    <span className="font-mono-tabular text-[11px] text-slate-500">
                      {audioSettings.pitch}x
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-1">
                    {[
                      { value: 0.85, label: '차분' },
                      { value: 1.0, label: '기본' },
                      { value: 1.15, label: '경쾌' },
                    ].map((p) => (
                      <button
                        key={p.value}
                        type="button"
                        onClick={() => speechService.updateSettings({ pitch: p.value })}
                        className={`min-h-[38px] rounded-lg text-xs font-semibold border cursor-pointer ${
                          Math.abs(audioSettings.pitch - p.value) < 0.05
                            ? 'bg-indigo-600 text-white border-indigo-500'
                            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 space-y-2">
                  <div className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-emerald-500" />
                    <span>반복 간격 ({audioSettings.repeatDelay}초)</span>
                  </div>
                  <div className="grid grid-cols-4 gap-1">
                    {[0.5, 1.0, 1.5, 2.0].map((d) => (
                      <button
                        key={d}
                        type="button"
                        onClick={() => speechService.updateSettings({ repeatDelay: d })}
                        className={`min-h-[38px] rounded-lg text-[11px] font-semibold border cursor-pointer ${
                          audioSettings.repeatDelay === d
                            ? 'bg-indigo-600 text-white border-indigo-500'
                            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        {d}초
                      </button>
                    ))}
                  </div>
                </div>

                <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 space-y-2">
                  <div className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                    <RotateCcw className="w-3.5 h-3.5 text-emerald-500" />
                    <span>
                      반복 횟수 ({audioSettings.maxRepeatCount === 0 ? '무한' : `${audioSettings.maxRepeatCount}회`})
                    </span>
                  </div>
                  <div className="grid grid-cols-4 gap-1">
                    {[
                      { value: 1, label: '1회' },
                      { value: 3, label: '3회' },
                      { value: 5, label: '5회' },
                      { value: 0, label: '무한' },
                    ].map((item) => (
                      <button
                        key={item.value}
                        type="button"
                        onClick={() => speechService.updateSettings({ maxRepeatCount: item.value })}
                        className={`min-h-[38px] rounded-lg text-[11px] font-semibold border cursor-pointer ${
                          audioSettings.maxRepeatCount === item.value
                            ? 'bg-indigo-600 text-white border-indigo-500'
                            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* 5분 휴식 알림음 볼륨 */}
              <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <Bell className="w-4 h-4 text-emerald-500" />
                    <span>5분 휴식 알림음 볼륨</span>
                  </span>
                  <span className="text-xs font-mono-tabular font-bold text-slate-600 dark:text-slate-300">
                    {Math.round((audioSettings.breakChimeVolume ?? 0.7) * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={audioSettings.breakChimeVolume ?? 0.7}
                  onChange={(e) =>
                    speechService.updateSettings({ breakChimeVolume: parseFloat(e.target.value) })
                  }
                  className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                />
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => playBreakStartChime(audioSettings.breakChimeVolume ?? 0.7)}
                    className="min-h-[40px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
                  >
                    시작 알림음 듣기
                  </button>
                  <button
                    type="button"
                    onClick={() => playBreakEndChime(audioSettings.breakChimeVolume ?? 0.7)}
                    className="min-h-[40px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
                  >
                    종료 알림음 듣기
                  </button>
                </div>
              </div>

              <VoiceSelectorPanel
                selectedVoiceURI={audioSettings.voiceURI}
                onSelectVoice={(voiceURI) => speechService.updateSettings({ voiceURI })}
                rankedOsVoices={rankedOsVoices}
              />
            </div>
          )}

          {activeTab === 'startup' && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 flex items-center justify-between gap-3">
                <div>
                  <h3 className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <Shuffle className="w-4 h-4 text-amber-500" />
                    <span>앱 시작 시 랜덤 모드 자동 실행</span>
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                    접속할 때마다 선택한 범위의 학습 모드를 바로 시작합니다.
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={startupRandomConfig.enabled}
                  onClick={() =>
                    handleUpdateStartupConfig({ enabled: !startupRandomConfig.enabled })
                  }
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                    startupRandomConfig.enabled ? 'bg-indigo-600' : 'bg-slate-300 dark:bg-slate-700'
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition ${
                      startupRandomConfig.enabled ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              <div className="space-y-2">
                <h3 className="text-xs font-bold text-slate-500 dark:text-slate-400">
                  랜덤 실행 범위
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {[
                    { id: 'all', label: '전체 모드 랜덤', desc: '모든 게임, 퀴즈, DB 탐색' },
                    { id: 'games', label: '단어·문장 게임', desc: '리콜, 매칭, 스펠링 등' },
                    { id: 'sentences', label: '문장 전용 게임', desc: '어순, 빈칸, 스피드 퀴즈' },
                    { id: 'quiz', label: '퀴즈 & 플래시카드', desc: '4지선다, 플래시카드, 철자' },
                    { id: 'daily', label: '일일 루틴 & DB', desc: '오늘의 단어, 3,000 DB' },
                  ].map((opt) => {
                    const active = startupRandomConfig.scope === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() =>
                          handleUpdateStartupConfig({ scope: opt.id as RandomScope })
                        }
                        className={`min-h-[56px] p-3 rounded-xl border text-left flex flex-col justify-between transition-colors cursor-pointer ${
                          active
                            ? 'border-indigo-500 bg-indigo-50/70 dark:bg-indigo-950/35 text-slate-900 dark:text-white'
                            : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold">{opt.label}</span>
                          {active && <Check className="w-3.5 h-3.5 text-indigo-600 shrink-0" />}
                        </div>
                        <span className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                          {opt.desc}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {onTriggerRandomLaunch && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onTriggerRandomLaunch(
                      startupRandomConfig.enabled ? startupRandomConfig.scope : 'all'
                    );
                  }}
                  className="w-full min-h-[44px] px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4 shrink-0" />
                  <span>지금 무작위 모드 1회 실행하기</span>
                </button>
              )}
            </div>
          )}

          {activeTab === 'backup' && (
            <div className="space-y-4">
              <div>
                <h3 className="text-xs font-bold text-slate-900 dark:text-white">
                  데이터 백업 및 파일 복원
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  단어·문장·암기 상태를 JSON 또는 CSV 파일로 저장하고 불러올 수 있습니다.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {onExportData && (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        onExportData('csv');
                        onClose();
                      }}
                      className="min-h-[68px] p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-indigo-400 text-left flex flex-col justify-between cursor-pointer"
                    >
                      <Download className="w-4 h-4 text-emerald-600" />
                      <div>
                        <div className="text-xs font-bold text-slate-900 dark:text-white">
                          CSV 내보내기
                        </div>
                        <div className="text-[11px] text-slate-500">표·스프레드시트용</div>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        onExportData('json');
                        onClose();
                      }}
                      className="min-h-[68px] p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-indigo-400 text-left flex flex-col justify-between cursor-pointer"
                    >
                      <Download className="w-4 h-4 text-indigo-600" />
                      <div>
                        <div className="text-xs font-bold text-slate-900 dark:text-white">
                          JSON 백업
                        </div>
                        <div className="text-[11px] text-slate-500">전체 데이터 보관</div>
                      </div>
                    </button>
                  </>
                )}

                {onTriggerImport && (
                  <button
                    type="button"
                    onClick={() => {
                      onTriggerImport();
                      onClose();
                    }}
                    className="min-h-[68px] p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-indigo-400 text-left flex flex-col justify-between cursor-pointer"
                  >
                    <Upload className="w-4 h-4 text-amber-600" />
                    <div>
                      <div className="text-xs font-bold text-slate-900 dark:text-white">
                        파일 불러오기
                      </div>
                      <div className="text-[11px] text-slate-500">JSON · CSV 복원</div>
                    </div>
                  </button>
                )}
              </div>

              {onOpenJsonBackup && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenJsonBackup();
                  }}
                  className="w-full min-h-[44px] px-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 hover:border-indigo-400 text-xs font-semibold text-slate-800 dark:text-slate-100 flex items-center justify-center gap-2 cursor-pointer"
                >
                  <HardDrive className="w-4 h-4 text-indigo-500" />
                  <span>저장소 · 폴더 동기화 백업 관리자 열기</span>
                </button>
              )}
            </div>
          )}
        </div>

        {/* Drawer Footer */}
        <div className="px-5 py-3.5 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2 shrink-0">
          <button
            type="button"
            onClick={onResetFilters}
            className="min-h-[44px] px-4 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap cursor-pointer"
          >
            필터 초기화
          </button>
          <button
            type="button"
            onClick={onClose}
            className="flex-1 min-h-[44px] px-5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold whitespace-nowrap cursor-pointer"
          >
            적용 완료 ({matchedVocab.length.toLocaleString()}개)
          </button>
        </div>
      </div>
    </div>
  );
};

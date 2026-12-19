import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  X,
  Volume2,
  Mic,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  RotateCcw,
  Shuffle,
  Sparkles,
} from 'lucide-react';
import { VocabItem } from '../types';
import { speechService } from '../services/speechService';
import { playSfx } from '../services/sfxEngine';
import { formatEduVocabMeaning, formatEduSentenceMeaning } from '../utils/meaningUtils';
import { recordWordExplored } from '../services/habitQuestService';
import { isWeakVocabItem, getWeakWordReasonLabel } from '../services/srsEngineService';
import { BatonTrackedText } from './BatonTrackedText';
import {
  NOTEBOOK_CANCEL_SPRING,
  NOTEBOOK_COMMIT_SPRING,
  SpringConfig,
  clampPageIndex,
  computePageLighting,
  computePageTurnProgress,
  computeRubberBandResistance,
  getPaperStackDepth,
  shouldCommitPageTurn,
  stepPageSpring,
} from '../utils/notebookTurnUtils';

const AUTO_PLAY_STORAGE_KEY = 'wordloop_notebook_autoplay_v1';
const SPRING_MAX_DURATION_MS = 1100;

interface TurnState {
  direction: 'next' | 'prev' | 'edge-next' | 'edge-prev';
  /** 0 = initial resting state, 1 = fully turned past spine (may briefly overshoot during settle) */
  progress: number;
  phase: 'dragging' | 'animating';
  commitTarget: 'next' | 'prev' | 'stay';
  /** Normalized vertical grab offset in [-1 (top edge), 1 (bottom edge)] for corner peel tilt */
  grabOffsetY: number;
}

interface DragTracker {
  pointerId: number;
  startX: number;
  startY: number;
  grabOffsetY: number;
  lastX: number;
  lastTime: number;
  velocityX: number;
  active: boolean;
  pageWidth: number;
}

export interface NotebookFlashcardModalProps {
  isOpen: boolean;
  items: VocabItem[];
  initialIndex?: number;
  initialHideMeanings?: boolean;
  showEduTag?: boolean;
  activeLoopItemId: string | null;
  onClose: () => void;
  onToggleBookmark: (id: string) => void;
  onChangeMastery?: (id: string, level: 0 | 1 | 2) => void;
  onOpenPronunciationModal: (text: string) => void;
  onOpenAIExplain?: (text: string) => void;
}

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

interface SpiralRingsProps {
  count?: number;
}

const SpiralRings: React.FC<SpiralRingsProps> = React.memo(({ count = 11 }) => {
  const rings = useMemo(() => Array.from({ length: count }, (_, idx) => idx), [count]);
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute left-0 top-6 bottom-6 z-30 flex flex-col justify-between w-7 -translate-x-2"
    >
      {rings.map((idx) => (
        <div key={idx} className="relative flex items-center">
          {/* Metallic coil loop curving over the spine */}
          <div
            className="h-2.5 w-6 rounded-full border border-stone-600/80 shadow-[0_2px_3px_rgba(0,0,0,0.45)]"
            style={{
              background:
                'linear-gradient(180deg, #e7e5e4 0%, #a8a29e 42%, #44403c 78%, #d6d3d1 100%)',
            }}
          />
          {/* Punched hole shadow in paper margin */}
          <div className="h-3 w-3 -ml-1.5 rounded-full bg-stone-800/85 shadow-[inset_0_1px_2px_rgba(0,0,0,0.8)] ring-1 ring-stone-300/60" />
        </div>
      ))}
    </div>
  );
});

interface NotebookPageContentProps {
  item: VocabItem;
  pageNumber: number;
  totalPages: number;
  hideMeaning: boolean;
  isMeaningRevealed: boolean;
  showEduTag: boolean;
  isLooping: boolean;
  isInteractive: boolean;
  onRevealMeaning?: () => void;
  onToggleBookmark?: (id: string) => void;
  onChangeMastery?: (id: string, level: 0 | 1 | 2) => void;
  onOpenPronunciationModal?: (text: string) => void;
  onOpenAIExplain?: (text: string) => void;
  onCurlNext?: () => void;
  canGoNext?: boolean;
}

const NotebookPageContent: React.FC<NotebookPageContentProps> = React.memo(
  ({
    item,
    pageNumber,
    totalPages,
    hideMeaning,
    isMeaningRevealed,
    showEduTag,
    isLooping,
    isInteractive,
    onRevealMeaning,
    onToggleBookmark,
    onChangeMastery,
    onOpenPronunciationModal,
    onOpenAIExplain,
    onCurlNext,
    canGoNext = false,
  }) => {
    const level = item.masteryLevel ?? (item.isLearned ? 2 : 0);
    const meaningVisible = !hideMeaning || isMeaningRevealed;
    const isWeak = isWeakVocabItem(item);
    const weakReason = isWeak ? getWeakWordReasonLabel(item) : '';

    const formattedMeaning = useMemo(
      () => formatEduVocabMeaning(item.meaning, showEduTag),
      [item.meaning, showEduTag]
    );
    const formattedSentenceMeaning = useMemo(
      () => formatEduSentenceMeaning(item.sentenceMeaning, showEduTag),
      [item.sentenceMeaning, showEduTag]
    );

    const handleWordAudio = (e: React.MouseEvent) => {
      e.stopPropagation();
      recordWordExplored();
      speechService.speakOnce(item.word, 'en-US', undefined, {
        sourceId: `nb-word-${item.id}`,
      });
    };

    const handleSentenceAudio = (e: React.MouseEvent) => {
      e.stopPropagation();
      speechService.speakOnce(item.sentence, 'en-US', undefined, {
        sourceId: `nb-sentence-${item.id}`,
      });
    };

    const handleToggleLoop = (e: React.MouseEvent) => {
      e.stopPropagation();
      if (isLooping) {
        speechService.stop();
      } else {
        recordWordExplored();
        speechService.playItem(item.id, item.word, formattedMeaning);
      }
    };

    return (
      <div className="wl-notebook-paper relative flex h-full w-full flex-col justify-between overflow-hidden rounded-r-2xl rounded-l-md pl-14 pr-5 py-5 sm:pl-16 sm:pr-9 sm:py-7 select-none">
        {/* Top-right silk bookmark ribbon */}
        {isInteractive && onToggleBookmark && (
          <button
            type="button"
            data-no-flip="true"
            onClick={(e) => {
              e.stopPropagation();
              playSfx(item.isBookmarked ? 'bookmark_off' : 'bookmark_on');
              onToggleBookmark(item.id);
            }}
            aria-label={item.isBookmarked ? '북마크 해제' : '북마크 추가'}
            title={item.isBookmarked ? '북마크 해제' : '북마크 추가'}
            className={`absolute right-5 top-0 z-20 flex h-12 w-8 items-end justify-center pb-2.5 transition-all cursor-pointer ${
              item.isBookmarked
                ? 'bg-rose-700 text-amber-100 shadow-md translate-y-0'
                : 'bg-stone-300/70 text-stone-600 hover:bg-rose-700/80 hover:text-amber-50 -translate-y-1.5 hover:translate-y-0'
            }`}
            style={{
              clipPath: 'polygon(0 0, 100% 0, 100% 100%, 50% 80%, 0 100%)',
            }}
          >
            <Bookmark className={`h-3.5 w-3.5 ${item.isBookmarked ? 'fill-current' : ''}`} />
          </button>
        )}

        {/* Quiet unboxed notebook header metadata */}
        <header className="flex flex-wrap items-center gap-x-2 gap-y-1 pr-10 text-xs font-medium text-stone-600 border-b border-stone-400/35 pb-2.5">
          <span className="font-mono-tabular font-semibold text-stone-700">
            No. {String(pageNumber).padStart(String(Math.max(3, String(totalPages).length)).length, '0')}
          </span>
          <span aria-hidden="true" className="text-stone-400">·</span>
          <span>{item.partOfSpeech}</span>
          {item.categoryId && (
            <>
              <span aria-hidden="true" className="text-stone-400">·</span>
              <span className="capitalize">{item.categoryId}</span>
            </>
          )}
          {weakReason && (
            <>
              <span aria-hidden="true" className="text-stone-400">·</span>
              <span className="font-semibold text-amber-800">{weakReason}</span>
            </>
          )}
        </header>

        {/* Central Focal Area: Headword + Meaning + Example Sentence */}
        <div className="my-auto flex flex-col justify-center gap-5 py-4 overflow-y-auto no-scrollbar">
          {/* English Headword & IPA */}
          <div className="space-y-1.5">
            <h2
              data-no-flip="true"
              className="font-display text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-stone-900 leading-tight break-words"
            >
              {isInteractive ? (
                <BatonTrackedText
                  text={item.word}
                  sourceIds={[item.id, `nb-word-${item.id}`]}
                  surface="auto"
                  activeWordClassName="px-1 -mx-0.5 bg-amber-300/90 text-stone-950 font-extrabold ring-1 ring-amber-700/60"
                  pastWordClassName="text-stone-900"
                  upcomingWordClassName="text-stone-600"
                  onWordClick={(charIdx) =>
                    speechService.playItemFromChar(item.id, item.word, charIdx, formattedMeaning)
                  }
                />
              ) : (
                item.word
              )}
            </h2>
            {item.ipa && (
              <p className="font-mono text-sm sm:text-base text-stone-600 tracking-wide">
                {item.ipa}
              </p>
            )}
          </div>

          {/* Primary Audio Action Row (clean single-line controls) */}
          <div data-no-flip="true" className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleWordAudio}
              className="min-h-[42px] px-4 rounded-xl bg-stone-900 hover:bg-stone-800 text-amber-50 text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 shadow-sm active:scale-95 transition-all cursor-pointer"
            >
              <Volume2 className="h-4 w-4" />
              <span>발음 듣기</span>
            </button>
            <button
              type="button"
              onClick={handleToggleLoop}
              className={`min-h-[42px] px-3.5 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 border transition-all active:scale-95 cursor-pointer ${
                isLooping
                  ? 'bg-emerald-800 text-emerald-50 border-emerald-900 shadow-sm'
                  : 'bg-amber-50/70 hover:bg-amber-100/90 text-stone-800 border-stone-400/50'
              }`}
            >
              <RotateCcw className={`h-4 w-4 ${isLooping ? 'animate-spin' : ''}`} style={isLooping ? { animationDuration: '3s' } : undefined} />
              <span>{isLooping ? '반복 중' : '반복'}</span>
            </button>
            {isInteractive && onOpenPronunciationModal && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onOpenPronunciationModal(item.word);
                }}
                className="min-h-[42px] px-3.5 rounded-xl bg-amber-50/70 hover:bg-amber-100/90 text-stone-800 border border-stone-400/50 text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 active:scale-95 transition-all cursor-pointer"
              >
                <Mic className="h-4 w-4 text-rose-700" />
                <span>말하기</span>
              </button>
            )}
            {isInteractive && onOpenAIExplain && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onOpenAIExplain(item.word);
                }}
                className="min-h-[42px] px-3.5 rounded-xl bg-amber-50/70 hover:bg-amber-100/90 text-stone-800 border border-stone-400/50 text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 active:scale-95 transition-all cursor-pointer"
              >
                <Sparkles className="h-4 w-4 text-indigo-700" />
                <span>해설</span>
              </button>
            )}
          </div>

          {/* Meaning Section (supports memorization cover flip!) */}
          <div className="pt-2 border-t border-stone-400/35">
            {meaningVisible ? (
              <button
                type="button"
                data-no-flip="true"
                onClick={(e) => {
                  e.stopPropagation();
                  if (hideMeaning && onRevealMeaning) {
                    playSfx('card_flip');
                    onRevealMeaning();
                  }
                }}
                className="text-left w-full cursor-pointer"
              >
                <p className="text-xl sm:text-2xl font-bold text-teal-900 leading-snug">
                  {formattedMeaning}
                </p>
              </button>
            ) : (
              <button
                type="button"
                data-no-flip="true"
                onClick={(e) => {
                  e.stopPropagation();
                  playSfx('card_flip');
                  onRevealMeaning?.();
                }}
                className="w-full min-h-[52px] rounded-xl border border-dashed border-stone-500/60 bg-stone-200/75 hover:bg-stone-300/70 px-4 py-3 text-left flex items-center justify-between text-sm font-semibold text-stone-700 transition-colors cursor-pointer"
              >
                <span>뜻 가림막 걷어내기</span>
                <Eye className="h-4 w-4 text-stone-600 shrink-0" />
              </button>
            )}
          </div>

          {/* Example Sentence Section */}
          <div className="space-y-1.5 pt-2 border-t border-stone-400/30">
            <div className="flex items-start justify-between gap-2">
              <p
                data-no-flip="true"
                className="text-base sm:text-lg font-medium text-stone-800 leading-relaxed"
              >
                {isInteractive ? (
                  <BatonTrackedText
                    text={item.sentence}
                    sourceIds={[`${item.id}-sentence`, `nb-sentence-${item.id}`]}
                    surface="auto"
                    activeWordClassName="px-1 -mx-0.5 bg-amber-300/85 text-stone-950 font-bold ring-1 ring-amber-700/55"
                    pastWordClassName="text-stone-900"
                    upcomingWordClassName="text-stone-600"
                    quoteWrap
                    onWordClick={(charIdx) =>
                      speechService.playItemFromChar(
                        `${item.id}-sentence`,
                        item.sentence,
                        charIdx,
                        formattedSentenceMeaning
                      )
                    }
                  />
                ) : (
                  `"${item.sentence}"`
                )}
              </p>
              <button
                type="button"
                data-no-flip="true"
                onClick={handleSentenceAudio}
                aria-label="예문 듣기"
                title="예문 듣기"
                className="shrink-0 min-h-[40px] min-w-[40px] rounded-xl bg-stone-900/10 hover:bg-stone-900/20 text-stone-800 inline-flex items-center justify-center transition-colors cursor-pointer"
              >
                <Volume2 className="h-4 w-4" />
              </button>
            </div>
            {meaningVisible && (
              <p className="text-sm text-stone-600 leading-relaxed">
                {formattedSentenceMeaning}
              </p>
            )}
          </div>

          {item.tip && (
            <p className="text-xs sm:text-sm text-amber-900/90 leading-relaxed pt-1">
              메모: {item.tip}
            </p>
          )}
        </div>

        {/* Footer: Mastery Ink Stamps & Subtle Swipe Hint */}
        <footer
          data-no-flip="true"
          className="flex flex-wrap items-center justify-between gap-2 border-t border-stone-400/35 pt-3 pr-10"
        >
          <div className="inline-flex items-center gap-1 rounded-xl bg-stone-900/8 p-1">
            {([0, 1, 2] as const).map((step) => {
              const label = step === 0 ? '미암기' : step === 1 ? '학습중' : '완벽암기';
              const activeCls =
                step === 0
                  ? 'bg-rose-700 text-rose-50 shadow-sm'
                  : step === 1
                  ? 'bg-amber-700 text-amber-50 shadow-sm'
                  : 'bg-emerald-800 text-emerald-50 shadow-sm';
              return (
                <button
                  key={step}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    playSfx('mastery_step', { step });
                    onChangeMastery?.(item.id, step);
                  }}
                  className={`min-h-[38px] px-3 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    level === step
                      ? activeCls
                      : 'text-stone-700 hover:bg-stone-900/10'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          <span className="text-[11px] font-medium text-stone-500 hidden sm:inline">
            {canGoNext ? '왼쪽으로 밀어 다음 장 넘기기' : '마지막 장'}
          </span>
        </footer>

        {/* Bottom-right realistic dog-ear page corner curl button */}
        {isInteractive && canGoNext && onCurlNext && (
          <button
            type="button"
            data-no-flip="true"
            onClick={(e) => {
              e.stopPropagation();
              onCurlNext();
            }}
            aria-label="페이지 모서리 눌러 다음 장 넘기기"
            title="다음 장으로 넘기기"
            className="group/curl absolute bottom-0 right-0 z-20 h-12 w-12 cursor-pointer overflow-hidden rounded-br-2xl"
          >
            {/* Under-corner shadow revealing next page hint */}
            <div
              className="absolute bottom-0 right-0 h-full w-full transition-transform duration-200 group-hover/curl:scale-110 origin-bottom-right"
              style={{
                background:
                  'linear-gradient(135deg, transparent 49%, rgba(87, 67, 42, 0.28) 50%, #e7dac0 56%, #f5ebd6 100%)',
                boxShadow: '-3px -3px 8px rgba(0, 0, 0, 0.16)',
              }}
            />
          </button>
        )}
      </div>
    );
  }
);

export const NotebookFlashcardModal: React.FC<NotebookFlashcardModalProps> = ({
  isOpen,
  items,
  initialIndex = 0,
  initialHideMeanings = false,
  showEduTag = false,
  activeLoopItemId,
  onClose,
  onToggleBookmark,
  onChangeMastery,
  onOpenPronunciationModal,
  onOpenAIExplain,
}) => {
  const [currentIndex, setCurrentIndex] = useState<number>(() =>
    clampPageIndex(initialIndex, items.length)
  );
  const [hideMeanings, setHideMeanings] = useState<boolean>(initialHideMeanings);
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const [autoPlaySpeech, setAutoPlaySpeech] = useState<boolean>(() => {
    try {
      return localStorage.getItem(AUTO_PLAY_STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [turnState, setTurnState] = useState<TurnState | null>(null);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<DragTracker | null>(null);
  const springRafRef = useRef<number | null>(null);
  const springLastTimeRef = useRef<number>(0);
  const springStartTimeRef = useRef<number>(0);
  const springMotionRef = useRef<{ value: number; velocity: number }>({ value: 0, velocity: 0 });
  const mountedRef = useRef<boolean>(true);

  const cancelSpring = useCallback(() => {
    if (springRafRef.current !== null) {
      window.cancelAnimationFrame(springRafRef.current);
      springRafRef.current = null;
    }
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      cancelSpring();
    };
  }, [cancelSpring]);

  // Re-sync starting card only when the modal opens or target initialIndex changes
  const itemsLengthRef = useRef<number>(items.length);
  itemsLengthRef.current = items.length;
  useEffect(() => {
    if (!isOpen) return;
    setCurrentIndex(clampPageIndex(initialIndex, itemsLengthRef.current));
    setHideMeanings(initialHideMeanings);
    setRevealedIds({});
    setTurnState(null);
  }, [isOpen, initialIndex, initialHideMeanings]);

  // Keep currentIndex valid if filters shrink `items` while open
  useEffect(() => {
    if (items.length === 0) return;
    setCurrentIndex((prev) => clampPageIndex(prev, items.length));
  }, [items.length]);

  // Lock page background scroll while notebook is open
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen]);

  const safeIndex = clampPageIndex(currentIndex, items.length);
  const currentItem = items[safeIndex] || null;
  const nextItem = safeIndex + 1 < items.length ? items[safeIndex + 1] : null;
  const prevItem = safeIndex - 1 >= 0 ? items[safeIndex - 1] : null;

  const canGoNext = nextItem !== null;
  const canGoPrev = prevItem !== null;
  const stackDepth = getPaperStackDepth(items.length - 1 - safeIndex);

  const speakWordIfEnabled = useCallback(
    (item: VocabItem | null) => {
      if (!item || !autoPlaySpeech) return;
      speechService.speakOnce(item.word, 'en-US', undefined, {
        sourceId: `nb-word-${item.id}`,
      });
    },
    [autoPlaySpeech]
  );

  // Pre-warm Studio Neural audio for the current example sentence and next notebook page
  useEffect(() => {
    if (!isOpen || !currentItem) return;
    const timer = setTimeout(() => {
      if (currentItem.sentence) {
        speechService.prefetchNeuralAudio(currentItem.sentence, 'en-US');
      }
      if (nextItem?.word) {
        speechService.prefetchNeuralAudio(nextItem.word, 'en-US');
      }
    }, 180);
    return () => clearTimeout(timer);
  }, [isOpen, currentItem, nextItem]);

  const finishTurn = useCallback(
    (target: 'next' | 'prev' | 'stay') => {
      cancelSpring();
      if (!mountedRef.current) return;
      if (target === 'next' && safeIndex + 1 < items.length) {
        const landed = items[safeIndex + 1];
        setCurrentIndex(safeIndex + 1);
        setRevealedIds((prev) => {
          if (!currentItem || !prev[currentItem.id]) return prev;
          const next = { ...prev };
          delete next[currentItem.id];
          return next;
        });
        setTurnState(null);
        if (autoPlaySpeech) {
          speakWordIfEnabled(landed);
        }
      } else if (target === 'prev' && safeIndex - 1 >= 0) {
        const landed = items[safeIndex - 1];
        setCurrentIndex(safeIndex - 1);
        setRevealedIds((prev) => {
          if (!currentItem || !prev[currentItem.id]) return prev;
          const next = { ...prev };
          delete next[currentItem.id];
          return next;
        });
        setTurnState(null);
        if (autoPlaySpeech) {
          speakWordIfEnabled(landed);
        }
      } else {
        setTurnState(null);
      }
    },
    [autoPlaySpeech, cancelSpring, currentItem, items, safeIndex, speakWordIfEnabled]
  );

  const runSpringAnimation = useCallback(
    (params: {
      direction: 'next' | 'prev' | 'edge-next' | 'edge-prev';
      from: number;
      to: number;
      initialVelocity: number;
      commitTarget: 'next' | 'prev' | 'stay';
      grabOffsetY: number;
      config: SpringConfig;
    }) => {
      cancelSpring();
      springMotionRef.current = { value: params.from, velocity: params.initialVelocity };
      const now = performance.now();
      springStartTimeRef.current = now;
      springLastTimeRef.current = now;

      setTurnState({
        direction: params.direction,
        progress: params.from,
        phase: 'animating',
        commitTarget: params.commitTarget,
        grabOffsetY: params.grabOffsetY,
      });

      const tick = (frameTime: number) => {
        if (!mountedRef.current) return;
        const dt = (frameTime - springLastTimeRef.current) / 1000;
        springLastTimeRef.current = frameTime;

        const next = stepPageSpring(springMotionRef.current, params.to, dt, params.config);
        springMotionRef.current = { value: next.value, velocity: next.velocity };

        const timedOut = frameTime - springStartTimeRef.current >= SPRING_MAX_DURATION_MS;
        if (next.settled || timedOut) {
          finishTurn(params.commitTarget);
          return;
        }

        setTurnState({
          direction: params.direction,
          progress: next.value,
          phase: 'animating',
          commitTarget: params.commitTarget,
          grabOffsetY: params.grabOffsetY,
        });
        springRafRef.current = window.requestAnimationFrame(tick);
      };

      springRafRef.current = window.requestAnimationFrame(tick);
    },
    [cancelSpring, finishTurn]
  );

  const triggerPageTurn = useCallback(
    (direction: 'next' | 'prev', grabOffsetY: number = 0.28) => {
      if (turnState?.phase === 'animating') return;
      if (direction === 'next' && !canGoNext) {
        if (!prefersReducedMotion()) {
          runSpringAnimation({
            direction: 'edge-next',
            from: 0.045,
            to: 0,
            initialVelocity: 0.55,
            commitTarget: 'stay',
            grabOffsetY,
            config: NOTEBOOK_CANCEL_SPRING,
          });
        }
        return;
      }
      if (direction === 'prev' && !canGoPrev) {
        if (!prefersReducedMotion()) {
          runSpringAnimation({
            direction: 'edge-prev',
            from: 0.035,
            to: 0,
            initialVelocity: 0.4,
            commitTarget: 'stay',
            grabOffsetY,
            config: NOTEBOOK_CANCEL_SPRING,
          });
        }
        return;
      }

      if (!autoPlaySpeech) {
        speechService.stop();
      }
      playSfx('paper_flip');

      if (prefersReducedMotion()) {
        finishTurn(direction);
        return;
      }

      runSpringAnimation({
        direction,
        from: 0,
        to: 1,
        initialVelocity: 2.35,
        commitTarget: direction,
        grabOffsetY,
        config: NOTEBOOK_COMMIT_SPRING,
      });
    },
    [autoPlaySpeech, canGoNext, canGoPrev, finishTurn, runSpringAnimation, turnState?.phase]
  );

  const handleJumpRandom = useCallback(() => {
    if (items.length <= 1 || turnState?.phase === 'animating') return;
    cancelSpring();
    let nextIdx = safeIndex;
    for (let i = 0; i < 6 && nextIdx === safeIndex; i++) {
      nextIdx = Math.floor(Math.random() * items.length);
    }
    playSfx('paper_flip');
    setCurrentIndex(nextIdx);
    setRevealedIds({});
    setTurnState(null);
    if (autoPlaySpeech) {
      speakWordIfEnabled(items[nextIdx]);
    }
  }, [autoPlaySpeech, cancelSpring, items, safeIndex, speakWordIfEnabled, turnState?.phase]);

  const handleToggleAutoPlay = () => {
    setAutoPlaySpeech((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(AUTO_PLAY_STORAGE_KEY, String(next));
      } catch {}
      return next;
    });
  };

  // Pointer drag / touch swipe page-peel handlers
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (turnState?.phase === 'animating') return;
    const target = e.target as HTMLElement | null;
    if (target?.closest('button, input, a, [data-no-flip="true"]')) return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;

    const rect = stageRef.current?.getBoundingClientRect();
    const pageWidth = rect?.width || window.innerWidth;
    const pageHeight = rect?.height || window.innerHeight;
    const relY = rect ? (e.clientY - (rect.top + pageHeight / 2)) / Math.max(1, pageHeight / 2) : 0;
    const grabOffsetY = Math.max(-1, Math.min(1, relY));

    dragRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      grabOffsetY,
      lastX: e.clientX,
      lastTime: performance.now(),
      velocityX: 0,
      active: false,
      pageWidth,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;

    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;
    const now = performance.now();
    const dt = Math.max(1, now - drag.lastTime);
    const instantVel = (e.clientX - drag.lastX) / dt;
    // Lightly smooth velocity so noisy touch frames give reliable flick momentum
    drag.velocityX = drag.velocityX * 0.35 + instantVel * 0.65;
    drag.lastX = e.clientX;
    drag.lastTime = now;

    if (!drag.active) {
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
      if (Math.abs(dy) > Math.abs(dx) * 1.15) {
        dragRef.current = null;
        return;
      }
      drag.active = true;
      cancelSpring();
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {}
    }

    const norm = computePageTurnProgress(dx, drag.pageWidth);
    if (norm < 0) {
      if (canGoNext) {
        setTurnState({
          direction: 'next',
          progress: Math.min(1, Math.abs(norm)),
          phase: 'dragging',
          commitTarget: 'stay',
          grabOffsetY: drag.grabOffsetY,
        });
      } else {
        setTurnState({
          direction: 'edge-next',
          progress: computeRubberBandResistance(Math.abs(norm)),
          phase: 'dragging',
          commitTarget: 'stay',
          grabOffsetY: drag.grabOffsetY,
        });
      }
    } else if (norm > 0) {
      if (canGoPrev) {
        setTurnState({
          direction: 'prev',
          progress: Math.min(1, norm),
          phase: 'dragging',
          commitTarget: 'stay',
          grabOffsetY: drag.grabOffsetY,
        });
      } else {
        setTurnState({
          direction: 'edge-prev',
          progress: computeRubberBandResistance(norm, 0.05),
          phase: 'dragging',
          commitTarget: 'stay',
          grabOffsetY: drag.grabOffsetY,
        });
      }
    }
  };

  const endPointerDrag = (e: React.PointerEvent<HTMLDivElement>, cancelled: boolean) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    dragRef.current = null;

    if (drag.active) {
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {}
    }

    if (!drag.active) return;

    const dx = e.clientX - drag.startX;
    const rawNorm = computePageTurnProgress(dx, drag.pageWidth);
    const currentProgress =
      rawNorm < 0
        ? canGoNext
          ? Math.min(1, Math.abs(rawNorm))
          : computeRubberBandResistance(Math.abs(rawNorm))
        : canGoPrev
        ? Math.min(1, rawNorm)
        : computeRubberBandResistance(rawNorm, 0.05);

    const commitTarget = cancelled
      ? 'stay'
      : shouldCommitPageTurn(dx, drag.velocityX, drag.pageWidth, canGoNext, canGoPrev);

    const normVelBase = drag.velocityX * 1000 / Math.max(200, drag.pageWidth * 0.82);

    if (commitTarget === 'next' || commitTarget === 'prev') {
      if (!autoPlaySpeech) {
        speechService.stop();
      }
      playSfx('paper_flip');
      if (prefersReducedMotion()) {
        finishTurn(commitTarget);
        return;
      }
      const signedReleaseVel = commitTarget === 'next' ? -normVelBase : normVelBase;
      const clampedCommitVel = Math.max(0.8, Math.min(5.2, signedReleaseVel));
      runSpringAnimation({
        direction: commitTarget,
        from: currentProgress,
        to: 1,
        initialVelocity: clampedCommitVel,
        commitTarget,
        grabOffsetY: drag.grabOffsetY,
        config: NOTEBOOK_COMMIT_SPRING,
      });
    } else {
      const snapDirection: 'next' | 'prev' | 'edge-next' | 'edge-prev' =
        rawNorm < 0
          ? canGoNext
            ? 'next'
            : 'edge-next'
          : canGoPrev
          ? 'prev'
          : 'edge-prev';
      const returnVel =
        snapDirection === 'next' || snapDirection === 'edge-next' ? -normVelBase : normVelBase;
      runSpringAnimation({
        direction: snapDirection,
        from: currentProgress,
        to: 0,
        initialVelocity: Math.max(-4.0, Math.min(2.5, returnVel)),
        commitTarget: 'stay',
        grabOffsetY: drag.grabOffsetY,
        config: NOTEBOOK_CANCEL_SPRING,
      });
    }
  };

  // Keyboard shortcuts
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) {
        if (e.key === 'Escape') onClose();
        return;
      }
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowRight' || e.key === ' ') {
        e.preventDefault();
        triggerPageTurn('next');
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        triggerPageTurn('prev');
      } else if (e.key === 'm' || e.key === 'M' || e.key === 'Enter') {
        if (currentItem && hideMeanings) {
          e.preventDefault();
          playSfx('card_flip');
          setRevealedIds((prev) => ({ ...prev, [currentItem.id]: !prev[currentItem.id] }));
        }
      } else if (e.key === 'a' || e.key === 'A' || e.key === 's' || e.key === 'S') {
        if (currentItem) {
          e.preventDefault();
          speechService.speakOnce(currentItem.word, 'en-US', undefined, {
            sourceId: `nb-word-${currentItem.id}`,
          });
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [currentItem, hideMeanings, isOpen, onClose, triggerPageTurn]);

  if (!isOpen || !currentItem) return null;

  const isNextTurn = turnState?.direction === 'next' && nextItem !== null;
  const isPrevTurn = turnState?.direction === 'prev' && prevItem !== null;
  const isEdgeNext = turnState?.direction === 'edge-next';
  const isEdgePrev = turnState?.direction === 'edge-prev';
  const progress = turnState?.progress ?? 0;

  const lighting = computePageLighting(
    isEdgeNext ? progress : isEdgePrev ? -progress * 0.55 : progress,
    isPrevTurn ? 'prev' : 'next',
    turnState?.grabOffsetY ?? 0
  );
  const leafRotateDeg = isEdgePrev ? Math.max(0, progress * 90) : lighting.leafRotateDeg;
  const leafTransform = `rotateY(${leafRotateDeg}deg) rotateX(${lighting.leafCurlTiltX}deg) scale(${lighting.leafLiftScale})`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="단어 수첩 넘기기 학습"
      className="fixed inset-0 z-50 wl-notebook-desk wl-fullscreen-safe flex flex-col justify-between overflow-hidden"
    >
      {/* Top Bar (minimal, high-contrast desk controls) */}
      <div className="mx-auto flex w-full max-w-3xl items-center justify-between gap-2 pb-2 px-1">
        <div className="flex items-center gap-2 text-xs sm:text-sm font-medium text-amber-100/90">
          <span className="font-bold tracking-tight">단어 수첩</span>
          <span aria-hidden="true" className="text-amber-100/40">·</span>
          <span className="font-mono-tabular text-amber-200/90">
            {safeIndex + 1} / {items.length.toLocaleString()}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              setHideMeanings((prev) => !prev);
              setRevealedIds({});
            }}
            className={`min-h-[40px] px-3 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
              hideMeanings
                ? 'bg-amber-400 text-stone-950'
                : 'bg-white/10 text-amber-50 hover:bg-white/20'
            }`}
          >
            {hideMeanings ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
            <span className="hidden sm:inline">{hideMeanings ? '뜻 가림' : '뜻 보임'}</span>
          </button>

          <button
            type="button"
            onClick={handleToggleAutoPlay}
            className={`min-h-[40px] px-3 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
              autoPlaySpeech
                ? 'bg-emerald-500 text-stone-950'
                : 'bg-white/10 text-amber-50 hover:bg-white/20'
            }`}
            title="페이지를 넘길 때 자동으로 영어 발음 재생"
          >
            <Volume2 className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">자동 발음</span>
          </button>

          <button
            type="button"
            onClick={handleJumpRandom}
            disabled={items.length <= 1}
            aria-label="임의 페이지로 이동"
            title="임의 페이지로 펼치기"
            className="min-h-[40px] min-w-[40px] rounded-xl bg-white/10 text-amber-50 hover:bg-white/20 disabled:opacity-40 inline-flex items-center justify-center transition-colors cursor-pointer"
          >
            <Shuffle className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label="단어 수첩 닫기"
            title="목록으로 돌아가기 (Esc)"
            className="min-h-[40px] min-w-[40px] rounded-xl bg-white/12 text-amber-50 hover:bg-white/25 inline-flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Main Full-Screen 3D Notebook Stage */}
      <div className="relative mx-auto flex min-h-0 w-full max-w-3xl flex-1 items-center justify-center px-1 sm:px-6 py-1">
        {/* Desktop left prev button outside spine */}
        <button
          type="button"
          onClick={() => triggerPageTurn('prev')}
          disabled={!canGoPrev}
          aria-label="이전 페이지"
          className="hidden md:inline-flex mr-4 h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white/10 text-amber-50 hover:bg-white/20 disabled:opacity-25 disabled:pointer-events-none transition-all cursor-pointer"
        >
          <ChevronLeft className="h-6 w-6" />
        </button>

        {/* Notebook Physical Container */}
        <div
          ref={stageRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={(e) => endPointerDrag(e, false)}
          onPointerCancel={(e) => endPointerDrag(e, true)}
          className="wl-notebook-stage relative h-full w-full touch-pan-y select-none"
        >
          {/* Hard leather-board cover backing underneath the paper stack */}
          <div
            aria-hidden="true"
            className="absolute inset-y-[-4px] -left-2 -right-2 rounded-r-2xl rounded-l-lg bg-stone-800 shadow-[0_26px_60px_rgba(0,0,0,0.65)] ring-1 ring-amber-200/10"
          />

          {/* Stacked remaining paper sheets conveying real notebook thickness */}
          {Array.from({ length: stackDepth }).map((_, layerIdx) => {
            const offset = (stackDepth - layerIdx) * 3.5;
            return (
              <div
                key={layerIdx}
                aria-hidden="true"
                className="absolute inset-0 rounded-r-2xl rounded-l-md border-r border-b border-stone-400/55"
                style={{
                  backgroundColor: layerIdx % 2 === 0 ? '#dfd3bc' : '#ebe0ca',
                  transform: `translate(${offset}px, ${offset * 0.65}px)`,
                }}
              />
            );
          })}

          {/* Static Base Page (underneath the flipping leaf) */}
          <div className="absolute inset-0 z-10 overflow-hidden rounded-r-2xl rounded-l-md">
            <NotebookPageContent
              item={isNextTurn && nextItem ? nextItem : currentItem}
              pageNumber={isNextTurn && nextItem ? safeIndex + 2 : safeIndex + 1}
              totalPages={items.length}
              hideMeaning={hideMeanings}
              isMeaningRevealed={
                isNextTurn && nextItem
                  ? Boolean(revealedIds[nextItem.id])
                  : Boolean(revealedIds[currentItem.id])
              }
              showEduTag={showEduTag}
              isLooping={
                activeLoopItemId === (isNextTurn && nextItem ? nextItem.id : currentItem.id)
              }
              isInteractive={!turnState}
              onRevealMeaning={() => {
                setRevealedIds((prev) => ({
                  ...prev,
                  [currentItem.id]: !prev[currentItem.id],
                }));
              }}
              onToggleBookmark={onToggleBookmark}
              onChangeMastery={onChangeMastery}
              onOpenPronunciationModal={onOpenPronunciationModal}
              onOpenAIExplain={onOpenAIExplain}
              onCurlNext={() => triggerPageTurn('next', 0.85)}
              canGoNext={canGoNext}
            />

            {/* Multi-layered moving cast shadow & left spine gutter AO falling onto the base page */}
            {turnState && (isNextTurn || isPrevTurn) && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-r-2xl"
                style={{
                  background: `linear-gradient(90deg, rgba(22,14,5,${(lighting.spineGutterOpacity * 1.15).toFixed(3)}) 0%, rgba(28,18,8,${lighting.castShadowOpacity}) ${Math.max(10, lighting.castShadowEdgePct - 18)}%, rgba(28,18,8,${(lighting.castShadowOpacity * 0.35).toFixed(3)}) ${lighting.castShadowEdgePct}%, rgba(28,18,8,0) ${Math.min(100, lighting.castShadowEdgePct + 18)}%)`,
                }}
              />
            )}

            {/* Permanent subtle left gutter crease occlusion right beside spiral rings */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 w-10 rounded-l-md"
              style={{
                background: `linear-gradient(90deg, rgba(32,20,8,${lighting.spineGutterOpacity}) 0%, rgba(32,20,8,0) 100%)`,
              }}
            />
          </div>

          {/* 3D Turning Leaf (rendered for full turns AND rubber-band edge tension) */}
          {turnState && (isNextTurn || isPrevTurn || isEdgeNext || isEdgePrev) && (
            <div
              className="wl-notebook-turn-leaf pointer-events-none absolute inset-0 z-20"
              style={{
                transform: leafTransform,
                filter: `drop-shadow(${isPrevTurn ? '12px' : '-10px'} 16px ${lighting.leafEdgeShadowBlurPx}px rgba(14,9,4,${Math.min(0.55, lighting.castShadowOpacity + 0.14).toFixed(3)}))`,
              }}
            >
              {/* Front Face of the Turning Leaf */}
              <div className="wl-notebook-face absolute inset-0 overflow-hidden rounded-r-2xl rounded-l-md">
                <NotebookPageContent
                  item={isPrevTurn && prevItem ? prevItem : currentItem}
                  pageNumber={isPrevTurn && prevItem ? safeIndex : safeIndex + 1}
                  totalPages={items.length}
                  hideMeaning={hideMeanings}
                  isMeaningRevealed={Boolean(
                    revealedIds[isPrevTurn && prevItem ? prevItem.id : currentItem.id]
                  )}
                  showEduTag={showEduTag}
                  isLooping={
                    activeLoopItemId === (isPrevTurn && prevItem ? prevItem.id : currentItem.id)
                  }
                  isInteractive={false}
                />
                {/* Progressive grazing shadow darkening away from desk lamp */}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 rounded-r-2xl"
                  style={{
                    background:
                      'linear-gradient(90deg, rgba(28,18,8,0.12) 0%, rgba(28,18,8,0.34) 60%, rgba(20,12,4,0.68) 100%)',
                    opacity: lighting.frontShadeOpacity,
                  }}
                />
                {/* Rolling warm specular glint hugging the curved front paper arc */}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 rounded-r-2xl"
                  style={{
                    background: `linear-gradient(90deg, rgba(255,250,235,0) ${Math.max(0, lighting.frontSpecularCenterPct - 24)}%, rgba(255,251,240,0.92) ${lighting.frontSpecularCenterPct}%, rgba(255,250,235,0) ${Math.min(100, lighting.frontSpecularCenterPct + 24)}%)`,
                    opacity: lighting.frontSpecularOpacity,
                  }}
                />
              </div>

              {/* Back Face (reverse side of turned sheet with dynamic shading) */}
              <div className="wl-notebook-face wl-notebook-face-back wl-notebook-paper-back absolute inset-0 flex items-center justify-center overflow-hidden rounded-l-2xl rounded-r-md">
                <div className="text-center opacity-35 select-none px-6">
                  <p className="font-display text-xl font-extrabold tracking-widest text-stone-700 uppercase">
                    WordLoop
                  </p>
                  <p className="mt-1 font-mono-tabular text-xs text-stone-600">
                    p. {isPrevTurn && prevItem ? safeIndex : safeIndex + 1}
                  </p>
                </div>
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      'linear-gradient(270deg, rgba(24,15,6,0.5) 0%, rgba(24,15,6,0.14) 55%, rgba(24,15,6,0) 100%)',
                    opacity: lighting.backShadeOpacity,
                  }}
                />
              </div>
            </div>
          )}

          {/* Spiral coil binding fixed along the left spine */}
          <SpiralRings count={11} />
        </div>

        {/* Desktop right next button outside page edge */}
        <button
          type="button"
          onClick={() => triggerPageTurn('next')}
          disabled={!canGoNext}
          aria-label="다음 페이지"
          className="hidden md:inline-flex ml-4 h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white/10 text-amber-50 hover:bg-white/20 disabled:opacity-25 disabled:pointer-events-none transition-all cursor-pointer"
        >
          <ChevronRight className="h-6 w-6" />
        </button>
      </div>

      {/* Bottom Scrubber & Mobile Thumb Turn Buttons */}
      <div className="mx-auto flex w-full max-w-3xl items-center gap-3 pt-3 px-1">
        <button
          type="button"
          onClick={() => triggerPageTurn('prev')}
          disabled={!canGoPrev}
          className="md:hidden min-h-[44px] px-3.5 rounded-xl bg-white/12 text-amber-50 font-bold text-xs inline-flex items-center gap-1 disabled:opacity-30 cursor-pointer shrink-0"
        >
          <ChevronLeft className="h-4 w-4" />
          <span>이전</span>
        </button>

        <div className="flex flex-1 items-center gap-2.5">
          <input
            type="range"
            min={0}
            max={Math.max(0, items.length - 1)}
            value={safeIndex}
            onChange={(e) => {
              const nextIdx = clampPageIndex(Number(e.target.value), items.length);
              if (nextIdx === safeIndex) return;
              setCurrentIndex(nextIdx);
              setRevealedIds({});
              setTurnState(null);
            }}
            aria-label="수첩 페이지 위치 이동"
            className="h-2 flex-1 cursor-pointer appearance-none rounded-full bg-amber-100/20 accent-amber-400"
          />
          <span className="hidden sm:inline font-mono-tabular text-[11px] text-amber-100/70 shrink-0">
            {Math.round(((safeIndex + 1) / Math.max(1, items.length)) * 100)}%
          </span>
        </div>

        <button
          type="button"
          onClick={() => triggerPageTurn('next')}
          disabled={!canGoNext}
          className="md:hidden min-h-[44px] px-3.5 rounded-xl bg-amber-400 text-stone-950 font-bold text-xs inline-flex items-center gap-1 disabled:opacity-30 cursor-pointer shrink-0"
        >
          <span>다음</span>
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};

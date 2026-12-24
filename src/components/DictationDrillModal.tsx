import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Volume2,
  X,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Lightbulb,
  ArrowRight,
  RotateCcw,
  Ear,
  BookOpen,
  Sparkles,
} from 'lucide-react';
import { SentenceItem, VocabItem } from '../types';
import { speechService } from '../services/speechService';
import { SrsRating } from '../services/srsEngineService';
import { playSfx } from '../services/sfxEngine';
import { recordGameDone, recordWordExplored } from '../services/habitQuestService';
import { confettiService } from '../services/confettiService';
import { BatonTrackedText } from './BatonTrackedText';
import {
  DictationEvaluation,
  DictationRoundResult,
  DictationTrackMode,
  buildDictationLetterHint,
  buildDictationQueue,
  evaluateDictationAnswer,
  resolveDictationSrsRating,
  summarizeDictationSession,
} from '../utils/dictationUtils';

interface DictationDrillModalProps {
  isOpen: boolean;
  initialMode?: DictationTrackMode;
  vocabList: VocabItem[];
  sentenceList: SentenceItem[];
  onClose: () => void;
  onUpdateVocabSrs: (id: string, rating: SrsRating) => void;
  onDrillComplete?: (summary: {
    totalCount: number;
    exactCount: number;
    accuracyPct: number;
  }) => void;
}

const SPEED_OPTIONS = [0.75, 0.9, 1.0, 1.15] as const;

export const DictationDrillModal: React.FC<DictationDrillModalProps> = ({
  isOpen,
  initialMode = 'words',
  vocabList,
  sentenceList,
  onClose,
  onUpdateVocabSrs,
  onDrillComplete,
}) => {
  const [mode, setMode] = useState<DictationTrackMode>(initialMode);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(0.9);
  const [sessionSeed, setSessionSeed] = useState<number>(0);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [userInput, setUserInput] = useState<string>('');
  const [hintLevel, setHintLevel] = useState<0 | 1 | 2>(0);
  const [attemptCount, setAttemptCount] = useState<number>(0);
  const [evaluation, setEvaluation] = useState<DictationEvaluation | null>(null);
  const [revealedAnswer, setRevealedAnswer] = useState<boolean>(false);
  const [results, setResults] = useState<DictationRoundResult[]>([]);
  const [isPlayingAudio, setIsPlayingAudio] = useState<boolean>(false);
  const [showComplete, setShowComplete] = useState<boolean>(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const focusTimerRef = useRef<number | null>(null);

  // Snapshot queue per mode/restart so SRS edits mid-session do not shift remaining cards
  const queue = useMemo(
    () =>
      buildDictationQueue({
        vocabList,
        sentenceList,
        mode,
        limit: mode === 'sentences' ? 6 : 8,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [isOpen, mode, sessionSeed]
  );

  const currentItem = queue[currentIndex] || null;
  const nextItem = queue[currentIndex + 1] || null;

  const playCurrentAudio = useCallback(
    (speedOverride?: number) => {
      if (!currentItem) return;
      const rate = speedOverride ?? playbackSpeed;
      setIsPlayingAudio(true);
      speechService.speakOnce(currentItem.text, 'en-US', rate, {
        sourceId: `dictation-${currentItem.id}`,
        onStart: () => setIsPlayingAudio(true),
        onEnd: () => setIsPlayingAudio(false),
        onError: () => setIsPlayingAudio(false),
        onCancel: () => setIsPlayingAudio(false),
      });
    },
    [currentItem, playbackSpeed]
  );

  // Reset state whenever modal opens
  useEffect(() => {
    if (!isOpen) {
      speechService.stop();
      setIsPlayingAudio(false);
      return;
    }
    setMode(initialMode);
    setCurrentIndex(0);
    setUserInput('');
    setHintLevel(0);
    setAttemptCount(0);
    setEvaluation(null);
    setRevealedAnswer(false);
    setResults([]);
    setShowComplete(false);
  }, [isOpen, initialMode]);

  // Auto-play 96kbps audio & prefetch next item when moving to a new card
  useEffect(() => {
    if (!isOpen || showComplete || !currentItem) return;
    const playTimer = window.setTimeout(() => {
      playCurrentAudio();
      if (focusTimerRef.current !== null) {
        window.clearTimeout(focusTimerRef.current);
      }
      focusTimerRef.current = window.setTimeout(() => {
        inputRef.current?.focus();
      }, 60);
    }, 140);

    if (nextItem) {
      speechService.prefetchNeuralAudio(nextItem.text, 'en-US');
    }

    return () => {
      window.clearTimeout(playTimer);
      if (focusTimerRef.current !== null) {
        window.clearTimeout(focusTimerRef.current);
        focusTimerRef.current = null;
      }
    };
  }, [isOpen, showComplete, currentIndex, mode, sessionSeed, currentItem, nextItem, playCurrentAudio]);

  // Ensure timers and audio stop cleanly if the modal unmounts
  useEffect(() => {
    return () => {
      if (focusTimerRef.current !== null) {
        window.clearTimeout(focusTimerRef.current);
        focusTimerRef.current = null;
      }
      speechService.stop();
    };
  }, []);

  // Keyboard shortcut: Escape closes modal, Ctrl/Cmd + Space replays audio
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        speechService.stop();
        onClose();
      } else if ((e.ctrlKey || e.metaKey) && e.code === 'Space') {
        e.preventDefault();
        playCurrentAudio();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose, playCurrentAudio]);

  const handleSwitchMode = (nextMode: DictationTrackMode) => {
    speechService.stop();
    playSfx('ui_tab');
    setMode(nextMode);
    setCurrentIndex(0);
    setUserInput('');
    setHintLevel(0);
    setAttemptCount(0);
    setEvaluation(null);
    setRevealedAnswer(false);
    setResults([]);
    setShowComplete(false);
  };

  const handleRestart = () => {
    speechService.stop();
    setSessionSeed((s) => s + 1);
    setCurrentIndex(0);
    setUserInput('');
    setHintLevel(0);
    setAttemptCount(0);
    setEvaluation(null);
    setRevealedAnswer(false);
    setResults([]);
    setShowComplete(false);
  };

  const handleRevealHint = () => {
    if (hintLevel >= 2) return;
    playSfx('game_hint');
    setHintLevel((prev) => (prev < 2 ? ((prev + 1) as 0 | 1 | 2) : 2));
    inputRef.current?.focus();
  };

  const handleCheckAnswer = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!currentItem) return;

    // If already passed or revealed, pressing Enter moves to the next card
    if ((evaluation && evaluation.isPassed) || revealedAnswer) {
      handleNextCard();
      return;
    }

    const res = evaluateDictationAnswer(userInput, currentItem.text);
    setAttemptCount((c) => c + 1);
    setEvaluation(res);

    if (res.isPassed) {
      playSfx('quiz_correct');
      if (currentItem.itemType === 'vocab') {
        recordWordExplored();
      }
    } else if (res.verdict === 'close') {
      playSfx('score_ok');
    } else {
      playSfx('game_wrong');
    }
  };

  const handleRetryType = () => {
    setEvaluation(null);
    playCurrentAudio();
    if (focusTimerRef.current !== null) {
      window.clearTimeout(focusTimerRef.current);
    }
    focusTimerRef.current = window.setTimeout(() => {
      inputRef.current?.focus();
      inputRef.current?.select();
    }, 60);
  };

  const handleGiveUpReveal = () => {
    if (!currentItem) return;
    setRevealedAnswer(true);
    setEvaluation(evaluateDictationAnswer(userInput, currentItem.text));
    playCurrentAudio();
  };

  const handleNextCard = () => {
    if (!currentItem) return;
    const verdict = revealedAnswer ? 'mismatch' : evaluation?.verdict ?? 'mismatch';
    const rating = resolveDictationSrsRating(
      verdict,
      Math.max(1, attemptCount),
      hintLevel,
      revealedAnswer
    );

    if (currentItem.itemType === 'vocab') {
      onUpdateVocabSrs(currentItem.id, rating);
    }

    const nextResults: DictationRoundResult[] = [
      ...results,
      {
        itemId: currentItem.id,
        itemType: currentItem.itemType,
        text: currentItem.text,
        verdict,
        attemptCount: Math.max(1, attemptCount),
        hintLevel,
        rating,
      },
    ];
    setResults(nextResults);

    if (currentIndex + 1 < queue.length) {
      setCurrentIndex((i) => i + 1);
      setUserInput('');
      setHintLevel(0);
      setAttemptCount(0);
      setEvaluation(null);
      setRevealedAnswer(false);
    } else {
      speechService.stop();
      setShowComplete(true);
      recordGameDone();
      const summary = summarizeDictationSession(nextResults);
      if (summary.accuracyPct >= 70) {
        playSfx('goal_complete');
        confettiService.fire({ particleCount: 55 });
      } else {
        playSfx('score_ok');
      }
      onDrillComplete?.({
        totalCount: summary.totalCount,
        exactCount: summary.exactCount,
        accuracyPct: summary.accuracyPct,
      });
    }
  };

  const summary = useMemo(() => summarizeDictationSession(results), [results]);

  if (!isOpen) return null;

  const isAnswerLockedOpen = Boolean(evaluation?.isPassed || revealedAnswer);
  const progressPct = queue.length > 0 ? Math.round(((currentIndex + (showComplete ? 1 : 0)) / queue.length) * 100) : 0;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center wl-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="dictation-drill-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          speechService.stop();
          onClose();
        }
      }}
    >
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl sm:rounded-3xl max-w-xl w-full p-5 sm:p-7 shadow-2xl wl-modal-panel overflow-y-auto space-y-5">
        {/* Header Bar */}
        <div className="flex items-start justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 font-medium">
              <Ear className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
              <span>96kbps 뉴럴 원어민 음성</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-tabular">
                {showComplete ? `${queue.length}/${queue.length} 완료` : `${Math.min(currentIndex + 1, queue.length)} / ${queue.length}`}
              </span>
            </div>
            <h2
              id="dictation-drill-title"
              className="font-display text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white"
            >
              영어 듣기 받아쓰기 드릴
            </h2>
          </div>

          <button
            type="button"
            onClick={() => {
              speechService.stop();
              onClose();
            }}
            aria-label="받아쓰기 드릴 닫기"
            className="min-w-[44px] min-h-[44px] -mr-2 -mt-1 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Interactive Mode Segmented Switch */}
        <div
          className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800/80"
          role="tablist"
          aria-label="받아쓰기 트랙 선택"
        >
          {(
            [
              { id: 'words', label: '단어 (SRS 우선)' },
              { id: 'sentences', label: '문장 받아쓰기' },
              { id: 'weak', label: '취약 단어' },
            ] as const
          ).map((tab) => {
            const active = mode === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleSwitchMode(tab.id)}
                className={`min-h-[40px] px-2.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  active
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Thin Linear Progress Indicator */}
        <div className="w-full h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
          <div
            className="h-full rounded-full bg-indigo-600 dark:bg-indigo-400 transition-all duration-300"
            style={{ width: `${showComplete ? 100 : progressPct}%` }}
          />
        </div>

        {/* Empty Queue Guard */}
        {queue.length === 0 ? (
          <div className="py-10 text-center space-y-3">
            <p className="text-sm text-slate-600 dark:text-slate-300">
              선택한 트랙에 받아쓰기 가능한 항목이 없습니다.
            </p>
            <button
              type="button"
              onClick={() => handleSwitchMode('words')}
              className="min-h-[44px] px-5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold cursor-pointer"
            >
              기본 단어 트랙으로 전환
            </button>
          </div>
        ) : showComplete ? (
          /* Session Completion Summary */
          <div className="space-y-5 py-2">
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 p-5 text-center space-y-2">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 mx-auto">
                <Sparkles className="w-6 h-6" />
              </div>
              <h3 className="font-display text-xl font-extrabold text-slate-900 dark:text-white">
                받아쓰기 드릴 완료
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                원어민 발음을 듣고 철자까지 직접 인출해 기억을 단단히 고정했어요.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2.5 text-center">
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-3">
                <div className="text-[11px] text-slate-500 dark:text-slate-400">정확도</div>
                <div className="text-lg font-extrabold font-mono-tabular text-indigo-600 dark:text-indigo-400 mt-0.5">
                  {summary.accuracyPct}%
                </div>
              </div>
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-3">
                <div className="text-[11px] text-slate-500 dark:text-slate-400">첫 시도 정확</div>
                <div className="text-lg font-extrabold font-mono-tabular text-emerald-600 dark:text-emerald-400 mt-0.5">
                  {summary.firstTryCount} / {summary.totalCount}
                </div>
              </div>
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-3">
                <div className="text-[11px] text-slate-500 dark:text-slate-400">연속 정답</div>
                <div className="text-lg font-extrabold font-mono-tabular text-amber-600 dark:text-amber-400 mt-0.5">
                  {summary.bestStreak}연속
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 px-1 font-mono-tabular">
              <span>획득 학습 EXP +{summary.expEarned}</span>
              <span>·</span>
              <span>루미 코인 +{summary.petCoinsEarned}</span>
              <span>·</span>
              <span>SRS 복습 일정 자동 반영</span>
            </div>

            <div className="flex items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={handleRestart}
                className="flex-1 min-h-[46px] px-4 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>한 번 더 드릴</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                className="flex-1 min-h-[46px] px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold cursor-pointer"
              >
                오늘 학습으로 돌아가기
              </button>
            </div>
          </div>
        ) : currentItem ? (
          /* Active Dictation Stage */
          <div className="space-y-4">
            {/* Audio Prompt Console */}
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-4 sm:p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span>
                  {currentItem.itemType === 'sentence' ? '문장 받아쓰기' : '단어 받아쓰기'}
                  {currentItem.reasonLabel ? ` · ${currentItem.reasonLabel}` : ''}
                </span>
                <div className="flex items-center gap-1" role="group" aria-label="재생 속도">
                  {SPEED_OPTIONS.map((rate) => (
                    <button
                      key={rate}
                      type="button"
                      onClick={() => {
                        setPlaybackSpeed(rate);
                        playCurrentAudio(rate);
                      }}
                      className={`min-h-[30px] px-2 rounded-lg text-[11px] font-mono-tabular font-semibold transition-colors cursor-pointer ${
                        playbackSpeed === rate
                          ? 'bg-indigo-600 text-white'
                          : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-indigo-400'
                      }`}
                    >
                      {rate}x
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                <button
                  type="button"
                  onClick={() => playCurrentAudio()}
                  className="flex-1 min-h-[52px] px-5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold flex items-center justify-center gap-2.5 transition-colors cursor-pointer"
                >
                  <Volume2 className={`w-5 h-5 ${isPlayingAudio ? 'animate-pulse' : ''}`} />
                  <span>{isPlayingAudio ? '원어민 음성 재생 중...' : '다시 듣기 (Ctrl+Space)'}</span>
                </button>

                {!isAnswerLockedOpen && (
                  <button
                    type="button"
                    onClick={handleRevealHint}
                    disabled={hintLevel >= 2}
                    className="min-h-[52px] px-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50 text-slate-700 dark:text-slate-200 text-xs font-semibold inline-flex items-center justify-center gap-1.5 shrink-0 cursor-pointer"
                  >
                    <Lightbulb className="w-4 h-4 text-amber-500" />
                    <span>
                      {hintLevel === 0 ? '힌트 (뜻 · 첫 글자)' : hintLevel === 1 ? '철자 더 보기' : '힌트 최대'}
                    </span>
                  </button>
                )}
              </div>

              {/* Masked Letter Outline & Progressive Hint */}
              <div className="pt-2 border-t border-slate-200/70 dark:border-slate-700/70 space-y-1.5">
                <div className="text-xs font-mono-tabular tracking-wider text-slate-700 dark:text-slate-200 break-words">
                  {isAnswerLockedOpen
                    ? currentItem.text
                    : buildDictationLetterHint(currentItem.text, hintLevel)}
                </div>
                {(hintLevel >= 1 || isAnswerLockedOpen) && (
                  <div className="text-xs text-slate-600 dark:text-slate-300 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                    <BookOpen className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                    <span className="font-medium">{currentItem.meaning}</span>
                    {isAnswerLockedOpen && currentItem.ipa && (
                      <>
                        <span className="text-slate-400">·</span>
                        <span className="font-mono-tabular text-slate-400">{currentItem.ipa}</span>
                      </>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Active-Recall Typing Form */}
            <form onSubmit={handleCheckAnswer} className="space-y-3">
              <div>
                <label
                  htmlFor="dictation-answer-input"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  들리는 그대로 영어로 입력하기
                </label>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    id="dictation-answer-input"
                    ref={inputRef}
                    type="text"
                    value={userInput}
                    onChange={(e) => {
                      setUserInput(e.target.value);
                      if (evaluation && !evaluation.isPassed && !revealedAnswer) {
                        setEvaluation(null);
                      }
                    }}
                    readOnly={isAnswerLockedOpen}
                    placeholder={
                      currentItem.itemType === 'sentence'
                        ? '예: Don’t forget your umbrella today!'
                        : '들리는 영어 단어를 입력하세요'
                    }
                    autoComplete="off"
                    autoCorrect="off"
                    autoCapitalize="none"
                    spellCheck={false}
                    className="flex-1 min-h-[48px] px-4 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-base font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />

                  {!isAnswerLockedOpen && (
                    <button
                      type="submit"
                      disabled={!userInput.trim()}
                      className="min-h-[48px] px-5 rounded-xl bg-slate-900 dark:bg-white hover:opacity-90 disabled:opacity-40 text-white dark:text-slate-950 text-sm font-semibold shrink-0 transition-opacity cursor-pointer"
                    >
                      정답 확인
                    </button>
                  )}
                </div>
              </div>
            </form>

            {/* Evaluation Feedback & Token Diff */}
            {(evaluation || revealedAnswer) && (
              <div
                role="status"
                aria-live="polite"
                className={`rounded-2xl border p-4 space-y-3 ${
                  evaluation?.isPassed
                    ? 'border-emerald-200 dark:border-emerald-800/80 bg-emerald-50/70 dark:bg-emerald-950/30'
                    : evaluation?.verdict === 'close' && !revealedAnswer
                    ? 'border-amber-200 dark:border-amber-800/80 bg-amber-50/70 dark:bg-amber-950/30'
                    : 'border-rose-200 dark:border-rose-800/80 bg-rose-50/70 dark:bg-rose-950/30'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-bold">
                    {evaluation?.isPassed ? (
                      <>
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                        <span className="text-emerald-800 dark:text-emerald-200">
                          정확히 일치 · {evaluation.accuracyPct}%
                        </span>
                      </>
                    ) : evaluation?.verdict === 'close' && !revealedAnswer ? (
                      <>
                        <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                        <span className="text-amber-800 dark:text-amber-200">
                          근접 일치 ({evaluation.accuracyPct}%) · {evaluation.feedbackKo}
                        </span>
                      </>
                    ) : (
                      <>
                        <XCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
                        <span className="text-rose-800 dark:text-rose-200">
                          {revealedAnswer ? '정답 확인 완료' : evaluation?.feedbackKo}
                        </span>
                      </>
                    )}
                  </div>
                </div>

                {/* Token-by-Token Diff Breakdown */}
                {evaluation && (
                  <div className="flex flex-wrap gap-1.5 text-xs">
                    {evaluation.diffs.map((diff, idx) => {
                      if (diff.status === 'correct') {
                        return (
                          <span
                            key={idx}
                            className="px-2 py-1 rounded-lg bg-emerald-100/80 dark:bg-emerald-900/40 text-emerald-800 dark:text-emerald-200 font-semibold"
                          >
                            ✓ {diff.targetWord}
                          </span>
                        );
                      }
                      if (diff.status === 'typo') {
                        return (
                          <span
                            key={idx}
                            className="px-2 py-1 rounded-lg bg-amber-100 dark:bg-amber-900/40 text-amber-900 dark:text-amber-200 font-semibold"
                          >
                            ~ {diff.userWord}
                            {isAnswerLockedOpen ? ` → ${diff.targetWord}` : ''}
                          </span>
                        );
                      }
                      if (diff.status === 'extra') {
                        return (
                          <span
                            key={idx}
                            className="px-2 py-1 rounded-lg bg-slate-200/80 dark:bg-slate-800 text-slate-600 dark:text-slate-300 line-through"
                          >
                            {diff.userWord}
                          </span>
                        );
                      }
                      return (
                        <span
                          key={idx}
                          className="px-2 py-1 rounded-lg bg-rose-100 dark:bg-rose-900/40 text-rose-800 dark:text-rose-200 font-semibold"
                        >
                          ✕ {isAnswerLockedOpen ? diff.targetWord : diff.userWord ? `${diff.userWord} (?)` : '___'}
                        </span>
                      );
                    })}
                  </div>
                )}

                {/* Revealed Spoken Reference + Baton Replay */}
                {isAnswerLockedOpen && (
                  <div className="pt-2 border-t border-slate-200/70 dark:border-slate-700/70 space-y-1.5">
                    <div className="text-sm font-bold text-slate-900 dark:text-white">
                      <BatonTrackedText
                        text={currentItem.text}
                        sourceIds={[`dictation-${currentItem.id}`]}
                        onWordClick={(charIdx) =>
                          speechService.speakOnce(currentItem.text, 'en-US', playbackSpeed, {
                            sourceId: `dictation-${currentItem.id}`,
                            startFromChar: charIdx,
                          })
                        }
                      />
                    </div>
                    {currentItem.secondaryText && (
                      <p className="text-xs text-slate-600 dark:text-slate-300">
                        예문: {currentItem.secondaryText}
                        {currentItem.secondaryMeaning ? ` — ${currentItem.secondaryMeaning}` : ''}
                      </p>
                    )}
                  </div>
                )}

                {/* Action Row */}
                <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                  {!isAnswerLockedOpen ? (
                    <>
                      <button
                        type="button"
                        onClick={handleRetryType}
                        className="min-h-[42px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>다시 듣고 수정</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleGiveUpReveal}
                        className="min-h-[42px] px-3.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-950 text-xs font-semibold cursor-pointer"
                      >
                        정답 확인하기
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={handleNextCard}
                      className="min-h-[44px] px-5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <span>{currentIndex + 1 < queue.length ? '다음 문제' : '결과 보기'}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        ) : null}
      </div>
    </div>
  );
};

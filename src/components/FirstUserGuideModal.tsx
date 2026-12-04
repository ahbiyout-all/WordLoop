import React, { useEffect, useState, useCallback, useMemo, useRef } from 'react';
import {
  X,
  ArrowRight,
  ArrowLeft,
  Volume2,
  Square,
  Sparkles,
  Mic,
  MessageSquare,
  Gamepad2,
  Search,
  Heart,
  HardDrive,
  Check,
  Play,
  SlidersHorizontal,
  BookOpen,
} from 'lucide-react';
import { ActiveTab, StudyGradeLevel, UserProfile } from '../types';
import {
  AVATAR_PRESETS,
  DEFAULT_USER_PROFILE,
  GRADE_LEVEL_OPTIONS,
} from '../data/defaultProfile';
import { BatonTrackedText } from './BatonTrackedText';
import { speechService } from '../services/speechService';
import { playSfx } from '../services/sfxEngine';
import { loadPetState } from '../services/petCompanionService';

export const FIRST_USER_GUIDE_STORAGE_KEY = 'wordloop_first_run_guide_completed_v1';

export function hasCompletedFirstUserGuide(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return localStorage.getItem(FIRST_USER_GUIDE_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

export function markFirstUserGuideCompleted(): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(FIRST_USER_GUIDE_STORAGE_KEY, '1');
  } catch {}
}

export function clearFirstUserGuideCompleted(): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(FIRST_USER_GUIDE_STORAGE_KEY);
  } catch {}
}

interface FirstUserGuideModalProps {
  isOpen: boolean;
  userProfile: UserProfile | null;
  vocabCount: number;
  masteredCount?: number;
  dueCount?: number;
  streakDays?: number;
  onApplyQuickSetup: (profile: UserProfile) => void;
  onStartFocusRoutine: () => void;
  onNavigateTab: (tab: ActiveTab) => void;
  onOpenJsonBackup: () => void;
  onOpenPetSanctuary: () => void;
  onClose: () => void;
}

const GUIDE_STEPS = [
  { id: 0, shortLabel: '1. 목표 설정', title: '반가워요! 나만의 학습 목표 정하기' },
  { id: 1, shortLabel: '2. 3분 루틴·지시봉', title: '3분 집중 루틴과 속도 연동 지시봉' },
  { id: 2, shortLabel: '3. 발음·회화·게임', title: 'AI 발음 교정 · 원어민 회화 · 16종 게임' },
  { id: 3, shortLabel: '4. 펫·안심 저장', title: '학습 펫 키우기와 100% 온디바이스 저장' },
] as const;

const GOAL_PRESETS = [10, 20, 30, 50] as const;
const DEMO_BATON_SOURCE_ID = 'welcome-guide-baton-demo';
const DEMO_BATON_SENTENCE =
  'Practice every morning and your English speaks with clear confidence.';
const DEMO_BATON_MEANING = '매일 아침 연습하면 당신의 영어가 자신감 있게 말하게 됩니다.';

const MODE_EXPLORER_ITEMS: Array<{
  id: string;
  tab: ActiveTab;
  title: string;
  subtitle: string;
  description: string;
  howToUse: string;
  highlightLabel: string;
  accentText: string;
  accentBg: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    id: 'pronunciation',
    tab: 'vocab',
    title: '음소 단위 발음 파형 교정',
    subtitle: '자소·IPA · 구강 단면도 · 최소대립쌍',
    description:
      '단어나 문장을 말하면 내 발음 파형과 원어민 파형을 겹쳐 비교하고, 틀리기 쉬운 th·r·l 음소 구간만 잘라 다시 들려줍니다.',
    howToUse: '단어 카드나 오늘의 루틴에서 마이크 버튼을 눌러 바로 발음을 진단하세요.',
    highlightLabel: '녹음 히스토리 자동 보관 · 오프라인 동작',
    accentText: 'text-rose-600 dark:text-rose-400',
    accentBg: 'bg-rose-50 dark:bg-rose-950/40',
    icon: Mic,
  },
  {
    id: 'roleplay',
    tab: 'roleplay',
    title: 'AI 원어민 실전 롤플레잉',
    subtitle: '카페 · 공항 · 면접 · 일상 회화',
    description:
      'API 키가 없어도 무료 AI 12종 자동 로테이션 엔진이 즉시 원어민 대화 상대로 응답하며, 문장마다 지시봉이 따라 움직입니다.',
    howToUse: '대화 중 모르는 표현이나 좋은 문장은 원클릭으로 단어장에 저장할 수 있습니다.',
    highlightLabel: 'API 키 불필요 · 12종 무료 AI 자동 전환',
    accentText: 'text-indigo-600 dark:text-indigo-400',
    accentBg: 'bg-indigo-50 dark:bg-indigo-950/40',
    icon: MessageSquare,
  },
  {
    id: 'games',
    tab: 'game',
    title: '16종 인지 · 문장 퍼즐 게임',
    subtitle: '메타인지 결투 · 문맥 추론 · ZPD 난이도',
    description:
      '단순 짝맞추기를 넘어 확신도(JOL) 교정 결투, 3단계 어근 힌트 추론, 문장 어순 스크램블까지 게임 기록이 SM-2 복습 주기에 반영됩니다.',
    howToUse: '탐색 메뉴의 게임을 선택하면 내 반응 속도에 맞춰 난이도가 자동 조절됩니다.',
    highlightLabel: '16종 게임 수록 · SM-2 망각곡선 연동',
    accentText: 'text-amber-600 dark:text-amber-400',
    accentBg: 'bg-amber-50 dark:bg-amber-950/40',
    icon: Gamepad2,
  },
  {
    id: 'dictionary',
    tab: 'dictionary',
    title: '상업용 오픈 사전 & AI 단어장',
    subtitle: '3,210 기본 어휘 + 외부 사전 실시간 검색',
    description:
      '내장 초등·중학·수능 3,210단어 외에도 FreeDictionary와 Wiktionary, AI 어원 풀이를 결합해 원하는 단어를 바로 추가할 수 있습니다.',
    howToUse: '검색창에 영단어를 입력해 IPA·파생어·예문을 확인한 뒤 내 단어장에 담으세요.',
    highlightLabel: '3,210 필수 어휘 탑재 · 원클릭 추가',
    accentText: 'text-emerald-600 dark:text-emerald-400',
    accentBg: 'bg-emerald-50 dark:bg-emerald-950/40',
    icon: Search,
  },
];

export const FirstUserGuideModal: React.FC<FirstUserGuideModalProps> = ({
  isOpen,
  userProfile,
  vocabCount,
  masteredCount = 0,
  dueCount = 0,
  streakDays = 1,
  onApplyQuickSetup,
  onStartFocusRoutine,
  onNavigateTab,
  onOpenJsonBackup,
  onOpenPetSanctuary,
  onClose,
}) => {
  const [step, setStep] = useState<number>(0);
  const [draftName, setDraftName] = useState<string>(
    () => userProfile?.name || DEFAULT_USER_PROFILE.name
  );
  const [draftAvatar, setDraftAvatar] = useState<string>(
    () => userProfile?.avatar || DEFAULT_USER_PROFILE.avatar
  );
  const [draftGrade, setDraftGrade] = useState<StudyGradeLevel>(
    () => userProfile?.grade || DEFAULT_USER_PROFILE.grade
  );
  const [draftGoal, setDraftGoal] = useState<number>(
    () => userProfile?.dailyWordGoal || DEFAULT_USER_PROFILE.dailyWordGoal
  );
  const [demoSpeed, setDemoSpeed] = useState<number>(
    () => speechService.getSettings().speed || 0.9
  );
  const [isDemoSpeaking, setIsDemoSpeaking] = useState<boolean>(false);
  const [selectedModeIdx, setSelectedModeIdx] = useState<number>(0);
  const scrollBodyRef = useRef<HTMLDivElement>(null);

  const petState = useMemo(() => (isOpen ? loadPetState() : null), [isOpen]);
  const petName = petState?.name || '루미';
  const petStage = petState?.stage || 1;
  const petCoins = petState?.coins || 0;

  useEffect(() => {
    if (!isOpen) {
      speechService.stop();
      setIsDemoSpeaking(false);
      return;
    }
    setStep(0);
    setDraftName(userProfile?.name || DEFAULT_USER_PROFILE.name);
    setDraftAvatar(userProfile?.avatar || DEFAULT_USER_PROFILE.avatar);
    setDraftGrade(userProfile?.grade || DEFAULT_USER_PROFILE.grade);
    setDraftGoal(userProfile?.dailyWordGoal || DEFAULT_USER_PROFILE.dailyWordGoal);
    setDemoSpeed(speechService.getSettings().speed || 0.9);
    setIsDemoSpeaking(false);
  }, [isOpen, userProfile]);

  useEffect(() => {
    if (step !== 1 && isDemoSpeaking) {
      speechService.stop();
      setIsDemoSpeaking(false);
    }
    if (step !== 0 && typeof document !== 'undefined') {
      const active = document.activeElement;
      if (active instanceof HTMLInputElement || active instanceof HTMLTextAreaElement) {
        active.blur();
      }
    }
    if (scrollBodyRef.current) {
      scrollBodyRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [step, isDemoSpeaking]);

  useEffect(() => {
    return () => {
      speechService.stop();
    };
  }, []);

  const buildMergedProfile = useCallback((): UserProfile => {
    const cleanName = draftName.trim() || DEFAULT_USER_PROFILE.name;
    const clampedGoal = Math.max(5, Math.min(100, Math.round(draftGoal || 20)));
    const gradeMeta =
      GRADE_LEVEL_OPTIONS.find((opt) => opt.id === draftGrade) || GRADE_LEVEL_OPTIONS[2];
    const base = userProfile || DEFAULT_USER_PROFILE;

    return {
      ...base,
      id: base.id || DEFAULT_USER_PROFILE.id,
      name: cleanName,
      avatar: draftAvatar || DEFAULT_USER_PROFILE.avatar,
      grade: gradeMeta.id,
      gradeLabel: gradeMeta.label,
      dailyWordGoal: clampedGoal,
      createdAt: base.createdAt || new Date().toISOString(),
      isLocked: true,
    };
  }, [draftName, draftAvatar, draftGrade, draftGoal, userProfile]);

  const handleFinishAndClose = useCallback(
    (options?: { playCompleteSfx?: boolean; nextAction?: () => void }) => {
      speechService.stop();
      setIsDemoSpeaking(false);
      const merged = buildMergedProfile();
      onApplyQuickSetup(merged);
      markFirstUserGuideCompleted();
      if (options?.playCompleteSfx) {
        playSfx('goal_complete');
      }
      onClose();
      if (options?.nextAction) {
        options.nextAction();
      }
    },
    [buildMergedProfile, onApplyQuickSetup, onClose]
  );

  const handleDismiss = useCallback(() => {
    speechService.stop();
    setIsDemoSpeaking(false);
    // 첫 방문자가 건너뛰어도 기본 프로필을 생성해 두 번째 모달이 겹쳐 뜨지 않도록 보호
    if (!userProfile) {
      onApplyQuickSetup(buildMergedProfile());
    }
    markFirstUserGuideCompleted();
    onClose();
  }, [userProfile, onApplyQuickSetup, buildMergedProfile, onClose]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleDismiss();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, handleDismiss]);

  const handleToggleDemoSpeech = useCallback(
    (startCharIndex?: number) => {
      if (isDemoSpeaking && startCharIndex === undefined) {
        speechService.stop();
        setIsDemoSpeaking(false);
        return;
      }
      playSfx('ui_click');
      setIsDemoSpeaking(true);
      speechService.speakOnce(DEMO_BATON_SENTENCE, 'en-US', demoSpeed, {
        sourceId: DEMO_BATON_SOURCE_ID,
        startFromChar: startCharIndex,
        onStart: () => setIsDemoSpeaking(true),
        onEnd: () => setIsDemoSpeaking(false),
        onError: () => setIsDemoSpeaking(false),
      });
    },
    [isDemoSpeaking, demoSpeed]
  );

  const handleSelectDemoSpeed = (speed: number) => {
    setDemoSpeed(speed);
    speechService.setSpeed(speed);
    playSfx('ui_tab');
  };

  if (!isOpen) return null;

  const estimatedMinutesPerDay = Math.max(3, Math.round(draftGoal * 0.25));
  const weeklyTargetWords = draftGoal * 7;
  const activeMode = MODE_EXPLORER_ITEMS[selectedModeIdx] || MODE_EXPLORER_ITEMS[0];
  const ActiveModeIcon = activeMode.icon;
  const currentStepMeta = GUIDE_STEPS[step] || GUIDE_STEPS[0];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="first-user-guide-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleDismiss();
      }}
      className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center wl-modal-backdrop"
    >
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl sm:rounded-3xl w-full max-w-4xl wl-modal-panel flex flex-col overflow-hidden shadow-2xl">
        {/* Compact Header + Stepper */}
        <div className="px-5 sm:px-6 pt-4 pb-3.5 border-b border-slate-200 dark:border-slate-800 shrink-0 space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                <span className="font-semibold text-indigo-600 dark:text-indigo-400">
                  WordLoop 처음 사용법 안내
                </span>
                <span>·</span>
                <span className="tabular-nums">
                  {step + 1} / {GUIDE_STEPS.length}단계
                </span>
                <span>·</span>
                <span>언제든 상단 ? 버튼으로 다시 열 수 있어요</span>
              </div>
              <h2
                id="first-user-guide-title"
                className="font-display text-lg sm:text-xl font-extrabold tracking-tight text-slate-900 dark:text-white mt-0.5 truncate"
              >
                {currentStepMeta.title}
              </h2>
            </div>

            <button
              type="button"
              onClick={handleDismiss}
              aria-label="사용법 안내 닫기"
              className="min-w-[44px] min-h-[44px] -mr-2 -mt-1 flex items-center justify-center rounded-xl text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Interactive Step Tabs */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
            {GUIDE_STEPS.map((item) => {
              const isCurrent = item.id === step;
              const isVisited = item.id < step;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    playSfx('ui_tab');
                    setStep(item.id);
                  }}
                  className={`min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-semibold text-left flex items-center justify-between gap-2 transition-colors cursor-pointer border ${
                    isCurrent
                      ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-950 border-slate-900 dark:border-white'
                      : isVisited
                      ? 'bg-indigo-50/70 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800 hover:bg-indigo-100/70 dark:hover:bg-indigo-950/60'
                      : 'bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <span className="truncate">{item.shortLabel}</span>
                  {isVisited && <Check className="w-3.5 h-3.5 shrink-0" />}
                </button>
              );
            })}
          </div>
        </div>

        {/* Scrollable Two-Zone Interactive Body */}
        <div ref={scrollBodyRef} className="flex-1 overflow-y-auto p-5 sm:p-6">
          {/* STEP 1: Welcome + Quick Learner Name & Daily Word Goal Setup */}
          {step === 0 && (
            <div className="grid grid-cols-1 md:grid-cols-[1.02fr_0.98fr] gap-5 items-stretch">
              {/* Left Stage: Live Learner Preview */}
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-5 flex flex-col justify-between gap-5">
                <div className="space-y-4">
                  <div className="flex items-center gap-3.5">
                    <div className="w-14 h-14 rounded-2xl bg-indigo-600/10 dark:bg-indigo-500/20 border border-indigo-200 dark:border-indigo-700/60 flex items-center justify-center text-3xl shrink-0">
                      <span>{draftAvatar}</span>
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                        실시간 학습 카드 미리보기
                      </div>
                      <div className="font-display text-lg font-extrabold text-slate-900 dark:text-white truncate">
                        {draftName.trim() || DEFAULT_USER_PROFILE.name}님의 단어장
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        {GRADE_LEVEL_OPTIONS.find((g) => g.id === draftGrade)?.label ||
                          DEFAULT_USER_PROFILE.gradeLabel}
                      </div>
                    </div>
                  </div>

                  {/* Clean Ledger-style Goal Projection */}
                  <div className="grid grid-cols-3 gap-2.5 pt-2 border-t border-slate-200 dark:border-slate-800">
                    <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                      <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                        하루 목표
                      </div>
                      <div className="text-lg font-extrabold font-mono-tabular tabular-nums text-indigo-600 dark:text-indigo-400 mt-0.5">
                        {draftGoal}단어
                      </div>
                    </div>
                    <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                      <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                        예상 소요
                      </div>
                      <div className="text-lg font-extrabold font-mono-tabular tabular-nums text-slate-900 dark:text-white mt-0.5">
                        약 {estimatedMinutesPerDay}분
                      </div>
                    </div>
                    <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                      <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                        일주일 누적
                      </div>
                      <div className="text-lg font-extrabold font-mono-tabular tabular-nums text-emerald-600 dark:text-emerald-400 mt-0.5">
                        {weeklyTargetWords}단어
                      </div>
                    </div>
                  </div>
                </div>

                <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed space-y-1.5">
                  <div className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <BookOpen className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                    <span>지금 바로 준비된 학습 자산</span>
                  </div>
                  <p className="tabular-nums text-slate-600 dark:text-slate-300">
                    수록 단어 {vocabCount.toLocaleString()}개 · 완벽 암기 {masteredCount.toLocaleString()}개 · 오늘 복습 대기 {dueCount.toLocaleString()}개 · 연속 {streakDays}일차
                  </p>
                </div>
              </div>

              {/* Right Control Deck: Name, Avatar, Grade & Daily Goal */}
              <div className="space-y-4">
                <div>
                  <label
                    htmlFor="guide-learner-name"
                    className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1.5"
                  >
                    학습자 이름 (홈 인사말과 프로필에 표시)
                  </label>
                  <input
                    id="guide-learner-name"
                    type="text"
                    maxLength={24}
                    value={draftName}
                    onChange={(e) => setDraftName(e.target.value)}
                    placeholder="예: 민준, Sarah, 영어마스터"
                    className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <div className="text-xs font-bold text-slate-700 dark:text-slate-200 mb-1.5">
                    대표 아바타 선택
                  </div>
                  <div className="grid grid-cols-6 gap-1.5">
                    {AVATAR_PRESETS.slice(0, 6).map((preset) => {
                      const active = draftAvatar === preset.emoji;
                      return (
                        <button
                          key={preset.emoji}
                          type="button"
                          onClick={() => {
                            setDraftAvatar(preset.emoji);
                            playSfx('ui_click');
                          }}
                          title={preset.label}
                          aria-label={preset.label}
                          className={`min-h-[44px] rounded-xl text-xl flex items-center justify-center border transition-colors cursor-pointer ${
                            active
                              ? 'bg-indigo-50 dark:bg-indigo-950/60 border-indigo-500 ring-1 ring-indigo-500'
                              : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700'
                          }`}
                        >
                          {preset.emoji}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
                      하루 목표 단어 수
                    </span>
                    <span className="text-xs font-mono-tabular tabular-nums font-bold text-indigo-600 dark:text-indigo-400">
                      {draftGoal}단어 / 일
                    </span>
                  </div>
                  <div className="grid grid-cols-4 gap-1.5 mb-2">
                    {GOAL_PRESETS.map((preset) => {
                      const active = draftGoal === preset;
                      return (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => {
                            setDraftGoal(preset);
                            playSfx('ui_tab');
                          }}
                          className={`min-h-[44px] rounded-xl text-xs font-bold tabular-nums border transition-colors cursor-pointer ${
                            active
                              ? 'bg-indigo-600 text-white border-indigo-600'
                              : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700'
                          }`}
                        >
                          {preset}단어
                        </button>
                      );
                    })}
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setDraftGoal((prev) => Math.max(5, prev - 5));
                        playSfx('ui_click');
                      }}
                      className="min-w-[44px] min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer"
                      aria-label="일일 목표 5단어 줄이기"
                    >
                      -5
                    </button>
                    <input
                      type="range"
                      min={5}
                      max={100}
                      step={5}
                      value={draftGoal}
                      onChange={(e) => setDraftGoal(Number(e.target.value))}
                      aria-label="일일 목표 단어 슬라이더"
                      className="flex-1 accent-indigo-600 cursor-pointer"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setDraftGoal((prev) => Math.min(100, prev + 5));
                        playSfx('ui_click');
                      }}
                      className="min-w-[44px] min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer"
                      aria-label="일일 목표 5단어 늘리기"
                    >
                      +5
                    </button>
                  </div>
                </div>

                <div>
                  <div className="text-xs font-bold text-slate-700 dark:text-slate-200 mb-1.5">
                    추천 학습 수준 (프로필에서 언제든 변경)
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                    {GRADE_LEVEL_OPTIONS.slice(0, 3).map((opt) => {
                      const active = draftGrade === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => {
                            setDraftGrade(opt.id);
                            playSfx('ui_click');
                          }}
                          className={`min-h-[44px] px-2.5 py-2 rounded-xl border text-left transition-colors cursor-pointer ${
                            active
                              ? 'bg-indigo-50 dark:bg-indigo-950/60 border-indigo-500 text-indigo-700 dark:text-indigo-300'
                              : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700'
                          }`}
                        >
                          <div className="text-xs font-bold truncate">
                            {opt.icon} {opt.label.split(' ')[0]}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: 3-Minute Focus Routine + Live Speed-Synced Baton Demo */}
          {step === 1 && (
            <div className="grid grid-cols-1 md:grid-cols-[0.95fr_1.05fr] gap-5 items-stretch">
              {/* Left Stage: 3-Step Routine Diagram */}
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-5 flex flex-col justify-between gap-4">
                <div>
                  <div className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                    매일 딱 3분이면 충분해요
                  </div>
                  <h3 className="font-display text-base font-extrabold text-slate-900 dark:text-white mt-0.5">
                    고민 없이 따라가는 3단계 SM-2 집중 루틴
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                    홈 화면에서 <strong>오늘의 3분 루틴 시작</strong>을 누르면, 망각곡선(SM-2) 기준으로 오늘 꼭 봐야 할 핵심 단어를 자동으로 뽑아 3단계로 훈련합니다.
                  </p>
                </div>

                <div className="space-y-2.5">
                  {[
                    {
                      num: '01',
                      title: '원어민 듣고 예문 이해',
                      desc: '단어 발음과 실생활 예문을 들으며 눈으로 뜻을 익힙니다.',
                    },
                    {
                      num: '02',
                      title: '4지선다 회상 테스트',
                      desc: '방금 본 뜻을 4개 보기 중에서 빠르게 떠올려 봅니다.',
                    },
                    {
                      num: '03',
                      title: 'SM-2 난이도 자기 평가',
                      desc: '다시·어려움·적당·쉬움을 고르면 다음 복습 날짜가 자동 예약됩니다.',
                    },
                  ].map((stage) => (
                    <div
                      key={stage.num}
                      className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-start gap-3"
                    >
                      <span className="w-7 h-7 rounded-lg bg-indigo-600 text-white font-mono-tabular tabular-nums text-xs font-bold flex items-center justify-center shrink-0">
                        {stage.num}
                      </span>
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-slate-900 dark:text-white">
                          {stage.title}
                        </div>
                        <div className="text-[11.5px] text-slate-600 dark:text-slate-400 mt-0.5 leading-relaxed">
                          {stage.desc}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right Interactive Control Deck: Live Speed-Synced Baton Sandbox */}
              <div className="rounded-2xl border border-indigo-200 dark:border-indigo-800/70 bg-white dark:bg-slate-900 p-5 flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400 flex items-center gap-1.5">
                      <SlidersHorizontal className="w-3.5 h-3.5" />
                      <span>말하기 속도 연동 지시봉 직접 체험</span>
                    </span>
                    <span className="text-xs font-mono-tabular tabular-nums font-semibold text-slate-500 dark:text-slate-400">
                      현재 속도 {demoSpeed.toFixed(1)}x
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    <strong>원어민 듣기</strong>를 누르면 말하는 속도에 맞춰 지시봉이 단어를 따라 움직입니다. 문장 속 원하는 단어를 클릭하면 그 단어부터 바로 이어서 들려줍니다.
                  </p>
                </div>

                {/* Live Baton Stage */}
                <div className="rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-2.5">
                  <div className="text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-relaxed">
                    <BatonTrackedText
                      text={DEMO_BATON_SENTENCE}
                      sourceIds={[DEMO_BATON_SOURCE_ID]}
                      onWordClick={(charIdx) => handleToggleDemoSpeech(charIdx)}
                      wordClickTitle="이 단어부터 이어 듣기"
                    />
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {DEMO_BATON_MEANING}
                  </p>
                </div>

                {/* Playback & Speed Controls */}
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleToggleDemoSpeech()}
                      className={`min-h-[44px] px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-colors cursor-pointer ${
                        isDemoSpeaking
                          ? 'bg-rose-600 hover:bg-rose-500 text-white'
                          : 'bg-indigo-600 hover:bg-indigo-500 text-white'
                      }`}
                    >
                      {isDemoSpeaking ? (
                        <>
                          <Square className="w-3.5 h-3.5 fill-current" />
                          <span>재생 정지</span>
                        </>
                      ) : (
                        <>
                          <Volume2 className="w-4 h-4" />
                          <span>원어민 듣기 체험</span>
                        </>
                      )}
                    </button>

                    <div className="flex items-center gap-1 ml-auto">
                      {[0.8, 0.9, 1.1, 1.3].map((spd) => {
                        const active = Math.abs(demoSpeed - spd) < 0.05;
                        return (
                          <button
                            key={spd}
                            type="button"
                            onClick={() => handleSelectDemoSpeed(spd)}
                            className={`min-h-[44px] px-3 rounded-xl text-xs font-mono-tabular tabular-nums font-bold border transition-colors cursor-pointer ${
                              active
                                ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-950 border-slate-900 dark:border-white'
                                : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700'
                            }`}
                          >
                            {spd.toFixed(1)}x
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    이 속도 설정은 실제 단어장과 오디오 바에도 즉시 반영됩니다.
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: Core Modes Explorer (Pronunciation, AI Roleplay, Games, Dictionary) */}
          {step === 2 && (
            <div className="grid grid-cols-1 md:grid-cols-[0.9fr_1.1fr] gap-5 items-stretch">
              {/* Left Selector Deck */}
              <div className="space-y-2">
                <div className="text-xs font-bold text-slate-500 dark:text-slate-400 mb-1">
                  궁금한 핵심 기능을 선택해 보세요
                </div>
                {MODE_EXPLORER_ITEMS.map((item, idx) => {
                  const Icon = item.icon;
                  const active = idx === selectedModeIdx;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setSelectedModeIdx(idx);
                        playSfx('ui_tab');
                      }}
                      className={`w-full min-h-[60px] p-3.5 rounded-2xl border text-left flex items-center gap-3 transition-colors cursor-pointer ${
                        active
                          ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-950 border-slate-900 dark:border-white'
                          : 'bg-white dark:bg-slate-800/60 text-slate-800 dark:text-slate-100 border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
                      }`}
                    >
                      <div
                        className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                          active
                            ? 'bg-white/15 dark:bg-slate-900/10 text-white dark:text-slate-950'
                            : `${item.accentBg} ${item.accentText}`
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-extrabold truncate">{item.title}</div>
                        <div
                          className={`text-[11px] truncate mt-0.5 ${
                            active
                              ? 'text-slate-300 dark:text-slate-600'
                              : 'text-slate-500 dark:text-slate-400'
                          }`}
                        >
                          {item.subtitle}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Right Stage: Selected Mode Showcase */}
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-5 flex flex-col justify-between gap-4">
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${activeMode.accentBg} ${activeMode.accentText}`}
                    >
                      <ActiveModeIcon className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                        {activeMode.highlightLabel}
                      </div>
                      <h3 className="font-display text-base sm:text-lg font-extrabold text-slate-900 dark:text-white truncate">
                        {activeMode.title}
                      </h3>
                    </div>
                  </div>

                  <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                    {activeMode.description}
                  </p>

                  <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    <span className="font-bold text-slate-900 dark:text-white">활용 팁 · </span>
                    {activeMode.howToUse}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">
                    상단 내비게이션 또는 탐색 메뉴에서 언제든 전환할 수 있습니다.
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      handleFinishAndClose({
                        playCompleteSfx: true,
                        nextAction: () => onNavigateTab(activeMode.tab),
                      })
                    }
                    className="min-h-[44px] px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <span>이 모드로 바로 이동</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* STEP 4: Pet Companion + 100% On-Device Safety + Final Launch CTA */}
          {step === 3 && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Study Pet Companion Card */}
                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-5 flex flex-col justify-between gap-4">
                  <div className="space-y-2.5">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-2xl bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
                        <Heart className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="text-[11px] font-semibold text-rose-600 dark:text-rose-400">
                          Stage {petStage} · {petCoins}코인 보유 중
                        </div>
                        <h3 className="font-display text-base font-extrabold text-slate-900 dark:text-white">
                          학습 펫 &apos;{petName}&apos;와 함께 성장해요
                        </h3>
                      </div>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      단어를 듣고 퀴즈를 풀 때마다 펫 경험치와 코인이 쌓여 5단계로 진화합니다. 연속 학습을 하루 놓쳐도 <strong>스트릭 보호막</strong>이 기록을 지켜줍니다.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      handleFinishAndClose({
                        playCompleteSfx: true,
                        nextAction: onOpenPetSanctuary,
                      })
                    }
                    className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-bold text-slate-800 dark:text-slate-100 flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <Heart className="w-4 h-4 text-rose-500" />
                    <span>{petName} 키우기 방 열어보기</span>
                  </button>
                </div>

                {/* 3-Tier Local Storage & Backup Card */}
                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-5 flex flex-col justify-between gap-4">
                  <div className="space-y-2.5">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                        <HardDrive className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                          회원가입 없음 · 3계층 온디바이스 저장
                        </div>
                        <h3 className="font-display text-base font-extrabold text-slate-900 dark:text-white">
                          내 학습 기록은 기기에 안전하게 보관됩니다
                        </h3>
                      </div>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      모든 단어·문장·녹음·프로필은 서버에 업로드되지 않고 내 기기(빠른 캐시 + IndexedDB + 선택적 로컬 폴더)에 저장됩니다. 압축 백업(<code>.json.gz</code>)으로 다른 기기에도 쉽게 옮길 수 있어요.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      handleFinishAndClose({
                        playCompleteSfx: true,
                        nextAction: onOpenJsonBackup,
                      })
                    }
                    className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-bold text-slate-800 dark:text-slate-100 flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <HardDrive className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    <span>로컬 저장소 · 백업 설정 열기</span>
                  </button>
                </div>
              </div>

              {/* Final Ready Summary Strip */}
              <div className="rounded-2xl border border-indigo-200 dark:border-indigo-800/70 bg-indigo-50/70 dark:bg-indigo-950/30 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="text-xs font-bold text-indigo-700 dark:text-indigo-300 flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4" />
                    <span>준비 완료</span>
                  </div>
                  <p className="text-sm font-extrabold text-slate-900 dark:text-white">
                    {draftAvatar} {draftName.trim() || DEFAULT_USER_PROFILE.name}님 · 하루 {draftGoal}단어 목표로 시작할까요?
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    설정은 저장되며 언제든 상단 프로필 또는 ? 도움말 버튼에서 다시 바꿀 수 있습니다.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleFinishAndClose({ playCompleteSfx: true })}
                    className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-bold text-slate-800 dark:text-slate-100 cursor-pointer"
                  >
                    홈에서 둘러보기
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      handleFinishAndClose({
                        playCompleteSfx: true,
                        nextAction: onStartFocusRoutine,
                      })
                    }
                    className="min-h-[44px] px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-extrabold flex items-center gap-2 cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>오늘의 3분 루틴 바로 시작</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Fixed Compact Footer */}
        <div className="px-3.5 sm:px-6 py-3 sm:py-3.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/60 flex flex-wrap items-center justify-between gap-2 shrink-0">
          <button
            type="button"
            onClick={handleDismiss}
            className="min-h-[44px] px-2.5 sm:px-3 py-2 rounded-xl text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-100 hover:bg-slate-200/60 dark:hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
          >
            나중에 보기<span className="hidden sm:inline"> (건너뛰기)</span>
          </button>

          <div className="flex items-center gap-1.5 sm:gap-2 ml-auto">
            {step > 0 && (
              <button
                type="button"
                onClick={() => {
                  playSfx('ui_tab');
                  setStep((prev) => Math.max(0, prev - 1));
                }}
                className="min-h-[44px] px-3 sm:px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>이전</span>
              </button>
            )}

            {step < GUIDE_STEPS.length - 1 ? (
              <button
                type="button"
                onClick={() => {
                  playSfx('ui_tab');
                  setStep((prev) => Math.min(GUIDE_STEPS.length - 1, prev + 1));
                }}
                className="min-h-[44px] px-4 sm:px-5 py-2 rounded-xl bg-slate-900 dark:bg-white hover:bg-slate-800 dark:hover:bg-slate-100 text-white dark:text-slate-950 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>다음 단계</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() =>
                  handleFinishAndClose({
                    playCompleteSfx: true,
                    nextAction: onStartFocusRoutine,
                  })
                }
                className="min-h-[44px] px-3.5 sm:px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Check className="w-3.5 h-3.5" />
                <span>설정 저장하고 시작하기</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

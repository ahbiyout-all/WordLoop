import React, { useState, useEffect, useRef, useMemo } from 'react';
import { X, Mic, MicOff, Volume2, RotateCcw, CheckCircle2, AlertCircle, Award, History, Play, Pause, Trash2, Activity, Sparkles, Zap, BarChart3, TrendingUp, HelpCircle, Laptop, Smartphone, Settings, ShieldAlert, RefreshCw, Check, ChevronRight, Trophy, Target, XCircle, AlertTriangle, CircleDashed, ArrowRight, Flame, Crown, Coins, Heart, Gift } from 'lucide-react';
import { speechService } from '../services/speechService';
import { PronunciationResult, VocabItem, SentenceItem, UserProfile } from '../types';
import { DEFAULT_VOCAB, DEFAULT_SENTENCES } from '../data/defaultVocab';
import { hydrateCompactVocab, hydrateCompactSentences } from '../services/deviceStorageService';
import { AudioWaveform } from './AudioWaveform';
import { PronunciationCorrectionReport } from './PronunciationCorrectionReport';
import { buildLocalPronunciationCorrectionReport } from '../utils/phonemeAnalysisUtils';
import { ShadowingQuizView } from './ShadowingQuizView';
import { ShadowAudioRecorder } from './ShadowAudioRecorder';
import { recordPronunciationDone } from '../services/habitQuestService';
import { getPronunciationMasterBadgeStatus } from '../services/badgeService';
import { playSfx } from '../services/sfxEngine';
import { BatonTrackedText } from './BatonTrackedText';
import {
  loadPetState,
  rewardPronunciationComboBonus,
  PET_UPDATED_EVENT,
  PetCompanionState,
  getStageInfo,
} from '../services/petCompanionService';
import {
  awardPronunciationComboExp,
  getPronunciationBonusExp,
  PronunciationComboState,
  loadPronunciationComboState,
  savePronunciationComboState,
} from '../services/studentGamificationService';
import { confettiService } from '../services/confettiService';
import {
  getVoiceHistoryForTarget,
  saveVoiceRecordingForTarget,
  formatVoiceRecordedTime,
  SavedVoiceSnapshot,
} from '../services/voiceHistoryService';
import {
  createLiveSilenceDetector,
  LiveSilenceDetector,
  SilenceStopReason,
  VoiceSegmentResult,
  SyllableDiagnostic,
  generateReferenceWaveform,
  alignUserWaveformToReference,
  analyzeSyllablesAndDiscrepancies,
  decodeAndExtractVoiceSegment,
} from '../utils/audioWaveformUtils';
import {
  PronunciationWeeklyTrendChart,
  PronunciationHistoryItem,
  DailyTrendPoint,
  computeWeeklyPronunciationTrend,
} from './PronunciationTrendChart';
import {
  loadPronunciationHistory,
  savePronunciationHistoryItem,
  clearPronunciationHistory,
  getPronunciationGoalFromStorage,
  usePronunciationHistory,
} from '../hooks/usePronunciationHistory';

export type { PronunciationHistoryItem, DailyTrendPoint };
export {
  loadPronunciationHistory,
  savePronunciationHistoryItem,
  clearPronunciationHistory,
  getPronunciationGoalFromStorage,
  computeWeeklyPronunciationTrend,
  PronunciationWeeklyTrendChart,
  usePronunciationHistory,
};



export interface AudioSnippet {
  id: string;
  timestamp: string;
  targetText: string;
  transcript: string;
  score?: number;
  audioUrl: string;
}





export function getFavoriteItemsList(): { text: string; source: 'bookmark' | 'fallback'; type: 'word' | 'sentence' }[] {
  const list: { text: string; source: 'bookmark' | 'fallback'; type: 'word' | 'sentence' }[] = [];

  try {
    const rawVocab = localStorage.getItem('wordloop_vocab');
    if (rawVocab) {
      const vocabItems: VocabItem[] = hydrateCompactVocab(rawVocab, DEFAULT_VOCAB);
      vocabItems.forEach((v) => {
        if (v.isBookmarked) {
          if (v.word) list.push({ text: v.word, source: 'bookmark', type: 'word' });
          if (v.sentence) list.push({ text: v.sentence, source: 'bookmark', type: 'sentence' });
        }
      });
    }

    const rawSentences = localStorage.getItem('wordloop_sentences');
    if (rawSentences) {
      const sentenceItems: SentenceItem[] = hydrateCompactSentences(rawSentences, DEFAULT_SENTENCES);
      sentenceItems.forEach((s) => {
        if (s.isBookmarked && s.text) {
          list.push({ text: s.text, source: 'bookmark', type: 'sentence' });
        }
      });
    }
  } catch (e) {
    console.warn('Failed to parse bookmarked items:', e);
  }

  if (list.length > 0) {
    return list;
  }

  try {
    const rawVocab = localStorage.getItem('wordloop_vocab');
    if (rawVocab) {
      const vocabItems: VocabItem[] = hydrateCompactVocab(rawVocab, DEFAULT_VOCAB);
      vocabItems.forEach((v) => {
        if (v.word) list.push({ text: v.word, source: 'fallback', type: 'word' });
      });
    }
  } catch (e) {}

  if (list.length === 0) {
    const fallbackSamples = [
      'Opportunity favors the prepared mind.',
      'Consistency is the key to mastering English.',
      'Practice makes perfect.',
      'Pronunciation improves with daily practice.',
      'Believe in yourself and keep learning.',
    ];
    return fallbackSamples.map((text) => ({ text, source: 'fallback', type: 'sentence' }));
  }

  return list;
}

interface PronunciationModalProps {
  isOpen: boolean;
  targetText: string;
  onClose: () => void;
  onSuccessEvaluation?: () => void; // Option to record goal achievement
  onOpenProfileModal?: () => void;
  userProfile?: UserProfile | null;
  onOpenRecordingHistory?: () => void;
}

export const PronunciationModal: React.FC<PronunciationModalProps> = ({
  isOpen,
  targetText,
  onClose,
  onSuccessEvaluation,
  onOpenProfileModal,
  userProfile,
  onOpenRecordingHistory,
}) => {
  const [activeTab, setActiveTab] = useState<'practice' | 'shadowRecorder' | 'shadowingQuiz' | 'recordings' | 'history'>('practice');
  const [pronunciationHistory, setPronunciationHistory] = useState<PronunciationHistoryItem[]>(() => loadPronunciationHistory());
  const [pronGoal, setPronGoal] = useState(() => getPronunciationGoalFromStorage());
  const isMasterBadgeUnlocked = useMemo(() => {
    return getPronunciationMasterBadgeStatus(userProfile).isUnlocked;
  }, [userProfile]);

  useEffect(() => {
    const syncGoal = () => setPronGoal(getPronunciationGoalFromStorage());
    window.addEventListener('wordloop_pronunciation_completed', syncGoal);
    window.addEventListener('wordloop_update_pronunciation_goal_target', syncGoal);
    return () => {
      window.removeEventListener('wordloop_pronunciation_completed', syncGoal);
      window.removeEventListener('wordloop_update_pronunciation_goal_target', syncGoal);
    };
  }, []);

  const handleSetGoalTarget = (count: number) => {
    window.dispatchEvent(new CustomEvent('wordloop_update_pronunciation_goal_target', { detail: { targetCount: count } }));
    setPronGoal((prev) => ({ ...prev, targetCount: count }));
  };

  const [currentTargetText, setCurrentTargetText] = useState(targetText);
  const currentTargetTextRef = useRef(currentTargetText);
  currentTargetTextRef.current = currentTargetText;
  const handleEvaluationCompletedRef = useRef<(finalTranscript: string) => void>(() => {});
  const [randomQuizToast, setRandomQuizToast] = useState<{ text: string; isBookmark: boolean } | null>(null);
  const [isFlipping, setIsFlipping] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setCurrentTargetText(targetText);
      currentTargetTextRef.current = targetText;
      setRandomQuizToast(null);
      setIsFlipping(false);
      setMicErrorNotice(null);
      setShowMicGuideModal(false);
    }
  }, [isOpen, targetText]);
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [result, setResult] = useState<PronunciationResult | null>(null);
  const [recognition, setRecognition] = useState<any>(null);
  const [browserSupported, setBrowserSupported] = useState(true);
  const [activeMediaStream, setActiveMediaStream] = useState<MediaStream | null>(null);
  const [latestRecordedAudioUrl, setLatestRecordedAudioUrl] = useState<string | null>(null);
  const [latestAudioBlob, setLatestAudioBlob] = useState<Blob | null>(null);
  const [trimmedAudioUrl, setTrimmedAudioUrl] = useState<string | null>(null);
  const [userVoiceSegment, setUserVoiceSegment] = useState<VoiceSegmentResult | null>(null);
  const [isPlayingLatestAudio, setIsPlayingLatestAudio] = useState(false);
  const [isPlayingTargetAudio, setIsPlayingTargetAudio] = useState(false);
  const [autoStopReason, setAutoStopReason] = useState<SilenceStopReason | null>(null);
  const [evaluationSeq, setEvaluationSeq] = useState<number>(0);
  const [hasListenedTarget, setHasListenedTarget] = useState<boolean>(false);
  const syllableReportRef = useRef<HTMLDivElement | null>(null);

  // 90+ Accuracy Pronunciation Combo Meter & Pet / Student EXP Bonus States
  const [comboState, setComboState] = useState<PronunciationComboState>(() => loadPronunciationComboState());
  const comboStateRef = useRef<PronunciationComboState>(comboState);
  comboStateRef.current = comboState;
  const [comboAnimState, setComboAnimState] = useState<'idle' | 'surge' | 'milestone' | 'break'>('idle');
  const [comboAnimSeq, setComboAnimSeq] = useState<number>(0);
  const [latestComboReward, setLatestComboReward] = useState<{
    combo: number;
    studentExp: number;
    petExp: number;
    petCoins: number;
    petSnacks: number;
    petSpecialTreats: number;
    petName: string;
    petStageTitle: string;
    isMilestone: boolean;
    petCapReached?: boolean;
  } | null>(null);
  const [petSnapshot, setPetSnapshot] = useState<PetCompanionState>(() => loadPetState());

  useEffect(() => {
    const syncPet = () => setPetSnapshot(loadPetState());
    window.addEventListener(PET_UPDATED_EVENT, syncPet);
    return () => window.removeEventListener(PET_UPDATED_EVENT, syncPet);
  }, []);

  useEffect(() => {
    if (isOpen) {
      setComboState(loadPronunciationComboState());
      setPetSnapshot(loadPetState());
      setComboAnimState('idle');
      setLatestComboReward(null);
    }
  }, [isOpen]);

  // Microphone permission & device troubleshooting guide states
  const [micErrorNotice, setMicErrorNotice] = useState<{
    type: 'denied' | 'not_found' | 'general';
    title: string;
    desc: string;
  } | null>(null);
  const [showMicGuideModal, setShowMicGuideModal] = useState<boolean>(false);
  const [micGuideTab, setMicGuideTab] = useState<'desktop' | 'mobile' | 'os'>('desktop');

  // Recent 3 audio snippets state
  const [recentRecordings, setRecentRecordings] = useState<AudioSnippet[]>([]);
  const [playingSnippetId, setPlayingSnippetId] = useState<string | null>(null);
  const [selectedSyllableId, setSelectedSyllableId] = useState<string | null>(null);
  const [playingSyllableId, setPlayingSyllableId] = useState<string | null>(null);
  const [showOnlyInaccurate, setShowOnlyInaccurate] = useState<boolean>(false);
  const [restoredWaveformData, setRestoredWaveformData] = useState<number[]>([]);
  const [previousVoiceSnapshot, setPreviousVoiceSnapshot] = useState<SavedVoiceSnapshot | null>(null);

  const recognitionRef = useRef<any>(null);
  const startRecoTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const localAudioBlobUrlsRef = useRef<Set<string>>(new Set());
  const latestRecordedAudioUrlRef = useRef<string | null>(null);
  latestRecordedAudioUrlRef.current = latestRecordedAudioUrl;
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const activeAudioPlayerRef = useRef<HTMLAudioElement | null>(null);
  const silenceDetectorRef = useRef<LiveSilenceDetector | null>(null);
  const syllableSegmentTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const flipTimersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  const latestTranscriptRef = useRef<string>('');
  const latestScoreRef = useRef<number | undefined>(undefined);
  const latestAudioBlobRef = useRef<Blob | null>(null);
  const latestVoiceSegmentRef = useRef<VoiceSegmentResult | null>(null);

  // Repeat Practice Mode States & Sync Refs
  const [isRepeatModeEnabled, setIsRepeatModeEnabled] = useState(false);
  const [repeatTargetCount, setRepeatTargetCount] = useState<number>(3);
  const [currentRepeatRound, setCurrentRepeatRound] = useState<number>(1);
  const [isRepeatSessionActive, setIsRepeatSessionActive] = useState(false);
  const [repeatScoresHistory, setRepeatScoresHistory] = useState<number[]>([]);
  const [nextRoundCountdown, setNextRoundCountdown] = useState<number | null>(null);

  const isRepeatModeEnabledRef = useRef(isRepeatModeEnabled);
  const isRepeatSessionActiveRef = useRef(isRepeatSessionActive);
  const currentRepeatRoundRef = useRef(currentRepeatRound);
  const repeatTargetCountRef = useRef(repeatTargetCount);
  const repeatTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const handleStartListeningRef = useRef<() => void>(() => {});

  useEffect(() => { isRepeatModeEnabledRef.current = isRepeatModeEnabled; }, [isRepeatModeEnabled]);
  useEffect(() => { isRepeatSessionActiveRef.current = isRepeatSessionActive; }, [isRepeatSessionActive]);
  useEffect(() => { currentRepeatRoundRef.current = currentRepeatRound; }, [currentRepeatRound]);
  useEffect(() => { repeatTargetCountRef.current = repeatTargetCount; }, [repeatTargetCount]);

  const clearRepeatTimer = () => {
    if (repeatTimerRef.current) {
      clearInterval(repeatTimerRef.current);
      repeatTimerRef.current = null;
    }
  };

  const handleStopRepeatSession = () => {
    clearRepeatTimer();
    setIsRepeatSessionActive(false);
    isRepeatSessionActiveRef.current = false;
    setNextRoundCountdown(null);
  };

  const handleStartRepeatSession = () => {
    clearRepeatTimer();
    setIsRepeatModeEnabled(true);
    isRepeatModeEnabledRef.current = true;
    setIsRepeatSessionActive(true);
    isRepeatSessionActiveRef.current = true;
    setCurrentRepeatRound(1);
    currentRepeatRoundRef.current = 1;
    setRepeatScoresHistory([]);
    setNextRoundCountdown(null);
    handleStartListening();
  };

  const processPronunciationComboScore = (score: number, allowSfx: boolean = true): { combo: number; is90Plus: boolean } => {
    const prev = comboStateRef.current;
    if (score >= 90) {
      const nextCombo = prev.currentCombo + 1;
      const isMilestone = nextCombo === 3 || nextCombo % 5 === 0;
      const studentExpRes = awardPronunciationComboExp(nextCombo);
      const petRes =
        nextCombo >= 2
          ? rewardPronunciationComboBonus({ combo: nextCombo, score })
          : null;

      const latestPet = petRes?.state || loadPetState();
      setPetSnapshot(latestPet);

      const nextState: PronunciationComboState = {
        currentCombo: nextCombo,
        bestCombo: Math.max(prev.bestCombo, nextCombo),
        totalStudentExpEarned: studentExpRes.totalBonusExp,
        totalPetExpEarned: prev.totalPetExpEarned + (petRes?.expDelta ?? 0),
        totalPetCoinsEarned: prev.totalPetCoinsEarned + (petRes?.coinsDelta ?? 0),
      };
      comboStateRef.current = nextState;
      setComboState(nextState);
      savePronunciationComboState(nextState);

      setComboAnimSeq((s) => s + 1);
      setComboAnimState(isMilestone ? 'milestone' : 'surge');
      setLatestComboReward({
        combo: nextCombo,
        studentExp: studentExpRes.expDelta,
        petExp: petRes?.expDelta ?? 0,
        petCoins: petRes?.coinsDelta ?? 0,
        petSnacks: petRes?.snacksDelta ?? 0,
        petSpecialTreats: petRes?.specialTreatsDelta ?? 0,
        petName: latestPet.name,
        petStageTitle: getStageInfo(latestPet.stage).title,
        isMilestone,
        petCapReached: Boolean(nextCombo >= 2 && petRes && !petRes.awarded && petRes.reason === 'daily_cap_reached'),
      });

      if (allowSfx) {
        if (nextCombo >= 2) {
          playSfx('quiz_combo', { comboCount: nextCombo });
        } else {
          playSfx('score_high');
        }
      }
      if (isMilestone) {
        confettiService.fire({ particleCount: nextCombo >= 5 ? 60 : 42, spread: 70 });
      }
      return { combo: nextCombo, is90Plus: true };
    }

    if (prev.currentCombo > 0) {
      const resetState: PronunciationComboState = {
        ...prev,
        currentCombo: 0,
      };
      comboStateRef.current = resetState;
      setComboState(resetState);
      savePronunciationComboState(resetState);
      setComboAnimSeq((s) => s + 1);
      setComboAnimState('break');
      setLatestComboReward(null);
    }

    if (allowSfx) {
      playSfx(score >= 80 ? 'score_high' : score >= 50 ? 'score_ok' : 'quiz_wrong');
    }
    return { combo: 0, is90Plus: false };
  };

  const handleEvaluationCompleted = (finalTranscript: string) => {
    if (!finalTranscript) return;
    const activeTarget = currentTargetTextRef.current;
    const evalResult = speechService.evaluatePronunciation(activeTarget, finalTranscript);
    setResult(evalResult);
    setEvaluationSeq((prev) => prev + 1);
    latestScoreRef.current = evalResult.score;
    processPronunciationComboScore(evalResult.score, true);

    const updatedHistory = savePronunciationHistoryItem({
      targetText: activeTarget,
      transcript: finalTranscript,
      score: evalResult.score,
      feedback: evalResult.feedback,
    });
    setPronunciationHistory(updatedHistory);

    saveVoiceRecordingForTarget({
      targetText: activeTarget,
      audioBlob: latestAudioBlobRef.current,
      voiceSegment: latestVoiceSegmentRef.current,
      score: evalResult.score,
      transcript: finalTranscript,
    })
      .then((saved) => {
        if (saved?.previous) {
          setPreviousVoiceSnapshot(saved.previous);
        }
      })
      .catch(() => {});

    recordPronunciationDone();

    if (evalResult.score >= 80 && onSuccessEvaluation) {
      onSuccessEvaluation();
    }

    setRepeatScoresHistory((prev) => [...prev, evalResult.score]);

    // Check repeat practice continuation
    if (isRepeatSessionActiveRef.current && isRepeatModeEnabledRef.current) {
      if (currentRepeatRoundRef.current < repeatTargetCountRef.current) {
        const nextRound = currentRepeatRoundRef.current + 1;
        setCurrentRepeatRound(nextRound);
        currentRepeatRoundRef.current = nextRound;

        let secondsLeft = 2;
        setNextRoundCountdown(secondsLeft);

        clearRepeatTimer();
        repeatTimerRef.current = setInterval(() => {
          secondsLeft -= 1;
          if (secondsLeft > 0) {
            setNextRoundCountdown(secondsLeft);
          } else {
            clearRepeatTimer();
            setNextRoundCountdown(null);
            if (isRepeatSessionActiveRef.current && isRepeatModeEnabledRef.current) {
              handleStartListeningRef.current();
            }
          }
        }, 1000);
      } else {
        handleStopRepeatSession();
      }
    }
  };
  handleEvaluationCompletedRef.current = handleEvaluationCompleted;

  const handleStartRandomBookmarkQuiz = () => {
    const items = getFavoriteItemsList();
    if (items.length === 0) return;

    let picked = items[Math.floor(Math.random() * items.length)];
    if (items.length > 1 && picked.text === currentTargetText) {
      const remaining = items.filter((i) => i.text !== currentTargetText);
      picked = remaining[Math.floor(Math.random() * remaining.length)];
    }

    if (isListening) {
      handleStopListening();
    }
    if (isRepeatSessionActive) {
      handleStopRepeatSession();
    }
    speechService.stop();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }

    setActiveTab('practice');
    setIsFlipping(true);

    flipTimersRef.current.forEach((t) => clearTimeout(t));
    flipTimersRef.current = [];

    // Halfway through 3D flip (280ms): swap target text & update toast banner
    const t1 = setTimeout(() => {
      setCurrentTargetText(picked.text);
      setRandomQuizToast({
        text: picked.text,
        isBookmark: picked.source === 'bookmark',
      });
    }, 280);

    // After full flip completes (580ms): end flip state and start listening
    const t2 = setTimeout(() => {
      setIsFlipping(false);
      handleStartListening();
    }, 580);
    flipTimersRef.current.push(t1, t2);
  };

  // Restore last recorded voice from IndexedDB whenever modal opens or currentTargetText changes
  useEffect(() => {
    if (!isOpen || !currentTargetText) return;
    let cancelled = false;
    setLatestRecordedAudioUrl(null);
    setLatestAudioBlob(null);
    setTrimmedAudioUrl(null);
    setUserVoiceSegment(null);
    setRestoredWaveformData([]);
    setPreviousVoiceSnapshot(null);
    setTranscript('');
    setResult(null);
    setEvaluationSeq(0);
    setHasListenedTarget(false);
    setRecentRecordings([]);
    setShowOnlyInaccurate(false);

    getVoiceHistoryForTarget(currentTargetText)
      .then((rec) => {
        if (cancelled || !rec || !rec.latest) return;
        if (rec.latest.audioUrl) {
          setLatestRecordedAudioUrl(rec.latest.audioUrl);
        }
        if (rec.latest.waveformSamples && rec.latest.waveformSamples.length > 0) {
          setRestoredWaveformData(rec.latest.waveformSamples);
        }
        if (rec.latest.transcript) {
          setTranscript(rec.latest.transcript);
        }
        if (rec.previous) {
          setPreviousVoiceSnapshot(rec.previous);
        }
        // Populate recentRecordings with saved latest & previous
        const list: AudioSnippet[] = [];
        if (rec.latest.audioUrl) {
          list.push({
            id: `saved-latest-${rec.updatedAt}`,
            timestamp: formatVoiceRecordedTime(rec.latest.recordedAt),
            targetText: currentTargetText,
            transcript: rec.latest.transcript || '마지막 녹음 내 목소리',
            score: rec.latest.score,
            audioUrl: rec.latest.audioUrl,
          });
        }
        if (rec.previous?.audioUrl) {
          list.push({
            id: `saved-prev-${rec.updatedAt}`,
            timestamp: formatVoiceRecordedTime(rec.previous.recordedAt),
            targetText: currentTargetText,
            transcript: rec.previous.transcript || '이전 녹음 내 목소리',
            score: rec.previous.score,
            audioUrl: rec.previous.audioUrl,
          });
        }
        if (list.length > 0) {
          setRecentRecordings(list);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [isOpen, currentTargetText]);

  // Compute reference waveform & syllable-level diagnostic report
  const referenceProfile = useMemo(() => generateReferenceWaveform(currentTargetText), [currentTargetText]);

  const alignedUserSamples = useMemo(() => {
    const sourceSamples =
      userVoiceSegment?.normalizedWaveform && userVoiceSegment.normalizedWaveform.length > 0
        ? userVoiceSegment.normalizedWaveform
        : restoredWaveformData;
    if (!sourceSamples || sourceSamples.length === 0) {
      return [];
    }
    return alignUserWaveformToReference(sourceSamples, referenceProfile.samples);
  }, [userVoiceSegment, restoredWaveformData, referenceProfile.samples]);

  const syllableDiagnostics = useMemo(() => {
    return analyzeSyllablesAndDiscrepancies(
      currentTargetText,
      referenceProfile.samples,
      alignedUserSamples,
      transcript
    );
  }, [currentTargetText, referenceProfile.samples, alignedUserSamples, transcript]);

  const hasEvaluatedReport = Boolean(
    result || alignedUserSamples.length > 0 || (transcript && !isListening)
  );

  const phonemeCorrectionReport = useMemo(() => {
    if (!hasEvaluatedReport) return null;
    const waveSamples =
      alignedUserSamples.length > 0 ? alignedUserSamples : restoredWaveformData;
    return buildLocalPronunciationCorrectionReport({
      targetText: currentTargetText,
      recognizedText: transcript,
      syllableDiagnostics,
      userWaveform: waveSamples,
      aiWaveform: referenceProfile.samples,
    });
  }, [
    hasEvaluatedReport,
    alignedUserSamples,
    restoredWaveformData,
    currentTargetText,
    transcript,
    syllableDiagnostics,
    referenceProfile.samples,
  ]);

  // Determine whether a syllable is inaccurate and should be highlighted in red
  const isSyllableInaccurate = (syl: SyllableDiagnostic): boolean => {
    if (syl.accuracyScore <= 0) return false;
    return (
      syl.accuracyScore < 75 ||
      syl.status === 'unclear' ||
      syl.status === 'low_stress'
    );
  };

  const inaccurateSyllables = useMemo(
    () => syllableDiagnostics.filter((syl) => isSyllableInaccurate(syl)),
    [syllableDiagnostics]
  );

  // Group syllables by word in sentence order for visual word-by-word syllable breakdown
  const wordSyllableGroups = useMemo(() => {
    const groups: {
      word: string;
      wordIndex: number;
      syllables: SyllableDiagnostic[];
      avgWordScore: number;
      hasInaccurate: boolean;
    }[] = [];

    syllableDiagnostics.forEach((syl) => {
      const lastGroup = groups[groups.length - 1];
      // Start a new word group if word differs or if syllable index wraps
      if (!lastGroup || lastGroup.word !== syl.word) {
        groups.push({
          word: syl.word,
          wordIndex: groups.length,
          syllables: [syl],
          avgWordScore: syl.accuracyScore,
          hasInaccurate: isSyllableInaccurate(syl),
        });
      } else {
        lastGroup.syllables.push(syl);
        const scored = lastGroup.syllables.filter((s) => s.accuracyScore > 0);
        lastGroup.avgWordScore =
          scored.length > 0
            ? Math.round(scored.reduce((a, b) => a + b.accuracyScore, 0) / scored.length)
            : 0;
        lastGroup.hasInaccurate = lastGroup.syllables.some((s) => isSyllableInaccurate(s));
      }
    });

    return groups;
  }, [syllableDiagnostics]);

  const displayedSyllableDiagnostics = useMemo(() => {
    if (showOnlyInaccurate && inaccurateSyllables.length > 0) {
      return inaccurateSyllables;
    }
    return syllableDiagnostics;
  }, [showOnlyInaccurate, inaccurateSyllables, syllableDiagnostics]);

  const getSyllableTimeRangeLabel = (syl: SyllableDiagnostic): string => {
    const totalDur =
      userVoiceSegment?.activeDurationSec ||
      userVoiceSegment?.durationSec ||
      referenceProfile.estimatedDurationSec ||
      1.2;
    const startSec = Math.max(0, (syl.startPercent / 100) * totalDur);
    const endSec = Math.min(totalDur, Math.max(startSec + 0.18, (syl.endPercent / 100) * totalDur));
    return `${startSec.toFixed(2)}s~${endSec.toFixed(2)}s`;
  };

  const reportSummary = useMemo(() => {
    if (syllableDiagnostics.length === 0) {
      return { avgScore: 0, matchedCount: 0, inaccurateCount: 0, stressScore: 0 };
    }
    const scoredItems = syllableDiagnostics.filter((s) => s.accuracyScore > 0);
    if (scoredItems.length === 0) {
      return { avgScore: result?.score ?? 0, matchedCount: 0, inaccurateCount: 0, stressScore: 0 };
    }
    const totalScore = scoredItems.reduce((acc, item) => acc + item.accuracyScore, 0);
    const avgScore = Math.round(totalScore / scoredItems.length);
    const matchedCount = scoredItems.filter((item) => !isSyllableInaccurate(item)).length;
    const inaccurateCount = scoredItems.filter((item) => isSyllableInaccurate(item)).length;
    const stressItems = scoredItems.filter((item) => item.isPrimaryStress);
    const stressScore =
      stressItems.length > 0
        ? Math.round(stressItems.reduce((acc, item) => acc + item.accuracyScore, 0) / stressItems.length)
        : avgScore;

    return { avgScore, matchedCount, inaccurateCount, stressScore };
  }, [syllableDiagnostics, result]);

  // Fallback extraction if audioUrl exists without userVoiceSegment
  useEffect(() => {
    if (latestRecordedAudioUrl && !userVoiceSegment && !isListening) {
      let cancelled = false;
      decodeAndExtractVoiceSegment(latestRecordedAudioUrl, 50)
        .then((seg) => {
          if (!cancelled && seg && seg.normalizedWaveform.length > 0) {
            setUserVoiceSegment(seg);
            if (seg.detected && seg.trimmedAudioUrl && seg.durationSec >= 0.2) {
              setTrimmedAudioUrl((prev) => prev || seg.trimmedAudioUrl!);
            }
          }
        })
        .catch(() => {});
      return () => {
        cancelled = true;
      };
    }
  }, [latestRecordedAudioUrl, userVoiceSegment, isListening]);

  const revokeLocalBlobUrlIfUnused = (url: string | null | undefined, remainingUrls?: Set<string>) => {
    if (!url || !localAudioBlobUrlsRef.current.has(url)) return;
    if (remainingUrls?.has(url)) return;
    if (latestRecordedAudioUrlRef.current === url) return;
    try {
      URL.revokeObjectURL(url);
    } catch {}
    localAudioBlobUrlsRef.current.delete(url);
  };

  // Stop background audio, timers, speech recognition & media streams whenever modal opens or closes
  useEffect(() => {
    speechService.stop();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    return () => {
      speechService.stop();
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      if (startRecoTimerRef.current) {
        clearTimeout(startRecoTimerRef.current);
        startRecoTimerRef.current = null;
      }
      if (repeatTimerRef.current) {
        clearInterval(repeatTimerRef.current);
        repeatTimerRef.current = null;
      }
      if (syllableSegmentTimerRef.current) {
        clearTimeout(syllableSegmentTimerRef.current);
        syllableSegmentTimerRef.current = null;
      }
      flipTimersRef.current.forEach((t) => clearTimeout(t));
      flipTimersRef.current = [];
      if (activeAudioPlayerRef.current) {
        activeAudioPlayerRef.current.pause();
        activeAudioPlayerRef.current = null;
      }
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {}
      }
      if (silenceDetectorRef.current) {
        silenceDetectorRef.current.stop();
        silenceDetectorRef.current = null;
      }
      if (mediaRecorderRef.current) {
        try {
          mediaRecorderRef.current.ondataavailable = null;
          mediaRecorderRef.current.onstop = null;
          if (mediaRecorderRef.current.state !== 'inactive') {
            mediaRecorderRef.current.stop();
          }
        } catch {}
        mediaRecorderRef.current = null;
      }
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach((track) => track.stop());
        mediaStreamRef.current = null;
      }
      setActiveMediaStream(null);
      localAudioBlobUrlsRef.current.forEach((blobUrl) => {
        try {
          URL.revokeObjectURL(blobUrl);
        } catch {}
      });
      localAudioBlobUrlsRef.current.clear();
    };
  }, [isOpen]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setBrowserSupported(false);
      return;
    }

    const reco = new SpeechRecognition();
    reco.continuous = false;
    reco.interimResults = true;
    reco.lang = 'en-US';

    reco.onresult = (event: any) => {
      let currentTranscript = '';
      for (let i = 0; i < event.results.length; i++) {
        currentTranscript += event.results[i][0].transcript;
      }
      setTranscript(currentTranscript);
      latestTranscriptRef.current = currentTranscript;

      const lastResult = event.results[event.results.length - 1];
      if (lastResult?.isFinal) {
        handleEvaluationCompletedRef.current(currentTranscript);
        stopListeningInternal();
      }
    };

    reco.onerror = (event: any) => {
      console.warn('SpeechRecognition error:', event.error);
      if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
        setMicErrorNotice({
          type: 'denied',
          title: '마이크 사용 권한이 차단되었습니다.',
          desc: '음성 인식을 시작하려면 브라우저 마이크 접근 권한을 허용해 주세요.',
        });
      } else if (event.error === 'audio-capture') {
        setMicErrorNotice({
          type: 'not_found',
          title: '마이크 오디오를 입력받을 수 없습니다.',
          desc: '마이크가 올바르게 연결되어 있는지 또는 다른 앱에서 사용 중인지 확인해 주세요.',
        });
      }
      stopListeningInternal();
    };

    reco.onend = () => {
      if (latestTranscriptRef.current && !latestScoreRef.current) {
        handleEvaluationCompletedRef.current(latestTranscriptRef.current);
      }
      stopListeningInternal();
    };

    recognitionRef.current = reco;
    setRecognition(reco);

    return () => {
      reco.onresult = null;
      reco.onerror = null;
      reco.onend = null;
      try {
        reco.abort();
      } catch {}
      if (recognitionRef.current === reco) {
        recognitionRef.current = null;
      }
    };
  }, []);

  if (!isOpen) return null;

  const stopListeningInternal = () => {
    setIsListening((wasListening) => {
      if (wasListening) {
        playSfx('mic_stop');
      }
      return false;
    });
    if (silenceDetectorRef.current) {
      const segResult = silenceDetectorRef.current.stop();
      if (segResult && segResult.detected && segResult.durationSec >= 0.2) {
        setUserVoiceSegment(segResult);
        if (segResult.trimmedAudioUrl) {
          setTrimmedAudioUrl(segResult.trimmedAudioUrl);
          setLatestRecordedAudioUrl((prev) => prev || segResult.trimmedAudioUrl!);
        }
      }
      silenceDetectorRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.stop();
      } catch (e) {
        console.warn(e);
      }
    }
  };

  /**
   * User clicks microphone: IMMEDIATELY stop all AI speech & existing audio, then begin recording
   */
  const handleStartListening = async () => {
    handleStartListeningRef.current = handleStartListening;
    setMicErrorNotice(null);

    // 1. Immediately cancel all AI synthesis, previous recording session & active audio playback
    speechService.stop();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    if (syllableSegmentTimerRef.current) {
      clearTimeout(syllableSegmentTimerRef.current);
      syllableSegmentTimerRef.current = null;
    }
    if (activeAudioPlayerRef.current) {
      activeAudioPlayerRef.current.pause();
      activeAudioPlayerRef.current = null;
    }
    if (silenceDetectorRef.current) {
      silenceDetectorRef.current.stop();
      silenceDetectorRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.onstop = null;
        mediaRecorderRef.current.stop();
      } catch (e) {}
      mediaRecorderRef.current = null;
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((t) => t.stop());
      mediaStreamRef.current = null;
    }

    setPlayingSyllableId(null);
    setSelectedSyllableId(null);
    setIsPlayingLatestAudio(false);
    setIsPlayingTargetAudio(false);

    if (!recognition) return;
    setTranscript('');
    latestTranscriptRef.current = '';
    latestScoreRef.current = undefined;
    latestAudioBlobRef.current = null;
    latestVoiceSegmentRef.current = null;
    setResult(null);
    setAutoStopReason(null);
    setTrimmedAudioUrl(null);
    setUserVoiceSegment(null);
    setRestoredWaveformData([]);
    setLatestRecordedAudioUrl(null);
    setLatestAudioBlob(null);
    setIsListening(true);
    playSfx('mic_start');

    // Move existing latest recording in history to previousVoiceSnapshot so user can compare right away
    getVoiceHistoryForTarget(currentTargetTextRef.current)
      .then((rec) => {
        if (rec?.latest) {
          setPreviousVoiceSnapshot(rec.latest);
        }
      })
      .catch(() => {});

    // Start MediaRecorder if supported
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        mediaStreamRef.current = stream;
        setActiveMediaStream(stream);

        let capturedValidTrimmedWav = false;

        // Intelligently monitor audio stream for silence adapted to target length
        silenceDetectorRef.current = createLiveSilenceDetector({
          stream,
          targetText: currentTargetTextRef.current,
          onVoiceSegmentReady: (segResult) => {
            if (segResult && segResult.detected && segResult.durationSec >= 0.2) {
              capturedValidTrimmedWav = true;
              latestVoiceSegmentRef.current = segResult;
              setUserVoiceSegment(segResult);
              if (segResult.trimmedAudioUrl) {
                setTrimmedAudioUrl(segResult.trimmedAudioUrl);
                setLatestRecordedAudioUrl((prev) => prev || segResult.trimmedAudioUrl!);
              }
            }
          },
          onSilenceTimeout: (reason) => {
            setAutoStopReason(reason);

            // If user finished speaking and trailed off into silence, evaluate before stopping
            if (reason === 'trailing_silence' && latestTranscriptRef.current && !latestScoreRef.current) {
              handleEvaluationCompleted(latestTranscriptRef.current);
            }

            handleStopListening();
          },
        });

        const mediaRecorder = new MediaRecorder(stream);
        audioChunksRef.current = [];

        mediaRecorder.ondataavailable = (event) => {
          if (event.data && event.data.size > 0) {
            audioChunksRef.current.push(event.data);
          }
        };

        mediaRecorder.onstop = () => {
          if (audioChunksRef.current.length > 0) {
            const mimeType = mediaRecorder.mimeType || 'audio/webm';
            const audioBlob = new Blob(audioChunksRef.current, { type: mimeType });
            latestAudioBlobRef.current = audioBlob;
            setLatestAudioBlob(audioBlob);
            const audioUrl = URL.createObjectURL(audioBlob);
            localAudioBlobUrlsRef.current.add(audioUrl);
            latestRecordedAudioUrlRef.current = audioUrl;
            // Always store the native MediaRecorder URL as the guaranteed playable source
            setLatestRecordedAudioUrl(audioUrl);

            if (capturedValidTrimmedWav) {
              saveVoiceRecordingForTarget({
                targetText: currentTargetTextRef.current,
                audioBlob,
                voiceSegment: latestVoiceSegmentRef.current,
                score: latestScoreRef.current,
                transcript: latestTranscriptRef.current || undefined,
              })
                .then((saved) => {
                  if (saved?.previous) {
                    setPreviousVoiceSnapshot(saved.previous);
                  }
                })
                .catch(() => {});
            }

            if (!capturedValidTrimmedWav) {
              decodeAndExtractVoiceSegment(audioBlob, 50)
                .then((decodedSeg) => {
                  if (decodedSeg) {
                    latestVoiceSegmentRef.current = decodedSeg;
                    setUserVoiceSegment(decodedSeg);
                    if (decodedSeg.detected && decodedSeg.trimmedAudioUrl && decodedSeg.durationSec >= 0.2) {
                      setTrimmedAudioUrl(decodedSeg.trimmedAudioUrl);
                    }
                  }
                  saveVoiceRecordingForTarget({
                    targetText: currentTargetTextRef.current,
                    audioBlob,
                    voiceSegment: decodedSeg,
                    score: latestScoreRef.current,
                    transcript: latestTranscriptRef.current || undefined,
                  })
                    .then((saved) => {
                      if (saved?.previous) {
                        setPreviousVoiceSnapshot(saved.previous);
                      }
                    })
                    .catch(() => {});
                })
                .catch(() => {});
            }

            const newSnippet: AudioSnippet = {
              id: `rec-${Date.now()}`,
              timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
              targetText: currentTargetTextRef.current,
              transcript: latestTranscriptRef.current || '인식된 음성',
              score: latestScoreRef.current,
              audioUrl,
            };

            setRecentRecordings((prev) => {
              const next = [newSnippet, ...prev].slice(0, 3);
              const keptUrls = new Set(next.map((item) => item.audioUrl));
              prev.forEach((oldItem) => {
                if (!keptUrls.has(oldItem.audioUrl)) {
                  revokeLocalBlobUrlIfUnused(oldItem.audioUrl, keptUrls);
                }
              });
              return next;
            });
          }

          if (mediaStreamRef.current) {
            mediaStreamRef.current.getTracks().forEach((track) => track.stop());
            mediaStreamRef.current = null;
          }
          setActiveMediaStream(null);
        };

        mediaRecorderRef.current = mediaRecorder;
        mediaRecorder.start();
      } catch (err: any) {
        console.warn('Microphone MediaRecorder error:', err);
        let errType: 'denied' | 'not_found' | 'general' = 'general';
        let title = '마이크 접근에 실패했습니다.';
        let desc = '마이크 연결 상태 또는 브라우저 권한 설정을 확인해 주세요.';

        if (err?.name === 'NotAllowedError' || err?.name === 'PermissionDeniedError') {
          errType = 'denied';
          title = '마이크 사용 권한이 거부되었습니다.';
          desc = '브라우저 주소창 설정 또는 기기 권한 설정에서 마이크 사용을 허용해야 발음 측정이 가능합니다.';
        } else if (err?.name === 'NotFoundError' || err?.name === 'DevicesNotFoundError') {
          errType = 'not_found';
          title = '연결된 마이크 장치를 찾을 수 없습니다.';
          desc = '마이크가 바르게 연결되어 있는지 또는 하드웨어 연결을 확인해 주세요.';
        } else if (err?.name === 'NotReadableError' || err?.name === 'TrackStartError') {
          errType = 'not_found';
          title = '마이크 오디오 장치를 시작할 수 없습니다.';
          desc = '마이크가 다른 프로그램(화상회의, 통화 등)에서 이미 사용 중인지 확인해 주세요.';
        }

        setMicErrorNotice({ type: errType, title, desc });
        setIsListening(false);
        return;
      }
    }

    const activeReco = recognitionRef.current || recognition;
    if (!activeReco) return;

    if (startRecoTimerRef.current) {
      clearTimeout(startRecoTimerRef.current);
      startRecoTimerRef.current = null;
    }

    try {
      try {
        activeReco.stop();
      } catch (e) {}
      startRecoTimerRef.current = setTimeout(() => {
        startRecoTimerRef.current = null;
        try {
          activeReco.start();
        } catch (e) {}
      }, 30);
    } catch (e) {
      console.warn(e);
    }
  };

  const handleStopListening = () => {
    if (startRecoTimerRef.current) {
      clearTimeout(startRecoTimerRef.current);
      startRecoTimerRef.current = null;
    }
    const activeReco = recognitionRef.current || recognition;
    if (activeReco) {
      try {
        activeReco.stop();
      } catch (e) {
        console.warn(e);
      }
    }
    stopListeningInternal();
  };

  const handleListenTargetOnce = () => {
    if (isListening) {
      handleStopListening();
    }
    if (activeAudioPlayerRef.current) {
      activeAudioPlayerRef.current.pause();
      setIsPlayingLatestAudio(false);
    }

    if (isPlayingTargetAudio) {
      speechService.stop();
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      setIsPlayingTargetAudio(false);
      return;
    }

    setHasListenedTarget(true);
    speechService.speakWithCallbacks(currentTargetText, {
      sourceId: 'pronunciation-modal-target',
      onStart: () => setIsPlayingTargetAudio(true),
      onEnd: () => setIsPlayingTargetAudio(false),
      onError: () => setIsPlayingTargetAudio(false),
      onCancel: () => setIsPlayingTargetAudio(false),
    });
  };

  const handleTogglePlayLatestAudio = (urlToPlay?: string) => {
    const primaryUrl = urlToPlay || trimmedAudioUrl || latestRecordedAudioUrl;
    const fallbackUrl = latestRecordedAudioUrl || trimmedAudioUrl;
    if (!primaryUrl) return;

    if (syllableSegmentTimerRef.current) {
      clearTimeout(syllableSegmentTimerRef.current);
      syllableSegmentTimerRef.current = null;
    }
    setPlayingSyllableId(null);

    const isActuallyPlaying =
      isPlayingLatestAudio &&
      activeAudioPlayerRef.current &&
      !activeAudioPlayerRef.current.paused &&
      !activeAudioPlayerRef.current.ended;

    if (isActuallyPlaying) {
      activeAudioPlayerRef.current?.pause();
      if (activeAudioPlayerRef.current) {
        activeAudioPlayerRef.current.currentTime = 0;
      }
      setIsPlayingLatestAudio(false);
      return;
    }

    speechService.stop();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsPlayingTargetAudio(false);

    if (activeAudioPlayerRef.current) {
      activeAudioPlayerRef.current.pause();
      activeAudioPlayerRef.current = null;
    }

    const playWithUrl = (src: string, allowFallback: boolean) => {
      const audio = new Audio(src);
      activeAudioPlayerRef.current = audio;
      setIsPlayingLatestAudio(true);
      audio.onended = () => setIsPlayingLatestAudio(false);
      audio.onerror = () => {
        if (allowFallback && fallbackUrl && fallbackUrl !== src) {
          playWithUrl(fallbackUrl, false);
        } else {
          setIsPlayingLatestAudio(false);
        }
      };
      audio.play().catch(() => {
        if (allowFallback && fallbackUrl && fallbackUrl !== src) {
          playWithUrl(fallbackUrl, false);
        } else {
          setIsPlayingLatestAudio(false);
        }
      });
    };

    playWithUrl(primaryUrl, true);
  };

  /**
   * Plays the specific time slice of the user's recorded audio corresponding to a syllable
   */
  const handlePlaySyllableSegment = (syl: SyllableDiagnostic) => {
    setSelectedSyllableId(syl.id);
    const audioSrc = trimmedAudioUrl || latestRecordedAudioUrl;
    if (!audioSrc) return;

    if (syllableSegmentTimerRef.current) {
      clearTimeout(syllableSegmentTimerRef.current);
      syllableSegmentTimerRef.current = null;
    }

    if (playingSyllableId === syl.id) {
      if (activeAudioPlayerRef.current) {
        activeAudioPlayerRef.current.pause();
      }
      setPlayingSyllableId(null);
      setIsPlayingLatestAudio(false);
      return;
    }

    speechService.stop();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsPlayingTargetAudio(false);

    if (activeAudioPlayerRef.current) {
      activeAudioPlayerRef.current.pause();
    }

    const audio = new Audio(audioSrc);
    activeAudioPlayerRef.current = audio;
    setPlayingSyllableId(syl.id);
    setIsPlayingLatestAudio(true);

    let sliceStarted = false;
    const startSlicePlayback = () => {
      if (sliceStarted) return;
      sliceStarted = true;
      audio.onloadedmetadata = null;

      const fallbackDur =
        userVoiceSegment?.activeDurationSec ||
        userVoiceSegment?.durationSec ||
        referenceProfile.estimatedDurationSec ||
        1.2;
      const totalDur =
        Number.isFinite(audio.duration) && audio.duration > 0.15 ? audio.duration : fallbackDur;

      const rawStartSec = (syl.startPercent / 100) * totalDur;
      const rawEndSec = (syl.endPercent / 100) * totalDur;
      const startSec = Math.max(0, rawStartSec - 0.05);
      const endSec = Math.min(totalDur, Math.max(startSec + 0.22, rawEndSec + 0.08));
      const sliceDurationMs = Math.max(240, Math.round((endSec - startSec) * 1000));

      try {
        audio.currentTime = startSec;
      } catch (e) {}

      audio
        .play()
        .then(() => {
          syllableSegmentTimerRef.current = setTimeout(() => {
            audio.pause();
            setPlayingSyllableId(null);
            setIsPlayingLatestAudio(false);
            syllableSegmentTimerRef.current = null;
          }, sliceDurationMs);
        })
        .catch(() => {
          setPlayingSyllableId(null);
          setIsPlayingLatestAudio(false);
        });
    };

    if (audio.readyState >= 1) {
      startSlicePlayback();
    } else {
      audio.onloadedmetadata = startSlicePlayback;
    }
    audio.onended = () => {
      if (syllableSegmentTimerRef.current) {
        clearTimeout(syllableSegmentTimerRef.current);
        syllableSegmentTimerRef.current = null;
      }
      setPlayingSyllableId(null);
      setIsPlayingLatestAudio(false);
    };
    audio.onerror = () => {
      setPlayingSyllableId(null);
      setIsPlayingLatestAudio(false);
    };
  };

  /**
   * Plays an arbitrary percentage window of the user's recorded audio (used by Phoneme Correction Report)
   */
  const handlePlayTimeSlice = (startPercent: number, endPercent: number, idKey: string) => {
    const audioSrc = trimmedAudioUrl || latestRecordedAudioUrl;
    if (!audioSrc) return;

    if (syllableSegmentTimerRef.current) {
      clearTimeout(syllableSegmentTimerRef.current);
      syllableSegmentTimerRef.current = null;
    }

    if (playingSyllableId === idKey) {
      if (activeAudioPlayerRef.current) {
        activeAudioPlayerRef.current.pause();
      }
      setPlayingSyllableId(null);
      setIsPlayingLatestAudio(false);
      return;
    }

    speechService.stop();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsPlayingTargetAudio(false);

    if (activeAudioPlayerRef.current) {
      activeAudioPlayerRef.current.pause();
    }

    const audio = new Audio(audioSrc);
    activeAudioPlayerRef.current = audio;
    setPlayingSyllableId(idKey);
    setIsPlayingLatestAudio(true);

    let sliceStarted = false;
    const startSlicePlayback = () => {
      if (sliceStarted) return;
      sliceStarted = true;
      audio.onloadedmetadata = null;

      const fallbackDur =
        userVoiceSegment?.activeDurationSec ||
        userVoiceSegment?.durationSec ||
        referenceProfile.estimatedDurationSec ||
        1.2;
      const totalDur =
        Number.isFinite(audio.duration) && audio.duration > 0.15 ? audio.duration : fallbackDur;

      const rawStartSec = (startPercent / 100) * totalDur;
      const rawEndSec = (endPercent / 100) * totalDur;
      const startSec = Math.max(0, rawStartSec - 0.06);
      const endSec = Math.min(totalDur, Math.max(startSec + 0.28, rawEndSec + 0.1));
      const sliceDurationMs = Math.max(280, Math.round((endSec - startSec) * 1000));

      try {
        audio.currentTime = startSec;
      } catch (e) {}

      audio
        .play()
        .then(() => {
          syllableSegmentTimerRef.current = setTimeout(() => {
            audio.pause();
            setPlayingSyllableId(null);
            setIsPlayingLatestAudio(false);
            syllableSegmentTimerRef.current = null;
          }, sliceDurationMs);
        })
        .catch(() => {
          setPlayingSyllableId(null);
          setIsPlayingLatestAudio(false);
        });
    };

    if (audio.readyState >= 1) {
      startSlicePlayback();
    } else {
      audio.onloadedmetadata = startSlicePlayback;
    }
    audio.onended = () => {
      if (syllableSegmentTimerRef.current) {
        clearTimeout(syllableSegmentTimerRef.current);
        syllableSegmentTimerRef.current = null;
      }
      setPlayingSyllableId(null);
      setIsPlayingLatestAudio(false);
    };
    audio.onerror = () => {
      setPlayingSyllableId(null);
      setIsPlayingLatestAudio(false);
    };
  };

  const handlePlaySnippet = (snippet: AudioSnippet) => {
    if (playingSnippetId === snippet.id && activeAudioPlayerRef.current) {
      activeAudioPlayerRef.current.pause();
      setPlayingSnippetId(null);
      return;
    }

    if (activeAudioPlayerRef.current) {
      activeAudioPlayerRef.current.pause();
    }

    const audio = new Audio(snippet.audioUrl);
    activeAudioPlayerRef.current = audio;
    setPlayingSnippetId(snippet.id);

    audio.onended = () => {
      setPlayingSnippetId(null);
    };

    audio.onerror = () => {
      setPlayingSnippetId(null);
    };

    audio.play().catch(() => setPlayingSnippetId(null));
  };

  const handleDeleteSnippet = (id: string) => {
    if (playingSnippetId === id && activeAudioPlayerRef.current) {
      activeAudioPlayerRef.current.pause();
      setPlayingSnippetId(null);
    }
    setRecentRecordings((prev) => {
      const targetItem = prev.find((item) => item.id === id);
      const next = prev.filter((item) => item.id !== id);
      if (targetItem) {
        const keptUrls = new Set(next.map((item) => item.audioUrl));
        revokeLocalBlobUrlIfUnused(targetItem.audioUrl, keptUrls);
      }
      return next;
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center wl-modal-backdrop animate-in fade-in duration-200">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl sm:rounded-3xl max-w-2xl w-full wl-modal-panel flex flex-col shadow-2xl relative overflow-hidden">
        
        {/* Sticky Top Header & Tab Switcher */}
        <div className="shrink-0 px-4 pt-3.5 sm:px-6 sm:pt-5 bg-white dark:bg-slate-900 z-10">
          <div className="flex items-center justify-between pb-2.5 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2 min-w-0">
              <span className="p-1.5 sm:p-2 rounded-xl bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 shrink-0">
                <Mic className="w-4 h-4 sm:w-5 sm:h-5" />
              </span>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <h3 className="text-sm sm:text-lg font-extrabold text-slate-900 dark:text-white truncate">
                    발음 실시간 측정 & 쉐도잉
                  </h3>
                  {isMasterBadgeUnlocked && (
                    <span
                      onClick={onOpenProfileModal}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black bg-gradient-to-r from-amber-500/20 to-orange-500/20 text-amber-600 dark:text-amber-400 border border-amber-500/40 shadow-xs cursor-pointer hover:scale-105 transition-transform"
                      title="발음 마스터 배지 보유 중! (클릭 시 프로필 열기)"
                    >
                      <Award className="w-3 h-3 text-amber-500" />
                      <span>🎙️ 발음 마스터</span>
                    </span>
                  )}
                </div>
                <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 truncate">
                  원어민 발음을 듣고 마이크로 직접 따라 말해보세요.
                </p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-1.5 sm:p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 shrink-0"
              title="닫기"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Tab Switcher */}
          <div className="flex border-b border-slate-200 dark:border-slate-800 mt-1">
            <button
              onClick={() => setActiveTab('practice')}
              className={`flex-1 py-2 text-xs font-bold border-b-2 flex items-center justify-center gap-1.5 transition-all ${
                activeTab === 'practice'
                  ? 'border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400'
                  : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
              }`}
            >
              <Mic className="w-3.5 h-3.5" />
              <span>실시간 측정</span>
            </button>
            <button
              onClick={() => setActiveTab('shadowRecorder')}
              className={`flex-1 py-2 text-xs font-bold border-b-2 flex items-center justify-center gap-1.5 transition-all ${
                activeTab === 'shadowRecorder'
                  ? 'border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400 font-black'
                  : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
              }`}
              title="쉐도잉 섀도우 녹음 및 베이스 파형 비교 시각 피드백"
            >
              <Activity className="w-3.5 h-3.5 text-emerald-500" />
              <span>🎙️ 섀도우 녹음기</span>
            </button>
            <button
              onClick={() => setActiveTab('shadowingQuiz')}
              className={`flex-1 py-2 text-xs font-bold border-b-2 flex items-center justify-center gap-1.5 transition-all ${
                activeTab === 'shadowingQuiz'
                  ? 'border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400'
                  : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
              <span>⚡ 쉐도잉 퀴즈</span>
            </button>
            <button
              onClick={() => setActiveTab('recordings')}
              className={`flex-1 py-2 text-xs font-bold border-b-2 flex items-center justify-center gap-1.5 transition-all ${
                activeTab === 'recordings'
                  ? 'border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400'
                  : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
              }`}
            >
              <History className="w-3.5 h-3.5" />
              <span>최근 녹음 ({recentRecordings.length}/3)</span>
            </button>
            <button
              onClick={() => setActiveTab('history')}
              className={`flex-1 py-2 text-xs font-bold border-b-2 flex items-center justify-center gap-1.5 transition-all ${
                activeTab === 'history'
                  ? 'border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400'
                  : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5" />
              <span>연습 기록 ({pronunciationHistory.length})</span>
            </button>
          </div>
        </div>

        {/* Scrollable Main Content Area */}
        <div className="flex-1 min-h-0 overflow-y-auto px-3.5 py-3 sm:px-6 sm:py-4 space-y-3">
          {/* Microphone Permission / Device Error Banner */}
          {micErrorNotice && (
            <div className="p-3 sm:p-3.5 rounded-2xl bg-amber-500/10 dark:bg-amber-950/50 border border-amber-500/30 text-amber-900 dark:text-amber-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5 shadow-xs animate-in fade-in slide-in-from-top-1">
              <div className="flex items-start gap-2.5 min-w-0">
                <span className="p-1.5 rounded-xl bg-amber-500/20 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5">
                  <ShieldAlert className="w-4 h-4" />
                </span>
                <div className="min-w-0">
                  <h4 className="font-extrabold text-amber-950 dark:text-amber-100 text-xs sm:text-sm flex items-center gap-1.5">
                    <span>{micErrorNotice.title}</span>
                  </h4>
                  <p className="text-[11px] sm:text-xs text-amber-800 dark:text-amber-300/90 mt-0.5 leading-relaxed">
                    {micErrorNotice.desc}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0 self-end sm:self-center w-full sm:w-auto pt-1 sm:pt-0 border-t sm:border-t-0 border-amber-500/20">
                <button
                  type="button"
                  onClick={() => setShowMicGuideModal(true)}
                  className="flex-1 sm:flex-initial px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-slate-950 font-black text-xs flex items-center justify-center gap-1.5 shadow-2xs transition-all cursor-pointer active:scale-95"
                >
                  <HelpCircle className="w-3.5 h-3.5" />
                  <span>마이크 설정 해결 방법</span>
                </button>
                <button
                  type="button"
                  onClick={() => setMicErrorNotice(null)}
                  className="p-1.5 rounded-xl hover:bg-amber-500/20 text-amber-700 dark:text-amber-300 transition-colors"
                  title="닫기"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {activeTab === 'practice' ? (
            <>
              {/* Daily Pronunciation Goal Live Banner */}
              <div className="p-3 rounded-2xl bg-slate-900 text-white border border-indigo-500/30 flex flex-wrap items-center justify-between gap-2 shadow-xs">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="p-1.5 rounded-xl bg-indigo-500/20 text-indigo-300 shrink-0">
                    <Mic className="w-4 h-4" />
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-xs font-black">오늘의 발음 목표 달성률</span>
                      <span className="text-[10px] font-mono font-bold px-1.5 py-0.2 rounded bg-indigo-500/30 text-indigo-200">
                        {pronGoal.currentCount} / {pronGoal.targetCount}회 ({Math.min(100, Math.round((pronGoal.currentCount / pronGoal.targetCount) * 100))}%)
                      </span>
                    </div>
                    <div className="w-32 sm:w-44 h-1.5 rounded-full bg-slate-800 overflow-hidden mt-1">
                      <div
                        className="h-full bg-gradient-to-r from-indigo-500 to-emerald-400 transition-all duration-300"
                        style={{ width: `${Math.min(100, Math.round((pronGoal.currentCount / pronGoal.targetCount) * 100))}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  <span className="text-[10px] text-indigo-300 font-bold mr-0.5">목표 설정:</span>
                  {[1, 3, 5, 10, 15].map((cnt) => (
                    <button
                      key={cnt}
                      type="button"
                      onClick={() => handleSetGoalTarget(cnt)}
                      className={`px-1.5 py-0.5 rounded-lg text-[10px] font-black transition-all border cursor-pointer active:scale-95 ${
                        pronGoal.targetCount === cnt
                          ? 'bg-indigo-500 text-slate-950 border-indigo-400 font-black shadow-2xs'
                          : 'bg-slate-800/90 text-indigo-200 border-indigo-500/30 hover:bg-slate-700 hover:text-white'
                      }`}
                    >
                      {cnt}회
                    </button>
                  ))}
                </div>
              </div>

              {/* Repeat Practice Mode UI Card */}
              <div className="p-3.5 sm:p-4 rounded-2xl bg-indigo-50/80 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800/60 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="p-1.5 rounded-xl bg-indigo-600 text-white shrink-0 shadow-xs">
                      <RotateCcw className="w-4 h-4" />
                    </span>
                    <div>
                      <h4 className="text-xs sm:text-sm font-black text-slate-900 dark:text-white flex items-center gap-1.5">
                        <span>연속 반복 연습 모드</span>
                        <span className={`text-[10px] font-bold px-1.5 py-0.2 rounded-full ${isRepeatModeEnabled ? 'bg-indigo-600 text-white' : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300'}`}>
                          {isRepeatModeEnabled ? '활성화 ON' : '비활성화 OFF'}
                        </span>
                      </h4>
                      <p className="text-[10px] sm:text-[11px] text-slate-500 dark:text-slate-400">
                        마이크 버튼을 매번 누르지 않고 설정한 횟수만큼 동일한 문장을 연속으로 발음 연습합니다.
                      </p>
                    </div>
                  </div>

                  {/* Repeat Mode Toggle Switch */}
                  <button
                    type="button"
                    onClick={() => {
                      if (isRepeatSessionActive) {
                        handleStopRepeatSession();
                      }
                      setIsRepeatModeEnabled((prev) => !prev);
                    }}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${
                      isRepeatModeEnabled ? 'bg-indigo-600' : 'bg-slate-300 dark:bg-slate-700'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        isRepeatModeEnabled ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>

                {isRepeatModeEnabled && (
                  <div className="space-y-2.5 pt-1 border-t border-indigo-100 dark:border-indigo-900/50">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[11px] font-extrabold text-slate-700 dark:text-slate-300">
                        목표 반복 횟수 선택:
                      </span>
                      <div className="flex items-center gap-1">
                        {[2, 3, 5, 10].map((count) => (
                          <button
                            key={`repeat-cnt-${count}`}
                            type="button"
                            disabled={isRepeatSessionActive}
                            onClick={() => {
                              setRepeatTargetCount(count);
                              repeatTargetCountRef.current = count;
                            }}
                            className={`px-2.5 py-1 rounded-xl text-xs font-black transition-all border ${
                              repeatTargetCount === count
                                ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                                : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-indigo-50'
                            } ${isRepeatSessionActive ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'}`}
                          >
                            {count}회
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Start / Stop Repeat Session Action Button */}
                    <div className="flex items-center justify-between gap-2">
                      {!isRepeatSessionActive ? (
                        <button
                          type="button"
                          onClick={handleStartRepeatSession}
                          className="w-full py-2 px-4 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-500 hover:to-indigo-600 text-white text-xs font-black shadow-md transition-all active:scale-95 flex items-center justify-center gap-2"
                        >
                          <Play className="w-3.5 h-3.5 fill-current" />
                          <span>{repeatTargetCount}회 연속 반복 연습 시작</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={handleStopRepeatSession}
                          className="w-full py-2 px-4 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-black shadow-md transition-all active:scale-95 flex items-center justify-center gap-2"
                        >
                          <X className="w-3.5 h-3.5" />
                          <span>연속 반복 연습 중단</span>
                        </button>
                      )}
                    </div>

                    {/* Active Repeat Session Status & Countdown Banner */}
                    {isRepeatSessionActive && (
                      <div className="p-2.5 rounded-xl bg-slate-900 text-white text-xs space-y-1.5 shadow-inner">
                        <div className="flex items-center justify-between">
                          <span className="font-extrabold text-indigo-300 flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                            연속 반복 연습 진행 중 ({currentRepeatRound} / {repeatTargetCount}회차)
                          </span>
                          {nextRoundCountdown !== null && (
                            <span className="text-[11px] font-bold text-amber-300 animate-pulse">
                              ⏳ 다음 {currentRepeatRound}회차 준비 중... {nextRoundCountdown}초
                            </span>
                          )}
                        </div>

                        {/* Scores History Badges for Current Session */}
                        {repeatScoresHistory.length > 0 && (
                          <div className="flex items-center gap-1.5 flex-wrap pt-1 border-t border-slate-800">
                            <span className="text-[10px] text-slate-400 font-bold">회차별 점수:</span>
                            {repeatScoresHistory.map((score, index) => (
                              <span
                                key={`repeat-score-${index}`}
                                className={`text-[10px] font-mono font-black px-2 py-0.5 rounded-md ${
                                  score >= 80
                                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                                    : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                                }`}
                              >
                                {index + 1}회: {score}점
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Random Quiz Active Banner */}
              {randomQuizToast && (
                <div className="p-2.5 rounded-xl bg-amber-500/15 border border-amber-500/40 text-amber-800 dark:text-amber-200 text-xs font-bold flex items-center justify-between gap-2 animate-in fade-in duration-200 shadow-xs">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <Sparkles className="w-4 h-4 text-amber-500 shrink-0" />
                    <span className="truncate">
                      {randomQuizToast.isBookmark
                        ? `⭐ 즐겨찾기 무작위 퀴즈 출제`
                        : `🎲 무작위 발음 퀴즈 (추천 어휘)`}
                    </span>
                  </div>
                  <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-amber-500 text-slate-950 shrink-0">
                    {randomQuizToast.isBookmark ? '즐겨찾기' : '추천 어휘'}
                  </span>
                </div>
              )}

              {/* 90+ Accuracy Pronunciation Combo Meter & Pet / EXP Bonus Panel */}
              {(() => {
                const currentCombo = comboState.currentCombo;
                const isFever = currentCombo >= 3;
                const meterStep = currentCombo === 0 ? 0 : currentCombo >= 3 ? 3 : currentCombo;
                const meterPercent =
                  currentCombo === 0
                    ? 0
                    : currentCombo === 1
                    ? 34
                    : currentCombo === 2
                    ? 67
                    : 100;
                const petStageInfo = getStageInfo(petSnapshot.stage);

                const meterContainerClass =
                  comboAnimState === 'milestone' || comboAnimState === 'surge'
                    ? 'animate-pron-combo-surge'
                    : comboAnimState === 'break'
                    ? 'animate-pron-combo-break'
                    : '';

                const meterSurfaceClass = isFever
                  ? 'bg-gradient-to-br from-amber-500/15 via-orange-500/15 to-rose-500/15 dark:from-amber-950/65 dark:via-orange-950/55 dark:to-rose-950/55 border-orange-400/80 dark:border-orange-500/70 shadow-md shadow-orange-500/15'
                  : currentCombo >= 2
                  ? 'bg-gradient-to-br from-orange-50 via-amber-50/90 to-yellow-50/80 dark:from-orange-950/45 dark:via-amber-950/35 dark:to-slate-900 border-amber-400/75 dark:border-amber-600/70 shadow-sm'
                  : currentCombo === 1
                  ? 'bg-gradient-to-br from-amber-50/80 to-emerald-50/50 dark:from-amber-950/30 dark:to-slate-900 border-amber-300/80 dark:border-amber-700/60'
                  : 'bg-slate-50/90 dark:bg-slate-800/75 border-slate-200/80 dark:border-slate-700/80';

                const fillGradientClass = isFever
                  ? 'bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500'
                  : currentCombo === 2
                  ? 'bg-gradient-to-r from-amber-400 to-orange-500'
                  : 'bg-gradient-to-r from-emerald-400 to-amber-400';

                const milestones = [
                  { step: 1, title: '1연속 점화', reward: '+10 EXP', icon: Zap },
                  { step: 2, title: '2연속 펫 연동', reward: '펫+학생 EXP', icon: Heart },
                  { step: 3, title: '3연속 FEVER', reward: '대박 EXP+간식', icon: Gift },
                ];

                return (
                  <div
                    key={`combo-meter-${comboAnimSeq}`}
                    className={`p-3 sm:p-3.5 rounded-2xl border transition-all space-y-2.5 relative overflow-hidden ${meterSurfaceClass} ${meterContainerClass}`}
                  >
                    {/* Header Row: Combo Counter + Best Record + Companion Preview */}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <div
                          className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 shadow-xs transition-all ${
                            isFever
                              ? 'bg-gradient-to-tr from-orange-500 to-rose-500 text-white'
                              : currentCombo >= 1
                              ? 'bg-amber-500 text-slate-950'
                              : 'bg-slate-200 dark:bg-slate-700 text-slate-500 dark:text-slate-300'
                          } ${currentCombo > 0 ? 'animate-pron-combo-node-pop' : ''}`}
                        >
                          {isFever ? (
                            <Crown className="w-4 h-4" />
                          ) : currentCombo >= 1 ? (
                            <Flame className="w-4 h-4 fill-current" />
                          ) : (
                            <Flame className="w-4 h-4" />
                          )}
                        </div>

                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="text-xs sm:text-sm font-black text-slate-900 dark:text-white">
                              90점+ 발음 콤보 미터
                            </span>
                            <span
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black font-mono border ${
                                isFever
                                  ? 'bg-gradient-to-r from-orange-500 to-rose-500 text-white border-orange-400 shadow-xs'
                                  : currentCombo >= 1
                                  ? 'bg-amber-500 text-slate-950 border-amber-400'
                                  : 'bg-slate-200/80 dark:bg-slate-700 text-slate-600 dark:text-slate-300 border-slate-300 dark:border-slate-600'
                              }`}
                            >
                              {currentCombo > 0 ? `${currentCombo} COMBO` : '대기 중'}
                              {isFever && ' · FEVER'}
                            </span>
                            {comboState.bestCombo > 0 && (
                              <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[9px] font-extrabold bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border border-indigo-400/30">
                                <Trophy className="w-2.5 h-2.5 text-amber-500" />
                                <span>최고 {comboState.bestCombo}</span>
                              </span>
                            )}
                          </div>
                          <p className="text-[10px] text-slate-500 dark:text-slate-400 font-semibold mt-0.5">
                            {currentCombo === 0
                              ? '정확도 90점 이상을 연속 기록하면 학생 EXP와 펫 보너스가 누적 지급됩니다.'
                              : currentCombo === 1
                              ? '콤보 불씨 점화! 1회 더 90점 이상 달성 시 펫 EXP·코인 보너스가 즉시 발동합니다.'
                              : currentCombo === 2
                              ? '2연속 달성! 한 번만 더 90점+ 기록하면 FEVER 피버 보너스(간식+대박 EXP)!'
                              : `FEVER 가동 중(${currentCombo}연속)! 90점+ 유지 시 매 회차 펫·EXP 보너스가 계속 쏟아집니다.`}
                          </p>
                        </div>
                      </div>

                      {/* Live Pet Companion Chip */}
                      <div className="flex items-center gap-1.5 ml-auto shrink-0">
                        <span
                          className="inline-flex items-center gap-1 px-2 py-1 rounded-xl bg-white/85 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-700 text-[10px] font-bold text-slate-700 dark:text-slate-200 shadow-2xs"
                          title={`파트너 펫 '${petSnapshot.name}' (${petStageInfo.title}) 현재 상태`}
                        >
                          <Heart className="w-3 h-3 text-rose-500 fill-rose-500 shrink-0" />
                          <span className="font-black">{petSnapshot.name}</span>
                          <span className="text-slate-400">·</span>
                          <span className="font-mono text-emerald-600 dark:text-emerald-400 font-black">
                            {petSnapshot.exp} EXP
                          </span>
                          <span className="text-slate-400">·</span>
                          <span className="inline-flex items-center gap-0.5 font-mono text-amber-600 dark:text-amber-400 font-black">
                            <Coins className="w-2.5 h-2.5" />
                            {petSnapshot.coins}
                          </span>
                        </span>
                      </div>
                    </div>

                    {/* Animated 3-Stage Charging Progress Bar */}
                    <div className="space-y-1.5">
                      <div className="relative w-full h-2.5 sm:h-3 rounded-full bg-slate-200/90 dark:bg-slate-900/90 border border-slate-300/60 dark:border-slate-700/80 overflow-hidden">
                        {/* Step Segment Guides */}
                        <div className="absolute inset-0 flex pointer-events-none z-10">
                          <div className="w-1/3 border-r border-white/50 dark:border-slate-700/80 h-full" />
                          <div className="w-1/3 border-r border-white/50 dark:border-slate-700/80 h-full" />
                          <div className="w-1/3 h-full" />
                        </div>

                        {/* Animated Energy Fill */}
                        <div
                          className={`h-full rounded-full transition-all duration-700 ease-out relative overflow-hidden ${fillGradientClass}`}
                          style={{ width: `${meterPercent}%` }}
                        >
                          {currentCombo > 0 && (
                            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent animate-golden-shimmer pointer-events-none" />
                          )}
                        </div>
                      </div>

                      {/* Milestone Nodes Strip */}
                      <div className="grid grid-cols-3 gap-1.5">
                        {milestones.map((m) => {
                          const IconComp = m.icon;
                          const isLit = meterStep >= m.step;
                          const isJustLit =
                            (comboAnimState === 'surge' || comboAnimState === 'milestone') &&
                            ((m.step === 1 && currentCombo === 1) ||
                              (m.step === 2 && currentCombo === 2) ||
                              (m.step === 3 && currentCombo >= 3));

                          return (
                            <div
                              key={m.step}
                              className={`px-2 py-1 rounded-xl border text-[10px] flex items-center justify-between gap-1 transition-all ${
                                isLit
                                  ? m.step === 3
                                    ? 'bg-gradient-to-r from-orange-500/20 to-rose-500/20 border-orange-400/70 text-orange-800 dark:text-orange-200 font-black'
                                    : 'bg-amber-500/15 border-amber-400/60 text-amber-900 dark:text-amber-200 font-black'
                                  : 'bg-white/60 dark:bg-slate-900/40 border-slate-200/70 dark:border-slate-700/60 text-slate-400 dark:text-slate-500 font-semibold'
                              }`}
                            >
                              <div className="flex items-center gap-1 min-w-0">
                                <IconComp
                                  className={`w-3 h-3 shrink-0 ${
                                    isLit
                                      ? m.step === 3
                                        ? 'text-rose-500'
                                        : 'text-amber-500'
                                      : 'text-slate-400'
                                  } ${isJustLit ? 'animate-pron-combo-node-pop' : ''}`}
                                />
                                <span className="truncate">{m.title}</span>
                              </div>
                              <span className="text-[9px] font-mono shrink-0 hidden xs:inline">
                                {m.reward}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Celebratory Bonus Earned Toast Inside Meter */}
                    {latestComboReward && (
                      <div
                        key={`bonus-toast-${comboAnimSeq}`}
                        className="p-2 rounded-xl bg-white/90 dark:bg-slate-950/80 border border-amber-400/60 dark:border-amber-500/50 flex flex-wrap items-center justify-between gap-1.5 text-[11px] animate-pron-bonus-toast shadow-xs"
                      >
                        <div className="flex items-center gap-1.5 font-black text-orange-600 dark:text-orange-300">
                          <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0 animate-sparkle-twinkle" />
                          <span>
                            {latestComboReward.isMilestone
                              ? `🎉 ${latestComboReward.combo}연속 피버 마일스톤 보너스 지급!`
                              : `${latestComboReward.combo}연속 90점+ 콤보 보너스 획득!`}
                          </span>
                        </div>

                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 font-mono font-black text-[10px]">
                            <Zap className="w-3 h-3 text-indigo-500 fill-current" />
                            +{latestComboReward.studentExp} 학생 EXP
                          </span>
                          {latestComboReward.petExp > 0 && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-mono font-black text-[10px]">
                              <Heart className="w-3 h-3 text-emerald-500 fill-current" />
                              +{latestComboReward.petExp} {latestComboReward.petName} EXP
                            </span>
                          )}
                          {latestComboReward.petCoins > 0 && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-amber-500/15 text-amber-700 dark:text-amber-300 font-mono font-black text-[10px]">
                              <Coins className="w-3 h-3 text-amber-500" />
                              +{latestComboReward.petCoins} 코인
                            </span>
                          )}
                          {latestComboReward.petSnacks > 0 && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-rose-500/15 text-rose-700 dark:text-rose-300 font-mono font-black text-[10px]">
                              <Gift className="w-3 h-3 text-rose-500" />
                              간식 +{latestComboReward.petSnacks}
                            </span>
                          )}
                          {latestComboReward.petSpecialTreats > 0 && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-purple-500/20 text-purple-700 dark:text-purple-300 font-mono font-black text-[10px]">
                              <Crown className="w-3 h-3 text-purple-500" />
                              영양식 +{latestComboReward.petSpecialTreats}
                            </span>
                          )}
                          {latestComboReward.petCapReached && (
                            <span className="text-[10px] font-bold text-slate-400">
                              (오늘 펫 콤보 한도 도달 · 학생 EXP는 계속 적립)
                            </span>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Gentle Encouraging Cue When Combo Breaks */}
                    {comboAnimState === 'break' && currentCombo === 0 && (
                      <div className="p-2 rounded-xl bg-slate-200/70 dark:bg-slate-900/70 border border-slate-300/70 dark:border-slate-700 text-[10px] sm:text-[11px] font-bold text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                        <RotateCcw className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                        <span>90점 미만으로 콤보가 초기화되었어요. 다시 90점 이상 발음해 콤보를 쌓아보세요!</span>
                      </div>
                    )}
                  </div>
                );
              })()}

              {/* Target Text & Unified Primary Controls Card (Always at Top on Mobile) */}
              <div
                className={`p-3 sm:p-4 rounded-2xl text-center space-y-2.5 transition-all ${
                  isFlipping
                    ? 'animate-card-flip border-2 border-amber-400 dark:border-amber-500 ring-4 ring-amber-400/30 shadow-2xl bg-gradient-to-br from-amber-100/90 via-amber-50 to-indigo-50 dark:from-slate-800 dark:via-indigo-950/80 dark:to-slate-900'
                    : 'bg-slate-50 dark:bg-slate-800/80 border border-slate-200/70 dark:border-slate-700/70'
                }`}
              >
                {/* Interactive 3-Step Visual Guide Strip */}
                <div className="flex items-center justify-center gap-1 sm:gap-1.5 flex-wrap pb-1">
                  <button
                    type="button"
                    onClick={handleListenTargetOnce}
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[10px] sm:text-[11px] font-bold border transition-all cursor-pointer ${
                      isPlayingTargetAudio
                        ? 'bg-emerald-500 text-slate-950 border-emerald-400 shadow-xs animate-pulse'
                        : hasListenedTarget || Boolean(result)
                        ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/60'
                        : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-emerald-400'
                    }`}
                    title="1단계: 원어민 발음 먼저 듣기"
                  >
                    <Volume2 className="w-3 h-3 shrink-0" />
                    <span>1. 원어민 듣기</span>
                    {(hasListenedTarget || Boolean(result)) && !isPlayingTargetAudio && (
                      <CheckCircle2 className="w-2.5 h-2.5 text-emerald-500 shrink-0" />
                    )}
                  </button>

                  <ArrowRight className="w-3 h-3 text-slate-300 dark:text-slate-600 shrink-0" />

                  <button
                    type="button"
                    onClick={isListening ? handleStopListening : handleStartListening}
                    disabled={!browserSupported}
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[10px] sm:text-[11px] font-bold border transition-all cursor-pointer ${
                      isListening
                        ? 'bg-rose-500 text-white border-rose-400 shadow-xs animate-pulse'
                        : result
                        ? 'bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800/60'
                        : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-indigo-400'
                    }`}
                    title="2단계: 마이크를 켜고 따라 말하기"
                  >
                    <Mic className="w-3 h-3 shrink-0" />
                    <span>2. 따라 말하기</span>
                    {Boolean(result) && !isListening && (
                      <CheckCircle2 className="w-2.5 h-2.5 text-indigo-500 shrink-0" />
                    )}
                  </button>

                  <ArrowRight className="w-3 h-3 text-slate-300 dark:text-slate-600 shrink-0" />

                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[10px] sm:text-[11px] font-bold border transition-all ${
                      result
                        ? result.score >= 80
                          ? 'bg-emerald-500 text-slate-950 border-emerald-400 shadow-xs'
                          : result.score >= 50
                          ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-xs'
                          : 'bg-rose-500 text-white border-rose-400 shadow-xs'
                        : 'bg-white/70 dark:bg-slate-900/60 text-slate-400 dark:text-slate-500 border-slate-200/70 dark:border-slate-800'
                    }`}
                  >
                    {result ? (
                      result.score >= 80 ? (
                        <Trophy className="w-3 h-3 shrink-0" />
                      ) : result.score >= 50 ? (
                        <Target className="w-3 h-3 shrink-0" />
                      ) : (
                        <RotateCcw className="w-3 h-3 shrink-0" />
                      )
                    ) : (
                      <Activity className="w-3 h-3 shrink-0" />
                    )}
                    <span>
                      {result
                        ? result.score >= 80
                          ? '3. 통과 달성!'
                          : result.score >= 50
                          ? '3. 보완 피드백'
                          : '3. 재도전 안내'
                        : '3. 점수 · 교정 확인'}
                    </span>
                  </span>
                </div>

                <div className="space-y-1">
                  <div className="flex items-center justify-center gap-1.5 text-slate-400">
                    <span className="text-[10px] sm:text-xs font-bold block">
                      {isFlipping ? '무작위 퀴즈 카드 뒤집는 중...' : '연습 대상 표적 문장 / 단어 (단어 터치 시 구간 발음)'}
                    </span>
                    {isFlipping && <Sparkles className="w-3.5 h-3.5 text-amber-500 animate-spin" />}
                  </div>
                  <p className={`text-base sm:text-xl font-black transition-colors ${
                    isFlipping ? 'text-amber-600 dark:text-amber-300' : 'text-slate-900 dark:text-white'
                  } leading-snug break-words`}>
                    <BatonTrackedText
                      text={currentTargetText}
                      sourceIds={['pronunciation-modal-target']}
                      quoteWrap
                      onWordClick={(charIdx) =>
                        speechService.speakOnce(currentTargetText, 'en-US', undefined, {
                          sourceId: 'pronunciation-modal-target',
                          startFromChar: charIdx,
                          onStart: () => setIsPlayingTargetAudio(true),
                          onEnd: () => setIsPlayingTargetAudio(false),
                          onError: () => setIsPlayingTargetAudio(false),
                        })
                      }
                    />
                  </p>
                </div>

                {/* Primary One-Touch Control Buttons (Listen + Mic Record + My Voice) */}
                {!browserSupported ? (
                  <div className="p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 text-xs flex items-center justify-center gap-1.5">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>이 브라우저는 음성 인식을 지원하지 않습니다. Chrome/Safari를 권장합니다.</span>
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center justify-center gap-2 pt-0.5">
                    <button
                      onClick={handleListenTargetOnce}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl font-extrabold text-xs shadow-sm transition-all active:scale-95 ${
                        isPlayingTargetAudio
                          ? 'bg-emerald-600 text-white animate-pulse'
                          : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
                      }`}
                    >
                      <Volume2 className="w-4 h-4 shrink-0" />
                      <span>{isPlayingTargetAudio ? '원어민 재생 중...' : '원어민 발음 듣기'}</span>
                    </button>

                    <button
                      onClick={isListening ? handleStopListening : handleStartListening}
                      className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl font-black text-xs shadow-md transition-all active:scale-95 ${
                        isListening
                          ? 'bg-rose-500 text-white animate-pulse ring-4 ring-rose-500/30'
                          : 'bg-indigo-600 hover:bg-indigo-500 text-white'
                      }`}
                    >
                      {isListening ? (
                        <>
                          <MicOff className="w-4 h-4 shrink-0" />
                          <span>녹음 완료 (판정)</span>
                        </>
                      ) : (
                        <>
                          <Mic className="w-4 h-4 shrink-0" />
                          <span>마이크 켜고 발음하기</span>
                        </>
                      )}
                    </button>

                    {latestRecordedAudioUrl && !isListening && (
                      <button
                        onClick={() => handleTogglePlayLatestAudio()}
                        className={`inline-flex items-center gap-1 px-3 py-2 rounded-xl font-bold text-xs transition-all shadow-xs active:scale-95 ${
                          isPlayingLatestAudio
                            ? 'bg-rose-500 text-white'
                            : 'bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-800 dark:text-slate-100'
                        }`}
                      >
                        {isPlayingLatestAudio ? (
                          <>
                            <Pause className="w-3.5 h-3.5" />
                            <span>내 목소리 정지</span>
                          </>
                        ) : (
                          <>
                            <Play className="w-3.5 h-3.5 fill-current text-indigo-500" />
                            <span>내 녹음 듣기</span>
                          </>
                        )}
                      </button>
                    )}
                  </div>
                )}

                {/* Live Recording Status / Transcript Banner */}
                {isListening && (
                  <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/35 text-rose-600 dark:text-rose-300 text-[11px] font-bold flex items-center justify-center gap-2.5">
                    <div className="flex items-end gap-0.5 h-4 shrink-0" aria-hidden="true">
                      <span className="w-1 rounded-full bg-rose-500 animate-sound-bar-1" />
                      <span className="w-1 rounded-full bg-rose-500 animate-sound-bar-2" />
                      <span className="w-1 rounded-full bg-rose-500 animate-sound-bar-3" />
                      <span className="w-1 rounded-full bg-rose-500 animate-sound-bar-4" />
                    </div>
                    <Mic className="w-3.5 h-3.5 text-rose-500 shrink-0 animate-pulse" />
                    <span>지금 영어로 발음하세요 (말씀 후 무음 시 자동 채점)</span>
                  </div>
                )}

                {autoStopReason === 'initial_silence' && !isListening && !result && (
                  <div className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/45 border border-amber-300 dark:border-amber-700 text-[11px] text-amber-900 dark:text-amber-200 flex flex-wrap items-center justify-center gap-2 animate-pron-retry-shake">
                    <div className="flex items-center gap-1.5 font-bold">
                      <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />
                      <span>음성이 감지되지 않아 자동 종료되었습니다. 마이크에 가까이 대고 다시 말씀해 보세요.</span>
                    </div>
                    <button
                      type="button"
                      onClick={handleStartListening}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-[11px] font-black shadow-2xs active:scale-95 transition-all"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>다시 발음하기</span>
                    </button>
                  </div>
                )}

                {transcript && (
                  <div className="p-2 rounded-xl bg-indigo-50/70 dark:bg-indigo-950/40 border border-indigo-200/60 dark:border-indigo-800/60 text-xs flex items-center justify-center gap-1.5 flex-wrap">
                    <Mic className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                    <span className="text-[11px] text-indigo-500 font-bold">인식된 발음:</span>
                    <span className="font-extrabold text-slate-900 dark:text-white">&ldquo;{transcript}&rdquo;</span>
                  </div>
                )}
              </div>

              {/* Evaluation Results Card (Shown Immediately Above Waveform When Evaluated) */}
              {result && (() => {
                const isPass = result.score >= 80;
                const isPartial = result.score >= 50 && result.score < 80;
                const matchedWordsCount = result.wordMatches.filter((wm) => wm.matched).length;
                const totalWordsCount = result.wordMatches.length;

                const cardThemeClass = isPass
                  ? 'bg-gradient-to-br from-emerald-50 via-teal-50/75 to-emerald-100/60 dark:from-emerald-950/55 dark:via-teal-950/35 dark:to-emerald-900/30 border-emerald-400/80 dark:border-emerald-600/80 animate-pron-success-pop'
                  : isPartial
                  ? 'bg-gradient-to-br from-amber-50 via-orange-50/60 to-amber-100/50 dark:from-amber-950/45 dark:via-orange-950/30 dark:to-amber-900/25 border-amber-400/80 dark:border-amber-600/80 animate-pron-partial-nudge'
                  : 'bg-gradient-to-br from-rose-50 via-red-50/70 to-rose-100/50 dark:from-rose-950/55 dark:via-red-950/35 dark:to-rose-900/30 border-rose-400/80 dark:border-rose-600/80 animate-pron-retry-shake';

                const badgeBgClass = isPass
                  ? 'bg-emerald-500 text-slate-950 shadow-emerald-500/30'
                  : isPartial
                  ? 'bg-amber-500 text-slate-950 shadow-amber-500/30'
                  : 'bg-rose-600 text-white shadow-rose-500/30';

                const statusPillClass = isPass
                  ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-400/50'
                  : isPartial
                  ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-400/50'
                  : 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-400/50';

                const scoreTextClass = isPass
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : isPartial
                  ? 'text-amber-600 dark:text-amber-400'
                  : 'text-rose-600 dark:text-rose-400';

                const progressGradientClass = isPass
                  ? 'bg-gradient-to-r from-emerald-400 to-teal-500'
                  : isPartial
                  ? 'bg-gradient-to-r from-amber-400 to-orange-500'
                  : 'bg-gradient-to-r from-rose-500 to-red-500';

                return (
                  <div
                    key={`eval-result-${evaluationSeq}`}
                    className={`p-3.5 sm:p-4 rounded-2xl border-2 space-y-2.5 ${cardThemeClass}`}
                  >
                    {/* Header Row: Animated Tier Icon + Status Badge + Score */}
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className={`relative w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center shadow-md shrink-0 animate-pron-badge-burst ${badgeBgClass}`}>
                          {isPass ? (
                            <Trophy className="w-5 h-5" />
                          ) : isPartial ? (
                            <Target className="w-5 h-5" />
                          ) : (
                            <RotateCcw className="w-5 h-5" />
                          )}
                          {isPass && (
                            <Sparkles className="w-3.5 h-3.5 text-amber-300 fill-amber-300 absolute -top-1 -right-1 animate-sparkle-twinkle" />
                          )}
                        </div>

                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="font-black text-xs sm:text-sm text-slate-900 dark:text-white">
                              발음 일치도 평가
                            </span>
                            <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black border ${statusPillClass}`}>
                              {isPass ? (
                                <>
                                  <CheckCircle2 className="w-3 h-3 shrink-0" />
                                  <span>목표 달성 · 통과</span>
                                </>
                              ) : isPartial ? (
                                <>
                                  <TrendingUp className="w-3 h-3 shrink-0" />
                                  <span>조금만 더! (80점 목표)</span>
                                </>
                              ) : (
                                <>
                                  <AlertTriangle className="w-3 h-3 shrink-0" />
                                  <span>천천히 재도전 추천</span>
                                </>
                              )}
                            </span>
                          </div>
                          <p className="text-[10px] sm:text-[11px] text-slate-500 dark:text-slate-400 font-semibold mt-0.5">
                            단어 일치 {matchedWordsCount} / {totalWordsCount}개
                            {!isPass && ' · 아래 빨간 단어를 눌러 원어민 발음을 바로 들어보세요'}
                          </p>
                        </div>
                      </div>

                      <div className="text-right ml-auto">
                        <div className="flex items-baseline gap-0.5 justify-end">
                          <span className={`text-xl sm:text-2xl font-black font-mono leading-none ${scoreTextClass}`}>
                            {result.score}
                          </span>
                          <span className="text-xs font-extrabold text-slate-400 dark:text-slate-500">
                            /100점
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Score Progress Bar with 80% Pass Threshold Marker */}
                    <div className="space-y-1">
                      <div className="relative w-full h-2 sm:h-2.5 rounded-full bg-slate-200/90 dark:bg-slate-800 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-700 ease-out ${progressGradientClass}`}
                          style={{ width: `${Math.max(4, result.score)}%` }}
                        />
                        {isPass && (
                          <div
                            className="absolute inset-0 bg-gradient-to-r from-transparent via-white/35 to-transparent animate-golden-shimmer pointer-events-none"
                            style={{ width: `${result.score}%` }}
                          />
                        )}
                        {/* 80-point Pass Threshold Tick */}
                        <div
                          className="absolute top-0 bottom-0 w-0.5 bg-slate-700/70 dark:bg-white/80 z-10"
                          style={{ left: '80%' }}
                          title="합격 기준 80점"
                        />
                      </div>
                      <div className="flex items-center justify-between text-[9px] font-bold text-slate-400 dark:text-slate-500">
                        <span>0점</span>
                        <span className="text-slate-600 dark:text-slate-300">목표 기준 80점</span>
                        <span>100점</span>
                      </div>
                    </div>

                    {/* Word-by-word Breakdown with Clear Match / Retry Icons */}
                    <div className="flex flex-wrap gap-1.5">
                      {result.wordMatches.map((wm, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() =>
                            speechService.speakOnce(wm.word, 'en-US', undefined, {
                              sourceId: `pron-word-${idx}-${wm.word}`,
                            })
                          }
                          title={`'${wm.word}' 원어민 발음 듣기`}
                          className={`inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-lg font-mono font-bold border transition-all active:scale-95 cursor-pointer ${
                            wm.matched
                              ? 'bg-emerald-100/90 dark:bg-emerald-900/60 text-emerald-800 dark:text-emerald-200 border-emerald-300 dark:border-emerald-700 hover:bg-emerald-200/80'
                              : 'bg-rose-100/90 dark:bg-rose-900/60 text-rose-800 dark:text-rose-200 border-rose-300 dark:border-rose-700 hover:bg-rose-200/80'
                          }`}
                        >
                          {wm.matched ? (
                            <CheckCircle2 className="w-3 h-3 text-emerald-600 dark:text-emerald-400 shrink-0" />
                          ) : (
                            <XCircle className="w-3 h-3 text-rose-600 dark:text-rose-400 shrink-0" />
                          )}
                          <span className={wm.matched ? '' : 'underline decoration-rose-500/70 decoration-wavy underline-offset-2'}>
                            {wm.word}
                          </span>
                          {!wm.matched && (
                            <Volume2 className="w-2.5 h-2.5 text-rose-500/80 shrink-0" />
                          )}
                        </button>
                      ))}
                    </div>

                    {/* Coach Feedback & Intuitive Next-Step Guide Actions */}
                    <div className="pt-1.5 border-t border-black/5 dark:border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="flex items-start gap-1.5 text-[11px] sm:text-xs text-slate-700 dark:text-slate-200 font-semibold leading-snug">
                        {isPass ? (
                          <Sparkles className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5 animate-pron-guide-float" />
                        ) : isPartial ? (
                          <Target className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5 animate-pron-guide-float" />
                        ) : (
                          <HelpCircle className="w-3.5 h-3.5 text-rose-500 shrink-0 mt-0.5 animate-pron-guide-float" />
                        )}
                        <span>{result.feedback}</span>
                      </div>

                      <div className="flex items-center gap-1.5 flex-wrap shrink-0">
                        {!isPass && (
                          <button
                            type="button"
                            onClick={handleListenTargetOnce}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-emerald-400 text-[11px] font-extrabold text-slate-700 dark:text-slate-200 shadow-2xs active:scale-95 transition-all cursor-pointer"
                          >
                            <Volume2 className="w-3 h-3 text-emerald-500" />
                            <span>원어민 듣기</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={handleStartListening}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-black shadow-2xs active:scale-95 transition-all cursor-pointer ${
                            isPass
                              ? 'bg-white dark:bg-slate-900 border border-emerald-300 dark:border-emerald-700 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-50'
                              : 'bg-rose-600 hover:bg-rose-500 text-white'
                          }`}
                        >
                          <RotateCcw className="w-3 h-3" />
                          <span>{isPass ? '한 번 더 연습' : '바로 재도전'}</span>
                        </button>
                        {syllableDiagnostics.length > 0 && (
                          <button
                            type="button"
                            onClick={() => syllableReportRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-500/15 hover:bg-indigo-500/25 border border-indigo-400/40 text-[11px] font-extrabold text-indigo-700 dark:text-indigo-300 active:scale-95 transition-all cursor-pointer"
                          >
                            <BarChart3 className="w-3 h-3" />
                            <span>음절 교정 보기</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })()}

              {/* 음소(Phoneme) 단위 발음 교정 리포트 (모든 점수대에서 표시) */}
              {hasEvaluatedReport && phonemeCorrectionReport && (
                <PronunciationCorrectionReport
                  localReport={phonemeCorrectionReport}
                  targetText={currentTargetText}
                  recognizedText={transcript || ''}
                  audioBlob={latestAudioBlob}
                  hasUserAudio={Boolean(trimmedAudioUrl || latestRecordedAudioUrl)}
                  onPlayTimeSlice={handlePlayTimeSlice}
                  playingSliceKey={playingSyllableId}
                />
              )}

              {/* Realtime & Recorded Audio Waveform Visualizer */}
              <AudioWaveform
                audioUrl={latestRecordedAudioUrl}
                userVoiceSegment={userVoiceSegment}
                userWaveformData={restoredWaveformData}
                previousVoiceSnapshot={previousVoiceSnapshot}
                isPlayingUserAudio={isPlayingLatestAudio}
                onTogglePlayUserAudio={handleTogglePlayLatestAudio}
                isRecording={isListening}
                audioStream={activeMediaStream}
                targetText={currentTargetText}
                onPlayTargetAudio={handleListenTargetOnce}
                isPlayingTargetAudio={isPlayingTargetAudio}
                onStartMicRecording={handleStartListening}
                score={result?.score}
                onTrimmedAudioExtracted={(url) => setTrimmedAudioUrl(url)}
                autoStopReason={autoStopReason}
                defaultLayout="overlay"
                showSyllableFeedback={true}
                selectedSyllableId={selectedSyllableId}
                onSelectSyllable={(syl) => setSelectedSyllableId(syl ? syl.id : null)}
              />

              {/* 상세 진단 리포트 (Detailed Syllable-by-Syllable Diagnostic Report + Red Inaccurate Highlight + Instant Segment Replay) */}
              {syllableDiagnostics.length > 0 && (
                <div
                  ref={syllableReportRef}
                  className="p-3 sm:p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/85 border border-indigo-200/80 dark:border-indigo-800/60 space-y-3.5 shadow-sm"
                >
                  {/* Report Header + Full Audio Segment Replay Button */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-200/80 dark:border-slate-700/80">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="p-1.5 rounded-xl bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 shrink-0">
                        <BarChart3 className="w-4 h-4" />
                      </span>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <h4 className="text-xs sm:text-sm font-black text-slate-900 dark:text-white">
                            음절별 상세 진단 리포트
                          </h4>
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-100 dark:bg-indigo-900/70 text-indigo-700 dark:text-indigo-300 font-extrabold">
                            {wordSyllableGroups.length}단어 · {syllableDiagnostics.length}음절 분석
                          </span>
                          {hasEvaluatedReport && reportSummary.avgScore > 0 && (
                            <span
                              className={`text-[10px] px-2 py-0.5 rounded-full font-black ${
                                reportSummary.avgScore >= 80
                                  ? 'bg-emerald-100 dark:bg-emerald-900/70 text-emerald-700 dark:text-emerald-300'
                                  : reportSummary.avgScore >= 60
                                  ? 'bg-amber-100 dark:bg-amber-900/70 text-amber-700 dark:text-amber-300'
                                  : 'bg-rose-100 dark:bg-rose-900/70 text-rose-700 dark:text-rose-300'
                              }`}
                            >
                              평균 {reportSummary.avgScore}점
                            </span>
                          )}
                          {hasEvaluatedReport && reportSummary.inaccurateCount > 0 && (
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-rose-500 text-white font-black animate-pulse">
                              교정 필요 {reportSummary.inaccurateCount}음절
                            </span>
                          )}
                        </div>
                        <p className="text-[10px] sm:text-[11px] text-slate-500 dark:text-slate-400">
                          부정확한 음절은 <span className="text-rose-600 dark:text-rose-400 font-bold">붉은색</span>으로 강조되며, 해당 오디오 구간만 즉시 재청취할 수 있습니다.
                        </p>
                      </div>
                    </div>

                    {/* Replay Pronounced Audio Segment Button (Always paired in Report Header) */}
                    <button
                      onClick={() => handleTogglePlayLatestAudio()}
                      disabled={!(trimmedAudioUrl || latestRecordedAudioUrl) || isListening}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-extrabold transition-all shadow-xs active:scale-95 shrink-0 ${
                        !(trimmedAudioUrl || latestRecordedAudioUrl) || isListening
                          ? 'bg-slate-200/70 dark:bg-slate-800 text-slate-400 dark:text-slate-500 cursor-not-allowed'
                          : isPlayingLatestAudio && !playingSyllableId
                          ? 'bg-rose-500 text-white animate-pulse'
                          : 'bg-indigo-600 hover:bg-indigo-500 text-white'
                      }`}
                      title="무음이 제거된 내 발음 오디오 구간 전체를 다시 듣습니다"
                    >
                      {isPlayingLatestAudio && !playingSyllableId ? (
                        <>
                          <Pause className="w-3.5 h-3.5" />
                          <span>전체 구간 정지</span>
                        </>
                      ) : (
                        <>
                          <Play className="w-3.5 h-3.5 fill-current" />
                          <span>전체 발음 다시 듣기</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* Summary Metrics Row (4 KPIs including Red Inaccurate Syllable Count) */}
                  {hasEvaluatedReport && reportSummary.avgScore > 0 ? (
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      <div className="p-2 rounded-xl bg-white dark:bg-slate-900/80 border border-slate-200/70 dark:border-slate-700/70 text-center">
                        <span className="text-[10px] text-slate-500 dark:text-slate-400 font-bold block">
                          음절 평균 정확도
                        </span>
                        <span
                          className={`text-sm sm:text-base font-black ${
                            reportSummary.avgScore >= 80
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : reportSummary.avgScore >= 60
                              ? 'text-amber-600 dark:text-amber-400'
                              : 'text-rose-600 dark:text-rose-400'
                          }`}
                        >
                          {reportSummary.avgScore}점
                        </span>
                      </div>

                      <div className="p-2 rounded-xl bg-white dark:bg-slate-900/80 border border-emerald-200/80 dark:border-emerald-800/50 text-center">
                        <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold block">
                          정확 발음 음절
                        </span>
                        <span className="text-sm sm:text-base font-black text-emerald-600 dark:text-emerald-400">
                          {reportSummary.matchedCount} / {syllableDiagnostics.length}
                        </span>
                      </div>

                      <div
                        className={`p-2 rounded-xl border text-center ${
                          reportSummary.inaccurateCount > 0
                            ? 'bg-rose-50 dark:bg-rose-950/50 border-rose-300 dark:border-rose-700'
                            : 'bg-white dark:bg-slate-900/80 border-slate-200/70 dark:border-slate-700/70'
                        }`}
                      >
                        <span
                          className={`text-[10px] font-bold block ${
                            reportSummary.inaccurateCount > 0
                              ? 'text-rose-600 dark:text-rose-400'
                              : 'text-slate-500 dark:text-slate-400'
                          }`}
                        >
                          부정확 음절(붉은색)
                        </span>
                        <span
                          className={`text-sm sm:text-base font-black ${
                            reportSummary.inaccurateCount > 0
                              ? 'text-rose-600 dark:text-rose-400'
                              : 'text-slate-500 dark:text-slate-400'
                          }`}
                        >
                          {reportSummary.inaccurateCount}개
                        </span>
                      </div>

                      <div className="p-2 rounded-xl bg-white dark:bg-slate-900/80 border border-slate-200/70 dark:border-slate-700/70 text-center">
                        <span className="text-[10px] text-slate-500 dark:text-slate-400 font-bold block">
                          강세(Stress) 정확도
                        </span>
                        <span className="text-sm sm:text-base font-black text-purple-600 dark:text-purple-400">
                          {reportSummary.stressScore}점
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="p-2.5 rounded-xl bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-200/60 dark:border-indigo-800/50 text-[11px] text-indigo-700 dark:text-indigo-300 flex items-center gap-2">
                      <Mic className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                      <span>마이크를 켜고 발음하면 단어·음절별 정확도 시각화와 부정확 구간(붉은색) 즉시 재청취가 활성화됩니다.</span>
                    </div>
                  )}

                  {/* 1. VISUAL WORD & SYLLABLE ACCURACY BREAKDOWN MAP (단어·문장의 음절별 정확도 시각화 맵) */}
                  <div className="p-3 rounded-xl bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-700/80 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                      <span className="text-[11px] sm:text-xs font-extrabold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                        <span>단어·음절별 시각적 정확도 맵 (음절 터치 시 해당 구간 즉시 재청취)</span>
                      </span>
                      <div className="flex items-center gap-2 text-[10px] font-bold">
                        <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                          <span className="w-2 h-2 rounded-full bg-emerald-500" />
                          정확(75점↑)
                        </span>
                        <span className="inline-flex items-center gap-1 text-rose-600 dark:text-rose-400">
                          <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
                          부정확·교정 필요(붉은색)
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-stretch gap-2">
                      {wordSyllableGroups.map((group) => (
                        <div
                          key={`word-group-${group.wordIndex}-${group.word}`}
                          className={`p-2 rounded-xl border flex flex-col gap-1.5 transition-all ${
                            group.hasInaccurate
                              ? 'bg-rose-50/60 dark:bg-rose-950/25 border-rose-300 dark:border-rose-700/80'
                              : 'bg-slate-50/80 dark:bg-slate-800/60 border-slate-200/80 dark:border-slate-700/70'
                          }`}
                        >
                          {/* Word Header with Native Listen */}
                          <div className="flex items-center justify-between gap-2 px-1">
                            <span
                              className={`text-[11px] font-black tracking-tight ${
                                group.hasInaccurate
                                  ? 'text-rose-700 dark:text-rose-300'
                                  : 'text-slate-700 dark:text-slate-200'
                              }`}
                            >
                              <BatonTrackedText
                                text={group.word}
                                sourceIds={[`pron-group-${group.word}`]}
                                compact
                                singleLine
                              />
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                speechService.speakOnce(group.word, 'en-US', undefined, {
                                  sourceId: `pron-group-${group.word}`,
                                })
                              }
                              className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline inline-flex items-center gap-0.5 cursor-pointer"
                              title={`'${group.word}' 원어민 발음 듣기`}
                            >
                              <Volume2 className="w-3 h-3" />
                              <span>원어민</span>
                            </button>
                          </div>

                          {/* Segmented Syllables inside Word */}
                          <div className="flex items-center gap-1 flex-wrap">
                            {group.syllables.map((syl, sIdx) => {
                              const isInaccurate = isSyllableInaccurate(syl);
                              const hasScore = syl.accuracyScore > 0;
                              const isPlayingThisSyl = playingSyllableId === syl.id;
                              const isSelected = selectedSyllableId === syl.id;
                              const hasAudio = Boolean(trimmedAudioUrl || latestRecordedAudioUrl);

                              return (
                                <React.Fragment key={syl.id}>
                                  {sIdx > 0 && (
                                    <span className="text-slate-300 dark:text-slate-600 font-mono text-xs select-none">
                                      ·
                                    </span>
                                  )}
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setSelectedSyllableId(syl.id);
                                      if (hasAudio && !isListening) {
                                        handlePlaySyllableSegment(syl);
                                      }
                                    }}
                                    className={`group relative px-2.5 py-1.5 rounded-lg border text-left transition-all active:scale-95 flex flex-col gap-1 min-w-[68px] ${
                                      isInaccurate
                                        ? 'bg-rose-500/15 dark:bg-rose-950/80 border-rose-500 dark:border-rose-500 text-rose-700 dark:text-rose-200 ring-2 ring-rose-500/25 shadow-xs'
                                        : hasScore
                                        ? 'bg-emerald-500/10 dark:bg-emerald-950/50 border-emerald-400/70 dark:border-emerald-700 text-emerald-800 dark:text-emerald-200'
                                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                                    } ${isSelected ? 'ring-2 ring-indigo-500' : ''}`}
                                    title={
                                      hasAudio
                                        ? `'${syl.syllable}' 발음 구간(${getSyllableTimeRangeLabel(syl)}) 즉시 재청취`
                                        : `'${syl.syllable}' 음절 선택`
                                    }
                                  >
                                    <div className="flex items-center justify-between gap-1.5">
                                      <span
                                        className={`font-mono font-black text-xs sm:text-sm ${
                                          isInaccurate
                                            ? 'text-rose-600 dark:text-rose-300 underline decoration-rose-500 decoration-wavy underline-offset-2'
                                            : ''
                                        }`}
                                      >
                                        {syl.syllable}
                                      </span>
                                      {syl.isPrimaryStress && (
                                        <span className="inline-flex items-center text-[9px] text-purple-500 font-bold" title="제1강세">
                                          <Zap className="w-2.5 h-2.5 fill-current" />
                                        </span>
                                      )}
                                      {hasAudio && (
                                        <span
                                          className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 ${
                                            isPlayingThisSyl
                                              ? 'bg-rose-600 text-white animate-pulse'
                                              : isInaccurate
                                              ? 'bg-rose-600 text-white group-hover:bg-rose-500'
                                              : 'bg-indigo-600/90 text-white group-hover:bg-indigo-500'
                                          }`}
                                        >
                                          {isPlayingThisSyl ? (
                                            <Pause className="w-2.5 h-2.5" />
                                          ) : (
                                            <Play className="w-2.5 h-2.5 fill-current" />
                                          )}
                                        </span>
                                      )}
                                    </div>

                                    {/* Mini Visual Accuracy Bar + Score */}
                                    <div className="w-full h-1 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                                      <div
                                        className={`h-full transition-all duration-500 ${
                                          !hasScore
                                            ? 'bg-slate-400'
                                            : isInaccurate
                                            ? 'bg-rose-500'
                                            : 'bg-emerald-500'
                                        }`}
                                        style={{ width: `${hasScore ? syl.accuracyScore : 0}%` }}
                                      />
                                    </div>

                                    <div className="flex items-center justify-between gap-1 text-[9px] font-mono">
                                      <span
                                        className={`font-black ${
                                          !hasScore
                                            ? 'text-slate-400'
                                            : isInaccurate
                                            ? 'text-rose-600 dark:text-rose-300'
                                            : 'text-emerald-600 dark:text-emerald-400'
                                        }`}
                                      >
                                        {hasScore ? `${syl.accuracyScore}점` : '대기'}
                                      </span>
                                      {hasAudio && (
                                        <span className="text-slate-400 dark:text-slate-500">
                                          {isPlayingThisSyl ? '재생중' : '재청취'}
                                        </span>
                                      )}
                                    </div>
                                  </button>
                                </React.Fragment>
                              );
                            })}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* 2. RED CALLOUT BANNER FOR INACCURATE SYLLABLES (발음 부정확 음절 붉은색 집중 강조 & 즉시 재청취 바) */}
                  {hasEvaluatedReport && inaccurateSyllables.length > 0 && (
                    <div className="p-3 rounded-xl bg-rose-500/10 dark:bg-rose-950/50 border-2 border-rose-500/70 dark:border-rose-500/60 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
                          <span className="text-xs font-black text-rose-700 dark:text-rose-200">
                            발음이 부정확한 음절 ({inaccurateSyllables.length}개) — 해당 구간만 즉시 재청취하며 교정하세요
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => setShowOnlyInaccurate((prev) => !prev)}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold border transition-all ${
                            showOnlyInaccurate
                              ? 'bg-rose-600 text-white border-rose-600 shadow-xs'
                              : 'bg-white dark:bg-slate-900 text-rose-600 dark:text-rose-300 border-rose-300 dark:border-rose-700 hover:bg-rose-50'
                          }`}
                        >
                          {showOnlyInaccurate ? '전체 음절 리포트 보기' : `부정확 음절(${inaccurateSyllables.length}개)만 필터링`}
                        </button>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        {inaccurateSyllables.map((syl) => {
                          const isPlayingThisSyl = playingSyllableId === syl.id;
                          const hasAudio = Boolean(trimmedAudioUrl || latestRecordedAudioUrl);
                          return (
                            <button
                              key={`inaccurate-quick-${syl.id}`}
                              type="button"
                              disabled={!hasAudio || isListening}
                              onClick={() => handlePlaySyllableSegment(syl)}
                              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-black transition-all active:scale-95 border ${
                                !hasAudio || isListening
                                  ? 'bg-rose-100/60 dark:bg-rose-950/40 text-rose-400 border-rose-300/50 cursor-not-allowed'
                                  : isPlayingThisSyl
                                  ? 'bg-rose-700 text-white border-rose-400 animate-pulse ring-2 ring-rose-400'
                                  : 'bg-rose-600 hover:bg-rose-500 text-white border-rose-500 shadow-sm'
                              }`}
                              title={`부정확 음절 [${syl.syllable}] 녹음 구간(${getSyllableTimeRangeLabel(syl)}) 즉시 재청취`}
                            >
                              {isPlayingThisSyl ? (
                                <Pause className="w-3.5 h-3.5 shrink-0" />
                              ) : (
                                <Play className="w-3.5 h-3.5 fill-current shrink-0" />
                              )}
                              <span className="font-mono">[{syl.syllable}]</span>
                              <span className="px-1.5 py-0.2 rounded bg-black/25 text-[10px] font-mono">
                                {syl.accuracyScore}점
                              </span>
                              <span className="text-[10px] opacity-95 underline">
                                {isPlayingThisSyl ? '구간 정지' : `구간 재청취 (${getSyllableTimeRangeLabel(syl)})`}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* 3. Syllable-by-Syllable Detailed Diagnostic Cards */}
                  <div className="space-y-2">
                    {displayedSyllableDiagnostics.map((syl, idx) => {
                      const isSelected = selectedSyllableId === syl.id;
                      const isPlayingThisSyl = playingSyllableId === syl.id;
                      const hasAudio = Boolean(trimmedAudioUrl || latestRecordedAudioUrl);
                      const hasScore = syl.accuracyScore > 0;
                      const isInaccurate = isSyllableInaccurate(syl);

                      const scoreColorClass = !hasScore
                        ? 'text-slate-400 dark:text-slate-500'
                        : isInaccurate
                        ? 'text-rose-600 dark:text-rose-400'
                        : syl.accuracyScore >= 80
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-amber-600 dark:text-amber-400';

                      const barColorClass = !hasScore
                        ? 'bg-slate-300 dark:bg-slate-700'
                        : isInaccurate
                        ? 'bg-rose-500'
                        : syl.accuracyScore >= 80
                        ? 'bg-emerald-500'
                        : 'bg-amber-500';

                      return (
                        <div
                          key={syl.id}
                          onClick={() => setSelectedSyllableId(syl.id)}
                          className={`p-2.5 sm:p-3 rounded-xl border transition-all cursor-pointer ${
                            isInaccurate
                              ? isSelected
                                ? 'bg-rose-100/90 dark:bg-rose-950/75 border-rose-500 dark:border-rose-400 ring-2 ring-rose-500/50 shadow-sm'
                                : 'bg-rose-50/85 dark:bg-rose-950/45 border-rose-400 dark:border-rose-600/80 hover:border-rose-500'
                              : isSelected
                              ? 'bg-indigo-50/90 dark:bg-indigo-950/60 border-indigo-400 dark:border-indigo-500 ring-1 ring-indigo-400/50'
                              : 'bg-white dark:bg-slate-900/70 border-slate-200/80 dark:border-slate-700/80 hover:border-indigo-300 dark:hover:border-indigo-700'
                          }`}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            {/* Left: Syllable Index, Text (Red when inaccurate), Parent Word, Stress & Status Badge */}
                            <div className="flex items-center gap-1.5 flex-wrap min-w-0">
                              <span
                                className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded ${
                                  isInaccurate
                                    ? 'bg-rose-200/80 dark:bg-rose-900 text-rose-800 dark:text-rose-200'
                                    : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                                }`}
                              >
                                #{syl.index + 1}
                              </span>
                              <span
                                className={`text-sm sm:text-base font-black font-mono ${
                                  isInaccurate
                                    ? 'text-rose-600 dark:text-rose-300 underline decoration-rose-500 decoration-wavy underline-offset-2'
                                    : 'text-slate-900 dark:text-white'
                                }`}
                              >
                                [{syl.syllable}]
                              </span>
                              {syllableDiagnostics.length > 1 && (
                                <span className="text-[11px] text-slate-500 dark:text-slate-400 font-semibold">
                                  ({syl.word})
                                </span>
                              )}
                              {syl.isPrimaryStress && (
                                <span className="inline-flex items-center gap-0.5 text-[10px] px-1.5 py-0.5 rounded-md bg-purple-100 dark:bg-purple-950/80 text-purple-700 dark:text-purple-300 font-bold">
                                  <Zap className="w-2.5 h-2.5 fill-current" />
                                  <span>제1강세</span>
                                </span>
                              )}
                              <span
                                className={`inline-flex items-center gap-1 text-[10px] px-1.5 py-0.5 rounded-md font-extrabold ${
                                  !hasScore
                                    ? 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                                    : isInaccurate
                                    ? 'bg-rose-600 text-white shadow-2xs'
                                    : syl.status === 'matched'
                                    ? 'bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300'
                                    : 'bg-purple-100 dark:bg-purple-950/80 text-purple-700 dark:text-purple-300'
                                }`}
                              >
                                {!hasScore ? (
                                  <CircleDashed className="w-2.5 h-2.5 shrink-0" />
                                ) : isInaccurate ? (
                                  <AlertTriangle className="w-2.5 h-2.5 shrink-0 animate-pulse" />
                                ) : syl.status === 'matched' ? (
                                  <CheckCircle2 className="w-2.5 h-2.5 shrink-0" />
                                ) : (
                                  <Target className="w-2.5 h-2.5 shrink-0" />
                                )}
                                <span>{syl.statusLabel}</span>
                              </span>
                            </div>

                            {/* Right: Syllable Accuracy Score + Instant Segment Replay & Native Listen Buttons */}
                            <div className="flex items-center gap-1.5 ml-auto">
                              <div className="text-right mr-1">
                                <span className="text-[10px] text-slate-400 dark:text-slate-500 font-bold mr-1">
                                  정확도
                                </span>
                                <span className={`text-sm sm:text-base font-black font-mono ${scoreColorClass}`}>
                                  {hasScore ? `${syl.accuracyScore}점` : '측정 전'}
                                </span>
                              </div>

                              {/* Replay This Syllable's Pronounced Audio Segment Immediately */}
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handlePlaySyllableSegment(syl);
                                }}
                                disabled={!hasAudio || isListening}
                                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-extrabold transition-all active:scale-95 ${
                                  !hasAudio || isListening
                                    ? 'bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-600 cursor-not-allowed'
                                    : isPlayingThisSyl
                                    ? 'bg-rose-700 text-white animate-pulse ring-2 ring-rose-400 shadow-xs'
                                    : isInaccurate
                                    ? 'bg-rose-600 hover:bg-rose-500 text-white ring-2 ring-rose-500/30 shadow-xs'
                                    : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-xs'
                                }`}
                                title={`'${syl.syllable}' 발음 오디오 구간(${getSyllableTimeRangeLabel(syl)}) 즉시 재청취`}
                              >
                                {isPlayingThisSyl ? (
                                  <>
                                    <Pause className="w-3 h-3" />
                                    <span>구간 정지</span>
                                  </>
                                ) : (
                                  <>
                                    <Play className="w-3 h-3 fill-current" />
                                    <span>해당 구간 재청취</span>
                                  </>
                                )}
                              </button>

                              {/* Native Pronunciation for the Word */}
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  speechService.speakOnce(syl.word, 'en-US', undefined, {
                                    sourceId: `pron-group-${syl.word}`,
                                  });
                                }}
                                className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-700 dark:text-emerald-300 text-[11px] font-bold transition-all active:scale-95"
                                title={`'${syl.word}' 원어민 발음 듣기`}
                              >
                                <Volume2 className="w-3 h-3" />
                                <span className="hidden xs:inline">원어민</span>
                              </button>
                            </div>
                          </div>

                          {/* Accuracy Progress Bar & Acoustic Energy + Time Window Comparison */}
                          <div className="mt-2 space-y-1">
                            <div className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                              <div
                                className={`h-full transition-all duration-500 ${barColorClass}`}
                                style={{ width: `${hasScore ? syl.accuracyScore : 0}%` }}
                              />
                            </div>

                            <div className="flex flex-wrap items-center justify-between gap-1 text-[10px] text-slate-500 dark:text-slate-400">
                              <span
                                className={`leading-snug font-medium ${
                                  isInaccurate
                                    ? 'text-rose-700 dark:text-rose-200 font-bold'
                                    : 'text-slate-600 dark:text-slate-300'
                                }`}
                              >
                                {syl.feedback}
                              </span>
                              <span className="font-mono shrink-0 text-[10px] bg-white/80 dark:bg-slate-800 px-1.5 py-0.5 rounded border border-slate-200/60 dark:border-slate-700">
                                구간 {getSyllableTimeRangeLabel(syl)} · 원어민 {Math.round(syl.aiPeak * 100)}% / 내 성량{' '}
                                {alignedUserSamples.length > 0 ? `${Math.round(syl.userPeak * 100)}%` : '-'}
                              </span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </>
          ) : activeTab === 'shadowRecorder' ? (
            /* Simple Shadow Audio Recorder & Waveform Comparison Tab */
            <div className="space-y-3.5 animate-in fade-in duration-200">
              <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/80 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="p-1 rounded-lg bg-emerald-500/20 text-emerald-500">
                    <Activity className="w-4 h-4" />
                  </span>
                  <div>
                    <span className="text-xs font-black text-slate-900 dark:text-white">
                      섀도우 프랙티스 & 파형 비교 모드
                    </span>
                    <p className="text-[10px] text-slate-400">
                      원어민 베이스 발음을 듣고 따라 녹음하여 진폭/타이밍 파형 일치도 시각 점수를 실시간 확인합니다.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleListenTargetOnce}
                  className="px-2.5 py-1 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer transition-colors"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>원어민 듣기</span>
                </button>
              </div>

              <ShadowAudioRecorder
                targetText={currentTargetText}
                baseAudioSnippetUrl={undefined}
                onScoreEvaluated={(score) => {
                  processPronunciationComboScore(score, false);
                  if (score >= 80 && onSuccessEvaluation) {
                    onSuccessEvaluation();
                  }
                  recordPronunciationDone();
                }}
              />
            </div>
          ) : activeTab === 'shadowingQuiz' ? (
            <ShadowingQuizView
              initialTargetText={currentTargetText}
              onClose={onClose}
              onSuccessEvaluation={onSuccessEvaluation}
              onOpenProfileModal={onOpenProfileModal}
              onSwitchToPracticeTab={(text) => {
                if (text) {
                  setCurrentTargetText(text);
                  currentTargetTextRef.current = text;
                }
                setActiveTab('practice');
              }}
            />
          ) : activeTab === 'recordings' ? (
            /* Recent Recordings Tab View */
            <div className="space-y-3 min-h-[220px] flex flex-col justify-between">
              {onOpenRecordingHistory && (
                <button
                  type="button"
                  onClick={onOpenRecordingHistory}
                  className="w-full p-3 rounded-2xl bg-gradient-to-r from-indigo-500/10 via-blue-500/10 to-indigo-500/10 hover:from-indigo-500/20 hover:to-blue-500/20 border border-indigo-200 dark:border-indigo-800 text-indigo-700 dark:text-indigo-300 font-bold text-xs flex items-center justify-between transition-all group shadow-xs cursor-pointer"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0 shadow-sm">
                      <Sparkles className="w-4 h-4" />
                    </div>
                    <div className="text-left">
                      <span className="block font-black text-slate-900 dark:text-white">🎧 AudioEngine 전체 녹음 보관함 &amp; DTW 비교</span>
                      <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">저장된 모든 오디오 파일 조회, A/B 연속 재생 및 밀리초 발음 교정</span>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-indigo-500 group-hover:translate-x-1 transition-transform shrink-0" />
                </button>
              )}

              {recentRecordings.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center py-8 text-center">
                  <div className="w-11 h-11 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-500 flex items-center justify-center mb-2.5">
                    <History className="w-5 h-5" />
                  </div>
                  <p className="text-sm font-bold text-slate-800 dark:text-slate-200 mb-1">
                    저장된 최근 녹음이 없습니다
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mb-4 max-w-xs">
                    '실시간 발음 측정' 탭에서 마이크 버튼을 누르고 연습하면 최근 3개의 음성 녹음이 자동 저장됩니다.
                  </p>
                  <button
                    onClick={() => setActiveTab('practice')}
                    className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs transition-all shadow-md"
                  >
                    지금 발음 연습하기
                  </button>
                </div>
              ) : (
                <div className="space-y-2.5">
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-medium flex justify-between items-center">
                    <span>최근 연습한 3개의 음성을 다시 들으며 비교할 수 있습니다.</span>
                    <span className="text-[11px] font-bold text-indigo-500">{recentRecordings.length} / 3</span>
                  </p>

                  {recentRecordings.map((snippet) => (
                    <div
                      key={snippet.id}
                      className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700/80 flex flex-col gap-2 relative transition-all"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="text-[10px] font-semibold text-slate-400 block mb-0.5">
                            ⏰ {snippet.timestamp}
                          </span>
                          <p className="text-sm font-extrabold text-slate-900 dark:text-white">
                            <BatonTrackedText
                              text={snippet.targetText}
                              sourceIds={[`snippet-target-${snippet.id}`]}
                              quoteWrap
                              compact
                              onWordClick={(charIdx) =>
                                speechService.playItemFromChar(
                                  `snippet-target-${snippet.id}`,
                                  snippet.targetText,
                                  charIdx
                                )
                              }
                            />
                          </p>
                        </div>

                        {snippet.score !== undefined && (
                          <span className={`px-2 py-0.5 rounded-lg text-xs font-black shrink-0 ${
                            snippet.score >= 80 ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300' : 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300'
                          }`}>
                            {snippet.score}점
                          </span>
                        )}
                      </div>

                      <p className="text-xs text-slate-600 dark:text-slate-300 bg-white/60 dark:bg-slate-900/60 p-2 rounded-xl font-medium border border-slate-200/40 dark:border-slate-800/40">
                        🎙️ 인식: "{snippet.transcript}"
                      </p>

                      <div className="flex items-center justify-between pt-0.5">
                        <div className="flex items-center gap-1.5">
                          {/* Play My Voice */}
                          <button
                            onClick={() => handlePlaySnippet(snippet)}
                            className={`px-2.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 transition-all shadow-sm ${
                              playingSnippetId === snippet.id
                                ? 'bg-rose-500 text-white animate-pulse'
                                : 'bg-indigo-600 hover:bg-indigo-500 text-white'
                            }`}
                          >
                            {playingSnippetId === snippet.id ? (
                              <>
                                <Pause className="w-3.5 h-3.5" />
                                <span>정지</span>
                              </>
                            ) : (
                              <>
                                <Play className="w-3.5 h-3.5 fill-current" />
                                <span>내 녹음</span>
                              </>
                            )}
                          </button>

                          {/* Listen Target English Voice */}
                          <button
                            onClick={() => speechService.playItem(`snippet-target-${snippet.id}`, snippet.targetText)}
                            className="px-2.5 py-1.5 rounded-xl bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-800 dark:text-slate-200 text-xs font-bold flex items-center gap-1 transition-all"
                            title="원어민 표적 음성과 비교 청취"
                          >
                            <Volume2 className="w-3.5 h-3.5" />
                            <span>원어민 비교</span>
                          </button>
                        </div>

                        <button
                          onClick={() => handleDeleteSnippet(snippet.id)}
                          className="p-1.5 text-slate-400 hover:text-rose-500 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-all"
                          title="녹음 삭제"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            /* Pronunciation Practice History Tab View */
            <div className="space-y-3.5 min-h-[220px]">
              {/* 7-Day Pronunciation Score Weekly Trend Line Chart */}
              <PronunciationWeeklyTrendChart history={pronunciationHistory} />

              {pronunciationHistory.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-6 text-center">
                  <p className="text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    아직 저장된 발음 연습 리스트가 없습니다
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mb-3 max-w-xs">
                    '실시간 발음 측정'에서 마이크를 켜고 발음 연습을 진행해보세요.
                  </p>
                  <button
                    onClick={() => setActiveTab('practice')}
                    className="px-4 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs transition-all shadow-md"
                  >
                    지금 발음 측정 시작하기
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-slate-800">
                    <div>
                      <h4 className="text-xs font-black text-slate-900 dark:text-white flex items-center gap-1.5">
                        <Award className="w-4 h-4 text-amber-500" />
                        <span>최근 발음 연습 기록 리스트</span>
                      </h4>
                      <p className="text-[10px] text-slate-500 dark:text-slate-400">
                        기기에 안전하게 자동 저장된 총 {pronunciationHistory.length}회의 발음 분석 결과입니다.
                      </p>
                    </div>
                    <button
                      onClick={() => {
                        const cleared = clearPronunciationHistory();
                        setPronunciationHistory(cleared);
                      }}
                      className="px-2.5 py-1 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 text-[11px] font-bold transition-all"
                    >
                      기록 전체 삭제
                    </button>
                  </div>

                  <div className="space-y-2.5">
                    {pronunciationHistory.map((item) => {
                      const scoreColor =
                        item.score >= 90
                          ? 'bg-emerald-500 text-white'
                          : item.score >= 70
                          ? 'bg-sky-500 text-white'
                          : item.score >= 50
                          ? 'bg-amber-500 text-white'
                          : 'bg-rose-500 text-white';

                      return (
                        <div
                          key={item.id}
                          className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700/80 space-y-2 transition-all hover:border-indigo-400"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[10px] font-semibold text-slate-400">
                              ⏰ {item.timestamp}
                            </span>
                            <span className={`px-2.5 py-0.5 rounded-full text-xs font-black ${scoreColor}`}>
                              {item.score}점
                            </span>
                          </div>

                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="text-[10px] font-bold text-indigo-500 uppercase">표적:</span>
                              <span className="text-xs font-extrabold text-slate-900 dark:text-white">
                                <BatonTrackedText
                                  text={item.targetText}
                                  sourceIds={[`pron-history-${item.id}`]}
                                  quoteWrap
                                  compact
                                  onWordClick={(charIdx) =>
                                    speechService.speakOnce(item.targetText, 'en-US', undefined, {
                                      sourceId: `pron-history-${item.id}`,
                                      startFromChar: charIdx,
                                    })
                                  }
                                />
                              </span>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="text-[10px] font-bold text-slate-400 uppercase">인식:</span>
                              <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                                "{item.transcript}"
                              </span>
                            </div>
                          </div>

                          <div className="pt-2 border-t border-slate-200/60 dark:border-slate-700/60 text-[11px] text-slate-600 dark:text-slate-300 flex items-center justify-between">
                            <span>{item.feedback}</span>
                            <button
                              type="button"
                              onClick={() => {
                                speechService.speakOnce(item.targetText, 'en-US', undefined, {
                                  sourceId: `pron-history-${item.id}`,
                                });
                              }}
                              className="p-1 rounded-lg bg-indigo-500/10 hover:bg-indigo-500 text-indigo-600 dark:text-indigo-400 hover:text-white transition-all shrink-0 cursor-pointer"
                              title="원어민 발음 다시 듣기"
                            >
                              <Volume2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Sticky Bottom Footer */}
        <div className="shrink-0 px-4 py-2.5 sm:px-6 sm:py-3 border-t border-slate-100 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/90 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 flex-wrap">
            {activeTab === 'practice' && browserSupported && (
              <button
                onClick={isListening ? handleStopListening : handleStartListening}
                className={`px-3 py-2 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-all ${
                  isListening
                    ? 'bg-rose-500 text-white animate-pulse'
                    : 'bg-indigo-50 dark:bg-indigo-950/80 text-indigo-600 dark:text-indigo-300 hover:bg-indigo-100'
                }`}
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{isListening ? '녹음 중지' : '다시 녹음 측정'}</span>
              </button>
            )}

            {/* Random Bookmark Quiz Button */}
            <button
              type="button"
              onClick={handleStartRandomBookmarkQuiz}
              className="px-3 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black text-xs shadow-md transition-all active:scale-95 flex items-center gap-1.5 cursor-pointer"
              title="즐겨찾기한 단어/문장 중 무작위로 하나를 선택하여 발음 연습을 바로 시작합니다"
            >
              <Sparkles className="w-3.5 h-3.5 fill-current shrink-0" />
              <span>⭐ 무작위 발음 퀴즈</span>
            </button>

            {/* Shadow Audio Recorder Quick Button */}
            {activeTab !== 'shadowRecorder' && (
              <button
                type="button"
                onClick={() => setActiveTab('shadowRecorder')}
                className="px-3 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-black text-xs shadow-md transition-all active:scale-95 flex items-center gap-1.5 cursor-pointer"
                title="원어민 베이스 파형과 내 쉐도잉 녹음 파형을 즉시 비교하고 시각 점수를 확인합니다"
              >
                <Activity className="w-3.5 h-3.5 shrink-0" />
                <span>🎙️ 섀도우 녹음 & 파형 비교</span>
              </button>
            )}

            {/* Shadowing Quiz Mode Quick Button */}
            {activeTab !== 'shadowingQuiz' && (
              <button
                type="button"
                onClick={() => setActiveTab('shadowingQuiz')}
                className="px-3 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-500 hover:to-indigo-600 text-white font-black text-xs shadow-md transition-all active:scale-95 flex items-center gap-1.5 cursor-pointer"
                title="원어민 발음을 듣고 즉시 따라 말하는 실시간 쉐도잉 퀴즈 모드로 전환합니다"
              >
                <Sparkles className="w-3.5 h-3.5 fill-current text-amber-400 shrink-0" />
                <span>⚡ 쉐도잉 퀴즈 모드</span>
              </button>
            )}
          </div>

          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-slate-200/80 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold text-xs transition-all ml-auto"
          >
            닫기
          </button>
        </div>

        {/* Microphone Troubleshooting Guide Sub-Modal */}
        {showMicGuideModal && (
          <div className="fixed inset-0 z-[70] bg-slate-950/80 backdrop-blur-md flex items-center justify-center wl-modal-backdrop animate-in fade-in duration-200">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl sm:rounded-3xl max-w-lg w-full wl-modal-panel flex flex-col shadow-2xl overflow-hidden relative animate-in zoom-in-95 duration-200">
              
              {/* Modal Header */}
              <div className="shrink-0 px-4 py-3.5 sm:px-6 sm:py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/80 dark:bg-slate-900/90">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="p-2 rounded-2xl bg-amber-500/10 text-amber-600 dark:text-amber-400 shrink-0">
                    <HelpCircle className="w-5 h-5" />
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white truncate">
                      마이크 설정 해결 방법 가이드
                    </h3>
                    <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 truncate">
                      권한 차단 해제 및 오디오 장치 연결 문제 해결 가이드
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setShowMicGuideModal(false)}
                  className="p-1.5 rounded-full hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 shrink-0"
                  title="닫기"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Tab Selector */}
              <div className="shrink-0 px-4 pt-2.5 sm:px-6 bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setMicGuideTab('desktop')}
                  className={`flex-1 py-2 text-xs font-bold border-b-2 flex items-center justify-center gap-1.5 transition-all ${
                    micGuideTab === 'desktop'
                      ? 'border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400'
                      : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
                  }`}
                >
                  <Laptop className="w-3.5 h-3.5" />
                  <span>데스크톱 PC</span>
                </button>
                <button
                  type="button"
                  onClick={() => setMicGuideTab('mobile')}
                  className={`flex-1 py-2 text-xs font-bold border-b-2 flex items-center justify-center gap-1.5 transition-all ${
                    micGuideTab === 'mobile'
                      ? 'border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400'
                      : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
                  }`}
                >
                  <Smartphone className="w-3.5 h-3.5" />
                  <span>모바일 기기</span>
                </button>
                <button
                  type="button"
                  onClick={() => setMicGuideTab('os')}
                  className={`flex-1 py-2 text-xs font-bold border-b-2 flex items-center justify-center gap-1.5 transition-all ${
                    micGuideTab === 'os'
                      ? 'border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400'
                      : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
                  }`}
                >
                  <Settings className="w-3.5 h-3.5" />
                  <span>OS 및 연결</span>
                </button>
              </div>

              {/* Scrollable Guide Content */}
              <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-6 space-y-4 text-xs">
                {micGuideTab === 'desktop' && (
                  <div className="space-y-3.5">
                    <div className="p-3 rounded-2xl bg-indigo-50/80 dark:bg-indigo-950/40 border border-indigo-100 dark:border-indigo-900/50 flex items-start gap-3">
                      <span className="w-6 h-6 rounded-full bg-indigo-600 text-white font-black text-xs flex items-center justify-center shrink-0 mt-0.5">
                        1
                      </span>
                      <div>
                        <h4 className="font-bold text-slate-900 dark:text-white text-xs sm:text-sm">
                          주소창 좌측 설정 아이콘(🔒 / 🎛️) 클릭
                        </h4>
                        <p className="text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                          Chrome, Edge, Brave 등 웹 브라우저 상단 **주소 표시줄 맨 좌측의 자물쇠(🔒) 또는 설정(🎛️)** 아이콘을 클릭합니다.
                        </p>
                      </div>
                    </div>

                    <div className="p-3 rounded-2xl bg-indigo-50/80 dark:bg-indigo-950/40 border border-indigo-100 dark:border-indigo-900/50 flex items-start gap-3">
                      <span className="w-6 h-6 rounded-full bg-indigo-600 text-white font-black text-xs flex items-center justify-center shrink-0 mt-0.5">
                        2
                      </span>
                      <div>
                        <h4 className="font-bold text-slate-900 dark:text-white text-xs sm:text-sm">
                          마이크 접근 권한을 '허용(Allow)'으로 변경
                        </h4>
                        <p className="text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                          표시되는 팝업 메뉴에서 **마이크(Microphone)** 항목을 찾아 **'허용(Allow)'** 토글 버튼을 선택해 주세요.
                        </p>
                      </div>
                    </div>

                    <div className="p-3 rounded-2xl bg-emerald-50/80 dark:bg-emerald-950/40 border border-emerald-100 dark:border-emerald-900/50 flex items-start gap-3">
                      <span className="w-6 h-6 rounded-full bg-emerald-600 text-white font-black text-xs flex items-center justify-center shrink-0 mt-0.5">
                        3
                      </span>
                      <div>
                        <h4 className="font-bold text-slate-900 dark:text-white text-xs sm:text-sm">
                          페이지 새로고침 (F5 또는 Cmd+R)
                        </h4>
                        <p className="text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                          권한 변경 적용을 위해 키보드의 **F5** 키 또는 새로고침 버튼을 누른 후 다시 '실시간 발음 측정'을 시도해 보세요.
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {micGuideTab === 'mobile' && (
                  <div className="space-y-4">
                    {/* iOS Safari Guide */}
                    <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 space-y-2">
                      <h4 className="font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5 text-xs sm:text-sm">
                        <span>아이폰/아이패드 (iOS Safari)</span>
                      </h4>
                      <ol className="list-decimal list-inside space-y-1.5 text-slate-600 dark:text-slate-300 leading-relaxed pl-1">
                        <li>아이폰/아이패드 **기기 [설정]** 앱을 엽니다.</li>
                        <li>스크롤을 내려 **[Safari]** 메뉴를 선택합니다.</li>
                        <li>웹사이트 설정 항목의 **[마이크]**를 누른 후 **'허용'**으로 변경합니다.</li>
                        <li>Safari 앱으로 돌아와 화면을 새로고침합니다.</li>
                      </ol>
                    </div>

                    {/* Android Chrome / Samsung Internet Guide */}
                    <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 space-y-2">
                      <h4 className="font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5 text-xs sm:text-sm">
                        <span>안드로이드 (Chrome / 삼성 인터넷)</span>
                      </h4>
                      <ol className="list-decimal list-inside space-y-1.5 text-slate-600 dark:text-slate-300 leading-relaxed pl-1">
                        <li>브라우저 상단 주소창 좌측 **자물쇠(🔒)** 아이콘을 터치합니다.</li>
                        <li>**[권한]** 또는 **[사이트 설정]** 메뉴를 선택합니다.</li>
                        <li>**[마이크]** 접근 권한을 **'허용'**으로 변경합니다.</li>
                        <li>페이지를 새로고침 후 발음 연습을 다시 시작하세요.</li>
                      </ol>
                    </div>
                  </div>
                )}

                {micGuideTab === 'os' && (
                  <div className="space-y-3.5">
                    <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 space-y-1.5">
                      <h4 className="font-extrabold text-slate-900 dark:text-white text-xs sm:text-sm">
                        🖥️ Windows 개인정보 권한 확인
                      </h4>
                      <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                        `시작 &gt; 설정 &gt; 개인 정보 및 보안 &gt; 마이크`에서 **'앱에서 마이크에 액세스하도록 허용'** 옵션이 켜져 있는지 확인해 주세요.
                      </p>
                    </div>

                    <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 space-y-1.5">
                      <h4 className="font-extrabold text-slate-900 dark:text-white text-xs sm:text-sm">
                        🍎 macOS 개인정보 보호 설정
                      </h4>
                      <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                        `시스템 설정 &gt; 개인정보 보호 및 보안 &gt; 마이크`로 이동하여 사용 중인 브라우저(Chrome, Safari 등)가 허용 목록에 체크되어 있는지 확인하세요.
                      </p>
                    </div>

                    <div className="p-3.5 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 space-y-1.5 text-amber-900 dark:text-amber-200">
                      <h4 className="font-extrabold text-xs sm:text-sm">
                        🎧 하드웨어 및 다른 앱 점유 체크
                      </h4>
                      <p className="text-[11px] sm:text-xs leading-relaxed">
                        외장 마이크나 3.5mm/USB 헤드셋 케이블이 단단히 꽂혀 있는지, 또는 Zoom, Discord, 통화 앱 등에서 마이크를 이미 독점 사용 중인지 점검하세요.
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Modal Footer Actions */}
              <div className="shrink-0 px-4 py-3 sm:px-6 border-t border-slate-100 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/90 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowMicGuideModal(false);
                    setMicErrorNotice(null);
                    handleStartListening();
                  }}
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold text-xs flex items-center gap-1.5 shadow-sm transition-all cursor-pointer active:scale-95"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>마이크 권한 재시도</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowMicGuideModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-200/80 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold text-xs transition-colors"
                >
                  닫기
                </button>
              </div>

            </div>
          </div>
        )}

      </div>
    </div>
  );
};


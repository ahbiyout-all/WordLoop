import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  X,
  Volume2,
  VolumeX,
  Sparkles,
  Heart,
  Shield,
  Coins,
  Gift,
  Check,
  Lock,
  Edit3,
  MessageCircle,
  Shirt,
  Home,
  ArrowUpCircle,
  Utensils,
  RefreshCw,
  Timer,
  Play,
  Square,
  Zap,
  Cookie,
  BookOpen,
  CloudSun,
  Headphones,
} from 'lucide-react';
import { DailyGoalHistory, UserProfile, VocabItem } from '../types';
import { speechService } from '../services/speechService';
import { confettiService } from '../services/confettiService';
import { getLocalDateString } from '../utils/dateUtils';
import { BatonTrackedText } from './BatonTrackedText';
import {
  PetCompanionState,
  PetCostumeId,
  PetRoomId,
  PetSpokenPhrase,
  PetStage,
  PET_COSTUMES,
  PET_EVOLUTION_STAGES,
  PET_ROOMS,
  PET_UPDATED_EVENT,
  STREAK_SHIELD_PRICE,
  acknowledgePendingEvolutionOverlay,
  buildPetEvolutionPokedex,
  buildPetMoodTrend7Days,
  buildRecentMoodLogs,
  buyStreakShield,
  cancelPetStudyBoost,
  claimDailyPetSupply,
  completePetStudyBoost,
  deriveSentimentFromConsistency,
  evolvePet,
  feedPet,
  generatePetDialogue,
  getEvolutionStatus,
  getPetMood,
  getPetSentimentIndicator,
  getStudyBoostStatus,
  loadPetState,
  petInteract,
  pickRandomLearnedSpeech,
  playPetSound,
  renamePet,
  resolvePetTapSoundCue,
  rewardQuickFoodQuiz,
  startPetStudyBoost,
  syncPetHungerOverTime,
  syncWeatherMoodLog,
  togglePetSound,
  unlockOrEquipRoom,
  unlockOrToggleCostume,
} from '../services/petCompanionService';
import {
  PetWeatherData,
  PetWeatherSearchResult,
  PetWeatherSyncPrefs,
  getWeatherEnvironmentMeta,
  loadCachedWeather,
  loadWeatherPrefs,
  saveWeatherPrefs,
  syncLocalWeather,
} from '../services/petWeatherService';
import { PET_ROOM_IMAGES, PetCompanionVisual } from './PetCompanionVisual';
import { PetMoodTrendChart } from './PetMoodTrendChart';
import { EvolutionOverlayPhase, PetEvolutionOverlay } from './PetEvolutionOverlay';
import { PetFoodQuizOverlay, PetFoodQuizResult } from './PetFoodQuizOverlay';
import { PetEvolutionPokedex } from './PetEvolutionPokedex';
import { PetRecentMoodLogs } from './PetRecentMoodLogs';
import { PetWeatherSyncCard } from './PetWeatherSyncCard';
import { roomAmbienceService } from '../services/roomAmbienceService';
import {
  FeedRewardBurst,
  ROOM_AMBIENCE_PRESETS,
  RoomAmbienceId,
  buildFeedRewardSummary,
  cycleUnlockedRoom,
  getAmbiencePreset,
} from '../utils/roomAtmosphereUtils';

interface PetSanctuaryModalProps {
  isOpen: boolean;
  onClose: () => void;
  userProfile: UserProfile | null;
  vocabList: VocabItem[];
  history?: DailyGoalHistory[];
  dueCount: number;
  masteredCount: number;
  onNavigateToStudy?: () => void;
}

type SanctuaryTab = 'care' | 'pokedex' | 'decorate' | 'shield';

export const PetSanctuaryModal: React.FC<PetSanctuaryModalProps> = ({
  isOpen,
  onClose,
  userProfile,
  vocabList,
  history = [],
  dueCount,
  masteredCount,
  onNavigateToStudy,
}) => {
  const [petState, setPetState] = useState<PetCompanionState>(() => loadPetState());
  const [activeTab, setActiveTab] = useState<SanctuaryTab>('care');
  const [pokedexFocusStage, setPokedexFocusStage] = useState<PetStage | undefined>(undefined);
  const [showKorean, setShowKorean] = useState<boolean>(true);
  const [dialogueSeed, setDialogueSeed] = useState<number>(0);
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);
  const [reactionBurst, setReactionBurst] = useState<boolean>(false);
  const [isSentimentReacting, setIsSentimentReacting] = useState<boolean>(false);
  const [sentimentBurstKey, setSentimentBurstKey] = useState<number>(0);
  const [boostNowMs, setBoostNowMs] = useState<number>(() => Date.now());
  const sentimentTimerRef = useRef<number | null>(null);
  const evolveAnimTimerRef = useRef<number | null>(null);
  const speakTimerRef = useRef<number | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const reactionTimerRef = useRef<number | null>(null);
  const feedKeyRef = useRef<number>(0);
  const feedTimerRef = useRef<number | null>(null);
  const specialChimeTimerRef = useRef<number | null>(null);
  const petStateRef = useRef<PetCompanionState>(petState);
  petStateRef.current = petState;
  const [feedEvent, setFeedEvent] = useState<FeedRewardBurst | null>(null);
  const [tappedSpeech, setTappedSpeech] = useState<PetSpokenPhrase | null>(null);
  const [evolutionOverlay, setEvolutionOverlay] = useState<{
    isOpen: boolean;
    phase: EvolutionOverlayPhase;
    fromStage: PetStage;
    toStage: PetStage;
    bonusCoins: number;
  } | null>(null);
  const [isEditingName, setIsEditingName] = useState<boolean>(false);
  const [nameInput, setNameInput] = useState<string>(petState.name);
  const [showFoodQuiz, setShowFoodQuiz] = useState<boolean>(false);
  const [weatherPrefs, setWeatherPrefs] = useState<PetWeatherSyncPrefs>(() => loadWeatherPrefs());
  const [weather, setWeather] = useState<PetWeatherData | null>(() => loadCachedWeather(true));
  const [weatherLoading, setWeatherLoading] = useState<boolean>(false);
  const [weatherError, setWeatherError] = useState<string | null>(null);
  const [showWeatherDrawer, setShowWeatherDrawer] = useState<boolean>(false);
  const [showAmbienceMenu, setShowAmbienceMenu] = useState<boolean>(false);
  const [ambiencePreset, setAmbiencePreset] = useState<RoomAmbienceId>(() =>
    roomAmbienceService.getPreset()
  );
  const [ambienceVolume, setAmbienceVolume] = useState<number>(() =>
    roomAmbienceService.getVolume()
  );

  useEffect(() => {
    return () => {
      if (sentimentTimerRef.current !== null) {
        window.clearTimeout(sentimentTimerRef.current);
      }
      if (evolveAnimTimerRef.current !== null) {
        window.clearTimeout(evolveAnimTimerRef.current);
      }
      if (speakTimerRef.current !== null) {
        window.clearTimeout(speakTimerRef.current);
      }
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
      if (reactionTimerRef.current !== null) {
        window.clearTimeout(reactionTimerRef.current);
      }
      if (feedTimerRef.current !== null) {
        window.clearTimeout(feedTimerRef.current);
      }
      if (specialChimeTimerRef.current !== null) {
        window.clearTimeout(specialChimeTimerRef.current);
      }
      roomAmbienceService.stop();
    };
  }, []);

  useEffect(() => {
    if (!isOpen) {
      if (feedTimerRef.current !== null) {
        window.clearTimeout(feedTimerRef.current);
        feedTimerRef.current = null;
      }
      if (specialChimeTimerRef.current !== null) {
        window.clearTimeout(specialChimeTimerRef.current);
        specialChimeTimerRef.current = null;
      }
      setFeedEvent(null);
      roomAmbienceService.stop();
      setAmbiencePreset('off');
      setShowAmbienceMenu(false);
      setShowWeatherDrawer(false);
    }
  }, [isOpen]);

  const maybeOpenPendingEvolution = (state: PetCompanionState) => {
    const evo = getEvolutionStatus(state);
    if (
      state.pendingEvolutionOverlayStage &&
      evo.isReadyToEvolve &&
      evo.nextStage
    ) {
      setEvolutionOverlay((prev) => {
        if (prev?.isOpen) return prev;
        playPetSound('evolve');
        return {
          isOpen: true,
          phase: 'ready',
          fromStage: state.stage,
          toStage: evo.nextStage!.stage,
          bonusCoins: evo.nextStage!.stage * 40,
        };
      });
    }
  };

  useEffect(() => {
    if (!isOpen) return;
    const now = Date.now();
    let latest = syncPetHungerOverTime(now);
    if (latest.studyBoost && getStudyBoostStatus(latest, now).isReadyToComplete) {
      const done = completePetStudyBoost(now);
      if (done.completed) {
        latest = done.state;
        try {
          confettiService.fireSideCannons();
          confettiService.fireGoldenStars();
        } catch {}
        setFeedbackMsg(done.message);
      }
    }
    setPetState(latest);
    setBoostNowMs(now);
    setNameInput(latest.name);
    maybeOpenPendingEvolution(latest);

    const onUpdated = (e: Event) => {
      const detail = (e as CustomEvent<PetCompanionState>).detail;
      const next = detail || loadPetState();
      setPetState(next);
      maybeOpenPendingEvolution(next);
    };
    window.addEventListener(PET_UPDATED_EVENT, onUpdated);
    return () => window.removeEventListener(PET_UPDATED_EVENT, onUpdated);
  }, [isOpen]);

  const runWeatherSync = async (options?: { forceRefresh?: boolean; allowBrowserGeo?: boolean }) => {
    const prefs = loadWeatherPrefs();
    setWeatherPrefs(prefs);
    if (!prefs.enabled) {
      setWeatherError(null);
      return;
    }
    setWeatherLoading(true);
    setWeatherError(null);
    try {
      const res = await syncLocalWeather({
        forceRefresh: options?.forceRefresh,
        allowBrowserGeo: options?.allowBrowserGeo,
      });
      if (res.weather) {
        setWeather(res.weather);
        const logged = syncWeatherMoodLog(res.weather);
        setPetState(logged);
      }
      if (res.error) {
        setWeatherError(res.error);
      }
    } finally {
      setWeatherLoading(false);
    }
  };

  useEffect(() => {
    if (!isOpen) return;
    const currentPrefs = loadWeatherPrefs();
    setWeatherPrefs(currentPrefs);
    if (currentPrefs.enabled) {
      void runWeatherSync({ forceRefresh: false, allowBrowserGeo: true });
    }
    const hungerIntervalId = window.setInterval(() => {
      const synced = syncPetHungerOverTime(Date.now());
      setPetState((prev) => (prev.fullness !== synced.fullness ? synced : prev));
    }, 60_000);
    return () => window.clearInterval(hungerIntervalId);
  }, [isOpen]);

  const boostEndsAt = petState.studyBoost?.endsAt ?? null;

  useEffect(() => {
    if (!isOpen || !boostEndsAt) return;
    const id = window.setInterval(() => {
      const now = Date.now();
      setBoostNowMs(now);
      const status = getStudyBoostStatus(petStateRef.current, now);
      if (status.isReadyToComplete) {
        const done = completePetStudyBoost(now);
        if (done.completed) {
          setPetState(done.state);
          setSentimentBurstKey((k) => k + 1);
          setIsSentimentReacting(true);
          if (sentimentTimerRef.current !== null) {
            window.clearTimeout(sentimentTimerRef.current);
          }
          sentimentTimerRef.current = window.setTimeout(() => {
            setIsSentimentReacting(false);
          }, 720);
          try {
            confettiService.fireSideCannons();
            confettiService.fireGoldenStars();
          } catch {}
          setFeedbackMsg(done.message);
        }
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [isOpen, boostEndsAt]);

  const boostStatus = useMemo(
    () => getStudyBoostStatus(petState, boostNowMs),
    [petState, boostNowMs]
  );
  const evoStatus = useMemo(() => getEvolutionStatus(petState), [petState]);
  const pokedexEntries = useMemo(
    () =>
      buildPetEvolutionPokedex(petState, {
        masteredCount,
        streakDays: userProfile?.streakDays || 1,
      }),
    [petState, masteredCount, userProfile?.streakDays]
  );
  const activeWeather = weatherPrefs.enabled ? weather : null;
  const moodInfo = useMemo(() => getPetMood(petState), [petState]);
  const moodTrend = useMemo(
    () =>
      buildPetMoodTrend7Days({
        state: petState,
        history,
        vocabList,
        dueCount,
        masteredCount,
        streakDays: userProfile?.streakDays || 1,
        weather: activeWeather,
      }),
    [petState, history, vocabList, dueCount, masteredCount, userProfile?.streakDays, activeWeather]
  );
  const recentMoodLogs = useMemo(
    () =>
      buildRecentMoodLogs({
        state: petState,
        history,
        vocabList,
        dueCount,
        masteredCount,
        streakDays: userProfile?.streakDays || 1,
        nowMs: boostNowMs,
      }),
    [petState, history, vocabList, dueCount, masteredCount, userProfile?.streakDays, boostNowMs]
  );
  const sentiment = useMemo(() => {
    const live = getPetSentimentIndicator({
      state: petState,
      dueCount,
      masteredCount,
      streakDays: userProfile?.streakDays || 1,
      nowMs: boostNowMs,
      weather: activeWeather,
    });
    return deriveSentimentFromConsistency(moodTrend, live, activeWeather);
  }, [petState, moodTrend, dueCount, masteredCount, userProfile?.streakDays, boostNowMs, activeWeather]);
  const todayStr = getLocalDateString();
  const canClaimDailySupply = petState.lastDailySupplyDate !== todayStr;

  const featuredWord = useMemo(() => {
    if (!vocabList.length) return null;
    const learningPool = vocabList.filter((v) => (v.masteryLevel ?? 0) < 2);
    const pool = learningPool.length > 0 ? learningPool : vocabList;
    return pool[(dialogueSeed + petState.totalPetCount) % pool.length] || pool[0];
  }, [vocabList, dialogueSeed, petState.totalPetCount]);

  const dialogue = useMemo(
    () =>
      generatePetDialogue({
        state: petState,
        dueCount,
        streakDays: userProfile?.streakDays || 1,
        masteredCount,
        featuredWord,
        seedOffset: dialogueSeed,
        weather: activeWeather,
      }),
    [petState, dueCount, userProfile?.streakDays, masteredCount, featuredWord, dialogueSeed, activeWeather]
  );

  if (!isOpen) return null;

  const showToast = (msg: string) => {
    setFeedbackMsg(msg);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setFeedbackMsg((prev) => (prev === msg ? null : prev));
    }, 3600);
  };

  const triggerReaction = () => {
    setReactionBurst(true);
    if (reactionTimerRef.current !== null) {
      window.clearTimeout(reactionTimerRef.current);
    }
    reactionTimerRef.current = window.setTimeout(() => setReactionBurst(false), 260);
  };

  const triggerSentimentReaction = () => {
    setSentimentBurstKey((k) => k + 1);
    setIsSentimentReacting(true);
    if (sentimentTimerRef.current !== null) {
      window.clearTimeout(sentimentTimerRef.current);
    }
    sentimentTimerRef.current = window.setTimeout(() => {
      setIsSentimentReacting(false);
    }, 720);
  };

  const handleTapSentiment = () => {
    triggerReaction();
    triggerSentimentReaction();
    setDialogueSeed((s) => s + 1);
    if (sentiment.sentiment === 'ecstatic') {
      playPetSound('evolve');
    } else if (sentiment.sentiment === 'happy' || sentiment.sentiment === 'proud') {
      playPetSound('coin');
    } else if (sentiment.sentiment === 'bored' || sentiment.sentiment === 'hungry') {
      playPetSound('shield');
    } else {
      playPetSound('pet');
    }
    showToast(`${sentiment.emoji} ${sentiment.shortLabel} · ${sentiment.detail}`);
  };

  const handleStartStudyBoost = () => {
    const now = Date.now();
    const res = startPetStudyBoost(300, now);
    setPetState(res.state);
    setBoostNowMs(now);
    if (res.started) {
      triggerReaction();
      triggerSentimentReaction();
      setDialogueSeed((s) => s + 1);
    }
    showToast(res.message);
  };

  const handleCancelStudyBoost = () => {
    const next = cancelPetStudyBoost();
    setPetState(next);
    showToast('Study Boost 세션을 중단했어요. 언제든 다시 5분 집중을 시작할 수 있습니다.');
  };

  const handleTapPet = () => {
    const cue = resolvePetTapSoundCue({
      fullness: petState.fullness,
      sentiment: sentiment.sentiment,
    });
    const res = petInteract({ soundCue: cue });
    setPetState(res.state);
    setDialogueSeed((s) => s + 1);
    triggerReaction();
    triggerSentimentReaction();

    const spoken = pickRandomLearnedSpeech({
      vocabList,
      lastSpokenWord: tappedSpeech?.word,
    });
    setTappedSpeech(spoken);

    if (speakTimerRef.current !== null) {
      window.clearTimeout(speakTimerRef.current);
    }
    if (res.state.soundEnabled) {
      speakTimerRef.current = window.setTimeout(() => {
        speechService.speakOnce(spoken.englishText, 'en-US', undefined, {
          sourceId: 'pet-sanctuary-dialogue',
        });
      }, 240);
    }

    const cueLabel = cue === 'hungry' ? '배고픈 소리' : '기쁜 소리';
    if (!res.cooldownActive) {
      showToast(
        `${cue === 'hungry' ? '🍪' : '🎵'} [${cueLabel}] "${spoken.englishText}" (${spoken.koreanHint}) · 친밀도 +${res.bondGain}, EXP +${res.expGain}`
      );
    } else {
      showToast(
        `${cue === 'hungry' ? '🍪' : '🗣️'} [${cueLabel}] "${spoken.englishText}" · ${spoken.koreanHint}`
      );
    }
  };

  const triggerFeedReward = (params: {
    kind: 'snack' | 'special';
    prevFullness: number;
    nextFullness: number;
    rawFullnessGain: number;
    bondGain: number;
    expGain: number;
  }): FeedRewardBurst => {
    feedKeyRef.current += 1;
    const burst = buildFeedRewardSummary({
      key: feedKeyRef.current,
      ...params,
    });
    setFeedEvent(burst);
    if (feedTimerRef.current !== null) {
      window.clearTimeout(feedTimerRef.current);
    }
    feedTimerRef.current = window.setTimeout(() => {
      setFeedEvent((prev) => (prev?.key === burst.key ? null : prev));
    }, 1950);
    if (burst.hitFull) {
      try {
        confettiService.fireGoldenStars();
      } catch {}
    }
    return burst;
  };

  const handleFeed = (kind: 'snack' | 'special') => {
    const prevFullness = petStateRef.current.fullness;
    const res = feedPet(kind);
    setPetState(res.state);
    if (res.success) {
      triggerReaction();
      triggerSentimentReaction();
      setDialogueSeed((s) => s + 1);
      const burst = triggerFeedReward({
        kind,
        prevFullness,
        nextFullness: res.state.fullness,
        rawFullnessGain: res.fullnessGain,
        bondGain: res.bondGain,
        expGain: res.expGain,
      });
      if (kind === 'special' && res.state.soundEnabled) {
        if (specialChimeTimerRef.current !== null) {
          window.clearTimeout(specialChimeTimerRef.current);
        }
        specialChimeTimerRef.current = window.setTimeout(() => {
          playPetSound('happy');
        }, 240);
      }
      if (burst.hitFull) {
        showToast(`${res.message} 포만감이 100% 가득 찼어요!`);
        return;
      }
    }
    showToast(res.message);
  };

  const handleFinishFoodQuiz = (result: PetFoodQuizResult) => {
    const prevFullness = petStateRef.current.fullness;
    const res = rewardQuickFoodQuiz(result);
    setPetState(res.state);
    setShowFoodQuiz(false);
    triggerReaction();
    triggerSentimentReaction();
    setDialogueSeed((s) => s + 1);
    if (res.fedNow || res.hungerRestored > 0) {
      const burst = triggerFeedReward({
        kind: 'snack',
        prevFullness,
        nextFullness: res.state.fullness,
        rawFullnessGain: res.hungerRestored,
        bondGain: res.fedNow ? 6 : 3,
        expGain: res.expEarned,
      });
      if (burst.hitFull) {
        showToast(`${res.message} 포만감이 100% 가득 찼어요!`);
        return;
      }
    }
    showToast(res.message);
  };

  const handleEvolve = () => {
    const previousStage = petState.stage;
    const res = evolvePet();
    setPetState(res.state);
    if (res.evolved) {
      triggerReaction();
      triggerSentimentReaction();
      setEvolutionOverlay({
        isOpen: true,
        phase: 'evolving',
        fromStage: previousStage,
        toStage: res.newStage,
        bonusCoins: res.bonusCoins,
      });
      if (evolveAnimTimerRef.current !== null) {
        window.clearTimeout(evolveAnimTimerRef.current);
      }
      evolveAnimTimerRef.current = window.setTimeout(() => {
        setEvolutionOverlay((prev) =>
          prev ? { ...prev, phase: 'complete' } : null
        );
        try {
          confettiService.fireSideCannons();
          confettiService.fireGoldenStars();
        } catch {}
      }, 800);
      showToast(
        `축하합니다! ${res.state.name}이(가) [Stage ${res.newStage} · ${res.stageInfo.title}](으)로 진화하고 보너스 ${res.bonusCoins}코인을 얻었어요!`
      );
    }
  };

  const handleDismissEvolutionOverlay = () => {
    if (evolutionOverlay?.phase === 'ready') {
      const acked = acknowledgePendingEvolutionOverlay(evolutionOverlay.toStage);
      setPetState(acked);
    }
    setEvolutionOverlay(null);
  };

  const handleClaimSupply = () => {
    const res = claimDailyPetSupply();
    setPetState(res.state);
    if (res.claimed) triggerReaction();
    showToast(res.message);
  };

  const handleSaveName = (e: React.FormEvent) => {
    e.preventDefault();
    const updated = renamePet(nameInput);
    setPetState(updated);
    setNameInput(updated.name);
    setIsEditingName(false);
    showToast(`펫 이름을 '${updated.name}'(으)로 변경했어요.`);
  };

  const handleRoomAction = (roomId: PetRoomId) => {
    const res = unlockOrEquipRoom(roomId);
    setPetState(res.state);
    showToast(res.message);
  };

  const handleCostumeAction = (costumeId: PetCostumeId) => {
    const res = unlockOrToggleCostume(costumeId);
    setPetState(res.state);
    showToast(res.message);
  };

  const handleBuyShield = () => {
    const res = buyStreakShield();
    setPetState(res.state);
    showToast(res.message);
  };

  const handleSyncAutoLocation = async () => {
    const nextPrefs = saveWeatherPrefs({
      ...weatherPrefs,
      enabled: true,
      mode: 'auto',
      manualLocation: null,
    });
    setWeatherPrefs(nextPrefs);
    setWeatherLoading(true);
    setWeatherError(null);
    try {
      const res = await syncLocalWeather({ forceRefresh: true, allowBrowserGeo: true });
      if (res.weather) {
        setWeather(res.weather);
        setPetState(syncWeatherMoodLog(res.weather));
        const meta = getWeatherEnvironmentMeta(res.weather);
        showToast(
          `${meta.emoji} ${res.weather.locationName} 날씨(${res.weather.temperatureC}°C · ${res.weather.conditionLabelKo}) 동기화! ${meta.propLabelKo} 적용됨`
        );
      }
      if (res.error) setWeatherError(res.error);
    } finally {
      setWeatherLoading(false);
    }
  };

  const handleSelectManualLocation = async (loc: PetWeatherSearchResult) => {
    const nextPrefs = saveWeatherPrefs({
      enabled: true,
      mode: 'manual',
      manualLocation: {
        label: loc.label || loc.name,
        latitude: loc.latitude,
        longitude: loc.longitude,
      },
    });
    setWeatherPrefs(nextPrefs);
    setWeatherLoading(true);
    setWeatherError(null);
    try {
      const res = await syncLocalWeather({ forceRefresh: true, allowBrowserGeo: false });
      if (res.weather) {
        setWeather(res.weather);
        setPetState(syncWeatherMoodLog(res.weather));
        const meta = getWeatherEnvironmentMeta(res.weather);
        showToast(
          `${meta.emoji} ${res.weather.locationName} 실시간 날씨(${res.weather.temperatureC}°C · ${res.weather.conditionLabelKo})로 환경이 변경되었어요!`
        );
      }
      if (res.error) setWeatherError(res.error);
    } finally {
      setWeatherLoading(false);
    }
  };

  const handleToggleWeatherSync = () => {
    const nextEnabled = !weatherPrefs.enabled;
    const nextPrefs = saveWeatherPrefs({ ...weatherPrefs, enabled: nextEnabled });
    setWeatherPrefs(nextPrefs);
    if (nextEnabled) {
      void runWeatherSync({ forceRefresh: false, allowBrowserGeo: true });
      showToast('실시간 날씨 연동을 켰어요! 지역 기상에 맞춰 펫 환경이 변합니다.');
    } else {
      showToast('실시간 날씨 연동을 잠시 껐어요.');
    }
  };

  const handleSelectAmbience = (preset: RoomAmbienceId) => {
    setAmbiencePreset(preset);
    roomAmbienceService.setPreset(preset);
    const meta = getAmbiencePreset(preset);
    if (preset === 'off') {
      showToast('배경 환경음을 껐어요.');
    } else {
      showToast(`${meta.labelKo} 환경음을 켰어요 · ${meta.shortDescKo}`);
    }
  };

  const handleChangeAmbienceVolume = (val: number) => {
    const clamped = Math.max(0, Math.min(1, Math.round(val * 100) / 100));
    setAmbienceVolume(clamped);
    roomAmbienceService.setVolume(clamped);
  };

  const handleCycleRoom = (direction: -1 | 1) => {
    const nextRoomId = cycleUnlockedRoom(
      petState.unlockedRooms,
      petState.equippedRoom,
      direction
    );
    if (nextRoomId !== petState.equippedRoom) {
      const res = unlockOrEquipRoom(nextRoomId);
      setPetState(res.state);
      const nextRoomInfo = PET_ROOMS.find((r) => r.id === nextRoomId);
      if (nextRoomInfo) {
        showToast(`${nextRoomInfo.name}으로 이동했어요.`);
      }
    }
  };

  const handleTapDeskHotspot = () => {
    if (boostStatus.isActive) {
      if (onNavigateToStudy) {
        onClose();
        onNavigateToStudy();
      } else {
        showToast('5분 집중 학습이 진행 중이에요!');
      }
      return;
    }
    handleStartStudyBoost();
  };

  const handleTapSnackHotspot = () => {
    if (petState.snacks > 0) {
      handleFeed('snack');
    } else {
      setShowFoodQuiz(true);
    }
  };

  const currentRoom = PET_ROOMS.find((r) => r.id === petState.equippedRoom) || PET_ROOMS[0];
  const currentAmbience = getAmbiencePreset(ambiencePreset);
  const activeDialogueText = tappedSpeech ? tappedSpeech.englishText : dialogue.en;
  const activeDialogueKo = tappedSpeech ? tappedSpeech.koreanHint : dialogue.ko;
  const fullnessTextColor =
    petState.fullness >= 70
      ? 'text-emerald-600 dark:text-emerald-400'
      : petState.fullness >= 35
      ? 'text-amber-600 dark:text-amber-400'
      : 'text-rose-600 dark:text-rose-400';
  const fullnessBarColor =
    petState.fullness >= 70
      ? 'bg-emerald-500'
      : petState.fullness >= 35
      ? 'bg-amber-500'
      : 'bg-rose-500';

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center wl-modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="pet-sanctuary-title"
        className="relative w-full max-w-5xl wl-modal-panel rounded-2xl sm:rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl flex flex-col overflow-hidden"
      >
        <PetEvolutionOverlay
          isOpen={Boolean(evolutionOverlay?.isOpen)}
          phase={evolutionOverlay?.phase || 'ready'}
          petName={petState.name}
          fromStage={evolutionOverlay?.fromStage || petState.stage}
          toStage={evolutionOverlay?.toStage || petState.stage}
          costume={petState.equippedCostume}
          bonusCoins={evolutionOverlay?.bonusCoins || 0}
          onConfirmEvolve={handleEvolve}
          onDismiss={handleDismissEvolutionOverlay}
        />
        <PetFoodQuizOverlay
          isOpen={showFoodQuiz}
          petName={petState.name}
          petFullness={petState.fullness}
          vocabList={vocabList}
          onClose={() => setShowFoodQuiz(false)}
          onFinishQuiz={handleFinishFoodQuiz}
        />
        {/* Top Header */}
        <header className="px-4 sm:px-6 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 shrink-0">
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              {isEditingName ? (
                <form onSubmit={handleSaveName} className="flex items-center gap-1.5">
                  <input
                    type="text"
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    maxLength={16}
                    autoFocus
                    aria-label="펫 이름 입력"
                    className="h-9 px-2.5 rounded-lg border border-indigo-400 bg-white dark:bg-slate-800 text-sm font-bold text-slate-900 dark:text-white focus:outline-none w-32"
                  />
                  <button
                    type="submit"
                    className="min-h-[36px] px-2.5 rounded-lg bg-indigo-600 text-white text-xs font-semibold cursor-pointer"
                  >
                    저장
                  </button>
                </form>
              ) : (
                <div className="flex items-center gap-1.5">
                  <h2
                    id="pet-sanctuary-title"
                    className="font-display text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white truncate"
                  >
                    {petState.name}의 학습 방
                  </h2>
                  <button
                    type="button"
                    onClick={() => {
                      setNameInput(petState.name);
                      setIsEditingName(true);
                    }}
                    aria-label="펫 이름 수정"
                    className="min-w-[36px] min-h-[36px] rounded-lg text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 flex items-center justify-center cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
              <span className="text-xs text-slate-400">·</span>
              <span className="text-xs font-mono-tabular font-semibold text-indigo-600 dark:text-indigo-400">
                Stage {petState.stage}/5 {evoStatus.currentStage.title}
              </span>
            </div>

            {/* Zero-pill resource & status summary line */}
            <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-xs font-mono-tabular tabular-nums text-slate-600 dark:text-slate-300">
              <span className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-400 font-semibold">
                <Coins className="w-3.5 h-3.5" />
                {petState.coins.toLocaleString()} 코인
              </span>
              <span className="text-slate-300 dark:text-slate-700">·</span>
              <span>EXP {petState.exp.toLocaleString()}</span>
              <span className="text-slate-300 dark:text-slate-700">·</span>
              <span>간식 {petState.snacks}개 · 영양식 {petState.specialTreats}개</span>
              <span className="text-slate-300 dark:text-slate-700">·</span>
              <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-semibold">
                <Shield className="w-3.5 h-3.5" />
                보호막 {petState.streakShields}/{evoStatus.currentStage.maxShields}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setPetState(togglePetSound())}
              aria-label={petState.soundEnabled ? '펫 효과음 끄기' : '펫 효과음 켜기'}
              title={petState.soundEnabled ? '효과음 켜짐' : '효과음 꺼짐'}
              className="min-w-[44px] min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center justify-center cursor-pointer"
            >
              {petState.soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="키우기 방 닫기"
              className="min-w-[44px] min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center justify-center cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </header>

        {/* Feedback Banner */}
        {feedbackMsg && (
          <div
            role="status"
            aria-live="polite"
            className="mx-4 sm:mx-6 mt-3 px-4 py-2.5 rounded-xl border border-indigo-200 dark:border-indigo-800 bg-indigo-50/80 dark:bg-indigo-950/40 text-xs font-semibold text-indigo-800 dark:text-indigo-200 flex items-center justify-between gap-2 shrink-0"
          >
            <span>{feedbackMsg}</span>
            <button
              type="button"
              onClick={() => setFeedbackMsg(null)}
              aria-label="알림 닫기"
              className="text-indigo-500 hover:text-indigo-700 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Main Scrollable Content: Full-Width Living Study Room Diorama + Streamlined Workspace */}
        <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-5 space-y-4">
          {/* 1. Expansive Interactive Room Stage */}
          <PetCompanionVisual
            stage={petState.stage}
            roomId={petState.equippedRoom}
            costume={petState.equippedCostume}
            petName={petState.name}
            mode="sanctuary"
            roomLabel={`${currentRoom.name} · ${moodInfo.label}`}
            isReadyToEvolve={evoStatus.isReadyToEvolve}
            reactionBurst={reactionBurst}
            sentiment={sentiment}
            isSentimentReacting={isSentimentReacting}
            sentimentBurstKey={sentimentBurstKey}
            weather={activeWeather}
            feedEvent={feedEvent}
            canCycleRooms={petState.unlockedRooms.length > 1}
            onCycleRoom={handleCycleRoom}
            onTapPet={handleTapPet}
            onTapSentiment={handleTapSentiment}
            onTapDeskHotspot={handleTapDeskHotspot}
            onTapWeatherHotspot={() => setShowWeatherDrawer((v) => !v)}
            onTapSnackHotspot={handleTapSnackHotspot}
            topRightSlot={
              <div className="relative flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setShowWeatherDrawer((v) => !v)}
                  aria-expanded={showWeatherDrawer}
                  aria-label="날씨 설정 열기"
                  className={`min-h-[34px] px-2.5 rounded-xl border text-[11px] font-semibold inline-flex items-center gap-1.5 backdrop-blur-sm transition-colors cursor-pointer ${
                    showWeatherDrawer
                      ? 'bg-sky-600/90 border-sky-300/60 text-white'
                      : 'bg-slate-950/55 hover:bg-slate-950/75 border-white/15 text-white/95'
                  }`}
                >
                  <CloudSun className="w-3.5 h-3.5 shrink-0" />
                  <span className="hidden sm:inline whitespace-nowrap">날씨</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowAmbienceMenu((v) => !v)}
                  aria-expanded={showAmbienceMenu}
                  aria-label="방 배경 환경음 설정"
                  className={`min-h-[34px] px-2.5 rounded-xl border text-[11px] font-semibold inline-flex items-center gap-1.5 backdrop-blur-sm transition-colors cursor-pointer ${
                    ambiencePreset !== 'off'
                      ? 'bg-emerald-600/90 border-emerald-300/60 text-white'
                      : 'bg-slate-950/55 hover:bg-slate-950/75 border-white/15 text-white/95'
                  }`}
                >
                  <Headphones className="w-3.5 h-3.5 shrink-0" />
                  <span className="whitespace-nowrap">
                    {ambiencePreset === 'off' ? '환경음' : currentAmbience.labelKo}
                  </span>
                </button>

                {showAmbienceMenu && (
                  <div
                    role="menu"
                    aria-label="배경 환경음 선택"
                    className="absolute right-0 top-10 w-64 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md shadow-2xl p-3 space-y-2.5 z-40"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-900 dark:text-white">
                        공부방 환경음
                      </span>
                      <button
                        type="button"
                        onClick={() => setShowAmbienceMenu(false)}
                        aria-label="환경음 메뉴 닫기"
                        className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      {ROOM_AMBIENCE_PRESETS.filter((p) => p.id !== 'off').map((preset) => {
                        const selected = ambiencePreset === preset.id;
                        return (
                          <button
                            key={preset.id}
                            type="button"
                            onClick={() => handleSelectAmbience(preset.id)}
                            title={preset.shortDescKo}
                            className={`min-h-[38px] px-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                              selected
                                ? 'bg-emerald-600 text-white shadow-xs'
                                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700'
                            }`}
                          >
                            {preset.labelKo}
                          </button>
                        );
                      })}
                    </div>
                    <button
                      type="button"
                      onClick={() => handleSelectAmbience('off')}
                      className={`w-full min-h-[34px] px-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                        ambiencePreset === 'off'
                          ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-950'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                      }`}
                    >
                      무음 (배경 소리 끄기)
                    </button>
                    <div className="space-y-1.5 pt-1 border-t border-slate-200/70 dark:border-slate-700/70">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="inline-flex items-center gap-1 font-semibold text-slate-600 dark:text-slate-300">
                          {ambienceVolume === 0 || ambiencePreset === 'off' ? (
                            <VolumeX className="w-3.5 h-3.5 text-slate-400" />
                          ) : (
                            <Volume2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                          )}
                          <span>환경음 볼륨</span>
                        </span>
                        <span className="font-mono-tabular tabular-nums font-bold text-slate-700 dark:text-slate-200">
                          {Math.round(ambienceVolume * 100)}%
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleChangeAmbienceVolume(ambienceVolume - 0.1)}
                          aria-label="환경음 볼륨 줄이기"
                          className="w-7 h-7 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold flex items-center justify-center shrink-0 cursor-pointer"
                        >
                          -
                        </button>
                        <input
                          type="range"
                          aria-label="환경음 볼륨 조절"
                          min={0}
                          max={1}
                          step={0.05}
                          value={ambienceVolume}
                          onChange={(e) => handleChangeAmbienceVolume(Number(e.target.value))}
                          className="w-full accent-emerald-600 cursor-pointer"
                        />
                        <button
                          type="button"
                          onClick={() => handleChangeAmbienceVolume(ambienceVolume + 0.1)}
                          aria-label="환경음 볼륨 높이기"
                          className="w-7 h-7 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold flex items-center justify-center shrink-0 cursor-pointer"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            }
            dialogueSlot={
              <div className="rounded-2xl bg-slate-950/70 backdrop-blur-md border border-white/15 px-3.5 py-2.5 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="min-w-0 flex-1 space-y-0.5">
                  <div className="flex items-center gap-1.5 text-[11px] text-amber-200/95 font-semibold">
                    <MessageCircle className="w-3 h-3 shrink-0" />
                    <span className="truncate">
                      {tappedSpeech
                        ? tappedSpeech.isFromLearnedList
                          ? '학습 단어 말하기'
                          : '영어 한마디'
                        : dialogue.tag}
                    </span>
                    <span aria-hidden="true" className="text-white/35">·</span>
                    <span className="text-white/65 font-normal hidden sm:inline">
                      {petState.name}를 눌러 응원 듣기
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm font-semibold text-white leading-snug">
                    <BatonTrackedText
                      text={activeDialogueText}
                      sourceIds={['pet-sanctuary-dialogue']}
                      quoteWrap
                      compact
                      onWordClick={(charIdx) =>
                        speechService.speakOnce(activeDialogueText, 'en-US', undefined, {
                          sourceId: 'pet-sanctuary-dialogue',
                          startFromChar: charIdx,
                        })
                      }
                    />
                  </p>
                  {showKorean && (
                    <p className="text-[11px] text-white/80 leading-snug">{activeDialogueKo}</p>
                  )}
                </div>
                <div className="flex items-center gap-1 shrink-0 self-end sm:self-center">
                  <button
                    type="button"
                    onClick={() => setShowKorean((v) => !v)}
                    className="min-h-[34px] px-2 rounded-lg text-[11px] font-semibold text-white/80 hover:bg-white/10 cursor-pointer whitespace-nowrap"
                  >
                    {showKorean ? '해석 숨김' : '해석 보기'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setTappedSpeech(null);
                      setDialogueSeed((s) => s + 1);
                    }}
                    aria-label="다른 영어 한마디 보기"
                    className="min-h-[34px] min-w-[34px] rounded-lg text-white/80 hover:bg-white/10 flex items-center justify-center cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      speechService.speakOnce(activeDialogueText, 'en-US', undefined, {
                        sourceId: 'pet-sanctuary-dialogue',
                      })
                    }
                    aria-label="영어 한마디 발음 듣기"
                    className="min-h-[34px] px-2.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>듣기</span>
                  </button>
                </div>
              </div>
            }
          />

          {/* Expandable Inline Weather Sync Drawer (Triggered from Window/Weather Button) */}
          {showWeatherDrawer && (
            <PetWeatherSyncCard
              weather={weather}
              prefs={weatherPrefs}
              isLoading={weatherLoading}
              errorMsg={weatherError}
              onSyncAutoLocation={handleSyncAutoLocation}
              onSelectManualLocation={handleSelectManualLocation}
              onToggleEnabled={handleToggleWeatherSync}
            />
          )}

          {/* Evolution Ready Highlight CTA */}
          {evoStatus.isReadyToEvolve && evoStatus.nextStage && (
            <button
              type="button"
              onClick={handleEvolve}
              className="w-full min-h-[50px] px-4 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm flex items-center justify-center gap-2 shadow-md transition-colors cursor-pointer"
            >
              <ArrowUpCircle className="w-5 h-5" />
              <span>
                Stage {evoStatus.nextStage.stage} · {evoStatus.nextStage.title} 진화하기 (+
                {evoStatus.nextStage.stage * 40} 코인)
              </span>
            </button>
          )}

          {/* 2. Quick Care Action Bar (>= 44px touch targets) */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleTapPet}
              className="min-h-[44px] px-3.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200/80 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Heart className="w-4 h-4 text-rose-500" />
              <span>쓰다듬기</span>
            </button>

            <button
              key={`snack-btn-${feedEvent?.kind === 'snack' ? feedEvent.key : 'idle'}`}
              type="button"
              onClick={() => handleFeed('snack')}
              className={`min-h-[44px] px-3.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors ${
                feedEvent?.kind === 'snack'
                  ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-200 ring-2 ring-emerald-400/70 animate-pet-care-pop'
                  : 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200/80 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100'
              }`}
            >
              <Utensils className="w-4 h-4 text-amber-500" />
              <span>간식 ({petState.snacks})</span>
            </button>

            <button
              key={`special-btn-${feedEvent?.kind === 'special' ? feedEvent.key : 'idle'}`}
              type="button"
              onClick={() => handleFeed('special')}
              className={`min-h-[44px] px-3.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors ${
                feedEvent?.kind === 'special'
                  ? 'bg-amber-50 dark:bg-amber-950/50 text-amber-900 dark:text-amber-200 ring-2 ring-amber-400/80 animate-pet-care-pop'
                  : 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200/80 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100'
              }`}
            >
              <Sparkles className="w-4 h-4 text-indigo-500" />
              <span>영양식 ({petState.specialTreats})</span>
            </button>

            <button
              type="button"
              onClick={() => setShowFoodQuiz(true)}
              className="min-h-[44px] px-3.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Cookie className="w-4 h-4" />
              <span>간식 퀴즈</span>
            </button>

            <button
              type="button"
              onClick={handleClaimSupply}
              disabled={!canClaimDailySupply}
              className={`min-h-[44px] px-3.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                canClaimDailySupply
                  ? 'bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer'
                  : 'bg-slate-100 dark:bg-slate-800/60 text-slate-400 dark:text-slate-500 cursor-not-allowed'
              }`}
            >
              <Gift className="w-4 h-4" />
              <span>{canClaimDailySupply ? '오늘 보급 받기' : '보급 완료'}</span>
            </button>

            {!boostStatus.isActive ? (
              <button
                type="button"
                onClick={handleStartStudyBoost}
                className="sm:ml-auto min-h-[44px] px-4 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-950 hover:opacity-90 text-xs font-bold inline-flex items-center gap-1.5 transition-opacity cursor-pointer whitespace-nowrap"
              >
                <Play className="w-3.5 h-3.5" />
                <span>5분 집중 시작 (코인 2배)</span>
              </button>
            ) : (
              <div className="sm:ml-auto flex items-center gap-1.5">
                {onNavigateToStudy && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onNavigateToStudy();
                    }}
                    className="min-h-[44px] px-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    <Timer className="w-4 h-4" />
                    <span className="font-mono-tabular tabular-nums">
                      {String(Math.floor(boostStatus.remainingSec / 60)).padStart(2, '0')}:
                      {String(boostStatus.remainingSec % 60).padStart(2, '0')} · 학습하기
                    </span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleCancelStudyBoost}
                  className="min-h-[44px] px-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                >
                  <Square className="w-3 h-3" />
                  <span>중단</span>
                </button>
              </div>
            )}
          </div>

          {/* 3. Single Unified Room Status Strip (Zero Duplicate Hunger Meter) */}
          <div
            data-testid="pet-hunger-card"
            className="grid grid-cols-1 sm:grid-cols-3 gap-4 py-3.5 px-4 rounded-2xl bg-slate-50/90 dark:bg-slate-800/40 divide-y sm:divide-y-0 sm:divide-x divide-slate-200/80 dark:divide-slate-700/70"
          >
            <div className="space-y-1.5 pb-3 sm:pb-0 sm:pr-4">
              <div className="flex items-center justify-between text-xs gap-2">
                <span className="font-semibold text-slate-700 dark:text-slate-200 truncate">
                  진화 EXP {evoStatus.nextStage ? `→ ${evoStatus.nextStage.title}` : '(MAX)'}
                </span>
                <span className="font-mono-tabular tabular-nums text-indigo-600 dark:text-indigo-400 font-bold shrink-0 inline-flex items-center gap-1">
                  {feedEvent && feedEvent.expGain > 0 && (
                    <span
                      key={`delta-exp-${feedEvent.key}`}
                      className="text-[11px] font-extrabold text-indigo-500 dark:text-indigo-300 animate-pet-delta-pop"
                    >
                      +{feedEvent.expGain}
                    </span>
                  )}
                  <span>
                    {evoStatus.nextStage
                      ? `${petState.exp}/${evoStatus.nextStage.minExp}`
                      : `${petState.exp}`}
                  </span>
                </span>
              </div>
              <div className="h-2 rounded-full bg-slate-200/80 dark:bg-slate-700/70 overflow-hidden">
                <div
                  className="h-full rounded-full bg-indigo-600 dark:bg-indigo-400 transition-all duration-300"
                  style={{ width: `${evoStatus.progressPercent}%` }}
                />
              </div>
            </div>

            <div
              className={`space-y-1.5 py-3 sm:py-0 sm:px-4 rounded-xl transition-colors duration-300 ${
                feedEvent?.hitFull
                  ? 'bg-amber-50/80 dark:bg-amber-950/25 ring-1 ring-amber-300/70 dark:ring-amber-500/50'
                  : ''
              }`}
            >
              <div className="flex items-center justify-between text-xs gap-2">
                <span className="font-semibold text-slate-700 dark:text-slate-200">
                  포만감 (10분마다 -1%)
                </span>
                <span
                  className={`font-mono-tabular tabular-nums font-bold inline-flex items-center gap-1 ${fullnessTextColor}`}
                >
                  {feedEvent && (feedEvent.actualFullnessDelta > 0 || feedEvent.hitFull) && (
                    <span
                      key={`delta-full-${feedEvent.key}`}
                      data-testid="pet-fullness-delta"
                      className={`text-[11px] font-extrabold animate-pet-delta-pop ${
                        feedEvent.hitFull
                          ? 'text-amber-600 dark:text-amber-300'
                          : 'text-emerald-600 dark:text-emerald-300'
                      }`}
                    >
                      {feedEvent.hitFull
                        ? feedEvent.actualFullnessDelta > 0
                          ? `+${feedEvent.actualFullnessDelta}% MAX`
                          : 'MAX'
                        : `+${feedEvent.actualFullnessDelta}%`}
                    </span>
                  )}
                  <span>
                    {petState.fullness}% ·{' '}
                    {petState.fullness >= 70 ? '배부름' : petState.fullness >= 35 ? '출출함' : '배고픔'}
                  </span>
                </span>
              </div>
              <div className="relative h-2 rounded-full bg-slate-200/80 dark:bg-slate-700/70 overflow-hidden">
                <div
                  role="progressbar"
                  aria-label="포만감"
                  aria-valuenow={petState.fullness}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  className={`h-full rounded-full transition-all duration-500 ${fullnessBarColor}`}
                  style={{ width: `${petState.fullness}%` }}
                />
                {feedEvent && feedEvent.actualFullnessDelta > 0 && (
                  <div
                    key={`bar-gain-${feedEvent.key}`}
                    aria-hidden="true"
                    className={`pointer-events-none absolute top-0 bottom-0 rounded-full animate-pet-meter-gain-shimmer ${
                      feedEvent.intensity === 'deluxe'
                        ? 'bg-gradient-to-r from-amber-200 via-white to-amber-300 shadow-[0_0_10px_rgba(251,191,36,0.9)]'
                        : 'bg-gradient-to-r from-emerald-200 via-white to-emerald-300 shadow-[0_0_8px_rgba(52,211,153,0.8)]'
                    }`}
                    style={{
                      left: `${feedEvent.prevFullness}%`,
                      width: `${feedEvent.actualFullnessDelta}%`,
                    }}
                  />
                )}
              </div>
            </div>

            <div className="space-y-1.5 pt-3 sm:pt-0 sm:pl-4">
              <div className="flex items-center justify-between text-xs gap-2">
                <span className="font-semibold text-slate-700 dark:text-slate-200">친밀도</span>
                <span className="font-mono-tabular tabular-nums font-bold text-rose-600 dark:text-rose-400 inline-flex items-center gap-1">
                  {feedEvent && feedEvent.bondGain > 0 && (
                    <span
                      key={`delta-bond-${feedEvent.key}`}
                      className="text-[11px] font-extrabold text-rose-500 dark:text-rose-300 animate-pet-delta-pop"
                    >
                      +{feedEvent.bondGain}
                    </span>
                  )}
                  <span>{petState.bond}%</span>
                </span>
              </div>
              <div className="h-2 rounded-full bg-slate-200/80 dark:bg-slate-700/70 overflow-hidden">
                <div
                  className="h-full rounded-full bg-rose-500 transition-all duration-300"
                  style={{ width: `${petState.bond}%` }}
                />
              </div>
            </div>
          </div>

          {/* Active Study Boost Progress Bar (Visible only while focusing) */}
          {boostStatus.isActive && (
            <div
              data-testid="pet-study-boost-card"
              className="px-4 py-3 rounded-2xl bg-indigo-50/80 dark:bg-indigo-950/35 space-y-1.5"
            >
              <div className="flex items-center justify-between text-xs font-semibold text-indigo-800 dark:text-indigo-200">
                <span className="inline-flex items-center gap-1.5">
                  <Zap className="w-3.5 h-3.5" />
                  5분 집중 진행 중 · 완료 시 스터디 코인 2배 보상
                </span>
                <span className="font-mono-tabular tabular-nums">{boostStatus.progressPct}%</span>
              </div>
              <div className="h-1.5 rounded-full bg-indigo-200/70 dark:bg-indigo-900 overflow-hidden">
                <div
                  className="h-full rounded-full bg-indigo-600 dark:bg-indigo-400 transition-all duration-500"
                  style={{ width: `${boostStatus.progressPct}%` }}
                />
              </div>
            </div>
          )}

          {/* 4. Clean Tab Bar */}
          <div className="pt-1 space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1 p-1 rounded-2xl bg-slate-100 dark:bg-slate-800/70">
              <button
                type="button"
                onClick={() => setActiveTab('care')}
                className={`min-h-[42px] px-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  activeTab === 'care'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5 shrink-0" />
                <span>성장 · 기분</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('pokedex')}
                className={`min-h-[42px] px-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  activeTab === 'pokedex'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5 shrink-0" />
                <span>진화 도감</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('decorate')}
                className={`min-h-[42px] px-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  activeTab === 'decorate'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Shirt className="w-3.5 h-3.5 shrink-0" />
                <span>방 · 옷장</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('shield')}
                className={`min-h-[42px] px-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  activeTab === 'shield'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Shield className="w-3.5 h-3.5 shrink-0" />
                <span>보호막 · 버프</span>
              </button>
            </div>

            {/* TAB 1: GROWTH & MOOD */}
            {activeTab === 'care' && (
              <div className="space-y-4">

                  {/* 7-Day Mood Trend Chart (Recharts) */}
                  <PetMoodTrendChart trend={moodTrend} petName={petState.name} />

                  {/* Recent Mood Logs (Past 7 Days Scrollable History Feed) */}
                  <PetRecentMoodLogs logs={recentMoodLogs} petName={petState.name} />

                  {/* 5-Stage Evolution Roadmap */}
                  <div className="rounded-2xl border border-slate-200 dark:border-slate-800 p-4 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                        Pet Evolution Pokedex ({petState.stage}/5 해금)
                      </h3>
                      <button
                        type="button"
                        onClick={() => {
                          setPokedexFocusStage(undefined);
                          setActiveTab('pokedex');
                        }}
                        className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                      >
                        해금 힌트 · 도감 열기 →
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-5 gap-2.5">
                      {PET_EVOLUTION_STAGES.map((stageInfo) => {
                        const isReached = petState.stage >= stageInfo.stage;
                        const isCurrent = petState.stage === stageInfo.stage;
                        return (
                          <button
                            key={stageInfo.stage}
                            type="button"
                            onClick={() => {
                              setPokedexFocusStage(stageInfo.stage);
                              setActiveTab('pokedex');
                            }}
                            className={`rounded-xl border p-2.5 flex sm:flex-col items-center sm:items-stretch gap-2.5 text-left sm:text-center transition-colors cursor-pointer ${
                              isCurrent
                                ? 'border-indigo-500 bg-indigo-50/50 dark:bg-indigo-950/30'
                                : isReached
                                ? 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-indigo-300 dark:hover:border-indigo-700'
                                : 'border-slate-200/70 dark:border-slate-800/70 opacity-70 hover:opacity-100'
                            }`}
                          >
                            <div className="relative w-14 sm:w-full shrink-0">
                              <PetCompanionVisual
                                stage={stageInfo.stage}
                                roomId={petState.equippedRoom}
                                costume={null}
                                petName={stageInfo.title}
                                mode="thumbnail"
                              />
                              {!isReached && (
                                <div className="absolute inset-0 bg-slate-950/45 rounded-2xl flex items-center justify-center">
                                  <Lock className="w-4 h-4 text-white" />
                                </div>
                              )}
                            </div>
                            <div className="min-w-0 text-left sm:text-center">
                              <div className="text-[11px] font-mono-tabular text-indigo-600 dark:text-indigo-400 font-semibold">
                                STAGE {stageInfo.stage}
                              </div>
                              <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                                {stageInfo.title}
                              </div>
                              <div className="text-[11px] font-mono-tabular text-slate-500 dark:text-slate-400">
                                {isReached ? '해금됨' : `${stageInfo.minExp} EXP`}
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Study-to-Reward Guide */}
                  <div className="rounded-2xl border border-slate-200 dark:border-slate-800 p-4 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                        학습 활동 연동 보상표
                      </h3>
                      {onNavigateToStudy && (
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onNavigateToStudy();
                          }}
                          className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                        >
                          학습하러 가기
                        </button>
                      )}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-600 dark:text-slate-300">
                      <div className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/50 flex justify-between">
                        <span>단어 완벽 암기</span>
                        <span className="font-mono-tabular font-semibold text-amber-600 dark:text-amber-400">
                          +22 코인 · +16 EXP · 간식 1
                        </span>
                      </div>
                      <div className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/50 flex justify-between">
                        <span>AI 원어민 발음 80점+</span>
                        <span className="font-mono-tabular font-semibold text-amber-600 dark:text-amber-400">
                          +25 코인 · +20 EXP · 간식 1
                        </span>
                      </div>
                      <div className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/50 flex justify-between">
                        <span>16종 게임 라운드 클리어</span>
                        <span className="font-mono-tabular font-semibold text-amber-600 dark:text-amber-400">
                          +18 코인 · +15 EXP · 간식 1
                        </span>
                      </div>
                      <div className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/50 flex justify-between">
                        <span>3분 루틴 / 일일 퀘스트</span>
                        <span className="font-mono-tabular font-semibold text-amber-600 dark:text-amber-400">
                          최대 +100 코인 · 영양식
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: PET EVOLUTION POKEDEX */}
              {activeTab === 'pokedex' && (
                <PetEvolutionPokedex
                  entries={pokedexEntries}
                  petName={petState.name}
                  currentExp={petState.exp}
                  equippedRoom={petState.equippedRoom}
                  initialSelectedStage={pokedexFocusStage}
                  onEvolveNow={handleEvolve}
                  onNavigateToStudy={
                    onNavigateToStudy
                      ? () => {
                          onClose();
                          onNavigateToStudy();
                        }
                      : undefined
                  }
                />
              )}

              {/* TAB 3: ROOM BACKDROPS & COSTUMES */}
              {activeTab === 'decorate' && (
                <div className="space-y-5">
                  {/* Rooms Section */}
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                        <Home className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                        <span>배경 방 꾸미기 ({petState.unlockedRooms.length}/{PET_ROOMS.length})</span>
                      </h3>
                      <span className="text-xs font-mono-tabular text-amber-600 dark:text-amber-400 font-semibold">
                        보유 {petState.coins.toLocaleString()} 코인
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {PET_ROOMS.map((room) => {
                        const isUnlocked = petState.unlockedRooms.includes(room.id);
                        const isEquipped = petState.equippedRoom === room.id;
                        const canAfford = petState.coins >= room.price;
                        return (
                          <div
                            key={room.id}
                            className={`rounded-2xl border overflow-hidden flex flex-col justify-between transition-colors ${
                              isEquipped
                                ? 'border-indigo-500 bg-indigo-50/30 dark:bg-indigo-950/20'
                                : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900'
                            }`}
                          >
                            <div className="relative h-28 bg-slate-900 overflow-hidden">
                              <img
                                src={PET_ROOM_IMAGES[room.id]}
                                alt={room.name}
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover"
                              />
                              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent to-transparent" />
                              <div className="absolute bottom-2 left-3 right-3 flex items-center justify-between text-white">
                                <span className="text-xs font-bold">{room.name}</span>
                                <span className="text-[11px] font-mono-tabular font-semibold">
                                  {isEquipped ? '적용 중' : isUnlocked ? '보유함' : `${room.price} 코인`}
                                </span>
                              </div>
                            </div>
                            <div className="p-3 flex items-center justify-between gap-2">
                              <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-snug">
                                {room.description}
                              </p>
                              <button
                                type="button"
                                onClick={() => handleRoomAction(room.id)}
                                disabled={!isUnlocked && !canAfford}
                                className={`min-h-[40px] px-3 rounded-xl text-xs font-semibold shrink-0 transition-colors ${
                                  isEquipped
                                    ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700 cursor-default'
                                    : isUnlocked
                                    ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-950 hover:opacity-90 cursor-pointer'
                                    : canAfford
                                    ? 'bg-indigo-600 hover:bg-indigo-500 text-white cursor-pointer'
                                    : 'bg-slate-100 dark:bg-slate-800 text-slate-400 cursor-not-allowed'
                                }`}
                              >
                                {isEquipped ? '장착됨' : isUnlocked ? '적용' : '구매'}
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Costumes Section */}
                  <div className="space-y-2.5">
                    <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                      <Shirt className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                      <span>펫 코스튬 장식 ({petState.unlockedCostumes.length}/{PET_COSTUMES.length})</span>
                    </h3>

                    <div className="divide-y divide-slate-100 dark:divide-slate-800 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
                      {PET_COSTUMES.map((item) => {
                        const isUnlocked = petState.unlockedCostumes.includes(item.id);
                        const isEquipped = petState.equippedCostume === item.id;
                        const canAfford = petState.coins >= item.price;
                        return (
                          <div
                            key={item.id}
                            className="p-3.5 flex items-center justify-between gap-3 bg-white dark:bg-slate-900"
                          >
                            <div className="min-w-0">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                                  {item.name}
                                </span>
                                <span className="text-slate-300 dark:text-slate-700">·</span>
                                <span className="text-[11px] font-mono-tabular text-indigo-600 dark:text-indigo-400">
                                  {item.perkLabel}
                                </span>
                                {!isUnlocked && (
                                  <>
                                    <span className="text-slate-300 dark:text-slate-700">·</span>
                                    <span className="text-[11px] font-mono-tabular font-semibold text-amber-600 dark:text-amber-400">
                                      {item.price} 코인
                                    </span>
                                  </>
                                )}
                              </div>
                              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                                {item.description}
                              </p>
                            </div>

                            <button
                              type="button"
                              onClick={() => handleCostumeAction(item.id)}
                              disabled={!isUnlocked && !canAfford}
                              className={`min-h-[44px] px-3.5 rounded-xl text-xs font-semibold shrink-0 transition-colors ${
                                isEquipped
                                  ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700 cursor-pointer'
                                  : isUnlocked
                                  ? 'border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer'
                                  : canAfford
                                  ? 'bg-indigo-600 hover:bg-indigo-500 text-white cursor-pointer'
                                  : 'bg-slate-100 dark:bg-slate-800 text-slate-400 cursor-not-allowed'
                              }`}
                            >
                              {isEquipped ? '착용 해제' : isUnlocked ? '착용하기' : `${item.price} 코인 구매`}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 3: STREAK SHIELD & PASSIVE BUFFS */}
              {activeTab === 'shield' && (
                <div className="space-y-4">
                  {/* Streak Shield Recharge Card */}
                  <div className="rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="space-y-1">
                        <h3 className="font-display text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                          <Shield className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                          <span>연속 학습 스트릭 보호막</span>
                        </h3>
                        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                          바쁜 날 하루 이상 학습을 쉬더라도 보유한 보호막 1개를 자동 소모해 현재{' '}
                          <span className="font-mono-tabular font-bold text-amber-600 dark:text-amber-400">
                            {userProfile?.streakDays || 1}일 연속 학습 기록
                          </span>
                          이 끊어지지 않도록 지켜줍니다.
                        </p>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        {[1, 2, 3].map((slot) => {
                          const unlockedSlot = slot <= evoStatus.currentStage.maxShields;
                          const filled = slot <= petState.streakShields;
                          return (
                            <div
                              key={slot}
                              title={
                                !unlockedSlot
                                  ? '진화 시 해금되는 보호막 슬롯'
                                  : filled
                                  ? '충전된 스트릭 보호막'
                                  : '비어 있는 슬롯'
                              }
                              className={`w-11 h-11 rounded-xl border flex items-center justify-center ${
                                !unlockedSlot
                                  ? 'border-dashed border-slate-300 dark:border-slate-700 text-slate-300 dark:text-slate-600'
                                  : filled
                                  ? 'border-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400'
                                  : 'border-slate-200 dark:border-slate-700 text-slate-300 dark:text-slate-600'
                              }`}
                            >
                              {unlockedSlot ? <Shield className="w-5 h-5" /> : <Lock className="w-4 h-4" />}
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="text-xs text-slate-500 dark:text-slate-400 space-y-0.5">
                        <div>
                          현재 보유량:{' '}
                          <span className="font-mono-tabular font-semibold text-slate-900 dark:text-white">
                            {petState.streakShields} / {evoStatus.currentStage.maxShields}칸
                          </span>
                          {petState.lastShieldProtectedDate && (
                            <span> · 최근 발동 {petState.lastShieldProtectedDate}</span>
                          )}
                        </div>
                        <div>Stage 2에서 2칸, Stage 4에서 최대 3칸까지 확장됩니다.</div>
                      </div>

                      <button
                        type="button"
                        onClick={handleBuyShield}
                        disabled={
                          petState.streakShields >= evoStatus.currentStage.maxShields ||
                          petState.coins < STREAK_SHIELD_PRICE
                        }
                        className={`min-h-[44px] px-4 rounded-xl text-xs font-semibold shrink-0 transition-colors ${
                          petState.streakShields >= evoStatus.currentStage.maxShields
                            ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700 cursor-default'
                            : petState.coins >= STREAK_SHIELD_PRICE
                            ? 'bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-400 cursor-not-allowed'
                        }`}
                      >
                        {petState.streakShields >= evoStatus.currentStage.maxShields
                          ? '최대치 충전 완료'
                          : `보호막 1개 충전 (${STREAK_SHIELD_PRICE} 코인)`}
                      </button>
                    </div>
                  </div>

                  {/* Active Evolution Passive Buffs */}
                  <div className="rounded-2xl border border-slate-200 dark:border-slate-800 p-4 space-y-3">
                    <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                      단계별 패시브 학습 버프
                    </h3>
                    <div className="divide-y divide-slate-100 dark:divide-slate-800">
                      {PET_EVOLUTION_STAGES.map((s) => {
                        const active = petState.stage >= s.stage;
                        return (
                          <div
                            key={s.stage}
                            className={`py-2.5 flex items-center justify-between gap-2 text-xs ${
                              active ? 'text-slate-900 dark:text-white' : 'text-slate-400 dark:text-slate-500'
                            }`}
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <span
                                className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${
                                  active
                                    ? 'bg-emerald-500 text-white'
                                    : 'bg-slate-200 dark:bg-slate-800 text-slate-400'
                                }`}
                              >
                                {active ? <Check className="w-3 h-3" /> : <Lock className="w-3 h-3" />}
                              </span>
                              <span className="font-semibold truncate">
                                Stage {s.stage} · {s.title}
                              </span>
                            </div>
                            <span className="font-mono-tabular shrink-0">
                              코인 +{s.coinBonusPct}% · EXP +{s.expBonusPct}% · 보호막 {s.maxShields}칸
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
          </div>
        </div>
      </div>
    </div>
  );
};

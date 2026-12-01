import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Sparkles,
  Send,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  RotateCcw,
  CheckCircle2,
  Circle,
  HelpCircle,
  Award,
  ChevronDown,
  ChevronUp,
  Plus,
  ArrowLeft,
  Loader2,
  BookOpen,
  BookmarkPlus,
  Check,
  TrendingUp,
  Flame,
  MessageSquare,
  Globe,
  Sliders,
  X,
  Key,
  ShieldAlert,
  ShieldCheck,
  ExternalLink,
  Gauge,
  Minus,
} from 'lucide-react';
import { ROLEPLAY_SCENARIOS, RoleplayScenario, RoleplayMission } from '../data/roleplayScenariosData';
import { RoleplayMessage, RoleplayReport, VocabItem, SentenceItem } from '../types';
import { speechService } from '../services/speechService';
import { playSfx } from '../services/sfxEngine';
import {
  AI_ENGINE_LABELS,
  AiEngineMode,
  getAiEngineMode,
  getUserGeminiKey,
  setAiEngineMode,
} from '../services/apiClient';
import {
  generateRoleplayReportWithFreeAi,
  sendRoleplayTurnWithFreeAi,
} from '../services/freeAiService';

interface AIRoleplayViewProps {
  onAddBookmarkVocab?: (items: VocabItem[]) => void;
  onAddBookmarkSentence?: (items: SentenceItem[]) => void;
  onIncrementGoal?: () => void;
  onOpenApiKeyModal?: () => void;
}

interface WordPointerToken {
  text: string;
  start: number;
  end: number;
  wordIdx: number | null;
}

function tokenizeTextForPointer(text: string): WordPointerToken[] {
  const tokens: WordPointerToken[] = [];
  const regex = /(\S+|\s+)/g;
  let match: RegExpExecArray | null;
  let wordCounter = 0;
  while ((match = regex.exec(text)) !== null) {
    const chunk = match[0];
    const isWord = /\S/.test(chunk);
    tokens.push({
      text: chunk,
      start: match.index,
      end: match.index + chunk.length,
      wordIdx: isWord ? wordCounter++ : null,
    });
  }
  return tokens;
}

function findWordIndexAtChar(tokens: WordPointerToken[], charIndex: number): number | null {
  let lastWordIdx: number | null = null;
  for (const tok of tokens) {
    if (tok.wordIdx === null) continue;
    lastWordIdx = tok.wordIdx;
    if (charIndex < tok.end) {
      return tok.wordIdx;
    }
  }
  return lastWordIdx;
}

const ROLEPLAY_BATON_PACE_KEY = 'wordloop_roleplay_baton_pace';

const ReadingBatonIndicator: React.FC<{ combinedPace?: number }> = ({ combinedPace = 1.0 }) => {
  const bounceSec = Math.max(0.26, Math.min(0.95, 0.65 / Math.max(0.45, combinedPace)));
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute -top-5 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center select-none motion-safe:animate-bounce"
      style={{ animationDuration: `${bounceSec.toFixed(2)}s` }}
    >
    <svg
      width="16"
      height="18"
      viewBox="0 0 16 18"
      fill="none"
      className="drop-shadow-[0_1px_2px_rgba(0,0,0,0.35)]"
    >
      {/* Angled Baton Handle */}
      <path
        d="M12.5 1.5L8.2 10.2"
        stroke="#F59E0B"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        d="M12.5 1.5L11.4 3.7"
        stroke="#0F172A"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      {/* Glowing Tip & Downward Pointer */}
      <circle cx="8" cy="11" r="2.2" fill="#10B981" stroke="#FFFFFF" strokeWidth="1" />
      <path d="M8 17L5.3 13H10.7L8 17Z" fill="#10B981" />
    </svg>
  </span>
  );
};

export const AIRoleplayView: React.FC<AIRoleplayViewProps> = ({
  onAddBookmarkVocab,
  onAddBookmarkSentence,
  onIncrementGoal,
  onOpenApiKeyModal,
}) => {
  // AI Engine & Optional Gemini Key State (Free AI works immediately with zero API key!)
  const [hasUserApiKey, setHasUserApiKey] = useState<boolean>(() => Boolean(getUserGeminiKey().trim()));
  const [engineMode, setEngineMode] = useState<AiEngineMode>(() => getAiEngineMode());
  const [showApiKeyRequiredModal, setShowApiKeyRequiredModal] = useState<boolean>(false);
  const [pendingScenario, setPendingScenario] = useState<RoleplayScenario | null>(null);
  const [activeAiProvider, setActiveAiProvider] = useState<string>('');

  const needsByokKey = engineMode === 'gemini_byok' && !hasUserApiKey;

  // Scenario List & Active Scenario State
  const [selectedGrade, setSelectedGrade] = useState<string>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeScenario, setActiveScenario] = useState<RoleplayScenario | null>(null);

  // Custom Scenario Creator Modal State
  const [showCustomModal, setShowCustomModal] = useState<boolean>(false);
  const [customTitle, setCustomTitle] = useState<string>('');
  const [customPartnerName, setCustomPartnerName] = useState<string>('');
  const [customPartnerRole, setCustomPartnerRole] = useState<string>('');
  const [customContext, setCustomContext] = useState<string>('');
  const [customMission1, setCustomMission1] = useState<string>('');
  const [customMission2, setCustomMission2] = useState<string>('');
  const [customMission3, setCustomMission3] = useState<string>('');

  // Active Chat State
  const [messages, setMessages] = useState<RoleplayMessage[]>([]);
  const [inputText, setInputText] = useState<string>('');
  const [isAiThinking, setIsAiThinking] = useState<boolean>(false);
  const [completedMissions, setCompletedMissions] = useState<string[]>([]);
  const [showMissionDrawer, setShowMissionDrawer] = useState<boolean>(true);
  const [autoPlayAudio, setAutoPlayAudio] = useState<boolean>(true);
  const [showTranslations, setShowTranslations] = useState<Record<string, boolean>>({});
  const [expandedFeedbackId, setExpandedFeedbackId] = useState<string | null>(null);

  // Voice Speech Recognition State
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [liveTranscript, setLiveTranscript] = useState<string>('');
  const liveTranscriptRef = useRef<string>('');
  const recognitionRef = useRef<any>(null);
  const handleSendMessageRef = useRef<(textToSend?: string) => Promise<void>>(() => Promise.resolve());

  // Recommended Hints State
  const [currentHints, setCurrentHints] = useState<Array<{ en: string; ko: string }>>([]);

  // Word-by-word AI Speech Baton Tracking & Speed Synchronization State
  const [speakingMsgId, setSpeakingMsgId] = useState<string | null>(null);
  const [speakingWordIndex, setSpeakingWordIndex] = useState<number | null>(null);
  const [speechSpeed, setSpeechSpeed] = useState<number>(() => speechService.getSettings().speed || 0.9);
  const [batonPace, setBatonPace] = useState<number>(() => {
    try {
      const raw = localStorage.getItem(ROLEPLAY_BATON_PACE_KEY);
      const parsed = raw ? parseFloat(raw) : 1.0;
      return Number.isFinite(parsed) && parsed >= 0.7 && parsed <= 1.3 ? parsed : 1.0;
    } catch {
      return 1.0;
    }
  });
  const [showSpeedControlPopover, setShowSpeedControlPopover] = useState<boolean>(false);
  const speakingMsgIdRef = useRef<string | null>(null);
  const activeUtteranceRef = useRef<{
    msgId: string;
    text: string;
    rate: number;
    batonPace: number;
    wordIndex: number;
  } | null>(null);
  const speechSpeedRef = useRef<number>(speechSpeed);
  const batonPaceRef = useRef<number>(batonPace);
  speechSpeedRef.current = speechSpeed;
  batonPaceRef.current = batonPace;
  const speedPopoverRef = useRef<HTMLDivElement | null>(null);
  const chatScrollRef = useRef<HTMLDivElement>(null);
  const activeWordSpanRef = useRef<HTMLSpanElement | null>(null);
  const autoPlayTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Report Modal State
  const [report, setReport] = useState<RoleplayReport | null>(null);
  const [isGeneratingReport, setIsGeneratingReport] = useState<boolean>(false);
  const [savedPhrases, setSavedPhrases] = useState<Set<number>>(new Set());
  const [roleplayNotice, setRoleplayNotice] = useState<string | null>(null);
  const noticeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showRoleplayNotice = (msg: string) => {
    setRoleplayNotice(msg);
    if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
    noticeTimerRef.current = setTimeout(() => setRoleplayNotice(null), 3500);
  };

  const chatEndRef = useRef<HTMLDivElement>(null);

  // Auto scroll chat to bottom when messages change (when not actively tracking a word)
  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isAiThinking, liveTranscript]);

  // Close Roleplay Speed Popover when clicking outside
  useEffect(() => {
    if (!showSpeedControlPopover) return;
    const handleOutside = (e: MouseEvent) => {
      if (speedPopoverRef.current && !speedPopoverRef.current.contains(e.target as Node)) {
        setShowSpeedControlPopover(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [showSpeedControlPopover]);

  // Smoothly keep the spoken word & its baton inside the chat scroll container when text overflows
  useEffect(() => {
    if (!speakingMsgId || speakingWordIndex === null) return;
    const container = chatScrollRef.current;
    const wordEl = activeWordSpanRef.current;
    if (!container || !wordEl) return;

    const cRect = container.getBoundingClientRect();
    const wRect = wordEl.getBoundingClientRect();
    const topMargin = 44; // keep floating baton above word visible
    const bottomMargin = 28;

    if (wRect.top < cRect.top + topMargin) {
      container.scrollBy({ top: wRect.top - (cRect.top + topMargin), behavior: 'smooth' });
    } else if (wRect.bottom > cRect.bottom - bottomMargin) {
      container.scrollBy({ top: wRect.bottom - (cRect.bottom - bottomMargin), behavior: 'smooth' });
    }
  }, [speakingMsgId, speakingWordIndex]);

  const stopTrackingSpeech = useCallback(() => {
    if (autoPlayTimerRef.current) {
      clearTimeout(autoPlayTimerRef.current);
      autoPlayTimerRef.current = null;
    }
    speakingMsgIdRef.current = null;
    activeUtteranceRef.current = null;
    setSpeakingMsgId(null);
    setSpeakingWordIndex(null);
    speechService.stop();
  }, []);

  const speakMessageWithTracking = useCallback((
    msgId: string,
    text: string,
    options?: {
      startWordIdx?: number;
      forceRestart?: boolean;
      overrideSpeed?: number;
      overrideBatonPace?: number;
    }
  ) => {
    if (!options?.forceRestart && speakingMsgIdRef.current === msgId) {
      stopTrackingSpeech();
      return;
    }

    const tokens = tokenizeTextForPointer(text);
    const startWordIdx = Math.max(0, options?.startWordIdx ?? 0);
    const startTok = tokens.find((t) => t.wordIdx === startWordIdx);
    const startChar = startTok ? startTok.start : 0;
    const effectiveRate = options?.overrideSpeed ?? speechSpeedRef.current;
    const effectiveBatonPace = options?.overrideBatonPace ?? batonPaceRef.current;

    speakingMsgIdRef.current = msgId;
    activeUtteranceRef.current = {
      msgId,
      text,
      rate: effectiveRate,
      batonPace: effectiveBatonPace,
      wordIndex: startWordIdx,
    };
    setSpeakingMsgId(msgId);
    setSpeakingWordIndex(startWordIdx);

    speechService.speakWithCallbacks(text, {
      lang: 'en-US',
      rate: effectiveRate,
      batonSpeedMultiplier: effectiveBatonPace,
      startFromChar: startChar,
      onStart: () => {
        if (speakingMsgIdRef.current === msgId) {
          setSpeakingWordIndex((prev) => (prev !== null ? prev : startWordIdx));
        }
      },
      onWordBoundary: (charIndex) => {
        if (speakingMsgIdRef.current !== msgId) return;
        const wordIdx = findWordIndexAtChar(tokens, charIndex);
        if (wordIdx !== null) {
          if (activeUtteranceRef.current && activeUtteranceRef.current.msgId === msgId) {
            activeUtteranceRef.current.wordIndex = wordIdx;
          }
          setSpeakingWordIndex(wordIdx);
        }
      },
      onEnd: () => {
        if (speakingMsgIdRef.current === msgId) {
          speakingMsgIdRef.current = null;
          activeUtteranceRef.current = null;
          setSpeakingMsgId(null);
          setSpeakingWordIndex(null);
        }
      },
      onError: () => {
        if (speakingMsgIdRef.current === msgId) {
          speakingMsgIdRef.current = null;
          activeUtteranceRef.current = null;
          setSpeakingMsgId(null);
          setSpeakingWordIndex(null);
        }
      },
    });
  }, [stopTrackingSpeech]);

  // Sync with global speechService speaking speed and live-adjust active baton/voice mid-utterance
  useEffect(() => {
    const unsubscribe = speechService.subscribe((state) => {
      const nextSpeed = state.settings.speed || 0.9;
      setSpeechSpeed(nextSpeed);
      const active = activeUtteranceRef.current;
      if (
        active &&
        speakingMsgIdRef.current === active.msgId &&
        Math.abs(nextSpeed - active.rate) >= 0.02
      ) {
        speakMessageWithTracking(active.msgId, active.text, {
          startWordIdx: active.wordIndex,
          forceRestart: true,
          overrideSpeed: nextSpeed,
          overrideBatonPace: batonPaceRef.current,
        });
      }
    });
    return () => unsubscribe();
  }, [speakMessageWithTracking]);

  const updateBatonPace = useCallback((nextPace: number) => {
    const clamped = Math.max(0.7, Math.min(1.3, Math.round(nextPace * 100) / 100));
    setBatonPace(clamped);
    try {
      localStorage.setItem(ROLEPLAY_BATON_PACE_KEY, String(clamped));
    } catch {}
    const active = activeUtteranceRef.current;
    if (
      active &&
      speakingMsgIdRef.current === active.msgId &&
      Math.abs(clamped - active.batonPace) >= 0.02
    ) {
      speakMessageWithTracking(active.msgId, active.text, {
        startWordIdx: active.wordIndex,
        forceRestart: true,
        overrideSpeed: speechSpeedRef.current,
        overrideBatonPace: clamped,
      });
    }
  }, [speakMessageWithTracking]);

  // Listen for AI Engine & Optional Gemini API Key changes in real time
  useEffect(() => {
    const syncApiKey = () => {
      const hasKey = Boolean(getUserGeminiKey().trim());
      const mode = getAiEngineMode();
      setHasUserApiKey(hasKey);
      setEngineMode(mode);
      if (hasKey || mode !== 'gemini_byok') {
        setShowApiKeyRequiredModal(false);
      }
    };
    window.addEventListener('wordloop_api_key_changed', syncApiKey);
    window.addEventListener('storage', syncApiKey);
    return () => {
      window.removeEventListener('wordloop_api_key_changed', syncApiKey);
      window.removeEventListener('storage', syncApiKey);
    };
  }, []);

  // Clean up recognition and timers on unmount
  useEffect(() => {
    return () => {
      if (noticeTimerRef.current) {
        clearTimeout(noticeTimerRef.current);
      }
      if (autoPlayTimerRef.current) {
        clearTimeout(autoPlayTimerRef.current);
      }
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {}
      }
      speakingMsgIdRef.current = null;
      speechService.stop();
    };
  }, []);

  // Launch Scenario Conversation (After API Key Verification)
  const launchScenarioConversation = useCallback((scenario: RoleplayScenario) => {
    stopTrackingSpeech();
    setActiveScenario(scenario);
    setCompletedMissions([]);
    setReport(null);
    setSavedPhrases(new Set());
    setShowTranslations({});

    const initialMsg: RoleplayMessage = {
      id: `msg-ai-${Date.now()}`,
      sender: 'ai',
      text: scenario.initialAiMessage.en,
      translationKo: scenario.initialAiMessage.ko,
      timestamp: Date.now(),
    };

    setMessages([initialMsg]);
    setCurrentHints((scenario.recommendedPhrases || []).slice(0, 2));

    if (autoPlayAudio) {
      autoPlayTimerRef.current = setTimeout(() => {
        speakMessageWithTracking(initialMsg.id, scenario.initialAiMessage.en);
      }, 300);
    }
  }, [autoPlayAudio, speakMessageWithTracking, stopTrackingSpeech]);

  // Auto-start pending scenario once user switches engine or registers API Key
  useEffect(() => {
    if (!needsByokKey && pendingScenario) {
      const target = pendingScenario;
      setPendingScenario(null);
      setShowApiKeyRequiredModal(false);
      launchScenarioConversation(target);
    }
  }, [needsByokKey, pendingScenario, launchScenarioConversation]);

  // Initialize Scenario Conversation (Free AI starts immediately; BYOK-only prompts if key missing)
  const handleStartScenario = (scenario: RoleplayScenario) => {
    const currentKey = getUserGeminiKey().trim();
    const currentMode = getAiEngineMode();
    if (currentMode === 'gemini_byok' && !currentKey) {
      setHasUserApiKey(false);
      setEngineMode(currentMode);
      setPendingScenario(scenario);
      setShowApiKeyRequiredModal(true);
      return;
    }
    launchScenarioConversation(scenario);
  };

  // Toggle Speech Recognition
  const toggleSpeechRecognition = () => {
    if (isRecording) {
      playSfx('mic_stop');
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {}
      }
      setIsRecording(false);
      return;
    }

    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      showRoleplayNotice('사용 중인 브라우저가 음성 인식을 지원하지 않습니다. Chrome 브라우저를 권장합니다.');
      return;
    }

    try {
      stopTrackingSpeech();
      const recognition = new SpeechRecognition();
      recognition.lang = 'en-US';
      recognition.continuous = false;
      recognition.interimResults = true;
      recognitionRef.current = recognition;

      recognition.onstart = () => {
        setIsRecording(true);
        playSfx('mic_start');
        setLiveTranscript('');
        liveTranscriptRef.current = '';
      };

      recognition.onresult = (event: any) => {
        let transcript = '';
        for (let i = 0; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript;
        }
        liveTranscriptRef.current = transcript;
        setLiveTranscript(transcript);
      };

      recognition.onerror = (err: any) => {
        console.warn('Speech recognition error:', err);
        setIsRecording(false);
      };

      recognition.onend = () => {
        setIsRecording((wasRecording) => {
          if (wasRecording) {
            playSfx('mic_stop');
          }
          return false;
        });
        const textToSubmit = liveTranscriptRef.current.trim();
        if (textToSubmit) {
          handleSendMessageRef.current(textToSubmit);
          liveTranscriptRef.current = '';
          setLiveTranscript('');
        }
      };

      recognition.start();
    } catch (e) {
      console.error('Failed to start speech recognition:', e);
      setIsRecording(false);
    }
  };

  // Send User Message
  const handleSendMessage = async (textToSend?: string) => {
    const text = (textToSend || inputText).trim();
    if (!text || !activeScenario || isAiThinking) return;

    stopTrackingSpeech();
    setInputText('');
    setLiveTranscript('');
    liveTranscriptRef.current = '';

    const userMsgId = `msg-user-${Date.now()}`;
    const userMsg: RoleplayMessage = {
      id: userMsgId,
      sender: 'user',
      text,
      translationKo: '사용자 발화',
      timestamp: Date.now(),
    };

    const updatedMessages = [...messages, userMsg];
    setMessages(updatedMessages);
    setIsAiThinking(true);

    if (onIncrementGoal) {
      onIncrementGoal();
    }

    try {
      const data = await sendRoleplayTurnWithFreeAi({
        scenario: activeScenario,
        messages: updatedMessages,
        userMessage: text,
        completedMissions,
      });

      if (data.aiProvider) {
        setActiveAiProvider(data.aiProvider);
      }

      // Update user message with AI feedback
      if (data.feedback) {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === userMsgId
              ? {
                  ...m,
                  feedback: data.feedback,
                }
              : m
          )
        );
        setExpandedFeedbackId(userMsgId);
      }

      // Add completed mission IDs
      if (Array.isArray(data.newCompletedMissionIds) && data.newCompletedMissionIds.length > 0) {
        setCompletedMissions((prev) => {
          const next = new Set([...prev, ...data.newCompletedMissionIds]);
          return Array.from(next);
        });
      }

      // Add AI response
      if (data.aiResponse) {
        const aiMsg: RoleplayMessage = {
          id: `msg-ai-${Date.now()}`,
          sender: 'ai',
          text: data.aiResponse.en,
          translationKo: data.aiResponse.ko,
          timestamp: Date.now(),
        };
        setMessages((prev) => [...prev, aiMsg]);

        if (autoPlayAudio) {
          speakMessageWithTracking(aiMsg.id, data.aiResponse.en);
        }
      }

      if (Array.isArray(data.recommendedNextHints) && data.recommendedNextHints.length > 0) {
        setCurrentHints(data.recommendedNextHints);
      }
    } catch (err: any) {
      console.error('Roleplay chat error:', err);
      showRoleplayNotice(err?.message || 'AI 응답을 생성하지 못했습니다. 다시 시도해 주세요.');
    } finally {
      setIsAiThinking(false);
    }
  };
  handleSendMessageRef.current = handleSendMessage;

  // Generate End-of-Dialogue Report
  const handleFinishAndGenerateReport = async () => {
    if (!activeScenario || messages.length < 2) {
      showRoleplayNotice('최소 1회 이상 대화를 주고받은 후 리포트를 생성할 수 있습니다.');
      return;
    }

    stopTrackingSpeech();
    setIsGeneratingReport(true);

    try {
      const data = await generateRoleplayReportWithFreeAi({
        scenario: activeScenario,
        messages,
        completedMissions,
      });
      if (data.report) {
        setReport(data.report);
      }
    } catch (err: any) {
      console.error('Report error:', err);
      showRoleplayNotice(err?.message || '리포트 생성에 실패했습니다. 다시 시도해 주세요.');
    } finally {
      setIsGeneratingReport(false);
    }
  };

  // Bookmark Key Phrases to user vocab / sentences
  const handleBookmarkPhrase = (phrase: { en: string; ko: string; tip?: string }, idx: number) => {
    if (onAddBookmarkSentence) {
      const sentenceItem: SentenceItem = {
        id: `roleplay-sent-${Date.now()}-${idx}`,
        text: phrase.en,
        meaning: phrase.ko,
        context: activeScenario?.title || 'AI 롤플레잉 핵심 표현',
        categoryId: 'daily',
        isCustom: true,
        isLearned: false,
        masteryLevel: 1,
        isBookmarked: true,
      };
      onAddBookmarkSentence([sentenceItem]);
      setSavedPhrases((prev) => new Set(prev).add(idx));
    }
  };

  const handleBookmarkAllPhrases = () => {
    if (!report?.highlightPhrases || !onAddBookmarkSentence) return;
    const items: SentenceItem[] = report.highlightPhrases.map((p, idx) => ({
      id: `roleplay-sent-${Date.now()}-${idx}`,
      text: p.en,
      meaning: p.ko,
      context: activeScenario?.title || 'AI 롤플레잉 핵심 표현',
      categoryId: 'daily',
      isCustom: true,
      isLearned: false,
      masteryLevel: 1,
      isBookmarked: true,
    }));
    onAddBookmarkSentence(items);
    setSavedPhrases(new Set(report.highlightPhrases.map((_, i) => i)));
  };

  // Create Custom Scenario Handler
  const handleCreateCustomScenario = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customTitle.trim()) return;

    const newScenario: RoleplayScenario = {
      id: `custom-scenario-${Date.now()}`,
      title: customTitle.trim(),
      category: 'custom',
      categoryLabel: '나만의 맞춤',
      categoryIcon: '✨',
      gradeLevel: 'general',
      gradeLabel: '자율 맞춤',
      targetVocabBadge: '사용자 지정 커스텀 상황',
      level: '중급',
      levelEn: 'Intermediate',
      partnerName: customPartnerName.trim() || 'AI Partner',
      partnerAvatar: '🤖',
      partnerRole: customPartnerRole.trim() || '대화 상대방',
      userRole: '학습자',
      description: customContext.trim() || '사용자가 직접 설정한 커스텀 상황 롤플레잉입니다.',
      situationContext: customContext.trim() || 'Custom conversation scenario set by user.',
      missions: [
        {
          id: 'mission-1',
          text: customMission1.trim() || '상황에 맞는 인사 및 대화 시작하기',
          description: '자연스러운 인사와 함께 목적을 말하세요.',
          hint: 'Hello! I would like to talk about this topic.',
        },
        {
          id: 'mission-2',
          text: customMission2.trim() || '세부 사항 질문 또는 요청하기',
          description: '궁금한 점이나 원하는 조건을 구체적으로 물어보세요.',
          hint: 'Could you please explain more details about this?',
        },
        {
          id: 'mission-3',
          text: customMission3.trim() || '대화 마무리 및 감사 인사하기',
          description: '합의된 내용을 정리하고 감사를 전하세요.',
          hint: 'Thank you for your time and assistance today!',
        },
      ],
      recommendedPhrases: [
        { en: 'Could you give me some more information?', ko: '정보를 조금 더 알려주실 수 있나요?' },
        { en: 'I appreciate your helpful advice.', ko: '도움이 되는 조언 감사합니다.' },
      ],
      initialAiMessage: {
        en: `Hello! I am ${customPartnerName || 'your partner'}. How can I assist you with ${customTitle}?`,
        ko: `안녕하세요! 저는 ${customPartnerName || '파트너'}입니다. ${customTitle}에 대해 어떻게 도와드릴까요?`,
      },
      tips: ['자신감 있게 말하고, 언제든 마이크를 눌러 음성으로 대화해 보세요.'],
    };

    setShowCustomModal(false);
    handleStartScenario(newScenario);
  };

  // Filtered Scenarios
  const filteredScenarios = ROLEPLAY_SCENARIOS.filter((sc) => {
    const matchGrade = selectedGrade === 'all' || sc.gradeLevel === selectedGrade;
    const matchCat = selectedCategory === 'all' || sc.category === selectedCategory;
    const matchSearch =
      !searchQuery.trim() ||
      sc.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      sc.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      sc.partnerRole.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (sc.targetVocabBadge && sc.targetVocabBadge.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (sc.gradeLabel && sc.gradeLabel.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchGrade && matchCat && matchSearch;
  });

  // -------------------------------------------------------------
  // RENDER: SCENARIO SELECTION HUB (If no active scenario)
  // -------------------------------------------------------------
  if (!activeScenario) {
    return (
      <div className="space-y-5 max-w-6xl mx-auto pb-12">
        {/* Banner Header */}
        <div className="rounded-3xl p-5 sm:p-8 bg-gradient-to-r from-teal-900 via-emerald-950 to-slate-900 text-white border border-emerald-500/30 shadow-2xl relative overflow-hidden">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-xs font-bold">
                  <Sparkles className="w-3.5 h-3.5 animate-pulse" />
                  <span>무료 AI 대화형 롤플레잉 (API 키 불필요)</span>
                </div>

                {/* Live AI Engine Status Badge */}
                <button
                  type="button"
                  onClick={() => {
                    if (onOpenApiKeyModal) {
                      onOpenApiKeyModal();
                    } else {
                      setShowApiKeyRequiredModal(true);
                    }
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-extrabold transition-all active:scale-95 cursor-pointer ${
                    needsByokKey
                      ? 'bg-amber-500/25 text-amber-200 border-amber-400/60 hover:bg-amber-500/35'
                      : 'bg-emerald-500 text-slate-950 border-emerald-400 shadow-sm'
                  }`}
                  title="무료 AI 엔진 및 API 키 설정"
                >
                  <Globe className="w-3.5 h-3.5" />
                  <span>
                    {needsByokKey
                      ? '개인 Gemini 키 입력 필요 (BYOK 모드)'
                      : hasUserApiKey && engineMode === 'gemini_byok'
                      ? '개인 Gemini API 키 활성화'
                      : `무료 AI 활성화 · ${AI_ENGINE_LABELS[engineMode].badge}`}
                  </span>
                </button>
              </div>

              <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
                실전 상황별 원어민 AI 롤플레잉
              </h2>
              <p className="text-xs sm:text-sm text-emerald-100/80 max-w-2xl leading-relaxed">
                API 키나 로그인 없이도 전 세계 무료 AI(OVHcloud 70B · Kilo 550B · Pollinations · Workers AI · LLM7 · DeepSeek · 온디바이스 Gemini Nano)로 스타벅스 주문, 공항 입국 심사, 영어 면접 등 실전 영어 대화를 바로 연습해 보세요!
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0 self-start md:self-auto">
              <button
                type="button"
                onClick={() => {
                  if (getAiEngineMode() === 'gemini_byok' && !getUserGeminiKey().trim()) {
                    setShowApiKeyRequiredModal(true);
                    return;
                  }
                  setShowCustomModal(true);
                }}
                className="px-4 sm:px-5 py-2.5 sm:py-3 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-black text-xs sm:text-sm flex items-center gap-2 shadow-lg shadow-emerald-500/25 transition-all active:scale-95"
              >
                <Plus className="w-4 h-4" />
                <span>나만의 커스텀 상황 만들기</span>
              </button>
            </div>
          </div>
        </div>

        {/* AI Engine Status Banner */}
        {needsByokKey ? (
          <div className="p-4 sm:p-5 rounded-3xl bg-amber-50 dark:bg-amber-950/40 border-2 border-amber-400/70 dark:border-amber-500/50 shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 animate-in fade-in">
            <div className="flex items-start gap-3">
              <div className="p-2.5 rounded-2xl bg-amber-500/20 text-amber-600 dark:text-amber-400 border border-amber-500/30 shrink-0 mt-0.5">
                <ShieldAlert className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h3 className="text-xs sm:text-sm font-black text-amber-950 dark:text-amber-200">
                  🔑 현재 &apos;개인 Gemini 키 전용(BYOK)&apos; 모드입니다
                </h3>
                <p className="text-[11px] sm:text-xs text-amber-800 dark:text-amber-300/90 leading-relaxed">
                  Gemini 키를 등록하거나, 설정에서 <strong>무료 AI 자동 체인</strong>으로 전환하면 API 키 없이 즉시 대화할 수 있습니다.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  if (onOpenApiKeyModal) {
                    onOpenApiKeyModal();
                  } else {
                    setShowApiKeyRequiredModal(true);
                  }
                }}
                className="w-full sm:w-auto px-4 py-2.5 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs flex items-center justify-center gap-1.5 shadow-md shadow-amber-500/20 transition-all active:scale-95"
              >
                <Key className="w-3.5 h-3.5" />
                <span>무료 AI 전환 / 키 설정</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="px-4 py-3 rounded-2xl bg-emerald-50/80 dark:bg-emerald-950/30 border border-emerald-500/30 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 text-emerald-800 dark:text-emerald-300 font-bold">
              <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
              <span>
                🌐 <strong>{AI_ENGINE_LABELS[engineMode].title}</strong> 활성화됨 — API 키 없이 아래 시나리오를 클릭해 바로 대화를 시작하세요!
              </span>
            </div>
            {onOpenApiKeyModal && (
              <button
                type="button"
                onClick={onOpenApiKeyModal}
                className="px-2.5 py-1 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 font-extrabold text-[11px] flex items-center gap-1 transition-all cursor-pointer"
              >
                <Sliders className="w-3 h-3" />
                <span>AI 엔진 변경</span>
              </button>
            )}
          </div>
        )}

        {/* Optional BYOK Prompt Modal (Shown only when user explicitly selected gemini_byok without key) */}
        {showApiKeyRequiredModal && needsByokKey && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm animate-in fade-in">
            <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl p-5 sm:p-6 border border-amber-500/40 shadow-2xl space-y-4">
              <div className="flex items-start justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3.5">
                <div className="flex items-center gap-2.5">
                  <div className="p-2.5 rounded-2xl bg-amber-500/15 text-amber-500 border border-amber-500/30 shrink-0">
                    <Key className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30">
                      사용자 API 키 확인 안내
                    </span>
                    <h3 className="font-black text-base text-slate-900 dark:text-white mt-1">
                      사용자 Gemini API 키가 필요합니다
                    </h3>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setShowApiKeyRequiredModal(false);
                    setPendingScenario(null);
                  }}
                  className="p-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-400 hover:text-slate-700 dark:hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-3 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-1">
                  <p className="font-extrabold text-emerald-600 dark:text-emerald-400 text-[11px]">
                    ✨ 선택하신 기능
                  </p>
                  <p className="font-black text-slate-900 dark:text-white text-xs sm:text-sm">
                    Gemini AI 대화형 롤플레잉 (AI Roleplay)
                  </p>
                  <p className="font-bold text-slate-700 dark:text-slate-300 text-xs">
                    실전 상황별 원어민 AI 롤플레잉
                  </p>
                  {pendingScenario && (
                    <p className="text-[11px] text-amber-600 dark:text-amber-400 font-bold pt-1">
                      선택 시나리오: {pendingScenario.title}
                    </p>
                  )}
                </div>

                <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-900 dark:text-amber-200 space-y-1.5">
                  <p className="font-extrabold flex items-center gap-1.5 text-amber-700 dark:text-amber-300">
                    <ShieldAlert className="w-4 h-4 shrink-0" />
                    <span>현재 &apos;개인 Gemini 키 전용(BYOK)&apos; 모드가 선택되어 있습니다</span>
                  </p>
                  <p className="text-[11px] sm:text-xs leading-relaxed">
                    개인 Gemini 키를 등록하거나, 아래 버튼으로 <strong>무료 AI 자동 체인</strong>으로 즉시 전환하면 API 키 없이 곧바로 롤플레잉을 시작할 수 있습니다.
                  </p>
                </div>

                <div className="p-3 rounded-2xl bg-indigo-50/60 dark:bg-indigo-950/30 border border-indigo-200/60 dark:border-indigo-800/50 flex items-center justify-between gap-2">
                  <div className="text-[11px] text-indigo-900 dark:text-indigo-200">
                    <p className="font-bold">개인 Gemini 키를 사용하시겠습니까?</p>
                    <p className="text-[10px] text-indigo-600 dark:text-indigo-300">
                      Google AI Studio에서 1분 만에 무료 발급 가능
                    </p>
                  </div>
                  <a
                    href="https://aistudio.google.com/app/apikey"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-2.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-[11px] flex items-center gap-1 shrink-0 transition-colors"
                  >
                    <span>키 발급</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>

              <div className="pt-2 flex flex-col gap-2 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => {
                    setAiEngineMode('auto_free');
                    setEngineMode('auto_free');
                    setShowApiKeyRequiredModal(false);
                  }}
                  className="w-full px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-black text-xs flex items-center justify-center gap-1.5 shadow-lg shadow-emerald-500/20 transition-all active:scale-95 cursor-pointer"
                >
                  <Globe className="w-3.5 h-3.5" />
                  <span>무료 AI 자동 체인으로 즉시 전환 (키 불필요)</span>
                </button>
                <div className="flex flex-col sm:flex-row items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setShowApiKeyRequiredModal(false);
                      setPendingScenario(null);
                    }}
                    className="w-full sm:w-auto px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 font-bold text-xs transition-colors"
                  >
                    시나리오 둘러보기
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowApiKeyRequiredModal(false);
                      if (onOpenApiKeyModal) {
                        onOpenApiKeyModal();
                      }
                    }}
                    className="w-full sm:w-auto px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs flex items-center justify-center gap-1.5 transition-all active:scale-95"
                  >
                    <Key className="w-3.5 h-3.5" />
                    <span>개인 API 키 등록</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Grade / Curriculum Level Tabs */}
        <div className="bg-white dark:bg-slate-900 p-2 sm:p-2.5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {[
            { id: 'all', label: '전체 시나리오', icon: '🌟', count: ROLEPLAY_SCENARIOS.length },
            {
              id: 'elementary',
              label: '초등 (3~6학년)',
              sub: '800 필수 어휘',
              icon: '🎒',
              count: ROLEPLAY_SCENARIOS.filter((s) => s.gradeLevel === 'elementary').length,
            },
            {
              id: 'middle',
              label: '중학 (1~3학년)',
              sub: '1,200 빈출 어휘',
              icon: '🏫',
              count: ROLEPLAY_SCENARIOS.filter((s) => s.gradeLevel === 'middle').length,
            },
            {
              id: 'high_sat',
              label: '고등 / 수능 / EBS',
              sub: '2,000 학술 어휘',
              icon: '🎓',
              count: ROLEPLAY_SCENARIOS.filter((s) => s.gradeLevel === 'high_sat').length,
            },
            {
              id: 'general',
              label: '실전 일상·비즈니스',
              sub: '글로벌 실전 회화',
              icon: '💼',
              count: ROLEPLAY_SCENARIOS.filter((s) => s.gradeLevel === 'general').length,
            },
          ].map((grade) => (
            <button
              key={grade.id}
              onClick={() => {
                setSelectedGrade(grade.id);
                setSelectedCategory('all');
              }}
              className={`px-3 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 whitespace-nowrap shrink-0 ${
                selectedGrade === grade.id
                  ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 shadow-md shadow-emerald-500/25 font-black scale-[1.02]'
                  : 'bg-slate-50 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
              }`}
            >
              <span className="text-base">{grade.icon}</span>
              <div className="text-left">
                <div className="flex items-center gap-1.5 leading-none">
                  <span>{grade.label}</span>
                  <span
                    className={`px-1.5 py-0.2 rounded-full text-[10px] font-black ${
                      selectedGrade === grade.id
                        ? 'bg-slate-950/20 text-slate-950'
                        : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {grade.count}
                  </span>
                </div>
                {grade.sub && (
                  <p
                    className={`text-[9px] mt-0.5 ${
                      selectedGrade === grade.id
                        ? 'text-slate-900 font-bold'
                        : 'text-slate-400 dark:text-slate-500'
                    }`}
                  >
                    {grade.sub}
                  </p>
                )}
              </div>
            </button>
          ))}
        </div>

        {/* Category Filter & Search Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white dark:bg-slate-900 p-3 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
          {/* Category Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto no-scrollbar py-1">
            {[
              { id: 'all', label: '전체 테마', icon: '🌟' },
              { id: 'elementary', label: '초등생활', icon: '🎒' },
              { id: 'middle', label: '중학일상', icon: '🏫' },
              { id: 'high_sat', label: '고등·학술', icon: '🎓' },
              { id: 'cafe', label: '카페·식당', icon: '☕' },
              { id: 'travel', label: '여행·공항', icon: '✈️' },
              { id: 'business', label: '비즈니스·면접', icon: '💼' },
              { id: 'daily', label: '사교·스몰토크', icon: '🎉' },
              { id: 'emergency', label: '병원·응급', icon: '🏥' },
            ].map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
                  selectedCategory === cat.id
                    ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                <span>{cat.icon}</span>
                <span>{cat.label}</span>
              </button>
            ))}
          </div>

          {/* Search Input */}
          <div className="relative w-full sm:w-64">
            <input
              type="text"
              placeholder="시나리오 / 어휘 검색..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full px-3.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-emerald-500"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Scenarios Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredScenarios.map((scenario) => (
            <div
              key={scenario.id}
              className="group p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 hover:border-emerald-500/50 dark:hover:border-emerald-500/50 shadow-sm hover:shadow-xl transition-all flex flex-col justify-between relative overflow-hidden"
            >
              <div className="space-y-3">
                {/* Card Top: Grade Badge & Category / Level Badges */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xl">{scenario.categoryIcon}</span>
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700">
                        {scenario.categoryLabel}
                      </span>
                    </div>

                    <span
                      className={`text-[10px] font-black px-2 py-0.5 rounded-full border ${
                        scenario.level === '초급'
                          ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30'
                          : scenario.level === '중급'
                          ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30'
                          : 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/30'
                      }`}
                    >
                      {scenario.level} ({scenario.levelEn})
                    </span>
                  </div>

                  {/* Grade & Target Vocab Connection Badge */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    {scenario.gradeLabel && (
                      <span
                        className={`text-[10px] font-extrabold px-2 py-0.5 rounded-lg border ${
                          scenario.gradeLevel === 'elementary'
                            ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30'
                            : scenario.gradeLevel === 'middle'
                            ? 'bg-blue-500/15 text-blue-700 dark:text-blue-300 border-blue-500/30'
                            : scenario.gradeLevel === 'high_sat'
                            ? 'bg-purple-500/15 text-purple-700 dark:text-purple-300 border-purple-500/30'
                            : 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30'
                        }`}
                      >
                        {scenario.gradeLabel}
                      </span>
                    )}
                    {scenario.targetVocabBadge && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-800/90 text-slate-600 dark:text-slate-300 border border-slate-200/80 dark:border-slate-700/80">
                        {scenario.targetVocabBadge}
                      </span>
                    )}
                  </div>
                </div>

                {/* Title & Description */}
                <div>
                  <h3 className="font-extrabold text-base text-slate-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                    {scenario.title}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                    {scenario.description}
                  </p>
                </div>

                {/* Partner Persona Bar */}
                <div className="p-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/50 dark:border-slate-700/50 flex items-center gap-2.5 text-xs">
                  <span className="text-2xl">{scenario.partnerAvatar}</span>
                  <div>
                    <p className="font-bold text-slate-900 dark:text-white leading-none">
                      {scenario.partnerName}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      상대방 역할: {scenario.partnerRole}
                    </p>
                  </div>
                </div>

                {/* Missions Preview */}
                <div className="space-y-1 pt-1">
                  <span className="text-[11px] font-bold text-slate-400 flex items-center gap-1">
                    <span>🎯 실전 달성 미션 ({scenario.missions.length}개)</span>
                  </span>
                  <ul className="space-y-1">
                    {scenario.missions.slice(0, 2).map((m, idx) => (
                      <li
                        key={idx}
                        className="text-xs text-slate-600 dark:text-slate-300 flex items-center gap-1.5 truncate"
                      >
                        <Circle className="w-2.5 h-2.5 text-emerald-500 shrink-0" />
                        <span className="truncate">{m.text}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Start Roleplay Button */}
              <div className="pt-4 mt-2 border-t border-slate-100 dark:border-slate-800">
                <button
                  onClick={() => handleStartScenario(scenario)}
                  className={`w-full py-2.5 rounded-2xl font-black text-xs flex items-center justify-center gap-1.5 shadow-md transition-all active:scale-95 cursor-pointer ${
                    needsByokKey
                      ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-amber-500/20'
                      : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-emerald-500/20'
                  }`}
                >
                  {needsByokKey ? (
                    <>
                      <Key className="w-3.5 h-3.5" />
                      <span>롤플레잉 대화 시작 (API 키 확인)</span>
                    </>
                  ) : (
                    <>
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>롤플레잉 대화 시작하기 (무료)</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Custom Scenario Builder Modal */}
        {showCustomModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
            <div className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-2xl">✨</span>
                  <h3 className="font-extrabold text-lg text-slate-900 dark:text-white">
                    나만의 맞춤 롤플레잉 생성
                  </h3>
                </div>
                <button
                  onClick={() => setShowCustomModal(false)}
                  className="p-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-slate-900 dark:hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleCreateCustomScenario} className="space-y-3 text-xs">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    상황 제목 *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="예: 미국 렌터카 반납 및 보험 청구, 프랑스 와이너리 투어 질문"
                    value={customTitle}
                    onChange={(e) => setCustomTitle(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                      AI 상대방 이름
                    </label>
                    <input
                      type="text"
                      placeholder="예: James, Emily"
                      value={customPartnerName}
                      onChange={(e) => setCustomPartnerName(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                      상대방 직업 / 역할
                    </label>
                    <input
                      type="text"
                      placeholder="예: 렌터카 직원, 가이드"
                      value={customPartnerRole}
                      onChange={(e) => setCustomPartnerRole(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    구체적 상황 설명
                  </label>
                  <textarea
                    rows={2}
                    placeholder="예: 샌프란시스코 공항 렌터카 지점에서 차량에 가벼운 스크래치가 난 상태로 반납하며 보험 처리를 문의하는 상황"
                    value={customContext}
                    onChange={(e) => setCustomContext(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white resize-none"
                  />
                </div>

                <div className="space-y-1.5 pt-1">
                  <label className="block font-bold text-slate-700 dark:text-slate-300">
                    🎯 대화 중 달성할 미션 3가지
                  </label>
                  <input
                    type="text"
                    placeholder="미션 1 (예: 차량 반납 의사 밝히기)"
                    value={customMission1}
                    onChange={(e) => setCustomMission1(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-xs"
                  />
                  <input
                    type="text"
                    placeholder="미션 2 (예: 보험 적용 여부 묻기)"
                    value={customMission2}
                    onChange={(e) => setCustomMission2(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-xs"
                  />
                  <input
                    type="text"
                    placeholder="미션 3 (예: 최종 정산 내역서 요청하기)"
                    value={customMission3}
                    onChange={(e) => setCustomMission3(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-xs"
                  />
                </div>

                <div className="pt-3 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowCustomModal(false)}
                    className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 font-bold text-slate-600 dark:text-slate-300"
                  >
                    취소
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 font-black text-slate-950 shadow-md"
                  >
                    커스텀 대화 시작하기
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    );
  }

  // -------------------------------------------------------------
  // RENDER: ACTIVE CONVERSATION CHATROOM
  // -------------------------------------------------------------
  const totalMissionsCount = activeScenario.missions.length;
  const completedCount = completedMissions.length;
  const progressPercent = Math.round((completedCount / totalMissionsCount) * 100);

  return (
    <div className="max-w-4xl mx-auto flex flex-col h-[calc(100dvh-7.25rem)] md:h-[calc(100dvh-6.25rem)] min-h-[460px] relative">
      {roleplayNotice && (
        <div className="mb-1.5 px-3.5 py-2 rounded-2xl bg-amber-500/95 text-slate-950 font-bold text-xs shadow-lg flex items-center justify-between gap-2 animate-in fade-in duration-150">
          <span>⚠️ {roleplayNotice}</span>
          <button
            type="button"
            onClick={() => setRoleplayNotice(null)}
            className="text-slate-900/70 hover:text-slate-950 font-black px-1"
          >
            ✕
          </button>
        </div>
      )}
      {/* Top Header Bar */}
      <div className="px-3 py-2 sm:px-4 sm:py-2.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            onClick={() => {
              stopTrackingSpeech();
              setActiveScenario(null);
            }}
            className="p-1.5 sm:p-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition-colors shrink-0"
            title="시나리오 목록으로 나가기"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-2 min-w-0">
            <span className="text-xl sm:text-2xl shrink-0">{activeScenario.partnerAvatar}</span>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <h3 className="font-extrabold text-xs sm:text-sm text-slate-900 dark:text-white truncate">
                  {activeScenario.title}
                </h3>
                <span className="hidden sm:inline-block text-[10px] font-bold text-emerald-600 dark:text-emerald-400 shrink-0">
                  · {activeScenario.partnerName}
                </span>
                {activeAiProvider && (
                  <span className="hidden md:inline-block text-[10px] font-medium text-indigo-600 dark:text-indigo-300 shrink-0">
                    · {activeAiProvider}
                  </span>
                )}
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                {activeScenario.situationContext}
              </p>
            </div>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-1.5 shrink-0">
          {/* Mission Accordion Toggle */}
          <button
            onClick={() => setShowMissionDrawer(!showMissionDrawer)}
            className={`px-2.5 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1 transition-all whitespace-nowrap shrink-0 ${
              showMissionDrawer
                ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/40'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
            }`}
          >
            <span>🎯</span>
            <span className="hidden sm:inline">미션</span>
            <span className="font-black text-emerald-500 tabular-nums">
              {completedCount}/{totalMissionsCount}
            </span>
            {showMissionDrawer ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>

          {/* AI Speaking Speed & Baton Word Pace Control */}
          <div ref={speedPopoverRef} className="relative shrink-0">
            <button
              type="button"
              onClick={() => setShowSpeedControlPopover((prev) => !prev)}
              className={`px-2 py-1.5 rounded-xl border text-xs font-extrabold flex items-center gap-1 transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                showSpeedControlPopover
                  ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-sm'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
              title={`AI 말하기·지시봉 속도 조절 (현재 ${speechSpeed.toFixed(2).replace(/\.?0+$/, '')}x)`}
            >
              <Gauge className="w-3.5 h-3.5 text-amber-500 shrink-0" />
              <span className="font-mono tabular-nums text-[11px]">
                {speechSpeed.toFixed(2).replace(/\.?0+$/, '')}x
              </span>
              {Math.abs(batonPace - 1.0) >= 0.03 && (
                <span className="hidden sm:inline text-[10px] font-bold opacity-80 tabular-nums">
                  ·🪄{batonPace.toFixed(1)}x
                </span>
              )}
            </button>

            {showSpeedControlPopover && (
              <div className="absolute right-0 top-full mt-1.5 z-50 w-72 sm:w-80 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-2xl p-3.5 space-y-3 animate-in fade-in zoom-in-95 duration-150">
                {/* Section 1: AI Speaking Speed */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black text-slate-900 dark:text-white flex items-center gap-1.5">
                      <Gauge className="w-3.5 h-3.5 text-emerald-500" />
                      <span>AI 말하기 속도 (지시봉 연동)</span>
                    </span>
                    <span className="text-[11px] font-mono font-black tabular-nums px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                      {speechSpeed.toFixed(2)}x
                    </span>
                  </div>
                  <div className="grid grid-cols-6 gap-1">
                    {[0.6, 0.8, 0.9, 1.0, 1.2, 1.4].map((preset) => {
                      const isActive = Math.abs(speechSpeed - preset) < 0.03;
                      return (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => speechService.setSpeed(preset)}
                          className={`py-1 rounded-lg text-[11px] font-mono font-bold tabular-nums border transition-all cursor-pointer ${
                            isActive
                              ? 'bg-emerald-500 text-slate-950 border-emerald-400 shadow-xs'
                              : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-emerald-500/50'
                          }`}
                        >
                          {preset}x
                        </button>
                      );
                    })}
                  </div>
                  <div className="flex items-center gap-2 pt-0.5">
                    <button
                      type="button"
                      onClick={() => speechService.setSpeed(Math.max(0.5, speechSpeed - 0.05))}
                      className="p-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 cursor-pointer"
                      title="AI 속도 0.05x 느리게"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <input
                      type="range"
                      min="0.5"
                      max="1.5"
                      step="0.05"
                      value={Math.min(1.5, Math.max(0.5, speechSpeed))}
                      onChange={(e) => speechService.setSpeed(parseFloat(e.target.value))}
                      aria-label="AI 말하기 속도"
                      className="flex-1 h-1.5 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                    />
                    <button
                      type="button"
                      onClick={() => speechService.setSpeed(Math.min(1.5, speechSpeed + 0.05))}
                      className="p-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 cursor-pointer"
                      title="AI 속도 0.05x 빠르게"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Section 2: Baton Pace Fine-Tuning */}
                <div className="space-y-1.5 pt-2.5 border-t border-slate-100 dark:border-slate-800">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black text-slate-900 dark:text-white">
                      🪄 지시봉 단어 이동 속도 보정
                    </span>
                    <span className="text-[11px] font-mono font-black tabular-nums px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-700 dark:text-amber-300">
                      {Math.abs(batonPace - 1.0) < 0.02 ? '자동 (1.00x)' : `${batonPace.toFixed(2)}x`}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-1">
                    {[
                      { label: '여유 0.85x', val: 0.85 },
                      { label: '자동 동기화', val: 1.0 },
                      { label: '빠름 1.15x', val: 1.15 },
                    ].map((item) => {
                      const isActive = Math.abs(batonPace - item.val) < 0.03;
                      return (
                        <button
                          key={item.val}
                          type="button"
                          onClick={() => updateBatonPace(item.val)}
                          className={`py-1 px-1.5 rounded-lg text-[10px] font-bold border transition-all cursor-pointer whitespace-nowrap ${
                            isActive
                              ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-xs'
                              : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-amber-500/50'
                          }`}
                        >
                          {item.label}
                        </button>
                      );
                    })}
                  </div>
                  <div className="flex items-center gap-2 pt-0.5">
                    <button
                      type="button"
                      onClick={() => updateBatonPace(batonPace - 0.05)}
                      className="p-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 cursor-pointer"
                      title="지시봉 이동 조금 느리게"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <input
                      type="range"
                      min="0.7"
                      max="1.3"
                      step="0.05"
                      value={batonPace}
                      onChange={(e) => updateBatonPace(parseFloat(e.target.value))}
                      aria-label="지시봉 단어 이동 속도 보정"
                      className="flex-1 h-1.5 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-amber-500"
                    />
                    <button
                      type="button"
                      onClick={() => updateBatonPace(batonPace + 0.05)}
                      className="p-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 cursor-pointer"
                      title="지시봉 이동 조금 빠르게"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-snug">
                    AI 말하기 속도({speechSpeed.toFixed(2)}x)에 비례해 지시봉 이동 속도가 자동 조절되며, 기기 음성에 맞춰 미세 보정할 수 있습니다.
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Auto TTS Toggle */}
          <button
            onClick={() => setAutoPlayAudio(!autoPlayAudio)}
            className={`p-1.5 sm:p-2 rounded-xl border transition-all shrink-0 ${
              autoPlayAudio
                ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-400 border-slate-200 dark:border-slate-700'
            }`}
            title={autoPlayAudio ? 'AI 답변 자동 음성 읽기 ON' : 'AI 답변 자동 음성 읽기 OFF'}
          >
            {autoPlayAudio ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>

          {/* Complete & Report Button */}
          <button
            onClick={handleFinishAndGenerateReport}
            disabled={isGeneratingReport || messages.length < 2}
            className="px-2.5 py-1.5 sm:px-3.5 sm:py-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-black text-xs flex items-center gap-1 shadow-md shadow-emerald-500/20 transition-all active:scale-95 disabled:opacity-50 whitespace-nowrap shrink-0"
          >
            {isGeneratingReport ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Award className="w-3.5 h-3.5" />
            )}
            <span>리포트</span>
          </button>
        </div>
      </div>

      {/* Compact Mission Accordion Drawer (Single-Screen Friendly) */}
      {showMissionDrawer && (
        <div className="mt-1.5 px-2.5 py-2 rounded-2xl bg-emerald-50/75 dark:bg-emerald-950/30 border border-emerald-500/30 shrink-0 animate-in slide-in-from-top-2">
          <div className="flex items-center justify-between gap-2 text-[11px]">
            <span className="font-extrabold text-emerald-900 dark:text-emerald-200 whitespace-nowrap shrink-0">
              🎯 3대 실전 미션
            </span>
            <div className="flex-1 h-1.5 bg-emerald-200/70 dark:bg-emerald-900/70 rounded-full overflow-hidden max-w-[180px]">
              <div
                className="h-full bg-emerald-500 transition-all duration-500 rounded-full"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <span className="font-bold text-emerald-700 dark:text-emerald-300 tabular-nums whitespace-nowrap shrink-0">
              {progressPercent}% ({completedCount}/{totalMissionsCount})
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5 mt-1.5">
            {activeScenario.missions.map((mission) => {
              const isCompleted = completedMissions.includes(mission.id);
              return (
                <div
                  key={mission.id}
                  title={mission.text}
                  className={`px-2 py-1 rounded-xl border text-[11px] flex items-center justify-between gap-1.5 transition-all ${
                    isCompleted
                      ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-900 dark:text-emerald-100 font-bold'
                      : 'bg-white/85 dark:bg-slate-900/80 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-1.5 min-w-0">
                    {isCompleted ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                    ) : (
                      <Circle className="w-3.5 h-3.5 text-slate-300 dark:text-slate-600 shrink-0" />
                    )}
                    <span className={`truncate ${isCompleted ? 'line-through text-emerald-700 dark:text-emerald-300' : ''}`}>
                      {mission.text}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setInputText(mission.hint);
                    }}
                    title={`힌트 표현 입력: ${mission.hint}`}
                    className="px-1.5 py-0.5 rounded-md bg-emerald-500/10 hover:bg-emerald-500/20 text-[10px] text-emerald-700 dark:text-emerald-300 font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors"
                  >
                    💡 힌트
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Chat Thread Messages (Expanded Viewport + Word-Following Reading Baton) */}
      <div
        ref={chatScrollRef}
        className="flex-1 min-h-[240px] overflow-y-auto p-3 sm:p-4 space-y-3 my-1.5 rounded-2xl sm:rounded-3xl bg-slate-50/60 dark:bg-slate-900/40 border border-slate-200/70 dark:border-slate-800/70 custom-scrollbar"
      >
        {messages.map((msg) => {
          const isAi = msg.sender === 'ai';
          const isTransVisible = showTranslations[msg.id];
          const isFeedbackOpen = expandedFeedbackId === msg.id;
          const isSpeakingThis = speakingMsgId === msg.id;
          const wordTokens = isSpeakingThis ? tokenizeTextForPointer(msg.text) : null;
          const combinedBatonPace = speechSpeed * batonPace;
          const wordTransitionMs = Math.max(45, Math.min(180, Math.round(110 / Math.max(0.45, combinedBatonPace))));

          return (
            <div
              key={msg.id}
              className={`flex flex-col ${isAi ? 'items-start' : 'items-end'} animate-in fade-in`}
            >
              {/* Message Bubble Container */}
              <div
                className={`max-w-[92%] sm:max-w-[82%] rounded-2xl sm:rounded-3xl p-3 sm:p-4 shadow-sm relative space-y-2 transition-colors ${
                  isAi
                    ? isSpeakingThis
                      ? 'bg-white dark:bg-slate-800 border-2 border-emerald-500/70 dark:border-emerald-400/60 text-slate-900 dark:text-white rounded-tl-sm'
                      : 'bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 text-slate-900 dark:text-white rounded-tl-sm'
                    : 'bg-gradient-to-br from-emerald-600 to-teal-700 text-white rounded-tr-sm shadow-emerald-600/10'
                }`}
              >
                {/* Header info in bubble */}
                <div className="flex items-center justify-between gap-2 pb-1 border-b border-black/5 dark:border-white/10 text-[11px] font-bold">
                  <span className="flex items-center gap-1.5 opacity-90">
                    <span>{isAi ? activeScenario.partnerAvatar : '👤'}</span>
                    <span>{isAi ? activeScenario.partnerName : '나 (Learner)'}</span>
                    {isSpeakingThis && (
                      <span className="text-[10px] font-extrabold text-emerald-600 dark:text-emerald-400 ml-1 tabular-nums">
                        · 지시봉 읽기 ({speechSpeed.toFixed(2).replace(/\.?0+$/, '')}x)
                      </span>
                    )}
                  </span>

                  <div className="flex items-center gap-1">
                    {/* Speak / Stop Text Button with Word Baton Tracking */}
                    <button
                      type="button"
                      onClick={() => speakMessageWithTracking(msg.id, msg.text)}
                      className={`px-1.5 py-0.5 rounded-lg flex items-center gap-1 transition-colors cursor-pointer ${
                        isSpeakingThis
                          ? 'bg-emerald-500 text-slate-950 font-extrabold'
                          : 'hover:bg-black/10 dark:hover:bg-white/10'
                      }`}
                      title={isSpeakingThis ? '읽기 중지' : '지시봉 따라가기 발음 듣기'}
                    >
                      {isSpeakingThis ? (
                        <>
                          <VolumeX className="w-3.5 h-3.5" />
                          <span className="text-[10px]">정지</span>
                        </>
                      ) : (
                        <Volume2 className="w-3.5 h-3.5" />
                      )}
                    </button>

                    {/* Korean Translation Toggle */}
                    {msg.translationKo && (
                      <button
                        type="button"
                        onClick={() =>
                          setShowTranslations((prev) => ({
                            ...prev,
                            [msg.id]: !prev[msg.id],
                          }))
                        }
                        className="px-1.5 py-0.5 rounded-lg text-[10px] bg-black/10 dark:bg-white/10 hover:bg-black/20 dark:hover:bg-white/20 transition-colors cursor-pointer"
                      >
                        {isTransVisible ? '한글 숨김' : '한글 번역'}
                      </button>
                    )}
                  </div>
                </div>

                {/* English Text Content (with floating Word-Following Baton when active) */}
                <p
                  className={`text-sm sm:text-base font-medium tracking-wide break-words ${
                    isSpeakingThis ? 'leading-[2.05] pt-3' : 'leading-relaxed'
                  }`}
                >
                  {wordTokens
                    ? wordTokens.map((tok, idx) => {
                        if (tok.wordIdx === null) {
                          return <React.Fragment key={idx}>{tok.text}</React.Fragment>;
                        }
                        const isActiveWord = tok.wordIdx === speakingWordIndex;
                        const isPastWord =
                          speakingWordIndex !== null && tok.wordIdx < speakingWordIndex;
                        return (
                          <span
                            key={idx}
                            ref={isActiveWord ? activeWordSpanRef : undefined}
                            onClick={() =>
                              speakMessageWithTracking(msg.id, msg.text, {
                                startWordIdx: tok.wordIdx!,
                                forceRestart: true,
                              })
                            }
                            title="이 단어부터 이어 듣기"
                            style={{ transitionDuration: `${wordTransitionMs}ms` }}
                            className={`relative inline-block rounded-md transition-colors cursor-pointer ${
                              isActiveWord
                                ? isAi
                                  ? 'px-1 -mx-0.5 bg-amber-300/65 dark:bg-amber-400/30 text-slate-950 dark:text-amber-100 font-bold ring-1 ring-amber-500/80'
                                  : 'px-1 -mx-0.5 bg-amber-300/85 text-slate-950 font-bold ring-1 ring-white/80'
                                : isPastWord
                                ? isAi
                                  ? 'text-slate-900 dark:text-white'
                                  : 'text-white'
                                : isAi
                                ? 'text-slate-600 dark:text-slate-300'
                                : 'text-emerald-100/90'
                            }`}
                          >
                            {isActiveWord && <ReadingBatonIndicator combinedPace={combinedBatonPace} />}
                            {tok.text}
                          </span>
                        );
                      })
                    : msg.text}
                </p>

                {/* Korean Translation (if toggled) */}
                {isTransVisible && (
                  <div className="pt-1.5 mt-1 border-t border-black/5 dark:border-white/10 text-xs opacity-90 font-normal leading-relaxed">
                    🇰🇷 {msg.translationKo}
                  </div>
                )}
              </div>

              {/* AI Real-time Rephrase Feedback Chip for User message */}
              {!isAi && msg.feedback && (
                <div className="mt-1.5 max-w-[85%] sm:max-w-[75%] space-y-1">
                  <button
                    onClick={() =>
                      setExpandedFeedbackId(isFeedbackOpen ? null : msg.id)
                    }
                    className="px-3 py-1 rounded-full bg-purple-500/10 hover:bg-purple-500/20 text-purple-700 dark:text-purple-300 border border-purple-500/30 text-[11px] font-bold flex items-center gap-1 transition-all ml-auto"
                  >
                    <Sparkles className="w-3 h-3 text-purple-500 animate-pulse" />
                    <span>AI 원어민 추천 표현 & 첨삭</span>
                    {isFeedbackOpen ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                  </button>

                  {isFeedbackOpen && (
                    <div className="p-3.5 rounded-2xl bg-purple-50/90 dark:bg-purple-950/50 border border-purple-500/30 text-xs space-y-2 text-purple-950 dark:text-purple-100 animate-in slide-in-from-top-1 shadow-md">
                      <div>
                        <span className="font-extrabold text-purple-600 dark:text-purple-400 block mb-0.5">
                          ✨ 더 자연스러운 원어민 표현:
                        </span>
                        <div className="flex items-center justify-between gap-2 p-2 rounded-xl bg-white/80 dark:bg-slate-900/80 font-bold text-slate-900 dark:text-white">
                          <span>"{msg.feedback.rephrasedBetter}"</span>
                          <button
                            onClick={() => {
                              if (!msg.feedback?.rephrasedBetter) return;
                              stopTrackingSpeech();
                              speechService.speakOnce(msg.feedback.rephrasedBetter);
                            }}
                            className="p-1 rounded-lg hover:bg-purple-500/20 text-purple-500"
                            title="추천 표현 발음 듣기"
                          >
                            <Volume2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {msg.feedback.grammarNotes && (
                        <div>
                          <span className="font-bold text-slate-500 dark:text-slate-400 block">
                            💡 코칭 & 뉘앙스:
                          </span>
                          <p className="text-slate-700 dark:text-slate-200 mt-0.5">
                            {msg.feedback.grammarNotes}
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}

        {/* AI Typing Indicator */}
        {isAiThinking && (
          <div className="flex items-center gap-2 p-3 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 w-fit text-xs text-slate-500 animate-pulse">
            <span className="text-base">{activeScenario.partnerAvatar}</span>
            <span>{activeScenario.partnerName}님이 답변을 생각하고 있습니다...</span>
            <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-500" />
          </div>
        )}

        <div ref={chatEndRef} />
      </div>

      {/* Recommended Hints Carousel Bar */}
      {currentHints.length > 0 && (
        <div className="py-1.5 px-2 flex items-center gap-2 overflow-x-auto no-scrollbar shrink-0 text-xs">
          <span className="font-bold text-slate-400 whitespace-nowrap flex items-center gap-1 text-[11px]">
            <span>💡 추천 표현:</span>
          </span>
          {currentHints.map((hint, idx) => (
            <button
              key={idx}
              onClick={() => setInputText(hint.en)}
              className="px-3 py-1 rounded-xl bg-slate-100 hover:bg-emerald-50 dark:bg-slate-800 dark:hover:bg-emerald-950/40 text-slate-700 dark:text-slate-200 hover:text-emerald-600 dark:hover:text-emerald-400 border border-slate-200 dark:border-slate-700 text-xs font-medium whitespace-nowrap transition-all text-left flex items-center gap-1.5"
            >
              <span>"{hint.en}"</span>
              <span className="text-[10px] text-slate-400">({hint.ko})</span>
            </button>
          ))}
        </div>
      )}

      {/* Live Voice Transcript Banner (When Recording) */}
      {isRecording && (
        <div className="p-3 rounded-2xl bg-emerald-500/15 border border-emerald-500/40 flex items-center justify-between gap-2 text-xs font-bold text-emerald-700 dark:text-emerald-300 animate-pulse shrink-0">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping" />
            <span>음성을 듣고 있습니다...</span>
            <span className="font-mono text-slate-900 dark:text-white">
              "{liveTranscript || '말씀해 주세요...'}"
            </span>
          </div>
          <button
            onClick={toggleSpeechRecognition}
            className="px-2.5 py-1 rounded-lg bg-rose-500 text-white text-[11px] font-bold hover:bg-rose-600"
          >
            녹음 완료
          </button>
        </div>
      )}

      {/* Bottom Input Control Bar */}
      <div className="p-1.5 sm:p-2 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-lg shrink-0 flex items-center gap-2">
        {/* Large Mic Voice Input Button */}
        <button
          onClick={toggleSpeechRecognition}
          className={`p-2.5 sm:p-3 rounded-xl sm:rounded-2xl flex items-center justify-center transition-all active:scale-95 shrink-0 ${
            isRecording
              ? 'bg-rose-500 hover:bg-rose-600 text-white shadow-lg shadow-rose-500/30 animate-pulse'
              : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-md shadow-emerald-500/20'
          }`}
          title={isRecording ? '음성 녹음 중지' : '마이크로 영어 말하기 (Speech-to-Text)'}
        >
          {isRecording ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
        </button>

        {/* Text Input Field */}
        <input
          type="text"
          placeholder="영어로 메시지를 입력하거나 마이크를 눌러 말씀하세요..."
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              handleSendMessage();
            }
          }}
          disabled={isAiThinking}
          className="flex-1 px-3.5 py-2.5 rounded-xl sm:rounded-2xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-emerald-500"
        />

        {/* Send Button */}
        <button
          onClick={() => handleSendMessage()}
          disabled={!inputText.trim() || isAiThinking}
          className="p-2.5 sm:p-3 rounded-xl sm:rounded-2xl bg-slate-900 dark:bg-emerald-500 hover:bg-slate-800 dark:hover:bg-emerald-400 text-white dark:text-slate-950 font-bold transition-all active:scale-95 disabled:opacity-40 shrink-0 shadow-md"
          title="메시지 전송"
        >
          <Send className="w-5 h-5" />
        </button>
      </div>

      {/* Comprehensive Report Modal */}
      {report && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md animate-in fade-in">
          <div className="w-full max-w-2xl bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 text-xs font-bold">
                  <Award className="w-3.5 h-3.5" />
                  <span>롤플레잉 최종 진단 리포트</span>
                </div>
                <h3 className="font-black text-xl text-slate-900 dark:text-white">
                  {report.scenarioTitle}
                </h3>
              </div>

              <button
                onClick={() => setReport(null)}
                className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-slate-900 dark:hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Score Cards Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
              <div className="p-4 rounded-2xl bg-gradient-to-br from-emerald-500/15 to-teal-500/15 border border-emerald-500/30">
                <p className="text-xs font-bold text-slate-500 dark:text-slate-400">종합 점수</p>
                <p className="text-3xl font-black text-emerald-600 dark:text-emerald-400 mt-1">
                  {report.overallScore}점
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                <p className="text-xs font-bold text-slate-500 dark:text-slate-400">말하기 유창성</p>
                <p className="text-2xl font-black text-slate-900 dark:text-white mt-1">
                  {report.fluencyScore}점
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                <p className="text-xs font-bold text-slate-500 dark:text-slate-400">문법 & 정확도</p>
                <p className="text-2xl font-black text-slate-900 dark:text-white mt-1">
                  {report.accuracyScore}점
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                <p className="text-xs font-bold text-slate-500 dark:text-slate-400">미션 달성률</p>
                <p className="text-2xl font-black text-emerald-500 mt-1">
                  {report.missionScore}%
                </p>
              </div>
            </div>

            {/* AI Summary Feedback */}
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-2">
              <h4 className="font-extrabold text-sm text-slate-900 dark:text-white flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-emerald-500" />
                <span>AI 튜터 종합 총평</span>
              </h4>
              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {report.feedbackSummary}
              </p>
            </div>

            {/* Strengths & Improvements */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 space-y-2">
                <h5 className="font-bold text-emerald-700 dark:text-emerald-300 flex items-center gap-1">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  <span>잘하신 점 (Strengths)</span>
                </h5>
                <ul className="space-y-1 text-slate-700 dark:text-slate-300">
                  {(Array.isArray(report.strengths) ? report.strengths : []).map((str, i) => (
                    <li key={i}>• {str}</li>
                  ))}
                </ul>
              </div>

              <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 space-y-2">
                <h5 className="font-bold text-amber-700 dark:text-amber-300 flex items-center gap-1">
                  <TrendingUp className="w-4 h-4 text-amber-500" />
                  <span>개선 포인트 (Actionable Tips)</span>
                </h5>
                <ul className="space-y-1 text-slate-700 dark:text-slate-300">
                  {(Array.isArray(report.improvements) ? report.improvements : []).map((imp, i) => (
                    <li key={i}>• {imp}</li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Highlighted Expressions to Bookmark */}
            {Array.isArray(report.highlightPhrases) && report.highlightPhrases.length > 0 && (
              <div className="space-y-3 pt-2">
                <div className="flex items-center justify-between">
                  <h4 className="font-extrabold text-sm text-slate-900 dark:text-white flex items-center gap-1.5">
                    <BookmarkPlus className="w-4 h-4 text-emerald-500" />
                    <span>이번 대화에서 체득한 핵심 표현 ({report.highlightPhrases.length}개)</span>
                  </h4>
                  <button
                    onClick={handleBookmarkAllPhrases}
                    className="px-3 py-1 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs flex items-center gap-1 shadow-sm"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>전체 내 문장장에 저장</span>
                  </button>
                </div>

                <div className="space-y-2">
                  {report.highlightPhrases.map((phrase, idx) => {
                    const isSaved = savedPhrases.has(idx);
                    return (
                      <div
                        key={idx}
                        className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-3 text-xs"
                      >
                        <div>
                          <p className="font-bold text-slate-900 dark:text-white">
                            "{phrase.en}"
                          </p>
                          <p className="text-emerald-600 dark:text-emerald-400 mt-0.5">
                            {phrase.ko}
                          </p>
                        </div>

                        <button
                          onClick={() => handleBookmarkPhrase(phrase, idx)}
                          disabled={isSaved}
                          className={`px-3 py-1.5 rounded-xl font-bold transition-all shrink-0 flex items-center gap-1 ${
                            isSaved
                              ? 'bg-slate-200 dark:bg-slate-700 text-slate-400'
                              : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-sm'
                          }`}
                        >
                          {isSaved ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                          <span>{isSaved ? '저장됨' : '암기장 추가'}</span>
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Bottom Actions */}
            <div className="pt-4 flex flex-col sm:flex-row justify-end gap-2 border-t border-slate-100 dark:border-slate-800">
              <button
                onClick={() => {
                  setReport(null);
                  handleStartScenario(activeScenario);
                }}
                className="px-5 py-2.5 rounded-2xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 font-bold text-xs text-slate-700 dark:text-slate-300 flex items-center justify-center gap-1.5"
              >
                <RotateCcw className="w-4 h-4" />
                <span>이 시나리오 다시 연습하기</span>
              </button>
              <button
                onClick={() => {
                  setReport(null);
                  setActiveScenario(null);
                }}
                className="px-6 py-2.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs flex items-center justify-center gap-1.5 shadow-md"
              >
                <span>다른 시나리오 선택하기</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

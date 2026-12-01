export interface VocabSrsState {
  intervalDays: number;
  easeFactor: number;
  repetitionCount: number;
  nextReviewAt: string; // ISO timestamp
  lastReviewedAt?: string;
  lastRating?: 'again' | 'hard' | 'good' | 'easy';
  lapseCount?: number;
}

export interface VocabItem {
  id: string;
  word: string;
  ipa?: string;
  meaning: string;
  partOfSpeech: string;
  sentence: string;
  sentenceMeaning: string;
  categoryId: string;
  isCustom?: boolean;
  isLearned?: boolean;
  masteryLevel?: 0 | 1 | 2; // 0: 미암기, 1: 학습중, 2: 완벽암기
  isBookmarked?: boolean;
  tip?: string;
  repeatCount?: number;
  srs?: VocabSrsState;
}

export interface SentenceItem {
  id: string;
  text: string;
  meaning: string;
  context?: string;
  categoryId: string;
  isCustom?: boolean;
  isLearned?: boolean;
  masteryLevel?: 0 | 1 | 2; // 0: 미암기, 1: 학습중, 2: 완벽암기
  isBookmarked?: boolean;
  wordBreakdown?: { word: string; meaning: string }[];
  repeatCount?: number;
}

export interface Category {
  id: string;
  name: string;
  iconName: string;
  description: string;
  color: string;
}

export type GoalCategory = 'english' | 'habit' | 'exercise' | 'reading' | 'custom';

export interface Goal {
  id: string;
  title: string;
  category: GoalCategory;
  targetCount: number;
  unit: string;
  currentCount: number;
  isCompleted: boolean;
  streak: number;
  lastCompletedDate?: string;
  iconName: string;
  description?: string;
  isAutoLinkedToEnglish?: boolean; // When true, practicing words/sentences in app auto increments this!
  isPronunciationGoal?: boolean; // When true, specifically flags daily pronunciation practice goals!
}

export interface DailyGoalHistory {
  date: string; // YYYY-MM-DD
  completedGoalsCount: number;
  totalGoalsCount: number;
  vocabStudyCount: number;
  totalRepeatsCount?: number;
  repeatsCount?: number;
  isStreakMaintained?: boolean;
}

export interface AudioSettings {
  speed: number;       // Playback rate e.g., 0.5, 0.8, 1.0, 1.2
  batonPace?: number;  // Fine-tuning multiplier for reading baton movement speed (0.7 to 1.3)
  pitch: number;       // Pitch 0.8 to 1.2
  voiceURI: string | null;
  repeatDelay: number; // Delay between loops in seconds (e.g. 1.0, 1.5, 2.0, 3.0)
  loopMode: boolean;   // Master continuous loop toggle
  maxRepeatCount: number; // Specified repeat count limit (0 = infinite/무한반복, 1, 2, 3, 5, 10)
  readKorean: boolean; // Option to read Korean meaning after English text
  breakChimeVolume?: number; // 5-minute break notification chime volume (0.0 to 1.0)
}

export interface WordMatch {
  word: string;
  matched: boolean;
}

export interface PronunciationResult {
  targetText: string;
  recognizedText: string;
  score: number;
  wordMatches: WordMatch[];
  feedback: string;
}

export type ActiveTab = 'vocab' | 'sentences' | 'goals' | 'ai-gen' | 'roleplay' | 'dictionary' | 'quiz' | 'game' | 'stats';

export interface RoleplayFeedback {
  rephrasedBetter?: string;
  grammarNotes?: string;
  pronunciationTips?: string;
}

export interface RoleplayMessage {
  id: string;
  sender: 'ai' | 'user';
  text: string;
  translationKo: string;
  timestamp: number;
  audioPlayed?: boolean;
  feedback?: RoleplayFeedback;
  completedMissionIds?: string[];
}

export interface RoleplayReport {
  scenarioId: string;
  scenarioTitle: string;
  overallScore: number;
  fluencyScore: number;
  accuracyScore: number;
  vocabularyScore: number;
  missionScore: number;
  feedbackSummary: string;
  strengths: string[];
  improvements: string[];
  highlightPhrases: Array<{ en: string; ko: string; tip?: string }>;
}

export type QAMode = 'ko_to_en' | 'en_def_to_en' | 'en_to_ko';

export type StudyGradeLevel = 'elementary' | 'middle' | 'high' | 'toeic' | 'general';

export type NagCharacterSetting = 'mom' | 'dad' | 'both';

export type NagTonePreset = 'tsundere' | 'strict' | 'affectionate';

export type NagLanguageMode = 'ko' | 'en' | 'bilingual';

export interface UserProfile {
  id: string;
  name: string;
  avatar: string;
  grade: StudyGradeLevel;
  gradeLabel?: string;
  dailyWordGoal: number;
  dailyPronunciationGoal?: number; // Daily pronunciation practice target count (e.g., 3, 5, 10)
  motto: string;
  createdAt: string;
  isLocked: boolean; // 1인 전용 단일 사용자 잠금 플래그
  nagCharacter?: NagCharacterSetting; // 전담 잔소리 코치 캐릭터 설정 ('mom' | 'dad' | 'both')
  nagTone?: NagTonePreset; // 잔소리 톤앤매너 프리셋 ('tsundere' | 'strict' | 'affectionate')
  nagLanguage?: NagLanguageMode; // 잔소리 언어 모드 ('ko' | 'en' | 'bilingual')
  momPhotoUrl?: string; // 등록된 엄마 사진 (세션 ObjectURL 또는 Data URL)
  dadPhotoUrl?: string; // 등록된 아빠 사진 (세션 ObjectURL 또는 Data URL)
  momPhotoRef?: string; // IndexedDB 분리 저장 참조 키 ('idb:mom_photo')
  dadPhotoRef?: string; // IndexedDB 분리 저장 참조 키 ('idb:dad_photo')
  streakDays?: number; // 학습 연속 일수
  lastSavedToDeviceAt?: string; // 마지막 장치 저장 일시
  savedToDeviceCount?: number; // 장치 저장 횟수
  badges?: string[]; // 획득한 배지 ID 목록 (예: ['pronunciation_master'])
  hasPronunciationMasterBadge?: boolean; // 쉐도잉 퀴즈 90점 이상 달성 시 발음 마스터 배지 해금 여부
  pronunciationMasterUnlockedAt?: string; // 발음 마스터 배지 획득 일시
  pronunciationMasterScore?: number; // 발음 마스터 배지 획득 시 달성 점수
  badgeDetails?: {
    id: string;
    name: string;
    description: string;
    unlockedAt: string;
    icon?: string;
  }[];
  studyBuddyEnabled?: boolean; // AI 학습 동반자 마스코트 메이트 활성화 여부
  studyBuddyMascot?: 'hoot' | 'luffy' | 'teddy' | 'bot'; // 선택한 마스코트 메이트 ('hoot' | 'luffy' | 'teddy' | 'bot')
}

export type PhonemeMouthFocus =
  | 'interdental'
  | 'alveolar'
  | 'lips_teeth'
  | 'bilabial'
  | 'velar'
  | 'retroflex_r'
  | 'vowel_open'
  | 'vowel_spread'
  | 'glottal';

export type PhonemeCorrectionErrorType =
  | 'accurate'
  | 'substitution'
  | 'omission'
  | 'distortion'
  | 'weak_stress';

export interface PhonemeErrorItem {
  id: string;
  word: string;
  grapheme: string;
  expectedIpa: string;
  spokenIpa: string;
  errorType: PhonemeCorrectionErrorType;
  severity: 'good' | 'moderate' | 'critical';
  accuracyScore: number;
  diagnosis: string;
  articulationCue: string;
  mouthFocus: PhonemeMouthFocus;
  minimalPairWord?: string;
  minimalPairIpa?: string;
  startPercent?: number;
  endPercent?: number;
  aiPeak?: number;
  userPeak?: number;
}

export interface PronunciationCorrectionReport {
  source: 'local' | 'ai';
  providerName?: string;
  targetText: string;
  recognizedText: string;
  overallSummary: string;
  phonemeItems: PhonemeErrorItem[];
  practiceDrills: Array<{
    pairA: string;
    pairB: string;
    focusIpa: string;
    tip: string;
  }>;
  stats: {
    totalCount: number;
    criticalCount: number;
    moderateCount: number;
    accurateCount: number;
  };
  generatedAt: string;
}



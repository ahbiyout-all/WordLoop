export type VoiceGender = 'female' | 'male';

export interface NeuralVoiceOption {
  /** Stored inside AudioSettings.voiceURI, prefixed with `neural:` */
  voiceURI: string;
  /** Underlying Microsoft Neural shortName (allowlisted on server) */
  shortName: string;
  name: string;
  lang: string;
  accentLabel: string;
  gender: VoiceGender;
  description: string;
  recommended?: boolean;
}

export const NEURAL_VOICE_PREFIX = 'neural:';

export const ENGLISH_NEURAL_VOICES: readonly NeuralVoiceOption[] = [
  // === Female English Neural Voices (5) ===
  {
    voiceURI: 'neural:en-US-AvaMultilingualNeural',
    shortName: 'en-US-AvaMultilingualNeural',
    name: 'Ava (미국 여성 · 자연스러운 표준)',
    lang: 'en-US',
    accentLabel: '미국 US',
    gender: 'female',
    description: '원어민 회화에 가장 가까운 따뜻하고 자연스러운 발음',
    recommended: true,
  },
  {
    voiceURI: 'neural:en-US-AriaNeural',
    shortName: 'en-US-AriaNeural',
    name: 'Aria (미국 여성 · 또렷한 아나운서)',
    lang: 'en-US',
    accentLabel: '미국 US',
    gender: 'female',
    description: '단어 강세와 끝음 처리가 명료한 학습 최적화 톤',
  },
  {
    voiceURI: 'neural:en-US-JennyNeural',
    shortName: 'en-US-JennyNeural',
    name: 'Jenny (미국 여성 · 밝은 튜터)',
    lang: 'en-US',
    accentLabel: '미국 US',
    gender: 'female',
    description: '친근하고 경쾌한 원어민 영어 강사 스타일',
  },
  {
    voiceURI: 'neural:en-GB-HollieNeural',
    shortName: 'en-GB-HollieNeural',
    name: 'Hollie (영국 여성 · 영국식 표준)',
    lang: 'en-GB',
    accentLabel: '영국 UK',
    gender: 'female',
    description: '차분하고 세련된 영국식 RP 억양',
  },
  {
    voiceURI: 'neural:en-AU-NatashaNeural',
    shortName: 'en-AU-NatashaNeural',
    name: 'Natasha (호주 여성 · 부드러운 억양)',
    lang: 'en-AU',
    accentLabel: '호주 AU',
    gender: 'female',
    description: '부드럽고 듣기 편한 호주 영어 억양',
  },

  // === Male English Neural Voices (5) ===
  {
    voiceURI: 'neural:en-US-AndrewNeural',
    shortName: 'en-US-AndrewNeural',
    name: 'Andrew (미국 남성 · 자연스러운 회화)',
    lang: 'en-US',
    accentLabel: '미국 US',
    gender: 'male',
    description: '가장 자연스럽고 편안한 미국 원어민 남성 회화 톤',
    recommended: true,
  },
  {
    voiceURI: 'neural:en-US-BrianMultilingualNeural',
    shortName: 'en-US-BrianMultilingualNeural',
    name: 'Brian (미국 남성 · 부드러운 중저음)',
    lang: 'en-US',
    accentLabel: '미국 US',
    gender: 'male',
    description: '장시간 반복 청취에도 귀가 편한 중저음 톤',
  },
  {
    voiceURI: 'neural:en-US-GuyNeural',
    shortName: 'en-US-GuyNeural',
    name: 'Guy (미국 남성 · 명확한 내레이션)',
    lang: 'en-US',
    accentLabel: '미국 US',
    gender: 'male',
    description: '뉴스/오디오북처럼 또렷하고 균형 잡힌 미국 남성 발음',
  },
  {
    voiceURI: 'neural:en-GB-OliverNeural',
    shortName: 'en-GB-OliverNeural',
    name: 'Oliver (영국 남성 · 영국식 신사)',
    lang: 'en-GB',
    accentLabel: '영국 UK',
    gender: 'male',
    description: '품격 있고 명료한 영국 남성 원어민 억양',
  },
  {
    voiceURI: 'neural:en-AU-WilliamMultilingualNeural',
    shortName: 'en-AU-WilliamMultilingualNeural',
    name: 'William (호주 남성 · 자연스러운 억양)',
    lang: 'en-AU',
    accentLabel: '호주 AU',
    gender: 'male',
    description: '안정적인 호흡과 명료한 호주 남성 발음',
  },
] as const;

export const KOREAN_NEURAL_VOICES = {
  female: 'ko-KR-SunHiNeural',
  male: 'ko-KR-InJoonNeural',
} as const;

export const DEFAULT_ENGLISH_NEURAL_VOICE_URI = 'neural:en-US-AvaMultilingualNeural';

export const LEGACY_NEURAL_VOICE_ALIASES: Readonly<Record<string, string>> = {
  'en-US-AndrewMultilingualNeural': 'en-US-AndrewNeural',
};

export function resolveCanonicalNeuralShortName(shortName: string): string {
  return LEGACY_NEURAL_VOICE_ALIASES[shortName] || shortName;
}

export const ALLOWED_NEURAL_VOICE_SHORT_NAMES: ReadonlySet<string> = new Set<string>([
  ...ENGLISH_NEURAL_VOICES.map((v) => v.shortName),
  ...Object.keys(LEGACY_NEURAL_VOICE_ALIASES),
  KOREAN_NEURAL_VOICES.female,
  KOREAN_NEURAL_VOICES.male,
]);

export function findNeuralVoiceOption(voiceURI: string | null | undefined): NeuralVoiceOption | null {
  if (!voiceURI || !voiceURI.startsWith(NEURAL_VOICE_PREFIX)) return null;
  const rawShortName = voiceURI.slice(NEURAL_VOICE_PREFIX.length);
  const canonicalShortName = resolveCanonicalNeuralShortName(rawShortName);
  return ENGLISH_NEURAL_VOICES.find((v) => v.shortName === canonicalShortName) || null;
}

export function isNeuralVoiceURI(voiceURI: string | null | undefined): boolean {
  return Boolean(voiceURI && voiceURI.startsWith(NEURAL_VOICE_PREFIX) && findNeuralVoiceOption(voiceURI));
}

export function inferOsVoiceGender(name: string): VoiceGender | 'unknown' {
  const lower = name.toLowerCase();
  const hasHint = (hints: string[]) =>
    hints.some((hint) => new RegExp(`(?:^|[^a-z])${hint.replace(/\s+/g, '\\s+')}(?:$|[^a-z])`, 'i').test(lower));

  const femaleHints = [
    'female', 'woman', 'girl', 'aria', 'jenny', 'ava', 'emma', 'sonia', 'libby',
    'hollie', 'natasha', 'samantha', 'victoria', 'karen', 'moira', 'tessa', 'fiona',
    'zira', 'hazel', 'susan', 'eva', 'heera', 'katja', 'catherine', 'kate', 'serena',
    'google us english', 'google uk english female',
  ];
  const maleHints = [
    'male', 'man', 'boy', 'guy', 'andrew', 'brian', 'christopher', 'eric', 'roger',
    'steffan', 'oliver', 'ryan', 'william', 'daniel', 'alex', 'fred', 'tom', 'lee',
    'david', 'mark', 'george', 'ravi', 'james', 'google uk english male',
  ];
  if (hasHint(femaleHints) && !hasHint(['male', 'google uk english male'])) {
    if (lower.includes('google uk english female') || !hasHint(['man', 'guy', 'boy', 'andrew', 'brian', 'daniel', 'david', 'mark', 'oliver', 'william', 'ryan', 'tom', 'lee', 'james', 'george', 'alex', 'fred', 'roger', 'eric', 'christopher', 'steffan', 'ravi'])) {
      return 'female';
    }
  }
  if (hasHint(maleHints)) return 'male';
  if (hasHint(femaleHints)) return 'female';
  return 'unknown';
}

export function scoreOsEnglishVoiceNaturalness(voice: { name: string; lang: string; localService?: boolean }): number {
  const name = voice.name.toLowerCase();
  const lang = voice.lang.toLowerCase().replace('_', '-');
  let score = 0;

  if (name.includes('natural') || name.includes('neural')) score += 60;
  if (name.includes('online')) score += 35;
  if (name.includes('multilingual')) score += 20;
  if (name.includes('enhanced') || name.includes('premium')) score += 30;
  if (name.includes('google')) score += 28;
  if (name.includes('samsung')) score += 20;
  if (name.includes('apple') || name.includes('samantha') || name.includes('daniel') || name.includes('ava') || name.includes('alex')) score += 16;

  // Penalize robotic legacy engines
  if (name.includes('espeak') || name.includes('festival') || name.includes('pico')) score -= 60;
  if (name.includes('microsoft david') || name.includes('microsoft zira') || name.includes('microsoft mark')) score -= 18;

  if (lang === 'en-us') score += 12;
  else if (lang === 'en-gb') score += 10;
  else if (lang === 'en-au' || lang === 'en-ca') score += 6;

  return score;
}

import type { PetRoomId, PetSentimentType } from '../services/petCompanionService';

export type RoomTimeOfDayId = 'dawn' | 'morning' | 'afternoon' | 'dusk' | 'night';

export interface RoomTimeOfDayLighting {
  id: RoomTimeOfDayId;
  labelKo: string;
  overlayGradient: string;
  warmthOpacity: number;
  showFirefliesOrStars: boolean;
  showSunbeams: boolean;
  lampGlowOpacity: number;
}

export type RoomAmbientEffectKind = 'sun_motes' | 'botanical_breeze' | 'starlight' | 'library_lantern';

export interface RoomHotspotAnchor {
  leftPct: number;
  topPct: number;
  labelKo: string;
}

export interface RoomStageLayout {
  roomId: PetRoomId;
  ambientKind: RoomAmbientEffectKind;
  petAnchor: {
    leftPct: number;
    bottomPct: number;
    /** Height percentage relative to stage container on desktop/mobile */
    heightPct: number;
    shadowWidthPct: number;
  };
  eggAnchor: {
    leftPct: number;
    bottomPct: number;
  };
  deskHotspot: RoomHotspotAnchor;
  windowHotspot: RoomHotspotAnchor;
  snackHotspot: RoomHotspotAnchor;
  lampGlow: {
    leftPct: number;
    topPct: number;
    color: string;
  };
}

export type RoomAmbienceId = 'off' | 'rain' | 'fireplace' | 'breeze' | 'crickets';

export interface RoomAmbiencePreset {
  id: RoomAmbienceId;
  labelKo: string;
  shortDescKo: string;
}

export const ROOM_AMBIENCE_PRESETS: RoomAmbiencePreset[] = [
  { id: 'off', labelKo: '무음', shortDescKo: '배경 소리 끄기' },
  { id: 'rain', labelKo: '빗소리', shortDescKo: '창밖 잔잔한 빗소리' },
  { id: 'fireplace', labelKo: '모닥불', shortDescKo: '따뜻하게 타닥거리는 장작불 소리' },
  { id: 'crickets', labelKo: '풀벌레', shortDescKo: '고즈넉한 밤하늘 풀벌레 소리' },
  { id: 'breeze', labelKo: '산들바람', shortDescKo: '부드러운 숲·도서관 공기' },
];

/**
 * Normalize an arbitrary hour number into 0..23 and return subtle time-of-day
 * lighting tints so Lumi's study room naturally breathes with real local time.
 */
export function getTimeOfDayLighting(hourInput: number): RoomTimeOfDayLighting {
  const safeHour = Number.isFinite(hourInput) ? ((Math.floor(hourInput) % 24) + 24) % 24 : 12;

  if (safeHour >= 5 && safeHour < 8) {
    return {
      id: 'dawn',
      labelKo: '새벽빛',
      overlayGradient:
        'linear-gradient(180deg, rgba(251,146,60,0.16) 0%, rgba(196,181,253,0.10) 45%, rgba(15,23,42,0.22) 100%)',
      warmthOpacity: 0.28,
      showFirefliesOrStars: true,
      showSunbeams: true,
      lampGlowOpacity: 0.45,
    };
  }

  if (safeHour >= 8 && safeHour < 12) {
    return {
      id: 'morning',
      labelKo: '아침 햇살',
      overlayGradient:
        'linear-gradient(160deg, rgba(254,243,199,0.20) 0%, rgba(255,255,255,0.03) 48%, rgba(15,23,42,0.18) 100%)',
      warmthOpacity: 0.16,
      showFirefliesOrStars: false,
      showSunbeams: true,
      lampGlowOpacity: 0.2,
    };
  }

  if (safeHour >= 12 && safeHour < 17) {
    return {
      id: 'afternoon',
      labelKo: '오후의 방',
      overlayGradient:
        'linear-gradient(165deg, rgba(253,230,138,0.12) 0%, rgba(15,23,42,0.02) 50%, rgba(15,23,42,0.20) 100%)',
      warmthOpacity: 0.12,
      showFirefliesOrStars: false,
      showSunbeams: true,
      lampGlowOpacity: 0.15,
    };
  }

  if (safeHour >= 17 && safeHour < 20) {
    return {
      id: 'dusk',
      labelKo: '노을 시간',
      overlayGradient:
        'linear-gradient(180deg, rgba(249,115,22,0.20) 0%, rgba(124,58,237,0.16) 52%, rgba(15,23,42,0.34) 100%)',
      warmthOpacity: 0.32,
      showFirefliesOrStars: false,
      showSunbeams: false,
      lampGlowOpacity: 0.72,
    };
  }

  return {
    id: 'night',
    labelKo: '밤의 공부방',
    overlayGradient:
      'linear-gradient(180deg, rgba(15,23,42,0.38) 0%, rgba(30,27,75,0.24) 55%, rgba(2,6,23,0.46) 100%)',
    warmthOpacity: 0.08,
    showFirefliesOrStars: true,
    showSunbeams: false,
    lampGlowOpacity: 0.92,
  };
}

/**
 * Per-room grounding coordinates calibrated to each illustrated watercolor room
 * so Lumi rests naturally on the rug with reachable object hotspots.
 */
export const ROOM_STAGE_LAYOUTS: Record<PetRoomId, RoomStageLayout> = {
  sunlit_desk: {
    roomId: 'sunlit_desk',
    ambientKind: 'sun_motes',
    petAnchor: {
      leftPct: 50,
      bottomPct: 19,
      heightPct: 54,
      shadowWidthPct: 68,
    },
    eggAnchor: {
      leftPct: 44,
      bottomPct: 24,
    },
    deskHotspot: { leftPct: 63, topPct: 46, labelKo: '책상 · 5분 집중' },
    windowHotspot: { leftPct: 22, topPct: 28, labelKo: '창밖 날씨' },
    snackHotspot: { leftPct: 79, topPct: 64, labelKo: '간식 챙기기' },
    lampGlow: { leftPct: 68, topPct: 39, color: 'rgba(253, 224, 71, 0.42)' },
  },
  botanical_greenhouse: {
    roomId: 'botanical_greenhouse',
    ambientKind: 'botanical_breeze',
    petAnchor: {
      leftPct: 55,
      bottomPct: 20,
      heightPct: 54,
      shadowWidthPct: 66,
    },
    eggAnchor: {
      leftPct: 55,
      bottomPct: 25,
    },
    deskHotspot: { leftPct: 22, topPct: 50, labelKo: '책상 · 5분 집중' },
    windowHotspot: { leftPct: 56, topPct: 24, labelKo: '온실 창밖 날씨' },
    snackHotspot: { leftPct: 83, topPct: 68, labelKo: '찻상 · 간식' },
    lampGlow: { leftPct: 23, topPct: 45, color: 'rgba(254, 240, 138, 0.36)' },
  },
  starlight_loft: {
    roomId: 'starlight_loft',
    ambientKind: 'starlight',
    petAnchor: {
      leftPct: 50,
      bottomPct: 19,
      heightPct: 54,
      shadowWidthPct: 66,
    },
    eggAnchor: {
      leftPct: 50,
      bottomPct: 24,
    },
    deskHotspot: { leftPct: 18, topPct: 52, labelKo: '책상 · 5분 집중' },
    windowHotspot: { leftPct: 52, topPct: 28, labelKo: '밤하늘 · 날씨' },
    snackHotspot: { leftPct: 73, topPct: 68, labelKo: '쿠션 · 간식' },
    lampGlow: { leftPct: 12, topPct: 45, color: 'rgba(251, 191, 36, 0.52)' },
  },
  grand_library: {
    roomId: 'grand_library',
    ambientKind: 'library_lantern',
    petAnchor: {
      leftPct: 50,
      bottomPct: 18,
      heightPct: 55,
      shadowWidthPct: 68,
    },
    eggAnchor: {
      leftPct: 50,
      bottomPct: 24,
    },
    deskHotspot: { leftPct: 60, topPct: 55, labelKo: '독서 · 5분 집중' },
    windowHotspot: { leftPct: 35, topPct: 29, labelKo: '창밖 날씨' },
    snackHotspot: { leftPct: 73, topPct: 67, labelKo: '간식 챙기기' },
    lampGlow: { leftPct: 71, topPct: 24, color: 'rgba(251, 191, 36, 0.45)' },
  },
};

export function getRoomStageLayout(roomId: PetRoomId): RoomStageLayout {
  return ROOM_STAGE_LAYOUTS[roomId] || ROOM_STAGE_LAYOUTS.sunlit_desk;
}

/**
 * Cycle seamlessly across the user's unlocked rooms directly from the room stage.
 */
export function cycleUnlockedRoom(
  unlockedRooms: PetRoomId[],
  currentRoom: PetRoomId,
  direction: -1 | 1
): PetRoomId {
  const unique = Array.from(new Set(unlockedRooms));
  if (unique.length === 0) return currentRoom;
  if (unique.length === 1) return unique[0];
  const idx = unique.indexOf(currentRoom);
  const start = idx >= 0 ? idx : 0;
  const nextIdx = (start + direction + unique.length) % unique.length;
  return unique[nextIdx];
}

/**
 * Subtle warm radial halo behind Lumi matching emotional state for figure-ground contrast.
 */
export function getPetAuraGlow(sentiment?: PetSentimentType | null): string {
  switch (sentiment) {
    case 'ecstatic':
      return 'rgba(251, 191, 36, 0.40)';
    case 'focused':
      return 'rgba(129, 140, 248, 0.42)';
    case 'happy':
    case 'proud':
      return 'rgba(52, 211, 153, 0.32)';
    case 'hungry':
    case 'bored':
      return 'rgba(251, 113, 133, 0.28)';
    default:
      return 'rgba(254, 243, 199, 0.26)';
  }
}

export function getAmbiencePreset(id: RoomAmbienceId): RoomAmbiencePreset {
  return ROOM_AMBIENCE_PRESETS.find((p) => p.id === id) || ROOM_AMBIENCE_PRESETS[0];
}

export const DEFAULT_ROOM_AMBIENCE_VOLUME = 0.4;

export function normalizeAmbienceVolume(value: number): number {
  if (!Number.isFinite(value)) return DEFAULT_ROOM_AMBIENCE_VOLUME;
  return Math.max(0, Math.min(1, Math.round(value * 100) / 100));
}

export function ambienceVolumeToGain(volume: number, maxGain = 0.72): number {
  const safeVol = normalizeAmbienceVolume(volume);
  const safeMax = Number.isFinite(maxGain) && maxGain > 0 ? maxGain : 0.72;
  return Math.round(safeVol * safeMax * 10000) / 10000;
}

export type FeedRewardKind = 'snack' | 'special';
export type FeedRewardIntensity = 'normal' | 'deluxe';

export interface FeedRewardBurst {
  key: number;
  kind: FeedRewardKind;
  intensity: FeedRewardIntensity;
  prevFullness: number;
  nextFullness: number;
  actualFullnessDelta: number;
  rawFullnessGain: number;
  bondGain: number;
  expGain: number;
  hitFull: boolean;
  wasAlreadyFull: boolean;
}

export interface FeedParticleSpec {
  id: string;
  glyph: string;
  dxPx: number;
  dyPx: number;
  delayMs: number;
  scale: number;
}

export const FEED_BURST_PARTICLES: Record<FeedRewardIntensity, FeedParticleSpec[]> = {
  normal: [
    { id: 'n1', glyph: '✨', dxPx: -56, dyPx: -48, delayMs: 260, scale: 1.0 },
    { id: 'n2', glyph: '💛', dxPx: 54, dyPx: -52, delayMs: 300, scale: 0.95 },
    { id: 'n3', glyph: '🍪', dxPx: -42, dyPx: -12, delayMs: 280, scale: 0.72 },
    { id: 'n4', glyph: '✨', dxPx: 44, dyPx: -16, delayMs: 340, scale: 0.85 },
    { id: 'n5', glyph: '💗', dxPx: 0, dyPx: -72, delayMs: 320, scale: 1.05 },
    { id: 'n6', glyph: '·', dxPx: -26, dyPx: -66, delayMs: 360, scale: 1.4 },
  ],
  deluxe: [
    { id: 'd1', glyph: '🌟', dxPx: -68, dyPx: -54, delayMs: 240, scale: 1.08 },
    { id: 'd2', glyph: '✨', dxPx: 68, dyPx: -56, delayMs: 260, scale: 1.12 },
    { id: 'd3', glyph: '💖', dxPx: -52, dyPx: -10, delayMs: 300, scale: 0.95 },
    { id: 'd4', glyph: '💛', dxPx: 54, dyPx: -8, delayMs: 320, scale: 0.95 },
    { id: 'd5', glyph: '🍲', dxPx: -34, dyPx: -74, delayMs: 280, scale: 0.82 },
    { id: 'd6', glyph: '🌟', dxPx: 36, dyPx: -76, delayMs: 340, scale: 0.96 },
    { id: 'd7', glyph: '✨', dxPx: 0, dyPx: -86, delayMs: 310, scale: 1.2 },
    { id: 'd8', glyph: '🎉', dxPx: -74, dyPx: -30, delayMs: 360, scale: 0.8 },
  ],
};

function clampPercent(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(100, Math.round(value)));
}

/**
 * Derive exact, clamped fullness reward metrics for Lumi's feeding animation
 * and progress bar gain flash so the UI always mirrors true service deltas.
 */
export function buildFeedRewardSummary(params: {
  key: number;
  kind: FeedRewardKind;
  prevFullness: number;
  nextFullness: number;
  rawFullnessGain: number;
  bondGain: number;
  expGain: number;
}): FeedRewardBurst {
  const prevFullness = clampPercent(params.prevFullness);
  const nextFullness = clampPercent(params.nextFullness);
  const actualFullnessDelta = Math.max(0, nextFullness - prevFullness);
  const wasAlreadyFull = prevFullness >= 100;
  const hitFull = !wasAlreadyFull && nextFullness >= 100;
  const intensity: FeedRewardIntensity =
    params.kind === 'special' || hitFull ? 'deluxe' : 'normal';

  return {
    key: params.key,
    kind: params.kind,
    intensity,
    prevFullness,
    nextFullness,
    actualFullnessDelta,
    rawFullnessGain: Number.isFinite(params.rawFullnessGain)
      ? Math.max(0, Math.round(params.rawFullnessGain))
      : actualFullnessDelta,
    bondGain: Number.isFinite(params.bondGain) ? Math.max(0, Math.round(params.bondGain)) : 0,
    expGain: Number.isFinite(params.expGain) ? Math.max(0, Math.round(params.expGain)) : 0,
    hitFull,
    wasAlreadyFull,
  };
}


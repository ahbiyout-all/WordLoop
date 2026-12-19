import React, { useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  CloudSun,
  Cookie,
  Sparkles,
  Timer,
} from 'lucide-react';
import {
  PetCostumeId,
  PetRoomId,
  PetSentimentIndicator,
  PetStage,
} from '../services/petCompanionService';
import {
  PetWeatherData,
  getWeatherEnvironmentMeta,
} from '../services/petWeatherService';
import {
  FEED_BURST_PARTICLES,
  FeedRewardBurst,
  RoomAmbientEffectKind,
  getPetAuraGlow,
  getRoomStageLayout,
  getTimeOfDayLighting,
} from '../utils/roomAtmosphereUtils';

import stage1EggImg from '../assets/images/pet_stage1_egg_1795772976376.jpg';
import stage2BabyImg from '../assets/images/pet_stage2_baby_1795772976792.jpg';
import stage3ExplorerImg from '../assets/images/pet_stage3_explorer_1795772977233.jpg';
import stage4GuardianImg from '../assets/images/pet_stage4_guardian_1795772978162.jpg';
import stage5LegendImg from '../assets/images/pet_stage5_legend_1795772978509.jpg';

import stage2BabyCutout from '../assets/images/pet_stage2_baby_cutout.png';
import stage3ExplorerCutout from '../assets/images/pet_stage3_explorer_cutout.png';
import stage4GuardianCutout from '../assets/images/pet_stage4_guardian_cutout.png';
import stage5LegendCutout from '../assets/images/pet_stage5_legend_cutout.png';

import roomSunlitDeskImg from '../assets/images/pet_room_sunlit_desk_1795772979078.jpg';
import roomStarlightLoftImg from '../assets/images/pet_room_starlight_loft_1795772979421.jpg';
import roomBotanicalGreenhouseImg from '../assets/images/pet_room_botanical_greenhouse_1795772979345.jpg';
import roomGrandLibraryImg from '../assets/images/pet_room_grand_library_1795772979279.jpg';

export const PET_STAGE_IMAGES: Record<PetStage, string> = {
  1: stage1EggImg,
  2: stage2BabyImg,
  3: stage3ExplorerImg,
  4: stage4GuardianImg,
  5: stage5LegendImg,
};

const PET_STAGE_CUTOUTS: Partial<Record<PetStage, string>> = {
  2: stage2BabyCutout,
  3: stage3ExplorerCutout,
  4: stage4GuardianCutout,
  5: stage5LegendCutout,
};

export const PET_ROOM_IMAGES: Record<PetRoomId, string> = {
  sunlit_desk: roomSunlitDeskImg,
  starlight_loft: roomStarlightLoftImg,
  botanical_greenhouse: roomBotanicalGreenhouseImg,
  grand_library: roomGrandLibraryImg,
};

const ROOM_FALLBACK_BG: Record<PetRoomId, string> = {
  sunlit_desk: 'from-amber-100 via-orange-50 to-sky-100 dark:from-amber-950/60 dark:via-slate-900 dark:to-slate-950',
  botanical_greenhouse: 'from-emerald-100 via-teal-50 to-lime-100 dark:from-emerald-950/60 dark:via-slate-900 dark:to-slate-950',
  starlight_loft: 'from-indigo-950 via-slate-900 to-violet-950',
  grand_library: 'from-amber-950 via-stone-900 to-slate-950',
};

const SENTIMENT_BUBBLE_STYLES: Record<PetSentimentIndicator['tone'], string> = {
  amber:
    'bg-white/95 dark:bg-slate-900/95 border-amber-300/90 dark:border-amber-600/80 text-amber-900 dark:text-amber-100',
  rose:
    'bg-white/95 dark:bg-slate-900/95 border-rose-300/90 dark:border-rose-600/80 text-rose-900 dark:text-rose-100',
  emerald:
    'bg-white/95 dark:bg-slate-900/95 border-emerald-300/90 dark:border-emerald-600/80 text-emerald-900 dark:text-emerald-100',
  indigo:
    'bg-white/95 dark:bg-slate-900/95 border-indigo-300/90 dark:border-indigo-600/80 text-indigo-900 dark:text-indigo-100',
  slate:
    'bg-white/95 dark:bg-slate-900/95 border-slate-200/95 dark:border-slate-700/90 text-slate-800 dark:text-slate-100',
};

const COSTUME_STAGE_TOP: Record<PetStage, { hat: string; glasses: string; scarf: string }> = {
  1: { hat: 'top-[6%]', glasses: 'top-[38%]', scarf: 'bottom-[14%]' },
  2: { hat: '-top-[14%]', glasses: 'top-[22%]', scarf: 'bottom-[28%]' },
  3: { hat: '-top-[13%]', glasses: 'top-[23%]', scarf: 'bottom-[34%]' },
  4: { hat: '-top-[13%]', glasses: 'top-[13%]', scarf: 'bottom-[40%]' },
  5: { hat: '-top-[10%]', glasses: 'top-[24%]', scarf: 'bottom-[40%]' },
};

interface CostumeOverlayProps {
  costume: PetCostumeId | null;
  stage: PetStage;
  isCutout?: boolean;
}

export const CostumeOverlaySvg: React.FC<CostumeOverlayProps> = ({
  costume,
  stage,
  isCutout = false,
}) => {
  if (!costume) return null;

  const hatTop = isCutout ? COSTUME_STAGE_TOP[stage].hat : stage === 1 ? 'top-[8%]' : '-top-[10%]';
  const glassesTop = isCutout
    ? COSTUME_STAGE_TOP[stage].glasses
    : stage === 1
    ? 'top-[40%]'
    : 'top-[32%]';
  const scarfBottom = isCutout
    ? COSTUME_STAGE_TOP[stage].scarf
    : stage === 1
    ? 'bottom-[12%]'
    : 'bottom-[8%]';

  if (costume === 'scholar_glasses') {
    return (
      <svg
        viewBox="0 0 120 42"
        aria-hidden="true"
        className={`pointer-events-none absolute left-1/2 -translate-x-1/2 ${glassesTop} ${
          isCutout ? 'w-[40%]' : 'w-[56%]'
        } drop-shadow-sm`}
      >
        <circle cx="34" cy="21" r="15" fill="rgba(255,255,255,0.12)" stroke="#d97706" strokeWidth="3.2" />
        <circle cx="86" cy="21" r="15" fill="rgba(255,255,255,0.12)" stroke="#d97706" strokeWidth="3.2" />
        <path d="M49 21 Q60 15 71 21" fill="none" stroke="#d97706" strokeWidth="3.2" strokeLinecap="round" />
        <path d="M8 18 L19 20 M101 20 L112 18" stroke="#d97706" strokeWidth="2.8" strokeLinecap="round" />
      </svg>
    );
  }

  if (costume === 'cozy_scarf') {
    return (
      <svg
        viewBox="0 0 140 54"
        aria-hidden="true"
        className={`pointer-events-none absolute left-1/2 -translate-x-1/2 ${scarfBottom} ${
          isCutout ? 'w-[44%]' : 'w-[68%]'
        } drop-shadow-md`}
      >
        <rect x="18" y="8" width="104" height="22" rx="11" fill="#e11d48" stroke="#9f1239" strokeWidth="2" />
        <path d="M35 8 V30 M62 8 V30 M89 8 V30" stroke="#fecdd3" strokeWidth="3.5" opacity="0.85" />
        <path d="M84 22 L106 48 L88 51 L70 28 Z" fill="#be123c" stroke="#9f1239" strokeWidth="2" />
      </svg>
    );
  }

  if (costume === 'explorer_hat') {
    return (
      <svg
        viewBox="0 0 140 66"
        aria-hidden="true"
        className={`pointer-events-none absolute left-1/2 -translate-x-1/2 ${hatTop} ${
          isCutout ? 'w-[48%]' : 'w-[64%]'
        } drop-shadow-md`}
      >
        <ellipse cx="70" cy="48" rx="60" ry="12" fill="#92400e" stroke="#78350f" strokeWidth="2" />
        <path d="M32 45 L42 15 Q70 7 98 15 L108 45 Z" fill="#b45309" stroke="#78350f" strokeWidth="2" />
        <path d="M35 37 Q70 43 105 37 L107 43 Q70 49 33 43 Z" fill="#fbbf24" />
      </svg>
    );
  }

  if (costume === 'starlight_cape') {
    return (
      <svg
        viewBox="0 0 160 70"
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-0 ${
          isCutout ? 'bottom-[12%] w-[62%]' : 'bottom-[2%] w-[86%]'
        } mx-auto drop-shadow-md`}
      >
        <path
          d="M28 16 Q80 28 132 16 L148 64 Q80 54 12 64 Z"
          fill="rgba(79,70,229,0.78)"
          stroke="#c7d2fe"
          strokeWidth="2"
        />
        <circle cx="46" cy="42" r="3" fill="#fde68a" />
        <circle cx="114" cy="40" r="3.2" fill="#fde68a" />
        <circle cx="80" cy="48" r="2.5" fill="#e0e7ff" />
        <circle cx="80" cy="20" r="5" fill="#fbbf24" stroke="#ffffff" strokeWidth="1.5" />
      </svg>
    );
  }

  if (costume === 'golden_laurel') {
    return (
      <svg
        viewBox="0 0 140 58"
        aria-hidden="true"
        className={`pointer-events-none absolute left-1/2 -translate-x-1/2 ${hatTop} ${
          isCutout ? 'w-[50%]' : 'w-[66%]'
        } drop-shadow-md`}
      >
        <path
          d="M26 44 Q18 22 44 10 M114 44 Q122 22 96 10"
          fill="none"
          stroke="#f59e0b"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <ellipse cx="26" cy="34" rx="6" ry="3.5" transform="rotate(-35 26 34)" fill="#fbbf24" stroke="#b45309" strokeWidth="1.2" />
        <ellipse cx="32" cy="22" rx="6" ry="3.5" transform="rotate(-20 32 22)" fill="#fcd34d" stroke="#b45309" strokeWidth="1.2" />
        <ellipse cx="44" cy="12" rx="6" ry="3.5" transform="rotate(-5 44 12)" fill="#fbbf24" stroke="#b45309" strokeWidth="1.2" />
        <ellipse cx="114" cy="34" rx="6" ry="3.5" transform="rotate(35 114 34)" fill="#fbbf24" stroke="#b45309" strokeWidth="1.2" />
        <ellipse cx="108" cy="22" rx="6" ry="3.5" transform="rotate(20 108 22)" fill="#fcd34d" stroke="#b45309" strokeWidth="1.2" />
        <ellipse cx="96" cy="12" rx="6" ry="3.5" transform="rotate(5 96 12)" fill="#fbbf24" stroke="#b45309" strokeWidth="1.2" />
        <polygon points="70,4 74,13 84,13 76,19 79,28 70,22 61,28 64,19 56,13 66,13" fill="#fde047" stroke="#b45309" strokeWidth="1.4" />
      </svg>
    );
  }

  return null;
};

interface WeatherOverlayProps {
  weather: PetWeatherData | null;
  stage: PetStage;
  isCutout?: boolean;
}

export const WeatherPropOverlaySvg: React.FC<WeatherOverlayProps> = ({
  weather,
  stage,
  isCutout = false,
}) => {
  if (!weather) return null;
  const meta = getWeatherEnvironmentMeta(weather);

  if (meta.propType === 'sunglasses') {
    const glassesTop = isCutout
      ? COSTUME_STAGE_TOP[stage].glasses
      : stage === 1
      ? 'top-[39%]'
      : 'top-[31%]';
    return (
      <svg
        viewBox="0 0 130 46"
        aria-hidden="true"
        data-testid="pet-weather-prop-sunglasses"
        className={`pointer-events-none absolute left-1/2 -translate-x-1/2 ${glassesTop} ${
          isCutout ? 'w-[42%]' : 'w-[58%]'
        } z-20 drop-shadow-md`}
      >
        <defs>
          <linearGradient id="petSunLens" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#0f172a" stopOpacity="0.95" />
            <stop offset="60%" stopColor="#1e293b" stopOpacity="0.92" />
            <stop offset="100%" stopColor="#334155" stopOpacity="0.88" />
          </linearGradient>
        </defs>
        <path
          d="M14 14 Q36 10 56 16 L54 32 Q36 39 18 32 Z"
          fill="url(#petSunLens)"
          stroke="#f59e0b"
          strokeWidth="2.6"
        />
        <path
          d="M116 14 Q94 10 74 16 L76 32 Q94 39 112 32 Z"
          fill="url(#petSunLens)"
          stroke="#f59e0b"
          strokeWidth="2.6"
        />
        <path d="M56 17 Q65 13 74 17" fill="none" stroke="#f59e0b" strokeWidth="3" strokeLinecap="round" />
        <path d="M5 14 L15 16 M115 16 L125 14" stroke="#f59e0b" strokeWidth="2.6" strokeLinecap="round" />
        <path d="M23 18 L34 29 M81 18 L92 29" stroke="#ffffff" strokeOpacity="0.48" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    );
  }

  if (meta.propType === 'umbrella') {
    const canopyColor = weather.condition === 'storm' ? '#4338ca' : '#0284c7';
    const canopyAccent = weather.condition === 'storm' ? '#818cf8' : '#38bdf8';
    return (
      <svg
        viewBox="0 0 180 120"
        aria-hidden="true"
        data-testid="pet-weather-prop-umbrella"
        className={`pointer-events-none absolute left-1/2 -translate-x-1/2 ${
          isCutout ? '-top-[26%] w-[82%]' : '-top-[34%] w-[108%]'
        } z-20 drop-shadow-lg`}
      >
        <path
          d="M14 58 Q90 4 166 58 Q144 48 126 58 Q108 48 90 58 Q72 48 54 58 Q36 48 14 58 Z"
          fill={canopyColor}
          stroke="#e0f2fe"
          strokeWidth="2.2"
        />
        <path
          d="M90 12 Q66 34 54 57 M90 12 Q114 34 126 57 M90 12 L90 57"
          fill="none"
          stroke={canopyAccent}
          strokeWidth="2.4"
        />
        <path d="M90 4 L90 12" stroke="#bae6fd" strokeWidth="3.2" strokeLinecap="round" />
        <path
          d="M90 57 L90 98 Q90 112 78 112 Q69 112 69 103"
          fill="none"
          stroke="#d97706"
          strokeWidth="4.2"
          strokeLinecap="round"
        />
        <circle cx="44" cy="34" r="2.2" fill="#e0f2fe" opacity="0.85" />
        <circle cx="136" cy="36" r="2" fill="#e0f2fe" opacity="0.85" />
      </svg>
    );
  }

  if (meta.propType === 'snow_gear') {
    const hatTop = isCutout
      ? COSTUME_STAGE_TOP[stage].hat
      : stage === 1
      ? '-top-[4%]'
      : '-top-[18%]';
    return (
      <svg
        viewBox="0 0 140 72"
        aria-hidden="true"
        data-testid="pet-weather-prop-snow"
        className={`pointer-events-none absolute left-1/2 -translate-x-1/2 ${hatTop} ${
          isCutout ? 'w-[48%]' : 'w-[66%]'
        } z-20 drop-shadow-md`}
      >
        <circle cx="70" cy="12" r="9" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.5" />
        <path d="M32 50 Q38 16 70 16 Q102 16 108 50 Z" fill="#0284c7" stroke="#bae6fd" strokeWidth="2" />
        <rect x="26" y="46" width="88" height="15" rx="7.5" fill="#e0f2fe" stroke="#38bdf8" strokeWidth="2" />
        <path d="M44 46 V61 M70 46 V61 M96 46 V61" stroke="#7dd3fc" strokeWidth="2" />
      </svg>
    );
  }

  if (meta.propType === 'lantern') {
    return (
      <svg
        viewBox="0 0 60 76"
        aria-hidden="true"
        data-testid="pet-weather-prop-lantern"
        className="pointer-events-none absolute -left-[12%] bottom-[8%] w-[26%] z-20 drop-shadow-lg"
      >
        <circle cx="30" cy="46" r="20" fill="rgba(251,191,36,0.28)" />
        <path d="M22 22 Q30 10 38 22" fill="none" stroke="#cbd5e1" strokeWidth="2.4" />
        <rect x="17" y="22" width="26" height="34" rx="6" fill="#fef08a" stroke="#d97706" strokeWidth="2.5" />
        <rect x="14" y="20" width="32" height="5" rx="2.5" fill="#475569" />
        <rect x="14" y="54" width="32" height="5" rx="2.5" fill="#475569" />
        <ellipse cx="30" cy="40" rx="5" ry="9" fill="#f59e0b" />
      </svg>
    );
  }

  if (meta.propType === 'windbreaker') {
    return (
      <svg
        viewBox="0 0 80 40"
        aria-hidden="true"
        data-testid="pet-weather-prop-wind"
        className="pointer-events-none absolute -right-[14%] bottom-[16%] w-[32%] z-20 drop-shadow-sm"
      >
        <path
          d="M6 22 Q28 10 48 19 T74 14"
          fill="none"
          stroke="#38bdf8"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <path
          d="M10 30 Q34 22 52 28 T76 24"
          fill="none"
          stroke="#bae6fd"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  return null;
};

const WeatherAtmosphereOverlay: React.FC<{ weather: PetWeatherData | null }> = ({ weather }) => {
  if (!weather) return null;

  if (weather.condition === 'sunny') {
    return (
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 86% 14%, rgba(253, 224, 71, 0.28) 0%, rgba(251, 191, 36, 0.10) 36%, transparent 68%)',
          }}
        />
      </div>
    );
  }

  if (weather.condition === 'rain' || weather.condition === 'storm') {
    const drops = [8, 16, 25, 34, 43, 52, 61, 70, 79, 88, 94];
    return (
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
        <div
          className={`absolute inset-0 ${
            weather.condition === 'storm'
              ? 'bg-gradient-to-b from-indigo-950/50 via-slate-900/22 to-slate-950/42'
              : 'bg-gradient-to-b from-sky-950/36 via-slate-900/16 to-slate-950/32'
          }`}
        />
        {drops.map((leftPct, idx) => (
          <span
            key={leftPct}
            style={{
              left: `${leftPct}%`,
              animationDelay: `${(idx % 5) * 0.22}s`,
              animationDuration: weather.condition === 'storm' ? '0.85s' : '1.15s',
            }}
            className="absolute -top-6 w-[1.5px] h-6 rounded-full bg-sky-200/70 animate-pet-weather-rain"
          />
        ))}
      </div>
    );
  }

  if (weather.condition === 'snow') {
    const flakes = [10, 20, 31, 42, 54, 65, 76, 87];
    return (
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-sky-200/18 via-transparent to-cyan-950/22" />
        {flakes.map((leftPct, idx) => (
          <span
            key={leftPct}
            style={{
              left: `${leftPct}%`,
              animationDelay: `${(idx % 4) * 0.75}s`,
            }}
            className="absolute -top-4 w-2 h-2 rounded-full bg-white/90 shadow-xs animate-pet-weather-snow"
          />
        ))}
      </div>
    );
  }

  if (weather.condition === 'clear_night') {
    return (
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-indigo-950/42 via-slate-950/15 to-slate-950/36" />
      </div>
    );
  }

  if (weather.condition === 'windy') {
    return (
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-cyan-900/12 via-transparent to-sky-900/16" />
        {[18, 34, 52].map((topPct, idx) => (
          <span
            key={topPct}
            style={{ top: `${topPct}%`, animationDelay: `${idx * 0.55}s` }}
            className="absolute left-0 w-24 h-[2px] rounded-full bg-sky-100/55 animate-pet-weather-wind"
          />
        ))}
      </div>
    );
  }

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-slate-700/20 via-transparent to-slate-950/24" />
      <div className="absolute top-4 left-10 w-24 h-7 rounded-full bg-white/25 blur-xs animate-pet-weather-cloud" />
      <div className="absolute top-7 right-12 w-28 h-8 rounded-full bg-white/20 blur-xs animate-pet-weather-cloud" />
    </div>
  );
};

const RoomAmbientEffects: React.FC<{
  kind: RoomAmbientEffectKind;
  lampGlow: { leftPct: number; topPct: number; color: string };
  lampOpacity: number;
  showSunbeams: boolean;
}> = ({ kind, lampGlow, lampOpacity, showSunbeams }) => {
  const motes = useMemo(
    () => [
      { left: '16%', top: '34%', delay: '0s', size: 4 },
      { left: '28%', top: '52%', delay: '1.8s', size: 3 },
      { left: '41%', top: '28%', delay: '3.2s', size: 4 },
      { left: '62%', top: '38%', delay: '2.1s', size: 3 },
      { left: '78%', top: '48%', delay: '4.4s', size: 4 },
      { left: '84%', top: '26%', delay: '5.5s', size: 3 },
    ],
    []
  );

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[8] overflow-hidden">
      {/* Diagonal warm sunbeam for sunlit daytime scenes */}
      {showSunbeams && (kind === 'sun_motes' || kind === 'botanical_breeze') && (
        <div
          className="absolute inset-0 opacity-45"
          style={{
            background:
              kind === 'sun_motes'
                ? 'linear-gradient(122deg, rgba(254,243,199,0.28) 6%, rgba(254,243,199,0.08) 28%, transparent 52%)'
                : 'linear-gradient(148deg, rgba(236,253,245,0.24) 8%, rgba(254,249,195,0.10) 32%, transparent 58%)',
          }}
        />
      )}

      {/* Subtle living lamp halo */}
      <div
        className="absolute -translate-x-1/2 -translate-y-1/2 w-40 h-40 rounded-full blur-2xl animate-pet-room-lamp"
        style={{
          left: `${lampGlow.leftPct}%`,
          top: `${lampGlow.topPct}%`,
          background: `radial-gradient(circle, ${lampGlow.color} 0%, transparent 70%)`,
          opacity: lampOpacity,
        }}
      />

      {/* Ambient floating dust motes / leaves / starlight */}
      {kind === 'starlight'
        ? motes.map((m, idx) => (
            <span
              key={idx}
              className="absolute rounded-full bg-amber-100/90 animate-pet-room-twinkle"
              style={{
                left: m.left,
                top: m.top,
                width: `${m.size + 1}px`,
                height: `${m.size + 1}px`,
                animationDelay: m.delay,
              }}
            />
          ))
        : motes.map((m, idx) => (
            <span
              key={idx}
              className={`absolute rounded-full animate-pet-room-mote ${
                kind === 'botanical_breeze'
                  ? 'bg-emerald-100/80'
                  : kind === 'library_lantern'
                  ? 'bg-amber-200/80'
                  : 'bg-amber-100/85'
              }`}
              style={{
                left: m.left,
                top: m.top,
                width: `${m.size}px`,
                height: `${m.size}px`,
                animationDelay: m.delay,
              }}
            />
          ))}
    </div>
  );
};

interface PetCompanionVisualProps {
  stage: PetStage;
  roomId: PetRoomId;
  costume: PetCostumeId | null;
  petName: string;
  mode?: 'compact' | 'sanctuary' | 'thumbnail';
  isReadyToEvolve?: boolean;
  reactionBurst?: boolean;
  sentiment?: PetSentimentIndicator | null;
  isSentimentReacting?: boolean;
  sentimentBurstKey?: number;
  weather?: PetWeatherData | null;
  feedEvent?: FeedRewardBurst | null;
  onTapPet?: () => void;
  onTapSentiment?: () => void;
  // Enhanced Study Room Diorama props (sanctuary mode only)
  canCycleRooms?: boolean;
  onCycleRoom?: (direction: -1 | 1) => void;
  onTapDeskHotspot?: () => void;
  onTapWeatherHotspot?: () => void;
  onTapSnackHotspot?: () => void;
  topRightSlot?: React.ReactNode;
  dialogueSlot?: React.ReactNode;
  roomLabel?: string;
  className?: string;
}

export const PetCompanionVisual: React.FC<PetCompanionVisualProps> = ({
  stage,
  roomId,
  costume,
  petName,
  mode = 'compact',
  isReadyToEvolve = false,
  reactionBurst = false,
  sentiment = null,
  isSentimentReacting = false,
  sentimentBurstKey = 0,
  weather = null,
  feedEvent = null,
  onTapPet,
  onTapSentiment,
  canCycleRooms = false,
  onCycleRoom,
  onTapDeskHotspot,
  onTapWeatherHotspot,
  onTapSnackHotspot,
  topRightSlot,
  dialogueSlot,
  roomLabel,
  className = '',
}) => {
  const [roomError, setRoomError] = useState(false);
  const [petError, setPetError] = useState(false);

  const layout = getRoomStageLayout(roomId);
  const lighting = useMemo(() => getTimeOfDayLighting(new Date().getHours()), []);
  const cutoutSrc = PET_STAGE_CUTOUTS[stage];
  const hasCutout = Boolean(cutoutSrc) && !petError;

  if (mode === 'thumbnail') {
    return (
      <div
        className={`relative aspect-square rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 ${className}`}
      >
        {!petError ? (
          <img
            src={PET_STAGE_IMAGES[stage]}
            alt={`${petName} 단계 ${stage}`}
            referrerPolicy="no-referrer"
            onError={() => setPetError(true)}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-indigo-500/20 to-amber-500/20 text-xs font-bold text-slate-600 dark:text-slate-300">
            Stage {stage}
          </div>
        )}
      </div>
    );
  }

  if (mode === 'compact') {
    return (
      <button
        type="button"
        onClick={onTapPet}
        aria-label={`${petName} 쓰다듬기`}
        className={`group relative w-24 h-24 sm:w-28 sm:h-28 rounded-2xl overflow-hidden border shrink-0 cursor-pointer transition-transform duration-200 motion-reduce:transition-none ${
          isReadyToEvolve
            ? 'border-amber-400 ring-2 ring-amber-400/40'
            : 'border-slate-200 dark:border-slate-700'
        } ${reactionBurst ? 'scale-105' : 'hover:scale-[1.02] active:scale-95'} ${className}`}
      >
        {!roomError ? (
          <img
            src={PET_ROOM_IMAGES[roomId]}
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
            onError={() => setRoomError(true)}
            className="absolute inset-0 w-full h-full object-cover opacity-55"
          />
        ) : (
          <div className={`absolute inset-0 bg-gradient-to-br ${ROOM_FALLBACK_BG[roomId]}`} />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/30 via-transparent to-white/10" />
        <div className="relative z-10 w-full h-full p-2 flex items-center justify-center">
          <div className="relative w-full h-full rounded-xl overflow-hidden border border-white/70 dark:border-slate-800/80 shadow-md bg-white/80 dark:bg-slate-900/80">
            {!petError ? (
              <img
                src={PET_STAGE_IMAGES[stage]}
                alt={`${petName} 학습 펫`}
                referrerPolicy="no-referrer"
                onError={() => setPetError(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-xs font-bold text-indigo-600">
                {petName}
              </div>
            )}
            <CostumeOverlaySvg costume={costume} stage={stage} />
            <WeatherPropOverlaySvg weather={weather} stage={stage} />
          </div>
          {weather && (
            <span
              aria-hidden="true"
              title={`${weather.locationName} ${weather.conditionLabelKo} ${weather.temperatureC}°C`}
              className="absolute bottom-1 right-1 z-20 px-1 py-0.5 rounded-md bg-slate-950/75 text-white text-[10px] font-mono-tabular leading-none"
            >
              {getWeatherEnvironmentMeta(weather).emoji}
            </span>
          )}
        </div>
      </button>
    );
  }

  // Sanctuary mode: expansive living storybook room diorama
  const auraColor = getPetAuraGlow(sentiment?.sentiment);

  return (
    <div
      data-testid="pet-room-stage"
      data-room-id={roomId}
      data-time-of-day={lighting.id}
      className={`relative w-full h-[300px] sm:h-[360px] lg:h-[395px] rounded-2xl sm:rounded-3xl overflow-hidden border border-slate-200/80 dark:border-slate-800 bg-slate-950 shadow-xl ${className}`}
    >
      {/* Room Illustrated Backdrop */}
      {!roomError ? (
        <img
          src={PET_ROOM_IMAGES[roomId]}
          alt={roomLabel ? `${roomLabel} 배경` : '루미의 학습 방 배경'}
          referrerPolicy="no-referrer"
          onError={() => setRoomError(true)}
          className="absolute inset-0 w-full h-full object-cover transition-opacity duration-300"
        />
      ) : (
        <div className={`absolute inset-0 bg-gradient-to-br ${ROOM_FALLBACK_BG[roomId]}`} />
      )}

      {/* Time-of-Day Subtle Lighting Layer */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[5]"
        style={{ background: lighting.overlayGradient }}
      />

      {/* Living Room Ambient Motes / Sunbeams / Lamp Glow */}
      <RoomAmbientEffects
        kind={layout.ambientKind}
        lampGlow={layout.lampGlow}
        lampOpacity={lighting.lampGlowOpacity}
        showSunbeams={lighting.showSunbeams}
      />

      {/* Subtle Bottom Scrim for Docked Dialogue Legibility */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[9] bg-gradient-to-t from-slate-950/75 via-slate-950/10 to-slate-950/25"
      />

      {/* Weather Atmosphere Particles */}
      <WeatherAtmosphereOverlay weather={weather} />

      {/* Top Overlay Bar: Room Label + Weather (Left) | Time-of-Day + Ambience (Right) */}
      <div className="absolute top-3 left-3 right-3 z-30 flex items-start justify-between gap-2 pointer-events-none">
        <div className="flex flex-col items-start gap-1.5 min-w-0 pointer-events-auto">
          {roomLabel && (
            <div className="px-2.5 py-1 rounded-xl bg-slate-950/55 backdrop-blur-sm border border-white/15 text-[11px] font-semibold text-white/95 flex items-center gap-1.5 max-w-full">
              <span className="truncate">{roomLabel}</span>
              <span aria-hidden="true" className="text-white/40">·</span>
              <span className="text-amber-200/95 shrink-0">{lighting.labelKo}</span>
            </div>
          )}

          {weather && (() => {
            const wMeta = getWeatherEnvironmentMeta(weather);
            return (
              <button
                type="button"
                onClick={onTapWeatherHotspot}
                data-testid="pet-weather-hud"
                title="날씨 연동 설정 열기 및 새로고침"
                className="flex items-center gap-1.5 rounded-xl bg-slate-950/55 hover:bg-slate-950/75 backdrop-blur-sm px-2.5 py-1 text-[11px] text-white/95 border border-white/15 max-w-[260px] transition-colors cursor-pointer"
              >
                <span aria-hidden="true" className="text-sm leading-none shrink-0">
                  {wMeta.emoji}
                </span>
                <span className="font-mono-tabular tabular-nums font-semibold truncate">
                  {weather.temperatureC}°C · {weather.locationName} · {wMeta.propLabelKo}
                </span>
              </button>
            );
          })()}
        </div>

        {topRightSlot && <div className="pointer-events-auto shrink-0">{topRightSlot}</div>}
      </div>

      {/* Unlocked Room Quick Switcher Arrows */}
      {canCycleRooms && onCycleRoom && (
        <>
          <button
            type="button"
            onClick={() => onCycleRoom(-1)}
            aria-label="이전 방으로 이동"
            className="absolute left-2.5 top-1/2 -translate-y-1/2 z-30 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-slate-950/45 hover:bg-slate-950/75 border border-white/20 text-white flex items-center justify-center backdrop-blur-sm transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => onCycleRoom(1)}
            aria-label="다음 방으로 이동"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 z-30 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-slate-950/45 hover:bg-slate-950/75 border border-white/20 text-white flex items-center justify-center backdrop-blur-sm transition-colors cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </>
      )}

      {/* Interactive Room Object Hotspots (Hidden gently on tiny mobile to avoid crowding) */}
      {onTapDeskHotspot && (
        <button
          type="button"
          onClick={onTapDeskHotspot}
          aria-label={layout.deskHotspot.labelKo}
          style={{ left: `${layout.deskHotspot.leftPct}%`, top: `${layout.deskHotspot.topPct}%` }}
          className="hidden sm:inline-flex absolute -translate-x-1/2 -translate-y-1/2 z-20 items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-950/45 hover:bg-indigo-600/85 border border-white/25 text-white text-[11px] font-semibold backdrop-blur-sm opacity-80 hover:opacity-100 transition-all duration-150 cursor-pointer shadow-md"
        >
          <Timer className="w-3.5 h-3.5 text-amber-200" />
          <span className="whitespace-nowrap">{layout.deskHotspot.labelKo}</span>
        </button>
      )}

      {onTapWeatherHotspot && !weather && (
        <button
          type="button"
          onClick={onTapWeatherHotspot}
          aria-label={layout.windowHotspot.labelKo}
          style={{ left: `${layout.windowHotspot.leftPct}%`, top: `${layout.windowHotspot.topPct}%` }}
          className="hidden sm:inline-flex absolute -translate-x-1/2 -translate-y-1/2 z-20 items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-950/45 hover:bg-sky-600/85 border border-white/25 text-white text-[11px] font-semibold backdrop-blur-sm opacity-75 hover:opacity-100 transition-all duration-150 cursor-pointer shadow-md"
        >
          <CloudSun className="w-3.5 h-3.5 text-sky-200" />
          <span className="whitespace-nowrap">{layout.windowHotspot.labelKo}</span>
        </button>
      )}

      {onTapSnackHotspot && (
        <button
          type="button"
          onClick={onTapSnackHotspot}
          aria-label={layout.snackHotspot.labelKo}
          style={{ left: `${layout.snackHotspot.leftPct}%`, top: `${layout.snackHotspot.topPct}%` }}
          className="hidden sm:inline-flex absolute -translate-x-1/2 -translate-y-1/2 z-20 items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-950/45 hover:bg-amber-600/85 border border-white/25 text-white text-[11px] font-semibold backdrop-blur-sm opacity-80 hover:opacity-100 transition-all duration-150 cursor-pointer shadow-md"
        >
          <Cookie className="w-3.5 h-3.5 text-amber-200" />
          <span className="whitespace-nowrap">{layout.snackHotspot.labelKo}</span>
        </button>
      )}

      {/* Lumi Placed Directly Inside the Room on the Rug / Cushion */}
      <div
        className="absolute z-20 flex items-end justify-center -translate-x-1/2"
        style={{
          left: `${stage === 1 ? layout.eggAnchor.leftPct : layout.petAnchor.leftPct}%`,
          bottom: `${
            dialogueSlot
              ? (stage === 1 ? layout.eggAnchor.bottomPct : layout.petAnchor.bottomPct) + 7
              : stage === 1
              ? layout.eggAnchor.bottomPct
              : layout.petAnchor.bottomPct
          }%`,
          height: `${stage === 1 ? 42 : layout.petAnchor.heightPct}%`,
        }}
      >
        <div className="relative h-full flex items-end justify-center">
          {/* Grounded elliptical contact shadow on the room rug */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-1.5 left-1/2 -translate-x-1/2 h-4 sm:h-5 rounded-full bg-slate-950/45 blur-[5px]"
            style={{ width: stage === 1 ? '82%' : `${layout.petAnchor.shadowWidthPct}%` }}
          />

          {/* Soft behind-character warm halo for clean separation from dark & bright rooms */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 m-auto w-[115%] h-[92%] rounded-full blur-2xl opacity-75"
            style={{
              background: isReadyToEvolve
                ? 'radial-gradient(circle, rgba(251,191,36,0.62) 0%, transparent 68%)'
                : `radial-gradient(circle, ${auraColor} 0%, transparent 68%)`,
            }}
          />

          {/* Expanding Reward Ripple Ring When Fed */}
          {feedEvent && (
            <div
              key={`feed-ring-${feedEvent.key}`}
              aria-hidden="true"
              className={`pointer-events-none absolute left-1/2 top-1/2 w-[94%] h-[94%] rounded-full border-2 animate-pet-feed-ring ${
                feedEvent.intensity === 'deluxe'
                  ? 'border-amber-300 bg-amber-300/20 shadow-[0_0_28px_rgba(251,191,36,0.55)]'
                  : 'border-emerald-300 bg-emerald-300/15 shadow-[0_0_20px_rgba(52,211,153,0.45)]'
              }`}
            />
          )}

          <button
            type="button"
            onClick={onTapPet}
            aria-label={`${petName} 쓰다듬고 응원 듣기`}
            className={`relative h-full aspect-square flex items-end justify-center cursor-pointer transition-transform duration-200 motion-reduce:transition-none focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-300/80 rounded-3xl ${
              isSentimentReacting && (sentiment?.sentiment === 'bored' || sentiment?.sentiment === 'hungry')
                ? 'scale-100'
                : isSentimentReacting &&
                  (sentiment?.sentiment === 'ecstatic' || sentiment?.sentiment === 'focused')
                ? 'scale-105'
                : isSentimentReacting &&
                  (sentiment?.sentiment === 'happy' || sentiment?.sentiment === 'proud')
                ? '-translate-y-2.5 scale-105'
                : reactionBurst
                ? 'scale-105 -translate-y-1'
                : 'hover:scale-[1.03] active:scale-95'
            }`}
          >
            <div
              key={feedEvent ? `munch-${feedEvent.key}` : 'munch-idle'}
              className={`relative h-full w-full flex items-end justify-center ${
                feedEvent ? 'animate-pet-feed-munch' : ''
              }`}
            >
              {hasCutout && cutoutSrc ? (
                <div className="relative h-full w-full flex items-end justify-center animate-pet-idle-breath">
                  <img
                    src={cutoutSrc}
                    alt={`${petName} (Stage ${stage})`}
                    referrerPolicy="no-referrer"
                    onError={() => setPetError(true)}
                    className="h-full w-full object-contain drop-shadow-[0_10px_14px_rgba(15,23,42,0.42)] select-none"
                  />
                  <CostumeOverlaySvg costume={costume} stage={stage} isCutout />
                  <WeatherPropOverlaySvg weather={weather} stage={stage} isCutout />
                </div>
              ) : (
                <div className="relative h-full w-full flex items-center justify-center">
                  <div
                    className={`relative h-[86%] aspect-square rounded-full overflow-hidden border-[3px] shadow-2xl bg-amber-50 ${
                      isReadyToEvolve ? 'border-amber-300 ring-4 ring-amber-300/45' : 'border-amber-100/95'
                    }`}
                  >
                    {!petError ? (
                      <img
                        src={PET_STAGE_IMAGES[stage]}
                        alt={`${petName} (Stage ${stage})`}
                        referrerPolicy="no-referrer"
                        onError={() => setPetError(true)}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-amber-50 text-sm font-bold text-slate-800">
                        {petName}
                      </div>
                    )}
                  </div>
                  <CostumeOverlaySvg costume={costume} stage={stage} />
                  <WeatherPropOverlaySvg weather={weather} stage={stage} />
                </div>
              )}
            </div>
          </button>

          {/* Choreographed Treat Toss Arc, Particle Burst & Exact Reward Callout */}
          {feedEvent && (
            <div
              key={`feed-fx-${feedEvent.key}`}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-40"
            >
              {/* Arcing treat flying toward Lumi */}
              <span
                className="absolute left-1/2 top-[48%] -ml-4 -mt-4 text-3xl sm:text-4xl drop-shadow-[0_8px_12px_rgba(15,23,42,0.45)] animate-pet-treat-toss"
              >
                {feedEvent.kind === 'special' ? '🍲' : '🍪'}
              </span>

              {/* Deterministic radial sparkle/crumb/heart burst */}
              {FEED_BURST_PARTICLES[feedEvent.intensity].map((p) => (
                <span
                  key={p.id}
                  style={
                    {
                      '--dx': `${p.dxPx}px`,
                      '--dy': `${p.dyPx}px`,
                      '--p-scale': String(p.scale),
                      animationDelay: `${p.delayMs}ms`,
                    } as React.CSSProperties
                  }
                  className="absolute left-1/2 top-[42%] -ml-2.5 -mt-2.5 text-lg sm:text-xl leading-none opacity-0 drop-shadow-sm animate-pet-feed-particle"
                >
                  {p.glyph}
                </span>
              ))}

              {/* Floating exact reward callout */}
              <div
                data-testid="pet-feed-reward-popup"
                data-intensity={feedEvent.intensity}
                className={`absolute left-1/2 -top-12 sm:-top-14 px-3 py-1.5 rounded-2xl border shadow-xl backdrop-blur-md text-center whitespace-nowrap animate-pet-reward-float ${
                  feedEvent.intensity === 'deluxe'
                    ? 'bg-amber-950/90 border-amber-300/90 text-amber-100 shadow-amber-500/30'
                    : 'bg-emerald-950/90 border-emerald-300/85 text-emerald-50 shadow-emerald-500/25'
                }`}
              >
                <div className="text-xs sm:text-[13px] font-extrabold tracking-tight flex items-center justify-center gap-1">
                  <span>{feedEvent.intensity === 'deluxe' ? '✨' : '🍪'}</span>
                  <span>
                    {feedEvent.hitFull
                      ? `포만감 100% 가득!${
                          feedEvent.actualFullnessDelta > 0
                            ? ` (+${feedEvent.actualFullnessDelta}%)`
                            : ''
                        }`
                      : feedEvent.actualFullnessDelta > 0
                      ? `포만감 +${feedEvent.actualFullnessDelta}%`
                      : '배가 든든해요!'}
                  </span>
                </div>
                {(feedEvent.bondGain > 0 || feedEvent.expGain > 0) && (
                  <div className="text-[10px] font-mono-tabular tabular-nums font-semibold opacity-90">
                    친밀도 +{feedEvent.bondGain} · EXP +{feedEvent.expGain}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Interactive Sentiment Speech Chip Floating Beside Lumi */}
          {sentiment && (() => {
            const isAlertSentiment = sentiment.sentiment === 'bored' || sentiment.sentiment === 'hungry';
            const isSparkleSentiment = sentiment.sentiment === 'ecstatic';
            const isFocusedSentiment = sentiment.sentiment === 'focused';
            const isJumpSentiment = sentiment.sentiment === 'happy' || sentiment.sentiment === 'proud';

            const reactionAnimClass = isSentimentReacting
              ? isAlertSentiment
                ? 'animate-pet-react-red-alert'
                : isSparkleSentiment
                ? 'animate-pet-react-sparkle'
                : isJumpSentiment
                ? 'animate-pet-react-jump'
                : 'animate-pet-react-hop'
              : '';

            const bubbleColorClass =
              isSentimentReacting && isAlertSentiment
                ? 'bg-rose-600 dark:bg-rose-600 border-rose-400 text-white ring-4 ring-rose-500/40'
                : isSentimentReacting && isSparkleSentiment
                ? 'bg-amber-50 dark:bg-amber-950/95 border-amber-400 text-amber-900 dark:text-amber-100 ring-4 ring-amber-400/45'
                : isSentimentReacting && isFocusedSentiment
                ? 'bg-indigo-600 dark:bg-indigo-600 border-indigo-400 text-white ring-4 ring-indigo-400/45'
                : isSentimentReacting && isJumpSentiment
                ? 'bg-emerald-50 dark:bg-emerald-950/95 border-emerald-400 text-emerald-900 dark:text-emerald-100 ring-4 ring-emerald-400/40'
                : SENTIMENT_BUBBLE_STYLES[sentiment.tone];

            const activeEmoji =
              isSentimentReacting && sentiment.sentiment === 'bored'
                ? '💢'
                : isSentimentReacting && sentiment.sentiment === 'hungry'
                ? '🍽️'
                : sentiment.emoji;

            const burstGlyph = isAlertSentiment
              ? '❗'
              : isFocusedSentiment
              ? '🎯'
              : sentiment.sentiment === 'proud'
              ? '🔥'
              : sentiment.sentiment === 'happy'
              ? '🎉'
              : sentiment.sentiment === 'curious'
              ? '💡'
              : '✨';

            return (
              <div
                data-testid="pet-sentiment-indicator"
                data-sentiment={sentiment.sentiment}
                data-reacting={isSentimentReacting ? 'true' : 'false'}
                className="absolute left-[76%] sm:left-[86%] -top-2 sm:top-0 z-30 flex flex-col items-start"
              >
                {isSentimentReacting && (
                  <span
                    key={`burst-${sentimentBurstKey}`}
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-5 right-1 flex items-center gap-1 text-sm font-bold animate-pet-burst-float"
                  >
                    {isSparkleSentiment ? (
                      <Sparkles className="w-4 h-4 text-amber-300 drop-shadow" />
                    ) : (
                      <span>{burstGlyph}</span>
                    )}
                  </span>
                )}
                <button
                  key={`bubble-${sentimentBurstKey}`}
                  type="button"
                  onClick={onTapSentiment}
                  title={sentiment.detail}
                  aria-label={`${petName} 학습 감정 상태: ${sentiment.shortLabel} (${sentiment.detail})`}
                  className={`flex items-center gap-1.5 rounded-2xl border px-2.5 py-1.5 shadow-lg backdrop-blur-xs transition-colors duration-200 motion-reduce:transition-none hover:scale-105 active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 cursor-pointer max-w-[126px] sm:max-w-[176px] whitespace-nowrap ${bubbleColorClass} ${reactionAnimClass}`}
                >
                  <span className="text-base leading-none shrink-0" aria-hidden="true">
                    {activeEmoji}
                  </span>
                  <span className="text-[11px] sm:text-xs font-bold truncate">
                    {sentiment.shortLabel}
                  </span>
                </button>
              </div>
            );
          })()}
        </div>
      </div>

      {/* Docked Storybook Dialogue Bar Along Lower Room Edge */}
      {dialogueSlot && (
        <div className="absolute bottom-3 left-3 right-3 z-30">{dialogueSlot}</div>
      )}
    </div>
  );
};

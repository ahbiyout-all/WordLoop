import React, { useEffect, useMemo, useRef, useState } from 'react';
import { speechService } from '../services/speechService';
import {
  computeBatonBounceDurationSec,
  computeBatonHighlightTransitionMs,
  tokenizeTextForBaton,
} from '../utils/speechBatonUtils';

interface ReadingBatonIndicatorProps {
  combinedPace?: number;
  compact?: boolean;
}

export const ReadingBatonIndicator: React.FC<ReadingBatonIndicatorProps> = ({
  combinedPace = 1.0,
  compact = false,
}) => {
  const bounceSec = computeBatonBounceDurationSec(combinedPace, 1.0);
  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none absolute left-1/2 -translate-x-1/2 z-20 flex flex-col items-center select-none motion-safe:animate-bounce ${
        compact ? '-top-4' : '-top-5'
      }`}
      style={{ animationDuration: `${bounceSec.toFixed(2)}s` }}
    >
      <svg
        width={compact ? '13' : '16'}
        height={compact ? '15' : '18'}
        viewBox="0 0 16 18"
        fill="none"
        className="drop-shadow-[0_1px_2px_rgba(0,0,0,0.35)]"
      >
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
        <circle cx="8" cy="11" r="2.2" fill="#10B981" stroke="#FFFFFF" strokeWidth="1" />
        <path d="M8 17L5.3 13H10.7L8 17Z" fill="#10B981" />
      </svg>
    </span>
  );
};

interface BatonMatchSnapshot {
  isActive: boolean;
  wordIndex: number | null;
  rate: number;
  batonPace: number;
}

const IDLE_SNAPSHOT: BatonMatchSnapshot = {
  isActive: false,
  wordIndex: null,
  rate: 0.9,
  batonPace: 1.0,
};

/**
 * High-performance hook that subscribes to speechService baton updates and
 * ONLY triggers React re-renders for the single component whose sourceId/text matches.
 */
export function useSpeechBatonMatch(
  sourceIds: string[],
  text: string,
  fallbackMatchByText: boolean = false,
  disabled: boolean = false
): BatonMatchSnapshot {
  const [snapshot, setSnapshot] = useState<BatonMatchSnapshot>(IDLE_SNAPSHOT);
  const prevRef = useRef<BatonMatchSnapshot>(IDLE_SNAPSHOT);
  const sourceKey = sourceIds.join('\u0000');

  useEffect(() => {
    if (disabled || !text) {
      if (prevRef.current.isActive) {
        prevRef.current = IDLE_SNAPSHOT;
        setSnapshot(IDLE_SNAPSHOT);
      }
      return;
    }

    const idSet = new Set(sourceIds.filter(Boolean));
    const unsubscribe = speechService.subscribe((state) => {
      const baton = state.baton;
      const matches =
        baton.isSpeaking &&
        ((baton.sourceId !== null && idSet.has(baton.sourceId)) ||
          (fallbackMatchByText && baton.text === text));

      if (!matches) {
        if (prevRef.current.isActive) {
          prevRef.current = IDLE_SNAPSHOT;
          setSnapshot(IDLE_SNAPSHOT);
        }
        return;
      }

      const nextRate = baton.rate || state.settings.speed || 0.9;
      const nextPace = baton.batonPace || state.settings.batonPace || 1.0;
      const nextWordIdx = baton.wordIndex;
      const prev = prevRef.current;

      if (
        !prev.isActive ||
        prev.wordIndex !== nextWordIdx ||
        Math.abs(prev.rate - nextRate) >= 0.01 ||
        Math.abs(prev.batonPace - nextPace) >= 0.01
      ) {
        const nextSnap: BatonMatchSnapshot = {
          isActive: true,
          wordIndex: nextWordIdx,
          rate: nextRate,
          batonPace: nextPace,
        };
        prevRef.current = nextSnap;
        setSnapshot(nextSnap);
      }
    });

    return () => unsubscribe();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sourceKey, text, fallbackMatchByText, disabled]);

  return snapshot;
}

export interface BatonTrackedTextProps {
  text: string;
  sourceIds?: string[];
  fallbackMatchByText?: boolean;
  quoteWrap?: boolean;
  surface?: 'auto' | 'dark' | 'emerald';
  compact?: boolean;
  singleLine?: boolean;
  className?: string;
  activeWordClassName?: string;
  pastWordClassName?: string;
  upcomingWordClassName?: string;
  onWordClick?: (charIndex: number, wordIdx: number, e: React.MouseEvent) => void;
  wordClickTitle?: string;
  externalWordIndex?: number | null;
  externalRate?: number;
  externalBatonPace?: number;
  autoScrollContainerRef?: React.RefObject<HTMLElement | null>;
}

export const BatonTrackedText: React.FC<BatonTrackedTextProps> = ({
  text,
  sourceIds = [],
  fallbackMatchByText = false,
  quoteWrap = false,
  surface = 'auto',
  compact = false,
  singleLine = false,
  className = '',
  activeWordClassName,
  pastWordClassName,
  upcomingWordClassName,
  onWordClick,
  wordClickTitle = '이 단어부터 이어 듣기',
  externalWordIndex,
  externalRate,
  externalBatonPace,
  autoScrollContainerRef,
}) => {
  const isControlled = externalWordIndex !== undefined;
  const subscribed = useSpeechBatonMatch(
    sourceIds,
    text,
    fallbackMatchByText,
    isControlled
  );

  const isTracking = isControlled
    ? externalWordIndex !== null && externalWordIndex !== undefined
    : subscribed.isActive;
  const activeWordIndex = isControlled
    ? (externalWordIndex ?? null)
    : subscribed.wordIndex;
  const effectiveRate = externalRate ?? subscribed.rate;
  const effectiveBatonPace = externalBatonPace ?? subscribed.batonPace;

  const tokens = useMemo(() => {
    if (!isTracking) return null;
    return tokenizeTextForBaton(text);
  }, [isTracking, text]);

  const activeWordRef = useRef<HTMLSpanElement | null>(null);

  // Keep active word and floating baton visible inside scrollable containers (vertical & horizontal)
  useEffect(() => {
    if (!isTracking || activeWordIndex === null) return;
    const container = autoScrollContainerRef?.current;
    const wordEl = activeWordRef.current;
    if (!container || !wordEl) return;

    const cRect = container.getBoundingClientRect();
    const wRect = wordEl.getBoundingClientRect();
    const topMargin = compact ? 36 : 44;
    const bottomMargin = compact ? 20 : 28;
    const horizMargin = 24;

    let deltaTop = 0;
    let deltaLeft = 0;

    if (wRect.top < cRect.top + topMargin) {
      deltaTop = wRect.top - (cRect.top + topMargin);
    } else if (wRect.bottom > cRect.bottom - bottomMargin) {
      deltaTop = wRect.bottom - (cRect.bottom - bottomMargin);
    }

    if (wRect.left < cRect.left + horizMargin) {
      deltaLeft = wRect.left - (cRect.left + horizMargin);
    } else if (wRect.right > cRect.right - horizMargin) {
      deltaLeft = wRect.right - (cRect.right - horizMargin);
    }

    if (deltaTop !== 0 || deltaLeft !== 0) {
      const fastPace = effectiveRate * effectiveBatonPace >= 1.2;
      container.scrollBy({
        top: deltaTop,
        left: deltaLeft,
        behavior: fastPace ? 'auto' : 'smooth',
      });
    }
  }, [isTracking, activeWordIndex, autoScrollContainerRef, compact, effectiveRate, effectiveBatonPace]);

  const combinedPace = effectiveRate * effectiveBatonPace;
  const wordTransitionMs = computeBatonHighlightTransitionMs(
    effectiveRate,
    effectiveBatonPace
  );

  const defaultActiveCls =
    activeWordClassName ??
    (surface === 'emerald'
      ? 'px-1 -mx-0.5 bg-amber-300/90 text-slate-950 font-bold ring-1 ring-white/80'
      : surface === 'dark'
      ? 'px-1 -mx-0.5 bg-amber-400/30 text-amber-100 font-bold ring-1 ring-amber-400/80'
      : 'px-1 -mx-0.5 bg-amber-300/65 dark:bg-amber-400/30 text-slate-950 dark:text-amber-100 font-bold ring-1 ring-amber-500/80');

  const defaultPastCls =
    pastWordClassName ??
    (surface === 'emerald' || surface === 'dark'
      ? 'text-white'
      : 'text-slate-900 dark:text-white');

  const defaultUpcomingCls =
    upcomingWordClassName ??
    (surface === 'emerald'
      ? 'text-emerald-100/90'
      : surface === 'dark'
      ? 'text-slate-300'
      : 'text-slate-600 dark:text-slate-300');

  if (!isTracking || !tokens) {
    return (
      <span className={`${className} ${singleLine ? 'whitespace-nowrap inline-block' : ''}`}>
        {quoteWrap ? `"${text}"` : text}
      </span>
    );
  }

  return (
    <span
      className={`${className} ${
        singleLine
          ? 'inline-block whitespace-nowrap pt-3.5'
          : compact
          ? 'leading-[1.95] pt-2.5 inline-block'
          : 'leading-[2.05] pt-3 inline-block'
      }`}
    >
      {quoteWrap && '"'}
      {tokens.map((tok, idx) => {
        if (tok.wordIdx === null) {
          return <React.Fragment key={idx}>{tok.text}</React.Fragment>;
        }
        const isActiveWord = tok.wordIdx === activeWordIndex;
        const isPastWord =
          activeWordIndex !== null && tok.wordIdx < activeWordIndex;

        return (
          <span
            key={idx}
            ref={isActiveWord ? activeWordRef : undefined}
            onClick={
              onWordClick
                ? (e) => {
                    e.stopPropagation();
                    onWordClick(tok.start, tok.wordIdx!, e);
                  }
                : undefined
            }
            title={onWordClick ? wordClickTitle : undefined}
            style={{ transitionDuration: `${wordTransitionMs}ms` }}
            className={`relative inline-block rounded-md transition-colors ${
              onWordClick ? 'cursor-pointer' : ''
            } ${
              isActiveWord
                ? defaultActiveCls
                : isPastWord
                ? defaultPastCls
                : defaultUpcomingCls
            }`}
          >
            {isActiveWord && (
              <ReadingBatonIndicator
                combinedPace={combinedPace}
                compact={compact}
              />
            )}
            {tok.text}
          </span>
        );
      })}
      {quoteWrap && '"'}
    </span>
  );
};

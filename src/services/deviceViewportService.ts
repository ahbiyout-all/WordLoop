import { useEffect, useState } from 'react';

export type DeviceViewportTier =
  | 'compact-phone'
  | 'phone'
  | 'phablet'
  | 'tablet'
  | 'desktop';

export interface DeviceViewportMetrics {
  width: number;
  height: number;
  visualHeight: number;
  screenWidth: number;
  screenHeight: number;
  deviceTier: DeviceViewportTier;
  orientation: 'portrait' | 'landscape';
  isMobile: boolean;
  isKeyboardOpen: boolean;
  isAndroid: boolean;
  isIos: boolean;
  isStandaloneApp: boolean;
  fontScale: number;
  safeTop: number;
  safeBottom: number;
  safeLeft: number;
  safeRight: number;
  bottomNavHeight: number;
}

const DEFAULT_METRICS: DeviceViewportMetrics = {
  width: 1280,
  height: 800,
  visualHeight: 800,
  screenWidth: 1280,
  screenHeight: 800,
  deviceTier: 'desktop',
  orientation: 'landscape',
  isMobile: false,
  isKeyboardOpen: false,
  isAndroid: false,
  isIos: false,
  isStandaloneApp: false,
  fontScale: 1,
  safeTop: 0,
  safeBottom: 0,
  safeLeft: 0,
  safeRight: 0,
  bottomNavHeight: 0,
};

let probeEl: HTMLDivElement | null = null;
let currentMetrics: DeviceViewportMetrics = { ...DEFAULT_METRICS };
let isInitialized = false;
let rafId: number | null = null;
const baselineHeightByOrientation: Record<'portrait' | 'landscape', number> = {
  portrait: 0,
  landscape: 0,
};
const listeners = new Set<(m: DeviceViewportMetrics) => void>();

function isEditableElementFocused(): boolean {
  if (typeof document === 'undefined') return false;
  const active = document.activeElement;
  if (!(active instanceof HTMLElement)) return false;
  if (active.isContentEditable) return true;
  if (active.tagName === 'TEXTAREA' || active.tagName === 'SELECT') return true;
  if (active.tagName === 'INPUT') {
    const inputType = (active as HTMLInputElement).type?.toLowerCase() || 'text';
    return !['button', 'checkbox', 'color', 'file', 'hidden', 'image', 'radio', 'range', 'reset', 'submit'].includes(
      inputType
    );
  }
  return false;
}

function ensureProbeElement(): HTMLDivElement | null {
  if (typeof document === 'undefined' || !document.documentElement) return null;
  if (probeEl && probeEl.isConnected) return probeEl;

  const el = document.createElement('div');
  el.setAttribute('aria-hidden', 'true');
  el.style.cssText = [
    'position: fixed',
    'top: 0',
    'left: 0',
    'width: 0',
    'height: 0',
    'visibility: hidden',
    'pointer-events: none',
    'padding-top: env(safe-area-inset-top, 0px)',
    'padding-bottom: env(safe-area-inset-bottom, 0px)',
    'padding-left: env(safe-area-inset-left, 0px)',
    'padding-right: env(safe-area-inset-right, 0px)',
    'z-index: -1',
  ].join(';');

  (document.body || document.documentElement).appendChild(el);
  probeEl = el;
  return probeEl;
}

function readCssPx(val: string): number {
  const n = parseFloat(val);
  return Number.isFinite(n) && n > 0 ? n : 0;
}

function detectDeviceTier(width: number): DeviceViewportTier {
  if (width < 375) return 'compact-phone';
  if (width < 480) return 'phone';
  if (width < 768) return 'phablet';
  if (width < 1024) return 'tablet';
  return 'desktop';
}

function computeFluidFontScale(width: number, visualHeight: number): number {
  if (width >= 768) return 1;
  // Scale down smoothly for ultra-compact phones (320px~375px) without going below 0.875 (14px base)
  let widthScale = 1;
  if (width < 385) {
    widthScale = Math.max(0.875, Math.min(1, width / 390));
  }
  // Slightly tighten typography on very short mobile screens / landscape phones
  let heightScale = 1;
  if (visualHeight < 620) {
    heightScale = Math.max(0.89, visualHeight / 640);
  }
  return Number(Math.min(widthScale, heightScale).toFixed(4));
}

export function measureAndApplyViewportMetrics(): DeviceViewportMetrics {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return DEFAULT_METRICS;
  }

  const vv = window.visualViewport;
  const width = Math.max(240, vv?.width || window.innerWidth || document.documentElement.clientWidth || 390);
  const layoutHeight = window.innerHeight || document.documentElement.clientHeight || 844;
  const visualHeight = Math.max(280, vv?.height || layoutHeight);
  const screenWidth = window.screen?.width || width;
  const screenHeight = window.screen?.height || layoutHeight;

  const deviceTier = detectDeviceTier(width);
  const isMobile = width < 768;
  const isEditableFocused = isEditableElementFocused();
  // Use current screen orientation or stored baseline so shrinking visualHeight doesn't falsely flip portrait->landscape
  const orientation: 'portrait' | 'landscape' =
    typeof window.matchMedia === 'function' && window.matchMedia('(orientation: landscape)').matches
      ? 'landscape'
      : visualHeight >= width
        ? 'portrait'
        : 'landscape';

  const maxObservedHeight = Math.max(layoutHeight, visualHeight);
  if (!isEditableFocused || maxObservedHeight > baselineHeightByOrientation[orientation]) {
    baselineHeightByOrientation[orientation] = Math.max(
      baselineHeightByOrientation[orientation],
      maxObservedHeight
    );
  }
  const orientationBaseline = baselineHeightByOrientation[orientation] || maxObservedHeight;

  const ua = typeof navigator !== 'undefined' ? navigator.userAgent || '' : '';
  const isAndroid = /Android/i.test(ua);
  const isIos = /iPhone|iPad|iPod/i.test(ua);
  const isCapacitorNative = Boolean((window as unknown as { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor?.isNativePlatform?.());
  const isAndroidWebView = isAndroid && (/;\s*wv\)/i.test(ua) || isCapacitorNative);
  const isStandaloneDisplay =
    typeof window.matchMedia === 'function' &&
    (window.matchMedia('(display-mode: standalone)').matches ||
      window.matchMedia('(display-mode: fullscreen)').matches ||
      Boolean((navigator as unknown as { standalone?: boolean }).standalone));
  const isStandaloneApp = isCapacitorNative || isAndroidWebView || isStandaloneDisplay;

  // Detect virtual software keyboard open on mobile (supports both resize-visual-only AND resizes-content/Keyboard.resize=body)
  const heightDelta = layoutHeight - visualHeight;
  const baselineDrop = orientationBaseline - visualHeight;
  const isKeyboardOpen =
    isMobile && (heightDelta > 135 || (isEditableFocused && baselineDrop > 135));

  // Probe real OS/browser CSS env(safe-area-inset-*)
  let safeTop = 0;
  let safeBottom = 0;
  let safeLeft = 0;
  let safeRight = 0;

  try {
    const probe = ensureProbeElement();
    if (probe) {
      const style = window.getComputedStyle(probe);
      safeTop = readCssPx(style.paddingTop);
      safeBottom = readCssPx(style.paddingBottom);
      safeLeft = readCssPx(style.paddingLeft);
      safeRight = readCssPx(style.paddingRight);
    }
  } catch {}

  // Include visualViewport.offsetTop if a browser chrome/cutout shifted the visual frame
  if (vv && typeof vv.offsetTop === 'number' && vv.offsetTop > 0 && isMobile) {
    safeTop = Math.max(safeTop, Math.min(64, vv.offsetTop));
  }

  // Android WebView / APK / Standalone PWA edge-to-edge fallback (covers both phones & Android tablets)
  if (isStandaloneApp && isAndroid) {
    if (safeTop === 0) {
      safeTop = orientation === 'portrait' ? 28 : 20;
    }
    if (safeBottom === 0 && !isKeyboardOpen) {
      safeBottom = 16;
    }
  }

  // Hide mobile bottom tab clearance when virtual keyboard is open so inputs remain unobstructed
  const bottomNavHeight = isMobile && !isKeyboardOpen ? 56 : 0;
  const effectiveSafeBottom = isKeyboardOpen ? 0 : Math.round(safeBottom);
  const effectiveHeightForTypography = isKeyboardOpen
    ? Math.max(visualHeight, orientationBaseline)
    : visualHeight;
  const fontScale = computeFluidFontScale(width, effectiveHeightForTypography);

  const next: DeviceViewportMetrics = {
    width: Math.round(width),
    height: Math.round(layoutHeight),
    visualHeight: Math.round(visualHeight),
    screenWidth: Math.round(screenWidth),
    screenHeight: Math.round(screenHeight),
    deviceTier,
    orientation,
    isMobile,
    isKeyboardOpen,
    isAndroid,
    isIos,
    isStandaloneApp,
    fontScale,
    safeTop: Math.round(safeTop),
    safeBottom: effectiveSafeBottom,
    safeLeft: Math.round(safeLeft),
    safeRight: Math.round(safeRight),
    bottomNavHeight,
  };

  currentMetrics = next;

  const root = document.documentElement;
  const s = root.style;
  s.setProperty('--wl-vw', `${next.width}px`);
  s.setProperty('--wl-vvh', `${next.visualHeight}px`);
  s.setProperty('--wl-font-scale', String(next.fontScale));
  s.setProperty('--wl-safe-top', `${next.safeTop}px`);
  s.setProperty('--wl-safe-bottom', `${next.safeBottom}px`);
  s.setProperty('--wl-safe-left', `${next.safeLeft}px`);
  s.setProperty('--wl-safe-right', `${next.safeRight}px`);
  s.setProperty('--wl-bottom-nav-h', `${next.bottomNavHeight}px`);
  s.setProperty('--wl-bottom-clearance', `${next.bottomNavHeight + next.safeBottom}px`);

  root.dataset.deviceTier = next.deviceTier;
  root.dataset.orientation = next.orientation;
  root.dataset.mobileKeyboard = next.isKeyboardOpen ? 'open' : 'closed';
  root.dataset.standaloneApp = next.isStandaloneApp ? 'true' : 'false';

  listeners.forEach((cb) => {
    try {
      cb(next);
    } catch {}
  });

  return next;
}

function scheduleMeasure(): void {
  if (typeof window === 'undefined') return;
  if (rafId !== null) return;
  rafId = window.requestAnimationFrame(() => {
    rafId = null;
    measureAndApplyViewportMetrics();
  });
}

export function initDeviceViewportCalibration(): () => void {
  if (typeof window === 'undefined') return () => {};
  measureAndApplyViewportMetrics();

  if (isInitialized) return () => {};
  isInitialized = true;

  window.addEventListener('resize', scheduleMeasure, { passive: true });
  window.addEventListener('orientationchange', scheduleMeasure, { passive: true });
  window.addEventListener('focusin', scheduleMeasure, { passive: true });
  window.addEventListener('focusout', scheduleMeasure, { passive: true });
  window.visualViewport?.addEventListener('resize', scheduleMeasure, { passive: true });
  window.visualViewport?.addEventListener('scroll', scheduleMeasure, { passive: true });

  // Re-probe once DOM finishes readyState transitions so body probe element exists
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', scheduleMeasure, { once: true });
  }

  return () => {
    window.removeEventListener('resize', scheduleMeasure);
    window.removeEventListener('orientationchange', scheduleMeasure);
    window.removeEventListener('focusin', scheduleMeasure);
    window.removeEventListener('focusout', scheduleMeasure);
    window.visualViewport?.removeEventListener('resize', scheduleMeasure);
    window.visualViewport?.removeEventListener('scroll', scheduleMeasure);
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
    baselineHeightByOrientation.portrait = 0;
    baselineHeightByOrientation.landscape = 0;
    isInitialized = false;
  };
}

export function setAudioPlayerBarHeight(heightPx: number): void {
  if (typeof document === 'undefined') return;
  const safePx = Math.max(0, Math.round(heightPx));
  document.documentElement.style.setProperty('--wl-audio-bar-h', `${safePx}px`);
}

export function getCurrentViewportMetrics(): DeviceViewportMetrics {
  return currentMetrics;
}

export function useDeviceViewport(): DeviceViewportMetrics {
  const [metrics, setMetrics] = useState<DeviceViewportMetrics>(() => {
    if (!isInitialized && typeof window !== 'undefined') {
      return measureAndApplyViewportMetrics();
    }
    return currentMetrics;
  });

  useEffect(() => {
    initDeviceViewportCalibration();
    setMetrics(currentMetrics);
    listeners.add(setMetrics);
    return () => {
      listeners.delete(setMetrics);
    };
  }, []);

  return metrics;
}

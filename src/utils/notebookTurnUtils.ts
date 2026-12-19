/**
 * Pure physics, spring solver, rubber-band tension, and multi-layered lighting/shadow helpers
 * for the full-screen 3D paper notebook flashcard turner.
 */

export type PageTurnDirection = 'next' | 'prev' | 'stay';

export interface SpringState {
  value: number;
  velocity: number;
}

export interface SpringStepResult extends SpringState {
  settled: boolean;
}

export interface SpringConfig {
  stiffness: number;
  damping: number;
  mass?: number;
  precision?: number;
  velocityThreshold?: number;
}

export interface PageLightingMetrics {
  /** Primary Y-axis hinge angle in degrees (-180..0) */
  leafRotateDeg: number;
  /** Subtle perspective z-lift scale (1..1.034) peaking mid-flip */
  leafLiftScale: number;
  /** Slight vertical corner peel tilt around X axis (-2.2..2.2 deg) based on grab Y */
  leafCurlTiltX: number;
  /** Cast shadow opacity falling from the turning leaf onto the underlying page */
  castShadowOpacity: number;
  /** Moving cast shadow gradient edge stop (%) tracking the lifted leaf */
  castShadowEdgePct: number;
  /** Ambient darkening on the front face as it turns away from the overhead desk lamp */
  frontShadeOpacity: number;
  /** Warm specular highlight glint rolling across the curving front paper arc */
  frontSpecularOpacity: number;
  /** Moving highlight band center (%) across the front face */
  frontSpecularCenterPct: number;
  /** Ambient darkening on the reverse side of the turned page */
  backShadeOpacity: number;
  /** Deeper left-gutter ambient occlusion right beside the spiral coils */
  spineGutterOpacity: number;
  /** Dynamic drop shadow blur (px) underneath the lifting page edge */
  leafEdgeShadowBlurPx: number;
}

/** Crisp commit spring (slight natural settle, zero rubbery oscillation). */
export const NOTEBOOK_COMMIT_SPRING: SpringConfig = {
  stiffness: 195,
  damping: 23,
  mass: 1,
  precision: 0.0025,
  velocityThreshold: 0.02,
};

/** Taut snap-back spring when a drag gesture is released before the commit threshold. */
export const NOTEBOOK_CANCEL_SPRING: SpringConfig = {
  stiffness: 290,
  damping: 29,
  mass: 1,
  precision: 0.0025,
  velocityThreshold: 0.02,
};

/** Clamp a card index safely within [0, total - 1] (returns 0 when total <= 0). */
export function clampPageIndex(index: number, total: number): number {
  if (!Number.isFinite(total) || total <= 0) return 0;
  const maxIdx = Math.floor(total) - 1;
  if (!Number.isFinite(index)) return 0;
  return Math.max(0, Math.min(maxIdx, Math.floor(index)));
}

/**
 * Map horizontal pointer drag distance to normalized turn progress in [-1, 1].
 * Negative progress drags the right edge left (flip forward / next word).
 * Positive progress pulls the previous page back from the left (flip backward / previous word).
 */
export function computePageTurnProgress(deltaX: number, pageWidth: number): number {
  if (!Number.isFinite(deltaX) || !Number.isFinite(pageWidth) || pageWidth <= 0) return 0;
  const raw = deltaX / Math.max(180, pageWidth * 0.82);
  return Math.max(-1, Math.min(1, raw));
}

/**
 * Apply physical hyperbolic rubber-band resistance when attempting to turn past the first/last page.
 * Returns a gentle bounded tilt in [0, maxPull] (e.g. maxPull = 0.08 ≈ 14deg against the spine).
 */
export function computeRubberBandResistance(
  rawMagnitude: number,
  maxPull: number = 0.085
): number {
  if (!Number.isFinite(rawMagnitude) || rawMagnitude <= 0 || maxPull <= 0) return 0;
  const clamped = Math.min(2, rawMagnitude);
  return maxPull * (1 - 1 / (1 + clamped * 1.8));
}

/**
 * Decide whether a released drag gesture should commit a page turn or settle back.
 * Supports both distance threshold (22% of page width) and fast flick velocity (> 0.42 px/ms).
 */
export function shouldCommitPageTurn(
  deltaX: number,
  velocityPxPerMs: number,
  pageWidth: number,
  canGoNext: boolean,
  canGoPrev: boolean
): PageTurnDirection {
  const safeWidth = Math.max(180, Number.isFinite(pageWidth) ? pageWidth : 360);
  const distanceThreshold = Math.min(130, safeWidth * 0.22);
  const velocityThreshold = 0.42;

  const isFlickLeft = velocityPxPerMs < -velocityThreshold && deltaX < -24;
  const isDragLeft = deltaX < -distanceThreshold;
  if ((isFlickLeft || isDragLeft) && canGoNext) {
    return 'next';
  }

  const isFlickRight = velocityPxPerMs > velocityThreshold && deltaX > 24;
  const isDragRight = deltaX > distanceThreshold;
  if ((isFlickRight || isDragRight) && canGoPrev) {
    return 'prev';
  }

  return 'stay';
}

/**
 * Calculate how many visible stacked paper edge layers to show behind the active page (0..4).
 */
export function getPaperStackDepth(remainingAfterCurrent: number): number {
  if (!Number.isFinite(remainingAfterCurrent) || remainingAfterCurrent <= 0) return 0;
  if (remainingAfterCurrent === 1) return 1;
  if (remainingAfterCurrent <= 4) return 2;
  if (remainingAfterCurrent <= 20) return 3;
  return 4;
}

/**
 * Advance a damped harmonic oscillator spring one frame using semi-implicit Euler integration.
 * Clamps dt <= 0.032s so background tab pauses never cause unstable overshoot.
 */
export function stepPageSpring(
  current: SpringState,
  target: number,
  dtSeconds: number,
  config: SpringConfig = NOTEBOOK_COMMIT_SPRING
): SpringStepResult {
  const dt = Math.max(0.001, Math.min(0.032, Number.isFinite(dtSeconds) ? dtSeconds : 0.016));
  const mass = Math.max(0.25, config.mass ?? 1);
  const precision = config.precision ?? 0.0025;
  const velThreshold = config.velocityThreshold ?? 0.02;

  const displacement = current.value - target;
  const springForce = -config.stiffness * displacement;
  const dampingForce = -config.damping * current.velocity;
  const acceleration = (springForce + dampingForce) / mass;

  const nextVelocity = current.velocity + acceleration * dt;
  const nextValue = current.value + nextVelocity * dt;

  if (Math.abs(nextValue - target) <= precision && Math.abs(nextVelocity) <= velThreshold) {
    return {
      value: target,
      velocity: 0,
      settled: true,
    };
  }

  return {
    value: nextValue,
    velocity: nextVelocity,
    settled: false,
  };
}

/**
 * Compute physically-inspired multi-layer lighting, moving cast shadows, specular glint,
 * corner peel tilt, and perspective lift for the turning paper leaf.
 *
 * @param progress Normalized flip progress (0 = flat on right, 1 = flipped flat onto left).
 *                 May slightly overshoot past 1 or below 0 during spring settle.
 * @param direction 'next' flips current sheet leftward; 'prev' brings previous sheet rightward.
 * @param grabOffsetY Normalized vertical grab position in [-1 (top edge), 1 (bottom edge)].
 */
export function computePageLighting(
  progress: number,
  direction: 'next' | 'prev',
  grabOffsetY: number = 0
): PageLightingMetrics {
  const raw = Number.isFinite(progress) ? progress : 0;
  // Softly bound visual angle slightly past 0/1 to allow authentic tactile spring settle
  const eased = Math.max(-0.04, Math.min(1.03, raw));
  const clamped = Math.max(0, Math.min(1, raw));

  const leafRotateDeg =
    direction === 'next' ? -eased * 180 : -(1 - eased) * 180;

  const angleRad = (Math.abs(leafRotateDeg) * Math.PI) / 180;
  const sinAngle = Math.sin(Math.min(Math.PI, Math.max(0, angleRad)));
  const cosAngle = Math.cos(Math.min(Math.PI, Math.max(0, angleRad)));

  // Apparent leaf X edge position projected across the page width (0 = spine, 100 = right edge)
  const projectedEdgePct = Math.max(0, Math.min(100, ((cosAngle + 1) / 2) * 100));

  // Corner peel tilt around X axis peaks mid-flip when holding near top or bottom corner
  const safeGrabY = Math.max(-1, Math.min(1, Number.isFinite(grabOffsetY) ? grabOffsetY : 0));
  const leafCurlTiltX = Number((safeGrabY * sinAngle * 2.2).toFixed(2));

  // Gentle z-lift scale gives tangible weight as paper rises toward the overhead desk lamp
  const leafLiftScale = Number((1 + sinAngle * 0.034).toFixed(4));

  // Dynamic shadow cast by the elevated page sweeps horizontally following projectedEdgePct
  const castShadowOpacity = Number((sinAngle * 0.56).toFixed(3));
  const castShadowEdgePct = Number(
    Math.max(14, Math.min(92, projectedEdgePct * 0.86 + 10)).toFixed(1)
  );

  // Front face grazing shade deepens as the page rotates past ~30° away from the light
  const frontProgress = Math.abs(leafRotateDeg) / 180; // 0 = flat right, 0.5 = vertical, 1 = flat left
  const frontShadeOpacity = Number((Math.max(0, Math.min(1, frontProgress * 2)) * 0.44).toFixed(3));

  // Delicate warm highlight band rolls across the curving front face around 20°–65°
  const glintCurve = Math.max(0, Math.sin(Math.min(Math.PI, frontProgress * Math.PI * 1.45)));
  const frontSpecularOpacity = Number((glintCurve * 0.24).toFixed(3));
  const frontSpecularCenterPct = Number(Math.max(12, Math.min(88, 72 - frontProgress * 76)).toFixed(1));

  // Reverse face stays shaded while steep near spine, brightening cleanly as it lands flat left
  const backShadeOpacity = Number((Math.max(0, 1 - Math.max(0, (frontProgress - 0.5) * 2)) * 0.36).toFixed(3));

  // Left gutter AO deepens slightly right beside the metallic rings when page lifts off the stack
  const spineGutterOpacity = Number((0.18 + sinAngle * 0.22).toFixed(3));

  // Leaf drop shadow blur grows as paper lifts highest off the desk
  const leafEdgeShadowBlurPx = Math.round(12 + sinAngle * 34);

  return {
    leafRotateDeg: Number(leafRotateDeg.toFixed(2)),
    leafLiftScale,
    leafCurlTiltX,
    castShadowOpacity,
    castShadowEdgePct,
    frontShadeOpacity,
    frontSpecularOpacity,
    frontSpecularCenterPct,
    backShadeOpacity,
    spineGutterOpacity,
    leafEdgeShadowBlurPx,
  };
}

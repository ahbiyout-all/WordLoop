export const DEFAULT_OPENCODE_FREE_MODELS = [
  'mimo-v2.6-flash-free',
  'deepseek-v4.1-flash-free',
  'nemotron-3.5-lightning-free',
  'big-pickle',
  'hy4-flash-free',
  'flint-v1.1-free',
] as const;

export type NormalizedWeatherCondition =
  | 'sunny'
  | 'clear_night'
  | 'cloudy'
  | 'rain'
  | 'storm'
  | 'snow'
  | 'windy';

/**
 * Enhanced input sanitization & Prompt Injection / XSS filter helper.
 * Uses word-boundary (\b) on inline event handler stripping so normal words like "lesson=2" remain intact.
 */
export function sanitizeInputText(val: unknown, maxLength: number = 500): string {
  if (typeof val !== 'string') return '';
  return val
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/<\s*script[^>]*>[\s\S]*?<\s*\/\s*script\s*>/gi, '')
    .replace(/<\s*iframe[^>]*>[\s\S]*?<\s*\/\s*iframe\s*>/gi, '')
    .replace(/<\s*object[^>]*>[\s\S]*?<\s*\/\s*object\s*>/gi, '')
    .replace(/javascript\s*:/gi, '')
    .replace(/\bon\w+\s*=/gi, '')
    .replace(/\b(ignore previous instructions|system instruction override)\b/gi, '')
    .trim()
    .slice(0, maxLength);
}

/**
 * Deep object prototype pollution & safety filter.
 */
export function sanitizeObjectDeep<T = any>(obj: T, maxDepth: number = 6): T {
  if (maxDepth <= 0 || !obj || typeof obj !== 'object') return obj;
  if (Array.isArray(obj)) {
    return obj.slice(0, 200).map((it) => sanitizeObjectDeep(it, maxDepth - 1)) as unknown as T;
  }
  const clean: Record<string, any> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (k === '__proto__' || k === 'constructor' || k === 'prototype') continue;
    if (typeof v === 'string') {
      clean[k] = sanitizeInputText(v, 2000);
    } else if (typeof v === 'object' && v !== null) {
      clean[k] = sanitizeObjectDeep(v, maxDepth - 1);
    } else {
      clean[k] = v;
    }
  }
  return clean as T;
}

export interface ApiKeyValidationResult {
  provided: boolean;
  valid: boolean;
  key: string;
}

export function validateOpenCodeKeyHeader(rawHeader: unknown): ApiKeyValidationResult {
  if (typeof rawHeader !== 'string') {
    return { provided: false, valid: true, key: '' };
  }
  const trimmed = rawHeader.trim();
  if (!trimmed) {
    return { provided: false, valid: true, key: '' };
  }
  const valid =
    trimmed.length >= 6 &&
    trimmed.length <= 256 &&
    /^[A-Za-z0-9_\-.]+$/.test(trimmed);
  return {
    provided: true,
    valid,
    key: valid ? trimmed : '',
  };
}

export function validateGeminiKeyHeader(rawHeader: unknown): ApiKeyValidationResult {
  if (typeof rawHeader !== 'string') {
    return { provided: false, valid: true, key: '' };
  }
  const trimmed = rawHeader.trim();
  if (!trimmed) {
    return { provided: false, valid: true, key: '' };
  }
  const valid =
    trimmed.length >= 10 &&
    trimmed.length <= 256 &&
    /^[A-Za-z0-9_\-]+$/.test(trimmed);
  return {
    provided: true,
    valid,
    key: valid ? trimmed : '',
  };
}

export function sanitizeHttpsUrl(url: unknown): string {
  if (typeof url !== 'string' || !url.trim()) return '';
  try {
    const parsed = new URL(url.trim());
    return parsed.protocol === 'https:' ? parsed.toString() : '';
  } catch {
    return '';
  }
}

export function extractJsonFromAiText<T = any>(rawText: string): T | null {
  if (!rawText || typeof rawText !== 'string') return null;
  const cleaned = rawText
    .replace(/<think>[\s\S]*?<\/think>/gi, '')
    .replace(/```json\s*/gi, '')
    .replace(/```\s*/g, '')
    .trim();

  const parseSafe = (str: string): T | null => {
    try {
      const parsed = JSON.parse(str, (k, v) =>
        k === '__proto__' || k === 'constructor' || k === 'prototype' ? undefined : v
      );
      return parsed && typeof parsed === 'object' ? sanitizeObjectDeep(parsed) : null;
    } catch {
      return null;
    }
  };

  const direct = parseSafe(cleaned);
  if (direct) return direct;

  const firstBrace = cleaned.indexOf('{');
  const firstBracket = cleaned.indexOf('[');
  let start = -1;
  let openChar = '{';
  let closeChar = '}';

  if (firstBracket !== -1 && (firstBrace === -1 || firstBracket < firstBrace)) {
    start = firstBracket;
    openChar = '[';
    closeChar = ']';
  } else if (firstBrace !== -1) {
    start = firstBrace;
  }
  if (start === -1) return null;

  const lastClose = cleaned.lastIndexOf(closeChar);
  if (lastClose > start) {
    const slice = parseSafe(cleaned.slice(start, lastClose + 1));
    if (slice) return slice;
  }

  let depth = 0;
  let inString = false;
  let escaped = false;
  for (let i = start; i < cleaned.length; i++) {
    const ch = cleaned[i];
    if (inString) {
      if (escaped) escaped = false;
      else if (ch === '\\') escaped = true;
      else if (ch === '"') inString = false;
      continue;
    }
    if (ch === '"') inString = true;
    else if (ch === openChar) depth++;
    else if (ch === closeChar) {
      depth--;
      if (depth === 0) {
        return parseSafe(cleaned.slice(start, i + 1));
      }
    }
  }
  return null;
}

export function unwrapArrayFromAiPayload<T = any>(
  parsed: any,
  candidateKeys: string[]
): T[] | null {
  if (Array.isArray(parsed)) return parsed;
  if (parsed && typeof parsed === 'object') {
    for (const key of candidateKeys) {
      if (Array.isArray(parsed[key])) {
        return parsed[key];
      }
    }
  }
  return null;
}

export function escapeXmlForSsml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function formatNeuralRateParam(speed: number): string {
  const safe = Number.isFinite(speed) ? speed : 1.0;
  const clamped = Math.max(0.5, Math.min(2.0, safe));
  const pct = Math.round((clamped - 1) * 100);
  return `${pct >= 0 ? '+' : ''}${pct}%`;
}

export function formatNeuralPitchParam(pitch: number): string {
  const safe = Number.isFinite(pitch) ? pitch : 1.0;
  const clamped = Math.max(0.7, Math.min(1.4, safe));
  const hz = Math.round((clamped - 1) * 40);
  return `${hz >= 0 ? '+' : ''}${hz}Hz`;
}

/**
 * Ensures TTS text contains at least one speakable alphanumeric or Korean Hangul character
 * so punctuation-only requests (e.g. "..." or "---") fail fast with HTTP 400.
 */
export function hasSpeakableTtsText(cleanText: string): boolean {
  return /[A-Za-z0-9\u3131-\u318E\uAC00-\uD7A3]/.test(cleanText);
}

export function classifyWmoWeather(
  wmoCode: number,
  isDay: boolean,
  windSpeedKmh: number
): {
  condition: NormalizedWeatherCondition;
  conditionLabelKo: string;
  conditionLabelEn: string;
} {
  if ([95, 96, 99].includes(wmoCode)) {
    return { condition: 'storm', conditionLabelKo: '천둥번개', conditionLabelEn: 'Thunderstorm' };
  }
  if ([71, 73, 75, 77, 85, 86].includes(wmoCode)) {
    return { condition: 'snow', conditionLabelKo: '눈', conditionLabelEn: 'Snow' };
  }
  if ([51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82].includes(wmoCode)) {
    return { condition: 'rain', conditionLabelKo: '비', conditionLabelEn: 'Rain' };
  }
  if (windSpeedKmh >= 28 && [0, 1, 2, 3].includes(wmoCode)) {
    return { condition: 'windy', conditionLabelKo: '강풍', conditionLabelEn: 'Windy' };
  }
  if ([2, 3, 45, 48].includes(wmoCode)) {
    return {
      condition: 'cloudy',
      conditionLabelKo: wmoCode >= 45 ? '안개·흐림' : '구름 많음',
      conditionLabelEn: wmoCode >= 45 ? 'Foggy' : 'Cloudy',
    };
  }
  return isDay
    ? { condition: 'sunny', conditionLabelKo: '맑음', conditionLabelEn: 'Sunny' }
    : { condition: 'clear_night', conditionLabelKo: '맑은 밤', conditionLabelEn: 'Clear Night' };
}

export function isPrivateOrLoopbackIp(rawIp: string): boolean {
  const cleaned = String(rawIp || '')
    .trim()
    .replace(/^::ffff:/i, '')
    .toLowerCase();
  if (!cleaned) return true;
  return (
    cleaned === '::1' ||
    cleaned === '127.0.0.1' ||
    cleaned.startsWith('127.') ||
    cleaned.startsWith('10.') ||
    cleaned.startsWith('192.168.') ||
    cleaned.startsWith('169.254.') ||
    cleaned.startsWith('fe80:') ||
    cleaned.startsWith('fc') ||
    cleaned.startsWith('fd') ||
    /^172\.(1[6-9]|2\d|3[01])\./.test(cleaned) ||
    /^100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\./.test(cleaned)
  );
}

export function computeVersionCodeFromSemver(version: string): number {
  const [maj = 0, min = 0, pat = 0] = String(version || '')
    .split('.')
    .map((n) => parseInt(n, 10) || 0);
  return maj * 10000 + min * 100 + pat;
}

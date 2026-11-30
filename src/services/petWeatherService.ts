export type PetWeatherCondition =
  | 'sunny'
  | 'clear_night'
  | 'cloudy'
  | 'rain'
  | 'storm'
  | 'snow'
  | 'windy';

export type PetWeatherPropType =
  | 'sunglasses'
  | 'umbrella'
  | 'snow_gear'
  | 'lantern'
  | 'windbreaker'
  | 'none';

export interface PetWeatherData {
  condition: PetWeatherCondition;
  conditionLabelKo: string;
  conditionLabelEn: string;
  wmoCode: number;
  temperatureC: number;
  apparentTemperatureC: number;
  humidity: number;
  windSpeedKmh: number;
  precipitationMm: number;
  isDay: boolean;
  locationName: string;
  latitude: number;
  longitude: number;
  timezone: string;
  fetchedAt: string;
  source: 'open-meteo';
  locationMethod: 'gps' | 'manual' | 'ip' | 'default';
}

export interface PetWeatherSearchResult {
  id: string;
  name: string;
  admin1: string;
  country: string;
  latitude: number;
  longitude: number;
  label: string;
}

export interface PetWeatherSyncPrefs {
  enabled: boolean;
  mode: 'auto' | 'manual';
  manualLocation?: {
    label: string;
    latitude: number;
    longitude: number;
  } | null;
}

export interface PetWeatherEnvironmentMeta {
  condition: PetWeatherCondition;
  emoji: string;
  propType: PetWeatherPropType;
  propLabelKo: string;
  atmosphereLabelKo: string;
  moodDelta: number;
  moodEffectTextKo: string;
  badgeTone: 'amber' | 'sky' | 'indigo' | 'slate' | 'cyan';
}

export const PET_WEATHER_CACHE_KEY = 'wordloop_pet_weather_cache_v1';
export const PET_WEATHER_PREFS_KEY = 'wordloop_pet_weather_prefs_v1';
export const PET_WEATHER_UPDATED_EVENT = 'wordloop:pet-weather-updated';
const WEATHER_CLIENT_TTL_MS = 15 * 60 * 1000;

export function loadWeatherPrefs(): PetWeatherSyncPrefs {
  if (typeof window === 'undefined') {
    return { enabled: true, mode: 'auto', manualLocation: null };
  }
  try {
    const raw = window.localStorage.getItem(PET_WEATHER_PREFS_KEY);
    if (!raw) return { enabled: true, mode: 'auto', manualLocation: null };
    const parsed = JSON.parse(raw) as Partial<PetWeatherSyncPrefs>;
    const manualLocation =
      parsed.manualLocation &&
      typeof parsed.manualLocation.label === 'string' &&
      Number.isFinite(parsed.manualLocation.latitude) &&
      Number.isFinite(parsed.manualLocation.longitude)
        ? {
            label: parsed.manualLocation.label,
            latitude: Number(parsed.manualLocation.latitude),
            longitude: Number(parsed.manualLocation.longitude),
          }
        : null;
    return {
      enabled: parsed.enabled !== false,
      mode: parsed.mode === 'manual' && manualLocation ? 'manual' : 'auto',
      manualLocation,
    };
  } catch {
    return { enabled: true, mode: 'auto', manualLocation: null };
  }
}

export function saveWeatherPrefs(prefs: PetWeatherSyncPrefs): PetWeatherSyncPrefs {
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(PET_WEATHER_PREFS_KEY, JSON.stringify(prefs));
    } catch {}
  }
  return prefs;
}

export function loadCachedWeather(allowStale: boolean = false): PetWeatherData | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(PET_WEATHER_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PetWeatherData;
    if (!parsed || typeof parsed.condition !== 'string' || typeof parsed.temperatureC !== 'number') {
      return null;
    }
    if (!allowStale) {
      const age = Date.now() - new Date(parsed.fetchedAt).getTime();
      if (!Number.isFinite(age) || age > WEATHER_CLIENT_TTL_MS) {
        return null;
      }
    }
    return parsed;
  } catch {
    return null;
  }
}

export function saveCachedWeather(weather: PetWeatherData): PetWeatherData {
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(PET_WEATHER_CACHE_KEY, JSON.stringify(weather));
      window.dispatchEvent(new CustomEvent(PET_WEATHER_UPDATED_EVENT, { detail: weather }));
    } catch {}
  }
  return weather;
}

export function getWeatherEnvironmentMeta(weather: PetWeatherData): PetWeatherEnvironmentMeta {
  switch (weather.condition) {
    case 'sunny':
      return {
        condition: 'sunny',
        emoji: '☀️',
        propType: 'sunglasses',
        propLabelKo: '선글라스 착용',
        atmosphereLabelKo: '따스한 햇살 무드',
        moodDelta: 5,
        moodEffectTextKo: '맑은 햇살 에너지 · 기분 +5',
        badgeTone: 'amber',
      };
    case 'clear_night':
      return {
        condition: 'clear_night',
        emoji: '🌙',
        propType: 'lantern',
        propLabelKo: '별빛 랜턴 점등',
        atmosphereLabelKo: '고즈넉한 야경 무드',
        moodDelta: 2,
        moodEffectTextKo: '차분한 밤 집중 · 기분 +2',
        badgeTone: 'indigo',
      };
    case 'rain':
      return {
        condition: 'rain',
        emoji: '🌧️',
        propType: 'umbrella',
        propLabelKo: '우산 펼침',
        atmosphereLabelKo: '빗소리 아지트',
        moodDelta: -4,
        moodEffectTextKo: '우산 실내 대피 · 포근함 필요 (-4)',
        badgeTone: 'sky',
      };
    case 'storm':
      return {
        condition: 'storm',
        emoji: '⛈️',
        propType: 'umbrella',
        propLabelKo: '폭풍 우산 보호',
        atmosphereLabelKo: '천둥번개 쉼터',
        moodDelta: -6,
        moodEffectTextKo: '천둥번개 주의 · 실내 응원 필요 (-6)',
        badgeTone: 'indigo',
      };
    case 'snow':
      return {
        condition: 'snow',
        emoji: '❄️',
        propType: 'snow_gear',
        propLabelKo: '눈꽃 털모자',
        atmosphereLabelKo: '눈 내리는 창가',
        moodDelta: 4,
        moodEffectTextKo: '첫눈 설렘 버프 · 기분 +4',
        badgeTone: 'cyan',
      };
    case 'windy':
      return {
        condition: 'windy',
        emoji: '💨',
        propType: 'windbreaker',
        propLabelKo: '바람 리본',
        atmosphereLabelKo: '산들·강풍 주의',
        moodDelta: -2,
        moodEffectTextKo: '강풍 창문 닫기 · 기분 -2',
        badgeTone: 'slate',
      };
    case 'cloudy':
    default:
      return {
        condition: 'cloudy',
        emoji: '☁️',
        propType: 'none',
        propLabelKo: '포근한 구름창',
        atmosphereLabelKo: '부드러운 흐림',
        moodDelta: 0,
        moodEffectTextKo: '안정적인 실내 학습 날씨',
        badgeTone: 'slate',
      };
  }
}

function classifyWmoClient(
  wmoCode: number,
  isDay: boolean,
  windSpeedKmh: number
): {
  condition: PetWeatherCondition;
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

function getBrowserCoordinates(timeoutMs: number = 4200): Promise<{ lat: number; lon: number } | null> {
  if (typeof navigator === 'undefined' || !navigator.geolocation) {
    return Promise.resolve(null);
  }
  return new Promise((resolve) => {
    let settled = false;
    const timer = window.setTimeout(() => {
      if (!settled) {
        settled = true;
        resolve(null);
      }
    }, timeoutMs);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        if (settled) return;
        settled = true;
        window.clearTimeout(timer);
        resolve({
          lat: pos.coords.latitude,
          lon: pos.coords.longitude,
        });
      },
      () => {
        if (settled) return;
        settled = true;
        window.clearTimeout(timer);
        resolve(null);
      },
      {
        enableHighAccuracy: false,
        timeout: timeoutMs,
        maximumAge: 10 * 60 * 1000,
      }
    );
  });
}

async function fetchDirectOpenMeteoFallback(params: {
  lat?: number;
  lon?: number;
  label?: string;
}): Promise<PetWeatherData> {
  const lat = Number.isFinite(params.lat) ? Number(params.lat) : 37.5665;
  const lon = Number.isFinite(params.lon) ? Number(params.lon) : 126.978;
  const locationMethod: PetWeatherData['locationMethod'] = params.label
    ? 'manual'
    : Number.isFinite(params.lat)
    ? 'gps'
    : 'default';

  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,apparent_temperature,relative_humidity_2m,is_day,precipitation,rain,showers,snowfall,weather_code,wind_speed_10m&timezone=auto`;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error('날씨 API 응답을 받아오지 못했습니다.');
  }
  const data = (await res.json()) as { current?: any; timezone?: string };
  const cur = data.current;
  if (!cur || typeof cur.temperature_2m !== 'number') {
    throw new Error('올바르지 않은 날씨 응답입니다.');
  }
  const wmoCode = Number(cur.weather_code ?? 0);
  const isDay = Number(cur.is_day ?? 1) === 1;
  const windSpeedKmh = Math.round(Number(cur.wind_speed_10m ?? 0));
  const classified = classifyWmoClient(wmoCode, isDay, windSpeedKmh);

  return {
    condition: classified.condition,
    conditionLabelKo: classified.conditionLabelKo,
    conditionLabelEn: classified.conditionLabelEn,
    wmoCode,
    temperatureC: Math.round(Number(cur.temperature_2m)),
    apparentTemperatureC: Math.round(Number(cur.apparent_temperature ?? cur.temperature_2m)),
    humidity: Math.round(Number(cur.relative_humidity_2m ?? 50)),
    windSpeedKmh,
    precipitationMm: Number(cur.precipitation ?? 0),
    isDay,
    locationName: params.label || '서울',
    latitude: Number(lat.toFixed(4)),
    longitude: Number(lon.toFixed(4)),
    timezone: typeof data.timezone === 'string' ? data.timezone : 'auto',
    fetchedAt: new Date().toISOString(),
    source: 'open-meteo',
    locationMethod,
  };
}

export async function syncLocalWeather(options?: {
  forceRefresh?: boolean;
  allowBrowserGeo?: boolean;
}): Promise<{
  weather: PetWeatherData | null;
  error?: string;
  usedCache?: boolean;
}> {
  const prefs = loadWeatherPrefs();
  if (!prefs.enabled) {
    return { weather: null };
  }

  if (!options?.forceRefresh) {
    const cached = loadCachedWeather(false);
    if (cached) {
      return { weather: cached, usedCache: true };
    }
  }

  let lat: number | undefined;
  let lon: number | undefined;
  let label: string | undefined;

  if (prefs.mode === 'manual' && prefs.manualLocation) {
    lat = prefs.manualLocation.latitude;
    lon = prefs.manualLocation.longitude;
    label = prefs.manualLocation.label;
  } else if (options?.allowBrowserGeo !== false) {
    const coords = await getBrowserCoordinates(4000);
    if (coords) {
      lat = coords.lat;
      lon = coords.lon;
    }
  }

  const query = new URLSearchParams();
  if (Number.isFinite(lat) && Number.isFinite(lon)) {
    query.set('lat', String(lat));
    query.set('lon', String(lon));
  }
  if (label) {
    query.set('label', label);
  }
  const endpoint = query.toString() ? `/api/weather?${query.toString()}` : '/api/weather';

  try {
    const res = await fetch(endpoint);
    if (res.ok) {
      const json = (await res.json()) as { success?: boolean; weather?: PetWeatherData; error?: string };
      if (json.success && json.weather) {
        return { weather: saveCachedWeather(json.weather) };
      }
    }
    // Static/Electron fallback without Express server
    const direct = await fetchDirectOpenMeteoFallback({ lat, lon, label });
    return { weather: saveCachedWeather(direct) };
  } catch {
    try {
      const direct = await fetchDirectOpenMeteoFallback({ lat, lon, label });
      return { weather: saveCachedWeather(direct) };
    } catch {
      const stale = loadCachedWeather(true);
      if (stale) {
        return {
          weather: stale,
          usedCache: true,
          error: '네트워크 연결이 불안정하여 마지막으로 동기화된 날씨를 표시합니다.',
        };
      }
      return {
        weather: null,
        error: '실시간 날씨 정보를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.',
      };
    }
  }
}

export async function searchWeatherLocations(query: string): Promise<PetWeatherSearchResult[]> {
  const q = query.trim();
  if (!q) return [];
  try {
    const res = await fetch(`/api/weather/search?q=${encodeURIComponent(q)}`);
    if (res.ok) {
      const json = (await res.json()) as { results?: PetWeatherSearchResult[] };
      if (Array.isArray(json.results)) {
        return json.results;
      }
    }
  } catch {
    // Fall back to direct geocoding below
  }

  try {
    const res = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=6&language=ko&format=json`
    );
    if (!res.ok) return [];
    const geoJson = (await res.json()) as { results?: any[] };
    return Array.isArray(geoJson.results)
      ? geoJson.results.map((r) => ({
          id: String(r.id || `${r.latitude}_${r.longitude}`),
          name: String(r.name || ''),
          admin1: typeof r.admin1 === 'string' ? r.admin1 : '',
          country: typeof r.country === 'string' ? r.country : '',
          latitude: Number(r.latitude),
          longitude: Number(r.longitude),
          label: [r.name, r.admin1, r.country].filter(Boolean).slice(0, 2).join(', '),
        }))
      : [];
  } catch {
    return [];
  }
}

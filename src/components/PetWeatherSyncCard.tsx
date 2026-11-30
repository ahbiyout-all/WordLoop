import React, { useState } from 'react';
import {
  CloudSun,
  LocateFixed,
  MapPin,
  RefreshCw,
  Search,
  Umbrella,
  Sun,
  Snowflake,
  Moon,
  Wind,
} from 'lucide-react';
import {
  PetWeatherData,
  PetWeatherSearchResult,
  PetWeatherSyncPrefs,
  getWeatherEnvironmentMeta,
  searchWeatherLocations,
} from '../services/petWeatherService';

interface PetWeatherSyncCardProps {
  weather: PetWeatherData | null;
  prefs: PetWeatherSyncPrefs;
  isLoading: boolean;
  errorMsg: string | null;
  onSyncAutoLocation: () => void;
  onSelectManualLocation: (loc: PetWeatherSearchResult) => void;
  onToggleEnabled: () => void;
}

export const PetWeatherSyncCard: React.FC<PetWeatherSyncCardProps> = ({
  weather,
  prefs,
  isLoading,
  errorMsg,
  onSyncAutoLocation,
  onSelectManualLocation,
  onToggleEnabled,
}) => {
  const [showCitySearch, setShowCitySearch] = useState(false);
  const [cityQuery, setCityQuery] = useState('');
  const [searchResults, setSearchResults] = useState<PetWeatherSearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  const meta = weather ? getWeatherEnvironmentMeta(weather) : null;

  const handleSearchCities = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = cityQuery.trim();
    if (!q) return;
    setIsSearching(true);
    try {
      const results = await searchWeatherLocations(q);
      setSearchResults(results);
    } finally {
      setIsSearching(false);
    }
  };

  const renderConditionIcon = () => {
    if (!weather) return <CloudSun className="w-4 h-4 text-sky-600 dark:text-sky-400" />;
    switch (weather.condition) {
      case 'sunny':
        return <Sun className="w-4 h-4 text-amber-500" />;
      case 'rain':
      case 'storm':
        return <Umbrella className="w-4 h-4 text-sky-600 dark:text-sky-400" />;
      case 'snow':
        return <Snowflake className="w-4 h-4 text-cyan-500" />;
      case 'clear_night':
        return <Moon className="w-4 h-4 text-indigo-500 dark:text-indigo-400" />;
      case 'windy':
        return <Wind className="w-4 h-4 text-teal-500" />;
      default:
        return <CloudSun className="w-4 h-4 text-slate-500 dark:text-slate-300" />;
    }
  };

  return (
    <div
      data-testid="pet-weather-sync-card"
      className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-4 space-y-2.5"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-white min-w-0">
          {renderConditionIcon()}
          <span className="truncate">실시간 날씨 연동 · Weather Sync</span>
        </div>
        <button
          type="button"
          onClick={onToggleEnabled}
          aria-pressed={prefs.enabled}
          className={`min-h-[32px] px-2.5 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer shrink-0 ${
            prefs.enabled
              ? 'bg-sky-600 hover:bg-sky-500 text-white'
              : 'border border-slate-300 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:bg-slate-200/60 dark:hover:bg-slate-700/60'
          }`}
        >
          {prefs.enabled ? '연동 켜짐' : '연동 꺼짐'}
        </button>
      </div>

      {!prefs.enabled ? (
        <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
          날씨 연동이 꺼져 있습니다. 켜면 현재 지역 기상에 따라 펫의 소품(우산·선글라스·털모자)과 기분이 실시간으로 반영됩니다.
        </p>
      ) : weather && meta ? (
        <div className="space-y-2">
          <div className="flex items-baseline justify-between gap-2 flex-wrap">
            <div className="flex items-baseline gap-1.5 min-w-0">
              <span className="text-base font-extrabold font-mono-tabular tabular-nums text-slate-900 dark:text-white">
                {meta.emoji} {weather.temperatureC}°C
              </span>
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-200 truncate">
                {weather.conditionLabelKo} · {weather.locationName}
              </span>
            </div>
            <span className="text-[11px] font-mono-tabular tabular-nums text-slate-500 dark:text-slate-400 shrink-0">
              체감 {weather.apparentTemperatureC}°C · 습도 {weather.humidity}%
            </span>
          </div>

          <div className="text-[11px] text-slate-600 dark:text-slate-300 flex items-center justify-between gap-2 flex-wrap">
            <span>
              장착 환경: <strong className="font-semibold text-slate-900 dark:text-white">{meta.propLabelKo}</strong>
            </span>
            <span
              className={`font-mono-tabular font-semibold ${
                meta.moodDelta > 0
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : meta.moodDelta < 0
                  ? 'text-sky-600 dark:text-sky-400'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              {meta.moodEffectTextKo}
            </span>
          </div>
        </div>
      ) : isLoading ? (
        <p className="text-[11px] text-slate-500 dark:text-slate-400">
          현재 위치의 실시간 날씨 데이터를 동기화하고 있습니다...
        </p>
      ) : (
        <p className="text-[11px] text-rose-600 dark:text-rose-400">
          {errorMsg || '실시간 날씨 정보를 아직 불러오지 못했습니다.'}
        </p>
      )}

      {errorMsg && weather && prefs.enabled && (
        <p className="text-[11px] text-amber-600 dark:text-amber-400">{errorMsg}</p>
      )}

      {prefs.enabled && (
        <div className="flex items-center gap-2 pt-0.5">
          <button
            type="button"
            onClick={onSyncAutoLocation}
            disabled={isLoading}
            className="flex-1 min-h-[40px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-60"
          >
            {isLoading ? (
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <LocateFixed className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
            )}
            <span>{prefs.mode === 'manual' ? '내 위치로 복귀' : '날씨 새로고침'}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowCitySearch((v) => !v)}
            className="min-h-[40px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer shrink-0"
          >
            <MapPin className="w-3.5 h-3.5 text-indigo-500" />
            <span>도시 변경</span>
          </button>
        </div>
      )}

      {prefs.enabled && showCitySearch && (
        <div className="pt-1.5 border-t border-slate-200/80 dark:border-slate-700/70 space-y-2">
          <form onSubmit={handleSearchCities} className="flex items-center gap-1.5">
            <input
              type="text"
              value={cityQuery}
              onChange={(e) => setCityQuery(e.target.value)}
              placeholder="도시 이름 입력 (예: Seoul, London, Tokyo)"
              aria-label="날씨 동기화 도시 검색"
              className="flex-1 min-w-0 h-9 px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-sky-500"
            />
            <button
              type="submit"
              disabled={isSearching || !cityQuery.trim()}
              className="min-h-[36px] px-3 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer disabled:opacity-50 shrink-0"
            >
              <Search className="w-3.5 h-3.5" />
              <span>{isSearching ? '검색중' : '검색'}</span>
            </button>
          </form>

          {searchResults.length > 0 && (
            <div className="max-h-36 overflow-y-auto custom-scrollbar divide-y divide-slate-200/70 dark:divide-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900">
              {searchResults.map((loc) => (
                <button
                  key={loc.id}
                  type="button"
                  onClick={() => {
                    onSelectManualLocation(loc);
                    setShowCitySearch(false);
                    setSearchResults([]);
                  }}
                  className="w-full px-3 py-2 text-left text-xs hover:bg-sky-50 dark:hover:bg-sky-950/40 flex items-center justify-between gap-2 cursor-pointer"
                >
                  <span className="font-semibold text-slate-800 dark:text-slate-100 truncate">
                    {loc.label}
                  </span>
                  <span className="text-[11px] font-mono-tabular text-slate-400 shrink-0">
                    {loc.latitude.toFixed(1)}, {loc.longitude.toFixed(1)}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

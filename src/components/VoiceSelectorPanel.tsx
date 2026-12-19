import React, { useMemo, useState } from 'react';
import { Check, ChevronDown, ChevronUp, Globe, Play, Sparkles, Volume2 } from 'lucide-react';
import { ENGLISH_NEURAL_VOICES, VoiceGender } from '../constants/neuralVoices';
import { RankedOsVoice, speechService } from '../services/speechService';

interface VoiceSelectorPanelProps {
  selectedVoiceURI: string | null | undefined;
  onSelectVoice: (voiceURI: string) => void;
  rankedOsVoices?: RankedOsVoice[];
}

type GenderFilter = 'all' | VoiceGender;

export const VoiceSelectorPanel: React.FC<VoiceSelectorPanelProps> = ({
  selectedVoiceURI,
  onSelectVoice,
  rankedOsVoices,
}) => {
  const [genderFilter, setGenderFilter] = useState<GenderFilter>('all');
  const [showOsVoices, setShowOsVoices] = useState<boolean>(false);
  const [previewingURI, setPreviewingURI] = useState<string | null>(null);

  const osVoices = useMemo<RankedOsVoice[]>(
    () => rankedOsVoices ?? speechService.getRankedOsVoices(),
    [rankedOsVoices]
  );

  const filteredNeuralVoices = useMemo(() => {
    if (genderFilter === 'all') return ENGLISH_NEURAL_VOICES;
    return ENGLISH_NEURAL_VOICES.filter((v) => v.gender === genderFilter);
  }, [genderFilter]);

  const filteredOsVoices = useMemo(() => {
    if (genderFilter === 'all') return osVoices;
    return osVoices.filter((entry) => entry.gender === genderFilter || entry.gender === 'unknown');
  }, [osVoices, genderFilter]);

  const activeNeural = ENGLISH_NEURAL_VOICES.find((v) => v.voiceURI === selectedVoiceURI);
  const activeOs = !activeNeural
    ? osVoices.find((entry) => entry.voice.voiceURI === selectedVoiceURI)
    : undefined;

  const handlePreview = (e: React.MouseEvent, voiceURI: string, label: string) => {
    e.stopPropagation();
    if (previewingURI === voiceURI) {
      speechService.stop();
      setPreviewingURI(null);
      return;
    }
    setPreviewingURI(voiceURI);
    speechService.speakWithCallbacks(
      `Hello! Practice English naturally with ${label.split(' ')[0]}.`,
      {
        sourceId: `voice-preview-${voiceURI}`,
        voiceURIOverride: voiceURI,
        onEnd: () => setPreviewingURI((prev) => (prev === voiceURI ? null : prev)),
        onError: () => setPreviewingURI((prev) => (prev === voiceURI ? null : prev)),
        onCancel: () => setPreviewingURI((prev) => (prev === voiceURI ? null : prev)),
      }
    );
  };

  return (
    <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/80 space-y-3">
      {/* Header + Current Selection */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0">
          <label className="text-xs font-black text-slate-900 dark:text-white flex items-center gap-1.5">
            <Globe className="w-4 h-4 text-indigo-500 shrink-0" />
            <span>원어민 뉴럴 음성 · 남/여 목소리 선택</span>
            <span className="text-[10px] font-black px-1.5 py-0.5 rounded bg-indigo-500/15 text-indigo-600 dark:text-indigo-300">
              HD 남5 · 여5
            </span>
          </label>
          <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5 truncate">
            현재 선택:{' '}
            <span className="font-bold text-slate-700 dark:text-slate-200">
              {activeNeural
                ? activeNeural.name
                : activeOs
                ? `${activeOs.voice.name} (기기 음성)`
                : 'Ava (미국 여성 · 표준 뉴럴)'}
            </span>
          </p>
        </div>

        {/* Gender Filter Segmented Buttons */}
        <div className="flex items-center gap-1 p-0.5 rounded-xl bg-slate-200/75 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-700">
          {[
            { id: 'all' as GenderFilter, label: '전체 (10)' },
            { id: 'female' as GenderFilter, label: '여성 (5)' },
            { id: 'male' as GenderFilter, label: '남성 (5)' },
          ].map((tab) => {
            const active = genderFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setGenderFilter(tab.id)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Studio Neural Voices List */}
      <div className="space-y-1.5 max-h-[240px] overflow-y-auto custom-scrollbar pr-0.5">
        {filteredNeuralVoices.map((voice) => {
          const isSelected = selectedVoiceURI === voice.voiceURI;
          const isPreviewing = previewingURI === voice.voiceURI;
          const isFemale = voice.gender === 'female';
          return (
            <div
              key={voice.voiceURI}
              role="button"
              tabIndex={0}
              onClick={() => onSelectVoice(voice.voiceURI)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectVoice(voice.voiceURI);
                }
              }}
              className={`w-full p-2.5 rounded-xl border text-left transition-all flex items-center justify-between gap-2 cursor-pointer ${
                isSelected
                  ? 'bg-emerald-500/12 border-emerald-500 ring-1 ring-emerald-500/35'
                  : 'bg-white dark:bg-slate-900/90 border-slate-200 dark:border-slate-700/80 hover:border-indigo-400/60'
              }`}
            >
              <div className="min-w-0 flex-1 space-y-0.5">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span
                    className={`px-1.5 py-0.5 rounded text-[10px] font-black shrink-0 ${
                      isFemale
                        ? 'bg-rose-500/15 text-rose-600 dark:text-rose-300'
                        : 'bg-sky-500/15 text-sky-600 dark:text-sky-300'
                    }`}
                  >
                    {isFemale ? '여성' : '남성'}
                  </span>
                  <span className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[10px] font-bold text-slate-600 dark:text-slate-300 shrink-0">
                    {voice.accentLabel}
                  </span>
                  {voice.recommended && (
                    <span className="px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-700 dark:text-amber-300 text-[10px] font-black flex items-center gap-0.5 shrink-0">
                      <Sparkles className="w-2.5 h-2.5" />
                      <span>추천</span>
                    </span>
                  )}
                  <span className="text-xs font-extrabold text-slate-900 dark:text-white truncate">
                    {voice.name}
                  </span>
                </div>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-snug">
                  {voice.description}
                </p>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={(e) => handlePreview(e, voice.voiceURI, voice.name)}
                  className={`px-2 py-1.5 rounded-lg border text-[10px] font-bold flex items-center gap-1 transition-all cursor-pointer whitespace-nowrap ${
                    isPreviewing
                      ? 'bg-indigo-600 text-white border-indigo-500 animate-pulse'
                      : 'bg-slate-100 dark:bg-slate-800 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                  }`}
                  title={`${voice.name} 미리듣기`}
                >
                  {isPreviewing ? (
                    <Volume2 className="w-3 h-3 shrink-0" />
                  ) : (
                    <Play className="w-3 h-3 shrink-0" />
                  )}
                  <span>{isPreviewing ? '재생 중' : '들어보기'}</span>
                </button>
                <div
                  className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 ${
                    isSelected
                      ? 'bg-emerald-500 border-emerald-500 text-slate-950'
                      : 'border-slate-300 dark:border-slate-600'
                  }`}
                >
                  {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Collapsible Device OS Voices (Offline Backup) */}
      {filteredOsVoices.length > 0 && (
        <div className="pt-1 border-t border-slate-200/80 dark:border-slate-700/70">
          <button
            type="button"
            onClick={() => setShowOsVoices((prev) => !prev)}
            className="w-full flex items-center justify-between py-1 text-[11px] font-bold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white cursor-pointer"
          >
            <span>
              기기 내장 OS 음성 엔진 ({filteredOsVoices.length}개 · 오프라인 전용/백업)
            </span>
            {showOsVoices ? (
              <ChevronUp className="w-3.5 h-3.5 shrink-0" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5 shrink-0" />
            )}
          </button>

          {showOsVoices && (
            <div className="mt-1.5 space-y-1 max-h-[160px] overflow-y-auto custom-scrollbar pr-0.5">
              {filteredOsVoices.map(({ voice, gender, score }) => {
                const isSelected = selectedVoiceURI === voice.voiceURI;
                const isPreviewing = previewingURI === voice.voiceURI;
                return (
                  <div
                    key={voice.voiceURI}
                    role="button"
                    tabIndex={0}
                    onClick={() => onSelectVoice(voice.voiceURI)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onSelectVoice(voice.voiceURI);
                      }
                    }}
                    className={`w-full px-2.5 py-2 rounded-xl border text-left transition-all flex items-center justify-between gap-2 cursor-pointer ${
                      isSelected
                        ? 'bg-emerald-500/12 border-emerald-500'
                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-400'
                    }`}
                  >
                    <div className="min-w-0 flex-1 flex items-center gap-1.5 flex-wrap">
                      <span className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[10px] font-bold text-slate-600 dark:text-slate-300">
                        {gender === 'female' ? '여성' : gender === 'male' ? '남성' : '자동'}
                      </span>
                      {score >= 30 && (
                        <span className="px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-[10px] font-bold">
                          고품질
                        </span>
                      )}
                      <span className="text-[11px] font-bold text-slate-800 dark:text-slate-200 truncate">
                        {voice.name} ({voice.lang})
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={(e) => handlePreview(e, voice.voiceURI, voice.name)}
                        className="px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 text-slate-700 dark:text-slate-300 text-[10px] font-bold flex items-center gap-1 cursor-pointer"
                      >
                        <Play className="w-2.5 h-2.5 shrink-0" />
                        <span>{isPreviewing ? '재생 중' : '듣기'}</span>
                      </button>
                      {isSelected && <Check className="w-4 h-4 text-emerald-500 shrink-0" />}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

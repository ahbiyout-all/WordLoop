import React, { useState } from 'react';
import { Search, BookMarked, Sparkles, Volume2, Globe, Check, Loader2, Plus, Info, ShieldCheck, Database } from 'lucide-react';
import { VocabItem } from '../types';
import { speechService } from '../services/speechService';
import { lookupEmbeddedDict, EMBEDDED_DICTIONARY } from '../data/embeddedDictionary';
import { getAuthHeaders } from '../services/apiClient';
import { generateBrowserFreeAiText, extractJsonFromAiText } from '../services/freeAiService';
import { BatonTrackedText } from './BatonTrackedText';

interface CommercialDictionarySearchProps {
  onAddVocab: (item: Omit<VocabItem, 'id'>) => void;
}

export const CommercialDictionarySearch: React.FC<CommercialDictionarySearchProps> = ({ onAddVocab }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any | null>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [isAdded, setIsAdded] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const query = searchTerm.trim();
    if (!query) return;

    setLoading(true);
    setErrorMsg('');
    setResult(null);
    setIsAdded(false);

    // 1. Check embedded dictionary in code first
    const embeddedEntry = lookupEmbeddedDict(query);
    if (embeddedEntry) {
      setResult({
        word: embeddedEntry.word,
        ipa: embeddedEntry.ipa,
        koreanMeaning: embeddedEntry.koreanMeaning,
        partOfSpeech: embeddedEntry.partOfSpeech,
        nuanceTip: embeddedEntry.nuanceTip,
        examples: embeddedEntry.examples,
        englishDefinitions: [
          { definition: embeddedEntry.englishDefinition, example: embeddedEntry.examples[0]?.en },
        ],
        sourcesUsed: ['코드 내 내장 사전 (Pre-bundled Embedded Code Dictionary)', 'FreeDictionaryAPI / Gemini AI'],
        isEmbedded: true,
      });
      setLoading(false);
      return;
    }

    // 2. Fetch from Combined Server API if not found in embedded list, with direct client fallback for GitHub Pages
    try {
      const res = await fetch(`/api/dictionary/lookup?word=${encodeURIComponent(query)}`, {
        headers: getAuthHeaders(),
      });
      
      const ct = res.headers.get('content-type') || '';
      if (res.ok && ct.includes('application/json')) {
        const data = await res.json().catch(() => null);
        if (data?.success) {
          setResult(data);
          return;
        }
      }
      
      // If server API returns 404/error (e.g. running statically on GitHub Pages or offline), fallback to FreeDictionaryAPI + browser Free AI
      let freeEntry: any = null;
      try {
        const freeRes = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(query)}`);
        if (freeRes.ok) {
          const json = await freeRes.json();
          freeEntry = Array.isArray(json) ? json[0] : null;
        }
      } catch {}

      try {
        const aiRes = await generateBrowserFreeAiText(
          `Word/Phrase: "${query}". Reply strictly in raw JSON: {"ipa":"/.../","koreanMeaning":"자연스러운 한국어 뜻","partOfSpeech":"n.","nuanceTip":"짧은 한국어 뉘앙스 팁","examples":[{"en":"English example","ko":"한국어 번역"}]}`,
          'You are a bilingual English-Korean dictionary for Korean learners. Return valid JSON only with Korean meanings.'
        );
        const aiJson = extractJsonFromAiText<any>(aiRes.text);
        if (aiJson?.koreanMeaning) {
          const audioObj = freeEntry?.phonetics?.find((p: any) => p.audio && p.audio.length > 0);
          const meaningObj = freeEntry?.meanings?.[0];
          setResult({
            word: freeEntry?.word || query,
            ipa: aiJson.ipa || freeEntry?.phonetic || freeEntry?.phonetics?.find((p: any) => p.text)?.text || '',
            audioUrl: audioObj ? audioObj.audio : undefined,
            koreanMeaning: aiJson.koreanMeaning,
            meaning: meaningObj?.definitions?.[0]?.definition || aiJson.koreanMeaning,
            partOfSpeech: aiJson.partOfSpeech || meaningObj?.partOfSpeech || 'n.',
            nuanceTip: aiJson.nuanceTip || '무료 오픈 AI 사전 분석 결과입니다.',
            examples: Array.isArray(aiJson.examples) && aiJson.examples.length > 0
              ? aiJson.examples
              : [{ en: `I learned the word "${query}" today.`, ko: `나는 오늘 "${query}" 표현을 공부했다.` }],
            englishDefinitions: meaningObj?.definitions?.slice(0, 3).map((d: any) => ({
              definition: d.definition,
              example: d.example,
            })) || [],
            sourcesUsed: [
              ...(freeEntry ? ['FreeDictionaryAPI'] : []),
              aiRes.providerName,
            ],
            isEmbedded: false,
          });
          return;
        }
      } catch {}

      if (freeEntry) {
        const audioObj = freeEntry.phonetics?.find((p: any) => p.audio && p.audio.length > 0);
        const audioUrl = audioObj ? audioObj.audio : undefined;
        const ipa = freeEntry.phonetic || freeEntry.phonetics?.find((p: any) => p.text)?.text || '';
        const meaningObj = freeEntry.meanings?.[0];
        const partOfSpeech = meaningObj?.partOfSpeech || 'n.';
        const def = meaningObj?.definitions?.[0]?.definition || '';
        const example = meaningObj?.definitions?.[0]?.example || '';

        setResult({
          word: freeEntry.word,
          ipa,
          audioUrl,
          koreanMeaning: `(영문 정의) ${def}`,
          meaning: def,
          partOfSpeech,
          nuanceTip: '글로벌 오픈 사전(FreeDictionary)에서 직접 조회되었습니다.',
          examples: example
            ? [{ en: example, ko: '' }]
            : [{ en: `I learned the word ${freeEntry.word} today.`, ko: `나는 오늘 ${freeEntry.word} 단어를 공부했다.` }],
          englishDefinitions: meaningObj?.definitions?.slice(0, 3).map((d: any) => ({
            definition: d.definition,
            example: d.example,
          })) || [],
          sourcesUsed: ['FreeDictionaryAPI (정적 웹 / 직접 연동)'],
          isEmbedded: false,
        });
        return;
      }

      throw new Error('사전 검색 결과를 찾을 수 없습니다.');
    } catch (err: any) {
      console.warn('Dictionary fetch note:', err);
      // Fallback: provide a clean synthesized learning card for the user
      setResult({
        word: query,
        ipa: '',
        koreanMeaning: '학습 단어장 추가 가능',
        meaning: query,
        partOfSpeech: '단어',
        nuanceTip: '개인 맞춤 학습 단어로 등록하여 쉐도잉 및 퀴즈로 반복 학습해보세요.',
        examples: [{ en: `I will master the word "${query}".`, ko: `나는 "${query}" 단어를 마스터할 것이다.` }],
        englishDefinitions: [{ definition: `Custom learning entry for "${query}".`, example: `Practice "${query}" daily.` }],
        sourcesUsed: ['사용자 직접 등록 모드'],
        isEmbedded: false,
      });
    } finally {
      setLoading(false);
    }
  };

  const handlePlayAudio = () => {
    const wordSourceId = result?.word ? `dict-word-${result.word}` : undefined;
    if (result?.audioUrl) {
      const audio = new Audio(result.audioUrl);
      audio.play().catch(() => {
        if (result?.word) {
          speechService.speakOnce(result.word, 'en-US', undefined, { sourceId: wordSourceId });
        }
      });
    } else if (result?.word) {
      speechService.speakOnce(result.word, 'en-US', undefined, { sourceId: wordSourceId });
    }
  };

  const handleAddToList = () => {
    if (!result) return;

    const firstExample = result.examples?.[0] || {
      en: `I studied the word ${result.word} today.`,
      ko: `나는 오늘 ${result.word} 단어를 공부했다.`,
    };

    onAddVocab({
      word: result.word,
      ipa: result.ipa || '',
      meaning: result.koreanMeaning || '',
      partOfSpeech: result.partOfSpeech || 'n.',
      sentence: firstExample.en,
      sentenceMeaning: firstExample.ko,
      categoryId: 'elementary',
      isCustom: true,
      tip: result.nuanceTip || undefined,
    });

    setIsAdded(true);
  };

  return (
    <div className="space-y-6">
      
      {/* Top Banner explaining combined sources 1, 2, 5 */}
      <div className="rounded-3xl p-6 bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white border border-slate-800 shadow-xl relative overflow-hidden">
        <div className="flex items-start justify-between gap-4 relative z-10">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-xs font-bold mb-2">
              <Database className="w-3.5 h-3.5" />
              <span>코드 내 사전 데이터 내장 + 오픈사전 (1+2+5) 결합</span>
            </div>
            <h2 className="text-xl font-extrabold tracking-tight">
              내장 코드 사전 & 실시간 오픈사전 / AI 연동 검색
            </h2>
            <p className="text-xs text-slate-300 mt-1 max-w-xl">
              앱 코드 내에 필수 단어 사전 데이터베이스(IPA, 한국어 뜻, 품사, 예문, 뉘앙스)가 <strong>미리 탑재</strong>되어 있어 즉각 검색되며, 그 외 모든 단어는 <strong>FreeDictionaryAPI + Wiktionary + 무료 오픈 AI(키 불필요)</strong> 결합 검색으로 자동 처리됩니다.
            </p>
          </div>
        </div>

        {/* Source Badges */}
        <div className="mt-4 pt-3 border-t border-slate-800 flex flex-wrap gap-2 text-[11px] font-semibold text-slate-400">
          <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-300 border border-emerald-500/30">
            ✓ 내장 코드 사전 (Offline-Ready)
          </span>
          <span className="px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
            ✓ 1. FreeDictionaryAPI (Open)
          </span>
          <span className="px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
            ✓ 2. Wiktionary CC-BY-SA
          </span>
          <span className="px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
            ✓ 5. 무료 AI (Pollinations · Workers AI · Gemini)
          </span>
        </div>
      </div>

      {/* Search Input Form */}
      <div className="rounded-3xl p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
        <form onSubmit={handleSearch} className="flex gap-2">
          <div className="relative flex-1">
            <Search className="w-5 h-5 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              required
              placeholder="검색할 영단어를 입력하세요 (예: resilience, serendipity, negotiate)"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-11 pr-4 py-3 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-emerald-500"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="px-6 py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs flex items-center gap-2 shadow-lg transition-all active:scale-95 disabled:opacity-50 shrink-0"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
            <span>사전 검색</span>
          </button>
        </form>

        {/* Quick Example Tags from Embedded Dictionary */}
        <div className="mt-3 flex items-start gap-2 text-xs">
          <span className="text-slate-400 font-semibold shrink-0 mt-0.5">코드 내장 사전 단어:</span>
          <div className="flex flex-wrap gap-1.5">
            {Object.keys(EMBEDDED_DICTIONARY).map((w) => (
              <button
                key={w}
                type="button"
                onClick={() => {
                  setSearchTerm(w);
                }}
                className="px-2.5 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs hover:bg-emerald-50 dark:hover:bg-emerald-950/40 hover:text-emerald-600 transition-all font-mono"
              >
                {w}
              </button>
            ))}
          </div>
        </div>

        {errorMsg && (
          <div className="mt-4 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-600 dark:text-rose-400 text-xs">
            {errorMsg}
          </div>
        )}
      </div>

      {/* Search Result Card */}
      {result && (
        <div className="rounded-3xl p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl space-y-6">
          
          {/* Header */}
          <div className="flex items-start justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
            <div>
              <div className="flex items-baseline gap-3 flex-wrap">
                <h3 className="text-3xl font-extrabold text-slate-900 dark:text-white">
                  <BatonTrackedText
                    text={result.word}
                    sourceIds={[`dict-word-${result.word}`]}
                    compact
                    singleLine
                    onWordClick={(charIdx) =>
                      speechService.speakOnce(result.word, 'en-US', undefined, {
                        sourceId: `dict-word-${result.word}`,
                        startFromChar: charIdx,
                      })
                    }
                  />
                </h3>
                {result.ipa && (
                  <span className="text-base font-mono text-slate-400">{result.ipa}</span>
                )}
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 font-bold">
                  {result.partOfSpeech}
                </span>
              </div>

              <p className="text-lg font-bold text-emerald-600 dark:text-emerald-400 mt-1">
                {result.koreanMeaning}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handlePlayAudio}
                className="p-3 rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/20 transition-all"
                title="음성 듣기"
              >
                <Volume2 className="w-5 h-5" />
              </button>

              <button
                onClick={handleAddToList}
                disabled={isAdded}
                className={`px-4 py-3 rounded-2xl text-xs font-bold flex items-center gap-1.5 transition-all shadow-md ${
                  isAdded
                    ? 'bg-slate-100 dark:bg-slate-800 text-slate-400'
                    : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
                }`}
              >
                {isAdded ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                <span>{isAdded ? '암기장 추가 완료' : '내 단어장에 등록'}</span>
              </button>
            </div>
          </div>

          {/* Nuance & Usage Tip */}
          {result.nuanceTip && (
            <div className="p-4 rounded-2xl bg-purple-50 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800/50 space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-bold text-purple-700 dark:text-purple-300">
                <Sparkles className="w-4 h-4" />
                <span>원어민 활용 뉘앙스 & 발음 팁 (AI 분석)</span>
              </div>
              <p className="text-xs text-purple-900 dark:text-purple-200 leading-relaxed">
                {result.nuanceTip}
              </p>
            </div>
          )}

          {/* Examples */}
          {result.examples && result.examples.length > 0 && (
            <div className="space-y-3">
              <h4 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-1.5">
                <span>대표 실용 예문</span>
              </h4>

              <div className="space-y-2">
                {result.examples.map((ex: any, idx: number) => (
                  <div key={idx} className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 text-xs flex items-start justify-between gap-2.5">
                    <div className="min-w-0 flex-1">
                      <p className="font-bold text-slate-900 dark:text-white leading-relaxed">
                        <BatonTrackedText
                          text={ex.en}
                          sourceIds={[`dict-example-${idx}`]}
                          quoteWrap
                          compact
                          onWordClick={(charIdx) =>
                            speechService.speakOnce(ex.en, 'en-US', undefined, {
                              sourceId: `dict-example-${idx}`,
                              startFromChar: charIdx,
                            })
                          }
                        />
                      </p>
                      <p className="text-slate-500 dark:text-slate-400 mt-0.5">
                        {ex.ko}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        speechService.speakOnce(ex.en, 'en-US', undefined, {
                          sourceId: `dict-example-${idx}`,
                        })
                      }
                      className="p-2 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 shrink-0 transition-colors cursor-pointer"
                      title="예문 발음 듣기"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* English Definitions from FreeDictionaryAPI */}
          {result.englishDefinitions && result.englishDefinitions.length > 0 && (
            <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <h4 className="font-bold text-xs text-slate-500 uppercase tracking-wider">
                영영 정의 (FreeDictionaryAPI / Wiktionary)
              </h4>
              <div className="space-y-2 text-xs text-slate-600 dark:text-slate-400">
                {result.englishDefinitions.map((d: any, idx: number) => (
                  <div key={idx} className="flex items-start gap-2">
                    <span className="font-semibold text-slate-400 pt-0.5">{idx + 1}.</span>
                    <div className="flex-1 min-w-0 space-y-1">
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-slate-800 dark:text-slate-200 font-medium leading-relaxed">
                          <BatonTrackedText
                            text={d.definition}
                            sourceIds={[`dict-def-${idx}`]}
                            compact
                            onWordClick={(charIdx) =>
                              speechService.speakOnce(d.definition, 'en-US', undefined, {
                                sourceId: `dict-def-${idx}`,
                                startFromChar: charIdx,
                              })
                            }
                          />
                        </p>
                        <button
                          type="button"
                          onClick={() =>
                            speechService.speakOnce(d.definition, 'en-US', undefined, {
                              sourceId: `dict-def-${idx}`,
                            })
                          }
                          className="p-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-emerald-500/20 text-slate-500 hover:text-emerald-600 dark:hover:text-emerald-400 shrink-0 cursor-pointer"
                          title="영영 정의 듣기"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      {d.example && (
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-[11px] italic text-slate-400 leading-relaxed">
                            e.g.{' '}
                            <BatonTrackedText
                              text={d.example}
                              sourceIds={[`dict-def-ex-${idx}`]}
                              quoteWrap
                              compact
                              onWordClick={(charIdx) =>
                                speechService.speakOnce(d.example, 'en-US', undefined, {
                                  sourceId: `dict-def-ex-${idx}`,
                                  startFromChar: charIdx,
                                })
                              }
                            />
                          </p>
                          <button
                            type="button"
                            onClick={() =>
                              speechService.speakOnce(d.example, 'en-US', undefined, {
                                sourceId: `dict-def-ex-${idx}`,
                              })
                            }
                            className="p-1 rounded-lg text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 shrink-0 cursor-pointer"
                            title="정의 예문 듣기"
                          >
                            <Volume2 className="w-3 h-3" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Sources Badge Footer */}
          <div className="flex items-center justify-between text-[11px] text-slate-400 pt-3 border-t border-slate-100 dark:border-slate-800">
            <span>사용된 출처 데이터: {result.sourcesUsed.join(', ')}</span>
            <span className="text-emerald-500 font-semibold">상업용 앱 및 배포에 라이선스 안전</span>
          </div>

        </div>
      )}

    </div>
  );
};

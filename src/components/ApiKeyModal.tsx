import React, { useEffect, useRef, useState } from 'react';
import {
  Key,
  Eye,
  EyeOff,
  Check,
  X,
  ExternalLink,
  ShieldCheck,
  Trash2,
  Sparkles,
  RefreshCw,
  Globe,
  Cpu,
  BarChart3,
  ScrollText,
} from 'lucide-react';
import {
  AI_ENGINE_LABELS,
  AiEngineMode,
  getAiEngineMode,
  getUserGeminiKey,
  getUserOpenCodeKey,
  setAiEngineMode,
  setUserGeminiKey,
  setUserOpenCodeKey,
} from '../services/apiClient';
import {
  DEFAULT_OPENCODE_FREE_MODELS,
  validateOpenCodeKeyHeader,
} from '../utils/serverHelpers';
import {
  fetchFreeAiRegistryStatus,
  fetchOpenCodeFreeModels,
  getLocalFreeAiRegistry,
  recoverFreeAiProvider,
  testFreeAiConnection,
  testOpenCodeApiKey,
  triggerFreeAiHealthCheck,
} from '../services/freeAiService';
import { FreeAiProviderId, FreeAiRegistrySnapshot } from '../types/freeAi';
import { FreeAiStatusDashboard } from './FreeAiStatusDashboard';
import { FreeAiSystemLogsTab } from './FreeAiSystemLogsTab';

interface ApiKeyModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const ENGINE_ORDER: AiEngineMode[] = [
  'auto_free',
  'opencode_zen',
  'kilo_free',
  'ovhcloud_free',
  'pollinations',
  'cloudflare_free',
  'llm7_free',
  'mlvoca',
  'chrome_builtin',
  'gemini_byok',
];

const ENGINE_CONNECTION_TAG: Record<AiEngineMode, { label: string; style: string }> = {
  auto_free: {
    label: '무료 · 신뢰도·사용량 소프트 로테이션',
    style: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
  },
  opencode_zen: {
    label: '무료 · 서버 프록시 (Zen $0 모델 자동 동기화)',
    style: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
  },
  kilo_free: {
    label: '무료 · 서버 프록시 (시간당 200회)',
    style: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
  },
  ovhcloud_free: {
    label: '무료 · 브라우저 직결 (EU 클라우드)',
    style: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
  },
  pollinations: {
    label: '무료 · 브라우저 직결',
    style: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
  },
  cloudflare_free: {
    label: '무료 · 브라우저 직결',
    style: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
  },
  llm7_free: {
    label: '무료 · 브라우저 직결',
    style: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
  },
  mlvoca: {
    label: '무료 · 서버 프록시',
    style: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
  },
  chrome_builtin: {
    label: '무료 · 기기 내장 온디바이스',
    style: 'bg-cyan-500/15 text-cyan-700 dark:text-cyan-300',
  },
  gemini_byok: {
    label: '개인 키 전용 (BYOK)',
    style: 'bg-amber-500/15 text-amber-700 dark:text-amber-300',
  },
};

export const ApiKeyModal: React.FC<ApiKeyModalProps> = ({ isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState<'status' | 'logs' | 'config'>('status');
  const [selectedEngine, setSelectedEngine] = useState<AiEngineMode>(() => getAiEngineMode());
  const [apiKey, setApiKey] = useState<string>(() => getUserGeminiKey());
  const [openCodeKey, setOpenCodeKey] = useState<string>(() => getUserOpenCodeKey());
  const [showKey, setShowKey] = useState<boolean>(false);
  const [showOpenCodeKey, setShowOpenCodeKey] = useState<boolean>(false);
  const [savedSuccess, setSavedSuccess] = useState<boolean>(false);
  const [testStatus, setTestStatus] = useState<'idle' | 'testing' | 'success' | 'error'>('idle');
  const [testMessage, setTestMessage] = useState<string>('');
  const [registry, setRegistry] = useState<FreeAiRegistrySnapshot>(() => getLocalFreeAiRegistry());
  const [isProbingAll, setIsProbingAll] = useState<boolean>(false);
  const [isRefreshingLogs, setIsRefreshingLogs] = useState<boolean>(false);
  const [probingProviderId, setProbingProviderId] = useState<FreeAiProviderId | null>(null);
  const [openCodeModels, setOpenCodeModels] = useState<string[]>([...DEFAULT_OPENCODE_FREE_MODELS]);
  const [openCodeSyncedAt, setOpenCodeSyncedAt] = useState<string | null>(null);
  const [openCodeSource, setOpenCodeSource] = useState<'live' | 'cache' | 'default'>('default');
  const [hasServerOpenCodeKey, setHasServerOpenCodeKey] = useState<boolean>(false);
  const [isSyncingOpenCode, setIsSyncingOpenCode] = useState<boolean>(false);
  const savedTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setSelectedEngine(getAiEngineMode());
    setApiKey(getUserGeminiKey());
    setOpenCodeKey(getUserOpenCodeKey());
    setTestStatus('idle');
    setTestMessage('');
    setSavedSuccess(false);

    let cancelled = false;
    fetchFreeAiRegistryStatus(true).then((latest) => {
      if (!cancelled) setRegistry(latest);
    });
    fetchOpenCodeFreeModels(false).then((snap) => {
      if (!cancelled) {
        if (snap.models.length > 0) setOpenCodeModels(snap.models);
        setOpenCodeSyncedAt(snap.syncedAt);
        setOpenCodeSource(snap.source);
        setHasServerOpenCodeKey(snap.hasServerEnvKey);
      }
    });

    const liveInterval = setInterval(() => {
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
      fetchFreeAiRegistryStatus(true).then((latest) => {
        if (!cancelled) setRegistry(latest);
      });
    }, 6000);

    const onChanged = () => {
      if (!cancelled) setRegistry(getLocalFreeAiRegistry());
    };
    window.addEventListener('wordloop_free_ai_registry_changed', onChanged);
    return () => {
      cancelled = true;
      clearInterval(liveInterval);
      if (savedTimerRef.current) {
        clearTimeout(savedTimerRef.current);
        savedTimerRef.current = null;
      }
      window.removeEventListener('wordloop_free_ai_registry_changed', onChanged);
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSelectEngine = (mode: AiEngineMode) => {
    setSelectedEngine(mode);
    setAiEngineMode(mode);
    setTestStatus('idle');
    setTestMessage('');
  };

  const handleSave = () => {
    const ocCheck = validateOpenCodeKeyHeader(openCodeKey);
    if (ocCheck.provided && !ocCheck.valid) {
      setTestStatus('error');
      setTestMessage('OpenCode API 키 형식이 올바르지 않습니다. (6~256자 영문·숫자·_-. 만 허용)');
      return;
    }
    setAiEngineMode(selectedEngine);
    setUserGeminiKey(apiKey);
    setUserOpenCodeKey(ocCheck.key);
    setSavedSuccess(true);
    if (savedTimerRef.current) clearTimeout(savedTimerRef.current);
    savedTimerRef.current = setTimeout(() => {
      setSavedSuccess(false);
      savedTimerRef.current = null;
    }, 2500);
  };

  const handleRemove = () => {
    setUserGeminiKey('');
    setUserOpenCodeKey('');
    setApiKey('');
    setOpenCodeKey('');
    if (selectedEngine === 'gemini_byok') {
      setSelectedEngine('auto_free');
      setAiEngineMode('auto_free');
    }
    setTestStatus('idle');
    setSavedSuccess(true);
    if (savedTimerRef.current) clearTimeout(savedTimerRef.current);
    savedTimerRef.current = setTimeout(() => {
      setSavedSuccess(false);
      savedTimerRef.current = null;
    }, 2500);
  };

  const handleSyncOpenCodeModels = async () => {
    setIsSyncingOpenCode(true);
    try {
      const snap = await fetchOpenCodeFreeModels(true);
      if (snap.models.length > 0) setOpenCodeModels(snap.models);
      setOpenCodeSyncedAt(snap.syncedAt);
      setOpenCodeSource(snap.source);
      setHasServerOpenCodeKey(snap.hasServerEnvKey);
      const latest = await fetchFreeAiRegistryStatus(true);
      setRegistry(latest);
      setTestStatus('success');
      setTestMessage(`OpenCode Zen 무료 모델 ${snap.models.length}종이 실시간 동기화되었습니다.`);
    } finally {
      setIsSyncingOpenCode(false);
    }
  };

  const handleTestOpenCodeKey = async () => {
    const keyCheck = validateOpenCodeKeyHeader(openCodeKey);
    if (keyCheck.provided && !keyCheck.valid) {
      setTestStatus('error');
      setTestMessage('OpenCode API 키 형식이 올바르지 않습니다. (6~256자 영문·숫자·_-. 만 허용)');
      return;
    }
    setTestStatus('testing');
    setTestMessage(
      keyCheck.provided
        ? '등록된 개인 OpenCode Zen API 키로 연결을 검증하는 중입니다...'
        : 'OpenCode Zen 공용/서버 키로 연결을 테스트하는 중입니다...'
    );
    const result = await testOpenCodeApiKey(keyCheck.key);
    fetchFreeAiRegistryStatus(true).then(setRegistry).catch(() => {});
    if (result.success && (!keyCheck.provided || result.usedPersonalKey)) {
      setUserOpenCodeKey(keyCheck.key);
      setTestStatus('success');
      setTestMessage(result.message);
    } else {
      setTestStatus('error');
      setTestMessage(
        result.success
          ? '개인 키로 인증되지 않았습니다. OpenCode API 키를 다시 확인해 주세요.'
          : result.message
      );
    }
  };

  const handleProbeAll = async () => {
    setIsProbingAll(true);
    try {
      const updated = await triggerFreeAiHealthCheck();
      setRegistry(updated);
    } finally {
      setIsProbingAll(false);
    }
  };

  const handleProbeOne = async (providerId: FreeAiProviderId) => {
    setProbingProviderId(providerId);
    try {
      const updated = await triggerFreeAiHealthCheck(providerId);
      setRegistry(updated);
    } finally {
      setProbingProviderId(null);
    }
  };

  const handleRecoverOne = async (providerId: FreeAiProviderId) => {
    setProbingProviderId(providerId);
    try {
      const updated = await recoverFreeAiProvider(providerId);
      setRegistry(updated);
    } finally {
      setProbingProviderId(null);
    }
  };

  const handleRefreshLogs = async () => {
    setIsRefreshingLogs(true);
    try {
      const latest = await fetchFreeAiRegistryStatus();
      setRegistry(latest);
    } finally {
      setIsRefreshingLogs(false);
    }
  };

  const handleTestFreeAi = async () => {
    setTestStatus('testing');
    setTestMessage(
      `${AI_ENGINE_LABELS[selectedEngine === 'gemini_byok' ? 'auto_free' : selectedEngine].badge} 무료 AI 엔진 연결을 테스트하는 중입니다...`
    );

    const targetMode: AiEngineMode =
      selectedEngine === 'gemini_byok' ? 'auto_free' : selectedEngine;
    const result = await testFreeAiConnection(targetMode);
    fetchFreeAiRegistryStatus(true).then(setRegistry).catch(() => {});

    if (result.success) {
      setTestStatus('success');
      setTestMessage(result.message);
    } else {
      setTestStatus('error');
      setTestMessage(result.message);
    }
  };

  const handleTestKey = async () => {
    if (!apiKey.trim()) {
      setTestStatus('error');
      setTestMessage('테스트할 Gemini API 키를 입력하거나 무료 AI 연결 테스트를 이용해 주세요.');
      return;
    }

    setTestStatus('testing');
    setTestMessage('Gemini API 키 연결을 검증하는 중입니다...');

    try {
      let isSuccess = false;
      let errMsg = '';
      let serverRespondedExplicitly = false;

      try {
        const res = await fetch('/api/dictionary/lookup?word=hello', {
          headers: {
            'x-gemini-api-key': apiKey.trim(),
            'x-ai-engine': 'gemini_byok',
          },
        });
        const contentType = res.headers.get('content-type') || '';
        if (contentType.includes('application/json')) {
          serverRespondedExplicitly = true;
          const data = await res.json().catch(() => ({}));
          if (res.status === 401 || res.status === 429) {
            errMsg = data?.error || `Gemini API 키 인증에 실패했습니다. (HTTP ${res.status})`;
          } else if (
            res.ok &&
            data?.success &&
            Array.isArray(data?.sourcesUsed) &&
            data.sourcesUsed.some((s: unknown) => typeof s === 'string' && s.includes('Gemini'))
          ) {
            isSuccess = true;
          } else {
            errMsg = data?.error || '입력하신 Gemini API 키로 응답을 검증하지 못했습니다.';
          }
        }
      } catch {
        // Static host without Express backend - proceed to direct test
      }

      if (!isSuccess && !serverRespondedExplicitly && !errMsg) {
        try {
          const directRes = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-lite:generateContent?key=${encodeURIComponent(apiKey.trim())}`,
            {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ contents: [{ parts: [{ text: 'Hello' }] }] }),
            }
          );
          if (directRes.ok) {
            isSuccess = true;
          } else {
            const errData = await directRes.json().catch(() => ({}));
            errMsg = errData?.error?.message || `Google API 오류 (${directRes.status})`;
          }
        } catch (directErr: any) {
          errMsg = directErr?.message || '네트워크 연결 오류';
        }
      }

      if (isSuccess) {
        setTestStatus('success');
        setTestMessage('연결 성공! 유효한 Gemini API 키입니다.');
      } else {
        setTestStatus('error');
        setTestMessage(errMsg || 'API 키 검증에 실패했습니다. 키를 확인해주세요.');
      }
    } catch {
      setTestStatus('error');
      setTestMessage('연결 테스트 중 오류가 발생했습니다.');
    }
  };

  const hasGeminiKey = Boolean(getUserGeminiKey().trim());
  const hasOpenCodeKey = Boolean(getUserOpenCodeKey().trim());
  const hasCustomKey = hasGeminiKey || hasOpenCodeKey;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center wl-modal-backdrop overflow-hidden">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-6 w-full max-w-3xl shadow-2xl space-y-4 wl-modal-panel overflow-y-auto custom-scrollbar animate-in fade-in zoom-in duration-150">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="p-2.5 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/25 shrink-0">
              <Globe className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h3 className="font-extrabold text-base text-slate-900 dark:text-white">
                무료 AI 자동 로테이션 · OpenCode Zen · 개인 키 설정
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                API 키 없이 0% 실패율 우대 소프트 로테이션과 OpenCode Zen 무료 모델 자동 동기화가 동작하며, 개인 무료 OpenCode·Gemini 키도 선택 등록할 수 있습니다.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Active Mode Summary + Segmented Tab Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 flex-wrap">
            <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>현재 모드:</span>
            <span className="font-bold text-slate-900 dark:text-white">
              {AI_ENGINE_LABELS[selectedEngine].badge}
            </span>
            {hasOpenCodeKey && (
              <>
                <span className="text-slate-400">·</span>
                <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                  OpenCode 키 등록됨
                </span>
              </>
            )}
            {hasGeminiKey && (
              <>
                <span className="text-slate-400">·</span>
                <span className="font-semibold text-indigo-600 dark:text-indigo-400">
                  Gemini 키 등록됨
                </span>
              </>
            )}
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl self-start sm:self-auto flex-wrap">
            <button
              type="button"
              onClick={() => setActiveTab('status')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'status'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5" />
              <span>엔진 상태 · 사용량 차트</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('logs')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'logs'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <ScrollText className="w-3.5 h-3.5" />
              <span>시스템 로그 ({Math.min(30, registry.auditLogs.length)})</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('config')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'config'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Key className="w-3.5 h-3.5" />
              <span>엔진 선택 · 개인 키</span>
            </button>
          </div>
        </div>

        {/* Tab 1: Live Free AI Status Matrix & Usage Chart */}
        {activeTab === 'status' && (
          <FreeAiStatusDashboard
            registry={registry}
            isProbingAll={isProbingAll}
            probingProviderId={probingProviderId}
            onProbeAll={handleProbeAll}
            onProbeOne={handleProbeOne}
            onRecoverOne={handleRecoverOne}
            onOpenLogsTab={() => setActiveTab('logs')}
          />
        )}

        {/* Tab 2: Recent 30 Free AI Rotation & Standby Replacement System Logs */}
        {activeTab === 'logs' && (
          <FreeAiSystemLogsTab
            registry={registry}
            isRefreshing={isRefreshingLogs}
            onRefresh={handleRefreshLogs}
            onProbeAll={handleProbeAll}
            isProbingAll={isProbingAll}
          />
        )}

        {/* Tab 2: Manual Engine Mode Selector + Optional BYOK Gemini API Key */}
        {activeTab === 'config' && (
          <div className="space-y-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-extrabold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                  <Cpu className="w-4 h-4 text-indigo-500" />
                  <span>AI 엔진 우선순위 방식 선택 (즉시 적용)</span>
                </span>
                <button
                  type="button"
                  onClick={handleTestFreeAi}
                  disabled={testStatus === 'testing'}
                  className="px-3 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 text-[11px] font-extrabold transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0"
                >
                  무료 AI 연결 테스트
                </button>
              </div>

              <div className="space-y-1.5 max-h-[260px] overflow-y-auto pr-1">
                {ENGINE_ORDER.map((mode) => {
                  const info = AI_ENGINE_LABELS[mode];
                  const connTag = ENGINE_CONNECTION_TAG[mode];
                  const isSelected = selectedEngine === mode;
                  return (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => handleSelectEngine(mode)}
                      className={`w-full p-3 rounded-xl border text-left transition-all flex items-start justify-between gap-3 cursor-pointer ${
                        isSelected
                          ? 'bg-indigo-50/90 dark:bg-indigo-950/40 border-indigo-500 ring-1 ring-indigo-500/40'
                          : 'bg-slate-50/70 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      <div className="min-w-0 space-y-0.5">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs font-extrabold text-slate-900 dark:text-white">
                            {info.title}
                          </span>
                          <span className="text-[11px] text-slate-400">·</span>
                          <span className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                            {connTag.label}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
                          {info.subtitle}
                        </p>
                      </div>
                      <div
                        className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 mt-0.5 ${
                          isSelected
                            ? 'bg-indigo-600 border-indigo-600 text-white'
                            : 'border-slate-300 dark:border-slate-600'
                        }`}
                      >
                        {isSelected && <Check className="w-3 h-3" />}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* OpenCode Zen Live Free Model Sync & Optional Personal Free Key */}
            <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-3">
              <div className="bg-emerald-50/70 dark:bg-emerald-950/20 border border-emerald-200/80 dark:border-emerald-900/50 p-3.5 rounded-xl space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="min-w-0">
                    <span className="text-xs font-extrabold text-emerald-900 dark:text-emerald-200 flex items-center gap-1.5">
                      <Globe className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                      <span>OpenCode Zen ($0) 무료 모델 자동 동기화</span>
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-700 dark:text-emerald-300">
                        {openCodeModels.length}종 활성
                      </span>
                    </span>
                    <p className="text-[11px] text-emerald-700 dark:text-emerald-300 mt-0.5 leading-snug">
                      공식 카탈로그에서 무료($0) 모델만 자동 감지합니다. 공용 키가 혼잡(429)할 때는 아래에 개인 무료 OpenCode 키를 등록하면 우선 사용됩니다.
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={handleSyncOpenCodeModels}
                      disabled={isSyncingOpenCode}
                      className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 hover:bg-emerald-100 dark:hover:bg-slate-800 border border-emerald-500/40 text-emerald-700 dark:text-emerald-300 text-[11px] font-bold flex items-center gap-1 transition-colors cursor-pointer disabled:opacity-50"
                    >
                      <RefreshCw className={`w-3 h-3 ${isSyncingOpenCode ? 'animate-spin' : ''}`} />
                      <span>무료 모델 자동 갱신</span>
                    </button>
                    <a
                      href="https://opencode.ai/auth"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold flex items-center gap-1 text-[11px] transition-colors"
                    >
                      <span>OpenCode 무료 키 발급</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>

                {/* Live Model Pills */}
                <div className="flex flex-wrap items-center gap-1.5">
                  {openCodeModels.map((modelId) => (
                    <span
                      key={modelId}
                      className="px-2 py-0.5 rounded-md bg-white/90 dark:bg-slate-900/90 border border-emerald-500/25 text-[10px] font-mono font-bold text-slate-700 dark:text-slate-200"
                    >
                      {modelId}
                    </span>
                  ))}
                  {openCodeSyncedAt && (
                    <span className="text-[10px] text-emerald-700/80 dark:text-emerald-300/80 ml-auto">
                      {openCodeSource === 'live' ? '실시간 동기화' : openCodeSource === 'cache' ? '캐시 동기화' : '기본 목록'} · {new Date(openCodeSyncedAt).toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  )}
                </div>

                {/* Optional Personal OpenCode Zen API Key Input */}
                <div className="space-y-1.5 pt-1">
                  <label className="text-[11px] font-extrabold text-slate-700 dark:text-slate-300 flex items-center justify-between gap-2">
                    <span className="flex items-center gap-1.5">
                      <Key className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                      <span>(선택) OpenCode Zen 개인 무료 API 키:</span>
                    </span>
                    <span className="text-[10px] text-slate-500 dark:text-slate-400 font-normal">
                      {hasServerOpenCodeKey ? '서버 환경 키 설정됨 · 개인 키 우선 적용' : '비워두면 공용 프리 티어로 연결'}
                    </span>
                  </label>
                  <div className="flex items-center gap-2">
                    <div className="relative flex-1">
                      <input
                        type={showOpenCodeKey ? 'text' : 'password'}
                        value={openCodeKey}
                        onChange={(e) => setOpenCodeKey(e.target.value)}
                        placeholder="OpenCode Zen 개인 무료 키 입력 (예: sk-oc-... 또는 발급 토큰)"
                        className="w-full px-3.5 py-2 rounded-xl bg-white dark:bg-slate-900 border border-emerald-500/30 text-slate-900 dark:text-white text-xs pr-9 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-mono"
                      />
                      <button
                        type="button"
                        onClick={() => setShowOpenCodeKey(!showOpenCodeKey)}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                      >
                        {showOpenCodeKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={handleTestOpenCodeKey}
                      disabled={testStatus === 'testing'}
                      className="px-3 py-2 rounded-xl border border-emerald-500/40 bg-white dark:bg-slate-900 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-slate-800 text-[11px] font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-50"
                    >
                      OpenCode 연결 테스트
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Optional BYOK Gemini API Key Section */}
            <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-3">
              <div className="space-y-2 bg-indigo-50/50 dark:bg-indigo-950/20 border border-indigo-100 dark:border-indigo-900/40 p-3.5 rounded-xl text-xs text-indigo-900 dark:text-indigo-200">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-indigo-500" />
                    (선택) 개인 유·무료 Gemini API Key 등록
                  </span>
                  <a
                    href="https://aistudio.google.com/app/apikey"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold flex items-center gap-1 text-[11px] transition-colors shrink-0"
                  >
                    <span>AI Studio 열기</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
                <p className="text-[11px] leading-relaxed text-indigo-700 dark:text-indigo-300">
                  API 키를 등록하지 않아도 무료 AI 자동 로테이션이 바로 작동합니다. 직접 녹음한 음성을 오디오 그대로 Gemini에게 청취시켜 교정받고 싶을 때만 개인 키를 입력하세요.
                </p>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-extrabold text-slate-700 dark:text-slate-300 flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <Key className="w-3.5 h-3.5 text-amber-500" />
                    <span>Gemini API Key 입력 (선택 사항):</span>
                  </span>
                  <span className="text-[10px] text-slate-400 font-normal">예: AIzaSy...</span>
                </label>
                <div className="relative">
                  <input
                    type={showKey ? 'text' : 'password'}
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                    placeholder="비워두면 API 키 없이 무료 AI 자동 로테이션이 동작합니다"
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-xs pr-10 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => setShowKey(!showKey)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                  >
                    {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            </div>

            {testStatus !== 'idle' && (
              <div
                className={`p-3 rounded-xl border text-xs font-semibold flex items-center gap-2 ${
                  testStatus === 'testing'
                    ? 'bg-amber-500/10 border-amber-500/30 text-amber-600 dark:text-amber-400'
                    : testStatus === 'success'
                    ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-400'
                    : 'bg-rose-500/10 border-rose-500/30 text-rose-600 dark:text-rose-400'
                }`}
              >
                {testStatus === 'testing' && <RefreshCw className="w-4 h-4 animate-spin shrink-0" />}
                {testStatus === 'success' && <Check className="w-4 h-4 text-emerald-500 shrink-0" />}
                {testStatus === 'error' && <X className="w-4 h-4 text-rose-500 shrink-0" />}
                <span>{testMessage}</span>
              </div>
            )}

            <div className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed bg-slate-50 dark:bg-slate-800/30 p-3 rounded-xl border border-slate-200/70 dark:border-slate-800">
              보안 안내: 등록한 개인 Gemini · OpenCode Zen API 키는 브라우저 로컬 스토리지에만 보관되며 서버 로그나 파일에 저장되지 않고 해당 엔진 요청 시에만 전달됩니다.
            </div>
          </div>
        )}

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
          <div>
            {hasCustomKey && (
              <button
                type="button"
                onClick={handleRemove}
                className="px-3 py-2 rounded-xl border border-rose-200 dark:border-rose-900/50 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>개인 키 모두 삭제</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            {activeTab === 'config' && apiKey.trim() && (
              <button
                type="button"
                onClick={handleTestKey}
                className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 text-xs font-bold transition-all cursor-pointer"
              >
                Gemini 키 테스트
              </button>
            )}

            <button
              type="button"
              onClick={handleSave}
              className="px-5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-extrabold shadow-sm flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap"
            >
              {savedSuccess ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>적용 완료!</span>
                </>
              ) : (
                <span>설정 적용하기</span>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};


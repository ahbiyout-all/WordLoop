import React, { useState } from 'react';
import {
  Sparkles,
  Download,
  ExternalLink,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Laptop,
  Smartphone,
  Apple,
  Globe,
  X,
  Copy,
  Check,
  Github,
  Calendar,
  GitBranch,
  ArrowUpRight,
  ShieldCheck,
  Tag,
  Loader2,
} from 'lucide-react';
import {
  UpdateCheckResult,
  GitHubUpdateService,
  SelfUpdateProgress,
  GITHUB_RELEASES_URL,
  GITHUB_REPO_OWNER,
  GITHUB_REPO_NAME,
} from '../services/githubUpdateService';
import { APP_VERSION } from '../constants/version';

interface GitHubUpdateModalProps {
  isOpen: boolean;
  onClose: () => void;
  updateData: UpdateCheckResult | null;
  onRefreshCheck: () => Promise<void>;
  isChecking: boolean;
  selfUpdateProgress?: SelfUpdateProgress | null;
  onConfirmSelfUpdate?: (mode?: 'auto' | 'web' | 'apk' | 'electron') => Promise<void> | void;
}

export const GitHubUpdateModal: React.FC<GitHubUpdateModalProps> = ({
  isOpen,
  onClose,
  updateData,
  onRefreshCheck,
  isChecking,
  selfUpdateProgress = null,
  onConfirmSelfUpdate,
}) => {
  const [copiedUrl, setCopiedUrl] = useState<string | null>(null);
  const [localProgress, setLocalProgress] = useState<SelfUpdateProgress | null>(null);
  const [autoCheckOnStartup, setAutoCheckOnStartup] = useState<boolean>(() =>
    GitHubUpdateService.isAutoCheckEnabled()
  );

  React.useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const handleToggleAutoCheck = (enabled: boolean) => {
    setAutoCheckOnStartup(enabled);
    GitHubUpdateService.setAutoCheckEnabled(enabled);
  };

  const activeProgress = selfUpdateProgress ?? localProgress;
  const isSelfUpdating = Boolean(
    activeProgress &&
      activeProgress.step !== 'idle' &&
      activeProgress.step !== 'error' &&
      activeProgress.step !== 'completed'
  );

  const runSelfUpdateMode = async (mode: 'auto' | 'web' | 'apk' | 'electron') => {
    if (isSelfUpdating) return;
    if (onConfirmSelfUpdate) {
      await onConfirmSelfUpdate(mode);
      return;
    }
    try {
      await GitHubUpdateService.runSelfReplacingUpdate({
        updateData,
        preferredMode: mode,
        onFlushBackup: () => {},
        onProgress: (p) => setLocalProgress(p),
      });
    } catch {
      // Error state is already emitted via onProgress
    }
  };

  if (!isOpen) return null;

  const repoUrl = `https://github.com/${GITHUB_REPO_OWNER}/${GITHUB_REPO_NAME}`;
  const releasesUrl = GITHUB_RELEASES_URL;
  const webPagesUrl = `https://${GITHUB_REPO_OWNER}.github.io/${GITHUB_REPO_NAME}/`;

  const handleCopy = (text: string, label: string) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text);
      setCopiedUrl(label);
      setTimeout(() => setCopiedUrl(null), 2000);
    }
  };

  const isUpdate = updateData?.isUpdateAvailable ?? false;
  const currentVer = updateData?.currentVersion || APP_VERSION;
  const latestVer = updateData?.latestVersion || currentVer;
  const detectedPlatform = updateData?.platform || GitHubUpdateService.detectPlatform();

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="github-update-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isSelfUpdating) {
          onClose();
        }
      }}
      className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center wl-modal-backdrop select-none animate-in fade-in duration-200"
    >
      <div className="w-full max-w-xl wl-modal-panel bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95 duration-200">
        {/* 1. Header Banner */}
        <div className="p-4 sm:p-5 bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white border-b border-indigo-500/20 relative">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-2xl bg-indigo-500/20 border border-indigo-400/30 flex items-center justify-center text-indigo-300 shrink-0 shadow-inner">
                <Github className="w-5 h-5 text-white" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-[11px] text-slate-300 font-mono truncate">
                  <span className="font-bold text-indigo-300">Auto-Update Center</span>
                  <span aria-hidden="true">·</span>
                  <GitBranch className="w-3 h-3 text-indigo-400 inline shrink-0" />
                  <span className="truncate">
                    {GITHUB_REPO_OWNER}/{GITHUB_REPO_NAME}
                  </span>
                </div>
                <h2
                  id="github-update-title"
                  className="text-base sm:text-lg font-black tracking-tight text-white mt-0.5 truncate"
                >
                  WordLoop 자동 업데이트 & 셀프 교체 센터
                </h2>
              </div>
            </div>

            <button
              type="button"
              disabled={isSelfUpdating}
              onClick={onClose}
              className="p-2 rounded-xl hover:bg-white/10 text-slate-400 hover:text-white transition-colors shrink-0 disabled:opacity-40 cursor-pointer"
              title="닫기"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* 2. Content Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4 no-scrollbar">
          {/* SECTION 1: 버전 정보 */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-black text-slate-500 dark:text-slate-400">
              <span className="flex items-center gap-1.5">
                <Tag className="w-3.5 h-3.5 text-indigo-500" />
                <span>버전 정보</span>
              </span>
              <span className="text-[11px] font-mono">
                {detectedPlatform === 'electron'
                  ? 'Desktop App'
                  : detectedPlatform === 'android'
                  ? 'Android / Mobile'
                  : detectedPlatform === 'ios'
                  ? 'iOS Web / PWA'
                  : 'Web / PWA'}
              </span>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 grid grid-cols-2 gap-3 items-center">
              <div className="space-y-1">
                <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 block">
                  현재 실행 버전
                </span>
                <div className="flex items-baseline gap-2">
                  <span className="text-lg sm:text-xl font-black text-slate-900 dark:text-white font-mono tabular-nums">
                    v{currentVer}
                  </span>
                  <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    설치됨
                  </span>
                </div>
              </div>

              <div className="space-y-1 text-right border-l border-slate-200 dark:border-slate-700 pl-3">
                <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 block">
                  최신 배포 버전
                </span>
                <div className="flex items-baseline justify-end gap-2">
                  <span
                    className={`text-lg sm:text-xl font-black font-mono tabular-nums ${
                      isUpdate
                        ? 'text-indigo-600 dark:text-indigo-400'
                        : 'text-emerald-600 dark:text-emerald-400'
                    }`}
                  >
                    v{latestVer}
                  </span>
                  <span
                    className={`text-[11px] font-extrabold ${
                      isUpdate
                        ? 'text-rose-600 dark:text-rose-400'
                        : 'text-emerald-600 dark:text-emerald-400'
                    }`}
                  >
                    {isUpdate ? '업데이트 가능' : '최신 상태'}
                  </span>
                </div>
              </div>
            </div>

            {isUpdate ? (
              <div className="p-3.5 rounded-2xl bg-indigo-500/10 border border-indigo-500/30 text-indigo-950 dark:text-indigo-200 text-xs flex items-start gap-2.5">
                <Sparkles className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <span className="font-extrabold text-indigo-700 dark:text-indigo-300 block">
                    새 버전(v{latestVer})이 준비되었습니다. 확인 시 자동 셀프 교체를 진행합니다.
                  </span>
                  <p className="text-[11px] leading-relaxed text-slate-600 dark:text-slate-300">
                    학습 데이터를 먼저 무손실 백업한 뒤, 구버전 캐시·패키지를 자동으로 교체하고 최신 버전으로 재실행합니다.
                  </p>
                </div>
              </div>
            ) : (
              <div className="p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-800 dark:text-emerald-300 text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                <span className="font-bold">
                  현재 WordLoop 최신 버전(v{currentVer})을 사용 중입니다. (필요 시 아래 버튼으로 강제 셀프 재동기화 가능)
                </span>
              </div>
            )}
          </div>

          {/* SECTION 2: 실시간 자동 셀프 교체 업데이트 실행 상태 */}
          {activeProgress && activeProgress.step !== 'idle' && (
            <div
              className={`p-4 rounded-2xl border-2 space-y-2.5 animate-in fade-in duration-150 ${
                activeProgress.step === 'error'
                  ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-400/60 text-rose-900 dark:text-rose-100'
                  : activeProgress.step === 'completed'
                  ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-400/60 text-emerald-900 dark:text-emerald-100'
                  : 'bg-indigo-50 dark:bg-indigo-950/50 border-indigo-400/60 text-indigo-950 dark:text-indigo-100'
              }`}
            >
              <div className="flex items-center justify-between text-xs font-black">
                <span className="flex items-center gap-2">
                  {isSelfUpdating ? (
                    <Loader2 className="w-4 h-4 animate-spin text-indigo-500 shrink-0" />
                  ) : activeProgress.step === 'error' ? (
                    <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
                  ) : (
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  )}
                  <span>{activeProgress.message}</span>
                </span>
                <span className="font-mono tabular-nums text-xs">
                  {activeProgress.progressPct}%
                </span>
              </div>

              <div className="w-full h-2.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ease-out ${
                    activeProgress.step === 'error'
                      ? 'bg-rose-500'
                      : activeProgress.step === 'completed'
                      ? 'bg-emerald-500'
                      : 'bg-gradient-to-r from-indigo-500 to-purple-500'
                  }`}
                  style={{ width: `${Math.max(5, activeProgress.progressPct)}%` }}
                />
              </div>

              {activeProgress.detail && (
                <p className="text-[11px] opacity-85 leading-relaxed">
                  {activeProgress.detail}
                </p>
              )}
            </div>
          )}

          {/* Primary Confirm & Self-Replace Action Button */}
          <div className="space-y-2.5">
            <button
              type="button"
              disabled={isSelfUpdating}
              onClick={() => runSelfUpdateMode('auto')}
              className="w-full p-4 rounded-2xl bg-gradient-to-r from-indigo-600 via-indigo-500 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-black text-sm flex items-center justify-between shadow-lg shadow-indigo-600/25 active:scale-[0.98] transition-all disabled:opacity-60 cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center text-white shrink-0">
                  {isSelfUpdating ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <RefreshCw className="w-5 h-5" />
                  )}
                </div>
                <div className="text-left">
                  <div className="text-sm sm:text-base font-black leading-tight">
                    {isSelfUpdating
                      ? '자동 셀프 교체 업데이트 진행 중...'
                      : isUpdate
                      ? `확인 · v${latestVer} 자동 셀프 교체 업데이트`
                      : `확인 · v${latestVer} 캐시 점검 및 셀프 재동기화`}
                  </div>
                  <div className="text-[11px] font-normal text-indigo-100 mt-0.5">
                    {detectedPlatform === 'electron'
                      ? '학습 백업 → 설치 파일 다운로드·검증 → 자동 교체 및 재실행'
                      : '학습 백업 → 구버전 캐시·워커 정리 → 최신 버전 즉시 전환'}
                  </div>
                </div>
              </div>
              <CheckCircle2 className="w-5 h-5 text-white/90 shrink-0" />
            </button>

            {/* Quick Device-Specific Buttons Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
              {/* Android APK Direct Self-Update */}
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <Smartphone className="w-4 h-4 text-emerald-500 shrink-0" />
                  <div className="min-w-0">
                    <span className="font-extrabold text-xs text-slate-800 dark:text-slate-200 block truncate">
                      Android (.apk)
                    </span>
                    <span className="text-[10px] text-slate-400 block truncate">
                      스트림 검증 후 덮어쓰기 설치
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => runSelfUpdateMode('apk')}
                  disabled={isSelfUpdating}
                  className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1 active:scale-95 transition-all shrink-0 shadow-sm disabled:opacity-50 cursor-pointer whitespace-nowrap"
                  title="WordLoop APK 실시간 다운로드 & 무결성 검증"
                >
                  <Download className="w-3 h-3" />
                  <span>APK 교체</span>
                </button>
              </div>

              {/* PWA / Web Self-Replace */}
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <Globe className="w-4 h-4 text-teal-500 shrink-0" />
                  <div className="min-w-0">
                    <span className="font-extrabold text-xs text-slate-800 dark:text-slate-200 block truncate">
                      PWA / Web 브라우저
                    </span>
                    <span className="text-[10px] text-slate-400 block truncate">
                      캐시 비우기 · 즉시 교체 재시작
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={isSelfUpdating}
                  onClick={() => runSelfUpdateMode('web')}
                  className="px-2.5 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-500 text-white font-bold text-xs flex items-center gap-1 active:scale-95 transition-all shrink-0 disabled:opacity-50 cursor-pointer whitespace-nowrap"
                  title="PWA 서비스 워커 및 웹 캐시 교체 후 새로고침"
                >
                  <RefreshCw className="w-3 h-3" />
                  <span>웹 교체</span>
                </button>
              </div>

              {/* PC Windows */}
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <Laptop className="w-4 h-4 text-blue-500 shrink-0" />
                  <div className="min-w-0">
                    <span className="font-extrabold text-xs text-slate-800 dark:text-slate-200 block truncate">
                      Windows PC (.exe)
                    </span>
                    <span className="text-[10px] text-slate-400 block truncate">
                      {detectedPlatform === 'electron' ? '자동 교체 설치기' : '데스크톱 인스톨러'}
                    </span>
                  </div>
                </div>
                {detectedPlatform === 'electron' && updateData?.downloadUrlPC ? (
                  <button
                    type="button"
                    disabled={isSelfUpdating}
                    onClick={() => runSelfUpdateMode('electron')}
                    className="px-2.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs flex items-center gap-1 active:scale-95 transition-all shrink-0 cursor-pointer whitespace-nowrap"
                  >
                    <Download className="w-3 h-3" />
                    <span>자동 교체</span>
                  </button>
                ) : updateData?.downloadUrlPC ? (
                  <a
                    href={updateData.downloadUrlPC}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-2.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs flex items-center gap-1 active:scale-95 transition-all shrink-0 whitespace-nowrap"
                  >
                    <Download className="w-3 h-3" />
                    <span>받기</span>
                  </a>
                ) : (
                  <a
                    href={releasesUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-2.5 py-1.5 rounded-lg bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 font-bold text-[11px] flex items-center gap-1 active:scale-95 transition-all shrink-0 whitespace-nowrap"
                  >
                    <span>릴리스</span>
                  </a>
                )}
              </div>

              {/* iPhone / iOS PWA */}
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <Apple className="w-4 h-4 text-purple-500 shrink-0" />
                  <div className="min-w-0">
                    <span className="font-extrabold text-xs text-slate-800 dark:text-slate-200 block truncate">
                      iPhone / iPad (iOS)
                    </span>
                    <span className="text-[10px] text-slate-400 block truncate">
                      홈 화면에 추가 PWA
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    const btn = document.querySelector('[title*="홈 화면에 추가"]') as HTMLElement;
                    if (btn) btn.click();
                  }}
                  className="px-2.5 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs flex items-center gap-1 active:scale-95 transition-all shrink-0 cursor-pointer whitespace-nowrap"
                >
                  <span>가이드</span>
                </button>
              </div>
            </div>

            {/* Auto-Check & Notify Toggle Card */}
            <div className="p-3 rounded-2xl bg-indigo-500/10 border border-indigo-500/25 flex items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2 min-w-0">
                <ShieldCheck className="w-4 h-4 text-indigo-500 shrink-0" />
                <div className="min-w-0">
                  <span className="font-extrabold text-slate-800 dark:text-slate-200 block truncate">
                    자동 업데이트 감지 알림 (확인 후 교체)
                  </span>
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 block truncate">
                    새 버전 발견 시 먼저 알림을 띄우고, 사용자 확인 시에만 자동 셀프 교체를 시작합니다.
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => handleToggleAutoCheck(!autoCheckOnStartup)}
                className={`px-3 py-1 rounded-full text-[11px] font-black border transition-all cursor-pointer shrink-0 whitespace-nowrap ${
                  autoCheckOnStartup
                    ? 'bg-indigo-600 text-white border-indigo-500 shadow-xs'
                    : 'bg-slate-200 dark:bg-slate-800 text-slate-500 border-slate-300 dark:border-slate-700'
                }`}
              >
                {autoCheckOnStartup ? '켜짐 (ON)' : '꺼짐 (OFF)'}
              </button>
            </div>
          </div>

          {/* SECTION 3: 깃허브 경로 */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-black text-slate-500 dark:text-slate-400">
              <span className="flex items-center gap-1.5">
                <Github className="w-3.5 h-3.5 text-slate-700 dark:text-slate-300" />
                <span>깃허브 경로</span>
              </span>
              <span className="text-[11px] font-mono">verified repo</span>
            </div>

            <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 space-y-2">
              {[
                { key: 'repo', badge: 'Repo', url: repoUrl, title: '저장소' },
                { key: 'releases', badge: 'Releases', url: releasesUrl, title: '릴리스' },
                { key: 'pages', badge: 'Web', url: webPagesUrl, title: '웹 앱' },
              ].map((row) => (
                <div
                  key={row.key}
                  className="flex items-center justify-between gap-2 p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs"
                >
                  <div className="min-w-0 flex items-center gap-2">
                    <span className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 shrink-0 font-mono">
                      {row.badge}
                    </span>
                    <span className="font-mono text-slate-800 dark:text-slate-200 truncate text-[11px]">
                      {row.url}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleCopy(row.url, row.key)}
                      className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
                      title={`${row.title} 주소 복사`}
                    >
                      {copiedUrl === row.key ? (
                        <Check className="w-3.5 h-3.5 text-emerald-500" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                    <a
                      href={row.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                      title={`${row.title} 열기`}
                    >
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* SECTION 4: 릴리스 패치 노트 내역 */}
          {updateData?.releaseNotes && (
            <div className="space-y-1.5 pt-1">
              <div className="flex items-center justify-between text-xs font-black text-slate-600 dark:text-slate-300">
                <span className="flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-indigo-500" />
                  <span>최신 릴리스 패치 노트</span>
                </span>
                <span className="text-[10px] text-slate-400 font-mono tabular-nums">
                  {new Date(updateData.publishedAt).toLocaleDateString()}
                </span>
              </div>
              <div className="p-3.5 rounded-2xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 max-h-36 overflow-y-auto text-xs text-slate-700 dark:text-slate-300 leading-relaxed font-mono whitespace-pre-wrap no-scrollbar">
                {updateData.releaseNotes}
              </div>
            </div>
          )}
        </div>

        {/* 3. Footer Actions */}
        <div className="p-3 sm:p-4 bg-slate-50 dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
          <button
            type="button"
            onClick={() => onRefreshCheck()}
            disabled={isChecking || isSelfUpdating}
            className="px-3.5 py-2 rounded-xl bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-extrabold flex items-center gap-1.5 transition-all disabled:opacity-50 cursor-pointer whitespace-nowrap"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isChecking ? 'animate-spin' : ''}`} />
            <span>{isChecking ? '최신 버전 확인 중...' : '지금 다시 확인'}</span>
          </button>

          <div className="flex items-center gap-2">
            <a
              href={updateData?.htmlUrl || releasesUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold flex items-center gap-1.5 transition-all shadow-sm whitespace-nowrap"
            >
              <span>GitHub 릴리스</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>

            <button
              type="button"
              disabled={isSelfUpdating}
              onClick={onClose}
              className="px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white font-bold transition-colors disabled:opacity-40 cursor-pointer whitespace-nowrap"
            >
              닫기
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

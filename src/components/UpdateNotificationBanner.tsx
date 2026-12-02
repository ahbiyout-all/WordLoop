import React from 'react';
import {
  ArrowUpCircle,
  CheckCircle2,
  Loader2,
  RefreshCw,
  AlertTriangle,
  X,
  FileText,
} from 'lucide-react';
import {
  SelfUpdateProgress,
  UpdateCheckResult,
} from '../services/githubUpdateService';

interface UpdateNotificationBannerProps {
  updateData: UpdateCheckResult;
  selfUpdateProgress: SelfUpdateProgress | null;
  onConfirmSelfUpdate: () => void;
  onOpenDetails: () => void;
  onDismiss: () => void;
}

export const UpdateNotificationBanner: React.FC<UpdateNotificationBannerProps> = ({
  updateData,
  selfUpdateProgress,
  onConfirmSelfUpdate,
  onOpenDetails,
  onDismiss,
}) => {
  const isUpdating = Boolean(
    selfUpdateProgress &&
      selfUpdateProgress.step !== 'idle' &&
      selfUpdateProgress.step !== 'error' &&
      selfUpdateProgress.step !== 'completed'
  );
  const isError = selfUpdateProgress?.step === 'error';
  const isCompleted = selfUpdateProgress?.step === 'completed';

  const sourceText =
    updateData.updateSource === 'server'
      ? '실시간 웹 빌드'
      : updateData.updateSource === 'github'
      ? 'GitHub 릴리스'
      : updateData.updateSource === 'both'
      ? '서버 · GitHub 릴리스'
      : updateData.updateSource === 'service_worker'
      ? 'PWA 대기 빌드'
      : '신규 빌드';

  return (
    <aside
      role="status"
      aria-live="polite"
      className="fixed top-[calc(3.5rem+var(--wl-safe-top))] md:top-[calc(4rem+var(--wl-safe-top))] left-1/2 -translate-x-1/2 z-50 w-[94%] max-w-2xl animate-in fade-in slide-in-from-top-3 duration-200 pointer-events-auto"
    >
      <div className="rounded-2xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-indigo-200 dark:border-indigo-500/40 shadow-2xl p-3.5 sm:p-4 text-slate-900 dark:text-slate-100 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          {/* Left Message */}
          <div className="flex items-start gap-3 min-w-0">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                isError
                  ? 'bg-rose-500/15 text-rose-600 dark:text-rose-400'
                  : isCompleted
                  ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                  : 'bg-indigo-600 text-white'
              }`}
            >
              {isUpdating ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : isError ? (
                <AlertTriangle className="w-5 h-5" />
              ) : isCompleted ? (
                <CheckCircle2 className="w-5 h-5" />
              ) : (
                <ArrowUpCircle className="w-5 h-5" />
              )}
            </div>

            <div className="min-w-0 space-y-0.5">
              <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                <span className="font-semibold text-indigo-600 dark:text-indigo-400">
                  새 업데이트 알림
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums font-bold text-slate-800 dark:text-slate-200">
                  v{updateData.currentVersion} → v{updateData.latestVersion}
                </span>
                <span aria-hidden="true">·</span>
                <span>{sourceText}</span>
              </div>

              <p className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                {selfUpdateProgress && selfUpdateProgress.step !== 'idle'
                  ? selfUpdateProgress.message
                  : `WordLoop v${updateData.latestVersion} 업데이트가 준비되었습니다. 확인 시 자동 셀프 교체를 진행합니다.`}
              </p>

              {selfUpdateProgress?.detail && (
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  {selfUpdateProgress.detail}
                </p>
              )}
            </div>
          </div>

          {/* Right Action Controls */}
          <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-center">
            {!isUpdating && !isCompleted && (
              <>
                <button
                  type="button"
                  onClick={onOpenDetails}
                  className="min-h-[40px] px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>상세 보기</span>
                </button>

                <button
                  type="button"
                  onClick={onConfirmSelfUpdate}
                  className="min-h-[40px] px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>{isError ? '다시 시도' : '확인 · 자동 교체'}</span>
                </button>
              </>
            )}

            {!isUpdating && (
              <button
                type="button"
                onClick={onDismiss}
                aria-label="업데이트 알림 닫기"
                title="나중에 업데이트"
                className="min-h-[40px] min-w-[40px] rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center transition-colors shrink-0 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Live Progress Track during Self-Replacement */}
        {selfUpdateProgress && selfUpdateProgress.step !== 'idle' && (
          <div className="space-y-1.5 pt-1">
            <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  isError
                    ? 'bg-rose-500'
                    : isCompleted
                    ? 'bg-emerald-500'
                    : 'bg-indigo-600 dark:bg-indigo-500'
                }`}
                style={{ width: `${Math.max(5, selfUpdateProgress.progressPct)}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 font-mono tabular-nums">
              <span>
                1. 안전 백업 · 2. 패키지/캐시 검증 · 3. 셀프 교체 재시작
              </span>
              <span className="font-bold text-slate-700 dark:text-slate-200">
                {selfUpdateProgress.progressPct}%
              </span>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};

import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  RefreshCw,
  RotateCcw,
  ScrollText,
  ShieldAlert,
  Shuffle,
  Wrench,
} from 'lucide-react';
import {
  FreeAiAuditEvent,
  FreeAiAuditEventType,
  FreeAiProviderId,
  FreeAiRegistrySnapshot,
} from '../types/freeAi';

interface FreeAiSystemLogsTabProps {
  registry: FreeAiRegistrySnapshot;
  isRefreshing: boolean;
  onRefresh: () => void;
  onProbeAll: () => void;
  isProbingAll: boolean;
}

type LogCategoryFilter = 'all' | 'replacement' | 'rotation' | 'health';

const MAX_DISPLAY_LOGS = 30;

function formatLogTimestamp(iso: string | null): string {
  if (!iso) return '-';
  const ms = Date.parse(iso);
  if (!Number.isFinite(ms)) return '-';
  const d = new Date(ms);
  const now = new Date();
  const sameDay =
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate();
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  const ss = String(d.getSeconds()).padStart(2, '0');
  if (sameDay) return `오늘 ${hh}:${mm}:${ss}`;
  return `${d.getMonth() + 1}/${d.getDate()} ${hh}:${mm}:${ss}`;
}

function getSourceLabel(source?: FreeAiAuditEvent['source']): string | null {
  switch (source) {
    case 'server':
      return '서버 프록시';
    case 'browser':
      return '브라우저 직결';
    case 'scheduler':
      return '일일 스케줄러';
    case 'manual':
      return '수동 실행';
    default:
      return null;
  }
}

function getEventMeta(type: FreeAiAuditEventType): {
  label: string;
  accentText: string;
  accentBorder: string;
  dotColor: string;
  icon: React.ReactNode;
} {
  switch (type) {
    case 'auto_replaced':
      return {
        label: '예비 풀 교체',
        accentText: 'text-rose-700 dark:text-rose-400',
        accentBorder: 'border-l-rose-500',
        dotColor: 'bg-rose-500',
        icon: <ShieldAlert className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400 shrink-0" />,
      };
    case 'failover_rotated':
      return {
        label: '장애 대체 전환',
        accentText: 'text-amber-700 dark:text-amber-400',
        accentBorder: 'border-l-amber-500',
        dotColor: 'bg-amber-500',
        icon: <AlertTriangle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />,
      };
    case 'rate_limit_rotated':
      return {
        label: '사용량 분산 (429)',
        accentText: 'text-amber-700 dark:text-amber-400',
        accentBorder: 'border-l-amber-400',
        dotColor: 'bg-amber-400',
        icon: <Shuffle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />,
      };
    case 'weighted_rotated':
      return {
        label: '가중치 로테이션',
        accentText: 'text-indigo-700 dark:text-indigo-400',
        accentBorder: 'border-l-indigo-500',
        dotColor: 'bg-indigo-500',
        icon: <Shuffle className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 shrink-0" />,
      };
    case 'failure_recheck':
      return {
        label: '실패 재검증',
        accentText: 'text-orange-700 dark:text-orange-400',
        accentBorder: 'border-l-orange-500',
        dotColor: 'bg-orange-500',
        icon: <AlertTriangle className="w-3.5 h-3.5 text-orange-600 dark:text-orange-400 shrink-0" />,
      };
    case 'recovered':
      return {
        label: '자동 복구',
        accentText: 'text-emerald-700 dark:text-emerald-400',
        accentBorder: 'border-l-emerald-500',
        dotColor: 'bg-emerald-500',
        icon: <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />,
      };
    case 'manual_reset':
      return {
        label: '수동 복구',
        accentText: 'text-cyan-700 dark:text-cyan-400',
        accentBorder: 'border-l-cyan-500',
        dotColor: 'bg-cyan-500',
        icon: <RotateCcw className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400 shrink-0" />,
      };
    case 'daily_check':
    default:
      return {
        label: '정기 · 전체 점검',
        accentText: 'text-slate-700 dark:text-slate-300',
        accentBorder: 'border-l-slate-400',
        dotColor: 'bg-slate-400',
        icon: <Wrench className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 shrink-0" />,
      };
  }
}

export const FreeAiSystemLogsTab: React.FC<FreeAiSystemLogsTabProps> = ({
  registry,
  isRefreshing,
  onRefresh,
  onProbeAll,
  isProbingAll,
}) => {
  const [filter, setFilter] = useState<LogCategoryFilter>('all');

  const providerNameMap = useMemo(() => {
    const map = new Map<FreeAiProviderId, string>();
    for (const p of registry.providers) {
      map.set(p.id, p.name);
    }
    return map;
  }, [registry.providers]);

  const recent30 = useMemo(
    () => registry.auditLogs.slice(0, MAX_DISPLAY_LOGS),
    [registry.auditLogs]
  );

  const stats = useMemo(() => {
    let replacements = 0;
    let rotations = 0;
    let healthEvents = 0;
    for (const ev of recent30) {
      if (ev.type === 'auto_replaced') replacements++;
      else if (
        ev.type === 'weighted_rotated' ||
        ev.type === 'failover_rotated' ||
        ev.type === 'rate_limit_rotated'
      ) {
        rotations++;
      } else {
        healthEvents++;
      }
    }
    return { total: recent30.length, replacements, rotations, healthEvents };
  }, [recent30]);

  const activeReplacements = useMemo(() => {
    return registry.providers
      .filter((p) => p.status === 'quarantined' || p.replacedByProviderId)
      .map((failing) => {
        const replacementName = failing.replacedByProviderId
          ? providerNameMap.get(failing.replacedByProviderId) || failing.replacedByProviderId
          : null;
        return {
          id: failing.id,
          failingName: failing.name,
          reason: failing.quarantineReason || '응답 장애',
          replacementName,
        };
      });
  }, [registry.providers, providerNameMap]);

  const filteredLogs = useMemo(() => {
    if (filter === 'all') return recent30;
    return recent30.filter((ev) => {
      if (filter === 'replacement') return ev.type === 'auto_replaced';
      if (filter === 'rotation') {
        return (
          ev.type === 'weighted_rotated' ||
          ev.type === 'failover_rotated' ||
          ev.type === 'rate_limit_rotated'
        );
      }
      return (
        ev.type === 'daily_check' ||
        ev.type === 'failure_recheck' ||
        ev.type === 'recovered' ||
        ev.type === 'manual_reset'
      );
    });
  }, [recent30, filter]);

  return (
    <div className="space-y-4">
      {/* Top KPI Summary Strip */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
        <div className="grid grid-cols-4 gap-3 flex-1">
          <div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">최근 로그</div>
            <div className="text-base font-bold text-slate-900 dark:text-slate-100 font-mono tabular-nums mt-0.5">
              {stats.total}
              <span className="text-[11px] font-normal text-slate-400"> / 30건</span>
            </div>
          </div>
          <div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">예비 풀 교체</div>
            <div className="text-base font-bold text-rose-700 dark:text-rose-400 font-mono tabular-nums mt-0.5">
              {stats.replacements}건
            </div>
          </div>
          <div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">로테이션·대체</div>
            <div className="text-base font-bold text-indigo-700 dark:text-indigo-400 font-mono tabular-nums mt-0.5">
              {stats.rotations}건
            </div>
          </div>
          <div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">점검·복구</div>
            <div className="text-base font-bold text-emerald-700 dark:text-emerald-400 font-mono tabular-nums mt-0.5">
              {stats.healthEvents}건
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onRefresh}
            disabled={isRefreshing || isProbingAll}
            className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span>로그 새로고침</span>
          </button>
          <button
            type="button"
            onClick={onProbeAll}
            disabled={isProbingAll}
            className="px-3 py-2 rounded-lg bg-slate-900 dark:bg-emerald-500 hover:bg-slate-800 dark:hover:bg-emerald-400 text-white dark:text-slate-950 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isProbingAll ? 'animate-spin' : ''}`} />
            <span>{isProbingAll ? '점검 중...' : '전체 점검'}</span>
          </button>
        </div>
      </div>

      {/* Live Active Failover / Replacement Banner */}
      {activeReplacements.length > 0 && (
        <div className="rounded-xl border border-rose-200 dark:border-rose-900/50 bg-rose-50/70 dark:bg-rose-950/20 p-3 space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-extrabold text-rose-800 dark:text-rose-300">
            <ShieldAlert className="w-4 h-4 shrink-0" />
            <span>현재 활성 중인 장애 격리 · 예비 풀 대체 현황 ({activeReplacements.length}건)</span>
          </div>
          <div className="space-y-1.5">
            {activeReplacements.map((item) => (
              <div
                key={item.id}
                className="flex flex-wrap items-center gap-2 text-[11px] bg-white/80 dark:bg-slate-900/70 border border-rose-200/70 dark:border-rose-900/40 rounded-lg px-2.5 py-1.5"
              >
                <span className="font-bold text-rose-700 dark:text-rose-300 line-through decoration-rose-400">
                  {item.failingName}
                </span>
                <span className="text-slate-500 dark:text-slate-400">({item.reason})</span>
                <ArrowRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                {item.replacementName ? (
                  <span className="font-extrabold text-emerald-700 dark:text-emerald-300">
                    {item.replacementName} 승격 가동 중
                  </span>
                ) : (
                  <span className="font-semibold text-slate-600 dark:text-slate-400">
                    격리됨 (다른 활성 엔진으로 분산)
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Filter Bar */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
          <ScrollText className="w-3.5 h-3.5 text-indigo-500" />
          <span>자동 로테이션 · 예비 풀 교체 시스템 로그 (최근 30건)</span>
        </div>

        <div className="flex items-center gap-1 p-0.5 bg-slate-100 dark:bg-slate-800 rounded-lg">
          {(
            [
              ['all', `전체 (${stats.total})`],
              ['replacement', `예비 풀 교체 (${stats.replacements})`],
              ['rotation', `로테이션·대체 (${stats.rotations})`],
              ['health', `점검·복구 (${stats.healthEvents})`],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              className={`px-2.5 py-1 text-[11px] font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                filter === key
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* 30-Record Log Timeline */}
      <div className="border border-slate-200 dark:border-slate-800 rounded-xl divide-y divide-slate-200/80 dark:divide-slate-800/80 max-h-[340px] overflow-y-auto bg-white dark:bg-slate-900/60">
        {filteredLogs.length === 0 ? (
          <div className="px-4 py-10 text-center space-y-1.5">
            <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              {stats.total === 0
                ? '아직 기록된 로테이션 또는 예비 풀 교체 로그가 없습니다.'
                : '선택한 분류에 해당하는 시스템 로그가 없습니다.'}
            </p>
            <p className="text-[11px] text-slate-400">
              AI 기능을 사용하거나 상단 [전체 점검]을 실행하면 엔진 전환 및 예비 풀 승격 이력이 최대 30건까지 표시됩니다.
            </p>
          </div>
        ) : (
          filteredLogs.map((ev, index) => {
            const meta = getEventMeta(ev.type);
            const fromId = ev.previousProviderId || (ev.replacementProviderId ? ev.providerId : undefined);
            const toId = ev.replacementProviderId;
            const showTransition = Boolean(fromId && toId && fromId !== toId);
            const fromName = fromId ? providerNameMap.get(fromId) || fromId : null;
            const toName = toId ? providerNameMap.get(toId) || toId : null;
            const sourceLabel = getSourceLabel(ev.source);

            return (
              <div
                key={ev.id}
                className={`px-3.5 py-2.5 border-l-4 ${meta.accentBorder} hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors space-y-1.5`}
              >
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-[10px] font-mono tabular-nums text-slate-400">
                      #{String(index + 1).padStart(2, '0')}
                    </span>
                    {meta.icon}
                    <span className={`text-[11px] font-extrabold ${meta.accentText}`}>
                      {meta.label}
                    </span>
                    {sourceLabel && (
                      <>
                        <span className="text-slate-300 dark:text-slate-600">·</span>
                        <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400">
                          {sourceLabel}
                        </span>
                      </>
                    )}
                  </div>

                  <span className="text-[10px] text-slate-400 font-mono tabular-nums flex items-center gap-1 whitespace-nowrap shrink-0">
                    <Clock className="w-3 h-3" />
                    <span>{formatLogTimestamp(ev.timestamp)}</span>
                  </span>
                </div>

                {/* Explicit Engine Transition Row (Before -> After) */}
                {showTransition && fromName && toName && (
                  <div className="flex items-center gap-1.5 flex-wrap text-[11px] bg-slate-50 dark:bg-slate-800/70 border border-slate-200/70 dark:border-slate-700/70 rounded-lg px-2.5 py-1">
                    <span className="font-semibold text-slate-700 dark:text-slate-300">
                      {fromName}
                    </span>
                    {ev.reason && (
                      <span className="text-[10px] text-rose-600 dark:text-rose-400">
                        ({ev.reason})
                      </span>
                    )}
                    <ArrowRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="font-extrabold text-emerald-700 dark:text-emerald-300">
                      {toName}
                    </span>
                  </div>
                )}

                <div className="flex items-baseline justify-between gap-3 flex-wrap">
                  <p className="text-xs text-slate-700 dark:text-slate-200 leading-snug">
                    {ev.message}
                  </p>
                  {(typeof ev.latencyMs === 'number' || typeof ev.remainingPct === 'number') && (
                    <div className="text-[10px] font-mono tabular-nums text-slate-500 dark:text-slate-400 whitespace-nowrap shrink-0">
                      {typeof ev.remainingPct === 'number' ? `잔여 ${ev.remainingPct}%` : ''}
                      {typeof ev.remainingPct === 'number' && typeof ev.latencyMs === 'number' ? ' · ' : ''}
                      {typeof ev.latencyMs === 'number' ? `${ev.latencyMs}ms` : ''}
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

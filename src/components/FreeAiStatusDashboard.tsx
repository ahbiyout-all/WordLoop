import React, { useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Clock,
  RefreshCw,
  RotateCcw,
  ShieldAlert,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { FreeAiProviderId, FreeAiProviderRecord, FreeAiRegistrySnapshot } from '../types/freeAi';
import { computeSoftReliabilityAdjustment } from '../services/freeAiService';

interface FreeAiStatusDashboardProps {
  registry: FreeAiRegistrySnapshot;
  isProbingAll: boolean;
  probingProviderId: FreeAiProviderId | null;
  onProbeAll: () => void;
  onProbeOne: (providerId: FreeAiProviderId) => void;
  onRecoverOne: (providerId: FreeAiProviderId) => void;
  onOpenLogsTab?: () => void;
}

type PoolFilter = 'all' | 'active' | 'standby' | 'quarantined';
type ChartMetric = 'quota' | 'weight' | 'usage' | 'latency';

function formatShortTime(iso: string | null): string {
  if (!iso) return '미실행';
  const ms = Date.parse(iso);
  if (!Number.isFinite(ms)) return '미실행';
  const d = new Date(ms);
  const now = new Date();
  const sameDay =
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate();
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  if (sameDay) return `오늘 ${hh}:${mm}`;
  return `${d.getMonth() + 1}/${d.getDate()} ${hh}:${mm}`;
}

function getAuditTypeLabel(type: string): string {
  switch (type) {
    case 'auto_replaced':
      return '예비 풀 교체';
    case 'failover_rotated':
      return '장애 대체';
    case 'weighted_rotated':
      return '가중치 로테이션';
    case 'recovered':
      return '자동 복구';
    case 'daily_check':
      return '정기 점검';
    case 'failure_recheck':
      return '실패 재검증';
    case 'rate_limit_rotated':
      return '사용량 분산';
    case 'manual_reset':
      return '수동 복구';
    default:
      return '시스템';
  }
}

export const FreeAiStatusDashboard: React.FC<FreeAiStatusDashboardProps> = ({
  registry,
  isProbingAll,
  probingProviderId,
  onProbeAll,
  onProbeOne,
  onRecoverOne,
  onOpenLogsTab,
}) => {
  const [poolFilter, setPoolFilter] = useState<PoolFilter>('all');
  const [chartMetric, setChartMetric] = useState<ChartMetric>('quota');

  const activeProviders = useMemo(
    () => registry.providers.filter((p) => p.poolTier === 'active'),
    [registry.providers]
  );
  const healthyActiveCount = useMemo(
    () => activeProviders.filter((p) => p.status === 'healthy').length,
    [activeProviders]
  );
  const quarantinedCount = useMemo(
    () => registry.providers.filter((p) => p.status === 'quarantined').length,
    [registry.providers]
  );
  const avgRemainingPct = useMemo(() => {
    if (activeProviders.length === 0) return 0;
    const sum = activeProviders.reduce((acc, p) => acc + p.remainingQuotaRatio, 0);
    return Math.round((sum / activeProviders.length) * 100);
  }, [activeProviders]);

  const reliabilityOverview = useMemo(() => {
    let totalSuccess = 0;
    let totalFailure = 0;
    let boostedCount = 0;
    for (const p of registry.providers) {
      totalSuccess += p.totalSuccessCount;
      totalFailure += p.totalFailureCount;
      const adj = computeSoftReliabilityAdjustment(p);
      const bonus = typeof p.softReliabilityBonus === 'number' ? p.softReliabilityBonus : adj.softBonusPoints;
      if (bonus > 0 && p.status !== 'quarantined') boostedCount++;
    }
    const attempts = totalSuccess + totalFailure;
    const avgFailPct = attempts > 0 ? Number(((totalFailure / attempts) * 100).toFixed(1)) : 0;
    return { avgFailPct, boostedCount, attempts };
  }, [registry.providers]);

  const filteredProviders = useMemo(() => {
    const list = registry.providers.filter((p) => {
      if (poolFilter === 'active') return p.poolTier === 'active';
      if (poolFilter === 'standby') return p.poolTier === 'standby';
      if (poolFilter === 'quarantined') return p.status === 'quarantined' || p.status === 'degraded';
      return true;
    });
    return [...list].sort((a, b) => {
      if (a.poolTier !== b.poolTier) return a.poolTier === 'active' ? -1 : 1;
      return b.rotationWeight - a.rotationWeight;
    });
  }, [registry.providers, poolFilter]);

  const providerNameMap = useMemo(() => {
    const map = new Map<FreeAiProviderId, string>();
    for (const p of registry.providers) {
      map.set(p.id, p.name);
    }
    return map;
  }, [registry.providers]);

  const chartData = useMemo(() => {
    return registry.providers
      .filter((p) => p.transport !== 'on_device' || p.totalSuccessCount > 0)
      .map((p) => {
        const adj = computeSoftReliabilityAdjustment(p);
        const failRate = typeof p.failureRate === 'number' ? p.failureRate : adj.failureRate;
        const softBonus =
          typeof p.softReliabilityBonus === 'number' ? p.softReliabilityBonus : adj.softBonusPoints;
        return {
          id: p.id,
          label: p.shortLabel,
          fullName: p.name,
          poolLabel: p.poolTier === 'active' ? '활성 슬롯' : '예비 풀',
          status: p.status,
          remainingPct: Math.round(p.remainingQuotaRatio * 100),
          dailyRequests: p.dailyRequests,
          dailyLimit: p.dailyLimit,
          hourlyRequests: p.hourlyRequests,
          latencyMs: p.ewmaLatencyMs,
          weight: p.rotationWeight,
          failureRatePct: Number((failRate * 100).toFixed(1)),
          softBonus,
          totalSuccessCount: p.totalSuccessCount,
          totalFailureCount: p.totalFailureCount,
        };
      });
  }, [registry.providers]);

  const renderStatusLabel = (p: FreeAiProviderRecord) => {
    if (p.status === 'healthy') {
      return (
        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 whitespace-nowrap">
          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
          <span>정상</span>
        </span>
      );
    }
    if (p.status === 'degraded') {
      return (
        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700 dark:text-amber-400 whitespace-nowrap">
          <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
          <span>주의</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-700 dark:text-rose-400 whitespace-nowrap">
        <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
        <span>교체됨</span>
      </span>
    );
  };

  return (
    <div className="space-y-4">
      {/* Top KPI Summary Strip & Health Sweep Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 flex-1">
          <div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">활성 정상 엔진</div>
            <div className="text-base font-bold text-slate-900 dark:text-slate-100 font-mono tabular-nums mt-0.5">
              {healthyActiveCount}/{activeProviders.length}
              {quarantinedCount > 0 && (
                <span className="text-[11px] font-medium text-rose-600 dark:text-rose-400 ml-1.5">
                  (교체 {quarantinedCount})
                </span>
              )}
            </div>
          </div>
          <div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">평균 잔여 한도</div>
            <div className="text-base font-bold text-emerald-700 dark:text-emerald-400 font-mono tabular-nums mt-0.5">
              {avgRemainingPct}%
            </div>
          </div>
          <div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">호출 실패율 · 우대</div>
            <div className="text-base font-bold text-indigo-700 dark:text-indigo-400 font-mono tabular-nums mt-0.5">
              {reliabilityOverview.avgFailPct}%
              <span className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400 ml-1.5">
                (우대 {reliabilityOverview.boostedCount})
              </span>
            </div>
          </div>
          <div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">일일 정기 점검</div>
            <div className="text-xs font-semibold text-slate-800 dark:text-slate-200 font-mono tabular-nums mt-1 flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span>{formatShortTime(registry.lastDailyCheckAt)}</span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onProbeAll}
          disabled={isProbingAll}
          className="px-4 py-2 rounded-lg bg-slate-900 dark:bg-emerald-500 hover:bg-slate-800 dark:hover:bg-emerald-400 text-white dark:text-slate-950 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isProbingAll ? 'animate-spin' : ''}`} />
          <span>{isProbingAll ? '엔진 점검 중...' : '전체 엔진 즉시 점검'}</span>
        </button>
      </div>

      {/* Usage & Quota Distribution Chart (Recharts) */}
      <div className="border border-slate-200 dark:border-slate-800 rounded-xl p-3.5 bg-slate-50/50 dark:bg-slate-800/30 space-y-2.5">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div>
            <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>무료 AI 소프트 가중치 로테이션 &amp; 사용량 분포</span>
            </h4>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
              잔여 한도·응답 속도·신뢰도를 합산하고 호출 실패율이 0%에 가까운 엔진에 소프트 가산점(최대 +16점)을 부여합니다.
            </p>
          </div>

          <div className="flex items-center gap-1 p-0.5 bg-slate-200/70 dark:bg-slate-800 rounded-lg flex-wrap">
            <button
              type="button"
              onClick={() => setChartMetric('weight')}
              className={`px-2.5 py-1 text-[11px] font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                chartMetric === 'weight'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              로테이션 가중치
            </button>
            <button
              type="button"
              onClick={() => setChartMetric('quota')}
              className={`px-2.5 py-1 text-[11px] font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                chartMetric === 'quota'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              잔여 한도 (%)
            </button>
            <button
              type="button"
              onClick={() => setChartMetric('usage')}
              className={`px-2.5 py-1 text-[11px] font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                chartMetric === 'usage'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              금일 호출량
            </button>
            <button
              type="button"
              onClick={() => setChartMetric('latency')}
              className={`px-2.5 py-1 text-[11px] font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                chartMetric === 'latency'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              응답 속도 (ms)
            </button>
          </div>
        </div>

        <div className="w-full h-44 min-w-0">
          <ResponsiveContainer width="100%" height="100%" minWidth={0}>
            <BarChart data={chartData} margin={{ top: 8, right: 8, left: -16, bottom: 4 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 10, fill: '#64748b' }}
                axisLine={false}
                tickLine={false}
                interval={0}
                angle={-18}
                textAnchor="end"
                height={42}
              />
              <YAxis
                tick={{ fontSize: 10, fill: '#64748b' }}
                axisLine={false}
                tickLine={false}
                domain={chartMetric === 'quota' || chartMetric === 'weight' ? [0, 100] : [0, 'auto']}
              />
              <Tooltip
                cursor={{ fill: 'rgba(148,163,184,0.1)' }}
                content={({ active, payload }) => {
                  if (!active || !payload || !payload.length) return null;
                  const row = payload[0].payload;
                  return (
                    <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 shadow-lg text-[11px] space-y-1">
                      <div className="font-bold text-slate-900 dark:text-white">
                        {row.fullName} · {row.poolLabel}
                      </div>
                      <div className="text-slate-600 dark:text-slate-300 font-mono tabular-nums space-y-0.5">
                        <div>
                          로테이션 가중치: {row.weight}점
                          {row.softBonus !== 0 && (
                            <span className={row.softBonus > 0 ? ' text-emerald-600 dark:text-emerald-400' : ' text-amber-600 dark:text-amber-400'}>
                              {' '}({row.softBonus > 0 ? `+${row.softBonus}` : row.softBonus} 소프트 보정)
                            </span>
                          )}
                        </div>
                        <div>
                          호출 실패율: {row.failureRatePct}% (성공 {row.totalSuccessCount} / 실패 {row.totalFailureCount})
                        </div>
                        <div>잔여 한도: {row.remainingPct}%</div>
                        <div>
                          금일 호출: {row.dailyRequests} / {row.dailyLimit}회
                        </div>
                        <div>평균 응답: {row.latencyMs}ms</div>
                      </div>
                    </div>
                  );
                }}
              />
              <Bar
                dataKey={
                  chartMetric === 'quota'
                    ? 'remainingPct'
                    : chartMetric === 'weight'
                    ? 'weight'
                    : chartMetric === 'usage'
                    ? 'dailyRequests'
                    : 'latencyMs'
                }
                radius={[4, 4, 0, 0]}
                maxBarSize={28}
              >
                {chartData.map((entry) => {
                  let fill = '#16a34a';
                  if (entry.status === 'quarantined') fill = '#dc2626';
                  else if (entry.status === 'degraded') fill = '#d97706';
                  else if (chartMetric === 'weight') fill = entry.softBonus > 0 ? '#059669' : '#4f46e5';
                  else if (chartMetric === 'usage') fill = '#2563eb';
                  else if (chartMetric === 'latency' && entry.latencyMs > 2500) fill = '#d97706';
                  return <Cell key={entry.id} fill={fill} />;
                })}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Live Engine Status Matrix */}
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
            실시간 엔진 상태판 (가중치 순 · 0% 실패율 근접 엔진 소프트 우대 적용)
          </span>
          <div className="flex items-center gap-1 p-0.5 bg-slate-100 dark:bg-slate-800 rounded-lg">
            {(
              [
                ['all', '전체'],
                ['active', '활성 슬롯'],
                ['standby', '예비 풀'],
                ['quarantined', '주의·교체'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setPoolFilter(key)}
                className={`px-2.5 py-1 text-[11px] font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  poolFilter === key
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="border border-slate-200 dark:border-slate-800 rounded-xl divide-y divide-slate-200 dark:divide-slate-800 overflow-hidden">
          {filteredProviders.length === 0 ? (
            <div className="py-6 px-4 text-center text-xs text-slate-500 dark:text-slate-400">
              선택한 상태에 해당하는 엔진이 없습니다.
            </div>
          ) : (
            filteredProviders.map((p) => {
              const remainingPct = Math.round(p.remainingQuotaRatio * 100);
              const isRowProbing = probingProviderId === p.id;
              const adj = computeSoftReliabilityAdjustment(p);
              const failRatePct = Number(
                ((typeof p.failureRate === 'number' ? p.failureRate : adj.failureRate) * 100).toFixed(1)
              );
              const softBonus =
                typeof p.softReliabilityBonus === 'number' ? p.softReliabilityBonus : adj.softBonusPoints;
              const totalAttempts = p.totalSuccessCount + p.totalFailureCount;
              return (
                <div
                  key={p.id}
                  className="px-3.5 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-white dark:bg-slate-900/60 hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-bold text-slate-900 dark:text-slate-100">
                        {p.name}
                      </span>
                      <span className="text-[11px] text-slate-500 dark:text-slate-400">
                        · {p.poolTier === 'active' ? '활성 슬롯' : '예비 풀'}
                      </span>
                      <span className="text-[11px] text-slate-400 dark:text-slate-500">·</span>
                      {renderStatusLabel(p)}
                      {softBonus > 0 && p.status === 'healthy' && (
                        <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-400 whitespace-nowrap">
                          · 무장애 우대 +{softBonus}
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                      {p.modelSummary}
                      {p.replacedFromProviderId &&
                        ` · ${providerNameMap.get(p.replacedFromProviderId) || p.replacedFromProviderId} 대체 승격`}
                      {p.quarantineReason && ` · 사유: ${p.quarantineReason}`}
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                    <div className="flex items-center gap-3 text-[11px] font-mono tabular-nums text-slate-600 dark:text-slate-300">
                      <div className="w-16" title={`금일 ${p.dailyRequests}/${p.dailyLimit}회`}>
                        <div className="flex justify-between text-[10px] text-slate-500 dark:text-slate-400">
                          <span>잔여</span>
                          <span>{remainingPct}%</span>
                        </div>
                        <div className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden mt-0.5">
                          <div
                            className={`h-full rounded-full ${
                              p.status === 'quarantined'
                                ? 'bg-rose-500'
                                : remainingPct < 25
                                ? 'bg-amber-500'
                                : 'bg-emerald-500'
                            }`}
                            style={{ width: `${remainingPct}%` }}
                          />
                        </div>
                      </div>

                      <div className="text-right min-w-[66px]">
                        <div className="text-slate-900 dark:text-slate-100 font-semibold">
                          가중치 {p.rotationWeight}
                        </div>
                        <div
                          className={`text-[10px] ${
                            softBonus > 0
                              ? 'text-emerald-600 dark:text-emerald-400 font-semibold'
                              : softBonus < 0
                              ? 'text-amber-600 dark:text-amber-400 font-semibold'
                              : 'text-slate-400'
                          }`}
                        >
                          {p.ewmaLatencyMs}ms
                          {softBonus !== 0 ? ` (${softBonus > 0 ? `+${softBonus}` : softBonus})` : ''}
                        </div>
                      </div>

                      <div
                        className="text-right min-w-[54px]"
                        title={`성공 ${p.totalSuccessCount}회 · 실패 ${p.totalFailureCount}회`}
                      >
                        <div
                          className={`font-semibold ${
                            totalAttempts > 0 && failRatePct <= 2
                              ? 'text-emerald-700 dark:text-emerald-400'
                              : failRatePct > 10
                              ? 'text-rose-600 dark:text-rose-400'
                              : 'text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          실패율 {failRatePct}%
                        </div>
                        <div
                          className={`text-[10px] ${
                            p.consecutiveFailures > 0
                              ? 'text-amber-600 dark:text-amber-400 font-semibold'
                              : 'text-slate-400'
                          }`}
                        >
                          연속 {p.consecutiveFailures}/3 · {p.dailyRequests}회
                        </div>
                      </div>
                    </div>

                    {p.status === 'quarantined' ? (
                      <button
                        type="button"
                        onClick={() => onRecoverOne(p.id)}
                        disabled={isRowProbing || isProbingAll}
                        className="px-2.5 py-1.5 rounded-lg border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/30 text-[11px] font-semibold flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>복구</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onProbeOne(p.id)}
                        disabled={isRowProbing || isProbingAll}
                        className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 text-[11px] font-semibold flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
                      >
                        <RefreshCw className={`w-3 h-3 ${isRowProbing ? 'animate-spin' : ''}`} />
                        <span>점검</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Auto-Replacement & Rotation Audit Log Preview */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
            최근 교체 · 로테이션 요약
          </span>
          <div className="flex items-center gap-2.5">
            <span className="text-[11px] text-slate-400 font-mono tabular-nums">
              전체 {Math.min(30, registry.auditLogs.length)}건
            </span>
            {onOpenLogsTab && (
              <button
                type="button"
                onClick={onOpenLogsTab}
                className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer whitespace-nowrap"
              >
                시스템 로그(30건) 보기 →
              </button>
            )}
          </div>
        </div>

        <div className="border border-slate-200 dark:border-slate-800 rounded-xl divide-y divide-slate-200/70 dark:divide-slate-800/70 max-h-28 overflow-y-auto bg-white dark:bg-slate-900/50">
          {registry.auditLogs.length === 0 ? (
            <div className="px-3.5 py-4 text-center text-[11px] text-slate-500 dark:text-slate-400">
              아직 자동 교체나 사용량 분산 로그가 없습니다. 상단 [전체 엔진 즉시 점검]을 실행하거나 무료 AI 기능을 사용하면 이력이 기록됩니다.
            </div>
          ) : (
            registry.auditLogs.slice(0, 5).map((ev) => (
              <div
                key={ev.id}
                className="px-3.5 py-2 flex items-start justify-between gap-3 text-[11px]"
              >
                <div className="min-w-0">
                  <span className="font-semibold text-slate-700 dark:text-slate-200 mr-1.5">
                    {getAuditTypeLabel(ev.type)}
                  </span>
                  <span className="text-slate-400 mr-1.5">·</span>
                  <span className="text-slate-600 dark:text-slate-300">{ev.message}</span>
                </div>
                <span className="text-[10px] text-slate-400 font-mono tabular-nums whitespace-nowrap shrink-0">
                  {formatShortTime(ev.timestamp)}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

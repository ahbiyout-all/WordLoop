import type {
  FreeAiAuditEvent,
  FreeAiAuditEventType,
  FreeAiAuditSource,
  FreeAiPoolTier,
  FreeAiProviderId,
  FreeAiProviderRecord,
  FreeAiRegistrySnapshot,
  FreeAiTransport,
} from '../types/freeAi.ts';

export const FREE_AI_CONSECUTIVE_FAILURE_LIMIT = 3;
export const FREE_AI_DOWNTIME_REPLACEMENT_MS = 24 * 60 * 60 * 1000; // 24 hours
export const FREE_AI_DAILY_CHECK_INTERVAL_MS = 24 * 60 * 60 * 1000; // Once per day

export const VALID_FREE_PROVIDER_IDS: ReadonlySet<FreeAiProviderId> = new Set<FreeAiProviderId>([
  'kilo_free',
  'ovhcloud_free',
  'pollinations',
  'cloudflare_free',
  'llm7_free',
  'mlvoca',
  'ovhcloud_qwen',
  'ovhcloud_gptoss',
  'kilo_nemotron',
  'mlvoca_tiny',
  'opencode_zen',
  'chrome_builtin',
]);

interface ProviderSeedConfig {
  id: FreeAiProviderId;
  name: string;
  shortLabel: string;
  modelSummary: string;
  endpointHost: string;
  transport: FreeAiTransport;
  poolTier: FreeAiPoolTier;
  hourlyLimit: number;
  dailyLimit: number;
  baselineLatencyMs: number;
}

const PROVIDER_SEEDS: ProviderSeedConfig[] = [
  // === Active Primary Keyless Pool (6 slots) ===
  {
    id: 'ovhcloud_free',
    name: 'OVHcloud EU AI',
    shortLabel: 'OVH Gemma·Mistral',
    modelSummary: 'gemma-4-26b / Mistral-Small-3.2 / DeepSeek-V4.1',
    endpointHost: 'oai.endpoints.kepler.ai.cloud.ovh.net',
    transport: 'browser_and_server',
    poolTier: 'active',
    hourlyLimit: 90,
    dailyLimit: 900,
    baselineLatencyMs: 1150,
  },
  {
    id: 'kilo_free',
    name: 'Kilo AI Gateway',
    shortLabel: 'Kilo Auto Free',
    modelSummary: 'kilo-auto/free / nemotron-3.5-lightning',
    endpointHost: 'api.kilo.ai',
    transport: 'server_proxy',
    poolTier: 'active',
    hourlyLimit: 180,
    dailyLimit: 1800,
    baselineLatencyMs: 1500,
  },
  {
    id: 'pollinations',
    name: 'Pollinations AI',
    shortLabel: 'Pollinations',
    modelSummary: 'openai-fast (GPT-6 Luna · Anonymous)',
    endpointHost: 'text.pollinations.ai',
    transport: 'browser_and_server',
    poolTier: 'active',
    hourlyLimit: 70,
    dailyLimit: 700,
    baselineLatencyMs: 950,
  },
  {
    id: 'cloudflare_free',
    name: 'Cloudflare Workers AI',
    shortLabel: 'Workers Llama',
    modelSummary: 'llama-3.2-3b-instruct',
    endpointHost: 'devtoolbox-api.devtoolbox-api.workers.dev',
    transport: 'browser_and_server',
    poolTier: 'active',
    hourlyLimit: 120,
    dailyLimit: 1200,
    baselineLatencyMs: 1100,
  },
  {
    id: 'llm7_free',
    name: 'LLM7 Open Gateway',
    shortLabel: 'LLM7 Open',
    modelSummary: 'default / gpt-oss:20b / mistral-nemo',
    endpointHost: 'api.llm7.io',
    transport: 'browser_and_server',
    poolTier: 'active',
    hourlyLimit: 60,
    dailyLimit: 500,
    baselineLatencyMs: 1650,
  },
  {
    id: 'mlvoca',
    name: 'MLVoca Open Ollama',
    shortLabel: 'MLVoca DeepSeek',
    modelSummary: 'deepseek-r1:1.5b / tinyllama',
    endpointHost: 'mlvoca.com',
    transport: 'server_proxy',
    poolTier: 'active',
    hourlyLimit: 100,
    dailyLimit: 1000,
    baselineLatencyMs: 2400,
  },
  // === Hot-Standby Replacement Reserve Pool (6 verified backup slots) ===
  {
    id: 'ovhcloud_qwen',
    name: 'OVHcloud Qwen Standby',
    shortLabel: 'OVH Qwen 3.6',
    modelSummary: 'qwen3.6-35b-a3b / Qwen3.5-9B',
    endpointHost: 'oai.endpoints.kepler.ai.cloud.ovh.net',
    transport: 'browser_and_server',
    poolTier: 'standby',
    hourlyLimit: 90,
    dailyLimit: 900,
    baselineLatencyMs: 1450,
  },
  {
    id: 'kilo_nemotron',
    name: 'Kilo Nemotron 550B',
    shortLabel: 'Kilo 550B/ERNIE',
    modelSummary: 'nemotron-3-ultra-550b:free / ernie-5.5:free',
    endpointHost: 'api.kilo.ai',
    transport: 'server_proxy',
    poolTier: 'standby',
    hourlyLimit: 160,
    dailyLimit: 1500,
    baselineLatencyMs: 1200,
  },
  {
    id: 'ovhcloud_gptoss',
    name: 'OVHcloud GPT-OSS 120B',
    shortLabel: 'OVH OSS 120B',
    modelSummary: 'gpt-oss-120b / Meta-Llama-3.3-70B',
    endpointHost: 'oai.endpoints.kepler.ai.cloud.ovh.net',
    transport: 'browser_and_server',
    poolTier: 'standby',
    hourlyLimit: 80,
    dailyLimit: 800,
    baselineLatencyMs: 1650,
  },
  {
    id: 'mlvoca_tiny',
    name: 'MLVoca TinyLlama Fast',
    shortLabel: 'MLVoca Tiny',
    modelSummary: 'tinyllama (Fast Standby)',
    endpointHost: 'mlvoca.com',
    transport: 'server_proxy',
    poolTier: 'standby',
    hourlyLimit: 120,
    dailyLimit: 1200,
    baselineLatencyMs: 2100,
  },
  {
    id: 'opencode_zen',
    name: 'OpenCode Zen Public',
    shortLabel: 'OpenCode Zen',
    modelSummary: 'mimo-v2.6-flash-free / deepseek-v4.1-flash-free',
    endpointHost: 'opencode.ai',
    transport: 'server_proxy',
    poolTier: 'standby',
    hourlyLimit: 50,
    dailyLimit: 400,
    baselineLatencyMs: 1400,
  },
  {
    id: 'chrome_builtin',
    name: 'Chrome Built-in Gemini Nano',
    shortLabel: 'On-Device Nano',
    modelSummary: 'Gemini Nano (Browser LanguageModel API)',
    endpointHost: 'on-device.browser',
    transport: 'on_device',
    poolTier: 'standby',
    hourlyLimit: 500,
    dailyLimit: 5000,
    baselineLatencyMs: 420,
  },
];

function getHourWindowKey(nowMs: number): string {
  const d = new Date(nowMs);
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}T${String(d.getUTCHours()).padStart(2, '0')}`;
}

function getDayWindowKey(nowMs: number): string {
  const d = new Date(nowMs);
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}`;
}

export function computeRemainingQuotaRatio(p: Pick<FreeAiProviderRecord, 'hourlyRequests' | 'hourlyLimit' | 'dailyRequests' | 'dailyLimit'>): number {
  const hourlyLeft = p.hourlyLimit > 0 ? Math.max(0, 1 - p.hourlyRequests / p.hourlyLimit) : 1;
  const dailyLeft = p.dailyLimit > 0 ? Math.max(0, 1 - p.dailyRequests / p.dailyLimit) : 1;
  return Number(Math.max(0, Math.min(1, Math.min(hourlyLeft, dailyLeft))).toFixed(4));
}

export function computeProviderFailureRate(
  p: Pick<FreeAiProviderRecord, 'totalSuccessCount' | 'totalFailureCount'>
): number {
  const successes = Math.max(0, Number(p.totalSuccessCount) || 0);
  const failures = Math.max(0, Number(p.totalFailureCount) || 0);
  const total = successes + failures;
  if (total === 0) return 0;
  return Number((failures / total).toFixed(4));
}

/**
 * Soft-rotation reliability adjustment (in weight points, roughly -35 to +16):
 * - Rewards engines whose live failure rate is near 0% (<= 3%) proportionally to verified call volume.
 * - Gently damps engines as failure rate rises or consecutive failures accumulate, without abrupt cliffs.
 */
export function computeSoftReliabilityAdjustment(
  p: Pick<
    FreeAiProviderRecord,
    'totalSuccessCount' | 'totalFailureCount' | 'consecutiveFailures' | 'status'
  >
): { failureRate: number; reliabilityScore: number; softBonusPoints: number } {
  const successes = Math.max(0, Number(p.totalSuccessCount) || 0);
  const failures = Math.max(0, Number(p.totalFailureCount) || 0);
  const total = successes + failures;
  const failureRate = computeProviderFailureRate({ totalSuccessCount: successes, totalFailureCount: failures });

  // Laplace-smoothed reliability score so untested engines sit at a neutral baseline (~0.88)
  // while proven 0%-failure engines climb toward 1.0.
  const reliabilityScore =
    total === 0 ? 0.88 : Math.max(0, Math.min(1, (successes + 1.5) / (total + 1.5)));

  let softBonus = 0;
  if (total > 0 && failureRate <= 0.03) {
    // Confidence ramp: 1 call = +4 pts, 5+ calls at ~0% failure = full +16 pts
    const confidence = Math.min(1, successes / 5);
    const zeroProximity = 1 - failureRate / 0.03; // 1.0 at 0%, 0.0 at 3%
    softBonus = Math.round(16 * confidence * zeroProximity);
  } else if (total > 0 && failureRate > 0.03) {
    // Smooth logarithmic-like damping for higher error rates
    const excessRatio = Math.min(1, (failureRate - 0.03) / 0.45);
    softBonus = -Math.round(28 * Math.pow(excessRatio, 0.85));
  }

  if (p.consecutiveFailures > 0) {
    softBonus -= Math.min(18, p.consecutiveFailures * 6);
  }

  return {
    failureRate,
    reliabilityScore,
    softBonusPoints: Math.max(-35, Math.min(16, softBonus)),
  };
}

export function computeProviderRotationWeight(p: FreeAiProviderRecord, nowMs: number = Date.now()): number {
  if (p.status === 'quarantined') return 0;

  const remaining = computeRemainingQuotaRatio(p);
  const latency = Math.max(150, p.ewmaLatencyMs || 1500);
  // Smooth speed score: ~0.83 at 500ms, ~0.71 at 1000ms, ~0.55 at 2000ms, ~0.33 at 5000ms
  const speedScore = 1 / (1 + latency / 2500);
  const { reliabilityScore, softBonusPoints } = computeSoftReliabilityAdjustment(p);

  let penalty = 0;
  if (p.status === 'degraded') {
    penalty += 0.22;
  }
  if (p.cooldownUntil) {
    const cdMs = Date.parse(p.cooldownUntil);
    if (Number.isFinite(cdMs) && cdMs > nowMs) {
      penalty += 0.65;
    }
  }

  const baseRaw = 0.48 * remaining + 0.27 * speedScore + 0.25 * reliabilityScore - penalty;
  const scoreWithSoftBonus = baseRaw * 100 + softBonusPoints;
  return Math.max(1, Math.min(100, Math.round(scoreWithSoftBonus)));
}

export function syncProviderComputedMetrics(
  p: FreeAiProviderRecord,
  nowMs: number = Date.now()
): FreeAiProviderRecord {
  const adj = computeSoftReliabilityAdjustment(p);
  const next: FreeAiProviderRecord = {
    ...p,
    failureRate: adj.failureRate,
    softReliabilityBonus: adj.softBonusPoints,
    remainingQuotaRatio: computeRemainingQuotaRatio(p),
  };
  next.rotationWeight = computeProviderRotationWeight(next, nowMs);
  return next;
}

function createRecordFromSeed(seed: ProviderSeedConfig, nowMs: number): FreeAiProviderRecord {
  const record: FreeAiProviderRecord = {
    id: seed.id,
    name: seed.name,
    shortLabel: seed.shortLabel,
    modelSummary: seed.modelSummary,
    endpointHost: seed.endpointHost,
    transport: seed.transport,
    poolTier: seed.poolTier,
    status: 'healthy',
    hourlyRequests: 0,
    dailyRequests: 0,
    hourlyLimit: seed.hourlyLimit,
    dailyLimit: seed.dailyLimit,
    hourWindowKey: getHourWindowKey(nowMs),
    dayWindowKey: getDayWindowKey(nowMs),
    remainingQuotaRatio: 1,
    ewmaLatencyMs: seed.baselineLatencyMs,
    rotationWeight: 0,
    totalSuccessCount: 0,
    totalFailureCount: 0,
    failureRate: 0,
    softReliabilityBonus: 0,
    consecutiveFailures: 0,
    firstFailureAt: null,
    lastSuccessAt: null,
    lastCheckedAt: null,
    cooldownUntil: null,
    lastError: null,
    quarantineReason: null,
    replacedByProviderId: null,
    replacedFromProviderId: null,
  };
  const adj = computeSoftReliabilityAdjustment(record);
  record.failureRate = adj.failureRate;
  record.softReliabilityBonus = adj.softBonusPoints;
  record.rotationWeight = computeProviderRotationWeight(record, nowMs);
  return record;
}

export function createInitialRegistrySnapshot(nowMs: number = Date.now()): FreeAiRegistrySnapshot {
  const providers = PROVIDER_SEEDS.map((s) => createRecordFromSeed(s, nowMs));
  return {
    version: 1,
    updatedAt: new Date(nowMs).toISOString(),
    lastDailyCheckAt: null,
    nextDailyCheckAt: new Date(nowMs + FREE_AI_DAILY_CHECK_INTERVAL_MS).toISOString(),
    rotationCursor: 0,
    lastServedProviderId: null,
    providers,
    auditLogs: [],
  };
}

export function normalizeRegistrySnapshot(
  raw: unknown,
  nowMs: number = Date.now()
): FreeAiRegistrySnapshot {
  const fresh = createInitialRegistrySnapshot(nowMs);
  if (!raw || typeof raw !== 'object') return fresh;
  const r = raw as Partial<FreeAiRegistrySnapshot>;

  const existingMap = new Map<FreeAiProviderId, FreeAiProviderRecord>();
  if (Array.isArray(r.providers)) {
    for (const item of r.providers) {
      if (item && VALID_FREE_PROVIDER_IDS.has(item.id)) {
        existingMap.set(item.id, item);
      }
    }
  }

  const mergedProviders = PROVIDER_SEEDS.map((seed) => {
    const base = createRecordFromSeed(seed, nowMs);
    const prev = existingMap.get(seed.id);
    if (!prev) return base;

    const merged: FreeAiProviderRecord = {
      ...base,
      poolTier: prev.poolTier === 'active' || prev.poolTier === 'standby' ? prev.poolTier : base.poolTier,
      status:
        prev.status === 'healthy' || prev.status === 'degraded' || prev.status === 'quarantined'
          ? prev.status
          : 'healthy',
      hourlyRequests: Math.max(0, Math.floor(Number(prev.hourlyRequests) || 0)),
      dailyRequests: Math.max(0, Math.floor(Number(prev.dailyRequests) || 0)),
      hourWindowKey: typeof prev.hourWindowKey === 'string' ? prev.hourWindowKey : base.hourWindowKey,
      dayWindowKey: typeof prev.dayWindowKey === 'string' ? prev.dayWindowKey : base.dayWindowKey,
      ewmaLatencyMs: Math.max(120, Math.min(25000, Math.round(Number(prev.ewmaLatencyMs) || base.ewmaLatencyMs))),
      totalSuccessCount: Math.max(0, Math.floor(Number(prev.totalSuccessCount) || 0)),
      totalFailureCount: Math.max(0, Math.floor(Number(prev.totalFailureCount) || 0)),
      consecutiveFailures: Math.max(0, Math.floor(Number(prev.consecutiveFailures) || 0)),
      firstFailureAt: typeof prev.firstFailureAt === 'string' ? prev.firstFailureAt : null,
      lastSuccessAt: typeof prev.lastSuccessAt === 'string' ? prev.lastSuccessAt : null,
      lastCheckedAt: typeof prev.lastCheckedAt === 'string' ? prev.lastCheckedAt : null,
      cooldownUntil: typeof prev.cooldownUntil === 'string' ? prev.cooldownUntil : null,
      lastError: typeof prev.lastError === 'string' ? prev.lastError.slice(0, 180) : null,
      quarantineReason: typeof prev.quarantineReason === 'string' ? prev.quarantineReason.slice(0, 180) : null,
      replacedByProviderId:
        prev.replacedByProviderId && VALID_FREE_PROVIDER_IDS.has(prev.replacedByProviderId)
          ? prev.replacedByProviderId
          : null,
      replacedFromProviderId:
        prev.replacedFromProviderId && VALID_FREE_PROVIDER_IDS.has(prev.replacedFromProviderId)
          ? prev.replacedFromProviderId
          : null,
    };
    return merged;
  });

  const logs: FreeAiAuditEvent[] = Array.isArray(r.auditLogs)
    ? r.auditLogs
        .filter(
          (ev): ev is FreeAiAuditEvent =>
            Boolean(ev && typeof ev.id === 'string' && typeof ev.message === 'string' && VALID_FREE_PROVIDER_IDS.has(ev.providerId))
        )
        .map((ev) => ({
          id: ev.id,
          timestamp: typeof ev.timestamp === 'string' ? ev.timestamp : fresh.updatedAt,
          type: ev.type,
          providerId: ev.providerId,
          ...(ev.previousProviderId && VALID_FREE_PROVIDER_IDS.has(ev.previousProviderId)
            ? { previousProviderId: ev.previousProviderId }
            : {}),
          ...(ev.replacementProviderId && VALID_FREE_PROVIDER_IDS.has(ev.replacementProviderId)
            ? { replacementProviderId: ev.replacementProviderId }
            : {}),
          ...(typeof ev.reason === 'string' && ev.reason.trim() ? { reason: ev.reason.slice(0, 120) } : {}),
          ...(typeof ev.latencyMs === 'number' && Number.isFinite(ev.latencyMs) ? { latencyMs: Math.round(ev.latencyMs) } : {}),
          ...(typeof ev.remainingPct === 'number' && Number.isFinite(ev.remainingPct)
            ? { remainingPct: Math.max(0, Math.min(100, Math.round(ev.remainingPct))) }
            : {}),
          ...(ev.source ? { source: ev.source } : {}),
          message: ev.message.slice(0, 240),
        }))
        .slice(0, 60)
    : [];

  return rollUsageWindows(
    {
      version: 1,
      updatedAt: typeof r.updatedAt === 'string' ? r.updatedAt : fresh.updatedAt,
      lastDailyCheckAt: typeof r.lastDailyCheckAt === 'string' ? r.lastDailyCheckAt : null,
      nextDailyCheckAt: typeof r.nextDailyCheckAt === 'string' ? r.nextDailyCheckAt : fresh.nextDailyCheckAt,
      rotationCursor: Math.max(0, Math.floor(Number(r.rotationCursor) || 0)),
      lastServedProviderId:
        r.lastServedProviderId && VALID_FREE_PROVIDER_IDS.has(r.lastServedProviderId)
          ? r.lastServedProviderId
          : null,
      providers: mergedProviders,
      auditLogs: logs,
    },
    nowMs
  );
}

export function rollUsageWindows(
  snapshot: FreeAiRegistrySnapshot,
  nowMs: number = Date.now()
): FreeAiRegistrySnapshot {
  const curHour = getHourWindowKey(nowMs);
  const curDay = getDayWindowKey(nowMs);

  const providers = snapshot.providers.map((p) => {
    const hourlyRequests = p.hourWindowKey === curHour ? p.hourlyRequests : 0;
    const dailyRequests = p.dayWindowKey === curDay ? p.dailyRequests : 0;
    const cooldownActive = p.cooldownUntil ? Date.parse(p.cooldownUntil) > nowMs : false;
    const updated: FreeAiProviderRecord = {
      ...p,
      hourlyRequests,
      dailyRequests,
      hourWindowKey: curHour,
      dayWindowKey: curDay,
      cooldownUntil: cooldownActive ? p.cooldownUntil : null,
    };
    const adj = computeSoftReliabilityAdjustment(updated);
    updated.failureRate = adj.failureRate;
    updated.softReliabilityBonus = adj.softBonusPoints;
    updated.remainingQuotaRatio = computeRemainingQuotaRatio(updated);
    updated.rotationWeight = computeProviderRotationWeight(updated, nowMs);
    return updated;
  });

  return {
    ...snapshot,
    updatedAt: new Date(nowMs).toISOString(),
    providers,
  };
}

function appendAuditEvent(
  logs: FreeAiAuditEvent[],
  params: {
    type: FreeAiAuditEventType;
    providerId: FreeAiProviderId;
    previousProviderId?: FreeAiProviderId;
    replacementProviderId?: FreeAiProviderId;
    reason?: string;
    latencyMs?: number;
    remainingPct?: number;
    source?: FreeAiAuditSource;
    message: string;
    nowMs: number;
  }
): FreeAiAuditEvent[] {
  const event: FreeAiAuditEvent = {
    id: `fai-${params.nowMs}-${Math.random().toString(36).slice(2, 7)}`,
    timestamp: new Date(params.nowMs).toISOString(),
    type: params.type,
    providerId: params.providerId,
    ...(params.previousProviderId ? { previousProviderId: params.previousProviderId } : {}),
    ...(params.replacementProviderId ? { replacementProviderId: params.replacementProviderId } : {}),
    ...(params.reason ? { reason: params.reason.slice(0, 120) } : {}),
    ...(typeof params.latencyMs === 'number' ? { latencyMs: Math.round(params.latencyMs) } : {}),
    ...(typeof params.remainingPct === 'number' ? { remainingPct: Math.round(params.remainingPct) } : {}),
    ...(params.source ? { source: params.source } : {}),
    message: params.message.slice(0, 240),
  };
  return [event, ...logs].slice(0, 60);
}

/**
 * Quarantine a chronically failing provider (3 consecutive failures OR 24h downtime)
 * and promote the healthiest standby reserve provider into the active pool.
 */
function quarantineAndAutoReplace(
  snapshot: FreeAiRegistrySnapshot,
  failingId: FreeAiProviderId,
  reason: string,
  nowMs: number,
  source: FreeAiAuditSource = 'server'
): FreeAiRegistrySnapshot {
  const target = snapshot.providers.find((p) => p.id === failingId);
  if (!target || target.status === 'quarantined') return snapshot;

  const wasActive = target.poolTier === 'active';
  let standbyCandidate: FreeAiProviderRecord | undefined;

  if (wasActive) {
    const standbyPool = snapshot.providers
      .filter((p) => p.poolTier === 'standby' && p.status !== 'quarantined' && p.id !== failingId)
      .sort((a, b) => {
        const transportRank = (p: FreeAiProviderRecord) => {
          if (p.id === 'opencode_zen') return 1;
          if (p.transport === 'browser_and_server') return 3;
          if (p.transport === 'server_proxy') return 2;
          return 0;
        };
        const healthRank = (s: FreeAiProviderRecord) => (s.status === 'healthy' ? 1 : 0);
        if (healthRank(b) !== healthRank(a)) return healthRank(b) - healthRank(a);
        if (transportRank(b) !== transportRank(a)) return transportRank(b) - transportRank(a);
        return computeProviderRotationWeight(b, nowMs) - computeProviderRotationWeight(a, nowMs);
      });
    standbyCandidate = standbyPool[0];
  }

  const nextProviders = snapshot.providers.map((p) => {
    if (p.id === failingId) {
      const updated: FreeAiProviderRecord = {
        ...p,
        poolTier: standbyCandidate ? 'standby' : p.poolTier,
        status: 'quarantined',
        quarantineReason: reason,
        replacedByProviderId: standbyCandidate ? standbyCandidate.id : null,
        cooldownUntil: null,
      };
      updated.rotationWeight = 0;
      return updated;
    }
    if (standbyCandidate && p.id === standbyCandidate.id) {
      const promoted = syncProviderComputedMetrics(
        {
          ...p,
          poolTier: 'active',
          status: 'healthy',
          replacedFromProviderId: failingId,
          replacedByProviderId: null,
          quarantineReason: null,
        },
        nowMs
      );
      return promoted;
    }
    return p;
  });

  const msg = standbyCandidate
    ? `[예비 풀 교체] ${target.name} (${reason}) → 예비 엔진 ${standbyCandidate.name} 활성 슬롯 승격`
    : `[자동 격리] ${target.name} (${reason}) 비활성화 (가용 예비 엔진 없음)`;

  return {
    ...snapshot,
    updatedAt: new Date(nowMs).toISOString(),
    providers: nextProviders,
    auditLogs: appendAuditEvent(snapshot.auditLogs, {
      type: 'auto_replaced',
      providerId: failingId,
      previousProviderId: failingId,
      replacementProviderId: standbyCandidate?.id,
      reason,
      source,
      message: msg,
      nowMs,
    }),
  };
}

function shouldQuarantineForDowntime(p: FreeAiProviderRecord, nowMs: number): { trigger: boolean; reason: string } {
  if (p.consecutiveFailures >= FREE_AI_CONSECUTIVE_FAILURE_LIMIT) {
    return {
      trigger: true,
      reason: `연속 ${p.consecutiveFailures}회 실패`,
    };
  }
  if (p.firstFailureAt) {
    const firstMs = Date.parse(p.firstFailureAt);
    if (Number.isFinite(firstMs) && nowMs - firstMs >= FREE_AI_DOWNTIME_REPLACEMENT_MS) {
      return {
        trigger: true,
        reason: '24시간 이상 연속 불통',
      };
    }
  }
  return { trigger: false, reason: '' };
}

/**
 * Select ordered free AI providers based on remaining quota ratio, response latency, and fairness cursor.
 */
export function selectWeightedProviders(
  snapshot: FreeAiRegistrySnapshot,
  options?: {
    preferredProviderId?: FreeAiProviderId | 'auto_free' | 'gemini_byok';
    allowedTransports?: FreeAiTransport[];
    nowMs?: number;
  }
): { orderedIds: FreeAiProviderId[]; nextCursor: number } {
  const nowMs = options?.nowMs ?? Date.now();
  const rolled = rollUsageWindows(snapshot, nowMs);
  const allowedSet = options?.allowedTransports ? new Set(options.allowedTransports) : null;

  const eligible = rolled.providers.filter((p) => {
    if (p.status === 'quarantined') return false;
    if (allowedSet && !allowedSet.has(p.transport)) return false;
    return true;
  });

  const activePool = eligible.filter((p) => p.poolTier === 'active');
  const standbyPool = eligible.filter((p) => p.poolTier === 'standby');

  const softWeightedDraw = (list: FreeAiProviderRecord[]): FreeAiProviderId[] => {
    if (list.length <= 1) return list.map((p) => p.id);

    const drawSubset = (subset: FreeAiProviderRecord[], initialPhase: number): { ids: FreeAiProviderId[]; nextPhase: number } => {
      if (subset.length <= 1) {
        return { ids: subset.map((p) => p.id), nextPhase: initialPhase };
      }
      const remainingPool = subset
        .map((p) => {
          const w = Math.max(1, computeProviderRotationWeight(p, nowMs));
          return { p, weight: w, mass: Math.pow(w, 1.4) };
        })
        .sort((a, b) => b.weight - a.weight);

      const picked: FreeAiProviderId[] = [];
      let phase = initialPhase;
      while (remainingPool.length > 0) {
        const totalMass = remainingPool.reduce((acc, item) => acc + item.mass, 0);
        if (totalMass <= 0) {
          picked.push(...remainingPool.map((item) => item.p.id));
          break;
        }
        let threshold = phase * totalMass;
        let chosenIdx = 0;
        for (let i = 0; i < remainingPool.length; i++) {
          threshold -= remainingPool[i].mass;
          if (threshold <= 0) {
            chosenIdx = i;
            break;
          }
        }
        const [chosen] = remainingPool.splice(chosenIdx, 1);
        picked.push(chosen.p.id);
        phase = (phase + 0.3819660112501051) % 1;
      }
      return { ids: picked, nextPhase: phase };
    };

    const isCoolingDown = (p: FreeAiProviderRecord) => {
      if (!p.cooldownUntil) return false;
      const ms = Date.parse(p.cooldownUntil);
      return Number.isFinite(ms) && ms > nowMs;
    };

    // Tiered draw: healthy non-cooldown engines first, then degraded non-cooldown, then active-cooldown last.
    const healthyReady = list.filter((p) => p.status === 'healthy' && !isCoolingDown(p));
    const degradedReady = list.filter((p) => p.status === 'degraded' && !isCoolingDown(p));
    const coolingDown = list.filter((p) => isCoolingDown(p));

    const startPhase = ((rolled.rotationCursor + 1) * 0.6180339887498949) % 1;
    const tier1 = drawSubset(healthyReady, startPhase);
    const tier2 = drawSubset(degradedReady, tier1.nextPhase);
    const tier3 = drawSubset(coolingDown, tier2.nextPhase);
    return [...tier1.ids, ...tier2.ids, ...tier3.ids];
  };

  let ordered = [...softWeightedDraw(activePool), ...softWeightedDraw(standbyPool)];

  const pref = options?.preferredProviderId;
  if (pref && pref !== 'auto_free' && pref !== 'gemini_byok' && VALID_FREE_PROVIDER_IDS.has(pref)) {
    const prefRecord = rolled.providers.find((p) => p.id === pref);
    if (prefRecord && (!allowedSet || allowedSet.has(prefRecord.transport))) {
      ordered = [pref, ...ordered.filter((id) => id !== pref)];
    }
  }

  return {
    orderedIds: ordered,
    nextCursor: (rolled.rotationCursor + 1) % 100000,
  };
}

/**
 * Record a real live AI request result (success, rate-limit, or failure) and update rotation weights / quarantine.
 */
export function recordProviderUsageResult(
  snapshot: FreeAiRegistrySnapshot,
  params: {
    providerId: FreeAiProviderId;
    success: boolean;
    latencyMs: number;
    isRateLimit?: boolean;
    errorMessage?: string;
    fallbackFromProviderId?: FreeAiProviderId;
    fallbackReason?: string;
    source?: FreeAiAuditSource;
    nowMs?: number;
  }
): { snapshot: FreeAiRegistrySnapshot; needsImmediateReverify: boolean; quarantinedNow: boolean } {
  const nowMs = params.nowMs ?? Date.now();
  let rolled = rollUsageWindows(snapshot, nowMs);
  const nowIso = new Date(nowMs).toISOString();
  const safeLatency = Math.max(120, Math.min(25000, Math.round(params.latencyMs || 1500)));
  const source: FreeAiAuditSource = params.source || 'server';
  const prevServedId = rolled.lastServedProviderId || null;

  let needsImmediateReverify = false;
  let quarantinedNow = false;
  let shouldQuarantine: { trigger: boolean; reason: string } = { trigger: false, reason: '' };
  let recoveredName: string | null = null;
  let rateLimitedInfo: { name: string; remainingPct: number } | null = null;
  let succeededInfo: { name: string; remainingPct: number } | null = null;

  rolled = {
    ...rolled,
    rotationCursor: (rolled.rotationCursor + 1) % 100000,
    providers: rolled.providers.map((p) => {
      if (p.id !== params.providerId) return p;

      const hourlyRequests = p.hourlyRequests + 1;
      const dailyRequests = p.dailyRequests + 1;

      if (params.success) {
        const wasQuarantined = p.status === 'quarantined';
        if (wasQuarantined) {
          recoveredName = p.name;
        }
        const ewmaLatencyMs =
          p.totalSuccessCount > 0 ? Math.round(p.ewmaLatencyMs * 0.65 + safeLatency * 0.35) : safeLatency;
        const updated = syncProviderComputedMetrics(
          {
            ...p,
            status: 'healthy',
            hourlyRequests,
            dailyRequests,
            ewmaLatencyMs,
            totalSuccessCount: p.totalSuccessCount + 1,
            consecutiveFailures: 0,
            firstFailureAt: null,
            lastSuccessAt: nowIso,
            lastCheckedAt: nowIso,
            cooldownUntil: null,
            lastError: null,
            quarantineReason: null,
            replacedByProviderId: null,
          },
          nowMs
        );
        succeededInfo = {
          name: updated.name,
          remainingPct: Math.round(updated.remainingQuotaRatio * 100),
        };
        return updated;
      }

      if (params.isRateLimit) {
        const updated = syncProviderComputedMetrics(
          {
            ...p,
            status: p.status === 'quarantined' ? 'quarantined' : 'degraded',
            hourlyRequests,
            dailyRequests,
            cooldownUntil: new Date(nowMs + 75_000).toISOString(),
            lastError: params.errorMessage?.slice(0, 180) || 'Rate limit (429) — 다른 무료 AI로 분산 전환',
          },
          nowMs
        );
        rateLimitedInfo = {
          name: updated.name,
          remainingPct: Math.round(updated.remainingQuotaRatio * 100),
        };
        return updated;
      }

      // Real failure (timeout, 5xx, auth change, empty response, network error)
      const consecutiveFailures = p.consecutiveFailures + 1;
      const firstFailureAt = p.firstFailureAt || nowIso;
      needsImmediateReverify = consecutiveFailures < FREE_AI_CONSECUTIVE_FAILURE_LIMIT;

      const updated = syncProviderComputedMetrics(
        {
          ...p,
          status: p.status === 'quarantined' ? 'quarantined' : 'degraded',
          hourlyRequests,
          dailyRequests,
          totalFailureCount: p.totalFailureCount + 1,
          consecutiveFailures,
          firstFailureAt,
          lastCheckedAt: nowIso,
          lastError: params.errorMessage?.slice(0, 180) || '응답 실패',
        },
        nowMs
      );

      shouldQuarantine = shouldQuarantineForDowntime(updated, nowMs);
      return updated;
    }),
  };

  if (params.success && succeededInfo) {
    rolled.lastServedProviderId = params.providerId;

    if (params.fallbackFromProviderId && params.fallbackFromProviderId !== params.providerId) {
      const failedProv = rolled.providers.find((it) => it.id === params.fallbackFromProviderId);
      const failedLabel = failedProv?.name || params.fallbackFromProviderId;
      const reasonText = (params.fallbackReason || '요청 지연·오류').slice(0, 80);
      rolled = {
        ...rolled,
        auditLogs: appendAuditEvent(rolled.auditLogs, {
          type: 'failover_rotated',
          providerId: params.fallbackFromProviderId,
          previousProviderId: params.fallbackFromProviderId,
          replacementProviderId: params.providerId,
          reason: reasonText,
          latencyMs: safeLatency,
          remainingPct: succeededInfo.remainingPct,
          source,
          message: `[장애 대체] ${failedLabel} (${reasonText}) → ${succeededInfo.name} 자동 전환 완료 (${safeLatency}ms)`,
          nowMs,
        }),
      };
    } else if (prevServedId && prevServedId !== params.providerId) {
      const prevProv = rolled.providers.find((it) => it.id === prevServedId);
      const prevLabel = prevProv?.name || prevServedId;
      rolled = {
        ...rolled,
        auditLogs: appendAuditEvent(rolled.auditLogs, {
          type: 'weighted_rotated',
          providerId: params.providerId,
          previousProviderId: prevServedId,
          replacementProviderId: params.providerId,
          reason: '사용량·신뢰도 소프트 가중치 로테이션',
          latencyMs: safeLatency,
          remainingPct: succeededInfo.remainingPct,
          source,
          message: `[소프트 로테이션] ${prevLabel} → ${succeededInfo.name} 자동 분산 (잔여 ${succeededInfo.remainingPct}% · ${safeLatency}ms)`,
          nowMs,
        }),
      };
    }
  }

  if (recoveredName) {
    rolled = {
      ...rolled,
      providers: rolled.providers.map((it) =>
        it.replacedFromProviderId === params.providerId ? { ...it, replacedFromProviderId: null } : it
      ),
      auditLogs: appendAuditEvent(rolled.auditLogs, {
        type: 'recovered',
        providerId: params.providerId,
        replacementProviderId: params.providerId,
        latencyMs: safeLatency,
        source,
        message: `[자동 복구] ${recoveredName} 정상 응답 확인 → 예비 풀로 복귀`,
        nowMs,
      }),
    };
  }

  if (rateLimitedInfo) {
    // Avoid log flood if same provider hits 429 repeatedly within 2 minutes
    const recentSame = rolled.auditLogs[0];
    const shouldLog =
      !recentSame ||
      recentSame.type !== 'rate_limit_rotated' ||
      recentSame.providerId !== params.providerId ||
      nowMs - Date.parse(recentSame.timestamp) > 120_000;
    if (shouldLog) {
      rolled = {
        ...rolled,
        auditLogs: appendAuditEvent(rolled.auditLogs, {
          type: 'rate_limit_rotated',
          providerId: params.providerId,
          previousProviderId: params.providerId,
          reason: '429 한도/쿼터 도달',
          remainingPct: rateLimitedInfo.remainingPct,
          source,
          message: `[사용량 로테이션] ${rateLimitedInfo.name} 한도 도달(429) → 잔여량이 높은 엔진으로 자동 분산`,
          nowMs,
        }),
      };
    }
  }

  if (shouldQuarantine.trigger) {
    rolled = quarantineAndAutoReplace(rolled, params.providerId, shouldQuarantine.reason, nowMs, source);
    quarantinedNow = true;
    needsImmediateReverify = false;
  }

  return { snapshot: rolled, needsImmediateReverify, quarantinedNow };
}

/**
 * Apply the result of a scheduled daily probe, manual probe, or failure re-verification probe.
 */
export function applyHealthProbeResult(
  snapshot: FreeAiRegistrySnapshot,
  params: {
    providerId: FreeAiProviderId;
    ok: boolean;
    latencyMs: number;
    isRateLimit?: boolean;
    errorMessage?: string;
    source: 'daily_check' | 'failure_recheck' | 'manual';
    nowMs?: number;
  }
): FreeAiRegistrySnapshot {
  const nowMs = params.nowMs ?? Date.now();
  let rolled = rollUsageWindows(snapshot, nowMs);
  const nowIso = new Date(nowMs).toISOString();
  const safeLatency = Math.max(120, Math.min(25000, Math.round(params.latencyMs || 1500)));

  let shouldQuarantine: { trigger: boolean; reason: string } = { trigger: false, reason: '' };
  let recoveredName: string | null = null;

  rolled = {
    ...rolled,
    providers: rolled.providers.map((p) => {
      if (p.id !== params.providerId) return p;

      if (params.ok) {
        if (p.status === 'quarantined') {
          recoveredName = p.name;
        }
        const ewmaLatencyMs =
          p.lastCheckedAt || p.totalSuccessCount > 0
            ? Math.round(p.ewmaLatencyMs * 0.6 + safeLatency * 0.4)
            : safeLatency;
        return syncProviderComputedMetrics(
          {
            ...p,
            status: 'healthy',
            ewmaLatencyMs,
            consecutiveFailures: 0,
            firstFailureAt: null,
            lastSuccessAt: nowIso,
            lastCheckedAt: nowIso,
            cooldownUntil: null,
            lastError: null,
            quarantineReason: null,
            replacedByProviderId: null,
          },
          nowMs
        );
      }

      if (params.isRateLimit) {
        return syncProviderComputedMetrics(
          {
            ...p,
            status: p.status === 'quarantined' ? 'quarantined' : 'degraded',
            lastCheckedAt: nowIso,
            cooldownUntil: new Date(nowMs + 75_000).toISOString(),
            lastError: params.errorMessage?.slice(0, 180) || '일시적 한도 제한(429)',
          },
          nowMs
        );
      }

      const consecutiveFailures = p.consecutiveFailures + 1;
      const firstFailureAt = p.firstFailureAt || nowIso;
      const updated = syncProviderComputedMetrics(
        {
          ...p,
          status: p.status === 'quarantined' ? 'quarantined' : 'degraded',
          consecutiveFailures,
          firstFailureAt,
          lastCheckedAt: nowIso,
          lastError: params.errorMessage?.slice(0, 180) || '헬스체크 응답 실패',
        },
        nowMs
      );
      shouldQuarantine = shouldQuarantineForDowntime(updated, nowMs);
      return updated;
    }),
  };

  const auditSource: FreeAiAuditSource =
    params.source === 'daily_check' ? 'scheduler' : params.source === 'manual' ? 'manual' : 'server';

  if (recoveredName) {
    rolled = {
      ...rolled,
      providers: rolled.providers.map((it) =>
        it.replacedFromProviderId === params.providerId ? { ...it, replacedFromProviderId: null } : it
      ),
      auditLogs: appendAuditEvent(rolled.auditLogs, {
        type: 'recovered',
        providerId: params.providerId,
        replacementProviderId: params.providerId,
        latencyMs: safeLatency,
        source: auditSource,
        message: `[헬스체크 복구] ${recoveredName} 정상 가동 확인 (예비 풀 대기)`,
        nowMs,
      }),
    };
  }

  if (shouldQuarantine.trigger) {
    rolled = quarantineAndAutoReplace(
      rolled,
      params.providerId,
      shouldQuarantine.reason,
      nowMs,
      auditSource
    );
  } else if (!params.ok && !params.isRateLimit && params.source === 'failure_recheck') {
    const p = rolled.providers.find((it) => it.id === params.providerId);
    if (p) {
      rolled = {
        ...rolled,
        auditLogs: appendAuditEvent(rolled.auditLogs, {
          type: 'failure_recheck',
          providerId: params.providerId,
          previousProviderId: params.providerId,
          reason: `실패 ${p.consecutiveFailures}/${FREE_AI_CONSECUTIVE_FAILURE_LIMIT}회`,
          source: auditSource,
          message: `[실패 재검증] ${p.name} 점검 실패 (${p.consecutiveFailures}/${FREE_AI_CONSECUTIVE_FAILURE_LIMIT}회)`,
          nowMs,
        }),
      };
    }
  }

  return rolled;
}

export function markDailyCheckCompleted(
  snapshot: FreeAiRegistrySnapshot,
  summaryMessage: string,
  nowMs: number = Date.now()
): FreeAiRegistrySnapshot {
  const firstProviderId = snapshot.providers[0]?.id || 'ovhcloud_free';
  return {
    ...snapshot,
    updatedAt: new Date(nowMs).toISOString(),
    lastDailyCheckAt: new Date(nowMs).toISOString(),
    nextDailyCheckAt: new Date(nowMs + FREE_AI_DAILY_CHECK_INTERVAL_MS).toISOString(),
    auditLogs: appendAuditEvent(snapshot.auditLogs, {
      type: 'daily_check',
      providerId: firstProviderId,
      source: 'scheduler',
      message: summaryMessage,
      nowMs,
    }),
  };
}

export function resetOrRecoverProvider(
  snapshot: FreeAiRegistrySnapshot,
  providerId: FreeAiProviderId,
  nowMs: number = Date.now()
): FreeAiRegistrySnapshot {
  const rolled = rollUsageWindows(snapshot, nowMs);
  const target = rolled.providers.find((p) => p.id === providerId);
  if (!target) return rolled;

  const nextProviders = rolled.providers.map((p) => {
    if (p.id === providerId) {
      return syncProviderComputedMetrics(
        {
          ...p,
          status: 'healthy',
          consecutiveFailures: 0,
          firstFailureAt: null,
          cooldownUntil: null,
          lastError: null,
          quarantineReason: null,
          replacedByProviderId: null,
        },
        nowMs
      );
    }
    if (p.replacedFromProviderId === providerId) {
      return { ...p, replacedFromProviderId: null };
    }
    return p;
  });

  return {
    ...rolled,
    updatedAt: new Date(nowMs).toISOString(),
    providers: nextProviders,
    auditLogs: appendAuditEvent(rolled.auditLogs, {
      type: 'manual_reset',
      providerId,
      replacementProviderId: providerId,
      source: 'manual',
      message: `[수동 복구] ${target.name} 상태 초기화 및 재활성화`,
      nowMs,
    }),
  };
}

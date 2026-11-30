export type FreeAiProviderId =
  | 'kilo_free'
  | 'ovhcloud_free'
  | 'pollinations'
  | 'cloudflare_free'
  | 'llm7_free'
  | 'mlvoca'
  | 'ovhcloud_qwen'
  | 'ovhcloud_gptoss'
  | 'kilo_nemotron'
  | 'mlvoca_tiny'
  | 'opencode_zen'
  | 'chrome_builtin';

export type FreeAiPoolTier = 'active' | 'standby';

export type FreeAiProviderStatus = 'healthy' | 'degraded' | 'quarantined';

export type FreeAiTransport = 'browser_and_server' | 'server_proxy' | 'on_device';

export type FreeAiAuditEventType =
  | 'auto_replaced'
  | 'weighted_rotated'
  | 'failover_rotated'
  | 'recovered'
  | 'daily_check'
  | 'failure_recheck'
  | 'rate_limit_rotated'
  | 'manual_reset';

export type FreeAiAuditSource = 'server' | 'browser' | 'scheduler' | 'manual';

export interface FreeAiProviderRecord {
  id: FreeAiProviderId;
  name: string;
  shortLabel: string;
  modelSummary: string;
  endpointHost: string;
  transport: FreeAiTransport;
  poolTier: FreeAiPoolTier;
  status: FreeAiProviderStatus;
  hourlyRequests: number;
  dailyRequests: number;
  hourlyLimit: number;
  dailyLimit: number;
  hourWindowKey: string;
  dayWindowKey: string;
  remainingQuotaRatio: number;
  ewmaLatencyMs: number;
  rotationWeight: number;
  totalSuccessCount: number;
  totalFailureCount: number;
  failureRate?: number;
  softReliabilityBonus?: number;
  consecutiveFailures: number;
  firstFailureAt: string | null;
  lastSuccessAt: string | null;
  lastCheckedAt: string | null;
  cooldownUntil: string | null;
  lastError: string | null;
  quarantineReason: string | null;
  replacedByProviderId: FreeAiProviderId | null;
  replacedFromProviderId: FreeAiProviderId | null;
}

export interface FreeAiAuditEvent {
  id: string;
  timestamp: string;
  type: FreeAiAuditEventType;
  providerId: FreeAiProviderId;
  previousProviderId?: FreeAiProviderId;
  replacementProviderId?: FreeAiProviderId;
  reason?: string;
  latencyMs?: number;
  remainingPct?: number;
  source?: FreeAiAuditSource;
  message: string;
}

export interface FreeAiRegistrySnapshot {
  version: number;
  updatedAt: string;
  lastDailyCheckAt: string | null;
  nextDailyCheckAt: string | null;
  rotationCursor: number;
  lastServedProviderId?: FreeAiProviderId | null;
  providers: FreeAiProviderRecord[];
  auditLogs: FreeAiAuditEvent[];
}

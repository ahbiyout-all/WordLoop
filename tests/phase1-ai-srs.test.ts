import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { resetMockBrowser, dispatchedEvents } from './helpers/mockBrowser.ts';

resetMockBrowser();

import {
  AiEngineMode,
  getAiEngineMode,
  setAiEngineMode,
  getUserGeminiKey,
  setUserGeminiKey,
  getUserOpenCodeKey,
  setUserOpenCodeKey,
  getAuthHeaders,
} from '../src/services/apiClient.ts';

import {
  FREE_AI_CONSECUTIVE_FAILURE_LIMIT,
  FREE_AI_DOWNTIME_REPLACEMENT_MS,
  createInitialRegistrySnapshot,
  normalizeRegistrySnapshot,
  selectWeightedProviders,
  recordProviderUsageResult,
  applyHealthProbeResult,
  resetOrRecoverProvider,
  computeRemainingQuotaRatio,
  computeProviderRotationWeight,
} from '../src/services/freeAiRegistryCore.ts';

import {
  resolveVocabSrsState,
  calculateNextSrsState,
  previewSrsIntervalLabel,
  formatNextReviewLabel,
  getDailySrsSummary,
  buildTodayRoutineQueue,
} from '../src/services/srsEngineService.ts';
import type { VocabItem } from '../src/types.ts';

describe('TS-01: apiClient 엔진 모드 및 키 관리', () => {
  beforeEach(() => {
    resetMockBrowser();
  });

  it('기본 엔진 모드는 auto_free이고 비정상 저장값은 auto_free로 폴백한다', () => {
    assert.equal(getAiEngineMode(), 'auto_free');
    localStorage.setItem('wordloop_ai_engine_mode', 'unknown_invalid_mode');
    assert.equal(getAiEngineMode(), 'auto_free');

    setAiEngineMode('opencode_zen');
    assert.equal(getAiEngineMode(), 'opencode_zen');

    setAiEngineMode('invalid_mode' as AiEngineMode);
    assert.equal(getAiEngineMode(), 'auto_free');
  });

  it('Gemini / OpenCode 키를 트림해 저장하고 빈 문자열 전달 시 제거한다', () => {
    setUserGeminiKey('  AIzaSyExampleKey123  ');
    setUserOpenCodeKey('  sk-opencode-test-999  ');
    assert.equal(getUserGeminiKey(), 'AIzaSyExampleKey123');
    assert.equal(getUserOpenCodeKey(), 'sk-opencode-test-999');

    const headers = getAuthHeaders();
    assert.equal(headers['Content-Type'], 'application/json');
    assert.equal(headers['x-ai-engine'], 'auto_free');
    assert.equal(headers['x-gemini-api-key'], 'AIzaSyExampleKey123');
    assert.equal(headers['x-opencode-api-key'], 'sk-opencode-test-999');

    setUserGeminiKey('   ');
    setUserOpenCodeKey('');
    assert.equal(getUserGeminiKey(), '');
    assert.equal(getUserOpenCodeKey(), '');

    const clearedHeaders = getAuthHeaders();
    assert.equal('x-gemini-api-key' in clearedHeaders, false);
    assert.equal('x-opencode-api-key' in clearedHeaders, false);
    assert.ok(dispatchedEvents.some((e) => e.type === 'wordloop_api_key_changed'));
  });
});

describe('TS-02: freeAiRegistryCore 자가 치유 풀 & 가중치 로테이션', () => {
  it('초기 스냅샷은 Active 6개 + Standby 6개 총 12개 엔진을 포함한다', () => {
    const now = Date.UTC(2026, 4, 1, 12, 0, 0);
    const snap = createInitialRegistrySnapshot(now);
    assert.equal(snap.providers.length, 12);
    assert.equal(snap.providers.filter((p) => p.poolTier === 'active').length, 6);
    assert.equal(snap.providers.filter((p) => p.poolTier === 'standby').length, 6);
    assert.ok(snap.providers.every((p) => p.status === 'healthy' && p.rotationWeight > 0));
  });

  it('손상된 스냅샷 복구 및 preferredProviderId 최우선 선택을 지원한다', () => {
    const now = Date.UTC(2026, 4, 1, 12, 0, 0);
    const normalized = normalizeRegistrySnapshot({ providers: 'corrupted' }, now);
    assert.equal(normalized.providers.length, 12);

    const sel = selectWeightedProviders(normalized, {
      preferredProviderId: 'opencode_zen',
      allowedTransports: ['server_proxy', 'browser_and_server'],
      nowMs: now,
    });
    assert.equal(sel.orderedIds[0], 'opencode_zen');
    assert.equal(sel.orderedIds.includes('chrome_builtin'), false);
  });

  it('429 한도 도달 시 즉시 격리하지 않고 쿨다운 후 가중치를 낮춘다', () => {
    const now = Date.UTC(2026, 4, 1, 12, 0, 0);
    const snap = createInitialRegistrySnapshot(now);
    const res = recordProviderUsageResult(snap, {
      providerId: 'pollinations',
      success: false,
      latencyMs: 900,
      isRateLimit: true,
      nowMs: now,
    });

    assert.equal(res.quarantinedNow, false);
    const prov = res.snapshot.providers.find((p) => p.id === 'pollinations')!;
    assert.equal(prov.status, 'degraded');
    assert.ok(prov.cooldownUntil !== null);
    assert.ok(computeProviderRotationWeight(prov, now + 1000) < 40);
  });

  it('연속 3회 실패 시 자동 격리 및 예비 엔진 승격이 발생하고 수동 복구 시 회복한다', () => {
    let now = Date.UTC(2026, 4, 1, 12, 0, 0);
    let snap = createInitialRegistrySnapshot(now);

    for (let i = 1; i < FREE_AI_CONSECUTIVE_FAILURE_LIMIT; i++) {
      const step = recordProviderUsageResult(snap, {
        providerId: 'llm7_free',
        success: false,
        latencyMs: 2500,
        errorMessage: `Timeout #${i}`,
        nowMs: now + i * 1000,
      });
      assert.equal(step.quarantinedNow, false);
      assert.equal(step.needsImmediateReverify, true);
      snap = step.snapshot;
    }

    const finalFail = recordProviderUsageResult(snap, {
      providerId: 'llm7_free',
      success: false,
      latencyMs: 3000,
      errorMessage: 'Timeout #3',
      nowMs: now + 5000,
    });
    assert.equal(finalFail.quarantinedNow, true);

    const quarantined = finalFail.snapshot.providers.find((p) => p.id === 'llm7_free')!;
    assert.equal(quarantined.status, 'quarantined');
    assert.equal(quarantined.rotationWeight, 0);
    assert.ok(quarantined.replacedByProviderId !== null);

    const replacement = finalFail.snapshot.providers.find((p) => p.id === quarantined.replacedByProviderId)!;
    assert.equal(replacement.poolTier, 'active');
    assert.equal(replacement.replacedFromProviderId, 'llm7_free');

    // Manual recovery
    const recovered = resetOrRecoverProvider(finalFail.snapshot, 'llm7_free', now + 10000);
    const llm7After = recovered.providers.find((p) => p.id === 'llm7_free')!;
    assert.equal(llm7After.status, 'healthy');
    assert.equal(llm7After.consecutiveFailures, 0);
  });

  it('24시간 이상 연속 불통 상태가 헬스 프로브에서 감지되면 자동 격리한다', () => {
    const start = Date.UTC(2026, 4, 1, 10, 0, 0);
    let snap = createInitialRegistrySnapshot(start);
    snap = applyHealthProbeResult(snap, {
      providerId: 'cloudflare_free',
      ok: false,
      latencyMs: 4000,
      source: 'daily_check',
      nowMs: start,
    });

    const after24h = applyHealthProbeResult(snap, {
      providerId: 'cloudflare_free',
      ok: false,
      latencyMs: 4000,
      source: 'daily_check',
      nowMs: start + FREE_AI_DOWNTIME_REPLACEMENT_MS + 1000,
    });
    const cf = after24h.providers.find((p) => p.id === 'cloudflare_free')!;
    assert.equal(cf.status, 'quarantined');
    assert.ok(cf.quarantineReason?.includes('24시간'));

    const quotaRatio = computeRemainingQuotaRatio({
      hourlyRequests: 30,
      hourlyLimit: 120,
      dailyRequests: 600,
      dailyLimit: 1200,
    });
    assert.equal(quotaRatio, 0.5);
  });
});

describe('TS-03: srsEngineService SM-2 알고리즘 & 오늘 루틴 큐', () => {
  const makeWord = (id: string, overrides: Partial<VocabItem> = {}): VocabItem => ({
    id,
    word: id,
    ipa: '',
    meaning: '의미',
    partOfSpeech: 'n',
    sentence: 'Example sentence.',
    sentenceMeaning: '예문 뜻',
    categoryId: 'test',
    masteryLevel: 0,
    isLearned: false,
    ...overrides,
  });

  it('레거시 masteryLevel(0/1/2)을 손실 없이 SRS 상태로 변환한다', () => {
    const now = Date.UTC(2026, 4, 10, 9, 0, 0);
    const s0 = resolveVocabSrsState(makeWord('new', { masteryLevel: 0 }), now);
    const s1 = resolveVocabSrsState(makeWord('learn', { masteryLevel: 1 }), now);
    const s2 = resolveVocabSrsState(makeWord('done', { masteryLevel: 2 }), now);

    assert.equal(s0.intervalDays, 0);
    assert.equal(s1.intervalDays, 1);
    assert.equal(s2.intervalDays, 7);
    assert.equal(formatNextReviewLabel(makeWord('new', { masteryLevel: 0 }), now), '미학습');
  });

  it('again / hard / good / easy 평가에 따라 간격과 lapseCount가 정확히 계산된다', () => {
    const now = Date.UTC(2026, 4, 10, 9, 0, 0);
    const g1 = calculateNextSrsState(undefined, 'good', 0, now);
    assert.equal(g1.srs.intervalDays, 1);
    assert.equal(g1.masteryLevel, 1);

    const g2 = calculateNextSrsState(g1.srs, 'good', 1, now);
    assert.equal(g2.srs.intervalDays, 3);
    assert.equal(g2.masteryLevel, 2);

    const lapse = calculateNextSrsState(g2.srs, 'again', 2, now);
    assert.equal(lapse.srs.intervalDays, 0);
    assert.equal(lapse.srs.lapseCount, 1);
    assert.equal(lapse.masteryLevel, 0);

    const easy = calculateNextSrsState(undefined, 'easy', 0, now);
    assert.equal(easy.srs.intervalDays, 4);
    assert.equal(previewSrsIntervalLabel(undefined, 'again'), '오늘 다시');
    assert.equal(previewSrsIntervalLabel(undefined, 'good'), '1일 후');
  });

  it('오늘의 루틴 큐는 복습 필요 단어를 우선 배치하고 부족분은 신규 단어로 채운다', () => {
    const now = Date.UTC(2026, 4, 10, 9, 0, 0);
    const pastIso = new Date(now - 3600_000).toISOString();
    const futureIso = new Date(now + 10 * 86400_000).toISOString();

    const list: VocabItem[] = [
      makeWord('mastered', {
        masteryLevel: 2,
        srs: { intervalDays: 10, easeFactor: 2.5, repetitionCount: 4, nextReviewAt: futureIso, lapseCount: 0 },
      }),
      makeWord('due-low-lapse', {
        masteryLevel: 1,
        srs: { intervalDays: 1, easeFactor: 2.4, repetitionCount: 1, nextReviewAt: pastIso, lapseCount: 0 },
      }),
      makeWord('due-high-lapse', {
        masteryLevel: 1,
        srs: { intervalDays: 1, easeFactor: 2.0, repetitionCount: 1, nextReviewAt: pastIso, lapseCount: 3 },
      }),
      makeWord('brand-new-1', { masteryLevel: 0 }),
      makeWord('brand-new-2', { masteryLevel: 0 }),
    ];

    const summary = getDailySrsSummary(list, now);
    assert.equal(summary.dueCount, 2);
    assert.equal(summary.newCount, 2);
    assert.equal(summary.masteredCount, 1);
    assert.equal(summary.dueReviewItems[0].id, 'due-high-lapse');

    const queue = buildTodayRoutineQueue(list, 2, 1, now);
    assert.equal(queue.length, 3);
    assert.deepEqual(
      queue.map((q) => q.id),
      ['due-high-lapse', 'due-low-lapse', 'brand-new-1']
    );
  });
});

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  NOTEBOOK_CANCEL_SPRING,
  NOTEBOOK_COMMIT_SPRING,
  clampPageIndex,
  computePageLighting,
  computePageTurnProgress,
  computeRubberBandResistance,
  getPaperStackDepth,
  shouldCommitPageTurn,
  stepPageSpring,
} from '../src/utils/notebookTurnUtils.ts';

describe('TS-16: 전체 화면 단어 수첩 넘기기 스프링 물리 · 그림자 광원 · 경계 헬퍼', () => {
  it('clampPageIndex가 빈 목록, 음수, 범위 초과, NaN, 소수 인덱스를 안전하게 보정한다', () => {
    assert.equal(clampPageIndex(0, 0), 0);
    assert.equal(clampPageIndex(5, -3), 0);
    assert.equal(clampPageIndex(-10, 100), 0);
    assert.equal(clampPageIndex(999, 100), 99);
    assert.equal(clampPageIndex(Number.NaN, 100), 0);
    assert.equal(clampPageIndex(4.9, 100), 4);
    assert.equal(clampPageIndex(3209, 3210), 3209);
  });

  it('computePageTurnProgress가 드래그 거리를 [-1, 1] 정규화 진행률로 정확히 변환한다', () => {
    assert.equal(computePageTurnProgress(0, 400), 0);
    assert.equal(computePageTurnProgress(-1000, 400), -1);
    assert.equal(computePageTurnProgress(1000, 400), 1);
    assert.equal(computePageTurnProgress(-50, 0), 0);
    assert.equal(computePageTurnProgress(Number.NaN, 400), 0);

    const mid = computePageTurnProgress(-170, 400);
    assert.ok(mid < 0 && mid > -1);
  });

  it('shouldCommitPageTurn이 거리 임계값(22%)과 빠른 플릭 속도(0.42 px/ms) 및 끝장 경계를 정확히 판정한다', () => {
    assert.equal(shouldCommitPageTurn(-120, 0, 400, true, true), 'next');
    assert.equal(shouldCommitPageTurn(120, 0, 400, true, true), 'prev');
    assert.equal(shouldCommitPageTurn(-35, -0.1, 400, true, true), 'stay');
    assert.equal(shouldCommitPageTurn(35, 0.1, 400, true, true), 'stay');
    assert.equal(shouldCommitPageTurn(-40, -0.65, 400, true, true), 'next');
    assert.equal(shouldCommitPageTurn(40, 0.65, 400, true, true), 'prev');
    assert.equal(shouldCommitPageTurn(-200, -1.2, 400, false, true), 'stay');
    assert.equal(shouldCommitPageTurn(200, 1.2, 400, true, false), 'stay');
  });

  it('getPaperStackDepth가 남은 장 수에 비례한 수첩 옆면 두께(0~4장)를 계산한다', () => {
    assert.equal(getPaperStackDepth(0), 0);
    assert.equal(getPaperStackDepth(-2), 0);
    assert.equal(getPaperStackDepth(1), 1);
    assert.equal(getPaperStackDepth(4), 2);
    assert.equal(getPaperStackDepth(12), 3);
    assert.equal(getPaperStackDepth(3209), 4);
  });

  it('stepPageSpring이 감쇠 조화 진동자로 목표값에 안정적으로 수렴하고 dt 폭주를 차단한다', () => {
    let state = { value: 0, velocity: 2.35 };
    let settled = false;
    for (let i = 0; i < 120; i++) {
      const next = stepPageSpring(state, 1, 0.016, NOTEBOOK_COMMIT_SPRING);
      state = { value: next.value, velocity: next.velocity };
      if (next.settled) {
        settled = true;
        break;
      }
    }
    assert.equal(settled, true);
    assert.equal(state.value, 1);
    assert.equal(state.velocity, 0);

    // Cancel spring returns smoothly to 0 even with huge incoming dt (clamped to 0.032s)
    const clampedStep = stepPageSpring({ value: 0.25, velocity: -0.5 }, 0, 5.0, NOTEBOOK_CANCEL_SPRING);
    assert.ok(Number.isFinite(clampedStep.value) && Math.abs(clampedStep.value) < 1);
  });

  it('computeRubberBandResistance와 computePageLighting이 탄성 상한·그림자 이동·모서리 틸트를 정확히 계산한다', () => {
    assert.equal(computeRubberBandResistance(0), 0);
    assert.equal(computeRubberBandResistance(-0.5), 0);
    const softPull = computeRubberBandResistance(0.3, 0.085);
    const hardPull = computeRubberBandResistance(2.0, 0.085);
    assert.ok(softPull > 0 && softPull < hardPull);
    assert.ok(hardPull <= 0.085);

    const flat = computePageLighting(0, 'next', 0);
    const mid = computePageLighting(0.5, 'next', 0.85);
    const done = computePageLighting(1, 'next', 0);

    assert.equal(flat.leafRotateDeg, 0);
    assert.equal(flat.castShadowOpacity, 0);
    assert.equal(flat.leafLiftScale, 1);

    assert.ok(mid.leafRotateDeg <= -89 && mid.leafRotateDeg >= -91);
    assert.ok(mid.castShadowOpacity > 0.5);
    assert.ok(mid.leafLiftScale > 1.03);
    assert.ok(mid.leafCurlTiltX > 1.5);
    assert.ok(mid.spineGutterOpacity > flat.spineGutterOpacity);
    assert.ok(mid.leafEdgeShadowBlurPx > flat.leafEdgeShadowBlurPx);
    assert.ok(mid.frontSpecularOpacity > 0);
    assert.ok(done.castShadowEdgePct < flat.castShadowEdgePct);
    assert.equal(done.leafRotateDeg, -180);
  });
});

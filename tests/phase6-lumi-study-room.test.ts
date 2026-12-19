import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  DEFAULT_ROOM_AMBIENCE_VOLUME,
  FEED_BURST_PARTICLES,
  ROOM_AMBIENCE_PRESETS,
  ROOM_STAGE_LAYOUTS,
  ambienceVolumeToGain,
  buildFeedRewardSummary,
  cycleUnlockedRoom,
  getAmbiencePreset,
  getPetAuraGlow,
  getRoomStageLayout,
  getTimeOfDayLighting,
  normalizeAmbienceVolume,
} from '../src/utils/roomAtmosphereUtils';
import type { PetRoomId, PetSentimentType } from '../src/services/petCompanionService';

describe('TS-18: Lumi Study Room Atmosphere, Layouts & Room Cycling', () => {
  it('classifies all 5 time-of-day periods and safely wraps out-of-range hours', () => {
    assert.equal(getTimeOfDayLighting(6).id, 'dawn');
    assert.equal(getTimeOfDayLighting(9).id, 'morning');
    assert.equal(getTimeOfDayLighting(14).id, 'afternoon');
    assert.equal(getTimeOfDayLighting(18).id, 'dusk');
    assert.equal(getTimeOfDayLighting(22).id, 'night');
    assert.equal(getTimeOfDayLighting(2).id, 'night');

    // Modulo wrapping & non-finite fallback
    assert.equal(getTimeOfDayLighting(-1).id, 'night'); // 23:00
    assert.equal(getTimeOfDayLighting(25).id, 'night'); // 01:00
    assert.equal(getTimeOfDayLighting(33).id, 'morning'); // 09:00
    assert.equal(getTimeOfDayLighting(Number.NaN).id, 'afternoon'); // fallback 12:00

    assert.ok(getTimeOfDayLighting(23).lampGlowOpacity > getTimeOfDayLighting(14).lampGlowOpacity);
    assert.equal(getTimeOfDayLighting(10).showSunbeams, true);
    assert.equal(getTimeOfDayLighting(22).showSunbeams, false);
  });

  it('defines calibrated grounded anchors and distinct ambient moods for all 4 rooms', () => {
    const roomIds: PetRoomId[] = [
      'sunlit_desk',
      'botanical_greenhouse',
      'starlight_loft',
      'grand_library',
    ];
    const seenAmbients = new Set<string>();

    for (const roomId of roomIds) {
      const layout = getRoomStageLayout(roomId);
      assert.equal(layout.roomId, roomId);
      assert.ok(layout.petAnchor.leftPct > 15 && layout.petAnchor.leftPct < 85);
      assert.ok(layout.petAnchor.bottomPct > 5 && layout.petAnchor.bottomPct < 45);
      assert.ok(layout.petAnchor.heightPct >= 40 && layout.petAnchor.heightPct <= 70);
      assert.ok(layout.deskHotspot.labelKo.length > 0);
      assert.ok(layout.windowHotspot.labelKo.length > 0);
      assert.ok(layout.snackHotspot.labelKo.length > 0);
      seenAmbients.add(layout.ambientKind);
    }

    assert.equal(Object.keys(ROOM_STAGE_LAYOUTS).length, 4);
    assert.equal(seenAmbients.size, 4);
  });

  it('cycles seamlessly across unlocked rooms with deduplication and wrapping', () => {
    const rooms: PetRoomId[] = ['sunlit_desk', 'botanical_greenhouse', 'starlight_loft'];
    assert.equal(cycleUnlockedRoom(rooms, 'sunlit_desk', 1), 'botanical_greenhouse');
    assert.equal(cycleUnlockedRoom(rooms, 'starlight_loft', 1), 'sunlit_desk');
    assert.equal(cycleUnlockedRoom(rooms, 'sunlit_desk', -1), 'starlight_loft');

    // Duplicates ignored & single room stays put
    assert.equal(
      cycleUnlockedRoom(['sunlit_desk', 'sunlit_desk', 'grand_library'], 'sunlit_desk', 1),
      'grand_library'
    );
    assert.equal(cycleUnlockedRoom(['sunlit_desk'], 'sunlit_desk', 1), 'sunlit_desk');
    assert.equal(cycleUnlockedRoom([], 'starlight_loft', 1), 'starlight_loft');
  });

  it('provides valid offline ambience presets and safe aura glow fallbacks', () => {
    assert.ok(ROOM_AMBIENCE_PRESETS.some((p) => p.id === 'off'));
    assert.ok(ROOM_AMBIENCE_PRESETS.some((p) => p.id === 'rain'));
    assert.ok(ROOM_AMBIENCE_PRESETS.some((p) => p.id === 'fireplace'));
    assert.ok(ROOM_AMBIENCE_PRESETS.some((p) => p.id === 'crickets'));
    assert.ok(ROOM_AMBIENCE_PRESETS.some((p) => p.id === 'breeze'));
    assert.equal(getAmbiencePreset('rain').labelKo, '빗소리');
    assert.equal(getAmbiencePreset('fireplace').labelKo, '모닥불');
    assert.equal(getAmbiencePreset('crickets').labelKo, '풀벌레');
    assert.equal(getAmbiencePreset('off').id, 'off');

    assert.equal(normalizeAmbienceVolume(Number.NaN), DEFAULT_ROOM_AMBIENCE_VOLUME);
    assert.equal(normalizeAmbienceVolume(-0.3), 0);
    assert.equal(normalizeAmbienceVolume(1.5), 1);
    assert.equal(normalizeAmbienceVolume(0.55), 0.55);
    assert.equal(ambienceVolumeToGain(0), 0);
    assert.equal(ambienceVolumeToGain(1, 0.72), 0.72);
    assert.ok(ambienceVolumeToGain(0.5, 0.72) > 0.3 && ambienceVolumeToGain(0.5, 0.72) < 0.4);

    const sentiments: PetSentimentType[] = [
      'ecstatic',
      'focused',
      'happy',
      'proud',
      'hungry',
      'bored',
      'curious',
    ];
    for (const s of sentiments) {
      assert.match(getPetAuraGlow(s), /^rgba\(/);
    }
    assert.match(getPetAuraGlow(null), /^rgba\(/);
  });

  it('computes accurate clamped fullness reward deltas and hitFull transitions', () => {
    const normalSnack = buildFeedRewardSummary({
      key: 1,
      kind: 'snack',
      prevFullness: 50,
      nextFullness: 72,
      rawFullnessGain: 22,
      bondGain: 6,
      expGain: 12,
    });
    assert.equal(normalSnack.intensity, 'normal');
    assert.equal(normalSnack.actualFullnessDelta, 22);
    assert.equal(normalSnack.hitFull, false);
    assert.equal(normalSnack.wasAlreadyFull, false);

    // Snack that crosses into 100% fullness upgrades to deluxe celebration with exact clamped delta
    const snackHitsFull = buildFeedRewardSummary({
      key: 2,
      kind: 'snack',
      prevFullness: 88,
      nextFullness: 100,
      rawFullnessGain: 22,
      bondGain: 6,
      expGain: 12,
    });
    assert.equal(snackHitsFull.intensity, 'deluxe');
    assert.equal(snackHitsFull.actualFullnessDelta, 12);
    assert.equal(snackHitsFull.rawFullnessGain, 22);
    assert.equal(snackHitsFull.hitFull, true);
    assert.equal(snackHitsFull.wasAlreadyFull, false);

    // Special treat is always deluxe even below 100%
    const specialTreat = buildFeedRewardSummary({
      key: 3,
      kind: 'special',
      prevFullness: 30,
      nextFullness: 75,
      rawFullnessGain: 45,
      bondGain: 14,
      expGain: 32,
    });
    assert.equal(specialTreat.intensity, 'deluxe');
    assert.equal(specialTreat.actualFullnessDelta, 45);
    assert.equal(specialTreat.hitFull, false);

    // Already-full pet reports 0 restored fullness and does not re-trigger hitFull celebration
    const alreadyFull = buildFeedRewardSummary({
      key: 4,
      kind: 'snack',
      prevFullness: 100,
      nextFullness: 100,
      rawFullnessGain: 22,
      bondGain: 6,
      expGain: 12,
    });
    assert.equal(alreadyFull.actualFullnessDelta, 0);
    assert.equal(alreadyFull.hitFull, false);
    assert.equal(alreadyFull.wasAlreadyFull, true);
  });

  it('defines deterministic radial particle burst specs for normal and deluxe feedings', () => {
    assert.ok(FEED_BURST_PARTICLES.normal.length >= 5);
    assert.ok(FEED_BURST_PARTICLES.deluxe.length > FEED_BURST_PARTICLES.normal.length);

    for (const tier of ['normal', 'deluxe'] as const) {
      const ids = new Set<string>();
      for (const p of FEED_BURST_PARTICLES[tier]) {
        assert.ok(!ids.has(p.id), `duplicate particle id ${p.id}`);
        ids.add(p.id);
        assert.ok(p.glyph.length > 0);
        assert.ok(p.dyPx < 0, `particle ${p.id} should arc upward`);
        assert.ok(p.delayMs >= 0 && p.scale > 0);
      }
    }
  });
});

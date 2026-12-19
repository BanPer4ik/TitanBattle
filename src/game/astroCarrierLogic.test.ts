import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ASTRO_CARRIER_CONFIG,
  ASTRO_CARRIER_INTRO_TIMINGS,
  canStartAstroCarrierFight,
  computeAstroCarrierIntroState,
  computeAstroCarrierRadius,
  computeEyeLaserDamagePerTick,
  computeSweepLaserDamagePerTick,
  stepGroundLaserTarget,
} from './astroCarrierLogic';

test('astro carrier stats match exact user spec', () => {
  assert.equal(ASTRO_CARRIER_CONFIG.hp, 30000);
  assert.equal(ASTRO_CARRIER_CONFIG.scaleMultiplier, 2.2);
  assert.equal(ASTRO_CARRIER_CONFIG.punchDamage, 150);
  assert.equal(ASTRO_CARRIER_CONFIG.punchCooldown, 5.0);
  assert.equal(ASTRO_CARRIER_CONFIG.eyeLaserDps, 20);
  assert.equal(ASTRO_CARRIER_CONFIG.eyeLaserDuration, 4.0);
  assert.equal(ASTRO_CARRIER_CONFIG.eyeLaserCooldown, 7.0);
  assert.equal(ASTRO_CARRIER_CONFIG.sweepLaserDps, 200);
  assert.equal(ASTRO_CARRIER_CONFIG.sweepLaserDuration, 10.0);
  assert.equal(ASTRO_CARRIER_CONFIG.sweepLaserCooldown, 14.0);
  assert.equal(ASTRO_CARRIER_CONFIG.summonCooldown, 20.0);
  assert.equal(ASTRO_CARRIER_CONFIG.rewardCoins, 7000);
  assert.equal(ASTRO_CARRIER_CONFIG.rewardMastery, 8000);
  assert.equal(computeEyeLaserDamagePerTick(), 4);
  assert.equal(computeSweepLaserDamagePerTick(), 40);
  assert.equal(computeAstroCarrierRadius(), 114);
});

test('astro carrier requires owning G-T 5.0', () => {
  assert.equal(canStartAstroCarrierFight({}), false);
  assert.equal(canStartAstroCarrierFight({ videotaper: true, gt_x18: true }), false);
  assert.equal(canStartAstroCarrierFight({ gt5: true }), true);
});

test('intro cutscene spins orange point, flashes orange to 1, then spawns boss cleanly', () => {
  const s0 = computeAstroCarrierIntroState(0.5);
  assert.equal(s0.phase, 'spinning');
  assert.equal(s0.bossVisible, false);
  assert.equal(s0.orangeFlashAlpha, 0);
  assert.ok(s0.pointAlpha > 0);

  const sPeak = computeAstroCarrierIntroState(ASTRO_CARRIER_INTRO_TIMINGS.flashPeak);
  assert.equal(sPeak.bossVisible, true);
  assert.ok(sPeak.orangeFlashAlpha >= 0.99);
  assert.equal(sPeak.triggerExplosion, true);

  const sDone = computeAstroCarrierIntroState(ASTRO_CARRIER_INTRO_TIMINGS.flashEnd + 0.1);
  assert.equal(sDone.phase, 'done');
  assert.equal(sDone.bossVisible, true);
  assert.equal(sDone.orangeFlashAlpha, 0);
});

test('ground sweeping laser moves slowly toward player instead of snapping', () => {
  const stepped = stepGroundLaserTarget({
    currentX: 200,
    currentY: 200,
    targetX: 600,
    targetY: 200,
    dt: 0.5,
    speed: 150,
    arenaW: 1600,
    arenaH: 900,
  });
  assert.equal(Math.round(stepped.x), 275);
  assert.equal(Math.round(stepped.y), 200);
  assert.ok(stepped.distanceRemaining > 300);
});

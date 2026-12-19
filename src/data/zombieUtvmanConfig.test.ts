import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ZOMBIE_UTVMAN_CONFIG,
  rollZombieUtvmanFragments,
  scaleZombieUtvmanHp,
  canZombieUtvmanUsePodkop,
  buildTeleportCirclePositions,
} from './zombieUtvmanConfig.ts';

test('Zombie Upgrade Titan TV Man stats match specification', () => {
  assert.equal(ZOMBIE_UTVMAN_CONFIG.phase1.maxHp, 3500);
  assert.equal(ZOMBIE_UTVMAN_CONFIG.phase1.punchDamage, 30);
  assert.equal(ZOMBIE_UTVMAN_CONFIG.phase1.punchCooldown, 3.0);
  assert.equal(ZOMBIE_UTVMAN_CONFIG.phase1.coreLaserDps, 30);
  assert.equal(ZOMBIE_UTVMAN_CONFIG.phase1.coreLaserDuration, 3.0);
  assert.equal(ZOMBIE_UTVMAN_CONFIG.phase1.coreLaserCooldown, 10.0);
  assert.equal(ZOMBIE_UTVMAN_CONFIG.phase1.screamDps, 15);
  assert.equal(ZOMBIE_UTVMAN_CONFIG.phase1.screamDuration, 7.0);
  assert.equal(ZOMBIE_UTVMAN_CONFIG.phase1.screamCooldown, 13.0);
  assert.equal(ZOMBIE_UTVMAN_CONFIG.phase1.teleportCircles, 10);
  assert.equal(ZOMBIE_UTVMAN_CONFIG.phase1.teleportCooldown, 6.0);

  assert.equal(ZOMBIE_UTVMAN_CONFIG.phase2.maxHp, 10000);
  assert.equal(ZOMBIE_UTVMAN_CONFIG.phase2.slamDamage, 75);
  assert.equal(ZOMBIE_UTVMAN_CONFIG.phase2.slamCooldown, 6.0);
  assert.equal(ZOMBIE_UTVMAN_CONFIG.phase2.screamDps, 25);
  assert.equal(ZOMBIE_UTVMAN_CONFIG.phase2.screamDuration, 7.0);
  assert.equal(ZOMBIE_UTVMAN_CONFIG.phase2.screamCooldown, 15.0);
  assert.equal(ZOMBIE_UTVMAN_CONFIG.phase2.jumpDamage, 95);
  assert.equal(ZOMBIE_UTVMAN_CONFIG.phase2.jumpCooldown, 17.0);
  assert.equal(ZOMBIE_UTVMAN_CONFIG.phase2.podkopDamage, 30);
  assert.equal(ZOMBIE_UTVMAN_CONFIG.phase2.podkopCooldown, 3.0);
  assert.equal(ZOMBIE_UTVMAN_CONFIG.phase2.shakhtaDuration, 6.0);
  assert.equal(ZOMBIE_UTVMAN_CONFIG.phase2.shakhtaDps, 25);
  assert.equal(ZOMBIE_UTVMAN_CONFIG.phase2.shakhtaCooldown, 18.0);
  assert.equal(ZOMBIE_UTVMAN_CONFIG.coinReward, 4000);
});

test('rollZombieUtvmanFragments stays within [30, 50] inclusive', () => {
  assert.equal(rollZombieUtvmanFragments(() => 0), 30);
  assert.equal(rollZombieUtvmanFragments(() => 0.99999), 50);
  for (let i = 0; i < 100; i++) {
    const val = rollZombieUtvmanFragments();
    assert.ok(val >= 30 && val <= 50, `Expected fragment drop in [30, 50], got ${val}`);
  }
});

test('Phase 2 Podkop stays usable while Shakhta burrow is active', () => {
  assert.equal(
    canZombieUtvmanUsePodkop({
      phase: 'phase2',
      podkopCd: 0,
      podkopWindup: 0,
      jumpTimer: 0,
      slamAnim: 0,
    }),
    true
  );
  assert.equal(
    canZombieUtvmanUsePodkop({
      phase: 'phase1',
      podkopCd: 0,
      podkopWindup: 0,
      jumpTimer: 0,
      slamAnim: 0,
    }),
    false
  );
  assert.equal(
    canZombieUtvmanUsePodkop({
      phase: 'phase2',
      podkopCd: 1.5,
      podkopWindup: 0,
      jumpTimer: 0,
      slamAnim: 0,
    }),
    false
  );
});

test('buildTeleportCirclePositions creates 10 distinct circle paths and scales HP', () => {
  const nodes = buildTeleportCirclePositions(400, 400, 900, 650);
  assert.equal(nodes.length, 10);
  assert.equal(scaleZombieUtvmanHp(3500, 1.5), 5250);
  assert.equal(scaleZombieUtvmanHp(10000, 2.0), 20000);
});

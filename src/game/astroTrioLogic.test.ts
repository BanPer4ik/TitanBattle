import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ASTRO_OBLITERATOR_CONFIG,
  ASTRO_IMPACTOR_CONFIG,
  ASTRO_DESTRUCTOR_CONFIG,
  ASTRO_TRIO_TOTAL_HP,
  ASTRO_TRIO_TOTAL_REWARD_COINS,
  ASTRO_TRIO_TOTAL_REWARD_MASTERY,
  computeAstroSubUnitRadius,
  computeAstroImpactorLaserTickDamage,
  computeAstroDestructorLaserTickDamage,
  pickAstroCarrierSummonKind,
  pickNearestWallPoint,
  computeAstroTrioSpawnPositions,
} from './astroTrioLogic.ts';

test('Astro Trio member stats match user specification', () => {
  assert.equal(ASTRO_OBLITERATOR_CONFIG.hp, 1500);
  assert.equal(ASTRO_OBLITERATOR_CONFIG.scaleMultiplier, 1.1);
  assert.equal(ASTRO_OBLITERATOR_CONFIG.blasterOrbCount, 4);
  assert.equal(ASTRO_OBLITERATOR_CONFIG.blasterOrbDamage, 25);
  assert.equal(ASTRO_OBLITERATOR_CONFIG.blasterCooldown, 2.0);
  assert.equal(ASTRO_OBLITERATOR_CONFIG.rushDamage, 100);
  assert.equal(ASTRO_OBLITERATOR_CONFIG.rushCooldown, 8.0);
  assert.equal(ASTRO_OBLITERATOR_CONFIG.rewardCoins, 300);
  assert.equal(ASTRO_OBLITERATOR_CONFIG.rewardMastery, 300);

  assert.equal(ASTRO_IMPACTOR_CONFIG.hp, 1200);
  assert.equal(ASTRO_IMPACTOR_CONFIG.scaleMultiplier, 0.9);
  assert.equal(ASTRO_IMPACTOR_CONFIG.laserDps, 20);
  assert.equal(ASTRO_IMPACTOR_CONFIG.laserDuration, 3.0);
  assert.equal(ASTRO_IMPACTOR_CONFIG.laserCooldown, 6.0);
  assert.equal(ASTRO_IMPACTOR_CONFIG.bigShotDamage, 200);
  assert.equal(ASTRO_IMPACTOR_CONFIG.bigShotCooldown, 9.0);
  assert.equal(ASTRO_IMPACTOR_CONFIG.leapWallSelfDamage, 50);
  assert.equal(ASTRO_IMPACTOR_CONFIG.leapCooldown, 10.0);
  assert.equal(ASTRO_IMPACTOR_CONFIG.rewardCoins, 300);
  assert.equal(ASTRO_IMPACTOR_CONFIG.rewardMastery, 300);

  assert.equal(ASTRO_DESTRUCTOR_CONFIG.hp, 1725);
  assert.equal(ASTRO_DESTRUCTOR_CONFIG.scaleMultiplier, 1.0);
  assert.equal(ASTRO_DESTRUCTOR_CONFIG.levitates, true);
  assert.equal(ASTRO_DESTRUCTOR_CONFIG.ramDamage, 40);
  assert.equal(ASTRO_DESTRUCTOR_CONFIG.ramCooldown, 2.0);
  assert.equal(ASTRO_DESTRUCTOR_CONFIG.laserDps, 20);
  assert.equal(ASTRO_DESTRUCTOR_CONFIG.laserDuration, 3.0);
  assert.equal(ASTRO_DESTRUCTOR_CONFIG.laserCooldown, 6.0);
  assert.equal(ASTRO_DESTRUCTOR_CONFIG.blasterOrbCount, 4);
  assert.equal(ASTRO_DESTRUCTOR_CONFIG.blasterOrbDamage, 15);
  assert.equal(ASTRO_DESTRUCTOR_CONFIG.blasterCooldown, 3.0);
  assert.equal(ASTRO_DESTRUCTOR_CONFIG.rewardCoins, 300);
  assert.equal(ASTRO_DESTRUCTOR_CONFIG.rewardMastery, 300);

  assert.equal(ASTRO_TRIO_TOTAL_HP, 4425);
  assert.equal(ASTRO_TRIO_TOTAL_REWARD_COINS, 900);
  assert.equal(ASTRO_TRIO_TOTAL_REWARD_MASTERY, 900);
});

test('Astro Trio radii and laser DPS tick damages are accurate', () => {
  assert.equal(computeAstroSubUnitRadius('astro_obliterator'), 57);
  assert.equal(computeAstroSubUnitRadius('astro_impactor'), 47);
  assert.equal(computeAstroSubUnitRadius('astro_destructor'), 52);
  assert.equal(computeAstroImpactorLaserTickDamage(), 4);
  assert.equal(computeAstroDestructorLaserTickDamage(), 4);
});

test('Astro Carrier summon distribution gives exact 25% quartiles', () => {
  assert.equal(pickAstroCarrierSummonKind(0.0), 'baby_jugg');
  assert.equal(pickAstroCarrierSummonKind(0.249), 'baby_jugg');
  assert.equal(pickAstroCarrierSummonKind(0.25), 'astro_destructor');
  assert.equal(pickAstroCarrierSummonKind(0.499), 'astro_destructor');
  assert.equal(pickAstroCarrierSummonKind(0.5), 'astro_obliterator');
  assert.equal(pickAstroCarrierSummonKind(0.749), 'astro_obliterator');
  assert.equal(pickAstroCarrierSummonKind(0.75), 'astro_impactor');
  assert.equal(pickAstroCarrierSummonKind(0.999), 'astro_impactor');
  assert.equal(pickAstroCarrierSummonKind(1.5), 'astro_impactor');
});

test('pickNearestWallPoint selects closest boundary and clamps coordinates', () => {
  assert.deepEqual(pickNearestWallPoint(120, 400, 1400, 900, 50), { x: 50, y: 400 });
  assert.deepEqual(pickNearestWallPoint(1320, 450, 1400, 900, 50), { x: 1350, y: 450 });
  assert.deepEqual(pickNearestWallPoint(700, 70, 1400, 900, 50), { x: 700, y: 50 });
  assert.deepEqual(pickNearestWallPoint(700, 840, 1400, 900, 50), { x: 700, y: 850 });
});

test('computeAstroTrioSpawnPositions keeps all 3 bosses inside arena bounds and separated', () => {
  const pos = computeAstroTrioSpawnPositions(1400, 900);
  const list = Object.values(pos);
  for (const p of list) {
    assert.ok(p.x > 100 && p.x < 1350);
    assert.ok(p.y > 100 && p.y < 800);
  }
  assert.ok(Math.hypot(pos.astro_obliterator.x - pos.astro_impactor.x, pos.astro_obliterator.y - pos.astro_impactor.y) > 100);
  assert.ok(Math.hypot(pos.astro_destructor.x - pos.astro_impactor.x, pos.astro_destructor.y - pos.astro_impactor.y) > 100);
});

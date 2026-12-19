import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MAGNET_TITAN_CONFIG,
  computeMagnetCoreLaserTickDamage,
  computeMagnetPullPosition,
  computeAstroConvergedRay,
} from './magnetTitanLogic.ts';

test('Magnet Man Titan stats match exact user specification', () => {
  assert.equal(MAGNET_TITAN_CONFIG.name, 'Magnet Man Titan');
  assert.equal(MAGNET_TITAN_CONFIG.coinPrice, 100);
  assert.equal(MAGNET_TITAN_CONFIG.hp, 625);
  assert.equal(MAGNET_TITAN_CONFIG.punchDamage, 42);
  assert.equal(MAGNET_TITAN_CONFIG.punchCooldown, 2.0);
  assert.equal(MAGNET_TITAN_CONFIG.forceStunDuration, 2.0);
  assert.equal(MAGNET_TITAN_CONFIG.laserDuration, 3.0);
  assert.equal(MAGNET_TITAN_CONFIG.laserCooldown, 7.0);
  assert.equal(MAGNET_TITAN_CONFIG.laserPullInterval, 1.0);
  assert.equal(MAGNET_TITAN_CONFIG.coreLaserDps, 60);
  assert.equal(MAGNET_TITAN_CONFIG.coreLaserDuration, 5.0);
  assert.equal(MAGNET_TITAN_CONFIG.coreLaserCooldown, 9.0);
  assert.equal(computeMagnetCoreLaserTickDamage(), 12);
});

test('computeMagnetPullPosition pulls target closer without overlapping player', () => {
  const res = computeMagnetPullPosition({
    playerX: 400,
    playerY: 400,
    targetX: 800,
    targetY: 400,
    pullDistance: 150,
    minDistance: 80,
    arenaW: 1600,
    arenaH: 900,
  });
  assert.equal(Math.round(res.x), 650);
  assert.equal(Math.round(res.y), 400);
  assert.equal(Math.round(res.moved), 150);

  const clamped = computeMagnetPullPosition({
    playerX: 400,
    playerY: 400,
    targetX: 490,
    targetY: 400,
    pullDistance: 200,
    minDistance: 80,
    arenaW: 1600,
    arenaH: 900,
  });
  assert.equal(Math.round(clamped.x), 480);
  assert.equal(Math.round(clamped.moved), 10);
});

test('computeAstroConvergedRay aims elevated giant eye laser straight through small player center', () => {
  // Giant Astro Carrier eyes are 100px above boss center, player is small at (300, 450)
  const midX = 800;
  const midY = 350;
  const targetX = 300;
  const targetY = 450;
  const laserAngle = Math.atan2(targetY - midY, targetX - midX);
  const ray = computeAstroConvergedRay({
    emitterX: 785,
    emitterY: 350,
    midX,
    midY,
    laserAngle,
    targetX,
    targetY,
    length: 1000,
  });
  // Perpendicular distance from target (300, 450) to line segment (785, 350)->(ray.x2, ray.y2) must be near 0
  const dx = ray.x2 - 785;
  const dy = ray.y2 - 350;
  const len = Math.hypot(dx, dy);
  const distToPlayer = Math.abs(dy * targetX - dx * targetY + ray.x2 * 350 - ray.y2 * 785) / len;
  assert.ok(distToPlayer < 6, `Expected laser to hit small player, distance was ${distToPlayer}`);
});

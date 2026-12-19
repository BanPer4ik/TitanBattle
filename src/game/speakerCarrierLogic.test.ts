import test from 'node:test';
import assert from 'node:assert/strict';
import { MASTERY_XP_PER_LEVEL } from '../data/mastery';
import {
  computeFarthestArenaPoint,
  computeJeffreyCloneStats,
  getSpeakerCarrierBlasterCount,
  getSpeakerCarrierHealCooldown,
  getSpeakerCarrierHealDuration,
  isSpeakerCarrierWarpUnlocked,
} from './speakerCarrierLogic';

test('Speaker Carrier mastery scaling (M0, M50, M100, M1000)', () => {
  const xp0 = 0;
  const xp50 = 50 * MASTERY_XP_PER_LEVEL;
  const xp100 = 100 * MASTERY_XP_PER_LEVEL;
  const xp1000 = 1000 * MASTERY_XP_PER_LEVEL;

  assert.equal(getSpeakerCarrierBlasterCount(xp0), 4);
  assert.equal(getSpeakerCarrierBlasterCount(xp50), 6);

  assert.equal(getSpeakerCarrierHealDuration(xp0), 20);
  assert.equal(getSpeakerCarrierHealDuration(xp100), 25);

  assert.equal(getSpeakerCarrierHealCooldown(xp0), 120);
  assert.equal(getSpeakerCarrierHealCooldown(xp1000), 80);

  assert.equal(isSpeakerCarrierWarpUnlocked(xp100), false);
  assert.equal(isSpeakerCarrierWarpUnlocked(xp1000), true);
});

test('computeFarthestArenaPoint picks farthest safe corner from enemy', () => {
  const pt = computeFarthestArenaPoint(100, 120, 1600, 1000, 80);
  assert.deepEqual(pt, { x: 1520, y: 920 });

  const pt2 = computeFarthestArenaPoint(1500, 900, 1600, 1000, 80);
  assert.deepEqual(pt2, { x: 80, y: 80 });
});

test('computeJeffreyCloneStats produces 1/3 HP, 1/2 DMG, 1.5x Speed', () => {
  assert.deepEqual(
    computeJeffreyCloneStats({ maxHp: 3000, damage: 120, speed: 200 }),
    { maxHp: 1000, damage: 60, speed: 300 }
  );
  assert.deepEqual(
    computeJeffreyCloneStats({ maxHp: 1, damage: 1, speed: 10 }),
    { maxHp: 1, damage: 1, speed: 20 }
  );
});

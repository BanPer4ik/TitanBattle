import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BABY_ASTRO_JUGGERNAUT_CONFIG,
  BABY_JUGG_CUTSCENE_TIMINGS,
  BABY_JUGG_SUBTITLE_CUES,
  computeBabyJuggFallProgress,
  computeBabyJuggFireIntensity,
  computeBabyJuggLaserDamagePerTick,
  computeBabyJuggRadius,
  computeParentKnockbackPoint,
  getBabyJuggSubtitleAtTime,
  shouldTriggerWarpCounter,
} from './babyAstroJuggernautLogic';

test('baby astro juggernaut stats match spec', () => {
  assert.equal(BABY_ASTRO_JUGGERNAUT_CONFIG.hp, 625);
  assert.equal(BABY_ASTRO_JUGGERNAUT_CONFIG.scaleMultiplier, 0.6);
  assert.equal(BABY_ASTRO_JUGGERNAUT_CONFIG.slashDamage, 20);
  assert.equal(BABY_ASTRO_JUGGERNAUT_CONFIG.slashCooldown, 2.0);
  assert.equal(BABY_ASTRO_JUGGERNAUT_CONFIG.warpDamage, 45);
  assert.equal(BABY_ASTRO_JUGGERNAUT_CONFIG.warpCooldown, 10.0);
  assert.equal(BABY_ASTRO_JUGGERNAUT_CONFIG.warpWaitSeconds, 3.0);
  assert.equal(BABY_ASTRO_JUGGERNAUT_CONFIG.laserDps, 15);
  assert.equal(BABY_ASTRO_JUGGERNAUT_CONFIG.laserDuration, 4.0);
  assert.equal(BABY_ASTRO_JUGGERNAUT_CONFIG.laserCooldown, 8.0);
  assert.equal(BABY_ASTRO_JUGGERNAUT_CONFIG.rewardCoins, 80);
  assert.equal(BABY_ASTRO_JUGGERNAUT_CONFIG.rewardMastery, 100);
  assert.equal(BABY_ASTRO_JUGGERNAUT_CONFIG.parentPunchDamage, 80);
  assert.equal(computeBabyJuggRadius(76), 46);
  assert.equal(computeBabyJuggLaserDamagePerTick(), 3.0);
});

test('warp counter triggers on hit or timeout only while active', () => {
  assert.equal(shouldTriggerWarpCounter({ warpActive: false, warpTimer: 0, wasHit: true }), false);
  assert.equal(shouldTriggerWarpCounter({ warpActive: true, warpTimer: 2.1, wasHit: false }), false);
  assert.equal(shouldTriggerWarpCounter({ warpActive: true, warpTimer: 2.1, wasHit: true }), true);
  assert.equal(shouldTriggerWarpCounter({ warpActive: true, warpTimer: 0, wasHit: false }), true);
});

test('cutscene subtitles appear in exact requested order and parent arrives on third line end', () => {
  assert.deepEqual(
    BABY_JUGG_SUBTITLE_CUES.map((c) => c.text),
    [
      "WHERE ARE YOU, SON? I DON'T SEE YOU ON MY RADARS!",
      'WHERE ARE YOU?',
      'I CAN SEE YOU THROUGH WALLS!',
      'What?',
      'My baby...',
      'YOU WILL PAY!',
      'AAAAAARRRGGHHH',
    ]
  );
  assert.equal(
    getBabyJuggSubtitleAtTime(6.0)?.text,
    'I CAN SEE YOU THROUGH WALLS!'
  );
  assert.equal(getBabyJuggSubtitleAtTime(8.0)?.text, 'What?');
  assert.equal(getBabyJuggSubtitleAtTime(13.0)?.text, 'AAAAAARRRGGHHH');
  assert.equal(BABY_JUGG_CUTSCENE_TIMINGS.parentArriveStart, 7.4);
  assert.ok(
    BABY_JUGG_CUTSCENE_TIMINGS.parentPunchTime >= 12.75 &&
      BABY_JUGG_CUTSCENE_TIMINGS.parentPunchTime < BABY_JUGG_CUTSCENE_TIMINGS.cutsceneEnd
  );
});

test('smooth fall and fire progression are bounded 0..1', () => {
  assert.equal(computeBabyJuggFallProgress(0), 0);
  const midFall = computeBabyJuggFallProgress(0.5);
  assert.ok(midFall > 0 && midFall < 1);
  assert.equal(computeBabyJuggFallProgress(2.0), 1);

  assert.equal(computeBabyJuggFireIntensity(0.2), 0);
  const midFire = computeBabyJuggFireIntensity(1.2);
  assert.ok(midFire > 0 && midFire < 1);
  assert.equal(computeBabyJuggFireIntensity(4.0), 1);
});

test('parent knockback pushes player toward opposite edge of arena', () => {
  const left = computeParentKnockbackPoint({
    parentX: 1100,
    parentY: 660,
    playerX: 900,
    playerY: 660,
    arenaW: 2100,
    arenaH: 1320,
  });
  assert.equal(left.targetX, 84);

  const right = computeParentKnockbackPoint({
    parentX: 900,
    parentY: 660,
    playerX: 1100,
    playerY: 660,
    arenaW: 2100,
    arenaH: 1320,
  });
  assert.equal(right.targetX, 2100 - 84);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ARMORED_SPEAKERMAN_CONFIG,
  canUseArmoredSlotDuringJetpack,
  computeArmoredChargeDamage,
  computeArmoredSoundTickDamage,
  getArmoredSpeakerDroneSpawnPositions,
  hasArmoredAllAttacksInFlight,
  hasArmoredChargeUncapped,
  hasArmoredInfiniteJetpack,
} from './armoredSpeakermanLogic';
import { getEffectiveHeroMaxHp } from '../data/mastery';

test('Armored Upgrade Titan Speaker Man base stats match spec', () => {
  assert.equal(ARMORED_SPEAKERMAN_CONFIG.coinPrice, 10000);
  assert.equal(ARMORED_SPEAKERMAN_CONFIG.hp, 700);
  assert.equal(ARMORED_SPEAKERMAN_CONFIG.axeDamage, 70);
  assert.equal(ARMORED_SPEAKERMAN_CONFIG.axeCooldown, 2.1);
  assert.equal(ARMORED_SPEAKERMAN_CONFIG.blasterDamage, 75);
  assert.equal(ARMORED_SPEAKERMAN_CONFIG.blasterCooldown, 2.2);
  assert.equal(ARMORED_SPEAKERMAN_CONFIG.soundDps, 300);
  assert.equal(ARMORED_SPEAKERMAN_CONFIG.soundDuration, 2.0);
  assert.equal(ARMORED_SPEAKERMAN_CONFIG.soundCooldown, 10.0);
  assert.equal(ARMORED_SPEAKERMAN_CONFIG.speakerCount, 4);
  assert.equal(ARMORED_SPEAKERMAN_CONFIG.speakerHp, Math.round(100 / 1.5));
  assert.equal(ARMORED_SPEAKERMAN_CONFIG.speakerDps, 40);
  assert.equal(ARMORED_SPEAKERMAN_CONFIG.speakerDuration, 18.0);
  assert.equal(ARMORED_SPEAKERMAN_CONFIG.speakerCooldown, 20.0);
  assert.equal(ARMORED_SPEAKERMAN_CONFIG.spinDuration, 3.0);
  assert.equal(ARMORED_SPEAKERMAN_CONFIG.spinDps, 75);
  assert.equal(ARMORED_SPEAKERMAN_CONFIG.spinSpeedMult, 1.35);
  assert.equal(ARMORED_SPEAKERMAN_CONFIG.spinCooldown, 7.0);
  assert.equal(ARMORED_SPEAKERMAN_CONFIG.jetpackDuration, 15.0);
  assert.equal(ARMORED_SPEAKERMAN_CONFIG.jetpackSpeedMult, 1.4);
  assert.equal(ARMORED_SPEAKERMAN_CONFIG.jetpackCooldown, 5.0);
  assert.equal(ARMORED_SPEAKERMAN_CONFIG.chargeDamagePerSec, 50);
  assert.equal(ARMORED_SPEAKERMAN_CONFIG.chargeMaxDamage, 500);
  assert.equal(ARMORED_SPEAKERMAN_CONFIG.chargeCooldown, 8.0);
});

test('Sound tick damage matches 300 DPS', () => {
  const tickDmg = computeArmoredSoundTickDamage();
  assert.equal(tickDmg / ARMORED_SPEAKERMAN_CONFIG.soundTickInterval, 300);
});

test('Charged shot damage scales +50/s with 500 cap normally and uncapped at M100', () => {
  // 0 mastery
  assert.equal(computeArmoredChargeDamage(0, 0), 0);
  assert.equal(computeArmoredChargeDamage(3, 0), 150);
  assert.equal(computeArmoredChargeDamage(10, 0), 500);
  assert.equal(computeArmoredChargeDamage(15, 0), 500);

  // Mastery 100 (100 * 150 = 15000 XP)
  const xp100 = 100 * 150;
  assert.equal(hasArmoredChargeUncapped(xp100), true);
  assert.equal(hasArmoredInfiniteJetpack(xp100), true);
  assert.equal(computeArmoredChargeDamage(15, xp100), 750);
  assert.equal(computeArmoredChargeDamage(20, xp100), 1000);
});

test('Jetpack restricts attacks to blasters & core laser until M1000', () => {
  assert.equal(canUseArmoredSlotDuringJetpack(0, 0), false); // axe blocked
  assert.equal(canUseArmoredSlotDuringJetpack(1, 0), true); // blasters allowed
  assert.equal(canUseArmoredSlotDuringJetpack(2, 0), false); // sound blocked
  assert.equal(canUseArmoredSlotDuringJetpack(3, 0), true); // core laser allowed
  assert.equal(canUseArmoredSlotDuringJetpack(4, 0), false); // speakers blocked
  assert.equal(canUseArmoredSlotDuringJetpack(5, 0), false); // spin blocked
  assert.equal(canUseArmoredSlotDuringJetpack(6, 0), true); // toggle off allowed
  assert.equal(canUseArmoredSlotDuringJetpack(7, 0), false); // charged shot blocked

  const xp1000 = 1000 * 150;
  assert.equal(hasArmoredAllAttacksInFlight(xp1000), true);
  for (let slot = 0; slot <= 7; slot++) {
    assert.equal(canUseArmoredSlotDuringJetpack(slot, xp1000), true);
  }
});

test('Mastery 25 adds +25 HP', () => {
  assert.equal(getEffectiveHeroMaxHp('armored_speakerman', 700, {}), 700);
  assert.equal(
    getEffectiveHeroMaxHp('armored_speakerman', 700, { armored_speakerman: 25 * 150 }),
    725
  );
});

test('Speaker drone spawn positions return 4 distinct drones', () => {
  const spawns = getArmoredSpeakerDroneSpawnPositions(400, 300, 0);
  assert.equal(spawns.length, 4);
  assert.equal(spawns.filter((s) => s.side === 'left').length, 2);
  assert.equal(spawns.filter((s) => s.side === 'right').length, 2);
});

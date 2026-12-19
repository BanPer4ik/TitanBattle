import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SIREN_TITAN_SCALE,
  SIREN_TITAN_BASE_HP,
  SIREN_TITAN_FRAGMENT_COST,
  SIREN_TITAN_CORE_COST,
  isOverSoundCompleted,
  rollGenesisCoreDrop,
  getSirenGenesisSlotCount,
  getSirenGenesisCopyCooldown,
  resolveGenesisStealAbility,
  writeGenesisSlot,
  writeGenesisSlotExplicit,
  computeSirenEffectivePassives,
} from './sirenTitanConfig.ts';

test('Siren Titan baseline constants & OverSound quest completion', () => {
  assert.equal(SIREN_TITAN_SCALE, 1.4);
  assert.equal(SIREN_TITAN_BASE_HP, 1200);
  assert.equal(SIREN_TITAN_FRAGMENT_COST, 800);
  assert.equal(SIREN_TITAN_CORE_COST, 1);

  assert.equal(
    isOverSoundCompleted({ unlockedChars: { gt_x18: false }, osZombieUtv: 10, osZombieUtsm: 25 }),
    false
  );
  assert.equal(
    isOverSoundCompleted({ unlockedChars: { gt_x18: true }, osZombieUtv: 9, osZombieUtsm: 25 }),
    false
  );
  assert.equal(
    isOverSoundCompleted({ unlockedChars: { gt_x18: true }, osZombieUtv: 10, osZombieUtsm: 24 }),
    false
  );
  assert.equal(
    isOverSoundCompleted({ unlockedChars: { gt_x18: true }, osZombieUtv: 10, osZombieUtsm: 25 }),
    true
  );
});

test('Genesis Core drop rates: 10% Zombie UTVM and 3% Zombie UTSM', () => {
  assert.equal(rollGenesisCoreDrop('zombie_utvman', () => 0.099), true);
  assert.equal(rollGenesisCoreDrop('zombie_utvman', () => 0.10), false);
  assert.equal(rollGenesisCoreDrop('zombie_utsm', () => 0.029), true);
  assert.equal(rollGenesisCoreDrop('zombie_utsm', () => 0.03), false);
  assert.equal(rollGenesisCoreDrop('gman4', () => 0.001), false);
});

test('Mastery unlocks +1 slot at Lv 100 and +2 slots + 2.5s copy CD at Lv 1000', () => {
  assert.equal(getSirenGenesisSlotCount(0), 2);
  assert.equal(getSirenGenesisCopyCooldown(0), 5);
  assert.equal(getSirenGenesisSlotCount(2900), 2);
  // Lv 100 requires 100 * 150 = 15_000 XP
  assert.equal(getSirenGenesisSlotCount(15000), 3);
  assert.equal(getSirenGenesisCopyCooldown(15000), 5);
  // Lv 1000 requires 1000 * 150 = 150_000 XP
  assert.equal(getSirenGenesisSlotCount(150000), 5);
  assert.equal(getSirenGenesisCopyCooldown(150000), 2.5);
});

test('Stealable abilities map every source enemy/hero and Clockman has 50/50 split', () => {
  assert.equal(resolveGenesisStealAbility('gman4'), 'siren_stolen_gt4_laser');
  assert.equal(resolveGenesisStealAbility('scientist'), 'siren_stolen_sci_teleport');
  assert.equal(resolveGenesisStealAbility('upgrade_scientist'), 'siren_stolen_sci_teleport');
  assert.equal(resolveGenesisStealAbility('skull'), 'siren_stolen_skull_acid');
  assert.equal(resolveGenesisStealAbility('mafia'), 'siren_stolen_skull_acid');
  assert.equal(resolveGenesisStealAbility('watchman'), 'siren_stolen_passive');
  assert.equal(resolveGenesisStealAbility('watchman_tvman'), 'siren_stolen_passive');
  assert.equal(resolveGenesisStealAbility('astro_speakerman'), 'siren_stolen_passive');
  assert.equal(resolveGenesisStealAbility('detainer'), 'siren_stolen_tv_absorb');
  assert.equal(resolveGenesisStealAbility('injured_titan'), 'siren_stolen_tv_absorb');
  assert.equal(resolveGenesisStealAbility('tvman'), 'siren_stolen_tv_absorb');
  assert.equal(resolveGenesisStealAbility('injured_tvman'), 'siren_stolen_tv_absorb');
  assert.equal(resolveGenesisStealAbility('zombie_utsm'), 'siren_stolen_zombie_fixation');
  assert.equal(resolveGenesisStealAbility('zombie_utvman'), 'siren_stolen_zombie_fixation');
  assert.equal(resolveGenesisStealAbility('injured_speakerman'), 'siren_stolen_sound_blast');
  assert.equal(resolveGenesisStealAbility('siren_titan'), 'siren_stolen_sound_blast');
  assert.equal(resolveGenesisStealAbility('speakerman'), 'siren_stolen_sound_blast');
  assert.equal(resolveGenesisStealAbility('infected_speakerman'), 'siren_stolen_sound_blast');
  assert.equal(resolveGenesisStealAbility('executioner'), 'siren_stolen_sound_blast');
  assert.equal(resolveGenesisStealAbility('astroduchess'), 'siren_stolen_astro_warp');
  assert.equal(resolveGenesisStealAbility('astroufo'), 'siren_stolen_astro_warp');
  assert.equal(resolveGenesisStealAbility('titan'), 'siren_stolen_titan_fire');
  assert.equal(resolveGenesisStealAbility('drillman'), 'siren_stolen_drill_fissure');
  assert.equal(resolveGenesisStealAbility('gt5'), 'siren_stolen_gt5_arms');
  assert.equal(resolveGenesisStealAbility('jeffrey'), 'siren_stolen_jeffrey_void');
  assert.equal(resolveGenesisStealAbility('clockman', () => 0.1), 'siren_stolen_clock_heal');
  assert.equal(resolveGenesisStealAbility('clockman', () => 0.8), 'siren_stolen_zombie_fixation');
});

test('Genesis slot allocation fills empty slots first then overwrites round-robin and tracks passive bonus', () => {
  let slots: Array<ReturnType<typeof resolveGenesisStealAbility> | null> = [null, null];
  let cursor = 0;

  let res = writeGenesisSlot(slots, 2, cursor, 'siren_stolen_passive');
  slots = res.slots;
  cursor = res.nextCursor;
  assert.deepEqual(slots, ['siren_stolen_passive', null]);
  assert.equal(computeSirenEffectivePassives(slots).blasterMultiplier, 2);
  assert.equal(computeSirenEffectivePassives(slots).bonusMaxHp, 400);

  res = writeGenesisSlot(slots, 2, cursor, 'siren_stolen_gt4_laser');
  slots = res.slots;
  cursor = res.nextCursor;
  assert.deepEqual(slots, ['siren_stolen_passive', 'siren_stolen_gt4_laser']);

  res = writeGenesisSlot(slots, 2, cursor, 'siren_stolen_jeffrey_void');
  slots = res.slots;
  cursor = res.nextCursor;
  assert.deepEqual(slots, ['siren_stolen_jeffrey_void', 'siren_stolen_gt4_laser']);
  assert.equal(res.overwritten, 'siren_stolen_passive');
  assert.equal(computeSirenEffectivePassives(slots).blasterMultiplier, 1);
  assert.equal(computeSirenEffectivePassives(slots).bonusMaxHp, 0);
});

test('Genesis explicit slot selection allows user to pick any slot to write or overwrite', () => {
  let slots: Array<ReturnType<typeof resolveGenesisStealAbility> | null> = [null, null, null];

  // User chooses Slot 2 (index 1) directly
  let res = writeGenesisSlotExplicit(slots, 3, 1, 'siren_stolen_passive');
  slots = res.slots;
  assert.equal(res.writtenIndex, 1);
  assert.equal(res.overwritten, null);
  assert.deepEqual(slots, [null, 'siren_stolen_passive', null]);
  assert.equal(computeSirenEffectivePassives(slots).bonusMaxHp, 400);

  // User chooses Slot 1 (index 0)
  res = writeGenesisSlotExplicit(slots, 3, 0, 'siren_stolen_gt4_laser');
  slots = res.slots;
  assert.equal(res.writtenIndex, 0);
  assert.deepEqual(slots, ['siren_stolen_gt4_laser', 'siren_stolen_passive', null]);

  // User explicitly overwrites Slot 2 (index 1)
  res = writeGenesisSlotExplicit(slots, 3, 1, 'siren_stolen_skull_acid');
  slots = res.slots;
  assert.equal(res.writtenIndex, 1);
  assert.equal(res.overwritten, 'siren_stolen_passive');
  assert.deepEqual(slots, ['siren_stolen_gt4_laser', 'siren_stolen_skull_acid', null]);
  assert.equal(computeSirenEffectivePassives(slots).bonusMaxHp, 0);
});

import { STEALABLE_ABILITIES } from './sirenTitanConfig.ts';

test('Stolen sound blast config reflects 300 DMG and 12s cooldown', () => {
  const sb = STEALABLE_ABILITIES.siren_stolen_sound_blast;
  assert.equal(sb.cooldown, 12);
  assert.match(sb.description, /300/);
});

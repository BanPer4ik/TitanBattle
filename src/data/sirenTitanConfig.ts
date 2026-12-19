import { CharacterId, EnemyId, SkillDef } from '../types/game';
import { getMasteryLevelInfo } from './mastery';

export const SIREN_TITAN_SCALE = 1.4;
export const SIREN_TITAN_BASE_HP = 1200;
export const SIREN_TITAN_FRAGMENT_COST = 800;
export const SIREN_TITAN_CORE_COST = 1;

export const OVERSOUND_UTVM_TARGET = 10;
export const OVERSOUND_UTSM_TARGET = 25;

export const GENESIS_CORE_DROP_UTVM = 0.10;
export const GENESIS_CORE_DROP_UTSM = 0.03;

export const SIREN_GENESIS_BASE_SLOTS = 2;
export const SIREN_GENESIS_LV100_BONUS_SLOTS = 1; // total 3
export const SIREN_GENESIS_LV1000_BONUS_SLOTS = 2; // total 5

export const SIREN_GENESIS_BASE_COPY_CD = 5;
export const SIREN_GENESIS_LV1000_COPY_CD = 2.5;

export type StealableSkillId =
  | 'siren_stolen_gt4_laser'
  | 'siren_stolen_sci_teleport'
  | 'siren_stolen_skull_acid'
  | 'siren_stolen_passive'
  | 'siren_stolen_tv_absorb'
  | 'siren_stolen_zombie_fixation'
  | 'siren_stolen_sound_blast'
  | 'siren_stolen_astro_warp'
  | 'siren_stolen_titan_fire'
  | 'siren_stolen_drill_fissure'
  | 'siren_stolen_gt5_arms'
  | 'siren_stolen_clock_heal'
  | 'siren_stolen_jeffrey_void';

export interface StealableAbilityDef {
  id: StealableSkillId;
  name: string;
  shortLabel: string;
  description: string;
  cooldown: number;
  accentHex: string;
  keyHint: string;
  isPassive?: boolean;
  blasterMultiplier?: number;
  bonusMaxHp?: number;
}

export const STEALABLE_ABILITIES: Record<StealableSkillId, StealableAbilityDef> = {
  siren_stolen_gt4_laser: {
    id: 'siren_stolen_gt4_laser',
    name: 'Лазер (G-T 4.0)',
    shortLabel: 'Лазер 4.0',
    description:
      'Зелёный лазер из ядра: 100 ДПС в течение 5 сек (КД 9 сек, можно выключить, -30% скорости)',
    cooldown: 9,
    accentHex: '#22c55e',
    keyHint: 'ЛАЗЕР',
  },
  siren_stolen_sci_teleport: {
    id: 'siren_stolen_sci_teleport',
    name: 'Телепорт (Scientist)',
    shortLabel: 'Телепорт',
    description: 'Мгновенный телепорт в самую дальнюю точку от врага (КД 7 сек)',
    cooldown: 7,
    accentHex: '#38bdf8',
    keyHint: 'ТП',
  },
  siren_stolen_skull_acid: {
    id: 'siren_stolen_skull_acid',
    name: 'Кислота (Scull / Mafia)',
    shortLabel: 'Кислота',
    description: 'Залп кислоты из ядра на 200 урона (КД 5 сек)',
    cooldown: 5,
    accentHex: '#a3e635',
    keyHint: 'КИСЛОТА',
  },
  siren_stolen_passive: {
    id: 'siren_stolen_passive',
    name: 'Пассив: Мощь Ядра',
    shortLabel: '2x Бластер +400 ХП',
    description:
      'Пассивный эффект пока в слоте: Бластер наносит 2x урон и +400 макс. ХП',
    cooldown: 0,
    accentHex: '#c084fc',
    keyHint: 'ПАССИВ',
    isPassive: true,
    blasterMultiplier: 2,
    bonusMaxHp: 400,
  },
  siren_stolen_tv_absorb: {
    id: 'siren_stolen_tv_absorb',
    name: 'Поглощение (TV Man)',
    shortLabel: 'Поглощение',
    description: 'Поглощение лазеров ядром с лечением, как у Upgrade Titan TV Man',
    cooldown: 11,
    accentHex: '#a855f7',
    keyHint: 'ПОГЛОЩ.',
  },
  siren_stolen_zombie_fixation: {
    id: 'siren_stolen_zombie_fixation',
    name: 'Зомби фиксация',
    shortLabel: 'Фиксация',
    description: 'Зелёный луч фиксации: подчиняет врага на 10 сек (КД 20 сек)',
    cooldown: 20,
    accentHex: '#4ade80',
    keyHint: 'ФИКС.',
  },
  siren_stolen_sound_blast: {
    id: 'siren_stolen_sound_blast',
    name: 'Звуковой взрыв',
    shortLabel: 'Звук 300',
    description:
      'Мощная фронтальная звуковая волна (300 урона) с отталкиванием и замедлением (КД 12 сек)',
    cooldown: 12,
    accentHex: '#f43f5e',
    keyHint: 'ВЗРЫВ',
  },
  siren_stolen_astro_warp: {
    id: 'siren_stolen_astro_warp',
    name: 'Варп (Astro)',
    shortLabel: 'Варп',
    description: 'Сверхбыстрый рывок Astro-технологии (КД 2 сек)',
    cooldown: 2,
    accentHex: '#fb7185',
    keyHint: 'ВАРП',
  },
  siren_stolen_titan_fire: {
    id: 'siren_stolen_titan_fire',
    name: 'Огонь ядра (UTCM)',
    shortLabel: 'Огонь ядра',
    description: 'Огненная струя из ядра, как у Upgrade Titan Camera Man',
    cooldown: 10,
    accentHex: '#f97316',
    keyHint: 'ОГОНЬ',
  },
  siren_stolen_drill_fissure: {
    id: 'siren_stolen_drill_fissure',
    name: 'Подкоп (Titan Drill)',
    shortLabel: 'Подкоп',
    description: 'Разлом земли по всей карте с уроном от шипов (КД 18 сек)',
    cooldown: 18,
    accentHex: '#fb923c',
    keyHint: 'РАЗЛОМ',
  },
  siren_stolen_gt5_arms: {
    id: 'siren_stolen_gt5_arms',
    name: 'Отсоединение рук (G-T 5.0)',
    shortLabel: 'Отсоед. рук',
    description:
      'Руки летают и бьют по 75/2с (блокирует Удар, Поглощение мощи и Бластер)',
    cooldown: 22,
    accentHex: '#eab308',
    keyHint: 'РУКИ',
  },
  siren_stolen_clock_heal: {
    id: 'siren_stolen_clock_heal',
    name: 'Хилл (Clock Man)',
    shortLabel: 'Хилл +200',
    description: 'Восстанавливает 200 ХП (КД 10 сек)',
    cooldown: 10,
    accentHex: '#34d399',
    keyHint: 'ХИЛЛ',
  },
  siren_stolen_jeffrey_void: {
    id: 'siren_stolen_jeffrey_void',
    name: 'IM GOD HERE (Jeffrey)',
    shortLabel: 'IM GOD HERE',
    description: 'Тёмное измерение на 10 сек с полным бессмертием (КД 25 сек)',
    cooldown: 25,
    accentHex: '#a855f7',
    keyHint: 'VOID',
  },
};

export function rollGenesisCoreDrop(
  enemyId: EnemyId,
  rng: () => number = Math.random
): boolean {
  if (enemyId === 'zombie_utvman') {
    return rng() < GENESIS_CORE_DROP_UTVM;
  }
  if (enemyId === 'zombie_utsm') {
    return rng() < GENESIS_CORE_DROP_UTSM;
  }
  return false;
}

export function isOverSoundCompleted(params: {
  unlockedChars: Partial<Record<CharacterId, boolean>>;
  osZombieUtv: number;
  osZombieUtsm: number;
}): boolean {
  return Boolean(
    params.unlockedChars.gt_x18 &&
      params.osZombieUtv >= OVERSOUND_UTVM_TARGET &&
      params.osZombieUtsm >= OVERSOUND_UTSM_TARGET
  );
}

export function getSirenGenesisSlotCount(masteryXp: number): number {
  const level = getMasteryLevelInfo(masteryXp).level;
  let slots = SIREN_GENESIS_BASE_SLOTS;
  if (level >= 100) slots += SIREN_GENESIS_LV100_BONUS_SLOTS;
  if (level >= 1000) slots += SIREN_GENESIS_LV1000_BONUS_SLOTS;
  return slots;
}

export function getSirenGenesisCopyCooldown(masteryXp: number): number {
  const level = getMasteryLevelInfo(masteryXp).level;
  return level >= 1000 ? SIREN_GENESIS_LV1000_COPY_CD : SIREN_GENESIS_BASE_COPY_CD;
}

export function resolveGenesisStealAbility(
  sourceId: EnemyId | CharacterId | string,
  rng: () => number = Math.random
): StealableSkillId {
  switch (sourceId) {
    case 'gman4':
    case 'g_t_1':
    case 'g_t_3':
      return 'siren_stolen_gt4_laser';
    case 'scientist':
    case 'upgrade_scientist':
      return 'siren_stolen_sci_teleport';
    case 'skull':
    case 'mafia':
      return 'siren_stolen_skull_acid';
    case 'watchman':
    case 'watchman_tvman':
    case 'astro_speakerman':
      return 'siren_stolen_passive';
    case 'detainer':
    case 'injured_titan':
    case 'tvman':
    case 'injured_tvman':
      return 'siren_stolen_tv_absorb';
    case 'zombie_utsm':
    case 'zombie_utvman':
      return 'siren_stolen_zombie_fixation';
    case 'clockman':
      return rng() < 0.5 ? 'siren_stolen_clock_heal' : 'siren_stolen_zombie_fixation';
    case 'injured_speakerman':
    case 'siren_titan':
    case 'speakerman':
    case 'infected_speakerman':
    case 'executioner':
      return 'siren_stolen_sound_blast';
    case 'astroduchess':
    case 'astroufo':
    case 'astrojuggernaut':
    case 'astro_carrier':
    case 'astro_trio':
      return 'siren_stolen_astro_warp';
    case 'titan':
      return 'siren_stolen_titan_fire';
    case 'drillman':
      return 'siren_stolen_drill_fissure';
    case 'gt5':
      return 'siren_stolen_gt5_arms';
    case 'jeffrey':
      return 'siren_stolen_jeffrey_void';
    default:
      return 'siren_stolen_skull_acid';
  }
}

export function writeGenesisSlot(
  slots: Array<StealableSkillId | null>,
  maxSlots: number,
  overwriteCursor: number,
  ability: StealableSkillId
): {
  slots: Array<StealableSkillId | null>;
  nextCursor: number;
  writtenIndex: number;
  overwritten: StealableSkillId | null;
} {
  const safeMax = Math.max(1, maxSlots);
  const next = slots.slice(0, safeMax);
  while (next.length < safeMax) next.push(null);

  const emptyIdx = next.findIndex((s) => s === null);
  let targetIdx: number;
  let nextCursor = overwriteCursor;
  if (emptyIdx !== -1) {
    targetIdx = emptyIdx;
  } else {
    targetIdx = ((overwriteCursor % safeMax) + safeMax) % safeMax;
    nextCursor = (targetIdx + 1) % safeMax;
  }

  const overwritten = next[targetIdx];
  next[targetIdx] = ability;
  return { slots: next, nextCursor, writtenIndex: targetIdx, overwritten };
}

export function writeGenesisSlotExplicit(
  slots: Array<StealableSkillId | null>,
  maxSlots: number,
  targetSlotIndex: number,
  ability: StealableSkillId
): {
  slots: Array<StealableSkillId | null>;
  writtenIndex: number;
  overwritten: StealableSkillId | null;
} {
  const safeMax = Math.max(1, maxSlots);
  const next = slots.slice(0, safeMax);
  while (next.length < safeMax) next.push(null);
  const safeTarget = Math.max(0, Math.min(safeMax - 1, targetSlotIndex));
  const overwritten = next[safeTarget];
  next[safeTarget] = ability;
  return { slots: next, writtenIndex: safeTarget, overwritten };
}

export function computeSirenEffectivePassives(
  slots: Array<StealableSkillId | null>
): {
  hasBlasterBoostAndHp: boolean;
  blasterMultiplier: number;
  bonusMaxHp: number;
} {
  const hasPassive = slots.includes('siren_stolen_passive');
  return {
    hasBlasterBoostAndHp: hasPassive,
    blasterMultiplier: hasPassive ? 2 : 1,
    bonusMaxHp: hasPassive ? 400 : 0,
  };
}

export function buildSirenDynamicSlotSkill(
  slotNumber: number,
  slotIdx: number,
  stolenId: StealableSkillId | null
): SkillDef {
  if (!stolenId) {
    return {
      id: 'siren_genesis_slot',
      slot: slotNumber,
      name: `Генезиз слот ${slotIdx + 1}`,
      shortLabel: `Слот ${slotIdx + 1}`,
      keyHint: `[${slotNumber === 10 ? 0 : slotNumber}]`,
      icon: '🧬',
      cooldown: 0,
      color: '#10b981',
      englishName: `Genesis Slot ${slotIdx + 1}`,
      damage: 'Empty Slot',
    };
  }
  const def = STEALABLE_ABILITIES[stolenId];
  return {
    id: stolenId,
    slot: slotNumber,
    name: def.name,
    shortLabel: def.shortLabel,
    keyHint: `[${slotNumber === 10 ? 0 : slotNumber}] ${def.keyHint}`,
    icon: '🧬',
    cooldown: def.cooldown,
    color: def.accentHex,
    englishName: def.name,
    damage: def.isPassive ? 'PASSIVE' : def.shortLabel,
  };
}

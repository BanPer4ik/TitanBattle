import { CharacterId, EnemyId } from '../types/game';

export const ALL_CHARACTER_IDS: readonly CharacterId[] = [
  'videotaper',
  'brute',
  'titan',
  'pcman',
  'executioner',
  'tvman',
  'speakerman',
  'injured_tvman',
  'clockman',
  'injured_titan',
  'injured_speakerman',
  'mafia',
  'upgrade_scientist',
  'gt5',
  'drillman',
  'watchman_tvman',
  'jeffrey',
  'astro_speakerman',
  'gt_x18',
  'siren_titan',
  'diego',
  'speaker_carrier',
  'magnet_titan',
  'armored_speakerman',
] as const;

export const MASTERY_XP_PER_LEVEL = 150;
export const MASTERY_MILESTONES = [25, 50, 100, 200, 500, 1000] as const;
export type MasteryMilestone = (typeof MASTERY_MILESTONES)[number];

export type CharMasteryMap = Partial<Record<CharacterId, number>>;

export interface MasteryRewardEntry {
  threshold: MasteryMilestone;
  label: string;
  description?: string;
  isEmpty?: boolean;
}

export const HERO_MASTERY_REWARDS: Partial<Record<CharacterId, readonly MasteryRewardEntry[]>> = {
  brute: [
    {
      threshold: 25,
      label: '+25 ХП',
      description: 'Базовое здоровье титана увеличено на +25 ХП (станет 275 ХП).',
    },
    {
      threshold: 50,
      label: '+15% скорости',
      description: 'Постоянное увеличение скорости передвижения титана на 15%.',
    },
    {
      threshold: 100,
      label: '×2 урон',
      description: 'Удвоенный урон всеми атаками: удары, залпы синими шарами и синее пламя ядра.',
    },
  ],
  videotaper: [
    {
      threshold: 25,
      label: '+20% скорости',
      description: 'Постоянное ускорение передвижения титана на 20%.',
    },
    {
      threshold: 50,
      label: 'Лазеры атакуют в 1.5× дольше',
      description: 'Длительность лазерного залпа из обеих рук увеличена в 1.5 раза (до 1.2 секунды).',
    },
    {
      threshold: 100,
      label: '+120% скорости во время атаки лазерами',
      description: 'При стрельбе лазерами скорость увеличивается на 120%, превращая вас в сверхмобильного стрелка.',
    },
  ],
  titan: [
    {
      threshold: 25,
      label: 'У щита 175 ХП',
      description: 'Энергетический щит получает 175 единиц прочности вместо стандартных 125.',
    },
    {
      threshold: 50,
      label: '+10% скорости',
      description: 'Постоянная прибавка к базовой скорости передвижения на 10%.',
    },
    {
      threshold: 100,
      label: '+200 ХП',
      description: 'Максимальный запас здоровья увеличен на +200 ХП (станет 470 ХП).',
    },
  ],
  drillman: [
    {
      threshold: 25,
      label: 'Разлом наносит ×2 урон',
      description: 'Линия подземного разлома наносит удвоенный урон по врагам (20 урона/сек вместо 10).',
    },
    {
      threshold: 50,
      label: 'Обычный удар наносит урон 5 раз',
      description: 'Быстрая серия бурения наносит урон 5 тиков подряд за атаку вместо 3.',
    },
    {
      threshold: 100,
      label: 'Ядро атакует 2с, разлом на карте 30с',
      description: 'Красный луч ядра активен 2 секунды (вместо 1с), а разлом пола остаётся на арене 30 секунд (вместо 15с).',
    },
  ],
  clockman: [
    {
      threshold: 25,
      label: 'Жёлтый бластер стопит на 50% дольше',
      description: 'Длительность паралича времени от попадания жёлтого луча увеличена на 50%.',
    },
    {
      threshold: 50,
      label: 'Тайм стоп на 50% дольше',
      description: 'Ультимативная остановка времени для всей арены длится на 50% дольше (6 секунд вместо 4).',
    },
    {
      threshold: 100,
      label: 'Размер 1.2× и +100 ХП',
      description: 'Титан вырастает на 20% в размерах и получает +100 максимального здоровья (станет 450 ХП).',
    },
  ],
  tvman: [
    {
      threshold: 25,
      label: 'Ничего',
      description: 'Награда на этом уровне отсутствует.',
      isEmpty: true,
    },
    {
      threshold: 50,
      label: '+50% длительности лазера ядра',
      description: 'Огненный луч из экрана ядра действует в 1.5 раза дольше.',
    },
    {
      threshold: 100,
      label: 'Ядро: «Фиолетовый огонь» (15/с × 5с)',
      description: 'Луч ядра накладывает эффект «Фиолетовый огонь»: враг горит 5 секунд и получает 15 урона в секунду.',
    },
  ],
  speakerman: [
    {
      threshold: 25,
      label: 'Ядро наносит ×1.5 урона',
      description: 'Огненный залп ядра наносит в 1.5 раза больше урона по целям.',
    },
    {
      threshold: 50,
      label: 'Бесконечный джетпак (вкл/выкл)',
      description: 'Джетпак больше не тратит время: его можно свободно включать и выключать в любое время в бою.',
    },
    {
      threshold: 100,
      label: '+25% урона от колонок, +2 орба от пушек',
      description: 'Звуковые волны мощнее на 25%, а ручные пушки выпускают 4 плазменных шара вместо 2.',
    },
  ],
  gt5: [
    {
      threshold: 25,
      label: 'Ничего',
      description: 'Награда на этом уровне отсутствует.',
      isEmpty: true,
    },
    {
      threshold: 50,
      label: 'Ничего',
      description: 'Награда на этом уровне отсутствует.',
      isEmpty: true,
    },
    {
      threshold: 100,
      label: 'Руки на карте в 1.5× дольше',
      description: 'Отделённые дроны-руки парят и атакуют врагов на 50% дольше.',
    },
  ],
  watchman_tvman: [
    {
      threshold: 25,
      label: '+25 хп к щиту',
      description: 'Энергетический щит получает 275 единиц прочности вместо 250.',
    },
    {
      threshold: 50,
      label: '+15% к скорости',
      description: 'Постоянное увеличение скорости передвижения на 15%.',
    },
    {
      threshold: 100,
      label: 'КД на пушку 5 секунд',
      description: 'Перезарядка мощного бластера правой руки сокращена до 5 секунд.',
    },
  ],
  astro_speakerman: [
    {
      threshold: 25,
      label: 'Ничего',
      description: 'Награда на этом уровне отсутствует.',
      isEmpty: true,
    },
    {
      threshold: 50,
      label: 'Ничего',
      description: 'Награда на этом уровне отсутствует.',
      isEmpty: true,
    },
    {
      threshold: 100,
      label: 'Катушка крутится всегда и +15% скорости',
      description: 'Астро-катушка за спиной постоянно вращается, а скорость передвижения увеличена на 15%.',
    },
    {
      threshold: 200,
      label: '+50 ХП',
      description: 'Максимальный запас здоровья увеличен на +50 ХП (станет 750 ХП).',
    },
    {
      threshold: 500,
      label: 'Бластер наносит 950 урона',
      description: 'Красный орб бластера и выстрела в воздухе наносит 950 урона вместо 750.',
    },
    {
      threshold: 1000,
      label: 'Палач призывает 2 Палачей по 350 ХП',
      description: 'Способность «Палач» призывает сразу 2 Палачей, каждый из которых имеет 350 ХП.',
    },
  ],
  gt_x18: [
    {
      threshold: 25,
      label: 'Ничего',
      description: 'Награда на этом уровне отсутствует.',
      isEmpty: true,
    },
    {
      threshold: 50,
      label: 'Можно бежать 7 секунд',
      description: 'Максимальная длительность способности «Бег» в меха-режиме увеличена с 4 до 7 секунд.',
    },
    {
      threshold: 100,
      label: 'В 1 форме +100 ХП',
      description: 'Максимальное здоровье в 1 форме увеличено на +100 ХП (станет 600 ХП).',
    },
    {
      threshold: 1000,
      label: 'Во 2 форме +200 ХП / без КД превращения',
      description: 'Меха-форма получает +200 ХП (1125 ХП) и доступна для превращения сразу без ожидания 12 секунд.',
    },
  ],
  siren_titan: [
    {
      threshold: 25,
      label: 'Ничего',
      description: 'Награда на этом уровне отсутствует.',
      isEmpty: true,
    },
    {
      threshold: 50,
      label: 'Ничего',
      description: 'Награда на этом уровне отсутствует.',
      isEmpty: true,
    },
    {
      threshold: 100,
      label: '+1 слот',
      description: 'Открывает дополнительный 3-й Генезиз слот для украденных атак.',
    },
    {
      threshold: 1000,
      label: '+2 слота, кд на копирование атак в 2 раза меньше',
      description: 'Открывает ещё +2 Генезиз слота (всего 5 слотов) и сокращает КД «Генезис ядро» с 5с до 2.5с.',
    },
  ],
  diego: [
    {
      threshold: 25,
      label: 'Ничего',
      description: 'Награда на этом уровне отсутствует.',
      isEmpty: true,
    },
    {
      threshold: 50,
      label: 'Ничего',
      description: 'Награда на этом уровне отсутствует.',
      isEmpty: true,
    },
    {
      threshold: 100,
      label: 'Ничего',
      description: 'Награда на этом уровне отсутствует.',
      isEmpty: true,
    },
    {
      threshold: 1000,
      label: 'Ничего',
      description: 'Награда на этом уровне отсутствует.',
      isEmpty: true,
    },
  ],
  speaker_carrier: [
    {
      threshold: 25,
      label: 'Ничего',
      description: 'Награда на этом уровне отсутствует.',
      isEmpty: true,
    },
    {
      threshold: 50,
      label: '6 красных орбов с бластера',
      description: 'Атака Бластер выпускает 6 красных орбов вместо 4.',
    },
    {
      threshold: 100,
      label: 'Палач идёт 25 секунд',
      description: 'Длительность способности Хилл увеличена с 20 до 25 секунд.',
    },
    {
      threshold: 1000,
      label: '+250 ХП, КД Хилла 80с, новая атака «Варп»',
      description: 'Максимальное здоровье увеличено на +250 ХП (2750 ХП), перезарядка Хилла сокращена до 80 секунд, открывается новая атака «Варп».',
    },
  ],
  armored_speakerman: [
    {
      threshold: 25,
      label: '+25 ХП',
      description: 'Максимальное здоровье увеличено на +25 ХП (станет 725 ХП).',
    },
    {
      threshold: 50,
      label: 'Ничего',
      description: 'Награда на этом уровне отсутствует.',
      isEmpty: true,
    },
    {
      threshold: 100,
      label: 'Без лимита заряда, бесконечный полёт',
      description: 'Лимит урона заряженного выстрела снят (500+ урона), а джетпак работает бесконечно (вкл/выкл).',
    },
    {
      threshold: 1000,
      label: 'Все атаки во время полёта',
      description: 'Во время полёта на джетпаке можно использовать абсолютно все атаки.',
    },
  ],
};

export interface MasteryKillSource {
  id: string;
  name: string;
  xp: number;
  category: 'boss' | 'infinite';
  description?: string;
}

export const MASTERY_KILL_SOURCES: readonly MasteryKillSource[] = [
  { id: 'astro_carrier', name: 'Astro Carrier', xp: 8000, category: 'boss', description: 'Колоссальный астро-титан с оранжевыми лазерами' },
  { id: 'astro_trio', name: 'Astro Trio (за каждого)', xp: 300, category: 'boss', description: 'Obliterator, Impactor и Destructor — по 300 XP за каждого' },
  { id: 'watchman', name: 'Watch Man Of Doom', xp: 1300, category: 'boss', description: 'Финальный босс арены' },
  { id: 'zombie_utvman', name: 'Zombie Upgrade Titan TV Man', xp: 1050, category: 'boss', description: 'Двухфазный зомби-титан ТВ с телепортом и подкопами' },
  { id: 'astrojuggernaut', name: 'Astro Juggernaut', xp: 750, category: 'boss', description: 'Тяжелый бронированный астро-титан' },
  { id: 'astroduchess', name: 'Astro Duchess', xp: 600, category: 'boss', description: 'Двухфазный астро-босс с вращающимся кольцом' },
  { id: 'detainer', name: 'Astro Detainer', xp: 350, category: 'boss', description: 'Быстрый астро-титан с когтями' },
  { id: 'infected_speakerman', name: 'Infected Upgrade Titan Speaker Man', xp: 325, category: 'boss', description: 'Заражённый титан спикермен' },
  { id: 'scientist', name: 'Skibidi Scientist', xp: 315, category: 'boss', description: 'Учёный скибиди с телепортами' },
  { id: 'gman4', name: 'G-T 4.0', xp: 300, category: 'boss', description: 'Легендарный G-Man версий 4.0' },
  { id: 'g_t_3', name: 'G-T 3.0', xp: 235, category: 'boss', description: '6-лазерный летающий G-Toilet' },
  { id: 'astroufo', name: 'Astro UFO', xp: 220, category: 'boss', description: 'Астро-НЛО с энергетическими сферами' },
  { id: 'triple_skibidi', name: 'Triple Skibidi Human', xp: 105, category: 'infinite', description: 'Трёхголовый скибиди в бесконечном режиме' },
  { id: 'g_t_1', name: 'G-T 1.0', xp: 100, category: 'infinite', description: 'Классический G-Toilet с двумя лазерами' },
  { id: 'skull', name: 'Skibidi Skull', xp: 25, category: 'boss', description: 'Скибиди-череп с огненным дыханием' },
  { id: 'large_rocket', name: 'Large Rocket Skibidi Human', xp: 13, category: 'infinite', description: 'Ракетный скибиди' },
  { id: 'giant_skibidi', name: 'Giant Skibidi Human', xp: 12, category: 'infinite', description: 'Огромный скибиди-мутант' },
  { id: 'skibidi_human', name: 'Skibidi Human', xp: 5, category: 'infinite', description: 'Базовый скибиди-туалет' },
];

// Boss victory mastery XP (note: infected_speakerman Phase 1 transition awards INFECTED_UTSM_KILL_MASTERY_XP = 325, Phase 2 G-T 3.0 awards 235)
export const BOSS_KILL_MASTERY_XP: Record<EnemyId, number> = {
  gman4: 300,
  scientist: 315,
  skull: 25,
  detainer: 350,
  astroufo: 220,
  infected_speakerman: 235,
  astrojuggernaut: 750,
  astroduchess: 600,
  watchman: 1300,
  zombie_utsm: 850,
  zombie_utvman: 1050,
  astro_carrier: 8000,
  astro_trio: 0,
};

export const INFECTED_UTSM_KILL_MASTERY_XP = 325;

export const INFINITE_KILL_MASTERY_XP: Record<string, number> = {
  skibidi_human: 5,
  giant_skibidi: 12,
  large_rocket: 13,
  triple_skibidi: 105,
  skull: 25,
  scientist: 315,
  g_t_1: 100,
  g_t_3: 235,
  gman4: 300,
  infected_speakerman: 325,
  astrojuggernaut: 750,
  astroduchess: 600,
  detainer: 350,
  astroufo: 220,
  watchman: 1300,
};

const VALID_CHAR_ID_SET = new Set<string>(ALL_CHARACTER_IDS);

export function sanitizeCharMastery(raw: unknown): CharMasteryMap {
  const clean: CharMasteryMap = {};
  if (!raw || typeof raw !== 'object') return clean;
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    if (!VALID_CHAR_ID_SET.has(k)) continue;
    const n = Number(v);
    if (Number.isFinite(n) && n > 0) {
      clean[k as CharacterId] = Math.min(100_000_000, Math.floor(n));
    }
  }
  return clean;
}

export function buildCompactCharMastery(raw: CharMasteryMap | undefined): CharMasteryMap {
  return sanitizeCharMastery(raw ?? {});
}

export function getCharacterMasteryXp(
  charId: CharacterId,
  masteryMap: CharMasteryMap | undefined
): number {
  if (!masteryMap) return 0;
  const val = Number(masteryMap[charId] ?? 0);
  return Number.isFinite(val) && val > 0 ? Math.floor(val) : 0;
}

export function getMasteryLevelInfo(xp: number): {
  xp: number;
  level: number;
  xpInLevel: number;
  xpPerLevel: number;
  progress: number;
} {
  const safeXp = Number.isFinite(xp) && xp > 0 ? Math.floor(xp) : 0;
  // Level 0: 0-149 XP (rewards at 25, 50, 100 XP)
  // Level 1: 150-299 XP
  // Level 2: 300-449 XP
  // Each 150 XP transitions to the next mastery level
  const level = Math.floor(safeXp / MASTERY_XP_PER_LEVEL);
  const xpInLevel = safeXp % MASTERY_XP_PER_LEVEL;
  return {
    xp: safeXp,
    level,
    xpInLevel,
    xpPerLevel: MASTERY_XP_PER_LEVEL,
    progress: xpInLevel / MASTERY_XP_PER_LEVEL,
  };
}

export function hasMasteryPerk(
  charId: CharacterId,
  masteryXp: number,
  milestone: MasteryMilestone
): boolean {
  if (!HERO_MASTERY_REWARDS[charId]) return false;
  const info = getMasteryLevelInfo(masteryXp);
  return info.level >= milestone;
}

export function getEffectiveHeroMaxHp(
  charId: CharacterId,
  baseMaxHp: number,
  masteryMap?: CharMasteryMap
): number {
  const xp = getCharacterMasteryXp(charId, masteryMap);
  let bonus = 0;
  if (charId === 'brute' && hasMasteryPerk('brute', xp, 25)) bonus += 25;
  if (charId === 'titan' && hasMasteryPerk('titan', xp, 100)) bonus += 200;
  if (charId === 'clockman' && hasMasteryPerk('clockman', xp, 100)) bonus += 100;
  if (charId === 'astro_speakerman' && hasMasteryPerk('astro_speakerman', xp, 200)) bonus += 50;
  if (charId === 'gt_x18' && hasMasteryPerk('gt_x18', xp, 100)) bonus += 100;
  if (charId === 'speaker_carrier' && hasMasteryPerk('speaker_carrier', xp, 1000)) bonus += 250;
  if (charId === 'armored_speakerman' && hasMasteryPerk('armored_speakerman', xp, 25)) bonus += 25;
  return baseMaxHp + bonus;
}

export function getEffectiveHeroMaxShield(
  charId: CharacterId,
  baseMaxShield: number,
  masteryMap?: CharMasteryMap
): number {
  const xp = getCharacterMasteryXp(charId, masteryMap);
  if (charId === 'titan' && hasMasteryPerk('titan', xp, 25)) {
    return 175;
  }
  if (charId === 'watchman_tvman' && baseMaxShield > 0 && hasMasteryPerk('watchman_tvman', xp, 25)) {
    return baseMaxShield + 25;
  }
  return baseMaxShield;
}

export function getEffectiveHeroBaseSpeed(
  charId: CharacterId,
  baseSpeed: number,
  masteryMap?: CharMasteryMap
): number {
  const xp = getCharacterMasteryXp(charId, masteryMap);
  let mult = 1;
  if (charId === 'brute' && hasMasteryPerk('brute', xp, 50)) mult *= 1.15;
  if (charId === 'videotaper' && hasMasteryPerk('videotaper', xp, 25)) mult *= 1.2;
  if (charId === 'titan' && hasMasteryPerk('titan', xp, 50)) mult *= 1.1;
  if (charId === 'watchman_tvman' && hasMasteryPerk('watchman_tvman', xp, 50)) mult *= 1.15;
  if (charId === 'astro_speakerman' && hasMasteryPerk('astro_speakerman', xp, 100)) mult *= 1.15;
  return Math.round(baseSpeed * mult);
}

export function getEffectiveHeroScale(
  charId: CharacterId,
  masteryMap?: CharMasteryMap
): number {
  if (charId === 'executioner') return 0.8;
  if (charId === 'mafia') return 0.9;
  if (charId === 'speakerman') return 0.9;
  if (charId === 'titan') return 1.0;
  if (charId === 'tvman') return 1.1;
  if (charId === 'gt5') return 1.4;
  if (charId === 'jeffrey') return 2.7;
  if (charId === 'upgrade_scientist') return 1.3;
  if (charId === 'watchman_tvman') return 1.4;
  if (charId === 'gt_x18') return 1.1;
  if (charId === 'siren_titan') return 1.4;
  if (charId === 'diego') return 0.8;
  if (charId === 'speaker_carrier') return 1.8;
  if (charId === 'clockman') {
    const xp = getCharacterMasteryXp('clockman', masteryMap);
    if (hasMasteryPerk('clockman', xp, 100)) return 1.2;
  }
  return 1;
}

export function getHeroDamageMultiplier(charId: CharacterId, masteryMap?: CharMasteryMap): number {
  const xp = getCharacterMasteryXp(charId, masteryMap);
  let mult = 1.0;
  if (charId === 'brute' && hasMasteryPerk('brute', xp, 100)) mult *= 2.0;
  if (charId === 'speakerman' && hasMasteryPerk('speakerman', xp, 25)) mult *= 1.5;
  if (charId === 'speakerman' && hasMasteryPerk('speakerman', xp, 100)) mult *= 1.25;
  return mult;
}


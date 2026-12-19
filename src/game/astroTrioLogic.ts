export type AstroSubUnitKind =
  | 'baby_jugg'
  | 'astro_obliterator'
  | 'astro_impactor'
  | 'astro_destructor';

export type AstroTrioMemberKind =
  | 'astro_obliterator'
  | 'astro_impactor'
  | 'astro_destructor';

export const ASTRO_TRIO_BASE_RADIUS = 52;

export const ASTRO_OBLITERATOR_CONFIG = {
  id: 'astro_obliterator' as const,
  name: 'Astro Obliterator',
  hp: 1500,
  scaleMultiplier: 1.1,
  speed: 148,
  levitates: false,
  blasterOrbCount: 4,
  blasterOrbDamage: 25,
  blasterOrbSpeed: 490,
  blasterCooldown: 2.0,
  rushWindupDuration: 0.85,
  rushDuration: 1.75,
  rushSpeed: 245,
  rushDamage: 100,
  rushCooldown: 8.0,
  rushExplosionInterval: 0.16,
  rushKnockback: 540,
  rewardCoins: 300,
  rewardMastery: 300,
  accentHex: '#f97316',
} as const;

export const ASTRO_IMPACTOR_CONFIG = {
  id: 'astro_impactor' as const,
  name: 'Astro Impactor',
  hp: 1200,
  scaleMultiplier: 0.9,
  speed: 176,
  levitates: false,
  laserDps: 20,
  laserDuration: 3.0,
  laserCooldown: 6.0,
  laserTickInterval: 0.2,
  bigShotDamage: 200,
  bigShotSpeed: 215,
  bigShotRadius: 24,
  bigShotCooldown: 9.0,
  leapCooldown: 10.0,
  leapTravelDuration: 0.48,
  leapMountDuration: 1.45,
  leapShotInterval: 0.45,
  leapShotDamage: 16,
  leapWallThrowDuration: 0.52,
  leapWallSelfDamage: 50,
  rewardCoins: 300,
  rewardMastery: 300,
  accentHex: '#fb923c',
} as const;

export const ASTRO_DESTRUCTOR_CONFIG = {
  id: 'astro_destructor' as const,
  name: 'Astro Destructor',
  hp: 1725,
  scaleMultiplier: 1.0,
  speed: 196,
  levitates: true,
  ramDamage: 40,
  ramCooldown: 2.0,
  ramDuration: 0.42,
  ramSpeed: 470,
  ramKnockback: 380,
  laserDps: 20,
  laserDuration: 3.0,
  laserCooldown: 6.0,
  laserTickInterval: 0.2,
  blasterOrbCount: 4,
  blasterOrbDamage: 15,
  blasterOrbSpeed: 520,
  blasterCooldown: 3.0,
  rewardCoins: 300,
  rewardMastery: 300,
  accentHex: '#ea580c',
} as const;

export const ASTRO_TRIO_MEMBERS: readonly AstroTrioMemberKind[] = [
  'astro_obliterator',
  'astro_impactor',
  'astro_destructor',
] as const;

export const ASTRO_TRIO_TOTAL_HP =
  ASTRO_OBLITERATOR_CONFIG.hp +
  ASTRO_IMPACTOR_CONFIG.hp +
  ASTRO_DESTRUCTOR_CONFIG.hp;

export const ASTRO_TRIO_TOTAL_REWARD_COINS =
  ASTRO_OBLITERATOR_CONFIG.rewardCoins +
  ASTRO_IMPACTOR_CONFIG.rewardCoins +
  ASTRO_DESTRUCTOR_CONFIG.rewardCoins;

export const ASTRO_TRIO_TOTAL_REWARD_MASTERY =
  ASTRO_OBLITERATOR_CONFIG.rewardMastery +
  ASTRO_IMPACTOR_CONFIG.rewardMastery +
  ASTRO_DESTRUCTOR_CONFIG.rewardMastery;

export const ASTRO_CARRIER_SUMMON_WEIGHTS: ReadonlyArray<{
  kind: AstroSubUnitKind;
  chance: number;
}> = [
  { kind: 'baby_jugg', chance: 0.25 },
  { kind: 'astro_destructor', chance: 0.25 },
  { kind: 'astro_obliterator', chance: 0.25 },
  { kind: 'astro_impactor', chance: 0.25 },
] as const;

/** Normalized weapon muzzle coordinates measured directly from trimmed sprite PNGs. */
export const ASTRO_OBLITERATOR_BLASTERS = [
  { nx: 0.089, ny: 0.632 },
  { nx: 0.165, ny: 0.706 },
  { nx: 0.823, ny: 0.706 },
  { nx: 0.899, ny: 0.632 },
] as const;

export const ASTRO_IMPACTOR_EMITTERS = {
  shoulderLeft: { nx: 0.04, ny: 0.33 },
  shoulderRight: { nx: 0.951, ny: 0.33 },
  handBlaster: { nx: 0.738, ny: 0.681 },
} as const;

export const ASTRO_DESTRUCTOR_EMITTERS = {
  wristLeft: { nx: 0.066, ny: 0.628 },
  wristRight: { nx: 0.923, ny: 0.628 },
  blasters: [
    { nx: 0.066, ny: 0.628 },
    { nx: 0.209, ny: 0.706 },
    { nx: 0.78, ny: 0.706 },
    { nx: 0.923, ny: 0.628 },
  ],
} as const;

export function computeAstroSubUnitRadius(kind: AstroTrioMemberKind): number {
  const mult =
    kind === 'astro_obliterator'
      ? ASTRO_OBLITERATOR_CONFIG.scaleMultiplier
      : kind === 'astro_impactor'
        ? ASTRO_IMPACTOR_CONFIG.scaleMultiplier
        : ASTRO_DESTRUCTOR_CONFIG.scaleMultiplier;
  return Math.round(ASTRO_TRIO_BASE_RADIUS * mult);
}

export function getAstroSubUnitMaxHp(kind: AstroTrioMemberKind): number {
  if (kind === 'astro_obliterator') return ASTRO_OBLITERATOR_CONFIG.hp;
  if (kind === 'astro_impactor') return ASTRO_IMPACTOR_CONFIG.hp;
  return ASTRO_DESTRUCTOR_CONFIG.hp;
}

export function getAstroSubUnitName(kind: AstroSubUnitKind): string {
  if (kind === 'baby_jugg') return 'Baby Astro Juggernaut';
  if (kind === 'astro_obliterator') return ASTRO_OBLITERATOR_CONFIG.name;
  if (kind === 'astro_impactor') return ASTRO_IMPACTOR_CONFIG.name;
  return ASTRO_DESTRUCTOR_CONFIG.name;
}

export function computeAstroImpactorLaserTickDamage(): number {
  return ASTRO_IMPACTOR_CONFIG.laserDps * ASTRO_IMPACTOR_CONFIG.laserTickInterval;
}

export function computeAstroDestructorLaserTickDamage(): number {
  return ASTRO_DESTRUCTOR_CONFIG.laserDps * ASTRO_DESTRUCTOR_CONFIG.laserTickInterval;
}

/**
 * Picks which reinforcement Astro Carrier summons:
 * 25% Baby Astro Juggernaut, 25% Astro Destructor,
 * 25% Astro Obliterator, 25% Astro Impactor.
 */
export function pickAstroCarrierSummonKind(roll: number): AstroSubUnitKind {
  const clamped = Math.max(0, Math.min(0.999999, Number.isFinite(roll) ? roll : 0));
  let acc = 0;
  for (const entry of ASTRO_CARRIER_SUMMON_WEIGHTS) {
    acc += entry.chance;
    if (clamped < acc) return entry.kind;
  }
  return 'astro_impactor';
}

/** Returns the nearest wall impact coordinates for Astro Impactor's throw-into-wall finisher. */
export function pickNearestWallPoint(
  x: number,
  y: number,
  arenaW: number,
  arenaH: number,
  pad: number
): { x: number; y: number } {
  const dLeft = x - pad;
  const dRight = arenaW - pad - x;
  const dTop = y - pad;
  const dBottom = arenaH - pad - y;
  const m = Math.min(dLeft, dRight, dTop, dBottom);
  if (m === dLeft) return { x: pad, y: Math.max(pad, Math.min(arenaH - pad, y)) };
  if (m === dRight) return { x: arenaW - pad, y: Math.max(pad, Math.min(arenaH - pad, y)) };
  if (m === dTop) return { x: Math.max(pad, Math.min(arenaW - pad, x)), y: pad };
  return { x: Math.max(pad, Math.min(arenaW - pad, x)), y: arenaH - pad };
}

/** Computes initial formation spawn points for the 3 Astro Trio bosses on the right side of the arena. */
export function computeAstroTrioSpawnPositions(arenaW: number, arenaH: number): Record<
  AstroTrioMemberKind,
  { x: number; y: number }
> {
  const cx = arenaW / 2 + 250;
  const cy = arenaH / 2;
  return {
    astro_obliterator: { x: Math.min(arenaW - 110, cx + 60), y: Math.max(120, cy - 175) },
    astro_impactor: { x: Math.min(arenaW - 110, cx - 25), y: cy },
    astro_destructor: { x: Math.min(arenaW - 110, cx + 60), y: Math.min(arenaH - 120, cy + 175) },
  };
}

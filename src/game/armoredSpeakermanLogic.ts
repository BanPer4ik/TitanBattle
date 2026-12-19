import { hasMasteryPerk } from '../data/mastery';

export const ARMORED_SPEAKERMAN_ID = 'armored_speakerman' as const;

export const ARMORED_SPEAKERMAN_CONFIG = {
  id: ARMORED_SPEAKERMAN_ID,
  name: 'Armored Upgrade Titan Speaker Man',
  coinPrice: 10000,
  hp: 700,
  speed: 315,
  radius: 48,

  // Slot 0: Axe melee
  axeDamage: 70,
  axeCooldown: 2.1,
  axeRange: 168,
  axeKnockback: 340,

  // Slot 1: Dual wrist blasters (2 red orbs, 1 per blaster)
  blasterDamage: 75,
  blasterCooldown: 2.2,
  blasterSpeed: 820,
  blasterRadius: 16,
  blasterSplashRadius: 58,
  blasterKnockback: 210,

  // Slot 2: Sound scream (300 DPS for 2s)
  soundDps: 300,
  soundDuration: 2.0,
  soundTickInterval: 0.2,
  soundCooldown: 10.0,
  soundRange: 460,

  // Slot 3: Core laser (same as Upgrade Titan Speaker Man: 40 DPS infinite toggle)
  coreLaserDps: 40,
  coreLaserTickInterval: 0.2,
  coreLaserDamagePerTick: 8,
  coreLaserCooldown: 5.0,
  coreLaserSpeedMult: 0.5,

  // Slot 4: 4 mini Astro Speaker drones (1.5x less HP, 2x less DMG, 1.5x smaller, 18s duration)
  speakerCount: 4,
  speakerHp: Math.round(100 / 1.5), // 67 HP (exact 1.5x less than Astro's 100)
  speakerDps: 40, // 80 / 2 = 40 DPS
  speakerTickInterval: 0.125,
  speakerDamagePerTick: 5, // 5 / 0.125 = exact 40 DPS
  speakerRadius: Math.round(28 / 1.5), // 19 (1.5x smaller than Astro's 28)
  speakerScaleDivisor: 1.5,
  speakerDuration: 18.0,
  speakerCooldown: 20.0,
  speakerRange: 680,

  // Slot 5: Axe spin (3s, 75 DPS, +35% speed, CD 7s)
  spinDuration: 3.0,
  spinDps: 75,
  spinTickInterval: 0.2,
  spinDamagePerTick: 15, // 15 / 0.2 = exact 75 DPS
  spinSpeedMult: 1.35,
  spinCooldown: 7.0,
  spinRange: 178,

  // Slot 6: Jetpack (+40% speed, max 15s, CD 5s, toggle off anytime)
  jetpackDuration: 15.0,
  jetpackSpeedMult: 1.4,
  jetpackCooldown: 5.0,

  // Slot 7: Charged shot (+50 DMG/s, max 500 DMG unless M100, immobile while charging, 1 orb, CD 8s)
  chargeDamagePerSec: 50,
  chargeMaxDamage: 500,
  chargeCooldown: 8.0,
  chargeOrbSpeed: 980,
} as const;

/** Normalized emitter positions relative to trimmed Armored Upgrade Titan Speaker Man PNG (119x120). */
export const ARMORED_SPEAKERMAN_EMITTERS = {
  core: { nx: 0.5, ny: 0.4 },
  leftBlaster: { nx: 0.18, ny: 0.76 },
  rightBlaster: { nx: 0.82, ny: 0.76 },
  leftSpeaker: { nx: 0.22, ny: 0.24 },
  rightSpeaker: { nx: 0.78, ny: 0.24 },
} as const;

/** Normalized grip pivot measured from trimmed axe PNG (98x100, handle is at top-right). */
export const ARMORED_AXE_GRIP = {
  nx: 0.88,
  ny: 0.12,
  bladeNx: 0.26,
  bladeNy: 0.58,
} as const;

export function hasArmoredChargeUncapped(masteryXp: number): boolean {
  return hasMasteryPerk(ARMORED_SPEAKERMAN_ID, masteryXp, 100);
}

export function hasArmoredInfiniteJetpack(masteryXp: number): boolean {
  return hasMasteryPerk(ARMORED_SPEAKERMAN_ID, masteryXp, 100);
}

export function hasArmoredAllAttacksInFlight(masteryXp: number): boolean {
  return hasMasteryPerk(ARMORED_SPEAKERMAN_ID, masteryXp, 1000);
}

export function computeArmoredChargeDamage(chargeSeconds: number, masteryXp: number): number {
  const safeSec = Number.isFinite(chargeSeconds) && chargeSeconds > 0 ? chargeSeconds : 0;
  const raw = safeSec * ARMORED_SPEAKERMAN_CONFIG.chargeDamagePerSec;
  if (hasArmoredChargeUncapped(masteryXp)) {
    return Math.round(raw);
  }
  return Math.round(Math.min(ARMORED_SPEAKERMAN_CONFIG.chargeMaxDamage, raw));
}

export function canUseArmoredSlotDuringJetpack(slot: number, masteryXp: number): boolean {
  if (slot === 6) return true; // Toggle jetpack off anytime
  if (hasArmoredAllAttacksInFlight(masteryXp)) return true; // M1000: all attacks allowed
  return slot === 1 || slot === 3; // Blasters (1) and Core laser (3) only
}

export function computeArmoredSoundTickDamage(): number {
  return Math.round(
    ARMORED_SPEAKERMAN_CONFIG.soundDps * ARMORED_SPEAKERMAN_CONFIG.soundTickInterval
  );
}

export function getArmoredSpeakerDroneSpawnPositions(
  px: number,
  py: number,
  aimAngle: number,
  count: number = ARMORED_SPEAKERMAN_CONFIG.speakerCount
): Array<{ x: number; y: number; side: 'left' | 'right'; orbitOffset: number }> {
  const result: Array<{ x: number; y: number; side: 'left' | 'right'; orbitOffset: number }> = [];
  const baseRadius = 56;
  for (let i = 0; i < count; i++) {
    const spread = ((i - (count - 1) / 2) / Math.max(1, count - 1)) * Math.PI * 1.15;
    const ang = aimAngle + Math.PI * 0.5 + spread;
    result.push({
      x: px + Math.cos(ang) * baseRadius,
      y: py + Math.sin(ang) * baseRadius,
      side: i < count / 2 ? 'left' : 'right',
      orbitOffset: (i / Math.max(1, count)) * Math.PI * 2,
    });
  }
  return result;
}

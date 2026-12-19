import { hasMasteryPerk } from '../data/mastery';

export function getSpeakerCarrierBlasterCount(masteryXp: number): number {
  return hasMasteryPerk('speaker_carrier', masteryXp, 50) ? 6 : 4;
}

export function getSpeakerCarrierHealDuration(masteryXp: number): number {
  return hasMasteryPerk('speaker_carrier', masteryXp, 100) ? 25 : 20;
}

export function getSpeakerCarrierHealCooldown(masteryXp: number): number {
  return hasMasteryPerk('speaker_carrier', masteryXp, 1000) ? 80 : 120;
}

export function isSpeakerCarrierWarpUnlocked(masteryXp: number): boolean {
  return hasMasteryPerk('speaker_carrier', masteryXp, 1000);
}

export function computeFarthestArenaPoint(
  enemyX: number,
  enemyY: number,
  arenaW: number,
  arenaH: number,
  margin: number
): { x: number; y: number } {
  const safeMarginX = Math.min(Math.max(16, margin), Math.max(16, arenaW / 2 - 4));
  const safeMarginY = Math.min(Math.max(16, margin), Math.max(16, arenaH / 2 - 4));
  const candidates = [
    { x: safeMarginX, y: safeMarginY },
    { x: arenaW - safeMarginX, y: safeMarginY },
    { x: safeMarginX, y: arenaH - safeMarginY },
    { x: arenaW - safeMarginX, y: arenaH - safeMarginY },
    { x: safeMarginX, y: arenaH / 2 },
    { x: arenaW - safeMarginX, y: arenaH / 2 },
    { x: arenaW / 2, y: safeMarginY },
    { x: arenaW / 2, y: arenaH - safeMarginY },
  ];
  let best = candidates[0];
  let bestDistSq = -1;
  for (const pt of candidates) {
    const dx = pt.x - enemyX;
    const dy = pt.y - enemyY;
    const distSq = dx * dx + dy * dy;
    if (distSq > bestDistSq) {
      bestDistSq = distSq;
      best = pt;
    }
  }
  return best;
}

export function computeJeffreyCloneStats(source: {
  maxHp: number;
  damage: number;
  speed: number;
}): { maxHp: number; damage: number; speed: number } {
  return {
    maxHp: Math.max(1, Math.round(source.maxHp / 3)),
    damage: Math.max(1, Math.round(source.damage * 0.5)),
    speed: Math.max(20, Math.round(source.speed * 1.5)),
  };
}

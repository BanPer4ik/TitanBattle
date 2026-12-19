export const ZOMBIE_UTVMAN_CONFIG = {
  id: 'zombie_utvman' as const,
  name: 'Zombie Upgrade Titan TV Man',
  accentHex: '#ec4899',
  coinReward: 4000,
  x18FragmentsMin: 30,
  x18FragmentsMax: 50,
  masteryXp: 1050,
  radius: 66,
  speed: 148,
  phase1: {
    maxHp: 3500,
    punchDamage: 30,
    punchCooldown: 3.0,
    coreLaserDps: 30,
    coreLaserDuration: 3.0,
    coreLaserTickInterval: 0.2,
    coreLaserTickDamage: 6,
    coreLaserCooldown: 10.0,
    screamDps: 15,
    screamDuration: 7.0,
    screamTickInterval: 0.2,
    screamTickDamage: 3,
    screamCooldown: 13.0,
    teleportCircles: 10,
    teleportDuration: 1.15,
    teleportCooldown: 6.0,
  },
  phase2: {
    maxHp: 10000,
    slamDamage: 75,
    slamRadius: 185,
    slamCooldown: 6.0,
    screamDps: 25,
    screamDuration: 7.0,
    screamTickInterval: 0.2,
    screamTickDamage: 5,
    screamCooldown: 15.0,
    jumpDamage: 95,
    jumpRadius: 175,
    jumpDuration: 0.95,
    jumpCooldown: 17.0,
    podkopDamage: 30,
    podkopRadius: 92,
    podkopWindup: 0.48,
    podkopCooldown: 3.0,
    shakhtaDuration: 6.0,
    shakhtaDps: 25,
    shakhtaTickInterval: 0.25,
    shakhtaTickDamage: 6.25,
    shakhtaRadius: 118,
    shakhtaCooldown: 18.0,
  },
} as const;

export function rollZombieUtvmanFragments(rng: () => number = Math.random): number {
  const { x18FragmentsMin, x18FragmentsMax } = ZOMBIE_UTVMAN_CONFIG;
  const span = x18FragmentsMax - x18FragmentsMin + 1;
  return x18FragmentsMin + Math.min(span - 1, Math.max(0, Math.floor(rng() * span)));
}

export function scaleZombieUtvmanHp(baseHp: number, coopBossMult: number): number {
  return Math.round(baseHp * Math.max(1, coopBossMult));
}

export function canZombieUtvmanUsePodkop(params: {
  phase: 'phase1' | 'cutscene' | 'phase2';
  podkopCd: number;
  podkopWindup: number;
  jumpTimer: number;
  slamAnim: number;
}): boolean {
  // Phase 2 Podkop is explicitly allowed even while Шахта (burrow) is active.
  return (
    params.phase === 'phase2' &&
    params.podkopCd <= 0 &&
    params.podkopWindup <= 0 &&
    params.jumpTimer <= 0 &&
    params.slamAnim <= 0.1
  );
}

export interface TeleportCircleNode {
  startX: number;
  startY: number;
  scatterX: number;
  scatterY: number;
  endX: number;
  endY: number;
  radius: number;
}

export function buildTeleportCirclePositions(
  fromX: number,
  fromY: number,
  toX: number,
  toY: number,
  count = ZOMBIE_UTVMAN_CONFIG.phase1.teleportCircles
): TeleportCircleNode[] {
  const nodes: TeleportCircleNode[] = [];
  for (let i = 0; i < count; i++) {
    const ang = (i / count) * Math.PI * 2;
    const dist = 62 + (i % 2) * 26;
    nodes.push({
      startX: fromX + Math.cos(ang) * 16,
      startY: fromY + Math.sin(ang) * 16,
      scatterX: fromX + Math.cos(ang) * dist,
      scatterY: fromY + Math.sin(ang) * dist,
      endX: toX + Math.cos(ang + Math.PI * 0.5) * 18,
      endY: toY + Math.sin(ang + Math.PI * 0.5) * 18,
      radius: 13 + (i % 3) * 3,
    });
  }
  return nodes;
}

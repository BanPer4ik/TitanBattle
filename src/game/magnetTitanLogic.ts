export const MAGNET_TITAN_CONFIG = {
  id: 'magnet_titan' as const,
  name: 'Magnet Man Titan',
  coinPrice: 100,
  hp: 625,
  speed: 222,
  radius: 44,
  punchDamage: 42,
  punchCooldown: 2.0,
  punchRange: 118,
  punchPullDistance: 54,
  forceCooldown: 11.0,
  forceStunDuration: 2.0,
  forcePullFraction: 0.72,
  forcePullMaxDistance: 460,
  laserCooldown: 7.0,
  laserDuration: 3.0,
  laserPullInterval: 1.0,
  laserPullDistance: 195,
  laserRange: 900,
  laserHalfWidth: 32,
  coreLaserCooldown: 9.0,
  coreLaserDuration: 5.0,
  coreLaserDps: 60,
  coreLaserTickInterval: 0.2,
  coreLaserPullSpeed: 310,
  coreLaserStunPerTick: 0.26,
  coreLaserRange: 920,
  coreLaserHalfWidth: 44,
} as const;

/** Normalized emitter coordinates measured from trimmed Magnet Man Titan PNG (86x113). */
export const MAGNET_TITAN_EMITTERS = {
  core: { nx: 0.535, ny: 0.354 },
  blaster: { nx: 0.07, ny: 0.637 },
} as const;

export function computeMagnetCoreLaserTickDamage(): number {
  return MAGNET_TITAN_CONFIG.coreLaserDps * MAGNET_TITAN_CONFIG.coreLaserTickInterval;
}

/**
 * Computes a pulled target position moved closer to (px, py) by up to `pullDist`,
 * stopping no closer than `minDist` so entities do not collapse into the same pixel.
 */
export function computeMagnetPullPosition(params: {
  playerX: number;
  playerY: number;
  targetX: number;
  targetY: number;
  pullDistance: number;
  minDistance: number;
  arenaW: number;
  arenaH: number;
  pad?: number;
}): { x: number; y: number; dx: number; dy: number; moved: number } {
  const pad = params.pad ?? 30;
  const vx = params.playerX - params.targetX;
  const vy = params.playerY - params.targetY;
  const dist = Math.hypot(vx, vy);
  if (dist <= params.minDistance || dist < 0.001 || params.pullDistance <= 0) {
    return { x: params.targetX, y: params.targetY, dx: 0, dy: 0, moved: 0 };
  }
  const maxAllowed = Math.max(0, dist - params.minDistance);
  const move = Math.min(params.pullDistance, maxAllowed);
  const nx = (vx / dist) * move;
  const ny = (vy / dist) * move;
  const x = Math.max(pad, Math.min(params.arenaW - pad, params.targetX + nx));
  const y = Math.max(pad, Math.min(params.arenaH - pad, params.targetY + ny));
  return { x, y, dx: x - params.targetX, dy: y - params.targetY, moved: Math.hypot(x - params.targetX, y - params.targetY) };
}

/**
 * Computes the converged laser ray endpoint from an elevated/offset emitter (e.g. giant eyes,
 * shoulder cannons, or wrist blasters) along a laser angle tracked from the emitter midpoint.
 * This ensures beams accurately hit small characters instead of flying parallel above them.
 */
export function computeAstroConvergedRay(params: {
  emitterX: number;
  emitterY: number;
  midX: number;
  midY: number;
  laserAngle: number;
  targetX: number;
  targetY: number;
  length: number;
}): { x2: number; y2: number; rayAngle: number } {
  const aimDist = Math.max(
    110,
    Math.hypot(params.targetX - params.midX, params.targetY - params.midY)
  );
  const convergeX = params.midX + Math.cos(params.laserAngle) * aimDist;
  const convergeY = params.midY + Math.sin(params.laserAngle) * aimDist;
  const rayAngle = Math.atan2(convergeY - params.emitterY, convergeX - params.emitterX);
  return {
    x2: params.emitterX + Math.cos(rayAngle) * params.length,
    y2: params.emitterY + Math.sin(rayAngle) * params.length,
    rayAngle,
  };
}

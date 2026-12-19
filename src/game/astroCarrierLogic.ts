export const ASTRO_CARRIER_CONFIG = {
  id: 'astro_carrier' as const,
  name: 'Astro Carrier',
  hp: 30000,
  speed: 88,
  baseRadius: 52,
  scaleMultiplier: 2.2,
  requiredCharId: 'gt5' as const,
  punchDamage: 150,
  punchCooldown: 5.0,
  eyeLaserDps: 20,
  eyeLaserDuration: 4.0,
  eyeLaserCooldown: 7.0,
  eyeLaserTickInterval: 0.2,
  sweepLaserDps: 200,
  sweepLaserDuration: 10.0,
  sweepLaserCooldown: 14.0,
  sweepLaserTickInterval: 0.2,
  sweepLaserSpeed: 275,
  sweepLaserHitRadius: 58,
  summonCooldown: 20.0,
  maxActiveHelpers: 2,
  rewardCoins: 7000,
  rewardMastery: 8000,
} as const;

export const ASTRO_CARRIER_INTRO_TIMINGS = {
  spinDuration: 1.9,
  flashPeak: 2.42,
  bossAppearTime: 2.38,
  flashEnd: 3.1,
} as const;

/** Normalized emitter coordinates measured directly from trimmed Astro Carrier sprite (83x123). */
export const ASTRO_CARRIER_EMITTERS = {
  leftEye: { nx: 0.454, ny: 0.178 },
  rightEye: { nx: 0.551, ny: 0.190 },
  core: { nx: 0.5, ny: 0.427 },
  leftHand: { nx: 0.166, ny: 0.648 },
  rightHand: { nx: 0.811, ny: 0.675 },
} as const;

export function computeAstroCarrierRadius(): number {
  return Math.round(ASTRO_CARRIER_CONFIG.baseRadius * ASTRO_CARRIER_CONFIG.scaleMultiplier);
}

export function computeEyeLaserDamagePerTick(): number {
  return ASTRO_CARRIER_CONFIG.eyeLaserDps * ASTRO_CARRIER_CONFIG.eyeLaserTickInterval;
}

export function computeSweepLaserDamagePerTick(): number {
  return ASTRO_CARRIER_CONFIG.sweepLaserDps * ASTRO_CARRIER_CONFIG.sweepLaserTickInterval;
}

export function canStartAstroCarrierFight(unlockedChars: Record<string, boolean>): boolean {
  return Boolean(unlockedChars[ASTRO_CARRIER_CONFIG.requiredCharId]);
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function easeOutCubic(u: number): number {
  const c = clamp01(u);
  return 1 - Math.pow(1 - c, 3);
}

function easeInOutCubic(u: number): number {
  const c = clamp01(u);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

export interface AstroCarrierIntroState {
  phase: 'spinning' | 'flash_in' | 'flash_out' | 'done';
  spinAngle: number;
  pointScale: number;
  pointAlpha: number;
  orangeFlashAlpha: number;
  bossVisible: boolean;
  bossScale: number;
  triggerExplosion: boolean;
}

export function computeAstroCarrierIntroState(t: number): AstroCarrierIntroState {
  const { spinDuration, flashPeak, bossAppearTime, flashEnd } = ASTRO_CARRIER_INTRO_TIMINGS;
  if (t >= flashEnd) {
    return {
      phase: 'done',
      spinAngle: t * 14,
      pointScale: 0,
      pointAlpha: 0,
      orangeFlashAlpha: 0,
      bossVisible: true,
      bossScale: 1,
      triggerExplosion: false,
    };
  }
  if (t < spinDuration) {
    const u = clamp01(t / spinDuration);
    return {
      phase: 'spinning',
      spinAngle: t * (3.2 + u * 16),
      pointScale: 0.35 + easeOutCubic(u) * 1.45,
      pointAlpha: Math.min(1, 0.25 + u * 0.9),
      orangeFlashAlpha: 0,
      bossVisible: false,
      bossScale: 0,
      triggerExplosion: false,
    };
  }
  if (t < flashPeak) {
    const u = clamp01((t - spinDuration) / (flashPeak - spinDuration));
    return {
      phase: 'flash_in',
      spinAngle: spinDuration * 19.2 + (t - spinDuration) * 24,
      pointScale: 1.8 + u * 3.8,
      pointAlpha: 1,
      orangeFlashAlpha: easeInOutCubic(u),
      bossVisible: t >= bossAppearTime,
      bossScale: t >= bossAppearTime ? 0.85 + 0.15 * easeOutCubic((t - bossAppearTime) / 0.25) : 0,
      triggerExplosion: t >= bossAppearTime,
    };
  }
  const u = clamp01((t - flashPeak) / (flashEnd - flashPeak));
  return {
    phase: 'flash_out',
    spinAngle: spinDuration * 19.2 + (t - spinDuration) * 10,
    pointScale: 0,
    pointAlpha: 0,
    orangeFlashAlpha: 1 - easeInOutCubic(u),
    bossVisible: true,
    bossScale: 0.92 + 0.08 * easeOutCubic(u),
    triggerExplosion: true,
  };
}

export function stepGroundLaserTarget(params: {
  currentX: number;
  currentY: number;
  targetX: number;
  targetY: number;
  dt: number;
  speed?: number;
  arenaW: number;
  arenaH: number;
  margin?: number;
}): { x: number; y: number; distanceRemaining: number } {
  const speed = params.speed ?? ASTRO_CARRIER_CONFIG.sweepLaserSpeed;
  const margin = params.margin ?? 28;
  const dx = params.targetX - params.currentX;
  const dy = params.targetY - params.currentY;
  const dist = Math.hypot(dx, dy);
  const step = Math.max(0, speed * params.dt);
  let nx = params.currentX;
  let ny = params.currentY;
  if (dist > 0.001) {
    const move = Math.min(dist, step);
    nx += (dx / dist) * move;
    ny += (dy / dist) * move;
  }
  nx = Math.max(margin, Math.min(params.arenaW - margin, nx));
  ny = Math.max(margin, Math.min(params.arenaH - margin, ny));
  return {
    x: nx,
    y: ny,
    distanceRemaining: Math.hypot(params.targetX - nx, params.targetY - ny),
  };
}

export function pickSweepLaserStartPoint(params: {
  bossX: number;
  bossY: number;
  playerX: number;
  playerY: number;
  arenaW: number;
  arenaH: number;
}): { x: number; y: number } {
  // Start the molten ground laser point in front of the boss (away from player) so it visibly sweeps toward the player
  const ang = Math.atan2(params.playerY - params.bossY, params.playerX - params.bossX);
  const dist = Math.hypot(params.playerX - params.bossX, params.playerY - params.bossY);
  const startDist = Math.min(Math.max(120, dist * 0.28), 220);
  const sideOffset = (Math.random() > 0.5 ? 1 : -1) * 140;
  const perp = ang + Math.PI * 0.5;
  const sx = params.bossX + Math.cos(ang) * startDist + Math.cos(perp) * sideOffset;
  const sy = params.bossY + Math.sin(ang) * startDist + Math.sin(perp) * sideOffset;
  return {
    x: Math.max(60, Math.min(params.arenaW - 60, sx)),
    y: Math.max(60, Math.min(params.arenaH - 60, sy)),
  };
}

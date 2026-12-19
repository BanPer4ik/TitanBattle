export const BABY_ASTRO_JUGGERNAUT_CONFIG = {
  name: 'Baby Astro Juggernaut',
  hp: 625,
  speed: 225,
  scaleMultiplier: 0.6,
  slashDamage: 20,
  slashCooldown: 2.0,
  warpDamage: 45,
  warpCooldown: 10.0,
  warpWaitSeconds: 3.0,
  warpKnockback: 340,
  laserDps: 15,
  laserDuration: 4.0,
  laserCooldown: 8.0,
  laserTickInterval: 0.2,
  rewardCoins: 80,
  rewardMastery: 100,
  parentPunchDamage: 80,
  parentPunchKnockback: 1450,
} as const;

export const BABY_JUGG_CUTSCENE_TIMINGS = {
  fallStart: 0.0,
  fallDuration: 1.15,
  burnStart: 0.55,
  parentArriveStart: 7.4,
  parentArriveEnd: 9.0,
  parentLungeStart: 12.6,
  parentPunchTime: 13.35,
  cutsceneEnd: 14.5,
} as const;

export interface BabyJuggSubtitleCue {
  start: number;
  end: number;
  text: string;
  speaker: 'parent_offscreen' | 'parent';
}

export const BABY_JUGG_SUBTITLE_CUES: readonly BabyJuggSubtitleCue[] = [
  {
    start: 0.3,
    end: 3.3,
    text: "WHERE ARE YOU, SON? I DON'T SEE YOU ON MY RADARS!",
    speaker: 'parent_offscreen',
  },
  {
    start: 3.3,
    end: 5.1,
    text: 'WHERE ARE YOU?',
    speaker: 'parent_offscreen',
  },
  {
    start: 5.1,
    end: 7.4,
    text: 'I CAN SEE YOU THROUGH WALLS!',
    speaker: 'parent_offscreen',
  },
  {
    start: 7.8,
    end: 9.3,
    text: 'What?',
    speaker: 'parent',
  },
  {
    start: 9.3,
    end: 11.2,
    text: 'My baby...',
    speaker: 'parent',
  },
  {
    start: 11.2,
    end: 12.75,
    text: 'YOU WILL PAY!',
    speaker: 'parent',
  },
  {
    start: 12.75,
    end: 14.3,
    text: 'AAAAAARRRGGHHH',
    speaker: 'parent',
  },
] as const;

export function getBabyJuggSubtitleAtTime(t: number): BabyJuggSubtitleCue | null {
  for (const cue of BABY_JUGG_SUBTITLE_CUES) {
    if (t >= cue.start && t < cue.end) return cue;
  }
  return null;
}

export function easeOutCubic(u: number): number {
  const clamped = Math.max(0, Math.min(1, u));
  return 1 - Math.pow(1 - clamped, 3);
}

export function easeInOutCubic(u: number): number {
  const clamped = Math.max(0, Math.min(1, u));
  return clamped < 0.5
    ? 4 * clamped * clamped * clamped
    : 1 - Math.pow(-2 * clamped + 2, 3) / 2;
}

export function computeBabyJuggFallProgress(cutsceneTime: number): number {
  const { fallStart, fallDuration } = BABY_JUGG_CUTSCENE_TIMINGS;
  if (cutsceneTime <= fallStart) return 0;
  const u = Math.min(1, (cutsceneTime - fallStart) / fallDuration);
  // Smooth fall with subtle ground settle bounce at the very end
  if (u < 0.82) {
    return easeOutCubic(u / 0.82);
  }
  const b = (u - 0.82) / 0.18;
  return 1 - Math.sin(b * Math.PI) * 0.05;
}

export function computeBabyJuggFireIntensity(cutsceneTime: number): number {
  const { burnStart } = BABY_JUGG_CUTSCENE_TIMINGS;
  if (cutsceneTime <= burnStart) return 0;
  return easeInOutCubic((cutsceneTime - burnStart) / 1.4);
}

export function computeBabyJuggLaserDamagePerTick(): number {
  return BABY_ASTRO_JUGGERNAUT_CONFIG.laserDps * BABY_ASTRO_JUGGERNAUT_CONFIG.laserTickInterval;
}

export function computeBabyJuggRadius(baseJuggRadius: number): number {
  return Math.max(24, Math.round(baseJuggRadius * BABY_ASTRO_JUGGERNAUT_CONFIG.scaleMultiplier));
}

export function shouldTriggerWarpCounter(params: {
  warpActive: boolean;
  warpTimer: number;
  wasHit: boolean;
}): boolean {
  if (!params.warpActive) return false;
  return params.wasHit || params.warpTimer <= 0;
}

export function computeParentKnockbackPoint(params: {
  parentX: number;
  parentY: number;
  playerX: number;
  playerY: number;
  arenaW: number;
  arenaH: number;
  margin?: number;
}): { angle: number; targetX: number; targetY: number } {
  const margin = params.margin ?? 84;
  const dx = params.playerX - params.parentX;
  const dy = params.playerY - params.parentY;
  const angle = Math.hypot(dx, dy) > 8 ? Math.atan2(dy, dx) : Math.PI;
  const targetX = Math.cos(angle) >= 0 ? params.arenaW - margin : margin;
  const targetY = Math.max(
    margin,
    Math.min(params.arenaH - margin, params.playerY + Math.sin(angle) * 260)
  );
  return { angle, targetX, targetY };
}

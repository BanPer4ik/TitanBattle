import { CharacterId } from '../types/game';

/**
 * G-T X18 is completely immortal while his Form 2 "IM G MAN" ultimate is active
 * (and during the immediate post-ultimate collapse cutscene before Titan Clock Man swaps in).
 */
export function isGtX18ImGManImmortal(
  charId: CharacterId,
  imGManTimer: number,
  collapseCutsceneTimer = 0
): boolean {
  if (charId !== 'gt_x18') return false;
  return imGManTimer > 0 || collapseCutsceneTimer > 0;
}

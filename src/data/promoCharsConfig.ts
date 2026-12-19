import { CharacterDef, CharacterId } from '../types/game';

export const DIEGO_PROMO_CODE = '877962';
export const DIEGO_BASE_HP = 725;
export const DIEGO_SCALE = 0.8;
export const DIEGO_FINISHER_INITIAL_CD = 10;
export const DIEGO_FINISHER_CD = 35;
export const DIEGO_FINISHER_THROW_DMG = 250;
export const DIEGO_FINISHER_HEAD_DMG = 2000;

export const PROMO_CHARACTER_CODES: Readonly<Record<string, CharacterId>> = {
  [DIEGO_PROMO_CODE]: 'diego',
};

export function resolvePromoCharacterCode(rawCode: string): CharacterId | null {
  const normalized = rawCode.trim();
  if (!normalized) return null;
  return PROMO_CHARACTER_CODES[normalized] ?? null;
}

export function isHeroVisibleInRoster(
  hero: Pick<CharacterDef, 'id' | 'promoOnly'>,
  unlockedChars: Record<string, boolean> | undefined | null
): boolean {
  if (!hero.promoOnly) return true;
  return Boolean(unlockedChars?.[hero.id]);
}

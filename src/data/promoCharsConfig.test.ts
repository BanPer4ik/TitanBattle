import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DIEGO_BASE_HP,
  DIEGO_FINISHER_CD,
  DIEGO_FINISHER_HEAD_DMG,
  DIEGO_FINISHER_INITIAL_CD,
  DIEGO_FINISHER_THROW_DMG,
  DIEGO_PROMO_CODE,
  DIEGO_SCALE,
  isHeroVisibleInRoster,
  resolvePromoCharacterCode,
} from './promoCharsConfig.ts';

test('Diego constants match specification', () => {
  assert.equal(DIEGO_PROMO_CODE, '877962');
  assert.equal(DIEGO_BASE_HP, 725);
  assert.equal(DIEGO_SCALE, 0.8);
  assert.equal(DIEGO_FINISHER_INITIAL_CD, 10);
  assert.equal(DIEGO_FINISHER_CD, 35);
  assert.equal(DIEGO_FINISHER_THROW_DMG, 250);
  assert.equal(DIEGO_FINISHER_HEAD_DMG, 2000);
});

test('resolvePromoCharacterCode handles valid and invalid promo codes', () => {
  assert.equal(resolvePromoCharacterCode('877962'), 'diego');
  assert.equal(resolvePromoCharacterCode('  877962  '), 'diego');
  assert.equal(resolvePromoCharacterCode('000000'), null);
  assert.equal(resolvePromoCharacterCode(''), null);
});

test('isHeroVisibleInRoster hides promoOnly heroes until unlocked', () => {
  assert.equal(isHeroVisibleInRoster({ id: 'titan', promoOnly: false }, {}), true);
  assert.equal(isHeroVisibleInRoster({ id: 'diego', promoOnly: true }, {}), false);
  assert.equal(isHeroVisibleInRoster({ id: 'diego', promoOnly: true }, { diego: false }), false);
  assert.equal(isHeroVisibleInRoster({ id: 'diego', promoOnly: true }, { diego: true }), true);
});

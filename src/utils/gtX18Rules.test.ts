import test from 'node:test';
import assert from 'node:assert/strict';
import { isGtX18ImGManImmortal } from './gtX18Rules';

test('G-T X18 is immortal while IM G MAN attack timer is active', () => {
  assert.equal(isGtX18ImGManImmortal('gt_x18', 10.0, 0), true);
  assert.equal(isGtX18ImGManImmortal('gt_x18', 0.1, 0), true);
  assert.equal(isGtX18ImGManImmortal('gt_x18', 0, 1.5), true);
  assert.equal(isGtX18ImGManImmortal('gt_x18', 0, 0), false);
});

test('Other heroes are not granted G-T X18 IM G MAN immortality', () => {
  assert.equal(isGtX18ImGManImmortal('titan', 10.0, 0), false);
  assert.equal(isGtX18ImGManImmortal('clockman', 5.0, 2.0), false);
});

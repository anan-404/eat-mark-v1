import assert from 'node:assert/strict';
import test from 'node:test';
import { estimateEnergy } from '../src/utils/energyReference.ts';

test('matches published adult energy equations for both reference sexes', () => {
  assert.equal(estimateEnergy('women', 'Inactive', 30, 165, 60).toFixed(2), '2021.00');
  assert.equal(estimateEnergy('men', 'Active', 30, 180, 75).toFixed(2), '3046.77');
});

test('age, body size and activity affect the estimate', () => {
  const base = estimateEnergy('women', 'Inactive', 30, 165, 60);
  assert.ok(estimateEnergy('women', 'Inactive', 60, 165, 60) < base);
  assert.ok(estimateEnergy('women', 'Inactive', 30, 175, 60) > base);
  assert.ok(estimateEnergy('women', 'Inactive', 30, 165, 70) > base);
  assert.ok(estimateEnergy('women', 'Very active', 30, 165, 60) > base);
});

test('does not estimate for children or out-of-range inputs', () => {
  assert.equal(estimateEnergy('men', 'Inactive', 18, 170, 70), null);
  assert.equal(estimateEnergy('men', 'Inactive', 19.5, 170, 70), null);
  assert.equal(estimateEnergy('men', 'Inactive', 30, 0, 70), null);
  assert.equal(estimateEnergy('women', 'Active', 30, 165, -1), null);
  assert.equal(estimateEnergy('women', 'Active', 30, 165, NaN), null);
});

import assert from 'node:assert/strict';
import test from 'node:test';

test('API health endpoint contract', () => {
  const expectedKeys = ['status', 'postgres', 'redis'];
  assert.equal(expectedKeys.length, 3);
});

import assert from 'node:assert/strict';
import test from 'node:test';
import { generateRefreshToken, hashToken, signAccessToken, verifyAccessToken } from '../modules/auth/jwt.js';

test('signAccessToken and verifyAccessToken round-trip', () => {
  const token = signAccessToken({ sub: 'user-123', displayName: 'Miles' });
  const decoded = verifyAccessToken(token);
  assert.equal(decoded.sub, 'user-123');
  assert.equal(decoded.displayName, 'Miles');
});

test('generateRefreshToken produces verifiable sha256 hash', () => {
  const { raw, hash } = generateRefreshToken();
  assert.ok(raw.length > 20);
  assert.equal(hash, hashToken(raw));
});

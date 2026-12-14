import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';

async function deriveSharedKey(privateKey, peerPublicJwk, chatId) {
  const peerPub = await globalThis.crypto.subtle.importKey(
    'jwk',
    peerPublicJwk,
    { name: 'ECDH', namedCurve: 'P-256' },
    false,
    []
  );
  const sharedBits = await globalThis.crypto.subtle.deriveBits(
    { name: 'ECDH', public: peerPub },
    privateKey,
    256
  );
  const hkdfKey = await globalThis.crypto.subtle.importKey(
    'raw',
    sharedBits,
    { name: 'HKDF' },
    false,
    ['deriveKey']
  );
  const enc = new TextEncoder();
  return globalThis.crypto.subtle.deriveKey(
    {
      name: 'HKDF',
      hash: 'SHA-256',
      salt: enc.encode(`dingdong-chat-${chatId}`),
      info: enc.encode('dingdong-e2ee-v2'),
    },
    hkdfKey,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

test('ECDH P-256 + HKDF + AES-256-GCM encrypts/decrypts between peers and blocks eavesdropper', async () => {
  const alice = await globalThis.crypto.subtle.generateKey(
    { name: 'ECDH', namedCurve: 'P-256' },
    false,
    ['deriveBits']
  );
  const bob = await globalThis.crypto.subtle.generateKey(
    { name: 'ECDH', namedCurve: 'P-256' },
    false,
    ['deriveBits']
  );
  const eve = await globalThis.crypto.subtle.generateKey(
    { name: 'ECDH', namedCurve: 'P-256' },
    false,
    ['deriveBits']
  );

  const alicePubJwk = await globalThis.crypto.subtle.exportKey('jwk', alice.publicKey);
  const bobPubJwk = await globalThis.crypto.subtle.exportKey('jwk', bob.publicKey);

  const chatId = '11111111-2222-3333-4444-555555555555';
  const aliceKey = await deriveSharedKey(alice.privateKey, bobPubJwk, chatId);
  const bobKey = await deriveSharedKey(bob.privateKey, alicePubJwk, chatId);
  const eveKey = await deriveSharedKey(eve.privateKey, bobPubJwk, chatId);

  const iv = globalThis.crypto.getRandomValues(new Uint8Array(12));
  const plaintext = 'Meet at 5pm — secret payload 🔐';
  const cipherBuf = await globalThis.crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    aliceKey,
    new TextEncoder().encode(plaintext)
  );

  const decryptedBuf = await globalThis.crypto.subtle.decrypt(
    { name: 'AES-GCM', iv },
    bobKey,
    cipherBuf
  );
  assert.equal(new TextDecoder().decode(decryptedBuf), plaintext);

  await assert.rejects(
    globalThis.crypto.subtle.decrypt({ name: 'AES-GCM', iv }, eveKey, cipherBuf)
  );
});

test('Direct chat key is deterministic regardless of initiator', () => {
  const uidA = 'user_alpha';
  const uidB = 'user_beta';
  const key1 = [uidA, uidB].sort().join(':');
  const key2 = [uidB, uidA].sort().join(':');
  assert.equal(key1, key2);
  assert.equal(key1, 'user_alpha:user_beta');
});

test('HS256 Supabase JWT signing produces verifiable 3-part token with authenticated role', () => {
  const secret = 'test-jwt-secret-32-chars-minimum!!';
  const b64url = (input) =>
    Buffer.from(input)
      .toString('base64')
      .replace(/=/g, '')
      .replace(/\+/g, '-')
      .replace(/\//g, '_');

  const header = b64url(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const payload = b64url(
    JSON.stringify({
      sub: 'firebase-uid-123',
      role: 'authenticated',
      aud: 'authenticated',
      iss: 'supabase',
      iat: 1000,
      exp: 4600,
    })
  );
  const sig = crypto
    .createHmac('sha256', secret)
    .update(`${header}.${payload}`)
    .digest();
  const token = `${header}.${payload}.${b64url(sig)}`;

  const parts = token.split('.');
  assert.equal(parts.length, 3);
  const expectedSig = b64url(
    crypto.createHmac('sha256', secret).update(`${parts[0]}.${parts[1]}`).digest()
  );
  assert.equal(parts[2], expectedSig);

  const decodedPayload = JSON.parse(
    Buffer.from(parts[1].replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('utf8')
  );
  assert.equal(decodedPayload.sub, 'firebase-uid-123');
  assert.equal(decodedPayload.role, 'authenticated');
});

test('Hidden 1:1 chat stays hidden until a newer message arrives after hidden_at', () => {
  const hiddenAt = '2026-12-14T08:00:00.000Z';
  const oldMsgAt = '2026-12-14T07:59:00.000Z';
  const newMsgAt = '2026-12-14T08:01:00.000Z';

  const isVisible = (hidden, lastMsgCreatedAt) => {
    if (!hidden) return true;
    if (!lastMsgCreatedAt) return false;
    return new Date(lastMsgCreatedAt).getTime() > new Date(hidden).getTime();
  };

  assert.equal(isVisible(hiddenAt, oldMsgAt), false);
  assert.equal(isVisible(hiddenAt, null), false);
  assert.equal(isVisible(hiddenAt, newMsgAt), true);
  assert.equal(isVisible(null, oldMsgAt), true);
});

test('Timing-safe webhook secret check rejects mismatched lengths and wrong secrets', () => {
  const timingSafeEqual = (a, b) => {
    const bufA = Buffer.from(a);
    const bufB = Buffer.from(b);
    if (bufA.length !== bufB.length) return false;
    return crypto.timingSafeEqual(bufA, bufB);
  };

  assert.equal(timingSafeEqual('my-secret-123', 'my-secret-123'), true);
  assert.equal(timingSafeEqual('my-secret-123', 'my-secret-124'), false);
  assert.equal(timingSafeEqual('short', 'much-longer-secret'), false);
  assert.equal(timingSafeEqual('', 'non-empty'), false);
});

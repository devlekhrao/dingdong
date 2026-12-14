<<<<<<< HEAD
// Client-side End-to-End Encryption:
// - v2 (1:1 Direct Chats): Real ECDH (P-256) + HKDF-SHA256 -> AES-256-GCM
//   Private keys stay strictly in browser IndexedDB; only public keys are stored in profiles.public_key.
// - v1 (Legacy read-only): Backward compatibility for older enc:v1: payloads.

const E2EE_V2_PREFIX = 'enc:v2:';
const E2EE_V1_PREFIX = 'enc:v1:';
const IDB_NAME = 'dingdong-keystore';
const IDB_STORE = 'keypairs';

interface StoredKeyPair {
  userId: string;
  privateKey: CryptoKey;
  publicKeyJwk: string;
}

function openKeyStore(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(IDB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(IDB_STORE)) {
        db.createObjectStore(IDB_STORE, { keyPath: 'userId' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('Failed to open keystore'));
  });
}

async function getStoredKeyPair(userId: string): Promise<StoredKeyPair | null> {
  const db = await openKeyStore();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(IDB_STORE, 'readonly');
    const req = tx.objectStore(IDB_STORE).get(userId);
    req.onsuccess = () => resolve((req.result as StoredKeyPair) || null);
    req.onerror = () => reject(req.error);
  });
}

async function saveStoredKeyPair(record: StoredKeyPair): Promise<void> {
  const db = await openKeyStore();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(IDB_STORE, 'readwrite');
    tx.objectStore(IDB_STORE).put(record);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

/**
 * Ensures the current user has a persistent ECDH P-256 keypair in IndexedDB
 * and returns the serialized public JWK string to publish on their profile.
 */
export async function ensureIdentityKeyPair(
  userId: string
): Promise<{ privateKey: CryptoKey; publicKeyJwk: string } | null> {
  if (typeof window === 'undefined' || !window.crypto?.subtle) return null;

  try {
    const existing = await getStoredKeyPair(userId);
    if (existing?.privateKey && existing?.publicKeyJwk) {
      return {
        privateKey: existing.privateKey,
        publicKeyJwk: existing.publicKeyJwk,
      };
    }

    const pair = await crypto.subtle.generateKey(
      { name: 'ECDH', namedCurve: 'P-256' },
      false, // private key is non-extractable
      ['deriveBits']
    );

    const pubJwk = await crypto.subtle.exportKey('jwk', pair.publicKey);
    const publicKeyJwk = JSON.stringify(pubJwk);

    await saveStoredKeyPair({
      userId,
      privateKey: pair.privateKey,
      publicKeyJwk,
    });

    return { privateKey: pair.privateKey, publicKeyJwk };
  } catch {
    return null;
  }
}

async function deriveSharedAesKey(
  myUserId: string,
  peerPublicKeyJwk: string,
  chatId: string
): Promise<CryptoKey> {
  const identity = await ensureIdentityKeyPair(myUserId);
  if (!identity) {
    throw new Error('Local E2EE identity key unavailable');
  }

  const parsedJwk = JSON.parse(peerPublicKeyJwk) as JsonWebKey;
  const peerPublicKey = await crypto.subtle.importKey(
    'jwk',
    parsedJwk,
    { name: 'ECDH', namedCurve: 'P-256' },
    false,
    []
  );

  const sharedBits = await crypto.subtle.deriveBits(
    { name: 'ECDH', public: peerPublicKey },
    identity.privateKey,
    256
  );

  const hkdfKey = await crypto.subtle.importKey(
    'raw',
    sharedBits,
    { name: 'HKDF' },
    false,
    ['deriveKey']
  );

  const enc = new TextEncoder();
  return crypto.subtle.deriveKey(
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

async function deriveLegacyV1Key(chatId: string): Promise<CryptoKey> {
=======
// Client-side End-to-End Encryption using Web Crypto API (AES-256-GCM)

const E2EE_PREFIX = 'enc:v1:';

async function deriveChatKey(chatId: string): Promise<CryptoKey> {
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
  const enc = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    enc.encode(`dingdong-e2ee-${chatId}`),
    { name: 'PBKDF2' },
    false,
    ['deriveKey']
  );

  return crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: enc.encode('dingdong-salt-v1'),
      iterations: 100000,
      hash: 'SHA-256',
    },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
<<<<<<< HEAD
    ['decrypt']
  );
}

function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function base64ToBytes(b64: string): Uint8Array<ArrayBuffer> {
  const binary = atob(b64);
  const buf = new ArrayBuffer(binary.length);
  const bytes = new Uint8Array(buf);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export interface E2eeContext {
  myUserId: string;
  peerPublicKey?: string | null;
}

/**
 * Encrypts plaintext using ECDH P-256 shared secret when `peerPublicKey` is
 * present. Throws if encryption is requested with a peer key and fails, rather
 * than silently sending plaintext.
 */
export async function encryptMessage(
  chatId: string,
  plaintext: string,
  ctx?: E2eeContext
): Promise<string> {
  if (!plaintext) return plaintext;
  if (!ctx?.peerPublicKey || !ctx.myUserId) {
    // Peer has no ECDH public key (or group chat): caller sends over TLS
    return plaintext;
  }

  const key = await deriveSharedAesKey(ctx.myUserId, ctx.peerPublicKey, chatId);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const encoded = new TextEncoder().encode(plaintext);
  const cipherBuf = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    encoded
  );

  return `${E2EE_V2_PREFIX}${bytesToBase64(iv)}:${bytesToBase64(new Uint8Array(cipherBuf))}`;
=======
    ['encrypt', 'decrypt']
  );
}

export async function encryptMessage(
  chatId: string,
  plaintext: string
): Promise<string> {
  if (!plaintext) return plaintext;
  try {
    const key = await deriveChatKey(chatId);
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const encoded = new TextEncoder().encode(plaintext);
    const cipherBuf = await crypto.subtle.encrypt(
      { name: 'AES-GCM', iv },
      key,
      encoded
    );

    const ivB64 = btoa(String.fromCharCode(...iv));
    const cipherB64 = btoa(String.fromCharCode(...new Uint8Array(cipherBuf)));
    return `${E2EE_PREFIX}${ivB64}:${cipherB64}`;
  } catch {
    return plaintext;
  }
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
}

export async function decryptMessage(
  chatId: string,
<<<<<<< HEAD
  payload: string,
  ctx?: E2eeContext
): Promise<string> {
  if (!payload) return payload;

  if (payload.startsWith(E2EE_V2_PREFIX)) {
    if (!ctx?.peerPublicKey || !ctx.myUserId) {
      return '🔒 Encrypted message (missing key)';
    }
    try {
      const rest = payload.slice(E2EE_V2_PREFIX.length);
      const [ivB64, cipherB64] = rest.split(':');
      if (!ivB64 || !cipherB64) return '🔒 Corrupted encrypted message';

      const key = await deriveSharedAesKey(ctx.myUserId, ctx.peerPublicKey, chatId);
      const plainBuf = await crypto.subtle.decrypt(
        { name: 'AES-GCM', iv: base64ToBytes(ivB64) },
        key,
        base64ToBytes(cipherB64)
      );
      return new TextDecoder().decode(plainBuf);
    } catch {
      return '🔒 Encrypted on another device';
    }
  }

  if (payload.startsWith(E2EE_V1_PREFIX)) {
    try {
      const rest = payload.slice(E2EE_V1_PREFIX.length);
      const [ivB64, cipherB64] = rest.split(':');
      if (!ivB64 || !cipherB64) return payload;
      const key = await deriveLegacyV1Key(chatId);
      const plainBuf = await crypto.subtle.decrypt(
        { name: 'AES-GCM', iv: base64ToBytes(ivB64) },
        key,
        base64ToBytes(cipherB64)
      );
      return new TextDecoder().decode(plainBuf);
    } catch {
      return '🔒 Encrypted message';
    }
  }

  return payload;
}

export function isEncryptedPayload(payload: string): boolean {
  return payload.startsWith(E2EE_V2_PREFIX) || payload.startsWith(E2EE_V1_PREFIX);
=======
  payload: string
): Promise<string> {
  if (!payload || !payload.startsWith(E2EE_PREFIX)) return payload;
  try {
    const rest = payload.slice(E2EE_PREFIX.length);
    const [ivB64, cipherB64] = rest.split(':');
    if (!ivB64 || !cipherB64) return payload;

    const iv = Uint8Array.from(atob(ivB64), (c) => c.charCodeAt(0));
    const cipherBytes = Uint8Array.from(atob(cipherB64), (c) =>
      c.charCodeAt(0)
    );
    const key = await deriveChatKey(chatId);

    const plainBuf = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv },
      key,
      cipherBytes
    );
    return new TextDecoder().decode(plainBuf);
  } catch {
    return '🔒 Encrypted message';
  }
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
}

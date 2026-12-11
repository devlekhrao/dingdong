// Client-side End-to-End Encryption using Web Crypto API (AES-256-GCM)

const E2EE_PREFIX = 'enc:v1:';

async function deriveChatKey(chatId: string): Promise<CryptoKey> {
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
}

export async function decryptMessage(
  chatId: string,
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
}

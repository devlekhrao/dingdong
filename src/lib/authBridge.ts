import type { User } from 'firebase/auth';
import { setSupabaseAccessToken } from '@/lib/supabase';

interface CachedBridge {
  uid: string;
  token: string;
  expiresAt: number;
}

let cachedBridge: CachedBridge | null = null;
let inflightExchange: Promise<string> | null = null;

/**
 * Exchanges a Firebase user's ID token for a Supabase RLS JWT via `/api/auth/session`
 * and registers it with the Supabase client and Realtime socket.
 */
export async function ensureSupabaseSession(
  fbUser: User,
  forceRefresh = false
): Promise<string> {
  const now = Date.now();
  if (
    !forceRefresh &&
    cachedBridge &&
    cachedBridge.uid === fbUser.uid &&
    cachedBridge.expiresAt - now > 120_000
  ) {
    setSupabaseAccessToken(cachedBridge.token);
    return cachedBridge.token;
  }

  if (inflightExchange && !forceRefresh) {
    return inflightExchange;
  }

  inflightExchange = (async () => {
    const idToken = await fbUser.getIdToken(forceRefresh);
    const res = await fetch('/api/auth/session', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken }),
    });

    const data = (await res.json()) as {
      access_token?: string;
      expires_at?: number;
      error?: string;
    };

    if (!res.ok || !data.access_token) {
      throw new Error(data.error || 'Failed to establish Supabase session');
    }

    cachedBridge = {
      uid: fbUser.uid,
      token: data.access_token,
      expiresAt: data.expires_at ?? now + 3600_000,
    };
    setSupabaseAccessToken(data.access_token);
    return data.access_token;
  })();

  try {
    return await inflightExchange;
  } finally {
    inflightExchange = null;
  }
}

export function clearSupabaseSessionBridge() {
  cachedBridge = null;
  inflightExchange = null;
  setSupabaseAccessToken(null);
}

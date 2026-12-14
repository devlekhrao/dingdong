import { createClient, SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

export const isSupabaseConfigured =
  Boolean(supabaseUrl) &&
  Boolean(supabaseAnonKey) &&
  !supabaseUrl.includes('your-project');

let bridgedAccessToken: string | null = null;

/**
 * Sets or clears the Firebase-bridged Supabase JWT used for RLS-authenticated
 * PostgREST, Storage, and Realtime requests.
 */
export function setSupabaseAccessToken(token: string | null) {
  bridgedAccessToken = token;
  if (token) {
    supabase.realtime.setAuth(token);
  } else {
    supabase.realtime.setAuth(supabaseAnonKey);
  }
}

export function getSupabaseAccessToken(): string | null {
  return bridgedAccessToken;
}

const customFetch: typeof fetch = async (input, init) => {
  if (!bridgedAccessToken) {
    return fetch(input, init);
  }

  const headers = new Headers(init?.headers);
  // Only inject our bridged JWT if a Supabase native auth token isn't explicitly passed
  const existingAuth = headers.get('Authorization');
  if (!existingAuth || existingAuth === `Bearer ${supabaseAnonKey}`) {
    headers.set('Authorization', `Bearer ${bridgedAccessToken}`);
  }

  return fetch(input, {
    ...init,
    headers,
  });
};

export const supabase: SupabaseClient = createClient(
  supabaseUrl || 'https://placeholder.supabase.co',
  supabaseAnonKey || 'placeholder-key',
  {
    global: {
      fetch: customFetch,
    },
    realtime: {
      params: {
        eventsPerSecond: 10,
      },
    },
  }
);

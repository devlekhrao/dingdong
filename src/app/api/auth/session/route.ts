import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';

const FIREBASE_CERTS_URL =
  'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com';

interface CertCache {
  certs: Record<string, string>;
  expiresAt: number;
}

let certCache: CertCache | null = null;

async function getFirebasePublicCerts(): Promise<Record<string, string>> {
  if (certCache && Date.now() < certCache.expiresAt) {
    return certCache.certs;
  }

  const res = await fetch(FIREBASE_CERTS_URL, { cache: 'no-store' });
  if (!res.ok) {
    throw new Error(`Failed to fetch Firebase public certs (${res.status})`);
  }

  const cacheControl = res.headers.get('cache-control') || '';
  const maxAgeMatch = cacheControl.match(/max-age=(\d+)/i);
  const maxAgeMs = maxAgeMatch ? Number(maxAgeMatch[1]) * 1000 : 300_000;

  const certs = (await res.json()) as Record<string, string>;
  certCache = {
    certs,
    expiresAt: Date.now() + maxAgeMs,
  };
  return certs;
}

function base64UrlDecode(input: string): Buffer {
  const padded = input.replace(/-/g, '+').replace(/_/g, '/');
  const padLen = (4 - (padded.length % 4)) % 4;
  return Buffer.from(padded + '='.repeat(padLen), 'base64');
}

function base64UrlEncode(input: Buffer | string): string {
  const buf = typeof input === 'string' ? Buffer.from(input, 'utf8') : input;
  return buf
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

interface FirebaseTokenPayload {
  sub: string;
  aud: string;
  iss: string;
  exp: number;
  iat: number;
  auth_time?: number;
  phone_number?: string;
  email?: string;
  name?: string;
}

async function verifyFirebaseIdToken(
  idToken: string,
  projectId: string
): Promise<FirebaseTokenPayload> {
  const parts = idToken.split('.');
  if (parts.length !== 3) {
    throw new Error('Malformed JWT');
  }

  const [headerB64, payloadB64, sigB64] = parts;
  const header = JSON.parse(base64UrlDecode(headerB64).toString('utf8')) as {
    alg?: string;
    kid?: string;
  };

  if (header.alg !== 'RS256' || !header.kid) {
    throw new Error('Unsupported Firebase token header');
  }

  const certs = await getFirebasePublicCerts();
  const certPem = certs[header.kid];
  if (!certPem) {
    throw new Error('Unknown Firebase signing key');
  }

  const verifier = crypto.createVerify('RSA-SHA256');
  verifier.update(`${headerB64}.${payloadB64}`);
  verifier.end();

  const signature = base64UrlDecode(sigB64);
  if (!verifier.verify(certPem, signature)) {
    throw new Error('Invalid Firebase token signature');
  }

  const payload = JSON.parse(
    base64UrlDecode(payloadB64).toString('utf8')
  ) as FirebaseTokenPayload;

  const nowSec = Math.floor(Date.now() / 1000);
  if (payload.aud !== projectId) {
    throw new Error('Firebase token audience mismatch');
  }
  if (payload.iss !== `https://securetoken.google.com/${projectId}`) {
    throw new Error('Firebase token issuer mismatch');
  }
  if (!payload.sub || typeof payload.sub !== 'string') {
    throw new Error('Missing Firebase subject');
  }
  if (payload.exp <= nowSec) {
    throw new Error('Firebase token expired');
  }
  if (payload.iat > nowSec + 300) {
    throw new Error('Firebase token issued in the future');
  }

  return payload;
}

function signSupabaseJwt(
  payload: Record<string, unknown>,
  secret: string
): string {
  const header = base64UrlEncode(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const body = base64UrlEncode(JSON.stringify(payload));
  const signingInput = `${header}.${body}`;
  const signature = crypto
    .createHmac('sha256', secret)
    .update(signingInput)
    .digest();
  return `${signingInput}.${base64UrlEncode(signature)}`;
}

/**
 * Exchanges a verified Firebase ID Token for a short-lived Supabase-compatible
 * HS256 JWT so Row-Level Security (`auth.uid()`) works for Firebase Phone users.
 */
export async function POST(req: NextRequest) {
  try {
    const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
    const jwtSecret = process.env.SUPABASE_JWT_SECRET;

    if (!projectId) {
      return NextResponse.json(
        { error: 'NEXT_PUBLIC_FIREBASE_PROJECT_ID is not configured' },
        { status: 503 }
      );
    }

    if (!jwtSecret) {
      return NextResponse.json(
        {
          error:
            'SUPABASE_JWT_SECRET is not configured on the server. Add your Supabase JWT Secret from Project Settings -> API.',
        },
        { status: 503 }
      );
    }

    const body = (await req.json()) as { idToken?: string };
    if (!body?.idToken || typeof body.idToken !== 'string') {
      return NextResponse.json(
        { error: 'idToken is required' },
        { status: 400 }
      );
    }

    const fbPayload = await verifyFirebaseIdToken(body.idToken, projectId);
    const nowSec = Math.floor(Date.now() / 1000);
    const expiresIn = 3600; // 1 hour

    const supabaseToken = signSupabaseJwt(
      {
        sub: fbPayload.sub,
        role: 'authenticated',
        aud: 'authenticated',
        iss: 'supabase',
        iat: nowSec,
        exp: nowSec + expiresIn,
        phone: fbPayload.phone_number ?? null,
        email: fbPayload.email ?? null,
      },
      jwtSecret
    );

    return NextResponse.json({
      access_token: supabaseToken,
      expires_at: (nowSec + expiresIn) * 1000,
      uid: fbPayload.sub,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Token verification failed';
    return NextResponse.json({ error: message }, { status: 401 });
  }
}

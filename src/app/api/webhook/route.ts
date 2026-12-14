import { NextRequest, NextResponse } from 'next/server';
<<<<<<< HEAD
import crypto from 'crypto';

function timingSafeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export async function POST(req: NextRequest) {
  const expectedSecret = process.env.SUPABASE_WEBHOOK_SECRET;
  if (!expectedSecret) {
    return NextResponse.json(
      { ok: false, error: 'Webhook endpoint is not configured' },
      { status: 503 }
    );
  }

  const providedSecret = req.headers.get('x-webhook-secret') || '';
  if (!timingSafeEqual(providedSecret, expectedSecret)) {
    return NextResponse.json(
      { ok: false, error: 'Unauthorized' },
      { status: 401 }
    );
  }

  try {
    const body = await req.json();
=======

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    // Handles Supabase Database Webhooks or external notification triggers
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
    return NextResponse.json({
      ok: true,
      received: true,
      event: body?.type || 'unknown',
    });
  } catch {
<<<<<<< HEAD
    return NextResponse.json(
      { ok: false, error: 'Invalid payload' },
      { status: 400 }
    );
=======
    return NextResponse.json({ ok: false, error: 'Invalid payload' }, { status: 400 });
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
  }
}

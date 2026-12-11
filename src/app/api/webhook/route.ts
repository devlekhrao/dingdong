import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    // Handles Supabase Database Webhooks or external notification triggers
    return NextResponse.json({
      ok: true,
      received: true,
      event: body?.type || 'unknown',
    });
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid payload' }, { status: 400 });
  }
}

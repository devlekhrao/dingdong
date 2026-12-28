import { pool } from '../../db/pool.js';
import { redis } from '../../redis/client.js';

export interface PushPayload {
  userId: string;
  title: string;
  body: string;
  type: 'message' | 'call';
  dedupeKey: string;
  data?: Record<string, string>;
}

/**
 * Sends high-priority push notifications (FCM / APNs VoIP) with Redis deduplication.
 * Wire FCM_SERVER_KEY / APNS_KEY_ID env vars in production.
 */
export async function sendPushNotification(payload: PushPayload): Promise<void> {
  const dedupe = await redis.set(`push:dedupe:${payload.dedupeKey}`, '1', 'EX', 60, 'NX');
  if (!dedupe) return;

  const devicesRes = await pool.query(
    'SELECT platform, push_token FROM devices WHERE user_id = $1',
    [payload.userId],
  );

  for (const device of devicesRes.rows) {
    // Production: dispatch to FCM HTTP v1 (android) or APNs VoIP (ios)
    console.log(`[push] -> ${device.platform} (${device.push_token.slice(0, 8)}...): ${payload.title}`);
  }
}

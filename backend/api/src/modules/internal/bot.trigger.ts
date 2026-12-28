import crypto from 'node:crypto';
import { pool } from '../../db/pool.js';

export async function triggerBotCase(params: {
  userId: string;
  product: 'Auth' | 'DMs' | 'Posts' | 'Stories' | 'Reels' | 'Live' | 'Calls';
  tower: string;
  queue: string;
  alertId: string;
  alertFor: string;
  title: string;
  reason: string;
  priority?: 'low' | 'medium' | 'high' | 'critical';
}) {
  const uniqueAlertId = `UA-${crypto.randomInt(100_000_000_000, 999_999_999_999)}`;
  await pool.query(
    `INSERT INTO support_cases (user_id, product, tower, queue, alert_id, unique_alert_id, alert_for, title, reason, priority)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
    [
      params.userId,
      params.product,
      params.tower,
      params.queue,
      params.alertId,
      uniqueAlertId,
      params.alertFor,
      params.title,
      params.reason,
      params.priority ?? 'high',
    ],
  );
}

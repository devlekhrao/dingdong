import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { pool } from '../../db/pool.js';
import { redisPub, redis } from '../../redis/client.js';
import { requireAuth } from '../auth/auth.guard.js';
import { triggerBotCase } from '../internal/bot.trigger.js';

const listMessagesSchema = z.object({
  cursor: z.string().datetime().optional(),
  limit: z.coerce.number().int().min(1).max(100).default(30),
});

const sendMessageSchema = z.object({
  kind: z.enum(['text', 'image', 'video', 'audio', 'system']).default('text'),
  body: z.string().max(10000).optional(),
  mediaKey: z.string().max(512).optional(),
  mediaMime: z.string().max(128).optional(),
  ttlSeconds: z.number().int().positive().max(604800).optional(),
  viewOnce: z.boolean().default(false),
});

const receiptSchema = z.object({
  status: z.enum(['delivered', 'read']),
});

async function assertMember(conversationId: string, userId: string): Promise<boolean> {
  const res = await pool.query(
    'SELECT 1 FROM conversation_members WHERE conversation_id = $1 AND user_id = $2',
    [conversationId, userId],
  );
  return Boolean(res.rowCount && res.rowCount > 0);
}

export async function messageRoutes(app: FastifyInstance) {
  app.addHook('preHandler', requireAuth);

  app.get('/conversations/:id/messages', async (request, reply) => {
    const { id: conversationId } = request.params as { id: string };
    const userId = request.user!.sub;
    if (!(await assertMember(conversationId, userId))) {
      return reply.code(403).send({ error: 'Not a member of this conversation' });
    }

    const parsed = listMessagesSchema.safeParse(request.query);
    if (!parsed.success) {
      return reply.code(400).send({ error: parsed.error.flatten() });
    }
    const { cursor, limit } = parsed.data;

    const result = await pool.query(
      `SELECT id, conversation_id, sender_id, kind, body, media_key, media_mime,
              media_thumb_key, media_blurhash, ttl_seconds, view_once, expires_at, created_at
       FROM messages
       WHERE conversation_id = $1
         AND (expires_at IS NULL OR expires_at > NOW())
         AND ($2::timestamptz IS NULL OR created_at < $2)
       ORDER BY created_at DESC, id DESC
       LIMIT $3`,
      [conversationId, cursor ?? null, limit + 1],
    );

    const hasMore = result.rows.length > limit;
    const items = hasMore ? result.rows.slice(0, limit) : result.rows;
    const nextCursor = hasMore ? items[items.length - 1].created_at : null;

    return reply.send({ items, nextCursor });
  });

  app.post('/conversations/:id/messages', async (request, reply) => {
    const { id: conversationId } = request.params as { id: string };
    const userId = request.user!.sub;
    if (!(await assertMember(conversationId, userId))) {
      return reply.code(403).send({ error: 'Not a member of this conversation' });
    }

    const parsed = sendMessageSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: parsed.error.flatten() });
    }
    const { kind, body, mediaKey, mediaMime, ttlSeconds, viewOnce } = parsed.data;

    const expiresAtQuery = ttlSeconds ? `NOW() + ($7 || ' seconds')::interval` : 'NULL';
    const params: unknown[] = [
      conversationId,
      userId,
      kind,
      body ?? null,
      mediaKey ?? null,
      mediaMime ?? null,
    ];
    if (ttlSeconds) params.push(String(ttlSeconds));

    const result = await pool.query(
      `INSERT INTO messages (
         conversation_id, sender_id, kind, body, media_key, media_mime,
         ttl_seconds, view_once, expires_at
       )
       VALUES ($1, $2, $3, $4, $5, $6, ${ttlSeconds ?? 'NULL'}, ${viewOnce}, ${expiresAtQuery})
       RETURNING id, conversation_id, sender_id, kind, body, media_key, media_mime,
                 ttl_seconds, view_once, expires_at, created_at`,
      params,
    );
    const message = result.rows[0];

    await pool.query('UPDATE conversations SET updated_at = NOW() WHERE id = $1', [conversationId]);

    const msgRate = await redis.incr(`rl:msg:${userId}`);
    if (msgRate === 1) await redis.expire(`rl:msg:${userId}`, 60);
    if (msgRate === 20) {
      await triggerBotCase({
        userId,
        product: 'DMs',
        tower: 'Spam',
        queue: 'High Priority',
        alertId: 'ALT-SPAM-01',
        alertFor: '20+ messages in 60s',
        title: 'High-Velocity DM Spam Detected',
        reason: 'User exceeded 20 messages/minute threshold',
        priority: 'high',
      });
    }

    await redisPub.publish(
      `conv:${conversationId}`,
      JSON.stringify({ type: 'new_message', payload: message }),
    );

    return reply.code(201).send(message);
  });

  app.post('/messages/:id/receipts', async (request, reply) => {
    const { id: messageId } = request.params as { id: string };
    const userId = request.user!.sub;
    const parsed = receiptSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: parsed.error.flatten() });
    }

    const msgRes = await pool.query(
      'SELECT conversation_id FROM messages WHERE id = $1',
      [messageId],
    );
    const msg = msgRes.rows[0];
    if (!msg) {
      return reply.code(404).send({ error: 'Message not found' });
    }
    if (!(await assertMember(msg.conversation_id, userId))) {
      return reply.code(403).send({ error: 'Not a member of this conversation' });
    }

    await pool.query(
      `INSERT INTO message_receipts (message_id, user_id, status, updated_at)
       VALUES ($1, $2, $3, NOW())
       ON CONFLICT (message_id, user_id)
       DO UPDATE SET status = EXCLUDED.status, updated_at = NOW()`,
      [messageId, userId, parsed.data.status],
    );

    await redisPub.publish(
      `conv:${msg.conversation_id}`,
      JSON.stringify({
        type: 'receipt_updated',
        payload: { messageId, userId, status: parsed.data.status },
      }),
    );

    return reply.send({ ok: true });
  });
}

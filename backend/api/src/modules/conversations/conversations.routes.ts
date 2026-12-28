import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { pool } from '../../db/pool.js';
import { requireAuth } from '../auth/auth.guard.js';

const createConvSchema = z.object({
  type: z.enum(['direct', 'group']),
  title: z.string().min(1).max(120).optional(),
  memberIds: z.array(z.string().uuid()).min(1).max(100),
});

const listQuerySchema = z.object({
  cursor: z.string().datetime().optional(),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});

export async function conversationRoutes(app: FastifyInstance) {
  app.addHook('preHandler', requireAuth);

  app.get('/conversations', async (request, reply) => {
    const parsed = listQuerySchema.safeParse(request.query);
    if (!parsed.success) {
      return reply.code(400).send({ error: parsed.error.flatten() });
    }
    const { cursor, limit } = parsed.data;
    const userId = request.user!.sub;

    const result = await pool.query(
      `SELECT c.id, c.type, c.title, c.updated_at,
              (SELECT body FROM messages m WHERE m.conversation_id = c.id ORDER BY m.created_at DESC LIMIT 1) AS last_message
       FROM conversations c
       JOIN conversation_members cm ON cm.conversation_id = c.id
       WHERE cm.user_id = $1
         AND ($2::timestamptz IS NULL OR c.updated_at < $2)
       ORDER BY c.updated_at DESC
       LIMIT $3`,
      [userId, cursor ?? null, limit + 1],
    );

    const hasMore = result.rows.length > limit;
    const items = hasMore ? result.rows.slice(0, limit) : result.rows;
    const nextCursor = hasMore ? items[items.length - 1].updated_at : null;

    return reply.send({ items, nextCursor });
  });

  app.post('/conversations', async (request, reply) => {
    const parsed = createConvSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: parsed.error.flatten() });
    }
    const userId = request.user!.sub;
    const { type, title, memberIds } = parsed.data;
    const uniqueMembers = Array.from(new Set([userId, ...memberIds]));

    await pool.query('BEGIN');
    try {
      const convRes = await pool.query(
        `INSERT INTO conversations (type, title, created_by)
         VALUES ($1, $2, $3)
         RETURNING id, type, title, created_at, updated_at`,
        [type, title ?? null, userId],
      );
      const conv = convRes.rows[0];

      for (const memberId of uniqueMembers) {
        const role = memberId === userId ? 'owner' : 'member';
        await pool.query(
          `INSERT INTO conversation_members (conversation_id, user_id, role)
           VALUES ($1, $2, $3)`,
          [conv.id, memberId, role],
        );
      }

      await pool.query('COMMIT');
      return reply.code(201).send(conv);
    } catch (err) {
      await pool.query('ROLLBACK');
      throw err;
    }
  });
}

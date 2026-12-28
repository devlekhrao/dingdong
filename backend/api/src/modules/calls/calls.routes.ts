import type { FastifyInstance } from 'fastify';
import { AccessToken } from 'livekit-server-sdk';
import { z } from 'zod';
import { config } from '../../config.js';
import { pool } from '../../db/pool.js';
import { requireAuth } from '../auth/auth.guard.js';

const callTokenSchema = z.object({
  conversationId: z.string().uuid(),
});

export async function callRoutes(app: FastifyInstance) {
  app.addHook('preHandler', requireAuth);

  app.post('/calls/token', async (request, reply) => {
    const parsed = callTokenSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: parsed.error.flatten() });
    }

    const userId = request.user!.sub;
    const displayName = request.user!.displayName;
    const { conversationId } = parsed.data;

    const memberRes = await pool.query(
      'SELECT 1 FROM conversation_members WHERE conversation_id = $1 AND user_id = $2',
      [conversationId, userId],
    );
    if (!memberRes.rowCount || memberRes.rowCount === 0) {
      return reply.code(403).send({ error: 'Not a member of this conversation' });
    }

    const roomName = `conv-${conversationId}`;
    const at = new AccessToken(config.LIVEKIT_API_KEY, config.LIVEKIT_API_SECRET, {
      identity: userId,
      name: displayName,
      ttl: '15m',
    });
    at.addGrant({
      roomJoin: true,
      room: roomName,
      canPublish: true,
      canSubscribe: true,
      canPublishData: true,
    });

    const token = await at.toJwt();
    return reply.send({
      url: config.LIVEKIT_URL,
      roomName,
      token,
    });
  });
}

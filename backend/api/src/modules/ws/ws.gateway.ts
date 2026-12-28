import type { FastifyInstance } from 'fastify';
import type { WebSocket } from 'ws';
import { pool } from '../../db/pool.js';
import { redis, redisPub, redisSub } from '../../redis/client.js';
import { verifyAccessToken } from '../auth/jwt.js';

const socketsByUser = new Map<string, Set<WebSocket>>();

export async function wsGateway(app: FastifyInstance) {
  await redisSub.psubscribe('conv:*');

  redisSub.on('pmessage', async (_pattern, channel, message) => {
    const conversationId = channel.replace('conv:', '');
    const membersRes = await pool.query(
      'SELECT user_id FROM conversation_members WHERE conversation_id = $1',
      [conversationId],
    );
    for (const row of membersRes.rows) {
      const userSockets = socketsByUser.get(row.user_id);
      if (!userSockets) continue;
      for (const ws of userSockets) {
        if (ws.readyState === 1) {
          ws.send(message);
        }
      }
    }
  });

  app.get('/ws', { websocket: true }, async (socket, request) => {
    const token = (request.query as { token?: string }).token;
    if (!token) {
      socket.close(4001, 'Missing token');
      return;
    }

    let userId: string;
    try {
      const payload = verifyAccessToken(token);
      userId = payload.sub;
    } catch {
      socket.close(4001, 'Invalid token');
      return;
    }

    if (!socketsByUser.has(userId)) {
      socketsByUser.set(userId, new Set());
    }
    socketsByUser.get(userId)!.add(socket);
    await redis.set(`presence:${userId}`, 'online', 'EX', 60);

    socket.on('message', async (raw) => {
      try {
        const data = JSON.parse(raw.toString()) as {
          type?: string;
          conversationId?: string;
          isTyping?: boolean;
        };
        if (data.type === 'typing' && data.conversationId) {
          await redisPub.publish(
            `conv:${data.conversationId}`,
            JSON.stringify({
              type: 'typing',
              payload: {
                conversationId: data.conversationId,
                userId,
                isTyping: Boolean(data.isTyping),
              },
            }),
          );
        } else if (data.type === 'ping') {
          await redis.set(`presence:${userId}`, 'online', 'EX', 60);
          socket.send(JSON.stringify({ type: 'pong' }));
        }
      } catch {
        // Ignore malformed client frames
      }
    });

    socket.on('close', async () => {
      const set = socketsByUser.get(userId);
      if (set) {
        set.delete(socket);
        if (set.size === 0) {
          socketsByUser.delete(userId);
          await redis.del(`presence:${userId}`);
        }
      }
    });
  });
}

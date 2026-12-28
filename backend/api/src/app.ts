import cors from '@fastify/cors';
import websocket from '@fastify/websocket';
import Fastify from 'fastify';
import { checkPostgres } from './db/pool.js';
import { authRoutes } from './modules/auth/auth.routes.js';
import { callRoutes } from './modules/calls/calls.routes.js';
import { conversationRoutes } from './modules/conversations/conversations.routes.js';
import { internalRoutes } from './modules/internal/internal.routes.js';
import { mediaRoutes } from './modules/media/media.routes.js';
import { messageRoutes } from './modules/messages/messages.routes.js';
import { socialRoutes } from './modules/social/social.routes.js';
import { wsGateway } from './modules/ws/ws.gateway.js';
import { checkRedis, redis } from './redis/client.js';

export async function buildApp() {
  const app = Fastify({ logger: true });

  await app.register(cors, { origin: true });
  await app.register(websocket);

  // Simple Redis-backed rate limiter (120 req/min per IP)
  app.addHook('onRequest', async (request, reply) => {
    if (request.url === '/health') return;
    const key = `rl:${request.ip}`;
    const count = await redis.incr(key);
    if (count === 1) await redis.expire(key, 60);
    if (count > 120) {
      return reply.code(429).send({ error: 'Rate limit exceeded' });
    }
  });

  app.get('/health', async (_request, reply) => {
    try {
      const [pgOk, redisOk] = await Promise.all([checkPostgres(), checkRedis()]);
      if (!pgOk || !redisOk) {
        return reply.code(503).send({ status: 'degraded', postgres: pgOk, redis: redisOk });
      }
      return reply.send({ status: 'ok', postgres: 'ok', redis: 'ok' });
    } catch (err) {
      return reply.code(503).send({ status: 'error', error: (err as Error).message });
    }
  });

  await app.register(authRoutes);
  await app.register(conversationRoutes);
  await app.register(messageRoutes);
  await app.register(mediaRoutes);
  await app.register(callRoutes);
  await app.register(socialRoutes);
  await app.register(internalRoutes);
  await app.register(wsGateway);

  return app;
}

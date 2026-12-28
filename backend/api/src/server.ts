import { config } from './config.js';
import { buildApp } from './app.js';
import { redis, redisPub, redisSub } from './redis/client.js';

async function start() {
  await Promise.all([redis.connect(), redisPub.connect(), redisSub.connect()]);
  const app = await buildApp();
  await app.listen({ port: config.PORT, host: config.HOST });
}

start().catch((err) => {
  console.error('[api] Startup failed:', err);
  process.exit(1);
});

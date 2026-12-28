import bcrypt from 'bcryptjs';
import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { pool } from '../../db/pool.js';
import { requireAuth } from './auth.guard.js';
import { generateRefreshToken, hashToken, signAccessToken } from './jwt.js';
import { triggerBotCase } from '../internal/bot.trigger.js';

const registerSchema = z
  .object({
    email: z.string().email().optional(),
    phone: z.string().min(6).optional(),
    displayName: z.string().min(1).max(80),
    password: z.string().min(8).max(128),
  })
  .refine((d) => Boolean(d.email || d.phone), {
    message: 'Either email or phone is required',
  });

const loginSchema = z
  .object({
    email: z.string().email().optional(),
    phone: z.string().min(6).optional(),
    password: z.string().min(1),
  })
  .refine((d) => Boolean(d.email || d.phone), {
    message: 'Either email or phone is required',
  });

const refreshSchema = z.object({
  refreshToken: z.string().min(16),
});

const deviceSchema = z.object({
  platform: z.enum(['ios', 'android', 'web']),
  pushToken: z.string().min(8),
});

export async function authRoutes(app: FastifyInstance) {
  app.post('/auth/register', async (request, reply) => {
    const parsed = registerSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: parsed.error.flatten() });
    }
    const { email, phone, displayName, password } = parsed.data;
    const passwordHash = await bcrypt.hash(password, 10);

    try {
      const result = await pool.query(
        `INSERT INTO users (email, phone, display_name, password_hash)
         VALUES ($1, $2, $3, $4)
         RETURNING id, email, phone, display_name, created_at`,
        [email ?? null, phone ?? null, displayName, passwordHash],
      );
      const user = result.rows[0];
      const accessToken = signAccessToken({ sub: user.id, displayName: user.display_name });
      const { raw: refreshToken, hash } = generateRefreshToken();

      await pool.query(
        `INSERT INTO refresh_tokens (user_id, token_hash, expires_at)
         VALUES ($1, $2, NOW() + INTERVAL '30 days')`,
        [user.id, hash],
      );

      return reply.code(201).send({
        user: {
          id: user.id,
          email: user.email,
          phone: user.phone,
          displayName: user.display_name,
        },
        accessToken,
        refreshToken,
      });
    } catch (err: unknown) {
      const pgErr = err as { code?: string };
      if (pgErr.code === '23505') {
        return reply.code(409).send({ error: 'Account already exists' });
      }
      throw err;
    }
  });

  app.post('/auth/login', async (request, reply) => {
    const parsed = loginSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: parsed.error.flatten() });
    }
    const { email, phone, password } = parsed.data;

    const result = await pool.query(
      `SELECT id, email, phone, display_name, password_hash
       FROM users
       WHERE ($1::text IS NOT NULL AND email = $1)
          OR ($2::text IS NOT NULL AND phone = $2)
       LIMIT 1`,
      [email ?? null, phone ?? null],
    );

    const user = result.rows[0];
    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
      await pool.query(
        `INSERT INTO login_events (user_id, email, ip, user_agent, status) VALUES ($1, $2, $3, $4, 'failed')`,
        [user?.id ?? null, email ?? phone ?? null, request.ip, request.headers['user-agent'] ?? null],
      );
      if (user) {
        const failRes = await pool.query(
          `SELECT COUNT(*)::int AS c FROM login_events WHERE user_id = $1 AND status = 'failed' AND created_at > NOW() - INTERVAL '10 minutes'`,
          [user.id],
        );
        if (failRes.rows[0].c >= 5) {
          await triggerBotCase({
            userId: user.id,
            product: 'Auth',
            tower: 'Trust & Safety',
            queue: 'High Priority',
            alertId: 'ALT-BRUTE-01',
            alertFor: '5+ failed logins in 10m',
            title: 'Suspicious Brute-Force Login Activity',
            reason: `Detected ${failRes.rows[0].c} failed login attempts from IP ${request.ip}`,
            priority: 'high',
          });
        }
      }
      return reply.code(401).send({ error: 'Invalid credentials' });
    }

    const accessToken = signAccessToken({ sub: user.id, displayName: user.display_name });
    const { raw: refreshToken, hash } = generateRefreshToken();

    await pool.query(
      `INSERT INTO refresh_tokens (user_id, token_hash, expires_at)
       VALUES ($1, $2, NOW() + INTERVAL '30 days')`,
      [user.id, hash],
    );

    return reply.send({
      user: {
        id: user.id,
        email: user.email,
        phone: user.phone,
        displayName: user.display_name,
      },
      accessToken,
      refreshToken,
    });
  });

  app.post('/auth/refresh', async (request, reply) => {
    const parsed = refreshSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: parsed.error.flatten() });
    }
    const tokenHash = hashToken(parsed.data.refreshToken);

    const existing = await pool.query(
      `SELECT rt.id, rt.user_id, u.display_name
       FROM refresh_tokens rt
       JOIN users u ON u.id = rt.user_id
       WHERE rt.token_hash = $1
         AND rt.revoked_at IS NULL
         AND rt.expires_at > NOW()
       LIMIT 1`,
      [tokenHash],
    );

    const row = existing.rows[0];
    if (!row) {
      return reply.code(401).send({ error: 'Invalid or expired refresh token' });
    }

    await pool.query('UPDATE refresh_tokens SET revoked_at = NOW() WHERE id = $1', [row.id]);
    const accessToken = signAccessToken({ sub: row.user_id, displayName: row.display_name });
    const { raw: refreshToken, hash } = generateRefreshToken();

    await pool.query(
      `INSERT INTO refresh_tokens (user_id, token_hash, expires_at)
       VALUES ($1, $2, NOW() + INTERVAL '30 days')`,
      [row.user_id, hash],
    );

    return reply.send({ accessToken, refreshToken });
  });

  app.post('/auth/devices', { preHandler: [requireAuth] }, async (request, reply) => {
    const parsed = deviceSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: parsed.error.flatten() });
    }
    const userId = request.user!.sub;
    const { platform, pushToken } = parsed.data;

    await pool.query(
      `INSERT INTO devices (user_id, platform, push_token)
       VALUES ($1, $2, $3)
       ON CONFLICT (user_id, push_token) DO NOTHING`,
      [userId, platform, pushToken],
    );

    return reply.code(201).send({ ok: true });
  });

  app.get('/users/search', { preHandler: [requireAuth] }, async (request, reply) => {
    const q = ((request.query as { q?: string }).q ?? '').trim();
    if (!q) return reply.send({ items: [] });

    const userId = request.user!.sub;
    const result = await pool.query(
      `SELECT id, display_name, email
       FROM users
       WHERE id <> $1
         AND (display_name ILIKE $2 OR email ILIKE $2)
       ORDER BY display_name ASC
       LIMIT 20`,
      [userId, `%${q}%`],
    );
    return reply.send({ items: result.rows });
  });
}

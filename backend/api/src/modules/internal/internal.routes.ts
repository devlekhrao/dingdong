import type { FastifyInstance } from 'fastify';
import { pool } from '../../db/pool.js';
import { redis } from '../../redis/client.js';

export async function internalRoutes(app: FastifyInstance) {
  app.get('/internal/stats', async () => {
    const [users, posts, messages, dau, flagged, openCases, onlineKeys] = await Promise.all([
      pool.query('SELECT COUNT(*)::int AS c FROM users'),
      pool.query('SELECT COUNT(*)::int AS c FROM posts'),
      pool.query('SELECT COUNT(*)::int AS c FROM messages'),
      pool.query("SELECT COUNT(DISTINCT user_id)::int AS c FROM app_events WHERE created_at > NOW() - INTERVAL '24 hours'"),
      pool.query("SELECT COUNT(*)::int AS c FROM login_events WHERE status IN ('failed', 'flagged') AND created_at > NOW() - INTERVAL '24 hours'"),
      pool.query("SELECT COUNT(*)::int AS c FROM support_cases WHERE status <> 'resolved'"),
      redis.keys('presence:*'),
    ]);

    return {
      onlineNow: onlineKeys.length,
      dau24h: dau.rows[0].c,
      totalUsers: users.rows[0].c,
      totalPosts: posts.rows[0].c,
      totalMessages: messages.rows[0].c,
      flaggedLogins24h: flagged.rows[0].c,
      openCases: openCases.rows[0].c,
    };
  });

  app.get('/internal/users', async (request) => {
    const q = ((request.query as { q?: string }).q ?? '').trim();
    const res = await pool.query(
      `SELECT id, ref_id, display_name, email, is_suspended, created_at
       FROM users
       WHERE ($1 = '' OR display_name ILIKE $2 OR email ILIKE $2 OR id::text = $1 OR ref_id::text = $1)
       ORDER BY created_at DESC
       LIMIT 50`,
      [q, `%${q}%`],
    );
    return { items: res.rows };
  });

  app.get('/internal/users/:id/dossier', async (request, reply) => {
    const { id } = request.params as { id: string };
    const userRes = await pool.query(
      'SELECT id, ref_id, display_name, email, phone, bio, is_suspended, created_at FROM users WHERE id = $1',
      [id],
    );
    const user = userRes.rows[0];
    if (!user) return reply.code(404).send({ error: 'User not found' });

    const [followers, following, groups, logins, timeline, msgCount, cases] = await Promise.all([
      pool.query(
        `SELECT u.id, u.display_name, u.email FROM follows f JOIN users u ON u.id = f.follower_id WHERE f.following_id = $1 LIMIT 50`,
        [id],
      ),
      pool.query(
        `SELECT u.id, u.display_name, u.email FROM follows f JOIN users u ON u.id = f.following_id WHERE f.follower_id = $1 LIMIT 50`,
        [id],
      ),
      pool.query(
        `SELECT c.id, c.type, c.title,
                (SELECT COUNT(*)::int FROM conversation_members cm2 WHERE cm2.conversation_id = c.id) AS members_count
         FROM conversations c
         JOIN conversation_members cm ON cm.conversation_id = c.id
         WHERE cm.user_id = $1
         ORDER BY c.updated_at DESC
         LIMIT 30`,
        [id],
      ),
      pool.query(
        'SELECT id, ip, user_agent, status, created_at FROM login_events WHERE user_id = $1 ORDER BY created_at DESC LIMIT 30',
        [id],
      ),
      pool.query(
        'SELECT id, ref_id, kind, caption, created_at FROM posts WHERE user_id = $1 ORDER BY created_at DESC LIMIT 30',
        [id],
      ),
      pool.query('SELECT COUNT(*)::int AS c FROM messages WHERE sender_id = $1', [id]),
      pool.query('SELECT * FROM support_cases WHERE user_id = $1 ORDER BY created_at DESC', [id]),
    ]);

    return {
      user,
      analytics: {
        followersCount: followers.rows.length,
        followingCount: following.rows.length,
        postsCount: timeline.rows.length,
        messagesSent: msgCount.rows[0].c,
        groupsCount: groups.rows.length,
      },
      followers: followers.rows,
      following: following.rows,
      groups: groups.rows,
      logins: logins.rows,
      timeline: timeline.rows,
      cases: cases.rows,
    };
  });

  app.post('/internal/users/:id/suspend', async (request) => {
    const { id } = request.params as { id: string };
    await pool.query('UPDATE users SET is_suspended = TRUE WHERE id = $1', [id]);
    await pool.query('UPDATE refresh_tokens SET revoked_at = NOW() WHERE user_id = $1 AND revoked_at IS NULL', [id]);
    await pool.query(
      `INSERT INTO internal_audit_logs (target_user_id, action, details, reversible) VALUES ($1, 'suspend', 'Account suspended', TRUE)`,
      [id],
    );
    return { ok: true };
  });

  app.post('/internal/users/:id/unsuspend', async (request) => {
    const { id } = request.params as { id: string };
    await pool.query('UPDATE users SET is_suspended = FALSE WHERE id = $1', [id]);
    await pool.query(
      `INSERT INTO internal_audit_logs (target_user_id, action, details, reversible) VALUES ($1, 'unsuspend', 'Account unsuspended', TRUE)`,
      [id],
    );
    return { ok: true };
  });

  app.post('/internal/users/:id/disable', async (request) => {
    const { id } = request.params as { id: string };
    await pool.query('UPDATE users SET is_disabled = TRUE WHERE id = $1', [id]);
    await pool.query('UPDATE refresh_tokens SET revoked_at = NOW() WHERE user_id = $1 AND revoked_at IS NULL', [id]);
    await pool.query(
      `INSERT INTO internal_audit_logs (target_user_id, action, details, reversible) VALUES ($1, 'disable', 'Account disabled', TRUE)`,
      [id],
    );
    return { ok: true };
  });

  app.post('/internal/users/:id/enable', async (request) => {
    const { id } = request.params as { id: string };
    await pool.query('UPDATE users SET is_disabled = FALSE WHERE id = $1', [id]);
    await pool.query(
      `INSERT INTO internal_audit_logs (target_user_id, action, details, reversible) VALUES ($1, 'enable', 'Account enabled', TRUE)`,
      [id],
    );
    return { ok: true };
  });

  app.post('/internal/users/:id/email', async (request, reply) => {
    const { id } = request.params as { id: string };
    const { subject, message } = request.body as { subject?: string; message?: string };
    if (!subject || !message) return reply.code(400).send({ error: 'subject and message required' });
    await pool.query(
      `INSERT INTO internal_audit_logs (target_user_id, action, details, reversible) VALUES ($1, 'send_email', $2, FALSE)`,
      [id, `Subject: ${subject} | ${message.slice(0, 120)}`],
    );
    return { ok: true };
  });

  app.get('/internal/audit', async () => {
    const res = await pool.query(
      `SELECT al.*, u.display_name, u.ref_id
       FROM internal_audit_logs al
       LEFT JOIN users u ON u.id = al.target_user_id
       ORDER BY al.created_at DESC
       LIMIT 100`,
    );
    return { items: res.rows };
  });

  app.post('/internal/audit/:id/reverse', async (request, reply) => {
    const { id } = request.params as { id: string };
    const res = await pool.query('SELECT * FROM internal_audit_logs WHERE id = $1', [id]);
    const log = res.rows[0];
    if (!log || !log.reversible || log.reversed_at) {
      return reply.code(400).send({ error: 'Action cannot be reversed' });
    }
    if (log.action === 'suspend') {
      await pool.query('UPDATE users SET is_suspended = FALSE WHERE id = $1', [log.target_user_id]);
    } else if (log.action === 'unsuspend') {
      await pool.query('UPDATE users SET is_suspended = TRUE WHERE id = $1', [log.target_user_id]);
    } else if (log.action === 'disable') {
      await pool.query('UPDATE users SET is_disabled = FALSE WHERE id = $1', [log.target_user_id]);
    } else if (log.action === 'enable') {
      await pool.query('UPDATE users SET is_disabled = TRUE WHERE id = $1', [log.target_user_id]);
    }
    await pool.query('UPDATE internal_audit_logs SET reversed_at = NOW() WHERE id = $1', [id]);
    await pool.query(
      `INSERT INTO internal_audit_logs (target_user_id, action, details, reversible) VALUES ($1, 'reverse', $2, FALSE)`,
      [log.target_user_id, `Reversed action: ${log.action} (${id.slice(0, 8)})`],
    );
    return { ok: true };
  });

  app.get('/internal/cases', async () => {
    const res = await pool.query(
      `SELECT sc.*, u.display_name, u.email
       FROM support_cases sc
       JOIN users u ON u.id = sc.user_id
       ORDER BY sc.created_at DESC
       LIMIT 100`,
    );
    return { items: res.rows };
  });

  app.post('/internal/cases', async (request, reply) => {
    const { userId, title, reason, priority, notes } = request.body as {
      userId: string;
      title: string;
      reason: string;
      priority?: string;
      notes?: string;
    };
    if (!userId || !title || !reason) {
      return reply.code(400).send({ error: 'userId, title, and reason are required' });
    }
    const res = await pool.query(
      `INSERT INTO support_cases (user_id, title, reason, priority, notes)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [userId, title, reason, priority ?? 'medium', notes ?? null],
    );
    return reply.code(201).send(res.rows[0]);
  });

  app.patch('/internal/cases/:id', async (request) => {
    const { id } = request.params as { id: string };
    const { status, notes } = request.body as { status?: string; notes?: string };
    const res = await pool.query(
      `UPDATE support_cases
       SET status = COALESCE($1, status),
           notes = COALESCE($2, notes),
           updated_at = NOW()
       WHERE id = $3
       RETURNING *`,
      [status ?? null, notes ?? null, id],
    );
    return res.rows[0];
  });

  app.get('/internal/rules', async () => {
    const res = await pool.query('SELECT * FROM alert_rules ORDER BY created_at DESC');
    return { items: res.rows };
  });

  app.post('/internal/rules', async (request, reply) => {
    const { name, product, metric, threshold, windowMinutes, severity } = request.body as {
      name: string;
      product: string;
      metric: string;
      threshold: number;
      windowMinutes?: number;
      severity?: string;
    };
    if (!name || !product || !metric || !threshold) {
      return reply.code(400).send({ error: 'name, product, metric, and threshold are required' });
    }
    const res = await pool.query(
      `INSERT INTO alert_rules (name, product, metric, threshold, window_minutes, severity)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [name, product, metric, threshold, windowMinutes ?? 10, severity ?? 'high'],
    );
    return reply.code(201).send(res.rows[0]);
  });

  app.get('/internal/rbac/roles', async () => {
    const res = await pool.query('SELECT * FROM rbac_roles ORDER BY name ASC');
    return { items: res.rows };
  });

  app.patch('/internal/rbac/roles/:name', async (request) => {
    const { name } = request.params as { name: string };
    const { permissions } = request.body as { permissions: string[] };
    const res = await pool.query(
      `UPDATE rbac_roles SET permissions = $1, updated_at = NOW() WHERE name = $2 RETURNING *`,
      [permissions, name],
    );
    return res.rows[0];
  });
}

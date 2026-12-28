import type { FastifyInstance } from 'fastify';
import { AccessToken } from 'livekit-server-sdk';
import { z } from 'zod';
import { config } from '../../config.js';
import { pool } from '../../db/pool.js';
import { requireAuth } from '../auth/auth.guard.js';

const createPostSchema = z.object({
  kind: z.enum(['post', 'reel']).default('post'),
  mediaKey: z.string().min(1),
  mediaMime: z.string().optional(),
  caption: z.string().max(2200).optional(),
});

const createStorySchema = z.object({
  mediaKey: z.string().min(1),
  mediaMime: z.string().optional(),
});

const commentSchema = z.object({
  body: z.string().min(1).max(1000),
});

const profileUpdateSchema = z.object({
  displayName: z.string().min(1).max(80).optional(),
  bio: z.string().max(300).optional(),
});

export async function socialRoutes(app: FastifyInstance) {
  app.addHook('preHandler', requireAuth);

  // Profile
  app.get('/profile/:id', async (request, reply) => {
    const { id } = request.params as { id: string };
    const me = request.user!.sub;
    const userRes = await pool.query(
      'SELECT id, display_name, email, bio, avatar_url, created_at FROM users WHERE id = $1',
      [id],
    );
    const user = userRes.rows[0];
    if (!user) return reply.code(404).send({ error: 'User not found' });

    const [followers, following, isFollowing, posts] = await Promise.all([
      pool.query('SELECT COUNT(*)::int AS c FROM follows WHERE following_id = $1', [id]),
      pool.query('SELECT COUNT(*)::int AS c FROM follows WHERE follower_id = $1', [id]),
      pool.query('SELECT 1 FROM follows WHERE follower_id = $1 AND following_id = $2', [me, id]),
      pool.query('SELECT * FROM posts WHERE user_id = $1 ORDER BY created_at DESC', [id]),
    ]);

    return reply.send({
      user,
      followersCount: followers.rows[0].c,
      followingCount: following.rows[0].c,
      isFollowing: Boolean(isFollowing.rowCount),
      posts: posts.rows,
    });
  });

  app.patch('/profile', async (request, reply) => {
    const parsed = profileUpdateSchema.safeParse(request.body);
    if (!parsed.success) return reply.code(400).send({ error: parsed.error.flatten() });
    const me = request.user!.sub;
    const { displayName, bio } = parsed.data;
    const res = await pool.query(
      `UPDATE users
       SET display_name = COALESCE($1, display_name),
           bio = COALESCE($2, bio),
           updated_at = NOW()
       WHERE id = $3
       RETURNING id, display_name, email, bio, avatar_url`,
      [displayName ?? null, bio ?? null, me],
    );
    return reply.send({ user: res.rows[0] });
  });

  // Follow / Unfollow
  app.post('/users/:id/follow', async (request, reply) => {
    const { id } = request.params as { id: string };
    const me = request.user!.sub;
    if (id === me) return reply.code(400).send({ error: 'Cannot follow yourself' });
    await pool.query(
      'INSERT INTO follows (follower_id, following_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
      [me, id],
    );
    await pool.query(
      `INSERT INTO notifications (user_id, actor_id, type) VALUES ($1, $2, 'follow')`,
      [id, me],
    );
    return reply.send({ ok: true });
  });

  app.delete('/users/:id/follow', async (request, reply) => {
    const { id } = request.params as { id: string };
    const me = request.user!.sub;
    await pool.query('DELETE FROM follows WHERE follower_id = $1 AND following_id = $2', [me, id]);
    return reply.send({ ok: true });
  });

  // Feed, Explore, Reels
  app.get('/feed', async (request, reply) => {
    const me = request.user!.sub;
    const kind = (request.query as { kind?: string }).kind;
    const res = await pool.query(
      `SELECT p.*, u.display_name AS author_name,
              (SELECT COUNT(*)::int FROM post_likes pl WHERE pl.post_id = p.id) AS likes_count,
              (SELECT COUNT(*)::int FROM post_comments pc WHERE pc.post_id = p.id) AS comments_count,
              EXISTS(SELECT 1 FROM post_likes pl WHERE pl.post_id = p.id AND pl.user_id = $1) AS liked_by_me,
              EXISTS(SELECT 1 FROM post_bookmarks pb WHERE pb.post_id = p.id AND pb.user_id = $1) AS bookmarked_by_me
       FROM posts p
       JOIN users u ON u.id = p.user_id
       WHERE ($2::text IS NULL OR p.kind = $2)
       ORDER BY p.created_at DESC
       LIMIT 50`,
      [me, kind ?? null],
    );
    return reply.send({ items: res.rows });
  });

  app.post('/posts', async (request, reply) => {
    const parsed = createPostSchema.safeParse(request.body);
    if (!parsed.success) return reply.code(400).send({ error: parsed.error.flatten() });
    const me = request.user!.sub;
    const { kind, mediaKey, mediaMime, caption } = parsed.data;
    const res = await pool.query(
      `INSERT INTO posts (user_id, kind, media_key, media_mime, caption)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [me, kind, mediaKey, mediaMime ?? null, caption ?? null],
    );
    return reply.code(201).send(res.rows[0]);
  });

  app.post('/posts/:id/like', async (request, reply) => {
    const { id } = request.params as { id: string };
    const me = request.user!.sub;
    const existing = await pool.query(
      'SELECT 1 FROM post_likes WHERE post_id = $1 AND user_id = $2',
      [id, me],
    );
    if (existing.rowCount) {
      await pool.query('DELETE FROM post_likes WHERE post_id = $1 AND user_id = $2', [id, me]);
      return reply.send({ liked: false });
    }
    await pool.query('INSERT INTO post_likes (post_id, user_id) VALUES ($1, $2)', [id, me]);
    const postRes = await pool.query('SELECT user_id FROM posts WHERE id = $1', [id]);
    const authorId = postRes.rows[0]?.user_id;
    if (authorId && authorId !== me) {
      await pool.query(
        `INSERT INTO notifications (user_id, actor_id, type, post_id) VALUES ($1, $2, 'like', $3)`,
        [authorId, me, id],
      );
    }
    return reply.send({ liked: true });
  });

  app.post('/posts/:id/bookmark', async (request, reply) => {
    const { id } = request.params as { id: string };
    const me = request.user!.sub;
    const existing = await pool.query(
      'SELECT 1 FROM post_bookmarks WHERE post_id = $1 AND user_id = $2',
      [id, me],
    );
    if (existing.rowCount) {
      await pool.query('DELETE FROM post_bookmarks WHERE post_id = $1 AND user_id = $2', [id, me]);
      return reply.send({ bookmarked: false });
    }
    await pool.query('INSERT INTO post_bookmarks (post_id, user_id) VALUES ($1, $2)', [id, me]);
    return reply.send({ bookmarked: true });
  });

  app.get('/posts/:id/comments', async (request, reply) => {
    const { id } = request.params as { id: string };
    const res = await pool.query(
      `SELECT pc.*, u.display_name AS author_name
       FROM post_comments pc
       JOIN users u ON u.id = pc.user_id
       WHERE pc.post_id = $1
       ORDER BY pc.created_at ASC`,
      [id],
    );
    return reply.send({ items: res.rows });
  });

  app.post('/posts/:id/comments', async (request, reply) => {
    const { id } = request.params as { id: string };
    const parsed = commentSchema.safeParse(request.body);
    if (!parsed.success) return reply.code(400).send({ error: parsed.error.flatten() });
    const me = request.user!.sub;
    const res = await pool.query(
      `INSERT INTO post_comments (post_id, user_id, body) VALUES ($1, $2, $3) RETURNING *`,
      [id, me, parsed.data.body],
    );
    const postRes = await pool.query('SELECT user_id FROM posts WHERE id = $1', [id]);
    const authorId = postRes.rows[0]?.user_id;
    if (authorId && authorId !== me) {
      await pool.query(
        `INSERT INTO notifications (user_id, actor_id, type, post_id) VALUES ($1, $2, 'comment', $3)`,
        [authorId, me, id],
      );
    }
    return reply.code(201).send(res.rows[0]);
  });

  // Stories (24h)
  app.get('/stories', async (_request, reply) => {
    const res = await pool.query(
      `SELECT s.*, u.display_name AS author_name,
              (SELECT COUNT(*)::int FROM story_views sv WHERE sv.story_id = s.id) AS views_count
       FROM stories s
       JOIN users u ON u.id = s.user_id
       WHERE s.expires_at > NOW()
       ORDER BY s.created_at DESC`,
    );
    return reply.send({ items: res.rows });
  });

  app.post('/stories', async (request, reply) => {
    const parsed = createStorySchema.safeParse(request.body);
    if (!parsed.success) return reply.code(400).send({ error: parsed.error.flatten() });
    const me = request.user!.sub;
    const res = await pool.query(
      `INSERT INTO stories (user_id, media_key, media_mime) VALUES ($1, $2, $3) RETURNING *`,
      [me, parsed.data.mediaKey, parsed.data.mediaMime ?? null],
    );
    return reply.code(201).send(res.rows[0]);
  });

  app.post('/stories/:id/view', async (request, reply) => {
    const { id } = request.params as { id: string };
    const me = request.user!.sub;
    await pool.query(
      'INSERT INTO story_views (story_id, user_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
      [id, me],
    );
    return reply.send({ ok: true });
  });

  // Notifications
  app.get('/notifications', async (request, reply) => {
    const me = request.user!.sub;
    const res = await pool.query(
      `SELECT n.*, u.display_name AS actor_name
       FROM notifications n
       JOIN users u ON u.id = n.actor_id
       WHERE n.user_id = $1
       ORDER BY n.created_at DESC
       LIMIT 50`,
      [me],
    );
    return reply.send({ items: res.rows });
  });

  // DM Notes (24h)
  app.get('/notes', async (_request, reply) => {
    const res = await pool.query(
      `SELECT dn.*, u.display_name
       FROM dm_notes dn
       JOIN users u ON u.id = dn.user_id
       WHERE dn.expires_at > NOW()
       ORDER BY dn.created_at DESC`,
    );
    return reply.send({ items: res.rows });
  });

  app.post('/notes', async (request, reply) => {
    const body = ((request.body as { body?: string }).body ?? '').trim();
    if (!body || body.length > 60) {
      return reply.code(400).send({ error: 'Note must be 1-60 characters' });
    }
    const me = request.user!.sub;
    const res = await pool.query(
      `INSERT INTO dm_notes (user_id, body, expires_at, created_at)
       VALUES ($1, $2, NOW() + INTERVAL '24 hours', NOW())
       ON CONFLICT (user_id)
       DO UPDATE SET body = EXCLUDED.body, expires_at = EXCLUDED.expires_at, created_at = NOW()
       RETURNING *`,
      [me, body],
    );
    return reply.send(res.rows[0]);
  });

  // Story Highlights
  app.get('/profile/:id/highlights', async (request, reply) => {
    const { id } = request.params as { id: string };
    const res = await pool.query(
      `SELECT sh.id, sh.title, COUNT(shi.story_id)::int AS stories_count
       FROM story_highlights sh
       LEFT JOIN story_highlight_items shi ON shi.highlight_id = sh.id
       WHERE sh.user_id = $1
       GROUP BY sh.id
       ORDER BY sh.created_at DESC`,
      [id],
    );
    return reply.send({ items: res.rows });
  });

  app.post('/highlights', async (request, reply) => {
    const { title, storyId } = request.body as { title?: string; storyId?: string };
    if (!title?.trim()) return reply.code(400).send({ error: 'Title required' });
    const me = request.user!.sub;
    const hRes = await pool.query(
      'INSERT INTO story_highlights (user_id, title) VALUES ($1, $2) RETURNING *',
      [me, title.trim()],
    );
    const highlight = hRes.rows[0];
    if (storyId) {
      await pool.query(
        'INSERT INTO story_highlight_items (highlight_id, story_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
        [highlight.id, storyId],
      );
    }
    return reply.code(201).send(highlight);
  });

  // Instagram Live
  app.get('/live', async (_request, reply) => {
    const res = await pool.query(
      `SELECT ls.*, u.display_name AS host_name
       FROM live_streams ls
       JOIN users u ON u.id = ls.host_id
       WHERE ls.is_live = TRUE
       ORDER BY ls.started_at DESC`,
    );
    return reply.send({ items: res.rows });
  });

  app.post('/live/start', async (request, reply) => {
    const title = ((request.body as { title?: string }).title ?? 'Live Stream').trim();
    const me = request.user!.sub;
    const displayName = request.user!.displayName;
    const roomName = `live-${me}-${Date.now()}`;
    const res = await pool.query(
      `INSERT INTO live_streams (host_id, title, room_name) VALUES ($1, $2, $3) RETURNING *`,
      [me, title, roomName],
    );
    const stream = res.rows[0];
    const at = new AccessToken(config.LIVEKIT_API_KEY, config.LIVEKIT_API_SECRET, {
      identity: me,
      name: displayName,
      ttl: '2h',
    });
    at.addGrant({ roomJoin: true, room: roomName, canPublish: true, canSubscribe: true });
    return reply.code(201).send({ stream, url: config.LIVEKIT_URL, token: await at.toJwt() });
  });

  app.post('/live/:id/join', async (request, reply) => {
    const { id } = request.params as { id: string };
    const me = request.user!.sub;
    const displayName = request.user!.displayName;
    const sRes = await pool.query('SELECT * FROM live_streams WHERE id = $1 AND is_live = TRUE', [id]);
    const stream = sRes.rows[0];
    if (!stream) return reply.code(404).send({ error: 'Live stream not found' });

    const at = new AccessToken(config.LIVEKIT_API_KEY, config.LIVEKIT_API_SECRET, {
      identity: me,
      name: displayName,
      ttl: '2h',
    });
    at.addGrant({ roomJoin: true, room: stream.room_name, canPublish: false, canSubscribe: true });
    return reply.send({ stream, url: config.LIVEKIT_URL, token: await at.toJwt() });
  });

  app.post('/live/:id/end', async (request, reply) => {
    const { id } = request.params as { id: string };
    const me = request.user!.sub;
    await pool.query(
      'UPDATE live_streams SET is_live = FALSE, ended_at = NOW() WHERE id = $1 AND host_id = $2',
      [id, me],
    );
    return reply.send({ ok: true });
  });

  app.get('/live/:id/comments', async (request, reply) => {
    const { id } = request.params as { id: string };
    const res = await pool.query(
      `SELECT lc.*, u.display_name AS author_name
       FROM live_comments lc
       JOIN users u ON u.id = lc.user_id
       WHERE lc.stream_id = $1
       ORDER BY lc.created_at DESC
       LIMIT 50`,
      [id],
    );
    return reply.send({ items: res.rows.reverse() });
  });

  app.post('/live/:id/comments', async (request, reply) => {
    const { id } = request.params as { id: string };
    const body = ((request.body as { body?: string }).body ?? '').trim();
    if (!body) return reply.code(400).send({ error: 'Comment required' });
    const me = request.user!.sub;
    const res = await pool.query(
      'INSERT INTO live_comments (stream_id, user_id, body) VALUES ($1, $2, $3) RETURNING *',
      [id, me, body],
    );
    return reply.code(201).send(res.rows[0]);
  });
}

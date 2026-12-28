import crypto from 'node:crypto';
import { GetObjectCommand, PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { config } from '../../config.js';
import { requireAuth } from '../auth/auth.guard.js';

const s3 = new S3Client({
  endpoint: config.S3_ENDPOINT,
  region: config.S3_REGION,
  forcePathStyle: config.S3_FORCE_PATH_STYLE,
  credentials: {
    accessKeyId: config.S3_ACCESS_KEY,
    secretAccessKey: config.S3_SECRET_KEY,
  },
});

const presignSchema = z.object({
  contentType: z.string().min(3).max(128),
  ext: z.string().min(1).max(10).default('bin'),
});

export async function mediaRoutes(app: FastifyInstance) {
  app.addHook('preHandler', requireAuth);

  app.post('/media/presign', async (request, reply) => {
    const parsed = presignSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: parsed.error.flatten() });
    }
    const userId = request.user!.sub;
    const key = `uploads/${userId}/${crypto.randomUUID()}.${parsed.data.ext}`;

    const command = new PutObjectCommand({
      Bucket: config.S3_BUCKET,
      Key: key,
      ContentType: parsed.data.contentType,
    });

    const uploadUrl = await getSignedUrl(s3, command, { expiresIn: 300 });
    return reply.send({ key, uploadUrl, expiresInSeconds: 300 });
  });

  app.get('/media/download', async (request, reply) => {
    const key = (request.query as { key?: string }).key;
    if (!key) {
      return reply.code(400).send({ error: 'Missing key' });
    }
    const command = new GetObjectCommand({
      Bucket: config.S3_BUCKET,
      Key: key,
    });
    const url = await getSignedUrl(s3, command, { expiresIn: 3600 });
    return reply.send({ url });
  });
}

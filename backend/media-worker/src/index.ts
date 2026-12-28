import 'dotenv/config';
import { execFile } from 'node:child_process';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';
import { GetObjectCommand, PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { Redis } from 'ioredis';
import { Pool } from 'pg';

const execFileAsync = promisify(execFile);

const redis = new Redis(process.env.REDIS_URL ?? 'redis://localhost:6379');
const pool = new Pool({
  connectionString: process.env.DATABASE_URL ?? 'postgres://dingdong:dingdong@localhost:54321/dingdong',
});

const s3 = new S3Client({
  endpoint: process.env.S3_ENDPOINT ?? 'http://localhost:9000',
  region: process.env.S3_REGION ?? 'us-east-1',
  forcePathStyle: true,
  credentials: {
    accessKeyId: process.env.S3_ACCESS_KEY ?? 'minioadmin',
    secretAccessKey: process.env.S3_SECRET_KEY ?? 'minioadmin',
  },
});

const bucket = process.env.S3_BUCKET ?? 'dingdong-media';

async function processJob(job: { messageId: string; mediaKey: string; kind: 'image' | 'video' }) {
  const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'dingdong-media-'));
  const inputPath = path.join(tmpDir, 'input');
  const thumbPath = path.join(tmpDir, 'thumb.webp');

  try {
    const obj = await s3.send(new GetObjectCommand({ Bucket: bucket, Key: job.mediaKey }));
    const bytes = await obj.Body?.transformToByteArray();
    if (!bytes) return;
    await fs.writeFile(inputPath, bytes);

    // Generate thumbnail using ffmpeg
    await execFileAsync('ffmpeg', [
      '-y',
      '-i',
      inputPath,
      '-vf',
      'scale=480:-1',
      '-vframes',
      '1',
      thumbPath,
    ]);

    const thumbKey = `${job.mediaKey}.thumb.webp`;
    const thumbBytes = await fs.readFile(thumbPath);
    await s3.send(
      new PutObjectCommand({
        Bucket: bucket,
        Key: thumbKey,
        Body: thumbBytes,
        ContentType: 'image/webp',
      }),
    );

    await pool.query('UPDATE messages SET media_thumb_key = $1 WHERE id = $2', [
      thumbKey,
      job.messageId,
    ]);
    console.log(`[media-worker] Processed ${job.mediaKey} -> ${thumbKey}`);
  } finally {
    await fs.rm(tmpDir, { recursive: true, force: true });
  }
}

async function main() {
  console.log('[media-worker] Listening on media:jobs...');
  while (true) {
    const item = await redis.blpop('media:jobs', 5);
    if (!item) continue;
    try {
      const job = JSON.parse(item[1]) as { messageId: string; mediaKey: string; kind: 'image' | 'video' };
      await processJob(job);
    } catch (err) {
      console.error('[media-worker] Job failed:', err);
    }
  }
}

main().catch((err) => {
  console.error('[media-worker] Fatal error:', err);
  process.exit(1);
});

import crypto from 'node:crypto';
import cors from '@fastify/cors';
import Fastify from 'fastify';

interface Article {
  docId: string;
  slug: string;
  category: string;
  title: string;
  body: string[];
  updatedAt: string;
}

function generateDocId(): string {
  // 15-digit non-sequential random numeric ID
  const n = crypto.randomInt(100_000_000_000_000, 999_999_999_999_999);
  return String(n);
}

const articles = new Map<string, Article>([
  [
    '574047304429005',
    {
      docId: '574047304429005',
      slug: 'contact-info',
      category: 'Manage your account',
      title: 'About why dingdong asks for your email address or mobile phone number',
      body: [
        'When you add an email address or mobile phone number to your dingdong account, dingdong may use them to help you log in, receive notifications or keep your account secure.',
        '• Helps you log in and reset forgotten passwords.',
        '• Sends security alerts and two-factor authentication codes.',
        '• Mobile phone numbers and email addresses are always private on your dingdong profile.',
      ],
      updatedAt: new Date().toISOString(),
    },
  ],
  [
    '839201948572103',
    {
      docId: '839201948572103',
      slug: 'privacy',
      category: 'Privacy and reporting',
      title: 'dingdong Privacy Policy',
      body: [
        'This Privacy Policy describes how dingdong (a product of BuildingIt) collects, uses, and protects your information.',
        '• View-once and TTL messages are automatically removed after expiry.',
      ],
      updatedAt: new Date().toISOString(),
    },
  ],
  [
    '492018475610294',
    {
      docId: '492018475610294',
      slug: 'terms',
      category: 'Terms and policies',
      title: 'dingdong Terms of Use',
      body: [
        'By creating a dingdong account, you agree to use the service respectfully and in compliance with applicable laws.',
      ],
      updatedAt: new Date().toISOString(),
    },
  ],
]);

const app = Fastify({ logger: true });
await app.register(cors, { origin: true });

app.get('/health', async () => ({ status: 'ok', service: 'help-center-api' }));

app.get('/articles', async () => ({
  items: Array.from(articles.values()),
}));

app.get('/articles/:docId', async (request, reply) => {
  const { docId } = request.params as { docId: string };
  const found = articles.get(docId);
  if (!found) return reply.code(404).send({ error: 'Article not found' });
  return found;
});

app.post('/articles', async (request, reply) => {
  const { slug, category, title, body } = request.body as Partial<Article>;
  if (!title || !category || !Array.isArray(body)) {
    return reply.code(400).send({ error: 'title, category, and body[] are required' });
  }
  const docId = generateDocId();
  const article: Article = {
    docId,
    slug: slug || title.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
    category,
    title,
    body,
    updatedAt: new Date().toISOString(),
  };
  articles.set(docId, article);
  return reply.code(201).send(article);
});

const port = Number(process.env.PORT ?? 4000);
await app.listen({ port, host: '0.0.0.0' });

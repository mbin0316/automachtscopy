import { Router } from 'express';
import { z } from 'zod';
import { BLOG_PAGE_SIZE, blogListSchema, blogPostSchema, blogSlugSchema, blogSummarySchema, type BlogList, type BlogPost } from '../shared/blogSchema';

const imageProjection = '{"url": asset->url, "alt": coalesce(alt, ""), caption}';
const summaryProjection = `"id": _id, "slug": slug.current, title, excerpt, publishedAt,
  "author": coalesce(author, "FoundryOps"), "category": coalesce(category, "insight"),
  "coverImage": select(defined(coverImage.asset) => coverImage${imageProjection}, null)`;
const publishedFilter = `_type == "post" && !(_id in path("drafts.**")) && !(_id in path("versions.**"))
  && defined(slug.current) && defined(publishedAt) && dateTime(publishedAt) <= dateTime(now())`;

export interface BlogSource {
  list(offset?: number): Promise<BlogList>;
  get(slug: string): Promise<BlogPost | null>;
  sitemap(): Promise<{ slug: string }[]>;
}

export function createSanityBlogSource(options: {
  projectId?: string; dataset?: string; fetch?: typeof fetch; now?: () => number;
} = {}): BlogSource {
  const projectId = options.projectId ?? process.env.SANITY_PROJECT_ID;
  const dataset = options.dataset ?? process.env.SANITY_DATASET ?? 'production';
  const configured = Boolean(projectId && /^[a-z0-9]+$/.test(projectId) && /^[a-zA-Z0-9_-]+$/.test(dataset));
  const request = options.fetch ?? fetch;
  const now = options.now ?? Date.now;
  const cache = new Map<string, { expires: number; result: unknown }>();
  const pending = new Map<string, Promise<unknown>>();

  async function query<T>(groq: string, schema: z.ZodType<T>, params: Record<string, string | number> = {}): Promise<T> {
    // Server-side requests need no token for the public dataset on Sanity Free.
    const url = new URL(`https://${projectId}.api.sanity.io/v2025-02-19/data/query/${dataset}`);
    url.searchParams.set('query', groq);
    url.searchParams.set('perspective', 'published');
    for (const [key, value] of Object.entries(params)) url.searchParams.set(`$${key}`, JSON.stringify(value));
    const key = url.href;
    const cached = cache.get(key);
    if (cached && cached.expires > now()) return schema.parse(cached.result);
    let task = pending.get(key);
    if (!task) {
      task = (async () => {
        const response = await request(url, { signal: AbortSignal.timeout(8_000) });
        if (!response.ok) throw new Error(`Sanity query failed (${response.status}).`);
        const payload = await response.json() as { result?: unknown };
        const result = schema.parse(payload.result);
        if (cache.size >= 64) cache.delete(cache.keys().next().value!);
        cache.set(key, { expires: now() + 60_000, result });
        return result;
      })().finally(() => { pending.delete(key); });
      pending.set(key, task);
    }
    return schema.parse(await task);
  }

  return {
    async list(offset = 0) {
      if (!configured) return { posts: [], hasMore: false };
      const posts = await query(`*[${publishedFilter}] | order(publishedAt desc, _id asc)[$start...$end]{${summaryProjection}}`,
        z.array(blogSummarySchema), { start: offset, end: offset + BLOG_PAGE_SIZE + 1 });
      return { posts: posts.slice(0, BLOG_PAGE_SIZE), hasMore: posts.length > BLOG_PAGE_SIZE };
    },
    async get(slug) {
      if (!configured || !blogSlugSchema.safeParse(slug).success) return null;
      return query(`*[${publishedFilter} && slug.current == $slug][0]{${summaryProjection},
        "body": body[]{..., _type == "image" => ${imageProjection}}}`, blogPostSchema.nullable(), { slug });
    },
    async sitemap() {
      if (!configured) return [];
      return query(`*[${publishedFilter}] | order(publishedAt desc){"slug": slug.current}`,
        z.array(z.object({ slug: blogSlugSchema })));
    },
  };
}

export function createBlogRouter(source: BlogSource): Router {
  const router = Router();
  router.get('/', async (request, response) => {
    const offset = z.coerce.number().int().min(0).max(10_000).safeParse(request.query.offset ?? 0);
    if (!offset.success) { response.status(400).json({ message: 'Invalid page.' }); return; }
    try {
      const result = blogListSchema.parse(await source.list(offset.data));
      response.set('Cache-Control', 'no-cache').json(result);
    } catch (error) {
      console.error('Blog list unavailable', error instanceof Error ? error.message : 'Unknown error');
      response.status(503).json({ message: 'Updates are temporarily unavailable. Please try again.' });
    }
  });
  router.get('/:slug', async (request, response) => {
    const slug = blogSlugSchema.safeParse(request.params.slug);
    if (!slug.success) { response.status(404).json({ message: 'Article not found.' }); return; }
    try {
      const post = await source.get(slug.data);
      if (!post) { response.status(404).json({ message: 'Article not found.' }); return; }
      response.set('Cache-Control', 'no-cache').json(blogPostSchema.parse(post));
    } catch (error) {
      console.error('Blog article unavailable', error instanceof Error ? error.message : 'Unknown error');
      response.status(503).json({ message: 'This article is temporarily unavailable. Please try again.' });
    }
  });
  return router;
}

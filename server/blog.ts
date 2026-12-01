import { Router } from 'express';
import { z } from 'zod';
import { blogListSchema, blogPostSchema, blogSlugSchema } from '../shared/blogSchema';
import { createSanityBlogSource as createSharedSanityBlogSource, type BlogSource } from '../shared/blogSource';

export type { BlogSource } from '../shared/blogSource';

export function createSanityBlogSource(options: Parameters<typeof createSharedSanityBlogSource>[0] = {}): BlogSource {
  return createSharedSanityBlogSource({
    ...options,
    projectId: options.projectId ?? process.env.SANITY_PROJECT_ID,
    dataset: options.dataset ?? process.env.SANITY_DATASET ?? 'production',
  });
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

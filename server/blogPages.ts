import type { Express } from 'express';
import { BLOG_PAGE_SIZE, blogSlugSchema } from '../shared/blogSchema';
import {
  httpsOrigin,
  parseBlogPage,
  renderBlogArticlePage,
  renderBlogDocument as renderSharedBlogDocument,
  renderBlogIndexPage,
  renderSitemap,
  type BlogDocumentOptions,
} from '../shared/blogRender';
import type { BlogSource } from './blog';

function canonicalOrigin(): string | undefined {
  return httpsOrigin(process.env.PUBLIC_ORIGIN);
}

export function renderBlogDocument(indexHtml: string, options: BlogDocumentOptions): string {
  return renderSharedBlogDocument(indexHtml, { ...options, origin: options.origin ?? canonicalOrigin() });
}

export function registerBlogPages(app: Express, source: BlogSource, readIndex: () => Promise<string>): void {
  app.get('/blog', async (request, response) => {
    try {
      const page = parseBlogPage(request.query.page);
      const list = await source.list((page - 1) * BLOG_PAGE_SIZE);
      const html = renderBlogIndexPage(await readIndex(), list, page, canonicalOrigin());
      response.set('Cache-Control', 'no-cache').type('html').send(html);
    } catch {
      response.status(503).set('Retry-After', '60').send('Updates are temporarily unavailable. Please try again.');
    }
  });

  app.get('/blog/:slug', async (request, response) => {
    try {
      const slug = blogSlugSchema.safeParse(request.params.slug);
      const post = slug.success ? await source.get(slug.data) : null;
      const html = renderBlogArticlePage(await readIndex(), post, canonicalOrigin());
      response.status(post ? 200 : 404).set('Cache-Control', 'no-cache').type('html').send(html);
    } catch {
      response.status(503).set('Retry-After', '60').send('This article is temporarily unavailable. Please try again.');
    }
  });

  app.get('/sitemap.xml', async (_request, response) => {
    const origin = canonicalOrigin();
    if (!origin) { response.status(503).send('Canonical site URL is not configured.'); return; }
    try {
      const posts = await source.sitemap();
      response.set('Cache-Control', 'no-cache').type('application/xml').send(renderSitemap(origin, posts));
    } catch { response.status(503).set('Retry-After', '60').send('Sitemap is temporarily unavailable.'); }
  });
}

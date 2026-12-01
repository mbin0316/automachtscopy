import type { Express } from 'express';
import { BLOG_PAGE_SIZE, blogSlugSchema, getBlogSections, getBlogReadingMinutes, safeBlogLink, type BlogPost, type BlogSummary } from '../shared/blogSchema';
import type { BlogSource } from './blog';
import { escapeHtml } from './app';

const escaped = escapeHtml;
function canonicalOrigin(): string | undefined {
  try {
    const url = new URL(process.env.PUBLIC_ORIGIN || '');
    return url.protocol === 'https:' ? url.origin : undefined;
  } catch { return undefined; }
}

// Semantic HTML is present before React mounts, for crawlers and sharing previews.
function renderBody(post: BlogPost): string {
  const sections = getBlogSections(post);
  return post.body.map(block => {
    if (block._type === 'image') return `<figure><img src="${escaped(block.url)}" alt="${escaped(block.alt)}">${block.caption ? `<figcaption>${escaped(block.caption)}</figcaption>` : ''}</figure>`;
    const content = block.children.map(span => {
      let text = escaped(span.text).replace(/\n/g, '<br>');
      for (const mark of span.marks) {
        if (['strong', 'em', 'code'].includes(mark)) text = `<${mark}>${text}</${mark}>`;
        else {
          const annotation = block.markDefs.find(definition => definition._key === mark);
          const href = annotation && safeBlogLink(annotation.href);
          if (href) text = `<a href="${escaped(href)}">${text}</a>`;
        }
      }
      return text;
    }).join('');
    if (block.listItem) {
      const tag = block.listItem === 'number' ? 'ol' : 'ul';
      return `<${tag}><li>${content}</li></${tag}>`;
    }
    const tag = block.style === 'normal' ? 'p' : block.style;
    const section = sections.find(section => section.key === block._key);
    return `<${tag}${section ? ` id="${section.id}"` : ''}>${content}</${tag}>`;
  }).join('');
}

function imageHtml(post: BlogSummary): string {
  return post.coverImage ? `<figure class="fo-blog-article__cover"><img src="${escaped(post.coverImage.url)}" alt="${escaped(post.coverImage.alt)}">${post.coverImage.caption ? `<figcaption>${escaped(post.coverImage.caption)}</figcaption>` : ''}</figure>` : '';
}

export function renderBlogDocument(indexHtml: string, options: {
  title: string; description: string; content: string; path: string; post?: BlogPost; noIndex?: boolean;
}): string {
  const title = `${options.title} | FoundryOps`;
  const origin = canonicalOrigin();
  let html = indexHtml
    .replace(/<title>.*?<\/title>/s, () => `<title>${escaped(title)}</title>`)
    .replace(/<meta name="description" content="[^"]*"\s*\/>/, () => `<meta name="description" content="${escaped(options.description)}" />`)
    .replace(/<meta property="og:title" content="[^"]*"\s*\/>/, () => `<meta property="og:title" content="${escaped(title)}" />`)
    .replace(/<meta property="og:description" content="[^"]*"\s*\/>/, () => `<meta property="og:description" content="${escaped(options.description)}" />`)
    .replace('content="website"', `content="${options.post ? 'article' : 'website'}"`)
    .replace('<div id="root"></div>', () => `<div id="root">${options.content}</div>`);
  const extra = [
    ...(origin ? [`<link rel="canonical" href="${escaped(origin + options.path)}">`, `<meta property="og:url" content="${escaped(origin + options.path)}">`] : []),
    ...(options.post?.coverImage ? [`<meta property="og:image" content="${escaped(options.post.coverImage.url)}">`] : []),
    ...(options.post ? [`<meta property="article:published_time" content="${escaped(options.post.publishedAt)}">`] : []),
    ...(options.noIndex ? ['<meta name="robots" content="noindex">'] : []),
  ].join('\n');
  html = html.replace('</head>', () => `${extra}\n</head>`);
  return html;
}

export function registerBlogPages(app: Express, source: BlogSource, readIndex: () => Promise<string>): void {
  app.get('/blog', async (request, response) => {
    try {
      const rawPage = Number(request.query.page ?? 1);
      const page = Number.isSafeInteger(rawPage) && rawPage > 0 && rawPage <= 834 ? rawPage : 1;
      const { posts, hasMore } = await source.list((page - 1) * BLOG_PAGE_SIZE);
      const articles = posts.map(post => `<article class="fo-blog-story"><a class="fo-blog-story__link ${post.coverImage ? 'has-cover' : ''}" href="/blog/${escaped(post.slug)}"><div class="fo-blog-story__body"><time class="fo-blog-meta" datetime="${escaped(post.publishedAt)}">${escaped(post.publishedAt.slice(0, 10))}</time><h3>${escaped(post.title)}</h3><p>${escaped(post.excerpt)}</p><div class="fo-blog-story__end"><span>By ${escaped(post.author)}</span><span>Read story →</span></div></div>${post.coverImage ? `<img class="fo-blog-story__cover" src="${escaped(post.coverImage.url)}" alt="${escaped(post.coverImage.alt)}">` : ''}</a></article>`).join('');
      const pagination = `<nav class="fo-blog-pagination" aria-label="Blog pages">${page > 1 ? `<a href="/blog?page=${page - 1}">Newer posts</a> ` : ''}${hasMore ? `<a href="/blog?page=${page + 1}">Older posts</a>` : ''}</nav>`;
      const html = renderBlogDocument(await readIndex(), {
        title: 'Blog', description: 'Project updates and notes from the team.',
        path: page === 1 ? '/blog' : `/blog?page=${page}`,
        content: `<main id="main-content" class="am-page fo-blog fo-blog--index"><div class="fo-journal-wrap"><header class="fo-journal-masthead"><h1>Blog</h1><p>Project updates and notes from the team.</p></header><section class="fo-blog-list"><div class="fo-journal-section-head"><h2>Latest stories</h2></div>${articles || '<p>Our latest thinking, project notes, and company updates will appear here.</p>'}${pagination}</section></div></main>`,
      });
      response.set('Cache-Control', 'no-cache').type('html').send(html);
    } catch {
      response.status(503).set('Retry-After', '60').send('Updates are temporarily unavailable. Please try again.');
    }
  });

  app.get('/blog/:slug', async (request, response) => {
    try {
      const slug = blogSlugSchema.safeParse(request.params.slug);
      const post = slug.success ? await source.get(slug.data) : null;
      const contents = post ? getBlogSections(post).map(section => `<a href="#${section.id}">${escaped(section.title)}</a>`).join('') : '';
      const content = post
        ? `<main id="main-content" class="am-page fo-blog"><div class="fo-blog-layout"><aside class="fo-blog-sidebar"><a href="/blog" class="fo-blog-back">← All posts</a><details class="fo-blog-contents" open><summary>On this page</summary><nav class="fo-blog-toc" aria-label="On this page"><a href="#blog-introduction">Introduction</a>${contents}</nav></details></aside><article class="fo-blog-article"><header class="fo-blog-article__header"><time class="fo-blog-meta" datetime="${escaped(post.publishedAt)}">${escaped(post.publishedAt.slice(0, 10))}</time><h1>${escaped(post.title)}</h1><p class="fo-blog-deck">${escaped(post.excerpt)}</p><div class="fo-blog-byline"><span>By ${escaped(post.author)}</span><span>${getBlogReadingMinutes(post)} min read</span></div></header>${imageHtml(post)}<div class="fo-blog-prose" id="blog-introduction">${renderBody(post)}</div></article></div></main>`
        : '<main id="main-content" class="fo-blog"><div class="fo-journal-wrap fo-blog-state"><h1>Article not found.</h1><a href="/blog">Back to Blog</a></div></main>';
      const html = renderBlogDocument(await readIndex(), {
        title: post?.title ?? 'Article not found', description: post?.excerpt ?? 'This article is no longer available.',
        content, path: `/blog/${post?.slug ?? ''}`, post: post ?? undefined, noIndex: !post,
      });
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
      const paths = ['/', '/services', '/approach', '/works', '/contact', '/blog', ...posts.map(post => `/blog/${post.slug}`)];
      response.set('Cache-Control', 'no-cache').type('application/xml').send(
        `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${paths.map(path => `<url><loc>${escaped(origin + path)}</loc></url>`).join('')}</urlset>`,
      );
    } catch { response.status(503).set('Retry-After', '60').send('Sitemap is temporarily unavailable.'); }
  });
}

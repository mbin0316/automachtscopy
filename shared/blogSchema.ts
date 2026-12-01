import { z } from 'zod';

export const BLOG_PAGE_SIZE = 12;

export const blogSlugSchema = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(96);
export const blogImageSchema = z.object({
  url: z.string().url().refine(value => {
    const url = new URL(value);
    return url.protocol === 'https:' && url.hostname === 'cdn.sanity.io';
  }),
  alt: z.string(),
  caption: z.string().nullish().transform(value => value ?? undefined),
});
const spanSchema = z.object({
  _type: z.literal('span'), _key: z.string(), text: z.string(), marks: z.array(z.string()).default([]),
});
const textBlockSchema = z.object({
  _type: z.literal('block'), _key: z.string(),
  style: z.enum(['normal', 'h2', 'h3', 'blockquote']).default('normal'),
  children: z.array(spanSchema),
  markDefs: z.array(z.object({ _type: z.literal('link'), _key: z.string(), href: z.string() })).default([]),
  listItem: z.enum(['bullet', 'number']).optional(), level: z.number().int().min(1).optional(),
});
export const blogSummarySchema = z.object({
  id: z.string(), slug: blogSlugSchema, title: z.string(), excerpt: z.string(),
  publishedAt: z.iso.datetime({ offset: true }), author: z.string(),
  category: z.enum(['insight', 'update']), coverImage: blogImageSchema.nullable(),
});
export const blogPostSchema = blogSummarySchema.extend({
  body: z.array(z.union([textBlockSchema, blogImageSchema.extend({ _type: z.literal('image'), _key: z.string() })])),
});
export const blogListSchema = z.object({ posts: z.array(blogSummarySchema), hasMore: z.boolean() });
export type BlogSummary = z.infer<typeof blogSummarySchema>;
export type BlogPost = z.infer<typeof blogPostSchema>;
export type BlogList = z.infer<typeof blogListSchema>;

export function getBlogSections(post: BlogPost) {
  return post.body.flatMap((block, index) => block._type === 'block' && !block.listItem && (block.style === 'h2' || block.style === 'h3')
    ? [{ key: block._key, id: `blog-section-${index}`, title: block.children.map(span => span.text).join(''), level: block.style }]
    : []);
}

export function getBlogReadingMinutes(post: BlogPost): number {
  const text = post.body.filter(block => block._type === 'block').flatMap(block => block.children.map(span => span.text)).join(' ');
  return Math.max(1, Math.ceil(text.trim().split(/\s+/).filter(Boolean).length / 200));
}

// CMS-authored links must never become executable URLs in the browser.
export function safeBlogLink(value: string): string | undefined {
  if ([...value].some(character => character.charCodeAt(0) < 32 || character.charCodeAt(0) === 127)) return undefined;
  if (value.startsWith('/') && !value.startsWith('//') && !value.includes('\\')) return value;
  try {
    const url = new URL(value);
    return ['https:', 'http:', 'mailto:'].includes(url.protocol) ? url.href : undefined;
  } catch { return undefined; }
}

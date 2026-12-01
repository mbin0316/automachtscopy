import assert from 'node:assert/strict';
import { type Server } from 'node:http';
import { afterEach, test } from 'node:test';
import { createApp } from './app';
import { createSanityBlogSource, type BlogSource } from './blog';
import { registerBlogPages, renderBlogDocument } from './blogPages';
import { blogPostSchema, safeBlogLink, type BlogPost } from '../shared/blogSchema';

const post: BlogPost = {
  id: 'post-1', slug: 'first-update', title: 'Our first update', excerpt: 'A note from the FoundryOps team.',
  author: 'FoundryOps', category: 'update', publishedAt: '2026-09-01T00:00:00.000Z', coverImage: null,
  body: [{ _type: 'block', _key: 'paragraph', style: 'normal', markDefs: [], children: [{ _type: 'span', _key: 'text', text: 'Hello, readers.', marks: [] }] }],
};
const source: BlogSource = {
  list: async () => ({ posts: [post], hasMore: false }),
  get: async slug => slug === post.slug ? post : null,
  sitemap: async () => [{ slug: post.slug }],
};
const index = '<html><head><title>FoundryOps</title><meta name="description" content="Default" /><meta property="og:title" content="Default" /><meta property="og:description" content="Default" /><meta property="og:type" content="website" /></head><body><div id="root"></div></body></html>';
const servers: Server[] = [];
afterEach(async () => {
  await Promise.all(servers.splice(0).map(server => new Promise<void>((resolve, reject) => server.close(error => error ? reject(error) : resolve()))));
});
async function start(blogSource: BlogSource = source): Promise<string> {
  const app = createApp({ blogSource, enforceHttps: false });
  registerBlogPages(app, blogSource, async () => index);
  const server = app.listen(0, '127.0.0.1');
  servers.push(server);
  await new Promise<void>(resolve => server.once('listening', resolve));
  const address = server.address();
  assert.ok(address && typeof address !== 'string');
  return `http://127.0.0.1:${address.port}`;
}

test('unconfigured blog has no network calls and returns a valid empty state', async () => {
  const empty = createSanityBlogSource({ projectId: '', fetch: async () => { throw new Error('Unexpected request'); } });
  assert.deepEqual(await empty.list(), { posts: [], hasMore: false });
  assert.equal(await empty.get('first-update'), null);
});

test('queries only published, non-future posts, parameterises slugs, and bounds pagination', async () => {
  const urls: URL[] = [];
  const cms = createSanityBlogSource({ projectId: 'example1', fetch: async input => {
    const url = new URL(String(input)); urls.push(url);
    const isArticle = url.searchParams.has('$slug');
    return Response.json({ result: isArticle ? post : Array.from({ length: 13 }, (_, index) => ({ ...post, id: `post-${index}` })) });
  } });
  const list = await cms.list(12);
  assert.equal(list.posts.length, 12); assert.equal(list.hasMore, true);
  assert.equal(urls[0].searchParams.get('$start'), '12');
  assert.equal(urls[0].searchParams.get('$end'), '25');
  await cms.get(post.slug);
  assert.equal(urls[1].searchParams.get('$slug'), JSON.stringify(post.slug));
  for (const url of urls) {
    assert.equal(url.searchParams.get('perspective'), 'published');
    assert.match(url.searchParams.get('query')!, /drafts\.\*\*/);
    assert.match(url.searchParams.get('query')!, /versions\.\*\*/);
    assert.match(url.searchParams.get('query')!, /dateTime\(publishedAt\) <= dateTime\(now\(\)\)/);
  }
  assert.equal(await cms.get('bad"slug'), null); assert.equal(urls.length, 2);
});

test('coalesces concurrent CMS requests and refreshes published content after one minute', async () => {
  let requests = 0; let time = 0;
  const cms = createSanityBlogSource({ projectId: 'example1', now: () => time, fetch: async () => {
    requests++; return Response.json({ result: post });
  } });
  await Promise.all([cms.get(post.slug), cms.get(post.slug)]);
  assert.equal(requests, 1);
  time = 59_999; await cms.get(post.slug); assert.equal(requests, 1);
  time = 60_001; await cms.get(post.slug); assert.equal(requests, 2);
});

test('does not cache CMS failures', async () => {
  let requests = 0;
  const cms = createSanityBlogSource({ projectId: 'example1', fetch: async () => {
    requests++; return requests === 1 ? new Response('', { status: 500 }) : Response.json({ result: post });
  } });
  await assert.rejects(cms.get(post.slug));
  assert.equal((await cms.get(post.slug))?.title, post.title);
  assert.equal(requests, 2);
});

test('normalises missing image captions and rejects non-Sanity image URLs', () => {
  const image = { url: 'https://cdn.sanity.io/images/example1/production/asset.jpg', alt: 'A team', caption: null };
  assert.equal(blogPostSchema.parse({ ...post, coverImage: image }).coverImage?.caption, undefined);
  assert.equal(blogPostSchema.safeParse({ ...post, coverImage: { ...image, url: 'https://attacker.example/image.svg' } }).success, false);
});

test('blocks executable and protocol-relative links', () => {
  for (const link of ['javascript:alert(1)', 'data:text/html,test', '//attacker.example', '/\\attacker.example', '/\n/attacker.example']) assert.equal(safeBlogLink(link), undefined);
  assert.equal(safeBlogLink('/contact'), '/contact');
  assert.equal(safeBlogLink('https://example.com/'), 'https://example.com/');
});

test('blog API serves validated summaries and articles with usable error statuses', async () => {
  const base = await start();
  const list = await fetch(`${base}/api/blog`);
  assert.equal(list.status, 200);
  const data = await list.json() as { posts: Record<string, unknown>[] };
  assert.equal(data.posts[0].slug, post.slug); assert.equal(data.posts[0].body, undefined);
  assert.equal((await fetch(`${base}/api/blog/${post.slug}`)).status, 200);
  assert.equal((await fetch(`${base}/api/blog/missing`)).status, 404);
  assert.equal((await fetch(`${base}/api/blog?offset=-1`)).status, 400);
  assert.equal((await fetch(`${base}/api/blog?offset=1.5`)).status, 400);
  assert.match(list.headers.get('content-security-policy')!, /https:\/\/cdn\.sanity\.io/);
});

test('CMS outages return 503 without leaking internal errors', async () => {
  const base = await start({ ...source, list: async () => { throw new Error('Private upstream detail'); } });
  const response = await fetch(`${base}/api/blog`);
  assert.equal(response.status, 503); assert.doesNotMatch(await response.text(), /Private upstream detail/);
});

test('article HTML contains content and metadata before JavaScript and missing articles return 404', async () => {
  const base = await start();
  const response = await fetch(`${base}/blog/${post.slug}`);
  const html = await response.text();
  assert.equal(response.status, 200); assert.match(html, /Hello, readers\./);
  assert.match(html, /Our first update \| FoundryOps/); assert.match(html, /content="article"/);
  const missing = await fetch(`${base}/blog/missing`);
  assert.equal(missing.status, 404); assert.match(await missing.text(), /content="noindex"/);
  const list = await fetch(`${base}/blog`);
  assert.match(await list.text(), /href="\/blog\/first-update"/);
});

test('escapes article titles, descriptions, and replacement metacharacters', () => {
  const html = renderBlogDocument(index, { title: '<script>$&', description: '" onload="bad $\'', path: '/blog', content: '<main>Safe</main>' });
  assert.match(html, /&lt;script&gt;\$&amp;/);
  assert.doesNotMatch(html, /<script>/);
  assert.equal((html.match(/<body>/g) || []).length, 1);
  assert.match(html, /content="&quot; onload=&quot;bad/);
});

test('sitemap includes published article URLs using the configured HTTPS origin', async () => {
  const original = process.env.PUBLIC_ORIGIN;
  process.env.PUBLIC_ORIGIN = 'https://foundryops.my';
  try {
    const base = await start();
    const response = await fetch(`${base}/sitemap.xml`);
    assert.equal(response.status, 200);
    assert.match(await response.text(), /<loc>https:\/\/foundryops\.my\/blog\/first-update<\/loc>/);
  } finally {
    if (original === undefined) delete process.env.PUBLIC_ORIGIN; else process.env.PUBLIC_ORIGIN = original;
  }
});

import { EmailMessage } from 'cloudflare:email';
import { BLOG_PAGE_SIZE, blogListSchema, blogPostSchema, blogSlugSchema } from '../shared/blogSchema';
import { createSanityBlogSource, type BlogSource } from '../shared/blogSource';
import { httpsOrigin, parseBlogPage, renderBlogArticlePage, renderBlogIndexPage, renderSitemap } from '../shared/blogRender';
import { buildEmail, CONTACT_SUBJECT, CONTACT_TO, isOriginAllowed } from '../shared/contactEmail';
import { contactPayloadSchema, getContactFieldErrors, type ContactPayload } from '../shared/contactSchema';
import { securityHeaders } from './securityHeaders';

// Cloudflare Worker for foundryops.my. Static files come from the Vite build (see wrangler.jsonc);
// this script only runs for /api/*, /blog, /blog/* and /sitemap.xml.

export interface Env {
  ASSETS: Fetcher;
  CONTACT_EMAIL?: SendEmail;
  CONTACT_LIMITER?: RateLimit;
  SANITY_PROJECT_ID?: string;
  SANITY_DATASET?: string;
  PUBLIC_ORIGIN?: string;
  ALLOWED_ORIGINS?: string;
  MAIL_FROM?: string;
  CONTACT_TO?: string;
}

const MAX_CONTACT_BYTES = 20 * 1024;
const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '[::1]']);

function withHeaders(response: Response, extra: Record<string, string> = {}): Response {
  const headers = new Headers(response.headers);
  for (const [name, value] of Object.entries({ ...securityHeaders, ...extra })) headers.set(name, value);
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
}

function json(status: number, body: unknown, extra: Record<string, string> = {}): Response {
  return withHeaders(Response.json(body, { status }), { 'Cache-Control': 'no-store', ...extra });
}

function text(status: number, body: string, extra: Record<string, string> = {}): Response {
  return withHeaders(new Response(body, { status, headers: { 'Content-Type': 'text/plain; charset=utf-8' } }), extra);
}

function html(status: number, body: string): Response {
  return withHeaders(new Response(body, { status, headers: { 'Content-Type': 'text/html; charset=utf-8' } }), { 'Cache-Control': 'no-cache' });
}

function blogSource(env: Env): BlogSource {
  // One source per request: Workers must not share in-flight I/O between requests.
  return createSanityBlogSource({ projectId: env.SANITY_PROJECT_ID, dataset: env.SANITY_DATASET });
}

async function readIndex(request: Request, env: Env): Promise<string> {
  const response = await env.ASSETS.fetch(new Request(new URL('/', request.url)));
  if (!response.ok) throw new Error(`index.html unavailable (${response.status}).`);
  return response.text();
}

function safeDecode(value: string): string {
  try { return decodeURIComponent(value); } catch { return ''; }
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Unknown error';
}

async function handleBlogApi(request: Request, env: Env, url: URL): Promise<Response> {
  const source = blogSource(env);
  const slugPath = url.pathname.slice('/api/blog'.length).replace(/^\/+/, '').replace(/\/+$/, '');
  if (!slugPath) {
    const raw = url.searchParams.get('offset') ?? '0';
    const offset = Number(raw);
    if (!/^\d+$/.test(raw) || !Number.isSafeInteger(offset) || offset > 10_000) return json(400, { message: 'Invalid page.' });
    try {
      return json(200, blogListSchema.parse(await source.list(offset)), { 'Cache-Control': 'no-cache' });
    } catch (error) {
      console.error('Blog list unavailable', errorMessage(error));
      return json(503, { message: 'Updates are temporarily unavailable. Please try again.' });
    }
  }

  const slug = blogSlugSchema.safeParse(safeDecode(slugPath));
  if (!slug.success) return json(404, { message: 'Article not found.' });
  try {
    const post = await source.get(slug.data);
    if (!post) return json(404, { message: 'Article not found.' });
    return json(200, blogPostSchema.parse(post), { 'Cache-Control': 'no-cache' });
  } catch (error) {
    console.error('Blog article unavailable', errorMessage(error));
    return json(503, { message: 'This article is temporarily unavailable. Please try again.' });
  }
}

async function handleBlogPage(request: Request, env: Env, url: URL): Promise<Response> {
  const origin = httpsOrigin(env.PUBLIC_ORIGIN);
  const source = blogSource(env);
  const slugPath = url.pathname.slice('/blog'.length).replace(/^\/+/, '').replace(/\/+$/, '');

  if (!slugPath) {
    try {
      const page = parseBlogPage(url.searchParams.get('page') ?? undefined);
      const list = await source.list((page - 1) * BLOG_PAGE_SIZE);
      return html(200, renderBlogIndexPage(await readIndex(request, env), list, page, origin));
    } catch (error) {
      console.error('Blog page unavailable', errorMessage(error));
      return text(503, 'Updates are temporarily unavailable. Please try again.', { 'Retry-After': '60' });
    }
  }

  try {
    const slug = blogSlugSchema.safeParse(safeDecode(slugPath));
    const post = slug.success ? await source.get(slug.data) : null;
    return html(post ? 200 : 404, renderBlogArticlePage(await readIndex(request, env), post, origin));
  } catch (error) {
    console.error('Blog article page unavailable', errorMessage(error));
    return text(503, 'This article is temporarily unavailable. Please try again.', { 'Retry-After': '60' });
  }
}

async function handleSitemap(env: Env): Promise<Response> {
  const origin = httpsOrigin(env.PUBLIC_ORIGIN);
  if (!origin) return text(503, 'Canonical site URL is not configured.');
  try {
    const posts = await blogSource(env).sitemap();
    return withHeaders(new Response(renderSitemap(origin, posts), {
      headers: { 'Content-Type': 'application/xml; charset=utf-8' },
    }), { 'Cache-Control': 'no-cache' });
  } catch (error) {
    console.error('Sitemap unavailable', errorMessage(error));
    return text(503, 'Sitemap is temporarily unavailable.', { 'Retry-After': '60' });
  }
}

function base64Lines(value: string): string {
  const bytes = new TextEncoder().encode(value);
  let binary = '';
  for (let index = 0; index < bytes.length; index += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(index, index + 0x8000));
  }
  return (btoa(binary).match(/.{1,76}/g) ?? []).join('\r\n');
}

function singleLine(value: string): string {
  return value.replace(/[\r\n]+/g, ' ').trim();
}

export function buildMimeMessage(options: {
  from: string; to: string; replyTo: string; subject: string; text: string; html: string; messageId: string; date?: Date;
}): string {
  const boundary = `fo-${crypto.randomUUID()}`;
  return [
    `From: "FoundryOps Website" <${singleLine(options.from)}>`,
    `To: ${singleLine(options.to)}`,
    `Reply-To: ${singleLine(options.replyTo)}`,
    `Subject: ${singleLine(options.subject)}`,
    `Date: ${(options.date ?? new Date()).toUTCString()}`,
    `Message-ID: ${singleLine(options.messageId)}`,
    'MIME-Version: 1.0',
    `Content-Type: multipart/alternative; boundary="${boundary}"`,
    '',
    `--${boundary}`,
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: base64',
    '',
    base64Lines(options.text),
    `--${boundary}`,
    'Content-Type: text/html; charset=UTF-8',
    'Content-Transfer-Encoding: base64',
    '',
    base64Lines(options.html),
    `--${boundary}--`,
    '',
  ].join('\r\n');
}

async function sendContact(env: Env, contact: ContactPayload, requestId: string): Promise<void> {
  if (!env.CONTACT_EMAIL) throw new Error('CONTACT_EMAIL binding is not configured.');
  // MAIL_FROM may be a bare address or "Name <address>"; Email Routing needs the bare address.
  const configuredFrom = env.MAIL_FROM?.trim() || 'website@foundryops.my';
  const from = configuredFrom.match(/<([^<>\s]+@[^<>\s]+)>/)?.[1] ?? configuredFrom;
  const to = env.CONTACT_TO || CONTACT_TO;
  const content = buildEmail(contact);
  const domain = from.split('@')[1] || 'foundryops.my';
  const raw = buildMimeMessage({
    from, to, replyTo: contact.email, subject: CONTACT_SUBJECT,
    text: content.text, html: content.html, messageId: `<${requestId}@${domain}>`,
  });
  await env.CONTACT_EMAIL.send(new EmailMessage(from, to, raw));
}

async function handleContact(request: Request, env: Env, url: URL): Promise<Response> {
  const requestId = crypto.randomUUID();
  const ip = request.headers.get('CF-Connecting-IP') || 'unknown';

  if (env.CONTACT_LIMITER) {
    const { success } = await env.CONTACT_LIMITER.limit({ key: ip });
    if (!success) return json(429, { ok: false, message: 'Too many enquiries. Please wait before trying again.' });
  }

  const allowedOrigins = (env.ALLOWED_ORIGINS || env.PUBLIC_ORIGIN || '')
    .split(',').map(origin => origin.trim()).filter(Boolean);
  const origin = request.headers.get('Origin');
  if (!isOriginAllowed(origin, allowedOrigins, !LOCAL_HOSTS.has(url.hostname))) {
    console.warn('Contact enquiry rejected because its origin is not allowed', { requestId, origin });
    return json(403, { ok: false, message: 'This request origin is not allowed.' });
  }

  const declaredLength = Number(request.headers.get('Content-Length') || 0);
  if (declaredLength > MAX_CONTACT_BYTES) return json(413, { ok: false, message: 'The enquiry is too large to submit.' });
  const bodyText = await request.text();
  if (new TextEncoder().encode(bodyText).length > MAX_CONTACT_BYTES) {
    return json(413, { ok: false, message: 'The enquiry is too large to submit.' });
  }

  let body: unknown;
  try {
    body = JSON.parse(bodyText);
  } catch {
    return json(400, { ok: false, message: 'The request body is not valid JSON.' });
  }

  const honeypot = body && typeof body === 'object' ? (body as Record<string, unknown>).website : undefined;
  if (typeof honeypot === 'string' && honeypot.trim()) return json(200, { ok: true, requestId });

  const validation = contactPayloadSchema.safeParse(body);
  if (!validation.success) {
    return json(400, { ok: false, message: 'Please check the form and try again.', errors: getContactFieldErrors(validation.error) });
  }

  try {
    await sendContact(env, validation.data, requestId);
    console.info('Contact enquiry accepted for delivery', { requestId });
    return json(200, { ok: true, requestId });
  } catch (error) {
    console.error('Contact enquiry delivery failed', { requestId, message: errorMessage(error) });
    return json(503, { ok: false, message: 'We could not send your enquiry right now. Please try again or email us directly.' });
  }
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const { pathname } = url;
    const method = request.method;

    if (url.protocol === 'http:' && !LOCAL_HOSTS.has(url.hostname) && (method === 'GET' || method === 'HEAD')) {
      url.protocol = 'https:';
      return Response.redirect(url.toString(), 308);
    }

    if (pathname === '/api/health') return json(200, { ok: true });
    if (pathname === '/api/contact') {
      if (method !== 'POST') return json(405, { ok: false, message: 'Method not allowed.' }, { Allow: 'POST' });
      return handleContact(request, env, url);
    }
    if (pathname === '/api/blog' || pathname.startsWith('/api/blog/')) {
      if (method !== 'GET' && method !== 'HEAD') return json(405, { message: 'Method not allowed.' }, { Allow: 'GET, HEAD' });
      return handleBlogApi(request, env, url);
    }
    if (pathname.startsWith('/api/') || pathname === '/api') return json(404, { ok: false, message: 'API route not found.' });

    if (method === 'GET' || method === 'HEAD') {
      if (pathname === '/blog' || pathname === '/blog/' || pathname.startsWith('/blog/')) return handleBlogPage(request, env, url);
      if (pathname === '/sitemap.xml') return handleSitemap(env);
    }

    return env.ASSETS.fetch(request);
  },
} satisfies ExportedHandler<Env>;

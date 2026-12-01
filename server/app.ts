import { randomUUID } from 'node:crypto';
import { promises as dns } from 'node:dns';
import express, {
  type ErrorRequestHandler,
  type Express,
  type NextFunction,
  type Request,
  type RequestHandler,
  type Response,
} from 'express';
import { rateLimit } from 'express-rate-limit';
import helmet from 'helmet';
import nodemailer, { type Transporter } from 'nodemailer';
import { createBlogRouter, createSanityBlogSource, type BlogSource } from './blog';
import {
  contactPayloadSchema,
  getContactFieldErrors,
  type ContactFieldErrors,
  type ContactPayload,
} from '../shared/contactSchema';

export const CONTACT_TO = 'foundryops@protonmail.com';
export type { ContactPayload } from '../shared/contactSchema';

export interface DeliveryResult {
  messageId?: string;
  response?: string;
}

export type ValidationResult =
  | { contact: ContactPayload; errors: ContactFieldErrors; valid: true }
  | { errors: ContactFieldErrors; valid: false };

export interface RateLimiterOptions {
  windowMs?: number;
  max?: number;
}

export type SendContact = (contact: ContactPayload) => Promise<DeliveryResult>;

export interface CreateAppOptions {
  blogSource?: BlogSource;
  enforceHttps?: boolean;
  sendContact?: SendContact;
  rateLimiter?: RequestHandler;
  trustProxy?: boolean | number | string;
}

type AppError = Error & {
  body?: unknown;
  code?: string;
  requestId?: string;
  status?: number;
  type?: string;
};

let transporter: Transporter | undefined;

function clean(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

function positiveInteger(value: unknown, fallback: number): number {
  const parsed = Number(value);
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : fallback;
}

function getTrustProxySetting(isProduction: boolean): boolean | number | string {
  const configured = clean(process.env.TRUST_PROXY);
  if (!configured) return isProduction ? 1 : false;
  if (/^\d+$/.test(configured)) return Number(configured);
  if (configured === 'false') return false;
  return configured;
}

function getCanonicalHttpsOrigin(): string | undefined {
  const configured = clean(process.env.PUBLIC_ORIGIN);
  if (!configured) return undefined;
  try {
    const url = new URL(configured);
    return url.protocol === 'https:' ? url.origin : undefined;
  } catch {
    return undefined;
  }
}

function normaliseOrigin(value: string): URL | undefined {
  try {
    return new URL(value);
  } catch {
    return undefined;
  }
}

export function isOriginAllowed(
  origin: string | undefined,
  configuredOrigins: string[],
  isProduction = process.env.NODE_ENV === 'production',
): boolean {
  if (!origin) return true;

  const originUrl = normaliseOrigin(origin);
  if (!originUrl) return false;

  const allowed = configuredOrigins
    .map(normaliseOrigin)
    .filter((url): url is URL => Boolean(url))
    .some((url) => url.origin === originUrl.origin);
  if (allowed) return true;

  if (!isProduction) {
    return ['localhost', '127.0.0.1', '::1', '[::1]'].includes(originUrl.hostname);
  }

  return false;
}

function toRecord(value: unknown): Record<string, unknown> {
  return value !== null && typeof value === 'object' ? value as Record<string, unknown> : {};
}

function toAppError(error: unknown): AppError {
  if (error instanceof Error) return error as AppError;
  return Object.assign(new Error('Unknown backend error.'), { code: 'UNKNOWN_ERROR' });
}

export function validateContact(body: unknown): ValidationResult {
  const result = contactPayloadSchema.safeParse(body);
  if (!result.success) return { errors: getContactFieldErrors(result.error), valid: false };
  return { contact: result.data, errors: {}, valid: true };
}

export function escapeHtml(value: string): string {
  const replacements: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;',
  };
  return value.replace(/[&<>"']/g, (character) => replacements[character]);
}

export function buildEmail(contact: ContactPayload): { text: string; html: string } {
  const company = contact.business || 'Not provided';
  const text = [
    'New FoundryOps project enquiry',
    '',
    `Name: ${contact.name}`,
    `Company: ${company}`,
    `Email: ${contact.email}`,
    `Project type: ${contact.projectType}`,
    '',
    'Message:',
    contact.message,
  ].join('\n');

  const rows = [
    ['Name', contact.name],
    ['Company', company],
    ['Email', contact.email],
    ['Project type', contact.projectType],
  ].map(([label, value]) => `
    <tr>
      <th style="padding:10px 14px;text-align:left;vertical-align:top;border-bottom:1px solid #e5e7eb;color:#68707c;font-size:13px;">${escapeHtml(label)}</th>
      <td style="padding:10px 14px;border-bottom:1px solid #e5e7eb;color:#20242a;font-size:14px;">${escapeHtml(value)}</td>
    </tr>`).join('');

  const html = `
    <div style="font-family:Arial,sans-serif;max-width:680px;margin:0 auto;color:#20242a;">
      <div style="padding:22px 26px;background:#ec172c;color:#fff;">
        <h1 style="margin:0;font-size:22px;">New project enquiry</h1>
      </div>
      <table style="width:100%;border-collapse:collapse;border:1px solid #e5e7eb;">${rows}</table>
      <div style="padding:22px 26px;border:1px solid #e5e7eb;border-top:0;">
        <h2 style="margin:0 0 10px;font-size:15px;">Message</h2>
        <p style="margin:0;white-space:pre-wrap;line-height:1.65;font-size:14px;">${escapeHtml(contact.message)}</p>
      </div>
    </div>`;

  return { text, html };
}

async function getTransporter(): Promise<Transporter> {
  if (transporter) return transporter;

  const { SMTP_HOST, SMTP_USER, SMTP_PASS } = process.env;
  if (
    !SMTP_HOST ||
    !SMTP_USER ||
    !SMTP_PASS ||
    SMTP_PASS.includes('PASTE_') ||
    SMTP_PASS.includes('replace-with')
  ) {
    throw Object.assign(new Error('SMTP is not configured.'), { code: 'SMTP_NOT_CONFIGURED' });
  }

  const port = Number(process.env.SMTP_PORT || 587);
  const address = await dns.lookup(SMTP_HOST, { family: 4 });
  if (!address.address) {
    throw Object.assign(new Error('SMTP host did not resolve to an IPv4 address.'), { code: 'SMTP_DNS_FAILED' });
  }

  transporter = nodemailer.createTransport({
    host: address.address,
    port,
    secure: process.env.SMTP_SECURE === 'true' || port === 465,
    requireTLS: process.env.SMTP_REQUIRE_TLS !== 'false' && port !== 465,
    auth: { user: SMTP_USER, pass: SMTP_PASS },
    tls: { servername: SMTP_HOST, minVersion: 'TLSv1.2' },
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 20_000,
  });
  return transporter;
}

export async function deliverContact(contact: ContactPayload): Promise<DeliveryResult> {
  const content = buildEmail(contact);
  const from = process.env.MAIL_FROM || `FoundryOps Website <${process.env.SMTP_USER}>`;
  const smtpTransport = await getTransporter();
  const result = await smtpTransport.sendMail({
    from,
    to: process.env.CONTACT_TO || CONTACT_TO,
    replyTo: contact.email,
    subject: 'New FoundryOps project enquiry',
    text: content.text,
    html: content.html,
  });

  return result as DeliveryResult;
}

export async function verifySmtpConnection(): Promise<void> {
  const smtpTransport = await getTransporter();
  await smtpTransport.verify();
}

export function createRateLimiter(options: RateLimiterOptions = {}): RequestHandler {
  const windowMs = options.windowMs
    ?? positiveInteger(process.env.CONTACT_RATE_LIMIT_WINDOW_MS, 10 * 60 * 1000);
  const limit = options.max
    ?? positiveInteger(process.env.CONTACT_RATE_LIMIT_MAX, 5);

  return rateLimit({
    windowMs,
    limit,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    passOnStoreError: false,
    handler: (_request, response): void => {
      response.status(429).json({
        ok: false,
        message: 'Too many enquiries. Please wait before trying again.',
      });
    },
  });
}

export function createApp(options: CreateAppOptions = {}): Express {
  const isProduction = process.env.NODE_ENV === 'production';
  const enforceHttps = options.enforceHttps ?? isProduction;
  const sendContact = options.sendContact ?? deliverContact;
  const contactRateLimiter = options.rateLimiter ?? createRateLimiter();
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', options.trustProxy ?? getTrustProxySetting(isProduction));
  app.use(helmet({
    contentSecurityPolicy: {
      directives: {
        ...helmet.contentSecurityPolicy.getDefaultDirectives(),
        'style-src': ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
        'font-src': ["'self'", 'data:', 'https://fonts.gstatic.com'],
        'img-src': ["'self'", 'data:', 'https://cdn.sanity.io'],
      },
    },
    referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
    strictTransportSecurity: {
      maxAge: 31_536_000,
      includeSubDomains: true,
      preload: false,
    },
  }));
  app.use((request: Request, response: Response, next: NextFunction): void => {
    if (!enforceHttps || request.secure) {
      next();
      return;
    }

    const canonicalOrigin = getCanonicalHttpsOrigin();
    if (canonicalOrigin && (request.method === 'GET' || request.method === 'HEAD')) {
      response.redirect(308, `${canonicalOrigin}${request.originalUrl}`);
      return;
    }

    response.set('Upgrade', 'TLS/1.2, HTTP/1.1');
    response.status(426).json({ ok: false, message: 'HTTPS is required.' });
  });

  // Enforce abuse limits before parsing a potentially hostile request body.
  app.post('/api/contact', contactRateLimiter);
  app.use(express.json({ limit: '20kb' }));
  app.use(express.urlencoded({ extended: false, limit: '20kb' }));

  app.get('/api/health', (_request: Request, response: Response): void => {
    response.json({ ok: true });
  });

  app.use('/api/blog', createBlogRouter(options.blogSource ?? createSanityBlogSource()));

  app.post('/api/contact', async (request: Request, response: Response, next: NextFunction): Promise<void> => {
    const requestId = randomUUID();
    const allowedOrigins = clean(process.env.ALLOWED_ORIGINS)
      .split(',')
      .map((origin) => origin.trim())
      .filter(Boolean);
    const origin = request.get('origin');

    if (!isOriginAllowed(origin, allowedOrigins)) {
      console.warn('Contact enquiry rejected because its origin is not allowed', { requestId, origin });
      response.status(403).json({ ok: false, message: 'This request origin is not allowed.' });
      return;
    }

    const honeypot = clean(toRecord(request.body).website);
    if (honeypot) {
      response.status(200).json({ ok: true, requestId });
      return;
    }
    const validation = validateContact(request.body);
    if (!validation.valid) {
      response.status(400).json({ ok: false, message: 'Please check the form and try again.', errors: validation.errors });
      return;
    }

    try {
      const result = await sendContact(validation.contact);
      console.info('Contact enquiry accepted by mail server', {
        requestId,
        messageId: result.messageId,
        response: result.response,
      });
      response.status(200).json({ ok: true, requestId });
    } catch (error) {
      const appError = toAppError(error);
      appError.requestId = requestId;
      next(appError);
    }
  });

  const errorHandler: ErrorRequestHandler = (error: AppError, _request, response, _next): void => {
    const isBadJson = error instanceof SyntaxError && error.status === 400 && 'body' in error;
    if (isBadJson) {
      response.status(400).json({ ok: false, message: 'The request body is not valid JSON.' });
      return;
    }
    if (error.type === 'entity.too.large') {
      response.status(413).json({ ok: false, message: 'The enquiry is too large to submit.' });
      return;
    }

    console.error('Contact enquiry delivery failed', {
      requestId: error.requestId,
      code: error.code,
      message: error.message,
    });
    response.status(503).json({
      ok: false,
      message: 'We could not send your enquiry right now. Please try again or email us directly.',
    });
  };
  app.use(errorHandler);

  return app;
}

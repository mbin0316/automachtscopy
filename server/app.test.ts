import { type Server } from 'node:http';
import { type AddressInfo } from 'node:net';
import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import {
  buildEmail,
  createApp,
  createRateLimiter,
  type ContactPayload,
  type CreateAppOptions,
  isOriginAllowed,
  validateContact,
} from './app';

const validPayload = {
  name: 'Jane Smith',
  business: 'Acme Ltd',
  email: 'jane@example.com',
  'project-type': 'Web application',
  message: 'We need a secure customer portal for our clients.',
  website: '',
};

const servers: Server[] = [];

afterEach(async () => {
  await Promise.all(servers.splice(0).map((server) => new Promise<void>((resolve, reject) => {
    server.close((error) => error ? reject(error) : resolve());
  })));
});

async function startApp(options: CreateAppOptions): Promise<string> {
  const server = createApp(options).listen(0, '127.0.0.1');
  servers.push(server);
  await new Promise<void>((resolve) => server.once('listening', resolve));
  const address = server.address();
  if (!address || typeof address === 'string') throw new Error('Test server did not bind to a TCP port.');
  return `http://127.0.0.1:${(address as AddressInfo).port}`;
}

test('validates and normalises a complete enquiry', () => {
  const result = validateContact({ ...validPayload, email: '  JANE@EXAMPLE.COM ' });
  assert.equal(result.valid, true);
  assert.ok(result.valid);
  assert.equal(result.contact.email, 'jane@example.com');
});

test('rejects invalid project types and header injection', () => {
  const result = validateContact({ ...validPayload, name: 'Jane\r\nBcc: bad@example.com', 'project-type': 'Anything' });
  assert.equal(result.valid, false);
  assert.ok(result.errors.name);
  assert.ok(result.errors['project-type']);
});

test('rejects non-string values, oversized fields, and unexpected properties', () => {
  const result = validateContact({
    ...validPayload,
    name: ['Jane Smith'],
    business: 'x'.repeat(121),
    message: null,
    unexpected: true,
  });

  assert.equal(result.valid, false);
  assert.ok(result.errors.name);
  assert.ok(result.errors.business);
  assert.ok(result.errors.message);
  assert.ok(result.errors.form);
});

test('defaults optional fields without coercing invalid input', () => {
  const requiredPayload = {
    name: validPayload.name,
    email: validPayload.email,
    'project-type': validPayload['project-type'],
    message: validPayload.message,
  };
  const validResult = validateContact(requiredPayload);
  const invalidResult = validateContact({ ...validPayload, business: 42 });

  assert.equal(validResult.valid, true);
  assert.ok(validResult.valid);
  assert.equal(validResult.contact.business, '');
  assert.equal(validResult.contact.website, '');
  assert.equal(invalidResult.valid, false);
  assert.ok(invalidResult.errors.business);
});

test('escapes submitted content in the HTML email', () => {
  const result = validateContact(validPayload);
  assert.ok(result.valid);
  const { html } = buildEmail({ ...result.contact, message: '<script>alert("x")</script>' });
  assert.equal(html.includes('<script>'), false);
  assert.ok(html.includes('&lt;script&gt;'));
});

test('allows configured and local development origins', () => {
  const configured = ['https://foundryops.example'];
  assert.equal(isOriginAllowed('https://foundryops.example', configured, true), true);
  assert.equal(isOriginAllowed('http://localhost:4173', configured, false), true);
  assert.equal(isOriginAllowed('http://127.0.0.1:3000', configured, false), true);
  assert.equal(isOriginAllowed('http://[::1]:3000', configured, false), true);
});

test('rejects unconfigured origins in production', () => {
  assert.equal(isOriginAllowed('https://attacker.example', ['https://foundryops.example'], true), false);
  assert.equal(isOriginAllowed('http://localhost:3000', ['https://foundryops.example'], true), false);
});

test('adds security headers to API responses', async () => {
  const baseUrl = await startApp({
    rateLimiter: (_request, _response, next) => next(),
  });
  const response = await fetch(`${baseUrl}/api/health`);

  assert.equal(response.status, 200);
  assert.ok(response.headers.get('content-security-policy')?.includes("default-src 'self'"));
  assert.equal(response.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(response.headers.get('x-frame-options'), 'SAMEORIGIN');
  assert.ok(response.headers.get('strict-transport-security')?.includes('max-age=31536000'));
});

test('requires HTTPS when production enforcement is enabled', async () => {
  const baseUrl = await startApp({
    enforceHttps: true,
    trustProxy: 1,
    rateLimiter: (_request, _response, next) => next(),
  });

  const insecureResponse = await fetch(`${baseUrl}/api/health`);
  const secureResponse = await fetch(`${baseUrl}/api/health`, {
    headers: { 'X-Forwarded-Proto': 'https' },
  });

  assert.equal(insecureResponse.status, 426);
  assert.equal(secureResponse.status, 200);
});

test('enforces the contact submission rate limit', async () => {
  const baseUrl = await startApp({
    sendContact: async () => ({ messageId: 'rate-limit-test' }),
    rateLimiter: createRateLimiter({ windowMs: 60_000, max: 2 }),
    trustProxy: false,
  });
  const submit = () => fetch(`${baseUrl}/api/contact`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(validPayload),
  });

  assert.equal((await submit()).status, 200);
  assert.equal((await submit()).status, 200);
  const limitedResponse = await submit();
  const body = await limitedResponse.json() as { message: string };

  assert.equal(limitedResponse.status, 429);
  assert.ok(limitedResponse.headers.get('retry-after'));
  assert.ok(limitedResponse.headers.get('ratelimit'));
  assert.equal(body.message, 'Too many enquiries. Please wait before trying again.');
});

test('rejects a client-supplied recipient as an unexpected property', async () => {
  let delivered: ContactPayload | undefined;
  const baseUrl = await startApp({
    sendContact: async (contact) => {
      delivered = contact;
      return { messageId: 'test-message' };
    },
    rateLimiter: (_request, _response, next) => next(),
  });

  const response = await fetch(`${baseUrl}/api/contact`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...validPayload, to: 'attacker@example.com' }),
  });

  const body = await response.json() as { errors: Record<string, string> };
  assert.equal(response.status, 400);
  assert.equal(delivered, undefined);
  assert.ok(body.errors.form);
});

test('silently accepts but does not deliver honeypot submissions', async () => {
  let deliveryCount = 0;
  const baseUrl = await startApp({
    sendContact: async () => {
      deliveryCount += 1;
      return {};
    },
    rateLimiter: (_request, _response, next) => next(),
  });
  const response = await fetch(`${baseUrl}/api/contact`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...validPayload, website: 'https://spam.invalid' }),
  });

  assert.equal(response.status, 200);
  assert.equal(deliveryCount, 0);
});

test('rejects malformed JSON without attempting delivery', async () => {
  let deliveryCount = 0;
  const baseUrl = await startApp({
    sendContact: async () => {
      deliveryCount += 1;
      return {};
    },
    rateLimiter: (_request, _response, next) => next(),
  });
  const response = await fetch(`${baseUrl}/api/contact`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: '{bad json',
  });

  assert.equal(response.status, 400);
  assert.equal(deliveryCount, 0);
});

test('rejects oversized requests without attempting delivery', async () => {
  let deliveryCount = 0;
  const baseUrl = await startApp({
    sendContact: async () => {
      deliveryCount += 1;
      return {};
    },
    rateLimiter: (_request, _response, next) => next(),
  });
  const response = await fetch(`${baseUrl}/api/contact`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...validPayload, message: 'x'.repeat(25_000) }),
  });

  assert.equal(response.status, 413);
  assert.equal(deliveryCount, 0);
});

test('returns a generic error when delivery fails', async () => {
  const baseUrl = await startApp({
    sendContact: async () => {
      throw Object.assign(new Error('SMTP password was rejected'), { code: 'EAUTH' });
    },
    rateLimiter: (_request, _response, next) => next(),
  });
  const response = await fetch(`${baseUrl}/api/contact`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(validPayload),
  });
  const body = await response.json() as { message: string };

  assert.equal(response.status, 503);
  assert.equal(body.message.includes('password'), false);
});

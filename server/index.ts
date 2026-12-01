import 'dotenv/config';

import path from 'node:path';
import { readFile } from 'node:fs/promises';
import express, { type Request, type Response } from 'express';
import { createApp } from './app';
import { createSanityBlogSource } from './blog';
import { registerBlogPages } from './blogPages';

function getPort(): number {
  const configuredPort = process.env.PORT || process.env.API_PORT || '3001';
  const parsedPort = Number(configuredPort);

  if (!Number.isSafeInteger(parsedPort) || parsedPort < 1 || parsedPort > 65_535) {
    throw new Error(`Invalid server port: ${configuredPort}`);
  }

  return parsedPort;
}

const port = getPort();
const blogSource = createSanityBlogSource();
const app = createApp({ blogSource });
const buildDirectory = path.resolve(process.cwd(), 'build');
const requiredSmtpVariables = ['SMTP_HOST', 'SMTP_USER', 'SMTP_PASS'] as const;
const missingSmtpVariables = requiredSmtpVariables.filter((name) => {
  const value = process.env[name];
  return !value || value.includes('PASTE_') || value.includes('replace-with');
});

// Serve the compiled React application from this Express process in production.
app.use(express.static(buildDirectory));
registerBlogPages(app, blogSource, () => readFile(path.join(buildDirectory, 'index.html'), 'utf8'));
app.use('/api', (_request: Request, response: Response): void => {
  response.status(404).json({ ok: false, message: 'API route not found.' });
});
app.get('/{*splat}', (_request: Request, response: Response): void => {
  response.sendFile(path.join(buildDirectory, 'index.html'));
});

const server = app.listen(port, () => {
  console.log(`FoundryOps contact API listening on http://localhost:${port}`);

  if (missingSmtpVariables.length > 0) {
    console.warn(`Email delivery is disabled until these .env variables are set: ${missingSmtpVariables.join(', ')}`);
  }
});

server.on('error', (error: Error): void => {
  console.error('FoundryOps contact API failed', { message: error.message });
  process.exitCode = 1;
});

let isShuttingDown = false;

function shutdown(signal: NodeJS.Signals): void {
  if (isShuttingDown) return;
  isShuttingDown = true;

  console.log(`${signal} received. Shutting down gracefully.`);

  const forceExit = setTimeout(() => {
    console.error('Graceful shutdown timed out. Forcing exit.');
    process.exit(1);
  }, 10_000);
  forceExit.unref();

  server.close((error?: Error) => {
    clearTimeout(forceExit);

    if (error) {
      console.error('HTTP server shutdown failed', { message: error.message });
      process.exit(1);
    }

    console.log('HTTP server stopped.');
    process.exit(0);
  });
}

process.once('SIGTERM', () => shutdown('SIGTERM'));
process.once('SIGINT', () => shutdown('SIGINT'));

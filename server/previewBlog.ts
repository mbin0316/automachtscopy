import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import { readFile } from 'node:fs/promises';
import { createApp } from './app';
import { createSanityBlogSource } from './blog';
import { registerBlogPages } from './blogPages';

// A loopback-only preview of the compiled website using real published content.
if (!process.env.SANITY_PROJECT_ID) throw new Error('Set SANITY_PROJECT_ID and SANITY_DATASET in .env before starting the Blog preview.');
const source = createSanityBlogSource();
const app = createApp({ blogSource: source, enforceHttps: false, trustProxy: false });
const buildDirectory = path.resolve(process.cwd(), 'build');
app.use(express.static(buildDirectory));
registerBlogPages(app, source, () => readFile(path.join(buildDirectory, 'index.html'), 'utf8'));
app.use('/api', (_request, response) => { response.status(404).json({ message: 'API route not found.' }); });
app.get('/{*splat}', (_request, response) => { response.sendFile(path.join(buildDirectory, 'index.html')); });
app.listen(3102, '127.0.0.1', () => console.log('Sanity-connected Blog preview: http://127.0.0.1:3102/blog'));

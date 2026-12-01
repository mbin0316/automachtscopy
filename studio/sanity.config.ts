import { defineConfig } from 'sanity';
import { structureTool } from 'sanity/structure';
import { post } from './schemaTypes/post';

const projectId = process.env.SANITY_STUDIO_PROJECT_ID;
if (!projectId || !/^[a-z0-9]+$/.test(projectId)) {
  throw new Error('Set SANITY_STUDIO_PROJECT_ID in studio/.env to your Sanity project ID. See docs/BLOG.md.');
}

export default defineConfig({
  name: 'foundryops',
  title: 'FoundryOps Journal',
  projectId,
  dataset: process.env.SANITY_STUDIO_DATASET || 'production',
  plugins: [structureTool()],
  schema: { types: [post] },
});

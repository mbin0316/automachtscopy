# FoundryOps Blog — Sanity Free setup

The public website keeps its existing React/TypeScript pages, design tokens, and Express API. Blog content lives in Sanity, not in the website build or Docker container. The separate `studio/` project is your browser-based editor. No Sanity write token is embedded in the website.

## 1. Create your free project

1. Sign up at https://www.sanity.io/ and open https://www.sanity.io/manage.
2. Create a project named **FoundryOps** on the **Free** plan.
3. Create a **public** dataset named `production`. Free plans support public datasets; published blog content must be suitable for public access. Draft documents require authentication and are excluded from the website's published queries.
4. Copy the project ID from the project settings. It is a public identifier, not a password.

The Free plan supports manual publishing. Paid scheduled publishing is not required for weekly posts. Do not enable a paid trial just to publish articles.

## 2. Connect the website

Copy the root `.env.example` to `.env` if you do not already have one. Preserve your existing contact/email settings. Set:

```dotenv
SANITY_PROJECT_ID=youractualprojectid
SANITY_DATASET=production
```

Use the same values in your deployed application's environment (the current Docker Compose setup reads `.env.production`). In production, also set `PUBLIC_ORIGIN=https://foundryops.my` or your actual canonical HTTPS domain. This supplies canonical article URLs and the sitemap.

The Express server reads the public dataset without an API token. Do not add a Sanity write token or administrator token to any `VITE_*` environment variable. Website requests go through `/api/blog`, so no website CORS entry is needed in Sanity.

## 3. Set up the editor

Use Node.js 22.12+ (Node 24 LTS is recommended for the editor). From the project root:

```powershell
Copy-Item studio/.env.example studio/.env
```

Edit `studio/.env`:

```dotenv
SANITY_STUDIO_PROJECT_ID=youractualprojectid
SANITY_STUDIO_DATASET=production
```

Then run:

```powershell
npm --prefix studio ci
npm --prefix studio run login
npm --prefix studio run dev
```

Open the editor URL printed by Sanity (usually http://localhost:3333) and log in with the account that owns your project. If prompted, allow that editor origin in the project's API/CORS settings with credentials enabled. Only trusted editor URLs need credentialed access.

The editor is a separate package: the public site's Docker image does not install or serve its dependencies.

## 4. Publish your first post

1. Open **Blog posts** and create a document.
2. Enter a title and click **Generate** for the article URL.
3. Add a short introduction, choose **Insight / Blog** or **Company update**, and set your author name.
4. Set the publication date to today. Future dates hide the post until that date; they do not automatically publish a draft.
5. Optionally upload a cover image and write descriptive alternative text.
6. Write your article using paragraphs, headings, lists, bold/italic/code text, links, and optional inline images.
7. Review it in the editor, then click **Publish**. Draft website previews are not part of this initial integration.
8. With `npm start` running, open http://localhost:3000/blog. Check both the listing and article page.

The website fetches content at runtime and caches successful CMS queries on the server for 60 seconds. Reload after about a minute to see a new publication, correction, or unpublish. Visitors who already have an article open must reload to see changes. Each application instance has its own bounded cache. CMS outages show a retry message rather than a false empty listing.

To view the built website with your real published Sanity articles locally, run from the project root:

```powershell
npm run build
npm run preview:blog
```

Open http://127.0.0.1:3102/blog. This preview reads the project and dataset in `.env` and uses the same published-content queries as the deployed website. It contains no sample posts. Keep the preview process running; content changes need only a browser refresh after the cache expires. Rebuild only after changing the website's code or design. `npm run preview` is Vite's static preview and does not start the Blog API; use `preview:blog` for this workflow.

## 5. Host the editor and deploy once

```powershell
npm --prefix studio run deploy
```

Choose an available Studio hostname when prompted. Sanity can host the editor on its `sanity.studio` domain. Add the exact hosted editor origin to Sanity API/CORS with credentials enabled if the deployment does not do so automatically. Save the printed editor URL as a bookmark.

Build and deploy the website through your usual process after adding its Sanity environment variables. For the supplied Docker Compose deployment:

```powershell
docker compose up -d --build app
```

This command is run on the deployment host, with its existing `.env.production`. The integration does not provision a server or deploy the live website automatically.

Verify `/blog`, a published `/blog/article-slug`, and `/sitemap.xml` on the deployed domain. Article requests served by Express contain the article text and sharing metadata before JavaScript runs. Vite's development server does not produce that server-rendered HTML; check `npm run build` followed by `npm run serve` or the deployed Express server for metadata verification.

## Weekly routine

Open your bookmarked editor → create or edit a post → review → click **Publish** → refresh the website after the cache expires. Content updates need no rebuild or deployment. Website design changes and editor schema changes still require deploying their respective projects.

Keep published slugs stable so existing links remain valid. To remove an article from the website while keeping it in the editor, **Unpublish** it; it disappears after the cache expires.

For backups, export the dataset periodically from `studio/` using Sanity's CLI. The included `npm --prefix studio run export` command exports the `production` dataset to `output/blog-backup.tar.gz`; use another filename to retain multiple dated copies. Exported backups can contain drafts: keep them private and outside the repository/deployed image.

## Implementation map

The Blog index and article pages use a white editorial layout with serif reading text, the same top navigation as the other pages, a compact journal footer, and an article contents menu generated from Heading 2/Heading 3 blocks. The contents menu collapses on small screens. Cover images, captions, author names, publication dates, and related stories come from published Sanity content; articles without a cover remain text-focused. Share uses the device share sheet where available, with copy-link and email options. No account, subscription, comments, or engagement-count system is included.

- `src/am/BlogPage.tsx`: listing, pagination, article view, Portable Text renderer, request and metadata handling.
- `src/styles/blog.css`: blog styling using the existing shared tokens.
- `shared/blogSchema.ts`: validated public content types and safe-link handling.
- `server/blog.ts`: published-only queries, pagination, timeout, and one-minute bounded cache.
- `server/blogPages.ts`: article HTML, sharing metadata, missing-article HTTP status, and dynamic sitemap.
- `studio/schemaTypes/post.ts`: your editing fields and publishing validation.

Reference: [Sanity Studio deployment](https://www.sanity.io/docs/studio/deployment), [published perspectives](https://www.sanity.io/docs/content-lake/perspectives), and [free-plan quotas](https://www.sanity.io/pricing).

## Dependency checks

The website and editor builds, type checks, lint, and API tests have been verified locally using mock blog data. Live publishing requires your real Sanity project. Sanity's current CLI dependency tree still reports npm audit findings (including four high-severity transitive findings); the compatible `npm audit fix` does not resolve them. They belong to the separate editor/tooling installation, which is excluded from the public website's Docker image. No forced major-version downgrade has been applied. Recheck `npm audit --prefix studio` when updating Sanity.

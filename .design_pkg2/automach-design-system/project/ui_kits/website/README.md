# Automach — Website UI Kit

A high-fidelity, interactive recreation of the **Automach marketing site** (the React 19 + Tailwind + shadcn/ui + Framer Motion + Vanta.js SPA described in the brief). This kit is a *cosmetic* recreation for prototyping and design — not the production source.

> ⚠️ Built from the written brief and the official logo only — no production repo or Figma was supplied. Layout, copy and the orange-on-ink visual language follow the brief; treat measurements as faithful approximations, not pixel-imports.

## Run it
Open `index.html`. It's a self-contained click-through SPA with three routes — **Home**, **Products**, **Contact** — switched from the fixed navbar. No build step (React + Babel via CDN).

## Files
| File | Contents |
|------|----------|
| `index.html` | App shell, full stylesheet (all `.am-*` component CSS), client routing, page assembly. |
| `components.jsx` | Primitives + chrome: `Icon` (Lucide), `Button`, `Eyebrow`, `Badge`, `FlagPill`, `StatCounter`, `Reveal` (scroll-in), `AgentCard`, `Navbar`, `Footer`. |
| `sections.jsx` | Home sections: `Hero` (Vanta-style fog canvas, typewriter, count-up stats, flow diagram, MY/SG flags), `WhatWeDo`, `Capabilities`, `HowItWorks`, `FAQ`, `CTABand`. Plus `useTypewriter`, `FogCanvas`, `FlowDiagram`. |
| `pages.jsx` | `ProductsPage` (suite status bar, detailed agent rows with animated `ConvoMock` voice/chat mockups, in-dev grid, custom-build section) and `ContactPage` (lead-capture form). |
| `dashboard.jsx` | **The Hub** — the product's owner console recreation (dark client sidebar, key-metric grid, 24h line chart, 7-day bar chart, tool distribution, recent activity) + `DashboardShowcase`, the landing-page section pairing marketing copy with a **looping app-preview video** framed in browser chrome. `AppPreviewVideo` renders the real screen-recording; `DashboardFrame` renders the interactive static recreation. |
| `dashboard.css` | All Hub + showcase styles (shared by `index.html` and `dashboard.html`). |
| `dashboard.html` | Standalone full-screen view of **The Hub** (owner console). |
| `app-preview.mp4` | Real product screen-recording (1280×720) shown beside the dashboard copy on the landing page. Autoplays muted, loops, plays only while in view. |

## Components exported to `window`
`Icon, Button, Eyebrow, Badge, FlagPill, StatCounter, Reveal, AgentCard, Navbar, Footer, Hero, WhatWeDo, Capabilities, HowItWorks, FAQ, CTABand, ProductsPage, ContactPage, ConvoMock, AgentDetail, AGENTS`.

## Conventions
- All styling is plain CSS in `index.html` under the `am-` namespace, driven by tokens from the root `colors_and_type.css`. Edit tokens there to re-theme globally.
- Each `styles`-style object is avoided — CSS classes only — so components compose without scope collisions across Babel files.
- Icons are **Lucide** via CDN, rendered through the `<Icon name="…">` wrapper (2px rounded stroke).
- Motion respects `prefers-reduced-motion`; `Reveal` has a fallback timer so content always appears even if IntersectionObserver doesn't fire.

## Notable interactions to demo
- Navbar: transparent over the dark hero, turns solid white-with-shadow on scroll / on the light Contact page; animated active-link underline; mobile hamburger overlay.
- Hero: typewriter headline cycle, count-up stats on first view, animated fog, clickable MY/SG flag toggle.
- Capability cards: hover-lift + arrow reveal; click routes to Products.
- Products: voice & chat conversation mockups animate message-by-message when scrolled into view.
- FAQ: single-open accordion with rotating plus.
- Contact: form submits to an inline success state.

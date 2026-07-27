# Automach — Design System

A brand & UI design system for **Automach** (stylized **automachAI**), a Malaysian AI-automation company that designs and deploys **custom autonomous AI agents** for small and medium businesses (SMEs). Clients start with a single agent and scale to a full suite as they grow.

> **Serving:** 🇲🇾 Malaysia · 🇸🇬 Singapore  ·  **Built & priced for:** SMEs

This repository is the source of truth for Automach's visual language: colors, typography, iconography, components, and high-fidelity UI-kit recreations of the marketing site.

---

## Sources used to build this system

- **`uploads/ChatGPT Image Jun 2, 2026, 04_44_55 PM.png`** — the official `automachAI` logo lockup (gradient-orange "A" mark + wordmark). Cleaned, cropped and color-sampled into `/assets`.
- **Written product/brand brief** supplied with the request (company description, product catalog, site IA, tech stack, and the four brand tokens). All copy patterns, product names, and the `#F4500A` palette derive from this brief.

> ⚠️ **No production codebase or Figma file was provided.** The original site is built in React 19 + TypeScript, Tailwind v3, shadcn/ui, Framer Motion, and Vanta.js (per the brief). The UI kit here is a faithful *recreation* of that described site, not an import of its source. If you can share the repo or a Figma link, the kit can be made pixel-exact.

---

## About the company

Automach builds bespoke autonomous agents tailored to each client's processes, tools and team — **not** off-the-shelf software. A simple 4-step engagement: **Discovery call → Agent design → Build & test → Deploy & support.**

Headline metrics used across the site: **24/7 autonomous operation · up to 90% manual-task reduction · built & priced for SMEs · based in Malaysia.**

### Products & agents

**Available now**
- **01 · AI Receptionist** — *Voice AI Agent.* Autonomous voice agent that answers every inbound call, understands intent, and manages the calendar. 24/7, multilingual (Bahasa Malaysia + English), calendar sync, SMS/WhatsApp confirmations.
- **02 · AI Chat Agent** — *Text AI Agent.* Text-based agent across WhatsApp Business, web chat and SMS. Books appointments, custom FAQ knowledge base, analytics dashboard, context-aware.

**In development**
- **AI CRM Assistant** (Coming Soon) — auto-updates records, schedules follow-ups, pipeline insights (N8N, Airtable).
- **Document Automation** (Coming Soon) — extracts, classifies, routes invoices/contracts/forms.
- **Workflow Orchestrator** (Build to Order) — coordinates actions across systems: triggers, conditions, approvals, notifications.

**Custom builds** (Always Open) — bespoke agents scoped, designed and deployed around a client's unique workflow.

### Site map (the marketing SPA)
- **`/` Home** — Vanta fog hero, typewriter headline, animated stat counters, workflow flow diagram, MY/SG flags · What We Do · What We Can Build · How It Works · FAQ accordion · CTA band.
- **`/products`** — animated hero + AI Agent Suite status bar, detailed available-agent cards (animated voice/chat mockups), In-Development grid, Custom Agent section.
- **`/contact`** — lead-capture page.

---

## Content fundamentals

**Voice:** confident, plain-spoken, outcome-led. Automach sells *time back* to busy SME owners, so copy leads with the human payoff ("so your team focuses on work only humans can do") and backs it with concrete capability bullets.

- **Person:** Second person, addressed to the business owner — **"you / your business / your team."** Automach refers to itself as **"we"** ("We understand your workflow…"). Warm and direct, never corporate-stiff.
- **Casing:** **Display headings are UPPERCASE** (Barlow Condensed), tight and punchy. Body copy is sentence case. Eyebrows/labels are UPPERCASE with wide letter-spacing.
- **Sentence length:** Short. Headlines are 2–6 words ("AUTOMATE THE BUSY WORK"). Capability lines are scannable single clauses ("Books, reschedules, and cancels appointments autonomously").
- **Numbers as proof:** Lead with hard metrics — `24/7`, `90%`, `01 / 02` step numbers. Numerals, not words. Stat counters animate up on scroll.
- **Product naming:** Numbered + named + typed — "**01 · AI Receptionist** — *Voice AI Agent*". Status is always explicit: **Available Now / Coming Soon / Build to Order**.
- **Bullets:** Verb-first, present tense, no trailing periods on short capability chips. ("Answers calls instantly — no hold time, no missed calls.")
- **Emoji:** Used *sparingly and only for region/flags* (🇲🇾 🇸🇬) and lightweight status markers in internal docs. **Not** used as decorative iconography in the product UI — the UI uses line icons.
- **Vibe:** Industrial-confident meets approachable-local. Think "Malaysian SME ops team that ships," not "Silicon Valley moonshot." Energetic orange against near-black gives it momentum.

**Example copy patterns**
- Hero: *"AUTONOMOUS AI AGENTS FOR YOUR BUSINESS."* / sub: *"We build and deploy AI agents that handle the repetitive work — so your team does what only humans can."*
- CTA: **"Book a discovery call"** · **"See the agents"** · **"Talk to us"**
- Status chips: **Available now** · **Coming soon** · **Build to order**

---

## Visual foundations

**Overall character.** High-contrast, kinetic, industrial-modern. A near-black ink (`#111`) and warm off-white (`#F5F4F1`) do the heavy lifting; a single hot orange (`#F4500A`, sliding to amber `#FB8B1E`) is the only chromatic accent and it's used with restraint — for CTAs, the logo, key numbers, and one or two gradient moments per page. Condensed uppercase display type gives everything a confident, headline-poster energy.

- **Color usage.** Monochrome canvas + one accent. Light sections on off-white/white; punchy dark sections on `#111`. Orange never fills large areas as a flat block — it appears as the brand gradient (amber→orange→deep-orange, ~150°), as solid CTA buttons, and as accent text/underlines. Avoid purple/blue gradients entirely. **Secondary accent:** the product's owner dashboard introduces an **emerald `#00A882`** ("live / data") green for live status, charts and active tabs, with a soft mint `#E5F6F2`. Emerald is reserved for the dashboard/app surfaces and live indicators — the marketing pages stay orange-led.
- **Typography.** Two families only. **Barlow Condensed** (700–900) for display/headings, set UPPERCASE, tight leading (~0.92–1.0). **Barlow** (300–700) for body/UI at comfortable 1.55–1.62 line-height. Mono (IBM Plex Mono) only for code/technical labels and step numerals.
- **Spacing.** Generous, 8-pt-based rhythm. Big vertical section padding (`--sp-9`/`--sp-10`, 96–128px) on desktop; cards use 24–32px internal padding. Lots of breathing room around display type.
- **Backgrounds.** Mostly flat off-white or flat ink — *no* busy patterns. The home hero is the exception: an animated **Vanta.js WebGL fog** in dark orange/black behind white type (recreated here as a subtle animated canvas/gradient). Occasional faint dotted-grid or single hairline divider; never heavy texture or photographic full-bleed by default.
- **Animation.** Purposeful, quick, eased — `cubic-bezier(.22,.61,.36,1)` out-easing, 160–280ms. Scroll-reveal fades + small upward translate (StaggerContainer/Item), typewriter headline, count-up stats, animated active-nav underline, Framer-Motion route transitions. **Respects `prefers-reduced-motion`.** No bounces, no infinite decorative loops on content.
- **Hover states.** Buttons darken (orange → `#C93D00`) and lift slightly with an orange-tinted shadow. Cards lift (translateY -4px) and gain `--shadow-lg`, often revealing an orange hairline or arrow. Links draw an animated underline.
- **Press states.** Subtle scale-down (~0.98) and remove lift; color deepens to `--brand-orange-dark`.
- **Borders.** Hairlines: 1px `--slate-200` on light, `rgba(255,255,255,.12)` on dark. Cards on light use a 1px border + soft shadow rather than heavy shadow alone.
- **Shadows.** Soft, neutral, low-spread on light surfaces (`--shadow-sm/md/lg`). The one colored shadow is `--shadow-orange` under primary CTAs. No hard/black drop shadows.
- **Corner radii.** Moderate, consistent: inputs/buttons `--r-md` (10px), cards `--r-lg` (16px), feature panels `--r-xl` (24px), chips/pills fully rounded. The angular logo mark is the only sharp geometry.
- **Cards.** White/paper surface, 16px radius, 1px hairline border, soft shadow; hover lifts + deepens shadow. Status badge top-right, icon top-left, title, description, then capability chips.
- **Transparency & blur.** Fixed navbar is translucent white with `backdrop-filter: blur` and gains a shadow on scroll. Dark-section glass cards use subtle white-alpha fills. Used tastefully, not everywhere.
- **Imagery mood.** Warm. When photography appears it skews warm-neutral; product visuals are diagrammatic (flow diagrams, conversation mockups) over stock photos. Orange is the warm anchor against cool near-black.
- **Layout rules.** Max content width ~1200px, centered, generous gutters. Fixed top navbar (scroll-aware). Sections introduced by an uppercase eyebrow + display H2. Responsive down to mobile (1024 / 900 / 768 breakpoints) with a hamburger overlay menu.

---

## Iconography

See the **ICONOGRAPHY** notes below and `assets/`.

- **Style:** Clean **line icons**, ~1.75–2px stroke, rounded joins/caps — consistent with a Lucide/Feather aesthetic. No filled/duotone icon sets, no emoji as UI icons.
- **Source:** The original site uses shadcn/ui (Radix) which pairs with **lucide-react**. This system therefore standardizes on **Lucide** (loaded from CDN in HTML/JSX). If you adopt a different set, match the 2px-rounded-stroke style.
- **Accent treatment:** Icons are usually `--ink` or `--slate-500`; inside orange contexts or on hover they take the brand orange. Agent cards put a line icon in a small rounded tile (off-white or faint-orange tint) top-left.
- **Emoji:** Only region flags (🇲🇾 🇸🇬) and doc-status markers. Never decorative emoji in the UI.
- **Unicode:** Bullet middots (·) are used as separators in metric strings and product type labels ("Voice AI · 24/7 Uptime · Calendar Sync").
- **Logo mark:** The angular gradient "A" with a dot is the signature glyph — usable standalone as an app/favicon mark (`assets/automach-mark*.png`).

---

## Index / manifest

Root files:
- **`README.md`** — this file: company context, content + visual foundations, iconography, manifest.
- **`colors_and_type.css`** — all design tokens (color, type families + scale, spacing, radii, shadows, motion) as CSS custom properties + semantic helper classes. Import this anywhere.
- **`SKILL.md`** — Agent-Skills-compatible front-matter so this system can be used as a downloadable skill.

Folders:
- **`assets/`** — logo lockups (full-color + transparent) and the standalone "A" mark, full-color + transparent.
- **`preview/`** — small HTML specimen cards that populate the Design System tab (colors, type, spacing, radii, shadows, buttons, badges, cards, logo).
- **`ui_kits/website/`** — high-fidelity recreation of the Automach marketing site (Navbar, Hero, agent cards, process steps, dashboard showcase, FAQ, CTA, Footer) with an interactive `index.html`, **plus a faithful recreation of the product's owner dashboard** (`dashboard.html` / `dashboard.jsx`): dark client sidebar, key-metric grid, live call charts, tool distribution and recent activity. The dashboard is embedded as a selling-point section on the landing page and viewable full-screen.

### Asset files
| File | Use |
|------|-----|
| `assets/automach-logo.png` | Full lockup on white |
| `assets/automach-logo-transparent.png` | Full lockup, transparent bg (for dark/photographic backgrounds) |
| `assets/automach-mark.png` | "A" mark only, on white |
| `assets/automach-mark-transparent.png` | "A" mark only, transparent (favicon / app icon) |

---

*© Automach — AI automation for businesses. Built in Malaysia.*

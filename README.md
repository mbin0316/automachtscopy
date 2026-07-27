# Automach — AI Automation for Businesses

> Marketing landing site for **Automach**, a Malaysian AI automation company that designs and deploys autonomous AI agents to handle the repetitive, time-consuming work inside small and medium businesses — so teams focus on work only humans can do.

**Currently serving:** 🇲🇾 Malaysia · 🇸🇬 Singapore
**Built & priced for:** SMEs

---

## Table of Contents

- [About the Company](#about-the-company)
- [Products & Agents](#products--agents)
- [Website Features](#website-features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Accessibility & Web-Design Standards](#accessibility--web-design-standards)
- [Design System](#design-system)

---

## About the Company

Automach builds **custom autonomous AI agents** tailored to each client's processes, tools, and team — not off-the-shelf software. Clients start with a single agent and scale to a full suite as they grow.

**How it works (4-step process):**

| Step | Stage | What happens |
|------|-------|--------------|
| 01 | Discovery call | We understand your workflow, pain points, and what you want to automate. No commitment. |
| 02 | Agent design | We map the agent logic, integrations, and edge cases specific to your business. |
| 03 | Build & test | Built, trained on your data, and thoroughly tested before production. |
| 04 | Deploy & support | We launch, monitor performance, and iterate — the agent improves over time. |

**Headline metrics highlighted on the site:** 24/7 autonomous operation · Bahasa Malaysia + English support · built & priced for SMEs · based in Malaysia.

---

## Products & Agents

### ✅ Available Now

#### 01 · AI Receptionist — *Voice AI Agent*
A fully autonomous voice agent that answers every inbound call, understands customer intent, and manages the appointment calendar — 24/7, multilingual.
- Answers calls instantly — no hold time, no missed calls
- Books, reschedules, and cancels appointments autonomously
- Real-time sync with Google Calendar and Outlook
- Sends confirmation SMS / WhatsApp to customers
- Bahasa Malaysia and English
- *Tags: Voice AI · 24/7 Uptime · Calendar Sync · Multilingual · SMS*

#### 02 · AI Chat Agent — *Text AI Agent*
A text-based autonomous agent across WhatsApp Business, web chat, and SMS — managing appointments, FAQs, and follow-ups on every channel.
- Handles WhatsApp Business, web chat, and SMS
- Books and manages appointments via text conversation
- Context-aware across multi-turn conversations
- Custom FAQ knowledge base for your business
- Full conversation history and analytics dashboard
- *Tags: WhatsApp · Web Chat · SMS · Context-Aware · Analytics*

### 🚧 In Development

| Agent | Status | Description |
|-------|--------|-------------|
| **AI CRM Assistant** | Coming Soon | Auto-updates records, schedules follow-ups, surfaces pipeline insights. Integrates with HubSpot, Salesforce, Airtable. |
| **Document Automation** | Coming Soon | Extracts, classifies, and routes invoices, contracts, and forms — hands-free. |
| **Workflow Orchestrator** | Build to Order | Coordinates actions across systems end-to-end: triggers, conditions, approvals, notifications. |

### 🛠 Custom Builds — *Always Open*
Bespoke AI agents scoped, designed, and deployed around a client's unique workflow (discovery & scoping → tailored design → full deployment & maintenance).

---

## Website Features

A single-page-app marketing site with three routes:

### `/` — Home (landing page)
- **Hero** — animated [Vanta.js](https://www.vantajs.com/) WebGL fog background, typewriter headline, animated stat counters, live "workflow" flow diagram, and clickable MY/SG country flags
- **What We Do** — company overview with interactive process pillars
- **What We Can Build** — grid of six agent capability cards with hover animations
- **How It Works** — the 4-step process
- **FAQ** — accordion of common questions (shadcn/ui Accordion)
- **CTA band** — book-a-call call-to-action

### `/products` — Products
- Animated hero + "AI Agent Suite" status bar
- Detailed cards for available agents (with animated voice/chat conversation mockups)
- "In Development" grid and a **Custom Agent** build-to-order section

### `/contact` — Contact
- Contact / lead-capture page

### Cross-cutting features
- **Navbar** — fixed, scroll-aware shadow, animated active-link underline, responsive hamburger + mobile overlay menu
- **Footer** — site-wide footer
- **Page transitions** — animated route changes via Framer Motion `AnimatePresence`
- **Scroll-reveal animations** — reusable `AnimatedSection`, `StaggerContainer`, `StaggerItem` wrappers
- **Scroll-to-top** on route change

---

## Tech Stack

| Area | Technology |
|------|-----------|
| Framework | React 19 + TypeScript |
| Build tooling | Create React App (`react-scripts`) + [CRACO](https://craco.js.org/) (for `@/` path alias) |
| Routing | React Router v7 |
| Animation | Framer Motion + Vanta.js (WebGL) |
| Styling | Tailwind CSS v3 + custom CSS design tokens + Bootstrap 5 |
| UI components | [shadcn/ui](https://ui.shadcn.com/) (Radix primitives) |
| Fonts | Barlow & Barlow Condensed (Google Fonts) |

---

## Project Structure

```
automach-ts/
├── public/                 # Static assets (favicon, flags, manifest)
├── src/
│   ├── components/
│   │   ├── Navbar.tsx       # Fixed nav + mobile menu
│   │   ├── Footer.tsx
│   │   ├── AnimatedSection.tsx  # Scroll-reveal wrappers
│   │   └── ui/              # shadcn/ui components (brand-themed)
│   │       ├── button.tsx
│   │       ├── card.tsx
│   │       ├── badge.tsx
│   │       └── accordion.tsx
│   ├── pages/
│   │   ├── Home.tsx         # Landing page
│   │   ├── Products.tsx     # Agent suite
│   │   └── Contact.tsx
│   ├── hooks/
│   │   ├── useInView.ts     # Viewport detection + useScrollY
│   │   ├── useTypewriter.ts # Hero typewriter effect
│   │   └── useVantaFog.ts   # Vanta WebGL fog background
│   ├── lib/
│   │   └── utils.ts         # `cn()` class-merge helper
│   ├── styles/
│   │   ├── tailwind.css     # Tailwind directives + shadcn design tokens
│   │   └── global.css       # Brand tokens, typography, buttons, a11y
│   └── App.tsx              # Router + layout shell
├── craco.config.js         # `@/` path alias
├── tailwind.config.js      # Tailwind theme (brand-mapped)
└── tsconfig.json
```

---

## Getting Started

```bash
# Install dependencies
npm install

# Start the dev server (http://localhost:3000)
npm start

# Production build
npm run build

# Run tests
npm test
```

> The project uses CRACO, so the npm scripts call `craco` instead of `react-scripts`. Tailwind is enabled through Create React App's native Tailwind support (auto-detected via `tailwind.config.js`).

---

## Accessibility & Web-Design Standards

The site follows modern web-design and accessibility guidelines:

- **Skip-to-content** link for keyboard users
- Semantic **`<main>` landmark** and `aria-labelledby` on major sections
- Visible **`:focus-visible`** focus rings on all interactive elements
- **`prefers-reduced-motion`** support — both CSS animations and Framer Motion (`MotionConfig reducedMotion="user"`) respect the user's OS setting
- Decorative SVGs marked `aria-hidden`
- Descriptive `alt` text and `aria-label`s on icon controls
- Responsive layouts down to mobile (breakpoints at 1024px / 900px / 768px)

---

## Design System

Defined in [`src/styles/global.css`](src/styles/global.css) and mirrored into Tailwind/shadcn tokens.

| Token | Value | Usage |
|-------|-------|-------|
| Brand orange | `#F4500A` | Primary accent, CTAs |
| Orange (dark) | `#C93D00` | Hover states |
| Dark | `#111111` | Dark sections, text |
| Off-white | `#F5F4F1` | Light section backgrounds |
| Display font | Barlow Condensed (900) | Headings (uppercase) |
| Body font | Barlow (300–700) | Body copy |

**Aesthetic:** bold uppercase condensed headlines, near-square corners (2px radius), wide letter-spacing on labels, warm dark hero with an orange glow, and a precise grid/industrial feel.

---

*© AutomachAI — AI automation for businesses.*

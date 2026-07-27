---
name: automach-design
description: Use this skill to generate well-branded interfaces and assets for Automach (automachAI), the Malaysian AI-automation company, either for production or throwaway prototypes/mocks/etc. Contains essential design guidelines, colors, type, fonts, assets, and UI kit components for prototyping.
user-invocable: true
---

Read the `README.md` file within this skill, and explore the other available files.

If creating visual artifacts (slides, mocks, throwaway prototypes, etc), copy assets out and create static HTML files for the user to view. If working on production code, you can copy assets and read the rules here to become an expert in designing with this brand.

If the user invokes this skill without any other guidance, ask them what they want to build or design, ask some questions, and act as an expert designer who outputs HTML artifacts _or_ production code, depending on the need.

## Quick map
- `README.md` — company context, content & visual foundations, iconography, manifest.
- `colors_and_type.css` — all design tokens (color, type, spacing, radii, shadows, motion) + semantic helper classes. Import this first.
- `assets/` — logo lockups (full-color, transparent, white-on-dark) and the standalone "A" mark.
- `preview/` — specimen cards for every foundation (colors, type, spacing, components).
- `ui_kits/website/` — interactive recreation of the marketing site with reusable JSX components.

## House rules (the short version)
- **Two fonts only:** Barlow Condensed (900/800, UPPERCASE) for display/headings; Barlow for body/UI. Mono only for code & step numerals.
- **One accent:** hot orange `#F4500A` → amber `#FB8B1E`, used sparingly on a monochrome `#111` / `#F5F4F1` canvas. No purple/blue gradients.
- **Voice:** confident, plain, outcome-led; "you/your" + "we"; numerals for proof (24/7, 90%); status is always explicit (Available now / Coming soon / Build to order).
- **Motion:** quick eased fades + small rise; respect `prefers-reduced-motion`. No bounces, no infinite decorative loops on content.
- **Icons:** Lucide, 2px rounded stroke. Emoji only for region flags.

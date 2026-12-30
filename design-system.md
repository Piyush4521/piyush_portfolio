# Design System & Architecture Specification (v2)

**Creative Direction:** **Premium Engineering Editorial × Modern Technical Studio**  
**Owner:** Piyush Sonawane (`https://portfolio-135c5.web.app/`)  
**Branch:** `portfolio/v2-transformation`

---

## 1. Creative Direction & Principles

- **Identity:** Editorial precision paired with modern technical clarity—built specifically for Piyush Sonawane's interdisciplinary profile across Software Engineering, AI/ML, Robotics Software, and Technical Product Engineering.
- **Avoid:** Excessive gradients, neon glows, gratuitous pill badges, artificial skill-percentage bars, generic SaaS dashboard cards, scroll hijacking, and auto-playing audio.
- **Keep:** Authentic portraits (`portrait-bw.webp`, `portrait-color.webp`), crisp architectural borders (`1px solid #DFE3E8`), generous whitespace, selective monospace metadata, and restrained GPU-friendly transitions.

---

## 2. Color System

| Token | Value | Role |
|---|---|---|
| `--bg-canvas` (`--paper`) | `#F5F5F0` | Primary warm-stone editorial canvas |
| `--bg-surface` (`--white`) | `#FFFFFF` | Elevated cards, modals, primary content bands |
| `--bg-surface-subtle` | `#ECECE5` | Subtle hover & secondary surface fills |
| `--bg-dark` | `#151719` | High-contrast dark surfaces, primary dark buttons |
| `--ink` | `#151719` | Primary headings & body ink |
| `--ink-secondary` | `#4A4F57` | Lead paragraphs & secondary prose (AA contrast) |
| `--ink-muted` | `#646A73` | Technical metadata, eyebrows, nav links (AA contrast) |
| `--ink-faint` | `#9AA0A8` | Watermarks & disabled/dimmed states |
| `--accent` | `#3155DF` | Interactive accent, focus rings, active nav indicator |
| `--accent-hover` | `#2442B8` | Primary CTA hover state |
| `--accent-soft` | `rgba(49, 85, 223, 0.08)` | Subtle accent surface for live/secondary actions |
| `--line` | `#DFE3E8` | Hairline structural dividers & card borders |
| `--success` / `--warning` / `--error` | `#15803D` / `#B45309` / `#B91C1C` | Semantic status indicators |

---

## 3. Typography System

- **Display Serif (`--font-display`):** `Cinzel`, `Playfair Display`, Georgia, serif — Hero watermark & chapter display headings (`--text-display: clamp(2.1rem, 4.8vw, 3.8rem)`).
- **Editorial Serif (`--font-serif`):** `Playfair Display`, Georgia, serif — Pullquotes and modal/academic subheadings.
- **Technical Sans (`--font-sans`):** `Inter`, system-ui, sans-serif — Body copy (`--text-body: 0.96rem`), lead prose (`--text-lead: clamp(1rem, 1.25vw, 1.12rem)`), UI labels.
- **Monospace (`--font-mono`):** `JetBrains Mono`, ui-monospace, monospace — Selective use for eyebrows, tags, stack chips, nav links, and architecture flows (`--text-mono: 0.72rem`). Never used for long paragraphs.
- **Personal Script (`--font-script`):** `Alex Brush`, cursive — Reserved exclusively for the personal signature in the Hero.

---

## 4. Layout, Spacing & Motion Tokens

- **Spacing Scale:** `--space-1` (`4px`), `--space-2` (`8px`), `--space-3` (`12px`), `--space-4` (`16px`), `--space-5` (`24px`), `--space-6` (`32px`), `--space-8` (`48px`), `--space-12` (`64px`).
- **Container & Gutters:** `--container-max: 1320px`, `--gutter: clamp(20px, 4vw, 56px)`, `--section-py: clamp(56px, 7vw, 96px)`.
- **Radii & Elevation:** `--radius-sm: 3px`, `--radius-md: 6px`, `--radius-lg: 8px`; subtle `--shadow-sm` / `--shadow-md` / `--shadow-lg`.
- **Z-Index Layers:** `--z-base: 1`, `--z-sticky: 40`, `--z-modal: 80`, `--z-skip: 100`, `--z-offline: 120`.
- **Motion:** `--ease: cubic-bezier(0.16, 1, 0.3, 1)`, `--duration-fast: 160ms`, `--duration-base: 260ms`, `--duration-slow: 420ms`. Full `@media (prefers-reduced-motion: reduce)` support.

---

## 5. Component Conventions

- **Buttons (`.action-btn`, `.contact-pill-btn`):** Crisp `6px` (`--radius-md`) architectural rectangles with flat high-contrast fills (`--bg-dark`, `--accent`, `--bg-surface`), `1px` borders, and subtle `-1px` hover lift (zero rainbow gradients or `999px` pills).
- **Navigation (`.section-nav`):** Sticky translucent `#F5F5F0` bar with `2px` `--accent` active underline and `⌘K` command trigger.
- **Tags (`.tech-chip`):** `3px` radius, `--bg-canvas` background, `1px solid var(--line)`, monospace `0.68rem`.
- **Focus & Accessibility:** Unified `:focus-visible` `2px solid var(--accent)` ring; single `.skip-link`; `<dialog>` focus trap and focus restoration.

---

## 6. Section Redesign Blueprints (Phases 5–12)

1. **Hero & 3D Core (`A01`, `A02` — Phase 9 Completed):** Split editorial composition with fine-pointer portrait depth, `mountEngineeringCore3D` 3-layer conceptual stack (`src/motion.js`), sticky `.site-header` with `#scroll-progress-bar`, and muted-by-default audio.
2. **About, Achievements & Identity Card (Phase 7 Completed):** 2-column editorial narrative + Education/Leadership facts on left, redesigned Engineering Identity Card (`A10`) with fine-pointer tilt on right, and unified `#metrics` 4-card verified achievements strip below.
3. **Selected Work & Case Studies (Phase 6 Completed):** Filterable Flagship (2-col) + Supporting (3-col) grid (`All`, `Software Engineering`, `AI/ML`, `Robotics & IoT`, `Technical Product`) with authentic project previews, SVG architecture diagrams, off-screen-paused living graphics, lazy-loaded 6-DOF Robotic Arm simulator (`src/roboticArm.js`), and `#project-<id>` shareable case studies. Legacy `#lab` merged into `#work`.
4. **Experience (Phase 7 Completed):** Single-column MCMH HealthTech Solutions (MyClinic) presentation with interactive 5-tab Technical Contribution Explorer (`A09`), illustrative technology workflow diagram (`A05`), and verified PDF document actions.
5. **Technical Stack (`A08` — Phase 8 Completed) & Command Palette (`A12` — Phase 9 Completed):** 2-column Interactive Technical Skills Universe (`.skills-universe-layout`) with dynamic 7-category filter bar, native `<button class="skill-tile">` grid, sticky Inspector, clickable Skill-to-Project Evidence Map, and grouped `⌘K` search deep-linking directly into any skill or project.
6. **Contact & Footer (Phase 10 Completed):** Editorial closing composition (`#contact`) with primary email + Copy Email feedback, `.resume-access-card` (Software Engineer Intern Resume View/Download + MCMH Experience Letter View), interactive personal avatar (`avatar-wave.webp` with pointer-fine tilt, IntersectionObserver-gated breathing, and greeting cycle), and `.footer` with Back to Top, canonical `portfolio-135c5.web.app` link, and Privacy/Terms dialogs.

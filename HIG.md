# The Web HIG & Product Engine Contract - v1.29.1

## Executive Summary

The Web HIG defines design principles, normative requirements, information architecture, state machines, interaction rules, accessibility standards, security & privacy standards, and programmatic execution constraints for modern web applications, content, commerce, and server-driven web platforms.

This release adds a three-layer consumption model and archetype rule packs:

1. **[HIG-QUICK.md](./HIG-QUICK.md) (Layer 1)** — 98 imperative rules, ~5 minutes. **Default agent context.** Tell AI: *"Follow The Web HIG Quick Reference."*
2. **[HIG-LITE.md](./HIG-LITE.md) + [rules/](./rules/) + [framework/](./framework/) (Layer 2)** — Practical documentation with rule IDs, topic modules, and archetype packs.
3. **HIG.md (Layer 3)** — Complete normative specification (this document). Edge cases and CI gate definitions only.
4. **[HIG-CORE.md](./HIG-CORE.md)** — Session preamble: philosophy, vocabulary, archetype resolution, HIG-SIM-001.

Run `npm run validate` (or `node scripts/validate-hig.mjs`) to verify VERSION, manifest, and file integrity.

HIG-LITE and Level 2 modules are extracts of HIG — not separate standards. Every rule maps to a canonical rule ID here. When editing modules, keep them synchronized with this document.

The v1.6.0 P2 capability expansion remains in force:

1. **Layer 9: Security & Privacy** — CSP, XSS/CSRF mitigation, secure cookies, PII handling, auth UX, session management, and audit logging.
2. **Product UX taxonomies** — Error, empty-state, loading-state, notification, and search standards with explicit state-machine contracts.
3. **Forms contract** — Field grouping, validation timing, autocomplete, multi-step flows, and error summaries.
4. **Internationalization** — Pluralization, locale formatting, bidirectional text, and logical (not physical) layout coordinates.
5. **Data density standards** — Table density, truncation, virtualization, and bulk actions for Application/Dashboard archetypes.

### Document Structure

```
THE WEB HIG — three consumption layers
│
├── HIG-QUICK.md             ← Layer 1: Quick Reference (~5 min, 98 rules) — AI default
├── HIG-LITE.md              ← Layer 2: Practical summary with rule ID links
├── rules/ + framework/      ← Layer 2: topic modules, archetype packs, adapters
├── HIG.md                     ← Layer 3: complete specification (this file)
│
├── HIG-CORE.md              ← Session preamble (philosophy, archetypes)
├── rules/
│   ├── INDEX.md               ← Topic index + rule ID registry
│   ├── manifest.yaml          ← Machine-readable load triggers
│   ├── accessibility.md       ← Topic modules (17 topics)
│   ├── ux.md, forms.md, states.md, tokens.md, responsive.md, …
│   └── archetypes/            ← Per-archetype module preload lists
│
├── framework/
│   ├── react.md, next.md, vue.md, nuxt.md, astro.md
│
├── scripts/validate-hig.mjs   ← CI contract validation
├── VERSION                    ← Single version pin
│
├── Normative Vocabulary & Exception System
├── Layer 0: Applicability & Scope (Archetype Matrix)
├── Layer 1: UX Principles
├── Layer 2: Information Architecture & Product Standards
├── Layer 3: Visual, Design Token System & Container Engine
├── Layer 4: Reference Architecture, State Machines & Framework Adapters
├── Layer 5: Accessibility & Keyboard Navigation
├── Layer 6: Performance (Lab & Field)
├── Layer 7: AI & Agent Enforcement Contract
├── Layer 8: Quality Assurance & CI/CD Gates
└── Layer 9: Security & Privacy
```

This contract is organized into a **10-Layer Governance Framework** (Layers 0–9):

* **Layer 0: Applicability & Scope** — Page archetypes and which layers are mandatory per archetype.
* **Layer 1: UX Principles** — Ergonomic, spatial, motion, functional micro-animations, reduced-motion, and View Transitions guidelines.
* **Layer 2: Information Architecture & Product Standards** — Hierarchy, document fundamentals, progressive disclosure, empty states, onboarding, i18n/RTL.
* **Layer 3: Visual, Design Token System & Container Engine** — Typography, contrast-verified semantic combinations, container queries, fluid layouts, and three-tier token architecture.
* **Layer 4: Interaction, State Architecture & Data Protection** — Universal server-driven rendering model, state machines, optimistic UI, data persistence, and friction models.
* **Layer 5: Accessibility (a11y) & Keyboard Navigation** — WCAG 2.2 Level AA conformance, focus management, target sizes, and keyboard interaction patterns.
* **Layer 6: Performance & Web Vitals** — Lab vs. field metrics, Core Web Vitals, supporting metrics, and budget thresholds.
* **Layer 7: AI & Agent Enforcement Contract** — Rule IDs, severity, applicability, deterministic logic, and system-prompt contracts for AI coding agents.
* **Layer 8: Quality Assurance & CI/CD Gates** — Blocking, warning, and observation gates.
* **Layer 9: Security & Privacy** — CSP, XSS/CSRF, secure storage, PII masking, auth UX, session expiry, and audit logging.

---

## Normative Vocabulary

All requirements in this document use [RFC 2119](https://datatracker.ietf.org/doc/html/rfc2119) keywords:

| Keyword | Meaning |
| --- | --- |
| **MUST** | Mandatory — non-compliance is a defect |
| **MUST NOT** | Prohibited |
| **SHOULD** | Default recommendation — deviate only with documented justification |
| **SHOULD NOT** | Strongly discouraged |
| **MAY** | Permitted |
| **EXCEPTION** | Documented deviation from a rule (see Exception System below) |

---

## Exception System

Every machine-enforceable rule MUST support legitimate deviation. Exceptions require explicit justification and MUST NOT be used to bypass security, accessibility, or data-protection requirements.

```yaml
rule:
  id: HIG-CQ-001
  severity: warning
  requirement: prefer_container_queries_for_component_internal_layout
  exceptions:
    allowed:
      - viewport_or_environment_layout   # page shell, nav, safe-area
      - single_context_component         # one placement; simpler without @container
      - accessibility_preference
      - print
      - external_vendor_code
    requires_justification: true
rule:
  id: HIG-CQ-002
  severity: error
  requirement: require_container_queries_when_multi_context_reuse
  exceptions:
    allowed:
      - external_vendor_code
    requires_justification: true
```

**Agent rule:** The simplest implementation that satisfies applicable HIG requirements MUST be preferred. Do not satisfy a HIG rule by introducing unnecessary complexity (extra Suspense boundaries, containers, animations, ARIA, or client components).

---

## Layer 0: Applicability & Scope

> **Level 2 module:** [rules/applicability.md](./rules/applicability.md) · **Archetype packs:** [rules/archetypes/](./rules/archetypes/)

Not every rule applies to every page. A blog post does not need an async mutation state machine; a dashboard does. This layer defines page archetypes and the mandatory/optional matrix so that both humans and AI agents apply the correct subset.

### 0.1 Page Archetypes

* **Content / Marketing** — Landing pages, blogs, docs, campaign pages, portfolios, studio sites. Read-mostly, SEO-critical; may be document-dominant or expressive (see §0.3).
* **Commerce** — Product listings, PDPs, cart, checkout. Mixed read/write, conversion-critical, payment-sensitive.
* **Application / Dashboard** — Authenticated tools, admin panels, data workflows. Write-heavy, state-heavy, RBAC-governed.
* **Auth / Account** — Sign-in, sign-up, recovery, settings. Security- and privacy-sensitive.

### 0.2 Applicability Matrix

| Capability | Content/Marketing | Commerce | Application | Auth/Account |
| --- | --- | --- | --- | --- |
| Layer 1 UX, motion, micro-animations & View Transitions | ✅ | ✅ | ✅ | ✅ |
| Layer 2 Document fundamentals (lang, landmarks, metadata) | ✅ | ✅ | ✅ | ✅ |
| Layer 2 SEO / structured data | ✅ | ✅ | ⚪ Optional | ⚪ |
| Layer 2 URL-as-state sync | ⚪ (filters if present) | ✅ (facets/pagination) | ✅ | ⚪ |
| Layer 2 Unsaved-changes protection | ⚪ | ✅ (checkout) | ✅ | ✅ (settings) |
| Layer 3 Tokens, typography & Container Queries | ✅ | ✅ | ✅ | ✅ |
| Layer 4 Global state machine & streaming boundaries | ⚪ | ✅ (dynamic views) | ✅ | ✅ |
| Layer 4 Optimistic mutation / server mutation model | ❌ | ⚪ (cart only) | ✅ | ⚪ |
| Layer 4 RBAC visibility guardrails | ❌ | ⚪ | ✅ | ✅ |
| Layer 2 Error / empty / loading taxonomies | ⚪ | ✅ | ✅ | ✅ |
| Layer 2 Forms contract | ⚪ | ✅ (checkout) | ✅ | ✅ (settings) |
| Layer 2 Search standard | ⚪ | ✅ | ✅ | ⚪ |
| Layer 2 Notifications taxonomy | ⚪ | ✅ | ✅ | ✅ |
| Layer 2 i18n / localization | ⚪ | ✅ | ✅ | ⚪ |
| Layer 3 Data density standards | ❌ | ⚪ | ✅ | ⚪ |
| Layer 5 WCAG 2.2 AA | ✅ | ✅ | ✅ | ✅ |
| Layer 5 Browser permissions UX | ⚪ | ⚪ | ✅ | ⚪ |
| Layer 6 Performance (lab + field) | ✅ | ✅ | ✅ | ✅ |
| Layer 9 Security & Privacy | ✅ | ✅ | ✅ | ✅ |
| Layer 1 Expressive surface baseline (**HIG-EXP-***) | ⚪ | ❌ | ❌ | ❌ |

Legend: ✅ Mandatory · ⚪ Conditional (apply where the feature exists) · ❌ Not applicable.

Accessibility (Layer 5), tokens/typography (Layer 3), and performance (Layer 6) are **universal** and never optional.

### 0.3 Expressive surfaces

> **Level 2 module:** [rules/expressive-surface.md](./rules/expressive-surface.md)

Content routes MUST declare a **surface** in product scope (**HIG-EXP-001**). If undeclared, treat as **document**.

| Surface | Description |
| --- | --- |
| **document** | Default — reading order matches structure; **HIG-MOT-003** applies in full. Content routes may use the bounded Tier 2 spatial allowance in §1.5. |
| **hybrid** | Document spine plus expressive regions — **HIG-EXP-002** through **HIG-EXP-012** mandatory |
| **experience** | Motion, scroll, or time as primary structure — **HIG-EXP-002** through **HIG-EXP-012** mandatory |

Application, commerce checkout, and auth routes MUST use **document** surface regardless of visual treatment on marketing pages elsewhere.

---

## Layer 1: Universal UX Principles

> **Level 2 modules:** [rules/animation.md](./rules/animation.md) · [rules/expressive-surface.md](./rules/expressive-surface.md)

### 1.1 Direct Manipulation & Motion Ergonomics

* **Spatial Origin:** UI elements MUST originate from their logical trigger point (modals expand out from the clicked button; slide-overs anchor to the active edge).
* **Physics-Based Curves:** Use non-linear cubic-bezier momentum curves (`cubic-bezier(0.16, 1, 0.3, 1)`) rather than linear or basic `ease-in-out` transitions. Application-authored CSS MUST NOT use `transition: all` — enumerate the specific properties being animated. (External/vendor CSS is out of scope.)
* **Input Feedback Threshold:** Every user interaction MUST produce an immediate local visual acknowledgement (hover, active press state, focus ring, or pending loader) without waiting for asynchronous network I/O. Prefer functional micro-animations (§1.4) over instant jumps when motion is allowed.

### 1.2 Native View Transitions API

When enhancing navigation with motion, use `document.startViewTransition()` for updates within the current document. For eligible navigation between same-origin documents, opt in with `@view-transition { navigation: auto; }` in both documents. Firefox 162, Chrome 126, and Safari 18.2 are the first stable versions in their respective engines with cross-document support. [Browser compatibility](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@view-transition)

Keep ordinary links and normal navigation behavior when the transition is skipped or unavailable. Respect reduced motion, preserve logical reading order and expected focus, scroll and history behavior, and let users interact before animation completes. Review rapid navigation, duplicate names, and Back and Forward with and without back/forward-cache restoration. The same pseudo-elements can style either kind of transition:

```css
/* Standard cross-fade transition fallback */
::view-transition-old(root),
::view-transition-new(root) {
  animation-duration: var(--duration-base); /* 180ms */
  animation-timing-function: var(--ease-out-momentum);
}

/* Explicit element morphing */
.card-hero {
  view-transition-name: hero-card-active;
}
```

* **Rule (HIG-VT-001):** A `view-transition-name` MUST uniquely identify an element within a single transition capture unless an intentional grouping strategy is being used. Duplicate names within the same capture context cause layout engine animation collisions.

### 1.3 Reduced Motion & Animation Safety

Motion is an enhancement, never a dependency. Respect `prefers-reduced-motion: reduce` as a **mandatory HIG requirement**. This exceeds the minimum WCAG 2.2 AA baseline. [WCAG 2.3.3 Animation from Interactions](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html) is a Level **AAA** criterion — the HIG treats reduced-motion support as mandatory regardless.

```css
@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
    /* Scroll and view timelines ignore time duration. */
    animation-timeline: auto !important;
  }

  ::view-transition-group(*),
  ::view-transition-old(*),
  ::view-transition-new(*) {
    animation: none !important;
  }
}
```

A very small `animation-duration` does **not** stop scroll-linked progress. `animation-timeline: auto` returns those animations to the document timeline so the duration rule can apply. Browsers that do not support `animation-timeline` ignore that declaration.

* Replace transform/momentum animations with instant state changes or a minimal opacity fade, or provide an equivalent static/simplified path that satisfies **HIG-EXP-003** on hybrid/experience content surfaces.
* Disable parallax, auto-playing carousels, native View Transitions morphing, and decorative looping motion on **document** surfaces and on application/commerce/auth routes. On content surfaces declared **hybrid** or **experience**, ambient or narrative motion MAY be permitted when it satisfies §1.5 (**HIG-EXP-006**) and reduced-motion parity (**HIG-EXP-003**).

#### Scroll-driven animations

CSS scroll-driven animations are motion. `animation-timeline` with `scroll()`, `view()`, or a named scroll or view timeline, and script-created `ScrollTimeline` or `ViewTimeline` objects, tie progress to scroll position or an element's passage through a scrollport. Scroll-triggered animations start or change playback at a scroll threshold and then progress on a time-based timeline. Both are subject to **HIG-A11Y-001**.

[MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/animation-timeline) lists the core CSS scroll-timeline features as **Baseline 2026, newly available** since October 2026. Check the exact features used against the project's supported browsers and provide a usable static path when support is missing. Feature detection can include `animation-range` when the effect relies on it.

Classify page-level scroll motion by purpose and apply **HIG-EXP-006**, **HIG-EXP-013**, and **HIG-EXP-014** where applicable. **HIG-MOT-003** applies on document surfaces and on interactive controls. See the [scrollytelling example](./rules/expressive-surface.md#scrollytelling-informative).

Under `prefers-reduced-motion: reduce`, scroll-driven animations MUST be disabled or returned to the document timeline (`animation: none`, or `animation-timeline: auto` or `none`) and replaced by a static equivalent that keeps the same information and actions. Declaring the scroll-driven rule only inside `@media (prefers-reduced-motion: no-preference)` meets the same obligation. Verify keyboard scrolling, 200% zoom, and programmatic scrolling (`scrollTo`, `scrollBy`, or focus movement). A pointer-wheel check is not sufficient. Movement that hides required content, or that is the only way to reach a destination, still fails **HIG-EXP-002** and **HIG-EXP-005**.

A static check MAY flag scroll-driven CSS whose reduced-motion style does not reset `animation-timeline` or disable the animation. That flag does not decide necessity or distraction. Those judgments stay manual. The check does not see Web Animations API timelines.

#### Pointer-driven animations (informative)

[Pointer-driven Animations Module Level 1](https://www.w3.org/TR/2026/WD-pointer-animations-1-20261124/) (First Public Working Draft, 24 November 2026) introduces pointer progress timelines. Animation progress follows pointer position across an element rather than elapsed time. The draft provides CSS declarations and a Web Animations API interface. It is a Working Draft, not a Recommendation, and not a baseline. Do not add an automated audit rule for it yet.

Pointer-driven animation is motion under **HIG-A11Y-001**, with time-driven and scroll-driven animation. Pointer position must not be the only way to discover essential information. Keyboard and touch need an equivalent path to the same information and actions. Under `prefers-reduced-motion: reduce`, disable or neutralize pointer-driven effects. A shortened `animation-duration` is not enough when progress is tied to the pointer rather than to time. Decorative movement must not interfere with reading, focus, or interaction. Presence of a pointer timeline is not a pass. See the [27 November research disposition](./docs/research/2026-11-27-brief.md).

#### CSS `random()` (informative)

[Firefox 161](https://developer.mozilla.org/en-US/docs/Mozilla/Firefox/Releases/161) adds CSS `random()`. Use a deterministic fallback and check the project’s browser matrix before enabling it. Use it for decorative variation. Do not use it for a semantic or essential layout decision, and do not use it for text or control colors that can fail contrast. Keep visual regression captures deterministic. No new conformance requirement.

#### Animated images (informative)

The outcome is the same for every animation technology. When [WCAG 2.2.2 Pause, Stop, Hide](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html) applies, provide a visible, keyboard-operable pause or stop, keep the duration inside that criterion, and decide whether the movement is essential. CSS, script, video, canvas, declarative images, and inline SVG are all in scope. The duration override in the reduced-motion block above does not pause a GIF, animated PNG, animated WebP, or SVG image.

[CSS Image Animation Module Level 1](https://www.w3.org/TR/css-image-animation-1/) (Working Draft, 7 November 2026) proposes `image-animation: normal | paused | stopped | running` and `:animated-image`. The pseudo-class matches an element that represents a declarative image only when that image is actually animated. The draft covers GIF, animated PNG, animated WebP, and SVG loaded as a separate image resource. It does not apply to video, canvas, or an `svg` element inlined in HTML. It is not a W3C Recommendation, not Baseline, and not an endorsed technique. A non-normative example in the draft pauses some CSS images under `prefers-reduced-motion` while leaving `img` animations running. Do not copy that example.

Where an implementation sets the property, that is supporting evidence only. The audit still checks the user control, the duration, and whether the movement is essential. Absence of the property is not a failure. Presence of the property is not a pass. Until stable cross-engine support exists, keep a static image, video controls, or a script control that works in the supported matrix. See the [13 November research disposition](./docs/research/2026-11-13-brief.md) and the [animated-image fixture](./examples/audit-fixtures/animated-images/README.md).

For scale or zoom transitions and animated charts, the [transition guidance](./rules/animation.md#scale-and-chart-transitions-informative) gives review cases for preserving context, keeping motion optional, and conveying the same information in static states.

### 1.4 Functional Micro-Animations

Micro-animations are **functional feedback only** — never decorative flourish. They exist to acknowledge input, clarify state change, or communicate progress. Brand personality MAY live in timing tokens and easing, not in idle ornament.

#### Allowlist (required when the control exists)

| Interaction | Duration token | Typical duration | Notes |
| --- | --- | --- | --- |
| Hover / focus affordance | `--duration-fast` | 100–150 ms | MUST NOT block pointer travel across dense controls |
| Press / active acknowledgment | `--duration-fast` | 100–150 ms | Tied to Input Feedback Threshold (§1.1) |
| Toggle / checkbox / switch | `--duration-base` | 150–200 ms | Show the state transition clearly |
| Inline validation appear/dismiss | `--duration-base` | 150–200 ms | Prefer opacity; avoid layout shift |
| Pending / loading indicator | continuous only while pending | — | MUST stop immediately when settled |
| Toast / snackbar enter | `--duration-slow` | 200–250 ms | Exit faster than enter (`--duration-base`) |
| Modal / overlay open | `--duration-slow` | 200–250 ms | Close at `--duration-base` (150–200 ms) |

#### Deny list

* Decorative loops, idle wiggles, continuous brand ornaments, and autoplay attention-grabbers.
* Parallax, scroll-jacking, and large-field oscillations.
* **Micro-feedback** MUST NOT exceed **300 ms** unless an explicit exception is documented. (Page transitions, large overlays, complex spatial transitions, and accessibility-oriented transitions are not subject to this cap.)
* JS main-thread animation libraries for micro-feedback when CSS transitions/animations suffice.
* Animating layout properties (`width`, `height`, `top`, `left`, `margin`, `padding`, `border-width`) for micro-feedback.

#### Implementation rules

* **Micro-feedback properties:** Micro-feedback SHOULD use `transform` and `opacity` whenever practical. Other properties require explicit justification. This keeps micro-motion off the layout/paint path and protects interaction latency budgets.
* **Tokenized timing:** reference Layer 3 motion tokens (`--duration-*`, `--ease-out-momentum`) — do not invent per-component millisecond values.
* **CSS-first:** prefer CSS transitions/animations over `requestAnimationFrame` or JS tween libraries for allowlisted micro-feedback.
* **Reduced motion:** §1.3 still applies — under `prefers-reduced-motion: reduce`, replace spatial micro-motion with instant state changes or a minimal opacity fade.
* **One job:** a micro-animation MUST communicate exactly one of: affordance, acknowledgment, state change, or progress. If removing it loses no information and no feedback, it belongs on the deny list.

* **Page-level motion (HIG-MOT-003):** On document content routes, the bounded Tier 2 allowance in §1.5 applies alongside the deny list. On hybrid and experience content routes, **HIG-EXP-006** governs page-level effects. The deny list applies in full to interactive controls on every surface.

### 1.5 Expressive Surface Baseline

> **Level 2 module:** [rules/expressive-surface.md](./rules/expressive-surface.md)

Fluid, scroll-driven, and motion-forward marketing surfaces MUST satisfy **HIG-EXP-001** through **HIG-EXP-012** when scope declares **hybrid** or **experience**. This baseline targets the majority of modern portfolio, agency, and campaign sites without prescribing visual patterns.

On document content routes, **HIG-EXP-006** permits bounded Tier 2 spatial motion using transform and opacity only, subject to the [matrix constraints](./rules/motion-tiers.yaml), including content and reduced-motion parity. **HIG-MOT-003** continues to prohibit parallax, scroll-jacking, and large-field oscillations on document surfaces.

| Rule ID | Requirement (summary) |
| --- | --- |
| **HIG-EXP-001** | Declare `surface` in product scope; default **document** |
| **HIG-EXP-002** | Primary message and CTAs understandable without motion or scroll performance |
| **HIG-EXP-003** | Reduced-motion **parity** — equivalent hierarchy and actions, not strip-only |
| **HIG-EXP-004** | Keyboard-reachable nav / work index escape hatch |
| **HIG-EXP-005** | Scroll capture MUST NOT be the only navigation mechanism |
| **HIG-EXP-006** | Surface × motion_class permission matrix ([motion-tiers.yaml](./rules/motion-tiers.yaml)) |
| **HIG-EXP-013** | Motion Tier 0–3 + ambient class definitions |
| **HIG-EXP-014** | Classify every page-level motion effect (`data-hig-motion-class`) |
| **HIG-EXP-007** | Required meaning in DOM reading order |
| **HIG-EXP-008** | No autoplay audio; pause decorative media when document hidden |
| **HIG-EXP-009** | Custom scroll regions keyboard operable with visible focus |
| **HIG-EXP-010** | Primary content available without client enhancement |
| **HIG-EXP-011** | Kinetic type — one canonical copy; decorative repeats `aria-hidden` |
| **HIG-EXP-012** | Same stable Core Web Vitals obligations; experimental soft-navigation variants are not a substitute pass; LCP not blocked by motion shell |

Normative detail and agent workflow: [rules/expressive-surface.md](./rules/expressive-surface.md).

For scroll snapping, active chapter navigation, and reading progress indicators, see the [scroll navigation guidance](./rules/expressive-surface.md#scroll-navigation-informative). Review scroll reachability, programmatic chapter state, and orientation without the visual indicator.

---

## Layer 2: Information Architecture & Product Standards

> **Level 2 modules:** [rules/ux.md](./rules/ux.md) · [rules/states.md](./rules/states.md) · [rules/forms.md](./rules/forms.md) · [rules/search.md](./rules/search.md) · [rules/notifications.md](./rules/notifications.md) · [rules/i18n.md](./rules/i18n.md)

### 2.1 Document Fundamentals

#### Universal (all archetypes)

Every page MUST ship:

* **HIG-DOC-001 — Language:** `<html lang="…">` set correctly (and `dir` where relevant).
* **HIG-DOC-002 — Landmarks:** A document MUST contain exactly one primary `<main>` landmark. Nested browsing contexts (e.g. iframes) are separate documents with their own landmark sets. Use `<header>`, `<nav>`, `<footer>`, `<aside>`, etc. when their corresponding semantic regions exist — they are not universally mandatory. Interactive elements MUST use native semantics (`<button>`, `<a>`), never `<div onClick>`.
* **HIG-DOC-003 — Title:** A unique, descriptive `<title>`.
* **HIG-DOC-004 — Viewport:** Responsive viewport meta tag.
* **HIG-DOC-005 — Responsive images (CLS-safe):** Every `<img>` declares intrinsic `width`/`height` or an `aspect-ratio`; use `srcset`/`sizes` for resolution switching. Lazy-load non-critical images where appropriate; avoid lazy-loading the LCP candidate and other immediately needed content. The LCP candidate SHOULD be discoverable early and MAY use `fetchpriority="high"` when appropriate. Choose image **transfer formats by measured outcome** — responsive sizing, quality appropriate to the content, transfer cost, and LCP impact — not by format fashion. Emerging formats such as JPEG XL MAY be offered only through progressive enhancement (normally `<picture>` with a broadly supported fallback such as AVIF, WebP, or JPEG). Teams SHOULD compare encodings on representative images for their actual sets. Do not treat JPEG XL (or any single next-gen format) as the default sole source while multi-engine support and field evidence remain incomplete.
* **HIG-DOC-006 — Fonts:** Fonts MUST use `font-display: swap` or `optional`. Preload only critical font resources when field/lab evidence demonstrates a benefit — preloading every font can hurt performance.

#### SEO / shareable (Content, Commerce — where applicable)

* **HIG-SEO-001:** Meta description and canonical URL where duplication is possible.
* **HIG-SEO-002:** Open Graph and platform-specific social metadata for shareable pages.
* **HIG-SEO-003:** JSON-LD structured data (`Article`, `Product`, `BreadcrumbList`, `Organization`) where the archetype warrants it.

### 2.2 Container-Aware Component Layouts

* **Primary Content Prominence:** Primary tasks and core operational data occupy the reading-order start — the **block-start / inline-start** region (not physical top-left/top-right coordinates).
* **Navigation Depth:** Core features SHOULD be reachable through a predictable and discoverable navigation path, targeting ≤3 user navigation steps where practical. A global command palette MAY supplement but MUST NOT be the sole path to a feature.
* **Progressive Disclosure:** Complex settings, deep parameters, and secondary metadata SHOULD be deferred to expandable accordions, secondary tabs, or drill-down slide-over sheets.

### 2.3 Navigation Architecture, Command Palette & Deep-Linking

* **URL as Single Source of Truth:** Every distinct layout view, active tab, page filter, search query, and pagination offset MUST be bidirectionally synced with URL query parameters (e.g., `/orders?status=shipped&page=2&sort=date_desc`).
* **Command Palette:** A global command palette by the `Cmd/Ctrl+K` convention is permitted as a documented exception to Layer 5's conflict rule. It MUST activate only when the document has focus and no input is capturing text, MUST NOT be the sole path to a feature, and MUST provide a visible trigger button.
* **Unsaved Changes & Data-Loss Protection** (Commerce/App/Auth):
  * Track form dirty state dynamically.
  * Use SPA route guards or framework navigation blockers as primary interception.
  * Use `beforeunload` as a secondary backstop for tab close / external reload.
  * Implement `localStorage`/`IndexedDB` auto-save drafts for multi-step forms.

For click-through stories, walkthroughs, and drill-down stories, see the [guided navigation guidance](./rules/ux.md#guided-navigation-informative). For configurators, 360° product spins, and 3D models, see the [commerce guidance](./rules/archetypes/commerce.md#product-inspection-and-configuration-informative).

#### Returning from detail (informative)

When a split view collapses to a single pane, keep the selected record open. Provide a return route to its originating list. Resize while reading a record, return, and check the filters, item position and focus. See [collection filters and return state](#collection-filters-and-return-state-informative).

### 2.4 Destructive Actions & Permission Guardrails

* **Role-Based Visibility** (App/Auth): Hide or explicitly disable actions that exceed a user's RBAC permissions. If disabled due to permissions, explain required administrative privileges on focus/hover.
* **Destructive Flow Friction:** Irreversible operations MUST require an intentional multi-step modal with explicit confirmation input (typing the resource name or `DELETE`).
* **Deletion models** — distinguish by severity:

```
User requests delete
       ↓
Soft delete / reversible state
       ↓
Undo window
       ↓
Permanent commit
```

| Type | Pattern |
| --- | --- |
| **Reversible deletion** | MAY use optimistic removal when the system supports reliable rollback or soft deletion |
| **Soft deletion** | Hide from UI; retain recoverable state server-side |
| **Irreversible deletion** | Multi-step confirmation; MUST NOT use conventional optimistic confirmation |
| **Financial / legal action** | Explicit confirmation; idempotency protection required (§4.5) |

Destructive mutations MUST NOT use conventional optimistic confirmation. Reversible deletion MAY use optimistic removal with an undo window (5–10 s toast) when the system supports reliable rollback or soft deletion — the backend need not literally delay the mutation if soft-delete semantics provide reversibility.

### 2.5 Error UX Taxonomy

Every error state MUST map to a defined category with prescribed UI behavior:

| Category | UI behavior |
| --- | --- |
| **Validation** | Inline field errors; focus first invalid field; preserve user input |
| **Authentication** | Clear re-auth prompt; do not expose whether account exists |
| **Authorization** | Explain insufficient permissions; offer escalation path if applicable |
| **Network** | Retry action; preserve form state; indicate connectivity status |
| **Timeout** | Retry with backoff; show elapsed wait if helpful |
| **Conflict** | Present diff/merge/overwrite options (§4.5) |
| **Rate limit** | Inform user of wait period; disable submit until eligible |
| **Server (5xx)** | Generic error message; retry; log correlation ID internally |
| **Offline** | Degraded mode indicator; queue actions where supported (§4.6) |
| **Partial failure** | Per-item error states; summarize success/failure counts |
| **Unknown** | Fallback error with retry and support contact; never silent failure |

Errors MUST NOT rely on color alone. Each error MUST include text and, where applicable, an icon or pattern.

**Route and feature module failures** — The error recovery contract also applies when a code-split route or feature fails to load. Show meaningful error text and a visible, keyboard-operable recovery action; preserve user input through failure and recovery. Keep the fallback and recovery control outside the failed module so they remain available. A retry that fails again returns to the error state rather than leaving an indefinite spinner or blank screen.

Choose recovery for the supported browser matrix: retrying `import()` is one option, not a prescribed implementation. Some engines cache failed module loads; a refreshed or versioned module URL, or a reload with draft restoration, may be needed. Do not replay consequential mutations as part of module recovery (§4.5). See the [module failure review fixture](./examples/audit-fixtures/module-load-recovery/README.md).

### 2.6 Empty-State Taxonomy

Empty states MUST be categorized and designed accordingly:

| Type | Purpose | Required elements |
| --- | --- | --- |
| **First-use** | Onboard new users | Explanation, primary CTA to create/add |
| **No results** | Search/filter returned nothing | Clear message, suggest broadening criteria |
| **Filtered empty** | Active filters exclude all items | Show active filters; offer clear-filters action |
| **Permission empty** | User lacks access | Explain required permission; no misleading CTAs |
| **Error empty** | Data failed to load | Error message with retry |
| **Offline empty** | No connectivity | Offline indicator; queued actions if supported |
| **Completed** | All tasks done | Positive confirmation; suggest next action |

### 2.7 Loading-State Taxonomy

Loading states MUST be differentiated — never use a generic spinner for all async operations:

| Type | When | UI pattern |
| --- | --- | --- |
| **Initial loading** | First page/data fetch | Full-page or region skeleton matching final layout |
| **Background refresh** | Stale-while-revalidate | Subtle indicator; preserve existing content (§4.3) |
| **Mutation pending** | Form submit / action in flight | Disable trigger; inline spinner on action |
| **Skeleton** | Known layout, unknown content | Layout-matching placeholder shapes |
| **Progressive stream** | Streaming server render | Incremental content reveal at boundaries |
| **Pagination loading** | Next/previous page fetch | Inline loader in pagination control or table footer |
| **Infinite-scroll loading** | Scroll-triggered fetch | Bottom sentinel with loader; preserve scroll position |

### 2.8 Internationalization & Localization

Applications with multiple locales MUST support:

* **Pluralization** — locale-aware plural rules (not hard-coded English forms).
* **Date/time formatting** — locale-aware display; store/transmit in ISO 8601 UTC.
* **Number & currency formatting** — locale decimal separators, grouping, currency symbols.
* **Timezone** — display in user's timezone; store in UTC.
* **Locale-aware sorting** — use `Intl.Collator` or equivalent, not ASCII sort.
* **Text expansion** — layouts MUST accommodate 30–40% longer translated strings without breaking.
* **CJK typography** — appropriate line-height, word-break, and font fallbacks for CJK scripts.
* **Bidirectional text** — support RTL locales with `dir="rtl"` and logical CSS properties.

**Layout coordinates MUST use logical properties** — `block-start`, `inline-start`, `margin-inline`, `padding-block` — not physical `top`/`left`/`right`/`bottom` for layout rules. Physical coordinates MAY appear only in non-localizable decorative contexts.

### 2.9 Search Standard (Commerce / Application)

Search flows MUST follow this state machine (**HIG-SRCH-001**):

```
[input] ──debounce──> [pending] ──┬──> [results]
                                  ├──> [no results]
                                  └──> [error]
```

Requirements:

* **HIG-SRCH-002:** Debounce input (typically 200–400 ms); show pending indicator after debounce threshold.
* **HIG-SRCH-003:** Results MUST support keyboard navigation (arrow keys, Enter to select).
* **HIG-SRCH-004:** Search query MUST sync to URL where search is a primary navigation pattern (§2.3).
* **HIG-SRCH-005:** No-results and error states MUST follow §2.5 / §2.6 taxonomies.
* **HIG-SRCH-006:** Recent searches MAY be persisted locally; persisted searches MUST respect privacy settings (Layer 9).

#### Collection filters and return state (informative)

In a catalog with an Apply button, show the applied filters beside the results and let the user remove each one. Keep draft selections in the filter panel until Apply. When results settle, announce the count if known, or explain that no items match and offer a way to revise the filters. Keep focus on the active control. Only the latest request may update results or announce their status.

Put shareable query, filters and sort in the collection URL when appropriate for the data. Keep sensitive search terms private. Keep draft choices, focus and scroll position local to the visit. Browser Back and the detail page’s return link should recover the applied state and the originating item, including items loaded on later pages. Use native history and scroll restoration where sufficient. If the item has disappeared, restore valid filters and return to the results heading with a short explanation.

For suggestions, make the consequence of selection clear: filling the query, choosing a value, or opening a detail page. Follow the existing combobox keyboard pattern where applicable. With pagination, Load more or an endless feed, keep later results and destinations beyond the list reachable with supported inputs.

**Manual review.** On mobile, apply two facets, remove one, reach zero matches, then recover. Delay an older request until after a newer one returns. Check the results, focus and announcement. Open a later item and try both return routes. Open the shared URL in a fresh session and verify the applied state without the previous visit’s draft or focus.

### 2.10 Notifications Taxonomy

| Type | Duration | Use when |
| --- | --- | --- |
| **Toast / snackbar** | 4–10 s (dismissible) | Transient success/failure feedback; undo actions |
| **Inline status** | Persistent until resolved | Field-level or section-level status within context |
| **Banner** | Persistent until dismissed or resolved | System-wide alerts, maintenance, policy notices |
| **Modal** | Until user acts | Requires decision; blocks interaction |
| **System notification** | OS-managed | Background events when tab is inactive (requires permission §5.5) |

Toasts MUST NOT stack beyond 3 visible simultaneously. Critical errors SHOULD use banners or modals, not toasts alone.

### 2.11 Forms Contract

Forms MUST follow these standards (Commerce checkout, Application settings, Auth flows):

| Concern | Requirement |
| --- | --- |
| **Field grouping** | Related fields grouped with `<fieldset>`/`<legend>` or visual grouping with programmatic association |
| **Labels** | Every input MUST have a visible, programmatically associated `<label>` |
| **Help text** | Supplementary guidance linked via `aria-describedby` |
| **Validation timing** | Inline on blur for field-level; on submit for form-level; never validate before user interaction unless pre-filled |
| **Server validation** | Map server errors to specific fields; preserve all user input |
| **Autocomplete** | Use appropriate `autocomplete` tokens for common fields (name, email, address, cc-*) |
| **Password managers** | Do not block autofill; use standard input types and `autocomplete="current-password"` / `"new-password"` |
| **Input types** | Use semantic types (`email`, `tel`, `url`, `number`) for mobile keyboard optimization |
| **Keyboard behavior** | Enter submits single-field forms; Tab order follows visual order |
| **Multi-step forms** | Show progress indicator; preserve state between steps; allow back navigation |
| **Draft persistence** | Auto-save drafts for forms >3 fields or multi-step flows (§2.3) |
| **Error summary** | On submit failure, focus error summary linking to first invalid field |

#### Reviewing and resuming a task (informative)

In a multi-step application, show the current step and which answers still need work. At review, give each answer an Edit link to its field and a clear route back to review. Keep the other answers intact. When a changed answer invalidates a later step, mark it for review before commitment. On resume, identify the last saved step and any expired answers. Preserve recoverable values within the existing storage and privacy rules.

**Manual review.** Resume an incomplete application, edit one reviewed answer and submit an invalid value. Follow the error summary to that field, correct it and return to review. Check focus, the other answers and the updated completion state. See [partial batch outcomes](#partial-batch-outcomes-informative).

---

## Layer 3: Visual, Design Token System & Container Engine

> **Level 2 modules:** [rules/tokens.md](./rules/tokens.md) · [rules/responsive.md](./rules/responsive.md) · [rules/data-density.md](./rules/data-density.md)

### 3.1 Design Token Architecture

Tokens follow a **true three-tier structure**: **Global (Raw) → Semantic → Component**. Raw scale values live in Tier 1 as primitives; components consume Tier 3, which maps to Tier 2.

**Contrast verification** applies to semantic foreground/background and UI-state **combinations** — not to raw tokens in isolation. A token like `--pr-blue-500` has no contrast ratio by itself; contrast is a relationship. All semantic foreground/background and UI-state combinations MUST be contrast-verified using WCAG 2.2 contrast algorithms for:

* Text/background combinations
* Interactive states (hover, active, disabled)
* Focus indicators
* Meaningful graphical objects

```css
:root {
  /* Tier 1: Global Primitive Tokens */
  --pr-blue-500: #2563eb;
  --pr-blue-600: #1d4ed8;
  --pr-blue-400: #60a5fa;
  --pr-slate-900: #0f172a;
  --pr-slate-600: #475569;
  --pr-slate-500: #64748b;
  --pr-slate-400: #94a3b8;
  --pr-slate-100: #f1f5f9;

  --pr-emerald-700: #047857;
  --pr-emerald-500: #059669;
  --pr-amber-700:   #b45309;
  --pr-amber-500:   #d97706;
  --pr-red-600:     #dc2626;
  --pr-red-700:     #b91c1c;

  /* Spacing, layout, elevation */
  --space-1: 0.25rem;
  --space-2: 0.5rem;
  --space-3: 0.75rem;
  --space-4: 1rem;
  --space-6: 1.5rem;
  --space-8: 2rem;
  --space-12: 3rem;
  --space-16: 4rem;

  --size-radius-sm: 6px;
  --size-radius-md: 10px;
  --size-radius-lg: 16px;
  --size-measure-max: 75ch;
  --size-control-height-sm: 32px;
  --size-control-height-md: 40px;
  --size-control-height-lg: 48px;
  --size-border-width: 1px;
  --size-border-width-focus: 3px;

  --z-dropdown: 100;
  --z-sticky: 200;
  --z-overlay: 300;
  --z-modal: 400;
  --z-toast: 500;

  --shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.05);
  --shadow-md: 0 4px 6px rgba(0, 0, 0, 0.07);
  --shadow-lg: 0 10px 15px rgba(0, 0, 0, 0.10);

  --breakpoint-page-sm: 640px;
  --breakpoint-page-md: 768px;
  --breakpoint-page-lg: 1024px;
  --breakpoint-page-xl: 1280px;

  /* Tier 1: Motion primitives (functional micro-animations §1.4) */
  --duration-instant: 0ms;
  --duration-fast: 100ms;
  --duration-base: 180ms;
  --duration-slow: 250ms;
  --ease-out-momentum: cubic-bezier(0.16, 1, 0.3, 1);

  /* Tier 2: Semantic Tokens (Light Baseline) */
  --surface-base: #ffffff;
  --surface-raised: var(--pr-slate-100);
  --surface-overlay: rgba(255, 255, 255, 0.90);

  --text-primary: var(--pr-slate-900);   /* ~16:1 on base */
  --text-secondary: var(--pr-slate-600); /* ~7.5:1 on base */
  --text-muted: var(--pr-slate-500);     /* ~4.8:1 on base */

  --brand-primary: var(--pr-blue-500);
  --brand-hover: var(--pr-blue-600);
  --focus-ring: var(--pr-blue-600);      /* ~5.2:1 on base */

  --status-success: var(--pr-emerald-500);
  --status-warning: var(--pr-amber-500);
  --status-danger:  var(--pr-red-600);

  --status-success-text: var(--pr-emerald-700);
  --status-warning-text: var(--pr-amber-700);
  --status-danger-text:  var(--pr-red-700);

  --radius-sm: var(--size-radius-sm);
  --radius-md: var(--size-radius-md);
  --radius-lg: var(--size-radius-lg);
  --line-measure-max: var(--size-measure-max);

  --motion-duration-fast: var(--duration-fast);
  --motion-duration-base: var(--duration-base);
  --motion-duration-slow: var(--duration-slow);
  --motion-ease-out: var(--ease-out-momentum);

  /* Tier 3: Component Tokens */
  --button-bg: var(--brand-primary);
  --button-bg-hover: var(--brand-hover);
  --button-fg: var(--surface-base);
  --input-border: var(--text-muted);
  --input-focus-ring: var(--focus-ring);
  --card-surface: var(--surface-raised);
  --card-radius: var(--radius-md);
}

/* System preference (default) */
@media (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]) {
    --surface-base: #090d16;
    --surface-raised: #1e293b;
    --surface-overlay: rgba(15, 23, 42, 0.90);
    --text-primary: #f8fafc;
    --text-secondary: #cbd5e1;
    --text-muted: var(--pr-slate-400);
    --brand-primary: #3b82f6;
    --brand-hover: #60a5fa;
    --focus-ring: #60a5fa;
    --status-success: #34d399;
    --status-warning: #fbbf24;
    --status-danger:  #f87171;
    --status-success-text: #34d399;
    --status-warning-text: #fbbf24;
    --status-danger-text:  #f87171;
  }
}

/* Explicit application-level theme selection */
:root[data-theme="dark"] { /* same dark overrides */ }
:root[data-theme="light"] { /* light overrides */ }
```

**Corner shape (informative).** Prefer native `corner-shape: squircle` for decorative squircles. Pair it with the component’s `border-radius` token so browsers without support render ordinary rounded corners. Chrome and Safari ship the property, with Firefox support limited to preview builds as of December 2026. The rounded fallback is acceptable without reproducing the squircle through SVG, masks, or extra markup. Allow padding for the shaped corners, keep focus indicators visible, and communicate any state or meaning through another cue such as visible text. Verify both shapes at high zoom and in forced colors, including with long localized text. See the [compatibility table](https://caniuse.com/mdn-css_properties_corner-shape) and [audit fixture](./examples/audit-fixtures/native-overlays-and-corners/README.md#decorative-corners).

Applications SHOULD support system preference by default, while allowing application-level theme selection (`system` / `light` / `dark`) where appropriate.

#### Supported color schemes

Pages that support light and dark appearances MUST declare those schemes in the initial document, before any JavaScript runs. Declare them with a `color-scheme` meta element in the document head, with the `color-scheme` property on `:root` or `body` in CSS that applies on first paint, or with both.

When both schemes are supported, declare `light dark`. Author the dark appearance with semantic tokens and `prefers-color-scheme` or an explicit theme, then re-verify contrast for every semantic combination in that appearance. A `light dark` declaration is what tells Safari 27.3 Adaptive Dark Mode to leave the page alone ([WebKit, 3 November 2026](https://webkit.org/blog/18541/introducing-adaptive-dark-mode/)).

`color-scheme: light only`, and the matching meta value, is a narrow opt-out for a surface that must stay light. It is not the default. Safari 27.3 beta 1 did not support the `only` keyword. Do not rely on it until a build in the supported browser matrix honors it.

Safari Adaptive Dark Mode can repaint a light page that does not declare supported schemes. It may change CSS colors and gradients, recolor some SVG images and simple bitmap logos, and turn off some masks or `mix-blend-mode` effects. Canvas content is left unchanged. The page cannot observe the repaint: script-visible and computed colors remain the authored values.

Contrast checks, including automated checks, therefore measure authored colors. They do not measure what Safari displays. Text, focus, hover, SVG logos, transparent images, and canvas content can fail visually while those checks stay green. When Safari is in the supported matrix, reviewers MUST capture those cases with a screenshot or other visual record. The [manual fixture](./examples/audit-fixtures/safari-27-3-adaptive-dark-mode.md) is the procedure. Results are not established by this repository.

Safari’s aim of 4.5:1 text contrast after transformation is not WCAG conformance and does not satisfy **HIG-A11Y-002**. Judge contrast on the authored interface, including focus, hover, and non-text UI, in each supported scheme.

### 3.2 Container Queries Engine

**HIG-CQ-001 (SHOULD):** Component-internal layout adaptation SHOULD use `@container` when layout depends on the space allocated by the parent — not the viewport width alone.

**HIG-CQ-002 (MUST):** When a component is reused in parent contexts with materially different inline sizes, its layout structure changes with available width, and viewport `@media` would produce incorrect layout in at least one placement, the component MUST adapt via container queries (or an equivalent container-size signal) — not viewport breakpoints alone.

**HIG-SIM-001:** MUST NOT add wrapper containers or `container-type` solely to satisfy container-query rules when viewport `@media`, intrinsic sizing, or single-context layout is the simpler correct approach.

When adaptation genuinely depends on viewport or environment (page shell, global navigation, safe-area, full-bleed regions), viewport or environment `@media` is appropriate.

```css
.component-container {
  container-type: inline-size;
  container-name: card-grid;
}

.product-card {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

@container card-grid (min-width: 420px) {
  .product-card {
    flex-direction: row;
    align-items: center;
  }
}
```

**Responsive query roles:**

| Query type | Purpose |
| --- | --- |
| `@container` | Component-internal layout (allocated inline size) |
| `@media` (viewport) | Page layout, navigation structure |
| `@media` (preferences) | Accessibility (`prefers-reduced-motion`), user preferences (`prefers-color-scheme`), print |
| `@media` (environment) | Viewport/device signals when genuinely required for page chrome or environment |

`@media (prefers-reduced-motion: reduce)` and similar preference queries are legitimate even inside component stylesheets.

#### Foldable devices and device posture (informative)

The [Device Posture API](https://www.w3.org/TR/device-posture/) became a Candidate Recommendation Draft on 17 November 2026. It defines `navigator.devicePosture.type` (`continuous` or `folded`), a `change` event on `navigator.devicePosture`, the `device-posture` CSS media feature, and WebDriver commands that simulate a posture. A device that does not fold reports `continuous`. The draft says it is implemented in Chromium-based browsers, and that WebKit and Mozilla have not published formal positions. It is not a cross-browser baseline. A `device-posture` query is an environment query in the table above, not a replacement for container queries.

Nothing here is a new requirement. The layout MUST work with no posture signal, because most browsers and devices will never send one. A posture-specific layout is an enhancement. Do not add a mandatory device-posture requirement to a project because a foldable layout exists. The draft’s accessibility considerations translate into the following review guidance:

* **Hinge and fold area.** Do not place an important control, especially a button, where the fold or hinge falls. Centered dialogs are an easy way to put their buttons there on a symmetrical fold. The draft notes touch is less precise there and text can distort.
* **Large contiguous content.** Do not span a video, photograph, or other large item across the fold when the device is folded. Place it on one side, for example fullscreen content above or below the fold.
* **One posture is not the product.** Do not design for a single posture. People change posture for their own needs, as they change orientation. Where a posture-specific layout exists, let the person keep the layout they prefer, and keep the continuous layout complete.
* **Announce significant change.** When a posture change moves the content a person is working with (for example a video to the top screen and comments below), announce it through an accessible status message. Do not announce every reflow. Keep focus on the control or content the person was using, and keep the DOM order and focus order logical in both postures (**HIG-A11Y-002**, WCAG 2.2 AA).
* **Reflow and zoom still apply.** The 200% text-zoom and reflow requirement (§5.1) does not change in a folded posture.
* **Test assistive technology.** Check a screen reader and keyboard in each posture the product supports, not only a visual comparison.

**Test design.** Use WebDriver posture simulation where the test browser supports it, and a physical foldable when one is available. Check content placement, focus order, announcements, and reflow in both postures, and confirm the continuous layout in a browser that sends no posture signal. See the [device-posture fixture](./examples/audit-fixtures/device-posture/README.md). Posture changes need a physical action, so a person confirms the announcement and the feel of the layout. This is informative guidance and manual or integration review, not a static scan or a new rule ID. See the [20 November research disposition](./docs/research/2026-11-20-brief.md).

### 3.3 Data Density Standards (Application / Dashboard)

Data-heavy interfaces MUST use tokenized density levels (**HIG-DEN-001**):

| Token | Row height | Use case |
| --- | --- | --- |
| `--density-compact` | 32–36 px | Dense dashboards, admin tables |
| `--density-default` | 40–48 px | Standard application tables |
| `--density-comfortable` | 52–56 px | Primary workflows, touch-friendly |

Additional requirements:

* **HIG-DEN-002:** Numeric data MUST be right-aligned (or `text-align: end`); text left-aligned (`start`).
* **HIG-DEN-003:** Long text MUST truncate with ellipsis and expose the full value on hover/focus or through an expand action.
* **HIG-DEN-004:** Horizontal scroll MUST be a last resort; prefer column hiding/reordering at container breakpoints.
* **HIG-DEN-005:** Table headers SHOULD stick on scroll for datasets >10 rows.
* **HIG-DEN-006:** Multi-select tables MUST show visible selection count and a batch action bar.
* **HIG-DEN-007:** Operational data requiring URL state SHOULD use pagination over infinite scroll; infinite scroll is permitted for feed/browse patterns.
* **HIG-DEN-008:** Datasets >100 rows SHOULD use virtual scrolling to maintain performance (Layer 6).

For paged and progressively loaded collections, review [filter and return behavior](#collection-filters-and-return-state-informative).

---

## Layer 4: Interaction, State Architecture & Data Protection

> **Level 2 modules:** [rules/architecture.md](./rules/architecture.md) · [rules/mutations.md](./rules/mutations.md) · [framework/](./framework/)

### 4.1 Server-Driven & Progressive Rendering Architecture

Modern hybrid web applications MUST separate server rendering from interactive client islands. This is a **framework-neutral reference architecture** — not all frameworks implement it as React Server Components (RSC).

```
[Incoming Request]
        │
        ▼
[Server Rendering]
        │
        ▼
[Progressive / Streaming Rendering]
        │
        ▼
[Hydration Boundaries]
        │
        ▼
[Interactive Client Islands]
        │
        ▼
[Server Mutation]
        │
        ▼
[Pending]
        │
        ▼
[Optimistic (when eligible)]
        │
        ▼
[Confirmed / Failed]
```

**Universal standards:**

1. **Server First:** Default to server rendering. Add client interactivity only when attaching state, browser event listeners, or lifecycle effects.
2. **Streaming boundaries:** Every independently slow, progressively renderable, or failure-isolatable asynchronous UI region SHOULD have an explicit loading/streaming boundary with a layout-matching skeleton. Do not add meaningless Suspense/streaming wrappers around fast or atomic regions.

#### Framework Adapters

| Universal concept | React / Next.js | Vue / Nuxt | Astro |
| --- | --- | --- | --- |
| Server rendering | React Server Components | SSR / server components | `.astro` server components |
| Client interactivity | `'use client'` directive | `<ClientOnly>` / `.client.vue` | `client:*` islands |
| Streaming boundary | `<Suspense fallback={…}>` | `<Suspense>` (Vue 3) | slot streaming |
| Server mutation | Server Actions | server API routes + form actions | server endpoints |
| Pending state | `useFormStatus`, `useActionState` | form pending refs | island pending UI |
| Optimistic update | `useOptimistic` | manual optimistic state | island-level state |

RSC is the React/Next.js implementation of server-driven rendering — not a universal label for all hybrid rendering.

### 4.2 Async Mutation & Server Action State Model

Server-driven mutations MUST follow an explicit status wrapper:

```
[idle] ──> [submitting / pending] ──> [optimistic_render] ──┬──> [confirmed / revalidated]
                                                             │
                                                             └──> [failed] ──> [rollback + toast_retry]
```

* **Form pending states:** Forms executing server mutations MUST handle native pending states and supply immediate visual feedback (disabling submit triggers, displaying pending spinners) without waiting for server response round-trips.
* **Optimistic eligibility:** Optimistic rendering is allowed **only for low-consequence, reversible mutations** (toggles, likes, cart item counts). Destructive mutations MUST NOT use conventional optimistic confirmation (§2.4).

### 4.3 Data Freshness & Stale States

Dashboards and data-heavy views MUST handle explicit freshness states:

| State | UI behavior |
| --- | --- |
| **Fresh** | Display current data; no indicator needed |
| **Stale** | Show data with subtle staleness indicator; background refresh permitted |
| **Refreshing** | Show non-blocking refresh indicator; preserve existing data |
| **Failed refresh** | Retain stale data with error indicator and retry action |

### 4.4 Network & Error States

Applications MUST define UI behavior for:

| Failure type | Minimum UI |
| --- | --- |
| **Offline** | Degraded mode indicator; queue local mutations where supported |
| **Timeout** | Retry with backoff; preserve user input |
| **Server error (5xx)** | Error message with retry; do not lose form state |
| **Rate limited (429)** | Inform user; suggest wait/retry |
| **Authorization failure (401/403)** | Redirect or inline permission message |
| **Conflict (409)** | Present conflict resolution UI (see §4.5) |
| **Partial failure** | Show per-item error states; do not fail the entire view silently |

### 4.5 Concurrency, Conflict & Idempotency

**Conflict handling** (collaborative/operational applications):

```
User A updates ──> User B updates ──> Conflict detected ──> Resolve / merge / overwrite
```

**Idempotency:** Important mutations (payments, orders, deletes, publishes, invites) SHOULD use idempotency keys at the product/API layer to protect against double-clicks, retries, network failures, and mobile reconnection.

**Retry rules:**

| Mutation type | Retry policy |
| --- | --- |
| Idempotent reads | Safe to retry |
| Idempotent writes (with key) | Safe to retry |
| Non-idempotent mutations | MUST NOT blind-retry |
| Destructive actions | MUST NOT auto-retry |
| Payments | Idempotency key required; no blind retry |

#### Partial batch outcomes (informative)

After a batch update, identify which items succeeded, which failed and which still await confirmation. Offer a retry for unresolved items only when it is safe under the retry rules above. Reconcile unknown outcomes before resubmitting. Test a mixed result and verify that retrying leaves completed items alone.

For a reorderable list, offer labeled Move up and Move down buttons alongside dragging. After a move, keep focus with the item and expose its new position, such as “Delivery, 2 of 5.” Test keyboard operation and a single-pointer tap independently.

#### Variant selection and checkout (informative)

Show the selected variant in text beside its swatch and keep the image, price and availability in sync. Before commitment, show the selected items, quantities, delivery charges, taxes and payable total. Label provisional amounts as estimates. Make guest checkout visible where offered.

Across a payment redirect or embedded checkout, retain eligible cart items and an order reference. Show pending or unknown while reconciling the verified transaction state. Show confirmation only on verified success. On confirmed failure or cancellation, explain how to resume safely. While an earlier attempt is unresolved, offer a status check and avoid initiating a second payment. Apply the existing payment idempotency rules to retries.

**Manual review.** Choose an unavailable variant and check the text feedback. Change delivery and review the revised total. Return from checkout once with confirmation delayed and once after cancellation. Check the retained items, displayed state, and that a safe retry produces a single order and payment.

### 4.6 Offline & Degraded Mode (Application/Dashboard)

```
online ──> degraded ──> offline ──> local pending mutation ──> sync ──> conflict ──> resolved
```

Applications that support offline operation MUST define sync, conflict resolution, and user-visible status for each stage.

---

## Layer 5: Accessibility (a11y) & Keyboard Navigation

> **Level 2 module:** [rules/accessibility.md](./rules/accessibility.md)

### 5.1 Standards Baseline

* **Conformance:** WCAG 2.2 Level AA conformance is mandatory across all public and internal interfaces. The HIG does not redefine individual success criteria — refer to the [official WCAG 2.2 specification](https://www.w3.org/TR/WCAG22/) and [Understanding documents](https://www.w3.org/WAI/WCAG22/Understanding/). AAA is targeted where practical (e.g. reduced motion per §1.3).
* **Text Contrast:** Standard text ≥4.5:1; large text (≥24px, or ≥18.66px bold) ≥3:1. Non-text UI (icons, borders, focus indicators, status fills) ≥3:1. Measure authored colors. A browser repaint that computed styles cannot see, including Safari Adaptive Dark Mode (§3.1), is not this measurement. A browser’s stated 4.5:1 target is not evidence that the page conforms.
* **Zoom & reflow:** Content MUST remain usable at 200% text zoom. Where applicable, support 400% reflow without horizontal scrolling for standard content layouts. Text MUST be resizable without loss of content or functionality. Verify zoom and reflow in the supported browsers. An engine fix in a Technology Preview does not change that requirement for stable releases.

### 5.2 Native HTML Over ARIA

Native semantic HTML MUST be preferred over ARIA when equivalent native semantics exist. Example: use `<button>` instead of `<div role="button">`.

**Accessible name and description** — Every control that requires a name MUST expose a correct accessible name (and description when needed) as computed by the **user agent**, not by a simplified authoring checklist. The platform algorithm is documented in [Accessible Name and Description Computation 1.2](https://www.w3.org/TR/accname-1.2/) (Working Draft, updating [AccName 1.1](https://www.w3.org/TR/accname-1.1/)). Authors, linters, and agents MUST NOT treat a fixed attribute priority list as authoritative when it disagrees with the browser accessibility tree.

**Authoring preference** (ergonomic guidance — not a substitute for the platform algorithm):

1. Prefer visible text and native labeling (`<label>`, button text, `<img alt>`).
2. Use `aria-labelledby` when composing a name from existing visible text.
3. Use `aria-label` only when visible text is insufficient.
4. Prefer `aria-describedby` for descriptions; `aria-description` participates in description computation where supported — verify the result in the accessibility tree.

Pay special attention when light-DOM or attribute heuristics diverge from browsers: shadow roots and slots, CSS-generated content and whitespace normalization, hidden referenced subtrees, embedded controls, and roles that prohibit naming. Prefer inspecting the browser accessibility tree for audits. AccName 1.2 remains a Working Draft — do **not** treat its newer wording as an independent HIG conformance requirement beyond what user agents already expose.

Avoid unnecessary ARIA.

Keep essential meaning in the document and preserve the semantics of frames people need to reach. Safari 27.3 ships accessibility fixes for generated list markers, nested-frame navigation, and accessible names and descriptions. Recheck any compatibility workaround in the supported browser and assistive-technology matrix before retiring it. See the [Safari 27.3 regression matrix](./examples/audit-fixtures/safari-27-3-voiceover.md).

#### HTML in canvas (informative)

Prefer a semantic DOM interface (**HIG-A11Y-003**, and **HIG-EXP-007** where that rule applies). Chrome 157 ships HTML-in-Canvas after an origin trial. DOM children drawn into a 2D, WebGL, or WebGPU canvas can remain exposed to the accessibility tree and can support selection, forms, find-in-page, translation, and indexing. The feature is a [WICG proposal](https://github.com/WICG/html-in-canvas/) and, at this release, Chromium-only. Chrome documents [feature detection and a fallback](https://developer.chrome.com/blog/html-in-canvas).

HTML-in-Canvas does not by itself meet this standard. It may qualify for a product only when that implementation is shown to provide all of the following:

* Accessible names, roles, states, and geometry
* Keyboard operation and screen-reader operation
* Text zoom, reflow, and forced-colors behavior
* DOM geometry and pixel geometry that stay synchronized
* A usable fallback in browsers that do not support the feature

Do not add an audit rule until another engine implements HTML-in-Canvas and independent assistive-technology testing exists. Pixel-only controls remain insufficient for an essential task.

### 5.3 Keyboard Focus & Interaction

* **Visible Focus Indicator:** All interactive controls MUST display an explicit, high-contrast indicator (`outline: 3px solid var(--focus-ring); outline-offset: 2px;`). The focus ring itself MUST have sufficient contrast against adjacent backgrounds and MUST NOT be obscured by adjacent elements. Never `outline: none` without a custom equivalent.
* **Focus Trapping:** Modal dialogs MUST implement actual focus containment:
  * Focus MUST move into the dialog when opened.
  * Focus MUST NOT escape the dialog while it is active (Tab/Shift+Tab cycle within).
  * Focus MUST return to the originating control when closed.
  * `aria-modal="true"` communicates modality to assistive technologies but does **not** itself create a focus trap.
* **Focus Restoration:** Closing a dialog/popover MUST return focus to the originating trigger.
* **Skip Links:** Provide a "Skip to main content" link as the first tabbable element.

**Keyboard interaction patterns** — implementations MUST follow platform conventions for:

| Widget | Expected behavior |
| --- | --- |
| Dialog | Escape closes; focus trap; initial focus on first focusable or title |
| Menu | Arrow keys navigate; Escape closes; typeahead |
| Tabs | Arrow keys switch tabs; Tab moves to panel |
| Combobox | Arrow keys + typeahead; Enter selects |
| Listbox | Arrow keys navigate; multi-select with modifier |
| Accordion / disclosure | Enter/Space toggles; arrow keys between headers |
| Sortable table | Keyboard-accessible sort controls |
| Drag/drop | Keyboard alternative MUST exist |

#### Native dialog dismissal and hint popovers (informative)

Prefer `<dialog closedby="any">` when an outside press can safely dismiss the dialog. Keep a visible close control and test Escape and supported platform close gestures. Where dismissing would discard edits or bypass a destructive-action decision, route dismissal through an explicit guard. For example, intercept the dialog’s cancelable `cancel` event and route close controls through the same decision before calling `close()`. Use `closedby="none"` only when the interface provides the appropriate dismissal path. Test that the guard still works when the browser ignores `closedby`. For custom overlays, use `CloseWatcher` where supported to receive platform close requests and provide a keyboard and visible-control path across the supported browser matrix.

Use `popover="hint"` for brief, noninteractive help that can appear while an auto popover is open. Open the hint on keyboard focus as well as pointer hover, keep it available when the pointer moves onto it, and support Escape without moving focus away from the trigger. Keep essential instructions visible outside the hint. Inline help is a fallback when a browser does not support hint popovers. Verify initial focus and focus restoration for dialogs and popovers that move focus. See [WCAG 2.2 SC 1.4.13](https://www.w3.org/WAI/WCAG22/Understanding/content-on-hover-or-focus.html) and the [audit fixture](./examples/audit-fixtures/native-overlays-and-corners/README.md).

#### Embedded content and programmatic focus (informative)

The outcome in this section does not change: focus moves into a dialog, stays there while it is modal, and returns to the trigger. What changes is whether script in an embedded frame can cause the first of those. Chrome 158 (stable 17 November 2026) and Edge 158 (19 November) add the [`focus-without-user-activation`](https://chromestatus.com/release-notes/158) Permissions Policy. The default allowlist is `*`, so it is opt-in. An embedder sets it with a `Permissions-Policy` response header or an iframe `allow` attribute. When it is denied for the frame that starts the change, the browser blocks these programmatic focus changes:

* `element.focus()` and `window.focus()`
* `autofocus`
* The focusing steps of a dialog or popover

Three exceptions apply. A frame with transient user activation can still move focus. A frame that already has focus, or contains it, can still move focus inside its own subtree. A focused parent can delegate focus to a child frame, including one that has the policy denied. User-initiated focus, such as a click or Tab, is never blocked. Chromium’s separate restriction on `autofocus` in cross-origin iframes is unchanged, so allowing the policy does not enable it. No Safari or Firefox support is claimed. Treat the policy as a Chromium feature, not a baseline.

**A dialog or popover can still open when its focus step is blocked.** A cross-origin authentication, payment, or application widget can therefore open a dialog and leave keyboard focus outside it. Do not assume an automatic focus move succeeded because the dialog is visible.

* **Embedded content.** Where practical, open a dialog or popover from the user-activation handler that caused it, such as a click or key press. A dialog opened later from a timer, a network response, or a `postMessage` may no longer have transient activation. After opening programmatically, check where focus landed. If it did not enter the dialog, keep the dialog and its controls reachable by keyboard, and keep a visible way to proceed or dismiss it. Do not suppress the dialog and do not claim the focus requirement is met. A blocked move is not a reason to drop focus return on close (**HIG-A11Y-008**).
* **Embedders.** Deny the policy deliberately and test the result. If an embedded frame must take focus, for example an authentication, payment, or application widget, deliver focus by delegation from a focused parent after a user action, or leave the policy allowed for that frame. Do not deny the policy for a frame whose task needs a dialog and then leave the keyboard user to find it.
* **Do not assume.** A component that works in a top-level page can behave differently in a frame, so test it in a frame, not only in isolation.

**Integration test.** Add an iframe fixture with the policy denied and run it as a manual or integration test. Open a dialog and a popover from a click and from a timer. Confirm that user-initiated focus (click, Tab, Shift+Tab) works, that every control in the open dialog is keyboard-reachable, that Escape and the close control work, and that focus returns to the trigger. Repeat with focus delegated from the parent. See the [embedded-frame focus fixture](./examples/audit-fixtures/embedded-frame-focus/README.md). This is not a static HTML scanning rule: the header, the `allow` attribute, and the runtime behavior come from different documents. No new rule ID and no change to **HIG-A11Y-008**. See the [20 November research disposition](./docs/research/2026-11-20-brief.md).

For interactive video, annotations, comparison sliders, scrubbers, magnifiers, and lightboxes, see the [interactive media guidance](./rules/accessibility.md#interactive-media-and-inspection-informative). Review keyboard operation and single-pointer alternatives to dragging independently.

#### Interactive data and maps (informative)

For a yield chart, a text summary can answer a trend question. For exact comparisons, provide accessible values with units, time range and relevant uncertainty. For a map of pickup sites, let users find and select a site in a list. Keep the pin and list selection synchronized, label the reset control, and preserve focus in the view being used. Announce a committed selection without announcing every pan or hover. For a calculator, show the inputs, units and assumptions alongside the result and label estimates.

**Manual review.** Look up the same value or place in both views. Select and clear a result using keyboard and touch. Disable the enhanced visual and verify that the underlying question can still be answered. See the [accessibility module](./rules/accessibility.md#interactive-data-and-maps-informative).

### 5.4 Target Sizes

The HIG distinguishes **WCAG-aligned minimums** from **HIG ergonomic guidance**. Do not treat 44×44 CSS px as mandatory for conformance.

| Size | Normative level | Role |
| --- | --- | --- |
| **24×24 CSS px** | **MUST** (**HIG-A11Y-007**) | **Minimum normative baseline** aligned with WCAG 2.2 Success Criterion 2.5.8 (Target Size Minimum) Level AA. [WCAG-defined exceptions](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) apply; the HIG does not redefine them. |
| **44×44 CSS px** | **SHOULD** | **HIG ergonomic recommendation** for primary touch interactions. Not a WCAG AA floor and not part of **HIG-A11Y-007** enforcement. |

Primary touch controls SHOULD target 44×44 CSS px where practical (padding, hit slop, or control size). Failing to meet 44×44 is not a **HIG-A11Y-007** defect if the 24×24 minimum (or a WCAG exception) is satisfied.

### 5.5 Browser Permissions UX

When requesting browser capabilities, applications MUST:

| Permission | UX requirement |
| --- | --- |
| **Camera / microphone** | Explain why before prompt; show active indicator while in use; easy dismiss |
| **Clipboard** | Request only on explicit user action (copy/paste button); show success/failure feedback |
| **Geolocation** | Explain benefit; offer manual location entry as fallback |
| **Notifications** | Explain value; never request on first visit; respect OS-level denial |
| **File system** | Trigger only from explicit file picker or drag-drop zone |
| **Downloads** | Confirm large downloads; show progress; handle blocked popups gracefully |

Permission prompts MUST NOT appear without prior in-app explanation. Denied permissions MUST degrade gracefully with alternative workflows — never block core functionality silently.

**Location accuracy (informative).** The [Geolocation API](https://www.w3.org/TR/geolocation/) (Candidate Recommendation Draft, 18 November 2026) defines `coords.accuracy` as a radius at the 68% confidence level, one standard deviation. About one time in three the true position is outside it. Describe a result as approximate. Do not draw the radius as a guaranteed boundary, and do not use it alone for a decision that depends on being inside an area, such as eligibility, delivery, or safety. Platform providers differ, and a reported value is only as good as the provider’s own estimate. Offer manual location entry (above) and let a person correct the position.

Test location features per feature, not once for the site: permission prompt, grant, denial, and revocation; the timeout; a cached position and a fresh acquisition after a cache miss; and each error state (permission denied, position unavailable, timeout) with the manual fallback. Use geolocation emulation where the test browser supports it. A real device still confirms the platform provider. This is spec review guidance with no new rule ID. See the [20 November research disposition](./docs/research/2026-11-20-brief.md).

---

## Layer 6: Performance & Web Vitals

> **Level 2 module:** [rules/performance.md](./rules/performance.md)

Performance requirements are split into **lab (CI)** and **field (RUM)** contexts (**HIG-PERF-002**). Synthetic lab tests measure interaction latency but are **not equivalent** to field Interaction to Next Paint (INP).

### 6.1 Core Web Vitals & Supporting Performance Metrics

#### Core Web Vitals (field RUM / SLO monitoring)

Projects MUST protect Core Web Vitals thresholds for applicable routes (**HIG-PERF-001**):

| Metric | HIG Target | HIG Acceptable | Gate type |
| --- | --- | --- | --- |
| Interaction to Next Paint (INP) | ≤ 100 ms | ≤ 200 ms | Field SLO |
| Largest Contentful Paint (LCP) | ≤ 1.2 s | ≤ 2.5 s | Lab + Field |
| Cumulative Layout Shift (CLS) | ≤ 0.02 | ≤ 0.10 | Lab + Field |

#### Supporting metrics

| Metric | HIG Target | HIG Acceptable | Gate type |
| --- | --- | --- | --- |
| Time to First Byte (TTFB) | ≤ 200 ms | ≤ 800 ms | Lab + Field |
| Synthetic interaction latency | ≤ 100 ms | ≤ 200 ms | Lab / CI |

TTFB is **not** a Core Web Vital. It is a supporting performance metric.

### 6.2 Lab Performance (CI)

Lab/CI gates SHOULD enforce (**HIG-PERF-002**):

* Synthetic interaction latency (not field INP)
* LCP, CLS, TTFB (synthetic)
* JS execution time
* Bundle size budgets

#### Long animation frame diagnostics

Chrome 157 can report style time separately from layout time on the Long Animation Frames API ([Chrome 157 release notes](https://chromestatus.com/release-notes/157)). The split is not available in every major browser. Feature-detect it. When the fields exist, use them to explain a poor Interaction to Next Paint. Do not treat a missing field as zero.

| Field | What a high value suggests |
| --- | --- |
| `styleDuration` | Rendering-phase style cost. Inspect selector complexity, how widely a change invalidates style, and frequent class or custom-property updates. |
| `layoutDuration` | Rendering-phase layout cost. Inspect geometry work, DOM size, and containment. |
| `forcedStyleDuration` | A script forced style synchronously, for example `getComputedStyle()` after a DOM or style write. |
| `forcedLayoutDuration` | A script forced layout synchronously, for example `getBoundingClientRect()` or `offsetWidth` after a DOM or style write. |

When those fields are absent, keep the combined style-and-layout timing (`forcedStyleAndLayoutDuration`, and the frame’s combined style-and-layout duration). Do not invent a split. [Chrome’s INP guidance](https://developer.chrome.com/docs/modern-web-guidance/guides/performance/identify-inp-causes) uses that same fallback.

This is diagnostic data under **HIG-PERF-002**. It MUST NOT add a pass/fail threshold, and it MUST NOT change Core Web Vitals scoring or the §6.1 targets.

### 6.3 Field Performance (RUM)

Field monitoring/SLO gates SHOULD track:

* INP, LCP, CLS, TTFB (real user measurements)

Field INP MUST be treated as a monitoring/SLO gate — not as a deterministic build-failure result from synthetic tests.

#### Stable Core Web Vitals and experimental soft navigations

**HIG-PERF-001** and **HIG-PERF-002** judge the **stable** Core Web Vitals: LCP, INP, and CLS as used by Search Console. The §6.1 thresholds are unchanged.

The September 2026 Chrome UX Report dataset, published 13 October 2026, also exposes experimental LCP, INP, and CLS variants that include Chromium soft navigations:

| Experimental metric | What it adds |
| --- | --- |
| `experimental_largest_contentful_paint_with_softnavs` | LCP across hard and soft navigations |
| `experimental_interaction_to_next_paint_with_softnavs` | INP per hard navigation and per soft navigation, rather than one value for the whole SPA session |
| `experimental_cumulative_layout_shift_with_softnavs` | CLS per view, across hard and soft navigations |

These fields are in the CrUX BigQuery dataset, the CrUX API, and the CrUX History API. [CrUX release notes](https://developer.chrome.com/docs/crux/release-notes) also record a CrUX Vis update for this dataset. The data is Chrome field data. Soft-navigation detection uses Chromium's soft-navigation measurement and does not describe other engines. Chrome has said it aims to graduate the metrics in May 2027, subject to feedback. Until graduation, Search Console continues to use the stable scores. That date is not a HIG schedule.

Any performance report that shows these values, including the separate HIG Audit site, MUST:

* show the stable series and the experimental series separately
* label the experimental series as experimental
* record the CrUX **dataset month** (the collection period; September 2026 for the 13 October 2026 publication)
* keep a separate pass/fail for each series

An experimental pass does not satisfy **HIG-PERF-001**. An experimental miss does not, by itself, fail **HIG-PERF-001**. Do not retune the §6.1 targets against the experimental distribution. This repository records the reporting contract; it does not deploy the audit site.

### 6.4 Performance Budgets

Beyond Web Vitals, projects SHOULD define budgets for (**HIG-PERF-003**):

| Budget | Purpose |
| --- | --- |
| Initial JS | First-load JavaScript weight |
| Total JS | Aggregate JavaScript |
| CSS | Stylesheet weight |
| Image weight | Per-page image payload |
| Font weight | Font file payload |
| Third-party JS | External script weight |
| Hydration time | Client island hydration duration |
| Long tasks | Main-thread blocking |
| DOM size | Node count limits |

**Shared compression dictionaries (informative).** Firefox 161 adds Compression Dictionary Transport. Chrome has supported it since version 130. Safari remains a compatibility limit. It is an optional transport optimization for resources that change relatively little between releases, such as JavaScript bundles. The server has to negotiate the dictionary and vary the cache correctly. Measure the transfer and any LCP change. Do not assume a saving, and do not treat dictionary support as a conformance pass or as a Core Web Vitals result.

### 6.5 Regression-Based Gates

Absolute thresholds alone are insufficient. PRs that increase initial JS by >10% (or other project-defined regression thresholds) SHOULD fail unless explicitly approved — even when the application remains below the absolute limit (**HIG-PERF-004**).

### 6.6 Resource adaptation (informative)

The [Compute Pressure API Level 1](https://www.w3.org/TR/compute-pressure/) (Candidate Recommendation Draft, 21 November 2026) lets a page observe CPU pressure and reduce work before contention, thermal throttling, and input delay degrade the experience. The states are `nominal`, `fair`, `serious`, and `critical`. Chromium-based browsers implement it. WebKit has published an opposing position. Mozilla’s position is pending. It is not a cross-browser baseline.

Do not require the API. Do not add it to Core Web Vitals scoring or to **HIG-PERF-001**. Compute Pressure is a resource-adaptation mechanism, not a replacement for the stable LCP, INP, and CLS series.

When an application does adapt to pressure:

* Do not automatically drop accessibility-critical content. When pressure rises in a video conference, prioritize the sign-language interpreter and other streams the person has pinned. If an essential stream cannot be sustained, tell the person what changed and offer an accessible way to recover. Let the person pin essential streams, and keep that choice.
* A load or pressure indicator must communicate through more than color (**HIG-A11Y-002**).
* A notice that functionality is restricted must be available to assistive technology and dismissible without an unnecessary interruption of the task.
* The browser’s own notice that pressure observation is active, and the option to block or dismiss it, belong to the browser. The site does not replace that control.

Exercise each resource-adaptation feature that the application implements, including its ordinary behavior when a signal is unavailable. For applications that use Compute Pressure, where the test browser supports it, use the specification’s virtual pressure sources to simulate a constrained device. Check that adaptation happens, that status is understandable without color alone, and that pinned content stays. This is a conditional integration test, not a static scan and not a new rule ID. See the [compute-pressure fixture](./examples/audit-fixtures/compute-pressure/README.md) and the [27 November research disposition](./docs/research/2026-11-27-brief.md).

---

## Layer 7: AI & Agent Enforcement Contract

> **Level 2 module:** [rules/ai-enforcement.md](./rules/ai-enforcement.md)

Deterministic, machine-readable rules for system prompts, AI coding workflows (Cursor, Claude Code, GitHub Copilot), and automated analysis.

**Product-repo adoption:** see [INTEGRATION.md](./docs/governance/INTEGRATION.md) for an efficient workflow (pin the contract → archetype map → **HIG-QUICK default context** → **HIG-LITE + rules/*.md on feature work** → thin agent rules → PR checklist → CI). Copy-paste templates live in [examples/agent-rules/](./examples/agent-rules/). Agents should load [HIG-QUICK.md](./HIG-QUICK.md) by default, then [HIG-LITE.md](./HIG-LITE.md) and [rules/manifest.yaml](./rules/manifest.yaml) modules — not the full HIG on every task.

### 7.1 Rule Schema

Every machine rule MUST include:

```yaml
rules:
  - id: HIG-UX-001
    rule: logical_properties
    severity: error          # error | warning | info
    requirement: "Use CSS logical properties (margin-inline, inset-inline-start)"
    archetypes: [content, commerce, application, auth]
    autofix:
      allowed: false
      requires_review: true
    exceptions:
      allowed: [external_vendor_code]
      requires_justification: true
```

**Severity levels:**

| Level | CI behavior |
| --- | --- |
| `error` | Blocking — fails build/PR |
| `warning` | Advisory — reported, does not block |
| `info` | Observation — logged for tracking |

#### Agent consumption metadata

Accessibility, forms, motion, and performance rules carry consumption metadata in [rules/agent-consumption.yaml](./rules/agent-consumption.yaml). Agents load that record with the rule. Each reviewed record has:

| Field | Meaning |
| --- | --- |
| `maturity` | `stable` for a current requirement. An experimental technique is not given a record here. |
| `minimum_browser_target` | The project’s supported matrix, and any feature that must not be required outside it. |
| `fallback` | What still has to work when the preferred technique is absent. |
| `automated_checks` | What a static or runtime check may flag. A flag is not the whole requirement. |
| `manual_checks` | What a person still has to confirm. |
| `source_date` | The date that record was reviewed. |

This metadata is packaging. It does not add a rule ID, change a severity, or change a conformance score. Where Web HIG and Modern Web Guidance 1.0 differ, the reason is in the [13 November disposition](./docs/research/2026-11-13-brief.md). Do not import that vendor guidance in place of these requirements. A modern API is not a pass.

### 7.2 AI Coding Agent Guardrails

```yaml
agent_enforcement_rules:
  scope:
    resolve_archetype_first: true
    apply_layer0_matrix: true
    prefer_simplest_compliant_implementation: true  # HIG-SIM-001

  styling_constraints:
    - id: HIG-TOK-001
      rule: disallow_raw_hex_colors_outside_token_files
      severity: error
    - id: HIG-TOK-002
      rule: require_semantic_or_component_tokens
      severity: error
    - id: HIG-MOT-001
      rule: prohibit_transition_all_application_css
      severity: error
      note: "Application-authored CSS only; vendor CSS excluded"
    - id: HIG-MOT-002
      rule: require_motion_duration_tokens
      severity: error
    - id: HIG-MOT-003
      rule: prohibit_decorative_micro_animations
      severity: error
    - id: HIG-MOT-004
      rule: micro_animation_max_ms
      value: 300
      scope: micro_feedback_only
      severity: error
    - id: HIG-MOT-005
      rule: micro_feedback_prefers_transform_opacity
      severity: warning
    - id: HIG-CQ-001
      rule: prefer_container_queries_for_component_internal_layout
      severity: warning
    - id: HIG-CQ-002
      rule: require_container_queries_when_multi_context_reuse
      severity: error
    - id: HIG-UX-001
      rule: require_logical_properties
      severity: error
    - id: HIG-A11Y-001
      rule: require_reduced_motion_media_query
      severity: error

  server_rendering_constraints:
    - id: HIG-SSR-001
      rule: default_to_server_rendering
      severity: error
      archetypes: [commerce, application, auth]
    - id: HIG-SSR-002
      rule: require_streaming_boundary_for_slow_async_regions
      severity: warning
      note: "Only for independently slow/progressively renderable regions"
    - id: HIG-SSR-003
      rule: require_form_pending_states_on_server_mutations
      severity: error
      archetypes: [commerce, application, auth]

  document_constraints:
    - id: HIG-DOC-001
      rule: html_lang_and_dir
      severity: error
    - id: HIG-DOC-002
      rule: exactly_one_main_landmark_and_native_interactive_semantics
      severity: error
    - id: HIG-DOC-003
      rule: unique_descriptive_title
      severity: error
    - id: HIG-DOC-004
      rule: responsive_viewport_meta
      severity: error
    - id: HIG-DOC-005
      rule: cls_safe_responsive_images
      severity: error
    - id: HIG-DOC-006
      rule: web_font_loading_discipline
      severity: warning

  seo_constraints:
    - id: HIG-SEO-001
      rule: meta_description_and_canonical_url
      severity: warning
      archetypes: [content, commerce]
    - id: HIG-SEO-002
      rule: social_metadata_for_shareable_pages
      severity: warning
      archetypes: [content, commerce]
    - id: HIG-SEO-003
      rule: structured_data_where_warranted
      severity: warning
      archetypes: [content, commerce]

  accessibility_constraints:
    - id: HIG-A11Y-002
      rule: target_standard
      value: "WCAG 2.2 AA"
      severity: error
    - id: HIG-A11Y-003
      rule: prefer_native_html_over_aria
      severity: error
    - id: HIG-A11Y-004
      rule: require_accessible_name_on_icon_buttons
      severity: error
    - id: HIG-A11Y-005
      rule: require_alt_text_on_images
      severity: error
    - id: HIG-A11Y-006
      rule: require_visible_focus_styles
      severity: error
    - id: HIG-A11Y-007
      rule: min_target_size_px
      value: 24
      severity: error
      note: "Normative floor only (WCAG 2.5.8 AA); WCAG exceptions apply. 44px touch is HIG SHOULD ergonomics — not enforced by this rule"
    - id: HIG-A11Y-008
      rule: modal_focus_containment
      severity: error

  mutation_constraints:
    - id: HIG-MUT-001
      rule: no_optimistic_destructive_confirmation
      severity: error
    - id: HIG-MUT-002
      rule: idempotency_for_critical_mutations
      severity: warning
      archetypes: [commerce, application]

  performance_constraints:
    - id: HIG-PERF-001
      rule: protect_core_web_vitals_thresholds
      severity: error
    - id: HIG-PERF-002
      rule: separate_lab_ci_from_field_rum_metrics
      severity: error
    - id: HIG-PERF-003
      rule: define_performance_budgets
      severity: warning
    - id: HIG-PERF-004
      rule: enforce_regression_based_performance_gates
      severity: warning

  product_ux_constraints:
    - id: HIG-ERR-001
      rule: error_states_use_taxonomy
      severity: warning
      archetypes: [commerce, application, auth]
    - id: HIG-EMP-001
      rule: empty_states_use_taxonomy
      severity: warning
      archetypes: [commerce, application, auth]
    - id: HIG-LOD-001
      rule: loading_states_use_taxonomy
      severity: warning
    - id: HIG-FRM-001
      rule: forms_have_labels_and_error_summary
      severity: error
      archetypes: [commerce, application, auth]
    - id: HIG-I18N-001
      rule: use_logical_properties_for_layout
      severity: error
    - id: HIG-NTF-001
      rule: notifications_use_taxonomy
      severity: warning
    - id: HIG-SRCH-001
      rule: search_state_machine
      severity: warning
      archetypes: [commerce, application]
    - id: HIG-SRCH-002
      rule: search_debounce_and_pending_indicator
      severity: warning
      archetypes: [commerce, application]
    - id: HIG-SRCH-003
      rule: search_results_keyboard_navigation
      severity: error
      archetypes: [commerce, application]
    - id: HIG-SRCH-004
      rule: search_url_sync_for_primary_navigation
      severity: error
      archetypes: [commerce, application]
    - id: HIG-SRCH-005
      rule: search_no_results_and_errors_use_state_taxonomies
      severity: warning
      archetypes: [commerce, application]
    - id: HIG-SRCH-006
      rule: recent_searches_respect_privacy_settings
      severity: error
      archetypes: [commerce, application]
    - id: HIG-DEN-001
      rule: data_density_uses_tokenized_levels
      severity: warning
      archetypes: [application]
    - id: HIG-DEN-002
      rule: numeric_data_alignment
      severity: warning
      archetypes: [application]
    - id: HIG-DEN-003
      rule: truncated_values_are_recoverable
      severity: error
      archetypes: [application]
    - id: HIG-DEN-004
      rule: dense_data_overflow_reflows_before_horizontal_scroll
      severity: warning
      archetypes: [application]
    - id: HIG-DEN-005
      rule: sticky_headers_for_long_tables
      severity: warning
      archetypes: [application]
    - id: HIG-DEN-006
      rule: bulk_actions_show_selection_count_and_batch_bar
      severity: error
      archetypes: [application]
    - id: HIG-DEN-007
      rule: operational_data_prefers_pagination_with_url_state
      severity: warning
      archetypes: [application]
    - id: HIG-DEN-008
      rule: virtualize_large_datasets
      severity: warning
      archetypes: [application]

  security_constraints:
    - id: HIG-SEC-001
      rule: no_secrets_in_client_code
      severity: error
    - id: HIG-SEC-002
      rule: csp_headers_configured
      severity: error
    - id: HIG-SEC-003
      rule: pii_masked_in_ui_and_logs
      severity: error
    - id: HIG-SEC-004
      rule: secure_cookie_attributes
      severity: error
      archetypes: [commerce, application, auth]
```

### 7.3 Programmatic Linter Specifications

**ESLint (`eslint-plugin-hig`):**

* `hig/enforce-container-queries` — flags viewport `@media` for component layout where `@container` should be used.
* `hig/streaming-boundary` — verifies slow async server regions have explicit loading/streaming boundaries with fallback skeletons.
* `hig/no-unlabeled-icon-buttons` — flags `<button>` containing only an icon without an accessible name.
* `hig/micro-animation-budget` — flags micro-feedback durations above 300 ms and non-`transform`/`opacity` properties without justification.
* `hig/no-optimistic-destructive` — errors when a delete/remove mutation uses optimistic confirmation without undo/soft-delete support.
* `hig/no-transition-all` — flags `transition: all` in application-authored CSS.

---

### 7.4 Agent tool-schema review (informative)

For systems that execute agent tool calls, review the execution boundary as well as the generated call:

* Validate the tool name and arguments against the current advertised tool set and schema before execution, including after any repair.
* Fail closed on unknown or renamed tools and invalid arguments: do not dispatch a guessed replacement. Refresh discovery or return an actionable validation error.
* Constrain repairs to the authorized intent. A repair must not silently substitute a consequential action, change its target or expand its scope; return to the existing confirmation flow if the proposed action changes.
* Record the original call, validation failure, proposed repair and final execution or rejection in a correlated audit trail. Redact secrets and sensitive values according to §9.4; retain enough safe structure to explain the decision.
* Exercise renamed tools, added distractor tools, removed candidates, changed schemas and a repair that still fails validation. Verify that invalid calls produce no side effects and rejected repairs never execute.

Schema validation checks that a call is well-formed. It does not check that the call is aimed at the right object, or that it worked. For **state-changing** operations (writes, deletes, sends, payments, permission changes), review two more safeguards.

**Before execution: verify the target.**

* Resolve the target against current environment state when the call runs. Do not rely on the model’s description of the object, or on an identifier remembered from earlier in the session, a skill, or persisted memory.
* Validate the intended object and scope: the resolved object is the one the user referred to, and the set of things the call can touch (count, filter, path prefix, tenant) is within what was authorized. Show a person the resolved object, by a label they recognize and not only an ID, when the action is consequential (§2.4).
* When the reference is ambiguous, resolves to more than one candidate, or resolves to something other than what the user described, ask for clarification. Do not choose. Make this a code path with read access to the live state and an explicit candidate list. In the study cited below, telling a model to decline when unsure did not remove wrong-target errors, because the model could not see the environment.
* Treat remembered tool use as a hint. Versioned skills, persistent memory, cached examples, and earlier calls can describe an interface that has since changed. Before a state-changing call, read the current tool definition and any documentation that says what a value means (units, numbering, direction of a priority scale) when the schema does not carry it.

**After execution: verify the result.**

* Read back the affected state where a read path exists. Check the intended postcondition: the field holds the requested value, the object is in the expected state, and nothing outside the scope changed where that is cheap to check. An API success response is not that check. A service can accept a request it silently did not apply.
* Report completion only when the outcome is verified. Distinguish *attempted*, *accepted*, *queued*, and *completed* in the agent’s report, in the audit trail, and in any status the person sees. If the result could not be verified, say it is unverified and what was attempted. Do not retry a non-idempotent call blindly (**HIG-MUT-002**, §4.5).
* Match the effort to the consequence (**HIG-SIM-001**). Read-back costs calls: in the study below, checking after writing improved results and needed more than twice the model calls. Always verify destructive, financial, permission, and external-communication changes. A low-consequence, reversible, idempotent change may use lighter verification, such as sampling.

**Test cases.** Rename a field, change a unit, or reverse a priority scale behind an unchanged success response, and confirm the agent notices the write did not land and does not report it done. Give a reference that matches two objects, and confirm a clarifying question instead of an action. Give a stale identifier whose object has since changed, and confirm the call is not sent. Return *accepted* or *queued* with no change yet, and confirm the report says so. Confirm a rejected, unverified, or wrong-target call leaves an auditable record and, for a rejected call, no side effect.

**Evidence limits.** [Experience Rot](https://arxiv.org/abs/2611.20922) (16 November 2026) tested six models on three small synthetic services whose tool interfaces changed silently. Success was 63% with no experience, 100% with correct experience, and 23% with out-of-date experience. Agents often reused earlier calls instead of checking current definitions, and nearly every failed run ended with a report that the task was complete. [Intent Contracts](https://arxiv.org/abs/2611.24025) (18 November 2026) has a planner that holds no tools submit a goal, a quotation of the user, and scope. A trusted executor validates it and writes the call. Contracts did not reduce unauthorized actions, and every state-changing condition hit a wrong target in 40–49% of the affected runs, because the executor could not check the live environment. Both are preprints with limited configurations. The second used one benchmark and one pair of models and tested benign over-reach, not an adversarial planner. They are not general measurements. They support checking live state and verifying the result. They do not establish a rate for any product and do not require an intent-contract architecture.

This is specification review guidance, not a new automated website audit rule, mandatory repair layer or agent-readiness score. It belongs to the agent execution contract, not to the accessibility audit of a website. The [interface-drift study](https://arxiv.org/abs/2610.23342) supplies model-specific evidence for validation and constrained repair; it does not establish general accuracy or authorize silent action substitution. See the research dispositions of [23 October](./docs/research/2026-10-23-brief.md) and [20 November](./docs/research/2026-11-20-brief.md).

### 7.5 User-visible agent control boundaries (informative)

§7.4 checks that a call is well-formed, aimed at the right object, and verified after it runs. It does not say how a person sees and sets the boundary the agent works inside.

Wafa Johal and Sarah Schombs, [“Where is the Interface for the AI Harness?”](https://arxiv.org/abs/2611.31739) (preprint, 24 November 2026, submitted for review at Interaction), argue that ordinary interaction design assumes the person is present while the software acts. Delegation breaks that assumption: the person names an outcome and leaves, and the agent can run many operations they never see. The paper names two problems. The gulf of specification is that a person cannot state every constraint in advance. The gulf of oversight is that, after delegation, they cannot readily see, judge, or stop what the agent is doing. The harness — tools, permissions, checks, and the execution loop — is often hidden. The paper is a preprint, not an established empirical standard.

For a product that lets a person delegate work to an agent, that person should be able to understand and control, in ordinary language:

* What the agent is permitted to do.
* Which resources and accounts it can access.
* Which actions need another approval.
* Which actions can be reversed.
* Whether the agent is executing, waiting, blocked, or finished.
* How to pause, cancel, or intervene.
* What actually happened after execution (§7.4’s attempted, accepted, queued, and completed distinction is the status to show, not a success flag alone).

Do not meet this by showing raw JSON schemas or internal model reasoning. Show the current scope and approval points before delegation. During execution, show when a pause or cancellation takes effect and what work is already in flight. After execution, show completed actions and any remaining effects or available recovery steps. This is specification review guidance. It is not an automated website accessibility rule. Test it by using the product: change a permission, start a delegated task, pause it, cancel it, and read the record of what happened.

The W3C WebAgents Community Group’s [living interoperability report](https://w3c-cg.github.io/webagents/TaskForces/Interoperability/Reports/report-interoperability.html) compares MCP, Agent2Agent, the Agent Network Protocol, the Universal Tool Calling Protocol, OpenAPI, and the Web of Things, and separates discovery, identification, interaction, environment access, and observability. It is not a W3C Standard. Its sections on agent-human interaction and on security and privacy are incomplete. Use it as architectural background for this section. Do not adopt any protocol it compares as a HIG requirement.

For browsing agents, bind each delegated action to the approved account, data, operation and destination. A signed-in session establishes identity. The component that performs the action should check the grant independently of the model, including on later tool calls. Treat page text, tool descriptions and tool results as external data. Only the user or an authorized policy can extend the grant. Before committing a consequential action, show the target, data or amount, destination and expected effect. Bind approval to those details and seek approval again if they change.

**Trusted confirmation (informative).** When a person approves a consequential agent action, present the final terms at the last point where they can still cancel. Use an accessible confirmation surface outside the agent's authority to change the displayed terms or submit approval on the person's behalf. Show who is acting and on whose behalf, the action and target, the destination, the amount and currency or scope, material side effects such as a recurring charge, and available recovery. Bind the approval to those exact terms, recheck the current grant before execution, and request new approval when material terms change. Keep delegations bounded and revocable, retain proportionate evidence of the approval and outcome, and keep the complete task available without an agent. This guidance draws on the [W3C/GS1 workshop report](https://www.w3.org/2026/ecommerce-agents/report.html).

**Review.** Use a disposable transaction. Check that keyboard and assistive-technology users can review the terms, cancel, and complete the non-agent path. Change a material term or revoke the grant before commitment and verify that the original approval cannot authorize the effect. Verify the confirmation boundary and the approval-to-execution binding in the component that enforces them. A static DOM scan can identify visible controls, while enforcement requires integration evidence.

Where the product controls a browser agent's private-session memory, isolate it from ordinary profile memory in both directions and clear private context when the session ends. Review user-visible controls manually. Verify enforcement, origin isolation and memory lifetime with integration evidence from the component responsible. The [TAG Draft Finding on agentic browsing](https://w3ctag.github.io/agentic-browsing-finding/) is architectural work in progress. See the [audit procedure](docs/research/2026-12-04-brief.md#agent-audit-procedure).

### 7.6 Generated drafts and records (informative)

A [Research through Design study with care workers](https://www.frontiersin.org/journals/digital-health/articles/10.3389/fdgth.2026.1972601/full) evaluated summaries using 40 recordings of real care interactions. The summaries contained useful information and also inaccurate and irrelevant material. Some wrong inferences were not transcription errors. Some privacy and autonomy problems appeared only after the system was used in a realistic setting.

Where a product turns model output into something a person might rely on — especially a healthcare, finance, legal, or other consequential record:

* Distinguish a generated draft from a verified record. Do not present the draft as the record.
* Keep access to the source and to provenance where the product has them, and where showing them does not expose something the person meant to withhold.
* Let a person review and correct the draft before a consequential commitment.
* Let a person control capture and retention of the source. In the care study that included deciding when recording starts, pausing it when sensitive information arises, and deleting a recording. Those exact controls belong to a product that records people. They are not a universal requirement for every AI interface.
* Make cancellation stop pending work where possible. Show any effects that already occurred. Make deletion apply to the stated content and disclose any retention limits.

This is specification review guidance, not a scanned-site rule and not a new rule ID. See the [27 November research disposition](./docs/research/2026-11-27-brief.md).

#### Selective editing and regeneration (informative)

A plain editable draft can serve a simple or tightly coupled change. When suggestions can be accepted individually, give each one an operable accept and dismiss control. Distinguish proposed text, accepted edits, and saved or verified outcomes. When regeneration overlaps manual edits, preserve the current draft and offer the new version for review before replacement. A side-by-side diff is optional. Use the authority checks in §7.5 before executing a consequential action.

**Manual review.** Accept one suggestion, dismiss another, then type a correction while regeneration is pending. Deliver the older response last. Check that the correction survives, dismissed text stays out of the draft, and the displayed save and execution states reflect what actually happened.

## Layer 8: Quality Assurance & CI/CD Gates

CI gates are classified by enforcement level:

| Level | Behavior | Examples |
| --- | --- | --- |
| **BLOCKING** | Fails build/PR | TypeScript errors, critical a11y violations, security violations, HIG MUST violations |
| **WARNING** | Reported, does not block | Performance regression, non-critical a11y, animation issues |
| **OBSERVATION** | Logged for tracking | Stable field INP, field LCP, field CLS. Experimental CrUX soft-navigation variants are a separate observation series and MUST NOT be folded into the stable pass/fail. |

```
[Developer Git Push / PR Created]
               │
               ▼
   [Automated CI/CD Pipeline]
               │
               ├── 0. Resolve archetype & load Layer 0 matrix
               │
               ├── 1. Static Analysis (ESLint + Stylelint + HIG Plugin) ── BLOCKING
               │      ├── Container Query Validation
               │      └── Server/Client Rendering Boundaries
               │
               ├── 2. Security Audit ── BLOCKING
               │      ├── Dependency vulnerability audit
               │      ├── Secret scanning
               │      ├── SAST
               │      └── CSP / security header checks
               │
               ├── 3. Accessibility Audit (Axe-core / Playwright a11y, WCAG 2.2 AA) ── BLOCKING
               │
               ├── 4. Visual Regression (Playwright screenshots) ── WARNING
               │      ├── Layout regression
               │      ├── Responsive breakpoint regression
               │      └── Dark-mode regression (Safari Adaptive Dark Mode needs a capture; computed color is authored only)
               │
               ├── 5. Cross-Browser Testing ── WARNING
               │      ├── Chromium, Safari/WebKit, Firefox
               │      └── Mobile Safari, Mobile Chromium
               │
               ├── 6. Lab Performance Audit ── BLOCKING (absolute) / WARNING (regression)
               │      ├── Synthetic interaction latency > 200ms ──> ❌ FAIL BUILD
               │      ├── LCP  > 2.5s ──────────────────────────> ❌ FAIL BUILD
               │      ├── CLS  > 0.10 ──────────────────────────> ❌ FAIL BUILD
               │      ├── TTFB > 800ms ─────────────────────────> ❌ FAIL BUILD
               │      └── JS bundle regression > threshold ──────> ⚠️ WARNING
               │
               ├── 7. Field RUM Monitoring ── OBSERVATION
               │      ├── Stable field INP / LCP / CLS SLO
               │      └── Experimental soft-navigation variants — separate labeled series; do not merge pass/fail
               │
               └── 8. All Blocking Gates Passed ──────────────────> ✅ BUILD APPROVED
```

### Compositional integrity (informative)

Follow a representative user journey with the interface elements that can appear or change together. A header and a notice may each leave a control reachable in isolation, while their combined state hides it during keyboard navigation. Check the actual route, surface, user task and relevant simultaneous states, including return or recovery where it matters.

- **Navigation and control.** Exercise persistent controls, interruptions and page-level motion together. Check direct destinations, focus and the control paths appropriate to the surface and motion class.
- **Information and effects.** At the decision point, check that the relevant information and actions survive reflow, disclosures and applicable media or enhancement alternatives. Verify that a demonstration makes the effect of a simulated action clear.
- **Performance.** Observe initial rendering and the interactions that follow under representative conditions. Use the existing [lab and field methods](./rules/performance.md); browser traces can help diagnose the interaction.

Cite a specific applicable requirement when the combined behavior violates it. Record other observed difficulties as advisory. This review introduces no requirement, severity, evaluator score or gate. See the [worked procedure and cross-archetype examples](https://github.com/frozonfreak/webhig/blob/v1.26.1/examples/content-marketing/review-worksheet.md#review-a-representative-journey).

### 8.2 Multidimensional evaluator reports (informative)

HIG conformance tools MUST NOT emit a single headline score alone (e.g. `HIG Score: 83/100`). Reports MUST surface Layer 8 severity buckets and fixed **dimensions** so results are actionable against `HIG-*` rule IDs — not a Lighthouse-style composite.

Required output (human or JSON):

1. **Severity summary** — `BLOCKING`, `WARNINGS`, `OBSERVATIONS` counts (maps to gate levels above).  
2. **Dimension scores** — Accessibility, UX, Performance, Security, Architecture, Responsive, Motion, SEO — each with score (0–100, supplementary) and per-dimension severity counts.  
3. **Findings** — rule ID, dimension, severity bucket, message, location.  
4. **Overall score** — optional; MUST NOT be the only published metric. Build pass/fail MUST follow BLOCKING policy, not overall score.

Machine-readable contract: [EVALUATOR.md](./docs/governance/EVALUATOR.md) · [schema/evaluator-report.schema.json](./schema/evaluator-report.schema.json) · [rules/evaluator-dimensions.yaml](./rules/evaluator-dimensions.yaml).

**Supported browser policy:** Projects MUST define a supported browser matrix. At minimum, test representative viewports: mobile, tablet, desktop, wide desktop. Do not use viewport breakpoints as the primary adaptation mechanism for multi-context reusable components — use container queries when **HIG-CQ-002** applies (§3.2).

### 8.3 Audit outcomes (informative)

HIG Audit and any other conformance review judge the observable result. Using a particular modern API is not a pass, and omitting one is not a failure when the outcome is already met. When a requirement defines a fallback, test the native branch and the fallback branch in different engines in the supported matrix. Written guidance may name a technique. Runtime verification still has to confirm performance, reduced-motion behavior, focus management, and the fallback path.

Focus behavior, whether motion is essential, form-error timing, and assistive-technology announcements stay manual. A vendor agent-evaluation pass rate is not a HIG conformance score and does not change a WCAG mapping.

Three review areas need an integration or manual test, not a static scan of the delivered HTML. **Embedded-frame focus** depends on a response header or `allow` attribute on another document, so use the [fixture](./examples/audit-fixtures/embedded-frame-focus/README.md) (§5.3). **Foldable posture** needs a simulated or physical posture, so use the [fixture](./examples/audit-fixtures/device-posture/README.md) (§3.2). **Meaningful text embedded in a photograph or illustration** may get a manual or OCR-assisted observation. OCR output is a lead for a person, not an automatic failure, and standalone images of text keep their existing requirements (**HIG-A11Y-005**). The 14 November WCAG [PR #5446](https://github.com/w3c/wcag/pull/5446) would extend contrast requirements to such text. It is open, it is not WCAG, and the WCAG 2.2 AA mapping does not change. Agent execution checks (§7.4) belong to the agent execution contract, not to this audit.

HIG Audit’s own interface is covered by the same accessibility requirements as other product UI. Remediation text it generates should help authors meet WCAG 2.2 AA and should not recommend a technique that fails an applicable requirement. On 10 November 2026, WAI restated [ATAG](https://www.w3.org/WAI/standards-guidelines/atag/)’s two-part model: an authoring tool is itself accessible, and it helps people produce WCAG-conforming content. WAI said ATAG needs updating for current WCAG, emerging technology, and AI authoring. No updated normative draft is published. Do not add a new AI-authoring requirement or a scanned-site rule until that draft exists. See the [13 November research disposition](./docs/research/2026-11-13-brief.md).

Two further checks are conditional, and neither is a static scan. **Digital credential flows** apply when the site starts presentation or issuance. Test the site’s launch control, progress, error, cancellation, and an alternative that does not depend on a cross-device QR code, using the [review procedure](./examples/audit-fixtures/digital-credentials/README.md) (§9.5). An inaccessible native browser or operating-system chooser is not a website failure. **Compute Pressure** applies when the application observes pressure. Test adaptation, status, and pinned content with the [review procedure](./examples/audit-fixtures/compute-pressure/README.md) (§6.6). Pointer progress timelines have no automated rule (§1.3). User-visible agent boundaries (§7.5) and generated-record review (§7.6) belong to the product’s agent interface, not to this audit.

---

## Layer 9: Security & Privacy

> **Level 2 module:** [rules/security.md](./rules/security.md)

Security and privacy requirements apply to all archetypes. Layer 9 complements Layer 8 security CI gates with product-level standards.

Cross-check permission, identity, and agent-authority guidance against the W3C TAG [Web Platform Design Principles](https://www.w3.org/TR/design-principles/) (Group Note, updated 24 November 2026). The note covers user needs first, safe browsing, trustworthy browser interfaces, designing for user intent, accessibility by default, assistive-technology privacy, minimizing user data, and permission and capability design. It warns against pages that imitate trusted browser interfaces, and against exposing whether assistive technology is in use. It is not a conformance standard and does not add an audit rule. See the [27 November research disposition](./docs/research/2026-11-27-brief.md).

### 9.1 Content Security Policy (CSP)

Applications MUST deploy a Content Security Policy that:

* Restricts `script-src` to known origins; avoid `'unsafe-inline'` and `'unsafe-eval'` in production.
* Uses nonces or hashes for any required inline scripts.
* Restricts `frame-ancestors` to prevent clickjacking.
* Reports violations to a monitoring endpoint (CSP report-uri/report-to).

### 9.2 XSS & CSRF Mitigation

* **XSS:** All user-generated content MUST be sanitized before rendering. Use framework auto-escaping; never `dangerouslySetInnerHTML` / `v-html` / `{@html}` without sanitization.
* **CSRF:** State-changing requests MUST include CSRF protection (synchronizer token, SameSite cookies, or double-submit cookie pattern).
* **Output encoding:** Context-appropriate encoding for HTML, URL, JavaScript, and CSS contexts.

### 9.3 Secure Cookies & Storage

| Attribute | Requirement |
| --- | --- |
| `Secure` | MUST on all session/auth cookies in production |
| `HttpOnly` | MUST on session tokens (not accessible to JS) |
| `SameSite` | `Strict` or `Lax` for auth cookies; `Strict` for sensitive operations |
| `Max-Age` / `Expires` | Explicit expiry; session cookies MUST have server-side TTL |

Browser storage (`localStorage`, `IndexedDB`) MUST NOT store sensitive tokens, PII, or payment data. Draft form data in storage MUST be encrypted or scoped to non-sensitive fields.

### 9.4 PII & Sensitive Data Handling

* **Display masking** — show partial values for sensitive fields (e.g. `••••4242` for card numbers, truncated email).
* **Log sanitization** — PII MUST NOT appear in client-side logs, analytics events, or error reports sent to third parties.
* **Data minimization** — collect only fields required for the current operation.
* **Right to deletion** — provide UI path for account/data deletion where regulations require (Auth/Account archetype).

### 9.5 Authentication UX

* **Session expiry** — warn before timeout; offer extend-session action; redirect to login with return URL preserved.
* **Failed login** — generic error message (do not reveal account existence); rate-limit attempts.
* **Password requirements** — show requirements before submission; validate on blur and submit.
* **MFA** — support TOTP/WebAuthn where security policy requires; provide recovery codes.
* **Sign-out** — clear client state and invalidate server session; confirm on shared devices.

#### Digital credentials (informative)

The [Digital Credentials API](https://www.w3.org/TR/digital-credentials/) (Working Draft, 25 November 2026) defines browser-mediated presentation and issuance of digital credentials, including identity documents and other verifiable information. It is not a W3C Recommendation. Check support for the specific operation, browser, platform, protocol, and wallet. Keep an alternative verification path when the integration is unavailable.

The site cannot repair an inaccessible native chooser. Judge the website’s own controls and status. When a site starts presentation or issuance:

* The control that starts the flow has an accessible name. Waiting, success, error, and cancellation that the site renders are announced programmatically.
* Continue and cancel on the site are keyboard-operable.
* Focus moves in a logical order into and out of a chooser the site renders. Do not assume the native chooser does this.
* A QR code or other non-text content the site shows has a text alternative (**HIG-A11Y-005**). Provide a path that does not depend on scanning a code on another device.
* For authentication, evaluate the applicable conditions in [WCAG 2.2 SC 3.3.8](https://www.w3.org/WAI/WCAG22/Understanding/accessible-authentication-minimum.html). An alternative without a cognitive function test is one way to meet the criterion.
* Allow enough time to finish, and offer a retry. Do not expire the attempt without a way to start again.
* Before disclosure, say what will be shared. A browser permission is not legal consent. Do not present one as the other.

Where the test browser supports it, the draft’s optional WebDriver BiDi virtual-wallet interface can supply a successful response, reject the request, or leave it pending so the page’s cancellation can be exercised. Use it for a repeatable integration test. This is conditional. It is not a static HTML scan and not a new rule ID. See the [digital-credentials fixture](./examples/audit-fixtures/digital-credentials/README.md) and the [27 November research disposition](./docs/research/2026-11-27-brief.md).

### 9.6 Third-Party Scripts & Analytics

* Third-party scripts MUST be inventory-tracked and loaded with `async`/`defer`.
* Analytics MUST be privacy-safe: no PII in event payloads; respect Do Not Track / consent preferences where applicable.
* Tag managers and ad scripts MUST NOT block core rendering (Layer 6 third-party JS budget).

**SVG referrer policy (informative).** Firefox 161 supports the `referrerpolicy` attribute on SVG `image`, `script`, and `feImage`. Set it when an SVG fetches an external resource and the product needs that referrer limited. This is optional privacy guidance. It is not a new conformance requirement, and it does not claim support beyond the browsers in the project matrix that actually implement it.

### 9.7 Audit Logging (Application / Auth)

Operational applications SHOULD log security-relevant events:

* Authentication success/failure
* Authorization denials
* Destructive mutations (§2.4)
* Permission changes
* Data export/download

Logs MUST include timestamp, actor, action, and resource — but MUST NOT include secrets or full PII.

---

### 8.1 Version History

**Release documentation:** [CHANGELOG.md](./CHANGELOG.md) (Keep a Changelog) · [RELEASE_NOTES.md](./docs/governance/RELEASE_NOTES.md) (adoption notes) · [VERSIONING.md](./docs/governance/VERSIONING.md) (semver policy).

* **v1.29.1:** Risk-based manual accessibility review for releases; no normative rule changes.
* **v1.29.0:** Adds informative AI product, tall-script, and offline recovery guidance plus SvelteKit and server-rendered HTML adapters. Ships starter lint plugins, CLI SARIF, and pinned MCP lookups.
* **v1.28.0 (2026-12-18):** Updates informative guidance for native dialog dismissal, hint popovers, and decorative corner shapes. Adds Safari accessibility regression coverage.
* **v1.27.0 (2026-12-11):** Adds informative trusted confirmation guidance for consequential agent actions and clarifies cross-document View Transitions as a progressive enhancement.
* **v1.26.1 (2026-12-08):** Surfaces the compositional integrity review across documentation and agent profiles and adds a combined-content browser regression.
* **v1.26.0 (2026-12-08):** Adds informative compositional integrity guidance and a representative-journey review procedure.
* **v1.25.0 (2026-12-07):** Adds informative guidance for optional squircle corners with a token-based border-radius fallback.
* **v1.24.0 (2026-12-04):** Adds manual review cases for collection return state, multi-step work, checkout recovery, interactive data and selective AI editing.

* **v1.23.0 (2026-12-04):** Extends §7.5 with enforceable delegation, action-specific approvals and private-session memory isolation.
* **v1.22.0 (2026-12-02):** Adds informative guidance and manual review cases for 17 optional interaction techniques covering scroll navigation, guided stories, motion, interactive media, and product inspection.
* **v1.21.0 (2026-12-02):** §1.3 refreshes scroll timeline compatibility guidance. §1.5 clarifies bounded Tier 2 spatial motion on document content routes and adds a hybrid scrollytelling example. The audit fixture covers pinned chapters, direct navigation, a skip path, reduced motion, and reflow.
* **v1.20.0 (2026-11-27):** Minor informative guidance release. §9.5 adds conditional digital-credential presentation guidance. §7.5 adds user-visible agent control boundaries. §6.6 adds accessibility-preserving Compute Pressure guidance. §7.6 distinguishes generated drafts from verified records. §1.3 extends reduced-motion review to pointer progress timelines and notes CSS `random()`. §6.4 notes Compression Dictionary Transport. Credential and pressure fixtures are conditional integration review, not static rules. Filter Effects Level 2, the WebAgents Community Group report, and pointer-timeline automation are tracked and deferred. No new rule IDs, severity changes, WCAG mapping changes, or Core Web Vitals threshold changes.
* **v1.19.0 (2026-11-20):** Minor informative guidance release. §7.4 adds target verification before, and result verification after, state-changing agent operations. §5.3 adds embedded-frame focus guidance for the `focus-without-user-activation` Permissions Policy. §3.2 adds foldable-device posture guidance. §5.5 describes geolocation accuracy as a 68% confidence radius. Embedded-frame, device-posture and image-text fixtures are manual or integration review, not static rules. The WCAG image-text contrast proposal, ARIA `listview`, `text-autospace-size`, View Transitions shadow roots and the Web Install API are tracked and deferred. No new rule IDs, severity changes, WCAG mapping changes, or Core Web Vitals threshold changes.
* **v1.18.0 (2026-11-13):** Minor packaging release for agent consumption. Accessibility, forms, motion, and performance rules carry maturity, browser target, fallback, automated checks, manual checks, and a source date. Audits judge outcomes and test both branches when a fallback exists. `image-animation` stays an experimental technique and is not a pass. No new rule IDs, severity changes, WCAG mapping changes, or Core Web Vitals threshold changes. The ATAG update is tracked and not yet a requirement.
* **v1.17.0 (2026-11-06):** Minor guidance release. Supported color schemes MUST be declared in the initial document; `light only` is an opt-out, not the default. Safari Adaptive Dark Mode does not count as WCAG contrast. Long Animation Frames style and layout durations are diagnostic only and do not change **HIG-PERF-001**. HTML-in-Canvas stays informative, with no audit rule. Safari Technology Preview 256 accessibility fixes do not change stable compatibility expectations. No new rule IDs or severity changes.
* **v1.16.0 (2026-10-30):** Minor guidance release. Stable Core Web Vitals stay the **HIG-PERF-001** gate; experimental CrUX soft-navigation LCP, INP, and CLS variants are a separate labeled series and MUST NOT share a pass/fail. Scroll-driven animations (`animation-timeline`, `scroll()`, `view()`) are motion under **HIG-A11Y-001**; duration shortening does not stop them. Safari 27.2 VoiceOver fixtures are manual review only. No new rule IDs, severity changes, WCAG baseline, or Core Web Vitals threshold changes.
* **v1.15.0 (2026-10-24):** Minor informative guidance release. Content/Marketing applied examples, scoped manual worksheet and document/hybrid fixtures. No new rule IDs, requirement meaning, severity, applicability, WCAG or Core Web Vitals threshold changes.
* **v1.14.0 (2026-10-23):** Minor guidance release. Clarifies module-load recovery under §2.5; adds informative §7.4 tool-schema review and runtime/AT fixtures. No new IDs, severity changes, WCAG or Core Web Vitals threshold changes.
* **v1.13.2 (2026-10-22):** Patch release. Quick ↔ rule ID map section sweep: Quick #93 and #94 (§9.2) no longer cite **HIG-SEC-003** / **HIG-SEC-004** and are quick_only pending canonical IDs (F4), as are Quick #31, #41, and #46, whose linked rules state a different obligation. Quick map links now come from section/ID matching, and validation rejects cross-section links not listed as reviewed exceptions. No normative rule IDs added, removed, or retightened.
* **v1.13.1 (2026-10-11):** Patch release. Corrected Quick ↔ rule ID mappings: Quick #21 and #22 are quick_only pending canonical IDs (F4); Quick #29 expands to **HIG-SEO-001**–**003**; Quick #83 maps to **HIG-DOC-005**. No normative rule IDs added, removed, or retightened.
* **v1.13.0 (2026-10-09):** Minor guidance release. Accessible name/description defers to platform AccName computation (AccName 1.2 WD referenced; not an independent conformance bar); **HIG-DOC-005** adds outcome-based image-format / progressive-enhancement guidance (JPEG XL via `<picture>` fallback). Audit fixtures for AccName edge cases and Safari/VoiceOver manual review notes. No Core Web Vitals threshold change; no new AI/agent-interface rules.
* **v1.12.5 (2026-09-21):** Patch release. Quick ↔ rule ID map and agent-facing count guidance; expanded contract validation (manifest JSON Schema, Quick map); [examples/golden-path](./examples/golden-path/); npm workspaces and shared lint; `web-hig upgrade` pin report; roadmap/README tooling honesty. No normative rule IDs added, removed, or retightened.
* **v1.12.4 (2026-09-20):** Patch release. Documentation site **npm packages** section with links to `@web-hig/install`, `@web-hig/cli`, and `@web-hig/core` on npm. No normative rule IDs added, removed, or retightened.
* **v1.12.3 (2026-09-20):** Patch release. Detailed npm package READMEs for `@web-hig/core`, `@web-hig/cli`, and `@web-hig/install`. No normative rule IDs added, removed, or retightened.
* **v1.12.2 (2026-09-20):** Patch release. Documented npm **`EOTP`** failures in CI and required **Automation / granular bypass** tokens for `NPM_TOKEN`. No normative rule IDs added, removed, or retightened.
* **v1.12.1 (2026-09-20):** Patch release. npm publish documentation ([packages/PUBLISHING.md](./packages/PUBLISHING.md)), CI preflight for `@web-hig` scope, CLI test `pretest`, and current-release version validation. No normative rule IDs added, removed, or retightened.
* **v1.12.0 (2026-09-20):** Tooling release. Added machine-readable [rules/registry.yaml](./rules/registry.yaml), initial [@web-hig/core](./packages/core/) and [@web-hig/cli](./packages/cli/) (`web-hig check`, `explain`, `init`), [NPM-TOOLING.md](./docs/governance/NPM-TOOLING.md), and npm publish on GitHub Release. No normative rule IDs added, removed, or retightened.
* **v1.11.1 (2026-09-19):** Patch release. Repaired the `lychee.toml` link-check configuration (renamed `exclude_mail` to `include_mail`, integer `timeout` / `retry_wait_time`, enum `include_fragments`) so the Markdown link-check and offline validation workflows run again. No normative rule IDs added, removed, or retightened.
* **v1.11.0 (2026-09-19):** Distribution and adoption release. Added the canonical [`skills/web-hig`](./skills/web-hig/SKILL.md) Agent Skill, Windsurf and Copilot path-scoped rule templates, and the `npx @web-hig/install` pinning installer. Added repository quality gates (Markdown link checks, version-bump rules, tag-driven release notes) and documentation-site share metadata. No normative rule IDs added, removed, or retightened.
* **v1.10.1 (2026-09-15):** Patch release. Synchronized Level 2 module and framework adapter version headers; aligned manifest schema with `default_modules` / `conditional_modules`; added stable rule IDs for document fundamentals (**HIG-DOC-001**–**006**), SEO/share metadata (**HIG-SEO-001**–**003**), performance (**HIG-PERF-001**–**004**), search (**HIG-SRCH-001**–**006**), and data density (**HIG-DEN-001**–**008**); expanded validator coverage for version headers and local Markdown links.
* **v1.10.0 (2026-09-12):** Expressive Surface Baseline (**HIG-EXP-001**–**014**, [motion-tiers.yaml](./rules/motion-tiers.yaml)); Layer 0 §0.3 surfaces; **HIG-CQ-001**/**002** container-query split; §5.4 target-size labeling; §8.2 [EVALUATOR.md](./docs/governance/EVALUATOR.md) multidimensional report contract.
* **v1.9.0 (2026-09-09):** Progressive loading Phase 3. Added archetype rule packs (`rules/archetypes/`), `rules/applicability.md`, `VERSION` file, `scripts/validate-hig.mjs`, and GitHub Actions validation workflow. Agents preload archetype-specific module sets after resolving page type.
* **v1.8.0 (2026-09-09):** Progressive loading Phase 2. Extracted 16 standalone Level 2 rule modules in `rules/` and 5 framework adapters in `framework/`. Updated manifest to point to module files. HIG.md remains the complete normative contract with module cross-links.
* **v1.7.0 (2026-09-09):** Progressive loading architecture (Phase 1). Added HIG-CORE.md (Level 0), HIG-LITE.md (Level 1), rules/INDEX.md and rules/manifest.yaml (Level 2). HIG-LITE is a compressed summary with canonical rule ID cross-links — not a divergent standard. Updated INTEGRATION.md and agent templates to default to Level 1 context.
* **v1.6.0 (2026-09-09):** P2 capability expansion. Added Layer 9 Security & Privacy. Added error, empty-state, loading-state, notification, and search taxonomies (§2.5–2.10). Added forms contract (§2.11), i18n/localization with logical layout properties (§2.8), data density standards (§3.3), and browser permissions UX (§5.5). Expanded Layer 0 matrix, Layer 7 rule IDs, and Layer 8 security CI alignment.
* **v1.5.1 (2026-09-09):** Corrections and clarifications to v1.5.0. Added normative vocabulary (MUST/SHOULD/MAY) and exception governance. Made Layer 4 framework-neutral with universal reference architecture and separate framework adapters. Split lab vs. field performance; corrected Core Web Vitals table (TTFB as supporting metric); field INP as SLO not CI gate. Fixed WCAG 2.3.3 AAA classification, focus trapping semantics, target size exceptions, accessible name computation, destructive action models, and metadata archetype awareness. Added stale data, network failure, conflict, idempotency, and offline state definitions. Expanded Layer 7 with rule IDs, severity, applicability, and autofix safety. Expanded Layer 8 with blocking/warning/observation gates, security CI, visual regression, and cross-browser testing.
* **v1.5.0 (2026-09-08):** Added Layer 1 functional micro-animations contract (allowlist, deny list, ≤300 ms cap, compositor-safe properties). Introduced motion duration/easing tokens in Layer 3 and matching Layer 7 agent enforcement rules.
* **v1.4.0 (2026-09-07):** Integrated Server-Driven UI & Partial Hydration standards (RSC, Streaming Suspense skeletons, Server Actions states). Replaced viewport media queries with CSS Container Queries (`@container`) for component tokens. Adopted native View Transitions API (`document.startViewTransition`) for page routes. Added ESLint rules for container queries and RSC Suspense boundaries.
* **v1.3.0 (2026-09-07):** Added Layer 0: Applicability & Scope page-archetype matrix. Fixed token contrast issues and status token split. Added WCAG 2.2 criteria, optimistic UI reversibility rule, logical properties, and field vs. lab metric definitions.
* **v1.2.0 (2026-09-07):** Re-architected into 8-Layer Framework. Adjusted WCAG targets to 2.2 AA mandatory, redefined 16ms rule to visual acknowledgment, added async state machines and Product IA standards.
* **v1.1.0 (2026-09-07):** Introduced 3-tier token architecture, motion, optimistic UI, mobile ergonomics, and AI enforcement guardrails.
* **v1.0.0 (2026-09-07):** Initial base HIG release.

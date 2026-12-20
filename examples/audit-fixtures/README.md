# Audit fixtures — runtime recovery & AT review

Fixtures and manual review notes for **[HIG Audit](https://webhigaudit.sastha.dev/)** and local assistive-technology checks. They are **not** a substitute for the normative contract in [HIG.md](../../HIG.md).

Sourced from the **2026-10-09**, **2026-10-16**, [**2026-10-23**](../../docs/research/2026-10-23-brief.md), [**2026-10-30**](../../docs/research/2026-10-30-brief.md), [**2026-11-06**](../../docs/research/2026-11-06-brief.md), [**2026-11-13**](../../docs/research/2026-11-13-brief.md) and [**2026-11-20**](../../docs/research/2026-11-20-brief.md) Web HIG research briefs.

| Item | Action in this folder |
| --- | --- |
| AccName 1.2 Working Draft (2026-10-02) | HTML fixtures under [`accname/`](./accname/) |
| Safari Technology Preview 254 (2026-10-08) | Manual review matrix in [`safari-tp-254-voiceover.md`](./safari-tp-254-voiceover.md) |
| Safari Technology Preview 255 (2026-10-22) | [Dynamic-control matrix](./safari-tp-255-voiceover.md) and [native fixture](./dynamic-controls.html); browser/VO execution pending |
| Failed route/feature dynamic import | [Module recovery fixture and audit procedure](./module-load-recovery/README.md); browser execution pending |
| Firefox 158 Android `aria-busy` (2026-10-13) | Manual review checklist in [`firefox-158-android-talkback.md`](./firefox-158-android-talkback.md); device testing pending |
| JPEG XL (Chrome 155) | Spec-only — see **HIG-DOC-005**; no automated failure here |
| Scoped transitions vs `transition: all` | [motion-transition-regression/](./motion-transition-regression/) — illustrative; not a normative rule change |
| Scroll-driven motion and scrollytelling | [scroll-driven-motion/](./scroll-driven-motion/) — pinned chapters, direct links, a skip path, keyboard focus, reduced motion, 320 CSS px reflow, and programmatic scroll. |
| Animated images (2026-11-07) | [animated-images/](./animated-images/) — pause or stop control, duration, essential-motion judgment, reduced motion, and a fallback in engines that ignore `image-animation`. The property is not a pass. Execution pending. |
| Embedded-frame focus (Chrome 158, 2026-11-17) | [embedded-frame-focus/](./embedded-frame-focus/) — dialog and popover opening with `focus-without-user-activation` denied, user-initiated focus, keyboard reachability, and focus return. Integration test, not a static scan. Execution pending. |
| Device Posture CRD (2026-11-17) | [device-posture/](./device-posture/) — folded and continuous layouts using WebDriver posture simulation where supported: content placement, focus order, announcements, reflow. Informative. Execution pending. |
| Digital Credentials Working Draft (2026-11-25) | [Digital credential review](./digital-credentials/README.md) covers launch, status, cancellation, native chooser observations, and an alternative verification path. Execution pending. |
| Compute Pressure Candidate Recommendation Draft (2026-11-21) | [Resource adaptation review](./compute-pressure/README.md) covers optional work, essential and pinned content, accessible status, recovery, and the no-signal path. Execution pending. |
| Safari 27.2 VoiceOver (2026-10-26) | [Stable-release matrix](./safari-27-2-voiceover.md): streamed append vs re-render, complex `aria-labelledby` / `aria-describedby` targets, and iOS date/time/color. Execution pending. Not a universal AT pass. |
| Safari 27.3 Adaptive Dark Mode (2026-11-03) | [Screenshot matrix](./safari-27-3-adaptive-dark-mode.md): declared `light dark`, an undeclared light page, text, focus, hover, SVG, transparent bitmap, and canvas. Execution pending. Computed style is not the displayed color. |

| Native dialog dismissal, hint popovers and decorative corners (2026-12-18) | [Runtime fixtures](./native-overlays-and-corners/README.md) for focus, platform dismissal, fallback paths, zoom, forced colors and localized content. |
| Safari 27.3 accessibility fixes (2026-12-14) | [Stable-release regression matrix](./safari-27-3-voiceover.md) for accessible names and descriptions, markers, nested frames, activation and menu selection. Safari and VoiceOver execution pending. |

## How to use

For landing-page semantics, responsive review and scoped enhancement/reduced-motion parity, use the [Content / Marketing fixtures](./content-marketing/README.md). These are a separate informative guidance addition; their execution status is recorded in that folder.

1. Open each AccName fixture in Chromium, Firefox, and Safari/WebKit.
2. Inspect the **accessibility tree** (or AX API) for name and description — prefer that over attribute heuristics.
3. For Safari TP scenarios, follow the VoiceOver matrix; do **not** encode WebKit bugs as author failures.
4. AccName 1.2 remains a Working Draft — fixtures probe implementation alignment, not an independent HIG conformance bar.

## AccName fixtures

| File | Probes |
| --- | --- |
| [`accname/slotted-label.html`](./accname/slotted-label.html) | Label text via `<slot>` |
| [`accname/shadow-dom-content.html`](./accname/shadow-dom-content.html) | Name from shadow-tree content |
| [`accname/hidden-id-reference.html`](./accname/hidden-id-reference.html) | Hidden `aria-labelledby` / `aria-describedby` subtrees |
| [`accname/aria-description-precedence.html`](./accname/aria-description-precedence.html) | `aria-describedby` vs `aria-description` |
| [`accname/css-generated-content.html`](./accname/css-generated-content.html) | CSS `::before` / `::after` in name computation |
| [`accname/prohibited-name-role.html`](./accname/prohibited-name-role.html) | Roles that prohibit naming |
| [`accname/complex-referenced-content.html`](./accname/complex-referenced-content.html) | List, table, tree, and canvas content inside `aria-labelledby` / `aria-describedby` targets |

## Automated browser checks

Run npm run test:browser with Playwright Chromium and WebKit installed. The suite checks document semantics and reflow, reduced motion, native modal focus, accessible names, nested frames, and authored light/dark screenshot pixels. Native Safari Adaptive Dark Mode and assistive-technology runs have separate execution records.

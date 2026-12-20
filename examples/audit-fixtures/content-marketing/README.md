# Content / Marketing review fixtures

**Informative selected-check fixtures.** They add no requirements, stable IDs, severities or audit gates. [HIG.md](../../../HIG.md) remains authoritative. Copy the [manual worksheet](../../content-marketing/review-worksheet.md) for production review; see the [applied guide](../../content-marketing/README.md).

## Scope and design record

| Fixture | Scope declared for this test | Purpose |
| --- | --- | --- |
| [document.html](./document.html) | `content`, `surface: document`, no page-level motion | Headings, image alternative, real in-page link, keyboard and reflow |
| [hybrid.html](./hybrid.html) | `content`, `surface: hybrid`; illustration `spatial` / Tier 2 | Same document spine plus optional user-triggered movement; reduced-motion and enhancement-unavailable comparisons |

Map: produced — one fictional notebook with an observation, review comment and publication checklist; the workflow link targets the matching semantic section. Comparison navigation switches between two independent fixture documents.

Audience: maintainers rehearsing content checks, occasional use on keyboard/pointer and narrow/wide viewports. Errors could teach incorrect applicability, so the scope is explicit. Purpose: reading and comparison. Presentation: a single editorial column using local semantic/component tokens, system fonts, two heading levels and conventional underlined links. No theme or conversion pattern is prescribed. The labeled SVG is an illustration, not fabricated product evidence; as a vector it scales without raster resolution variants. No web fonts, third-party media, forms or async content are present.

Focus uses the project-style visible outline. The hybrid comparison keeps its header and sample notice in one persistent region on wider, taller viewports. Narrow or short viewports use ordinary flow. The optional publication preview uses sample data and reports its local outcome. It sends no data and exposes no real publication, loading, retry or reset action. The enhancement control stays hidden if initialization fails, while essential text and navigation are already in HTML. The 600ms movement is a page-level spatial effect, not control micro-feedback; its purpose is to make parity testable. It never hides content, blocks an action, loops or scroll-captures. Under reduced motion it is static. Use native HTML and the existing HIG requirements; Design Decision Method 2.1.0 informed this small fixture record.

These local fixtures are non-shareable/noindex test routes, with no duplication/canonical or warranted structured-data scenario. Their metadata is not a complete production SEO example. SVG text may become small at narrow widths: the independent HTML explanation/workflow retains the meaning.

## Procedure and expected results

Serve this folder with a local static HTTP server and open both pages. Repeat using the product's supported browser matrix. Record browser/OS, viewport, preference, zoom, enhancement state, evidence and date. Each row below is a procedure, **not a claim that it has been executed**.

| Test | Existing requirement / applicability | Expected result | Failure mode to detect |
| --- | --- | --- | --- |
| Inspect headings, landmarks and accessibility tree on both pages | HIG-DOC-002; HIG-A11Y-002/003; hybrid also HIG-EXP-007 | One main; logical h1/h2 and workflow list; illustration meaning available | Missing landmark, inaccessible primary copy, or visual-only reading order |
| Tab, Shift+Tab and Enter through skip link, navigation and workflow link | HIG-A11Y-002/006; HIG-DOC-002; hybrid also HIG-EXP-004 | Visible focus, no trap; real destinations; skip link reaches main; workflow action reaches section | Invisible focus, pointer-only action, dead link or unreachable section |
| Activate the hybrid replay button using keyboard | HIG-A11Y-002/003/006; HIG-EXP-006/014 | Native button, retained focus, brief bounded spatial effect, all primary content still usable | Inaccessible replay or movement gating the workflow |
| Emulate reduced motion before loading and while the page is open; activate replay | HIG-A11Y-001; hybrid also HIG-EXP-003 | Static illustration; equivalent headings, explanation, workflow and primary link | Hidden copy, broken layout, ongoing movement or lost primary action |
| Disable JavaScript or block fixture.js, then reload hybrid page | HIG-EXP-010 (hybrid) | Heading, explanation, image, workflow and primary link remain; enhancement-only replay control is absent | Empty mount, loader-only shell or primary content inserted only by script |
| Inspect document page with JavaScript disabled | Advisory comparison; do not universalize HIG-EXP-010 | Static page remains readable by construction | Record observations under actual document/a11y requirements, not an invented no-JS gate |
| Test narrow/wide viewports, 200% text zoom and 400% reflow | HIG-A11Y-002; HIG.md §5.1 with WCAG exceptions | No loss of accessible primary content/actions or unintended page-wide horizontal scrolling | Clipped explanation, off-screen actions, hidden restrictions |
| Inspect image and block notebook.svg | HIG-A11Y-005; HIG-DOC-005 | Descriptive alt; 640×320 intrinsic dimensions; HTML workflow retains meaning on image failure | Missing/irrelevant alt, missing reserved geometry, image-only meaning |
| Inspect network and image loading | HIG-DOC-005; HIG-PERF-001/002 measurement distinction | No lazy attribute on this immediately needed image; record measured behavior separately | Treating source inspection or a tiny local fixture as a production CWV pass |

For negative rehearsal, in a disposable copy remove `alt`, remove the focus style, or move the hybrid workflow into script-only insertion. Repeat only the corresponding check and record the expected failure. Do not ship those mutations or treat passing unrelated checks as evidence for the mutated behavior.

## Combined journey

1. Open the hybrid page at a wide viewport with scripting and motion enabled. Leave the sample notice visible. Follow **Read the workflow**, then open the same destination directly with `hybrid.html#workflow`. Confirm the heading is visible below the combined persistent region.
2. Tab and Shift+Tab through the workflow and disclosure. Use Enter and Space on **Sample publication condition**. Confirm the condition is readable and the disclosure state agrees with the visible content. Where an overlay hides a focused component, assess WCAG 2.4.11 through HIG-A11Y-002, including the notes for user-opened and user-movable content. Check the focus indicator under HIG-A11Y-006.
3. Dismiss the notice with the keyboard. Focus returns to **Workflow**. Repeat the fragment and disclosure checks in the smaller header state. At an equivalent 320 CSS px width test reflow and ordinary flow, then verify 200% text resize separately.
4. Replay the spatial effect with the notice present, then repeat under reduced motion. Disable or block the enhancement script and verify the workflow, disclosure and primary navigation remain available. For a separate Tier 3 case, use the [scroll-driven story](../scroll-driven-motion/README.md) for chapter navigation, skip and parity. Check pause if invoked by the current permission matrix.
5. For a negative rehearsal at 1024×660, open `hybrid.html#main` and check that main begins beneath the header and notice. In a disposable copy, remove the root scroll padding and reload the fragment to compare where it lands. To test the WCAG mapping, deliberately cover a keyboard-focused component completely with author-created content and check the criterion’s exceptions. A missed fragment, focus indicator obstruction and a completely hidden focused component are distinct observations.

Use the [journey worksheet](../../content-marketing/review-worksheet.md#review-a-representative-journey) for the cross-archetype review and for interruptions and performance on a real product journey.

## Acceptance scenarios and evidence

Run the automated subset with `node examples/audit-fixtures/content-marketing/composition.spec.mjs` from the repository root, or as part of `npm test`.

| Scenario | Evidence and scope |
| --- | --- |
| Combined motion | Chromium checks the hybrid replay, workflow link and reduced-motion path. Narrative skip, directly addressed chapters and reduced motion are rehearsed separately in the [Tier 3 story](../scroll-driven-motion/README.md). Check pause if the matrix invokes it. |
| Document applicability | Chromium opens the document example at the workflow fragment. Repeat with scripts disabled as a comparison and resolve the actual rule scope. |
| Responsive information | Chromium checks 320 CSS px layout and the disclosed sample publication condition. Check real text resize, supported locale variants and the timing of a product’s material information manually. |
| Persistent obstruction | Chromium checks keyboard focus and direct fragment visibility with the notice present and reproduces fragment obstruction by removing the offset in one disposable page. Full obstruction of a focused component is a separate WCAG 2.4.11 check. |
| Demo integrity | Chromium activates the labelled sample preview by keyboard and verifies that the status reports that nothing was published. Compare a deliberately misleading label or status in a disposable copy. Record advisory evidence unless an exact existing requirement applies. |
| Progressive disclosure | Chromium checks keyboard expansion and forward and reverse focus order around the sample condition. Verify announced states with assistive technology on the supported matrix. |
| Representation continuity | Chromium verifies essential HTML and workflow links with scripts disabled. Block the illustration separately and inspect the alternative and static explanation. |
| Interruption coordination | Chromium checks dismissal and focus return for the sample notice. Use the worksheet for simultaneous dialogs, required notices, and task input recovery on applicable routes. |
| Journey performance | Record a browser trace through initial load, replay, disclosure and preview with the conditions and method in the worksheet. Run the expensive-effect rehearsal in a disposable copy as a diagnostic. Apply project budgets to the relevant product evidence. A local trace supplies no field INP result or production CWV verdict. |
| Cross-archetype scope | Use the worksheet’s application, commerce and authentication cases with their existing document surface rules. The document fixture supplies a reading-only route with no transaction action. Compare the registry, Quick map and motion matrix against the baseline for contract regressions. |

## Execution record

Manual browser/keyboard/assistive-technology execution: **not tested** at authoring. The repository suite executes the Chromium subset above. Each remaining procedure requires its own evidence. Record executed rows and environments here or in an attached worksheet before claiming a result. Production performance, media controls, third-party scripts, forms, other surfaces and business outcomes are outside this fixture's verified coverage.

### Compositional integrity verification — 2026-12-08

Automated Chrome 158 on Windows checked workflow link and focused disclosure visibility at 1280×900, keyboard activation and notice dismissal with focus return, a direct main fragment at 1024×660, and the obstruction reproduced when scroll padding was removed. The maintained Chromium regression also covers the keyboard-activated sample preview and its status content, reverse navigation, reduced-motion replay, 320 CSS px reflow and script-disabled fallback. Manual and assistive-technology testing, actual browser zoom, touch, other engines and production performance are untested.

### Implementation verification — 2026-10-24

- Repository validation, lint, full existing test suite, documentation build, Quick-map freshness and whitespace checks passed for v1.15.0. Windows workspace-link permissions required running dependency installation and the test suite outside the sandbox.
- Compared against baseline commit `628ccf3366c17eb69d36a393849615c42270ae0e` (v1.14.0): normative body, Quick/Lite/Core, evaluator and 36 tracked rule/framework/schema files are unchanged after normalizing version metadata and excluding the labeled informative content-pack addition. IDs, mappings, severity, applicability and motion permissions are preserved.
- The pre-commit version-bump command skipped because HEAD equaled its comparison ref; a separate baseline comparison confirmed 1.14.0 → 1.15.0 and the required changelog/release-note entries.
- The browser tool timed out reaching the local HTTP fixture server. No manual matrix row is marked passed. The existing motion browser regression passing does not establish execution of these new fixtures.

### Cross-engine automation

The Playwright suite passed on Windows with bundled Chromium 141 and WebKit 26.0 for document landmarks, the skip link, image naming, and 320 CSS px reflow. Hybrid composition coverage continues in the existing Chromium regression. Native assistive-technology evidence is pending.

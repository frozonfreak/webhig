# Scroll-driven animation fixture

A hybrid content fixture with a Tier 3 rain garden story, direct chapter links, and a checklist reachable before the story. The pinned illustration gains water and plants as their chapters enter the viewport. Reduced motion, narrow or short viewports, and missing features all receive the same chapters and checklist in ordinary document flow. The separate scroll container exercises `scroll()`, `view()`, and programmatic scrolling.

[MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/animation-timeline) lists the core CSS scroll-timeline features as Baseline 2026, newly available since October 2026. The story also feature-detects animation ranges and named timeline scoping.

Normative rule: [HIG.md §1.3](../../../HIG.md#13-reduced-motion--animation-safety) (**HIG-A11Y-001**). Page-level classification on hybrid or experience surfaces stays **HIG-EXP-006** / **HIG-EXP-013** / **HIG-EXP-014**. Necessity and distraction are manual. `web-hig check` may flag a missing timeline reset; that flag is not a purpose judgment and does not see `ScrollTimeline` or `ViewTimeline` script.

| Check | Procedure | Expected evidence |
| --- | --- | --- |
| Chapter links and skip | At a wide viewport with motion enabled, activate each chapter link, open `index.html#plant` directly, then use the skip link and return link. | The browser reaches the labeled destinations. The checklist is available without completing the sequence. |
| Pinned illustration | Scroll down and back up through all chapters. Tab and Shift+Tab through the links before and after the story. | The illustration stays beside the chapters, adds water and plants in order, reverses as the chapters leave the entry range, and releases at the end. Focus stays visible and follows document order. |
| Reflow | Use a 320 CSS px viewport or 400% zoom from 1280 CSS px. | The chapters stack, the pinned illustration is absent, and all text and actions fit without horizontal scrolling. |
| Static and script-disabled paths | Load without the story's required CSS features, then reload with scripting disabled. | In the static path the chapters and checklist keep their order and links. With scripting disabled, the story still works and the scroll container can still be scrolled natively. |
| Reduced motion before load | Emulate `prefers-reduced-motion: reduce`, then reload. | Marker and bar do not move with scroll. Marker text remains readable. |
| Reduced motion while open | Toggle the preference without a reload, then scroll and follow a chapter link. | The story switches to ordinary document flow. Its links, content, and checklist remain usable, and the marker and bar stop animating. |
| Keyboard | Focus “Scroll container”. Use arrow keys, Page Down, and Space where the browser scrolls a focused region. | Focus is visible. The marker can be reached without a pointer. No focus trap. |
| Zoom | Set browser zoom to 200% and scroll. | Text and the marker remain available. No horizontal-only trap and no overlap that hides the heading or button. |
| Programmatic | Activate “Scroll the container”. | The region scrolls and keeps keyboard focus. Reduced motion still suppresses the timeline. |

Record the browser, version, input method, viewport, zoom, and reduced-motion state. Verify listening order and navigation with assistive technology during manual review.

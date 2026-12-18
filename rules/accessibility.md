# Accessibility — Level 2 Module

**Version:** v1.28.0 · **Canonical spec:** [HIG.md §5](../HIG.md#layer-5-accessibility-a11y--keyboard-navigation) · **Rule IDs:** HIG-A11Y-001–008

> Standalone extract for progressive loading. The complete normative contract remains in [HIG.md](../HIG.md).

---

## 5.1 Standards Baseline

* **Conformance:** WCAG 2.2 Level AA mandatory (**HIG-A11Y-002**). Refer to the [official WCAG 2.2 specification](https://www.w3.org/TR/WCAG22/) — do not redefine criteria. AAA targeted where practical (e.g. reduced motion). Judge the observable result. A modern API is not conformance. Focus behavior and assistive-technology announcements stay manual ([consumption metadata](./agent-consumption.yaml)).
* **Text Contrast:** Standard text ≥4.5:1; large text ≥3:1. Non-text UI ≥3:1. Measure authored colors. Safari Adaptive Dark Mode’s displayed colors, and its 4.5:1 aim, are not this result ([§3.1](../HIG.md#supported-color-schemes)).
* **Zoom & reflow:** Usable at 200% text zoom; support 400% reflow without horizontal scrolling where applicable. Verify zoom and reflow in supported browsers. A Technology Preview fix does not change the stable-browser expectation.

## 5.2 Native HTML Over ARIA

Native semantic HTML MUST be preferred over ARIA when equivalent semantics exist (**HIG-A11Y-003**). Example: `<button>` not `<div role="button">`.

**Accessible name and description** — Names and descriptions MUST match the **user-agent** computation ([AccName 1.2](https://www.w3.org/TR/accname-1.2/) Working Draft; [AccName 1.1](https://www.w3.org/TR/accname-1.1/)). Do not treat a simplified attribute order as authoritative when it disagrees with the browser accessibility tree. AccName 1.2 WD wording is not an independent HIG conformance bar.

**Authoring preference** (ergonomic — not a substitute for the algorithm):

1. Visible text / native labeling (`<label>`, button text, `<img alt>`)
2. `aria-labelledby` from existing visible text
3. `aria-label` when visible text is insufficient
4. Descriptions via `aria-describedby` (prefer) or `aria-description` where supported — verify in the accessibility tree

Watch divergence for shadow roots/slots, CSS-generated content, hidden ID references, embedded controls, and roles that prohibit naming. Prefer the browser accessibility tree in audits.

Keep essential meaning in the document and preserve the semantics of frames people need to reach. Safari 27.3 ships accessibility fixes for generated markers, nested frames and accessible names. See the [Safari 27.3 regression matrix](../examples/audit-fixtures/safari-27-3-voiceover.md).

### HTML in canvas (informative)

Prefer the semantic DOM (**HIG-A11Y-003**). Chrome 157 HTML-in-Canvas can keep drawn DOM in the accessibility tree, but it is a WICG proposal and Chromium-only. It may qualify only when an implementation shows accessible names, roles, states, and geometry; keyboard and screen-reader operation; text zoom, reflow, and forced colors; synchronized DOM and pixel geometry; and a usable fallback where the feature is absent. Do not add an audit rule until another engine implements it and independent assistive-technology testing exists. See [HIG.md §5.2](../HIG.md#html-in-canvas-informative).

Icon buttons MUST have accessible names (**HIG-A11Y-004**). Images MUST have `alt` (**HIG-A11Y-005**).

## 5.3 Keyboard Focus & Interaction

* **Visible Focus Indicator:** Explicit, high-contrast indicator (`outline: 3px solid var(--focus-ring); outline-offset: 2px;`) (**HIG-A11Y-006**). Never `outline: none` without custom equivalent.
* **Focus Trapping:** Modal dialogs MUST implement actual focus containment (**HIG-A11Y-008**):
  * Focus moves into dialog when opened.
  * Focus MUST NOT escape while active (Tab/Shift+Tab cycle within).
  * Focus returns to originating control when closed.
  * `aria-modal="true"` does **not** itself create a focus trap.
* **Focus Restoration:** Closing dialog/popover MUST return focus to trigger.
* **Skip Links:** "Skip to main content" as first tabbable element.

**Keyboard interaction patterns:**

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

**Native dialog dismissal and hints (informative).** Use `closedby="any"` when outside dismissal is safe. Keep a visible close control and support Escape or the platform close action. Intercept close requests that would discard edits or bypass a consequential decision, including in browsers that ignore `closedby`. Use `popover="hint"` for brief hover and focus help that can coexist with an auto popover. Keep essential instructions visible and provide inline help where hints are unsupported. Check dialog focus placement and restoration and ensure hints leave focus on the trigger. See [HIG.md §5.3](../HIG.md#native-dialog-dismissal-and-hint-popovers-informative).

**Embedded content and programmatic focus (informative).** Chrome 158 and Edge 158 add the opt-in `focus-without-user-activation` Permissions Policy. When it is denied for the initiating frame, `element.focus()`, `window.focus()`, `autofocus`, and the focusing steps of dialogs and popovers are blocked, unless the frame has transient user activation or focus is already inside it. A focused parent can delegate focus to a child. Clicking and tabbing are never blocked. **A dialog or popover can still open with its focus step blocked**, so a cross-origin authentication, payment, or application widget can leave keyboard focus outside an open dialog. Open dialogs from the user-activation handler where practical. After a programmatic open, check where focus landed. Keep the dialog keyboard-reachable and dismissible if it did not move. Embedders that deny the policy deliver focus by delegation or leave it allowed for frames that need it. Test with an iframe fixture (policy denied): dialog and popover opening, user-initiated focus, keyboard reachability, and focus return. Manual or integration test, not a static scan. No change to **HIG-A11Y-008**. See [HIG.md §5.3](../HIG.md#embedded-content-and-programmatic-focus-informative) and the [fixture](../examples/audit-fixtures/embedded-frame-focus/README.md).

### Interactive media and inspection (informative)

For author-controlled dragging, [WCAG 2.2 SC 2.5.7](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html) also calls for a way to complete the action with a single pointer without dragging, subject to its exceptions. Verify that path independently of keyboard access.

* **Interactive video.** Provide accessible playback and seeking controls, with captions and other alternatives as applicable under WCAG. Make chapter links and essential choices available outside time-limited overlays. Test reaching a chapter and making a choice with the keyboard and without waiting for the overlay. [WAI media guidance](https://www.w3.org/WAI/media/av/)
* **Hotspots or interactive annotations.** Use named buttons for disclosures and links for destinations. Keep essential annotations available in a logical text order. Verify that every annotation is reachable by keyboard and touch, including when a hotspot overlaps another or is hidden by the current view. [WAI disclosure pattern](https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/)
* **Before-and-after comparison slider.** Label both states, and provide controls such as Before and After buttons to inspect each in full. If intermediate positions matter, provide a way to select them by click or tap without dragging. Test the comparison with keyboard, touch, and zoom. [WAI slider pattern](https://www.w3.org/WAI/ARIA/apg/patterns/slider/)
* **Manual scrubber.** Prefer a labeled native range input where it fits. Present meaningful values, such as playback time or a named step. Offer click or tap to seek, or step controls that reach the available values. Verify that keyboard and touch users can move directly to a specific point. [WAI media seek example](https://www.w3.org/WAI/ARIA/apg/patterns/slider/examples/slider-seek/)
* **Zoom or magnification.** Provide labeled zoom and reset controls for media inspection. If panning reveals otherwise hidden detail, provide a way to reach it without a drag gesture. Preserve browser zoom. Test that the needed detail remains visible and controls stay reachable on a narrow viewport. [Product image zoom research](https://baymard.com/research-articles/ensure-sufficient-image-resolution-and-zoom)
* **Lightbox or focused media viewer.** When modal, apply **HIG-A11Y-008**. Name the viewer, provide a visible Close control and Escape behavior, and restore focus to the launching control. Test closing after navigating to another image or changing zoom. [WAI modal dialog pattern](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/)

### Interactive data and maps (informative)

For a yield chart, a text summary can answer a trend question. For exact comparisons, provide accessible values with units, time range and relevant uncertainty. For a map of pickup sites, let users find and select a site in a list. Keep the pin and list selection synchronized, label the reset control, and preserve focus in the view being used. Announce a committed selection without announcing every pan or hover. For a calculator, show the inputs, units and assumptions alongside the result and label estimates.

**Manual review.** Look up the same value or place in both views. Select and clear a result using keyboard and touch. Disable the enhanced visual and verify that the underlying question can still be answered.

## 5.4 Target Sizes

The Web HIG cites WCAG for conformance floors and adds ergonomic guidance beyond WCAG — do not treat both numbers as mandatory.

| Size | Normative level | Role |
| --- | --- | --- |
| **24×24 CSS px** | **MUST** (**HIG-A11Y-007**) | **Minimum normative baseline** aligned with WCAG 2.2 [Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) (Success Criterion 2.5.8 Level AA). Official [WCAG-defined exceptions](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) apply — the HIG does not redefine them. |
| **44×44 CSS px** | **SHOULD** (HIG ergonomic guidance) | **HIG ergonomic recommendation** for primary touch actions on mobile and touch-first surfaces. Improves accuracy and comfort; **not** a WCAG AA requirement and **not** enforced as **HIG-A11Y-007**. |

Pointer targets smaller than 24×24 CSS px MUST NOT be used unless a WCAG exception applies. Teams SHOULD use 44×44 CSS px (or equivalent spacing/hit slop) for primary touch controls where practical without violating **HIG-SIM-001**.

## 5.5 Browser Permissions UX

| Permission | UX requirement |
| --- | --- |
| **Camera / microphone** | Explain why before prompt; show active indicator; easy dismiss |
| **Clipboard** | Request only on explicit user action; show success/failure feedback |
| **Geolocation** | Explain benefit; offer manual location fallback |
| **Notifications** | Explain value; never request on first visit; respect OS denial |
| **File system** | Trigger only from file picker or drag-drop zone |
| **Downloads** | Confirm large downloads; show progress; handle blocked popups |

Permission prompts MUST NOT appear without prior in-app explanation. Denied permissions MUST degrade gracefully.

**Location accuracy (informative).** `coords.accuracy` is a radius at the 68% confidence level (one standard deviation), so the true position can lie outside it. Describe a position as approximate, not a guaranteed boundary, and keep manual location entry. Test permission, timeout, cache, fresh acquisition, and each error state per feature, using geolocation emulation where supported. See [HIG.md §5.5](../HIG.md#55-browser-permissions-ux).

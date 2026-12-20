# Safari 27.3 accessibility regression review

Run the cases on stable Safari 27.3 with VoiceOver on supported macOS and iOS devices. Compare with the oldest Safari version in the product matrix when evaluating a workaround. Record the OS and browser versions, the accessibility tree, observed VoiceOver output, and any activation count. Use the expected semantics below and record platform-specific speech separately. [WebKit release notes](https://webkit.org/blog/18661/webkit-features-for-safari-27-3/).

| Case | Procedure | Expected result |
| --- | --- | --- |
| Name with `display: contents` | Inspect the labeled button in the [Safari fixture](./safari-27-3-accessibility.html) and focus it with VoiceOver. | “Review draft” is the name, with the neighboring text excluded. |
| Referenced list, table, tree and canvas content | Run the [complex reference fixture](./accname/complex-referenced-content.html). | Each name or description includes the relevant referenced text once, as appropriate to the source. |
| Custom marker and block content | Inspect and read the list in the [Safari fixture](./safari-27-3-accessibility.html). Inspect the button’s name, too. | The custom marker is exposed for reading the list item, while the button keeps its own name without a marker prefix. |
| Nested frames | Navigate from the outer frame to the inner button in the [Safari fixture](./safari-27-3-accessibility.html). The presentational outer frame is an engine-regression probe. | “Review in inner frame” is reachable and operable. Preserve frame semantics and descriptive titles in author content. |
| VoiceOver activation | Activate the button in the [dynamic-controls fixture](./dynamic-controls.html) using VoiceOver. Compare with keyboard and pointer input. | Every intended activation changes the count once. Record event details for diagnosis. |
| ARIA menu selection | In a representative product menu with a checked radio or checkbox item, move focus among checked and unchecked items and ordinary commands. | The announcement follows the actual checked or selected state. Moving focus through the menu does not announce every item as selected. |

Remove compatibility workarounds that duplicate accessible names only after checking affected versions and assistive technologies. Use the accessibility tree and actual operation for evidence. A Safari regression alone does not establish an authoring defect. Safari and VoiceOver execution is pending.

### Cross-engine automation

Playwright Chromium 141 and WebKit 26.0 on Windows resolved the referenced button name and nested frame button in the accessibility fixture. Native Safari and VoiceOver execution is pending.

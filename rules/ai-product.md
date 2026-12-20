# AI product interfaces

This informative module applies to user-facing generated answers and agent actions. Use the route's existing archetype and applicable state, accessibility, and mutation rules.

## Streaming output and interruption

- Place the response in a stable region below its prompt. Keep the input, Stop button, and workspace controls in place as text arrives. Reserve space for predictable attachments and let readers scroll away from the latest text. Offer an explicit way to return to the latest output.
- Keep focus at the control the user activated. Announce response start, completion, interruption, and actionable errors through a status region. Let assistive technology users read the response on demand and avoid announcing each token.
- Put an accessible Stop button beside the active response. Preserve the partial response and mark it as stopped. Explain which actions already took effect when interruption cannot undo them. Make Retry a separate action that preserves the original input.

## Uncertainty, provenance, and commitments

- Link evidence close to the claim it supports. Distinguish quoted material, inferred conclusions, and unsupported claims. Explain when a source is missing, stale, or inaccessible and offer a way to inspect it where possible.
- Before an irreversible or high-impact action, present affected items, recipients, final terms, and consequences for explicit approval. Keep preview separate from commit. Request fresh confirmation when the terms change and provide a keyboard-accessible way to reject or revise.
- Preserve a usable non-agent path. After execution, show which actions succeeded, which failed, and what the user can recover or undo.

Review with slow and interrupted generation, changed action terms, keyboard-only navigation, a screen reader, and a reader who scrolls away from the latest response. See [user-visible agent control boundaries](../HIG.md#75-user-visible-agent-control-boundaries-informative).

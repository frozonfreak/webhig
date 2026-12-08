# Forms — Level 2 Module

**Version:** v1.26.0 · **Canonical spec:** [HIG.md §2.11](../HIG.md#211-forms-contract) · **Rule ID:** HIG-FRM-001

> Standalone extract for progressive loading. The complete normative contract remains in [HIG.md](../HIG.md).

---

## 2.11 Forms Contract

Forms MUST follow these standards (**HIG-FRM-001**):

| Concern | Requirement |
| --- | --- |
| **Field grouping** | Related fields grouped with `<fieldset>`/`<legend>` or visual grouping with programmatic association |
| **Labels** | Every input MUST have a visible, programmatically associated `<label>` |
| **Help text** | Supplementary guidance linked via `aria-describedby` |
| **Validation timing** | Inline on blur for field-level; on submit for form-level; never validate before interaction unless pre-filled |
| **Server validation** | Map server errors to specific fields; preserve all user input |
| **Autocomplete** | Use appropriate `autocomplete` tokens (name, email, address, cc-*) |
| **Password managers** | Do not block autofill; use `autocomplete="current-password"` / `"new-password"` |
| **Input types** | Use semantic types (`email`, `tel`, `url`, `number`) for mobile keyboard optimization |
| **Keyboard behavior** | Enter submits single-field forms; Tab order follows visual order |
| **Multi-step forms** | Show progress indicator; preserve state between steps; allow back navigation |
| **Draft persistence** | Auto-save drafts for forms >3 fields or multi-step flows |
| **Error summary** | On submit failure, focus error summary linking to first invalid field |

Server mutation forms MUST expose pending UI — see [architecture.md](./architecture.md) (HIG-SSR-003).

Error timing and the assistive-technology announcement of an error stay manual. A validation API or a vendor form guide is not, by itself, a pass of **HIG-FRM-001**. See [agent-consumption.yaml](./agent-consumption.yaml).

### Reviewing and resuming a task (informative)

In a multi-step application, show the current step and which answers still need work. At review, give each answer an Edit link to its field and a clear route back to review. Keep the other answers intact. When a changed answer invalidates a later step, mark it for review before commitment. On resume, identify the last saved step and any expired answers. Preserve recoverable values within the existing storage and privacy rules.

**Manual review.** Resume an incomplete application, edit one reviewed answer and submit an invalid value. Follow the error summary to that field, correct it and return to review. Check focus, the other answers and the updated completion state. For grouped submissions, see [partial batch outcomes](./mutations.md#partial-batch-outcomes-informative).

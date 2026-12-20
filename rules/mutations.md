# Mutations, Conflicts & Idempotency — Level 2 Module

**Version:** v1.29.0 · **Canonical spec:** [HIG.md §2.4, §4.5](../HIG.md#24-destructive-actions--permission-guardrails) · **Rule IDs:** HIG-MUT-001, HIG-MUT-002

> Standalone extract for progressive loading. The complete normative contract remains in [HIG.md](../HIG.md).

---

## Destructive Actions (§2.4)

See [ux.md](./ux.md) for full destructive action patterns.

**HIG-MUT-001:** Destructive mutations MUST NOT use conventional optimistic confirmation. Reversible deletion MAY use optimistic removal with undo window (5–10 s toast) when soft-delete semantics provide reversibility.

## 4.5 Concurrency, Conflict & Idempotency

**Conflict handling** (collaborative/operational applications):

```
User A updates → User B updates → Conflict detected → Resolve / merge / overwrite
```

**HIG-MUT-002:** Important mutations (payments, orders, deletes, publishes, invites) SHOULD use idempotency keys at the product/API layer to protect against double-clicks, retries, network failures, and mobile reconnection.

**Retry rules:**

| Mutation type | Retry policy |
| --- | --- |
| Idempotent reads | Safe to retry |
| Idempotent writes (with key) | Safe to retry |
| Non-idempotent mutations | MUST NOT blind-retry |
| Destructive actions | MUST NOT auto-retry |
| Payments | Idempotency key required; no blind retry |

Conflict UI MUST present diff/merge/overwrite options — see [states.md](./states.md) §2.5.

### Partial batch outcomes (informative)

After a batch update, identify which items succeeded, which failed and which still await confirmation. Offer a retry for unresolved items only when it is safe under the retry rules above. Reconcile unknown outcomes before resubmitting. Test a mixed result and verify that retrying leaves completed items alone.

For a reorderable list, offer labeled Move up and Move down buttons alongside dragging. After a move, keep focus with the item and expose its new position, such as “Delivery, 2 of 5.” Test keyboard operation and a single-pointer tap independently.

## Offline and intermittent connections (informative)

Preserve editable drafts during outages. Distinguish local, queued, syncing, failed, and committed changes. Retry with the same mutation identity where duplicate effects would matter. When a remote revision conflicts with local edits, keep both versions visible, explain which fields changed, and let the user retry, merge, export, or discard deliberately. Verify reconnect after a timeout, repeated retry, and conflicts after edits from another device.

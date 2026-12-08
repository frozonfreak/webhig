# Search — Level 2 Module

**Version:** v1.26.1 · **Canonical spec:** [HIG.md §2.9](../HIG.md#29-search-standard-commerce--application) · **Rule IDs:** HIG-SRCH-001–006 · **Archetypes:** Commerce, Application

> Standalone extract for progressive loading. The complete normative contract remains in [HIG.md](../HIG.md).

---

## 2.9 Search Standard

Search flows MUST follow this state machine (**HIG-SRCH-001**):

```
[input] ──debounce──> [pending] ──┬──> [results]
                                  ├──> [no results]
                                  └──> [error]
```

Requirements:

* **HIG-SRCH-002:** Debounce input (typically 200–400 ms); show pending indicator after debounce threshold.
* **HIG-SRCH-003:** Results MUST support keyboard navigation (arrow keys, Enter to select) — see [accessibility.md](./accessibility.md) §5.3.
* **HIG-SRCH-004:** Search query MUST sync to URL where search is a primary navigation pattern — see [ux.md](./ux.md) §2.3.
* **HIG-SRCH-005:** No-results and error states MUST follow [states.md](./states.md) taxonomies.
* **HIG-SRCH-006:** Recent searches MAY be persisted locally; persisted searches MUST respect privacy settings — see [security.md](./security.md).

### Collection filters and return state (informative)

In a catalog with an Apply button, show the applied filters beside the results and let the user remove each one. Keep draft selections in the filter panel until Apply. When results settle, announce the count if known, or explain that no items match and offer a way to revise the filters. Keep focus on the active control. Only the latest request may update results or announce their status.

Put shareable query, filters and sort in the collection URL when appropriate for the data. Keep sensitive search terms private. Keep draft choices, focus and scroll position local to the visit. Browser Back and the detail page’s return link should recover the applied state and the originating item, including items loaded on later pages. Use native history and scroll restoration where sufficient. If the item has disappeared, restore valid filters and return to the results heading with a short explanation.

For suggestions, make the consequence of selection clear: filling the query, choosing a value, or opening a detail page. Follow the existing combobox keyboard pattern where applicable. With pagination, Load more or an endless feed, keep later results and destinations beyond the list reachable with supported inputs.

**Manual review.** On mobile, apply two facets, remove one, reach zero matches, then recover. Delay an older request until after a newer one returns. Check the results, focus and announcement. Open a later item and try both return routes. Open the shared URL in a fresh session and verify the applied state without the previous visit’s draft or focus.

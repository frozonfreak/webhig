# Archetype Pack — Commerce

**Version:** v1.25.0 · **Archetype:** `commerce` · **Matrix:** [applicability.md](../applicability.md)

Product listings, PDPs, cart, checkout. Conversion-critical, payment-sensitive.

---

## Default modules (load after HIG-QUICK)

| Module | Why |
| --- | --- |
| [ux.md](../ux.md) | URL-as-state, unsaved-changes (checkout), navigation |
| [states.md](../states.md) | Error, empty, loading taxonomies |
| [forms.md](../forms.md) | Checkout, address, payment fields |
| [tokens.md](../tokens.md) | Design tokens (universal) |
| [responsive.md](../responsive.md) | PDP layout, cart responsive |
| [animation.md](../animation.md) | Micro-feedback for cart actions |
| [architecture.md](../architecture.md) | Dynamic product views, streaming |
| [mutations.md](../mutations.md) | Cart mutations, idempotency for payments |
| [search.md](../search.md) | Product search, facets |
| [notifications.md](../notifications.md) | Cart toasts, order confirmations |
| [accessibility.md](../accessibility.md) | WCAG 2.2 AA (universal) |
| [performance.md](../performance.md) | LCP on PDP, conversion impact |
| [security.md](../security.md) | PII, cookies, CSP (critical for checkout) |

## Conditional modules (load when feature exists)

| Module | When |
| --- | --- |
| [i18n.md](../i18n.md) | Multi-currency, multi-locale storefront |

## Skip unless explicitly needed

`data-density`, `ai-enforcement`

## Mandatory rule IDs

All content defaults **plus:** HIG-SSR-001–003, HIG-MUT-001, HIG-MUT-002, HIG-ERR-001, HIG-EMP-001, HIG-LOD-001, HIG-FRM-001, HIG-NTF-001, HIG-SEC-004

## Typical tasks

| Task | Additional modules |
| --- | --- |
| Checkout flow | forms, mutations, security |
| Product filters/facets | search, ux (URL sync) |
| Cart optimistic updates | mutations, states |

## Product inspection and configuration (informative)

Keep product specifications and essential images available when enhanced media fails to load. Load optional viewers without blocking the product page's primary content. Use the [interactive media guidance](../accessibility.md#interactive-media-and-inspection-informative) for shared controls and the [performance module](../performance.md) for loading and review.

* **Product configurator or live preview.** Label options and show the current selection in text alongside the preview. Update price and availability with the selected configuration and expose applicable status messages without moving focus. Test an available and unavailable combination, then disable the preview and verify users can still select and review their configuration. [Product page research](https://baymard.com/research/product-page) and [WAI status messages guidance](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html)
* **360° product spin.** Offer labeled controls to rotate or select a view. Keep representative stills such as front, side, and back views available, and favor user-initiated rotation. Test whether the shopper can inspect the same relevant details without dragging and when the image sequence fails to load. [Product video and 360-view research](https://baymard.com/ecommerce-design-examples/video-and-360-views)
* **Interactive 3D model.** Provide a lightweight preview image, labeled camera or preset-view controls, and a reset. Keep essential dimensions, materials, and details in text and still images. Test keyboard and single-pointer operation, then confirm product details remain available when the viewer or model asset is unavailable. [Product media UX guidelines](https://shopify.dev/docs/storefronts/themes/product-merchandising/media/media-ux)

### Variant selection and checkout (informative)

Show the selected variant in text beside its swatch and keep the image, price and availability in sync. Before commitment, show the selected items, quantities, delivery charges, taxes and payable total. Label provisional amounts as estimates. Make guest checkout visible where offered.

Across a payment redirect or embedded checkout, retain eligible cart items and an order reference. Show pending or unknown while reconciling the verified transaction state. Show confirmation only on verified success. On confirmed failure or cancellation, explain how to resume safely. While an earlier attempt is unresolved, offer a status check and avoid initiating a second payment. Apply the existing payment idempotency rules to retries.

**Manual review.** Choose an unavailable variant and check the text feedback. Change delivery and review the revised total. Return from checkout once with confirmation delayed and once after cancellation. Check the retained items, displayed state, and that a safe retry produces a single order and payment.

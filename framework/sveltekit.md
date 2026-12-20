# SvelteKit adapter

- Start with server-rendered, semantic markup. Use a native form and a server action for mutations. Add `use:enhance` where pending feedback or in-place results improve the task, and preserve the no-script submission path.
- Return field-level errors and an error summary from validation. Preserve safe form input and place focus on the summary after an enhanced failed submission. Confirm that a server-rendered response communicates the same failure.
- Provide a distinct page title and main heading for navigations. Test focus, history restoration and live announcements when retaining route state across navigations.
- Declare supported color schemes in the document head or first-paint stylesheet. Keep reduced-motion styles in CSS and test enhanced transitions with reduced motion enabled.

See [forms](../rules/forms.md), [mutations](../rules/mutations.md), and the [server-driven architecture rules](../rules/architecture.md).

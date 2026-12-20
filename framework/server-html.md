# Server-rendered and HTML-over-the-wire adapters

Applies to Laravel Blade and Livewire, HTMX, and Rails with Turbo. Keep ordinary links and server-handled forms for foundational navigation and submissions. Preserve semantic landmarks, stable IDs, and accessible names in partial responses.

| Stack | Boundaries to check |
| --- | --- |
| Blade and Livewire | Key repeated controls consistently across DOM morphs. Scope pending state to the specific action and preserve focus and unsaved input on updates. Render server validation beside the fields and in an error summary. |
| HTMX | Use a real link or form with a working destination for progressively enhanced flows. Choose a stable swap target and update the title, focus, and history when the swap acts as a page navigation. Exercise history restoration and expired-session responses. |
| Rails and Turbo | Use stable frame IDs and return the expected frame for inline updates. Keep failed submissions in context with field errors. Use an intentional redirect for successful full-page navigation and preserve usable history and back behavior. |

Verify the HTML response and enhanced behavior on slow connections, request failure, and retry. Prevent repeated submissions from producing duplicate side effects and disclose whether a pending mutation has committed.

See [forms](../rules/forms.md), [mutations](../rules/mutations.md), and [server-driven architecture](../rules/architecture.md).

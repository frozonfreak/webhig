# Native overlays and decorative corners

Open [the fixture](./index.html) in a current Chromium browser, Firefox, and Safari. Include an older browser from the product’s support matrix where available. The toggles exercise fallback paths in a current browser. Record the browser and OS version, input, observed behavior, and any screenshots or accessibility-tree evidence.

The review page groups controls by test task. Preview dismissal is low cost, while the draft makes potential data loss explicit. Inline help preserves the explanation on older browsers, and the two corner samples keep content and actions equivalent for comparison.

## Dialogs and help

| Exercise | Expected result |
| --- | --- |
| Open Preview by keyboard. Press Tab and Shift+Tab, then Escape. Repeat with a pointer press outside the dialog, the visible Close preview button, and a platform close gesture where the OS exposes one. | Initial focus lands on Close preview and page controls remain unavailable while the dialog is modal. Each supported close path restores focus to Open preview. |
| Turn on “Simulate an ignored closedby attribute” and repeat Preview. | An outside press leaves the modal open. Escape and Close preview still work and return focus to Open preview. |
| Open the draft with and without the simulation. Type text, then try Escape, the platform close action, Close editor, and an outside press. Choose Discard changes and reopen. Repeat the close paths on an empty draft. | Dismissal requests on an edited draft keep the text and explain how to discard it. Outside presses leave the draft open. Explicit discard clears the text and returns focus to Edit draft. An empty draft closes without confirmation. |
| Open Filter tools and Tab to Project name. Repeat by hovering over the field. Move the pointer onto the hint and press Escape. Press Escape again. | The hint opens with the panel still open, remains available under the pointer, and closes on the first Escape. Keyboard focus stays on Project name. The second Escape closes the panel and returns focus to Filter tools. |
| Select “Use inline help” or repeat in a browser without native hint support. | The example text is available inside the panel without an overlay. The filtering instruction is visible in both modes. |

For custom overlays that use `CloseWatcher`, repeat the Escape, supported platform close gesture and explicit dismissal checks against the actual component. Verify the fallback in an engine without the API and verify any guard on the product’s consequential paths.

## Decorative corners

Compare both cards at default zoom, 200% text zoom where available, and 400% browser zoom or a 320 CSS px viewport. Repeat with system forced colors and use a keyboard to open both disclosures. Check that the text wraps, neither card clips text or the focus indicator, the long German control remains reachable, and the text label communicates the draft state in both versions. The first card renders ordinarily rounded when the browser ignores `corner-shape`. That result is acceptable.

Use manual or runtime evidence for these checks. A static scan can identify the declarations and controls, but cannot establish dismissal, focus, assistive-technology output, or visible clipping. Record device and assistive-technology runs separately.

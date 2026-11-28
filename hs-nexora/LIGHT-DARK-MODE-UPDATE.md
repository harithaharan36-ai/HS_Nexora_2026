# Light and dark modes

## Behavior

- Compact sun/moon on/off switch immediately beside the header Order Now button.
- Original dark mode is the default. Light mode uses warm white surfaces, dark readable type and deep metallic-gold accents.
- The switch is also available in the shared Order/Admin studio header, so visitors can change mode without leaving their form.
- A single `hs-nexora-theme` localStorage preference is shared across homepage, order/admin navigation, reloads and same-origin browser tabs. No account, database or network request is used. Where browser storage is blocked, switching still works for the current page; persistence depends on browser permission.
- Accessible native button with `role="switch"`, stable Light mode label, checked state and dynamic tooltip. Keyboard Space/Enter supported. Reduced motion respected.
- Updating the root theme attribute does not remount the page, replay the hero entrance, clear form answers, change consent or alter portfolio filtering.

## Design and preservation

Original stylesheet files are untouched. A separate scoped `src/theme.css` adds the switch and light-mode surface/text overrides. Original portfolio images, poster/logo artwork and creative previews are not filtered, inverted, recompressed or replaced. The cinematic hero illustration remains dark within a complementary light-page presentation so the original brand artwork retains its appearance.

Forms retain the same fields, validation, custom color selections, font previews, WhatsApp behavior and save-first full order flow. The complete website-details block remains visible on a blank order; E-commerce and Blog / Editorial remain excluded from its dropdown. The separate admin authentication, server/API code, Supabase configuration and database records are unchanged.

Header spacing adapts to the added control. At very narrow phone widths the text label is hidden (accessible label retained) and the original header brand is scaled proportionally to prevent overflow; no original image file is modified.

## Verification

- Node 22 production build passed.
- 65 Node tests and all 77 Chromium browser tests passed, including seven new theme tests.
- Both themes checked at 320, 390, 600, 768, 1024 and 1440 px, with no horizontal overflow and working mobile navigation.
- Light-mode homepage, order and admin automated WCAG A/AA checks passed; existing dark-mode accessibility checks also passed.
- Verified dark default, keyboard control, reload/cross-route persistence, cross-tab synchronization, blocked-storage fallback, retained demo/order input, consent and custom palette values, same hero DOM node, and zero API calls on theme changes.
- Rebuilt standalone HTML tested from disk: toggle, remembered preference, Order Now navigation, full website-details block and remaining dropdown options work without external resource requests. Arena's sandboxed viewer may disallow persistent storage; in that case the in-page switch still works.
- SHA-256 baseline comparison: among all existing runtime files, only homepage header (`src/App.jsx`) and shared studio header (`src/order/OrderUI.jsx`) changed. All other existing source, styles, shared order/demo logic, server/API/Supabase and public artwork files match their pre-theme hashes. New files: ThemeToggle component, theme stylesheet and theme tests.
- Retained single Integrated project ZIP and standalone HTML refreshed. No duplicate ZIP generated. No public deployment, database change or WhatsApp delivery claimed.

# Proposal

## Why

The app still ships the Vite template logo (a lightning bolt with "PWA" lettering) as its favicon and installed-app icon. A barber pole logo has been designed to give Tagnabbit its own identity.

## What Changes

- Replace the logo with the barber pole artwork (SVG supplied by the user, reproduced in design.md). All generated icons (favicon, PWA, maskable, Apple touch) follow from it.
- Maskable and Apple touch icons become full-bleed navy (`#14284b`) instead of the artwork shrunk inside a white border.
- The web manifest `background_color` changes from `#ffffff` to `#14284b`, so the launch screen matches the icon.
- The web manifest `theme_color` changes from `#ffffff` to `#10141e`, the app's dark background.

Out of scope: in-app accent and surface colors, a separately cropped small-size favicon, and removing the unused `src/assets/react.svg`.

## Capabilities

### New Capabilities
- `app-icon`: how the app presents its identity outside its own UI: browser tab icon, installed-app icons, and launch and window colors.

### Modified Capabilities

None.

## Impact

- `public/favicon.svg`: replaced.
- `pwa-assets.config.ts`: padding and background for maskable and Apple icons.
- `vite.config.ts`: manifest `theme_color` and `background_color`. The generated `theme-color` meta tag follows `theme_color`.
- No new dependencies, and no changes to application code or stored data.

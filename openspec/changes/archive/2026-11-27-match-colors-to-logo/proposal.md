# Proposal

## Why

The app's near-black and sky-blue scheme has nothing in common with the new barber pole logo. Using the logo's colors makes the icon, launch screen and app look like one product.

## What Changes

- Dark mode: deep navy backgrounds with logo navy surfaces, and logo gold as the accent.
- Light mode: warm off-white background with white surfaces, and logo navy as text and accent.
- Search match highlights use a gold tint.
- Because the light mode accent matches the text color, links are underlined and the active tab gets extra weight, so neither relies on color alone.
- The `theme-color` changes from `#10141e` to the new dark background, `#0d1a33`.

Unchanged: pitch wheel note hues, tuning accuracy colors, error and delete reds, rendered sheet music, the logo, and the manifest `background_color`.

## Capabilities

### New Capabilities
- `color-theme`: the app's light and dark palettes and how accent, links and highlights appear.

### Modified Capabilities
- `app-icon`: the theme color follows the new dark background.

## Impact

- `src/index.css`: color tokens, link and highlight styles.
- `src/SettingsDrawer.tsx`, `src/TagPage.tsx`, `src/SearchPage.tsx`, `src/PWABadge.tsx`: hardcoded text color on accent buttons.
- `src/TabBar.tsx`: active state emphasis.
- `vite.config.ts`: manifest `theme_color`.
- `public/screenshots/` will show the old colors. Retaking them is out of scope.
- No new dependencies or data changes.

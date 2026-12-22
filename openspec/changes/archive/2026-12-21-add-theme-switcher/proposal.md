# Proposal

## Why

The app's light or dark look comes only from the device setting. A singer who wants the other look, such as light on a dim stage or dark at night, has to change the whole device.

## What Changes

- Add a Theme row to the menu, between Import favorites and What's new, with three choices: System, Light and Dark.
- System is the default and follows the device as today, so nothing changes for current users.
- The choice applies at once with the menu still open, and is remembered on the device.
- A remembered choice applies from the first paint, with no flash of the other theme.
- Everything drawn by the app follows the choice, including form controls, scrollbars and the GitHub icon.

Not included: new colors or themes, sheet music colors, and the installed app's status bar color, which stays navy in both themes.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `app/color-theme`: the theme comes from the user's choice, and from the device only when that choice is System. Adds requirements for remembering the choice and applying it at launch.
- `menu/drawer`: the menu lists a seventh row, Theme, which holds choices instead of a line of detail.

## Impact

- `src/index.css`: the light colors and Tailwind's `dark:` variant depend on the app's theme instead of a media query.
- `index.html`: a small inline script sets the theme before the first paint.
- `src/MenuDrawer.tsx`: the new row.
- New `src/theme.ts` with tests, and a row for it in the key files table in `CLAUDE.md`.
- `biome.json`: turns on Tailwind syntax so the linter accepts the `dark:` variant definition.
- No new dependencies, and no change to stored favorites, tags or the player's playlist.

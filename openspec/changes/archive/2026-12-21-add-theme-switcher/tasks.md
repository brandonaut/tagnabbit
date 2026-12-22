# Tasks

## 1. Theme setting

- [x] 1.1 Add `src/theme.ts` to read and save the choice, resolve it to light or dark, and set `data-theme`. Verify with `src/theme.test.ts`, following `tunerMic.test.ts`: unset, invalid, each saved choice, storage that throws, and System on a light and a dark device.
- [x] 1.2 Add the inline script to the `<head>` of `index.html`, with comments linking it and `theme.ts`. Verify with a test that runs the script from `index.html` against the same cases and gets the same results.
- [x] 1.3 Add `src/theme.ts` to the key files table in `CLAUDE.md`, and verify the row matches the file's purpose.

## 2. Styling

- [x] 2.1 In `src/index.css`, replace the media query with `:root[data-theme="light"]` and give each theme its own `color-scheme`. Verify in the browser that both themes show the same token values as before, and that no `prefers-color-scheme` is left in `src`.
- [x] 2.2 Point Tailwind's `dark:` variant at `data-theme`. Verify that the GitHub icon is visible with Light on a dark device and Dark on a light device.

## 3. Menu row

- [x] 3.1 Add the Theme row to `src/MenuDrawer.tsx` between Import favorites and What's new, with the choice in state. Verify that each choice applies at once, the menu stays open, focus stays on the button, and `aria-pressed` marks the current choice.
- [x] 3.2 Follow device changes only while System is selected. Verify by switching the emulated device setting under each of the three choices.
- [x] 3.3 Fit the three buttons on one line. Verify at 320, 360 and 390 pixels wide that no label is cut off.
- [x] 3.4 Mention the theme choice in the `MenuDrawer.tsx` row in `CLAUDE.md`, and verify that it matches the menu.

## 4. Integration checks

- [x] 4.1 Run `bun run lint`, `bun run test` and `bun run build`, and verify that all pass.
- [x] 4.2 In the browser, at 390x844 and a desktop size, choose the theme opposite to the device and check the Tags, Tag and Player screens, the pitch pipe and the menu. Verify that every part follows the choice, including the player's waveform and balance slider, and that the console has no errors.
- [x] 4.3 With `bun run build && bun run preview`, save the theme opposite to the device and reload, online and offline. Verify that `data-theme` is right before the app's script runs, so the other theme never shows.

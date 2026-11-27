# Tasks

## 1. Palette

- [x] 1.1 Set the token values from design.md in `src/index.css`, including the new `--on-accent` and `--highlight`, and point `mark` at `--highlight`; verify with `bun run build` and that no old palette value (`#10141e`, `#1c2333`, `#4db8ff`, `#0077cc`, `#f0f4fa`, `77, 184, 255`) remains in the file
- [x] 1.2 Replace the hardcoded `#10141e` on accent buttons in `SettingsDrawer.tsx`, `TagPage.tsx`, `SearchPage.tsx` and `PWABadge.tsx` with `var(--on-accent)`; verify `grep -rn "#10141e" src` finds nothing

## 2. State without color

- [x] 2.1 Underline links in `src/index.css` and opt out the "What's new" button link in `PWABadge.tsx`; verify with `bun run build` and a class check on that link
- [x] 2.2 Give the active tab and open tuner button in `TabBar.tsx` a heavier icon stroke and label weight; verify with `bun run build`

## 3. Theme color

- [x] 3.1 Set manifest `theme_color` to `#0d1a33` in `vite.config.ts`; verify `dist/manifest.webmanifest` and the `theme-color` meta tag in `dist/index.html` after `bun run build`

## 4. Integration check

- [x] 4.1 Run `bun run lint`, `bun run test` and `bun run build` and verify all succeed
- [x] 4.2 In both color schemes, view search results with highlights, tag page, favorites, player with a playlist, settings drawer and tuner; verify text and controls are readable, links are underlined and the active tab is obvious

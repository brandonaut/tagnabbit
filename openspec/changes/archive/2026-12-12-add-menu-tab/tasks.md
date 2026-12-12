# Tasks

## 1. Tag catalog state

- [x] 1.1 Add a `useTagCatalog()` hook holding the tags, cache metadata, initial-load state, seeding, background staleness check, full download, progress and download error now in `TagsPage`; call it once in `App` and pass what `TagsPage` needs as props. Verify in the browser that a first run seeds from the snapshot, a reload uses the cache, and search, filters and Surprise Me work as before
- [x] 1.2 Verify the stale-cache path by setting an old `cachedAt` in IndexedDB: the background check runs once, and going to another screen during it neither restarts nor loses it
- [x] 1.3 Verify that opening the app directly on `#/tag/<id>` and on `#/player` loads the catalog, shows no console errors and does not visibly delay the screen
- [x] 1.4 Update the data flow and key files sections of `CLAUDE.md` for the hook; verify that every file they name exists

## 2. Menu drawer

- [x] 2.1 Rename `SettingsDrawer` to `MenuDrawer`, render it once from `App` beside `Tuner`, and close it on location changes. Verify that `grep -rn SettingsDrawer src` finds nothing and that using browser back with the menu open closes it
- [x] 2.2 Replace the sections with the six rows and the panel values in design.md. Verify each row: refresh runs, export downloads a file, import opens the file picker, and the three links open the right pages in a new tab
- [x] 2.3 Show loading, refresh and import progress in the rows' detail lines, with download and import errors beside their rows. Verify a refresh, a refresh while offline (error shown, cached tags kept), a valid import and an invalid file
- [x] 2.4 Add the open and close animation, reduced-motion handling, `inert` states, initial focus and focus return. Verify with the keyboard alone, and with reduced motion emulated
- [x] 2.5 Replace "Settings drawer" with the menu in `CLAUDE.md`, `README.md`, `openspec/config.yaml` and the Purpose text of `openspec/specs/menu/import-export/spec.md` and `openspec/specs/menu/release-notes/spec.md`, and correct the README line naming the file that `bun run release` updates. Verify that a search for "Settings drawer" and "SettingsDrawer" finds only archived changes, this change, old plans in `docs/`, and main-spec requirement text that archiving will replace

## 3. Tab bar slot

- [x] 3.1 Add the Menu slot to `TabBar` with `aria-haspopup="dialog"` and `aria-expanded`, and wire it through `Layout` and `TagPage`. Verify that it opens the menu on Tags, Player and Tag detail without changing the URL
- [x] 3.2 Remove the floating hamburger button and the drawer from `TagsPage`. Verify that the Tags screen has no button at the top right
- [x] 3.3 Remove "Add hamburger menu consistently" from `TODO.md`; verify that the other items are unchanged

## 4. Integration checks

- [x] 4.1 In the browser at 390x844 and a desktop size, in light and dark themes, open and dismiss the menu on all three screens; also check the tab bar labels at 320px wide. Verify there are no layout shifts or console errors
- [x] 4.2 Verify the overlaps: the menu opens above an open tuner, which is still open afterwards; audio keeps playing; hiding the sheet music chrome hides the Menu slot; a refresh and an import each finish after the menu is closed and the screen changes
- [x] 4.3 Run `bun run lint`, `bun run test` and `bun run build`; verify that all three pass

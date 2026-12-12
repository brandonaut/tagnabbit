# Tasks

## 1. Export/import logic

- [x] 1.1 Add `src/cache/favoritesTransfer.ts` with `buildExport()` and `parseImport()` (validation, version check, string-ID normalization, de-duplication, unknown keys ignored); verify with unit tests covering valid files, empty list, bad JSON, wrong shape, unsupported version and duplicate IDs
- [x] 1.2 Add an `importFavorites(ids)` function that skips existing favorites, resolves the rest via `resolveTag()` with limited concurrency, adds the resolved tags and returns `{ imported, alreadyPresent, notFound }`; verify with unit tests using a mocked `resolveTag` (mixed result, all present, resolver failure) and that existing favorites are never removed

## 2. UI

- [x] 2.1 Add an "Import / Export" section to `SettingsDrawer` with an Export button (downloads `tagnabbit-backup-<date>.json`) and an Import button backed by a hidden file input that is reset after use; verify in the browser that Export downloads the expected JSON
- [x] 2.2 Show import progress, the result summary (imported / already present / not found) and error messages for rejected files in the drawer; verify by importing a good file, a file with unknown IDs, and a non-JSON file (favorites unchanged for the bad one)
- [x] 2.3 Wire `onFavoritesChanged` from `App` through `TagsPage` to `SettingsDrawer` so the Favorites view and favorite indicators refresh after import; verify by importing then opening Favorites without reloading

## 3. Toast

- [x] 3.1 Add a self-dismissing `Toast` and message helpers (`exportMessage`, `importMessage`); show "Exported N favorites" after export and the import summary after import, keeping file errors inline in the drawer; verify with unit tests for the wording and in the browser that the toast appears and disappears

## 4. Verification and docs

- [x] 4.1 Verify the fresh-install flow in the browser at phone (390x844) and desktop viewports: export, clear site data, reload (snapshot seeds), import, confirm favorites restored and the console has no errors; also confirm no sheet music requests happen during import
- [x] 4.2 Run `bun run lint`, `bun run test` and `bun run build`; mention Import / Export in README if it documents the Settings drawer

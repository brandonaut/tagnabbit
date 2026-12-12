# Proposal

## Why

Favorites live only in `localStorage`, so a fresh install (new phone, cleared browser data, reinstalled PWA) starts with none. There is no way to carry a favorites list from one install to another.

## What Changes

- Add an "Import / Export" section to the Settings drawer (the hamburger menu).
- **Export** downloads a small versioned JSON file containing only the favorited tag IDs. The envelope leaves room for other exportable data later.
- **Import** reads such a file through a file picker and merges its tags into the existing favorites. It never removes or replaces anything.
- Import resolves each ID to a full tag using the existing lookup (catalog cache, then previously fetched tags, then the live API) and reports how many were imported and how many could not be found.
- Sheet music is not downloaded during import; it is cached lazily the first time a tag is viewed, as it already is.
- The favorites shown in the app refresh right after an import.

## Capabilities

### New Capabilities
- `menu/import-export`: exporting favorites to a file and importing them back from a file, from the Settings drawer.

### Modified Capabilities
<!-- None: existing requirements do not change. -->

## Impact

- `src/SettingsDrawer.tsx`: new section with Export and Import controls and a result message.
- `src/App.tsx`: pass an import handler / refresh favorites state to the drawer's host (`TagsPage`).
- `src/TagsPage.tsx`: forward the new props to `SettingsDrawer`.
- `src/cache/favorites.ts` or a new module: build/parse the export file and merge imported tags.
- Uses `resolveTag()` (live API access for IDs missing from the cache). No new dependencies.
- Tests for file parsing/validation and merge behavior.

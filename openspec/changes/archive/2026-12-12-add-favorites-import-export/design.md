# Design

## Context

Favorites are stored in `localStorage` as `Record<id, Tag>` (`src/cache/favorites.ts`), and `App` mirrors them in React state. `resolveTag(id)` already resolves an ID through the cached catalog, then ad-hoc fetched tags, then the live API. The Settings drawer is opened from the hamburger button on `TagsPage` and has no knowledge of favorites. A fresh install seeds the full catalog from the bundled snapshot, so most imported IDs resolve locally. See proposal.md for motivation.

## Goals / Non-Goals

**Goals:**
- Round-trip the favorites list between installs with no server.
- Keep the file format extensible for future export types.

**Non-Goals:**
- Replace/overwrite import, or any way to remove favorites via import.
- Exporting playlists, settings, or full tag data.
- Prefetching sheet music at import time.
- Making the hamburger menu available on every screen (tracked separately in TODO).

## Decisions

**File format: `{ "version": 1, "favorites": ["id", ...] }`.** IDs only, since tags can be re-resolved. A version field plus a keyed object lets later exports add keys (e.g. `playlist`) without breaking old files; unknown keys are ignored on import. Alternative: a bare array of IDs. Simpler but cannot evolve.

**Pure helpers in a new module (`src/cache/favoritesTransfer.ts`).** `buildExport(favorites)` and `parseImport(text)` are pure and unit-testable; `parseImport` returns a validated ID list or a typed error. IDs are normalized to strings and de-duplicated. Alternative: inline in the drawer, which would be hard to test.

**Resolve with `resolveTag()` and merge via `addFavorite()`.** Reuses the existing three-tier lookup. IDs already in favorites are counted as "already present" and are not looked up. Lookups run with limited concurrency (a handful at a time) so cache hits are fast while live fallbacks don't flood the API. `resolveTag` already swallows fetch errors and returns null, which maps to "not found".

**Write favorites once, then refresh state.** Collect resolved tags, add them in one batch, then call a single `onFavoritesChanged` that makes `App` re-read `getFavorites()`. Avoids a render per tag. `TagsPage` passes the callback through to `SettingsDrawer`.

**Export as a Blob download via a temporary anchor** (`tagnabbit-backup-<date>.json`, local date as `YYYY-MM-DD`, so repeated exports don't collide). Import via a hidden `<input type="file" accept="application/json,.json">`; the input value is reset after each use so the same file can be re-selected. Alternatives: share sheet or clipboard, which are less reliable for files across platforms.

**Results shown as a toast.** A small shared `Toast` (4 s, restarts on each new message) is rendered by `SettingsDrawer` outside the drawer panel so it survives closing the drawer. Message wording lives in pure helpers so it is unit-tested. File errors stay inline in the drawer because they should persist until the next attempt.

**Sheet music untouched.** Existing lazy caching in `getSheetMusic` applies on first view, and `getFavoriteSheetUrls` protects favorites from eviction once the tags are stored.

## Risks / Trade-offs

- [Large import with many IDs missing from the catalog triggers many live requests] → Limited concurrency; failures are counted as not found rather than aborting.
- [Offline import of IDs not in the catalog silently skips them] → The summary reports the not-found count so the user can retry online.
- [Malformed or hostile file] → Strict validation before any state change; IDs must be non-empty strings or numbers; a size cap on the list guards against absurd files.
- [Imported tag data may be newer than what a later export captured] → Not an issue; only IDs are exported.

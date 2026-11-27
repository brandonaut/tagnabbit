# Design

## Context

See proposal.md for motivation. `SearchPage` holds catalog loading, URL sync and the Fuse search effect. Results are state written by that effect and by Surprise Me, with `isSurpriseRef` and `pendingSnapshotRef` arbitrating between them. `FavoritesPage` just renders `Object.values(favorites)`; the keys are numeric strings, so that is ascending id order. Favorites are stored as full `Tag` objects. `App` closes the tuner when the path changes, not the query string.

## Goals / Non-Goals

**Goals:**
- One screen and one search path for both views.
- A screen-dependent tuner default without making the tuner remember anything.
- Search logic testable in the existing node-environment Vitest setup.

**Non-Goals:**
- Scroll position restoration (stays as it behaves today).
- Changing matching or ranking, or how favorites and the catalog are stored.
- Moving the settings button, or retaking the PWA manifest screenshots.

## Decisions

**One `TagsPage`, replacing both pages.** Rename `SearchPage` and delete `FavoritesPage`. Keeping two pages with shared controls would remount on every toggle and need the query passed between them.

**Search becomes a pure function.** Move the ID pass, tiered Fuse pass and filtering into `src/searchTags.ts`, taking the source list, its indexes, the query, filters and limits. All passes the catalog with the current limits (100 text, 20 ID prefix); Favorites passes `Object.values(favorites)` with no limits and its own indexes, rebuilt when favorites change. Searching the catalog and then keeping favorites was rejected: it waits for the catalog, drops favorites missing from it, and applies the cap first.

**Results are derived; only the sample is state.** Results are the Surprise Me sample if there is one, otherwise computed from view, query and filters. Event handlers clear the sample: on query change, on filter change while a query is entered, and on view change. This keeps today's behavior and replaces both refs and the result effect, which would otherwise need view-specific cases to stop an All sample showing under Favorites.

**History state holds only the sample.** Everything else is rebuilt from the URL. The snapshot is `{view, q, type, parts, tagIds, available}`, used only if it matches the URL, and its ids are resolved against the view's current source. So unfavorited tags drop out (reduce `available` to match); an emptied sample is discarded.

**View is component state mirrored to the URL**, like query and filters. Initial value: `view` param if `all` or `favorites`, else remembered, else `all`. The existing `replace` effect always writes `view`, so toggling adds no history entry. Only the toggle and "Search all tags" write the preference.

**Preference in `localStorage`** via `src/cache/tagsView.ts`, alongside favorites. Read synchronously so the first render shows the right view. Storage errors fall back to `all`.

**Redirects.** `/search` and `/favorites` replace to `/tags` with `view` forced to `all` or `favorites` and other params kept. The catch-all replaces to `/tags` with no view.

**Active tab is a no-op.** Navigating to bare `/tags` while on it would strip the URL's params without remounting.

**Filter options come from catalog plus favorites**, so both views offer the same choices, including before the catalog loads. The filter row shows once the selected view has its source. "Loading tag database…" and disabling the input during download apply to All only. Catalog loading still runs in either view.

**Tuner reads its default size from the location on mount.** `size` starts large when the path is `/tags`, otherwise small, and the initial position is computed from the scaled estimate (`EST_PANEL` times 1.4 when large). Estimating with the small footprint would leave the mount-time clamp to push a large panel flush to the edges, losing the margin. A one-time read is enough because a path change closes the overlay. A prop from `App` was rejected to keep `Tuner` propless.

## Risks / Trade-offs

- Single-character queries match nothing (`minMatchCharLength: 2`), so in Favorites the first keystroke empties the list → accepted for consistency with All.
- The large tuner covers much of the results list on a phone → it can be dragged, shrunk or closed.
- A very long favorites list renders unpaginated → same as today.
- Rewriting the result handling could regress Back after Surprise Me → covered by browser verification.
- Old `#/search` bookmarks always open All, ignoring the remembered view → intended; the app's base URL uses the preference.

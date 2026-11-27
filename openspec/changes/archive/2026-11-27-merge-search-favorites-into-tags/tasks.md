# Tasks

## 1. Search logic and view preference

- [x] 1.1 Move the matching, ranking and filtering into `src/searchTags.ts` as a pure function with optional limits, used by the existing search page; verify new `src/searchTags.test.ts` covers the pinned id, id prefix order, field priority, each filter, limited and unlimited results and the `available` count, and `bun run test` passes
- [x] 1.2 Add `src/cache/tagsView.ts` to read and write the remembered view, defaulting to `all`; verify tests cover unset, invalid, round trip and throwing storage

## 2. Tags screen

- [x] 2.1 Rename `SearchPage` to `TagsPage` and derive results from view, query, filters and sample as in design.md, removing the two refs; verify in the browser that All behaves as before, including Surprise Me followed by a filter change and by typing
- [x] 2.2 Add the All / Favorites toggle with the selected state exposed to assistive technology, the `view` URL param and the remembered preference; verify the `tag-browsing` view and memory scenarios in the browser
- [x] 2.3 Implement the Favorites source (own indexes, no limits, no catalog dependency), the filter options and the three empty states; verify the Favorites scenarios in `tag-browsing`, including a favorite absent from the catalog and more than 100 favorites
- [x] 2.4 Store only the sample in history state, keyed by view; verify Back after Surprise Me in both views, and after unfavoriting a sampled tag and a listed tag

## 3. Navigation

- [x] 3.1 Route `/tags`, redirect `/search`, `/favorites` and unknown paths as in design.md, and delete `FavoritesPage`; verify each old URL, with and without query and filters, lands correctly and Back does not loop
- [x] 3.2 Replace the Search and Favorites tabs with Tags, doing nothing when it is already active; verify from the tags, player and tag detail screens
- [x] 3.3 Update `CLAUDE.md` (data flow, routes, page names, new files) and the Purpose lines of the `primary-navigation` and `client-routing` main specs; verify no stale `SearchPage`, `/search` or `/favorites` references remain beyond the redirects

## 4. Tuner default size

- [x] 4.1 Start `Tuner` large on `/tags` and small elsewhere, positioning it from the scaled size; verify on the tags (both views), player and tag detail screens at 390x844 and a desktop size that size and corner margin are right, and that resizing then reopening restores the default
- [x] 4.2 Update the Purpose lines of the `tuner-overlay` and `tuner-panel-size` main specs that describe a single small default; verify neither still claims it

## 5. Integration

- [x] 5.1 Run `bun run lint`, `bun run test` and `bun run build` and verify all pass
- [x] 5.2 Walk the delta spec scenarios in the browser at 390x844 and a desktop size, including that the tuner stays open across a view toggle; verify no console errors

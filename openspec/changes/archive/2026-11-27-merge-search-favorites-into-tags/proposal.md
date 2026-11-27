# Proposal

## Why

Search and Favorites are separate screens that list the same kind of thing, but only Search can be searched or filtered. Combining them into one Tags screen lets the same search box and filters work on favorites, and frees a slot in the tab bar.

## What Changes

- Replace the Search and Favorites screens with a single Tags screen that has an All / Favorites toggle.
- The search box, filters and Surprise Me work in both views and apply to whichever one is selected.
- The Favorites view lists every favorite when the search box is empty, and can be searched and filtered.
- The app remembers the last view the user chose.
- The tab bar goes from Search, Favorites, Player, Tuner to Tags, Player, Tuner.
- The tuner opens large on the Tags screen. It still opens small on the player and tag detail screens.
- The screen moves to `#/tags`, with the view in the URL. Existing `#/search` and `#/favorites` links redirect.

## Capabilities

### New Capabilities

- `tag-browsing`: browsing, searching and filtering tags in the All and Favorites views, and remembering the chosen view.

### Modified Capabilities

- `primary-navigation`: tab bar destinations become Tags and Player.
- `client-routing`: the search and favorites URLs become one Tags URL that carries the view, with redirects from the old URLs.
- `tuner-overlay`: the list of screens the overlay opens from changes, and it no longer always opens small.
- `tuner-panel-size`: the default size depends on the screen the tuner is opened from.
- `tuner-pitch-wheel`: the screens named in the wheel size scenario change.

## Impact

- `src/SearchPage.tsx` becomes the Tags screen; `src/FavoritesPage.tsx` is removed.
- `src/Tuner.tsx` picks its starting size and position from the current screen.
- `src/App.tsx` (routes and redirects) and `src/TabBar.tsx` (destinations).
- New modules for the search logic and the remembered view, with tests.
- `CLAUDE.md` describes the old screens and routes and needs updating.
- No new dependencies and no change to how favorites or the tag catalog are stored.

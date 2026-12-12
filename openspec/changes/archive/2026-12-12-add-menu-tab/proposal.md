# Proposal

## Why

The hamburger button exists only on the Tags screen, so app-wide items (refreshing the tag cache, importing and exporting favorites, release notes) can't be reached from Player or Tag detail. A menu entry in the tab bar makes them reachable from every screen without adding a control to any screen's own header.

## What Changes

- Add a fourth, last slot labeled "Menu" (hamburger icon) to the bottom tab bar on the Tags, Player and Tag detail screens. It opens a drawer and does not navigate.
- Remove the floating hamburger button from the Tags screen.
- Rename the Settings drawer to the Menu drawer and restyle it as simple rows: Refresh tags, Export favorites, Import favorites, What's new, GitHub source and BarbershopTags.com.
- Show refresh and import progress in the row it belongs to, and keep both running when the user closes the menu or changes screens.
- Load the tag catalog when the app starts on any screen, so the menu shows the real cache status everywhere.

Not in this change: a menu for actions on the current screen. Share and Tag information stay in the Tag detail header.

## Capabilities

### New Capabilities
- `menu/drawer`: opening and closing the app-wide menu, what it lists, and refreshing the tag cache from it.

### Modified Capabilities
- `menu/tab-bar`: the bar gains a fourth slot that opens the menu.
- `menu/import-export`: the Export and Import controls are rows in the menu instead of a section in the Settings drawer.
- `menu/release-notes`: the "What's new" link moves from the Settings drawer to the menu.

## Impact

- Code: `src/App.tsx`, `src/Layout.tsx`, `src/TabBar.tsx`, `src/TagPage.tsx`, `src/TagsPage.tsx` and `src/SettingsDrawer.tsx` (renamed), plus a new hook for the tag catalog state that now lives in `TagsPage`.
- Docs: `CLAUDE.md`, `README.md`, `openspec/config.yaml` and the Purpose text of two specs refer to the Settings drawer.
- No new dependencies, and no changes to stored data or the API.

# Proposal

## Why

The tab bar takes space from the sheet music on tag pages mostly to offer the pitch pipe, which then floats over the music as a box the user has to move around.
Opening the pitch pipe from a floating button and sliding it in from the edge frees that space and gives it one predictable place on every screen.

## What Changes

- Tag pages no longer show the tab bar. The app menu, Tags and Player are reached by going back.
- The pitch pipe opens from a floating button in the bottom right corner of the Tags screen and tag pages, and its tab bar slot goes away. On the Player screen it opens from a button next to Speed, Balance and Mono.
- On tag pages the button is a split pill: the left half plays the key note while held, as the starting pitch button does today, and the right half opens the pitch pipe. Tags without a key show only the right half.
- Hiding the tag page's header fades the button instead of leaving it at full strength.
- The pitch pipe becomes a solid panel that slides in from the bottom in portrait and from the right in landscape. It closes with a grab handle (swipe or tap) or Escape.
- On tag pages and the Tags screen the panel covers the content, which can be scrolled clear of it. On the Player screen the content makes room instead, so the player controls stay usable.
- The player block gets a compact layout on short screens, such as phones held sideways, where it did not fit before.
- The panel has one compact size. Dragging it around, enlarging it, seeing through it, and opening it large on the Tags screen all go away.
- Messages above the tab bar are held back while the pitch pipe is open, as the install banner already is.

The wheel, its colors, tuning and the mic button keep working as they do today. The tag's key is not marked on the wheel.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `tuner/overlay`: opened from a floating button, slides in from an edge, closes with a handle; no dragging, corner placement or transparency
- `tuner/panel-size`: one compact size instead of two
- `tuner/pitch-wheel`: the wheel no longer follows a size state
- `tuner/microphone`: wording tied to panel sizes and the tab bar
- `tags/starting-pitch`: becomes the left half of the split pill, and fades with the header
- `tags/sheet-music`: the sheet can be scrolled clear of the open panel; tag pages have no tab bar
- `menu/tab-bar`: three slots, and not shown on tag pages
- `menu/drawer`: not opened from tag pages
- `player/playback`: the Player screen has its own pitch pipe button, makes room for the panel, and is more compact on short screens
- `app/install-hint`: messages wait while the pitch pipe is open
- `app/color-theme`, `app/page-zoom`: wording that mentions the pitch pipe slot or a tag page's tab bar

## Impact

- Code: `Tuner.tsx`, `StartingPitch.tsx`, `TabBar.tsx`, `Layout.tsx`, `App.tsx`, `TagPage.tsx`, `TagsPage.tsx`, `PlayerPage.tsx`, `ZoomableSheet.tsx`, `sheetZoom.ts`, `InstallBanner.tsx`, `PWABadge.tsx`. `tunerPlacement.ts` is removed.
- Docs: `CLAUDE.md` describes the tuner, tab bar and key files.
- No new dependencies, stored data, routes or API changes.
- Someone who opens a shared tag link has to go back to the list to reach the app menu.

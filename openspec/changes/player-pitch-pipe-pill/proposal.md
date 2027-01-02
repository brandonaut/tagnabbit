# Proposal

## Why

On the Player screen, the pitch pipe opens from a button in the bottom row of the controls, but its card appears above the controls. The button is far from what it opens, and it looks and sits differently from the floating pill on every other screen, including the Player itself while its playlist is empty.

## What Changes

- Offer the pitch pipe on the Player screen through the same floating pill as on the other screens, in portrait and landscape, with or without tracks. It always sits in the corner where the card opens.
- Remove the pitch pipe button from the row with Speed, Balance and Mono, which then share the full row.
- In portrait and on tall landscape screens, the pill floats just above the controls, over the track list. The end of the list can be scrolled clear of it.
- On lower landscape screens, where the card opens beside the controls, the pill sits in the corner above the tab bar. The controls leave space for it if the screen has no free margin there.
- Hide the pill while the playlist is being edited, so it doesn't cover the remove buttons.

Not included: changes to the card, to where it opens, to the pill on other screens, or to the playback controls themselves.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `player/playback`: the pitch pipe is no longer a button among the adjustments, and the pill stays clear of the controls and the end of the track list
- `tuner/overlay`: the floating button is on the Player screen with tracks too, where it sits there, and where the focus goes if it is hidden

## Impact

- **Player screen:** `PlayerPage` always renders `PitchPipeButton` and loses its own button. `PlaylistList` gets space at its end, and its editing state moves up to `PlayerPage`.
- **Pitch pipe:** `PitchPipeButton` takes the height of the player's controls into account, and can be hidden.
- **Docs:** `CLAUDE.md` describes the button next to Speed, Balance and Mono.
- **Dependencies and stored data:** no changes.

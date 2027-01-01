# Proposal

## Why

The player bar always covers the bottom of a tag page, although learning tracks are only used now and then. On a phone held sideways, the bar and the header take a quarter of the screen's height, which is what the sheet music needs most.

## What Changes

- Replace the closed player bar with a small split pill in the bottom left corner, in every orientation and on every screen size. It matches the pitch pipe pill in the other corner.
- The left half, with a headphones icon, opens the player. The right half plays and pauses, so a track still starts with one tap.
- A ring around the play button shows the progress, in place of the bar's line.
- Tapping the sheet music fades the pill together with the pitch pipe pill, whether or not a track is playing. It no longer slides out of view.
- The open player looks and is placed as today. It opens out of the pill and closes back into it, like the pitch pipe.
- If a track can't be loaded while the player is closed, the player opens to show the error.
- In portrait the pitch pipe card moves down to the bottom edge, where the bar was. On screens too narrow for the card and the pill side by side, the card sits above the pill.

Not included: changes to the header, to the contents of the open player, to playback or to the Player screen.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `tags/track-player`: the closed player is a pill that fades with the header instead of a bar that hides, and the player opens out of it
- `tags/sheet-music`: what the end of the sheet has to clear
- `tags/browsing`: a scenario names the player bar
- `tuner/overlay`: where the pitch pipe card sits in portrait, and what a tap on the sheet does to the closed player

## Impact

- **Tag page:** `TagPlayer` is split into a pill and a card, and `TagPage` fades the pill instead of hiding the bar.
- **Pitch pipe:** `PitchPipePanel` shares its animation with the player and gets a new position in portrait. `PitchPipeButton` shares the look of its pill.
- **Shared sizes:** `--track-player-height` and `--track-player-width` apply only to the open player. `ZoomableSheet`, `TagPage` and `PWABadge` use them.
- **Docs:** `CLAUDE.md` describes the bar and its variables.
- **Dependencies and stored data:** no changes.

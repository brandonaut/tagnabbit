# Proposal

## Why

In landscape the pitch pipe takes up a whole side of the screen, although its contents need less than 300 by 300 pixels. It also opens, closes and reacts to taps differently from the tag player it shares the screen with.

## What Changes

- Show the pitch pipe as a card of fixed size in the bottom right corner in every orientation. On tablets and computers in landscape it floats with a small gap around it, like the tag player; elsewhere it is attached to the corner.
- Open it by widening the floating button into the card, and close it the same way back. From the Player screen's button, which is not next to the card, the card grows out of the button instead.
- Replace the grab handle with a title bar, an arrow and "Pitch pipe", that closes the card when activated. Swiping no longer closes it.
- Move the mic button into the title bar.
- On phones held sideways, show only the arrow and the mic button, in the corners beside the wheel, so the notes stay large.
- Tapping the sheet music closes the pitch pipe and hides the header, like it does for an open tag player. Taps elsewhere outside the card still don't close it.
- Put the card above the closed player bar on tag pages in portrait, so the bar no longer moves.
- On the Player screen, put the card above the controls, over part of the track list, where there is enough height. In landscape without enough height, the screen still gets narrower.

Not included: changes to the wheel, tones, pitch detection or the floating button itself.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `tuner/overlay`: the pitch pipe is a card in the corner that opens out of its button, closes with its title bar or a tap on the sheet, and no longer slides in from an edge or has a grab handle
- `tuner/panel-size`: the card has a fixed size, and what stays visible when it shrinks includes the title bar
- `tuner/microphone`: the mic button is in the title bar
- `tags/track-player`: the closed bar stays at the bottom, with the card above it in portrait
- `tags/sheet-music`: where the sheet gets extra scroll space for the card
- `player/playback`: the card covers part of the track list instead of shrinking it, except on short landscape screens

## Impact

- **Panel:** `PitchPipePanel` and `Tuner` for the card, title bar, mic button and animation; `PitchPipeButton` as the start of the animation.
- **Screens:** `TagPage`, `TagPlayer`, `ZoomableSheet`, `PlayerPage`, `PlaylistList`, `Layout` and `Toast` use the panel's published size, whose meaning changes.
- **Docs:** `CLAUDE.md` describes the panel and its variables.
- **Dependencies and stored data:** no changes.

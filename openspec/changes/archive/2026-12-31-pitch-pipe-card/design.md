# Design

## Context

See proposal.md for motivation. What shapes the approach today:

- `PitchPipePanel` picks its edge with the `portrait:` and `landscape:` variants, and publishes `--panel-bottom` or `--panel-right`. Only one is ever nonzero, so every screen can add both.
- A corner card takes up width and height at once, so that shortcut no longer works.
- `Tuner` owns the mic state and draws the mic button; the panel draws the handle around it.
- `PitchPipeButton` is not rendered while the panel is open, and is rendered again as soon as it starts to close.
- The `low:` and `tall:` variants split landscape at a height of 500px. The tag player floats in `tall:` and is attached in `low:`.
- The Player screen's header, controls and tab bar take about 420px of height, more with the speed or balance control open.

## Goals / Non-Goals

**Goals:**

- One position and one size rule, with the same markup in every orientation, so rotating never remounts the tuner
- An animation that starts and ends at the real button, wherever that is

**Non-Goals:**

- Sharing a component with the tag player. They look alike, but only the player has a closed bar, tabs and tracks
- Changing the wheel, its gestures or pitch detection

## Decisions

### Publish the card's size, and let each screen choose what to clear

While open, the panel publishes `--panel-width` and `--panel-height`: the space it takes from the right and from below, including the gap when it floats. They replace `--panel-right` and `--panel-bottom`. Each screen uses the one that matters to it:

| Where | Uses |
|---|---|
| Tags list | Height as extra scroll space, except in `low:` |
| Sheet music | Height below the sheet; in `low:`, width to its right instead |
| Closed player bar in landscape | Width, to end before the card |
| "Link copied" on tag pages | Height in portrait, width in landscape, where it goes above the closed bar |
| Player track list | Height as extra scroll space, when the card is above the controls. Capped so a track stays in view |
| Player screen | Width to narrow itself, when the card is beside it |

Keeping the old names with one of them zero would hide that both apply now.

In `low:` the card is almost as tall as the space below the header, so space below the sheet could not clear it. The Tags list has the same limit there and stays covered on the right, as it is today.

The sheet's space must stay in both the layout and `sheetZoom.ts`, which reads it from the computed padding, or ending a pinch makes the sheet jump back behind the card. In landscape the player bar and the card are side by side, so the space below is the larger of the two rather than their sum.

### Bottom position comes from CSS variables that already exist

The card's distance from the bottom is the safe area, plus the tab bar where there is one, plus:

- on tag pages in portrait, `--track-player-height`, so it sits on the closed bar
- on the Player screen, `--player-block-height`, when it goes above the controls

Its maximum height subtracts the header of the screen in the same way, and the wheel takes what is left, as today. `TagPlayer` drops its own offset for the panel.

### The Player screen puts the card above the controls only with enough height

The mockup used a 1024 by 768 tablet, where this works. In a landscape window 500 to 720px high, less than half of the wheel's size would be left above the controls. So a new `cramped:` variant covers landscape below 720px. Higher screens and portrait put the card above the controls, and `cramped:` screens keep today's behavior: the card starts at the tab bar and the screen gets narrower.

Covering the list keeps the page still, which the narrower screen doesn't, and avoids an empty strip above the card.

### The animation measures the button

When opening and again when starting to close, a layout effect reads the rectangles of the button and the card:

- **The button lies within the card**, give or take a few pixels: animate `clip-path` from the button's rounded rectangle to the whole card, while the contents fade in and the background changes from the button's tint to the card's.
- **It lies outside**, as on the Player screen with tracks: animate `scale` and `opacity`, with the `transform-origin` at the button's center.

The math is a small function without DOM access, so it can be tested. Fixed offsets in CSS would have to repeat the button's position on every screen, with and without a key, a message or an open player.

`clip-path` also clips the shadow, so the end state is a negative inset that leaves room for it. Animating width and height instead would lay out the wheel on every frame.

Both use the Web Animations API, because the start is only known once measured. Closing halfway through opening reverses the running animation. Reduced motion skips it. As today, sound and the mic stop at the start of closing, and the panel unmounts when the animation ends.

The button stays in the page, invisible, while the pitch pipe is open, so it can be measured. On `cramped:` screens the button is still moving when closing starts, so it is measured where that movement ends.

### Tuner draws the title bar

The mic button moves into the title bar, but its state, errors and audio handling belong to `Tuner`. So `Tuner` draws the title bar too and gets an `onClose`, and the panel keeps the position, size, focus and animation. Lifting the mic state into the panel would spread the audio lifecycle over two components.

The title is a button that fills the bar up to the mic button, at least 44px high. The arrow, text and spacing match the tag player's bar. It is named "Close pitch pipe", and gets the focus when the card opens, like the handle did.

In `low:` a title bar would take a sixth of the height and make the notes too small. The same two buttons are positioned in the card's top corners instead, which the round wheel leaves empty, and the title's text is hidden.

### Sheet taps go through the existing tap handler

`TagPage.handleSheetTap` already tells taps from scrolling and pinching, and closes an open tag player. An open pitch pipe gets the same treatment there: close it and hide the header. A general listener for presses outside the card would also react to the header, the player bar and other screens' controls.

If the header was already hidden when the pitch pipe was opened, the tap only closes the pitch pipe and hides the bar, and the next tap shows both.

## Risks / Trade-offs

- [The title bar is 16px taller than the handle was in portrait, and takes height in landscape for the first time] → The wheel shrinks where height is short: to about 134px on the Player screen at 320x568, and 86px there with the speed or balance control open. Check on a real phone for whether notes can still be hit
- [The card covers part of the track list] → Accepted by choice. Extra scroll space lets the last track clear it where there is room; on small phones the left part of each row stays visible and usable
- [Animating `clip-path` may stutter on old phones] → Try it on a real phone. The scale animation can take over everywhere without other changes
- [A tap meant to bring back the header also closes the pitch pipe] → Accepted by choice, and the same as for the tag player
- [A missed use of the old variables would silently fall back to 0] → Search for both names after the change

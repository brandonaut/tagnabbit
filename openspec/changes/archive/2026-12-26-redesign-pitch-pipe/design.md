# Design

## Context

See proposal.md for motivation. What shapes the approach today:

- `App` renders one `Tuner` while `tunerOpen` is true. Unmounting it stops tones and releases the microphone.
- `Tuner` places itself with `tunerPlacement.ts`, measuring the tab bar to stay clear of it.
- `StartingPitch` is a floating button on tag pages only, in the corner the new button needs.
- `ZoomableSheet` is the scroller on tag pages. `sheetZoom.ts` repeats its layout math to clamp the zoom, including the space below the sheet.
- `PlayerPage` is a fixed box between the top of the screen and the tab bar, in which only the track list scrolls.
- `InstallBanner` publishes its height as `--install-banner-space`, which `Layout` adds to its padding.

## Goals / Non-Goals

**Goals:**

- One panel and one floating button position rule for all screens
- Keep pitch detection, tones and wheel gestures untouched

**Non-Goals:**

- New note layouts, sizes or colors
- Marking the tag's key on the wheel
- Another route to the app menu from tag pages

## Decisions

### Orientation picks the edge, in CSS

The panel uses the `landscape:` variant that the tag header already uses: bottom edge by default, right edge in landscape.
The same element changes edge on rotation, so an open panel and its microphone survive it.
Choosing in JavaScript would need a resize listener and could remount the panel.
Computers are usually landscape, so they get the right edge.

### The panel's size is published as CSS variables

While open, the panel sets `--panel-bottom` or `--panel-right` on the root element to its size, and removes them on close, the way `InstallBanner` publishes its height.
Each screen decides what to do with them: the Player screen insets its box, and the Tags list and the sheet add scroll space.
Passing sizes through props would tie every screen to the panel's measurements.

### Player makes room by insetting its fixed box

`PlayerPage` adds `--panel-bottom` to its `bottom` and `--panel-right` to its `right`, with the same transition as the panel.
Its track list already takes all the flexible height, so only the list shrinks and the player block keeps its size.

### Extra scroll space for the sheet, in both the layout and the zoom math

The panel covers the sheet, so its end must be able to scroll clear: below the sheet in portrait, and to its right in landscape.
Without the horizontal space, the right side of the music would be unreachable in landscape at fit-to-width.
`SheetLayout` gains the space below and to the right, and `zoomView` uses them in its scroll limits. If only the CSS changed, ending a pinch would snap the sheet back behind the panel.
The horizontal space must sit inside the sticky header's containing block, or the header slides sideways when scrolled into it. Opening the panel does not resize or re-center the sheet.

### The header stays above the panel

In landscape a full-height panel would cover the favorite and dots buttons.
The panel's background runs the full height, but the header is stacked above it and the wheel is centered in the space below the header's height.
That space stays when the header hides, so the wheel doesn't move under a finger.
Starting the panel below the header would leave a gap when it hides.

### One floating button component

`StartingPitch` keeps its tone and press handling and becomes the left half of a pill. A shared component draws the open button and, given a key, the left half before it.
It is hidden while the panel is open. `App` renders it on Tags, `TagPage` renders it with the key and the header's state, and `PlayerPage` renders it only for an empty playlist.

Its distance from the bottom comes from CSS: the safe area on tag pages, plus the tab bar and any message on the other screens.
`PWABadge` publishes its message's height like the banner does, so the button clears either.

### Player has its own button

Floating above the player block put the button in the middle of the screen, unrelated to anything near it. Next to Speed, Balance and Mono it is one of the practice controls.
It is icon-only, because four labels don't fit on a phone. It stays in place while the panel is open, so it also closes it.

### Compact player through two height variants

`low:` (landscape, at most 500px high) turns the block into a grid: the name and waveform on the left, the transport controls and an open adjustment on the right, and the adjustment row below both.
`short:` (portrait, at most 620px high) only tightens the spacing.
Both are CSS variants on the same markup, so rotating never remounts the player or its audio.
The panel still needs the height that the header and block take, so they are published as `--player-header-height` and `--player-block-height`.
An error about added files counts as part of the header. In `low:` it covers the header instead, because there is no height for another row.

### The grab handle is a button

A tap, Enter or Space closes the panel, and dragging it toward the panel's edge moves the panel with the finger and closes it past a threshold.
Only the handle starts a swipe, because the wheel uses drags to glide between notes.
Opening moves focus to the handle, since the button that had it disappears; closing returns focus to that button.
Escape closes the panel only when no menu or dialog above it is open.

### Closing keeps the panel mounted until it has slid out

Audio and the microphone stop as soon as the user closes the panel, not when the animation ends.
A changed screen closes it at once, without an animation. Reduced motion removes the slide.

## Risks / Trade-offs

- [Short phones leave little room for the track list while the panel is open on Player, or when held sideways] → Accepted. The player block and header must stay fully visible, checked at 375x667 and 320x568; the wheel shrinks if they don't fit.
- [Landscape phones are short, and the header takes part of that] → The wheel shrinks to the height available. Checked at 667x320.
- [Taps on the wrong half of the pill] → Each half is at least 44 pixels wide with a visible divider.
- [The key isn't shown in the landscape header, the pill hides while the panel is open, and the wheel doesn't mark the key] → Accepted by choice. The key stays in Tag details.
- [No app menu on tag pages] → Accepted by choice. It could be added to the dots menu later.

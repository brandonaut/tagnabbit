# Design

## Context

- `PitchPipeButton` is the pill on all screens. `PlayerPage` already renders it, but only while the playlist is empty.
- The card (`PitchPipePanel`) sits above the player block, or beside the narrowed screen in landscape below 720px high (`cramped:`). `PlayerPage` publishes the block's height as `--player-block-height`.
- `useGrowFromButton` finds the button by `[data-opens-pitch-pipe]` and needs it to stay in the page while the card is open.
- The screen's column is at most 42rem wide, so wider screens have a free margin beside it.

Measured with 12 tracks:

| Screen | Track list height | Free margin at the right |
| --- | --- | --- |
| 390x844 | 428px, 374px with Speed open | none |
| 320x568 | 192px, 144px with Speed open | none |
| 844x390 | 78px | 86px |
| 667x320 and 568x320 | 8px | none |

The pill is 52px high. On the last two screens there is no room for it above the block: it would cover Edit and the add button.

## Goals / Non-Goals

**Goals:**
- One pill component, with the same look everywhere and a position that follows from where the card opens

**Non-Goals:**
- Moving the card, or changing the height at which the layout switches

## Decisions

### The pill follows the card's own rule
The pill sits above the block where the card does, and in the corner above the tab bar where the card does (`cramped:`). So it is always in the corner the card grows from, and the layouts switch together.

`PitchPipeButton` adds `--player-block-height` to its bottom offset when `aboveTabBar` is set, except when `cramped:`. The variable is unset on the Tags screen and with an empty playlist, so nothing changes there and no new prop is needed for the position. `PlayerPage` renders the pill always, and its own button, ref and focus effect go away.

*Alternative:* keep the row button on phones held sideways. Rejected, because the pill should look the same in both orientations.

### The block leaves space for the pill in low landscape
When `cramped:`, the pill needs 4.625rem at the right edge: its 0.875rem margin, 3.25rem width and a 0.5rem gap, plus the safe area. The block's right padding becomes `max(1rem, 4.625rem + safe area - margin)`, where the margin is `max(0px, (100vw - 42rem) / 2)`. The block's background still spans the full width, with the pill on top of it. At 844x390 the margin is enough and the block keeps its normal padding.

While the card is open the pill is hidden and the screen is already narrower, so the padding goes back to 1rem. Otherwise the block would be too tight: it is only 311px wide at 568x320.

This was mocked in the browser at 667x320 and 568x320 with Speed open. All controls fit, and none is covered.

*Alternative:* reserve space only in the adjustment row. Rejected, because the pill is higher than that row and would reach into the transport controls.

### The list ends with space for the pill
The list's bottom padding is at least 4.625rem, the pill's height plus the gaps around it. While the card is open the existing, larger padding applies. `cramped:` keeps no padding, because the pill isn't over the list there.

### Hidden while editing, in every orientation
The `isEditing` state moves from `PlaylistList` up to `PlayerPage`, which passes it to the pill as a new `hidden` prop. The pill stays in the page but invisible, as it does while the card is open, so the card can still close into its corner. The rule doesn't depend on orientation, though the pill covers no remove button in low landscape: one rule is easier to predict.

An invisible button can't take the focus. If the card is closed while editing, the focus goes to the Done button.

*Alternative:* fade the pill as on tag pages. Rejected, because a faded pill would still take taps meant for a remove button.

## Risks / Trade-offs

- [The pill covers the end of long track names] → The list scrolls clear of it, and names are already cut off at the edge
- [The pill takes up part of a short list, such as 144px at 320x568 with Speed open] → Tracks remain readable and tappable to its left
- [Closing the card takes a tap on its title bar, no longer on the button that opened it] → Same as on all other screens
- [In low landscape the block's padding changes at once while the screen's width animates] → The right padding animates along with it. Only the right one, because `publishHeight` would miss the end of an animated vertical padding

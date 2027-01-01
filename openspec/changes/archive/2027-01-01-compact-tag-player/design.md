# Design

## Context

See proposal.md for motivation. What shapes the approach today:

- `TagPlayer` is one fixed element that is both the closed bar and the open player. It owns the `TrackPlayback`, and always publishes its size as `--track-player-height` and `--track-player-width`.
- The pitch pipe already works the way the player should: a pill that stays in the page, invisible, while its card is open, and an animation that starts at the pill (`animateFromButton` in `PitchPipePanel`, with the math in `panelOrigin`).
- Both are in `TagPage`, which fades the pitch pipe pill and slides the bar away from the same `uiVisible` state.
- The pitch pipe card is about 257px wide on phones. The pill, two halves of 52px and the 14px margin, reaches 118px from the left. They fit side by side from about 383px.

## Goals / Non-Goals

**Goals:**

- Two pills that look and behave alike: same size, margin, color, fading and animation
- Track playback that doesn't depend on whether the card is open

**Non-Goals:**

- One component for both cards. Only their animation is shared
- Changing the layout or contents of the open player

## Decisions

### A pill and a card, with playback above both

`Player` keeps the `TrackPlayback`, the wake lock and the error handling, and renders a pill (`TagPlayerPill.tsx`) and the card. The pill stays in the page while the card is open, invisible and inert, so the animation can measure it. The card is in the page only while it is open or closing.

Morphing a single element, as now, would need the bar's row in both states, which the pill doesn't have.

The card's first row stays as it is, except that its title only closes the player. It gets the focus when the user opens the player.

### The open state gets a closing phase

`TagPage` holds the player's state as `"closed" | "open" | "closing"`, like `PanelState`, because the card has to stay in the page until its animation ends. Video playback stops when closing starts, as the sound would otherwise outlast the card. Focus returns to the pill unless another control, such as the pitch pipe, has taken it.

### Move the animation out of PitchPipePanel

`animateFromButton`, `settledRect` and the effect that plays, reverses and ends the animation move to a hook in `src/useGrowFromButton.ts`, which takes the card, a selector for its button and the callback for when it has closed. `panelOrigin` doesn't change: the pill lies within the card in both orientations, give or take a few pixels.

A plain slide would be less work, but the two pills would then behave differently side by side.

### Share the look of the pill

The container's classes (height, color, shadow, fading) move to a small `FloatingPill` component that `PitchPipeButton` and the new pill both use. Each keeps its own corner and contents. Fading stays pure CSS, with the same exceptions while pressed or focused.

A sounding starting pitch keeps its pill at full strength, but a playing track doesn't: a track lasts much longer than a held note, and the point is to see the sheet.

### Publish the open player's size, and the pill's height separately

| Variable | Set while | Used by |
|---|---|---|
| `--track-player-height`, `--track-player-width` | The card is open | Sheet music, messages, pitch pipe pill in portrait |
| `--player-pill-height` | The tag has a pill | Pitch pipe card on narrow portrait screens |

The pill needs little extra space elsewhere: the height at which messages appear already clears the pitch pipe pill, which is just as high. The 80px below the sheet do too, once the safe area is added, which used to be part of the bar's height. `sheetZoom.ts` needs no change, as it reads the space from the computed padding.

Publishing the pill's height under the old names would push the pitch pipe pill and messages up for no reason.

Both sizes are removed when closing starts, so the other controls move back while the card shrinks.

### The pitch pipe card moves up only where it has to

In portrait the card's `--below` becomes 0. Below a width of 384px it is `--player-pill-height`, which includes the pill's margin and falls back to 0 on tags without a pill. There the card gets a bottom border and a rounded lower left corner, as it no longer touches the bottom edge.

Keeping the card above the pill in all portrait screens would be one rule less, but leaves a gap below it on most phones. Shrinking the card would make its notes harder to hit.

### Errors open the card

An effect in `Player` opens the card when `state.error` is set while it is closed. Cancelling a download sets no error, so it opens nothing. A visually hidden element with `role="alert"` is always in the page and repeats the message, so that screen readers announce it even though the card has just appeared.

Opening this way moves the focus only if it was on the pill, which is about to disappear. It also closes the pitch pipe, like every other way of opening the player.

### Progress is a ring

A ring around the play icon, drawn as an SVG circle with a dash offset, appears once the track is ready. The bar's line doesn't fit a pill, and this keeps the pill's size constant.

## Risks / Trade-offs

- [The closed player no longer shows which track is selected] → The name is in the play button's accessible name and in the open player
- [A pill is less obvious than a bar labelled "Full mix"] → The play icon next to the headphones makes its purpose clear, and it starts with one tap
- [The faded pill can be hard to see over dense music] → Same strength as the pitch pipe pill, which has the same limits. Check both over dark passages
- [Two pills cover both bottom corners of the sheet] → They cover far less than the bar, fade with one tap, and the sheet scrolls clear of them
- [Moving the pitch pipe's animation into a hook could break it] → Move it first, without other changes, and repeat its checks before the player uses it
- [A failed download closes an open pitch pipe] → Rare, and the message would otherwise go unseen

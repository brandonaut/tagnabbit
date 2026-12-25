# Design

## Context

See proposal.md for motivation. What shapes the approach:

- Pinch zoom is the browser scaling the whole visual viewport. CSS can disable it, but can't exempt individual elements.
- The document itself scrolls on the tag page. `TagHeader` is `absolute` when it overlays a sheet, so it scrolls away; the tab bar and starting pitch button are `fixed`.
- `PdfViewer` draws each page once at container width times device pixel ratio, into a `width: 100%` canvas.
- A click on the sheet toggles the header and tab bar.
- `TagPage` is keyed by tag id, so component state resets for each tag.

## Goals / Non-Goals

**Goals:**
- Keep native scrolling and momentum.
- Keep zoom math pure and unit tested, separate from event handling.

**Non-Goals:**
- A general pan/zoom component for other screens.
- Rebuilding PDF rendering (text layer, virtualized pages).

## Decisions

### Block page zoom in three layers
1. `touch-action: pan-x pan-y` on `html`, which blocks pinch and double-tap zoom. Existing `touch-action: none` elements are unaffected.
2. `maximum-scale=1, user-scalable=no` in the viewport tag. iOS Safari ignores this for pinching but uses it to skip zooming on field focus.
3. `src/blockPageZoom.ts`, which cancels `gesturestart` for WebKit, and trackpad pinches elsewhere. Those arrive as wheel events with `ctrlKey` set although no Ctrl key is down, so tracking the key tells them from Ctrl+wheel.

*Alternative:* block it only on the tag page. Rejected: a page zoomed elsewhere would stay zoomed there with no way to pinch back out.

### Give the sheet its own scroll area
When a sheet is shown, a `100dvh` element with `overflow: auto` holds the sheet. Letting a wide sheet overflow the document instead could make mobile browsers widen the layout viewport and shift fixed elements.

The header goes inside the scroll area, in a zero-height wrapper with `position: sticky; top: 0; left: 0` and the scroll area's width, so it stays at the top like the tab bar stays at the bottom. It used to scroll away, but with a zoomed sheet that felt like losing the controls. Tapping the sheet still hides both. Fixed elements stay outside.

The scroll area takes focus without scrolling once the sheet is ready, unless something else has focus, so keyboard scrolling keeps working. The loading, message and not-found states keep their current layout.

### Transform during the gesture, real size after it
During a pinch, the sheet gets a CSS transform, which avoids layout work on every frame. On release, the transform is replaced in one frame by `width: zoom * 100%` plus a matching scroll position. Zoom is relative to fit-to-width, so rotation needs no special handling.

The anchor is stored as a fraction of the sheet's width and height, and the scroll position is computed from it. Vertical centering has to be included, because a short sheet's offset changes as it grows.

*Alternatives:* changing width on every move is simpler but causes layout work each frame on multi-page PDFs. A pan/zoom library replaces native scrolling. Counter-scaling the interface with `visualViewport` lags behind the pinch.

### Touch events, not pointer events
A non-passive touch listener can cancel the browser's two-finger scroll. Pointer events would be cancelled once the browser starts panning. React registers touch listeners as passive, so these are added directly, as `Tuner` and `StartingPitch` already do.

Only touches that began on the sheet count, so a finger on the starting pitch button never forms a pinch. After a pinch, clicks on the sheet are ignored until all sheet touches end and any resulting click has passed.

Desktop uses a non-passive `wheel` listener that acts only when `ctrlKey` is set, which is also how browsers report trackpad pinches. Safari on macOS reports `gesture*` events instead, so those drive the same zoom function.

### Redraw visible PDF pages after zooming
`PdfViewer` watches its own size and scrolling, so it needs no zoom value and also sharpens after a rotation. After a short delay, pages in or near view are drawn to a new canvas laid over their fit-to-width drawing, which always stays underneath. Older renders are cancelled. Sharp canvases of pages that leave the area are removed to free memory.

Resolution is capped at about 16 million pixels per canvas, the iOS Safari limit, with a lower total budget across sharpened pages. Beyond the cap, the page is drawn at the cap and scaled.

*Alternative:* draw everything at 4x up front. Rejected: slower loading, and too much memory for multi-page files.

### Module layout
- `src/sheetZoom.ts`: pure math for clamping, anchoring and render scale, with `src/sheetZoom.test.ts`.
- `src/ZoomableSheet.tsx`: the scroll area, gesture listeners and click suppression.

## Risks / Trade-offs

- [Pinch to enlarge text is lost outside the sheet] → Accepted in the proposal; browser and system text sizing still work.
- [iOS behaves differently in Safari and as an installed app] → Test both on a real iPhone. Desktop emulation doesn't cover this.
- [A second finger that lands mid-scroll may not be cancellable] → Pinch anyway, positioning the sheet against the live scroll position so that a scroll that is still running cancels out.
- [Swapping the transform for real size may flicker] → Change width and scroll position in the same frame, before paint.
- [The address bar may stop collapsing in a browser tab] → Accepted. `100dvh` keeps the layout correct, and the installed app has no address bar.
- [Large canvases may exhaust phone memory] → Caps, visible pages only, and releasing old canvases.
- [Ctrl pressed before the window had focus isn't noticed] → Accepted: Ctrl+wheel does nothing until the key is pressed again.

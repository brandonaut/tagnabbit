# Tasks

## 1. Block page zoom

- [x] 1.1 Add `touch-action: pan-x pan-y` on `html`, the viewport tag limits and the cancelled `gesturestart` listener; verify with emulated touch in Chromium that pinching Tags, Player, the menu and the tuner leaves `visualViewport.scale` at 1, and that lists still scroll
- [x] 1.2 Verify that playlist swipe and reorder, waveform scrubbing, tuner dragging and glide play still work with touch, and that Ctrl +/- still zooms on desktop

## 2. Scroll area

- [x] 2.1 Create `src/ZoomableSheet.tsx` as a `100dvh` scroll area and move the sheet into it from `TagPage`; verify that short sheets are centered, tall ones start at the top, and the spinner, error, no-sheet and not-found states look unchanged on phone and desktop viewports
- [x] 2.2 Put the header in the sticky wrapper inside the scroll area; verify that it stays at the top while scrolling, hides on tap, and its menu and details dialog still open above everything
- [x] 2.3 Focus the scroll area when the sheet is ready; verify that Page Down scrolls without a click first and that no focus outline shows around the sheet

## 3. Zoom

- [x] 3.1 Write `src/sheetZoom.ts` with clamping and anchored scroll math, including the centering offset; verify with unit tests for the 1x and 4x limits, an anchor in the middle, anchors at the edges and a short centered sheet
- [x] 3.2 Add touch pinch to `ZoomableSheet` with a transform during the gesture and real size on release; verify on an image and a multi-page PDF that the anchor holds, nothing jumps on release, and the interface keeps its size
- [x] 3.3 Count only touches that began on the sheet, and ignore clicks caused by a pinch; verify that holding the starting pitch while touching the sheet doesn't zoom, lifting fingers one at a time doesn't toggle the controls, and a tap while zoomed does
- [x] 3.4 Add Ctrl+wheel and Safari trackpad pinch; verify that the sheet zooms around the pointer, a plain wheel scrolls, and `window.devicePixelRatio` doesn't change
- [x] 3.5 Verify that zoom resets on another tag, and that rotating at 2x keeps the sheet at twice the new width

## 4. Sharp PDFs

- [x] 4.1 Add the capped render scale to `src/sheetZoom.ts`; verify with unit tests that the per-canvas and total limits are never exceeded
- [x] 4.2 Redraw pages in or near view after zoom settles, cancel older renders, and release pages that leave the area; verify at 2x and 4x that visible pages have a higher canvas resolution, there is no blank flash, and scrolling sharpens the next page
- [x] 4.3 Verify that zooming repeatedly during a redraw, and leaving the page during one, logs no console errors and ends at the right resolution

## 5. Documentation

- [x] 5.1 Add the new files to the key files table in `CLAUDE.md` and note there that page zoom is off app-wide; verify the descriptions match the code

## 6. Integration checks

- [x] 6.1 Run `bun run lint`, `bun run test` and `bun run build`; verify all pass
- [ ] 6.2 On a real iPhone, in Safari and as the installed app, check pinch, pan, tap, search field focus and a large PDF at 4x; verify against both specs (not done: tested on Android only, archived without this check)
- [x] 6.3 On a real Android phone, check the same list, including adding a second finger mid-scroll; verify against both specs

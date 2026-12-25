# Proposal

## Why

Pinching to read small notes magnifies the whole page, so the header, tab bar and floating buttons grow, cover the music and move off screen. Only the sheet music should zoom.

## What Changes

- Pinching no longer zooms the page on any screen, by touch or trackpad.
- Pinching the sheet music zooms the sheet alone, from fit-to-width up to 4x. The header, tab bar, starting pitch button and tuner keep their size.
- The tag header stays fixed at the top while the sheet scrolls, instead of scrolling away.
- A zoomed sheet can be panned in both directions. Zoom resets for each tag.
- PDFs are redrawn after zooming so they stay sharp.
- On desktop, trackpad pinch and Ctrl+wheel over the sheet zoom the sheet. Browser zoom with Ctrl +/- still works.

Not included: double-tap zoom, on-screen zoom buttons, remembering zoom per tag, and zooming files shown in the generic fallback viewer.

## Capabilities

### New Capabilities

- `app/page-zoom`: which zoom gestures the app blocks at page level, and which browser zoom controls stay available.

### Modified Capabilities

- `tags/sheet-music`: adds zooming and panning the sheet independently of the rest of the page.

## Impact

- `index.html` and `src/index.css`: page zoom restrictions.
- `src/TagPage.tsx`: the sheet moves into its own scroll area.
- `src/PdfViewer.tsx`: redraws pages at the zoomed resolution.
- New zoom module and tests under `src/`.
- No new dependencies, and no API or stored data changes.
- Accessibility cost: people who pinch to enlarge text in lists, menus or tag details must use browser or system text size settings instead. This was accepted so that a page zoomed on one screen can't stay stuck on the tag page.

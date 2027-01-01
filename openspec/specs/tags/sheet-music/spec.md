# tags/sheet-music Specification

## Purpose
Defines how sheet music content (image, PDF, or generic file fallback) is displayed on the tag detail page, including layout, loading behavior, and the loading indicator.

## Requirements

### Requirement: Vertical centering of sheet music content
Sheet music content (image, PDF, or generic file fallback) on the tag detail page SHALL be vertically centered within the full viewport height when that leaves its top clear of the header.
Otherwise the content SHALL start directly below the header (no cropping, no forced shrinking). That space SHALL remain while the header is hidden, so toggling the header does not move the sheet.

#### Scenario: Short PDF is centered
- **WHEN** a tag's sheet music is a single-page PDF that fits between the header and an equal space at the bottom of the viewport
- **THEN** the rendered page is vertically centered in the viewport, with roughly equal empty space above and below it

#### Scenario: Tall PDF remains top-aligned
- **WHEN** a tag's sheet music is a multi-page PDF whose combined rendered height exceeds the viewport height
- **THEN** the content starts directly below the header and scrolls normally

#### Scenario: Sheet slightly shorter than the viewport
- **WHEN** centering the sheet music would put its top behind the header
- **THEN** the content starts directly below the header instead

#### Scenario: Short image is centered
- **WHEN** a tag's sheet music is an image that fits between the header and an equal space at the bottom of the viewport
- **THEN** the image is vertically centered in the viewport

#### Scenario: Centering applies consistently across content types
- **WHEN** sheet music renders as an image, a PDF, or the generic iframe fallback
- **THEN** all three use the same centering behavior, rather than each implementing its own layout

### Requirement: Content reveals only when fully ready
Sheet music content SHALL remain hidden behind a loading indicator until it is fully ready to display at its final size, so that no layout shift or re-centering jump occurs after the content becomes visible.

#### Scenario: PDF reveals after all pages render
- **WHEN** a PDF sheet music file is loading
- **THEN** the loading indicator remains visible until every page has finished rendering, after which the fully-rendered, centered content appears all at once

#### Scenario: Image reveals after load completes
- **WHEN** an image sheet music file is loading
- **THEN** the loading indicator remains visible until the image has finished loading (its `load` event has fired), after which the centered image appears

#### Scenario: Generic fallback has no readiness gate
- **WHEN** sheet music is a file type other than image or PDF (rendered via the generic fallback viewer)
- **THEN** the fallback renders at its fixed height as soon as the file is fetched, since its dimensions are already fixed and it carries no risk of a layout jump

### Requirement: Loading indicator
While sheet music is being fetched and prepared for display, the tag detail page SHALL show a centered, indeterminate spinning loading indicator in place of the previous static loading text.
No numeric or percentage progress SHALL be shown.

#### Scenario: Spinner shown during fetch and render
- **WHEN** sheet music is being fetched or rendered and is not yet ready to display
- **THEN** a centered spinning indicator is shown instead of sheet music content or static loading text

#### Scenario: No progress percentage
- **WHEN** sheet music is loading
- **THEN** the loading indicator does not display a numeric percentage or progress bar

### Requirement: Screen wake lock while sheet music is displayed
While sheet music content is fully rendered and visible on the tag detail page, the system SHALL request a screen wake lock to prevent the device display from dimming or locking.
The wake lock SHALL be released as soon as sheet music content is no longer displayed, including when the tag detail page is closed, when the displayed sheet music changes, or when it is still loading (not yet fully rendered).
If the wake lock is released by the platform because the page is backgrounded, the system SHALL re-request it once the page becomes visible again, provided sheet music is still displayed.
Failure to acquire or maintain the wake lock (including lack of platform support) SHALL be handled silently, with no error message or indicator shown to the user and no other functionality affected.
There SHALL be no user-facing setting to disable this behavior.

#### Scenario: Wake lock acquired once sheet music is visible
- **WHEN** sheet music content finishes loading and becomes visible on the tag detail page
- **THEN** the system requests a screen wake lock

#### Scenario: Wake lock not held while sheet music is still loading
- **WHEN** sheet music content is being fetched or rendered and is not yet visible (the loading indicator is shown)
- **THEN** no wake lock is held

#### Scenario: Wake lock released when leaving the tag detail page
- **WHEN** the user navigates back from the tag detail page while sheet music was displayed
- **THEN** the held wake lock is released

#### Scenario: Wake lock released when sheet music is no longer available
- **WHEN** the displayed sheet music is cleared or replaced (e.g. the underlying tag changes)
- **THEN** any held wake lock is released

#### Scenario: Wake lock re-acquired after returning to the page
- **WHEN** the browser tab is backgrounded (releasing the wake lock automatically) and then returns to the foreground while sheet music is still displayed
- **THEN** the system re-requests the screen wake lock

#### Scenario: Unsupported browser is unaffected
- **WHEN** the Screen Wake Lock API is not available in the current browser
- **THEN** sheet music displays normally with no error, indicator, or change in behavior other than the screen following its normal timeout

#### Scenario: Denied wake lock request is unaffected
- **WHEN** a wake lock request is rejected by the platform (e.g. low battery mode)
- **THEN** sheet music displays normally with no error or indicator shown

#### Scenario: Wake lock unaffected by the tag info popup
- **WHEN** the user opens the tag info popup (title, arranger, key, etc.) while sheet music is displayed
- **THEN** the wake lock remains held, since the sheet music remains rendered underneath the popup rather than being hidden or unmounted

### Requirement: Pinch zooms only the sheet music
Pinching on image or PDF sheet music SHALL zoom the sheet, following the fingers during the gesture. The header, floating button and tuner SHALL NOT change size or move sideways because of the zoom or of panning a zoomed sheet.

#### Scenario: Zooming in
- **WHEN** the user pinches outward on the sheet music
- **THEN** the sheet grows and the rest of the interface keeps its size and horizontal position

#### Scenario: Multi-page PDF
- **WHEN** the user zooms a PDF with several pages
- **THEN** all pages zoom together as one sheet

#### Scenario: Holding the starting pitch
- **WHEN** one finger holds the starting pitch button and another touches the sheet
- **THEN** the note keeps sounding and the sheet does not zoom

#### Scenario: Generic fallback viewer
- **WHEN** the file is shown in the generic fallback viewer
- **THEN** pinching zooms neither the file nor the page

### Requirement: Zoom stays anchored to the gesture
The point of the sheet between the fingers SHALL stay between them while zooming, except where the sheet's edges prevent it. The sheet SHALL NOT visibly jump when the gesture ends.

#### Scenario: Zooming into a measure
- **WHEN** the user pinches outward around a measure in the middle of the sheet
- **THEN** that measure stays under the fingers during the pinch and stays in place on release

### Requirement: Zoom limits and reset
Zoom SHALL range from fit-to-width (1x) to 4x. Each tag SHALL open at 1x. Rotating or resizing the screen SHALL keep the zoom level relative to the new fit-to-width size.

#### Scenario: Zooming out fully
- **WHEN** the user pinches inward past fit-to-width
- **THEN** the sheet rests at fit-to-width with its normal centering

#### Scenario: Zooming in fully
- **WHEN** the user pinches outward past 4x
- **THEN** the sheet rests at 4x

#### Scenario: Opening another tag
- **WHEN** the user zooms a sheet and then opens another tag
- **THEN** the other tag's sheet is shown at fit-to-width

#### Scenario: Rotating the device
- **WHEN** the user rotates the device with the sheet at 2x
- **THEN** the sheet is twice the new screen width

### Requirement: Panning the sheet
A zoomed sheet SHALL be scrollable in both directions to every edge, with the platform's usual momentum. At 1x the sheet SHALL scroll only vertically, except to clear an open pitch pipe panel at its right. While shown, the header SHALL stay fixed at the top of the screen as the sheet scrolls.

#### Scenario: Reaching the edges
- **WHEN** the sheet is zoomed in and the user pans to any of its edges
- **THEN** that edge can be brought fully into view without hiding the header

#### Scenario: Header while panning
- **WHEN** the user scrolls a sheet in any direction, at any zoom level
- **THEN** the header stays at the top of the screen at full width until the user taps the sheet to hide it

#### Scenario: Keyboard scrolling
- **WHEN** a tall sheet has opened and the user presses Page Down without focusing anything first
- **THEN** the sheet scrolls down

### Requirement: Zoom gestures do not toggle the controls
Pinching or panning the sheet SHALL NOT show or hide the header. A single tap on the sheet SHALL still toggle it at any zoom level.

#### Scenario: After a pinch
- **WHEN** the user pinches the sheet and lifts both fingers, at the same time or one after the other
- **THEN** the header stays as it was

#### Scenario: Tapping while zoomed
- **WHEN** the user taps a zoomed sheet
- **THEN** the header toggles and the zoom and scroll position do not change

### Requirement: Zoomed PDFs are sharp
After a zoom gesture ends, the PDF pages in view SHALL be redrawn for the new size, up to a resolution limit that keeps memory use safe on phones. The existing drawing SHALL stay visible until its replacement is ready.

#### Scenario: Sharpening after zoom
- **WHEN** the user zooms a PDF to 2x and lifts their fingers
- **THEN** the visible pages become sharp without a blank flash or a layout shift

#### Scenario: Scrolling to another page while zoomed
- **WHEN** the user scrolls a zoomed PDF to a page that was out of view
- **THEN** that page is redrawn sharply too

#### Scenario: Zooming again before redrawing finishes
- **WHEN** the user starts another zoom while pages are being redrawn
- **THEN** the gesture stays responsive and the pages end up drawn for the final size

### Requirement: Desktop zoom gestures over the sheet
On desktop, a trackpad pinch or Ctrl+wheel with the pointer over image or PDF sheet music SHALL zoom the sheet around the pointer, within the same limits, instead of the page. A plain wheel SHALL still scroll.

#### Scenario: Ctrl and wheel
- **WHEN** the user holds Ctrl and turns the wheel over the sheet
- **THEN** the sheet zooms around the pointer and the page zoom does not change

### Requirement: Sheet can be scrolled clear of the pitch pipe
While the pitch pipe is open, the sheet SHALL be scrollable far enough to bring its bottom edge clear of it, at any zoom level. On phones held sideways, where the pitch pipe takes up most of the height, the sheet SHALL instead be scrollable far enough to bring its right edge clear of it. Opening or closing the pitch pipe SHALL NOT resize the sheet or change its zoom.

#### Scenario: End of a long sheet
- **WHEN** the pitch pipe is open in portrait, or on a tablet or computer in landscape, and the user scrolls to the end of a tall sheet
- **THEN** the last line of music is fully visible above the panel

#### Scenario: Right side in landscape
- **WHEN** the pitch pipe is open on a phone held sideways with the sheet at 1x and the user scrolls it sideways
- **THEN** the right end of each line can be brought clear of the panel, and the header does not move

#### Scenario: No sideways scrolling on large screens
- **WHEN** the pitch pipe is open on a 1280 by 800 pixel screen with the sheet at 1x
- **THEN** the sheet scrolls only vertically

#### Scenario: Pinching with the panel open
- **WHEN** the user has scrolled the sheet clear of the panel, pinches it and lets go
- **THEN** the sheet does not jump back behind the panel

#### Scenario: Closing the panel
- **WHEN** the user closes the pitch pipe after scrolling into the extra space
- **THEN** the sheet returns to its normal scroll range at the same zoom

### Requirement: Sheet can be scrolled clear of the player
The sheet SHALL be scrollable far enough to bring its bottom edge clear of the player, open or closed, and of a pitch pipe open above it, at any zoom level. Opening, closing or fading the player SHALL NOT resize or move the sheet, or change its zoom, except to return it to its normal scroll range.

#### Scenario: End of a long sheet
- **WHEN** the player is open and the user scrolls to the end of a tall sheet
- **THEN** the last line of music is fully visible above the player

#### Scenario: End of a long sheet with the player closed
- **WHEN** the player is closed and the user scrolls to the end of a tall sheet
- **THEN** the last line of music is fully visible above the player's pill

#### Scenario: Opening the player
- **WHEN** the user opens the player partway through a sheet
- **THEN** the sheet stays where it was

#### Scenario: Pinching with the player open
- **WHEN** the user has scrolled the sheet clear of the player, pinches it and lets go
- **THEN** the sheet does not jump back behind the player

# Spec Delta

## ADDED Requirements

### Requirement: Pinch zooms only the sheet music
Pinching on image or PDF sheet music SHALL zoom the sheet, following the fingers during the gesture. The header, tab bar, starting pitch button and tuner SHALL NOT change size or move sideways because of the zoom or of panning a zoomed sheet.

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
A zoomed sheet SHALL be scrollable in both directions to every edge, with the platform's usual momentum. At 1x the sheet SHALL scroll only vertically. While shown, the header SHALL stay fixed at the top of the screen as the sheet scrolls.

#### Scenario: Reaching the edges
- **WHEN** the sheet is zoomed in and the user pans to any of its edges
- **THEN** that edge can be brought fully into view

#### Scenario: Header while panning
- **WHEN** the user scrolls a sheet in any direction, at any zoom level
- **THEN** the header stays at the top of the screen at full width until the user taps the sheet to hide it

#### Scenario: Keyboard scrolling
- **WHEN** a tall sheet has opened and the user presses Page Down without focusing anything first
- **THEN** the sheet scrolls down

### Requirement: Zoom gestures do not toggle the controls
Pinching or panning the sheet SHALL NOT show or hide the header and tab bar. A single tap on the sheet SHALL still toggle them at any zoom level.

#### Scenario: After a pinch
- **WHEN** the user pinches the sheet and lifts both fingers, at the same time or one after the other
- **THEN** the header and tab bar stay as they were

#### Scenario: Tapping while zoomed
- **WHEN** the user taps a zoomed sheet
- **THEN** the header and tab bar toggle and the zoom and scroll position do not change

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

# Spec Delta

## ADDED Requirements

### Requirement: Sheet can be scrolled clear of the pitch pipe
While the pitch pipe is open, the sheet SHALL be scrollable far enough to bring its bottom edge clear of a panel at the bottom, or its right edge clear of a panel at the right, at any zoom level. Opening or closing the pitch pipe SHALL NOT resize the sheet or change its zoom.

#### Scenario: End of a long sheet
- **WHEN** the pitch pipe is open in portrait and the user scrolls to the end of a tall sheet
- **THEN** the last line of music is fully visible above the panel

#### Scenario: Right side in landscape
- **WHEN** the pitch pipe is open in landscape with the sheet at 1x and the user scrolls it sideways
- **THEN** the right end of each line can be brought clear of the panel, and the header does not move

#### Scenario: Pinching with the panel open
- **WHEN** the user has scrolled the sheet clear of the panel, pinches it and lets go
- **THEN** the sheet does not jump back behind the panel

#### Scenario: Closing the panel
- **WHEN** the user closes the pitch pipe after scrolling into the extra space
- **THEN** the sheet returns to its normal scroll range at the same zoom

## MODIFIED Requirements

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

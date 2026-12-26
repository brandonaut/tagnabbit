# app/page-zoom Specification

## Purpose

Defines how page-level zoom behaves across the app, so that touch gestures never magnify the interface while the browser's own zoom controls stay available.

## Requirements

### Requirement: Touch gestures do not zoom the page
Pinching or double-tapping on a touch screen SHALL NOT magnify the page on any screen, including while a menu, dialog or the tuner is open. Scrolling and the app's other touch gestures SHALL keep working.

#### Scenario: Pinch on the Tags list
- **WHEN** the user pinches outward on the Tags list
- **THEN** the page stays at its normal size and the list can still be scrolled

#### Scenario: Pinch on the interface of a tag page
- **WHEN** the user pinches on the header or the pitch pipe of a tag page
- **THEN** neither the page nor the sheet music changes size

#### Scenario: Double tap
- **WHEN** the user double-taps anywhere in the app
- **THEN** the page is not magnified

### Requirement: Focusing a field does not zoom the page
Focusing a text field on a touch device SHALL NOT leave the page magnified.

#### Scenario: Searching on an iPhone
- **WHEN** the user focuses the search field on an iPhone and then opens a tag
- **THEN** both screens are shown at their normal size

### Requirement: Trackpad pinches do not zoom the page
Pinching on a trackpad SHALL NOT magnify the page, wherever the pointer is.

#### Scenario: Trackpad pinch on the bars of a tag page
- **WHEN** the user pinches on a trackpad with the pointer over the header or the pitch pipe
- **THEN** the page is not magnified and neither can be scrolled out of view sideways

### Requirement: Browser zoom controls stay available
The app SHALL NOT block the browser's zoom menu, its keyboard zoom shortcuts, or Ctrl+wheel with the pointer away from the sheet music.

#### Scenario: Keyboard zoom on desktop
- **WHEN** the user presses Ctrl and + in a desktop browser
- **THEN** the browser enlarges the interface as usual, while sheet music at 1x stays as wide as the window

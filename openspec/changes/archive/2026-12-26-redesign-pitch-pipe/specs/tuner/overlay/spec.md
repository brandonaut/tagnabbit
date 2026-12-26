# Spec Delta

## ADDED Requirements

### Requirement: Floating pitch pipe button
The tags and tag detail screens, and the player screen while its playlist is empty, SHALL show a floating button with a pitch pipe icon in the bottom right corner that opens the pitch pipe without leaving the screen. It SHALL have an accessible name and a touch target of at least 44 by 44 pixels, and SHALL be hidden while the pitch pipe is open. On tag pages it is part of a split pill (see `tags/starting-pitch`). With tracks, the player has its own button (see `player/playback`).

#### Scenario: Opening from each screen
- **WHEN** a user activates the button on the tags or tag detail screen, or on the player screen with an empty playlist
- **THEN** the pitch pipe opens, the button disappears, and the screen and URL stay as they were

#### Scenario: Closing brings the button back
- **WHEN** the user closes the pitch pipe
- **THEN** the button is shown again in the same place

### Requirement: Floating button stays clear of other controls
The floating button SHALL sit above the tab bar and above any message or banner shown there. The list on the Tags screen SHALL have enough space at the end for its last item to scroll clear of the button.

#### Scenario: Empty playlist
- **WHEN** the playlist is empty
- **THEN** the button sits just above the tab bar, or above the message or banner shown there

#### Scenario: Install banner
- **WHEN** the install banner is showing on the Tags screen
- **THEN** the button is fully visible above the banner

#### Scenario: Update message on a tag page
- **WHEN** "Update available" is showing on a tag page
- **THEN** neither the message nor the button covers the other

#### Scenario: End of a list
- **WHEN** a user scrolls to the end of the search results
- **THEN** the last item and its controls can be used without touching the button

### Requirement: Button fades with the tag page's header
While the header of a tag page is hidden, the floating button SHALL be faded so the sheet music shows through it, and SHALL keep working. It SHALL return to full strength while pressed or focused with the keyboard, and when the header is shown again.

#### Scenario: Header is hidden
- **WHEN** the user taps the sheet music to hide the header
- **THEN** the button stays in place and fades

#### Scenario: Using the faded button
- **WHEN** the user presses either half of the faded button
- **THEN** it is shown at full strength while pressed and does what it normally does

### Requirement: Panel slides in from an edge
The pitch pipe SHALL open as a solid panel attached to the bottom edge of the screen in portrait and to the right edge in landscape, above the tab bar where there is one. It SHALL slide in and out, and SHALL appear and disappear without motion when the system asks for reduced motion.

#### Scenario: Portrait
- **WHEN** a user opens the pitch pipe in portrait
- **THEN** a panel as wide as the screen slides up from the bottom, with the wheel centered in it

#### Scenario: Landscape
- **WHEN** a user opens the pitch pipe in landscape
- **THEN** the panel slides in from the right, and the tab bar, if there is one, stays usable

#### Scenario: Header of a tag page in landscape
- **WHEN** the pitch pipe is open on a tag page in landscape
- **THEN** the header and all of its buttons stay visible and usable, and hiding the header does not move the wheel

#### Scenario: Rotating while open
- **WHEN** the user rotates the device with the pitch pipe open
- **THEN** it stays open on the other edge, and keeps listening if the mic is on

#### Scenario: Reduced motion
- **WHEN** the system's reduced-motion setting is on and the user opens or closes the pitch pipe
- **THEN** the panel appears or disappears without sliding

### Requirement: Panel closes with a grab handle
The panel SHALL have a grab handle on its inner edge that closes it when tapped, activated with the keyboard, or swiped toward the edge the panel is attached to. Escape SHALL also close the panel, unless a menu or dialog is open above it. Tapping outside the panel SHALL NOT close it.

#### Scenario: Swiping the handle
- **WHEN** the user drags the handle down in portrait, or right in landscape, and lets go
- **THEN** the panel follows the finger and closes

#### Scenario: Short drag
- **WHEN** the user drags the handle only slightly and lets go
- **THEN** the panel returns to its place and stays open

#### Scenario: Tapping the handle
- **WHEN** the user taps the handle
- **THEN** the panel closes

#### Scenario: Gliding on the wheel
- **WHEN** a user presses a wedge and drags in any direction, including off the wheel
- **THEN** notes sound as the pointer crosses wedges, and the panel neither moves nor closes

#### Scenario: Escape with a menu open
- **WHEN** a menu is open above the pitch pipe and the user presses Escape
- **THEN** only the menu closes

### Requirement: Panel is usable with a keyboard and screen reader
The panel SHALL be exposed as a region named "Pitch pipe" that does not block the rest of the screen, and its handle SHALL have an accessible name saying that it closes the pitch pipe. Focus SHALL move into the panel when it opens and return to the button that opened it when the user closes it.

#### Scenario: Keyboard focus
- **WHEN** a keyboard user opens the pitch pipe and then presses Escape
- **THEN** focus moves into the panel, and then back to the button that opened it

### Requirement: Covered content can be scrolled clear of the panel
On the tags and tag detail screens the panel SHALL cover the content without resizing it. While it is open, the bottom of that content SHALL be scrollable clear of a panel at the bottom edge. How the sheet music and the Player screen respond is defined in `tags/sheet-music` and `player/playback`.

#### Scenario: End of the search results
- **WHEN** the pitch pipe is open in portrait and the user scrolls to the end of the search results
- **THEN** the last result is fully visible above the panel

#### Scenario: Opening does not move the content
- **WHEN** the user opens the pitch pipe on the tags or tag detail screen
- **THEN** the content stays where it was

## MODIFIED Requirements

### Requirement: One tuner overlay, available on every screen

The app SHALL render exactly one tuner instance, as a panel at the edge of the current screen.
The overlay SHALL be openable from the tags, player, and tag detail screens.
There SHALL NOT be more than one tuner mounted at a time, and the tuner SHALL NOT occupy a screen or route of its own.

#### Scenario: Opening the overlay from any screen

- **WHEN** a user opens the tuner while on the tags, player, or tag detail screen
- **THEN** the tuner overlay slides in at the edge of that screen, and the app does not navigate

#### Scenario: Only one tuner exists

- **WHEN** the tuner overlay is open
- **THEN** exactly one tuner is present anywhere in the app

### Requirement: Microphone runs only while the overlay is open

The tuner SHALL capture from the microphone only while the overlay is open and the mic is turned on (see `tuner/microphone`).
It SHALL stop capture, releasing the microphone, when the mic is turned off or the overlay closes — whether it is closed by the user or by a navigation. This SHALL happen as soon as it starts to close.

#### Scenario: Opening with the mic off

- **WHEN** a user opens the overlay while the mic is turned off
- **THEN** the microphone is neither requested nor used

#### Scenario: Closing the overlay releases the microphone

- **WHEN** a user closes the tuner overlay while it is actively detecting pitch
- **THEN** microphone capture stops and the microphone is released

#### Scenario: Navigating away releases the microphone

- **WHEN** the overlay is open and detecting, and the user navigates to another screen
- **THEN** the overlay closes and microphone capture stops

### Requirement: Overlay is independent of the tag detail immersive chrome

On the tag detail screen, hiding the immersive chrome (the header) SHALL NOT hide or close the tuner overlay.
An open overlay SHALL remain visible and interactive while the chrome is hidden, and can be closed with its handle.

#### Scenario: Overlay stays put when the chrome is hidden

- **WHEN** the tuner overlay is open on the tag detail screen and the user taps the sheet music to hide the chrome
- **THEN** the header slides away but the tuner overlay stays visible and usable

## REMOVED Requirements

### Requirement: Overlay is opened and closed only from the tab bar
**Reason**: The pitch pipe has no tab bar slot any more.
**Migration**: See "Floating pitch pipe button" and "Panel closes with a grab handle".

### Requirement: Overlay opens in the bottom-right corner every time
**Reason**: The panel is attached to an edge of the screen.
**Migration**: See "Panel slides in from an edge".

### Requirement: Overlay is repositioned by dragging a handle
**Reason**: The panel has a fixed place, and its handle closes it.
**Migration**: See "Panel closes with a grab handle".

### Requirement: Overlay stays within the viewport and clear of the visible tab bar
**Reason**: The panel can no longer be moved, so nothing needs clamping.
**Migration**: See "Panel slides in from an edge".

### Requirement: Overlay is semi-transparent
**Reason**: The panel is solid, and covered content can be scrolled clear of it.
**Migration**: See "Covered content can be scrolled clear of the panel".

# Spec Delta

## MODIFIED Requirements

### Requirement: One tuner overlay, available on every screen

The app SHALL render exactly one tuner instance, as a card in the corner of the current screen.
The overlay SHALL be openable from the tags, player, and tag detail screens.
There SHALL NOT be more than one tuner mounted at a time, and the tuner SHALL NOT occupy a screen or route of its own.

#### Scenario: Opening the overlay from any screen

- **WHEN** a user opens the tuner while on the tags, player, or tag detail screen
- **THEN** the tuner overlay opens in the corner of that screen, and the app does not navigate

#### Scenario: Only one tuner exists

- **WHEN** the tuner overlay is open
- **THEN** exactly one tuner is present anywhere in the app

### Requirement: Panel is usable with a keyboard and screen reader
The panel SHALL be exposed as a region named "Pitch pipe" that does not block the rest of the screen, and its title bar SHALL have an accessible name saying that it closes the pitch pipe. Focus SHALL move into the panel when it opens and return to the button that opened it when the user closes it.

#### Scenario: Keyboard focus
- **WHEN** a keyboard user opens the pitch pipe and then presses Escape
- **THEN** focus moves into the panel, and then back to the button that opened it

### Requirement: Covered content can be scrolled clear of the panel
On the tags and tag detail screens the panel SHALL cover the content without resizing it. While it is open, the bottom of the search results SHALL be scrollable clear of it, except on phones held sideways, where the panel takes up most of the height. How the sheet music and the Player screen respond is defined in `tags/sheet-music` and `player/playback`.

#### Scenario: End of the search results
- **WHEN** the pitch pipe is open in portrait, or on a tablet or computer in landscape, and the user scrolls to the end of the search results
- **THEN** the last result is fully visible above the panel

#### Scenario: Opening does not move the content
- **WHEN** the user opens the pitch pipe on the tags or tag detail screen
- **THEN** the content stays where it was

## ADDED Requirements

### Requirement: Pitch pipe is a card in the corner
The pitch pipe SHALL open as a solid card in the bottom right corner of the screen in every orientation, above the tab bar where there is one. On landscape screens more than 500 pixels high it SHALL float with a small gap around it, like the tag player. On all other screens it SHALL be attached to the corner.

#### Scenario: Computer
- **WHEN** a user opens the pitch pipe on a tag page on a 1280 by 800 pixel screen
- **THEN** a floating card opens in the bottom right corner, and the sheet music stays visible above it and to its left

#### Scenario: Portrait phone
- **WHEN** a user opens the pitch pipe on a 390 by 844 pixel screen
- **THEN** the card is attached to the right edge, and the content to its left stays visible and usable

#### Scenario: Header of a tag page in landscape
- **WHEN** the pitch pipe is open on a tag page in landscape
- **THEN** the header and all of its buttons stay visible and usable

#### Scenario: Rotating while open
- **WHEN** the user rotates the device with the pitch pipe open
- **THEN** it stays open in the bottom right corner, and keeps listening if the mic is on

### Requirement: Card opens out of its button
The floating button SHALL widen into the card when the pitch pipe opens, and the card SHALL shrink back into the button when the user closes it. When the button that opens the pitch pipe is not where the card appears, the card SHALL grow out of that button and shrink back into it. When the system asks for reduced motion, the card SHALL appear and disappear without motion.

#### Scenario: Floating button
- **WHEN** a user opens the pitch pipe with the floating button on a tag page
- **THEN** the button's shape widens into the card while the wheel appears in it

#### Scenario: Button on the Player screen
- **WHEN** a user opens the pitch pipe with the button next to Mono
- **THEN** the card grows out of that button to its place

#### Scenario: Closing while still opening
- **WHEN** the user closes the pitch pipe before it has finished opening
- **THEN** it returns to the button from the size it had reached, without a jump

#### Scenario: Reduced motion
- **WHEN** the system's reduced-motion setting is on and the user opens or closes the pitch pipe
- **THEN** the card appears or disappears at once

### Requirement: Title bar closes the pitch pipe
The card SHALL have a title bar with a downward arrow and the text "Pitch pipe", styled like the tag player's bar. Activating it anywhere except on the mic button SHALL close the card. Its touch target SHALL be at least 44 pixels high. On phones held sideways, only the arrow SHALL be shown, in the top left corner beside the wheel, so the wheel can use the full height.

#### Scenario: Activating the title bar
- **WHEN** the user taps the title bar beside the mic button, or activates it with the keyboard
- **THEN** the pitch pipe closes

#### Scenario: Phone held sideways
- **WHEN** the pitch pipe is open on a 667 by 320 pixel screen
- **THEN** a 44 by 44 pixel button with the arrow is in the top left corner, clear of the wheel's ring, and closes the pitch pipe

#### Scenario: Gliding on the wheel
- **WHEN** a user presses a wedge and drags in any direction, including off the wheel and onto the title bar
- **THEN** notes sound as the pointer crosses wedges, and the card neither moves nor closes

### Requirement: Escape closes the pitch pipe
Escape SHALL close the pitch pipe, unless a menu or dialog is open above it.

#### Scenario: Escape
- **WHEN** the pitch pipe is open with nothing above it and the user presses Escape
- **THEN** the pitch pipe closes

#### Scenario: Escape with a menu open
- **WHEN** a menu is open above the pitch pipe and the user presses Escape
- **THEN** only the menu closes

### Requirement: Tapping the sheet music closes the pitch pipe
Tapping the sheet music while the pitch pipe is open SHALL close it and hide the header and the closed player bar, and the next tap SHALL show them again. Scrolling or pinching the sheet SHALL NOT close the pitch pipe, nor SHALL a tap anywhere else outside the card, unless that control closes it itself.

#### Scenario: Tapping the sheet
- **WHEN** the pitch pipe and the header are showing and the user taps the sheet music
- **THEN** the pitch pipe closes, the header hides, and the floating button is shown faded

#### Scenario: Next tap
- **WHEN** the user taps the sheet music again
- **THEN** the header is shown and the pitch pipe stays closed

#### Scenario: Scrolling the sheet
- **WHEN** the user scrolls or pinches the sheet music with the pitch pipe open
- **THEN** the pitch pipe stays open

#### Scenario: Header already hidden
- **WHEN** the user opens the pitch pipe while the header is hidden
- **THEN** the header stays hidden, and tapping the sheet closes only the pitch pipe and the player bar shown with it

#### Scenario: Other screens
- **WHEN** the pitch pipe is open on the Player screen and the user presses play or seeks
- **THEN** the pitch pipe stays open

## REMOVED Requirements

### Requirement: Overlay is independent of the tag detail immersive chrome
**Reason**: Tapping the sheet music now clears everything off it, including the pitch pipe, as it already does for the tag player.
**Migration**: See "Tapping the sheet music closes the pitch pipe".

### Requirement: Panel slides in from an edge
**Reason**: The pitch pipe no longer takes up a side of the screen, and opens out of its button instead of sliding in.
**Migration**: See "Pitch pipe is a card in the corner" and "Card opens out of its button".

### Requirement: Panel closes with a grab handle
**Reason**: A title bar like the tag player's replaces the handle, and swiping is dropped.
**Migration**: See "Title bar closes the pitch pipe", "Escape closes the pitch pipe" and "Tapping the sheet music closes the pitch pipe".

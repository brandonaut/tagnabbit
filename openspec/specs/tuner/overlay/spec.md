## Purpose

Defines the single app-owned tuner overlay: one instance available on every screen, the floating button that opens it, the card it opens as in the corner of the screen and how that closes, its non-persistent open state, its microphone lifecycle, and how content it covers can still be reached.

## Requirements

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

### Requirement: Open state does not persist

On a fresh page load the overlay SHALL start closed, regardless of whether it was open when the app was last used.
Any navigation between screens SHALL close the overlay; it does not carry over from one screen to the next.

#### Scenario: Overlay starts closed on load

- **WHEN** a user loads or reloads the app
- **THEN** the tuner overlay is closed and the microphone is not in use until the user opens it

#### Scenario: Navigating closes the overlay

- **WHEN** the overlay is open on one screen and the user navigates to a different screen (including opening a tag from a list)
- **THEN** the overlay is closed on arrival at the new screen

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

### Requirement: Floating pitch pipe button
The tags, player and tag detail screens SHALL show a floating button with a pitch pipe icon in the bottom right corner that opens the pitch pipe without leaving the screen. It SHALL have an accessible name and a touch target of at least 44 by 44 pixels, and SHALL be hidden while the pitch pipe is open. On tag pages it is part of a split pill (see `tags/starting-pitch`). On the player screen it is also hidden while the playlist is being edited (see `player/playback`).

#### Scenario: Opening from each screen
- **WHEN** a user activates the button on the tags or tag detail screen, or on the player screen with or without tracks
- **THEN** the pitch pipe opens, the button disappears, and the screen and URL stay as they were, apart from the player screen making room in landscape

#### Scenario: Closing brings the button back
- **WHEN** the user closes the pitch pipe
- **THEN** the button is shown again in the same place

### Requirement: Floating button stays clear of other controls
The floating button SHALL sit above the tab bar and above any message or banner shown there. On the player screen with tracks it SHALL sit above the player block, or beside its controls where the card opens beside the screen. The list on the Tags screen SHALL have enough space at the end for its last item to scroll clear of the button.

#### Scenario: Empty playlist
- **WHEN** the playlist on the player screen is empty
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

### Requirement: Pitch pipe is a card in the corner
The pitch pipe SHALL open as a solid card in the bottom right corner of the screen in every orientation, above the tab bar where there is one. On landscape screens more than 500 pixels high it SHALL float with a small gap around it, like the tag player. On all other screens it SHALL be attached to the corner, except that on a tag page in portrait, where the screen is too narrow for the card beside the tag player's pill, it SHALL be attached to the right edge above the pill.

#### Scenario: Computer
- **WHEN** a user opens the pitch pipe on a tag page on a 1280 by 800 pixel screen
- **THEN** a floating card opens in the bottom right corner, and the sheet music stays visible above it and to its left

#### Scenario: Portrait phone
- **WHEN** a user opens the pitch pipe on a 390 by 844 pixel screen
- **THEN** the card is attached to the right edge, and the content to its left stays visible and usable

#### Scenario: Narrow phone
- **WHEN** a user opens the pitch pipe on a tag with tracks on a 360 by 740 pixel screen
- **THEN** the card is attached to the right edge above the player's pill, and the two don't overlap

#### Scenario: Narrow phone without tracks or videos
- **WHEN** a user opens the pitch pipe on a tag with nothing to play on a 360 by 740 pixel screen
- **THEN** the card is attached to the bottom right corner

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
- **WHEN** a user opens the pitch pipe on the player screen with a track active, in portrait or landscape
- **THEN** the card widens out of the button in the corner where the button was, and closes back into it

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
Tapping the sheet music while the pitch pipe is open SHALL close it, hide the header and fade the tag player's pill, and the next tap SHALL bring both back. Scrolling or pinching the sheet SHALL NOT close the pitch pipe, nor SHALL a tap anywhere else outside the card, unless that control closes it itself.

#### Scenario: Tapping the sheet
- **WHEN** the pitch pipe and the header are showing and the user taps the sheet music
- **THEN** the pitch pipe closes, the header hides, and the floating button and the tag player's pill are shown faded

#### Scenario: Next tap
- **WHEN** the user taps the sheet music again
- **THEN** the header is shown and the pitch pipe stays closed

#### Scenario: Scrolling the sheet
- **WHEN** the user scrolls or pinches the sheet music with the pitch pipe open
- **THEN** the pitch pipe stays open

#### Scenario: Header already hidden
- **WHEN** the user opens the pitch pipe while the header is hidden
- **THEN** the header stays hidden, and tapping the sheet closes the pitch pipe and fades the tag player's pill again

#### Scenario: Other screens
- **WHEN** the pitch pipe is open on the Player screen and the user presses play or seeks
- **THEN** the pitch pipe stays open

### Requirement: Panel is usable with a keyboard and screen reader
The panel SHALL be exposed as a region named "Pitch pipe" that does not block the rest of the screen, and its title bar SHALL have an accessible name saying that it closes the pitch pipe. Focus SHALL move into the panel when it opens and return to the button that opened it when the user closes it, or to the Done button if that button is hidden because the playlist is being edited.

#### Scenario: Keyboard focus
- **WHEN** a keyboard user opens the pitch pipe and then presses Escape
- **THEN** focus moves into the panel, and then back to the button that opened it

#### Scenario: Closing while editing the playlist
- **WHEN** a keyboard user presses Escape with the pitch pipe open while the playlist is being edited
- **THEN** the pitch pipe closes and focus moves to the Done button

### Requirement: Covered content can be scrolled clear of the panel
On the tags and tag detail screens the panel SHALL cover the content without resizing it. While it is open, the bottom of the search results SHALL be scrollable clear of it, except on phones held sideways, where the panel takes up most of the height. How the sheet music and the Player screen respond is defined in `tags/sheet-music` and `player/playback`.

#### Scenario: End of the search results
- **WHEN** the pitch pipe is open in portrait, or on a tablet or computer in landscape, and the user scrolls to the end of the search results
- **THEN** the last result is fully visible above the panel

#### Scenario: Opening does not move the content
- **WHEN** the user opens the pitch pipe on the tags or tag detail screen
- **THEN** the content stays where it was

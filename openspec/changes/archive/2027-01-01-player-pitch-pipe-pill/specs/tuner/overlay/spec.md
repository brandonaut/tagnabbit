# Spec Delta

## MODIFIED Requirements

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

### Requirement: Panel is usable with a keyboard and screen reader
The panel SHALL be exposed as a region named "Pitch pipe" that does not block the rest of the screen, and its title bar SHALL have an accessible name saying that it closes the pitch pipe. Focus SHALL move into the panel when it opens and return to the button that opened it when the user closes it, or to the Done button if that button is hidden because the playlist is being edited.

#### Scenario: Keyboard focus
- **WHEN** a keyboard user opens the pitch pipe and then presses Escape
- **THEN** focus moves into the panel, and then back to the button that opened it

#### Scenario: Closing while editing the playlist
- **WHEN** a keyboard user presses Escape with the pitch pipe open while the playlist is being edited
- **THEN** the pitch pipe closes and focus moves to the Done button

# Spec Delta

## ADDED Requirements

### Requirement: Pitch pipe pill beside the controls
The player screen SHALL offer the pitch pipe through the floating button (see `tuner/overlay`), with the same look and size in portrait and landscape. The button SHALL NOT cover the header or any control of the player block. Where it floats over the track list, the end of the list SHALL be scrollable clear of it.

#### Scenario: Portrait
- **WHEN** a track is active on a 390 by 844 or 320 by 568 pixel screen
- **THEN** the button floats just above the player block at the right edge of the screen

#### Scenario: Speed or balance control is opened
- **WHEN** a user opens the speed or balance control in portrait
- **THEN** the button moves up with the top of the player block and covers none of its controls

#### Scenario: Phone held sideways
- **WHEN** a track is active on a 568 by 320, 667 by 320 or 844 by 390 pixel screen, with or without the speed or balance control open
- **THEN** the button is in the bottom right corner above the tab bar, looks as it does in portrait, and covers neither the header nor a control

#### Scenario: End of the track list
- **WHEN** a user scrolls to the end of a long track list in portrait
- **THEN** the last track is fully visible above the button

#### Scenario: Install banner
- **WHEN** a message or banner is shown above the tab bar in portrait
- **THEN** the player block sits above it and the button above the block, so the adjustments and the button can be used

### Requirement: Pitch pipe pill is hidden while editing the playlist
While the playlist is being edited, the floating button SHALL be hidden, so it covers no remove button. A pitch pipe that is already open SHALL stay open.

#### Scenario: Entering and leaving editing
- **WHEN** a user activates Edit, then Done
- **THEN** the button disappears, and then returns to the same place

#### Scenario: Removing every track while editing
- **WHEN** a user removes the last track while editing
- **THEN** editing ends and the button is shown above the tab bar

#### Scenario: Pitch pipe is open
- **WHEN** a user activates Edit while the pitch pipe is open
- **THEN** the pitch pipe stays open, and the button does not appear when it is closed until editing ends

## REMOVED Requirements

### Requirement: Pitch pipe button among the adjustments
**Reason**: The button was far from where the card opens and differed from the other screens.
**Migration**: The floating button opens the pitch pipe, and the card's title bar or Escape closes it.

# Spec Delta

## MODIFIED Requirements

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

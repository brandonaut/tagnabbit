# Spec Delta

## ADDED Requirements

### Requirement: Starting pitch in the floating pill
The tag detail page SHALL show a floating split pill in the bottom right corner whenever the tag has a key and the tuner is closed. Its left half, labelled with the key note, is the starting pitch button; its right half, with a pitch pipe icon, opens the tuner. The halves SHALL be visibly divided and each at least 44 by 44 pixels.

#### Scenario: Tag has a key
- **WHEN** a tag with a key is displayed
- **THEN** the left half shows the key note, and both halves have their own accessible name

#### Scenario: Tag has no key
- **WHEN** a tag without a key is displayed
- **THEN** only the pitch pipe button is shown, as a round button

#### Scenario: Tuner is open
- **WHEN** the user opens the tuner
- **THEN** the pill is hidden until the tuner is closed

#### Scenario: Header is hidden
- **WHEN** the user hides the header
- **THEN** the pill stays in place and fades (see `tuner/overlay`)

#### Scenario: Halves act separately
- **WHEN** the user presses and holds the left half, or taps the right half
- **THEN** the left half only sounds the note, and the right half only opens the tuner

## REMOVED Requirements

### Requirement: Starting pitch button
**Reason**: The button became the left half of a split pill, and tag pages have no tab bar.
**Migration**: See "Starting pitch in the floating pill".

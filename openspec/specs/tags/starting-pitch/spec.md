# tags/starting-pitch Specification

## Purpose

Lets a singer hear a tag's key note from its detail page without opening the tuner or losing sight of the sheet music.

## Requirements

### Requirement: Sounds while held
The button SHALL sound the key note, with the same tone, volume and octave as the tuner's pitch wheel, for as long as it is held, and SHALL NOT use the microphone.

#### Scenario: Press and release
- **WHEN** the user presses the button, by pointer or with Space or Enter
- **THEN** the note sounds and the button pulses until the press is released, and the header is not toggled

#### Scenario: Pointer slides off
- **WHEN** the pointer slides off the button while pressed
- **THEN** the note continues until the pointer is released

#### Scenario: User leaves
- **WHEN** the user leaves the tag or the app goes to the background while the note sounds
- **THEN** the note stops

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

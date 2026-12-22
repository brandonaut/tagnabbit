# tags/starting-pitch Specification

## Purpose

Lets a singer hear a tag's key note from its detail page without opening the tuner or losing sight of the sheet music.

## Requirements

### Requirement: Starting pitch button
The tag detail page SHALL show a floating button in the bottom right corner, labelled with a pitch pipe icon and the key note, whenever the tag has a key and the tuner is closed.

#### Scenario: Tag has a key
- **WHEN** a tag with a key is displayed
- **THEN** the button shows the key note and has an accessible name

#### Scenario: Tag has no key
- **WHEN** a tag without a key is displayed
- **THEN** no button is shown

#### Scenario: Tuner is open
- **WHEN** the user opens the tuner
- **THEN** the button is hidden until the tuner is closed

#### Scenario: Header and tab bar are hidden
- **WHEN** the user hides the header and tab bar
- **THEN** the button stays visible and moves down to the bottom of the screen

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

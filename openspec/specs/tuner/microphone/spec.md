# tuner/microphone Specification

## Purpose

Lets a user choose whether the tuner overlay listens through the microphone, so it can be a plain pitch pipe or also show how in tune they are.
Covers the mic button, its default, how the choice is remembered, and what happens when the microphone can't be used.

## Requirements

### Requirement: Mic button on the panel
The overlay SHALL show a button in the bottom right corner of the pitch wheel's area that turns the microphone on and off.
The button SHALL be at least 44 by 44 pixels at the small panel size, SHALL scale with the panel, and SHALL NOT cover any part of the wheel's ring.

#### Scenario: Turning the mic on
- **WHEN** the mic is off and the user activates the mic button
- **THEN** the app starts listening, asking for permission first if the browser requires it, and shows tuning for the notes it hears

#### Scenario: Turning the mic off
- **WHEN** the mic is on and the user activates the mic button
- **THEN** the microphone is released, any tuning reading clears, and the overlay stays open as a pitch pipe

#### Scenario: Wheel stays fully playable
- **WHEN** the user presses any part of the wheel's ring, at either panel size
- **THEN** the note sounds and the mic button is not activated

### Requirement: Mic button shows its state
The mic button SHALL look different when the mic is on and when it is off, by more than color alone.
It SHALL have a tooltip and accessible name that say it shows tuning, and SHALL expose its on or off state to assistive technology.

#### Scenario: Mic is off
- **WHEN** the mic is off
- **THEN** the button shows a crossed-out microphone and is exposed as not pressed

#### Scenario: Mic is on
- **WHEN** the mic is on
- **THEN** the button is filled, shows a microphone that is not crossed out, and is exposed as pressed

### Requirement: Mic is off until the user turns it on
The mic SHALL be off when no choice has been saved. Opening the overlay with the mic off SHALL NOT request microphone access.

#### Scenario: First open
- **WHEN** a user who has never turned the mic on opens the overlay
- **THEN** no permission prompt appears, and the wheel plays notes

#### Scenario: Existing user after the update
- **WHEN** a user who used the tuner before this setting existed opens the overlay
- **THEN** the mic is off, even if the browser already allows it

### Requirement: Mic choice is remembered
The overlay SHALL open with the mic on or off as the user last left it, across screens and reloads. Turning the mic on SHALL be saved only once listening starts. If the choice can't be stored, the mic button SHALL still work.

#### Scenario: Left on
- **WHEN** the user turns the mic on, closes the overlay, and opens it again, with or without a reload in between
- **THEN** the app starts listening without another tap

#### Scenario: Left off
- **WHEN** the user turns the mic off, closes the overlay, and opens it again
- **THEN** the overlay opens as a pitch pipe and does not request the microphone

#### Scenario: Storage is unavailable
- **WHEN** the browser refuses to store the choice
- **THEN** the mic can still be turned on and off, and is off the next time the overlay opens

### Requirement: Pitch pipe works without the microphone
When the microphone is blocked, missing or unsupported, the overlay SHALL show the mic as off with a message saying why, and the wheel SHALL keep playing notes. A failed attempt SHALL NOT change the saved choice.

#### Scenario: Permission is denied
- **WHEN** the user turns the mic on and permission is denied
- **THEN** the button returns to off, a message says the microphone is blocked, and the wheel still plays notes

#### Scenario: Trying again
- **WHEN** a message is showing and the user activates the mic button again
- **THEN** the message clears and the app tries the microphone again

#### Scenario: Remembered mic fails on open
- **WHEN** the overlay opens with the mic remembered as on, but the microphone can't be used
- **THEN** the message appears, and the app tries again the next time the overlay opens

#### Scenario: Message near the tab bar
- **WHEN** the message makes the panel taller while it sits at the bottom of the screen
- **THEN** the panel moves up so it stays clear of the tab bar

#### Scenario: Closed while asking for permission
- **WHEN** the user closes the overlay or turns the mic off before answering the permission prompt
- **THEN** the microphone does not stay in use, whatever the answer, and the saved choice does not become on

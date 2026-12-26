# Spec Delta

## MODIFIED Requirements

### Requirement: Mic button on the panel
The overlay SHALL show a button in the bottom right corner of the pitch wheel's area that turns the microphone on and off.
The button SHALL be at least 44 by 44 pixels and SHALL NOT cover any part of the wheel's ring.

#### Scenario: Turning the mic on
- **WHEN** the mic is off and the user activates the mic button
- **THEN** the app starts listening, asking for permission first if the browser requires it, and shows tuning for the notes it hears

#### Scenario: Turning the mic off
- **WHEN** the mic is on and the user activates the mic button
- **THEN** the microphone is released, any tuning reading clears, and the overlay stays open as a pitch pipe

#### Scenario: Wheel stays fully playable
- **WHEN** the user presses any part of the wheel's ring
- **THEN** the note sounds and the mic button is not activated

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
- **WHEN** the message appears
- **THEN** the message, the whole wheel and the mic button are visible, and the tab bar is not covered

#### Scenario: Closed while asking for permission
- **WHEN** the user closes the overlay or turns the mic off before answering the permission prompt
- **THEN** the microphone does not stay in use, whatever the answer, and the saved choice does not become on

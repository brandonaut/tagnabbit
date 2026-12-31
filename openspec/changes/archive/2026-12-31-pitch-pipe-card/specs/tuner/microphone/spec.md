# Spec Delta

## MODIFIED Requirements

### Requirement: Mic button on the panel
The overlay SHALL show a button at the right end of its title bar, or in the top right corner on phones held sideways, that turns the microphone on and off.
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

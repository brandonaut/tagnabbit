# Spec Delta

## MODIFIED Requirements

### Requirement: Overlay is opened and closed only from the tab bar

The overlay SHALL be opened and closed by a single control in the bottom tab bar's third slot (see `menu/tab-bar`), which toggles it: open when closed, closed when open, without navigating away from the current screen.
The overlay SHALL NOT carry any close, minimize, or dismiss control of its own.

#### Scenario: Tab bar toggle opens and closes the overlay

- **WHEN** a user activates the tab bar's tuner control while the overlay is closed
- **THEN** the overlay opens, and activating the control again closes it

#### Scenario: Overlay has no close control

- **WHEN** the tuner overlay is open
- **THEN** besides the wheel, it offers only the drag handle, the size toggle and the mic button (see `tuner/microphone`) — no button that closes it

### Requirement: Microphone runs only while the overlay is open

The tuner SHALL capture from the microphone only while the overlay is open and the mic is turned on (see `tuner/microphone`).
It SHALL stop capture, releasing the microphone, when the mic is turned off or the overlay closes — whether it is closed by the tab bar toggle or by a navigation.

#### Scenario: Opening with the mic off

- **WHEN** a user opens the overlay while the mic is turned off
- **THEN** the microphone is neither requested nor used

#### Scenario: Closing the overlay releases the microphone

- **WHEN** a user closes the tuner overlay while it is actively detecting pitch
- **THEN** microphone capture stops and the microphone is released

#### Scenario: Navigating away releases the microphone

- **WHEN** the overlay is open and detecting, and the user navigates to another screen
- **THEN** the overlay closes and microphone capture stops

# Spec Delta

## MODIFIED Requirements

### Requirement: Tab bar destinations
The system SHALL show a bottom tab bar with two navigation destinations — Tags and Player — each represented by an icon and a text label, plus a third slot that toggles the tuner overlay (see `tuner/overlay`) and a fourth slot that opens the app menu, neither of which navigates.
The third slot SHALL be labeled "Pitch pipe" with a pitch pipe icon, whether the mic is on or off.
The tab bar SHALL appear on the tags, player, and tag detail screens.

#### Scenario: Two destinations and a tuner toggle are present
- **WHEN** a user is on any screen that shows the tab bar
- **THEN** the bar shows, in order, Tags and Player as navigation destinations, each with its icon and label, a Pitch pipe control marked with a chevron to set it apart from the destinations, and a Menu control

#### Scenario: Tapping a navigation destination navigates to it
- **WHEN** a user taps Tags or Player in the tab bar while on a different screen
- **THEN** the system navigates to that destination's screen

#### Scenario: Tapping the active destination does nothing
- **WHEN** a user taps Tags while already on the Tags screen
- **THEN** the view, query, filters, results and URL stay as they were

#### Scenario: Tapping the tuner slot toggles the overlay
- **WHEN** a user taps the third tab-bar slot
- **THEN** the tuner overlay opens if it was closed, or closes if it was open, and the current screen does not change

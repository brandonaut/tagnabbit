# Spec Delta

## ADDED Requirements

### Requirement: Menu slot opens the app menu
The tab bar's fourth and last slot SHALL be labeled "Menu" with a hamburger icon, and SHALL open the app-wide menu (see `menu/drawer`) without navigating. It SHALL NOT use an active-page indication. No other control SHALL open the menu.

#### Scenario: Tapping Menu opens the menu
- **WHEN** a user taps Menu on the Tags, Player or Tag detail screen
- **THEN** the menu opens and the current screen does not change

#### Scenario: No floating menu button
- **WHEN** a user is on the Tags screen
- **THEN** there is no menu button at the top of the screen

#### Scenario: Full-screen sheet music
- **WHEN** a user has hidden the tag detail chrome
- **THEN** the Menu slot is hidden with the tab bar, and is available again when the chrome is restored

## MODIFIED Requirements

### Requirement: Tab bar destinations
The system SHALL show a bottom tab bar with two navigation destinations — Tags and Player — each represented by an icon and a text label, plus a third slot that toggles the tuner overlay (see `tuner/overlay`) and a fourth slot that opens the app menu, neither of which navigates.
The tab bar SHALL appear on the tags, player, and tag detail screens.

#### Scenario: Two destinations and a tuner toggle are present
- **WHEN** a user is on any screen that shows the tab bar
- **THEN** the bar shows, in order, Tags and Player as navigation destinations, each with its icon and label, a Tuner control marked with a chevron to set it apart from the destinations, and a Menu control

#### Scenario: Tapping a navigation destination navigates to it
- **WHEN** a user taps Tags or Player in the tab bar while on a different screen
- **THEN** the system navigates to that destination's screen

#### Scenario: Tapping the active destination does nothing
- **WHEN** a user taps Tags while already on the Tags screen
- **THEN** the view, query, filters, results and URL stay as they were

#### Scenario: Tapping the tuner slot toggles the overlay
- **WHEN** a user taps the third tab-bar slot
- **THEN** the tuner overlay opens if it was closed, or closes if it was open, and the current screen does not change

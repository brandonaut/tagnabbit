# Spec Delta

## MODIFIED Requirements

### Requirement: One tuner overlay, available on every screen

The app SHALL render exactly one tuner instance, as an overlay that floats above the current screen's content.
The overlay SHALL be openable from the tags, player, and tag detail screens.
There SHALL NOT be more than one tuner mounted at a time, and the tuner SHALL NOT occupy a screen or route of its own.

#### Scenario: Opening the overlay from any screen

- **WHEN** a user opens the tuner while on the tags, player, or tag detail screen
- **THEN** the tuner overlay appears above that screen's content, and the underlying screen stays where it was

#### Scenario: Only one tuner exists

- **WHEN** the tuner overlay is open
- **THEN** exactly one tuner is present anywhere in the app


## REMOVED Requirements

### Requirement: Overlay opens small in the bottom-right corner every time
**Reason**: The starting size now depends on the screen.
**Migration**: Replaced by "Overlay opens in the bottom-right corner every time".

## ADDED Requirements

### Requirement: Overlay opens in the bottom-right corner every time
Each time the overlay opens it SHALL start at the current screen's default size (see `tuner-panel-size`), positioned in the bottom-right corner of the viewport with a margin, clear of the bottom tab bar.
Any size change or drag the user makes SHALL last only until the overlay is next closed; it SHALL NOT be remembered between opens or across reloads, and nothing about the overlay's placement is written to storage.

#### Scenario: Large panel starts in the corner
- **WHEN** the overlay opens at the large size
- **THEN** it is fully visible in the bottom-right corner, with the same margin as the small panel

#### Scenario: Reopening resets placement
- **WHEN** a user drags or resizes the overlay, then closes it and opens it again
- **THEN** the overlay reappears at the screen's default size in the bottom-right corner

#### Scenario: Placement is not written to storage
- **WHEN** a user moves or resizes the overlay
- **THEN** no size or position value is saved to local storage or any other persistent store

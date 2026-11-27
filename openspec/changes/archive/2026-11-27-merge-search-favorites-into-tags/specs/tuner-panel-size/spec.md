# Spec Delta

## REMOVED Requirements

### Requirement: Page-level default panel size
**Reason**: The tuner no longer has a single default size.
**Migration**: Replaced by "Default panel size by screen".

## ADDED Requirements

### Requirement: Default panel size by screen
The tuner overlay SHALL open large on the tags screen and small on the player and tag detail screens.
A size change SHALL last only for the current open session; it SHALL NOT be remembered between opens or across reloads, and SHALL NOT be written to storage.

#### Scenario: Opening on the tags screen
- **WHEN** a user opens the tuner on the tags screen, in either view
- **THEN** the panel renders at the large size

#### Scenario: Opening on the player or tag detail screen
- **WHEN** a user opens the tuner on the player or tag detail screen
- **THEN** the panel renders at the small size

#### Scenario: Size change does not carry to the next open
- **WHEN** a user changes the size, then closes the overlay and opens it again, with or without a reload in between
- **THEN** the panel renders at that screen's default size

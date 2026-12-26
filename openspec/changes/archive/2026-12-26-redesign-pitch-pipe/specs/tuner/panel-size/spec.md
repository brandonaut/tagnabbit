# Spec Delta

## ADDED Requirements

### Requirement: One compact panel size
The panel SHALL have one size on every screen, no larger than its contents need, with a wheel 240 pixels across. There SHALL be no control that changes it. When the space available is too small for that, the wheel SHALL shrink so that the whole wheel, the mic button and the handle stay visible.

#### Scenario: Same size everywhere
- **WHEN** a user opens the pitch pipe on the tags, player and tag detail screens of the same phone in portrait
- **THEN** the wheel is the same size on each

#### Scenario: Short landscape screen
- **WHEN** the pitch pipe is open on a tag page on a 667 by 320 pixel screen
- **THEN** the whole wheel, the mic button and the handle are visible below the header

#### Scenario: Narrow phone
- **WHEN** the pitch pipe is open on a 320 pixel wide screen
- **THEN** the whole wheel, the mic button and the handle are visible

## REMOVED Requirements

### Requirement: Two-state panel size toggle
**Reason**: The panel has one compact size and a fixed place.
**Migration**: See "One compact panel size".

### Requirement: Default panel size by screen
**Reason**: The panel has one compact size and a fixed place.
**Migration**: See "One compact panel size".

### Requirement: Panel keeps its screen position when resized
**Reason**: The panel has one compact size and a fixed place.
**Migration**: None; the panel is not resized by the user.

### Requirement: Enlarged panel may overlap page content
**Reason**: The panel has one compact size and a fixed place.
**Migration**: See "Covered content can be scrolled clear of the panel" in `tuner/overlay`.

### Requirement: Large panel fits the screen width
**Reason**: The panel has one compact size and a fixed place.
**Migration**: See "One compact panel size".

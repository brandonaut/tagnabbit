## Purpose

The `Tuner` panel supports two overall sizes, small and large, toggled via a corner button.
This spec defines the two size states, how the panel scales in place, and the per-screen default the overlay opens at every time (it is a drag-positioned, non-persistent overlay — see `tuner/overlay`).

## Requirements

### Requirement: Two-state panel size toggle
The `Tuner` panel SHALL support exactly two size states, small and large, toggled by a button positioned in the panel's corner.
The whole panel — pitch wheel, key picker, and the corner button itself — SHALL scale together as a single unit between the two states.

#### Scenario: Corner button toggles panel size
- **WHEN** the user activates the panel's corner size button while the panel is in the small state
- **THEN** the panel, including the pitch wheel and key picker, renders in the large state

#### Scenario: Toggling back to small
- **WHEN** the user activates the panel's corner size button while the panel is in the large state
- **THEN** the panel returns to the small state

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

### Requirement: Panel keeps its screen position when resized
When the panel's size state changes, its on-screen position SHALL remain stable rather than snapping to a screen edge.
If the new size would extend past the viewport or over the bottom tab bar, the panel SHALL be nudged back so it stays fully visible and clear of the tab bar (consistent with the clamping in `tuner/overlay`).

#### Scenario: Enlarging in place
- **WHEN** the user enlarges the panel while it sits away from the screen edges
- **THEN** the panel grows roughly around its current position without jumping to a corner

#### Scenario: Enlarging near an edge
- **WHEN** the user enlarges the panel while it sits near a screen edge such that the larger size would extend past the viewport
- **THEN** the panel is nudged back so it remains fully within the viewport and clear of the tab bar

### Requirement: Enlarged panel may overlap page content
The panel's large size state SHALL NOT be constrained to avoid overlapping other on-screen content, including sheet music on a tag page.

#### Scenario: Large panel covers sheet music
- **WHEN** the panel is toggled to large on a tag page
- **THEN** it renders at full large size even if it visually overlaps the sheet music beneath it

### Requirement: Large panel fits the screen width
When the viewport is narrower than the large panel, the large panel SHALL shrink to the viewport's width, but not below the small size, so that all of its controls stay on screen.

#### Scenario: Narrow phone
- **WHEN** the panel is large on a 320 pixel wide screen
- **THEN** the whole panel is visible, including the size toggle and mic button, and it is still larger than the small panel

#### Scenario: Screen width changes
- **WHEN** the viewport becomes narrower or wider while the panel is large
- **THEN** the panel resizes to fit, up to its normal large size

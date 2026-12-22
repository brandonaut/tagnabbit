# Spec Delta

## ADDED Requirements

### Requirement: Large panel fits the screen width
When the viewport is narrower than the large panel, the large panel SHALL shrink to the viewport's width, but not below the small size, so that all of its controls stay on screen.

#### Scenario: Narrow phone
- **WHEN** the panel is large on a 320 pixel wide screen
- **THEN** the whole panel is visible, including the size toggle and mic button, and it is still larger than the small panel

#### Scenario: Screen width changes
- **WHEN** the viewport becomes narrower or wider while the panel is large
- **THEN** the panel resizes to fit, up to its normal large size

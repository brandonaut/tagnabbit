# Spec Delta

## MODIFIED Requirements

### Requirement: Sheet can be scrolled clear of the player
The sheet SHALL be scrollable far enough to bring its bottom edge clear of the player, open or closed, and of a pitch pipe open above it, at any zoom level. Opening, closing or fading the player SHALL NOT resize or move the sheet, or change its zoom, except to return it to its normal scroll range.

#### Scenario: End of a long sheet
- **WHEN** the player is open and the user scrolls to the end of a tall sheet
- **THEN** the last line of music is fully visible above the player

#### Scenario: End of a long sheet with the player closed
- **WHEN** the player is closed and the user scrolls to the end of a tall sheet
- **THEN** the last line of music is fully visible above the player's pill

#### Scenario: Opening the player
- **WHEN** the user opens the player partway through a sheet
- **THEN** the sheet stays where it was

#### Scenario: Pinching with the player open
- **WHEN** the user has scrolled the sheet clear of the player, pinches it and lets go
- **THEN** the sheet does not jump back behind the player

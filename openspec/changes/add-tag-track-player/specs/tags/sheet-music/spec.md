# Spec Delta

## ADDED Requirements

### Requirement: Sheet can be scrolled clear of the player
The sheet SHALL be scrollable far enough to bring its bottom edge clear of the player bar, open or closed, and of a pitch pipe open below it, at any zoom level. Opening, closing or hiding the player SHALL NOT resize or move the sheet, or change its zoom, except to return it to its normal scroll range.

#### Scenario: End of a long sheet
- **WHEN** the player is open and the user scrolls to the end of a tall sheet
- **THEN** the last line of music is fully visible above the player

#### Scenario: Opening the player
- **WHEN** the user opens the player partway through a sheet
- **THEN** the sheet stays where it was

#### Scenario: Pinching with the player open
- **WHEN** the user has scrolled the sheet clear of the player, pinches it and lets go
- **THEN** the sheet does not jump back behind the player

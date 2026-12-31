# Spec Delta

## MODIFIED Requirements

### Requirement: Sheet can be scrolled clear of the pitch pipe
While the pitch pipe is open, the sheet SHALL be scrollable far enough to bring its bottom edge clear of it, at any zoom level. On phones held sideways, where the pitch pipe takes up most of the height, the sheet SHALL instead be scrollable far enough to bring its right edge clear of it. Opening or closing the pitch pipe SHALL NOT resize the sheet or change its zoom.

#### Scenario: End of a long sheet
- **WHEN** the pitch pipe is open in portrait, or on a tablet or computer in landscape, and the user scrolls to the end of a tall sheet
- **THEN** the last line of music is fully visible above the panel

#### Scenario: Right side in landscape
- **WHEN** the pitch pipe is open on a phone held sideways with the sheet at 1x and the user scrolls it sideways
- **THEN** the right end of each line can be brought clear of the panel, and the header does not move

#### Scenario: No sideways scrolling on large screens
- **WHEN** the pitch pipe is open on a 1280 by 800 pixel screen with the sheet at 1x
- **THEN** the sheet scrolls only vertically

#### Scenario: Pinching with the panel open
- **WHEN** the user has scrolled the sheet clear of the panel, pinches it and lets go
- **THEN** the sheet does not jump back behind the panel

#### Scenario: Closing the panel
- **WHEN** the user closes the pitch pipe after scrolling into the extra space
- **THEN** the sheet returns to its normal scroll range at the same zoom

### Requirement: Sheet can be scrolled clear of the player
The sheet SHALL be scrollable far enough to bring its bottom edge clear of the player bar, open or closed, and of a pitch pipe open above it, at any zoom level. Opening, closing or hiding the player SHALL NOT resize or move the sheet, or change its zoom, except to return it to its normal scroll range.

#### Scenario: End of a long sheet
- **WHEN** the player is open and the user scrolls to the end of a tall sheet
- **THEN** the last line of music is fully visible above the player

#### Scenario: Opening the player
- **WHEN** the user opens the player partway through a sheet
- **THEN** the sheet stays where it was

#### Scenario: Pinching with the player open
- **WHEN** the user has scrolled the sheet clear of the player, pinches it and lets go
- **THEN** the sheet does not jump back behind the player

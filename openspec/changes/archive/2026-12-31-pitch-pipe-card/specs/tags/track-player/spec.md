# Spec Delta

## MODIFIED Requirements

### Requirement: Player and pitch pipe share the screen
Opening the pitch pipe SHALL close an open player, and opening the player SHALL close the pitch pipe. While the pitch pipe is open, the closed bar SHALL stay visible and usable at the bottom of the screen: below the pitch pipe in portrait, and to its left in landscape. A playing track SHALL NOT be interrupted.

#### Scenario: Opening the pitch pipe
- **WHEN** a track is playing with the player open and the user opens the pitch pipe
- **THEN** the player closes, the track keeps playing, and it can be paused from the bar

#### Scenario: Bar stays in place
- **WHEN** the player is closed and the user opens the pitch pipe in portrait
- **THEN** the bar stays where it is and the pitch pipe sits directly above it

#### Scenario: Opening the player
- **WHEN** the pitch pipe is open and the user opens the player
- **THEN** the pitch pipe closes and its microphone is released

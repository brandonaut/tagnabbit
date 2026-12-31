# Spec Delta

## MODIFIED Requirements

### Requirement: Player screen layout
The player screen SHALL present the playlist inline, always visible, without requiring the user to open a separate view, dialog, or panel to see or manage it.
The screen SHALL be laid out as a fixed vertical stack sized to the visible viewport (minus the app's bottom tab bar, and a tuner panel open beside it), with three regions top to bottom: a header showing the screen title "Player", the track count, an Edit button (when there are tracks) and an add-files control; the scrollable list of tracks; and the player block containing the track name, waveform, minimap scrubber, transport controls, and playback adjustments.
Only the track list SHALL scroll. The header and the player block SHALL keep their positions as the list scrolls, and the screen as a whole SHALL NOT scroll.
The title SHALL match the size and position of the title on the Tags screen.
The player block SHALL be a single raised panel and SHALL sit at the bottom of the screen, directly above the tab bar, so the transport controls fall within comfortable thumb reach.
When the playlist is empty, the list region SHALL show the "playlist is empty" prompt and the player block SHALL be hidden.

#### Scenario: Playlist is visible without opening anything
- **WHEN** the user opens the player screen with a non-empty playlist
- **THEN** the list of tracks is shown inline with the player controls, with no button to press or panel to open first

#### Scenario: Only the track list scrolls
- **WHEN** the playlist has more tracks than fit in the list region
- **THEN** the list region scrolls to reveal them while the header stays at the top and the player block stays pinned at the bottom, and the screen itself does not scroll

#### Scenario: Transport controls are at the bottom
- **WHEN** a track is active on the player screen
- **THEN** the transport controls are rendered in the player block at the bottom of the screen, directly above the tab bar

#### Scenario: Empty playlist hides the player block
- **WHEN** the playlist has no tracks
- **THEN** the list region shows the "playlist is empty" prompt and the player block (track name, waveform, transport, adjustments) is not shown

#### Scenario: Adding the first track shows the player block
- **WHEN** the user adds one or more files to a previously empty playlist
- **THEN** the empty prompt is replaced by the track list and the player block appears with the first added track active and paused

### Requirement: Player screen makes room for the tuner
The player screen SHALL offer the tuner in the same panel as the other screens (see `tuner/overlay`), so a user can check pitch without leaving the player.
In portrait, and on landscape screens at least 720 pixels high, the panel SHALL sit above the player block and cover part of the track list, without moving or resizing the screen. On lower landscape screens it SHALL sit beside the screen, which gets narrower. The header and the player block SHALL stay fully visible and usable.

#### Scenario: Opening the tuner in portrait
- **WHEN** a user opens the tuner on the player screen in portrait with a track active
- **THEN** the panel opens directly above the player block, and the block and the track list keep their place and size

#### Scenario: Opening the tuner on a tablet or computer
- **WHEN** a user opens the tuner on the player screen on a 1024 by 768 pixel screen with a track active
- **THEN** the panel opens above the level of the player block at the right, and the rest of the screen does not move

#### Scenario: Opening the tuner in landscape
- **WHEN** a user opens the tuner on the player screen on a 667 by 320 or 1280 by 600 pixel screen
- **THEN** the screen gets narrower, and the player block and the ends of the waveform stay visible beside the panel

#### Scenario: End of the track list
- **WHEN** the tuner covers part of a long track list on a 390 by 844 pixel screen and the user scrolls to its end
- **THEN** the last track is fully visible above the panel

#### Scenario: Empty playlist
- **WHEN** a user opens the tuner in portrait with an empty playlist
- **THEN** the panel sits directly above the tab bar, and the "playlist is empty" prompt can be read

#### Scenario: Playback continues
- **WHEN** a user opens or closes the tuner while a track plays
- **THEN** the track keeps playing and its controls work throughout

#### Scenario: Short phone
- **WHEN** the tuner is open on a 320 by 568 pixel screen
- **THEN** the header, the player block and the whole wheel are visible, even if hardly any of the track list is

#### Scenario: Error while the tuner is open
- **WHEN** files can't be added while the tuner is open, on a small phone in either orientation
- **THEN** the error can be read and dismissed, and the whole player block stays visible

#### Scenario: Closing the tuner
- **WHEN** the user closes the tuner
- **THEN** the whole track list is visible again

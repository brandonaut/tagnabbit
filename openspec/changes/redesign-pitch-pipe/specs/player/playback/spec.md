# Spec Delta

## ADDED Requirements

### Requirement: Pitch pipe button among the adjustments
While the playlist has tracks, the player block SHALL offer the pitch pipe as a button with a pitch pipe icon at the end of the row with Speed, Balance and Mono, and no floating button SHALL be shown. The button SHALL have an accessible name, be at least 44 by 44 pixels, open and close the pitch pipe, and show whether it is open.

#### Scenario: Opening and closing
- **WHEN** a user activates the button twice
- **THEN** the pitch pipe opens and the button looks pressed, and then the pitch pipe closes

#### Scenario: Empty playlist
- **WHEN** the playlist is empty, so there is no player block
- **THEN** the pitch pipe is offered by the floating button (see `tuner/overlay`)

#### Scenario: Install banner
- **WHEN** a message or banner is shown above the tab bar in portrait
- **THEN** the player block sits above it, so the adjustments and the pitch pipe button can be used

### Requirement: Compact player on short screens
On screens too short for the full player block, the block SHALL be arranged more compactly, with all of its controls still available. On a phone held sideways, the waveform and the transport controls SHALL be side by side. Small portrait phones SHALL use tighter spacing.

#### Scenario: Phone held sideways
- **WHEN** a track is active on a 667 by 320 or 844 by 390 pixel screen, with or without the tuner open and with or without the speed or balance control open
- **THEN** the header and the whole player block are visible and do not overlap

#### Scenario: Turning back to portrait
- **WHEN** the user rotates the phone while a track plays
- **THEN** the layout changes and the track keeps playing

### Requirement: Player screen makes room for the tuner
The player screen SHALL offer the tuner in the same panel as the other screens (see `tuner/overlay`), so a user can check pitch without leaving the player.
While it is open, the screen SHALL make room for the panel instead of being covered: from the bottom in portrait and from the right in landscape. The header and the player block SHALL stay fully visible and usable.

#### Scenario: Opening the tuner in portrait
- **WHEN** a user opens the tuner on the player screen in portrait
- **THEN** the player block moves up with the panel and the track list gets shorter

#### Scenario: Opening the tuner in landscape
- **WHEN** a user opens the tuner on the player screen in landscape
- **THEN** the screen gets narrower, and the player block and the ends of the waveform stay visible beside the panel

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
- **THEN** the track list gets its height back

## MODIFIED Requirements

### Requirement: Player screen layout
The player screen SHALL present the playlist inline, always visible, without requiring the user to open a separate view, dialog, or panel to see or manage it.
The screen SHALL be laid out as a fixed vertical stack sized to the visible viewport (minus the app's bottom tab bar and an open tuner panel), with three regions top to bottom: a header showing the screen title "Player", the track count, an Edit button (when there are tracks) and an add-files control; the scrollable list of tracks; and the player block containing the track name, waveform, minimap scrubber, transport controls, and playback adjustments.
Only the track list SHALL scroll. The header and the player block SHALL keep their positions as the list scrolls, and the screen as a whole SHALL NOT scroll.
The title SHALL match the size and position of the title on the Tags screen.
The player block SHALL be a single raised panel and SHALL sit at the bottom of the screen, directly above the tab bar or a tuner panel open there, so the transport controls fall within comfortable thumb reach.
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

## REMOVED Requirements

### Requirement: In-page tuner access
**Reason**: The tuner no longer floats over the player controls.
**Migration**: See "Player screen makes room for the tuner".

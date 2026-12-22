## Purpose

Lets a user keep a list of local audio recordings that persists across sessions, and choose, order, remove and advance through them.

## Requirements

### Requirement: Adding tracks to the playlist
The player screen SHALL let the user add one or more audio files to a persisted playlist, via a file picker supporting multiple selection and via dragging one or more files onto the playlist track-list region of the player screen.
Adding tracks SHALL append them to the existing playlist rather than replacing it.

#### Scenario: Adding multiple files via the picker at once
- **WHEN** a user selects multiple audio files through the file picker in a single action
- **THEN** all selected files are added to the playlist

#### Scenario: Adding files via drag-and-drop onto the list
- **WHEN** a user drags one or more audio files onto the playlist track-list region and drops them
- **THEN** all dropped files are added to the playlist the same as if chosen via the picker

#### Scenario: Adding tracks does not disturb playback or the existing playlist
- **WHEN** a track is already loaded and playing, and the user adds more files
- **THEN** playback of the currently active track continues uninterrupted, and the new files are appended to the end of the playlist

### Requirement: Playlist row display
Each track SHALL be shown by its file name without the extension.
The current track SHALL be marked with a small level-meter icon that moves while the track plays and is still while it is paused or when the user prefers reduced motion.

#### Scenario: File extension is hidden
- **WHEN** the playlist contains the file "Sweet Adeline - Lead.mp3"
- **THEN** its row and the player block show "Sweet Adeline - Lead"

#### Scenario: Current track is marked
- **WHEN** the current track is playing and the user pauses it
- **THEN** its level-meter icon stays in place and stops moving

### Requirement: Editing the playlist
While the playlist has tracks, the header SHALL show an Edit button. Activating it SHALL show a drag handle and a remove button on every track and change the button to Done; activating Done SHALL hide them again.
Outside of editing, neither control SHALL be shown.

#### Scenario: Entering and leaving editing
- **WHEN** a user activates Edit, then Done
- **THEN** the drag handles and remove buttons appear, then disappear

#### Scenario: Removing every track ends editing
- **WHEN** a user removes the last track while editing
- **THEN** editing ends, and tracks added afterward show no handles or remove buttons

### Requirement: Playlist persistence across sessions
The system SHALL persist the playlist — each track's audio file and its position in the playlist order — and SHALL restore it the next time the player screen is opened, including after a fresh page load.
The system SHALL also persist a single global mono setting shared across all tracks.
Playback position, balance, and speed SHALL NOT be persisted for any track: every track SHALL begin at position zero, centered balance, and normal (1x) speed whenever it is selected, including when the playlist is restored.
The playlist SHALL NOT be automatically pruned or evicted to free storage space. If storage capacity is exceeded while adding tracks, the system SHALL show a clear message rather than silently discarding an existing or newly added track.
Failure to persist or restore (including lack of storage support) SHALL be handled silently, falling back to an empty playlist with no error shown and no other functionality affected.

#### Scenario: Reopening the player restores the playlist
- **WHEN** a user leaves the player screen with tracks in the playlist, then returns later (including a fresh page load)
- **THEN** the playlist reappears in the same order, and the global mono setting is as it was left

#### Scenario: Adding tracks updates what is persisted
- **WHEN** a user adds new tracks to the playlist
- **THEN** the persisted playlist includes the new tracks going forward

#### Scenario: Storage capacity exceeded while adding tracks
- **WHEN** the device's storage capacity is exceeded while adding one or more tracks
- **THEN** a clear message is shown, and any tracks that already fit remain in the playlist unaffected

#### Scenario: Storage unavailable
- **WHEN** the system cannot persist or restore the playlist (storage unsupported or similar)
- **THEN** the player still functions normally for the current session, showing an empty playlist on the next visit instead of erroring

### Requirement: Selecting a track from the playlist
Tapping a track in the playlist SHALL load it — resetting balance to centered, speed to 1x, and position to zero, and applying the player's current global mono setting — and SHALL immediately begin playback without requiring a separate play action.

#### Scenario: Selecting a track autoplays it
- **WHEN** a user taps a track in the playlist
- **THEN** the track loads at position zero, with centered balance and normal speed, and starts playing immediately

#### Scenario: Selecting a different track stops the previous one
- **WHEN** a track is playing and the user selects a different track
- **THEN** the previous track stops, and the newly selected track loads and begins playing per the above

### Requirement: Reordering the playlist
While editing, the playlist SHALL provide a drag handle on each track that lets the user reorder tracks via a pointer-based drag gesture, usable with both touch and mouse input.
The resulting order SHALL be persisted.

#### Scenario: Reordering via drag handle
- **WHEN** a user, while editing, drags a track's handle to a new position in the list
- **THEN** the track moves to that position, and the list reflects the new order immediately

#### Scenario: Reordering persists across sessions
- **WHEN** a user reopens the player after reordering the playlist
- **THEN** the playlist appears in the last-set order

### Requirement: Removing a track from the playlist
The playlist SHALL let the user remove a track via a swipe gesture at any time, or via its remove button while editing, without requiring a confirmation step.
Removing a track SHALL delete its cached audio data from storage.

#### Scenario: Removing via swipe
- **WHEN** a user swipes a track in the playlist
- **THEN** the track is removed immediately, with no confirmation prompt

#### Scenario: Removing via the remove button
- **WHEN** a user activates a track's remove button while editing
- **THEN** the track is removed immediately, with no confirmation prompt

#### Scenario: Removing the currently active track while others remain
- **WHEN** a user removes the track that is currently loaded and playing, and at least one other track remains in the playlist
- **THEN** playback of the removed track stops, and the first remaining track becomes active (loaded, paused), per the "Always an active track" requirement

#### Scenario: Removing the last remaining track
- **WHEN** a user removes the track that is currently loaded and playing, and no other tracks remain in the playlist
- **THEN** playback stops and the player returns to its empty (no track active) state

### Requirement: Always an active track when the playlist is non-empty
Whenever the playlist contains at least one track, exactly one of them SHALL be the active track — the player SHALL NOT show an empty (no track selected) state while tracks exist.
If no active track is established by an explicit user selection, the player SHALL fall back to the first track in playlist order, loaded but paused (not autoplaying, since no user gesture selected it).
This fallback SHALL apply when the playlist is restored on a fresh page load with no valid persisted active track, when tracks are added to a playlist that had none active, and when the active track is removed while others remain.

#### Scenario: Restoring a playlist with no valid active track
- **WHEN** the player screen opens and the persisted playlist is non-empty but has no active track (or its persisted active track no longer exists)
- **THEN** the first track in playlist order loads as the active track, paused

#### Scenario: Adding the first tracks to an empty playlist
- **WHEN** a user adds one or more tracks while the playlist was previously empty
- **THEN** the first of the newly added tracks becomes the active track, loaded and paused

### Requirement: Jumping between playlist tracks
The player SHALL provide a "next track" control that loads the next track in playlist order after the currently active one, if a next track exists, preserving whatever play/pause state was already in effect (continuing to play if playback was already playing, remaining paused if it was paused).
The player SHALL provide a "previous track" control with two-step behavior: if the current playback position is more than a few seconds past the start, activating it SHALL restart the active track from position zero without switching tracks; if the current position is already at or near the start, activating it SHALL instead load the previous track in playlist order, if one exists, likewise preserving whatever play/pause state was already in effect.
Activating the previous-track control while at or near the start of the first track in the playlist (no earlier track to fall back to) SHALL simply restart the active track from zero.
Activating the next-track control while the active track is the last one in the playlist SHALL jump the active track to its own end, mirroring the previous-track control's fallback of acting on the current track when there is nowhere else to go.

#### Scenario: Jumping to the next track while playing
- **WHEN** a user activates the next-track control while a track other than the last one is active and playback is currently playing
- **THEN** the next track in playlist order loads and continues playing immediately

#### Scenario: Jumping to the next track while paused
- **WHEN** a user activates the next-track control while a track other than the last one is active and playback is currently paused
- **THEN** the next track in playlist order loads at its start, remaining paused

#### Scenario: Next-track control at the end of the playlist
- **WHEN** a user activates the next-track control while the last track in the playlist is active
- **THEN** the active track jumps to its own end rather than switching tracks, since there is no next track

#### Scenario: Jumping backward restarts the current track first
- **WHEN** a user activates the previous-track control while more than a few seconds into the active track
- **THEN** the active track's position jumps back to zero, without switching tracks

#### Scenario: Jumping backward again moves to the previous track while playing
- **WHEN** a user activates the previous-track control again while already at or near the start of the active track, and playback is currently playing
- **THEN** the previous track in playlist order loads and continues playing immediately

#### Scenario: Jumping backward again moves to the previous track while paused
- **WHEN** a user activates the previous-track control again while already at or near the start of the active track, and playback is currently paused
- **THEN** the previous track in playlist order loads at its start, remaining paused

#### Scenario: Previous-track control at the start of the playlist
- **WHEN** a user activates the previous-track control while at or near the start of the first track in the playlist
- **THEN** the active track simply restarts from zero, since there is no earlier track to move to

### Requirement: Auto-advance to the next track at the end of playback
When the active track reaches the end of its duration while playing (not via a manual skip or scrub), the player SHALL automatically load and begin playing the next track in playlist order, if one exists.
If the active track is the last one in the playlist, reaching its end SHALL simply stop playback there, leaving that track as the active (but no longer playing) track.

#### Scenario: Track ends with a next track available
- **WHEN** the active track reaches the end of its duration while playing, and a next track exists in the playlist
- **THEN** the next track loads and begins playing automatically, without user action

#### Scenario: Last track in the playlist ends
- **WHEN** the active track reaches the end of its duration while playing, and it is the last track in the playlist
- **THEN** playback simply stops at the end of that track, which remains the active track

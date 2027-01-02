## Purpose

Lets a user play the active track with transport controls, speed, mono and left/right balance adjustments, so they can practice singing along with it. Also covers the Player screen's layout, tuner access and wake lock.

## Requirements

### Requirement: Playback transport controls
Once a file is loaded, the player SHALL provide play/pause, skip back 10 seconds, skip forward 10 seconds, and a scrubbable position control showing playback position and total duration.
The scrubbable position control SHALL be the full-track minimap scrubber (see the "Full-track minimap scrubber" requirement in `player/waveform`); the player SHALL NOT also present a separate plain range-slider timeline for the same purpose.
Skipping SHALL clamp to the start and end of the track rather than erroring or wrapping.

#### Scenario: Play and pause
- **WHEN** a user taps play on a loaded, paused file
- **THEN** playback starts from the current position, and tapping again pauses it at that position

#### Scenario: Skip forward near the end of the track
- **WHEN** a user taps skip-forward-10-seconds with less than 10 seconds remaining in the track
- **THEN** playback position moves to the end of the track rather than past it

#### Scenario: Skip back near the start of the track
- **WHEN** a user taps skip-back-10-seconds with less than 10 seconds elapsed
- **THEN** playback position moves to the start of the track rather than before it

#### Scenario: Scrubbing to a new position
- **WHEN** a user scrubs the minimap scrubber to a new position
- **THEN** playback position updates to that point, and playback continues from there if it was already playing

### Requirement: Adjustment buttons
The player SHALL show Speed, Balance and Mono as a row of three buttons below the transport controls.
The Speed button SHALL show the current speed, the Balance button SHALL show the current balance percentage and side whenever it is not centered, and the Mono button SHALL show when mono is on. A button whose setting differs from its default SHALL be visually highlighted.
Activating Speed or Balance SHALL open that setting's control in place above the buttons, closing the other if open; activating it again SHALL close it. Activating Mono SHALL toggle mono directly.

#### Scenario: Opening a control
- **WHEN** a user activates the Speed button while the balance control is open
- **THEN** the speed control replaces the balance control, without covering the transport controls

#### Scenario: Closing a control
- **WHEN** a user activates the Balance button while the balance control is open
- **THEN** the balance control closes and the balance keeps its value

#### Scenario: Values stay visible while closed
- **WHEN** the speed is 0.75 and no control is open
- **THEN** the Speed button shows 0.75x and is highlighted

### Requirement: Left/right balance adjustment
The player SHALL provide a slider that adjusts the relative volume of the currently active track's own left and right channels during playback.
At the centered position, both channels play at their original volume.
Moving the slider toward one side SHALL fade down the opposite channel's volume, so that at a full-left or full-right position only that channel's content is audible.
The slider SHALL NOT move or swap which output speaker each channel plays through.
The slider SHALL default to centered whenever a track is selected, including switching between playlist tracks — balance is not remembered per track.
While the balance control is open, the player SHALL display the current balance as a percentage next to the slider, indicating which side it favors (or that it is centered), updating as the slider moves.
Double-tapping (touch) or double-clicking (mouse) the slider SHALL reset the balance to centered.

#### Scenario: Adjusting balance during playback
- **WHEN** a user moves the balance slider while a track is playing
- **THEN** the volume of each channel changes immediately to match the slider position

#### Scenario: Isolating a single channel at a balance extreme
- **WHEN** a user moves the balance slider to its full-left or full-right position
- **THEN** only that side's channel content is audible, with the opposite channel faded to silent

#### Scenario: Balance persists across pause and resume
- **WHEN** a user sets a non-centered balance, pauses, then resumes playback
- **THEN** playback resumes at the previously set balance

#### Scenario: Percentage readout reflects slider position
- **WHEN** a user moves the balance slider to a non-centered position
- **THEN** the displayed percentage updates to show how far left or right the balance is set, and shows the balance as centered when the slider is at its midpoint

#### Scenario: Resetting balance with a double-tap
- **WHEN** a user double-taps or double-clicks the balance slider while it is set away from center
- **THEN** the balance immediately returns to centered, and the percentage readout updates to reflect that

#### Scenario: Switching tracks resets balance to centered
- **WHEN** a user selects a different track in the playlist
- **THEN** the balance slider resets to centered, regardless of what it was set to for the previously active track

### Requirement: Mono output switch
The player SHALL provide a switch that, when enabled, combines the balance-adjusted left and right channels of the currently active track into a single signal and plays that same signal on both output channels.
The switch SHALL apply on top of whatever mix the balance slider currently produces, not the track's raw unweighted channels.
The switch SHALL be a single setting shared across the whole player, independent of which playlist track is currently active: it SHALL NOT reset or change when switching tracks, and SHALL default to off only the first time the player is used.

#### Scenario: Enabling mono during playback
- **WHEN** a user enables the mono switch while a track is playing
- **THEN** both output channels immediately carry the same combined signal

#### Scenario: Mono combines with the current balance setting
- **WHEN** the mono switch is enabled and the balance slider is set toward one side
- **THEN** the combined output reflects that balance-weighted mix, not an equal blend of both channels

#### Scenario: Disabling mono restores stereo output
- **WHEN** a user disables the mono switch
- **THEN** the left and right output channels separate again according to the current balance slider position

#### Scenario: Switching tracks does not change the mono setting
- **WHEN** a user switches from one playlist track to another
- **THEN** the mono switch stays exactly as it was, regardless of which track is now active

### Requirement: Playback speed control
Once a track is loaded, the speed control SHALL provide "decrease speed" and "increase speed" buttons that step between the fixed values 0.5, 0.75, 0.9, 1, 1.25, 1.5, and 2 (each a multiple of the track's normal speed), moving to the adjacent value in that list.
The player SHALL display the current speed value next to those buttons.
The player SHALL NOT provide a dropdown or other picker for selecting the speed; the stepper buttons are the only speed control.
The decrease-speed button SHALL have no effect when the speed is already at the lowest offered value (0.5), and the increase-speed button SHALL have no effect when the speed is already at the highest offered value (2) — neither button SHALL wrap around to the opposite end of the list.
Stepping to a value SHALL apply it to playback immediately, whether the track is currently playing or paused, and SHALL NOT change the current playback position.
The system SHALL preserve the pitch of the audio at every speed, so slowing down or speeding up does not raise or lower the pitch of the recording.
The speed control SHALL default to 1 (normal speed) whenever a track is selected, including switching between playlist tracks — speed is not remembered per track.

#### Scenario: Changing speed during playback
- **WHEN** a user steps the speed to a different value while a track is playing
- **THEN** playback continues from the same position at the newly selected speed

#### Scenario: Changing speed while paused
- **WHEN** a user steps the speed to a different value while a track is paused
- **THEN** the paused position is unchanged, and playback uses the newly selected speed once resumed

#### Scenario: Pitch stays constant across speeds
- **WHEN** a user sets a speed other than 1
- **THEN** the audio plays faster or slower without shifting the pitch of the recording

#### Scenario: Speed persists across pause and resume
- **WHEN** a user sets a non-default speed, pauses, then resumes playback
- **THEN** playback resumes at the previously selected speed

#### Scenario: Switching tracks resets speed to normal
- **WHEN** a user selects a different track in the playlist
- **THEN** the speed control resets to 1x, regardless of what it was set to for the previously active track

#### Scenario: Stepping speed down
- **WHEN** a user activates the decrease-speed button while the current speed is not already the lowest offered value
- **THEN** the speed moves to the next lower value in the fixed list and applies immediately, and the displayed speed value updates

#### Scenario: Stepping speed up
- **WHEN** a user activates the increase-speed button while the current speed is not already the highest offered value
- **THEN** the speed moves to the next higher value in the fixed list and applies immediately, and the displayed speed value updates

#### Scenario: Decrease button at the lowest speed
- **WHEN** a user activates the decrease-speed button while the speed is already at the lowest offered value
- **THEN** the speed is unchanged

#### Scenario: Increase button at the highest speed
- **WHEN** a user activates the increase-speed button while the speed is already at the highest offered value
- **THEN** the speed is unchanged

### Requirement: Screen wake lock during playback
While the loaded file is playing, the system SHALL request a screen wake lock to prevent the device display from dimming or locking.
The wake lock SHALL be released when playback is paused or stopped, when the player screen is left, or when the platform revokes it while backgrounded — re-requesting it if the user returns to the foreground with playback still active.
Failure to acquire the wake lock (including lack of platform support) SHALL be handled silently, with no error shown and no other functionality affected.

#### Scenario: Wake lock acquired on play
- **WHEN** a user starts playback
- **THEN** the system requests a screen wake lock

#### Scenario: Wake lock released on pause
- **WHEN** a user pauses playback
- **THEN** the held wake lock is released

#### Scenario: Wake lock released when leaving the player screen
- **WHEN** the user navigates away from the player screen while a file is playing
- **THEN** the held wake lock is released

#### Scenario: Unsupported browser is unaffected
- **WHEN** the Screen Wake Lock API is not available in the current browser
- **THEN** playback works normally with no error or change in behavior other than the screen following its normal timeout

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

### Requirement: Pitch pipe pill beside the controls
The player screen SHALL offer the pitch pipe through the floating button (see `tuner/overlay`), with the same look and size in portrait and landscape. The button SHALL NOT cover the header or any control of the player block. Where it floats over the track list, the end of the list SHALL be scrollable clear of it.

#### Scenario: Portrait
- **WHEN** a track is active on a 390 by 844 or 320 by 568 pixel screen
- **THEN** the button floats just above the player block at the right edge of the screen

#### Scenario: Speed or balance control is opened
- **WHEN** a user opens the speed or balance control in portrait
- **THEN** the button moves up with the top of the player block and covers none of its controls

#### Scenario: Phone held sideways
- **WHEN** a track is active on a 568 by 320, 667 by 320 or 844 by 390 pixel screen, with or without the speed or balance control open
- **THEN** the button is in the bottom right corner above the tab bar, looks as it does in portrait, and covers neither the header nor a control

#### Scenario: End of the track list
- **WHEN** a user scrolls to the end of a long track list in portrait
- **THEN** the last track is fully visible above the button

#### Scenario: Install banner
- **WHEN** a message or banner is shown above the tab bar in portrait
- **THEN** the player block sits above it and the button above the block, so the adjustments and the button can be used

### Requirement: Pitch pipe pill is hidden while editing the playlist
While the playlist is being edited, the floating button SHALL be hidden, so it covers no remove button. A pitch pipe that is already open SHALL stay open.

#### Scenario: Entering and leaving editing
- **WHEN** a user activates Edit, then Done
- **THEN** the button disappears, and then returns to the same place

#### Scenario: Removing every track while editing
- **WHEN** a user removes the last track while editing
- **THEN** editing ends and the button is shown above the tab bar

#### Scenario: Pitch pipe is open
- **WHEN** a user activates Edit while the pitch pipe is open
- **THEN** the pitch pipe stays open, and the button does not appear when it is closed until editing ends

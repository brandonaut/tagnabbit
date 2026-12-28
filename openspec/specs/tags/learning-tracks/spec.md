# tags/learning-tracks Specification

## Purpose

Lets a singer listen to a tag's learning tracks, as a full mix or part by part, while reading its sheet music, including offline once a track has been played.

## Requirements

### Requirement: Choosing a track
The player SHALL offer a button for each playable track, with the current one marked, in this order: Full mix, Tenor, Lead, Bari, Bass, then Other 1 to Other 4. Every tag SHALL start on the full mix, or on the first track in that order when it has none.

#### Scenario: Tag with all parts
- **WHEN** a user opens the player on a tag with a full mix and four parts
- **THEN** five buttons are shown and Full mix is marked as current

#### Scenario: No full mix
- **WHEN** a tag has the four parts but no full mix
- **THEN** Tenor is the current track

#### Scenario: Previous tag used another part
- **WHEN** a user listened to Bass on one tag and opens another
- **THEN** the other tag starts on its full mix

### Requirement: Playing a track
The player SHALL have a play and pause button, buttons that move 5 seconds back and forward, a slider for the position, and the elapsed and total time. A track SHALL be downloaded only once the user plays or chooses it. At its end a track SHALL stop and return to the start.

#### Scenario: First play
- **WHEN** the user presses play on a track that hasn't been downloaded
- **THEN** a loading state is shown and the track then plays without another press

#### Scenario: Skipping near the ends
- **WHEN** the user skips back 2 seconds into a track
- **THEN** playback continues from the start

#### Scenario: End of the track
- **WHEN** a track reaches its end
- **THEN** it stops, the position returns to the start, and no other track begins

### Requirement: Switching tracks
Choosing another track SHALL keep the position when both tracks have the same length, to within a tenth of a second, and SHALL otherwise start the new track from the beginning. It SHALL keep playing if a track was playing, stay paused if one was paused, and start playing if nothing has been played on this tag yet. The previous track SHALL keep playing until the new one is ready.

#### Scenario: Same length while playing
- **WHEN** a user is 8 seconds into Lead and chooses Bass, which has the same length
- **THEN** Lead plays until Bass is ready, and Bass continues from the position reached

#### Scenario: Different length
- **WHEN** a user is 8 seconds into a 17.5 second full mix and chooses Lead, which is 18.7 seconds long
- **THEN** Lead starts from the beginning

#### Scenario: Paused
- **WHEN** a track is paused and the user chooses another of the same length
- **THEN** the new track is selected at the same position and stays paused

#### Scenario: Choosing twice quickly
- **WHEN** the user chooses Bari and then Bass before Bari has loaded
- **THEN** only Bass plays

### Requirement: Playback speed
A speed button SHALL step through 1x, 0.9x, 0.75x and 0.5x and back to 1x, without changing the pitch. The speed SHALL apply to every track of the tag and SHALL return to 1x on another tag.

#### Scenario: Slowing down
- **WHEN** the user sets the speed to 0.75x and switches from Lead to Bass
- **THEN** Bass plays at 0.75x at its normal pitch

#### Scenario: Opening another tag
- **WHEN** the speed is 0.75x and the user opens another tag
- **THEN** its speed is 1x

### Requirement: Mono
A Mono button SHALL play both channels in both ears while on, and SHALL show whether it is on. The choice SHALL be remembered between tags and across reloads, and SHALL default to off. It SHALL be independent of the Player screen's mono switch.

#### Scenario: Stereo track with one earbud
- **WHEN** Mono is on and a track has one part on the left and the others on the right
- **THEN** all voices are heard in each ear

#### Scenario: Remembered
- **WHEN** the user turns Mono on, closes the app, and later plays a track on another tag
- **THEN** Mono is on

### Requirement: MIDI tracks
MIDI files SHALL be offered and controlled like any other track, played with a built-in tone at the pitches, timing and tempo in the file. Percussion SHALL be left out.

#### Scenario: MIDI-only tag
- **WHEN** a user plays a tag whose only track is a MIDI file
- **THEN** its notes sound, and the slider, skips, speed and mono work

#### Scenario: Tempo changes
- **WHEN** a MIDI file slows down partway through
- **THEN** playback slows down at the same place and the total time accounts for it

#### Scenario: File can't be read
- **WHEN** a MIDI file is damaged or of an unsupported kind
- **THEN** it is handled as a track that can't be played

### Requirement: Tracks that can't be played
Files in a format the app doesn't play, such as WMA, SHALL NOT get a track button. The player SHALL name each one, say that it can't be played, and link to the file. If a listed track turns out to be unplayable, the player SHALL show the same message and link.

#### Scenario: WMA only
- **WHEN** a user opens the player on a tag whose only track is a WMA file
- **THEN** a message explains that it can't be played here and offers the download, and there are no playback controls

#### Scenario: Format unsupported by this browser
- **WHEN** a downloaded track can't be decoded by the browser
- **THEN** the message and download link are shown, and other tracks can still be chosen

### Requirement: Download failures
If a track can't be downloaded, the player SHALL say so and let the user try again. A track that was already playing SHALL keep playing and stay the current track. A failed download SHALL NOT be stored.

#### Scenario: Offline
- **WHEN** the device is offline and the user plays a track that isn't stored
- **THEN** an error is shown, and pressing play again retries

#### Scenario: Failure while switching
- **WHEN** Lead is playing and Bass fails to download
- **THEN** Lead keeps playing as the current track and an error names Bass

### Requirement: Played tracks work offline
Downloaded tracks SHALL be stored and played from storage afterwards, up to 50 MB in total, separately from sheet music. When space is needed, the least recently played SHALL be removed first, and tracks of favorites SHALL never be removed. Playback SHALL still work when storage is unavailable.

#### Scenario: Replaying offline
- **WHEN** a user has played a track, goes offline and plays it again
- **THEN** it plays

#### Scenario: Storage is full
- **WHEN** storing a track would exceed the limit
- **THEN** the least recently played tracks that don't belong to favorites are removed until it fits

### Requirement: Leaving the tag stops playback
Leaving the tag page SHALL stop its track and any download in progress. Sending the app to the background SHALL NOT itself stop a track.

#### Scenario: Going back to the list
- **WHEN** a track is playing and the user goes back to the Tags screen
- **THEN** the sound stops at once

#### Scenario: Leaving while loading
- **WHEN** the user leaves the tag before a requested track has loaded
- **THEN** it never starts to play

### Requirement: Screen stays on during playback
The system SHALL request a screen wake lock while a track is playing, even on a tag without sheet music, and SHALL handle a failed request silently.

#### Scenario: Tag without sheet music
- **WHEN** a track plays on a tag without sheet music
- **THEN** the screen doesn't dim, and it can dim again once the track is paused

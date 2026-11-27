## Purpose

Shows the active track's audio as a panning waveform and a full-track minimap, which the user can use to see, seek through and toggle playback.

## Requirements

### Requirement: Panning waveform display
Once a file is loaded, the player SHALL display a waveform of the file's audio above the minimap scrubber, panning horizontally as playback position advances so the waveform content stays aligned with a playhead marker.
The playhead SHALL remain centered while the current position is in the middle of the track, and SHALL move toward the left edge of the display as the position approaches the start of the track and toward the right edge as it approaches the end, so the display never shows empty space beyond the track's actual start or end.
The waveform SHALL represent a mono downmix of the file's audio content.
While the waveform is being computed for a newly loaded file, the player SHALL show a lightweight placeholder in its place, and playback, the minimap scrubber, and other transport controls SHALL remain usable during that computation.
If waveform computation fails (including unsupported audio formats), the player SHALL continue to function normally without a waveform, with no error shown to the user.

#### Scenario: Waveform appears after loading a file
- **WHEN** a user loads an audio file
- **THEN** the player shows a placeholder above the minimap scrubber, then replaces it with the file's waveform once computed

#### Scenario: Playback and transport remain usable while the waveform computes
- **WHEN** a user starts playback or uses the minimap scrubber while the waveform placeholder is still showing
- **THEN** playback and the minimap scrubber respond normally, unaffected by the waveform still being computed

#### Scenario: Waveform pans with playback
- **WHEN** a file is playing and the current position is in the middle of the track
- **THEN** the waveform pans horizontally beneath a centered playhead to track the current playback position

#### Scenario: Playhead reaches the edges near the start and end of the track
- **WHEN** the current position is at or close to the very start or very end of the track
- **THEN** the playhead moves toward the corresponding edge of the display (left at the start, right at the end) instead of remaining centered, and no empty space is shown beyond the track's actual content

#### Scenario: Waveform reflects a new file
- **WHEN** a user loads a different file while a waveform is already displayed
- **THEN** the displayed waveform is replaced by the placeholder and then the new file's waveform, matching the newly loaded audio

#### Scenario: Waveform computation fails silently
- **WHEN** the player cannot compute a waveform for the loaded file
- **THEN** the player continues to function normally for playback and scrubbing, with no waveform shown and no error displayed

### Requirement: Waveform drag-to-scrub
The waveform SHALL support its own drag gesture, independent of the minimap scrubber, that scrubs playback position as the user drags.
A press-and-release on the waveform SHALL only be treated as a drag once the pointer has moved beyond a small movement threshold; a press-and-release that never crosses that threshold is a tap, governed by the waveform tap-to-toggle requirement instead, and SHALL NOT scrub position.
Dragging the waveform SHALL update playback position live as the drag moves, and SHALL leave the waveform reflecting the dragged position until the drag ends.
Dragging SHALL NOT itself start or stop playback: if playback was paused when the drag starts, it SHALL remain paused (silently) throughout and after the drag; if it was already playing, it SHALL continue playing at the newly dragged position.
Scrubbing via the waveform SHALL update the same playback position used by the minimap scrubber, so the two controls never disagree about the current position.

#### Scenario: Dragging the waveform scrubs playback
- **WHEN** a user drags on the waveform
- **THEN** playback position updates live to follow the drag, and the minimap scrubber reflects the same position

#### Scenario: Dragging while paused stays silent
- **WHEN** a user drags on the waveform while playback is paused
- **THEN** the position updates to follow the drag, but no sound is produced, and the file remains paused after the drag ends

#### Scenario: Dragging while playing continues playing at the new position
- **WHEN** a user drags on the waveform while playback is playing
- **THEN** playback continues, audibly following the dragged position, and is still playing once the drag ends

#### Scenario: Waveform scrubbing is independent of the minimap scrubber
- **WHEN** a user drags the waveform
- **THEN** the minimap scrubber's own tap/drag behavior is unaffected and remains available for jumping to any point in the track

### Requirement: Waveform tap toggles playback
Tapping the waveform (a press and release that does not cross the drag movement threshold) SHALL toggle play/pause from the current playback position, the same as the main play/pause button, without changing playback position.

#### Scenario: Tapping while paused starts playback
- **WHEN** a user taps the waveform while playback is paused
- **THEN** playback starts from the current position, unchanged by the tap

#### Scenario: Tapping while playing pauses playback
- **WHEN** a user taps the waveform while playback is playing
- **THEN** playback pauses at the current position, unchanged by the tap

#### Scenario: A tap does not scrub position
- **WHEN** a user taps the waveform
- **THEN** playback position is the same immediately before and after the tap

### Requirement: Full-track minimap scrubber
Once a file is loaded, the player SHALL display a minimap scrubber: a compact, full-width visualization of the entire track's audio, positioned below the panning waveform display.
The minimap SHALL represent the whole track's duration across its full width, so any point in the track is directly reachable, and SHALL derive its visualization from the same waveform data already computed for the panning waveform display, without any additional audio decoding.
Tapping or dragging anywhere on the minimap SHALL seek playback to the absolute position corresponding to that horizontal location (left edge = start of track, right edge = end of track), unlike the waveform's relative drag gesture.
Seeking via the minimap SHALL update the same playback position used by the waveform, SHALL apply live while dragging, and SHALL NOT itself start or stop playback: a paused track stays paused (silently), a playing track keeps playing from the new position.
The minimap SHALL show a playhead marker at the current playback position and a window indicator marking the portion of the track currently visible in the panning waveform display, both updating as playback advances.
While the track's waveform data is still being computed, the minimap MAY show a lightweight placeholder, and the rest of the player SHALL remain usable; if waveform computation fails, the minimap MAY be omitted with no error shown, and seeking SHALL remain possible via the keyboard/assistive-technology control below.
The player SHALL provide a keyboard- and assistive-technology-accessible position control (a visually hidden range input covering the minimap area, labelled as the playback position) that seeks to an absolute position, kept in sync with the minimap and the waveform.

#### Scenario: Tapping the minimap jumps to that position
- **WHEN** a user taps the minimap near its right end while playback is early in a long track
- **THEN** playback position jumps to the corresponding point near the end of the track, and the waveform and playhead update to match

#### Scenario: Dragging across the minimap scrubs the whole track
- **WHEN** a user presses on the minimap and drags from one side to the other
- **THEN** playback position follows the drag across the entire track duration, live, ending at the position under the release point

#### Scenario: Minimap seek does not change play/pause state
- **WHEN** a user taps or drags the minimap while playback is paused
- **THEN** the position updates but no sound is produced and the track stays paused; and when done while playing, playback continues from the new position

#### Scenario: Window indicator tracks the visible waveform slice
- **WHEN** a track is playing and the panning waveform display scrolls
- **THEN** the minimap's window indicator moves and/or resizes to mark the portion of the track currently shown in the waveform display

#### Scenario: Playhead reflects current position
- **WHEN** playback advances
- **THEN** the minimap playhead marker moves to stay at the current playback position along the track

#### Scenario: Keyboard seek via the hidden position control
- **WHEN** a user focuses the visually hidden playback-position control and changes its value with the keyboard
- **THEN** playback seeks to the corresponding absolute position, and the minimap playhead and the waveform update to match

#### Scenario: Minimap unavailable when waveform computation fails
- **WHEN** waveform data cannot be computed for the loaded track
- **THEN** the player continues to function, the minimap may be absent with no error shown, and the user can still seek using the keyboard/assistive-technology position control

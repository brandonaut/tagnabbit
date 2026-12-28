# Spec Delta

## ADDED Requirements

### Requirement: Balance slider
While the current track is split, with one part on the left and the others on the right, the player SHALL offer a balance slider with its left end labeled L and its right end labeled R. L SHALL play only the left channel, R only the right, and the middle both equally. The result SHALL be the same in both ears. Changes SHALL apply at once, without interrupting the track.

#### Scenario: Only my part
- **WHEN** a split Lead track plays and the user moves the slider all the way to L
- **THEN** only the lead is heard, in both ears

#### Scenario: Singing along
- **WHEN** the user moves the slider all the way to R
- **THEN** only the other parts are heard, in both ears

#### Scenario: Middle
- **WHEN** the slider is in the middle
- **THEN** the part and the others are heard equally, in both ears

#### Scenario: Screen reader
- **WHEN** a screen reader user moves the slider with the keyboard
- **THEN** the balance is announced, such as "Center" or "50% L"

### Requirement: Slider only on split tracks
The slider SHALL be shown only for split tracks. A track SHALL count as split when its two channels are clearly different, and a full mix or MIDI track SHALL never count as split. Until a track has loaded, no slider SHALL be shown for it. Showing or hiding the slider SHALL NOT change the height of the player.

#### Scenario: Part-predominant track
- **WHEN** the current track has all parts in both channels, with one part louder
- **THEN** no slider is shown

#### Scenario: Wide full mix
- **WHEN** the current track is a full mix whose channels are very different
- **THEN** no slider is shown

#### Scenario: Switching kinds
- **WHEN** the user switches from a full mix to a split Bass track
- **THEN** the slider appears once Bass takes over, and the player keeps its height

### Requirement: Slider position is remembered
The slider position SHALL apply to every split track, and SHALL be remembered between tags and across reloads. It SHALL start in the middle.

#### Scenario: Going through the parts
- **WHEN** the slider is at R on Lead and the user chooses Bass, also a split track
- **THEN** only the parts other than bass are heard

#### Scenario: Full mix in between
- **WHEN** the slider is at R and the user chooses the full mix, then Lead
- **THEN** the full mix plays unchanged, and Lead plays with the slider at R

#### Scenario: Next visit
- **WHEN** the user sets the slider, closes the app and later plays a split track on another tag
- **THEN** the slider is where they left it

### Requirement: Tracks without a slider
Part tracks that aren't split SHALL play the same mix of both channels in both ears. Full mixes SHALL play as recorded.

#### Scenario: Part track with one earbud
- **WHEN** a part-predominant track is recorded with its part towards one side
- **THEN** all of it is heard in each ear

#### Scenario: Stereo full mix
- **WHEN** a full mix is recorded in stereo
- **THEN** it plays in stereo

## MODIFIED Requirements

### Requirement: MIDI tracks
MIDI files SHALL be offered and controlled like any other track, played with a built-in tone at the pitches, timing and tempo in the file. Percussion SHALL be left out.

#### Scenario: MIDI-only tag
- **WHEN** a user plays a tag whose only track is a MIDI file
- **THEN** its notes sound, and the slider for the position, skips and speed work

#### Scenario: Tempo changes
- **WHEN** a MIDI file slows down partway through
- **THEN** playback slows down at the same place and the total time accounts for it

#### Scenario: File can't be read
- **WHEN** a MIDI file is damaged or of an unsupported kind
- **THEN** it is handled as a track that can't be played

## REMOVED Requirements

### Requirement: Mono
**Reason**: Part tracks now always play the same in both ears, and the middle of the balance slider gives the same mix as Mono did.
**Migration**: None needed. The remembered Mono choice is dropped, and the slider starts in the middle.

# tags/track-player Specification

## Purpose

Defines the player on tag pages: the pill that stands for it while closed, how it opens and closes, and how it shares the screen with the sheet music, header, floating button and pitch pipe. What it plays is defined in `tags/learning-tracks` and `tags/videos`.

## Requirements

### Requirement: Player pill on tag pages
A tag page SHALL show a floating split pill in the bottom left corner when the tag has at least one audio file or video, and SHALL NOT show one otherwise. Its left half, with a headphones icon, SHALL open the player. Its right half SHALL play and pause the current track, and SHALL be left out when the tag has no playable track. The player SHALL start closed on every tag. The halves SHALL be visibly divided, each at least 44 by 44 pixels and with its own accessible name.

#### Scenario: Tag with tracks
- **WHEN** a user opens a tag that has a playable track
- **THEN** the pill shows a headphones icon and a play button, and nothing plays or downloads yet

#### Scenario: Tag with nothing to play
- **WHEN** a user opens a tag that has no audio files and no videos
- **THEN** no pill is shown

#### Scenario: Tag with only videos
- **WHEN** a user opens a tag that has videos but no audio files
- **THEN** a round button with a video icon, named "Videos", is shown in place of the pill

#### Scenario: Tag with only unplayable files
- **WHEN** a user opens a tag whose only audio file is a WMA file
- **THEN** a round button with the headphones icon is shown, and the player it opens offers the download

#### Scenario: Tag without sheet music
- **WHEN** a tag has tracks but no sheet music
- **THEN** the pill is shown and works the same way

### Requirement: Opening and closing the player
Activating the left half of the pill SHALL open the full controls in place of the pill, and activating the player's title bar SHALL close them. Opening or closing SHALL NOT interrupt an audio track. Escape SHALL close the open player, unless a menu or dialog is open above it. Focus SHALL move into the player when the user opens it, and return to the pill when the user closes it.

#### Scenario: Opening while playing
- **WHEN** a track is playing and the user opens or closes the player
- **THEN** the track keeps playing

#### Scenario: Keyboard
- **WHEN** a keyboard user opens the player and presses Escape
- **THEN** the player closes and focus is on the control that opened it

### Requirement: Tracks and Videos tabs
When a tag has both audio files and videos, the open player SHALL offer a Tracks tab and a Videos tab, the latter with the number of videos, and SHALL start on Tracks. When it has only one of these, the open player SHALL show it without tabs.

#### Scenario: Both kinds
- **WHEN** a user opens the player on a tag with five tracks and three videos
- **THEN** the Tracks tab is selected and the other tab reads "Videos (3)"

#### Scenario: Only videos
- **WHEN** a user opens the player on a tag with only videos
- **THEN** the videos are listed and there are no tabs

### Requirement: Player leaves room for other controls
The player SHALL NOT cover the header, the pitch pipe's floating button or any message, open or closed, and its contents SHALL scroll if they don't fit. In portrait the open player SHALL span the screen, with the floating button and messages above it. In landscape it SHALL be a card in the bottom left corner, as wide as on a phone held upright, with the floating button and messages beside it. All of its controls SHALL have touch targets of at least 44 by 44 pixels.

#### Scenario: Closed player
- **WHEN** the player is closed on a 320 by 568 pixel screen
- **THEN** the pill and the floating button are in opposite corners at the same height, and don't overlap

#### Scenario: Portrait phone
- **WHEN** the player is open on the Tracks tab on a 390 by 844 pixel screen
- **THEN** all track controls are visible without scrolling, along with the header, the floating button and part of the sheet

#### Scenario: Landscape phone
- **WHEN** the player is open on the Tracks tab on a 667 by 320 pixel screen
- **THEN** all track controls are visible without scrolling, along with the header and the floating button

#### Scenario: Turning the phone
- **WHEN** the user turns the phone from portrait to landscape with the player open
- **THEN** its controls keep the same order and arrangement

#### Scenario: Message in landscape
- **WHEN** a message appears on a 568 by 320 pixel screen while the player is open
- **THEN** the message and the player don't overlap

#### Scenario: Message while closed
- **WHEN** "Link copied" or "Update available" appears on a tag page with the player closed
- **THEN** the message covers neither the pill nor the floating button

#### Scenario: Tag with nine tracks
- **WHEN** the player is open on a tag with nine tracks
- **THEN** every track can be reached and the player still leaves the header and floating button clear

### Requirement: Player pill fades with the header
Tapping the sheet music SHALL fade the pill in place while it hides the header, and bring it back to full strength together with the header, whether or not a track is playing. The faded pill SHALL keep working, and SHALL be shown at full strength while pressed or focused with the keyboard. Tapping the sheet while the player is open SHALL close the player and hide the header. None of this SHALL stop a track.

#### Scenario: Nothing is playing
- **WHEN** no track has been played and the user taps the sheet
- **THEN** the header slides away, and the pill and the floating button fade in place

#### Scenario: Hiding while playing
- **WHEN** a track is playing with the player closed and the user taps the sheet
- **THEN** the track keeps playing and the pill fades

#### Scenario: Using the faded pill
- **WHEN** the user presses pause on the faded pill
- **THEN** the track pauses, and the header stays hidden

#### Scenario: Player is open
- **WHEN** the player is open and the user taps the sheet
- **THEN** the player closes, the header hides, and the pill is shown faded
- **AND** a playing track keeps playing

#### Scenario: Opening with the header hidden
- **WHEN** the user opens the player from the faded pill
- **THEN** the player opens and the header stays hidden

### Requirement: Play button shows the track's state
The pill's play button SHALL show whether the current track is playing, and its progress as a ring once the track has loaded. While the first track loads, it SHALL show a loading state, and pressing it SHALL cancel the download. Its accessible name SHALL include the name of the track.

#### Scenario: Playing
- **WHEN** a track is halfway through with the player closed
- **THEN** the button shows a pause icon inside a half-filled ring

#### Scenario: Nothing loaded
- **WHEN** no track has been played on this tag
- **THEN** the button shows a play icon without a ring, and is announced as "Play Full mix" when the tag has a full mix

#### Scenario: Cancelling
- **WHEN** the user presses play and presses again while the track downloads
- **THEN** the download stops and the play icon returns

### Requirement: Errors open the player
If a track can't be downloaded or played while the player is closed, the player SHALL open and show the message.

#### Scenario: Offline
- **WHEN** the device is offline and the user presses play on the pill for a track that isn't stored
- **THEN** the player opens and says that the track couldn't be downloaded

#### Scenario: Cancelled download
- **WHEN** the user cancels a download from the pill
- **THEN** the player stays closed

### Requirement: Player opens out of its pill
The pill SHALL widen into the player when it opens, and the player SHALL shrink back into the pill when it closes. When the system asks for reduced motion, the player SHALL appear and disappear without motion.

#### Scenario: Opening and closing
- **WHEN** the user opens the player and closes it again, in portrait or landscape
- **THEN** the player grows out of the bottom left corner and shrinks back to the pill

#### Scenario: Closing while still opening
- **WHEN** the user closes the player before it has finished opening
- **THEN** it returns to the pill from the size it had reached, without a jump

#### Scenario: Reduced motion
- **WHEN** the system's reduced-motion setting is on and the user opens or closes the player
- **THEN** the player appears or disappears at once

### Requirement: Player and pitch pipe take turns
Opening the pitch pipe SHALL close an open player, and opening the player SHALL close the pitch pipe. While the pitch pipe is open, the pill SHALL stay visible at full strength and usable in its corner. A playing track SHALL NOT be interrupted.

#### Scenario: Opening the pitch pipe
- **WHEN** a track is playing with the player open and the user opens the pitch pipe
- **THEN** the player closes, the track keeps playing, and it can be paused from the pill

#### Scenario: Pill stays in place
- **WHEN** the player is closed and the user opens the pitch pipe on a 320 by 568, 390 by 844 or 568 by 320 pixel screen
- **THEN** the pill stays where it is and the pitch pipe doesn't cover it

#### Scenario: Opening the player
- **WHEN** the pitch pipe is open and the user opens the player
- **THEN** the pitch pipe closes and its microphone is released

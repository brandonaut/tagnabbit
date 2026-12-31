# tags/track-player Specification

## Purpose

Defines the player bar on tag pages: when it appears, how it opens and closes, and how it shares the screen with the sheet music, header, floating button and pitch pipe. What it plays is defined in `tags/learning-tracks` and `tags/videos`.

## Requirements

### Requirement: Player bar on tag pages
A tag page SHALL show a player bar at the bottom of the screen when the tag has at least one audio file or video, and SHALL NOT show one otherwise. The bar SHALL start closed on every tag. While closed it SHALL show the current track's name, a play or pause button and the playback progress.

#### Scenario: Tag with tracks
- **WHEN** a user opens a tag that has a playable track
- **THEN** the closed bar shows that track's name and a play button, and nothing plays or downloads yet

#### Scenario: Tag with nothing to play
- **WHEN** a user opens a tag that has no audio files and no videos
- **THEN** no bar is shown

#### Scenario: Tag with only videos
- **WHEN** a user opens a tag that has videos but no audio files
- **THEN** the closed bar is labelled "Videos" and has no play button

#### Scenario: Tag without sheet music
- **WHEN** a tag has tracks but no sheet music
- **THEN** the bar is shown and works the same way

### Requirement: Opening and closing the player
Activating the bar SHALL open the full controls above the bottom edge, and activating it again SHALL close them. Opening or closing SHALL NOT interrupt an audio track. Escape SHALL close the open player, unless a menu or dialog is open above it. The control SHALL expose whether the player is open to assistive technology.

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
The player SHALL NOT cover the header, the floating button or any message, open or closed, and its contents SHALL scroll if they don't fit. In portrait it SHALL span the screen, with the floating button and messages above it. In landscape it SHALL be a card in the bottom left corner, as wide as on a phone held upright, with the floating button and messages beside it. All of its controls SHALL have touch targets of at least 44 by 44 pixels.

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

#### Scenario: Tag with nine tracks
- **WHEN** the player is open on a tag with nine tracks
- **THEN** every track can be reached and the player still leaves the header and floating button clear

### Requirement: Player hides with the header
Tapping the sheet music SHALL hide and show a closed bar together with the header. Tapping it while the player is open SHALL close the player and hide it together with the header, and the next tap SHALL show the closed bar and the header. Hiding the player SHALL NOT stop a track, and hiding a closed bar SHALL NOT move the floating button.

#### Scenario: Hiding while playing
- **WHEN** a track is playing with the bar closed and the user taps the sheet
- **THEN** the header and bar slide away, the track keeps playing, and the floating button fades in place

#### Scenario: Player is open
- **WHEN** the player is open and the user taps the sheet
- **THEN** the player closes and hides together with the header
- **AND** a playing track keeps playing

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

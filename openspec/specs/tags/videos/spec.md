# tags/videos Specification

## Purpose

Lets a singer watch the YouTube videos linked to a tag, such as teaching videos and multitracks, without leaving its sheet music.

## Requirements

### Requirement: Video list
The player SHALL list a tag's YouTube videos with a thumbnail, their kind and the performer's name when known. The teaching video SHALL come first, then multitracks, then performances, each in the site's order. A video SHALL be listed once, and entries without a YouTube video SHALL be left out.

#### Scenario: All kinds
- **WHEN** a tag has a performance, a multitrack and a teaching video
- **THEN** they are listed as Teaching video, Multitrack, Performance

#### Scenario: Same video twice
- **WHEN** the site lists the same YouTube video twice for a tag
- **THEN** it appears once and the count includes it once

#### Scenario: Facebook link
- **WHEN** a tag's only video entry is a Facebook link
- **THEN** the tag is treated as having no videos

### Requirement: Playing a video in the app
Choosing a video SHALL play it inside the open player, at least 200 pixels tall, with the list still reachable. Each video SHALL also have a link that opens it on YouTube, for videos that can't be played elsewhere.

#### Scenario: Watching with the sheet
- **WHEN** a user chooses a video in portrait
- **THEN** it plays in the player and part of the sheet music stays visible above it

#### Scenario: Embedding not allowed
- **WHEN** a video's owner doesn't allow it to play in other apps
- **THEN** the user can open it on YouTube from the player

### Requirement: Only one thing plays at a time
Starting a video SHALL pause the track, and starting a track SHALL stop the video. Closing the player, opening the pitch pipe, choosing the Tracks tab or leaving the tag SHALL also stop the video.

#### Scenario: Track, then video
- **WHEN** a track is playing and the user chooses a video
- **THEN** the track pauses at its position

#### Scenario: Closing the player
- **WHEN** a video is playing and the user closes the player
- **THEN** the video stops

### Requirement: YouTube is contacted only on request
The app SHALL NOT contact YouTube until the user shows the video list, which loads thumbnails, and SHALL NOT load YouTube's player until the user chooses a video.

#### Scenario: Listening only
- **WHEN** a user plays tracks on a tag with videos and never opens the Videos tab
- **THEN** nothing is requested from YouTube

#### Scenario: Offline
- **WHEN** the user opens the Videos tab while offline
- **THEN** the videos are listed by kind and performer, with a note that they need a connection

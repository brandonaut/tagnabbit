# app/usage-counts Specification

## Purpose

Shows the maintainer whether the app and its main features are used, through anonymous counts that reveal nothing about which tags a user looks at or searches for.

## Requirements

### Requirement: Main events are counted
The app SHALL count these events: `open-installed` or `open-browser` when the app is opened, `tag-viewed` when a tag's page shows a tag, `track-played` when a tag's learning track starts playing, and `pitch-pipe-opened` when the pitch pipe opens.

#### Scenario: Opening the installed app
- **WHEN** a user opens the app from their home screen
- **THEN** `open-installed` is counted and `open-browser` is not

#### Scenario: Opening in a browser tab
- **WHEN** a user opens the app in a browser tab
- **THEN** `open-browser` is counted and `open-installed` is not

#### Scenario: Opening a tag link
- **WHEN** a user opens the app directly on a tag's link
- **THEN** both the open and `tag-viewed` are counted

#### Scenario: Tag that doesn't exist
- **WHEN** a user opens a link to a tag that can't be found
- **THEN** `tag-viewed` is not counted

#### Scenario: Track that doesn't play
- **WHEN** a user presses play and the track can't be downloaded or played
- **THEN** `track-played` is not counted

#### Scenario: The user's own files
- **WHEN** a user plays an audio file on the Player screen
- **THEN** `track-played` is not counted

### Requirement: Repeats within a visit are counted once
The app SHALL send each event at most once in 8 hours while it stays loaded. An app that is still loaded when the user returns to it after that time SHALL count as opened again.

#### Scenario: Viewing several tags
- **WHEN** a user views five tags in a row
- **THEN** `tag-viewed` is sent once

#### Scenario: Coming back the next day
- **WHEN** a user returns to the app the next day and it is still loaded in the background
- **THEN** the open is sent again

#### Scenario: Coming back after a minute
- **WHEN** a user switches to another app and returns a minute later
- **THEN** the open is not sent again

### Requirement: Only the event name is sent
Each count SHALL contain only the event's name. It SHALL NOT contain a tag, a search, filters, favorites, the page's address or an identifier for the user, and the app SHALL NOT store anything on the device for counting.

#### Scenario: Opening a search link
- **WHEN** a user opens `#/tags?view=all&q=heart`
- **THEN** the request contains neither the search nor the page's address

#### Scenario: Viewing a tag
- **WHEN** a user views tag 1809
- **THEN** the request contains neither the tag's number nor its title

### Requirement: Counting never affects the app
A count that can't be sent SHALL be dropped without a message to the user, and SHALL NOT delay or stop what the user is doing.

#### Scenario: Offline
- **WHEN** a user opens the app and views a tag while offline
- **THEN** both work as usual and no error is shown

#### Scenario: Blocked by the browser
- **WHEN** a content blocker stops the request
- **THEN** the app works as usual and no error is shown

### Requirement: Only the deployed app counts
The app SHALL send counts only when it was built with a GoatCounter site code, which only the deployment provides.

#### Scenario: Development and local preview
- **WHEN** the app runs from the dev server or a local production build
- **THEN** no counts are sent

#### Scenario: Deployment without a site code
- **WHEN** the app is deployed while no site code is configured
- **THEN** the deployment succeeds with a warning, and the app works without sending counts

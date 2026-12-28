# Spec Delta

## ADDED Requirements

### Requirement: Learning tracks filter
The Tags screen SHALL offer a Learning tracks filter in both views, off by default. While on, only tags with at least one audio track in a format the app can play SHALL pass, including MIDI. Videos, including teaching videos, and files the app can't play SHALL NOT count. It SHALL combine with the query, the other filters and Surprise Me.

#### Scenario: Searching with the filter
- **WHEN** a user searches with the filter on
- **THEN** only matching tags with a playable track are listed

#### Scenario: Tags without playable audio
- **WHEN** the filter is on and a matching tag has only a WMA file, or only a teaching video
- **THEN** it is not listed

#### Scenario: Surprise Me
- **WHEN** a user activates Surprise Me with the filter on
- **THEN** every sampled tag has a playable track

#### Scenario: Shared or reloaded URL
- **WHEN** the Tags screen is reloaded, or its URL is opened elsewhere, with the filter on
- **THEN** the filter is still on

### Requirement: Track details for existing users
After an update that adds track details, the app SHALL replace a saved tag list that lacks them, without the user doing anything and without a connection. Favorites saved before the update SHALL work with the Learning tracks filter whenever the tag list includes them. Favorites SHALL NOT be lost.

#### Scenario: First start after updating
- **WHEN** a user with a tag list saved by an older version opens the updated app offline
- **THEN** the filter works and tag pages show the player bar

#### Scenario: Older favorites
- **WHEN** a tag with a playable track was favorited before the update and the user turns the filter on in the Favorites view
- **THEN** that favorite is listed

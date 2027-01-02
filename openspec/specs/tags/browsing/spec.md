# tags/browsing Specification

## Purpose

Lets the user browse, search and filter barbershop tags on one screen, across either the whole catalog or only their favorites.

## Requirements

### Requirement: All and Favorites views
The Tags screen SHALL offer a toggle between an All view and a Favorites view, sharing one search box, one set of filters and one Surprise Me control, and SHALL indicate which view is selected. Both views SHALL offer the same filter choices.

#### Scenario: Switching keeps the search
- **WHEN** a user has a query and filters set and switches views
- **THEN** the query and filters stay as they were and the results come from the newly selected view

### Requirement: All view results
The All view SHALL search the whole tag catalog as the user types, and SHALL list no tags while the search box is empty unless a Surprise Me sample is showing.

#### Scenario: Empty search box
- **WHEN** the All view is selected with an empty search box and no sample
- **THEN** no tags are listed, even if filters are set

### Requirement: Favorites view lists favorites
With an empty search box and no Surprise Me sample, the Favorites view SHALL list every favorite that passes the filters, in ascending tag id order.

#### Scenario: Opening the Favorites view
- **WHEN** a user with saved favorites selects the Favorites view with no query or filters
- **THEN** all of their favorites are listed

#### Scenario: Filtering without a query
- **WHEN** a user sets a filter in the Favorites view with an empty search box
- **THEN** only the favorites passing that filter are listed

### Requirement: Searching favorites
In the Favorites view, a query SHALL match favorites by the same matching, ranking and highlighting rules as the All view, and SHALL list every match with no result limit.

#### Scenario: Query narrows to favorites
- **WHEN** a user types a query in the Favorites view
- **THEN** only favorited tags matching it are listed, with the matched text highlighted

#### Scenario: Many matching favorites
- **WHEN** more than 100 favorites match
- **THEN** all of them are listed

### Requirement: Favorites view works without the catalog
The Favorites view SHALL list, search and filter the saved favorites without waiting for the tag catalog to load.

#### Scenario: Catalog still loading
- **WHEN** the Favorites view is opened before the tag catalog has loaded
- **THEN** the favorites are shown and searchable

#### Scenario: Favorite missing from the catalog
- **WHEN** a favorited tag is not in the cached catalog
- **THEN** it still appears in the Favorites view

### Requirement: Favorites view empty states
The Favorites view SHALL explain why it lists nothing. When a query is entered and nothing is listed, it SHALL offer a "Search all tags" action that switches to the All view with the same query and filters. When the user has favorites, filters are set and nothing is listed, it SHALL mention the filters and offer "Clear filters".

#### Scenario: No favorites saved
- **WHEN** a user with no favorites selects the Favorites view
- **THEN** a hint explains how to favorite a tag, without "Clear filters"

#### Scenario: No favorite matches the query
- **WHEN** a query matches none of the user's favorites
- **THEN** a no-matches message and "Search all tags" are shown

#### Scenario: Filters exclude every favorite
- **WHEN** the search box is empty and the filters exclude every favorite
- **THEN** a message says no favorites match the filters, and "Clear filters" is shown

#### Scenario: Query and filters match no favorite
- **WHEN** a query is entered, filters are set and no favorite is listed
- **THEN** both "Clear filters" and "Search all tags" are shown

### Requirement: Surprise Me samples the selected view
Surprise Me SHALL show a random sample of up to 7 tags that pass the filters, drawn from the selected view. Changing the query, or changing a filter while a query is entered, SHALL replace the sample with normal results. Switching views SHALL discard the sample.

#### Scenario: Sampling favorites
- **WHEN** a user activates Surprise Me in the Favorites view
- **THEN** every sampled tag is one of their favorites

#### Scenario: Switching views after sampling
- **WHEN** a sample is showing and the user switches views
- **THEN** the sample is not carried into the other view

### Requirement: Chosen view is remembered
The system SHALL remember across reloads the view the user last chose with the toggle or "Search all tags", and SHALL use it when the Tags screen is opened without a view named, defaulting to All. Opening a URL that names a view SHALL NOT change the remembered view.

#### Scenario: Returning to the Tags screen
- **WHEN** a user chose Favorites, then later opens the app or taps Tags from another screen
- **THEN** the Favorites view is selected

#### Scenario: First visit
- **WHEN** a user who has never chosen a view opens the Tags screen without one named
- **THEN** the All view is selected

#### Scenario: Opening a link
- **WHEN** a user whose remembered view is Favorites opens a link naming the All view
- **THEN** the All view is shown and the remembered view stays Favorites

### Requirement: Tag number badge in lists
Each listed tag SHALL show its number, prefixed with `#`, as a badge in the same style as on the tag page. Digits that match the search query SHALL be highlighted and SHALL stay readable in both light and dark themes, with a contrast ratio of at least 4.5:1.

#### Scenario: Listed tag
- **WHEN** a tag is listed in either view
- **THEN** its number appears as a tinted badge directly after the last word of its title

#### Scenario: Listed favorite
- **WHEN** a listed tag is a favorite
- **THEN** a heart appears at the right edge of its row, whatever the length of its title

#### Scenario: Searching by number
- **WHEN** a user searches for "18" in dark mode and tag 1809 is listed with its number matched
- **THEN** the digits "18" are highlighted within the badge and are easy to tell apart from the highlight behind them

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
- **THEN** the filter works and tag pages with tracks show the player's pill

#### Scenario: Older favorites
- **WHEN** a tag with a playable track was favorited before the update and the user turns the filter on in the Favorites view
- **THEN** that favorite is listed

### Requirement: Filter card
The Tags screen SHALL offer a filter button beside the search box that opens a card with the Type, Parts and Learning tracks filters. Opening the card SHALL NOT move the results, and a change in it SHALL apply at once and leave it open. Tapping outside the card, pressing Escape or using the filter button again SHALL close it. The button SHALL be disabled until the selected view has its tags.

#### Scenario: Changing a filter
- **WHEN** a user with a query entered opens the card and chooses 5 parts
- **THEN** the results behind the card update and the card stays open

#### Scenario: Closing with the keyboard
- **WHEN** the card is open and the user presses Escape
- **THEN** the card closes, the filters stay as they are and the filter button has the focus

#### Scenario: Tapping outside
- **WHEN** the card is open and the user taps a listed tag
- **THEN** the card closes and the tag is not opened

#### Scenario: Phone held sideways
- **WHEN** the card is opened on a phone in landscape
- **THEN** every control in it can be reached

### Requirement: Active filters are visible
While filters are set, the filter button SHALL show how many, also in its accessible name, and each active filter SHALL be shown as a chip that names it and removes it when activated. Without active filters there SHALL be no count and no space taken by chips.

#### Scenario: Filters set
- **WHEN** 4 parts and Learning tracks are set and the card is closed
- **THEN** the button shows 2, and the chips "4 parts" and "Learning tracks" are shown

#### Scenario: Removing one filter
- **WHEN** the user activates the "4 parts" chip
- **THEN** only the Learning tracks filter remains, in the results, the card and the URL

#### Scenario: Type with a long name
- **WHEN** the type "Female Barbershop (incl. SAI, HI, etc)" is set
- **THEN** its chip says "Female Barbershop", and the card shows the full name

#### Scenario: Opening a link with filters
- **WHEN** a user opens a Tags URL that has filters
- **THEN** the count and the chips show them without opening the card

### Requirement: Clear filters
The filter card SHALL offer "Clear filters", which resets every filter at once and keeps the query and the selected view. It SHALL be disabled while no filter is set.

#### Scenario: Clearing from the card
- **WHEN** a user with a query, a type and Learning tracks set activates "Clear filters" in the Favorites view
- **THEN** no filters are set, and the query and the Favorites view stay

### Requirement: Surprise Me in the title row
Surprise Me SHALL be in the title row of the Tags screen in both views, whether or not a query is entered. It SHALL be disabled until the selected view has its tags, without the layout moving when it becomes available.

#### Scenario: Catalog still loading
- **WHEN** the All view is opened before the tag catalog has loaded
- **THEN** Surprise Me is shown disabled, and becomes usable in the same place once the catalog has loaded

#### Scenario: Small phone
- **WHEN** the Tags screen is shown on a 320px wide screen
- **THEN** the title and Surprise Me are both fully visible and the page doesn't scroll sideways

### Requirement: All view empty states
When a query in the All view matches nothing, the system SHALL say so. If filters are set, the message SHALL mention them and "Clear filters" SHALL be offered.

#### Scenario: No match with filters
- **WHEN** a query matches no tags in the All view while a filter is set
- **THEN** the message says that no tags match with these filters, and "Clear filters" is shown

#### Scenario: No match without filters
- **WHEN** a query matches no tags in the All view and no filters are set
- **THEN** the message says that no tags were found, without "Clear filters"

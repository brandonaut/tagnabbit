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
The Favorites view SHALL explain why it lists nothing. When a query is entered and nothing is listed, it SHALL offer a "Search all tags" action that switches to the All view with the same query and filters.

#### Scenario: No favorites saved
- **WHEN** a user with no favorites selects the Favorites view
- **THEN** a hint explains how to favorite a tag

#### Scenario: No favorite matches the query
- **WHEN** a query matches none of the user's favorites
- **THEN** a no-matches message and "Search all tags" are shown

#### Scenario: Filters exclude every favorite
- **WHEN** the search box is empty and the filters exclude every favorite
- **THEN** a message says no favorites match the filters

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

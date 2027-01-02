# Spec Delta

## ADDED Requirements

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

## MODIFIED Requirements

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

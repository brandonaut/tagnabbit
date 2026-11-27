# Spec Delta

## MODIFIED Requirements

### Requirement: Navigable screens have distinct URLs
The system SHALL expose the tags screen, the player screen, and an individual tag's screen at distinct, directly-loadable URLs.
The tuner is an overlay rather than a screen (see `tuner-overlay`) and SHALL NOT have its own URL.

#### Scenario: Loading the app with no path
- **WHEN** a user opens the app's base URL with no route segment
- **THEN** the system displays the tags screen in the remembered view

#### Scenario: Loading the favorites URL directly
- **WHEN** a user opens the tags URL naming the Favorites view directly (fresh load, not via in-app navigation)
- **THEN** the system displays the Favorites view with the user's currently saved favorites

#### Scenario: Loading the player URL directly
- **WHEN** a user opens the player URL directly (fresh load, not via in-app navigation)
- **THEN** the system displays the player screen in its empty, no-file-loaded state

#### Scenario: Loading a tag URL directly
- **WHEN** a user opens a specific tag's URL directly (fresh load, not via in-app navigation)
- **THEN** the system displays that tag's detail screen

### Requirement: Search query and filters are reflected in the URL
The tags screen's selected view, query text and active filters SHALL be represented in its URL, and SHALL be restored from the URL when that URL is opened.

#### Scenario: Search URL is shareable
- **WHEN** a user performs a search in the All view, copies the current URL, and opens it in a new session
- **THEN** the tags screen shows the All view with the same query text, filters and results, whatever that session's remembered view is

#### Scenario: Refreshing preserves search state
- **WHEN** a user refreshes the page on the tags screen
- **THEN** the view, query text and filters are restored from the URL after reload

#### Scenario: URL without a view
- **WHEN** the tags URL is opened with no view, or an unrecognized one
- **THEN** the remembered view is shown and the URL is updated to name it

### Requirement: Browser back/forward navigates between screens
The system SHALL support the browser's native back and forward navigation across the screens a user has visited (tags, player, tag detail), without requiring the user to use in-app controls.
This includes results that are not derivable from the URL alone, such as a randomly sampled result set — returning to the tags screen SHALL show the exact same results, not a freshly recomputed or re-sampled equivalent. Tags no longer favorited SHALL be left out of Favorites results.

#### Scenario: Back button returns from tag detail to prior search
- **WHEN** a user is viewing results in either view, opens a tag's detail screen, then presses the browser's back button
- **THEN** the system returns to the tags screen showing the same view, query, filters, and results the user had before opening the tag

#### Scenario: Forward button re-enters a screen after going back
- **WHEN** a user has navigated back from a screen using the browser's back button
- **THEN** pressing the browser's forward button returns to that screen

#### Scenario: Back button after a random sample preserves the exact sample
- **WHEN** a user generates a random sample of tags (e.g. via "Surprise Me"), opens one of the sampled tags' detail screen, then presses the browser's back button
- **THEN** the system returns to the tags screen showing the exact same sampled tags, not a newly generated random sample

#### Scenario: An intervening search replaces the restorable state
- **WHEN** a user generates a random sample, then performs a new typed search before opening any tag
- **THEN** navigating back after later opening a tag from that new search shows the new search's results, not the earlier random sample

#### Scenario: Unfavoriting before going back
- **WHEN** a user opens a tag from the Favorites view, removes it from favorites, then goes back
- **THEN** that tag is no longer listed

#### Scenario: Back does not step through views
- **WHEN** a user switches views several times and then presses the browser's back button once
- **THEN** the browser leaves the tags screen rather than returning to an earlier view

## ADDED Requirements

### Requirement: Old search and favorites URLs redirect
The system SHALL redirect the former search URL to the All view and the former favorites URL to the Favorites view, keeping any query and filters, without adding a browser-history entry.

#### Scenario: Old search link
- **WHEN** a user opens a former search URL with a query and filters
- **THEN** the All view shows that query and those filters

#### Scenario: Old favorites link
- **WHEN** a user opens the former favorites URL
- **THEN** the Favorites view is shown

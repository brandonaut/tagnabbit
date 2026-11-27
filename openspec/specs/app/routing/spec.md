## Purpose

Gives every screen in Tagnabbit (tags, player, an individual tag) its own URL, so results and views can be bookmarked, shared, refreshed, and navigated with the browser's back/forward buttons.

## Requirements

### Requirement: Navigable screens have distinct URLs
The system SHALL expose the tags screen, the player screen, and an individual tag's screen at distinct, directly-loadable URLs.
The tuner is an overlay rather than a screen (see `tuner/overlay`) and SHALL NOT have its own URL.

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

### Requirement: Deep-linked tag resolves from local data or a live fetch
When a tag's detail screen is opened without the tag's data already available in memory, the system SHALL resolve the tag by its id from the locally cached tag data, and SHALL fall back to fetching the tag live if it is not found locally.

#### Scenario: Direct load resolves a known tag
- **WHEN** a tag URL is opened directly and the referenced id exists in the local tag cache
- **THEN** the system displays that tag's full detail (title, sheet music, etc.) exactly as if it had been reached by selecting it from search results

#### Scenario: Direct load with no local cache fetches the tag live
- **WHEN** a tag URL is opened directly, no local tag data exists yet (e.g. a first-time visitor who has never used the app), and the referenced id is a valid tag
- **THEN** the system fetches that tag from the barbershoptags.com API, displays its full detail, and stores it locally so it does not need to be re-fetched on a later visit

#### Scenario: Direct load with a stale local cache fetches the tag live
- **WHEN** a tag URL is opened directly, a local tag cache exists, and the referenced id is not present in it (e.g. a tag added to the catalog after the local cache was last downloaded)
- **THEN** the system fetches that tag live and displays it, the same as the no-cache case

#### Scenario: Direct load with an unresolvable id
- **WHEN** a tag URL is opened directly and the referenced id cannot be resolved either locally or via a live fetch (invalid id, or the fetch fails)
- **THEN** the system displays a not-found state instead of a blank or broken screen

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

### Requirement: Typing a search query does not spam browser history
The system SHALL update the URL to reflect search query changes without creating a new browser-history entry for every keystroke.

#### Scenario: Back button after typing a query
- **WHEN** a user types a multi-character search query and then presses the browser's back button once
- **THEN** the browser navigates away from the search screen entirely, rather than stepping back through intermediate keystrokes of the query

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

### Requirement: Old search and favorites URLs redirect
The system SHALL redirect the former search URL to the All view and the former favorites URL to the Favorites view, keeping any query and filters, without adding a browser-history entry.

#### Scenario: Old search link
- **WHEN** a user opens a former search URL with a query and filters
- **THEN** the All view shows that query and those filters

#### Scenario: Old favorites link
- **WHEN** a user opens the former favorites URL
- **THEN** the Favorites view is shown

### Requirement: Tag screen Back button always leads somewhere in the app
The Back button on a tag screen, including its not-found state, SHALL return to the previous screen in the app, and SHALL go to the tags screen when there is no earlier screen in the app.
Going to the tags screen this way SHALL replace the tag's history entry rather than add one.

#### Scenario: Reached from within the app
- **WHEN** a user opens a tag from the tags screen and presses Back on the tag screen
- **THEN** the tags screen is restored as it was

#### Scenario: Opened from a shared link
- **WHEN** a user loads a tag URL directly, even after visiting other sites in the same browser tab, and presses Back
- **THEN** the tags screen is shown in the remembered view

#### Scenario: Not-found tag opened directly
- **WHEN** a user loads an unresolvable tag URL directly and presses Back
- **THEN** the tags screen is shown

#### Scenario: Browser back after the fallback
- **WHEN** the Back button has taken the user to the tags screen from a directly loaded tag, and the user then presses the browser's back button
- **THEN** the browser does not return to that tag screen

#### Scenario: Refresh keeps the in-app history
- **WHEN** a user opens a tag from the tags screen, refreshes, and presses Back
- **THEN** the tags screen is restored

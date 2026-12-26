# Spec Delta

## MODIFIED Requirements

### Requirement: Menu opens over the current screen
Activating the tab bar's Menu slot SHALL open the menu as a drawer from the right edge, above the current screen and the tab bar, with the rest of the app dimmed. Opening it SHALL NOT navigate or change the URL.

#### Scenario: Opening from each screen
- **WHEN** a user activates Menu on the Tags or Player screen
- **THEN** the menu opens with the same contents, and the screen and URL stay as they were

#### Scenario: Audio keeps playing
- **WHEN** a user opens the menu while a track is playing
- **THEN** playback continues

#### Scenario: Tuner stays open
- **WHEN** a user opens the menu while the tuner overlay is open
- **THEN** the tuner stays open behind the dimmed backdrop and is still open after the menu closes

### Requirement: Menu refreshes the tag cache
Activating Refresh tags SHALL download the full tag list again and replace the cached one. The row's detail line SHALL show the number of cached tags and when they were last updated, on whichever screen the menu is opened.

#### Scenario: Cache status
- **WHEN** a user opens the app directly on a tag link, goes back to the list, and opens the menu once the catalog has loaded
- **THEN** the Refresh tags row shows the cached tag count and the last updated date as YYYY-MM-DD

#### Scenario: No tags cached
- **WHEN** the catalog has finished loading and no tags are cached
- **THEN** the row reads "Download all tags" and its detail line says that no tags are cached

#### Scenario: Refresh completes
- **WHEN** a refresh finishes
- **THEN** the row shows the new count and date, and searches on the Tags screen use the new list without a reload

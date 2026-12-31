# menu/drawer Specification

## Purpose

Gives the user one app-wide menu, reachable from the tags and player screens, for items that belong to the app rather than to the current screen: the tag cache, favorites transfer, release notes and project links.

## Requirements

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

### Requirement: Menu can be dismissed
The menu SHALL close when the user activates its close button, activates the dimmed area or presses Escape. It SHALL also close when the current screen changes.

#### Scenario: Dismissing the menu
- **WHEN** a user activates the close button or the dimmed area, or presses Escape
- **THEN** the menu closes and the screen behind it is as the user left it

#### Scenario: Navigating with the menu open
- **WHEN** the menu is open and the user goes to another screen with the browser's back button
- **THEN** the menu is closed on arrival

### Requirement: Menu is usable with a keyboard and screen reader
The menu SHALL be exposed as a modal dialog named "Menu". Focus SHALL move into it when it opens, stay inside it while it is open, and return to the Menu slot when the user dismisses it.

#### Scenario: Keyboard focus
- **WHEN** a keyboard user opens the menu, tabs past its last control and then presses Escape
- **THEN** focus stays inside the menu until it closes, then returns to the Menu slot

#### Scenario: Closed menu is not reachable
- **WHEN** the menu is closed
- **THEN** its controls can't be focused and are not exposed to screen readers

### Requirement: Menu motion respects the user's preference
The menu SHALL slide in and out, and SHALL appear and disappear without motion when the user's system asks for reduced motion.

#### Scenario: Reduced motion
- **WHEN** the system's reduced-motion setting is on and the user opens the menu
- **THEN** the menu appears without sliding

### Requirement: Menu lists app-wide items
The menu SHALL list, in order: Install app, Refresh tags, Export favorites, Import favorites, Theme, What's new, GitHub source and BarbershopTags.com. Install app SHALL be listed only while install is offered. Each row SHALL have an icon, a label and a second line of detail, except that the Theme row's second line SHALL hold its choices. The list SHALL be the same on every screen.

#### Scenario: Menu contents
- **WHEN** the menu is open on any screen and install is offered
- **THEN** the eight rows are shown in that order, with no actions specific to that screen

#### Scenario: Install not offered
- **WHEN** the menu is open in the installed app
- **THEN** the other seven rows are shown in the same order, starting with Refresh tags

#### Scenario: Project links
- **WHEN** a user activates GitHub source or BarbershopTags.com
- **THEN** the project's GitHub page or barbershoptags.com opens in a new tab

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

### Requirement: Refresh progress and failure are shown in the menu
While tags are downloading, or being checked in the background, the Refresh tags row SHALL be disabled and SHALL show the progress in its detail line. If a download started from the menu fails, the menu SHALL show an error and keep the previous cache.

#### Scenario: Download in progress
- **WHEN** a refresh has fetched 1,500 of 6,867 tags
- **THEN** the row is disabled and its detail line reads "Downloading… 1,500 / 6,867"

#### Scenario: Refresh survives leaving the screen
- **WHEN** a user starts a refresh, closes the menu and goes to another screen
- **THEN** the refresh continues, and reopening the menu shows its current progress

#### Scenario: Refresh fails
- **WHEN** a refresh fails, for example because the device is offline
- **THEN** an error appears with the Refresh tags row, the row can be activated again, and the cached tags are unchanged

### Requirement: Menu switches the theme
The Theme row SHALL show System, Light and Dark side by side, with the current choice marked both visually and for screen readers. Activating a choice SHALL apply it at once and keep the menu open. What each choice does is defined in `app/color-theme`.

#### Scenario: Choosing a theme
- **WHEN** a user activates Dark while the app is light
- **THEN** the app and the open menu turn dark, Dark is marked as the current choice, and focus stays on it

#### Scenario: Narrow phone
- **WHEN** the menu is open on a 320px wide screen
- **THEN** all three choices fit on one line without being cut off

### Requirement: Menu offers to install the app
While install is offered, the menu SHALL show an "Install app" row whether or not the install banner was dismissed. Activating it SHALL close the menu and start the install. When install is offered and what starting it does are defined in `app/install-hint`.

#### Scenario: After dismissing the banner
- **WHEN** an iPhone user has dismissed the install banner and opens the menu
- **THEN** the Install app row is shown

#### Scenario: Starting the install
- **WHEN** a user activates Install app
- **THEN** the menu closes, and the browser's install prompt or the iPhone and iPad steps open

#### Scenario: Row detail
- **WHEN** the row is shown
- **THEN** its second line reads "Add it to your home screen" on a phone or tablet and "Open it in its own window" on a computer

### Requirement: Menu says that usage is counted
When the app sends usage counts, the menu SHALL show a short note below its rows saying that anonymous usage is counted and that searches and tags are not recorded. What is counted is defined in `app/usage-counts`.

#### Scenario: Deployed app
- **WHEN** a user opens the menu in an app that sends usage counts
- **THEN** the note is shown below the last row

#### Scenario: No counting
- **WHEN** a user opens the menu in an app that was built without a GoatCounter site code
- **THEN** the note is not shown

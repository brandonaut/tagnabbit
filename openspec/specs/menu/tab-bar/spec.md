## Purpose

Gives the user a persistent way to move between the app's main screens (tags, player) and to open the app menu. Tag pages leave it out, to keep the space for the sheet music.

## Requirements

### Requirement: Tab bar stays reachable while scrolling
The tab bar SHALL remain fixed at the bottom of the viewport, staying visible as the screen content above it scrolls.

#### Scenario: Scrolling a long list leaves the tab bar in place
- **WHEN** a user scrolls a screen whose content is taller than the viewport (e.g. a long list of search results)
- **THEN** the tab bar remains visible at the bottom of the viewport throughout the scroll

### Requirement: Tab bar avoids system UI overlap
On a device with a system gesture area or home indicator at the bottom of the screen, the tab bar SHALL be padded so its content is not obscured by or overlapping that system UI.

#### Scenario: Device with a bottom home indicator
- **WHEN** the app runs on a device that reserves a bottom inset for a home indicator or gesture area
- **THEN** the tab bar's content renders fully above that reserved area

### Requirement: Tab bar slots
The system SHALL show a bottom tab bar with two navigation destinations — Tags and Player — each represented by an icon and a text label, plus a third slot that opens the app menu and does not navigate.
The tab bar SHALL appear on the tags and player screens.

#### Scenario: Two destinations and the menu are present
- **WHEN** a user is on any screen that shows the tab bar
- **THEN** the bar shows, in order, Tags and Player as navigation destinations, each with its icon and label, and a Menu control

#### Scenario: Tapping a navigation destination navigates to it
- **WHEN** a user taps Tags or Player in the tab bar while on a different screen
- **THEN** the system navigates to that destination's screen

#### Scenario: Tapping the active destination does nothing
- **WHEN** a user taps Tags while already on the Tags screen
- **THEN** the view, query, filters, results and URL stay as they were

### Requirement: Current screen is indicated
The tab bar SHALL visually indicate which navigation destination corresponds to the currently displayed screen.

#### Scenario: Current screen is highlighted
- **WHEN** a user is on the tags or player screen
- **THEN** that screen's entry in the tab bar is visually distinguished from the others

### Requirement: Tab bar only on the Tags and Player screens
The tab bar SHALL be shown on the tags and player screens, and SHALL NOT be shown on any other screen, including the tag detail screen.

#### Scenario: Tag detail screen has no tab bar
- **WHEN** a user opens a tag's detail screen, with or without sheet music
- **THEN** no tab bar is shown, and the sheet music can use the space down to the bottom of the screen

#### Scenario: Going back shows the tab bar
- **WHEN** a user goes back from a tag to the tags screen
- **THEN** the tab bar is shown with Tags as the active destination

#### Scenario: No tab bar on other screens
- **WHEN** a user is on a screen that is not tags or player
- **THEN** no bottom tab bar is shown

### Requirement: Menu is the last slot
The tab bar's third and last slot SHALL be labeled "Menu" with a hamburger icon, and SHALL open the app-wide menu (see `menu/drawer`) without navigating. It SHALL NOT use an active-page indication. No other control SHALL open the menu.

#### Scenario: Tapping Menu opens the menu
- **WHEN** a user taps Menu on the Tags or Player screen
- **THEN** the menu opens and the current screen does not change

#### Scenario: No floating menu button
- **WHEN** a user is on the Tags screen
- **THEN** there is no menu button at the top of the screen

#### Scenario: Tag page
- **WHEN** a user is on a tag page
- **THEN** no control opens the app menu, and it is available again after going back to the list

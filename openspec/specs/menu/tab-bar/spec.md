## Purpose

Gives the user a persistent, always-reachable way to move between the app's main screens (tags, player) and to toggle the tuner overlay, replacing the two-screen nav pill with a bar that scales to more destinations. The bar is also present on the tag detail screen.

## Requirements

### Requirement: Tab bar destinations
The system SHALL show a bottom tab bar with two navigation destinations — Tags and Player — each represented by an icon and a text label, plus a third slot that toggles the tuner overlay (see `tuner/overlay`) and a fourth slot that opens the app menu, neither of which navigates.
The third slot SHALL be labeled "Pitch pipe" with a pitch pipe icon, whether the mic is on or off.
The tab bar SHALL appear on the tags, player, and tag detail screens.

#### Scenario: Two destinations and a tuner toggle are present
- **WHEN** a user is on any screen that shows the tab bar
- **THEN** the bar shows, in order, Tags and Player as navigation destinations, each with its icon and label, a Pitch pipe control marked with a chevron to set it apart from the destinations, and a Menu control

#### Scenario: Tapping a navigation destination navigates to it
- **WHEN** a user taps Tags or Player in the tab bar while on a different screen
- **THEN** the system navigates to that destination's screen

#### Scenario: Tapping the active destination does nothing
- **WHEN** a user taps Tags while already on the Tags screen
- **THEN** the view, query, filters, results and URL stay as they were

#### Scenario: Tapping the tuner slot toggles the overlay
- **WHEN** a user taps the third tab-bar slot
- **THEN** the tuner overlay opens if it was closed, or closes if it was open, and the current screen does not change

### Requirement: Active destination is indicated
The tab bar SHALL visually indicate which navigation destination corresponds to the currently displayed screen, when that screen is one of the two destinations.
On the tag detail screen — which is not a tab-bar destination — no destination SHALL be shown as active.
The tuner slot SHALL indicate whether the overlay is currently open, as a pressed state, and SHALL NOT use an active-page indication.

#### Scenario: Current screen is highlighted
- **WHEN** a user is on the tags or player screen
- **THEN** that screen's entry in the tab bar is visually distinguished from the others

#### Scenario: Tag detail shows no active destination
- **WHEN** a user is on the tag detail screen
- **THEN** neither navigation destination is shown as active

#### Scenario: Tuner slot reflects overlay state
- **WHEN** the tuner overlay is open
- **THEN** the tab bar's tuner slot shows a pressed state, returning to its default state when the overlay closes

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

### Requirement: Tab bar is not shown outside its screens
The tab bar SHALL be shown on the tags, player, and tag detail screens, and SHALL NOT be shown on any other screen.
On the tag detail screen the tab bar SHALL slide out of view together with the rest of the immersive chrome when the user hides it (for example by tapping the sheet music), and slide back when the chrome is restored.
An open tuner overlay's visibility SHALL NOT be affected by that chrome toggle (see `tuner/overlay`).

#### Scenario: Tag detail screen shows the tab bar
- **WHEN** a user opens a tag's detail screen
- **THEN** the bottom tab bar is shown, with no navigation destination marked active

#### Scenario: Hiding the tag detail chrome hides the tab bar
- **WHEN** a user hides the tag detail chrome by tapping the sheet music
- **THEN** the tab bar slides out of view along with the header, while an open tuner overlay stays visible

#### Scenario: No tab bar on other screens
- **WHEN** a user is on a screen that is not tags, player, or tag detail
- **THEN** no bottom tab bar is shown

### Requirement: Menu slot opens the app menu
The tab bar's fourth and last slot SHALL be labeled "Menu" with a hamburger icon, and SHALL open the app-wide menu (see `menu/drawer`) without navigating. It SHALL NOT use an active-page indication. No other control SHALL open the menu.

#### Scenario: Tapping Menu opens the menu
- **WHEN** a user taps Menu on the Tags, Player or Tag detail screen
- **THEN** the menu opens and the current screen does not change

#### Scenario: No floating menu button
- **WHEN** a user is on the Tags screen
- **THEN** there is no menu button at the top of the screen

#### Scenario: Full-screen sheet music
- **WHEN** a user has hidden the tag detail chrome
- **THEN** the Menu slot is hidden with the tab bar, and is available again when the chrome is restored

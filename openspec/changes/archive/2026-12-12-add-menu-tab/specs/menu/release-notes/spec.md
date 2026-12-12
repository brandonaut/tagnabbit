# Spec Delta

## REMOVED Requirements

### Requirement: In-app link to the current release
**Reason**: The Settings drawer it describes is replaced by the app menu.
**Migration**: The same link is covered by "Menu links to the current release".

## ADDED Requirements

### Requirement: Menu links to the current release
The app menu (see `menu/drawer`) SHALL link to the GitHub Release matching the app's own running version, without making a network request to determine the URL.

#### Scenario: What's new row
- **WHEN** the app menu is open
- **THEN** it shows a "What's new" row with the current version and release date, linking to `https://github.com/brandonaut/tagnabbit/releases/tag/v{APP_VERSION}` for the app's current `APP_VERSION`

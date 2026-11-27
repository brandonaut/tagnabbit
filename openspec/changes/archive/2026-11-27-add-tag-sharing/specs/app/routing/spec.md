# Spec Delta

## ADDED Requirements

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

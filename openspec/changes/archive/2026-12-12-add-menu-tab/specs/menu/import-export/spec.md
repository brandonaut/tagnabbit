# Spec Delta

## RENAMED Requirements

- FROM: `### Requirement: Import / Export section in Settings`
- TO: `### Requirement: Import and export rows in the menu`

## MODIFIED Requirements

### Requirement: Import and export rows in the menu
The app menu (see `menu/drawer`) SHALL include an "Export favorites" row and an "Import favorites" row.

#### Scenario: Drawer is opened
- **WHEN** the user opens the menu on any screen
- **THEN** the Export favorites and Import favorites rows are shown

### Requirement: Import result summary
After an import finishes, the app SHALL show a brief toast stating how many tags were imported, and how many were already favorites or could not be found when those counts are not zero. The toast SHALL disappear on its own.

#### Scenario: Mixed result
- **WHEN** an import adds 3 tags, finds 1 already a favorite, and cannot find 2
- **THEN** a toast reads "Imported 3 favorites (1 already present, 2 not found)"

#### Scenario: Toast outlives the drawer
- **WHEN** the user closes the menu while a toast is showing
- **THEN** the toast stays until it times out

## ADDED Requirements

### Requirement: Import progress and errors are shown with the Import row
While an import runs, the Import favorites row SHALL be disabled and SHALL show how many tags have been processed. The import SHALL continue if the user closes the menu or changes screens. An error for a rejected file SHALL appear with the row and stay until the next import attempt.

#### Scenario: Import in progress
- **WHEN** an import has processed 12 of 40 tags
- **THEN** the row is disabled and its detail line reads "Importing… 12 / 40"

#### Scenario: Leaving during an import
- **WHEN** the user closes the menu and goes to another screen during an import
- **THEN** the import finishes and its result toast is shown on that screen

#### Scenario: Error remains visible
- **WHEN** the user selects an invalid file, closes the menu and reopens it
- **THEN** the error is still shown with the Import favorites row

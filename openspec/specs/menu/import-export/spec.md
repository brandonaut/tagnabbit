# menu/import-export Specification

## Purpose

Lets a user move their favorites between installs by saving the favorited tag IDs to a file and merging them back in from such a file, from the app menu.

## Requirements

### Requirement: Import and export rows in the menu
The app menu (see `menu/drawer`) SHALL include an "Export favorites" row and an "Import favorites" row.

#### Scenario: Drawer is opened
- **WHEN** the user opens the menu on any screen
- **THEN** the Export favorites and Import favorites rows are shown

### Requirement: Export favorites to a file
Activating Export SHALL download a JSON file containing a format version and the IDs of all current favorites, and no other tag data.

#### Scenario: Export with favorites
- **WHEN** the user has favorited tags 12 and 345 and activates Export
- **THEN** a JSON file is downloaded whose content has `version` 1 and a `favorites` list of exactly those IDs

#### Scenario: Export confirmation
- **WHEN** an export finishes
- **THEN** a brief toast states how many favorites were exported, for example "Exported 2 favorites"

#### Scenario: Export with no favorites
- **WHEN** the user has no favorites and activates Export
- **THEN** a valid file with an empty `favorites` list is downloaded

### Requirement: Import favorites from a file
Activating Import SHALL let the user choose a file previously exported by the app, and SHALL add each listed tag to the favorites.

#### Scenario: Import into a fresh install
- **WHEN** the user imports a file listing tags 12 and 345 and neither is a favorite
- **THEN** both tags become favorites

### Requirement: Import only adds
Import SHALL merge into existing favorites and SHALL NOT remove or replace any existing favorite.

#### Scenario: Existing favorites are kept
- **WHEN** the user has favorited tag 7 and imports a file listing only tag 12
- **THEN** tags 7 and 12 are both favorites

#### Scenario: Importing the same file twice
- **WHEN** the user imports a file whose tags are all already favorites
- **THEN** the favorites are unchanged and the result reports them as already present

### Requirement: Invalid files are rejected
Import SHALL reject a file that is not valid JSON, is not an app export, has an unsupported version, or has a `favorites` value that is not a list of IDs. It SHALL show an error and SHALL NOT change the favorites.

#### Scenario: Not an export file
- **WHEN** the user selects a file that is not valid JSON or lacks the expected structure
- **THEN** an error message is shown and the favorites are unchanged

#### Scenario: Unsupported version
- **WHEN** the user selects a file whose version the app does not support
- **THEN** an error message is shown and the favorites are unchanged

### Requirement: Imported IDs are resolved to tags
Import SHALL look up each listed ID using the same lookup as tag links (cached catalog, previously fetched tags, then the live service). An ID that cannot be resolved SHALL be skipped without stopping the import.

#### Scenario: ID missing from the local catalog
- **WHEN** a listed tag is not in the cached catalog but the live service has it and the device is online
- **THEN** the tag is fetched and added to the favorites

#### Scenario: ID that cannot be found
- **WHEN** a listed ID does not exist or cannot be fetched (for example, offline)
- **THEN** that ID is skipped and the other tags are still imported

### Requirement: Import result summary
After an import finishes, the app SHALL show a brief toast stating how many tags were imported, and how many were already favorites or could not be found when those counts are not zero. The toast SHALL disappear on its own.

#### Scenario: Mixed result
- **WHEN** an import adds 3 tags, finds 1 already a favorite, and cannot find 2
- **THEN** a toast reads "Imported 3 favorites (1 already present, 2 not found)"

#### Scenario: Toast outlives the drawer
- **WHEN** the user closes the menu while a toast is showing
- **THEN** the toast stays until it times out

### Requirement: Favorites update immediately
After an import, the Favorites view and every favorite indicator SHALL reflect the new favorites without a reload.

#### Scenario: Open Favorites after import
- **WHEN** an import completes and the user views Favorites
- **THEN** the imported tags are listed

### Requirement: Import does not download sheet music
Import SHALL NOT fetch sheet music for imported tags. Sheet music SHALL be cached the first time the tag is viewed, as for any other favorite.

#### Scenario: Import many tags
- **WHEN** the user imports a file listing many tags
- **THEN** no sheet music is downloaded during the import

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

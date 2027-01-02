# Spec Delta

## MODIFIED Requirements

### Requirement: Tag details
Choosing "Tag details" SHALL open a dialog listing the tag's available details, including its lyrics, notes, who sang it and when, who recorded its learning tracks and how, when it was arranged, and its collection. Details the tag doesn't have SHALL be left out. The key SHALL be shown with its mode in words, such as "G minor". Closing it SHALL return focus to the dots button.

#### Scenario: Opening details
- **WHEN** the user chooses "Tag details"
- **THEN** the menu closes and the dialog opens with focus inside it

#### Scenario: Closing details
- **WHEN** the user activates Close, taps outside the dialog, or presses Escape
- **THEN** the dialog closes and focus returns to the dots button

#### Scenario: Tag with lyrics and notes
- **WHEN** the user opens the details of a tag with lyrics and notes
- **THEN** both are shown in full, with their line breaks

#### Scenario: Tag without the optional details
- **WHEN** the user opens the details of a tag without lyrics, notes or a collection
- **THEN** no labels are shown for them

#### Scenario: Tag with stereo learning tracks
- **WHEN** the user opens the details of a tag whose learning tracks the site describes as stereo, with one part on one side
- **THEN** that description is shown

#### Scenario: Tag without learning tracks
- **WHEN** the site names who recorded a tag's learning tracks, but the tag has none
- **THEN** the details don't mention learning tracks

#### Scenario: Tag in a numbered collection
- **WHEN** the user opens the details of the tag that is number 24 of the Classic Tags
- **THEN** the collection is shown as "Classic Tags #24"

## ADDED Requirements

### Requirement: Long tag details
When the tag details don't fit on the screen, they SHALL scroll inside the dialog while the title and the Close button stay visible. Long words and web addresses SHALL wrap instead of widening the dialog.

#### Scenario: Long notes on a phone
- **WHEN** the user opens the details of a tag with 1,000 characters of notes on a phone in landscape
- **THEN** the details can be scrolled to their end, and Close is visible throughout

#### Scenario: Web address in the notes
- **WHEN** the notes contain a web address wider than the dialog
- **THEN** it wraps, and nothing scrolls sideways

### Requirement: Notation file link
The tag details SHALL link to the tag's notation file when it has one, and SHALL name the file's format. The file SHALL be requested only when the user activates the link.

#### Scenario: Tag with a MuseScore file
- **WHEN** the user opens the details of a tag with an `.mscz` file and activates its link
- **THEN** the link names MuseScore and the file is downloaded from barbershoptags.com

#### Scenario: Unknown format
- **WHEN** a tag's notation file has a type the app doesn't know
- **THEN** the link shows the file extension

### Requirement: Details of tags saved by older versions
After an update, tags saved on the device by an older version SHALL show the new details without the user refreshing the tag list. When a tag's details can't be loaded, the tag SHALL still open with the details it was saved with.

#### Scenario: First start after the update
- **WHEN** a user with a tag list saved by an older version starts the updated app and opens a tag from the list bundled with it
- **THEN** its details include the new ones, even offline

#### Scenario: Older linked tag while offline
- **WHEN** a user opens a tag offline that an older version saved from a link and that isn't in the tag list
- **THEN** the tag opens with the details it was saved with

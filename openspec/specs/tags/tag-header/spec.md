# tags/tag-header Specification

## Purpose

Defines the header of the tag detail page: how it identifies the tag being shown, and how it offers going back, favoriting, sharing and viewing the tag's details.

## Requirements

### Requirement: Title is shown in full
The header SHALL show the tag's whole title, wrapping onto as many lines as it needs, as the most prominent text in the header.

#### Scenario: Long title
- **WHEN** a tag whose title does not fit on one line is displayed on a phone
- **THEN** the title wraps and none of it is cut off

### Requirement: Tag number flows with the title
The header SHALL show the tag number, prefixed with `#`, as a tinted badge directly after the last word of the title, wrapping with the title's text rather than taking a column of its own. The badge SHALL always be fully visible and SHALL NOT be split across lines.

#### Scenario: Short title
- **WHEN** tag 1809, titled "Lost", is displayed
- **THEN** the badge "#1809" follows "Lost" on the same line

#### Scenario: Wrapped title
- **WHEN** a title wraps onto a second line with room to spare
- **THEN** the badge follows the last word on that line, and the first line uses the full width available to the title

### Requirement: Alternate title, arranger and key in portrait
In portrait orientation, the header SHALL show the alternate title, when there is one, on its own line below the title, and the arranger and the key, including its mode, on one line below the titles. A separator SHALL appear between the arranger and key only when both are present. When the line is too long, the arranger SHALL be shortened and the key SHALL stay fully visible. No empty line SHALL be left for missing values.

#### Scenario: All present
- **WHEN** a tag with an alternate title, arranged by Soren Wohlers in G minor, is displayed in portrait
- **THEN** the alternate title appears below the title, and the line below it reads "Soren Wohlers · G minor"

#### Scenario: Only one of arranger and key
- **WHEN** a tag has only an arranger or only a key and is displayed in portrait
- **THEN** it is shown without a separator

#### Scenario: None present
- **WHEN** a tag has no alternate title, arranger or key
- **THEN** no lines are left for them

#### Scenario: Long arranger
- **WHEN** the arranger and key do not fit on one line
- **THEN** the arranger is shortened with an ellipsis and the key is shown in full

### Requirement: Compact header in landscape
In landscape orientation, the header SHALL identify the tag by its title and number only, and SHALL be no taller than its title and controls need. The alternate title, arranger and key SHALL be left to the tag details dialog.

#### Scenario: Tag with an alternate title, arranger and key
- **WHEN** a tag with an alternate title, an arranger and a key is displayed in landscape
- **THEN** the header shows none of them, and the tag details dialog lists all three

#### Scenario: Rotating the device
- **WHEN** the user rotates the device while a tag is displayed
- **THEN** the header switches between the full and compact forms

### Requirement: Unobtrusive back button
The header SHALL offer a Back button shown as a muted icon without a filled background, with an accessible name and a touch target of at least 44 by 44 pixels.

#### Scenario: Back button on a tag
- **WHEN** a tag is displayed
- **THEN** the Back button is less prominent than the title, and is announced as "Back" by a screen reader

### Requirement: Favorite control in the header
The header SHALL offer the favorite control directly, outside the actions menu, and SHALL show whether the tag is a favorite. Each change SHALL be confirmed with a brief message that disappears on its own.

#### Scenario: Toggling a favorite
- **WHEN** the user activates the favorite control
- **THEN** the tag is added to or removed from favorites in one tap and the control shows the new state

#### Scenario: Confirming the change
- **WHEN** the user adds the tag to or removes it from favorites
- **THEN** a brief message reads "Added to favorites" or "Removed from favorites"

### Requirement: Actions menu
The header SHALL offer a dots button that opens a menu next to it containing "Share" and "Tag details". The menu SHALL close when an action is chosen, when the user taps outside it, or when Escape is pressed.

#### Scenario: Opening the menu
- **WHEN** the user activates the dots button
- **THEN** a menu with "Share" and "Tag details" appears next to it

#### Scenario: Tapping outside
- **WHEN** the menu is open and the user taps the sheet music
- **THEN** the menu closes and the header stays visible

#### Scenario: Keyboard use
- **WHEN** the user opens the menu with the keyboard
- **THEN** focus moves to the first item, the up and down arrow keys move between items, and Escape closes the menu and returns focus to the dots button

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

### Requirement: Messages stay clear of the header
When the tag page shows a message instead of sheet music, the message SHALL appear below the header whatever the header's height.

#### Scenario: Long title without sheet music
- **WHEN** a tag with a wrapped title, an alternate title and no sheet music is displayed
- **THEN** "No sheet music available." is fully visible below the header

#### Scenario: Sheet music fails to load
- **WHEN** the sheet music cannot be loaded
- **THEN** the error and the external link are fully visible below the header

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

# tags/tag-header Specification

## Purpose

Defines the header of the tag detail page: how it identifies the tag being shown, and how it offers going back, favoriting, sharing and viewing the tag's details.

## Requirements

### Requirement: Title is shown in full
The header SHALL show the tag's whole title, wrapping onto as many lines as it needs, as the most prominent text in the header. The alternate title, when there is one, SHALL be on its own line below the title.

#### Scenario: Long title
- **WHEN** a tag whose title does not fit on one line is displayed on a phone
- **THEN** the title wraps and none of it is cut off

#### Scenario: Alternate title
- **WHEN** a tag with an alternate title is displayed
- **THEN** the alternate title appears on its own line below the title

#### Scenario: No alternate title
- **WHEN** a tag without an alternate title is displayed
- **THEN** no empty line is left for it

### Requirement: Tag number flows with the title
The header SHALL show the tag number, prefixed with `#`, as a tinted badge directly after the last word of the title, wrapping with the title's text rather than taking a column of its own. The badge SHALL always be fully visible and SHALL NOT be split across lines.

#### Scenario: Short title
- **WHEN** tag 1809, titled "Lost", is displayed
- **THEN** the badge "#1809" follows "Lost" on the same line

#### Scenario: Wrapped title
- **WHEN** a title wraps onto a second line with room to spare
- **THEN** the badge follows the last word on that line, and the first line uses the full width available to the title

### Requirement: Arranger and key line
The header SHALL show the arranger and the key, including its mode, on one line below the titles. A separator SHALL appear between them only when both are present. When the line is too long, the arranger SHALL be shortened and the key SHALL stay fully visible.

#### Scenario: Both present
- **WHEN** a tag arranged by Soren Wohlers in G minor is displayed
- **THEN** the line reads "Soren Wohlers · G minor"

#### Scenario: Only one present
- **WHEN** a tag has only an arranger or only a key
- **THEN** it is shown without a separator

#### Scenario: Neither present
- **WHEN** a tag has no arranger and no key
- **THEN** the line is left out

#### Scenario: Long arranger
- **WHEN** the arranger and key do not fit on one line
- **THEN** the arranger is shortened with an ellipsis and the key is shown in full

### Requirement: Unobtrusive back button
The header SHALL offer a Back button shown as a muted icon without a filled background, with an accessible name and a touch target of at least 44 by 44 pixels.

#### Scenario: Back button on a tag
- **WHEN** a tag is displayed
- **THEN** the Back button is less prominent than the title, and is announced as "Back" by a screen reader

### Requirement: Favorite control in the header
The header SHALL offer the favorite control directly, outside the actions menu, and SHALL show whether the tag is a favorite.

#### Scenario: Toggling a favorite
- **WHEN** the user activates the favorite control
- **THEN** the tag is added to or removed from favorites in one tap and the control shows the new state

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
Choosing "Tag details" SHALL open a dialog listing the tag's available details. Closing it SHALL return focus to the dots button.

#### Scenario: Opening details
- **WHEN** the user chooses "Tag details"
- **THEN** the menu closes and the dialog opens with focus inside it

#### Scenario: Closing details
- **WHEN** the user activates Close, taps outside the dialog, or presses Escape
- **THEN** the dialog closes and focus returns to the dots button

### Requirement: Messages stay clear of the header
When the tag page shows a message instead of sheet music, the message SHALL appear below the header whatever the header's height.

#### Scenario: Long title without sheet music
- **WHEN** a tag with a wrapped title, an alternate title and no sheet music is displayed
- **THEN** "No sheet music available." is fully visible below the header

#### Scenario: Sheet music fails to load
- **WHEN** the sheet music cannot be loaded
- **THEN** the error and the external link are fully visible below the header

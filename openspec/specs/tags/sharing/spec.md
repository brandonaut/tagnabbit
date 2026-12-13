# tags/sharing Specification

## Purpose

Lets a user send a link to an individual tag to someone else from the tag's detail page.

## Requirements

### Requirement: Share control on the tag page
The tag detail page SHALL provide a share control in its header's actions menu whenever a tag is displayed.

#### Scenario: Tag is displayed
- **WHEN** a tag's detail screen shows a tag, with or without sheet music, and the user opens the header's actions menu
- **THEN** the menu includes a share control with an accessible name

#### Scenario: Tag is not found
- **WHEN** the detail screen shows the not-found state
- **THEN** no share control is offered

### Requirement: Shared link opens the tag
The shared URL SHALL be the app's address followed by the tag's own route, and SHALL open that tag's detail screen.

#### Scenario: Recipient opens the link
- **WHEN** someone who has never used the app opens a shared URL
- **THEN** that tag's detail screen is displayed

#### Scenario: Extra address content is not shared
- **WHEN** the page's current address carries anything beyond the app's address and the tag's route
- **THEN** the shared URL leaves it out

### Requirement: System share sheet
Where the platform supports system sharing, activating the share control SHALL open the system share sheet with the tag's title as the subject, a text naming the tag, and the tag's URL.
The text SHALL be `Tag #<id>: <title> (<alt title>) - arr. <arranger>`, leaving out the parenthesized part when there is no alternate title and the `- arr.` part when there is no arranger.

#### Scenario: Tag with an alternate title and an arranger
- **WHEN** the user shares tag 1234, titled "Lost", with alternate title "Alt Title", arranged by "Joe Smith"
- **THEN** the share sheet receives the text `Tag #1234: Lost (Alt Title) - arr. Joe Smith` and the tag's URL

#### Scenario: Tag without an alternate title
- **WHEN** the user shares a tag that has an arranger but no alternate title
- **THEN** the text is `Tag #<id>: <title> - arr. <arranger>`

#### Scenario: Tag without an arranger
- **WHEN** the user shares a tag that has an alternate title but no arranger
- **THEN** the text is `Tag #<id>: <title> (<alt title>)`

#### Scenario: Tag with only a title
- **WHEN** the user shares a tag with neither an alternate title nor an arranger
- **THEN** the text is `Tag #<id>: <title>`

#### Scenario: User cancels
- **WHEN** the user dismisses the share sheet without choosing a target
- **THEN** nothing is copied and no message is shown

### Requirement: Copy link fallback
When system sharing is unavailable, or fails for a reason other than the user cancelling, the system SHALL copy only the tag's URL to the clipboard and briefly show a confirmation.

#### Scenario: No system share sheet
- **WHEN** the user activates the share control in a browser without system sharing
- **THEN** the tag's URL is on the clipboard and "Link copied" is shown, then disappears without user action

#### Scenario: System sharing fails
- **WHEN** system sharing fails for a reason other than cancellation
- **THEN** the system attempts to copy the URL instead

#### Scenario: Copying also fails
- **WHEN** the URL cannot be copied to the clipboard
- **THEN** the system says the link could not be copied and does not claim success

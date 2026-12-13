# Spec Delta

## MODIFIED Requirements

### Requirement: Share control on the tag page
The tag detail page SHALL provide a share control in its header's actions menu whenever a tag is displayed.

#### Scenario: Tag is displayed
- **WHEN** a tag's detail screen shows a tag, with or without sheet music, and the user opens the header's actions menu
- **THEN** the menu includes a share control with an accessible name

#### Scenario: Tag is not found
- **WHEN** the detail screen shows the not-found state
- **THEN** no share control is offered

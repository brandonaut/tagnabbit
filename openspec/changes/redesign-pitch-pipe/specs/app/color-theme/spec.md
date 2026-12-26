# Spec Delta

## MODIFIED Requirements

### Requirement: Links and active navigation do not rely on color alone
Text links SHALL be underlined, and the active tab bar item SHALL differ from inactive items in weight as well as color.

#### Scenario: Link in light mode
- **WHEN** a text link is shown
- **THEN** it is underlined

#### Scenario: Active tab
- **WHEN** a tab is the current page
- **THEN** its icon and label are heavier than those of inactive items

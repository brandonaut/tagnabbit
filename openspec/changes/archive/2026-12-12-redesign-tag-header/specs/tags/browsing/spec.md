# Spec Delta

## ADDED Requirements

### Requirement: Tag number badge in lists
Each listed tag SHALL show its number, prefixed with `#`, as a badge in the same style as on the tag page. Digits that match the search query SHALL be highlighted and SHALL stay readable in both light and dark themes, with a contrast ratio of at least 4.5:1.

#### Scenario: Listed tag
- **WHEN** a tag is listed in either view
- **THEN** its number appears as a tinted badge at the end of its title row

#### Scenario: Searching by number
- **WHEN** a user searches for "18" in dark mode and tag 1809 is listed with its number matched
- **THEN** the digits "18" are highlighted within the badge and are easy to tell apart from the highlight behind them

# app/color-theme Specification

## Purpose

Defines the app's logo-derived light and dark color palettes and how accent, link and highlight colors appear within them.

## Requirements

### Requirement: Dark palette is navy and gold
In a dark color scheme the app SHALL use a `#0d1a33` background, `#14284b` surfaces, `#e6ebf5` text, `#9aa8c4` secondary text, and `#c9a15a` as the accent.

#### Scenario: Device prefers dark
- **WHEN** the device's color scheme is dark
- **THEN** pages are deep navy with logo navy surfaces
- **AND** accent buttons, the active tab and links are gold

### Requirement: Light palette is off-white and navy
In a light color scheme the app SHALL use a `#f5f3ee` background, `#ffffff` surfaces, `#14284b` text and accent, and `#56627a` secondary text.

#### Scenario: Device prefers light
- **WHEN** the device's color scheme is light
- **THEN** pages are warm off-white with white surfaces
- **AND** accent buttons, the active tab and links are navy

### Requirement: Text on accent fills is readable
Text and icons on an accent-filled control SHALL be `#0d1a33` in dark mode and `#ffffff` in light mode.

#### Scenario: Accent button in either scheme
- **WHEN** an accent-filled button such as "Surprise Me!" is shown
- **THEN** its label has at least 4.5:1 contrast against the fill

### Requirement: Links and active navigation do not rely on color alone
Text links SHALL be underlined, and the active tab bar item SHALL differ from inactive items in weight as well as color.

#### Scenario: Link in light mode
- **WHEN** a text link is shown
- **THEN** it is underlined

#### Scenario: Active tab
- **WHEN** a tab is the current page, or the tuner is open
- **THEN** its icon and label are heavier than those of inactive items

### Requirement: Search matches are highlighted in gold
Matched characters in search results SHALL be marked with a translucent logo gold background in both color schemes.

#### Scenario: Fuzzy search match
- **WHEN** search results show matched text
- **THEN** the matched characters have a gold tint behind them and remain readable

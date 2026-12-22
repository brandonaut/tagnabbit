# app/color-theme Specification

## Purpose

Defines the app's logo-derived light and dark color palettes and how accent, link and highlight colors appear within them.

## Requirements

### Requirement: Dark palette is navy and gold
In a dark color scheme the app SHALL use a `#0d1a33` background, `#14284b` surfaces, `#e6ebf5` text, `#9aa8c4` secondary text, and `#c9a15a` as the accent.

#### Scenario: Device prefers dark
- **WHEN** the theme choice is System and the device's color scheme is dark
- **THEN** pages are deep navy with logo navy surfaces
- **AND** accent buttons, the active tab and links are gold

#### Scenario: User chose Dark
- **WHEN** the theme choice is Dark
- **THEN** the same colors are used whatever the device's color scheme is

### Requirement: Light palette is off-white and navy
In a light color scheme the app SHALL use a `#f5f3ee` background, `#ffffff` surfaces, `#14284b` text and accent, and `#56627a` secondary text.

#### Scenario: Device prefers light
- **WHEN** the theme choice is System and the device's color scheme is light
- **THEN** pages are warm off-white with white surfaces
- **AND** accent buttons, the active tab and links are navy

#### Scenario: User chose Light
- **WHEN** the theme choice is Light
- **THEN** the same colors are used whatever the device's color scheme is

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

### Requirement: User can choose the theme
The app SHALL offer three theme choices: System, Light and Dark. Light and Dark SHALL apply that color scheme whatever the device's setting. System SHALL follow the device's setting, including when it changes while the app is open. System SHALL be the default.

#### Scenario: Choice differs from the device
- **WHEN** the device's color scheme is dark and the user chooses Light
- **THEN** the whole app uses the light palette, including form controls, scrollbars and icons

#### Scenario: No choice made
- **WHEN** a user who has never chosen a theme opens the app
- **THEN** System is selected and the app matches the device

#### Scenario: Device changes while on System
- **WHEN** System is selected and the device switches from light to dark while the app is open
- **THEN** the app switches to the dark palette without a reload

#### Scenario: Device changes while on a fixed theme
- **WHEN** Light is selected and the device switches to dark
- **THEN** the app stays light

### Requirement: Theme choice is remembered
The app SHALL remember the theme choice on the device. If the choice can't be saved, it SHALL still apply until the app is closed or reloaded. A missing, unreadable or unrecognized saved choice SHALL be treated as System.

#### Scenario: Reopening the app
- **WHEN** a user chooses Dark, closes the app and opens it again
- **THEN** the app is dark and Dark is selected in the menu

#### Scenario: Storage unavailable
- **WHEN** the browser blocks storage and the user chooses Dark
- **THEN** the app turns dark with no error, and is back on System after a reload

### Requirement: Saved theme applies from the first paint
The app SHALL show the chosen theme from the first thing it paints, without first showing the other one.

#### Scenario: Opening with a choice that differs from the device
- **WHEN** the device's color scheme is dark, Light is saved and the user opens the app
- **THEN** the page is light from the first paint

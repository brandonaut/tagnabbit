# Spec Delta

## ADDED Requirements

### Requirement: Menu switches the theme
The Theme row SHALL show System, Light and Dark side by side, with the current choice marked both visually and for screen readers. Activating a choice SHALL apply it at once and keep the menu open. What each choice does is defined in `app/color-theme`.

#### Scenario: Choosing a theme
- **WHEN** a user activates Dark while the app is light
- **THEN** the app and the open menu turn dark, Dark is marked as the current choice, and focus stays on it

#### Scenario: Narrow phone
- **WHEN** the menu is open on a 320px wide screen
- **THEN** all three choices fit on one line without being cut off

## MODIFIED Requirements

### Requirement: Menu lists app-wide items
The menu SHALL list, in order: Refresh tags, Export favorites, Import favorites, Theme, What's new, GitHub source and BarbershopTags.com. Each row SHALL have an icon, a label and a second line of detail, except that the Theme row's second line SHALL hold its choices. The list SHALL be the same on every screen.

#### Scenario: Menu contents
- **WHEN** the menu is open on any screen
- **THEN** the seven rows are shown in that order, with no actions specific to that screen

#### Scenario: Project links
- **WHEN** a user activates GitHub source or BarbershopTags.com
- **THEN** the project's GitHub page or barbershoptags.com opens in a new tab

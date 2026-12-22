# Spec Delta

## ADDED Requirements

### Requirement: Menu offers to install the app
While install is offered, the menu SHALL show an "Install app" row whether or not the install banner was dismissed. Activating it SHALL close the menu and start the install. When install is offered and what starting it does are defined in `app/install-hint`.

#### Scenario: After dismissing the banner
- **WHEN** an iPhone user has dismissed the install banner and opens the menu
- **THEN** the Install app row is shown

#### Scenario: Starting the install
- **WHEN** a user activates Install app
- **THEN** the menu closes, and the browser's install prompt or the iPhone and iPad steps open

#### Scenario: Row detail
- **WHEN** the row is shown
- **THEN** its second line reads "Add it to your home screen" on a phone or tablet and "Open it in its own window" on a computer

## MODIFIED Requirements

### Requirement: Menu lists app-wide items
The menu SHALL list, in order: Install app, Refresh tags, Export favorites, Import favorites, Theme, What's new, GitHub source and BarbershopTags.com. Install app SHALL be listed only while install is offered. Each row SHALL have an icon, a label and a second line of detail, except that the Theme row's second line SHALL hold its choices. The list SHALL be the same on every screen.

#### Scenario: Menu contents
- **WHEN** the menu is open on any screen and install is offered
- **THEN** the eight rows are shown in that order, with no actions specific to that screen

#### Scenario: Install not offered
- **WHEN** the menu is open in the installed app
- **THEN** the other seven rows are shown in the same order, starting with Refresh tags

#### Scenario: Project links
- **WHEN** a user activates GitHub source or BarbershopTags.com
- **THEN** the project's GitHub page or barbershoptags.com opens in a new tab

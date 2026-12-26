# app/install-hint Specification

## Purpose

Tells people that Tagnabbit can be installed and helps them do it on their platform, without getting in the way of those who don't want to.

## Requirements

### Requirement: Install is offered only where it can work
The app SHALL offer to be installed only when the browser has made its install prompt available, or when the app is open in a browser on iPhone or iPad that can add it to the home screen. It SHALL NOT offer this when running as an installed app.

#### Scenario: Browser with an install prompt
- **WHEN** the browser makes its install prompt available, on a phone or a computer
- **THEN** the app offers to be installed

#### Scenario: iPhone or iPad
- **WHEN** a user opens the app in Safari on an iPhone or iPad
- **THEN** the app offers to be installed

#### Scenario: Installed app
- **WHEN** a user opens the installed app
- **THEN** neither the banner nor the menu's Install app row is shown

#### Scenario: Browser without support
- **WHEN** a user opens the app in a browser with no install prompt that is not on an iPhone or iPad, such as Firefox on a computer
- **THEN** neither the banner nor the menu's Install app row is shown

### Requirement: Banner offers the install
While install is offered and the banner has not been dismissed, the app SHALL show a banner directly above the tab bar on the Tags and Player screens, starting with the first visit. The banner SHALL have the app icon, a title, a line saying why to install, an install button and a dismiss button. It SHALL NOT take focus or block the rest of the screen.

#### Scenario: First visit on a phone
- **WHEN** a user opens the Tags screen for the first time on a phone where install is offered
- **THEN** the banner reads "Install Tagnabbit" and "Open it from your home screen, even offline."

#### Scenario: Computer
- **WHEN** the banner is shown on a computer
- **THEN** its second line reads "Open it in its own window, even offline."

#### Scenario: Narrow phone
- **WHEN** the banner is shown on a 320px wide screen
- **THEN** its text and both buttons are fully visible

### Requirement: Banner stays clear of other content
The banner SHALL NOT be shown on tag pages or while the pitch pipe is open. While it is shown, the screen SHALL have enough extra space at the bottom for its last item to scroll clear of the banner.

#### Scenario: Shared tag link
- **WHEN** a new user opens a shared tag link and then goes to the Tags screen
- **THEN** the banner is not shown on the tag page and is shown on the Tags screen

#### Scenario: Pitch pipe
- **WHEN** a user opens and then closes the pitch pipe while the banner is showing
- **THEN** the banner is hidden while the pitch pipe is open and returns afterwards

#### Scenario: End of a list
- **WHEN** a user scrolls to the end of the search results while the banner is showing
- **THEN** the last result is fully visible above the banner

### Requirement: Only one message shows above the tab bar
The "Update available" message SHALL take the place of the banner until that message is closed. While the banner is showing, the "App ready to work offline" message SHALL NOT be shown, nor appear later because the banner went away. No message SHALL be shown while the pitch pipe is open; "Update available" SHALL appear once it closes.

#### Scenario: Offline message on the first visit
- **WHEN** the app becomes ready to work offline while the banner is showing, and the user then dismisses the banner
- **THEN** the offline message is not shown before or after the dismissal

#### Scenario: Banner arrives second
- **WHEN** install becomes available on the Tags screen while the offline message is showing
- **THEN** the banner replaces the message

#### Scenario: Update available
- **WHEN** an update is ready while the banner is showing
- **THEN** "Update available" is shown instead, and the banner returns when it is closed

#### Scenario: No banner
- **WHEN** the app becomes ready to work offline and the banner is not showing
- **THEN** the offline message is shown as before

#### Scenario: Update while the pitch pipe is open
- **WHEN** an update becomes ready while the pitch pipe is open
- **THEN** "Update available" does not cover the pitch pipe, and is shown when the user closes it

### Requirement: Dismissal is permanent
The banner SHALL be dismissed when the user activates its dismiss button or cancels the browser's install prompt. Once dismissed, it SHALL NOT be shown again in that browser. Closing the iPhone and iPad steps SHALL NOT dismiss it.

#### Scenario: Dismiss button
- **WHEN** a user dismisses the banner and opens the app again later
- **THEN** the banner is not shown

#### Scenario: Prompt cancelled
- **WHEN** a user opens the browser's install prompt from the banner or the menu and cancels it
- **THEN** the banner is not shown again

#### Scenario: Steps closed
- **WHEN** a user opens the iPhone steps from the banner and closes them
- **THEN** the banner is still shown

#### Scenario: Storage blocked
- **WHEN** a user dismisses the banner in a browser that blocks storage
- **THEN** the banner stays hidden until the app is reloaded

### Requirement: Install uses the browser's prompt
Where the browser has an install prompt, activating an install control SHALL open it. When the user accepts, the app SHALL stop offering to be installed.

#### Scenario: Accepting
- **WHEN** a user activates the banner's Install button and accepts the browser's prompt
- **THEN** the app is installed, and the banner and the menu's Install app row disappear

#### Scenario: Prompt not available again
- **WHEN** a user cancels the prompt and the browser doesn't make it available again
- **THEN** the menu's Install app row is hidden until the browser does

### Requirement: iPhone and iPad show the steps
On iPhone and iPad, activating an install control SHALL open a dialog with the steps for adding the app to the home screen: the three dots by the address bar if shown, then Share, then Add to Home Screen. The dialog SHALL close with its close button, a tap outside it or Escape, and when the current screen changes. Focus SHALL stay inside while it is open.

#### Scenario: Opening the steps
- **WHEN** an iPhone user activates the banner's button
- **THEN** the steps are shown in order over the dimmed screen

#### Scenario: Opening from the menu
- **WHEN** an iPhone user activates Install app in the menu
- **THEN** the menu closes and the steps are shown

### Requirement: Steps protect existing favorites
When the user has favorites, the iPhone and iPad steps SHALL say that favorites don't move to the installed app by themselves, and SHALL offer to export them to a file that can be imported there. The export SHALL behave as defined in `menu/import-export`.

#### Scenario: User with favorites
- **WHEN** a user with 2 favorites opens the steps and activates Export favorites
- **THEN** the favorites file is saved, "Exported 2 favorites" is shown, and the steps stay open

#### Scenario: User without favorites
- **WHEN** a user with no favorites opens the steps
- **THEN** the note about favorites and the export button are not shown

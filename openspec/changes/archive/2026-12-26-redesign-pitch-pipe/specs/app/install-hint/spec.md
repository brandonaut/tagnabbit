# Spec Delta

## MODIFIED Requirements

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

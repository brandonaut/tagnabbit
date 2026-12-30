# Spec Delta

## ADDED Requirements

### Requirement: Menu says that usage is counted
When the app sends usage counts, the menu SHALL show a short note below its rows saying that anonymous usage is counted and that searches and tags are not recorded. What is counted is defined in `app/usage-counts`.

#### Scenario: Deployed app
- **WHEN** a user opens the menu in an app that sends usage counts
- **THEN** the note is shown below the last row

#### Scenario: No counting
- **WHEN** a user opens the menu in an app that was built without a GoatCounter site code
- **THEN** the note is not shown

# Spec Delta

## MODIFIED Requirements

### Requirement: Track details for existing users
After an update that adds track details, the app SHALL replace a saved tag list that lacks them, without the user doing anything and without a connection. Favorites saved before the update SHALL work with the Learning tracks filter whenever the tag list includes them. Favorites SHALL NOT be lost.

#### Scenario: First start after updating
- **WHEN** a user with a tag list saved by an older version opens the updated app offline
- **THEN** the filter works and tag pages with tracks show the player's pill

#### Scenario: Older favorites
- **WHEN** a tag with a playable track was favorited before the update and the user turns the filter on in the Favorites view
- **THEN** that favorite is listed

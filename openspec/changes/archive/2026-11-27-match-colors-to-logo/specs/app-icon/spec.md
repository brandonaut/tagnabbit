# Spec Delta

## MODIFIED Requirements

### Requirement: Platform chrome uses the app's dark background color
The app SHALL declare `#0d1a33` as its theme color, both in the web app manifest and in the page's `theme-color` metadata.

#### Scenario: Platform tints its window or status bar
- **WHEN** a platform that honors the theme color shows the app
- **THEN** it tints its window or status bar with `#0d1a33`, in both light and dark color schemes

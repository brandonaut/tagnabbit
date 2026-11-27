# app/icon Specification

## Purpose

Defines how Tagnabbit identifies itself outside its own UI: the browser tab icon, the installed-app icons, and the colors used around the app by the platform.

## Requirements

### Requirement: Barber pole logo on all app icons
The app SHALL use the barber pole logo (a striped pole with gold caps and a gold dot below, on a navy `#14284b` background) for its browser tab icon and all installed-app icons.

#### Scenario: Browser tab
- **WHEN** the app is open in a browser tab
- **THEN** the tab icon is the barber pole logo

#### Scenario: Installed app
- **WHEN** the user installs the app or adds it to their home screen
- **THEN** the app's icon is the barber pole logo

### Requirement: Platform-masked icons are full-bleed
Icons that the platform crops to its own shape (maskable and Apple touch icons) SHALL be filled edge to edge with the navy background, with no white border, and SHALL keep the whole pole and dot inside the maskable safe zone.

#### Scenario: Home screen with a platform mask
- **WHEN** a platform applies a circular or rounded mask to the icon
- **THEN** the area inside the mask is navy around the artwork, with no white visible
- **AND** no part of the pole or dot is cut off

### Requirement: Launch screen matches the icon
The web app manifest SHALL declare `#14284b` as its background color.

#### Scenario: Launching the installed app
- **WHEN** a platform shows a launch screen built from the manifest
- **THEN** its background is navy `#14284b`

### Requirement: Platform chrome uses the app's dark background color
The app SHALL declare `#0d1a33` as its theme color, both in the web app manifest and in the page's `theme-color` metadata.

#### Scenario: Platform tints its window or status bar
- **WHEN** a platform that honors the theme color shows the app
- **THEN** it tints its window or status bar with `#0d1a33`, in both light and dark color schemes

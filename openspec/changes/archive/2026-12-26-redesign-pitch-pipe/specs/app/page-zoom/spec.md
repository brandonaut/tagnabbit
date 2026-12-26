# Spec Delta

## MODIFIED Requirements

### Requirement: Touch gestures do not zoom the page
Pinching or double-tapping on a touch screen SHALL NOT magnify the page on any screen, including while a menu, dialog or the tuner is open. Scrolling and the app's other touch gestures SHALL keep working.

#### Scenario: Pinch on the Tags list
- **WHEN** the user pinches outward on the Tags list
- **THEN** the page stays at its normal size and the list can still be scrolled

#### Scenario: Pinch on the interface of a tag page
- **WHEN** the user pinches on the header or the pitch pipe of a tag page
- **THEN** neither the page nor the sheet music changes size

#### Scenario: Double tap
- **WHEN** the user double-taps anywhere in the app
- **THEN** the page is not magnified

### Requirement: Trackpad pinches do not zoom the page
Pinching on a trackpad SHALL NOT magnify the page, wherever the pointer is.

#### Scenario: Trackpad pinch on the bars of a tag page
- **WHEN** the user pinches on a trackpad with the pointer over the header or the pitch pipe
- **THEN** the page is not magnified and neither can be scrolled out of view sideways

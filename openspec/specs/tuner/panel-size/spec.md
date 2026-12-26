## Purpose

Defines the size of the tuner panel and its pitch wheel, and how they adapt to screens that are too small for it.
Where the panel sits and how it opens and closes is defined in `tuner/overlay`.

## Requirements

### Requirement: One compact panel size
The panel SHALL have one size on every screen, no larger than its contents need, with a wheel 240 pixels across. There SHALL be no control that changes it. When the space available is too small for that, the wheel SHALL shrink so that the whole wheel, the mic button and the handle stay visible.

#### Scenario: Same size everywhere
- **WHEN** a user opens the pitch pipe on the tags, player and tag detail screens of the same phone in portrait
- **THEN** the wheel is the same size on each

#### Scenario: Short landscape screen
- **WHEN** the pitch pipe is open on a tag page on a 667 by 320 pixel screen
- **THEN** the whole wheel, the mic button and the handle are visible below the header

#### Scenario: Narrow phone
- **WHEN** the pitch pipe is open on a 320 pixel wide screen
- **THEN** the whole wheel, the mic button and the handle are visible

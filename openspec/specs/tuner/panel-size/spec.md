## Purpose

Defines the size of the tuner panel and its pitch wheel, and how they adapt to screens that are too small for it.
Where the panel sits and how it opens and closes is defined in `tuner/overlay`.

## Requirements

### Requirement: One compact panel size
The panel SHALL be no wider or taller than its contents need, with a wheel 240 pixels across, or 256 pixels on phones held sideways. Apart from that it SHALL have one size on every screen. There SHALL be no control that changes it. When the space available is too small for that, the wheel SHALL shrink so that the whole wheel and the title bar with the mic button stay visible.

#### Scenario: Same size everywhere
- **WHEN** a user opens the pitch pipe on the tags, player and tag detail screens of a 390 by 844 pixel phone
- **THEN** the panel and the wheel are the same size on each

#### Scenario: Same size in both orientations
- **WHEN** a user opens the pitch pipe on a tag page of a tablet and rotates it
- **THEN** the panel keeps its width and height

#### Scenario: Short landscape screen
- **WHEN** the pitch pipe is open on a tag page on a 667 by 320 pixel screen
- **THEN** the whole wheel, the arrow and the mic button are visible below the header, and the wheel is at least 240 pixels across

#### Scenario: Narrow phone
- **WHEN** the pitch pipe is open on a 320 pixel wide screen
- **THEN** the whole wheel and the title bar with the mic button are visible

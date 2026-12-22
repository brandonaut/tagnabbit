# Spec Delta

## ADDED Requirements

### Requirement: Center names the held notes
While one or more notes are held on the wheel, its center SHALL show their names in the normal text color, in place of any tuning reading, whether the mic is on or off.
Accidentals SHALL use the primary name from their wedge's label.

#### Scenario: Holding a note
- **WHEN** a user holds the wedge labeled `Bb` over `A#`
- **THEN** the center shows `Bb`, with no octave or cents

#### Scenario: Gliding to another note
- **WHEN** a held pointer crosses into another wedge
- **THEN** the center changes to that wedge's name

#### Scenario: Holding several notes
- **WHEN** a user holds more than one note at once
- **THEN** the center shows each different note's name once, sized to fit inside the center

#### Scenario: Releasing the last note
- **WHEN** the last held note is released
- **THEN** the name disappears, and the center is blank or, with the mic on, returns to tuning readings

### Requirement: Detected note uses its wedge's primary name
The detected note shown in the center SHALL use the primary name from its wedge's label, so a note reads the same whether it is sung or held.

#### Scenario: Singing an accidental
- **WHEN** the user sings a B flat with the mic on
- **THEN** the center shows `Bb`, not `A#`, with its octave and cents

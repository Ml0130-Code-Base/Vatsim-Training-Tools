# Spec Delta

## MODIFIED Requirements

### Requirement: A generated aircraft can meet its own published profile
A generated arrival SHALL start between the generator's distance bounds from the end of its track. It SHALL never start below the next published floor ahead, never so high that it cannot make the lowest ceiling ahead, and never lower than it could have descended since a published floor it has passed. A ceiling ahead outranks a floor already passed, and the next floor ahead outranks both. A departure SHALL be generated only where it can reach the highest published floor ahead, or else be swapped to a type that can, or skipped.

#### Scenario: Starting altitudes against the ladder
- **WHEN** an arrival is generated
- **THEN** its starting altitude lies inside what its published ladder allows from that point
- **PROOF** every harness of a deck with arrivals: "no generated arrival starts below the next floor, or above the ceiling path unless that floor needs it"

#### Scenario: A floor just passed
- **WHEN** an arrival is generated a short way past a fix with a published floor
- **THEN** it starts no lower than the engine's own descent path from that floor allows, unless a ceiling ahead needs it lower
- **PROOF** every harness of a deck with arrivals: "no generated arrival starts lower than it could have descended from the last floor"

## ADDED Requirements

### Requirement: A generated overflight stays under the deck's cited ceiling
Where the drill contract names an airspace ceiling and its source, every generated overflight SHALL start below it, at a speed that suits that altitude. Where it names none, the Generate panel SHALL say the deck carries no ceiling, so the altitude is a drill choice and may be above the facility's airspace. No ceiling SHALL be supplied by the block itself.

#### Scenario: A deck that cites a ceiling
- **WHEN** overflights are generated at a deck whose contract names a ceiling
- **THEN** every one starts below it, and the Generate panel prints the ceiling and its source
- **PROOF** R90, C90, AZO, S56 and Big Sky harnesses: "every generated overflight starts under the ceiling this deck cites"

#### Scenario: A deck with no ceiling
- **WHEN** the Generate panel is drawn at a deck whose contract names no ceiling
- **THEN** it says no ceiling is carried, and names none
- **PROOF** ZID harnesses: "with no ceiling in the contract, the panel says so and invents none"

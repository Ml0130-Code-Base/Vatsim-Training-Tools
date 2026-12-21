# Spec Delta

## MODIFIED Requirements

### Requirement: A generated aircraft can meet its own published profile
A generated arrival SHALL start within the generator's distance bounds and, in this order of precedence, no lower than the next published floor ahead, no higher than it can descend from to the lowest ceiling ahead, and no lower than it could have descended since a floor it has passed. A generated arrival SHALL start no faster than the published speed limit it last passed, and no faster than a published limit ahead that it could not slow for at the player's own deceleration. A departure SHALL be generated only where it can reach the highest published floor ahead, or else be swapped to a type that can, or skipped.

#### Scenario: Starting altitudes against the ladder
- **WHEN** an arrival is generated
- **THEN** its starting altitude lies inside what its published ladder allows from that point
- **PROOF** every harness of a deck with arrivals: "no generated arrival starts below the next floor, or above the ceiling path unless that floor needs it"

#### Scenario: A floor just passed
- **WHEN** an arrival is generated a short way past a fix with a published floor
- **THEN** it starts no lower than the engine's own descent path from that floor allows, unless a ceiling ahead needs it lower
- **PROOF** every harness of a deck with arrivals: "no generated arrival starts lower than it could have descended from the last floor"

#### Scenario: A speed limit just ahead or just passed
- **WHEN** an arrival is generated past a fix with a published speed limit, or short of one it could not slow for in time
- **THEN** its starting speed is no higher than that limit, so the player never flags the untouched drill for that crossing
- **PROOF** every harness of a deck with arrivals: "no generated arrival starts faster than a published limit it has passed or cannot slow for"; C90 harness: "an untouched generated drill never misses a published crossing or speed limit", with nothing set aside

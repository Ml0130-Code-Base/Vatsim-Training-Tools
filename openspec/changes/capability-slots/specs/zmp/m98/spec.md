# Spec Delta

## ADDED Requirements

### Requirement: A line resting on approximate airspace is a reminder
The deck SHALL declare its dispersal area and its Feeder/Final boundary partial, because the first is
traced from a chart (`claude_M98_DDA_Geometry.md`) and the second is a stand-in derived from
M98 7110.26B 4-4c. A line in the feed that rests on either SHALL say it is a reminder, not a
judgement, and SHALL carry no standing-item tag.

#### Scenario: Inside the dispersal area
- **WHEN** an arrival or an overflight is inside the traced dispersal area at or below its ceiling
- **THEN** the feed says so once, as a reminder, naming the area as traced, and no item is tallied
- **PROOF** M98 harness: "the dispersal-area line is a reminder"

#### Scenario: A handoff accepted before the stand-in boundary
- **WHEN** the trainee accepts a Final-drill handoff before the boundary stand-in
- **THEN** the feed records the acceptance and its time, and no item is tallied
- **PROOF** M98 harness: "accepting before the stand-in is recorded, not graded"

### Requirement: The turn-on altitude line is a reminder
The engine models no glidepath, so its check of the turn-on altitude in M98 7110.26B 4-8 reads the altitude only at the
clearance. The line SHALL be a reminder, as its text already says, and SHALL NOT mark the drill as flagged.

#### Scenario: A low turn-on
- **WHEN** an arrival is cleared for an approach below the altitude 4-8 gives
- **THEN** the feed says so once as a reminder, and the drill's result does not change because of it
- **PROOF** M98 harness: "the turn-on altitude line is a reminder"

### Requirement: No rule is held in engine code alone
Every facility or national rule the engine applies SHALL be read from a data table that carries the rule's citation, and
SHALL NOT be written only in the code of the check that applies it. A message that quotes the rule's
value SHALL take it from the same table.

#### Scenario: A rule's table is changed
- **WHEN** the value of a rule is changed in its table, in a harness copy of the deck
- **THEN** both the check and the message that quotes the value follow the table
- **PROOF** M98 harness: "each check and its message follow the table"

## MODIFIED Requirements

### Requirement: An unaccepted handoff is held out with delay turns
When a Final-drill arrival reaches its boundary stand-in with its handoff not yet accepted, the
Feeder SHALL keep it out of the Final's airspace with left 360-degree turns on the spot at the
engine's standard turn rate, holding altitude, until the trainee accepts. The feed SHALL carry the
Feeder saying so once, as a reminder and not a judgement, with no standing-item tag. On acceptance the
aircraft SHALL roll out on the course it had when it began turning, on a heading, and be switched.

#### Scenario: Not accepted by the boundary
- **WHEN** a flashed arrival reaches its boundary stand-in unaccepted
- **THEN** it begins turning left in place at its altitude, the Feeder's message appears once, and it is said once, as a reminder
- **PROOF** M98 harness: "an unaccepted handoff turns delay 360s at the boundary"

#### Scenario: Accepted mid-turn
- **WHEN** the trainee accepts while the aircraft is turning
- **THEN** it rolls out on its pre-turn course, on a heading, checks in on the Final's frequency, and stops turning
- **PROOF** M98 harness: "accepting during delay turns rolls it out and switches it"

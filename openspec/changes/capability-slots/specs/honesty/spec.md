# Spec Delta

## MODIFIED Requirements

### Requirement: Every deck renders what it does not know
Every deck SHALL carry at least one registry of what it knows and what it does not, and SHALL render
that registry on a page. In a terminal deck that registry SHALL include the shared capability list
(`masters/capability-slots`), and the deck's own document slots SHALL stay beside it as the evidence.
A gap the deck knows of SHALL be displayed, never hidden.

#### Scenario: Empty boundary slots
- **WHEN** a ZID deck, which carries no sector geometry, is evaluated
- **THEN** the sector-boundary and flow-airspace slots read empty, rather than being absent
- **PROOF** ZID harnesses: "sector and flow boundaries are recorded as empty, not hidden"

#### Scenario: A registry on each deck
- **WHEN** any of the ten decks mounts
- **THEN** a page lists what the deck lacks
- **PROOF** unverified

#### Scenario: A deck that had no registry
- **WHEN** the M98, R90, S56 or Big Sky deck is evaluated
- **THEN** it declares every capability in the shared list and renders a row for each
- **PROOF** M98, R90, S56 and Big Sky harnesses: "every capability is declared, in the core's order" and "every capability renders a row, empty ones greyed"

### Requirement: Every grading call names the standing item it exercises
Where a deck grades, every grading entry SHALL carry the id of the standing item it exercises, so no
item silently stops being scored. An entry SHALL be graded only where it rests on a national rule, or on
a capability that is verified and held as data (`masters/capability-slots`). An entry resting on a
partial or text capability SHALL carry no item.

#### Scenario: A grading entry
- **WHEN** M98's engine records a graded event
- **THEN** the entry names a standing item id that exists in `STANDING`
- **PROOF** unverified

#### Scenario: An entry resting on a national rule
- **WHEN** M98's engine records a loss of separation, or a bare "maintain"
- **THEN** the entry is graded against its standing item, whatever M98 declares about its own capabilities
- **PROOF** M98 harness: "national checks fire with every capability emptied"

#### Scenario: An entry resting on partial data
- **WHEN** M98's engine records an event that rests on a capability declared partial
- **THEN** the entry carries no standing item, and its text says it is a reminder, not a judgement
- **PROOF** M98 harness: "partial is never graded"

# honesty Specification

## Purpose

A deck renders the limits of its knowledge. It shows what it holds and what it lacks, what the
documents cannot answer, where two sources disagree, and what it is grading. It never asserts what
it cannot know. This spec states that machinery as tool behaviour. The process around it stays in
root `CLAUDE.md` §1, §5 and §11: how a slot is promoted, how a note is confirmed, and where a
standing item comes from.

## Requirements

### Requirement: Every deck renders what it does not know
Every deck SHALL carry at least one registry of what it knows and what it does not, and SHALL render
that registry on a page. A gap the deck knows of SHALL be displayed, never hidden.

#### Scenario: Empty boundary slots
- **WHEN** a ZID deck, which carries no sector geometry, is evaluated
- **THEN** the sector-boundary and flow-airspace slots read empty, rather than being absent
- **PROOF** ZID harnesses: "sector and flow boundaries are recorded as empty, not hidden"

#### Scenario: A registry on each deck
- **WHEN** any of the ten decks mounts
- **THEN** a page lists what the deck lacks
- **PROOF** unverified

### Requirement: The slot registry carries a state and a source for every slot
Where a deck carries a `SLOTS` registry, every slot SHALL have a unique id, a state of `verified`,
`partial` or `empty`, and the document that fills it. A slot filled from a second-tier source SHALL
NOT read `verified`.

#### Scenario: Every slot is stated
- **WHEN** a ZID deck's slot registry is read
- **THEN** every slot has one of the three states and a source, and no two slots share an id
- **PROOF** ZID harnesses: "every slot has a state and a source" and "slot ids are unique"

#### Scenario: A community outline
- **WHEN** a ZID deck's lateral-outline slot is read
- **THEN** it reads partial, never verified
- **PROOF** ZID harnesses: "the lateral outline is recorded as partial, never verified"

### Requirement: An open question carries the reason it cannot be answered
Where a deck carries an open-questions registry (`OPEN_Q`, spelled `OPENQ` in the ZID decks), every
question SHALL carry the reason the documents cannot settle it.

#### Scenario: A question without a reason
- **WHEN** a ZID deck's open questions are read
- **THEN** there is at least one, and each has both the question and its reason
- **PROOF** ZID harnesses: "every open question carries its reason"

### Requirement: A conflict carries both sides, and the deck picks neither
Where two sources disagree on a value, the deck SHALL carry both values, each with its source.
It SHALL NOT silently use one of them.

#### Scenario: A recorded conflict
- **WHEN** a ZID deck's conflict list is read
- **THEN** every entry has a title and both sides
- **PROOF** ZID harnesses: "every conflict carries both sides"

### Requirement: An unread picture names where it lives
Where a deck lists source pages it could not read because they are pictures, each entry SHALL say
what the picture is and where it is.

#### Scenario: The unread list
- **WHEN** a ZID deck's unread-picture list is read
- **THEN** it is not empty, and each entry names what it shows and where it lives
- **PROOF** ZID harnesses: "every unread picture names where it lives"

### Requirement: Every table and rule cites its source on the page
Every reference table and rule a deck renders SHALL carry the document it came from, and the citation
SHALL render with it. Ids SHALL be unique, every table row SHALL have as many cells as the table has
columns, and every table and rule SHALL belong to a declared group.

#### Scenario: A table without a source
- **WHEN** a ZID deck's tables and rules are read
- **THEN** each has a non-empty source
- **PROOF** ZID harnesses: "every table and rule cites its source"

#### Scenario: Table shape
- **WHEN** a ZID deck's tables are read
- **THEN** every row is as wide as its columns, every id is unique, and every table and rule sits in a declared group that has content
- **PROOF** ZID harnesses: "every table row has as many cells as columns", "table and rule ids are unique", "every table and rule belongs to a declared group" and "every reference group has content"

### Requirement: STANDING is empty until a session is flown
A deck's `STANDING` list SHALL be empty until an OJT session at that facility has been flown and
reviewed. Its items SHALL come only from that facility's flown sessions, never from documents and
never from another facility. Document-derived candidates SHALL NOT enter it.

#### Scenario: A deck with no flown session
- **WHEN** a ZID deck is evaluated
- **THEN** `STANDING` is empty
- **PROOF** ZID harnesses: "STANDING is empty - no <FAC> OJT session has been flown"

#### Scenario: A player in a deck with no standing items
- **WHEN** a ZID deck's fly block runs a drill and ends it
- **THEN** there is still no standing item, no event claims one, and the debrief states that nothing is scored against a standing item
- **PROOF** ZID harnesses: "no standing item exists for the fly block to score against", "no event is graded: STANDING is still empty and no event text claims a standing item" and "the debrief states that nothing is scored against a standing item"

### Requirement: Every grading call names the standing item it exercises
Where a deck grades, every grading entry SHALL carry the id of the standing item it exercises, so no
item silently stops being scored.

#### Scenario: A grading entry
- **WHEN** M98's engine records a graded event
- **THEN** the entry names a standing item id that exists in `STANDING`
- **PROOF** unverified

### Requirement: One ledger, no second class
A deck's drill record SHALL be one ledger. A drill from the practice log and a drill banked in the
player SHALL count identically toward exposures, flags, streak and staleness. A deck with no drill on
record SHALL show an empty ledger, not a seeded one.

#### Scenario: A deck with no drill on record
- **WHEN** a ZID deck is evaluated
- **THEN** its prior-drill list and its ledger are empty, and the ledger has one tier
- **PROOF** ZID harnesses: "PRIOR is empty - no <FAC> drill is on record" and "the ledger is empty and single-tier"

### Requirement: The engine asserts nothing it cannot know
A deck SHALL NOT claim a boundary was crossed, a sector owns airspace, or a restriction was missed,
unless it carries the geometry or the route that would decide it. A deck SHALL NOT carry a per-sector
shape, split or flow boundary that no source supplies. A check weaker than it looks SHALL say in the
interface that it is a reminder, not a judgement.

#### Scenario: No sector geometry
- **WHEN** a ZID deck's namespace is inspected
- **THEN** it carries no per-sector shape, split or flow boundary
- **PROOF** ZID harnesses: "no SECTOR geometry is carried: no per-sector shape, split or flow boundary on the namespace"

#### Scenario: A weak check
- **WHEN** a deck with a player shows a check it cannot ground in geometry
- **THEN** the check's text says it is a reminder, not a judgement
- **PROOF** unverified

### Requirement: The notes layer is anchored, typed and exported to its anchor
Where a deck carries a notes layer, every panel, table and slot SHALL carry a note anchor that the
layer finds. The four note kinds are a note, a correction, a question for the instructor and a
change to the tool. Notes SHALL export as Markdown with each note under a heading named for its
anchor, and with the slot's state and source document printed under the heading.

#### Scenario: Anchors on tables and slots
- **WHEN** a ZID deck renders a reference table
- **THEN** the table carries a note anchor named for its id
- **PROOF** ZID harnesses: "the note rail anchors every table and every slot"

#### Scenario: The note kinds
- **WHEN** the S56 deck's notes layer is read
- **THEN** it offers four note kinds
- **PROOF** S56 harness: "four note kinds"

#### Scenario: A note exported
- **WHEN** a note filed against a slot is exported
- **THEN** it appears under a heading named for the slot's anchor, with the slot's state and source under it
- **PROOF** unverified

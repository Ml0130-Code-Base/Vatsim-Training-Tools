# Spec Delta

## Purpose
One shared list of what a training engine can do, declared against by every terminal deck, so that what a deck's page
says it knows and what its engine acts on come from the same place. A second list names the national rules, which hold at
every facility. Both hold names and rules, never an aviation value. ZMP Center is en route and is not covered.

## ADDED Requirements

### Requirement: One core-owned list of capabilities
The capability block SHALL carry the only list of capabilities. Each entry SHALL have an id, a plain-language title, what it
switches on, a rule for partial and a rule for empty. The list SHALL hold no aviation value. The block SHALL be identical, byte
for byte, in every deck that carries it.

#### Scenario: The list is complete and unique
- **WHEN** the capability block is evaluated
- **THEN** every entry has all five parts and no two entries share an id
- **PROOF** M98 harness: "every capability has a title, a switch and both rules"

#### Scenario: Copies do not drift
- **WHEN** the block in a deck is compared with the master at the repository root
- **THEN** they are identical
- **PROOF** unverified

### Requirement: National rules run at every facility
The capability block SHALL carry a separate list of national rules, each with the paragraph of the national order it comes
from. No facility declaration SHALL switch one off. In a gated engine a national check SHALL be graded where its entry names
an item in `STANDING`, and checked otherwise. A rule whose paragraph is not in the reference markdown SHALL say so.

#### Scenario: Every capability emptied
- **GIVEN** traffic that trips a national check
- **WHEN** it is replayed with every facility capability declared empty
- **THEN** the national check still fires, and is still graded where it names an item in `STANDING`
- **PROOF** M98 harness: "national checks fire with every capability emptied"

#### Scenario: A rule the player does not check
- **WHEN** a deck's player does not check a national rule
- **THEN** the deck says so by the rule's title, and does not imply the rule was met
- **PROOF** every terminal deck's harness: "every national rule says whether this player checks it"

### Requirement: A facility exception held as text softens the national check
Where a facility's order authorizes a value in place of a national one, the deck SHALL declare it as an exception with its
conditions. Held as data, it SHALL replace the national value where its conditions are met. Held as text or partial, the
national check SHALL be a reminder that quotes the exception wherever it could apply, and SHALL NOT be graded there.

#### Scenario: An exception as data
- **WHEN** an aircraft pair meets the conditions of an exception the deck holds as data
- **THEN** the pair is checked against the exception's value, and wake minima still govern where they are larger
- **PROOF** M98 harness: "an exception replaces the national value only where its conditions are met"

#### Scenario: An exception as text
- **WHEN** a pair falls between the national value and an exception the deck holds only as text
- **THEN** the feed gives a reminder quoting the exception, and nothing is graded
- **PROOF** M98 harness: "an exception held as text is a reminder, not a loss"

### Requirement: Every terminal deck declares every capability
Each of the nine terminal decks SHALL declare every capability in the list, in the list's order, empty ones included. A
declaration that misses a capability, or names one the list does not have, SHALL fail the deck's harness.

#### Scenario: A full declaration
- **WHEN** a terminal deck is evaluated
- **THEN** its declaration names exactly the ids in the list, in the same order
- **PROOF** every terminal deck's harness: "every capability is declared, in the core's order"

### Requirement: A declaration states its evidence
Each declared capability SHALL carry a state of `verified`, `partial` or `empty`. One that is not empty SHALL also carry
the form of its value, `data` or `text`, the table or rule in the deck that holds it, its source, and the edition of that
source. A value from a second-tier source SHALL NOT be declared `verified`.

#### Scenario: Evidence that exists
- **WHEN** a capability is declared as held
- **THEN** the table or rule it names exists in the deck and is not empty, and it carries a source
- **PROOF** every terminal deck's harness: "every held capability names a table that exists and is not empty"

#### Scenario: The edition a value was verified against
- **WHEN** a held capability is rendered
- **THEN** it shows its order's effective date, its CIFP cycle or its dataset's pinned version, or says the source is undated
- **PROOF** every terminal deck's harness: "every held capability carries its source's edition"

#### Scenario: A CIFP cycle rolls
- **WHEN** a deck's procedure tables move to a new cycle
- **THEN** the capability shows the new cycle without its declaration being edited
- **PROOF** every terminal deck's harness: "a CIFP capability reads the procedures block's cycle"

#### Scenario: Community geometry
- **WHEN** the S56 or Big Sky deck declares its airspace capabilities, which rest on community polygons
- **THEN** they read partial, never verified
- **PROOF** S56 and Big Sky harnesses: "community airspace is declared partial"

### Requirement: An empty capability says why it is empty
An empty capability SHALL say either that the documents do not state it, or where this repository's reference markdown
states it although the deck does not carry it. The two SHALL NOT read the same on the page.

#### Scenario: Stated but not carried
- **WHEN** a rule is in a facility's reference markdown and not in its deck
- **THEN** the capability reads empty and names the reference file and paragraph that states it
- **PROOF** S56 harness: "an empty capability our reference states names the paragraph"

#### Scenario: Not stated anywhere
- **WHEN** no document read for the facility states a rule
- **THEN** the capability reads empty and says the documents do not state it
- **PROOF** S56 harness: "an empty capability no document states says so"

### Requirement: The state and the form pick the mode
The block SHALL resolve each capability to one mode. Verified data SHALL be checked, and graded only where the entry
names an item in the deck's `STANDING`. Verified text SHALL be a reminder. Partial SHALL be a reminder or the
capability's partial rule, and SHALL never be graded. Empty SHALL follow the capability's empty rule.

#### Scenario: Verified data with a standing item
- **WHEN** a check asks for the mode of a verified data capability and names an item in `STANDING`
- **THEN** the mode is graded
- **PROOF** M98 harness: "verified data grades only against a standing item"

#### Scenario: Verified data without a standing item
- **WHEN** the same check names no item, or one that is not in `STANDING`
- **THEN** the mode is checked, and nothing is tallied
- **PROOF** M98 harness: "verified data grades only against a standing item"

#### Scenario: Verified text
- **WHEN** a capability is verified and its value is held as text
- **THEN** the mode is reminder, whatever `STANDING` holds
- **PROOF** M98 harness: "text never drives a check"

#### Scenario: Partial
- **WHEN** a capability is partial
- **THEN** no entry that rests on it is graded, whatever `STANDING` holds
- **PROOF** M98 harness: "partial is never graded"

### Requirement: A gated engine asserts nothing its capabilities do not support
Where a deck's engine is gated, every check SHALL ask the mode of its capability or national rule when it runs. A check
whose capability is empty SHALL say nothing in the feed about that rule. M98 is the only gated engine under this change.

#### Scenario: Emptying a capability silences its check
- **GIVEN** traffic that trips a check while its capability is held
- **WHEN** the same traffic is replayed with that one capability declared empty
- **THEN** the check does not fire, nothing is tagged for it, and the capability's empty rule is what happens instead
- **PROOF** M98 harness: "emptying each capability silences its checks"

#### Scenario: The block is missing
- **WHEN** a deck's engine runs without the capability block
- **THEN** every capability resolves to its fallback and nothing is graded, national rules included, because the list that says they apply is missing
- **PROOF** M98 harness: "without the capability block nothing is asserted"

### Requirement: A reminder is not a flag
A reminder SHALL say it is a reminder, not a judgement, SHALL carry no standing-item tag, and SHALL use a feed kind of its
own. A reminder SHALL NOT change a drill's result.

#### Scenario: A drill whose only entry of note is a reminder
- **WHEN** a drill ends with one reminder in its feed and no flag
- **THEN** its result is the one it would have had without the reminder, and no standing item is tallied
- **PROOF** M98 harness: "a reminder does not mark the drill"

### Requirement: The debrief says what was not checked
Every debrief in a terminal deck SHALL list, by title, the capabilities and national rules that were not checked in that
drill: those the facility does not hold, and those the player does not use.

#### Scenario: A drill with gaps
- **WHEN** a drill ends in a deck that holds no minimum vectoring altitudes
- **THEN** the debrief lists them as not checked
- **PROOF** every terminal deck's harness: "the debrief lists what was not checked"

### Requirement: A clean statement needs a check behind it
A debrief SHALL NOT state that a fault did not happen unless every case the statement covers was checked. Where some were
not, it SHALL say which.

#### Scenario: Pairs nobody compared
- **WHEN** a drill had two aircraft on the scope that no separation check compared
- **THEN** the debrief does not say there was no loss of separation without also saying what was not compared
- **PROOF** M98 harness: "a clean separation line needs every pair compared"

### Requirement: An unknown rule kind is treated as text
A capability whose facilities state the rule in different shapes SHALL let the declaration name its kind. An engine that
does not know the declared kind SHALL treat the value as text, and SHALL NOT apply another kind's check to it.

#### Scenario: A kind the engine does not have
- **WHEN** a deck declares a verified data capability with a kind the engine does not know
- **THEN** the mode is reminder
- **PROOF** M98 harness: "an unknown rule kind is a reminder, not a check"

### Requirement: The registry renders the same rows everywhere
Every terminal deck SHALL render the full list, in the list's order, with each capability's title, state, form, source
and what the tool does about it in that state. The title SHALL lead and the id SHALL be secondary. An empty capability
SHALL be shown greyed, not left out. Each row SHALL carry a note anchor where the deck has a notes layer.

#### Scenario: The same list on two decks
- **WHEN** the registry is rendered in two terminal decks
- **THEN** both show the same titles in the same order, and differ only in what each facility holds
- **PROOF** checked by driving the page

#### Scenario: An empty row
- **WHEN** a deck renders a capability it declares empty
- **THEN** the row is present, greyed, and says what the tool does instead
- **PROOF** every terminal deck's harness: "every capability renders a row, empty ones greyed"

### Requirement: The list comes first on its page, summary first
The capability list SHALL be the first panel on the page that carries it. It SHALL open with a plain-language summary of how
many capabilities are checked, are reminders only and are not known, and SHALL name those not checked. Rows SHALL be closed
until opened.

#### Scenario: On a phone
- **WHEN** the page is opened at phone width
- **THEN** the summary is visible without scrolling past notes or reference tables, and nothing scrolls sideways
- **PROOF** checked by driving the page

### Requirement: A held capability the player does not use says so
A deck SHALL mark whether its player uses each capability. Where a deck holds a value its player does not use, the row
SHALL say it is held and not used yet, so the page never implies a feature the player does not have.

#### Scenario: Held and not used
- **WHEN** a ZID deck renders its runway-final capability, whose records it holds and its player does not fly
- **THEN** the row says the value is held and that the player does not use it yet
- **PROOF** ZID harnesses: "a held capability the player does not use says so"

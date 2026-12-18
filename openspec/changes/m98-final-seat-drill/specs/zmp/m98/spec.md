# Spec Delta

## Purpose

What the M98 deck does that is particular to M98. Master and `deck-shell` behaviour is not restated
here. This spec opens with the Final seat (#26). Older M98 behaviour enters only when later work
touches it (root `CLAUDE.md` §5.1). Every aviation value it refers to lives in the M98 reference
markdown named beside it.

## ADDED Requirements

### Requirement: A Final seat flies Final traffic
When the seat set is exactly North Final, exactly South Final, or both of them, a drill's MSP
arrivals SHALL start where the Feeder hands them to the Final, not at their arrival gates. Any seat
set that includes a Feeder SHALL keep the Feeder traffic the deck flies today. Whether a drill is a
Final drill SHALL travel with the drill, so a saved or banked drill replays the same way whatever
seat is picked later.

#### Scenario: A single Final seat
- **GIVEN** the seat set is South Final alone, in a configuration whose landing flow the deck carries
- **WHEN** a drill is loaded
- **THEN** every MSP arrival in it starts at its Feeder-to-Final handoff point and checks in on South Final's frequency from `claude_M98_SOP_Reference.md` 2-1
- **PROOF** M98 harness: "a Final seat starts its arrivals at the handoff, not the gate" (to be written)

#### Scenario: A Feeder in the seat set
- **WHEN** the seat set includes South Feeder, with or without a Final
- **THEN** arrivals start at their gates as they do today
- **PROOF** M98 harness: "a seat set with a Feeder keeps the Feeder traffic" (to be written)

#### Scenario: A saved Final drill under another seat
- **GIVEN** a drill saved as a Final drill
- **WHEN** it is replayed with a Feeder seat picked
- **THEN** it still flies as a Final drill
- **PROOF** M98 harness: "a Final drill replays as one whatever the seat" (to be written)

### Requirement: The handoff point is derived from the floor and the published ladder
A Final-drill arrival SHALL start at the first fix on its own published ladder whose crossing equals
the Feeder-to-Arrival handoff altitude M98 7110.26B 4-4c gives its gate in the loaded configuration
(`claude_M98_SOP_Reference.md`), level at that altitude. The strip SHALL say the point is derived
from 4-4c, not published.

#### Scenario: A far gate
- **GIVEN** a loaded configuration whose ZMP-M98 LOA Table 2 row the deck carries, and an arrival from a gate that is far in that flow
- **WHEN** the Final drill is loaded
- **THEN** the arrival starts at the first fix of its ladder that crosses at the far-gate floor, at that altitude, handed off by its gate's Feeder
- **PROOF** M98 harness: "each gate starts at the first fix that crosses at its floor" (to be written)

#### Scenario: No floor, no Final traffic
- **WHEN** a Final drill is built in a configuration for which the order assigns no near or far gates, or for which ZMP-M98 LOA Table 2 has no row
- **THEN** the builder refuses the drill and names the reason; it does not use another flow's floor or ladder
- **PROOF** M98 harness: "a Final drill with no floor or ladder is refused by name" (to be written)

### Requirement: A Final-drill arrival arrives already handed off
A Final-drill arrival SHALL arrive handed off by the Feeder that owns its gate under 4-4d, folded
through the combining chain, with radar service established.

#### Scenario: Who it came from
- **WHEN** a Final-drill arrival checks in
- **THEN** its strip names its gate's Feeder as the position that handed it off, and no radar-identification item is owed
- **PROOF** M98 harness: "a Final-drill arrival arrives handed off by its Feeder" (to be written)

### Requirement: A Final drill carries only the seat's own arrivals
A Final drill SHALL carry only MSP arrivals whose receiver, resolved through the 4-2 localizer split,
the 4-5 crossover rules and the combining chain the deck already applies, is the Final seat. A
far-gate crossover is a Feeder handoff under 4-5 and SHALL NOT be generated into a Final drill. A
Final drill SHALL carry no departures, overflights or satellite traffic.

#### Scenario: North Final's arrivals
- **WHEN** a Final drill is generated for North Final
- **THEN** every arrival in it resolves to North Final as its receiver, and none is a departure, an overflight or a satellite arrival
- **PROOF** M98 harness: "a generated Final drill holds only arrivals the seat receives" (to be written)

#### Scenario: Spacing is not compressed
- **WHEN** a Final drill is generated at a given pressure
- **THEN** the arrivals are spaced as the generator spaces them at that pressure, measured at the handoff point, with no pair deliberately placed in conflict
- **PROOF** M98 harness: "Final drill spacing follows the pressure setting" (to be written)

### Requirement: Leaving the ladder is not a missed Feeder handoff
In a Final drill, an arrival that reaches the end of its published ladder without being vectored
SHALL continue on the track of its last leg and SHALL say so once in the feed. It SHALL NOT be
removed or graded as a missed floor handoff. The M98 boundary check SHALL still apply to it.

#### Scenario: Left alone past the last fix
- **WHEN** a Final-drill arrival reaches the end of its ladder still on its route
- **THEN** it stays in the drill on the last leg's track, the feed says it needs a vector, and no "floor handoff never happened" message appears
- **PROOF** M98 harness: "a Final-drill arrival off the end of its ladder holds the last leg" (to be written)

### Requirement: The switch to Tower is graded against the LOA 7 transfer window
In a Final drill, telling an arrival to contact Tower SHALL be graded against MSP-M98 LOA 7's
communications transfer window, a distance from the runway (`claude_MSP_Tower_Reference.md` §3):
within it, early, or not switched once it has passed. Each outcome SHALL carry the existing
post-handoff tag, and no standing item is added. Any other transmission SHALL parse as before.

#### Scenario: Switched in the window
- **WHEN** a Final-drill arrival is told to contact Tower inside the window
- **THEN** the crew reads back the switch, the feed logs it as good, and the aircraft leaves the frequency
- **PROOF** M98 harness: "contact tower inside the window is good" (to be written)

#### Scenario: Switched early, or never
- **WHEN** an arrival is switched outside the window, or is still on frequency once the window has passed
- **THEN** the early switch is flagged once, the late one is flagged once when the window closes, and an arrival still on frequency at the threshold is critical
- **PROOF** M98 harness: "an early, late or missed tower switch is graded" (to be written)

### Requirement: The Tower frequency is the runway's Local Control or its combined position
A frequency given in a Final-drill switch to Tower SHALL be checked against the Local Control
position responsible for the arrival's runway and the position it combines to
(`claude_MSP_Tower_Reference.md` §2). Both SHALL be accepted.

#### Scenario: Wrong tower frequency
- **WHEN** the switch names a frequency that is neither the runway's Local Control nor its combined position
- **THEN** the switch is flagged, naming the frequencies that would have been right
- **PROOF** M98 harness: "a wrong Local Control frequency is flagged" (to be written)

#### Scenario: Other switches unchanged
- **WHEN** a departure or overflight is switched, or an arrival is switched outside a Final drill
- **THEN** the existing handoff grading runs and the Tower window does not
- **PROOF** M98 harness: "the tower window touches only Final-drill arrivals" (to be written)

### Requirement: The seat panel says what the engine flies from each Final
The position panel SHALL describe North and South Final as seats the engine flies. It SHALL go on
saying the 17/35 West Final is not flown. The North Feeder line SHALL stop calling the 4-4d gate
split missing from the reference set.

#### Scenario: Coverage text
- **WHEN** the position panel is rendered with North Final picked
- **THEN** its coverage line says the engine flies Final traffic from this seat, and the West Final line still says it is not in the engine
- **PROOF** M98 harness: "the coverage lines match what the engine flies" (to be written)

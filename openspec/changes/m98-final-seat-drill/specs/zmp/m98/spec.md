# Spec Delta

## Purpose

What the M98 deck does that is particular to M98. Master and `deck-shell` behaviour is not restated
here. This spec opens with the Final seat (#26). Older M98 behaviour enters only when later work
touches it (root `CLAUDE.md` §5.1). Every aviation value it refers to lives in the M98 reference
markdown named beside it.

## ADDED Requirements

### Requirement: A Final seat flies Final traffic
When the seat set is exactly North Final, exactly South Final, or both of them, a drill's MSP
arrivals SHALL fly their ladders on a simulated Feeder's frequency and SHALL be handed off to the
trainee, rather than starting on the trainee's frequency. Any seat set that includes a Feeder SHALL
keep the Feeder traffic the deck flies today. Whether a drill is a Final drill SHALL travel with the
drill, so a saved or banked drill replays the same way whatever seat is picked later.

#### Scenario: A single Final seat
- **GIVEN** the seat set is South Final alone, in a configuration whose landing flow the deck carries
- **WHEN** a drill is loaded
- **THEN** every MSP arrival in it starts with the Feeder, not on South Final's frequency, and none checks in until its handoff is accepted
- **PROOF** M98 harness: "a Final seat's arrivals start with the Feeder" (to be written)

#### Scenario: A Feeder in the seat set
- **WHEN** the seat set includes South Feeder, with or without a Final
- **THEN** arrivals start on the trainee's frequency at their gates, as they do today
- **PROOF** M98 harness: "a seat set with a Feeder keeps the Feeder traffic" (to be written)

#### Scenario: A saved Final drill under another seat
- **GIVEN** a drill saved as a Final drill
- **WHEN** it is replayed with a Feeder seat picked
- **THEN** it still flies as a Final drill
- **PROOF** M98 harness: "a Final drill replays as one whatever the seat" (to be written)

### Requirement: The Feeder flashes each arrival, and the trainee accepts
The simulated Feeder SHALL initiate a handoff on each Final-drill arrival at a point drawn from the
drill's seed, between the strip's start and the boundary stand-in, and the point SHALL be stored
with the strip. The trainee SHALL accept by a control on the strip or by a typed accept naming the
callsign. On acceptance the Feeder SHALL switch the aircraft, which checks in on the Final's
frequency with radar service established, handed off by the Feeder that owns its gate under 4-4d.

#### Scenario: Accepted before the boundary
- **WHEN** the trainee accepts a flashed handoff before the aircraft reaches the boundary stand-in
- **THEN** the aircraft checks in on the Final's frequency, its strip names its gate's Feeder as the position that handed it off, and no radar-identification item is owed
- **PROOF** M98 harness: "an accepted handoff checks in from its Feeder" (to be written)

#### Scenario: Nothing to accept yet
- **WHEN** the trainee tries to accept an arrival that has not been flashed
- **THEN** nothing changes and the feed says no handoff has been initiated on it
- **PROOF** M98 harness: "accepting before the flash does nothing" (to be written)

#### Scenario: The same seed flashes at the same points
- **WHEN** a Final drill is built twice from one seed, or saved and reloaded
- **THEN** every strip is flashed at the same point along its route both times
- **PROOF** M98 harness: "the flash points follow the seed and survive a save" (to be written)

### Requirement: Accept time is measured on its own clock
The time from a flash to its acceptance SHALL be measured and reported separately from the aircraft
response time, and SHALL NOT enter the aircraft response-time median.

#### Scenario: Two clocks
- **WHEN** a drill has both handoffs accepted and aircraft calls answered
- **THEN** the debrief reports accept times under their own heading and the aircraft median is unchanged by them
- **PROOF** M98 harness: "accept time is a separate timing kind" (to be written)

### Requirement: The boundary stand-in is derived from the floor and the published ladder
Until the Feeder/Final boundary is carried, the deck SHALL stand it in at the first fix on the
arrival's own published ladder whose crossing equals the Feeder-to-Arrival handoff altitude
M98 7110.26B 4-4c gives its gate in the loaded configuration (`claude_M98_SOP_Reference.md`). Every
place that uses it SHALL say it is derived from 4-4c, not published.

#### Scenario: A far gate
- **GIVEN** a loaded configuration whose ZMP-M98 LOA Table 2 row the deck carries, and an arrival from a gate that is far in that flow
- **WHEN** the Final drill is loaded
- **THEN** that arrival's boundary stand-in is the first fix of its ladder that crosses at the far-gate floor
- **PROOF** M98 harness: "each gate's boundary is the first fix that crosses at its floor" (to be written)

#### Scenario: No floor, no Final traffic
- **WHEN** a Final drill is built in a configuration for which the order assigns no near or far gates, or for which ZMP-M98 LOA Table 2 has no row
- **THEN** the builder refuses the drill and names the reason; it does not use another flow's floor or ladder
- **PROOF** M98 harness: "a Final drill with no floor or ladder is refused by name" (to be written)

### Requirement: An unaccepted handoff is held out with delay turns
When a Final-drill arrival reaches its boundary stand-in with its handoff not yet accepted, the
Feeder SHALL keep it out of the Final's airspace with left 360-degree turns on the spot at the
engine's standard turn rate, holding altitude, until the trainee accepts. The feed SHALL carry the
Feeder saying so once, flagged with the existing post-handoff tag. On acceptance the aircraft SHALL
roll out on the course it had when it began turning, on a heading, and be switched.

#### Scenario: Not accepted by the boundary
- **WHEN** a flashed arrival reaches its boundary stand-in unaccepted
- **THEN** it begins turning left in place at its altitude, the Feeder's message appears once, and it is flagged once
- **PROOF** M98 harness: "an unaccepted handoff turns delay 360s at the boundary" (to be written)

#### Scenario: Accepted mid-turn
- **WHEN** the trainee accepts while the aircraft is turning
- **THEN** it rolls out on its pre-turn course, on a heading, checks in on the Final's frequency, and stops turning
- **PROOF** M98 harness: "accepting during delay turns rolls it out and switches it" (to be written)

### Requirement: A Final drill carries only the seat's own arrivals
A Final drill SHALL carry only MSP arrivals whose receiver, resolved through the 4-2 localizer split,
the 4-5 crossover rules and the combining chain the deck already applies, is the Final seat. A
far-gate crossover is a Feeder handoff under 4-5 and SHALL NOT be generated into a Final drill. A
Final drill SHALL carry no departures, overflights or satellite traffic.

#### Scenario: North Final's arrivals
- **WHEN** a Final drill is generated for North Final
- **THEN** every arrival in it resolves to North Final as its receiver, and none is a departure, an overflight or a satellite arrival
- **PROOF** M98 harness: "a generated Final drill holds only arrivals the seat receives" (to be written)

#### Scenario: Combined Final
- **WHEN** a Final drill is generated with North Final and South Final both as the seat
- **THEN** it carries arrivals for both sides, each resolving to one of the two Finals, and still none that is a far-gate crossover
- **PROOF** M98 harness: "a combined Final drill holds both sides' arrivals" (to be written)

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

### Requirement: The Tower frequency follows a combined or split setting
A Final drill SHALL carry a setting saying whether MSP Tower is combined or split, stated in the
frame brief and saved with the drill. Combined, every runway SHALL answer on the combined Local
Control position. Split, each runway SHALL answer on the Local Control position responsible for it
(`claude_MSP_Tower_Reference.md` §2). A frequency given in a switch to Tower SHALL be checked
against that one position, and any other SHALL be flagged.

#### Scenario: Combined
- **GIVEN** the drill's Tower setting is combined
- **WHEN** an arrival to any runway is switched to the combined Local Control frequency
- **THEN** the frequency is accepted, and a split position's frequency would have been flagged
- **PROOF** M98 harness: "combined tower accepts only the combined frequency" (to be written)

#### Scenario: Split
- **GIVEN** the drill's Tower setting is split
- **WHEN** an arrival is switched to the Local Control position responsible for its runway
- **THEN** the frequency is accepted, and another runway's Local Control would have been flagged, naming the right one
- **PROOF** M98 harness: "split tower accepts only the runway's own Local Control" (to be written)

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

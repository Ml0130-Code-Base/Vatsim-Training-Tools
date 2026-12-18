# Spec Delta

## MODIFIED Requirements

### Requirement: The transmit box reads a whole transmission
The transmit box SHALL take several instructions in one transmission, addressed by callsign: altitude, speed, heading, direct, expect runway, descend via, a cleared approach (read back only), altimeter, squawk, radar contact, ident and contact. Spoken digits SHALL be read as the number they say. A bare maintain far from the aircraft's altitude SHALL be queried, not taken.

#### Scenario: Altitude and speed together
- **WHEN** one transmission assigns an altitude and a speed
- **THEN** both are taken, and the altitude is not cut short into the speed
- **PROOF** ZID harnesses: "altitude and speed in one transmission are both taken, and the altitude is not cut short into a speed"

#### Scenario: An altitude as the strip writes it
- **WHEN** an altitude is given in hundreds, as a flight level, or with commas, or is 0
- **THEN** it is read as the strip box reads it, with 0 meaning none
- **PROOF** ZID harnesses: "an altitude is read the way the strip box says it: hundreds under 1,000, FL, commas, and 0 is none"

#### Scenario: A bare maintain far off
- **WHEN** the trainee says only maintain, with an altitude far from the aircraft's own
- **THEN** the aircraft queries it and does not take it
- **PROOF** ZID harnesses: "a bare maintain far from the current altitude is queried, not taken"

#### Scenario: Altitude and altimeter together
- **WHEN** one transmission gives an altimeter setting and assigns an altitude, in either order
- **THEN** the altitude is assigned, and both are read back
- **PROOF** every harness carrying the block: "an altitude given with an altimeter is taken, in either order"

#### Scenario: An altimeter written with a decimal point
- **WHEN** the setting is given with or without its decimal point, in digits or spoken
- **THEN** it is read back as the same four digits
- **PROOF** every harness carrying the block: "an altimeter is read with or without its decimal point"

#### Scenario: Two numbers side by side
- **WHEN** an altitude is followed directly by a speed in knots, with only a comma or a space between them
- **THEN** both are taken as the two numbers given
- **PROOF** every harness carrying the block: "two numbers side by side are not run together"

#### Scenario: A number said in groups
- **WHEN** a heading or a speed is spoken as number words in groups, such as a digit and then a ten
- **THEN** it is read as the number they say
- **PROOF** every harness carrying the block: "a heading or a speed said in groups is the number it says"

#### Scenario: Radar contact is not a switch
- **WHEN** the trainee says radar contact, alone or with another instruction, and names no position or frequency
- **THEN** the aircraft never asks for a frequency, and any other instruction is taken
- **PROOF** every harness carrying the block: "radar contact is never read as a frequency change"

## ADDED Requirements

### Requirement: A spoken altitude is never taken as a different one
An altitude spoken digit by digit, as a number word, or as a mix of words and digits SHALL be read as the altitude it says. One the player cannot read SHALL be refused aloud. It SHALL never be assigned as another altitude.

#### Scenario: Thousands spoken digit by digit
- **WHEN** an altitude is spoken as separate digits before the word thousand, including one that ends in zero
- **THEN** the altitude assigned and read back is the one spoken
- **PROOF** every harness carrying the block: "every thousand spoken digit by digit is read as itself"

#### Scenario: Thousands and hundreds
- **WHEN** hundreds follow the thousands, in words or in digits
- **THEN** both are in the altitude assigned
- **PROOF** every harness carrying the block: "thousands and hundreds are read together, in words or digits"

#### Scenario: An altitude that cannot be read
- **WHEN** the number after descend, climb or maintain has too many digits, a decimal point, or another bare number run on behind it
- **THEN** the aircraft asks for the altitude again and is assigned nothing
- **PROOF** every harness carrying the block: "an altitude that cannot be read is refused aloud, never assigned as another"

### Requirement: A relative turn is flown from the present heading
A turn given in degrees left or right SHALL take the aircraft off its track and turn it that many degrees from its heading at that moment, in the direction said. The crew SHALL read back the turn. A turn given with a heading SHALL stay a turn to that heading.

#### Scenario: Degrees left and right
- **WHEN** the trainee gives a turn in degrees, with the direction before or after the number
- **THEN** the aircraft's target heading is its present heading changed by that amount, in that direction
- **PROOF** every harness carrying the block: "a relative turn is flown from the present heading, either word order"

### Requirement: A crossing is flown at a fix ahead on the aircraft's own track
An instruction to cross a fix at an altitude SHALL be flown when the fix is ahead on the published track the aircraft is flying, with that altitude held after the fix. An arrival descending via SHALL keep its published altitudes until the fix and stop descending via there, and the feed SHALL say so. Otherwise it SHALL be refused, saying why. The feed SHALL say it is unable when the aircraft cannot make the altitude by the fix. Nothing is graded.

#### Scenario: A crossing the aircraft can make
- **WHEN** the trainee tells an aircraft to cross a fix ahead on its track at an altitude it can reach by then
- **THEN** the aircraft crosses the fix at that altitude and holds it, and the crew reads back the fix and the altitude
- **PROOF** every harness of a deck with procedures: "a crossing instruction is met at its fix"

#### Scenario: A crossing that cannot be flown
- **WHEN** the fix is behind the aircraft, is not on its track, or comes too soon for the altitude, or a published floor on the way is too high for it
- **THEN** the crew says unable with the reason, and the aircraft keeps its last clearance
- **PROOF** every harness of a deck with procedures: "a crossing that cannot be flown is refused, and the last clearance stands"

#### Scenario: A crossing does not outlive its drill
- **WHEN** the same strip is loaded again after a crossing was given
- **THEN** it carries no crossing, and its published track is as it was
- **PROOF** every harness of a deck with procedures: "loading the same strip again carries no crossing over, and the published track is untouched"

#### Scenario: A crossing at or above, or at or below
- **WHEN** the trainee gives the crossing as at or above, or at or below
- **THEN** the aircraft asks for it again, and it is not read as a crossing at that altitude
- **PROOF** every harness of a deck with procedures: "an at-or-above or at-or-below crossing is queried, not taken as at"

# Proposal

Plans #84 (extended to the other faults in the same parser), #79 and #85. All four trees are touched:
ZMP (R90), ZAU (C90, AZO), ZLC (S56, Big Sky) and ZID (IND, SDF, CVG). Repo-level files change too:
`fly-block.html`, `drill-block.html`, `claude_Fly_Block_Reference.md` and two master specs. M98 and
ZMP Center carry neither master and are not touched.

## Why

The shared player assigns a wrong altitude when the trainee says it correctly. *"Descend and
maintain one zero thousand"* is read as 1,000 ft in all eight decks, and the crew reads it back as
if it were right. That is the phrase the repository itself teaches
(`claude_Enroute_vs_Terminal_Reference.md`). Other correct transmissions are dropped, or answered
with a question about something nobody said.

The shared generator builds traffic that doesn't fit. Some arrivals start well below a crossing they
have just passed. Jet overflights start far above any airspace these facilities work. All of this was
found by driving the decks on 2026-12-18 at `68f6f8e`.

## What Changes

**The player (`fly-block.html`)**

- A spoken altitude is read as the number it says. "One zero thousand" is 10,000, "two zero thousand"
  is 20,000, and "8 thousand 500" is 8,500.
- Two numbers side by side stay two numbers. *"Descend and maintain 5000, 210 knots"* runs them
  together today.
- An altitude given with an altimeter setting is taken (#84). "Altimeter 30.01" is understood.
- "Radar contact" no longer gets *"say again the frequency"*. Today it does every time, because the
  word "contact" is read as a switch.
- A relative turn is flown: "turn 20 degrees left", "turn left 20 degrees".
- A crossing is flown: "cross <fix> at <altitude>", with or without "and maintain", at a fix ahead on
  the aircraft's own track.

**The generator (`drill-block.html`)**

- An arrival never starts lower than it could have descended since the last published floor it
  passed (#79).
- A jet overflight starts under the ceiling the deck cites. A deck that cites none says so on the
  Generate panel (#85).

**What was looked at and is not a fault.** *"Cleared ILS approach, maintain 3000 until established"*
is taken when the aircraft is within 1,000 ft of it. It is queried only from far above, which is the
existing contract for a bare "maintain", and the same thing M98 flags.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `masters/fly-player`: the transmit box requirement gains the altimeter, radar contact and
  adjacent-number scenarios. New requirements cover spoken altitudes, relative turns and crossings.
- `masters/drill-builder`: the published-profile requirement gains the floor already passed. A new
  requirement covers the overflight ceiling.

## Impact

- Two masters change, so both land byte for byte in all eight decks, checked with `diff`.
- Five drill contracts gain an optional overflight ceiling with its source. The three ZID contracts
  gain nothing, because no ZID document or dataset gives a ceiling.
- Seeds still give the same callsigns, procedures, runways and timing. Only start altitudes, and an
  overflight's speed, can differ from today.
- Saved drills are untouched. They store their own altitudes and replay as saved.
- All eight harnesses gain checks. R90 has no runner of its own and is run through the ZID one.

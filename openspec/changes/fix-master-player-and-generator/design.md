# Design

## Context

`fly-block.html` and `drill-block.html` are copied byte for byte into eight decks: R90, C90, AZO,
S56, Big Sky, IND, SDF and CVG. The transmit box turns speech into digits first (`despell`), then
runs one pattern per instruction over the same text. Both misreads come from that first step, and
the dropped altitude from a guard in the second.

Measured on 2026-12-18 at `68f6f8e`, 40 seeds of ten arrivals per deck, in each deck's default frame:

| Deck | Below the next floor ahead | Lower than it could have descended from the last floor |
|---|---|---|
| R90 | 0 of 400 | 8 |
| C90 | 0 of 400 | 22, of which 6 conflict with a ceiling ahead |
| S56 | 0 of 400 | 0 |
| Big Sky | 0 of 400 | 56 |
| IND | 0 of 400 | 0 |
| SDF | 0 of 400 | 61 |
| CVG | 0 of 400 | 9 |

So #79 is not a start below the next crossing, which the code already prevents. It is a start too far
below the crossing *behind*. Being a little below a floor already passed is normal for an aircraft
that is descending, so counting every such start overstates it. "Could have descended" here means
the engine's own path, `GRAD` in `fly-block.html`, an engine parameter and not aviation data.

## Goals / Non-Goals

**Goals:** correct speech is never taken as something else. The generator's traffic is traffic the
position could see. Both masters stay identical in all eight decks.

**Non-Goals:**
- M98's parser. It does not read spelled-out numbers, and it says *"Nothing parsed"*.
- Other phrases the player doesn't know: "say altitude", "go around", "resume own navigation",
  "stop descent at", climb via a SID, a speed "until" a point. They are refused aloud today.
- Grading a crossing. It stays a reminder, not a judgement.
- The older D-ATIS readers (#62) and the cycle roll (#65).

## Decisions

**D1. Join spoken digits before reading "thousand", and never join whole typed numbers.** Today "1 0
thousand" becomes "1 0", then "10", then 10 hundreds. Joining the run first gives "10 thousand". The
same join also runs whole numbers together ("5000 210"), so typed numbers join only as single digits,
and a comma ends a run. Number *words* said together still join, whatever their size, because "two
ten" and "three sixty" are how speeds and headings are said (settled while building). The word table
also gains seventy, eighty and ninety: without them "heading two seventy" was flown as 002.
*Alternative:* a special case for tens. Rejected, because it leaves the other fault.

**D2. Cut each number out of the text once it is read.** The speed clause already does this. The
altimeter clause gets the same treatment and the `!mAl` guard goes, so the altitude pattern can't see
the altimeter's digits and never needs to be skipped.

**D3. Remove "radar contact" before looking for a switch.** It is cut from the text the contact
pattern reads. *"Radar contact, contact tower"* still switches.

**D4. A crossing sits on the aircraft, beside its track.** It was planned as an altitude written onto
that aircraft's copy of the track. Building it as its own field is simpler, can't leak, and keeps the
feed from calling an assigned altitude the published one. The shared procedure table is never changed.
An aircraft descending via keeps its published altitudes until the fix, then holds the crossing
altitude and is no longer descending via, which the feed says. The crossing is checked when given: too steep for the engine means "unable". Only "at"
is taken. "At or above" and "at or below" are queried, because reading them as "at" would be the same
kind of misread this change removes.

**D5. Raise the start altitude; don't move the start (#79).** The generator takes the higher of
today's answer and the engine's path down from each floor already passed, rounded up to a thousand
where that still makes the ceiling ahead. Where a floor behind and a ceiling ahead conflict, the
ceiling wins, because a crossing still to come is one the trainee can see missed. The next floor ahead
keeps today's precedence over both, because an arrival descending via cannot climb back to it. In 11 of
the 2,800 starts (C90 1, S56 7, CVG 3) that puts the start above the engine's path to the ceiling after
it. The published segment is steeper than the engine's path there, and this change leaves it alone. The issue's other option, starting at a
later fix, changes the spacing and timing of every drill. No random number is added or removed.

**D6. The ceiling comes from each deck's contract, with its source (#85).** The contract gains an
optional `ceiling: {ft, src}`.

| Deck | Value | Source |
|---|---|---|
| R90 | the lowest in the deck's `CEILING` table | ZMP-R90 LOA paragraph 3. The ceiling differs by area, and the generator doesn't know which area a line crosses |
| AZO | the deck's `FOOTPRINT.ceiling` | VATGlasses ZAU at `c469b42`; SOP Appendix B legend agrees |
| C90 | the deck's `FOOTPRINT.ceiling` | VATGlasses ZAU at `c469b42` |
| S56, Big Sky | the highest stratum in the facility's own blocks (per area at Big Sky) | `claude_ZLC_Sector_Geometry_Reference.md`, VATGlasses ZLC |
| IND, SDF, CVG | none | the SimAware outline is lateral only |

Every one of the five reads the value the deck already holds, so there is no second copy and no slot
moves. S56 and Big Sky were first planned as a new value; both turned out to carry the strata already,
in `SECTORS[].blocks` (found while building). Their true ceiling varies by sector and flow. The highest
stratum only says "not above all of it", and the panel says that.

Jets are placed on whole thousands in the upper part of the airspace, using the one random draw the
altitude already uses. The light aircraft altitudes are unchanged. *Alternative for ZID:* a typical
terminal ceiling. Rejected, because it would be invented (invariant 1).

**D7. The masters land with the first tree.** The root masters and the block reference ride with the
ZID commit, because the ZID harnesses are the fullest. The other three trees copy the same bytes.

**Left alone, found while building:** a start *speed* above a published limit just ahead (C90, one
strip in 160). It predates this change, and the old harness sweep was hiding it. It is #87.

## Risks / Trade-offs

- [Two decks drift while the four commits land] → one session, and `diff` against the master in every
  deck at the end of each commit.
- [The stricter digit join breaks a phrase that works today] → keep every existing parser check, and
  add a table of phrases with their expected reading, run in all eight decks.
- [A seed noted by the trainee gives a different altitude] → saved drills store altitudes and are not
  affected. The block reference says so.
- [A crossing leaks into the next drill] → it sits on the aircraft, and a check
  loads the same strip twice.

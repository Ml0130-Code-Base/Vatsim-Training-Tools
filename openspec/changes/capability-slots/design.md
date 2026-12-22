# Design

## Context

See `proposal.md` for why. The current state that shapes the approach:

- **Registries.** C90, AZO, IND, SDF and CVG carry `SLOTS`. M98, R90 and S56 carry `OPEN_Q` only. Big Sky has a
  prose page. `slotState()` exists in C90 and the ZID decks, and nothing calls it.
- **Two engines.** M98 has its own (blocks 1 and 2). The other eight fly on `fly-block.html`, an older extract
  of M98's player that grades nothing.
- **Two kinds of rule are mixed together in M98's checks.** Some come from the facility's orders. Others come from the
  national order and hold everywhere: separation, wake, *climb/descend and maintain*, the speed phrases. Of M98's five
  standing items, `sep` and `maintain` rest wholly on national rules, and `speed` mostly does.
- **Evidence.** Three passes on #89 mapped 20 capabilities across nine decks. The corrected matrix is at the end
  of this file, and it is where each deck's declaration starts.
- **The owner's rule** (2026-12-21): verified runs the check, graded only if `STANDING` has an item; partial runs
  it as *"reminder, not a judgement"*; empty turns it off and the page shows it greyed.

**Master blocks touched:** one new one, `capability-block.html`, copied into M98, R90, C90, AZO, S56, Big Sky, IND,
SDF and CVG. None of the five existing masters changes.

## Goals / Non-Goals

**Goals**
- One list, one order and one meaning for each state, in every terminal deck.
- In M98, no check runs without asking its capability.
- National rules run in every gated engine, whatever a facility declares.
- A debrief never leaves a rule unmentioned because it was not checked.
- Nothing about M98's behaviour changes except what D6 and D11 name.

**Non-Goals**
- Extracting the engine, or gating the fly master. Rewiring code that is about to be replaced is wasted work.
- Converting prose to data. This change records where the prose is; each conversion is its own data work.
- Any new standing item, or any new aviation value.

## Decisions

**D1 to D7 were confirmed by the owner on 2026-12-22, as written.** D1 to D5 answer the five questions on #89. D6 was found
while writing this design. D7 came out of the nine-viewpoint review on 2026-12-22 (hobbyist, pilot and controller, each
new, experienced and professional), which the agent role-played; no instructor has reviewed this. The owner asked for
that review's fixes to be folded in the same day. D8 onward are engineering choices.

### D1. The core owns the list, and every deck declares every row
**Confirmed, owner, 2026-12-22.**

A deck that leaves a row out fails its harness. The alternative, letting each deck keep its own ids and map them,
is less work now, but it is how the five registries drifted apart.

### D2. One list of 27, with rule kinds inside a capability
**Confirmed, owner, 2026-12-22.**

The issue body lists 18 and the matrix 20. Merged they make 24. Minimum vectoring altitudes, missed approaches and
facility exceptions to national rules make 27. A capability is one question the engine asks. **How a facility states the
answer is a rule kind inside it.** The
switch to Tower already has three kinds: a distance band from the runway (M98), a limit from the field or
threshold (Boise, CVG), and a floor from the tower's boundary (S56). A deck names its kind. An engine that does not
know the kind treats the row as text.

The alternative is a capability per kind, which would give each deck rows that can never apply to it.

### D3. Each capability has its own written rule for partial and for empty
**Confirmed, owner, 2026-12-22.**

One blanket rule does not work: with no assignment table the aircraft still flies, and the trainee picks the
transition.

The title is what a trainee reads. The id is for the code and the specs, and the page shows it only as small print.

| Id | Title on the page | Switches on | Partial, or text only | Empty |
|---|---|---|---|---|
| `seat.positions` | Positions and frequencies | the seat, its frequency, who can be called | the positions held; the missing ones are named | no seat is offered |
| `seat.combining` | Who covers a closed position | who absorbs a closed position | the stated folds apply; a disputed one is shown with both sources | each open position answers only for itself |
| `flow.configs` | Runway configurations | configuration from wind or D-ATIS | the trainee picks from those held; a suggestion is a reminder | the trainee states the configuration; nothing follows from it |
| `proc.tracks` | Published arrivals and departures | flying published STARs and SIDs | a strip whose track resolves flies it; any other is refused by name | no procedure strip is offered |
| `proc.assignment` | Which route each runway setup uses | which transition a configuration gets | assigned where a row exists; the trainee picks elsewhere | the trainee picks |
| `arr.entry` | How Center delivers an arrival | where and how high Center delivers an arrival | the value is shown as a reminder | the published profile is used, and the page says so |
| `arr.floors` | Altitudes between our own positions | the altitude check at a handoff inside the facility | the value is shown as a reminder | no check |
| `arr.receiver` | Who takes an arrival | which position takes an arrival | the expected position is shown as a reminder; any open one is accepted | any open position is accepted |
| `dep.receiver` | Which Center sector takes a departure | which outside sector takes a departure | the sector is named as an inference | "Center", with no sector named |
| `dep.release` | When to release a departure | when a departure must be released | the rule is shown as a reminder | no check |
| `final.intercept` | Turning onto final | where and how high an arrival joins final | the rule is shown as a reminder | no check |
| `ifc.control` | What you may do at first contact | control on first contact, for turns or descent | the rule is shown as a reminder | no check |
| `visual.minima` | Facility weather limits for visuals | a facility's own weather rule for a visual approach | the rule is shown as a reminder | only the national rule applies |
| `rwy.final` | Flying the final approach | approach clearance, intercept and spacing on final | the clearance is read back and not flown, and the feed says so | the same |
| `missed.approach` | Go-arounds and missed approaches | the instruction, the altitude and who gets the aircraft | the rule is shown as a reminder; no go-around is flown | no go-around is flown, and the page says so |
| `twr.transfer` | When to switch to Tower | the switch to Tower and its timing | the switch is accepted; timing is a reminder | the switch is accepted with no timing |
| `seat.final` | Working the Final seat | the Final seat's own traffic | flies on a stated stand-in; lines about the stand-in are reminders | the seat sets the frame only |
| `rules.exceptions` | Local exceptions to national rules | a facility authorization that replaces a national value | the national check becomes a reminder where the exception could apply, and quotes it | the national value applies |
| `airspace.boundary` | The edge of your airspace | the "outside your airspace" warning and the neighbour | a reminder that states its tolerance | nothing is claimed |
| `airspace.sectors` | Who owns which piece inside | who owns a piece of airspace inside the facility | a reminder that states its tolerance | nothing is claimed |
| `airspace.dispersal` | Departure dispersal areas | entry into a departure dispersal area | a reminder that states its tolerance | nothing is claimed |
| `airspace.mva` | Minimum vectoring altitudes | an altitude below the minimum vectoring altitude | a reminder that states its coverage | nothing is claimed |
| `ids.handoff` | Handoff identifiers | the handoff identifier on a strip | shown, not checked | free text |
| `ids.scratchpad` | Scratchpad codes | the scratchpad code on a strip | shown, not checked | free text |
| `ids.beacon` | Squawk code blocks | the squawk-block reminder | shown as a reminder | any legal code is accepted |
| `events.landline` | Landline calls | the catalogue of coordination calls | the calls held are offered | the author types their own |
| `grading` | Graded training items | tagging an entry to a standing item | not used: `STANDING` has items or it does not | nothing is tagged |

Every *no check* and *nothing is claimed* above also puts the row on the debrief's *not checked* list (D11).

### D4. Facility-independent reference data stays out of the core
**Confirmed, owner, 2026-12-22.**

Wake classes, national minima and callsign voicing belong to no facility. M98 holds them in its engine blocks. They get
a cited home in a shared reference table that a deck declares it uses. **This change only records that**, because the
tables move when the engine is extracted. Until then M98 keeps them where they are, and the master carries names only.

### D5. A capability records the form of its value as well as its state
**Confirmed, owner, 2026-12-22.**

`state` is `verified`, `partial` or `empty`. `form` is `data` or `text`. They are separate because verified text is
common: IND's arrival table is a faithful copy of its SOP, and its altitude cells are sentences.

| State | Form | Mode |
|---|---|---|
| verified | data | **graded** if the entry's item is in `STANDING`, otherwise **checked** |
| verified | text | **reminder**, quoting the text |
| partial | either | **reminder**, or the capability's partial rule |
| empty | - | the capability's empty rule |

A row also records three honest details:
- **`stated`**, on an empty row: the reference file and paragraph, where our own markdown states the rule but the
  deck does not carry it. This is common at S56 and Big Sky. It separates "the documents are silent" from "we have
  not carried it".
- **`wired`**: whether this deck's player uses the capability. IND holds runway records its player does not use, and
  the page has to say so rather than imply a feature.
- **`asOf`**, on every held row: the effective date of the order, the CIFP cycle, or the commit a community dataset is
  pinned to. *Verified* means verified against that edition. A source with no date says *undated*. A CIFP row reads the
  cycle its procedures block already carries, so a roll cannot leave the two disagreeing.

### D6. Partial means M98 loses three graded lines
**Confirmed, owner, 2026-12-22.**

The owner's rule says partial data is a reminder. Two M98 capabilities are partial by the deck's own account, and
both are graded today:

| Line in the M98 feed | Tagged today | Why its capability is partial |
|---|---|---|
| an aircraft inside the dispersal area | `floors` | the polygon was traced off a chart, to about half a mile, for the 12 and 12-17 configurations only (`claude_M98_DDA_Geometry.md`) |
| the Feeder holding out an unaccepted handoff | `posthandoff` | the boundary is a stand-in derived from 4-4c, not published |
| a handoff accepted before that boundary | `posthandoff` | the same stand-in |

They keep firing, gain the words *"reminder, not a judgement"*, stop being tallied, and use the reminder kind in D11 so
that they do not mark the drill either. **Alternative:** a partial
rule that lets a named capability stay graded within its stated tolerance. That keeps M98's tallies as they are, but
it makes "partial" mean two things, and the next deck will want the same exception. Past tallies are not rewritten
either way.

### D7. National rules are their own layer, and always run
**Confirmed, owner, 2026-12-22.**

The first draft gave separation, wake and phraseology no capability, and then said only capability-backed entries may be
graded. Taken literally, M98 would have stopped grading `sep` and `maintain`.

The master carries a second, shorter list: the **national rules**. A facility does not declare them, because it does not
get to lack them. Each deck states only whether its player checks each one.

| Id | Title on the page | Paragraph, FAA JO 7110.65BB | Standing item at M98 |
|---|---|---|---|
| `nat.separation` | Radar separation | 5-5-4 | `sep` |
| `nat.wake` | Wake turbulence spacing | 5-5-4 | `sep` |
| `nat.maintain` | "Climb/descend and maintain" | not in our reference set yet | `maintain` |
| `nat.speed` | Speed phrases | 5-7-4 | `speed` |
| `nat.service` | Code, identification, radar contact | 5-3-1 and 5-3-2, sub-paragraphs unconfirmed | none |
| `nat.clearance` | A complete IFR clearance | not in our reference set yet | none |
| `nat.approach` | Clearing an approach by name | 4-8-1 | none |
| `nat.visual` | Clearing a visual approach | 7-4-3 | none |
| `nat.altimeter` | The right altimeter | not in our reference set yet | none |
| `nat.handoff` | Handoff before frequency change | 5-4-5, unconfirmed for this wording | `posthandoff` |

Citations are as our reference markdown gives them (`claude_M98_7110_Reference.md`,
`claude_Enroute_vs_Terminal_Reference.md`). A gap in that column is work for task 3.2, not something to fill from memory.

- **Mode.** Graded if the item is in `STANDING`, otherwise checked. No facility state can turn one off.
- **Facility exceptions are the one way a facility changes one.** `rules.exceptions` holds authorizations that replace a
  national value. Reduced spacing on final is the live case, in three shapes: MSP-M98 LOA 7.j (one runway, when it is the
  only one advertised), IND SOP Local Control (one runway pair) and CVG SOP Local Control (all runways). Each has its own
  conditions.
- **An exception held only as text makes the national check a reminder where it could apply.** Otherwise the engine calls
  a legal gap a loss of separation. M98 did this until `7467114` (#92), which holds LOA 7.j as data in `FINAL_REDUCED`.
  That table is the model for an exception row, except that 5-5-4's own conditions are ones the sim cannot see.
- **M98's visual-approach weather check is national**, not a facility minimum, so its `visual.minima` row is empty.

**Alternative:** declare national rules as ordinary capabilities. That lets a facility leave separation "empty", which is
never true.

### D8. How the block attaches: the deck declares, the master wires
M98's checks sit in block 1, and `deck-shell` says a block depends only on blocks before it. So block 1 cannot call a
later master. Instead:
1. The deck block carries its declaration as plain data on its namespace, plus a `mode(id, item)` function that
   returns the fallback for everything.
2. The master block, placed after the deck and before any block that must stay last (the ZLC pages block), checks the
   declaration against its list and replaces `mode` with the real resolver.
3. Every check asks `mode` when it runs, never when it loads.

If the master is missing, everything falls back and nothing is asserted. The harness's block count is what makes that
loud. Putting the master first was considered, and rejected here because it changes the `deck-shell` rule that the deck
is the first block, and shifts every harness's block indices. Extracting the engine may reopen that.

### D9. Rules held in M98's code move to tables first, with no behaviour change
Found by reading block 1. Each moves to a table with its citation, in its own commit step, before any gating:

| Rule in code | Capability | Source the deck names |
|---|---|---|
| the default runway applied at the SAVVG split | `proc.assignment` | ZMP-M98 LOA Table 2 |
| the speed check at GREAK | `proc.tracks` | the published ladder |
| the common trunk starting at ELLKO | `proc.tracks` | the published ladder |
| the dispersal area's ceiling | `airspace.dispersal` | MSP-M98 LOA 5.a(3) |
| the intercept angle | `final.intercept` | M98 7110.26B 4-7 |
| the turn-on altitude, and Runway 17 from the north | `final.intercept` | M98 7110.26B 4-8 |
| the near-gate and far-gate wording that tests a floor's value | `arr.floors` | M98 7110.26B 4-4c |
| the release distance and altitude repeated in message text | `dep.release` | ZMP-M98 LOA 4.c |

The list came from one read, so task 3.1 sweeps blocks 1 and 2 again before anything moves.

### D10. "All on" proves nothing, so the harness turns capabilities off
M98 holds nearly everything, so its existing checks only prove that nothing broke. A new sweep empties one capability
at a time in a copy of M98's declaration, replays traffic that would trip its check, and asserts that the check is
silent and nothing is tagged. It also asserts that **every national check still fires** with all 27 emptied. A made-up
facility that holds nothing needs an engine separate from M98, so it comes
with the extraction.

### D11. What was not checked is said out loud, and a reminder is not a flag
- **A reminder gets its own feed kind.** A drill's result is worked out from the kinds in its feed, so an untagged line
  that is still a `flag` marks the whole drill as flagged. Every line that says *"reminder, not a judgement"* uses the
  new kind. At M98 that is the three lines in D6 and the turn-on altitude line (M98 7110.26B 4-8), which already calls
  itself a reminder. No new colour: it uses the dim ink the design system has.
- **Every debrief ends with *Not checked in this drill*.** It lists the empty rows, the held rows the player does not use,
  and the national rules the player does not check, by title. The block adds the list by wrapping the deck's own
  end-of-drill handler, so the fly master's bytes do not change.
- **A clean statement needs a check behind it.** *"No loss of separation"* may only appear if every pair was compared.
  M98 met this in `7467114` (#92), where the debrief clears only the pairs it compared; this change makes it a rule for
  every deck.

### D12. The list is findable, and plain
On a phone, IND's current registry starts about 52,700 pixels down a 60,000-pixel page (measured 2026-12-22 at 375 by
812). So:
- The list is the **first panel on its page**, above the notes and the reference tables.
- It opens with a **summary**: how many are checked, reminders and not known, then the titles of everything not checked.
  That keeps today's gaps-first reading while the rows stay in one fixed order.
- **Rows are closed by default** and open on a tap, so 27 rows do not become another wall.
- States and modes are said in plain words: *checked*, *reminder only*, *not known here*.

## Risks / Trade-offs

- **[A gate is missed and a check runs ungated]** -> the sweep in D10, plus a harness check that every graded entry
  went through `mode`.
- **[A declaration overstates what a deck holds]** -> each row cites the table or rule that holds the value, and the
  harness checks that a `data` row's table exists and is not empty. Whether a sentence is really data still takes a
  person reading it.
- **[Two registries on one page confuse]** -> the capability list comes first, and the document slots sit under it as
  *what the documents gave us*. A note filed on either keeps its anchor.
- **[Renaming an id breaks a deck]** -> ids are fixed once this lands. A rename is a change to this spec.
- **[Eight decks declare capabilities no engine reads yet]** -> `wired` says so on the page.
- **[`turnon` is a log tag with no standing item]** -> already true today, and it resolves to *checked*. Left alone.

## Migration Plan

1. After the CIFP roll (#65). The M98 separation fix (#92, `7467114`) and the generator fix (#83) landed on 2026-12-22.
2. ZMP commit: the master, its reference, root `CLAUDE.md`, M98 and R90. Then ZAU, ZLC and ZID, in any order. Then a
   repo-level archive commit.
3. Each commit stands alone: a deck without the block keeps working as it does today.
4. Rollback is a revert of that tree's commit. Nothing stored in `localStorage` changes shape.

## Open Questions

- **Is M98's lateral boundary verified or partial?** The ring is the owner's, but its Rochester segment was moved onto
  SimAware's line in #59, and the current `honesty` spec says a second-tier source is never verified. Settled when
  M98's row is written (task 3.3), with the owner. If partial, its warning becomes a reminder like the three in D6.
- **Which rows were never read?** `seat.final`, `airspace.dispersal`, `airspace.mva`, `ids.beacon` and
  `events.landline` are not in the matrix, and neither are the cells marked `?`. Each deck's declaration task reads them.

## The starting matrix, corrected 2026-12-22

`D` data - `T` text in the deck - `T*` text in our reference markdown only (declared empty, with `stated`) - `P` partial -
`-` nothing - `?` not read.

```
capability          M98  R90  C90  AZO  S56  BSK  IND  SDF  CVG
seat.positions       D    D    D    D    D    D    D    D    D
seat.combining       D    T*   D    D    D    D    D    D    D
flow.configs         D    D    D    -    D    D    P    P    T
proc.tracks          D    D    D    -    D    D    D    D    D
proc.assignment      D    -    -    -    T*   T*   T    T    T
arr.entry            D    D    T    T    T*   -    T    T    T
arr.floors           D    -    P    T    T*   T*   -    T    T
arr.receiver         D    -    T    -    T*   T*   T    T    T
dep.receiver         P    P    -    T    T*   -    T    T    T
dep.release          D    -    -    T    -    -    T    T    T
final.intercept      P    -    T    -    T*   -    T    T    T
ifc.control          D    T    -    -    T*   T*   T    T    T
visual.minima        -    -    -    T    -    -    -    -    -
rwy.final            D    P    P    -    D    D    D    D    D
missed.approach      T*   T*   ?    ?    T*   T*   T    T    T
twr.transfer         D    P    -    -    T*   T*   -    -    T
rules.exceptions     D    ?    ?    ?    ?    ?    T    ?    T
airspace.boundary    D    P    P    P    D    D    P    P    P
airspace.sectors     -    -    -    -    D    D    -    -    -
ids.handoff          D    D    -    -    -    -    D    D    D
ids.scratchpad       D    D    -    -    -    -    D    D    D
grading              D    -    -    -    -    -    -    -    -
```

Four cells differ from the third comment on #89, and two rows are new:
- **R90 `seat.combining`** was nothing. The chart was read on 2026-12-22 (`claude_R90_SOP_Reference.md` 2.10) and the
  deck does not carry it (#30). **Conflict, both kept:** the order draws Radar Offutt under Radar West, and vNAS
  parents it to Radar Lincoln.
- **Big Sky `flow.configs`** was split. #90 put Bozeman's rule in the deck.
- **M98 `dep.receiver`** was nothing. The engine infers a sector from ZMP-M98 LOA Table 1, and says it is an inference.
- **M98 `visual.minima`** was data. The rule is national (D7).
- **`missed.approach`** is new. IND, SDF and CVG state it under Local Control. Bozeman, R90 (`claude_R90_SOP_Reference.md`,
  the scratchpad notes) and M98's satellite towers state it in the reference markdown only. S56 states only one
  coordination step, for SPK.
- **`rules.exceptions`** is new, with the three sources D7 names.

Two cells need care when they are declared. S56 and Big Sky are marked `D` for both airspace rows, on VATGlasses
polygons. The value is data, but the source is second-tier, so its **state** is partial.

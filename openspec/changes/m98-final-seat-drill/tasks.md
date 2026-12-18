# Tasks

Plans #26 (Final half). One ZMP commit, then a repo-level archive commit. Every task is in
`ZMP/M98 Training/` unless named. The owner answered three of the four design questions on
2026-12-18. The fourth (a combined North + South Final) is still open, and design D5 allows both
until it is answered.

## 1. Pick up

- [ ] 1.1 Comment on #26: picking up the Final half, linking `openspec/changes/m98-final-seat-drill/`.
- [ ] 1.2 If the owner has answered the combined-Final question, record it in `design.md` D5 first.

## 2. The Feeder's handoff and the boundary (block 1)

- [ ] 2.1 Add `isFinalDrill()`: the seat set is N, S, or N and S, with no Feeder. Read the drill
      record's `final` flag first, so a saved drill replays as it was built.
- [ ] 2.2 Add `finalBoundaryFix(gate, cfg, trans)`: the first fix on `ladderFor(...)` whose crossing
      equals `floorFor(gate)` in the loaded flow, and its distance along the route. Return null where
      either is null (design D2).
- [ ] 2.3 In `ddLoad` and the block 2 drill wrapper: a Final-drill arrival starts on its ladder at
      its `dtg`, descending via, off the trainee's frequency, with its Feeder from `FEEDER_POS`
      through the combining chain. Read `flashAt`, or the start for a hand-built strip.
- [ ] 2.4 In `tick`: flash at `flashAt` (the strip and data block show it, the feed says so once).
      At the boundary fix with no acceptance, delay turns: left at `TURN_RATE`, altitude held, the
      Feeder's line once, flagged once, `posthandoff` (design D8).
- [ ] 2.5 Accepting: a strip control and a typed "accept" with the callsign, caught before the
      parser's callsign verbs. Refused, with a reason, before the flash. On acceptance: roll out on
      the pre-turn course if turning (`nav: 'heading'`), switch, check in on the Final's frequency,
      `radar: 'established'`.
- [ ] 2.6 In `tick`'s route-end branch: in a Final drill, put the arrival onto its last leg's course
      with `beginVector`, log the one info line, and skip the floor-handoff crit (design D3).

## 3. The generator, settings and validation (block 2)

- [ ] 3.1 Final drill in `gen`: arrivals only, and only those whose `receiverFor` is the seat; set
      `final: true`; space by the existing pressure; draw each `flashAt` from the seed between the
      start and the boundary fix.
- [ ] 3.2 The Tower setting, `twr`: combined or split, on the frame panel, saved with the drill,
      stated in the frame brief, defaulting to combined (design D4).
- [ ] 3.3 Accept timing: a `TIMING` kind of its own, flash to accept, reported in the debrief
      and kept out of the aircraft median.
- [ ] 3.4 `validate`: refuse a Final drill in a configuration with no floor or no Table 2 row,
      naming which. Refuse any departure, overflight or satellite strip in it, and a `flashAt` past
      the boundary fix.
- [ ] 3.5 The strip's context line, the scope label and the delay-turn message say the boundary
      is derived from 4-4c, not published.
- [ ] 3.6 `COVERAGE`: N and S are flown, J is not, and drop the stale North Feeder "not in the
      reference set" line.

## 4. The switch to Tower (block 1)

- [ ] 4.1 Add `towerFor(rwy, twr)`: combined gives the combined Local Control position for every
      runway; split gives the runway's own. Read from MSP's `twrFrq` and
      `claude_MSP_Tower_Reference.md` §2, with no second copy of a frequency.
- [ ] 4.2 In `transmit`: for a Final-drill arrival, a "contact tower" clause is graded against the
      6 to 8 NM window and against the one frequency `towerFor` gives (design D4). The crew reads
      back the switch and the aircraft leaves the frequency. Tag `posthandoff`.
- [ ] 4.3 In `tick`: one flag when the window passes with the arrival still on frequency, and crit at
      the threshold. The threshold log no longer says "Tower has it" for an arrival that was never
      switched.
- [ ] 4.4 Confirm the departure, overflight and Feeder switch branches are untouched.

## 5. Harness and records

- [ ] 5.1 `smoke-test.mjs`: one check per scenario in `specs/zmp/m98/spec.md`, named as each
      scenario's PROOF line names it. Update the PROOF lines if a name changes.
- [ ] 5.2 Mutants, one line each, each failing its check:
  - the strip starts on the trainee's frequency;
  - accepting before the flash;
  - no delay turns at the boundary;
  - turning right;
  - the floor-handoff crit left on;
  - the window bounds swapped;
  - split accepting the combined frequency;
  - the tower verb catching a departure.
- [ ] 5.3 Drive the real page over local HTTP, on a South Final drill on a 12s with Tower split:
  - accept one handoff early, vector it to the ILS, clear it by name, and contact its Local
    Control at 7 NM;
  - leave a second unaccepted and watch the delay turns, then accept it mid-turn;
  - leave a third unswitched and watch the flag and the crit;
  - console clean.
- [ ] 5.4 Rewrite the M98 `CLAUDE.md` engine section ("the arrival traffic the engine flies is
      still the feeder problem") in the present tense, and add the harness count.
- [ ] 5.5 Regenerate the three paste files from the deck.

## 6. Land

- [ ] 6.1 Run `smoke-test-browser.html` last and record the count. Commit `ZMP/` only, staged by
      path, citing M98 7110.26B 2-4, 2-5.b, 4-1, 4-2, 4-4c and 4-4d, MSP-M98 LOA 7 and MSP ATCT
      7110.26H 2-1-3, and the owner's rulings of 2026-12-18.
- [ ] 6.2 Archive the change in a repo-level commit (`openspec/specs/zmp/m98/` is created by the
      archive and belongs to the ZMP tree, so check the boundary with both §14 commands).
- [ ] 6.3 Comment on #26 with the commits, the archive and what is left: the Satellite half (#27),
      the West Final, the 4-7 turn-ons, and the combined-Final question if still open. #26 stays
      open for the owner.

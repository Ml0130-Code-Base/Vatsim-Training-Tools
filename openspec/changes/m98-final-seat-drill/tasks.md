# Tasks

Plans #26 (Final half). One ZMP commit, then a repo-level archive commit. Every task is in
`ZMP/M98 Training/` unless named. Before starting, the owner answers the four open questions in
`design.md`; a "no" to D1 or D4 changes tasks 2 and 4.

## 1. Pick up

- [ ] 1.1 Comment on #26: picking up the Final half, linking `openspec/changes/m98-final-seat-drill/`.
- [ ] 1.2 Record the owner's answers to the design's open questions in `design.md` before writing code.

## 2. Where a Final-drill arrival starts (block 1)

- [ ] 2.1 Add `isFinalDrill()`: the seat set is N, S, or N and S, with no Feeder. Read the drill
      record's `final` flag first, so a saved drill replays as it was built.
- [ ] 2.2 Add `finalStartFix(gate, cfg, trans)`: the first fix on `ladderFor(...)` whose crossing
      equals `floorFor(gate)` in the loaded flow. Return null where either is null.
- [ ] 2.3 In `ddLoad` and the block 2 drill wrapper: for a Final drill, place each MSP arrival at that
      fix, with `hardAlt` at the floor, `radar: 'established'`, and `from` set to the gate's Feeder through the combining
      chain. Its check-in names the Final's frequency.
- [ ] 2.4 In `tick`'s route-end branch: in a Final drill, put the arrival onto its last leg's course
      with `beginVector`, log the one info line, and skip the floor-handoff crit (design D3).

## 3. The generator and validation (block 2)

- [ ] 3.1 Final drill in `gen`: arrivals only, and only those whose `receiverFor` is the seat; set
      `final: true` on the record; space by the existing pressure, measured at the start fix.
- [ ] 3.2 `validate`: refuse a Final drill in a configuration with no floor or no Table 2 row,
      naming which. Refuse any departure, overflight or satellite strip in it.
- [ ] 3.3 The strip's context line says the start point is derived from 4-4c, not published.
- [ ] 3.4 `COVERAGE`: N and S are flown, J is not, and drop the stale North Feeder "not in the
      reference set" line.

## 4. The switch to Tower (block 1)

- [ ] 4.1 Add `towerFor(rwy)`: the Local Control position for the runway and the one it combines to,
      read from MSP's `twrFrq` and `claude_MSP_Tower_Reference.md` §2. No second copy of a frequency.
- [ ] 4.2 In `transmit`: for a Final-drill arrival, a "contact tower" clause is graded against the
      6 to 8 NM window and the frequency (design D4). The crew reads back the switch and the aircraft
      leaves the frequency. Tag `posthandoff`.
- [ ] 4.3 In `tick`: one flag when the window passes with the arrival still on frequency, and crit at
      the threshold. The threshold log no longer says "Tower has it" for an arrival that was never
      switched.
- [ ] 4.4 Confirm the departure, overflight and Feeder switch branches are untouched.

## 5. Harness and records

- [ ] 5.1 `smoke-test.mjs`: one check per scenario in `specs/zmp/m98/spec.md`, named as each
      scenario's PROOF line names it. Update the PROOF lines if a name changes.
- [ ] 5.2 Mutants, one line each, each failing its check: the start at the gate, the floor-handoff
      crit left on, the window bounds swapped, and the tower verb catching a departure.
- [ ] 5.3 Drive the real page over local HTTP. A South Final drill on a 12s: arrivals start at the
      floor fixes; vector one to the ILS, clear it by name, contact Tower at 7 NM. Leave a second
      unswitched and watch the flag and the crit. Console clean.
- [ ] 5.4 Rewrite the M98 `CLAUDE.md` engine section ("the arrival traffic the engine flies is
      still the feeder problem") in the present tense, and add the harness count.
- [ ] 5.5 Regenerate the three paste files from the deck.

## 6. Land

- [ ] 6.1 Run `smoke-test-browser.html` last and record the count. Commit `ZMP/` only, staged by
      path, citing M98 7110.26B 2-4, 2-5.b, 4-1, 4-2, 4-4c and 4-4d, MSP-M98 LOA 7 and MSP ATCT
      7110.26H 2-1-3.
- [ ] 6.2 Archive the change in a repo-level commit (`openspec/specs/zmp/m98/` is created by the
      archive and belongs to the ZMP tree, so check the boundary with both §14 commands).
- [ ] 6.3 Comment on #26 with the commits, the archive and what is left: the Satellite half (#27),
      the West Final, and the 4-7 turn-ons. #26 stays open for the owner.

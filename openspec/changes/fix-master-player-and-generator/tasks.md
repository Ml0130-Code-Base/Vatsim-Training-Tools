# Tasks

Plans #84, #79 and #85. Four ARTCC commits, ZID first, then a repo-level archive commit. "The eight
decks" are R90, C90, AZO, S56, Big Sky, IND, SDF and CVG. Harnesses run in the browser runner.

## 1. Pick up

- [x] 1.1 Comment on #84, #79 and #85 that the work is starting, linking this change folder. Verify
      all three comments are posted.
- [x] 1.2 Run the eight harnesses as they stand and record the counts. Verify all pass.

## 2. The player and the generator, in ZID (`ZID/`, with the root masters)

- [x] 2.1 Add a phrase table to the three ZID harnesses: each phrase with its expected altitude,
      speed, heading and readback, and every thousand from 1 to 23 spoken digit by digit. Verify the
      new checks fail against today's block.
- [x] 2.2 `fly-block.html`: rewrite the digit join in `despell` (design D1). Verify the spoken-thousand,
      thousands-and-hundreds and side-by-side checks pass.
- [x] 2.3 `fly-block.html`: cut the altimeter out once read, drop the guard, and accept a decimal point
      (D2); cut "radar contact" before the switch pattern (D3). Verify their checks pass.
- [x] 2.4 `fly-block.html`: relative turns, either word order. Verify the turn check passes, and that a
      turn to a heading is unchanged.
- [x] 2.5 `fly-block.html`: crossings (D4), with the refusals and the at-or-above query. Verify the
      three crossing checks pass, and that loading the same strip twice carries nothing over.
- [x] 2.6 `drill-block.html`: the floor already passed in `startAlt` (D5). Verify both ladder checks
      over 40 numeric seeds, and that callsigns, procedures, runways and timing match today's for
      the same seeds.
- [x] 2.7 `drill-block.html`: the optional ceiling, its line on the Generate panel, and the overflight's
      altitude and speed (D6). Verify the no-ceiling check passes in the three ZID decks.
- [x] 2.8 Update the contract comment in both masters and `claude_Fly_Block_Reference.md`. Verify the
      reference names every phrase the box takes and what a saved seed now does.
- [x] 2.9 Copy both masters into IND, SDF and CVG. Verify with `diff`, run the three runners, record the
      counts, drive one drill in each on the page, commit, and comment on the issues.

## 3. C90 and AZO (`ZAU/`)

- [x] 3.1 Copy both masters in; point each contract's ceiling at `FOOTPRINT.ceiling` and its source.
      Verify with `diff` that the copies match.
- [x] 3.2 Add the phrase table, the ladder checks (C90 only, since AZO has no arrivals) and the ceiling
      check. Verify both runners pass and no overflight starts at or above the ceiling over 40 seeds.
- [x] 3.3 Update `ZAU/CLAUDE.md`'s harness counts, commit, and comment on the issues with the counts.

## 4. S56 and Big Sky (`ZLC/`)

- [ ] 4.1 Copy both masters in. Add each facility's highest stratum once, from the geometry reference,
      with its attribution and its `SLOTS` or `OPEN_Q` entry. Verify with `diff`, and that the value
      matches the reference table.
- [ ] 4.2 Add the same checks as 3.2 to both. At Big Sky, verify the ceiling follows the area.
- [ ] 4.3 Run both runners, update `ZLC/CLAUDE.md`'s counts, commit, and comment on the issues.

## 5. R90 (`ZMP/`)

- [ ] 5.1 Copy both masters in and point the contract's ceiling at the lowest of `CEILING`, citing
      ZMP-R90 LOA paragraph 3. Verify with `diff`.
- [ ] 5.2 Add the same checks as 3.2. Run the harness through the ZID runner, update
      `ZMP/R90/CLAUDE.md`'s count, commit, and comment on the issues.

## 6. Across the trees

- [ ] 6.1 Verify both masters are identical in all eight decks with `diff`, and that all eight harnesses
      pass on the final commit. Record the counts on #84.
- [ ] 6.2 Verify in the page, in one deck per tree: type "descend and maintain one zero thousand", see
      10,000 assigned and read back, and end the drill to a debrief.

## Workflow follow-up

- Archive in a repo-level commit after the ZMP commit, then post the archive on #84, #79 and #85.
- All three issues were written from this side, so they close from this side once the evidence is posted.
- The owner pushes. The published decks change only then.

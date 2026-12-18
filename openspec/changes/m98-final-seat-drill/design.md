# Design

## Context

The M98 deck flies one traffic problem whatever seat is picked. In block 1, every MSP arrival
starts at its gate (`startDistFor` places it at `route.total - dtg`), flies its published ladder
on a descend-via, and the engine grades the Feeder's work:
- the floor handoff to the Final;
- flash before switch;
- the 15 NM far-gate transfer;
- at the end of the ladder (`tick`, "Route end — handoff outcome"), an arrival still on frequency
  is removed and called **crit** with "the floor handoff never happened".

Since 2026-09-08 (vectoring) and 2026-10-18 / 2026-12-18 (approach clearances), the engine
already flies most of what a Final does, and grades it:
- `beginVector` and headings;
- the approach clearance checked against `APPROACHES` by name and letter;
- the intercept-angle flag (SOP 4-7);
- the below-4,000 flag (SOP 4-8);
- established, or never joined;
- `wakeMinFor` in-trail on the same final;
- the visual weather check.

Those flags are tagged `turnon`, which is a log tag but not a `STANDING` id. They show in the
feed and are not tallied by `itemStats`.

`COVERAGE` (block 2) tells the trainee that N and S are "handed off to, not flown". It also still
says, stale, that the North Feeder split is "not in the reference set". 4-4d has been transcribed
since 2026-08-31. That is a text fix that rides along.

No master block is touched. M98 carries none of the five masters (root `CLAUDE.md` §4).

## Goals / Non-Goals

**Goals**
- A North or South Final seat gets the traffic a Final works: MSP arrivals handed off by the
  Feeder at the 4-4c floor, on that Final's side of the ACDA.
- The deck grades the one Final duty it doesn't yet grade: the switch to MSP Local Control at
  6 to 8 miles.
- Every position the drill uses comes from data the deck already carries (ladders, floors,
  receivers, runway thresholds). None is invented.

**Non-Goals**
- The Satellite seats (#27).
- The 17/35 West Final, and the CRO 30s/35 standard (MSP-M98 LOA 7.i, ghosting and matched sets).
- 4-7 LOW/HIGH parallel turn-ons. They are the next Final drill, not this one.
- The 2-mile-final rule inside the FAF. No FAF position is in the reference set.
- Departures as background traffic. A Final drill is arrivals only.
- Any new standing item.

## Decisions

### D1. The drill starts at the 4-4c floor, at the fix where the ladder first reaches it
`floorFor(gate)` already gives the floor for the loaded flow. The deck carries this check (data
section, "three independent checks"): every gate's floor equals the lowest published altitude on
its own ladder. So the start point is exact: walk `ladderFor(cfg, gate, trans)` and take the first
fix whose crossing equals the floor. For a far gate on a 12s that is GREAK/TIETN (or CMMOE/FSCOT
for MUSCL). For a near gate it is KRUGG or KAYQU.
- The strip starts there, at the floor, `radar: 'established'`, with `from` set to the Feeder that
  owns the gate (`FEEDER_POS` through the combining chain), and checks in on the Final.
- *Why not a mileage before the floor?* SOP 4-1 gives Arrival "control for descent in Feeder
  airspace". But the Feeder airspace and its routes are Appendix A, which is an image nobody has
  read. Any earlier point would be a number with no source.
- *Alternative rejected:* starting on final, or at a fixed distance from the threshold. That skips
  the sequencing, which is the Final's actual work.
- **A configuration with no floor or no ladder gets no Final traffic.** The order assigns no gates
  for 4/22 and the 35s, so `floorFor` returns null there. Table 2 has no row for 4, 22 or 4-35.
  The builder refuses such a Final drill by name instead of borrowing another flow's numbers.

### D2. An arrival keeps its lateral path but has left the descend-via
The floor is the lowest published altitude on the ladder, so a descend-via would hold the floor
anyway. The strip still starts with `hardAlt` set to the floor. The handoff was a level-off at
the floor (4-4c), and a Final that says "descend via" afterwards should be querying something
real, not a no-op. It stays on its route (`nav: 'route'`) until vectored. So does the gate's
published speed, unless the trainee changes it.

### D3. The end of the ladder is not a Feeder handoff in a Final drill
In a Final drill, an arrival that reaches the end of its ladder without being vectored:
- goes onto a heading, the course of its last leg (`beginVector`);
- logs one info line saying it is off the end of its published ladder and holding the last leg's
  track.

It is not removed, and not called a missed floor handoff. The boundary check (`inM98`, crit once)
still catches one that is left to fly out. The Feeder behaviour is unchanged for every other seat.

### D4. The receiver of a Final-drill arrival is Tower, and the switch window is LOA 7
`receiverFor(a)` returns the Final for an arrival, which is correct for the Feeder problem and
wrong here. In a Final drill, a "contact tower" transmission on an arrival is graded against a new
`towerFor(rwy)`.
- **The frequency.** `towerFor` reads the Local Control table already carried in the deck
  (`twrFrq` beside MSP's airport record) and the responsibilities in `claude_MSP_Tower_Reference.md`
  §2: LCN for 30R/12L, LCS for 30L/12R and 4/22, LCW for 17/35. LCW and LCN both combine to LCS.
  The deck doesn't model which tower positions are open, so the runway's own Local Control and LCS
  are both accepted. This is the same rule as Rochester's two frequencies (LOA 5.b(3)). A
  frequency that is neither is flagged.
- **The window.** Distance to the threshold comes from `finalOffset(a, rwy).along` once
  established. Before that, the straight-line distance to the threshold is used. Then:
  - switched at 6 to 8 NM: good;
  - switched outside 8 NM: flag, early;
  - still on frequency inside 6 NM: flag once, late;
  - still on frequency at the threshold: crit.
- All of it is tagged `posthandoff`.
- *Why 6 to 8 NM from the runway and not the FAF:* LOA 7 states the communications transfer as a
  distance from the runway. Its transfer of control (FAF for an instrument approach, the lateral
  boundary for a visual) is a different event. The deck can't locate either point, so it is not
  graded.
- An arrival that lands while still on frequency (the threshold log at `off.along<=0.2`) no longer
  says "Tower has it" in a Final drill. It reports the missed switch instead.

### D5. What counts as a Final drill
A drill is a Final drill when the seat set is exactly one of N or S (`seatIds()`).
- With N and S both held, it's the combined MSP Final: arrivals from both sides.
- Any seat set that includes a Feeder (H or I) keeps today's Feeder traffic. The Feeder's work
  comes first in that set, and the floor handoff becomes internal, which the panel already says.
- A Final drill stores the flag on the drill record (`final: true`). A banked or saved drill
  replays the same way whatever seat is picked later, the way `cfg` already travels with a drill.

### D6. Which arrivals belong to the seat
`receiverFor` already resolves the 4-2 localizer split and the 4-5 crossovers against the loaded
flow and the combining chain. The generator keeps an arrival for a Final drill only if its
receiver is the seat. A far-gate crossover goes to a Feeder, not a Final, so it is never a Final
drill's traffic. That is correct: by the time it reaches a Final it has come through the other
Feeder.

### D7. Spacing comes from the existing pressure setting, never compressed on purpose
The generator already spaces arrivals by pressure. A Final drill uses the same spacing, measured
at the floor fix instead of the gate. Root `CLAUDE.md` §8: do not manufacture conflicts. Wake
pairs come from the type mix as they do now.

## Risks / Trade-offs

- **[The floor fix is not the real handoff point]** → The Feeder may hand off earlier, and Appendix
  A, unread, may say where. Mitigation: the strip's context line says the start point is derived
  from 4-4c, not published. If the owner later supplies points, they replace it (an owner-supplied
  value outranks a derived one).
- **[Two near-gate streams share one ladder]** On a 12s, TORGY and BAINY each publish one ladder
  for both parallels, so a Final drill's near-gate arrivals start on a track that serves both
  runways. That is real. It is the point of a near gate.
- **[`turnon` is untallied]** The approach flags still don't reach the notebook. Changing that
  would mean adding a standing item, which invariant 4 forbids until a session shows the
  shortfall. The feed is the record.
- **[The tower switch adds a verb]** "contact tower" must not catch "contact approach" or the
  departure-side switch. The parser branch is keyed on the arrival role, the Final-drill flag and
  the word "tower" together, and the harness asserts the departure path is unchanged.

## Migration Plan

Nothing stored changes shape except the optional `final` flag on a drill. A drill without it
replays exactly as before. Rollback is reverting the ZMP commit. Nothing outside the M98 folder
reads the deck.

## Open Questions (owner)

1. **Is the floor fix the right place to start?** Or does the Feeder hand off earlier in
   practice? (Appendix A would say; it is an image.)
2. **Tower frequency.** Is accepting the runway's own Local Control *or* LCS right, or should the
   frame state which tower positions are open?
3. **The end of the ladder.** Does holding the last leg's track until vectored match how the
   aircraft would behave, or should it hold at the last fix?
4. **N and S together.** Is a combined MSP Final drill wanted from the start, or only the single
   Finals?

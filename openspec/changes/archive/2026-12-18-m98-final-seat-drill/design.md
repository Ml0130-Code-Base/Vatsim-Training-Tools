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
- A North or South Final seat gets the traffic a Final works: MSP arrivals on that Final's side
  of the ACDA, flashed to the trainee by a simulated Feeder, and held out with delay turns if the
  handoff isn't accepted by the boundary.
- The deck grades the Final duties it doesn't yet grade: accepting a handoff before the boundary,
  and the switch to MSP Local Control at 6 to 8 miles.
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

### D1. The trainee is the receiving sector, and a simulated Feeder sends
**Owner, 2026-12-18:** *"Handoffs can happen whenever, but it's on the sector sending the handoff
to make sure airspace is respected. That means if not accepted by the boundary the aircraft has to
be issued instructions to remain outside of the next sector."* So a Final drill doesn't start the
traffic already handed off. It hands it off.
- **Where a strip starts.** On its own ladder, wherever the strip's distance to go (`dtg`, as
  today) puts it. It is still descending via the STAR, on the Feeder's frequency, not the
  trainee's. The simulated Feeder works it, which in this engine means flying the published
  ladder.
- **When the Feeder flashes it.** At a point drawn from the drill's seed, anywhere between the
  strip's start and the boundary stand-in (D2). It is stored on the strip (`flashAt`, NM along the
  route) so a saved drill flashes at the same points. It is not tied to pressure, because the owner
  said a handoff can happen whenever.
- **Accepting.** An accept control on the strip, or a typed "accept" with the callsign. Before
  the flash there is nothing to accept, and the attempt says so. On acceptance the Feeder switches
  the aircraft (`from` is the Feeder that owns the gate under 4-4d, through the combining chain),
  and it checks in on the Final's frequency with radar service established.
- **Timing.** Flash to accept is measured under its own `TIMING` kind, the way a landline answer
  is (issue #25), so it never enters the aircraft response-time median.
- *Alternative rejected:* starting each strip already handed off at the floor fix (this change's
  first draft). It skipped the receiving controller's first duty, which the owner's answer makes
  the point.

### D2. The boundary is a stand-in: the fix where the ladder reaches the 4-4c floor
The Feeder/Final boundary is M98 7110.26B Appendix A, an image nobody has read. `floorFor(gate)`
gives the 4-4c handoff altitude for the loaded flow. The deck carries this check (data section,
"three independent checks"): every gate's floor equals the lowest published altitude on its own
ladder. So the stand-in is exact and derived, not invented: walk `ladderFor(cfg, gate, trans)` and
take the first fix whose crossing equals the floor. For a far gate on a 12s that is GREAK/TIETN
(or CMMOE/FSCOT for MUSCL). For a near gate it is KRUGG or KAYQU.
- The strip, the scope label and the delay-turn message all say the boundary is derived from
  4-4c, not published.
- The handoff altitude is a floor the Feeder descends to (4-4c). SOP 4-1 gives Arrival control for
  descent in Feeder airspace, so an accepted arrival is the trainee's to descend from the moment
  it checks in.
- **A configuration with no floor or no ladder gets no Final traffic.** The order assigns no gates
  for 4/22 and the 35s, so `floorFor` returns null there. Table 2 has no row for 4, 22 or 4-35.
  The builder refuses such a Final drill by name instead of borrowing another flow's numbers.

### D8. A handoff not accepted by the boundary is held out with delay turns
**Owner's choice, 2026-12-18, over stopping the aircraft at the boundary.** When an arrival
reaches the stand-in (D2) with its handoff still not accepted:
- the Feeder turns it into **left 360s** on the spot, at the engine's standard-rate turn
  (`TURN_RATE`), holding its altitude, and keeps turning until the trainee accepts;
- the feed carries the Feeder's line, once, saying it is keeping the aircraft out of the Final's
  airspace and asking the trainee to take the handoff;
- that is flagged once, tagged `posthandoff`.

On acceptance the Feeder rolls it out on the course it was on when it started turning, and
switches it. It is now on a heading (`nav: 'heading'`), so the Final vectors it from there. The
turns cost the sequence the time they take. That cost is the lesson, and nothing else grades it.
- *Why left:* the owner said delay turns. Left is the standard direction for a 360. Nothing in the
  reference set orders a direction, so the message doesn't claim one is required.

### D3. The end of the ladder is not a Feeder handoff in a Final drill
**Owner, 2026-12-18: it should keep flying.** In a Final drill, an arrival that reaches the end of its ladder without being vectored:
- goes onto a heading, the course of its last leg (`beginVector`);
- logs one info line saying it is off the end of its published ladder and holding the last leg's
  track.

It is not removed, and not called a missed floor handoff. The boundary check (`inM98`, crit once)
still catches one that is left to fly out. The Feeder behaviour is unchanged for every other seat.

### D4. The receiver of a Final-drill arrival is Tower, and the switch window is LOA 7
`receiverFor(a)` returns the Final for an arrival, which is correct for the Feeder problem and
wrong here. In a Final drill, a "contact tower" transmission on an arrival is graded against a new
`towerFor(rwy)`.
- **The frequency follows a tower setting** (owner, 2026-12-18): *MSP Tower: combined / split*, a
  frame setting saved with the drill (`twr`), defaulting to combined. `towerFor(rwy)` reads the
  Local Control table already carried in the deck (`twrFrq` beside MSP's airport record) and the
  responsibilities in `claude_MSP_Tower_Reference.md` §2: LCN for 30R/12L, LCS for 30L/12R and
  4/22, LCW for 17/35. LCW and LCN both combine to LCS, the primary combined frequency.
  - Combined: every runway answers on LCS.
  - Split: each runway answers on its own Local Control.
  - Only the matching frequency is accepted. Any other is flagged, naming the right one. A switch
    with no frequency is graded on timing alone, as today.
  - *Default combined*, because LCS is what the order connects first. The frame brief states the
    setting so the trainee knows it before traffic.
- **The window.** Distance to the threshold comes from `finalOffset(a, rwy).along` once
  established. Before that, the straight-line distance to the threshold is used. Then:
  - switched at 6 to 8 NM: good;
  - switched outside 8 NM: flag, early;
  - still on frequency inside 6 NM: flag once, late;
  - still on frequency at the threshold: crit.
  - *As built:* the flag for still being on frequency inside 6 NM fires only once the aircraft is
    established on the final. From a downwind a straight line would call a switch late that the room
    would not. A switch the trainee makes is graded on distance either way.
- All of it is tagged `posthandoff`.
- *Why 6 to 8 NM from the runway and not the FAF:* LOA 7 states the communications transfer as a
  distance from the runway. Its transfer of control (FAF for an instrument approach, the lateral
  boundary for a visual) is a different event. The deck can't locate either point, so it is not
  graded.
- An arrival that lands while still on frequency (the threshold log at `off.along<=0.2`) no longer
  says "Tower has it" in a Final drill. It reports the missed switch instead.

### D5. What counts as a Final drill
**Owner, 2026-12-18: an option for one side or combined.** A drill is a Final drill when the seat
set is North Final alone, South Final alone, or both (`seatIds()`).
- One side: only the arrivals that side receives.
- Both held: the combined MSP Final, with arrivals from both sides. Each still resolves to N or S,
  so a Tower switch and every check behave exactly as on one side.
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
The generator already spaces arrivals by pressure. A Final drill uses the same spacing, and draws
each strip's start no further back than its gate and its flash point between that start and the
stand-in boundary. Root `CLAUDE.md` §8: do not manufacture conflicts. Wake
pairs come from the type mix as they do now.

## Risks / Trade-offs

- **[The floor fix is not the real boundary]** → The Feeder/Final line is in Appendix A, unread,
  and an aircraft turning delay 360s at the stand-in may really be inside or short of the Final's
  airspace. Mitigation: everything that uses the stand-in says it is derived from 4-4c. If the
  owner later supplies boundary points, they replace it (an owner-supplied value outranks a
  derived one).
- **[Delay turns near other traffic]** A 360 at the stand-in can cross another stream's ladder. The
  engine's separation checks still run on it, so a conflict it causes is called, not hidden. Being
  late to accept has that cost in the room too.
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

Nothing stored changes shape except three optional fields: `final` and `twr` on a drill, and
`flashAt` on a strip. A drill without them replays exactly as before. A Final drill strip with no
`flashAt` (one built by hand) is flashed at its start. Rollback is reverting the ZMP commit. Nothing outside the M98 folder
reads the deck.

## Open Questions (owner)

All four answered 2026-12-18, and folded in above:
1. *Where the Feeder hands off*: whenever. Holding an aircraft out until the handoff is accepted is
   the sender's job (D1, D8, delay turns).
2. *Tower frequency*: a combined/split toggle (D4).
3. *The end of the ladder*: it keeps flying (D3).
4. *North and South together*: an option, one side or combined (D5).

## Found while building

Driving the page on 2026-12-18 turned up faults the plan did not foresee. Each is fixed and has a
harness check unless it says otherwise.

- The route-based in-trail check compared aircraft that had left their ladder at the point where they
  left it, and called a loss of separation that was not there. It now skips anything on a heading, and
  measures an arrival in delay turns straight-line.
- An arrival off its ladder sped back up to 250. In a Final drill it now holds the speed it had. A
  Feeder drill still speeds up; that was left alone and is not part of this change.
- "Cleared ILS runway 12R approach, contact tower" read the runway's digits as a wrong frequency. The
  frequency is now read from the switch clause only, in digits or spoken words.
- The position panel still told a Final seat that it flies the feeder problem.
- A drill built by hand from a Final seat, and one exported as scenario code, were not Final drills.
- The Tower setting was not remembered across a reload, and the quick buttons offered to switch an
  arrival to the Final already working it. Both were checked by driving the page only.

# Proposal

Plans part of #26, the Final half. The Satellite half stays blocked by #27 and stays in #26.
ZMP tree only: `ZMP/M98 Training/` and `openspec/specs/zmp/m98/`. No master block is touched, and
no repo-level file rides along, apart from archiving this change after the ZMP commit.

## Why

Pick North Final or South Final today and you get the right frame over the wrong traffic. Every
arrival in the drill still starts at its gate and flies the whole Feeder problem: the descend-via,
the gate floors, the flash and switch to the Final. The seat the trainee chose never gets traffic
of its own. The Final's job is a different job. M98 7110.26B 2-4 says Arrival Control vectors and
sequences MSP arrivals and issues approach clearances. 2-5.b says the Feeder sets the sequence
"for handoff to the appropriate Arrival Controller". So the Final's problem starts where the
Feeder's ends.

Most of the machinery a Final drill needs is already in the deck and already graded:
- vectoring, and approach clearances by name, letter included;
- the intercept angle (4-7) and 4,000 ft until the glidepath (4-8);
- established on final, or never joined;
- wake and radar in-trail on the final;
- the visual-approach weather check.

Nothing currently feeds traffic to it at the point where a Final starts work. Nothing grades the
last thing a Final does either, which is the switch to MSP Tower.

## What Changes

- **A Final seat flies Final traffic.** With North Final or South Final as the only seat, a drill's
  MSP arrivals start where the Feeder hands them off, already handed off by the Feeder, and check
  in on the Final's frequency. Today they start at their gates.
- **The handoff point is the 4-4c floor, on the arrival's own published ladder.** An arrival
  starts where its ladder first reaches the floor M98 7110.26B 4-4c gives its gate in the loaded
  configuration. It is at that altitude and has left the descend-via. No position is invented. A
  configuration whose floor the order does not give, or whose ladder the deck does not carry, gets
  no Final traffic, and the builder says so.
- **Only the seat's own arrivals.** A Final drill carries the arrivals whose receiver is that
  Final. 4-2 splits the ACDA on the localizer, and the deck already resolves that split, crossovers
  included. The 17/35 West Final (J) is not in scope.
- **The switch to Tower is graded.** MSP-M98 LOA 7 says to send each arrival to MSP Local Control
  between 6 and 8 miles from the runway (`claude_MSP_Tower_Reference.md` §3). Three outcomes:
  switched inside the window, switched early, and never switched by the time the window has
  passed. A frequency given is checked against the Local Control position the runway belongs to,
  or its combined position (MSP ATCT 7110.26H 2-1-3, the same file §2). A "contact tower" verb
  is added for arrivals.
- **The generator can build a Final drill**: arrivals only, for the seat's side, with spacing from
  the existing pressure setting. Conflicts are not manufactured.
- **The seat panel stops saying the player does not fly the Finals.** The coverage line for N and
  S changes. J's stays.
- **No new standing item** (invariant 4). The tower switch is tagged `posthandoff`, which already
  carries the 4.c release and the 15 NM far-gate transfer, the same shape. The approach checks
  keep the tags they have.

## Capabilities

### New Capabilities

- `zmp/m98`: the M98 deck's facility behaviour, starting with the Final seat. Facility specs are
  written only when facility work touches them (root `CLAUDE.md` §5.1). This is the first M98
  work since OpenSpec was adopted, so this spec opens with what this change adds and nothing
  older.

### Modified Capabilities

None. The masters and `deck-shell` are untouched.

## Impact

- `ZMP/M98 Training/m98-drill-deck.html`:
  - block 1: where an arrival starts, the tower switch, and the coverage text;
  - block 2: the generator and validation.
  - The paste files are regenerated from it.
- `ZMP/M98 Training/smoke-test.mjs`: new checks, run through `smoke-test-browser.html`.
- `ZMP/M98 Training/CLAUDE.md`: the engine section ("Every seat sets the frame … the arrival
  traffic the engine flies is still the feeder problem") is rewritten in the present tense.
- `openspec/specs/zmp/m98/spec.md` is created on archive.
- **Not in scope**:
  - the Satellite half (#27);
  - the 17/35 West Final and the CRO 30s/35 delivery standard (LOA 7.i);
  - 4-7 LOW/HIGH parallel turn-ons;
  - the 2-mile-final rule inside the FAF (no FAF position is carried);
  - departures as background traffic in a Final drill.

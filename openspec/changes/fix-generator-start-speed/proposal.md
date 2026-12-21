# Proposal

Plans #87. All four ARTCC trees are touched, because the drill master is copied into eight decks:
ZMP (R90), ZAU (C90, AZO), ZLC (S56, Big Sky) and ZID (IND, SDF, CVG). Repo-level files ride
along: `drill-block.html`, `claude_Fly_Block_Reference.md` and the `masters/drill-builder` spec.
M98 and ZMP Center carry no drill master and are not touched.

## Why

The generator picks an arrival's starting speed from its altitude alone, and ignores the published
speed limits around the start point. An arrival that starts just short of a limit it cannot slow for
in time crosses that limit too fast. The player then flags the crossing, and no one could have
prevented it. Found at C90 on 2026-12-18. The C90 harness had to set that strip aside from its
crossing sweep.

## What Changes

- `drill-block.html`, `genArrival`: the starting speed is held to the published limit the aircraft
  last passed. It is also held to the next limit ahead when that limit is too close to slow for at
  the player's own `fly.ACCEL`. Nothing else the generator draws changes for the same seed.
- The eight decks take the new master body byte for byte.
- Each of the eight harnesses gains a check that no generated arrival starts faster than a limit it
  has passed or cannot slow for. The C90 crossing sweep stops setting any strip aside.

No aviation value is added. The limits are read from each deck's procedures block (CIFP 261001,
R90 CIFP 260903), as the player already reads them.

## Impact

- Spec: `masters/drill-builder`, the requirement *A generated aircraft can meet its own published
  profile*, gains the starting speed and a scenario.
- Generated drills now start some arrivals slower. A saved drill is unchanged, because it stores
  its strips.

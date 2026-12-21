# Tasks

Plans #87. One commit per ARTCC tree (ZID with the root master and this change, then ZMP, ZAU, ZLC),
then a repo-level archive commit. "The eight decks" are R90, C90, AZO, S56, Big Sky, IND, SDF and CVG.

## 1. The master

- [x] 1.1 `drill-block.html`: add `startIas` and use it for the arrival's starting speed. Verify that no
      literal closing script tag appears in the block.
- [x] 1.2 Copy the new body into the eight decks with a byte replace of the old body. Verify each deck
      carried the old body exactly once.
- [x] 1.3 `claude_Fly_Block_Reference.md` and `ZAU/CLAUDE.md`: say what the starting speed is held to.

## 2. The harnesses

- [x] 2.1 Add the starting-speed check after the ladder checks in the eight harnesses.
- [x] 2.2 C90: drop the #87 exception from the crossing sweep.
- [x] 2.3 Run the eight browser runners and record each count. Verify every line passes, and the new
      check reports zero strips. Run 2026-12-21: IND 311, SDF 325, CVG 403, C90 127, AZO 107 (no
      arrivals, check not run), S56 122, Big Sky 121, R90 171 (through the IND runner, whose verdict line
      does not recognise R90's summary; every line read ok). Against the 2026-12-20 C90 deck the new
      check fails on 26 arrivals and the sweep on one.

## 3. Land

- [x] 3.1 Commit per ARTCC, running the boundary checks first.
- [ ] 3.2 Archive this change in a repo-level commit, and comment on #87 with the commits.

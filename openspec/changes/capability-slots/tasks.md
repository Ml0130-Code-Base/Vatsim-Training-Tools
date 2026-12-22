# Tasks

Plans #89. Four commits, one per ARTCC tree, with the repo-level files in the ZMP one, then a repo-level archive
commit. Harness runs mean `smoke-test-browser.html` over local HTTP; there is no Node here. The quoted check names in
the specs are the names to write.

**The shared deck checks**, written into every terminal deck's harness with the deck's own commit:
- *declaration:* "every capability is declared, in the core's order"
- *evidence:* "every held capability names a table that exists and is not empty"
- *edition:* "every held capability carries its source's edition" and "a CIFP capability reads the procedures block's cycle"
- *national:* "every national rule says whether this player checks it"
- *render:* "every capability renders a row, empty ones greyed"
- *debrief:* "the debrief lists what was not checked"

## 1. Before anything is built

- [x] 1.1 The owner confirms or changes D1 to D7 in `design.md`. Done when each is marked confirmed with its date, and
      the specs match any answer that differs.
- [ ] 1.2 Check that the CIFP roll (#65) has landed, and that #83 has landed or the owner has said to go ahead without
      it. The M98 separation fix (#92) landed in `7467114`. Done when all three are recorded in the pickup comment.
- [ ] 1.3 Post the pickup comment on #89, linking `openspec/changes/capability-slots/` and naming the corrections to the
      third comment there: four matrix cells, three added capabilities, the national-rules layer, and seven capabilities
      held as data in five or more decks, not six.

## 2. The master block (root, lands with ZMP)

- [ ] 2.1 Write `capability-block.html`: the 27 capabilities with their titles and their partial and empty rules (design
      D3), the ten national rules (D7), the mode resolver (D5) and the declaration check. Done when a search of the file
      finds no frequency, altitude, distance, fix, runway or procedure name.
- [ ] 2.2 Add the page parts to the block: the summary, the closed rows (D12), and the *Not checked in this drill* list
      that wraps the deck's end-of-drill handler (D11). Use the existing design system, no new colour. Done when a
      scratch page holding only this block and an all-empty declaration renders all three at phone width without
      scrolling sideways.
- [ ] 2.3 Write `claude_Capability_Block_Reference.md`: the declaration's shape, the modes, rule kinds, exceptions,
      `stated`, `wired`, `asOf`, where the block goes in a deck, and the `diff` command that proves a copy. Done when
      4.1 can be done from it alone.
- [ ] 2.4 Update root `CLAUDE.md` §4 (six masters), §5 (the shared list beside the three registries) and §5.1 (the spec
      layout). Done when a case-insensitive search for "five master" and "three registries" finds nothing stale.

## 3. ZMP: M98 declares, then its engine asks

- [ ] 3.1 Sweep blocks 1 and 2 for facility rules held only in code, starting from design D9, and sort each check as
      facility or national. Done when the full list is in `ZMP/M98 Training/CLAUDE.md`'s engine map, each with its
      document and paragraph, or named as a derived stand-in.
- [ ] 3.2 Move each rule into a cited table that its check and its message both read. For a national rule with no
      paragraph in our reference set, read it in FAA JO 7110.65 and add it to `claude_M98_7110_Reference.md`, or mark it
      uncited on the page. No behaviour change: the M98 harness passes with the count it had before, then add "each
      check and its message follow the table".
- [ ] 3.3 Write M98's declaration, reading each row from its table and not from the matrix. Ask the owner whether the
      lateral boundary is verified or partial (design, Open Questions). Done when the declaration, evidence, edition and
      national checks pass.
- [ ] 3.4 Splice in the master before the last `</body>`, raise the harness's block count, and render the list as the
      first panel on the Notes page. Done when "every capability has a title, a switch and both rules" and "every
      capability renders a row, empty ones greyed" pass.
- [ ] 3.5 Gate every check in blocks 1 and 2 on the mode of its capability or national rule, and apply held exceptions
      to the national checks. Done when the harness passes with no check changed except those in 3.6, and "without the
      capability block nothing is asserted", "an exception replaces the national value only where its conditions are met"
      and "an exception held as text is a reminder, not a loss" pass.
- [ ] 3.6 Add the reminder feed kind. Move the three lines in design D6 and the turn-on altitude line onto it, with no
      tag. The existing check on delay turns reads the old kind, so change it here. Done when "partial is never graded",
      "the dispersal-area line is a reminder", "accepting before the stand-in is recorded, not graded", "the turn-on
      altitude line is a reminder" and "a reminder does not mark the drill" pass.
- [ ] 3.7 Add the sweep and the mode checks: "emptying each capability silences its checks", "national checks fire with
      every capability emptied", "verified data grades only against a standing item", "text never drives a check" and
      "an unknown rule kind is a reminder, not a check". Done when each one fails after its gate is removed by hand, and
      passes with the gate restored.
- [ ] 3.8 Put the *not checked* list on M98's debrief. Done when "the debrief lists what was not checked" and "a clean
      separation line needs every pair compared" pass.
- [ ] 3.9 Regenerate M98's paste-block files from the deck. Done when each matches its block in the deck byte for byte.

## 4. ZMP: R90 declares, and the commit

- [ ] 4.1 Write R90's declaration, including the combining chart as stated but not carried, with the Radar Offutt
      conflict showing both sources, and the missed-approach rules as stated but not carried. Splice the master in. Done
      when the shared deck checks pass in the R90 harness.
- [ ] 4.2 Drive both decks over local HTTP: three pages switch, the summary shows first on its page, the 27 rows open
      and are in the same order, a finished drill lists what was not checked, nothing scrolls sideways at phone width,
      and the console is clean. Record what was looked at.
- [ ] 4.3 Run both harnesses, update the counts in the two facility `CLAUDE.md` files, run the commit-boundary check,
      and commit ZMP with the repo-level files. Then post the landing comment on #89 with the commit and what is left.

## 5. ZAU: C90 and AZO

- [ ] 5.1 Write both declarations. Keep the existing document slots, shown under the capability list. Done when the
      shared deck checks pass in both harnesses, and C90's note rail finds the new rows.
- [ ] 5.2 Splice the master in, confirm it is identical to the root copy, and drive both pages as in 4.2.
- [ ] 5.3 Run both harnesses, update the counts in `ZAU/CLAUDE.md`, commit ZAU, and post the landing comment.

## 6. ZLC: S56 and Big Sky

- [ ] 6.1 Write both declarations. Rules that sit only in the reference markdown are declared empty with `stated`. Big
      Sky names the area where Boise and Bozeman differ, missed approaches included. Done when the shared deck checks
      and "community airspace is declared partial" pass in both, and "an empty capability our reference states names the
      paragraph" and "an empty capability no document states says so" pass at S56.
- [ ] 6.2 Splice the master in **before** the pages block, which must stay last. Confirm it is identical to the root
      copy, and drive both pages as in 4.2.
- [ ] 6.3 Run both harnesses, update the counts in `ZLC/CLAUDE.md`, commit ZLC, and post the landing comment.

## 7. ZID: IND, SDF and CVG

- [ ] 7.1 Write the three declarations. Tables whose cells are sentences are declared as text. IND and CVG declare their
      reduced final spacing as an exception, with its conditions. Done when the shared deck checks pass, and "a held
      capability the player does not use says so" passes in all three.
- [ ] 7.2 Splice the master in, confirm it is identical to the root copy, and drive the three pages as in 4.2.
- [ ] 7.3 Run the three harnesses, update the counts in `ZID/CLAUDE.md`, commit ZID, and post the landing comment.

## 8. Across the decks

- [ ] 8.1 Check that all nine embedded copies match `capability-block.html`, that all nine harnesses pass, and that `sh
      build-site.sh` still stages the ten tools and nothing else.
- [ ] 8.2 Check that every harness check name quoted in the three specs exists in the harness it cites, and correct any
      that moved.

## Workflow follow-up

- Archive the change in a repo-level commit after the ZID commit, and comment on #89. Archiving does not close it;
  root `CLAUDE.md` §14 says who does.
- Ask an instructor or a certified controller to read the 27 titles and the national-rules list. The review behind D7, D11
  and D12 was role-played.
- Next, each needing its own issue: extract the engine as a master, with a made-up empty facility as its test; pilot
  R90; then turn text into data rows, starting with the CVG and SDF arrival handoff altitudes; fly a go-around.

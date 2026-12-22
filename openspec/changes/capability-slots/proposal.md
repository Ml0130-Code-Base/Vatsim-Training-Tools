# Proposal

Plans #89. It touches all four trees, one commit each: ZMP (M98, R90), ZAU (C90, AZO), ZLC (S56, Big
Sky) and ZID (IND, SDF, CVG). Repo-level files ride along with the ZMP commit: a new master block,
its reference file, and the root `CLAUDE.md` lines that name the masters. ZMP Center is out of scope
(owner, 2026-12-21: terminal decks only).

**Status of the decisions.** The owner decided three things on 2026-12-21: M98's engine becomes the
universal one, facilities declare what they hold (the reverse cascade), and slots drive features. The
seven decisions listed in `design.md` (D1 to D7) were confirmed by the owner on 2026-12-22, as written.

## Why

The decks cannot share one engine, because an engine has nothing common to ask them. Five decks have a
slot registry, four have none, and only four slot names appear in all five. The slots are cut by document
chapter, not by what an engine needs to know. Nothing reads their state, so the page can say a deck lacks
something while the code acts as if it knew it.

For the trainee, one shared list means every deck shows the same rows in the same order. A missing
capability shows as a gap with its reason, and a feature switches on the day its data lands.

This can start now: the `honesty` and `deck-shell` baselines it changes landed on 2026-12-21 (#80).

## What Changes

- **A core-owned list of 27 capabilities**, carried by a new master block and copied into decks byte for
  byte. It holds plain titles, what each capability switches on, and a written rule for partial and for empty.
  It holds no aviation value.
- **National rules are a separate list that always runs.** Separation, wake and phraseology come from the national
  order, so no facility can switch them off. A facility declares only its authorized exceptions, such as reduced spacing
  on final.
- **Every terminal deck declares every capability**, empty ones included: its state, whether the value is
  held as data or only as text, the table or rule that holds it, the source, and the edition it was
  verified against. M98, R90, S56 and Big Sky
  get their first registry. The document slots five decks have today stay, as reference the page shows.
- **Text never drives a check.** Most sourced rules in the decks are sentences. A sentence can remind; only
  structured data can be checked.
- **The state picks what the engine does**, in four modes: graded, checked, reminder, or the capability's
  written fallback.
- **M98's engine reads the state.** Each M98 check asks its capability before it runs. The other eight decks
  declare and display. Their current player is not rewired, because the universal engine will replace it;
  a capability a deck holds but its player does not use yet says so on the page.
- **Facility rules buried in M98's engine code move into M98's data tables**, each with its citation, so
  that extracting the engine later cannot carry an M98 rule into another deck.
- **Every debrief lists what was not checked**, so silence never reads as a pass.
- **The list is the first thing on its page**, with a plain-language summary and rows that open on a tap. On a phone,
  IND's current one starts about 65 screens down.
- **M98 grading changes in three places.** The dispersal-area flag, and the two Final-drill lines about the
  Feeder's boundary, are graded today on approximate geometry. Under the partial rule they stay in the feed
  as *"reminder, not a judgement"* and stop counting against a standing item. Reminders get their own feed kind, so they no
  longer mark a drill as flagged. That also applies to the turn-on altitude line, which already calls itself a reminder.

**Not in this change:** extracting the engine into a master, piloting it in R90, retiring the fly master,
turning prose into data rows, flying a go-around, and the C90 and AZO namespace rename (#41). Each needs this list first.

## Capabilities

### New Capabilities
- `masters/capability-slots`: the shared capability list, how a deck declares against it, how a state picks a
  mode, which national rules always run, what a debrief says was not checked, and how the list renders.

### Modified Capabilities
- `honesty`: a terminal deck's registry now includes the shared capability list, and an entry is graded only
  where it rests on a national rule, or on a capability that is verified and held as data.
- `zmp/m98`: an unaccepted Final handoff is still held out and flagged, but as a reminder, because the
  boundary it is measured against is a stand-in.

## Impact

- **New files:** `capability-block.html` and `claude_Capability_Block_Reference.md` at the root.
- **Decks:** one more script block in each of the nine terminal decks, so each harness's block count moves.
  M98's first block also changes, where its checks are.
- **Harnesses:** new checks in all nine. M98's current checks must all still pass, except any that assert the
  grading and feed-kind changes above.
- **Root `CLAUDE.md`:** §4 (the masters), §5 (the registries) and §5.1 (the spec layout).
- **Order against other work:** the M98 separation fix (#92) landed first, in `7467114`, because it edits the same
  checks. The CIFP roll (#65) also goes first, because it rewrites the procedure tables in
  the same decks. The generator fix (#83) landed on 2026-12-22, so the engine is gated in a working state.
- **Published site:** the decks go live on push, so each tree's commit is a visible change on Pages.

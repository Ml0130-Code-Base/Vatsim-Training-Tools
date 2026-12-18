# Proposal

Plans #80, part 2, step 2. This change touches repo-level files only. `deck-shell` and `honesty` are
root-level capabilities (root `CLAUDE.md` §5.1, §14), and no ARTCC tree changes.

## Why

The shell every deck shares and the honesty machinery every deck renders exist only as prose,
in root `CLAUDE.md` §1, §4 and §5. Root `CLAUDE.md` §9 and five open issues record the places
where decks fall short of that prose. Nothing states, rule by rule, which deck holds the rule, which
breaks it, and what proves either. The master specs landed in `5c113eb`. §5.1 puts these two
next, because the facility specs written later must not restate them, and they cannot avoid
restating something that is not yet written down.

## What Changes

- **Two new capabilities, `deck-shell` and `honesty`.** Each spec states the house rule as it applies
  to tool behaviour, and every requirement is ADDED.
- **Where a deck breaks a rule, the requirement keeps the rule and a scenario names the deck.** That
  scenario's proof is *contradicted*, and it cites the open issue that carries the fix or the
  decision:
  - #41: C90 and AZO share M98's `DD` namespace.
  - #72: six decks carry a METAR fetch that invariant 6 forbids. This is an open owner decision.
  - #69: ZMP Center's harness cannot pass.

  The spec records each of these and does not settle any of them.
- **Every scenario names its proof.** A proof is one of:
  - a ZID harness check, quoted by name, with `<FAC>` where the name carries the facility;
  - another deck's check, where only that deck shows the behaviour;
  - *checked by driving the page*;
  - *unverified*;
  - *contradicted*.
- **Process stays out.** These rules live in `CLAUDE.md` and are not specs (§5.1): source order,
  commit boundaries, how a slot is promoted, citing in the commit message, and how notes get
  confirmed. The specs keep only what a deck does on the page or in its data.
- **No requirement states an aviation value.** Neither capability needs one.
- **No tool change.** No deck, master, harness or site file is edited.

## Capabilities

### New Capabilities

- `deck-shell`: what every deck is as a page. It covers:
  - script blocks in dependency order, with the count guarded and no literal closing script tag;
  - one namespace object per tool, read by every downstream block, with a hooks array;
  - the three pages, a switcher named for the tool, and section ids that survive the move;
  - persistence under `<basename>-v1`, with the drill list under `<basename>-fly-v1`, and a stated
    fallback to memory;
  - a single file that works offline, with the Google Fonts link as its only external reference;
  - at most one network call, optional by construction;
  - the design system and the interface language.
- `honesty`: what every deck says about its own knowledge. It covers:
  - the `SLOTS` registry and its three states, where empty is displayed rather than hidden;
  - the open-questions registry, with a reason for each question;
  - conflicts carried with both sides, and unread pictures that name where they live;
  - citations that travel with every table and rule;
  - `STANDING` empty until a session is flown, and one ledger with no second class;
  - an engine that does not assert what it cannot know;
  - the notes layer, where a deck carries one: anchored, typed and exported to its anchor.

### Modified Capabilities

None. `openspec/specs/` holds only the five masters, and neither of these two restates them.

## Impact

- **New files only:** two delta specs in this change. They become `openspec/specs/deck-shell/spec.md`
  and `openspec/specs/honesty/spec.md` on archive.
- **Decks:** none edited. The specs describe all ten decks as they stand on `main` at `5c113eb`.
  The per-deck survey is in the design.
- **Issues:** none opened. Every divergence these specs found already has an open issue (#41, #69
  and #72). The landing comment on #80 cross-references them.
- **Harnesses:** none edited. The *unverified* scenarios are candidate checks, and writing them
  is a later change.

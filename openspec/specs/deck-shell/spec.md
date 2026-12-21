# deck-shell Specification

## Purpose

Every drill deck is one HTML file built from the same shell. The shell is made of ordered script
blocks, one namespace object, three pages, local persistence, an offline-first page with at most one
optional network call, and one design system. This spec states that shell as tool behaviour. The
rationale and the process around it stay in root `CLAUDE.md` §1 and §4. Where a deck breaks a
requirement today, the requirement keeps the rule and a scenario names the deck and the issue.

## Requirements

### Requirement: Every script is an extension block, in dependency order
Every `<script>` element in a deck SHALL be an extension block. The first SHALL be the deck itself
(the data spine and its resolution functions), and each later block SHALL depend only on blocks
before it. Each deck's harness SHALL declare how many blocks the deck has, and SHALL fail before
running any check when the count differs.

#### Scenario: A block is added or lost
- **WHEN** a deck's file holds a different number of script blocks from the count its harness declares
- **THEN** the harness fails at once, naming the expected and found counts
- **PROOF** the block-count guard at the head of every harness (`EXPECTED_BLOCKS` in the ZID harnesses)

#### Scenario: Every block mounts in the browser
- **WHEN** a deck is opened in a browser
- **THEN** the page holds as many script elements as the file has script blocks, in the file's order, so no block has been swallowed into another block's comment
- **PROOF** unverified

#### Scenario: ZMP Center's harness
- **WHEN** ZMP Center's harness is run against the current deck
- **THEN** it cannot pass: its block count and one assertion no longer match the deck
- **PROOF** contradicted by #69

### Requirement: No block contains a literal closing script tag
No block SHALL contain a literal closing script tag in its code, its strings, its comments or its
data. That tag ends the block early in the browser, and it splits the block wrongly in every harness.

#### Scenario: Data that would carry the tag
- **WHEN** a deck's tables, rules and positions are serialised
- **THEN** no closing script tag appears in them
- **PROOF** ZID harnesses: "no literal closing script tag in the data"

### Requirement: One namespace object per tool, never reused
The first block SHALL expose exactly one global namespace object, named for the tool. No two tools
SHALL share a namespace, so a paste-merge cannot bind one deck's engine to another deck's data. One
exception is declared: two decks of one ARTCC MAY share a namespace if the object carries a facility
discriminator and every block in both decks guards on it.

#### Scenario: A deck exports its own namespace
- **WHEN** a ZID deck's blocks are evaluated
- **THEN** the deck's namespace object exists under the facility's own name, and the builder exports its own object beside it
- **PROOF** ZID harnesses: "deck exports window.<FAC>" and "builder exports window.<fac>b"

#### Scenario: Two ZLC decks share one namespace with a discriminator
- **WHEN** the S56 or the Big Sky deck is evaluated
- **THEN** the shared ZLC namespace exists and says which facility it is
- **PROOF** S56 harness: "the S56 deck exports window.ZLC and says it is S56"; Big Sky harness: "the Big Sky deck exports window.ZLC and says it is BIGSKY"

#### Scenario: C90 and AZO reuse M98's namespace
- **WHEN** the C90 or the AZO deck is evaluated
- **THEN** it exports the namespace that belongs to M98, with no discriminator that M98 also carries
- **PROOF** contradicted by #41; the C90 harness asserts the collision as it stands: "the C90 deck exports window.DD and says it is C90"

### Requirement: Downstream blocks read through the namespace and keep no second copy
Every block after the first SHALL read operational data through the deck's namespace object and
SHALL NOT keep its own copy of any operational number. The builder block SHALL return without
mounting anything when the deck's namespace is absent. The deck SHALL expose a hooks array on its
namespace and call every hook at the end of each render or tick, so a later block extends behaviour
without editing the deck.

#### Scenario: The builder loads without its deck
- **WHEN** the builder block is evaluated on a page where the deck's namespace does not exist
- **THEN** it returns early and mounts nothing
- **PROOF** unverified

#### Scenario: A later block extends a render
- **WHEN** a block pushes a function onto the deck's hooks array
- **THEN** that function runs at the end of every render or tick
- **PROOF** unverified

### Requirement: Three pages, switched by a function named for the tool
A deck SHALL mount its sections in workflow order and then move them into three views:
**Set up a drill**, **Fly it** and a third page. The third page SHALL be named for what the deck has:
a name that says notes (**Notes and log**, or **Notes and map** at C90 and AZO) where the deck keeps notes
or a debrief log, and a name that claims neither where it has neither. The switcher SHALL be a function named for the tool. Section ids SHALL survive the move,
so any lookup by id still finds its section.

#### Scenario: The three pages
- **WHEN** a ZID deck mounts
- **THEN** it has exactly three pages, in the order Set up, Fly, Notes
- **PROOF** ZID harnesses: "three pages"

#### Scenario: The switcher's name
- **WHEN** a ZID deck mounts
- **THEN** a page switcher named for the tool exists
- **PROOF** ZID harnesses: "the page switcher is named for the tool"

#### Scenario: A deck with no notes layer
- **WHEN** the Big Sky deck mounts
- **THEN** its third page is named for what the deck does have, not for a notes layer
- **PROOF** Big Sky harness: "three pages in workflow order, and the third is named for what the tool has: it has no notes layer yet (issue #45)"

#### Scenario: A section looked up after the move
- **WHEN** a block looks up a mounted section by its id after the pages are built
- **THEN** it finds the section inside its view
- **PROOF** unverified

### Requirement: Persistence under the tool's own key, with a stated fallback
A deck SHALL keep its state in `localStorage` under `<tool-file-basename>-v1`, wrapped so a storage
failure cannot stop the page. The key SHALL carry no status word. A deck carrying the drill-builder
master SHALL keep its saved drills under a second key, `<tool-file-basename>-fly-v1`, and never under
the builder's key. Where storage is unavailable, the deck SHALL work in memory and SHALL say so on
the page. A deck that renamed its key SHALL read the old key once, to migrate.

#### Scenario: The key carries no status word
- **WHEN** a ZID deck's storage key is read
- **THEN** it is `<basename>-v1` and contains no status word
- **PROOF** ZID harnesses: "the storage key carries no status word"

#### Scenario: The drill list has its own key
- **WHEN** a deck carrying the drill-builder master is evaluated
- **THEN** the drill contract names this facility and a storage key different from the builder's, with no status word
- **PROOF** ZID harnesses: "the drill contract names this facility and its own storage key, never the builder's"

#### Scenario: Storage refused
- **WHEN** the page is opened where `localStorage` throws
- **THEN** the deck still works, and the page says that work is held in memory only
- **PROOF** unverified

#### Scenario: A renamed key
- **WHEN** the S56 deck finds state under its old key and none under its current key
- **THEN** it migrates that state once
- **PROOF** unverified

### Requirement: One file, offline-first, with the font link as its only external reference
A deck SHALL be one self-contained HTML file, with no build step and no dependency. The Google Fonts
link SHALL be the only external reference in its markup. The deck SHALL work end to end from
`file://` with the machine offline, and SHALL be fully usable without the fonts.

#### Scenario: Opened offline from disk
- **WHEN** a deck is opened from `file://` with no network
- **THEN** every page mounts and a drill can be set up and flown, in fallback fonts
- **PROOF** unverified

#### Scenario: External references in the markup
- **WHEN** a deck's markup is scanned for external `src` and `href` targets
- **THEN** only the Google Fonts hosts appear
- **PROOF** unverified

### Requirement: At most one network call, optional by construction
A deck MAY make one network call, a broadcast fetch, and no other. That call SHALL be on no path the
tool needs. Every failure SHALL hand straight to the paste box, and the fetched text SHALL feed the
same parser that pasted text feeds. A second host, or a fallback to a second source, counts as a
second call.

#### Scenario: Blocks with no network call
- **WHEN** the fly and drill blocks of a ZID deck are scanned
- **THEN** neither makes a network call of any kind, and the D-ATIS fetch stays the only one
- **PROOF** ZID harnesses: "blocks 7 and 8 carry no network call - the D-ATIS fetch stays the only one"

#### Scenario: The fetch fails
- **WHEN** the broadcast fetch fails or returns nothing readable
- **THEN** the deck hands straight to the paste box, and nothing else waits on the call
- **PROOF** checked by driving the page (2026-10-20, the ZID D-ATIS block, recorded in `claude_DATIS_Block_Reference.md`)

#### Scenario: A second source for fields with no broadcast
- **WHEN** the ZMP Center, R90, C90, AZO, S56 or Big Sky deck is asked for the weather at a field that publishes no D-ATIS
- **THEN** it fetches an observation from a second host
- **PROOF** contradicted by #72 (an owner decision, open)

### Requirement: One design system, namespaced
Every deck SHALL use the shared colour and type variables, and SHALL add no font and no accent
colour. The variables are `--bg --panel --panel2 --ink --dim --dim2 --line --green --amber --red`
and `--display --body --mono`. New CSS classes SHALL carry the tool's prefix. One exception is
declared: M98's SID palette, used on SID tracks and their key and nowhere else.

#### Scenario: The variables are present
- **WHEN** a deck's stylesheet is read
- **THEN** all thirteen shared variables are defined
- **PROOF** unverified

#### Scenario: A new accent
- **WHEN** a deck other than M98 colours a SID track
- **THEN** it uses the shared variables, not M98's palette
- **PROOF** unverified

### Requirement: Interface language
A deck SHALL use full terminology in sentence case and SHALL coin no new abbreviation. Domain
abbreviations are allowed, such as facility and system names, document types, procedure kinds,
position symbols and sector numbers.

#### Scenario: A label in the interface
- **WHEN** a deck renders a heading, button or column label
- **THEN** the label is in sentence case and uses no abbreviation outside the domain set
- **PROOF** unverified

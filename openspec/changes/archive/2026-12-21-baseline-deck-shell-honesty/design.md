# Design

## Context

See `proposal.md` for why. What shapes the approach:

- **No master block is touched.** The five masters have their own specs (`5c113eb`), and these two
  capabilities do not restate them. A master's copy in a deck is covered by `masters/*`, and the
  shell around it by `deck-shell`.
- **The rules are older than some decks, and some decks are older than the rules.** Root `CLAUDE.md`
  §1, §4 and §5 state targets. §9 lists the known divergences, and each has an open issue. That
  differs from the masters, where the code was byte-identical everywhere and the prose was the stale
  side.
- **The survey these specs rest on**, taken from the ten decks on `main` at `5c113eb` on 2026-12-18.
  It used a read-only `perl` scan of the files plus a read of each match:

  | Deck | Blocks | Namespace | Storage keys | Network calls | `SLOTS` | Open questions | Notes rail |
  |---|---|---|---|---|---|---|---|
  | M98 | 3 | `DD` | `m98-drill-deck-v1` | 1 (D-ATIS) | no | `OPEN_Q` | no |
  | ZMP Center | 4 | `ZD` | `zmp-drill-deck-v1` | 2 (D-ATIS, observation) | no | `OPEN_Q` | no |
  | R90 | 8 | `RD` | `-v1`, `-fly-v1` | 2 | no | `OPEN_Q` | no |
  | C90 | 7 | `DD` | `-v1`, `-fly-v1` | 2 | yes | no | yes |
  | AZO | 8 | `DD` | `-v1`, `-fly-v1` | 2 | yes | no | no (#43) |
  | S56 | 7 | `ZLC` | `-v1`, `-fly-v1`, old `zlc-s56-skeleton-v1` read once | 2 | no | `OPEN_Q` | typed notes |
  | Big Sky | 7 | `ZLC` | `-v1`, `-fly-v1` | 2 | no | no | no (#45) |
  | IND, SDF, CVG | 8 | `IND`, `SDF`, `CVG` | `-v1`, `-fly-v1` | 1 (D-ATIS) | yes | `OPENQ` | yes |

  Every deck has as many closing script tags as opening ones. Every deck defines all thirteen
  design-system variables. Every deck's only external `src` or `href` targets are the Google Fonts
  hosts. Each deck carrying the drill master also holds the literal `ind-drill-deck-fly-v1`. That is
  the master's own default key, and each deck's contract overrides it, which the ZID check *"the
  drill contract names this facility and its own storage key"* asserts.

## Goals / Non-Goals

**Goals:**
- One spec for the shell and one for the honesty machinery, each written as tool behaviour, with
  every scenario naming its proof.
- Every known divergence visible in the spec, attached to the issue that carries it.

**Non-Goals:**
- Fixing any divergence. #41, #69 and #72 each carry their own fix or decision.
- Writing a harness check for an *unverified* scenario.
- Process rules: where data comes from, how a slot is promoted, how a note is confirmed, commit
  boundaries, citing in the commit message. Root `CLAUDE.md` keeps them (§5.1).
- Facility specs. What is particular to one deck waits until facility work touches it (§5.1).

## Decisions

### D1. The rule wins, and the divergence is a *contradicted* scenario

`baseline-master-blocks` D1 let the code win over the prose. Here the prose wins. A requirement
states the house rule, and a deck that breaks it gets a scenario with its proof *contradicted*,
citing the issue. *Alternative:* follow `baseline-master-blocks` and specify what the decks do.
Rejected for two reasons. The decks disagree with each other, so "what they do" has no single
answer. And root `CLAUDE.md` §9 says each divergence should be settled at the deck's next
structural work, so the target is already decided. A spec that described the divergence as
behaviour would turn a recorded bug into a contract.

### D2. #72 is an open decision, and the spec says so rather than deciding it

Invariant 6 allows one network call and names a METAR fallback as a second. Commit `c5d18be`
(2026-09-04) added an observation fetch to C90 and AZO. It argued that each field still makes only
one call, because the observation is fetched only where no D-ATIS exists. Five more decks now carry
the fetch. The rule's explicit wording arrived later, in `4ebaa88` (2026-10-20). `ZAU/CLAUDE.md`
item 4 and `ZLC/CLAUDE.md` item 1 describe the second fetch as part of the shell, and the ZAU entry
names #72. **Both readings are kept.** The requirement states invariant 6 as root `CLAUDE.md` words
it, and the six decks' scenario is marked *contradicted by #72 (an owner decision, open)*. If the
owner allows the second call, a MODIFIED delta widens the requirement and that scenario becomes the
rule. If the owner refuses it, the six decks lose the fetch and the scenario is removed.

### D3. Proof sources, as in `baseline-master-blocks` D2 and D3

ZID harness check names come first, written with `<FAC>` (`IND`, `SDF`, `CVG`) or `<fac>` where the
name carries the facility. A different harness is quoted only where no ZID deck shows the
behaviour: S56 for the shared namespace and the note kinds, C90 for the `DD` collision, and Big Sky
for the third page's name. The grades are unchanged: a harness check, *checked by driving the page*,
*unverified* and *contradicted*. The survey above is evidence for this design and is not a proof
grade. A scan is run once, like a drive, and is cited nowhere in the specs. The scenarios the scan
supports (the variables, external references, mounting every block) stay *unverified* until a
harness asserts them.

### D4. "Where a deck carries" for the registries, "every deck" for the guarantee

Root `CLAUDE.md` §5 calls `SLOTS` the best default but does not require it, and decks hold different
subsets (see the survey). So the honesty spec requires that every deck renders some registry of what
it lacks, and attaches the shape rules to each registry where a deck carries it. *Alternative:*
require all three registries in every deck. Rejected. §5 says a mature tool "wants" all three, and
no issue asks for them, so such a requirement would invent work items in a spec. That is the second
queue §14 forbids.

**The notes layer follows the same rule.** M98, ZMP Center, R90, AZO and Big Sky have no anchored
rail. Only AZO (#43) and Big Sky (#45) have an issue asking for one, so the requirement reads
"where a deck carries a notes layer". Neither issue is cited as *contradicted*. The page rule in
`deck-shell` already makes a deck with no notes layer say so: the third page is named for what the
deck has, and the Big Sky harness checks it.

### D5. Constants stated, aviation values absent

The specs state the tool's own constants, as §5.1 allows: the storage-key patterns, `STANDING`, the
thirteen variable names, the three page names and the slot states. They state no aviation value, so
no reference file needs citing.

## Risks / Trade-offs

- **A quoted check name differs in one ZID harness** -> task 1.1 checks every quoted name, with
  `<FAC>` and `<fac>` filled in, in all three ZID harnesses, and checks each named non-ZID check in
  its own harness.
- **A *contradicted* scenario goes stale when its issue lands.** Closing #41, #69 or #72
  without touching the spec would leave it wrong -> task 2.1 comments on each issue that its fix
  must change the named scenario in the same commit, and the `config.yaml` tasks rule already
  requires that.
- **`deck-shell` reads as the whole of §4** -> it covers behaviour only. The paste-block files, the
  splice-before-the-last-`</body>` technique and the commit rules stay in `CLAUDE.md`, and the specs'
  Purpose lines say so.
- **Many *unverified* scenarios** -> 15 of the 43 scenarios. They are the candidate harness checks,
  which is invariant 2 applied to the specs.

## Migration Plan

1. Run the proof checks (tasks section 1).
2. Cross-reference the five issues (tasks section 2).
3. Validate strictly and commit at the repo level under #80 (tasks section 3).
4. Archive, which creates `openspec/specs/deck-shell/spec.md` and `openspec/specs/honesty/spec.md`.

**Rollback:** delete the two main specs and revert the commit. Nothing reads them.

## Open Questions

- **Should `deck-shell` require every deck to carry a browser runner?** Root `CLAUDE.md` §12 says
  every deck but R90 and ZMP Center has one. That is process, but it is also what makes a *harness*
  proof real for a deck. It can be deferred, because it decides nothing in these two specs.

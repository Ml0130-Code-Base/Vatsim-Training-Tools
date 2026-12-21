# Proposal

Plans #80, part 2, step 3: the `pipelines/cifp` baseline. It must land before the CIFP 261224 roll (#65),
on or after 2026-12-24. The new spec is repo-level (root `CLAUDE.md` §5.1, §14). No ARTCC tree changes,
and no tool changes.

## Why

The CIFP pipeline (`tools/cifp/`) writes every procedure table, runway list and runway bearing that six
decks fly. Its contract exists in four places: prose in `claude_CIFP_Source_Reference.md` §8, the shape
`gen.pl` happens to print, deck harness checks scattered across six facilities, and root `CLAUDE.md`
§10.1 and §11. Nothing states, rule by rule, what a regeneration must preserve and what proves it. The
next roll is the first since the decoder was kept in the tree. A spec written before it gives the roll
a contract to diff against, rather than one inferred from the output.

Writing it turned up one rule the pipeline breaks today. Run as written on 2026-12-21 against cycle
261001, `verify.pl` reports *"checked 0 manifest procedures across 2 fields; mismatches: 0"*. It loops
over each airport and then reads a variable that loop never sets, so it compares nothing and reports
success. `rwy.pl` has the same slip in its heading line. `claude_CIFP_Source_Reference.md` §8 still
cites a 286-procedure `verify.pl` run from 2026-10-20 as one of the checks that make a regeneration
safe. Today that check cannot fail.

## What Changes

- **A new capability, `pipelines/cifp`.** Every requirement is ADDED. It states what the decoder and
  generator must produce and what a deck's CIFP data must look like once spliced in:
  - the cycle as the citation;
  - regeneration over patching;
  - keying by airport, then by procedure;
  - the four decode faults avoided;
  - a zero recorded as a finding;
  - vector SIDs carried as vectors;
  - runway lists and bearings generated from the runway records;
  - candidates written outside the tree;
  - the manifest check.
- **Two divergences, recorded and not fixed here.** In each, the spec keeps the rule, and a scenario
  marked *contradicted* names the issue that carries the fix:
  - **The manifest check cannot fail.** A new issue, filed by this change's first task, carries it. The
    fix is one variable in `verify.pl` and the same slip in `rwy.pl`. It is not made here, because this
    is a baseline and edits no tool. It should land before the roll, which needs a manifest check that
    can fail.
  - **IND, SDF and CVG have no entry in the generator's facility table.** The decoder reproduces their
    procedures; that was checked on a copy outside the tree on 2026-12-18. But until their field lists
    are added, the kept pipeline cannot regenerate those decks, and their airport reference points sit in
    `PFIX` where the generator does not write them. #65 already plans both as pre-roll work.
- **Every scenario names its proof:** a harness check quoted by name; *checked by driving the page*;
  *unverified*; or *contradicted* by an issue. Most pipeline-side scenarios are *unverified*, because
  no harness runs Perl. The design records that limit and does not invent a fifth proof grade.
- **No aviation value appears in the spec.** Check names that carry a procedure name, a runway or a
  bearing are quoted only up to the part that does not.
- **Process stays out.** Where to download a cycle, when to roll, how a roll is split into commits and
  what a commit message cites all stay in root `CLAUDE.md` §10.1, §11 and §14, and in #65.

## Capabilities

### New Capabilities

- `pipelines/cifp`: the CIFP pipeline as a contract. It covers what the decoder reads, what the
  generator writes for a reference file and for a deck, and the shape that CIFP-derived data must have
  inside a deck. That shape is the cycle stamp, the keying, fix resolution, runway lists and bearings,
  zeros and vector SIDs. It also covers the checks that say a regeneration is right.

### Modified Capabilities

None. `masters/*`, `deck-shell` and `honesty` do not mention CIFP. The one overlap is `honesty`'s
*"every table and rule cites its source"*. A cycle stamp is that rule applied to CIFP, so this spec
names the stamp and does not restate the citation rule.

## Impact

- **New files:** one delta spec in this change, `specs/pipelines/cifp/spec.md`. It becomes
  `openspec/specs/pipelines/cifp/spec.md` on archive.
- **Code:** none. `tools/cifp/` is described as it stands at `ad00218`.
- **Decks:** none edited. The spec describes the CIFP data in Big Sky, S56, C90, AZO, R90 and the
  three ZID decks as it stands on `main` at `ad00218`. M98 keeps its own hand-built tables and is outside
  this pipeline; the design says why.
- **Issues:** one new issue, for the manifest-check fault. #65 gets a comment naming the spec as the
  contract the roll is diffed against, and the ZID scenario it carries. #66 (R90's reference) is cited
  where R90 differs.

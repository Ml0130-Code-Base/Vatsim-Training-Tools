# Design

## Context

See `proposal.md` for why. What shapes the approach:

- **No master block is touched, and no deck.** The five masters read procedure data through each deck's
  contract and do not carry CIFP data themselves. `masters/fly-player` and `masters/strip` already
  state how a track and a strip use it. This spec covers what feeds them.
- **The pipeline is a maintenance tool, not a deliverable.** `tools/cifp/` is Perl. Root `CLAUDE.md`
  §1 invariant 6 does not bind it, and no deck needs it at run time
  (`claude_CIFP_Source_Reference.md` §8). Its behaviour still matters to every deck, because what it
  prints is what gets spliced in.
- **The decks that carry CIFP data, on `main` at `ad00218`.** A read-only scan of each deck, plus
  `gen.pl`'s facility table:

  | Deck | Stamp | Tables | Written by the kept pipeline |
  |---|---|---|---|
  | Big Sky | 261001 | `PFIX`, `STARS`, `SIDS`, `RWYS`, `RWYBRG`, `APT` | yes: `deck`, `rwys`, `rwybrg`; reference via `assemble.sh` |
  | S56 | 261001 | `PFIX`, `STARS`, `SIDS`, `RWYS`, `APT` | yes: `deck`, `rwys`; reference via `assemble.sh` |
  | C90 | 261001 | `PFIX`, `STARS`, `SIDS`, `runwaysCifp` in block 1 | yes: `deck`; reference via `assemble.sh` (with the identifier table) |
  | AZO | 261001 | no procedures (none coded), `runwaysCifp` in block 1 | reference via `assemble.sh` |
  | R90 | 260903 | `PFIX`, `STARS`, `SIDS`, `RWYS` | `deck` and `rwys` only; `assemble.sh` does not rebuild its reference (#66) |
  | IND, SDF, CVG | 261001 | `PFIX`, `STARS`, `SIDS`, runways in the facility tables | no: decoded with a generator that was not kept; no facility entry (#65) |
  | M98 | n/a | hand-built ladders, verified by the owner against the plates | no, and outside this spec |

  R90 being a cycle behind is honest under root `CLAUDE.md` §11, because a stale stamp is not a false
  one. It is recorded here as a fact, not as a divergence.
- **The checks that exist.** `claude_CIFP_Source_Reference.md` §8 names three ways to know a
  regeneration is right:
  - decode the previous cycle and diff it against the trusted file;
  - run `verify.pl` against the manifest;
  - prove a class of change by collapsing it.

  The first was run on 2026-10-20 and again on 2026-12-18 (#65). The third was run once, in the
  2026-10-20 audit. The second does not work as written today (D4).

## Goals / Non-Goals

**Goals:**
- One spec, `pipelines/cifp`, stating what the pipeline produces and what CIFP-derived data looks like
  inside a deck. Every scenario names its proof.
- Every known gap visible in the spec, attached to the issue that carries it, before the 261224 roll.

**Non-Goals:**
- Fixing `verify.pl` or `rwy.pl`, or adding the ZID field lists to `gen.pl`. Those land in their own
  issue and in #65.
- The roll itself (#65), or any change to a deck's CIFP data.
- Pulling M98 into the pipeline. Its ladders are owner-verified against the plates and are the control
  the pipeline was validated against (`claude_CIFP_Source_Reference.md` §5). Making it a pipeline
  output would reverse that relation, and the ELLKO conflict (§6) is still the owner's to settle.
- Process: where the zip comes from, when a cycle rolls, how a roll is split by ARTCC, and what a commit
  cites. Those stay in root `CLAUDE.md` §10.1, §11 and §14 (§5.1).
- Record offsets and decode-fault examples. They are documentation and stay in §8 of the source
  reference. The spec states the behaviour the offsets serve.

## Decisions

### D1. The spec covers both halves: what the tool writes, and what a deck holds

A pipeline spec could stop at its output. But the strongest evidence that the output is right is in
the deck harnesses: keying, fix resolution, cycle stamps, zeros, vector SIDs, runway lists. So each
requirement states the rule once, with one scenario on the deck side where a harness proves it and one
on the tool side where nothing does. *Alternative:* two capabilities, `pipelines/cifp` for the tool
and a CIFP section in each facility spec. Rejected, because §5.1 writes facility specs only when
facility work touches them. The deck-side rules are the same in every deck, so a per-facility spec
would restate them.

### D2. Four proof grades, and no fifth for a pipeline run

The tool-side scenarios have no harness: no harness runs Perl, and the owner's machine has no Node to
run one that shells out. A recorded run, such as *"decoded 261001 and diffed, no differences,
2026-12-18"*, is real evidence, but `openspec/config.yaml` allows three grades and the earlier baselines
added *contradicted*. A fifth grade, *"checked by running"*, would need the owner and the config.
So those scenarios stay *unverified*. Task 1.2 records the runs that support them, in `tasks.md` and on
the issue, not in the spec. **Open for the owner:** whether a dated pipeline run should become a proof
grade. If it should, a later change edits `config.yaml` and moves those scenarios.

### D3. Check names are quoted only up to the aviation value

Several harness checks name a procedure, a runway or a bearing. Quoting those whole would put an
aviation value into the spec. The proof quotes the part of the name that carries none, as a substring,
for example *"is a radar-vectored departure (route type T), carried as a vector…"*. Task 1.1 checks
each quote as a substring, after unescaping the harness's quotes.

### D4. The manifest check is recorded as contradicted, with a new issue, and not fixed

`verify.pl` walks the fields with one loop variable and then reads another throughout. Run against the
261001 cycle at the Big Sky fields on 2026-12-21, it printed *"checked 0 manifest procedures across 2
fields; mismatches: 0"*. `rwy.pl` makes the same slip in its heading line only. Two sources now
disagree:
- `claude_CIFP_Source_Reference.md` §8 cites a 2026-10-20 run that checked 286 procedures.
- The tool as it stands checks none.

**Both are kept.** The run was real, or was made with a copy that differed. Either way the kept tool
cannot reproduce it. The reference is not corrected here, because a baseline edits no tool and no
reference. The new issue carries the one-line fix, a re-run at the 24 Tier 0 fields, and a sentence in
§8. It should land before the roll. *Alternative:* fix it in this change. Rejected, because the request
was a baseline with no tool change. The fix is small, but it changes what the spec's proof is, and that
belongs in a commit that moves the scenario at the same time.

### D5. The ZID gap cites #65, not a new issue

#65 already plans the two pre-roll pieces: the IND, SDF and CVG field lists in `gen.pl`, and keeping
their airport reference points through the splice. Its 2026-12-18 comment records the decode that
reproduced their procedures. A second issue would split one piece of work across two threads.

## Risks / Trade-offs

- **Most tool-side scenarios are *unverified*.** That is honest, but it means the spec cannot catch a
  decoder regression on its own. → Mitigation: the deck-side scenarios catch the output shape, and the
  roll's diff against the previous cycle (#65) catches content. D2 leaves the proof-grade question to
  the owner.
- **A substring quote can match a different check than the one meant.** → Task 1.1 prints each match
  with its line, so a wrong one is visible.
- **The spec is written in the week of a roll.** → It adds no requirement the 261001 data breaks, apart
  from the two recorded divergences. So the roll can be diffed against it without first changing it.

## Open Questions

- Whether a dated, recorded pipeline run should be a proof grade (D2). This is for the owner.
- Whether R90 joins `assemble.sh` when #66 regenerates its reference, or stays deck-only. #66 settles
  it, and the facility-table scenario follows whichever way it goes.

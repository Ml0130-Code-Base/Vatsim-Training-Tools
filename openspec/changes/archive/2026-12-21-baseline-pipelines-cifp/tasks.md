# Tasks

## 1. Prove the proofs

- [x] 1.1 File the manifest-check issue, labelled the way #66 is.
  - **What:** `verify.pl` reads an airport variable its loop never sets, so it compares nothing and
    reports success. `rwy.pl` has the same slip in its heading line.
  - **Why:** the roll needs a manifest check that can fail.
  - **What it needs:** nothing. The fix is one variable, then a re-run at the 24 Tier 0 fields and a
    sentence in `claude_CIFP_Source_Reference.md` §8.
  - **Where:** `tools/cifp/`.

  Then replace *"issue filed by task 1.1"* in the spec's manifest-check scenario with its number.
  Verify that the issue is posted, and that the scenario names it.
  - **Done 2026-12-21:** filed as #91 (labels `bug`, `time-sensitive`, `area: cifp`), and the scenario reads *contradicted by #91*.
- [x] 1.2 Check that every quoted PROOF name appears, as a substring, in each harness the scenario cites.
  Unescape the harness's quotes first. Verify with a `perl` pass that prints, for each quote, the
  harness and line it matched, and any harness it is missing from. Correct any quote that is missing
  or that matches the wrong check.
  - **Done 2026-12-21:** 37 harness checks across the eight harnesses, each quote found on exactly one line; none missing, none corrected.
- [x] 1.3 Run the kept pipeline read-only on the cycle each deck is stamped with (261001, and 260903 for
  R90). Work outside the tree. Record each result under this task; they support *unverified* scenarios
  (design D2) and do not change any proof grade.
  - `gen.pl … deck` for Big Sky, S56, C90 and R90, diffed against each deck's literals.
  - `gen.pl … rwys` for Big Sky, S56 and R90, diffed against their runway tables.
  - `gen.pl … rwybrg` for Big Sky, diffed against its bearing table.
  - `assemble.sh` for C90, AZO, S56 and Big Sky. Diff each candidate against the tracked reference, and
    check that `git status` shows the tree clean afterwards.
  - `gen.pl` with an unknown facility, which should refuse.

  A difference that is not explained by what the deck adds becomes a *contradicted* scenario with a new
  issue, before going on.
  - **Done 2026-12-21**, with the cycles and all output in the session scratchpad, outside the tree:
    - `deck` at 261001: Big Sky, S56 and C90 `PFIX`, `STARS` and `SIDS` are identical to the decks' literals.
    - `deck` at 260903 for R90: the Omaha STARs, the empty SID table and every fix coordinate are identical. The output also carries the Offutt STARs and three fixes the deck does not, as `gen.pl` documents. This is not a contradiction.
    - `rwys`: Big Sky and S56 at 261001 and R90 at 260903 are identical to the decks' `RWYS`. `rwybrg`: Big Sky's `RWYBRG` is identical.
    - `assemble.sh` at 261001: the C90, AZO, S56 and Big Sky candidates have no differing line from the tracked references (trailing blank lines normalised), and `git status` was the same before and after the four runs.
    - `gen.pl` with `IND` dies with *unknown facility* before reading the cycle.
    - Beyond the task, for #91: a copy of `verify.pl` with the loop variable corrected compares 42 procedures at KBOI and KBZN with no mismatch, which agrees with the per-field counts in the source reference §9. The kept script compares none.
- [x] 1.4 Serve the repository over local HTTP and run the browser runners the specs cite: Big Sky, S56,
  C90, AZO, R90 (through the ZID runner), IND, SDF and CVG. Record each check count and its pass or
  fail under this task. If a cited check fails, change that scenario's PROOF to *contradicted* with the
  failing count, and file an issue before going on.
  - **Done 2026-12-21**, served by `serve-site.ps1` on local HTTP, each runner in its own frame:
    - Big Sky 135, S56 124, C90 128, AZO 108, IND 312, SDF 326, CVG 404, all passing.
    - R90 173, run through the IND runner with its deck and harness paths. All 173 printed `ok`, then *"173 checks passed."* The runner's banner reads *"FAILED - exit 0"* because R90's harness ends with `process.exit(0)`, and the ZID runner reports any exit as a failure. That is a runner artefact, not a failing check.
    - Every check the spec quotes ran and passed.

## 2. Records

- [x] 2.1 Comment on #65. Name `pipelines/cifp` as the contract the 261224 roll is diffed against, and the
  scenario it marks *contradicted* (the three ZID decks have no facility entry). Say that the commit
  adding their field lists moves that scenario to its proof in the same commit. Verify the comment is
  posted.
  - **Done 2026-12-21**, with the pipeline results from 1.3 and #91 named as a further pre-roll item.
- [x] 2.2 Comment on #66. Say that the facility-table scenario names R90 as *`deck` and `rwys` only*, and
  that whichever way #66 decides on `assemble.sh` should change the scenario in the same commit. Verify
  the comment is posted.
  - **Done 2026-12-21.**

## 3. Land

- [x] 3.1 Run `openspec validate baseline-pipelines-cifp --strict`. Scan the spec for aviation values:
  runway designators, altitudes, flight levels, frequencies, bearings, coordinates, ICAO codes,
  procedure and fix names. Verify that validation passes and that the scan finds none.
  - **Done 2026-12-21**: valid under `--strict`. The pattern scan finds no runway designator, flight level, altitude, frequency, bearing, coordinate, ICAO code, procedure or fix name. The only capitalised tokens are facility identifiers and terms such as SID, VOR and DME.
- [x] 3.2 Commit this change folder as a repo-level commit naming #80, staged by path. Verify that
  `git diff --cached --name-only | cut -d/ -f1 | sort -u` prints only `openspec`, and that the ARTCC
  spec-folder check prints nothing.
  - **Done 2026-12-21**, with the sync into `openspec/specs/pipelines/cifp/spec.md` and the archive (`--skip-specs`) folded in, as the follow-up allows.
- [x] 3.3 Post the landing comment on #80. Name the commit and the runner counts from 1.4. Give the
  scenario count at each proof grade and the *contradicted* scenarios with their issues. Name the open
  proof-grade question from design D2. Verify the comment is posted.
  - **Done 2026-12-21**, after `4cc5a10`: the #80 comment names the commit, the eight runner counts, the proof grades (9 harness, 12 unverified, 2 contradicted, by #65 and #91), the D2 question, and what is left under #80.

## Workflow follow-up

- Sync the delta into `openspec/specs/pipelines/cifp/spec.md` and archive with `--skip-specs`, as
  `baseline-deck-shell-honesty` was. Fold both into the 3.2 commit if done first; otherwise make them a
  repo-level commit of their own.
- The owner pushes.

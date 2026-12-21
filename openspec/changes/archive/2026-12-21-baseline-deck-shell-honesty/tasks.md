# Tasks

## 1. Prove the proofs

- [x] 1.1 Check that every ZID check name quoted on a PROOF line in the two specs appears in `ZID/IND/smoke-test.mjs`, `ZID/SDF/smoke-test.mjs` and `ZID/CVG/smoke-test.mjs`. Fill `<FAC>` and `<fac>` with each deck's own facility. Then check each non-ZID name in the harness the spec names it from:
  - S56: two names;
  - Big Sky: two names;
  - C90: one name.

  Verify with a `perl` pass that prints each quoted name and the harnesses it is missing from. Correct any spec whose quote is missing.
  - **Done 2026-12-21.** 89 name checks: 28 ZID names in each of IND, SDF and CVG, two in S56, two in Big Sky, one in C90. None missing; no spec corrected. The harnesses write an apostrophe escaped, so the pass compares after unescaping.
- [x] 1.2 Confirm the block-count guard exists in every harness the specs rely on, and that its declared count equals the deck's script-block count. The survey counts are in the design. Verify with a `perl` pass that prints the declared and found counts per deck. ZMP Center is expected to differ (#69); any other mismatch becomes a *contradicted* scenario with a new issue before going on.
  - **Done 2026-12-21.** Declared and found agree: M98 3, R90 8, C90 7, AZO 8, S56 7, Big Sky 7, IND, SDF and CVG 8. ZMP Center declares 3 and has 4, as expected (#69). No new contradiction.
- [x] 1.3 Serve the repository over local HTTP from outside the tree, and run these browser runners:
  - IND, SDF and CVG;
  - S56, Big Sky and C90, for the non-ZID checks.

  Record each check count and its pass or fail under this task. Verify that every check quoted in the specs passed. If one fails, change that scenario's PROOF to *contradicted* with the failing count, and file an issue for it before going on.
  - **Done 2026-12-21**, served by `serve-site.ps1` over local HTTP: IND 312, SDF 326, CVG 404, S56 124, Big Sky 135 (122 before #90 replaced one check and added fourteen; neither quoted Big Sky name changed), C90 128. All pass, so every quoted check passed: each harness stops at its first failure.

## 2. Records

- [x] 2.1 Comment on #41, #69 and #72. Each comment names the `deck-shell` scenario marked *contradicted* by that issue, and says the commit that settles the issue must change the scenario in the same commit:
  - #41: replace the scenario with a harness check on the new namespace.
  - #69: remove the scenario once the harness passes.
  - #72: widen the requirement, or remove the scenario, as the decision goes.

  Verify all three comments are posted.
  - **Done 2026-12-21**: #41, #69 and #72 each carry a comment naming the requirement, the scenario and what the settling commit must change.
- [x] 2.2 Comment on #43 and #45 that `honesty` states the notes layer as "where a deck carries one". Say that the commit adding each rail should add that deck's harness check for anchors and export, and that this turns the *unverified* export scenario into a harness proof. Verify both comments are posted.
  - **Done 2026-12-21** on #43 and #45.

## 3. Land

- [x] 3.1 Run `openspec validate baseline-deck-shell-honesty --strict`. Scan both specs for aviation values: runway designators, altitudes, flight levels, frequencies, ICAO codes and procedure names. Verify that validation passes and that the scan finds none.
  - **Done 2026-12-21**: valid under `--strict`. The scan (runway designators, flight levels, altitudes, frequencies, ICAO codes, procedure names, five-letter fix names) finds none.
- [x] 3.2 Commit this change folder as a repo-level commit naming #80, staged by path. Verify that `git diff --cached --name-only | cut -d/ -f1 | sort -u` prints only `openspec`, and that the ARTCC spec-folder check prints nothing.
  - **Done 2026-12-21** with the archive folded in, as the follow-up below allows. The main specs were synced first, in `2a14500`.
- [x] 3.3 Post the landing comment on #80. Name the commit and the runner counts from 1.3. Give the scenario count at each proof grade, and the scenarios that are *contradicted* with their issues. Say what is left: archive, then `pipelines/cifp`. Verify the comment is posted.
  - **Done 2026-12-21**, after `1b3e414`: the #80 comment names `2a14500` and `1b3e414`, the counts above, the proof grades (deck-shell 10 harness, 1 driven, 11 unverified, 3 contradicted; honesty 14 harness, 4 unverified) and what is left, `pipelines/cifp`.

## Workflow follow-up

- Archive the change, which creates `openspec/specs/deck-shell/spec.md` and `openspec/specs/honesty/spec.md`. Fold it into the 3.2 commit if it is done first, otherwise make it a repo-level commit of its own.
- The owner pushes.

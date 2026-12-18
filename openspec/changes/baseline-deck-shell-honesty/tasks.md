# Tasks

## 1. Prove the proofs

- [ ] 1.1 Check that every ZID check name quoted on a PROOF line in the two specs appears in `ZID/IND/smoke-test.mjs`, `ZID/SDF/smoke-test.mjs` and `ZID/CVG/smoke-test.mjs`. Fill `<FAC>` and `<fac>` with each deck's own facility. Then check each non-ZID name in the harness the spec names it from:
  - S56: two names;
  - Big Sky: two names;
  - C90: one name.

  Verify with a `perl` pass that prints each quoted name and the harnesses it is missing from. Correct any spec whose quote is missing.
- [ ] 1.2 Confirm the block-count guard exists in every harness the specs rely on, and that its declared count equals the deck's script-block count. The survey counts are in the design. Verify with a `perl` pass that prints the declared and found counts per deck. ZMP Center is expected to differ (#69); any other mismatch becomes a *contradicted* scenario with a new issue before going on.
- [ ] 1.3 Serve the repository over local HTTP from outside the tree, and run these browser runners:
  - IND, SDF and CVG;
  - S56, Big Sky and C90, for the non-ZID checks.

  Record each check count and its pass or fail under this task. Verify that every check quoted in the specs passed. If one fails, change that scenario's PROOF to *contradicted* with the failing count, and file an issue for it before going on.

## 2. Records

- [ ] 2.1 Comment on #41, #69 and #72. Each comment names the `deck-shell` scenario marked *contradicted* by that issue, and says the commit that settles the issue must change the scenario in the same commit:
  - #41: replace the scenario with a harness check on the new namespace.
  - #69: remove the scenario once the harness passes.
  - #72: widen the requirement, or remove the scenario, as the decision goes.

  Verify all three comments are posted.
- [ ] 2.2 Comment on #43 and #45 that `honesty` states the notes layer as "where a deck carries one". Say that the commit adding each rail should add that deck's harness check for anchors and export, and that this turns the *unverified* export scenario into a harness proof. Verify both comments are posted.

## 3. Land

- [ ] 3.1 Run `openspec validate baseline-deck-shell-honesty --strict`. Scan both specs for aviation values: runway designators, altitudes, flight levels, frequencies, ICAO codes and procedure names. Verify that validation passes and that the scan finds none.
- [ ] 3.2 Commit this change folder as a repo-level commit naming #80, staged by path. Verify that `git diff --cached --name-only | cut -d/ -f1 | sort -u` prints only `openspec`, and that the ARTCC spec-folder check prints nothing.
- [ ] 3.3 Post the landing comment on #80. Name the commit and the runner counts from 1.3. Give the scenario count at each proof grade, and the scenarios that are *contradicted* with their issues. Say what is left: archive, then `pipelines/cifp`. Verify the comment is posted.

## Workflow follow-up

- Archive the change, which creates `openspec/specs/deck-shell/spec.md` and `openspec/specs/honesty/spec.md`. Fold it into the 3.2 commit if it is done first, otherwise make it a repo-level commit of its own.
- The owner pushes.

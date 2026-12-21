# ZLC Training Toolset

Single-file, offline-first HTML training tools for VATSIM controllers working Salt Lake City ARTCC terminal facilities. Built on the pattern established by `../ZMP/M98 Training/` — read that CLAUDE.md before making architectural decisions here.

**Current state: skeleton.** The position selectors are real and their data is verified. The sector-level traffic engine and the grading are not built. **Big Sky carries a published-track player and a drill builder since 2026-10-27 (issue #76, `../claude_Fly_Block_Reference.md`): the aircraft fly the CIFP 261001 SIDs and STARs straight between fixes, the *Set up a drill* page holds *Position Setup* (M98's four sub-panels by name: *Quick setups*, *Which seat are you working*, *Open around you*, *What that resolves to*) and then the drill builder (*Generate*, *Edit*, *Special observation*, *Landline events*, *Brief*, the strips, *Start positions*, *Flown on*, *Saved drills*), and nothing is graded. The seat's vertical structure and top-down table are reference and sit on the third page. A special observation or a landline call is a notice the author typed, fired once, and the player does not re-plan strips already flying. Both ZLC decks reached Tier 1 on 2026-10-28 (issue #46): the reference layer, a smoke test, and for Big Sky persistence (issue #45).** **S56 carries the same player and builder since 2026-10-27**, with its own procedures block from CIFP 261001 (13 STARs and 15 SIDs across seven fields; Hill Air Force Base has none) and a *Configuration* sub-panel for its North and South flow ahead of the four named ones. Stubs on the page say so by name rather than rendering something plausible and empty.

Treat correctness of aviation data as safety-critical for training value: **never invent procedures, fixes, altitudes, frequencies or paragraph citations.** Every operational number must trace to a document in `source-docs/`.

---

## Repository layout

```
ZLC/
├── CLAUDE.md                          this file
├── _shared/
│   ├── claude_ZLC_Positions_Reference.md   AFV tree + all 20 TRACON frequencies
│   ├── claude_ZLC_Sector_Geometry_Reference.md   the sector polygons, decoded
│   ├── claude_ZLC_Operators_Reference.md   operators by field
│   ├── claude_US_Carrier_Callsigns.md      shared copy (root CLAUDE.md §2)
│   ├── source-vatglasses/                  the vendored dataset + ATTRIBUTION.md
│   └── source-docs/                        ZLC-wide SOPs, + txt/ extractions
├── _vnas/                             the vNAS record and its reference
├── Big Sky/
│   ├── bigsky-drill-deck.html         the tool
│   ├── smoke-test.mjs, smoke-test-browser.html
│   ├── claude_BigSky_*.md             CIFP procedures and the reference layer
│   ├── BOI/
│   │   ├── claude_BOI_Reference.md
│   │   └── source-docs/  (+ txt/)
│   └── BZN/
│       ├── claude_BZN_Reference.md
│       └── source-docs/  (+ txt/)
└── S56/
    ├── s56-drill-deck.html            the tool
    ├── smoke-test.mjs, smoke-test-browser.html
    ├── claude_S56_Reference.md        the SOP, by paragraph
    ├── claude_S56_*.md                CIFP procedures and the reference layer
    └── source-docs/  (+ txt/)
```

Source documents come from <https://zlcartcc.org/controllers>, served from `zlcassets.vsimtech.org`. Text layers are `pdftotext -layout` output.

---

## The two facilities

**Big Sky Approach** is one radio name over two areas that **do not share an airspace boundary** — Boise in southwest Idaho, Bozeman in southwest Montana. This is the defining constraint of that tool. A sector in one area never combines with, hands off to, or folds into the other; when an area's last sector closes its airspace goes **up to Center**, never sideways. The two areas even fold to different Center sectors (30 for BOI, 8 for BZN) and use different radar range minima (11 NM vs 10 NM). Bozeman is documented inside the Boise SOP, which is a filing convenience and not evidence of a shared boundary.

**S56 (Salt Lake City Approach)** is nine sectors with three roots — Lake, Bear and Valley all sit directly under Center. Everything else folds into one of those three.

---

## Architecture rules

These follow the M98 rules; where they differ it is noted.

1. **Single file, no build step, no dependencies, offline-first.** Vanilla ES5. The Google Fonts link is the only external reference and the page is fully functional without it. **There is no network call a tool needs**: each deck carries an optional D-ATIS fetch (atis.info) and, for fields with no D-ATIS, an optional METAR fetch (api.weather.gov), never on a required path and always falling back to a paste box (whether the second is allowed is issue #72). Both must work end to end from `file://` with the machine offline.
2. **Additive extension pattern.** Every `<script>` is an extension block. New features go inside an existing block or as a new one after it. The markup outside the blocks is chrome only — topbar, hero, empty `#modnav`, footer — and the blocks mount everything else.
3. **One copy of every operational number.** Each tool exposes `window.ZLC` — sectors, frequencies, presets, state, and the resolution functions `ownerOf` / `answerFor` / `foldedInto` — plus a `ZLC.hooks` array called at the end of every `render`. Downstream blocks read through `ZLC` and never keep a second copy. Note that `window.ZLC` is **per-facility**: `ZLC.facility` is `'BIGSKY'` or `'S56'`, and the two tools are never loaded into the same page.
4. **Design system:** the CSS custom properties are copied from M98 verbatim (`--bg --panel --panel2 --ink --dim --dim2 --line --green --amber --red`, `--display --body --mono`). New classes are namespaced `zlc-`. Match the dark radar aesthetic; do not introduce new fonts or accent colours.
5. **Interface language:** full terminology, sentence case, no new abbreviations. Domain abbreviations (SOP, LOA, STAR, SID, FCT, ATCT, position letters, sector names) are fine.
6. **Never write a literal closing script tag inside a script block** — it would break both the block and the page, and any future harness that splits on it.

---

## The combining model

Both tools use the same three functions. This is the part worth understanding before changing anything.

- `SECTORS[n].into` names the sector this one folds into when closed. `null` means the fold leaves the facility for Center.
- `ownerOf(id)` walks that chain until it finds something open, with a `seen` guard against a cycle. It returns `null` when the chain runs out — that is not a failure, it means Center has the airspace.
- `answerFor(id)` wraps `ownerOf` and returns either `{kind:'sector'}` or `{kind:'center'}`, so the UI never has to special-case a null.

In Big Sky, `into` **never points across an area**, which is what makes the no-shared-boundary rule structural rather than a note in the text. Anyone adding a sector must keep that true.

---

## Frequency data — read this before touching a number

All three source documents with position tables render them with a **taller row height in the left columns than the right**, so `pdftotext` emits the name column and the frequency column on different lines. **Reading a table row straight across gives the wrong frequency.** The BOI table looks like it says Sage is 126.900; it does not.

The columns were re-paired by order and confirmed against the narrative paragraphs, which state each frequency in prose (`"Monitor the Sage frequency (119.600 MHz)"`). All twenty TRACON frequencies reconcile across three independent documents once that is done. The full working is in `_shared/claude_ZLC_Positions_Reference.md`.

**If you need a frequency, take it from a narrative paragraph or from the reference markdown — never from a raw table extraction.**

---

## The vNAS record (pulled 2026-10-22)

Source 3 of the four (root `CLAUDE.md` §10) was never pulled for ZLC until 2026-10-22: `_vnas/ZLC_vnas.json`, `lastUpdatedAt` 2026-10-22T00:40Z, with the tables and the comparison in **`_vnas/claude_ZLC_vNAS_Reference.md`**. It is the only source for handoff identifiers (S56 `QQQ`/`Q`, Boise `BBB`/`B`, Bozeman `NNN`/`N`, all Field E `OneLetterAndSubset`, all subset 1) and **neither deck carries them yet**; the `handoff` slots and the S56 open question say so. Three results: every vNAS frequency and callsign matches the references (Bozeman's second frequency, 119.550 "LVM", is the one thing no reference mentions); vNAS confirms the three Big Sky frequencies and the Mountain Home radio name ("Cowboy Control") that VATGlasses has wrong; and **seven of S56's nine parent TCPs disagree with the AFV-tree chain the deck carries**, named and not resolved. The video maps it lists are served publicly (`claude_vNAS_Source_Reference.md`); the S56 and Big Sky outlines were not isolated in them then. **They were on 2026-12-21**, in `ERAM_FILTER 04_APPROACH_CONTROL_BOUNDARIES`, with the sector splits read against VATGlasses: same edges at S56 and Bozeman, a different sectorisation at Boise (last section of `_shared/claude_ZLC_Sector_Geometry_Reference.md`). No deck changed.

## Student notes (S56)

The notes layer is not a scratchpad bolted on the side; it is the intake path for the next version of the tool.

- A note carries a `kind` (question, correction, technique, phraseology) and an `anchor` — either a sector id or one of the `OPEN_Q` ids.
- `OPEN_Q` holds the questions the source documents genuinely do not answer. They are listed on the page with the reason each is unanswerable, so a note against one is the thing that closes it.
- Notes persist to `localStorage` under `s56-drill-deck-v1` (renamed off the old `zlc-s56-skeleton-v1`, which the deck still reads once to migrate), wrapped in try/catch. Saved drills are under `s56-drill-deck-fly-v1`, a second key so a corrupt drill list cannot sit in the way of the notes (issue #70). Where storage is unavailable the tool still works in memory and says so; the markdown export is the fallback.
- Export groups by anchor and is written to be pasted into `claude_S56_Reference.md` or handed to a mentor.

When a note is confirmed, **promote it into the reference markdown and cite who confirmed it** — then it can be trusted by the tool's data. Do not promote an unconfirmed note.

Big Sky has no notes layer yet (issue #45). Adding one means copying this block, not reinventing it.

---

## What is deliberately empty

Named on the page as numbered slots so the gaps are visible rather than discovered later.

1. **Geometry.** Every airspace appendix in every one of these documents is a chart image with no text layer. Sector boundaries, gates (Antelope, Keyhole, Jepson, Avon, Bird, the Ellis Corridor), the P2/P3/P4 areas and the Heber Shelf line are all names without shapes **in the document set**.

   **The sector boundaries are now carried (2026-09-02).** The VATGlasses ZLC dataset is vendored at `_shared/source-vatglasses/` and decoded per sector in **`_shared/claude_ZLC_Sector_Geometry_Reference.md`**: all nine S56 sectors and all three Big Sky sectors as lateral shapes with runway-gated altitude blocks, plus their ownership chains.

   **The scope draws the facility's outer edge since 2026-10-28** (`ZLC.FOOTPRINT`, the union of the sector blocks, good to about 0.2 NM of the dataset; the recheck against SimAware, including the ten-mile difference at Boise, is the last section of `_shared/claude_ZLC_Sector_Geometry_Reference.md`). Sector shapes are not drawn.

   **It is trusted because ZLC vARTCC owns the dataset.** Upstream `Owners.xlsx` names Adam Earl (`shadeddude`) as its manager, and locally managed sets receive *"periodic bulk updates when local sector files change"* — so these polygons come from the facility's own sector file. It also confirmed all twenty ZLC frequencies in `_shared/claude_ZLC_Positions_Reference.md`. It is still **not a facility document**: an SOP outranks it, and one divergence is already recorded (the Bozeman fold, `B1Z → 06` against the AFV tree's `08 → 06`). Licence is **CC BY-NC-SA 4.0** — any tool drawing these shapes **must credit VATGlasses on the page**.

   **Still names without shapes:** the gates, the P2/P3/P4 areas and the Heber Shelf line. VATGlasses draws sectors, not gates. Recovering those still means carving the images out of the PDFs and measuring them, the way `claude_M98_DDA_Geometry.md` was produced.
2. **Routes and fixes — almost entirely closed by CIFP (2026-09-06).** The two
   `claude_*_CIFP_Procedures.md` files carry every published SID, STAR and approach at both
   facilities, with each fix's crossing altitude, speed limit and coordinates. Of the fixes
   this section used to list as names without positions, **all but one are now located**:
   KOURT, SPUUD, SADYL, JIMMI, BEWTE, TOILS, BGSKY, BOBKT, MEADO, HIA, and UDUZU, IRRON,
   HLMET and STACO at S56.

   **Two things did not close, and they are different kinds of gap.**

   - **NICHOL (S56) is not in CIFP at all** — no fix of that name exists anywhere in cycle
     260903, and none in 261001 or 261029 (the string appears only inside nine airport and
     heliport names). SOP 3-5 uses it as the South Flow descent line (*"no descent below 11,000 until
     established downwind and north of NICHOL"*), so it reads as a local point off the video
     map rather than a published waypoint. It stays an owner ask — issue **#47**.
   - **KYANN (BOI) may be a transcription error for KYAAN.** The BOI SOP transcription in
     `Big Sky/BOI/claude_BOI_Reference.md` spells it `KYANN`; CIFP codes the KBOI STAR as
     **`KYAAN4`** and its fix as `KYAAN`, and there is no `KYANN` at Boise: **`KYANN` does exist in CIFP, but only as an en route waypoint
     at N30 15 / W095 13 in Texas (region K4)**, about 1,300 NM from the field, so it is not a Boise fix and
     does not change the question. The earlier wording of this paragraph, *"no `KYANN` in the
     cycle"*, and issue **#48**'s were too strong, corrected 2026-10-20. **Settled as an as-written anomaly, 2026-10-28 (issue #48):** both source documents spell it `KYANN` - `BOI_ATCT_TRACON_7110_2B.txt:794` (the BOI IFR Arrival Sequencing table, `KYANN# / BEWTE#`) and `BOI_ZLC_LOA.txt:159` (`MAALR   KYANN#   BOI086039`), read in the committed text extractions - so it is **preserved, not corrected** (root `CLAUDE.md` §6), with CIFP's `KYAAN4` / `KYAAN` recorded beside it. The deck's Big Sky Slot 4 stub still lists it as unlocated (issue #51).

   **CIFP is procedures, not airspace.** It closes fix positions and nothing else — the gates,
   the P2/P3/P4 areas and the Heber Shelf line in item 1 are untouched by it.

   **Wired into the Big Sky deck 2026-09-06.** A **PUBLISHED PROCEDURES** block carries all ten
   STARs and seven SIDs across both areas — five STARs and two SIDs at Boise, five and five at
   Bozeman — with every transition, 94 fixes, and each fix's crossing restriction and speed
   limit. It exposes `ZLC.STARS`, `ZLC.SIDS`, `ZLC.PFIX` and `ZLC.trackTo()`, and its guard
   **asserts the `facility === 'BIGSKY'` discriminator** rather than trusting that only one ZLC
   tool is on the page — the fix root `CLAUDE.md` §9 asks for. The block sits **before** the
   PAGES block, which stays last, and `mod-bskp` is named in that block's third page.

   Three things to keep true here. **Procedures are keyed by airport, then by procedure**,
   because an identifier is not unique across fields. **`flies` is true since 2026-10-27** — the
   fly block (before the PAGES block, which stays last) flies the published track — while `track:true` says the ladder is carried, and the two are different claims the strip row labels differently. BOI3 is a radar-vectored SID with no fix and the player flies it as a straight stand-in line from the field to a charted fix on KBOI's published procedures (the fly block's vector-SID rule, 2026-10-27), with the coded part said in words; Bozeman's blocks have no runway gate, so its flow names a runway instead, from the tower's runway-selection rule (BZN FCT, Local, 3. Procedures (1), issue #90), and its strips carry that runway; a drill is held to one area's field (`only:true`), because the two areas share no airspace. And a **runway transition
   named `RW10L` is the procedure's runway, not the flow**: the flow branch lives in the
   geometry (item 3), and nothing in this block touches it.

   **S56 got its procedures block 2026-10-27** (issue **#3**, left out of the 2026-09-06 pass at the owner's direction and
   asked for on 2026-10-27). Big Sky's machinery under S56's data, generated with `tools/cifp/gen.pl` on CIFP 261001: 13 STARs
   (Salt Lake City 11, Ogden 1, Provo 1) and 15 SIDs (Salt Lake City 8, Provo 2, and one each at Brigham City, Ogden,
   Spanish Fork, Tooele and South Valley). **Hill Air Force Base has no coded SID, STAR or approach: checked and
   empty, CIFP 261001.** SLC4 is a Vector SID (route type T); the player says its coded headings in words and flies a straight stand-in line from the field to a charted fix on the published procedures at KSLC (the fly block's vector-SID rule, 2026-10-27). The strip contract
   now derives its arrivals and departures from the block instead of hand-listing names, `PROCS.airportLL` carries
   the eight CIFP airport reference points (KSLC from `PFIX`, the other seven from the airport records of the same file),
   and the block sits before the strips block, with `mod-s56p` on the third page. Like Big Sky's, it is regenerated at the
   next cycle, never patched (#65).

   **Audited against a fresh decode 2026-10-20 (issue #64), cycle 261001.** Cycle 261001 carries the
   same procedures as 260903 at all ten fields, so what changed is the decode, not the data.

   - **S56 was already right.** A fresh decode of 260903 reproduces its reference procedure section
     for procedure section, and its deck's runway lists, 15 SID names, 13 STAR names and 36
     approach names match the 261001 manifest exactly. Restamped, and given a Runways table.
   - **Big Sky's reference was not.** `claude_BigSky_CIFP_Procedures.md` carried the four decode
     faults S56's reference recorded on 2026-09-06 and was regenerated: all 6 runway fixes were
     resolved against the wrong airport (Boise's four in Ohio, Bozeman's two in Alaska), 14 of 25
     approach finals carried a duplicate fix from a continuation record, and 21 of 25 approach names
     printed the suffix after the runway. The deck's `STARS`, `SIDS` and `PFIX` are byte-identical
     to a fresh decode, apart from `vector:true` on **BOI3**, which is a Vector SID (route type
     `T`) and was being labelled "conventional".
   - **A statement corrected in 2026-09 never reached the Big Sky deck.** It said a radar-vector
     departure is outside what CIFP carries; BOI3 and SLC4 are exactly that, coded.
   - **Runway data** was already right in both decks (S56's eight fields, Big Sky's `10L 10R 28L 28R`
     and `03 11 11G 12 21 29 29G 30`, all matching the CIFP runway records) and is now also in the
     references as a Runways table. CIFP also codes two further Bozeman strips, `11G` and `29G`
     (2,802 ft by 80 ft each).
   - **Cycle 261029 (effective 2026-10-29) was decoded and is not carried.** It matters to S56's strip
     contract: CARTR1, PITTT2, SKEES6 and YUTES2 become CARTR2, PITTT3, SKEES7 and YUTES3. It was skipped; the next roll is 261224, issue #65.

   **Its copy of the master strip block caught up 2026-09-06.** All five decks that carry the
   block — R90, C90, AZO, S56, Big Sky — are now byte-identical to root `strip-block.html`,
   checked with `diff`. **S56's rows read *"frame only"* until 2026-10-27, and that was correct**:
   `track` says the published ladder is carried, S56 then carried names, so the flag stayed unset. With the
   procedures block in, the contract sets `flies:true, track:true` and the row says the procedure is flown
   straight between fixes. Root `CLAUDE.md` §9 recorded the divergence; this closes the block half of it.
3. **Configuration.** S56 procedures branch on North Flow vs South Flow almost everywhere, and BOI on East vs West Flow. Both decks have a flow selector that sets the runways a drill uses; the duty text still shows both branches.

   **Bozeman's blocks carry no gate**, so its flow is not in the geometry; since 2026-12-21 it is the tower's runway-selection rule (BZN FCT, Local, 3. Procedures (1), issue #90), carried as `RWY_RULE` and worked from the observed wind on runway 12's CIFP bearing.

   **The geometry carries the branch**: every airspace block in `_shared/source-vatglasses/airspace.json` is gated on a runway configuration, and there are exactly four across the dataset — `KSLC 34L/R, 35` (North), `KSLC 16L/R, 17` (South), `KBOI 10L/R` (East), `KBOI 28L/R` (West). Selecting a flow selects which blocks exist. Big Sky shows it most clearly: Alpine and Sage **swap shapes** between east and west flow over the same total airspace.
4. **Engine and grading.** Since 2026-10-27 Big Sky and S56 fly the published CIFP tracks on a real clock (issue #76); neither has a sector engine and neither grades anything, and there are no standing training items. In M98 the standing items came out of real session notes and were not invented to fill the slot; the same should happen here, which is what the S56 notes section is for.

**One caution about reading these slots.** Big Sky still renders **Slot 4 as empty** for fixes
the 2026-09-06 CIFP pull located — issue **#51**. S56's Slots 4 and 5 were brought current on 2026-10-27, when it got its procedures block and its player. The data and the panel sit in the same file,
disagreeing. A gap rendered after it has closed is invariant 2 failing in the direction nobody
watches for, and it costs more than a stale sentence: it teaches the trainee not to trust the
panel.

---

## Testing

Each deck ships `smoke-test.mjs` and `smoke-test-browser.html` (2026-10-28, issue #46). **There is no Node on
the owner's machine**, so the harness was run through the browser runner (a copy of the ZID one), served over
local HTTP, which prints `SMOKE PASS: N checks passed.` That is the same check in another engine, not
`node smoke-test.mjs`. Both decks export `ZLC.STANDING = []`, added the same day so the harness could assert it.

- **S56 - 124 checks passed (2026-12-21; 123 earlier that day, 121 on 2026-12-18 and 104 before; the newest is the strip contract reading its runways from the procedures block's `RWYS`, issue #75, and before it are the starting-speed check for generated arrivals, issue #87, and the storage key typed once with the builder merging rather than overwriting the weather, issue #70).** Seven blocks; nine sectors with the stated frequencies, three roots (Lake, Bear,
  Valley), no combining cycle; North and South flow with 32 North altitude blocks; six `OPEN_Q`; CIFP 261001
  (13 STARs, 15 SIDs, 164 fixes, **Hill Air Force Base zero**, SLC4 a vector SID, NICHOL absent); `STANDING`
  empty; the facility outline (32 vertices); the pages block last.
- **Big Sky - 135 checks passed (2026-12-21; 122 earlier that day, before Bozeman's flow, issue #90; 121 before that, 120 on 2026-12-18 and 102 before; the new ones are the starting-speed check, issue #87, and the strip contract reading its runways from the procedures block's `RWYS`, issue #75).** Seven blocks; three sectors (SAG 119.600, ALP 126.900, APB 118.975); **no fold
  ever crosses an area**; Boise East and West flow from the gates, and Bozeman East (12) and West (30) from the tower's wind rule, its edge cases (exactly 5 knots stays on 12, gusts said and not used, a variable wind gives no flow), the runway bearings against CIFP, the strips carrying the flow's runway and the weather reader picking the flow from an observation; persistence under `bigsky-drill-deck-v1`
  with the frame and the weather text coexisting; CIFP 261001 (5 + 5 STARs, 2 + 5 SIDs, 94 fixes, BOI3 a vector
  SID); the two area outlines (Boise 42 vertices, Bozeman 30) and that the contract hands the player the one for the area in play; `STANDING` empty; the third page named *What this tool knows*, not *Notes and log*.
- **Both share a tail** that drives the player: the 50-strip ceiling, a track built from the procedure table's own
  coordinates, the generator's determinism and legality, transmit parsing, handoff, a debrief that names no
  standing item, the *Position Setup* sub-panels by name, scheduled events and the start positions preview.
- **What the transmit box hears and where generated traffic starts** (section 13, 2026-12-18, issues #84, #79 and #85):
  a table of phrases against the altitude, speed and heading expected, crossings flown to their fix, the generated
  arrivals against their own ladder, and every generated overflight under the deck's ceiling. The crossing sweep now
  judges every strip; it set aside 21 at Big Sky and 5 at S56 until the generator was fixed.
- **The overflight ceiling is read from the sector blocks each deck already carries, not stored again:** the top of the
  highest block, 22,400 at S56 and 16,400 in either Big Sky area (`_shared/claude_ZLC_Sector_Geometry_Reference.md`,
  VATGlasses ZLC at `c469b42`). It says only "not above all of it". The ceiling over one point depends on the sector
  and the flow, and the Generate panel says so at S56.

Say which of these was actually run rather than implying a suite passed. Layout is checked by serving the folder
over HTTP and driving the real page; the preview pane renders `file://` as a static snapshot that cannot be
driven. When a change touches layout, describe what to look at.

### The reference layer (Tier 1, 2026-10-28)

Each of `S56/` and `Big Sky/` carries `claude_<FAC>_Drill_Format.md`, `_OJT_Session_Review.md` (an empty intake
template with a fenced candidate watch list), `_AI_Practice_Log.md` (empty; **neither deck has a drill ledger**,
so the file is the only one), `_TTS_Voicing.md` (**no pronunciation is owner-supplied**) and `_Gap_Analysis.md`.
`_shared/claude_US_Carrier_Callsigns.md` is byte-identical to the copies under `ZMP/`, `ZID/_shared/` and `ZAU/_shared/`, checked
with `md5sum`. **Big Sky's persistence** (issue #45) is the key `bigsky-drill-deck-v1`, holding the frame under
`deck` and the weather reader's text under `wx`; its notes layer is not built, so its third page keeps its name.

---

### Operators by field (2026-10-28, issue #76)

The drill generator draws a callsign at a field from the operators the owner's printouts name for it (S56: KSLC and KPVU; Big Sky: KBOI and KBZN), and the *Operators at these fields* disclosure on *Set up a drill* says where each list came from and what it lacks. The tables and their sources are in `_shared/claude_ZLC_Operators_Reference.md`, which wins on a disagreement. Equal chance per operator, because no source in the tree has frequencies. Ogden and Hill AFB (S56) stay on the flat list of twelve carriers, and the panel says so. Salt Lake City's printout ends at the Cargo heading with no cargo table, so SLC cargo is unknown, not empty.

## Session hygiene

Commit after each completed subtask. When aviation data is involved, cite which document and paragraph the number came from in the commit message. Long sessions: `/clear` and let this file re-anchor context. **One commit touches one ARTCC:** S56 and Big Sky may share a commit, and nothing under `ZMP/`, `ZAU/` or `ZID/` may join it. Root `CLAUDE.md` §14.

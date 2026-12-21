# R90 Training Toolset

Single-file, offline-first HTML training tools for a VATSIM virtual air traffic controller pursuing **R90 (Omaha TRACON)** certification. Same owner, same trainee, same nightly-practice purpose as the M98 toolset in `../M98 Training/`. R90 and M98 are both **terminal** facilities on STARS, so far more of the M98 architecture transfers here than to `../ZMP/` — but R90 is a three-airport TRACON with a hard airspace ceiling and a Lincoln satellite sector, not a single-metroplex operation, and none of M98's operational data crosses over. Treat correctness of aviation data as safety-critical for training value: never invent procedures, fixes, altitudes, or paragraph citations — every operational number must trace to a reference file in this repo.

> **Skeleton status, 2026-09-01.** This folder was created as a *structural* skeleton alongside `../ZMP/`. The reference layer below is populated from the real source documents pulled the same day and is citable. **The tool itself (`r90-drill-deck.html`) is a working shell, not a finished engine** - with one addition: since 2026-10-27 it carries a player that flies strips along the published KOMA STARs (below), and it grades nothing. **There are no R90 training notes yet**: no OJT sessions, no practice log, no owner-observed shortfalls. `STANDING` is therefore empty and `claude_R90_OJT_Session_Review.md` is an intake template, not a review. Nothing in the tool may present a document-derived guess as an observed weakness.
>
> **The blocking gap is geometry, and it is worse here than at ZMP.** Every R90 sector boundary — Omaha sectors, Lincoln sectors, Lincoln Final, RADAR Final, the prearranged-coordination airspace, and the LNK tower areas — is a picture with no text layer. **Not one boundary is described in words anywhere in the three R90-side documents.** The owner has offered to supply points; the specific asks are listed in `claude_R90_Gap_Analysis.md`.
>
> **The 2026-09-02 community-source pull does not change this.** VATGlasses — the source that
> supplied real sector polygons with altitude stratums for ZLC and ZAU — **has no ZMP dataset
> at all**, so it gives R90 nothing. SimAware carries only a *facility footprint*, no
> altitudes, but it does split R90 into an **`OMA` polygon (19 vertices) and an `LNK` polygon
> (9 vertices)**. That split is interesting because R90's ceiling is not uniform — at and below
> 15,000 over East and West, at and below 10,000 over R90 LNK (ZMP-R90 LOA 3) — so the `LNK`
> polygon is plausibly the lateral extent of the lower lid. **It is a lead, not a citation:**
> SimAware carries no altitudes and cannot confirm either lid, and checking its M98 polygon
> against our nine owner-verified radial/DME points showed agreement only to about two miles.
> **Do not wire it in, and keep the owner-supplied-points ask exactly as it stands.** Detail in
> `../../claude_Community_Geometry_Sources.md`.

## Repository layout

- `r90-drill-deck.html` — the tool. **Eight** extension blocks before `</body>`: the Radar Deck (data spine), the Drill Builder + Training Notebook, the **Handoff ID resolver** (`window.rdh`), the D-ATIS and weather reader, the published procedures, the flight strips, and, since 2026-10-27 (issue #76), **Fly it** (the master `../../fly-block.html`, the live player) and the **drill builder** (the master `../../drill-block.html`), each behind a small facility contract. Three pages mounted in workflow order and moved into view wrappers by `buildPages()` — **Set up a drill** (Position, Weather and the D-ATIS, Build, then the strips and drill builder) · **Fly it** (the live player alone, as at M98) · **Notes and log** (Notes, reference, Log, Handoff IDs, Published procedures). Namespace is `window.RD`, not `DD`.

  > **Splice new blocks before the LAST `</body>`, not the first.** The Radar Deck's own header comment contains the string `</body>` ("safe to paste as one block before `</body>`"), so a naive `s/<\/body>/.../` lands the new block *inside* block 1's comment and silently destroys the page — two `<script>` opens with no close between them, and the browser drops the builder entirely. This has already happened once.
- `radar-deck-block.html` / `drill-builder-block.html` — the two blocks alone, paste material. Regenerate from the main file; never edit separately. *(Not yet split out while the engine is a shell.)*
- `smoke-test.mjs` — the headless harness. `node smoke-test.mjs r90-drill-deck.html`.
- `claude_*.md` — the authoritative reference set. **These win over anything hardcoded in HTML when they conflict.**

  | File | What it carries |
  |---|---|
  | `claude_Source_Documents_Index.md` | The manifest for `source-docs/` — what was pulled, effective dates, page counts, **the eleven picture-only pages**, and the curl recipe to re-pull |
  | `claude_R90_SOP_Reference.md` | **R90 7220.10B CHG 2** in full, plus the **OMA 7110.4A** and **LNK 7110.6A** tower orders — positions, duties, arrival procedures, PACP, all four scratchpad tables, departure altitudes and headings, missed approaches, flow selection |
  | `claude_R90_ZMP_LOA_Reference.md` | The **ZMP-R90 LOA** — delegated ceilings, arrival altitudes, the STAR window, control-for grants both ways, the five departure heading bands |
  | `claude_Enroute_vs_Terminal_Reference.md` | Shared with `../ZMP/` — how terminal and en route control differ, with 7110.65 citations |
  | `claude_R90_Drill_Format.md` | How the coach frames and runs an R90 drill, and the two frame elements M98 does not have |
  | `claude_R90_OJT_Session_Review.md` | **Intake template — empty.** Where standing training items will come from |
  | `claude_R90_AI_Practice_Log.md` | **Empty.** The drill ledger, mirroring `PRIOR` |
  | `claude_R90_Gap_Analysis.md` | **Read this before building anything.** Every boundary is a picture; Part 1 is the ranked list of what the owner has offered to supply |
  | `claude_R90_TTS_Voicing.md` | Written → spoken forms. **All five STAR names are unspecified** and will mispronounce |
  | `claude_ZMP_Handoff_ID_Reference.md` | **Shared, byte-identical with `../ZMP/` and `../M98 Training/`.** Every handoff ID under ZMP in all four directions, the composition rules quoted from `docs.virtualnas.net`, the neighbouring ARTCC NAS IDs, and §5.1 — the Lincoln Final conflict. **A change here must land in all three copies in the same commit; check with `md5sum`.** |
  | `claude_US_Carrier_Callsigns.md` | Callsign voicing rules. Copied verbatim from `../M98 Training/` |

- `source-docs/` — 7 PDFs pulled from `minniecenter.org/docs` on 2026-09-01 with `pdftotext -layout` extractions in `source-docs/txt/`. Manifest and text-layer status in `claude_Source_Documents_Index.md`.
- `../_vnas/ZMP_vnas.json` — the vNAS facility record for the whole ARTCC, which contains R90 as a child TRACON. **It is the only source for the R90 airport inventory**, which the SOP never states.

## Verified operational data (2026-09-01)

- **The governing order is R90 7220.10B CHG 2, effective 2024-10-27.** Its own cancellation line reads "vZMP R90 SOP **7110**.10B CHG 1" while the order is numbered **7220**.10B (R90 1-3) — an as-written discrepancy, preserved rather than corrected.
- **R90 is six positions (R90 7220.10B 2-1)**, and the frequency, STARS ID and callsign of each are checked twice — once from the order, once from the vNAS facility record. **Five of the six agree; Lincoln Final does not.**

  | Position | Frequency | STARS ID (SOP) | vNAS TCP | Callsign |
  |---|---|---|---|---|
  | Radar West | 135.875 | `W` | `W.1` | `OMA_W_APP` |
  | Radar East | 124.500 | `X` | `X.1` | `OMA_X_APP` |
  | Radar Final | 133.325 | `V` | `V.1` | `OMA_V_APP` |
  | Radar Offutt | 124.950 | `O` | `O.1` | `OMA_O_APP` |
  | Radar Lincoln | 124.000 | `L` | `L.1` | `LNK_L_APP` |
  | **Lincoln Final** | 128.150 | **`F`** | **`O.1`** | `LNK_F_APP` |

  Radar West moved from 120.1 to 135.875 in the CHG 2 record of changes — the old number will still be in circulation, so the tool must not accept it.
- **The Lincoln Final STARS ID is a live conflict, and it is carried in both columns rather than resolved** (root `CLAUDE.md` §6). **R90 7220.10B 2-1 says `F`. vNAS points `LNK_F_APP` at TCP `O.1` — the same TCP as Radar Offutt — and adapts no `F` sector anywhere in R90.** The full R90 TCP set is `A.1 A.2 I.1 L.1 N.1 N.2 O.1 T.1 T.2 V.1 W.1 X.1`: there is an **unassigned `I.1`** and no `F`. If the order is right, vNAS has the position pointed at the wrong TCP; if vNAS is right, Lincoln Final and Radar Offutt share a TCP and a handoff to `O` reaches whichever is open. **Neither source settles it, so `POSITIONS.LF` carries `starsId:'F'` and `starsIdVnas:'O'`, the resolver renders `F or O`, and the smoke test asserts exactly one position is in conflict.** An earlier version of this file and of the deck claimed all six agreed — that was wrong and is corrected. This is a **live owner question**; see `claude_ZMP_Handoff_ID_Reference.md` §5.1.
- **R90's delegated airspace has a hard ceiling and it is not uniform (ZMP-R90 LOA 3, eff. 2023-11-06): at and below 15,000 MSL over R90 East and West, at and below 10,000 MSL over R90 LNK.** This is the single most structurally important number in the facility and it has no M98 equivalent — M98's ceiling is a shelf structure, R90's is a flat lid that changes over Lincoln. **Except in the eastern wedge of the Lincoln area, which is R90 West's shelf over R90 LNK, owned up to 15,000** (owner, 2026-12-21; the wedge is bounded by the vNAS map `R90 201 L  SHELF`, see `claude_R90_ZMP_LOA_Reference.md` section 1).
- **The airports R90 works are not stated in any R90-side document.** The SOP confirms satellite airports exist (2-2.b "ensure auto-acquisition for departures at satellite airports", 3-8.d "Satellite Arrivals") but never enumerates them. **The inventory comes from vNAS**, where the R90 area lists underlying airports **OMA, OFF, LNK, CBF, MLE** and single-site-arrival airports **OMA, LNK, OFF, CBF**, with tower list ranges OMA 120, OFF 60, LNK 90 and an area visibility centre at 41.143 / −95.903722, surveillance range 150. Single-source — flag it as such wherever it is used.
- **Runways, from the tower orders and corroborated by the scratchpad tables:** **OMA (Eppley) 14L, 14R, 18, 32L, 32R, 36** (OMA 7110.4A 4.a/4.b) · **LNK (Lincoln) 14, 17, 18, 32, 35, 36** (LNK 7110.6A 4.a/4.b/5.b) · **CBF 36 only**, from the scratchpad rule `I = ILS Rwy 36` (R90 3-10). **OFF's runways are not stated** — no Offutt tower order exists in the document set.
- **Offutt has no tower order.** OFF is referenced by R90 3-8.b and Appendix B 6.b, and Radar Offutt is a staffed position, but **no frequency, callsign, runway, initial altitude or missed-approach instruction for OFF appears anywhere in the pulled documents.** It is a military field inside R90's airspace and the tool cannot currently drill it.
- **Initial departure altitudes** (OMA 7110.4A 5.a.4, LNK 7110.6A 6.c.4): **OMA** IFR turbojet **5,000**, IFR prop **4,000**, VFR/SVFR turbojet **5,000**, VFR/SVFR prop **3,500**, in every case *or filed altitude if lower*. **LNK** all outbound IFR/VFR/SVFR **4,000**, *or lower if requested*. **OFF not stated.**
- **Standard departure headings are flow-dependent and split by aircraft type at OMA but not at LNK** (OMA 5.c.4, LNK 6.a.6). **OMA north (32L/32R/36):** turbojet to R90 West **320**, turbojet to East **360**, prop **300 clockwise through 020**. **OMA south (14R/14L/18):** turbojet West **180**, East **140**, prop **120 clockwise through 200**. **LNK north (36/35/32): 300 clockwise through 030. LNK south (18/17/14): 140 clockwise through 210.**
- **Missed approach instructions** (OMA 5.c.6, LNK 6.a.5): **OMA north profile 3,000 heading 360; south profile 3,000 heading 140. LNK north heading 300/030 at 3,000; south heading 210/140 at 3,000.** On the R90 side the missed approach is expressed as a **scratchpad termination letter**, not a heading: `E` miss to East (124.5), `W` miss to West (135.875), `V` miss to OVR (124.5), `P` published miss (124.5) — and **all missed approaches go to 135.875 when Radar East is not open** (R90 3-10).
- **Flow selection is wind-driven and both towers prefer north when it is calm** (OMA 5.c.2, LNK 6.a.3): **OMA** winds **under 5 kt** → north profile preferred; **5 kt or more** → the profile most closely aligned with the wind. **LNK** calm → north configuration; **6 kt or more** → most closely aligned. Local Control selects, and at LNK explicitly notifies the TRACON.
- **A runway alone in the scratchpad means a visual approach to that runway** (R90 3-10) — the approach letter's *absence* is the encoding. At OMA the visual set is `32L, 32R, R36, R18, 14R, 14L`. This is a terminal-automation idiom with no M98 analogue and it is a strong first drill target.
- **The STARs are named but their geometry is a picture.** The ZMP-R90 LOA names **LANTK, MARWI, TIMMO, HOWRY** and **AANDY** (AANDY, with TIMMO, replaced the Sioux City / Pawnee City arrivals per the LOA's own Attachment B footnote). **Attachment B is an image**: no fixes, no crossing restrictions, and AANDY's position relative to the others is unrecoverable from the LOA. **CIFP supplies what the image withholds** — see *CIFP* below.
- **The STAR window is a clock, not a condition (ZMP-R90 LOA 4.b.2.a): 0730–2130 local, Monday through Friday, all aircraft at or above 16,000 landing OMA or OFF must be assigned a STAR.** Outside that window the STARs are "off" and **all R90 aircraft must be on course** (4.d.6).
- **Arrival delivery altitudes (ZMP-R90 LOA 4.b):** STAR arrivals **level at or descending to 16,000**, or **17,000 stacked**. Arrivals routed over **SUX/MZEEE** level or descending to **11,000**. Non-STAR arrivals must be direct destination or a destination approach fix — over East/West at or descending to **16,000** or level at or below **15,000**, over LNK at or descending to **11,000** or level below **11,000**. **R90 accepting a handoff of an aircraft in level flight constitutes approval of an inappropriate altitude for direction of flight** — a rule with real teeth.
- **R90 has control on all arrivals at or below FL230 for descent and turns up to 30° on initial contact**, provided the aircraft will not enter another controller's airspace (LOA 4.b.2.d and 4.b.3.c). **ZMP-assigned speeds on STAR inbounds need no coordination with R90** (4.b.2.e).
- **The departure heading bands are defined by the gaps between STARs** (LOA 4.d.2), and apply while the STARs are active to anything filed off OMA or OFF requesting above 15,000: **360–030** between the ZMP 26/27 boundary and LANTK · **090–110** between LANTK and MARWI · **150–185** between MARWI and TIMMO, *except* aircraft filed on the RBA arrival or J41, which are established on course · **220–250** between TIMMO and HOWRY · **280–320** between HOWRY and the ZMP 26/27 boundary. Two flow-dependent exceptions: **OBH/LBF** departures go north of HOWRY when Eppley is in a north flow and south of it in a south flow; **SLN/PWE/ICT** departures go west of TIMMO in a north flow and east of it in a south flow.
- **The 2.5-mile rule appears twice and means different things.** In the LOA it is a *boundary* distance: ZMP has control to climb R90 LNK departures above 10,000 that will traverse, or come within **2.5 miles of, the R90 west shelf over R90 LNK** (4.d.5), and a satellite departure within **2.5 miles of the common ZMP/R90 boundary**, or in ZMP airspace, needs an approval request rather than the automatic climb approval (4.d.7). In vNAS it is `twoPointFiveApproachEnabled` — the 7110.65 reduced final-approach separation. **Do not conflate them.**
- **ZMP's reciprocal grants (LOA 4.d.8–10):** ZMP has control for **turns up to 30°** on aircraft exiting R90's airspace, with R90 responsible for the resulting internal point-outs; ZMP has control for **code changes**; and ZMP **may level all R90 departures at R90-assigned altitudes without coordination**.
- **Lincoln arrivals from the east above 15,000 are handed to Omaha Radar West, not to Radar Lincoln** (LOA 4.b.3.d), with ZMP 27 responsible for coordinating with ZMP 26.
- **R90's neighbours** are **ZMP** sectors **26, 27 and 37** (the LOA names 26 and 27; the vNAS coordination records add 37), the three towers **OMA, LNK and OFF**, and the adjacent approach control **SUX** (Sioux City), which appears in the Appendix B relief checklist as `*ZMP/SUX`.
- **Tower frequencies** (OMA 7110.4A 6, LNK 7110.6A 7): **OMA** Clearance 119.900, Ground 121.900, Local 132.100, ATIS 120.400 · **LNK** Clearance 120.700, Ground 121.900, Local 118.500, ATIS 118.050. **OFF not stated.**
- **Not stated anywhere in the R90 document set:** Class B, C or D dimensions (Class C is named at OMA and LNK but never dimensioned); tower hours of operation; tower-to-TRACON handoff and release rules; VFR pattern altitudes, entry/exit procedures or flight-following rules. See `claude_R90_Gap_Analysis.md`.

## Architecture rules (non-negotiable)

1. **Single file, no build step, no dependencies, offline-first.** Vanilla JS; the Google Fonts link is the only external reference and the page works without it. Any network call must be optional by construction with a paste path that always works.
2. **Additive extension pattern.** Every `<script>` is an extension block in dependency order: Radar Deck, then Drill Builder, then the six listed under *Repository layout*. Markup outside the blocks is chrome only.
3. **One copy of every operational number, and the namespace is `RD`.** The Radar Deck exposes `window.RD`; the builder reads it and returns early if absent. **Do not use `DD` here** — M98 owns it, and R90 and M98 are similar enough that a paste-merge binding the wrong engine would be genuinely hard to spot.
4. **Design system:** the M98 CSS custom properties verbatim. New classes namespaced `rd-`.
5. **Interface language:** full terminology, sentence case. Known domain abbreviations (TRACON, STARS, PACP, LOA, SOP, STAR, MVA, and the STARS position letters) are fine.
6. Any spoken/TTS feature follows `claude_R90_TTS_Voicing.md` and `claude_US_Carrier_Callsigns.md` exactly. **The STAR names are the pronunciation risk here** — LANTK, MARWI, TIMMO, HOWRY, AANDY — and none of them has an owner-supplied spoken form yet.
7. **R90 data only.** M98's gates, feeder split, near/far, DDA, ACDA and configuration floors are MSP-specific and do not exist here. What transfers is the architecture, the coordination reference (7110.65 Ch 5 Sec 4 is national), the terminal separation reference, the callsign and TTS docs, and the house voice.

## Radar Deck engine map (first script block)

**Status: shell.** Data spine and mount only; no traffic model in this block (the player is block 7).

Present — `POSITIONS` (the six, with frequency, STARS ID, callsign), `AIRPORTS` (OMA/OFF/LNK/CBF/MLE with the runway inventories that are stated and explicit nulls where they are not), `CEILING` (15,000 East/West, 10,000 LNK), `STARS_LIST` (the five named arrivals, geometry marked absent), `STAR_WINDOW` (0730–2130 local Mon–Fri), `ARRIVAL_ALTS` (the LOA 4.b delivery altitudes), `DEP_ALTS` and `DEP_HEADINGS` (OMA and LNK, by flow and type), `MISSED` (tower instructions and the R90 scratchpad terminations), `SCRATCHPAD` (the 3-10 encoding tables), `HEADING_BANDS` (the five STAR-gap bands with their exceptions), `CONTROL_FOR` (both directions of the LOA grants), `FLOW_RULE` (the two wind thresholds), plus `rdPosition(id)`, `rdCeilingOver(area)`, `rdRunwaysAt(apt)`, `fmtAlt`, `log`, `logHtml` and the `RD.hooks` array.

Absent by design in this block — routes, a tick loop, aircraft objects, a parser, grading, and **all geometry**; the player in block 7 owns the clock and the aircraft and grades nothing. `STANDING` is an empty array.

## Drill Builder + Notebook map (second script block)

**Status: shell.** Guards on `window.RD`. Present: the seat picker built from `POSITIONS`, the three-page wrapper (`buildPages`, `rdPage`), `localStorage` under `r90-drill-deck-v1` wrapped in try/catch with a stated in-memory fallback, and the notebook empty-state. `PRIOR` is empty and `hist()` returns only `state.entries` — **one ledger, no second class.** Blocks 7 and 8 add the player and the drill builder (`claude_Fly_Block_Reference.md`): saved drills live under their own key, `r90-drill-deck-fly-v1`, so the notes and the log can never be corrupted by a drill list (issue #70). The generator draws only on the five KOMA STARs, the runways of the builder's north or south flow (`DEP_HEADINGS`, OMA 7110.4A 5.c.4), and overflights by radial and distance; **KOMA and Lincoln have no coded SID, so no departure can be generated or flown**, and the drill builder's *Generate* panel says so (the drill contract's `note`; the builder's separate *Build a drill* placeholder section is gone). *Position Setup* carries M98's four sub-panels by name - *Quick setups* (each button sets the seat or the flow and nothing else; there is no who-is-open preset because the combining table is a picture), *Which seat are you working*, *Open around you* (the flow, with the OMA and LNK wind rules and a plain statement that who else is open and whether the towers are open is not stated here), *What that resolves to* - and the drill builder carries *Special observation*, *Landline events*, *Brief* and *Start positions* (`claude_Fly_Block_Reference.md` section 6). Every R90 position is offered to a transmission as staffed, because the combining table (R90 3-4) is a picture and the deck cannot say who is open (issue #30); nothing is graded about the choice.

## Testing

- `node smoke-test.mjs r90-drill-deck.html` — same harness shape as M98's. Asserts the block count (**now 8**), that all six positions are present with unique frequencies and unique SOP STARS IDs, that the East/West and LNK ceilings differ, that every runway list is either stated or explicitly null (never invented), and that `STANDING` is empty. The handoff section adds: **exactly one position is in conflict and it is Lincoln Final**, that both its values are carried, that the other five agree, that a bare letter is used within a subset and a subset digit across one, and that the empty TCPs stay empty. The procedures section adds: the five KOMA STARs by name, **that KOMA's zero SIDs and Lincoln's zero procedures stay zero**, that `STARS` is keyed by airport, that every fix a leg names resolves in `PFIX`, that no vector leg carries a crossing fix, that a track join is not printed twice, and that the derived strip contract declares `flies:true` with `track:true`.
- **The block count was stale at 3 until 2026-09-06**, while the deck had grown to five blocks — so the harness would have refused to run against the deck it describes, and nothing caught it because it has never been executed. **Update `EXPECTED_BLOCKS` in the same commit that adds a block.**
- **No Node on the owner's machine** (checked 2026-09-01). **First run 2026-10-27, in a browser rather than under Node:** the ZID browser runner (`../../ZID/IND/smoke-test-browser.html`) served over local HTTP with its deck and harness fields pointed at this folder's files — **105 checks passed, no errors**, including four new ones for the 50-strip ceiling on a drill. **Later the same day, with the fly and drill blocks (blocks 7 and 8), 129 checks passed, and 148 with section 12 (M98's Set up anatomy: the four Position Setup sub-panels by name, the contract's `configs()` and `note`, scheduled events firing once from the player's clock, and the start-positions preview); 165 on 2026-12-18 with section 13 (what the transmit box hears, where generated arrivals start, and every overflight under the ceiling cited; issues #84, #79 and #85), 169 on 2026-12-21 when that ceiling began following the seat (owner): a Lincoln seat puts overflights under R90 LNK, any other seat under R90 East and West (ZMP-R90 LOA paragraph 3), and no generated Omaha-seat line reaches the 10,000 area: the lines stay within 40 NM of KOMA, and the `R90 201 L  SHELF` line that bounds the area comes no nearer than about 40.6 NM. East of that line is R90 West's shelf over LNK, up to 15,000 (owner, 2026-12-21), and 170 once a check holds the 40 NM, and 171 on 2026-12-21 with the starting-speed check for generated arrivals (issue #87), and 172 with the check that the storage key is typed once and the builder merges rather than overwriting the weather (issue #70); 173 the same day with the check that the strip contract reads its runways from the procedures block's `RWYS`, the CIFP 260903 runway records, rather than typing them (issue #75)** - section 11 asserts the tracks are built from the procedure table's own coordinates, that the generator is deterministic and legal and still produces no SID, that an untouched generated drill never misses a published crossing or speed limit, the transmit box, and that the debrief states nothing is scored against a standing item. The runner's verdict banner reads "FAILED — exit 0" against this harness only because it looks for a `SMOKE PASS` line and this harness prints `N checks passed`; the output itself is clean. That is the same check in another engine, not `node smoke-test.mjs`.
- **What was actually verified for the handoff work (2026-09-01):** the folder was served over a local `HttpListener` and all three pages were driven in a real browser. Confirmed: three script blocks parse, the section mounts into the Notes page, the resolver composes correctly in every direction (`X`, `2A`, `C27`, `` `11N ``), **Lincoln Final renders as `F or O`**, both the deck's position table and the resolver show both values, and there are no console errors. That is a browser check, not a smoke-test run.

## CIFP — the five Omaha STARs are carried (2026-09-06, cycle 260903)

Root `CLAUDE.md` §10.1. The deck carries a **PUBLISHED PROCEDURES** block: all five KOMA
STARs — AANDY2, HOWRY3, LANTK2, MARWI4, TIMMO1 — with every entry transition, the common
segment, every runway transition, and each of 32 fixes carrying its published crossing
restriction, speed limit and coordinates. The block exposes `RD.STARS`, `RD.PFIX`,
`RD.trackTo()` and friends; `claude_R90_CIFP_Procedures.md` is the same data for reading, and
its **Procedure identifiers** table is what attributes a block of transitions to a procedure.

**Two zeros, and both are written down rather than left unchecked.** KOMA has **no coded SIDs**
and Lincoln has **neither a SID nor a STAR**. Read a zero as a coding gap and not as a field
without departures — and as a gap **at these fields** rather than a limit of the dataset: CIFP
does carry radar-vectored departures, ARINC 424 route type `T`, Vector SID, as at Salt Lake
City and Boise. It codes no SID of any type at either R90 field. Corrected 2026-09-07; root
`claude_CIFP_Source_Reference.md` §3.1. `STARS_LIST` in the deck was already the five names; it
is now backed by the ladders.

**This changes nothing about the boundaries (issue #29).** CIFP is procedures, not airspace. Not one R90
sector boundary is described in words anywhere, the STARs do not imply one, and the deck still
asserts nothing spatial. What it does change is that the scratchpad drill (#31) and
the STAR-gap heading bands (#32) can now name real fixes with real crossing altitudes instead of
bare identifiers.

**`flies` is true since 2026-10-27, and the strip row says it.** The fly block (block 7) flies each STAR's published track straight between fixes, with the published crossings and speeds and nothing else. The strip contract is derived from the procedures block rather than hand-typed; `flies` (the engine can fly it) and `track` (the ladder is carried) are different claims and the row labels them differently. A drill with a defaulted transition is flown on the first transition alphabetically unless the *Flown on* panel names one.

## Where the work is tracked

The roadmap that used to sit here is the issue tracker now, per root `CLAUDE.md` section 14: a
gap is a fact and stays in `claude_R90_Gap_Analysis.md`, where Part 1 ranks the asks; a work item
is an intention and belongs somewhere it can be closed.

| | |
|---|---|
| **#29** | Every sector boundary is a picture — Omaha, Lincoln, Lincoln Final, RADAR Final, PACP. **The facility is blocked behind it.** Owner-supplied points are the path, exactly as the M98 lateral boundary came in |
| **#30** | The combining table (3-4) is a picture, so the tool cannot model who else is open |
| **#31** | Scratchpad-driven approach clearance drill — **the best first drill here, and it needs no geometry** |
| **#32** | STAR-gap departure heading bands (LOA 4.d.2) — also gradeable without geometry |
| **#33** | Is there an Offutt tower order? Until one is found, OFF is a position with no field behind it |
| **#34** | Fly a first OJT session. `STANDING` stays `[]` until one is, and the smoke test asserts it |

**#31 and #32 are the two that can start today.** Both sit entirely inside the text half of the
document set, which is why they were chosen.

### Operators by field (2026-10-28, issue #76)

R90's drill contract carries one operator table, KOMA, from the owner's Wikipedia printout (`claude_R90_Operators_Reference.md`, which wins on a disagreement); the generator draws a callsign at Eppley from it and every other R90 field stays on the flat list of twelve carriers, with the panel saying so. The printout holds the passenger table only, so Eppley cargo, charter and general aviation are unknown, not empty. MSP's printout is a record in `../M98 Training/claude_MSP_Operators_Reference.md`; the M98 deck keeps its own fleet and does not read it.

## Session hygiene

Commit after each completed subtask. Long sessions: `/clear` and let this file re-anchor context. When aviation data is involved, cite which reference file and which paragraph the number came from in the commit message. **One commit touches one ARTCC:** anything under `ZMP/` may share a commit — M98, R90 and ZMP Center together — and nothing under `ZAU/`, `ZLC/` or `ZID/` may join it. Root `CLAUDE.md` §14.

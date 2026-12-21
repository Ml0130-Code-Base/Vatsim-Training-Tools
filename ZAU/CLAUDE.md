# ZAU Training Toolset

Single-file, offline-first HTML training tools for VATSIM Chicago ARTCC (vZAU) terminal
positions, built to the same architecture as the M98 toolset in `../ZMP/M98 Training/`.
Two facilities have folders here, and each holds one skeleton tool:

- `AZO/azo-drill-deck.html` — **Great Lakes Approach**, the West Wall of the Great Lakes
  TRACON. Kalamazoo ATCT works this position; the callsign prefix is `AZO_*_APP` and the
  six sectors are BELLS, BRONCO, GRIFFIN, WHITECAP, SHORELINE and LUMBERTOWN.
- `C90/c90-drill-deck.html` — **Chicago TRACON**. Seventeen positions across ORD Finals,
  ORD Feeders, the two satellite areas and the four Departure sectors.

Both are **skeletons**, and the word is load-bearing: the frame is real and cited, the
published geometry is not carried, and the tool renders the difference rather than hiding
it. See "The skeleton contract" below before adding anything.

**Both reached Tier 1 on 2026-10-28** (root `CLAUDE.md` section 3, issue #42): the full reference
layer in each folder, the three pages, `localStorage`, a smoke test, and the published-track player
on top. Nothing here is graded and `STANDING` is `[]` at both. See "The reference layer" below.

## The skeleton contract

1. **A number is cited or it is absent.** Every operational value in either tool traces to
   a vZAU document by paragraph, and the citation travels with the value in the UI. If a
   number cannot be cited, the slot stays empty. The one declared exception is the six
   field coordinates in the AZO tool, which come from public airport data so the scope has
   something real to plot; they say so in the file and in the data map.
2. **Empty is a state the tool displays.** Both tools carry a `SLOTS` registry — every data
   slot, whether it is `verified`, `partial` or `empty`, and the document that fills it. It
   renders as the "What this tool knows" page. Adding data means moving a slot's state and
   filling the table it names, in the same commit.
3. **The engine never asserts what it cannot know.** With no sector boundaries, neither tool
   claims a sector boundary was crossed or grades a handoff. The shared player checks what CIFP
   publishes (crossings and speeds, C90 only) and whether an aircraft has left the lateral
   outline, and AZO keeps one check of its own, whether a beacon code is inside the allocated
   block. Every one says "reminder, not a judgement" and none is graded.
4. **Single file, no build step, no dependencies, offline-first.** Vanilla ES5-style JS. The
   Google Fonts link is the only external reference in the markup and both pages are fully
   functional without it. There is no network call a tool needs: each deck carries an optional D-ATIS fetch (atis.info) and, for fields with no D-ATIS, an optional METAR fetch (api.weather.gov), never on a required path and always falling back to a paste box (whether the second is allowed is issue #72). Both must keep
   working end to end from `file://` with the machine offline.
5. **Additive extension pattern.** Every `<script>` is a block, in dependency
   order (seven in C90, eight in AZO on 2026-10-28; the count moves with each master block): the facility deck (engine + data + `window.DD`), then the builder block, which
   reads `window.DD` and returns early if it is absent. New features go inside an existing
   block or as a new block after them. The chrome outside those blocks — topbar, hero,
   empty `#modnav`, footer — is left alone without an explicit ask.
6. **One copy of every operational number.** The deck exposes `window.DD`; the builder reads
   through it and never keeps a second copy. `DD.hooks` is called at the end of every tick.
7. **Design system:** the CSS custom properties (`--bg --panel --panel2 --ink --dim --dim2
   --line --green --amber --red`, `--display --body --mono`) are shared with the M98 tool.
   New classes are namespaced `dd-` (deck) or `ddb-` (builder). Don't introduce new fonts or
   accent colours.
8. **Interface language:** full terminology, sentence case, no new abbreviations. Domain
   abbreviations (TRACON, TRSA, LOA, SOP, STAR, SID, ADA, RRCP, APREQ, position symbols)
   are fine.
9. **Never write a literal `</script>` inside a script block** — it would break the page and
   any harness that splits blocks on the tag.

## Three pages, not one scroll

Both tools mount their sections in workflow order and then move them into view wrappers in
the builder block's `buildPages()`: **Set up a drill** · **Fly it** · **Notes and map**.
`page(id)` switches, and placing a strip jumps to Fly. Section ids survive the move, so
anything that looks one up still works.

## What each tool carries today

**C90** — positions and frequencies (2-1), the combining chain (2-2), the four arrival
configurations and the four MDW configurations, Final runway responsibility by configuration
(4-3.b.1), turn-on altitudes and capture points for dual, triple and visual approaches
(4-4, 4-5, 4-6), beacon blocks (2-4), the airport list with tower position symbols (2-6.d),
NSAT entry altitudes (6-2.c) and the Appendix A glossary. Plus, from the community pull below,
the facility footprint (one polygon, surface–FL150) and the eight field positions. **Plus,
from CIFP 261001 (2026-10-20), every published SID and STAR at all eight fields** — see below.
Empty: the internal sectorisation, the Arrival Descent Area shapes, the MVA map, the ZAU LOA
interface, the tower LOAs and every handoff identifier. Partial: the four SSAT altitude
matrices in 7-4, the footprint, the field coordinates, the departure procedures.

**AZO** — the six West Wall sectors with callsigns, frequencies and hierarchy (2-2, 2-3,
Appendix B), the East Wall neighbours, the departure areas for AZO, GRR and MKG (4-4, 5-3,
6-3), every inter-sector handoff altitude in the order, the ZAU-AZO LOA interface, the local
rules (TRSA, Class D, noise, control for climb, transfer to tower) and the minimums to
vector for a visual. Plus, from the community pull below, the TRACON footprint (one polygon
covering both walls, surface–10,000) and five of the six field positions. Empty: the West Wall
sector boundaries, the TRSA depiction, all procedure geometry, the MVA map, every handoff
identifier, and KHLM's coordinates. Partial: the footprint, the field coordinates, the East
Wall list, the beacon blocks.

### CIFP, and the SID/STAR slots — pulled 2026-09-06 (cycle 260903), re-checked 2026-10-20 (cycle 261001)

Root `CLAUDE.md` §10.1. Both decks carry a **PUBLISHED PROCEDURES** block, and the two
facilities got opposite answers from the same pull — which is the point of writing the zero
down rather than leaving the slot unchecked.

**C90 — 18 STAR records and 27 SID records across the eight fields**, every entry transition,
common segment and runway transition, each fix with its published crossing restriction, speed
limit and coordinates (293 fixes). `ROUTES` and `DEPS` are declared empty in block 1 and
filled by the procedures block, so there is one copy and `DD.ROUTES` means what it says.
Slots moved: `routes` → **verified**, `deps` → **partial**.

**Audited against a fresh decode 2026-10-20 (issue #63), cycle 261001.** Cycle 261001 carries the
same procedures as 260903 at every field, so what changed is the decode, not the data.

- **The deck data was right and the reference files were not.** `STARS`, `SIDS` and `PFIX` in the
  C90 deck are byte-identical to a fresh decode. `claude_C90_CIFP_Procedures.md` and
  `claude_AZO_CIFP_Procedures.md` carried the four decode faults that the S56 reference recorded on
  2026-09-06 and were regenerated: runway thresholds resolved to the wrong airport (37 of C90's 41
  runway fixes and all 19 of AZO's, so a Kalamazoo threshold sat in Alaska); continuation records
  read as legs (51 of 99 C90 approach finals and 19 of 36 AZO ones carried a duplicate fix);
  approach suffix after the runway (23 C90 names). The check that the corrected decoder is the
  right one: a fresh decode of 260903 reproduces S56's reference, procedure section for section.
- **Runway data.** Both references now carry a **Runways** table per field from the CIFP runway
  and localizer records (length, width, magnetic bearing, threshold, displaced threshold, crossing
  height, localizer ident, frequency, course, category code). Both decks carry the same lists as
  `runwaysCifp` on `AIRPORTS` next to `runways`, which stays what the *order* says (C90: nothing;
  AZO: the departure-area pairs, which leave out Kalamazoo's runways 5 and 23), and the strip
  contract now reads them instead of typing them a second time. **Park Township (KHLM) is not in
  CIFP at all** - no airport, runway or procedure record - so it keeps no runway list. Grand
  Rapids runway 35 is category 2 in its runway record and 1 in its localizer record in 261001; the
  anomaly is printed, not corrected.
- **A statement corrected in 2026-09 never reached the decks.** Both said a radar-vector departure
  is outside what CIFP carries. ARINC 424 route type `T` is Vector SID and CIFP uses it; a zero at
  O'Hare, Midway or the AZO fields is a coding gap at that field. Fixed in five places (four in C90, one in AZO).
- **Cycle 261029 (effective 2026-10-29) was decoded and is not carried.** BLOKR8 becomes BLOKR9 at
  Aurora, DuPage, Gary and Lewis; Lewis loses ALASE from one missed approach; Kalamazoo's runways
  17 and 35 are listed at 6,952 ft with a moved runway 35 threshold. It was skipped; issue #65 rolls to 261224.

- **`deps` is partial, not verified, and the reason matters.** O'Hare and Midway have **zero**
  coded SIDs. The eight SIDs are the six shared by DuPage, Aurora, Gary and Lewis and the two
  shared by Chicago Executive and Waukegan. **A zero is a coding gap, not a field without
  departures.** And it is a gap **at those two fields**, not a limit of the dataset: CIFP does
  carry radar-vectored departures — ARINC 424 route type `T`, Vector SID, as at Salt Lake City
  and Boise — it simply codes no SID of any type at O'Hare or Midway. Corrected 2026-09-07;
  root `claude_CIFP_Source_Reference.md` §3.1.
- **`gates` stays empty, and CIFP narrowed it without closing it.** No KORD or KMDW STAR names
  PLANO, KUBBS, OKK or FARMM as a fix, so nothing links a Feeder position to a ladder. CIFP
  does carry enroute waypoints named PLANO, KUBBS and FARMM, but **nothing in the document set
  says a position is named for the fix that shares its name** — so those coordinates stay out
  of `GATES`. Confirming the gate-to-fix identity is a Part 1 owner ask and a cheap one —
  issue **#44**.
- **Procedures are keyed by airport, then by procedure.** ADELL EIGHT is published at four
  satellites with a **different set of runway transitions at each**, and PANGG SEVEN has a
  different common segment at Gary than at Midway. Keyed on the identifier alone they
  concatenate into a track no aircraft could fly. Do not flatten this.

**AZO — nothing, and that is now a two-source finding.** CIFP codes no SID and no STAR at any
of the six West Wall fields. The `routes` slot **stays empty** and its note now carries both
citations rather than one. The fields do have coded approaches (six at Kalamazoo, thirteen at
Grand Rapids, eight at Muskegon, five at Battle Creek); they are in
`claude_AZO_CIFP_Procedures.md` and are **not** SID or STAR data, and the deck does not carry
them. The deck renders the empty answer in words rather than showing a blank picker.

**Neither pull touches geometry.** CIFP is procedures. The internal sectorisation, the TRSA,
the MVA map and the West Wall sector boundaries are exactly where they were.

### The strip contract is now derived, and that fixed a live bug

Both decks build `STRIP_FACILITY.arrivals` and `.departures` from the procedures block instead
of a hand-typed list. C90's hand-typed list had written each shared procedure **once per
field under one key** — and an object literal keeps only the last, so `ADELL8` silently
collapsed to `from:['KLOT']` and the strip row refused three otherwise valid combinations.
`serves` and `from` are lists precisely so that cannot happen; deriving them from the coded
source is what makes them lists in fact rather than in intent.

The row also distinguishes two claims it used to conflate. **`flies`** means this deck's engine
has geometry it can fly — false at both until 2026-10-27, when the shared player arrived (see the last section): C90 flies its procedures, AZO its overflights. **`track`** means
the published ladder is carried. `flies:false, track:true` renders **"track only"**, which no row here
uses now; no track still renders "frame only", which is what an AZO arrival or departure row says.

### On the boundary slots, after the 2026-09-02 community-source pull

Read `../claude_Community_Geometry_Sources.md` before moving either boundary slot, because
what is available is **less than it first looks** and moving a `SLOTS` state too far would be
exactly the "verified slot with an empty table" failure §11 warns about.

**Available:** each facility's **outer footprint and its ceiling**, from VATGlasses ZAU —
C90 as one polygon **surface–FL150** (35 vertices), AZO "Great Lakes" as one polygon
**surface–FL100** (32 vertices). SimAware additionally splits the AZO footprint into `AZO` and
`LAN` polygons. That answers *is this inside the facility, and under its lid*.

**Not available:** **the internal sectorisation of either TRACON.** VATGlasses expresses C90's
four positions (`O1Z`, `O1B`, `O1S`, `O1X`) and AZO's three (`Z1G`, `Z1R`, `Z1N`) as an
*ownership priority chain over one shared polygon* — there is no per-sector shape. So **AZO's
six West Wall sector boundaries and C90's internal splits remain empty**, and so do the TRSA
depiction, the procedure geometry and the MVA map.

**Vendored 2026-09-02** at `_shared/source-vatglasses/`, decoded in
**`_shared/claude_ZAU_Sector_Geometry_Reference.md`**. It is trusted because **ZAU vARTCC owns
the dataset** — upstream `Owners.xlsx` names Joe Nyquist (`Saluki00`) as its manager, and
locally managed sets receive *"periodic bulk updates when local sector files change"*, so the
polygons come from the facility's own sector file. It still sits **below the facility orders**:
where the C90 or AZO SOP disagrees, the SOP wins. Licence is **CC BY-NC-SA 4.0** — any tool
drawing these shapes **must credit VATGlasses on the page**.

**One discrepancy, resolved 2026-10-22 by the vNAS record.** VATGlasses models **four** C90 positions and **three** AZO positions, where C90 2-1 defines seventeen and AZO 2-2/2-3 define **six** West Wall sectors. The vNAS record carries all seventeen and all six, with the orders' callsigns and frequencies, so the dataset is the source that is short, and the orders and the record agree. The tools still record the VATGlasses shortfall against their `positions` slot, together with the cross-check that came out clean: **all seven modelled frequencies match the orders exactly**, so the disagreement was coverage, not accuracy.

**Wired into both tools 2026-09-02.** Each deck carries the polygon as `FOOTPRINT` with
`inFootprint()`, `underLid()` and `containment()`, and the scope draws it. The strip-by-strip
remark and the placement reminder those functions fed went with the legacy engine on 2026-10-27:
the shared player flags an aircraft that leaves the outline and does not read the lid. The slots moved to `partial` — `boundary` at C90, `footprint` at AZO —
and the slots that stayed `empty` gained a line saying the community source does **not** close
them (`splits` at C90, `boundary` at AZO). **The CC BY-NC-SA attribution is on the page in
three places** in each tool: the footer, a "where the boundary came from" panel in the data
map, and a credit line inside the scope SVG. It is a licence obligation — do not remove it.

Two things fell out of the pull that are worth knowing. **AZO's lid is corroborated**: the
dataset's FL100 ceiling and the SOP Appendix B legend, *"AIRSPACE DELEGATED TO GREAT LAKES
TRACON AOB 10,000'"*, agree independently, which is why the AZO tool treats the lid as solid
while still treating the lateral shape as second-tier. And **AZO's footprint covers both
walls** — its eastern half is ZOB's East Wall — so inside the polygon is not the same as
inside West Wall airspace, and the tool says so rather than implying otherwise.

**The handoff identifiers were missing at both until 2026-10-22, when the ZAU vNAS record was pulled** (`_vnas/ZAU_vnas.json`, tables and the comparison in **`_vnas/claude_ZAU_vNAS_Reference.md`**). C90 is `ORT`/`OR`/`O` and AZO `AZT`/`AZ`/`Z` from ZAU's side, Field E `OneLetterAndSubset`, every radar position subset 1. **Neither tool carries them yet**: the `handoff` slot is still `empty`, its note says where the data is. The same record settles the position-count question above and raises two new ones: the C90 SOP 2-2 chain and the record disagree on the KUBBS/FARMM order and on where South Satellite Sector 1 folds, and three AZO positions (tower, ground, delivery) appear in no reference. Named, not resolved.

ZAU's 19 **en route** sectors *are* fully described with stratums, which matters only if a ZAU
Center tool is ever built.

## Student notes — C90

The C90 builder block carries a **note rail**: every panel, table and empty data slot has a
`data-note` anchor, and `mountRail()` hangs a "+ student note" affordance on each one. A note
is stored against its anchor in `localStorage` under `c90-drill-deck-v1`, survives reload,
and exports as Markdown **addressed to the anchor**, with the slot's state and source
document printed under the heading — so a note about the capture-point table arrives as
`## capture` and can be folded straight into `claude_C90_Reference.md` or raised with an
instructor. Notes are typed: note, correction, question for the instructor, change the tool.

Adding a section to the C90 tool means giving its panel a `data-note` attribute. That is the
whole integration; `mountAllRails()` finds it.

The AZO tool has the practice-log half of this (bank a debrief, export as Markdown) and not
the per-anchor rail — issue **#43**.

## Testing

Each deck ships `smoke-test.mjs` and `smoke-test-browser.html` (2026-10-28, issue #42). **There is no Node on
the owner's machine**, so the harness was run through the browser runner (a copy of the ZID one), served
over local HTTP, which rewrites four lines of the `.mjs` for the browser and prints `SMOKE PASS: N checks
passed.` That is the same check in another engine, not `node smoke-test.mjs`.

- **C90 - 128 checks passed (2026-12-21; 127 on 2026-12-18, 109 before; the new one is issue #70, the storage key typed once and the builder merging rather than overwriting the weather).** Seven blocks; 17 positions with unique frequencies, symbols and callsigns; the
  combining chain rooted at Z; 4 configurations, 4 MDW configurations and 4 Finals; 8 airports with null
  runway order; the slot states (gates, splits, handoff, ada, mva, zau and towers empty); the 35-point
  footprint under 15,000; CIFP 261001 (18 STAR and 27 SID records, 293 fixes, **O'Hare and Midway SID zero**);
  `STANDING` empty; the three page labels.
- **AZO - 108 checks passed (2026-12-21; 107 on 2026-12-18, 96 before; the new one is issue #70, as at C90).** Eight blocks; the six West Wall positions and no `ownerOf`; the six East Wall
  neighbours (three without a frequency); the beacon conflict between the LOA and the SOP preserved; the
  boundary, TRSA, MVA, handoff and routes slots empty; the 32-point footprint under 10,000; **CIFP zero at
  every West Wall field**; `STANDING` empty.
- **Both share a tail** that drives the player: the 50-strip ceiling, a track built from the procedure table's
  own coordinates, the generator's determinism and legality, transmit parsing, handoff, a debrief that says
  no standing item is exercised, the *Position Setup* sub-panels by name, scheduled events and the start
  positions preview. Assertions were confirmed to bite by mutation.
- **What the transmit box hears and where generated traffic starts** (section 13, 2026-12-18, issues #84, #79 and #85):
  a table of phrases against the altitude, speed and heading expected, crossings at C90 (AZO codes no arrival), the
  generated arrivals against their own ladder, and every generated overflight under the footprint ceiling the deck
  already holds. The crossing sweep no longer sets aside the arrivals that started too far below a floor they had
  passed, because the generator no longer builds them. Since 2026-12-21 it no longer sets aside the strip that
  started too fast for a speed limit just ahead either (issue #87): the generator starts an arrival at the limit
  it last passed, or at a limit just ahead it could not slow for, and section 13 checks that over 40 seeds.

Say which of these was actually run rather than implying a suite passed. Layout is checked by driving the
real page: sections mount, the page tabs switch, the combining chain resolves, a multi-clause transmission
produces one readback, the AZO altitude and beacon reminders fire, and the note export carries its anchor
and slot state.

### The reference layer (Tier 1, 2026-10-28)

| File | In each of `C90/` and `AZO/` |
|---|---|
| `claude_<FAC>_Drill_Format.md` | How the coach frames a drill, which sections it inherits, and the frame elements the parent lacks |
| `claude_<FAC>_OJT_Session_Review.md` | **Intake template, empty.** A fenced candidate watch list, never copied into `STANDING` |
| `claude_<FAC>_AI_Practice_Log.md` | **Empty.** The ledger is `ddb.state.entries`; neither deck has a `PRIOR` array |
| `claude_<FAC>_TTS_Voicing.md` | Written to spoken forms. **No pronunciation is owner-supplied**, and the names are listed as unspecified |
| `claude_<FAC>_Gap_Analysis.md` | Parts 1 to 5, ranked asks first |
| `_shared/claude_US_Carrier_Callsigns.md` | Byte-identical to the copies under `ZMP/`, `ZID/_shared/` and `ZLC/_shared/`, checked with `md5sum` |

### Operators by field (2026-10-28, issue #76)

C90's drill contract carries operator tables for KORD and KMDW from the owner's Wikipedia printouts (`C90/claude_C90_Operators_Reference.md`, which wins on a disagreement); the drill generator draws a callsign at those fields from them and every other C90 field stays on the flat list of twelve carriers. **AZO carries no table**: the owner supplied no printout for Kalamazoo or the other Great Lakes fields, so its panel says every field is on the flat list.

## Session hygiene

Commit after each completed subtask. When aviation data is involved, cite which document and
paragraph the number came from in the commit message. **One commit touches one ARTCC:** C90
and AZO may share a commit, and nothing under `ZMP/`, `ZLC/` or `ZID/` may join it. Root `CLAUDE.md`
§14.

## The player and the drill builder (issue #76, 2026-10-27)

**C90 carries the master fly and drill blocks** (`../fly-block.html`, `../drill-block.html`; contract in
`../claude_Fly_Block_Reference.md`) as blocks 6 and 7, byte for byte after a contract (`diff`-checked, never by
date). The aircraft fly the CIFP 261001 STARs and SIDs the procedures block carries, straight between fixes, with
the published crossings and speeds, and nothing is graded; `STANDING` stays `[]`.

- **The legacy engine is retired.** Block 1's own traffic model (`DD.sim.ac`, `mkAc`, `tick`, `transmit`, the scope,
  the strip list and the feed) placed a strip by bearing and distance and flew a heading. It could not fly a
  published track, and a second traffic model on one page would contradict the first. `DD.sim` keeps only the frame
  the trainee sets (`cfg`, `mdw`, `open`, `seat`); `DD.frameText()`, `DD.flowNow()` and `DD.openSet()` are what the
  contract reads. **What was lost:** the scope's remark that a strip is above the FL150 lid, and the strip's bearing,
  distance and heading boxes with their *place on the scope* button. The footprint's own note still states the lid.
- **Set up a drill** reads as M98's does: *Position Setup* (Quick setups, Which seat are you working, Open around
  you, Configuration, What that resolves to), then the weather reader, then the drill builder around the strip row.
  The positions, configurations, Finals, capture points and fields tables are on the third page. The seat is new
  state: C90 had only a set of open positions.
- **The configuration lands O'Hare's runways** as the union of what each Final owns in it (4-3.b.1), read from
  `FINALS` and written the way CIFP writes a runway (`09L`, not `9L`). A configuration states no departure runway,
  so none is claimed. The MDW configuration is stated in the frame line and nothing else.
- **Two landing-page faults were fixed on the way:** the weather reader looked for `dd-page-notes`, which does not
  exist, so it sat under all three tabs; and the procedures block landed on the Fly page, which holds the player alone.
- **The feeder gate stays a label** on the strip (issue #44).

**AZO carries the same two blocks (6 and 7) and flies overflights only.** CIFP 261001 codes no SID and no STAR at any West Wall field, so an arrival or a departure has no track and the player refuses it by name; the strips block's two procedure lists stay empty, the row says *frame only*, and a new strip is an overflight.

- **The legacy engine is retired**, as at C90. `DD.sim` keeps `seat` and `open`; the contract reads `DD.frameText()`, `DD.flowNow()` and `DD.openSet()`. Overflight radials and distances are measured from the Kalamazoo field (`AZO0`, the VATGlasses airport coordinate the deck always quoted from; the order cites no radar site).
- **There is no configuration**, and the page says so in a *Configuration* sub-panel: the Great Lakes order names no runway configuration and no West Wall field publishes a D-ATIS, so `flowNow()` is null and the drill builder has nothing to set. *Position Setup* is Quick setups, Which seat are you working, Open around you, Configuration and What that resolves to. **A closed sector names no owner**: the order publishes no fold-up order beyond 2-3 naming GRIFFIN the combined position, and the LOA 7.h pairs are a coordination rule, not a chain.
- **What was lost with the engine:** the four altitude reminders (SHORELINE/BRONCO 7,000, BELLS+BRONCO 9,000, GRIFFIN+WHITECAP 6,000, a departure to ZAU at 10,000), which were tied to arrivals and departures that cannot be flown here — the same altitudes are the *Altitudes you owe* table on the third page — and the bearing, distance and heading placement boxes. **What was kept:** the beacon-code reminder (LOA 7.b), re-homed as block 8, a wrapper around the player's send, with the blocks read out of `BEACON.loa` so the numbers have one copy; it is a reminder, not a judgement, and prints the SOP 3-7 conflict.
- **Three landing-page faults fixed on the way:** the weather reader looked for `dd-page-notes` (it now lands on the Set up page), the procedures table sat on the Fly page (it is reference, so it joined the third page), and the builder called `DD.render()`, which no longer exists.
- **One C90 regression fixed with it:** retiring the engine also removed the `.dd-send` button style, which the builder's *Bank it* and *Save note* still use; it is back.
- **The drill master gained one rule** at the root: a kind the deck has no procedure for anywhere is drawn as an overflight in the mixed draw, so asking AZO for six strips builds six overflights rather than one (root `claude_Fly_Block_Reference.md`).
- **Verified by driving the real page** (the harness arrived afterwards, see Testing): pages and tabs, the five sub-panels, seat and presets, an arrival refused by name, an overflight flying, an out-of-block code raising the reminder and an in-block one not, the generator building six overflights, console clean.
